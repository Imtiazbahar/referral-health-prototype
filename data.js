/*
  Referral Health prototype: ALL sample data and prototype-only words live here, so they can be swapped.
  Source: specs/prototype-sample-data.md (everything is made up; no real practice).
  The report is NOT stored here: app.js computes groups, count, order and totals from these numbers
  using the threshold constants in RH_RULES below.
*/
window.RH_RULES = {
  // PROPOSAL, not confirmed (leak-check-3-month-flow.md section 7). Change here only.
  SENT_NONE_MIN_EARLIEST: 2,     // rule 3: sent this many or more in month 1 and none in month 3
  FEWER_MIN_DROP: 2,             // rule 4: down by at least this many referrals
  FEWER_MIN_FRACTION: 0.5,       // rule 4: and by at least this share of month 1
  PERSON_QUIET_MIN_EARLIEST: 2,  // rule 6: a person sent this many or more in month 1 and none in month 3
  SMALL_NUMBERS_MAX: 2,          // rule 8: if no clinic is above this in any month, nothing is counted
  SUGGEST_TOP: 5                 // rule 9: top clinics pre-ticked
};

window.RH_DATA = {
  words: {
    title: 'Referral Health prototype',
    banner: 'Prototype with sample data. Kellaway Point Eye Specialists is not a real practice.',
    sidePractice: 'Practice side',
    sidePeter: 'Referral Health side',
    reset: 'Start again',
    resetDone: 'Back to the start. Sample data reset.',
    useSample: 'Use sample files',
    uploadHint: 'Nothing is uploaded in this prototype. Six sample files stand in for a practice’s export.',
    tryCase: 'Try another case',
    cases: {
      clean: 'Three clean months',
      missing: 'A month missing a file',
      patient: 'A file with patient records',
      unreadable: 'A file we cannot read',
      nobody: 'Nobody gone quiet',
      typed: 'Typed in'
    },
    fillSample: 'Fill with sample numbers',
    noEmail: 'In this prototype, no email is sent.',
    timePasses: 'Time passes: it’s now',
    continue: 'Continue',
    waitingForRequest: 'Request a call on the practice side to see it arrive here.',
    simulateLink: 'Simulate the email link arriving'
  },

  practice: {
    name: 'Kellaway Point Eye Specialists',
    manager: 'Priya',
    specialist: 'Dr Tomas',
    contact: 'priya@kellawaypoint.example',
    phone: '0400 000 000',
    bestTime: 'Weekdays after 2 pm',
    copyEmail: 'priya@kellawaypoint.example'
  },

  today: { long: 'Wednesday 18 November 2026', short: 'Wed 18 Nov' },

  months: {
    names: ['August', 'September', 'October'],
    short: ['Aug', 'Sep', 'Oct'],
    range: 'August to October 2026',
    next: 'November'
  },

  // 18 clinics, 35 people. Numbers are referrals per month [Aug, Sep, Oct]. kind: O = optometry, GP = general practice.
  clinics: [
    { name: 'Tarrow Street Optometry', kind: 'O', people: [['Hannah Brooks', [4, 2, 0]], ['Daniel Petrou', [3, 1, 0]]] },
    { name: 'Quay Road Eyecare', kind: 'O', people: [['Liam O’Rourke', [2, 2, 0]], ['Sophie Tran', [2, 0, 0]]] },
    { name: 'Ferncliff Family Practice', kind: 'GP', people: [['Dr Asha Venkat', [3, 1, 0]]] },
    { name: 'Marlow Vale Medical', kind: 'GP', people: [['Dr Colin Abara', [2, 0, 0]]] },
    { name: 'Bellbird Optical', kind: 'O', people: [['Grace Nikolaidis', [6, 4, 2]], ['Tom Harkness', [4, 3, 2]], ['Ruby Sato', [2, 1, 1]]] },
    { name: 'Saltmarsh Optometrists', kind: 'O', people: [['Omar Haddad', [5, 3, 2]], ['Jess Calloway', [3, 2, 1]]] },
    { name: 'Wren Hill Medical Centre', kind: 'GP', people: [['Dr Nadia Rahimi', [4, 2, 1]], ['Dr Stuart Pell', [2, 1, 1]]] },
    { name: 'Coopers Flat Eye Care', kind: 'O', people: [['Bianca Moretti', [4, 3, 2]]] },
    { name: 'Lantern Lane Optometry', kind: 'O', people: [['Ethan Zhou', [5, 5, 4]], ['Karen Dlamini', [3, 3, 3]]] },
    { name: 'Redgum Road GP', kind: 'GP', people: [['Dr Helen Marsh', [1, 0, 0]]] },
    { name: 'Pipers Creek Optical', kind: 'O', people: [['Aroha Ngata', [6, 5, 5]], ['Vikram Sethi', [4, 4, 2]]] },
    { name: 'Northgate Vision Centre', kind: 'O', people: [['Samira Aziz', [3, 2, 0]], ['Callum Reid', [3, 3, 4]], ['Yuki Tanabe', [3, 3, 4]], ['Dylan Fraser', [1, 2, 2]]] },
    { name: 'Glasshouse Optometry', kind: 'O', people: [['Tess Whitford', [0, 0, 3]]] },
    { name: 'Kingsmere Eye Centre', kind: 'O', people: [['Rohan Mehta', [7, 8, 8]], ['Alice Durant', [5, 5, 6]], ['Ben Costa', [3, 3, 3]], ['Lucy Hallam', [2, 2, 3]]] },
    { name: 'Stockyard Street Medical', kind: 'GP', people: [['Dr Fiona Leary', [2, 2, 2]], ['Dr Anh Pham', [1, 2, 2]]] },
    { name: 'Jetty Road Optometrists', kind: 'O', people: [['Marcus Bell', [6, 6, 7]], ['Ines Carvalho', [4, 4, 4]]] },
    { name: 'Millbrook Family Doctors', kind: 'GP', people: [['Dr George Stavros', [2, 3, 2]]] },
    { name: 'Sandbar Optical', kind: 'O', people: [['Chloe Nguyen', [5, 4, 5]], ['Harry Osei', [3, 4, 3]]] }
  ],

  // Six sample files. month: 0 = Aug, 1 = Sep, 2 = Oct.
  files: [
    { id: 'o8', name: 'referrals-optometrists-2026-08.csv', month: 0, kind: 'O', clinics: 11, people: 26, referrals: 98 },
    { id: 'g8', name: 'referrals-gps-2026-08.csv', month: 0, kind: 'GP', clinics: 6, people: 8, referrals: 17 },
    { id: 'o9', name: 'referrals-optometrists-2026-09.csv', month: 1, kind: 'O', clinics: 11, people: 25, referrals: 84 },
    { id: 'g9', name: 'referrals-gps-2026-09.csv', month: 1, kind: 'GP', clinics: 4, people: 6, referrals: 11 },
    { id: 'o10', name: 'referrals-optometrists-2026-10.csv', month: 2, kind: 'O', clinics: 10, people: 22, referrals: 76 },
    { id: 'g10', name: 'referrals-gps-2026-10.csv', month: 2, kind: 'GP', clinics: 3, people: 5, referrals: 8 }
  ],
  patientFile: 'referrals-gps-2026-10-patient-list.csv',
  unreadableFile: 'referrals-2026-10-scan.pdf',

  // The clinic drawn open on R1 (sample data section 3).
  openOnReport: 'Bellbird Optical',

  // Variant: nobody gone quiet (a subset of the clinics above; 6 clinics, 13 people).
  nobodyClinics: ['Kingsmere Eye Centre', 'Jetty Road Optometrists', 'Sandbar Optical', 'Lantern Lane Optometry', 'Stockyard Street Medical', 'Millbrook Family Doctors'],

  // Variant: partial, typed in. Clinic totals only; people names typed for one clinic.
  typed: [
    { name: 'Tarrow Street Optometry', m: [7, 3, 0], people: ['Hannah Brooks', 'Daniel Petrou'] },
    { name: 'Bellbird Optical', m: [12, 8, 5], people: [] },
    { name: 'Saltmarsh Optometrists', m: [8, 5, 3], people: [] },
    { name: 'Pipers Creek Optical', m: [10, 9, 7], people: [] },
    { name: 'Kingsmere Eye Centre', m: [17, 18, 20], people: [] },
    { name: 'Jetty Road Optometrists', m: [10, 10, 11], people: [] }
  ],

  // P1b preview uses the sample columns; pairs are DERIVED (see report): the data file names no same-clinic pairs.
  p1b: {
    // The file's headers with the first value under each. One row per person per month. Index 1 (clinic) is the read we were unsure about.
    columns: [
      { id: 'A', head: 'Referring practice', sample: 'Tarrow Street Optometry' },
      { id: 'B', head: 'Referring doctor', sample: 'Hannah Brooks' },
      { id: 'C', head: 'Month', sample: 'Aug 2026' },
      { id: 'D', head: 'Referrals', sample: '4' }
    ],
    unsure: 1,
    pairs: [['Saltmarsh Optometrists', 'Saltmarsh Optom']]
  },

  // Figures the content designer worked by hand. The app checks its own computation against these and logs any difference.
  expected: {
    clean: { count: 34, quiet: 8, bars: [46, 12], all: [115, 84], small: 3, person: 1, clinics: 18, people: 35, pickClinics: 5, pickPeople: 11 },
    missing: { count: 41, quiet: 10 },
    typed: { count: 19, quiet: 3, bars: [27, 8] },
    nobody: { count: 0, all: [48, 52], small: 1, clinics: 6, people: 13 }
  },

  peter: {
    consultants: ['Peter', 'Maria'],
    signedIn: 'Peter',
    clock: 'Wed 18 Nov, 8:40 am',
    reportsMade: '14 this month · 37 all time',
    // Seeded queue (sample data section 5, revised 25 Nov). Due times are fixed against the first shown time,
    // so moving the clock for Kellaway Point never turns these rows overdue.
    practices: [
      { id: 'corella', name: 'Corella Ridge Eye Surgeons', stage: 'claimed', holder: 'Maria', received: 'Mon 16 Nov, 3:05 pm', claimed: 'Mon 16 Nov',
        row: { what: 'Call request, first contact', dueAt: 'Tue 17 Nov, 3:05 pm' }, last: 'Claimed · Mon 16 Nov', next: 'First contact · overdue' },
      { id: 'pelican', name: 'Pelican Street Eye Doctors', stage: 'attempted', holder: 'Maria', received: null,
        attempts: [['Tue 17 Nov, 11:00 am', 'Message left', 'phone', 'Maria']], nextAttempt: 'Wed 18 Nov, 11:00 am',
        // A first-pick change before the call (decision 38: changes only arrive before the call).
        changed: { at: 'Tue 17 Nov, 4:40 pm', added: ['Ferncliff Family Practice'], removed: ['Quay Road Eyecare'] },
        row: { what: 'Next contact attempt', dueAt: 'Wed 18 Nov, 11:00 am' }, last: 'Message left · Tue 17 Nov', next: 'Next attempt · today, 11:00 am' },
      { id: 'tidewater', name: 'Tidewater Ophthalmology', stage: 'new', holder: null, received: 'Tue 17 Nov, 2:30 pm',
        row: { what: 'Call request, first contact', dueAt: 'Wed 18 Nov, 2:30 pm' }, last: 'Request arrived · Tue 17 Nov', next: 'First contact · today, 2:30 pm',
        cancelled: 'Thu 19 Nov, 8:05 am' },
      { id: 'mulga', name: 'Mulga Park Ophthalmic', stage: 'booked', holder: 'Maria', received: null, claimed: 'Fri 13 Nov, 10:10 am',
        reached: 'Mon 16 Nov, 9:30 am', booking: { date: 'Tue 17 Nov', time: '3:00 pm', channel: 'Phone' },
        row: { what: 'Call time has passed', sub: 'Booked Tue 17 Nov, 3:00 pm. Not marked as held.', dueAt: 'Tue 17 Nov, 3:00 pm' }, last: 'Booked · Mon 16 Nov', next: 'Mark call as held · time has passed' },
      { id: 'larkhill', name: 'Larkhill Eye Clinic', stage: 'record', holder: 'Peter', received: null,
        held: 'Tue 17 Nov',
        recordMissing: ['nextHolder', 'nextDate'],
        row: { what: 'Record not complete' }, last: 'Call held · Tue 17 Nov', next: 'Complete record · today' },
      { id: 'stonebridge', name: 'Stonebridge Eye Centre', stage: 'summary', holder: 'Peter', received: null, summaryTo: 'reception@stonebridgeeye.example',
        held: 'Tue 17 Nov',
        row: { what: 'Summary not sent', sub: 'Call held Tue 17 Nov' }, last: 'Record completed · Tue 17 Nov', next: 'Send summary · today' },
      { id: 'banksia', name: 'Banksia Grove Eye Clinic', stage: 'followup', holder: 'Peter', received: null,
        held: 'Tue 10 Nov', sent: 'Wed 11 Nov', value: 600,
        status: 'Follow-up due 18 Nov',
        row: { what: 'Follow-up due', dueText: 'Due today' }, last: 'Summary sent · Wed 11 Nov', next: 'Follow-up call · today' },
      { id: 'lyrebird', name: 'Lyrebird Eye Associates', stage: 'closed', status: 'Signed up', level: 'Tier B', holder: 'Maria', received: null, last: 'Signed up · Fri 6 Nov', next: '', closed: true, closedLine: 'Signed up 6 Nov' },
      { id: 'fenwick', name: 'Fenwick Road Eye Specialists', stage: 'closed', status: 'Not now', holder: 'Peter', received: null, last: 'Not now · Mon 9 Nov', next: '', closed: true, closedLine: 'Not now' }
    ],
    rowOrder: ['corella', 'mulga', 'pelican', 'tidewater', 'hand', 'larkhill', 'stonebridge', 'banksia'],
    handCheck: {
      received: 'Tue 17 Nov, 4:15 pm',
      dueAt: 'Wed 18 Nov, 4:15 pm',
      masked: 'p•••••@k•••••.example',
      files: [
        { name: 'referrals-2026-08.csv', month: 'August', clinics: 12, people: 27 },
        { name: 'referrals-gps-2026-09.csv', month: null, monthProblem: 'month not clear', clinics: 12, people: 25 },
        { name: 'referrals-2026-10-scan.pdf', month: null, monthProblem: 'will not open', clinics: null, people: null }
      ],
      problems: [
        { id: 'scan', text: 'referrals-2026-10-scan.pdf: will not open.', settle: 'leave', settled: 'Left out of the report' },
        { id: 'month', text: 'referrals-gps-2026-09.csv: month not clear.', settle: 'month', options: ['August', 'September', 'October'], answer: 'September', settled: 'Month: September' }
      ],
      result: ['Report: Partial', 'Read: 12 clinics · 27 people', 'Drop: 9 fewer referrals, September against August', 'Banner: This report compares two months: August and September.'],
      releasedAt: 'Wed 18 Nov, 10:05 am',
      reasons: ['We could not find referral numbers in the files.', 'The files cover one month only. The report needs at least two.', 'We could not tell which month each file covers.', 'The files would not open.', 'The files included patient details, so we have removed them. Please send referral numbers only.']
    },
    // Seeded practices other than Kellaway hold no named people: the record names the role only.
    seededAttendee: 'Practice manager',
    kellaway: {
      received: 'Wed 18 Nov, 9:12 am',
      cancelled: 'Thu 19 Nov, 8:05 am',
      times: {
        claim: 'Wed 18 Nov, 9:20 am',
        attempt1: 'Wed 18 Nov, 9:45 am',
        afterMessage: 'Thu 19 Nov, 9:45 am',
        reached: 'Thu 19 Nov, 9:50 am',
        book: 'Thu 19 Nov, 9:55 am',
        area: 'Thu 19 Nov, 10:05 am',
        beforeCall: 'Fri 20 Nov, 2:25 pm',
        held: 'Fri 20 Nov, 3:05 pm',
        afterCall: 'Fri 20 Nov, 3:15 pm',
        recordDone: 'Fri 20 Nov, 3:20 pm',
        summarySent: 'Fri 20 Nov, 4:10 pm',
        changed: 'Mon 23 Nov, 8:15 am'
      },
      // Who attends comes from the request (Takes the call, Asked by), never sample names.
      booking: { date: 'Fri 20 Nov 2026', time: '2:30 pm', channel: 'Phone' },
      changed: { field: 'Best time', old: 'Weekdays after 2 pm', now: 'Mornings before 10 am' },
      record: {
        channel: 'Phone', fromRH: 'Peter',
        corrections: [
          { clinic: 'Marlow Vale Medical', person: 'Dr Colin Abara', type: 'Retired', note: 'Retired in September. Practice confirmed.', emailLine: 'Dr Colin Abara has retired.' },
          { clinic: 'Bellbird Optical', person: 'Ruby Sato', type: 'On leave', note: 'Back in the new year.', emailLine: 'Ruby Sato is on leave.' }
        ],
        countReason: 'Marlow Vale Medical removed (2). Dr Abara has retired.',
        value: 1000, worked: '$1,000 × 32 referrals. August against October.',
        shortlistAdded: ['Ferncliff Family Practice'],
        shortlistConfirmed: 'Confirmed with the practice',
        level: 'Not yet', talked: ['Tier B', 'Tier C'], planNotes: 'Wants to know what the visits cover before choosing.',
        questions: 'Asked how often a consultant would visit. Asked whether GPs and optometrists are handled the same way.',
        outcome: 'Follow-up due', nextStep: 'Call Priya to see how much help suits the practice', nextHolder: 'Peter', nextDate: 'Wed 25 Nov 2026'
      },
      email: {
        to: 'priya@kellawaypoint.example',
        from: 'Peter, Referral Health',
        subject: 'Summary of our conversation, with your estimate',
        // Opening is built from the call date: "Thank you for your time on {call date}. Here is what we covered, in writing."
        callDate: 'Friday 20 November',
        confirmedOn: 'Friday 20 November',
        nextLine: 'Peter will call you on Wednesday 25 November to see how much help suits you.',
        reportLink: 'referralhealth.example/report/sample',
        closing: 'If anything here is not as you remember it, reply to this email and I will correct it.',
        signoff: 'Peter\nReferral Health\npeter@referralhealth.example'
      }
    }
  }
};
