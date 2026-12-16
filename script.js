'use strict';

/**
 * Green Ruya — site interactions
 * Modular, defensive (no-op on missing elements), zero dependencies.
 */
document.addEventListener('DOMContentLoaded', () => {
  initLanguageToggle();
  initStickyHeader();
  initMobileDrawer();
  initHeroSlider();
  initScrollSpy();
  initSmoothAnchors();
  initRevealOnScroll();
  initStatCounters();
  initContactForm();
  initBackToTop();
  initFooterYear();
});

/* -------------------------------------------------------------------------
 * Language toggle (EN <-> AR), persisted in localStorage
 * ---------------------------------------------------------------------- */
function initLanguageToggle() {
  const toggle = document.getElementById('langToggle');
  const html = document.documentElement;
  if (!toggle) return;

  const STORAGE_KEY = 'greenruya-lang';
  let saved = null;
  try { saved = window.localStorage.getItem(STORAGE_KEY); } catch (err) { /* storage unavailable */ }

  const applyLang = (lang) => {
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    toggle.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
  };

  applyLang(saved === 'ar' ? 'ar' : 'en');

  toggle.addEventListener('click', () => {
    const next = html.getAttribute('lang') === 'ar' ? 'en' : 'ar';
    applyLang(next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (err) { /* storage unavailable */ }
  });
}

/* -------------------------------------------------------------------------
 * Sticky / shrinking header on scroll
 * ---------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* -------------------------------------------------------------------------
 * Mobile navigation drawer
 * ---------------------------------------------------------------------- */
function initMobileDrawer() {
  const navToggle = document.getElementById('navToggle');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (!navToggle || !drawer || !backdrop) return;

  const close = () => {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const open = () => {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    isOpen ? close() : open();
  });

  backdrop.addEventListener('click', close);

  drawer.querySelectorAll('.drawer-link, .drawer-cta').forEach((link) => {
    link.addEventListener('click', close);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') close();
  });
}

/* -------------------------------------------------------------------------
 * Hero slider: autoplay, dot navigation, pause on hover/focus
 * ---------------------------------------------------------------------- */
function initHeroSlider() {
  const hero = document.querySelector('.hero');
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  if (!hero || slides.length === 0) return;

  let current = 0;
  let timer = null;
  const AUTOPLAY_MS = 6000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goTo = (index) => {
    const next = (index + slides.length) % slides.length;
    slides[current]?.classList.remove('is-active');
    dots[current]?.classList.remove('is-active');
    dots[current]?.setAttribute('aria-selected', 'false');

    current = next;
    slides[current]?.classList.add('is-active');
    dots[current]?.classList.add('is-active');
    dots[current]?.setAttribute('aria-selected', 'true');
  };

  const start = () => {
    if (reduceMotion) return;
    stop();
    timer = window.setInterval(() => goTo(current + 1), AUTOPLAY_MS);
  };
  const stop = () => { if (timer) { window.clearInterval(timer); timer = null; } };

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const index = Number(dot.dataset.index || 0);
      goTo(index);
      start();
    });
  });

  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);

  start();
}

/* -------------------------------------------------------------------------
 * Scrollspy: highlight the nav link matching the section in view
 * ---------------------------------------------------------------------- */
function initScrollSpy() {
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const links = Array.from(document.querySelectorAll('.nav-link'));
  if (sections.length === 0 || links.length === 0 || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === id);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* -------------------------------------------------------------------------
 * Smooth-scroll anchor links, accounting for the fixed header height
 * ---------------------------------------------------------------------- */
function initSmoothAnchors() {
  const header = document.getElementById('siteHeader');
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      const offset = (header?.offsetHeight || 0) + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      history.pushState(null, '', id);
    });
  });
}

/* -------------------------------------------------------------------------
 * Reveal-on-scroll animations
 * ---------------------------------------------------------------------- */
function initRevealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

/* -------------------------------------------------------------------------
 * Animated stat counters, triggered once when visible
 * ---------------------------------------------------------------------- */
function initStatCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length === 0) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* -------------------------------------------------------------------------
 * Contact form: client-side validation + simulated submit feedback
 * ---------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form) return;

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isAr = () => document.documentElement.getAttribute('lang') === 'ar';

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status ${type ? `is-${type}` : ''}`.trim();
  };

  const validateField = (field) => {
    const wrapper = field.closest('.form-field');
    if (!wrapper) return true;
    let valid = field.value.trim().length > 0;
    if (valid && field.type === 'email') valid = EMAIL_RE.test(field.value.trim());
    wrapper.classList.toggle('has-error', !valid);
    return valid;
  };

  form.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.closest('.form-field')?.classList.contains('has-error')) validateField(field);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) {
      setStatus(
        isAr() ? 'يرجى تصحيح الحقول المظللة أعلاه.' : 'Please correct the highlighted fields above.',
        'error'
      );
      return;
    }

    const submitBtn = form.querySelector('.form-submit');
    if (submitBtn) submitBtn.setAttribute('disabled', 'true');
    setStatus(isAr() ? 'جارٍ الإرسال...' : 'Sending...', '');

    window.setTimeout(() => {
      setStatus(
        isAr()
          ? 'شكرًا لك — تم إرسال رسالتك بنجاح. سنتواصل معك قريبًا.'
          : 'Thank you — your message has been sent. We will be in touch shortly.',
        'success'
      );
      form.reset();
      form.querySelectorAll('.form-field').forEach((wrapper) => wrapper.classList.remove('has-error'));
      if (submitBtn) submitBtn.removeAttribute('disabled');
    }, 900);
  });
}

/* -------------------------------------------------------------------------
 * Back-to-top button
 * ---------------------------------------------------------------------- */
function initBackToTop() {
  const button = document.getElementById('backToTop');
  if (!button) return;

  window.addEventListener(
    'scroll',
    () => button.classList.toggle('is-visible', window.scrollY > 700),
    { passive: true }
  );

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* -------------------------------------------------------------------------
 * Footer year
 * ---------------------------------------------------------------------- */
function initFooterYear() {
  const year = document.getElementById('year');
  if (!year) return;
  year.textContent = String(new Date().getFullYear());
}
