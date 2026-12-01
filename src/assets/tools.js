/* Startup Growth Magazine — founder tools.
   All data lives at the top of each section so an editor can update rates, programs and dates
   without touching the logic. Every figure is general guidance; re-check against the official
   source monthly and after every budget. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cad = function (n) { return '$' + Math.round(isFinite(n) ? n : 0).toLocaleString('en-CA'); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function chipGroup(el, options, current, onPick) {
    el.innerHTML = options.map(function (o) {
      return '<button type="button" class="chip" data-k="' + esc(o[0]) + '" aria-pressed="' + (o[0] === current ? 'true' : 'false') + '">' + esc(o[1]) + '</button>';
    }).join('');
    el.onclick = function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      el.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      onPick(b.getAttribute('data-k'));
    };
  }

  /* ---------------- Funding Finder ---------------- */
  var PROGRAMS = [
    { name: 'SR&ED tax credit', body: 'Canada Revenue Agency', type: 'credit', typeLabel: 'Tax credit', use: 'rd', useLabel: 'R&D', desc: 'Canada’s largest R&D incentive. Bill C-15 doubled the limit for the enhanced refundable credit and restored eligibility for capital expenditures.', amount: '35% refundable on up to $6M of qualifying spend (CCPCs); 15% beyond', who: 'Canadian corporations doing eligible R&D', deadline: 'File within 18 months of your tax year-end', source: 'canada.ca', url: 'https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program.html', guide: '/sred-just-doubled/' },
    { name: 'NRC IRAP', body: 'National Research Council of Canada', type: 'grant', typeLabel: 'Advice + funding', use: 'rd', useLabel: 'R&D', desc: 'Advisers help you plan technology projects; funding, where offered, supports R&D toward market-ready products. The relationship starts with advice before any money.', amount: 'Set project by project with your adviser', who: 'Incorporated, for-profit SMEs operating in Canada', deadline: 'Ongoing', source: 'nrc.canada.ca', url: 'https://nrc.canada.ca/en/support-technology-innovation' },
    { name: 'IRAP defence & dual-use stream', body: 'National Research Council of Canada', type: 'grant', typeLabel: 'Advice + funding', use: 'defence', useLabel: 'Defence', desc: 'A dedicated stream for high-potential SMEs developing made-in-Canada defence and dual-use technologies, part of over $240M announced in January 2026.', amount: 'Set project by project', who: 'Innovative SMEs with defence or dual-use tech', deadline: 'Ongoing', source: 'nrc.canada.ca', url: 'https://nrc.canada.ca/en/support-technology-innovation/nrc-irap-support-smes-developing-defence-dual-use-technologies' },
    { name: 'Canada Summer Jobs 2027', body: 'Employment and Social Development Canada', type: 'wage', typeLabel: 'Wage subsidy', use: 'hire', useLabel: 'Hiring', desc: 'Wage subsidies for summer jobs for youth aged 15 to 30. Jobs run 30 to 40 hours a week, between April 19 and August 28, 2027.', amount: 'Up to 50% of the provincial or territorial minimum wage', who: 'Private employers with 50 or fewer full-time staff', deadline: 'December 3, 2026 · 11:59 p.m. PT', deadlineDate: '2026-12-03', source: 'canada.ca', url: 'https://www.canada.ca/canadasummerjobs' },
    { name: 'Mitacs Business Strategy Internship', body: 'Mitacs', type: 'wage', typeLabel: 'Shared-cost internship', use: 'hire', useLabel: 'Hiring', desc: 'Bring in a post-secondary student for a four-month innovation project. Mitacs matches your contribution to the intern’s stipend.', amount: '$10,000 or $15,000 per unit; you pay half', who: 'Canadian businesses, with a partner institution', deadline: 'Rolling, while funding lasts', source: 'mitacs.ca', url: 'https://www.mitacs.ca/our-programs/business-strategy-internship/' },
    { name: 'Canada Small Business Financing Program', body: 'ISED, through your bank', type: 'loan', typeLabel: 'Loan guarantee', use: 'capital', useLabel: 'Growth capital', desc: 'The government shares the risk with your lender, making a yes more likely for equipment, property, leaseholds and working capital.', amount: 'Up to $1.15M ($1M term loans, $150K line of credit)', who: 'Businesses with gross revenue of $10M or less', deadline: 'Ongoing, through participating lenders', source: 'ised-isde.canada.ca', url: 'https://ised-isde.canada.ca/site/canada-small-business-financing-program/en' },
    { name: 'CanExport SMEs', body: 'Trade Commissioner Service', type: 'grant', typeLabel: 'Grant', use: 'export', useLabel: 'Export', desc: 'Shares the cost of entering new international markets: trade shows, market research, IP protection and adapting marketing.', amount: '$10,000 to $50,000 per project, up to 50% of costs', who: 'Canadian SMEs entering new markets', deadline: '2026–27 intake closed Aug 31, 2026 · next intake to be announced', source: 'tradecommissioner.gc.ca', url: 'https://www.tradecommissioner.gc.ca/en/our-solutions/funding-financing-international-business/canexport-smes.html' },
    { name: 'BDC Venture Capital', body: 'Business Development Bank of Canada', type: 'equity', typeLabel: 'Equity', use: 'capital', useLabel: 'Growth capital', desc: 'Canada’s federal development bank invests directly in technology and life sciences companies and backs private venture funds.', amount: 'Set by the investment team', who: 'High-growth Canadian tech companies', deadline: 'Open, no deadline', source: 'bdc.ca', url: 'https://www.bdc.ca/en/bdc-capital', guide: '/early-stage-money-is-drying-up/' }
  ];
  var ff = $('#ff-results');
  if (ff) {
    var fs = { type: 'all', use: 'all' };
    var drawFF = function () {
      var list = PROGRAMS.filter(function (p) { return (fs.type === 'all' || p.type === fs.type) && (fs.use === 'all' || p.use === fs.use); });
      $('#ff-count').textContent = list.length === 1 ? '1 program' : list.length + ' programs';
      ff.innerHTML = list.map(function (p) {
        return '<article class="prog"><div class="top"><div><span class="by">' + esc(p.body) + '</span><h3>' + esc(p.name) + '</h3></div><div class="pills"><span class="pill dark">' + esc(p.typeLabel) + '</span><span class="pill">' + esc(p.useLabel) + '</span></div></div>' +
          '<p>' + esc(p.desc) + '</p><dl class="facts"><div><dt>How much</dt><dd>' + esc(p.amount) + '</dd></div><div><dt>Who can apply</dt><dd>' + esc(p.who) + '</dd></div><div><dt>Next deadline</dt><dd>' + esc(p.deadline) + '</dd></div></dl>' +
          '<div class="foot"><span class="small">Source: ' + esc(p.source) + '</span><div class="seg">' + (p.guide ? '<a class="btn btn-line" href="' + esc((window.SG_BASE || '') + p.guide) + '">Our guide</a>' : '') + '<a class="btn btn-ink" href="' + esc(p.url) + '" target="_blank" rel="noopener">Official page ↗</a></div></div></article>';
      }).join('') || '<div class="empty">No programs match these filters. Try another type, or get Funding Alerts by email.</div>';
    };
    var typeEl = $('#ff-type'), useEl = $('#ff-use');
    var types = [['all', 'All'], ['grant', 'Grants'], ['credit', 'Tax credits'], ['loan', 'Loans'], ['wage', 'Wage subsidies'], ['equity', 'Equity']];
    var uses = [['all', 'All'], ['rd', 'R&D & innovation'], ['hire', 'Hiring'], ['export', 'Export'], ['capital', 'Growth capital'], ['defence', 'Defence & dual-use']];
    var setup = function () {
      chipGroup(typeEl, types, fs.type, function (k) { fs.type = k; drawFF(); });
      chipGroup(useEl, uses, fs.use, function (k) { fs.use = k; drawFF(); });
      drawFF();
    };
    $('#ff-reset').onclick = function () { fs = { type: 'all', use: 'all' }; setup(); };
    setup();
  }

  /* ---------------- Founder Deadlines ---------------- */
  var dlRoot = $('#dl-results');
  if (dlRoot) {
    // Fixed dates for everyone. Add new rows here; "tbc" shows "TBC" in place of the day.
    var FIXED = [
      ['2026-12-03', 'funding', 'Canada Summer Jobs 2027 applications close', '11:59 p.m. Pacific. Wage subsidy of up to 50% of minimum wage for private employers with 50 or fewer full-time staff.', 'ESDC'],
      ['2026-12-15', 'payroll', 'Payroll remittance for November', 'Source deductions (CPP, EI, income tax) for regular remitters are due the 15th of the following month.', 'CRA'],
      ['2027-01-01', 'tax', 'Expanded small business rollover starts (proposed)', 'Budget 2026: defer capital gains on qualifying shares when proceeds are reinvested in another Canadian small business.', 'Budget 2026'],
      ['2027-01-15', 'payroll', 'Payroll remittance for December', 'Regular remitters: December source deductions are due January 15.', 'CRA'],
      ['2027-03-01', 'payroll', 'T4 and T4A slips and summary due', 'The usual February 28 deadline falls on a Sunday, so filings are on time the next business day.', 'CRA'],
      ['2027-04-01', 'funding', 'CanExport SMEs 2027–28 intake', 'Opening date to be confirmed. The 2026–27 intake ran February 4 to August 31, 2026.', 'Trade Commissioner Service', true]
    ];
    var TOPICS = [['all', 'All'], ['tax', 'Corporate tax'], ['sred', 'SR&ED'], ['gst', 'GST/HST'], ['payroll', 'Payroll'], ['funding', 'Funding']];
    var label = {}; TOPICS.forEach(function (t) { label[t[0]] = t[1]; });
    var ds = { ye: 11, topic: 'all' };
    var endPlus = function (m, add) { return new Date(2026, m + add + 1, 0); };
    var drawDL = function () {
      var yeName = MON[ds.ye] + ' ' + endPlus(ds.ye, 0).getDate();
      var fixed = FIXED.map(function (f) { var p = f[0].split('-'); return { d: new Date(+p[0], +p[1] - 1, +p[2]), topic: f[1], title: f[2], desc: f[3], source: f[4], tbc: !!f[5] }; });
      var mine = [
        { d: endPlus(ds.ye, 3), topic: 'tax', title: 'Corporate tax balance due', desc: 'Three months after your ' + yeName + ' year-end, for a CCPC claiming the small business deduction (otherwise two months).', source: 'CRA', own: true },
        { d: endPlus(ds.ye, 3), topic: 'gst', title: 'Annual GST/HST return and payment', desc: 'Three months after your ' + yeName + ' year-end for annual filers.', source: 'CRA', own: true },
        { d: endPlus(ds.ye, 6), topic: 'tax', title: 'T2 corporate tax return due', desc: 'Six months after your ' + yeName + ' year-end.', source: 'CRA', own: true },
        { d: endPlus(ds.ye, 18), topic: 'sred', title: 'Last day to claim SR&ED for this tax year', desc: 'File Form T661 and the related schedule within 18 months of your ' + yeName + ' year-end. Late claims are not accepted.', source: 'CRA', own: true }
      ];
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var list = fixed.concat(mine).filter(function (x) { return ds.topic === 'all' || x.topic === ds.topic; }).sort(function (a, b) { return a.d - b.d; });
      $('#dl-count').textContent = list.length + (list.length === 1 ? ' date' : ' dates');
      dlRoot.innerHTML = list.map(function (x) {
        var past = x.d < today;
        var cls = 'dl' + (past ? ' past' : x.own ? ' own' : '');
        var flag = past ? 'Passed' : x.own ? 'Your company' : x.tbc ? 'Date to be confirmed' : 'Everyone';
        return '<article class="' + cls + '"><div class="date"><span class="mon">' + MON[x.d.getMonth()] + '</span><span class="day">' + (x.tbc ? 'TBC' : x.d.getDate()) + '</span><span class="yr">' + x.d.getFullYear() + '</span></div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;min-width:0"><div class="pills"><span class="pill">' + esc(label[x.topic]) + '</span><span class="flag">' + flag + '</span></div><h3>' + esc(x.title) + '</h3><p>' + esc(x.desc) + '</p><span class="small">Source: ' + esc(x.source) + '</span></div></article>';
      }).join('') || '<div class="empty">No upcoming dates for this topic.</div>';
    };
    chipGroup($('#dl-ye'), [['2', 'Mar 31'], ['5', 'Jun 30'], ['8', 'Sep 30'], ['11', 'Dec 31']], String(ds.ye), function (k) { ds.ye = +k; drawDL(); });
    chipGroup($('#dl-topic'), TOPICS, ds.topic, function (k) { ds.topic = k; drawDL(); });
    drawDL();
  }

  /* ---------------- Calculators ---------------- */
  var SRED_LIMIT = 6000000, SRED_ENH = 0.35, SRED_BASIC = 0.15;
  var sredIn = $('#sred-amt');
  if (sredIn) {
    var ccpc = true;
    var enhVal = 0;
    var drawCalc = function () {
      var spend = Math.max(0, parseFloat(sredIn.value) || 0);
      var enh = ccpc ? Math.min(spend, SRED_LIMIT) * SRED_ENH : 0;
      var basic = ccpc ? Math.max(0, spend - SRED_LIMIT) * SRED_BASIC : spend * SRED_BASIC;
      enhVal = enh;
      $('#sred-total').textContent = cad(enh + basic);
      $('#sred-enh').textContent = cad(enh);
      $('#sred-basic').textContent = cad(basic);
      $('#sred-addlabel').textContent = cad(enh);
      $('#sred-note').textContent = ccpc ? 'The 35% part is paid out as cash even if you have no taxable income. The 15% part mostly reduces tax you owe.' : 'Non-CCPCs earn the 15% basic credit, which reduces tax payable and is generally not refundable.';
      var cash = Math.max(0, parseFloat($('#rw-cash').value) || 0) + ($('#rw-sred').checked ? enh : 0);
      var burn = (parseFloat($('#rw-exp').value) || 0) - (parseFloat($('#rw-rev').value) || 0);
      var months = burn > 0 ? cash / burn : Infinity;
      var fmt = function (m) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + Math.floor(m)); return d.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }); };
      var fin = isFinite(months);
      $('#rw-burn').textContent = burn > 0 ? cad(burn) : 'None';
      var run = $('#rw-runway'); run.textContent = fin ? months.toFixed(1) + ' mo' : 'Profitable';
      run.style.color = !fin ? '#1C6B3A' : months < 9 ? '#B01C23' : '';
      $('#rw-out').textContent = fin ? fmt(months) : 'Not at this rate';
      $('#rw-raise').textContent = fin ? (months <= 6 ? 'now' : fmt(months - 6)) : 'when it suits you';
      $('#rw-advice').textContent = !fin ? 'You are covering costs from revenue. Raise to grow, not to survive.' : months <= 6 ? 'You have six months or less: cut burn and start conversations this week.' : 'That leaves six months to run a process before cash gets tight.';
    };
    document.querySelectorAll('#sred-type button').forEach(function (b) {
      b.onclick = function () {
        ccpc = b.getAttribute('data-k') === 'ccpc';
        document.querySelectorAll('#sred-type button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        drawCalc();
      };
    });
    ['#sred-amt', '#rw-cash', '#rw-exp', '#rw-rev'].forEach(function (s) { $(s).addEventListener('input', drawCalc); });
    $('#rw-sred').addEventListener('change', drawCalc);
    drawCalc();
  }

  /* ---------------- Checkers ---------------- */
  // [code, name, rate %, note]. GST/HST registration threshold: $30,000.
  var PROV = [
    ['AB', 'Alberta', 5, 'GST only.'], ['BC', 'British Columbia', 5, 'GST, plus 7% PST where it applies.'], ['MB', 'Manitoba', 5, 'GST, plus 7% RST where it applies.'],
    ['NB', 'New Brunswick', 15, 'HST.'], ['NL', 'Newfoundland and Labrador', 15, 'HST.'], ['NT', 'Northwest Territories', 5, 'GST only.'],
    ['NS', 'Nova Scotia', 14, 'HST, down from 15% on April 1, 2025.'], ['NU', 'Nunavut', 5, 'GST only.'], ['ON', 'Ontario', 13, 'HST.'],
    ['PE', 'Prince Edward Island', 15, 'HST.'], ['QC', 'Quebec', 5, 'GST, plus 9.975% QST collected for Revenu Québec.'], ['SK', 'Saskatchewan', 5, 'GST, plus 6% PST where it applies.'], ['YT', 'Yukon', 5, 'GST only.']
  ];
  var gstRev = $('#gst-rev');
  if (gstRev) {
    var sel = $('#gst-prov');
    sel.innerHTML = PROV.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === 'ON' ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('');
    var drawGST = function () {
      var pr = PROV.filter(function (p) { return p[0] === sel.value; })[0] || PROV[8];
      var must = (parseFloat(gstRev.value) || 0) > 30000;
      var v = $('#gst-verdict');
      v.className = 'verdict ' + (must ? 'yes' : 'ok');
      v.innerHTML = '<span class="h">' + (must ? 'Yes, you must register' : 'Not yet: you are a small supplier') + '</span><span>' + (must ? 'Your sales are over $30,000. Register with the CRA and start charging GST/HST within the deadlines the CRA sets.' : 'Under $30,000, registration is optional. Many startups register anyway to claim back GST/HST paid on their costs.') + '</span>';
      $('#gst-prov-name').textContent = pr[1];
      $('#gst-rate').textContent = pr[2] + '%' + (['BC', 'MB', 'QC', 'SK'].indexOf(pr[0]) > -1 ? ' + provincial' : '');
      $('#gst-note').textContent = pr[3];
    };
    gstRev.addEventListener('input', drawGST); sel.addEventListener('change', drawGST); drawGST();

    var QS = [
      'Was the company a Canadian-controlled private corporation when the shares were issued?',
      'Were its assets, with related companies, $100 million or less at that time?',
      'Were the shares issued on or after November 5, 2026 (and before 2037)?',
      'Will you have held them for at least 36 months when you sell?',
      'Do you hold them as a Canadian-resident individual (directly or through a partnership, not a trust)?'
    ];
    var ans = {};
    var qsEl = $('#cgi-qs');
    qsEl.innerHTML = QS.map(function (q, i) {
      return '<li><span id="cgi-q' + i + '">' + esc(q) + '</span><div class="seg" role="group" aria-labelledby="cgi-q' + i + '"><button type="button" data-q="' + i + '" data-v="1" aria-pressed="false">Yes</button><button type="button" data-q="' + i + '" data-v="0" aria-pressed="false">No</button></div></li>';
    }).join('');
    var drawCGI = function () {
      var keys = Object.keys(ans), fails = keys.filter(function (k) { return !ans[k]; });
      var v = $('#cgi-verdict');
      if (fails.length) { v.className = 'verdict'; v.innerHTML = '<span class="h">Probably not, as proposed</span><span>Each condition must be met. Check with your accountant: the Lifetime Capital Gains Exemption ($1.25M) may still apply.</span>'; }
      else if (keys.length < QS.length) { v.className = 'verdict'; v.innerHTML = '<span class="h">Answer all five questions</span><span>' + keys.length + ' of 5 answered so far.</span>'; }
      else { v.className = 'verdict dark'; v.innerHTML = '<span class="h">You could qualify</span><span>If the proposal becomes law as tabled, up to $15M of gains on these shares could be exempt. Confirm the company meets the active business conditions with your accountant.</span>'; }
    };
    qsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]');
      if (!b) return;
      ans[b.getAttribute('data-q')] = b.getAttribute('data-v') === '1';
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      drawCGI();
    });
    drawCGI();
  }
})();
