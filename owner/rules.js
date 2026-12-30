// Rules that write the owner page (PROMPT.md section 6): plain functions over the server's answer,
// with tests in the private NotoMix repo. The only fixed numbers here are the goals, the version
// that first had the simple screens, and the thresholds the old page's rules already used.
(function (root) {
  'use strict';
  const R = {};
  // Goals: reached is green, from 75 percent of the goal amber ("Close"), below that red ("Far off").
  R.GOALS = { firstNote: 40, backNextDay: 15, organize: 95 };
  // The first app version with the simple screens; versions before it are "Until now".
  R.SIMPLE_VERSION = '2.5';
  R.TOO_FEW = 20;
  const TZ = 'Asia/Dubai';
  const DAY = 86400000, HOUR = 3600000;

  R.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  R.num = (v) => { const n = Number(v || 0); return Number.isFinite(n) ? n : 0; };
  // A list from the server, or an empty one when it sent something else.
  const arr = (v) => (Array.isArray(v) ? v : []);
  R.arr = arr;
  R.fmt = (v) => { v = R.num(v); return v >= 10000 ? (v / 1000).toFixed(v >= 100000 ? 0 : 1) + 'k' : v.toLocaleString('en-US'); };
  R.pc = (a, b) => (R.num(b) ? Math.round((100 * R.num(a)) / R.num(b)) : null);
  R.people = (n) => (R.num(n) === 1 ? '1 person' : R.fmt(n) + ' people');
  R.usd = (v) => { v = R.num(v); return '$' + (v < 10 ? v.toFixed(2) : Math.round(v).toLocaleString('en-US')); };
  // A monthly amount: whole dollars when it is whole, "$0" when nothing.
  R.month = (v) => { v = R.num(v); return Number.isInteger(v) ? '$' + v.toLocaleString('en-US') : R.usd2(v); };
  R.usd2 = (v) => '$' + R.num(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const date = (t) => (t ? new Date(String(t).length === 10 ? t + 'T12:00:00Z' : t) : null);
  R.day = (t) => (t ? date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: TZ }) : 'Not recorded');
  R.time = (t) => date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
  // "Now" is the moment the numbers were copied, so the page reads the same whenever it is opened.
  R.now = (D) => (D && D.refreshed_at ? date(D.refreshed_at).getTime() : Date.now());
  R.ago = (t, now) => {
    if (!t) return 'never';
    const m = Math.round((now - date(t).getTime()) / 60000);
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago';
  };
  // App versions in number order: 2.10 comes after 2.9.
  R.vcmp = (a, b) => {
    const x = String(a || '0').split('.').map(Number), y = String(b || '0').split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
    return 0;
  };

  R.updatedLine = (D) => (D && D.refreshed_at ? `Updated ${R.day(D.refreshed_at)}, ${R.time(D.refreshed_at)}` : 'Not updated yet');

  // Goal state for a share against its goal.
  R.goal = (share, goal) => {
    if (share == null) return { colour: 'grey', word: 'Too few to say' };
    if (share >= goal) return { colour: 'green', word: 'Goal reached' };
    if (share >= goal * 0.75) return { colour: 'amber', word: 'Close' };
    return { colour: 'red', word: 'Far off' };
  };

  // Words for a period: "since 2.0", "in the last 7 days".
  const PERIOD = { since2: 'since 2.0', '24h': 'in the last 24 hours', '7d': 'in the last 7 days', '30d': 'in the last 30 days' };
  R.period = (D) => PERIOD[D && D.window] || PERIOD.since2;
  const range = (from, to) => {
    if (!from || !to) return '';
    const a = R.day(from), b = R.day(to);
    if (a === b) return a;
    const [ad, am] = a.split(' '), [, bm] = b.split(' ');
    return am === bm ? `${ad} to ${b}` : `${a} to ${b}`;
  };

  // Reasons as a part of a sentence: "Top reason: the server was unavailable".
  const REASON = {
    server_unavailable: 'the server was unavailable', network: 'there was no connection', invalid_input: 'the input could not be read',
    ondevice_failed: 'the phone could not transcribe', no_speech: 'nothing was heard', audio_missing: 'the recording was missing',
    quota_exceeded: 'no plan or the limit was reached', too_large: 'the file was too large', timeout: 'it took too long',
  };
  R.reasonSentence = (e) => REASON[e] || String(e || 'unknown').replace(/_/g, ' ');
  // Reasons as a name, from the old page (ERN), without dashes.
  const ERN = {
    network: 'No connection', server_unavailable: 'Server unavailable', quota_exceeded: 'Free notes used up', invalid_input: 'Unreadable or too many tries',
    audio_missing: 'Recording missing', no_speech: 'Nothing heard', silent_local: 'Silent recording', ondevice_failed: 'Phone transcription failed',
    ondevice_unavailable: 'Phone transcription unavailable', ondevice_crashed: 'Phone transcription crashed', too_large: 'File too large',
    cloud_unreachable: 'Server unreachable', interrupted: 'Interrupted', minutes_exhausted: 'Meeting minutes used up', plan_excludes: 'Not in their plan',
    rate_limited: 'Too many at once', mic_start: 'Microphone would not start', mic_denied: 'Microphone not allowed',
  };
  R.errName = (e) => ERN[e] || String(e || 'unknown').replace(/_/g, ' ');
  // Problem names on the Problems page.
  const PNAME = { network: 'No network', server_unavailable: 'Server unavailable', mic_start: 'Microphone did not start', no_products: 'Prices did not load', too_large: 'File too large' };
  const pname = (e) => { const n = PNAME[e] || R.errName(e); return n.charAt(0).toUpperCase() + n.slice(1); };
  // Errors that stop a note or a payment (section 6, Not fixed). A person's own connection never does.
  const BLOCKS = new Set(['server_unavailable', 'cloud_unreachable', 'audio_missing', 'ondevice_failed', 'ondevice_crashed', 'ondevice_unavailable', 'mic_start', 'no_products', 'invalid_input']);
  const PAYMENT = new Set(['no_products']);

  R.DEV = {
    'iPhone12,1': 'iPhone 11', 'iPhone12,3': 'iPhone 11 Pro', 'iPhone12,5': 'iPhone 11 Pro Max', 'iPhone12,8': 'iPhone SE (2nd gen)', 'iPhone13,1': 'iPhone 12 mini',
    'iPhone13,2': 'iPhone 12', 'iPhone13,3': 'iPhone 12 Pro', 'iPhone13,4': 'iPhone 12 Pro Max', 'iPhone14,4': 'iPhone 13 mini', 'iPhone14,5': 'iPhone 13',
    'iPhone14,2': 'iPhone 13 Pro', 'iPhone14,3': 'iPhone 13 Pro Max', 'iPhone14,6': 'iPhone SE (3rd gen)', 'iPhone14,7': 'iPhone 14', 'iPhone14,8': 'iPhone 14 Plus',
    'iPhone15,2': 'iPhone 14 Pro', 'iPhone15,3': 'iPhone 14 Pro Max', 'iPhone15,4': 'iPhone 15', 'iPhone15,5': 'iPhone 15 Plus', 'iPhone16,1': 'iPhone 15 Pro',
    'iPhone16,2': 'iPhone 15 Pro Max', 'iPhone17,1': 'iPhone 16 Pro', 'iPhone17,2': 'iPhone 16 Pro Max', 'iPhone17,3': 'iPhone 16', 'iPhone17,4': 'iPhone 16 Plus',
    'iPhone17,5': 'iPhone 16e', 'iPhone18,1': 'iPhone 17 Pro', 'iPhone18,2': 'iPhone 17 Pro Max', 'iPhone18,3': 'iPhone 17', 'iPhone18,4': 'iPhone Air',
  };
  R.devName = (d) => {
    if (!d || d === '?') return 'an unknown phone';
    if (R.DEV[d]) return R.DEV[d];
    if (/^iPad/.test(d)) return `iPad (${d})`;
    const w = /^web\.([^.]+)\.(.+)$/.exec(d);
    return w ? `Web, ${w[1]} on ${w[2]}` : d;
  };
  const DOOR = {
    // The design's names (COPY.md, OD03Money) for the four doors it shows; the old page's for the rest.
    upgrade: 'Upgrade', record_limit: 'Recording limit', now_pro: 'Now Pro', onboarding_first_note: 'After the first note', settings_plan: 'Settings, plan',
    meeting_organize: 'Meeting minutes used up', capture_paused: 'Paused capture', after_notes: 'After the third note', today_banner: 'Today banner',
    polish: 'Polish', onboarding: 'End of onboarding', upload_limit: 'File too long', more_minutes: 'More minutes', win_back: 'Next day reminder',
  };
  const WEBDOOR = {
    'trial.talk': 'Talk (voice note)', 'trial.type': 'Typed note', 'trial.file': 'Upload a file', 'trial.ask': 'Ask', 'trial.meeting': 'Meeting',
    'trial.lecture': 'Lecture', 'trial.study': 'Study', 'plans.page': 'Plans page', 'plans.money': 'Money', 'plans.search': 'Search', 'plans.ideas': 'Ideas',
    'plans.calendar': 'Calendar', onboarding: 'End of onboarding',
  };
  R.webDoorName = (d) => WEBDOOR[d] || String(d || 'unknown').replace(/[._]/g, ' ');
  R.doorName = (d) => DOOR[d] || (/^gate_/.test(d || '') ? 'Pro feature: ' + d.slice(5).replace(/_/g, ' ') : String(d || '').replace(/_/g, ' '));
  const ONBN = {
    hi: 'Hello', name: 'Name', fills: 'What fills the day', help: 'What to help with', way: 'How they capture', routine: 'Routine', keep: 'What to keep',
    prayer: 'Prayer times', style: 'Planning style', remind: 'Reminders', voice: 'Try voice', setup: 'Setup ready', day: 'Their day', promises: 'Trial promises', paywall: 'Paywall',
  };
  const COUNTRY = { SA: 'Saudi Arabia', EG: 'Egypt', AE: 'the UAE', US: 'the United States', KZ: 'Kazakhstan', UZ: 'Uzbekistan', QA: 'Qatar', KW: 'Kuwait', FR: 'France', IN: 'India', CZ: 'Czechia', GB: 'the United Kingdom', DE: 'Germany', JO: 'Jordan', BH: 'Bahrain', OM: 'Oman' };
  const A3 = { SAU: 'SA', EGY: 'EG', ARE: 'AE', USA: 'US', KAZ: 'KZ', UZB: 'UZ', QAT: 'QA', KWT: 'KW', FRA: 'FR', IND: 'IN', CZE: 'CZ', GBR: 'GB', DEU: 'DE', JOR: 'JO', BHR: 'BH', OMN: 'OM' };
  const country = (c) => COUNTRY[A3[c] || c] || c;

  const paying = (D, plat) => {
    const r = D.revenue || {}, a = R.num(r.apple && r.apple.paying), w = R.num(r.web && r.web.paying);
    return plat === 'iphone' ? a : plat === 'web' ? w : a + w;
  };
  const step = (D, s) => { const x = arr(D.onboarding).find((o) => o.step === s); return x ? R.num(x.installs) : 0; };
  const outcomes = (D) => (D.quality && D.quality.outcomes) || {};
  // Retention from finished weeks only: a week counts once it started more than 8 days before the numbers were copied.
  R.finishedWeeks = (D) => {
    const cut = R.now(D) - 8 * DAY;
    const w = arr(D.retention).filter((r) => date(r.week).getTime() < cut);
    return { installs: w.reduce((a, r) => a + R.num(r.installs), 0), d1: w.reduce((a, r) => a + R.num(r.came_back_d1), 0), d7: w.reduce((a, r) => a + R.num(r.came_back_d7), 0) };
  };

  R.overview = (D, plat) => {
    const k = D.kpis || {};
    const newP = R.num(k.new_installs), act = R.num(k.activated), pay = paying(D, plat);
    let title;
    if (newP < R.TOO_FEW) title = 'Too few people to say yet';
    else {
      const first = act ? `1 in ${Math.max(1, Math.round(newP / act))} gets a first note.` : 'Nobody gets a first note yet.';
      title = `${first} ${pay ? `${R.people(pay)} ${pay === 1 ? 'pays' : 'pay'}.` : 'Nobody pays yet.'}`;
    }
    const short = `${R.fmt(newP)} new ${newP === 1 ? 'person' : 'people'} ${R.period(D)}`;
    const subtitle = short + (D.since && D.refreshed_at ? `, ${range(D.since, D.refreshed_at)}` : '');
    const funnel = [
      ['app_first_open', 'Opened the app'], ['onboarding_get_started', 'Tapped Get started'], ['capture_chosen', 'Chose talk or type'],
      ['process_note_result_success', 'First note organized'], ['first_note_saved', 'Saved it'],
    ].map(([key, label]) => ({ key, label, n: step(D, key) }));
    return { title, subtitle, short, funnel: funnel[0].n ? funnel : [] };
  };

  // ---------- Stage 5 (the migration of 30 December): fills the fields the pages read
  // from the server's new keys. Only fills what is missing; nothing the older
  // functions send is changed, so the page works the same before the migration runs.
  R.fill = (D) => {
    if (!D || typeof D !== 'object') return D;
    const L = D.last_seen && typeof D.last_seen === 'object' ? D.last_seen : null;
    const keep = (o, k, v) => { if (o && o[k] == null && v != null) o[k] = v; };
    if (L) {
      const q = D.quality || {};
      arr(L.refusals).forEach((x) => {
        const r = arr(q.server_refusals).find((y) => y.error === x.error);
        if (r) { keep(r, 'last', x.last); keep(r, 'v', x.v); }
      });
      if (L.web_failed && D.paywall_web) {
        keep(D.paywall_web, 'failed_last', L.web_failed.last);
        // "none" means the website sent no reason (before 17 December): not a reason to show.
        const rs = arr(L.web_failed.reasons).filter((r) => r && r.reason && r.reason !== 'none');
        keep(D.paywall_web, 'failed_reasons', rs.length ? rs : null);
      }
      const nf = arr(D.attention).find((a) => a.kind === 'note_failures');
      if (nf && L.note_failures) { keep(nf, 'last', L.note_failures.last); keep(nf, 'v', L.note_failures.v); }
      if (D.meetings && L.meetings_failed) { keep(D.meetings, 'failed_last', L.meetings_failed.last); keep(D.meetings, 'failed_v', L.meetings_failed.v); }
    }
    const PM = D.people_more && typeof D.people_more === 'object' ? D.people_more : null;
    if (PM) {
      const put = (rows, extra) => {
        if (!extra) return;
        const by = {};
        Object.keys(extra).forEach((k) => { by[String(k).toUpperCase()] = extra[k]; });
        arr(rows).forEach((p) => {
          const x = p && by[String(p.id || '').toUpperCase()];
          if (!x) return;
          Object.keys(x).forEach((k) => keep(p, k, x[k]));
          // A reminder kept in any of the ways the app asks, not only the first ask.
          if (x.reminder_set) p.reminders = true;
        });
      };
      put(D.people, PM.iphone);
      put(D.web && D.web.people, PM.web);
    }
    return D;
  };

  // ---------- Did the last release help? (versions, section 7)
  // Adds up the versions before and from the first version with the simple screens.
  R.release = (D) => {
    if (!Array.isArray(D.versions)) return { live: false };
    const sum = (rows) => rows.reduce((a, r) => {
      for (const k of ['new', 'first', 'eligible', 'back', 'ended', 'organized', 'trials']) a[k] += R.num(r[k]);
      return a;
    }, { new: 0, first: 0, eligible: 0, back: 0, ended: 0, organized: 0, trials: 0 });
    const before = sum(D.versions.filter((v) => R.vcmp(v.v, R.SIMPLE_VERSION) < 0));
    const after = sum(D.versions.filter((v) => R.vcmp(v.v, R.SIMPLE_VERSION) >= 0));
    const cell = (g, a, b, isCount) => {
      if (g.new < R.TOO_FEW) return { waiting: true };
      if (isCount) return { text: R.fmt(a) };
      const p = R.pc(a, b);
      return p == null ? { text: 'Nothing yet', muted: true } : { text: p + '%' };
    };
    const rows = [
      ['First note', (g) => cell(g, g.first, g.new)],
      ['Back the next day', (g) => cell(g, g.back, g.eligible)],
      ['Notes that organize', (g) => cell(g, g.organized, g.ended)],
      ['Free days started', (g) => cell(g, g.trials, 0, true)],
    ].map(([label, f]) => ({ label, before: f(before), after: f(after) }));
    return { live: true, rows, waiting: after.new < R.TOO_FEW, before, after };
  };

  // ---------- Goals
  R.goals = (D, plat) => {
    const k = D.kpis || {}, o = outcomes(D);
    const g = (label, a, b, goal, title) => {
      const share = R.num(b) >= R.TOO_FEW ? R.pc(a, b) : null;
      return { label, a: R.num(a), b: R.num(b), goal, share, state: R.goal(share, goal), title };
    };
    const ret = R.finishedWeeks(D);
    const reached = R.num(o.organized) + R.num(o.failed);
    const r = D.revenue || {}, at = R.num(r.apple && r.apple.trials), wt = R.num(r.web && r.web.trials);
    const trials = plat === 'iphone' ? at : plat === 'web' ? wt : at + wt;
    const running = arr(D.trial_list && D.trial_list.rows).filter((t) => t.ends_at && (!t.state || t.state === 'running' || t.state === 'renewal_off') && date(t.ends_at).getTime() > R.now(D));
    let ends = '';
    if (running.length && plat !== 'web') {
      const soonest = running.reduce((m, t) => (date(t.ends_at) < date(m.ends_at) ? t : m), running[0]);
      const sameDay = running.filter((t) => R.day(t.ends_at) === R.day(soonest.ends_at)).length;
      ends = `${sameDay === 1 ? 'One ends' : sameDay + ' end'} on ${R.day(soonest.ends_at)}.`;
    }
    const where = plat === 'web' ? 'web' : plat === 'iphone' || !wt ? 'App Store' : '';
    const pay = paying(D, plat);
    return {
      firstNote: g('Get a first note', k.activated, k.new_installs, R.GOALS.firstNote),
      backNextDay: g('Back the next day, iPhone', ret.d1, ret.installs, R.GOALS.backNextDay),
      organize: g('Notes that organize', o.organized, reached, R.GOALS.organize),
      paying: {
        label: 'Paying', n: pay, trials, mrr: plat === 'iphone' ? R.num(r.apple && r.apple.mrr) : plat === 'web' ? R.num(r.web && r.web.mrr) : R.num(r.mrr),
        state: pay ? { colour: 'green', word: 'Good' } : { colour: 'red', word: 'Nobody yet' },
        lines: trials ? [`${R.fmt(trials)} ${where ? where + ' ' : ''}${trials === 1 ? 'trial' : 'trials'} so far.`, ends].filter(Boolean) : ['No trials yet.'],
      },
    };
  };

  // ---------- problems and their state (section 6)
  // Not fixed: stops someone from making a note or paying, seen in the last 3 days or last seen unknown.
  // Looks fixed: not seen for 14 days, or only on versions older than the newest two.
  // Watch: everything between. A person's own connection is never more than Watch.
  R.problemState = (p, now) => {
    const age = p.last ? (now - date(p.last).getTime()) / DAY : null;
    if (age != null && age >= 14) return 'green';
    if (p.oldOnly) return 'green';
    if (p.ownConnection) return 'amber';
    if (p.blocks && (age == null || age <= 3)) return 'red';
    return 'amber';
  };

  // The newest two app versions people use.
  R.newestTwo = (D) => {
    const vs = new Set();
    arr(D.audience && D.audience.versions).forEach((v) => v.v && vs.add(v.v));
    arr(D.ios_ui && D.ios_ui.versions).forEach((v) => v.version && vs.add(v.version));
    return [...vs].sort((a, b) => R.vcmp(b, a)).slice(0, 2);
  };

  // Every problem, sorted by state, then by what hurts people now (the owner's choice, 30 December:
  // the design's order), then people, then times. "hurt" is the Do these first score for the
  // three that block people now; then slow notes, note errors, payment errors, limits, meetings, the website.
  R.problemList = (D) => {
    const now = R.now(D), out = [];
    const q = D.quality || {};
    const newest = R.newestTwo(D);
    const detail = arr(D.errors_detail);
    const versionsOf = (event, error) => [...new Set(detail.filter((x) => x.error === error && (!event || x.event === event)).map((x) => x.v).filter(Boolean))];

    const quota = arr(q.server_refusals).find((r) => r.error === 'quota_exceeded');
    if (quota && R.num(quota.n)) out.push({ key: 'quota', hurt: 130, name: 'Refused, no plan or limit reached', people: R.num(quota.people), times: R.num(quota.n), last: quota.last || null, v: quota.v || null, blocks: true,
      todo: 'Check that nobody was stopped during their free days.', link: 'people' });
    const webFailed = R.num(D.paywall_web && D.paywall_web.failed);
    if (webFailed) {
      const ch = arr(D.buyers && D.buyers.paywall && D.buyers.paywall.channels).find((c) => c.ch === 'web');
      out.push({ key: 'web_checkout', hurt: 120, name: 'Web checkout fails', people: ch ? R.num(ch.failed) : null, times: webFailed, last: (D.paywall_web && D.paywall_web.failed_last) || null,
        reasons: (D.paywall_web && D.paywall_web.failed_reasons) || null, blocks: true, todo: 'Open the attempts under Money and check the error Paddle gave.', link: 'money' });
    }
    const nf = arr(D.attention).find((a) => a.kind === 'note_failures');
    if (nf && R.num(nf.failed)) out.push({ key: 'notes_failed', hurt: 110, name: 'Notes that failed, all reasons', people: R.num(nf.people), times: R.num(nf.failed), last: nf.last || null, reasons: arr(nf.reasons), blocks: true,
      todo: 'Fix the top reason first.', link: 'first-note' });

    // Slow notes: the slowest 1 in 20 process-note calls, when they take longer than 30 seconds.
    const pn = arr(q.functions).find((f) => f.fn === 'process-note');
    if (pn && R.num(pn.p95_ms) > 30000) out.push({ key: 'slow', hurt: 100, name: `Slowest 1 in 20 notes take ${Math.round(R.num(pn.p95_ms) / 1000)} seconds`, people: null, times: null, last: null, blocks: false,
      todo: 'Look at Server under More numbers: which step of process-note is slow.', link: 'problems' });

    // Errors seen in the app, one row per reason.
    const kinds = {};
    arr(D.errors_kinds).forEach((e) => {
      if (!e.error || e.error === 'quota_exceeded') return;
      const k = kinds[e.error] || (kinds[e.error] = { error: e.error, events: [], n: 0, people: 0, last: null });
      k.events.push(e.event); k.n += R.num(e.n); k.people = Math.max(k.people, R.num(e.people));
      if (e.last && (!k.last || date(e.last) > date(k.last))) k.last = e.last;
    });
    Object.values(kinds).forEach((k) => {
      const vs = [...new Set(k.events.flatMap((ev) => versionsOf(ev, k.error)))];
      const oldOnly = vs.length > 0 && newest.length === 2 && vs.every((v) => R.vcmp(v, newest[1]) < 0);
      out.push({ key: 'err_' + k.error, hurt: PAYMENT.has(k.error) ? 45 : 50, name: pname(k.error), people: k.people, times: k.n, last: k.last,
        blocks: BLOCKS.has(k.error), ownConnection: k.error === 'network', oldOnly, onlyOn: oldOnly ? vs.sort(R.vcmp) : null,
        todo: k.error === 'network' ? 'Nothing to fix on our side unless it grows: their own connection was down.' : 'Open Every error under More numbers and read the detail of the newest ones.', link: 'problems' });
    });

    // Notes the server turned away, other than the plan and limit refusals above.
    arr(q.server_refusals).forEach((r) => {
      if (r.error === 'quota_exceeded' || !R.num(r.n)) return;
      out.push({ key: 'ref_' + r.error, hurt: 40, name: pname(r.error), people: R.num(r.people), times: R.num(r.n), last: r.last || null, blocks: false,
        todo: 'A limit, not a bug: check the limit is right for their plan.', link: 'problems' });
    });

    // Meetings that could not be transcribed.
    const jobs = (D.meetings && D.meetings.jobs) || {};
    const total = Object.values(jobs).reduce((a, b) => a + R.num(b), 0);
    const failed = Object.entries(jobs).filter(([k]) => / failed$/.test(k)).reduce((a, [, n]) => a + R.num(n), 0);
    if (failed) out.push({ key: 'meetings', hurt: 30, name: 'Meeting not transcribed', people: null, times: null, timesText: `${R.fmt(failed)} of ${R.fmt(total)}`, last: D.meetings.failed_last || null, blocks: false,
      todo: 'Check the meeting parts that failed: the provider and the error.', link: 'problems' });

    // Errors on the website.
    arr(D.web && D.web.errors).forEach((e) => {
      if (!R.num(e.n)) return;
      out.push({ key: 'web_' + e.screen + '_' + e.kind, hurt: 20, name: `Website: ${String(e.kind || 'error').replace(/_/g, ' ')} on ${e.screen || 'a page'}`, people: R.num(e.people), times: R.num(e.n), last: e.last || null, blocks: false,
        todo: 'Open the screen on the website and check the console.', link: 'problems' });
    });

    // The same reason from the app and from the server: name the server's row so the two can be told apart.
    out.forEach((p) => {
      if (p.key.startsWith('ref_') && out.some((o) => o !== p && o.name === p.name)) p.name = 'Server turned away: ' + p.name.charAt(0).toLowerCase() + p.name.slice(1);
    });
    out.forEach((p) => {
      // Times with no person behind them (not signed in, or not recorded): say so rather than 0 people.
      if (p.people === 0 && R.num(p.times) > 0) p.people = null;
      p.state = R.problemState(p, now);
      p.lastText = p.state === 'green' && p.oldOnly && p.onlyOn ? 'Only on ' + p.onlyOn.join(' and ') : R.day(p.last);
    });
    const rank = { red: 0, amber: 1, green: 2 };
    return out.sort((a, b) => rank[a.state] - rank[b.state] || b.hurt - a.hurt || R.num(b.people) - R.num(a.people) || R.num(b.times) - R.num(a.times));
  };

  R.problemsTitle = (list) => {
    const n = list.filter((p) => p.state === 'red').length;
    return n ? `${n} ${n === 1 ? 'problem' : 'problems'} to fix first` : 'Nothing to fix right now';
  };

  // The phone and the iOS with the most errors.
  R.errorsBy = (D) => {
    const os = [...arr(D.errors_by_os)].sort((a, b) => R.num(b.n) - R.num(a.n));
    const dev = [...arr(D.errors_by_device)].sort((a, b) => R.num(b.n) - R.num(a.n));
    const o = os[0], d = dev[0];
    return {
      os: o && R.num(o.n) ? { title: o.os && o.os !== '?' ? `iOS ${o.os} has the most errors` : 'Most errors come from an unknown iOS', n: R.num(o.n), people: R.num(o.people) } : null,
      // One phone stands out when it has at least twice the errors of the next.
      device: d && R.num(d.n) ? { title: !dev[1] || R.num(d.n) >= 2 * R.num(dev[1].n) ? 'One phone stands out' : 'The phone with the most errors', n: R.num(d.n), name: R.devName(d.device), people: R.num(d.people) } : null,
    };
  };

  // ---------- Do these first: rules with a score; the page shows red and amber, highest first.
  // Every rule of the old page with its threshold and its Do text (stage0/OLD-CARDS.md section 2),
  // plus the three of section 6. Old page names in the Do texts now name the new pages.
  const AREA = { health: 'problems', product: 'first-note', money: 'money', growth: 'growth', people: 'people', buyers: 'money', visitors: 'coming-back' };
  const LINKTEXT = { problems: 'See the problems', 'first-note': 'See where they stop', money: 'See the money', growth: 'See growth', people: 'See the people', 'coming-back': 'See who comes back' };
  const JN = { app_store: 'App Store', apple_ads: 'Apple Ads', dashboard: 'dashboard' }, JMAX = { app_store: 36, apple_ads: 36, dashboard: 0.5 };

  R.closest = (D) => arr(D.people).filter((p) => !p.bought && R.num(p.notes) >= 2 && R.num(p.paywall) >= 1)
    .map((p) => ({ p, s: R.num(p.notes) * 2 + R.num(p.days) * 3 + R.num(p.paywall) * 4 + R.num(p.started) * 10 + arr(p.picked).length * 6 + R.num(p.asks) }))
    .sort((a, b) => b.s - a.s).slice(0, 12);

  R.rules = (D) => {
    const now = R.now(D), list = [];
    const add = (area, sev, score, title, why, todo, extra = {}) => {
      const link = extra.link || AREA[area] || area;
      list.push({ area, sev, score, title, why, todo: todo || '', link, linkText: extra.linkText || LINKTEXT[link] || 'See more', key: extra.key || null,
        short: extra.short || why.split('. ')[0].replace(/\.$/, '') });
    };
    const k = D.kpis || {}, P = k.prev || null, F = (D.money && D.money.funnel) || {}, q = D.quality || {}, O = outcomes(D);
    const T = (D.trial_list && D.trial_list.summary) || {};
    const notesAll = Object.values(O).reduce((a, b) => a + R.num(b), 0);
    const newP = R.num(k.new_installs), act = R.num(k.activated), payShown = R.num(F.shown);

    // New (section 6): people refused a note in the last 3 days come before everything else.
    const quota = arr(q.server_refusals).find((r) => r.error === 'quota_exceeded');
    if (quota && R.num(quota.n) && (!quota.last || (now - date(quota.last).getTime()) / DAY <= 3)) {
      const n = R.num(quota.people);
      add('people', 'red', 130, n === 1 ? '1 person was refused a note' : `${R.fmt(n)} people were refused a note`,
        `${R.fmt(quota.n)} ${R.num(quota.n) === 1 ? 'time' : 'times'}, ${quota.last ? 'last on ' + R.day(quota.last) : 'last day not recorded'}. Check that nobody was stopped during their free days.`,
        'Check that nobody was stopped during their free days.', { linkText: n === 1 ? 'See the person' : `See the ${R.fmt(n)} people`, key: 'quota', short: quota.last ? 'Last on ' + R.day(quota.last) : 'Last day not recorded' });
    }
    // New: web payment failed.
    const webFailed = R.num(D.paywall_web && D.paywall_web.failed);
    const webCh = arr(D.buyers && D.buyers.paywall && D.buyers.paywall.channels).find((c) => c.ch === 'web');
    if (webFailed) {
      const reasons = arr(D.paywall_web && D.paywall_web.failed_reasons), top = reasons[0];
      const who = webCh && R.num(webCh.failed) ? `${R.people(webCh.failed)}, ` : '';
      add('money', 'red', 120, 'Web checkout keeps failing',
        `${who}${R.fmt(webFailed)} ${webFailed === 1 ? 'failure' : 'failures'}. ` + (top ? `Top reason: ${R.reasonSentence(top.reason)}, ${R.fmt(top.n)} times.` : 'No reason was saved, so nobody can see why.'),
        'Open the attempts under Money and check the error Paddle gave.', { linkText: 'See the attempts', key: 'web_checkout', short: `${who}${R.fmt(webFailed)} ${webFailed === 1 ? 'failure' : 'failures'}` });
    }

    // 1, 2. Data feeds.
    Object.entries(D.jobs || {}).forEach(([j, x]) => {
      if (!x || !JN[j]) return;
      const h = (now - date(x.ts).getTime()) / HOUR;
      if (x.ok === false) add('health', 'red', 100, `The ${JN[j]} copy is failing`, `It last failed ${R.ago(x.ts, now)}: ${x.error || 'no message'}. Numbers from it are stale.`, `Check the ${JN[j]} job; nothing else on this page is affected.`);
      else if (h > JMAX[j] * 1.5) add('health', 'amber', 60, `The ${JN[j]} copy has not run for ${h < 2 ? Math.round(h * 60) + ' minutes' : Math.round(h) + ' hours'}`, 'Its numbers on this page are older than they look.', 'Check the scheduled job.');
    });
    // 3, 4. Activation.
    if (newP >= R.TOO_FEW) {
      const a = R.pc(act, newP);
      if (a < 35) add('product', 'red', 90 + (35 - a), 'Most new people never get a first note', `Only ${R.fmt(act)} of ${R.fmt(newP)} new people (${a}%) got a note organized. Middle time to a first note: ${D.first_note_minutes != null ? D.first_note_minutes + ' min' : 'unknown'}.`, 'Make the first screen a big record button with an example of what to say, and see where they stop under First note.');
      else if (a >= 50) add('product', 'green', 20, 'New people get to their first note', `${a}% of new people got a note organized.`, 'Keep the first run as it is; test changes on a small share first.');
    }
    // 5. Onboarding drop.
    const st = arr(((D.measure || {}).onboarding || {}).steps).filter((s) => R.num(s.people) > 0);
    if (st.length > 2 && R.num(st[0].people) >= 15) {
      let worst = null;
      for (let i = 1; i < st.length; i++) {
        const lost = R.num(st[i - 1].people) - R.num(st[i].people), p = R.pc(lost, st[i - 1].people);
        if (!worst || p > worst.p) worst = { p, s: st[i - 1], lost };
      }
      if (worst && worst.p >= 12) add('product', 'amber', 55 + worst.p, `Onboarding loses ${worst.p}% at "${ONBN[worst.s.step] || worst.s.step}"`, `${R.fmt(worst.lost)} people stop there; middle time on it ${worst.s.median_s != null ? worst.s.median_s + ' s' : 'unknown'}, ${R.num(worst.s.left_app)} left the app on it.`, 'Shorten that step or make it skippable, then compare the next week.');
    }
    // 6. Paywall to buying.
    if (payShown >= 25) {
      const b = R.pc(F.bought, payShown);
      if (b < 3) add('money', 'red', 85, 'The paywall rarely turns into a purchase', `${R.fmt(payShown)} people saw it, ${R.fmt(F.started)} opened Apple's sheet, ${R.fmt(F.bought)} bought${R.num(F.cancelled) ? ', ' + R.fmt(F.cancelled) + ' closed the sheet' : ''}.`, 'Lead with the free trial button and its date, and show the paywall at the doors that convert best (Money, by door).');
    }
    // 7. Doors.
    const doors = arr((D.measure || {}).paywall_doors).filter((x) => R.num(x.views) >= 10 && x.cta != null);
    if (doors.length >= 2) {
      const r = doors.map((x) => ({ d: x.door, p: R.pc(x.cta, x.views) })).sort((a, b) => b.p - a.p), best = r[0], worst = r[r.length - 1];
      if (best.p - worst.p >= 15) add('money', 'blue', 50, `"${R.doorName(best.d)}" converts ${best.p}%, "${R.doorName(worst.d)}" only ${worst.p}%`, 'Share of people who tapped the buy button after seeing the paywall there.', 'Show the paywall more at the strong moment; at the weak one try a softer card instead of the full paywall.');
    }
    // 8. Free limit.
    if (R.num(O.limit) >= 10) add('money', 'blue', 45, `${R.fmt(O.limit)} notes hit the free limit`, 'People who hit the limit want more' + (payShown ? `; ${R.pc(O.limit, payShown)}% of paywall views.` : '.'), 'Make the limit screen start the trial in one tap, with the reminder date shown.');
    // 9, 10. Trials.
    const e24 = R.num(T.ending_24h);
    if (e24 > 0) add('money', 'amber', 40, `${e24} ${e24 > 1 ? 'trials end' : 'trial ends'} in the next 24 hours`, `${R.num(T.with_reminder)} of the running trials have the Day 2 reminder set.`, 'Nothing to do if the reminder went out; watch whether they renew.');
    const ended = R.num(T.converted) + R.num(T.cancelled) + R.num(T.expired);
    if (ended >= 5) {
      const c = R.pc(T.converted, ended);
      add('money', c < 30 ? 'amber' : 'green', 35, `Trials turn into paying ${c}% of the time`, `${R.fmt(T.converted)} paid, ${R.fmt(T.cancelled)} cancelled, ${R.fmt(T.expired)} expired.`, c < 30 ? 'Check day 1 and day 2 of the trial: do they make notes? Send one helpful nudge on day 1.' : '');
    }
    // 11. Notes that fail: raised to 110 with the title "N notes failed" (section 6).
    if (notesAll >= R.TOO_FEW) {
      const bad = R.num(O.failed) + R.num(O.no_connection), p = R.pc(bad, notesAll);
      const nf = arr(D.attention).find((a) => a.kind === 'note_failures'), top = nf && arr(nf.reasons)[0];
      if (p >= 10) {
        const failed = R.num(O.failed);
        add('health', 'red', 110, `${R.fmt(failed)} ${failed === 1 ? 'note' : 'notes'} failed`,
          (nf ? `${R.people(nf.people)} lost a note.` : `${p}% of notes did not get organized.`) + (top ? ` Top reason: ${R.reasonSentence(top.error)}, ${R.fmt(top.n)} times.` : ''),
          'Fix the top reason first; it is listed under Problems.', { link: 'first-note', linkText: 'See the reasons', key: 'notes_failed', short: nf ? R.people(nf.people) : `${p}% of notes` });
      }
    }
    // 12. Error rate.
    if (P && P.error_rate != null && R.num(k.error_rate) > R.num(P.error_rate) * 1.5 && R.num(k.error_rate) >= 3 && (k.error_count == null || R.num(k.error_count) >= 3))
      add('health', 'amber', 58, `Errors went up: ${k.error_rate}% from ${P.error_rate}%`, 'Share of server calls that really failed (refusals, no speech and unmatched Apple notices not counted), against the period before.', 'Open Problems and look at the function with the lowest success.');
    // 13, 14. Growth, week on week.
    const IN = arr(D.installs && D.installs.daily);
    const last7 = IN.slice(-7).reduce((a, r) => a + R.num(r.installs), 0), prev7 = IN.slice(-14, -7).reduce((a, r) => a + R.num(r.installs), 0);
    if (prev7 >= 10) {
      const ch = R.pc(last7 - prev7, prev7);
      if (ch <= -25) add('growth', 'amber', 52, `New people fell ${Math.abs(ch)}% this week`, `${R.fmt(last7)} in the last 7 days against ${R.fmt(prev7)} the week before.`, R.num(D.ads && D.ads.totals && D.ads.totals.spend) ? 'Check the ads: spend, taps and the search terms.' : 'All ads are paused. A small Meta campaign in the best country would show whether paid growth works.');
      else if (ch >= 25) add('growth', 'green', 25, `New people up ${ch}% this week`, `${R.fmt(last7)} against ${R.fmt(prev7)} the week before.`, 'Find what changed (a post, a feature, a country) and do more of it.');
    }
    // 15. Country concentration (the first two in the server's order, as the old page did).
    const C = arr(D.appstore && D.appstore.countries).filter((c) => R.num(c.downloads) > 0), tot = C.reduce((a, c) => a + R.num(c.downloads), 0);
    if (C.length >= 2 && tot >= 30) {
      const share = R.pc(R.num(C[0].downloads) + R.num(C[1].downloads), tot);
      if (share >= 60) add('growth', 'blue', 30, `${share}% of downloads come from ${country(C[0].country)} and ${country(C[1].country)}`, `Out of ${R.fmt(tot)} App Store downloads.`, 'Put the store page, screenshots and any ad money there first, in Arabic and English.');
    }
    // 16. Website sign in.
    const Wf = (D.web && D.web.funnel) || {};
    if (R.num(Wf.landed) >= 20) {
      const s = R.pc(Wf.signed_in, Wf.landed);
      if (s < 25) add('growth', 'amber', 38, 'Most website visitors never sign in', `Only ${R.fmt(Wf.signed_in)} of ${R.fmt(Wf.landed)} (${s}%) signed in.`, 'Let people try one note on the website before asking them to sign in, or make the sign in button the first thing they see.');
    }
    // 17. Retention.
    const ret = R.finishedWeeks(D);
    if (ret.installs >= 30) {
      const d1 = R.pc(ret.d1, ret.installs);
      if (d1 < 20) add('product', 'amber', 50, 'Few people come back the next day', `Only ${d1}% of people from finished weeks came back on day 2 (${R.fmt(ret.d1)} of ${R.fmt(ret.installs)}).`, 'Give them a reason to return: the morning brief and a first reminder set during the first note.', { link: 'coming-back' });
    }
    // 18. Closest to paying.
    const close = R.closest(D);
    if (close.length >= 3) add('people', 'blue', 44, `${close.length} people use NotoMix a lot and have not bought`, 'They made notes on several days and saw Pro at least once.', 'Look at them under People and send the most active ones a personal trial offer.');
    // 19, 20. Reviews and the microphone.
    arr(D.attention).forEach((a) => {
      if (a.kind === 'low_review') add('growth', 'amber', 48, `A ${a.rating} star review from ${a.territory || 'somewhere'}`, a.title || '(no title)', 'Answer it in App Store Connect and fix the cause if it is real.');
      if (a.kind === 'mic_denied' && R.num(a.people) >= 3) add('product', 'amber', 42, `${R.people(a.people)} said no to the microphone`, 'Without the mic, voice notes cannot work for them.', 'Ask for the mic only after showing what a voice note does, and offer typing instead.');
    });
    // 21. AI cost.
    if (R.num(k.active) >= 20) {
      const per = R.num(k.ai_cost_usd) / R.num(k.active);
      if (per > 0.25) add('health', 'amber', 36, `AI costs ${R.usd(per)} per active person`, `Total ${R.usd(k.ai_cost_usd)} for ${R.people(k.active)}.`, 'Check which function costs most under Server, and whether free people use it.');
    }
    // 22 to 26. Buyers.
    const B = D.buyers;
    if (B) {
      const J = arr(B.journeys), Ck = B.checks || {};
      if (R.num(Ck.apple_missing)) add('buyers', 'amber', 62, `Apple has not told the server about ${R.num(Ck.apple_missing) === 1 ? '1 trial' : R.num(Ck.apple_missing) + ' trials'}`, 'The app says the trial started, but no App Store notification arrived, so the server cannot see if they pay.', 'Check App Store Connect, App Store Server Notifications: the history shows whether Apple sent it and what came back.');
      const offs = J.filter((j) => j.off_after_h != null), fast = offs.filter((j) => R.num(j.off_after_h) < 1);
      if (fast.length >= 3) add('buyers', 'blue', 46, `${fast.length} of ${offs.length} who turned renewal off did it within the first hour`, 'People often switch renewal off right after starting so they are not charged by surprise. They can still pay before the trial ends.', 'Make the first day count: the Day 2 reminder, one useful note on day 1, and a clear "keep your plan" button on the last day.');
      const lost = J.filter((j) => j.state === 'ended_unpaid'), idle = lost.filter((j) => !R.num(j.notes) && !R.num(j.actions));
      if (idle.length) add('buyers', 'amber', 50, `${idle.length} of ${lost.length} trials that ended unpaid made nothing after the trial started`, 'They started the trial and did not make a note or an action during it.', 'Right after the trial starts, open a first note with an example of what to say.');
      const I = arr((B.paywall || {}).channels).find((c) => c.ch === 'appstore');
      if (I && R.num(I.started_buying) >= 5 && R.num(I.closed_sheet) / R.num(I.started_buying) >= 0.5)
        add('buyers', 'amber', 55, `${R.fmt(I.closed_sheet)} of ${R.fmt(I.started_buying)} who opened Apple's sheet closed it`, 'They tapped the button on the paywall and then backed out of Apple\'s purchase sheet.', 'On the paywall, say clearly what happens today and when the first charge comes, so Apple\'s sheet holds no surprise.');
      // 26 says the same as Web checkout keeps failing (120); it shows only when that one does not.
      if (webCh && R.num(webCh.failed) && !webFailed) add('buyers', 'amber', 44, `${R.people(webCh.failed)} had a failed payment on the web`, 'Paddle refused the payment or the checkout.', 'Open the people under Money or People and check the error Paddle gave.');
    }
    // 27 to 29. Visitors.
    const VJ = D.paths || {}, VS = arr(VJ.steps), VG = VJ.gone || {};
    ['iphone', 'web'].forEach((ch) => {
      const o = VS.find((x) => x.ch === ch && x.step === 'opened');
      if (!o || R.num(o.people) < 20) return;
      const g = R.num(VG[ch]), p = R.pc(g, o.people);
      if (p >= 50) add('visitors', 'amber', 44, `${p}% of new ${ch === 'web' ? 'web visitors' : 'iPhone people'} never come back after day one`, `${R.fmt(g)} of ${R.fmt(o.people)} who first opened in this period were not seen after their first day.`, 'Look at the first screens under Coming back: the step where most stop is the one to fix first.');
    });
    const ex = arr(VJ.exits).filter((x) => x.ch === 'web').sort((a, b) => b.people - a.people)[0];
    if (ex && R.num(ex.people) >= 10) add('visitors', 'blue', 30, `Most web visitors who left stopped on ${ex.screen}`, `${R.fmt(ex.people)} people saw ${ex.screen} last and did not come back within 3 days.`, `Make the next step on ${ex.screen} clearer.`);
    ['iphone', 'web'].forEach((ch) => {
      const pw = VS.find((x) => x.ch === ch && x.step === 'paywall'), co = VS.find((x) => x.ch === ch && x.step === 'checkout');
      if (pw && co && R.num(pw.people) >= 20) {
        const r = R.pc(co.people, pw.people);
        if (r < 15) add('money', 'amber', 40, `Only ${r}% of people who see the paywall open checkout (${ch === 'web' ? 'web' : 'iPhone'})`, `${R.fmt(co.people)} of ${R.fmt(pw.people)} new people in this period.`, 'Try the price and plan wording on the paywall.');
      }
    });
    // 30. Revenue.
    const RV = D.revenue;
    if (RV && !R.num(RV.mrr)) {
      const n = R.num(RV.apple && RV.apple.trials) + R.num(RV.web && RV.web.trials);
      if (n) add('money', 'blue', 26, `No paying subscriptions yet, ${n} trial${n === 1 ? '' : 's'} running`, `If every running trial pays, MRR becomes ${R.usd2(RV.pipeline_mrr)}.`, 'Watch the Money page as trials end.');
    }
    return list.sort((a, b) => b.score - a.score);
  };

  // ---------- First note (OD02FirstNote)
  // Seconds as the design writes them: "8 s", "94 s", "3 min".
  R.secs = (ms) => { const s = R.num(ms) / 1000; return s >= 120 ? Math.round(s / 60) + ' min' : Math.round(s) + ' s'; };
  // Where people leave, as part of the title: "Half leave before saying a word".
  const LOSS = {
    onboarding_get_started: 'before saying a word', capture_chosen: 'before choosing talk or type',
    process_note_result_success: 'before a first note', first_note_saved: 'before saving it',
    started: 'before starting a note', organized: 'before a first note',
  };
  const lossTitle = (steps) => {
    const first = R.num(steps[0] && steps[0].n);
    let big = null;
    steps.forEach((s, i) => { const left = i ? R.num(steps[i - 1].n) - R.num(s.n) : 0; if (left > 0 && (!big || left > big.left)) big = { left, key: s.key }; });
    if (!big || !first) return null;
    const share = big.left / first;
    const who = share >= 0.6 ? 'Most leave' : share >= 0.45 ? 'Half leave' : share >= 0.35 ? '2 in 5 leave' : `1 in ${Math.max(3, Math.round(1 / share))} leave`;
    return `${who} ${LOSS[big.key] || 'before the next step'}`;
  };
  // Note failure reasons on the First note page, as the design names them.
  const FNAME = { server_unavailable: 'Server unavailable', ondevice_failed: 'Phone could not transcribe', invalid_input: 'Invalid input', other: 'Other', network: 'No connection' };
  const fname = (e) => FNAME[e] || pname(e);
  // What happened to a recording: red is lost, amber was cut short, green was saved, grey was their choice.
  const RECORDING = [
    ['recording_abandoned', 'Left without finishing', 'red'], ['recording_discarded', 'Thrown away', 'grey'],
    ['recording_interrupted', 'Interrupted', 'amber'], ['recording_limit_reached', 'Reached the length limit', 'amber'],
    ['recording_recovered', 'Recovered', 'green'],
  ];
  R.firstNote = (D, plat) => {
    const o = R.overview(D, plat), q = D.quality || {}, k = D.kpis || {};
    const web = arr(D.first_note).find((f) => f.platform === 'web');
    const webSteps = web ? [['viewed', 'Saw the first note screen'], ['started', 'Started a note'], ['organized', 'First note organized']]
      .map(([key, label]) => ({ key, label, n: R.num(web[key]) })) : [];
    // The title: the biggest loss, or the good news, or too few to say.
    const steps = plat === 'web' ? webSteps : o.funnel;
    const opened = R.num(steps[0] && steps[0].n);
    const reached = plat === 'web' ? R.num(web && web.organized) : R.num(k.activated);
    let title;
    if (opened < R.TOO_FEW) title = 'Too few people to say yet';
    else if (R.pc(reached, opened) >= R.GOALS.firstNote) title = 'Most people get a first note';
    else title = lossTitle(steps) || 'Most people get a first note';
    const subtitle = plat === 'web' ? 'What happens on the web, from the first note screen to an organized note' : 'What happens from first open to a saved note';
    // How long a note takes: process-note, half and the slowest 1 in 20.
    const pn = arr(q.functions).find((f) => f.fn === 'process-note');
    const timing = pn && pn.p50_ms != null ? {
      p50: R.secs(pn.p50_ms), p95: pn.p95_ms != null ? R.secs(pn.p95_ms) : null,
      c50: R.num(pn.p50_ms) <= 15000 ? 'green' : R.num(pn.p50_ms) <= 30000 ? 'amber' : 'red',
      c95: R.num(pn.p95_ms) <= 30000 ? 'green' : 'amber',
    } : null;
    const rec = q.recording || null;
    const mic = rec && (rec.mic_permission_result_granted != null || rec.mic_permission_result_denied != null)
      ? { yes: R.num(rec.mic_permission_result_granted), no: R.num(rec.mic_permission_result_denied) } : null;
    // Why notes failed: the reasons in attention, else the note errors the app saw.
    const out = q.outcomes || {};
    const nf = arr(D.attention).find((a) => a.kind === 'note_failures');
    let reasons, failed, sent;
    if (nf) { reasons = arr(nf.reasons).map((r) => ({ error: r.error, n: R.num(r.n) })); failed = R.num(nf.failed); sent = R.num(nf.total); }
    else {
      const by = {};
      arr(D.errors_kinds).filter((e) => e.event === 'note_failed').forEach((e) => { by[e.error] = (by[e.error] || 0) + R.num(e.n); });
      reasons = Object.entries(by).map(([error, n]) => ({ error, n })).sort((a, b) => b.n - a.n);
      failed = R.num(out.failed); sent = R.num(out.failed) + R.num(out.organized);
    }
    // Three reasons, then the rest together as Other.
    const named = reasons.filter((r) => r.error !== 'other' && r.n);
    const top = named.slice(0, 3).map((r) => ({ label: fname(r.error), n: r.n }));
    // Failures without a reason join Other too, so the rows add up to the title.
    const listed = reasons.reduce((a, r) => a + r.n, 0);
    const rest = named.slice(3).reduce((a, r) => a + r.n, 0) + reasons.filter((r) => r.error === 'other').reduce((a, r) => a + r.n, 0) + Math.max(0, failed - listed);
    if (rest) top.push({ label: 'Other', n: rest });
    const failures = { failed, sent, rows: top, title: failed ? `Why ${R.fmt(failed)} ${failed === 1 ? 'note' : 'notes'} failed` : sent ? 'No notes failed' : 'Why notes failed', sub: sent ? `Of ${R.fmt(sent)} that ${sent === 1 ? 'was' : 'were'} sent` : '' };
    const stopped = [['limit', 'No plan, limit reached'], ['no_connection', 'No connection'], ['silent', 'Nothing heard']].map(([key, label]) => ({ label, n: R.num(out[key]) }));
    const started = R.num(rec && rec.recording_started);
    const recordings = {
      n: started, title: started ? `What happened to ${R.fmt(started)} ${started === 1 ? 'recording' : 'recordings'}` : 'What happened to recordings',
      rows: rec ? RECORDING.map(([key, label, colour]) => ({ label, colour, n: R.num(rec[key]) })).filter((r) => r.n).sort((a, b) => b.n - a.n) : [],
    };
    return { title, subtitle, funnel: o.funnel, webSteps, webSince: web ? true : false, timing, mic, failures, stopped: stopped.some((r) => r.n) ? stopped : [], recordings };
  };

  // ---------- Money (OD03Money)
  const PLANN = { pro: 'Pro', lite: 'Lite', proplus: 'Pro+' };
  R.planName = (j) => (PLANN[j.plan] || j.plan || 'Plan') + (j.period === 'monthly' || j.period === 'yearly' ? ', ' + j.period : '');
  // What happened to a trial, as a chip: colour, words and icon.
  const JSTATE = {
    running: ['amber', 'Watch', 'watch'], renewal_off: ['amber', 'Renewal off', 'watch'], paid: ['green', 'Paid', 'ok'],
    ended_unpaid: ['red', 'Did not pay', 'no'], refunded: ['red', 'Refunded', 'no'], payment_failing: ['red', 'Payment failing', 'warn'],
    stopped_after_paying: ['red', 'Stopped after paying', 'no'], unknown: ['grey', 'No word from Apple yet', 'watch'],
  };
  R.journeyState = (j) => JSTATE[j.state] || ['grey', String(j.state || 'unknown').replace(/_/g, ' '), 'watch'];
  const isWeb = (j) => j.source === 'web';
  // Trials and purchases in the period, newest first, for the chosen platform.
  R.journeys = (D, plat) => {
    const from = D.since ? date(D.since).getTime() : 0;
    return arr((D.buyers && D.buyers.journeys))
      .filter((j) => (plat === 'web' ? isWeb(j) : plat === 'iphone' ? !isWeb(j) : true) && (!j.started_at || date(j.started_at).getTime() >= from))
      .sort((a, b) => date(b.started_at) - date(a.started_at));
  };
  const WHY = {
    too_expensive: 'Too expensive', not_using: 'Did not use it enough', missing_feature: 'Missing something they need', other_app: 'Uses another app',
    just_trying: 'Was only trying it', not_working: 'Something did not work', other: 'Something else', stopped_themselves: 'Turned renewal off, no reason given',
    payment_failed: 'Payment failed', price_increase: 'Did not accept a price rise', not_for_sale: 'Plan no longer sold',
  };
  const LANG = { ar: 'Arabic', en: 'English', fr: 'French', es: 'Spanish', de: 'German', tr: 'Turkish', ru: 'Russian' };
  const PICK = { day: 'Plan my day', work: 'Work', home: 'Home and family', study: 'Study', meetings: 'Meetings', all: 'Everything', skip: 'Skipped the question' };
  const hours = (h) => { h = R.num(h); return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'; };
  // Everything the old page's line said about one trial, as plain lines.
  R.journeyDetails = (j, now) => {
    const web = isWeb(j);
    const where = [web ? 'Web' : j.source === 'apple' ? 'Apple only' : 'iPhone', j.country && country(j.country), LANG[j.lang] || j.lang,
      j.device && R.devName(j.device), !web && j.app_version ? 'app ' + String(j.app_version).split(' ')[0] : ''].filter(Boolean).join(', ');
    const end = j.state === 'paid' ? 'paid ' + R.day(j.paid_at || j.ends_at) : j.ended_at ? 'ended ' + R.day(j.ended_at) : (j.state === 'unknown' ? 'ended ' : 'ends ') + R.day(j.ends_at);
    const lines = [
      ['Who', `${j.person || j.account || 'Not recorded'}, ${where}`],
      ['Plan', `${R.planName(j)}, ${j.trial ? (j.trial_days || 3) + ' free days' : 'no free days'}`],
      ['When', `Started ${R.day(j.started_at)} at ${R.time(j.started_at)}, ${j.renewal_off_at ? 'renewal off ' + hours(j.off_after_h) + ' after starting' : 'renewal still on'}, ${end}`],
      ['Came from', (web ? 'Web: ' + R.webDoorName(j.door) : R.doorName(j.door) || 'Not recorded') + (j.minutes_to_start != null ? `, ${R.num(j.minutes_to_start) < 60 ? Math.round(R.num(j.minutes_to_start)) + ' min' : hours(R.num(j.minutes_to_start) / 60)} after they first opened NotoMix` : '')],
    ];
    const said = [j.picks ? 'iPhone first run: ' + j.picks.split('.').map((x) => PICK[x] || x).join(', ') : '', j.life_areas ? 'life areas: ' + j.life_areas.split('-').join(', ') : '',
      j.goals ? 'wants help with: ' + j.goals.split('-').join(', ') : '', j.plan_fit ? 'onboarding suggested ' + (PLANN[j.plan_fit] || j.plan_fit) : ''].filter(Boolean).join('; ');
    if (said) lines.push(['They said', said]);
    lines.push(['During the trial', `${R.num(j.days_opened)} ${R.num(j.days_opened) === 1 ? 'day' : 'days'} used, ${R.num(j.notes)} notes, ${R.num(j.actions)} actions, ${R.num(j.ticks)} ticked, last seen ${R.ago(j.last_seen, now)}`]);
    const why = j.answer ? `${WHY[j.answer] || j.answer} (their own answer)` : j.reason ? WHY[j.reason] || j.reason : j.state === 'ended_unpaid' ? 'Not known: Apple says only that the trial ended' : '';
    if (why) lines.push(['Why', why]);
    return lines;
  };
  R.money = (D, plat) => {
    const r = D.revenue || {}, now = R.now(D);
    const pw = D.paywall_web || {}, chans = arr(D.buyers && D.buyers.paywall && D.buyers.paywall.channels);
    const ch = chans.find((c) => c.ch === 'appstore') || null;
    const all = R.journeys(D, 'all');
    // Paid: straight purchases, plus trials in the period that went on to pay.
    const paidAfter = all.filter((j) => !isWeb(j) && j.trial && (j.paid_at || j.state === 'paid')).length;
    const running = R.num(r.apple && r.apple.trials) + R.num(r.web && r.web.trials) + all.filter((j) => j.state === 'running' || j.state === 'renewal_off').length;
    const iphone = ch ? [['saw', 'Saw the paywall'], ['started_buying', 'Started buying'], ['trials', 'Started free days'], ['paid', 'Paid']]
      .map(([key, label]) => ({ key, label, n: key === 'paid' ? R.num(ch.bought) + paidAfter : R.num(ch[key]) })) : [];
    const web = [['people', 'Saw the paywall'], ['started_buying', 'Started buying'], ['trials', 'Started free days'], ['paid', 'Paid']]
      .map(([key, label]) => ({ key, label, n: R.num(pw[key]) }));
    const f = R.num(pw.failed), c = R.num(pw.cancelled);
    // "16 checkouts failed and 10 were cancelled."
    const cos = (n) => `${R.fmt(n)} ${n === 1 ? 'checkout' : 'checkouts'}`;
    const was = (n) => (n === 1 ? 'was' : 'were');
    const webLine = f && c ? `${cos(f)} failed and ${R.fmt(c)} ${was(c)} cancelled.` : f ? `${cos(f)} failed.` : c ? `${cos(c)} ${was(c)} cancelled.` : '';
    const top = arr(pw.failed_reasons)[0];
    // The title and subtitle.
    const pay = paying(D, plat);
    const mrr = plat === 'iphone' ? R.num(r.apple && r.apple.mrr) : plat === 'web' ? R.num(r.web && r.web.mrr) : R.num(r.mrr);
    const title = pay ? `${R.people(pay)} ${pay === 1 ? 'pays' : 'pay'}, ${R.month(mrr)} a month` : 'Nobody pays yet';
    const ti = ch ? R.num(ch.trials) : 0, tw = R.num(pw.trials);
    const trials = [plat !== 'web' && ti ? `${R.fmt(ti)} App Store ${ti === 1 ? 'trial' : 'trials'}` : '', plat !== 'iphone' && tw ? `${R.fmt(tw)} web ${tw === 1 ? 'trial' : 'trials'}` : ''].filter(Boolean).join(' and ');
    const subtitle = `${R.month(mrr)} a month, ${trials || 'no trials'} ${R.period(D)}`;
    // Which door: the iPhone paywall, or the web one with Web chosen.
    const dch = plat === 'web' ? 'web' : 'appstore';
    const ds = arr((D.buyers && D.buyers.paywall && D.buyers.paywall.doors)).filter((d) => d.ch === dch).sort((a, b) => R.num(b.saw) - R.num(a.saw));
    const doors = ds.slice(0, 5).map((d) => ({ name: dch === 'web' ? R.webDoorName(d.door) : R.doorName(d.door), saw: R.num(d.saw), trials: R.num(d.trials) }));
    if (ds.length > 5) doors.push({ name: `${ds.length - 5} other ${ds.length - 5 === 1 ? 'door' : 'doors'}`, saw: ds.slice(5).reduce((a, d) => a + R.num(d.saw), 0), trials: ds.slice(5).reduce((a, d) => a + R.num(d.trials), 0) });
    // Why buying stopped on the iPhone: closings of Apple's sheet, and failures by reason.
    const m = (D.money && D.money.funnel) || {};
    const stops = [];
    if (R.num(m.cancelled)) stops.push({ label: 'Cancelled on Apple’s sheet', n: R.num(m.cancelled), colour: 'amber', note: 'Ask why, once' });
    const probs = R.problemList(D);
    let known = 0;
    [...new Set(arr(D.errors_kinds).filter((e) => e.event === 'purchase_failed' && e.error).map((e) => e.error))].forEach((e) => {
      const p = probs.find((x) => x.key === 'err_' + e);
      if (!p || !p.times) return;
      known += p.times;
      stops.push({ label: pname(e), n: p.times, colour: p.state === 'green' ? 'grey' : p.state, note: p.lastText === 'Not recorded' ? 'Last seen not recorded' : p.oldOnly ? p.lastText : 'Seen ' + p.lastText });
    });
    if (R.num(m.failed) > known) stops.push({ label: 'Payment failed', n: R.num(m.failed) - known, colour: 'red', note: 'Reason not saved' });
    return { title, subtitle, iphone: iphone.length && iphone[0].n ? iphone : [], noRedOnPaid: running > 0, web: web[0].n ? web : [], webLine,
      webReason: top ? `Top reason: ${String(top.reason || top.error || '').replace(/_/g, ' ')}, ${R.fmt(top.n)} ${R.num(top.n) === 1 ? 'time' : 'times'}.` : '',
      doors, doorsSub: dch === 'web' ? 'Web paywall' : 'iPhone paywall', trials: R.journeys(D, plat), stops, now,
      unconfirmed: R.journeys(D, plat).filter((j) => j.source === 'iphone' && !j.apple_confirmed && now - date(j.started_at).getTime() > HOUR) };
  };

  // ======================================================================
  // Stage 3: People, Coming back and Growth.
  // Dates the server's sections start counting from. One place each.
  R.SINCE = {
    webSince2: '2026-12-06',   // owner_web under Since 2.0
    iphoneScreens: '2026-12-26', // the first iPhone build that names its screens (screen_viewed)
    sources: '2026-12-27',     // web visitors' first source (visit_source)
  };
  // The day the free plan ended for everyone (memory: no free plan live 10 December).
  R.FREE_PLAN_ENDED = '2026-12-10';
  // Where web visitors come from says "Too early to say" until this many days are counted.
  R.SOURCES_DAYS = 7;
  // The share of emails that should get a click, for its colour (amber from 75 percent of it).
  R.EMAIL_CLICK_GOAL = 3;

  // The calendar day in Dubai as YYYY-MM-DD, and whole days between two of them.
  const dayKey = (t) => date(t).toLocaleDateString('en-CA', { timeZone: TZ });
  const daysBetween = (a, b) => Math.round((Date.parse(dayKey(b)) - Date.parse(dayKey(a))) / DAY);
  // "Today", "Yesterday", "3 days ago", then the date.
  R.relDay = (t, now) => {
    if (!t) return 'Not recorded';
    const d = daysBetween(t, now);
    return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 7 ? d + ' days ago' : R.day(t);
  };
  // A country in a short line: "UAE", not "the UAE". Unknown gives nothing.
  R.countryShort = (c) => {
    if (!c || c === '??') return '';
    return country(String(c).toUpperCase().length <= 3 ? String(c).toUpperCase() : c).replace(/^the /, '');
  };
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  const ordinal = (n) => ORD[n - 1] || 'note ' + n;
  const plural = (n, one, many) => `${R.fmt(n)} ${R.num(n) === 1 ? one : many || one + 's'}`;
  // Screen names, for the last screen before people left.
  const SCREEN = {
    home: 'Home', onboarding: 'Onboarding', signin: 'Sign in', today: 'Today', plans: 'Plans', notes: 'Notes', lists: 'Lists', ask: 'Ask',
    connections: 'Connections', 'meetings.id': 'A meeting', meetings: 'Meetings', lectures: 'Lectures', settings: 'Settings', account: 'Account', more: 'More',
    OnboardingV2: 'Onboarding', Home: 'Home', NotesList: 'Notes', More: 'More', Record: 'Recording', NoteDetail: 'A note', Chat: 'Ask', PaywallTrial: 'Paywall', NotoAlert: 'A message',
  };
  R.screenName = (s) => SCREEN[s] || String(s || 'unknown').replace(/[._]/g, ' ').replace(/^./, (c) => c.toUpperCase());

  // ---------- People (OD05People)
  // The list joins the iPhone people (people) and the web people (web.people), newest first.
  // Colours: red a problem, amber saw the paywall and did not try, green bought, a reminder or a return, grey left quietly.
  const journeyStep = (D) => {
    const m = {};
    arr(D.journey).forEach((j) => { if (j && j.id) m[String(j.id).toUpperCase()] = j.step; });
    return m;
  };
  R.personRow = (p, ch, steps, now) => {
    const id = String(p.id || '').toUpperCase();
    const notes = p.notes == null ? null : R.num(p.notes);
    let colour, title;
    if (ch === 'web') {
      if (p.checkout_failed) { colour = 'red'; title = 'Checkout failed'; }
      else if (p.refused) { colour = 'red'; title = R.num(p.refused) === 1 ? 'Refused a note' : `Refused ${R.fmt(p.refused)} notes`; }
      else if (p.bought) { colour = 'green'; title = 'Bought on the web'; }
      else if (p.saw_plans) { colour = 'amber'; title = 'Saw the plans, did not buy'; }
      else if (R.num(p.visits) >= 2) { colour = 'green'; title = `Came back, ${R.fmt(p.visits)} visits`; }
      else { colour = 'grey'; title = p.last_screen ? `Left at ${R.screenName(p.last_screen)}` : 'Left quietly'; }
    } else {
      const failedPay = arr(p.result).includes('failed') || p.checkout_failed;
      if (failedPay) { colour = 'red'; title = 'Payment failed'; }
      else if (R.num(p.refused)) { colour = 'red'; title = R.num(p.refused) === 1 ? 'Refused a note' : `Refused ${R.fmt(p.refused)} notes`; }
      else if (R.num(p.failed)) { colour = 'red'; title = R.num(p.failed) === 1 ? 'A note failed' : `${R.fmt(p.failed)} notes failed`; }
      else if (p.bought) { colour = 'green'; title = 'Bought'; }
      else if (R.num(p.paywall) && !R.num(p.started)) { colour = 'amber'; title = 'Saw the paywall, did not try'; }
      else if (R.num(p.started)) { colour = 'amber'; title = 'Started buying, did not finish'; }
      else if (p.reminder_opened) { colour = 'green'; title = 'Opened a reminder'; }
      else if (p.reminders) { colour = 'green'; title = 'Set a reminder'; }
      else if (R.num(p.days) >= 2) { colour = 'green'; title = `Came back on ${R.fmt(p.days)} days`; }
      else {
        colour = 'grey';
        const s = steps[id];
        title = notes ? (notes === 1 ? 'Made a first note' : `Made ${R.fmt(notes)} notes`)
          : s === 'opened' ? 'Left at the first screen' : s === 'guide' ? 'Stopped in onboarding' : 'No note yet';
      }
    }
    const where = R.countryShort(ch === 'web' ? p.region || p.country : p.country);
    const device = ch === 'web' ? 'web' : p.device ? (R.DEV[p.device] || (/^iPhone/.test(p.device) ? 'iPhone' : p.device)) : '';
    const sub = [where, device, id].filter(Boolean).join(', ');
    // Web people carry no note count today; they show their visits until the server sends notes.
    const count = notes != null ? plural(notes, 'note') : ch === 'web' ? plural(p.visits, 'visit') : '';
    const problem = colour === 'red';
    return { id, ch, colour, title, sub, count, when: R.relDay(p.last, now), last: p.last, first: p.first, country: where,
      back: ch === 'web' ? R.num(p.visits) >= 2 : R.num(p.days) >= 2, problem, p };
  };
  // Close to paying: the old page's score. Notes on 2 or more, saw Pro, has not bought.
  R.closeScore = (p) => R.num(p.notes) * 2 + R.num(p.days) * 3 + R.num(p.paywall) * 4 + R.num(p.started) * 10 + arr(p.picked).length * 6 + R.num(p.asks);
  R.PEOPLE_FILTERS = [['everyone', 'Everyone'], ['close', 'Close to paying'], ['problem', 'Hit a problem'], ['back', 'Came back'], ['left', 'Left']];
  R.people3 = (D, filter) => {
    const now = R.now(D), steps = journeyStep(D);
    const all = arr(D.people).map((p) => R.personRow(p, 'iphone', steps, now))
      .concat(arr(D.web && D.web.people).map((p) => R.personRow(p, 'web', steps, now)))
      .filter((r) => r.id)
      .sort((a, b) => (date(b.last) || 0) - (date(a.last) || 0));
    let rows = all, sub = 'Newest first';
    if (filter === 'close') {
      rows = all.filter((r) => r.ch === 'iphone' && !r.p.bought && R.num(r.p.notes) >= 2 && R.num(r.p.paywall) >= 1)
        .sort((a, b) => R.closeScore(b.p) - R.closeScore(a.p));
      sub = 'Most likely to pay first';
    } else if (filter === 'problem') rows = all.filter((r) => r.problem);
    else if (filter === 'back') rows = all.filter((r) => r.back);
    else if (filter === 'left') { rows = all.filter((r) => r.last && now - date(r.last).getTime() > 3 * DAY); sub = 'Not seen for 3 days, newest first'; }
    const name = (R.PEOPLE_FILTERS.find(([k]) => k === filter) || R.PEOPLE_FILTERS[0])[1];
    return { title: 'Who needs a look', subtitle: 'Short codes only. No names and no note text.', name, sub, rows, all, sample: D.sample === true };
  };

  // One person's steps (from ?person=): the moments that matter, oldest first, in plain words.
  // kind: neutral, blue, good, watch, bad. Everything else stays in Every event.
  const YES_REMINDER = new Set(['yes', 'changed', 'quick_today', 'quick_tomorrow', 'yes_several', 'list_changed', 'other_time']);
  R.personSteps = (A) => {
    // Events without a time are left out; they cannot be placed.
    const ev = arr(A && A.events).filter((e) => e && e.ts && !Number.isNaN(date(e.ts).getTime())).sort((a, b) => date(a.ts) - date(b.ts));
    const out = [];
    let notes = 0, saidFirst = false, reminder = null, lastDay = null, ticks = null, paywallAt = 0;
    const add = (e, text, kind, icon) => {
      const s = { ts: e.ts, text, kind, icon };
      out.push(s);
      return s;
    };
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], name = String(e.event || ''), det = String(e.detail || ''), web = e.channel === 'web';
      const t = date(e.ts).getTime(), dk = dayKey(e.ts);
      if (reminder && t - date(reminder.ts).getTime() > HOUR) reminder = null;
      if (name !== 'task_completed' && name !== 'action_ticked') ticks = null;
      // A new day shows as coming back, once.
      if (lastDay && dk !== lastDay && (name === 'app_opened' || name === 'screen_viewed' || name === 'brief_opened' || name === 'recording_started' || name === 'ai.process-note')) {
        if (name !== 'brief_opened') add(e, web ? 'Came back to the website' : 'Came back', 'good', 'back');
      }
      lastDay = dk;
      if (name === 'app_first_open') add(e, web ? 'Opened the website for the first time' : 'Opened the app for the first time', 'neutral', 'open');
      else if (name === 'recording_started' || name === 'first_note_typed') {
        if (reminder) continue;
        const typed = name === 'first_note_typed';
        add(e, saidFirst ? (typed ? 'Typed a note' : 'Said a note') : typed ? 'Typed a first note' : 'Said a first note', 'blue', 'mic');
        saidFirst = true;
      } else if (name === 'ai.process-note') {
        if (det === 'ok' || det === 'success') {
          notes++;
          let actions = 0;
          for (let j = i + 1; j < ev.length; j++) {
            const n2 = String(ev[j].event || '');
            if (n2 === 'ai.process-note' || n2 === 'recording_started') break;
            if ((n2 === 'simple_action_created' && String(ev[j].detail) === 'true') || n2 === 'task_created') actions++;
          }
          if (reminder) { reminder.text = `Opened a reminder, made a ${ordinal(notes)} note`; reminder = null; continue; }
          const secs = R.num(e.duration_s);
          add(e, `Note organized${secs ? ` in ${Math.round(secs)} ${Math.round(secs) === 1 ? 'second' : 'seconds'}` : ''}${actions ? `, ${plural(actions, 'action')}` : ''}`, 'good', 'ok');
        } else if (det === 'refused') add(e, 'Refused a note', 'bad', 'no');
        else add(e, `A note failed${e.error ? ': ' + R.errName(e.error).toLowerCase() : ''}`, 'bad', 'no');
      } else if ((name === 'first_reminder_accepted' && YES_REMINDER.has(det)) || name === 'first_reminder_set' || name === 'remind_ask_accepted') {
        if (!out.length || out[out.length - 1].text !== 'Said yes to a reminder') add(e, 'Said yes to a reminder', 'good', 'bell');
      } else if (name === 'first_reminder_accepted' || name === 'remind_ask_declined') add(e, 'Said no to a reminder', 'neutral', 'bell');
      else if (name === 'brief_opened' || name === 'morning_notification_opened') reminder = add(e, 'Opened a reminder', 'good', 'phone');
      else if (name === 'paywall_shown' || name === 'paywall_view') {
        if (t - paywallAt < 2 * 60000) continue;
        paywallAt = t;
        const door = det.replace(/^t\./, '');
        add(e, door ? `Saw the paywall from ${web ? R.webDoorName(door) : R.doorName(door)}` : 'Saw the paywall', 'watch', 'pay');
      } else if (name === 'paywall_dismissed') add(e, out.length && out[out.length - 1].icon === 'pay' ? 'Closed it' : 'Closed the paywall', 'bad', 'no');
      else if (name === 'purchase_started') add(e, web ? 'Started checkout' : 'Opened Apple’s sheet', 'watch', 'pay');
      else if (name === 'purchase_cancelled' || (name === 'purchase_result' && det === 'cancelled')) {
        if (!out.length || !/^Closed Apple|^Cancelled checkout/.test(out[out.length - 1].text)) add(e, web ? 'Cancelled checkout' : 'Closed Apple’s sheet', 'bad', 'no');
      } else if (name === 'purchase_failed' || (name === 'purchase_result' && det === 'failed')) add(e, `Payment failed${e.error ? ': ' + R.errName(e.error).toLowerCase() : ''}`, 'bad', 'no');
      else if (name === 'purchase_completed' || (name === 'purchase_result' && det === 'success')) add(e, 'Bought', 'good', 'ok');
      else if (name === 'sign_in_completed') add(e, 'Signed in', 'neutral', 'person');
      else if (name === 'mic_permission_result_denied') add(e, 'Said no to the microphone', 'bad', 'mic');
      else if (name === 'task_completed' || name === 'action_ticked') {
        if (ticks) { ticks.n++; ticks.text = `Ticked ${ticks.n} actions`; }
        else { ticks = add(e, 'Ticked an action', 'good', 'ok'); ticks.n = 1; }
      }
    }
    const d0 = out.length ? dayKey(out[0].ts) : null;
    return out.map((s) => ({ time: R.time(s.ts), day: dayKey(s.ts) !== d0 || out.some((x) => dayKey(x.ts) !== d0) ? R.day(s.ts) : '', text: s.text, kind: s.kind, icon: s.icon, key: dayKey(s.ts) }));
  };
  // The line under a person's code: country, phone, version.
  R.personLine = (A, row) => {
    const dv = arr(A && A.devices)[0] || {};
    const web = dv.channel === 'web' || (row && row.ch === 'web');
    const phone = web ? 'web' : dv.device ? (R.DEV[dv.device] || dv.device) : '';
    return [row && row.country, phone, !web && dv.version ? 'version ' + dv.version : ''].filter(Boolean).join(', ') || 'Nothing recorded yet';
  };

  // ---------- weeks (Coming back and Growth)
  // A week shows once it is over (7 days after it started). The newest such week, and the week 4 weeks before it.
  R.overWeeks = (D) => {
    const now = R.now(D);
    return arr(D.retention).filter((r) => r.week && date(r.week).getTime() + 7 * DAY <= now + 4 * HOUR)
      .sort((a, b) => date(b.week) - date(a.week));
  };
  R.twoWeeks = (D) => {
    const w = R.overWeeks(D);
    if (!w.length) return [];
    const back = w.find((r) => Math.round((date(w[0].week) - date(r.week)) / DAY) === 28);
    return back ? [w[0], back] : [w[0]];
  };

  // ---------- Coming back (OD06ComingBack)
  // return_by_notes (stage 5): { iphone: [{notes: '0'|'1'|'2-4'|'5+', people, back}], web: [...] }.
  const RGROUP = [['0', 'No note'], ['1', '1 note'], ['2-4', '2 to 4 notes'], ['5+', '5 or more']];
  R.comingBack = (D, plat) => {
    const goal = R.GOALS.backNextDay, rb = D.return_by_notes;
    const live = !!rb && typeof rb === 'object' && !Array.isArray(rb);
    const groupsOf = (rows) => RGROUP.map(([k, label]) => {
      const r = arr(rows).find((x) => String(x.notes) === k) || {};
      const people = R.num(r.people), back = R.num(r.back), share = R.pc(back, people);
      return { key: k, label, people, back, share, colour: share == null ? 'grey' : R.goal(share, goal).colour };
    });
    const ch = plat === 'web' ? 'web' : 'iphone';
    const groups = live ? groupsOf(rb[ch]) : [];
    const sum = (g) => g.reduce((a, x) => ({ people: a.people + x.people, back: a.back + x.back }), { people: 0, back: 0 });
    const web = live ? sum(groupsOf(rb.web)) : null;
    let tot = live ? sum(groups) : null;
    if (!tot && ch === 'iphone') { const f = R.finishedWeeks(D); tot = { people: f.installs, back: f.d1 }; }
    let title, subtitle;
    if (!tot) { title = 'Web returns are not counted yet'; subtitle = 'They fill in once the server counts them'; }
    else {
      subtitle = tot.people ? `${R.fmt(tot.back)} of ${R.fmt(tot.people)} ${ch === 'web' ? 'web' : 'iPhone'} people came back the next day` : 'Nothing counted yet';
      const big = groups.filter((g) => g.people >= R.TOO_FEW);
      const rising = big.length >= 2 && big.every((g, i) => !i || g.share > big[i - 1].share);
      if (tot.people < R.TOO_FEW) title = 'Too few people to say yet';
      else if (rising) title = 'The more they note, the more they return';
      else title = `${Math.round((100 * tot.back) / tot.people)} in 100 come back the next day`;
    }
    // Reminders (stage 5): people who kept one, people who opened one.
    const rm = D.reminders && typeof D.reminders === 'object' ? D.reminders : null;
    const rshare = rm && R.num(rm.kept) >= R.TOO_FEW ? R.pc(rm.opened, rm.kept) : null;
    const reminders = rm ? { opened: R.num(rm.opened), kept: R.num(rm.kept), colour: R.goal(rshare, goal).colour } : null;
    // Week by week: the newest week that is over, and the same week a month before.
    const cell = (a, b) => {
      const share = R.num(b) >= R.TOO_FEW ? R.pc(a, b) : null;
      return { text: share == null ? R.fmt(a) : `${R.fmt(a)}, ${share}%`, colour: R.goal(share, goal).colour, share };
    };
    const weeks = R.twoWeeks(D).map((r) => ({ week: R.day(r.week), weekAt: r.week, people: R.num(r.installs), back: cell(r.came_back_d1, r.installs), second: cell(r.second_note_d7, r.installs) }));
    let weekNote = '';
    if (weeks.length === 2 && weeks[0].second.share != null && weeks[1].second.share != null) {
      const [a, b] = weeks, x = a.second.share, y = b.second.share;
      const ended = date(R.FREE_PLAN_ENDED).getTime();
      if (y && x <= y / 2) weekNote = date(a.weekAt).getTime() >= ended && date(b.weekAt).getTime() < ended
        ? 'After the free plan ended, far fewer people made a second note.' : 'Far fewer people made a second note than a month before.';
      else if (x >= y * 1.5 && x - y >= 3) weekNote = 'More people made a second note than a month before.';
      else weekNote = 'About as many people made a second note as a month before.';
    }
    // Last screen before they left (paths.exits): the web's top three, and the iPhone's top one in a line.
    const ex = (c) => arr(D.paths && D.paths.exits).filter((x) => x.ch === c).sort((a, b) => R.num(b.people) - R.num(a.people));
    const sinceScreens = !D.since || date(D.since) < date(R.SINCE.iphoneScreens);
    const exitCh = plat === 'iphone' ? 'iphone' : 'web';
    const exits = ex(exitCh).slice(0, 3).map((x) => ({ label: R.screenName(x.screen), n: R.num(x.people) }));
    const ip = ex('iphone')[0];
    const exitSub = exitCh === 'web' ? 'Counted on the web' : `Counted on the iPhone${sinceScreens ? ' since ' + R.day(R.SINCE.iphoneScreens) : ''}`;
    const exitNote = plat === 'all' && ip ? `On iPhone: ${R.screenName(ip.screen).toLowerCase()}, ${R.people(ip.people)}.${sinceScreens ? ' Counted since ' + R.day(R.SINCE.iphoneScreens) + '.' : ''}` : '';
    const colours = new Set((groups.length ? groups.map((g) => g.colour) : weeks.flatMap((w) => [w.back.colour, w.second.colour])).filter((c) => c !== 'grey'));
    const legend = [['red', `Far off the ${goal}% goal`], ['amber', `Close to the ${goal}% goal`], ['green', 'Goal reached']].filter(([c]) => colours.has(c));
    return { title, subtitle, legend, live, groups, groupsSub: ch === 'web' ? 'Web people, by how many notes they made' : 'iPhone people, by how many notes they made',
      web, reminders, weeks, weekNote, exits, exitSub, exitNote };
  };

  // ---------- Growth (OD07Growth)
  R.growth = (D, plat) => {
    const now = R.now(D);
    // New people per week: the iPhone's weeks, or the web's from its people when Web is chosen.
    let weeks = R.twoWeeks(D).map((r) => ({ week: r.week, n: R.num(r.installs) }));
    if (plat === 'web') {
      const wp = arr(D.web && D.web.people), whole = wp.length && wp.length >= R.num(D.web && D.web.kpis && D.web.kpis.people);
      const ws = R.overWeeks(D);
      weeks = whole && ws.length ? R.twoWeeks(D).map((r) => {
        const a = date(r.week).getTime();
        return { week: r.week, n: wp.filter((p) => p.first && date(p.first).getTime() >= a && date(p.first).getTime() < a + 7 * DAY).length };
      }) : [];
    }
    let title, subtitle;
    if (weeks.length < 2) { title = weeks.length ? 'Too early to compare with a month ago' : 'Not enough weeks to compare yet'; subtitle = weeks.length ? `${R.fmt(weeks[0].n)} in the week of ${R.day(weeks[0].week)}` : 'A week counts once it is over'; }
    else {
      const [a, b] = weeks;
      title = a.n < R.TOO_FEW && b.n < R.TOO_FEW ? 'Too few people to say yet' : a.n < b.n * 0.9 ? 'Fewer new people than a month ago' : a.n > b.n * 1.1 ? 'More new people than a month ago' : 'About the same as a month ago';
      subtitle = `${R.fmt(a.n)} in the week of ${R.day(a.week)}, ${R.fmt(b.n)} in the week of ${R.day(b.week)}`;
    }
    // Apple Ads: totals for the period, and since when it is paused.
    const ad = D.ads || {}, t = ad.totals || {};
    const spendDays = arr(ad.daily).filter((d) => R.num(d.spend) > 0).sort((x, y) => date(y.day) - date(x.day));
    const camps = arr(ad.campaigns), paused = camps.length && camps.every((c) => String(c.state || '').toUpperCase() !== 'ENABLED' && String(c.state || '').toUpperCase() !== 'RUNNING');
    const last = spendDays[0] && spendDays[0].day;
    const adsSub = !camps.length && !last ? 'No campaigns yet' : paused ? (last ? `Paused since ${R.day(last)}` : 'Paused') : last ? `Running, last spend on ${R.day(last)}` : 'Running, no spend yet';
    const installs = R.num(t.installs), spend = R.num(t.spend);
    const ads = { sub: adsSub, installs, each: installs ? R.usd2(spend / installs) : null, spend: R.usd2(spend), any: installs > 0 || spend > 0 };
    // Emails: sent, clicks, unsubscribed and bought, iPhone and web together.
    const em = D.emails && typeof D.emails === 'object' ? D.emails : null;
    let emails = null;
    if (em) {
      const w = em.window || {}, sent = R.num(w.sent), clicked = R.num(w.clicked), out = R.num(w.optouts);
      const bought = arr(em.clicks).reduce((a, c) => a + R.num(c.bought), 0);
      const cs = sent >= R.TOO_FEW ? R.pc(clicked, sent) : null;
      emails = { sent, clicked, out, bought, clickColour: cs == null ? 'muted' : R.goal(cs, R.EMAIL_CLICK_GOAL).colour, outColour: out ? 'amber' : 'green', boughtColour: bought ? 'green' : 'red' };
    }
    // Website visitors: first visit, onboarding, finished it, got a note (web.funnel and web.moments, people).
    const W = D.web || {}, mom = (e) => { const x = arr(W.moments).find((m) => m.event === e); return x ? R.num(x.people) : 0; };
    const visitors = W.funnel ? [
      { key: 'landed', label: 'First visit', n: R.num(W.funnel.landed) },
      { key: 'onb', label: 'Reached onboarding', n: mom('onb_view') },
      { key: 'done', label: 'Finished it', n: mom('onb_complete') },
      { key: 'note', label: 'Got a note', n: mom('first_note_organized') },
    ] : [];
    // The web counts from 6 December under Since 2.0; the other periods are the same as the filter.
    const webPeriod = (D.window || 'since2') === 'since2' ? `Counted from ${R.day(R.SINCE.webSince2)}. ` : '';
    // Where web visitors come from: too early until 7 days are counted.
    const counted = daysBetween(R.SINCE.sources, now);
    const bySrc = {};
    arr(D.sources && D.sources.first).forEach((s) => { const k = s.source || 'unknown'; bySrc[k] = (bySrc[k] || 0) + R.num(s.visitors); });
    const SRC = { notomix_site: 'Our own website', direct: 'Typed the address', email: 'Our emails', google: 'Google', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', reddit: 'Reddit', x: 'X', youtube: 'YouTube' };
    const sources = Object.entries(bySrc).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => ({ label: SRC[k] || k.replace(/_/g, ' '), n }));
    return { title, subtitle, ads, emails, visitors, visitorsSub: `${webPeriod}Teal got this far. Red left before this step.`,
      sourcesEarly: counted < R.SOURCES_DAYS, sourcesSince: `Counting started on ${R.day(R.SINCE.sources)}.`, sources };
  };

  // The rules the page shows in Do these first: red and amber, highest first.
  R.doFirst = (D) => R.rules(D).filter((r) => r.sev === 'red' || r.sev === 'amber');

  root.OwnerRules = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
