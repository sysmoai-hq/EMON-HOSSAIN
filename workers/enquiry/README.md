# Contact form delivery

A small Cloudflare Worker behind `POST https://emonhossain.pro/api/enquiry`. It emails each enquiry to the
site's inbox with Reply-To set to the visitor. It stores nothing. The site itself stays a static Pages upload.

If this Worker is missing, down or not set up, the contact page shows "Your message was not sent" and offers the
same message through the visitor's email app, Gmail or copy. So the site can go live before or after the Worker
without losing an enquiry silently.

## One-time setup (needs Emon's approval: it adds DNS records and a live Worker)

Cost: none. Cloudflare sends to a verified destination address for free, on the Workers Free plan too.

1. **Sending address.** Email Service > Email Sending > Onboard Domain > `forms.emonhossain.pro`.
   Use this subdomain, not `emonhossain.pro` itself: onboarding adds a `p=reject` DMARC record when a name has
   none, and on the main domain that could affect mail already sent from there. It adds records under
   `forms.emonhossain.pro` only. The existing mail records are not touched.
   Then turn **Email preview** off for it, so Cloudflare does not keep message bodies.
2. **Receiving address.** Add `contact@emonhossain.pro` as a destination address and click the link that arrives there.
3. **Worker.** `cd workers/enquiry && npx wrangler deploy`
4. **Site.** Build and deploy the site as usual (see HANDOFF.md).
5. **Check.** Send one message from the live form, see it arrive, and press Reply to see the visitor's address.

Undo: delete the Worker (the form falls back at once), then remove `forms.emonhossain.pro` from Email Sending.

## Spam protection

- Hidden field that people never see, and a minimum fill time of 2 seconds.
- 5 messages a minute per visitor IP. Requests from other websites are refused.
- The Worker can only mail `contact@emonhossain.pro`, so it cannot be used to send mail to anyone else.

A refused message is never reported as sent. If spam still gets through, add Cloudflare Turnstile.

## Test

`npm test` from the repository root runs the unit tests; nothing is sent.
`npx wrangler dev` here runs it locally with email simulated.
