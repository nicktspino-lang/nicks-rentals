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

// Automatic product-angle viewer. Three matching Gravely ZT HD 52 product photos
// rotate on a timer while the modal is open; swipe and arrow controls remain available.
const viewer = document.getElementById('mower-viewer');
if (viewer) {
  const product = document.getElementById('viewer-mower-image');
  const angleReadout = document.getElementById('viewer-angle');
  const views = [
    { src: 'https://etmrentals.com/wp-content/uploads/991277_ZT-HD_52_FR34-1200x900-33e90ef-e1701198840552-768x522.png', angle: 0 },
    { src: 'https://etmrentals.com/wp-content/uploads/991277_ZT-HD_52_FL34-1200x900-33e90ef-768x576.png', angle: 120 },
    { src: 'https://etmrentals.com/wp-content/uploads/991277_ZT-HD_52_PR-1200x900-33e90ef-768x576.png', angle: 240 }
  ];
  let index = 0, timer = null, dragging = false, startX = 0, moved = false;
  const paint = () => {
    product.classList.add('is-changing');
    window.setTimeout(() => {
      product.src = views[index].src;
      angleReadout.textContent = views[index].angle + '°';
      product.classList.remove('is-changing');
    }, 140);
  };
  const next = direction => {
    index = (index + direction + views.length) % views.length;
    paint();
  };
  const stopAuto = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };
  const startAuto = () => {
    stopAuto();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = window.setInterval(() => next(1), 1450);
    }
  };
  document.getElementById('viewer-left')?.addEventListener('click', () => next(-1));
  document.getElementById('viewer-right')?.addEventListener('click', () => next(1));
  viewer.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) return;
    dragging = true; moved = false; startX = event.clientX;
    viewer.setPointerCapture(event.pointerId); viewer.classList.add('is-dragging');
    stopAuto();
  });
  viewer.addEventListener('pointermove', event => {
    if (!dragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 34 && !moved) {
      next(delta < 0 ? 1 : -1);
      moved = true;
      startX = event.clientX;
    }
  });
  const stopDrag = () => {
    if (!dragging) return;
    dragging = false; viewer.classList.remove('is-dragging');
    startAuto();
  };
  viewer.addEventListener('pointerup', stopDrag);
  viewer.addEventListener('pointercancel', stopDrag);
  const observer = new MutationObserver(() => {
    if (modal.classList.contains('is-open')) startAuto();
    else stopAuto();
  });
  observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
}
