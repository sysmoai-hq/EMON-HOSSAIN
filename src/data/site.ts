/**
 * Single source of truth for contact details and CTA destinations.
 *
 * Contact info was previously hardcoded across six files, which is how an
 * AI Premium Shop WhatsApp number ended up on every CTA of this site. Import
 * from here instead of typing a number, address, or CTA target inline.
 */

export const SITE_URL = 'https://emonhossain.pro';

/** schema.org @id of SYSmoAI, shared by the layout graph and the service list. */
export const SYSMOAI_ID = `${SITE_URL}/#sysmoai`;

export const CONTACT = {
  email: 'contact@emonhossain.pro',
  location: 'Dhaka, Bangladesh',
  /** "BST" reads as British Summer Time to visitors abroad, so spell the zone out. */
  hours: 'Sunday to Thursday, 10 AM to 7 PM Bangladesh time (GMT+6)',
  /** The one reply-time promise on the site. Every page renders this string. */
  replyTime: 'within 24 hours, Sunday to Thursday',
  linkedin: 'https://www.linkedin.com/in/emonhossainpro/',
  /**
   * No phone/WhatsApp channel is published for this site. The only number
   * previously used here belonged to AI Premium Shop and was removed on
   * 10 Aug 2026. Add one here (and re-add the schema `telephone` field in
   * BaseLayout) only when a number that genuinely belongs to this brand exists.
   */
  phone: null as string | null,
} as const;

/** Primary conversion target. Everything that used to open WhatsApp points here. */
export const PRIMARY_CTA = {
  href: '/contact/',
  label: 'Get in touch',
} as const;

/**
 * Builds a link to the contact form with the enquiry pre-selected, so a CTA
 * on a service card still carries its context through to the message.
 */
export function contactFor(topic: string): string {
  return `/contact/?topic=${encodeURIComponent(topic)}`;
}

/**
 * Published prices, one place only. Cards, meta text and the contact form all
 * read these, so a price cannot say one thing on a card and another in the form.
 */
export const PRICES = {
  audit: '4,999 BDT',
  sprint: 'From 24,999 BDT',
  retainer: '14,999 BDT / month',
  consultation: '4,999 BDT / hour',
  /** 2-hour minimum at the published hourly price. */
  consultationMinimum: '2-hour minimum: 9,998 BDT',
  workshop: 'From 49,999 BDT',
} as const;

/** Topics offered in the contact form's dropdown. */
export const TOPICS = {
  call: 'Free 15-minute discovery call',
  audit: `AI Profit Audit — ${PRICES.audit}`,
  sprint: `Workflow Build Sprint — ${PRICES.sprint}`,
  retainer: `Advisory Retainer — ${PRICES.retainer}`,
  consultation: `1:1 Consultation — ${PRICES.consultation} (2-hour minimum)`,
  workshop: `Enterprise Workshop — ${PRICES.workshop}`,
  speaking: 'Speaking or workshop enquiry',
  kit: 'Free Notion CEO OS kit',
  other: 'Something else',
} as const;

export const CONTACT_TOPICS = Object.values(TOPICS);
