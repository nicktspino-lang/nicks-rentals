// Opens and closes the phone menu.
(() => {
  const button = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const set = open => {
    nav.classList.toggle('mobile-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) set(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') set(false); });
})();
