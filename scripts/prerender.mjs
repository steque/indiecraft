import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderNotFound, staticRoutes, content } from '../src/templates.js';
import { setBase, setSiteUrl, normalizeBase, escapeHtml as esc } from '../src/site.js';
import { dynamicHeadTags } from '../src/seo.js';
import { baseFromEnv } from './base.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = normalizeBase(baseFromEnv(process.env.BASE_PATH, '/indiecraft/'));
const ORIGIN = String(process.env.SITE_URL || 'https://indiecraft.example').replace(/\/+$/, '');

setBase(BASE);
setSiteUrl(ORIGIN);

const abs = (p) => `${ORIGIN}${BASE}${String(p).replace(/^\/+/, '')}`;
const xml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function inject(template, page) {
  let html = template;
  const titleRe = /<title>[\s\S]*?<\/title>/;
  const descRe = /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/;
  if (!titleRe.test(html)) throw new Error('Template is missing <title>');
  if (!descRe.test(html)) throw new Error('Template is missing meta description');
  if (!html.includes('<!--app-head-->')) throw new Error('Template is missing <!--app-head--> marker');
  if (!html.includes('<!--app-outlet-->')) throw new Error('Template is missing <!--app-outlet--> marker');
  html = html.replace(titleRe, `<title>${esc(page.meta.title)}</title>`);
  html = html.replace(descRe, `<meta name="description" content="${esc(page.meta.description)}">`);
  html = html.replace('<!--app-head-->', dynamicHeadTags(page.meta));
  html = html.replace('<!--app-outlet-->', page.html);
  return html;
}

function writeRoute(template, routePath, html) {
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.replace(/^\/+/, ''), 'index.html');
  const out = path.join(DIST, rel);
  ensure(path.dirname(out));
  fs.writeFileSync(out, html, 'utf8');
  return out;
}

function latestDateForCategory(slug) {
  const dates = content.articles.filter((a) => a.category === slug).map((a) => a.updated);
  return dates.sort().pop() || content.articles[0].updated;
}

function buildSitemap(routes) {
  const latest = content.articles.map((a) => a.updated).sort().pop();
  const urls = routes
    .map((r) => {
      let lastmod = r.lastmod || latest;
      if (!r.lastmod && r.path.endsWith('/') && content.categories.some((c) => c.url === r.path)) {
        lastmod = latestDateForCategory(content.categories.find((c) => c.url === r.path).slug);
      }
      return `  <url>\n    <loc>${xml(abs(r.path))}</loc>\n    <lastmod>${xml(lastmod)}</lastmod>\n    <changefreq>${r.changefreq || 'monthly'}</changefreq>\n    <priority>${r.priority || '0.5'}</priority>\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function buildRss() {
  const items = content.articles
    .slice(0, 30)
    .map((a) => {
      const link = abs(a.url);
      const pub = new Date(`${a.date}T00:00:00Z`).toUTCString();
      return `    <item>\n      <title>${xml(a.title)}</title>\n      <link>${xml(link)}</link>\n      <guid isPermaLink="true">${xml(link)}</guid>\n      <pubDate>${xml(pub)}</pubDate>\n      <category>${xml(a.categoryName)}</category>\n      <description>${xml(a.description)}</description>\n    </item>`;
    })
    .join('\n');
  const latest = new Date(`${content.articles[0].updated}T00:00:00Z`).toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>IndieCraft — 独立创造者与一人商业指南</title>\n    <link>${xml(abs('/'))}</link>\n    <atom:link href="${xml(abs('/rss.xml'))}" rel="self" type="application/rss+xml" />\n    <description>写给独立创造者与一人公司经营者的中文指南：不追逐风口，只谈可验证的方法、真实的代价与可以慢慢积累的资产。</description>\n    <language>zh-CN</language>\n    <lastBuildDate>${xml(latest)}</lastBuildDate>\n    <generator>IndieCraft static prerender</generator>\n${items}\n  </channel>\n</rss>\n`;
}

function buildManifest() {
  return JSON.stringify(
    {
      name: 'IndieCraft — 独立创造者与一人商业指南',
      short_name: 'IndieCraft',
      description: '写给独立创造者与一人公司经营者的中文指南：文章、书单与交互工具。',
      lang: 'zh-CN',
      start_url: BASE,
      scope: BASE,
      display: 'standalone',
      background_color: '#F8F8F5',
      theme_color: '#E58B48',
      icons: [{ src: `${BASE}favicon.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
    },
    null,
    2,
  );
}

function main() {
  if (!fs.existsSync(DIST)) throw new Error('dist/ not found. Run vite build first.');
  const templatePath = path.join(DIST, 'index.html');
  const templateCache = path.join(ROOT, '.vite', 'prerender-template.html');
  if (!fs.existsSync(templatePath)) throw new Error('dist/index.html not found; Vite build likely failed.');
  const rawTemplate = fs.readFileSync(templatePath, 'utf8');
  let template;
  if (rawTemplate.includes('<!--app-head-->') && rawTemplate.includes('<!--app-outlet-->')) {
    template = rawTemplate;
    ensure(path.dirname(templateCache));
    fs.writeFileSync(templateCache, template, 'utf8');
  } else if (fs.existsSync(templateCache)) {
    template = fs.readFileSync(templateCache, 'utf8');
  } else {
    throw new Error('dist/index.html already looks prerendered and no cached template exists; run `npm run build` again.');
  }
  // Sanity: the template's built asset URLs must use the same base as this prerender.
  if (BASE !== '/' && !template.includes(`${BASE}assets/`)) {
    console.warn(`[prerender] warning: dist/index.html does not reference ${BASE}assets/ — check that BASE_PATH matches between Vite and prerender.`);
  }

  const routes = staticRoutes();
  let written = 0;
  for (const r of routes) {
    const page = renderPage(r.path);
    writeRoute(template, r.path, inject(template, page));
    written += 1;
  }
  // Prerender utility pages that are intentionally left out of the sitemap.
  for (const extra of ['/favorites/']) {
    const page = renderPage(extra);
    writeRoute(template, extra, inject(template, page));
    written += 1;
  }

  const notFound = inject(template, renderNotFound());
  fs.writeFileSync(path.join(DIST, '404.html'), notFound, 'utf8');

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), buildSitemap(routes), 'utf8');
  fs.writeFileSync(path.join(DIST, 'rss.xml'), buildRss(), 'utf8');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`, 'utf8');
  fs.writeFileSync(path.join(DIST, 'site.webmanifest'), buildManifest(), 'utf8');
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '', 'utf8');

  console.log(`[prerender] base=${BASE} origin=${ORIGIN}`);
  console.log(`[prerender] ${written} HTML pages + 404.html + sitemap.xml (${routes.length} URLs) + rss.xml (${Math.min(30, content.articles.length)} items) + robots.txt + site.webmanifest`);
}

main();
