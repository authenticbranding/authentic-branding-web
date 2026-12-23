/* Version 3: a DNA helix drawn with points that settles into a fingerprint as you scroll */
(() => {
  const cv = document.getElementById('dna'), sec = document.querySelector('[data-scene="dna"]'), P = window.AB_PRINT;
  if (!cv || !P || !document.documentElement.classList.contains('live')) return;
  const cx = cv.getContext('2d'), N = P.length / 2, TAU = Math.PI * 2, clamp = v => Math.min(1, Math.max(0, v)), ease = t => t * t * (3 - 2 * t);
  const A = new Float32Array(N), B = new Float32Array(N), K = new Uint8Array(N), S = new Float32Array(N);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { K[i] = i % 10 < 4 ? 0 : i % 10 < 8 ? 1 : 2; A[i] = K[i] === 2 ? (Math.floor(rnd() * 30) + .5) / 30 : rnd(); B[i] = K[i] === 2 ? rnd() * 2 - 1 : (rnd() + rnd() - 1) * .5; S[i] = rnd(); }
  let W, HH, dpr, turn = 0, speed = .5, t0 = performance.now(), last = t0, raf = 0, on = true;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; HH = cv.clientHeight; cv.width = W * dpr; cv.height = HH * dpr; go(); };
  function draw(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
    const p = +sec.dataset.p || 0, m = ease(clamp((p - .18) / .5)), born = ease(clamp((now - t0) / 1600)), age = (now - t0) / 1000;
    speed += ((age < 4 ? .5 : 0) - speed) * dt * 1.2; turn += speed * dt;
    const a0 = turn + p * 5, narrow = W < 761, tilt = narrow ? .22 : .42, L = Math.hypot(W, HH) * 1.02, R = Math.min(W, HH) * (narrow ? .2 : .19), ct = Math.cos(tilt), st = Math.sin(tilt);
    const f = Math.min(W * (narrow ? .86 : .5), HH * .8) / 1000, X = W / 2, Y = HH / 2, r = narrow ? 1.5 : 2;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, HH); cx.fillStyle = '#D5DB89';
    for (let i = 0; i < N; i++) {
      const u = A[i] - .5, w = a0 + A[i] * TAU * 2.1 + (K[i] === 1 ? Math.PI : 0), rad = K[i] === 2 ? R * B[i] : R, off = K[i] === 2 ? 0 : B[i] * R * .3;
      const lx = Math.cos(w) * rad + off * Math.sin(w), z = Math.sin(w) * (K[i] === 2 ? B[i] : 1), ly = u * L + off * .5;
      const hx = X + lx * ct - ly * st, hy = Y + lx * st + ly * ct, d = clamp(m * 1.45 - S[i] * .45), e = ease(d);
      const fx = X + P[i * 2] * f, fy = Y + P[i * 2 + 1] * f, x = hx + (fx - hx) * e, y = hy + (fy - hy) * e;
      cx.globalAlpha = born * ((.5 + .4 * z) * (1 - e) + .62 * e); const s = r * (1 + .45 * z * (1 - e)); cx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    if (on && (Math.abs(speed) > .01 || age < 5)) go();
  }
  function go() { if (!raf && on) raf = requestAnimationFrame(draw); }
  new IntersectionObserver(e => { on = e[0].isIntersecting; last = performance.now(); go(); }).observe(cv);
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', size);
  cv.parentElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { speed = Math.max(-1.2, Math.min(1.2, speed + e.movementX * .004)); go(); } });
  size();
})();
