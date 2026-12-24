import type { Field } from 'payload'

import { GROUP, textList, urlField } from '../collections/site/helpers'
import { area, button, image, row, siteGlobal, text } from './helpers'

const sections = (name: string, label: string, maxRows: number, description: string): Field => ({ name, type: 'relationship', relationTo: 'sections', hasMany: true, maxRows, label, admin: { description } })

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
          label: 'Slider',
          fields: [
            { name: 'autoplaySeconds', type: 'number', defaultValue: 7, min: 3, max: 30, label: 'Seconds per slide' },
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
            sections('topics', 'Topic blocks', 5, 'Each shows its newest 5 articles.'),
          ],
        },
        {
          label: 'Tools & magazine',
          fields: [
            text('toolsTitle', 'Founder tools: title', 'Founder tools'),
            area('toolsText', 'Founder tools: text', 'Free, kept up to date by our editors, built for Canadian companies.'),
            text('magazineTitle', 'Magazine: title', 'The magazine'),
            area('magazineText', 'Magazine: text', "Startup Growth Magazine is free to read: founder interviews, funding news and practical advice for Canada's startups and scaleups.", 'Covers and links always come from read.canadiansme.ca.'),
            { name: 'magazinePoints', type: 'array', label: 'Magazine: points', maxRows: 5, fields: [{ type: 'row', fields: [text('mark', 'Symbol'), { name: 'bold', type: 'text', required: true }, { name: 'text', type: 'text' }] }] },
          ],
        },
        {
          label: 'Explore & provinces',
          fields: [
            text('exploreTitle', 'Explore: title', 'Explore by topic'),
            area('exploreText', 'Explore: text', "Pick a subject and dive in: every topic is packed with interviews, guides and stories from Canada's startup scene."),
            sections('explore', 'Explore: sections', 12, 'Cards in this order. A section without articles is left out.'),
            { type: 'row', fields: [text('provincesTitle', 'Provinces: title', 'Business in your'), text('provincesHighlight', 'Provinces: red word', 'province')] },
            area('provincesText', 'Provinces: text', 'Sales tax, workers’ compensation, payroll tax and provincial programs, tracked province by province.'),
          ],
        },
        {
          label: 'Bottom',
          fields: [
            {
              name: 'promos',
              type: 'array',
              label: 'Coloured boxes',
              maxRows: 3,
              admin: { ...row, description: '{articles} becomes the current number of articles.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                text('kicker', 'Small label'),
                area('text', 'Text'),
                text('cta', 'Link text'),
                urlField('href', 'Where the box links to.', true),
                { name: 'style', type: 'select', defaultValue: 'red', options: [{ value: 'red', label: 'Red' }, { value: 'ink', label: 'Black' }, { value: 'paper', label: 'Light' }] },
              ],
            },
            text('ctaTitle', 'Share your story: title', 'Building something in Canada? Tell us.'),
            area('ctaText', 'Share your story: text', 'Founders pitch their story, raise or milestone to our editors. We read every one.'),
            text('ctaButton', 'Share your story: button', 'Share your story'),
          ],
        },
      ],
    },
  ],
})
