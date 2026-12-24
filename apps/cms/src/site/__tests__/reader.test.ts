import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isReaderFile, readerEmbed, readerLibrary, readerLink, readerMonth, readerSlug } from '../../utilities/reader'

const SLUG = 'she-and-success-she-and-success-business-magazine-december-2026-0f41'

test('read.canadiansme.ca links: slug, embed address, start page', () => {
  assert.equal(readerSlug(`https://read.canadiansme.ca/read?issue=${SLUG}`), SLUG)
  assert.equal(readerSlug(`https://read.canadiansme.ca/read?issue=${SLUG}&page=4`), SLUG)
  assert.equal(readerSlug('https://issuu.com/canadiansme/docs/x'), null)
  assert.equal(readerSlug('https://evil.example/read?issue=x'), null)
  assert.equal(readerSlug('https://read.canadiansme.ca/admin?issue=x'), null)
  assert.equal(readerSlug('https://read.canadiansme.ca/read?issue=<script>'), null)
  assert.equal(readerEmbed(`https://read.canadiansme.ca/read?issue=${SLUG}`), `https://read.canadiansme.ca/read?issue=${SLUG}&embed=1`)
  assert.equal(readerEmbed(`https://read.canadiansme.ca/read?issue=${SLUG}&page=5`), `https://read.canadiansme.ca/read?issue=${SLUG}&embed=1&page=5`)
  assert.equal(readerEmbed(`https://read.canadiansme.ca/read?issue=${SLUG}&embed=1`), `https://read.canadiansme.ca/read?issue=${SLUG}&embed=1`)
  assert.equal(readerEmbed('https://www.youtube.com/embed/abc'), 'https://www.youtube.com/embed/abc')
  assert.equal(readerEmbed(''), '')
  assert.equal(readerLink(SLUG, 3), `https://read.canadiansme.ca/read?issue=${SLUG}&page=3`)
  assert.equal(readerLibrary(), 'https://read.canadiansme.ca/?mag=startup-growth')
})

test('issue month comes from the title first, then the issue date', () => {
  assert.equal(readerMonth({ title: 'Startup Growth Magazine May 2026 Edition', issue_date: '2026-06-10' }), 'May 2026')
  assert.equal(readerMonth({ title: 'SHE & SUCCESS -NOVEMBER 2026', issue_date: '2026-11-14' }), 'November 2026')
  assert.equal(readerMonth({ title: 'SHE & SUCCESS Inspiring women to lead, grow, and shine-13 October 2026', issue_date: '2026-10-13' }), 'October 2026')
  assert.equal(readerMonth({ title: 'Special edition', issue_date: '2026-12-16' }), 'December 2026')
})

test('only the reader’s own public storage is downloaded', () => {
  assert.ok(isReaderFile('https://sjxxehyzetahrlocnwet.supabase.co/storage/v1/object/public/covers/a.jpg'))
  assert.ok(!isReaderFile('https://sjxxehyzetahrlocnwet.supabase.co/rest/v1/issues'))
  assert.ok(!isReaderFile('http://sjxxehyzetahrlocnwet.supabase.co/storage/v1/object/public/covers/a.jpg'))
  assert.ok(!isReaderFile('https://evil.example/storage/v1/object/public/covers/a.jpg'))
})
