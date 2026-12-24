import type { ReactNode } from 'react'

import { getChrome } from '@/lib/cms'
import { ld } from '@/lib/seo'
import { footer, header } from '@/templates/parts'

/**
 * Every page: header, the page itself and footer. The markup comes from src/templates (see lib/html.ts for the
 * escaping rule); /assets/site.js adds the menu, slider, ticker and form behaviour.
 */
export async function Shell({ html, active, jsonld, scripts, children }: { html: string; active?: string; jsonld?: object[]; scripts?: string[]; children?: ReactNode }) {
  const c = await getChrome()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header dangerouslySetInnerHTML={{ __html: header(c, active) }} />
      {jsonld?.length ? <script type="application/ld+json" dangerouslySetInnerHTML={ld(jsonld)} /> : null}
      <main id="main" dangerouslySetInnerHTML={{ __html: html }} />
      {children}
      <footer className="site-foot" dangerouslySetInnerHTML={{ __html: footer(c) }} />
      {scripts?.map((s) => (
        <script key={s} src={s} defer />
      ))}
    </>
  )
}
