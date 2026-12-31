// Everything we record, on the page it belongs to (owner, 31 Dec 2026): every app
// event log-event accepts and every server log, read from the server's "records"
// answer (owner_records in the NotoMix repo). Plain functions over that answer,
// tested in the NotoMix repo. No numbers live here, only where each record goes.
(function (root) {
  'use strict';
  const R = root.OwnerRules || (typeof require !== 'undefined' ? require('./rules.js') : null);
  const X = {};
  const arr = (v) => (Array.isArray(v) ? v : []);
  const num = (v) => { const n = Number(v || 0); return Number.isFinite(n) ? n : 0; };

  // Every event log-event accepts (supabase/functions/log-event/handler.ts), so a
  // record that has never arrived still has a place and shows as "Not recorded yet".
  X.ALLOWED = ('app_first_open mic_permission_requested mic_permission_result_granted mic_permission_result_denied recording_started ' +
    'recording_completed process_note_result_success process_note_result_failure note_viewed share_extension_used paywall_shown paywall_dismissed ' +
    'purchase_completed brief_scheduled brief_opened recording_abandoned recording_discarded silence_warning_shown silence_warning_result ' +
    'process_failure_choice note_import_result subscription_renewed purchase_restored task_completed task_created note_milestone purchase_result ' +
    'recording_paused recording_resumed recording_interrupted recording_recovered recording_saved recording_limit_warning recording_limit_reached ' +
    'recording_part_continued upload_started upload_succeeded upload_failed transcription_started transcription_succeeded transcription_failed ' +
    'organization_started organization_succeeded organization_failed processing_retried processing_cancelled first_useful_result note_completed ' +
    'guidance_tip_shown guidance_tip_dismissed guidance_step_completed guidance_tip_completed guidance_stopped guidance_restarted noto_tapped ' +
    'promise_kept_shown insights_card_viewed daily_noto_opened weekly_story_opened weekly_story_shared promise_shared promise_share_stopped ' +
    'calm_mode_toggled overdue_option_chosen onboarding_started try_it_now_tapped first_note_recorded first_note_typed magic_shown sign_in_completed ' +
    'landed_today remind_ask_accepted remind_ask_declined plan_selected purchase_started purchase_failed restore_tapped restore_completed ' +
    'lifetime_offer_shown capture_chosen continue_free_tapped lifetime_sheet_view notes_restored_from_icloud owner_offer_redeemed ' +
    'owner_offer_unavailable owner_offer_view paywall_view purchase_cancelled paywall_soft_catch paywall_cancel_reason renewal_off_seen ' +
    'renewal_off_card purchase_approved purchase_succeeded note_shared entry_used session_failed onboarding_welcome_shown onboarding_get_started ' +
    'onboarding_have_account first_note_saved app_opened sale_banner_shown sale_sticky_shown sale_sticky_tapped paywall_purchase share_card_shown ' +
    'share_tapped follow_tapped gift_shown gift_played gift_started gift_offer_tapped gift_dismissed gift_notify_answer today_upnext_done ' +
    'today_list_chip_open today_lists_board_open add_sheet_option first_reminder_ask paywall_auto_open note_fold_open actions_quick_time ' +
    'trial_reminder_scheduled trial_reminder_skipped trial_reminder_synced trial_reminder_shown trial_reminder_opened trial_reminder_choice ' +
    'trial_reminder_cleared trial_calendar whats_new_view visit_source whats_new_tap tip_view tip_tap tip_close import_completed note_created ' +
    'note_organized action_timed capture_blocked capture_abandoned note_failed today_state action_done_source reminder_opened paywall_period_select ' +
    'paywall_period_fallback onb_view onb_answer onb_back onb_voice_try onb_complete onb_setup_edited onb_step_time onb_left plan_fit plan_pick ' +
    'first_note_view first_note_started first_note_organized first_note_skipped first_note_failed home_box_used first_reminder_set ' +
    'morning_brief_opt_in signin_offer_view signin_done signin_skipped account_linked account_merged device_handoff account_deleted cancel_reason ' +
    'cancel_reason_skipped paywall_demo_started paywall_demo_completed paywall_demo_replayed paywall_plan_selected paywall_billing_period_changed ' +
    'paywall_compare_plans_opened paywall_cta_tapped paywall_left_app feature_used simple_action_created first_session_started first_action_created ' +
    'first_reminder_accepted notification_permission_result morning_time_chosen morning_notification_opened action_ticked reminder_done ' +
    'reminder_snooze missed_moved missed_undo missed_reschedule plan_day_shown plan_day_applied plan_day_dismissed progress_opened goal_changed ' +
    'streak_earnback_started streak_earnback_done recap_opened reward_earned reward_shared reward_used week_start_set meeting_screen_shared ' +
    'meeting_screen_kept minutes_followup minutes_exported meeting_from_recording recording_kind_switched meeting_nudge ' +
    'account_created_after_first_action recording_too_short nothing_heard_choice note_timing recording_start_failed repeat_set checklist_used ' +
    'evening_line_answer screen_viewed ui_tap client_error notification_opened day2_card_answer calendar_added_today tell_choice trial_unused_card ' +
    'welcome_back_shown welcome_back_continue welcome_back_other welcome_back_forget').split(' ');

  // Where each record goes. The first rule that matches wins; a record no rule
  // knows goes to Problems as "Not placed yet", so nothing is ever left out.
  const PLACES = [
    ['first-note', /^(plan_fit|plan_pick|first_note_|first_session_started|first_action_created|account_created_after_first_action)/],
    ['coming-back', /^(plan_day_|first_reminder_|first_useful_result)/],
    ['money', /^(paywall|purchase|subscription|plan_selected|sale_|lifetime|owner_offer|restore_|renewal_off|trial_|cancel_reason|continue_free|gift_offer)/],
    ['problems', /(_failed$|_failure$|^client_error$|^capture_blocked$|^capture_abandoned$|^session_failed$|^processing_retried$|^processing_cancelled$|^process_failure_choice$|^recording_interrupted$|^recording_recovered$|^recording_start_failed$|^recording_abandoned$)/],
    ['first-note', /^(app_first_open|onboarding_|onb_|try_it_now|magic_shown|capture_chosen|mic_permission|recording_|upload_|transcription_|organization_|process_note_|note_|notes_restored|silence_warning|nothing_heard|share_extension|entry_used|landed_today|import_completed|add_sheet_option|first_)/],
    ['growth', /^(share_|promise_share|follow_|visit_source|gift_|signin_|sign_in_|account_linked|account_merged|welcome_back_|device_handoff|home_box_used)/],
    ['coming-back', /^(brief_|daily_noto|weekly_story|reminder_|remind_ask|morning_|evening_|notification_|today_|whats_new|tip_|guidance_|missed_|progress_|goal_|streak_|recap_|reward_|week_start|day2_|calendar_added|insights_|promise_kept|noto_tapped|calm_mode|overdue_|action|task_|simple_action|feature_used|checklist_used|repeat_set|meeting_|minutes_|tell_choice|recording_kind|app_opened|screen_viewed|ui_tap|account_deleted)/],
  ];
  X.place = (e) => { for (const [page, re] of PLACES) if (re.test(e)) return page; return 'problems'; };
  X.placed = (e) => PLACES.some(([, re]) => re.test(e));
  // A record that means something went wrong: more of it is bad news.
  const BAD = /(_failed$|_failure$|error|blocked|abandoned|interrupted|too_short|limit_reached|nothing_heard|retried|cancelled$|_left$|left_app|deleted$|unavailable$)/;
  X.bad = (e) => BAD.test(e);
  X.label = (e) => { const s = String(e).replace(/_/g, ' ').replace(/\bonb\b/, 'onboarding').replace(/\bui\b/, 'UI').replace(/\bicloud\b/, 'iCloud'); return s.charAt(0).toUpperCase() + s.slice(1); };

  // The server's functions and other logs, by page.
  const FN_PAGE = (fn) => (/paddle|app-store|subscription|trial|offer/.test(fn) ? 'money'
    : /email|unsubscribe|site|inbound/.test(fn) ? 'growth'
    : /remind|brief|nudge|notif|digest/.test(fn) ? 'coming-back' : 'problems');
  X.fnPage = FN_PAGE;

  const WIN_WORDS = { '24h': 'the 24 hours', '7d': 'the 7 days', '30d': 'the 30 days' };
  // Top lists from both platforms, added together, biggest first.
  const mergeTop = (lists, k) => {
    const m = new Map();
    lists.forEach((l) => arr(l).forEach(([w, n]) => m.set(w, (m.get(w) || 0) + num(n))));
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, k);
  };

  // Each record for one platform choice: "all" adds iPhone and web together.
  X.rows = (D, plat) => {
    const rec = D && D.records;
    if (!rec) return null;
    const by = new Map();
    arr(rec.events).forEach((r) => {
      if (plat !== 'all' && r.src !== plat) return;
      const o = by.get(r.e) || { e: r.e, n: 0, p: 0, pn: null, pp: null, first: null, last: null, errs: [], det: [], src: [] };
      o.n += num(r.n); o.p += num(r.p);
      if (r.pn != null) { o.pn = num(o.pn) + num(r.pn); o.pp = num(o.pp) + num(r.pp); }
      if (r.first && (!o.first || r.first < o.first)) o.first = r.first;
      if (r.last && (!o.last || r.last > o.last)) o.last = r.last;
      o.errs = mergeTop([o.errs, r.errs], 3); o.det = mergeTop([o.det, r.det], 3); o.src.push(r.src);
      by.set(r.e, o);
    });
    return [...by.values()];
  };

  // What is worth saying about one record. Rises and drops need 20 people
  // (R.TOO_FEW) on one side; "New" and "Stopped" are facts and need no minimum.
  X.judge = (r, rec) => {
    const since = rec && rec.since, compare = rec && rec.prev_since != null;
    const bad = X.bad(r.e) || false;
    if (compare && r.first && since && r.first >= since && r.n > 0) return { colour: bad ? 'red' : 'green', word: 'New', why: 'new' };
    if (compare && r.n === 0 && num(r.pn) >= 5) return { colour: bad ? 'green' : 'amber', word: 'Stopped', why: 'stopped' };
    if (compare && Math.max(r.n, num(r.pn)) >= 10 && Math.max(r.p, num(r.pp)) >= (R ? R.TOO_FEW : 20)) {
      const ch = (r.n - num(r.pn)) / Math.max(1, num(r.pn));
      const pct = Math.round(Math.abs(ch) * 100);
      if (ch >= 0.5) return { colour: bad ? 'red' : 'green', word: 'Up ' + pct + '%', why: 'up' };
      if (ch <= -0.5) return { colour: bad ? 'green' : 'amber', word: 'Down ' + pct + '%', why: 'down' };
    }
    return null;
  };

  const ORDER = { red: 0, amber: 1, green: 2, grey: 3 };
  // One page's card: its records, what changed, and what never arrived.
  X.forPage = (D, page, plat) => {
    const rec = D && D.records;
    const all = X.rows(D, plat);
    if (!all) return { live: false };
    const rows = all.filter((r) => X.place(r.e) === page)
      .map((r) => ({ ...r, label: X.label(r.e), state: X.judge(r, rec), unplaced: !X.placed(r.e) }))
      .sort((a, b) => b.n - a.n || String(b.last).localeCompare(String(a.last)));
    const seen = new Set(arr(rec.events).map((r) => r.e));
    const unseen = X.ALLOWED.filter((e) => !seen.has(e) && X.place(e) === page).map(X.label);
    const highlights = rows.filter((r) => r.state).sort((a, b) => ORDER[a.state.colour] - ORDER[b.state.colour] || b.n - a.n);
    const compare = rec.prev_since != null;
    const sub = `${rows.length} ${rows.length === 1 ? 'kind' : 'kinds'} of record` +
      (compare ? `, compared with ${WIN_WORDS[rec.window] || 'the time'} before` : ', since 2.0') +
      (plat === 'all' ? ', iPhone and web' : plat === 'web' ? ', web' : ', iPhone');
    return { live: true, compare, rows, unseen, highlights, sub };
  };

  // Overview: what changed anywhere, worst first, with the page it lives on.
  X.overview = (D, plat, limit = 8) => {
    if (!D || !D.records) return { live: false };
    const out = [];
    ['first-note', 'money', 'problems', 'coming-back', 'growth'].forEach((page) => {
      const c = X.forPage(D, page, plat);
      c.highlights.forEach((r) => out.push({ ...r, page }));
    });
    X.server(D).forEach((s) => { if (s.state) out.push({ e: s.fn, label: s.label, n: s.n, state: s.state, page: s.page }); });
    out.sort((a, b) => ORDER[a.state.colour] - ORDER[b.state.colour] || b.n - a.n);
    return { live: true, compare: D.records.prev_since != null, rows: out.slice(0, limit), more: Math.max(0, out.length - limit) };
  };

  // Server functions: calls, failures and why. A failure share that doubled is red.
  X.server = (D) => {
    const rec = D && D.records;
    if (!rec) return [];
    const compare = rec.prev_since != null;
    return arr(rec.server).map((s) => {
      const n = num(s.n), bad = num(s.bad), pn = num(s.pn), pbad = num(s.pbad);
      const share = n ? bad / n : 0, pshare = pn ? pbad / pn : 0;
      let state = null;
      if (n >= 10 && bad > 0 && (!compare ? share >= 0.2 : share >= 0.1 && share >= 2 * pshare)) state = { colour: 'red', word: Math.round(share * 100) + '% failed', why: 'failing' };
      else if (compare && n === 0 && pn >= 5) state = { colour: 'amber', word: 'Stopped', why: 'stopped' };
      return { fn: s.fn, label: s.fn, page: FN_PAGE(s.fn), n, bad, pn: compare ? pn : null, pbad: compare ? pbad : null,
        p50: s.p50, last: s.last, lastBad: s.last_bad, why: arr(s.why), state };
    });
  };

  root.OwnerRecords = X;
  if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
