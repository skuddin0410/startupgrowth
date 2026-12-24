'use client'

/** Shown when even the header can't load (CMS unreachable). */
export default function GlobalError() {
  return (
    <html lang="en-CA">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#111114', color: '#fff', fontFamily: 'system-ui,sans-serif', textAlign: 'center', padding: 24 }}>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-640.webp" alt="Startup Growth Magazine" width={280} height={69} />
          <p style={{ fontSize: 18 }}>We&rsquo;ll be right back. Please try again in a moment.</p>
          <button type="button" onClick={() => location.reload()} style={{ background: '#D7262E', color: '#fff', border: 0, borderRadius: 6, padding: '12px 22px', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
