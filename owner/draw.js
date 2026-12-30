// NotoMix owner page: loading, the gate, the side menu, the header and every page.
// Plain JavaScript, no build step. Every number and sentence comes from the server's answer;
// the only fixed numbers are the goals in rules.js. Every value from the server goes through esc().
'use strict';
const FN = 'https://vsqlyitcuawszzxyeueg.supabase.co/functions/v1/owner-dashboard';
const R = window.OwnerRules;
const { esc, num, fmt, pc } = R;

// ---------- the pages and their addresses (old addresses still work)
const PAGES = [
  { id: 'overview', name: 'Overview', icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5' },
  { id: 'first-note', name: 'First note', icon: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3' },
  { id: 'money', name: 'Money', icon: 'M5 20v-7M12 20V5M19 20v-10' },
  { id: 'problems', name: 'Problems', icon: 'M12 4l9 16H3zM12 10v4M12 17v.5' },
  { id: 'people', name: 'People', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 4-7 8-7s7 2 8 7' },
  { id: 'coming-back', name: 'Coming back', icon: 'M4 12a8 8 0 108-8M4 4v5h5' },
  { id: 'growth', name: 'Growth', icon: 'M6 8h12l1 13H5zM9 8a3 3 0 0 1 6 0' },
];
const OLD = { today: 'overview', visitors: 'coming-back', buyers: 'money', product: 'first-note', health: 'problems' };
const PERIODS = [['24h', '24 hours'], ['7d', '7 days'], ['30d', '30 days'], ['since2', 'Since 2.0']];
const PERIODS_SHORT = [['24h', '24 h'], ['7d', '7 days'], ['30d', '30 days'], ['since2', 'Since 2.0']];
// Phones get their own compact layout (OP01Overview).
const PHONE = matchMedia('(max-width: 599px)');
PHONE.addEventListener('change', () => { if (D) draw(); });
const PLATFORMS = [['all', 'All'], ['iphone', 'iPhone'], ['web', 'Web']];

const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private window */ } },
};
const $ = (id) => document.getElementById(id);
// The stored period wins, so the owner keeps their choice; Since 2.0 only when nothing is stored.
let win = PERIODS.some(([w]) => w === store.get('an.owner.w', '')) ? store.get('an.owner.w') : 'since2';
let plat = PLATFORMS.some(([p]) => p === store.get('an.owner.p', '')) ? store.get('an.owner.p') : 'all';
let D = null, loadedAt = 0;

