import { canonicalUrl, asset, getSiteUrl, escapeHtml as esc } from './site.js';

function absolutize(value) {
  if (Array.isArray(value)) return value.map(absolutize);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      if (typeof val === 'string' && /^\/(?!\/)/.test(val)) {
        out[key] = `${getSiteUrl()}${asset(val)}`;
      } else {
        out[key] = absolutize(val);
      }
    }
    return out;
  }
  return value;
}

export function dynamicHeadTags(meta) {
  const canonical = canonicalUrl(meta.canonicalPath || '/');
  const image = `${getSiteUrl()}${asset(meta.image || '/images/og-cover.png')}`;
  const isArticle = meta.type === 'article';
  const tags = [
    `<link rel="canonical" href="${esc(canonical)}">`,
    `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">`,
    `<meta property="og:site_name" content="IndieCraft">`,
    `<meta property="og:locale" content="zh_CN">`,
    `<meta property="og:type" content="${isArticle ? 'article' : 'website'}">`,
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:url" content="${esc(canonical)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="IndieCraft — 一个人，也可以创造自己的商业世界。">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(meta.title)}">`,
    `<meta name="twitter:description" content="${esc(meta.description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
  ];
  if (isArticle) {
    if (meta.publishedTime) tags.push(`<meta property="article:published_time" content="${esc(meta.publishedTime)}">`);
    if (meta.modifiedTime) tags.push(`<meta property="article:modified_time" content="${esc(meta.modifiedTime)}">`);
    if (meta.section) tags.push(`<meta property="article:section" content="${esc(meta.section)}">`);
    for (const tag of meta.tags || []) tags.push(`<meta property="article:tag" content="${esc(tag)}">`);
    tags.push(`<meta name="author" content="IndieCraft">`);
  }
  if (meta.jsonLd) {
    const json = JSON.stringify(absolutize(meta.jsonLd)).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }
  // Mark every generated tag so client-side navigation can replace the
  // prerendered set instead of leaving duplicate canonicals/OG tags behind.
  return tags.map((tag) => tag.replace(/^<(link|meta|script)\b/, '<$1 data-seo')).join('\n    ');
}

export function applyHead(meta) {
  if (typeof document === 'undefined') return;
  document.title = meta.title || 'IndieCraft';
  const setMeta = (selector, attr, value, createAttrs) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      for (const [k, v] of Object.entries(createAttrs || {})) el.setAttribute(k, v);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  };
  setMeta('meta[name="description"]', 'content', meta.description || '', { name: 'description' });
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  const holder = document.createElement('div');
  holder.innerHTML = dynamicHeadTags(meta);
  for (const el of Array.from(holder.children)) {
    el.setAttribute('data-seo', '');
    document.head.appendChild(el);
  }
  if (meta.noindex) {
    document.head.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, follow');
  }
}
