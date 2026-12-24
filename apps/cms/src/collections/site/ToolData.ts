import type { CollectionConfig } from 'payload'

import { anyone, canPublishTools, isStaff } from '../../access'
import { GROUP, orderField, siteHooks, urlField } from './helpers'

const active = { name: 'active', type: 'checkbox', defaultValue: true, label: 'Show on the website', index: true, admin: { position: 'sidebar' } } as const

/** Programs in the Funding Finder (/tools/funding-finder/). */
export const FundingPrograms: CollectionConfig = {
  slug: 'funding-programs',
  labels: { singular: 'Funding program', plural: 'Funding programs' },
  admin: { group: GROUP.tools, useAsTitle: 'name', defaultColumns: ['name', 'type', 'use', 'deadline', 'active'], description: 'The Funding Finder. Check every program against its official page each month and after every budget.' },
  access: { read: anyone, create: canPublishTools, update: canPublishTools, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'body', type: 'text', required: true, label: 'Run by' },
    {
      type: 'row',
      fields: [
        { name: 'type', type: 'select', required: true, label: 'Type (filter)', options: [{ value: 'grant', label: 'Grants' }, { value: 'credit', label: 'Tax credits' }, { value: 'loan', label: 'Loans' }, { value: 'wage', label: 'Wage subsidies' }, { value: 'equity', label: 'Equity' }] },
        { name: 'typeLabel', type: 'text', required: true, label: 'Type as shown on the card' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'use', type: 'select', required: true, label: 'What it’s for (filter)', options: [{ value: 'rd', label: 'R&D & innovation' }, { value: 'hire', label: 'Hiring' }, { value: 'export', label: 'Export' }, { value: 'capital', label: 'Growth capital' }, { value: 'defence', label: 'Defence & dual-use' }] },
        { name: 'useLabel', type: 'text', required: true, label: 'What it’s for, as shown on the card' },
      ],
    },
    { name: 'desc', type: 'textarea', required: true, label: 'Description' },
    { name: 'amount', type: 'text', required: true, label: 'How much' },
    { name: 'who', type: 'text', required: true, label: 'Who can apply' },
    { name: 'deadline', type: 'text', required: true, label: 'Next deadline' },
    { name: 'source', type: 'text', required: true, label: 'Source (site name)' },
    urlField('url', 'Official page.', true),
    urlField('guide', 'Optional: our own article about it, e.g. /sred-just-doubled/'),
    active,
    orderField,
  ],
  hooks: siteHooks('funding-programs', () => [], () => ['/tools/funding-finder/']),
}

/** Dates for everyone in Founder Deadlines (/tools/deadlines/). A company's own dates are worked out by the page. */
export const Deadlines: CollectionConfig = {
  slug: 'deadlines',
  labels: { singular: 'Founder deadline', plural: 'Founder deadlines' },
  admin: { group: GROUP.tools, useAsTitle: 'title', defaultColumns: ['title', 'date', 'topic', 'active'], description: 'Dates that are the same for every company. Past dates show as "Passed"; untick them when they are no longer useful.' },
  access: { read: anyone, create: canPublishTools, update: canPublishTools, delete: isStaff },
  defaultSort: 'date',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      // Stored as plain text so the day never shifts with the editor's time zone.
      name: 'date',
      type: 'text',
      required: true,
      index: true,
      admin: { description: 'Year-month-day, e.g. 2027-03-01' },
      validate: (v: unknown) => (typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) ? true : 'Write the date like 2027-03-01'),
    },
    { name: 'topic', type: 'select', required: true, options: [{ value: 'tax', label: 'Corporate tax' }, { value: 'sred', label: 'SR&ED' }, { value: 'gst', label: 'GST/HST' }, { value: 'payroll', label: 'Payroll' }, { value: 'funding', label: 'Funding' }] },
    { name: 'desc', type: 'textarea', required: true, label: 'Description' },
    { name: 'source', type: 'text', required: true },
    { name: 'tbc', type: 'checkbox', label: 'Exact day not confirmed yet (shows "TBC")' },
    active,
  ],
  hooks: siteHooks('deadlines', () => [], () => ['/tools/deadlines/']),
}
