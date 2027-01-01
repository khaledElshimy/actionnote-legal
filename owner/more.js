// NotoMix owner page: More numbers, the old page's cards in the new look (stage 4).
// Each card reads the same fields as its old card, so the numbers are the same. data-old names the
// old card or cards it replaces. Every value from the server goes through esc().
'use strict';

// ---------- names, from the old page
const MN = {
  COUNTRY: { CN: 'China', RU: 'Russia', TR: 'Turkey', PK: 'Pakistan', MA: 'Morocco', DZ: 'Algeria', IQ: 'Iraq', OM: 'Oman', BH: 'Bahrain', LB: 'Lebanon', TN: 'Tunisia', SD: 'Sudan', ES: 'Spain', IT: 'Italy', NL: 'Netherlands', CA: 'Canada', MX: 'Mexico', CO: 'Colombia', BR: 'Brazil', AU: 'Australia', ID: 'Indonesia', SG: 'Singapore', JP: 'Japan', IL: 'Israel', PL: 'Poland', VN: 'Vietnam', DK: 'Denmark', CZ: 'Czechia', EG: 'Egypt', SA: 'Saudi Arabia', US: 'United States', AE: 'UAE', KZ: 'Kazakhstan', UZ: 'Uzbekistan', IN: 'India', QA: 'Qatar', KW: 'Kuwait', FR: 'France', GB: 'United Kingdom', DE: 'Germany', JO: 'Jordan', SE: 'Sweden', MY: 'Malaysia', SY: 'Syria', YE: 'Yemen', LY: 'Libya', PS: 'Palestine', NG: 'Nigeria', KE: 'Kenya', PH: 'Philippines', BD: 'Bangladesh' },
  A3: { SAU: 'SA', EGY: 'EG', ARE: 'AE', USA: 'US', KAZ: 'KZ', UZB: 'UZ', QAT: 'QA', KWT: 'KW', FRA: 'FR', IND: 'IN', CZE: 'CZ', GBR: 'GB', DEU: 'DE', JOR: 'JO', BHR: 'BH', OMN: 'OM' },
  LANG: { ar: 'Arabic', en: 'English', fr: 'French', es: 'Spanish', de: 'German', tr: 'Turkish', ru: 'Russian' },
  FEAT: { note_viewed: 'Opened a note', note_milestone: 'Reached a note milestone', insights_card_viewed: 'Viewed an Insights card', brief_opened: 'Opened the brief', daily_noto_opened: 'Opened The Daily Noto', noto_tapped: 'Tapped Noto', promise_kept_shown: 'Kept a promise', task_completed: 'Ticked an action', task_created: 'Added an action', share_extension_used: 'Shared into the app', calm_mode_toggled: 'Calm mode', overdue_option_chosen: 'Handled overdue', note_import_result: 'Imported a note', guidance_step_completed: 'Guidance step' },
  WAY: { voice: 'Voice note', typed: 'Typed note', photo: 'Photo or screenshot', audio_file: 'Audio file', shared_in: 'Shared into the app', meeting_recorded: 'Meeting recorded', meeting_transcribed: 'Meeting transcribed', meeting_organized: 'Meeting minutes', ask: 'Ask', widget: 'Widget', siri: 'Siri', shared_out: 'Shared out', shared_opened: 'Shared note opened' },
  FNAME: { ask: 'Ask', note_ask: 'Ask about a note', explain_back: 'Explain it back', explain_lost: 'Explained another way', make_study: 'Make study', explain_in: 'Explain in another language', flashcards: 'Flashcards', quiz: 'Quiz', calendar_sync: 'Calendar sync', notes_sync: 'Notes sync', notes_search: 'Notes search', linked_calendar: 'Linked calendar' },
  NEV: { note_created: 'Note made', capture_blocked: 'Kept plain, no plan', capture_abandoned: 'Gave up', note_failed: 'Failed', action_timed: 'Time set by hand', today_state: 'Today held', action_done_source: 'Action ticked', reminder_opened: 'Reminder opened' },
  NDET: { voice: 'Voice', typed: 'Typed', photo: 'Photo', upload: 'Audio file', meeting: 'Meeting', lecture: 'Lecture', share: 'Shared', plus: 'Plus', mic: 'Mic button', sidebar: 'Sidebar', notes: 'Notes page', widget: 'Widget', siri: 'Siri', keyboard: 'Keyboard', onboarding: 'Onboarding', today: 'Today', add: 'Add', meeting_page: 'Meetings page', lecture_page: 'Lectures page', share_target: 'Share', other: 'Other', add_sheet: 'Add sheet', add_panel: 'Add panel', recorder: 'Recorder', type: 'Typing', offline: 'Offline', too_short: 'Too short', server: 'Server', limit: 'Limit', timeout: 'Timed out', empty: 'Nothing said or empty', auth: 'Sign in', note: 'From a note', manual: 'By hand', plan_day: 'Plan my day', missed: 'Missed actions sheet', reschedule: 'Reminder snooze', evening: 'Evening line', drag: 'Dragged', manual_only: 'Only hand typed', from_notes: 'From notes', notification: 'Notification', in_app: 'In the app', none: 'None' },
  ECAMP: { pro_thanks: 'Pro: thank you and what is new', came_back_lite: 'Trial ended or cancelled: try Lite', never_30: 'Never subscribed: 30% off' },
  SRC: { direct: 'Typed the address or a bookmark', notomix_site: 'Our own website pages', email: 'Our emails', webmail: 'A webmail link', google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', yahoo: 'Yahoo', yandex: 'Yandex', chatgpt: 'ChatGPT', perplexity: 'Perplexity', claude: 'Claude', gemini: 'Gemini', reddit: 'Reddit', facebook: 'Facebook', instagram: 'Instagram', x: 'X', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok', whatsapp: 'WhatsApp', telegram: 'Telegram', app_store: 'App Store page', producthunt: 'Product Hunt' },
  STEP: { opened: 'Opened NotoMix', signed_in: 'Signed in', started_note: 'Started a note', first_note: 'Got a first note', ticked: 'Ticked an action', paywall: 'Saw the paywall', checkout: 'Opened checkout', trial: 'Started a trial', paid: 'Paid' },
  ONB: { hi: 'Hello', name: 'Name', fills: 'What fills the day', help: 'What to help with', way: 'How they capture', routine: 'Routine', keep: 'What to keep', prayer: 'Prayer times', style: 'Planning style', remind: 'Reminders', voice: 'Try voice', setup: 'Setup ready', day: 'Their day', promises: 'Trial promises', paywall: 'Paywall' },
  PICK: { day: 'Plan my day', work: 'Work', home: 'Home and family', study: 'Study', meetings: 'Meetings', all: 'Everything', skip: 'Skipped the question' },
  ANS: { work: 'Work', business: 'Business', family: 'Family', health: 'Health', sports: 'Sports', personal: 'Personal', home: 'Home', study: 'Study', none: 'None of these', planDay: 'Plan the day', promises: 'Keep promises', ideas: 'Keep ideas', meetings: 'Meetings', forgetPromises: 'Forgets promises', scattered: 'Notes are scattered', dayChanges: 'The day keeps changing', prioritize: 'Hard to prioritize', balanced: 'Balanced', flexible: 'Flexible', structured: 'Structured', prayer: 'Prayer', exercise: 'Exercise', meals: 'Meals', keepOpen: 'Keep prayer times open', off: 'Off', sun: 'Sunday', mon: 'Monday', sat: 'Saturday', askEachTime: 'Ask each time', before10: '10 minutes before' },
  Q: { lifeAreas: 'Life areas', goals: 'What to help with', obstacles: 'What gets in the way', planningStyle: 'Planning style', protectedTime: 'Time to keep', prayer: 'Prayer times', weekStart: 'Week starts on', reminderDefault: 'Reminders' },
  REASON: { too_expensive: 'Too expensive', not_using: 'Did not use it enough', missing_feature: 'Missing something they need', other_app: 'Uses another app', just_trying: 'Was only trying it', not_working: 'Something did not work', other: 'Something else', stopped_themselves: 'Turned renewal off, no reason given', payment_failed: 'Payment failed', price_increase: 'Did not accept a price rise', not_for_sale: 'Plan no longer sold' },
  PLAN: { pro: 'Pro', lite: 'Lite', proplus: 'Pro+' },
  NET: { wifi: 'WiFi', cellular: 'Mobile data', none: 'No connection', offline: 'No connection', unknown: 'Unknown' },
};
const mCountry = (c) => { if (!c || c === '?' || c === '??') return 'Unknown'; const k = MN.A3[c] || c; return MN.COUNTRY[k] || k; };
const mLang = (l) => (!l || l === '??' ? 'Unknown' : MN.LANG[l] || l);
const mAns = (a) => MN.ANS[a] || (/^\d+$/.test(a) ? a + ' min' : a);
const mOnb = (s) => MN.ONB[s] || s;
const mDet = (d) => String(d).split('.').map((x) => MN.NDET[x] || x.replace(/_/g, ' ')).join(', ');
const mPlanName = (p) => { p = String(p || ''); const y = p.includes('annual') || p.includes('year'); return p.includes('lite') ? (y ? 'Lite yearly' : 'Lite monthly') : y ? 'Pro yearly' : p.includes('monthly') ? 'Pro monthly' : p.replace(/^.*\./, ''); };
const mPct = (a, b) => { const p = R.pc(a, b); return p == null ? '' : p + '%'; };
const mUsd = R.usd, mUsd2 = R.usd2;
const mDay = (s) => (s ? new Date(String(s).length === 10 ? s + 'T12:00:00Z' : s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dubai' }) : '');
const mWhen = (t) => (t ? new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const mMins = (m) => (m == null ? '' : m < 1 ? 'under a minute' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? (m / 60).toFixed(1) + ' h' : (m / 1440).toFixed(1) + ' days');
const mSum = (a) => a.reduce((x, y) => x + num(y), 0);
const sumBy = (rows, key) => { const m = {}; rows.forEach((r) => { const k = r[key]; m[k] = (m[k] || 0) + num(r.people); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
// Rows split by platform follow the iPhone or Web filter.
const byPlat = (rows) => arr(rows).filter((r) => plat === 'all' || r.ch === plat || (plat === 'iphone' && r.ch === 'appstore'));
const together = () => (plat === 'all' ? '' : 'iPhone and web together');

// ---------- the pieces every card is made of
function mcard(title, sub, body, old, cls = '') {
  return `<section class="card mcard ${cls}" data-old="${esc(old || '')}">${head(title, sub)}${body}</section>`;
}
const mrow = (...cards) => { const c = cards.filter(Boolean); return c.length ? `<div class="row mrow">${c.join('')}</div>` : ''; };
// Small tiles: [label, big, under, change]. The change is against the period before, as on the old page.
function mtiles(list) {
  return `<div class="mtiles">${list.filter(Boolean).map(([label, big, under, ch]) => `<div class="mtile"><div class="tile-label">${esc(label)}</div>` +
    `<div class="mtile-val">${esc(big === '' || big == null ? 'None' : big)}</div>${under ? `<div class="tile-sub">${esc(under)}</div>` : ''}${ch ? `<div class="tile-sub ${ch[1]}">${esc(ch[0])}</div>` : ''}</div>`).join('')}</div>`;
}
function change(cur, prev, lowGood) {
  if (prev == null || cur == null) return null;
  const diff = num(cur) - num(prev);
  if (!diff) return ['Same as the period before', 'muted'];
  const good = lowGood ? diff < 0 : diff > 0, rel = num(prev) ? Math.round((100 * diff) / num(prev)) : null;
  return [`${diff > 0 ? 'Up' : 'Down'} ${rel != null ? Math.abs(rel) + '%' : Math.abs(diff)} on the period before`, good ? 't-green' : 't-red'];
}
const mline = (text) => (text ? `<div class="note">${esc(text)}</div>` : '');
// A table that shows the first rows and then "Show all".
let mExtra = 0;
function mtable(headRow, rows, align, show) {
  if (!rows.length) return NONE;
  if (!show || rows.length <= show) return table(headRow, rows, align);
  const key = 'm' + (mExtra++);
  const html = table(headRow, rows, align);
  let i = 0;
  const out = html.replace(/<tr><td/g, () => (i++ >= show ? `<tr data-extra="${key}" hidden><td` : '<tr><td'));
  return out + `<button type="button" class="link-btn" data-showall="${key}">Show all ${rows.length}</button>`;
}
// A funnel from [label, n] pairs, in the new look.
const mfunnel = (steps, colour) => { const s = steps.filter(Boolean).map(([label, n]) => ({ label, n: num(n) })); return s.length && s.some((x) => x.n) ? funnel(s, colour) : NONE; };
const mbars = (rows, colour, opts) => (rows.length ? bars(rows, Object.assign({ colour }, opts || {})) : NONE);

// A line chart in SVG. Each point carries its number in a title, so it can be read and checked.
function mchart(labels, sets) {
  if (!labels.length) return NONE;
  const W = 720, H = 220, L = 40, Rr = 10, T = 12, B = 28, n = labels.length;
  const vals = sets.flatMap((s) => s.data.filter((v) => v != null).map(num));
  const max = Math.max(1, ...vals), top = niceTop(max);
  const x = (i) => L + (n <= 1 ? (W - L - Rr) / 2 : (i * (W - L - Rr)) / (n - 1));
  const y = (v) => T + (H - T - B) * (1 - num(v) / top);
  const bw = Math.max(3, Math.min(22, ((W - L - Rr) / n) * 0.55));
  let g = '';
  [0, top / 2, top].forEach((t) => { g += `<line x1="${L}" x2="${W - Rr}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="grid"/><text x="${L - 8}" y="${(y(t) + 4).toFixed(1)}" class="ax" text-anchor="end">${esc(R.fmt(t))}</text>`; });
  const every = Math.max(1, Math.ceil(n / 7));
  labels.forEach((l, i) => { if (i % every === 0 || i === n - 1 && n < 8) g += `<text x="${x(i).toFixed(1)}" y="${H - 8}" class="ax" text-anchor="middle">${esc(l)}</text>`; });
  sets.forEach((s) => {
    if (s.bar) { s.data.forEach((v, i) => { if (v == null) return; g += `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - B - y(v)).toFixed(1)}" rx="3" fill="var(--${s.colour})"><title>${esc(labels[i] + ', ' + s.name + ': ' + R.fmt(v))}</title></rect>`; }); return; }
    let d = '', pen = false;
    s.data.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); pen = true; });
    g += `<path d="${d}" fill="none" stroke="var(--${s.colour})" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.data.forEach((v, i) => { if (v != null) g += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${n > 20 ? 6 : 4}" fill="${n > 20 ? 'transparent' : `var(--${s.colour})`}"><title>${esc(labels[i] + ', ' + s.name + ': ' + R.fmt(v))}</title></circle>`; });
  });
  return `<svg class="mchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sets.map((s) => s.name).join(', '))}">${g}</svg>` +
    (sets.length > 1 ? `<div class="legend mlegend">${sets.map((s) => `<span><i style="background:var(--${s.colour})"></i>${esc(s.name)}</span>`).join('')}</div>` : '');
}
// Several small charts side by side, one series each, so each colour keeps its one meaning.
const mcharts = (labels, list) => (labels.length ? `<div class="mcharts">${list.map((c) => `<div class="mchart-one"><div class="mchart-name">${esc(c.name)}</div>${mchart(labels, [c])}</div>`).join('')}</div>` : NONE);
function niceTop(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p; return 10 * p; }

// ---------- Overview
MORE.overview = () => {
  const k = D.kpis || {}, P = k.prev || null, F = (D.money && D.money.funnel) || {}, IN = D.installs || {};
  const newP = num(k.new_installs), act = num(k.activated), shown = num(F.shown), bought = num(F.bought);
  const tilesCard = mcard('Notes, active people and purchases', R.period(D).replace(/^./, (c) => c.toUpperCase()), mtiles([
    ['New people', fmt(newP), `${num(IN.today_gulf)} today`, change(k.new_installs, P && P.new_installs)],
    ['Active people', fmt(k.active), 'used the app', change(k.active, P && P.active)],
    ['Got a first note', mPct(act, newP) || '0%', `${fmt(act)} of ${fmt(newP)} new`, change(k.activated, P && P.activated)],
    ['Notes organized', fmt(k.notes), R.people(k.note_makers), change(k.notes, P && P.notes)],
    ['Saw the paywall', fmt(shown), `${fmt(k.paywalls)} views`],
    ['Bought', fmt(bought), shown ? mPct(bought, shown) + ' of paywall' : '', change(k.purchases, P && P.purchases)],
    ['Time to a first note', D.first_note_minutes != null ? D.first_note_minutes + ' min' : '', 'middle of all'],
    ['Notes per active person', num(k.active) ? (num(k.notes) / num(k.active)).toFixed(1) : '', `${fmt(k.notes)} notes`],
    ['Ask questions', fmt(k.asks), 'answered'],
  ]), 'kToday kProduct');
  const toPay = mcard('From new person to paying', 'People at each step, iPhone', mfunnel([['New people', newP], ['Got a first note', act], ['Saw the paywall', shown], ['Opened Apple’s sheet', F.started], ['Bought', bought]], 'blue'), 'funToday', 'bars38');
  const daily = arr(D.daily);
  const labels = daily.map((x) => { const d = new Date(x.at); return D.unit === 'hour' ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }) : mDay(x.at); });
  const S = (key) => daily.map((x) => num(x[key]));
  const every = mcard('Every day', D.unit === 'hour' ? 'Each hour, Dubai time' : 'Each day', mcharts(labels, [
    { name: 'New people', data: S('installs'), colour: 'blue' }, { name: 'Active', data: S('active'), colour: 'blue' },
    { name: 'Notes', data: S('notes'), colour: 'blue' }, { name: 'Purchases', data: S('purchases'), colour: 'green', bar: true }]), 'cDaily');
  return tilesCard + mrow(toPay) + every + feedsCard();
};
function feedsCard() {
  const J = D.jobs || {}, NAME = { app_store: 'App Store sales', apple_ads: 'Apple Ads', dashboard: 'These numbers' }, now = R.now(D);
  const rows = Object.entries(J).filter(([, x]) => x).map(([key, x]) => {
    const h = (now - Date.parse(x.ts)) / 3600000, max = key === 'dashboard' ? 0.5 : 36;
    const c = x.ok === false ? chip('red', 'Failing') : h > max ? chip('amber', 'Late') : chip('green', 'Working', 'ok');
    return [esc(NAME[key] || key), esc(R.ago(x.ts, now)), c, esc(x.error || '')];
  });
  return mcard('Data feeds', 'When each copy last ran', rows.length ? table(['Feed', 'Last run', 'State', 'Message'], rows, ['l', 'l', 'l', 'l']) : NONE, 'jobs');
}

