import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isSpam, validate } from '../../forms/validate'

test('newsletter: needs a valid email; the name is optional', () => {
  assert.equal(validate('newsletter', { email: 'bad', first: 'Ann' }).ok, false)
  assert.equal(validate('newsletter', { email: 'ann@example.com' }).ok, true)
  const r = validate('newsletter', { email: 'Ann@Example.com', first: 'Ann', last: 'Lee' })
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.equal(r.value.email, 'ann@example.com')
    assert.equal(r.value.subscribe, true)
    assert.ok(r.value.tags.includes('newsletter'))
  }
})

test('contact: name, email and a real message', () => {
  assert.equal(validate('contact', { name: 'A', email: 'a@b.co', message: 'hello there friend' }).ok, false)
  assert.equal(validate('contact', { name: 'Ann', email: 'a@b.co', message: 'short' }).ok, false)
  assert.equal(validate('contact', { name: 'Ann', email: 'a@b.co', message: 'I would like to be featured.' }).ok, true)
})

test('honeypot', () => {
  assert.equal(isSpam({ company_website: 'http://spam.example' }), true)
  assert.equal(isSpam({ company_website: 'ann@example.com', email: 'ann@example.com' }), false)
  assert.equal(validate('newsletter', { email: 'a@b.co', first: 'A', company_website: 'x' }).ok, false)
})
