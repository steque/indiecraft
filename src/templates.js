import content from './generated/content.js';
import { asset, link, escapeHtml as esc } from './site.js';
import { icon, logoMark } from './icons.js';
import { renderTool } from './tools-ui.js';

const categoryBySlug = new Map(content.categories.map((c) => [c.slug, c]));
const articleBySlug = new Map(content.articles.map((a) => [a.slug, a]));
const toolBySlug = new Map(content.tools.map((t) => [t.slug, t]));
const bookIds = new Set(content.books.map((b) => b.id));

const SITE = 'IndieCraft';
const SITE_TAGLINE = '独立创造者与一人商业指南';

const START_PATHS = [
  {
    num: '01',
    title: '我有一个模糊的念头',
    text: '先把「想赚钱」翻译成「我能帮谁解决什么问题」，再检查自己是否真的愿意长期做这件事。',
    read: { slug: 'what-is-indie-creator', label: '什么是独立创造者？' },
    tool: { slug: 'idea-evaluator', label: '商业想法评估器' },
  },
  {
    num: '02',
    title: '我想确认有没有人需要',
    text: '别急着写代码或做课程。先访谈、预售、收定金，用真实承诺判断这件事值不值得做。',
    read: { slug: 'validate-before-you-build', label: '如何在开发之前验证商业想法？' },
    tool: { slug: 'validation-planner', label: '需求验证计划生成器' },
  },
  {
    num: '03',
    title: '我准备把第一版做出来',
    text: '砍掉「以后再说」的功能，只保留验证核心价值所需的流程，并给自己留出缓冲时间。',
    read: { slug: 'what-is-an-mvp', label: '什么是 MVP？' },
    tool: { slug: 'mvp-planner', label: 'MVP 范围规划器' },
  },
  {
    num: '04',
    title: '我想找到用户并持续经营',
    text: '从第一批用户、定价与现金流开始，把一次成交变成可以重复的节奏。',
    read: { slug: 'find-first-users', label: '如何找到第一批用户？' },
    tool: { slug: 'income-model', label: '一人公司收入模型' },
  },
];

const PRINCIPLES = [
  {
    title: '不贩卖速成与焦虑',
    text: '没有「三天月入十万」的模板。这里只讨论可以被验证的方法、需要付出的代价与适用边界。',
  },
  {
    title: '先验证，再构建',
    text: '在写代码、录课程、做设计之前，先用访谈、预售与最小测试确认有人真的需要。',
  },
  {
    title: '小而美是一种选择',
    text: '增长不是唯一答案。利润、自由、健康与可持续的节奏，同样值得被放进目标函数。',
  },
  {
    title: '诚实标注来源与局限',
    text: '案例收入数字优先引用公开来源并标明自述性质；工具给出的结果永远附上假设与风险提示。',
  },
];

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function pill(text, tone = 'neutral') {
  return `<span class="pill pill-${tone}">${esc(text)}</span>`;
}

function toneForLevel(level) {
  return level === '入门' ? 'green' : level === '实操' ? 'orange' : 'sand';
}

function sectionHead({ eyebrow, title, desc = '', linkHref = '', linkLabel = '', light = false, id = '' }) {
  return `<div class="section-head${light ? ' section-head-light' : ''}">
    <div class="section-head-copy">
      ${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}
      <h2${id ? ` id="${id}"` : ''}>${title}</h2>
      ${desc ? `<p>${desc}</p>` : ''}
    </div>
    ${linkHref ? `<a class="text-link" href="${link(linkHref)}">${linkLabel}${icon('arrowRight', { size: 16 })}</a>` : ''}
  </div>`;
}

function favButton(slug, title, withText = false) {
  return `<button type="button" class="fav-btn${withText ? ' fav-btn-text' : ''}" data-action="toggle-favorite" data-slug="${slug}" data-fav-title="${esc(title)}" aria-pressed="false" aria-label="收藏文章：${esc(title)}" title="收藏文章">${icon('heart', { size: withText ? 18 : 17 })}${withText ? '<span class="fav-btn-label">收藏文章</span>' : ''}</button>`;
}

function articleCard(a, options = {}) {
  const { lead = false, eager = false, attrs = '', showDesc = true } = options;
  return `<article class="post-card${lead ? ' card-lead' : ''}"${attrs ? ` ${attrs}` : ''}>
    <a class="post-cover" href="${link(a.url)}" tabindex="-1" aria-hidden="true">
      <img src="${asset(a.cover)}" alt="" width="800" height="500" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
    </a>
    <div class="post-body">
      <div class="post-meta">
        <span class="post-cat">${esc(a.categoryName)}</span>
        <span>${a.dateLabel}</span>
        <span class="post-time">${icon('clock', { size: 14 })} ${a.readingTime} 分钟</span>
      </div>
      <h3 class="post-title"><a href="${link(a.url)}">${esc(a.title)}</a></h3>
      ${showDesc ? `<p class="post-desc">${esc(a.description)}</p>` : ''}
      <div class="post-foot">
        <div class="post-tags"><span class="tag">${esc(a.level)}</span>${a.tags[0] ? `<span class="tag">${esc(a.tags[0])}</span>` : ''}</div>
        ${favButton(a.slug, a.title)}
      </div>
      ${lead ? `<a class="text-link post-lead-link" href="${link(a.url)}">阅读全文${icon('arrowRight', { size: 16 })}</a>` : ''}
    </div>
  </article>`;
}

function toolCard(t) {
  return `<a class="tool-card" href="${link(t.url)}">
    <div class="tool-card-top"><span class="tool-num">${String(t.index).padStart(2, '0')}</span><span class="tool-group">${esc(t.group)}</span></div>
    <h3>${esc(t.name)}</h3>
    <span class="tool-en">${esc(t.en)}</span>
    <p>${esc(t.tagline)}</p>
    <span class="tool-open">打开工具${icon('arrowRight', { size: 16 })}</span>
  </a>`;
}

function bookCover(b, index) {
  return `<div class="book-cover tone-${index % 6}" aria-hidden="true">
    <span class="book-cover-series">INDIE BOOKS · ${String(index + 1).padStart(2, '0')}</span>
    <strong class="book-cover-title">${esc(b.title)}</strong>
    <span class="book-cover-orig">${esc(b.original)}</span>
    <span class="book-cover-author">${esc(b.author)}</span>
    <span class="book-cover-mark">${logoMark(24)}</span>
  </div>`;
}

