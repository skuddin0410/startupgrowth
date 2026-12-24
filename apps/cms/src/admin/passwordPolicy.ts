/**
 * Password rules for CMS logins, shared by the server check (collections/Users.ts) and the
 * Show / Suggest helper on the user form (components/PasswordTools.tsx). Pure functions only.
 */

const COMMON = /(password|canadiansme|qwerty|123456|letmein|admin)/i

/** Each rule with whether the password meets it (for the live checklist). */
export const passwordChecks = (pw: string) => [
  { label: 'At least 12 characters', ok: pw.length >= 12 && pw.length <= 128 },
  { label: 'Upper-case and lower-case letters', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
  { label: 'A number', ok: /[0-9]/.test(pw) },
  { label: 'A symbol', ok: /[^A-Za-z0-9]/.test(pw) },
  { label: 'No common words (password, admin, canadiansme…)', ok: pw.length > 0 && !COMMON.test(pw) },
]

/** Password rules: 12+ characters with upper case, lower case, a number and a symbol. */
export const passwordProblem = (pw: unknown): string | null => {
  if (typeof pw !== 'string') return null
  if (pw.length < 12) return 'Password must be at least 12 characters.'
  if (pw.length > 128) return 'Password must be at most 128 characters.'
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/[0-9]/.test(pw) || !/[^A-Za-z0-9]/.test(pw)) {
    return 'Password must include upper-case and lower-case letters, a number and a symbol.'
  }
  if (COMMON.test(pw)) return 'Password is too easy to guess.'
  return null
}

/**
 * A random 20-character password that meets every rule, from the browser's secure random generator.
 * Leaves out look-alike characters (0/O, 1/l/I) so it can be read out or typed without mistakes.
 */
export const suggestPassword = (length = 20): string => {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%^&*-_=+?']
  const all = sets.join('')
  const rand = (n: number) => {
    const a = new Uint32Array(1)
    crypto.getRandomValues(a)
    return a[0] % n
  }
  for (;;) {
    const chars = sets.map((s) => s[rand(s.length)])
    while (chars.length < length) chars.push(all[rand(all.length)])
    for (let i = chars.length - 1; i > 0; i--) {
      const j = rand(i + 1)
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
    const pw = chars.join('')
    if (!passwordProblem(pw)) return pw
  }
}
