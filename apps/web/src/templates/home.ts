import type { ChromeData, Episode, HomeData, ProvinceCard, Slide } from '@startupgrowth/shared'

import { esc, ext, fmtDate, href, pic, special, trunc } from '@/lib/html'
import { cover, eyebrow, kickerOf, newsletter, partners, thumb, toolCards } from './parts'

const SKYLINE = '<svg class="hs-sky" aria-hidden="true" viewBox="0 0 1440 220" preserveAspectRatio="none"><path d="M0 220V170h40v-30h30v40h25v-60h35v60h20v-90h40v90h18v-40h30v40h22V95h12l6-50 6 50h12v125h20v-70h45v70h25v-110h30v110h20v-55h40v55h30V60h8V20h6l3-20 3 20h6v40h8v160h25v-80h35v80h20v-120h40v120h30v-65h28v65h22v-95h36v95h24v-45h30v45h28V80h44v140h20v-60h30v60h26v-100h34v100h24v-50h40v50h30v-85h30v85h28v-40h36v40h30v-120h40v120h24v-60h40v60H1440V220z" fill="currentColor"/></svg>';
const COVER_PLACEHOLDER = `<div class="hs-cover-ph" role="img" aria-label="Cover coming soon"><img src="/assets/logo-white.png" alt="" width="150" height="58"><span class="hs-ph-issue">Startup Growth Magazine</span><span class="hs-ph-mid">Cover<br>coming soon</span><span class="hs-ph-foot">Canada's magazine for founders</span></div>`

/** The headline with its accent words in colour. */
const headline = (s: Slide) => {
  const i = s.accent ? s.headline.toLowerCase().indexOf(s.accent.toLowerCase()) : -1
  if (i < 0) return esc(s.headline)
  const end = i + s.accent.length
  return `${esc(s.headline.slice(0, i))}<span class="hs-accent">${esc(s.headline.slice(i, end))}</span>${esc(s.headline.slice(end))}`
}

/** One banner: the latest issue and one message. */
function banner(s: Slide | null, c: ChromeData) {
  if (!s) return ''
  const link = (l: Slide['primary'], cls: string, label: (t: string) => string) => {
    if (!l) return ''
    const to = special(l.href, c)
    return `<a class="${cls}" href="${href(to)}"${ext(to)}>${label(esc(l.label))}</a>`
  }
  return `<section class="hs" aria-label="Latest issue"><div class="hs-track"><div class="hs-slide hs-${esc(s.theme)} is-active">
${s.background ? pic(s.background, '', 'class="hs-bg" fetchpriority="high"') : ''}
<div class="hs-glow" aria-hidden="true"></div><img class="hs-mark" src="/assets/emblem.png" alt="" aria-hidden="true">${SKYLINE}
<div class="wrap hs-inner">
<div class="hs-copy">
<p class="hs-eyebrow">${s.eyebrow.map(esc).join('<span aria-hidden="true">|</span>')}</p>
<h1 class="hs-title">${headline(s)}</h1>
<span class="hs-rule" aria-hidden="true"></span>
<p class="hs-text">${esc(s.text)}</p>
<div class="hs-btns">${link(s.primary, 'hs-btn', (t) => `${t} <span aria-hidden="true">→</span>`)}${link(s.secondary, 'hs-link', (t) => `<span class="hs-play" aria-hidden="true">›</span>${t}`)}</div>
</div>
<div class="hs-cover">${s.cover ? `<img src="${esc(s.cover.src)}" alt="${esc(s.cover.alt || 'Magazine cover')}">` : COVER_PLACEHOLDER}</div>
</div></div></div></section>`
}

export const provinceIcon = (p: ProvinceCard, cls = 'pv-ic') => (p.icon ? `<img class="${cls}" src="${esc(p.icon.src)}" alt="" width="44" height="44" loading="lazy">` : `<span class="${cls} pv-ic-txt" aria-hidden="true">${esc(p.code)}</span>`)

