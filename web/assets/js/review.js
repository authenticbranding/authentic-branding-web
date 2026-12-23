/* Review comments, site side. Works only inside the review frame (review/index.html).
   Every section carries data-sec. A comment keeps its route "<version>-<language>:<section>", for example "v3-es:servicios",
   and its height as a share of that section, so pins stay with their section if the page above changes. */
(() => {
  if (window.parent === window) {                       /* full window, opened from the review: start at the same section */
    const n = (location.hash.match(/^#ver=([a-z-]+)$/) || [])[1], s = n && document.querySelector(`[data-sec="${n}"]`);
    if (s) { const go = () => scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); go(); addEventListener('load', go); history.replaceState(null, '', location.pathname); }
    return;
  }
  const D = document, key = D.body.dataset.v + '-' + D.documentElement.lang, secs = [...D.querySelectorAll('[data-sec]')];
  const devNow = () => innerWidth < 820 ? 'mob' : 'desk', post = m => parent.postMessage(m, '*'), of = r => (r || '').split(':');
  let comments = [], focus = '', temp = null, names = {}, cur = '';
  D.head.insertAdjacentHTML('beforeend', `<style>#cpins{position:absolute;inset:0 0 auto;height:0;z-index:70}.cpin{position:absolute;translate:-4px -100%;width:32px;height:32px;padding:0;border:0;border-radius:16px 16px 16px 2px;background:#FF6B5B;color:#2E2E2E;font:600 14px/32px Raleway,sans-serif;text-align:center;box-shadow:0 4px 14px rgb(0 0 0/.3);cursor:pointer}.cpin.like{background:#D5DB89}.cpin.on{outline:3px solid #F9F6EF;z-index:2}
#cshield{position:fixed;inset:0;z-index:80;cursor:crosshair}#cshield i{position:absolute;left:0;right:0;background:rgb(213 219 137/.16);pointer-events:none}#cshield span{position:absolute;left:50%;bottom:22px;translate:-50% 0;background:#2E2E2E;color:#F9F6EF;font:600 15px/1.3 Raleway,sans-serif;padding:12px 18px;white-space:nowrap;box-shadow:0 6px 24px rgb(0 0 0/.35);pointer-events:none}</style>`);
  const at = y => secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || secs[secs.length - 1];
  const byName = n => secs.find(s => s.dataset.sec === n), top = s => s.getBoundingClientRect().top + scrollY;
  const layer = D.createElement('div'); layer.id = 'cpins'; D.body.append(layer);
  layer.addEventListener('click', e => { const p = e.target.closest('.cpin[data-id]'); if (p) { focus = p.dataset.id; draw(); post({ t: 'cfocus', id: focus }); } });
  function pin(c, tag) {
    const s = byName(of(c.route)[1]); if (!s) return null;
    const b = D.createElement(tag); b.className = 'cpin' + (c.id && c.id === focus ? ' on' : '') + (/like/.test(c.version) ? ' like' : ''); b.style.left = c.x * 100 + '%'; b.style.top = top(s) + c.y * s.offsetHeight + 'px'; b.textContent = c.n || '+';
    if (tag === 'button') { b.type = 'button'; b.dataset.id = c.id; b.setAttribute('aria-label', 'Comentario ' + c.n); } return b;
  }
  function draw() {
    const here = comments.filter(c => of(c.route)[0] === key && c.device === devNow() && c.status !== 'done');
    layer.replaceChildren(...[...here.map(c => pin(c, 'button')), temp && pin(temp, 'span')].filter(Boolean));
  }
  function mode(on) {
    let sh = D.getElementById('cshield');
    if (on && !sh) {
      sh = D.createElement('div'); sh.id = 'cshield'; sh.innerHTML = '<i hidden></i><span>Toca la sección o el punto que quieres comentar</span>'; D.body.append(sh);
      const show = y => { const s = at(y), r = s.getBoundingClientRect(), i = sh.firstChild; i.hidden = false; i.style.top = Math.max(0, r.top) + 'px'; i.style.bottom = Math.max(0, innerHeight - r.bottom) + 'px'; sh.lastChild.textContent = 'Sección: ' + (names[s.dataset.sec] || s.dataset.sec); };
      sh.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !temp) show(e.clientY); });
      sh.addEventListener('click', e => { const s = at(e.clientY), r = s.getBoundingClientRect(); show(e.clientY); temp = { route: key + ':' + s.dataset.sec, x: e.clientX / innerWidth, y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), device: devNow() }; draw(); post({ t: 'cnew', ...temp }); });
    }
    if (!on) { if (sh) sh.remove(); temp = null; draw(); }
  }
  const go = (y, behavior) => scrollTo({ top: Math.max(0, y), behavior });
  addEventListener('message', e => {
    if (e.source !== window.parent) return; const m = e.data || {};
    if (m.t === 'cmode') { names = m.names || names; mode(m.on); }
    if (m.t === 'comments') { comments = m.list || []; draw(); }
    if (m.t === 'sec') { const s = byName(m.sec); if (s) go(top(s), 'instant'); }
    if (m.t === 'cgo' && of(m.route)[0] === key) { const s = byName(of(m.route)[1]); if (s) go(top(s) + m.y * s.offsetHeight - innerHeight * .45, 'instant'); focus = m.id; draw(); }
  });
  const tell = () => { const s = at(innerHeight * .4).dataset.sec; if (s !== cur) { cur = s; post({ t: 'at', route: key, sec: s }); } };
  addEventListener('scroll', tell, { passive: true }); addEventListener('resize', draw);
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(D.querySelector('main'));
  const ready = () => { post({ t: 'route', route: key }); tell(); }; D.readyState === 'complete' ? ready() : addEventListener('load', ready);
})();
