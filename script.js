/* FreshNest — interactive behaviors (no dependencies) */
(() => {
  'use strict';

  /* ---------- Header shadow on scroll ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  const closeMenu = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-question').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Instant price estimator ($40 / hour) ---------- */
  const HOURLY_RATE = 40;
  const MIN_HOURS = 2;
  // Estimated hours by service or plan for a 1-bedroom, 1-bathroom home.
  const BASE_HOURS = {
    'Regular Home Cleaning': 2,
    'Deep Cleaning': 4,
    'Move-In / Move-Out': 5,
    'Eco-Friendly Care': 2,
    'Essential': 2,
    'Signature': 3,
    'Deep Reset': 5,
  };

  const bedrooms = document.getElementById('bedrooms');
  const bathrooms = document.getElementById('bathrooms');
  const cleanType = document.getElementById('cleanType');
  const serviceSelect = document.getElementById('service');
  const bedroomsOut = document.getElementById('bedroomsOut');
  const bathroomsOut = document.getElementById('bathroomsOut');
  const estimatePrice = document.getElementById('estimatePrice');
  const estimateHours = document.getElementById('estimateHours');

  const formatMoney = (value) => '$' + Math.round(value).toLocaleString('en-US');

  function estimateHoursFor(clean, beds, baths) {
    const base = BASE_HOURS[clean] ?? BASE_HOURS['Regular Home Cleaning'];
    const raw = base + (beds - 1) * 0.5 + (baths - 1) * 0.75;
    return Math.max(MIN_HOURS, Math.ceil(raw * 2) / 2); // round up to the nearest half hour
  }

  function updateEstimate() {
    bedroomsOut.textContent = bedrooms.value;
    bathroomsOut.textContent = bathrooms.value;
    const hours = estimateHoursFor(cleanType.value, Number(bedrooms.value), Number(bathrooms.value));
    estimateHours.textContent = hours.toFixed(hours % 1 ? 1 : 0) + ' hrs × $' + HOURLY_RATE + '/hr';
    estimatePrice.textContent = formatMoney(hours * HOURLY_RATE);
  }

  function setClean(value) {
    if (!(value in BASE_HOURS)) return;
    cleanType.value = value;
    serviceSelect.value = value;
    updateEstimate();
  }

  bedrooms.addEventListener('input', updateEstimate);
  bathrooms.addEventListener('input', updateEstimate);
  cleanType.addEventListener('change', () => setClean(cleanType.value));
  serviceSelect.addEventListener('change', () => setClean(serviceSelect.value));
  updateEstimate();

  /* ---------- Pre-select service from links ---------- */
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => setClean(link.getAttribute('data-service')));
  });

  /* ---------- Quote form validation ---------- */
  const form = document.getElementById('quoteForm');
  const success = document.getElementById('formSuccess');
  const dateInput = document.getElementById('date');
  const today = new Date();
  const isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = isoToday;

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    phone: (v) => (/^[\d()+\-\s.]{10,}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 10 ? '' : 'Please enter a valid phone number.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    date: (v) => (v ? (v < isoToday ? 'Please choose today or a later date.' : '') : 'Please choose a preferred date.'),
  };

  Object.keys(validators).forEach((fieldName) => {
    const input = form.elements[fieldName];
    const field = input.closest('.field');
    const error = field.querySelector('.field-error');
    const check = () => {
      const message = validators[fieldName](input.value);
      field.classList.toggle('invalid', Boolean(message));
      error.textContent = message;
      return !message;
    };
    input.addEventListener('blur', check);
    input.addEventListener('input', () => {
      if (field.classList.contains('invalid')) check();
    });
    input.dataset.check = 'true';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    Object.keys(validators).forEach((fieldName) => {
      const input = form.elements[fieldName];
      const field = input.closest('.field');
      const message = validators[fieldName](input.value);
      field.classList.toggle('invalid', Boolean(message));
      field.querySelector('.field-error').textContent = message;
      if (message && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    document.getElementById('successName').textContent = form.elements.name.value.trim().split(/\s+/)[0];
    document.getElementById('successService').textContent = serviceSelect.value;
    success.hidden = false;
    form.querySelector('button[type="submit"]').textContent = 'Request Sent ✓';
    form.querySelector('button[type="submit"]').disabled = true;
    success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
