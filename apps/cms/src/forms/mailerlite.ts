/**
 * Newsletter sign-ups go to the existing "Startup Growth" group in MailerLite (account "Canadian Sme"), through the
 * public address of its form "Startup Growth Contact Form". That address is printed in the form's own HTML code, so no
 * API key or other secret is involved, and MailerLite decides the group: nothing is created here.
 * The form has double opt-in, so MailerLite emails a confirmation link first (CASL).
 *
 * MAILERLITE_FORM_URL replaces the address; "off" stops sending. Never throws: the sign-up is already saved in the CMS.
 */
export const MAILERLITE_FORM = 'https://assets.mailerlite.com/jsonp/2159844/forms/202022583448634691/subscribe'

export function mailerliteFormUrl(raw = process.env.MAILERLITE_FORM_URL): string | null {
  const v = (raw || '').trim()
  if (v.toLowerCase() === 'off') return null
  const url = v || MAILERLITE_FORM
  return /^https:\/\/assets\.mailerlite\.com\/jsonp\/\d+\/forms\/\d+\/subscribe$/.test(url) || /^http:\/\/localhost:\d+\//.test(url) ? url : null
}

export type ListResult = { accepted: boolean; status: string }

export async function mailerliteSubscribe(p: { email: string; first?: string; last?: string }, url = mailerliteFormUrl(), send: typeof fetch = fetch): Promise<ListResult> {
  if (!url) return { accepted: false, status: 'MailerLite: off' }
  const form = new URLSearchParams({ 'fields[email]': p.email, 'ml-submit': '1', anticsrf: 'true' })
  if (p.first) form.set('fields[name]', p.first.slice(0, 80))
  if (p.last) form.set('fields[last_name]', p.last.slice(0, 80))
  try {
    const res = await send(url, { method: 'POST', body: form, headers: { accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(8_000) })
    const json = (await res.json().catch(() => null)) as { success?: boolean; errors?: unknown; message?: unknown } | null
    if (res.ok && json?.success === true) return { accepted: true, status: 'MailerLite: accepted (Startup Growth), waiting for the reader to confirm by email' }
    const why = json?.errors || json?.message
    return { accepted: false, status: `MailerLite: NOT added (${res.status}${why ? `, ${JSON.stringify(why).slice(0, 120)}` : ''})` }
  } catch (e) {
    return { accepted: false, status: `MailerLite: NOT added (${(e as Error).name})` }
  }
}
