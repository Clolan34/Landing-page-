'use strict';
const field = document.querySelector('#filter');
const summary = document.querySelector('#summary');
const list = document.querySelector('#appointments');
document.querySelector('#salon-name').textContent = window.CLIENT.name;
let version = 0;
async function load() {
  const current = ++version;
  summary.textContent = 'Loading bookings…';
  list.replaceChildren();
  try {
    const response = await fetch('/api/admin/bookings?day=' + encodeURIComponent(field.value),{cache:'no-store'});
    if (!response.ok) throw new Error(response.status === 403 ? 'Sign in with the salon administrator’s account.' : 'Could not load bookings. Try Refresh.');
    const {bookings} = await response.json();
    if (version !== current) return;
    summary.textContent = bookings.length ? bookings.length + (bookings.length === 1 ? ' appointment' : ' appointments') : 'No bookings for this period.';
    for (const b of bookings) {
      const card = document.createElement('article');
      card.className = 'staff-card';
      const title = document.createElement('h2');
      title.textContent = b.day + ' · ' + b.start + '–' + b.end;
      const name = document.createElement('p');
      name.textContent = b.customer + ' · ' + b.service;
      const phone = document.createElement('a');
      phone.textContent = b.phone; phone.href = 'tel:' + b.phone.replace(/[^\d+]/g,'');
      const ref = document.createElement('small');
      ref.textContent = 'Reference ' + b.reference;
      card.append(title,name,phone,ref); list.append(card);
    }
  } catch (error) { if (version === current) summary.textContent = error.message; }
}
field.addEventListener('change',load);
document.querySelector('#upcoming').onclick = () => { field.value = ''; load(); };
document.querySelector('#refresh').onclick = load;
load();
