// Green Ruya: header state, mobile menu, investment wheel, contact form.
(() => {
  const header = document.querySelector('.site-header');
  const menu = header.querySelector('.menu-btn');

  const onScroll = () => header.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && header.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false));

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Where we invest: the wheel and the list highlight each other.
  const wheel = document.querySelector('.wheel');
  if (wheel) {
    const all = document.querySelectorAll('[data-area]');
    const show = (area) => {
      wheel.classList.toggle('has-active', Boolean(area));
      all.forEach((el) => el.classList.toggle('active', el.dataset.area === area));
    };
    all.forEach((el) => {
      el.addEventListener('pointerenter', () => show(el.dataset.area));
      el.addEventListener('pointerleave', () => show(null));
      el.addEventListener('focus', () => show(el.dataset.area));
      el.addEventListener('blur', () => show(null));
      el.addEventListener('click', () => show(el.dataset.area));
    });
  }

  // Contact form: opens a prepared message in the visitor's email app (no server needed).
  const form = document.getElementById('contact-form');
  if (form) {
    const status = form.querySelector('.status');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fields = [...form.querySelectorAll('[required]')];
      fields.forEach((f) => f.setAttribute('aria-invalid', String(!f.value.trim() || !f.checkValidity())));
      const bad = fields.find((f) => f.getAttribute('aria-invalid') === 'true');
      if (bad) { status.textContent = form.dataset.error; bad.focus(); return; }
      const v = (n) => form.elements.namedItem(n).value.trim();
      const body = `${v('message')}\n\n${v('name')}\n${v('email')}`;
      window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(v('subject') || v('name'))}&body=${encodeURIComponent(body)}`;
      status.textContent = form.dataset.done;
    });
  }
})();
