import type { ChromeData, HomeData, Issue, ProvinceCard, Slide } from '@startupgrowth/shared'

import { count, dateRead, esc, ext, fmtDate, fmtShort, href, pic, special, trunc } from '@/lib/html'
import { cover, ctaStrip, eyebrow, kickerOf, labelOf, newsletter, sideBrief, sideTools, storyBanner, thumb, toolCards } from './parts'

const SKYLINE = '<svg class="hs-sky" aria-hidden="true" viewBox="0 0 1440 220" preserveAspectRatio="none"><path d="M0 220V170h40v-30h30v40h25v-60h35v60h20v-90h40v90h18v-40h30v40h22V95h12l6-50 6 50h12v125h20v-70h45v70h25v-110h30v110h20v-55h40v55h30V60h8V20h6l3-20 3 20h6v40h8v160h25v-80h35v80h20v-120h40v120h30v-65h28v65h22v-95h36v95h24v-45h30v45h28V80h44v140h20v-60h30v60h26v-100h34v100h24v-50h40v50h30v-85h30v85h28v-40h36v40h30v-120h40v120h24v-60h40v60H1440V220z" fill="currentColor"/></svg>';
const COVER_PLACEHOLDER = `<div class="hs-cover-ph" role="img" aria-label="Cover coming soon"><img src="/assets/logo-white.png" alt="" width="150" height="58"><span class="hs-ph-issue">Startup Growth Magazine</span><span class="hs-ph-mid">Cover<br>coming soon</span><span class="hs-ph-foot">Canada's magazine for founders</span></div>`

/** The headline with its accent words in colour. */
const headline = (s: Slide) => {
  const i = s.accent ? s.headline.toLowerCase().indexOf(s.accent.toLowerCase()) : -1
  if (i < 0) return esc(s.headline)
  const end = i + s.accent.length
  return `${esc(s.headline.slice(0, i))}<span class="hs-accent">${esc(s.headline.slice(i, end))}</span>${esc(s.headline.slice(end))}`
}

function slider(h: HomeData, c: ChromeData) {
  const n = h.slides.length
  if (!n) return ''
  const link = (l: Slide['primary'], cls: string, icon: string, hidden: boolean) => {
    if (!l) return ''
    const to = special(l.href, c)
    const label = cls === 'hs-btn' ? `${esc(l.label)} ${icon}` : `${icon}${esc(l.label)}`
    return `<a class="${cls}" href="${href(to)}"${ext(to)}${hidden ? ' tabindex="-1"' : ''}>${label}</a>`
  }
  const slides = h.slides
    .map(
      (s, i) => `<div class="hs-slide hs-${esc(s.theme)}${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}"${i === 0 ? '' : ' aria-hidden="true"'}>
${s.background ? pic(s.background, '', `class="hs-bg" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}`) : ''}
<div class="hs-glow" aria-hidden="true"></div><img class="hs-mark" src="/assets/emblem.png" alt="" aria-hidden="true">${SKYLINE}
<div class="wrap hs-inner">
<div class="hs-copy">
<p class="hs-eyebrow">${s.eyebrow.map(esc).join('<span aria-hidden="true">|</span>')}</p>
<${i === 0 ? 'h1' : 'h2'} class="hs-title">${headline(s)}</${i === 0 ? 'h1' : 'h2'}>
<span class="hs-rule" aria-hidden="true"></span>
<p class="hs-text">${esc(s.text)}</p>
<div class="hs-btns">${link(s.primary, 'hs-btn', '<span aria-hidden="true">→</span>', i > 0)}${link(s.secondary, 'hs-link', '<span class="hs-play" aria-hidden="true">›</span>', i > 0)}</div>
</div>
<div class="hs-cover">${s.cover ? `<img src="${esc(s.cover.src)}" alt="${esc(s.cover.alt || 'Magazine cover')}"${i === 0 ? '' : ' loading="lazy"'}>` : COVER_PLACEHOLDER}</div>
</div></div>`,
    )
    .join('')
  const dots = h.slides.map((_, i) => `<button type="button" class="hs-dot${i === 0 ? ' is-active' : ''}" aria-label="Show slide ${i + 1}"${i === 0 ? ' aria-current="true"' : ''} data-i="${i}"></button>`).join('')
  return `<section class="hs" aria-roledescription="carousel" aria-label="Featured" data-autoplay="${Number(h.autoplay)}">
<div class="hs-track">${slides}</div>
<div class="wrap hs-controls"><div class="hs-dots">${dots}</div><div class="hs-arrows"><button type="button" class="hs-arrow hs-prev" aria-label="Previous slide">‹</button><button type="button" class="hs-arrow hs-next" aria-label="Next slide">›</button></div></div>
</section>`
}

