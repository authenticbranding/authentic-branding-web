/* Booking: day and time, short questionnaire, confirmation. Talks to website/booking/Code.gs. It only says "booked" when the calendar says so. */
(() => {
  const el = document.querySelector('[data-bk]'); if (!el) return;
  const T = JSON.parse(document.getElementById('bk-words').textContent), lang = document.documentElement.lang, URL_ = (window.AB_BOOKING || {}).url || '', demo = !URL_;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), mail = `<a href="mailto:${T.mail}">${T.mail}</a>`;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, loc = lang === 'es' ? 'es-PE' : 'en-US';
  const key = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, hour = d => d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }), long = d => d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
  const UP = '<svg class="up" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 12 12 2M4 2h8v8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>', AR = d => `<svg viewBox="0 0 20 14" width="20" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${d}"/></svg>`;
  let slots = [], month = null, day = '', time = '', form = {}, note = '';
  const banner = () => demo ? `<p class="bk__d">${T.demo}</p>` : '';
  const focus = () => { const h = el.querySelector('h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } const r = el.getBoundingClientRect(); if (r.top < 0) el.scrollIntoView(); };
  function sample() {                                    /* Monday to Friday, Lima time (UTC-5) */
    const out = [], now = new Date(), d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    for (let i = 1; i < 32; i++) { const x = new Date(+d + i * 864e5), wd = x.getUTCDay(); if (wd && wd < 6) for (const [j, h] of [9, 10, 11.5, 15, 16, 17].entries()) if ((i + j) % 3) out.push(new Date(+x + (h + 5) * 36e5).toISOString()); }
    return out;
  }
  async function load() {
    el.innerHTML = `<h3>${T.when}</h3><p role="status">${T.loading}</p>`;
    try {
      if (demo) slots = sample();
      else { const r = await fetch(URL_ + '?action=slots', { signal: AbortSignal.timeout(25000) }), j = await r.json(); if (!r.ok || !j.ok) throw 0; slots = j.slots; }
      slots = slots.map(s => new Date(s)).sort((a, b) => a - b); if (!month) { const f = slots[0] || new Date(); month = new Date(f.getFullYear(), f.getMonth(), 1); } pick();
    } catch (e) { el.innerHTML = `<h3>${T.when}</h3><p role="alert">${T.noload} ${mail}</p>`; }
  }
  function pick() {
    const free = new Set(slots.map(key)), y = month.getFullYear(), m = month.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate(), first = slots[0], end = slots[slots.length - 1];
    const names = [...Array(7)].map((_, i) => `<i>${new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'short' }).slice(0, 3)}</i>`).join('');
    const days = [...Array(last)].map((_, i) => { const d = new Date(y, m, i + 1), k = key(d), f = free.has(k); return `<button type="button" data-day="${k}" ${f ? '' : 'disabled'} aria-pressed="${k === day}" aria-label="${long(d)}">${i + 1}</button>`; }).join('');
    const hs = slots.filter(s => key(s) === day);
    el.innerHTML = `${banner()}<h3>${T.when}</h3>${note ? `<p class="err" role="alert">${note}</p>` : ''}<div class="bk__c"><div><div class="bk__m"><span aria-live="polite">${month.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</span><div class="arr"><button type="button" data-mo="-1" aria-label="${T.prevm}" ${first && new Date(y, m, 1) > first ? '' : 'disabled'}>${AR('M20 7H2M8 1 2 7l6 6')}</button><button type="button" data-mo="1" aria-label="${T.nextm}" ${end && new Date(y, m + 1, 1) <= end ? '' : 'disabled'}>${AR('M0 7h18M12 1l6 6-6 6')}</button></div></div><div class="bk__g">${names}${lead ? `<span style="grid-column:span ${lead}"></span>` : ''}${days}</div></div>
<div class="bk__h" aria-live="polite">${!day ? `<p>${T.pick}</p>` : hs.length ? hs.map(s => `<button type="button" data-time="${s.toISOString()}" aria-pressed="${s.toISOString() === time}">${hour(s)}</button>`).join('') : `<p>${T.none}</p>`}</div></div>
<p class="bk__z">${T.tz} ${zone.replace(/_/g, ' ')}</p><div class="acts"><button type="button" class="btn" data-go ${time ? '' : 'disabled'}>${T.go}</button></div>`;
  }
  const field = (n, label, type, max, req = true) => `<div class="f"><label for="bk-${n}">${label}${req ? '' : ` <small>${T.opt}</small>`}</label>${type === 'area' ? `<textarea id="bk-${n}" name="${n}" rows="3" maxlength="${max}" ${req ? 'required' : ''}>${esc(form[n] || '')}</textarea>` : `<input id="bk-${n}" name="${n}" type="${type}" maxlength="${max}" value="${esc(form[n] || '')}" ${req ? 'required' : ''} ${n === 'name' ? 'autocomplete="name"' : n === 'email' ? 'autocomplete="email"' : n === 'company' ? 'autocomplete="organization"' : ''}>`}</div>`;
  function ask() {
    const d = new Date(time), on = form.services || [];
    el.innerHTML = `${banner()}<h3>${T.about}</h3><p>${long(d)}, ${hour(d)}</p><form novalidate><div class="f2">${field('name', T.name, 'text', 120)}${field('email', T.email, 'email', 200)}</div>${field('company', T.company, 'text', 160)}
<fieldset id="bk-services"><legend>${T.services} <small>${T.multi}</small></legend><div class="opts">${T.list.map(s => `<label><input type="checkbox" name="services" value="${esc(s)}" ${on.includes(s) ? 'checked' : ''}>${s}</label>`).join('')}<label><input type="checkbox" name="services" value="Other" data-other ${on.includes('Other') ? 'checked' : ''}>${T.other}</label></div></fieldset>
<div data-otherbox ${on.includes('Other') ? '' : 'hidden'}>${field('other', T.otherL, 'text', 200)}</div>${field('need', T.need, 'area', 2000)}${field('extra', T.extra, 'area', 2000, false)}
<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p class="err" data-fail role="alert" hidden></p><div class="acts"><button class="btn">${T.send}${UP}</button><button type="button" class="btn btn--line" data-back>${T.back}</button></div></form>`;
  }
  function done(r) {
    el.innerHTML = demo ? `<h3>${T.demoT}</h3><p>${long(new Date(time))}, ${hour(new Date(time))}</p><p>${T.demoP}</p><div class="acts"><button type="button" class="btn btn--line" data-again>${T.again}</button></div>`
      : `<h3>${T.done}</h3><p>${long(new Date(time))}, ${hour(new Date(time))} (${zone.replace(/_/g, ' ')})</p><p>${T.doneP} ${esc(form.email)}.</p>${/^https:\/\/meet\.google\.com\//.test(r.meet || '') ? `<p><a href="${esc(r.meet)}" rel="noopener">${T.meet}</a></p>` : ''}`;
    form = {}; focus();
  }
  const read = () => { const f = new FormData(el.querySelector('form')), o = {}; for (const k of ['name', 'email', 'company', 'other', 'need', 'extra', 'website']) o[k] = (f.get(k) || '').trim(); o.services = f.getAll('services'); if (!o.services.includes('Other')) o.other = ''; return o; };
  function bad(o) {
    el.querySelectorAll('.f .err,#bk-services .err').forEach(x => x.remove()); el.querySelectorAll('[aria-invalid]').forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
    const miss = []; const say = (id, m) => { const x = el.querySelector('#bk-' + id), t = x.matches('fieldset') ? x.querySelector('input') : x; t.setAttribute('aria-invalid', 'true'); t.setAttribute('aria-describedby', 'er-' + id); (x.matches('fieldset') ? x : x.parentElement).insertAdjacentHTML('beforeend', `<p class="err" id="er-${id}">${m}</p>`); miss.push(t); };
    for (const k of ['name', 'email', 'company']) if (!o[k]) say(k, T.req); if (o.email && !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(o.email)) say('email', T.badmail);
    if (!o.services.length) say('services', T.pickone); if (o.services.includes('Other') && !o.other) say('other', T.req); if (!o.need) say('need', T.req);
    if (miss.length) miss[0].focus(); return miss.length;
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const again = s => { const x = el.querySelector(s); if (x) x.focus({ preventScroll: true }); };
    if (b.dataset.mo) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.mo, 1); day = time = ''; pick(); const x = el.querySelector(`[data-mo="${b.dataset.mo}"]`); (x.disabled ? el.querySelector('[data-mo]:not(:disabled)') : x)?.focus({ preventScroll: true }); }
    if (b.dataset.day) { day = b.dataset.day; time = note = ''; pick(); again(`[data-day="${day}"]`); }
    if (b.dataset.time) { time = b.dataset.time; pick(); again(`[data-time="${time}"]`); }
    if ('go' in b.dataset) { ask(); focus(); }
    if ('back' in b.dataset) { form = read(); pick(); focus(); }
    if ('again' in b.dataset) { day = time = ''; pick(); focus(); }
  });
  el.addEventListener('change', e => { if ('other' in e.target.dataset) { const x = el.querySelector('[data-otherbox]'); x.hidden = !e.target.checked; if (e.target.checked) x.querySelector('input').focus(); } });
  el.addEventListener('submit', async e => {
    e.preventDefault(); const o = read(); if (bad(o)) return; form = o; if (demo) { done({}); return; }
    const b = el.querySelector('form .btn'), was = b.innerHTML, fail = el.querySelector('[data-fail]'); b.disabled = true; b.textContent = T.sending; fail.hidden = true;
    try {                                                /* text/plain: Apps Script cannot answer a CORS preflight */
      const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...o, start: time, lang, zone }), signal: AbortSignal.timeout(45000) }), j = await r.json();
      if (j.ok) { done(j); return; }
      if (j.error === 'taken') { note = T.taken; time = ''; await load(); focus(); return; }
      throw 0;
    } catch (x) { fail.innerHTML = `${T.fail} ${mail}`; fail.hidden = false; b.disabled = false; b.innerHTML = was; }
  });
  document.querySelector('.ct__b').addEventListener('click', () => setTimeout(() => el.focus({ preventScroll: true }), 60));
  let begun = false; const begin = () => { if (!begun) { begun = true; load(); } };
  if ('IntersectionObserver' in window) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); begin(); } }, { rootMargin: '1200px 0px' }).observe(el); else begin();
})();