// ---------- First note
MORE['first-note'] = () => {
  const B = D.buyers || {}, O = B.onboarding || {}, I = O.iphone || {}, MO = (D.measure && D.measure.onboarding) || {};
  const out = [];
  // The onboarding, step by step.
  if (plat !== 'web') {
    const steps = arr(MO.steps);
    if (steps.length) {
      const rows = steps.map((s) => [esc(s.pos + ' ' + mOnb(s.step)), fmt(s.people), s.median_s != null ? esc(num(s.median_s) + ' s') : '', fmt(s.backs), fmt(s.left_app)]);
      out.push(mcard('Onboarding, step by step', 'New onboarding, people on each step', mtable(['Step', 'People', 'Middle time', 'Went back', 'Left the app'], rows) +
        mline(num(MO.started) ? `${fmt(MO.started)} started, ${fmt(MO.completed)} finished${MO.median_total_s != null ? ', middle time ' + MO.median_total_s + ' s' : ''}.` : ''), 'funOnb'));
    } else {
      const ob = {}; arr(D.onboarding).forEach((x) => { ob[x.step] = num(x.installs); });
      out.push(mcard('Onboarding, step by step', 'Current first run, people', mfunnel([['Opened the app', ob.app_first_open], ['Tapped Get started', ob.onboarding_get_started], ['Chose how to capture', ob.capture_chosen], ['Allowed the mic', ob.mic_permission_result_granted], ['First note organized', ob.process_note_result_success]].filter((x) => x[1] != null), 'blue'), 'funOnb', 'bars38'));
    }
    out.push(mcard('iPhone first run', 'People at each step', mfunnel([['First opened', I.opened], ['Tapped Get started', I.get_started], ['Made a first action', I.first_action], ['Set a first reminder', I.reminder], ['Allowed notifications', I.notifications_on], ['Saw the paywall', I.paywall], ['Opened Apple’s sheet', I.started_buying], ['Started a trial', I.trial]], 'blue') +
      mline(num(I.opened) ? `${num(I.skipped)} skipped the "help with" question. Middle time to a first action ${I.median_s_to_action != null ? I.median_s_to_action + ' s' : 'unknown'}. ${num(I.signed_in)} made an account.` : ''), 'funFirstRun', 'bars38'));
  }
  if (plat !== 'iphone') {
    const byStep = {};
    arr(O.web_steps).forEach((x) => { const o = byStep[x.step] || (byStep[x.step] = { step: x.step, pos: x.pos, people: 0, left: 0 }); o.pos = x.pos < o.pos ? x.pos : o.pos; o.people += num(x.people); o.left += num(x.left); });
    const WS = Object.values(byStep).sort((a, b) => (a.pos < b.pos ? -1 : a.pos > b.pos ? 1 : 0));
    const fit = arr(O.plan_fit).map((p) => `${MN.PLAN[p.plan] || p.plan} to ${R.people(p.people)}`).join(', ');
    const pick = arr(O.plan_pick).map((p) => `${MN.PLAN[p.plan] || p.plan} ${p.people}`).join(', ');
    out.push(mcard('Website onboarding', 'People on each screen; red left on it', (WS.length ? mbars(WS.map((x) => ({ label: mOnb(x.step), n: x.people, colour: x.left && x.left / Math.max(1, x.people) >= 0.2 ? 'red' : 'teal', note: x.left ? x.left + ' left' : '' })), 'teal') : NONE) +
      mline(num(O.web_started) ? `${fmt(O.web_started)} started, ${fmt(O.web_completed)} finished.${fit ? ' Onboarding suggested ' + fit + '.' : ''}${pick ? ' Picked ' + pick + '.' : ''}` : ''), 'funWebOnb', 'bars38 notes'));
  }
  // Your first note, iPhone and web.
  const L = D.first_note;
  [['iphone', 'Your first note, iPhone', 'funFirstI'], ['web', 'Your first note, website', 'funFirstW']].forEach(([pf, title, old]) => {
    if (plat !== 'all' && plat !== pf) return;
    const r = arr(L).find((x) => x.platform === pf);
    if (!L) { out.push(mcard(title, '', '<div class="state">Not live yet.</div>', old)); return; }
    if (!r) { out.push(mcard(title, '', '<div class="state">Nobody has seen this step yet in this period.</div>', old)); return; }
    const line = [`${fmt(r.voice)} talked, ${fmt(r.typed)} typed, ${fmt(r.skipped)} skipped.`, num(r.used) ? `${r.used} had used their free note.` : '', num(r.failed) ? `${r.failed} failed.` : '',
      r.median_secs != null ? `Middle time to organized ${r.median_secs} s.` : '', `Trials after an organized note ${fmt(r.trial_after_organized)}, without one ${fmt(r.trial_without_note)}.`,
      pf === 'iphone' && num(r.brief_yes) ? `${r.brief_yes} said yes to the morning plan.` : ''].filter(Boolean).join(' ');
    out.push(mcard(title, 'People at each step', mfunnel([['Saw the step', r.viewed], ['Started a note', r.started], ['Got it organized', r.organized], pf === 'iphone' ? ['Set a first reminder', r.reminder] : null, ['Started a trial', r.trial]], pf === 'web' ? 'teal' : 'blue') + mline(line), old, 'bars38'));
  });
  // Notes, made to done.
  const N = D.notes;
  [['iphone', 'Notes, made to done, iPhone', 'funNotesI'], ['web', 'Notes, made to done, website', 'funNotesW']].forEach(([pf, title, old]) => {
    if (plat !== 'all' && plat !== pf) return;
    if (!N) { out.push(mcard(title, '', '<div class="state">Not live yet.</div>', old)); return; }
    const r = arr(N.totals).find((x) => x.platform === pf);
    if (!r || (!num(r.created) && !num(r.blocked) && !num(r.abandoned))) { out.push(mcard(title, r ? `${fmt(r.active)} people opened it` : '', '<div class="state">No notes counted yet in this period.</div>', old)); return; }
    out.push(mcard(title, `${fmt(r.active)} people opened it, ${fmt(r.creators)} made a note`, mfunnel([['Notes made', r.created], ['Organized', r.organized], ['With actions', r.with_actions], ['With a time', r.with_times]], pf === 'web' ? 'teal' : 'blue') +
      mline(`${fmt(r.actions)} actions, ${fmt(r.timed_in_notes)} with a time from the note, ${fmt(r.timed_by_hand)} times set by hand. Kept plain for no plan ${fmt(r.blocked)} (${fmt(r.blocked_people)} people). Gave up ${fmt(r.abandoned)}. Failed ${fmt(r.failed)}.`), old, 'bars38'));
  });
  if (N) {
    const Bk = byPlatF(N.breakdown).slice().sort((a, b) => (a.platform === b.platform ? (a.event === b.event ? num(b.n) - num(a.n) : String(a.event).localeCompare(b.event)) : a.platform === 'iphone' ? -1 : 1));
    out.push(mcard('Where notes stop', 'Each note event and what it said', mtable(['Where', 'What', 'Detail', 'Times', 'People'], Bk.slice(0, 60).map((x) => [x.platform === 'web' ? 'Web' : 'iPhone', esc(MN.NEV[x.event] || x.event), esc(mDet(x.detail)), fmt(x.n), fmt(x.people)]), ['l', 'l', 'l', 'r', 'r'], 15), 'tNotesWhy'));
    out.push(mcard('Notes by day', 'Newest first', mtable(['Day', 'Where', 'Opened', 'Notes', 'Organized', 'Actions', 'Kept plain', 'Failed', 'Today empty'], byPlatF(N.daily).slice(0, 28).map((x) => [esc(mDay(x.day)), x.platform === 'web' ? 'Web' : 'iPhone', fmt(x.active), fmt(x.created), fmt(x.organized), fmt(x.actions), fmt(x.blocked), fmt(x.failed), fmt(x.today_empty)]), ['l', 'l'], 10), 'tNotesDay'));
  }
  const ways = arr(D.ways).filter((x) => num(x.people) > 0);
  out.push(mrow(
    mcard('How notes come in', 'People, and how many times', mbars(ways.map((x) => ({ label: MN.WAY[x.way] || x.way, n: num(x.people), note: fmt(x.times) + ' times' })), 'blue'), 'cWays', 'bars38 notes'),
    mcard('What features did', 'The first 20', mtable(['Feature', 'What happened', 'Times', 'People'], arr(D.measure && D.measure.features).slice(0, 20).map((x) => [esc(MN.FNAME[x.feature] || String(x.feature).replace(/_/g, ' ')), esc(String(x.what).replace(/_/g, ' ')), fmt(x.n), fmt(x.people)]), ['l', 'l']), 'tOutcomes')));
  if (plat !== 'web') {
    const SC = arr(D.ios_ui && D.ios_ui.screens).slice(0, 10);
    out.push(mcard('Most opened screens', 'iPhone, people', mbars(SC.map((x) => ({ label: String(x.screen).replace(/\./g, ', '), n: num(x.people) })), 'teal'), 'cScreens', 'bars38'));
  }
  return out.join('');
};
const byPlatF = (rows) => arr(rows).filter((r) => plat === 'all' || r.platform === plat);

