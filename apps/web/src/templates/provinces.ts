import type { Province, ProvinceCard, ProvinceData, ProvincesData } from '@startupgrowth/shared'

import { esc, ext, href, initials, trunc } from '@/lib/html'
import { provinceIcon } from './home'
import { eyebrow, lcard } from './parts'

const REGIONS = ['West', 'Prairies', 'Central', 'Atlantic', 'North']
const FACT_ICON = ['%', '⛑', '$', '✎']

const side = (all: ProvinceCard[], cur: string) =>
  `<aside class="pv-side" aria-label="Provinces and territories"><div class="pv-side-in"><span class="lbl">Provinces &amp; territories</span>${REGIONS.map((r) => {
    const list = all.filter((P) => P.region === r)
    return list.length ? `<span class="rg">${r}</span>${list.map((P) => `<a href="/provinces/${esc(P.slug)}/"${P.slug === cur ? ' class="on" aria-current="page"' : ''}><span>${esc(P.name)}</span><small>${esc(P.code)}</small></a>`).join('')}` : ''
  }).join('')}</div></aside>`

/** Credits and programs for startups, as cards. */
const programs = (P: Province) =>
  P.programs.length
    ? `<section class="pv-block pv-extra" aria-label="${esc(P.name)} credits for startups"><span class="eyebrow">For startups</span><h2 style="font-size:28px">${esc(P.name)} credits and programs</h2>
${P.programs.map((x) => `<article class="prog"><div class="top"><h3 style="font-size:21px">${esc(x.name)}</h3><span class="pill">${esc(x.type)}</span></div><p>${esc(x.text)}</p><strong style="font-size:14px">${esc(x.amount)}</strong><span class="small">${x.source ? `Source: ${esc(x.source)}` : ''}</span></article>`).join('')}
<div class="box" style="background:var(--red-soft);flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center"><strong style="font-weight:600">Plus every federal program, from IRAP to Canada Summer Jobs.</strong><a class="more" href="/tools/funding-finder/">Open the Funding Finder →</a></div></section>`
    : ''

