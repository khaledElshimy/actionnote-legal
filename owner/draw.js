// NotoMix owner page: loading, the gate, the side menu, the header and every page.
// Plain JavaScript, no build step. Every number and sentence comes from the server's answer;
// the only fixed numbers are the goals in rules.js. Every value from the server goes through esc().
'use strict';
const FN = 'https://vsqlyitcuawszzxyeueg.supabase.co/functions/v1/owner-dashboard';
const R = window.OwnerRules;
const { esc, num, fmt, pc, arr } = R;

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
  D = R.fill(await r.json());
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
  const all = e.target.closest('[data-showall]');
  if (all) { document.querySelectorAll(`[data-extra="${all.dataset.showall}"]`).forEach((r) => { r.hidden = false; }); all.remove(); }
  const pr = e.target.closest('[data-todo]');
  if (pr) { const open = pr.getAttribute('aria-expanded') !== 'true'; pr.setAttribute('aria-expanded', String(open)); $(pr.getAttribute('aria-controls')).hidden = !open; }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const u = $('updated');
  if (u && u.getAttribute('aria-expanded') === 'true') { u.setAttribute('aria-expanded', 'false'); $('tools').hidden = true; u.focus(); }
});
function pageId() {
  const h = location.hash.slice(1).split('?')[0];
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
  let problems = 0;
  try { problems = R.problemList(D).filter((p) => p.state === 'red').length; } catch (e) { console.error('problems', e); }
  side(id, problems);
  const main = $('page');
  main.removeAttribute('data-ready');
  // A page that cannot be drawn at all still says so, and the menu still works.
  main.innerHTML = safe(() => (DRAW[id] || DRAW.overview)(), 'This page');
  main.querySelectorAll('[data-open-more]').forEach((i) => { const b = main.querySelector(`[data-more="${i.dataset.openMore}"]`); if (b) more(b, true); });
  const wait = main.querySelector('[data-person-load]');
  if (wait) loadPerson(wait.dataset.personLoad).finally(() => main.setAttribute('data-ready', ''));
  else main.setAttribute('data-ready', '');
}

