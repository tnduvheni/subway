(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Mobile menu ──────────────────────────────────────────── */
  const toggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      mobileMenu.classList.toggle('is-open', !open);
      document.body.classList.toggle('menu-open', !open);
      toggle.setAttribute('aria-label', !open ? 'Close menu' : 'Open menu');
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-label', 'Open menu');
        toggle.focus({ preventScroll: true });
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) {
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-label', 'Open menu');
      }
    });
  }

  /* ── Active nav link on scroll ───────────────────────────── */
  const navLinks = [...document.querySelectorAll('.desktop-nav a[href^="#"]')];
  const sectionIds = navLinks.map(a => a.getAttribute('href').slice(1));

  function updateActiveNav() {
    const probe = window.innerHeight * 0.42;
    let current = sectionIds[0];
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= probe) current = id;
    });
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === '#' + current;
      link.style.opacity = active ? '1' : '';
      link.style.fontWeight = active ? '700' : '';
    });
  }

  /* ── Sticky header shadow ─────────────────────────────────── */
  const header = document.querySelector('.site-header');
  function updateHeader() {
    if (!header) return;
    header.style.boxShadow = window.scrollY > 10
      ? '0 1px 0 rgba(20,20,18,.12), 0 4px 24px rgba(20,20,18,.06)'
      : '';
  }

  /* ── Scroll loop ──────────────────────────────────────────── */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateHeader();
      updateActiveNav();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateHeader();
  updateActiveNav();

  /* ── Curtain reveal ───────────────────────────────────────── */
  // Each section with class .curtain slides up from its own floor
  // when it enters the viewport.
  const curtains = [...document.querySelectorAll('.curtain')];

  if (reduceMotion) {
    // skip animation entirely — open all immediately
    curtains.forEach(el => el.classList.add('is-open'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        // stagger: delay based on how far down the page the section is
        // so sections that are already partially visible on load
        // don't all fire at once with zero delay
        entry.target.classList.add('is-open');
        io.unobserve(entry.target);
      });
    }, {
      // fire when 8% of the section enters the viewport from below
      threshold: 0.08,
      rootMargin: '0px 0px -4% 0px'
    });

    curtains.forEach(el => io.observe(el));
  } else {
    curtains.forEach(el => el.classList.add('is-open'));
  }

  /* ── Contact form ─────────────────────────────────────────── */
  const form = document.querySelector('.contact-form');

  if (form) {
    const steps          = [...form.querySelectorAll('.form-step')];
    const stepLabels     = [...form.querySelectorAll('[data-step-label]')];
    const stepCurrent    = form.querySelector('[data-step-current]');
    const progressFill   = form.querySelector('[data-progress-fill]');
    const progressTrack  = form.querySelector('.form-progress-track');
    const brief          = form.querySelector('#projectBrief');
    const briefCount     = form.querySelector('[data-count]');
    const submitBtn      = form.querySelector('.form-submit');
    const card           = form.closest('.contact-card');
    const success        = document.querySelector('[data-success]');
    const successTitle   = success ? success.querySelector('[data-success-title]') : null;

    let currentStep = 0;
    let lastMailto = '';
    let lastBrief = '';
    let submitLabel = submitBtn ? submitBtn.innerHTML : '';

    const pad = n => String(n).padStart(2, '0');

    form.querySelectorAll('.form-question').forEach(el => el.setAttribute('tabindex', '-1'));

    function updateCount() {
      if (!brief || !briefCount) return;
      briefCount.textContent = `${brief.value.length} / 500`;
    }

    function showError(key, message) {
      const el = form.querySelector(`[data-error="${key}"]`);
      if (!el) return;
      el.textContent = message;
      el.classList.toggle('is-visible', Boolean(message));
    }

    function clearError(key) {
      const el = form.querySelector(`[data-error="${key}"]`);
      if (!el) return;
      el.textContent = '';
      el.classList.remove('is-visible');
    }

    function clearAllErrors() {
      form.querySelectorAll('[data-error]').forEach(el => {
        el.textContent = '';
        el.classList.remove('is-visible');
      });
      form.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
    }

    function focusStep() {
      const legend = steps[currentStep].querySelector('.form-question');
      if (legend) legend.focus({ preventScroll: true });
    }

    function setStep(next) {
      currentStep = Math.max(0, Math.min(next, steps.length - 1));

      steps.forEach((step, i) => {
        const active = i === currentStep;
        step.classList.toggle('is-active', active);
        step.hidden = !active;
      });

      stepLabels.forEach((label, i) => {
        label.classList.toggle('is-active', i === currentStep);
        label.classList.toggle('is-done', i < currentStep);
      });

      if (stepCurrent) stepCurrent.textContent = pad(currentStep + 1);
      if (progressFill) progressFill.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
      if (progressTrack) {
        progressTrack.setAttribute('aria-valuenow', String(currentStep + 1));
        progressTrack.setAttribute('aria-valuetext', `Step ${currentStep + 1} of ${steps.length}`);
      }
    }

    function validateStep(index) {
      clearAllErrors();

      if (index === 0) {
        const type = form.querySelector('input[name="projectType"]:checked');
        if (!type) {
          showError('projectType', 'Choose the closest fit — you can change it later.');
          const first = form.querySelector('input[name="projectType"]');
          if (first) first.focus();
          return false;
        }
        return true;
      }

      if (index === 1) {
        const value = brief ? brief.value.trim() : '';
        if (!value) {
          if (brief) {
            brief.setAttribute('aria-invalid', 'true');
            brief.focus();
          }
          showError('brief', 'Give us a sentence or two so we can reply properly.');
          return false;
        }
        if (value.length < 10) {
          if (brief) {
            brief.setAttribute('aria-invalid', 'true');
            brief.focus();
          }
          showError('brief', 'A few more words will help us make the first reply count.');
          return false;
        }
        return true;
      }

      if (index === 2) {
        const name = form.querySelector('#contactName');
        const email = form.querySelector('#contactEmail');
        const nameValue = name ? name.value.trim() : '';
        const emailValue = email ? email.value.trim() : '';
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        let valid = true;

        if (!nameValue) {
          if (name) {
            name.setAttribute('aria-invalid', 'true');
            name.focus();
          }
          showError('name', 'We need a name to say hello.');
          valid = false;
        } else if (nameValue.length < 2) {
          if (name) {
            name.setAttribute('aria-invalid', 'true');
            name.focus();
          }
          showError('name', 'That looks a little short — what should we call you?');
          valid = false;
        }

        if (!emailValue) {
          if (email) {
            email.setAttribute('aria-invalid', 'true');
            if (valid) email.focus();
          }
          showError('email', 'Add an email so we can reply.');
          valid = false;
        } else if (!emailPattern.test(emailValue)) {
          if (email) {
            email.setAttribute('aria-invalid', 'true');
            if (valid) email.focus();
          }
          showError('email', 'That email doesn\'t look quite right.');
          valid = false;
        }

        return valid;
      }

      return true;
    }

    function collect() {
      const data = new FormData(form);
      const value = key => String(data.get(key) || '').trim();
      return {
        projectType: value('projectType'),
        brief: value('brief'),
        budget: value('budget'),
        timeline: value('timeline'),
        name: value('name'),
        email: value('email'),
        company: value('company'),
        source: value('source'),
        _gotcha: value('_gotcha')
      };
    }

    function buildBrief(data) {
      return [
        'Hi Suvwey team,',
        '',
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Company: ${data.company || '—'}`,
        '',
        `Project type: ${data.projectType || '—'}`,
        `Budget: ${data.budget || 'Not specified'}`,
        `Timeline: ${data.timeline || 'Not specified'}`,
        `Heard about you via: ${data.source || '—'}`,
        '',
        'About the project:',
        data.brief,
        '',
        'Sent from suvwey.com'
      ].join('\n');
    }

    function buildMailto(data) {
      const subject = `New project enquiry — ${data.projectType || 'Suvwey'}${data.company ? ` (${data.company})` : ''}`;
      return `mailto:suvweyconsult@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBrief(data))}`;
    }

    function showSuccess(data, delivered) {
      if (!success) return;

      const firstName = (data.name || '').trim().split(/\s+/)[0] || 'there';
      const kicker = success.querySelector('[data-success-kicker]');
      const copy = success.querySelector('[data-success-copy]');
      const summaryType = success.querySelector('[data-summary-type]');
      const summaryEmail = success.querySelector('[data-summary-email]');
      const mailLink = success.querySelector('[data-mailto]');

      if (successTitle) successTitle.textContent = delivered ? `Thanks, ${firstName}.` : `Nearly there, ${firstName}.`;
      if (kicker) kicker.textContent = delivered ? 'ENQUIRY SENT' : 'ENQUIRY READY';
      if (copy) {
        copy.textContent = delivered
          ? 'Message received. We\'ll read it properly and reply within one business day.'
          : 'Your email app should be open with your brief filled in. Hit send and we\'ll take it from there.';
      }
      if (summaryType) summaryType.textContent = data.projectType || '—';
      if (summaryEmail) summaryEmail.textContent = data.email || '—';
      if (mailLink) {
        mailLink.hidden = delivered;
        if (lastMailto) mailLink.href = lastMailto;
      }

      form.hidden = true;
      success.hidden = false;
      success.classList.add('is-visible');

      requestAnimationFrame(() => {
        if (successTitle) successTitle.focus({ preventScroll: true });
        success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      });
    }

    form.addEventListener('input', event => {
      const target = event.target;
      if (target === brief) updateCount();
      if (target.name) clearError(target.name);
      if (target.getAttribute('aria-invalid') === 'true') target.removeAttribute('aria-invalid');
    });

    form.addEventListener('change', event => {
      if (event.target.name === 'projectType') clearError('projectType');
    });

    form.querySelectorAll('[data-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!validateStep(currentStep)) return;
        setStep(currentStep + 1);
        focusStep();
      });
    });

    form.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => {
        setStep(currentStep - 1);
        focusStep();
      });
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();

      // Enter in an earlier step should feel like "next", not a dead end.
      if (currentStep < steps.length - 1) {
        if (validateStep(currentStep)) {
          setStep(currentStep + 1);
          focusStep();
        }
        return;
      }

      if (!validateStep(2)) return;

      const data = collect();
      if (data._gotcha) return;

      const endpoint = (form.dataset.endpoint || '').trim();
      lastMailto = buildMailto(data);
      lastBrief = buildBrief(data);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'PREPARING <span aria-hidden="true">…</span>';
      }

      try {
        if (endpoint) {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(data)
          });
          if (!response.ok) throw new Error(`Form endpoint returned ${response.status}`);
          showSuccess(data, true);
        } else {
          showSuccess(data, false);
          window.setTimeout(() => { window.location.href = lastMailto; }, 60);
        }
      } catch (error) {
        // Keep the enquiry moving: fall back to a pre-filled email.
        showSuccess(data, false);
        window.setTimeout(() => { window.location.href = lastMailto; }, 60);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = submitLabel;
        }
      }
    });

    const copyBtn = success ? success.querySelector('[data-copy]') : null;
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!lastBrief) return;
        const original = copyBtn.textContent;
        try {
          await navigator.clipboard.writeText(lastBrief);
          copyBtn.textContent = 'COPIED ✓';
        } catch (error) {
          const helper = document.createElement('textarea');
          helper.value = lastBrief;
          helper.style.position = 'fixed';
          helper.style.opacity = '0';
          document.body.appendChild(helper);
          helper.select();
          document.execCommand('copy');
          document.body.removeChild(helper);
          copyBtn.textContent = 'COPIED ✓';
        }
        window.setTimeout(() => { copyBtn.textContent = original; }, 2000);
      });
    }

    const resetBtn = success ? success.querySelector('[data-reset]') : null;
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        clearAllErrors();
        updateCount();
        lastMailto = '';
        lastBrief = '';
        success.hidden = true;
        success.classList.remove('is-visible');
        form.hidden = false;
        setStep(0);
        focusStep();
        if (card) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      });
    }

    updateCount();
    setStep(0);
  }

  /* ── Footer year ──────────────────────────────────────────── */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });

})();
