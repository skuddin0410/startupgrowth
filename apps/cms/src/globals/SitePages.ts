import type { Field } from 'payload'

import { GROUP, textList, urlField } from '../collections/site/helpers'
import { area, emailField, image, row, siteGlobal, text, titleText } from './helpers'

const person = (extra: Field[] = []): Field[] => [{ name: 'name', type: 'text', required: true }, text('role', 'Role'), image('photo', 'Photo', 'Square. Empty: initials are shown.'), emailField('email'), text('phone'), ...extra]

export const AboutPage = siteGlobal(
  {
    slug: 'about-page',
    label: 'About us page',
    admin: { group: GROUP.pages },
    fields: [
      {
        type: 'tabs',
        tabs: [
          { label: 'Top', fields: [text('headline'), area('intro'), textList('channels', 'Channels (Magazine, Podcast…)'), text('whatHeading', 'Who we are: title'), area('whatText', 'Who we are: text', undefined, 'A blank line starts a new paragraph.'), image('whatImage', 'Who we are: picture')] },
          { label: 'Readers & offer', fields: [text('audienceHeading', 'Our readers: title'), titleText('audience', 'Our readers'), text('whyHeading', 'Why: small title'), area('whyQuote', 'Why: large quote'), area('whyText', 'Why: text', undefined, 'A blank line starts a new paragraph.'), text('offerHeading', 'For founders: title'), titleText('offer', 'For founders')] },
          { label: 'Letter', fields: [text('letterHeading', 'Title'), area('letterText', 'Text', undefined, 'A blank line starts a new paragraph.'), text('letterSignoff', 'Sign-off'), text('letterName', 'Name'), text('letterRole', 'Role'), image('letterImage', 'Portrait')] },
          { label: 'Team', fields: [{ name: 'team', type: 'array', admin: row, fields: [{ name: 'name', type: 'text', required: true }, text('role', 'Role'), image('photo', 'Photo')] }] },
        ],
      },
    ],
  },
  ['/about-us/'],
)

export const TeamPage = siteGlobal(
  {
    slug: 'team-page',
    label: 'Our team page',
    admin: { group: GROUP.pages },
    fields: [
      area('intro', 'Text at the top', 'Meet the team that publishes Startup Growth Magazine, hosts the Startup Growth Podcast and celebrates Canada’s founders at the CanadianSME Startup Growth Awards.'),
      { name: 'leader', type: 'array', maxRows: 1, label: 'Founder (large card)', admin: row, fields: person([area('bio', 'Biography')]) },
      { name: 'members', type: 'array', label: 'Team', admin: { ...row, description: 'Someone who is also an author gets a link to their stories.' }, fields: person() },
      { name: 'routes', type: 'array', label: 'Reach the right team', admin: row, fields: [{ name: 'title', type: 'text', required: true }, text('kicker', 'Small label'), area('text', 'Text'), emailField('email')] },
      { name: 'events', type: 'array', label: 'Where to find the team', admin: row, fields: [{ name: 'name', type: 'text', required: true }, text('kicker', 'Small label'), text('where', 'Place'), area('text', 'Text'), urlField('url', undefined, true), text('linkLabel', 'Link text')] },
    ],
  },
  ['/our-team/'],
)

export const ContactPage = siteGlobal(
  {
    slug: 'contact-page',
    label: 'Contact page',
    admin: { group: GROUP.pages },
    fields: [
      area('intro', 'Text at the top'),
      { name: 'rows', type: 'array', label: 'Email addresses', admin: row, fields: [{ name: 'label', type: 'text', required: true }, emailField('email')] },
      textList('phones', 'Phone numbers'),
      area('office', 'Office address', undefined, 'One line per line.'),
      {
        type: 'row',
        fields: [
          { name: 'filloutId', type: 'text', label: 'Contact form: Fillout form id', validate: (v: unknown) => (!v || (typeof v === 'string' && /^[\w-]{4,40}$/.test(v)) ? true : 'Letters and numbers only') },
          { name: 'filloutDomain', type: 'text', label: 'Contact form: Fillout domain', defaultValue: 'forms.canadiansme.ca', validate: (v: unknown) => (!v || (typeof v === 'string' && /^([a-z0-9-]+\.)*(canadiansme\.ca|fillout\.com)$/.test(v)) ? true : 'Use forms.canadiansme.ca or a fillout.com address') },
        ],
      },
    ],
  },
  ['/contact-us/'],
)

