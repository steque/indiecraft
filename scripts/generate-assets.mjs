import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diagramMap, creatorPath } from './lib/art-diagrams.mjs';
import { heroStudio } from './lib/art-hero.mjs';
import { coverSvg, logoSvg, faviconSvg } from './lib/art-covers.mjs';
import { sceneMap } from './lib/art-scenes.mjs';
import { C, F, text, rect, circle, line, path as svgPath, dots, wrapSvg, defs } from './lib/art-core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const ILL = path.join(PUB, 'illustrations');

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    }
    out[key] = val;
  }
  return out;
}

export function articleCovers() {
  const dir = path.join(ROOT, 'src/content/articles');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')) : [];
  const cats = new Map();
  for (const f of fs.readdirSync(path.join(ROOT, 'src/content/categories')).filter((x) => x.endsWith('.json'))) {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/categories', f), 'utf8'));
    cats.set(c.slug, c);
  }
  const items = files.map((f) => parseFrontmatter(fs.readFileSync(path.join(dir, f), 'utf8'))).filter((x) => x.slug && x.category);
  items.sort((a, b) => `${a.category}${a.date || ''}${a.slug}`.localeCompare(`${b.category}${b.date || ''}${b.slug}`));
  const counters = {};
  const outDir = path.join(ILL, 'covers');
  ensure(outDir);
  const written = [];
  for (const a of items) {
    const cat = cats.get(a.category);
    if (!cat) continue;
    const v = counters[a.category] || 0;
    counters[a.category] = v + 1;
    const svg = coverSvg({ category: a.category, categoryName: cat.name, categoryEn: cat.en, categoryIndex: cat.number, variant: v, title: a.title });
    fs.writeFileSync(path.join(outDir, `${a.slug}.svg`), svg);
    written.push(a.slug);
  }
  // clean stale covers
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith('.svg') && !written.includes(f.replace(/\.svg$/, ''))) fs.unlinkSync(path.join(outDir, f));
  }
  return written.length;
}

function ogSource() {
  let s = '';
  s += rect(0, 0, 1200, 630, { fill: C.paper, rx: 0 });
  s += rect(28, 28, 1144, 574, { fill: 'none', stroke: C.line, rx: 8, sw: 1.5 });
  s += rect(64, 70, 42, 42, { fill: C.ink, rx: 6 });
  s += circle(85, 91, 14, { fill: C.orange });
  s += svgPath('M 79 96 L 79 89 C 79 84 82 82 85 82 C 88 82 91 84 91 89 L 91 96 L 87 96 L 87 90 C 87 87 86.5 86 85 86 C 83.5 86 83 87 83 90 L 83 96 Z', { fill: C.ink });
  s += text(120, 99, 'IndieCraft', { size: 32, weight: 700, font: 'serif', fill: C.ink });
  s += text(1136, 98, '独立创造者 · 一人商业指南', { size: 17, fill: C.muted, anchor: 'end', ls: 1.5 });
  s += line(64, 138, 1136, 138, { stroke: C.line, sw: 1.5 });
  s += text(64, 208, 'BUILD SOMETHING. CREATE VALUE. STAY INDEPENDENT.', { size: 14, weight: 700, fill: C.orange, ls: 2.2 });
  s += text(64, 306, '一个人，也可以', { size: 76, weight: 700, font: 'serif', fill: C.ink });
  s += text(64, 402, '创造自己的商业世界。', { size: 76, weight: 700, font: 'serif', fill: C.ink });
  s += rect(64, 428, 212, 8, { fill: C.orange, rx: 1 });
  s += text(64, 496, '从发现需求，到打造产品；从建立个人品牌，到经营一人公司。', { size: 22, fill: C.muted });
  s += text(64, 566, 'steque.github.io/indiecraft', { size: 17, fill: C.ink, font: 'mono', weight: 700 });
  s += text(1136, 566, '9 个栏目 · 51 篇深度文章 · 7 个实用工具', { size: 15, fill: C.muted, anchor: 'end' });
  // right composition
  s += circle(1010, 252, 112, { fill: C.orange });
  s += circle(1010, 252, 148, { stroke: C.ink, sw: 1.5, opacity: 0.3, extra: 'stroke-dasharray="4 9"' });
  s += rect(826, 298, 280, 176, { fill: C.ink, rx: 12 });
  s += rect(840, 312, 252, 148, { fill: '#F8F8F5', rx: 4 });
  s += rect(840, 312, 252, 24, { fill: '#EFE9DD', rx: 4 });
  s += circle(854, 324, 3.5, { fill: C.orange }); s += circle(866, 324, 3.5, { fill: C.sand }); s += circle(878, 324, 3.5, { fill: C.green });
  s += text(858, 362, 'Build small.', { size: 22, weight: 700, font: 'serif' });
  s += svgPath('M 858 434 C 888 430, 902 416, 928 418 C 956 420, 970 394, 1000 390 C 1024 386, 1042 392, 1064 376 L 1064 446 L 858 446 Z', { fill: C.orange, opacity: 0.16 });
  s += svgPath('M 858 434 C 888 430, 902 416, 928 418 C 956 420, 970 394, 1000 390 C 1024 386, 1042 392, 1064 376', { stroke: C.orange, sw: 3.5 });
  s += dots(1012, 88, 5, 3, 14, 2, C.green, 0.6);
  s += rect(780, 472, 150, 44, { fill: C.green, rx: 3 });
  s += text(855, 500, 'START SIMPLE', { size: 12, weight: 700, fill: C.cream, anchor: 'middle', ls: 1.8 });
  s += rect(944, 190, 122, 40, { fill: C.paper, stroke: C.ink, rx: 3, sw: 2 });
  s += text(1005, 216, 'REAL VALUE', { size: 11.5, weight: 700, fill: C.ink, anchor: 'middle', ls: 1.6 });
  return wrapSvg(1200, 630, `${defs()}${s}`);
}

function main() {
  ensure(ILL);
  ensure(path.join(ILL, 'covers'));
  ensure(path.join(ILL, 'scenes'));
  ensure(path.join(PUB, 'images'));
  ensure(path.join(PUB, 'images', 'source'));

  for (const [slug, svg] of Object.entries(diagramMap())) {
    fs.writeFileSync(path.join(ILL, `${slug}.svg`), svg);
  }
  fs.writeFileSync(path.join(ILL, 'creator-path.svg'), creatorPath());
  fs.writeFileSync(path.join(ILL, 'hero-studio.svg'), heroStudio());
  fs.writeFileSync(path.join(PUB, 'favicon.svg'), faviconSvg());
  fs.writeFileSync(path.join(PUB, 'images', 'logo-mark.svg'), logoSvg());

  for (const [slug, svg] of Object.entries(sceneMap())) {
    fs.writeFileSync(path.join(ILL, 'scenes', `${slug}.svg`), svg);
  }
  fs.writeFileSync(path.join(PUB, 'images', 'source', 'og-cover.svg'), ogSource());

  const count = articleCovers();
  console.log(`assets generated: diagrams=${Object.keys(diagramMap()).length}, scenes=${Object.keys(sceneMap()).length}, covers=${count}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
