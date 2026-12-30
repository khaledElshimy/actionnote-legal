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
const CHIP = { red: ['warn', 'Not fixed'], amber: ['watch', 'Watch'], green: ['ok', 'Looks fixed'] };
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
    '<span class="grow"></span><div class="side-tools"><a href="#" id="reload">Refresh</a><a href="#" id="out">Sign out</a><a href="previous/">Previous page</a><a href="classic/">Classic</a></div>' +
    `<div class="updated">${esc(updated)}</div>`;
}

// ---------- the header of every page
function header(title, subtitle, legend) {
  const seg = (list, cur, key) => `<div class="seg" role="group">${list.map(([v, w]) => `<button type="button" data-${key}="${v}" aria-pressed="${v === cur}">${esc(w)}</button>`).join('')}</div>`;
  return `<header><h1 class="title">${esc(title)}</h1><div class="head-row"><div class="subtitle">${esc(subtitle)}</div>` +
    `<div class="legend">${legend.map(([c, w]) => `<span><i style="background:var(--${c})"></i>${esc(w)}</span>`).join('')}</div></div>` +
    `<div class="filters">${seg(PERIODS, win, 'w')}${seg(PLATFORMS, plat, 'p')}</div></header>`;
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
// "N left" shows only where it fits.
function fitLeftLabels() {
  document.querySelectorAll('.bar .left').forEach((el) => {
    el.textContent = el.dataset.left + ' left';
    if (el.scrollWidth > el.clientWidth) el.textContent = '';
  });
}
new MutationObserver(() => fitLeftLabels()).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-ready'] });
window.addEventListener('resize', fitLeftLabels);

DRAW.overview = () => {
  const o = R.overview(D, plat);
  const first = R.doFirst(D).slice(0, 3);
  const cards = first.length
    ? first.map((r, i) => `<a class="first" href="#${esc(r.link)}"><div class="first-top"><span class="rank ${r.sev}">${i + 1}</span>${chip(r.sev)}</div>` +
        `<div class="first-title">${esc(r.title)}</div><div class="first-why">${esc(r.why)}</div><div class="first-link">${esc(r.linkText)}</div></a>`).join('')
    : '<div class="card"><div class="state">Nothing to fix right now.</div></div>';
  return header(o.title, o.subtitle, [['blue', 'People'], ['red', 'Left or failed'], ['amber', 'Watch'], ['green', 'Good']]) +
    `<div><div class="card-head"><h2>Do these first</h2></div><div class="row">${cards}</div></div>` +
    '<div class="row">' + safe(() => `<section class="card" style="flex:1.55"><div class="card-head"><h2>Where new people stop</h2><div class="card-sub">Blue got this far. Red left before this step.</div></div>${o.funnel.length ? funnel(o.funnel, 'blue') : '<div class="state">Nothing yet</div>'}</section>`, 'Where new people stop') + '</div>';
};

if (store.get('an.owner.pw', '')) load(); else gate();
