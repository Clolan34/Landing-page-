'use strict';
const shop = window.supplier;
const page = document.body.dataset.page;
const productsById = new Map(shop.products.map(product => [product.id, product]));
const params = new URLSearchParams(location.search);
const select = selector => document.querySelector(selector);
const create = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
};
function cleanCart(raw) {
  const result = {};
  for (const [id, qty] of Object.entries(raw || {})) {
    if (productsById.has(id) && Number.isInteger(qty) && qty > 0 && qty <= 9999) result[id] = qty;
  }
  return result;
}
// On file URLs, browsers can isolate storage by page. Carry only item IDs and quantities in links.
let portable = location.protocol === 'file:';
let cart = {};
function loadCart() {
  if (portable || params.has('items')) {
    try { return cleanCart(JSON.parse(params.get('items') || '{}')); }
    catch { return {}; }
  }
  try { return cleanCart(JSON.parse(localStorage.getItem(shop.storageKey) || '{}')); }
  catch { portable = true; return {}; }
}
cart = loadCart();
function refreshLinks() {
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.endsWith('.html') || link.getAttribute('href').startsWith('#')) return;
    if (portable && Object.keys(cart).length) url.searchParams.set('items', JSON.stringify(cart));
    else url.searchParams.delete('items');
    link.href = url.href;
  });
  const count = String(Object.keys(cart).length);
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = count; });
}
function saveCart() {
  if (!portable) {
    try { localStorage.setItem(shop.storageKey, JSON.stringify(cart)); }
    catch { portable = true; }
  }
  if (portable) {
    const url = new URL(location.href);
    if (Object.keys(cart).length) url.searchParams.set('items', JSON.stringify(cart));
    else url.searchParams.delete('items');
    try { history.replaceState(null, '', url.href); } catch { /* Outgoing links still carry the list. */ }
  }
  refreshLinks();
}
function discardDraft() {
  if (!select('#draft')) return;
  select('#draft').hidden = true;
  select('#message').value = '';
  select('#status').textContent = '';
  select('#copy').textContent = 'Copy message';
  select('#whatsapp').removeAttribute('href');
}
document.querySelectorAll('[data-brand]').forEach(el => { el.textContent = shop.name; });
document.querySelectorAll('[data-location]').forEach(el => { el.textContent = shop.location; });
document.title = document.title.split(' | ')[0] + ' | ' + shop.name;

