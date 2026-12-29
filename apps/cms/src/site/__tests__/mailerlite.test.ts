import assert from 'node:assert/strict'
import { test } from 'node:test'

import { MAILERLITE_FORM, mailerliteFormUrl, mailerliteSubscribe } from '../../forms/mailerlite'

const answer = (status: number, body: unknown) => {
  const calls: { url: string; body: URLSearchParams }[] = []
  const send = (async (url: string, init: { body: URLSearchParams }) => {
    calls.push({ url, body: init.body })
    return Response.json(body, { status })
  }) as unknown as typeof fetch
  return { calls, send }
}
test('sends the fields of the existing Startup Growth form', async () => {
  const { calls, send } = answer(200, { success: true })
  const r = await mailerliteSubscribe({ email: 'ann@example.com', first: 'Ann' }, MAILERLITE_FORM, send)
  assert.equal(r.accepted, true)
  assert.equal(calls[0].url, MAILERLITE_FORM)
  assert.deepEqual([...calls[0].body.entries()], [['fields[email]', 'ann@example.com'], ['ml-submit', '1'], ['anticsrf', 'true'], ['fields[name]', 'Ann']])
})
test('a refusal (for example a full plan) or an outage is reported, never thrown', async () => {
  const r = await mailerliteSubscribe({ email: 'a@b.co' }, MAILERLITE_FORM, answer(422, { success: false, errors: { fields: ['limit'] } }).send)
  assert.equal(r.accepted, false)
  assert.match(r.status, /NOT added \(422/)
  const down = (async () => { throw new TypeError('x') }) as unknown as typeof fetch
  assert.equal((await mailerliteSubscribe({ email: 'a@b.co' }, MAILERLITE_FORM, down)).accepted, false)
})
test('only a MailerLite form address is used', () => {
  assert.equal(mailerliteFormUrl(''), MAILERLITE_FORM)
  assert.equal(mailerliteFormUrl('off'), null)
  assert.equal(mailerliteFormUrl('https://evil.example/jsonp/1/forms/2/subscribe'), null)
})
