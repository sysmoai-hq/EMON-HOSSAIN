/**
 * Post-build gate for emonhossain.pro. Run against dist/ after `astro build`.
 *
 * Exists because two classes of defect shipped to production silently:
 *  - an AI Premium Shop WhatsApp number used as this site's contact on every CTA
 *  - pages rendering unstyled because the design system sat in a scoped <style>
 */

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

if (!existsSync(DIST)) {
  console.error(`ERROR: ${DIST} not found. Run "astro build" first.`);
  process.exit(1);
}

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const all = walk(DIST);
const pages = all.filter((f) => f.endsWith('.html'));
const failures = [];

// 1. Contact details that belong to another business must never appear here.
const FOREIGN_CONTACT = [
  { label: 'AI Premium Shop WhatsApp number', re: /8801865385348|1865[-\s]?385348/ },
  { label: 'wa.me link', re: /wa\.me\//i },
  // The bare domain shows "deployment paused"; only the www address opens the site.
  { label: 'a link to bangladeshai.org without www (dead page)', re: /https?:\/\/bangladeshai\.org/i },
  // This site presents SYSmoAI. The shop is a separate brand and is not named here.
  { label: 'AI Premium Shop name or link', re: /aipremiumshop|AI\s+Premium\s+Shop/i },
];

// 1c. Copy that costs enquiries: empty promises of content, a second reply-time
//     promise, and "BST", which reads as British Summer Time abroad.
const STALE_COPY = [
  { label: '"coming soon" or an unwritten post', re: /coming soon|being written/i },
  { label: 'a second reply-time promise (use CONTACT.replyTime)', re: /within a few hours|within 24h\b/i },
  { label: 'the "BST" time zone (use CONTACT.hours)', re: /\bBST\b/ },
];

// 1b. Claims that must not appear: ones removed for lack of proof, and ones
//     that are untrue. Delete an entry only when written proof (and, for a
//     client, their permission) exists. Checked on visible text: tags are
//     stripped first, so a number and its label in separate elements still match.
const HOURS = String.raw`\d+\+?\s*(?:hrs?|hours?)\s*(?:\/\s*|(?:a|per|each|every)\s+)(?:week|wk)`;
const UNPROVEN_CLAIMS = [
  { label: 'the "Hayder Voice" client case (no proof or permission on record)', re: /Hayder/i },
  { label: 'a client star rating (no source)', re: /client rating|\u2605{3,}|\b5\s*\u2605|\b(?:5|five)[\s-]*stars?\b|\b5\s*\/\s*5\b/i },
  { label: 'an "hours saved" figure (no baseline)', re: new RegExp(String.raw`${HOURS}[^.]{0,40}\bsav|\bsav\w*[^.]{0,40}${HOURS}`, 'i') },
  { label: 'the "67 gaps" figure (no source)', re: /\b67\b(?!\s*%)[^.]{0,30}\bgaps\b|\bgaps\b[^.]{0,12}\b67\b/i },
  // Title, dates and tools follow the CV. Update both together.
  { label: 'the old job title (use "AI Operations, Automation and SEO")', re: /AI Systems Architect/i },
  { label: 'an old start year (SYSmoAI is 2026)', re: /2023\s*(?:—|–|-|&mdash;|&ndash;)\s*Present/i },
  { label: 'a tool that is not on the CV (Make, n8n, Zapier)', re: /\bMake\.com\b|\bMake\/Zapier\b|\bn8n\b|\bZapier\b/i },
  { label: 'a registered-company claim (SYSmoAI is not incorporated)', re: /SYSmoAI,?\s?\(?(?:Private|Pvt)?\.?\)?\s?(?:Limited|Ltd)\b/i },
];
const visibleText = (raw) =>
  raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&#9733;|&#x2605;/gi, '\u2605')
    .replace(/\s+/g, ' ');

for (const f of all.filter((x) => /\.(html|js|css|xml|txt|json)$/.test(x))) {
  const text = readFileSync(f, 'utf8');
  for (const c of FOREIGN_CONTACT) {
    if (c.re.test(text)) failures.push(`${relative(DIST, f)}: contains ${c.label}`);
  }
  if (/\.(html|xml|txt|json)$/.test(f)) {
    const visible = visibleText(text);
    for (const c of UNPROVEN_CLAIMS) {
      // Raw text too, so claims in meta descriptions and alt/title attributes are caught.
      if (c.re.test(visible) || c.re.test(text)) failures.push(`${relative(DIST, f)}: states ${c.label}`);
    }
    for (const c of STALE_COPY) {
      if (c.re.test(visible) || c.re.test(text)) failures.push(`${relative(DIST, f)}: contains ${c.label}`);
    }
  }
}

// 2. The design system must reach page content, not just the layout's own markup.
//    If `is:global` is dropped, these compile to `.entity-card[data-astro-cid-...]`
//    and every page renders unstyled below the nav.
const css = all.filter((f) => f.endsWith('.css'));
const cssText = css.map((f) => readFileSync(f, 'utf8')).join('\n');
for (const sel of ['.entity-card', '.service-card', '.hero h1', '.container']) {
  const escaped = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const unscoped = new RegExp(`${escaped}\\s*[,{]`);
  if (!unscoped.test(cssText)) {
    failures.push(`CSS: "${sel}" is missing or scoped — design system will not reach page content`);
  }
}

// 3. Structural per-page requirements.
for (const f of pages) {
  const html = readFileSync(f, 'utf8');
  const rel = relative(DIST, f).replace(/\\/g, '/');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) failures.push(`${rel}: ${h1} <h1> tags (expected exactly 1)`);
  if (!/rel="canonical"/.test(html)) failures.push(`${rel}: missing canonical`);
  if (/>undefined<|\[object Object\]|>NaN</.test(html)) failures.push(`${rel}: renders undefined/NaN`);

  // 4. Structured data: every JSON-LD block parses, and one of them carries
  //    the shared Person entity, so every page reinforces the same "Emon Hossain".
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let hasPerson = false;
  for (const block of ld) {
    try {
      const parsed = JSON.parse(block[1]);
      const nodes = [].concat(parsed['@graph'] || parsed);
      if (nodes.some((n) => n['@type'] === 'Person' && n['@id'] === 'https://emonhossain.pro/#person')) hasPerson = true;
    } catch (e) {
      failures.push(`${rel}: JSON-LD does not parse (${e.message})`);
    }
  }
  if (!hasPerson) failures.push(`${rel}: no JSON-LD Person node with the shared @id`)

  // 5. Internal page links must carry the trailing slash. The host serves
  //    <route>/index.html and 308-redirects /about -> /about/, so a slash-less
  //    link costs every visitor and crawler an extra round trip. Links to
  //    files (/favicon.svg, /sitemap.xml) are exempt.
  const slashless = new Set();
  for (const m of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const target = m[1];
    if (target.startsWith('//') || target.endsWith('/') || /\.[a-z0-9]+$/i.test(target)) continue;
    slashless.add(target);
  }
  // 5b. ...and must lead to a page that was built.
  for (const m of html.matchAll(/href="(\/[^"#?]*\/)(?:[?#][^"]*)?"/g)) {
    if (!m[1].startsWith('//') && !existsSync(join(DIST, m[1], 'index.html'))) failures.push(`${rel}: link to "${m[1]}" has no built page`);
  }
  for (const target of slashless) failures.push(`${rel}: internal link "${target}" has no trailing slash (308 redirect)`);
}

// 4b. Who and what: the services page names the person and the place, and each
//     schema.org Service is provided by SYSmoAI and matches a card on the page.
const servicesPath = join(DIST, 'services', 'index.html');
if (existsSync(servicesPath)) {
  const html = readFileSync(servicesPath, 'utf8');
  const main = visibleText((html.match(/<main[\s\S]*<\/main>/) || [''])[0].replace(/<script[\s\S]*?<\/script>/g, ' '));
  for (const word of ['Emon Hossain', 'Dhaka', 'Bangladesh', 'SYSmoAI']) {
    if (!main.includes(word)) failures.push(`services/index.html: "${word}" is missing from the page text`);
  }
  const nodes = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => [].concat(JSON.parse(m[1])['@graph'] || JSON.parse(m[1])));
  const offered = nodes.filter((n) => n['@type'] === 'Service');
  if (!offered.length) failures.push('services/index.html: no JSON-LD Service');
  for (const s of offered) {
    const spec = s.offers?.priceSpecification || {};
    const amount = Number(spec.price ?? spec.minPrice).toLocaleString('en-US');
    if (!nodes.some((n) => n['@id'] === s.provider?.['@id'] && n.name === 'SYSmoAI')) failures.push(`services/index.html: Service "${s.name}" has no SYSmoAI provider`);
    if (!main.includes(s.name) || !main.includes(`${amount} BDT`)) failures.push(`services/index.html: Service "${s.name}" at ${amount} BDT is not shown on the page`);
  }
} else {
  failures.push('services/index.html: missing');
}

