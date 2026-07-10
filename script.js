/* =========================================================
   NOTCH — script.js
   Оглавление:
   1. Тема (light/dark) с сохранением в localStorage
   2. Шапка: скролл-состояние + прогресс-бар
   3. Мобильное меню
   4. Reveal-анимации при скролле (IntersectionObserver)
   5. Счётчики чисел (hero-статистика, about-статистика)
   6. Hero — интерактивная сетка на canvas
   7. Фильтры портфолио
   8. Слайдер отзывов
   9. Валидация формы обратной связи
   10. Кнопка "наверх" + год в футере
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeaderScroll();
  initMobileNav();
  initReveal();
  initCounters();
  initHeroGrid();
  initWorkFilters();
  initReviewsSlider();
  initContactForm();
  initFooterExtras();
});

/* ---------- 1. ТЕМА ---------- */
function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const stored = localStorage.getItem('notch-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  const initial = stored || (prefersDark ? 'dark' : 'light');
  root.setAttribute('data-theme', initial);

  toggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('notch-theme', next);
  });
}

/* ---------- 2. ШАПКА: скролл + прогресс ---------- */
function initHeaderScroll() {
  const header = document.getElementById('header');
  const progress = document.getElementById('scrollProgress');

  const onScroll = () => {
    const scrollTop = window.scrollY;
    header.classList.toggle('is-scrolled', scrollTop > 10);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progress.style.width = pct + '%';
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- 3. МОБИЛЬНОЕ МЕНЮ ---------- */
function initMobileNav() {
  const burger = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');

  burger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.innerHTML = isOpen
      ? '<svg class="icon"><use href="#icon-close"/></svg>'
      : '<svg class="icon"><use href="#icon-menu"/></svg>';
  });

  mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.innerHTML = '<svg class="icon"><use href="#icon-menu"/></svg>';
    });
  });
}

/* ---------- 4. REVEAL ПРИ СКРОЛЛЕ ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // небольшая ступенчатая задержка для элементов в одной секции
        setTimeout(() => entry.target.classList.add('is-visible'), i * 40);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  items.forEach(item => observer.observe(item));
}

/* ---------- 5. СЧЁТЧИКИ ЧИСЕЛ ---------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'), 10);
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out для приятного замедления в конце
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------- 6. HERO — интерактивная сетка точек ---------- */
function initHeroGrid() {
  const canvas = document.getElementById('heroGrid');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width, height, dots = [];
  const spacing = 34;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    const hero = canvas.parentElement;
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
    buildDots();
  }

  function buildDots() {
    dots = [];
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        dots.push({ x: i * spacing, y: j * spacing, baseR: 1.2 });
      }
    }
  }

  function getAccentColor() {
    const styles = getComputedStyle(document.documentElement);
    return styles.getPropertyValue('--accent').trim() || '#3355FF';
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const color = getAccentColor();
    dots.forEach(dot => {
      const dx = dot.x - mouse.x;
      const dy = dot.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist / 160);
      const r = dot.baseR + influence * 2.6;
      const alpha = 0.18 + influence * 0.5;

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(color, alpha);
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  function hexToRgba(hex, alpha) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* ---------- 7. ФИЛЬТРЫ ПОРТФОЛИО ---------- */
function initWorkFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.work-card');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.getAttribute('data-filter');
      cards.forEach(card => {
        const match = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* ---------- 8. СЛАЙДЕР ОТЗЫВОВ ---------- */
function initReviewsSlider() {
  const track = document.getElementById('reviewsTrack');
  const dotsWrap = document.getElementById('reviewDots');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  if (!track) return;

  const slides = track.children.length;
  let index = 0;
  let autoTimer;

  // Генерируем точки-навигацию
  for (let i = 0; i < slides; i++) {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
    if (i === 0) dot.classList.add('is-active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function update() {
    track.style.transform = `translateX(-${index * 100}%)`;
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle('is-active', i === index));
  }

  function goTo(i) {
    index = (i + slides) % slides;
    update();
    restartAuto();
  }

  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(index + 1), 6000);
  }

  prevBtn.addEventListener('click', () => goTo(index - 1));
  nextBtn.addEventListener('click', () => goTo(index + 1));

  restartAuto();
}

/* ---------- 9. ВАЛИДАЦИЯ ФОРМЫ ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: { el: document.getElementById('name'), error: document.getElementById('nameError') },
    email: { el: document.getElementById('email'), error: document.getElementById('emailError') },
    phone: { el: document.getElementById('phone'), error: document.getElementById('phoneError') },
    message: { el: document.getElementById('message'), error: document.getElementById('messageError') },
  };
  const agree = document.getElementById('agree');
  const agreeError = document.getElementById('agreeError');
  const successBox = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[+]?[\d\s()-]{7,20}$/;

  function setError(field, message) {
    field.el.closest('.form-field').classList.toggle('has-error', Boolean(message));
    field.error.textContent = message || '';
  }

  function validateName() {
    const value = fields.name.el.value.trim();
    if (value.length < 2) { setError(fields.name, 'Введите имя (минимум 2 символа)'); return false; }
    setError(fields.name, ''); return true;
  }

  function validateEmail() {
    const value = fields.email.el.value.trim();
    if (!emailRegex.test(value)) { setError(fields.email, 'Введите корректный email'); return false; }
    setError(fields.email, ''); return true;
  }

  function validatePhone() {
    const value = fields.phone.el.value.trim();
    if (value.length === 0) { setError(fields.phone, ''); return true; } // необязательное поле
    if (!phoneRegex.test(value)) { setError(fields.phone, 'Введите корректный телефон'); return false; }
    setError(fields.phone, ''); return true;
  }

  function validateMessage() {
    const value = fields.message.el.value.trim();
    if (value.length < 10) { setError(fields.message, 'Опишите задачу чуть подробнее (от 10 символов)'); return false; }
    setError(fields.message, ''); return true;
  }

  function validateAgree() {
    if (!agree.checked) { agreeError.textContent = 'Нужно ваше согласие для отправки заявки'; return false; }
    agreeError.textContent = ''; return true;
  }

  // Валидация "на лету" после потери фокуса
  fields.name.el.addEventListener('blur', validateName);
  fields.email.el.addEventListener('blur', validateEmail);
  fields.phone.el.addEventListener('blur', validatePhone);
  fields.message.el.addEventListener('blur', validateMessage);
  agree.addEventListener('change', validateAgree);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successBox.classList.remove('is-visible');

    const validations = [validateName(), validateEmail(), validatePhone(), validateMessage(), validateAgree()];
    const isValid = validations.every(Boolean);

    if (!isValid) {
      const firstError = form.querySelector('.has-error, .form-error:not(:empty)');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Имитация отправки на сервер (в реальном проекте — fetch к API)
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn__label').textContent = 'Отправляем…';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn__label').textContent = 'Отправить заявку';
      successBox.classList.add('is-visible');
      form.reset();
      Object.values(fields).forEach(f => f.el.closest('.form-field').classList.remove('has-error'));
    }, 900);
  });
}

/* ---------- 10. НАВЕРХ + ГОД ---------- */
function initFooterExtras() {
  const toTop = document.getElementById('toTop');
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('year').textContent = new Date().getFullYear();
}