// ---------- Money
let BDIM = 'country';
MORE.money = () => {
  const out = [], Rv = D.revenue;
  // Revenue
  if (!Rv) out.push(mcard('Revenue', '', '<div class="state">Not live yet.</div>', 'kRev revLine'));
  else {
    const A = Rv.apple || {}, W = Rv.web || {}, paying = num(A.paying) + num(W.paying), trials = num(A.trials) + num(W.trials);
    out.push(mcard('Revenue', 'Money coming in, App Store and web', mtiles([
      ['MRR', mUsd2(Rv.mrr), paying ? mUsd2(Rv.mrr_net) + ' after Apple and Paddle fees' : 'no paying subscriptions yet'],
      ['ARR', mUsd2(Rv.arr), 'MRR times 12'],
      ['Paying now', fmt(paying), `${fmt(A.paying)} App Store, ${fmt(W.paying)} web`],
      ['Web (Paddle)', mUsd2(W.mrr) + ' MRR', `${fmt(W.paying)} paying, ${fmt(W.trials)} in trial${num(W.ended) ? ', ' + fmt(W.ended) + ' ended' : ''}`],
      ['Trials running', fmt(trials), num(Rv.pipeline_mrr) ? 'plus ' + mUsd2(Rv.pipeline_mrr) + ' MRR if every one pays' : ''],
      ['Money in, this period', mUsd2((Rv.in_window || {}).apple_gross), 'App Store, before Apple’s cut'],
      ['Money in, all time', mUsd2((Rv.in_all_time || {}).apple_gross), mUsd2((Rv.in_all_time || {}).apple_net) + ' after Apple’s cut'],
    ]) + mline(`App Store from Apple’s subscriptions report of ${A.report_day || 'an unknown day'}; web from Paddle subscriptions at list price. Other currencies in dollars at the rates of ${Rv.fx_as_of || 'an unknown day'}.${arr(W.unpriced).length ? ' Not priced yet: ' + W.unpriced.join(', ') + '.' : ''}`), 'kRev revLine'));
    const dl = arr(Rv.daily);
    out.push(mcard('Revenue by day', 'App Store money in per day, last 90 days, in dollars', dl.length ? mcharts(dl.map((x) => mDay(x.day)), [{ name: 'Paid, before Apple’s cut', data: dl.map((x) => num(x.gross)), colour: 'green' }, { name: 'After Apple’s cut', data: dl.map((x) => num(x.net)), colour: 'green' }]) : '<div class="state">No paid App Store sales in the reports yet. The chart appears with the first payment.</div>', 'cRevDaily revDailyLine'));
    out.push(mcard('Plans', 'Paying and in trial, by plan', mtable(['Store', 'Plan', 'Paying', 'In trial', 'MRR'], arr(Rv.plans).map((x) => [x.store === 'web' ? 'Web (Paddle)' : 'App Store', esc((x.tier === 'lite' ? 'Lite' : 'Pro') + ' ' + x.period), fmt(x.paying), fmt(x.trials), mUsd2(x.mrr)]), ['l', 'l']), 'tRevPlans'));
  }
  // Buying as the app counts it, and trials.
  const F = (D.money && D.money.funnel) || {}, k = D.kpis || {}, T = (D.trial_list && D.trial_list.summary) || {}, PWW = D.paywall_web || {}, P = k.prev || null;
  if (plat !== 'web') {
    out.push(mcard('Paywall to buying, as the app counts it', 'iPhone, people', mtiles([
      ['Bought', fmt(F.bought), 'iPhone, this period', change(k.purchases, P && P.purchases)],
      ['Paywall to buying', num(F.shown) ? mPct(F.bought, F.shown) : '', fmt(F.shown) + ' saw it'],
      ['Trials running', fmt(T.running), fmt(T.started_7d) + ' started in 7 days'],
      ['Trial to paid', T.conversion != null ? Math.round(num(T.conversion)) + '%' : '', fmt(T.converted) + ' paid of those ended'],
      plat === 'all' ? ['Website', fmt(PWW.buyers), fmt(PWW.people) + ' saw Pro on the web'] : null,
    ]) + mfunnel([['Saw the paywall', F.shown], ['Picked a plan', F.selected], ['Opened Apple’s sheet', F.started], ['Bought', F.bought]], 'blue'), 'kMoney funPay', 'bars38'));
  }
  const S = (D.buyers && D.buyers.summary) || {}, ended = num(S.paid) + num(S.ended_unpaid);
  out.push(mcard('Trials at a glance', together() || 'iPhone and web', mtiles([
    ['Trials started', fmt(S.started), `${num(S.iphone)} iPhone, ${num(S.web)} web${num(S.bought_no_trial) ? ', ' + S.bought_no_trial + ' bought without a trial' : ''}`],
    ['Running now', fmt(num(S.running) + num(S.renewal_off)), `${num(S.renewal_off)} of them with renewal off`],
    ['Paid after the trial', fmt(S.paid), ended ? mPct(S.paid, ended) + ' of trials that have ended' : 'no trial has ended yet'],
    ['Ended without paying', fmt(S.ended_unpaid), num(S.unknown) ? S.unknown + ' more over, waiting for Apple' : ''],
    ['Turned renewal off', S.median_off_after_h != null ? 'after ' + durH(S.median_off_after_h) : 'none', S.median_off_after_h != null ? `middle time after starting, ${num(S.off_first_hour)} within the first hour` : 'nobody has turned it off'],
    ['Plans', `${num(S.pro)} Pro, ${num(S.lite)} Lite`, `${num(S.yearly)} yearly, ${num(S.monthly)} monthly`],
  ]), 'kBuyers'));
  const TO = (D.trials && D.trials.outcomes) || {};
  const tl = [['Paid', num(TO.converted), 'green'], ['In trial', num(TO.in_trial), 'blue'], ['Cancelled', num(TO.cancelled), 'amber'], ['Payment failed', num(TO.payment_failed), 'red'], ['Ended', num(TO.ended_monthly) + num(TO.ended_yearly), 'grey'], ['Refunded', num(TO.refunded), 'red'], ['Unknown', num(TO.unknown), 'grey']].filter((x) => x[1] > 0);
  const picked = arr(D.paywall_new && D.paywall_new.picked).filter((x) => num(x.people) > 0);
  out.push(mrow(
    plat !== 'web' ? mcard('Trials by outcome', num(D.trials && D.trials.total) ? `${num(D.trials.total)} trials in this period` : 'No trials in this period', mbars(tl.map(([label, n, colour]) => ({ label, n, colour }))), 'cTrials trialLine', 'bars38') : '',
    plat !== 'web' ? mcard('Plans picked', 'iPhone paywall, people', mbars(picked.map((x) => ({ label: mPlanName(x.product), n: num(x.people) })), 'blue'), 'cPlans', 'bars38') : ''));
  // Paywall doors and pages.
  if (plat !== 'web') {
    const md = arr(D.measure && D.measure.paywall_doors).filter((x) => num(x.views) > 0).slice(0, 10);
    out.push(mcard('Where people saw the paywall', 'iPhone, views and taps on the button', mtable(['Door', 'Saw it', 'Tapped the button'], md.map((x) => [esc(R.doorName(x.door)), fmt(x.views), `${fmt(x.cta)} <span class="muted">${mPct(x.cta, x.views)}</span>`])), 'cDoors'));
    out.push(mcard('Paywall pages', 'iPhone, by page', mtable(['Page', 'Example played', 'Button'], arr(D.measure && D.measure.paywall_pages).map((x) => [esc(x.persona), fmt(x.demo), `${fmt(x.cta)} <span class="muted">${mPct(x.cta, x.demo)}</span>`])), 'tPages'));
  }
  const PC = arr(D.buyers && D.buyers.paywall && D.buyers.paywall.channels), PI = PC.find((c) => c.ch === 'appstore') || {}, PW = PC.find((c) => c.ch === 'web') || {};
  out.push(mrow(
    plat !== 'web' ? mcard('Paywall on the iPhone, in detail', 'People', mfunnel([['Saw the paywall', PI.saw], ['Opened Apple’s sheet', PI.started_buying], ['Started a trial', PI.trials], ['Bought without a trial', PI.bought]], 'blue') +
      mline(num(PI.saw) ? `${fmt(PI.picked)} changed the plan (yearly is picked for them). ${fmt(PI.closed_paywall)} closed the paywall. ${fmt(PI.closed_sheet)} closed Apple’s sheet.${num(PI.failed) ? ' ' + PI.failed + ' failed.' : ''}` : ''), 'funBPayI bPayILine', 'bars38') : '',
    plat !== 'iphone' ? mcard('Paywall on the web, in detail', 'People', mfunnel([['Saw the paywall', PW.saw], ['Opened Paddle checkout', PW.started_buying], ['Started a trial', PW.trials], ['Bought without a trial', PW.bought]], 'teal') +
      mline(num(PW.saw) ? `${fmt(PW.picked)} changed the plan. ${fmt(PW.closed_sheet)} closed the checkout. ${fmt(PW.failed)} had a failed payment.` : '') +
      `<div class="rule"></div>` + mfunnel([['Saw Pro', PWW.people], ['Picked a plan', PWW.picked_plan], ['Opened the checkout', PWW.started_buying], ['Paid', PWW.buyers]], 'teal'), 'funBPayW bPayWLine funWebPay', 'bars38') : ''));
  const doors = arr(D.buyers && D.buyers.paywall && D.buyers.paywall.doors).filter((d) => plat === 'all' || (plat === 'web' ? d.ch === 'web' : d.ch !== 'web'));
  out.push(mcard('Which paywall sells', 'Every door, iPhone and web', mtable(['Where they saw it', '', 'Saw', 'Opened checkout', 'Trials', 'Bought'], doors.map((d) => [esc(d.ch === 'web' ? R.webDoorName(d.door) : R.doorName(d.door)), d.ch === 'web' ? 'Web' : 'iPhone', fmt(d.saw), `${fmt(d.started_buying)} <span class="muted">${R.pc(d.started_buying, d.saw) ?? 0}%</span>`, fmt(d.trials), fmt(d.bought)]), ['l', 'l']), 'tBDoors'));
  out.push(whoBuys());
  // Why they stopped, Apple, the web onboarding.
  const B = D.buyers || {}, C = B.checks || {};
  const why = arr(B.reasons).map((r) => ({ label: MN.REASON[r.reason] || r.reason, n: num(r.people), colour: 'amber' })).concat(arr(B.loose_answers).map((a) => ({ label: (MN.REASON[a.answer] || a.answer) + ' (their words)', n: num(a.people), colour: 'amber' })));
  out.push(mcard('Why they stopped', together() || 'iPhone and web', mbars(why) + mline(num(C.answers_total) ? `${num(C.answers_total)} answers to "What made you stop?" so far.` : 'Nobody has answered "What made you stop?" yet. Until then only Apple’s and Paddle’s reason shows.'), 'cReasons reasonLine', 'bars38'));
  if (plat !== 'web') out.push(mcard('What Apple reports', 'Apple’s subscription events', mtable(['Day', 'What happened', 'Country', 'Device', 'Offer', 'Reason', 'Days to cancel'], arr(B.apple_report).map((r) => [esc(r.day), esc(r.event), esc(mCountry(r.country)), esc(r.device || ''), esc(r.offer || ''), esc(r.reason || ''), esc(r.days_before_cancel ?? '')]), ['l', 'l', 'l', 'l', 'l', 'l', 'r'], 15), 'tApple'));
  if (plat !== 'iphone') {
    const qs = {}; arr(B.onboarding && B.onboarding.web_answers).forEach((a) => { (qs[a.q] = qs[a.q] || []).push(a); });
    out.push(mcard('What they told the web onboarding', 'The first 8 answers to each question', mtable(['Question', 'What they picked'], Object.entries(qs).map(([q, a]) => [esc(MN.Q[q] || q), a.slice(0, 8).map((x) => `${esc(mAns(x.a))} <b>${esc(x.people)}</b>`).join(', ')]), ['l', 'l']), 'tOnbAns'));
  }
  return out.join('');
};
const durH = (h) => { if (h == null) return ''; h = num(h); return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'; };
const DIMS = [['country', 'Country'], ['language', 'Language'], ['device', 'Device'], ['channel', 'iPhone or web'], ['os', 'iOS version'], ['picks', 'iPhone: help with'], ['life_areas', 'Web: life areas'], ['goals', 'Web: goals']];
function whoBuys() {
  const prof = arr(D.buyers && D.buyers.profile), dims = DIMS.filter(([key]) => prof.some((r) => r.dim === key));
  if (!dims.some(([key]) => key === BDIM) && dims.length) BDIM = dims[0][0];
  const rows = prof.filter((r) => r.dim === BDIM), top = Math.max(1, ...rows.map((r) => num(r.everyone))), tot = mSum(rows.map((r) => r.everyone));
  const nm = (v) => BDIM === 'country' ? mCountry(v) : BDIM === 'language' ? mLang(v) : BDIM === 'device' ? R.devName(v) : BDIM === 'channel' ? (v === 'web' ? 'Web' : 'iPhone') : BDIM === 'os' ? (v === 'web' ? 'Web' : v === '?' ? 'unknown' : 'iOS ' + v) : BDIM === 'picks' ? (MN.PICK[v] || v) : mAns(v);
  const body = (dims.length ? `<div class="seg mseg" role="group" aria-label="Who buys, by">${dims.map(([key, l]) => `<button type="button" data-bdim="${key}" aria-pressed="${key === BDIM}">${esc(l)}</button>`).join('')}</div>` : '') +
    mtable(['', 'Everyone', 'Saw the paywall', 'Started a trial', 'Paid'], rows.map((r) => [esc(nm(r.value)), `<span class="pb"><i style="width:${Math.round((100 * num(r.everyone)) / top)}px"></i>${fmt(r.everyone)}</span>`, `${fmt(r.paywall)} <span class="muted">${R.pc(r.paywall, r.everyone) ?? 0}%</span>`, num(r.trial) ? `<b>${fmt(r.trial)}</b> <span class="muted">${R.pc(r.trial, r.everyone)}%</span>` : '0', num(r.paid) ? `<b>${fmt(r.paid)}</b>` : '0'])) +
    mline(rows.length ? (['picks', 'life_areas', 'goals'].includes(BDIM) ? 'People can pick more than one, so the rows add up to more than the people.' : `Out of ${fmt(tot)} new people in this period. A trial counts here when the person is new in this period.`) : '');
  return mcard('Who buys', together() || 'New people in this period', body, 'tProfile profLine', 'whobuys');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-bdim]');
  if (!b) return;
  BDIM = b.dataset.bdim;
  const card = b.closest('.whobuys');
  if (card) { const t = document.createElement('div'); t.innerHTML = safe(whoBuys, 'Who buys'); card.replaceWith(t.firstElementChild); const nb = document.querySelector(`[data-bdim="${BDIM}"]`); if (nb) nb.focus(); }
});

