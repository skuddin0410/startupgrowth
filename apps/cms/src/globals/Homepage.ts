import type { Field } from 'payload'

import { GROUP, textList, urlField } from '../collections/site/helpers'
import { area, button, image, row, siteGlobal, text, titleText } from './helpers'

const sections = (name: string, label: string, maxRows: number, description: string, hidden = false): Field => ({ name, type: 'relationship', relationTo: 'sections', hasMany: true, maxRows, label, admin: { description, hidden } })
/** Texts of blocks that left the homepage in December 2026. Kept, but not shown to editors, so a block can come back with its texts. */
const retired = (f: Field): Field => ({ ...f, admin: { ...(f as { admin?: object }).admin, hidden: true } }) as Field

/** Everything on the homepage, top to bottom. */
export const Homepage = siteGlobal({
  slug: 'homepage',
  label: 'Homepage',
  admin: { group: GROUP.homepage, description: 'The homepage, top to bottom. Changes show on the website within about a minute.' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top banner',
          description: 'One main message with the latest issue. Only the first slide is shown.',
          fields: [
            { name: 'autoplaySeconds', admin: { hidden: true }, type: 'number', defaultValue: 7, min: 3, max: 30, label: 'Seconds per slide' },
            {
              name: 'slides',
              type: 'array',
              maxRows: 6,
              admin: row,
              fields: [
                { name: 'title', type: 'text', required: true, label: 'Headline' },
                text('accent', 'Word(s) of the headline shown in colour'),
                textList('eyebrow', 'Small words above the headline'),
                area('text', 'Text'),
                button('primary', 'Red button'),
                button('secondary', 'Second link'),
                { name: 'useLatestCover', type: 'checkbox', label: 'Show the cover of the newest issue (from read.canadiansme.ca)' },
                image('cover', 'Cover picture', 'Portrait, at least 900 px tall. Also used when the newest cover can’t be reached.'),
                image('background', 'Background photo (optional)'),
                { name: 'theme', type: 'select', defaultValue: 'red', label: 'Colour', options: [{ value: 'red', label: 'Red' }, { value: 'plum', label: 'Plum' }, { value: 'ink', label: 'Black' }, { value: 'gold', label: 'Gold' }] },
              ],
            },
          ],
        },
        {
          label: 'Stories',
          fields: [
            { name: 'featured', type: 'relationship', relationTo: 'posts', hasMany: true, maxRows: 3, label: 'Top stories', admin: { description: 'Up to 3: the big story and the two beside it. Empty places are filled with the newest articles.' } },
            { name: 'interviewsSection', type: 'relationship', relationTo: 'sections', label: 'Interviews: section' },
            text('interviewsTitle', 'Interviews: title', 'In conversation'),
            sections('topics', 'Topic blocks', 5, '', true),
          ],
        },
        {
          label: 'Founder tools',
          fields: [
            text('toolsTitle', 'Founder tools: title', 'Founder tools'),
            area('toolsText', 'Founder tools: text', 'Free, kept up to date by our editors, built for Canadian companies.'),
            retired(text('magazineTitle', 'Magazine: title', 'The magazine')),
            retired(area('magazineText', 'Magazine: text', "Startup Growth Magazine is free to read: founder interviews, funding news and practical advice for Canada's startups and scaleups.", 'Covers and links always come from read.canadiansme.ca.')),
            { name: 'magazinePoints', type: 'array', label: 'Magazine: points', maxRows: 5, admin: { hidden: true }, fields: [{ type: 'row', fields: [text('mark', 'Symbol'), { name: 'bold', type: 'text', required: true }, { name: 'text', type: 'text' }] }] },
          ],
        },
        {
          label: 'Topics page',
          description: 'The page /topics/, linked from the homepage.',
          fields: [
            text('exploreTitle', 'Title', 'Explore by topic'),
            area('exploreText', 'Text', "Pick a subject and dive in: every topic is packed with interviews, guides and stories from Canada's startup scene."),
            sections('explore', 'Sections', 12, 'Cards in this order. A section without articles is left out.'),
            retired(text('provincesTitle', 'Provinces: title', 'Business in your')),
            retired(text('provincesHighlight', 'Provinces: red word', 'province')),
            retired(area('provincesText', 'Provinces: text', 'Sales tax, workers’ compensation, payroll tax and provincial programs, tracked province by province.')),
          ],
        },
        {
          label: 'Get visible',
          description: 'How we put founders and patrons in front of people. The buttons "Share your story" and "Become a Patron" are always shown.',
          fields: [
            text('visibleTitle', 'Title', 'Get visible with us'),
            area('visibleText', 'Text', 'We put founders and patrons in front of Canada’s startup community, in the magazine, online and in person.'),
            titleText('visibleItems', 'Where people see you'),
            {
              name: 'promos',
              type: 'array',
              label: 'Coloured boxes',
              maxRows: 3,
              admin: { ...row, hidden: true },
              fields: [
                { name: 'title', type: 'text', required: true },
                text('kicker', 'Small label'),
                area('text', 'Text'),
                text('cta', 'Link text'),
                urlField('href', 'Where the box links to.', true),
                { name: 'style', type: 'select', defaultValue: 'red', options: [{ value: 'red', label: 'Red' }, { value: 'ink', label: 'Black' }, { value: 'paper', label: 'Light' }] },
              ],
            },
            retired(text('ctaTitle', 'Share your story: title', 'Building something in Canada? Tell us.')),
            retired(area('ctaText', 'Share your story: text', 'Founders pitch their story, raise or milestone to our editors. We read every one.')),
            retired(text('ctaButton', 'Share your story: button', 'Share your story')),
          ],
        },
      ],
    },
  ],
})
