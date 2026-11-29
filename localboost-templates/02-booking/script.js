'use strict';

const settings = window.CLIENT || {};
const number = String(settings.whatsappNumber || '').trim().replace(/[\s()+-]/g, '');
const connected = /^[1-9]\d{7,14}$/.test(number);
const form = document.querySelector('#booking-form');
const treatment = document.querySelector('#treatment');
const day = document.querySelector('#day');
const submit = document.querySelector('#continue');
const result = document.querySelector('#result');
const draft = document.querySelector('#draft');
const retry = document.querySelector('#retry');
const copy = document.querySelector('#copy');
const statusLine = document.querySelector('#status');
// All business-specific content lives in config.js.
const studio = settings.name || document.querySelector('.brand').textContent.trim();
function write(selector, value) {
  if (typeof value === 'string') document.querySelector(selector).textContent = value;
}
write('.brand', studio);
write('footer span:first-child', studio);
write('.eyebrow', settings.locationLine);
write('h1', settings.headline);
write('.hero-text > p:not(.eyebrow)', settings.introduction);
write('.hero-text .button', settings.heroButton);
write('.cap', settings.photoCaption);
write('#details h2', settings.menuHeading);
write('#booking-title', settings.bookingHeading);
write('#booking-help', settings.bookingIntro);
write('.faq summary', settings.faqQuestion);
write('.faq p', settings.faqAnswer);
write('.preview-note', settings.footerNote);
document.title = studio + ' | Appointment booking';
if (settings.introduction) document.querySelector('meta[name=description]').content = settings.introduction;
const photo = document.querySelector('.visual img');
if (settings.photo) photo.src = settings.photo;
if (typeof settings.photoAlt === 'string') photo.alt = settings.photoAlt;
if (settings.logo) {
  const logo = document.querySelector('#salon-logo');
  logo.src = settings.logo;
  logo.hidden = false;
  document.querySelector('.mark').hidden = true;
}
const variables = {background: '--paper', text: '--ink', button: '--accent', panel: '--tint'};
for (const [key, value] of Object.entries(settings.colours || {})) {
  if (variables[key] && CSS.supports('color', value)) document.documentElement.style.setProperty(variables[key], value);
}
const services = (settings.services || []).filter(service => service && service.name);
for (const service of services) {
  const card = document.createElement('article');
  card.className = 'card';
  const name = document.createElement('h3');
  name.textContent = service.name;
  const info = document.createElement('p');
  info.textContent = [[service.minutes + ' minutes', service.price].filter(Boolean).join(' · '), service.description]
    .filter(Boolean).join('. ');
  const choose = document.createElement('button');
  choose.type = 'button';
  choose.dataset.pick = service.name;
  choose.textContent = 'Choose ' + service.name;
  card.append(name, info, choose);
  document.querySelector('#services').append(card);
  treatment.add(new Option(service.name, service.name));
}

const slot = document.querySelector('#slot');
const availability = document.querySelector('#availability');
const customer = document.querySelector('#customer');
const phone = document.querySelector('#phone');
let fetchVersion = 0;
let sending = false;
let saved = false;
let attempt = null;

function clearReceipt() {
  if (sending) return;
  saved = false;
  attempt = null;
  result.hidden = true;
  draft.value = '';
  retry.hidden = true;
  statusLine.textContent = '';
  submit.textContent = 'Reserve appointment';
  copy.textContent = 'Copy message';
  submit.disabled = !slot.value;
}
function resetSlots(text) {
  slot.replaceChildren(new Option(text, ''));
  slot.disabled = true;
  submit.disabled = true;
}
async function loadSlots() {
  const version = ++fetchVersion;
  resetSlots('Select a time');
  availability.textContent = '';
  if (!day.value || !day.validity.valid || !treatment.value) return;
  availability.textContent = 'Checking availability…';
  const query = new URLSearchParams({day:day.value, service:treatment.value});
  try {
    const response = await fetch('/api/slots?' + query, {cache:'no-store'});
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (version !== fetchVersion) return;
    for (const time of data.times) slot.add(new Option(time, time));
    slot.disabled = !data.times.length;
    availability.textContent = data.times.length ? 'Choose a start time.' : 'No times available. Please choose another day.';
  } catch {
    if (version === fetchVersion) availability.textContent = 'Availability could not be loaded. Recheck the date or refresh the page.';
  }
}

day.min = new Date().toISOString().slice(0,10);
document.querySelector('#mode-note').textContent = 'Times are shown in Ghana time. The salon can use your number to contact you about this appointment.';
form.addEventListener('input', clearReceipt);
for (const field of [day,treatment]) field.addEventListener('change', loadSlots);
slot.addEventListener('change', () => { submit.disabled = !slot.value || sending || saved; });
for (const button of document.querySelectorAll('[data-pick]')) {
  button.addEventListener('click', () => {
    if (sending) return;
    treatment.value = button.dataset.pick;
    clearReceipt();
    loadSlots();
    document.querySelector('#action').scrollIntoView();
    day.focus({preventScroll:true});
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || saved || !slot.value || !form.reportValidity()) return;
  if (!customer.value.trim() || !/^\+?[\d ()-]{7,24}$/.test(phone.value.trim()) ||
      !/^\d{7,15}$/.test(phone.value.replace(/\D/g,''))) {
    statusLine.textContent = 'Enter your name and a valid contact number.'; return;
  }
  const details = {service:treatment.value, day:day.value, time:slot.value, customer:customer.value.trim(),phone:phone.value.trim()};
  const signature = JSON.stringify(details);
  if (attempt?.signature !== signature) attempt = {signature, reference:crypto.randomUUID()};
  const reference = attempt.reference;
  sending = true;
  const controls = Array.from(form.elements);
  controls.forEach(control => { control.disabled = true; });
  submit.textContent = 'Reserving…';
  let conflict = false;
  try {
    const response = await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...details, reference})});
    const data = await response.json();
    if (!response.ok) {
      conflict = response.status === 409;
      throw new Error(data.error || 'Please try again.');
    }
    saved = true;
    const text = [studio, 'Booking reference: ' + data.reference, details.service,
      details.day + ' at ' + details.time + ' (Ghana time)', 'Name: ' + details.customer].join('\n');
    draft.value = text;
    if (connected) {
      retry.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
      retry.hidden = false;
    }
    result.hidden = false;
    statusLine.textContent = 'Your appointment is reserved. Keep your booking reference.';
    draft.focus();
  } catch (error) {
    statusLine.textContent = error instanceof TypeError || error instanceof SyntaxError
      ? 'Confirmation could not be retrieved. Retry with the same details.' : error.message;
  } finally {
    sending = false;
    controls.forEach(control => { control.disabled = false; });
    submit.textContent = saved ? 'Appointment reserved' : 'Reserve appointment';
    submit.disabled = saved;
    if (conflict) await loadSlots();
  }
});
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(draft.value); copy.textContent = 'Copied'; }
  catch { draft.focus(); draft.select(); statusLine.textContent = 'Message selected. Use Copy on your device.'; }
});
if (location.protocol === 'file:') {
  document.querySelector('#mode-note').textContent = 'Offline design preview. Open the hosted website to see live times and book.';
  form.hidden = true;
}
