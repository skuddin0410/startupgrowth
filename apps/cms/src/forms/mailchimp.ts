import { createHash } from 'crypto'

/**
 * Adds or updates a Mailchimp audience member with status "pending" for new people, so Mailchimp
 * sends its confirmation email (double opt-in, CASL). Existing subscribers keep their status.
 * Only runs when MAILCHIMP_API_KEY and MAILCHIMP_AUDIENCE_ID are set. Never throws.
 */
/**
 * Which merge-field tags to fill, read from the audience itself (cached 10 min), so names land in the
 * columns people see: every field labelled "First name", every "Last name", and "Name"/"Full name"
 * get the full name. FNAME/LNAME are always included as a fallback.
 */
let fieldCache: { at: number; list: string; first: string[]; last: string[]; full: string[] } | null = null
async function nameFields(dc: string, list: string, auth: string) {
  if (fieldCache && fieldCache.list === list && Date.now() - fieldCache.at < 600_000) return fieldCache
  const out = { at: Date.now(), list, first: [] as string[], last: [] as string[], full: [] as string[] }
  try {
    const r = await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${list}/merge-fields?count=100&fields=merge_fields.tag,merge_fields.name,merge_fields.type`, {
      headers: { Authorization: auth },
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    })
    const j: any = r.ok ? await r.json() : null
    for (const f of (j?.merge_fields || []) as { tag: string; name: string; type: string }[]) {
      if (f.type !== 'text') continue
      const n = String(f.name || '').trim().toLowerCase().replace(/[\s_-]+/g, ' ')
      if (/^first ?name$/.test(n)) out.first.push(f.tag)
      else if (/^(last ?name|surname)$/.test(n)) out.last.push(f.tag)
      else if (/^(full ?name|name)$/.test(n)) out.full.push(f.tag)
    }
    if (j) fieldCache = out
  } catch {
    /* fall back to FNAME/LNAME */
  }
  return out
}

export function nameMerges(f: { first: string[]; last: string[]; full: string[] }, firstName: string, lastName: string) {
  const first = firstName.trim().slice(0, 80)
  const last = lastName.trim().slice(0, 80)
  const full = [first, last].filter(Boolean).join(' ').slice(0, 160)
  const m: Record<string, string> = {}
  // FNAME/LNAME first, then the labelled fields override (e.g. FNAME labelled "Name" gets the full name).
  if (first) m.FNAME = first
  if (last) m.LNAME = last
  if (first) for (const t of f.first) m[t] = first
  if (last) for (const t of f.last) m[t] = last
  if (full) for (const t of f.full) m[t] = full
  return m
}

/** The audience's name fields (labels -> tags), or null when Mailchimp isn't configured. */
export async function audienceNameFields() {
  const key = process.env.MAILCHIMP_API_KEY
  const list = process.env.MAILCHIMP_AUDIENCE_ID
  const dc = key?.split('-')[1]
  if (!key || !list || !dc || !/^[a-z]+\d+$/.test(dc) || !/^[a-z0-9]+$/i.test(list)) return null
  return nameFields(dc, list, 'Basic ' + Buffer.from(`any:${key}`).toString('base64'))
}

/**
 * First and last name from a Mailchimp member's merge fields (webhook or API), whatever the audience
 * calls them: labelled "First name"/"Last name" fields first, then FNAME/LNAME, then a full "Name".
 */
export function namesFromMerges(get: (tag: string) => string, f: { first: string[]; last: string[]; full: string[] } | null) {
  const pick = (tags: string[]) => tags.map((t) => (get(t) || '').trim()).find(Boolean) || ''
  let first = pick([...(f?.first || []), 'FNAME'].filter((t) => !(f?.full || []).includes(t)))
  let last = pick([...(f?.last || []), 'LNAME'])
  if (!first) {
    const full = pick([...(f?.full || []), 'FNAME'])
    const [a, ...rest] = full.split(/\s+/)
    first = a || ''
    if (!last) last = rest.join(' ')
  }
  return { first: first.slice(0, 80), last: last.slice(0, 80) }
}

export async function mailchimpUpsert(email: string, firstName: string, lastName: string, tags: string[]): Promise<string> {
  const key = process.env.MAILCHIMP_API_KEY
  const list = process.env.MAILCHIMP_AUDIENCE_ID
  if (!key || !list) return 'skipped (not configured)'
  const dc = key.split('-')[1]
  if (!dc || !/^[a-z]+\d+$/.test(dc) || !/^[a-z0-9]+$/i.test(list)) return 'error: bad Mailchimp key or audience id'
  const hash = createHash('md5').update(email.toLowerCase()).digest('hex')
  const base = `https://${dc}.api.mailchimp.com/3.0/lists/${list}/members/${hash}`
  const auth = 'Basic ' + Buffer.from(`any:${key}`).toString('base64')
  const call = async (url: string, method: string, body: unknown) => {
    const controller = new AbortController()
    const t = setTimeout(() => controller.abort(), 6000)
    try {
      const res = await fetch(url, {
        method,
        headers: { Authorization: auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
        redirect: 'error',
      })
      return res
    } finally {
      clearTimeout(t)
    }
  }
  try {
    const fields = await nameFields(dc, list, auth)
    const res = await call(base, 'PUT', {
      email_address: email,
      status_if_new: 'pending',
      merge_fields: nameMerges(fields, firstName, lastName),
    })
    if (!res.ok) return `error: ${res.status}`
    if (tags.length) {
      // One province per person: when a new province is given, switch off any other province tag,
      // so they only get the newsletter for the province they chose last.
      const off: string[] = []
      const province = tags.find((t) => /^province:/i.test(t))
      if (province) {
        const cur = await fetch(`${base}/tags?count=100`, { headers: { Authorization: auth } }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
        for (const t of (cur?.tags || []) as { name: string }[]) {
          if (/^province:/i.test(t.name) && t.name.toLowerCase() !== province.toLowerCase()) off.push(t.name)
        }
      }
      await call(`${base}/tags`, 'POST', {
        tags: [...tags.map((name) => ({ name: name.slice(0, 100), status: 'active' })), ...off.map((name) => ({ name, status: 'inactive' }))],
      })
    }
    return 'ok (pending confirmation if new)'
  } catch (err) {
    return `error: ${(err as Error).name}`
  }
}
