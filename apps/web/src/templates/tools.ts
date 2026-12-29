import type { ChromeData, Tool, ToolsData } from '@startupgrowth/shared'

import { esc, href } from '@/lib/html'
import { newsletter, TOOLS } from './parts'

/** The founder tools. Programs, dates and rates come from the CMS; public/assets/tools.js reads them from the page (see data()). */
const host = (u: string) => {
  try {
    return new URL(u).host.replace('www.', '')
  } catch {
    return ''
  }
}
/** `intro` is written here, not in the CMS, so it may hold entities like &amp;. */
const head = (title: string, intro: string, d: ToolsData) =>
  `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/tools/">Founder tools</a><span aria-hidden="true">/</span><span>${esc(title)}</span></nav><h1>${esc(title)}</h1><p>${intro}</p>${d.checkedBy || d.checkedOn ? `<span class="owner">Checked${d.checkedBy ? ` by ${esc(d.checkedBy)}` : ''}${d.checkedOn ? ` · ${esc(d.checkedOn)}` : ''}</span>` : ''}</div></section>`

/** The data the calculators and checkers work with, for tools.js. */
export const data = (d: ToolsData) => `<script type="application/json" id="sg-tools">${JSON.stringify({ sred: d.sred, gst: d.gst, programs: d.programs, deadlines: d.deadlines }).replace(/</g, '\\u003c')}</script>`

const EXTRA: Tool[] = [
  { href: '/tools/calculators/#runway', mark: 'Mo', name: 'Runway calculator', desc: 'Cash, burn and revenue in; months of runway and your fundraising start date out.' },
  { href: '/tools/checkers/#cgi', mark: '15M', name: 'Growth Incentive checker', desc: 'Could your shares qualify for the proposed $15M capital gains exemption? Five questions.' },
  { href: '/provinces/', mark: 'CA', name: 'Province guides', desc: 'Sales tax, payroll, registration and funding for all 13 provinces and territories.' }
];
const live = (t: Tool, tag = 'Live') => `<a class="tool-card" href="${t.href}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tool-mark">${esc(t.mark)}</span><span class="pill" style="background:${tag === 'Live' ? 'var(--green-bg);color:var(--green)' : 'var(--paper-2);color:var(--muted)'}">${tag}</span></div><span class="n" style="font-size:24px">${esc(t.name)}</span><span class="x" style="font-size:15px">${esc(t.desc)}</span><span class="more">${tag === 'Live' ? 'Open tool →' : 'Coming soon'}</span></a>`;

export const toolsHub = (d: ToolsData, c: ChromeData) =>
  `<section class="page-head"><div class="wrap"><span class="kicker" style="color:var(--red-on-dark)">Free for every founder</span><h1>Founder tools</h1><p>Find funding, keep track of deadlines and run the numbers that matter, built on the official sources and checked by our editors every month.</p></div></section>
<section class="wrap" style="padding-top:48px"><div class="grid-3">${[...TOOLS, ...EXTRA].map((t) => live(t)).join('')}${live({ href: '#', mark: 'VC', name: 'Canadian investor directory', desc: 'Angels, seed funds and VCs by stage, sector and province.' }, 'Coming soon')}${live({ href: '#', mark: 'ESOP', name: 'Stock option tax explainer', desc: 'What employees pay, and when, on options in a Canadian private company.' }, 'Coming soon')}</div></section>
<section class="wrap" style="padding-top:40px"><div class="box" style="padding:36px;flex-direction:row;flex-wrap:wrap;gap:32px"><div style="flex:1 1 360px;display:flex;flex-direction:column;gap:10px"><h2 style="font-size:28px">How we keep these tools accurate</h2><p style="font-size:16px;line-height:1.6;color:var(--body)">Tax rates, credit limits and deadlines change with every budget. Every figure is checked against the official source.</p></div><ol style="flex:1 1 420px;margin:0;padding-left:20px;display:flex;flex-direction:column;gap:12px;font-size:15px;line-height:1.5"><li><strong>Named owner.</strong> ${d.checkedBy ? `Tools are maintained by ${esc(d.checkedBy)}.` : 'Tools are maintained by our editors.'}</li><li><strong>Monthly re-check</strong>, plus a same-week update after every federal or provincial budget.</li><li><strong>Proposals are labelled.</strong> Budget measures that are not law yet are marked "Proposed".</li><li><strong>Guidance, not advice.</strong> Every result links to the official page. Talk to an accountant before you file.</li></ol></div></section>
<section class="wrap sec" style="padding-bottom:56px"><div class="sec-head"><div><h2>Free help from public programs</h2><p class="meta" style="font-size:15px;margin-top:6px">Official services most founders never find. All free to use.</p></div></div><div class="grid-3">${d.help.map(({ name: n, text: t, url: u }) => `<div style="display:flex;flex-direction:column;gap:8px;padding:20px 0;border-top:3px solid var(--ink)"><span style="font-family:var(--head);font-size:18px;font-weight:700">${esc(n)}</span><span style="font-size:14px;line-height:1.5;color:var(--body)">${esc(t)}</span><a class="more" href="${href(u)}" target="_blank" rel="noopener">${esc(host(u))} ↗</a></div>`).join('')}</div></section>
${newsletter(c)}`

