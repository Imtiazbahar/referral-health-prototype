/* Referral Health prototype, revision 4 (blue v2 frames). Vanilla JS, no library. All data comes from data.js (RH_DATA, RH_RULES). */
(() => {
  'use strict';
  const D = window.RH_DATA, R = window.RH_RULES, W = D.words, MN = D.months.names;
  const K = D.peter.kellaway, E = K.email;
  const app = document.getElementById('app');
  document.documentElement.lang = 'en-AU';
  const KEY = 'rh-prototype-state-v3';
  const HOME = 'home/';
  let S, P, T;
  function sync() { P = S.P; T = S.T; }

  /* ---------- Icons (lucide, 24 grid, stroke 2) ---------- */
  const IC = {
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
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
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[n] || ''}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chg = (m) => { const d = m[2] - m[0]; return d < 0 ? '−' + (-d) : d > 0 ? '+' + d : '0'; };
  const money = (n) => '$' + Number(n).toLocaleString('en-AU', { maximumFractionDigits: 0 });
  const EST_DEFAULT = 200, EST_MAX = 99999;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  const isPhone = (v) => /^[+()\d\s-]{8,}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 8;
  const toInt = (v) => (String(v).trim() === '' ? 0 : parseInt(v, 10));
  const okCell = (v) => String(v).trim() === '' || /^\d+$/.test(String(v).trim());
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const emptyRows = (n) => Array.from({ length: n }, () => ({ name: '', m: ['', '', ''], people: [] }));

  /* ---------- State (two sides, each resettable on its own) ---------- */
  function freshPractice(pcase) {
    return {
      pcase: pcase || 'clean', method: pcase === 'typed' ? 'typed' : 'upload', files: [], problem: null, without: null, shortOK: false, handOpen: false, handEmail: '', handErr: '', handSent: null, handEdit: false, handReleased: false,
      typedRows: emptyRows(10), typedPeople: -1, typedKept: false,
      p1b: { cols: ['B', 'A', 'C', 'D'], noClinic: false, pairs: [true] },
      ds: null, picks: null, open: {}, popen: {}, grp: {}, cOpen: false, cFilter: '', copy: { open: false, email: '', err: '', sent: '' },
      d1: { name: '', practice: '', contact: '', someone: false, otherName: '', otherContact: '', best: '', errs: {}, sending: false, notSent: false, fails: 0 },
      request: null, ending: null, cancelledLine: false, updateLine: '', change: null, confirmCancel: false, fromNobody: false, replaceOpen: false,
      who: '', pickReturn: null, d1From: null,
      value: EST_DEFAULT, valueText: null, valueErr: ''
    };
  }
  function freshTeam() {
    const T = { signedIn: D.peter.signedIn, pf: 'Everyone', pstatus: 'All statuses', pclosed: false, psearch: '', empty: false, homeLine: '', rowConfirm: null, pr: {}, hand: freshHand() };
    D.peter.practices.forEach((p) => { T.pr[p.id] = seedPractice(p); });
    return T;
  }
  function freshHand() { return { holder: null, settled: {}, monthPick: '', released: null, cannotOpen: false, reason: '', cannot: null, stopOpen: false, stopped: null, confirm: null, sendFailed: false }; }
  function fresh(mode) {
    return { mode: mode || '', route: 'p1', last: { practice: 'p1', peter: 'home' }, failNext: false, hold: false, flash: '', confirmReset: false,
      P: freshPractice(), T: freshTeam(), clockMs: null };
  }
  function load() { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* works without storage */ } }
  // Two tabs (practice and team) share one record: adopt the other tab's data, keep this tab's own route.
  const shared = (o) => JSON.stringify([o.P, o.T, o.clockMs]);
  function adoptLatest() { const o = load(); if (!o || !o.P || !o.T || shared(o) === shared(S)) return false; S.P = o.P; S.T = o.T; S.clockMs = o.clockMs; sync(); return true; }
  window.addEventListener('storage', (e) => { if (e.key === KEY && adoptLatest()) schedule(); });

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
    if (kind === 'typed') cl = typedClinics(P.typedRows);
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
  // A partly picked clinic: "2 of 3 people", from the live picks.
  const someOf = (picks, c) => `${c.people.filter((x) => picks[c.name] && picks[c.name].people[x.name] !== false).length} of ${plural(c.people.length, 'person', 'people')}`;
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
    const save0 = P; P = { typedRows: [] }; P.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() }));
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
    P = save0;
    window.RH_SAMPLE_CHECK = out;
    if (out.length) console.warn('[RH prototype] Sample data differs from computation:\n' + out.join('\n'));
    else console.info('[RH prototype] Sample check: every figure in the data file matches the computation.');
  })();

  /* ---------- Small render helpers (visual system: reset-proof, decision 24) ---------- */
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(' ');
  // One primary per screen: the blue pill on paper, the white pill on the band (onInk). Outline is the named who-screen secondary. Anything else secondary is a quiet link.
  function btn(kind, label, act, o = {}) {
    // The forward action is the homepage split button: a label part and a decorative sky arrow part. { plain: true } keeps the plain pill.
    const split = kind === 'primary' && !o.plain;
    const cls = kind === 'primary' ? `btn ${o.onInk ? 'btn-on-ink' : 'btn-primary'}${split ? ' btn-split' : ''}${o.busy ? ' busy' : ''}` : kind === 'outline' ? 'btn btn-outline' : 'link';
    const inner = split ? `<span class="btn-label">${esc(label)}</span><span class="btn-arrow" aria-hidden="true"></span>` : esc(label);
    return `<button ${attrs({ type: o.type || 'button', class: cls, 'data-act': act, 'data-arg': o.arg, id: o.id, 'aria-disabled': o.disabled ? 'true' : undefined, 'aria-describedby': o.describedby })}>${inner}</button>`;
  }
  const link = (label, act, arg, extra = '') => `<button type="button" class="link${extra ? ' ' + extra : ''}" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}>${esc(label)}</button>`;
  const footer = (extra) => `<div class="footer"><p>Referral numbers only. Practice-owned. No patient records.</p>${extra || ''}</div>`;
  function field(o) {
    const err = o.err ? `<p class="err" id="${o.id}-err">${esc(o.err)}</p>` : '';
    const help = o.help ? `<p class="help" id="${o.id}-help">${esc(o.help)}</p>` : '';
    const desc = [o.err ? o.id + '-err' : '', o.help ? o.id + '-help' : ''].filter(Boolean).join(' ') || undefined;
    const input = o.textarea
      ? `<textarea ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), 'data-bind': o.bind, 'data-live': o.live, 'aria-describedby': desc, 'aria-invalid': o.err ? 'true' : undefined, disabled: o.disabled, rows: 3 })}>${esc(o.value)}</textarea>`
      : `<input ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), type: o.type || 'text', value: o.value, 'data-bind': o.bind, 'data-live': o.live, placeholder: o.placeholder, autocomplete: o.autocomplete || 'off', 'aria-describedby': desc, 'aria-invalid': o.err ? 'true' : undefined, disabled: o.disabled, inputmode: o.inputmode })}>`;
    return `<div class="field"${o.style ? ` style="${o.style}"` : ''}><label for="${o.id}">${esc(o.label)}</label>${input}${err}${help}</div>`;
  }
  function select(o) {
    return `<div class="field"${o.style ? ` style="${o.style}"` : ''}><label for="${o.id}">${esc(o.label)}</label><select ${attrs({ id: o.id, class: 'input' + (o.err ? ' bad' : ''), 'data-bind': o.bind, 'data-live': o.live === false ? undefined : '1', 'aria-invalid': o.err ? 'true' : undefined, 'aria-describedby': o.err ? o.id + '-err' : undefined })}>${o.prompt ? `<option value="">${esc(o.prompt)}</option>` : ''}${o.options.map((v) => { const [val, lab] = Array.isArray(v) ? v : [v, v]; return `<option value="${esc(val)}"${val === o.value ? ' selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>${o.err ? `<p class="err" id="${o.id}-err">${esc(o.err)}</p>` : ''}</div>`;
  }
  const tick = (state, act, arg, label) => `<button type="button" class="tick ${state}" role="checkbox" aria-checked="${state === 'on' ? 'true' : state === 'some' ? 'mixed' : 'false'}" aria-label="${esc(label)}" data-act="${act}" data-arg="${esc(arg)}"><span class="box">${state === 'on' ? ic('check') : state === 'some' ? ic('minus') : ''}</span></button>`;
  // A choice from a short set: a radio (a square for several) with its words beside it. No chips.
  const pill = (label, on, act, arg, extra = '', role = 'radio') => `<button type="button" class="opt" role="${role}" aria-checked="${on ? 'true' : 'false'}" data-act="${act}" data-arg="${esc(arg)}" ${extra}><span class="dot${role === 'checkbox' ? ' sq' : ''}" aria-hidden="true">${role === 'checkbox' && on ? ic('check') : ''}</span>${esc(label)}</button>`;
  // A notice in the body: plain words, no box. Problems are announced.
  const banner = (o) => `<div class="alert${o.amber ? ' amber' : ''}"${o.problem ? ' role="alert"' : ''}><p class="a1">${esc(o.text)}</p>${o.second ? `<p class="muted">${esc(o.second)}</p>` : ''}${o.actions ? `<p class="acts">${o.actions}</p>` : ''}${o.quiet ? `<p class="small">${o.quiet}</p>` : ''}</div>`;
  const chev = () => ic('chevron-right').replace('class="i"', 'class="i chev"');
  // A folded item between hairlines (proof: "Clinic by month", "Request", "History").
  const foldItem = (label, act, arg, open, inner) => `<li><button type="button" class="fold-btn" data-act="${act}"${arg != null ? ` data-arg="${esc(arg)}"` : ''} aria-expanded="${open ? 'true' : 'false'}"><span>${esc(label)}</span>${ic(open ? 'chevron-up' : 'chevron-down')}</button>${open ? `<div class="fold-body">${inner()}</div>` : ''}</li>`;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STEP = 10 * 60000;
  function parseDT(t) { const m = /^(\w{3}) (\d{1,2}) (\w{3}), (\d{1,2}):(\d{2}) (am|pm)$/.exec(t); if (!m) return null; let h = +m[4] % 12; if (m[6] === 'pm') h += 12; return new Date(2026, MONS.indexOf(m[3]), +m[2], h, +m[5]).getTime(); }
  const fmtTime = (ms) => { const d = new Date(ms); const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const fmtDay = (ms) => { const d = new Date(ms); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONS[d.getMonth()]}`; };
  const fmtDT = (ms) => `${fmtDay(ms)}, ${fmtTime(ms)}`;
  const sameDay = (a, b) => fmtDay(a) === fmtDay(b);
  function nextBiz(ms) { const d = new Date(ms); do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0 || d.getDay() === 6); return d.getTime(); }
  function now() { return S.clockMs || parseDT(D.peter.clock); }
  function stamp(scripted) { const t = scripted ? parseDT(scripted) : null; const n = now(); const ms = t && t > n && sameDay(t, n) ? t : n + STEP; S.clockMs = ms; return fmtDT(ms); }
  function clockText() { const n = now(); return `${fmtDay(n).replace(/ (\w{3})$/, ' $1 2026')}, ${fmtTime(n)}`; }
  function dueFrom(ms, prefix) {
    const n = now();
    if (n > ms) { const mins = Math.round((n - ms) / 60000), d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60; return { kind: 'over', text: `Overdue by ${d ? d + ' d ' : ''}${h} h ${m} min` }; }
    return { kind: 'due', text: sameDay(ms, n) ? `${prefix || 'Due'} ${fmtTime(ms)} today` : `${prefix || 'Due'} ${fmtDay(ms)}, ${fmtTime(ms)}` };
  }
  function rep() { return P.ds ? compute(P.ds) : null; }
  function clinicRow(c, ctx) {
    const open = !!ctx.open[c.name], hasPeople = c.people.length > 0, MS = D.months.short;
    const star = c.star ? `<span class="star" title="May be missing from the ${MN[2]} files" aria-label="May be missing from the ${MN[2]} files">*</span>` : '';
    const months = (m) => `<p class="mob">${MS[0]} ${m[0]} · ${MS[1]} ${m[1]} · ${MS[2]} ${m[2]}</p>`;
    const drop = c.m[0] - c.m[2];
    const row = `<div class="q-row${open && hasPeople ? ' open' : ''}"><div class="who"><p>${esc(c.name)}${star}</p>${hasPeople ? `<p class="ppl">${plural(c.people.length, 'person', 'people')}</p>` : ''}${months(c.m)}${hasPeople ? `<p class="sp">${link(open ? 'Hide people' : 'Show people', ctx.openAct, c.name)}</p>` : ''}</div><p class="n">${c.m[0]}</p><p class="n">${c.m[1]}</p><p class="n">${c.m[2]}</p><p class="n chg">${drop > 0 ? `${drop} fewer` : chg(c.m)}</p></div>`;
    if (!open || !hasPeople) return row;
    const ppl = c.people.slice().sort((a, b) => (a.m && b.m ? (b.m[0] - b.m[2]) - (a.m[0] - a.m[2]) : 0));
    return row + ppl.map((p, i) => `<div class="q-row q-person${i === ppl.length - 1 ? ' last' : ''}"><div class="who"><p>${esc(p.name)}</p>${p.m ? months(p.m) : ''}</div>${p.m ? p.m.map((v) => `<p class="n">${v}</p>`).join('') : '<p></p><p></p><p></p>'}<p></p></div>`).join('');
  }
  function reportTable(r, ctx) {
    const groups = [[`Sent none in ${MN[2]}`, r.sentNone], ['Sending fewer', r.fewer]].filter(([, l]) => l.length);
    return `<div class="q-table"><div class="q-row q-head"><p>Clinic</p><p class="n">${MN[0]}</p><p class="n">${MN[1]}</p><p class="n">${MN[2]}</p><p class="n">Change</p></div>${groups.map(([h, l]) => `<p class="q-group">${esc(h)}</p>${l.map((c) => clinicRow(c, ctx)).join('')}`).join('')}</div>`;
  }
  // Lost earnings estimate (decision 26): count × one figure per referral, $200 unless the practice gives its own.
  const estValue = () => (P.value > 0 ? P.value : EST_DEFAULT);
  const fmtValue = (n) => Number(n).toLocaleString('en-AU', { maximumFractionDigits: 0 });
  function parseValue(v) {
    const s = String(v == null ? '' : v).replace(/\s+/g, '').replace(/^\$/, '').replace(/,/g, '').replace(/\.00$/, '');
    if (s === '') return { err: 'empty' };
    if (/^\d*\.\d+$/.test(s)) return { err: 'cents' };
    if (!/^\d+$/.test(s)) return { err: 'number' };
    const n = parseInt(s, 10);
    if (n < 1) return { err: 'zero' };
    if (n > EST_MAX) return { err: 'max' };
    return { n };
  }
  const EST_ERR = { empty: 'Enter an amount in dollars, like 350.', zero: 'Enter an amount above $0.', number: 'Enter a number of dollars, like 350.', cents: 'Enter whole dollars only, like 350.', max: `Enter an amount up to ${money(EST_MAX)}.` };
  // The field shows what she typed until she leaves it; otherwise the stored figure.
  const estText = () => (P.valueText != null ? P.valueText : fmtValue(estValue()));
  const estValid = () => !parseValue(estText()).err;
  const estShown = () => { const r = rep(); return r && estValid() ? r.count * estValue() : null; };
  const estShowReset = () => parseValue(estText()).n !== EST_DEFAULT;
  const estReset = () => link(`Back to ${money(EST_DEFAULT)}`, 'est-reset');
  const estFig = (r) => (estValid() ? `<span class="num">${money(r.count * estValue())}</span>` : '<span class="num est-none" aria-hidden="true">$–</span>');
  const estLine = (r) => (estValid()
    ? `What ${r.count} ${r.count === 1 ? 'fewer referral' : 'fewer referrals'} in one month may be worth to your practice, using ${estValue() === EST_DEFAULT ? 'Referral Health’s average' : 'your own figure'}.`
    : P.valueErr ? '' : 'Type whole dollars to see the estimate.');
  function estimate(r) {
    if (!r.quiet.length) return '';
    const valid = estValid(), err = P.valueErr;
    const add = r.ds.kind === 'missing' ? ` The ${MN[2]} caution above applies here too.` : r.ds.source === 'typed' ? ` It covers only the ${r.clinics.length} clinics you typed in.` : '';
    const input = `<input ${attrs({ id: 'est-value', type: 'text', inputmode: 'numeric', autocomplete: 'off', value: estText(), 'aria-label': 'Dollars a referral', 'aria-describedby': err ? 'est-err' : 'est-src', 'aria-invalid': err ? 'true' : undefined })}>`;
    return `<div class="est" id="est"><div class="est-fig"><span id="est-fig">${estFig(r)}</span><span class="est-at">at <label class="est-val"><span class="cur" aria-hidden="true">$</span>${input}</label> a referral</span><span id="est-rs">${estShowReset() ? estReset() : ''}</span></div>`
      + `${err ? `<p class="err est-err" id="est-err">${esc(err)}</p>` : ''}<p class="est-line" id="est-src">${esc(estLine(r))}</p><p class="est-note" id="est-note"${valid ? '' : ' hidden'}>An estimate, not a promise.${esc(add)}</p></div>`;
  }
  // Only the estimate unit changes, so the field keeps its focus and caret. Nodes are kept, not rebuilt, so a press on "Back to $200" survives the blur before it.
  function estPatch() {
    const r = rep(), fig = document.getElementById('est-fig'), input = document.getElementById('est-value'); if (!r || !fig || !input) return;
    const valid = estValid(), err = P.valueErr;
    fig.innerHTML = estFig(r);
    document.getElementById('est-src').textContent = estLine(r);
    document.getElementById('est-note').hidden = !valid;
    const slot = document.getElementById('est-rs'), rs = slot.querySelector('[data-act="est-reset"]');
    if (estShowReset() && !rs) slot.innerHTML = estReset(); else if (!estShowReset() && rs) rs.remove();
    let msg = document.getElementById('est-err');
    if (err && !msg) { input.closest('.est-fig').insertAdjacentHTML('afterend', '<p class="err est-err" id="est-err"></p>'); msg = document.getElementById('est-err'); }
    if (msg) { if (err) msg.textContent = err; else msg.remove(); }
    if (err) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby', err ? 'est-err' : 'est-src');
  }
  // One polite live region, outside the re-rendered app, so announcements survive a render.
  const live = document.createElement('p'); live.className = 'sr'; live.id = 'est-live'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);
  function say(text) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 50); }
  let estSaid = null, estTimer = null;
  function estSay() {
    clearTimeout(estTimer);
    const y = estShown(); if (y == null || y === estSaid) return;
    estSaid = y; say(`Estimate updated: ${money(y)} for one month, at ${money(estValue())} a referral.`);
  }
  // The finding (proof, report screen): one figure, its sentence, and the two months as bars.
  function finding(r, caution, extra) {
    const typed = r.ds.source === 'typed';
    if (!r.quiet.length) {
      const amx = Math.max(1, r.all[0], r.all[2]);
      return `<div class="finding"><div><h2 class="h2">No drop to count.</h2><p class="sentence">No clinic sent clearly fewer referrals in ${MN[2]} than in ${MN[0]}.</p>${extra || ''}</div>
        <div class="bars" aria-label="All referrals to your practice">${[0, 2].map((i) => `<div class="bar-row"><div class="lab"><span>${MN[i]}</span><span>${r.all[i]} referrals</span></div><div class="bar-fill${i ? ' now' : ''}" style="width:${(100 * r.all[i]) / amx}%"></div></div>`).join('')}<p class="note">All referrals to your practice: ${r.all[0]} in ${MN[0]}, ${r.all[2]} in ${MN[2]}.</p></div></div>`;
    }
    const sentence = typed ? `in ${MN[2]} than in ${MN[0]}, from ${r.quiet.length} of the ${r.clinics.length} clinics you entered.` : `in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length} clinics that have gone quiet.`;
    const mx = Math.max(1, r.bars[0], r.bars[1]);
    const notes = ['A count from two past months. It does not say what next month will be.', typed ? '' : `All referrals to your practice: ${r.all[0]} in ${MN[0]}, ${r.all[2]} in ${MN[2]}.`, r.ds.kind === 'missing' ? `This may be overstated, because ${MN[2]} looks like it is missing a file.` : ''].filter(Boolean);
    return `<div class="finding"><div><div class="fig"><span class="figure">${r.count}</span><span class="h2">${r.count === 1 ? 'fewer referral' : 'fewer referrals'}</span></div><p class="sentence">${esc(sentence)}</p>${caution ? `<p class="caution">${esc(caution)}</p>` : ''}${extra || ''}${estimate(r)}</div>
      <div class="bars" aria-label="Referrals from the ${r.quiet.length} quiet clinics">${[0, 1].map((i) => `<div class="bar-row"><div class="lab"><span>${MN[i ? 2 : 0]}</span><span>${r.bars[i]} referrals</span></div><div class="bar-fill${i ? ' now' : ''}" style="width:${(100 * r.bars[i]) / mx}%"></div></div>`).join('')}${notes.map((n) => `<p class="note">${esc(n)}</p>`).join('')}</div></div>`;
  }
  // "Report, as the practice saw it" on a practice page (proof): figure, first pick, the month table folded.
  function seenSection(pr, inFold) {
    const r = prReport(pr), picks = prPicks(pr), s = pickSummary(r, picks), ds = r.ds;
    const range = [D.months.range].concat(ds.source === 'typed' ? ['typed in'] : [], ds.hand ? ['checked by hand'] : [], ds.kind === 'missing' ? [`${MN[2]} short a file`] : []).join(' · ');
    const head = inFold ? `<p class="small muted">${esc(range)}</p>` : `<h2 class="h2">Report, as the practice saw it</h2><p class="small muted mt8">${esc(range)}</p>`;
    const open = (inner) => (inFold ? `<div id="seen">${inner}</div>` : `<section class="seen" id="seen">${inner}</section>`);
    if (!r.quiet.length) return open(`${head}<p class="mt24">Nobody gone quiet. No drop to value.</p>`);
    const sentence = ds.source === 'typed' ? `in ${MN[2]} than in ${MN[0]}, from ${r.quiet.length} of the ${r.clinics.length} clinics the practice entered.` : `in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length} clinics that have gone quiet.`;
    const row = (c, off) => { const st = pickState(picks, c); const w = Math.max(0, Math.min(100, (c.drop / r.maxDrop) * 100)); return `<div class="pick-row${off ? ' not' : ''}"><div><p>${esc(c.name)}</p>${c.people.length ? `<p class="small${off ? '' : ' muted'}">${st === 'some' ? someOf(picks, c) : plural(c.people.length, 'person', 'people')}</p>` : ''}</div><div class="bar" aria-hidden="true"><i style="width:${w}%"></i></div><p class="chg">${c.drop > 0 ? `${c.drop} fewer` : chg(c.m)}</p></div>`; };
    const off = r.quiet.filter((c) => pickState(picks, c) === 'off');
    return open(`${head}<div class="seen-figure"><span class="num">${r.count}</span><span>${r.count === 1 ? 'fewer referral' : 'fewer referrals'}</span></div><p class="small muted mt8">${esc(sentence)}</p><p class="mt16">${esc(prValueLine(pr, r.count))}</p>
      <div class="pick"><h3>First pick · ${s.n ? `${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}` : 'none'}</h3>${s.n ? `<div class="list">${s.clinics.map((c) => row(c, false)).join('')}</div>` : ''}${off.length ? `<p class="pick-sub">Not picked</p><div class="list">${off.map((c) => row(c, true)).join('')}</div>` : ''}</div>
      <ul class="fold">${foldItem('Clinic by month', 'ref', 'months', !!pr.refs.months, () => reportTable(r, { open: S.T.kopen || {}, openAct: 'kopen' }))}</ul>`);
  }
  function removedClinics(rec, r) {
    const out = [];
    r.quiet.forEach((c) => { if (c.people.length && c.people.every((p) => rec.corr.some((x) => x.key === `${c.name} · ${p.name}` && (x.type === 'Retired' || x.type === 'Moved')))) out.push(c); });
    return out;
  }

  /* =====================================================================
     PRACTICE SIDE (leak-check-3-month-flow.md rev 4.1, screen-words pass 2b)
     ===================================================================== */
  const STEP_NAMES = ['Add your numbers', 'See who has gone quiet', 'Pick referrer clinics', 'Who contacts them'];
  const CASE_FILES = { clean: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'], missing: ['o8', 'g8', 'o9', 'g9', 'o10'], patient: ['o8', 'g8', 'o9', 'g9', 'o10'], unreadable: ['o8', 'g8', 'o9', 'g9', 'o10'], nobody: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'], typed: [] };
  const fileById = (id) => D.files.find((f) => f.id === id);
  const pickCount = () => (P.ds && P.picks ? pickSummary(compute(P.ds), P.picks).n : 0);

  // Stepper state table (section 4). Step 3 is ticked only when the first pick holds at least one clinic.
  // With a set-up under way and no pick, step 3 is still to come: the clinics are chosen on the call.
  // Step 4 is "setting up" from the call request until Referral Health starts contacting, then "under way" (current, not ticked).
  // A talk-only call is "in progress" until the summary is sent, then ticked (content re-review R1).
  function s4State(talk) {
    if (!P.request || (P.request.cancelled && !P.request.stopped)) return 'done';
    const ps = pStage(), k = teamK();
    if (ps === 'stopped' || teamEnded()) return 'done';
    if (talk) return k && k.sum && k.sum.sent ? 'done' : 'ip';
    return ps === 'started' ? 'uw' : 'su';
  }
  function steps(screen) {
    const n = pickCount(), r0 = P.ds ? rep() : null, talk = r0 && !r0.quiet.length && !n;
    const k = teamK(), callList = !n && k && recConfirmed(k) && shortList(k).length;
    const s3 = n > 0 || callList ? 'done' : talk ? 'nn' : 'to', s4 = s4State(talk);
    // Step 1 with a report: steps 2 to 4 keep their real states, never "to come" (return journey, finding A).
    if ((screen === 'p1' || screen === 'p1b') && P.ds) {
      const real = steps(nowPage());
      return ['cur', real[1] === 'cur' ? 'done' : real[1], real[2] === 'cur' ? 'to' : real[2], real[3] === 'cur' ? 'to' : real[3]];
    }
    if (P.ending && screen === 'choose') return P.pickReturn === 'decision' && !active() ? ['done', 'done', 'cur', 'to'] : ['done', 'done', 'cur', s4];
    if (P.ending && (['report', 'received', 'not-now', 'will-contact'].includes(screen) || (screen === 'decision' && P.change === 'request'))) return ['done', 'done', s3, s4];
    switch (screen) {
      case 'p1': case 'p1b': return P.handSent ? ['cur', 'checking', 'to', 'to'] : ['cur', 'to', 'to', 'to'];
      case 'p2': return ['done', 'cur', 'to', 'to'];
      case 'p2-hand': return ['done', 'checking', 'to', 'to'];
      case 'report': { const r = rep(); return r && !r.quiet.length ? ['done', 'done', 'nn', 'nn'] : ['done', 'cur', 'to', 'to']; }
      case 'choose': return ['done', 'done', 'cur', 'to'];
      case 'who': case 'decision': return ['done', 'done', s3, 'cur'];
      default: return ['done', 'done', s3, s4];
    }
  }
  const STEP_ROUTE = ['p1', 'report', 'choose', null];
  const STEP_NOTE = { nn: 'not needed this time', checking: 'being checked', su: 'setting up', uw: 'under way', ip: 'in progress' };
  const LIVE = ['su', 'uw', 'ip'];
  const curLike = (s) => s === 'cur' || s === 'checking' || LIVE.includes(s);
  const endingRoute = () => (P.ending === 'd2' ? 'received' : P.ending === 'self' ? 'will-contact' : 'not-now');
  function step4Name(done, screen) {
    const r = P.ds ? rep() : null, talk = r && !r.quiet.length && !pickCount();
    const rh = talk ? 'A call with Referral Health' : 'Referral Health contacts them';
    // Decision 40: after Not now, a cancelled set-up or a stopped one, step 4 says nobody contacts them for now.
    if (done && (P.ending === 'n1' || (P.request && P.request.stopped) || teamEnded())) return 'Nobody for now';
    if (active()) return rh;
    if (screen === 'decision' || (screen === 'choose' && P.pickReturn === 'decision')) return rh;
    if (done && P.ending === 'self') return 'Your practice will contact them';
    if (done && P.ending === 'd2') return rh;
    return STEP_NAMES[3];
  }
  function stepper(screen) {
    const st = steps(screen);
    return `<nav aria-label="Steps"><ol class="stepper">${st.map((s, i) => {
      const name = i === 3 ? step4Name(s === 'done', screen) : STEP_NAMES[i];
      const cur = curLike(s);
      const word = s === 'done' ? 'done' : s === 'cur' ? 'current' : s === 'to' ? 'to come' : STEP_NOTE[s];
      const mark = s === 'done' ? ic('check') : s === 'nn' ? ic('minus') : String(i + 1);
      const target = i === 3 ? (P.ending ? endingRoute() : 'who') : STEP_ROUTE[i];
      // The note sits inside the name so it wraps with it on a phone, not in a column of its own.
      const note = STEP_NOTE[s] ? ` <span class="sn">· ${STEP_NOTE[s]}</span>` : '';
      const label = s === 'done' ? `<button type="button" class="sl" data-act="step" data-arg="${target}"><span class="n" aria-hidden="true">${mark}</span><span class="lbl">${esc(name)}</span></button>` : `<span class="n" aria-hidden="true">${mark}</span><span class="sl lbl">${esc(name)}${note}</span>`;
      return `<li class="${s === 'done' ? 'done' : cur ? 'current' : ''}" aria-label="Step ${i + 1} of 4, ${esc(name)}, ${word}"${cur ? ' aria-current="step"' : ''}>${label}</li>`;
    }).join('')}</ol>${phoneNow(st, screen)}</nav>`;
  }
  // Phone: the four circles sit in one row and the current step's name sits on its own line under them.
  // Hidden from screen readers, which already hear each step's full label in the list.
  function phoneNow(st, screen) {
    // A live step 4 (setting up, under way, in progress) is named on every screen, step 1 included (re-review UX note).
    const live = st.findIndex((s) => LIVE.includes(s)), i = live >= 0 ? live : st.findIndex(curLike);
    if (i < 0) return '';
    const name = i === 3 ? step4Name(false, screen) : STEP_NAMES[i];
    return `<p class="stepper-now" aria-hidden="true">Step ${i + 1} · ${esc(name)}${st[i] !== 'cur' ? ` <span class="sn">· ${STEP_NOTE[st[i]]}</span>` : ''}</p>`;
  }
  // Practice side band (proof, report screen): wordmark, stepper, then one point. A way back on a drill-in.
  function band(o) {
    const back = o.back ? `<a class="back" href="#${o.back[1]}" data-act="back" data-arg="${o.back[1]}">${ic('arrow-left')}${esc(o.back[0])}</a>` : '';
    return `<header class="band"><div class="wrap"><div class="nav"><a class="wordmark" href="${HOME}">Referral Health</a></div>${stepper(o.screen)}
      <div class="band-head tall"><div>${back}<h1 id="main-h" tabindex="-1" class="title">${esc(o.title)}</h1>${o.line ? `<p class="band-line">${esc(o.line)}</p>` : ''}</div></div></div></header>`;
  }
  /* ---------- P1 Add your numbers ---------- */
  function monthCounts() { const c = [0, 0, 0]; P.files.forEach((id) => { c[fileById(id).month]++; }); return c; }
  function shortMonth() { if (!P.files.length) return -1; const c = monthCounts(); const mx = Math.max(...c); return c.findIndex((v) => v > 0 && v < mx); }
  function typedValid() { return P.typedRows.some((r) => r.name.trim() && String(r.m[0]).trim() !== '' && String(r.m[2]).trim() !== '' && okCell(r.m[0]) && okCell(r.m[2])) && P.typedRows.every((r) => r.m.every(okCell)); }
  function badCells() { const out = []; P.typedRows.forEach((r, i) => r.m.forEach((v, j) => { if (!okCell(v)) out.push(`${r.name.trim() || 'Row ' + (i + 1)}, ${MN[j]}`); })); return out; }
  const problemFile = () => (P.problem === 'patient' ? D.patientFile : D.unreadableFile);
  function blocker() {
    if (P.method === 'typed') {
      const bad = badCells();
      if (bad.length) return `Whole numbers only, 0 or more. Check ${bad.join('; ')}.`;
      return typedValid() ? '' : `Type in at least one clinic with numbers for ${MN[0]} and ${MN[2]}`;
    }
    if (!P.files.length) return 'Add your files to build the report';
    if (P.problem && P.without !== P.problem) return `${problemFile()} needs attention. Fix it, or build without it`;
    const sm = shortMonth();
    if (sm >= 0 && !P.shortOK && !P.without) return `${MN[sm]} looks short a file. Add it, or build without it`;
    return '';
  }
  function viewP1() {
    const sm = shortMonth();
    const probOpen = P.problem && P.without !== P.problem;
    const problem = !probOpen ? '' : P.problem === 'patient'
      ? banner({ problem: true, amber: true, text: `${D.patientFile} includes patient records, so we did not keep it. We only need referrers, clinics, months and referral numbers. Remove the patient columns and choose it again, or type the numbers in. Your other files are still here.`, actions: link('Choose another file', 'choose-other') + link('Type the numbers in', 'method', 'typed'), quiet: link('Or build without this file', 'build-without') })
      : banner({ problem: true, amber: true, text: `We could not read ${D.unreadableFile} with confidence. Choose another file, type the numbers in, or have a person from Referral Health check it by hand.`, actions: link('Choose another file', 'choose-other') + link('Type the numbers in', 'method', 'typed') + (P.handOpen ? '' : link('Have it checked by hand', 'open-hand')), quiet: link('Or build without this file', 'build-without') });
    const handOpen = probOpen && P.problem === 'unreadable' && P.handOpen;
    const hand = handOpen ? `<form class="form" data-form="hand" novalidate>
        <p class="strong">A person from Referral Health will check your files and email you a link to your report within one business day.</p>
        <div class="field"><label for="hand-email">Email for your report link</label><div class="inline-field"><input class="input${P.handErr ? ' bad' : ''}" id="hand-email" type="email" autocomplete="email" data-bind="P.handEmail" value="${esc(P.handEmail)}" aria-describedby="hand-help${P.handErr ? ' hand-err' : ''}" ${P.handErr ? 'aria-invalid="true"' : ''}>${btn('primary', 'Send for checking', null, { type: 'submit' })}</div>
          ${P.handErr ? `<p class="err" id="hand-err">${esc(P.handErr)}</p>` : ''}<p class="help" id="hand-help">Used only to send you this report.</p></div>
        <p>${link('Not now, show my other options', 'close-hand')}</p></form>` : '';
    const withoutLine = P.without ? `<p class="mt8">Built without ${esc(problemFile())}. The report will say ${MN[2]} may be incomplete.</p>` : '';
    // With an ending or a set-up, the panel leads with where the practice stands and goes to its now page (return journey, section 5).
    const where = P.ds ? whereNow() : null, quietP = P.files.length || P.method === 'typed' ? 'outline' : 'primary';
    const caption = P.ds ? `<p class="caption muted${where ? ' mt24' : ''}">${esc(D.months.range)}. New numbers replace it and start a new first pick. This report stays until the new one is built.${active() ? ' You have asked for a call from a person from Referral Health, so Referral Health will get the new report as an update.' : ''}</p>` : '';
    const haveReport = !P.ds ? '' : where ? `<section class="have-report"><h2 class="h2">Your report is still here</h2><p class="mt8">${esc(where.text)}</p>
        <div class="inline slice-quiet mt24">${btn(quietP, where.label, 'go-now')}${link('Go to your report', 'go', 'report')}</div>${caption}</section>`
      : `<section class="have-report"><h2 class="h2">Your report is still here</h2>${caption}
        <div class="inline slice-quiet mt24">${btn(quietP, 'Go to your report', 'go', { arg: 'report' })}</div></section>`;
    const reason = blocker();
    let body;
    if (P.method === 'typed') body = viewTyped();
    else {
      const shortNote = sm >= 0 && !P.shortOK && !P.without && !probOpen ? banner({ text: `${MN[sm]} looks like it is missing a file. The other months have more.`, second: `If you continue, the report will say ${MN[sm]} may be incomplete.`, actions: link('Add a file', 'add-missing') + link('Build the report without it', 'short-ok') }) : '';
      const fileList = P.files.length ? `<div class="split mt40"><div>
          <div class="list" role="list">${P.files.map((id) => { const f = fileById(id); const rb = P.pcase === 'nobody' ? nobodyRb(f) : fileReadback(f); return `<div class="row file-row" role="listitem"><p class="file-name" title="${esc(f.name)}">${esc(f.name)}</p><p class="read">${MN[f.month]} · ${plural(rb.clinics, 'clinic', 'clinics')} · ${plural(rb.people, 'person', 'people')}</p><button type="button" class="link" data-act="remove-file" data-arg="${id}" aria-label="Remove ${esc(f.name)}">Remove</button></div>`; }).join('')}</div>
          <div class="readback"><p class="lead" id="readback-l1">${monthCounts().map((n, i) => `${MN[i]}: ${plural(n, 'file', 'files')}`).join(' · ')}</p><p class="small muted mt4">Patient and fee columns in these files were not read and are not kept.</p>${withoutLine}</div></div>
        <aside>${shortNote}<div class="file-area compact${shortNote ? ' mt40' : ''}">${btn('secondary', 'Choose files', 'use-sample')}<p class="small muted">${esc(W.uploadHint)}</p></div></aside></div>`
        : `<p class="mt24 measure">Up to six files. One per month, or one per month for each kind of referrer. We read referrer, clinic, month and number of referrals. Nothing else.</p>
          <div class="file-area mt24">${btn(P.ds ? 'outline' : 'primary', 'Choose files', 'use-sample', { plain: true })}<p class="muted">Or drop the files here</p><p class="small muted">${esc(W.uploadHint)}</p></div>`;
      const kept = P.typedRows.some((r) => r.name.trim()) ? `<span class="small muted">${P.typedRows.filter((r) => r.name.trim()).length === 1 ? 'Your row is kept.' : `Your ${P.typedRows.filter((r) => r.name.trim()).length} rows are kept.`}</span>` : '';
      body = `<section><h2 class="h2">Upload your referral files</h2><p class="caption muted">We need referrals by referrer for each month. Clinic too, if your system has it. No patient records. No account needed.</p>${fileList}${probOpen ? '' : `<p class="inline mt40">${link('Can’t export? Type the numbers in', 'method', 'typed')}${kept}</p>`}</section>`;
    }
    const lead = P.method === 'typed' && !reason ? 'The report will cover only the clinics you enter.' : reason;
    const next = handOpen ? '' : `<div class="next"><div>${lead ? `<p class="${reason ? 'muted' : 'lead'}"${reason ? ' id="cta-reason"' : ''}>${esc(lead)}</p>` : ''}</div>${btn('primary', 'Build my report', 'build', { disabled: !!reason, describedby: reason ? 'cta-reason' : P.files.length ? 'readback-l1' : undefined })}</div>`;
    return band({ screen: 'p1', title: 'Add three months of referrals', line: `Your last three complete months: ${MN[0]} to ${MN[2]}.` })
      + `<div class="wrap page"><div class="stack">${haveReport}${problem}${hand}${body}</div>${next}${footer()}</div>`;
  }
  function nobodyRb(f) {
    const cl = withTotals(baseClinics()).filter((c) => D.nobodyClinics.includes(c.name) && c.kind === f.kind && c.m[f.month] > 0);
    return { clinics: cl.length, people: cl.reduce((s, c) => s + c.people.filter((p) => p.m[f.month] > 0).length, 0) };
  }
  function viewTyped() {
    const rows = P.typedRows.map((r, i) => {
      const named = !!r.name.trim();
      const cellErr = r.m.some((v) => !okCell(v));
      const showPeople = named && (P.typedPeople === i || r.people.length);
      const peopleList = r.people.concat(['']);
      return `<div class="t-row"><div><label class="sr" for="t-n-${i}">Clinic or referrer, row ${i + 1}</label><input class="input cell" id="t-n-${i}" data-bind="P.typedRows.${i}.name" data-blur="typed-blur" value="${esc(r.name)}" placeholder="Clinic name" autocomplete="off"></div>${[0, 1, 2].map((j) => `<div><label class="sr" for="t-m-${i}-${j}">${MN[j]}, row ${i + 1}</label><input class="input cell n${okCell(r.m[j]) ? '' : ' bad'}" id="t-m-${i}-${j}" inputmode="numeric" data-bind="P.typedRows.${i}.m.${j}" data-blur="typed-blur" data-live="1" value="${esc(r.m[j])}" placeholder="Referrals" autocomplete="off" ${okCell(r.m[j]) ? '' : `aria-invalid="true" aria-describedby="t-err-${i}"`}></div>`).join('')}</div>
        ${cellErr ? `<p class="err mt4" id="t-err-${i}" role="alert">Whole numbers only, 0 or more.</p>` : ''}
        ${showPeople ? `<div class="people-at"><p class="inline"><span class="flabel">Add people at this clinic</span><span class="small muted">Optional. Names only, no numbers.</span></p>${peopleList.map((p, k) => `<label class="sr" for="t-p-${i}-${k}">Person ${k + 1} at ${esc(r.name)}</label><input class="input cell" id="t-p-${i}-${k}" data-bind="P.typedRows.${i}.people.${k}" data-blur="typed-blur" value="${esc(p)}" placeholder="Referrer name" autocomplete="off">`).join('')}</div>`
          : named ? `<p class="people-at">${link('Add people at this clinic', 'typed-people', i)}</p>` : ''}`;
    }).join('');
    const kept = P.files.length ? `<span class="small muted">${P.files.length === 1 ? 'Your file is kept.' : `Your ${P.files.length} files are kept.`}</span>` : '';
    return `<section><h2 class="h2">Type the numbers in</h2>
      <p class="caption muted">Enter the clinics that sent you the most in ${MN[0]}, not the ones sending the most now. That is how the report finds who has gone quiet. A referrer who works alone goes in under their own name.</p>
      <p class="inline mt16">${link('Upload files instead', 'method', 'upload')}${kept}${link(W.fillSample, 'typed-fill')}</p>
      ${P.typedKept ? `<p class="inline mt16"><span class="strong">Your numbers were kept on this device. Carry on, or clear them.</span>${link('Clear', 'typed-clear')}</p>` : ''}
      <div class="t-grid"><div class="t-row t-head"><span>Clinic or referrer</span><span class="n">${MN[0]}</span><span class="n">${MN[1]}</span><span class="n">${MN[2]}</span></div>${rows}</div>
      <p class="inline mt16">${link('Add a clinic', 'typed-add')}<span class="small muted">A blank counts as none.</span></p></section>`;
  }
  /* ---------- P1b ---------- */
  function viewP1b() {
    // The sample file has one row per person per month, so the columns are referrer, clinic, month or date, and referral number.
    const labels = ['Referrer column (the person)', 'Clinic column', 'Month or date column', 'Referral number column'];
    const used = P.p1b.cols.map((v, i) => (P.p1b.noClinic && i === 1 ? '' : v));
    const dupErr = (i) => (used[i] && used.indexOf(used[i]) !== i ? 'This column is already used. Pick a different one.' : '');
    const colOpts = [['', 'Blank']].concat(D.p1b.columns.map((c) => [c.id, `Column ${c.id} · ${c.head} · ${c.sample}`]));
    const sel = (i, style) => select({ id: 'p1b-' + i, label: labels[i], options: colOpts, value: P.p1b.cols[i], bind: `P.p1b.cols.${i}`, err: dupErr(i), style }).replace('</select>', '</select>' + (i === D.p1b.unsure ? '<p class="unsure">We were not sure about this one.</p>' : ''));
    const c = withTotals(baseClinics());
    const prev = [[c[0], 0, 0], [c[0], 0, 1], [c[0], 0, 2], [c[0], 1, 0], [c[0], 1, 1]];
    const hasErr = [0, 1, 2, 3].some((i) => dupErr(i));
    return band({ screen: 'p1b', title: 'Check what we read', line: 'We were not sure about a few things.', back: ['Your files', 'p1'] })
      + `<div class="wrap page"><p class="intro">Check them and change any that are wrong.</p><div class="split-even"><div class="form">${sel(0)}<div class="field">${P.p1b.noClinic ? '' : sel(1)}<label class="tick-label">${tick(P.p1b.noClinic ? 'on' : 'off', 'p1b-noclinic', '1', 'No clinic column')}No clinic column</label>${P.p1b.noClinic ? '<p class="help">Without a clinic column, each referrer gets their own row on the report.</p>' : ''}</div>
          ${sel(2)}${sel(3)}<p class="help">Leave a column blank to leave it out.</p></div>
        <div><h2 class="h3">The first rows, as we read them</h2><div class="mt16"><div class="prev-row head"><span>Clinic</span><span>Person</span><span>Month</span><span>Referrals</span></div>${prev.map(([cl, pi, mi]) => `<div class="prev-row"><span>${esc(cl.name)}</span><span>${esc(cl.people[pi].name)}</span><span>${MN[mi]}</span><span>${cl.people[pi].m[mi]}</span></div>`).join('')}</div></div></div>
        <section class="mt96"><h2 class="h2">Are these the same clinic?</h2><p class="caption muted">These names look like one place written two ways. We will treat each pair as one unless you change it.</p>
          <div class="list mt24">${D.p1b.pairs.map(([a, b], i) => `<div class="pair-row"><p class="strong">${esc(a)}</p><p class="strong">${esc(b)}</p><div class="opts" role="radiogroup" aria-label="${esc(a)} and ${esc(b)}">${pill('Treat as one', P.p1b.pairs[i], 'pair', `${i}:1`)}${pill('Keep apart', !P.p1b.pairs[i], 'pair', `${i}:0`)}</div></div>`).join('')}</div></section>
        <div class="next"><div>${link('Still not right? Have it checked by hand.', 'p1b-hand')}</div>${btn('primary', 'Build my report', 'build-p1b', { disabled: hasErr })}</div>${footer()}</div>`;
  }
  /* ---------- P2 ---------- */
  function viewP2() {
    const bone = (w, h) => `<span class="bone" style="width:${w};height:${h}px"></span>`;
    const boneRow = `<div class="bone-row" aria-hidden="true">${bone('220px', 12)}<span style="flex:1"></span>${bone('40px', 12)}${bone('40px', 12)}${bone('40px', 12)}</div>`;
    return band({ screen: 'p2', title: 'Building your free report', line: 'Working out who has gone quiet.' })
      + `<div class="wrap pb64" aria-busy="true"><div class="finding" aria-hidden="true"><div>${bone('200px', 72)}<div class="mt24">${bone('70%', 12)}</div></div><div class="bars">${bone('100%', 8)}<div class="mt40">${bone('26%', 8)}</div></div></div>
        <h2 class="h2">Who has gone quiet</h2><div class="list mt40">${boneRow.repeat(6)}</div>
        <p class="sr" role="status">Building your free report</p>
        <div class="next"><div>${link('Cancel', 'cancel-build')}</div></div>${footer()}</div>`;
  }
  function viewP2Hand() {
    const email = P.handSent || D.practice.contact;
    return band({ screen: 'p2-hand', title: 'Your files are sent. Nothing more to do for now.', line: '' })
      + `<div class="wrap page"><p class="intro">A person from Referral Health will check them and build your report.</p><p class="h2 measure anywhere">We will email the link to ${esc(email).replace('@', '@<wbr>')} within one business day.</p><p class="muted mt16">The link opens your report at step 2.</p><p class="muted mt8">You can close this page.</p>
        <p class="inline mt40">${link('Change email', 'change-hand-email')}${link('Type the numbers in instead', 'hand-to-typed')}</p>
        ${P.handEdit ? `<form class="form mt40" data-form="hand-change" novalidate><div class="field"><label for="hand-email2">Email for your report link</label><div class="inline-field"><input class="input${P.handErr ? ' bad' : ''}" id="hand-email2" type="email" data-bind="P.handEmail" value="${esc(P.handEmail)}">${btn('primary', 'Send for checking', null, { type: 'submit' })}</div>${P.handErr ? `<p class="err">${esc(P.handErr)}</p>` : ''}<p class="help">Used only to send you this report.</p></div></form>` : ''}${footer()}</div>`;
  }
  /* ---------- Email me a link (R1 nobody gone quiet, left unchanged) ---------- */
  function copyForm(help, primary) {
    const c = P.copy;
    if (c.sent) { protoNote = W.noEmail; return `<div role="status"><p>Link sent to ${esc(c.sent)}.</p><p class="mt8">${link('Send again', 'copy-again')}</p></div>`; }
    return `<form class="form" data-form="copy" novalidate><div class="field"><label for="copy-email">Email</label><div class="inline-field"><input class="input${c.err ? ' bad' : ''}" id="copy-email" type="email" autocomplete="email" data-bind="P.copy.email" value="${esc(c.email)}" aria-describedby="copy-help${c.err ? ' copy-err' : ''}" ${c.err ? 'aria-invalid="true"' : ''}>${btn(primary ? 'primary' : 'secondary', 'Send link', null, { type: 'submit' })}</div>${c.err ? `<p class="err" id="copy-err">${esc(c.err)}</p>` : ''}<p class="help" id="copy-help">${esc(help)}</p></div></form>`;
  }
  /* Post-report email pattern: opener, or the open form, or the sent state. Never those together. */
  const mailHelp = () => (pickCount() ? 'We’ll email you a link to your report and first pick.' : 'We’ll email you a link to your report.');
  function mailPattern(o) {
    const c = P.copy;
    if (!c.open && c.sent) { protoNote = W.noEmail; return `<div class="mail mail-sent" role="status"><p>Link sent to ${esc(c.sent)}.</p><p class="mt8">${link('Send again', 'copy-again')}</p></div>`; }
    if (!c.open) return `${o.lead && !linkSentTo() ? '<p class="mail-lead">To open your report somewhere else, email it to yourself.</p>' : ''}<div class="mail-opener">${o.opener === 'primary' ? btn('primary', 'Email my report', 'copy-open') : link('Email my report', 'copy-open')}</div>`;
    return `<form class="mail mail-form" data-form="copy" novalidate><p class="mail-lead" id="copy-help">${esc(mailHelp())}</p><input class="input${c.err ? ' bad' : ''}" id="copy-email" type="email" autocomplete="email" placeholder="Email" data-bind="P.copy.email" value="${esc(c.email)}" aria-labelledby="copy-help"${c.err ? ' aria-describedby="copy-err" aria-invalid="true"' : ''}>${c.err ? `<p class="err" id="copy-err">${esc(c.err)}</p>` : ''}<div class="form-end">${btn(o.send === 'primary' ? 'primary' : 'outline', 'Send the link', null, { type: 'submit' })}${link('Cancel', 'copy-cancel')}</div></form>`;
  }
  /* ---------- R1 Report (step 2) ---------- */
  function viewReport() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    const ds = r.ds, typed = ds.source === 'typed', nobody = !r.quiet.length;
    const ctx = { open: P.open, openAct: 'ropen' };
    const caution = typed ? `This report covers only the ${r.clinics.length} clinics you typed in. Other clinics may also have gone quiet.`
      : ds.kind === 'missing' ? `${MN[2]} looks like it is missing a file. Clinics marked * may look quieter than they are.` : '';
    const identity = typed ? `${plural(r.clinics.length, 'clinic', 'clinics')} · typed in` : `${r.clinicCount} clinics · ${r.peopleCount} people · from your files`;
    const checked = ds.hand ? ' · checked by a person from Referral Health' : '';
    const checkedBody = ds.hand && !nobody ? '<p class="small muted mt16">Checked by a person from Referral Health.</p>' : '';
    const head = band({ screen: 'report', title: nobody ? 'Nobody has gone quiet this time.' : 'Your referral report', line: nobody ? (active() ? 'A person from Referral Health will call you, as you asked.' : 'Nobody from Referral Health will contact you.') : `${D.months.range} · ${identity}` });
    const grp = (key, title, exp, list) => `<div><h3><button type="button" data-act="grp" data-arg="${key}" aria-expanded="${!!P.grp[key]}">${esc(title)}${ic(P.grp[key] ? 'chevron-up' : 'chevron-down')}</button></h3><p>${esc(exp)}</p>${P.grp[key] ? `<div class="mini-list">${list}</div>` : ''}</div>`;
    const glRow = (name, m) => `<div class="gl-row"><span>${esc(name)}</span><span class="n">${m[0]}</span><span class="n">${m[1]}</span><span class="n">${m[2]}</span></div>`;
    const cells = [];
    if (r.small.length) cells.push(grp('small', `Small changes (${r.small.length})`, 'Clinics that dipped a little. Too small to call quiet, so they are not in the count. You can add them in the next step.', r.small.map((c) => glRow(c.name, c.m)).join('')));
    if (r.person.length) cells.push(grp('person', `One person quieter, clinic steady (${r.person.length})`, `The clinic as a whole has not gone quiet, but one person there sent none in ${MN[2]}. Not in the count. You can add them in the next step.`, r.person.map(({ clinic, people }) => people.map((p) => glRow(`${clinic.name}: ${p.name}`, p.m)).join('')).join('')));
    const asides = cells.length ? `<div class="asides">${cells.join('')}</div>` : '';
    const replace = P.replaceOpen ? `<div class="confirm mt64"><p class="strong">New numbers start a new first pick. This report stays until the new one is built.</p>${active() ? '<p>You have asked for a call from a person from Referral Health, so Referral Health will get the new report as an update.</p>' : ''}<p class="acts">${link('Replace numbers', 'replace-go')}${link('Cancel', 'replace')}</p></div>` : '';
    const foot = footer(P.replaceOpen ? '' : link('Replace numbers', 'replace'));
    // Opened from an emailed link with an ending or a set-up: one line says where the practice stands, with a way to it.
    const wh = whereNow(), whereLine = wh ? `<p class="status mt24">${esc(wh.text)}${link(wh.label, 'go-now')}</p>` : '';
    const idLine = nobody ? `<p class="small muted mt16">Your referral report · ${esc(D.months.range)} · ${esc(identity)}${esc(checked)}</p>` : '';
    if (nobody && !P.ending) {
      const closing = `<section class="mt96"><p>Check again after ${D.months.next} is complete. Three new months may show a change these did not.</p><p class="mt8">You can close this page.</p>
        <h2 class="h2 mt64">Email me a link</h2><div class="mt24">${copyForm('We’ll email you a link to this report, so you can show it to the specialist. Used only to send this link.', true)}</div>
        <p class="inline mt40">${link('Talk to a person from Referral Health', 'talk')}${link('Choose clinics anyway', 'choose-anyway')}</p></section>`;
      return head + `<div class="wrap pb64">${whereLine}${finding(r, '', idLine)}${asides}${closing}${replace}${foot}</div>`;
    }
    const table = nobody ? '' : `<div><h2 class="h2">Who has gone quiet</h2><p class="caption muted">Clinics that sent fewer referrals, or none, in ${MN[2]} than in ${MN[0]}. It does not say why, or what happens next.</p><p class="caption small muted">Check the clinic names. One place written two ways can look like a clinic that sent none.</p>${reportTable(r, ctx)}</div>`;
    const after = P.ending;
    const next = after
      ? `<div class="next"><div class="inline slice-quiet">${(nobody && !pickCount()) || postCall() ? '' : link('Change my first pick', 'change-pick')}${active() ? '' : link(pickCount() ? 'Have Referral Health contact the clinics you picked' : nobody ? 'Talk your report through with Referral Health' : 'Have Referral Health contact your quiet referrers', 'ask-report')}</div>${btn('primary', after === 'd2' ? (nobody && !pickCount() ? 'Back to your call from Referral Health' : 'Back to your set-up') : 'Done', 'go', { arg: endingRoute() })}</div>`
      : `<div class="next"><div><p class="lead">Next, pick the referrer clinics to contact first.</p></div>${btn('primary', 'Pick referrer clinics', 'go', { arg: 'choose' })}</div>`;
    return head + `<div class="wrap pb64">${whereLine}${finding(r, caution, nobody ? idLine : checkedBody)}${table}${asides}${next}${replace}${foot}</div>`;
  }
  /* ---------- C1 Choose who to contact (step 3) ---------- */
  function pickRow(c, r, mark) {
    const st = pickState(P.picks, c);
    const open = P.popen[c.name];
    const w = r.maxDrop ? Math.max(0, Math.min(100, (c.drop / r.maxDrop) * 100)) : 0;
    const star = c.star ? `<span class="star" aria-label="May be missing from the ${MN[2]} files">*</span>` : '';
    const meta = c.people.length ? `<p class="inline small"><span class="muted">${st === 'some' ? someOf(P.picks, c) : plural(c.people.length, 'person', 'people')}</span>${link(open ? 'Hide people' : 'Show people', 'popen', c.name)}</p>` : '';
    const row = `<div class="choose-row${st === 'off' ? ' off' : ''}">${tick(st, 'pick', c.name, 'Include ' + c.name)}<div><p class="strong">${esc(c.name)}${star}${mark && st !== 'off' ? '<span class="mark">Picked</span>' : ''}</p>${meta}</div><div class="bar" aria-hidden="true"><i style="width:${w}%"></i></div><p class="chg">${c.drop > 0 ? (c.drop === 1 ? '1 fewer referral' : `${c.drop} fewer referrals`) : chg(c.m)}</p></div>`;
    const people = open && c.people.length ? `<div class="choose-people">${c.people.map((p) => { const on = P.picks[c.name] && P.picks[c.name].on && P.picks[c.name].people[p.name] !== false; return `<div class="choose-person">${tick(on ? 'on' : 'off', 'pick-person', c.name + '|' + p.name, 'Include ' + p.name)}<span>${esc(p.name)}</span></div>`; }).join('')}</div>` : '';
    return row + people;
  }
  function fpLockup(withChange) {
    const r = rep(); const s = pickSummary(r, P.picks);
    if (!s.n) return withChange === 'empty' ? `<div class="fp-lock"><div class="fp-head"><h3 class="h3">Your first pick</h3></div><p class="muted">No clinics picked yet. Pick them now, or choose them together on the call.</p><p class="mt8">${link('Pick clinics', 'change-pick-d1')}</p></div>` : '';
    const rows = s.clinics.map((c) => {
      const st = pickState(P.picks, c);
      const meta = c.people.length ? `<p class="small muted">${st === 'some' ? someOf(P.picks, c) : plural(c.people.length, 'person', 'people')}</p>` : '';
      return `<div class="fp-row"><p class="strong">${esc(c.name)}</p>${meta}</div>`;
    }).join('');
    return `<div class="fp-lock"><div class="fp-head"><h3 class="h3">Your first pick · ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}</h3>${withChange ? link('Change', 'change-pick-d1') : ''}</div><div class="list">${rows}</div></div>`;
  }
  function viewChoose() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    if (postCall()) return toReceived();
    if (active() && P.change !== 'pick') { P.change = 'pick'; P.pickReturn = 'received'; }
    const s = pickSummary(r, P.picks);
    const top5 = r.quiet.slice(0, R.SUGGEST_TOP), also = r.quiet.slice(R.SUGGEST_TOP);
    const inQuiet = new Set(r.quiet.map((c) => c.name));
    const others = r.clinics.filter((c) => !inQuiet.has(c.name) && !r.small.includes(c) && !r.person.some((p) => p.clinic === c));
    const f = P.cFilter.trim().toLowerCase();
    const fil = (l) => (f ? l.filter((c) => c.name.toLowerCase().includes(f)) : l);
    const grpBlock = (title, line, list) => list.length ? `<div class="mt40"><h3 class="h3">${esc(title)}</h3><p class="small muted">${esc(line)}</p><div class="list mt16">${list.map((c) => pickRow(c, r, true)).join('')}</div></div>` : '';
    const disc = `<ul class="fold mt64">${foldItem('Add another clinic', 'c-open', null, P.cOpen, () => `<div class="field" style="max-width:360px"><label for="c-filter">Find a clinic by name</label><input class="input" id="c-filter" data-bind="P.cFilter" data-live="1" value="${esc(P.cFilter)}" autocomplete="off"></div>
        ${grpBlock(`Small changes (${r.small.length})`, 'Dipped a little. Too small to call quiet.', fil(r.small))}
        ${grpBlock(`One person quieter, clinic steady (${r.person.length})`, `The clinic has not gone quiet, but one person there sent none in ${MN[2]}.`, fil(r.person.map((p) => p.clinic)))}
        ${grpBlock(`All other clinics in your numbers (${others.length})`, `Steady, up, or new in ${MN[2]}.`, fil(others))}`)}</ul>`;
    const list = r.quiet.length ? `<h2 class="h3">Suggested, biggest drop first</h2><div class="list mt16">${top5.map((c) => pickRow(c, r)).join('')}</div>${also.length ? `<h2 class="h3 mt40">Also gone quiet</h2><div class="list mt16">${also.map((c) => pickRow(c, r)).join('')}</div>` : ''}`
      : '<p>Nobody is suggested. Tick any clinic below.</p>';
    const change = P.change === 'pick';
    const lead = s.n ? `<p class="lead">${s.n === 1 ? '1 clinic picked' : `${s.n} clinics picked`}</p>` : `<p class="lead" id="none-picked">${change ? 'No clinics picked' : 'Pick at least one referrer clinic, or choose Not now.'}</p>${change ? '' : `<p class="mt8">${link('Not now', 'not-now')}</p>`}`;
    const fail = P.sendFail ? '<p class="err mt8" role="alert">We could not send your change to Referral Health. It is kept here. Try again.</p>' : '';
    const primary = change ? btn('primary', 'Save changes', 'save-pick') : btn('primary', 'Choose who contacts them', 'to-who', { disabled: !s.n, describedby: s.n ? undefined : 'none-picked' });
    const back = change
      ? (P.pickReturn === 'who' ? ['Who contacts them', 'who'] : P.pickReturn === 'decision' ? [active() ? 'Change your request' : 'Setting up Referral Health', 'decision'] : P.ending === 'd2' ? ['Your set-up', 'received'] : P.ending === 'self' ? ['Your practice will contact them', 'will-contact'] : [P.pickEntryN === 0 ? 'Your report' : 'Your report and first pick', 'not-now'])
      : ['Your report', 'report'];
    const mail = mailPattern({ opener: 'link', send: 'outline' });
    return band({ screen: 'choose', title: 'Pick referrer clinics', line: 'This is your first pick, and yours to choose.', back })
      + `<div class="wrap page"><p class="intro">Tick the clinics you want contacted first. Next, you choose who contacts them.</p>${list}${disc}
        <div class="next pick-next"><div class="next-side"><div class="pick-count">${lead}${fail}</div><div class="next-act">${primary}</div><div class="pick-mail">${mail}</div></div></div>${footer()}</div>`;
  }
  function viewWho() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    if (active()) return toReceived();
    if (!pickCount()) { go('choose'); return ''; }
    const tiers = r.quiet.length ? `<section class="who-tiers"><h3 class="h3">How much help does your practice need?</h3>
      <p class="tier-lead">Whatever you choose, Referral Health contacts the clinics you picked for you. On top of that, it depends on what else would help:</p><div class="tier-list"><p class="tier-row"><span class="strong">Keep your practice in front of referrers:</span> Referral Health posts about you on social media.</p><p class="tier-row"><span class="strong">Reach more referrers:</span> Referral Health also emails a newsletter to your referrers and others who could refer to you.</p><p class="tier-row"><span class="strong">Talk face to face:</span> a consultant also visits the referrers you choose.</p></div><p class="caption muted">You choose this after the call. Each level includes the one before and is paid for by subscription.</p></section>` : '';
    return band({ screen: 'who', title: 'Who should contact these referrer clinics?', line: 'Referral Health can do it for you, or your practice can do it itself.', back: ['Pick referrer clinics', 'choose'] })
      + `<div class="wrap page"><div class="who-layout"><div class="who-story">${fpLockup(true)}
        <section class="who-lead"><h2 class="h2">Referral Health contacts them for you</h2><p>Your practice does not have to find the time to contact the clinics you picked. Referral Health does it for you, as part of a paid level of service.</p></section>
        ${tiers}
        <section class="who-other"><h3 class="h3">Your practice can contact these clinics itself</h3><p>If you would rather do it yourselves, your first pick is kept and nobody from Referral Health contacts these clinics. You can ask Referral Health to do it later.</p></section>
        </div><div class="who-actions"><div class="who-bar-cluster"><div class="who-rh">${btn('primary', 'Have Referral Health contact them', 'who-ask', { describedby: 'who-setup' })}<p class="small who-setup-lead">Referral Health sets it up in three steps:</p>${setupList({ compact: true, id: 'who-setup' })}</div>${btn('outline', 'Contact them yourselves', 'who-self', { id: 'who-self' })}${btn('outline', 'Not now', 'not-now', { id: 'who-later' })}</div></div></div>${footer()}</div>`;
  }
  function viewSelf() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    if (active()) return toReceived();
    const s = pickSummary(r, P.picks);
    return band({ screen: 'will-contact', title: 'You’re done. Your practice will contact these referrer clinics.', line: 'Your first pick is kept.' })
      + `<div class="wrap page"><p>Nobody from Referral Health will contact you or these clinics unless you ask.</p><p class="mt8">You can close this page.</p>
        <p class="muted mt8">${comeBack(false)}</p>
        ${s.n ? `<div class="mt40">${fpLockup(false)}</div>` : ''}
        <div class="mt40 self-mail">${mailPattern({ opener: 'primary', send: 'primary', lead: true })}</div>
        <p class="inline mt40 slice-quiet">${link('View my report', 'go', 'report')}${link('Change my first pick', 'change-pick')}${link('Have Referral Health contact them instead', 'ask-later')}${newerLink()}</p>${footer()}</div>`;
  }
  /* ---------- D1 Request a call (step 4) ---------- */
  // The three set-up steps (decision 36, amended). Same labels everywhere; statuses and detail vary by screen.
  const SETUP = ['A free call to confirm the clinics', 'You choose how much help you need', 'Referral Health contacts the clinics'];
  const SETUP_NEXT = ['', 'After the call. You do not decide on the call.', 'Only the clinics you confirm. Nothing goes out before then.'];
  function setupList(opts) {
    const o = opts || {}, labels = SETUP.slice();
    if (o.noPick) labels[0] = 'A free call to choose the clinics';
    return `<ol class="setup${o.compact ? ' compact' : ''}"${o.id ? ` id="${o.id}"` : ''}>${labels.map((l, i) => {
      const st = o.status ? o.status[i] : '';
      const ln = o.lines && i > 0 ? o.lines[i] : null;
      const more = o.compact ? '' : i === 0 ? (o.detail || []).map((t) => `<p>${esc(t)}</p>`).join('') : ln === '' ? '' : `<p>${esc(ln != null ? ln : SETUP_NEXT[i])}</p>`;
      return `<li${['Now', 'Requested', 'Booked', 'Under way'].includes(st) || /^Stopped/.test(st) ? ' class="on"' : ''}><span class="setup-n" aria-hidden="true">${i + 1}</span><div><p class="setup-l">${esc(l)}</p>${st ? `<p class="setup-st">${esc(st)}</p>` : ''}${more}</div></li>`;
    }).join('')}</ol>`;
  }
  function timeline(stages) { return `<div class="questions"><h3>What happens next</h3><ol>${stages.map((t, i) => `<li><span>${i + 1}</span>${esc(t)}</li>`).join('')}</ol></div>`; }
  function viewD1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    if (postCall()) return toReceived();
    // While a request is live this form only changes it or cancels it, however the person got here.
    if (active() && P.change !== 'request') { P.change = 'request'; P.pickReturn = null; if (!P.d1.name) Object.assign(P.d1, clone(P.request.fields), { errs: {}, notSent: false, fails: 0 }); }
    const d = P.d1, e = d.errs, lock = d.sending, changeMode = P.change === 'request';
    const nobody = !r.quiet.length;
    const talkOnly = nobody && !pickCount(), noPick = !talkOnly && !pickCount();
    // An address already given for the emailed link fills the contact field, once.
    if (!d.contact && !d.contactFilled && P.copy.sent) { d.contact = P.copy.sent; d.contactFilled = true; }
    const stages = ['A person from Referral Health gets in touch within one business day of your request.', 'On the call, you talk through your report.', 'Afterwards, a written summary arrives by email.'];
    const steps1 = talkOnly ? '' : setupList({ noPick, status: [changeMode ? 'Requested' : 'Now', 'To come', 'To come'], detail: ['A person from Referral Health gets in touch within one business day of your request.', noPick ? 'On the call, you choose the clinics together and what one referral is worth to your practice.' : 'On the call, you confirm or change your first pick and what one referral is worth to your practice.', 'You talk through how much help suits your practice.', 'Afterwards, a written summary with the estimate arrives by email.'] });
    // Kept outside the request form, so the emailed-link form is never nested inside it.
    const notSent = d.notSent ? `<div class="alert" role="alert"><p class="a1 err">Request not sent</p><p>We could not send your request. Your details and first pick are still here. Try again.</p>${d.fails >= 2 ? `<p>${pickCount() ? 'Still not sending. Email your report and first pick so they are not lost.' : 'Still not sending. Email your report so it is not lost.'}</p><div class="mt16">${mailPattern({ opener: 'link', send: 'outline' })}</div>` : ''}</div>` : '';
    const updated = changeMode && P.updateLine ? `<p class="status" role="status">${esc(P.updateLine)}</p>` : '';
    const changeFail = changeMode && P.sendFail ? '<p class="err" role="alert">We could not send your change to Referral Health. It is kept here. Try again.</p>' : '';
    const cancelBox = P.confirmCancel ? `<div class="confirm" role="alertdialog" aria-labelledby="cc-h" aria-describedby="cc-b"><p class="strong" id="cc-h">Cancel your request?</p><p class="muted" id="cc-b">${talkOnly ? 'Nobody from Referral Health will call. Your report is kept, and you can ask for a free call again at any time.' : noPick ? 'Nobody from Referral Health will call, and Referral Health will not contact any clinics. Your report is kept.' : 'Nobody from Referral Health will call, and Referral Health will not contact these clinics. Your report and first pick are kept.'}</p><p class="acts">${link('Keep my request', 'keep-request')}${link('Cancel it', 'cancel-request')}</p></div>` : '';
    const primaryLabel = lock ? 'Sending…' : changeMode ? 'Save changes' : d.notSent ? 'Try again' : 'Ask for the free call';
    const back = changeMode ? [talkOnly ? 'Your call from Referral Health' : 'Your set-up', 'received'] : talkOnly || P.d1From === 'report' ? ['Your report', 'report'] : P.d1From === 'will-contact' ? ['Your practice will contact them', 'will-contact'] : P.d1From === 'not-now' ? [pickCount() ? 'Your report and first pick' : 'Your report', 'not-now'] : P.d1From === 'received' ? [pickCount() ? 'Your report and first pick' : 'Your report', 'received'] : ['Who contacts them', 'who'];
    return band({ screen: 'decision', title: changeMode ? (talkOnly ? 'Change your call request' : 'Change your request') : talkOnly ? 'A free call with Referral Health' : noPick ? 'Setting up Referral Health to contact referrers' : 'Setting up Referral Health to contact them', line: talkOnly ? 'Nobody has gone quiet, so there is no drop to value. The call is free.' : 'It takes three steps. The first is a free call with a person from Referral Health.', back })
      + `<div class="wrap page">${talkOnly ? '<p class="intro">Talk your report through with a person from Referral Health.</p>' : ''}<div class="split-even"><div>${talkOnly ? timeline(stages) : steps1}${talkOnly ? '' : `<div class="block">${fpLockup(noPick ? 'empty' : true)}</div>`}</div>
      <div>${updated}${notSent}<form class="form${notSent || updated ? ' mt40' : ''}" data-form="d1" novalidate aria-busy="${lock}">
        ${field({ id: 'd1-name', label: 'Your name', bind: 'P.d1.name', value: d.name, err: e.name, autocomplete: 'name', disabled: lock, live: 1 })}
        ${field({ id: 'd1-practice', label: 'Practice name', bind: 'P.d1.practice', value: d.practice, err: e.practice, autocomplete: 'organization', disabled: lock, live: 1 })}
        ${field({ id: 'd1-contact', label: 'Email or phone', bind: 'P.d1.contact', value: d.contact, err: e.contact, help: 'Used to reach you about this call.', disabled: lock, live: 1 })}
        <ul class="fold flush">${foldItem('Someone else should take the call', 'd1-someone', null, d.someone, () => `<div class="form">${field({ id: 'd1-other-name', label: 'Their name', bind: 'P.d1.otherName', value: d.otherName, disabled: lock })}${field({ id: 'd1-other-contact', label: 'Their email or phone', bind: 'P.d1.otherContact', value: d.otherContact, disabled: lock })}</div>`)}</ul>
        ${field({ id: 'd1-best', label: 'Best time to call (optional)', bind: 'P.d1.best', value: d.best, disabled: lock })}
        ${changeFail}
        <div class="mt16">${btn('primary', primaryLabel, null, { type: 'submit', busy: lock })}</div>
        ${changeMode ? (P.confirmCancel ? cancelBox : `<p>${link(talkOnly ? 'Cancel my call request' : 'Cancel my request', 'ask-cancel')}</p>`) : talkOnly ? `<p class="inline">${link('Not now', 'not-now')}<span class="small muted">Nothing is sent and nobody from Referral Health will call.</span></p>` : ''}
      </form></div></div>${footer()}</div>`;
  }
  const clinicLock = (head, sl) => `<div class="fp-lock"><div class="fp-head"><h3 class="h3">${esc(head)}</h3></div><div class="list">${sl.map((c) => `<div class="fp-row"><p class="strong">${esc(c.name)}</p>${c.all ? `<p class="small muted">${esc(c.people.length < c.all ? `${c.people.length} of ${plural(c.all, 'person', 'people')}` : plural(c.all, 'person', 'people'))}</p>` : ''}</div>`).join('')}</div></div>`;
  /* ---------- Endings ---------- */
  function viewD2() {
    if (P.request && P.request.cancelled && !P.request.stopped) { location.replace('#not-now'); return ''; }
    if (!P.request) { go('decision'); return ''; }
    const req = P.request.fields, r = rep();
    const nobody = !r.quiet.length;
    const talkOnly = nobody && !pickCount();
    const noPick = !talkOnly && !pickCount();
    const k = teamK(), ps = pStage(), post = postCall() || ps === 'stopped';
    const b = k && k.booking, bAt = b ? `${longDay(b.date)}, ${b.time}` : '', bBy = b ? String(b.channel).toLowerCase() : '';
    const heldDay = k && k.held ? longDay(k.held) : '', sentDay = k && k.sum.sent ? longDay(k.sum.sent.at) : '', fuDay = k && k.followupDue ? longDay(k.followupDue) : '';
    const missed = k && k.dnhCall ? longDay(k.dnhCall) : '';
    const confirmedNow = recConfirmed(k) && listShown(k);
    const heldLine = stillToConfirm(k) ? `Call held ${heldDay}. Your first pick is still to confirm.` : `Call held ${heldDay}.`;
    // The team's recorded stage sets the title, band and set-up list (decision 38).
    let title = talkOnly ? 'You’re done. Referral Health will call you.' : 'Set-up has started. Referral Health will call you.';
    let line = talkOnly ? 'There is nothing more to do. You can close this page.' : 'There is nothing more to do now. You can close this page.';
    let status = ['Requested', 'To come', 'To come'], lines = [null, null, null];
    let first = `A person from Referral Health gets in touch within one business day, on ${req.contact}.`;
    const what = k && k.dnhWhat;
    if ((ps === 'teamnotnow' || ps === 'noshow-notnow') && !P.levelAsk) {
      const s = pickSummary(r, P.picks), sl0 = k && k.held ? shortList(k) : [];
      const said = ps === 'teamnotnow' ? 'You told Referral Health to wait.' : what && what !== 'No-show' ? 'Your call did not go ahead.' : 'Referral Health could not reach you for your call.';
      // After a held call the call and the clinics still stand: coming back picks up at choosing a level (decision 44).
      const lock = sl0.length ? clinicLock(k.rec.status === 'Confirmed with the practice' ? 'Your confirmed clinics' : 'Your first pick · to confirm', sl0) : s.n ? fpLockup(false) : '';
      const again = ps === 'teamnotnow' && !talkOnly ? link('Talk to Referral Health about how much help you need', 'ask-level') : link(s.n ? 'Have Referral Health contact these clinics' : talkOnly ? 'Talk your report through with Referral Health' : 'Have Referral Health contact your quiet referrers', 'request-again');
      return band({ screen: 'received', title: lock ? 'Your report and clinics are yours to keep.' : 'Your report is yours to keep.', line: 'Nobody from Referral Health will contact you or these clinics.' })
        + `<div class="wrap page"><p>${esc(said)}</p><div class="mt40">${lock}</div><div class="next"><div class="inline slice-quiet">${link('View my report', 'go', 'report')}${again}${newerLink()}</div></div>${footer()}</div>`;
    }
    if (P.levelAsk && k && !k.levelAsked) {
      // Decision 44: the practice asks to choose a level; no second free call.
      const sl0 = shortList(k);
      return band({ screen: 'received', title: 'Pick up where you left off', line: 'Your call and your clinics still stand, so there is no second free call.' })
        + `<div class="wrap page"><div class="split-even"><div>${setupList({ noPick: false, status: ['Done', 'Next', 'To come'], detail: [heldLine], lines: [null, `Referral Health gets in touch within one business day, on ${req.contact}.`, null] })}
        ${P.levelFail ? '<p class="err mt24" role="alert">We could not send this to Referral Health. Nothing has changed. Try again.</p>' : ''}<div class="form-end mt40">${btn('primary', 'Ask for the follow-up call', 'level-send')}${link('Not now', 'level-cancel')}</div></div>
        <div>${sl0.length ? clinicLock(k.rec.status === 'Confirmed with the practice' ? 'Your confirmed clinics' : 'Your first pick · to confirm', sl0) : ''}</div></div>${footer()}</div>`;
    }
    if (ps === 'levelask') { title = 'Referral Health will call you about how much help you need.'; line = 'There is nothing more to do now.'; status = ['Done', 'Now', 'To come']; lines = [heldLine, `You asked ${longDay(k.levelAsked)}. Referral Health gets in touch within one business day, on ${req.contact}.`, null]; }
    if (ps === 'booked') { title = talkOnly ? 'Your call is booked.' : 'Set-up has started. Your call is booked.'; if (talkOnly) line = `${bAt}, by ${bBy}. There is nothing to do now.`; status[0] = 'Booked'; first = `Your call is booked for ${bAt}, by ${bBy}.`; }
    if (ps === 'dnh-follow' || ps === 'dnh-rebook') {
      // The line matches what happened: a move was agreed; a no-show or a call called off did not go ahead.
      const moved = what === 'Moved to another time';
      title = moved ? 'Your call is moving to another time.' : 'Your call did not go ahead.';
      line = ps === 'dnh-follow' ? `Referral Health will be in touch on ${fuDay}. There is nothing to do now.` : 'Referral Health will be in touch to find another time.';
      first = moved ? (ps === 'dnh-follow' ? `As agreed, Referral Health will find another time for your call and be in touch on ${fuDay}.` : 'As agreed, Referral Health will be in touch to find another time for your call.')
        : ps === 'dnh-follow' ? `Your call on ${missed} did not go ahead. Referral Health will be in touch on ${fuDay}.` : `Your call on ${missed} did not go ahead. Referral Health will be in touch to find another time.`;
    }
    if (ps === 'held') { title = 'Your call is done. Your summary comes next.'; line = 'There is nothing more to do now.'; status = ['Done', 'To come', 'To come']; lines = [`Call held ${heldDay}.`, 'After your summary arrives by email.', null]; }
    if (ps === 'summary') { title = 'Your summary is in your email.'; line = talkOnly ? 'There is nothing more to do now.' : `Choose how much help you need on the follow-up call on ${fuDay}, or reply to your summary email.`; status = ['Done', 'Now', 'To come']; lines = [heldLine, `Summary sent ${sentDay}. Referral Health follows up on ${fuDay}.`, null]; }
    if (ps === 'signed' || ps === 'signed-blocked' || ps === 'started') {
      const tier = k.level.tier, chosen = `Chosen ${longDay(k.level.at)}: ${tierScreen(tier, ps === 'signed-blocked' ? false : recConfirmed(k))}`;
      status = ['Done', 'Done', ps === 'started' ? 'Under way' : 'Now'];
      lines = [ps === 'signed-blocked' ? heldLine : `Call held ${heldDay}.`, chosen, ps === 'started' ? `Since ${longDay(k.job.started.at)}.` : ps === 'signed' ? `Starts by ${longDay(k.job.date)}. Only your confirmed clinics.` : 'Starts once your clinics are confirmed with you.'];
      title = ps === 'started' ? 'Referral Health is contacting your confirmed clinics.' : ps === 'signed' ? `Referral Health starts contacting your confirmed clinics by ${longDay(k.job.date)}.` : 'Referral Health starts once your clinics are confirmed.';
      line = ps === 'signed-blocked' ? 'Referral Health will confirm them with you first.' : 'There is nothing more to do now.';
    }
    if (ps === 'stopped') {
      const at = longDay(P.request.stoppedAt);
      title = 'You stopped the set-up.'; line = `Nobody from Referral Health will contact you or ${confirmedNow ? 'your confirmed clinics' : 'these clinics'}. Your report stays here.`;
      const done = k ? [!!k.held, !!k.level, !!(k.job && k.job.started)] : [false, false, false];
      const cur = done.indexOf(false);
      status = done.map((d, i) => (d ? 'Done' : i === cur ? `Stopped ${at}` : 'Will not start'));
      lines = [k && k.held ? `Call held ${heldDay}.` : null, k && k.level ? `Chosen ${longDay(k.level.at)}: ${tierScreen(k.level.tier, confirmedNow)}` : null, null].map((l, i) => (done[i] ? l : ''));
    }
    const stages = [first, 'On the call, you talk through your report.', 'Afterwards, a written summary arrives by email.'];
    if (talkOnly && post) { if (ps === 'held') { title = 'Your call is done. Your summary comes next.'; line = 'There is nothing more to do now.'; } }
    const detail = lines[0] != null ? [lines[0]] : [first, noPick ? 'On the call, you choose the clinics together and what one referral is worth to your practice.' : 'On the call, you confirm or change your first pick and what one referral is worth to your practice.', 'You talk through how much help suits your practice.', 'Afterwards, the person you spoke to emails you a written summary with the estimate.'];
    const list = talkOnly ? (post ? '' : timeline(stages)) : setupList({ noPick, status, detail, lines });
    // After the call the clinics are confirmed or not yet confirmed, and the pick can no longer change.
    const sl = k && k.rec && post ? shortList(k) : [];
    const shown = listShown(k), confirmed = shown && recConfirmed(k), fromCall = shown && sl.length;
    // Before the summary is sent the list is the practice's own first pick; the summary is the first place the call's result appears.
    const clinics = !post ? (pickCount() ? fpLockup(false) : '') : talkOnly ? ''
      : !fromCall && !confirmed ? (pickCount() ? fpLockup(false) : '')
      : `<div class="fp-lock"><div class="fp-head"><h3 class="h3">${confirmed ? 'Your confirmed clinics' : 'Your first pick · to confirm'}</h3></div><div class="list">${(confirmed || fromCall ? sl.map((c) => ({ name: c.name, meta: c.people.length < c.all ? `${c.people.length} of ${plural(c.all, 'person', 'people')}` : plural(c.all, 'person', 'people') })) : pickSummary(r, P.picks).clinics.map((c) => ({ name: c.name, meta: c.people.length ? (pickState(P.picks, c) === 'some' ? someOf(P.picks, c) : plural(c.people.length, 'person', 'people')) : '' }))).map((c) => `<div class="fp-row"><p class="strong">${esc(c.name)}</p>${c.meta ? `<p class="small muted">${esc(c.meta)}</p>` : ''}</div>`).join('')}</div></div>`;
    const rough = !talkOnly && !post ? `<div class="block${pickCount() ? '' : ' mt0'}"><h3>Optional</h3><p class="muted">If your report used Referral Health’s average, have a rough figure ready for what one referral is worth to your practice.</p></div>` : '';
    const stopBox = P.confirmStop ? `<div class="confirm mt24" role="alertdialog" aria-labelledby="st-h" aria-describedby="st-b"><p class="strong" id="st-h">Stop the set-up?</p><p class="muted" id="st-b">Referral Health will not follow up or contact ${confirmedNow ? 'your confirmed clinics' : 'these clinics'}. Your report stays here.</p>${P.stopFail ? '<p class="err" role="alert">We could not send this to Referral Health. Nothing has changed. Try again.</p>' : ''}<p class="acts">${link('Keep the set-up', 'keep-setup')}${link('Stop it', 'stop-setup')}</p></div>` : `<p class="mt24">${link('Stop the set-up', 'ask-stop')}</p>`;
    const canStop = postCall() && !talkOnly;
    const next = ps === 'stopped' ? `<div class="next"><div></div><div class="next-act slice-quiet">${link('View my report', 'go', 'report')}${newerLink()}</div></div>`
      : post ? ''
      : `<div class="next"><div><p class="muted">You can come back on this device to view your report or change your request.${linkSentTo() || (k && k.sum && k.sum.sent) ? ` ${comeBack(true)}` : ''}</p></div><div class="next-act slice-quiet">${link('View my report', 'go', 'report')}${link('Change my request', 'change-request')}</div></div>`;
    return band({ screen: 'received', title, line })
      + `<div class="wrap page">${P.updateLine && !post ? `<p class="status" role="status">${esc(P.updateLine)}</p>` : ''}<div class="split-even"><div>${list}${canStop ? stopBox : ''}</div>
      <div>${clinics}${rough}</div></div>
      ${next}${footer()}</div>`;
  }
  function viewN1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    if (active()) return toReceived();
    const s = pickSummary(r, P.picks);
    const talk = !r.quiet.length && !s.n;
    const again = s.n ? 'Have Referral Health contact these clinics' : talk ? 'Talk your report through with Referral Health' : 'Have Referral Health contact your quiet referrers';
    const againLine = s.n ? 'You can have Referral Health contact these clinics at any time, from here or from your report.' : talk ? 'You can talk your report through with Referral Health at any time, on a free call, from here or from your report.' : 'You can have Referral Health contact your quiet referrers at any time, from here or from your report.';
    return band({ screen: 'not-now', title: s.n ? 'You’re done. Your report and first pick are yours to keep.' : 'You’re done. Your report is yours to keep.', line: P.cancelledLine ? (talk ? 'Your call request is cancelled. Nobody from Referral Health will call.' : s.n ? 'Your set-up is cancelled. Nobody from Referral Health will call you or contact these clinics.' : 'Your set-up is cancelled. Nobody from Referral Health will call you or contact any clinics.') : s.n ? 'Nobody from Referral Health will contact you or these clinics.' : 'Nobody from Referral Health will contact you.' })
      + `<div class="wrap page">${s.n ? fpLockup(false) : ''}
        <p${s.n ? ' class="mt40"' : ''}>${againLine}</p><p class="mt8">${comeBack(false)}</p><p class="mt8">You can close this page.</p>
        <div class="mt40">${mailPattern({ opener: 'primary', send: 'primary', lead: true })}</div>
      <div class="next"><div class="inline slice-quiet">${link('View my report', 'go', 'report')}${link('Change my first pick', 'change-pick')}${link(again, 'request-again')}${newerLink()}</div></div>${footer()}</div>`;
  }
  /* =====================================================================
     REFERRAL HEALTH SIDE (peters-side-flow.md rev 2, screen-words pass 2b)
     ===================================================================== */
  const BASE = () => parseDT(D.peter.clock);
  // Seeded items keep their distance from the shown time (rule 5), counted in working time (8:30 am to 5:30 pm, Monday to Friday),
  // so every seeded date and due time moves together with the clock and stays inside working hours.
  const BIZ0 = 510, BIZN = 540;
  function bizIndex(ms) {
    const d = new Date(ms); let y = d.getFullYear(), mo = d.getMonth(), da = d.getDate(), wd = d.getDay();
    let off = d.getHours() * 60 + d.getMinutes() - BIZ0;
    if (wd === 0 || wd === 6) { da += wd === 6 ? 2 : 1; off = 0; }
    off = Math.max(0, Math.min(BIZN - 1, off));
    const days = Math.round((Date.UTC(y, mo, da) - Date.UTC(2026, 9, 26)) / 864e5);
    return (Math.floor(days / 7) * 5 + (days % 7)) * BIZN + off;
  }
  function fromBiz(i) { const days = Math.floor(i / BIZN), off = i - days * BIZN; return new Date(2026, 9, 26 + Math.floor(days / 5) * 7 + (days % 5), 8, 30 + off).getTime(); }
  // Untouched seeded items move by whole working days with the clock, so their times of day and the gaps between them stay as seeded.
  // (Shifting by minutes made due times disagree; whole days do not.)
  const liveD = () => { if (!S.clockMs) return 0; const days = Math.floor(bizIndex(now()) / BIZN) - Math.floor(bizIndex(BASE()) / BIZN); return days > 0 ? days * BIZN : 0; };
  const shiftBy = (ms, d) => (d ? fromBiz(bizIndex(ms) + d) : ms);
  const DAYRX = /\b(?:(Mon|Tue|Wed|Thu|Fri|Sat|Sun) )?(\d{1,2}) (Oct|Nov|Dec)(?:, (\d{1,2}:\d{2} [ap]m))?( 2026)?|\btoday, (\d{1,2}:\d{2} [ap]m)/g;
  // Shift every date in a seeded string by d working minutes. A date with no time sits at "anchor" (or the first shown time of day).
  function shiftText(str, d, anchor) {
    if (!str || !d) return str;
    return String(str).replace(DAYRX, (m, dn, dd, mon, tm, yr, todayT) => {
      if (todayT) { const ms = shiftBy(parseDT(`${fmtDay(BASE())}, ${todayT}`), d); return sameDay(ms, now()) ? `today, ${fmtTime(ms)}` : fmtDT(ms); }
      const ms = shiftBy(parseDT(`${dn || DAYS[new Date(2026, MONS.indexOf(mon), +dd).getDay()]} ${dd} ${mon}, ${tm || anchor || fmtTime(BASE())}`), d);
      if (tm) return fmtDT(ms) + (yr || '');
      if (!dn) { const x = new Date(ms); return `${x.getDate()} ${MONS[x.getMonth()]}`; }
      return fmtDay(ms) + (yr || '');
    });
  }
  // Sample events with a date and no time take the time of the event they sit with, so both land on the same day.
  const ANCHOR = { corella: '3:05 pm', pelican: '11:00 am', tidewater: '2:30 pm', mulga: '9:30 am' };
  const SEED_KEYS = ['received', 'claimed', 'attempts', 'nextAttempt', 'reached', 'booking', 'held', 'followupDue', 'outcome', 'row', 'last', 'next', 'history', 'statusOverride', 'closed'];
  // Untouched sample practices follow the clock; once someone acts on one, its sample dates stay where they were.
  function reseat() {
    const T = S.T; if (!T) return; const d = liveD();
    D.peter.practices.forEach((p) => { const pr = T.pr[p.id]; if (!pr || pr.touched || pr.delta === d) return; const f = seedPractice(p, d); SEED_KEYS.forEach((k) => { pr[k] = f[k]; }); if (f.sum.sent) pr.sum.sent = f.sum.sent; if (p.stage === 'followup' && pr.rec) pr.rec.nextDate = f.rec.nextDate; pr.delta = d; });
    // A seeded follow-up meant to be due is due on the shown day, never in the past (finding 16).
    D.peter.practices.forEach((p) => { const pr = T.pr[p.id]; if (p.stage !== 'followup' || !pr || pr.touched || !pr.followupDue) return; const td = fmtDay(now()); if (pr.followupDue !== td) { pr.followupDue = td; pr.outcome = { type: 'Follow-up due', date: td }; if (pr.rec) pr.rec.nextDate = `${td} 2026`; } });
    const H = T.hand; if (!H.holder && !H.released && !H.cannot && !H.stopped) H.delta = d;
  }
  const handD = () => liveD();
  const noYear = (s) => String(s || '').replace(/ \d{4}$/, '');
  const shortDT = (s) => { const ms = parseDT(s); return ms ? `${DAYS[new Date(ms).getDay()]} ${fmtTime(ms)}` : s; };
  const bookingMs = (b) => b ? parseDT(`${noYear(b.date)}, ${b.time}`) : null;
  // Levels of service (decision 42: every level includes contacting the clinics directly). Tier names are team side only (decision 34).
  const TIERS = ['Tier A', 'Tier B', 'Tier C'];
  const TIER_LINE = { 'Tier A': 'Contacting the clinics, plus social posts', 'Tier B': 'Contacting the clinics, social posts and a newsletter', 'Tier C': 'Contacting the clinics, social posts, a newsletter and visits' };
  const TIER_OPT = { 'Tier A': 'Tier A · Contact and social posts', 'Tier B': 'Tier B · Contact, posts and a newsletter', 'Tier C': 'Tier C · Contact, posts, newsletter and visits' };
  // Decision 43: a level is described by what Referral Health does, never by a name or a need label.
  const TIER_DOES = { 'Tier A': 'contacts your confirmed clinics and posts about you on social media', 'Tier B': 'contacts your confirmed clinics, posts about you on social media and emails a newsletter to your referrers and others who could refer to you', 'Tier C': 'contacts your confirmed clinics, posts about you on social media, emails a newsletter and visits the clinics in person' };
  // While the list is not confirmed, every sentence that names the clinics says so (content fixes 22 Dec, naming rule 4).
  const unconf = (s) => s.replace(/(contacts|Contacting) your confirmed clinics,?/, '$1 your clinics once they are confirmed,');
  const tierDoes = (t, c) => (c === false ? unconf(TIER_DOES[t]) : TIER_DOES[t]);
  const weDo = (t, c) => tierDoes(t, c).replace(/\bcontacts\b/, 'contact').replace(/\bposts\b/, 'post').replace(/\bemails\b/, 'email').replace(/\bvisits\b/, 'visit');
  const tierEmail = (t, c) => `We ${weDo(t, c)}.`;
  const tierScreen = (t, c) => `Referral Health ${tierDoes(t, c)}.`;
  const TIER_TALKED = { 'Tier A': 'Contacting your confirmed clinics and posting about you on social media.', 'Tier B': 'Contacting your confirmed clinics, posting about you on social media and emailing a newsletter to your referrers and others who could refer to you.', 'Tier C': 'Contacting your confirmed clinics, posting about you on social media, emailing a newsletter and visiting the clinics in person.' };
  const NEEDS = ['Time to contact the clinics', 'Being seen by referrers', 'Reaching more referrers', 'Talking face to face'];
  const DAYS_L = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayMs = (s) => (s && s !== 'earlier' ? parseDT(`${noYear(String(s).split(',')[0])}, 12:00 am`) : null);
  const fmtLong = (ms) => { const d = new Date(ms); return `${DAYS_L[d.getDay()]} ${d.getDate()} ${MONS_L[d.getMonth()]}`; };
  const longDay = (s) => { const ms = dayMs(s); return ms ? fmtLong(ms) : String(s || ''); };
  const shortD = (s) => { const ms = dayMs(s); if (!ms) return ''; const d = new Date(ms); return `${d.getDate()} ${MONS[d.getMonth()]}`; };
  const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const chanFor = (c) => (c && isEmail(c) ? 'Email' : 'Phone');
  // The request's people and contact (Kellaway only: seeded practices hold no request details).
  function reqInfo(pr) {
    const f = pr && pr.isK && P.request ? P.request.fields : null;
    if (!f) return null;
    const takes = f.someone && f.otherName ? f.otherName : f.name, takesC = f.someone && f.otherContact ? f.otherContact : f.contact;
    return { asked: f.name, askedC: f.contact, takes, takesC, best: f.best, diff: takes !== f.name };
  }
  const reqNames = (pr) => { const q = reqInfo(pr); return q ? (q.diff ? [q.takes, q.asked] : [q.takes]) : []; };
  const uniq = (a) => a.filter((v, i) => v && a.indexOf(v) === i);
  const splitNames = (s) => String(s || '').split(',').map((v) => v.trim()).filter((v) => v && v !== 'Not given');
  // What the practice chose (Home rows and the band lead line).
  function choiceLine(pr) {
    // Once the call has a shortlist, its count is the count; before that, the first pick's.
    const r = prReport(pr), n = pr.rec && pr.rec.short && Object.keys(pr.rec.short).length ? shortList(pr).length : pickSummary(r, prPicks(pr)).n;
    if (!r.quiet.length && !n) return 'Wants a call about the report';
    if (!n) return 'Wants Referral Health to contact clinics · none picked yet';
    return `Wants Referral Health to contact ${plural(n, 'clinic', 'clinics')}`;
  }
  const isTalk = (pr) => { const r = prReport(pr); return !r.quiet.length && !pickSummary(r, prPicks(pr)).n; };
  // The confirmed shortlist from record D.
  function shortList(pr) {
    const x = pr.rec, r = prReport(pr); if (!x) return [];
    return Object.keys(x.short).filter((n) => x.short[n].on).map((n) => { const c = r.byName[n] || { people: [] }; return { name: n, people: c.people.filter((p) => x.short[n].people[p.name] !== false).map((p) => p.name), all: c.people.length }; });
  }
  const confirmedN = (pr) => shortList(pr).length;
  function openingFor(pr) { return `Thank you for your time on ${pr.held && pr.held !== 'earlier' ? longDay(pr.held) : E.callDate}. Here is what we covered, in writing.`; }
  function emptySum(to) { return { to: to || '', opening: '', closing: E.closing, sending: false, sent: null, failed: false, toErr: '' }; }
  function attendeeOpts(pr) { return uniq(splitNames(pr.booking && pr.booking.attends).concat(reqNames(pr), (pr.rec && pr.rec.fpSel) || [])); }
  function newRecFor(pr) {
    const r = prReport(pr), picks = prPicks(pr);
    const short = {};
    r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c) && pickState(picks, c) !== 'off')).forEach((c) => { short[c.name] = { on: pickState(picks, c) !== 'off', people: Object.assign({}, (picks[c.name] || { people: {} }).people) }; });
    const fpSel = uniq(splitNames(pr.booking && pr.booking.attends).concat(pr.booking ? [] : reqNames(pr)));
    return { open: 'A', channel: pr.booking ? pr.booking.channel : 'Phone', fpSel, fpElse: false, fpOther: '', fromRH: pr.holder || S.T.signedIn,
      corr: [], corrPick: '', noCorr: true, count: String(r.count), countReason: '', value: '', notGiven: false, notGivenWhy: '', givenBy: '', givenOther: '', override: false, estimate: '', worked: '', said: false,
      short, status: '', needs: [], level: 'Not yet', talked: [], planNotes: '', questions: '', outcome: '', reason: '', nextStep: '', nextHolder: '', nextDate: '', jobHolder: '', jobDate: '', showErr: false, touched: {} };
  }
  const fpNames = (x) => (x.fpSel || []).concat(x.fpElse && x.fpOther && x.fpOther.trim() ? [x.fpOther.trim()] : []);
  const givenName = (x) => (x.givenBy === 'Someone else' ? (x.givenOther || '').trim() : x.givenBy);
  function sampleRec(pr, upto) {
    const x = newRecFor(pr), s = K.record, r = prReport(pr), p0 = D.peter.practices.find((p) => p.id === pr.id) || {};
    const who = pr.isK ? (attendeeOpts(pr).length ? attendeeOpts(pr) : reqNames(pr)) : [D.peter.seededAttendee];
    const value = p0.value || s.value;
    Object.assign(x, { channel: s.channel, fpSel: who.slice(), fromRH: pr.isK ? s.fromRH : (pr.holder || s.fromRH), corr: s.corrections.map((c) => ({ key: `${c.clinic} · ${c.person}`, type: c.type, note: c.note })), count: '32', countReason: s.countReason,
      value: String(value), givenBy: who[0] || '', worked: s.worked.replace(money(s.value), money(value)), said: true });
    s.shortlistAdded.forEach((n) => { const c = r.byName[n]; if (c) { x.short[n] = { on: true, people: {} }; c.people.forEach((p) => { x.short[n].people[p.name] = true; }); } });
    // On leave until the new year, so not on the shortlist (matches the correction "Ruby Sato is on leave").
    if (x.short['Bellbird Optical']) x.short['Bellbird Optical'].people['Ruby Sato'] = false;
    if (upto === 'all') Object.assign(x, { status: s.shortlistConfirmed, level: s.level, talked: s.talked.slice(), planNotes: s.planNotes, questions: s.questions, outcome: s.outcome, nextStep: s.nextStep, nextHolder: s.nextHolder, nextDate: s.nextDate });
    x.open = upto === 'all' ? '' : 'D';
    return x;
  }
  function seedPractice(p0, d) {
    const sx = (v, a) => shiftText(v, d, a || ANCHOR[p0.id]);
    const p = d ? Object.assign({}, p0, { received: sx(p0.received), claimed: sx(p0.claimed), attempts: (p0.attempts || []).map((a) => [sx(a[0])].concat(a.slice(1))), nextAttempt: sx(p0.nextAttempt), reached: sx(p0.reached),
      booking: p0.booking ? (() => { const x = sx(`${p0.booking.date}, ${p0.booking.time}`).split(', '); return Object.assign({}, p0.booking, { date: x[0], time: x[1] }); })() : null, held: sx(p0.held, fmtTime(BASE())),
      row: p0.row ? Object.assign({}, p0.row, { dueAt: sx(p0.row.dueAt), sub: sx(p0.row.sub) }) : p0.row, last: sx(p0.last), next: sx(p0.next), sent: sx(p0.sent, fmtTime(BASE())), status: sx(p0.status, fmtTime(BASE())), closedLine: sx(p0.closedLine, fmtTime(BASE())) }) : p0;
    // A follow-up meant to be due is due on the shown day, never in the past (sample data finding 16).
    const today = fmtDay(S && S.clockMs ? now() : BASE());
    const pr = { id: p.id, delta: d || 0, name: p.name, seed: true, holder: p.holder || null, received: p.received, claimed: p.holder ? { who: p.holder, at: p.claimed || '' } : null,
      attempts: (p.attempts || []).map((a) => a.slice()), nextAttempt: p.nextAttempt || null, reached: null, booking: p.booking || null, bookingSkipped: false, held: p.held || null,
      rec: null, recDone: null, sum: emptySum(''), cancelled: null, outcome: null, closed: p.closed ? (p.closedLine || p.status) : null, statusOverride: p.status || null,
      history: [], changed: p.changed ? { at: p.changed.at, added: (p.changed.added || []).slice(), removed: (p.changed.removed || []).slice(), people: [], items: [], ack: false } : null, area: 'Not checked', areaNote: '', isNew: false,
      log: { out: '', ch: 'Phone', next: 'Book the call', note: '', err: {} }, book: { date: '', time: '', channel: 'Phone', sel: [], else: false, other: '', err: {} }, editBooking: false,
      dnh: { open: false, what: '', next: '', note: '', date: '', reason: '', err: {} }, confirm: null, card: null, refs: {}, row: p.row, last: p.last, next: p.next, followupDue: p.stage === 'followup' ? today : null,
      level: null, job: null, tell: null, told: null, notNow: null, withdrew: null, fu: null };
    if (p.stage !== 'new' && p.stage !== 'claimed' && p.stage !== 'attempted' && p.stage !== 'closed') pr.reached = { at: '', channel: 'phone' };
    if (p.stage === 'booked' && p.reached) pr.reached = { at: p.reached, channel: 'phone' };
    // Seeded practices past a step without a sample date show that step as done, with no invented detail line.
    const past = ['record', 'summary', 'followup', 'closed'].includes(p.stage);
    if (past) { pr.claimed = pr.claimed || { who: p.holder, at: '' }; pr.reached = pr.reached || { at: '', channel: '' }; pr.bookedEarlier = !p.booking; pr.held = pr.held || 'earlier'; }
    if (p.stage === 'closed') { pr.rec = sampleRec(pr, 'all'); pr.recDone = { who: p.holder, at: '' }; pr.sum.sent = { at: '', to: '' }; pr.outcome = { type: p.status, date: '' }; pr.rec.level = 'Not yet'; if (p.level) { pr.rec.outcome = 'Follow-up due'; pr.level = { tier: p.level, at: '' }; } else pr.rec.outcome = 'Not now'; }
    if (p.stage === 'record') { pr.rec = sampleRec(pr, 'all'); (p.recordMissing || []).forEach((f) => { if (f === 'level') pr.rec.talked = []; if (f === 'nextHolder') pr.rec.nextHolder = ''; if (f === 'nextDate') pr.rec.nextDate = ''; }); pr.rec.nextStep = 'Follow-up call'; pr.rec.open = 'E'; }
    if (p.stage === 'summary' || p.stage === 'followup') { pr.rec = sampleRec(pr, 'all'); pr.rec.nextStep = 'Follow-up call'; pr.recDone = { who: p.holder, at: '' }; pr.sum = emptySum(p.summaryTo || ''); }
    if (p.stage === 'followup') { pr.sum.sent = { at: p.sent, to: '' }; pr.outcome = { type: 'Follow-up due', date: today }; pr.rec.nextDate = `${today} 2026`; pr.told = { what: 'Summary email', at: p.sent }; }
    if (pr.rec) pr.sum.opening = openingFor(pr);
    if (p.received) pr.history.push([p.received, 'Practice', 'Call request arrived from the practice']);
    if (p.claimed) pr.history.push([p.claimed, p.holder, 'Claimed']);
    (p.attempts || []).forEach((a) => pr.history.push([a[0], a[3], `Contact attempt: ${a[1].toLowerCase()} (${a[2]})`]));
    if (p.reached) pr.history.push([p.reached, p.holder, 'Contact attempt: reached (phone)']);
    if (p.changed) pr.history.push([p.changed.at, 'Practice', 'Changed: first pick']);
    return pr;
  }
  // Open jobs closed when the practice stops after the call (decision 38), kept for Undo.
  function doWithdraw(k, at) {
    const closed = [];
    if (k.followupDue) closed.push({ key: 'fu', job: 'Follow-up call', holder: (k.rec && k.rec.nextHolder) || k.holder, due: k.followupDue });
    if (k.job && !k.job.started) closed.push({ key: 'job', job: 'Start contacting the confirmed clinics', holder: k.job.holder, due: k.job.date, saved: clone(k.job) });
    k.withdrew = { at, closed, ack: false, fu: k.followupDue };
    k.followupDue = null; if (k.job && !k.job.started) k.job = null; k.tell = null; k.isNew = false; k.confirm = null;
    k.history.push([at, 'Practice', 'Practice stopped the set-up']);
  }
  function kellaway() {
    const T = S.T;
    if (!P.request) return null;
    if (!T.pr.kellaway) {
      T.pr.kellaway = Object.assign(seedPractice({ id: 'kellaway', name: D.practice.name, stage: 'new', received: K.received }), { seed: false, isNew: true, isK: true });
      const k = T.pr.kellaway, q = reqInfo(k);
      // Booking date and time are sample values; who attends comes from the request.
      k.book = { date: K.booking.date, time: K.booking.time, channel: K.booking.channel, sel: reqNames(k), else: false, other: '', err: {} };
      k.log.ch = chanFor(q && q.takesC);
    }
    const k = T.pr.kellaway;
    // A cancel is a cancel only before the call; stopping after the call is a withdrawal (decision 38).
    if (P.request.stopped && !k.withdrew) doWithdraw(k, P.request.stoppedAt || stamp(null));
    else if (P.request.cancelled && !P.request.stopped && !k.cancelled && !k.withdrew) { k.cancelled = P.request.cancelledAt || K.cancelled; k.isNew = false; k.history.push([k.cancelled, 'Practice', 'Call request cancelled by the practice']); }
    return T.pr.kellaway;
  }
  function allPractices() { const k = kellaway(); const T = S.T; const ids = D.peter.practices.map((p) => p.id); if (k) ids.splice(3, 0, 'kellaway'); return ids.map((id) => T.pr[id]).filter(Boolean); }
  function prReport(pr) { return pr.isK && P.request ? compute(P.request.ds) : compute(buildDataset('clean')); }
  function prValue(pr) { const v = pr.isK && P.request && P.request.value > 0 ? P.request.value : EST_DEFAULT; return { v, own: v !== EST_DEFAULT }; }
  const prValueLine = (pr, count) => { const { v, own } = prValue(pr); return `Estimate on their report: ${money(count * v)}, at ${money(v)} a referral, ${own ? 'their own figure' : 'Referral Health’s average'}.`; };
  function prPicks(pr) { if (pr.isK && P.request) return P.request.picks; const r = compute(buildDataset('clean')); return defaultPicks(r); }
  function prDue(pr) { return pr.isK ? nextBiz(parseDT(K.received)) : pr.row && pr.row.dueAt ? parseDT(pr.row.dueAt) : null; }
  // A practice that asks to pick up again is owed its follow-up call now, like a new request (decision 44).
  const fuDue = (pr) => { if (pr.levelAsked && !pr.level) return true; const d0 = dayMs(pr.followupDue); return d0 == null || d0 <= now(); };
  const openJobs = (pr) => !!(pr.followupDue || (pr.job && !pr.job.started));
  function stage(pr) {
    if (pr.withdrew && !openJobs(pr)) return 'withdrew';
    if (pr.cancelled) return 'cancelled';
    if (pr.tell) return 'tell';
    if (pr.closed) return 'closed';
    if (pr.job) return pr.job.started ? 'started' : 'job';
    if (pr.followupDue && pr.sum.sent) return fuDue(pr) ? 'followup' : 'sent';
    if (pr.followupDue && !pr.held) return fuDue(pr) ? 'followup' : 'fuwait';
    if (pr.sum.sent) return 'sent';
    if (pr.recDone) return 'summary';
    if (pr.held) return 'record';
    if (pr.booking && !pr.editBooking) return 'booked';
    if (pr.reached) return 'booking';
    if (pr.holder) return 'contact';
    return 'new';
  }
  const passed = (pr) => stage(pr) === 'booked' && bookingMs(pr.booking) && now() > bookingMs(pr.booking);
  // Cancelled after the booked time: the call may have happened (journey D, edge).
  const cancelPassed = (pr) => !!(pr.cancelled && pr.booking && !pr.held && bookingMs(pr.booking) && parseDT(pr.cancelled) > bookingMs(pr.booking));
  function statusOf(pr) {
    if (pr.withdrew) return 'Withdrew after the call';
    const st = stage(pr), fu = () => `Follow-up due ${shortD(pr.followupDue)}`;
    if (st === 'cancelled') return 'Cancelled by the practice';
    if (st === 'tell') return pr.tell.kind === 'noshow-follow' ? fu() : /^signed/.test(pr.tell.kind) ? 'Signed up' : 'Not now';
    if (st === 'closed') return pr.statusOverride || 'Not now';
    if (st === 'started') return 'Contacting started';
    if (st === 'job') return 'Signed up';
    if (st === 'followup' || st === 'fuwait') return fu();
    if (st === 'sent') return pr.followupDue ? fu() : pr.outcome ? pr.outcome.type : 'Call held';
    if (st === 'summary' || st === 'record') return 'Call held';
    if (st === 'booked') return 'Call booked';
    if (st === 'booking') return 'Contacted';
    return pr.attempts.length ? 'Contact attempted' : 'Call requested';
  }
  function flagsOf(pr) { const st = stage(pr); if (st === 'record') return [['Record not complete', 'owed']]; if (st === 'summary') return [['Summary not sent', pr.sum.failed ? 'failed' : 'owed']]; if (st === 'tell') return [['Tell the practice · not sent', 'owed']]; return []; }

  /* Record: done rules and the one "Still needed" list (A to F, item words from W5) */
  function recItems(pr) {
    const x = pr.rec, r = prReport(pr), nobody = !r.quiet.length, m = [];
    if (!x.channel) m.push(['A', 'r-ch', 'Channel', 'Channel: choose how the call was held']);
    if (!fpNames(x).length) m.push(['A', 'r-fp', 'From the practice', 'From the practice: add at least one person']);
    if (!x.fromRH.trim()) m.push(['A', 'r-frh', 'From Referral Health', 'From Referral Health: add at least one person']);
    if (!x.corr.length && !x.noCorr) m.push(['B', 'r-corr', 'Corrections', 'Corrections: add one, or choose No corrections']);
    if (!/^\d+$/.test(String(x.count).trim())) m.push(['B', 'r-count', 'Count used', 'Count used: enter the count']);
    else if (String(r.count) !== String(x.count).trim() && !x.countReason.trim()) m.push(['B', 'r-creason', 'Why the count differs', 'Why the count differs: give the reason']);
    if (!nobody) {
      if (x.notGiven) { if (!x.notGivenWhy.trim()) m.push(['C', 'r-ngw', 'Why it was not given', 'Why it was not given: add a short note']); }
      else {
        if (!/^\d+$/.test(String(x.value).replace(/[$,\s]/g, ''))) m.push(['C', 'r-value', 'Value per referral', 'Value per referral: enter the figure, or choose Not given']);
        if (!givenName(x)) m.push(['C', 'r-given', 'Given by', 'Given by: choose who gave the figure']);
        if (x.override && !x.worked.trim()) m.push(['C', 'r-worked', 'How it was worked', 'How it was worked: say how you reached this figure']);
        if (!x.said) m.push(['C', 'r-said', 'Said as an estimate', 'Tick this before the estimate is written down. If you did not say it on the call, tell the practice first, then tick.']);
      }
    }
    if (!x.status) m.push(['D', 'r-status', 'Shortlist status', 'Shortlist status: choose confirmed or not yet confirmed']);
    // Decision 45: no level is chosen on the call. F is a follow-up or not now.
    if (!x.outcome || x.outcome === 'Signed up') m.push(['F', 'r-outcome', 'Outcome', 'Outcome: choose one']);
    else if (x.outcome === 'Not now') { if (!x.reason.trim()) m.push(['F', 'r-reason', 'Reason', 'Reason: say why it is not now']); }
    else {
      if (!x.nextStep.trim()) m.push(['F', 'r-ns', 'Next step: what happens', 'Next step: what happens is missing']);
      if (!x.nextHolder.trim()) m.push(['F', 'r-nh', 'Next step: who holds it', 'Next step: who holds it is missing']);
      if (!x.nextDate.trim()) m.push(['F', 'r-nd', 'Next step: date', 'Next step: date is missing']);
    }
    return m;
  }
  // What the record still needs, as one plain clause (decision 24, replaces the word-for-word "Still needed" list).
  const CLAUSE = { 'r-ch': 'the channel', 'r-fp': 'who came from the practice', 'r-frh': 'who came from Referral Health', 'r-corr': 'corrections', 'r-count': 'the count used', 'r-creason': 'why the count differs', 'r-ngw': 'why the value was not given', 'r-value': 'the value per referral', 'r-given': 'who gave the value', 'r-worked': 'how the estimate was worked', 'r-said': 'that it was said as an estimate', 'r-status': 'the shortlist status', 'r-level': 'the level chosen', 'r-jh': 'who starts contacting', 'r-jd': 'when contacting starts', 'r-outcome': 'the outcome', 'r-reason': 'why it is not now' };
  function stillClause(pr) {
    const ids = recItems(pr).map((i) => i[1]);
    if (!ids.length) return 'Ready to complete.';
    const parts = ids.filter((id) => CLAUSE[id]).map((id) => CLAUSE[id]);
    const ns = ids.includes('r-ns'), nh = ids.includes('r-nh'), nd = ids.includes('r-nd');
    if (ns) parts.push(nh && nd ? 'the next step, who holds it and when' : nh ? 'the next step and who holds it' : nd ? 'the next step and when' : 'the next step');
    else if (nh || nd) parts.push(nh && nd ? 'who holds the next step and when' : nh ? 'who holds the next step' : 'when the next step is due');
    return `Still to add: ${parts.join(', ')}.`;
  }
  function secState(pr, L) {
    const x = pr.rec, items = recItems(pr).filter((i) => i[0] === L);
    if (!items.length) return 'done';
    const touchedBy = { A: x.channel || fpNames(x).length || x.fromRH, B: x.corr.length || x.noCorr, C: x.value || x.givenBy || x.notGiven, D: Object.keys(x.short).some((n) => x.short[n].on !== (pickState(prPicks(pr), prReport(pr).byName[n] || { name: n, people: [] }) !== 'off')), E: (x.needs || []).length || x.planNotes || x.questions, F: x.outcome || x.nextStep || x.nextHolder || x.nextDate || x.jobDate };
    return touchedBy[L] ? 'progress' : 'todo';
  }
  function recEst(pr) { const x = pr.rec; if (x.notGiven) return null; if (x.override && x.estimate) return toInt(String(x.estimate).replace(/[$,\s]/g, '')); const v = toInt(String(x.value).replace(/[$,\s]/g, '')), n = toInt(x.count); return x.value && /^\d+$/.test(String(x.count).trim()) && !isNaN(v) ? v * n : null; }

  /* Home rows, worked from each practice's state and the clock.
     Rank: 0 overdue, 1 due today at a time, 2 due today with no set time, 3 due a later day, 4 no due time. Within a rank, earliest first. */
  function dueFromAt(ms, n) {
    if (n > ms) { const mins = Math.round((n - ms) / 60000); if (mins >= 1440) { const d = Math.round(mins / 1440); return { kind: 'over', text: `Overdue ${plural(d, 'day', 'days')}` }; } const h = Math.floor(mins / 60), mi = mins % 60; return { kind: 'over', text: `Overdue by ${h} h ${mi} min` }; }
    return { kind: 'due', text: sameDay(ms, n) ? `Due ${fmtTime(ms)} today` : `Due ${fmtDay(ms)}, ${fmtTime(ms)}` };
  }
  function timedRow(what, ms, n, booked) {
    if (ms == null) return { what, rank: 4, meta: 'No due time' };
    if (n > ms) return { what, rank: 0, at: ms, meta: dueFromAt(ms, n).text };
    if (sameDay(ms, n)) return { what, rank: 1, at: ms, meta: booked ? `Today, ${fmtTime(ms)}` : dueFromAt(ms, n).text };
    return { what, rank: 3, at: ms, meta: booked ? fmtDT(ms) : dueFromAt(ms, n).text };
  }
  // A due date with no time: overdue once the day has passed, "no set time" on the day.
  function dayRow(what, day, n) {
    const d0 = parseDT(`${noYear(day)}, 12:00 am`);
    if (!d0) return { what, rank: 3, at: Infinity, meta: `Due ${noYear(day)}` };
    if (sameDay(d0, n)) return { what, rank: 2, at: d0, meta: 'Today, no set time' };
    if (d0 < n) { const t = new Date(n); t.setHours(0, 0, 0, 0); const k = Math.max(1, Math.round((t.getTime() - d0) / 864e5)); return { what, rank: 0, at: d0, meta: k >= 1 && (n - d0) >= 864e5 ? `Overdue ${plural(k, 'day', 'days')}` : dueFromAt(d0, n).text, day: fmtDay(d0) }; }
    return { what, rank: 3, at: d0, meta: `${fmtDay(d0)}, no set time` };
  }
  function rowFor(pr) {
    const st = stage(pr), n = now();
    let r = null, call = true;
    if (pr.withdrew && !pr.withdrew.ack) { r = { what: 'Withdrew after the call · to acknowledge', rank: 2, at: dayMs(pr.withdrew.at), meta: 'Today, no set time' }; call = false; }
    else if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) r = timedRow('First contact', prDue(pr), n);
    else if (st === 'contact' && pr.nextAttempt) r = timedRow('Next contact attempt', parseDT(pr.nextAttempt), n);
    else if (st === 'booking') r = { what: 'Book the call', rank: 4, meta: 'No due time' };
    else if (st === 'booked') { const ms = bookingMs(pr.booking); r = ms == null ? { what: 'Call booked', rank: 3, at: Infinity, meta: `${noYear(pr.booking.date)}, ${pr.booking.time}` } : timedRow(passed(pr) ? 'Call time has passed' : sameDay(ms, n) ? 'Call today' : 'Call booked', ms, n, true); }
    else if (st === 'record') r = { what: 'Record not complete', sub: stillClause(pr), rank: 4, meta: 'No due time' };
    else if (st === 'summary') r = { what: 'Summary not sent', sub: pr.held && pr.held !== 'earlier' ? `Call held ${noYear(pr.held).split(',')[0]}` : '', rank: 4, meta: 'No due time' };
    else if (st === 'followup' && pr.levelAsked && !pr.level) r = timedRow('Follow-up call · the practice asked to pick up again', parseDT(pr.levelDue), n);
    else if (st === 'followup') r = dayRow('Follow-up call due', pr.followupDue, n);
    else if (st === 'tell') { r = { what: 'Tell the practice · not sent', rank: 4, meta: 'No due time' }; call = false; }
    else if (st === 'job') {
      const j = pr.job; call = false;
      r = dayRow(j.blocked ? 'Start contacting the confirmed clinics · Blocked: shortlist not confirmed' : 'Start contacting the confirmed clinics', j.date, n);
      if (!j.blocked) r.sub = `${plural(confirmedN(pr), 'confirmed clinic', 'confirmed clinics')} · ${pr.level.tier}: ${TIER_LINE[pr.level.tier]} · ${j.holder} · by ${noYear(j.date)}`;
    }
    if (!r) return null;
    return Object.assign(r, { id: pr.id, practice: pr.name, choice: call ? choiceLine(pr) : '', holder: st === 'job' ? pr.job.holder : pr.holder, mark: pr.changed && !pr.changed.ack ? 'Changed' : pr.isNew ? 'New' : '' });
  }
  function handRow() {
    const H = S.T.hand; if (H.released || H.cannot || H.stopped) return null;
    return Object.assign(timedRow('Hand check', shiftBy(parseDT(D.peter.handCheck.dueAt), handD()), now()), { id: 'hand', sub: `${D.peter.handCheck.files.length} files. Practice not known.`, practice: '', holder: H.holder, mark: '' });
  }
  function homeRows() {
    const T = S.T; if (T.empty) return [];
    const rows = allPractices().map(rowFor).filter(Boolean);
    const h = handRow(); if (h) rows.push(h);
    const order = D.peter.rowOrder, ord = (x) => (order.indexOf(x.id) < 0 ? 6.5 : order.indexOf(x.id)), at = (x) => (x.at == null ? Infinity : x.at);
    rows.sort((a, b) => (a.rank - b.rank) || ((at(a) - at(b)) || 0) || (ord(a) - ord(b)));
    return rows;
  }
  function nextItem(exceptId) {
    const me = S.T.signedIn;
    const r = homeRows().find((x) => x.id !== exceptId && (!x.holder || x.holder === me));
    if (!r) return null;
    const what = r.id === 'hand' ? 'Hand check' : `${r.practice}, ${lowerFirst(r.what.split(' · ')[0])}`;
    return { label: `Next: ${what}`, id: r.id };
  }
  // Endings put the way on at the end of the stage panel: the next owed item, or Home.
  const nextBtn = (exceptId, onInk) => { const n = nextItem(exceptId); return n ? btn('primary', n.label, 'open-row', { arg: n.id, onInk }) : btn('primary', 'Back to Home', 'go', { arg: 'home', onInk }); };
  /* ---------- Referral Health band (proof): wordmark, Home, search, who is signed in. Then one point, quiet secondaries, at most one primary. ---------- */
  function peterBand(o) {
    const back = o.back ? `<a class="back" href="#home" data-act="back" data-arg="${o.back[1]}">${ic('arrow-left')}${esc(o.back[0])}</a>` : '';
    return `<header class="band"><div class="wrap"><div class="nav"><div class="nav-left"><span class="wordmark">Referral Health</span><a class="home" href="#home">Home</a><a class="home" href="#posts">Posts</a>
      <label class="search">${ic('search')}<span class="sr">Find a practice by name</span><input id="psearch" type="search" placeholder="Find a practice by name" data-bind="T.psearch" data-live="1" value="${esc(S.T.psearch)}" autocomplete="off"></label></div><span class="signed">Signed in as ${esc(S.T.signedIn)}</span></div>
      <div class="band-head"><div>${back}<h1 id="main-h" tabindex="-1" class="title">${esc(o.title)}</h1>${o.lead ? `<p class="band-lead">${esc(o.lead)}</p>` : ''}${o.sub ? `<p class="band-sub">${o.sub}</p>` : ''}</div>${o.primary ? `<div class="band-act">${o.primary}</div>` : ''}</div></div></header>`;
  }
  const backFrom = () => (S.T.from === 'all' ? ['All practices', 'all-practices'] : ['Needs action', 'home']);
  const confirmLine = (c, act) => (c ? `<p class="status" role="status"><span>${esc(c.text)}</span>${c.undo ? link('Undo', act || 'undo') : ''}</p>` : '');

  /* ---------- W1 Home (proof) ---------- */
  // The band line: how many are overdue and who holds them, then how many are owed in all. Worked from the live rows.
  function homeLead(all) {
    if (!all.length) return 'Nothing owed right now';
    const tail = ` · ${all.length} owed in all`;
    const over = all.filter((r) => r.rank === 0);
    if (!over.length) return `Nothing overdue${tail}`;
    const by = {}; over.forEach((r) => { const h = r.holder || ''; by[h] = (by[h] || 0) + 1; });
    const ks = Object.keys(by);
    if (ks.length === 1) { const who = ks[0] ? `with ${ks[0]}` : 'unassigned'; return `${over.length} overdue, ${over.length === 1 ? '' : over.length === 2 ? 'both ' : 'all '}${who}${tail}`; }
    return `${over.length} overdue: ${ks.map((h) => (h ? `${h} ${by[h]}` : `unassigned ${by[h]}`)).join(', ')}${tail}`;
  }
  // All practices, next step: short, from live state and the clock.
  function nextShort(pr) {
    const st = stage(pr), n = now();
    const when = (ms) => (sameDay(ms, n) ? `today, ${fmtTime(ms)}` : fmtDT(ms));
    const timed = (label, ms) => (ms == null ? { text: label } : n > ms ? { text: `${label} · overdue`, over: true } : { text: `${label} · ${when(ms)}` });
    if (['cancelled', 'closed', 'withdrew', 'started'].includes(st)) return { text: '' };
    if (st === 'tell') return { text: 'Tell the practice' };
    if (st === 'job') { const d = dayRow('', pr.job.date, n); return pr.job.blocked ? { text: 'Start contacting · blocked' } : d.rank === 0 ? { text: 'Start contacting · overdue', over: true } : { text: `Start contacting · ${d.rank === 2 ? 'today' : noYear(pr.job.date)}` }; }
    if (st === 'fuwait' || (st === 'sent' && pr.followupDue)) return { text: `Follow-up call · ${noYear(pr.followupDue)}` };
    if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) return timed('First contact', prDue(pr));
    if (st === 'contact') return timed('Next attempt', parseDT(pr.nextAttempt));
    if (st === 'booking') return { text: 'Book the call' };
    if (st === 'booked') { const ms = bookingMs(pr.booking); return passed(pr) ? { text: 'Mark call as held · time has passed', over: true } : { text: `Call · ${ms ? when(ms) : `${noYear(pr.booking.date)}, ${pr.booking.time}`}` }; }
    // No set due time for these steps, so no day is named (same rule as Needs action).
    if (st === 'record') return { text: 'Complete record' };
    if (st === 'summary') return { text: 'Send summary' };
    if (st === 'followup') { const d = dayRow('', pr.followupDue, n); return d.rank === 0 ? { text: 'Follow-up call · overdue', over: true } : { text: `Follow-up call · ${d.rank === 2 ? 'today' : noYear(pr.followupDue)}` }; }
    return { text: '' };
  }
  function naRow(r) {
    const title = r.practice || r.what, line = r.practice ? (r.choice ? `${r.choice} · ${r.what}` : r.what) : r.sub, sub = r.practice ? r.sub : '';
    const href = r.id === 'hand' ? '#hand-check' : `#practice-${r.id}`;
    const meta = r.rank === 0 ? `<span class="overdue">${esc(r.meta)}</span>` : esc(r.meta);
    const holder = r.holder ? `<p class="meta who-holds">${esc(r.holder)}</p>` : `<p class="meta holder"><span class="muted">Unassigned</span>${link('Claim', 'claim-row', r.id, 'claim')}</p>`;
    return `<div class="row na-row linked"><p class="meta${r.rank === 4 ? ' muted' : ''}">${meta}</p><div class="what"><p class="practice"><a class="row-link" href="${href}" data-from="needs" aria-label="${esc(title)}, ${esc(line)}">${esc(title)}</a>${r.mark ? `<span class="mark">${esc(r.mark)}</span>` : ''}</p>${line ? `<p>${esc(line)}</p>` : ''}${sub ? `<p class="muted">${esc(sub)}</p>` : ''}</div>${holder}${chev()}</div>`;
  }
  function apRow(p) {
    const n = nextShort(p);
    return `<div class="row ap-row linked"><p class="practice"><a class="row-link" href="#practice-${p.id}" data-from="all">${esc(p.name)}</a></p><div class="meta"><p>${esc(statusOf(p))}</p>${flagsOf(p).map(([l]) => `<p>${esc(l)}</p>`).join('')}</div><p class="meta${p.holder ? '' : ' muted'}">${esc(p.holder || 'Unassigned')}</p><p class="meta${n.text ? '' : ' muted'}">${n.over ? `<span class="overdue">${esc(n.text)}</span>` : esc(n.text || 'None')}</p>${chev()}</div>`;
  }
  function viewHome() {
    const T = S.T, all = homeRows();
    let rows = all;
    if (T.pf === 'Mine') rows = rows.filter((r) => r.holder === T.signedIn);
    if (T.pf === 'Unassigned') rows = rows.filter((r) => !r.holder);
    const tabs = `<div class="tabs" role="radiogroup" aria-label="Show">${['Mine', 'Everyone', 'Unassigned'].map((f) => `<button type="button" role="radio" aria-checked="${T.pf === f}" class="${T.pf === f ? 'on' : ''}" data-act="pf" data-arg="${f}">${f}</button>`).join('')}</div>`;
    const na = rows.length ? `<div class="list">${rows.map(naRow).join('')}</div>`
      : `<div class="list"><p class="empty">${allPractices().length || !T.empty ? 'Nothing owed right now.' : 'Nothing has come in yet. Call requests and hand checks will show here.'}</p></div>`;
    const waiting = !P.request && !T.empty ? `<p class="small muted mt16">${esc(W.waitingForRequest)}</p>` : '';
    let prs = allPractices();
    if (!T.pclosed) prs = prs.filter((p) => !['closed', 'cancelled', 'withdrew', 'started'].includes(stage(p)) && !['Not now', 'Cancelled by the practice'].includes(statusOf(p)) && !(stage(p) === 'closed' && statusOf(p) === 'Signed up'));
    if (T.pstatus !== 'All statuses') prs = prs.filter((p) => statusOf(p).startsWith(T.pstatus));
    if (T.psearch.trim()) prs = prs.filter((p) => p.name.toLowerCase().includes(T.psearch.trim().toLowerCase()));
    const statuses = ['All statuses', 'Call requested', 'Contact attempted', 'Contacted', 'Call booked', 'Call held', 'Follow-up due', 'Signed up', 'Contacting started', 'Not now', 'Withdrew after the call', 'Cancelled by the practice'];
    return peterBand({ title: 'Needs action', lead: homeLead(all) })
      + `<div class="wrap page"><section class="section" aria-label="Needs action list">${T.homeLine ? `<p class="status" role="status">${esc(T.homeLine)}</p>` : ''}${confirmLine(T.rowConfirm, 'undo-row')}${tabs}${na}${waiting}</section>
      <section class="section" id="all-practices" aria-labelledby="ap-h"><div class="section-head"><h2 class="h2" id="ap-h">All practices</h2><div class="controls"><label class="select"><span class="sr">Status</span><select id="pstatus" data-bind="T.pstatus" data-live="1">${statuses.map((v) => `<option${v === T.pstatus ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>${ic('chevron-down')}</label><label class="tick-label">${tick(T.pclosed ? 'on' : 'off', 'pclosed', '1', 'Show signed up, not now and cancelled')}Show signed up, not now and cancelled</label></div></div>
        <div class="row ap-row ap-head"><p>Practice</p><p>Status</p><p>Holder</p><p>Next step</p><span></span></div>${prs.map(apRow).join('')}</section>
      <section class="section reports"><p class="lead">Reports made</p><div><p>${esc(D.peter.reportsMade)}</p><p class="small muted">Reports built with no call request. We hold the count only. No names. No follow-up.</p></div></section></div>`;
  }

  /* ---------- W2 Hand check (derived: practice-page anatomy) ---------- */
  function viewHand() {
    const T = S.T, H = T.hand, HC = D.peter.handCheck;
    const ended = H.released || H.cannot || H.stopped;
    const left = HC.problems.filter((p) => !H.settled[p.id]).length;
    let primary;
    if (ended) primary = nextBtn('hand', true);
    else if (!H.holder) primary = btn('primary', 'Claim', 'hand-claim', { onInk: true });
    else primary = btn('primary', H.releasing ? 'Releasing…' : 'Release report', 'hand-release', { disabled: !!left, busy: H.releasing, onInk: true, describedby: left ? 'hand-left' : undefined });
    const dueMs = shiftBy(parseDT(HC.dueAt), handD()), due = dueFromAt(dueMs, now());
    const lead = H.released ? `Report link sent at ${fmtTime(parseDT(H.released))}`
      : H.cannot ? `Closed as cannot be used at ${fmtTime(parseDT(H.cannot))}`
      : H.stopped ? `Files removed at ${fmtTime(parseDT(H.stopped))}`
      : due.kind === 'over' ? `Report to the practice ${due.text.toLowerCase()}` : `Report due to the practice by ${fmtTime(dueMs)} ${sameDay(dueMs, now()) ? 'today' : fmtDay(dueMs)}`;
    const firstLeft = HC.problems.find((p) => !H.settled[p.id]);
    const leftLink = !ended && H.holder && left ? `<span class="sub-links"><a href="#hand-check" data-act="jump" data-arg="prob-${firstLeft.id}" id="hand-left">${left === 1 ? '1 problem left to settle' : `${left} problems left to settle`}</a></span>` : '';
    const sub = `Received ${esc(shiftText(HC.received, handD()))} · ${HC.files.length} files · ${esc(H.holder || 'Unassigned')}${leftLink}`;
    const probs = HC.problems.map((p, i) => {
      const done = H.settled[p.id];
      const ctrl = ended || done ? '' : p.settle === 'leave' ? `<p>${link('Leave this file out', 'hand-settle', p.id + ':leave')}</p>`
        : `<div class="inline bottom">${select({ id: 'hand-month', label: 'Month', prompt: 'Choose the month', options: p.options, value: H.monthPick, bind: 'T.hand.monthPick', style: 'flex:0 1 280px' })}${link('Leave this file out', 'hand-settle', p.id + ':leave')}</div>`;
      return `<div class="prob-row" id="prob-${p.id}"><p class="pt"><span>${i + 1}</span><span>${esc(p.text)}</span>${done ? '<span class="small">Settled</span>' : ''}</p>${done ? `<p class="small muted">${esc(done)}</p>${ended ? '' : `<p>${link('Change', 'hand-unsettle', p.id)}</p>`}` : ctrl}</div>`;
    }).join('');
    const fileRows = `<div class="hf-row head"><span>File</span><span>Month found</span><span>Clinics</span><span>People</span></div>${HC.files.map((f) => `<div class="hf-row"><span class="strong">${esc(f.name)}</span><span>${f.month ? esc(f.month) : (() => { const pb = HC.problems.find((x) => x.text.startsWith(f.name)), st = pb && H.settled[pb.id]; return st ? esc(st.replace(/^Month: /, '')) : `<span class="warn">${esc(f.monthProblem)}</span>`; })()}</span><span>${f.clinics == null ? '' : f.clinics}</span><span>${f.people == null ? '' : f.people}</span></div>`).join('')}`;
    const result = `<div><h2 class="h3">${ended ? 'What the practice got' : 'What the practice will get'}</h2><div class="mt8">${!left ? HC.result.map((l, i) => `<p class="${i ? 'mt4' : 'strong'}">${esc(l)}</p>`).join('') : '<p class="muted">Not worked out yet. Settle the problems first.</p>'}</div></div>`;
    const actions = ended ? '' : `<div class="block"><p>${link('Cannot be used', 'hand-cannot')}</p>
        ${H.cannotOpen ? `<div class="form mt16">${select({ id: 'hand-reason', label: 'Choose a reason', options: [''].concat(HC.reasons), value: H.reason, bind: 'T.hand.reason' })}${H.reason ? `<p>${btn('secondary', 'Cannot be used', 'hand-cannot-send')}</p>` : ''}</div>` : ''}
        <p class="mt16">${link(H.holder === 'Maria' ? 'Hand to Peter' : 'Hand to Maria', 'hand-to-other')}</p>
        ${H.stopOpen ? `<div class="confirm mt16"><p>Deletes these files from the workspace and tells the practice why, with a link to start again. Logged without the files.</p><p class="acts">${link('Stop and remove (patient details)', 'hand-stop-go', null, 'problem')}${link('Cancel', 'hand-stop')}</p></div>` : `<p class="mt16">${link('Stop and remove (patient details)', 'hand-stop', null, 'problem')}</p>`}</div>`;
    return peterBand({ title: 'Hand check', back: ['Needs action', 'home'], lead, sub, primary })
      + `<div class="wrap page">${confirmLine(H.confirm, 'hand-undo')}${ended ? `<p class="lead mb40" role="status">${H.released ? 'The report link went to the practice. This hand check is done. The email address is not kept.' : H.cannot ? 'The practice was told why, with a link to start again. This hand check is done.' : 'The practice was told why. This hand check is done.'}</p>` : ''}<div class="split"><div class="stack64">${H.released || H.stopped ? '' : `<div><h2 class="h3">Where the link will go</h2><p class="mt8">${esc(HC.masked)}. For sending this report only. Not kept after release.</p><p class="small muted mt8">Practice not known. A practice is named here only once it requests a call.</p></div>`}
        <section><h2 class="h2">Files received</h2><div class="mt24">${fileRows}</div></section>
        ${H.stopped ? '' : `<section><h2 class="h2">Problems to settle (${HC.problems.length})</h2><div class="list mt24">${probs}</div></section>`}</div>
      <aside>${H.stopped ? '' : result}${actions}</aside></div></div>`;
  }
  /* ---------- W3 Practice page (proof): band with the next fact, tracker, body and facts. One primary, on the band. ---------- */
  const AREA = { 'Not checked': 'Not checked', 'No clash': 'No other practice nearby is working these clinics', 'Possible clash': 'Another practice nearby may be working these clinics' };
  const refOpen = (pr, key) => (pr.refs[key] === undefined ? stage(pr) === 'new' && ['request', 'history'].includes(key) : !!pr.refs[key]);
  // Next step without a time: the time appears only in the band and the tracker.
  function nextFact(pr) {
    const st = stage(pr);
    if (['cancelled', 'closed', 'withdrew', 'started'].includes(st)) return '';
    if (st === 'tell') return `Tell the practice · ${pr.holder}`;
    if (st === 'job') return `Start contacting the confirmed clinics · ${pr.job.holder} · ${noYear(pr.job.date)}`;
    if (st === 'record') return `Complete record · ${pr.holder || pr.rec.fromRH}`;
    if (st === 'summary') return `Send summary · ${pr.holder || pr.rec.fromRH}`;
    if (pr.followupDue) return `Follow-up call · ${(pr.rec && pr.rec.nextHolder) || pr.holder} · ${noYear(pr.followupDue)}`;
    if (pr.rec) return pr.rec.nextStep && pr.rec.nextHolder && pr.rec.nextDate ? `${pr.rec.nextStep} · ${pr.rec.nextHolder} · ${noYear(pr.rec.nextDate)}` : '';
    if (!pr.holder) return '';
    if (st === 'booked') return `Call · ${pr.holder}`;
    if (st === 'booking') return `Book the call · ${pr.holder}`;
    if (pr.nextAttempt) return `Next contact attempt · ${pr.holder}`;
    return `First contact · ${pr.holder}`;
  }
  // The band's due line for this practice, worked from its state and the clock.
  function pageLead(pr) {
    const st = stage(pr), n = now();
    const dueLine = (label, ms) => (n > ms ? `${label} ${dueFromAt(ms, n).text.toLowerCase()}` : `${label} due ${sameDay(ms, n) ? `${fmtTime(ms)} today` : fmtDT(ms)}`);
    if (st === 'withdrew' || st === 'closed' || st === 'started' || st === 'tell') return '';
    if (st === 'cancelled') return cancelPassed(pr) ? `Cancelled by the practice ${noYear(String(pr.cancelled).split(',')[0])}. The booked time had passed.` : `Request cancelled ${noYear(String(pr.cancelled).split(',')[0])}, before the call. Do not contact the practice or its clinics.`;
    if (st === 'job') { if (pr.job.blocked) return 'Blocked: shortlist not confirmed'; const d = dayRow('', pr.job.date, n); return d.rank === 0 ? `Start contacting ${d.meta.toLowerCase()}` : `Start contacting by ${d.rank === 2 ? 'today' : noYear(pr.job.date)}`; }
    if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) { const ms = prDue(pr); return ms ? dueLine('First contact', ms) : 'First contact'; }
    if (st === 'contact') return dueLine('Next contact attempt', parseDT(pr.nextAttempt));
    if (st === 'followup') { const d = dayRow('', pr.followupDue, n); return d.rank === 0 ? `Follow-up call ${d.meta.toLowerCase()} · due ${d.day}` : `Follow-up call due ${d.rank === 2 ? 'today' : noYear(pr.followupDue)}`; }
    if (st === 'fuwait') return `Follow-up call due ${noYear(pr.followupDue)}`;
    if (st === 'booking') return 'Book the call';
    if (st === 'booked') {
      const b = pr.booking, ms = bookingMs(b);
      if (passed(pr)) return `Call time passed · booked ${noYear(b.date)}, ${b.time}`;
      const at = ms ? (sameDay(ms, n) ? `today at ${fmtTime(ms)}` : `${fmtDay(ms)} at ${fmtTime(ms)}`) : `${noYear(b.date)}, ${b.time}`;
      return `Call ${at} · ${String(b.channel).toLowerCase()}`;
    }
    if (st === 'record') { const k = new Set(recItems(pr).map((i) => i[0])).size; return k ? `Record not complete · ${plural(k, 'section', 'sections')} to do` : 'Record ready to complete'; }
    if (st === 'summary') return pr.sum.failed ? 'Summary not sent. Draft kept.' : 'Summary not sent';
    if (st === 'sent') return pr.followupDue ? `Follow-up call due ${noYear(pr.followupDue)}` : '';
    return '';
  }
  // Tracker: eight steps in the practice's three set-up steps (talk-only shows step 1 only). One line on a phone.
  const TGROUPS = [['Set-up step 1, the call', 6], ['Step 2', 1], ['Step 3', 1]];
  function tracker(pr) {
    const st = stage(pr), talk = isTalk(pr), N = talk ? 6 : 8;
    const day = (s) => (s && s !== 'earlier' ? noYear(String(s).split(',')[0]) : '');
    const bookedAt = (pr.history.find((h) => /^Call booked/.test(h[2])) || [])[0];
    const b = pr.booking, n = now();
    const defs = [
      ['Claimed', pr.claimed ? day(pr.claimed.at) : ''],
      ['Contacted', pr.reached ? day(pr.reached.at) : ''],
      ['Booked', pr.bookingSkipped ? 'Not needed' : day(bookedAt)],
      ['Call held', day(pr.held)],
      ['Record', pr.recDone ? day(pr.recDone.at) : ''],
      ['Summary sent', pr.sum.sent ? day(pr.sum.sent.at) : ''],
      ['Level chosen', pr.level ? day(pr.level.at) : ''],
      ['Contacting started', pr.job && pr.job.started ? day(pr.job.started.at) : '']
    ].slice(0, N);
    const doneFlags = [!!pr.claimed, !!pr.reached, !!(pr.booking || pr.bookingSkipped || pr.bookedEarlier) && !pr.editBooking, !!pr.held, !!pr.recDone, !!pr.sum.sent, !!pr.level, !!(pr.job && pr.job.started)].slice(0, N);
    const first = doneFlags.indexOf(false);
    const frozen = ['cancelled', 'closed'].includes(st);
    const stopped = st === 'withdrew' ? first : -1;
    const curIdx = frozen || stopped >= 0 ? -1 : first;
    const lineOf = (i) => {
      const done = doneFlags[i];
      if (i === stopped) return [`Stopped ${day(pr.withdrew.at)}`, true];
      if (done) return [defs[i][1], false];
      if (i === curIdx && i === 3 && b) { const ms = bookingMs(b); return passed(pr) ? ['Time has passed', true] : [ms ? (sameDay(ms, n) ? `Today, ${fmtTime(ms)}` : fmtDT(ms)) : `${noYear(b.date)}, ${b.time}`, false]; }
      if (i === curIdx && i === 7 && pr.job) return [pr.job.blocked ? 'Blocked' : `By ${day(pr.job.date)}`, !!pr.job.blocked];
      return ['', false];
    };
    let gi = 0, gEnd = 0;
    const items = defs.map(([nm], i) => {
      let grp = '';
      if (i === gEnd && gi < TGROUPS.length) { grp = `<span class="sr">${esc(TGROUPS[gi][0])}: </span>`; gEnd += TGROUPS[gi][1]; gi++; }
      const done = doneFlags[i], cur = i === curIdx || i === stopped, [l, warn] = lineOf(i);
      return `<li class="${done ? '' : cur ? 'current' : 'later'}"${cur ? ' aria-current="step"' : ''}><p class="t">${grp}${nm}</p>${l ? `<p class="${warn ? 'warn' : 'muted'}">${esc(l).replace(/ (am|pm)$/, '&nbsp;$1')}</p>` : ''}<span class="sr">${done ? 'done' : cur ? 'current' : 'to come'}</span></li>`;
    }).join('');
    const groups = talk ? '' : `<div class="tgroups" aria-hidden="true">${TGROUPS.map(([g, span]) => `<p style="grid-column: span ${span}">${esc(g)}</p>`).join('')}</div>`;
    const at = curIdx >= 0 ? curIdx : stopped >= 0 ? stopped : Math.max(0, (first < 0 ? N : first) - 1);
    const [al] = lineOf(at);
    const open = !!pr.refs.track;
    const oneLine = `<button type="button" class="fold-btn tline" data-act="ref" data-arg="track" aria-expanded="${open}"><span>${esc([`Step ${at + 1} of ${N}`, defs[at][0], al].filter(Boolean).join(' · '))}</span>${ic(open ? 'chevron-up' : 'chevron-down')}</button>`;
    return `<div class="tracker-w${open ? ' open' : ''}">${oneLine}${groups}<ol class="tracker${talk ? '' : ' t8'}" aria-label="Where this practice is up to">${items}</ol></div>`;
  }
  function factsBlock(pr) {
    const x = pr.rec, draft = x && !pr.recDone;
    const h = pr.history.filter((e) => e[1] !== 'Practice'); const last = h[h.length - 1];
    const lastTxt = pr.seed && !pr.touched && pr.last ? (() => { const [w, dt] = pr.last.split(' · '); return dt ? `${w} · ${pr.holder || 'from the practice'} · ${dt}` : w; })() : last ? `${last[2].replace(/:.*$/, '').replace(/ to \S+@\S+$/, '')} · ${last[1]} · ${last[0].split(',')[0]}` : '';
    const next = nextFact(pr);
    const est = x ? recEst(pr) : null;
    const val = x && !x.notGiven && x.value ? toInt(String(x.value).replace(/[$,\s]/g, '')) : null;
    const how = x && x.override ? x.worked : val != null ? `${money(val)} per referral × ${x.count} referrals` : '';
    const value = est != null ? `<dd>${draft ? 'Draft: ' : ''}${esc(money(est))} per month${how || x.said ? `<span class="small muted">${esc(how)}${x.said ? `${how ? ' · ' : ''}said as an estimate` : ''}</span>` : ''}</dd>`
      : x && x.notGiven ? `<dd>${draft ? 'Draft: ' : ''}Not given</dd>` : `<dd class="muted">${prReport(pr).quiet.length ? 'Not confirmed yet' : 'No drop to value'}</dd>`;
    const areaOpen = refOpen(pr, 'area');
    const area = `<dd>${esc(AREA[pr.area] || pr.area)}${pr.areaNote ? `<span class="small muted">${esc(pr.areaNote)}</span>` : ''}<span class="small"><button type="button" class="link" data-act="ref" data-arg="area" aria-expanded="${areaOpen}">Change</button></span>${areaOpen ? areaBlock(pr) : ''}</dd>`;
    const summary = pr.sum.sent ? `<dd>${pr.sum.sent.at ? `Sent ${esc(pr.sum.sent.at.split(',')[0])}` : 'Sent'}</dd>` : '<dd class="muted">Not sent</dd>';
    const level = isTalk(pr) ? '' : `<dt>Level</dt>${pr.level ? `<dd>${esc(`${pr.level.tier} · ${TIER_LINE[pr.level.tier]}${pr.level.at ? ` · ${noYear(String(pr.level.at).split(',')[0])}` : ''}`)}</dd>` : '<dd>Not yet</dd>'}`;
    const told = pr.told ? `<dd>${esc(`${pr.told.what}${pr.told.at ? ` · ${noYear(String(pr.told.at).split(',')[0])}` : ''}`)}</dd>` : '<dd class="muted">Not yet</dd>';
    return `<dl class="facts"><dt>Last action</dt>${lastTxt ? `<dd>${esc(lastTxt)}</dd>` : '<dd class="muted">None yet</dd>'}<dt>Next step</dt>${next ? `<dd>${esc(next)}</dd>` : '<dd class="muted">None yet</dd>'}<dt>Area</dt>${area}<dt>Value</dt>${value}<dt>Summary</dt>${summary}${level}<dt>Practice told</dt>${told}</dl>`;
  }
  function areaBlock(pr) { return `<div class="form mt16"><div class="opts col" role="radiogroup" aria-label="Area">${Object.keys(AREA).map((a) => pill(AREA[a], pr.area === a, 'p-area', a)).join('')}</div>${field({ id: 'p-areanote', label: 'Area note', bind: `T.pr.${pr.id}.areaNote`, value: pr.areaNote })}</div>`; }
  function requestFacts(pr) {
    const f = pr.isK && P.request ? P.request.fields : null;
    const rows = f ? [['Asked by', f.name], ['Takes the call', f.someone && f.otherName ? f.otherName : f.name], ['Best time', f.best || 'Not given'], ['Contact', f.someone && f.otherContact ? f.otherContact : f.contact], ['Received', K.received]] : pr.received ? [['Received', pr.received]] : [];
    return rows.length ? `<dl class="facts">${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="muted">None yet</p>';
  }
  // How to reach them: read-only facts from the request, at the top of every panel where contact is made.
  function reachBlock(pr) {
    const q = reqInfo(pr); if (!q) return '';
    const rows = [['Takes the call', q.takes]].concat(q.diff ? [['Asked by', q.asked]] : [], [['Contact', q.diff && q.askedC !== q.takesC ? `${q.takesC} (${q.takes}) · ${q.askedC} (${q.asked})` : q.takesC], ['Best time', q.best || 'Not given']]);
    return `<div class="reach"><h3 class="h3">How to reach them</h3><dl class="facts reach-facts">${rows.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`;
  }
  function historyBlock(pr) { return pr.history.length ? `<ul class="notes">${pr.history.map(([t, who, what]) => `<li>${who === 'Practice' ? `${esc(what)} · ${esc(t)}` : `${esc(who)} · ${esc(what)} · ${esc(t)}`}</li>`).join('')}</ul>` : '<p class="muted">None yet</p>'; }
  function prepBody(pr) {
    const r = prReport(pr), s = pickSummary(r, prPicks(pr)), ds = r.ds, talk = isTalk(pr);
    const cautions = [];
    if (ds.kind === 'missing') cautions.push(`${MN[2]} may be missing a file. The count may be overstated.`);
    if (ds.source === 'typed') cautions.push('Typed in. Covers only the clinics the practice entered.');
    if (ds.pairs) cautions.push('Some clinics may be one place under two names. Check on the call.');
    if (ds.hand) cautions.push('Our team checked these files by hand.');
    const c = pr.changed;
    const changedLine = c && c.ack && ((c.added || []).length || (c.removed || []).length) ? [(c.added || []).length ? `added ${c.added.join(', ')}` : '', (c.removed || []).length ? `removed ${c.removed.join(', ')}` : ''].filter(Boolean).join(', ') : '';
    const pickQ = s.n ? `Your first pick is ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}. Is that who you want contacted first?` : 'Who would you want contacted first?';
    const qs = ['What do you already know about these clinics and the people there who refer to you?'].concat(r.quiet.length ? [prValue(pr).own ? `Your report used ${money(prValue(pr).v)} a referral. Is that the right figure for your practice?` : 'What is one referral worth to your practice?'] : [], ['Do you have room for more referrals?', pickQ], talk ? [] : ['What would help most: time to contact them, being seen by referrers, reaching more of them, or talking face to face?']);
    const saw = talk ? 'They asked for a call about their report. Nobody has gone quiet.'
      : s.n ? `They chose to have Referral Health contact ${plural(s.n, 'clinic', 'clinics')}. They were told the call is free and does not sign them up, and that choosing a level comes after this call.`
      : 'They chose to have Referral Health contact clinics but have not picked any yet. Choose them together on the call. They were told the call is free and does not sign them up, and that choosing a level comes after this call.';
    return `<h2 class="h2">For the call</h2>
      <div class="block"><h3>What they already know</h3><p>${esc(saw)}</p>${changedLine ? `<p>${esc(`Changed ${shortD(c.at)}: ${changedLine}`)}</p>` : ''}</div>
      ${cautions.length ? `<div class="block"><h3>Cautions</h3>${cautions.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
      <div class="questions mt24"><h3>Ask, in this order</h3><ol>${qs.map((q, i) => `<li><span>${i + 1}</span>${esc(q)}</li>`).join('')}</ol></div>
      ${talk ? '' : `<div class="block"><h3>Levels, if they ask</h3><p>Every level includes contacting the clinics directly.</p>${TIERS.map((t) => `<p>${esc(`${t}: ${TIER_LINE[t]}`)}</p>`).join('')}</div>`}
      ${r.quiet.length ? '<div class="block"><p class="strong">When you say what the drop may be worth, call it an estimate for one month, not a promise.</p></div>' : ''}
      ${seenSection(pr)}`;
  }
  // Every stage panel ends with one row: the primary, then quiet secondaries (rule 1, one home for the primary).
  const panelEnd = (primary, ...rest) => `<div class="form-end">${primary}${rest.filter(Boolean).join('')}</div>`;
  function dnhPanel(pr) {
    const d = pr.dnh, e = d.err;
    return `<section><h2 class="h2">Call did not happen</h2>
      <div class="form mt40"><div class="field"><p class="flabel" id="dnh-w">What happened</p><div class="opts" role="radiogroup" aria-labelledby="dnh-w">${['No-show', 'Moved to another time', 'Called off'].map((o) => pill(o, d.what === o, 'p-dnh-what', o)).join('')}</div>${e.what ? '<p class="err">What happened: choose one</p>' : ''}</div>
        <div class="field"><p class="flabel" id="dnh-n">Next step</p><div class="opts" role="radiogroup" aria-labelledby="dnh-n">${['Re-book', 'Follow up on a date', 'Not now (give a reason)'].map((o) => pill(o, d.next === o, 'p-dnh-next', o)).join('')}</div>${e.next ? '<p class="err">Next step: choose one</p>' : ''}</div>
        ${d.next === 'Follow up on a date' ? field({ id: 'dnh-date', label: 'Date', bind: `T.pr.${pr.id}.dnh.date`, value: d.date, err: e.date && !d.date.trim() ? 'Next step: date is missing' : '', live: 1 }) : ''}
        ${d.next === 'Not now (give a reason)' ? field({ id: 'dnh-reason', label: 'Reason', bind: `T.pr.${pr.id}.dnh.reason`, value: d.reason, err: e.reason && !d.reason.trim() ? 'Reason: say why it is not now' : '', live: 1 }) : ''}
        ${field({ id: 'dnh-note', label: 'Note (optional)', bind: `T.pr.${pr.id}.dnh.note`, value: d.note })}${panelEnd(btn('primary', 'Save what happened', 'p-dnh-save'), link('It did happen: mark call as held', 'p-held'), link('Cancel', 'p-dnh-close'))}</div></section>`;
  }
  // The decision a follow-up call reaches (journey A step 8). Shown only under Reached.
  function decisionBlock(pr) {
    const f = pr.fu, e = f.err || {}, B = `T.pr.${pr.id}.fu.`;
    const sub = f.dec === 'Level chosen' ? `<div class="field"><p class="flabel" id="fu-t">Level chosen</p><div class="opts col" role="radiogroup" aria-labelledby="fu-t">${TIERS.map((t) => pill(TIER_OPT[t], f.tier === t, 'p-fu-tier', t)).join('')}</div>${e.tier && !f.tier ? '<p class="err">Level chosen: choose one</p>' : ''}</div>
        <div class="fields-row">${field({ id: 'fu-jh', label: 'Who holds it', bind: B + 'holder', value: f.holder, live: 1, err: e.holder && !f.holder.trim() ? 'Next step: who holds it is missing' : '' })}${field({ id: 'fu-jd', label: 'Start by', bind: B + 'date', value: f.date, live: 1, err: e.date && !f.date.trim() ? 'Start by: date is missing' : '' })}</div>`
      : f.dec === 'Follow up again' ? `<div class="fields-row">${field({ id: 'fu-nd', label: 'Follow-up date', bind: B + 'again', value: f.again, live: 1, err: e.again && !f.again.trim() ? 'Next step: date is missing' : '' })}${field({ id: 'fu-nh', label: 'Who holds it', bind: B + 'againHolder', value: f.againHolder, live: 1, err: e.againHolder && !f.againHolder.trim() ? 'Next step: who holds it is missing' : '' })}</div>`
      : f.dec === 'Not now' ? field({ id: 'fu-reason', label: 'Reason', bind: B + 'reason', value: f.reason, live: 1, err: e.reason && !f.reason.trim() ? 'Reason: say why it is not now' : '' }) : '';
    return `<div class="field"><p class="flabel" id="fu-d">Decision</p><div class="opts" role="radiogroup" aria-labelledby="fu-d">${['Level chosen', 'Follow up again', 'Not now'].map((o) => pill(o, f.dec === o, 'p-fu-dec', o)).join('')}</div>${e.dec && !f.dec ? '<p class="err">Decision: choose one</p>' : ''}</div>${sub}`;
  }
  function freshFu(pr) { const n = now(); return { dec: '', tier: '', holder: pr.holder || S.T.signedIn, date: fmtDay(nextBiz(n)), again: '', againHolder: (pr.rec && pr.rec.nextHolder) || pr.holder || S.T.signedIn, reason: '', err: {} }; }
  function contactPanel(pr) {
    const l = pr.log, e = l.err, st = stage(pr), fuHeld = st === 'followup' && pr.held;
    if (fuHeld && !pr.fu) pr.fu = freshFu(pr);
    const under = l.out !== 'Reached' ? '' : fuHeld ? decisionBlock(pr)
      : `<div class="field"><p class="flabel" id="nx-l">What next</p><div class="opts" role="radiogroup" aria-labelledby="nx-l">${['Book the call', 'Had the call there and then'].map((o) => pill(o, (l.next || 'Book the call') === o, 'p-next', o)).join('')}</div></div>`;
    const lead = st === 'followup' ? `<p class="lead mb40">Next step: ${esc(nextFact(pr) || pr.next || 'Follow-up call')}</p>` : '';
    return `<section>${lead}${reachBlock(pr)}<h2 class="h2">Contact attempt</h2>${pr.attempts.length ? `<div class="block"><h3>Attempts so far</h3><ul class="notes">${pr.attempts.map((a) => `<li>${esc(a[0])} · ${esc(a[1])} · ${esc(a[2])} · ${esc(a[3])}</li>`).join('')}</ul></div>` : ''}
      <div class="form mt40"><div class="field"><p class="flabel" id="out-l">Outcome</p><div class="opts" role="radiogroup" aria-labelledby="out-l">${['Reached', 'Message left', 'No answer'].map((o) => pill(o, l.out === o, 'p-out', o)).join('')}</div>${e.out && !l.out ? '<p class="err">Outcome: choose one</p>' : ''}</div>
        ${under}
        <div class="fields-row">${select({ id: 'p-ch', label: 'Channel', options: ['Phone', 'Email'], value: l.ch, bind: `T.pr.${pr.id}.log.ch`, style: 'flex:0 1 200px' })}${field({ id: 'p-note', label: 'Note (optional)', bind: `T.pr.${pr.id}.log.note`, value: l.note, style: 'flex:1 1 260px' })}</div>${panelEnd(btn('primary', st === 'followup' ? 'Save follow-up' : 'Save contact attempt', 'p-log'))}</div></section>`;
  }
  // Who attends from the practice: ticks from the request, plus someone else by name.
  function attTicks(pr, sel, other, otherOn, act, otherAct, bindOther, id) {
    const names = uniq(reqNames(pr).concat(sel));
    return `<div class="field"><p class="flabel" id="${id}-l">Who will attend from the practice</p><div class="opts" role="group" aria-labelledby="${id}-l">${names.map((n) => pill(n, sel.includes(n), act, n, '', 'checkbox')).join('')}${pill('Someone else', otherOn, otherAct, '1', '', 'checkbox')}</div>
      ${otherOn ? field({ id: id + '-other', label: 'Their name', bind: bindOther, value: other, style: 'max-width:360px' }) : ''}</div>`;
  }
  const bookAttends = (b) => uniq((b.sel || []).concat(b.else && b.other.trim() ? [b.other.trim()] : [])).join(', ');
  function bookingPanel(pr) {
    const b = pr.book, e = b.err;
    return `<section>${reachBlock(pr)}<h2 class="h2">Book the call</h2><div class="form mt40"><div class="fields-row">${field({ id: 'b-date', label: 'Date', type: 'date', bind: `T.pr.${pr.id}.book.date`, value: isoD(b.date), err: e.date && !b.date.trim() ? 'Date: choose a date' : '', live: 1 })}${field({ id: 'b-time', label: 'Time', type: 'time', bind: `T.pr.${pr.id}.book.time`, value: hmT(b.time), err: e.time && !b.time.trim() ? 'Time: choose a time' : '', live: 1 })}</div>
      ${select({ id: 'b-ch', label: 'Channel', options: ['Phone', 'Email'], value: b.channel, bind: `T.pr.${pr.id}.book.channel`, style: 'max-width:200px' })}
      ${attTicks(pr, b.sel || [], b.other || '', !!b.else, 'b-att', 'b-else', `T.pr.${pr.id}.book.other`, 'b-att')}
      ${panelEnd(btn('primary', 'Save booking', 'p-book'), pr.editBooking ? '' : link('Log another contact', 'p-another'))}</div></section>`;
  }
  function bookedPanel(pr) {
    const b = pr.booking, ms = bookingMs(b), n = now();
    const at = ms ? `${fmtDay(ms)}, ${fmtTime(ms)}` : `${noYear(b.date)}, ${b.time}`;
    const att = splitNames(b.attends);
    return `<section><h2 class="h2">Call booked</h2><p class="mt8">${esc([at, b.channel].concat(att.length ? [`From the practice: ${att.join(', ')}`] : []).join(' · '))}</p>
      ${passed(pr) ? '<p class="strong mt24">Did the call happen?</p>' : ''}
      ${panelEnd(btn('primary', 'Mark call as held', 'p-held'), link('Change the booking', 'p-rebook'), link('Call did not happen', 'p-dnh'))}</section>`;
  }
  function shortlistSec(pr, errLine) {
    const x = pr.rec, r = prReport(pr), picks = prPicks(pr), B = `T.pr.${pr.id}.rec.`;
    return `<div class="list" style="max-width:640px">${Object.keys(x.short).map((n) => { const c = r.byName[n] || { name: n, people: [] }; const on = x.short[n].on; const was = pickState(picks, c) !== 'off'; const mark = on && !was ? 'Added' : !on && was ? 'Removed' : ''; const k = c.people.filter((p) => x.short[n].people[p.name] !== false).length; return `<div class="check-row">${tick(on ? 'on' : 'off', 'r-short', n, 'Include ' + n)}<span><span class="strong">${esc(n)}</span>${c.people.length ? `<span class="small muted" style="display:block">${on && k < c.people.length ? `${k} of ${plural(c.people.length, 'person', 'people')}` : plural(c.people.length, 'person', 'people')}</span>` : ''}</span><span class="small muted">${mark}</span></div>`; }).join('')}</div>
      ${select({ id: 'r-addshort', label: 'Add a clinic', prompt: 'Choose a clinic', options: r.clinics.filter((c) => !x.short[c.name]).map((c) => c.name), value: '', bind: B + 'addShort', style: 'max-width:360px' })}
      <div class="field"><p class="flabel" id="r-status-l">Shortlist status</p><div class="opts" role="radiogroup" aria-labelledby="r-status-l" id="r-status">${['Confirmed with the practice', 'Not yet confirmed'].map((o) => pill(o, x.status === o, 'r-status', o)).join('')}</div>${errLine ? errLine('r-status') : ''}</div>`;
  }
  function recordBody(pr, quiet) {
    const x = pr.rec, r = prReport(pr), show = x.showErr, items = recItems(pr);
    const errAt = (id) => { const it = items.find((i) => i[1] === id); return show && it && (x.opened || {})[it[0]] ? it[3] : ''; };
    const errLine = (id) => (errAt(id) ? `<p class="err" id="${id}-err">${esc(errAt(id))}</p>` : '');
    const B = `T.pr.${pr.id}.rec.`;
    const removed = removedClinics({ corr: x.corr }, r);
    const after = r.count - removed.reduce((s, c) => s + c.drop, 0);
    const opts = [''].concat(r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c))).flatMap((c) => c.people.map((p) => `${c.name} · ${p.name}`)));
    const v = toInt(String(x.value).replace(/[$,\s]/g, ''));
    const sec = (L, name, inner) => {
      const st = secState(pr, L), open = x.open === L;
      return `<li class="rec-sec" id="sec-${L}"><button type="button" class="fold-btn" data-act="rec-open" data-arg="${L}" aria-expanded="${open}"><span class="rl">${L}</span><span>${esc(name)}</span><span class="rs${st === 'done' ? '' : ' muted'}">${st === 'done' ? 'Done' : st === 'progress' ? 'In progress' : 'To do'}</span>${ic(open ? 'chevron-up' : 'chevron-down')}</button>${open ? `<div class="sbody">${inner()}</div>` : ''}</li>`;
    };
    const names = attendeeOpts(pr);
    const A = () => `${select({ id: 'r-ch', label: 'Channel', options: ['', 'Phone', 'Email'], value: x.channel, bind: B + 'channel', err: errAt('r-ch'), style: 'max-width:160px' })}
      <div class="field" id="r-fp"><p class="flabel" id="r-fp-l">From the practice</p><div class="opts" role="group" aria-labelledby="r-fp-l">${names.map((n) => pill(n, (x.fpSel || []).includes(n), 'r-fp-tick', n, '', 'checkbox')).join('')}${pill('Someone else', !!x.fpElse, 'r-fp-else', '1', '', 'checkbox')}</div>
        ${x.fpElse ? field({ id: 'r-fp-other', label: 'Their name', bind: B + 'fpOther', value: x.fpOther, live: 1, style: 'max-width:360px' }) : ''}${errLine('r-fp')}</div>
      ${field({ id: 'r-frh', label: 'From Referral Health', bind: B + 'fromRH', value: x.fromRH, err: errAt('r-frh'), live: 1, style: 'max-width:360px' })}`;
    const Bsec = () => `<p class="small muted">Does not change the practice’s report. Listed in the summary.</p>
      ${x.corr.map((c, i) => `<div class="field"><p class="flabel" id="rc-${i}">${esc(c.key)}</p><div class="opts" role="radiogroup" aria-labelledby="rc-${i}">${['Retired', 'Moved', 'On leave', 'Same as another', 'Number wrong', 'Other'].map((t) => pill(t, c.type === t, 'r-corr-type', `${i}|${t}`)).join('')}</div>${field({ id: 'r-cn-' + i, label: 'Note', bind: `${B}corr.${i}.note`, value: c.note })}</div>`).join('')}
      ${x.corr.length ? '' : `<label class="tick-label">${tick(x.noCorr ? 'on' : 'off', 'r-nocorr', '1', 'No corrections')}No corrections</label>`}
      ${x.corrAdd ? select({ id: 'r-corr', label: 'Add a correction', prompt: 'Choose a person', options: opts.filter(Boolean), value: '', bind: B + 'corrPick', err: errAt('r-corr'), style: 'max-width:480px' }) : `<p>${link('Add a correction', 'r-corr-add')}</p>`}
      <div class="field"><label for="r-count">Count used</label><div class="inline-field"><input class="input${errAt('r-count') ? ' bad' : ''}" style="max-width:120px" id="r-count" inputmode="numeric" data-bind="${B}count" data-live="1" value="${esc(x.count)}"><span class="small">Report count: ${r.count}. After corrections: ${after}.</span>${String(after) === String(x.count) ? '' : link(`Use ${after}`, 'r-use-count', after)}</div>${errLine('r-count')}</div>
      ${String(r.count) !== String(x.count).trim() ? field({ id: 'r-creason', label: 'Why the count differs from the report', bind: B + 'countReason', value: x.countReason, err: errAt('r-creason'), live: 1 }) : ''}`;
    const givenOpts = uniq(fpNames(x)).concat(['Someone else']);
    const C = () => !r.quiet.length ? '<p>Nobody had gone quiet. No drop to value.</p>' : `
      <div class="inline bottom">${x.notGiven ? '' : field({ id: 'r-value', label: 'Value per referral, as given ($)', bind: B + 'value', value: x.value, err: errAt('r-value'), live: 1, inputmode: 'numeric', style: 'flex:0 1 300px', help: `On their report: ${money(prValue(pr).v)}, ${prValue(pr).own ? 'their own figure' : 'Referral Health’s average'}.` })}<label class="tick-label">${tick(x.notGiven ? 'on' : 'off', 'r-notgiven', '1', 'Not given')}Not given</label></div>
      ${x.notGiven ? field({ id: 'r-ngw', label: 'Why it was not given', bind: B + 'notGivenWhy', value: x.notGivenWhy, err: errAt('r-ngw'), live: 1 }) : `
      ${select({ id: 'r-given', label: 'Given by', prompt: 'Choose who gave the figure', options: givenOpts, value: x.givenBy, bind: B + 'givenBy', err: x.givenBy === 'Someone else' ? '' : errAt('r-given'), style: 'max-width:300px' })}
      ${x.givenBy === 'Someone else' ? field({ id: 'r-given-other', label: 'Their name', bind: B + 'givenOther', value: x.givenOther, err: errAt('r-given'), live: 1, style: 'max-width:300px' }) : ''}
      <div class="field"><p class="flabel">Basis</p><p>Per month</p><p class="help">The count is one month against another, so the estimate is per month.</p></div>
      <div class="field"><p class="flabel">Estimate</p>${x.value && /^\d+$/.test(String(x.count).trim()) ? `<p class="strong">${money(v)} × ${toInt(x.count)} referrals = ${money(v * toInt(x.count))} per month</p>` : ''}${x.override ? field({ id: 'r-est', label: 'Estimate ($ per month)', bind: B + 'estimate', value: x.estimate, live: 1 }) : x.value && /^\d+$/.test(String(x.count).trim()) ? `<p>${link('Set a different figure', 'r-override')}</p>` : ''}</div>
      ${field({ id: 'r-worked', label: 'How it was worked', bind: B + 'worked', value: x.worked || (x.value && /^\d+$/.test(String(x.count).trim()) ? `${money(v)} × ${toInt(x.count)} referrals` : ''), err: errAt('r-worked'), live: 1 })}
      <div class="field"><label class="tick-label">${tick(x.said ? 'on' : 'off', 'r-said', '1', 'I said it was an estimate, not a promise')}I said it was an estimate, not a promise</label>${errLine('r-said')}</div>`}`;
    const Dsec = () => shortlistSec(pr, errLine);
    const isTier = false;
    const Esec = () => `<div class="field"><p class="flabel" id="r-needs-l">What they need (optional)</p><div class="opts" role="group" aria-labelledby="r-needs-l">${NEEDS.map((o) => pill(o, (x.needs || []).includes(o), 'r-needs', o, '', 'checkbox')).join('')}</div></div>
      <div class="field"><p class="flabel" id="r-talked-l">Levels talked about (optional)</p><div class="opts col" role="group" aria-labelledby="r-talked-l">${TIERS.map((t) => pill(TIER_OPT[t], (x.talked || []).includes(t), 'r-talked', t, '', 'checkbox')).join('')}</div><p class="help">The level is chosen after the call, at the follow-up.</p></div>
      ${field({ id: 'r-pn', label: 'Notes on the level', bind: B + 'planNotes', value: x.planNotes })}${field({ id: 'r-q', label: 'Questions and objections', bind: B + 'questions', value: x.questions, textarea: true })}`;
    const F = () => isTier
      ? `<p class="strong">Outcome: Signed up</p><h3 class="h3 mt24">Start contacting the confirmed clinics</h3>
        <div class="fields-row">${field({ id: 'r-jh', label: 'Who holds it', bind: B + 'jobHolder', value: x.jobHolder, err: errAt('r-jh'), live: 1 })}${field({ id: 'r-jd', label: 'Start by', bind: B + 'jobDate', value: x.jobDate, err: errAt('r-jd'), live: 1 })}</div>
        ${x.status === 'Not yet confirmed' ? '<p class="small mt8">The shortlist is not confirmed (section D). This job will be blocked until it is.</p>' : ''}`
      : `<div class="field"><p class="flabel" id="r-outcome-l">Outcome</p><div class="opts" role="radiogroup" aria-labelledby="r-outcome-l" id="r-outcome">${[['Follow-up due', 'Follow up on a date'], ['Not now', 'Not now']].map(([v, lab]) => pill(lab, x.outcome === v, 'r-outcome', v)).join('')}</div>${errLine('r-outcome')}</div>
      ${x.outcome === 'Not now' ? field({ id: 'r-reason', label: 'Reason', bind: B + 'reason', value: x.reason, err: errAt('r-reason'), live: 1 }) : `${field({ id: 'r-ns', label: 'Next step: what happens', bind: B + 'nextStep', value: x.nextStep, err: errAt('r-ns'), live: 1, help: x.notGiven ? 'Say how you will get the value per referral.' : '' })}<div class="fields-row">${field({ id: 'r-nh', label: 'Next step: who holds it', bind: B + 'nextHolder', value: x.nextHolder, err: errAt('r-nh'), live: 1 })}${field({ id: 'r-nd', label: 'Next step: date', bind: B + 'nextDate', value: x.nextDate, err: errAt('r-nd'), live: 1, help: x.outcome === 'Follow-up due' ? 'This is the follow-up date.' : '' })}</div>`}`;
    return `<section><h2 class="h2">Conversation record</h2><p class="small muted mt8">Call held on ${esc(noYear(pr.held))}. Draft by ${esc(x.editor || pr.holder || x.fromRH)}. Saved as you type.</p>
      <ul class="rec-list">${sec('A', 'Who was on the call', A)}${sec('B', 'Corrections to the report', Bsec)}${sec('C', 'Value and estimate', C)}${sec('D', 'Shortlist', Dsec)}${sec('E', 'Help needed and levels talked about', Esec)}${sec('F', 'Outcome and next step', F)}</ul>${panelEnd(btn(quiet ? 'outline' : 'primary', 'Complete record', 'p-complete'), quiet ? '' : link('Leave as draft', 'go', 'home'))}</section>`;
  }
  // Level block in the summary email: (a) a level chosen, (b) not yet, (c) not now. No prices, no "plans".
  function levelBlock(pr) {
    const x = pr.rec, n = confirmedN(pr), confirmed = x.status === 'Confirmed with the practice';
    // Decision 45: the level is chosen after the call, so the summary never carries a chosen level.
    void n; void confirmed;
    if (x.outcome === 'Not now') return ['What happens now', `You chose not to go further for now. Nobody from Referral Health will contact you or ${confirmed ? 'your confirmed clinics' : 'the clinics you picked'}. Your report stays yours, and you can ask us again at any time.`];
    const t = (x.talked || []).filter((v) => TIER_TALKED[v]);
    return ['How much help suits you', t.length ? [`You do not need to choose until you are ready. ${confirmed ? 'Whatever you choose, we contact your confirmed clinics for you.' : 'Whatever you choose, we contact your clinics for you once they are confirmed.'} We talked about:`].concat(t.map((v) => (confirmed ? TIER_TALKED[v] : unconf(TIER_TALKED[v]))), ['When you choose, it is paid for by subscription.']).join('\n') : 'We did not get to this on the call. We will talk it through with you next.'];
  }
  function emailBlocks(pr) {
    const x = pr.rec, r = prReport(pr), removed = removedClinics({ corr: x.corr }, r), used = toInt(x.count), est = recEst(pr);
    const v = toInt(String(x.value).replace(/[$,\s]/g, ''));
    const corrLines = x.corr.map((c) => { const smp = K.record.corrections.find((s) => `${s.clinic} · ${s.person}` === c.key && s.type === c.type); const [cl, p] = c.key.split(' · '); return `${cl}: ${smp ? smp.emailLine : `${p}, ${String(c.type || 'Other').toLowerCase()}.`}`; });
    const drop = `${used === 1 ? '1 fewer referral' : `${used} fewer referrals`} in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length - removed.length} clinics that have gone quiet.` + (used !== r.count ? `\nYour report shows ${r.count}. We used ${used} after these corrections from our conversation:\n${corrLines.join('\n')}\nYour report itself has not changed.` : '');
    const confirmed = x.status === 'Confirmed with the practice';
    const list = shortList(pr).map((c) => `${c.name}${c.people.length ? ': ' + c.people.join(', ') : ''}`);
    const callDay = pr.held && pr.held !== 'earlier' ? longDay(pr.held) : E.callDate;
    // Direct contact only reaches these clinics; posts and a newsletter, when talked about, can reach a wider group (decisions 27 and 28).
    const talked = x.outcome === 'Not now' ? [] : (x.talked || []).filter((v) => TIER_TALKED[v]);
    const wider = talked.some((v) => v === 'Tier B' || v === 'Tier C') ? '\nSocial posts are public, and the newsletter goes to your referrers and others who could refer to you, so both can reach a wider group.' : talked.length ? '\nSocial posts are public, so they can reach more people than these clinics.' : '';
    const shortText = (confirmed ? `Confirmed with you on ${callDay}:\n` : 'To confirm with you:\n') + list.join('\n') + (x.outcome === 'Not now' ? '' : confirmed ? '\nWe contact only these clinics directly.' : '\nWe will confirm these clinics with you before we contact any of them.') + wider;
    const [lh, lt] = levelBlock(pr);
    const tier = TIERS.includes(x.level);
    const next = tier || x.outcome === 'Not now' ? '' : x.nextStep === K.record.nextStep && x.nextHolder === K.record.nextHolder ? E.nextLine : `${x.nextStep}. ${x.nextHolder} will do this by ${noYear(x.nextDate)}.`;
    const blk = (head, text) => `<div class="eblock"><p class="flabel muted">${esc(head)}</p><p class="pre">${esc(text)}</p></div>`;
    const estTxt = `How it was worked: ${x.override ? x.worked : `${money(v)} × ${used} referrals.`}\nIt is the value of the referrals that came in ${MN[0]} and did not come in ${MN[2]}. One month’s difference, at your own figure.`;
    const estPair = est != null && !x.notGiven && r.quiet.length
      ? `<div class="eblock"><p class="flabel muted">The estimate</p><p class="est-fig">${money(est)} for one month.</p><p class="pre">${esc(estTxt)}</p><p class="strong mt8">This is an estimate, not a promise. It is not a forecast of referrals or income.</p></div>`
      : blk('The estimate', x.notGiven ? `We did not work out an estimate, because we do not yet have your value per referral. ${x.nextStep}` : `We did not work out an estimate. Nobody had gone quiet between ${MN[0]} and ${MN[2]}, so there was no drop to value.`);
    return (x.notGiven || !r.quiet.length ? '' : blk('Your value per referral', `${money(v)}, given by ${givenName(x)}.`)) + blk('The drop in referrals', drop) + estPair + blk(confirmed ? 'Your confirmed clinics' : 'Your first pick', shortText) + blk(lh, lt) + (next ? blk('Next step', next) : '') + blk('Your report', `Your report is still here: ${E.reportLink}. It is built from your referral numbers only. No patient records.`);
  }
  // "Hi {first name of the person who takes the call}," or "Hello," when no name is held.
  const greetFor = (pr) => { const q = reqInfo(pr); return q && q.takes ? `Hi ${q.takes.split(' ')[0]},` : 'Hello,'; };
  function emailBody(pr, sent) {
    const sm = pr.sum, x = pr.rec;
    const greet = greetFor(pr);
    if (sent) {
      return `<section><h2 class="h2">Summary email</h2><p class="small muted mt8">${sm.sent.at ? `Sent ${esc(sm.sent.at)}` : 'Sent'}</p>
        <dl class="facts mt24"><dt>To</dt><dd>${esc(sm.sent.to || sm.to || 'The practice')}</dd><dt>From</dt><dd>${esc(E.from)}</dd><dt>Subject</dt><dd class="strong">${esc(E.subject)}</dd></dl>
        <div class="email mt40"><p>${esc(greet)}</p><p>${esc(sm.opening)}</p>${emailBlocks(pr)}<p>${esc(sm.closing)}</p><p class="pre">${esc(E.signoff)}</p></div></section>`;
    }
    return `<section><h2 class="h2">Summary email</h2>
      <div class="fields-row mt24">${field({ id: 'e-to', label: 'To', bind: `T.pr.${pr.id}.sum.to`, value: sm.to, err: sm.toErr, style: 'flex:2 1 300px', live: 1 })}${field({ id: 'e-from', label: 'From', value: E.from, disabled: true })}</div>
      ${x.status === 'Not yet confirmed' ? '<p class="small mt16">Shortlist not yet confirmed. The email shows the first pick, marked.</p>' : ''}
      ${sm.failed ? `<div class="alert mt24" role="alert"><p class="a1 err">Summary not sent. Draft kept.</p><p class="acts">${link('Change the address', 'p-change-to')}</p></div>` : ''}
      <div class="email mt40"><div class="eblock"><p class="flabel muted">Subject</p><p class="strong">${esc(E.subject)}</p></div><p>${esc(greet)}</p>
        <div class="field"><label for="e-open">Opening (yours to write)</label><textarea class="input" id="e-open" data-bind="T.pr.${pr.id}.sum.opening">${esc(sm.opening)}</textarea></div>
        <p class="small muted">Filled from the record. To change it, edit the record.</p>
        ${emailBlocks(pr)}
        <div class="field"><label for="e-close">Closing (yours to write)</label><textarea class="input" id="e-close" data-bind="T.pr.${pr.id}.sum.closing">${esc(sm.closing)}</textarea></div>
        <p class="pre">${esc(E.signoff)}</p></div>${panelEnd(btn('primary', sm.sending ? 'Sending…' : sm.failed ? 'Try again' : 'Send summary', 'p-send', { busy: sm.sending }), link('Edit the record', 'p-edit-record'))}</section>`;
  }
  /* ---------- Tell the practice (after a closing that changes what the practice sees) ---------- */
  function tellMsg(pr) {
    const t = pr.tell, n = confirmedN(pr);
    // One message per outcome: only a no-show says "missed".
    const opener = t.what === 'Moved to another time' ? null : t.what === 'Called off' ? `Your call on ${t.callDay} did not go ahead.` : `We missed you for your call on ${t.callDay}.`;
    if (t.kind === 'noshow-follow') return `${opener || 'As agreed, we will find another time for your call.'} We will be in touch on ${longDay(t.date)}. Nothing goes to any referrer in the meantime.`;
    if (t.kind === 'noshow-notnow') return `${opener ? opener.replace(/\.$/, ', so we have stopped here for now.') : 'As agreed, your call will not go ahead for now.'} Nobody from Referral Health will contact you or the clinics you picked. Your report stays yours, and you can ask for a free call again at any time.`;
    if (t.kind === 'notnow-follow') return `Thank you for letting us know. Nobody from Referral Health will contact you or ${pr.rec && pr.rec.status === 'Confirmed with the practice' ? 'your confirmed clinics' : 'the clinics you picked'}. Your report stays yours, and you can ask us again at any time.`;
    const tier = pr.level.tier;
    return `Thank you for choosing how much help you need. ${tierEmail(tier, t.kind === 'signed-blocked' ? false : undefined)} It is paid for by subscription. ${t.kind === 'signed-blocked' ? 'We start contacting your clinics once we have confirmed them with you.' : `We start contacting your ${plural(n, 'confirmed clinic', 'confirmed clinics')} by ${longDay(pr.job.date)}.`}`;
  }
  const tellSubject = (t) => (/^noshow/.test(t.kind) ? 'Your call with Referral Health' : 'Your set-up with Referral Health');
  function newTell(pr, kind, o) { const q = reqInfo(pr); return Object.assign({ kind, to: q ? uniq([q.askedC, q.takesC]).join(', ') : '', opening: '', other: false, how: '', note: '', sending: false, failed: false, toErr: '', howErr: false }, o || {}); }
  function tellPanel(pr) {
    const t = pr.tell, B = `T.pr.${pr.id}.tell.`;
    const other = t.other ? `<div class="block"><div class="field"><p class="flabel" id="tl-how">How</p><div class="opts" role="radiogroup" aria-labelledby="tl-how">${['Phone', 'In person'].map((o) => pill(o, t.how === o, 'p-tell-how', o)).join('')}</div>${t.howErr && !t.how ? '<p class="err">How: choose one</p>' : ''}</div>${field({ id: 'tl-note', label: 'Note (optional)', bind: B + 'note', value: t.note })}<p>${link('Save', 'p-tell-save')}</p></div>` : '';
    return `<section>${reachBlock(pr)}<h2 class="h2">Tell the practice</h2>
      ${t.failed ? `<div class="alert mt24" role="alert"><p class="a1 err">Message not sent. Draft kept.</p><p class="acts">${link('Try again', 'p-tell-send')}${link('Change the address', 'p-tell-to')}</p></div>` : ''}
      <div class="form mt40">${field({ id: 'tl-to', label: 'To', bind: B + 'to', value: t.to, err: t.toErr, live: 1, style: 'max-width:560px' })}
        <div class="field"><label for="tl-open">Opening (optional)</label><textarea class="input" id="tl-open" data-bind="${B}opening">${esc(t.opening)}</textarea></div>
        <div class="field"><p class="flabel">Message</p><div class="email"><div class="eblock"><p class="flabel muted">Subject</p><p class="strong">${esc(tellSubject(t))}</p></div><p>${esc(greetFor(pr))}</p><p class="pre">${esc(tellMsg(pr))}</p><p class="pre">${esc(E.signoff.replace(/^Peter/, pr.holder || 'Peter'))}</p></div></div>
        ${other}
        ${panelEnd(btn('primary', t.sending ? 'Sending…' : 'Send to the practice', 'p-tell-send', { busy: t.sending }), t.other ? '' : link('Told them another way', 'p-tell-other'))}</div></section>`;
  }
  /* ---------- Step 3: start contacting the confirmed clinics (decision 37) ---------- */
  function jobPanel(pr) {
    const j = pr.job, tier = pr.level.tier, list = shortList(pr), B = `T.pr.${pr.id}.job.`;
    const covers = ['Contacting the confirmed clinics directly', 'Social posts about the practice'].concat(tier !== 'Tier A' ? ['Newsletter (coming later)'] : [], tier === 'Tier C' ? ['Visits to the confirmed clinics'] : []);
    const blocked = j.blocked ? `<div class="alert amber mt24" role="status"><p class="a1">Blocked: shortlist not confirmed. Contacting cannot start until the clinics are confirmed with the practice.</p><p class="acts">${link('Confirm the shortlist', 'p-job-confirm')}</p></div>` : '';
    const confirm = j.blocked && j.confirmOpen ? `<div class="block">${shortlistSec(pr)}</div>` : '';
    const edit = j.edit ? `<div class="fields-row mt24">${field({ id: 'j-h', label: 'Who holds it', bind: B + 'holder', value: j.holder, live: 1 })}${field({ id: 'j-d', label: 'Start by', bind: B + 'date', value: j.date, live: 1 })}</div>` : '';
    const reason = j.blocked ? `<p class="muted mt16" id="job-reason">Confirm the shortlist first. Contacting cannot start until the clinics are confirmed with the practice.</p>` : '';
    return `<section><h2 class="h2">Start contacting the confirmed clinics</h2>${blocked}${confirm}
      <dl class="facts mt24"><dt>Level</dt><dd>${esc(`${tier} · ${TIER_LINE[tier]}`)}</dd><dt>${j.blocked ? `Shortlist, not yet confirmed (${list.length})` : `Confirmed clinics (${list.length})`}</dt><dd>${list.map((c) => `<span class="block-line">${esc(c.name)}${c.people.length ? `<span class="small muted">${esc(c.people.join(', '))}</span>` : ''}</span>`).join('')}</dd>
        <dt>What this level covers</dt><dd>${covers.map((c) => `<span class="block-line">${esc(c)}</span>`).join('')}</dd>${j.edit ? '' : `<dt>Who holds it</dt><dd>${esc(j.holder)}</dd><dt>Start by</dt><dd>${esc(noYear(j.date))}</dd>`}</dl>
      ${edit}${reason}
      ${panelEnd(btn('primary', 'Mark contacting started', 'p-job-start', { disabled: !!j.blocked, describedby: j.blocked ? 'job-reason' : undefined }), j.blocked ? link('Confirm the shortlist', 'p-job-confirm') : '', link(j.edit ? 'Done' : 'Change holder or date', 'p-job-edit'))}</section>`;
  }
  /* ---------- Banners and the one ending band ---------- */
  function changedBanner(pr) {
    const c = pr.changed; if (!c || c.ack) return '';
    const lines = [].concat((c.added || []).length ? [`Clinics added: ${c.added.join(', ')}`] : [], (c.removed || []).length ? [`Clinics removed: ${c.removed.join(', ')}`] : [], (c.people || []).map((p) => `People changed: ${p}`));
    const items = (c.items || []).map((i) => `<p>${esc(i.field === 'Contact' ? 'Contact details' : i.field)}: <span class="muted">${esc(i.old)}</span> → <span class="strong">${esc(i.now)}</span></p>`).join('');
    return `<div class="alert mb40" role="status"><p class="a1">Changed by the practice, ${esc(c.at)}</p>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}${items}<p class="acts">${link('Acknowledge', 'p-ack')}</p></div>`;
  }
  function withdrewBanner(pr, inPanel) {
    const w = pr.withdrew; if (!w || (w.ack && !inPanel)) return '';
    return `<div class="alert${inPanel ? '' : ' mb40'}" role="status"><p class="a1">Withdrew after the call, ${esc(shortD(w.at))}</p><p>The practice stopped the set-up. Do not contact the practice or its clinics.</p>${w.closed.map((c) => `<p>${esc(`Closed: ${c.job}, ${c.holder}, due ${noYear(c.due)}.`)}</p>`).join('')}${inPanel || w.ack ? '' : `<p class="acts">${link('Acknowledge', 'p-wd-ack')}</p>`}</div>`;
  }
  function endText(pr) {
    const st = stage(pr), n = confirmedN(pr), holder = (pr.rec && pr.rec.nextHolder) || pr.holder;
    if (st === 'sent' && pr.followupDue) return `Summary sent ${shortD(pr.sum.sent.at) || noYear(pr.sum.sent.at)}. Next: follow-up call on ${shortD(pr.followupDue)}, ${holder}.`;
    if (st === 'sent') return pr.sum.sent.at ? `Summary sent ${shortD(pr.sum.sent.at)}.` : 'Summary sent.';
    if (st === 'fuwait') return `Next: follow-up call on ${shortD(pr.followupDue)}, ${pr.holder}.`;
    if (st === 'job') { const lv = `Signed up ${shortD(pr.level.at)}: ${pr.level.tier}, ${TIER_LINE[pr.level.tier]}.`; return pr.job.blocked ? `${lv} Contacting is blocked until the shortlist is confirmed.` : `${lv} Next: start contacting ${plural(n, 'confirmed clinic', 'confirmed clinics')}, ${pr.job.holder}, by ${shortD(pr.job.date)}.`; }
    if (st === 'started') return `Contacting started ${shortD(pr.job.started.at)}, ${pr.job.started.who}. ${plural(n, 'confirmed clinic', 'confirmed clinics')}. Nothing more is owed here for now.`;
    if (st === 'withdrew') return `Withdrew after the call, ${shortD(pr.withdrew.at)}. Nothing more is owed here.`;
    if (st === 'cancelled') return cancelPassed(pr) ? `Cancelled by the practice ${shortD(pr.cancelled)}. The booked time had passed.` : `Request cancelled ${shortD(pr.cancelled)}, before the call. Nothing more is owed here.`;
    if (st === 'closed' && pr.notNow) {
      const head = `Not now, ${shortD(pr.notNow.at)}. Reason: ${pr.notNow.reason}.`;
      if (pr.told && pr.told.what === 'Summary email') return `${head} Told in the summary sent ${shortD(pr.told.at)}. Nothing more is owed here.`;
      if (pr.told) return `${head} Practice told ${shortD(pr.told.at)}, by ${pr.told.how || pr.told.what.toLowerCase()}. Nothing more is owed here.`;
      return `${head} Nothing more is owed here.`;
    }
    if (st === 'closed') return pr.closed;
    return '';
  }
  const endBand = (pr) => `<p class="lead end-band" role="status">${esc(endText(pr))}</p>`;
  function viewPracticePage() {
    const id = S.route.replace('practice-', '');
    if (id === 'kellaway') kellaway();
    const pr = S.T.pr[id]; if (!pr) { go('home'); return ''; }
    const st = stage(pr);
    const lead = pageLead(pr);
    const sub = `${esc(statusOf(pr))} · ${esc(pr.holder || 'Unassigned')}${lead ? ` · ${esc(lead)}` : ''}`;
    let main = '', seenInline = false;
    const sentEmail = () => (pr.sum.sent && pr.rec && (pr.sum.sent.at || pr.sum.sent.to) ? `<div class="mt96">${emailBody(pr, true)}</div>` : '');
    if (pr.card) main = `${pr.card.then === 'held' ? '<p class="status" role="status">Call marked as held.</p>' : ''}<div class="proto-card"><p class="small muted">Prototype</p><p class="h2 mt8">${esc(W.timePasses)} ${esc(pr.card.label)}.</p><div class="mt24">${btn('primary', W.continue, 'p-card', { plain: true })}</div></div>`;
    else if (st === 'new') { main = `<section><p>Claim this to become its holder.</p>${panelEnd(btn('primary', 'Claim', 'p-claim'))}</section><div class="mt96">${seenSection(pr)}</div>`; seenInline = true; }
    else if (st === 'contact' || st === 'followup') main = contactPanel(pr);
    else if (st === 'booking') main = bookingPanel(pr);
    else if (st === 'booked') { main = `${pr.dnh.open ? dnhPanel(pr) : bookedPanel(pr)}<div class="mt96">${prepBody(pr)}</div>`; seenInline = true; }
    else if (st === 'record') main = recordBody(pr);
    else if (st === 'summary') main = emailBody(pr, false);
    else if (st === 'tell') main = tellPanel(pr);
    else if (st === 'job') main = `${endBand(pr)}<div class="mt40">${jobPanel(pr)}</div>${sentEmail()}`;
    else if (st === 'withdrew') main = `<section>${withdrewBanner(pr, true)}${panelEnd(pr.withdrew.ack ? nextBtn(pr.id) : btn('primary', 'Acknowledge', 'p-wd-ack'), !pr.withdrew.ack && pr.withdrew.closed.length ? link('Undo closing', 'p-wd-undo') : '')}</section>${pr.rec && !pr.recDone ? `<div class="mt96">${recordBody(pr, true)}</div>` : sentEmail()}`;
    else main = `<section>${endBand(pr)}${panelEnd(nextBtn(pr.id), st === 'cancelled' && cancelPassed(pr) ? link('The call did happen', 'p-did-happen') : '')}</section>${st === 'sent' || st === 'started' || st === 'closed' ? sentEmail() : ''}`;
    const banners = pr.card ? '' : changedBanner(pr) + (st === 'withdrew' ? '' : withdrewBanner(pr, false));
    const reportFold = pr.card || seenInline ? '' : `<ul class="fold mt96">${foldItem('Report, as the practice saw it', 'ref', 'report', !!pr.refs.report, () => seenSection(pr, true))}</ul>`;
    const aside = pr.card ? '' : `<aside>${factsBlock(pr)}<ul class="fold">${foldItem('Request', 'ref', 'request', refOpen(pr, 'request'), () => requestFacts(pr))}${foldItem('History', 'ref', 'history', refOpen(pr, 'history'), () => historyBlock(pr))}</ul></aside>`;
    return peterBand({ title: pr.name, back: backFrom(), lead: choiceLine(pr), sub })
      + `<div class="wrap page">${tracker(pr)}<div class="split mt64"><div>${confirmLine(pr.confirm, 'p-undo')}${banners}${main}${reportFold}</div>${aside}</div></div>`;
  }

  /* ---------- Social posts (decision 27). Sending is simulated. ---------- */
  const SOC_PRACTICE = 'Kellaway Point Eye Specialists';
  const SOC_STEPS = ['Accounts', 'Template', 'Write', 'Send'];
  const SOC_TEMPLATES = [
    { id: 'hear', name: "We'd love to hear from you", forRh: false },
    { id: 'thanks', name: 'Thank you to our referrers', forRh: false },
    { id: 'news', name: 'New service or clinic', forRh: true },
    { id: 'update', name: 'Practice update', forRh: false }
  ];
  function blankDraft() {
    return { step: 1, accounts: '', template: '', easier: '', thanksFor: 'every patient you refer', howTo: 'call 0400 000 000', whatNew: '', whatMeans: '', fromWhen: '', where: '', whatChanged: '', mention: false, when: 'soon', date: '2026-11-26', time: '09:00', alt: 'An eye chart on a clinic wall.' };
  }
  function ensureSocial() {
    if (!S.T.social) S.T.social = { posts: [{ id: 'seed', accounts: 'practice', template: 'Thank you to our referrers', line: 'A big thank you to the optometrists and GPs who refer patients to…', status: 'scheduled', when: 'Thu 26 Nov, 9:00 am', holder: 'Peter' }], draft: null, showPosted: false, showClosed: false, note: '' };
    if (!S.T.social.draft) S.T.social.draft = null;
  }
  function soc() { ensureSocial(); return S.T.social; }
  function socPracticeName(d) { return d.accounts === 'rh' ? 'Referral Health' : SOC_PRACTICE; }
  function socMention(d) { return d.mention ? 'Hannah Brooks, Tarrow Street Optometry' : ''; }
  function socVersions(d) {
    const p = socPracticeName(d), m = socMention(d);
    const how = d.howTo.trim();
    if (d.template === 'thanks') {
      const thanks = d.thanksFor.trim() || '[What you are thanking them for]';
      const ml = m ? `\n\nSpecial thanks to ${m}.` : '';
      const mlL = m ? `\n\nWith particular thanks to ${m}.` : '';
      const howL = how ? `\n\nTo refer a patient, ${how}.` : '';
      return {
        Facebook: `A big thank you to the optometrists and GPs who refer patients to ${p}. Thank you for ${thanks}.${ml}${howL}`,
        LinkedIn: `Thank you to the optometrists and GPs who refer to ${p}.\n\nThe team at ${p} values working with you. Thank you for ${thanks}.${mlL}${howL}`,
        Instagram: `A big thank you to the optometrists and GPs who refer to ${p}. Thank you for ${thanks}.${ml}\n\n#optometry #ophthalmology #eyehealth #thankyou`
      };
    }
    if (d.template === 'hear') {
      const easier = d.easier.trim() || '[What is easier now]';
      const howL = how ? `To refer a patient, ${how}.` : 'To refer a patient, [How to refer].';
      const hello = m ? `\n\nHello to ${m}.` : '';
      const withT = m ? `\n\nWith thanks to ${m}.` : '';
      return {
        Facebook: `Optometrists and GPs: ${p} would love to hear from you.\n\n${easier}\n\n${howL}${hello}`,
        LinkedIn: `A note for the optometrists and GPs who refer to ${p}.\n\nThe team at ${p} would like to hear from you. ${easier}\n\n${howL}${withT}`,
        Instagram: `Optometrists and GPs: ${p} would love to hear from you. ${easier}\n\n${howL}${hello}\n\n#optometry #ophthalmology #eyehealth #referrals`
      };
    }
    if (d.template === 'news') {
      const lead = d.accounts === 'rh' ? 'New:' : `New at ${p}:`;
      const what = d.whatNew.trim() || '[Service or clinic]';
      const means = d.whatMeans.trim() || '[What it means for patients]';
      const when = d.fromWhen.trim() || '[From when]';
      const where = d.where.trim() || '[Where]';
      return {
        Facebook: `${lead} ${what}.\n\n${means}\n\nIt starts ${when}, at ${where}.`,
        LinkedIn: `For optometrists and GPs: ${lead} ${what}.\n\n${means} It starts ${when}, at ${where}.\n\nReferrers can send patients from then.`,
        Instagram: `${lead} ${what}. ${means}\n\nIt starts ${when}, at ${where}.\n\n#optometry #ophthalmology #eyehealth`
      };
    }
    const changed = d.whatChanged.trim() || '[What changed]';
    const when = d.fromWhen.trim() || '[From when]';
    const howL = how ? `To refer a patient, ${how}.` : 'To refer a patient, [How to refer].';
    return {
      Facebook: `Some news for the optometrists and GPs who refer to ${p}: ${changed} It starts ${when}.\n\n${howL}`,
      LinkedIn: `An update for the optometrists and GPs who refer to ${p}.\n\n${changed} It starts ${when}.\n\n${howL}`,
      Instagram: `An update from ${p}: ${changed} It starts ${when}.\n\n${howL}\n\n#optometry #ophthalmology #eyehealth`
    };
  }
  function socBlocked(d) {
    if (d.accounts === 'rh' || !d.template) return '';
    const text = Object.values(socVersions(d)).join('\n');
    if (text.includes('Rohan Mehta')) return "Rohan Mehta is not on Kellaway Point Eye Specialists’ confirmed shortlist. Remove the name before approving.";
    if (text.includes('Kingsmere Eye Centre')) return "Kingsmere Eye Centre is not on Kellaway Point Eye Specialists’ confirmed shortlist. Remove the name before approving.";
    return '';
  }
  function socReady(d) {
    if (!d.accounts || !d.template) return false;
    if (d.template === 'thanks') return !!d.thanksFor.trim();
    if (d.template === 'hear') return !!d.easier.trim() && !!d.howTo.trim();
    if (d.template === 'news') return !!d.whatNew.trim() && !!d.whatMeans.trim() && !!d.fromWhen.trim() && !!d.where.trim();
    if (d.template === 'update') return !!d.whatChanged.trim() && !!d.fromWhen.trim() && !!d.howTo.trim();
    return false;
  }
  function socSteps(current) {
    return `<ol class="tracker t4" aria-label="Steps">${SOC_STEPS.map((name, i) => {
      const n = i + 1, state = n < current ? '' : n === current ? 'current' : 'later';
      return `<li class="${state}"${n === current ? ' aria-current="step"' : ''}><p class="t">${esc(name)}</p></li>`;
    }).join('')}</ol><p class="sr">Step ${current} of 4</p>`;
  }
  function socChoice(label, on, arg) {
    return `<button type="button" class="opt choice" role="radio" aria-checked="${on ? 'true' : 'false'}" data-act="soc-pick" data-arg="${esc(arg)}"><span class="dot" aria-hidden="true"></span><span>${esc(label)}</span></button>`;
  }
  function socCards(d) {
    const v = socVersions(d);
    const block = socBlocked(d);
    return `<div class="ver-list">${['Facebook', 'LinkedIn', 'Instagram'].map((name) => `<article class="ver-row"><h3>${name}</h3><p>${esc(v[name])}</p></article>`).join('')}${block ? `<p class="err">${esc(block)}</p>` : ''}</div>`;
  }
  function viewPosts() {
    const G = soc();
    // The seeded Kellaway post exists only once Kellaway has signed up (decision 31).
    const kk = S.T.pr.kellaway, PS = G.posts.filter((p) => p.id !== 'seed' || !!(kk && kk.level && !kk.withdrew));
    const groups = [
      ['Needs attention', []],
      ['Waiting for practice OK', PS.filter((p) => p.status === 'waiting')],
      ['Scheduled', PS.filter((p) => p.status === 'scheduled')],
      ['Drafts', PS.filter((p) => p.status === 'draft')]
    ];
    const row = (p) => {
      const who = p.accounts === 'rh' ? 'Referral Health' : p.accounts === 'both' ? `${SOC_PRACTICE} and Referral Health` : SOC_PRACTICE;
      const when = p.status === 'scheduled' ? `Scheduled ${p.when}` : p.status === 'waiting' ? 'Waiting for OK' : p.status === 'posted' ? 'Posted' : p.status === 'closed' ? 'Closed' : 'Draft';
      return `<div class="row post-row"><p class="strong">${esc(who)} · ${esc(p.template)}</p><p>“${esc(p.line)}”</p><p class="muted">${esc(when)} · ${esc(p.holder || S.T.signedIn)}</p></div>`;
    };
    const body = groups.map(([name, rows]) => `<section class="section"><h2 class="h2">${esc(name)}</h2>${rows.length ? `<div class="list">${rows.map(row).join('')}</div>` : '<p class="empty">None</p>'}</section>`).join('');
    const postedRows = PS.filter((p) => p.status === 'posted');
    const closedRows = PS.filter((p) => p.status === 'closed');
    const posted = G.showPosted ? (postedRows.length ? `<div class="list">${postedRows.map(row).join('')}</div>` : '<p class="empty">None</p>') : '';
    const closed = G.showClosed ? (closedRows.length ? `<div class="list">${closedRows.map(row).join('')}</div>` : '<p class="empty">None</p>') : '';
    const note = G.note ? `<p class="status" role="status">${esc(G.note)}</p>` : '';
    const ok = PS.some((p) => p.status === 'waiting') ? `<p class="mt16">${link('Open the practice OK page', 'soc-open-ok')}</p>` : '';
    return peterBand({ title: 'Posts', lead: 'Every post, for practices and for Referral Health.' })
      + `<div class="wrap page posts-page"><div class="posts-act">${btn('primary', 'New post', 'soc-new')}</div>${note}${body}
      <p class="posts-fold">${link(G.showPosted ? 'Hide posted' : `Show posted (${postedRows.length})`, 'soc-fold', 'posted')}</p>${posted}
      <p class="posts-fold">${link(G.showClosed ? 'Hide closed' : `Show closed (${closedRows.length})`, 'soc-fold', 'closed')}</p>${closed}${ok}
      <section class="section"><h2 class="h2">Referral Health’s accounts</h2><div class="list"><p class="row">Facebook · Referral Health · Connected</p><p class="row">LinkedIn · Referral Health · Connected</p><p class="row">Instagram · Referral Health · Connected</p></div></section></div>`;
  }
  function viewPost() {
    const d = soc().draft || blankDraft();
    if (!soc().draft) soc().draft = d;
    const step = d.step || 1;
    const tpl = SOC_TEMPLATES.find((t) => t.id === d.template);
    const title = tpl ? tpl.name : 'New post';
    let primary = 'Next';
    let disabled = false;
    if (step === 1) disabled = !d.accounts;
    if (step === 2) disabled = !d.template;
    if (step === 3) disabled = !socReady(d);
    if (step === 4) {
      primary = d.accounts === 'rh' ? 'Approve and post' : 'Send to the practice to OK';
      disabled = !socReady(d) || !!socBlocked(d) || !d.alt.trim();
    }
    const ask = step === 1 ? 'Whose accounts should this post use?' : step === 2 ? 'Which template?' : step === 3 ? 'Write the post.' : 'Check the image and the time.';
    let main = '';
    if (step === 1) {
      main = `<div class="choice-list" role="radiogroup" aria-label="Whose accounts">${socChoice("Referral Health’s accounts", d.accounts === 'rh', 'accounts:rh')}${socChoice("A practice’s accounts", d.accounts === 'practice', 'accounts:practice')}${socChoice("Both: a practice’s and Referral Health’s", d.accounts === 'both', 'accounts:both')}</div>`
        + (d.accounts && d.accounts !== 'rh' ? `<p class="small muted mt16">${esc(SOC_PRACTICE)}: Facebook connected · LinkedIn connected · Instagram connected.</p><p class="small muted">This version will ask ${esc(SOC_PRACTICE)} to OK it before anyone is posted.</p>` : '')
        + (d.accounts === 'rh' ? '<p class="small muted mt16">This version does not ask a practice to OK it.</p>' : '');
    }
    if (step === 2) {
      main = `<div class="choice-list" role="radiogroup" aria-label="Template">${SOC_TEMPLATES.map((t) => {
        const off = d.accounts === 'rh' && !t.forRh;
        return off ? `<p class="opt choice" aria-disabled="true"><span class="dot" aria-hidden="true"></span><span>${esc(t.name)} <span class="small">For practice posts only.</span></span></p>` : socChoice(t.name, d.template === t.id, 'template:' + t.id);
      }).join('')}</div>`;
    }
    if (step === 3) {
      const fields = [];
      if (d.template === 'hear') fields.push(field({ id: 'soc-easier', label: 'What is easier now', help: 'One true sentence about what has changed for referrers. Only what the practice has confirmed.', value: d.easier, bind: 'T.social.draft.easier', live: '1' }));
      if (d.template === 'thanks') fields.push(field({ id: 'soc-thanks', label: 'What you are thanking them for', help: 'Follows “Thank you for”. One line.', value: d.thanksFor, bind: 'T.social.draft.thanksFor', live: '1' }));
      if (d.template === 'news') {
        fields.push(field({ id: 'soc-new', label: 'Service or clinic', value: d.whatNew, bind: 'T.social.draft.whatNew', live: '1' }));
        fields.push(field({ id: 'soc-means', label: 'What it means for patients', value: d.whatMeans, bind: 'T.social.draft.whatMeans', live: '1' }));
        fields.push(field({ id: 'soc-from', label: 'From when', value: d.fromWhen, bind: 'T.social.draft.fromWhen', live: '1' }));
        fields.push(field({ id: 'soc-where', label: 'Where', value: d.where, bind: 'T.social.draft.where', live: '1' }));
      }
      if (d.template === 'update') {
        fields.push(field({ id: 'soc-changed', label: 'What changed', value: d.whatChanged, bind: 'T.social.draft.whatChanged', live: '1' }));
        fields.push(field({ id: 'soc-from', label: 'From when', value: d.fromWhen, bind: 'T.social.draft.fromWhen', live: '1' }));
      }
      if (d.template !== 'news') fields.push(field({ id: 'soc-how', label: 'How to refer', help: d.template === 'thanks' ? 'Filled from Kellaway Point Eye Specialists’ last post.' : 'Follows “To refer a patient,”.', value: d.howTo, bind: 'T.social.draft.howTo', live: '1' }));
      const mention = d.template === 'thanks' || d.template === 'hear' ? `<p class="mt16">${link(d.mention ? 'Remove Hannah Brooks' : 'Mention a referrer', 'soc-mention')}</p>${d.mention ? '<p class="small muted">Mentioned: Hannah Brooks, Tarrow Street Optometry</p>' : '<p class="small muted">Only people and clinics on the confirmed shortlist.</p>'}` : '';
      main = `<p class="small muted">The three versions update as you type.</p><div class="soc-grid mt16"><div class="soc-col">${fields.join('')}${mention}</div>${socCards(d)}</div>`;
    }
    if (step === 4) {
      main = `<div class="soc-grid"><div class="soc-col"><div class="ver ink"><p class="small">${esc(socPracticeName(d))}</p><p class="lead">${esc(tpl ? tpl.name : '')}</p></div><p class="small muted mt8">Nothing is uploaded in this prototype. A sample image stands in.</p>${field({ id: 'soc-alt', label: 'Alt text', help: 'What the image shows, for people who cannot see it.', value: d.alt, bind: 'T.social.draft.alt', live: '1' })}<div class="choice-list mt24" role="radiogroup" aria-label="When">${socChoice(d.accounts === 'rh' ? 'As soon as it is approved' : `As soon as ${SOC_PRACTICE} OKs it`, d.when === 'soon', 'when:soon')}${socChoice('Thu 26 Nov, 9:00 am', d.when === 'set', 'when:set')}</div><p class="small muted mt16">${d.accounts === 'rh' ? 'Nothing posts until you approve it.' : `Nothing posts until ${SOC_PRACTICE} OKs it.`}</p></div>${socCards(d)}</div>`;
    }
    const back = step > 1 ? link('Back', 'soc-back') : '';
    return peterBand({ title, back: ['Posts', 'posts'], lead: 'Draft · Saved as you type.' })
      + `<div class="wrap page post-page">${socSteps(step)}<h2 class="h2 post-ask">${esc(ask)}</h2>${main}<div class="form-end post-end">${btn('primary', primary, 'soc-next', { disabled })}${back}</div></div>`;
  }
  function viewPostOk() {
    const G = soc();
    if (G.done) return `<div class="ok-page"><h1 class="title">${esc(G.done.title)}</h1>${(G.done.lines || []).map((l) => `<p class="mt8">${esc(l)}</p>`).join('')}</div>`;
    const p = G.posts.find((x) => x.status === 'waiting');
    if (!p || !p.copy) return `<div class="ok-page"><h1 class="title">Nothing is waiting for an OK.</h1></div>`;
    const owner = p.accounts === 'rh' ? 'Referral Health' : SOC_PRACTICE;
    const whenLine = p.whenMode === 'set' ? 'Thursday 26 November, 9:00 am' : 'As soon as you OK it';
    if (G.okMode === 'ask') {
      return `<div class="ok-page"><h1 class="title">A post for your OK</h1>${field({ id: 'soc-change-note', label: 'What would you like changed?', value: G.changeNote || '', bind: 'T.social.changeNote', live: '1', err: G.changeErr })}<div class="mt16">${btn('primary', 'Send to Referral Health', 'soc-change-send')}</div><p class="mt16">${link('Cancel', 'soc-ok-cancel')}</p></div>`;
    }
    if (G.okMode === 'no') {
      return `<div class="ok-page"><h1 class="title">A post for your OK</h1>${field({ id: 'soc-no-note', label: 'Why not? (optional)', value: G.noNote || '', bind: 'T.social.noNote', live: '1' })}<div class="mt16">${btn('primary', 'Tell Referral Health not to post it', 'soc-decline-send')}</div><p class="mt16">${link('Cancel', 'soc-ok-cancel')}</p></div>`;
    }
    const where = ['Facebook', 'LinkedIn', 'Instagram'].map((n) => `<p>${n}: ${esc(owner)}</p>`).join('')
      + (p.accounts === 'both' ? `<p class="mt8">It also goes on Referral Health’s Facebook, LinkedIn and Instagram.</p>` : '');
    const versions = ['Facebook', 'LinkedIn', 'Instagram'].map((n) => `<h3>On ${n}</h3><p>${esc(p.copy[n])}</p>`).join('');
    const mentioned = p.mention ? `<h2 class="h2 mt16">Mentioned</h2><p>Hannah Brooks, Tarrow Street Optometry</p><p class="small muted">Everyone mentioned is from your confirmed clinics.</p>` : '';
    return `<div class="ok-page"><h1 class="title">A post for your OK</h1><p class="mt8">For ${esc(SOC_PRACTICE)}. Nothing goes on your accounts until you say yes.</p><h2 class="h2 mt16">Where it goes</h2>${where}<h2 class="h2 mt16">When</h2><p>${esc(whenLine)}</p><h2 class="h2 mt16">The post</h2><div class="ver">${versions}</div><p class="small muted mt16">Image description: ${esc(p.alt || 'An eye chart on a clinic wall.')}</p>${mentioned}<div class="mt16">${btn('primary', 'OK to post', 'soc-ok')}</div><p class="mt16">${link('Ask for a change', 'soc-change')}</p><p>${link('Don’t post this', 'soc-decline')}</p></div>`;
  }
  /* =====================================================================
     PROTOTYPE CHROME, ROUTER, ACTIONS
     ===================================================================== */
  const STATES = [
    ['Practice side', [['P1 empty', 'p1-empty'], ['P1 files, a month short', 'p1-files'], ['P1 file with patient records', 'p1-patient'], ['P1 file cannot be read', 'p1-unreadable'], ['P1 typed in', 'p1-typed'], ['P1b Check', 'p1b'], ['P2 Building', 'p2'], ['P2 being checked by hand', 'p2-hand'],
      ['R1 gone quiet', 'r1'], ['R1 nobody gone quiet', 'r1-nobody'], ['R1 partial, typed in', 'r1-typed'], ['R1 partial, month short', 'r1-missing'], ['C1 Pick referrer clinics', 'c1'], ['Who should contact these referrer clinics?', 'who'], ['Your practice will contact them', 'will-contact'], ['D1 Setting up Referral Health to contact them', 'd1'], ['D1 not sent', 'd1-notsent'], ['D1 change mode', 'd1-change'], ['D2 Call requested', 'd2'], ['N1 Not now', 'n1'], ['N1 set-up cancelled', 'n1-cancelled']]],
    ['Practice page at each team stage', [['Call booked', 'd2-booked'], ['Call did not go ahead, follow-up', 'd2-dnh'], ['Call did not go ahead, re-book', 'd2-rebook'], ['Call held', 'd2-held'], ['Summary sent', 'd2-summary'], ['Stop the set-up?', 'd2-stop-confirm'], ['Level chosen, starts by a date', 'd2-signed'], ['Level chosen, clinics not confirmed', 'd2-blocked'], ['Contacting started', 'd2-started'], ['Not now after the call', 'd2-teamnotnow'], ['Not now after a missed call', 'd2-noshow-notnow'], ['You stopped the set-up', 'd2-stopped']]],
    ['Referral Health side', [['W1 Home', 'w1'], ['W1 nothing waiting', 'w1-empty'], ['W2 Hand check, to do', 'w2'], ['W2 Hand check, released', 'w2-released'], ['W3 new request', 'w3'], ['W3 contact, after Message left', 'w3-message'], ['W3 booking', 'w3-booking'], ['W3 booked, prep', 'w3-prep'], ['W3 booked time has passed', 'w3-passed'], ['W3 call did not happen', 'w3-dnh'], ['W3 record, draft', 'w3-record'], ['W3 summary preview', 'w3-summary'], ['W3 summary sent', 'w3-sent'], ['W3 summary not sent', 'w3-failed'], ['W3 cancelled by the practice', 'w3-cancelled'],
      ['W3 changed by the practice', 'w3-changed'], ['W3 follow-up call due', 'w3-fu'], ['W3 follow-up decision', 'w3-fu-decision'], ['W3 tell the practice, signed up', 'w3-tell'], ['W3 tell the practice, no-show', 'w3-tell-noshow'], ['W3 step 3 job', 'w3-step3'], ['W3 step 3 blocked', 'w3-blocked'], ['W3 contacting started', 'w3-started'], ['W3 not now after the call', 'w3-teamnotnow'], ['W3 withdrew after the call', 'w3-withdrew'], ['W3 cancelled, the call did happen', 'w3-didhappen'], ['W1 Home with step 3 job', 'w1-step3'], ['W1 Home with a withdrawal', 'w1-withdrew']]],
    ['Posts', [['Posts list', 'posts'], ['New post', 'post'], ['Practice OK', 'post-ok']]]
  ];
  let protoNote = '';
  function protoBar() {
    const skip = '<button type="button" class="skip" data-act="skip">Skip to main content</button>';
    const line = `<div class="proto-line" role="note"><div class="wrap"><span>${esc(W.banner)}</span>${protoNote ? `<span>${esc(protoNote)}</span>` : ''}</div></div>`;
    // Facilitator controls show only after #facilitator. Anyone opening a plain link or coming from the homepage never sees them.
    if (S.mode || S.fac === false) return skip + line;
    const side = PETER_ROUTE(S.route) ? 'peter' : 'practice';
    const sel = (id, label, opts, val, act) => `<span class="inline" style="gap:8px"><label class="fl" for="${id}">${esc(label)}</label><select id="${id}" data-fac="${act}">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></span>`;
    return skip + line + `<div class="fac" role="region" aria-label="Facilitator controls"><div class="wrap"><span class="fl">Facilitator</span>
      <span class="opts" role="radiogroup" aria-label="Side">${pill(W.sidePractice, side === 'practice', 'side', 'practice')}${pill(W.sidePeter, side === 'peter', 'side', 'peter')}</span>
      ${sel('fac-case', W.tryCase, Object.entries(W.cases), S.P.pcase, 'case')}
      ${sel('fac-sign', 'Signed in', D.peter.consultants.map((c) => [c, c]), S.T.signedIn, 'signin')}
      ${S.route === 'p2-hand' ? link(W.simulateLink, 'simulate-link') : ''}
      <details class="states"><summary>States</summary><div class="states-panel">${STATES.map(([g, items]) => `<h3>${esc(g)}</h3>${items.map(([l, id]) => `<button type="button" data-act="preset" data-arg="${id}">${esc(l)}</button>`).join('')}`).join('')}
        <h3>Failures</h3><label class="tick-label">${tick(S.failNext ? 'on' : 'off', 'failnext', '1', 'Make the next send fail')}Make the next send fail</label>
        <h3>Participant links</h3><p>#test-practice starts the practice side at the first step with no facilitator controls. #test-team starts the Referral Health side at Home with the seeded queue. #new-tester clears the last person’s report and opens the homepage. #facilitator brings these controls back.</p></div></details>
      ${S.confirmReset ? `<span class="proto-msg">Start again? This clears everything in this prototype.</span>${link(W.reset, 'reset-go')}${link('Cancel', 'reset-cancel')}` : link(W.reset, 'reset')}${S.flash ? `<span class="proto-msg" role="status">${esc(S.flash)}</span>` : ''}</div></div>`;
  }
  const PRACTICE = { p1: viewP1, p1b: viewP1b, p2: viewP2, 'p2-hand': viewP2Hand, report: viewReport, choose: viewChoose, who: viewWho, 'will-contact': viewSelf, decision: viewD1, received: viewD2, 'not-now': viewN1 };
  const PETER = { home: viewHome, 'hand-check': viewHand, posts: viewPosts, post: viewPost, 'post-ok': viewPostOk };
  const PETER_ROUTE = (r) => PETER[r] || /^practice-[a-z]+$/.test(r);
  const viewFor = (r) => PRACTICE[r] || PETER[r] || (/^practice-[a-z]+$/.test(r) ? viewPracticePage : null);
  function routeFromHash() { const h = (location.hash || '').replace(/^#/, ''); return /^[a-z0-9-]+$/i.test(h) && viewFor(h) ? h : null; }
  function go(route) { if (location.hash.replace('#', '') === route) { S.route = route; schedule(); } else location.hash = route; }
  let pending = false, restoring = false, buildTimer = null;
  function schedule() { if (pending) return; pending = true; Promise.resolve().then(() => { pending = false; render(); }).catch((e) => { pending = false; console.error('[RH prototype] render failed', e); }); }
  const TITLES = { p1: 'Add three months of referrals', p1b: 'Check what we read', p2: 'Building your free report', 'p2-hand': 'Your files are sent', report: 'Your referral report', choose: 'Pick referrer clinics', who: 'Who should contact these referrer clinics?', 'will-contact': 'You’re done', decision: 'A free call from Referral Health', received: 'Referral Health will call you', 'not-now': 'You’re done', home: 'Needs action', 'hand-check': 'Hand check', posts: 'Posts', post: 'New post', 'post-ok': 'A post for your OK' };
  // A build counts only once its report opens. Leaving the building screen any other way puts the earlier report and pick back, and Referral Health hears nothing.
  function settleBuild() {
    if (P.before && S.route !== 'p2') {
      const b = P.before; P.before = null;
      if (S.route !== 'report') Object.assign(P, b);
      else if (active()) { P.request.ds = clone(P.ds); P.request.picks = clone(P.picks); const k = kellaway(); if (k) { k.changed = { at: stamp(null), items: [{ field: 'Report', old: 'Earlier numbers', now: 'Replaced numbers' }], ack: false }; logH(k, k.changed.at, 'Changed: numbers replaced', 'Practice'); } }
    }
    // While a request is live, every screen but the pick screen shows the pick that was sent.
    if (active() && !P.before && S.route !== 'p2' && S.route !== 'choose' && JSON.stringify(P.picks) !== JSON.stringify(P.request.picks)) P.picks = clone(P.request.picks);
  }
  function render() {
    sync(); settleBuild(); ensureSocial(); reseat(); protoNote = '';
    const a = document.activeElement, fid = a && a.id, sel = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
    const fact = a && a.dataset && a.dataset.act ? [a.dataset.act, a.dataset.arg] : null, fprim = a && a.closest && a.closest('.band-act .btn, .next .btn, .who-bar .btn, .form-end .btn'), inApp = a && app.contains(a) && a !== document.body;
    const openStates = !!document.querySelector('.states[open]');
    const route = S.route;
    // Text left invalid in the estimate field is not kept: on return she sees her last valid figure.
    if (route !== 'report') { P.valueText = null; P.valueErr = ''; }
    S.last[PETER_ROUTE(route) ? 'peter' : 'practice'] = route;
    const view = (viewFor(route) || viewP1)();
    if (!view) return;
    app.innerHTML = protoBar() + `<main id="main">${view}</main>`;
    if (openStates) { const d = document.querySelector('.states'); if (d) d.open = true; }
    const pr = /^practice-/.test(route) ? S.T.pr[route.replace('practice-', '')] : null;
    document.title = `${pr ? pr.name : TITLES[route] || ''} · ${W.title}`;
    let el = fid ? document.getElementById(fid) : null;
    if (!el && fact) el = app.querySelector(`[data-act="${fact[0]}"]${fact[1] != null ? `[data-arg="${CSS.escape(fact[1])}"]` : ''}`);
    if (!el && fprim) el = app.querySelector('.band-act .btn, .next .btn, .who-bar .btn, .form-end .btn');
    if (!el && inApp) el = document.getElementById('main-h');
    // Radio groups: one tab stop each (the chosen option, or the first); arrows move and choose.
    app.querySelectorAll('[role="radiogroup"]').forEach((g) => { const rs = [...g.querySelectorAll('[role="radio"]')]; const on = rs.find((x) => x.getAttribute('aria-checked') === 'true') || rs[0]; rs.forEach((x) => { x.tabIndex = x === on ? 0 : -1; }); });
    if (S.focusHeading) { S.focusHeading = false; el = document.getElementById('main-h'); }
    if (el) { restoring = true; el.focus({ preventScroll: true }); restoring = false; if (sel && el.id === fid && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not text */ } } }
    clearTimeout(buildTimer);
    if (route === 'p2' && !S.hold) buildTimer = setTimeout(() => { if (S.route === 'p2') go('report'); }, 1600);
    // The ending line shows on Home once: it stays while Peter is on Home, and goes once he leaves it.
    if (S.T.homeLine) { if (route === 'home') S.T.homeLineShown = 1; else if (S.T.homeLineShown) { S.T.homeLine = ''; S.T.homeLineShown = 0; } }
    save();
  }

  function modeRoute() {
    const h = (location.hash || '').replace(/^#/, '');
    if (h === 'from-home') { S.mode = ''; S.fac = false; sync(); S.route = nowPage(); location.replace('#' + S.route); return true; }
    if (h === 'test-practice') { S = fresh('practice'); S.route = 'p1'; sync(); location.replace('#p1'); return true; }
    if (h === 'test-team') { S = fresh('team'); sync(); ensureRequest(); S.clockMs = parseDT(K.received); S.route = 'home'; location.replace('#home'); return true; }
    // Between testers on one browser: forget the last person's report and start at the homepage.
    if (h === 'new-tester') { S = fresh(); sync(); try { localStorage.removeItem(KEY); } catch (e) { /* none */ } location.replace(HOME); return true; }
    if (h === 'facilitator') { S.mode = ''; S.fac = true; location.replace('#' + (S.route || 'p1')); return true; }
    return false;
  }
  window.addEventListener('hashchange', () => {
    if (modeRoute()) return;
    const r = routeFromHash(); if (!r) return;
    if (S.mode === 'practice' && PETER_ROUTE(r)) { location.replace('#' + (PRACTICE[S.route] ? S.route : 'p1')); return; }
    if (S.mode === 'team' && PRACTICE[r]) { location.replace('#' + (PETER_ROUTE(S.route) ? S.route : 'home')); return; }
    const changed = r !== S.route;
    S.route = r;
    if (changed) { S.focusHeading = true; S.flash = ''; }
    render();
    if (changed) { const t = S.scrollTo && document.getElementById(S.scrollTo); S.scrollTo = null; if (t) t.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }
  });


  /* ---------- Shared state helpers ---------- */
  const active = () => !!(P.request && !P.request.cancelled && !teamEnded());
  // What the practice page shows follows the team's recorded stage (decision 38). Read only: nothing is created here.
  function teamK() { return P.request && S.T && S.T.pr ? S.T.pr.kellaway || null : null; }
  function pStage() {
    if (!P.request) return 'none';
    if (P.request.stopped) return 'stopped';
    const k = teamK(); if (!k || k.cancelled) return 'requested';
    if (k.notNow || (k.closed && !k.job)) return k.held ? 'teamnotnow' : 'noshow-notnow';
    if (k.levelAsked && !k.level) return 'levelask';
    if (k.job && k.job.started) return 'started';
    if (k.level && k.job) return k.job.blocked ? 'signed-blocked' : 'signed';
    if (k.sum.sent) return 'summary';
    if (k.held) return 'held';
    if (k.followupDue) return 'dnh-follow';
    if (k.dnhRebook) return 'dnh-rebook';
    if (k.booking) return 'booked';
    return 'requested';
  }
  // The practice's name for its list (content fixes 22 Dec): first pick until the summary is sent, then confirmed or to confirm.
  const recConfirmed = (k) => !!(k && k.rec && k.recDone && k.rec.status === 'Confirmed with the practice');
  const listShown = (k) => !!(k && k.sum && k.sum.sent);
  const stillToConfirm = (k) => !!(k && k.held && !recConfirmed(k));
  function postCall() { return ['held', 'summary', 'levelask', 'signed', 'signed-blocked', 'started', 'teamnotnow'].includes(pStage()); }
  function teamEnded() { const s = pStage(); return s === 'teamnotnow' || s === 'noshow-notnow'; }
  // One "now page" for every way in that names no screen: the homepage button, the plain link and the step 1 panel (return journey, 22 Dec).
  function nowPage() {
    if (!P.ds) return P.handSent ? 'p2-hand' : 'p1';
    if (P.request) return P.request.cancelled && !P.request.stopped ? 'not-now' : 'received';
    if (P.ending) return endingRoute();
    const last = S.last && S.last.practice;
    return ['choose', 'who', 'decision'].includes(last) ? last : 'report';
  }
  // Where the practice stands, in one clause that repeats the title of the page it leads to. Null when nothing has been chosen yet.
  function whereNow() {
    if (!P.ds) return null;
    const r = rep(), n = pickCount(), talk = !r.quiet.length && !n;
    const away = 'Go back to where you left off', setup = 'Go to your set-up';
    if (!P.request) {
      if (P.ending === 'self') return { text: 'You chose to contact the clinics you picked yourselves.', label: away };
      if (P.ending === 'n1') return { text: n ? 'You chose Not now. Nobody from Referral Health will contact you or these clinics.' : 'You chose Not now. Nobody from Referral Health will contact you.', label: away };
      return null;
    }
    if (P.request.cancelled && !P.request.stopped) return { text: 'You cancelled your set-up. Nobody from Referral Health will call you or contact any clinics.', label: away };
    const k = teamK(), ps = pStage(), b = k && k.booking;
    const fu = k && k.followupDue ? longDay(k.followupDue) : '', moved = k && k.dnhWhat === 'Moved to another time';
    const say = {
      requested: talk ? 'Referral Health will call you about your report.' : 'Set-up has started. Referral Health will call you within one business day.',
      booked: b ? `Your call is booked for ${longDay(b.date)}, ${b.time}.` : '',
      'dnh-follow': `${moved ? 'Your call is moving to another time.' : 'Your call did not go ahead.'} Referral Health will be in touch on ${fu}.`,
      'dnh-rebook': moved ? 'Your call is moving to another time. Referral Health will be in touch to find another time.' : 'Your call did not go ahead. Referral Health will be in touch to find another time.',
      held: 'Your call is done. Your summary comes next.',
      summary: talk ? 'Your summary is in your email.' : `Your summary is in your email. Referral Health follows up on ${fu}.`,
      levelask: 'Referral Health will call you about how much help you need.',
      signed: k && k.job ? `Referral Health starts contacting your confirmed clinics by ${longDay(k.job.date)}.` : '',
      'signed-blocked': 'Referral Health starts once your clinics are confirmed.',
      started: 'Referral Health is contacting your confirmed clinics.',
      stopped: 'You stopped the set-up. Nobody from Referral Health will contact you.',
      teamnotnow: 'Nobody from Referral Health will contact you for now.',
      'noshow-notnow': 'Nobody from Referral Health will contact you for now.',
    }[ps];
    // "Go to your set-up" only while a set-up is live; every ending, stopped included, goes back to where she left off.
    return say ? { text: say, label: talk || teamEnded() || ps === 'stopped' ? away : setup } : null;
  }
  // The come-back line names only a link that was really sent (return journey, section 8).
  const linkSentTo = () => P.lastSent || (P.ds && P.ds.hand && P.handSent) || '';
  function comeBack(onD2) {
    const to = linkSentTo(), k = teamK();
    if (to) return `To come back, open this page on this device, or use the link sent to ${to}.`;
    if (onD2 && k && k.sum && k.sum.sent) return 'To come back, open this page on this device, or use the link in your summary email.';
    return 'To come back, open this page on this device.';
  }
  // "Add newer numbers" on an ending, only when no call was held (the post-call path waits on finding B).
  const newerLink = () => (teamK() && teamK().held ? '' : link('Add newer numbers', 'go', 'p1'));
  // Leaves a screen that is untrue while a call request is live, without adding a step to the browser's Back.
  function toReceived() { P.change = null; P.confirmCancel = false; P.ending = 'd2'; location.replace('#received'); return ''; }
  function resetReportState(kind) {
    P.ds = buildDataset(kind); P.picks = defaultPicks(compute(P.ds)); P.open = {}; P.popen = {}; P.grp = {}; P.cOpen = false; P.cFilter = '';
    if (compute(P.ds).quiet.some((c) => c.name === D.openOnReport)) P.open[D.openOnReport] = true;
  }
  function sampleFields() { return { name: D.practice.manager, practice: D.practice.name, contact: D.practice.contact, someone: false, otherName: '', otherContact: '', best: D.practice.bestTime }; }
  function ensureRequest() {
    if (!P.ds) resetReportState('clean');
    if (!active()) {
      Object.assign(P.d1, sampleFields(), { errs: {}, notSent: false, sending: false });
      P.request = { fields: sampleFields(), ds: clone(P.ds), picks: clone(P.picks), value: estValue() };
      P.ending = 'd2'; delete S.T.pr.kellaway;
      S.clockMs = Math.max(now(), parseDT(K.received));
    }
  }
  function validateD1() {
    const d = P.d1, e = {};
    if (!d.name.trim()) e.name = 'Enter your name';
    if (!d.practice.trim()) e.practice = 'Enter your practice name';
    if (!d.contact.trim()) e.contact = 'Enter an email or phone number';
    else if (!(isEmail(d.contact) || isPhone(d.contact))) e.contact = 'That does not look like an email or phone number. Check it and try again.';
    return e;
  }
  function actOn(pr, text, fn) {
    const snap = { pr: clone(pr), clock: S.clockMs };
    fn();
    pr.touched = true; pr.isNew = false;
    pr.confirm = text ? { text: typeof text === 'function' ? text() : text, undo: snap } : null;
  }
  function logH(pr, at, what, who) { pr.history.push([at, who || S.T.signedIn, what]); }
  function doHeld(pr, at) {
    actOn(pr, () => `Call marked as held, ${noYear(pr.held)}. The record is open below.`, () => {
      pr.held = at.split(',')[0]; pr.dnh.open = false; pr.rec = newRecFor(pr); logH(pr, at, 'Call marked as held');
    });
  }
  const cardFor = (label, then) => ({ label, ms: parseDT(label), then });
  // Booking uses a date and a time input; the record keeps the shown form ("Fri 20 Nov 2026", "2:30 pm").
  const pad2 = (n) => String(n).padStart(2, '0');
  function isoD(s) { s = String(s || '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const ms = dayMs(s); if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function hmT(s) { s = String(s || '').trim(); if (/^\d{2}:\d{2}$/.test(s)) return s; const m = s.match(/^(\d{1,2}):(\d{2}) ?([ap]m)$/i); if (!m) return ''; let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; return `${pad2(h)}:${m[2]}`; }
  function showD(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${fmtDay(new Date(+m[1], +m[2] - 1, +m[3]).getTime())} ${m[1]}` : String(s || '').trim(); }
  function showT(s) { const m = String(s || '').match(/^(\d{2}):(\d{2})$/); return m ? fmtTime(new Date(2026, 0, 1, +m[1], +m[2]).getTime()) : String(s || '').trim(); }
  // A level chosen at a follow-up: signed up, the step 3 job, then tell the practice.
  function fuDecide(pr, tier, holder, date, at) {
    // The record and the summary already sent stay as they were; the level lives on the practice.
    pr.level = { tier, at };
    pr.job = { holder, date, blocked: !pr.rec || pr.rec.status !== 'Confirmed with the practice', started: null };
    pr.followupDue = null; pr.outcome = { type: 'Signed up', date: '' };
    pr.tell = newTell(pr, pr.job.blocked ? 'signed-blocked' : 'signed');
    logH(pr, at, `Level chosen: ${tier}`);
  }

  const ACT = {
    /* chrome */
    skip() { const h = document.getElementById('main-h'); if (h) h.focus(); },
    side(arg) {
      // With a request, the practice side opens the practice's current page, not Add your numbers.
      const early = ['p1', 'p1b', 'p2', 'p2-hand'];
      if (arg !== 'peter' && P.request && (!S.last[arg] || early.includes(S.last[arg]))) { go(P.request.cancelled && !P.request.stopped ? 'not-now' : 'received'); return; }
      go(S.last[arg] || (arg === 'peter' ? 'home' : 'p1'));
    },
    reset() { S.confirmReset = true; schedule(); },
    'reset-cancel'() { S.confirmReset = false; schedule(); },
    'reset-go'() { const mode = S.mode, fac = S.fac; S = fresh(mode); S.fac = fac; sync(); S.flash = W.resetDone; try { localStorage.removeItem(KEY); } catch (e) { /* none */ } go(mode === 'team' ? 'home' : 'p1'); window.scrollTo(0, 0); schedule(); },
    failnext() { S.failNext = !S.failNext; schedule(); },
    preset(arg) { PRESET[arg](); const d = document.querySelector('.states'); if (d) d.open = false; window.scrollTo(0, 0); },
    go(arg) { go(arg); },
    'soc-new'() { soc().draft = blankDraft(); soc().note = ''; go('post'); },
    'soc-fold'(arg) { const G = soc(); if (arg === 'posted') G.showPosted = !G.showPosted; else G.showClosed = !G.showClosed; schedule(); },
    'soc-pick'(arg) {
      const d = soc().draft; if (!d) return;
      const [key, val] = arg.split(':');
      if (key === 'accounts') { d.accounts = val; if (val === 'rh' && d.template && d.template !== 'news') d.template = ''; }
      if (key === 'template') d.template = val;
      if (key === 'when') d.when = val;
      schedule();
    },
    'soc-mention'() { const d = soc().draft; if (d) d.mention = !d.mention; schedule(); },
    'soc-back'() { const d = soc().draft; if (d && d.step > 1) d.step -= 1; schedule(); },
    'soc-next'() {
      const G = soc(), d = G.draft; if (!d) return;
      if (d.step < 4) { d.step += 1; schedule(); return; }
      const copy = socVersions(d);
      const line = copy.Facebook.replace(/\s+/g, ' ').slice(0, 72) + '…';
      const status = d.accounts === 'rh' ? (d.when === 'set' ? 'scheduled' : 'posted') : 'waiting';
      G.posts.unshift({ id: 'p' + Date.now(), accounts: d.accounts, template: (SOC_TEMPLATES.find((t) => t.id === d.template) || {}).name || '', line, status, whenMode: d.when, when: 'Thu 26 Nov, 9:00 am', holder: S.T.signedIn, alt: d.alt, mention: !!d.mention, copy });
      G.note = status === 'waiting' ? `Sent to ${SOC_PRACTICE} for their OK. It posts as soon as they OK it.` : status === 'scheduled' ? 'Scheduled for Thu 26 Nov, 9:00 am.' : 'Posted to Facebook, LinkedIn and Instagram.';
      G.draft = null;
      go('posts');
    },
    'soc-open-ok'() { const G = soc(); G.done = null; G.okMode = ''; go('post-ok'); },
    'soc-ok'() {
      const G = soc();
      const p = G.posts.find((x) => x.status === 'waiting');
      if (p && p.whenMode === 'set') {
        p.status = 'scheduled';
        G.note = `${SOC_PRACTICE} OK'd the post. Scheduled for Thu 26 Nov, 9:00 am.`;
        G.done = { title: "You're done. It's OK'd.", lines: ['It goes on your accounts on Thursday 26 November at 9:00 am.', 'There is nothing more to do. You can close this page.'] };
      } else if (p) {
        p.status = 'posted';
        G.note = 'Posted to Facebook, LinkedIn and Instagram.';
        G.done = { title: "You're done. It's on its way.", lines: ['It goes on your accounts now.', 'There is nothing more to do. You can close this page.'] };
      }
      G.okMode = '';
      schedule();
    },
    'soc-change'() { soc().okMode = 'ask'; soc().changeErr = ''; schedule(); },
    'soc-decline'() { soc().okMode = 'no'; schedule(); },
    'soc-ok-cancel'() { soc().okMode = ''; schedule(); },
    'soc-change-send'() {
      const G = soc();
      const note = (G.changeNote || '').trim();
      if (!note) { G.changeErr = 'Write what you would like changed.'; schedule(); return; }
      const p = G.posts.find((x) => x.status === 'waiting');
      if (p) p.status = 'draft';
      G.note = `${SOC_PRACTICE} asked for a change.`;
      G.done = { title: "You're done. Your change request is sent.", lines: [`What you asked: "${note}"`, 'A person from Referral Health will make the change and send you the new version to OK.', 'You can close this page.'] };
      G.okMode = ''; G.changeNote = ''; G.changeErr = '';
      schedule();
    },
    'soc-decline-send'() {
      const G = soc();
      const reason = (G.noNote || '').trim();
      const p = G.posts.find((x) => x.status === 'waiting');
      if (p) p.status = 'closed';
      G.note = `${SOC_PRACTICE} said not to post this.`;
      G.done = { title: "You're done. This post will not go out.", lines: [...(reason ? [`Your reason: "${reason}"`] : []), 'Referral Health has your answer.', 'You can close this page.'] };
      G.okMode = '';
      schedule();
    },
    // The way back from a drill-in. From a practice page opened in All practices, back lands on that list.
    back(arg) { if (arg === 'all-practices') { S.scrollTo = 'all-practices'; go('home'); return; } if (['received', 'not-now', 'will-contact', 'who', 'decision', 'choose'].includes(arg)) { if (P.change === 'pick') P.change = null; P.confirmCancel = false; } if (arg === 'received' || arg === 'not-now' || arg === 'will-contact') { P.change = null; P.confirmCancel = false; } go(arg); },
    'go-now'() { go(nowPage()); },
    step(arg) { if (arg === 'choose' && P.ending) { P.change = 'pick'; P.pickReturn = endingRoute(); } go(arg); },
    jump(arg) { const el = document.getElementById(arg); if (el) { el.scrollIntoView({ block: 'start' }); const f = el.querySelector('input,select,button,a'); if (f) f.focus({ preventScroll: true }); } },
    'simulate-link'() { resetReportState('clean'); P.ds.hand = true; P.handReleased = true; go('report'); },
    /* P1 */
    method(arg) { P.method = arg; schedule(); },
    'use-sample'() { const c = P.pcase === 'typed' ? 'clean' : P.pcase; if (!P.files.length) { P.files = CASE_FILES[c].slice(); P.problem = c === 'patient' || c === 'unreadable' ? c : null; } else { CASE_FILES[c === 'nobody' ? 'nobody' : 'clean'].forEach((id) => { if (!P.files.includes(id)) P.files.push(id); }); P.problem = null; } schedule(); setTimeout(() => { const b = app.querySelector('[data-act="build"]'); const el = b && b.getAttribute('aria-disabled') !== 'true' ? b : app.querySelector('main .alert .link'); if (el) el.focus(); }, 0); },
    'remove-file'(arg) { P.files = P.files.filter((f) => f !== arg); P.shortOK = false; if (!P.files.length) { P.problem = null; P.without = null; } schedule(); },
    'add-missing'() { if (!P.files.includes('g10')) P.files.push('g10'); P.problem = null; P.without = null; schedule(); },
    'choose-other'() { ACT['add-missing'](); },
    'short-ok'() { P.shortOK = true; ACT.build(); },
    'build-without'() { P.without = P.problem; P.handOpen = false; schedule(); },
    'open-hand'() { P.handOpen = true; schedule(); setTimeout(() => { const el = document.getElementById('hand-email'); if (el) el.focus(); }, 0); },
    'close-hand'() { P.handOpen = false; schedule(); },
    'typed-fill'() { P.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() })).concat(emptyRows(10 - D.typed.length)); P.typedPeople = 0; schedule(); },
    'typed-add'() { P.typedRows.push({ name: '', m: ['', '', ''], people: [] }); schedule(); },
    'typed-people'(arg) { P.typedPeople = +arg; schedule(); setTimeout(() => { const el = document.getElementById(`t-p-${arg}-0`); if (el) el.focus(); }, 0); },
    'typed-clear'() { P.typedRows = emptyRows(10); P.typedKept = false; schedule(); },
    build() {
      if (blocker()) return;
      const before = { ds: P.ds, picks: P.picks, open: P.open, copy: P.copy };
      const kind = P.method === 'typed' ? 'typed' : P.pcase === 'nobody' ? 'nobody' : P.files.includes('g10') ? 'clean' : 'missing';
      resetReportState(kind); P.copy = { open: false, email: P.copy.email, err: '', sent: '' }; S.hold = false;
      P.before = before;
      go('p2');
    },
    'build-p1b'() { P.files = CASE_FILES.clean.slice(); resetReportState('clean'); P.ds.pairs = true; S.hold = false; go('p2'); },
    'p1b-hand'() { P.pcase = 'unreadable'; P.files = CASE_FILES.unreadable.slice(); P.problem = 'unreadable'; P.handOpen = true; go('p1'); },
    'p1b-noclinic'() { P.p1b.noClinic = !P.p1b.noClinic; schedule(); },
    pair(arg) { const [i, v] = arg.split(':'); P.p1b.pairs[+i] = v === '1'; schedule(); },
    'cancel-build'() { clearTimeout(buildTimer); S.hold = false; go('p1'); },
    'change-hand-email'() { P.handEdit = !P.handEdit; P.handEmail = P.handSent || ''; schedule(); },
    'hand-to-typed'() { P.method = 'typed'; go('p1'); },
    /* Report and choice */
    ropen(arg) { P.open[arg] = !P.open[arg]; schedule(); },
    kopen(arg) { S.T.kopen = S.T.kopen || {}; S.T.kopen[arg] = !S.T.kopen[arg]; schedule(); },
    popen(arg) { P.popen[arg] = !P.popen[arg]; schedule(); },
    grp(arg) { P.grp[arg] = !P.grp[arg]; schedule(); },
    'c-open'() { P.cOpen = !P.cOpen; schedule(); },
    replace() { P.replaceOpen = !P.replaceOpen; schedule(); },
    'est-reset'() {
      const r = rep(), was = estShown(); clearTimeout(estTimer);
      P.value = EST_DEFAULT; P.valueText = null; P.valueErr = '';
      const el = document.getElementById('est-value'); if (el) { el.value = fmtValue(EST_DEFAULT); estPatch(); el.focus(); } else schedule();
      estSend(); save();
      if (r && r.count * EST_DEFAULT !== was) { estSaid = r.count * EST_DEFAULT; say(`Estimate back to ${money(estSaid)}, at ${money(EST_DEFAULT)} a referral.`); }
    },
    'replace-go'() { P.replaceOpen = false; P.files = []; P.problem = null; P.without = null; P.shortOK = false; go('p1'); },
    pick(arg) { const c = compute(P.ds).byName[arg]; const on = pickState(P.picks, c) !== 'on'; P.picks[arg] = { on, people: {} }; c.people.forEach((p) => { P.picks[arg].people[p.name] = on; }); schedule(); },
    'pick-person'(arg) {
      const [cn, pn] = arg.split('|'); const c = compute(P.ds).byName[cn];
      if (!P.picks[cn]) { P.picks[cn] = { on: false, people: {} }; c.people.forEach((p) => { P.picks[cn].people[p.name] = false; }); }
      const p = P.picks[cn]; const cur = p.on && p.people[pn] !== false;
      if (!p.on) { c.people.forEach((x) => { p.people[x.name] = false; }); p.on = true; }
      p.people[pn] = !cur;
      if (!c.people.some((x) => p.people[x.name])) p.on = false;
      schedule();
    },
    'copy-open'() { P.copy.open = true; schedule(); setTimeout(() => { const el = document.getElementById('copy-email'); if (el) el.focus(); }, 0); },
    'copy-again'() { if (S.route === 'report') P.copy.sent = ''; P.copy.open = true; P.copy.err = ''; schedule(); setTimeout(() => { const el = document.getElementById('copy-email'); if (el) el.focus(); }, 0); },
    'copy-cancel'() { P.copy.open = false; P.copy.err = ''; schedule(); setTimeout(() => { const el = app.querySelector(P.copy.sent ? '[data-act="copy-again"]' : '[data-act="copy-open"]'); if (el) el.focus(); }, 0); },
    talk() { P.fromNobody = true; P.d1From = 'report'; go('decision'); },
    'choose-anyway'() { P.cOpen = true; go('choose'); },
    'not-now'() { P.ending = 'n1'; P.cancelledLine = false; P.change = null; P.pickReturn = null; go('not-now'); },
    'to-who'() { if (!pickCount()) return; P.change = null; P.pickReturn = null; go('who'); },
    'who-self'() { P.ending = 'self'; P.cancelledLine = false; P.change = null; go('will-contact'); },
    'who-ask'() { P.d1From = 'who'; P.change = null; P.d1.notSent = false; go('decision'); },
    'ask-later'() { P.d1From = 'will-contact'; P.change = null; P.d1.notSent = false; go('decision'); },
    'change-pick'() { P.change = 'pick'; P.sendFail = false; P.pickEntryN = pickCount(); P.pickReturn = P.ending ? endingRoute() : S.route; go('choose'); },
    'change-pick-d1'() { P.change = 'pick'; P.sendFail = false; P.pickEntryN = pickCount(); P.pickReturn = S.route === 'decision' ? 'decision' : 'who'; go('choose'); },
    'save-pick'() {
      const back = P.pickReturn || (P.ending ? endingRoute() : 'who');
      if (active()) {
        if (S.failNext) { S.failNext = false; P.sendFail = true; schedule(); return; }
        const r = compute(P.ds); const was = pickSummary(r, P.request.picks), is = pickSummary(r, P.picks);
        if (JSON.stringify(P.request.picks) !== JSON.stringify(P.picks)) {
          // The banner names what changed: clinics added and removed, and people changed at clinics kept.
          const pplOf = (picks, c) => c.people.filter((x) => picks[c.name] && picks[c.name].people[x.name] !== false).length;
          const added = is.clinics.filter((c) => !was.clinics.includes(c)).map((c) => c.name), removed = was.clinics.filter((c) => !is.clinics.includes(c)).map((c) => c.name);
          const people = is.clinics.filter((c) => was.clinics.includes(c) && c.people.length && pplOf(P.request.picks, c) !== pplOf(P.picks, c)).map((c) => `${c.name}, ${pplOf(P.picks, c)} of ${plural(c.people.length, 'person', 'people')}`);
          P.request.picks = clone(P.picks); P.updateLine = 'Referral Health has your update: your first pick.';
          const k = kellaway(); if (k) { const at = stamp(null); k.changed = { at, added, removed, people, items: [], ack: false }; logH(k, at, 'Changed: first pick', 'Practice'); }
        }
      }
      P.change = null; P.sendFail = false; P.pickReturn = null;
      // A changed pick on a live request is already sent, so land on the page that says so. Unsaved details on the form bring them back to it.
      const unsaved = active() && back === 'decision' && Object.keys(P.request.fields).some((f) => P.d1[f] !== P.request.fields[f]);
      go(active() && back === 'decision' && !unsaved ? 'received' : back);
    },
    /* D1 / endings */
    'd1-someone'() { P.d1.someone = !P.d1.someone; schedule(); },
    'd1-plans'() { P.plansOpen = !P.plansOpen; schedule(); },
    'change-request'() { P.change = 'request'; P.confirmCancel = false; P.sendFail = false; Object.assign(P.d1, clone(P.request.fields), { errs: {}, notSent: false, fails: 0 }); go('decision'); },
    'ask-cancel'() { P.confirmCancel = true; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="keep-request"]'); if (el) el.focus(); }, 0); },
    'keep-request'() { P.confirmCancel = false; schedule(); },
    'cancel-request'() {
      const k = kellaway(); if (k) { const at = stamp(K.cancelled); k.cancelled = at; logH(k, at, 'Call request cancelled by the practice', 'Practice'); }
      P.request.cancelled = true; P.request.cancelledAt = k ? k.cancelled : K.cancelled; P.ending = 'n1'; P.cancelledLine = true; P.change = null; P.confirmCancel = false; P.updateLine = ''; go('not-now');
    },
    'ask-report'() { P.d1From = 'report'; P.change = null; P.d1.notSent = false; go('decision'); },
    'request-again'() { P.change = null; P.d1.notSent = false; P.d1From = S.route === 'received' ? 'received' : 'not-now'; go('decision'); },
    /* Practice stops the set-up after the call (decision 38) */
    'ask-level'() { P.levelAsk = true; P.levelFail = false; S.focusHeading = true; schedule(); },
    'level-cancel'() { P.levelAsk = false; P.levelFail = false; S.focusHeading = true; schedule(); },
    'level-send'() {
      if (S.failNext) { S.failNext = false; P.levelFail = true; schedule(); return; }
      const k = S.T.pr.kellaway; if (!k) return; const at = stamp(null);
      // The team's not now is reopened as a follow-up owed: the next step is choosing a level (decision 44).
      k.levelAsked = at; k.levelDue = fmtDT(nextBiz(parseDT(at))); k.notNow = null; k.closed = null; k.statusOverride = null; k.tell = null; k.followupDue = fmtDay(nextBiz(parseDT(at))); k.outcome = { type: 'Follow-up due', date: k.followupDue };
      k.history.push([at, 'Practice', 'Practice asked to choose how much help it needs']);
      k.changed = { at, added: [], removed: [], people: [], items: [{ field: 'Outcome', old: 'Not now', now: 'Now wants to choose how much help it needs' }], ack: false };
      P.levelAsk = false; P.levelFail = false; S.focusHeading = true; schedule();
    },
    'ask-stop'() { adoptLatest(); P.confirmStop = true; P.stopFail = false; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="keep-setup"]'); if (el) el.focus(); }, 0); },
    'keep-setup'() { P.confirmStop = false; P.stopFail = false; schedule(); },
    'stop-setup'() {
      if (S.failNext) { S.failNext = false; P.stopFail = true; schedule(); return; }
      adoptLatest();
      // Stopping changes only the live record's status: open jobs close, every real stage and date stays.
      P.request.stopped = true; P.request.cancelled = true; P.request.stoppedAt = stamp(null); P.confirmStop = false; P.stopFail = false; P.updateLine = '';
      const k = S.T.pr.kellaway; if (k && !k.withdrew) doWithdraw(k, P.request.stoppedAt);
      S.focusHeading = true; schedule();
    },
    /* Home */
    pf(arg) { S.T.pf = arg; schedule(); },
    pclosed() { S.T.pclosed = !S.T.pclosed; schedule(); },
    'open-row'(arg) { S.T.from = 'needs'; if (arg === 'hand') { go('hand-check'); return; } go('practice-' + arg); },
    'claim-row'(arg) {
      const T = S.T, snap = { T: clone(T), clock: S.clockMs };
      const at = stamp(null);
      if (arg === 'hand') { T.hand.holder = T.signedIn; T.rowConfirm = { text: `Claimed, ${fmtTime(parseDT(at))}. You hold this hand check.`, undo: snap }; }
      else { const pr = T.pr[arg]; pr.holder = T.signedIn; pr.claimed = { who: T.signedIn, at }; pr.touched = true; logH(pr, at, 'Claimed'); T.rowConfirm = { text: `Claimed, ${fmtTime(parseDT(at))}. You hold ${pr.name}.`, undo: snap }; }
      schedule();
    },
    'undo-row'() { const u = S.T.rowConfirm && S.T.rowConfirm.undo; if (!u) return; S.T = u.T; S.T.rowConfirm = null; S.clockMs = u.clock; sync(); schedule(); },
    /* Practice page */
    'p-undo'() { const pr = curPr(); const u = pr.confirm && pr.confirm.undo; if (!u) return; S.T.pr[pr.id] = Object.assign(u.pr, { confirm: null, card: null }); S.clockMs = u.clock; schedule(); },
    'p-claim'() { const pr = curPr(); actOn(pr, () => `Claimed, ${fmtTime(parseDT(pr.claimed.at))}. You hold this practice.`, () => { const at = stamp(pr.isK ? K.times.claim : null); pr.holder = S.T.signedIn; pr.claimed = { who: S.T.signedIn, at }; logH(pr, at, 'Claimed'); }); schedule(); },
    'p-out'(arg) { const pr = curPr(); pr.log.out = arg; schedule(); },
    'p-next'(arg) { const pr = curPr(); pr.log.next = arg; schedule(); },
    'p-fu-dec'(arg) { const pr = curPr(); if (!pr.fu) pr.fu = freshFu(pr); pr.fu.dec = arg; schedule(); },
    'p-fu-tier'(arg) { curPr().fu.tier = arg; schedule(); },
    'p-log'() {
      const pr = curPr(), l = pr.log, st0 = stage(pr), fuHeld = st0 === 'followup' && pr.held;
      if (!l.out) { l.err = { out: true }; schedule(); return; }
      const f = pr.fu;
      if (fuHeld && l.out === 'Reached') {
        const e = { dec: !f.dec, tier: f.dec === 'Level chosen' && !f.tier, holder: f.dec === 'Level chosen' && !f.holder.trim(), date: f.dec === 'Level chosen' && !f.date.trim(), again: f.dec === 'Follow up again' && !f.again.trim(), againHolder: f.dec === 'Follow up again' && !f.againHolder.trim(), reason: f.dec === 'Not now' && !f.reason.trim() };
        if (Object.values(e).some(Boolean)) { f.err = e; schedule(); return; }
      }
      const out = l.out, ch = l.ch.toLowerCase(), there = out === 'Reached' && !fuHeld && l.next === 'Had the call there and then';
      let text = '';
      actOn(pr, () => text, () => {
        const at = stamp(pr.isK && st0 === 'contact' ? (pr.attempts.length === 0 ? K.times.attempt1 : out === 'Reached' ? K.times.reached : null) : null);
        const t = fmtTime(parseDT(at));
        pr.attempts.push([at, out, ch, S.T.signedIn]); logH(pr, at, `Contact attempt: ${out.toLowerCase()} (${ch})${l.note.trim() ? ' · ' + l.note.trim() : ''}`);
        if (st0 === 'followup' && out === 'Message left') { pr.followupDue = fmtDay(nextBiz(parseDT(at))); text = `Message left. Next attempt due ${pr.followupDue}.`; }
        else if (st0 === 'followup' && out === 'No answer') { const d0 = dayMs(pr.followupDue), td = dayMs(fmtDay(now())); text = `No answer. Follow-up call still due ${d0 && d0 > td ? noYear(pr.followupDue) : fmtDay(now())}.`; }
        else if (fuHeld) {
          if (f.dec === 'Level chosen') { fuDecide(pr, f.tier, f.holder.trim(), f.date.trim(), at); text = 'Saved.'; }
          else if (f.dec === 'Follow up again') { pr.followupDue = noYear(f.again.trim()); if (pr.rec) pr.rec.nextHolder = f.againHolder.trim(); logH(pr, at, `Follow-up call set for ${noYear(f.again.trim())}`); text = 'Saved.'; }
          else { pr.followupDue = null; pr.closed = 'Not now'; pr.statusOverride = 'Not now'; pr.notNow = { at, reason: f.reason.trim() }; pr.tell = newTell(pr, 'notnow-follow'); logH(pr, at, 'Outcome: not now'); text = 'Saved.'; }
          pr.fu = null;
        } else if (out === 'Reached') {
          if (st0 === 'followup') { pr.followupDue = null; pr.statusOverride = null; }
          pr.reached = { at, channel: ch }; pr.nextAttempt = null;
          if (there) { pr.bookingSkipped = true; pr.booking = null; pr.editBooking = false; pr.held = at.split(',')[0]; pr.rec = newRecFor(pr); logH(pr, at, 'Call marked as held'); text = `Reached, ${t}. Call marked as held today. No booking needed.`; }
          else text = st0 === 'followup' ? `Reached, ${t}.` : `Reached, ${t}. First contact is done.`;
        }
        else if (out === 'Message left') { pr.nextAttempt = fmtDT(nextBiz(parseDT(at))); text = `Message left, ${t}. The one-business-day promise is met. Next attempt due ${pr.nextAttempt}.`; if (pr.isK && pr.attempts.length === 1) pr.card = cardFor(K.times.afterMessage); }
        else { const due = prDue(pr); text = `No answer, ${t}. First contact is still due ${due ? fmtDT(due) : ''}.`; }
        pr.log = { out: '', ch: l.ch, next: 'Book the call', note: '', err: {} };
      });
      schedule();
    },
    'p-skip'() { const pr = curPr(); actOn(pr, 'Call marked as held today. No booking needed.', () => { const at = stamp(null); if (!pr.reached) pr.reached = { at, channel: pr.log.ch.toLowerCase() }; pr.bookingSkipped = true; pr.booking = null; pr.editBooking = false; pr.held = at.split(',')[0]; pr.nextAttempt = null; pr.rec = newRecFor(pr); logH(pr, at, 'Call marked as held'); }); schedule(); },
    'p-another'() { const pr = curPr(); actOn(pr, '', () => { pr.reachedPrev = pr.reached; pr.reached = null; }); schedule(); },
    'b-att'(arg) { const b = curPr().book; b.sel = b.sel || []; b.sel = b.sel.includes(arg) ? b.sel.filter((v) => v !== arg) : b.sel.concat([arg]); schedule(); },
    'b-else'() { const b = curPr().book; b.else = !b.else; schedule(); setTimeout(() => { const el = document.getElementById('b-att-other'); if (el) el.focus(); }, 0); },
    'p-book'() {
      const pr = curPr(), b = pr.book;
      if (!b.date.trim() || !b.time.trim()) { b.err = { date: !b.date.trim(), time: !b.time.trim() }; schedule(); return; }
      const wasEdit = pr.editBooking;
      actOn(pr, () => `Booked for ${noYear(pr.booking.date)}, ${pr.booking.time}, by ${String(pr.booking.channel).toLowerCase()}.`, () => {
        const at = stamp(pr.isK && !wasEdit ? K.times.book : null);
        pr.booking = { date: showD(b.date), time: showT(b.time), channel: b.channel, attends: bookAttends(b) || 'Not given' }; pr.editBooking = false; pr.bookingSkipped = false; pr.dnhRebook = null;
        logH(pr, at, `Call booked: ${noYear(pr.booking.date)}, ${pr.booking.time}`);
        if (pr.isK && !wasEdit && now() < parseDT(K.times.beforeCall)) pr.card = cardFor(K.times.beforeCall);
      });
      schedule();
    },
    'p-rebook'() { const pr = curPr(); pr.editBooking = true; pr.book = Object.assign({ err: {}, sel: splitNames(pr.booking.attends), else: false, other: '' }, pr.booking); schedule(); },
    'p-held'() {
      const pr = curPr();
      if (pr.isK && now() < parseDT(K.times.afterCall)) { pr.confirm = null; pr.card = cardFor(K.times.afterCall, 'held'); schedule(); return; }
      doHeld(pr, stamp(null)); schedule();
    },
    'p-card'() { const pr = curPr(); const c = pr.card; pr.card = null; S.clockMs = Math.max(now(), c.ms); if (c.then === 'held') doHeld(pr, fmtDT(S.clockMs)); schedule(); },
    'p-dnh'() { const pr = curPr(); pr.dnh = { open: true, what: '', next: '', note: '', date: '', reason: '', err: {} }; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="p-dnh-what"]'); if (el) el.focus(); }, 0); },
    'p-dnh-close'() { const pr = curPr(); pr.dnh.open = false; schedule(); setTimeout(() => { const el = app.querySelector('.form-end .btn'); if (el) el.focus(); }, 0); },
    'p-dnh-what'(arg) { curPr().dnh.what = arg; schedule(); },
    'p-dnh-next'(arg) { curPr().dnh.next = arg; schedule(); },
    'p-dnh-save'() {
      const pr = curPr(), d = pr.dnh;
      const err = { what: !d.what, next: !d.next, date: d.next === 'Follow up on a date' && !d.date.trim(), reason: d.next === 'Not now (give a reason)' && !d.reason.trim() };
      if (Object.values(err).some(Boolean)) { d.err = err; schedule(); return; }
      const w = d.what === 'No-show' ? 'no-show' : d.what === 'Moved to another time' ? 'moved to another time' : 'called off';
      let text = '';
      actOn(pr, () => text, () => {
        const at = stamp(null); logH(pr, at, `Call did not happen: ${w}`);
        const callDay = longDay(pr.booking.date);
        pr.dnhCall = noYear(pr.booking.date); pr.dnhWhat = d.what;
        if (d.next === 'Re-book') { pr.booking = null; pr.dnhRebook = { at }; pr.book = Object.assign({ err: {} }, pr.book, { date: '', time: '' }); text = `Logged: ${w}. Back at Contacted. Next step: re-book.`; }
        // Follow-up and not now end with telling the practice. The ending band shows once; the confirmation keeps only the save.
        else if (d.next === 'Follow up on a date') { pr.booking = null; pr.followupDue = noYear(d.date.trim()); pr.tell = newTell(pr, 'noshow-follow', { callDay, date: d.date.trim(), what: d.what }); text = 'Saved.'; }
        else { pr.booking = null; pr.closed = 'Not now'; pr.statusOverride = 'Not now'; pr.notNow = { at, reason: d.reason.trim() }; pr.tell = newTell(pr, 'noshow-notnow', { callDay, what: d.what }); text = 'Saved.'; }
        pr.dnh = { open: false, what: '', next: '', note: '', date: '', reason: '', err: {} };
      });
      schedule();
    },
    /* Tell the practice */
    'p-tell-other'() { const t = curPr().tell; t.other = true; schedule(); },
    'p-tell-how'(arg) { const t = curPr().tell; t.how = arg; t.howErr = false; schedule(); },
    'p-tell-to'() { const el = document.getElementById('tl-to'); if (el) { el.focus(); el.select(); } },
    'p-tell-save'() {
      const pr = curPr(), t = pr.tell; if (!t.how) { t.howErr = true; schedule(); return; }
      actOn(pr, 'Saved.', () => { const at = stamp(null); pr.told = { what: t.how, at, how: t.how.toLowerCase() }; logH(pr, at, `Practice told: ${t.how.toLowerCase()}${t.note.trim() ? ' · ' + t.note.trim() : ''}`); pr.tell = null; });
      schedule();
    },
    'p-tell-send'() {
      const pr = curPr(), t = pr.tell; if (!t || t.sending) return;
      const parts = t.to.split(',').map((v) => v.trim()).filter(Boolean);
      if (!parts.length || !parts.every((v) => isEmail(v) || isPhone(v))) { t.toErr = 'To: check this address'; schedule(); return; }
      t.toErr = ''; t.sending = true; schedule();
      setTimeout(() => {
        t.sending = false;
        if (S.failNext) { S.failNext = false; t.failed = true; schedule(); return; }
        actOn(pr, 'Saved.', () => { const at = stamp(null); pr.told = { what: 'Message', at, how: parts.every(isEmail) ? 'email' : 'phone' }; logH(pr, at, `Practice told: message sent to ${t.to}`); pr.tell = null; });
        schedule();
      }, 900);
    },
    /* Step 3 */
    'p-job-edit'() { const j = curPr().job; j.edit = !j.edit; schedule(); },
    'p-job-confirm'() { const j = curPr().job; j.confirmOpen = !j.confirmOpen; schedule(); setTimeout(() => { const el = document.querySelector('#r-status [role="radio"]'); if (el && j.confirmOpen) el.focus(); }, 0); },
    'p-job-start'() { const pr = curPr(); if (pr.job.blocked) return; actOn(pr, 'Saved.', () => { const at = stamp(null); pr.job.started = { at, who: S.T.signedIn }; pr.job.edit = false; logH(pr, at, 'Contacting started'); }); schedule(); },
    /* Withdrew */
    'p-wd-ack'() { const pr = curPr(); actOn(pr, '', () => { pr.withdrew.ack = true; }); schedule(); },
    'p-wd-undo'() { const pr = curPr(), w = pr.withdrew; actOn(pr, 'Saved.', () => { w.closed.forEach((c) => { if (c.key === 'fu') pr.followupDue = c.due; if (c.key === 'job') pr.job = c.saved; }); w.closed = []; logH(pr, stamp(null), 'Closing undone'); }); schedule(); },
    'p-did-happen'() { const pr = curPr(); actOn(pr, 'Call marked as held. The record is open below.', () => { const at = stamp(null); pr.held = noYear(pr.booking.date); pr.rec = newRecFor(pr); pr.withdrew = { at: pr.cancelled, closed: [], ack: false }; pr.cancelled = null; logH(pr, at, 'Call marked as held'); }); schedule(); },
    'p-area'(arg) { const pr = curPr(); if (pr.area === arg) return; actOn(pr, `Area saved: ${AREA[arg]}.`, () => { const at = stamp(pr.isK ? K.times.area : null); pr.area = arg; logH(pr, at, `Area set: ${AREA[arg]}`); }); schedule(); },
    'p-ack'() { const pr = curPr(); actOn(pr, 'Change acknowledged.', () => { pr.changed.ack = true; }); schedule(); },
    ref(arg) { const pr = curPr(); pr.refs[arg] = !refOpen(pr, arg); schedule(); },
    'rec-open'(arg) { const x = curPr().rec; x.open = x.open === arg ? '' : arg; x.opened = Object.assign({}, x.opened, { [arg]: true }); schedule(); },
    'rec-jump'(arg) { const [L, id] = arg.split('|'); curPr().rec.open = L; curPr().rec.opened = Object.assign({}, curPr().rec.opened, { [L]: true }); render(); const el = document.getElementById(id) || document.getElementById('sec-' + L); if (el) { el.scrollIntoView({ block: 'center' }); el.focus && el.focus({ preventScroll: true }); } },
    'r-corr-type'(arg) { const [i, t] = arg.split('|'); curPr().rec.corr[+i].type = t; schedule(); },
    'r-corr-add'() { const x = curPr().rec; x.corrAdd = true; schedule(); setTimeout(() => { const el = document.getElementById('r-corr'); if (el) el.focus(); }, 0); },
    'r-nocorr'() { const x = curPr().rec; x.noCorr = !x.noCorr; schedule(); },
    'r-use-count'(arg) { const pr = curPr(), x = pr.rec; x.count = String(arg); if (!x.countReason) { const r = prReport(pr); x.countReason = removedClinics({ corr: x.corr }, r).map((c) => `${c.name} removed (${c.drop}).`).join(' '); } schedule(); },
    'r-notgiven'() { const x = curPr().rec; x.notGiven = !x.notGiven; schedule(); },
    'r-override'() { curPr().rec.override = true; schedule(); },
    'r-said'() { const x = curPr().rec; x.said = !x.said; schedule(); },
    'r-short'(arg) { const pr = curPr(), x = pr.rec, c = prReport(pr).byName[arg]; const on = !(x.short[arg] && x.short[arg].on); x.short[arg] = { on, people: {} }; (c ? c.people : []).forEach((p) => { x.short[arg].people[p.name] = on; }); schedule(); },
    'r-status'(arg) {
      const pr = curPr(); pr.rec.status = arg;
      // Confirming the shortlist unblocks the step 3 job (decision 7).
      if (pr.job && !pr.job.started) { pr.job.blocked = arg !== 'Confirmed with the practice'; if (!pr.job.blocked) { pr.job.confirmOpen = false; logH(pr, stamp(null), 'Shortlist confirmed'); } }
      if (pr.tell && /^signed/.test(pr.tell.kind)) pr.tell.kind = pr.job && pr.job.blocked ? 'signed-blocked' : 'signed';
      schedule();
    },
    'r-talked'(arg) { const x = curPr().rec; x.talked = (x.talked || []).includes(arg) ? x.talked.filter((v) => v !== arg) : TIERS.filter((t) => t === arg || (x.talked || []).includes(t)); schedule(); },
    'r-needs'(arg) { const x = curPr().rec; x.needs = (x.needs || []).includes(arg) ? x.needs.filter((v) => v !== arg) : NEEDS.filter((t) => t === arg || (x.needs || []).includes(t)); schedule(); },
    'r-fp-tick'(arg) { const x = curPr().rec; x.fpSel = (x.fpSel || []).includes(arg) ? x.fpSel.filter((v) => v !== arg) : (x.fpSel || []).concat([arg]); schedule(); },
    'r-fp-else'() { const x = curPr().rec; x.fpElse = !x.fpElse; schedule(); setTimeout(() => { const el = document.getElementById('r-fp-other'); if (el) el.focus(); }, 0); },
    'r-outcome'(arg) { curPr().rec.outcome = arg; schedule(); },
    'p-complete'() {
      const pr = curPr(), items = recItems(pr);
      if (items.length) { pr.rec.showErr = true; pr.rec.open = items[0][0]; pr.rec.opened = Object.assign({}, pr.rec.opened, { [items[0][0]]: true }); render(); const el = document.getElementById(items[0][1]) || document.getElementById('sec-' + items[0][0]); if (el) { el.scrollIntoView({ block: 'center' }); el.focus && el.focus({ preventScroll: true }); } return; }
      actOn(pr, () => (pr.withdrew ? 'Saved.' : `Record completed, ${fmtTime(parseDT(pr.recDone.at))}. The summary is ready to send.`), () => {
        const at = stamp(pr.isK ? K.times.recordDone : null);
        pr.recDone = { who: pr.holder || S.T.signedIn, at }; pr.rec.showErr = false; logH(pr, at, 'Record completed');
        if (!pr.sum.opening) pr.sum.opening = openingFor(pr);
        if (!pr.sum.to) pr.sum.to = pr.isK && P.request && isEmail(P.request.fields.contact) ? P.request.fields.contact : pr.isK ? E.to : '';
      });
      schedule();
    },
    'p-edit-record'() { const pr = curPr(); actOn(pr, '', () => { pr.recDone = null; }); pr.confirm = null; schedule(); },
    'p-send'() {
      const pr = curPr(), sm = pr.sum; if (sm.sending) return;
      if (!isEmail(sm.to)) { sm.toErr = 'To: check this address'; schedule(); return; }
      sm.toErr = ''; sm.sending = true; schedule();
      setTimeout(() => {
        sm.sending = false;
        if (S.failNext) { S.failNext = false; sm.failed = true; schedule(); return; }
        actOn(pr, '', () => {
          const at = stamp(pr.isK ? K.times.summarySent : null); sm.failed = false; sm.sent = { at, to: sm.to }; logH(pr, at, 'Summary sent to ' + sm.to);
          const x = pr.rec; pr.told = { what: 'Summary email', at };
          // The level chosen sets the outcome: a tier signs them up and opens the step 3 job (decision 37).
          if (x.outcome === 'Not now') { pr.closed = 'Not now'; pr.statusOverride = 'Not now'; pr.notNow = { at, reason: x.reason.trim() }; pr.outcome = { type: 'Not now', date: '' }; }
          else { pr.followupDue = noYear(x.nextDate.trim()); pr.outcome = { type: 'Follow-up due', date: x.nextDate }; }
        });
        pr.confirm = null; S.T.homeLine = `Summary sent to ${pr.name}.`; S.T.homeLineShown = 0;
        schedule();
      }, 900);
    },
    'p-change-to'() { const el = document.getElementById('e-to'); if (el) { el.focus(); el.select(); } },
    /* Hand check */
    'hand-claim'() { const H = S.T.hand; H.confirm = { text: `Claimed, ${fmtTime(parseDT(stamp(null)))}. You hold this hand check.`, undo: { H: clone(H), clock: S.clockMs } }; H.holder = S.T.signedIn; schedule(); },
    'hand-undo'() { const H = S.T.hand; const u = H.confirm && H.confirm.undo; if (!u) return; S.T.hand = Object.assign(u.H, { confirm: null }); S.clockMs = u.clock; schedule(); },
    'hand-settle'(arg) { const [id, how] = arg.split(':'); const H = S.T.hand; H.settled[id] = how === 'leave' ? 'Left out of the report' : `Month: ${H.monthPick}`; schedule(); },
    'hand-unsettle'(arg) { delete S.T.hand.settled[arg]; if (arg === 'month') S.T.hand.monthPick = ''; schedule(); },
    'hand-release'() {
      const H = S.T.hand; if (H.releasing) return;
      H.releasing = true; schedule();
      setTimeout(() => { H.releasing = false; if (S.failNext) { S.failNext = false; H.sendFailed = true; } else { H.released = stamp(D.peter.handCheck.releasedAt); H.confirm = null; S.T.homeLine = 'Hand check released.'; S.T.homeLineShown = 0; } schedule(); }, 900);
    },
    'hand-cannot'() { S.T.hand.cannotOpen = !S.T.hand.cannotOpen; schedule(); },
    'hand-cannot-send'() { const H = S.T.hand; H.cannot = stamp(D.peter.handCheck.releasedAt); H.confirm = null; S.T.homeLine = 'Hand check closed: cannot be used.'; S.T.homeLineShown = 0; schedule(); },
    'hand-stop'() { S.T.hand.stopOpen = !S.T.hand.stopOpen; schedule(); },
    'hand-stop-go'() { const H = S.T.hand; H.stopped = stamp(D.peter.handCheck.releasedAt); H.confirm = null; schedule(); },
    'hand-to-other'() { const H = S.T.hand; const other = H.holder === 'Maria' ? 'Peter' : 'Maria'; H.confirm = { text: `Reassigned to ${other}.`, undo: { H: clone(H), clock: S.clockMs } }; H.holder = other; schedule(); }
  };
  function curPr() { return S.T.pr[S.route.replace('practice-', '')]; }

  const FORM = {
    hand() {
      if (!isEmail(P.handEmail)) { P.handErr = 'Enter an email address, like name@example.com'; schedule(); setTimeout(() => { const el = document.getElementById('hand-email'); if (el) el.focus(); }, 0); return; }
      P.handErr = ''; P.handSent = P.handEmail.trim(); P.handEdit = false; go('p2-hand');
    },
    'hand-change'() { if (!isEmail(P.handEmail)) { P.handErr = 'Enter an email address, like name@example.com'; schedule(); return; } P.handErr = ''; P.handSent = P.handEmail.trim(); P.handEdit = false; schedule(); },
    copy() {
      const v = P.copy.email.trim();
      if (!isEmail(v)) { P.copy.err = 'Enter an email address, like name@example.com'; schedule(); setTimeout(() => { const el = document.getElementById('copy-email'); if (el) el.focus(); }, 0); return; }
      P.copy = { open: false, email: v, err: '', sent: v }; P.lastSent = v; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="copy-again"]'); if (el) el.focus({ preventScroll: true }); }, 0);
    },
    d1() {
      const d = P.d1; if (d.sending) return;
      d.errs = validateD1();
      if (Object.keys(d.errs).length) { schedule(); setTimeout(() => { const el = document.getElementById('d1-' + Object.keys(d.errs)[0]); if (el) el.focus(); }, 0); return; }
      d.sending = true; schedule();
      setTimeout(() => {
        d.sending = false;
        const fields = { name: d.name.trim(), practice: d.practice.trim(), contact: d.contact.trim(), someone: d.someone, otherName: d.otherName.trim(), otherContact: d.otherContact.trim(), best: d.best.trim() };
        if (P.change === 'request') {
          if (S.failNext) { S.failNext = false; P.sendFail = true; schedule(); return; }
          const lab = { contact: 'your contact details', otherName: 'who takes the call', otherContact: 'who takes the call', best: 'your best time', name: 'your contact details', practice: 'your contact details' };
          const changedKeys = Object.keys(lab).filter((k) => (P.request.fields[k] || '') !== (fields[k] || ''));
          if (changedKeys.length) {
            const labels = [...new Set(changedKeys.map((k) => lab[k]))];
            P.updateLine = `Referral Health has your update: ${labels.join(', ')}.`;
            const k = kellaway();
            if (k) { const at = stamp(null); const names = { name: 'Asked by', practice: 'Practice name', contact: 'Contact', best: 'Best time', otherName: 'Takes the call', otherContact: 'Their contact' }; k.changed = { at, items: changedKeys.map((x) => ({ field: names[x], old: P.request.fields[x] || 'Not given', now: fields[x] || 'Not given' })), ack: false }; logH(k, at, 'Changed: ' + changedKeys.map((x) => names[x].toLowerCase()).join(', '), 'Practice'); }
            P.request.fields = fields;
          }
          P.change = null; P.sendFail = false; go('received'); return;
        }
        if (S.failNext) { S.failNext = false; d.notSent = true; d.fails++; schedule(); return; }
        d.notSent = false; d.fails = 0;
        P.request = { fields, ds: clone(P.ds), picks: clone(P.picks), value: estValue() }; delete S.T.pr.kellaway;
        S.clockMs = Math.max(now(), parseDT(K.received));
        P.ending = 'd2'; P.updateLine = ''; P.cancelledLine = false; P.d1From = null; history.replaceState(null, '', '#report'); go('received');
      }, 900);
    }
  };

  /* ---------- Facilitator presets ---------- */
  function setCase(c) { const keep = S.P; S.P = freshPractice(c); sync(); if (keep.request && keep.request.cancelled === undefined) { /* the queue keeps any request */ } }
  function reportPreset(kind) { setCase(kind === 'typed' ? 'typed' : kind); if (kind === 'typed') P.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() })).concat(emptyRows(4)); resetReportState(kind); }
  function kTo(st) {
    reportPreset('clean'); ensureRequest();
    S.T = freshTeam(); sync(); S.clockMs = parseDT(K.received);
    const k = kellaway(); k.isNew = false; k.touched = true;
    const T_ = K.times, at = (t) => { S.clockMs = Math.max(now(), parseDT(t)); return t; };
    if (st === 'new') { k.isNew = true; return k; }
    k.holder = 'Peter'; k.claimed = { who: 'Peter', at: at(T_.claim) }; logH(k, T_.claim, 'Claimed', 'Peter');
    k.attempts.push([at(T_.attempt1), 'Message left', 'phone', 'Peter']); logH(k, T_.attempt1, 'Contact attempt: message left (phone)', 'Peter'); k.nextAttempt = fmtDT(nextBiz(parseDT(T_.attempt1)));
    if (st === 'message') { k.confirm = { text: `Message left, 9:45 am. The one-business-day promise is met. Next attempt due ${k.nextAttempt}.`, undo: null }; return k; }
    k.attempts.push([at(T_.reached), 'Reached', 'phone', 'Peter']); logH(k, T_.reached, 'Contact attempt: reached (phone)', 'Peter'); k.reached = { at: T_.reached, channel: 'phone' }; k.nextAttempt = null;
    if (st === 'booking') return k;
    k.booking = Object.assign({}, K.booking, { attends: reqNames(k).join(', ') }); logH(k, at(T_.book), 'Call booked: Fri 20 Nov, 2:30 pm', 'Peter');
    k.area = 'No clash'; logH(k, at(T_.area), `Area set: ${AREA['No clash']}`, 'Peter');
    if (st === 'prep' || st === 'changed') { at(T_.beforeCall); if (st === 'changed') { const was = clone(P.request.picks); P.picks['Ferncliff Family Practice'] = { on: true, people: { 'Dr Asha Venkat': true } }; P.picks['Bellbird Optical'].people['Ruby Sato'] = false; P.request.picks = clone(P.picks); k.changed = { at: at('Fri 20 Nov, 9:10 am'), added: ['Ferncliff Family Practice'], removed: [], people: ['Bellbird Optical, 2 of 3 people'], items: [], ack: false }; logH(k, k.changed.at, 'Changed: first pick', 'Practice'); void was; } return k; }
    at(T_.afterCall);
    if (st === 'passed') return k;
    if (st === 'dnh') { k.dnh.open = true; return k; }
    if (st === 'didhappen') { const c = at('Fri 20 Nov, 3:40 pm'); P.request.cancelled = true; P.request.cancelledAt = c; P.ending = 'n1'; P.cancelledLine = true; kellaway(); return k; }
    if (/^dnh-|^tell-noshow/.test(st)) {
      const callDay = longDay(k.booking.date); k.dnhCall = noYear(k.booking.date); k.dnhWhat = 'No-show'; logH(k, T_.afterCall, 'Call did not happen: no-show', 'Peter'); k.booking = null;
      if (st === 'dnh-rebook') { k.dnhRebook = { at: T_.afterCall }; return k; }
      if (st === 'dnh-notnow') { k.closed = 'Not now'; k.statusOverride = 'Not now'; k.notNow = { at: T_.afterCall, reason: 'No reply after the missed call' }; k.told = { what: 'Message', at: at('Fri 20 Nov, 3:25 pm'), how: 'email' }; return k; }
      k.followupDue = 'Wed 25 Nov'; k.tell = newTell(k, 'noshow-follow', { callDay, date: 'Wed 25 Nov' });
      if (st === 'tell-noshow') return k;
      k.tell = null; k.told = { what: 'Message', at: at('Fri 20 Nov, 3:25 pm'), how: 'email' }; return k;
    }
    k.held = 'Fri 20 Nov'; logH(k, T_.held, 'Call marked as held', 'Peter');
    k.rec = sampleRec(k, st === 'record' ? 'draft' : 'all'); k.sum.opening = openingFor(k);
    if (st === 'record') return k;
    if (st === 'teamnotnow') { Object.assign(k.rec, { level: 'Not yet', talked: [], outcome: 'Not now', reason: 'Wants to wait until the new year', nextStep: '', nextHolder: '', nextDate: '' }); }
    k.recDone = { who: 'Peter', at: at(T_.recordDone) }; logH(k, T_.recordDone, 'Record completed', 'Peter'); k.sum.to = E.to;
    if (st === 'summary') return k;
    if (st === 'failed') { k.sum.failed = true; return k; }
    k.sum.sent = { at: at(T_.summarySent), to: E.to }; logH(k, T_.summarySent, 'Summary sent to ' + E.to, 'Peter'); k.told = { what: 'Summary email', at: T_.summarySent };
    if (st === 'teamnotnow') { k.closed = 'Not now'; k.statusOverride = 'Not now'; k.notNow = { at: T_.summarySent, reason: k.rec.reason }; k.outcome = { type: 'Not now', date: '' }; return k; }
    k.outcome = { type: 'Follow-up due', date: K.record.nextDate }; k.followupDue = noYear(K.record.nextDate);
    if (st === 'sent') return k;
    if (st === 'withdrew') { const w = at('Mon 23 Nov, 11:20 am'); P.request.stopped = true; P.request.cancelled = true; P.request.stoppedAt = w; kellaway(); return k; }
    // The follow-up call is due (Wed 25 Nov).
    at('Wed 25 Nov, 9:00 am');
    if (st === 'followup') return k;
    k.log.out = 'Reached'; k.fu = freshFu(k); k.fu.dec = 'Level chosen'; k.fu.tier = 'Tier C';
    if (st === 'fudecision') return k;
    if (st === 'blocked') k.rec.status = 'Not yet confirmed';
    const d = at('Wed 25 Nov, 9:30 am'); k.attempts.push([d, 'Reached', 'phone', 'Peter']); logH(k, d, 'Contact attempt: reached (phone)', 'Peter');
    fuDecide(k, 'Tier C', 'Peter', 'Thu 26 Nov', d); k.log = { out: '', ch: 'Phone', next: 'Book the call', note: '', err: {} }; k.fu = null;
    if (st === 'tell' || st === 'blocked-tell') return k;
    const tAt = at('Wed 25 Nov, 9:40 am'); k.told = { what: 'Message', at: tAt, how: 'email' }; logH(k, tAt, `Practice told: message sent to ${k.tell.to}`, 'Peter'); k.tell = null;
    if (st === 'step3' || st === 'blocked') return k;
    const sAt = at('Thu 26 Nov, 10:00 am'); k.job.started = { at: sAt, who: 'Peter' }; logH(k, sAt, 'Contacting started', 'Peter');
    if (st === 'started') return k;
    if (st === 'stopsigned') { const w = at('Fri 27 Nov, 10:00 am'); P.request.stopped = true; P.request.cancelled = true; P.request.stoppedAt = w; kellaway(); }
    return k;
  }
  // The practice page at a team stage: set the team side, then open the practice's own page.
  const kPage = (st) => () => { kTo(st); P.ending = P.request && P.request.cancelled && !P.request.stopped ? 'n1' : 'd2'; P.change = null; go(P.ending === 'n1' ? 'not-now' : 'received'); };
  const PRESET = {
    'p1-empty'() { setCase(P.pcase === 'typed' ? 'clean' : P.pcase); go('p1'); },
    'p1-files'() { setCase('missing'); P.files = CASE_FILES.missing.slice(); go('p1'); },
    'p1-patient'() { setCase('patient'); P.files = CASE_FILES.patient.slice(); P.problem = 'patient'; go('p1'); },
    'p1-unreadable'() { setCase('unreadable'); P.files = CASE_FILES.unreadable.slice(); P.problem = 'unreadable'; P.handOpen = false; go('p1'); },
    'p1-typed'() { setCase('typed'); P.method = 'typed'; ACT['typed-fill'](); P.typedKept = true; go('p1'); },
    p1b() { go('p1b'); },
    p2() { S.hold = true; go('p2'); },
    'p2-hand'() { P.handSent = D.practice.contact; go('p2-hand'); },
    r1() { reportPreset('clean'); go('report'); },
    'r1-nobody'() { reportPreset('nobody'); go('report'); },
    'r1-typed'() { reportPreset('typed'); go('report'); },
    'r1-missing'() { reportPreset('missing'); go('report'); },
    c1() { reportPreset('clean'); P.popen = { 'Bellbird Optical': true }; P.picks['Bellbird Optical'].people['Ruby Sato'] = false; go('choose'); },
    who() { reportPreset('clean'); go('who'); },
    'will-contact'() { reportPreset('clean'); P.ending = 'self'; go('will-contact'); },
    d1() { reportPreset('clean'); P.d1From = 'who'; go('decision'); },
    'd1-notsent'() { reportPreset('clean'); P.d1From = 'who'; Object.assign(P.d1, sampleFields(), { notSent: true, fails: 1 }); go('decision'); },
    'd1-change'() { reportPreset('clean'); ensureRequest(); ACT['change-request'](); },
    d2() { reportPreset('clean'); ensureRequest(); go('received'); },
    n1() { reportPreset('clean'); P.ending = 'n1'; go('not-now'); },
    w1() { ensureRequest(); S.T = freshTeam(); sync(); S.clockMs = parseDT(K.received); go('home'); },
    posts() { ensureSocial(); go('posts'); },
    post() { soc().draft = blankDraft(); go('post'); },
    'post-ok'() { const G = soc(); G.done = null; G.okMode = ''; go('post-ok'); },
    'w1-empty'() { S.T.empty = true; go('home'); },
    w2() { S.T.hand = freshHand(); S.T.hand.holder = S.T.signedIn; S.T.hand.settled = { scan: 'Left out of the report' }; go('hand-check'); },
    'w2-released'() { const H = S.T.hand = freshHand(); H.holder = S.T.signedIn; H.settled = { scan: 'Left out of the report', month: 'Month: September' }; H.monthPick = 'September'; H.released = D.peter.handCheck.releasedAt; go('hand-check'); },
    w3() { kTo('new'); go('practice-kellaway'); },
    'w3-message'() { kTo('message'); go('practice-kellaway'); },
    'w3-booking'() { kTo('booking'); go('practice-kellaway'); },
    'w3-prep'() { kTo('prep'); go('practice-kellaway'); },
    'w3-passed'() { kTo('passed'); go('practice-kellaway'); },
    'w3-dnh'() { kTo('dnh'); go('practice-kellaway'); },
    'w3-record'() { kTo('record'); go('practice-kellaway'); },
    'w3-summary'() { kTo('summary'); go('practice-kellaway'); },
    'w3-sent'() { kTo('sent'); go('practice-kellaway'); },
    'w3-failed'() { kTo('failed'); go('practice-kellaway'); },
    'w3-changed'() { kTo('changed'); go('practice-kellaway'); },
    'w3-fu'() { kTo('followup'); go('practice-kellaway'); },
    'w3-fu-decision'() { kTo('fudecision'); go('practice-kellaway'); },
    'w3-tell'() { kTo('tell'); go('practice-kellaway'); },
    'w3-tell-noshow'() { kTo('tell-noshow'); go('practice-kellaway'); },
    'w3-step3'() { kTo('step3'); go('practice-kellaway'); },
    'w3-blocked'() { kTo('blocked'); go('practice-kellaway'); },
    'w3-started'() { kTo('started'); go('practice-kellaway'); },
    'w3-teamnotnow'() { kTo('teamnotnow'); go('practice-kellaway'); },
    'w3-withdrew'() { kTo('withdrew'); go('practice-kellaway'); },
    'w3-didhappen'() { kTo('didhappen'); go('practice-kellaway'); },
    'w1-step3'() { kTo('step3'); go('home'); },
    'w1-withdrew'() { kTo('withdrew'); go('home'); },
    'd2-booked': kPage('prep'), 'd2-dnh': kPage('dnh-follow'), 'd2-rebook': kPage('dnh-rebook'), 'd2-held': kPage('record'), 'd2-summary': kPage('sent'), 'd2-signed': kPage('step3'), 'd2-blocked': kPage('blocked'),
    'd2-started': kPage('started'), 'd2-teamnotnow': kPage('teamnotnow'), 'd2-noshow-notnow': kPage('dnh-notnow'), 'd2-stopped': kPage('withdrew'),
    'd2-stop-confirm'() { kPage('sent')(); P.confirmStop = true; },
    'n1-cancelled'() { reportPreset('clean'); ensureRequest(); P.request.cancelled = true; P.request.cancelledAt = K.cancelled; P.ending = 'n1'; P.cancelledLine = true; go('not-now'); },
    'w3-cancelled'() { const t = S.T.pr.tidewater; t.cancelled = D.peter.practices.find((p) => p.id === 'tidewater').cancelled; t.touched = true; t.history.push([t.cancelled, 'Practice', 'Call request cancelled by the practice']); go('practice-tidewater'); }
  };

  /* ---------- Binding and events ---------- */
  function markEditor(b) { const m = /^T\.pr\.([^.]+)\.rec\./.exec(b); if (m && S.T.pr[m[1]] && S.T.pr[m[1]].rec) S.T.pr[m[1]].rec.editor = S.T.signedIn; }
  function setPath(path, value) {
    const parts = path.split('.'); let o = S;
    for (let i = 0; i < parts.length - 1; i++) { const p = parts[i]; if (o[p] == null) o[p] = /^\d+$/.test(parts[i + 1]) ? [] : {}; o = o[p]; }
    o[parts[parts.length - 1]] = value;
  }
  app.addEventListener('input', (e) => {
    const el = e.target; const b = el.getAttribute && el.getAttribute('data-bind'); if (!b) return;
    setPath(b, el.value); markEditor(b);
    if (b.startsWith('P.d1.') && Object.keys(P.d1.errs).length) { const now_ = validateD1(); Object.keys(P.d1.errs).forEach((k) => { if (!now_[k]) delete P.d1.errs[k]; else P.d1.errs[k] = now_[k]; }); }
    if (/\.sum\.to$/.test(b)) { const pr = curPr(); if (pr && pr.sum.toErr && isEmail(el.value)) pr.sum.toErr = ''; }
    if (el.dataset.live || el.tagName === 'SELECT') schedule(); else save();
  });
  // The estimate field: every valid keystroke counts; errors only on leaving the field and gone on the next valid keystroke.
  let estFocused = false;
  app.addEventListener('input', (e) => {
    const el = e.target; if (el.id !== 'est-value') return;
    P.valueText = el.value; const p = parseValue(el.value);
    if (!p.err) { P.value = p.n; P.valueErr = ''; }
    estPatch(); estHold(); clearTimeout(estTimer); estTimer = setTimeout(estSay, 750); save();
  });
  // While she types, the figure keeps at least its widest width so the field does not slide under her.
  function estHold() { const f = document.getElementById('est-fig'); if (f && f.firstElementChild) f.style.minWidth = `${Math.max(parseFloat(f.style.minWidth) || 0, f.firstElementChild.offsetWidth)}px`; }
  // After a call request, a changed figure reaches Peter's side like a changed first pick does.
  function estSend() {
    if (!active() || P.request.value === estValue()) return;
    const old = P.request.value || EST_DEFAULT; P.request.value = estValue();
    const k = kellaway(); if (k) { const at = stamp(null); k.changed = { at, items: [{ field: 'Value per referral', old: money(old), now: money(P.request.value) }], ack: false }; logH(k, at, 'Changed: value per referral', 'Practice'); }
  }
  function estRelease() { const f = document.getElementById('est-fig'); if (f) f.style.minWidth = ''; }
  app.addEventListener('keydown', (e) => {
    const el = e.target; if (el.id !== 'est-value' || e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault(); estSay();
  });
  app.addEventListener('focusin', (e) => {
    const el = e.target; if (el.id !== 'est-value' || restoring) return;
    estSaid = estShown(); estFocused = true; estHold();
    setTimeout(() => { if (document.activeElement === el) el.select(); }, 0);
  });
  // A click that focuses the field keeps the whole value selected.
  app.addEventListener('mouseup', (e) => { if (e.target.id === 'est-value' && estFocused) e.preventDefault(); estFocused = false; });
  app.addEventListener('focusout', (e) => {
    const el = e.target; if (el.id !== 'est-value' || !el.isConnected) return;
    estFocused = false; estRelease();
    const p = parseValue(el.value);
    if (!p.err) { P.valueText = null; el.value = fmtValue(P.value); estPatch(); estSend(); save(); return; }
    P.valueErr = EST_ERR[p.err]; estPatch(); save(); say(P.valueErr);
  });
  app.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.fac) {
      if (el.dataset.fac === 'case') { const c = el.value; setCase(c); if (c === 'typed') { P.method = 'typed'; ACT['typed-fill'](); } if (!PETER_ROUTE(S.route)) go('p1'); else schedule(); }
      if (el.dataset.fac === 'signin') { S.T.signedIn = el.value; schedule(); }
      return;
    }
    const b = el.getAttribute && el.getAttribute('data-bind'); if (!b) return;
    setPath(b, el.value); markEditor(b);
    if (/\.rec\.corrPick$/.test(b) && el.value) { const x = curPr().rec; if (!x.corr.some((c) => c.key === el.value)) x.corr.push({ key: el.value, type: '', note: '' }); x.noCorr = false; x.corrPick = ''; x.corrAdd = false; }
    if (/\.rec\.addShort$/.test(b) && el.value) { const pr = curPr(), x = pr.rec, c = prReport(pr).byName[el.value]; x.short[el.value] = { on: true, people: {} }; (c ? c.people : []).forEach((p) => { x.short[el.value].people[p.name] = true; }); x.addShort = ''; }
    if (b === 'T.hand.monthPick' && el.value) S.T.hand.settled.month = `Month: ${el.value}`;
    schedule();
  });
  app.addEventListener('focusout', (e) => {
    const el = e.target; if (!el.dataset || el.dataset.blur !== 'typed-blur') return;
    let ch = false;
    P.typedRows.forEach((r) => { if (r.name.trim()) r.m.forEach((v, j) => { if (String(v).trim() === '') { r.m[j] = '0'; ch = true; } }); r.people = r.people.filter((p, i, a) => p.trim() || i === a.length); });
    P.typedKept = false;
    const next = e.relatedTarget;
    if (ch || /^t-p-/.test(el.id)) { render(); if (next && next.id) { const n = document.getElementById(next.id); if (n) n.focus(); } } else save();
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
    const t = e.target; if (!t || !t.getAttribute || t.getAttribute('role') !== 'radio' || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    const g = t.closest('[role="radiogroup"]'); if (!g) return;
    const rs = [...g.querySelectorAll('[role="radio"]')], i = rs.indexOf(t), d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
    const nx = rs[(i + d + rs.length) % rs.length]; e.preventDefault(); nx.focus(); nx.click();
  });
  // Enter in a single-line field sends its form, even when the browser has a suggestion list open.
  app.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    const t = e.target; if (!t || t.tagName !== 'INPUT' || !t.form || !t.form.hasAttribute('data-form')) return;
    if (['checkbox', 'radio', 'button', 'submit'].includes(t.type)) return;
    e.preventDefault(); t.form.requestSubmit();
  });
  app.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target.getAttribute('data-form'); if (FORM[f]) FORM[f](e.target); });
  app.addEventListener('click', (e) => {
    // A row link says where it was opened from, so the practice page can offer the right way back.
    const from = e.target.closest('[data-from]'); if (from && app.contains(from)) S.T.from = from.dataset.from;
    const el = e.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
    if (el.tagName === 'A' && el.getAttribute('href') && !['jump', 'rec-jump', 'back'].includes(el.dataset.act)) return;
    const act = el.dataset.act; if (!ACT[act]) return;
    e.preventDefault(); e.stopPropagation();
    if (el.getAttribute('aria-disabled') === 'true') return;
    if (act !== 'preset') adoptLatest();
    // One notice at a time: any other action (or a time jump) clears the last one, so an Undo never reverses a later state.
    if (!['p-undo', 'undo-row', 'hand-undo', 'skip'].includes(act) && S.T) { Object.values(S.T.pr).forEach((x) => { if (x) x.confirm = null; }); S.T.rowConfirm = null; if (S.T.hand) S.T.hand.confirm = null; }
    if (/^r-/.test(act) && PETER_ROUTE(S.route)) { const pr = curPr(); if (pr && pr.rec) pr.rec.editor = S.T.signedIn; }
    ACT[act](el.dataset.arg, el);
  });

  /* ---------- Start ---------- */
  S = load() || fresh();
  sync();
  if (P.who == null) P.who = '';
  if (P.pickReturn === undefined) P.pickReturn = null;
  if (P.d1From === undefined) P.d1From = null;
  // The plain test link (no #) always shows the control strip. Participant links (#from-home, #test-practice, #test-team) hide it.
  if (!location.hash.replace('#', '')) { S.mode = ''; S.fac = true; }
  if (!modeRoute()) {
    const initial = routeFromHash();
    if (initial) S.route = initial;
    else if (!location.hash) S.route = S.mode === 'team' ? 'home' : PETER_ROUTE(S.route) ? S.route : nowPage();
    if (P.typedRows.some((r) => r.name.trim()) && S.route === 'p1' && P.method === 'typed') P.typedKept = true;
    S.hold = false;
    render();
  }
})();
