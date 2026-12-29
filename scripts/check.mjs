import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import content from '../src/generated/content.js';
import { setBase, normalizeBase } from '../src/site.js';
import { baseFromEnv } from './base.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const DIST = path.join(ROOT, 'dist');
const BASE = normalizeBase(baseFromEnv(process.env.BASE_PATH, content.base || '/indiecraft/'));
setBase(BASE);

const errors = [];
const warnings = [];
const checks = [];
const fail = (msg) => errors.push(msg);
const ok = (label) => checks.push(label);
const exists = (p) => fs.existsSync(p);

function checkSource() {
  if (content.categories.length !== 9) fail(`Expected 9 categories, found ${content.categories.length}`);
  else ok('9 categories');
  if (content.articles.length !== 51) fail(`Expected 51 articles, found ${content.articles.length}`);
  else ok('51 articles');
  if (content.books.length !== 12) fail(`Expected 12 books, found ${content.books.length}`);
  else ok('12 books');
  if (content.tools.length !== 7) fail(`Expected 7 tools, found ${content.tools.length}`);
  else ok('7 tools');
  if (content.featured.length !== 9) fail(`Expected 9 featured articles, found ${content.featured.length}`);
  else ok('9 featured articles');

  for (const c of content.categories) {
    if (c.count < 5) fail(`Category ${c.slug} has only ${c.count} articles (min 5)`);
    const artFile = path.join(PUBLIC, 'illustrations', `${c.art}.svg`);
    if (!exists(artFile)) fail(`Missing category art: public/illustrations/${c.art}.svg`);
    if (!exists(path.join(PUBLIC, c.cover))) fail(`Missing category cover: public${c.cover}`);
  }
  ok('category art + covers exist');

  for (const a of content.articles) {
    if (!exists(path.join(PUBLIC, a.cover))) fail(`Missing cover for ${a.slug}: public${a.cover}`);
    if (a.chars < 1200) fail(`Article ${a.slug} body too short (${a.chars} chars)`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date) || !/^\d{4}-\d{2}-\d{2}$/.test(a.updated)) fail(`Invalid date in ${a.slug}`);
    if (!a.toc.length) fail(`No TOC headings in ${a.slug}`);
    if (a.html.includes('undefined')) warnings.push(`Possible "undefined" in HTML of ${a.slug}`);
  }
  ok('51 article covers, dates, lengths and TOC');

  const assets = ['favicon.svg', 'images/logo-mark.svg', 'images/og-cover.png', 'illustrations/hero-studio.svg', 'illustrations/creator-path.svg'];
  for (const f of assets) if (!exists(path.join(PUBLIC, f))) fail(`Missing public asset: ${f}`);
  for (const scene of ['design-wall', 'reading-stack', 'recording-kit', 'shipping-code', 'studio-desk', 'writing-notes']) {
    if (!exists(path.join(PUBLIC, 'images', `${scene}.webp`))) fail(`Missing scene image: public/images/${scene}.webp`);
  }
  ok('public assets present');

  // Internal link integrity in article HTML
  const routeSet = new Set(content.categories.map((c) => c.url));
  const articleUrls = new Set(content.articles.map((a) => a.url));
  const toolUrls = new Set(content.tools.map((t) => t.url));
  const bookIds = new Set(content.books.map((b) => b.id));
  const staticPaths = new Set(['/', '/articles/', '/books/', '/tools/', '/favorites/', '/about/']);
  let linkCount = 0;
  for (const a of content.articles) {
    for (const m of a.html.matchAll(/href="([^"]+)"/g)) {
      const href = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      linkCount += 1;
      if (href.startsWith('#')) continue;
      if (!href.startsWith(BASE)) {
        fail(`Article ${a.slug} has non-prefixed internal link: ${href}`);
        continue;
      }
      const rest = href.slice(BASE.length);
      const [pathPart, hashPart] = rest.split('#');
      const [cleanPath] = pathPart.split('?');
      const asAbs = `/${cleanPath}${cleanPath.endsWith('/') || cleanPath.endsWith('.xml') || cleanPath.endsWith('.txt') ? '' : ''}`;
      const norm = cleanPath === '' ? '/' : `/${cleanPath.replace(/\/?$/, '/')}`;
      if (norm === '/books/') {
        if (hashPart && !bookIds.has(hashPart)) fail(`Article ${a.slug} links to unknown book anchor #${hashPart}`);
        continue;
      }
      if (norm === '/tools-resources/' && hashPart === 'tool-directory') continue;
      const known = staticPaths.has(norm) || routeSet.has(norm) || articleUrls.has(norm) || toolUrls.has(norm);
      if (!known) fail(`Article ${a.slug} has broken internal link: ${href} (resolved ${norm})`);
      if (asAbs.includes('..')) fail(`Suspicious link in ${a.slug}: ${href}`);
    }
  }
  ok(`${linkCount} internal links in article HTML resolved`);

  // Featured and related sanity
  for (const a of content.articles) {
    if (!a.related.length) warnings.push(`Article ${a.slug} has no related articles`);
    if (a.related.includes(a.slug)) fail(`Article ${a.slug} relates to itself`);
  }
  for (const t of content.tools) {
    if (!t.howTo?.length) fail(`Tool ${t.slug} missing howTo`);
    if (!t.related?.length) fail(`Tool ${t.slug} has no related articles`);
  }
  ok('related articles and tool metadata');
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function checkDist() {
  if (!exists(DIST)) {
    console.log('[check] dist/ not found — skipping build output checks (run `npm run build` first).');
    return false;
  }
  const expected = ['index.html', '404.html', 'sitemap.xml', 'rss.xml', 'robots.txt', 'site.webmanifest', '.nojekyll'];
  for (const f of expected) if (!exists(path.join(DIST, f))) fail(`Missing dist/${f}`);
  if (exists(path.join(DIST, '404.html'))) {
    const nf = fs.readFileSync(path.join(DIST, '404.html'), 'utf8');
    if (!nf.includes('noindex')) fail('dist/404.html is missing noindex robots meta');
    if (!nf.includes('404')) fail('dist/404.html does not contain 404 content');
  }

  const allRouteFiles = [
    'index.html',
    'articles/index.html',
    'books/index.html',
    'tools/index.html',
    'favorites/index.html',
    'about/index.html',
    ...content.categories.map((c) => `${c.slug}/index.html`),
    ...content.articles.map((a) => `${a.url.replace(/^\/+|\/+$/g, '')}/index.html`),
    ...content.tools.map((t) => `tools/${t.slug}/index.html`),
  ];
  for (const rel of allRouteFiles) {
    if (!exists(path.join(DIST, rel))) fail(`Missing prerendered page: dist/${rel}`);
  }
  ok(`${allRouteFiles.length} prerendered page files exist`);

  // Check placeholders and internal href/src across all built HTML.
  let htmlCount = 0;
  let hrefCount = 0;
  for (const file of walk(DIST).filter((f) => f.endsWith('.html'))) {
    htmlCount += 1;
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(DIST, file).split(path.sep).join('/');
    if (html.includes('<!--app-outlet-->') || html.includes('<!--app-head-->') || html.includes('{{')) fail(`${rel} still contains template placeholders`);
    if (!/<main id="main-content"/.test(html)) fail(`${rel} missing main content`);
    if (!/<h1[\s>]/.test(html)) fail(`${rel} missing h1`);
    if (!/<title>.+<\/title>/.test(html)) fail(`${rel} missing title`);
    if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${rel} missing description`);
    if (rel !== '404.html' && !html.includes('rel="canonical"')) fail(`${rel} missing canonical`);
    if (!html.includes('application/ld+json') && rel !== 'favorites/index.html' && rel !== '404.html') warnings.push(`${rel} has no JSON-LD`);
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="(https?:\/\/[^"]+)"/g)) {
      fail(`${rel} loads external script: ${m[1]}`);
    }
    for (const m of html.matchAll(/<img\b[^>]*\bsrc="(https?:\/\/[^"]+)"/g)) {
      fail(`${rel} loads external image: ${m[1]}`);
    }
    for (const m of html.matchAll(/<link\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)) {
      const tag = m[0];
      if (!/rel="(canonical|alternate)"/.test(tag)) fail(`${rel} loads external linked resource: ${m[1]}`);
    }
    for (const m of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
      const raw = m[1].replace(/&amp;/g, '&');
      if (!raw.startsWith(BASE)) {
        if (raw.startsWith('//')) fail(`${rel} has protocol-relative URL ${raw}`);
        else fail(`${rel} has URL outside BASE (${BASE}): ${raw}`);
        continue;
      }
      hrefCount += 1;
      const stripped = raw.slice(BASE.length).split('#')[0].split('?')[0];
      const target = stripped === '' ? path.join(DIST, 'index.html') : stripped.endsWith('/') ? path.join(DIST, stripped, 'index.html') : path.join(DIST, stripped);
      if (!exists(target)) fail(`${rel} references missing target: ${raw}`);
    }
  }
  ok(`${htmlCount} HTML files: no placeholders, external scripts or broken href/src (${hrefCount} checked)`);

  // Sitemap / RSS sanity
  if (exists(path.join(DIST, 'sitemap.xml'))) {
    const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (locs.length !== 5 + 9 + 51 + 7) fail(`Sitemap has ${locs.length} URLs (expected ${5 + 9 + 51 + 7})`);
    for (const loc of locs) {
      if (!loc.startsWith('http')) fail(`Sitemap loc is not absolute: ${loc}`);
      const pathPart = loc.replace(/^https?:\/\/[^/]+/, '');
      if (!pathPart.startsWith(BASE)) fail(`Sitemap loc outside base: ${loc}`);
    }
    ok(`sitemap.xml: ${locs.length} absolute URLs`);
  }
  if (exists(path.join(DIST, 'rss.xml'))) {
    const rss = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
    const items = (rss.match(/<item>/g) || []).length;
    if (items !== 30) fail(`RSS has ${items} items (expected 30)`);
    if (!rss.includes('<rss version="2.0"') || !rss.includes('</rss>')) fail('RSS structure invalid');
    ok(`rss.xml: ${items} items`);
  }
  if (exists(path.join(DIST, 'robots.txt'))) {
    const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
    if (!robots.includes(`Sitemap: `) || !robots.includes(`${BASE}sitemap.xml`)) fail('robots.txt missing sitemap reference');
    ok('robots.txt with sitemap');
  }
  return true;
}

checkSource();
const hadDist = checkDist();
for (const c of checks) console.log(`  ✓ ${c}`);
for (const w of warnings) console.warn(`  ! ${w}`);
if (errors.length) {
  console.error(`\n[check] ${errors.length} error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`\n[check] passed: ${checks.length} checks${hadDist ? ' (source + dist)' : ' (source only)'} — base=${BASE}`);
