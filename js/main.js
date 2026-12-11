(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // loader
  window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 900));
  setTimeout(() => $('#loader').classList.add('done'), 3500);

  $('#yr').textContent = new Date().getFullYear();

  // header shrink + active link + hero parallax
  const header = $('#header'), heroImg = $('#heroImg');
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const sections = links.map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    if (heroImg && y < innerHeight * 1.2) heroImg.style.transform = `scale(1.12) translateY(${y * 0.12}px)`;
    let cur = 0;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $$('.nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // reveal on scroll + counters
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('.img-reveal', e.target).forEach(el => el.classList.add('in'));
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .img-reveal').forEach(el => io.observe(el));

  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), dur = 1600;
    const tick = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // service filters
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    const f = b.dataset.filter;
    $$('.svc').forEach(s => {
      const show = f === 'all' || s.dataset.cat === f;
      s.classList.toggle('hide', !show);
      if (show) { s.classList.remove('in'); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('in'))); }
    });
  }));

  // service modal
  const modal = $('#modal');
  const openSvc = card => {
    const img = $('img', card);
    $('#mImg').src = img.src; $('#mImg').alt = img.alt;
    $('#mTag').textContent = $('.svc-tag', card).textContent;
    $('#mTitle').textContent = $('h3', card).textContent;
    $('#mBody').innerHTML = $('.more', card).innerHTML;
    const sel = $('#fService'), name = $('h3', card).textContent.toLowerCase();
    [...sel.options].forEach((o, i) => { if (name.includes(o.text.toLowerCase().split(' ')[0])) sel.selectedIndex = i; });
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    $('.modal-content').scrollTop = 0;
  };
  const closeModal = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
  $$('.svc').forEach(c => {
    c.addEventListener('click', () => openSvc(c));
    c.addEventListener('keydown', e => { if (e.key === 'Enter') openSvc(c); });
  });
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));

  // lightbox
  const lb = $('#lightbox'), items = $$('#lbGrid a'); let idx = 0;
  const show = i => { idx = (i + items.length) % items.length; const a = items[idx]; $('#lbImg').src = a.href; $('#lbImg').alt = $('img', a).alt; $('#lbCap').textContent = $('figcaption', a).textContent; };
  items.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; }));
  const closeLb = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  $('.lb-x').addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  $('.lb-prev').addEventListener('click', () => show(idx - 1));
  $('.lb-next').addEventListener('click', () => show(idx + 1));

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeLb(); }
    if (lb.classList.contains('open')) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); }
  });

  // booking form -> WhatsApp
  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim();
    if (!name) { f.name.focus(); f.name.style.borderColor = '#b3261e'; return; }
    const lines = [
      'Hello House of Harbby! I would like to book a consultation.',
      `Name: ${name}`,
      f.phone.value && `Phone: ${f.phone.value}`,
      `Service: ${f.service.value}`,
      f.date.value && `Event date: ${f.date.value}`,
      f.message.value && `Details: ${f.message.value}`
    ].filter(Boolean).join('\n');
    window.open('https://wa.me/2347084390771?text=' + encodeURIComponent(lines), '_blank', 'noopener');
  });
})();