export function province({ province: P, all, posts }: ProvinceData) {
  const nm = P.name
  const fundingGroup = P.groups.findIndex((g) => /funding/i.test(g.title))
  return `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/provinces/">Provinces</a><span aria-hidden="true">/</span><span>${esc(nm)}</span></nav></div></div>
<div class="wrap pv">${side(all, P.slug)}<div class="pv-main">
<section class="pv-hero"${P.photo ? ` style="background-image:linear-gradient(90deg,rgba(17,17,20,.94) 0%,rgba(17,17,20,.78) 45%,rgba(17,17,20,.35) 100%),url('${esc(P.photo.src.replace(/['()\\\s]/g, encodeURIComponent))}')"` : ''}>
<span class="pv-chip">${provinceIcon(P, 'pv-chip-ic')}${esc(P.kind)} guide · ${esc(P.code)}</span>
<h1><span>Doing business in</span>${esc(nm)}</h1>
<p class="pv-tag">${esc(P.tagline)}</p>
<div class="pv-btns"><a class="btn btn-red" href="#start-guide">Start a business here →</a><a class="btn pv-ghost" href="#funding">Grants &amp; funding</a><a class="btn pv-ghost" href="#what-to-watch">What to watch in ${esc(nm)}</a></div>
<div class="pv-facts">${P.facts.map((f, i) => `<div class="pv-fact"><span class="pv-fi" aria-hidden="true">${FACT_ICON[i] || '•'}</span><span class="l">${esc(f.label)}</span><span class="v">${esc(f.value)}</span><span class="x">${esc(f.note)}</span></div>`).join('')}</div>
${P.photoCredit ? `<span class="pv-credit">Photo: ${esc(P.photoCredit.place)} by ${P.photoCredit.url ? `<a href="${href(P.photoCredit.url)}" target="_blank" rel="noopener">${esc(P.photoCredit.by)}</a>` : esc(P.photoCredit.by)}, ${esc(P.photoCredit.license)}</span>` : ''}
</section>

<section class="pv-block pv-glance" aria-labelledby="pv-gl">
<div class="pv-gl-l">${eyebrow('About the ' + P.kind.toLowerCase())}<h2 id="pv-gl">${esc(nm)} at a glance</h2>
<dl><div><dt>Capital</dt><dd>${esc(P.capital)}</dd></div><div><dt>Largest city</dt><dd>${esc(P.largestCity)}</dd></div><div class="full"><dt>Key industries</dt><dd class="chips-row">${P.industries.map((x) => `<span class="pv-pill">${esc(x)}</span>`).join('')}</dd></div>
${P.network ? `<div class="full"><dt>Local business network</dt><dd>${P.network.url ? `<a href="${href(P.network.url)}" target="_blank" rel="noopener">${esc(P.network.name)} ↗</a>` : esc(P.network.name)}</dd></div>` : ''}</dl></div>
<div class="pv-gl-r"><div class="pv-who-h"><span class="lbl">Who’s who for small business</span>${P.cabinetUrl ? `<a href="${href(P.cabinetUrl)}" target="_blank" rel="noopener">Full cabinet ↗</a>` : ''}</div>
${P.people.map((x) => `<a class="pv-person" href="${href(x.url)}"${ext(x.url)}><span class="avatar" aria-hidden="true">${esc(initials(x.name))}</span><span><small>${esc(x.role)}</small><strong>${esc(x.name)}</strong><span>${esc(x.title)}</span></span></a>`).join('')}</div>
</section>

${P.stats.length ? `<section class="pv-stats" aria-label="${esc(nm)} small business statistics">${P.stats.map((x) => `<div><span class="v">${esc(x.value)}</span><span class="l">${esc(x.label)}</span><span class="x">${esc(x.note)}</span></div>`).join('')}</section>
<p class="pv-src">Source: ${P.statsSource && P.statsSource.url ? `<a href="${href(P.statsSource.url)}" target="_blank" rel="noopener">${esc(P.statsSource.text)}</a>` : 'Innovation, Science and Economic Development Canada'}.</p>` : ''}

<section class="pv-block prose pv-about">${P.aboutHtml}</section>

<section class="pv-block" id="start-guide" aria-labelledby="pv-st">${eyebrow('Step-by-step guide')}<h2 id="pv-st">How to start a business in ${esc(nm)}</h2>
<ol class="pv-steps">${P.steps.map((x, i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p>${x.url ? `<a href="${href(x.url)}" target="_blank" rel="noopener">${esc(x.linkText || 'Official site')} ↗</a>` : ''}</div></li>`).join('')}</ol></section>

${P.watch.length ? `<section class="pv-watch" id="what-to-watch" aria-labelledby="pv-w"><h2 id="pv-w">What to watch in ${esc(nm)}</h2><ol>${P.watch.map((w, i) => `<li><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p>${esc(w)}</p></li>`).join('')}</ol></section>` : ''}

