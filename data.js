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
    banner: 'Prototype. Sample data only. Kellaway Point Eye Specialists is not a real practice.',
    sidePractice: 'Practice side',
    sidePeter: 'Referral Health side',
    switchHint: 'The practice never sees the Referral Health side.',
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
    noEmail: 'In this prototype, no email is sent. This is what it would say.',
    notInPrototype: 'Not part of this prototype.',
    waitingForRequest: 'Request a call on the practice side to see it arrive here.',
    statesMenu: 'States (for testing)',
    statesHelp: 'For the facilitator. Jumps straight to a drawn screen or state.'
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
    columns: ['Column A', 'Column B', 'Column C', 'Column D', 'Column E'],
    pairs: [['Tarrow Street Optometry', 'Tarrow St Optometry'], ['Saltmarsh Optometrists', 'Saltmarsh Optometry']]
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
    // Needs action, most urgent first. due.kind: over | due | text
    needsAction: [
      { id: 'corella', what: 'Call request, first contact', practice: 'Corella Ridge Eye Surgeons', holder: 'Maria', dueAt: 'Tue 17 Nov, 3:05 pm', sort: 0 },
      { id: 'pelican', what: 'Next contact attempt', practice: 'Pelican Street Eye Doctors', holder: 'Maria', dueAt: 'Wed 18 Nov, 11:00 am', sort: 10 },
      { id: 'tidewater', what: 'Call request, first contact', practice: 'Tidewater Ophthalmology', holder: null, dueAt: 'Wed 18 Nov, 2:30 pm', sort: 20 },
      { id: 'hand', what: 'Hand check', practice: '', holder: null, dueAt: 'Wed 18 Nov, 4:15 pm', sort: 30, opens: 'hand-check' },
      { id: 'stonebridge', what: 'Summary not sent', practice: 'Stonebridge Eye Centre', holder: 'Peter', due: { kind: 'due', text: 'Conversation held Tue 17 Nov' }, sort: 40 },
      { id: 'banksia', what: 'Follow-up due', practice: 'Banksia Grove Eye Clinic', holder: 'Peter', due: { kind: 'due', text: 'Due today' }, sort: 50, mark: 'Changed' },
      { id: 'mulga', what: 'Conversation booked', practice: 'Mulga Park Ophthalmic', holder: 'Maria', due: { kind: 'due', text: 'Thu 19 Nov, 10:00 am' }, sort: 70 },
      { id: 'later', what: 'Contact later', practice: '', holder: null, due: { kind: 'due', text: 'Ticked on Mon 16 Nov' }, sort: 90 }
    ],
    practices: [
      { name: 'Corella Ridge Eye Surgeons', status: 'Call requested', holder: 'Maria', last: 'Claimed · Mon 16 Nov', next: 'First contact · overdue' },
      { name: 'Pelican Street Eye Doctors', status: 'Contact attempted', holder: 'Maria', last: 'Message left · Tue 17 Nov', next: 'Next attempt · today, 11:00 am' },
      { name: 'Tidewater Ophthalmology', status: 'Call requested', holder: null, last: 'Request received · Tue 17 Nov', next: 'First contact · today, 2:30 pm' },
      { name: 'Mulga Park Ophthalmic', status: 'Conversation booked', holder: 'Maria', last: 'Booked · Mon 16 Nov', next: 'Conversation · Thu 19 Nov, 10:00 am' },
      { name: 'Stonebridge Eye Centre', status: 'Conversation held', flag: 'Summary not sent', holder: 'Peter', last: 'Record completed · Tue 17 Nov', next: 'Send summary · today' },
      { name: 'Banksia Grove Eye Clinic', status: 'Follow-up due 18 Nov', holder: 'Peter', last: 'Summary sent · Wed 11 Nov', next: 'Follow-up call · today' },
      { name: 'Lyrebird Eye Associates', status: 'Signed up', holder: 'Maria', last: 'Signed up · Fri 6 Nov', next: '', closed: true },
      { name: 'Fenwick Road Eye Specialists', status: 'Not now', holder: 'Peter', last: 'Not now · Mon 9 Nov', next: '', closed: true }
    ],
    // Hand check item: the data file gives only these facts. Unknown values stay as stand-ins (see report).
    handCheck: {
      due: 'Report due to the practice by 4:15 pm, today',
      masked: 'p•••••@k•••••.example',
      files: [
        { name: '[File name]', month: 'August', rows: '[N]' },
        { name: '[File name]', month: 'September', rows: '[N]' },
        { name: '[File name]', month: null, problem: 'Month not clear', rows: '[N]' }
      ]
    },
    contactLater: { contact: '0400 000 000', ticked: 'Mon 16 Nov' },

    kellaway: {
      due: '9:12 am, Thu 19 Nov',
      received: 'Wed 18 Nov, 9:12 am',
      // Scripted clock for actions taken during the test, in the order the sample history gives.
      times: {
        claim: 'Wed 18 Nov, 9:20 am',
        attempt1: 'Wed 18 Nov, 9:45 am',
        attempt2: 'Thu 19 Nov, 9:50 am',
        attempt3: 'Thu 19 Nov, 11:30 am',
        nextAttemptDue: 'Thu 19 Nov, 9:45 am',
        book: 'Thu 19 Nov, 9:55 am',
        area: 'Thu 19 Nov, 10:05 am',
        recordDone: 'Fri 20 Nov, 3:20 pm',
        summarySent: 'Fri 20 Nov, 4:10 pm',
        changed: 'Mon 23 Nov, 8:15 am'
      },
      booking: { date: 'Fri 20 Nov', time: '2:30 pm', channel: 'Phone', attends: 'Priya, Dr Tomas' },
      changed: { field: 'Best time', old: 'Weekdays after 2 pm', now: 'Mornings before 10 am' },
      record: {
        date: 'Fri 20 Nov 2026', channel: 'Phone', fromPractice: 'Priya, Dr Tomas', fromRH: 'Peter',
        corrections: [
          { clinic: 'Marlow Vale Medical', person: 'Dr Colin Abara', type: 'Retired', note: 'Retired in September. Practice confirmed.', removesClinic: true, emailLine: 'Dr Colin Abara has retired.' },
          { clinic: 'Bellbird Optical', person: 'Ruby Sato', type: 'On leave', note: 'Back in the new year.', removesClinic: false, emailLine: 'Ruby Sato is on leave.' }
        ],
        countReason: 'Marlow Vale Medical removed (2). Dr Abara has retired.',
        value: 1000, valueNote: 'illustrative only',
        givenBy: 'Dr Tomas',
        basis: 'Per month',
        worked: '$1,000 × 32 referrals. August against October.',
        said: 'Yes',
        shortlistAdded: ['Ferncliff Family Practice'],
        shortlistConfirmed: 'Confirmed with the practice',
        plans: 'RECOVER', planNotes: 'Wants to see what RECOVER covers before deciding.',
        questions: 'Asked how often a consultant would visit. Asked whether GPs and optometrists are handled the same way.',
        outcome: 'Follow-up due', outcomeDate: 'Wed 25 Nov 2026',
        nextStep: 'Call Priya for a decision on RECOVER', nextHolder: 'Peter', nextDate: 'Wed 25 Nov 2026'
      },
      email: {
        to: 'priya@kellawaypoint.example',
        from: 'Peter, Referral Health (peter@referralhealth.example)',
        subject: 'Summary of our conversation, with your estimate',
        greeting: 'Hi Priya,',
        opening: 'Thank you for your time on Friday 20 November, and please thank Dr Tomas as well. Here is what we covered, in writing.',
        confirmedOn: 'Friday 20 November',
        nextLine: 'A call with you for a decision on RECOVER. Peter will do this by Wednesday 25 November.',
        reportLink: 'referralhealth.example/report/sample',
        closing: 'If anything here is not as you remember it, reply to this email and I will correct it.',
        signoff: 'Peter\nReferral Health\npeter@referralhealth.example'
      },
      pickedUpLater: {
        signedIn: 'Maria',
        status: 'Follow-up due 25 Nov',
        strip: {
          last: 'Summary sent · Peter · Fri 20 Nov',
          next: 'Call Priya for a decision on RECOVER · Peter · Wed 25 Nov',
          conversation: 'Fri 20 Nov', value: '$1,000', count: '32', estimate: '$32,000 per month', said: 'Yes', summary: 'Sent Fri 20 Nov'
        },
        history: [
          ['Wed 18 Nov, 9:12 am', 'Practice', 'Call requested'],
          ['Wed 18 Nov, 9:20 am', 'Peter', 'Claimed'],
          ['Wed 18 Nov, 9:45 am', 'Peter', 'Contact attempt: message left (phone)'],
          ['Thu 19 Nov, 9:50 am', 'Peter', 'Contact attempt: reached (phone)'],
          ['Thu 19 Nov, 9:55 am', 'Peter', 'Conversation booked: Fri 20 Nov, 2:30 pm'],
          ['Thu 19 Nov, 10:05 am', 'Peter', 'Area set: No clash'],
          ['Fri 20 Nov, 3:20 pm', 'Peter', 'Record completed'],
          ['Fri 20 Nov, 4:10 pm', 'Peter', 'Summary sent to priya@kellawaypoint.example'],
          ['Mon 23 Nov, 8:15 am', 'Practice', 'Changed: best time']
        ]
      }
    }
  }
};
