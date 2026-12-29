import type { NextConfig } from 'next'
import { createHash } from 'crypto'
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const dev = process.env.NODE_ENV === 'development'
const local = (process.env.CMS_URL || '').startsWith('http://localhost')

/** Browsers keep /assets/ for 30 days. This changes whenever a script changes, so visitors get the new one at once. */
const scripts = createHash('sha256')
for (const f of ['site.js', 'tools.js']) scripts.update(readFileSync(path.join(dirname, 'public/assets', f)))
const ASSET_VERSION = scripts.digest('hex').slice(0, 10)

const csp = [
  "default-src 'self'",
  // Images: any https host (Supabase Storage, the magazine reader's covers, YouTube thumbnails).
  `img-src 'self' data: https:${local || dev ? ' http://localhost:3000' : ''}`,
  "media-src 'self' https:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://connect.facebook.net https://server.fillout.com`,
  "connect-src 'self' https://server.fillout.com https://forms.canadiansme.ca https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://www.facebook.com",
  'frame-src https://read.canadiansme.ca https://forms.canadiansme.ca https://*.fillout.com https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://open.spotify.com https://player.simplecast.com https://www.podbean.com https://www.buzzsprout.com https://podcasters.spotify.com https://embed.podcasts.apple.com https://www.google.com https://www.linkedin.com https://www.facebook.com https://www.instagram.com',
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(local || dev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
]

/** CDN cache: pages 30 s (+30 s stale) so a CMS edit shows within about a minute; after a server error the CDN may keep showing the last good page for a day. */
const PAGE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=30, stale-if-error=86400'

const nextConfig: NextConfig = {
  env: { ASSET_VERSION },
  poweredByHeader: false,
  reactStrictMode: true,
  // WordPress addresses end with a slash (/my-article/); keep exactly the same ones.
  trailingSlash: true,
  transpilePackages: ['@startupgrowth/shared'],
  turbopack: { root: path.resolve(dirname, '../..') },
  images: { unoptimized: true },
  async headers() {
    const staging = process.env.SITE_NOINDEX === 'true'
    return [
      { source: '/:path*', headers: staging ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : securityHeaders },
      { source: '/:path((?!api/|_next/|assets/|search|wp-content/|images/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ]
  },
  async redirects() {
    const to = (source: string, destination: string, permanent = true) => ({ source, destination, permanent })
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.startupgrowth.ca' }], destination: 'https://startupgrowth.ca/:path*', permanent: true },
      { source: '/', has: [{ type: 'query', key: 's', value: '(?<q>.+)' }], destination: '/search/?q=:q', permanent: false },
      // WordPress address shapes Google may still have (same list as the static version had).
      to('/sitemap_index.xml', '/sitemap.xml'),
      to('/wp-sitemap.xml', '/sitemap.xml'),
      ...['post', 'page', 'category', 'post_tag', 'author'].map((x) => to(`/${x}-sitemap.xml`, '/sitemap.xml')),
      to('/feed/', '/feed.xml'),
      to('/comments/feed/', '/feed.xml'),
      to('/category/:path*/feed/', '/feed.xml'),
      to('/tag/:slug/feed/', '/feed.xml'),
      to('/author/:slug/feed/', '/feed.xml'),
      to('/page/1/', '/latest/'),
      to('/page/:n(\\d+)/', '/latest/page/:n/'),
      to('/our-authors/page/:n/', '/our-authors/'),
      to('/contact/', '/contact-us/'),
      to('/editorial-calender/', '/editorial-calendar/'),
      to('/homepage/', '/'),
      to('/home/', '/'),
      to('/:slug((?!provinces|tools|section|latest|api|assets)[^/]+)/feed/', '/:slug/'),
      to('/:slug((?!provinces|tools|section|latest|api|assets)[^/]+)/amp/', '/:slug/'),
      to('/:slug((?!provinces|tools|section|latest|api|assets)[^/]+)/embed/', '/:slug/'),
      to('/wp-admin/:path*', '/', false),
      to('/wp-login.php', '/', false),
      to('/wp-json/:path*', '/', false),
      to('/xmlrpc.php', '/', false),
    ]
  },
}

export default nextConfig
