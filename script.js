const modal = document.getElementById('mower-modal');
const openButtons = [document.getElementById('open-mower'), document.getElementById('open-mower-card')];
const closeButtons = document.querySelectorAll('[data-close-modal]');
let lastFocus = null;
function openModal() {
  lastFocus = document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close').focus();
}
function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
}
openButtons.forEach(button => button && button.addEventListener('click', openModal));
closeButtons.forEach(button => button.addEventListener('click', closeModal));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
});
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.desktop-nav');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('mobile-open', !expanded);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('mobile-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();
const form = document.getElementById('quote-form');
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = encodeURIComponent('One-time overgrown yard cleanup quote request');
  const body = encodeURIComponent(
    'Name: ' + data.get('name') + '\n' +
    'Contact: ' + data.get('contact') + '\n' +
    'Property address: ' + data.get('address') + '\n' +
    'Yard details: ' + (data.get('details') || 'Not provided') + '\n\n' +
    'Service requested: mowing and edging only.'
  );
  document.getElementById('form-feedback').textContent = 'Opening your email app with the quote request. Please send the prepared message to complete your request.';
  window.location.href = 'mailto:?subject=' + subject + '&body=' + body;
});