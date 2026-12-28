/**
 * Single source of truth for contact details and CTA destinations.
 *
 * Contact info was previously hardcoded across six files, which is how an
 * AI Premium Shop WhatsApp number ended up on every CTA of this site. Import
 * from here instead of typing a number, address, or CTA target inline.
 */

export const SITE_URL = 'https://emonhossain.pro';

export const CONTACT = {
  email: 'contact@emonhossain.pro',
  location: 'Dhaka, Bangladesh',
  hours: 'Sun-Thu 10 AM - 7 PM BST',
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

/** Topics offered in the contact form's dropdown. */
export const CONTACT_TOPICS = [
  'AI Profit Audit — 4,999 BDT',
  'Workflow Build Sprint — 24,999+ BDT',
  'Advisory Retainer — 14,999/mo',
  '1:1 Consultation — 4,999/hr',
  'Enterprise Workshop — 49,999+ BDT',
  'Free 15-minute discovery call',
  'Speaking or workshop enquiry',
  'Free Notion CEO OS kit',
  'Something else',
] as const;
