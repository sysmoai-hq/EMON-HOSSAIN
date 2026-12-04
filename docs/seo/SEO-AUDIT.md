# emonhossain.pro: SEO audit

Date: 2026-12-04. Built from commit `ad11760` (the live source, see SEO-STATUS.md) and checked against the live site with curl. Severity: P0 = blocks ranking or trust, P1 = important, P2 = polish.

## 1. Source and deployment

| # | Finding | Severity |
|---|---|---|
| 1.1 | Live site is deployed by hand from an unpushed local `gh-pages` branch; GitHub `main` holds a different, older/stricter version (it removed public prices that are still live). Two diverging sources mean SEO fixes can be lost on the next manual deploy. | P0 |
| 1.2 | `sysmoai.com` and `bangladeshai.org` return HTTP 402 but are linked from the site (1 and 4 links) and were in `Person.sameAs`. | P1 |

## 2. Indexation and crawl

| # | Finding | Severity |
|---|---|---|
| 2.1 | Google indexation unconfirmed. No name query returns the site (web search, not Google). Verify the property in Search Console, submit `sitemap.xml`, inspect `/` and `/about/`. | P0 |
| 2.2 | `/blog/` is indexable but missing from the static sitemap. (Fixed in the structured-data PR.) | P2 |
| 2.3 | `404.html` was `index, follow`. (Fixed: now `noindex`.) | P2 |
| 2.4 | Sitemap is hand-written; new pages are easy to forget. The build gate now fails if the sitemap lists a missing or `noindex` page; it does not yet catch an indexable page that is missing. | P2 |
| 2.5 | robots.txt (Cloudflare managed) blocks AI training bots incl. Google-Extended and GoogleOther. This does not affect Google Search, but it may reduce how often AI assistants cite the site. Keep or relax as a policy decision. | P2 |
| 2.6 | Trailing-slash handling is correct (308 to `/route/`, canonicals with slash). | OK |

## 3. Entity, schema and E-E-A-T

| # | Finding | Severity |
|---|---|---|
| 3.1 | Each page carried an isolated `Person` blob with no `@id`, no WebSite, no WebPage type, no breadcrumbs. (Fixed: connected graph.) | P1 |
| 3.2 | `Person.sameAs` listed business sites (two of them down) instead of profiles of the person. Now LinkedIn only. Emon should confirm further profiles (GitHub, X, YouTube, Facebook) so they can be added. | P1 |
| 3.3 | The About page H1 was "Practitioner, Not Theorist" with no name; no plain "who is this" sentence; no internal links in the body. (Fixed in the About PR.) | P1 |
| 3.4 | Inconsistent descriptor: home H1 "AI systems strategist", title "AI Systems Architect", schema "AI Systems Architect & No-Code Automation Strategist". Pick one and use it everywhere, including LinkedIn. | P1 |
| 3.5 | No Bangla name anywhere (`ইমন হোসেন`). Add as `alternateName` once Emon confirms the spelling he uses. | P2 |
| 3.6 | Person `image` is the 1200×630 OG banner; a real square headshot would serve knowledge panels and AI answers better. | P2 |
| 3.7 | Claims that need evidence or removal (trust): "Thousands of customers served" (removed in About PR, per the no-internal-numbers rule), "10+ hrs/week saved per client" (home), "saves 15 hours a week" (about), "definitive research … 67 critical gaps across 15 domains" (about, /bangladeshai/). | P1 (decision for Emon) |
| 3.8 | SYSmoAI must stay a "practice/brand", never a company or Ltd: it is not incorporated. The /sysmoai/ page calls it "The Consulting Arm" and uses "we"; no incorporation claim was found. | Watch |
| 3.9 | Public prices on home, /services/ and the contact form (4,999 / 24,999+ / 14,999/mo / 49,999+ BDT). GitHub `main` removed them as stale. Pricing is Emon's decision; not changed here. | Decision |

## 4. Content

| # | Finding | Severity |
|---|---|---|
| 4.1 | Thin pages: /bangladeshai/ (~46 words), /sysmoai/ (~55), /speaking/ (~39), /newsletter/ (~44). Thin pages dilute a DR-7 site. Expand with real facts or `noindex` until they have them. | P1 |
| 4.2 | No published articles. The 3 posts are "coming soon" stubs (`noindex`, correct). /writing/ and /blog/ list the same three stubs: two listing pages for zero content. Merge into one. | P0 for growth |
| 4.3 | No Bangla content although the audience is Bangladeshi; `এআই` is the only large Bangla term found (14,800/month bd, KD 35). | P1 |
| 4.4 | Titles and descriptions are within length; privacy/terms use "EMON HOSSAIN" in capitals. | P2 |

## 5. Performance and accessibility (quick check)

- Whole build is 469 KB, one 17 KB CSS file, no JS framework: fast.
- Google Fonts is render-blocking (Inter 5 weights). Self-host or cut to 2–3 weights. P2.
- Decorative images use `alt=""`; the portrait has a real alt. OK.

## 6. Name collisions (from SERP research)

Cricketers Parvez Hossain Emon and Iqbal Hossain Emon own the bare name; "David Emon" (crime news) also appears; emon-os.vercel.app and a Fiverr seller "emonautoflow" sit in the same automation niche. Strategy: always pair the name with a qualifier (AI, automation, SYSmoAI, Dhaka) and make every external profile link to emonhossain.pro.