function bookMini(b, index) {
  return `<a class="book-mini" href="${link(`/books/#${b.id}`)}">
    ${bookCover(b, index)}
    <span class="book-mini-copy"><strong>${esc(b.title)}</strong><small>${esc(b.author)} · ${b.year}</small></span>
  </a>`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="面包屑导航">${items
    .map((it, i) => (it.href ? `<a href="${link(it.href)}">${esc(it.label)}</a>` : `<span aria-current="page">${esc(it.label)}</span>`) + (i < items.length - 1 ? '<span class="crumb-sep" aria-hidden="true">/</span>' : ''))
    .join('')}</nav>`;
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

function header(active, video, opts) {
  const { activeCategory = '', articleSlug = '', toolSlug = '' } = opts || {};
  const isActive = (key) => (active === key ? ' is-active' : '');
  return `<header class="site-header" data-header>
    <div class="container header-inner">
      <a class="brand" href="${link('/')}" aria-label="${SITE} 首页">
        ${logoMark(38)}
        <span class="brand-text"><strong>${SITE}</strong><small>${SITE_TAGLINE}</small></span>
      </a>
      <nav class="main-nav" aria-label="主导航">
        <a class="nav-link${isActive('articles')}" href="${link('/articles/')}">全部文章</a>
        <details class="nav-drop">
          <summary class="nav-link${isActive('category')}">栏目${icon('chevronDown', { size: 15 })}</summary>
          <div class="nav-drop-panel">
            <div class="nav-drop-intro"><span class="eyebrow">9 CATEGORIES</span><strong>一条完整的创造路径</strong><a class="text-link" href="${link('/articles/')}">浏览全部文章${icon('arrowRight', { size: 15 })}</a></div>
            <div class="nav-drop-grid">
              ${video.categories
                .map(
                  (c) => `<a class="nav-cat${activeCategory === c.slug ? ' is-current' : ''}" href="${link(c.url)}"><span>${String(c.number).padStart(2, '0')}</span><div><strong>${esc(c.name)}</strong><small>${esc(c.tagline)}</small></div></a>`,
                )
                .join('')}
            </div>
          </div>
        </details>
        <a class="nav-link${isActive('tools')}" href="${link('/tools/')}">实用工具</a>
        <a class="nav-link${isActive('books')}" href="${link('/books/')}">书单</a>
        <a class="nav-link${isActive('about')}" href="${link('/about/')}">关于</a>
      </nav>
      <div class="header-actions">
        <button class="icon-btn header-icon" type="button" data-action="open-search" aria-label="搜索全站" title="搜索（按 / 键）">${icon('search', { size: 19 })}</button>
        <a class="icon-btn header-icon header-fav${isActive('favorites')}" href="${link('/favorites/')}" aria-label="我的收藏" title="我的收藏">${icon('heart', { size: 19 })}<span class="count-badge" data-fav-count hidden>0</span></a>
        <button class="icon-btn header-icon" type="button" data-action="toggle-theme" aria-label="切换深色或浅色主题" title="切换主题"><span class="theme-icon-sun">${icon('sun', { size: 19 })}</span><span class="theme-icon-moon">${icon('moon', { size: 19 })}</span></button>
        <button class="icon-btn header-icon menu-toggle" type="button" data-action="toggle-menu" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mobile-nav">${icon('menu', { size: 21 })}</button>
      </div>
    </div>
    <div class="mobile-nav" id="mobile-nav" hidden>
      <div class="container">
        <div class="mobile-nav-links">
          <a href="${link('/articles/')}">全部文章${icon('arrowRight', { size: 16 })}</a>
          <a href="${link('/tools/')}">实用工具${icon('arrowRight', { size: 16 })}</a>
          <a href="${link('/books/')}">书单${icon('arrowRight', { size: 16 })}</a>
          <a href="${link('/favorites/')}">我的收藏${icon('arrowRight', { size: 16 })}</a>
          <a href="${link('/about/')}">关于本站${icon('arrowRight', { size: 16 })}</a>
        </div>
        <div class="mobile-nav-cats">
          <span class="eyebrow">九个栏目</span>
          <div class="mobile-cat-grid">
            ${video.categories.map((c) => `<a href="${link(c.url)}"><span>${String(c.number).padStart(2, '0')}</span>${esc(c.name)}</a>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </header>`;
}

function footer(video) {
  return `<footer class="site-footer">
    <div class="container footer-top">
      <div class="footer-brand">
        <a class="brand brand-footer" href="${link('/')}">${logoMark(36)}<span class="brand-text"><strong>${SITE}</strong><small>${SITE_TAGLINE}</small></span></a>
        <p>写给独立创造者、独立开发者与一人公司经营者的中文指南。不追逐风口，只谈可验证的方法、真实的代价与可以慢慢积累的资产。</p>
        <p class="footer-motto">Build something. Create value. Stay independent.</p>
      </div>
      <div class="footer-col">
        <h3>探索</h3>
        <a href="${link('/articles/')}">全部文章</a>
        <a href="${link('/books/')}">精选书单</a>
        <a href="${link('/tools/')}">实用工具</a>
        <a href="${link('/favorites/')}">我的收藏</a>
        <a href="${link('/about/')}">关于本站</a>
      </div>
      <div class="footer-col">
        <h3>九个栏目</h3>
        ${video.categories.map((c) => `<a href="${link(c.url)}">${String(c.number).padStart(2, '0')} · ${esc(c.name)}</a>`).join('')}
      </div>
      <div class="footer-col">
        <h3>常用工具</h3>
        ${video.tools
          .slice(0, 5)
          .map((t) => `<a href="${link(t.url)}">${esc(t.name)}</a>`)
          .join('')}
        <a class="footer-more" href="${link('/tools/')}">查看全部 ${video.tools.length} 个工具${icon('arrowRight', { size: 14 })}</a>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>© 2026 ${SITE} · ${SITE_TAGLINE}</p>
      <p>内容仅供学习与参考，不构成财务、法律或税务建议。案例中的收入数据多为创始人公开自述，不代表普遍结果；工具结果基于简化假设，请结合实际情况判断。</p>
    </div>
  </footer>`;
}

function layout({ active, activeCategory, main, hasProgress = false, video }) {
  return `<a class="skip-link" href="#main-content">跳到主要内容</a>
  ${hasProgress ? `<div class="reading-progress" aria-hidden="true"><span data-reading-bar></span></div>` : ''}
  ${header(active, video, { activeCategory })}
  <main id="main-content" tabindex="-1" data-page="${active || 'notFound'}">${main}</main>
  ${footer(video)}`;
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

function homePage(video) {
  const featured = video.featured.slice(0, 8).map((s) => articleBySlug.get(s)).filter(Boolean);
  const [lead, ...rest] = featured;
  const bookPicks = video.books.slice(0, 4);
  const startHereArticle = articleBySlug.get('validate-before-you-build') || video.articles[0];
  const main = `
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">FOR INDIE CREATORS · 独立创造者与一人商业指南</span>
        <h1>一个人，也可以<br><span class="hl">创造自己的商业世界。</span></h1>
        <p class="hero-lede">不追逐风口，不贩卖焦虑。这里写给每一个想用专业技能与真实价值，慢慢做出自己的产品、内容与一人公司的普通人。</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#start">找到你的起点${icon('arrowRight', { size: 17 })}</a>
          <a class="btn btn-ghost" href="${link('/tools/idea-evaluator/')}">先评估一个想法${icon('arrowUpRight', { size: 16 })}</a>
        </div>
        <dl class="hero-stats">
          <div><dt>${video.categories.length}</dt><dd>系统栏目</dd></div>
          <div><dt>${video.articles.length}</dt><dd>原创长文</dd></div>
          <div><dt>${video.tools.length}</dt><dd>实用工具</dd></div>
          <div><dt>${video.books.length}</dt><dd>精选书单</dd></div>
        </dl>
      </div>
      <figure class="hero-visual">
        <div class="hero-frame">
          <img src="${asset('/illustrations/hero-studio.svg')}" alt="一间安静的工作室里，一位独立创造者坐在书桌前打磨自己的产品" width="900" height="700" fetchpriority="high">
        </div>
        <figcaption class="hero-note"><span class="note-dot" aria-hidden="true"></span><span><strong>Build something.</strong> Create value. Stay independent.</span></figcaption>
      </figure>
    </div>
  </section>
  <section class="home-resume" aria-label="继续阅读"><div class="container"><div class="resume-banner" data-resume-slot hidden></div></div></section>

  <section class="section start-section" id="start" aria-labelledby="start-title">
    <div class="container">
      ${sectionHead({
        eyebrow: 'START HERE',
        title: '你现在在哪一步？',
        desc: '不必从第一页开始啃完。选一个最接近你此刻问题的入口，读一篇文章，再用一个工具把想法变成下一步行动。',
        id: 'start-title',
      })}
      <div class="path-grid">
        ${START_PATHS.map((step) => {
          const read = articleBySlug.get(step.read.slug);
          const tool = toolBySlug.get(step.tool.slug);
          return `<article class="path-card">
            <span class="path-num">${step.num}</span>
            <h3>${step.title}</h3>
            <p>${step.text}</p>
            <div class="path-links">
              ${read ? `<a href="${link(read.url)}"><span class="path-link-kicker">读文章</span><span>${step.read.label}</span>${icon('arrowRight', { size: 15 })}</a>` : ''}
              ${tool ? `<a href="${link(tool.url)}"><span class="path-link-kicker">用工具</span><span>${step.tool.label}</span>${icon('arrowRight', { size: 15 })}</a>` : ''}
            </div>
          </article>`;
        }).join('')}
      </div>
      <figure class="path-art">
        <img src="${asset('/illustrations/creator-path.svg')}" alt="独立创造者路径示意图：从发现问题、验证需求、打造 MVP 到获得收入与持续迭代" width="1200" height="520" loading="lazy">
      </figure>
    </div>
  </section>

  <section class="section categories-section" aria-labelledby="categories-title">
    <div class="container">
      ${sectionHead({
        eyebrow: 'CURRICULUM',
        title: '九个栏目，一条完整的创造路径',
        desc: '从换一副看世界的眼镜，到做出产品、赢得用户、经营一人公司。按顺序读，或直接跳到你现在最需要的部分。',
        linkHref: '/articles/',
        linkLabel: '浏览全部文章',
        id: 'categories-title',
      })}
      <div class="category-grid">
        ${video.categories
          .map(
            (c) => `<a class="category-card" href="${link(c.url)}">
              <div class="category-card-art"><img src="${asset(`/illustrations/${c.art}.svg`)}" alt="" width="800" height="500" loading="lazy" decoding="async"></div>
              <div class="category-card-body">
                <div class="category-card-top"><span class="category-num">${String(c.number).padStart(2, '0')}</span><span class="category-count">${c.count} 篇文章</span></div>
                <h3>${esc(c.name)}</h3>
                <span class="category-en">${esc(c.en)}</span>
                <p>${esc(c.tagline)}</p>
                <span class="category-more">进入栏目${icon('arrowRight', { size: 15 })}</span>
              </div>
            </a>`,
          )
          .join('')}
      </div>
    </div>
  </section>

  ${
    lead
      ? `<section class="section featured-section" aria-labelledby="featured-title">
    <div class="container">
      ${sectionHead({
        eyebrow: "EDITOR'S PICKS",
        title: '编辑精选：值得先读的八篇',
        desc: '每一篇都尽量回答一个具体问题：怎么做判断、怎么开始、怎么避免常见的坑。',
        linkHref: '/articles/',
        linkLabel: '查看全部文章',
        id: 'featured-title',
      })}
      <div class="featured-grid">
        ${articleCard(lead, { lead: true, eager: true })}
        ${rest.map((a) => articleCard(a)).join('')}
      </div>
    </div>
  </section>`
      : ''
  }

  <section class="tools-band" aria-labelledby="tools-band-title">
    <div class="container">
      ${sectionHead({
        eyebrow: 'TOOLKIT',
        title: '七个工具，把想法变成下一步行动',
        desc: '不用注册，所有计算都在你的浏览器本地完成，结果自动保存，随时回来继续。',
        linkHref: '/tools/',
        linkLabel: '全部工具与说明',
        light: true,
        id: 'tools-band-title',
      })}
      <div class="tools-band-grid">
        ${video.tools.map(toolCard).join('')}
        <a class="tool-card tool-card-cta" href="${link(startHereArticle.url)}">
          <div class="tool-card-top"><span class="tool-num">?</span><span class="tool-group">不知道从哪开始</span></div>
          <h3>先读完这一篇，再打开工具</h3>
          <span class="tool-en">How to validate before you build</span>
          <p>把「我觉得有人需要」拆成可以在几天内完成、并且能判断真假的验证动作。</p>
          <span class="tool-open">阅读文章${icon('arrowRight', { size: 16 })}</span>
        </a>
      </div>
    </div>
  </section>

  <section class="section books-section" aria-labelledby="books-home-title">
    <div class="container">
      ${sectionHead({
        eyebrow: 'BOOKSHELF',
        title: '书单：十二本值得反复翻的书',
        desc: '不追求读得多，而是把几本真正有用的书读透，并在自己的生意里用上一次。',
        linkHref: '/books/',
        linkLabel: '查看完整书单',
        id: 'books-home-title',
      })}
      <div class="home-books">
        <div class="home-books-row">${bookPicks.map((b) => bookMini(b, video.books.indexOf(b))).join('')}</div>
        <div class="home-books-note">
          <span class="eyebrow">HOW TO READ</span>
          <h3>一次只带走一个动作</h3>
          <p>读完一章后，别急着读下一本。挑一个能在本周用上的方法——比如用《The Mom Test》的方式约一次访谈，或按《Company of One》的问题重新检查你的目标。</p>
          <a class="btn btn-ghost btn-sm" href="${link('/books/')}">浏览全部 ${video.books.length} 本${icon('arrowRight', { size: 16 })}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section about-strip" aria-labelledby="about-strip-title">
    <div class="container about-strip-grid">
      <figure class="about-strip-art">
        <img src="${asset('/images/writing-notes.webp')}" alt="书桌上摊开的手写笔记、便签与一杯咖啡" width="800" height="600" loading="lazy">
      </figure>
      <div class="about-strip-copy">
        <span class="eyebrow">WHY INDIECRAFT</span>
        <h2 id="about-strip-title">为什么不教你「快速成功」？</h2>
        <p>因为真正能持续的小生意，通常来自对问题的耐心理解、一次次不太性感的验证，以及对边界的清醒认知。</p>
        <p>IndieCraft 把独立创造者的完整路径拆成九个栏目：既有认知与案例，也有可以直接上手的工具与清单。所有内容都可以免费阅读，没有隐藏的付费墙。</p>
        <a class="text-link" href="${link('/about/')}">了解我们的原则与内容来源${icon('arrowRight', { size: 16 })}</a>
      </div>
    </div>
  </section>`;
  return layout({ active: 'home', main, video });
}

function allArticlesPage(video) {
  const main = `
  <section class="page-hero page-hero-compact">
    <div class="container">
      ${breadcrumb([{ href: '/', label: '首页' }, { label: '全部文章' }])}
      <span class="eyebrow">LIBRARY · ${video.articles.length} ARTICLES</span>
      <h1>全部文章</h1>
      <p class="page-lede">从发现机会、验证需求，到做出产品、找到用户并持续经营。用关键词、栏目或阶段，找到你现在最需要的那一篇。</p>
    </div>
  </section>
  <section class="section section-tight" aria-label="文章列表">
    <div class="container">
      <div class="filter-panel" data-filter-panel>
        <div class="search-row">
          <label class="sr-only" for="article-search">搜索文章</label>
          <div class="search-field">${icon('search', { size: 19 })}<input id="article-search" type="search" placeholder="搜索标题、摘要或标签，例如：定价、MVP、Newsletter" autocomplete="off"><button type="button" class="search-clear" data-action="clear-search" hidden aria-label="清空搜索">${icon('close', { size: 16 })}</button></div>
          <span class="result-count" data-result-count aria-live="polite">共 ${video.articles.length} 篇</span>
        </div>
        <div class="filter-row">
          <span class="filter-label">栏目</span>
          <div class="chip-row" role="group" aria-label="按栏目筛选">
            <button type="button" class="chip is-active" data-filter-cat="all" aria-pressed="true">全部</button>
            ${video.categories.map((c) => `<button type="button" class="chip" data-filter-cat="${c.slug}" aria-pressed="false">${esc(c.name)}<span>${c.count}</span></button>`).join('')}
          </div>
        </div>
        <div class="filter-row">
          <span class="filter-label">阶段</span>
          <div class="chip-row" role="group" aria-label="按阶段筛选">
            <button type="button" class="chip is-active" data-filter-level="all" aria-pressed="true">全部</button>
            <button type="button" class="chip" data-filter-level="入门" aria-pressed="false">入门</button>
            <button type="button" class="chip" data-filter-level="实操" aria-pressed="false">实操</button>
            <button type="button" class="chip" data-filter-level="进阶" aria-pressed="false">进阶</button>
          </div>
        </div>
      </div>
      <div class="post-grid three" data-article-list>
        ${video.articles
          .map((a) => {
            const search = [a.title, a.description, a.categoryName, a.level, ...a.tags].join(' ').toLowerCase();
            return articleCard(a, {
              attrs: `data-category="${a.category}" data-level="${esc(a.level)}" data-search="${esc(search)}"`,
            });
          })
          .join('')}
      </div>
      <div class="empty-state" data-empty-state hidden>
        <span class="empty-icon">${icon('search', { size: 26 })}</span>
        <h3>没有找到匹配的文章</h3>
        <p>试试更短的关键词，或放宽栏目与阶段筛选。</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="clear-filters">清空全部筛选</button>
      </div>
      <noscript><p class="noscript-note">当前浏览器未启用 JavaScript，筛选与搜索不可用，但以上文章列表仍可正常阅读。</p></noscript>
    </div>
  </section>`;
  return layout({ active: 'articles', main, video });
}

function categoryPage(cat, video) {
  const articles = cat.articles.map((s) => articleBySlug.get(s)).filter(Boolean).reverse();
  const isTools = cat.slug === 'tools-resources';
  const featured = articleBySlug.get(cat.featuredSlug);
  const main = `
  <section class="page-hero category-hero">
    <div class="container">
      ${breadcrumb([{ href: '/', label: '首页' }, { href: '/articles/', label: '全部文章' }, { label: cat.name }])}
      <div class="category-hero-grid">
        <div class="category-hero-copy">
          <div class="category-hero-top"><span class="category-big-num">${String(cat.number).padStart(2, '0')}</span><div><span class="eyebrow">${esc(cat.en)}</span><h1>${esc(cat.name)}</h1></div></div>
          <p class="category-tagline">${esc(cat.tagline)}</p>
          <p class="page-lede">${esc(cat.description)}</p>
          <div class="topic-list">${cat.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <p class="category-meta">${cat.count} 篇文章${isTools ? ` · ${video.tools.length} 个交互工具` : ''}${cat.slug === 'case-studies' ? ' · 基于公开资料与自述整理' : ''}</p>
        </div>
        <figure class="category-hero-art">
          <img src="${asset(`/illustrations/${cat.art}.svg`)}" alt="${esc(cat.name)}主题示意图" width="800" height="500" fetchpriority="high">
        </figure>
      </div>
      ${cat.slug === 'case-studies' ? `<p class="category-note">${icon('compass', { size: 17 })}<span>本栏目案例依据公开访谈、官方博客与创始人自述整理；收入与融资数字多为自述或媒体转述，我们会在文中标明来源与不确定之处。</span></p>` : ''}
    </div>
  </section>
  ${
    isTools
      ? `<section class="section section-tight" id="tool-directory" aria-labelledby="tool-directory-title">
    <div class="container">
      ${sectionHead({
        eyebrow: 'TOOL DIRECTORY',
        title: '工具目录：7 个可以立刻用起来的交互工具',
        desc: '评估想法、规划验证、收窄 MVP、计算定价与收入模型、准备发布、安排一周节奏。所有计算都在你的浏览器本地完成。',
        linkHref: '/tools/',
        linkLabel: '查看工具说明',
        id: 'tool-directory-title',
      })}
      <div class="tool-directory-grid">${video.tools.map(toolCard).join('')}</div>
    </div>
  </section>`
      : ''
  }
  <section class="section section-tight" aria-labelledby="category-articles-title">
    <div class="container">
      <div class="listing-head">
        <h2 id="category-articles-title">${esc(cat.name)} · 全部文章</h2>
        <span>共 ${articles.length} 篇，按时间倒序</span>
      </div>
      <div class="post-grid two category-post-grid">
        ${articles.map((a, i) => articleCard(a, { eager: i === 0 })).join('')}
      </div>
      <div class="category-next">
        ${cat.number < video.categories.length ? `<a class="category-next-link" href="${link(video.categories[cat.number].url)}"><span class="eyebrow">下一个栏目 · ${String(video.categories[cat.number].number).padStart(2, '0')}</span><strong>${esc(video.categories[cat.number].name)}：${esc(video.categories[cat.number].tagline)}</strong>${icon('arrowRight', { size: 18 })}</a>` : ''}
      </div>
    </div>
  </section>`;
  return layout({ active: 'category', activeCategory: cat.slug, main, video });
}

function articlePage(article, video) {
  const cat = categoryBySlug.get(article.category);
  const prev = article.prev ? articleBySlug.get(article.prev) : null;
  const next = article.next ? articleBySlug.get(article.next) : null;
  const related = article.related.map((s) => articleBySlug.get(s)).filter(Boolean);
  const toc = article.toc || [];
  const main = `
  <div class="container article-container">
    <article class="article">
      ${breadcrumb([{ href: '/', label: '首页' }, { href: '/articles/', label: '全部文章' }, { href: cat.url, label: cat.name }, { label: '正文' }])}
      <header class="article-head">
        <div class="article-meta-top">
          <a class="cat-chip" href="${link(cat.url)}">${esc(cat.name)}</a>
          ${pill(article.level, toneForLevel(article.level))}
          <span class="article-date">更新于 ${article.dateLabel}</span>
        </div>
        <h1>${esc(article.title)}</h1>
        <p class="article-lede">${esc(article.description)}</p>
        <div class="article-meta-bar">
          <span>${icon('clock', { size: 16 })} 约 ${article.readingTime} 分钟</span>
          <span>${icon('book', { size: 16 })} 约 ${new Intl.NumberFormat('zh-CN').format(article.chars)} 字</span>
          <span class="article-meta-note">阅读进度会自动记住</span>
          <div class="article-actions">
            ${favButton(article.slug, article.title, true)}
            <button type="button" class="share-btn" data-action="copy-link">${icon('copy', { size: 17 })}<span>复制链接</span></button>
          </div>
        </div>
      </header>
      <figure class="article-cover">
        <img src="${asset(article.cover)}" alt="《${esc(article.title)}》封面插图" width="800" height="500" fetchpriority="high">
      </figure>
      <div class="article-grid">
        <div class="article-body prose" data-article-body>${article.html}</div>
        <aside class="article-side" aria-label="文章目录与操作">
          <div class="toc-card" data-toc>
            ${
              toc.length
                ? `<button type="button" class="toc-toggle" data-action="toggle-toc" aria-expanded="false" aria-controls="toc-list"><span>本文目录</span>${icon('chevronDown', { size: 17 })}</button>
            <nav class="toc" id="toc-list" aria-label="本文目录">
              <span class="toc-title">本文目录</span>
              <ol>${toc.map((h) => `<li class="toc-l${h.depth}"><a href="#${h.id}" data-toc-link="${h.id}">${esc(h.text)}</a></li>`).join('')}</ol>
            </nav>`
                : ''
            }
            <div class="toc-cta"><span class="eyebrow">MORE IN ${esc(cat.en).toUpperCase()}</span><a href="${link(cat.url)}">浏览「${esc(cat.name)}」全部 ${cat.count} 篇文章${icon('arrowRight', { size: 15 })}</a></div>
          </div>
        </aside>
      </div>
      <footer class="article-foot">
        <div class="article-tags"><span class="filter-label">标签</span>${article.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="article-nav">
          ${prev ? `<a class="article-nav-card" href="${link(prev.url)}"><span class="eyebrow">${icon('arrowLeft', { size: 14 })} 上一篇</span><strong>${esc(prev.title)}</strong></a>` : '<span class="article-nav-card is-empty"></span>'}
          ${next ? `<a class="article-nav-card next" href="${link(next.url)}"><span class="eyebrow">下一篇 ${icon('arrowRight', { size: 14 })}</span><strong>${esc(next.title)}</strong></a>` : '<span class="article-nav-card is-empty"></span>'}
        </div>
        <p class="article-disclaimer">${icon('compass', { size: 16 })} 本文为学习与经验分享，不构成财务、法律或税务建议。案例中的收入与融资数字请以文末或原文链接的公开来源为准。</p>
      </footer>
    </article>
  </div>
  ${
    related.length
      ? `<section class="section related-section" aria-labelledby="related-title">
    <div class="container">
      ${sectionHead({ eyebrow: 'KEEP READING', title: '继续阅读', desc: '和这篇主题相近的文章，帮你把问题想得更完整。', linkHref: cat.url, linkLabel: `更多「${cat.name}」`, id: 'related-title' })}
      <div class="post-grid three">${related.map((a) => articleCard(a)).join('')}</div>
    </div>
  </section>`
      : ''
  }`;
  return layout({ active: 'article', activeCategory: article.category, main, hasProgress: true, video });
}

function favoriteCards(slugs) {
  const list = (slugs || []).map((s) => articleBySlug.get(s)).filter(Boolean);
  if (!list.length) return favoritesEmpty();
  return `<div class="favorites-head"><p>已收藏 <strong data-fav-total>${list.length}</strong> 篇文章，保存在当前浏览器。</p><a class="text-link" href="${link('/articles/')}">去发现更多文章${icon('arrowRight', { size: 16 })}</a></div>
  <div class="post-grid three">${list.map((a) => articleCard(a)).join('')}</div>`;
}

function favoritesEmpty() {
  return `<div class="empty-state favorites-empty">
    <span class="empty-icon">${icon('heart', { size: 28 })}</span>
    <h2>还没有收藏的文章</h2>
    <p>在文章页或任意文章卡片上点击心形图标，就能把想稍后再读的文章放进这里。收藏只保存在当前浏览器，不会上传。</p>
    <a class="btn btn-primary btn-sm" href="${link('/articles/')}">去浏览全部文章${icon('arrowRight', { size: 16 })}</a>
  </div>`;
}

function favoritesPage(video) {
  const main = `
  <section class="page-hero page-hero-compact">
    <div class="container">
      ${breadcrumb([{ href: '/', label: '首页' }, { label: '我的收藏' }])}
      <span class="eyebrow">YOUR LIBRARY</span>
      <h1>我的收藏</h1>
      <p class="page-lede">把想稍后再读的文章放在这里。收藏只保存在你当前的浏览器里，不会上传到任何服务器。</p>
    </div>
  </section>
  <section class="section section-tight" aria-label="收藏列表">
    <div class="container" data-favorites-root>${favoritesEmpty()}</div>
  </section>`;
  return layout({ active: 'favorites', main, video });
}

function booksPage(video) {
  const groups = [...new Set(video.books.map((b) => b.group))];
  const main = `
  <section class="page-hero books-hero">
    <div class="container books-hero-grid">
      <div>
        ${breadcrumb([{ href: '/', label: '首页' }, { label: '书单' }])}
        <span class="eyebrow">BOOKSHELF · ${video.books.length} BOOKS</span>
        <h1>书单：十二本值得反复翻的书</h1>
        <p class="page-lede">关于创业、产品、用户研究与一人公司。它们不是「读完就能成功」的保证，而是帮你少走弯路、多问几个好问题的长期参考。</p>
        <div class="books-hero-note">${icon('book', { size: 18 })}<span>阅读建议：一次只实践书里的一个方法，比收藏二十本更有用。</span></div>
      </div>
      <figure class="books-hero-art">
        <img src="${asset('/images/reading-stack.webp')}" alt="桌面上叠放的书本、笔记本与一杯茶" width="800" height="600" fetchpriority="high">
      </figure>
    </div>
  </section>
  <section class="section section-tight" aria-label="书单列表">
    <div class="container">
      <div class="filter-panel book-filter-panel" data-book-filter-panel>
        <div class="filter-row">
          <span class="filter-label">主题</span>
          <div class="chip-row" role="group" aria-label="按主题筛选书单">
            <button type="button" class="chip is-active" data-book-filter="all" aria-pressed="true">全部<span>${video.books.length}</span></button>
            ${groups.map((g) => `<button type="button" class="chip" data-book-filter="${esc(g)}" aria-pressed="false">${esc(g)}<span>${video.books.filter((b) => b.group === g).length}</span></button>`).join('')}
          </div>
          <span class="result-count book-count" data-book-count aria-live="polite">显示 ${video.books.length} 本</span>
        </div>
      </div>
      <div class="book-grid" data-book-list>
        ${video.books
          .map(
            (b, i) => `<article class="book-card" id="${b.id}" data-book-card data-group="${esc(b.group)}">
          ${bookCover(b, i)}
          <div class="book-info">
            <div class="book-meta"><span class="tag">${esc(b.group)}</span><span class="book-year">${b.year} 年出版</span></div>
            <h2>${esc(b.title)}<small>${esc(b.original)}</small></h2>
            <p class="book-author">${esc(b.author)} 著</p>
            <p class="book-tagline">${esc(b.tagline)}</p>
            <p class="book-desc">${esc(b.description)}</p>
            <div class="book-takeaways">
              <h3>读完带走三点</h3>
              <ul>${b.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
            <div class="book-foot">
              <div class="tag-list">${b.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
              <a class="text-link book-link" href="https://openlibrary.org/search?q=${encodeURIComponent(`${b.original} ${b.author}`)}" target="_blank" rel="noopener noreferrer">在 Open Library 查看${icon('external', { size: 15 })}</a>
            </div>
          </div>
        </article>`,
          )
          .join('')}
      </div>
      <p class="books-disclaimer">${icon('compass', { size: 16 })} 书名、作者与出版年份为通用出版信息；不同版本的副标题与章节可能略有差异。外链会打开 Open Library 搜索页，本站不提供电子书下载。</p>
    </div>
  </section>`;
  return layout({ active: 'books', main, video });
}

function toolsPage(video) {
  const main = `
  <section class="page-hero tools-hero">
    <div class="container tools-hero-grid">
      <div>
        ${breadcrumb([{ href: '/', label: '首页' }, { label: '实用工具' }])}
        <span class="eyebrow">TOOLKIT · ${video.tools.length} TOOLS</span>
        <h1>实用工具：把想法变成下一步行动</h1>
        <p class="page-lede">七个不需要注册、没有隐藏付费的交互工具：评估想法、规划验证、收窄 MVP、算清定价与收入、准备发布、安排一周节奏。</p>
        <div class="tools-hero-badges">
          <span>${icon('check', { size: 16 })} 所有计算在浏览器本地完成</span>
          <span>${icon('check', { size: 16 })} 输入自动保存，刷新不丢失</span>
          <span>${icon('check', { size: 16 })} 结果附带假设与风险提示</span>
        </div>
      </div>
      <figure class="tools-hero-art">
        <img src="${asset('/images/studio-desk.webp')}" alt="整洁的工作桌，上面有笔记本、台灯与便签" width="800" height="600" fetchpriority="high">
      </figure>
    </div>
  </section>
  <section class="section section-tight" aria-label="工具列表">
    <div class="container">
      <div class="tools-index-grid">
        ${video.tools
          .map(
            (t) => `<a class="tool-index-card" href="${link(t.url)}">
          <div class="tool-index-head"><span class="tool-num">${String(t.index).padStart(2, '0')}</span><span class="pill pill-neutral">${esc(t.group)}</span></div>
          <h2>${esc(t.name)}</h2>
          <span class="tool-en">${esc(t.en)}</span>
          <p>${esc(t.tagline)}</p>
          <p class="tool-index-desc">${esc(t.description)}</p>
          <ul class="tool-index-meta"><li>${icon('target', { size: 15 })} ${esc(t.output)}</li><li>${icon('clock', { size: 15 })} ${esc(t.duration)}</li></ul>
          <span class="tool-open">打开工具${icon('arrowRight', { size: 16 })}</span>
        </a>`,
          )
          .join('')}
        <div class="tool-index-card tool-index-note">
          <div class="tool-index-head"><span class="tool-num">${icon('compass', { size: 20 })}</span><span class="pill pill-neutral">使用建议</span></div>
          <h2>工具不会替你做决定</h2>
          <p>它们的作用是把模糊的直觉整理成可检查的假设：让便宜的实验先发生，把昂贵的投入留到证据之后。</p>
          <ul class="result-list">
            <li>先读对应主题的文章，理解工具背后的逻辑。</li>
            <li>把结果当作讨论稿，而不是预测或承诺。</li>
            <li>过两周带着新证据回来重算一次。</li>
          </ul>
          <a class="text-link" href="${link('/business-ideas/validate-before-you-build/')}">推荐先读：如何在开发之前验证商业想法？${icon('arrowRight', { size: 15 })}</a>
        </div>
      </div>
    </div>
  </section>`;
  return layout({ active: 'tools', main, video });
}

function toolPage(tool, video) {
  const related = tool.related.map((s) => articleBySlug.get(s)).filter(Boolean);
  const main = `
  <section class="page-hero tool-hero">
    <div class="container">
      ${breadcrumb([{ href: '/', label: '首页' }, { href: '/tools/', label: '实用工具' }, { label: tool.name }])}
      <div class="tool-hero-top">
        <span class="eyebrow">TOOL ${String(tool.index).padStart(2, '0')} / ${String(video.tools.length).padStart(2, '0')}</span>
        ${pill(tool.group, 'orange')}
      </div>
      <h1>${esc(tool.name)}<small>${esc(tool.en)}</small></h1>
      <p class="page-lede">${esc(tool.tagline)}</p>
      <ul class="tool-meta">
        <li>${icon('target', { size: 16 })}<span><strong>你会得到</strong>${esc(tool.output)}</span></li>
        <li>${icon('clock', { size: 16 })}<span><strong>大约用时</strong>${esc(tool.duration)}</span></li>
        <li>${icon('check', { size: 16 })}<span><strong>隐私</strong>数据只保存在本机浏览器，不会上传</span></li>
      </ul>
    </div>
  </section>
  <section class="section section-tight tool-section" aria-label="${esc(tool.name)}">
    <div class="container">
      ${renderTool(tool.slug)}
      <div class="tool-guide-grid">
        <div class="guide-card">
          <span class="eyebrow">HOW TO USE</span>
          <h2>怎么用</h2>
          <ol>${tool.howTo.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        <div class="guide-card">
          <span class="eyebrow">ASSUMPTIONS &amp; LIMITS</span>
          <h2>假设与边界</h2>
          <ul>${tool.notes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
      </div>
      ${
        related.length
          ? `<div class="tool-reading"><span class="eyebrow">READ THE LOGIC</span><h2>配合阅读，理解工具背后的方法</h2><div class="tool-reading-links">${related
              .map((a) => `<a href="${link(a.url)}"><span class="post-cat">${esc(a.categoryName)}</span><strong>${esc(a.title)}</strong><p>${esc(a.description)}</p><span class="text-link">阅读文章${icon('arrowRight', { size: 15 })}</span></a>`)
              .join('')}</div></div>`
          : ''
      }
      <div class="tool-back"><a class="text-link" href="${link('/tools/')}">${icon('arrowLeft', { size: 16 })} 返回全部工具</a><a class="text-link" href="${link('/articles/')}">去读文章${icon('arrowRight', { size: 16 })}</a></div>
    </div>
  </section>`;
  return layout({ active: 'tools', main, video });
}

function aboutPage(video) {
  const main = `
  <section class="page-hero about-hero">
    <div class="container about-hero-grid">
      <div>
        ${breadcrumb([{ href: '/', label: '首页' }, { label: '关于本站' }])}
        <span class="eyebrow">ABOUT INDIECRAFT</span>
        <h1>关于 IndieCraft</h1>
        <p class="page-lede">这是一个写给独立创造者的中文指南：不追逐风口，不贩卖焦虑，用文章、书单与交互工具，陪你把「想做点什么」变成一步一步可验证的行动。</p>
      </div>
      <figure class="about-hero-art">
        <img src="${asset('/images/design-wall.webp')}" alt="贴满草图与便签的创作墙" width="800" height="600" fetchpriority="high">
      </figure>
    </div>
  </section>
  <section class="section section-tight">
    <div class="container about-layout">
      <div class="about-main prose">
        <h2>为什么做这个站？</h2>
        <p>关于创业与副业的中文内容并不少，但很多要么把成功讲得太轻松，要么把注意力放在融资、流量与一夜暴富上。真正让普通人受益的问题——怎么判断一个想法值不值得做、第一版该砍掉什么、没有受众时怎么找到前十个用户、一个人如何不被工作吞没——反而常常被一句「先干起来」带过。</p>
        <p>IndieCraft 想补上这一块：把独立创造者的完整路径拆成九个栏目，从认知、机会发现、独立开发、数字产品、内容创业、一人公司经营、营销增长，到真实案例与工具资源。每篇文章尽量回答一个具体问题，并说清它的适用边界。</p>
        <p>我们相信，小而美的生意值得被认真对待。一个人，也可以拥有清晰的定位、可持续的收入与不依附于单一平台的自由——前提是尊重商业的基本规律，并愿意持续验证。</p>

        <h2>四条编辑原则</h2>
        <div class="principles-grid">
          ${PRINCIPLES.map((p, i) => `<div class="principle"><span class="principle-num">0${i + 1}</span><h3>${p.title}</h3><p>${p.text}</p></div>`).join('')}
        </div>

        <h2>内容是怎么组织的？</h2>
        <p>全站目前包含 <strong>${video.articles.length} 篇原创长文</strong>、<strong>${video.categories.length} 个栏目</strong>、<strong>${video.books.length} 本书单推荐</strong>与 <strong>${video.tools.length} 个交互工具</strong>。文章按主题归档到栏目，同一主题内的文章按由浅入深的时间顺序排列，你可以从栏目的第一篇开始顺序阅读，也可以按当下最迫切的问题跳读。</p>
        <div class="about-cat-list">
          ${video.categories
            .map(
              (c) => `<a href="${link(c.url)}"><span class="category-num">${String(c.number).padStart(2, '0')}</span><div><strong>${esc(c.name)}</strong><small>${esc(c.tagline)}</small></div><span class="about-cat-count">${c.count} 篇</span></a>`,
            )
            .join('')}
        </div>

        <h2>关于案例、数据与工具</h2>
        <ul>
          <li><strong>案例与收入数字：</strong>真实案例栏目优先使用创始人公开访谈、官方博客与可查证资料，并在文中标注来源链接与自述性质。收入、融资与用户数字可能随时间变化，也可能存在口径差异，不代表普遍结果。</li>
          <li><strong>不构成专业建议：</strong>本站内容为学习与经验分享，不构成财务、投资、法律或税务建议。涉及合同、税务、支付合规与牌照的问题，请咨询当地持证专业人士。</li>
          <li><strong>工具的计算逻辑：</strong>七个工具都基于简化的确定性公式，输入会保存在你的浏览器本地存储中，不会上传到服务器；结果用于整理思路与比较假设，不是预测或承诺。</li>
          <li><strong>外部链接：</strong>书单链接会打开 Open Library 搜索页；文章中的延伸阅读可能指向外部网站，其内容与可用性由原站点负责。</li>
        </ul>

        <h2>关于技术实现</h2>
        <p>IndieCraft 是一个静态生成的中文内容网站：使用 Vite 构建、原生 JavaScript 驱动交互，所有页面在构建时预渲染为静态 HTML，因此在较慢的网络或旧设备上也能快速打开；全站插图与封面均为本地原创 SVG，不依赖外部图片、字体或追踪脚本。</p>
      </div>
      <aside class="about-side">
        <div class="about-side-card">
          <span class="eyebrow">AT A GLANCE</span>
          <h2>一眼看懂 IndieCraft</h2>
          <dl class="about-facts">
            <div><dt>${video.articles.length}</dt><dd>篇原创长文</dd></div>
            <div><dt>${video.categories.length}</dt><dd>个系统栏目</dd></div>
            <div><dt>${video.books.length}</dt><dd>本书单推荐</dd></div>
            <div><dt>${video.tools.length}</dt><dd>个交互工具</dd></div>
            <div><dt>0</dt><dd>个追踪脚本</dd></div>
          </dl>
          <a class="btn btn-primary btn-block" href="${link('/articles/')}">开始阅读${icon('arrowRight', { size: 16 })}</a>
          <a class="btn btn-ghost btn-block" href="${link('/tools/')}">逛逛工具${icon('arrowRight', { size: 16 })}</a>
        </div>
        <div class="about-side-card about-side-quote">
          <p>「小不是能力的上限，而是一种主动的设计。」</p>
          <span>— 写给每一个不想把生意做得很大、但想做得很好的人</span>
        </div>
      </aside>
    </div>
  </section>`;
  return layout({ active: 'about', main, video });
}

function notFoundPage(video) {
  const picks = ['what-is-indie-creator', 'validate-before-you-build', 'how-to-price-digital-products'].map((s) => articleBySlug.get(s)).filter(Boolean);
  const main = `
  <section class="notfound">
    <div class="container">
      <span class="notfound-code">404</span>
      <h1>这条路还没铺好</h1>
      <p class="page-lede">你访问的页面不存在、已经移动，或者链接里有一个小小的错别字。可以回到首页，或者从这里继续：</p>
      <div class="notfound-actions">
        <a class="btn btn-primary" href="${link('/')}">回到首页${icon('arrowRight', { size: 16 })}</a>
        <a class="btn btn-ghost" href="${link('/articles/')}">浏览全部文章</a>
        <a class="btn btn-ghost" href="${link('/tools/')}">打开实用工具</a>
      </div>
      <div class="notfound-picks">
        <span class="eyebrow">POPULAR STARTS</span>
        <div class="post-grid three">${picks.map((a) => articleCard(a)).join('')}</div>
      </div>
    </div>
  </section>`;
  return layout({ active: '', main, video });
}

/* ------------------------------------------------------------------ */
/* Routing + metadata                                                  */
/* ------------------------------------------------------------------ */

export function matchRoute(pathname) {
  let p = String(pathname || '/');
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1 && !p.endsWith('/')) p = `${p}/`;
  const seg = p.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  if (seg.length === 0) return { name: 'home', path: '/' };
  if (seg.length === 1) {
    const s = seg[0];
    if (s === 'articles') return { name: 'articles', path: '/' + s + '/' };
    if (s === 'tools') return { name: 'tools', path: '/' + s + '/' };
    if (s === 'books') return { name: 'books', path: '/' + s + '/' };
    if (s === 'favorites') return { name: 'favorites', path: '/' + s + '/' };
    if (s === 'about') return { name: 'about', path: '/' + s + '/' };
    if (categoryBySlug.has(s)) return { name: 'category', category: categoryBySlug.get(s), path: `/${s}/` };
    return { name: 'notFound', path: '/' + s + '/' };
  }
  if (seg.length === 2) {
    const [a, b] = seg;
    if (a === 'tools' && toolBySlug.has(b)) return { name: 'tool', tool: toolBySlug.get(b), path: `/tools/${b}/` };
    const cat = categoryBySlug.get(a);
    const article = articleBySlug.get(b);
    if (cat && article && article.category === cat.slug) return { name: 'article', article, category: cat, path: `/${a}/${b}/` };
    return { name: 'notFound', path: '/' + a + '/' + b + '/' };
  }
  return { name: 'notFound', path: p };
}

function articleJsonLd(a, cat) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: a.title,
        description: a.description,
        image: a.cover,
        datePublished: a.date,
        dateModified: a.updated,
        inLanguage: 'zh-CN',
        articleSection: cat.name,
        keywords: a.tags.join(', '),
        wordCount: a.chars,
        author: { '@type': 'Organization', name: SITE, url: '/' },
        publisher: { '@type': 'Organization', name: SITE, url: '/', logo: { '@type': 'ImageObject', url: '/images/logo-mark.svg' } },
        mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },
        url: a.url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: '/' },
          { '@type': 'ListItem', position: 2, name: cat.name, item: cat.url },
          { '@type': 'ListItem', position: 3, name: a.title, item: a.url },
        ],
      },
    ],
  };
}

function itemList(names, type = 'ItemList') {
  return {
    '@type': type,
    itemListElement: names.map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n.name, url: n.url })),
  };
}

export function renderPage(pathname = '/') {
  const video = content;
  const route = matchRoute(pathname);
  let page;
  let meta;
  const defaultMeta = {
    type: 'website',
    canonicalPath: route.path || '/',
    image: '/images/og-cover.png',
    jsonLd: null,
    noindex: false,
  };

  switch (route.name) {
    case 'home':
      page = homePage(video);
      meta = {
        ...defaultMeta,
        title: `${SITE} — ${SITE_TAGLINE}`,
        description: 'IndieCraft 是写给独立创造者与一人公司经营者的中文指南：9 大栏目、51 篇原创长文、12 本书单与 7 个交互工具，帮你从发现需求、打造产品到持续经营，一步步建立自己的小生意。',
        canonicalPath: '/',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: SITE,
              alternateName: `${SITE} — ${SITE_TAGLINE}`,
              url: '/',
              description: '独立创造者与一人商业指南',
              inLanguage: 'zh-CN',
              potentialAction: { '@type': 'SearchAction', target: '/articles/?q={search_term_string}', 'query-input': 'required name=search_term_string' },
            },
            {
              '@type': 'Organization',
              name: SITE,
              url: '/',
              logo: '/images/logo-mark.svg',
              description: '写给独立创造者、独立开发者与一人公司经营者的中文内容与工具站点',
            },
          ],
        },
      };
      break;
    case 'articles':
      page = allArticlesPage(video);
      meta = {
        ...defaultMeta,
        title: `全部文章｜${SITE}`,
        description: `IndieCraft 全部 ${video.articles.length} 篇原创长文：覆盖创造者思维、商业机会、独立开发、数字产品、内容创业、一人公司、营销增长、真实案例与工具资源，可按关键词、栏目与阶段筛选。`,
        canonicalPath: '/articles/',
        jsonLd: {
          '@context': 'https://schema.org',
          ...itemList(video.articles.map((a) => ({ name: a.title, url: a.url }))),
          name: 'IndieCraft 全部文章',
          numberOfItems: video.articles.length,
        },
      };
      break;
    case 'category':
      page = categoryPage(route.category, video);
      meta = {
        ...defaultMeta,
        title: `${route.category.name}（${route.category.en}）｜${SITE}`,
        description: `${route.category.description} 共 ${route.category.count} 篇文章。`,
        canonicalPath: route.category.url,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${route.category.name} · ${SITE}`,
          description: route.category.description,
          url: route.category.url,
          inLanguage: 'zh-CN',
          isPartOf: { '@type': 'WebSite', name: SITE, url: '/' },
          mainEntity: itemList(route.category.articles.map((s) => ({ name: articleBySlug.get(s).title, url: articleBySlug.get(s).url }))),
        },
      };
      break;
    case 'article':
      page = articlePage(route.article, video);
      meta = {
        ...defaultMeta,
        type: 'article',
        title: `${route.article.title}｜${route.category.name}｜${SITE}`,
        description: route.article.description,
        canonicalPath: route.article.url,
        publishedTime: route.article.date,
        modifiedTime: route.article.updated,
        section: route.category.name,
        tags: route.article.tags,
        jsonLd: articleJsonLd(route.article, route.category),
      };
      break;
    case 'books':
      page = booksPage(video);
      meta = {
        ...defaultMeta,
        title: `书单：${video.books.length} 本值得独立创造者反复翻的书｜${SITE}`,
        description: 'IndieCraft 精选书单：12 本关于创业入门、一人公司、用户访谈、MVP、SaaS 经营与个人品牌的书，附每本书的核心观点与阅读建议。',
        canonicalPath: '/books/',
        jsonLd: {
          '@context': 'https://schema.org',
          ...itemList(video.books.map((b) => ({ name: `${b.title}（${b.original}）— ${b.author}`, url: `/books/#${b.id}` }))),
          name: 'IndieCraft 精选书单',
        },
      };
      break;
    case 'tools':
      page = toolsPage(video);
      meta = {
        ...defaultMeta,
        title: `实用工具：${video.tools.length} 个创造者工具｜${SITE}`,
        description: '七个不用注册的独立创造者交互工具：商业想法评估器、需求验证计划、MVP 范围规划、数字产品定价计算、一人公司收入模型、产品发布清单与每周工作台。所有计算在浏览器本地完成。',
        canonicalPath: '/tools/',
        jsonLd: {
          '@context': 'https://schema.org',
          ...itemList(video.tools.map((t) => ({ name: t.name, url: t.url }))),
          name: 'IndieCraft 实用工具',
        },
      };
      break;
    case 'tool':
      page = toolPage(route.tool, video);
      meta = {
        ...defaultMeta,
        title: `${route.tool.name}（${route.tool.en}）｜${SITE}`,
        description: `${route.tool.tagline} ${route.tool.description}`,
        canonicalPath: route.tool.url,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: route.tool.name,
          alternateName: route.tool.en,
          description: route.tool.description,
          url: route.tool.url,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Any (browser-based)',
          inLanguage: 'zh-CN',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
          isPartOf: { '@type': 'WebSite', name: SITE, url: '/' },
        },
      };
      break;
    case 'favorites':
      page = favoritesPage(video);
      meta = {
        ...defaultMeta,
        title: `我的收藏｜${SITE}`,
        description: '你在 IndieCraft 收藏的文章。收藏保存在当前浏览器本地，不会上传到服务器。',
        canonicalPath: '/favorites/',
        noindex: true,
      };
      break;
    case 'about':
      page = aboutPage(video);
      meta = {
        ...defaultMeta,
        title: `关于 IndieCraft｜${SITE}`,
        description: 'IndieCraft 是写给独立创造者与一人公司经营者的中文指南。了解我们的编辑原则、内容体系，以及关于案例数据、工具计算与隐私的说明。',
        canonicalPath: '/about/',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: `关于 ${SITE}`,
          description: '独立创造者与一人商业指南的编辑原则与内容说明',
          url: '/about/',
          inLanguage: 'zh-CN',
          isPartOf: { '@type': 'WebSite', name: SITE, url: '/' },
        },
      };
      break;
    default:
      page = notFoundPage(video);
      meta = {
        ...defaultMeta,
        title: `页面未找到（404）｜${SITE}`,
        description: '你访问的页面不存在或已移动。回到 IndieCraft 首页，继续阅读独立创造者与一人商业指南。',
        canonicalPath: '/404.html',
        noindex: true,
        notFound: true,
      };
  }
  return { route, meta, html: page };
}

