import Link from 'next/link'
import React from 'react'

/** Brand block at the top of the admin sidebar: logo mark, name, and a link back to the dashboard. */
export const NavBrand = () => (
  <Link href="/admin" className="csme-nav-brand" prefetch={false} aria-label="Startup Growth CMS — dashboard">
    <span className="csme-nav-brand__mark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark.png" alt="" width={26} height={26} />
    </span>
    <span className="csme-nav-brand__text">
      <span className="csme-nav-brand__name">
        Startup <b>Growth</b>
      </span>
      <span className="csme-nav-brand__sub">Newsroom CMS</span>
    </span>
  </Link>
)

export default NavBrand
