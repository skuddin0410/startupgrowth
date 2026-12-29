import type { AboutData, AuthorsData, ChromeData, ContactData, ListData, PageData, PatronData, Person, PodcastData, TeamData, TopicsData } from '@startupgrowth/shared'

import { count, esc, ext, fmtDate, href, initials, pic, tel, trunc } from '@/lib/html'
import { crumbBar, eyebrow, ICON_SEARCH, lcard, newsletter, pageHead, pager, partners, rowItem, thumb } from './parts'

const avatar = (x: Person, cls = 'tm-av') => (x.photo ? `<img class="${cls}" src="${esc(x.photo.src)}" alt="${esc(x.name)}" loading="lazy">` : `<span class="${cls}" aria-hidden="true">${esc(initials(x.name))}</span>`)

/* ---------- lists: section, category, tag, author, all stories ---------- */
const KICKER = { section: 'Section', category: 'Category', tag: 'Tag', author: 'Author', latest: 'All stories', search: 'Search' }
export function list(d: ListData) {
  const from = (d.page - 1) * 12 + 1
  const li = (x: { href: string; name: string; count: number }) => `<a href="${href(x.href)}"${x.href === d.basePath ? ' class="on" aria-current="page"' : ''}><span>${esc(x.name)}</span><small>${x.count}</small></a>`
  return `${d.kind === 'latest' ? crumbBar([d.title]) : crumbBar(['Latest', '/latest/'], [d.title])}
<section class="wrap lst-head">${d.kind === 'author' ? `<span class="lst-av" aria-hidden="true">${esc(initials(d.title))}</span>` : ''}<div class="lst-head-txt">${eyebrow(KICKER[d.kind])}<h1>${esc(d.title)}</h1><p>${d.intro ? esc(trunc(d.intro, 420)) + ' ' : ''}${count(d.total, 'article', 'articles')}, newest first.${d.page > 1 ? ` Page ${d.page} of ${d.totalPages}.` : ''}</p></div>
<form class="lst-search" action="/search/" role="search"><label class="sr-only" for="lsq">Search all articles</label><input id="lsq" type="search" name="q" placeholder="Search all articles" autocomplete="off"><button type="submit" aria-label="Search">${ICON_SEARCH}</button></form></section>
<div class="wrap lst"><aside class="lst-side" aria-label="Browse articles"><div class="lst-side-in"><span class="lbl">Sections</span>${li({ href: '/latest/', name: 'All articles', count: d.side.all })}<span class="sep" aria-hidden="true"></span>${d.side.sections.map(li).join('')}<span class="lbl" style="margin-top:14px">Categories</span>${d.side.categories.map(li).join('')}<span class="lbl" style="margin-top:14px">Provinces</span><a href="/provinces/"><span>All provinces &amp; territories</span><small>13</small></a></div></aside><div class="lst-main"><div class="lst-grid">${d.posts.map(lcard).join('') || '<div class="empty">No stories here yet.</div>'}</div>
<div class="lst-foot"><span>Showing <strong>${d.total ? from : 0}–${from - 1 + d.posts.length}</strong> of ${d.total}</span>${pager(d.basePath, d.page, d.totalPages)}</div></div></div>`
}

/** Full-text search, answered by the CMS. */
export const search = (d: ListData | null, q: string) =>
  pageHead(
    'Search',
    '',
    '',
    `<form class="search-box" role="search" action="/search/"><label for="q" class="skip">Search articles</label><input id="q" name="q" type="search" value="${esc(q)}" placeholder="Search stories, founders, topics…"${q ? '' : ' autofocus'} autocomplete="off"></form><span class="owner" id="search-count" aria-live="polite">${d ? count(d.total, 'result', 'results') : 'Type a word and press Enter.'}</span>`,
  ) +
  `<div class="wrap archive"><div class="list" id="search-results">${d ? d.posts.map(rowItem).join('') || '<div class="empty">No articles match. Try fewer or different words.</div>' : ''}</div>${d ? pager('/search/', d.page, d.totalPages, `q=${esc(encodeURIComponent(q))}`) : ''}</div>`

