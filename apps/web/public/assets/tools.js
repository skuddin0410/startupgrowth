/* Startup Growth Magazine — founder tools.
   Programs, dates and rates come from the CMS (Founder tools) through the #sg-tools data in the page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cad = function (n) { return '$' + Math.round(isFinite(n) ? n : 0).toLocaleString('en-CA'); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var dataEl = $('#sg-tools');
  if (!dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);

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
  var PROGRAMS = DATA.programs;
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
    // Dates for everyone; "tbc" shows "TBC" in place of the day.
    var FIXED = DATA.deadlines;
    var TOPICS = [['all', 'All'], ['tax', 'Corporate tax'], ['sred', 'SR&ED'], ['gst', 'GST/HST'], ['payroll', 'Payroll'], ['funding', 'Funding']];
    var label = {}; TOPICS.forEach(function (t) { label[t[0]] = t[1]; });
    var ds = { ye: 11, topic: 'all' };
    var endPlus = function (m, add) { return new Date(2026, m + add + 1, 0); };
    var drawDL = function () {
      var yeName = MON[ds.ye] + ' ' + endPlus(ds.ye, 0).getDate();
      var fixed = FIXED.map(function (f) { var p = f.date.split('-'); return { d: new Date(+p[0], +p[1] - 1, +p[2]), topic: f.topic, title: f.title, desc: f.desc, source: f.source, tbc: f.tbc }; });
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
  var SRED_LIMIT = DATA.sred.limit, SRED_ENH = DATA.sred.enhanced / 100, SRED_BASIC = DATA.sred.basic / 100;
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
  var PROV = DATA.gst.rates;
  var gstRev = $('#gst-rev');
  if (gstRev) {
    var sel = $('#gst-prov');
    sel.innerHTML = PROV.map(function (p) { return '<option value="' + esc(p.code) + '"' + (p.code === 'ON' ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var drawGST = function () {
      var pr = PROV.filter(function (p) { return p.code === sel.value; })[0] || PROV[0];
      var must = (parseFloat(gstRev.value) || 0) > DATA.gst.threshold;
      var v = $('#gst-verdict');
      v.className = 'verdict ' + (must ? 'yes' : 'ok');
      v.innerHTML = '<span class="h">' + (must ? 'Yes, you must register' : 'Not yet: you are a small supplier') + '</span><span>' + (must ? 'Your sales are over ' + cad(DATA.gst.threshold) + '. Register with the CRA and start charging GST/HST within the deadlines the CRA sets.' : 'Under ' + cad(DATA.gst.threshold) + ', registration is optional. Many startups register anyway to claim back GST/HST paid on their costs.') + '</span>';
      $('#gst-prov-name').textContent = pr.name;
      $('#gst-rate').textContent = pr.rate + '%' + (pr.provincial ? ' + provincial' : '');
      $('#gst-note').textContent = pr.note;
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
