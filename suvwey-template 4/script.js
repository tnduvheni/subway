(() => {
  const data = window.SUVWEY_CONTENT || {};
  const setText = (key, value) => {
    document.querySelectorAll(`[data-content="${key}"]`).forEach(el => {
      const val = String(value ?? '');
      if (['heroTitle','heroKicker','location','coordinates','heroStatement','capabilitiesTitle','studioTitle','workTitle','contactTitle','contactDescription'].includes(key)) {
        el.innerHTML = val.split('|').map(escapeHTML).join('<br>');
      } else el.textContent = val;
    });
  };
  const escapeHTML = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  Object.entries(data).forEach(([key, value]) => { if (!Array.isArray(value) && typeof value !== 'object') setText(key, value); });
  if (data.email) document.querySelector('.contact-copy .round-link').href = `mailto:${data.email}`;

  const iconMap = {
    code: '<span class="line-icon code-icon">&lt;/&gt;</span>',
    phone: '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="1.5"/><path d="M10 18h4"/></svg>',
    cloud: '<svg class="line-icon" viewBox="0 0 32 24" aria-hidden="true"><path d="M8 19h17a5 5 0 0 0 .5-10A9 9 0 0 0 8 8a5.5 5.5 0 0 0 0 11Z"/></svg>',
    chart: '<svg class="line-icon" viewBox="0 0 32 28" aria-hidden="true"><path d="M3 25V14h6v11M13 25V7h6v18M23 25V2h6v23"/></svg>'
  };
  const capabilityList = document.getElementById('capability-list');
  (data.capabilities || []).forEach(item => {
    const article = document.createElement('article'); article.className = 'capability';
    article.innerHTML = `${iconMap[item.icon] || iconMap.code}<h3>${escapeHTML(item.title || '')}</h3><p>${escapeHTML(item.description || '')}</p>`;
    capabilityList.appendChild(article);
  });
  const stats = document.getElementById('studio-stats');
  (data.stats || []).forEach(item => {
    const row = document.createElement('div'); row.className = 'stat';
    row.innerHTML = `<strong>${escapeHTML(item.value || '')}</strong><span>${escapeHTML(item.label || '')}</span>`; stats.appendChild(row);
  });
  const projects = document.getElementById('project-grid');
  (data.projects || []).forEach(item => {
    const card = document.createElement('a'); card.className = 'project-card'; card.href = item.url || '#';
    card.innerHTML = `<div class="project-image"><img src="${escapeHTML(item.image || '')}" alt="${escapeHTML(item.alt || '')}" loading="lazy"><span>↗</span></div><div class="project-meta"><div><h3>${escapeHTML(item.name || '')}</h3><p>${escapeHTML(item.type || '')}</p></div><span class="project-arrow">↗</span></div>`;
    projects.appendChild(card);
  });
  const toggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open)); mobileMenu.classList.toggle('is-open', !open);
    document.body.classList.toggle('menu-open', !open);
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false'); mobileMenu.classList.remove('is-open'); document.body.classList.remove('menu-open');
  }));
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.capability, .studio-copy, .stat, .project-card, .contact-panel').forEach(el => { el.classList.add('reveal'); reveal.observe(el); });
})();