export const fundingFinder = (d: ToolsData) => head('Federal Funding Finder', 'Federal grants, loans, tax credits, wage subsidies and equity open to Canadian startups. Filter by what you need; every listing links to the official program page.', d) +
`<div class="wrap tool-layout"><aside class="filters" aria-label="Filters">
<div><span class="f-label" id="ff-type-l">Type of support</span><div class="chips" id="ff-type" role="group" aria-labelledby="ff-type-l"></div></div>
<div><span class="f-label" id="ff-use-l">What it's for</span><div class="chips" id="ff-use" role="group" aria-labelledby="ff-use-l"></div></div>
<div><label class="f-label" for="ff-prov">Your province or territory</label><select class="select" id="ff-prov"><option>All of Canada</option><option>Alberta</option><option>British Columbia</option><option>Manitoba</option><option>New Brunswick</option><option>Newfoundland and Labrador</option><option>Nova Scotia</option><option>Ontario</option><option>Prince Edward Island</option><option>Quebec</option><option>Saskatchewan</option><option>Territories</option></select><p class="hint">Federal programs are open everywhere. Provincial programs appear here as each province hub launches.</p></div>
<div class="box"><strong>Doing R&amp;D?</strong><span style="font-size:14px;color:var(--body)">Estimate your SR&amp;ED refund before you plan the year's budget.</span><a class="more" href="/tools/calculators/">Open the SR&amp;ED estimator →</a></div>
</aside>
<section class="results" aria-label="Results"><div class="results-head"><h2 id="ff-count" aria-live="polite">Programs</h2><button type="button" class="linkbtn" id="ff-reset">Clear filters</button></div><div id="ff-results" style="display:flex;flex-direction:column;gap:16px"></div><p class="small">Amounts are summarised from the official program pages. Programs change between intakes, so always read the current guide before applying.</p></section></div>`

