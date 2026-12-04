# emonhossain.pro: SEO backlog

Ranked by impact ÷ effort. One topic per PR. Items marked **Emon** need his decision or facts; Claude must not invent them.

| # | Item | Impact | Effort | Status |
|---|---|---|---|---|
| 1 | Connected schema graph (Person @id, WebSite, ProfilePage, BreadcrumbList), 404 and thin /blog/ noindex, gate checks | High | S | PR open |
| 2 | About page: name in H1, entity intro, quick facts, rel="me", internal links | High | S | PR open |
| 3 | **Emon**: choose the source of truth (merge live source into `main`, deploy from CI); push or retire local `gh-pages` | High | S | Decision |
| 4 | **Emon**: Search Console: verify property, submit sitemap, inspect `/` and `/about/`, then record the baseline here | High | S | Needs Emon login |
| 5 | **Emon**: link emonhossain.pro from LinkedIn (website field + featured), YouTube, Facebook; send the list so `sameAs` can include them | High | S | Decision |
| 6 | **Emon**: one descriptor everywhere (e.g. "AI Systems Architect, Dhaka"); confirm Bangla spelling for `alternateName` | Med | S | Decision |
| 7 | Article 1: "n8n vs Make vs Zapier for a small business in Bangladesh" (n8n vs zapier us 1,600 KD 36; n8n vs make 720; make vs zapier 590). Needs Emon's real usage notes/screenshots | High | M | Ready to draft |
| 8 | Article 2: "WhatsApp automation for small businesses: what you can automate and what breaks the rules" (whatsapp automation us 320 KD 24) | High | M | Ready to draft |
| 9 | Article 3: "WhatsApp lead follow-up workflow in n8n" (n8n whatsapp us 480 KD 26), only with a workflow he built | Med | M | Needs workflow |
| 10 | Blog infrastructure: Astro content collection, `BlogPosting` schema with author @id, dates, RSS; merge /writing/ and /blog/ into one listing (301 the other) | High | M | Next PR |
| 11 | Thin pages: expand /sysmoai/, /bangladeshai/, /speaking/, /newsletter/ with real facts, or `noindex` them until ready | Med | S | Needs facts |
| 12 | **Emon**: back or remove "10+ hrs/week saved per client", "15 hours a week", "definitive research / 67 gaps across 15 domains" | Med | S | Decision |
| 13 | Remove or annotate links to sysmoai.com and bangladeshai.org while they return 402 | Med | S | Ready |
| 14 | Bangla pillar: "এআই কী, আর ব্যবসায় এটা দিয়ে কী করা যায়" (এআই bd 14,800, KD 35) with `lang="bn"` section and Bangla byline | Med | M | After #10 |
| 15 | Real square headshot for Person `image` | Low | S | Needs photo |
| 16 | Self-host Inter (2–3 weights) to remove render-blocking font CSS | Low | S | Ready |
| 17 | Sitemap gate: also fail when an indexable page is missing from `sitemap.xml` (or generate it) | Low | S | Ready |
| 18 | Articles 4–10 from the keyword map (AI readiness checklist, AI agents for small business, n8n automation examples, Notion CRM) | Med | L | After #7–#9 |
| 19 | HOLD: "seo expert in bangladesh" (1,600, KD 23): the site does not offer SEO services | — | — | HOLD |

## Rules for every content item

- No invented clients, results, numbers, awards or credentials.
- SYSmoAI is a brand/practice: never "company", "Ltd" or "Private Limited".
- No customer, order or sales counts in public content.
- First-person articles only with Emon's own material; otherwise write in an explainer voice and let him review.
- Do not mention or link other businesses beyond what the site already links (AI Premium Shop, SYSmoAI, BangladeshAI).
