import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { getChrome } from '@/lib/cms'
import { ld, NOINDEX, SITE_NAME, SITE_URL } from '@/lib/seo'

import './site.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: '%s | Startup Growth' },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' }, apple: '/apple-touch-icon.png' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.split(',').map((v) => v.trim()) } } : {}),
}
export const viewport: Viewport = { themeColor: '#111114', width: 'device-width', initialScale: 1 }

const GA_ID = (process.env.GA_ID || '').trim()
const PIXEL_ID = (process.env.META_PIXEL_ID || '').trim()

export default async function RootLayout({ children }: { children: ReactNode }) {
  const c = await getChrome()
  const org = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    '@id': `${SITE_URL}/#org`,
    name: SITE_NAME,
    alternateName: 'Startup Growth',
    url: `${SITE_URL}/`,
    slogan: 'Canada’s Premier Startup & Scale-Up Magazine',
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/logo-dark.png`, width: 313, height: 120 },
    areaServed: { '@type': 'Country', name: 'Canada' },
    parentOrganization: { '@type': 'Organization', name: 'CanadianSME Small Business Magazine', url: 'https://canadiansme.ca/' },
    address: { '@type': 'PostalAddress', streetAddress: '6345 Dixie Rd, Unit 202', addressLocality: 'Mississauga', addressRegion: 'ON', addressCountry: 'CA' },
    email: c.email || undefined,
    sameAs: Object.values(c.social).filter(Boolean),
  }
  return (
    <html lang="en-CA">
      <head>
        <link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={ld(org)} />
        {children}
        <script src={`/assets/site.js?v=${process.env.ASSET_VERSION}`} defer />
        {!NOINDEX && GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});`}</Script>
          </>
        ) : null}
        {!NOINDEX && PIXEL_ID ? (
          <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(PIXEL_ID)});fbq('track','PageView');`}</Script>
        ) : null}
      </body>
    </html>
  )
}
