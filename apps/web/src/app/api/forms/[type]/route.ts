import { FORM_TYPES, type FormType } from '@startupgrowth/shared'

import { cmsUrl } from '@/lib/cms'
import { SITE_URL } from '@/lib/seo'

/**
 * POST /api/forms/<type> — the browser posts forms here; this forwards them to the CMS with a shared
 * secret, so the CMS form endpoint is never reachable directly from the internet.
 * Checks here are a first line of defence; the CMS validates everything again and rate-limits per IP.
 */
const MAX_BYTES = 10_000
/** Forms that need the Cloudflare Turnstile check once TURNSTILE_SECRET_KEY is set (see ui/Turnstile.tsx). */
const CAPTCHA_FORMS = ['contact']

async function captchaOk(token: string, ip: string) {
  if (!token || token.length > 2048) return false
  try {
    const form = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY || '', response: token })
    if (ip) form.set('remoteip', ip)
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, cache: 'no-store', signal: AbortSignal.timeout(8_000) })
    const j = (await r.json().catch(() => ({}))) as { success?: boolean }
    return j.success === true
  } catch {
    return false
  }
}

const allowedOrigins = () => {
  const list = [SITE_URL, ...(process.env.FORMS_ALLOWED_ORIGINS || '').split(',')].map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)
  if (process.env.NODE_ENV !== 'production') list.push('http://localhost:3001')
  return list
}

export async function POST(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params
  if (!(FORM_TYPES as readonly string[]).includes(type)) return Response.json({ ok: false, error: 'Unknown form.' }, { status: 404 })

  // Same-origin only (blocks other sites posting forms through a visitor's browser). The browser itself writes
  // Sec-Fetch-Site and no page can fake it, so the form also works on an address that SITE_URL doesn't name
  // (www, a branch preview, the Amplify address after the real domain is connected).
  const origin = req.headers.get('origin')
  if (req.headers.get('sec-fetch-site') !== 'same-origin' && (!origin || !allowedOrigins().includes(origin.replace(/\/$/, '')))) {
    console.error(`Form refused: origin ${String(origin).slice(0, 100)} is not ${allowedOrigins().join(', ')}`)
    return Response.json({ ok: false, error: 'This form can only be sent from our website. Please reload the page and try again.' }, { status: 403 })
  }
  if (!(req.headers.get('content-type') || '').includes('application/json')) {
    return Response.json({ ok: false, error: 'Unsupported content type.' }, { status: 415 })
  }
  const text = await req.text()
  if (text.length > MAX_BYTES) return Response.json({ ok: false, error: 'Too much data.' }, { status: 413 })
  let body: Record<string, unknown>
  try {
    body = JSON.parse(text)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
  } catch {
    return Response.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }
  // Honeypot (hidden field real people never see): the CMS files these under status "spam" instead of
  // dropping them, so a real person whose browser autofilled it is never lost.

  const secret = process.env.FORMS_SECRET
  if (!secret) return Response.json({ ok: false, error: 'Forms are not configured yet.' }, { status: 503 })

  // Visitor IP for rate limiting. CloudFront's own viewer-address header can't be forged by the client;
  // x-forwarded-for is only a fallback (its first entry can be supplied by the visitor).
  const viewer = req.headers.get('cloudfront-viewer-address') || ''
  const ip = (viewer ? viewer.replace(/:\d+$/, '').replace(/^\[|\]$/g, '') : '') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || ''

  // Security check (CAPTCHA): verified here, then dropped before the entry goes to the CMS.
  const captcha = typeof body.captcha === 'string' ? body.captcha : ''
  delete body.captcha
  if (CAPTCHA_FORMS.includes(type) && process.env.TURNSTILE_SECRET_KEY && !(await captchaOk(captcha, ip))) {
    return Response.json({ ok: false, error: 'Please complete the security check.' }, { status: 400 })
  }
  try {
    const res = await fetch(`${cmsUrl()}/api/forms/${type as FormType}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forms-secret': secret, 'x-client-ip': ip, 'x-client-ua': (req.headers.get('user-agent') || '').slice(0, 300) },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000), // room for the CMS to email the team (forms/notify.ts)
    })
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; confirm?: boolean; fields?: Record<string, string> }
    if (res.status === 403) {
      console.error('Form refused by the CMS: FORMS_SECRET is not the same in the website and CMS apps, or is under 32 characters.')
      return Response.json({ ok: false, error: 'Our form is not working right now. Please email info@startupgrowth.ca.' }, { status: 503 })
    }
    if (res.status === 429) return Response.json({ ok: false, error: 'Too many attempts. Please try again in a minute.' }, { status: 429 })
    return Response.json({ ok: Boolean(json.ok), confirm: json.confirm === true, error: json.ok ? undefined : json.error || 'Please check the form and try again.', fields: json.fields }, { status: res.ok ? 200 : res.status === 400 ? 400 : 502 })
  } catch {
    return Response.json({ ok: false, error: 'We could not send your form. Please try again.' }, { status: 502 })
  }
}
