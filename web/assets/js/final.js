/* Final version: the DNA that becomes a fingerprint, the comparisons, the services and the philosophy. site.js runs the menu and the entrances. */
(() => {
  const D = document, live = D.documentElement.classList.contains('live');
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), TAU = Math.PI * 2;

  /* 1. Every ridge of the fingerprint is a line. At first those same lines are the two strands and the steps of a DNA */
  const sec = $('.fh'), cv = $('.fh canvas'), L = window.AB_LINES;
  if (live && cv && L) {
    const cx = cv.getContext('2d'), M = L[0].length / 2, n = L.length, STEPS = 18, long = n - STEPS, ROWS = 3, SEG = long / (2 * ROWS);
    let W, H, last = performance.now(), t0 = last, p = 0, turn = 0, raf = 0, on = true;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); match(); go(); };
    const X = new Float32Array(M), Y = new Float32Array(M);
    function draw(now) {
      raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; const to = +sec.dataset.p || 0;
      p += (to - p) * (1 - Math.exp(-dt * 8)); turn += dt * .22;
      const thin = W < 761, m = clamp((p - .12) / .56), born = ease(clamp((now - t0) / 1700)), tilt = thin ? .3 : .62, ct = Math.cos(tilt), st = Math.sin(tilt);
      const len = Math.hypot(W, H) * 1.12, R = Math.min(W, H) * (thin ? .2 : .17), F = Math.min(W * (thin ? .9 : .5), H * (thin ? .56 : .72)) / 1000, OX = W / 2, OY = H * (thin ? .36 : .44), waves = thin ? 1.5 : 1.75;
      cx.clearRect(0, 0, W, H); cx.strokeStyle = '#FF6B5B'; cx.lineCap = 'round'; cx.lineJoin = 'round';
      for (let i = 0; i < n; i++) {
        let l = L[i]; const step = i >= long, k = step ? i - long : Math.floor(i / (2 * ROWS)), side = step ? 0 : i % 2, row = step ? 0 : Math.floor(i / 2) % ROWS;
        const at = (step ? (k + .5) / STEPS : (k + .5) / SEG), e = ease(clamp(m * 1.35 - at * .35));
        if (pair) { l = L[pair[i]]; } const back = flip[i];
        for (let j = 0; j < M; j++) {
          const v = j / (M - 1); let u, x;
          if (step) { u = (k + .5) / STEPS; x = Math.cos(turn + u * TAU * waves) * R * (1 - 2 * v) * .93; }
          else { u = (k + v) / Math.ceil(SEG); x = Math.cos(turn + (u + (row - 1) * .0085) * TAU * waves + side * Math.PI) * R; }
          const y = (u - .5) * len, hx = OX + x * ct - y * st, hy = OY + x * st + y * ct;
          const q = back ? M - 1 - j : j; X[j] = hx + (OX + l[q * 2] * F - hx) * e; Y[j] = hy + (OY + l[q * 2 + 1] * F - hy) * e;
        }
        cx.globalAlpha = (step ? .5 : .8) * (1 - e) + .42 * e;
        cx.lineWidth = (thin ? 1.5 : 1.9) * (1 - e) + 8.6 * F * e;
        const upto = born < 1 ? Math.max(1, Math.floor((M - 1) * clamp(born * 1.6 - (step ? .5 : k / SEG * .5)))) : M - 1;
        if (born < 1 && upto <= 1) continue;
        cx.beginPath(); cx.moveTo(X[0], Y[0]);
        for (let j = 1; j < upto; j++) cx.quadraticCurveTo(X[j], Y[j], (X[j] + X[j + 1]) / 2, (Y[j] + Y[j + 1]) / 2);
        cx.lineTo(X[upto], Y[upto]); cx.stroke();
      }
      if (on && (p < .995 || Math.abs(to - p) > .001)) go();
    }
    /* each piece of the DNA goes to the nearest free ridge, turned the short way, so the change is calm */
    let pair = null; const flip = new Uint8Array(n);
    function match() {
      const thin = W < 761, tilt = thin ? .3 : .62, ct = Math.cos(tilt), st = Math.sin(tilt), len = Math.hypot(W, H) * 1.12, F = Math.min(W * (thin ? .9 : .5), H * (thin ? .56 : .72)) / 1000, S = [], all = [];
      for (let i = 0; i < n; i++) { const step = i >= long, u = step ? (i - long + .5) / STEPS : (Math.floor(i / (2 * ROWS)) + .5) / SEG, y = (u - .5) * len; S.push([-y * st, y * ct]); }
      const C = L.map(l => { const m = Math.floor(M / 2) * 2; return [l[m] * F, l[m + 1] * F]; });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) all.push([Math.hypot(S[i][0] - C[j][0], S[i][1] - C[j][1]), i, j]);
      all.sort((a, b) => a[0] - b[0]); pair = new Array(n).fill(-1); const taken = new Set();
      for (const [, i, j] of all) if (pair[i] < 0 && !taken.has(j)) { pair[i] = j; taken.add(j); const l = L[j], z = 2 * M - 2; flip[i] = i >= long ? (l[z] - l[0] > 0 ? 1 : 0) : (l[z + 1] - l[1] < 0 ? 1 : 0); }
    }
    const go = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
    new IntersectionObserver(e => { on = e[0].isIntersecting; last = performance.now(); go(); }).observe(cv);
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', size); size();
  }

  /* 2. Comparisons: start with the after, drag to see the before. The page scroll never moves them */
  const cats = $$('[data-cat]').map(el => ({ el, i: 0, views: $$('[data-view]', el), names: $$('[data-to]', el), cnt: $('.cnt', el) }));
  const show = (c, i) => { const n = c.views.length; i = (i + n) % n; if (i === c.i) return; c.el.style.setProperty('--dir', i > c.i ? 1 : -1); c.el.classList.add('used'); c.i = i; c.cnt.textContent = `${i + 1}/${n}`; c.names.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); c.views.forEach((v, k) => { v.classList.toggle('is-on', k === i); if (k === i && v.reset) v.reset(); }); };
  cats.forEach(c => { c.names.forEach((b, i) => b.addEventListener('click', () => show(c, i))); $$('[data-n]', c.el).forEach(b => b.addEventListener('click', () => show(c, c.i + +b.dataset.n))); });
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
  $$('[data-work]').forEach(a => a.addEventListener('click', e => { const [c, i] = a.dataset.work.split('-').map(Number); show(cats[c], i); if (innerWidth > 760) { e.preventDefault(); $('#trabajo').scrollIntoView(); } }));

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
    const set = j => { i = (j + it.length) % it.length; it.forEach((e, q) => { e.classList.toggle('is-on', q === i); }); nm.textContent = it[i].dataset.name; kd.textContent = it[i].dataset.kind; c.textContent = `${i + 1}/${it.length}`; z.hidden = !$('.ex__o', it[i]); };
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

  /* 4. Philosophy: words, then the fingerprint, follow the scroll */
  const ph = $('.ph'), q = $('.ph__q'), w = $$('.ph__q span:not(.ph__1)'), lines = $$('.ph__f path');
  if (live && ph) {
    const paint = () => { const r = q.getBoundingClientRect(), a = clamp((innerHeight * .86 - r.top) / (innerHeight * .42)); w.forEach((s, i) => s.classList.toggle('on', i / w.length < a)); const g = ph.lastElementChild.getBoundingClientRect(), z = clamp((innerHeight * .97 - g.top) / (innerHeight * .3)); lines.forEach((l, i) => l.style.setProperty('--d', clamp(z * 1.8 - i / lines.length * .8).toFixed(3))); };
    addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true }); addEventListener('resize', paint); paint();
  }
})();
