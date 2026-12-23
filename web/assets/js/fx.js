/* Big moments, one or two per version. Each runs only while it is on screen and follows the scroll.
   v1 ridges · v2 drum and orbit · v3 shapes · v4 face · v5 tunnel · v6 letters and tiles · v7 zoom · v4 strips (before and after) */
(() => {
  const D = document;
  if (!D.documentElement.classList.contains('live')) return;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)], TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const PIST = '#D5DB89', IVORY = '#F9F6EF', CHAR = '#2E2E2E';
  const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const narrow = () => innerWidth <= 760;
  const pointer = { x: -1e4, y: -1e4 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });
  D.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; });

  /* One loop per scene, only while visible. p follows the scroll smoothly */
  function run(sec, draw, cv) {
    const cx = cv && cv.getContext('2d'); let W = 0, H = 0, on = false, raf = 0, last = 0, p = -1;
    const size = () => { if (cv) { const d = Math.min(narrow() ? 2 : 1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); } else { W = innerWidth; H = innerHeight; } };
    const loop = now => {
      raf = 0; const dt = Math.min(.06, (now - last) / 1000); last = now; const to = +sec.dataset.p || 0;
      p = p < 0 ? to : p + (to - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - p) < .0004) p = to;
      if (cx) cx.clearRect(0, 0, W, H);
      draw(p, now / 1000, W, H, cx); if (on) raf = requestAnimationFrame(loop);
    };
    addEventListener('resize', size); size();
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) { size(); last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: '10% 0px' }).observe(sec);
  }
  const each = (kind, fn) => $$(`[data-scene="${kind}"]`).forEach(fn);

  /* v1: a fingerprint that draws its own ridges and keeps breathing */
  each('ridges', sec => {
    const rnd = rand(5), gaps = Array.from({ length: 60 }, () => [rnd(), rnd(), rnd() * .5 + .5]);
    run(sec, (p, t, W, H, cx) => {
      const n = narrow(), X = n ? W * .5 : W * .775, Y = n ? H * .3 : H * .5, R = n ? Math.min(W * .62, H * .36) : Math.min(W * .375, H * .7), K = n ? 17 : 25, gap = R / K, box = cx.canvas.getBoundingClientRect(), mx = pointer.x - box.left, my = pointer.y - box.top;
      cx.strokeStyle = PIST; cx.lineWidth = gap * .48; cx.lineCap = 'round'; cx.lineJoin = 'round';
      for (let k = 0; k < K; k++) {
        const g = ease(clamp(p * 2.1 - k * .03 + .34)); if (g <= 0) continue;
        const r = (k + .5) * gap, seg = 26 + k * 7, turn = gaps[k][0] * TAU + (k % 2 ? 1 : -1) * p * .7, upto = Math.floor(seg * g);
        cx.beginPath(); let pen = false;
        for (let i = 0; i <= upto; i++) {
          const u = i / seg, a = turn + u * TAU, s = Math.sin(a), c = Math.cos(a);
          const hole = k > 1 && (Math.abs((u - gaps[k][1] + 1) % 1) < .035 / (1 + k * .06) || (k % 3 === 0 && Math.abs((u - gaps[k][2] + 1) % 1) < .02));
          if (hole) { pen = false; continue; }
          const w = 1 + .05 * Math.sin(a * 3 + k * .24) + .035 * Math.sin(a * 5 - k * .31 + 1.3), wave = Math.sin(k * .55 - t * 1.5) * gap * .22;
          let x = X + c * (r * w * .82 + wave) + s * r * .1, y = Y + s * (r * w * 1.06 + wave) + (c > 0 ? c * r * .06 : 0);
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy; if (d2 < 32000) { const f = (1 - d2 / 32000) * 24 / (Math.sqrt(d2) + 8); x += dx * f; y += dy * f; }
          if (pen) cx.lineTo(x, y); else { cx.moveTo(x, y); pen = true; }
        }
        cx.stroke();
      }
    }, $('canvas', sec));
  });

  /* Dots that change shape. Shared by v3 (services) and v4 (portrait) */
  function push(x, y, box) { const dx = x - pointer.x + box.left, dy = y - pointer.y + box.top, d2 = dx * dx + dy * dy; if (d2 > 14000) return null; const f = (1 - d2 / 14000) * 34 / (Math.sqrt(d2) + 6); return [x + dx * f, y + dy * f]; }
  each('shapes', sec => {
    const S = window.AB_SHAPES; if (!S) return; const N = S[0].length / 2, rnd = rand(3), A = Float32Array.from({ length: N }, rnd), Z = Float32Array.from({ length: N }, () => rnd() * 2 - 1);
    run(sec, (p, t, W, H, cx) => {
      const n = narrow(), X = n ? W * .5 : W * .725, Y = n ? H * .285 : H * .5, f = (n ? Math.min(W * .8, H * .42) : Math.min(W * .43, H * .84)) / 1000, q = p * S.length, box = cx.canvas.getBoundingClientRect();
      let i = 0, m = 0; for (let b = 1; b < S.length; b++) { const e = clamp((q - b + .24) / .48); if (e > 0) { i = b - 1; m = e; } }
      const P = S[i], Q = S[Math.min(i + 1, S.length - 1)], sway = Math.sin(t * .5) * .2, cs = Math.cos(sway), sn = Math.sin(sway), r = Math.max(2, f * 1000 / 190);
      cx.fillStyle = PIST;
      for (let k = 0; k < N; k++) {
        const e = ease(clamp(m * 1.5 - A[k] * .5)), b = Math.sin(e * Math.PI), th = b * (2.2 + Z[k] * 1.4), x0 = mix(P[k * 2], Q[k * 2], e) * (1 + b * .3), y0 = mix(P[k * 2 + 1], Q[k * 2 + 1], e) * (1 + b * .1) + Math.sin(t * .9 + mix(P[k * 2], Q[k * 2], e) * .012) * 5;
        const x1 = x0 * Math.cos(th) + Z[k] * 320 * Math.sin(th), z1 = Z[k] * 26 + b * Z[k] * 260 - x0 * Math.sin(th), x2 = x1 * cs + z1 * sn, z2 = z1 * cs - x1 * sn, s = 1100 / (1100 - z2);
        let x = X + x2 * f * s, y = Y + y0 * f * s; const h = push(x, y, box); if (h) { x = h[0]; y = h[1]; }
        const d = r * s; cx.globalAlpha = clamp(.95 + z2 / 700, .3, 1); cx.fillRect(x - d / 2, y - d / 2, d, d);
      }
      cx.globalAlpha = 1;
    }, $('canvas', sec));
  });
  each('face', sec => {
    const F = window.AB_FACE, P = window.AB_PRINT; if (!F || !P) return; const N = F.length / 3, M = P.length / 2, rnd = rand(9), A = Float32Array.from({ length: N }, rnd), Z = Float32Array.from({ length: N }, () => rnd() * TAU);
    run(sec, (p, t, W, H, cx) => {
      const n = narrow(), X = n ? W * .5 : W * .735, Y = n ? H * .27 : H * .5, f = (n ? Math.min(W * .92, H * .44) : Math.min(W * .47, H * .9)) / 1000, m = clamp((p - .12) / .55), box = cx.canvas.getBoundingClientRect(), cell = f * 1000 / 104, all = ease(m);
      cx.fillStyle = `rgb(${mix(213, 249, all)} ${mix(219, 246, all)} ${mix(137, 239, all)})`;
      for (let k = 0; k < N; k++) {
        const e = ease(clamp(m * 1.6 - A[k] * .6)), b = Math.sin(e * Math.PI), j = k % M, l = F[k * 3 + 2] / 255, a = Z[k] + t * .3;
        let x = X + (mix(P[j * 2] * .92, F[k * 3], e) + Math.cos(a) * b * 210) * f, y = Y + (mix(P[j * 2 + 1] * .92, F[k * 3 + 1], e) + Math.sin(a) * b * 210) * f;
        const h = push(x, y, box); if (h) { x = h[0]; y = h[1]; }
        const s = mix(cell * .42, cell * (.2 + l * .9), e); cx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }, $('canvas', sec));
  });

  /* v2: the services on a drum, and the work circling under the sentence */
  $$('[data-steps="drum"]').forEach(sec => {
    const li = $$('[data-step]', sec); sec.dataset.scene = 'drum'; let q = 0;
    const read = () => { const r = sec.getBoundingClientRect(); sec.dataset.p = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
    addEventListener('scroll', read, { passive: true }); read();
    run(sec, p => {
      const n = li.length, w = clamp(p * n - .5, 0, n - 1), base = Math.floor(w); q = base + ease(clamp((w - base - .25) / .5));
      li.forEach((e, i) => { const d = i - q, a = d * 58; e.style.transform = `translateY(-50%) rotateX(${-a}deg) translateZ(var(--rad))`; e.style.opacity = clamp(1.15 - Math.abs(d) * .62); e.style.visibility = Math.abs(d) > 1.6 ? 'hidden' : ''; e.style.setProperty('--on', clamp(1 - Math.abs(d) * 2.6)); });
    });
  });
  each('orbit', sec => {
    const c = $$('.orbit>div', sec);
    run(sec, (p, t, W, H) => {
      const n = narrow(), R = n ? W * .78 : Math.min(W * .4, 680), rise = ease(clamp(p * 5));
      c.forEach((e, i) => {
        const a = i / c.length * TAU + p * TAU * 1.05 + t * .1, z = Math.cos(a), x = Math.sin(a);
        e.style.transform = `translate(-50%,-50%) translate3d(${(x * R).toFixed(1)}px,${(z * H * .045 + (1 - rise) * H * .5).toFixed(1)}px,${((z - 1) * R * .95).toFixed(1)}px) rotateY(${(x * 38).toFixed(1)}deg)`;
        e.style.opacity = (.22 + .78 * ease(clamp((z + 1) / 1.5))).toFixed(3); e.style.zIndex = Math.round(z * 50 + 50);
      });
    });
  });

  /* v5: flying through the work */
  each('tunnel', sec => {
    const c = $$('.tunnel>div', sec), spot = [[-46, -22], [45, 16], [-40, 34], [48, -30], [-50, 6], [38, 38], [-36, -40], [50, 0], [-47, 26], [42, -34], [-44, -8]], GAP = 470;
    run(sec, (p, t, W, H) => {
      const go = p * (GAP * (c.length - 1) + 900); sec.classList.toggle('is-b', p > .46);
      c.forEach((e, i) => {
        const z = -900 - i * GAP + go, s = spot[i % spot.length], n = narrow(), sc = 900 / (900 - Math.min(z, 800)), hold = Math.max(sc, .64) / sc, x = s[0] * W / 100 * hold * (n ? .62 : 1.04), y = (n ? (i % 2 ? 1 : -1) * (38 + Math.abs(s[1]) * .25) : s[1]) * H / 100 * hold, far = clamp((z + 5200) / 1500) * .5, near = ease(clamp((z + 1500) / 1000)), out = 1 - ease(clamp((z - 420) / 260));
        e.style.visibility = z > 700 || z < -5200 ? 'hidden' : 'visible'; e.style.opacity = ((far + near * .5) * out).toFixed(3); e.style.zIndex = 100 - i;
        e.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px)`;
      });
    });
  });

  /* v6: loose giant letters that come together into the sentence */
  each('letters', sec => {
    const el = $('.phi__in', sec), rnd = rand(21), L = [], full = el.textContent.replace(/\s+/g, ' ').trim();
    const split = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) return split(c);
      if (!c.textContent.trim()) return;
      const f = D.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (!w.trim()) { f.append(' '); return; } const s = D.createElement('span'); s.className = 'w'; [...w].forEach(ch => { const i = D.createElement('i'); i.textContent = ch; s.append(i); L.push(i); }); f.append(s); }); c.replaceWith(f);
    });
    split(el); el.setAttribute('aria-hidden', 'true'); const sr = D.createElement('p'); sr.className = 'sr'; sr.textContent = full; el.before(sr);
    const R = L.map(() => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, r: rnd() * 2 - 1, s: 1.2 + rnd() * rnd() * 6, d: rnd() }));
    run(sec, (p, t, W, H) => {
      sec.style.setProperty('--hl', clamp((p - .74) * 8).toFixed(3));
      L.forEach((e, i) => { const o = R[i], k = 1 - ease(clamp((p - .04 - o.d * .3) / .4)); e.style.transform = k ? `translate3d(${(o.x * W * .42 * k).toFixed(1)}px,${((o.y * H * .5 + Math.sin(t * .7 + i) * 9) * k).toFixed(1)}px,0) rotate(${(o.r * 130 * k).toFixed(1)}deg) scale(${(1 + (o.s - 1) * k).toFixed(3)})` : ''; e.style.opacity = (1 - k * .55).toFixed(3); });
    });
  });

  /* v7: through a letter of the name into the portrait */
  each('zoom', sec => {
    const cv = $('canvas', sec), pre = sec.dataset.pre, word = sec.dataset.word.replace(/\.$/, ''); let F = null, key = '';
    const font = px => `${px}px "Archivo Black"`;
    function focus(W, H, cx) {                          /* the widest solid spot of the word */
      const k = W + 'x' + H; if (k === key) return; key = k; const n = narrow(); cx.font = font(100); let px = Math.min(W * (n ? .9 : .86) / cx.measureText(word).width * 100, H * .5);
      const o = D.createElement('canvas'), w = o.width = 900, s = 900 / (W * .96), h = o.height = Math.ceil(px * s * 1.3), g = o.getContext('2d', { willReadFrequently: true }); g.font = font(px * s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, h / 2);
      const d = g.getImageData(0, 0, w, h).data, full = (x, y, r) => { for (let a = 0; a < 16; a++) { const X = Math.round(x + Math.cos(a / 16 * TAU) * r), Y = Math.round(y + Math.sin(a / 16 * TAU) * r); if (X < 0 || Y < 0 || X >= w || Y >= h || d[(Y * w + X) * 4 + 3] < 200) return false; } return true; };
      let best = { x: w / 2, y: h / 2, r: 0 };
      for (let y = 4; y < h; y += 2) for (let x = 4; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 200) { let r = best.r + .5; while (full(x, y, r) && r < 80) { best = { x, y, r }; r += .5; } }
      F = { px, x: (best.x - w / 2) / s, y: (best.y - h / 2) / s, r: Math.max(2, best.r / s) };
    }
    if (D.fonts) D.fonts.ready.then(() => { key = ''; });
    run(sec, (p, t, W, H, cx) => {
      focus(W, H, cx); const max = Math.hypot(W, H) / 2 / F.r * 1.12, q = clamp((p - .08) / .66), s = Math.exp(Math.log(max) * q * q * (1.6 - .6 * q)), go = 1 - 1 / s;
      if (q >= 1) return;
      const bg = getComputedStyle(sec.parentElement).backgroundColor; cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.save(); cx.globalCompositeOperation = 'destination-out'; cx.translate(W / 2 + F.x * (1 - go), H / 2 + F.y * (1 - go)); cx.scale(s, s); cx.translate(-F.x, -F.y); cx.font = font(F.px); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#000'; cx.fillText(word, 0, 0); cx.restore();
      if (pre) { cx.globalAlpha = 1 - clamp(q * 5); cx.fillStyle = CHAR; const f = Math.max(26, F.px * .24); cx.font = font(f); cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.font = font(F.px); const left = W / 2 - cx.measureText(word).width / 2; cx.font = font(f); cx.fillText(pre, left + F.px * .03, H / 2 - F.px * .5); cx.globalAlpha = 1; }
    }, cv);
  });

  /* Before and after in strips (v4) and in tiles (v6) */
  $$('.wipe-s .ba__side--after').forEach(side => { const pic = $('picture', side); for (let i = 0; i < 9; i++) { const d = D.createElement('div'); d.className = 'strip'; d.style.setProperty('--i', i); d.append(pic.cloneNode(true)); const im = $('img', d); im.alt = ''; side.insertBefore(d, side.lastElementChild); } side.classList.add('is-cut'); });
  const small = matchMedia('(max-width: 760px)');
  $$('.wipe-m .ba__frame').forEach(fr => {
    const make = () => {
      const C = small.matches ? 4 : 8, Rw = small.matches ? 6 : 5, src = s => { const p = $(`.ba__side--${s} picture`, fr); return new URL(small.matches ? $('source', p).srcset : $('img', p).getAttribute('src'), location.href).href; }, a = src('before'), b = src('after');
      $('.tiles3', fr)?.remove(); const g = D.createElement('div'); g.className = 'tiles3'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `--c:${C};--r:${Rw}`;
      for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) { const d = D.createElement('div'); d.style.setProperty('--o', ((c / C + (Rw - 1 - r) / Rw) * .42).toFixed(3)); const pos = `${c / (C - 1) * 100}% ${r / (Rw - 1) * 100}%`; d.innerHTML = `<b style="background-image:url('${a}');background-position:${pos}"></b><b style="background-image:url('${b}');background-position:${pos}"></b>`; g.append(d); }
      fr.prepend(g); fr.classList.add('is-cut');
    };
    let made = false; new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { made = true; make(); io.disconnect(); } }, { rootMargin: '150% 0px' }).observe(fr.closest('.ba'));
    small.addEventListener('change', () => made && make());
  });
})();