// ---------- Problems
MORE.problems = () => {
  const out = [], k = D.kpis || {}, P = k.prev || null, Q = D.quality || {}, O = Q.outcomes || {}, fns = arr(Q.functions);
  const all = Object.values(O).reduce((a, b) => a + num(b), 0), pn = fns.find((x) => x.fn === 'process-note') || {};
  out.push(mcard('Health at a glance', together() || 'iPhone and web', mtiles([
    ['Notes organized', all ? mPct(O.organized, all) : '', `${fmt(O.organized)} of ${fmt(all)}`],
    ['Server errors', k.error_rate != null ? k.error_rate + '%' : '', k.error_count != null ? k.error_count + ' real failures' : 'of server calls', change(k.error_rate, P && P.error_rate, true)],
    ['AI cost', mUsd(k.ai_cost_usd), num(k.active) ? mUsd(num(k.ai_cost_usd) / num(k.active)) + ' per active person' : ''],
    ['Note speed', pn.p50_ms != null ? Math.round(num(pn.p50_ms) / 1000) + ' s' : '', pn.p95_ms != null ? `middle; slowest 5% ${Math.round(num(pn.p95_ms) / 1000)} s` : ''],
    ['Recordings', Q.avg_recording_s != null ? num(Q.avg_recording_s) + ' s' : '', 'average length'],
  ]), 'kHealth'));
  // Every error, one by one.
  const ED = arr(D.errors_detail);
  out.push(mcard('Every error, one by one', 'Newest first. Codes only, no names', mtable(['When (Dubai)', 'Who', 'Version', 'Phone', 'Where', 'Network', 'What', 'Error', 'Detail', 'Server'],
    ED.map((x) => [esc(mWhen(x.ts)), esc(x.who || ''), esc(x.v || ''), esc([R.devName(x.device), x.os ? 'iOS ' + x.os : ''].filter(Boolean).join(', ')), esc([x.region, x.storefront].filter(Boolean).join(', ')), esc(MN.NET[x.net] || x.net || ''),
      esc(String(x.event || '').replace(/_/g, ' ')), esc(R.errName(x.error)), esc([x.detail, x.http ? 'HTTP ' + x.http : '', x.code ? 'code ' + x.code : ''].filter(Boolean).join(', ')),
      x.server ? esc(x.server.ok ? 'Worked' : 'Failed' + (x.server.error ? ': ' + x.server.error : '')) : '']), ['l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l'], 25), 'tErrDetail', 'wide'));
  const byC = arr(D.errors_by_country), byN = arr(D.errors_by_net), byH = arr(D.errors_by_hour);
  out.push(mrow(
    mcard('By country', 'Errors and people', mtable(['Country', 'Errors', 'People'], byC.map((x) => [esc(mCountry(x.country)), fmt(x.n), fmt(x.people)])), 'tErrCountry'),
    mcard('By connection', 'Errors', mtable(['Connection', 'Errors'], byN.map((x) => [esc(MN.NET[x.net] || x.net), fmt(x.n)])), 'tErrNet'),
    mcard('By hour', 'Errors, Dubai time', mtable(['Hour', 'Errors'], byH.map((x) => [esc(String(x.h).padStart(2, '0') + ':00'), fmt(x.n)]), null, 8), 'tErrHour')));
  // How notes ended and the server.
  const oc = [['Organized', O.organized, 'green'], ['Free limit', O.limit, 'amber'], ['Failed', O.failed, 'red'], ['No connection', O.no_connection, 'grey'], ['Silent', O.silent, 'amber']].filter((x) => num(x[1]) > 0);
  out.push(mrow(mcard('How notes ended', together() || 'Every note that reached the server or stopped before it', mbars(oc.map(([label, n, colour]) => ({ label, n: num(n), colour })), null, { pct: true, total: all }), 'cOutcomes', 'bars38'),
    mcard('Most common problems', 'People, and how many times', mbars(arr(D.errors_kinds).slice().sort((a, b) => num(b.people) - num(a.people)).slice(0, 8).map((x) => ({ label: R.errName(x.error), n: num(x.people), note: fmt(x.n) + ' times' })), 'red'), 'cErrors', 'bars38 notes')));
  out.push(mcard('Server speed and cost', 'Each function', mtable(['Function', 'Calls', 'Worked', 'Middle', 'Slowest 5%', 'Fell back', 'AI cost'], fns.map((x) => [esc(x.fn), fmt(x.calls), `<span class="${num(x.ok_rate) < 95 ? 't-red' : 't-green'}">${esc(x.ok_rate)}%</span>`, (num(x.p50_ms) / 1000).toFixed(1) + ' s', (num(x.p95_ms) / 1000).toFixed(1) + ' s', fmt(x.fell_back), mUsd(x.cost)])), 'tFns'));
  // Limits, and the builds that send screens.
  const MB = arr(D.meetings && D.meetings.minutes_by_budget), M = D.money || {};
  const vers = arr(D.ios_ui && D.ios_ui.versions);
  out.push(mrow(
    mcard('Files too large and other limits', 'Meeting minutes by budget', mtable(['Budget', 'Meetings', 'Minutes'], MB.map((x) => [esc(x.budget), fmt(x.meetings), fmt(x.minutes)])) +
      mline([M.free_limit_hit != null ? `The free limit was hit ${fmt(M.free_limit_hit)} times.` : '', num(O.limit) ? `${fmt(O.limit)} notes stopped at the free limit.` : ''].filter(Boolean).join(' ')), 'tLimits'),
    plat !== 'web' ? mcard('Builds sending these', 'iPhone versions that send screen names', mtable(['Version', 'People'], vers.map((x) => [esc(x.version), fmt(x.people)])), 'tBuilds') : ''));
  return out.join('');
};

