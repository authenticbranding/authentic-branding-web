/* Base motion and controls: menu, entrances, language. Without this file, or with reduced motion, every page shows its full content. */
(() => {
  window.AB = 1;
  const D = document, H = D.documentElement, live = H.classList.contains('live');
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * (3 - 2 * t);
  const vh = () => innerHeight;
  const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); };

  /* Menu: takes the color of the section under it, hides going down, comes back going up */
  const nav = $('[data-nav]'), tog = $('.nav__t'), menu = $('#menu'), secs = [...$$('main > section'), $('.foot')];
  const open = on => { nav.classList.toggle('is-open', on); tog.setAttribute('aria-expanded', on); H.classList.toggle('is-locked', on); };
  tog.addEventListener('click', () => open(tog.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { open(false); tog.focus(); } });
  matchMedia('(min-width: 1001px)').addEventListener('change', () => open(false));
  let lastY = scrollY;
  function paintNav() {
    const y = scrollY, cur = secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }) || secs[0], cs = getComputedStyle(cur);
    nav.classList.toggle('is-dark', cs.getPropertyValue('--d').trim() === 'block');
    nav.style.setProperty('--nav-bg', cs.backgroundColor);
    nav.classList.toggle('is-top', y < 40);
    if (Math.abs(y - lastY) > 6) { nav.classList.toggle('is-away', y > lastY && y > 160 && !nav.contains(D.activeElement)); lastY = y; }
  }
  nav.addEventListener('focusin', () => nav.classList.remove('is-away'));

  /* Enter once */
  if (live && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .05 });
    $$('[data-r],[data-sweep]').forEach(e => io.observe(e));
  } else $$('[data-r],[data-sweep]').forEach(e => e.classList.add('in'));

  /* Before and after. --b is the position of the edge: 100 shows the before, 0 shows the after */
  const items = [];
  $$('[data-ba]').forEach(sec => {
    const mode = sec.dataset.ba, wipe = sec.className.match(/wipe-(\w)/)[1], list = $$('[data-ba-item]', sec);
    list.forEach((el, i) => {
      const it = { sec, mode, el, i, n: list.length, cur: 100, to: 100, hand: null, y: 0, input: $('input', el), frame: $('.ba__frame', el) };
      items.push(it);
      const take = v => { it.hand = clamp(v, 0, 100); it.y = scrollY; kick(); };
      it.input.addEventListener('input', () => take(+it.input.value));
      it.input.addEventListener('focus', () => {       /* tabbing to a project brings it on stage */
        if (!live || !it.input.matches(':focus-visible')) return;
        const host = mode === 'stage' ? sec : el, r = host.getBoundingClientRect(), run = r.height - vh();
        scrollTo({ top: scrollY + r.top + (mode === 'stage' ? run * (i + .1) / it.n : run * .1), behavior: 'instant' });
      });
      let down = false, moved = false;
      const at = e => { const r = it.frame.getBoundingClientRect(); return wipe === 'y' && e.pointerType === 'mouse' ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100; };
      it.frame.addEventListener('pointerdown', e => { if (!live || e.button) return; down = true; moved = false; it.x0 = e.clientX; if (e.pointerType === 'mouse') { it.frame.setPointerCapture(e.pointerId); take(at(e)); e.preventDefault(); } });
      it.frame.addEventListener('pointermove', e => { if (!down) return; if (e.pointerType !== 'mouse' && Math.abs(e.clientX - it.x0) < 8 && !moved) return; moved = true; take(at(e)); });
      it.frame.addEventListener('pointerup', e => { if (down && !moved && e.pointerType !== 'mouse') take(it.cur > 50 ? 0 : 100); down = false; });
      it.frame.addEventListener('pointercancel', () => { down = false; });
    });
  });
  function aim() {
    for (const it of items) {
      let q;
      if (it.mode === 'stage') {
        const p = progress(it.sec) * it.n, on = clamp(Math.floor(p), 0, it.n - 1);
        q = p - it.i; it.el.classList.toggle('is-on', on === it.i); it.el.classList.toggle('is-past', on > it.i);
      } else q = progress(it.el);
      const t = smooth(clamp((q - .2) / .5));
      if (it.hand !== null && Math.abs(scrollY - it.y) > 90) it.hand = null;
      it.to = it.hand !== null ? it.hand : 100 - t * 100;
    }
  }
  let tick = 0;
  function moveBA() {                                   /* same speed on slow and fast screens */
    let busy = false; const now = performance.now(), dt = Math.min(120, now - tick || 16); tick = now;
    const k = 1 - Math.exp(-dt / 75), kh = 1 - Math.exp(-dt / 24);
    for (const it of items) {
      const d = it.to - it.cur; it.cur = Math.abs(d) < .08 ? it.to : it.cur + d * (it.hand !== null ? kh : k); if (it.cur !== it.to) busy = true;
      if (it.cur === it.shown) continue;
      it.shown = it.cur; it.el.style.setProperty('--b', it.cur.toFixed(2)); it.el.classList.toggle('is-after', it.cur < 50);
      if (D.activeElement !== it.input) it.input.value = Math.round(it.cur);
    }
    return busy;
  }

  /* Pinned lists: one step at a time */
  const steps = $$('[data-steps]').map(el => ({ el, s: $$('[data-step]', el), col: $('.col__p', el) }));
  const setStep = (g, p) => { const k = clamp(Math.floor(p * g.s.length), 0, g.s.length - 1); if (k !== g.k) { g.k = k; g.s.forEach((x, i) => x.classList.toggle('is-on', i === k)); } };
  function paintSteps() {
    for (const g of steps) {
      if (g.col) {                                      /* v7: the picture nearest the middle lights its name */
        const run = g.col.scrollHeight - g.col.parentElement.clientHeight, p = progress(g.el); g.col.style.transform = `translate3d(0,${(-p * run).toFixed(1)}px,0)`;
        let best = 0, d = 1e9; [...g.col.children].forEach((c, i) => { const r = c.getBoundingClientRect(), m = Math.abs(r.top + r.height / 2 - vh() / 2); if (m < d) { d = m; best = i; } });
        if (best !== g.k) { g.k = best; g.s.forEach((x, i) => x.classList.toggle('is-on', i === best)); [...g.col.children].forEach((c, i) => c.classList.toggle('is-on', i === best)); }
      } else setStep(g, progress(g.el));
    }
  }
  const spies = $$('.spy').map(el => ({ li: $$('[data-spy]', el), im: $$('.spy__i', el) }));
  const paintSpy = () => spies.forEach(g => { let k = 0; g.li.forEach((l, i) => { if (l.getBoundingClientRect().top < vh() * .55) k = i; }); if (k !== g.k) { g.k = k; g.li.forEach((l, i) => l.classList.toggle('is-on', i === k)); g.im.forEach((l, i) => l.classList.toggle('is-on', i === k)); } });
  const pans = $$('[data-pan]').map(el => ({ el, t: $('.pan__t', el) }));
  const paintPan = () => pans.forEach(g => { const run = Math.max(0, g.t.scrollWidth - g.t.parentElement.clientWidth); g.t.style.transform = innerWidth > 760 ? `translate3d(${(-progress(g.el) * run).toFixed(1)}px,0,0)` : ''; });
  const words = $$('[data-words]').map(el => { if (live) el.innerHTML = el.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); return { el, w: $$('span', el) }; });
  const paintWords = () => words.forEach(g => { const r = g.el.getBoundingClientRect(), p = clamp((vh() * .85 - r.top) / (r.height + vh() * .35)); g.w.forEach((w, i) => w.classList.toggle('on', i / g.w.length < p)); });
  const drift = $$('[data-drift]').flatMap(el => [...el.children]);
  const scenes = $$('[data-scene]');
  const paintScenes = () => { scenes.forEach(s => { const p = progress(s); s.style.setProperty('--p', p.toFixed(4)); s.classList.toggle('is-two', p > .5); s.dataset.p = p; }); drift.forEach((e, i) => { e.style.setProperty('--dy', `${(-scrollY * [.05, .16, .09, .2, .07, .13][i % 6]).toFixed(1)}px`); }); };

  /* One loop, only while something moves */
  let raf = 0;
  function frame() {
    raf = 0; paintNav();
    if (!live) return;
    aim(); const busy = moveBA(); paintSteps(); paintSpy(); paintPan(); paintWords(); paintScenes();
    if (busy) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('load', kick); kick();
  requestAnimationFrame(() => H.classList.add('is-ready'));
  /* Keep the reading place when the language changes */
  $$('.lang a').forEach(a => a.addEventListener('click', () => { a.hash = ''; const s = secs.findIndex(x => x.getBoundingClientRect().bottom > 60); try { sessionStorage.setItem('ab-at', s); } catch (e) {} }));
  try { const s = sessionStorage.getItem('ab-at'); sessionStorage.removeItem('ab-at'); if (s > 0 && !location.hash) addEventListener('load', () => scrollTo({ top: secs[s].offsetTop, behavior: 'instant' })); } catch (e) {}
})();
