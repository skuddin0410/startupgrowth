/**
 * Outgoing email (form notifications, password resets) through the company's Google Workspace.
 *
 * Hosting settings (CMS app):
 *   SMTP_USER   the sending mailbox, e.g. info@startupgrowthmagazine.ca
 *   SMTP_PASS   a Google App Password for that mailbox (16 letters; spaces are fine)
 *   SMTP_HOST   optional, default smtp.gmail.com     SMTP_PORT  optional, default 465
 *   SMTP_FROM_NAME optional, default "Startup Growth Magazine"
 * Without SMTP_USER/SMTP_PASS no email is sent (Payload logs it instead) and forms keep working.
 */
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

export const smtpConfigured = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS)

export const emailAdapter = () => {
  if (!smtpConfigured()) return undefined
  const port = Number(process.env.SMTP_PORT || 465)
  return nodemailerAdapter({
    defaultFromAddress: process.env.SMTP_USER as string,
    defaultFromName: process.env.SMTP_FROM_NAME || 'Startup Growth Magazine',
    skipVerify: true, // don't open an SMTP connection at every cold start
    transportOptions: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: String(process.env.SMTP_PASS).replace(/\s+/g, '') },
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 8000,
    },
  })
}
