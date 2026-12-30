// Rules that write the owner page (PROMPT.md section 6): plain functions over the server's answer,
// with tests in the private NotoMix repo. The only fixed numbers here are the goals and the
// version that first had the simple screens.
(function (root) {
  'use strict';
  const R = {};
  // Goals: reached is green, from 75 percent of the goal amber ("Close"), below that red ("Far off").
  R.GOALS = { firstNote: 40, backNextDay: 15, organize: 95 };
  // The first app version with the simple screens; versions before it are "Until now".
  R.SIMPLE_VERSION = '2.5';
  R.TOO_FEW = 20;
  const TZ = 'Asia/Dubai';
  const DAY = 86400000;

  R.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  R.num = (v) => Number(v || 0);
  R.fmt = (v) => { v = R.num(v); return v >= 10000 ? (v / 1000).toFixed(v >= 100000 ? 0 : 1) + 'k' : v.toLocaleString('en-US'); };
  R.pc = (a, b) => (R.num(b) ? Math.round((100 * R.num(a)) / R.num(b)) : null);
  R.people = (n) => (R.num(n) === 1 ? '1 person' : R.fmt(n) + ' people');
  const date = (t) => (t ? new Date(String(t).length === 10 ? t + 'T12:00:00Z' : t) : null);
  R.day = (t) => (t ? date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: TZ }) : 'Not recorded');
  R.time = (t) => date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
  R.now = (D) => (D && D.refreshed_at ? date(D.refreshed_at).getTime() : Date.now());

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

  const paying = (D) => R.num(D.revenue && D.revenue.apple && D.revenue.apple.paying) + R.num(D.revenue && D.revenue.web && D.revenue.web.paying);
  const step = (D, s) => { const x = (D.onboarding || []).find((o) => o.step === s); return x ? R.num(x.installs) : 0; };

  R.overview = (D) => {
    const k = D.kpis || {};
    const newP = R.num(k.new_installs), act = R.num(k.activated), pay = paying(D);
    let title;
    if (newP < R.TOO_FEW) title = 'Too few people to say yet';
    else {
      const first = act ? `1 in ${Math.max(1, Math.round(newP / act))} gets a first note.` : 'Nobody gets a first note yet.';
      title = `${first} ${pay ? `${R.people(pay)} pay.` : 'Nobody pays yet.'}`;
    }
    const subtitle = `${R.fmt(newP)} new ${newP === 1 ? 'person' : 'people'} ${PERIOD[D.window] || PERIOD.since2}` + (D.since && D.refreshed_at ? `, ${range(D.since, D.refreshed_at)}` : '');
    const funnel = [
      ['app_first_open', 'Opened the app'], ['onboarding_get_started', 'Tapped Get started'], ['capture_chosen', 'Chose talk or type'],
      ['process_note_result_success', 'First note organized'], ['first_note_saved', 'Saved it'],
    ].map(([key, label]) => ({ key, label, n: step(D, key) }));
    return { title, subtitle, funnel: funnel[0].n ? funnel : [] };
  };

  // ---------- problems and their state (section 6)
  // Not fixed: stops someone from making a note or paying, seen in the last 3 days or last seen unknown.
  // Looks fixed: not seen for 14 days. Watch: everything between. A person's own connection is never more than Watch.
  R.problemState = (p, now) => {
    const age = p.last ? (now - date(p.last).getTime()) / DAY : null;
    if (age != null && age >= 14) return 'green';
    if (p.ownConnection) return 'amber';
    if (p.blocks && (age == null || age <= 3)) return 'red';
    return 'amber';
  };

  R.problemList = (D) => {
    const now = R.now(D), out = [];
    const q = D.quality || {};
    const quota = (q.server_refusals || []).find((r) => r.error === 'quota_exceeded');
    if (quota && R.num(quota.n)) out.push({ key: 'quota', name: 'Refused, no plan or limit reached', people: R.num(quota.people), times: R.num(quota.n), last: quota.last || null, v: quota.v || null, blocks: true });
    const webFailed = R.num(D.paywall_web && D.paywall_web.failed);
    if (webFailed) {
      const ch = ((D.buyers && D.buyers.paywall && D.buyers.paywall.channels) || []).find((c) => c.ch === 'web');
      out.push({ key: 'web_checkout', name: 'Web checkout fails', people: ch ? R.num(ch.failed) : null, times: webFailed, last: (D.paywall_web && D.paywall_web.failed_last) || null, reasons: (D.paywall_web && D.paywall_web.failed_reasons) || null, blocks: true });
    }
    const nf = (D.attention || []).find((a) => a.kind === 'note_failures');
    if (nf && R.num(nf.failed)) out.push({ key: 'notes_failed', name: 'Notes that failed, all reasons', people: R.num(nf.people), times: R.num(nf.failed), last: nf.last || null, reasons: nf.reasons || [], blocks: true });
    out.forEach((p) => { p.state = R.problemState(p, now); });
    const rank = { red: 0, amber: 1, green: 2 };
    return out.sort((a, b) => rank[a.state] - rank[b.state] || R.num(b.people) - R.num(a.people) || R.num(b.times) - R.num(a.times));
  };

  // ---------- Do these first: rules with a score, red or amber, highest first.
  // Stage 0 holds the three rules section 6 adds; the old page's rules join them in stage 1.
  R.doFirst = (D) => {
    const now = R.now(D), list = [];
    const add = (r) => list.push(r);
    const q = D.quality || {};
    const quota = (q.server_refusals || []).find((r) => r.error === 'quota_exceeded');
    if (quota && R.num(quota.n)) {
      const recent = !quota.last || (now - date(quota.last).getTime()) / DAY <= 3;
      if (recent) {
        const n = R.num(quota.people);
        add({ score: 130, sev: 'red', link: 'people', title: n === 1 ? '1 person was refused a note' : `${R.fmt(n)} people were refused a note`,
          why: `${R.fmt(quota.n)} ${R.num(quota.n) === 1 ? 'time' : 'times'}, ${quota.last ? 'last on ' + R.day(quota.last) : 'last day not recorded'}. Check that nobody was stopped during their free days.`,
          linkText: n === 1 ? 'See the person' : `See the ${R.fmt(n)} people`, todo: 'Check that nobody was stopped during their free days.' });
      }
    }
    const webFailed = R.num(D.paywall_web && D.paywall_web.failed);
    if (webFailed) {
      const ch = ((D.buyers && D.buyers.paywall && D.buyers.paywall.channels) || []).find((c) => c.ch === 'web');
      const reasons = (D.paywall_web && D.paywall_web.failed_reasons) || [];
      const who = ch && R.num(ch.failed) ? `${R.people(ch.failed)}, ` : '';
      const top = reasons[0];
      add({ score: 120, sev: 'red', link: 'money', title: 'Web checkout keeps failing',
        why: `${who}${R.fmt(webFailed)} ${webFailed === 1 ? 'failure' : 'failures'}. ` + (top ? `Top reason: ${R.reasonSentence(top.reason)}, ${R.fmt(top.n)} times.` : 'No reason was saved, so nobody can see why.'),
        linkText: 'See the attempts', todo: 'Open the attempts under Money and check the error Paddle gave.' });
    }
    const out = q.outcomes || {};
    const notesAll = Object.values(out).reduce((a, b) => a + R.num(b), 0);
    const nf = (D.attention || []).find((a) => a.kind === 'note_failures');
    if (notesAll >= R.TOO_FEW) {
      const bad = R.num(out.failed) + R.num(out.no_connection), p = R.pc(bad, notesAll);
      if (p >= 10) {
        const failed = R.num(out.failed), top = nf && (nf.reasons || [])[0];
        add({ score: 110, sev: 'red', link: 'first-note', title: `${R.fmt(failed)} ${failed === 1 ? 'note' : 'notes'} failed`,
          why: (nf ? `${R.people(nf.people)} lost a note.` : `${p}% of notes did not get organized.`) + (top ? ` Top reason: ${R.reasonSentence(top.error)}, ${R.fmt(top.n)} times.` : ''),
          linkText: 'See the reasons', todo: 'Fix the top reason first; it is listed under Problems.' });
      }
    }
    return list.filter((r) => r.sev === 'red' || r.sev === 'amber').sort((a, b) => b.score - a.score);
  };

  root.OwnerRules = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
