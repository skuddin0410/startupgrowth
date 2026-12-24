import type { ChromeData, PostData } from '@startupgrowth/shared'

import { esc, fmtDate, href, initials, pic, trunc } from '@/lib/html'
import { SITE_URL } from '@/lib/seo'
import { eyebrow, labelOf, newsletter, sideBrief, sideTools, storyBanner, thumb } from './parts'

const ICON = {
  linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21h-4z"/>',
  x: '<path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.17h1.7L7.4 4.74H5.58z"/>',
  facebook: '<path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46H16.6V4.46A21 21 0 0 0 14.3 4.3c-2.28 0-3.8 1.39-3.8 3.94v2.26H8v3h2.5V21z"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/>',
  mail: '<path d="M3 5h18v14H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};
const svg = (k: keyof typeof ICON) => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">${ICON[k]}</svg>`

/** The section (or category) an article sits under in the breadcrumb. */
export const crumbOf = (p: PostData['post']) =>
  p.section ? { label: p.section.label, href: `/section/${p.section.key}/` } : p.cat ? { label: p.cat.name, href: `/category/${p.cat.path}/` } : { label: 'Stories', href: '/latest/' }

export function article({ post: p, related, recent }: PostData, c: ChromeData) {
  const url = SITE_URL + p.path
  const share = esc(encodeURIComponent(url))
  const st = esc(encodeURIComponent(p.title))
  const crumb = crumbOf(p)
  const author = p.author?.name || 'Startup Growth'
  const byline = p.author?.slug ? `<a href="/author/${esc(p.author.slug)}/">${esc(author)}</a>` : esc(author)
  const avatar = (cls: string, size: number) => (p.authorPhoto ? `<img class="${cls}" src="${esc(p.authorPhoto.src)}" alt="" loading="lazy" style="object-fit:cover;flex:none;width:${size}px;height:${size}px">` : `<span class="${cls}" aria-hidden="true">${esc(initials(author))}</span>`)
  return `<div class="wrap ar">
<nav class="ar-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="${href(crumb.href)}">${esc(crumb.label)}</a><span aria-hidden="true">/</span><span>${esc(trunc(p.title, 60))}</span></nav>
<div class="ar-grid">
<article class="ar-main">
<header class="ar-head">
<a class="ar-pill" href="${href(crumb.href)}">${esc(p.kicker || crumb.label)}</a>
<h1>${esc(p.title)}</h1>
<div class="ar-meta">
<div class="ar-by">${avatar('avatar ar-av', 44)}<div><span class="ar-author">${byline}</span><span class="meta">Published <time datetime="${esc(p.iso)}">${fmtDate(p.iso)}</time> · ${p.minutes} min read</span></div></div>
<div class="ar-share"><span>Share</span><a href="https://www.linkedin.com/sharing/share-offsite/?url=${share}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${svg('linkedin')}</a><a href="https://twitter.com/intent/tweet?url=${share}&amp;text=${st}" target="_blank" rel="noopener" aria-label="Share on X">${svg('x')}</a><a href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener" aria-label="Share on Facebook">${svg('facebook')}</a><a href="https://wa.me/?text=${st}%20${share}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${svg('whatsapp')}</a><a href="mailto:?subject=${st}&amp;body=${share}" aria-label="Share by email">${svg('mail')}</a><button type="button" class="copy-link" data-url="${esc(url)}" aria-label="Copy link">${svg('link')}</button></div>
</div>
</header>
${p.large ? `<figure class="ar-figure">${pic(p.large, undefined, 'fetchpriority="high"')}${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>` : ''}
${p.lead ? `<p class="ar-dek">${esc(p.lead)}</p>` : ''}
${p.keyPoints.length ? `<div class="box ar-key"><span class="lbl">Key points</span><ul>${p.keyPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>` : ''}
<div class="prose ar-prose">${p.html}</div>
${p.tags.length ? `<div class="tagline-row">${p.tags.map((t) => `<a href="${href(t.href)}">${esc(t.name)}</a>`).join('')}</div>` : ''}
${p.sources ? `<div class="small ar-sources"><strong>Sources</strong><br>${esc(p.sources)}</div>` : ''}
${p.author ? `<div class="author-box">${avatar('avatar', 46)}<div style="display:flex;flex-direction:column;gap:2px"><span class="meta" style="font-size:12px;text-transform:uppercase;letter-spacing:.1em">Written by</span><span style="font-weight:700">${byline}</span>${p.authorBio ? `<span class="meta" style="font-size:14px">${esc(p.authorBio)}</span>` : ''}</div></div>` : ''}
</article>
<aside class="ar-side" aria-label="More from Startup Growth">
${storyBanner(c)}
${sideTools('Built for Canadian rules and rates')}
${sideBrief('Practical insight for Canadian founders, every Tuesday.')}
<div class="side-latest"><span class="lbl">Latest</span>${recent.map((q, i) => `<a href="${href(q.path)}"><span class="tl-thumb sm">${thumb(q, i)}</span><span>${esc(trunc(q.title, 80))}</span></a>`).join('')}</div>
</aside>
</div>
</div>
${related.length ? `<section class="related" aria-labelledby="rel-h"><div class="wrap"><div class="topic-head">${eyebrow('Keep reading')}<h2 id="rel-h">Related stories</h2></div><div class="rel-grid">${related.map((q, i) => `<article class="rel-card"><a class="cover" href="${href(q.path)}" tabindex="-1" aria-hidden="true">${thumb(q, i)}</a><div class="in"><span class="kicker">${esc(labelOf(q))}</span><h3><a href="${href(q.path)}">${esc(q.title)}</a></h3></div></article>`).join('')}</div></div></section>` : ''}
${newsletter(c, true)}`
}
