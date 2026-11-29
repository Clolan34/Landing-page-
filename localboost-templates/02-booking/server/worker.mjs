// Sites supplies verified identity at its ingress. Keep this worker behind that ingress.
import { files, salon } from './bundle.mjs';

const STEP = 15;
const json = (body, status = 200) => Response.json(body, {
  status, headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}
});
const clock = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : NaN;
const label = minute => String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0');
function validDay(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const d = new Date(day + 'T00:00:00Z');
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === day;
}
function starts(day, service, now) {
  if (!validDay(day) || !service || !Number.isInteger(service.minutes) ||
      service.minutes < STEP || service.minutes % STEP) return [];
  const date = new Date(day + 'T00:00:00Z');
  if (!salon.hours.weekdays.includes(date.getUTCDay())) return [];
  const open = clock(salon.hours.open), close = clock(salon.hours.close);
  if (!Number.isInteger(open) || !Number.isInteger(close) || open % STEP || close % STEP) return [];
  const values = [];
  for (let t = open; t + service.minutes <= close; t += STEP) {
    if (+date + t * 60000 > +now) values.push(t);
  }
  return values;
}
async function listSlots(env, query) {
  const day = query.get('day'), service = salon.services.find(s => s.name === query.get('service'));
  if (!validDay(day) || !service) return json({error:'Choose a treatment and date.'}, 400);
  const candidates = starts(day, service, new Date());
  if (!candidates.length) return json({times: []});
  const rows = await env.DB.prepare('SELECT minute FROM occupied_slots WHERE day = ?').bind(day).all();
  const taken = new Set(rows.results.map(r => r.minute));
  return json({times: candidates.filter(start => {
    for (let t = start; t < start + service.minutes; t += STEP) if (taken.has(t)) return false;
    return true;
  }).map(label)});
}
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
async function reserve(request, env) {
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.startsWith('application/json')) return json({error:'Invalid request.'}, 403);
  let b;
  try { b = await request.json(); } catch { return json({error:'Check the booking details.'}, 400); }
  if (!b || typeof b !== 'object') return json({error:'Invalid details.'}, 400);
  const service = salon.services.find(s => s.name === b.service);
  const customer = typeof b.customer === 'string' ? b.customer.trim() : '';
  const phone = typeof b.phone === 'string' ? b.phone.trim() : '';
  if (!uuid.test(b.reference) || !service || !validDay(b.day) || !customer || customer.length > 80 ||
      !/^\+?[\d ()-]{7,24}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')) ||
      typeof b.time !== 'string') return json({error:'Check your name, phone, treatment, date and time.'}, 400);
  const start = clock(b.time);
  const lookup = () => env.DB.prepare('SELECT * FROM bookings WHERE reference=?').bind(b.reference).first();
  function replay(row) {
    const same = row.day === b.day && row.start_minute === start && row.service === service.name &&
      row.customer === customer && row.phone === phone;
    return same ? json({reference: b.reference}) : json({error:'Please start a new booking.'}, 409);
  }
  const existing = await lookup();
  if (existing) return replay(existing);
  if (!starts(b.day, service, new Date()).includes(start)) return json({error:'Choose another available time.'}, 409);
  const insert = env.DB.prepare('INSERT INTO bookings (reference,service,day,start_minute,duration,customer,phone,created_at) VALUES (?,?,?,?,?,?,?,?)');
  const statements = [insert.bind(b.reference, service.name, b.day, start, service.minutes, customer, phone, new Date().toISOString())];
  // D1 batches are atomic. The database's composite primary key arbitrates simultaneous requests.
  const slot = env.DB.prepare('INSERT INTO occupied_slots (day,minute,booking_ref) VALUES (?,?,?)');
  for (let t = start; t < start + service.minutes; t += STEP) statements.push(slot.bind(b.day,t,b.reference));
  try { await env.DB.batch(statements); }
  catch (error) {
    const saved = await lookup();
    if (saved) return replay(saved);
    const clash = await env.DB.prepare('SELECT minute FROM occupied_slots WHERE day=? AND minute>=? AND minute<? LIMIT 1')
      .bind(b.day,start,start + service.minutes).first();
    if (clash) return json({error:'Another customer just booked that time. Please choose another.'}, 409);
    throw error;
  }
  return json({reference: b.reference}, 201);
}
function admin(request, env) {
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  return Boolean(request.headers.get('oai-authenticated-user-id') && email &&
    email === env.BOOKINGS_ADMIN_EMAIL?.trim().toLowerCase());
}
async function handle(request, env) {
  const url = new URL(request.url), path = url.pathname;
  if (path === '/admin' || path === '/admin.html' || path === '/api/admin/bookings') {
    if (!admin(request, env)) {
      if (path !== '/api/admin/bookings' && !request.headers.get('oai-authenticated-user-id')) {
        return Response.redirect(url.origin + '/signin-with-chatgpt?return_to=%2Fadmin', 302);
      }
      return json({error:'Only the configured salon administrator can view bookings.'}, 403);
    }
    if (path === '/api/admin/bookings' && request.method === 'GET') {
      const day = url.searchParams.get('day');
      if (day && !validDay(day)) return json({error:'Choose a valid day.'},400);
      const query = day
        ? env.DB.prepare('SELECT * FROM bookings WHERE day=? ORDER BY start_minute').bind(day)
        : env.DB.prepare('SELECT * FROM bookings WHERE day>=? ORDER BY day,start_minute LIMIT 100').bind(new Date().toISOString().slice(0,10));
      const rows = await query.all();
      return json({bookings: rows.results.map(row => ({...row, start: label(row.start_minute), end:label(row.start_minute+row.duration)}))});
    }
  }
  if (path === '/api/slots' && request.method === 'GET') return listSlots(env, url.searchParams);
  if (path === '/api/bookings' && request.method === 'POST') return reserve(request,env);
  if (request.method !== 'GET' && request.method !== 'HEAD') return json({error:'Method unavailable.'},405);
  const file = files[path === '/' ? '/index.html' : path === '/admin' ? '/admin.html' : path];
  if (!file || !Object.hasOwn(file,'body')) return json({error:'Page unavailable.'},404);
  const body = file.binary ? Uint8Array.from(atob(file.body),c => c.charCodeAt(0)) : file.body;
  return new Response(request.method === 'HEAD' ? null : body,{headers:{'Content-Type':file.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(request, env) {
  try { return await handle(request, env); }
  catch { return json({error:'The booking service is unavailable. Please retry shortly.'},503); }
}};
