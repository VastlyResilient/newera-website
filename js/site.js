// NewEra Mechanical site behaviour: entrances, the service picture list, the quote stage and the menu.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = 'cubic-bezier(.24,.46,.2,.99)', SPRING = 'cubic-bezier(.22,1.12,.36,1)';
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let lenis = null;
  if (fine && window.Lenis) { try { lenis = new Lenis({ lerp: .1 }); } catch (e) {} }
  if (lenis) { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }

  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => { const o = document.body.classList.toggle('mo'); burger.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); });
  $$('.sheet a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('mo')));

  // entrances with Web Animations (a dropped class transition can never leave content hidden)
  const show = (el, from, delay = 0, dur = 700, ease = E) => { el.style.opacity = 1; el.animate([{ opacity: .001, transform: from }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: ease, fill: 'backwards' }); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target;
    if (el.classList.contains('lines')) return $$('.ln', el).forEach((p, i) => show(p, 'translateX(40px)', 100 + i * 120, 800, SPRING));
    if (el.classList.contains('wm')) return $$('span', el).forEach((s, i) => show(s, 'translateY(60%)', i * 60, 700, SPRING));
    show(el, `translateY(${el.dataset.a || 30}px)`, (+el.dataset.d || 0) * 1000);
  }), { threshold: .12 });
  $$('.lines').forEach(l => { $$('.ln', l).forEach(p => p.style.opacity = 0); io.observe(l); });
  $$('.wm').forEach(w => { $$('span', w).forEach(s => s.style.opacity = 0); io.observe(w); });
  $$('[data-a]').forEach(el => io.observe(el));

  // services: one picture at a time, 6s each with a progress line; runs only while on screen
  const sh = $('.show');
  if (sh) {
    const btns = $$('.list button', sh), imgs = $$('.pic img', sh), data = JSON.parse(sh.dataset.items), big = $('.big', sh), items = $('.items', sh), desc = $('.desc span:last-child', sh), idx = $('.idx', sh);
    let cur = 0, timer = 0, seen = false;
    const set = i => {
      cur = i; clearTimeout(timer); sh.classList.remove('run');
      btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); }); imgs.forEach((m, k) => m.classList.toggle('on', k === i));
      const d = data[i]; big.textContent = d.n; desc.textContent = d.d; idx.textContent = '.0' + (i + 1);
      items.innerHTML = d.items.map(t => `<p>${t}</p>`).join('') + `<a href="${d.href}">${d.cta}</a>`;
      big.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: SPRING });
      if (seen) { void sh.offsetWidth; sh.classList.add('run'); timer = setTimeout(() => set((cur + 1) % btns.length), 6000); }
    };
    btns.forEach((b, i) => b.addEventListener('click', () => set(i)));
    new IntersectionObserver(es => { seen = es[0].isIntersecting; set(cur); }, { threshold: .2 }).observe(sh);
  }

  // what clients say: previous and next, no autoplay
  const say = $('.say .stage');
  if (say) { const qs = $$('blockquote', say); let i = 0; const go = d => { qs[i].classList.remove('on'); i = (i + d + qs.length) % qs.length; qs[i].classList.add('on'); };
    $('.say .prev').addEventListener('click', () => go(-1)); $('.say .next').addEventListener('click', () => go(1)); }

  // hero film: play once it can, keep the still as the poster
  const film = $('.fx video');
  if (film) { const p = film.play(); if (p && p.catch) p.catch(() => {}); }

  const done = new Set();
  const pre = e => { const a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a || done.has(a.href) || a.href === location.href) return; done.add(a.href);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l); };
  addEventListener('pointerover', pre, { passive: true }); addEventListener('touchstart', pre, { passive: true });
})();
