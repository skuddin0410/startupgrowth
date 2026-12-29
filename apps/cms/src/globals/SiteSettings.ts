import type { Field } from 'payload'

import { GROUP, urlField } from '../collections/site/helpers'
import { area, emailField, image, siteGlobal, text } from './helpers'

/** Social links, deadline bar, newsletter texts, magazine and form links. */
export const SiteSettings = siteGlobal({
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: GROUP.settings },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            text('siteName', undefined, 'Startup Growth Magazine'),
            text('tagline', undefined, "Canada's magazine for founders"),
            text('homeTitle', 'Homepage title in Google', 'Startup Growth Magazine: Canadian startup news, funding and founder stories'),
            area('homeDescription', 'Homepage description in Google', 'Canada’s premier startup and scale-up magazine: funding news, founder interviews, provincial guides and free tools for Canadian startups.'),
            emailField('email'),
            { name: 'social', type: 'group', admin: { description: 'Empty ones are not shown.' }, fields: [urlField('linkedin'), urlField('instagram'), urlField('facebook'), urlField('x', 'X (Twitter)'), urlField('youtube')] },
          ],
        },
        {
          label: 'Deadline bar',
          description: 'The thin bar under the menu. It disappears by itself after the last day.',
          fields: [
            { name: 'alertOn', type: 'checkbox', label: 'Show the bar' },
            text('alertLabel', 'Label', 'Deadline'),
            text('alertText', 'Text'),
            text('alertCta', 'Link text', 'See all founder deadlines →'),
            urlField('alertHref', 'Where it links to.'),
            {
              name: 'alertUntil',
              type: 'text',
              label: 'Last day',
              admin: { description: 'Year-month-day, e.g. 2027-03-01. Empty: until you switch it off.' },
              validate: (v: unknown) => (!v || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? true : 'Write the date like 2027-03-01'),
            },
          ],
        },
        {
          label: 'Newsletter',
          fields: [
            text('newsletterKicker', 'Small label', 'Free · every Tuesday'),
            text('newsletterTitle', 'Title', 'The Founder Brief'),
            area('newsletterText', 'Text', "The week's raises, open funding calls and the deadlines that matter, in a five-minute read. Add Funding Alerts to get new grants the day they open."),
            text('newsletterNote', 'Small note', 'Unsubscribe any time. We never share your email.'),
          ],
        },
        {
          label: 'Magazine & story form',
          fields: [
            urlField('issueUrl', 'Leave empty to always use the newest Startup Growth issue on read.canadiansme.ca. To pin one, paste its read.canadiansme.ca link.'),
            urlField('shareStoryUrl', 'The "Share your story" form.'),
            urlField('guestUrl', 'The "Be a guest" button of the podcast: a form or mailto: link.'),
            image('storyBanner', '"Share your story" banner', '336 × 280, beside articles and on the homepage.'),
          ],
        },
        {
          label: 'Partners',
          description: 'Shown on the homepage, the About page and in the footer.',
          fields: [
            text('partnersTitle', 'Title', 'In partnership with'),
            {
              name: 'partners',
              type: 'array',
              maxRows: 6,
              admin: { components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
              fields: [
                { name: 'name', type: 'text', required: true },
                text('note', 'Line under the name'),
                urlField('url', 'Website of the partner.', true),
                image('logo', 'Logo', 'For a white background. Empty: the name is shown.'),
                image('logoDark', 'Logo for the dark footer (optional)', 'White or light version. Empty: the name is shown in the footer.'),
              ],
            },
          ],
        },
      ],
    },
  ],
})

const link: Field[] = [{ name: 'label', type: 'text', required: true }, urlField('href', 'Site path like /about-us/ or a full https:// link.', true)]
const row = { components: { RowLabel: '/components/RowLabelName#RowLabelName' } }

/** The main menu and the footer. */
export const Navigation = siteGlobal({
  slug: 'navigation',
  label: 'Menus',
  admin: { group: GROUP.homepage, description: 'The main menu and the footer.' },
  fields: [
    { name: 'items', type: 'array', label: 'Main menu', maxRows: 12, admin: { ...row, description: 'The Founder tools link is shown as a button at the end.' }, fields: link },
    area('footerText', 'Footer text', 'News, funding and tools for Canadian founders and the people who back them. Part of the CanadianSME family.'),
    {
      name: 'footer',
      type: 'array',
      label: 'Footer columns',
      maxRows: 3,
      admin: { description: 'The last column also shows the social links by itself.' },
      fields: [{ name: 'title', type: 'text', required: true }, { name: 'links', type: 'array', admin: row, fields: link }],
    },
    text('legal', 'Line at the very bottom', 'General information, not tax, legal or investment advice.'),
  ],
})
