import React from 'react'

/** Login-page logo: the Startup Growth Magazine logo on its dark band, as in the website header. */
export const Logo = () => (
  <div className="csme-logo">
    <span style={{ display: 'inline-block', background: '#111114', borderBottom: '3px solid #d7262e', borderRadius: 10, padding: '18px 26px' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-light.png" alt="Startup Growth Magazine" width={188} height={72} style={{ display: 'block' }} />
    </span>
    <div className="csme-logo__tag">Newsroom · Content dashboard</div>
  </div>
)

export default Logo
