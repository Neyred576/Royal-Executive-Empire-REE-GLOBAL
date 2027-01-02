/**
 * REEL Admin Office — Commercial Lease Contract Workspace
 * Integrates the REEL Properties Commercial Lease Contract form, editable clauses,
 * A4 jsPDF generator, .json draft import/export, and Firebase Firestore cloud backups.
 */
(function () {
  'use strict';

  const REEL = 'Royalty Executive Empire Limited';
  const REEL_EMAIL = 'admin@royaltyexecutiveempire.com';
  const DRAFT_KEY = 'reel-lease-admin-draft-v1';
  const LOCAL_BACKUP_KEY = 'reel_contracts_backup_v1';
  const FILE_KIND = 'reel-lease-v1';

  const TERMS = [
    ['Agreement to lease', 'The Landlord leases the Property in Section 1 to the Tenant for the term in Section 9, and the Tenant accepts it on these terms. Where REEL is agent, REEL signs for the Landlord under written authority, a copy of which is attached, and is not itself the Landlord.'],
    ['Rent', 'The Tenant shall pay the rent in Section 9 on the due dates in Section 10, without set-off except where the law allows it. Rent shall not be demanded or paid further in advance than the law allows. The Landlord shall issue a receipt for every payment, stating the date, the parties, the Property, the amount and the period covered.'],
    ['Taxes and duties', 'Each party shall bear the taxes the law places on it. If the Tenant must withhold tax from the rent, it shall remit the tax and give the Landlord the evidence of payment. VAT is added only where the law charges it. Unless Section 13 says otherwise, the Tenant shall pay any stamp duty on this Contract.'],
    ['Security deposit', 'The security deposit is held against unpaid sums and damage beyond fair wear and tear. The Landlord shall return the balance within 30 days after the Tenant hands back the Property, with a written list of any deductions. The Tenant shall not treat the deposit as rent.'],
    ['Service charge and utilities', 'The Tenant shall pay the service charge in Section 9 and the utilities it uses. The Landlord shall give a separate receipt for the service charge and the security deposit, and a written account of how the service charge was spent at least every six months.'],
    ['Use of the Property', 'The Tenant shall use the Property only for the permitted use, hold every licence its business needs, obey the law and the building rules, and not cause a nuisance or do anything that could invalidate the building insurance.'],
    ['Repairs', 'The Tenant shall keep the inside of the Property, its fixtures and its shopfront clean and in good repair, fair wear and tear excepted, and promptly report structural damage. The Landlord shall keep the structure, roof, exterior and common parts in good repair.'],
    ['Alterations and signs', 'The Tenant shall not alter the Property or fix signs without the Landlord’s written consent, which shall not be unreasonably withheld, and shall obtain any government permit required. At the end of the lease the Tenant shall remove its fittings and make good any damage, unless the parties agree otherwise in writing.'],
    ['Insurance', 'The Landlord shall insure the building. The Tenant shall insure its own stock, equipment and liability to the public.'],
    ['Transfer and subletting', 'The Tenant shall not assign, sublet or share possession of the Property without the Landlord’s prior written consent.'],
    ['Access', 'The Landlord or REEL may enter to inspect or repair at a reasonable time after at least 48 hours’ written notice, or without notice in an emergency.'],
    ['Quiet enjoyment', 'While the Tenant keeps to this Contract, the Landlord shall not interrupt its possession, cut off its services or seize its goods. The Landlord confirms that it has the right to grant this lease.'],
    ['Rent review and renewal', 'Rent does not change during the term unless Section 13 says so. If Section 9 allows renewal, the Tenant shall ask for it in writing within the notice period stated there, and the parties shall agree the new rent in writing before expiry.'],
    ['Breach', 'If a party breaches this Contract, the other may give written notice asking it to put the breach right within the remedy period in Section 9 (14 days if left blank). If the breach is serious and is not put right, the other may end this Contract by further written notice, subject to any notice the law requires. A late payment charge applies only if a rate is stated in Section 9.'],
    ['Early termination', 'A party may end this Contract early without a breach only if Section 9 allows it and the stated notice is given. Rent paid for the period after the Tenant hands back the Property shall then be refunded, less sums properly due.'],
    ['Handing back the Property', 'When the lease ends the Tenant shall return the Property vacant, clean and in the condition this Contract requires, with all keys. The Landlord shall recover possession only by agreement or by lawful process, after serving the notices the law requires.'],
    ['Damage or acquisition', 'If the Property becomes unusable through fire, flood, government acquisition or another event outside the parties’ control, and not through the Tenant’s fault, rent stops for the affected period. If it stays unusable for 90 days, either party may end this Contract and rent paid for the unused period shall be refunded.'],
    ['Guarantor', 'A guarantor named in Section 4 who signs in Section 15 guarantees payment of the rent and other sums the Tenant owes under this Contract, up to the end of the term in Section 9.'],
    ['Leases over three years', 'If the term is more than three years, the parties shall also sign a deed of lease on these terms, and shall obtain any consent and complete any registration the law requires. Unless Section 13 says otherwise, the Tenant shall bear those costs.'],
    ['Notices', 'Notices shall be in writing and delivered by hand or courier to the addresses in Sections 2 and 8, with a copy by email. Court processes and statutory notices shall be served as the law requires.'],
    ['Law and disputes', 'This Contract is governed by the laws of the Federal Republic of Nigeria and of the State where the Property is located. The parties shall first try to settle a dispute by negotiation, then by mediation, for up to 30 days. After that, either may go to the competent court in that State. This does not prevent urgent court action.'],
    ['Whole agreement', 'This Contract, its attachments and any special conditions are the whole agreement. It replaces earlier offers and booking forms and may be changed only in writing signed by both parties. If a term conflicts with a law that cannot be excluded, that law applies and the other terms continue.']
  ];

  const S1 = [
    { f: [['no', 'Contract no.'], ['date', 'Contract date', { t: 'date' }]] },
    { h: '1. Property', f: [['p_name', 'Property name and address', { w: 1 }], ['p_unit', 'Office / retail unit no.'], ['p_floor', 'Floor'], ['p_sqm', 'Area (sq m)', { t: 'num' }], ['p_sqft', 'Area (sq ft)', { t: 'num', auto: 1 }]] },
    { h: '2. Tenant company', f: [['t_name', 'Company (trade) name', { w: 1 }], ['t_addr', 'Registered address', { w: 1 }], ['t_biz', 'Description of business', { w: 1 }], ['t_rc', 'CAC registration no. (RC / BN)'], ['t_reg', 'Date of registration', { t: 'date' }], ['t_tin', 'Tax Identification No. (TIN)'], ['t_start', 'Commencement of business', { t: 'date' }], ['t_tel', 'Telephone'], ['t_mail', 'Email']] },
    { h: '3. Authorised signatory / primary contact', f: [['s_name', 'Name'], ['s_pos', 'Position'], ['s_nin', 'National Identification No. (NIN)'], ['s_pass', 'Passport no. (if not Nigerian)'], ['s_tel', 'Mobile'], ['s_mail', 'Email']] },
    { h: '4. Guarantor (if any)', f: [['g_name', 'Name'], ['g_tel', 'Mobile'], ['g_addr', 'Address'], ['g_id', 'NIN / RC no.']] },
    { h: '5. Present office and emergency contact', f: [['o_bld', 'Present building name'], ['o_loc', 'Location'], ['e_name', 'Emergency contact name'], ['e_tel', 'Mobile']] },
    { h: '6. Tenant’s payment details', f: [['b_bank', 'Bank'], ['b_branch', 'Branch'], ['b_acc', 'Account name'], ['b_no', 'Account number'], ['b_by', 'Payments made by', { t: 'opt', o: ['Tenant company', 'Other party'] }], ['b_other', 'Other party’s name and relationship']] },
    { h: '7. Trade references', f: [['r1', 'Company name (1)'], ['r1t', 'Telephone'], ['r2', 'Company name (2)'], ['r2t', 'Telephone'], ['r3', 'Company name (3)'], ['r3t', 'Telephone']] }
  ];

  const S2 = [
    { h: '8. Landlord', f: [['l_cap', 'REEL’s capacity', { w: 1, t: 'opt', o: ['REEL is the Landlord', 'REEL is agent for the Landlord named below'] }], ['l_name', 'Landlord’s name', { w: 1, auto: 1 }], ['l_addr', 'Landlord’s address', { w: 1, auto: 1 }], ['l_rc', 'RC no. / NIN', { auto: 1 }], ['l_tin', 'TIN'], ['l_tel', 'Telephone', { auto: 1 }], ['l_mail', 'Email', { auto: 1 }], ['l_title', 'Landlord’s title to the Property', { t: 'opt', o: ['Certificate of Occupancy', 'Deed of Assignment', 'Head lease', 'Other'] }], ['l_other', 'Title details']] },
    { h: '9. Lease terms', f: [['rent', 'Annual rent (₦)', { t: 'money' }], ['rate', 'Rate (₦ per sq m)', { t: 'money', auto: 1 }], ['words', 'Annual rent in words', { w: 1, auto: 1 }], ['use', 'Permitted use', { w: 1 }], ['start', 'Term commencement', { t: 'date' }], ['months', 'Length of term (months)', { t: 'num' }], ['rstart', 'Rent commencement', { t: 'date', auto: 1 }], ['end', 'Lease expiry', { t: 'date', auto: 1 }], ['n', 'No. of instalments', { t: 'num' }], ['dep', 'Security deposit (₦)', { t: 'money' }], ['svc', 'Service charge (₦ per year)', { t: 'money' }], ['fit', 'Fit-out period (days)', { t: 'num' }], ['fee', 'Agency fee (₦)', { t: 'money' }], ['feeby', 'Agency fee paid by', { t: 'opt', o: ['Landlord', 'Tenant'] }], ['ren', 'Renewal', { t: 'opt', o: ['Yes', 'No'] }], ['renfor', 'Further term and notice (months)'], ['brk', 'Early termination', { t: 'opt', o: ['Not allowed', 'By the Tenant', 'By the Landlord', 'By either'] }], ['brkn', 'Early termination notice (months)', { t: 'num' }], ['cure', 'Remedy period for a breach (days)', { t: 'num', ph: '14 if left blank' }], ['late', 'Late payment charge (% per month)', { t: 'num' }]] }
  ];

  // Q5: Admin enters Section 11 bank account details directly (no forced presets)
  const S3 = [{ h: '11. Account for payments to the Landlord / REEL', f: [['a_name', 'Account name'], ['a_bank', 'Bank'], ['a_no', 'Account number'], ['a_mail', 'Receipts sent to (email)']] }];

  const sig = (k, x) => [[k + 'n', 'Name', { auto: x }], [k + 'p', 'Position', { auto: x }], [k + 'c', 'For and on behalf of', { w: 1, auto: 1 }], ['', 'Signature', { t: 'sign' }], ['', 'Company stamp / seal', { t: 'sign' }], [k + 'd', 'Date', { t: 'date' }], [k + 'wn', 'Witness name'], [k + 'wa', 'Witness address'], ['', 'Witness signature', { t: 'sign' }]];
  const SG = [
    { h: 'Signed by the Tenant', f: sig('xt', 1) },
    { h: 'Signed by the Landlord, or by REEL as the Landlord’s agent', f: sig('xl', 0) },
    { h: 'Signed by the Guarantor (if any)', f: [['xgn', 'Name', { auto: 1 }], ['', 'Signature', { t: 'sign' }], ['xgd', 'Date', { t: 'date' }], ['xgw', 'Witness name'], ['xga', 'Witness address'], ['', 'Witness signature', { t: 'sign' }]] },
    { h: 'For REEL use only', f: [['u1', 'Property consultant'], ['u2', 'Documents checked by'], ['u3', 'Invoice no. / amount'], ['u4', 'Security deposit received on', { t: 'date' }], ['u5', 'Stamp duty paid on', { t: 'date' }], ['u6', 'Keys handed over on', { t: 'date' }], ['u7', 'Verified and approved by'], ['u8', 'Approval date', { t: 'date' }]] }
  ];

  const PAYNOTE = 'A payment counts under this Contract only when it reaches the account in Section 11. Any change to that account must be confirmed in writing, and by a call to a REEL telephone number shown in the footer of this Contract, before money is sent.';
  const DECL = [
    'REEL, for itself or on behalf of the Landlord, may carry out credit and reference checks on the Tenant and any guarantor before signing this Contract. The Tenant agrees that REEL may use the personal data in this form for those checks and to manage the lease, in line with the Nigeria Data Protection Act 2023.',
    'I/We certify that the information given in this Contract is true and correct to the best of my/our knowledge. I/We confirm that payments will be made from a Nigerian bank account, unless REEL agrees otherwise in writing, and that no payment will come from a person or country subject to sanctions. The Landlord is not bound until this Contract is signed for the Landlord in Section 15.'
  ];
  const ATT = ['CAC certificate and status report', 'Signatory’s NIN slip or passport', 'Tax identification evidence', 'Board resolution or authority to sign', 'Landlord’s authority to REEL', 'Property plan / inventory', 'Guarantor’s identification'];

  const ALL = [...S1, ...S2, ...S3, ...SG].flatMap(s => s.f).filter(f => f[0]);
  const DEF = Object.fromEntries(ALL.map(f => [f[0], f[2] || {}]));
  const RL = ['Instalment', 'Period covered', 'Due date', 'Amount (₦)', 'Method / reference'];

  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const num = (s) => { const n = parseFloat(String(s ?? '').replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; };
  const money = (n) => n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const p2 = (x) => String(x).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const day = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const showDate = (s) => { const d = day(s); return d ? p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() : ''; };
  const addM = (d, m, less = 0) => {
    const l = new Date(d.getFullYear(), d.getMonth() + m + 1, 0).getDate();
    const r = new Date(d.getFullYear(), d.getMonth() + m, Math.min(d.getDate(), l));
    r.setDate(r.getDate() - less);
    return r;
  };
  const blankRow = () => ({ per: '', due: '', amt: '', ref: '' });

  const ONES = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ');
  const TENS = '  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
  const h3 = (n) => {
    const a = [];
    if (n > 99) { a.push(ONES[n / 100 | 0] + ' Hundred'); n %= 100; if (n) a.push('and'); }
    if (n > 19) { a.push(TENS[n / 10 | 0] + (n % 10 ? '-' + ONES[n % 10] : '')); }
    else if (n) a.push(ONES[n]);
    return a.join(' ');
  };
  const words = (v) => {
    const k = Math.round(v * 100), n = Math.floor(k / 100), c = k % 100, out = [];
    if (!n && !c) return '';
    if (n >= 1e15) return '';
    let r = n;
    for (const [s, x] of [[1e12, 'Trillion'], [1e9, 'Billion'], [1e6, 'Million'], [1e3, 'Thousand']]) {
      const q = Math.floor(r / s);
      if (q) out.push(h3(q) + ' ' + x);
      r %= s;
    }
    if (r) out.push((n > 999 && r < 100 ? 'and ' : '') + h3(r));
    return (n ? out.join(' ') + ' Naira' : '') + (c ? (n ? ', ' : '') + h3(c) + ' Kobo' : '') + ' Only';
  };

  let S;
  let editingClauses = false;
  let currentDocId = null;
  let currentStatus = 'Draft';
  let cloudContracts = [];

  function generateNextNo() {
    const t = iso(new Date()).replace(/-/g, '');
    const prefix = 'REEL-L-' + t + '-';
    let maxSeq = 0;
    cloudContracts.forEach(c => {
      const no = String(c.contractNo || '');
      if (no.startsWith(prefix)) {
        const tail = parseInt(no.slice(prefix.length), 10);
        if (!isNaN(tail) && tail > maxSeq) maxSeq = tail;
      }
    });
    return prefix + String(maxSeq + 1).padStart(3, '0');
  }

  const fresh = () => {
    const t = iso(new Date());
    return {
      v: { no: generateNextNo(), date: t },
      man: {},
      rows: [1, 2, 3, 4].map(blankRow),
      book: blankRow(),
      depo: blankRow(),
      terms: {},
      att: [],
      spec: ''
    };
  };

  const clean = (d) => {
    const b = fresh();
    const str = (o) => Object.fromEntries(Object.entries(o || {}).filter(e => typeof e[1] === 'string'));
    const row = (r) => ({ ...blankRow(), ...str(r) });
    return {
      v: str(d?.v),
      man: d?.man && typeof d.man === 'object' ? d.man : {},
      rows: Array.isArray(d?.rows) && d.rows.length ? d.rows.slice(0, 24).map(row) : b.rows,
      book: row(d?.book),
      depo: row(d?.depo),
      terms: str(d?.terms),
      att: Array.isArray(d?.att) ? d.att.filter(Number.isInteger) : [],
      spec: typeof d?.spec === 'string' ? d.spec : ''
    };
  };

  const say = (t) => {
    const el = $('cs-msg');
    if (el) el.textContent = t || '';
  };

  const updateStatusUI = () => {
    const sel = $('cs-status-select');
    const pill = $('cs-status-pill');
    const syncLbl = $('cs-sync-label');
    if (sel) sel.value = currentStatus;
    if (pill) {
      pill.textContent = currentStatus;
      pill.className = 'contract-status-badge status-' + currentStatus.toLowerCase().replace(/\s+/g, '-');
    }
    if (syncLbl) {
      syncLbl.textContent = currentDocId ? 'Backed up in Admin Cloud' : 'Unsaved working draft';
    }
  };

  const field = (f) => {
    const [id, l, o = {}] = f;
    const w = o.w ? ' cs-w' : '';
    if (o.t === 'sign') return `<span class="l">${l}</span><span class="cs-sign">Sign on the printed copy</span>`;
    const a = `id="${id}" data-k="${id}"`;
    const lab = `<label for="${id}">${l}</label>`;
    if (o.t === 'opt') {
      return lab + `<select ${a}${w ? ' class="cs-w"' : ''}><option value="">Choose…</option>${o.o.map(x => `<option>${x}</option>`).join('')}</select>`;
    }
    if (o.w) return lab + `<textarea ${a} class="cs-w one" rows="1"></textarea>`;
    return lab + `<input ${a} autocomplete="off" ${o.t === 'date' ? 'type="date"' : o.t ? 'inputmode="decimal"' : ''} placeholder="${o.ph || ''}">`;
  };

  const block = (s, H = 'h2') => (s.h ? `<${H}>${s.h}</${H}>` : '') + `<div class="cs-grid">${s.f.map(field).join('')}</div>`;

  const drawRows = () => {
    const tr = (r, k, name, del, fix) =>
      `<tr>` +
      `<td class="r" data-l="${RL[0]}">${name}</td>` +
      `<td data-l="${RL[1]}" ${fix ? 'class="r"' : ''}>${fix || `<input data-r="${k}.per" id="r-${k}-per" aria-label="${name} period covered" value="${esc(r.per)}">`}</td>` +
      `<td data-l="${RL[2]}"><input type="date" data-r="${k}.due" id="r-${k}-due" aria-label="${name} due date" value="${esc(r.due)}"></td>` +
      `<td data-l="${RL[3]}"><input inputmode="decimal" data-r="${k}.amt" id="r-${k}-amt" aria-label="${name} amount" value="${esc(r.amt)}"></td>` +
      `<td data-l="${RL[4]}"><input data-r="${k}.ref" id="r-${k}-ref" aria-label="${name} method or reference" value="${esc(r.ref)}"></td>` +
      `<td class="b">${del ? `<button type="button" class="cs-del-row" data-del="${k}" aria-label="Remove instalment ${name}">&times;</button>` : ''}</td>` +
      `</tr>`;
    $('cs-sch').innerHTML =
      `<table><thead><tr>${RL.map((x, i) => `<th style="width:${[15, 28, 18, 16, 17][i]}%">${x}</th>`).join('')}<th style="width:46px"></th></tr></thead>` +
      `<tbody>${S.rows.map((r, i) => tr(r, i, i + 1, S.rows.length > 1)).join('')}${tr(S.depo, 'depo', 'Security deposit', 0, 'Refundable')}${tr(S.book, 'book', 'Booking payment already made', 0, 'Credited to the first instalment')}</tbody></table>`;
  };

  const drawTerms = () => {
    $('cs-edit-terms').textContent = editingClauses ? 'Finish editing the clauses' : 'Edit the clauses';
    $('cs-terms').innerHTML = TERMS.map(([h, t], i) => {
      const am = i in S.terms;
      const x = am ? S.terms[i] : t;
      return editingClauses
        ? `<label for="c${i}">12.${i + 1} ${h}${am ? ' <span class="cs-am">Amended</span>' : ''}</label><textarea id="c${i}" data-c="${i}" rows="${Math.ceil(x.length / 95) + 1}">${esc(x)}</textarea>${am ? `<button type="button" class="cs-re" data-re="${i}" style="margin-top:6px">Restore the standard wording</button>` : ''}`
        : `<p><b>12.${i + 1}</b><b>${h}.</b>${am ? ' <span class="cs-am">Amended.</span>' : ''} ${esc(x)}</p>`;
    }).join('');
  };

  const drawForm = () => {
    $('cs-form').innerHTML =
      S1.map(s => block(s)).join('') +
      S2.map(s => block(s)).join('') +
      `<p class="cs-note" id="n-term"></p><p class="cs-note" id="n-fee"></p>` +
      `<h2>10. Payment schedule</h2><div id="cs-sch"></div>` +
      `<div class="cs-tools"><button type="button" id="cs-split">Split the rent into instalments</button><button type="button" id="cs-addrow">Add an instalment</button></div>` +
      `<p class="cs-note" id="n-sum"></p>` +
      S3.map(s => block(s)).join('') +
      `<p class="cs-hint">${PAYNOTE}</p>` +
      `<h2>12. Terms of the lease</h2><div class="cs-tools"><button type="button" id="cs-edit-terms"></button></div><div class="cs-terms" id="cs-terms"></div>` +
      `<h2>13. Special conditions (these override Section 12 if they conflict)</h2><textarea id="cs-spec" rows="6" aria-label="Special conditions" style="border:1px solid var(--line)" placeholder="Anything agreed that is not in Section 12"></textarea>` +
      `<h2>14. Tenant’s declaration</h2><div class="cs-decl">${DECL.map(p => `<p>${p}</p>`).join('')}</div>` +
      `<div class="cs-att">${ATT.map((a, i) => `<label><input type="checkbox" id="att${i}" data-a="${i}">${a}</label>`).join('')}</div>` +
      `<h2>15. Signatures</h2>` +
      SG.map(s => block(s, 'h3')).join('');
    drawTerms();
    drawRows();
  };

  const calc = () => {
    const v = S.v;
    const sq = num(v.p_sqm), r = num(v.rent), st = day(v.start), m = Math.round(num(v.months)), own = v.l_cap === DEF.l_cap.o[0];
    const set = (k, x) => { if (!S.man[k]) v[k] = x; };
    set('p_sqft', sq ? (sq * 10.7639).toFixed(2) : '');
    set('rate', r && sq ? money(Math.round((r / sq) * 100) / 100) : '');
    set('words', words(r));
    set('rstart', v.start || '');
    set('end', st && m ? iso(addM(st, m, 1)) : '');
    set('l_name', own ? REEL : '');
    set('l_addr', own ? 'Plaza 30, Alatishe, along Lekki–Epe Expressway, Ibeju-Lekki, Lagos' : '');
    set('l_rc', own ? 'RC 8998184' : '');
    set('l_tel', own ? '+234 806 702 9444' : '');
    set('l_mail', own ? REEL_EMAIL : '');
    set('xtn', v.s_name || '');
    set('xtp', v.s_pos || '');
    set('xtc', v.t_name || '');
    set('xgn', v.g_name || '');
    set('xlc', own ? REEL : v.l_cap ? (v.l_name ? REEL + ', as agent for ' + v.l_name : REEL + ', as agent') : '');

    const e = day(v.end);
    const longLease = st && e && e >= addM(st, 36);
    $('n-term').textContent = st && e && e < st
      ? 'The lease expiry is before the term commencement. Check the dates.'
      : longLease
        ? 'This term is longer than three years. Clause 12.19 also requires a deed of lease, with any consent and registration the law needs.'
        : '';
    $('n-fee').textContent = r && num(v.fee) > r * 0.05 + 0.005
      ? 'The agency fee is more than 5% of the annual rent. The Lagos tenancy bill passed in December 2026 caps agency fees at 5%, so check whether it is in force.'
      : '';
    const t = S.rows.reduce((a, x) => a + num(x.amt), 0);
    const d = Math.round((t - r) * 100) / 100;
    $('n-sum').textContent = t
      ? `Instalments total ₦${money(t)}.` + (r && d ? ` That is ₦${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than one year’s rent.` : r ? ' This matches one year’s rent.' : '')
      : '';

    for (const f of ALL) {
      const x = $(f[0]);
      if (x && x !== document.activeElement && x.value !== (v[f[0]] || '')) x.value = v[f[0]] || '';
    }
  };

  // Q4: Store full contract data in local draft + cloud backups (do not omit private fields in Admin backup)
  const keepLocalDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        docId: currentDocId,
        status: currentStatus,
        state: { kind: FILE_KIND, ...S }
      }));
    } catch (_) {}
  };

  const fill = () => {
    drawForm();
    $('cs-spec').value = S.spec || '';
    S.att.forEach(i => { if ($('att' + i)) $('att' + i).checked = true; });
    calc();
    updateStatusUI();
  };

  const sure = (b, t, go) => {
    if (b.dataset.s) {
      clearTimeout(+b.dataset.s);
      b.textContent = b.dataset.o;
      delete b.dataset.s;
      go();
    } else {
      b.dataset.o = b.textContent;
      b.textContent = t;
      b.dataset.s = setTimeout(() => {
        b.textContent = b.dataset.o;
        delete b.dataset.s;
      }, 5000);
    }
  };

  const contractFileName = (ext, stateInput) => {
    const stObj = stateInput || S;
    return 'REEL Lease ' + ([stObj.v.no, stObj.v.t_name].filter(Boolean).join(' ').replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 80) || 'contract') + ext;
  };

  const downloadBlob = (filename, blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  };

  // Exact A4 PDF Generator from REEL_Lease_Contract_Online.html
  const makePDF = (stateInput) => {
    const stObj = stateInput ? clean(stateInput) : S;
    const FONT = window.REEL_LEASE_FONT;
    if (!window.jspdf || !FONT) throw new Error('PDF library or embedded fonts did not load.');
    const D = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const L = 15, W = 180, B = 276, v = stObj.v;
    for (const k in FONT) {
      D.addFileToVFS(k + '.ttf', FONT[k]);
      D.addFont(k + '.ttf', 'R', k);
    }
    D.setFont('R', 'normal');
    D.setProperties({ title: 'Commercial Lease Contract ' + (v.no || ''), author: REEL });

    const GOLD = [212, 175, 55], LAB = [247, 241, 223], LN = [168, 153, 104], DG = [122, 92, 18], TOP = 36;
    let y = TOP;
    const need = (h) => { if (y + h > B) { D.addPage(); y = TOP; } };
    const page = () => { D.addPage(); y = TOP; };
    const optLay = (o, w, s = 8.5) => {
      D.setFont('R', 'normal');
      D.setFontSize(s);
      let x = 0, l = 0;
      return o.map(t => {
        const tw = D.getTextWidth(t) + 5;
        if (x && x + tw > w) { x = 0; l++; }
        const r = [t, x, l];
        x += tw + 4;
        return r;
      });
    };
    const optDraw = (lay, on, x, y0, s = 8.5) => {
      D.setFont('R', 'normal');
      D.setFontSize(s);
      D.setTextColor(0);
      D.setDrawColor(40);
      D.setLineWidth(0.2);
      for (const [t, a, l] of lay) {
        const X = x + a, Y = y0 + l * 4.6;
        D.rect(X, Y - 2.5, 2.9, 2.9);
        if (on(t)) {
          D.setLineWidth(0.45);
          D.line(X + 0.5, Y - 2, X + 2.4, Y - 0.1);
          D.line(X + 2.4, Y - 2, X + 0.5, Y - 0.1);
          D.setLineWidth(0.2);
        }
        D.text(t, X + 4.1, Y);
      }
    };
    const bar = (t, dark) => ({ content: t, colSpan: 4, styles: { fillColor: dark ? [58, 53, 39] : 0, textColor: dark ? 255 : GOLD, fontStyle: 'bold', fontSize: 9 } });
    const base = {
      theme: 'grid',
      margin: { left: L, right: L, top: TOP, bottom: 21 },
      tableWidth: W,
      rowPageBreak: 'avoid',
      styles: { font: 'R', fontSize: 8.5, cellPadding: { top: 1.25, bottom: 1.25, left: 1.6, right: 1.2 }, lineColor: LN, lineWidth: 0.18, textColor: 0, valign: 'middle', minCellHeight: 6.2, overflow: 'linebreak' }
    };
    const tight = () => { base.styles.minCellHeight = 5.7; base.styles.cellPadding = { ...base.styles.cellPadding, top: 0.95, bottom: 0.95 }; };
    const loose = () => { base.styles.minCellHeight = 6.2; base.styles.cellPadding = { ...base.styles.cellPadding, top: 1.25, bottom: 1.25 }; };
    const val = (id, o) => { const x = v[id] || ''; return o.t === 'date' ? showDate(x) : x; };

    const sec = (s, dark, mh) => {
      const body = [];
      if (s.h) body.push([bar(s.h, dark)]);
      let r = [];
      for (const [id, l, o = {}] of s.f) {
        r.push({ content: l, styles: { fillColor: LAB, fontStyle: 'bold' } });
        const cw = o.w ? 137 : 52;
        const c = { content: o.t === 'opt' || o.t === 'sign' ? '' : val(id, o), colSpan: o.w ? 3 : 1, styles: {} };
        if (o.t === 'opt') {
          c.lay = optLay(o.o, cw - 3);
          c.id = id;
          c.styles.minCellHeight = 2.2 + 4.6 * (c.lay.at(-1)[2] + 1);
        }
        if (o.t === 'sign') c.styles.minCellHeight = l.startsWith('Witness') ? 10 : 15;
        else if (mh && !c.styles.minCellHeight) c.styles.minCellHeight = mh;
        r.push(c);
        if (o.w || r.length === 4) { body.push(r); r = []; }
      }
      if (r.length) { r[1].colSpan = 3; body.push(r); }
      D.autoTable({
        ...base,
        startY: y,
        body,
        pageBreak: 'avoid',
        columnStyles: { 0: { cellWidth: 38 }, 1: { cellWidth: 52 }, 2: { cellWidth: 38 }, 3: { cellWidth: 52 } },
        didDrawCell: ({ cell: c }) => {
          const q = c.raw;
          if (q?.lay) optDraw(q.lay, t => v[q.id] === t, c.x + 1.6, c.y + c.height / 2 + 1.1 - 2.3 * q.lay.at(-1)[2]);
        }
      });
      y = D.lastAutoTable.finalY;
    };

    const solo = (t) => { need(14); D.autoTable({ ...base, startY: y, body: [[bar(t)]] }); y = D.lastAutoTable.finalY; };
    const para = (t, s = 9, gap = 2) => {
      D.setFont('R', 'normal');
      D.setFontSize(s);
      D.setTextColor(0);
      const n = D.splitTextToSize(t, W);
      for (const l of n) { need(4); D.text(l, L, y + 3); y += 4; }
      y += gap;
    };

    D.setFont('R', 'bold');
    D.setFontSize(17);
    D.text('Commercial Lease Contract', 105, y + 4, { align: 'center' });
    y += 9;
    S1.forEach((s, i) => { sec(s); if (!i) y += 2.5; });
    page(); tight(); sec(S2[0]); y += 3; sec(S2[1]); y += 3;

    const row = (r, a, fix) => [a, fix || r.per, showDate(r.due), r.amt, r.ref];
    const lab = (t) => ({ content: t, styles: { fillColor: LAB, fontStyle: 'bold' } });
    const total = stObj.rows.reduce((a, r) => a + num(r.amt), 0);

    D.autoTable({
      ...base,
      startY: y,
      pageBreak: stObj.rows.length > 12 ? 'auto' : 'avoid',
      body: [
        [{ ...bar('10. Payment schedule'), colSpan: 5 }],
        RL.map(lab),
        ...stObj.rows.map((r, i) => row(r, String(i + 1))),
        ...(total ? [[{ content: 'Total of the instalments', colSpan: 3, styles: { fontStyle: 'bold' } }, { content: money(total), styles: { fontStyle: 'bold' } }, '']] : []),
        row(stObj.depo, lab('Security deposit'), 'Refundable'),
        row(stObj.book, lab('Booking payment already made'), 'Credited to the first instalment')
      ],
      columnStyles: { 0: { cellWidth: 38 }, 1: { cellWidth: 48 }, 2: { cellWidth: 26 }, 3: { cellWidth: 32 }, 4: { cellWidth: 36 } }
    });
    y = D.lastAutoTable.finalY + 3;

    sec(S3[0]); y += 2; need(9); para(PAYNOTE, 8.5); loose();
    page(); solo('12. Terms of the lease'); y += 2;

    TERMS.forEach(([h, t], i) => {
      const am = i in stObj.terms;
      const hd = h + (am ? ' (amended)' : '') + '. ';
      const body = (am ? stObj.terms[i] : t).trim();
      D.setFontSize(9);
      D.setFont('R', 'bold');
      const hw = D.getTextWidth(hd), X = L + 9.5, w = W - 9.5;
      D.setFont('R', 'normal');
      const lines = [];
      body.split(/\n+/).forEach((p, pi) => {
        let cur = '', off = pi ? 0 : hw;
        for (const k of p.split(/\s+/)) {
          const z = cur ? cur + ' ' + k : k;
          if (D.getTextWidth(z) > w - off && (cur || off)) {
            lines.push([cur, off]);
            cur = k;
            off = 0;
          } else cur = z;
        }
        lines.push([cur, off]);
      });
      if (lines.length * 4 < 200) need(lines.length * 4);
      D.setTextColor(...DG);
      D.setFont('R', 'bold');
      need(4);
      D.text('12.' + (i + 1), L, y + 3);
      D.text(hd, X, y + 3);
      D.setFont('R', 'normal');
      D.setTextColor(0);
      for (const [l, o] of lines) { need(4); D.text(l, X + o, y + 3); y += 4; }
      y += 1.6;
    });

    y += 2;
    const sp = (stObj.spec || '').trim();
    need(sp ? 20 : 52);
    solo('13. Special conditions (these override Section 12 if they conflict)');
    D.autoTable({ ...base, startY: y, body: [[{ content: sp, styles: { minCellHeight: sp ? 14 : 44, valign: 'top' } }]], rowPageBreak: 'auto' });
    y = D.lastAutoTable.finalY + 4;

    need(58);
    solo('14. Tenant’s declaration');
    y += 2;
    DECL.forEach(p => para(p));
    const lay = optLay(ATT, W, 9);
    need(6 + 4.6 * lay.at(-1)[2]);
    optDraw(lay, t => stObj.att.includes(ATT.indexOf(t)), L, y + 3, 9);

    page();
    solo('15. Signatures');
    y += 1.5;
    SG.forEach(s => { sec(s, 1, 6.6); y += 3.5; });

    const N = D.getNumberOfPages();
    const imgSrc = ($('cs-logo') && $('cs-logo').src) || window.REEL_LEASE_LOGO;
    for (let i = 1; i <= N; i++) {
      D.setPage(i);
      if (imgSrc) D.addImage(imgSrc, 'PNG', L, 8, 22, 22, 'logo', 'FAST');
      D.setFont('R', 'bold');
      D.setFontSize(10);
      D.setTextColor(...DG);
      D.text('REEL PROPERTIES', L + W, 18, { align: 'right' });
      D.setFont('R', 'normal');
      D.setFontSize(8);
      D.setTextColor(0);
      D.text(REEL + '  |  RC 8998184', L + W, 22.5, { align: 'right' });
      D.setDrawColor(...GOLD);
      D.setLineWidth(0.4);
      D.line(L, 281, L + W, 281);
      D.setFontSize(7);
      D.text('Plaza 30, Alatishe, along Lekki–Epe Expressway, Ibeju-Lekki, Lagos  |  +234 806 702 9444  |  +234 811 116 6543', L, 285);
      D.text(REEL_EMAIL + '  |  reelholding.com.ng' + (v.no ? '  |  ' + v.no : ''), L, 288.5);
      D.text(`Page ${i} of ${N}`, L + W, 285, { align: 'right' });
      D.text('Initials: Tenant ________  Landlord / REEL ________', L + W, 288.5, { align: 'right' });
    }
    return D;
  };

  // Expose reusable Lease Contract PDF engine for Document Backups (`documents.html`)
  window.REELLeaseEngine = {
    clean,
    makePDFBlob: (raw) => makePDF(raw).output('blob'),
    contractFileName: (raw, ext) => contractFileName(ext || '.pdf', clean(raw)),
    downloadBlob
  };

  if (!$('cs-form')) return;

  // Cloud + Local Backup Management
  function syncLocalBackupsCache(list) {
    try { localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function updateCounters() {
    const total = cloudContracts.length;
    const issued = cloudContracts.filter(c => ['Approved', 'Issued', 'Active'].includes(c.status)).length;
    const drafts = cloudContracts.filter(c => ['Draft', 'Pending Review'].includes(c.status)).length;
    if ($('cs-count-badge')) $('cs-count-badge').textContent = total;
    if ($('sb-count-contracts')) $('sb-count-contracts').textContent = total;
    if ($('cs-stat-total')) $('cs-stat-total').textContent = total;
    if ($('cs-stat-issued')) $('cs-stat-issued').textContent = issued;
    if ($('cs-stat-drafts')) $('cs-stat-drafts').textContent = drafts;
  }

  async function loadCloudContracts() {
    if (!window.db) return;
    try {
      const snap = await window.db.collection('contracts').orderBy('updatedAtMs', 'desc').get();
      cloudContracts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      syncLocalBackupsCache(cloudContracts);
    } catch (err) {
      console.warn('Firestore contracts load fallback:', err);
      try { cloudContracts = JSON.parse(localStorage.getItem(LOCAL_BACKUP_KEY) || '[]'); } catch { cloudContracts = []; }
    }
    updateCounters();
    renderHistoryList();
  }

  async function saveContractToCloud(silent) {
    const no = (S.v.no || '').trim() || generateNextNo();
    S.v.no = no;
    const existingByNo = !currentDocId ? cloudContracts.find(c => c.contractNo === no) : null;
    const targetId = currentDocId || (existingByNo ? existingByNo.id : 'contract_' + Date.now());
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();

    const payload = {
      contractNo: no,
      contractType: 'Commercial Lease Contract',
      division: 'REEL Properties',
      status: currentStatus || 'Draft',
      tenantName: (S.v.t_name || '').trim(),
      propertyName: (S.v.p_name || '').trim(),
      annualRent: (S.v.rent || '').trim(),
      contractDate: (S.v.date || '').trim(),
      updatedAt: nowIso,
      updatedAtMs: nowMs,
      createdAt: existingByNo?.createdAt || nowIso,
      data: { kind: FILE_KIND, ...JSON.parse(JSON.stringify(S)) }
    };

    if (window.db) {
      try {
        await window.db.collection('contracts').doc(targetId).set(payload, { merge: true });
        currentDocId = targetId;
        const idx = cloudContracts.findIndex(c => c.id === targetId);
        const rec = { id: targetId, ...payload };
        if (idx !== -1) cloudContracts[idx] = rec;
        else cloudContracts.unshift(rec);
        syncLocalBackupsCache(cloudContracts);
        updateCounters();
        updateStatusUI();
        keepLocalDraft();
        if (window.refreshSidebarBadges) window.refreshSidebarBadges();
        if (!silent) window.showToast('Backup Saved', `Contract ${no} stored in Admin Cloud (${currentStatus}).`);
        say(`Contract ${no} backed up (${currentStatus}).`);
        return true;
      } catch (err) {
        console.error('Save contract failed:', err);
        if (!silent) window.showToast('Cloud Error', 'Could not save to Firestore. Local draft kept.', 'delete');
        return false;
      }
    }
    return false;
  }

  function loadRecordIntoEditor(rec, isClone) {
    if (!rec || !rec.data) return;
    S = clean(rec.data);
    if (isClone) {
      currentDocId = null;
      currentStatus = 'Draft';
      S.v.no = generateNextNo();
      S.v.date = iso(new Date());
      say(`Cloned from ${rec.contractNo} as a new Draft (${S.v.no}).`);
    } else {
      currentDocId = rec.id;
      currentStatus = rec.status || 'Draft';
      say(`Loaded contract ${rec.contractNo || S.v.no} for editing.`);
    }
    editingClauses = false;
    fill();
    keepLocalDraft();
    $('cs-hist-overlay').classList.remove('open');
  }

  function renderHistoryList() {
    const list = $('cs-hist-list');
    if (!list) return;
    updateCounters();
    const q = ($('cs-hist-search')?.value || '').trim().toLowerCase();
    const sf = $('cs-hist-filter')?.value || 'ALL';

    const filtered = cloudContracts.filter(c => {
      if (sf !== 'ALL' && c.status !== sf) return false;
      if (!q) return true;
      return (c.contractNo || '').toLowerCase().includes(q)
        || (c.tenantName || '').toLowerCase().includes(q)
        || (c.propertyName || '').toLowerCase().includes(q)
        || (c.status || '').toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="hist-empty"><b>No Saved Contracts Yet</b>Save a contract or download a PDF to store an Admin cloud backup here.</div>`;
      return;
    }

    list.innerHTML = filtered.map(c => {
      const isGood = ['Approved', 'Issued', 'Active'].includes(c.status);
      const isBad = ['Rejected', 'Archived'].includes(c.status);
      const badgeCls = isGood ? 'rec' : (isBad ? '' : 'inv');
      const badgeStyle = isBad ? 'background:var(--danger-soft);color:var(--danger);' : '';
      const rentLabel = c.annualRent ? '₦' + c.annualRent : '—';
      const subParts = [c.tenantName || 'No Tenant', c.propertyName || 'No Property'].join(' · ');
      return `
        <div class="hist-item">
          <span class="hist-item-badge ${badgeCls}" style="${badgeStyle}">${esc(c.status || 'Draft')}</span>
          <div class="hist-item-info">
            <div class="hist-item-no">${esc(c.contractNo || '(No Ref)')}</div>
            <div class="hist-item-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(subParts)}</div>
          </div>
          <span class="hist-item-amt">${esc(rentLabel)}</span>
          <div class="hist-item-actions">
            <button type="button" class="hist-btn" data-act="edit" data-id="${esc(c.id)}">Edit</button>
            <button type="button" class="hist-btn" data-act="clone" data-id="${esc(c.id)}">Clone</button>
            <button type="button" class="hist-btn" data-act="pdf" data-id="${esc(c.id)}">PDF</button>
            <button type="button" class="hist-btn" data-act="del" data-id="${esc(c.id)}" style="color:var(--danger);">Del</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Event wiring
  document.addEventListener('input', (e) => {
    const x = e.target;
    if (!x.closest('#contract-sheet')) return;
    const d = x.dataset;
    if (d.k) {
      S.v[d.k] = x.value;
      if (DEF[d.k]?.auto) x.value ? (S.man[d.k] = 1) : delete S.man[d.k];
    } else if (d.r) {
      const [k, f] = d.r.split('.');
      (k === 'depo' ? S.depo : k === 'book' ? S.book : S.rows[k])[f] = x.value;
    } else if (d.c) {
      if (x.value.trim() === TERMS[d.c][1]) delete S.terms[d.c];
      else S.terms[d.c] = x.value;
    } else if (d.a) {
      S.att = ATT.map((_, i) => i).filter(i => $('att' + i)?.checked);
    } else if (x.id === 'cs-spec') {
      S.spec = x.value;
    } else {
      return;
    }
    calc();
    keepLocalDraft();
  });

  document.addEventListener('change', (e) => {
    const x = e.target;
    if (!x.closest('#contract-sheet')) return;
    const d = x.dataset;
    if (d.k && DEF[d.k]?.t === 'money' && x.value && num(x.value)) {
      x.value = S.v[d.k] = money(num(x.value));
      if (d.k === 'dep' && !S.depo.amt) { S.depo.amt = x.value; drawRows(); }
    }
    if (d.r?.endsWith('.amt') && num(x.value)) {
      x.value = money(num(x.value));
      const k = d.r.split('.')[0];
      (k === 'depo' ? S.depo : k === 'book' ? S.book : S.rows[k]).amt = x.value;
    }
    calc();
    keepLocalDraft();
  });

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;

    if (d.del !== undefined) {
      S.rows.splice(+d.del, 1);
      drawRows(); calc(); keepLocalDraft();
    } else if (d.re !== undefined) {
      delete S.terms[d.re];
      drawTerms(); keepLocalDraft();
    } else if (b.id === 'cs-edit-terms') {
      editingClauses = !editingClauses;
      drawTerms();
    } else if (b.id === 'cs-addrow') {
      if (S.rows.length < 24) S.rows.push(blankRow());
      drawRows(); keepLocalDraft();
    } else if (b.id === 'cs-split') {
      const r = num(S.v.rent), n = Math.round(num(S.v.n));
      if (!r || n < 1 || n > 12) return say('Enter the annual rent and between 1 and 12 instalments in Section 9 first.');
      const go = () => {
        const s = day(S.v.rstart), step = 12 / n, c = Math.round(r * 100), each = Math.floor(c / n);
        S.rows = Array.from({ length: n }, (_, i) => {
          const a = s && Number.isInteger(step) ? addM(s, i * step) : null;
          const z = a ? addM(s, (i + 1) * step, 1) : null;
          return { per: a ? showDate(iso(a)) + ' to ' + showDate(iso(z)) : '', due: a ? iso(a) : '', amt: money((i === n - 1 ? c - each * (n - 1) : each) / 100), ref: '' };
        });
        drawRows(); calc(); keepLocalDraft();
        say(s
          ? (Number.isInteger(step) ? 'One year’s rent has been split. Check each date and amount.' : 'The amounts are split. Add the dates yourself, because the year does not divide evenly into ' + n + ' parts.')
          : 'The amounts are split. Add a term commencement date to fill the due dates.');
      };
      S.rows.some(x => x.amt || x.due || x.per) ? sure(b, 'Replace the current instalments?', go) : go();
    } else if (b.id === 'cs-btn-new') {
      sure(b, 'Confirm Clear?', () => {
        currentDocId = null;
        currentStatus = 'Draft';
        S = fresh();
        editingClauses = false;
        fill();
        keepLocalDraft();
        say('Started a fresh Commercial Lease Contract.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } else if (b.id === 'cs-btn-open-file') {
      $('cs-file-input').click();
    } else if (b.id === 'cs-btn-save-file') {
      downloadBlob(contractFileName('.json'), new Blob([JSON.stringify({ kind: FILE_KIND, ...S }, null, 2)], { type: 'application/json' }));
      say('Draft .json file downloaded (complete backup copy).');
    } else if (b.id === 'cs-btn-save-cloud') {
      await saveContractToCloud(false);
    } else if (b.id === 'cs-btn-pdf') {
      try {
        await saveContractToCloud(true);
        const doc = makePDF();
        downloadBlob(contractFileName('.pdf'), doc.output('blob'));
        say('A4 PDF downloaded and contract backed up to Admin Cloud.');
        window.showToast('PDF Ready', 'A4 Commercial Lease PDF generated and backed up.');
      } catch (err) {
        console.error(err);
        say('Could not generate PDF: ' + err.message);
        window.showToast('PDF Error', err.message, 'delete');
      }
    } else if (b.id === 'cs-btn-print') {
      await saveContractToCloud(true);
      window.print();
    } else if (b.id === 'cs-btn-history') {
      renderHistoryList();
      $('cs-hist-overlay').classList.add('open');
    } else if (b.id === 'cs-hist-close-btn') {
      $('cs-hist-overlay').classList.remove('open');
    } else if (b.id === 'cs-btn-export-all') {
      downloadBlob('REEL-Lease-Contracts-Backup-' + iso(new Date()) + '.json', new Blob([JSON.stringify(cloudContracts, null, 2)], { type: 'application/json' }));
      window.showToast('Exported', 'Downloaded all saved contracts backup (.json).');
    } else if (d.act && d.id) {
      const rec = cloudContracts.find(c => c.id === d.id);
      if (!rec) return;
      if (d.act === 'edit') {
        if (confirm(`Load contract ${rec.contractNo} into the editor?`)) loadRecordIntoEditor(rec, false);
      } else if (d.act === 'clone') {
        if (confirm(`Create a new contract cloned from ${rec.contractNo}?`)) loadRecordIntoEditor(rec, true);
      } else if (d.act === 'pdf') {
        loadRecordIntoEditor(rec, false);
        setTimeout(() => {
          try {
            downloadBlob(contractFileName('.pdf'), makePDF().output('blob'));
            window.showToast('PDF Ready', `Downloaded ${rec.contractNo}.pdf`);
          } catch (err) { window.showToast('PDF Error', err.message, 'delete'); }
        }, 120);
      } else if (d.act === 'del') {
        if (!confirm(`Permanently delete contract ${rec.contractNo} from cloud backups?`)) return;
        try {
          if (window.db) await window.db.collection('contracts').doc(rec.id).delete();
          cloudContracts = cloudContracts.filter(c => c.id !== rec.id);
          if (currentDocId === rec.id) { currentDocId = null; updateStatusUI(); }
          syncLocalBackupsCache(cloudContracts);
          renderHistoryList();
          if (window.refreshSidebarBadges) window.refreshSidebarBadges();
          window.showToast('Deleted', `Removed ${rec.contractNo}.`, 'delete');
        } catch (err) {
          console.error(err);
          window.showToast('Error', 'Could not delete contract.', 'delete');
        }
      }
    }
  });

  $('cs-status-select').addEventListener('change', () => {
    currentStatus = $('cs-status-select').value;
    updateStatusUI();
    keepLocalDraft();
  });

  $('cs-hist-overlay').addEventListener('click', (e) => {
    if (e.target === $('cs-hist-overlay')) $('cs-hist-overlay').classList.remove('open');
  });
  $('cs-hist-search').addEventListener('input', renderHistoryList);
  $('cs-hist-filter').addEventListener('change', renderHistoryList);

  $('cs-file-input').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.kind !== FILE_KIND) throw new Error('Invalid format');
      currentDocId = null;
      currentStatus = 'Draft';
      S = clean(d);
      editingClauses = false;
      fill();
      keepLocalDraft();
      say('Draft file opened. Click "Save Backup" to store it in the Admin Cloud.');
    } catch (_) {
      say('That file is not a valid REEL lease draft (.json).');
    }
  });

  // Boot
  if (window.REEL_LEASE_LOGO && $('cs-logo')) $('cs-logo').src = window.REEL_LEASE_LOGO;

  let restored = null;
  try { restored = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) {}
  if (restored && restored.state && restored.state.v) {
    currentDocId = restored.docId || null;
    currentStatus = restored.status || 'Draft';
    S = clean(restored.state);
  } else {
    S = fresh();
  }
  fill();

  window.initOfficePage(async () => {
    await loadCloudContracts();
    const params = new URLSearchParams(window.location.search);
    const reqId = params.get('id');
    const reqDl = params.get('dl');
    if (reqId) {
      const match = cloudContracts.find(c => c.id === reqId);
      if (match) {
        loadRecordIntoEditor(match, false);
        if (reqDl === 'pdf') {
          setTimeout(() => {
            try {
              downloadBlob(contractFileName('.pdf'), makePDF().output('blob'));
              window.showToast('PDF Ready', `Downloaded ${match.contractNo}.pdf`);
            } catch (err) { window.showToast('PDF Error', err.message, 'delete'); }
          }, 150);
        }
        return;
      }
    }
    if (!restored && (!S.v.no || S.v.no.endsWith('-001'))) {
      S.v.no = generateNextNo();
      if ($('no')) $('no').value = S.v.no;
    }
  });
})();
