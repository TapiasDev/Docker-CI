(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
  const intro = document.querySelector('.pv-intro');
  const orbital = document.querySelector('.pv-orbital');
  const visual = document.querySelector('.pv-hero-visual');
  const progress = document.querySelector('.pv-scroll-progress');
  let introTimer;
  let observer;
  let introFinished = false;
  const themeToggle = document.querySelector('.pv-theme-toggle');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let savedTheme;
  try { savedTheme = localStorage.getItem('pv-theme'); } catch {}
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    const dark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Activar modo claro' : 'Activar modo oscuro');
    themeToggle.title = dark ? 'Activar modo claro' : 'Activar modo oscuro';
  };
  applyTheme(document.documentElement.dataset.theme);
  themeToggle.addEventListener('click', () => {
    savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(savedTheme);
    try { localStorage.setItem('pv-theme', savedTheme); } catch {}
  });
  systemTheme.addEventListener('change', event => {
    if (savedTheme !== 'light' && savedTheme !== 'dark') applyTheme(event.matches ? 'dark' : 'light');
  });
  const backTop = document.querySelector('.pv-back-top');
  backTop.addEventListener('click', () => {
    document.querySelector('#inicio').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  const scrollSections = [...document.querySelectorAll('.pv-section, .pv-cta')];

  const revealElements = document.querySelectorAll('.pv-hero-copy, .pv-section-heading, .pv-service-card, .pv-focus-copy, .pv-benefit, .pv-about-grid > div, .pv-cta-inner');
  const finishIntro = () => {
    if (introFinished) return;
    introFinished = true;
    clearTimeout(introTimer);
    body.classList.remove('is-introducing');
    intro.remove();
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
          else if (entry.boundingClientRect.top >= window.innerHeight || entry.boundingClientRect.bottom <= 0) entry.target.classList.remove('is-visible');
        });
      }, { threshold: 0.08 });
      revealElements.forEach(element => observer.observe(element));
    } else {
      revealElements.forEach(element => element.classList.add('is-visible'));
    }
  };

  if (!reducedMotion.matches) {
    body.classList.add('motion-enabled', 'is-introducing');
    revealElements.forEach(element => element.setAttribute('data-reveal', ''));
    document.querySelectorAll('.pv-service-card').forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index * 90}ms`);
    });
    introTimer = setTimeout(finishIntro, 2650);
    // Never put a decorative introduction between keyboard users and the page.
    window.addEventListener('keydown', finishIntro, { once: true });
  } else finishIntro();

  let scheduled = false;
  const updateScroll = () => {
    const y = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${total > 0 ? Math.min(1, y / total) : 0})`;
    body.classList.toggle('is-scrolled', y > 20);
    backTop.hidden = y < 350;
    if (!reducedMotion.matches) {
      orbital.style.setProperty('--orbit-scroll', `${Math.min(y, 1200) * 0.035}deg`);
      visual.style.setProperty('--hero-shift', `${Math.min(y, 1000) * -0.045}px`);
      // Progress follows the viewport in both directions, independent of reveal timing.
      const positions = scrollSections.map(section => section.getBoundingClientRect());
      scrollSections.forEach((section, index) => {
        const rect = positions[index];
        if (rect.bottom < 0 || rect.top > innerHeight) return;
        const position = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
        section.style.setProperty('--section-drift', `${(position - 0.5) * -65}px`);
        section.style.setProperty('--section-turn', `${(position - 0.5) * 32}deg`);
        section.style.setProperty('--section-progress', position);
      });
    }
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  window.addEventListener('resize', updateScroll);
  updateScroll();

  const modes = ['01 / Órbita · Ideas conectadas', '02 / Expansión · Nuevas posibilidades', '03 / Sincronía · Una sola dirección'];
  const coordinates = ['↗ 23.5°', '↗ 65.0°', '↗ 90.0°'];
  let mode = 0;
  let pulseTimer;
  orbital.addEventListener('click', () => {
    mode = (mode + 1) % modes.length;
    orbital.dataset.mode = mode;
    document.querySelector('#orbit-caption').textContent = modes[mode];
    document.querySelector('.pv-coordinate').textContent = coordinates[mode];
    orbital.classList.remove('is-pulsing');
    requestAnimationFrame(() => orbital.classList.add('is-pulsing'));
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => orbital.classList.remove('is-pulsing'), 850);
  });
  orbital.addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType !== 'mouse') return;
    const rect = orbital.getBoundingClientRect();
    orbital.style.setProperty('--tilt-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 12}deg`);
    orbital.style.setProperty('--tilt-y', `${((event.clientY - rect.top) / rect.height - 0.5) * -12}deg`);
  });
  orbital.addEventListener('pointerleave', () => {
    orbital.style.setProperty('--tilt-x', '0deg');
    orbital.style.setProperty('--tilt-y', '0deg');
  });

  document.querySelectorAll('.pv-service-art').forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const engaged = button.classList.toggle('is-engaged');
      button.setAttribute('aria-pressed', String(engaged));
    });
  });

  const menu = document.querySelector('.pv-menu-toggle');
  const navigation = document.querySelector('.pv-nav-links');
  const closeMenu = () => {
    navigation.classList.remove('is-open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Abrir menú');
    menu.querySelector('span').textContent = '＋';
  };
  menu.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.querySelector('span').textContent = open ? '−' : '＋';
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.pv-nav')) closeMenu();
  });
  if ('IntersectionObserver' in window) {
    const sections = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navigation.querySelectorAll('a').forEach(link => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -45% 0px', threshold: 0 });
    document.querySelectorAll('main section[id]').forEach(section => sections.observe(section));
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      finishIntro();
      observer?.disconnect();
      body.classList.remove('motion-enabled');
    }
    updateScroll();
  });
})();
