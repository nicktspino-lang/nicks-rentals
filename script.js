const modal = document.getElementById('mower-modal');
let startMowerAuto = () => {};
let stopMowerAuto = () => {};
const openButtons = [document.getElementById('open-mower'), document.getElementById('open-mower-card')];
const closeButtons = document.querySelectorAll('[data-close-modal]');
let lastFocus = null;
function openModal() {
  lastFocus = document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close').focus();
  startMowerAuto();
}
function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  stopMowerAuto();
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
  window.location.href = 'mailto:nicksrentals716@gmail.com?subject=' + subject + '&body=' + body;
});

// Reliable automatic angle carousel for the exact Gravely ZT HD 52 (model 991277).
// Starts immediately when the details modal opens and stops when it closes.
const viewer = document.getElementById('mower-viewer');
if (viewer) {
  const product = document.getElementById('viewer-mower-image');
  const angleReadout = document.getElementById('viewer-angle');
  const views = [
    { src: 'https://images.squarespace-cdn.com/content/v1/6171fe126371a207b0ac9bac/1744769084066-ED4M9E6UIZP45AJHXRDY/991277_ZT-HD_52_FR34.png', angle: 0 },
    { src: 'https://images.squarespace-cdn.com/content/v1/6171fe126371a207b0ac9bac/1744769082696-Z34KTUN178UXH8BKKT4V/991277_ZT-HD_52_FL34.png', angle: 120 },
    { src: 'https://images.squarespace-cdn.com/content/v1/6171fe126371a207b0ac9bac/1744769082701-NXC7KD5A3574WQWYFHB0/991277_ZT-HD_52_PR.png', angle: 240 }
  ];
  // Preload the two alternate angles so the first rotation is not delayed.
  views.slice(1).forEach(view => { const preload = new Image(); preload.src = view.src; });
  let index = 0, timer = null, dragging = false, startX = 0;
  const paint = () => {
    product.classList.add('is-changing');
    window.setTimeout(() => {
      product.src = views[index].src;
      angleReadout.textContent = views[index].angle + '°';
      product.classList.remove('is-changing');
    }, 130);
  };
  const next = direction => {
    index = (index + direction + views.length) % views.length;
    paint();
  };
  stopMowerAuto = () => {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  };
  startMowerAuto = () => {
    stopMowerAuto();
    // Auto-rotation is intentional here because the user explicitly requested it.
    timer = window.setInterval(() => next(1), 1700);
  };
  document.getElementById('viewer-left')?.addEventListener('click', () => next(-1));
  document.getElementById('viewer-right')?.addEventListener('click', () => next(1));
  viewer.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) return;
    dragging = true; startX = event.clientX;
    viewer.setPointerCapture(event.pointerId);
    viewer.classList.add('is-dragging');
    stopMowerAuto();
  });
  viewer.addEventListener('pointermove', event => {
    if (!dragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 32) {
      next(delta < 0 ? 1 : -1);
      startX = event.clientX;
    }
  });
  const stopDrag = () => {
    if (!dragging) return;
    dragging = false;
    viewer.classList.remove('is-dragging');
    startMowerAuto();
  };
  viewer.addEventListener('pointerup', stopDrag);
  viewer.addEventListener('pointercancel', stopDrag);
  product.addEventListener('error', () => {
    angleReadout.textContent = 'IMAGE UNAVAILABLE';
  });
}