export function renderNotFound() {
  const page = notFoundPage(content);
  return {
    route: { name: 'notFound', path: '/404.html' },
    meta: {
      type: 'website',
      canonicalPath: '/404.html',
      image: '/images/og-cover.png',
      noindex: true,
      title: `页面未找到（404）｜${SITE}`,
      description: '你访问的页面不存在或已移动。回到 IndieCraft 首页，继续阅读独立创造者与一人商业指南。',
      jsonLd: null,
    },
    html: page,
  };
}

export function staticRoutes() {
  const routes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/articles/', priority: '0.9', changefreq: 'daily' },
    { path: '/tools/', priority: '0.8', changefreq: 'monthly' },
    { path: '/books/', priority: '0.7', changefreq: 'monthly' },
    { path: '/about/', priority: '0.4', changefreq: 'yearly' },
  ];
  for (const c of content.categories) routes.push({ path: c.url, priority: '0.8', changefreq: 'weekly' });
  for (const a of content.articles) routes.push({ path: a.url, priority: '0.7', changefreq: 'monthly', lastmod: a.updated });
  for (const t of content.tools) routes.push({ path: t.url, priority: '0.7', changefreq: 'monthly' });
  return routes;
}

export { favoriteCards, favoritesEmpty, articleBySlug, categoryBySlug, toolBySlug, bookIds };
export { content };
