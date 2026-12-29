import type { CollectionConfig } from 'payload'

import { hasRole } from '../../access'

const staff = ({ req }: { req: any }) => hasRole(req.user, 'admin', 'editor')

/**
 * Newsletter subscribers. Written by the website forms (/api/forms) and kept in
 * step with Mailchimp (double opt-in, unsubscribes).
 * Mailchimp is the list that is actually emailed; this is the team's view of it.
 */
export const NewsletterSubscribers: CollectionConfig = {
  slug: 'newsletter-subscribers',
  labels: { singular: 'Subscriber', plural: 'Subscribers' },
  admin: {
    group: 'Audience',
    useAsTitle: 'email',
    defaultColumns: ['email', 'firstName', 'lastName', 'status', 'createdAt'],
    listSearchableFields: ['email', 'firstName', 'lastName'],
    description:
      'Everyone who signed up for the newsletter. ' +
      '"Waiting to confirm" means they have not clicked the confirmation email yet and will not receive the newsletter until they do.',
  },
  access: {
    read: staff,
    create: staff,
    update: staff,
    delete: ({ req }) => hasRole(req.user as never, 'admin'),
  },
  defaultSort: '-createdAt',
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    { name: 'firstName', type: 'text' },
    { name: 'lastName', type: 'text' },
    { name: 'stage', type: 'text', label: 'Business stage' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: [
        { label: 'Waiting to confirm', value: 'pending' },
        { label: 'Subscribed', value: 'subscribed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
        { label: 'Bounced (removed by Mailchimp)', value: 'cleaned' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'source', type: 'text', admin: { position: 'sidebar', readOnly: true, description: 'Which form they used.' } },
    {
      name: 'consent',
      type: 'group',
      admin: { description: 'What they agreed to, and when (kept for CASL).' },
      fields: [
        { name: 'text', type: 'textarea', admin: { readOnly: true } },
        { name: 'at', type: 'date', admin: { readOnly: true } },
      ],
    },
    { name: 'mailchimp', label: 'Mailing list', type: 'text', admin: { position: 'sidebar', readOnly: true, description: 'What MailerLite answered. MailerLite is the list that is emailed.' } },
  ],
  timestamps: true,
}
