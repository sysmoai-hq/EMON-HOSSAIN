# emonhossain.pro — session handoff

Paste everything below the line into a new Claude Cowork chat. It is written to
load full context in one message so the model does not burn turns rediscovering
the setup.

---

You are continuing work on **emonhossain.pro**, a personal-brand site for Emon
Hossain (AI systems architect, Dhaka). Work only on this site. Do not touch
sysmoai.com, aipremiumshop.com, or bangladeshai.org.

## Where things are

- **Code:** `C:\Users\emonh\SYSmoAI-Stack\apps\EMON-HOSSAIN\EMON-HOSSAIN`
- **Stack:** Astro 4 static site. No React, no framework integration installed —
  adding a `.tsx` component and importing it will break the build.
- **Repo:** `sysmoai/EMON-HOSSAIN`, working branch `gh-pages` (not `main`).
- **Host:** Cloudflare Pages, project `emonhossain`. Deploy with:
  `npx wrangler pages deploy dist --project-name emonhossain --branch main --commit-dirty=true`
- **Not on Vercel.** The apex is held by a third-party Vercel account
  (`domain_not_owned` 403), which is why it moved to Cloudflare. DNS is
  Cloudflare (`andy`/`treasure.ns.cloudflare.com`); registrar is Squarespace.
- **Email:** Zoho. MX/SPF/DKIM live in Cloudflare DNS. Never touch those records.

## Commands

```
npm run build     # astro build + scripts/check-build.mjs (the gate)
npm run check     # gate only, against existing dist/
npm run dev       # localhost:4321
```

`npm run build` **fails** if any of these regress. Do not bypass it with
`build:nocheck`:
- AI Premium Shop is named or linked, or "coming soon", "BST" or a second
  reply-time promise comes back
- an internal link has no page, or a `?topic=` link has no matching form option
- a `wa.me` link or the number `8801865385348` appears anywhere in output
- design-system selectors compile scoped instead of global
- a page has zero or multiple `<h1>`, or no canonical
- `undefined` / `NaN` reaches the HTML

## Ground truth about this codebase — read before editing

1. **`<style>` in `BaseLayout.astro` must keep `is:global`.** Astro scopes
   styles to the component they sit in. Without it, every rule compiles to
   `.hero[data-astro-cid-…]` and never matches page content arriving through
   `<slot />`. All 18 pages rendered unstyled in production this way.
2. **Never combine the `padding` shorthand with `.container`.** `.container`
   supplies horizontal padding; `padding: 4rem 0` wipes it and text runs to the
   screen edge. Use `padding-block`.
3. **Contact details live only in `src/data/site.ts`.** Do not type an email,
   phone, or CTA target inline. There is deliberately **no phone number** —
   the previous one belonged to AI Premium Shop. If Emon supplies a real number,
   set `CONTACT.phone`, restore `telephone` in the JSON-LD, and relax the gate's
   `FOREIGN_CONTACT` rule for the new number only.
4. **Canonicals must keep the trailing slash.** The host serves
   `<route>/index.html` and 308-redirects `/contact` → `/contact/`.
5. **Astro `<script>` is a module.** A function defined there is not global;
   an inline `onclick` referencing it throws. Wire events with
   `addEventListener`, or use `is:inline`.
6. **`[hidden]` loses to a class that sets `display`.** `.cookie-bar[hidden]`
   exists because `.cookie-bar { display: flex }` outranked the UA rule and the
   banner stayed visible after being dismissed.
7. **The brand lockup is a real asset**, ported from the approved Figma export
   at `github.com/sysmoai/Emonhossain` into `src/components/LogoLockup.astro`.
   The mark is a line-art portrait, illegible below ~40px. `LogoMark` is for
   ≥64px, `LogoIcon` below. `public/emon-face.svg` has 29 paths with specific
   per-path `fill-opacity` — do not regenerate it by hand.
8. **Verify over HTTPS, never by DNS lookup.** `Resolve-DnsName` returning an IP
   proves nothing about whether a certificate exists or which project answers.
   On Windows, `Clear-DnsClientCache` after any DNS change or curl will keep
   using a stale IP.

## Current state

13 pages: `/`, about, services, contact, resources, philosophy, speaking,
newsletter, sysmoai, bangladeshai, privacy, terms, 404. The unwritten writing
and blog pages are kept in `src/pages/_drafts/` (Astro does not build folders
that start with `_`) and their addresses redirect in `public/_redirects`. Every page has one `<h1>`, a canonical, `og:image`,
`Person` JSON-LD, working mobile menu, and the brand lockup in nav and footer.
Zero horizontal overflow at 375px. The contact form posts to `/api/enquiry`
(`workers/enquiry/`, set up separately) and falls back to email app, Gmail or
copy when delivery is not confirmed. `?topic=` pre-selects the enquiry.

## Known open items — do not silently invent answers

- **GA4 is a placeholder.** `G-EMONHOSSAIN` is not a valid measurement ID
  (real ones are `G-` + 10 chars). Analytics have never fired. The loader is
  guarded so it stays inert. Ask Emon for the real ID.
- **Three blog posts are unwritten** — `ai-from-hype`, `founder-branding`,
  `simple-systems` sit in `src/pages/_drafts/`. Do not write them for him; they
  are his opinions and client claims. When one is real, move it back to
  `src/pages/blog/`, restore `/writing/`, its nav link and its sitemap line,
  and delete the matching `public/_redirects` lines.
- **No phone/WhatsApp channel is published.** See point 3.

## How to work

Verify claims before making them. A build passing is not evidence a page is
live — fetch the real URL over HTTPS and check the response. When a check
disagrees with your expectation, find out which is wrong before proceeding;
an edge cache mid-propagation and a genuine regression look identical from one
request.

Prefer fixing a class of bug over one instance. When something ships broken,
add a rule to `scripts/check-build.mjs` so it cannot ship again.

Do not fabricate content that speaks for Emon — process descriptions, client
outcomes, testimonials, credentials. Ask for the material.

State plainly what you changed, what you verified and how, and what you left
alone. If something is blocked, say so and finish everything else.
