/* Final version: the DNA that becomes a fingerprint, the comparisons, the services and the philosophy. site.js runs the menu and the entrances. */
(() => {
  const D = document, live = D.documentElement.classList.contains('live');
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);

  /* 1. Opening: the DNA turns (a film). The scroll fades it into the fingerprint, whose light follows the pointer */
  const sec = $('.fh'), bg = $('.fh__bg'), film = $('.fh video'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (live && bg) {
    const thin = matchMedia('(max-width:760px)'); let q = 0, lx = 0, tx = null, on = true, raf = 0, last = performance.now();
    const src = () => { film.classList.remove('on'); film.src = thin.matches ? film.dataset.tallSrc : film.dataset.wideSrc; film.load(); film.play().catch(() => {}); };
    film.addEventListener('playing', () => film.classList.add('on')); thin.addEventListener('change', src); src();
    const draw = now => {
      raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; const p = +sec.dataset.p || 0, to = clamp((p - .2) / .45);
      q += (to - q) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - q) < .001) q = to; const aim = tx === null ? .5 + .5 * Math.sin(now * .0006) : tx; lx += (aim - lx) * (1 - Math.exp(-dt * 3));
      bg.style.setProperty('--q', ease(clamp((q - .25) / .75)).toFixed(4)); bg.style.setProperty('--a', (1 - ease(clamp(q / .62))).toFixed(4)); bg.style.setProperty('--lx', lx.toFixed(3));
      if (q > .7 && !film.paused) film.pause(); else if (on && q < .65 && film.paused && film.readyState) film.play().catch(() => {});
      if (on) raf = requestAnimationFrame(draw);
    };
    new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = performance.now(); if (on) { if (!raf) raf = requestAnimationFrame(draw); } else film.pause(); }).observe(sec);
    if (fine) sec.addEventListener('pointermove', e => { tx = e.clientX / innerWidth; });
  }

  /* 2. Comparisons: start with the after, drag to see the before. The page scroll never moves them */
  const cats = $$('[data-cat]').map(el => ({ el, i: 0, views: $$('[data-view]', el), names: $$('[data-to]', el) }));
  const show = (c, i) => { const n = c.views.length; i = (i + n) % n; if (i === c.i) return; c.el.style.setProperty('--dir', i > c.i ? 1 : -1); c.el.classList.add('used'); c.i = i; c.names.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); c.views.forEach((v, k) => { v.classList.toggle('is-on', k === i); if (k === i && v.reset) v.reset(); }); };
  cats.forEach(c => c.names.forEach((b, i) => b.addEventListener('click', () => show(c, i))));
  $$('[data-cmp]').forEach(el => {
    const input = $('input', el); let cur = 0, to = 0, raf = 0, speed = .3, used = false;
    const set = v => { cur = v; el.style.setProperty('--x', v.toFixed(2)); el.classList.toggle('some', v > 12); el.classList.toggle('full', v > 88); };
    const step = () => { raf = 0; const d = to - cur; set(Math.abs(d) < .15 ? to : cur + d * speed); if (cur !== to) raf = requestAnimationFrame(step); };
    const aim = (v, s = .3) => { to = clamp(v, 0, 100); speed = live ? s : 1; input.value = Math.round(to); if (!raf) raf = requestAnimationFrame(step); };
    el.reset = () => { to = 0; input.value = 0; set(0); };
    input.addEventListener('input', () => { used = true; aim(+input.value); });
    let down = false, moved = false, x0 = 0;
    const at = e => { const r = el.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    el.addEventListener('pointerdown', e => { if (e.button) return; down = true; moved = false; used = true; x0 = e.clientX; if (e.pointerType === 'mouse') { el.setPointerCapture(e.pointerId); e.preventDefault(); } });
    el.addEventListener('pointermove', e => { if (!down || (!moved && Math.abs(e.clientX - x0) < 6)) return; moved = true; const v = at(e); aim(v < 4 ? 0 : v > 96 ? 100 : v, .5); });
    el.addEventListener('pointerup', () => { if (down && !moved) aim(to > 50 ? 0 : 100, .12); down = false; });
    el.addEventListener('pointercancel', () => { down = false; });
    /* once, when it first comes into view, the handle hints that it moves */
    if (live && 'IntersectionObserver' in window) { const io = new IntersectionObserver(x => { if (!x[0].isIntersecting) return; io.disconnect(); setTimeout(() => { if (!used) { aim(24, .07); setTimeout(() => { if (!used) aim(0, .07); }, 1000); } }, 700); }, { threshold: .6 }); io.observe(el); }
  });
  /* the results: the bars grow and the figures count up once, when they come into view. The page already holds the final figures */
  if (live && 'IntersectionObserver' in window) $$('[data-mx]').forEach(el => {
    const ns = $$('[data-count]', el).map(b => { const txt = b.textContent, [m] = txt.match(/\d+(?:[.,]\d+)?/), sep = (m.match(/[.,]/) || [''])[0]; return { b, txt, m, sep, v: +m.replace(',', '.'), d: sep ? m.split(sep)[1].length : 0 }; });
    const put = t => ns.forEach(o => { o.b.textContent = t >= 1 ? o.txt : o.txt.replace(o.m, (o.v * t).toFixed(o.d).replace('.', o.sep || '.')); });
    put(0); const io = new IntersectionObserver(x => { if (!x[0].isIntersecting) return; io.disconnect(); el.classList.add('go-up'); const t0 = performance.now(), run = now => { const t = clamp((now - t0) / 1500); put(1 - (1 - t) ** 3); if (t < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, { threshold: .35 }); io.observe(el);
  });

  /* 3. Services: one at a time, by arrows, names, swipe or keys */
  const sv = $('.sv'), track = $('[data-track]'), slides = $$('.sv__i'), tabs = $$('.sv__n a'), num = $('.sv__hd .cnt'), [pb, nb] = $$('[data-s]');
  let k = 0;
  const mark = i => {
    k = i; slides.forEach((s, j) => { s.classList.toggle('is-on', j === i); s.inert = j !== i; });
    tabs.forEach((t, j) => { if (j === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    const t = tabs[i], bar = t.parentElement; if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: t.offsetLeft - 20, behavior: live ? 'smooth' : 'auto' });
    num.textContent = `0${i + 1}/0${slides.length}`; pb.disabled = i === 0; nb.disabled = i === slides.length - 1;
  };
  const goTo = (i, how) => { i = clamp(i, 0, slides.length - 1); mark(i); track.scrollTo({ left: i * track.clientWidth, behavior: how || (live ? 'smooth' : 'auto') }); };
  $$('[data-s]').forEach(b => b.addEventListener('click', () => { goTo(k + +b.dataset.s); if (b.disabled) (b === nb ? pb : nb).focus(); }));
  let idle = 0; track.addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== k) mark(i); }, 90); }, { passive: true });
  addEventListener('resize', () => goTo(k, 'instant'));
  $$('[data-svc]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const far = !sv.contains(a); goTo(+a.dataset.svc, far ? 'instant' : ''); if (far) { const s = slides[+a.dataset.svc].querySelector('[data-exs]'); if (s) s.first(); sv.scrollIntoView(); } }));
  $$('[data-exs]').forEach(x => {
    const it = $$('[data-ex]', x), nm = $('.ex__b p b', x), kd = $('.ex__b p span', x), c = $('.cnt', x), bs = $$('[data-e]', x), z = $('[data-z]', x); let i = 0;
    const set = j => { i = (j + it.length) % it.length; it.forEach((e, q) => { e.classList.toggle('is-on', q === i); }); nm.textContent = it[i].dataset.name; kd.textContent = it[i].dataset.kind; c.textContent = `${i + 1}/${it.length}`; z.hidden = !$('.ex__o', it[i]); const w = $('.go--web', x), u = it[i].dataset; if (w) { w.hidden = !u.web; if (u.web) { w.href = u.web; $('i', w).textContent = u.of; } } };
    z.addEventListener('click', () => $('.ex__o', it[i]).click());
    x.first = () => set(0); bs.forEach(b => b.addEventListener('click', () => set(i + +b.dataset.e))); if (it.length < 2) $('.arr', x).hidden = true;
  });
  /* the video of the examples plays by itself, without sound, only while it is on screen */
  if (live && 'IntersectionObserver' in window) $$('.dv video').forEach(v => {
    const o = v.closest('.ex__o'); v.addEventListener('playing', () => o.classList.add('plays')); v.addEventListener('pause', () => o.classList.remove('plays'));
    new IntersectionObserver(x => { if (x[x.length - 1].isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .5 }).observe(v);
  });
  /* the devices lean a few pixels towards the mouse, the ones in front more than the ones behind */
  if (live && matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.ex__s').forEach(x => {
    x.addEventListener('pointermove', e => { const r = x.getBoundingClientRect(); x.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); x.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2)); });
    x.addEventListener('pointerleave', () => { x.style.removeProperty('--px'); x.style.removeProperty('--py'); });
  });
  const box = $('.zm'), room = $('.zm__s');
  $$('.ex__o').forEach(b => b.addEventListener('click', () => {
    const h = b.closest('[data-ex]'); $('p', box).textContent = [h.dataset.name, h.dataset.kind].filter(Boolean).join(', ');
    room.replaceChildren(...JSON.parse(b.dataset.full).map(f => { const m = D.createElement(f.v ? 'video' : 'img'); if (f.v) { m.src = f.v; m.poster = f.s; m.controls = m.autoplay = m.playsInline = m.muted = true; } else { m.src = f.s; m.alt = ''; } m.width = f.w; m.height = f.h; return m; }));
    box.showModal(); room.scrollLeft = 0; D.documentElement.classList.add('is-locked');
  }));
  box.addEventListener('close', () => { room.replaceChildren(); D.documentElement.classList.remove('is-locked'); });
  box.addEventListener('click', e => { if (e.target.closest('[data-x]') || e.target === room) box.close(); });
  mark(0); $$('[data-exs]').forEach(x => x.first());

  /* 4. Philosophy: the words follow the scroll */
  const q = $('.ph__q'), w = $$('.ph__q span:not(.ph__1)');
  if (live && q) {
    const paint = () => { const a = clamp((innerHeight * .86 - q.getBoundingClientRect().top) / (innerHeight * .42)); w.forEach((s, i) => s.classList.toggle('on', i / w.length < a)); };
    addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true }); addEventListener('resize', paint); paint();
  }

  /* 5. The pointer is a fingerprint. It follows the arrow and leaves its mark on a click; in the opening, also along the way. A finger leaves the mark too */
  if (live) {
    const stamp = (x, y, size, o, t, host = D.body) => { const m = D.createElement('i'); m.className = 'fp2'; m.setAttribute('aria-hidden', 'true'); m.style.cssText = `--s:${size}px;--o:${o};--t:${t}s;transform:translate(${x}px,${y}px) rotate(${(Math.random() * 36 - 18).toFixed(0)}deg)`; m.addEventListener('animationend', () => m.remove()); host.append(m); };
    addEventListener('click', e => { const small = e.target.closest('.bk'); if (e.detail && e.clientX && !e.target.closest('input,textarea,label')) stamp(e.clientX, e.clientY, small ? 60 : fine ? 104 : 84, small ? .45 : .7, small ? 1 : 1.6); }, true);
    if (fine) {
      const f = D.createElement('div'); f.className = 'fp1'; f.setAttribute('aria-hidden', 'true');
      f.innerHTML = '<svg viewBox="0 0 34 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4.200 25C2.600 12.500 7.500 3.500 17 3.500c6 0 10.300 3.400 12.200 8.600M30.400 16.500c.7 4.300.5 8.700-.5 12.900M7.600 30.500C5.700 17 8.200 7.900 17 7.900c8.300 0 10.900 8 9.700 18.600-.2 2.300-.6 4.400-1.200 6.400M11.500 34.300C8.900 22.500 9.500 12.300 17 12.300c6.300 0 7 7 6.200 15-.3 3.200-1 6.300-2 9.200M16 37.200c-3.300-9.200-4-20.500 1-20.500 4.200 0 3.300 8.500 2.200 15M17.100 21.200c.2 4.200.1 8.200.9 11.900"/></svg>'; D.body.append(f);
      let x = -99, y = -99, X = 0, Y = 0, raf = 0, lx = 0, ly = 0;
      const step = () => { raf = 0; X += (x - X) * .28; Y += (y - Y) * .28; f.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; if (Math.abs(x - X) + Math.abs(y - Y) > .2) raf = requestAnimationFrame(step); };
      addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return; const t = e.target; if (x < 0) { X = e.clientX; Y = e.clientY; } x = e.clientX; y = e.clientY;
        const off = t.closest && t.closest('input,textarea,[data-cmp],dialog'); f.classList.toggle('on', !off); f.classList.toggle('hot', !off && !!(t.closest && t.closest('a,button'))); f.classList.toggle('dk', !!(t.closest && t.closest('.tone-d,.is-dark')) !== !!(t.closest && t.closest('.btn')));
        if (!off && t.closest && t.closest('.fh') && !t.closest('a,p') && Math.hypot(x - lx, y - ly) > 150) { lx = x; ly = y; stamp(x, y, 84, .36, 1.6, bg); }
        if (!raf) raf = requestAnimationFrame(step);
      }, { passive: true });
      addEventListener('pointerdown', () => f.classList.add('dn')); addEventListener('pointerup', () => f.classList.remove('dn')); D.documentElement.addEventListener('pointerleave', () => f.classList.remove('on'));
    }
  }
})();
