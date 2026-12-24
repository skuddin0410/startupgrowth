/**
 * Mailchimp campaigns for the province newsletter. Uses the same audience as the website forms
 * (MAILCHIMP_API_KEY, MAILCHIMP_AUDIENCE_ID). Each sign-up carries a "province:<Name>" tag; a campaign
 * goes to that tag only, and Mailchimp itself only emails confirmed subscribers.
 */
const cfg = () => {
  const key = process.env.MAILCHIMP_API_KEY || ''
  const list = process.env.MAILCHIMP_AUDIENCE_ID || ''
  const dc = key.split('-')[1] || ''
  return { key, list, dc, ok: Boolean(key && list && /^[a-z]+\d+$/.test(dc) && /^[a-z0-9]+$/i.test(list)) }
}
export const mailchimpReady = () => cfg().ok

/** Number of subscribed members in the audience (for the app's reach figures), or null. Never throws. */
export async function audienceSize(): Promise<number | null> {
  if (!cfg().ok) return null
  try {
    const j = await mc(`/lists/${cfg().list}?fields=stats.member_count`)
    const n = Number(j?.stats?.member_count)
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

async function mc(path: string, method = 'GET', body?: unknown): Promise<any> {
  const { key, dc } = cfg()
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 15_000)
  try {
    const res = await fetch(`https://${dc}.api.mailchimp.com/3.0${path}`, {
      method,
      headers: { Authorization: 'Basic ' + Buffer.from(`any:${key}`).toString('base64'), 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctl.signal,
      redirect: 'error',
    })
    const text = await res.text()
    const json = text ? JSON.parse(text) : {}
    if (!res.ok) throw new Error(`Mailchimp ${res.status}: ${json?.detail || json?.title || 'error'}`)
    return json
  } finally {
    clearTimeout(t)
  }
}

export const provinceTag = (name: string) => `province:${name}`

/** The Mailchimp tag (static segment) for a province, with how many confirmed subscribers it has. */
export async function provinceSegment(name: string): Promise<{ id: number; count: number } | null> {
  const { list } = cfg()
  const r = await mc(`/lists/${list}/segments?type=static&count=1000&fields=segments.id,segments.name,segments.member_count`)
  const seg = (r?.segments || []).find((s: any) => String(s.name).toLowerCase() === provinceTag(name).toLowerCase())
  return seg ? { id: Number(seg.id), count: Number(seg.member_count || 0) } : null
}

/** Every province tag in the audience, by lower-case tag name, with its confirmed-subscriber count. */
export async function provinceSegments(): Promise<Map<string, { id: number; count: number }>> {
  const { list } = cfg()
  const r = await mc(`/lists/${list}/segments?type=static&count=1000&fields=segments.id,segments.name,segments.member_count`)
  const out = new Map<string, { id: number; count: number }>()
  for (const s of r?.segments || []) if (/^province:/i.test(String(s.name))) out.set(String(s.name).toLowerCase(), { id: Number(s.id), count: Number(s.member_count || 0) })
  return out
}

/** Creates the campaign (or updates it while it is still a draft in Mailchimp) and puts the email in. */
export async function upsertCampaign(o: { campaignId?: string; segmentId: number; subject: string; preheader: string; title: string; fromName: string; replyTo: string; html: string }) {
  const { list } = cfg()
  const settings = { subject_line: o.subject.slice(0, 150), preview_text: (o.preheader || '').slice(0, 150), title: o.title.slice(0, 100), from_name: o.fromName, reply_to: o.replyTo }
  const recipients = { list_id: list, segment_opts: { saved_segment_id: o.segmentId } }
  let id = o.campaignId || ''
  if (id) {
    const c = await mc(`/campaigns/${id}?fields=status`).catch(() => null)
    if (c?.status === 'save') await mc(`/campaigns/${id}`, 'PATCH', { settings, recipients })
    else if (c?.status === 'sent' || c?.status === 'sending') throw new Error('This newsletter was already sent from Mailchimp.')
    else id = ''
  }
  if (!id) id = (await mc('/campaigns', 'POST', { type: 'regular', recipients, settings })).id
  await mc(`/campaigns/${id}/content`, 'PUT', { html: o.html })
  return id as string
}

export const sendTest = (id: string, emails: string[]) => mc(`/campaigns/${id}/actions/test`, 'POST', { test_emails: emails, send_type: 'html' })
export const sendCampaign = (id: string) => mc(`/campaigns/${id}/actions/send`, 'POST')
