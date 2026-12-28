/* Yane — language switching, estimator, validation and UI behaviors */
(() => {
  'use strict';

  const I18N = window.YANE_I18N || { en: {}, zh: {} };
  const STORAGE_KEY = 'yane-lang';

  /* ---------- Pricing rules ---------- */
  const RATE_PER_CLEANER = 35;        // CA$ per cleaner per hour
  const CREW_SIZE = 2;                // 2 cleaners on every visit
  const LOYALTY_DISCOUNT = 0.05;      // 5% off from the 4th booking onward
  const PACKAGES = {
    'Apartment Cleaning': { baseHours: 2, maxExtraHours: 4 },
    'House Cleaning': { baseHours: 3, maxExtraHours: 4 },
  };

  /* ---------- i18n helpers ---------- */
  let currentLang = 'en';

  const t = (key, vars) => {
    const table = I18N[currentLang] || {};
    let text = table[key] ?? I18N.en[key] ?? key;
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return text;
  };

  const loadLang = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (err) { /* storage may be unavailable in sandboxed previews */ }
    return (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  };
  const saveLang = (lang) => {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (err) { /* ignore */ }
  };

  /* ---------- Element refs ---------- */
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  const langButtons = document.querySelectorAll('.lang-btn');
  const yearEl = document.getElementById('year');

  const packageSelect = document.getElementById('packageSelect');
  const extraHours = document.getElementById('extraHours');
  const loyalty = document.getElementById('loyalty');
  const extraHoursOut = document.getElementById('extraHoursOut');
  const estimateBreakdown = document.getElementById('estimateBreakdown');
  const estimatePrice = document.getElementById('estimatePrice');
  const estimateDiscount = document.getElementById('estimateDiscount');

  const form = document.getElementById('quoteForm');
  const serviceSelect = document.getElementById('service');
  const dateInput = document.getElementById('date');
  const submitBtn = document.getElementById('submitBtn');
  const submitLabel = document.getElementById('submitLabel');
  const success = document.getElementById('formSuccess');
  const successTitle = document.getElementById('successTitle');
  const successBody = document.getElementById('successBody');

  /* ---------- Header shadow ---------- */
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const closeMenu = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', t('menu.open'));
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', t(open ? 'menu.close' : 'menu.open'));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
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

  /* ---------- Instant estimator ---------- */
  const formatCAD = (value) => {
    const isWhole = Math.abs(value - Math.round(value)) < 0.005;
    return 'CA$' + value.toLocaleString('en-US', {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  function updateEstimate() {
    const pkg = PACKAGES[packageSelect.value] || PACKAGES['Apartment Cleaning'];
    const extra = Math.min(Number(extraHours.value) || 0, pkg.maxExtraHours);
    const hours = pkg.baseHours + extra;
    const subtotal = hours * CREW_SIZE * RATE_PER_CLEANER;
    const discount = loyalty.checked ? subtotal * LOYALTY_DISCOUNT : 0;
    const total = subtotal - discount;

    extraHoursOut.textContent = extra + ' ' + t(extra === 1 && currentLang === 'en' ? 'js.hr' : 'js.hrs');
    estimateBreakdown.textContent = t('js.breakdown', { hours });
    estimatePrice.textContent = formatCAD(total);

    if (discount > 0) {
      estimateDiscount.hidden = false;
      estimateDiscount.textContent = t('js.discount', { amount: formatCAD(discount) });
    } else {
      estimateDiscount.hidden = true;
      estimateDiscount.textContent = '';
    }
  }

  const syncPackage = (value, source) => {
    if (!PACKAGES[value]) return;
    if (source !== packageSelect) packageSelect.value = value;
    if (source !== serviceSelect) serviceSelect.value = value;
    updateEstimate();
  };

  packageSelect.addEventListener('change', () => syncPackage(packageSelect.value, packageSelect));
  serviceSelect.addEventListener('change', () => syncPackage(serviceSelect.value, serviceSelect));
  extraHours.addEventListener('input', updateEstimate);
  loyalty.addEventListener('change', updateEstimate);

  /* Package buttons and footer links pre-select the package in both selectors */
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => syncPackage(link.getAttribute('data-service')));
  });

  /* ---------- Quote form ---------- */
  const today = new Date();
  const isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = isoToday;

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : 'js.err.name'),
    phone: (v) => (/^[\d()+\-\s.]{10,}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 10 ? '' : 'js.err.phone'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'js.err.email'),
    date: (v) => (v ? (v < isoToday ? 'js.err.datePast' : '') : 'js.err.date'),
    address: (v) => (v.trim().length >= 5 && /[A-Za-z0-9\u4e00-\u9fff]/.test(v) ? '' : 'js.err.address'),
  };

  let sent = false;
  let sentFirstName = '';
  let sentAddress = '';

  function showFieldError(name, errorKey, force) {
    const input = form.elements[name];
    const field = input.closest('.field');
    if (!force && !field.classList.contains('invalid')) return;
    field.classList.toggle('invalid', Boolean(errorKey));
    field.querySelector('.field-error').textContent = errorKey ? t(errorKey) : '';
  }

  Object.keys(validators).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => showFieldError(name, validators[name](input.value), true));
    input.addEventListener('input', () => showFieldError(name, validators[name](input.value), false));
  });

  function renderSuccess() {
    const option = serviceSelect.options[serviceSelect.selectedIndex];
    const serviceLabel = option ? option.textContent.trim() : serviceSelect.value;
    successTitle.textContent = t('form.successTitle', { name: sentFirstName });
    successBody.textContent = t('form.successBody', { service: serviceLabel, address: sentAddress });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      const errorKey = validators[name](input.value);
      showFieldError(name, errorKey, true);
      if (errorKey && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    sent = true;
    sentFirstName = form.elements.name.value.trim().split(/\s+/)[0];
    sentAddress = form.elements.address.value.trim();
    renderSuccess();
    success.hidden = false;
    submitBtn.disabled = true;
    submitLabel.textContent = t('form.sent');
    success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- Language switching ---------- */
  function applyLanguage(lang) {
    currentLang = I18N[lang] ? lang : 'en';
    saveLang(currentLang);
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('meta.title');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('meta.desc'));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    langButtons.forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    toggle.setAttribute('aria-label', t(nav.classList.contains('open') ? 'menu.close' : 'menu.open'));

    // Re-render dynamic text and any visible validation errors in the new language.
    updateEstimate();
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      if (input.closest('.field').classList.contains('invalid')) {
        showFieldError(name, validators[name](input.value), true);
      }
    });
    if (sent) {
      renderSuccess();
      submitLabel.textContent = t('form.sent');
    }
  }

  langButtons.forEach((btn) => btn.addEventListener('click', () => applyLanguage(btn.dataset.lang)));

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

  /* ---------- Init ---------- */
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  applyLanguage(loadLang());
})();
