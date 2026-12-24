import type { Payload } from 'payload'

export const ACTIVE = ['pending', 'subscribed']

/** Adds or updates a newsletter subscriber from a website form. */
export async function upsertSubscriber(
  payload: Payload,
  s: { email: string; first?: string; last?: string; stage?: string; source: string; consentText?: string; mailchimp?: string },
) {
  const email = s.email.trim().toLowerCase()
  if (!email) return
  const data: any = {
    email,
    ...(s.first ? { firstName: s.first.slice(0, 80) } : {}),
    ...(s.last ? { lastName: s.last.slice(0, 80) } : {}),
    ...(s.stage ? { stage: s.stage.slice(0, 80) } : {}),
    source: s.source,
    consent: { text: s.consentText || '', at: new Date().toISOString() },
    ...(s.mailchimp ? { mailchimp: s.mailchimp.slice(0, 200) } : {}),
  }
  const found = await payload.find({ collection: 'newsletter-subscribers' as any, where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  const cur: any = found.docs[0]
  if (cur) {
    if (cur.status === 'unsubscribed' || cur.status === 'cleaned') data.status = 'pending'
    await payload.update({ collection: 'newsletter-subscribers' as any, id: cur.id, data, overrideAccess: true, context: { disableRevalidate: true } })
  } else {
    await payload.create({ collection: 'newsletter-subscribers' as any, data: { ...data, status: 'pending' }, overrideAccess: true, context: { disableRevalidate: true } })
  }
}

