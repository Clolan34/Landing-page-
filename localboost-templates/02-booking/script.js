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
  info.textContent = [[service.duration, service.price].filter(Boolean).join(' · '), service.description]
    .filter(Boolean).join('. ');
  const choose = document.createElement('button');
  choose.type = 'button';
  choose.dataset.pick = service.name;
  choose.textContent = 'Choose ' + service.name;
  card.append(name, info, choose);
  document.querySelector('#services').append(card);
  treatment.add(new Option(service.name, service.name));
}
const periods = (settings.timeOptions || []).filter(Boolean);
if (!periods.length) periods.push('Any time');
periods.forEach((period, index) => {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'time';
  radio.value = period;
  radio.checked = index === 0;
  label.append(radio, document.createTextNode(' ' + period));
  document.querySelector('.times').append(label);
});

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-');
}

function clearDraft() {
  result.hidden = true;
  retry.hidden = true;
  retry.removeAttribute('href');
  draft.value = '';
  statusLine.textContent = '';
  copy.textContent = 'Copy message';
}

day.min = today();
submit.disabled = !services.length;
submit.textContent = connected ? 'Continue to WhatsApp' : 'Preview my request';
document.querySelector('#mode-note').textContent = connected
  ? 'Tap Send in WhatsApp. Your stylist will reply in the same chat to confirm a time.'
  : 'Demo mode. Preview your message here. A connected salon receives it when you tap Send in WhatsApp.';

if (!services.length) document.querySelector('#mode-note').textContent = 'The salon’s treatment menu will be available here soon.';

try {
  const url = new URL(settings.bookingUrl);
  if (url.protocol === 'https:') {
    const calendar = document.querySelector('#calendar');
    calendar.href = url.href;
    calendar.hidden = false;
  }
} catch { /* A calendar link is optional. */ }

form.addEventListener('input', clearDraft);
for (const button of document.querySelectorAll('[data-pick]')) {
  button.addEventListener('click', () => {
    treatment.value = button.dataset.pick;
    clearDraft();
    document.querySelector('#action').scrollIntoView();
    day.focus({preventScroll: true});
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  day.min = today();
  if (!form.reportValidity()) return;
  const [year, month, date] = day.value.split('-').map(Number);
  const displayDay = new Intl.DateTimeFormat('en-GH', {dateStyle: 'full'})
    .format(new Date(year, month - 1, date, 12));
  const time = form.querySelector('[name="time"]:checked').value;
  const message = [
    'Hi ' + studio + '! I’d like to request an appointment.',
    'Treatment: ' + treatment.value,
    'Preferred date: ' + displayDay,
    'Preferred time: ' + time,
    'Could you confirm an available time?'
  ].join('\n');
  draft.value = message;
  copy.textContent = 'Copy message';
  result.hidden = false;

  if (connected) {
    const url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
    retry.href = url;
    retry.hidden = false;
    statusLine.textContent = 'Tap Send in WhatsApp so your stylist receives the request.';
    window.location.assign(url);
  } else {
    statusLine.textContent = 'Preview only. No appointment has been requested.';
    draft.focus();
  }
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    copy.textContent = 'Copied';
  } catch {
    draft.focus();
    draft.select();
    statusLine.textContent = 'Message selected. Use Copy on your device.';
  }
});