function topicBlock(t: HomeData['topics'][number], alt: boolean) {
  const [f, ...rest] = t.posts
  if (!f) return ''
  return `<section class="${alt ? 'band ' : ''}topic" aria-labelledby="tp-${esc(t.key)}"><div class="wrap">
<div class="topic-head">${eyebrow('Topic')}<h2 id="tp-${esc(t.key)}">${esc(t.label)}</h2></div>
<div class="topic-grid">
<article class="topic-feat"><a class="cover" href="${href(f.path)}" tabindex="-1" aria-hidden="true">${thumb(f, 0, 'large')}</a><h3><a href="${href(f.path)}">${esc(f.title)}</a></h3>${f.excerpt ? `<p>${esc(trunc(f.excerpt, 260))}</p>` : ''}<span class="meta">${dateRead(f)}</span></article>
<div class="topic-list">${rest.map((q, i) => `<article class="tl-item"><a class="tl-thumb" href="${href(q.path)}" tabindex="-1" aria-hidden="true">${thumb(q, i + 1)}</a><div><h3><a href="${href(q.path)}">${esc(q.title)}</a></h3>${q.excerpt ? `<p>${esc(trunc(q.excerpt, 150))}</p>` : ''}<span class="meta">${dateRead(q)}</span></div></article>`).join('')}
<a class="btn btn-ink topic-all" href="/section/${esc(t.key)}/">All ${esc(t.label)} coverage <span aria-hidden="true">→</span></a></div>
</div></div></section>`
}

const issueCard = (x: Issue) => `<a href="${href(x.url)}"${ext(x.url)} class="mag-iss"><img src="${esc(x.cover)}" alt="${esc(`Startup Growth Magazine cover, ${x.month}`)}" loading="lazy" width="90" height="116"><span><small>Issue</small>${esc(x.month || x.title)}</span></a>`
const facts = (p: ProvinceCard) => p.facts.slice(0, 3).map((f) => f.value).filter((v) => v && v !== 'None').join(', ')
export const provinceIcon = (p: ProvinceCard, cls = 'pv-ic') => (p.icon ? `<img class="${cls}" src="${esc(p.icon.src)}" alt="" width="44" height="44" loading="lazy">` : `<span class="${cls} pv-ic-txt" aria-hidden="true">${esc(p.code)}</span>`)

