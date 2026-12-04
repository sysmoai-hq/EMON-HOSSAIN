# emonhossain.pro: SEO status

Baseline date: 2026-12-04. Owner of this file: the SEO stream. Update it monthly.

## সংক্ষেপে (বাংলা)

- সাইট লাইভ (HTTP 200), কিন্তু গুগলে নিজের নামেও এখনো দেখা যায় না। Semrush-এ বাংলাদেশ বা আমেরিকায় কোনো র‍্যাংকিং কীওয়ার্ড নেই; Ahrefs DR ৭।
- "Emon Hossain" নামে মাসে বাংলাদেশে ১৪০টি সার্চ হয়, কিন্তু বেশিরভাগই ক্রিকেটারদের (পারভেজ হোসেন ইমন, ইকবাল হোসেন ইমন) খোঁজে। তাই শুধু নাম নয়, "নাম + AI/অটোমেশন/SYSmoAI" জেতাই প্রথম লক্ষ্য।
- লাইভ সাইট GitHub-এর `main` থেকে নয়, একটি লোকাল `gh-pages` ব্রাঞ্চ থেকে হাতে ডিপ্লয় করা। সেই কোড এখন `site/live-source-20261204` ব্রাঞ্চে রাখা হয়েছে, আর সব SEO PR ওই ব্রাঞ্চের ওপর।
- বাস্তব পূর্বাভাস: ৩ মাসে মাসে ৫০–২০০, ৬ মাসে ২০০–৮০০, ১২ মাসে ৮০০–৩,০০০ অর্গানিক ভিজিট (নিয়মিত আর্টিকেল ও কিছু ব্যাকলিংক হলে)। মাসে ১,০০,০০০ ভিজিট একটি ব্যক্তিগত সাইটের জন্য বহু বছরের লক্ষ্য; নিচে হিসাব দেওয়া আছে।

## Baseline (measured 2026-12-04)

| Metric | Value | Source |
|---|---|---|
| Live status | 200, `index, follow`, correct canonicals, Cloudflare | curl |
| Pages built | 18 (13 in sitemap; 3 blog posts are `noindex` stubs of ~40 words) | `npm run build` |
| Ahrefs Domain Rating | 7.0 | Ahrefs free endpoint |
| Ranking keywords | 0 in bd, 0 in us; 1 in fr (about 3 visits) | Semrush domain_ranks |
| "emon hossain" volume | 140/month bd, 20/month us (mostly other people) | Semrush |
| Name + qualifier ("emon hossain ai", "... automation", "ইমন হোসেন", "sysmoai") | no data | Semrush bd |
| Site in name results | not found for 7 name queries | web search (not Google; confirm in Search Console) |
| Organic traffic | unknown: no Search Console data was read in this pass | — |
| Indexation in Google | unconfirmed | needs Search Console URL Inspection |

### Where the live site comes from

- GitHub `sysmoai-hq/EMON-HOSSAIN` `main` is **not** what is live. The live HTML matches commit `ad11760` on a local `gh-pages` branch at `C:\Users\emonh\EMON-Control\CORTEX\WORKSPACES\U07-EMON-PRO\repos\EMON-HOSSAIN`, 15 commits ahead of `origin/gh-pages` and never pushed. It is deployed by hand with `wrangler pages deploy` (see HANDOFF.md on that branch).
- On 2026-12-04 that exact commit was pushed as `site/live-source-20261204` so the work is no longer only on one disk. Nothing was deployed and `gh-pages` / `main` were not touched.
- The old local folder `C:\Users\emonh\Projects\emonhossain.pro` points at `sysmoai/emonhossain.pro`, which no longer exists. It is an older, unrelated Astro build; do not use it.
- Decision for Emon: make one branch the source of truth (recommended: merge the live source into `main` and deploy from CI), otherwise fixes keep landing on the wrong branch.

## Realistic forecast

Assumes the backlog P0/P1 items ship in December, two real articles a month from January (each with Emon's own screenshots or workflows), the site linked from his LinkedIn and other real profiles, and 5–10 genuine referring domains in the first 6 months.

| Horizon | Organic visits / month | What drives it |
|---|---|---|
| 3 months (Mar 2027) | 50–200 | Name + qualifier searches, LinkedIn-referred brand searches, first 4–6 articles starting to index |
| 6 months (Jun 2027) | 200–800 | Comparison/how-to articles on low-difficulty US terms (n8n vs make 720, make vs zapier 590, n8n whatsapp 480, whatsapp automation 320) reaching page 1–2 |
| 12 months (Dec 2027) | 800–3,000 | 20–25 articles, a Bangla pillar (এআই 14,800/month bd, KD 35), DR in the 15–25 range |

If articles are not published, expect the 3-month figure to stay flat for the whole year: a personal site with ~13 thin pages and DR 7 does not grow on technical fixes alone.

## What 100,000 organic visits a month would take

- Traffic ≈ sum of (search volume × click-through rate at your position). At an average 10–15% CTR across rankings, 100,000 visits needs roughly **700,000–1,000,000 monthly searches** of keywords where the site ranks in the top 3.
- Everything found for this site's topics adds up to well under that: the largest winnable terms are 300–1,600 searches a month each; the big ones (n8n 18,100, notion 22,200, ai chatbot 14,800) have difficulty 46–89 and are owned by the tool vendors.
- In practice that means **400–800 quality articles**, DR **50+** (hundreds of referring domains), and likely a Bangla-language publication strand, sustained over **3+ years**. That is a media business, not a personal site.
- Honest recommendation: treat 100k/month as a long-term ceiling, not a 2027 target. For a personal brand the useful goals are: #1 for "Emon Hossain" + qualifier, a strong knowledge-panel-ready entity, and 1–3k monthly visitors who are the right buyers.

## Open PRs from this pass (base `site/live-source-20261204`)

1. Docs (this folder).
2. Structured data: one connected schema graph (Person @id, WebSite, ProfilePage, BreadcrumbList), 404 noindex, /blog/ in sitemap, build-gate checks.
3. About page E-E-A-T: name in H1, entity intro, quick facts, rel="me" LinkedIn, internal links.

None of them is merged or deployed. Deploying is Emon's decision.