// ---------- People
MORE.people = () => {
  const out = [];
  // Every event for the person chosen above (the old page's one person card).
  const c = personId && PERSON_CACHE[personId], A = c && c.A, events = arr(A && A.events);
  const sub = A ? `${R.fmt(A.total || events.length)} events${A.signed_in ? ', every device of the account' : ', this device only'}` : 'Choose a person above';
  out.push(`<section class="card mcard" data-old="actCard">${head(personId ? 'Every event, ' + personId : 'Every event', sub)}${events.length ? everyEvent(events) : NONE}</section>`);
  // Closest to paying, with the score.
  if (plat !== 'web') {
    const cl = R.closest(D), maxS = Math.max(1, ...cl.map((x) => x.s));
    const rows = cl.map(({ p, s }) => [`<a href="#people?p=${esc(p.id)}">${esc(p.id)}</a>`, `<span class="pb"><i style="width:${Math.round((100 * s) / maxS)}px"></i>${fmt(s)}</span>`,
      esc([fmt(p.notes) + ' notes', fmt(p.days) + ' days', 'saw Pro ' + fmt(p.paywall) + ' times', num(p.started) ? 'opened Apple’s sheet' : '', arr(p.picked).filter((x) => x !== 'compare').length ? 'picked ' + mPlanName(arr(p.picked).filter((x) => x !== 'compare')[0]) : '', p.signed_in ? 'signed in' : '', p.lang ? String(p.lang).split('-')[0] : ''].filter(Boolean).join(', ')),
      esc(R.ago(p.last, R.now(D)))]);
    out.push(mcard('Closest to paying', 'Score: notes 2, days 3, paywall 4, opened Apple’s sheet 10, each plan picked 6, each question 1', mtable(['Person', 'Score', 'What they did', 'Last seen'], rows, ['l', 'l', 'l', 'r']), 'close'));
  }
  // What people told us.
  const fb = arr(D.feedback).slice(0, 5), rv = arr(D.appstore && D.appstore.reviews).slice(0, 5);
  const told = rv.map((r) => `<div class="fb"><div class="fb-top"><b>${'★'.repeat(num(r.rating))}</b> ${esc(r.title || '')} <span class="muted">${esc([r.territory, r.ts].filter(Boolean).join(', '))}</span></div><div class="muted">${esc(r.body || '')}</div></div>`).join('') +
    fb.map((x) => `<div class="fb"><div class="muted">${esc([x.ts, x.v].filter(Boolean).join(', '))}</div><div>${esc(x.message || Object.entries(x.answers || {}).filter(([, v]) => v === false).map(([a]) => 'did not: ' + a.replace(/_/g, ' ')).join(', ') || 'All good')}</div></div>`).join('');
  out.push(mcard('What people told us', 'App Store reviews and feedback in the app, their own words', told || NONE, 'fb'));
  // Countries, languages, devices, iOS.
  const V = D.visitors;
  if (!V) out.push(mcard('Countries', '', '<div class="state">Not live yet.</div>', 'kVisitors cVCountry'));
  else {
    const ppl = V.people || {}, P = plat === 'all' ? num(ppl.iphone) + num(ppl.web) : num(ppl[plat]);
    const C = sumBy(byPlat(V.countries), 'country'), Lg = sumBy(byPlat(V.languages), 'lang'), known = C.filter((x) => x[0] !== '??');
    out.push(mcard('Who they are', 'People active in this period', mtiles([
      ['People', fmt(P), plat === 'all' ? `${fmt(ppl.iphone)} iPhone, ${fmt(ppl.web)} web` : 'active this period'],
      ['Top country', known[0] ? mCountry(known[0][0]) : '', known[0] ? mPct(known[0][1], P) + ' of people' : ''],
      ['Top language', Lg[0] && Lg[0][0] !== '??' ? mLang(Lg[0][0]) : '', Lg[0] ? mPct(Lg[0][1], P) : ''],
    ]), 'kVisitors'));
    const top = C.slice(0, 12).map((x) => x[0]);
    const cv = (c, ch) => mSum(arr(V.countries).filter((r) => r.country === c && r.ch === ch).map((r) => r.people));
    const chans = plat === 'all' ? ['iphone', 'web'] : [plat];
    out.push(mcard('Countries', 'The first 12, people', mtable(['Country'].concat(chans.map((ch) => (ch === 'web' ? 'Web' : 'iPhone'))), top.map((c) => [esc(c === '??' ? 'Unknown (older app versions)' : mCountry(c))].concat(chans.map((ch) => fmt(cv(c, ch)))))), 'cVCountry'));
    const dv = sumBy(byPlat(V.devices), 'device').slice(0, 8), os = arr(V.os).slice(0, 6);
    out.push(mrow(
      mcard('Languages', 'The phone or browser language, people', mbars(Lg.slice(0, 6).map((x) => ({ label: mLang(x[0]), n: x[1] })), 'blue'), 'cVLang', 'bars38'),
      mcard('Devices', 'People', mbars(dv.map((x) => ({ label: R.devName(x[0]), n: x[1] })), 'blue'), 'cVDev', 'bars38'),
      plat !== 'web' ? mcard('iOS versions', 'iPhone, people', mbars(os.map((x) => ({ label: 'iOS ' + x.os, n: num(x.people) })), 'blue'), 'cVOs', 'bars38') : ''));
  }
  // Gifts (switched off on 3 December; the numbers stay).
  const G = D.gifts;
  if (G && plat !== 'web') {
    const t = G.totals || {}, w = G.pro_weeks || {};
    out.push(mcard('Gifts', 'The gift games, switched off on 3 December', mtiles([
      ['Shown to', fmt(t.shown_people), 'people'], ['Played', fmt(t.played), R.people(t.played_people)], ['Pro started', fmt(t.pro_started), fmt(t.pro_waiting) + ' waiting'],
      ['Bought', fmt(t.bought), fmt(t.bought_gift_products) + ' gift products'], ['Pro weeks ended', fmt(w.ended), fmt(w.paid_by_end) + ' paid by the end'],
    ]) + mtable(['Game', 'Shown', 'People', 'Played', 'Closed', 'Bought'], arr(G.by_game).map((g) => [esc(g.game), fmt(g.shown), fmt(g.shown_people), fmt(g.played), fmt(g.closed), fmt(g.bought)])) +
      mtable(['Prize', 'Kind', 'Chance', 'Won', 'Tapped', 'Started', 'Bought'], arr(G.by_prize).map((p) => [esc(p.prize), esc(p.kind), esc(num(p.chance) + '%'), fmt(p.won), fmt(p.tapped), fmt(p.started), fmt(p.bought)]), ['l', 'l']), 'gifts'));
  }
  return out.join('');
};