function drawDepartments() {
  const list = select('#categories');
  for (const group of shop.categories) {
    const link = create('a', undefined, 'category');
    link.href = 'catalogue.html?department=' + encodeURIComponent(group.id);
    const photo = create('img');
    photo.src = 'assets/' + group.image + '.webp';
    photo.alt = ''; photo.loading = 'lazy'; photo.width = 508; photo.height = 508;
    link.append(photo, create('strong', group.title), create('small', group.detail));
    list.append(link);
  }
}
let feedbackTimer;
function announce(text) {
  const box = select('#feedback');
  box.textContent = text;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { box.textContent = ''; }, 3200);
}
function quantityInput(initial) {
  const input = create('input');
  input.type = 'number'; input.min = '1'; input.max = '9999'; input.step = '1';
  input.required = true; input.value = String(initial);
  return input;
}
function productCard(product) {
  const card = create('article', undefined, 'product');
  const department = shop.categories.find(group => group.id === product.group);
  card.append(create('div', product.id + ' / ' + department.title, 'stock'),
    create('h2', product.name), create('p', product.spec));
  const form = create('form');
  const label = create('label', 'Qty (' + product.unit + ')');
  const qty = quantityInput(1);
  qty.setAttribute('aria-label', 'Quantity for ' + product.name);
  const add = create('button', 'Add to list', 'btn');
  add.type = 'submit'; add.setAttribute('aria-label', 'Add ' + product.name + ' to list');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const next = (cart[product.id] || 0) + qty.valueAsNumber;
    if (next > 9999) { announce('Maximum quantity per item is 9,999.'); return; }
    cart[product.id] = next;
    saveCart();
    announce(product.name + ' added. Quantity on list: ' + next + '.');
  });
  label.append(qty); form.append(label, add); card.append(form);
  return card;
}
function initCatalogue() {
  const department = select('#department');
  for (const group of shop.categories) department.add(new Option(group.title, group.id));
  department.value = shop.categories.some(group => group.id === params.get('department')) ? params.get('department') : '';
  function render() {
    const query = select('#search').value.trim().toLowerCase();
    const matches = shop.products.filter(product =>
      (!department.value || product.group === department.value) &&
      [product.name, product.spec, product.id, product.unit].join(' ').toLowerCase().includes(query));
    select('#matches').textContent = matches.length + (matches.length === 1 ? ' material' : ' materials');
    select('#products').replaceChildren(...matches.map(productCard));
    if (!matches.length) select('#products').append(create('p', 'No matching materials. Try another word or department.'));
  }
  select('#search').addEventListener('input', render);
  department.addEventListener('change', render);
  render();
}
function renderCart() {
  const list = select('#cart-items');
  list.replaceChildren();
  for (const [id, quantity] of Object.entries(cart)) {
    const product = productsById.get(id);
    const row = create('article', undefined, 'quote-row');
    row.append(create('h3', product.name), create('p', id + ' · ' + product.spec));
    const label = create('label', 'Qty (' + product.unit + ')');
    const input = quantityInput(quantity);
    input.setAttribute('aria-label', 'Quantity for ' + product.name);
    input.addEventListener('input', () => {
      discardDraft();
      if (input.validity.valid) { cart[id] = input.valueAsNumber; saveCart(); }
    });
    input.addEventListener('change', () => { if (!input.validity.valid) input.value = String(cart[id]); });
    const remove = create('button', 'Remove', 'remove');
    remove.type = 'button'; remove.setAttribute('aria-label', 'Remove ' + product.name);
    remove.addEventListener('click', () => {
      delete cart[id]; saveCart(); discardDraft(); renderCart();
      (list.querySelector('button') || select('#cart-items + a')).focus();
    });
    label.append(input);
    const controls = create('div', undefined, 'row-controls');
    controls.append(label, remove); row.append(controls); list.append(row);
  }
  const empty = !Object.keys(cart).length;
  if (empty) list.append(create('p', 'Your list is empty. Choose a material in the catalogue to get started.'));
  select('#request button').disabled = empty;
}
function initRequest() {
  const form = select('#request');
  const {buyer, method, place, notes} = form.elements;
  function syncMethod() {
    const deliver = method.value === 'Delivery';
    select('#place-label').hidden = !deliver; place.required = deliver; place.disabled = !deliver;
  }
  method.addEventListener('change', syncMethod);
  form.addEventListener('input', discardDraft);
  syncMethod(); renderCart();
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!Object.keys(cart).length) return;
    const field = [buyer, place].find(input => input.required && !input.value.trim());
    if (field) {
      field.setCustomValidity('Please enter a value.'); field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), {once:true}); return;
    }
    const items = Object.entries(cart).map(([id, qty]) => {
      const p = productsById.get(id);
      return '• ' + p.name + ' (' + id + ', ' + p.spec + ') — ' + qty + ' × ' + p.unit;
    });
    const message = ['Hello ' + shop.name + ',', 'Please quote for these materials:', ...items,
      '', 'Name: ' + buyer.value.trim(), 'Fulfilment: ' + method.value,
      place.disabled ? '' : 'Location: ' + place.value.trim(),
      notes.value.trim() ? 'Notes: ' + notes.value.trim() : ''].filter((line,index) => line || index === 2 + items.length).join('\n');
    const whatsapp = select('#whatsapp');
    const connected = /^[1-9][0-9]{7,14}$/.test(shop.whatsapp);
    whatsapp.hidden = !connected;
    if (connected) whatsapp.href = 'https://wa.me/' + shop.whatsapp + '?text=' + encodeURIComponent(message);
    select('#status').textContent = connected ? 'Review the message, then send it on WhatsApp.' : 'Demo preview. Copy the request below. No message has been sent.';
    select('#message').value = message; select('#draft').hidden = false;
    select('#message').focus();
  });
  select('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(select('#message').value); select('#copy').textContent = 'Copied'; }
    catch { select('#message').focus(); select('#message').select(); select('#status').textContent = 'Message selected. Use Copy on your device.'; }
  });
}
if (page === 'index') drawDepartments();
if (page === 'catalogue') initCatalogue();
if (page === 'delivery') {
  select('#areas').append(...shop.deliveryAreas.map(area => create('li', area)));
  select('#pickup').textContent = shop.pickup;
}
if (page === 'quote') initRequest();
refreshLinks();
function syncStoredList() {
  if (portable) return;
  cart = loadCart(); refreshLinks();
  if (page === 'quote') { discardDraft(); renderCart(); }
}
window.addEventListener('storage', event => { if (event.key === shop.storageKey || event.key === null) syncStoredList(); });
window.addEventListener('pageshow', event => { if (event.persisted) syncStoredList(); });
