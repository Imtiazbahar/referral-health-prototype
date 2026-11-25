/* Referral Health prototype. Vanilla JS, no library. All data comes from data.js (RH_DATA, RH_RULES). */
(() => {
  'use strict';
  const D = window.RH_DATA, R = window.RH_RULES, W = D.words, MN = D.months.names;
  const K = D.peter.kellaway, E = K.email;
  const app = document.getElementById('app');
  const KEY = 'rh-prototype-state-v1';

  /* ---------- Icons (lucide, 24 grid, stroke 2) ---------- */
  const IC = {
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'minus': '<path d="M5 12h14"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'timer': '<path d="M10 2h4"/><path d="m12 14 3-3"/><circle cx="12" cy="14" r="8"/>',
    'clock-alert': '<path d="M12 6v6l4 2"/><path d="M16 21.16a10 10 0 1 1 5-13.516"/><path d="M20 11.5v6"/><path d="M20 21.5h.01"/>',
    'ban': '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[n] || ''}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chg = (m) => { const d = m[2] - m[0]; return d < 0 ? '−' + (-d) : d > 0 ? '+' + d : '0'; };
  const money = (n) => '$' + Number(n).toLocaleString('en-AU', { maximumFractionDigits: 0 });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const isPhone = (v) => /^[+()\d\s-]{8,}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 8;
  const toInt = (v) => (String(v).trim() === '' ? 0 : parseInt(v, 10));
  const okCell = (v) => String(v).trim() === '' || /^\d+$/.test(String(v).trim());
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------- State ---------- */
  const emptyRows = (n) => Array.from({ length: n }, () => ({ name: '', m: ['', '', ''], people: [] }));
  function fresh() {
    return {
      side: 'practice', route: 'p1', last: { practice: 'p1', peter: 'home' }, hintSeen: false, flash: '', note: '',
      failNext: false, hold: false, mode: '', kBackup: null,
      // P1
      pcase: 'clean', files: [], problem: null, shortOK: false, handOpen: false, handEmail: '', handErr: '', handSent: null,
      typedOpen: false, typedRows: emptyRows(10), typedPeople: -1, typedKept: false, typedErr: {},
      p1b: { cols: ['Column A', 'Column B', 'Column C', 'Column D', 'Column E'], noClinic: false, pairs: [true, true] },
      handReleased: false,
      // Report
      ds: null, picks: null, open: {}, popen: {}, grp: {}, copy: { open: false, email: '', err: '', sent: '' }, replaceOpen: false,
      // D1 / D2 / N1
      d1: { name: '', practice: '', contact: '', someone: false, otherName: '', otherContact: '', best: '', errs: {}, sending: false, notSent: false, fails: 0 },
      request: null, updated: false, notNow: null, later: { tick: false, contact: '', state: '', err: '' },
      // Peter
      signedIn: D.peter.signedIn, pf: 'Everyone', pstatus: 'All statuses', pclosed: false, psearch: '', pEmpty: false, claims: {},
      hand: { holder: null, releasing: false, released: false, cannot: false, reason: '', cannotDone: false, stop: false, stopDone: false, which: 'sample' },
      k: null, view: 'request'
    };
  }
  let S = load() || fresh();
  function load() { try { const v = localStorage.getItem(KEY); return v ? Object.assign(fresh(), JSON.parse(v)) : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* works without storage */ } }

  /* ---------- Report rules (computed from the data, thresholds from RH_RULES) ---------- */
  function baseClinics() { return D.clinics.map((c) => ({ name: c.name, kind: c.kind, people: c.people.map(([n, m]) => ({ name: n, m: m.slice() })) })); }
  function withTotals(cl) { cl.forEach((c) => { if (!c.m) c.m = [0, 1, 2].map((i) => c.people.reduce((s, p) => s + (p.m ? p.m[i] : 0), 0)); }); return cl; }
  function typedClinics(rows) {
    return rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), kind: '', m: r.m.map(toInt), people: r.people.filter((p) => p.trim()).map((p) => ({ name: p.trim(), m: null })) }));
  }
  function buildDataset(kind) {
    let cl = baseClinics();
    if (kind === 'missing') cl.forEach((c) => { if (c.kind === 'GP') { c.star = true; c.people.forEach((p) => { p.m[2] = 0; }); } });
    if (kind === 'nobody') cl = cl.filter((c) => D.nobodyClinics.includes(c.name));
    if (kind === 'typed') cl = typedClinics(S.typedRows);
    return { kind, clinics: withTotals(cl), source: kind === 'typed' ? 'typed' : 'files', hand: false };
  }
  function compute(ds) {
    const cl = ds.clinics.map((c) => Object.assign({}, c, { drop: c.m[0] - c.m[2], group: '' }));
    const smallNumbers = !cl.some((c) => c.m.some((v) => v > R.SMALL_NUMBERS_MAX));
    const r = { sentNone: [], fewer: [], small: [], person: [], rest: [], smallNumbers, all: [0, 1, 2].map((i) => cl.reduce((s, c) => s + c.m[i], 0)) };
    for (const c of cl) {
      if (smallNumbers) { c.group = 'rest'; r.rest.push(c); continue; }
      if (c.m[0] >= R.SENT_NONE_MIN_EARLIEST && c.m[2] === 0) { c.group = 'none'; r.sentNone.push(c); continue; }
      if (c.m[2] > 0 && c.drop >= R.FEWER_MIN_DROP && c.drop >= c.m[0] * R.FEWER_MIN_FRACTION) { c.group = 'fewer'; r.fewer.push(c); continue; }
      if (c.drop > 0) { c.group = 'small'; r.small.push(c); }
      const qp = c.people.filter((p) => p.m && p.m[0] >= R.PERSON_QUIET_MIN_EARLIEST && p.m[2] === 0);
      if (qp.length) { r.person.push({ clinic: c, people: qp }); if (!c.group) c.group = 'person'; }
      if (!c.group) { c.group = 'rest'; r.rest.push(c); }
    }
    const ord = (a, b) => (b.drop - a.drop) || ((a.group === 'none' ? 0 : 1) - (b.group === 'none' ? 0 : 1)) || (b.m[0] - a.m[0]);
    r.sentNone.sort(ord); r.fewer.sort(ord); r.small.sort(ord);
    r.quiet = r.sentNone.concat(r.fewer).sort(ord);
    r.count = r.quiet.reduce((s, c) => s + c.drop, 0);
    r.bars = [r.quiet.reduce((s, c) => s + c.m[0], 0), r.quiet.reduce((s, c) => s + c.m[2], 0)];
    r.maxDrop = Math.max(1, ...r.quiet.map((c) => c.drop));
    r.clinicCount = cl.filter((c) => c.m.some((v) => v > 0)).length;
    r.peopleCount = cl.reduce((s, c) => s + c.people.filter((p) => !p.m || p.m.some((v) => v > 0)).length, 0);
    r.byName = {}; cl.forEach((c) => { r.byName[c.name] = c; });
    r.clinics = cl; r.ds = ds;
    return r;
  }
  function defaultPicks(r) {
    const p = {};
    r.quiet.forEach((c, i) => { const on = i < R.SUGGEST_TOP; p[c.name] = { on, people: {} }; c.people.forEach((x) => { p[c.name].people[x.name] = on; }); });
    return p;
  }
  function pickState(picks, c) {
    const p = picks && picks[c.name];
    if (!p || !p.on) return 'off';
    if (!c.people.length) return 'on';
    const v = c.people.map((x) => p.people[x.name] !== false);
    return v.every(Boolean) ? 'on' : 'some';
  }
  function pickSummary(r, picks) {
    const order = r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c)));
    const on = order.filter((c) => pickState(picks, c) !== 'off');
    const people = on.reduce((s, c) => s + c.people.filter((x) => picks[c.name].people[x.name] !== false).length, 0);
    return { clinics: on, n: on.length, people };
  }
  function fileReadback(f) {
    const cl = withTotals(baseClinics()).filter((c) => c.kind === f.kind && c.m[f.month] > 0);
    return { clinics: cl.length, people: cl.reduce((s, c) => s + c.people.filter((p) => p.m[f.month] > 0).length, 0) };
  }

  // Check the computation against the content designer's hand-worked figures. Differences go to the console.
  (function sampleCheck() {
    const out = [];
    const t = (label, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${label}: computed ${JSON.stringify(a)}, data file ${JSON.stringify(b)}`); };
    const save0 = S.typedRows; S.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() }));
    const ex = D.expected;
    const c = compute(buildDataset('clean'));
    t('clean count', c.count, ex.clean.count); t('clean quiet', c.quiet.length, ex.clean.quiet); t('clean bars', c.bars, ex.clean.bars);
    t('clean all', [c.all[0], c.all[2]], ex.clean.all); t('clean small', c.small.length, ex.clean.small); t('clean person', c.person.length, ex.clean.person);
    t('clean clinics', c.clinicCount, ex.clean.clinics); t('clean people', c.peopleCount, ex.clean.people);
    const ps = pickSummary(c, defaultPicks(c)); t('first pick clinics', ps.n, ex.clean.pickClinics); t('first pick people', ps.people, ex.clean.pickPeople);
    const m = compute(buildDataset('missing')); t('missing count', m.count, ex.missing.count); t('missing quiet', m.quiet.length, ex.missing.quiet);
    const ty = compute(buildDataset('typed')); t('typed count', ty.count, ex.typed.count); t('typed quiet', ty.quiet.length, ex.typed.quiet); t('typed bars', ty.bars, ex.typed.bars);
    const nb = compute(buildDataset('nobody')); t('nobody count', nb.count, ex.nobody.count); t('nobody all', [nb.all[0], nb.all[2]], ex.nobody.all); t('nobody small', nb.small.length, ex.nobody.small);
    t('nobody clinics', nb.clinicCount, ex.nobody.clinics); t('nobody people', nb.peopleCount, ex.nobody.people);
    D.files.forEach((f) => { const rb = fileReadback(f); t('file ' + f.name, [rb.clinics, rb.people], [f.clinics, f.people]); });
    S.typedRows = save0;
    window.RH_SAMPLE_CHECK = out;
    if (out.length) console.warn('[RH prototype] Sample data differs from computation:\n' + out.join('\n'));
    else console.info('[RH prototype] Sample check: every figure in the data file matches the computation.');
  })();

  /* ---------- Small render helpers ---------- */
  const xrule = (light) => `<div class="xrule${light ? ' light' : ''}" aria-hidden="true"><span class="x x0"></span><span class="x x1"></span><span class="x x2"></span><span class="x x3"></span><span class="x x4"></span></div>`;
  const ruleRow = () => `<div class="wrap">${xrule()}</div>`;
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(' ');
  function btn(kind, label, act, o = {}) {
    return `<button ${attrs({ type: o.type || 'button', class: `btn ${kind}${o.busy ? ' busy' : ''}`, 'data-act': act, 'data-arg': o.arg, id: o.id, 'aria-disabled': o.disabled ? 'true' : undefined, 'aria-describedby': o.describedby })}><span class="lab">${esc(label)}</span><span class="arr">${ic(o.icon || 'arrow-right')}</span></button>`;
  }
  const link = (label, act, arg, extra = '') => `<button type="button" class="link ${extra}" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${esc(label)}</button>`;
  const noteFor = (key) => (S.note === key ? `<span class="inline-note" role="status">${esc(W.notInPrototype)}</span>` : '');
  const footer = () => `${ruleRow()}<div class="wrap footer">Referral numbers only. Practice-owned. No patient records.</div>`;
  function field(o) {
    const err = o.err ? `<div class="err" id="${o.id}-err">${ic('triangle-alert')}<span>${esc(o.err)}</span></div>` : '';
    const help = o.help ? `<div class="help" id="${o.id}-help">${esc(o.help)}</div>` : '';
    const desc = [o.err ? o.id + '-err' : '', o.help ? o.id + '-help' : ''].filter(Boolean).join(' ') || undefined;
    const input = o.textarea
      ? `<textarea ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), 'data-bind': o.bind, 'data-live': o.live, 'aria-describedby': desc, 'aria-invalid': o.err ? 'true' : undefined, disabled: o.disabled, rows: 3 })}>${esc(o.value)}</textarea>`
      : `<input ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), type: o.type || 'text', value: o.value, 'data-bind': o.bind, 'data-live': o.live, placeholder: o.placeholder, autocomplete: o.autocomplete || 'off', 'aria-describedby': desc, 'aria-invalid': o.err ? 'true' : undefined, disabled: o.disabled, inputmode: o.inputmode })}>`;
    return `<div class="field" style="${o.style || ''}"><label for="${o.id}">${esc(o.label)}</label>${input}${err}${help}</div>`;
  }
  function select(o) {
    return `<div class="field" style="${o.style || ''}"><label for="${o.id}">${esc(o.label)}</label><select ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), 'data-bind': o.bind, 'data-live': o.live === false ? undefined : '1', 'aria-invalid': o.err ? 'true' : undefined })}>${o.options.map((v) => `<option${v === o.value ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>${o.err ? `<div class="err">${ic('triangle-alert')}<span>${esc(o.err)}</span></div>` : ''}</div>`;
  }
  const tick = (state, act, arg, label) => `<button type="button" class="tick ${state}" role="checkbox" aria-checked="${state === 'on' ? 'true' : state === 'some' ? 'mixed' : 'false'}" aria-label="${esc(label)}" data-act="${act}" data-arg="${esc(arg)}"><span class="box">${state === 'on' ? ic('check') : state === 'some' ? ic('minus') : ''}</span></button>`;
  const pill = (label, on, act, arg, extra = '', role = 'radio') => `<button type="button" class="pill${on ? ' on' : ''}" role="${role}" aria-checked="${on ? 'true' : 'false'}" data-act="${act}" data-arg="${esc(arg)}" ${extra}>${on ? ic('check') : ''}${esc(label)}</button>`;
  const banner = (o) => `<div class="banner${o.problem ? ' problem' : ''}${o.tight ? ' tight' : ''}" ${o.problem ? 'role="alert"' : ''}>${ic(o.problem ? 'triangle-alert' : 'info')}<div class="bb">${o.cue ? `<div class="mono-label">${esc(o.cue)}</div>` : ''}<div class="bt">${esc(o.text)}</div>${o.second ? `<div class="b2">${esc(o.second)}</div>` : ''}${o.actions ? `<div class="ba">${o.actions}</div>` : ''}</div></div>`;

  /* ---------- Prototype bar and facilitator menu ---------- */
  const STATES = [
    ['Practice side', [
      ['P1 Provide — empty', 'p1-empty'], ['P1 Provide — files chosen, read back', 'p1-files'], ['P1 Provide — file problem (patient records)', 'p1-patient'],
      ['P1 Provide — cannot be read, by-hand check', 'p1-unreadable'], ['P1 Provide — typed in, in progress', 'p1-typed'], ['P1b Check months, columns and clinics', 'p1b'],
      ['P2 Building', 'p2'], ['P2 Building — being checked by hand', 'p2-hand'],
      ['R1 Report — gone quiet', 'r1'], ['R1 Report — gone quiet, long list', 'r1-long'], ['R1 Report — nobody gone quiet', 'r1-nobody'], ['R1 Report — partial (typed in)', 'r1-typed'], ['R1 Report — partial (a month missing a file)', 'r1-missing'],
      ['D1 Decision', 'd1'], ['D1 Decision — not sent', 'd1-notsent'], ['D2 Request received', 'd2'], ['N1 Not now — first pick kept', 'n1']]],
    ['Referral Health side', [
      ['W1 Home — a working day', 'w1'], ['W1 Home — nothing waiting', 'w1-empty'], ['W2 Hand check', 'w2'], ['W3 Practice — new request', 'w3'],
      ['W3 Practice — picked up later', 'w3-later'], ['W4 Practice — prep', 'w4'], ['W5 Practice — conversation record (draft)', 'w5'], ['W6 Practice — summary email', 'w6'], ['W6 Summary email — not sent', 'w6-fail']]]
  ];
  function protoBar() {
    const skip = '<button type="button" class="skip" data-act="skip">Skip to main content</button>';
    const confirm = S.confirmReset ? `<div class="wrap reset-confirm" role="group" aria-label="Start again"><span class="proto-msg">Start again? This clears everything in this prototype.</span>${link(W.reset, 'reset-go')}${link('Cancel', 'reset-cancel')}</div>` : '';
    return skip + protoBarInner().replace(/<\/div><\/div>$/, '</div>' + confirm + '</div>');
  }
  function protoBarInner() {
    const sideBtn = (side, label) => `<button type="button" class="pill${S.side === side ? ' on' : ''}" role="radio" aria-checked="${S.side === side}" data-act="side" data-arg="${side}">${S.side === side ? ic('check') : ''}${esc(label)}</button>`;
    if (S.mode === 'practice') return `<div class="proto" role="region" aria-label="Prototype"><div class="wrap"><p class="proto-note">${esc(W.banner)}</p><button type="button" class="link" style="color:var(--muted);font-weight:400" data-act="reset">${esc(W.reset)}</button>${S.flash ? `<span class="proto-msg" role="status">${esc(S.flash)}</span>` : ''}</div></div>`;
    const team = S.mode === 'team';
    const clock = S.side === 'peter' ? `<span class="proto-clock">${esc(clockText())}</span>` : '';
    const signin = `<h3 id="signin-l">Signed in on the Referral Health side</h3><div class="pills" role="radiogroup" aria-labelledby="signin-l">${D.peter.consultants.map((c) => pill(c, S.signedIn === c, 'signin', c)).join('')}</div>`;
    const later = `<h3>Kellaway Point, picked up later</h3><button type="button" data-act="preset" data-arg="w3-later">Open as Maria on Mon 23 Nov (history, changed banner, filled strip)</button>${S.kBackup ? '<button type="button" data-act="k-restore">Back to the session as it was</button>' : ''}`;
    if (team) return `<div class="proto" role="region" aria-label="Prototype"><div class="wrap"><p class="proto-note">${esc(W.banner)}</p>${clock}
      <div class="proto-tools"><button type="button" class="link" style="color:var(--muted);font-weight:400" data-act="reset">${esc(W.reset)}</button><details class="states"><summary>For testing</summary><div class="states-panel"><p>${esc(W.statesHelp)}</p>${signin}${later}</div></details></div>${S.flash ? `<span class="proto-msg" role="status">${esc(S.flash)}</span>` : ''}</div></div>`;
    const hint = S.side === 'peter' && !S.hintSeen ? `<span class="proto-hint">${esc(W.switchHint)}</span>` : '';
    const msg = S.flash ? `<span class="proto-msg" role="status">${esc(S.flash)}</span>` : '';
    return `<div class="proto" role="region" aria-label="Prototype controls"><div class="wrap">
      <p class="proto-note">${esc(W.banner)}</p>
      ${clock}<div class="proto-tools"><span class="pills" role="radiogroup" aria-label="Side">${sideBtn('practice', W.sidePractice)}${sideBtn('peter', W.sidePeter)}</span>
        <button type="button" class="link" data-act="reset">${esc(W.reset)}</button>
        <details class="states"><summary>${esc(W.statesMenu)}</summary><div class="states-panel"><p>${esc(W.statesHelp)}</p>${signin}${later}
          <h3>Participant links</h3><p>#test-practice locks to the practice side with menus hidden. #test-team locks to the Referral Health side. #facilitator brings this menu back.</p>
          ${STATES.map(([g, items]) => `<h3>${esc(g)}</h3>${items.map(([l, id]) => `<button type="button" data-act="preset" data-arg="${id}">${esc(l)}</button>`).join('')}`).join('')}
          <h3>Failures</h3><label class="tick-label" style="font-size:14px">${tick(S.failNext ? 'on' : 'off', 'failnext', '1', 'Make the next send fail')} Make the next send fail</label>
        </div></details>
      </div>${hint}${msg}</div></div>`;
  }

  /* Fictional clock. Starts at the sample's Wed 18 Nov 2026, 8:40 am. A scripted sample time is used when it is still ahead
     of the clock; otherwise an action takes the clock forward by STEP minutes, so any order of actions stays consistent. */
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STEP = 10 * 60000;
  function parseDT(t) { const m = /^(\w{3}) (\d{1,2}) (\w{3}), (\d{1,2}):(\d{2}) (am|pm)$/.exec(t); if (!m) return null; let h = +m[4] % 12; if (m[6] === 'pm') h += 12; return new Date(2026, MONS.indexOf(m[3]), +m[2], h, +m[5]).getTime(); }
  const fmtTime = (ms) => { const d = new Date(ms); const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const fmtDay = (ms) => { const d = new Date(ms); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONS[d.getMonth()]}`; };
  const fmtDT = (ms) => `${fmtDay(ms)}, ${fmtTime(ms)}`;
  const sameDay = (a, b) => fmtDay(a) === fmtDay(b);
  function nextBiz(ms) { const d = new Date(ms); do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0 || d.getDay() === 6); return d.getTime(); }
  function now() { return S.clockMs || parseDT(D.peter.clock); }
  function stamp(scripted) { const t = scripted ? parseDT(scripted) : null; const n = now(); const ms = t && t > n ? t : n + STEP; S.clockMs = ms; return fmtDT(ms); }
  function clockText() { const n = now(); return `${fmtDay(n).replace(/ (\w{3})$/, ' $1 2026')}, ${fmtTime(n)}`; }
  function dueFrom(ms, prefix) {
    const n = now();
    if (n > ms) { const mins = Math.round((n - ms) / 60000), d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60; return { kind: 'over', text: `Overdue by ${d ? d + ' d ' : ''}${h} h ${m} min` }; }
    return { kind: 'due', text: sameDay(ms, n) ? `${prefix || 'Due'} ${fmtTime(ms)} today` : `${prefix || 'Due'} ${fmtDay(ms)}, ${fmtTime(ms)}` };
  }
  const kDueMs = () => nextBiz(parseDT(K.received));

  /* ---------- Practice side: header band ---------- */
  function band(o) {
    return `<header class="band">${o.photo ? '<div class="band-photo"></div><div class="band-scrim"></div>' : '<div class="band-glow"></div>'}
      <div class="wrap"><div class="band-inner">
        <div class="band-nav"><div class="brand"><span class="brand-mark"></span>Referral Health</div><div class="nav-state">${esc(o.state)}</div></div>
        <div class="band-rule">${xrule(true)}</div>
        ${o.eyebrow ? `<div class="eyebrow">${esc(o.eyebrow)}</div>` : ''}
        <div class="title-row"><h1 id="main-h" tabindex="-1" class="title56">${esc(o.title)}</h1>${o.chip ? `<span class="chip-glass">${esc(o.chip)}</span>` : ''}</div>
        <div class="band-body">${o.body ? `<p class="b18">${esc(o.body)}</p>` : ''}${o.body2 ? `<p class="b16">${esc(o.body2)}</p>` : ''}</div>
        ${o.extra || ''}
      </div></div></header>`;
  }

  /* ---------- P1 Provide ---------- */
  const CASE_FILES = { clean: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'], missing: ['o8', 'g8', 'o9', 'g9', 'o10'], patient: ['o8', 'g8', 'o9', 'g9', 'o10'], unreadable: ['o8', 'g8', 'o9', 'g9', 'o10'], nobody: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'] };
  const fileById = (id) => D.files.find((f) => f.id === id);
  function monthCounts() { const c = [0, 0, 0]; S.files.forEach((id) => { c[fileById(id).month]++; }); return c; }
  function shortMonth() { if (!S.files.length) return -1; const c = monthCounts(); const mx = Math.max(...c); const i = c.findIndex((v) => v > 0 && v < mx); return i; }
  function typedValid() { return S.typedRows.some((r) => r.name.trim() && String(r.m[0]).trim() !== '' && String(r.m[2]).trim() !== '' && okCell(r.m[0]) && okCell(r.m[2])) && S.typedRows.every((r) => r.m.every(okCell)); }
  function badCells() { const out = []; S.typedRows.forEach((r, i) => r.m.forEach((v, j) => { if (!okCell(v)) out.push(`${r.name.trim() || 'Row ' + (i + 1)}, ${MN[j]}`); })); return out; }
  function buildReason() {
    const bad = S.typedOpen && !S.files.length ? badCells() : [];
    if (bad.length) return `Whole numbers only, 0 or more. Check ${bad.join('; ')}.`;
    return `Add your files, or type in at least one clinic with numbers for ${MN[0]} and ${MN[2]}`;
  }
  function canBuild() { return (S.files.length > 0 && !S.problem) || (S.files.length > 0 && S.problem && S.files.length >= 2) || (S.typedOpen && typedValid()); }

  function viewP1() {
    const problem = S.problem === 'patient'
      ? banner({ problem: true, text: `${D.patientFile} includes patient records, so we did not keep it. We only need referrers, clinics, months and referral numbers. Remove the patient columns and choose it again, or type the numbers in. Your other files are still here.`, actions: link('Choose another file', 'choose-other') + link('Type the numbers in', 'open-typed') })
      : S.problem === 'unreadable'
        ? banner({ problem: true, text: `We could not read ${D.unreadableFile} with confidence. Choose another file, type the numbers in, or have a person from Referral Health check it by hand.`, actions: link('Choose another file', 'choose-other') + link('Type the numbers in', 'open-typed') + link('Have it checked by hand', 'open-hand') })
        : '';
    const hand = S.problem === 'unreadable' && S.handOpen ? `<form class="banner tight" style="padding:24px;gap:24px;flex-wrap:wrap" data-form="hand" novalidate>
        <div style="flex:1 1 360px;max-width:592px;padding-top:24px"><p class="body16 w500">A person from Referral Health will check your files and email you a link to your report within one business day.</p></div>
        <div class="reveal" style="flex:1 1 360px"><label class="mono-label" for="hand-email">Email for your report link</label>
          <div class="reveal-row"><input class="input${S.handErr ? ' bad' : ''}" id="hand-email" type="email" autocomplete="email" data-bind="handEmail" value="${esc(S.handEmail)}" aria-describedby="hand-help${S.handErr ? ' hand-err' : ''}" ${S.handErr ? 'aria-invalid="true"' : ''}>${btn('primary', 'Send for checking', null, { type: 'submit' })}</div>
          ${S.handErr ? `<div class="err" id="hand-err">${ic('triangle-alert')}<span>${esc(S.handErr)}</span></div>` : ''}
          <div class="help" id="hand-help">Used only to send you this report.</div></div></form>` : '';
    const sm = shortMonth();
    const showShort = sm >= 0 && !S.shortOK && !S.problem;
    const cases = S.mode === 'practice' ? '' : `<div class="cases"><span class="cl" id="cases-l">${esc(W.tryCase)}</span><div class="pills" role="radiogroup" aria-labelledby="cases-l">${Object.entries(W.cases).map(([k, l]) => pill(l, S.pcase === k && (S.files.length || (k === 'typed' && S.typedOpen)), 'case', k)).join('')}</div></div>`;
    const upload = S.files.length ? `<div class="split53" style="margin-top:24px">
        <div><div class="files" role="list">${S.files.map((id) => { const f = fileById(id); const rb = fileReadback(f); return `<div class="file-row" role="listitem"><span class="file-mark">${ic('file-text')}</span><span class="file-name">${esc(f.name)}</span><span class="file-read">${MN[f.month]} · ${plural(S.pcase === 'nobody' ? nobodyRb(f).clinics : rb.clinics, 'clinic', 'clinics')} · ${plural(S.pcase === 'nobody' ? nobodyRb(f).people : rb.people, 'person', 'people')}</span><button type="button" class="link" data-act="remove-file" data-arg="${id}" aria-label="Remove ${esc(f.name)}">Remove</button></div>`; }).join('')}</div>
          <div class="readback-lines"><p class="l1">${monthCounts().map((n, i) => `${MN[i]}: ${plural(n, 'file', 'files')}`).join(' · ')}</p><p class="body14 muted">Patient and fee columns in these files were not read and are not kept.</p></div></div>
        <div class="gap20">${showShort ? banner({ text: `${MN[sm]} looks like it is missing a file. The other months have more.`, second: `If you continue, the report will say ${MN[sm]} may be incomplete.`, actions: link('Add a file', 'add-missing') + link('Continue without it', 'short-ok') }) : ''}
          <div class="gap8">${btn('secondary', W.useSample, 'use-sample', { icon: 'upload' })}<p class="body14 muted">${esc(W.uploadHint)}</p></div></div></div>`
      : `<div class="drop" style="margin-top:24px"><p class="dh">Up to six files. One per month, or one per month for each kind of referrer. We read referrer, clinic, month and number of referrals. Nothing else.</p>
          <div class="dc">${btn('secondary', W.useSample, 'use-sample', { icon: 'upload' })}</div></div><p class="body14 muted" style="margin-top:8px">${esc(W.uploadHint)}</p>`;
    const typed = viewTyped();
    const ok = canBuild();
    return band({ state: 'Your numbers', eyebrow: 'Free referral report', title: 'Add three months of referrals', body: 'We need referrals by referrer for each month. Clinic too, if your system has it. No patient records.', body2: `Your last three complete months: ${MN[0]}, ${MN[1]}, ${MN[2]}.` })
      + (problem ? `<div class="wrap" style="padding-top:32px">${problem}</div>` : '')
      + (hand ? `<div class="wrap" style="padding-top:12px">${hand}</div>` : '')
      + `<section class="wrap section-pad"><h2 class="upload-title">Upload your referral files</h2>${upload}${cases}</section>`
      + ruleRow() + typed + ruleRow()
      + `<div class="wrap cta-row">${btn('primary', 'Build my free report', 'build', { disabled: !ok, describedby: ok ? undefined : 'cta-reason' })}${ok ? '' : `<p class="cta-reason" id="cta-reason">${esc(buildReason())}</p>`}</div>`
      + footer();
  }
  function nobodyRb(f) {
    const cl = withTotals(baseClinics()).filter((c) => D.nobodyClinics.includes(c.name) && c.kind === f.kind && c.m[f.month] > 0);
    return { clinics: cl.length, people: cl.reduce((s, c) => s + c.people.filter((p) => p.m[f.month] > 0).length, 0) };
  }
  function viewTyped() {
    if (!S.typedOpen) {
      return `<div class="wrap" style="padding-top:16px;padding-bottom:${S.files.length ? 16 : 20}px"><button type="button" class="typed-head" data-act="toggle-typed" aria-expanded="false">${ic('chevron-right')}<span class="typed-title">Can’t export? Type the numbers in</span></button>
        ${S.files.length ? '' : `<p class="typed-help">Enter the clinics that sent you the most in ${MN[0]}, not the ones sending the most now. That is how the report finds who has gone quiet. A referrer who works alone goes in under their own name.</p>`}</div>`;
    }
    const rows = S.typedRows.map((r, i) => {
      const named = !!r.name.trim();
      const cellErr = r.m.some((v) => !okCell(v));
      const showPeople = named && (S.typedPeople === i || r.people.length);
      const peopleList = r.people.concat(['']);
      return `<div class="grid-row" style="margin-top:8px"><div class="gname"><label class="sr" for="t-n-${i}">Clinic or referrer, row ${i + 1}</label><input class="cell${named ? ' filled' : ''}" id="t-n-${i}" data-bind="typedRows.${i}.name" data-blur="typed-blur" value="${esc(r.name)}" placeholder="Clinic name" autocomplete="off"></div>
        <div class="gmonths">${[0, 1, 2].map((j) => `<div><label class="sr" for="t-m-${i}-${j}">${MN[j]}, row ${i + 1}</label><input class="cell n${String(r.m[j]).trim() !== '' ? ' filled' : ''}${okCell(r.m[j]) ? '' : ' bad'}" id="t-m-${i}-${j}" inputmode="numeric" data-bind="typedRows.${i}.m.${j}" data-blur="typed-blur" data-live="1" value="${esc(r.m[j])}" placeholder="Referrals" autocomplete="off" ${okCell(r.m[j]) ? '' : `aria-invalid="true" aria-describedby="t-err-${i}"`}></div>`).join('')}</div></div>
        ${cellErr ? `<div class="err" id="t-err-${i}" role="alert" style="margin-top:4px">${ic('triangle-alert')}<span>Whole numbers only, 0 or more.</span></div>` : ''}
        ${showPeople ? `<div class="people-at"><div class="people-head"><span class="mono-label">Add people at this clinic</span><span class="body14 muted">Optional. Names only, no numbers.</span></div>
          ${peopleList.map((p, k) => `<label class="sr" for="t-p-${i}-${k}">Person ${k + 1} at ${esc(r.name)}</label><input class="cell${p ? ' filled' : ''}" id="t-p-${i}-${k}" data-bind="typedRows.${i}.people.${k}" data-blur="typed-blur" value="${esc(p)}" placeholder="Referrer name" autocomplete="off">`).join('')}</div>`
          : named ? `<div style="padding-left:24px">${link('Add people at this clinic', 'typed-people', i)}</div>` : ''}`;
    }).join('');
    return `<div class="wrap" style="padding-top:16px;padding-bottom:32px"><button type="button" class="typed-head" data-act="toggle-typed" aria-expanded="true">${ic('chevron-down')}<span class="typed-title">Can’t export? Type the numbers in</span></button>
      <p class="typed-help">Enter the clinics that sent you the most in ${MN[0]}, not the ones sending the most now. That is how the report finds who has gone quiet. A referrer who works alone goes in under their own name.</p>
      <div style="padding:8px 0 8px 32px">${S.typedKept ? `<div class="row16"><p class="body16 w500">Your numbers were kept on this device. Carry on, or clear them.</p>${link('Clear', 'typed-clear')}</div>` : ''}
        <div class="row16">${link('Change months', 'note', 'months')}<span class="body14 muted">Pick the latest month. The two before it follow.</span>${noteFor('months')}</div>
        ${S.mode ? '' : `<div>${link(W.fillSample, 'typed-fill')}</div>`}</div>
      <div class="grid-heads"><span class="mono-label muted gn">Clinic or referrer</span><span class="gm"><span class="mono-label muted">${MN[0]}</span><span class="mono-label muted">${MN[1]}</span><span class="mono-label muted">${MN[2]}</span></span></div>
      ${rows}
      <div class="grid-foot">${link('Add a clinic', 'typed-add')}<p class="body14 muted">A blank counts as none.</p><p class="body14 muted">The report will cover only the clinics you enter.</p></div></div>`;
  }

  /* ---------- P1b ---------- */
  function viewP1b() {
    const labels = ['Referrer column (the person)', 'Clinic column', `${MN[0]} column`, `${MN[1]} column`, `${MN[2]} column`];
    const used = S.p1b.cols.map((v, i) => (S.p1b.noClinic && i === 1 ? '' : v));
    const dupErr = (i) => (used[i] && used.indexOf(used[i]) !== i ? 'This column is already used. Pick a different one.' : '');
    const opts = D.p1b.columns;
    const sel = (i, style) => select({ id: 'p1b-' + i, label: labels[i], options: opts, value: S.p1b.cols[i], bind: `p1b.cols.${i}`, err: dupErr(i), style });
    const c = withTotals(baseClinics());
    const prev = [[c[0], 0, 0], [c[0], 0, 1], [c[0], 0, 2], [c[0], 1, 0], [c[0], 1, 1]];
    const hasErr = [0, 1, 2, 3, 4].some((i) => dupErr(i));
    return band({ state: 'Your numbers', title: 'Check what we read', body: 'We were not sure about a few things. Check them and change any that are wrong.' })
      + `<div class="wrap"><div class="split44"><div class="map-col">${sel(0)}<div>${S.p1b.noClinic ? '' : sel(1)}<label class="tick-label">${tick(S.p1b.noClinic ? 'on' : 'off', 'p1b-noclinic', '1', 'No clinic column')}No clinic column</label>${S.p1b.noClinic ? '<p class="help">Without a clinic column, each referrer gets their own row on the report.</p>' : ''}</div>
        <div class="row-fields">${sel(2, 'flex:1 1 150px')}${sel(3, 'flex:1 1 150px')}${sel(4, 'flex:1 1 150px')}</div><p class="body14 muted">Leave a column blank to leave it out.</p></div>
        <div class="prev-col"><p class="mono-label">The first rows, as we read them</p><div class="prev-head mono-label muted"><span>Clinic</span><span>Person</span><span>Month</span><span>Referrals</span></div>
          ${prev.map(([cl, pi, mi]) => `<div class="prev-row"><span>${esc(cl.name)}</span><span>${esc(cl.people[pi].name)}</span><span>${MN[mi]}</span><span class="tnum" style="font-family:var(--mono)">${cl.people[pi].m[mi]}</span></div>`).join('')}</div></div></div>`
      + ruleRow()
      + `<section class="wrap" style="padding-top:20px;padding-bottom:20px"><div class="gap16"><div class="gap8" style="max-width:784px"><h2 class="h22">Are these the same clinic?</h2><p class="body16 muted">These names look like one place written two ways. We will treat each pair as one unless you change it.</p></div>
        <div style="border-top:1px solid var(--ink)">${D.p1b.pairs.map(([a, b], i) => `<div class="pair-row"><span class="pn1">${esc(a)}</span><span class="pn2">${esc(b)}</span><span class="seg" role="group" aria-label="${esc(a)} and ${esc(b)}"><button type="button" class="${S.p1b.pairs[i] ? 'on' : ''}" aria-pressed="${S.p1b.pairs[i]}" data-act="pair" data-arg="${i}:1">${S.p1b.pairs[i] ? ic('check') : ''}Treat as one</button><button type="button" class="${S.p1b.pairs[i] ? '' : 'on'}" aria-pressed="${!S.p1b.pairs[i]}" data-act="pair" data-arg="${i}:0">${S.p1b.pairs[i] ? '' : ic('check')}Keep apart</button></span></div>`).join('')}</div></div></section>`
      + ruleRow()
      + `<div class="wrap cta-row">${btn('primary', 'Build my free report', 'build-p1b', { disabled: hasErr })}${btn('secondary', 'Replace files', 'replace-files', { icon: 'refresh-cw' })}${link('Still not right? Have it checked by hand.', 'p1b-hand')}</div>`
      + footer();
  }

  /* ---------- P2 ---------- */
  const boneRow = () => `<div class="bone-row" aria-hidden="true"><span class="bone" style="width:140px;height:12px"></span><span style="flex:1"></span><span class="bone" style="width:72px;height:10px;border-radius:5px"></span><span class="bone" style="width:72px;height:10px;border-radius:5px"></span><span class="bone" style="width:72px;height:10px;border-radius:5px"></span></div>`;
  function viewP2() {
    return band({ state: 'Report', title: 'Building your free report', body: 'Working out who has gone quiet, the drop in referrals, and who to contact first.' })
      + `<section class="wrap" style="padding-top:40px;padding-bottom:24px" aria-busy="true"><div class="split53">
        <div><h2 class="h22">Who has gone quiet</h2><div style="height:17px;border-bottom:1px solid var(--ink)"></div>${boneRow().repeat(6)}</div>
        <div class="gap24" style="gap:32px"><div class="gap16"><h2 class="h22">Drop in referrals</h2><span class="bone" style="width:120px;height:56px;display:block"></span><span class="bone" style="height:12px;display:block"></span><span class="bone" style="width:59%;height:12px;display:block"></span></div>
          <div><h2 class="h22">Who to contact first</h2><div style="height:17px;border-bottom:1px solid var(--ink)"></div>${'<div class="bone-row" aria-hidden="true"><span class="bone" style="width:24px;height:24px"></span><span class="bone" style="width:140px;height:12px"></span><span style="flex:1"></span><span class="bone" style="width:160px;height:10px;border-radius:5px"></span></div>'.repeat(3)}</div></div></div>
        <p class="sr" role="status">Building your free report</p></section>`
      + ruleRow() + `<div class="wrap" style="padding-top:12px;padding-bottom:16px">${link('Cancel', 'cancel-build')}</div>` + footer();
  }
  function viewP2Hand() {
    const email = S.handSent || D.practice.contact;
    const released = S.handReleased ? `<div class="wrap" style="padding-bottom:32px"><div class="banner tight">${ic('mail')}<div class="bb"><p class="body14 muted">${esc(W.noEmail)}</p><p class="bt">Your referral report is ready</p><p class="b2" style="color:var(--ink)">A person from Referral Health has checked your files and built your report.</p><div class="ba">${link('Open your report', 'open-hand-report')}</div><p class="b2">It is built from your referral numbers only. No patient records.</p></div></div></div>` : '';
    return band({ state: 'Report', title: 'Your files are being checked by hand', body: 'Your files have arrived. A person from Referral Health will check them and build your report.' })
      + `<section class="wrap" style="padding-top:56px;padding-bottom:48px"><div class="gap20" style="max-width:784px"><p class="h40 p2-email">We will email the link to ${esc(email)} within one business day.</p><p class="body16 muted">You can close this page. The link in the email will open your report.</p></div></section>`
      + released + ruleRow()
      + `<div class="wrap cta-row">${btn('secondary', 'Change email', 'change-hand-email', { icon: 'pencil' })}${link('Type the numbers in instead', 'hand-to-typed')}</div>`
      + (S.handEdit ? `<form class="wrap" style="padding-bottom:24px" data-form="hand-change" novalidate><div class="reveal"><label class="mono-label" for="hand-email2">Email for your report link</label><div class="reveal-row"><input class="input${S.handErr ? ' bad' : ''}" id="hand-email2" type="email" data-bind="handEmail" value="${esc(S.handEmail)}">${btn('primary', 'Send for checking', null, { type: 'submit' })}</div>${S.handErr ? `<div class="err">${ic('triangle-alert')}<span>${esc(S.handErr)}</span></div>` : ''}<div class="help">Used only to send you this report.</div></div></form>` : '')
      + footer();
  }

  /* ---------- R1 Report ---------- */
  function rep() { return S.ds ? compute(S.ds) : null; }
  function miniBars(m) { const mx = Math.max(1, ...m); return `<span class="mini" aria-hidden="true">${m.map((v) => `<i style="height:${Math.max(2, Math.round((28 * v) / mx))}px"></i>`).join('')}</span>`; }
  function clinicRow(c, ctx, last) {
    const open = ctx.open[c.name];
    const hasPeople = c.people.length > 0;
    const star = c.star ? `<span class="star" title="May be missing from the ${MN[2]} files" aria-label="May be missing from the ${MN[2]} files">*</span>` : '';
    const ppl = hasPeople ? `<span>${plural(c.people.length, 'person', 'people')}</span>${link(open ? 'Hide people' : 'Show people', ctx.openAct, c.name)}` : '';
    const row = `<div class="crow${last && !open ? ' last' : ''}"><div><div class="cname">${esc(c.name)}${star}</div>${ppl ? `<div class="cpeople">${ppl}</div>` : ''}</div>${miniBars(c.m)}
      <span class="n r">${c.m[0]}</span><span class="n r">${c.m[1]}</span><span class="n n3 r">${c.m[2]}</span><span class="n chg r">${chg(c.m)}</span></div>`;
    const people = open && hasPeople ? `<div class="people-rows"${last ? ' style="border-bottom-color:transparent"' : ''}>${c.people.slice().sort((a, b) => (a.m && b.m ? (b.m[0] - b.m[2]) - (a.m[0] - a.m[2]) : 0)).map((p) => `<div class="prow"><span class="pn">${esc(p.name)}</span>${p.m ? p.m.map((v) => `<span class="n r">${v}</span>`).join('') : '<span></span><span></span><span></span>'}<span></span></div>`).join('')}</div>` : '';
    return row + people;
  }
  function reportTable(r, ctx) {
    const heads = `<div class="tbl-heads mono-label"><span>Clinic</span><span></span><span class="r">${MN[0]}</span><span class="r">${MN[1]}</span><span class="r">${MN[2]}</span><span class="r">Change</span></div>`;
    const groups = [[`Sent none in ${MN[2]}`, r.sentNone], ['Sending fewer', r.fewer]].filter(([, l]) => l.length);
    const lastName = groups.length ? groups[groups.length - 1][1].slice(-1)[0].name : '';
    return heads + groups.map(([h, l]) => `<div class="ghead mono-label">${esc(h)}</div>${l.map((c) => clinicRow(c, ctx, c.name === lastName)).join('')}`).join('');
  }
  function countTile(r, flat) {
    const ds = r.ds;
    const typed = ds.source === 'typed';
    const mx = Math.max(1, r.bars[0], r.bars[1]);
    if (!r.quiet.length) {
      const amx = Math.max(1, r.all[0], r.all[2]);
      const bars = `<div class="bars">${[0, 2].map((i) => `<div class="bar-g"><div class="bar-l"><span${i === 2 ? ' class="w500"' : ''}>${MN[i]}</span><span class="tnum">${r.all[i]} referrals</span></div><div class="track"><i style="width:${(100 * r.all[i]) / amx}%;background:${i === 0 ? '#FFFFFF8C' : '#FFFFFF'}"></i></div></div>`).join('')}</div>`;
      return `<div class="count-tile glass solo"><h2 class="h22">Drop in referrals</h2><div class="gap12"><p class="h40">No drop to count.</p><p class="body14">All referrals to your practice: ${r.all[0]} in ${MN[0]}, ${r.all[2]} in ${MN[2]}.</p></div>${bars}</div>`;
    }
    const sentence = typed ? `in ${MN[2]} than in ${MN[0]}, from ${r.quiet.length} of the ${r.clinics.length} clinics you entered.` : `in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length} clinics that have gone quiet.`;
    const bars = `<div class="bars">${[0, 1].map((i) => `<div class="bar-g"><div class="bar-l"><span${i ? ' class="w500"' : ''}>${MN[i ? 2 : 0]}</span><span class="tnum">${r.bars[i]} referrals</span></div><div class="track"><i style="width:${(100 * r.bars[i]) / mx}%;background:${i ? '#FFFFFF' : '#FFFFFF8C'}"></i></div></div>`).join('')}</div>`;
    const about = [typed ? '' : `<p class="body14">All referrals to your practice: ${r.all[0]} in ${MN[0]}, ${r.all[2]} in ${MN[2]}.</p>`,
      ds.kind === 'missing' ? `<p class="body14">This may be overstated, because ${MN[2]} looks like it is missing a file.</p>` : '',
      '<p class="body16">What this may be worth is worked out with you in a conversation, using your own value per referral. It is an estimate, and it is written to you afterwards.</p>'].join('');
    return `<div class="count-tile glass"><h2 class="h22">Drop in referrals</h2><div class="gap12"><div class="count-num"><span class="count-fig">${r.count}</span><span class="count-words">fewer referrals</span></div><p class="body16">${sentence}</p></div>${bars}<p class="body14">A count from two past months. It does not say what next month will be.</p></div>
      <div class="count-about glass">${about}</div>`;
  }
  function pickRow(c, r, forceOpen) {
    const st = pickState(S.picks, c);
    const open = forceOpen || S.popen[c.name];
    const pct = Math.max(0, (c.drop / r.maxDrop) * (200 / 220) * 100);
    const meta = c.people.length ? `<span class="pcount">${st === 'some' ? 'Some people' : plural(c.people.length, 'person', 'people')}</span>${link(open ? 'Hide people' : 'Show people', 'popen', c.name)}` : '';
    const row = `<div class="pick-row${st === 'off' ? ' off' : ''}">${tick(st, 'pick', c.name, 'Include ' + c.name)}<div class="pc"><div class="pname">${esc(c.name)}${c.star ? '<span class="star" aria-label="May be missing from the ' + MN[2] + ' files">*</span>' : ''}</div>${meta ? `<div class="pmeta">${meta}</div>` : ''}</div>
      <span class="dropbar" aria-hidden="true"><i style="width:${Math.min(100, pct)}%"></i></span><span class="pchg">${chg(c.m)}</span></div>`;
    const people = open && c.people.length ? `<div class="pick-people">${c.people.map((p) => { const on = S.picks[c.name] && S.picks[c.name].on && S.picks[c.name].people[p.name] !== false; return `<div class="pp-row">${tick(on ? 'on' : 'off', 'pick-person', c.name + '|' + p.name, 'Include ' + p.name)}<span>${esc(p.name)}</span></div>`; }).join('')}</div>` : '';
    return row + people;
  }
  function viewReport() {
    const r = rep();
    if (!r) { go('p1'); return ''; }
    const ds = r.ds;
    const typed = ds.source === 'typed';
    const ctx = { open: S.open, openAct: 'ropen' };
    const status = S.request ? `<div class="status-line on-dark"><span>Call requested on ${esc(D.today.short)}.</span>${link('Update my request', 'update-request')}</div>${S.updated ? '<p class="b16">Referral Health has your update.</p>' : ''}`
      : S.notNow ? `<div class="status-line on-dark"><span>You chose not now on ${esc(D.today.short)}. You can still request a call.</span>${link('Request a call', 'go', 'decision')}</div>` : '';
    const bannerTxt = typed ? `This report covers only the ${r.clinics.length} clinics you typed in. Other clinics may also have gone quiet.`
      : ds.kind === 'missing' ? `${MN[2]} looks like it is missing a file. Clinics marked * may look quieter than they are.` : '';
    const sheet = r.quiet.length
      ? `<div class="sheet"><div class="sheet-head"><h2 class="h22">Who has gone quiet</h2><p class="body16 muted">Clinics that sent fewer referrals, or none, in ${MN[2]} than in ${MN[0]}. It does not say why, or what happens next.</p></div>${reportTable(r, ctx)}</div>`
      : `<div class="sheet gap24" style="gap:40px"><h2 class="h22">Who has gone quiet</h2><div class="gap12"><p class="sheet-empty1">Nobody has gone quiet.</p><p class="body16 muted">No clinic sent clearly fewer referrals in ${MN[2]} than in ${MN[0]}.</p></div></div>`;
    const checked = ds.hand ? '<p class="b16">Checked by a person from Referral Health.</p>' : '';
    const top = `<section class="report-top" id="rtop"><div class="stage-bg" id="stagebg"><div class="band-photo"></div><div class="band-scrim"></div></div>
      <div class="wrap" style="position:relative"><div class="band-inner" style="color:var(--paper)">
        <div class="band-nav"><div class="brand"><span class="brand-mark"></span>Referral Health</div><div class="nav-state">Report</div></div>
        <div class="band-rule">${xrule(true)}</div>
        <div class="title-row"><h1 id="main-h" tabindex="-1" class="title56">Your referral report</h1><span class="chip-glass">${esc(D.months.range)}</span></div>
        <div class="band-body"><p class="b18">${typed ? `${plural(r.clinics.length, 'clinic', 'clinics')} · typed in` : `${r.clinicCount} clinics · ${r.peopleCount} people · from your files`}</p>${checked}${status}</div>
        <div class="pw">${bannerTxt ? banner({ text: bannerTxt, tight: true }) : ''}<div class="parts" id="parts">${sheet}<div class="count-col">${countTile(r)}</div></div></div>
      </div><div class="stage-foot"></div></div></section><div class="spacer64"></div>`;
    // Not in the count
    const smallList = r.small.map((c) => `<div class="gl-row"><span>${esc(c.name)}</span><span class="n">${c.m[0]}</span><span class="n">${c.m[1]}</span><span class="n">${c.m[2]}</span></div>`).join('');
    const personList = r.person.map(({ clinic, people }) => people.map((p) => `<div class="gl-row"><span>${esc(clinic.name)}: ${esc(p.name)}</span><span class="n">${p.m[0]}</span><span class="n">${p.m[1]}</span><span class="n">${p.m[2]}</span></div>`).join('')).join('');
    const grp = (key, title, exp, list) => `<div class="grp"><button type="button" class="grp-head" data-act="grp" data-arg="${key}" aria-expanded="${!!S.grp[key]}">${ic(S.grp[key] ? 'chevron-down' : 'chevron-right')}<span>${esc(title)}</span></button><p class="grp-exp">${esc(exp)}</p>${S.grp[key] ? `<div class="grp-list">${list}</div>` : ''}</div>`;
    const cells = [];
    if (r.small.length) cells.push(grp('small', `Small changes (${r.small.length})`, 'Clinics that dipped a little. Too small to call quiet, so they are not in the count. You can still add them to your first pick.', smallList));
    if (r.person.length) cells.push(grp('person', `One person quieter, clinic steady (${r.person.length})`, `The clinic as a whole has not gone quiet, but one person there sent none in ${MN[2]}. Not in the count. You can still add them to your first pick.`, personList));
    const notCount = cells.length ? ruleRow() + `<div class="wrap"><div class="not-count${cells.length === 1 ? ' one' : ''}"><div class="cellL">${cells[0]}</div>${cells[1] ? `<div class="cellR">${cells[1]}</div>` : '<div></div>'}</div></div>` + ruleRow() : ruleRow();
    // Part 3
    const top5 = r.quiet.slice(0, R.SUGGEST_TOP), also = r.quiet.slice(R.SUGGEST_TOP);
    const sum = pickSummary(r, S.picks);
    const pgrp = (key, title, list, forceOpen) => `<div class="pick-grp"><button type="button" class="grp-head" data-act="grp" data-arg="${key}" aria-expanded="${!!S.grp[key]}">${ic(S.grp[key] ? 'chevron-down' : 'chevron-right')}<span>${esc(title)}</span></button></div>${S.grp[key] ? list.map((c) => pickRow(c, r, forceOpen)).join('') : ''}`;
    const others = r.clinics.filter((c) => !r.quiet.includes(c) && !r.small.includes(c) && !r.person.some((p) => p.clinic === c));
    const list = (r.quiet.length ? `<div class="subhead"><p class="mono-label" style="padding-top:2px">Suggested, biggest drop first</p></div>${top5.map((c) => pickRow(c, r)).join('')}${also.length ? `<div class="subhead gap"><p class="mono-label">Also gone quiet</p></div>${also.map((c) => pickRow(c, r)).join('')}` : ''}`
      : `<div style="border-bottom:1px solid var(--ink);padding-bottom:16px"><p class="body16">Nobody is suggested. You can still tick a clinic below.</p></div>`)
      + (r.small.length ? pgrp('psmall', `Small changes (${r.small.length})`, r.small) : '')
      + (r.person.length ? pgrp('pperson', `One person quieter, clinic steady (${r.person.length})`, r.person.map((p) => p.clinic), true) : '')
      + `<div style="padding:8px 0 0 14px">${link('Add another clinic', 'grp', 'padd')}</div>${S.grp.padd ? others.map((c) => pickRow(c, r)).join('') : ''}`;
    const fpLine = sum.n || r.quiet.length ? 'This is your first pick, and yours to choose. You confirm or change it on a call with a person from Referral Health. Nothing goes to any referrer before that.' : 'If you tick a clinic, it becomes your first pick. You confirm or change it on a call with a person from Referral Health. Nothing goes to any referrer before that.';
    const cont = sum.n || r.quiet.length ? `<div class="row16">${btn('primary', `Continue with this first pick (${plural(sum.n, 'clinic', 'clinics')})`, 'continue', { disabled: !sum.n, describedby: sum.n ? undefined : 'none-picked' })}${sum.n ? '' : '<p class="cta-reason" id="none-picked">Tick at least one clinic to continue</p>'}</div>` : '';
    const part3 = `<section class="wrap part3"><h2 class="upload-title">Who to contact first</h2><div class="split53"><div class="pick-list">${list}</div><div style="padding-top:${r.quiet.length ? 31 : 39}px"><div class="first-pick"><p class="body16">${fpLine}</p>${cont}</div></div></div></section>`;
    const ending = !r.quiet.length ? ruleRow() + `<section class="wrap ending"><p class="h22" style="max-width:784px">Check again after ${D.months.next} is complete. Three new months may show a change these did not.</p><div class="row16" style="gap:12px"><span class="body14 muted">Want to talk it through anyway?</span>${link('Talk to a person from Referral Health', 'go', 'decision')}</div></section>` : '';
    const copy = copyBlock('copy');
    const replace = S.replaceOpen ? `<div class="gap8" style="max-width:784px"><p class="body16">New numbers start a new first pick. This report stays until the new one is built.</p>${S.request ? '<p class="body16">You have asked for a call, so Referral Health will get the new report as an update.</p>' : ''}<div class="row">${btn('secondary', 'Replace numbers', 'replace-go', { icon: 'refresh-cw' })}${link('Cancel', 'replace-cancel')}</div></div>` : '';
    const actions = ruleRow() + `<section class="wrap actions-row"><div class="actions-line">${S.copy.open || S.copy.sent ? '' : btn('secondary', 'Send me a copy', 'copy-open', { icon: 'mail' })}${link('Replace numbers', 'replace-open')}</div>${copy}${replace}</section>`;
    return top + `<div class="names-wrap"></div>` + notCount + `<div class="wrap" style="padding-top:16px"><p class="body14 muted" style="font-size:14px;line-height:normal">Check the clinic names. One place written two ways can look like a clinic that sent none.</p></div>` + part3 + ending + actions + footer();
  }
  function copyBlock(where) {
    const c = S.copy;
    if (c.sent) return `<div class="gap8"><p class="body16" role="status">Link sent to ${esc(c.sent)}.</p><p class="body14 muted">In this prototype, no email is sent.</p>${link('Send again', 'copy-again')}</div>`;
    if (!c.open) return '';
    return `<form class="reveal" data-form="copy" novalidate><label class="mono-label" for="copy-email">Email</label><div class="reveal-row"><input class="input${c.err ? ' bad' : ''}" id="copy-email" type="email" autocomplete="email" data-bind="copy.email" value="${esc(c.email)}" aria-describedby="copy-help${c.err ? ' copy-err' : ''}" ${c.err ? 'aria-invalid="true"' : ''}>${btn('primary', 'Send link', null, { type: 'submit', icon: 'mail' })}</div>${c.err ? `<div class="err" id="copy-err">${ic('triangle-alert')}<span>${esc(c.err)}</span></div>` : ''}<div class="help" id="copy-help">We’ll email you a link to this report, so you can show it to the specialist. Used only to send this link.</div></form>`;
  }

  /* ---------- D1 / D2 / N1 ---------- */
  function fpSummary(withLine) {
    const r = rep(); const s = pickSummary(r, S.picks);
    if (!s.n) return '';
    return `<div class="fp-summary"><p class="mono-label">Your first pick · ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}</p><p class="names">${s.clinics.map((c) => esc(c.name)).join(' · ')}</p>${withLine ? '<p class="body14">You confirm or change your first pick on the call. Nothing goes out before that.</p>' : ''}</div>`;
  }
  function viewD1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    const d = S.d1, e = d.errs;
    const countLine = r.quiet.length ? `${r.count} fewer referrals in ${MN[2]} than in ${MN[0]}` : 'No drop to count.';
    const tries = d.notSent ? `<div class="banner problem tight" role="alert">${ic('triangle-alert')}<div class="bb" style="gap:6px"><p class="mono-label">Request not sent</p><p class="bt">We could not send your request. Your details and first pick are still here. Try again.</p>${d.fails >= 2 ? `<p class="b2" style="color:var(--ink)">Still not sending. Email yourself a link to this report so nothing is lost.</p><div class="ba">${link('Send me a copy', 'd1-copy')}</div>` : ''}</div></div>` : '';
    const lock = d.sending;
    return band({ state: 'Next step', title: 'Work out what this drop may be worth', body: 'Talk it through with a person from Referral Health. They use your own value per referral to work out an estimate. It is an estimate, not a promise.' })
      + `<div class="wrap"><div class="two-col"><div class="cl"><p class="h40">${esc(countLine)}</p>${fpSummary(true)}
        <div class="gap12"><p class="body16">A person from Referral Health will be in touch within one business day.</p><p class="body16">After the call, the person you spoke to emails you a written summary with the estimate.</p></div>
        <div class="ruled-top"><p class="mono-label">Only if you choose to go further</p><p class="body16 muted">A consultant visits the referrers on your confirmed shortlist in person. Emails and mail-outs go only to that shortlist. Plans are RECOVER and GROW, monthly.</p></div></div>
      <form class="cr" data-form="d1" novalidate aria-busy="${lock}">
        ${field({ id: 'd1-name', label: 'Your name', bind: 'd1.name', value: d.name, err: e.name, autocomplete: 'name', disabled: lock })}
        ${field({ id: 'd1-practice', label: 'Practice name', bind: 'd1.practice', value: d.practice, err: e.practice, autocomplete: 'organization', disabled: lock })}
        ${field({ id: 'd1-contact', label: 'Email or phone', bind: 'd1.contact', value: d.contact, err: e.contact, help: 'Used to reach you about this call.', disabled: lock })}
        <button type="button" class="optional-sec" data-act="d1-someone" aria-expanded="${d.someone}">${ic(d.someone ? 'chevron-down' : 'chevron-right')}<span>Someone else should take the call</span></button>
        ${d.someone ? field({ id: 'd1-other-name', label: 'Their name', bind: 'd1.otherName', value: d.otherName, disabled: lock }) + field({ id: 'd1-other-contact', label: 'Their email or phone', bind: 'd1.otherContact', value: d.otherContact, disabled: lock }) : ''}
        ${field({ id: 'd1-best', label: 'Best time to call (optional)', bind: 'd1.best', value: d.best, disabled: lock })}
        ${tries}
        <div class="row" style="padding-top:8px">${btn('primary', lock ? 'Sending…' : d.notSent ? 'Try again' : S.request ? 'Update my request' : 'Request a call', null, { type: 'submit', busy: lock })}${link('Not now', 'not-now')}${link('Back to report', 'go', 'report')}</div>
      </form></div></div>` + footer();
  }
  function viewD2() {
    const req = S.request; if (!req) { go('decision'); return ''; }
    return band({ state: 'Received', title: 'Request received', body: `A person from Referral Health will be in touch within one business day, on ${req.fields.contact}.`, extra: `<div style="padding-top:8px" class="status-chip">${ic('circle-check')}<span class="mono-label">Received</span></div>${S.updated ? '<p class="b16" role="status">Referral Health has your updated request. The one business day runs from your first request.</p>' : ''}` })
      + `<div class="wrap"><div class="two-col"><div class="cl" style="gap:24px"><div class="gap12"><p class="mono-label">Have ready</p><p class="h40">A rough figure for what one referral is worth to your practice.</p></div>
        <div class="ruled-top"><p class="mono-label">On the call</p><p class="body16" style="margin-top:4px">What the drop may be worth. An estimate, not a promise.</p><p class="body16">Confirming or changing your first pick.</p></div>
        <div class="ruled-top"><p class="body16">Afterwards, the person you spoke to emails you a written summary with the estimate.</p></div></div>
      <div class="cr">${fpSummary(false)}<p class="body16">Nothing is sent to referrers and nobody visits until the shortlist is confirmed and you say so.</p></div></div></div>`
      + ruleRow() + `<div class="wrap cta-row">${btn('primary', 'View report', 'go', { arg: 'report' })}${btn('secondary', 'Update my request', 'update-request', { icon: 'pencil' })}${link('Leave', 'note', 'leave-d2')}${noteFor('leave-d2')}</div>` + footer();
  }
  function viewN1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    const s = pickSummary(r, S.picks), L = S.later;
    const laterBlock = L.state === 'saved' ? `<div class="gap8" role="status"><p class="body16">Saved. A person from Referral Health will contact you.</p>${link('Undo', 'later-undo')}</div>`
      : L.state === 'undone' ? '<p class="body16" role="status">Removed. We will not contact you.</p>'
        : L.tick ? `<form class="reveal" data-form="later" novalidate><label class="mono-label" for="later-contact">Email or phone</label><div class="reveal-row"><input class="input${L.err ? ' bad' : ''}" id="later-contact" data-bind="later.contact" value="${esc(L.contact)}" aria-describedby="later-help${L.err ? ' later-err' : ''}" ${L.err ? 'aria-invalid="true"' : ''}>${btn('secondary', 'Save', null, { type: 'submit' })}</div>${L.err ? `<div class="err" id="later-err">${ic('triangle-alert')}<span>${esc(L.err)}</span></div>` : ''}<div class="help" id="later-help">Used only to contact you about this report.</div></form>` : '';
    return band({ state: 'First pick kept', title: 'Your first pick is yours to keep', body: 'You can contact these clinics yourselves. To come back to this report, use this device or send yourself a link.' })
      + `<div class="wrap"><div class="two-col"><div class="cl" style="gap:24px"><h2 class="h40">Your first pick</h2><div class="gap8" style="gap:3px">${s.clinics.map((c) => `<div class="kept-row"><span class="kn">${esc(c.name)}</span>${c.people.length ? `<span class="kp">${pickState(S.picks, c) === 'some' ? 'Some people' : plural(c.people.length, 'person', 'people')}</span>` : ''}</div>`).join('')}</div></div>
      <div class="cr" style="padding-top:54px;gap:12px"><h2 class="h22">What happens next</h2><p class="body16">Referral Health will not be in touch unless you ask.</p><p class="body16">You can still request a call from your report.</p>
        <div style="border-top:1px solid var(--rule);padding-top:8px" class="gap12"><label class="tick-label">${tick(L.tick || L.state === 'saved' ? 'on' : 'off', 'later-tick', '1', 'Ask Referral Health to contact me later')}Ask Referral Health to contact me later</label>${laterBlock}</div></div></div></div>`
      + ruleRow() + `<section class="wrap actions-row"><div class="actions-line">${S.copy.sent ? btn('primary', 'View report', 'go', { arg: 'report' }) : S.copy.open ? '' : btn('primary', 'Send me a copy', 'copy-open')}${btn('secondary', 'Change first pick', 'go', { arg: 'report', icon: 'pencil' })}${link('Request a call after all', 'go', 'decision')}${link('Leave', 'note', 'leave-n1')}${noteFor('leave-n1')}</div>${copyBlock('n1')}</section>` + footer();
  }

  /* ---------- Peter's side: shared ---------- */
  function shell() {
    return `<div class="shell"><div class="wrap"><div class="brand"><span class="brand-mark"></span>Referral Health</div><a class="shell-home" href="#home">Home</a>
      <label class="search">${ic('search')}<span class="sr">Find a practice by name</span><input id="psearch" type="search" placeholder="Find a practice by name" data-bind="psearch" data-live="1" value="${esc(S.psearch)}" autocomplete="off"></label>
      <span class="signed">Signed in as ${esc(S.signedIn)}</span></div></div>`;
  }
  const headLine = () => `<div class="headline"><div class="wrap">${xrule()}</div></div>`;
  const wchip = (label, tone) => `<span class="wchip${tone ? ' ' + tone : ''}">${tone === 'failed' ? ic('triangle-alert') : ''}${esc(label)}</span>`;
  const dueMark = (d) => (d.kind === 'over' ? `<span class="due over">${ic('clock-alert')}${esc(d.text)}</span>` : `<span class="due">${ic('timer')}${esc(d.text)}</span>`);
  const holderMark = (h, claimAct, arg) => (h ? `<span class="holder">${esc(h)}</span>` : `<span class="holder un"><span class="ut">Unassigned</span>${claimAct ? link('Claim', claimAct, arg) : ''}</span>`);

  function newK() {
    return { status: 'Call requested', holder: null, met: false, history: [[K.received, 'Practice', 'Call requested']], panel: null, log: { out: '', ch: 'Phone', note: '' }, attempts: 0, nextAttempt: null, booked: null,
      book: Object.assign({}, K.booking), area: 'Not checked', areaNote: '', changed: null, isNew: true, rec: null, recDone: false, recShowErr: false, recEdited: false,
      sum: { to: '', opening: E.opening, closing: E.closing, sending: false, sent: null, failed: false, toErr: '' } };
  }
  const shortDate = (s) => s.split(',')[0];
  function kFlags(k) {
    const f = [];
    if (k.rec && !k.recDone) f.push(['Record not complete', 'owed']);
    if (k.recDone && !k.sum.sent) f.push(['Summary not sent', k.sum.failed ? 'failed' : 'owed']);
    return f;
  }
  function kRow(k) {
    let what = 'Call request, first contact', due = dueFrom(kDueMs());
    if (k.sum.sent) { what = 'Follow-up due'; due = { kind: 'due', text: `Due ${k.rec.outcomeDate ? k.rec.outcomeDate.replace(/ \d{4}$/, '') : 'today'}` }; }
    else if (k.recDone) { what = 'Summary not sent'; due = { kind: 'due', text: `Conversation held ${k.booked ? k.booked.date : ''}` }; }
    else if (k.rec) { what = 'Record not complete'; due = { kind: 'due', text: `Conversation held ${k.booked ? k.booked.date : ''}` }; }
    else if (k.booked) { what = 'Conversation booked'; due = { kind: 'due', text: `${k.booked.date}, ${k.booked.time}` }; }
    else if (k.status === 'Contacted') return null;
    else if (k.nextAttempt) { what = 'Next contact attempt'; due = dueFrom(parseDT(k.nextAttempt)); }
    if (k.status === 'Not now' || k.status === 'Signed up') return null;
    return { id: 'kellaway', what, practice: D.practice.name, holder: k.holder, due, sort: 60, mark: k.changed && !k.changed.ack ? 'Changed' : k.isNew ? 'New' : '' };
  }
  function kLast(k) { const h = k.history.filter((x) => x[1] !== 'Practice'); if (!h.length) return null; const l = h[h.length - 1]; return { what: l[2].replace(/:.*$/, '').replace(/ to \S+@\S+$/, ''), who: l[1], when: shortDate(l[0]) }; }
  function kNext(k) {
    if (!k.holder) return null;
    if (k.sum.sent || k.recDone) return { what: k.rec.nextStep, who: k.rec.nextHolder, when: k.rec.nextDate.replace(/ \d{4}$/, '') };
    if (k.rec) return { what: 'Complete record', who: k.holder, when: k.booked ? k.booked.date : '' };
    if (k.booked) return { what: 'Conversation', who: k.holder, when: k.booked.date };
    if (k.status === 'Contacted') return { what: 'Book conversation', who: k.holder, when: '' };
    if (k.nextAttempt) return { what: 'Next contact attempt', who: k.holder, when: k.nextAttempt };
    return { what: 'First contact', who: k.holder, when: fmtDT(kDueMs()) };
  }
  function kStatusLabel(k) { return k.status; }
  function kPrimary(k) {
    if (!k.holder) return ['Claim', 'k-claim'];
    if (k.sum.sent) return ['Log contact attempt', 'k-panel-log'];
    if (k.recDone) return ['Send summary', 'k-view-summary'];
    if (k.rec) return ['Record conversation', 'k-view-record'];
    if (k.booked) return ['Open prep', 'k-view-prep'];
    if (k.status === 'Contacted') return ['Book conversation', 'k-panel-book'];
    if (k.status === 'Contact attempted') return ['Log contact attempt', 'k-panel-log'];
    return ['Log first contact', 'k-panel-log'];
  }

  /* ---------- W1 Home ---------- */
  function naRows() {
    if (S.pEmpty) return [];
    let rows = D.peter.needsAction.map((r) => Object.assign({}, r, { holder: S.claims[r.id] || r.holder }, r.dueAt ? { due: dueFrom(parseDT(r.dueAt)) } : {})).filter((r) => !(r.id === 'hand' && (S.hand.released || S.hand.cannotDone || S.hand.stopDone) && S.hand.which === 'sample'));
    if (S.handSent && !(S.hand.which === 'practice' && (S.hand.released || S.hand.cannotDone || S.hand.stopDone))) rows.push({ id: 'hand2', what: 'Hand check', practice: '', holder: S.claims.hand2 || null, due: dueFrom(nextBiz(S.handAt || parseDT(K.received))), sort: 61, mark: 'New', opens: 'hand-check' });
    if (S.k) { const kr = kRow(S.k); if (kr) rows.push(kr); }
    if (S.later.state === 'saved') rows.push({ id: 'later2', what: 'Contact later', practice: '', holder: S.claims.later2 || null, due: { kind: 'due', text: `Ticked on ${D.today.short}` }, sort: 91, mark: 'New' });
    rows.sort((a, b) => ((a.due.kind === 'over' ? 0 : 1) - (b.due.kind === 'over' ? 0 : 1)) || (a.sort - b.sort));
    if (S.pf === 'Mine') rows = rows.filter((r) => r.holder === S.signedIn);
    if (S.pf === 'Unassigned') rows = rows.filter((r) => !r.holder);
    return rows;
  }
  function viewHome() {
    const rows = naRows();
    const filters = ['Mine', 'Everyone', 'Unassigned'].map((f) => pill(f, S.pf === f, 'pf', f)).join('');
    const na = rows.length ? rows.map((r) => `<div class="na-row${r.due.kind === 'over' ? ' over' : ''}">
        <span>${dueMark(r.due)}</span><span class="what"><button type="button" class="row-link" data-act="open-row" data-arg="${r.id}"${r.practice ? ` aria-label="${esc(r.what)}, ${esc(r.practice)}"` : ''}>${esc(r.what)}</button></span><span class="prac">${esc(r.practice)}</span><span>${r.mark ? `<span class="wmark">${esc(r.mark)}</span>` : ''}</span><span>${holderMark(r.holder, 'claim-row', r.id)}</span>${ic('chevron-right').replace('class="i"', 'class="i chev"')}</div>${S.note === 'row-' + r.id ? `<p class="na-note" role="status">${esc(W.notInPrototype)}</p>` : ''}`).join('')
      : `<p class="h22" style="color:var(--ink)">Nothing owed right now.</p>`;
    const waiting = !S.request && !S.pEmpty ? `<p class="na-note">${esc(W.waitingForRequest)}</p>` : '';
    let prs = D.peter.practices.slice();
    if (S.k) prs.splice(3, 0, kPracticeRow(S.k));
    if (!S.pclosed) prs = prs.filter((p) => !p.closed);
    if (S.pstatus !== 'All statuses') prs = prs.filter((p) => p.status.startsWith(S.pstatus.replace(' [Date]', '')));
    if (S.psearch.trim()) prs = prs.filter((p) => p.name.toLowerCase().includes(S.psearch.trim().toLowerCase()));
    const statuses = ['All statuses', 'Call requested', 'Contact attempted', 'Contacted', 'Conversation booked', 'Conversation held', 'Follow-up due', 'Signed up', 'Not now'];
    return `<div class="ws">${shell()}<div class="headzone"><div class="wrap"><h1 id="main-h" tabindex="-1" class="h28">Needs action</h1><div class="pills" role="radiogroup" aria-label="Show">${filters}</div></div></div>${headLine()}
      <div class="wrap wcontent"><section class="panel" aria-label="Needs action list">${na}${waiting}</section>
      <section class="panel"><div class="ap-head"><h2 class="panel-title" style="padding-top:8px">All practices</h2><div class="ap-filter">${select({ id: 'pstatus', label: 'Status', options: statuses, value: S.pstatus, bind: 'pstatus' }).replace('<label for="pstatus">Status</label>', '<label for="pstatus" class="sr">Status</label>')}<label class="tick-label" style="font-size:14px">${tick(S.pclosed ? 'on' : 'off', 'pclosed', '1', 'Show signed up and not now')}Show signed up and not now</label></div></div>
        <div class="th ap-cols"><span>Practice</span><span>Status</span><span>Holder</span><span>Last action</span><span>Next step</span></div>
        ${prs.map((p) => `<div class="ap-row ap-cols"${p.k ? ' style="position:relative"' : ''}><span class="pn">${p.k ? `<button type="button" class="row-link" data-act="open-row" data-arg="kellaway">${esc(p.name)}</button>` : esc(p.name)}</span><span class="chips">${wchip(p.status)}${p.flag ? wchip(p.flag, p.flagTone || 'owed') : ''}</span><span>${holderMark(p.holder)}</span><span class="${p.last === 'None yet' ? 'muted' : ''}">${esc(p.last)}</span><span class="${p.next === 'None yet' ? 'muted' : ''}">${esc(p.next)}</span></div>`).join('')}</section>
      <section class="panel rm" style="padding-top:0;padding-bottom:0"><span class="wlabel muted">Reports made</span><span class="num22">${esc(D.peter.reportsMade)}</span><span class="body14 muted" style="line-height:normal">Reports built with no call request. We hold the count only. No names. No follow-up.</span></section></div></div>`;
  }
  function kPracticeRow(k) {
    const last = kLast(k), next = kNext(k), fl = kFlags(k)[0];
    return { k: true, name: D.practice.name, status: kStatusLabel(k), flag: fl ? fl[0] : '', flagTone: fl ? fl[1] : '', holder: k.holder, last: last ? `${last.what} · ${last.when}` : `Request received · ${shortDate(K.received)}`, next: next ? `${next.what}${next.when ? ' · ' + next.when : ''}` : `First contact · ${fmtDT(kDueMs())}` };
  }

  /* ---------- W2 Hand check ---------- */
  function viewHand() {
    const H = S.hand, practiceItem = H.which === 'practice';
    const base = withTotals(baseClinics());
    const files = practiceItem ? D.files.filter((f) => f.id !== 'g10').map((f) => ({ name: f.name, month: MN[f.month], rows: fileReadback(f).people })).concat([{ name: D.unreadableFile, month: null, problem: 'Scan or PDF', rows: 0 }]) : D.peter.handCheck.files;
    const masked = practiceItem ? maskEmail(S.handSent || D.practice.contact) : D.peter.handCheck.masked;
    const hd = nextBiz(S.handAt || parseDT(K.received)); const due = practiceItem ? `Report due to the practice by ${fmtTime(hd)}, ${fmtDay(hd)}` : D.peter.handCheck.due;
    const c0 = base[0];
    const prevRows = practiceItem ? [[c0.name, c0.people[0].name, 0, c0.people[0].m[0]], [c0.name, c0.people[0].name, 1, c0.people[0].m[1]], [c0.name, c0.people[1].name, 0, c0.people[1].m[0]], [c0.name, c0.people[1].name, 1, c0.people[1].m[1]]] : [['[Clinic name]', '[Referrer name]', 0, '[Referrals]'], ['[Clinic name]', '[Referrer name]', 1, '[Referrals]']];
    const r = compute(buildDataset('clean'));
    const result = practiceItem ? ['State: Gone quiet', `${r.clinicCount} clinics · ${r.peopleCount} people`, `Drop: ${r.count} fewer referrals, ${MN[2]} against ${MN[0]}`, 'Banners: none'] : ['State: Gone quiet', '[N] clinics · [N] people', `Drop: [N] fewer referrals, ${MN[2]} against ${MN[0]}`, 'Banners: [Banner names]'];
    const reasons = ['We could not find referral numbers in the files.', 'The files cover one month only. The report needs at least two.', 'We could not tell which month each file covers.', 'The files would not open.', 'The files included patient details, so we have removed them. Please send referral numbers only.'];
    const done = H.released ? `<p class="body16" role="status">Released ${esc(S.hand.releasedAt || '')}. Link emailed to the practice.</p>` : H.cannotDone ? '<p class="body16" role="status">Practice told, with the reason and a link to start again.</p>' : H.stopDone ? '<p class="body16" role="status">Files removed. Practice told.</p>' : '';
    const acts = done || `<div class="gap12" style="padding-top:16px">${btn('primary', H.releasing ? 'Releasing…' : 'Release report', 'hand-release', { busy: H.releasing })}${btn('secondary', 'Cannot be used', 'hand-cannot', { icon: 'ban' })}
        ${H.cannot ? `${select({ id: 'hand-reason', label: 'Choose a reason', options: [''].concat(reasons), value: H.reason, bind: 'hand.reason' })}${H.reason ? btn('primary', 'Cannot be used', 'hand-cannot-send') : ''}` : ''}</div>`;
    return `<div class="ws">${shell()}<div class="headzone"><div class="wrap" style="justify-content:flex-start"><h1 id="main-h" tabindex="-1" class="h28">Hand check</h1>${holderMark(H.holder || null, 'hand-claim')}${H.holder ? '' : ''}${dueMark({ kind: 'due', text: due })}</div></div>${headLine()}
      <div class="wrap wcontent"><div class="split53"><div class="gap24"><p class="body14 muted" style="line-height:normal">Link goes to ${esc(masked)}. For sending this report only. Not kept after release.</p>
        <section class="panel"><h2 class="panel-title" style="padding-bottom:8px">Files received</h2><div class="th num-last" style="grid-template-columns:minmax(0,384fr) minmax(0,240fr) minmax(0,80fr)"><span>File</span><span>Month found</span><span>Rows</span></div>
          ${files.map((f) => `<div class="ap-row num-last" style="grid-template-columns:minmax(0,384fr) minmax(0,240fr) minmax(0,80fr);font-size:14px"><span>${esc(f.name)}</span><span>${f.problem ? wchip(f.problem, 'failed') : esc(f.month)}</span><span class="tnum" style="font-family:var(--mono)">${esc(f.rows)}</span></div>`).join('')}</section>
        <section class="panel"><h2 class="panel-title" style="padding-bottom:8px">Rows as read</h2><div class="th num-last" style="grid-template-columns:minmax(0,274fr) minmax(0,200fr) minmax(0,110fr) minmax(0,104fr)"><span>Clinic</span><span>Person</span><span>Month</span><span>Referrals</span></div>
          ${prevRows.map(([c, p, mi, v]) => `<div class="ap-row num-last" style="grid-template-columns:minmax(0,274fr) minmax(0,200fr) minmax(0,110fr) minmax(0,104fr);min-height:40px"><span>${esc(c)}</span><span>${esc(p)}</span><span>${MN[mi]}</span><span class="tnum" style="font-family:var(--mono)">${esc(v)}</span></div>`).join('')}</section></div>
      <div class="gap24"><section class="panel gap16"><div class="row-fields">${select({ id: 'h-ref', label: 'Referrer column', options: D.p1b.columns, value: 'Column A', bind: 'hand.ref', style: 'flex:1 1 150px' })}${select({ id: 'h-cl', label: 'Clinic column', options: D.p1b.columns.concat(['None']), value: 'Column B', bind: 'hand.cl', style: 'flex:1 1 150px' })}</div>
          ${select({ id: 'h-mo', label: 'Month columns', options: ['Column C, Column D, Column E'], value: '', bind: 'hand.mo' })}${select({ id: 'h-use', label: 'Months to use', options: [D.months.range], value: '', bind: 'hand.use' })}
          <div class="gap8" style="padding-top:8px"><p class="mono-label" id="h-pair-l">Same clinic?</p><p class="body14" id="h-pair-n">${esc(D.p1b.pairs[0][0])} · ${esc(D.p1b.pairs[0][1])}</p><div class="pills" role="radiogroup" aria-labelledby="h-pair-l h-pair-n">${pill('Treat as one', H.pair !== false, 'hand-pair', '1')}${pill('Keep apart', H.pair === false, 'hand-pair', '0')}</div></div></section>
        <section class="panel gap8"><h2 class="panel-title">What the practice will get</h2>${result.map((l, i) => `<p class="body16${i ? '' : ' w500'}" style="line-height:1.45">${esc(l)}</p>`).join('')}${acts}</section>
        ${H.stopDone ? '' : H.stop ? `<div class="gap8"><p class="body14">Deletes these files from the workspace and tells the practice why, with a link to start again. Logged without the files.</p><div class="row">${btn('secondary', 'Stop and remove (patient details)', 'hand-stop-go')}${link('Cancel', 'hand-stop')}</div></div>` : link('Stop and remove (patient details)', 'hand-stop', null, 'problem-link')}</div></div></div></div>`;
  }
  const maskEmail = (e) => { const [a, b] = e.split('@'); if (!b) return e; const [d, ...t] = b.split('.'); return `${a[0]}•••••@${d[0]}•••••.${t.join('.')}`; };

  /* ---------- W3-W6 Practice ---------- */
  function kReport() { return S.request ? compute(S.request.ds) : null; }
  function practiceHead(k, showPrimary) {
    const [pl, pa] = kPrimary(k);
    const flags = kFlags(k);
    const missing = k.rec && !k.recDone ? recMissing(k) : [];
    const dd = dueFrom(kDueMs()); const due = !k.met && !k.sum.sent ? dueMark(dd.kind === 'over' ? dd : { kind: 'due', text: `First contact due ${fmtTime(kDueMs())}, ${fmtDay(kDueMs())}` }) : '';
    return `<div class="headzone"><div class="wrap"><div class="identity"><h1 id="main-h" tabindex="-1" class="h28">${esc(D.practice.name)}</h1>${wchip(kStatusLabel(k))}${flags.map(([l, t]) => wchip(l, t)).join('')}${missing.length ? `<span class="body14">Still needed: ${missing.map((m) => esc(m[1])).join(', ')}</span>` : ''}${holderMark(k.holder)}${due}</div>
      ${showPrimary ? btn('primary', pl, pa) : ''}</div></div>
      <nav class="views" aria-label="Practice views"><div class="wrap">${[['request', 'Request and report'], ['prep', 'Prep'], ['record', 'Record'], ['summary', 'Summary']].map(([v, l]) => `<a class="vtab${S.view === v ? ' cur' : ''}" href="#practice-${v}"${S.view === v ? ' aria-current="page"' : ''}><span>${esc(l)}</span></a>`).join('')}</div></nav>${headLine()}${strip(k)}`;
  }
  function strip(k) {
    const last = kLast(k), next = kNext(k), rec = k.rec, draft = rec && !k.recDone;
    const v = (val, empty) => (val ? { t: (draft ? 'Draft: ' : '') + val, cls: draft ? 'draft' : '' } : { t: empty, cls: 'empty' });
    const est = rec ? recEstimate(rec, k) : null;
    const items = [
      ['Last action', last ? { t: `${last.what} · ${last.who} · ${last.when}`, cls: '' } : { t: 'None yet', cls: 'empty' }],
      ['Next step', next ? { t: `${next.what} · ${next.who}${next.when ? ' · ' + next.when : ''}`, cls: '' } : { t: 'None yet', cls: 'empty' }],
      ['Conversation', k.booked ? { t: k.booked.date, cls: '' } : { t: 'Not booked', cls: 'empty' }],
      ['Value per referral', v(rec && rec.value && !rec.notGiven ? money(rec.value) : '', 'None yet')],
      ['Count used', v(rec && rec.count !== '' ? String(rec.count) : '', 'None yet')],
      ['Estimate', est ? (rec.basis ? v(`${money(est)} per month`, 'None yet') : { t: 'Draft: basis not chosen', cls: 'draft' }) : { t: 'None yet', cls: 'empty' }],
      ['Said as an estimate', v(rec && rec.said ? rec.said : '', 'None yet')],
      ['Summary', k.sum.sent ? { t: `Sent ${k.sum.sentDate}`, cls: '' } : { t: 'Not sent', cls: 'empty' }]
    ];
    const it = ([l, o]) => `<div class="sitem"><span class="sl">${esc(l)}</span><span class="sv ${o.cls}">${esc(o.t)}</span></div>`;
    return `<section class="strip" aria-label="At a glance"><div class="wrap"><div class="strip-row r1">${items.slice(0, 4).map(it).join('')}</div><div class="strip-rule"><i></i></div><div class="strip-row">${items.slice(4).map(it).join('')}</div></div></section>`;
  }
  function reportPanel(r, picks) {
    const s = pickSummary(r, picks);
    const ds = r.ds;
    const mx = Math.max(1, r.bars[0], r.bars[1]);
    const flat = r.quiet.length ? `<div class="flatcount"><p class="cn">${r.count} fewer referrals</p><p class="body14" style="margin-top:8px">${ds.source === 'typed' ? `in ${MN[2]} than in ${MN[0]}, from ${r.quiet.length} of the ${r.clinics.length} clinics you entered.` : `in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length} clinics that have gone quiet.`}</p>
        <div class="bars">${[0, 1].map((i) => `<div class="bar-g"><div class="bar-l"><span class="w500">${MN[i ? 2 : 0]}</span><span class="tnum">${r.bars[i]} referrals</span></div><div class="track"><i style="width:${(100 * r.bars[i]) / mx}%;background:${i ? 'var(--ink)' : 'var(--ink-50)'}"></i></div></div>`).join('')}</div>
        <p class="body14 muted" style="margin-top:16px">A count from two past months. It does not say what next month will be.</p></div>` : '<p class="body16">Nobody gone quiet. No drop to value.</p>';
    const listed = r.quiet.concat(s.clinics.filter((c) => !r.quiet.includes(c)));
    const pickedRows = listed.map((c) => { const st = pickState(picks, c); const pct = Math.max(0, (c.drop / r.maxDrop) * 75); return `<div class="picked${st === 'off' ? ' not' : ''}"><span class="g" aria-hidden="true">${st === 'on' ? ic('check') : st === 'some' ? ic('minus') : ''}</span><span class="sr">${st === 'off' ? 'Not picked' : 'Picked'}</span><span class="pcn"><b>${esc(c.name)}</b>${c.people.length ? `<span>${st === 'some' ? 'Some people' : plural(c.people.length, 'person', 'people')}</span>` : ''}</span><span class="dropbar" aria-hidden="true"><i style="width:${Math.min(100, pct)}%"></i></span><span class="pchg">${chg(c.m)}</span></div>`; }).join('');
    const chips = [D.months.range, `Source: ${ds.source === 'typed' ? 'typed in' : 'files'}`, `Checked by hand: ${ds.hand ? 'yes' : 'no'}`].concat(ds.source === 'typed' ? ['Typed in'] : []).concat(ds.kind === 'missing' ? ['Month short a file'] : []);
    return `<section class="rpanel" aria-label="Report, as the practice saw it"><h2 class="panel-title">Report, as the practice saw it</h2><div class="facts">${chips.map((c) => `<span class="ochip">${esc(c)}</span>`).join('')}</div>
      <div class="rp-top">${flat}<div class="gap8" style="gap:3px"><p class="mono-label" style="padding-bottom:10px">First pick · ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}</p>${pickedRows}</div></div>
      ${r.quiet.length ? reportTable(r, { open: S.kopen || {}, openAct: 'kopen' }) : ''}</section>`;
  }
  function viewPractice() {
    const k = S.k; if (!k) { go('home'); return ''; }
    const r = kReport();
    const head = practiceHead(k, S.view === 'request');
    let body = '';
    if (S.view === 'request') body = viewW3(k, r);
    else if (S.view === 'prep') body = viewW4(k, r);
    else if (S.view === 'record') body = viewW5(k, r);
    else body = viewW6(k, r);
    return `<div class="ws">${shell()}${head}<div class="wrap wcontent">${body}</div></div>`;
  }
  function viewW3(k, r) {
    const req = S.request.fields;
    const ch = k.changed && !k.changed.ack ? `<section class="changed" role="status"><div class="row8"><span class="wmark">Changed</span><p class="body16 w500">Changed by the practice, ${esc(k.changed.at)}</p></div>${k.changed.items.map((c) => `<p class="body16">${esc(c.field)}: <span class="old">${esc(c.old)}</span> → <span class="new">${esc(c.now)}</span></p>`).join('')}<div>${link('Acknowledge', 'k-ack')}</div></section>` : '';
    const panel = k.panel === 'log' ? `<section class="panel logpanel"><h2 class="panel-title" id="log-l">Log contact attempt</h2><div class="pills" role="radiogroup" aria-labelledby="log-l">${['Reached', 'Message left', 'No answer'].map((o) => pill(o, k.log.out === o, 'k-log-out', o)).join('')}</div>
        <div class="gap8"><p class="wlabel" id="ch-l">Channel</p><div class="pills" role="radiogroup" aria-labelledby="ch-l">${['Phone', 'Email'].map((o) => pill(o, k.log.ch === o, 'k-log-ch', o)).join('')}</div></div>${field({ id: 'k-note', label: 'Note (optional)', bind: 'k.log.note', value: k.log.note })}
        <div class="row">${btn('primary', 'Log contact attempt', 'k-log-save', { disabled: !k.log.out })}${link('Cancel', 'k-panel-close')}</div>${k.log.err ? `<div class="err">${ic('triangle-alert')}<span>${esc(k.log.err)}</span></div>` : ''}</section>`
      : k.panel === 'book' ? `<section class="panel logpanel"><h2 class="panel-title">Book conversation</h2><div class="row-fields">${field({ id: 'k-bdate', label: 'Date', bind: 'k.book.date', value: k.book.date })}${field({ id: 'k-btime', label: 'Time', bind: 'k.book.time', value: k.book.time })}</div>${field({ id: 'k-bch', label: 'Channel', bind: 'k.book.channel', value: k.book.channel })}${field({ id: 'k-batt', label: 'Who attends', bind: 'k.book.attends', value: k.book.attends })}
        <div class="row">${btn('primary', 'Book conversation', 'k-book-save')}${link('Cancel', 'k-panel-close')}</div></section>` : '';
    const facts = [['Asked by', req.name], ['Takes the call', req.someone && req.otherName ? req.otherName : req.name], ['Best time', req.best || 'Not given'], ['Contact', req.someone && req.otherContact ? req.otherContact : req.contact], ['Received', K.received]];
    return `${ch}<div class="split35"><div class="gap24">${panel}<section class="panel" style="padding:16px 24px">${facts.map(([l, v]) => `<div class="fact"><span class="fl">${esc(l)}</span><span>${esc(v)}</span></div>`).join('')}</section>
      <section class="panel gap8"><p class="wlabel" id="area-l">Area</p><div class="pills" role="radiogroup" aria-labelledby="area-l">${['Not checked', 'No clash', 'Possible clash'].map((a) => pill(a, k.area === a, 'k-area', a)).join('')}</div><div style="padding-top:8px">${field({ id: 'k-areanote', label: 'Area note', bind: 'k.areaNote', value: k.areaNote })}</div></section>
      <section class="panel gap8"><p class="wlabel">History</p>${k.history.map(([t, who, what]) => `<div class="hist${who === 'Practice' ? ' prac' : ''}">${esc(who === 'Practice' ? D.practice.name : who)} · ${esc(what)} · ${esc(t)}</div>`).join('')}</section></div>
      ${reportPanel(r, S.request.picks)}</div>`;
  }
  function viewW4(k, r) {
    const req = S.request.fields; const s = pickSummary(r, S.request.picks); const ds = r.ds;
    const cautions = [];
    if (ds.kind === 'missing') cautions.push(`${MN[2]} may be missing a file. The count may be overstated.`);
    if (ds.source === 'typed') cautions.push('Typed in. Covers only the clinics the practice entered.');
    if (ds.pairs) cautions.push('Some clinics may be one place under two names. Check on the call.');
    if (ds.hand) cautions.push('Checked by hand.');
    if (!r.quiet.length) cautions.push('Nobody gone quiet. No drop to value.');
    const said = k.history.filter((h) => h[1] !== 'Practice');
    return `<div class="split53">${reportPanel(r, S.request.picks)}<section class="panel gap8"><h2 class="panel-title">Prep</h2>
      <p class="body14">${k.booked ? `On the call: ${esc(k.booked.attends)} · Best time: ${esc(req.best || 'Not given')}` : 'No conversation time set yet.'}</p>
      ${cautions.length ? `<div class="prep-sec"><p class="mono-label">Cautions</p>${cautions.map((c) => `<div class="caution">${ic('triangle-alert')}<span>${esc(c)}</span></div>`).join('')}</div>` : ''}
      <div class="prep-sec"><p class="mono-label">Ask, in this order</p><p class="q">1. What do you already know about these clinics and people?</p>${r.quiet.length ? '<p class="q">2. What is one referral worth to your practice?</p>' : ''}<p class="q">${r.quiet.length ? 3 : 2}. Do you have room for more referrals?</p><p class="q">${r.quiet.length ? 4 : 3}. Who would you want contacted first?</p></div>
      <div class="prep-sec"><p class="mono-label">First pick, to confirm or adjust</p><p class="body14">First pick · ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}</p></div>
      <div class="prep-sec"><p class="body14">Area: ${esc(k.area)}${k.areaNote ? ' · ' + esc(k.areaNote) : ''}</p></div>
      ${said.length ? `<div class="prep-sec"><p class="mono-label">Said so far</p>${said.map(([t, who, what]) => `<div class="hist">${esc(who)} · ${esc(what)} · ${esc(t)}</div>`).join('')}</div>` : ''}
      ${r.quiet.length ? `<div class="prep-sec">${banner({ text: 'Say it as an estimate, not a promise. State the basis.', tight: true }).replace('class="banner tight"', 'class="banner tight" style="padding:16px"')}</div>` : ''}
      <div class="row" style="padding-top:16px">${btn('primary', k.rec ? 'Record conversation' : 'Start record', 'k-start-record')}${link('Back to request and report', 'k-view', 'request')}</div></section></div>`;
  }

  /* ---------- W5 record ---------- */
  function newRec(k, r) {
    const s = pickSummary(r, S.request.picks);
    const short = {}; r.quiet.concat(s.clinics.filter((c) => !r.quiet.includes(c))).forEach((c) => { short[c.name] = { on: pickState(S.request.picks, c) !== 'off', people: Object.assign({}, (S.request.picks[c.name] || { people: {} }).people) }; });
    return { date: (k.booked ? k.booked.date + ' 2026' : K.record.date), channel: k.booked ? k.booked.channel : K.record.channel, fromP: k.booked ? k.booked.attends : K.record.fromPractice, fromRH: S.signedIn,
      corr: [], corrPick: '', count: String(r.count), countReason: '', value: '', notGiven: false, notGivenWhy: '', notGivenNext: '', givenBy: '', basis: '', override: false, estimate: '', worked: '', workedEdited: false, said: '',
      short, confirmed: '', plans: [], planNotes: '', questions: '', outcome: '', outcomeDate: '', outcomeReason: '', nextStep: '', nextHolder: '', nextDate: '' };
  }
  function recSample(k, r) {
    const x = newRec(k, r), s = K.record;
    Object.assign(x, { date: s.date, channel: s.channel, fromP: s.fromPractice, fromRH: s.fromRH,
      corr: s.corrections.map((c) => ({ key: `${c.clinic} · ${c.person}`, type: c.type, note: c.note })), count: '32', countReason: s.countReason, value: String(s.value), givenBy: s.givenBy, basis: s.basis, worked: s.worked, workedEdited: true, said: s.said,
      confirmed: s.shortlistConfirmed, plans: [s.plans], planNotes: s.planNotes, questions: s.questions, outcome: s.outcome, outcomeDate: s.outcomeDate, nextStep: s.nextStep, nextHolder: s.nextHolder, nextDate: s.nextDate });
    s.shortlistAdded.forEach((n) => { const c = r.byName[n]; if (c) { x.short[n] = { on: true, people: {} }; c.people.forEach((p) => { x.short[n].people[p.name] = true; }); } });
    return x;
  }
  function removedClinics(rec, r) {
    const out = [];
    r.quiet.forEach((c) => { if (c.people.length && c.people.every((p) => rec.corr.some((x) => x.key === `${c.name} · ${p.name}` && (x.type === 'Retired' || x.type === 'Moved')))) out.push(c); });
    return out;
  }
  function recEstimate(rec, k) { if (rec.notGiven) return null; if (rec.override && rec.estimate) return toInt(rec.estimate); const v = toInt(rec.value), n = toInt(rec.count); return rec.value && rec.count !== '' && !isNaN(v) && !isNaN(n) ? v * n : null; }
  function recMissing(k) {
    const x = k.rec, r = kReport(), m = [];
    if (!x.date || !x.fromP) m.push(['rf-1', 'Date and who attended']);
    if (x.count === '' || !/^\d+$/.test(x.count)) m.push(['rf-3', 'Count used']);
    else if (String(r.count) !== x.count && !x.countReason.trim()) m.push(['rf-3', 'Why the count differs']);
    if (x.notGiven) { if (!x.notGivenWhy.trim()) m.push(['rf-4', 'Why it was not given']); if (!x.notGivenNext.trim()) m.push(['rf-4', 'Next step to get it']); }
    else {
      if (!x.value || !/^\d+$/.test(String(x.value).replace(/[$,\s]/g, ''))) m.push(['rf-4', 'Value per referral']);
      if (!x.givenBy) m.push(['rf-5', 'Given by']);
      if (!x.basis) m.push(['rf-6', 'Basis']);
      if (x.override && (!x.estimate || !x.worked.trim())) m.push(['rf-8', 'How it was worked']);
      if (!x.said) m.push(['rf-9', 'Said as an estimate']);
    }
    if (!x.confirmed) m.push(['rf-10', 'Shortlist confirmed or not']);
    if (!x.outcome) m.push(['rf-13', 'Outcome']);
    else if (x.outcome === 'Follow-up due' && !x.outcomeDate.trim()) m.push(['rf-13', 'Follow-up date']);
    else if (x.outcome === 'Not now' && !x.outcomeReason.trim()) m.push(['rf-13', 'Reason']);
    if (x.outcome !== 'Not now' && (!x.nextStep.trim() || !x.nextHolder.trim() || !x.nextDate.trim())) m.push(['rf-14', 'Next step']);
    return m;
  }
  function viewW5(k, r) {
    if (!k.rec) return `<section class="panel gap16"><h2 class="panel-title">Conversation record</h2><p class="body16">${k.booked ? 'No record yet.' : 'No conversation time set yet.'}</p><div>${btn('primary', 'Start record', 'k-start-record')}</div></section>`;
    const x = k.rec, done = k.recDone, show = k.recShowErr;
    const miss = recMissing(k), missIds = new Set(miss.map((m) => m[0]));
    const bad = (id) => (show && missIds.has(id) ? ' bad-ctrl' : '');
    const errLine = (id) => (show && missIds.has(id) ? `<div class="err">${ic('triangle-alert')}<span>Still needed: ${miss.filter((m) => m[0] === id).map((m) => esc(m[1])).join(', ')}</span></div>` : '');
    const lab = (no, name, help) => `<div class="rec-label" id="rf-${no}"><span class="no">${no}</span>${name ? `<span class="nm"><b id="rf-${no}-name">${esc(name)}</b>${help ? `<span>${esc(help)}</span>` : ''}</span>` : ''}</div>`;
    const div = '<div class="rec-divider" aria-hidden="true"><i></i></div>';
    const ro = done ? 'disabled' : '';
    const est = recEstimate(x, k);
    const removed = removedClinics(x, r);
    const after = r.count - removed.reduce((s, c) => s + c.drop, 0);
    const opts = [''].concat(r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c))).flatMap((c) => c.people.map((p) => `${c.name} · ${p.name}`)));
    const short = Object.keys(x.short);
    const firstPick = S.request.picks;
    const shortRows = short.map((n) => { const c = r.byName[n]; const st = x.short[n].on ? (c.people.every((p) => x.short[n].people[p.name] !== false) ? 'on' : 'some') : 'off'; const wasOn = pickState(firstPick, c) !== 'off'; const mark = st !== 'off' && !wasOn ? 'Added' : st === 'off' && wasOn ? 'Removed' : ''; return `<div class="short-row${st === 'off' ? ' off' : ''}">${done ? `<span class="tick ${st}" aria-hidden="true"><span class="box">${st === 'on' ? ic('check') : st === 'some' ? ic('minus') : ''}</span></span>` : tick(st, 'k-short', n, 'Include ' + n)}<span class="pc"><span class="pname" style="display:block;font-size:16px;font-weight:500">${esc(n)}</span>${c.people.length ? `<span class="body14">${plural(c.people.length, 'person', 'people')}</span>` : ''}</span>${mark ? `<span class="wmark">${mark}</span>` : ''}</div>`; }).join('');
    const choice = (labels, cur, act, multi, by) => `<div class="pills" role="${multi ? 'group' : 'radiogroup'}"${by ? ` aria-labelledby="${by}"` : ''}>${labels.map((l) => pill(l, multi ? cur.includes(l) : cur === l, act, l, done ? 'disabled' : '', multi ? 'checkbox' : 'radio')).join('')}</div>`;
    const form = `<div class="rec-form">
      <div class="rec-field">${lab(1)}<div class="rec-ctrl${bad('rf-1')}"><div class="row-fields">${field({ id: 'r-date', label: 'Date', bind: 'k.rec.date', value: x.date, disabled: done })}${field({ id: 'r-ch', label: 'Channel', bind: 'k.rec.channel', value: x.channel, disabled: done })}${field({ id: 'r-fp', label: 'From the practice', bind: 'k.rec.fromP', value: x.fromP, disabled: done, live: 1 })}${field({ id: 'r-frh', label: 'From Referral Health', bind: 'k.rec.fromRH', value: x.fromRH, disabled: done })}</div>${errLine('rf-1')}</div></div>
      ${div}
      <div class="rec-field">${lab(2, 'Corrections to the report', 'Does not change the practice’s report. Listed in the summary.')}<div class="rec-ctrl">${x.corr.map((c, i) => `<div class="gap12"><p class="body14 w500" id="rc-${i}">${esc(c.key)}</p>${choice(['Retired', 'Moved', 'On leave', 'Same as another', 'Number wrong', 'Other'], c.type, 'k-corr-type" data-idx="' + i, false, 'rc-' + i)}${field({ id: 'r-cn-' + i, label: 'Note', bind: `k.rec.corr.${i}.note`, value: c.note, disabled: done })}</div>`).join('')}
        ${done ? '' : select({ id: 'r-corr', label: x.corr.length ? 'Another correction' : 'Correction for', options: opts, value: x.corrPick, bind: 'k.rec.corrPick' })}</div></div>
      <div class="rec-field">${lab(3, 'Count used')}<div class="rec-ctrl${bad('rf-3')}"><div class="row16" style="gap:12px"><label class="sr" for="r-count">Count used</label><input class="input tnum" style="width:120px;font-family:var(--mono);font-weight:500" id="r-count" inputmode="numeric" data-bind="k.rec.count" data-live="1" value="${esc(x.count)}" ${ro}><span class="body14">Report count: ${r.count}. After corrections: ${after}.</span>${done || String(after) === x.count ? '' : link(`Use ${after}`, 'k-use-count', after)}</div>
        ${String(r.count) !== x.count ? field({ id: 'r-creason', label: 'Why the count differs from the report', bind: 'k.rec.countReason', value: x.countReason, disabled: done }) : ''}${errLine('rf-3')}</div></div>
      ${div}
      ${x.notGiven ? `<div class="rec-field">${lab(4, 'Value per referral, as given ($)')}<div class="rec-ctrl${bad('rf-4')}"><label class="tick-label">${done ? '' : tick('on', 'k-notgiven', '1', 'Not given')}Not given</label>${field({ id: 'r-ngw', label: 'Why it was not given', bind: 'k.rec.notGivenWhy', value: x.notGivenWhy, disabled: done })}${field({ id: 'r-ngn', label: 'Next step to get it', bind: 'k.rec.notGivenNext', value: x.notGivenNext, disabled: done })}${errLine('rf-4')}</div></div>`
      : `<div class="rec-field">${lab(4, 'Value per referral, as given ($)')}<div class="rec-ctrl${bad('rf-4')}"><div class="row16" style="gap:20px"><label class="sr" for="r-value">Value per referral, as given ($)</label><input class="input tnum" style="max-width:300px;font-family:var(--mono)" id="r-value" inputmode="numeric" data-bind="k.rec.value" data-live="1" value="${esc(x.value)}" placeholder="$" ${ro}><label class="tick-label">${done ? '' : tick('off', 'k-notgiven', '1', 'Not given')}Not given</label></div>${x.value ? `<p class="body14 muted">Shown as ${money(toInt(String(x.value).replace(/[$,\s]/g, '')) || 0)}.</p>` : ''}${errLine('rf-4')}</div></div>
      <div class="rec-field">${lab(5, 'Given by')}<div class="rec-ctrl${bad('rf-5')}" style="max-width:300px">${select({ id: 'r-given', label: 'Given by', options: [''].concat(x.fromP.split(',').map((s) => s.trim()).filter(Boolean)), value: x.givenBy, bind: 'k.rec.givenBy' }).replace('<label for="r-given">Given by</label>', '<label for="r-given" class="sr">Given by</label>')}${errLine('rf-5')}</div></div>
      <div class="rec-field">${lab(6, 'Basis of the estimate', 'Required. An estimate is never recorded without its basis.')}<div class="rec-ctrl${bad('rf-6')}">${choice(['Per month'], x.basis, 'k-basis', false, 'rf-6-name')}${errLine('rf-6')}</div></div>
      <div class="rec-field">${lab(7, 'Estimate')}<div class="rec-ctrl">${x.value && x.count !== '' ? `<p class="sumline">${money(toInt(String(x.value).replace(/[$,\s]/g, '')))} × ${toInt(x.count)} referrals = ${money(toInt(String(x.value).replace(/[$,\s]/g, '')) * toInt(x.count))} per month</p>` : ''}${x.override ? field({ id: 'r-est', label: 'Estimate ($ per month)', bind: 'k.rec.estimate', value: x.estimate, disabled: done, live: 1 }) : done ? '' : `<div>${link('Set a different figure', 'k-override')}</div>`}</div></div>
      <div class="rec-field">${lab(8, 'How it was worked')}<div class="rec-ctrl${bad('rf-8')}"><label class="sr" for="r-worked">How it was worked</label><input class="input" id="r-worked" data-bind="k.rec.worked" data-edited="1" value="${esc(x.workedEdited ? x.worked : x.value && x.count !== '' ? `${money(toInt(String(x.value).replace(/[$,\s]/g, '')))} × ${toInt(x.count)} referrals` : '')}" ${ro}>${errLine('rf-8')}</div></div>
      <div class="rec-field">${lab(9, 'Did you say it was an estimate, not a promise?')}<div class="rec-ctrl${bad('rf-9')}">${choice(['Yes', 'No'], x.said, 'k-said', false, 'rf-9-name')}${x.said === 'No' ? '<p class="body14">Recorded as no. The summary will still say it.</p>' : ''}${errLine('rf-9')}</div></div>`}
      ${div}
      <div class="rec-field">${lab(10, 'Confirmed shortlist')}<div class="rec-ctrl${bad('rf-10')}"><div class="gap8" style="gap:3px;max-width:640px">${shortRows}</div>${choice(['Confirmed with the practice', 'Not yet confirmed'], x.confirmed, 'k-confirmed', false, 'rf-10-name')}${errLine('rf-10')}</div></div>
      ${div}
      <div class="rec-field">${lab(11, 'Plans discussed')}<div class="rec-ctrl">${choice(['RECOVER', 'GROW', 'Neither'], x.plans, 'k-plans', true, 'rf-11-name')}${field({ id: 'r-pn', label: 'Notes', bind: 'k.rec.planNotes', value: x.planNotes, disabled: done })}</div></div>
      <div class="rec-field">${lab(12, 'Questions and objections')}<div class="rec-ctrl"><label class="sr" for="r-q">Questions and objections</label><textarea class="input" id="r-q" data-bind="k.rec.questions" ${ro}>${esc(x.questions)}</textarea></div></div>
      ${div}
      <div class="rec-field">${lab(13, 'Outcome')}<div class="rec-ctrl${bad('rf-13')}">${choice(['Signed up', 'Follow-up due', 'Not now'], x.outcome, 'k-outcome', false, 'rf-13-name')}${x.outcome === 'Follow-up due' ? field({ id: 'r-od', label: 'Date', bind: 'k.rec.outcomeDate', value: x.outcomeDate, disabled: done, style: 'max-width:300px' }) : x.outcome === 'Not now' ? field({ id: 'r-or', label: 'Reason', bind: 'k.rec.outcomeReason', value: x.outcomeReason, disabled: done }) : ''}${errLine('rf-13')}</div></div>
      <div class="rec-field">${lab(14)}<div class="rec-ctrl${bad('rf-14')}"><div class="row-fields">${field({ id: 'r-ns', label: 'Next step', bind: 'k.rec.nextStep', value: x.nextStep, disabled: done, style: 'flex:2 1 260px' })}${field({ id: 'r-nh', label: 'Holder', bind: 'k.rec.nextHolder', value: x.nextHolder, disabled: done })}${field({ id: 'r-nd', label: 'Date', bind: 'k.rec.nextDate', value: x.nextDate, disabled: done })}</div>${errLine('rf-14')}</div></div>
      <div class="rec-field" style="padding-top:8px"><div></div><div class="gap12">${done ? `<div class="row">${wchip('Complete')}${link('Edit', 'k-rec-edit')}</div>` : `<div class="row">${btn('primary', 'Complete record', 'k-rec-complete')}${link('Leave as draft', 'k-rec-draft')}</div>${show && miss.length ? `<div class="missing-list" role="alert">${ic('triangle-alert')}<span>Still needed:</span>${miss.map((m) => `<a class="link" href="#practice-record" data-act="jump" data-arg="${m[0]}">${esc(m[1])}</a>`).join('')}</div>` : ''}`}${S.note === 'draft' ? '<p class="inline-note" role="status">Saved as you type.</p>' : ''}</div></div>
    </div>`;
    return `<section class="panel"><div class="rec-head"><h2 class="panel-title">Conversation record</h2><span class="body14 muted" style="padding-top:6px">Saved as you type.</span></div>${form}</section>`;
  }

  /* ---------- W6 summary email ---------- */
  function emailBlocks(k, r) {
    const x = k.rec, removed = removedClinics(x, r), used = toInt(x.count), est = recEstimate(x, k);
    const v = toInt(String(x.value).replace(/[$,\s]/g, ''));
    const quietUsed = r.quiet.length - removed.length;
    const corrLines = x.corr.map((c) => { const smp = K.record.corrections.find((s) => `${s.clinic} · ${s.person}` === c.key && s.type === c.type); const [cl, p] = c.key.split(' · '); return `${cl}: ${smp ? smp.emailLine : `${p}, ${c.type.toLowerCase()}.`}`; });
    const drop = `${used} fewer referrals in ${MN[2]} than in ${MN[0]}, from the ${quietUsed} clinics that have gone quiet.` + (used !== r.count ? `\nYour report shows ${r.count}. We used ${used} after these corrections from our conversation:\n${corrLines.join('\n')}\nYour report itself has not changed.` : '');
    const confirmed = x.confirmed === 'Confirmed with the practice';
    const list = Object.keys(x.short).filter((n) => x.short[n].on).map((n) => { const c = r.byName[n]; const ppl = c.people.filter((p) => x.short[n].people[p.name] !== false).map((p) => p.name); return `${n}${ppl.length ? ': ' + ppl.join(', ') : ''}`; });
    const shortText = (confirmed ? `Confirmed with you on ${E.confirmedOn}:\n` : 'Not yet confirmed:\n') + list.join('\n') + (confirmed ? '' : '\nWe will confirm it with you before anything goes out.') + '\n\nNothing goes to any referrer who is not on your confirmed shortlist.';
    const plans = x.plans.length && !x.plans.includes('Neither') ? x.plans.join(' and ') : 'We did not discuss a plan.';
    const next = x.nextStep === K.record.nextStep && x.nextHolder === K.record.nextHolder ? E.nextLine : `${x.nextStep}. ${x.nextHolder} will do this by ${x.nextDate}.`;
    const lock = (head, text) => `<div class="lock-block"><div class="lock-head">${ic('lock')}<span class="mono-label">${esc(head)}</span></div><p class="lock-text">${esc(text)}</p></div>`;
    const estPair = est != null && !x.notGiven && r.quiet.length
      ? `<div class="est-pair"><div class="lock-block"><div class="lock-head">${ic('lock')}<span class="mono-label">The estimate</span></div><p class="est-fig">${money(est)} per month.</p><p class="lock-text">How it was worked: ${esc(x.override ? x.worked : `${money(v)} × ${used} referrals.`)}\nIt is the value of the referrals that came in ${MN[0]} and did not come in ${MN[2]}. One month’s difference, at your own figure.</p></div>
        <div class="lock-block"><span style="padding-top:5px;color:var(--ink)">${ic('lock')}</span><p class="lock-text w500">This is an estimate, not a promise. It is not a forecast of referrals or income.</p></div></div>`
      : lock('The estimate', x.notGiven ? `We did not work out an estimate, because we do not yet have your value per referral. ${x.notGivenNext}` : `We did not work out an estimate. Nobody had gone quiet between ${MN[0]} and ${MN[2]}, so there was no drop to value.`);
    return (x.notGiven ? '' : lock('Your value per referral', `${money(v)}, given by ${x.givenBy}.`)) + lock('The drop in referrals', drop) + estPair + lock(confirmed ? 'Your shortlist' : 'Your first pick', shortText) + lock('Plans we discussed', plans) + lock('Next step', next) + lock('Your report', `Your report is still here: ${E.reportLink}. It is built from your referral numbers only. No patient records.`);
  }
  function viewW6(k, r) {
    if (!k.rec || !k.recDone) {
      const miss = k.rec ? recMissing(k).map((m) => m[1]) : ['Conversation record'];
      return `<div class="split53"><section class="panel gap16"><h2 class="panel-title">Summary email</h2><p class="body16">Record not complete. Still needed: ${esc(miss.join(', '))}</p><div>${link('Edit the record', 'k-view', 'record')}</div></section><div></div></div>`;
    }
    const sm = k.sum, x = k.rec;
    const confirmed = x.confirmed === 'Confirmed with the practice';
    const sentBox = sm.sent ? `<div class="gap8" role="status"><p class="body16 w500">Sent ${esc(sm.sentTime)} to ${esc(sm.to)}.</p><p class="body14 muted">${esc(W.noEmail)}</p></div>` : '';
    const fail = sm.failed && !sm.sent ? `<div class="banner problem tight" role="alert" style="padding:16px">${ic('triangle-alert')}<div class="bb"><p class="bt">Summary not sent. Draft kept.</p></div></div>` : '';
    const acts = sm.sent ? '' : sm.failed ? `<div class="row" style="gap:12px">${btn('primary', sm.sending ? 'Sending…' : 'Try again', 'k-send', { busy: sm.sending })}${btn('secondary', 'Change address', 'k-change-to', { icon: 'pencil' })}</div>` : `<div>${btn('primary', sm.sending ? 'Sending…' : 'Send summary', 'k-send', { busy: sm.sending })}</div>`;
    return `<div class="split53"><section class="panel gap16"><h2 class="panel-title">Summary email</h2>
      <div class="row-fields">${field({ id: 'e-to', label: 'To', bind: 'k.sum.to', value: sm.to, err: sm.toErr, disabled: !!sm.sent, style: 'flex:2 1 300px' })}${field({ id: 'e-from', label: 'From', value: E.from.split(' (')[0], disabled: true })}</div>
      <div class="gap16" style="border-top:1px solid var(--rule);padding-top:16px"><div class="gap8" style="gap:4px"><span class="mono-label muted">Subject</span><p class="body16 w500">${esc(E.subject)}</p></div><p class="body16">${esc(E.greeting.replace('Priya', (S.request.fields.name || 'Priya').split(' ')[0]))}</p>
        <div class="typed-part"><div class="ph">${ic('pencil')}<label class="mono-label" for="e-open">Opening (yours to write)</label></div><textarea class="input" id="e-open" data-bind="k.sum.opening" ${sm.sent ? 'disabled' : ''}>${esc(sm.opening)}</textarea></div>
        <div class="row8 muted body14" style="line-height:normal">${ic('lock').replace('class="i"', 'class="i" style="width:14px;height:14px"')}<span>Filled from the record. To change it, edit the record.</span></div>
        ${emailBlocks(k, r)}
        <div class="typed-part"><div class="ph">${ic('pencil')}<label class="mono-label" for="e-close">Closing (yours to write)</label></div><textarea class="input" id="e-close" data-bind="k.sum.closing" ${sm.sent ? 'disabled' : ''}>${esc(sm.closing)}</textarea></div>
        <p class="lock-text">${esc(E.signoff)}</p></div></section>
      <section class="panel gap12" style="align-self:start">${confirmed || sm.sent ? '' : '<p class="body14">Shortlist not yet confirmed. The email shows the first pick, marked.</p>'}${fail}${sentBox}${acts}<div class="row">${link('Edit the record', 'k-view', 'record')}${sm.sent ? '' : link('Save as draft', 'note', 'save-draft')}</div>${S.note === 'save-draft' ? '<p class="inline-note" role="status">Saved as you type.</p>' : ''}</section></div>`;
  }

  /* ---------- Router and render ---------- */
  const PRACTICE = { p1: viewP1, p1b: viewP1b, p2: viewP2, 'p2-hand': viewP2Hand, report: viewReport, decision: viewD1, received: viewD2, 'not-now': viewN1 };
  const PETER = { home: viewHome, 'hand-check': viewHand, 'practice-request': viewPractice, 'practice-prep': viewPractice, 'practice-record': viewPractice, 'practice-summary': viewPractice };
  function routeFromHash() { const h = (location.hash || '').replace(/^#/, ''); return /^[a-z0-9-]+$/i.test(h) && (PRACTICE[h] || PETER[h]) ? h : null; }
  function go(route) { if (location.hash.replace('#', '') === route) { S.route = route; schedule(); } else location.hash = route; }
  let pending = false, restoring = false;
  function schedule() { if (pending) return; pending = true; Promise.resolve().then(() => { pending = false; render(); }); }
  let buildTimer = null;
  function render() {
    const a = document.activeElement, fid = a && a.id, sel = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
    const fact = a && a.dataset && a.dataset.act ? [a.dataset.act, a.dataset.arg] : null, fsum = a && a.closest && a.closest('.states > summary'), fhead = a && a.closest && a.closest('.headzone .btn'), inApp = a && app.contains(a) && a !== document.body;
    const openStates = !!document.querySelector('.states[open]');
    const route = S.route;
    S.side = PETER[route] ? 'peter' : 'practice';
    S.last[S.side] = route;
    if (route.startsWith('practice-')) S.view = route.replace('practice-', '');
    if (route.startsWith('practice-') && S.k && S.k.isNew) S.k.isNew = false;
    const view = (PRACTICE[route] || PETER[route] || viewP1)();
    if (!view) return;
    app.innerHTML = protoBar() + `<main id="main">${view}</main>`;
    if (openStates) { const d = document.querySelector('.states'); if (d) d.open = true; }
    document.title = `${TITLES[route] || ''} · ${W.title}`;
    // Keep keyboard focus on the same control after a re-render: by id, else by its action, else the menu button.
    let el = fid ? document.getElementById(fid) : null;
    if (!el && fact) el = app.querySelector(`[data-act="${fact[0]}"]${fact[1] != null ? `[data-arg="${CSS.escape(fact[1])}"]` : ''}`);
    if (!el && fsum) el = app.querySelector('.states > summary');
    if (!el && fhead) el = app.querySelector('.headzone .btn');
    if (!el && inApp) el = document.getElementById('main-h');
    if (S.focusHeading) { S.focusHeading = false; el = document.getElementById('main-h'); }
    if (el) { restoring = true; el.focus({ preventScroll: true }); restoring = false; if (sel && el.id === fid && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text input */ } } }
    after(route);
    save();
  }
  const TITLES = { p1: 'Add three months of referrals', p1b: 'Check what we read', p2: 'Building your free report', 'p2-hand': 'Your files are being checked by hand', report: 'Your referral report', decision: 'Work out what this drop may be worth', received: 'Request received', 'not-now': 'Your first pick is yours to keep', home: 'Needs action', 'hand-check': 'Hand check', 'practice-request': 'Request and report', 'practice-prep': 'Prep', 'practice-record': 'Conversation record', 'practice-summary': 'Summary email' };
  function after(route) {
    if (route === 'report') sizeStage();
    clearTimeout(buildTimer);
    if (route === 'p2' && !S.hold) buildTimer = setTimeout(() => { if (S.route === 'p2') go('report'); }, 1600);
  }
  function sizeStage() {
    const top = document.getElementById('rtop'), bg = document.getElementById('stagebg');
    if (!top || !bg) return;
    top.classList.remove('long');
    const natural = top.offsetHeight;
    // Rule 3 (note Z61uvq): the stage hugs the sheet up to about 1,000 high; past that it stays at about one screen (953)
    // and the sheet runs on down the paper with a 1px rule border, while the count stays in view (sticky).
    if (natural > 1000) { top.classList.add('long'); bg.style.height = '953px'; } else bg.style.height = natural + 'px';
  }
  let rz = null;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.route === 'report') sizeStage(); }, 150); });

  function modeRoute() {
    const h = (location.hash || '').replace(/^#/, '');
    if (h === 'test-practice') { S.mode = 'practice'; location.replace('#p1'); return true; }
    if (h === 'test-team') { S.mode = 'team'; ensureRequest(); location.replace('#home'); return true; }
    if (h === 'facilitator') { S.mode = ''; location.replace('#' + (S.route || 'p1')); return true; }
    return false;
  }
  window.addEventListener('hashchange', () => {
    if (modeRoute()) return;
    let r = routeFromHash(); if (!r) return;
    if (S.mode === 'practice' && PETER[r]) { location.replace('#' + (PRACTICE[S.route] ? S.route : 'p1')); return; }
    if (S.mode === 'team' && PRACTICE[r]) { location.replace('#' + (PETER[S.route] ? S.route : 'home')); return; }
    const changed = r !== S.route;
    S.route = r; if (changed) { S.note = ''; if (S.flash && !S.keepFlash) S.flash = ''; S.keepFlash = false; }
    if (changed) S.focusHeading = true;
    render(); if (changed) window.scrollTo(0, 0);
  });

  /* ---------- Binding ---------- */
  function setPath(path, value) {
    const parts = path.split('.'); let o = S;
    for (let i = 0; i < parts.length - 1; i++) { const p = parts[i]; if (o[p] == null) o[p] = /^\d+$/.test(parts[i + 1]) ? [] : {}; o = o[p]; }
    o[parts[parts.length - 1]] = value;
  }
  app.addEventListener('input', (e) => {
    const el = e.target; const b = el.getAttribute && el.getAttribute('data-bind'); if (!b) return;
    setPath(b, el.value);
    if (el.dataset.edited && S.k && S.k.rec) S.k.rec.workedEdited = true;
    if (b.startsWith('d1.') && S.d1.errs[b.split('.')[1]]) { /* keep error until submit, nothing cleared */ }
    if (el.dataset.live || el.tagName === 'SELECT') schedule(); else save();
  });
  app.addEventListener('change', (e) => {
    const el = e.target; const b = el.getAttribute && el.getAttribute('data-bind'); if (!b) return;
    setPath(b, el.value);
    if (b === 'k.rec.corrPick' && el.value) { S.k.rec.corr.push({ key: el.value, type: '', note: '' }); S.k.rec.corrPick = ''; }
    if (b === 'pstatus' || b.startsWith('hand.') || b.startsWith('p1b.') || b === 'k.rec.corrPick' || b === 'k.rec.givenBy') schedule(); else save();
  });
  app.addEventListener('focusout', (e) => {
    const el = e.target; if (!el.dataset || el.dataset.blur !== 'typed-blur') return;
    // Blank month cells on a named row become a visible, editable zero. Typed people grow by one empty field.
    let ch = false;
    S.typedRows.forEach((r) => { if (r.name.trim()) r.m.forEach((v, j) => { if (String(v).trim() === '') { r.m[j] = '0'; ch = true; } }); r.people = r.people.filter((p, i, a) => p.trim() || i === a.length); });
    S.typedKept = false;
    const next = e.relatedTarget;
    if (ch || /^t-p-/.test(el.id)) { render(); if (next && next.id) { const n = document.getElementById(next.id); if (n) n.focus(); } }
    else save();
  });
  app.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!restoring && el.classList && el.classList.contains('cell') && el.classList.contains('n')) setTimeout(() => { if (document.activeElement === el) el.select(); }, 0);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = document.querySelector('.states[open]'); if (!d) return;
    d.open = false; const sm = d.querySelector('summary'); if (sm) sm.focus();
  });
  app.addEventListener('keydown', (e) => {
    const el = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && el.getAttribute && el.getAttribute('role') === 'link' && el.dataset.act) { e.preventDefault(); el.click(); }
  });
  app.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target.getAttribute('data-form'); if (FORM[f]) FORM[f](e.target);
  });
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
    if (el.tagName === 'A' && el.getAttribute('href') && el.dataset.act !== 'jump') return;
    const act = el.dataset.act; if (!ACT[act]) return;
    e.preventDefault(); e.stopPropagation();
    if (el.getAttribute('aria-disabled') === 'true') return;
    ACT[act](el.dataset.arg, el);
  });

  /* ---------- Actions ---------- */
  function openDefault() { const o = {}; if (S.ds && compute(S.ds).quiet.some((c) => c.name === D.openOnReport)) o[D.openOnReport] = true; return o; }
  function ensureReport(kind) {
    if (!S.ds || (kind && S.ds.kind !== kind)) { S.ds = buildDataset(kind || 'clean'); S.picks = defaultPicks(compute(S.ds)); S.open = {}; S.popen = {}; S.grp = {}; }
    if (!S.picks) S.picks = defaultPicks(compute(S.ds));
  }
  function ensureRequest() {
    ensureReport();
    if (!S.request) {
      const s = { name: D.practice.manager, practice: D.practice.name, contact: D.practice.contact, someone: false, otherName: '', otherContact: '', best: D.practice.bestTime };
      Object.assign(S.d1, s, { errs: {}, notSent: false, sending: false });
      S.request = { fields: clone(s), ds: clone(S.ds), picks: clone(S.picks) };
      S.clockMs = Math.max(now(), parseDT(K.received)); S.k = newK();
    }
  }
  function sendRequest() {
    const prev = S.request;
    const fields = { name: S.d1.name.trim(), practice: S.d1.practice.trim(), contact: S.d1.contact.trim(), someone: S.d1.someone, otherName: S.d1.otherName.trim(), otherContact: S.d1.otherContact.trim(), best: S.d1.best.trim() };
    if (prev) {
      const items = [];
      const lab = { name: 'Asked by', practice: 'Practice name', contact: 'Contact', best: 'Best time', otherName: 'Takes the call', otherContact: 'Their contact' };
      Object.keys(lab).forEach((kk) => { if ((prev.fields[kk] || '') !== (fields[kk] || '')) items.push({ field: lab[kk], old: prev.fields[kk] || 'Not given', now: fields[kk] || 'Not given' }); });
      if (JSON.stringify(prev.picks) !== JSON.stringify(S.picks)) { const r = compute(S.ds); items.push({ field: 'First pick', old: `${pickSummary(r, prev.picks).n} clinics`, now: `${pickSummary(r, S.picks).n} clinics` }); }
      S.request = { fields, ds: clone(S.ds), picks: clone(S.picks) };
      S.updated = true;
      if (items.length && S.k) { const ct = stamp(null); S.k.changed = { at: ct, items, ack: false }; S.k.history.push([ct, 'Practice', 'Changed: ' + items.map((i) => i.field.toLowerCase()).join(', ')]); }
    } else {
      S.request = { fields, ds: clone(S.ds), picks: clone(S.picks) };
      S.clockMs = Math.max(now(), parseDT(K.received)); S.k = newK(); S.updated = false;
    }
    S.notNow = null;
  }
  function kLog(what, who) { const t = stamp(what[0]); S.k.history.push([t, who || S.signedIn, what[1]]); return t; }
  function resetPractice() {
    const f = fresh();
    ['pcase', 'files', 'problem', 'shortOK', 'handOpen', 'handEmail', 'handErr', 'typedOpen', 'typedRows', 'typedPeople', 'typedKept', 'typedErr', 'p1b'].forEach((k) => { S[k] = f[k]; });
  }

  const ACT = {
    side(arg) { S.side = arg; if (arg === 'peter') { /* hint shows until a click on that side */ } else S.hintSeen = S.hintSeen || S.last.peter !== 'home'; go(S.last[arg] || (arg === 'peter' ? 'home' : 'p1')); },
    reset() { S.confirmReset = true; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="reset-go"]'); if (el) el.focus(); }, 0); },
    'reset-cancel'() { S.confirmReset = false; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="reset"]'); if (el) el.focus(); }, 0); },
    skip() { const h = document.getElementById('main-h'); if (h) h.focus(); },
    'reset-go'() { const keep = { hintSeen: S.hintSeen, mode: S.mode }; S = fresh(); S.hintSeen = keep.hintSeen; S.mode = keep.mode;
      if (S.mode === 'team') { ensureRequest(); S.flash = W.resetDone; S.keepFlash = true; go('home'); window.scrollTo(0, 0); schedule(); return; } S.flash = W.resetDone; S.keepFlash = true; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } go('p1'); window.scrollTo(0, 0); schedule(); },
    signin(arg) { S.signedIn = arg; schedule(); },
    'k-restore'() { if (!S.kBackup) return; S.k = S.kBackup.k; S.signedIn = S.kBackup.signedIn; if (S.kBackup.request) { S.request = S.kBackup.request; S.ds = S.kBackup.ds; S.picks = S.kBackup.picks; S.d1 = S.kBackup.d1; } S.kBackup = null; const d = document.querySelector('.states'); if (d) d.open = false; go('home'); },
    failnext() { S.failNext = !S.failNext; schedule(); },
    note(arg) { S.note = S.note === arg ? '' : arg; schedule(); },
    go(arg) { go(arg); },
    preset(arg) { PRESET[arg](); const d = document.querySelector('.states'); if (d) d.open = false; window.scrollTo(0, 0); },
    // P1
    case(arg) {
      resetPractice(); S.pcase = arg;
      if (arg === 'typed') { S.typedOpen = true; ACT['typed-fill'](true); }
      else { S.files = CASE_FILES[arg].slice(); S.problem = arg === 'patient' || arg === 'unreadable' ? arg : null; }
      schedule();
    },
    'use-sample'() { if (!S.files.length) S.files = CASE_FILES[S.pcase === 'typed' ? 'clean' : S.pcase].slice(); else { const want = CASE_FILES[S.pcase === 'nobody' ? 'nobody' : 'clean']; want.forEach((id) => { if (!S.files.includes(id)) S.files.push(id); }); S.files.sort((a, b) => want.indexOf(a) - want.indexOf(b)); S.problem = null; } if (S.pcase === 'typed') S.pcase = 'clean'; schedule(); },
    'remove-file'(arg) { S.files = S.files.filter((f) => f !== arg); S.shortOK = false; if (!S.files.length) S.problem = null; schedule(); },
    'add-missing'() { if (!S.files.includes('g10')) S.files.push('g10'); S.problem = null; S.pcase = S.pcase === 'nobody' ? 'nobody' : 'clean'; schedule(); },
    'short-ok'() { S.shortOK = true; schedule(); },
    'choose-other'() { ACT['add-missing'](); },
    'open-typed'() { S.typedOpen = true; schedule(); setTimeout(() => { const el = document.getElementById('t-n-0'); if (el) el.focus(); }, 0); },
    'open-hand'() { S.handOpen = true; schedule(); setTimeout(() => { const el = document.getElementById('hand-email'); if (el) el.focus(); }, 0); },
    'toggle-typed'() { S.typedOpen = !S.typedOpen; schedule(); },
    'typed-fill'(silent) { S.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() })).concat(emptyRows(10 - D.typed.length)); S.typedPeople = 0; if (silent !== true) schedule(); },
    'typed-add'() { S.typedRows.push({ name: '', m: ['', '', ''], people: [] }); schedule(); },
    'typed-people'(arg) { S.typedPeople = +arg; schedule(); setTimeout(() => { const el = document.getElementById(`t-p-${arg}-0`); if (el) el.focus(); }, 0); },
    'typed-clear'() { S.typedRows = emptyRows(10); S.typedKept = false; schedule(); },
    build() {
      if (!canBuild()) return;
      if (S.files.length) { const kind = S.pcase === 'nobody' ? 'nobody' : S.files.includes('g10') ? 'clean' : 'missing'; S.ds = buildDataset(kind); }
      else S.ds = buildDataset('typed');
      S.picks = defaultPicks(compute(S.ds)); S.open = openDefault(); S.popen = {}; S.grp = {}; S.copy = { open: false, email: S.copy.email, err: '', sent: '' }; S.hold = false;
      if (S.request) { S.updated = true; }
      go('p2');
    },
    'build-p1b'() { S.files = CASE_FILES.clean.slice(); S.pcase = 'clean'; S.ds = buildDataset('clean'); S.ds.pairs = true; S.picks = defaultPicks(compute(S.ds)); S.open = {}; S.popen = {}; S.grp = {}; S.hold = false; go('p2'); },
    'replace-files'() { go('p1'); },
    'p1b-hand'() { S.pcase = 'unreadable'; S.files = CASE_FILES.unreadable.slice(); S.problem = 'unreadable'; S.handOpen = true; go('p1'); },
    'p1b-noclinic'() { S.p1b.noClinic = !S.p1b.noClinic; schedule(); },
    pair(arg) { const [i, v] = arg.split(':'); S.p1b.pairs[+i] = v === '1'; schedule(); },
    'cancel-build'() { clearTimeout(buildTimer); S.hold = false; go('p1'); },
    'change-hand-email'() { S.handEdit = !S.handEdit; S.handEmail = S.handSent || ''; schedule(); },
    'hand-to-typed'() { S.typedOpen = true; go('p1'); },
    'open-hand-report'() { S.ds = buildDataset('clean'); S.ds.hand = true; S.picks = defaultPicks(compute(S.ds)); go('report'); },
    // Report
    ropen(arg) { S.open[arg] = !S.open[arg]; schedule(); },
    kopen(arg) { S.kopen = S.kopen || {}; S.kopen[arg] = !S.kopen[arg]; schedule(); },
    popen(arg) { S.popen[arg] = !S.popen[arg]; schedule(); },
    grp(arg) { S.grp[arg] = !S.grp[arg]; schedule(); },
    pick(arg) {
      const c = compute(S.ds).byName[arg]; const st = pickState(S.picks, c);
      const on = st !== 'on';
      S.picks[arg] = { on, people: {} }; c.people.forEach((p) => { S.picks[arg].people[p.name] = on; });
      schedule();
    },
    'pick-person'(arg) {
      const [cn, pn] = arg.split('|'); const c = compute(S.ds).byName[cn];
      if (!S.picks[cn]) { S.picks[cn] = { on: false, people: {} }; c.people.forEach((p) => { S.picks[cn].people[p.name] = false; }); }
      const p = S.picks[cn]; const cur = p.on && p.people[pn] !== false;
      if (!p.on) { c.people.forEach((x) => { p.people[x.name] = false; }); p.on = true; }
      p.people[pn] = !cur;
      if (!c.people.some((x) => p.people[x.name])) p.on = false;
      schedule();
    },
    continue() { if (!pickSummary(compute(S.ds), S.picks).n) return; if (S.copy.sent && !S.d1.contact) S.d1.contact = S.copy.sent; go('decision'); },
    'copy-open'() { S.copy.open = true; if (!S.copy.email && S.request) S.copy.email = S.request.fields.contact.includes('@') ? S.request.fields.contact : ''; schedule(); setTimeout(() => { const el = document.getElementById('copy-email'); if (el) el.focus(); }, 0); },
    'copy-again'() { S.copy.sent = ''; S.copy.open = true; schedule(); },
    'replace-open'() { S.replaceOpen = !S.replaceOpen; schedule(); },
    'replace-cancel'() { S.replaceOpen = false; schedule(); },
    'replace-go'() { S.replaceOpen = false; resetPractice(); go('p1'); },
    'update-request'() { go('decision'); },
    // D1
    'd1-someone'() { S.d1.someone = !S.d1.someone; schedule(); },
    'd1-copy'() { go('report'); setTimeout(() => ACT['copy-open'](), 50); },
    'not-now'() { S.notNow = { at: D.today.short }; go('not-now'); },
    'later-tick'() { if (S.later.state === 'saved') return; S.later.tick = !S.later.tick; S.later.state = ''; if (S.later.tick && !S.later.contact) S.later.contact = S.copy.sent || S.d1.contact || ''; schedule(); },
    'later-undo'() { S.later = { tick: false, contact: S.later.contact, state: 'undone', err: '' }; schedule(); },
    // Peter: Home
    pf(arg) { S.pf = arg; schedule(); },
    pclosed() { S.pclosed = !S.pclosed; schedule(); },
    'open-row'(arg) {
      S.hintSeen = true;
      if (arg === 'kellaway') { S.view = 'request'; go('practice-request'); return; }
      if (arg === 'hand' || arg === 'hand2') { S.hand = Object.assign(fresh().hand, { which: arg === 'hand2' ? 'practice' : 'sample', holder: S.claims[arg] || null }); go('hand-check'); return; }
      S.note = S.note === 'row-' + arg ? '' : 'row-' + arg; schedule();
    },
    'claim-row'(arg) { S.hintSeen = true; if (arg === 'kellaway') { ACT['k-claim'](); return; } S.claims[arg] = S.signedIn; schedule(); },
    // W2
    'hand-claim'() { S.hand.holder = S.signedIn; S.claims[S.hand.which === 'practice' ? 'hand2' : 'hand'] = S.signedIn; schedule(); },
    'hand-release'() { const H = S.hand; if (H.releasing) return; H.releasing = true; schedule(); setTimeout(() => { if (S.failNext) { S.failNext = false; H.releasing = false; H.sendFailed = true; } else { H.releasing = false; H.released = true; H.releasedAt = fmtTime(parseDT(stamp(null))); if (H.which === 'practice') S.handReleased = true; } schedule(); }, 900); },
    'hand-cannot'() { S.hand.cannot = !S.hand.cannot; schedule(); },
    'hand-cannot-send'() { S.hand.cannotDone = true; schedule(); },
    'hand-stop'() { S.hand.stop = !S.hand.stop; schedule(); },
    'hand-stop-go'() { S.hand.stopDone = true; schedule(); },
    'hand-pair'(arg) { S.hand.pair = arg === '1'; schedule(); },
    // W3
    'k-claim'() { const k = S.k; if (k.holder) return; k.holder = S.signedIn; kLog([K.times.claim, 'Claimed']); schedule(); },
    'k-panel-log'() { S.k.panel = 'log'; S.k.log = { out: '', ch: 'Phone', note: '' }; if (S.view !== 'request') { go('practice-request'); } else schedule(); },
    'k-panel-book'() { S.k.panel = 'book'; if (S.view !== 'request') go('practice-request'); else schedule(); },
    'k-panel-close'() { S.k.panel = null; schedule(); },
    'k-log-out'(arg) { S.k.log.out = arg; schedule(); },
    'k-log-ch'(arg) { S.k.log.ch = arg; schedule(); },
    'k-log-save'() {
      const k = S.k, o = k.log.out; if (!o) return;
      k.attempts++;
      const t = k.attempts === 1 ? K.times.attempt1 : null; // later attempts follow the clock, so no day is skipped
      kLog([t, `Contact attempt: ${o.toLowerCase()} (${k.log.ch.toLowerCase()})${k.log.note.trim() ? ' · ' + k.log.note.trim() : ''}`]);
      // Clock rule: Reached or Message left meets the promise and clears overdue; No answer does not.
      if (o === 'Reached') { k.met = true; k.nextAttempt = null; if (!k.booked && !k.sum.sent) k.status = 'Contacted'; }
      if (o === 'Message left') { k.met = true; if (!k.sum.sent) { k.status = 'Contact attempted'; k.nextAttempt = fmtDT(nextBiz(now())); } }
      if (o === 'No answer' && !k.sum.sent && k.status === 'Call requested') k.status = 'Contact attempted';
      k.panel = null; schedule();
    },
    'k-book-save'() { const k = S.k; k.booked = Object.assign({}, k.book); k.status = 'Conversation booked'; k.nextAttempt = null; kLog([K.times.book, `Conversation booked: ${k.booked.date}, ${k.booked.time}`]); k.panel = null; schedule(); },
    'k-area'(arg) { const k = S.k; if (k.area === arg) return; k.area = arg; kLog([K.times.area, 'Area set: ' + arg]); schedule(); },
    'k-ack'() { S.k.changed.ack = true; schedule(); },
    'k-view'(arg) { go('practice-' + arg); },
    'k-view-prep'() { go('practice-prep'); },
    'k-view-record'() { go('practice-record'); },
    'k-view-summary'() { go('practice-summary'); },
    'k-start-record'() { const k = S.k; if (!k.rec) { k.rec = newRec(k, kReport()); k.status = 'Conversation held'; kLog([k.booked ? `${k.booked.date}, ${k.booked.time}` : K.times.recordDone, 'Conversation held']); } go('practice-record'); },
    'k-use-count'(arg) { S.k.rec.count = String(arg); if (!S.k.rec.countReason) { const r = kReport(); const rem = removedClinics(S.k.rec, r); S.k.rec.countReason = rem.map((c) => `${c.name} removed (${c.drop}).`).join(' '); } schedule(); },
    'k-notgiven'() { S.k.rec.notGiven = !S.k.rec.notGiven; schedule(); },
    'k-basis'(arg) { S.k.rec.basis = arg; schedule(); },
    'k-override'() { S.k.rec.override = true; S.k.rec.workedEdited = true; schedule(); },
    'k-said'(arg) { S.k.rec.said = arg; schedule(); },
    'k-short'(arg) { const x = S.k.rec, c = kReport().byName[arg]; const on = !(x.short[arg] && x.short[arg].on); x.short[arg] = { on, people: {} }; c.people.forEach((p) => { x.short[arg].people[p.name] = on; }); schedule(); },
    'k-confirmed'(arg) { S.k.rec.confirmed = arg; schedule(); },
    'k-plans'(arg) { const x = S.k.rec; if (arg === 'Neither') x.plans = x.plans.includes('Neither') ? [] : ['Neither']; else { const p = x.plans.filter((v) => v !== 'Neither'); x.plans = p.includes(arg) ? p.filter((v) => v !== arg) : ['RECOVER', 'GROW'].filter((v) => v === arg || p.includes(v)); } schedule(); },
    'k-outcome'(arg) { S.k.rec.outcome = arg; schedule(); },
    'k-rec-draft'() { S.note = 'draft'; schedule(); },
    'k-rec-complete'() {
      const k = S.k; const miss = recMissing(k);
      if (miss.length) { k.recShowErr = true; schedule(); setTimeout(() => { const el = document.getElementById(miss[0][0]); if (el) el.scrollIntoView({ block: 'center' }); }, 0); return; }
      if (!k.rec.workedEdited) k.rec.worked = `${money(toInt(String(k.rec.value).replace(/[$,\s]/g, '')))} × ${toInt(k.rec.count)} referrals`;
      k.recDone = true; k.recShowErr = false; kLog([K.times.recordDone, 'Record completed']);
      if (!k.sum.to) k.sum.to = S.request.fields.contact.includes('@') ? S.request.fields.contact : E.to;
      go('practice-summary');
    },
    'k-rec-edit'() { S.k.recDone = false; schedule(); },
    jump(arg) { const el = document.getElementById(arg); if (el) { el.scrollIntoView({ block: 'center' }); const f = el.parentElement.querySelector('input,select,textarea,button.pill,button.tick'); if (f) f.focus({ preventScroll: true }); } },
    'k-send'() {
      const k = S.k, sm = k.sum; if (sm.sending) return;
      if (!isEmail(sm.to)) { sm.toErr = 'Check this address.'; schedule(); return; }
      sm.toErr = ''; sm.sending = true; schedule();
      setTimeout(() => {
        sm.sending = false;
        if (S.failNext) { S.failNext = false; sm.failed = true; }
        else {
          sm.failed = false; sm.sent = true;
          const st = kLog([K.times.summarySent, 'Summary sent to ' + sm.to]); sm.sentTime = st.split(', ')[1]; sm.sentDate = shortDate(st);
          const x = k.rec; k.status = x.outcome === 'Follow-up due' ? `Follow-up due ${x.outcomeDate.replace(/^\w+ /, '').replace(/ \d{4}$/, '')}` : x.outcome;
        }
        schedule();
      }, 900);
    },
    'k-change-to'() { const el = document.getElementById('e-to'); if (el) { el.focus(); el.select(); } }
  };
  ACT['k-corr-type'] = (arg, el) => { const i = +el.dataset.idx; S.k.rec.corr[i].type = arg; schedule(); };

  const FORM = {
    hand() {
      if (!isEmail(S.handEmail)) { S.handErr = 'Enter an email address, like name@example.com'; schedule(); setTimeout(() => { const el = document.getElementById('hand-email'); if (el) el.focus(); }, 0); return; }
      S.handErr = ''; S.handSent = S.handEmail.trim(); S.handAt = now(); S.handEdit = false; S.handReleased = false; go('p2-hand');
    },
    'hand-change'() { if (!isEmail(S.handEmail)) { S.handErr = 'Enter an email address, like name@example.com'; schedule(); return; } S.handErr = ''; S.handSent = S.handEmail.trim(); S.handEdit = false; schedule(); },
    copy() {
      const v = S.copy.email.trim();
      if (!isEmail(v)) { S.copy.err = 'Enter an email address, like name@example.com'; schedule(); setTimeout(() => { const el = document.getElementById('copy-email'); if (el) el.focus(); }, 0); return; }
      S.copy = { open: false, email: v, err: '', sent: v }; schedule();
    },
    later() {
      const v = S.later.contact.trim();
      if (!v || !(isEmail(v) || isPhone(v))) { S.later.err = 'Enter an email or phone number'; schedule(); setTimeout(() => { const el = document.getElementById('later-contact'); if (el) el.focus(); }, 0); return; }
      S.later = { tick: true, contact: v, state: 'saved', err: '' }; schedule();
    },
    d1() {
      const d = S.d1; if (d.sending) return;
      const e = {};
      if (!d.name.trim()) e.name = 'Enter your name';
      if (!d.practice.trim()) e.practice = 'Enter your practice name';
      if (!d.contact.trim()) e.contact = 'Enter an email or phone number';
      else if (!(isEmail(d.contact) || isPhone(d.contact))) e.contact = 'That does not look like an email or phone number. Check it and try again.';
      d.errs = e;
      if (Object.keys(e).length) { schedule(); setTimeout(() => { const el = document.getElementById('d1-' + Object.keys(e)[0]); if (el) el.focus(); }, 0); return; }
      d.sending = true; schedule();
      setTimeout(() => {
        d.sending = false;
        if (S.failNext) { S.failNext = false; d.notSent = true; d.fails++; schedule(); return; }
        d.notSent = false; d.fails = 0; sendRequest(); go('received');
      }, 900);
    }
  };

  /* ---------- Facilitator presets ---------- */
  const typedSample = () => D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() })).concat(emptyRows(10 - D.typed.length));
  function reportFor(kind) {
    if (kind === 'typed') { S.typedRows = typedSample(); }
    S.ds = buildDataset(kind); S.picks = defaultPicks(compute(S.ds)); S.open = openDefault(); S.popen = {}; S.grp = {}; S.copy = { open: false, email: '', err: '', sent: '' }; S.replaceOpen = false;
  }
  function kTo(stage) {
    // Team-side presets always start from the clean sample request, so the sample record and email agree with the report.
    S.ds = buildDataset('clean'); S.picks = defaultPicks(compute(S.ds)); S.open = openDefault(); S.popen = {}; S.grp = {}; S.request = null; S.updated = false; S.notNow = null;
    ensureRequest();
    S.clockMs = parseDT(K.received); const k = S.k = newK(); const r = kReport();
    S.signedIn = D.peter.signedIn;
    if (stage === 'new') return;
    k.holder = 'Peter'; k.isNew = false; kLog([K.times.claim, 'Claimed'], 'Peter');
    kLog([K.times.attempt1, 'Contact attempt: message left (phone)'], 'Peter'); kLog([K.times.attempt2, 'Contact attempt: reached (phone)'], 'Peter'); k.met = true; k.attempts = 2;
    k.booked = Object.assign({}, K.booking); kLog([K.times.book, `Conversation booked: ${k.booked.date}, ${k.booked.time}`], 'Peter'); k.status = 'Conversation booked';
    k.area = 'No clash'; kLog([K.times.area, 'Area set: No clash'], 'Peter');
    if (stage === 'prep') return;
    k.rec = recSample(k, r); k.status = 'Conversation held';
    if (stage === 'record') { Object.assign(k.rec, { outcome: '', outcomeDate: '', nextStep: '', nextHolder: '', nextDate: '', planNotes: '', questions: '' }); return; }
    k.recDone = true; kLog([K.times.recordDone, 'Record completed'], 'Peter'); k.sum.to = E.to;
    if (stage === 'summary' || stage === 'fail') { if (stage === 'fail') k.sum.failed = true; return; }
    k.sum.sent = true; { const st = kLog([K.times.summarySent, 'Summary sent to ' + E.to], 'Peter'); k.sum.sentTime = st.split(', ')[1]; k.sum.sentDate = shortDate(st); }
    k.status = K.pickedUpLater.status;
    const ct = stamp(K.times.changed); k.history.push([ct, 'Practice', 'Changed: best time']);
    k.changed = { at: ct, items: [{ field: K.changed.field, old: K.changed.old, now: K.changed.now }], ack: false };
    S.signedIn = K.pickedUpLater.signedIn;
  }
  const PRESET = {
    'p1-empty'() { resetPractice(); S.ds = null; go('p1'); },
    'p1-files'() { ACT.case('missing'); go('p1'); },
    'p1-patient'() { ACT.case('patient'); go('p1'); },
    'p1-unreadable'() { ACT.case('unreadable'); S.handOpen = true; go('p1'); },
    'p1-typed'() { resetPractice(); S.pcase = 'typed'; S.typedOpen = true; S.typedRows = typedSample(); S.typedPeople = 0; S.typedKept = true; go('p1'); },
    p1b() { go('p1b'); },
    p2() { S.hold = true; go('p2'); },
    'p2-hand'() { S.handSent = D.practice.contact; S.handEmail = D.practice.contact; S.handReleased = false; go('p2-hand'); },
    r1() { reportFor('clean'); S.popen = { 'Bellbird Optical': true }; S.picks['Bellbird Optical'].people['Ruby Sato'] = false; go('report'); },
    'r1-long'() { reportFor('clean'); compute(S.ds).quiet.forEach((c) => { S.open[c.name] = true; }); go('report'); },
    'r1-nobody'() { reportFor('nobody'); go('report'); },
    'r1-typed'() { reportFor('typed'); go('report'); },
    'r1-missing'() { reportFor('missing'); go('report'); },
    d1() { ensureReport(); S.d1 = fresh().d1; go('decision'); },
    'd1-notsent'() { ensureReport(); Object.assign(S.d1, { name: D.practice.manager, practice: D.practice.name, contact: D.practice.contact, best: D.practice.bestTime, notSent: true, fails: 1, errs: {}, sending: false }); go('decision'); },
    d2() { ensureRequest(); S.updated = false; go('received'); },
    n1() { ensureReport(); S.notNow = { at: D.today.short }; S.later = fresh().later; go('not-now'); },
    w1() { ensureRequest(); S.pEmpty = false; S.signedIn = D.peter.signedIn; if (S.k) S.k.isNew = true; go('home'); },
    'w1-empty'() { S.pEmpty = true; go('home'); },
    w2() { S.handSent = S.handSent || D.practice.contact; S.hand = Object.assign(fresh().hand, { which: 'practice' }); S.pEmpty = false; go('hand-check'); },
    w3() { kTo('new'); S.pEmpty = false; S.view = 'request'; go('practice-request'); },
    'w3-later'() { if (S.k && !S.kBackup && !S.k.laterPreset) S.kBackup = { k: clone(S.k), signedIn: S.signedIn, request: clone(S.request), ds: clone(S.ds), picks: clone(S.picks), d1: clone(S.d1) }; kTo('later'); S.k.laterPreset = true; S.pEmpty = false; S.view = 'request'; go('practice-request'); },
    w4() { kTo('prep'); S.pEmpty = false; go('practice-prep'); },
    w5() { kTo('record'); S.pEmpty = false; go('practice-record'); },
    w6() { kTo('summary'); S.pEmpty = false; go('practice-summary'); },
    'w6-fail'() { kTo('fail'); S.pEmpty = false; go('practice-summary'); }
  };

  // Facilitator hint dismissal: any click on the Referral Health side after the first view hides the one-time hint.
  app.addEventListener('click', () => { if (S.side === 'peter' && !S.hintSeen) { S.hintSeen = true; save(); } }, true);

  /* ---------- Start ---------- */
  if (modeRoute()) { /* the hash change that follows renders */ }
  const initial = routeFromHash();
  if (initial) S.route = initial; else if (!location.hash) S.route = S.route || 'p1';
  if (S.typedRows.some((r) => r.name.trim()) && S.route === 'p1') S.typedKept = true;
  S.hold = false;
  render();
})();
