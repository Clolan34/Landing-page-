// The HTML contains the customer-facing copy. config.js contains the live destinations.
'use strict';
const settings = window.CLIENT;
const form = document.querySelector('#action-form');
const result = document.querySelector('#result');
const submit = form.querySelector('button[type=submit]');
const flow = form.dataset.flow;
const statusLine = document.querySelector('#status');
const brand = document.querySelector('.brand').textContent.trim();
function httpsLink(value) {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
}
function addLink(label, url, download = false) {
  const anchor = document.createElement('a');
  anchor.className = 'button secondary'; anchor.textContent = label; anchor.href = url;
  if (download) anchor.download = 'Daily-Cash-Sheet.pdf';
  else { anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; }
  result.append(anchor);
}
function message(text) {
  const line = document.createElement('p'); line.textContent = text; result.append(line);
}
function showDraft(text) {
  const draft = document.createElement('textarea');
  draft.readOnly = true; draft.value = text; draft.rows = 5;
  draft.setAttribute('aria-label', 'Prepared message'); result.append(draft);
  const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'secondary';
  copy.textContent = 'Copy message';
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
    catch { draft.focus(); draft.select(); statusLine.textContent = 'Message selected. Use your device’s Copy command.'; }
  };
  result.append(copy);
  if (/^[1-9][0-9]{7,14}$/.test(settings.whatsappNumber)) {
    addLink('Open WhatsApp', 'https://wa.me/' + settings.whatsappNumber + '?text=' + encodeURIComponent(text));
  } else { message('Demo preview · Your message is ready to copy. It has not been sent.'); }
}
function localDate() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
document.querySelectorAll('input[type=date]').forEach(input => { input.min = localDate(); });
document.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => {
  form.querySelector('select').value = button.dataset.pick;
  document.querySelector('#action').scrollIntoView(); form.querySelector('select').focus({preventScroll:true});
}));
const areaPreview = flow === '05' && !httpsLink(settings.mapUrl);
if (flow === '05' && !areaPreview) submit.textContent = 'Get showroom directions';
if (flow === '02' && httpsLink(settings.bookingUrl)) {
  const calendar = document.createElement('a'); calendar.className = 'calendar'; calendar.href = settings.bookingUrl;
  calendar.textContent = 'See live availability'; form.before(calendar);
}
const leadFlow = ['07','08','09'].includes(flow);
if (leadFlow && !httpsLink(settings.formEndpoint)) {
  document.querySelector('#mode-note').textContent = flow === '09'
    ? 'Demo download · You can leave the email field blank.' : 'Demo preview · No details are sent or saved.';
  if (flow === '09') form.querySelector('[type=email]').required = false;
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const values = Object.fromEntries(new FormData(form));
  for (const field of form.querySelectorAll('input, textarea')) {
    if (field.required && !field.value.trim()) {
      field.setCustomValidity('Please enter a value.'); field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), {once:true}); return;
    }
  }
  result.hidden = false; result.replaceChildren(); statusLine.textContent = '';
  const details = Object.entries(values).filter(([,v]) => v.trim()).map(([k,v]) => k + ': ' + v.trim()).join('\n');
  if (leadFlow) {
    const endpoint = httpsLink(settings.formEndpoint);
    if (endpoint) {
      submit.disabled = true; statusLine.textContent = 'Sending…';
      try {
        const response = await fetch(endpoint,{method:'POST', headers:{Accept:'application/json'},body:new FormData(form)});
        if (!response.ok) throw new Error('submission failed');
        statusLine.textContent = flow === '07' ? 'Registration received. Watch your email for seat confirmation.' :
          flow === '08' ? 'You’re on the early-access list.' : 'Your worksheet is ready.';
        form.reset();
      } catch { statusLine.textContent = 'We could not confirm your submission. Please try again.'; return; }
      finally { submit.disabled = false; }
    } else { statusLine.textContent = flow === '09' ? 'Your sample worksheet is ready.' : 'Preview complete. No registration or signup was submitted.'; }
    if (flow === '09') addLink('Download PDF', 'assets/daily-cash-sheet.pdf', true);
  } else if (flow === '04') {
    const url = httpsLink(settings.checkoutUrl);
    if (url) { message('Continue to the seller’s secure checkout.'); addLink('Open secure checkout',url); }
    else message('Demo order · Semester Folio, GH₵65. Checkout will open here once the seller connects a payment link. No payment has been taken.');
  } else if (flow === '05') {
    message(areaPreview ? 'This demo map shows Osu, Accra. It is a neighbourhood guide.' : 'Open the map to see the showroom location.');
    addLink(areaPreview ? 'Open neighbourhood map' : 'Open showroom map',httpsLink(settings.mapUrl) || 'https://www.google.com/maps/search/?api=1&query=Osu%2C+Accra%2C+Ghana');
  } else if (flow === '06') {
    const code = document.createElement('strong'); code.className = 'offer'; code.textContent = settings.promoCode; result.append(code);
    showDraft('Hello ' + brand + ', I would like to order a scarf pair using ' + settings.promoCode + '.');
  } else { showDraft('Hello ' + brand + ',\n' + form.dataset.intent + '\n' + details); }
  result.focus({preventScroll:true});
});