const svg = (d, size, cls = '') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><path d="${d}"/></svg>`;
const ICON = { warn: 'M12 4l9 16H3zM12 10v4M12 17v.5', watch: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-4.5-4.5', ok: 'M5 12l5 5 9-10', no: 'M6 6l12 12M18 6L6 18', down: 'M6 9l6 6 6-6' };
const LOGO = '<svg width="34" height="34" viewBox="-30 -36 220 220" overflow="visible" aria-hidden="true"><ellipse cx="60" cy="163" rx="13" ry="7.5" fill="#F7E7B4" stroke="#0B0F1A" stroke-width="4"/><ellipse cx="100" cy="163" rx="13" ry="7.5" fill="#F7E7B4" stroke="#0B0F1A" stroke-width="4"/><path d="M30 44 Q30 28 46 28 H108 L130 50 V140 Q130 156 114 156 H46 Q30 156 30 140 Z" fill="#FFF" stroke="#0B0F1A" stroke-width="5" stroke-linejoin="round"/><path d="M108 28 V44 Q108 50 114 50 H130 Z" fill="#D4D8E2" stroke="#0B0F1A" stroke-width="4" stroke-linejoin="round"/><ellipse cx="62" cy="68" rx="7" ry="8.5" fill="#0B0F1A"/><ellipse cx="98" cy="68" rx="7" ry="8.5" fill="#0B0F1A"/><circle cx="64.3" cy="64.5" r="2.4" fill="#FFF"/><circle cx="100.3" cy="64.5" r="2.4" fill="#FFF"/><ellipse cx="48" cy="83" rx="8" ry="5" fill="#F9A8C4"/><ellipse cx="112" cy="83" rx="8" ry="5" fill="#F9A8C4"/><path d="M72 82 Q80 92 88 82 Z" fill="#E5484D" stroke="#0B0F1A" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 106 H104" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/><path d="M50 118 H104" stroke="#EC4899" stroke-width="6" stroke-linecap="round"/><path d="M64 135 L74 145 L98 124" fill="none" stroke="#8B2BE2" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// A state chip: colour never stands alone, there is always a word and an icon.
const CHIP = { red: ['warn', 'Not fixed'], amber: ['watch', 'Watch'], green: ['ok', 'Looks fixed'], grey: ['watch', 'Too few to say'] };
function chip(colour, words, icon) {
  const [ic, w] = CHIP[colour] || CHIP.amber;
  return `<span class="chip ${colour}">${svg(ICON[icon || ic], 16)}${esc(words || w)}</span>`;
}

// ---------- loading and the gate
function gate(message) {
  $('dash').hidden = true;
  const g = $('gate');
  g.hidden = false;
  g.innerHTML = `<form id="gateForm"><h1>NotoMix owner</h1><label class="sr" for="pw">Password</label>
    <input id="pw" type="password" autocomplete="current-password" placeholder="Password" required>
    <button type="submit">Open</button><div class="msg" role="alert">${esc(message || '')}</div></form>`;
  $('pw').focus();
}
async function load(w, quiet) {
  const pw = store.get('an.owner.pw', '');
  if (!pw) return quiet || gate();
  if (w) { win = w; store.set('an.owner.w', w); }
  let r;
  try { r = await fetch(FN + '?w=' + win, { headers: { Authorization: 'Basic ' + btoa('owner:' + pw) }, cache: 'no-store' }); }
  catch (e) { return quiet || gate('Could not reach the server. Try again.'); }
  if (r.status === 401) { store.set('an.owner.pw', null); return gate('That password did not work.'); }
  if (!r.ok) return quiet || gate('The server said ' + r.status + '. Try again in a minute.');
  D = await r.json();
  loadedAt = Date.now();
  $('gate').hidden = true;
  $('dash').hidden = false;
  route();
}
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'gateForm') return;
  e.preventDefault();
  store.set('an.owner.pw', $('pw').value.trim());
  load();
});
document.addEventListener('click', (e) => {
  const p = e.target.closest('[data-w]');
  if (p && p.dataset.w !== win) load(p.dataset.w);
  const q = e.target.closest('[data-p]');
  if (q && q.dataset.p !== plat) { plat = q.dataset.p; store.set('an.owner.p', plat); draw(); }
  if (e.target.id === 'out') { e.preventDefault(); store.set('an.owner.pw', null); gate(); }
  if (e.target.id === 'reload') { e.preventDefault(); load(null); }
  const u = e.target.closest('#updated');
  if (u) { const open = u.getAttribute('aria-expanded') !== 'true'; u.setAttribute('aria-expanded', String(open)); $('tools').hidden = !open; }
  const m = e.target.closest('[data-more]');
  if (m) { const open = m.getAttribute('aria-expanded') !== 'true'; store.set('an.owner.more.' + m.dataset.more, open ? '1' : null); more(m, open); }
  const pr = e.target.closest('[data-todo]');
  if (pr) { const open = pr.getAttribute('aria-expanded') !== 'true'; pr.setAttribute('aria-expanded', String(open)); $(pr.getAttribute('aria-controls')).hidden = !open; }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const u = $('updated');
  if (u && u.getAttribute('aria-expanded') === 'true') { u.setAttribute('aria-expanded', 'false'); $('tools').hidden = true; u.focus(); }
});
function pageId() {
  const h = location.hash.slice(1);
  return PAGES.some((p) => p.id === h) ? h : OLD[h] || 'overview';
}
function route() { if (D) draw(); }
window.addEventListener('hashchange', () => { route(); scrollTo({ top: 0 }); });
// The server copies new numbers every few minutes; the page follows while it is open.
setInterval(() => { if (!document.hidden && !$('dash').hidden) load(null, true); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('dash').hidden && Date.now() - loadedAt > 60000) load(null, true); });

// ---------- the side menu
function side(current, problems) {
  const updated = R.updatedLine(D);
  $('side').innerHTML = `<div class="brand"><span class="mark">${LOGO}</span><span class="name">NotoMix</span></div>` +
    PAGES.map((p) => `<a class="nav" href="#${p.id}"${p.id === current ? ' aria-current="page"' : ''}>${svg(p.icon, 21)}${esc(p.name)}` +
      (p.id === 'problems' && problems > 0 ? `<span class="count" aria-label="${problems} to fix">${problems}</span>` : '') + '</a>').join('') +
    '<span class="grow"></span><div class="side-tools" id="tools" hidden><a href="#" id="reload">Refresh</a><a href="#" id="out">Sign out</a><a href="previous/">Previous page</a><a href="classic/">Classic</a></div>' +
    `<button type="button" class="updated" id="updated" aria-expanded="false" aria-controls="tools" title="Refresh, sign out and the earlier pages">${esc(updated)}</button>` +
    (PHONE.matches ? seg(PLATFORMS, plat, 'p', 'iPhone or web') : '');
}

// ---------- the header of every page
const seg = (list, cur, key, label) => `<div class="seg" role="group" aria-label="${label}">${list.map(([v, w]) => `<button type="button" data-${key}="${v}" aria-pressed="${v === cur}">${esc(w)}</button>`).join('')}</div>`;
function header(title, subtitle, legend, short) {
  if (PHONE.matches) return `<header><h1 class="title">${esc(title)}</h1><div class="subtitle">${esc(short || subtitle)}</div></header>${seg(PERIODS_SHORT, win, 'w', 'Period')}`;
  return `<header><h1 class="title">${esc(title)}</h1><div class="head-row"><div class="subtitle">${esc(subtitle)}</div>` +
    `<div class="legend">${legend.map(([c, w]) => `<span><i style="background:var(--${c})"></i>${esc(w)}</span>`).join('')}</div></div>` +
    `<div class="filters">${seg(PERIODS, win, 'w', 'Period')}${seg(PLATFORMS, plat, 'p', 'iPhone or web')}</div></header>`;
}

// One broken card never stops the page.
function safe(fn, title) {
  try { return fn(); }
  catch (e) { console.error(title, e); return `<section class="card"><div class="card-head"><h2>${esc(title)}</h2></div><div class="state">This card could not be drawn.</div></section>`; }
}

// ---------- drawing
const DRAW = {};
function draw() {
  const id = pageId();
  const problems = R.problemList(D).filter((p) => p.state === 'red').length;
  side(id, problems);
  const main = $('page');
  main.removeAttribute('data-ready');
  main.innerHTML = (DRAW[id] || DRAW.overview)();
  main.querySelectorAll('[data-open-more]').forEach((i) => { const b = main.querySelector(`[data-more="${i.dataset.openMore}"]`); if (b) more(b, true); });
  main.setAttribute('data-ready', '');
}

// Funnel rows: the coloured part is who got this far; red, after a 2 pixel gap, is who left since the step before.
function funnel(steps, colour, opts = {}) {
  const first = num(steps[0] && steps[0].n);
  return steps.map((s, i) => {
    const n = num(s.n), prev = i ? num(steps[i - 1].n) : n;
    const w = first ? (100 * n) / first : 0;
    const left = i && prev > n && !(opts.noRedOn === s.key) ? prev - n : 0;
    const lw = first ? (100 * left) / first : 0;
    const red = left ? `<span class="left" style="left:calc(${w.toFixed(1)}% + 2px);width:calc(${lw.toFixed(1)}% - 2px)" title="Left before this step: ${left}" data-left="${left}">${esc(left + ' left')}</span>` : '';
    return `<div class="bar-row" title="${esc(s.label)}: ${n}"><span class="bar-label">${esc(s.label)}</span>` +
      `<span class="bar"><span class="track"></span><span class="got" style="width:${w.toFixed(1)}%;background:var(--${colour});${left ? '' : 'border-radius:0 4px 4px 0'}"></span>${red}</span>` +
      `<span class="bar-n">${fmt(n)}</span><span class="bar-pct">${first ? Math.round(w) + '%' : ''}</span></div>`;
  }).join('');
}
// "N left" shows only where it fits, with at least 8 pixels free on each side.
function fitLeftLabels() {
  document.querySelectorAll('.bar .left').forEach((el) => {
    el.innerHTML = `<span>${esc(el.dataset.left + ' left')}</span>`;
    if (el.firstChild.offsetWidth + 16 > el.clientWidth) el.textContent = '';
  });
}
new MutationObserver(() => fitLeftLabels()).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-ready'] });
window.addEventListener('resize', fitLeftLabels);

DRAW.overview = () => {
  if (PHONE.matches) return phoneOverview();
  const o = R.overview(D, plat);
  const first = R.doFirst(D).slice(0, 3);
  const cards = first.length
    ? first.map((r, i) => `<a class="first" href="#${esc(r.link)}"><div class="first-top"><span class="rank ${r.sev}">${i + 1}</span>${chip(r.sev)}</div>` +
        `<div class="first-title">${esc(r.title)}</div><div class="first-why">${esc(r.why)}</div><div class="first-link">${esc(r.linkText)}</div></a>`).join('')
    : '<div class="card"><div class="state">Nothing to fix right now.</div></div>';
  return header(o.title, o.subtitle, [['blue', 'People'], ['red', 'Left or failed'], ['amber', 'Watch'], ['green', 'Good']]) +
    `<div><div class="card-head"><h2>Do these first</h2></div><div class="row">${cards}</div></div>` +
    '<div class="row">' + (plat === 'web' ? '' : safe(() => `<section class="card" style="flex:1.55"><div class="card-head"><h2>Where new people stop</h2><div class="card-sub">Blue got this far. Red left before this step.</div></div>${o.funnel.length ? funnel(o.funnel, 'blue') : '<div class="state">Nothing yet</div>'}</section>`, 'Where new people stop')) +
    safe(releaseCard, 'Did the last release help?') + '</div>' +
    safe(goalCards, 'Goals') +
    moreRow('overview', 'From new person to paying, Every day, Notes, active people and purchases, Data feeds');
};

// The phone layout of the Overview (OP01Overview): the same data, compact.
function phoneOverview() {
  const o = R.overview(D, plat), first = R.doFirst(D).slice(0, 3), g = R.goals(D, plat);
  const list = first.length
    ? first.map((r) => `<a class="frow" href="#${esc(r.link)}" title="${esc(r.why)}"><span class="ic ${r.sev}">${svg(ICON[r.sev === 'red' ? 'warn' : 'watch'], 19)}</span>` +
        `<span class="frow-text"><span class="frow-title">${esc(r.title)}</span><span class="frow-sub">${esc(r.short)}</span></span></a>`).join('')
    : '<div class="state">Nothing to fix right now.</div>';
  const first0 = num(o.funnel[0] && o.funnel[0].n);
  const bars = o.funnel.map((s, i) => {
    const n = num(s.n), prev = i ? num(o.funnel[i - 1].n) : n, w = first0 ? (100 * n) / first0 : 0;
    const left = i && prev > n ? prev - n : 0, lw = first0 ? (100 * left) / first0 : 0;
    return `<div class="pbar" title="${esc(s.label)}: ${n}${left ? ', ' + left + ' left before this step' : ''}"><div class="pbar-top"><span>${esc(s.label)}</span><span>${fmt(n)} <span class="muted">${Math.round(w)}%</span></span></div>` +
      `<div class="pbar-track"><div class="pbar-got" style="width:${w.toFixed(1)}%"></div>${left ? `<div class="pbar-left" style="width:calc(${lw.toFixed(1)}% - 2px)"></div>` : ''}</div></div>`;
  }).join('');
  const tile = (label, big, under) => `<div class="tile"><div class="tile-label">${esc(label)}</div><div class="tile-val"><div>${esc(big)}</div></div>${under}</div>`;
  const pchip = (colour, words) => `<span class="chip ${colour}">${esc(words)}</span>`;
  const goalTile = (label, x) => tile(label, x.share == null ? R.fmt(x.b) : x.share + '%', pchip(x.state.colour, x.share == null ? x.state.word : 'Goal ' + x.goal + '%'));
  const period = R.period(D);
  const p = g.paying;
  return header(o.title, o.subtitle, [], o.short) +
    safe(() => `<section class="card pcard pfirst"><div class="ptitle">Do these first</div>${list}</section>`, 'Do these first') +
    (plat === 'web' ? '' : safe(() => `<section class="card pcard pfunnel"><div class="ptitle">Where new people stop</div><div class="plegend legend"><span><i style="background:var(--blue)"></i>Got this far</span><span><i style="background:var(--red)"></i>Left before it</span></div>${bars || '<div class="state">Nothing yet</div>'}</section>`, 'Where new people stop')) +
    safe(() => `<div class="tiles">${plat === 'web' ? '' : goalTile('Back next day', g.backNextDay) + goalTile('Organized', g.organize)}</div>`, 'Goals') +
    safe(() => `<div class="tiles">${tile('Trials', R.fmt(p.trials), `<div class="tile-sub">${esc(period.charAt(0).toUpperCase() + period.slice(1))}</div>`)}${tile('Paying', R.fmt(p.n), pchip(p.n ? 'green' : 'red', R.month(p.mrr) + ' a month'))}</div>`, 'Paying') +
    // The design's tiles leave out the first note goal; it stays, under them.
    (plat === 'web' ? '' : safe(() => `<div class="tiles">${goalTile('First note', g.firstNote)}</div>`, 'First note')) +
    safe(releaseCard, 'Did the last release help?') +
    moreRow('overview', 'From new person to paying, Every day, Notes, active people and purchases, Data feeds');
}

// A table in a card: the first column is a name, the others are numbers on the right unless said.
function table(head, rows, align) {
  const al = (i) => (align && align[i]) || (i ? 'r' : 'l');
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map((h, i) => `<th class="${al(i)}">${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
    rows.map((r) => `<tr>${r.map((c, i) => `<td class="${al(i)}">${c}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
}

function releaseCard() {
  const r = R.release(D);
  const head = '<div class="card-head"><h2>Did the last release help?</h2><div class="card-sub">Before and after, by app version</div></div>';
  if (!r.live) return `<section class="card">${head}<div class="state">Not live yet. It fills in once the server sends the numbers by app version.</div></section>`;
  const cell = (c) => (c.waiting ? '<span class="muted">Waiting</span>' : c.muted ? `<span class="muted">${esc(c.text)}</span>` : esc(c.text));
  return `<section class="card">${head}${table(['', 'Until now', 'Simple version'], r.rows.map((x) => [esc(x.label), cell(x.before), cell(x.after)]))}` +
    (r.waiting ? '<div class="note">Fills in by itself after the release.</div>' : '') + '</section>';
}

function goalCards() {
  const g = R.goals(D, plat);
  const goal = (x) => {
    const share = x.share == null ? null : x.share;
    const big = share == null ? R.fmt(x.b) : share + '%';
    const fill = share == null ? '' : `<span class="fill" style="width:${Math.min(100, share)}%;background:var(--${x.state.colour})"></span>`;
    return `<section class="card goal"><div class="goal-label">${esc(x.label)}</div><div class="goal-top"><div class="big">${esc(big)}</div>${chip(x.state.colour, x.state.word)}</div>` +
      `<div class="meter" title="${esc(x.label)}: ${share == null ? 'too few to say' : share + '%'}, goal ${x.goal}%">${fill}<span class="mark" style="left:${x.goal}%"></span></div>` +
      `<div class="goal-foot"><div>${esc(R.fmt(x.a) + ' of ' + R.fmt(x.b))}</div><div class="goal-goal">Goal ${x.goal}%</div></div></section>`;
  };
  const p = g.paying;
  const pay = `<section class="card goal"><div class="goal-label">${esc(p.label)}</div><div class="goal-top"><div class="big">${esc(R.fmt(p.n))}</div>${chip(p.state.colour, p.state.word, p.state.colour === 'green' ? 'ok' : 'warn')}</div>` +
    `<div class="goal-note">${p.lines.map(esc).join('<br>')}</div></section>`;
  // The first three goals count iPhone people only; with Web chosen they hide.
  return `<div class="row">${plat === 'web' ? '' : goal(g.firstNote) + goal(g.backNextDay) + goal(g.organize)}${pay}</div>`;
}

// More numbers: one row at the bottom of each page. It opens in place and remembers its state on this device.
function moreRow(page, words) {
  const open = store.get('an.owner.more.' + page, '') === '1';
  return `<div class="more"><button type="button" class="more-btn" data-more="${page}" aria-expanded="false" aria-controls="more-${page}"><span class="more-name">More numbers</span>` +
    `<span class="more-words">${esc(words)}</span>${svg(ICON.down, 20, 'chev')}</button><div class="more-body" id="more-${page}" hidden></div></div>` +
    (open ? `<i hidden data-open-more="${page}"></i>` : '');
}
// Its contents are drawn only when it opens.
function more(btn, open) {
  btn.setAttribute('aria-expanded', String(open));
  const body = $(btn.getAttribute('aria-controls'));
  body.hidden = !open;
  if (open && !body.dataset.drawn) { body.innerHTML = safe(() => (MORE[btn.dataset.more] || MORE.later)(), 'More numbers'); body.dataset.drawn = '1'; }
}
const MORE = {};
MORE.later = () => '<section class="card"><div class="state">These numbers are still on the <a href="previous/">previous page</a>. They move here in stage 4.</div></section>';
MORE.overview = () => {
  const J = D.jobs || {}, NAME = { app_store: 'App Store sales', apple_ads: 'Apple Ads', dashboard: 'These numbers' }, now = R.now(D);
  const rows = Object.entries(J).filter(([, x]) => x).map(([k, x]) => {
    const h = (now - Date.parse(x.ts)) / 3600000, max = k === 'dashboard' ? 0.5 : 36;
    const c = x.ok === false ? chip('red', 'Failing') : h > max ? chip('amber', 'Late') : chip('green', 'Working', 'ok');
    return [esc(NAME[k] || k), esc(R.ago(x.ts, now)), c, esc(x.error || '')];
  });
  return `<section class="card"><div class="card-head"><h2>Data feeds</h2><div class="card-sub">When each copy last ran</div></div>` +
    (rows.length ? table(['Feed', 'Last run', 'State', 'Message'], rows, ['l', 'l', 'l', 'l']) : '<div class="state">Nothing yet</div>') + '</section>' + MORE.later();
};

DRAW.problems = () => {
  const list = R.problemList(D);
  const todo = {};
  R.rules(D).forEach((r) => { if (r.key) todo[r.key] = r.todo; });
  const rows = list.map((p, i) => {
    const dash = (v, t) => (t != null ? esc(t) : v == null ? 'Not recorded' : esc(R.fmt(v)));
    const id = 'do-' + i, doText = todo[p.key] || p.todo;
    return `<tr><td class="l"><button type="button" class="prob" data-todo aria-expanded="false" aria-controls="${id}">${esc(p.name)}</button></td>` +
      `<td class="r">${dash(p.people)}</td><td class="r">${dash(p.times, p.timesText)}</td><td class="l">${esc(p.lastText)}</td><td class="l">${chip(p.state)}</td></tr>` +
      `<tr class="do" id="${id}" hidden><td colspan="5"><b>Do:</b> ${esc(doText)}</td></tr>`;
  }).join('');
  // On a phone each problem is a short block: the name and its state, then the numbers.
  const phoneRows = list.map((p, i) => {
    const id = 'do-' + i, doText = todo[p.key] || p.todo;
    const bits = [p.people != null ? R.people(p.people) : null, p.timesText || (p.times != null ? `${R.fmt(p.times)} ${p.times === 1 ? 'time' : 'times'}` : null), p.last || p.onlyOn ? p.lastText : null].filter(Boolean);
    return `<div class="prow"><div class="prow-top"><button type="button" class="prob" data-todo aria-expanded="false" aria-controls="${id}">${esc(p.name)}</button>${chip(p.state)}</div>` +
      `<div class="prow-sub">${esc(bits.length ? bits.join(', ') : 'Not recorded')}</div><div class="prow-do" id="${id}" hidden><b>Do:</b> ${esc(doText)}</div></div>`;
  }).join('');
  const by = R.errorsBy(D);
  const two = (title, n, words, people) => `<section class="card"><div class="card-head"><h2>${esc(title)}</h2></div><div class="pair"><div><div class="big36 red-text">${esc(R.fmt(n))}</div><div class="sub">${esc(words)}</div></div>` +
    `<div><div class="big36">${esc(R.fmt(people))}</div><div class="sub">${people === 1 ? 'person' : 'people'}</div></div></div></section>`;
  const empty = (t) => `<section class="card"><div class="card-head"><h2>${esc(t)}</h2></div><div class="state">Nothing yet</div></section>`;
  const iphone = plat !== 'web';
  return header(R.problemsTitle(list), 'Sorted by what hurts people now, not by how often it happened', [['red', 'Left or failed'], ['amber', 'Watch'], ['green', 'Good']]) +
    safe(() => `<section class="card">${!list.length ? '<div class="state">Nothing to fix right now.</div>' : PHONE.matches ? phoneRows : table(['Problem', 'People', 'Times', 'Last seen', 'State'], [], ['l', 'r', 'r', 'l', 'l']).replace('<tbody></tbody>', `<tbody>${rows}</tbody>`)}</section>`, 'Problems') +
    (iphone ? '<div class="row">' +
      safe(() => (by.os ? two(by.os.title, by.os.n, 'errors', by.os.people) : empty('Errors by iOS')), 'Errors by iOS') +
      safe(() => (by.device ? two(by.device.title, by.device.n, 'errors on ' + by.device.name, by.device.people) : empty('Errors by phone')), 'Errors by phone') +
      safe(() => `<section class="card"><div class="card-head"><h2>Cost of the AI</h2></div><div class="big36">${esc(R.usd2(D.kpis && D.kpis.ai_cost_usd))}</div><div class="sub">${esc(R.period(D))}</div></section>`, 'Cost of the AI') +
      '</div>' : '') +
    moreRow('problems', 'Every error, one by one, By country, connection and hour, Server speed and cost, Files too large and other limits');
};

if (store.get('an.owner.pw', '')) load(); else gate();
