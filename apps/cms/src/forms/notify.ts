/**
 * Email the team about a new Contact page message → FORMS_NOTIFY_CONTACT_TO (comma-separated,
 * default info@startupgrowthmagazine.ca).
 * Reply-To is the person who filled in the form, so a reply goes straight to them.
 * Never throws: the entry is already saved in Submissions; the result is recorded on it.
 */
import type { Payload } from 'payload'

import { getServerURL } from '../utilities/revalidate'
import { smtpConfigured } from './email'

type FormKind = 'contact' | 'advertise'

const CONTACT_LABELS: [string, string][] = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['topic', 'About'],
  ['subject', 'Subject'],
  ['message', 'Message'],
  ['source', 'Sent from'],
]

const ADVERTISE_LABELS: [string, string][] = [
  ['name', 'Name'],
  ['company', 'Company'],
  ['email', 'Email'],
  ['interest', 'Interested in'],
  ['message', 'Message'],
  ['source', 'Sent from'],
]

const KINDS: Record<FormKind, { title: string; env: string; fallback: string; labels: () => [string, string][]; headline: (v: Record<string, string>) => string }> = {
  contact: {
    title: 'Contact form message',
    env: 'FORMS_NOTIFY_CONTACT_TO',
    fallback: 'info@startupgrowthmagazine.ca',
    labels: () => CONTACT_LABELS,
    headline: (v) => oneLine(`${v.topic && v.topic !== 'General' ? v.topic + ' — ' : ''}${v.name || 'Someone'}`),
  },
  advertise: {
    title: 'Advertising request',
    env: 'FORMS_NOTIFY_ADVERTISE_TO',
    fallback: 'info@startupgrowthmagazine.ca',
    labels: () => ADVERTISE_LABELS,
    headline: (v) => oneLine(`${v.company || v.name || 'Someone'}${v.interest ? ' — ' + v.interest : ''}`),
  },
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const text = (v: unknown) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v)).trim()
const oneLine = (v: string) => v.replace(/[\r\n]+/g, ' ').slice(0, 120)

export const notifyRecipients = (kind: FormKind = 'contact') =>
  (process.env[KINDS[kind].env] || KINDS[kind].fallback)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))

export async function notifyFormEntry(kind: FormKind, payload: Payload, id: number | string, email: string, data: Record<string, unknown>, also: string[] = []): Promise<string> {
  const cfg = KINDS[kind]
  const to = [...new Set([...notifyRecipients(kind), ...also])]
  if (!to.length) return `not sent: no recipient set (${cfg.env})`
  if (!smtpConfigured()) return 'not sent: email is not set up yet (SMTP_USER / SMTP_PASS)'

  const values: Record<string, string> = { ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, text(v)])), email }
  const rows = cfg.labels().filter(([k]) => values[k])
  const name = oneLine(values.name || 'Someone')
  const headline = cfg.headline(values)
  const when = new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto', dateStyle: 'long', timeStyle: 'short' })
  const link = `${getServerURL()}/admin/collections/submissions/${id}`
  const subject = `New ${cfg.title.toLowerCase()}: ${headline}`

  const html = `<!doctype html><html><body style="margin:0;background:#f3f5f9;font-family:Arial,Helvetica,sans-serif;color:#101828">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f9;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e3e8f0;border-radius:12px;overflow:hidden">
<tr><td style="background:#111111;padding:18px 24px;color:#ffffff;font-size:13px;letter-spacing:.12em;text-transform:uppercase;font-weight:bold">She &amp; Success · ${esc(cfg.title)}</td></tr>
<tr><td style="padding:24px 24px 8px"><h1 style="margin:0 0 6px;font-size:20px;line-height:1.3">${esc(headline)}</h1>
<p style="margin:0;color:#5f6b80;font-size:13px">Received ${esc(when)} (Toronto time). Reply to this email to answer ${esc(name)} directly.</p></td></tr>
<tr><td style="padding:12px 24px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5">
${rows
  .map(
    ([k, label]) =>
      `<tr><td valign="top" style="padding:8px 12px 8px 0;border-top:1px solid #eef1f6;color:#5f6b80;width:170px">${esc(label)}</td><td valign="top" style="padding:8px 0;border-top:1px solid #eef1f6;white-space:pre-wrap">${esc(values[k])}</td></tr>`,
  )
  .join('\n')}
</table></td></tr>
<tr><td style="padding:16px 24px 24px"><a href="${esc(link)}" style="display:inline-block;background:#d71920;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:11px 18px;border-radius:8px">Open in the CMS</a></td></tr>
</table></td></tr></table></body></html>`

  const plain = [subject, `Received ${when} (Toronto time).`, '', ...rows.map(([k, label]) => `${label}: ${values[k]}`), '', `Open in the CMS: ${link}`].join('\n')

  let last = ''
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await payload.sendEmail({ to, replyTo: email || undefined, subject, html, text: plain })
      return `sent to ${to.join(', ')} at ${new Date().toISOString()}`
    } catch (err) {
      last = (err as Error)?.message || String(err)
      payload.logger.error({ msg: `${cfg.title} email failed`, attempt, err: last })
    }
  }
  return `FAILED: ${last.slice(0, 200)}`
}
