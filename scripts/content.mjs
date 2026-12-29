import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { baseFromEnv } from './base.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = baseFromEnv(process.env.BASE_PATH, '/indiecraft/');
const ARTICLES_DIR = path.join(ROOT, 'src/content/articles');
const CATEGORIES_DIR = path.join(ROOT, 'src/content/categories');
const DATA_DIR = path.join(ROOT, 'src/data');
const OUT_FILE = path.join(ROOT, 'src/generated/content.js');

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const meta = {};
  if (!m) return { meta, body: raw };
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    } else if (val.startsWith('[') && val.endsWith(']')) {
      val = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    }
    meta[key] = val;
  }
  return { meta, body: raw.slice(m[0].length) };
}

const headingIds = [];
let headingCounter = 0;
marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    heading(token) {
      const text = this.parser.parseInline(token.tokens);
      if (token.depth === 2 || token.depth === 3) {
        headingCounter += 1;
        const id = `sec-${headingCounter}`;
        headingIds.push({ id, text: token.text, depth: token.depth });
        return `<h${token.depth} id="${id}">${text}</h${token.depth}>\n`;
      }
      return `<h${token.depth}>${text}</h${token.depth}>\n`;
    },
  },
});

function renderMarkdown(body) {
  headingIds.length = 0;
  headingCounter = 0;
  const rawHtml = marked.parse(body);
  const toc = headingIds.map((h) => ({ ...h }));
  // Prefix root-relative links/images with the deployment base path.
  let html = rawHtml.replace(/(href|src)="\/(?!\/)/g, `$1="${BASE}`);
  return { html, toc };
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
}

function countChars(body) {
  const plain = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|\-]/g, ' ')
    .replace(/\s+/g, '');
  return plain.length;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function main() {
  const categories = fs
    .readdirSync(CATEGORIES_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJson(path.join(CATEGORIES_DIR, f)))
    .sort((a, b) => a.number - b.number);

  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  if (catBySlug.size !== 9) throw new Error(`Expected 9 categories, found ${catBySlug.size}`);

  const articles = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const cat = catBySlug.get(meta.category);
      if (!cat) throw new Error(`Unknown category "${meta.category}" in ${file}`);
      if (!meta.slug || !meta.title || !meta.description) throw new Error(`Missing required frontmatter in ${file}`);
      const { html, toc } = renderMarkdown(body);
      const chars = countChars(body);
      return {
        slug: meta.slug,
        file,
        url: `/${cat.slug}/${meta.slug}/`,
        title: meta.title,
        description: meta.description,
        category: cat.slug,
        categoryName: cat.name,
        categoryEn: cat.en,
        categoryNumber: cat.number,
        tags: Array.isArray(meta.tags) ? meta.tags : [],
        date: meta.date || '2026-01-01',
        updated: meta.updated || meta.date || '2026-01-01',
        dateLabel: formatDate(meta.updated || meta.date || '2026-01-01'),
        level: meta.level || '入门',
        featured: meta.featured ? Number(meta.featured) : null,
        cover: `/illustrations/covers/${meta.slug}.svg`,
        readingTime: Math.max(2, Math.ceil(chars / 400)),
        chars,
        html,
        toc,
      };
    });

  const slugs = new Set();
  for (const a of articles) {
    if (slugs.has(a.slug)) throw new Error(`Duplicate article slug: ${a.slug}`);
    slugs.add(a.slug);
  }
  if (articles.length !== 51) console.warn(`[content] expected 51 articles, found ${articles.length}`);

  const byDateDesc = [...articles].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
  const byDateAsc = [...articles].reverse();

  for (const cat of categories) {
    const list = byDateAsc.filter((a) => a.category === cat.slug);
    cat.articles = list.map((a) => a.slug);
    cat.count = list.length;
    const ranked = list.filter((a) => a.featured).sort((x, y) => x.featured - y.featured)[0];
    const chosen = ranked || list[list.length - 1];
    cat.featuredSlug = chosen ? chosen.slug : null;
    cat.cover = chosen ? chosen.cover : `/illustrations/${cat.art}.svg`;
    cat.url = `/${cat.slug}/`;

    list.forEach((a, i) => {
      a.prev = i > 0 ? list[i - 1].slug : null;
      a.next = i < list.length - 1 ? list[i + 1].slug : null;
    });
  }

  // Related articles: same category first, then shared tags.
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  for (const a of articles) {
    const scored = byDateDesc
      .filter((b) => b.slug !== a.slug)
      .map((b) => {
        const shared = b.tags.filter((t) => a.tags.includes(t)).length;
        const score = shared * 3 + (b.category === a.category ? 5 : 0);
        return { slug: b.slug, score };
      })
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, 3);
    a.related = scored.map((x) => x.slug);
  }

  const featured = [...articles].filter((a) => a.featured).sort((a, b) => a.featured - b.featured).map((a) => a.slug);

  const books = readJson(path.join(DATA_DIR, 'books.json'));
  const bookIds = new Set(books.map((b) => b.id));
  if (books.length !== 12) console.warn(`[content] expected 12 books, found ${books.length}`);
  if (bookIds.size !== books.length) throw new Error('Duplicate book ids');
  for (const b of books) b.url = `/books/#${b.id}`;

  const tools = readJson(path.join(DATA_DIR, 'tools.json'));
  if (tools.length !== 7) console.warn(`[content] expected 7 tools, found ${tools.length}`);
  for (const t of tools) {
    t.url = `/tools/${t.slug}/`;
    t.index = tools.indexOf(t) + 1;
  }
  const toolSlugs = new Set(tools.map((t) => t.slug));
  for (const t of tools) {
    t.related = (t.related || []).filter((s) => slugs.has(s));
    if (!t.related.length) t.related = [];
  }

  // Validate internal links in markdown and generated data.
  const warnings = [];
  for (const a of articles) {
    const hrefs = [...a.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      if (!href.startsWith(BASE)) {
        if (href.startsWith('#')) continue;
        warnings.push(`${a.slug}: unexpected link ${href}`);
        continue;
      }
      const rel = '/' + href.slice(BASE.length).split('#')[0].replace(/^\/?/, '');
      const ok = routeExists(rel, { articles, categories, books, tools, slugs, toolSlugs, bookIds });
      if (!ok) warnings.push(`${a.slug}: broken internal link ${href}`);
    }
  }

  const site = {
    base: BASE,
    generatedAt: new Date().toISOString(),
    categories,
    articles: byDateDesc,
    featured,
    books,
    tools,
  };

  const out = `// Generated by scripts/content.mjs. Do not edit by hand.\nexport default ${JSON.stringify(site)};\n`;
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, 'utf8');

  console.log(
    `[content] ${articles.length} articles, ${categories.length} categories, ${books.length} books, ${tools.length} tools -> src/generated/content.js (${(out.length / 1024).toFixed(0)} KB)`,
  );
  for (const w of warnings) console.warn(`[content] warning: ${w}`);
  if (warnings.length) process.exitCode = 0;
}

function routeExists(rel, ctx) {
  if (rel === '/' || rel === '/articles/' || rel === '/books/' || rel === '/tools/' || rel === '/favorites/' || rel === '/about/') return true;
  const segs = rel.split('/').filter(Boolean);
  if (segs.length === 1) return ctx.categories.some((c) => c.slug === segs[0]);
  if (segs.length === 2) {
    if (segs[0] === 'tools') return ctx.tools.some((t) => t.slug === segs[1]);
    return ctx.articles.some((a) => a.category === segs[0] && a.slug === segs[1]);
  }
  return false;
}

main();
