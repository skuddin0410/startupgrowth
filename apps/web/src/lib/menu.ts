/**
 * Proposed main menu (December 2026), grouped like canadiansme.ca: plain links for the pages people open most,
 * and panels with short columns for the rest. Every address of the old ten-link menu is still here.
 */
export type MenuLink = { label: string; href: string; note?: string }
export type MenuItem = { label: string; href?: string; card?: 'issue' | 'tool'; columns?: { title: string; links: MenuLink[] }[] }

export const MENU: MenuItem[] = [
  { label: 'Latest', href: '/latest/' },
  {
    label: 'Stories',
    columns: [
      { title: 'Company stage', links: [{ label: 'Startups', href: '/section/startups/', note: 'New companies and launches' }, { label: 'Scaleups', href: '/section/scaleups/', note: 'Growth, sales and marketing' }] },
      { title: 'People', links: [{ label: 'Founders', href: '/section/founders/', note: 'Leadership and hiring' }, { label: 'Interviews', href: '/section/interviews/', note: 'Conversations with leaders' }] },
      { title: 'Ideas', links: [{ label: 'AI & Tech', href: '/section/tech/', note: 'Technology changing how startups work' }, { label: 'All topics', href: '/topics/', note: 'Everything on one page' }] },
    ],
  },
  {
    label: 'Funding & Tools',
    card: 'tool',
    columns: [
      { title: 'Find money', links: [{ label: 'Funding news', href: '/section/funding/', note: 'Raises, grants and investors' }, { label: 'Provinces', href: '/provinces/', note: 'Taxes and programs near you' }] },
      { title: 'Free founder tools', links: [{ label: 'Founder Deadlines', href: '/tools/deadlines/' }, { label: 'SR&ED & runway calculators', href: '/tools/calculators/' }, { label: 'Checkers', href: '/tools/checkers/' }, { label: 'All founder tools', href: '/tools/' }] },
    ],
  },
  { label: 'Podcast', href: '/podcast/' },
  {
    label: 'Magazine',
    card: 'issue',
    columns: [
      { title: 'Read', links: [{ label: 'Awards', href: '/section/awards/', note: 'Startup Growth Awards winners' }, { label: 'Editorial calendar', href: '/editorial-calendar/' }] },
      { title: 'About us', links: [{ label: 'About Startup Growth', href: '/about-us/' }, { label: 'Our team', href: '/our-team/' }, { label: 'Become a Patron', href: '/become-a-patron/' }, { label: 'Contact', href: '/contact-us/' }] },
    ],
  },
]
