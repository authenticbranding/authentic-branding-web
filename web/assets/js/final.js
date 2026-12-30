/* Final version: the DNA that becomes a fingerprint, the comparisons, the services and the philosophy. site.js runs the menu and the entrances. */
(() => {
  const D = document, live = D.documentElement.classList.contains('live');
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), TAU = Math.PI * 2;

  /* 1. Every ridge of the fingerprint is a line. At first those same lines are the two strands and the steps of a DNA.
     Depth: what is in front is thicker, deeper in color and covers what is behind. The fingerprint is curved, turns a little and a light crosses it */
  const sec = $('.fh'), cv = $('.fh canvas'), L = window.AB_LINES;
  if (live && cv && L) {
    const cx = cv.getContext('2d'), M = L[0].length / 2, n = L.length, STEPS = 18, long = n - STEPS, ROWS = 3, SEG = long / (2 * ROWS), TONES = 24;
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), FAR = [246, 214, 201], CORAL = [255, 107, 91], NEAR = [246, 82, 66];
    const tone = t => t < .62 ? mix(FAR, CORAL, t / .62) : mix(CORAL, NEAR, (t - .62) / .38), INK = Array.from({ length: TONES }, (_, i) => `rgb(${tone(i / (TONES - 1))})`);
    const BALL = Array.from({ length: 8 }, (_, i) => { const c = D.createElement('canvas'), g = c.getContext('2d'), b = tone(i / 7); c.width = c.height = 64; const r = g.createRadialGradient(23, 20, 2, 32, 32, 32); r.addColorStop(0, `rgb(${mix(b, [255, 244, 238], .8)})`); r.addColorStop(.45, `rgb(${b})`); r.addColorStop(1, `rgb(${mix(b, [120, 26, 18], .3 * i / 7)})`); g.fillStyle = r; g.beginPath(); g.arc(32, 32, 31, 0, TAU); g.fill(); return c; });
    let W, H, last = performance.now(), t0 = last, p = 0, turn = 0, raf = 0, on = true, mx = 0, my = 0, tx = 0, ty = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); match(); go(); };
    const X = new Float32Array(M), Y = new Float32Array(M), Z = new Float32Array(M);
    /* a field of small dots, with a wave of light that leaves the center */
    function field(now, OX, OY, thin) {
      const G = thin ? 25 : 33, c = Math.ceil(W / G / 2), r = Math.ceil(H / G), P = [[], [], [], []];
      for (let a = -c; a <= c; a++) for (let b = 0; b <= r; b++) {
        const x = W / 2 + a * G - mx * 7, y = b * G - my * 7, d = Math.hypot(x - OX, (y - OY) * 1.15), v = Math.max(0, Math.sin(d * .0085 - now * .0011)) ** 6 * clamp(1.25 - d / Math.max(W, H) * 1.1);
        P[v < .12 ? 0 : v < .4 ? 1 : v < .72 ? 2 : 3].push(x, y);
      }
      P.forEach((q, i) => { cx.globalAlpha = [.17, .34, .58, .85][i]; cx.fillStyle = i ? '#FF6B5B' : '#2E2E2E'; const s = [1, 1.35, 1.75, 2.2][i]; cx.beginPath(); for (let k = 0; k < q.length; k += 2) { cx.moveTo(q[k] + s, q[k + 1]); cx.arc(q[k], q[k + 1], s, 0, TAU); } cx.fill(); }); cx.globalAlpha = 1;
    }
    function draw(now) {
      raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; const to = +sec.dataset.p || 0, k3 = 1 - Math.exp(-dt * 4);
      p += (to - p) * (1 - Math.exp(-dt * 8)); turn += dt * .3; mx += (tx - mx) * k3; my += (ty - my) * k3;
      const thin = W < 761, m = clamp((p - .12) / .56), born = ease(clamp((now - t0) / 1700)), tilt = (thin ? .3 : .62) + mx * .05, ct = Math.cos(tilt), st = Math.sin(tilt);
      const len = Math.hypot(W, H) * 1.12, R = Math.min(W, H) * (thin ? .21 : .19), F = Math.min(W * (thin ? .9 : .5), H * (thin ? .56 : .72)) / 1000, OX = W / 2, OY = H * (thin ? .36 : .44), waves = thin ? 1.5 : 1.75;
      const yaw = Math.sin(now * .00045) * .2 + mx * .22, pit = my * .16, cw = Math.cos(yaw), sw = Math.sin(yaw), beam = ((now * .00022) % 1.7 - .35) * 1040 - 520, pulse = (now * .00024) % 1.5 - .2, items = [];
      cx.clearRect(0, 0, W, H); cx.lineCap = 'round'; cx.lineJoin = 'round'; field(now, OX, OY, thin);
      for (let i = 0; i < n; i++) {
        const l = L[pair[i]], step = i >= long, k = step ? i - long : Math.floor(i / (2 * ROWS)), side = step ? 0 : i % 2, row = step ? 0 : Math.floor(i / 2) % ROWS, back = flip[i];
        const at = (step ? (k + .5) / STEPS : (k + .5) / SEG), e = ease(clamp(m * 1.35 - at * .35));
        const upto = born < 1 ? Math.floor((M - 1) * clamp(born * 1.6 - (step ? .5 : k / SEG * .5))) : M - 1; if (upto <= 1) continue;
        for (let j = 0; j < M; j++) {
          const v = j / (M - 1); let u, x, z;
          if (step) { u = (k + .5) / STEPS; const a = turn + u * TAU * waves, f = R * (1 - 2 * v) * .93; x = Math.cos(a) * f; z = Math.sin(a) * f / R; }
          else { u = (k + v) / Math.ceil(SEG); const a = turn + (u + (row - 1) * .0105) * TAU * waves + side * Math.PI; x = Math.cos(a) * R; z = Math.sin(a); }
          const y = (u - .5) * len, s = 1 + z * .13, hx = OX + (x * ct * s - y * st), hy = OY + (x * st * s + y * ct);
          const q = back ? M - 1 - j : j, fx = l[q * 2], fy = l[q * 2 + 1], dome = 1 - (fx * fx + fy * fy) / 270000, gx = (fx * cw + dome * 330 * sw) * (1 + dome * .06), gy = (fy + dome * 260 * pit) * (1 + dome * .06), lit = Math.exp(-(((fy - beam) / 120) ** 2));
          X[j] = hx + (OX + gx * F - hx) * e; Y[j] = hy + (OY + gy * F - hy) * e; Z[j] = (z + 1) / 2 * (1 - e) + clamp(.2 + dome * .3 + lit * .42) * e;
        }
        for (let j = 0; j < upto; j++) {
          const s = Z[j], w = ((thin ? .9 : 1.1) + s * s * (thin ? 3 : 4.6)) * (step ? .8 : 1 + .75 * Math.exp(-((((k + j / M) / SEG - pulse) / .06) ** 2))) * (1 - e) + (6.6 + s * 4) * F * e;
          items.push([s, w, j ? (X[j - 1] + X[j]) / 2 : X[0], j ? (Y[j - 1] + Y[j]) / 2 : Y[0], X[j], Y[j], j < upto - 1 ? (X[j] + X[j + 1]) / 2 : X[upto], j < upto - 1 ? (Y[j] + Y[j + 1]) / 2 : Y[upto]]);
        }
        if (step && e < .98) for (const j of [0, upto]) items.push([Z[j] + .02, (thin ? 3.4 : 6.2) * (.5 + Z[j]) * (1 - e), X[j], Y[j]]);
      }
      items.sort((a, b) => a[0] - b[0]);
      for (const a of items) {
        if (a.length > 4) { cx.strokeStyle = INK[Math.round(clamp(a[0]) * (TONES - 1))]; cx.lineWidth = a[1]; cx.beginPath(); cx.moveTo(a[2], a[3]); cx.quadraticCurveTo(a[4], a[5], a[6], a[7]); cx.stroke(); }
        else cx.drawImage(BALL[Math.round(clamp(a[0]) * 7)], a[2] - a[1], a[3] - a[1], a[1] * 2, a[1] * 2);
      }
      if (on) go();
    }
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) sec.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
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

  /* 4. Philosophy: the words follow the scroll */
  const q = $('.ph__q'), w = $$('.ph__q span:not(.ph__1)');
  if (live && q) {
    const paint = () => { const a = clamp((innerHeight * .86 - q.getBoundingClientRect().top) / (innerHeight * .42)); w.forEach((s, i) => s.classList.toggle('on', i / w.length < a)); };
    addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true }); addEventListener('resize', paint); paint();
  }
})();
