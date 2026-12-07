(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Per-character roll links ─────────────────────────────── */
  document.querySelectorAll('[data-roll]').forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', i);
      const glyph = ch === ' ' ? '\u00a0' : ch;
      span.dataset.char = glyph;
      span.textContent = glyph;
      el.appendChild(span);
    });
  });

  /* ── Nav state ────────────────────────────────────────────── */
  const nav = document.getElementById('siteNav');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const sections = navLinks
    .map((a) => ({ link: a, el: document.getElementById(a.dataset.section) }))
    .filter((item) => item.el);

  function updateActiveLink() {
    const probe = window.innerHeight * 0.42;
    let current = sections[0];
    sections.forEach((item) => {
      if (item.el.getBoundingClientRect().top <= probe) current = item;
    });
    navLinks.forEach((link) => {
      const isCurrent = Boolean(current) && link === current.link;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function updateNavState() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  }

  /* ── Hero parallax ────────────────────────────────────────── */
  const heroMedia = document.querySelector('.hero-media');
  const hero = document.getElementById('hero');
  const stillHero = window.matchMedia('(max-aspect-ratio: 113/100)');

  function updateHero() {
    if (!heroMedia) return;
    // Portrait holds the 16:9 still in a static band so the baked-in
    // wordmark is never cropped. Parallax only applies to wider frames.
    if (!hero || reduceMotion || stillHero.matches) {
      heroMedia.style.transform = '';
      return;
    }
    const y = window.scrollY;
    if (y > hero.offsetHeight + 200) return;
    const shift = y * 0.18;
    const scale = 1 + (y / Math.max(hero.offsetHeight, 1)) * 0.045;
    heroMedia.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
  }

  /* ── Single scroll loop ───────────────────────────────────── */
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateNavState();
      updateActiveLink();
      updateHero();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  updateNavState();
  updateActiveLink();
  updateHero();

  /* ── Scroll reveals ───────────────────────────────────────── */
  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    [...group.querySelectorAll('[data-reveal]')].forEach((el, i) => {
      el.style.setProperty('--d', `${i * 80}ms`);
    });
  });

  const revealEls = [...document.querySelectorAll('[data-reveal]')];

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ── Mobile menu ──────────────────────────────────────────── */
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('mobileMenu');
  const menuFocusables = menu ? [...menu.querySelectorAll('a[href]')] : [];

  function setMenu(open, { restoreFocus = false } = {}) {
    if (!burger || !menu) return;
    if (open === document.body.classList.contains('menu-open')) return;
    document.body.classList.toggle('menu-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));

    if (open) {
      menuFocusables[0]?.focus({ preventScroll: true });
    } else if (restoreFocus) {
      burger.focus({ preventScroll: true });
    }
  }

  burger?.addEventListener('click', () => {
    setMenu(!document.body.classList.contains('menu-open'));
  });

  menu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (!menu?.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, { restoreFocus: true });
      return;
    }

    if (event.key !== 'Tab' || menuFocusables.length === 0) return;
    const first = menuFocusables[0];
    const last = menuFocusables[menuFocusables.length - 1];

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      burger.focus({ preventScroll: true });
    } else if (event.shiftKey && document.activeElement === burger) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      burger.focus({ preventScroll: true });
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1000) setMenu(false);
  });

  /* ── Work wall — duplicate each track for a seamless loop ─── */
  document.querySelectorAll('[data-wall-row]').forEach((track) => {
    track.insertAdjacentHTML('beforeend', track.innerHTML);
  });

  /* ── Showreel play feedback ───────────────────────────────── */
  const playBtn = document.querySelector('.reel-play');
  playBtn?.addEventListener('click', () => {
    const playing = playBtn.classList.toggle('is-playing');
    playBtn.setAttribute('aria-label', playing ? 'Pause showreel' : 'Play showreel');
    playBtn.setAttribute('aria-pressed', String(playing));
  });

  /* ── Pointer-reactive 3D objects ──────────────────────────── */
  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canTilt && !reduceMotion) {
    document.querySelectorAll('.stage').forEach((stage) => {
      if (!stage.querySelector('.object')) return;

      const reset = () => {
        stage.style.setProperty('--tilt-x', '0deg');
        stage.style.setProperty('--tilt-y', '0deg');
      };

      stage.addEventListener('pointermove', (event) => {
        const rect = stage.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        stage.style.setProperty('--tilt-x', `${(-py * 5).toFixed(2)}deg`);
        stage.style.setProperty('--tilt-y', `${(px * 7).toFixed(2)}deg`);
      });

      stage.addEventListener('pointerleave', reset);
      reset();
    });
  }

  /* ── Footer year ──────────────────────────────────────────── */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
