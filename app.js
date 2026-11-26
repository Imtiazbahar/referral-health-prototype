/* Referral Health prototype, revision 4 (blue v2 frames). Vanilla JS, no library. All data comes from data.js (RH_DATA, RH_RULES). */
(() => {
  'use strict';
  const D = window.RH_DATA, R = window.RH_RULES, W = D.words, MN = D.months.names;
  const K = D.peter.kellaway, E = K.email;
  const app = document.getElementById('app');
  document.documentElement.lang = 'en-AU';
  const KEY = 'rh-prototype-state-v2';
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
      request: null, ending: null, cancelledLine: false, updateLine: '', change: null, confirmCancel: false, fromNobody: false, replaceOpen: false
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
  // One primary per screen: the blue pill on paper, the white pill on the band (onInk). Anything secondary is a quiet link.
  function btn(kind, label, act, o = {}) {
    const cls = kind === 'primary' ? `btn ${o.onInk ? 'btn-on-ink' : 'btn-primary'}${o.busy ? ' busy' : ''}` : 'link';
    return `<button ${attrs({ type: o.type || 'button', class: cls, 'data-act': act, 'data-arg': o.arg, id: o.id, 'aria-disabled': o.disabled ? 'true' : undefined, 'aria-describedby': o.describedby })}>${esc(label)}</button>`;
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
    return `<div class="finding"><div><div class="fig"><span class="figure">${r.count}</span><span class="h2">${r.count === 1 ? 'fewer referral' : 'fewer referrals'}</span></div><p class="sentence">${esc(sentence)}</p>${caution ? `<p class="caution">${esc(caution)}</p>` : ''}${extra || ''}</div>
      <div class="bars" aria-label="Referrals from the ${r.quiet.length} quiet clinics">${[0, 1].map((i) => `<div class="bar-row"><div class="lab"><span>${MN[i ? 2 : 0]}</span><span>${r.bars[i]} referrals</span></div><div class="bar-fill${i ? ' now' : ''}" style="width:${(100 * r.bars[i]) / mx}%"></div></div>`).join('')}${notes.map((n) => `<p class="note">${esc(n)}</p>`).join('')}</div></div>`;
  }
  // "Report, as the practice saw it" on a practice page (proof): figure, first pick, the month table folded.
  function seenSection(pr, inFold) {
    const r = prReport(pr), picks = prPicks(pr), s = pickSummary(r, picks), ds = r.ds;
    const range = [D.months.range].concat(ds.source === 'typed' ? ['typed in'] : [], ds.hand ? ['checked by hand'] : [], ds.kind === 'missing' ? [`${MN[2]} short a file`] : []).join(' · ');
    const head = inFold ? `<p class="small muted">${esc(range)}</p>` : `<h2 class="h2">Report, as the practice saw it</h2><p class="small muted mt8">${esc(range)}</p>`;
    const open = (inner) => (inFold ? `<div id="seen">${inner}</div>` : `<section class="seen" id="seen">${inner}</section>`);
    if (!r.quiet.length) return open(`${head}<p class="mt24">Nobody gone quiet. No drop to value.</p>`);
    const sentence = ds.source === 'typed' ? `in ${MN[2]} than in ${MN[0]}, from ${r.quiet.length} of the ${r.clinics.length} clinics you entered.` : `in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length} clinics that have gone quiet.`;
    const row = (c, off) => { const st = pickState(picks, c); const w = Math.max(0, Math.min(100, (c.drop / r.maxDrop) * 100)); return `<div class="pick-row${off ? ' not' : ''}"><div><p>${esc(c.name)}</p>${c.people.length ? `<p class="small${off ? '' : ' muted'}">${st === 'some' ? someOf(picks, c) : plural(c.people.length, 'person', 'people')}</p>` : ''}</div><div class="bar" aria-hidden="true"><i style="width:${w}%"></i></div><p class="chg">${c.drop > 0 ? `${c.drop} fewer` : chg(c.m)}</p></div>`; };
    const off = r.quiet.filter((c) => pickState(picks, c) === 'off');
    return open(`${head}<div class="seen-figure"><span class="num">${r.count}</span><span>${r.count === 1 ? 'fewer referral' : 'fewer referrals'}</span></div><p class="small muted mt8">${esc(sentence)}</p>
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
  const STEP_NAMES = ['Add your numbers', 'See who has gone quiet', 'Choose who to contact', 'Request a call'];
  const CASE_FILES = { clean: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'], missing: ['o8', 'g8', 'o9', 'g9', 'o10'], patient: ['o8', 'g8', 'o9', 'g9', 'o10'], unreadable: ['o8', 'g8', 'o9', 'g9', 'o10'], nobody: ['o8', 'g8', 'o9', 'g9', 'o10', 'g10'], typed: [] };
  const fileById = (id) => D.files.find((f) => f.id === id);
  const pickCount = () => (P.ds && P.picks ? pickSummary(compute(P.ds), P.picks).n : 0);

  // Stepper state table (section 4). Step 3 is ticked only when the first pick holds at least one clinic.
  function steps(screen) {
    const n = pickCount(), s3 = n > 0 ? 'done' : 'nn';
    if (P.ending && screen === 'choose') return ['done', 'done', 'cur', 'done'];
    if (P.ending && (['report', 'received', 'not-now'].includes(screen) || (screen === 'decision' && P.change === 'request'))) return ['done', 'done', s3, 'done'];
    switch (screen) {
      case 'p1': case 'p1b': return ['cur', 'to', 'to', 'to'];
      case 'p2': return ['done', 'cur', 'to', 'to'];
      case 'p2-hand': return ['done', 'checking', 'to', 'to'];
      case 'report': { const r = rep(); return r && !r.quiet.length ? ['done', 'done', 'nn', 'nn'] : ['done', 'cur', 'to', 'to']; }
      case 'choose': return ['done', 'done', 'cur', 'to'];
      case 'decision': return ['done', 'done', s3, 'cur'];
      default: return ['done', 'done', s3, 'done'];
    }
  }
  const STEP_ROUTE = ['p1', 'report', 'choose', null];
  function stepper(screen) {
    const st = steps(screen);
    return `<nav aria-label="Steps"><ol class="stepper">${st.map((s, i) => {
      const name = i === 3 && P.ending === 'n1' && s === 'done' ? 'No call for now' : STEP_NAMES[i];
      const cur = s === 'cur' || s === 'checking';
      const word = s === 'done' ? 'done' : s === 'cur' ? 'current' : s === 'checking' ? 'being checked' : s === 'nn' ? 'not needed this time' : 'to come';
      const mark = s === 'done' ? ic('check') : s === 'nn' ? ic('minus') : String(i + 1);
      const target = i === 3 ? (P.ending === 'n1' ? 'not-now' : 'received') : STEP_ROUTE[i];
      const label = s === 'done' ? `<button type="button" class="sl" data-act="step" data-arg="${target}"><span class="n" aria-hidden="true">${mark}</span><span class="lbl">${esc(name)}</span></button>` : `<span class="n" aria-hidden="true">${mark}</span><span class="sl lbl">${esc(name)}</span>`;
      const note = s === 'nn' ? '<span class="sn">· not needed this time</span>' : s === 'checking' ? '<span class="sn">· being checked</span>' : '';
      return `<li class="${s === 'done' ? 'done' : cur ? 'current' : ''}" aria-label="Step ${i + 1} of 4, ${esc(name)}, ${word}"${cur ? ' aria-current="step"' : ''}>${label}${note}</li>`;
    }).join('')}</ol></nav>`;
  }
  // Practice side band (proof, report screen): wordmark, stepper, then one point. A way back on a drill-in.
  function band(o) {
    const back = o.back ? `<a class="back" href="#${o.back[1]}" data-act="back" data-arg="${o.back[1]}">${ic('arrow-left')}${esc(o.back[0])}</a>` : '';
    return `<header class="band"><div class="wrap"><div class="nav"><span class="wordmark">Referral Health</span></div>${stepper(o.screen)}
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
    const replaceLine = P.ds ? `<div class="alert"><p class="a1">New numbers start a new first pick. This report stays until the new one is built.</p>${P.request ? '<p class="muted">You have asked for a call, so Referral Health will get the new report as an update.</p>' : ''}</div>` : '';
    const reason = blocker();
    let body;
    if (P.method === 'typed') body = viewTyped();
    else {
      const shortNote = sm >= 0 && !P.shortOK && !P.without && !probOpen ? banner({ text: `${MN[sm]} looks like it is missing a file. The other months have more.`, second: `If you continue, the report will say ${MN[sm]} may be incomplete.`, actions: link('Add a file', 'add-missing') + link('Build without it', 'short-ok') }) : '';
      const fileList = P.files.length ? `<div class="split mt40"><div>
          <div class="list" role="list">${P.files.map((id) => { const f = fileById(id); const rb = P.pcase === 'nobody' ? nobodyRb(f) : fileReadback(f); return `<div class="row file-row" role="listitem"><p class="file-name" title="${esc(f.name)}">${esc(f.name)}</p><p class="read">${MN[f.month]} · ${plural(rb.clinics, 'clinic', 'clinics')} · ${plural(rb.people, 'person', 'people')}</p><button type="button" class="link" data-act="remove-file" data-arg="${id}" aria-label="Remove ${esc(f.name)}">Remove</button></div>`; }).join('')}</div>
          <div class="readback"><p class="lead" id="readback-l1">${monthCounts().map((n, i) => `${MN[i]}: ${plural(n, 'file', 'files')}`).join(' · ')}</p><p class="small muted mt4">Patient and fee columns in these files were not read and are not kept.</p>${withoutLine}</div></div>
        <aside>${shortNote}<div class="file-area compact${shortNote ? ' mt40' : ''}">${btn('secondary', 'Choose files', 'use-sample')}<p class="small muted">${esc(W.uploadHint)}</p></div></aside></div>`
        : `<p class="mt24 measure">Up to six files. One per month, or one per month for each kind of referrer. We read referrer, clinic, month and number of referrals. Nothing else.</p>
          <div class="file-area mt24">${btn('primary', 'Choose files', 'use-sample')}<p class="muted">Or drop the files here</p><p class="small muted">${esc(W.uploadHint)}</p></div>`;
      const kept = P.typedRows.some((r) => r.name.trim()) ? `<span class="small muted">${P.typedRows.filter((r) => r.name.trim()).length === 1 ? 'Your row is kept.' : `Your ${P.typedRows.filter((r) => r.name.trim()).length} rows are kept.`}</span>` : '';
      body = `<section><h2 class="h2">Upload your referral files</h2><p class="caption muted">We need referrals by referrer for each month. Clinic too, if your system has it. No patient records. No account needed.</p>${fileList}${probOpen ? '' : `<p class="inline mt40">${link('Can’t export? Type the numbers in', 'method', 'typed')}${kept}</p>`}</section>`;
    }
    const lead = P.method === 'typed' && !reason ? 'The report will cover only the clinics you enter.' : reason;
    const next = handOpen ? '' : `<div class="next"><div>${lead ? `<p class="${reason ? 'muted' : 'lead'}"${reason ? ' id="cta-reason"' : ''}>${esc(lead)}</p>` : ''}</div>${btn('primary', 'Build my report', 'build', { disabled: !!reason, describedby: reason ? 'cta-reason' : P.files.length ? 'readback-l1' : undefined })}</div>`;
    return band({ screen: 'p1', title: 'Add three months of referrals', line: `Your last three complete months: ${MN[0]} to ${MN[2]}.` })
      + `<div class="wrap page"><div class="stack">${replaceLine}${problem}${hand}${body}</div>${next}${footer()}</div>`;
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
      + `<div class="wrap page"><p class="intro">A person from Referral Health will check them and build your report.</p><p class="h2 measure anywhere">We will email the link to ${esc(email)} within one business day.</p><p class="muted mt16">The link opens your report at step 2.</p><p class="muted mt8">You can close this page.</p>
        <p class="inline mt40">${link('Change email', 'change-hand-email')}${link('Type the numbers in instead', 'hand-to-typed')}</p>
        ${P.handEdit ? `<form class="form mt40" data-form="hand-change" novalidate><div class="field"><label for="hand-email2">Email for your report link</label><div class="inline-field"><input class="input${P.handErr ? ' bad' : ''}" id="hand-email2" type="email" data-bind="P.handEmail" value="${esc(P.handEmail)}">${btn('primary', 'Send for checking', null, { type: 'submit' })}</div>${P.handErr ? `<p class="err">${esc(P.handErr)}</p>` : ''}<p class="help">Used only to send you this report.</p></div></form>` : ''}${footer()}</div>`;
  }
  /* ---------- Email me a link (one reveal pattern, three uses) ---------- */
  function copyForm(help, primary) {
    const c = P.copy;
    if (c.sent) { protoNote = W.noEmail; return `<div role="status"><p>Link sent to ${esc(c.sent)}.</p><p class="mt8">${link('Send again', 'copy-again')}</p></div>`; }
    return `<form class="form" data-form="copy" novalidate><div class="field"><label for="copy-email">Email</label><div class="inline-field"><input class="input${c.err ? ' bad' : ''}" id="copy-email" type="email" autocomplete="email" data-bind="P.copy.email" value="${esc(c.email)}" aria-describedby="copy-help${c.err ? ' copy-err' : ''}" ${c.err ? 'aria-invalid="true"' : ''}>${btn(primary ? 'primary' : 'secondary', 'Send link', null, { type: 'submit' })}</div>${c.err ? `<p class="err" id="copy-err">${esc(c.err)}</p>` : ''}<p class="help" id="copy-help">${esc(help)}</p></div></form>`;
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
    const head = band({ screen: 'report', title: nobody ? 'You’re done. Nobody has gone quiet this time.' : 'Your referral report', line: nobody ? 'Nobody from Referral Health will contact you.' : `${D.months.range} · ${identity}` });
    const grp = (key, title, exp, list) => `<div><h3><button type="button" data-act="grp" data-arg="${key}" aria-expanded="${!!P.grp[key]}">${esc(title)}${ic(P.grp[key] ? 'chevron-up' : 'chevron-down')}</button></h3><p>${esc(exp)}</p>${P.grp[key] ? `<div class="mini-list">${list}</div>` : ''}</div>`;
    const glRow = (name, m) => `<div class="gl-row"><span>${esc(name)}</span><span class="n">${m[0]}</span><span class="n">${m[1]}</span><span class="n">${m[2]}</span></div>`;
    const cells = [];
    if (r.small.length) cells.push(grp('small', `Small changes (${r.small.length})`, 'Clinics that dipped a little. Too small to call quiet, so they are not in the count. You can add them in the next step.', r.small.map((c) => glRow(c.name, c.m)).join('')));
    if (r.person.length) cells.push(grp('person', `One person quieter, clinic steady (${r.person.length})`, `The clinic as a whole has not gone quiet, but one person there sent none in ${MN[2]}. Not in the count. You can add them in the next step.`, r.person.map(({ clinic, people }) => people.map((p) => glRow(`${clinic.name}: ${p.name}`, p.m)).join('')).join('')));
    const asides = cells.length ? `<div class="asides">${cells.join('')}</div>` : '';
    const replace = P.replaceOpen ? `<div class="confirm mt64"><p class="strong">New numbers start a new first pick. This report stays until the new one is built.</p>${P.request ? '<p>You have asked for a call, so Referral Health will get the new report as an update.</p>' : ''}<p class="acts">${link('Replace numbers', 'replace-go')}${link('Cancel', 'replace')}</p></div>` : '';
    const foot = footer(P.replaceOpen ? '' : link('Replace numbers', 'replace'));
    const idLine = nobody ? `<p class="small muted mt16">Your referral report · ${esc(D.months.range)} · ${esc(identity)}${esc(checked)}</p>` : '';
    if (nobody && !P.ending) {
      const closing = `<section class="mt96"><p>Check again after ${D.months.next} is complete. Three new months may show a change these did not.</p><p class="mt8">You can close this page.</p>
        <h2 class="h2 mt64">Email me a link</h2><div class="mt24">${copyForm('We’ll email you a link to this report, so you can show it to the specialist. Used only to send this link.', true)}</div>
        <p class="inline mt40">${link('Talk to a person from Referral Health', 'talk')}${link('Choose clinics anyway', 'choose-anyway')}</p></section>`;
      return head + `<div class="wrap pb64">${finding(r, '', idLine)}${asides}${closing}${replace}${foot}</div>`;
    }
    const table = nobody ? '' : `<div><h2 class="h2">Who has gone quiet</h2><p class="caption muted">Clinics that sent fewer referrals, or none, in ${MN[2]} than in ${MN[0]}. It does not say why, or what happens next.</p><p class="caption small muted">Check the clinic names. One place written two ways can look like a clinic that sent none.</p>${reportTable(r, ctx)}</div>`;
    const after = P.ending;
    const next = after
      ? `<div class="next"><div>${link('Change my first pick', 'change-pick')}</div>${btn('primary', after === 'd2' ? 'Back to your call request' : 'Done', 'go', { arg: after === 'd2' ? 'received' : 'not-now' })}</div>`
      : `<div class="next"><div><p class="lead">Next, pick which clinics to contact first.</p><p class="small muted mt4 measure">What this may be worth is worked out with you in a conversation, using your own value per referral. It is an estimate, and it is written to you afterwards.</p></div>${btn('primary', 'Choose who to contact', 'go', { arg: 'choose' })}</div>`;
    return head + `<div class="wrap pb64">${finding(r, caution, nobody ? idLine : checkedBody)}${table}${asides}${next}${replace}${foot}</div>`;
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
  function fpStrip(withChange) {
    const r = rep(); const s = pickSummary(r, P.picks);
    if (!s.n) return '';
    return `<div><h3 class="h3">Your first pick · ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}</h3><p class="mt8">${s.clinics.map((c) => esc(c.name)).join(', ')}</p>${withChange ? `<p class="mt8">${link('Change', 'change-pick-d1')}</p>` : ''}</div>`;
  }
  function viewChoose() {
    const r = rep(); if (!r) { go('p1'); return ''; }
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
    const lead = s.n ? `<p class="lead">${s.n === 1 ? '1 clinic picked' : `${s.n} clinics picked`}</p>` : `<p class="lead" id="none-picked">${change ? 'No clinics picked' : 'Pick at least one clinic, or choose Not now.'}</p>${change ? '' : `<p class="mt8">${link('Not now', 'not-now')}</p>`}`;
    const fail = P.sendFail ? '<p class="err mt8" role="alert">We could not send your change to Referral Health. It is kept here. Try again.</p>' : '';
    const primary = change ? btn('primary', 'Save changes', 'save-pick') : btn('primary', 'Next: request a call', 'go', { arg: 'decision', disabled: !s.n, describedby: s.n ? undefined : 'none-picked' });
    const back = change ? (P.ending === 'd2' ? ['Your call request', 'received'] : ['Your report and first pick', 'not-now']) : ['Your report', 'report'];
    return band({ screen: 'choose', title: 'Choose who to contact', line: 'This is your first pick, and yours to choose.', back })
      + `<div class="wrap page"><div class="split"><div><p class="intro">You confirm or change it on a call with a person from Referral Health. Nothing goes to any referrer before that.</p>${list}${disc}</div>
        <aside>${fpStrip(false)}${P.copy.open || P.copy.sent ? `<div${s.n ? ' class="mt40"' : ''}>${copyForm('We’ll email you a link to your report and this pick, so you can show it to the specialist. Used only to send this link.', false)}</div>` : ''}</aside></div>
        <div class="next"><div>${lead}${fail}</div><div class="next-act">${P.copy.sent ? '' : btn('secondary', 'Email me a link', 'copy-open')}${primary}</div></div>${footer()}</div>`;
  }
  /* ---------- D1 Request a call (step 4) ---------- */
  function timeline(stages) { return `<div class="questions"><h3>What happens next</h3><ol>${stages.map((t, i) => `<li><span>${i + 1}</span>${esc(t)}</li>`).join('')}</ol></div>`; }
  function viewD1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    const d = P.d1, e = d.errs, lock = d.sending, changeMode = P.change === 'request';
    const nobody = !r.quiet.length;
    // An address already given for the emailed link fills the contact field, once.
    if (!d.contact && !d.contactFilled && P.copy.sent) { d.contact = P.copy.sent; d.contactFilled = true; }
    const line = nobody ? 'Talk your report through with a person from Referral Health. Nobody has gone quiet in these months, so there is no drop to value.' : 'A person from Referral Health works out with you what the drop may be worth, using your own value per referral. An estimate, not a promise.';
    const stages = ['A person from Referral Health gets in touch within one business day of your request.', nobody ? 'On the call, you talk through your report.' : 'On the call, you confirm or change your first pick and work out the estimate together.', nobody ? 'Afterwards, a written summary arrives by email.' : 'Afterwards, a written summary with the estimate arrives by email.'];
    // Kept outside the request form, so the emailed-link form is never nested inside it.
    const notSent = d.notSent ? `<div class="alert" role="alert"><p class="a1 err">Request not sent</p><p>We could not send your request. Your details and first pick are still here. Try again.</p>${d.fails >= 2 ? `<p>Still not sending. Email yourself a link to your report so nothing is lost.</p><div class="mt16">${copyForm('We’ll email you a link to your report and first pick. Used only to send this link.', false)}</div>` : ''}</div>` : '';
    const changeFail = changeMode && P.sendFail ? '<p class="err" role="alert">We could not send your change to Referral Health. It is kept here. Try again.</p>' : '';
    const cancelBox = P.confirmCancel ? `<div class="confirm" role="alertdialog" aria-labelledby="cc-h" aria-describedby="cc-b"><p class="strong" id="cc-h">Cancel your call request?</p><p class="muted" id="cc-b">Nobody from Referral Health will call. Your report and first pick are kept, and you can request a call again at any time.</p><p class="acts">${link('Keep my request', 'keep-request')}${link('Cancel it', 'cancel-request')}</p></div>` : '';
    const primaryLabel = lock ? 'Sending…' : changeMode ? 'Save changes' : d.notSent ? 'Try again' : 'Request a call';
    const back = changeMode ? ['Your call request', 'received'] : nobody && !pickCount() ? ['Your report', 'report'] : ['Choose who to contact', 'choose'];
    return band({ screen: 'decision', title: changeMode ? 'Change your call request' : 'Request a call', line: nobody ? 'Nobody has gone quiet, so there is no drop to value.' : 'An estimate, not a promise.', back })
      + `<div class="wrap page"><p class="intro">${nobody ? 'Talk your report through with a person from Referral Health.' : 'A person from Referral Health works out with you what the drop may be worth, using your own value per referral.'}</p><div class="split-even"><div>${timeline(stages)}${nobody && !pickCount() ? '' : `<div class="block">${fpStrip(true)}</div>`}
        ${nobody ? '' : `<ul class="fold">${foldItem('What a consultant can do afterwards', 'd1-plans', null, P.plansOpen, () => '<p class="muted">Only if you choose to go further. A consultant visits the referrers on your confirmed shortlist in person. Emails and mail-outs go only to that shortlist. Plans are Recover and Grow, monthly.</p>')}</ul>`}</div>
      <div>${notSent}<form class="form${notSent ? ' mt40' : ''}" data-form="d1" novalidate aria-busy="${lock}">
        ${field({ id: 'd1-name', label: 'Your name', bind: 'P.d1.name', value: d.name, err: e.name, autocomplete: 'name', disabled: lock, live: 1 })}
        ${field({ id: 'd1-practice', label: 'Practice name', bind: 'P.d1.practice', value: d.practice, err: e.practice, autocomplete: 'organization', disabled: lock, live: 1 })}
        ${field({ id: 'd1-contact', label: 'Email or phone', bind: 'P.d1.contact', value: d.contact, err: e.contact, help: 'Used to reach you about this call.', disabled: lock, live: 1 })}
        <ul class="fold flush">${foldItem('Someone else should take the call', 'd1-someone', null, d.someone, () => `<div class="form">${field({ id: 'd1-other-name', label: 'Their name', bind: 'P.d1.otherName', value: d.otherName, disabled: lock })}${field({ id: 'd1-other-contact', label: 'Their email or phone', bind: 'P.d1.otherContact', value: d.otherContact, disabled: lock })}</div>`)}</ul>
        ${field({ id: 'd1-best', label: 'Best time to call (optional)', bind: 'P.d1.best', value: d.best, disabled: lock })}
        ${changeFail}
        <div class="mt16">${btn('primary', primaryLabel, null, { type: 'submit', busy: lock })}</div>
        ${changeMode ? (P.confirmCancel ? cancelBox : `<p>${link('Cancel my call request', 'ask-cancel')}</p>`) : `<p class="inline">${link('Not now', 'not-now')}<span class="small muted">Nothing is sent and nobody will call.</span></p>`}
      </form></div></div>${footer()}</div>`;
  }
  /* ---------- Endings ---------- */
  function viewD2() {
    if (!P.request) { go('decision'); return ''; }
    const req = P.request.fields;
    const nobody = !rep().quiet.length;
    const stages = [`A person from Referral Health gets in touch within one business day, on ${req.contact}.`, nobody ? 'On the call, you talk through your report.' : 'On the call, you confirm or change your first pick and work out what the drop may be worth. An estimate, not a promise.', nobody ? 'Afterwards, a written summary arrives by email.' : 'Afterwards, the person you spoke to emails you a written summary with the estimate.'];
    return band({ screen: 'received', title: 'You’re done. Your call is requested.', line: 'There is nothing more to do. You can close this page.' })
      + `<div class="wrap page">${P.updateLine ? `<p class="status" role="status">${esc(P.updateLine)}</p>` : ''}<div class="split-even"><div>${timeline(stages)}</div>
      <div>${pickCount() ? fpStrip(false) : ''}<p${pickCount() ? ' class="mt24"' : ''}>Nothing is sent to referrers and nobody visits until the shortlist is confirmed and you say so.</p>
        <div class="block"><h3>Optional</h3><p class="muted">Have a rough figure ready for what one referral is worth to your practice.</p></div></div></div>
      <div class="next"><div><p class="muted">You can come back on this device to view your report or change your request.</p></div><div class="next-act">${link('View my report', 'go', 'report')}${link('Change my request', 'change-request')}</div></div>${footer()}</div>`;
  }
  function viewN1() {
    const r = rep(); if (!r) { go('p1'); return ''; }
    const s = pickSummary(r, P.picks);
    return band({ screen: 'not-now', title: 'You’re done. Your report is yours to keep.', line: P.cancelledLine ? 'Your call request is cancelled. Nobody will call.' : s.n ? 'Your first pick is kept too. Nobody will contact you.' : 'Nobody from Referral Health will contact you.' })
      + `<div class="wrap page"><div class="split-even"><div>${s.n ? `<h2 class="h2">Your first pick</h2><div class="list mt24">${s.clinics.map((c) => `<div class="row kept"><p class="strong">${esc(c.name)}</p>${c.people.length ? `<p class="small muted">${pickState(P.picks, c) === 'some' ? someOf(P.picks, c) : plural(c.people.length, 'person', 'people')}</p>` : ''}</div>`).join('')}</div>` : ''}</div>
      <div><p>You can request a call at any time, from here or from your report.</p><p class="mt8">To come back, open this page on this device. From anywhere else, use the link we email you.</p><p class="mt8">You can close this page.</p>
        <h2 class="h2 mt64">Email me a link</h2><div class="mt24">${copyForm('We’ll email you a link to your report and first pick. Used only to send this link.', true)}</div></div></div>
      <div class="next"><div class="inline">${link('View my report', 'go', 'report')}${link('Change my first pick', 'change-pick')}${link('Request a call', 'request-again')}</div></div>${footer()}</div>`;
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
  // Every item keeps its own dates and times; only "now" moves. (Seeded items used to shift with the clock; that made due times disagree.)
  const liveD = () => 0;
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
    const H = T.hand; if (!H.holder && !H.released && !H.cannot && !H.stopped) H.delta = d;
  }
  const handD = () => 0;
  const noYear = (s) => String(s || '').replace(/ \d{4}$/, '');
  const shortDT = (s) => { const ms = parseDT(s); return ms ? `${DAYS[new Date(ms).getDay()]} ${fmtTime(ms)}` : s; };
  const bookingMs = (b) => b ? parseDT(`${noYear(b.date)}, ${b.time}`) : null;
  function emptySum(to) { return { to: to || '', opening: E.opening, closing: E.closing, sending: false, sent: null, failed: false, toErr: '' }; }
  function newRecFor(pr) {
    const r = prReport(pr), picks = prPicks(pr);
    const short = {};
    r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c) && pickState(picks, c) !== 'off')).forEach((c) => { short[c.name] = { on: pickState(picks, c) !== 'off', people: Object.assign({}, (picks[c.name] || { people: {} }).people) }; });
    return { open: 'A', channel: pr.booking ? pr.booking.channel : 'Phone', fromP: pr.booking && pr.booking.attends && pr.booking.attends !== 'Not given' ? pr.booking.attends : '', fromRH: pr.holder || S.T.signedIn,
      corr: [], corrPick: '', noCorr: true, count: String(r.count), countReason: '', value: '', notGiven: false, notGivenWhy: '', givenBy: '', override: false, estimate: '', worked: '', said: false,
      short, status: '', plans: '', planNotes: '', questions: '', outcome: '', reason: '', nextStep: '', nextHolder: '', nextDate: '', showErr: false, touched: {} };
  }
  function sampleRec(pr, upto) {
    const x = newRecFor(pr), s = K.record, r = prReport(pr);
    Object.assign(x, { channel: s.channel, fromP: s.fromPractice, fromRH: s.fromRH, corr: s.corrections.map((c) => ({ key: `${c.clinic} · ${c.person}`, type: c.type, note: c.note })), count: '32', countReason: s.countReason,
      value: String(s.value), givenBy: s.givenBy, worked: s.worked, said: true });
    s.shortlistAdded.forEach((n) => { const c = r.byName[n]; if (c) { x.short[n] = { on: true, people: {} }; c.people.forEach((p) => { x.short[n].people[p.name] = true; }); } });
    if (upto === 'all') Object.assign(x, { status: s.shortlistConfirmed, plans: s.plans, planNotes: s.planNotes, questions: s.questions, outcome: s.outcome, nextStep: s.nextStep, nextHolder: s.nextHolder, nextDate: s.nextDate });
    x.open = upto === 'all' ? '' : 'D';
    return x;
  }
  function seedPractice(p0, d) {
    const sx = (v, a) => shiftText(v, d, a || ANCHOR[p0.id]);
    const p = d ? Object.assign({}, p0, { received: sx(p0.received), claimed: sx(p0.claimed), attempts: (p0.attempts || []).map((a) => [sx(a[0])].concat(a.slice(1))), nextAttempt: sx(p0.nextAttempt), reached: sx(p0.reached),
      booking: p0.booking ? (() => { const x = sx(`${p0.booking.date}, ${p0.booking.time}`).split(', '); return Object.assign({}, p0.booking, { date: x[0], time: x[1] }); })() : null, held: sx(p0.held, fmtTime(BASE())),
      row: p0.row ? Object.assign({}, p0.row, { dueAt: sx(p0.row.dueAt), sub: sx(p0.row.sub) }) : p0.row, last: sx(p0.last), next: sx(p0.next), sent: sx(p0.sent, fmtTime(BASE())), status: sx(p0.status, fmtTime(BASE())), closedLine: sx(p0.closedLine, fmtTime(BASE())) }) : p0;
    const today = d ? fmtDay(shiftBy(BASE(), d)) : 'Wed 18 Nov';
    const pr = { id: p.id, delta: d || 0, name: p.name, seed: true, holder: p.holder || null, received: p.received, claimed: p.holder ? { who: p.holder, at: p.claimed || '' } : null,
      attempts: (p.attempts || []).map((a) => a.slice()), nextAttempt: p.nextAttempt || null, reached: null, booking: p.booking || null, bookingSkipped: false, held: p.held || null,
      rec: null, recDone: null, sum: emptySum(''), cancelled: null, outcome: null, closed: p.closed ? (p.closedLine || p.status) : null, statusOverride: p.status || null,
      history: [], changed: p.changed ? { at: '', items: [], ack: false, seeded: true } : null, area: 'Not checked', areaNote: '', isNew: false,
      log: { out: '', ch: 'Phone', note: '', err: {} }, book: { date: '', time: '', channel: 'Phone', attends: '', err: {} }, editBooking: false,
      dnh: { open: false, what: '', next: '', note: '', date: '', reason: '', err: {} }, confirm: null, card: null, refs: {}, row: p.row, last: p.last, next: p.next, followupDue: p.stage === 'followup' ? today : null };
    if (p.stage !== 'new' && p.stage !== 'claimed' && p.stage !== 'attempted' && p.stage !== 'closed') pr.reached = { at: '', channel: 'phone' };
    if (p.stage === 'booked' && p.reached) pr.reached = { at: p.reached, channel: 'phone' };
    // Seeded practices past a step without a sample date show that step as done, with no invented detail line.
    const past = ['record', 'summary', 'followup', 'closed'].includes(p.stage);
    if (past) { pr.claimed = pr.claimed || { who: p.holder, at: '' }; pr.reached = pr.reached || { at: '', channel: '' }; pr.bookedEarlier = !p.booking; pr.held = pr.held || 'earlier'; }
    if (p.stage === 'closed') { pr.rec = sampleRec(pr, 'all'); pr.recDone = { who: p.holder, at: '' }; pr.sum.sent = { at: '', to: '' }; pr.outcome = { type: p.status, date: '' }; }
    if (p.stage === 'record') { pr.rec = sampleRec(pr, 'all'); (p.recordMissing || []).forEach((f) => { if (f === 'plans') pr.rec.plans = ''; if (f === 'nextHolder') pr.rec.nextHolder = ''; if (f === 'nextDate') pr.rec.nextDate = ''; }); pr.rec.nextStep = 'Follow-up call'; pr.rec.open = 'E'; }
    if (p.stage === 'summary' || p.stage === 'followup') { pr.rec = sampleRec(pr, 'all'); pr.rec.nextStep = 'Follow-up call'; pr.recDone = { who: p.holder, at: '' }; pr.sum = emptySum(p.summaryTo || ''); }
    if (p.stage === 'followup') { pr.sum.sent = { at: p.sent, to: '' }; pr.outcome = { type: 'Follow-up due', date: today }; pr.rec.nextDate = `${today} 2026`; }
    if (p.received) pr.history.push([p.received, 'Practice', 'Call request arrived from the practice']);
    if (p.claimed) pr.history.push([p.claimed, p.holder, 'Claimed']);
    (p.attempts || []).forEach((a) => pr.history.push([a[0], a[3], `Contact attempt: ${a[1].toLowerCase()} (${a[2]})`]));
    if (p.reached) pr.history.push([p.reached, p.holder, 'Contact attempt: reached (phone)']);
    return pr;
  }
  function kellaway() {
    const T = S.T;
    if (!P.request) return null;
    if (!T.pr.kellaway) {
      T.pr.kellaway = Object.assign(seedPractice({ id: 'kellaway', name: D.practice.name, stage: 'new', received: K.received }), { seed: false, isNew: true, isK: true });
      T.pr.kellaway.book = Object.assign({ err: {} }, K.booking);
    }
    const k = T.pr.kellaway;
    if (P.request.cancelled && !k.cancelled) { k.cancelled = P.request.cancelledAt || K.cancelled; k.isNew = false; k.history.push([k.cancelled, 'Practice', 'Call request cancelled by the practice']); }
    return T.pr.kellaway;
  }
  function allPractices() { const k = kellaway(); const T = S.T; const ids = D.peter.practices.map((p) => p.id); if (k) ids.splice(3, 0, 'kellaway'); return ids.map((id) => T.pr[id]).filter(Boolean); }
  function prReport(pr) { return pr.isK && P.request ? compute(P.request.ds) : compute(buildDataset('clean')); }
  function prPicks(pr) { if (pr.isK && P.request) return P.request.picks; const r = compute(buildDataset('clean')); return defaultPicks(r); }
  function prDue(pr) { return pr.isK ? nextBiz(parseDT(K.received)) : pr.row && pr.row.dueAt ? parseDT(pr.row.dueAt) : null; }
  function stage(pr) {
    if (pr.cancelled) return 'cancelled';
    if (pr.closed) return 'closed';
    if (pr.followupDue && pr.sum.sent) return 'followup';
    if (pr.sum.sent) return 'sent';
    if (pr.recDone) return 'summary';
    if (pr.held) return 'record';
    if (pr.booking && !pr.editBooking) return 'booked';
    if (pr.reached) return 'booking';
    if (pr.holder) return 'contact';
    return 'new';
  }
  const passed = (pr) => stage(pr) === 'booked' && bookingMs(pr.booking) && now() > bookingMs(pr.booking);
  function statusOf(pr) {
    const st = stage(pr);
    if (st === 'cancelled') return 'Cancelled by the practice';
    if (st === 'closed') return pr.statusOverride || 'Not now';
    if (st === 'followup') return pr.statusOverride || 'Follow-up due';
    if (st === 'sent') return pr.outcome && pr.outcome.type === 'Follow-up due' ? `Follow-up due ${noYear(pr.outcome.date).replace(/^\w+ /, '')}` : pr.outcome ? pr.outcome.type : 'Conversation held';
    if (st === 'summary' || st === 'record') return 'Conversation held';
    if (st === 'booked') return 'Conversation booked';
    if (st === 'booking') return 'Contacted';
    return pr.attempts.length ? 'Contact attempted' : 'Call requested';
  }
  function flagsOf(pr) { const st = stage(pr); if (st === 'record') return [['Record not complete', 'owed']]; if (st === 'summary') return [['Summary not sent', pr.sum.failed ? 'failed' : 'owed']]; return []; }

  /* Record: done rules and the one "Still needed" list (A to F, item words from W5) */
  function recItems(pr) {
    const x = pr.rec, r = prReport(pr), nobody = !r.quiet.length, m = [];
    if (!x.channel) m.push(['A', 'r-ch', 'Channel', 'Channel: choose how the call was held']);
    if (!x.fromP.trim()) m.push(['A', 'r-fp', 'From the practice', 'From the practice: add at least one person']);
    if (!x.fromRH.trim()) m.push(['A', 'r-frh', 'From Referral Health', 'From Referral Health: add at least one person']);
    if (!x.corr.length && !x.noCorr) m.push(['B', 'r-corr', 'Corrections', 'Corrections: add one, or choose No corrections']);
    if (!/^\d+$/.test(String(x.count).trim())) m.push(['B', 'r-count', 'Count used', 'Count used: enter the count']);
    else if (String(r.count) !== String(x.count).trim() && !x.countReason.trim()) m.push(['B', 'r-creason', 'Why the count differs', 'Why the count differs: give the reason']);
    if (!nobody) {
      if (x.notGiven) { if (!x.notGivenWhy.trim()) m.push(['C', 'r-ngw', 'Why it was not given', 'Why it was not given: add a short note']); }
      else {
        if (!/^\d+$/.test(String(x.value).replace(/[$,\s]/g, ''))) m.push(['C', 'r-value', 'Value per referral', 'Value per referral: enter the figure, or choose Not given']);
        if (!x.givenBy) m.push(['C', 'r-given', 'Given by', 'Given by: choose who gave the figure']);
        if (x.override && !x.worked.trim()) m.push(['C', 'r-worked', 'How it was worked', 'How it was worked: say how you reached this figure']);
        if (!x.said) m.push(['C', 'r-said', 'Said as an estimate', 'Tick this before the estimate is written down. If you did not say it on the call, tell the practice first, then tick.']);
      }
    }
    if (!x.status) m.push(['D', 'r-status', 'Shortlist status', 'Shortlist status: choose confirmed or not yet confirmed']);
    if (!x.plans) m.push(['E', 'r-plans', 'Plans discussed', 'Plans discussed: choose one']);
    if (!x.outcome) m.push(['F', 'r-outcome', 'Outcome', 'Outcome: choose one']);
    if (x.outcome === 'Not now') { if (!x.reason.trim()) m.push(['F', 'r-reason', 'Reason', 'Reason: say why it is not now']); }
    else {
      if (!x.nextStep.trim()) m.push(['F', 'r-ns', 'Next step: what happens', 'Next step: what happens is missing']);
      if (!x.nextHolder.trim()) m.push(['F', 'r-nh', 'Next step: who holds it', 'Next step: who holds it is missing']);
      if (!x.nextDate.trim()) m.push(['F', 'r-nd', 'Next step: date', 'Next step: date is missing']);
    }
    return m;
  }
  // What the record still needs, as one plain clause (decision 24, replaces the word-for-word "Still needed" list).
  const CLAUSE = { 'r-ch': 'the channel', 'r-fp': 'who came from the practice', 'r-frh': 'who came from Referral Health', 'r-corr': 'corrections', 'r-count': 'the count used', 'r-creason': 'why the count differs', 'r-ngw': 'why the value was not given', 'r-value': 'the value per referral', 'r-given': 'who gave the value', 'r-worked': 'how the estimate was worked', 'r-said': 'that it was said as an estimate', 'r-status': 'the shortlist status', 'r-plans': 'plans discussed', 'r-outcome': 'the outcome', 'r-reason': 'why it is not now' };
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
    const touchedBy = { A: x.channel || x.fromP || x.fromRH, B: x.corr.length || x.noCorr, C: x.value || x.givenBy || x.notGiven, D: Object.keys(x.short).some((n) => x.short[n].on !== (pickState(prPicks(pr), prReport(pr).byName[n] || { name: n, people: [] }) !== 'off')), E: x.planNotes || x.questions, F: x.outcome || x.nextStep || x.nextHolder || x.nextDate };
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
    let r = null;
    if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) r = timedRow('Call request, first contact', prDue(pr), n);
    else if (st === 'contact' && pr.nextAttempt) r = timedRow('Next contact attempt', parseDT(pr.nextAttempt), n);
    else if (st === 'booked') { const ms = bookingMs(pr.booking); r = ms == null ? { what: 'Call booked', rank: 3, at: Infinity, meta: `${noYear(pr.booking.date)}, ${pr.booking.time}` } : timedRow(passed(pr) ? 'Call time has passed' : 'Call booked', ms, n, true); }
    else if (st === 'record') r = { what: 'Record not complete', sub: stillClause(pr), rank: 4, meta: 'No due time' };
    else if (st === 'summary') r = { what: 'Summary not sent', sub: pr.held && pr.held !== 'earlier' ? `Call held ${noYear(pr.held).split(',')[0]}` : '', rank: 4, meta: 'No due time' };
    else if (st === 'followup') r = dayRow('Follow-up due', pr.followupDue, n);
    else if (st === 'sent' && pr.outcome && pr.outcome.type === 'Follow-up due' && parseDT(`${noYear(pr.outcome.date)}, 12:00 am`) <= n) r = dayRow('Follow-up due', pr.outcome.date, n);
    if (!r) return null;
    return Object.assign(r, { id: pr.id, practice: pr.name, holder: pr.holder, mark: pr.changed && !pr.changed.ack ? 'Changed' : pr.isNew ? 'New' : '' });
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
    const what = r.id === 'hand' ? 'Hand check' : `${r.practice}, ${r.what === 'Call request, first contact' ? 'first contact' : r.what.toLowerCase()}`;
    return { label: `Next: ${what}`, id: r.id };
  }
  const nextBtn = (exceptId) => { const n = nextItem(exceptId); return n ? btn('primary', n.label, 'open-row', { arg: n.id, onInk: true }) : btn('primary', 'Back to Home', 'go', { arg: 'home', onInk: true }); };
  /* ---------- Referral Health band (proof): wordmark, Home, search, who is signed in. Then one point, quiet secondaries, at most one primary. ---------- */
  function peterBand(o) {
    const back = o.back ? `<a class="back" href="#home" data-act="back" data-arg="${o.back[1]}">${ic('arrow-left')}${esc(o.back[0])}</a>` : '';
    return `<header class="band"><div class="wrap"><div class="nav"><div class="nav-left"><span class="wordmark">Referral Health</span><a class="home" href="#home">Home</a>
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
    if (st === 'cancelled' || st === 'closed') return { text: '' };
    if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) return timed('First contact', prDue(pr));
    if (st === 'contact') return timed('Next attempt', parseDT(pr.nextAttempt));
    if (st === 'booking') return { text: 'Book the call' };
    if (st === 'booked') { const ms = bookingMs(pr.booking); return passed(pr) ? { text: 'Mark call as held · time has passed', over: true } : { text: `Call · ${ms ? when(ms) : `${noYear(pr.booking.date)}, ${pr.booking.time}`}` }; }
    // No set due time for these steps, so no day is named (same rule as Needs action).
    if (st === 'record') return { text: 'Complete record' };
    if (st === 'summary') return { text: 'Send summary' };
    if (st === 'followup') { const d = dayRow('', pr.followupDue, n); return d.rank === 0 ? { text: 'Follow-up call · overdue', over: true } : { text: `Follow-up call · ${d.rank === 2 ? 'today' : noYear(pr.followupDue)}` }; }
    if (st === 'sent' && pr.rec && pr.rec.nextStep && pr.outcome && pr.outcome.type === 'Follow-up due') return { text: `${pr.rec.nextStep} · ${noYear(pr.rec.nextDate)}` };
    return { text: '' };
  }
  function naRow(r) {
    const title = r.practice || r.what, line = r.practice ? r.what : r.sub, sub = r.practice ? r.sub : '';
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
    if (!T.pclosed) prs = prs.filter((p) => !['closed', 'cancelled'].includes(stage(p)) && !['Signed up', 'Not now', 'Cancelled by the practice'].includes(statusOf(p)));
    if (T.pstatus !== 'All statuses') prs = prs.filter((p) => statusOf(p).startsWith(T.pstatus));
    if (T.psearch.trim()) prs = prs.filter((p) => p.name.toLowerCase().includes(T.psearch.trim().toLowerCase()));
    const statuses = ['All statuses', 'Call requested', 'Contact attempted', 'Contacted', 'Conversation booked', 'Conversation held', 'Follow-up due', 'Signed up', 'Not now', 'Cancelled by the practice'];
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
    if (ended) primary = nextBtn('hand');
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
    if (st === 'cancelled' || st === 'closed') return '';
    if (st === 'record') return `Complete record · ${pr.holder || pr.rec.fromRH}`;
    if (st === 'summary') return `Send summary · ${pr.holder || pr.rec.fromRH}`;
    if (pr.rec && (pr.recDone || st === 'sent')) return pr.rec.nextStep ? `${pr.rec.nextStep} · ${pr.rec.nextHolder} · ${noYear(pr.rec.nextDate)}` : '';
    if (pr.rec) return pr.rec.nextStep && pr.rec.nextHolder && pr.rec.nextDate ? `${pr.rec.nextStep} · ${pr.rec.nextHolder} · ${noYear(pr.rec.nextDate)}` : '';
    if (!pr.holder) return '';
    if (st === 'booked') return `Conversation · ${pr.holder}`;
    if (st === 'booking') return `Book the call · ${pr.holder}`;
    if (pr.nextAttempt) return `Next contact attempt · ${pr.holder}`;
    return `First contact · ${pr.holder}`;
  }
  // The band's one line: the next fact for this practice, worked from its state and the clock.
  function pageLead(pr) {
    const st = stage(pr), n = now();
    const dueLine = (label, ms) => (n > ms ? `${label} ${dueFromAt(ms, n).text.toLowerCase()}` : `${label} due ${sameDay(ms, n) ? `${fmtTime(ms)} today` : fmtDT(ms)}`);
    if (st === 'cancelled') return `Request cancelled ${noYear(String(pr.cancelled).split(',')[0])}. Do not contact them.`;
    if (st === 'closed') return pr.closedBand ? 'Outcome: not now' : pr.closedLineText || pr.closed;
    if (st === 'new' || (st === 'contact' && !pr.nextAttempt)) { const ms = prDue(pr); return ms ? dueLine('First contact', ms) : 'First contact'; }
    if (st === 'contact') return dueLine('Next contact attempt', parseDT(pr.nextAttempt));
    if (st === 'followup') { const d = dayRow('', pr.followupDue, n); return d.rank === 0 ? `Follow-up call ${d.meta.toLowerCase()} · due ${d.day}` : `Follow-up call due ${d.rank === 2 ? 'today' : noYear(pr.followupDue)}`; }
    if (st === 'booking') return 'Book the call';
    if (st === 'booked') {
      const b = pr.booking, ms = bookingMs(b);
      if (passed(pr)) return `Call time passed · booked ${noYear(b.date)}, ${b.time}`;
      const at = ms ? (sameDay(ms, n) ? `today at ${fmtTime(ms)}` : `${fmtDay(ms)} at ${fmtTime(ms)}`) : `${noYear(b.date)}, ${b.time}`;
      const base = `Call ${at} · ${String(b.channel).toLowerCase()}`, full = b.attends && b.attends !== 'Not given' ? `${base} · ${b.attends}` : base;
      return full.length <= 60 ? full : base;
    }
    if (st === 'record') { const k = new Set(recItems(pr).map((i) => i[0])).size; return k ? `Record not complete · ${plural(k, 'section', 'sections')} to do` : 'Record ready to complete'; }
    if (st === 'summary') return pr.sum.failed ? 'Summary not sent. Draft kept.' : 'Summary not sent';
    if (st === 'sent') { const s = pr.sum.sent; return `Summary sent${s.at ? ` at ${s.at.split(', ')[1] || s.at}` : ''}`; }
    return '';
  }
  function subLinks(pr) {
    const st = stage(pr), out = [];
    if (pr.card) return '';
    if (st === 'contact') out.push(link('We had the conversation on this call', 'p-skip'));
    if (st === 'booking' && !pr.editBooking) out.push(link('Log another contact', 'p-another'), link('We had the conversation on this call', 'p-skip'));
    if (st === 'booked') { out.push(link('Change the booking', 'p-rebook')); if (!pr.dnh.open) out.push(link('Call did not happen', 'p-dnh')); }
    return out.join('');
  }
  function tracker(pr) {
    const st = stage(pr);
    const order = ['new', 'contact', 'booking', 'booked', 'record', 'summary'];
    const curIdx = ['cancelled', 'closed', 'sent', 'followup'].includes(st) ? 6 : order.indexOf(st);
    const day = (s) => (s && s !== 'earlier' ? noYear(String(s).split(',')[0]) : '');
    const bookedAt = (pr.history.find((h) => /^Call booked/.test(h[2])) || [])[0];
    const b = pr.booking, n = now();
    const defs = [
      ['Claimed', pr.claimed ? day(pr.claimed.at) : ''],
      ['Contacted', pr.reached ? day(pr.reached.at) : ''],
      ['Booked', pr.bookingSkipped ? 'Not needed' : day(bookedAt)],
      ['Call held', day(pr.held)],
      ['Record', pr.recDone ? day(pr.recDone.at) : ''],
      ['Summary sent', pr.sum.sent ? day(pr.sum.sent.at) : '']
    ];
    const doneFlags = [!!pr.claimed, !!pr.reached, !!(pr.booking || pr.bookingSkipped || pr.bookedEarlier) && !pr.editBooking, !!pr.held, !!pr.recDone, !!pr.sum.sent];
    return `<ol class="tracker" aria-label="Where this practice is up to">${defs.map(([nm, line], i) => {
      const done = doneFlags[i], cur = !done && i === curIdx;
      let l = done ? line : '', warn = false;
      if (cur && i === 3 && b) {
        const ms = bookingMs(b);
        if (passed(pr)) { l = 'Time has passed'; warn = true; } else l = ms ? (sameDay(ms, n) ? `Today, ${fmtTime(ms)}` : fmtDT(ms)) : `${noYear(b.date)}, ${b.time}`;
      }
      return `<li class="${done ? '' : cur ? 'current' : 'later'}"${cur ? ' aria-current="step"' : ''}><p class="t">${nm}</p>${l ? `<p class="${warn ? 'warn' : 'muted'}">${esc(l).replace(/ (am|pm)$/, '&nbsp;$1')}</p>` : ''}<span class="sr">${done ? 'done' : cur ? 'current' : 'to come'}</span></li>`;
    }).join('')}</ol>`;
  }
  function primaryFor(pr) {
    if (pr.card) return '';
    const st = stage(pr), o = { onInk: true };
    if (st === 'new') return btn('primary', 'Claim', 'p-claim', o);
    // Forms submit at their own end; the band keeps only one-click actions.
    if (['contact', 'followup', 'booking', 'record', 'summary'].includes(st)) return '';
    if (st === 'booked') return pr.dnh.open ? '' : btn('primary', 'Mark call as held', 'p-held', o);
    if (st === 'closed' || st === 'cancelled') return btn('primary', 'Back to Home', 'go', { arg: 'home', onInk: true });
    return nextBtn(pr.id);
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
      : x && x.notGiven ? `<dd>${draft ? 'Draft: ' : ''}Not given</dd>` : '<dd class="muted">Not worked out yet</dd>';
    const areaOpen = refOpen(pr, 'area');
    const area = `<dd>${esc(AREA[pr.area] || pr.area)}${pr.areaNote ? `<span class="small muted">${esc(pr.areaNote)}</span>` : ''}<span class="small"><button type="button" class="link" data-act="ref" data-arg="area" aria-expanded="${areaOpen}">Change</button></span>${areaOpen ? areaBlock(pr) : ''}</dd>`;
    const summary = pr.sum.sent ? `<dd>${pr.sum.sent.at ? `Sent ${esc(pr.sum.sent.at.split(',')[0])}` : 'Sent'}</dd>` : '<dd class="muted">Not sent</dd>';
    return `<dl class="facts"><dt>Last action</dt>${lastTxt ? `<dd>${esc(lastTxt)}</dd>` : '<dd class="muted">None yet</dd>'}<dt>Next step</dt>${next ? `<dd>${esc(next)}</dd>` : '<dd class="muted">None yet</dd>'}<dt>Area</dt>${area}<dt>Value</dt>${value}<dt>Summary</dt>${summary}</dl>`;
  }
  function areaBlock(pr) { return `<div class="form mt16"><div class="opts col" role="radiogroup" aria-label="Area">${Object.keys(AREA).map((a) => pill(AREA[a], pr.area === a, 'p-area', a)).join('')}</div>${field({ id: 'p-areanote', label: 'Area note', bind: `T.pr.${pr.id}.areaNote`, value: pr.areaNote })}</div>`; }
  function requestFacts(pr) {
    const f = pr.isK && P.request ? P.request.fields : null;
    const rows = f ? [['Asked by', f.name], ['Takes the call', f.someone && f.otherName ? f.otherName : f.name], ['Best time', f.best || 'Not given'], ['Contact', f.someone && f.otherContact ? f.otherContact : f.contact], ['Received', K.received]] : pr.received ? [['Received', pr.received]] : [];
    return rows.length ? `<dl class="facts">${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="muted">None yet</p>';
  }
  function historyBlock(pr) { return pr.history.length ? `<ul class="notes">${pr.history.map(([t, who, what]) => `<li>${who === 'Practice' ? `${esc(what)} · ${esc(t)}` : `${esc(who)} · ${esc(what)} · ${esc(t)}`}</li>`).join('')}</ul>` : '<p class="muted">None yet</p>'; }
  function prepBody(pr) {
    const r = prReport(pr), s = pickSummary(r, prPicks(pr)), ds = r.ds;
    const cautions = [];
    if (ds.kind === 'missing') cautions.push(`${MN[2]} may be missing a file. The count may be overstated.`);
    if (ds.source === 'typed') cautions.push('Typed in. Covers only the clinics the practice entered.');
    if (ds.pairs) cautions.push('Some clinics may be one place under two names. Check on the call.');
    if (ds.hand) cautions.push('Checked by hand.');
    if (!r.quiet.length) cautions.push('Nobody gone quiet. No drop to value.');
    const said = pr.history.filter((h) => h[1] !== 'Practice');
    const qs = ['What do you already know about these clinics and people?'].concat(r.quiet.length ? ['What is one referral worth to your practice?'] : [], ['Do you have room for more referrals?', 'Who would you want contacted first?']);
    return `<h2 class="h2">Prep</h2>
      <div class="questions mt24"><h3>Ask, in this order</h3><ol>${qs.map((q, i) => `<li><span>${i + 1}</span>${esc(q)}</li>`).join('')}</ol></div>
      <div class="block">${r.quiet.length ? '<p class="strong">Say it as an estimate, not a promise. It is worked per month.</p>' : ''}<p>First pick, to confirm or change: ${plural(s.n, 'clinic', 'clinics')}, ${plural(s.people, 'person', 'people')}. <a href="#practice-${pr.id}" data-act="jump" data-arg="seen">See the report below</a></p></div>
      ${cautions.length ? `<div class="block"><h3>Cautions</h3>${cautions.map((c) => `<p>${esc(c)}</p>`).join('')}</div>` : ''}
      ${said.length ? `<div class="block"><h3>Said so far</h3><ul class="notes">${said.map(([t, who, what]) => `<li>${esc(who)} · ${esc(what)} · ${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${seenSection(pr)}`;
  }
  function dnhPanel(pr) {
    const d = pr.dnh, e = d.err;
    return `<section><h2 class="h2">Call did not happen</h2><p class="mt8">${link('It did happen: mark call as held', 'p-held')}</p>
      <div class="form mt40"><div class="field"><p class="flabel" id="dnh-w">What happened</p><div class="opts" role="radiogroup" aria-labelledby="dnh-w">${['No-show', 'Moved to another time', 'Called off'].map((o) => pill(o, d.what === o, 'p-dnh-what', o)).join('')}</div>${e.what ? '<p class="err">What happened: choose one</p>' : ''}</div>
        <div class="field"><p class="flabel" id="dnh-n">Next step</p><div class="opts" role="radiogroup" aria-labelledby="dnh-n">${['Re-book', 'Follow up on a date', 'Not now (give a reason)'].map((o) => pill(o, d.next === o, 'p-dnh-next', o)).join('')}</div>${e.next ? '<p class="err">Next step: choose one</p>' : ''}</div>
        ${d.next === 'Follow up on a date' ? field({ id: 'dnh-date', label: 'Date', bind: `T.pr.${pr.id}.dnh.date`, value: d.date, err: e.date && !d.date.trim() ? 'Next step: date is missing' : '', live: 1 }) : ''}
        ${d.next === 'Not now (give a reason)' ? field({ id: 'dnh-reason', label: 'Reason', bind: `T.pr.${pr.id}.dnh.reason`, value: d.reason, err: e.reason && !d.reason.trim() ? 'Reason: say why it is not now' : '', live: 1 }) : ''}
        ${field({ id: 'dnh-note', label: 'Note (optional)', bind: `T.pr.${pr.id}.dnh.note`, value: d.note })}<div class="form-end">${btn('primary', 'Save what happened', 'p-dnh-save')}${link('Cancel', 'p-dnh-close')}</div></div></section>`;
  }
  function contactPanel(pr) {
    const l = pr.log, e = l.err;
    return `<section><h2 class="h2">Contact attempt</h2>${pr.attempts.length ? `<div class="block"><h3>Attempts so far</h3><ul class="notes">${pr.attempts.map((a) => `<li>${esc(a[0])} · ${esc(a[1])} · ${esc(a[2])} · ${esc(a[3])}</li>`).join('')}</ul></div>` : ''}
      <div class="form mt40"><div class="field"><p class="flabel" id="out-l">Outcome</p><div class="opts" role="radiogroup" aria-labelledby="out-l">${['Reached', 'Message left', 'No answer'].map((o) => pill(o, l.out === o, 'p-out', o)).join('')}</div>${e.out && !l.out ? '<p class="err">Outcome: choose one</p>' : ''}</div>
        <div class="fields-row">${select({ id: 'p-ch', label: 'Channel', options: ['Phone', 'Email'], value: l.ch, bind: `T.pr.${pr.id}.log.ch`, style: 'flex:0 1 200px' })}${field({ id: 'p-note', label: 'Note (optional)', bind: `T.pr.${pr.id}.log.note`, value: l.note, style: 'flex:1 1 260px' })}</div><div class="form-end">${btn('primary', 'Save contact attempt', 'p-log')}</div></div></section>`;
  }
  function bookingPanel(pr) {
    const b = pr.book, e = b.err;
    return `<section><h2 class="h2">Book the call</h2><div class="form mt40"><div class="fields-row">${field({ id: 'b-date', label: 'Date', bind: `T.pr.${pr.id}.book.date`, value: b.date, err: e.date && !b.date.trim() ? 'Date: choose a date' : '', live: 1 })}${field({ id: 'b-time', label: 'Time', bind: `T.pr.${pr.id}.book.time`, value: b.time, err: e.time && !b.time.trim() ? 'Time: choose a time' : '', live: 1 })}</div>
      <div class="fields-row">${select({ id: 'b-ch', label: 'Channel', options: ['Phone', 'Email'], value: b.channel, bind: `T.pr.${pr.id}.book.channel`, style: 'flex:0 1 200px' })}${field({ id: 'b-att', label: 'Who will attend', bind: `T.pr.${pr.id}.book.attends`, value: b.attends, style: 'flex:1 1 260px' })}</div><div class="form-end">${btn('primary', 'Save booking', 'p-book')}</div></div></section>`;
  }
  function recordBody(pr) {
    const x = pr.rec, r = prReport(pr), show = x.showErr, items = recItems(pr);
    const errAt = (id) => { const it = items.find((i) => i[1] === id); return show && it && (x.opened || {})[it[0]] ? it[3] : ''; };
    const errLine = (id) => (errAt(id) ? `<p class="err" id="${id}-err">${esc(errAt(id))}</p>` : '');
    const B = `T.pr.${pr.id}.rec.`;
    const removed = removedClinics({ corr: x.corr }, r);
    const after = r.count - removed.reduce((s, c) => s + c.drop, 0);
    const opts = [''].concat(r.quiet.concat(r.clinics.filter((c) => !r.quiet.includes(c))).flatMap((c) => c.people.map((p) => `${c.name} · ${p.name}`)));
    const v = toInt(String(x.value).replace(/[$,\s]/g, ''));
    const picks = prPicks(pr);
    const sec = (L, name, inner) => {
      const st = secState(pr, L), open = x.open === L;
      return `<li class="rec-sec" id="sec-${L}"><button type="button" class="fold-btn" data-act="rec-open" data-arg="${L}" aria-expanded="${open}"><span class="rl">${L}</span><span>${esc(name)}</span><span class="rs${st === 'done' ? '' : ' muted'}">${st === 'done' ? 'Done' : st === 'progress' ? 'In progress' : 'To do'}</span>${ic(open ? 'chevron-up' : 'chevron-down')}</button>${open ? `<div class="sbody">${inner()}</div>` : ''}</li>`;
    };
    const A = () => `<div class="fields-row">${select({ id: 'r-ch', label: 'Channel', options: ['', 'Phone', 'Email'], value: x.channel, bind: B + 'channel', err: errAt('r-ch'), style: 'flex:0 1 160px' })}${field({ id: 'r-fp', label: 'From the practice', bind: B + 'fromP', value: x.fromP, err: errAt('r-fp'), live: 1 })}${field({ id: 'r-frh', label: 'From Referral Health', bind: B + 'fromRH', value: x.fromRH, err: errAt('r-frh'), live: 1 })}</div>`;
    const Bsec = () => `<p class="small muted">Does not change the practice’s report. Listed in the summary.</p>
      ${x.corr.map((c, i) => `<div class="field"><p class="flabel" id="rc-${i}">${esc(c.key)}</p><div class="opts" role="radiogroup" aria-labelledby="rc-${i}">${['Retired', 'Moved', 'On leave', 'Same as another', 'Number wrong', 'Other'].map((t) => pill(t, c.type === t, 'r-corr-type', `${i}|${t}`)).join('')}</div>${field({ id: 'r-cn-' + i, label: 'Note', bind: `${B}corr.${i}.note`, value: c.note })}</div>`).join('')}
      ${x.corr.length ? '' : `<label class="tick-label">${tick(x.noCorr ? 'on' : 'off', 'r-nocorr', '1', 'No corrections')}No corrections</label>`}
      ${x.corrAdd ? select({ id: 'r-corr', label: 'Add a correction', prompt: 'Choose a person', options: opts.filter(Boolean), value: '', bind: B + 'corrPick', err: errAt('r-corr'), style: 'max-width:480px' }) : `<p>${link('Add a correction', 'r-corr-add')}</p>`}
      <div class="field"><label for="r-count">Count used</label><div class="inline-field"><input class="input${errAt('r-count') ? ' bad' : ''}" style="max-width:120px" id="r-count" inputmode="numeric" data-bind="${B}count" data-live="1" value="${esc(x.count)}"><span class="small">Report count: ${r.count}. After corrections: ${after}.</span>${String(after) === String(x.count) ? '' : link(`Use ${after}`, 'r-use-count', after)}</div>${errLine('r-count')}</div>
      ${String(r.count) !== String(x.count).trim() ? field({ id: 'r-creason', label: 'Why the count differs from the report', bind: B + 'countReason', value: x.countReason, err: errAt('r-creason'), live: 1 }) : ''}`;
    const C = () => !r.quiet.length ? '<p>Nobody had gone quiet. No drop to value.</p>' : `
      <div class="inline bottom">${x.notGiven ? '' : field({ id: 'r-value', label: 'Value per referral, as given ($)', bind: B + 'value', value: x.value, err: errAt('r-value'), live: 1, inputmode: 'numeric', style: 'flex:0 1 300px' })}<label class="tick-label">${tick(x.notGiven ? 'on' : 'off', 'r-notgiven', '1', 'Not given')}Not given</label></div>
      ${x.notGiven ? field({ id: 'r-ngw', label: 'Why it was not given', bind: B + 'notGivenWhy', value: x.notGivenWhy, err: errAt('r-ngw'), live: 1 }) : `
      ${select({ id: 'r-given', label: 'Given by', prompt: 'Choose who gave the figure', options: x.fromP.split(',').map((s) => s.trim()).filter(Boolean), value: x.givenBy, bind: B + 'givenBy', err: errAt('r-given'), style: 'max-width:300px' })}
      <div class="field"><p class="flabel">Basis</p><p>Per month</p><p class="help">The count is one month against another, so the estimate is per month.</p></div>
      <div class="field"><p class="flabel">Estimate</p>${x.value && /^\d+$/.test(String(x.count).trim()) ? `<p class="strong">${money(v)} × ${toInt(x.count)} referrals = ${money(v * toInt(x.count))} per month</p>` : ''}${x.override ? field({ id: 'r-est', label: 'Estimate ($ per month)', bind: B + 'estimate', value: x.estimate, live: 1 }) : x.value && /^\d+$/.test(String(x.count).trim()) ? `<p>${link('Set a different figure', 'r-override')}</p>` : ''}</div>
      ${field({ id: 'r-worked', label: 'How it was worked', bind: B + 'worked', value: x.worked || (x.value && /^\d+$/.test(String(x.count).trim()) ? `${money(v)} × ${toInt(x.count)} referrals` : ''), err: errAt('r-worked'), live: 1 })}
      <div class="field"><label class="tick-label">${tick(x.said ? 'on' : 'off', 'r-said', '1', 'I said it was an estimate, not a promise')}I said it was an estimate, not a promise</label>${errLine('r-said')}</div>`}`;
    const Dsec = () => `<div class="list" style="max-width:640px">${Object.keys(x.short).map((n) => { const c = r.byName[n] || { name: n, people: [] }; const on = x.short[n].on; const was = pickState(picks, c) !== 'off'; const mark = on && !was ? 'Added' : !on && was ? 'Removed' : ''; return `<div class="check-row">${tick(on ? 'on' : 'off', 'r-short', n, 'Include ' + n)}<span><span class="strong">${esc(n)}</span>${c.people.length ? `<span class="small muted" style="display:block">${plural(c.people.length, 'person', 'people')}</span>` : ''}</span><span class="small muted">${mark}</span></div>`; }).join('')}</div>
      ${select({ id: 'r-addshort', label: 'Add a clinic', prompt: 'Choose a clinic', options: r.clinics.filter((c) => !x.short[c.name]).map((c) => c.name), value: '', bind: B + 'addShort', style: 'max-width:360px' })}
      <div class="field"><p class="flabel" id="r-status-l">Shortlist status</p><div class="opts" role="radiogroup" aria-labelledby="r-status-l" id="r-status">${['Confirmed with the practice', 'Not yet confirmed'].map((o) => pill(o, x.status === o, 'r-status', o)).join('')}</div>${errLine('r-status')}</div>`;
    const Esec = () => `<div class="field"><p class="flabel" id="r-plans-l">Plans discussed</p><div class="opts" role="group" aria-labelledby="r-plans-l" id="r-plans">${['Recover', 'Grow', 'Neither'].map((o) => pill(o, (x.plans || '').split(' and ').includes(o), 'r-plans', o, '', 'checkbox')).join('')}</div>${errLine('r-plans')}</div>
      ${field({ id: 'r-pn', label: 'Plan notes', bind: B + 'planNotes', value: x.planNotes })}${field({ id: 'r-q', label: 'Questions and objections', bind: B + 'questions', value: x.questions, textarea: true })}`;
    const F = () => `<div class="field"><p class="flabel" id="r-outcome-l">Outcome</p><div class="opts" role="radiogroup" aria-labelledby="r-outcome-l" id="r-outcome">${['Signed up', 'Follow-up due', 'Not now'].map((o) => pill(o, x.outcome === o, 'r-outcome', o)).join('')}</div>${errLine('r-outcome')}</div>
      ${x.outcome === 'Not now' ? field({ id: 'r-reason', label: 'Reason', bind: B + 'reason', value: x.reason, err: errAt('r-reason'), live: 1 }) : `${field({ id: 'r-ns', label: 'Next step: what happens', bind: B + 'nextStep', value: x.nextStep, err: errAt('r-ns'), live: 1, help: x.notGiven ? 'Say how you will get the value per referral.' : '' })}<div class="fields-row">${field({ id: 'r-nh', label: 'Next step: who holds it', bind: B + 'nextHolder', value: x.nextHolder, err: errAt('r-nh'), live: 1 })}${field({ id: 'r-nd', label: 'Next step: date', bind: B + 'nextDate', value: x.nextDate, err: errAt('r-nd'), live: 1, help: x.outcome === 'Follow-up due' ? 'This is the follow-up date.' : '' })}</div>`}`;
    return `<section><h2 class="h2">Conversation record</h2><p class="small muted mt8">Call held on ${esc(noYear(pr.held))}. Draft by ${esc(x.editor || pr.holder || x.fromRH)}. Saved as you type.</p><p class="mt8">${link('Leave as draft', 'go', 'home')}</p>
      <ul class="rec-list">${sec('A', 'Who was on the call', A)}${sec('B', 'Corrections to the report', Bsec)}${sec('C', 'Value and estimate', C)}${sec('D', 'Shortlist', Dsec)}${sec('E', 'Plans and questions', Esec)}${sec('F', 'Outcome and next step', F)}</ul><div class="form-end">${btn('primary', 'Complete record', 'p-complete')}</div></section>`;
  }
  function emailBlocks(pr) {
    const x = pr.rec, r = prReport(pr), removed = removedClinics({ corr: x.corr }, r), used = toInt(x.count), est = recEst(pr);
    const v = toInt(String(x.value).replace(/[$,\s]/g, ''));
    const corrLines = x.corr.map((c) => { const smp = K.record.corrections.find((s) => `${s.clinic} · ${s.person}` === c.key && s.type === c.type); const [cl, p] = c.key.split(' · '); return `${cl}: ${smp ? smp.emailLine : `${p}, ${String(c.type || 'Other').toLowerCase()}.`}`; });
    const drop = `${used === 1 ? '1 fewer referral' : `${used} fewer referrals`} in ${MN[2]} than in ${MN[0]}, from the ${r.quiet.length - removed.length} clinics that have gone quiet.` + (used !== r.count ? `\nYour report shows ${r.count}. We used ${used} after these corrections from our conversation:\n${corrLines.join('\n')}\nYour report itself has not changed.` : '');
    const confirmed = x.status === 'Confirmed with the practice';
    const list = Object.keys(x.short).filter((n) => x.short[n].on).map((n) => { const c = r.byName[n] || { people: [] }; const ppl = c.people.filter((p) => x.short[n].people[p.name] !== false).map((p) => p.name); return `${n}${ppl.length ? ': ' + ppl.join(', ') : ''}`; });
    const shortText = (confirmed ? `Confirmed with you on ${E.confirmedOn}:\n` : 'Not yet confirmed:\n') + list.join('\n') + (confirmed ? '' : '\nWe will confirm it with you before anything goes out.') + '\nNothing goes to any referrer who is not on your confirmed shortlist.';
    const plans = x.plans && x.plans !== 'Neither' ? `${x.plans}\n${/ and /.test(x.plans) ? 'These are monthly plans.' : 'This is a monthly plan.'} A consultant visits the referrers on your confirmed shortlist in person. Emails and mail-outs go only to that shortlist.` : 'We did not discuss a plan.';
    const next = x.nextStep === K.record.nextStep && x.nextHolder === K.record.nextHolder ? E.nextLine : `${x.nextStep}. ${x.nextHolder} will do this by ${noYear(x.nextDate)}.`;
    const blk = (head, text) => `<div class="eblock"><p class="flabel muted">${esc(head)}</p><p class="pre">${esc(text)}</p></div>`;
    const estTxt = `How it was worked: ${x.override ? x.worked : `${money(v)} × ${used} referrals.`}\nIt is the value of the referrals that came in ${MN[0]} and did not come in ${MN[2]}. One month’s difference, at your own figure.`;
    const estPair = est != null && !x.notGiven && r.quiet.length
      ? `<div class="eblock"><p class="flabel muted">The estimate</p><p class="est-fig">${money(est)} per month.</p><p class="pre">${esc(estTxt)}</p><p class="strong mt8">This is an estimate, not a promise. It is not a forecast of referrals or income.</p></div>`
      : blk('The estimate', x.notGiven ? `We did not work out an estimate, because we do not yet have your value per referral. ${x.nextStep}` : `We did not work out an estimate. Nobody had gone quiet between ${MN[0]} and ${MN[2]}, so there was no drop to value.`);
    return (x.notGiven || !r.quiet.length ? '' : blk('Your value per referral', `${money(v)}, given by ${x.givenBy}.`)) + blk('The drop in referrals', drop) + estPair + blk(confirmed ? 'Your shortlist' : 'Your first pick', shortText) + blk('Plans we discussed', plans) + blk('Next step', next) + blk('Your report', `Your report is still here: ${E.reportLink}. It is built from your referral numbers only. No patient records.`);
  }
  function emailBody(pr, sent) {
    const sm = pr.sum, x = pr.rec;
    const greet = `Hi ${(pr.isK && P.request ? P.request.fields.name : 'there').split(' ')[0]},`;
    if (sent) {
      return `<section><h2 class="h2">Summary email</h2><p class="small muted mt8">Sent ${esc(sm.sent.at)}</p>
        <dl class="facts mt24"><dt>To</dt><dd>${esc(sm.sent.to)}</dd><dt>From</dt><dd>${esc(E.from)}</dd><dt>Subject</dt><dd class="strong">${esc(E.subject)}</dd></dl>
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
        <p class="pre">${esc(E.signoff)}</p></div><div class="form-end">${btn('primary', sm.sending ? 'Sending…' : sm.failed ? 'Try again' : 'Send summary', 'p-send', { busy: sm.sending })}${link('Edit the record', 'p-edit-record')}</div></section>`;
  }
  function viewPracticePage() {
    const id = S.route.replace('practice-', '');
    if (id === 'kellaway') kellaway();
    const pr = S.T.pr[id]; if (!pr) { go('home'); return ''; }
    const st = stage(pr);
    const links = subLinks(pr);
    const sub = `${esc(statusOf(pr))} · ${esc(pr.holder || 'Unassigned')}${links ? `<span class="sub-links">${links}</span>` : ''}`;
    let main = '', seenInline = false;
    if (pr.card) main = `${pr.card.then === 'held' ? '<p class="status" role="status">Call marked as held.</p>' : ''}<div class="proto-card"><p class="small muted">Prototype</p><p class="h2 mt8">${esc(W.timePasses)} ${esc(pr.card.label)}.</p><div class="mt24">${btn('primary', W.continue, 'p-card')}</div></div>`;
    else if (st === 'new') { main = `<p>Claim this to become its holder.</p>${seenSection(pr)}`; seenInline = true; }
    else if (st === 'contact' || st === 'followup') main = (st === 'followup' ? `<p class="lead mb40">Next step: ${esc(nextFact(pr) || pr.next || 'Follow-up call')}</p>` : '') + contactPanel(pr);
    else if (st === 'booking') main = bookingPanel(pr);
    else if (st === 'booked') { const b = pr.booking, attOut = b.attends && b.attends !== 'Not given' && (passed(pr) || !pageLead(pr).endsWith(b.attends)); const top = passed(pr) || attOut ? `<p class="lead mb40">${passed(pr) ? 'Not marked as held.' : ''}${passed(pr) && attOut ? ' ' : ''}${attOut ? `On the call: ${esc(b.attends)}` : ''}</p>` : ''; main = top + (pr.dnh.open ? `${dnhPanel(pr)}<div class="mt96">` : '<div>') + prepBody(pr) + '</div>'; seenInline = true; }
    else if (st === 'record') main = recordBody(pr);
    else if (st === 'summary') main = emailBody(pr, false);
    else if (st === 'sent') {
      const o = pr.rec.outcome;
      const rest = o === 'Follow-up due' ? ['Nothing more is owed on this call.', `The follow-up comes back to Home on ${noYear(pr.rec.nextDate)}, with ${pr.rec.nextHolder}.`] : o === 'Signed up' ? ['This practice has signed up. Nothing more is owed on this call.', ''] : ['Outcome: not now. Nothing more is owed on this call.', ''];
      main = `<p class="lead">${pr.sum.sent.to ? `Sent to ${esc(pr.sum.sent.to)}. ` : ''}${esc(rest[0])}</p>${rest[1] ? `<p class="mt8">${esc(rest[1])}</p>` : ''}<div class="mt64">${emailBody(pr, true)}</div>`;
    } else if (st === 'cancelled') main = `<p class="lead">The practice cancelled its call request on ${esc(pr.cancelled)}.</p>${pr.booking ? `<p class="mt8">The call booked for ${esc(noYear(pr.booking.date))}, ${esc(pr.booking.time)} will not go ahead.</p>` : ''}<p class="mt8">Nothing more is owed here.</p>`;
    else if (st === 'closed') main = `<p>${esc(pr.closedBand || 'Nothing more is owed here.')}</p>`;
    const changed = pr.changed && !pr.changed.ack && !pr.changed.seeded ? `<div class="alert mb40" role="status"><p class="a1">Changed by the practice, ${esc(pr.changed.at)}</p>${pr.changed.items.map((c) => `<p>${esc(c.field)}: <span class="muted">${esc(c.old)}</span> → <span class="strong">${esc(c.now)}</span></p>`).join('')}<p class="acts">${link('Acknowledge', 'p-ack')}</p></div>` : '';
    const reportFold = pr.card || seenInline ? '' : `<ul class="fold mt96">${foldItem('Report, as the practice saw it', 'ref', 'report', !!pr.refs.report, () => seenSection(pr, true))}</ul>`;
    const aside = pr.card ? '' : `<aside>${factsBlock(pr)}<ul class="fold">${foldItem('Request', 'ref', 'request', refOpen(pr, 'request'), () => requestFacts(pr))}${foldItem('History', 'ref', 'history', refOpen(pr, 'history'), () => historyBlock(pr))}</ul></aside>`;
    return peterBand({ title: pr.name, back: backFrom(), lead: pageLead(pr), sub, primary: primaryFor(pr) })
      + `<div class="wrap page">${tracker(pr)}<div class="split mt64"><div>${confirmLine(pr.confirm, 'p-undo')}${changed}${main}${reportFold}</div>${aside}</div></div>`;
  }
  /* =====================================================================
     PROTOTYPE CHROME, ROUTER, ACTIONS
     ===================================================================== */
  const STATES = [
    ['Practice side', [['P1 empty', 'p1-empty'], ['P1 files, a month short', 'p1-files'], ['P1 file with patient records', 'p1-patient'], ['P1 file cannot be read', 'p1-unreadable'], ['P1 typed in', 'p1-typed'], ['P1b Check', 'p1b'], ['P2 Building', 'p2'], ['P2 being checked by hand', 'p2-hand'],
      ['R1 gone quiet', 'r1'], ['R1 nobody gone quiet', 'r1-nobody'], ['R1 partial, typed in', 'r1-typed'], ['R1 partial, month short', 'r1-missing'], ['C1 Choose who to contact', 'c1'], ['D1 Request a call', 'd1'], ['D1 not sent', 'd1-notsent'], ['D1 change mode', 'd1-change'], ['D2 Call requested', 'd2'], ['N1 Not now', 'n1']]],
    ['Referral Health side', [['W1 Home', 'w1'], ['W1 nothing waiting', 'w1-empty'], ['W2 Hand check, to do', 'w2'], ['W2 Hand check, released', 'w2-released'], ['W3 new request', 'w3'], ['W3 contact, after Message left', 'w3-message'], ['W3 booking', 'w3-booking'], ['W3 booked, prep', 'w3-prep'], ['W3 booked time has passed', 'w3-passed'], ['W3 call did not happen', 'w3-dnh'], ['W3 record, draft', 'w3-record'], ['W3 summary preview', 'w3-summary'], ['W3 summary sent', 'w3-sent'], ['W3 summary not sent', 'w3-failed'], ['W3 cancelled by the practice', 'w3-cancelled']]]
  ];
  let protoNote = '';
  function protoBar() {
    const skip = '<button type="button" class="skip" data-act="skip">Skip to main content</button>';
    const line = `<div class="proto-line" role="note"><div class="wrap"><span>${esc(W.banner)}</span>${protoNote ? `<span>${esc(protoNote)}</span>` : ''}</div></div>`;
    if (S.mode) return skip + line;
    const side = PETER_ROUTE(S.route) ? 'peter' : 'practice';
    const sel = (id, label, opts, val, act) => `<span class="inline" style="gap:8px"><label class="fl" for="${id}">${esc(label)}</label><select id="${id}" data-fac="${act}">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></span>`;
    return skip + line + `<div class="fac" role="region" aria-label="Facilitator controls"><div class="wrap"><span class="fl">Facilitator</span>
      <span class="opts" role="radiogroup" aria-label="Side">${pill(W.sidePractice, side === 'practice', 'side', 'practice')}${pill(W.sidePeter, side === 'peter', 'side', 'peter')}</span>
      ${sel('fac-case', W.tryCase, Object.entries(W.cases), S.P.pcase, 'case')}
      ${sel('fac-sign', 'Signed in', D.peter.consultants.map((c) => [c, c]), S.T.signedIn, 'signin')}
      ${S.route === 'p2-hand' ? link(W.simulateLink, 'simulate-link') : ''}
      <details class="states"><summary>States</summary><div class="states-panel">${STATES.map(([g, items]) => `<h3>${esc(g)}</h3>${items.map(([l, id]) => `<button type="button" data-act="preset" data-arg="${id}">${esc(l)}</button>`).join('')}`).join('')}
        <h3>Failures</h3><label class="tick-label">${tick(S.failNext ? 'on' : 'off', 'failnext', '1', 'Make the next send fail')}Make the next send fail</label>
        <h3>Participant links</h3><p>#test-practice starts the practice side at the first step with no facilitator controls. #test-team starts the Referral Health side at Home with the seeded queue. #facilitator brings these controls back.</p></div></details>
      ${S.confirmReset ? `<span class="proto-msg">Start again? This clears everything in this prototype.</span>${link(W.reset, 'reset-go')}${link('Cancel', 'reset-cancel')}` : link(W.reset, 'reset')}${S.flash ? `<span class="proto-msg" role="status">${esc(S.flash)}</span>` : ''}</div></div>`;
  }
  const PRACTICE = { p1: viewP1, p1b: viewP1b, p2: viewP2, 'p2-hand': viewP2Hand, report: viewReport, choose: viewChoose, decision: viewD1, received: viewD2, 'not-now': viewN1 };
  const PETER = { home: viewHome, 'hand-check': viewHand };
  const PETER_ROUTE = (r) => PETER[r] || /^practice-[a-z]+$/.test(r);
  const viewFor = (r) => PRACTICE[r] || PETER[r] || (/^practice-[a-z]+$/.test(r) ? viewPracticePage : null);
  function routeFromHash() { const h = (location.hash || '').replace(/^#/, ''); return /^[a-z0-9-]+$/i.test(h) && viewFor(h) ? h : null; }
  function go(route) { if (location.hash.replace('#', '') === route) { S.route = route; schedule(); } else location.hash = route; }
  let pending = false, restoring = false, buildTimer = null;
  function schedule() { if (pending) return; pending = true; Promise.resolve().then(() => { pending = false; render(); }).catch((e) => { pending = false; console.error('[RH prototype] render failed', e); }); }
  const TITLES = { p1: 'Add three months of referrals', p1b: 'Check what we read', p2: 'Building your free report', 'p2-hand': 'Your files are sent', report: 'Your referral report', choose: 'Choose who to contact', decision: 'Request a call', received: 'Your call is requested', 'not-now': 'You’re done', home: 'Needs action', 'hand-check': 'Hand check' };
  function render() {
    sync(); reseat(); protoNote = '';
    const a = document.activeElement, fid = a && a.id, sel = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
    const fact = a && a.dataset && a.dataset.act ? [a.dataset.act, a.dataset.arg] : null, fprim = a && a.closest && a.closest('.band-act .btn, .next .btn, .form-end .btn'), inApp = a && app.contains(a) && a !== document.body;
    const openStates = !!document.querySelector('.states[open]');
    const route = S.route;
    S.last[PETER_ROUTE(route) ? 'peter' : 'practice'] = route;
    const view = (viewFor(route) || viewP1)();
    if (!view) return;
    app.innerHTML = protoBar() + `<main id="main">${view}</main>`;
    if (openStates) { const d = document.querySelector('.states'); if (d) d.open = true; }
    const pr = /^practice-/.test(route) ? S.T.pr[route.replace('practice-', '')] : null;
    document.title = `${pr ? pr.name : TITLES[route] || ''} · ${W.title}`;
    let el = fid ? document.getElementById(fid) : null;
    if (!el && fact) el = app.querySelector(`[data-act="${fact[0]}"]${fact[1] != null ? `[data-arg="${CSS.escape(fact[1])}"]` : ''}`);
    if (!el && fprim) el = app.querySelector('.band-act .btn, .next .btn, .form-end .btn');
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
    if (h === 'test-practice') { S = fresh('practice'); S.route = 'p1'; sync(); location.replace('#p1'); return true; }
    if (h === 'test-team') { S = fresh('team'); sync(); ensureRequest(); S.clockMs = parseDT(K.received); S.route = 'home'; location.replace('#home'); return true; }
    if (h === 'facilitator') { S.mode = ''; location.replace('#' + (S.route || 'p1')); return true; }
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
  const active = () => P.request && !P.request.cancelled;
  function resetReportState(kind) {
    P.ds = buildDataset(kind); P.picks = defaultPicks(compute(P.ds)); P.open = {}; P.popen = {}; P.grp = {}; P.cOpen = false; P.cFilter = '';
    if (compute(P.ds).quiet.some((c) => c.name === D.openOnReport)) P.open[D.openOnReport] = true;
  }
  function sampleFields() { return { name: D.practice.manager, practice: D.practice.name, contact: D.practice.contact, someone: false, otherName: '', otherContact: '', best: D.practice.bestTime }; }
  function ensureRequest() {
    if (!P.ds) resetReportState('clean');
    if (!active()) {
      Object.assign(P.d1, sampleFields(), { errs: {}, notSent: false, sending: false });
      P.request = { fields: sampleFields(), ds: clone(P.ds), picks: clone(P.picks) };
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

  const ACT = {
    /* chrome */
    skip() { const h = document.getElementById('main-h'); if (h) h.focus(); },
    side(arg) { go(S.last[arg] || (arg === 'peter' ? 'home' : 'p1')); },
    reset() { S.confirmReset = true; schedule(); },
    'reset-cancel'() { S.confirmReset = false; schedule(); },
    'reset-go'() { const mode = S.mode; S = fresh(mode); sync(); S.flash = W.resetDone; try { localStorage.removeItem(KEY); } catch (e) { /* none */ } go(mode === 'team' ? 'home' : 'p1'); window.scrollTo(0, 0); schedule(); },
    failnext() { S.failNext = !S.failNext; schedule(); },
    preset(arg) { PRESET[arg](); const d = document.querySelector('.states'); if (d) d.open = false; window.scrollTo(0, 0); },
    go(arg) { go(arg); },
    // The way back from a drill-in. From a practice page opened in All practices, back lands on that list.
    back(arg) { if (arg === 'all-practices') { S.scrollTo = 'all-practices'; go('home'); return; } if (arg === 'received' || arg === 'not-now') { P.change = null; P.confirmCancel = false; } go(arg); },
    step(arg) { if (arg === 'choose' && P.ending) P.change = 'pick'; go(arg); },
    jump(arg) { const el = document.getElementById(arg); if (el) { el.scrollIntoView({ block: 'start' }); const f = el.querySelector('input,select,button,a'); if (f) f.focus({ preventScroll: true }); } },
    'simulate-link'() { resetReportState('clean'); P.ds.hand = true; P.handReleased = true; go('report'); },
    /* P1 */
    method(arg) { P.method = arg; schedule(); },
    'use-sample'() { const c = P.pcase === 'typed' ? 'clean' : P.pcase; if (!P.files.length) { P.files = CASE_FILES[c].slice(); P.problem = c === 'patient' || c === 'unreadable' ? c : null; } else { CASE_FILES[c === 'nobody' ? 'nobody' : 'clean'].forEach((id) => { if (!P.files.includes(id)) P.files.push(id); }); P.problem = null; } schedule(); setTimeout(() => { const b = app.querySelector('[data-act="build"]'); const el = b && b.getAttribute('aria-disabled') !== 'true' ? b : app.querySelector('main .alert .link'); if (el) el.focus(); }, 0); },
    'remove-file'(arg) { P.files = P.files.filter((f) => f !== arg); P.shortOK = false; if (!P.files.length) { P.problem = null; P.without = null; } schedule(); },
    'add-missing'() { if (!P.files.includes('g10')) P.files.push('g10'); P.problem = null; P.without = null; schedule(); },
    'choose-other'() { ACT['add-missing'](); },
    'short-ok'() { P.shortOK = true; schedule(); },
    'build-without'() { P.without = P.problem; P.handOpen = false; schedule(); },
    'open-hand'() { P.handOpen = true; schedule(); setTimeout(() => { const el = document.getElementById('hand-email'); if (el) el.focus(); }, 0); },
    'close-hand'() { P.handOpen = false; schedule(); },
    'typed-fill'() { P.typedRows = D.typed.map((r) => ({ name: r.name, m: r.m.map(String), people: r.people.slice() })).concat(emptyRows(10 - D.typed.length)); P.typedPeople = 0; schedule(); },
    'typed-add'() { P.typedRows.push({ name: '', m: ['', '', ''], people: [] }); schedule(); },
    'typed-people'(arg) { P.typedPeople = +arg; schedule(); setTimeout(() => { const el = document.getElementById(`t-p-${arg}-0`); if (el) el.focus(); }, 0); },
    'typed-clear'() { P.typedRows = emptyRows(10); P.typedKept = false; schedule(); },
    build() {
      if (blocker()) return;
      const kind = P.method === 'typed' ? 'typed' : P.pcase === 'nobody' ? 'nobody' : P.files.includes('g10') ? 'clean' : 'missing';
      resetReportState(kind); P.copy = { open: false, email: P.copy.email, err: '', sent: '' }; S.hold = false;
      if (active()) { P.request.ds = clone(P.ds); P.request.picks = clone(P.picks); const k = kellaway(); if (k) { k.changed = { at: stamp(null), items: [{ field: 'Report', old: 'Earlier numbers', now: 'Replaced numbers' }], ack: false }; logH(k, k.changed.at, 'Changed: numbers replaced', 'Practice'); } }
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
    'copy-again'() { P.copy.sent = ''; P.copy.open = true; schedule(); },
    talk() { P.fromNobody = true; go('decision'); },
    'choose-anyway'() { P.cOpen = true; go('choose'); },
    'not-now'() { P.ending = 'n1'; P.cancelledLine = false; P.change = null; go('not-now'); },
    'change-pick'() { P.change = 'pick'; P.sendFail = false; go('choose'); },
    'change-pick-d1'() { go('choose'); },
    'save-pick'() {
      const back = P.ending === 'd2' ? 'received' : 'not-now';
      if (active()) {
        if (S.failNext) { S.failNext = false; P.sendFail = true; schedule(); return; }
        const r = compute(P.ds); const before = pickSummary(r, P.request.picks).n, after = pickSummary(r, P.picks).n;
        if (JSON.stringify(P.request.picks) !== JSON.stringify(P.picks)) {
          P.request.picks = clone(P.picks); P.updateLine = 'Referral Health has your update: your first pick.';
          const k = kellaway(); if (k) { const at = stamp(null); k.changed = { at, items: [{ field: 'First pick', old: plural(before, 'clinic', 'clinics'), now: plural(after, 'clinic', 'clinics') }], ack: false }; logH(k, at, 'Changed: first pick', 'Practice'); }
        }
      }
      P.change = null; P.sendFail = false; go(back);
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
    'request-again'() { P.change = null; P.d1.notSent = false; go('decision'); },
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
    'p-log'() {
      const pr = curPr(), l = pr.log; if (!l.out) { l.err = { out: true }; schedule(); return; }
      const out = l.out, ch = l.ch.toLowerCase(), wasFollow = stage(pr) === 'followup';
      let text = '';
      actOn(pr, () => text, () => {
        const at = stamp(pr.isK ? (pr.attempts.length === 0 ? K.times.attempt1 : out === 'Reached' ? K.times.reached : null) : null);
        const t = fmtTime(parseDT(at));
        pr.attempts.push([at, out, ch, S.T.signedIn]); logH(pr, at, `Contact attempt: ${out.toLowerCase()} (${ch})${l.note.trim() ? ' · ' + l.note.trim() : ''}`);
        if (wasFollow) { pr.followupDue = null; pr.statusOverride = null; text = `${out}, ${t}.`; }
        else if (out === 'Reached') { pr.reached = { at, channel: ch }; pr.nextAttempt = null; text = `Reached, ${t}. First contact is done.`; }
        else if (out === 'Message left') { pr.nextAttempt = fmtDT(nextBiz(parseDT(at))); text = `Message left, ${t}. The one-business-day promise is met. Next attempt due ${pr.nextAttempt}.`; if (pr.isK && pr.attempts.length === 1) pr.card = cardFor(K.times.afterMessage); }
        else { const due = prDue(pr); text = `No answer, ${t}. First contact is still due ${due ? fmtDT(due) : ''}.`; }
        pr.log = { out: '', ch: 'Phone', note: '', err: {} };
      });
      schedule();
    },
    'p-skip'() { const pr = curPr(); actOn(pr, 'Call marked as held today. No booking needed.', () => { const at = stamp(null); if (!pr.reached) pr.reached = { at, channel: pr.log.ch.toLowerCase() }; pr.bookingSkipped = true; pr.booking = null; pr.editBooking = false; pr.held = at.split(',')[0]; pr.nextAttempt = null; pr.rec = newRecFor(pr); logH(pr, at, 'Call marked as held'); }); schedule(); },
    'p-another'() { const pr = curPr(); actOn(pr, '', () => { pr.reachedPrev = pr.reached; pr.reached = null; }); schedule(); },
    'p-book'() {
      const pr = curPr(), b = pr.book;
      if (!b.date.trim() || !b.time.trim()) { b.err = { date: !b.date.trim(), time: !b.time.trim() }; schedule(); return; }
      const wasEdit = pr.editBooking;
      actOn(pr, () => `Booked for ${noYear(pr.booking.date)}, ${pr.booking.time}, by ${String(pr.booking.channel).toLowerCase()}.`, () => {
        const at = stamp(pr.isK && !wasEdit ? K.times.book : null);
        pr.booking = { date: b.date.trim(), time: b.time.trim(), channel: b.channel, attends: b.attends.trim() || 'Not given' }; pr.editBooking = false; pr.bookingSkipped = false;
        logH(pr, at, `Call booked: ${noYear(pr.booking.date)}, ${pr.booking.time}`);
        if (pr.isK && !wasEdit && now() < parseDT(K.times.beforeCall)) pr.card = cardFor(K.times.beforeCall);
      });
      schedule();
    },
    'p-rebook'() { const pr = curPr(); pr.editBooking = true; pr.book = Object.assign({ err: {} }, pr.booking); schedule(); },
    'p-held'() {
      const pr = curPr();
      if (pr.isK && now() < parseDT(K.times.afterCall)) { pr.confirm = null; pr.card = cardFor(K.times.afterCall, 'held'); schedule(); return; }
      doHeld(pr, stamp(null)); schedule();
    },
    'p-card'() { const pr = curPr(); const c = pr.card; pr.card = null; S.clockMs = Math.max(now(), c.ms); if (c.then === 'held') doHeld(pr, fmtDT(S.clockMs)); schedule(); },
    'p-dnh'() { const pr = curPr(); pr.dnh = { open: true, what: '', next: '', note: '', date: '', reason: '', err: {} }; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="p-dnh-what"]'); if (el) el.focus(); }, 0); },
    'p-dnh-close'() { const pr = curPr(); pr.dnh.open = false; schedule(); setTimeout(() => { const el = app.querySelector('.band-act .btn'); if (el) el.focus(); }, 0); },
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
        if (d.next === 'Re-book') { pr.booking = null; pr.book = Object.assign({ err: {} }, pr.book, { date: '', time: '' }); text = `Logged: ${w}. Back at Contacted. Next step: re-book.`; }
        else if (d.next === 'Follow up on a date') { pr.booking = null; pr.followupDue = d.date.trim(); pr.dnhFollow = true; pr.statusOverride = `Follow-up due ${noYear(d.date.trim()).replace(/^\w+ /, '')}`; text = `Logged: ${w}. Follow-up due ${noYear(d.date.trim())}, with ${pr.holder}.`; }
        else { pr.closed = 'Not now'; pr.statusOverride = 'Not now'; pr.closedBand = `Logged: ${w}. Outcome: not now. Nothing more is owed here.`; text = pr.closedBand; }
        pr.dnh = { open: false, what: '', next: '', note: '', date: '', reason: '', err: {} };
      });
      schedule();
    },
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
    'r-status'(arg) { curPr().rec.status = arg; schedule(); },
    'r-plans'(arg) { const x = curPr().rec; let p = (x.plans || '').split(' and ').filter(Boolean); if (arg === 'Neither') p = p.includes('Neither') ? [] : ['Neither']; else { p = p.filter((v) => v !== 'Neither'); p = p.includes(arg) ? p.filter((v) => v !== arg) : ['Recover', 'Grow'].filter((v) => v === arg || p.includes(v)); } x.plans = p.join(' and '); schedule(); },
    'r-outcome'(arg) { curPr().rec.outcome = arg; schedule(); },
    'p-complete'() {
      const pr = curPr(), items = recItems(pr);
      if (items.length) { pr.rec.showErr = true; pr.rec.open = items[0][0]; pr.rec.opened = Object.assign({}, pr.rec.opened, { [items[0][0]]: true }); render(); const el = document.getElementById(items[0][1]) || document.getElementById('sec-' + items[0][0]); if (el) { el.scrollIntoView({ block: 'center' }); el.focus && el.focus({ preventScroll: true }); } return; }
      actOn(pr, () => `Record completed, ${fmtTime(parseDT(pr.recDone.at))}. The summary is ready to send.`, () => {
        const at = stamp(pr.isK ? K.times.recordDone : null);
        pr.recDone = { who: pr.holder || S.T.signedIn, at }; pr.rec.showErr = false; logH(pr, at, 'Record completed');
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
        actOn(pr, '', () => { const at = stamp(pr.isK ? K.times.summarySent : null); sm.failed = false; sm.sent = { at, to: sm.to }; logH(pr, at, 'Summary sent to ' + sm.to); const x = pr.rec; pr.outcome = { type: x.outcome, date: x.nextDate }; if (x.outcome === 'Not now') pr.statusOverride = 'Not now'; });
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
      P.copy = { open: false, email: v, err: '', sent: v }; schedule(); setTimeout(() => { const el = app.querySelector('[data-act="copy-again"]'); if (el) el.focus({ preventScroll: true }); }, 0);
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
        P.request = { fields, ds: clone(P.ds), picks: clone(P.picks) }; delete S.T.pr.kellaway;
        S.clockMs = Math.max(now(), parseDT(K.received));
        P.ending = 'd2'; P.updateLine = ''; P.cancelledLine = false; go('received');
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
    if (st === 'message') { at(T_.afterMessage); k.confirm = { text: `Message left, 9:45 am. The one-business-day promise is met. Next attempt due ${k.nextAttempt}.`, undo: null }; return k; }
    k.attempts.push([at(T_.reached), 'Reached', 'phone', 'Peter']); logH(k, T_.reached, 'Contact attempt: reached (phone)', 'Peter'); k.reached = { at: T_.reached, channel: 'phone' }; k.nextAttempt = null;
    if (st === 'booking') return k;
    k.booking = Object.assign({}, K.booking); logH(k, at(T_.book), 'Call booked: Fri 20 Nov, 2:30 pm', 'Peter');
    k.area = 'No clash'; logH(k, at(T_.area), `Area set: ${AREA['No clash']}`, 'Peter');
    if (st === 'prep') { at(T_.beforeCall); return k; }
    at(T_.afterCall);
    if (st === 'passed') return k;
    if (st === 'dnh') { k.dnh.open = true; return k; }
    k.held = 'Fri 20 Nov'; logH(k, T_.held, 'Call marked as held', 'Peter');
    k.rec = sampleRec(k, st === 'record' ? 'draft' : 'all');
    if (st === 'record') return k;
    k.recDone = { who: 'Peter', at: at(T_.recordDone) }; logH(k, T_.recordDone, 'Record completed', 'Peter'); k.sum.to = E.to;
    if (st === 'summary') return k;
    if (st === 'failed') { k.sum.failed = true; return k; }
    k.sum.sent = { at: at(T_.summarySent), to: E.to }; logH(k, T_.summarySent, 'Summary sent to ' + E.to, 'Peter'); k.outcome = { type: 'Follow-up due', date: K.record.nextDate };
    return k;
  }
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
    d1() { reportPreset('clean'); go('decision'); },
    'd1-notsent'() { reportPreset('clean'); Object.assign(P.d1, sampleFields(), { notSent: true, fails: 1 }); go('decision'); },
    'd1-change'() { reportPreset('clean'); ensureRequest(); ACT['change-request'](); },
    d2() { reportPreset('clean'); ensureRequest(); go('received'); },
    n1() { reportPreset('clean'); P.ending = 'n1'; go('not-now'); },
    w1() { ensureRequest(); S.T = freshTeam(); sync(); S.clockMs = parseDT(K.received); go('home'); },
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
    // One notice at a time: any other action (or a time jump) clears the last one, so an Undo never reverses a later state.
    if (!['p-undo', 'undo-row', 'hand-undo', 'skip'].includes(act) && S.T) { Object.values(S.T.pr).forEach((x) => { if (x) x.confirm = null; }); S.T.rowConfirm = null; if (S.T.hand) S.T.hand.confirm = null; }
    if (/^r-/.test(act) && PETER_ROUTE(S.route)) { const pr = curPr(); if (pr && pr.rec) pr.rec.editor = S.T.signedIn; }
    ACT[act](el.dataset.arg, el);
  });

  /* ---------- Start ---------- */
  S = load() || fresh();
  sync();
  if (!modeRoute()) {
    const initial = routeFromHash();
    if (initial) S.route = initial;
    else if (!location.hash) S.route = S.mode === 'team' ? 'home' : (P.ending === 'd2' ? 'received' : P.ending === 'n1' ? 'not-now' : S.route || 'p1');
    if (P.typedRows.some((r) => r.name.trim()) && S.route === 'p1' && P.method === 'typed') P.typedKept = true;
    S.hold = false;
    render();
  }
})();
