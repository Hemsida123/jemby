(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = open => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) menu.querySelector('a').focus();
  };
  toggle?.addEventListener('click', () => setMenu(menu.hidden));
  menu?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (!menu || menu.hidden) return;
    if (e.key === 'Escape') { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab') {
      const links = [...menu.querySelectorAll('a[href]')];
      const first = toggle, last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(min-width:851px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  const grid = document.getElementById('product-grid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.product-card')];
    const search = document.getElementById('product-search');
    const category = document.getElementById('category-select');
    const sort = document.getElementById('sort-select');
    const more = document.getElementById('load-more');
    const empty = document.querySelector('.empty-state');
    const count = document.getElementById('result-count');
    let limit = 12;
    const normalize = s => s.toLocaleLowerCase('sv-SE').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/m²|kvm/g, 'm2');
    const render = () => {
      const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
      let matches = cards.filter(c => (!category?.value || c.dataset.category === category.value) && terms.every(t => normalize(c.dataset.name).includes(t)));
      if (sort.value === 'price-asc') matches.sort((a,b) => +a.dataset.price - +b.dataset.price);
      if (sort.value === 'price-desc') matches.sort((a,b) => +b.dataset.price - +a.dataset.price);
      if (sort.value === 'name') matches.sort((a,b) => a.dataset.name.localeCompare(b.dataset.name, 'sv', {numeric:true}));
      cards.forEach(c => c.hidden = true);
      matches.forEach((c,i) => { c.hidden = i >= limit; grid.append(c); });
      count.textContent = `${matches.length} modeller & tillbehör${matches.length > limit ? ` · visar ${limit}` : ''}`;
      empty.hidden = matches.length > 0;
      more.hidden = matches.length <= limit;
      more.textContent = `Visa fler (${Math.min(12, Math.max(0, matches.length - limit))})`;
    };
    document.querySelector('.catalog-filters').addEventListener('submit', e => e.preventDefault());
    search.addEventListener('input', () => { limit = 12; render(); });
    [category, sort].filter(Boolean).forEach(el => el.addEventListener('change', () => { limit = 12; render(); }));
    more.addEventListener('click', () => {
      const old = [...grid.children].filter(c => !c.hidden).length;
      limit += 12; render();
      const next = [...grid.children].filter(c => !c.hidden)[old]?.querySelector('a');
      next?.focus({preventScroll:true});
    });
    document.getElementById('reset-filters').addEventListener('click', () => { search.value = ''; if(category) category.value = ''; sort.value = 'default'; limit = 12; render(); search.focus(); });
    render();
  }
  const lightbox = document.querySelector('.lightbox');
  let opener;
  document.querySelectorAll('.gallery-link').forEach(link => link.addEventListener('click', e => {
    if (!lightbox?.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); opener = link;
    lightbox.querySelector('img').src = link.href;
    lightbox.querySelector('img').alt = link.querySelector('img')?.alt || link.dataset.caption || '';
    lightbox.querySelector('p').textContent = link.dataset.caption || '';
    lightbox.showModal();
  }));
  lightbox?.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) { const r = lightbox.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) lightbox.close(); } });
  lightbox?.addEventListener('close', () => { lightbox.querySelector('img').removeAttribute('src'); opener?.focus({preventScroll:true}); });
  document.querySelectorAll('.thumbnail').forEach(btn => btn.addEventListener('click', () => {
    const main = document.querySelector('.main-product-image');
    const photo = main.querySelector('img');
    photo.removeAttribute('srcset'); photo.src = btn.dataset.full;
    photo.alt = btn.querySelector('img').alt;
    main.href = btn.dataset.full;
    document.querySelectorAll('.thumbnail').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  }));
  const modelEnquiry = document.querySelector('.product-actions > .button');
  const quickEnquiry = document.querySelector('.mobile-contact > a:last-child');
  if (modelEnquiry && quickEnquiry) { quickEnquiry.href = modelEnquiry.href; quickEnquiry.textContent = 'Fråga om modellen'; }
  const form = document.getElementById('enquiry');
  if (form) {
    if (quickEnquiry) quickEnquiry.href = '#enquiry';
    const model = new URLSearchParams(location.search).get('modell');
    if(model) form.elements.model.value = model.slice(0,250);
    form.addEventListener('submit', e => {
      e.preventDefault();
      ['name','place','model','phone','message'].forEach(k => form.elements[k].value = form.elements[k].value.trim());
      if (!form.reportValidity()) return;
      const f = new FormData(form);
      const subject = `Förfrågan till JEMBY${f.get('model') ? ' – ' + f.get('model') : ''}`;
      const body = `Hej Jenny!\n\n${f.get('message')}\n\nModell eller idé: ${f.get('model') || 'Inte bestämt ännu'}\nOrt: ${f.get('place')}\n\n${f.get('name')}\nTelefon: ${f.get('phone') || 'Ej angivet'}`;
      const draft = `mailto:jemby@live.se?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      form.querySelector('.form-status').textContent = 'Mejlutkastet öppnas i din mejlapp. Granska och skicka där. Om inget öppnas kan du mejla direkt till jemby@live.se.';
      window.location.href = draft;
    });
  }
})();
