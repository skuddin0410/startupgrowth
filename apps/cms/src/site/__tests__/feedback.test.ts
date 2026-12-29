import assert from 'node:assert/strict'
import { test } from 'node:test'

import { databaseUrl, isMigrating } from '../../utilities/databaseUrl'
import { episodePeople } from '../common'

const POOL = 'postgresql://postgres.ref:pw@aws-0-ca-central-1.pooler.supabase.com:5432/postgres?sslmode=no-verify'
test('the running CMS uses the shared (transaction) pooler port, migrations keep the session port', () => {
  assert.equal(databaseUrl(POOL, false), POOL.replace(':5432/', ':6543/'))
  assert.equal(databaseUrl(POOL, true), POOL)
  assert.equal(databaseUrl('postgres://a:b@localhost:5432/x', false), 'postgres://a:b@localhost:5432/x')
  assert.equal(databaseUrl('postgresql://u:p@db.ref.supabase.co:5432/postgres', false), 'postgresql://u:p@db.ref.supabase.co:5432/postgres')
  assert.equal(isMigrating(['node', 'payload', 'migrate']), true)
  assert.equal(isMigrating(['node', 'next', 'start']), false)
})
test('guest and host are read from the excerpt', () => {
  const a = episodePeople('Welcome to the Startup Growth Podcast, hosted by Kripa Anand. Great companies are built by great leaders. Joining us is Myra Khanna, CEO at Sama. A technology founder')
  assert.deepEqual(a, { host: 'Kripa Anand', guest: 'Myra Khanna', role: 'CEO at Sama' })
  const b = episodePeople('hosted by Brent Edwards. Today, we explore payroll. Joining us is Ben Richmond, President and CEO of Wagepoint, sharing insights on fintech')
  assert.deepEqual(b, { host: 'Brent Edwards', guest: 'Ben Richmond', role: 'President and CEO of Wagepoint' })
  assert.deepEqual(episodePeople('No names here.'), { host: '', guest: '', role: '' })
})
