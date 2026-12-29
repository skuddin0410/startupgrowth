/**
 * POST /api/forms/:type  — server-to-server only (the website's /api/forms route proxies the browser).
 *
 *  - x-forms-secret must equal FORMS_SECRET (compared in constant time); without it nothing is stored
 *  - body ≤ 10 KB JSON, validated per form (./validate.ts), honeypot `company_website` must be empty
 *  - at most 5 submissions per visitor IP per minute (counted in the database, so it works across
 *    serverless instances); the IP is stored only as a salted hash
 *  - stored in `submissions` (admin/editor-only); newsletter sign-ups go to the
 *    MailerLite group "Startup Growth" (./mailerlite.ts, double opt-in). A failure there never loses the submission.
 *  - contact messages are emailed to the team (./notify.ts, FORMS_NOTIFY_CONTACT_TO); the result is
 *    recorded on the submission. An email failure never loses the submission either.
 */
import { createHash, timingSafeEqual } from 'crypto'
import type { Endpoint, PayloadRequest } from 'payload'

import { FORM_TYPES, type FormType } from '@startupgrowth/shared'
import { clientIp } from '../collections/AuditLogs'
import { upsertSubscriber } from '../newsletter/subscribers'
import { mailchimpUpsert } from './mailchimp'
import { mailerliteSubscribe } from './mailerlite'
import { notifyFormEntry, notifyRecipients } from './notify'
import { validate } from './validate'

const MAX_BYTES = 10 * 1024
// Per network per minute. Generous enough for a team in one office signing up together.
const PER_MINUTE = 20

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y)
}
const hashIp = (ip: string) => createHash('sha256').update(`${process.env.PAYLOAD_SECRET || ''}|${ip}`).digest('hex').slice(0, 32)
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export const formsEndpoint: Endpoint = {
  path: '/forms/:type',
  method: 'post',
  handler: async (req: PayloadRequest) => {
    const secret = process.env.FORMS_SECRET || ''
    if (secret.length < 32 || !safeEqual(req.headers.get('x-forms-secret') || '', secret)) return reply({ ok: false, error: 'Forbidden' }, 403)

    const type = String(req.routeParams?.type || '') as FormType
    if (!(FORM_TYPES as readonly string[]).includes(type)) return reply({ ok: false, error: 'Unknown form' }, 404)

    if (Number(req.headers.get('content-length') || 0) > MAX_BYTES) return reply({ ok: false, error: 'Too large' }, 413)
    let body: Record<string, unknown>
    try {
      const text = req.text ? await req.text() : ''
      if (text.length > MAX_BYTES) return reply({ ok: false, error: 'Too large' }, 413)
      const parsed = JSON.parse(text || '{}')
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object')
      body = parsed
    } catch {
      return reply({ ok: false, error: 'Invalid request' }, 400)
    }

    // The website forwards the visitor's IP; only trusted because the shared secret matched.
    const ip = (req.headers.get('x-client-ip') || clientIp(req) || 'unknown').slice(0, 64)
    const ipHash = hashIp(ip)
    const payload = req.payload

    const since = new Date(Date.now() - 60_000).toISOString()
    const recent = await payload.count({
      collection: 'submissions',
      where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since } }] },
      overrideAccess: true,
    })
    if (recent.totalDocs >= PER_MINUTE) return reply({ ok: false, error: 'Too many attempts. Please wait a minute and try again.' }, 429)

    const result = validate(type, body)
    if (!result.ok) {
      // Honeypot hits look like success to the bot. They are kept as "spam" (no Mailchimp, no emails),
      // so an editor can rescue a real person whose browser autofilled the hidden field.
      if (result.error === 'Spam check failed.') {
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : ''
        await payload
          .create({
            collection: 'submissions',
            data: {
              type,
              email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : undefined,
              data: body,
              consent: { given: false },
              source: typeof body.source === 'string' ? body.source.slice(0, 300) : undefined,
              ipHash,
              userAgent: (req.headers.get('x-client-ua') || '').slice(0, 300),
              status: 'spam',
            } as any,
            overrideAccess: true,
            context: { disableRevalidate: true },
          })
          .catch(() => undefined)
        return reply({ ok: true })
      }
      return reply(result, 400)
    }
    const v = result.value

    const doc = await payload.create({
      collection: 'submissions',
      data: {
        type,
        email: v.email || undefined,
        name: v.name || undefined,
        data: v.data,
        consent: { given: v.consentGiven, text: v.consentText || undefined, at: v.consentGiven ? new Date().toISOString() : undefined },
        source: typeof v.data.source === 'string' ? v.data.source : undefined,
        ipHash,
        userAgent: (req.headers.get('x-client-ua') || req.headers.get('user-agent') || '').slice(0, 300),
        status: 'new',
      } as any,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })

    if (type === 'contact' || type === 'advertise') {
      const notified = await notifyFormEntry(type, payload, doc.id, v.email || '', { ...v.data, name: v.name }).catch((e) => `FAILED: ${String(e).slice(0, 200)}`)
      await payload
        .update({ collection: 'submissions', id: doc.id, data: { notified } as any, overrideAccess: true, context: { disableRevalidate: true } })
        .catch(() => undefined)
    }

    let confirm = false
    if (v.subscribe && v.consentGiven && v.email) {
      const split = (v.name || '').trim().split(/\s+/)
      const first = typeof v.data.first === 'string' && v.data.first ? v.data.first : split[0] || ''
      const last = typeof v.data.last === 'string' && v.data.last ? v.data.last : typeof v.data.first === 'string' && v.data.first ? '' : split.slice(1).join(' ')
      const list = await mailerliteSubscribe({ email: v.email, first, last })
      confirm = list.accepted
      if (!list.accepted) payload.logger.warn(list.status)
      // Mailchimp only runs when its keys are set.
      const status = process.env.MAILCHIMP_API_KEY ? `${list.status}; Mailchimp: ${await mailchimpUpsert(v.email, first, last, v.tags)}` : list.status
      await payload
        .update({ collection: 'submissions', id: doc.id, data: { mailchimp: status } as any, overrideAccess: true, context: { disableRevalidate: true } })
        .catch(() => undefined)
      // Newsletter sign-ups are also filed in the CMS (Audience › Subscribers).
      if (v.tags.includes('newsletter')) {
        await upsertSubscriber(payload, {
          email: v.email,
          first: first || '',
          last: last || '',
          stage: typeof v.data.stage === 'string' ? v.data.stage : undefined,
          source: `${type} form${typeof v.data.source === 'string' && v.data.source ? ` · ${v.data.source}` : ''} · Funding Alerts: ${v.data.fundingAlerts ? 'yes' : 'no'}`.slice(0, 300),
          consentText: v.consentText,
          mailchimp: status,
        }).catch((e) => payload.logger.warn(`Newsletter subscriber not saved: ${(e as Error)?.message || e}`))
      }
    }

    return reply({ ok: true, confirm })
  },
}