// ---------- Coming back
MORE['coming-back'] = () => {
  const out = [], V = D.visitors, J = D.paths || {};
  if (V) {
    const ppl = V.people || {}, nw = V.new || {}, P = plat === 'all' ? num(ppl.iphone) + num(ppl.web) : num(ppl[plat]), N = plat === 'all' ? num(nw.iphone) + num(nw.web) : num(nw[plat]);
    const gone = J.gone || {}, opened = mSum(byPlat(J.steps).filter((s) => s.step === 'opened').map((s) => s.people)), g = plat === 'all' ? num(gone.iphone) + num(gone.web) : num(gone[plat]);
    const coh = arr(V.cohorts).filter((c) => arr(c.active).length > 1 && num(c.people) >= 5), w1 = coh.length ? Math.round(coh.reduce((a, c) => a + (100 * num(c.active[1])) / num(c.people), 0) / coh.length) : null;
    out.push(mcard('New and gone', 'People active in this period', mtiles([
      ['New', P ? mPct(N, P) : '', fmt(N) + ' first opened this period'],
      ['Left on day one', opened ? mPct(g, opened) : '', `${fmt(g)} of ${fmt(opened)} never came back after the first day`],
      ['Back the next week', w1 != null ? w1 + '%' : '', `week after first open, groups of 5 or more${together() ? ', ' + together() : ''}`],
    ]), 'kVisitors'));
  }
  // Every week.
  const Rt = arr(D.retention).slice().reverse();
  const cell = (a, b) => { const p = R.pc(a, b); return p == null || !num(b) ? '<span class="muted">None</span>' : `<span class="hc" style="background:rgba(31,127,88,${(0.12 + 0.6 * Math.min(1, p / 40)).toFixed(2)})">${p}%</span>`; };
  if (plat !== 'web') out.push(mcard('Every week', 'iPhone people by the week they first opened the app, newest first', mtable(['Week of', 'New', 'Day 2', 'Day 8', 'Second note in a week'], Rt.map((r) => [esc(mDay(r.week)), fmt(r.installs), cell(r.came_back_d1, r.installs), cell(r.came_back_d7, r.installs), cell(r.second_note_d7, r.installs)])), 'tRet'));
  // Back after a week and a month: the cohorts.
  if (V) {
    const C = arr(V.cohorts).filter((c) => num(c.people) >= 5);
    const rows = C.map((c) => { const a = arr(c.active); return [esc(mDay(c.week))].concat([fmt(c.people)], Array.from({ length: 8 }, (_, i) => { if (i >= a.length) return ''; const p = num(c.people) ? Math.round((100 * num(a[i])) / num(c.people)) : 0; return `<span class="hc" title="${esc(fmt(a[i]))} people" style="background:rgba(31,127,88,${(i ? Math.min(0.9, 0.08 + p / 40) : 0.25).toFixed(2)})">${p}%</span>`; })); });
    out.push(mcard('Back after a week and a month', `Share active in each week after they first opened${together() ? ', ' + together() : ''}. Groups of 5 or more`, C.length ? mtable(['First opened', 'People'].concat(Array.from({ length: 8 }, (_, i) => 'Week ' + i)), rows) : '<div class="state">Not enough first opens yet.</div>', 'vCoh'));
    // Visits and days active.
    const Bk = ['1', '2-3', '4-7', '8+'], chans = plat === 'all' ? ['iphone', 'web'] : [plat];
    const bucketTable = (rows, word) => mtable([word].concat(chans.map((ch) => (ch === 'web' ? 'Web' : 'iPhone'))), Bk.map((b) => [esc(b === '1' ? '1 ' + word.toLowerCase().replace(/s$/, '') : b.replace('-', ' to ').replace('+', ' or more') + ' ' + word.toLowerCase())].concat(chans.map((ch) => fmt((arr(rows).find((x) => x.ch === ch && x.bucket === b) || {}).people)))));
    out.push(mrow(mcard('Visits per person', 'People', bucketTable(V.visits, 'Visits'), 'cVVisits'), mcard('Days active per person', 'People', bucketTable(V.days, 'Days'), 'cVDays')));
    out.push(mcard('When they use it', `Local time${together() ? ', ' + together() : ''}. Darker means more people`, heatGrid(V.hours), 'vHeat vHeatLine'));
  }
  const FE = arr(D.features).filter((x) => num(x.people) > 0).sort((a, b) => num(b.people) - num(a.people)).slice(0, 12);
  if (plat !== 'web') out.push(mcard('Features in use', 'iPhone, people', mbars(FE.map((x) => ({ label: MN.FEAT[x.event] || String(x.event).replace(/_/g, ' '), n: num(x.people) })), 'blue'), 'cFeat', 'bars38'));
  // Journeys.
  const S = arr(J.steps);
  const jr = [['iphone', 'Journey, iPhone', 'funJI jILine'], ['web', 'Journey, web', 'funJW jWLine']].filter(([ch]) => plat === 'all' || plat === ch).map(([ch, title, old]) => {
    const Rr = S.filter((s) => s.ch === ch).sort((a, b) => a.ord - b.ord);
    if (!Rr.length) return mcard(title, '', '<div class="state">Nobody first opened NotoMix here in this period.</div>', old);
    const o = Rr.find((s) => s.step === 'opened'), pw = Rr.find((s) => s.step === 'paywall'), co = Rr.find((s) => s.step === 'checkout'), fn = Rr.find((s) => s.step === 'first_note');
    const line = [fn && o ? mPct(fn.people, o.people) + ' got a first note.' : '', pw && co && num(pw.people) ? mPct(co.people, pw.people) + ' of those who saw the paywall opened checkout.' : ''].filter(Boolean).join(' ');
    return mcard(title, 'New people in this period, with the middle time to each step', mbars(Rr.map((s, i) => ({ label: MN.STEP[s.step] || s.step, n: num(s.people), colour: s.step === 'paid' || s.step === 'trial' ? 'green' : s.ord >= 6 ? 'amber' : ch === 'web' ? 'teal' : 'blue', note: s.median_min != null && i ? mMins(num(s.median_min)) : '' })), null, { total: num(o && o.people) || undefined }) + mline(line), old, 'bars38 notes');
  });
  out.push(mrow(...jr));
  out.push(mcard('The first screens', 'Paths of at least 2 people', sankey(J.links), 'vSankey', 'wide'));
  const ex = sumBy(byPlat(J.exits), 'screen').slice(0, 10);
  out.push(mcard('Every last screen', `The first 10${together() ? ', ' + together() : ''}`, mbars(ex.map((x) => ({ label: R.screenName(x[0]), n: x[1] })), 'red'), 'cVExit', 'bars38'));
  return out.join('');
};
function heatGrid(rows) {
  const m = {}; let top = 1;
  arr(rows).filter((r) => plat === 'all' || !r.ch || r.ch === plat).forEach((r) => { const key = r.dow + '-' + r.h; m[key] = (m[key] || 0) + num(r.people); top = Math.max(top, m[key]); });
  const D7 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let h = '<b></b>' + Array.from({ length: 24 }, (_, i) => `<b class="hh">${i % 3 === 0 ? i : ''}</b>`).join('');
  D7.forEach((d, di) => { h += `<b>${d}</b>`; for (let i = 0; i < 24; i++) { const v = m[di + 1 + '-' + i] || 0; h += `<i title="${d} ${i}:00, ${v} people" style="background:${v ? `rgba(61,99,234,${(0.15 + (0.85 * v) / top).toFixed(2)})` : 'var(--track)'}"></i>`; } });
  const best = Object.entries(m).sort((a, b) => b[1] - a[1])[0];
  return `<div class="heat">${h}</div>` + mline(best ? `Busiest: ${D7[+best[0].split('-')[0] - 1]} around ${best[0].split('-')[1]}:00 local time.` : 'No local times in this period yet.');
}
function sankey(links) {
  const L = byPlat(links).map((l) => Object.assign({}, l));
  if (!L.length) return `<div class="state">No screen paths with at least 2 people yet.${plat === 'iphone' ? ' The iPhone sends screen names only from the newest version.' : ''}</div>`;
  const cols = [...new Set(L.flatMap((l) => [l.n, l.n + 1]))].sort((a, b) => a - b), W = Math.max(640, cols.length * 190), H = 360, nw = 12;
  const nodes = {};
  L.forEach((l) => { const a = l.n + '|' + l.from, b = l.n + 1 + '|' + l.to; nodes[a] = nodes[a] || { c: l.n, name: l.from, in: 0, out: 0 }; nodes[b] = nodes[b] || { c: l.n + 1, name: l.to, in: 0, out: 0 }; nodes[a].out += num(l.people); nodes[b].in += num(l.people); });
  const byCol = {};
  Object.entries(nodes).forEach(([key, n]) => { n.v = Math.max(n.in, n.out); (byCol[n.c] = byCol[n.c] || []).push([key, n]); });
  const tot = Math.max(...Object.values(byCol).map((a) => a.reduce((s, x) => s + x[1].v, 0))), sc = (H - 20 - 8 * 6) / Math.max(1, tot);
  Object.values(byCol).forEach((a) => { a.sort((x, y) => y[1].v - x[1].v); let y = 10; a.forEach(([, n]) => { n.y = y; n.h = Math.max(3, n.v * sc); n.x = 10 + cols.indexOf(n.c) * ((W - 160) / Math.max(1, cols.length - 1)); n.oy = n.y; n.iy = n.y; y += n.h + 8; }); });
  let s = `<div class="tbl-wrap"><svg class="sk" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="The first screens">`;
  L.sort((a, b) => b.people - a.people).forEach((l, i) => {
    const a = nodes[l.n + '|' + l.from], b = nodes[l.n + 1 + '|' + l.to], w = Math.max(1.5, num(l.people) * sc);
    const x1 = a.x + nw, y1 = a.oy + w / 2, x2 = b.x, y2 = b.iy + w / 2; a.oy += w; b.iy += w; const mx = (x1 + x2) / 2;
    s += `<path d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" stroke="${l.ch === 'web' ? '#1BA39C' : '#3D63EA'}" stroke-opacity=".35" stroke-width="${w}" fill="none"><title>${esc(R.screenName(l.from))} to ${esc(R.screenName(l.to))}: ${esc(l.people)} people</title></path>`;
  });
  Object.values(nodes).forEach((n) => { s += `<rect x="${n.x}" y="${n.y}" width="${nw}" height="${n.h}" rx="3" fill="#3D63EA"/><text class="skt" x="${n.x + nw + 5}" y="${n.y + Math.min(n.h, 22) / 2 + 4}">${esc(R.screenName(n.name))} <tspan class="n">${n.v}</tspan></text>`; });
  return s + '</svg></div>';
}