// Funnel rows: the coloured part is who got this far; red, after a 2 pixel gap, is who left since the step before.
// opts.scale draws the bars on another funnel's scale; the percent stays of this funnel's first step.
function funnel(steps, colour, opts = {}) {
  const first = num(steps[0] && steps[0].n), scale = num(opts.scale) || first;
  return steps.map((s, i) => {
    const n = num(s.n), prev = i ? num(steps[i - 1].n) : n;
    const w = scale ? Math.min(100, (100 * n) / scale) : 0, share = first ? (100 * n) / first : 0;
    const left = i && prev > n && !opts.noRed && opts.noRedOn !== s.key ? prev - n : 0;
    const lw = scale ? Math.min(100 - w, (100 * left) / scale) : 0;
    const red = left ? `<span class="left" style="left:calc(${w.toFixed(1)}% + 2px);width:calc(${lw.toFixed(1)}% - 2px)" title="Left before this step: ${left}" data-left="${left}">${esc(left + ' left')}</span>` : '';
    return `<div class="bar-row" title="${esc(s.label)}: ${n}"><span class="bar-label">${esc(s.label)}</span>` +
      `<span class="bar"><span class="track"></span><span class="got" style="width:${w.toFixed(1)}%;background:var(--${colour});${left ? '' : 'border-radius:0 4px 4px 0'}"></span>${red}</span>` +
      `<span class="bar-n">${fmt(n)}</span><span class="bar-pct">${first ? Math.round(share) + '%' : ''}</span></div>`;
  }).join('');
}
// Bars that are not a funnel: each bar is its row's share of the largest row, or of opts.total.
function bars(rows, opts = {}) {
  const max = num(opts.total) || Math.max(1, ...rows.map((r) => num(r.n)));
  return rows.map((r) => {
    const w = Math.min(100, (100 * num(r.n)) / max);
    return `<div class="bar-row" title="${esc(r.label)}: ${num(r.n)}"><span class="bar-label">${esc(r.label)}</span>` +
      `<span class="bar"><span class="track"></span><span class="got" style="width:${w.toFixed(1)}%;background:var(--${r.colour || opts.colour});border-radius:0 4px 4px 0"></span></span>` +
      `<span class="bar-n">${fmt(r.n)}</span>${opts.pct ? `<span class="bar-pct">${Math.round(w)}%</span>` : ''}${r.note != null ? `<span class="bar-note">${esc(r.note)}</span>` : ''}</div>`;
  }).join('');
}
const head = (title, sub) => `<div class="card-head"><h2>${esc(title)}</h2>${sub ? `<div class="card-sub">${esc(sub)}</div>` : ''}</div>`;
const NONE = '<div class="state">Nothing yet</div>';
// "N left" shows only where it fits, with at least 5 pixels free on each side (the design's Growth funnel leaves about 7).
function fitLeftLabels() {
  document.querySelectorAll('.bar .left').forEach((el) => {
    el.innerHTML = `<span>${esc(el.dataset.left + ' left')}</span>`;
    if (el.firstChild.offsetWidth + 10 > el.clientWidth) el.textContent = '';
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

// ---------- Everything we record (records.js), just above More numbers on every page.
// A card the design does not have: it shows only when the server sends "records",
// so the design's pages and their check stay as they are.
const REC_SHOW = 8;
const recChip = (st) => chip(st.colour, st.word, st.colour === 'green' ? 'ok' : st.colour === 'red' ? 'warn' : 'watch');
const recAgo = (t) => (t ? R.ago(t, R.now(D)) : 'never');
function recTable(id, headRow, rows) {
  const thead = headRow.some(([h]) => h) ? `<thead><tr>${headRow.map(([h, a]) => `<th class="${a}">${esc(h)}</th>`).join('')}</tr></thead>` : '';
  return `<div class="tbl-wrap"><table class="tbl rec-tbl">${thead}<tbody>` +
    rows.map((cells, i) => `<tr${i >= REC_SHOW ? ` data-extra="${id}" hidden` : ''}>${cells.map(([c, a]) => `<td class="${a}">${c}</td>`).join('')}</tr>`).join('') +
    '</tbody></table></div>' + (rows.length > REC_SHOW ? `<button type="button" class="link-btn" data-showall="${id}">Show all ${rows.length}</button>` : '');
}
const cap1 = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
const recTop = (list) => list.map(([w, n]) => `${w} ${R.fmt(n)}`).join(', ');
function recordsCard(page) {
  const c = window.OwnerRecords.forPage(D, page, plat);
  if (!c.live) return '';
  const id = 'rec-' + page;
  const hl = c.highlights.length
    ? `<div class="rec-hl">${c.highlights.slice(0, 6).map((r) => `<span class="rec-one">${recChip(r.state)}<span>${esc(r.label)}</span></span>`).join('')}</div>`
    : `<div class="state rec-calm">${c.compare ? 'Nothing rose, dropped, started or stopped.' : 'Choose 24 hours, 7 days or 30 days to compare with the time before.'}</div>`;
  const headRow = [['Record', 'l'], ['People', 'r'], ['Times', 'r']].concat(c.compare ? [['Before', 'r rec-opt']] : []).concat([['Last', 'l rec-opt'], ['', 'l']]);
  const rows = c.rows.map((r) => {
    const sub = [r.errs.length ? 'Errors: ' + recTop(r.errs) : '', r.det.length ? 'Most: ' + recTop(r.det) : '', r.unplaced ? 'Not placed yet' : ''].filter(Boolean).join('. ');
    return [[esc(r.label) + (sub ? `<div class="rec-sub">${esc(sub)}</div>` : ''), 'l'], [esc(R.fmt(r.p)), 'r'], [esc(R.fmt(r.n)), 'r']]
      .concat(c.compare ? [[r.pn == null ? '' : esc(R.fmt(r.pn)), 'r rec-opt']] : [])
      .concat([[esc(recAgo(r.last)), 'l rec-opt'], [r.state ? recChip(r.state) : '', 'l']]);
  });
  return `<section class="card rec" id="${id}">${head('Everything we record here', c.sub)}${hl}` +
    (rows.length ? recTable(id, headRow, rows) : '') +
    (c.unseen.length ? `<div class="note">Not recorded yet: ${esc(c.unseen.join(', '))}</div>` : '') + '</section>';
}
// The server's functions that belong to this page (all of them on Problems).
function serverCard(page) {
  const list = window.OwnerRecords.server(D).filter((s) => page === 'problems' || s.page === page);
  if (!list.length) return '';
  const compare = D.records.prev_since != null, id = 'srv-' + page;
  const headRow = [['Server', 'l'], ['Calls', 'r'], ['Failed', 'r']].concat(compare ? [['Before', 'r rec-opt']] : []).concat([['Usual time', 'r rec-opt'], ['Last failure', 'l rec-opt'], ['', 'l']]);
  const rows = list.map((s) => [[esc(s.label) + (s.why.length ? `<div class="rec-sub">${esc('Why: ' + recTop(s.why))}</div>` : ''), 'l'], [esc(R.fmt(s.n)), 'r'], [esc(R.fmt(s.bad)), 'r']]
    .concat(compare ? [[esc(R.fmt(s.pbad) + ' of ' + R.fmt(s.pn)), 'r rec-opt']] : [])
    .concat([[s.p50 == null ? '' : esc((R.num(s.p50) / 1000).toFixed(1) + ' s'), 'r rec-opt'], [esc(s.lastBad ? recAgo(s.lastBad) : 'never'), 'l rec-opt'], [s.state ? recChip(s.state) : '', 'l']]));
  return `<section class="card rec" id="${id}">${head(page === 'problems' ? 'Every server call' : 'Server calls for this page', cap1(R.period(D)) + (compare ? '. Before: failed of calls in the same length of time before' : ''))}${recTable(id, headRow, rows)}</section>`;
}
// The other logs: the server's own jobs, meeting jobs, Paddle, emails, feedback. Counts only.
function logsCard(title, rows, sub) {
  if (!rows.length) return '';
  return `<section class="card rec">${head(title, sub || cap1(R.period(D)))}${recTable('log-' + title.replace(/\W+/g, ''), [['', 'l'], ['', 'r']], rows)}</section>`;
}
function recordsBlock(page) {
  if (!D || !D.records || !window.OwnerRecords) return '';
  const rec = D.records, X = window.OwnerRecords;
  const pairs = (list) => R.arr(list).map(([w, n]) => [[esc(w), 'l'], [esc(R.fmt(n)), 'r']]);
  if (page === 'overview') {
    const o = X.overview(D, plat);
    const name = (id) => (PAGES.find((p) => p.id === id) || PAGES[0]).name;
    const body = o.rows.length
      ? recTable('rec-overview', [['Record', 'l'], ['Page', 'l'], ['Times', 'r rec-opt'], ['', 'l']], o.rows.map((r) => [[esc(r.label), 'l'], [`<a href="#${r.page}">${esc(name(r.page))}</a>`, 'l'], [esc(R.fmt(r.n)), 'r rec-opt'], [recChip(r.state), 'l']]))
      : `<div class="state">${o.compare ? 'Nothing rose, dropped, started or stopped.' : 'Choose 24 hours, 7 days or 30 days to compare with the time before.'}</div>`;
    return safe(() => `<section class="card rec">${head('What changed in what we record', o.more ? `Worst first. ${o.more} more on their pages.` : 'Worst first, from every page')}${body}</section>`, 'What changed in what we record');
  }
  let out = '';
  if (page !== 'people') out += safe(() => recordsCard(page), 'Everything we record here');
  if (page !== 'people' && page !== 'first-note') out += safe(() => serverCard(page), 'Server calls');
  if (page === 'problems') {
    out += safe(() => logsCard('The server\'s own jobs', R.arr(rec.jobs).map((j) => [[esc(j.job) + (j.bad ? `<div class="rec-sub">${esc('Last failed ' + recAgo(j.last_bad) + (j.error ? ': ' + j.error : ''))}</div>` : ''), 'l'],
      [esc(R.fmt(j.ok) + ' ran' + (j.bad ? ', ' + R.fmt(j.bad) + ' failed' : '')), 'r']]), 'Kept 30 days. ' + cap1(R.period(D))), 'Jobs');
    out += safe(() => logsCard('Meeting jobs', pairs(rec.meeting_jobs)), 'Meeting jobs');
  }
  if (page === 'money') out += safe(() => logsCard('Paddle messages', pairs(rec.paddle)), 'Paddle');
  if (page === 'growth') out += safe(() => logsCard('Emails sent', pairs(rec.emails)), 'Emails');
  if (page === 'people') {
    const f = rec.feedback || {};
    out += safe(() => logsCard('What people sent us', [[['Answers in the app', 'l'], [esc(R.fmt(f.app)), 'r']], [['Messages on the website', 'l'], [esc(R.fmt(f.site)), 'r']]],
      cap1(R.period(D)) + '. Last one ' + recAgo(f.last)), 'Feedback');
  }
  return out;
}

// More numbers: one row at the bottom of each page. It opens in place and remembers its state on this device.
function moreRow(page, words) {
  const open = store.get('an.owner.more.' + page, '') === '1';
  return recordsBlock(page) + `<div class="more"><button type="button" class="more-btn" data-more="${page}" aria-expanded="false" aria-controls="more-${page}"><span class="more-name">More numbers</span>` +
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
MORE.later = () => NONE;
// Each page's More numbers are in more.js.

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

// ---------- First note (OD02FirstNote)
DRAW['first-note'] = () => {
  const n = R.firstNote(D, plat);
  const legend = [['blue', 'People'], ['red', 'Left or failed'], ['amber', 'Watch'], ['green', 'Good']];
  const words = 'Website onboarding, First note on the web, Notes by day, Where notes stop, How notes come in, What features did, Most opened screens';
  // With Web chosen, the cards that count the iPhone only hide and the web's own first note shows.
  if (plat === 'web') {
    return header(n.title, n.subtitle, [['teal', 'Web'], ['red', 'Left or failed']]) +
      safe(() => `<section class="card bars38" style="--lw:230px">${head('Where new people stop on the web', 'Teal got this far. Red left before this step.' + (D.window === 'since2' ? ' Counted from 24 December.' : ''))}` +
        `${n.webSteps.length && n.webSteps[0].n ? funnel(n.webSteps, 'teal') : NONE}</section>`, 'Where new people stop on the web') +
      '<div class="note">The other First note cards count the iPhone only. Choose All or iPhone to see them.</div>' +
      moreRow('first-note', words);
  }
  const stat = (big, colour, words, cls) => `<div><div class="${cls} t-${colour}">${esc(big)}</div><div class="sub${cls === 'big' ? ' gap6' : ''}">${esc(words)}</div></div>`;
  const timing = () => {
    const t = n.timing, m = n.mic;
    return `<section class="card">${head('How long a note takes', 'From sending to organized')}` +
      (t ? `<div class="pair">${stat(t.p50, t.c50, 'Half are ready by now', 'big')}${t.p95 ? stat(t.p95, t.c95, '1 in 20 waits this long', 'big') : ''}</div>` : NONE) +
      `<div class="rule"></div>${head('Asked for the microphone')}` +
      (m ? `<div class="pair">${stat(fmt(m.yes), 'green', 'said yes', 'big36')}${stat(fmt(m.no), m.no ? 'amber' : 'muted', 'said no', 'big36')}</div>` : NONE) + '</section>';
  };
  const f = n.failures, r = n.recordings;
  return header(n.title, n.subtitle, legend) +
    '<div class="row">' +
    safe(() => `<section class="card bars38" style="flex:1.4;--lw:190px">${head('Where new people stop', 'Blue got this far. Red left before this step.')}${n.funnel.length ? funnel(n.funnel, 'blue') : NONE}</section>`, 'Where new people stop') +
    safe(timing, 'How long a note takes') + '</div><div class="row">' +
    safe(() => `<section class="card bars38" style="--lw:210px">${head(f.title, f.sub)}${f.rows.length ? bars(f.rows, { colour: 'red' }) : NONE}</section>`, 'Why notes failed') +
    safe(() => `<section class="card bars38" style="--lw:200px">${head('Stopped before sending', 'Notes that never got to the server')}${n.stopped.length ? bars(n.stopped, { colour: 'amber' }) : NONE}</section>`, 'Stopped before sending') +
    '</div>' +
    safe(() => `<section class="card bars38" style="--lw:220px">${head(r.title, 'Red is lost, amber was cut short, green was saved, grey was their choice. One recording can be in more than one row.')}` +
      `${r.rows.length ? bars(r.rows, { total: r.n, pct: true }) : NONE}</section>`, 'Recordings') +
    moreRow('first-note', words);
};

// ---------- Money (OD03Money)
DRAW.money = () => {
  const m = R.money(D, plat);
  const legend = [['blue', 'iPhone'], ['teal', 'Web'], ['red', 'Left or failed'], ['amber', 'Watch'], ['green', 'Good']]
    .filter(([c]) => !(plat === 'web' && c === 'blue') && !(plat === 'iphone' && c === 'teal'));
  const both = plat === 'all' && m.iphone.length;
  const iphone = () => `<section class="card bars38" style="--lw:170px">${head('iPhone', 'Blue got this far. Red stopped.')}` +
    `${m.iphone.length ? funnel(m.iphone, 'blue', { noRedOn: m.noRedOnPaid ? 'paid' : null }) : NONE}</section>`;
  const web = () => `<section class="card bars38" style="--lw:170px">${head('Web', both ? 'Teal got this far. Same scale as the iPhone.' : 'Teal got this far.')}` +
    `${m.web.length ? funnel(m.web, 'teal', { noRed: true, scale: both ? m.iphone[0].n : 0 }) : NONE}` +
    (m.webLine ? `<div class="warn-line">${svg(ICON.warn, 18)}<span>${esc(m.webLine)}${m.webReason ? ' ' + esc(m.webReason) : ''}</span></div>` : '') + '</section>';
  const doors = () => `<section class="card">${head('Which door people came through', m.doorsSub)}` +
    (m.doors.length ? table(['Door', 'People', 'Free days'], m.doors.map((d) => [esc(d.name), fmt(d.saw), fmt(d.trials)])) : NONE) + '</section>';
  // Every trial: a tap on the plan opens everything the old page's line said.
  const SHOW = 6;
  const trials = () => {
    const rows = m.trials.map((j, i) => {
      const [colour, words, icon] = R.journeyState(j), id = 'trial-' + i, extra = i >= SHOW ? ' data-extra="trials" hidden' : '';
      const ends = !j.trial ? 'No free days' : j.ends_at && new Date(j.ends_at).getTime() > m.now && !j.ended_at ? R.day(j.ends_at) : 'Ended';
      return `<tr${extra}><td class="l"><button type="button" class="prob" data-todo aria-expanded="false" aria-controls="${id}">${esc(R.planName(j))}</button></td><td class="l">${esc(ends)}</td><td class="l">${chip(colour, words, icon)}</td></tr>` +
        `<tr class="do" id="${id}" hidden><td colspan="3">${R.journeyDetails(j, m.now).map(([k, v]) => `<div><b>${esc(k)}:</b> ${esc(v)}</div>`).join('')}${j.person ? `<div><a href="#people?p=${esc(j.person)}">Everything they did</a></div>` : ''}</td></tr>`;
    }).join('');
    const warn = m.unconfirmed.length ? `<div class="warn-line">${svg(ICON.warn, 18)}<span>${esc(`Apple has not confirmed ${m.unconfirmed.length === 1 ? '1 trial' : m.unconfirmed.length + ' trials'} that started over an hour ago: ${m.unconfirmed.map((j) => j.person || j.account).join(', ')}.`)}</span></div>` : '';
    return `<section class="card">${head('Every trial', 'Newest first')}${warn}` +
      (m.trials.length ? table(['Plan', 'Ends', 'What happened'], [], ['l', 'l', 'l']).replace('<tbody></tbody>', `<tbody>${rows}</tbody>`) +
        (m.trials.length > SHOW ? `<button type="button" class="link-btn" data-showall="trials">Show all ${m.trials.length}</button>` : '') : '<div class="state">No trial or purchase yet.</div>') + '</section>';
  };
  const stops = () => `<section class="card bars38 notes" style="--lw:230px">${head('Why buying stopped on the iPhone')}${m.stops.length ? bars(m.stops) : NONE}</section>`;
  return header(m.title, m.subtitle, legend) +
    '<div class="row">' + (plat !== 'web' ? safe(iphone, 'iPhone') : '') + (plat !== 'iphone' ? safe(web, 'Web') : '') + '</div>' +
    '<div class="row">' + safe(doors, 'Which door people came through') + safe(trials, 'Every trial') + '</div>' +
    (plat !== 'web' ? safe(stops, 'Why buying stopped on the iPhone') : '') +
    moreRow('money', 'Revenue by day, Plans, Paywall pages, Who buys, Why they stopped, What Apple reports, What they told the web onboarding');
};

// ---------- People (OD05People)
// The list is drawn on its own when the filter, the search or Show more changes, so typing keeps its place.
let peopleFilter = 'everyone', peopleQuery = '', peopleShown = 10, personId = null;
const PERSON_CACHE = {};
const PICON = { open: PAGES[0].icon, mic: PAGES[1].icon, ok: ICON.ok, no: ICON.no, pay: PAGES[2].icon, person: PAGES[4].icon, back: PAGES[5].icon,
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21a2 2 0 0 0 4 0', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z' };
function peopleRows() {
  const P = R.people3(D, peopleFilter), q = peopleQuery.trim().toUpperCase();
  return { P, rows: q ? P.all.filter((r) => r.id.startsWith(q)) : P.rows };
}
function peopleListHTML() {
  const { P, rows } = peopleRows(), q = peopleQuery.trim();
  const list = rows.slice(0, peopleShown).map((r) => `<button type="button" class="prow3" data-person="${esc(r.id)}" aria-pressed="${r.id === personId}">` +
    `<span class="pav ${r.colour}">${svg(PICON.person, 21)}</span><span class="ptext"><span class="pt">${esc(r.title)}</span><span class="ps">${esc(r.sub)}</span></span>` +
    `<span class="pright"><span class="pn">${esc(r.count)}</span><span class="pw">${esc(r.when)}</span></span></button>`).join('');
  const none = q ? `<div class="state">Nobody here has a code that starts with ${esc(q.toUpperCase())}. Press Enter to look them up anyway.</div>` : NONE;
  return `<div class="card-head"><h2>${esc(q ? 'Codes starting ' + q.toUpperCase() : P.name)}</h2><div class="card-sub">${esc(q ? R.people(rows.length) : P.sub)}</div></div>` +
    (rows.length ? `<div class="plist">${list}</div>` + (rows.length > peopleShown ? `<button type="button" class="link-btn" data-more-people>Show more, ${esc(R.fmt(rows.length - peopleShown))} left</button>` : '') : none);
}
function personHTML(id, A, row) {
  if (!A) return `<div class="card-head"><h2>${esc(id)}</h2><div class="card-sub">Loading…</div></div>`;
  if (A.error) return `<div class="card-head"><h2>${esc(id)}</h2><div class="card-sub">${esc(A.error)}</div></div>`;
  const steps = R.personSteps(A), SHOW = 12;
  let lastDay = '';
  const body = steps.map((s, i) => {
    const day = s.day && s.day !== lastDay ? `<li class="step-day"${i >= SHOW ? ' data-extra="steps" hidden' : ''}>${esc(s.day)}</li>` : '';
    lastDay = s.day || lastDay;
    const line = steps.length < 2 ? '' : `<span class="sline${i === 0 ? ' sl-top' : ''}${i === steps.length - 1 ? ' sl-end' : ''}"></span>`;
    return day + `<li class="step"${i >= SHOW ? ' data-extra="steps" hidden' : ''}>${line}<span class="st">${esc(s.time)}</span><span class="sdot ${s.kind}">${svg(PICON[s.icon] || ICON.watch, 18)}</span><span class="sx">${esc(s.text)}</span></li>`;
  }).join('');
  return `<div class="card-head"><h2>${esc(id)}</h2><div class="card-sub">${esc(R.personLine(A, row))}</div></div>` +
    (steps.length ? `<ol class="steps">${body}</ol>` + (steps.length > SHOW ? `<button type="button" class="link-btn" data-showall="steps">Show all ${steps.length}</button>` : '') : '<div class="state">No moment to show yet.</div>');
}
// The old page's full list, one line per event, kept so nothing is lost.
function everyEvent(E) {
  let last = '', h = '';
  for (const x of E) {
    const t = new Date(x.ts), d = t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Dubai' });
    if (d !== last) { h += `<div class="dayh">${esc(d)}</div>`; last = d; }
    const bad = !!x.error || /fail|error|denied|refused/.test(x.event + ' ' + (x.detail || ''));
    h += `<div class="ev${bad ? ' bad' : ''}"><span>${esc(R.time(x.ts))}</span><span class="w">${x.channel === 'web' ? 'WEB' : 'IPHONE'}</span><span class="x">${esc(String(x.event).replace(/_/g, ' ') + (x.detail ? ', ' + String(x.detail).replace(/[._]/g, ' ') : '') + (x.error ? ', ' + R.errName(x.error) : ''))}</span></div>`;
  }
  return `<div class="evlist">${h}</div>`;
}
async function loadPerson(id) {
  personId = id;
  const box = $('person');
  const row = R.people3(D, 'everyone').all.find((r) => r.id === id);
  const show = (A) => {
    if (!$('person') || personId !== id) return;
    $('person').innerHTML = personHTML(id, A, row);
    const mb = $('more-people');
    if (mb && !mb.hidden) mb.innerHTML = safe(MORE.people, 'More numbers');
  };
  const c = PERSON_CACHE[id];
  if (c && Date.now() - c.at < 60000) return show(c.A);
  if (box) show(null);
  let A;
  try {
    const r = await fetch(FN + '?person=' + encodeURIComponent(id) + '&limit=1000', { headers: { Authorization: 'Basic ' + btoa('owner:' + store.get('an.owner.pw', '')) }, cache: 'no-store' });
    A = r.ok ? await r.json() : { error: r.status === 400 ? 'That is not a person code.' : 'The server said ' + r.status + '.' };
  } catch (e) { A = { error: 'Could not reach the server.' }; }
  if (!A.error) PERSON_CACHE[id] = { A, at: Date.now() };
  show(A);
}
DRAW.people = () => {
  const P = R.people3(D, peopleFilter);
  const want = (location.hash.split('?p=')[1] || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (want) personId = want;
  if (!personId || (!want && !P.all.some((r) => r.id === personId))) personId = (P.rows[0] || P.all[0] || {}).id || null;
  const legend = [['red', 'Problem or lost'], ['amber', 'Watch'], ['green', 'Good'], ['grey', 'Left quietly']];
  const tools = `<div class="filters ptools">${seg(R.PEOPLE_FILTERS, peopleFilter, 'pf', 'Which people')}` +
    `<input id="find" class="find" type="search" aria-label="Find a person by code" placeholder="Find a person by code" autocomplete="off" spellcheck="false" value="${esc(peopleQuery)}" maxlength="40"></div>`;
  const head = PHONE.matches
    ? `<header><h1 class="title">${esc(P.title)}</h1><div class="subtitle">${esc(P.subtitle)}</div>${tools}</header>`
    : `<header><div class="title-row"><h1 class="title">${esc(P.title)}</h1>${P.sample ? '<span class="tag">Sample people</span>' : ''}<span class="grow"></span>` +
      `<div class="legend">${legend.map(([c, w]) => `<span><i style="background:var(--${c})"></i>${esc(w)}</span>`).join('')}</div></div><div class="subtitle psub">${esc(P.subtitle)}</div>${tools}</header>`;
  return head +
    '<div class="row">' + safe(() => `<section class="card plistcard" id="plist" style="flex:593 1 593px">${peopleListHTML()}</section>`, 'People') +
    `<section class="card" id="person" style="flex:523 1 523px" aria-live="polite"${personId ? ` data-person-load="${esc(personId)}"` : ''}>${personId ? personHTML(personId, null) : '<div class="card-head"><h2>One person</h2></div>' + NONE}</section></div>` +
    moreRow('people', 'What people told us, Countries, Languages, Devices and iOS versions');
};
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-pf]');
  if (f) { peopleFilter = f.dataset.pf; peopleShown = 10; document.querySelectorAll('[data-pf]').forEach((b) => b.setAttribute('aria-pressed', String(b === f))); $('plist').innerHTML = peopleListHTML(); return; }
  const m = e.target.closest('[data-more-people]');
  if (m) { peopleShown += 10; $('plist').innerHTML = peopleListHTML(); return; }
  const p = e.target.closest('[data-person]');
  if (p) { document.querySelectorAll('[data-person]').forEach((b) => b.setAttribute('aria-pressed', String(b === p))); loadPerson(p.dataset.person); if (PHONE.matches || innerWidth < 900) $('person').scrollIntoView({ block: 'start' }); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'find') { peopleQuery = e.target.value; peopleShown = 10; $('plist').innerHTML = peopleListHTML(); } });
document.addEventListener('keydown', (e) => {
  if (e.target.id !== 'find' || e.key !== 'Enter') return;
  e.preventDefault();
  const v = e.target.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (v.length >= 6) loadPerson(v);
});

// ---------- Coming back (OD06ComingBack)
DRAW['coming-back'] = () => {
  const c = R.comingBack(D, plat);
  const notLive = '<div class="state">Not live yet. It fills in once the server counts it.</div>';
  const cols = () => {
    const max = Math.max(1, ...c.groups.map((g) => g.share || 0));
    return `<div class="cols">${c.groups.map((g) => `<div class="col" title="${esc(g.label)}: ${g.back} of ${g.people}"><div class="col-pct">${g.share == null ? '' : g.share + '%'}</div>` +
      `<div class="col-bar" style="height:${g.share == null ? 0 : Math.max(2, Math.round((125 * g.share) / max))}px;background:var(--${g.colour})"></div></div>`).join('')}</div>` +
      `<div class="col-labels">${c.groups.map((g) => `<div><div class="col-name">${esc(g.label)}</div><div class="col-sub">${esc(R.fmt(g.back) + ' of ' + R.fmt(g.people))}</div></div>`).join('')}</div>`;
  };
  const back = () => `<section class="card" style="flex:659 1 659px">${head('Back the next day', c.groupsSub)}${!c.live ? notLive : c.groups.some((g) => g.people) ? cols() : NONE}</section>`;
  const reminders = () => `<section class="card" style="flex:457 1 457px">${head('Reminders', 'The main way back')}` +
    (c.reminders ? `<div class="big36 t-${c.reminders.colour === 'grey' ? 'muted' : c.reminders.colour}">${esc(R.fmt(c.reminders.opened))}</div><div class="sub gap6">people, about, ever opened one</div>` : notLive) +
    (plat === 'all' ? `<div class="rule tight"></div>${head('Web')}${c.web ? `<div class="line16">${esc(`${R.fmt(c.web.back)} of ${R.fmt(c.web.people)} ${c.web.people === 1 ? 'person' : 'people'} came back the next day.`)}</div>` : notLive}` : '') + '</section>';
  const pchip = (x) => `<span class="chip ${x.colour} nochip-ic">${esc(x.text)}</span>`;
  const weeks = () => `<section class="card" style="flex:604 1 604px">${head('Week by week', 'People by the week they first opened the app')}` +
    (c.weeks.length ? table(['Week of', 'New people', 'Back next day', 'Second note in a week'], c.weeks.map((w) => [esc(w.week), esc(R.fmt(w.people)), pchip(w.back), pchip(w.second)])) +
      (c.weekNote ? `<div class="week-note">${esc(c.weekNote)}</div>` : '') : NONE) + '</section>';
  const exits = () => `<section class="card bars38" style="flex:512 1 512px;--lw:120px">${head('Last screen before they left', c.exitSub)}${c.exits.length ? bars(c.exits, { colour: 'red' }) : NONE}` +
    (c.exitNote ? `<div class="note15">${esc(c.exitNote)}</div>` : '') + '</section>';
  return header(c.title, c.subtitle, c.legend) +
    '<div class="row">' + safe(back, 'Back the next day') + (plat !== 'web' ? safe(reminders, 'Reminders') : '') + '</div>' +
    '<div class="row">' + (plat !== 'web' ? safe(weeks, 'Week by week') : '') + safe(exits, 'Last screen before they left') + '</div>' +
    (plat === 'web' ? '<div class="note">Week by week and Reminders count the iPhone only. Choose All or iPhone to see them.</div>' : '') +
    moreRow('coming-back', 'Every week, Back after a week and a month, Visits and days active, When they use it, Features in use, The first screens');
};

// ---------- Growth (OD07Growth)
DRAW.growth = () => {
  const g = R.growth(D, plat);
  const legend = [['blue', 'People'], ['teal', 'Web'], ['red', 'Left or failed'], ['amber', 'Watch']]
    .filter(([c]) => !(plat === 'web' && c === 'blue') && !(plat === 'iphone' && c === 'teal'));
  const stat = (big, colour, words) => `<div><div class="big36 t-${colour}">${esc(big)}</div><div class="sub gap6">${esc(words)}</div></div>`;
  const ads = () => `<section class="card">${head('Apple Ads', g.ads.sub)}` +
    (g.ads.any ? `<div class="pair">${stat(R.fmt(g.ads.installs), 'blue', g.ads.installs === 1 ? 'install' : 'installs')}${g.ads.each ? stat(g.ads.each, 'blue', 'for each one') : ''}${stat(g.ads.spend, 'blue', 'spent')}</div>` : '<div class="state">No ads ran in this period.</div>') + '</section>';
  const e = g.emails;
  const emails = () => `<section class="card">${head('Emails', e ? `${R.fmt(e.sent)} sent${plat !== 'all' ? ', iPhone and web together' : ''}` : '')}` +
    (e ? `<div class="pair">${stat(R.fmt(e.clicked), e.clickColour, e.clicked === 1 ? 'click' : 'clicks')}${stat(R.fmt(e.out), e.outColour, 'unsubscribed')}${stat(R.fmt(e.bought), e.boughtColour, 'bought')}</div>` : NONE) + '</section>';
  const visitors = () => `<section class="card bars38" style="flex:624 1 624px;--lw:180px">${head('Website visitors', g.visitorsSub)}${g.visitors.length && g.visitors[0].n ? funnel(g.visitors, 'teal') : NONE}</section>`;
  const sources = () => `<section class="card" style="flex:492 1 492px">${head('Where web visitors come from')}` +
    (g.sourcesEarly ? `<div class="early"><span class="early-ic">${svg(ICON.watch, 24)}</span><div><div class="early-t">Too early to say</div><div class="sub">${esc(g.sourcesSince)}</div></div></div>`
      : `<div class="bars38" style="--lw:190px">${g.sources.length ? bars(g.sources, { colour: 'teal' }) : NONE}</div>`) + '</section>';
  return header(g.title, g.subtitle, legend) +
    '<div class="row">' + (plat !== 'web' ? safe(ads, 'Apple Ads') : '') + safe(emails, 'Emails') + '</div>' +
    (plat !== 'iphone' ? '<div class="row">' + safe(visitors, 'Website visitors') + safe(sources, 'Where web visitors come from') + '</div>' : '') +
    moreRow('growth', 'New people per day, Downloads by country, Ratings and reviews, Search terms to block or add, Every email campaign');
};

if (store.get('an.owner.pw', '')) load(); else gate();