export function home(h: HomeData, c: ChromeData) {
  const hs = slider(h, c)
  const lead = h.lead
  const issue = c.issue
  return `${hs}
<section class="ticker" aria-label="Latest news"><div class="wrap ticker-in">
<span class="ticker-label"><span class="dot" aria-hidden="true"></span>Latest news</span>
<div class="ticker-track" tabindex="0">${h.ticker.map((p, i) => `<a class="tk-item" href="${href(p.path)}"><span class="tk-thumb">${thumb(p, i)}</span><span class="tk-text"><span class="tk-cat">${esc(labelOf(p))}</span><span class="tk-title">${esc(p.title)}</span></span></a>`).join('')}</div>
<div class="ticker-nav"><button type="button" class="tk-btn" data-dir="-1" aria-label="Scroll latest news back">‹</button><button type="button" class="tk-btn" data-dir="1" aria-label="Scroll latest news forward">›</button></div>
</div></section>

${lead ? `<section class="wrap hero" aria-label="Top stories">
<article class="hero-main"><a class="cover" href="${href(lead.path)}" tabindex="-1" aria-hidden="true">${lead.large ? pic(lead.large, '', 'fetchpriority="high"') : thumb(lead, 0)}</a><span class="kicker">${kickerOf(lead)}</span>${hs ? '<h2 class="lead-h">' : '<h1>'}<a href="${href(lead.path)}">${esc(lead.title)}</a>${hs ? '</h2>' : '</h1>'}${lead.excerpt ? `<p class="dek">${esc(trunc(lead.excerpt, 240))}</p>` : ''}<span class="meta">${lead.author ? esc(lead.author.name) + ' · ' : ''}${fmtDate(lead.iso)} · ${lead.minutes} min read</span></article>
<div class="hero-side">${h.seconds.map((p, i) => `<article class="card">${cover(p, i + 1)}<span class="kicker">${kickerOf(p)}</span><h2><a href="${href(p.path)}">${esc(p.title)}</a></h2><span class="meta">${fmtDate(p.iso)} · ${p.minutes} min read</span></article>`).join('')}</div>
</section>` : ''}

${h.interviews.posts.length ? `<section class="wrap conv" aria-labelledby="conv-h">
<div class="conv-main">
<div class="topic-head">${eyebrow('Interviews')}<h2 id="conv-h">${esc(h.interviews.title)}</h2></div>
<div class="conv-grid">${h.interviews.posts.map((p, i) => `<article class="conv-card"><a class="cover" href="${href(p.path)}" tabindex="-1" aria-hidden="true">${thumb(p, i)}</a><div class="conv-body"><h3><a href="${href(p.path)}">${esc(p.title)}</a></h3>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 150))}</p>` : ''}<div class="conv-foot"><span class="meta">Interview · ${fmtShort(p.iso)}</span><a class="btn btn-red conv-btn" href="${href(p.path)}" aria-label="${esc(`Read the interview: ${p.title}`)}">Read the interview</a></div></div></article>`).join('')}</div>
<div class="conv-more"><span>More conversations with <strong>Canadian founders and business leaders</strong>.</span><a class="btn btn-ink" href="${href(h.interviews.href)}">View all interviews <span aria-hidden="true">→</span></a></div>
</div>
<aside class="conv-side" aria-label="Founder resources">
${storyBanner(c)}
${sideBrief('Raises, funding calls and deadlines for Canadian founders, every Tuesday.')}
${sideTools()}
</aside>
</section>` : ''}

${newsletter(c)}
${h.topics.slice(0, 2).map((t, i) => topicBlock(t, i === 1)).join('\n')}

<section class="wrap sec" aria-labelledby="tools-h" style="padding-top:56px;padding-bottom:40px"><div class="sec-head"><div>${eyebrow('Free for founders')}<h2 id="tools-h" style="font-size:34px;margin-top:6px">${esc(h.tools.title)}</h2><p class="meta" style="font-size:15px;margin-top:6px">${esc(h.tools.text)}</p></div><a class="more" href="/tools/">All tools →</a></div><div class="grid-4">${toolCards()}</div></section>

${h.topics.slice(2).map((t, i) => topicBlock(t, i % 2 === 0)).join('\n')}

<section class="mag" aria-labelledby="mag-h"><div class="wrap mag-in">
<div class="mag-cover">${issue.cover ? `<img src="${esc(issue.cover)}" alt="${esc(`Startup Growth Magazine cover${issue.month ? `, ${issue.month}` : ''}`)}" loading="lazy">` : h.slides[0]?.cover ? pic(h.slides[0].cover, undefined, 'loading="lazy"') : COVER_PLACEHOLDER}</div>
<div class="mag-copy">${eyebrow('Digital edition', true)}<h2 id="mag-h">${esc(h.magazine.title)}</h2><span class="hs-rule" aria-hidden="true"></span>
<p>${esc(h.magazine.text)}</p>
<ul>${h.magazine.points.map((x) => `<li><span class="mi" aria-hidden="true">${esc(x.mark || '✦')}</span><span><strong>${esc(x.bold)}</strong> ${esc(x.text)}</span></li>`).join('')}</ul>
<div class="mag-btns"><a class="btn btn-red" href="${href(issue.url)}"${ext(issue.url)}>Read the latest issue</a><a class="btn ab-btn-ghost" href="/subscription/">Subscribe free</a></div>
${h.magazine.issues.length ? `<div class="mag-past"><span class="lbl">Recent issues</span><div class="mag-past-row">${h.magazine.issues.map(issueCard).join('')}</div></div>` : ''}
</div></div></section>

<section class="wrap explore" aria-labelledby="ex-h">
<div class="topic-head">${eyebrow('Browse')}<h2 id="ex-h">${esc(h.explore.title)}</h2><p class="meta" style="font-size:16px;max-width:620px">${esc(h.explore.text)}</p></div>
<div class="ex-grid">${h.explore.items.map((x, i) => `<a class="ex-card" href="/section/${esc(x.key)}/"><span class="ex-img">${x.latest ? thumb(x.latest, i) : ''}<span class="ex-arrow" aria-hidden="true">↗</span></span><span class="ex-count">${count(x.count, 'story', 'stories')}</span><span class="ex-name">${esc(x.label)}</span><span class="ex-desc">${esc(x.intro)}</span>${x.latest ? `<span class="ex-latest"><span>Latest</span>${esc(trunc(x.latest.title, 70))}</span>` : ''}</a>`).join('')}</div>
</section>

${h.provinces.items.length ? `<section class="band pv-home" aria-labelledby="pv-h"><div class="wrap"><div class="topic-head">${eyebrow('Where you build')}<h2 id="pv-h">${esc(h.provinces.title)} <span style="color:var(--red)">${esc(h.provinces.highlight)}</span></h2><p class="meta" style="font-size:16px;max-width:620px">${esc(h.provinces.text)}</p></div><div class="pv-grid">${h.provinces.items.map((p) => `<a class="pv-card" href="/provinces/${esc(p.slug)}/"><span class="pv-card-top">${provinceIcon(p)}<span class="pv-card-n">${esc(p.name)}</span><span class="pv-arrow" aria-hidden="true">→</span></span><span class="pv-card-x">${esc(facts(p))}</span></a>`).join('')}</div></div></section>` : ''}

<div class="wrap promo-grid">
${h.promos.map((x) => `<a class="promo ${esc(x.style)}" href="${href(x.href)}"${ext(x.href)}><span class="kicker"${x.style === 'red' ? ' style="color:#fff"' : x.style === 'ink' ? ' style="color:var(--red-on-dark)"' : ''}>${esc(x.kicker)}</span><span class="t">${esc(x.title)}</span><p>${esc(x.text)}</p>${x.style === 'paper' ? `<span class="more">${esc(x.cta)}</span>` : `<span style="font-weight:700;font-size:14px">${esc(x.cta)}</span>`}</a>`).join('\n')}
</div>
${ctaStrip(h.cta.title, h.cta.text, `<a class="btn btn-ink" href="${href(c.shareStoryUrl)}"${ext(c.shareStoryUrl)}>${esc(h.cta.button)}</a>`)}`
}