// ---------- Growth
MORE.growth = () => {
  const out = [], k = D.kpis || {}, P = k.prev || null, IN = D.installs || {}, AS = D.appstore || {}, AST = AS.totals || {}, W = D.web || {}, WK = W.kpis || {};
  const last7 = mSum(arr(IN.daily).slice(-7).map((r) => r.installs)), prev7 = mSum(arr(IN.daily).slice(-14, -7).map((r) => r.installs));
  const ratings = arr(AS.ratings), nRat = mSum(ratings.map((r) => r.count));
  const avg = nRat ? '★ ' + (ratings.reduce((a, r) => a + num(r.rating) * num(r.count), 0) / nRat).toFixed(1) : '';
  out.push(mcard('Growth at a glance', R.period(D).replace(/^./, (c) => c.toUpperCase()), mtiles([
    plat !== 'web' ? ['New people', fmt(k.new_installs), 'opened the app', change(k.new_installs, P && P.new_installs)] : null,
    plat !== 'web' ? ['This week', fmt(last7), prev7 ? `${last7 >= prev7 ? 'up from ' : 'down from '}${fmt(prev7)} the week before` : '', change(last7, prev7 || null)] : null,
    plat !== 'web' ? ['App Store downloads', fmt(AST.downloads), fmt(AST.redownloads) + ' downloaded again'] : null,
    plat !== 'iphone' ? ['Website visitors', fmt(WK.people), fmt(WK.signed_in) + ' signed in'] : null,
    plat !== 'web' ? ['Rating', avg, fmt(nRat) + ' ratings'] : null,
  ]), 'kGrowth'));
  if (plat !== 'web') {
    const days = [...new Set([...arr(IN.daily).map((x) => x.day), ...arr(AS.daily).map((x) => x.day)])].sort();
    const by = (rows, key) => { const m = {}; arr(rows).forEach((r) => { m[r.day] = r[key]; }); return days.map((d) => (m[d] ?? null)); };
    out.push(mcard('New people per day', 'Opened the app, and App Store downloads', mcharts(days.map(mDay), [{ name: 'Opened the app', data: by(IN.daily, 'installs'), colour: 'blue' }, { name: 'App Store downloads', data: by(AS.daily, 'downloads'), colour: 'blue' }]), 'cInstalls'));
    const C = arr(AS.countries).filter((c) => num(c.downloads) > 0).slice(0, 10);
    out.push(mrow(
      mcard('Downloads by country', 'App Store, the first 10', mbars(C.map((c) => ({ label: mCountry(c.country), n: num(c.downloads) })), 'blue'), 'cCountries', 'bars38'),
      mcard('Ratings and reviews', avg ? `${avg} from ${fmt(nRat)} ratings` : 'App Store', mtable(['Country', 'Rating', 'Ratings', 'Version'], ratings.map((r) => [esc(mCountry(r.country)), '★ ' + num(r.rating).toFixed(1), fmt(r.count), esc(r.version || '')]), ['l']) +
        arr(AS.reviews).slice(0, 5).map((r) => `<div class="fb"><div class="fb-top"><b>${'★'.repeat(num(r.rating))}</b> ${esc(r.title || '')} <span class="muted">${esc([r.territory, r.ts].filter(Boolean).join(', '))}</span></div><div class="muted">${esc(r.body || '')}</div></div>`).join(''), 'tRatings')));
  }
  if (plat !== 'iphone') {
    const Wf = W.funnel || {};
    out.push(mcard('The whole website funnel', 'People, from landing to paying', mfunnel([['Visited', Wf.landed], ['Opened Sign in', Wf.signin_page], ['Signed in', Wf.signed_in], ['Used AI', Wf.used_ai], ['Saw Pro', Wf.saw_plans], ['Paid', Wf.bought]], 'teal'), 'funWeb', 'bars38'));
    const Sx = D.sources;
    if (Sx) {
      const F = arr(Sx.first), tot = mSum(F.map((x) => x.visitors));
      const name = (x) => esc(MN.SRC[x.source] || String(x.source).replace(/_/g, '.')) + (x.campaign && x.campaign !== '-' ? ` <span class="muted">${esc(x.source === 'notomix_site' ? x.campaign : MN.ECAMP[x.campaign] || x.campaign)}</span>` : '');
      const back = arr(Sx.touches).filter((t) => t.source !== 'direct');
      out.push(mcard('Every source', 'New web visitors by where they first came from', mtable(['Came from', 'How', 'Visitors', 'Signed in', 'Started a trial', 'Paid'], F.map((x) => [name(x), esc(x.medium === 'none' || x.medium === 'internal' ? '' : x.medium || ''), `${fmt(x.visitors)} <span class="muted">${R.pc(x.visitors, tot)}%</span>`, fmt(x.signed_in), fmt(x.trial), fmt(x.paid)]), ['l', 'l']) +
        mline(back.length ? 'All visits from each source this period, returning visitors included: ' + back.map((t) => (MN.SRC[t.source] || t.source) + ' ' + fmt(t.visits)).join(', ') : ''), 'tSources sourcesLine'));
    }
  }
  // Apple Ads in detail.
  const AD = D.ads || {}, ADT = AD.totals || {};
  if (plat !== 'web') {
    const camp = arr(AD.campaigns);
    out.push(mcard('Ads by campaign', num(ADT.spend) ? `${mUsd(ADT.spend)} spent, ${fmt(ADT.installs)} installs, ${fmt(ADT.taps)} taps, ${mPct(ADT.taps, ADT.impressions)} of views` : 'No Apple Ads spend in this period', mtable(['Campaign', 'State', 'Countries', 'Budget', 'Spend', 'Views', 'Taps', 'Installs'], camp.map((c) => [esc(c.name), esc(String(c.state || '').toLowerCase().replace(/^./, (x) => x.toUpperCase())), esc(c.countries || ''), mUsd(c.budget), mUsd2(c.spend), fmt(c.impressions), fmt(c.taps), fmt(c.installs)]), ['l', 'l', 'l']), 'kAds tCampaigns'));
    out.push(mrow(
      mcard('Keywords', 'The first 30', mtable(['Keyword', 'Match', 'Spend', 'Taps', 'Installs'], arr(AD.keywords).map((x) => [esc(x.keyword), esc(String(x.match || '').toLowerCase()), mUsd2(x.spend), fmt(x.taps), fmt(x.installs)]), ['l', 'l'], 10), 'tKeywords'),
      mcard('What people searched', 'The first 30', mtable(['Search', 'Spend', 'Taps', 'Installs'], arr(AD.searchterms).map((x) => [esc(x.term), mUsd2(x.spend), fmt(x.taps), fmt(x.installs)]), ['l'], 10), 'tSearch')));
    const AT = D.ad_terms || {};
    out.push(mrow(
      mcard('Search terms to block', 'Spend with no install', mtable(['Search', 'Taps', 'Spend'], arr(AT.block).map((x) => [esc(x.term), fmt(x.taps), mUsd2(x.spend)])), 'tBlock'),
      mcard('Search terms to add as exact', 'Installs from a broad match', mtable(['Search', 'Installs', 'Spend'], arr(AT.promote).map((x) => [esc(x.term), fmt(x.installs), mUsd2(x.spend)])), 'tPromote')));
  }
  // Every email campaign.
  const E = D.emails;
  if (!E) out.push(mcard('Every email campaign', '', '<div class="state">Not live yet.</div>', 'kEmails tEmails tEmailClicks emailsLine'));
  else {
    const C = arr(E.campaigns), Wn = E.window || {}, O = E.optouts || {}, tot = (key) => mSum(C.map((x) => x[key]));
    const K = E.clicks, sent = (c) => mSum(C.filter((x) => x.campaign === c).map((x) => x.sent)), src = O.by_source || {};
    out.push(mcard('Every email campaign', 'Offer emails, iPhone and web together', mtiles([
      ['Sent, all time', fmt(tot('sent')), fmt(tot('failed')) + ' failed'], ['Sent this period', fmt(Wn.sent), fmt(Wn.failed) + ' failed'],
      ['Unsubscribed', fmt(O.total), fmt(Wn.optouts) + ' this period'], ['Apple hidden addresses', fmt(tot('relay')), 'forwarded by Apple'],
    ]) + mtable(['Group', 'Language', 'Sent', 'Failed', 'Apple hidden', 'Last sent (Dubai)'], C.map((x) => [esc(MN.ECAMP[x.campaign] || x.campaign), x.lang === 'ar' ? 'Arabic' : x.lang === 'en' ? 'English' : esc(x.lang || 'Other'), fmt(x.sent), fmt(x.failed), fmt(x.relay), esc(mWhen(x.last))]), ['l', 'l']) +
      (K && K.length ? '<div class="rule"></div>' + mtable(['Group', 'Opened the link', 'Saw Plans', 'Started checkout', 'Bought', 'Last click (Dubai)'], K.map((x) => [esc(MN.ECAMP[x.campaign] || x.campaign), `${fmt(x.people)}${sent(x.campaign) ? ` <span class="muted">${R.pc(x.people, sent(x.campaign))}% of sent</span>` : ''}${num(x.clicks) > num(x.people) ? ` <span class="muted">${fmt(x.clicks)} clicks</span>` : ''}`, fmt(x.saw_plans), fmt(x.checkout), fmt(x.bought), esc(mWhen(x.last))]), ['l', 'l']) : mline(K ? 'Nobody has opened an email link yet.' : '')) +
      mline(num(O.total) ? 'Unsubscribed by: ' + Object.keys(src).map((key) => (key === 'link' ? 'the email link' : key) + ' ' + fmt(src[key])).join(', ') : 'Nobody has unsubscribed.'), 'kEmails tEmails tEmailClicks emailsLine'));
  }
  return out.join('');
};