<div class="pv-groups">${P.groups.map((g, gi) => `<section class="pv-group"${gi === fundingGroup ? ' id="funding"' : ''} aria-label="${esc(g.title)}"><h2>${esc(g.title)}</h2>${g.links.map((l) => `<a href="${href(l.url)}" target="_blank" rel="noopener"><span><strong>${esc(l.name)}</strong><small>${esc(l.desc)}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</section>`).join('')}</div>
${fundingGroup < 0 ? '<span id="funding"></span>' : ''}
${programs(P)}
${posts.length ? `<section class="pv-block" aria-labelledby="pv-ls">${eyebrow('From the magazine')}<h2 id="pv-ls">Startup Growth stories from ${esc(nm)}</h2><div class="lst-grid">${posts.map(lcard).join('')}</div></section>` : ''}
<p class="pv-rev">${esc(P.reviewed)}</p>
<div class="pv-cta"><a class="pv-cta-a" href="/tools/funding-finder/"><span class="lbl">Funding finder</span><strong>Grants and financing for ${esc(nm)}</strong><span class="more">See programs →</span></a>
<div class="pv-cta-b"><strong>${esc(nm)} deadlines in your inbox</strong><p>The Founder Brief flags CRA and provincial dates for where you operate.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div></div>
</div></div>`
}

const photo = (P: ProvinceCard) => (P.photo ? `<img src="${esc(P.photo.src)}" alt="" loading="lazy">` : '')
const fv = (P: ProvinceCard, i: number) => P.facts[i]?.value || '—'

export function provinces(d: ProvincesData) {
  const items = d.items
  return `<section class="pvx-hero"><div class="wrap pvx-hero-in">
<div class="pvx-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Provinces</span></nav>${eyebrow('Where you build', true)}
<h1>Business in your <span>province</span></h1>
<p>Sales tax, workers’ compensation, payroll tax, registration and funding: what founders need to know, tracked for all ${items.length} provinces and territories.</p>
<div class="pvx-jump">${REGIONS.map((r) => `<a href="#rg-${r.toLowerCase()}">${r}</a>`).join('')}</div>
<ul class="pvx-stats"><li><strong>${items.length}</strong><span>provinces &amp; territories</span></li>${d.businesses ? `<li><strong>${esc(d.businesses)}</strong><span>small employer businesses in Canada</span></li>` : ''}</ul></div>
<div class="pvx-mosaic" aria-hidden="true">${items.filter((P) => P.photo).slice(0, 5).map((P) => `<span>${photo(P)}<b>${esc(P.name)}</b></span>`).join('')}</div>
</div></section>

${REGIONS.map((r, ri) => { const list = items.filter((P) => P.region === r); return list.length ? `<section class="pvx-region${ri % 2 ? ' band' : ''}" id="rg-${r.toLowerCase()}" aria-labelledby="rgh-${r.toLowerCase()}"><div class="wrap">
<div class="pvx-rh">${eyebrow(r === 'North' ? 'The territories' : 'Region')}<h2 id="rgh-${r.toLowerCase()}">${esc(r === 'Central' ? 'Central Canada' : r === 'West' ? 'West Coast' : r === 'North' ? 'The North' : r)}</h2><span class="pvx-count">${list.length} ${list.length === 1 ? 'guide' : 'guides'}</span></div>
<div class="pvx-grid">${list.map((P) => `<a class="pvx-card" href="/provinces/${P.slug}/"><span class="pvx-img">${photo(P)}<span class="pvx-code">${esc(P.code)}</span></span><span class="pvx-body"><span class="pvx-name">${provinceIcon(P)}<strong>${esc(P.name)}</strong></span><span class="pvx-tag">${esc(trunc(P.tagline, 120))}</span><span class="pvx-facts"><span><small>Sales tax</small>${esc(fv(P, 0))}</span><span><small>Workers’ comp</small>${esc(fv(P, 1))}</span></span><span class="pvx-go">Read the guide <span aria-hidden="true">→</span></span></span></a>`).join('')}</div>
</div></section>` : ''; }).join('')}

<section class="wrap pvx-compare" aria-labelledby="cmp-h">${eyebrow('Compare')}<h2 id="cmp-h">Taxes and registration at a glance</h2>
<div class="pvx-table-wrap"><table class="pvx-table"><thead><tr><th scope="col">Province or territory</th><th scope="col">Sales tax</th><th scope="col">Workers’ comp</th><th scope="col">Payroll tax</th><th scope="col">Register with</th></tr></thead><tbody>
${items.map((P) => `<tr><th scope="row"><a href="/provinces/${P.slug}/">${esc(P.name)}</a></th><td>${esc(fv(P, 0))}</td><td>${esc(fv(P, 1))}</td><td>${esc(fv(P, 2))}</td><td>${esc(fv(P, 3))}</td></tr>`).join('')}
</tbody></table></div>
<p class="meta" style="margin-top:12px">Rates and programs change. Each guide links to the official source; confirm before you file or apply.</p></section>

<section class="wrap pv-cta" style="padding-bottom:72px"><a class="pv-cta-a" href="/tools/funding-finder/"><span class="lbl">Funding finder</span><strong>Grants and financing for Canadian startups</strong><span class="more">See programs →</span></a>
<div class="pv-cta-b"><strong>Provincial deadlines in your inbox</strong><p>The Founder Brief flags CRA and provincial dates for where you operate.</p><a class="btn btn-red" href="/subscription/">Subscribe free</a></div></section>`
}
