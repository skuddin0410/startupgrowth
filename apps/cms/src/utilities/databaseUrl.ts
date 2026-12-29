/**
 * Supabase's pooler has two doors on the same host:
 *  - port 5432 "session": one database connection per client for as long as the client lives. Micro allows 15.
 *  - port 6543 "transaction": a connection is only used while a query runs, so many clients can share a few.
 *
 * Amplify runs many short-lived copies of the CMS, and each kept its session connections while it slept. That used up
 * all 15 and pages failed with "max clients reached in session mode". The running CMS therefore always uses the
 * transaction door; only migrations keep the session door (long schema changes need it).
 */
export function databaseUrl(raw: string, migrating: boolean): string {
  if (migrating || !/@[^/@]*\.pooler\.supabase\.com:5432\//.test(raw)) return raw
  return raw.replace(/(\.pooler\.supabase\.com):5432\//, '$1:6543/')
}
/** True for `payload migrate`, `payload migrate:create`… */
export const isMigrating = (argv: string[] = process.argv) => argv.some((a) => /^migrate(:|$)/.test(a))