export const PodcastPage = siteGlobal(
  {
    slug: 'podcast-page',
    label: 'Podcast page',
    admin: { group: GROUP.pages, description: 'Episodes are the articles in the Podcast category; the newest is shown first.' },
    fields: [
      text('headline', 'Title', 'Founders, in their own words'),
      area('intro', 'Text'),
      image('image', 'Picture'),
      { name: 'category', type: 'relationship', relationTo: 'categories', label: 'Category with the episodes' },
      { name: 'videos', type: 'array', label: 'Video interviews', admin: row, fields: [{ name: 'youtubeId', type: 'text', required: true, label: 'YouTube video id', admin: { description: 'The part after watch?v= in the video’s address.' }, validate: (v: unknown) => (typeof v === 'string' && /^[\w-]{6,20}$/.test(v) ? true : 'Only the id, e.g. Aymh1PXrI6M') }, text('title', 'Title')] },
    ],
  },
  ['/podcast/'],
)

export const FounderTools = siteGlobal(
  {
    slug: 'founder-tools',
    label: 'Tax rates & tool data',
    admin: { group: GROUP.tools, description: 'Numbers used by the calculators and checkers. Re-check each month and after every federal or provincial budget.' },
    fields: [
      { type: 'row', fields: [text('checkedBy', 'Checked by', undefined, 'Shown on every tool with the date. Empty: nothing is shown.'), text('checkedOn', 'Checked on', undefined, 'e.g. December 1, 2026')] },
      {
        name: 'sred',
        type: 'group',
        label: 'SR&ED credit',
        fields: [{ type: 'row', fields: [{ name: 'limit', type: 'number', required: true, defaultValue: 6000000, min: 0, label: 'Spending limit for the enhanced rate ($)' }, { name: 'enhanced', type: 'number', required: true, defaultValue: 35, min: 0, max: 100, label: 'Enhanced rate (%)' }, { name: 'basic', type: 'number', required: true, defaultValue: 15, min: 0, max: 100, label: 'Basic rate (%)' }] }],
      },
      { name: 'gstThreshold', type: 'number', required: true, defaultValue: 30000, min: 0, label: 'GST/HST small supplier limit ($)' },
      {
        name: 'gstRates',
        type: 'array',
        label: 'GST/HST rate by province',
        admin: row,
        fields: [
          { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'code', type: 'text', required: true }, { name: 'rate', type: 'number', required: true, label: 'Rate (%)' }] },
          { name: 'note', type: 'text' },
          { name: 'provincial', type: 'checkbox', label: 'Has a separate provincial sales tax' },
        ],
      },
      titleText('changes', 'Deadlines page: recently changed, already in force'),
      { name: 'help', type: 'array', label: 'Founder tools page: free help from public programs', admin: row, fields: [{ name: 'name', type: 'text', required: true }, area('text', 'Text'), urlField('url', undefined, true)] },
    ],
  },
  ['/tools/'],
)

export const PatronPage = siteGlobal(
  {
    slug: 'patron-page',
    label: 'Become a Patron page',
    admin: { group: GROUP.pages, description: 'startupgrowth.ca/become-a-patron/' },
    fields: [
      text('headline', 'Title', 'Become a Startup Growth Patron'),
      area('intro', 'Text', 'Startup Growth Patrons help Canadian founders get seen. In return, we put your organization in front of the people building the country’s next companies.'),
      {
        name: 'stats',
        type: 'array',
        label: 'Audience numbers',
        maxRows: 6,
        admin: { description: 'Only confirmed numbers. Empty: the block is hidden.' },
        fields: [{ type: 'row', fields: [{ name: 'value', type: 'text', required: true, label: 'Number' }, { name: 'label', type: 'text', required: true, label: 'What it counts' }] }],
      },
      text('programTitle', 'Program: title', 'The Startup Growth Patrons program'),
      area('programText', 'Program: text', undefined, 'A blank line starts a new paragraph.'),
      titleText('benefits', 'Where patrons are seen'),
      urlField('mediaKitUrl', 'Link to the final media kit (PDF). Empty: the button is hidden.'),
      text('contactName', 'Contact: name'),
      text('contactRole', 'Contact: role'),
      emailField('contactEmail', 'Contact: email'),
      text('contactPhone', 'Contact: phone'),
    ],
  },
  ['/become-a-patron/'],
)