export const notFoundPage = () =>
  pageHead('Page not found', 'That page has moved or no longer exists. Try a search, or start from the latest stories.', '', '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px"><a class="btn btn-red" href="/search/">Search</a><a class="btn btn-line" href="/latest/">Latest stories</a></div>')

/* ---------- text pages ---------- */
const prose = (html: string) => (html ? `<div class="a-body" style="padding-top:40px"><div class="prose">${html}</div></div>` : '')
export const textPage = ({ page: p }: PageData) => pageHead(p.title, p.intro) + prose(p.html)
export const subscribe = (d: PageData | null, c: ChromeData) => pageHead(d?.page.title || 'Subscribe', d?.page.intro, 'Subscribe') + newsletter(c, true) + prose(d?.page.html || '')

export const about = (a: AboutData, c: ChromeData) => `
<section class="ab-hero"><div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>About us</span></nav>
<span class="kicker" style="color:var(--red-on-dark)">About Startup Growth</span>
<h1>${esc(a.headline)}</h1>
<p class="ab-intro">${esc(a.intro)}</p>
<ul class="ab-channels" aria-label="Where you'll find us">${a.channels.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<div class="ab-ctas"><a class="btn btn-red" href="/subscription/">Subscribe free</a><a class="btn ab-btn-ghost" href="${href(c.shareStoryUrl)}">Share your story</a></div>
</div></section>

<section class="wrap ab-what" aria-labelledby="ab-what-h">
<div class="ab-what-text"><span class="kicker">Who we are</span><h2 id="ab-what-h">${esc(a.what.heading)}</h2>${a.what.paragraphs.map((t, i) => `<p${i === 0 ? ' class="ab-lead"' : ''}>${esc(t)}</p>`).join('')}
<p class="ab-family">Part of the <strong>CanadianSME</strong> family of publications.</p></div>
<figure class="ab-what-img"><img src="${esc(a.what.img?.src)}" alt="Startup Growth Magazine" loading="lazy"></figure>
</section>

<section class="band" aria-labelledby="ab-aud-h"><div class="wrap ab-sec">
<div class="sec-head"><div><span class="kicker">Our readers</span><h2 id="ab-aud-h">${esc(a.audience.heading)}</h2></div></div>
<div class="ab-aud">${a.audience.items.map(({ title: t, text: d }) => `<div class="ab-aud-card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="wrap ab-why" aria-labelledby="ab-why-h">
<div class="ab-why-quote"><span class="kicker">${esc(a.why.heading)}</span><blockquote id="ab-why-h">${esc(a.why.quote)}</blockquote></div>
<div class="ab-why-text">${a.why.paragraphs.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
</section>

<section class="band-ink" aria-labelledby="ab-offer-h"><div class="wrap ab-sec">
<div><span class="kicker" style="color:var(--red-on-dark)">For founders</span><h2 id="ab-offer-h" style="font-size:36px;margin-top:6px">${esc(a.offer.heading)}</h2></div>
<div class="ab-offer">${a.offer.items.map(({ title: t, text: d }, i) => `<div class="ab-offer-item"><span class="ab-num" aria-hidden="true">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
<a class="ab-offer-item ab-offer-cta" href="/tools/"><h3>Founder tools</h3><p>Federal Funding Finder, deadlines, SR&amp;ED and runway calculators, free for every founder.</p><span class="more" style="color:#fff">Open the tools →</span></a></div>
</div></section>

<section class="wrap ab-letter" aria-labelledby="ab-letter-h">
<figure class="ab-letter-photo"><img src="${esc(a.letter.img?.src)}" alt="${esc(a.letter.name)}" loading="lazy"><figcaption><strong>${esc(a.letter.name)}</strong><span>${esc(a.letter.role)}</span></figcaption></figure>
<div class="ab-letter-text"><span class="kicker">From the editor</span><h2 id="ab-letter-h">${esc(a.letter.heading)}</h2>
${a.letter.paragraphs.map((t, i) => `<p${i === 0 ? ' class="ab-dear"' : ''}>${esc(t)}</p>`).join('')}
<p class="ab-sign">${esc(a.letter.signoff)}<br><strong>${esc(a.letter.name)}</strong><br><span>${esc(a.letter.role)}</span></p></div>
</section>

<section class="band" aria-labelledby="ab-team-h"><div class="wrap ab-sec">
<div class="sec-head"><div><span class="kicker">The people behind the magazine</span><h2 id="ab-team-h">Meet the team</h2></div><a class="more" href="/our-authors/">Our authors →</a></div>
<div class="ab-team">${a.team.map((m) => `<div class="ab-member"><div class="ab-photo">${m.photo ? `<img src="${esc(m.photo.src)}" alt="${esc(m.name)}" loading="lazy">` : `<span class="avatar">${esc(initials(m.name))}</span>`}</div><h3>${esc(m.name)}</h3><span>${esc(m.role)}</span></div>`).join('')}</div>
</div></section>

${partners(c)}
${newsletter(c)}
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something in Canada? Tell us.</h2><p>Founders pitch their story, raise or milestone to our editors. We read every one.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-ink" href="${href(c.shareStoryUrl)}">Share your story</a><a class="btn btn-line" href="/contact-us/">Contact us</a></div></div></section>`

export function team(d: TeamData) {
  const L = d.leader
  return `<section class="tm-hero"><div class="wrap tm-hero-in"><div class="tm-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/about-us/">About</a><span aria-hidden="true">/</span><span>Our team</span></nav>${eyebrow('Our team', true)}<h1>The people behind <span>Startup Growth</span></h1><p>${esc(d.intro)}</p><div class="tm-btns"><a class="btn btn-red" href="/contact-us/">Contact the team →</a><a class="btn pv-ghost" href="/about-us/">About Startup Growth</a></div></div>
<div class="tm-tiles" aria-hidden="true"><span class="t1"><img src="/assets/logo-white.png" alt="" width="150" height="58"><b>Magazine</b></span><span class="t2"><b>Podcast</b><i>Founders, in their own words</i></span><span class="t3"><b>Awards</b><i>Startup Growth Awards</i></span></div></div></section>
<section class="wrap tm-lead" aria-labelledby="tm-l">${avatar(L, 'tm-lead-av')}<div>${eyebrow(L.role)}<h2 id="tm-l">${esc(L.name)}</h2><p>${esc(L.bio)}</p><div class="tm-links"><a href="mailto:${esc(L.email)}">✉ ${esc(L.email)}</a><a href="${tel(L.phone)}">☏ ${esc(L.phone)}</a></div></div></section>
<section class="band" aria-labelledby="tm-m"><div class="wrap" style="padding-top:64px;padding-bottom:64px"><div class="topic-head">${eyebrow('Meet the team')}<h2 id="tm-m">Here to help Canadian founders grow</h2></div>
<div class="tm-grid">${d.members.map((m) => `<div class="tm-card">${avatar(m)}<strong>${esc(m.name)}</strong><span class="meta">${esc(m.role || 'Startup Growth team')}</span>${m.email ? `<a href="mailto:${esc(m.email)}">${esc(m.email)}</a>` : ''}${m.phone ? `<a href="${tel(m.phone)}">${esc(m.phone)}</a>` : ''}${m.author ? `<a href="/author/${esc(m.author.slug)}/">${count(m.author.count, 'story', 'stories')} →</a>` : ''}</div>`).join('')}</div></div></section>
<section class="wrap" style="padding-top:64px;padding-bottom:24px" aria-labelledby="tm-r"><div class="topic-head">${eyebrow('Get in touch')}<h2 id="tm-r">Reach the right team</h2><p class="meta" style="font-size:16px">Tell us what you need and we will connect you with the right person.</p></div>
<div class="tm-routes">${d.routes.map((r) => `<div class="tm-route"><span class="kicker">${esc(r.kicker)}</span><strong>${esc(r.title)}</strong><p>${esc(r.text)}</p><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></div>`).join('')}</div></section>
${d.contributors.length ? `<section class="wrap" style="padding-top:48px;padding-bottom:24px" aria-labelledby="tm-c"><div class="sec-head"><div>${eyebrow('Contributors')}<h2 id="tm-c" style="font-size:34px;margin-top:6px">Writers who cover Canada’s startups</h2></div><a class="more" href="/our-authors/">All authors →</a></div>
<div class="tm-contrib">${d.contributors.map((a) => `<a href="/author/${esc(a.slug)}/"><span class="avatar" aria-hidden="true">${esc(initials(a.name))}</span><span><strong>${esc(a.name)}</strong><small>${count(a.count, 'story', 'stories')}</small></span></a>`).join('')}</div></section>` : ''}
<section class="wrap" style="padding-top:48px;padding-bottom:64px" aria-labelledby="tm-e"><div class="topic-head">${eyebrow('Meet us in person')}<h2 id="tm-e">Where to find the team</h2></div>
<div class="tm-events">${d.events.map((e) => `<a class="tm-event" href="${href(e.url)}"${/^https?:/.test(e.url) ? ' target="_blank" rel="noopener"' : ''}><span class="kicker">${esc(e.kicker)}</span><span class="meta">${esc(e.where)}</span><strong>${esc(e.name)}</strong><p>${esc(e.text)}</p><span class="more">${esc(e.label)} ${/^https?:/.test(e.url) ? '↗' : '→'}</span></a>`).join('')}</div></section>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Want to work with us?</h2><p>Write for Startup Growth, be a podcast guest, or reach Canada’s founders with your brand.</p></div><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-ink" href="/contact-us/">Contact the team →</a><a class="btn btn-line" href="mailto:${esc(d.routes.find((r) => /partner|advert/i.test(r.kicker + r.title))?.email || 'info@startupgrowth.ca')}">Advertise with us</a></div></div></section>`
}

export function contact(d: ContactData, c: ChromeData) {
  const mail = d.rows[d.rows.length - 1]?.email || c.email
  return `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Contact</span></nav></div></div>
<div class="wrap ct"><div class="ct-info"><h1>Contact Startup Growth</h1><p class="ct-intro">${esc(d.intro)}</p>
<dl>${d.rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></dd></div>`).join('')}
<div><dt>Phone</dt><dd>${d.phones.map((n) => `<a href="${tel(n)}">${esc(n)}</a>`).join('<br>')}</dd></div>
<div><dt>Office</dt><dd>${d.office.map(esc).join('<br>')}</dd></div></dl>
<div class="ct-more"><a href="/our-team/">Meet the team →</a><a href="${href(c.shareStoryUrl)}">Share your story →</a></div></div>
${d.filloutId ? `<div class="ct-form" aria-label="Contact form"><span class="lbl">Send us a message</span><div data-fillout-id="${esc(d.filloutId)}" data-fillout-embed-type="standard" data-fillout-inherit-parameters data-fillout-dynamic-resize data-fillout-domain="${esc(d.filloutDomain)}" style="width:100%;min-height:560px"></div>
<noscript><p>Our form needs JavaScript. Email <a href="mailto:${esc(mail)}">${esc(mail)}</a> instead.</p></noscript></div>` : ''}</div>`
}

export function ourAuthors(d: AuthorsData) {
  const [top, rest] = [d.people.slice(0, 3), d.people.slice(3)]
  return `<div class="lst-crumbs"><div class="wrap"><nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/about-us/">About</a><span aria-hidden="true">/</span><span>Our authors</span></nav></div></div>
<section class="wrap lst-head"><div class="lst-head-txt">${eyebrow('Contributors')}<h1>Our authors</h1><p>The editors, reporters and founders who write for Startup Growth: ${d.people.length} contributors and ${d.total} stories about Canada’s startups.</p></div><div class="au-head-btns"><a class="btn btn-ink" href="mailto:info@startupgrowth.ca?subject=Writing%20for%20Startup%20Growth">Write for us</a><a class="btn btn-line" href="/our-team/">Meet the team</a></div></section>
<section class="wrap au-top" aria-label="Most published">${top.map((a) => { const l = a.latest; return `<article class="au-feat"><a class="au-feat-h" href="/author/${esc(a.slug)}/"><span class="au-av au-av-lg" aria-hidden="true">${esc(initials(a.name))}</span><span><span class="kicker">${esc(a.role || 'Contributor')}</span><strong>${esc(a.name)}</strong><span class="meta">${count(a.count, 'story', 'stories')}</span></span></a>${l ? `<div class="au-latest"><span class="lbl">Latest</span><a href="${href(l.path)}">${esc(l.title)}</a><span class="meta">${fmtDate(l.iso)}</span></div>` : ''}<a class="more" href="/author/${esc(a.slug)}/">All stories by ${esc(a.name.split(' ')[0])} →</a></article>`; }).join('')}</section>
<section class="wrap au-all" aria-labelledby="au-h"><h2 id="au-h">All contributors</h2><div class="au-grid">${rest.map((a) => { const l = a.latest; return `<a class="au-card" href="/author/${esc(a.slug)}/"><span class="au-av" aria-hidden="true">${esc(initials(a.name))}</span><span class="au-txt"><strong>${esc(a.name)}</strong><span class="meta">${count(a.count, 'story', 'stories')}</span>${l ? `<span class="au-l">${esc(trunc(l.title, 80))}</span>` : ''}</span></a>`; }).join('')}</div></section>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Have expertise founders need?</h2><p>We publish practical, first-hand writing on funding, growth, hiring and building in Canada.</p></div><a class="btn btn-ink" href="mailto:info@startupgrowth.ca?subject=Writing%20for%20Startup%20Growth">Pitch an article</a></div></section>`
}

export function podcast(d: PodcastData, c: ChromeData) {
  const [f, ...more] = d.episodes
  const vids = d.videos
  const yt = d.youtube
  return `<section class="pd-hero"><div class="wrap pd-hero-in"><div class="pd-hero-txt"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Podcast</span></nav>${eyebrow('Startup Growth Podcast', true)}<h1>${esc(d.headline)}</h1><p>${esc(d.intro)}</p>
<div class="pd-btns">${f ? `<a class="btn btn-red" href="${href(f.path)}">▶ Latest episode</a>` : ''}${yt ? `<a class="btn pv-ghost" href="${href(yt)}" target="_blank" rel="noopener">Watch on YouTube ↗</a>` : ''}<a class="btn pv-ghost" href="${href(c.guestUrl)}"${ext(c.guestUrl)}>Be a guest</a></div>
<ul class="pd-facts"><li><strong>${d.episodes.length}</strong><span>episodes</span></li><li><strong>${vids.length}</strong><span>video interviews</span></li><li><strong>Free</strong><span>to watch and read</span></li></ul></div>
${d.img ? `<div class="pd-art">${pic(d.img, undefined, '')}</div>` : ''}</div></section>
${f ? `<section class="wrap pd-feat" aria-labelledby="pd-f"><a class="pd-feat-img" href="${href(f.path)}" tabindex="-1" aria-hidden="true">${thumb(f, 0, 'large')}<span class="pd-play" aria-hidden="true">▶</span></a><div>${eyebrow('Latest episode')}<h2 id="pd-f"><a href="${href(f.path)}">${esc(f.title)}</a></h2>${f.excerpt ? `<p>${esc(trunc(f.excerpt, 260))}</p>` : ''}<span class="meta">${f.author ? 'Hosted by ' + esc(f.author.name) + ' · ' : ''}${fmtDate(f.iso)}</span><a class="btn btn-ink" href="${href(f.path)}" style="align-self:flex-start">Listen and read →</a></div></section>` : ''}
${more.length ? `<section class="band"><div class="wrap" style="padding-top:56px;padding-bottom:56px"><div class="topic-head">${eyebrow('Podcast series')}<h2>More episodes</h2></div><div class="lst-grid lst-grid-4">${more.map(lcard).join('')}</div></div></section>` : ''}
${vids.length ? `<section class="wrap" style="padding-top:56px;padding-bottom:56px" aria-labelledby="pd-v"><div class="sec-head"><div>${eyebrow('Video series')}<h2 id="pd-v" style="font-size:34px;margin-top:6px">Watch the interviews</h2></div>${yt ? `<a class="more" href="${href(yt)}" target="_blank" rel="noopener">YouTube channel ↗</a>` : ''}</div>
<div class="pd-vids">${vids.map((v) => `<button type="button" class="pd-vid" data-yt="${esc(v.id)}" aria-label="${esc(v.title ? `Play video: ${v.title}` : 'Play video')}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="pd-play" aria-hidden="true">▶</span></button>`).join('')}</div></section>` : ''}
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Building something worth talking about?</h2><p>We’re always looking for Canadian founders and investors with a story to tell.</p></div><a class="btn btn-ink" href="${href(c.guestUrl)}"${ext(c.guestUrl)}>Pitch yourself as a guest</a></div></section>`
}

/** Every topic on one page; the homepage links here. */
export const topics = (d: TopicsData) => `${crumbBar(['Topics'])}
<section class="wrap explore" style="padding-top:40px"><div class="topic-head">${eyebrow('Browse')}<h1 style="font-size:clamp(32px,4.4vw,48px)">${esc(d.title)}</h1><p class="meta" style="font-size:16px;max-width:620px">${esc(d.intro)}</p></div>
<div class="ex-grid">${d.items.map((x, i) => `<a class="ex-card" href="/section/${esc(x.key)}/"><span class="ex-img">${x.latest ? thumb(x.latest, i) : ''}<span class="ex-arrow" aria-hidden="true">↗</span></span><span class="ex-count">${count(x.count, 'story', 'stories')}</span><span class="ex-name">${esc(x.label)}</span><span class="ex-desc">${esc(x.intro)}</span></a>`).join('')}</div></section>`

export function patron(d: PatronData, c: ChromeData) {
  const k = d.contact
  const mail = `mailto:${k.email || c.email}?subject=Startup%20Growth%20Patrons`
  const kit = d.mediaKitUrl ? `<a class="btn ab-btn-ghost" href="${href(d.mediaKitUrl)}"${ext(d.mediaKitUrl)}>Download the media kit</a>` : ''
  return `<section class="ab-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Become a Patron</span></nav>
<span class="kicker" style="color:var(--red-on-dark)">Startup Growth Patrons</span><h1>${esc(d.headline)}</h1><p class="ab-intro">${esc(d.intro)}</p>
<div class="ab-ctas"><a class="btn btn-red" href="${href(mail)}">Become a Patron</a>${kit}</div></div></section>
${d.stats.length ? `<section class="wrap hm-sec" aria-labelledby="pa-n"><h2 id="pa-n">Our audience</h2><div class="pa-stats">${d.stats.map((x) => `<div class="stat"><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></div>`).join('')}</div></section>` : ''}
<section class="wrap hm-sec" aria-labelledby="pa-p"><h2 id="pa-p">${esc(d.programTitle)}</h2><div class="pa-text">${d.program.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
${d.benefits.length ? `<ul class="hm-chan">${d.benefits.map((x) => `<li><strong>${esc(x.title)}</strong><span>${esc(x.text)}</span></li>`).join('')}</ul>` : ''}</section>
<section class="cta-strip"><div class="wrap"><div style="flex:1 1 520px"><h2>Talk to us</h2><p>${k.name ? `<strong>${esc(k.name)}</strong>${k.role ? `, ${esc(k.role)}` : ''}<br>` : ''}<a href="${href(mail)}">${esc(k.email || c.email)}</a>${k.phone ? ` · <a href="${tel(k.phone)}">${esc(k.phone)}</a>` : ''}</p></div><a class="btn btn-ink" href="${href(mail)}">Become a Patron</a></div></section>`
}
