/** Texts added after the website feedback of 29 December 2026. Used by the migration (live site) and by `pnpm seed` (new sites). */
type Node = Record<string, unknown>
const t = (text: string): Node => ({ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' })
const block = (type: string, children: Node[], extra: Node = {}): Node => ({ type, version: 1, format: '', indent: 0, direction: 'ltr', children, ...extra })
const p = (text: string) => block('paragraph', [t(text)], { textFormat: 0, textStyle: '' })
const h = (text: string) => block('heading', [t(text)], { tag: 'h2' })
const ul = (items: string[]) => block('list', items.map((x, i) => block('listitem', [t(x)], { value: i + 1 })), { listType: 'bullet', tag: 'ul', start: 1 })

/** A DRAFT for the owner to approve. It describes what this website really does; update it when that changes. */
export const PRIVACY_INTRO = 'What we collect on startupgrowth.ca, why, and the choices you have.'
export const privacyDraft = {
  root: block('root', [
    p('Startup Growth Magazine is published by Cmarketing Inc., 6345 Dixie Rd, Unit 202, Mississauga, Ontario, Canada (“we”, “us”). This policy explains how we handle personal information on startupgrowth.ca.'),
    h('What we collect'),
    ul([
      'Newsletter: your email address, whether you asked for Funding Alerts, the page you signed up on, and the date and wording of your consent.',
      'Forms: what you write to us, such as your name, email address, company and message.',
      'Technical data: your browser type and a scrambled version of your IP address, kept with a form entry to stop spam and abuse.',
      'Founder tools: the numbers you type into our calculators stay in your browser. We do not receive or store them.',
    ]),
    h('Why we use it'),
    ul(['To send the newsletter and alerts you asked for.', 'To answer you and to consider your story, podcast or partnership request.', 'To keep the website safe and working, and to understand which pages are useful.']),
    p('We send marketing emails only with your consent, as Canada’s anti-spam law (CASL) requires. Every email has an unsubscribe link.'),
    h('Services that help us'),
    p('We share personal information only with companies that run parts of our service for us, and only what they need. They include our website hosting and database providers (Amazon Web Services and Supabase), our email service (Mailchimp) and our form service (Fillout). Some of them store or process information outside Canada, where other laws apply. We do not sell personal information.'),
    h('Cookies and embedded players'),
    p('Some pages show content from other services, such as YouTube videos, podcast players and forms. When you use them, those services may set cookies and receive data under their own policies. If we use website statistics or advertising measurement, those tools may also set cookies.'),
    h('How long we keep it'),
    p('We keep newsletter details until you unsubscribe, plus a record of your consent for as long as the law asks. We keep messages for as long as we need them to deal with your request.'),
    h('Your choices'),
    p('You can ask to see, correct or delete the personal information we hold about you, or withdraw your consent, by writing to info@startupgrowth.ca. If you are not satisfied with our answer, you can contact the Office of the Privacy Commissioner of Canada.'),
    h('Changes'),
    p('If we change this policy, we will post the new version on this page.'),
  ]),
}

export const FEATURED = [
  'canadiansme-startup-growth-awards-2026-honours-canadas-top-innovators-founders-and-entrepreneurial-changemakers',
  'eh-is-building-the-social-network-canada-can-call-its-own',
  'how-cci-is-helping-canadian-startups-and-scale-ups-navigate-growth-through-policy-advocacy',
]
export const VISIBLE: [string, string][] = [
  ['Magazine', 'Interviews and features in our monthly digital edition.'],
  ['Website', 'Your story on startupgrowth.ca, where founders look for news and tools.'],
  ['Newsletter', 'The Founder Brief, in founders’ inboxes every Tuesday.'],
  ['Podcast', 'A conversation about what you are building.'],
  ['Awards', 'The CanadianSME Startup Growth Awards.'],
  ['Events', 'Face to face with founders, investors and partners.'],
]
export const PARTNERS = [
  { name: 'Canada Startup Association', note: 'A Not For Profit Economic Enterprise', url: 'https://canadastartups.co/' },
  { name: 'CanadianSME', note: 'Small Business Magazine', url: 'https://canadiansme.ca/' },
]
export const GUEST_URL = 'mailto:info@startupgrowth.ca?subject=Podcast%20guest'
export const PATRON_PROGRAM = 'Patrons support independent stories about Canadian startups and scaleups. We agree with each patron how they appear across our channels during the year.\n\nTell us who you want to reach, and we will suggest what fits.'