export const deadlines = (d: ToolsData) => head('Founder Deadlines', "Federal tax, payroll, SR&amp;ED and funding dates in one place. Pick your fiscal year-end and we work out your company's own filing dates.", d) +
`<div class="wrap tool-layout"><aside class="filters" aria-label="Settings">
<div><span class="f-label" id="dl-ye-l">Your fiscal year-end (2026)</span><div class="chips" id="dl-ye" role="group" aria-labelledby="dl-ye-l"></div></div>
<div><span class="f-label" id="dl-topic-l">Topic</span><div class="chips" id="dl-topic" role="group" aria-labelledby="dl-topic-l"></div></div>
<div class="box" style="font-size:14px;line-height:1.5"><strong>Assumptions</strong><span style="color:var(--body)">Company dates assume a Canadian-controlled private corporation that claims the small business deduction (3-month balance-due date) and files GST/HST annually. Quebec companies also file with Revenu Québec.</span></div>
</aside>
<section class="results" aria-label="Deadlines"><div class="results-head"><h2 id="dl-count" aria-live="polite">Dates</h2></div><div id="dl-results" style="display:flex;flex-direction:column;gap:14px"></div>
${d.changes.length ? `<h2 style="font-size:22px;margin-top:20px">Recently changed, already in force</h2>
<ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.5">${d.changes.map((x) => `<li style="padding:14px 16px;border-left:3px solid var(--ink);background:var(--paper)"><strong>${esc(x.title)}</strong> ${esc(x.text)}</li>`).join('')}</ul>` : ''}
<p class="small">Weekend and holiday due dates move to the next business day. General guidance only: confirm your dates with your accountant or the CRA.</p></section></div>`

export const calculators = (d: ToolsData) => head('SR&ED and runway calculators', 'Two numbers every founder should know: how much R&amp;D money could come back, and how long your cash will last.', d) +
`<div class="wrap calc-grid">
<section class="panel" aria-labelledby="sred-h"><div><h2 id="sred-h">SR&amp;ED credit estimator</h2><p class="meta" style="font-size:15px;margin-top:6px">Federal credit only. Your province may add its own on top.</p></div>
<div class="field"><label for="sred-amt">Qualifying SR&amp;ED spending this year ($)</label><input class="input" id="sred-amt" type="number" min="0" step="1000" value="800000" inputmode="numeric"></div>
<div class="field"><span class="label" id="sred-type-l">Your company</span><div class="seg" id="sred-type" role="group" aria-labelledby="sred-type-l"><button type="button" data-k="ccpc" aria-pressed="true">Canadian-controlled private (CCPC)</button><button type="button" data-k="other" aria-pressed="false">Other corporation</button></div></div>
<div class="out-dark" aria-live="polite"><span style="font-size:13px;font-weight:700;color:var(--on-dark)">Estimated federal credit</span><span class="big" id="sred-total">$0</span><dl><div><dt>Enhanced 35%, refundable</dt><dd id="sred-enh">$0</dd></div><div><dt>Basic 15%</dt><dd id="sred-basic">$0</dd></div></dl><span class="note" id="sred-note"></span></div>
<p class="small">Assumes the full $6M expenditure limit, which shrinks when prior-year taxable capital is between $15M and $75M, and is shared by associated companies. Eligible Canadian public corporations can also earn the enhanced rate. Estimate only.</p></section>
<section class="panel" id="runway" aria-labelledby="run-h"><div><h2 id="run-h">Runway calculator</h2><p class="meta" style="font-size:15px;margin-top:6px">Most rounds take six months or more to close. Start before you need to.</p></div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px"><div class="field"><label for="rw-cash">Cash in the bank ($)</label><input class="input" id="rw-cash" type="number" min="0" step="1000" value="1200000" inputmode="numeric"></div><div class="field"><label for="rw-exp">Monthly expenses ($)</label><input class="input" id="rw-exp" type="number" min="0" step="1000" value="140000" inputmode="numeric"></div><div class="field"><label for="rw-rev">Monthly revenue ($)</label><input class="input" id="rw-rev" type="number" min="0" step="1000" value="35000" inputmode="numeric"></div></div>
<label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="rw-sred" checked style="width:20px;height:20px;accent-color:var(--red)">Add my SR&amp;ED refund from the estimator (<span id="sred-addlabel">$0</span>)</label>
<div class="out-paper" aria-live="polite"><dl><div><dt>Net burn / month</dt><dd id="rw-burn">–</dd></div><div><dt>Runway</dt><dd id="rw-runway">–</dd></div><div><dt>Cash runs out</dt><dd id="rw-out">–</dd></div></dl><div style="border-top:1px solid var(--line);padding-top:14px;font-size:15px;line-height:1.5"><strong>Start fundraising by <span id="rw-raise">–</span>.</strong> <span id="rw-advice"></span></div></div></section>
</div><div class="wrap" style="padding-bottom:64px"><p class="small">General guidance, not tax or financial advice. SR&amp;ED rates from the Income Tax Act as amended by Bill C-15 (royal assent March 26, 2026). <a href="/sred-just-doubled/">Read our SR&amp;ED explainer →</a></p></div>`

export const checkers = (d: ToolsData) => head('Checkers', 'Quick answers to two questions founders ask us most. Each result links to the official rules.', d) +
`<div class="wrap calc-grid" style="padding-bottom:64px">
<section class="panel" aria-labelledby="gst-h"><div><h2 id="gst-h">Do I need to charge GST/HST?</h2><p class="meta" style="font-size:15px;margin-top:6px">Small suppliers under $30,000 don't have to register. Above that, you must.</p></div>
<div class="field"><label for="gst-rev">Taxable sales in the last four calendar quarters ($)</label><input class="input" id="gst-rev" type="number" min="0" step="1000" value="42000" inputmode="numeric"></div>
<div class="field"><label for="gst-prov">Where is your customer?</label><select class="select" id="gst-prov"></select></div>
<div class="verdict" id="gst-verdict" aria-live="polite"></div>
<div class="out-paper" style="gap:6px"><span style="font-size:13px;font-weight:700;color:var(--muted)">Rate on sales to <span id="gst-prov-name"></span></span><span style="font-family:var(--head);font-size:36px;font-weight:700" id="gst-rate"></span><span style="font-size:14px;color:var(--body)" id="gst-note"></span></div>
<p class="small">The test uses worldwide taxable sales of you and your associates, and also applies within a single quarter. Provincial sales taxes (BC, Manitoba, Saskatchewan, Quebec) are registered for separately. Source: CRA.</p></section>
<section class="panel" id="cgi" aria-labelledby="cgi-h"><span class="badge">Proposed · not yet law</span><div><h2 id="cgi-h">Could my shares qualify for the Growth Incentive?</h2><p class="meta" style="font-size:15px;margin-top:6px">Budget 2026's $15M capital gains exemption. Answer five questions.</p></div>
<ol class="qs" id="cgi-qs"></ol><div class="verdict" id="cgi-verdict" aria-live="polite"></div>
<p class="small">Based on Budget 2026 as tabled on November 5, 2026. The final law may differ, and there are further conditions on the company's business. <a href="/canada-growth-incentive-explained/">Read our explainer →</a></p></section>
</div>`