/** Latest episode: who is talking, a play button that starts the player here, and a way to become a guest. */
function episode(e: Episode, c: ChromeData) {
  const who = (label: string, name: string, role = '') => (name ? `<div><dt>${label}</dt><dd><strong>${esc(name)}</strong>${role ? `<span>${esc(role)}</span>` : ''}</dd></div>` : '')
  return `<section class="hm-pod" aria-labelledby="pod-h"><div class="wrap hm-pod-in">
<a class="pd-feat-img" href="${href(e.path)}" tabindex="-1" aria-hidden="true">${thumb(e, 0, 'large')}</a>
<div class="hm-pod-txt">${eyebrow('Podcast · Latest episode', true)}<h2 id="pod-h"><a href="${href(e.path)}">${esc(e.title)}</a></h2>
<dl class="hm-who">${who('Guest', e.guest, e.guestRole)}${who('Host', e.host)}</dl>
<span class="meta">${fmtDate(e.iso)}</span>
<div class="pd-btns">${e.player ? `<button type="button" class="btn btn-red" data-player="${href(e.player)}" data-title="${esc(e.title)}">▶ Play episode</button>` : `<a class="btn btn-red" href="${href(e.path)}">▶ Play episode</a>`}<a class="btn pv-ghost" href="${href(c.guestUrl)}"${ext(c.guestUrl)}>Be a guest</a></div>
<div class="hm-player" hidden></div>
<a class="hm-pod-all" href="/podcast/">All episodes →</a></div>
</div></section>`
}

/** Homepage, in the order the team agreed on 29 December 2026. Keep it short: about half the length it had before. */
export function home(h: HomeData, c: ChromeData) {
  const hs = banner(h.hero, c)
  const link = (to: string, t: string, x: string) => `<a class="hm-link" href="${to}"><span><strong>${t}</strong><small>${x}</small></span><span aria-hidden="true">→</span></a>`
  return `${hs}
${h.stories.length ? `<section class="wrap hm-sec" aria-labelledby="top-h">
<div class="sec-head"><${hs ? 'h2' : 'h1'} id="top-h">Top stories</${hs ? 'h2' : 'h1'}><a class="more" href="/latest/">All stories →</a></div>
<div class="hm-3">${h.stories.map((p, i) => `<article class="card">${cover(p, i)}<span class="kicker">${kickerOf(p)}</span><h3><a href="${href(p.path)}">${esc(p.title)}</a></h3><span class="meta">${fmtDate(p.iso)} · ${p.minutes} min read</span></article>`).join('')}</div>
<div class="hm-links">${link('/topics/', 'Browse by topic', 'Funding, startups, founders and more')}${link('/provinces/', 'Find your province', 'Taxes, programs and local stories')}</div>
</section>` : ''}
${h.podcast ? episode(h.podcast, c) : ''}
<section class="wrap hm-sec" aria-labelledby="tools-h"><div class="sec-head"><div>${eyebrow('Free for founders')}<h2 id="tools-h">${esc(h.tools.title)}</h2></div><a class="more" href="/tools/">All tools →</a></div><div class="hm-tools">${toolCards()}</div></section>
<section class="band hm-vis" aria-labelledby="vis-h"><div class="wrap hm-sec">
<div class="hm-vis-top"><div>${eyebrow('For founders and patrons')}<h2 id="vis-h">${esc(h.visible.title)}</h2><p>${esc(h.visible.text)}</p></div>
<div class="hm-btns"><a class="btn btn-red" href="${href(c.shareStoryUrl)}"${ext(c.shareStoryUrl)}>Share your story</a><a class="btn btn-ink" href="/become-a-patron/">Become a Patron</a></div></div>
${h.visible.items.length ? `<ul class="hm-chan">${h.visible.items.map((x) => `<li><strong>${esc(x.title)}</strong><span>${esc(x.text)}</span></li>`).join('')}</ul>` : ''}
</div></section>
${h.interviews.posts.length ? `<section class="wrap hm-sec" aria-labelledby="conv-h">
<div class="sec-head"><div>${eyebrow('Interviews')}<h2 id="conv-h">${esc(h.interviews.title)}</h2></div><a class="more" href="${href(h.interviews.href)}">All interviews →</a></div>
<div class="hm-2">${h.interviews.posts.map((p, i) => `<article class="card">${cover(p, i)}<h3><a href="${href(p.path)}">${esc(p.title)}</a></h3>${p.excerpt ? `<p>${esc(trunc(p.excerpt, 120))}</p>` : ''}<span class="meta">${fmtDate(p.iso)}</span></article>`).join('')}</div>
</section>` : ''}
${newsletter(c)}
${partners(c)}`
}