// 5c. Every ?topic= link must match an option in the contact form, or the form
//     opens on the wrong service.
const contactPath = join(DIST, 'contact', 'index.html');
if (existsSync(contactPath)) {
  const decode = (t) => t.replace(/&#38;|&amp;/g, '&').trim();
  const options = new Set([...readFileSync(contactPath, 'utf8').matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map((m) => decode(m[1])));
  for (const f of pages) {
    for (const m of readFileSync(f, 'utf8').matchAll(/href="\/contact\/\?topic=([^"#&]*)/g)) {
      const topic = decodeURIComponent(m[1].replace(/\+/g, ' '));
      if (!options.has(topic)) failures.push(`${relative(DIST, f)}: topic link "${topic}" is not an option in the contact form`);
    }
  }
} else {
  failures.push('contact/index.html: missing');
}

// 6. The sitemap must not list a page that tells search engines not to index it.
const sitemapPath = join(DIST, 'sitemap.xml');
if (existsSync(sitemapPath)) {
  const locs = [...readFileSync(sitemapPath, 'utf8').matchAll(/<loc>https:\/\/emonhossain\.pro(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    const file = join(DIST, loc, 'index.html');
    if (!existsSync(file)) {
      failures.push(`sitemap.xml: ${loc} has no built page`);
    } else if (/name="robots" content="noindex/.test(readFileSync(file, 'utf8'))) {
      failures.push(`sitemap.xml: ${loc} is noindex but listed`);
    }
  }

  // 7. ...and it must list every page that search engines may index, so a new
  //    page cannot ship without being added to public/sitemap.xml.
  const listed = new Set(locs);
  for (const f of pages) {
    const rel = relative(DIST, f).replace(/\\/g, '/');
    if (rel !== 'index.html' && !rel.endsWith('/index.html')) continue; // 404.html and other non-route files
    if (/name="robots" content="noindex/.test(readFileSync(f, 'utf8'))) continue;
    const route = '/' + rel.slice(0, -'index.html'.length);
    if (!listed.has(route)) failures.push(`sitemap.xml: ${route} is indexable but not listed`);
  }
} else {
  failures.push('sitemap.xml: missing from the build output');
}

console.log(`Checked ${pages.length} pages, ${all.length} files.`);
if (failures.length) {
  console.error(`\n${failures.length} problem(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('Build gate passed.');
