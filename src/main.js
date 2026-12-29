import './styles/main.css';
import content from './generated/content.js';
import { setBase, setSiteUrl, link, getBase, escapeHtml as esc } from './site.js';
import { renderPage, matchRoute, favoriteCards } from './templates.js';
import { applyHead } from './seo.js';
import { mountTool } from './tools-ui.js';
import { icon } from './icons.js';

setBase(import.meta.env.BASE_URL || '/');
setSiteUrl(window.location.origin);

const articleMap = new Map(content.articles.map((a) => [a.slug, a]));
const toolMap = new Map(content.tools.map((t) => [t.slug, t]));
const categoryMap = new Map(content.categories.map((c) => [c.slug, c]));

const KEYS = {
  favorites: 'indiecraft:favorites',
  reading: 'indiecraft:reading',
  theme: 'indiecraft:theme',
};

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable; the UI still works for this page view */
  }
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

let toastTimer = null;
function showToast(message) {
  let el = document.getElementById('app-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'app-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2400);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise((_, reject) => window.setTimeout(() => reject(new Error('clipboard timeout')), 700)),
      ]);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Favorites                                                           */
/* ------------------------------------------------------------------ */

let favorites = loadJSON(KEYS.favorites, []);
if (!Array.isArray(favorites)) favorites = [];
favorites = [...new Set(favorites.filter((s) => typeof s === 'string' && articleMap.has(s)))];

function isFavorite(slug) {
  return favorites.includes(slug);
}

function syncFavoritesUI() {
  document.querySelectorAll('[data-action="toggle-favorite"]').forEach((btn) => {
    const slug = btn.dataset.slug;
    const pressed = isFavorite(slug);
    const title = btn.dataset.favTitle || '';
    btn.setAttribute('aria-pressed', String(pressed));
    btn.classList.toggle('is-active', pressed);
    btn.title = pressed ? '取消收藏' : '收藏文章';
    btn.setAttribute('aria-label', `${pressed ? '取消收藏' : '收藏文章'}：${title}`);
    const label = btn.querySelector('.fav-btn-label');
    if (label) label.textContent = pressed ? '已收藏' : '收藏文章';
  });
  document.querySelectorAll('[data-fav-count]').forEach((badge) => {
    badge.textContent = String(favorites.length);
    badge.hidden = favorites.length === 0;
  });
}

function toggleFavorite(slug) {
  if (!articleMap.has(slug)) return;
  const existed = isFavorite(slug);
  if (existed) favorites = favorites.filter((s) => s !== slug);
  else favorites = [slug, ...favorites];
  saveJSON(KEYS.favorites, favorites);
  syncFavoritesUI();
  if (currentRoute && currentRoute.name === 'favorites') renderFavorites();
  showToast(existed ? '已取消收藏' : '已加入收藏，可在「我的收藏」查看');
}

function renderFavorites() {
  const root = document.querySelector('[data-favorites-root]');
  if (!root) return;
  root.innerHTML = favoriteCards(favorites);
  syncFavoritesUI();
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

function updateThemeUI() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#1B201C' : '#F8F8F5');
  document.querySelectorAll('[data-action="toggle-theme"]').forEach((btn) => {
    btn.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
    btn.title = dark ? '切换到浅色主题' : '切换到深色主题';
  });
}

function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem(KEYS.theme, next);
  } catch {
    /* ignore */
  }
  updateThemeUI();
}

/* ------------------------------------------------------------------ */
/* Mobile navigation                                                   */
/* ------------------------------------------------------------------ */

function closeMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.querySelector('[data-action="toggle-menu"]');
  if (!nav) return;
  nav.hidden = true;
  document.body.classList.remove('nav-open');
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', '打开导航菜单');
    btn.innerHTML = icon('menu', { size: 21 });
  }
}

function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.querySelector('[data-action="toggle-menu"]');
  if (!nav) return;
  const open = nav.hidden;
  nav.hidden = !open;
  document.body.classList.toggle('nav-open', open);
  if (btn) {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    btn.innerHTML = open ? icon('close', { size: 21 }) : icon('menu', { size: 21 });
  }
}

/* ------------------------------------------------------------------ */
/* Reading progress + TOC                                              */
/* ------------------------------------------------------------------ */

let reading = loadJSON(KEYS.reading, {});
if (!reading || typeof reading !== 'object' || Array.isArray(reading)) reading = {};

let scrollScheduled = false;
let lastSavedPercent = -1;
let lastTocId = '';

function updateReadingUI() {
  if (!currentRoute || currentRoute.name !== 'article') return;
  const slug = currentRoute.article.slug;
  const body = document.querySelector('[data-article-body]');
  const bar = document.querySelector('[data-reading-bar]');
  if (!body) return;

  const rect = body.getBoundingClientRect();
  const bodyTop = rect.top + window.scrollY;
  const start = bodyTop - window.innerHeight * 0.45;
  const end = bodyTop + body.offsetHeight - window.innerHeight * 0.55;
  let p = end > start ? (window.scrollY - start) / (end - start) : 1;
  p = clamp(p, 0, 1);
  if (window.scrollY < 40) p = 0.015;
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) p = 1;
  if (bar) bar.style.transform = `scaleX(${p})`;

  const percent = Math.round(p * 100);
  if (percent !== lastSavedPercent || !reading[slug]) {
    lastSavedPercent = percent === 0 ? 1 : percent;
    reading[slug] = { percent: Math.max(0, Math.min(100, percent)), at: Date.now() };
    saveJSON(KEYS.reading, reading);
  }

  // TOC active link
  const headings = Array.from(body.querySelectorAll('h2[id], h3[id]'));
  const links = Array.from(document.querySelectorAll('[data-toc-link]'));
  if (!headings.length || !links.length) return;
  let activeId = headings[0].id;
  for (const h of headings) {
    if (h.getBoundingClientRect().top <= 150) activeId = h.id;
    else break;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) activeId = headings[headings.length - 1].id;
  if (activeId !== lastTocId) {
    lastTocId = activeId;
    links.forEach((a) => {
      const on = a.dataset.tocLink === activeId;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
}

function onScroll() {
  if (scrollScheduled) return;
  scrollScheduled = true;
  window.requestAnimationFrame(() => {
    scrollScheduled = false;
    updateReadingUI();
  });
}

function renderResumeSlot() {
  const slot = document.querySelector('[data-resume-slot]');
  if (!slot) return;
  const entries = Object.entries(reading)
    .filter(([slug, info]) => articleMap.has(slug) && info && typeof info === 'object')
    .sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  if (!entries.length) {
    slot.hidden = true;
    slot.innerHTML = '';
    return;
  }
  const [slug, info] = entries[0];
  const article = articleMap.get(slug);
  const pct = clamp(Math.round(Number(info.percent) || 0), 0, 100);
  slot.innerHTML = `<a class="resume-link" href="${link(article.url)}">
    <span class="resume-icon">${icon('book', { size: 20 })}</span>
    <span class="resume-copy"><span class="eyebrow">继续阅读 · 上次读到 ${pct}%</span><strong>${esc(article.title)}</strong></span>
    <span class="resume-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    <span class="resume-go">${pct >= 98 ? '再读一遍' : '继续阅读'}${icon('arrowRight', { size: 16 })}</span>
  </a>`;
  slot.hidden = false;
}

/* ------------------------------------------------------------------ */
/* Articles listing: search + filters                                  */
/* ------------------------------------------------------------------ */

function initArticles() {
  const main = document.getElementById('main-content');
  const panel = main && main.querySelector('[data-filter-panel]');
  if (!panel) return;
  const input = panel.querySelector('#article-search');
  const clearSearch = panel.querySelector('[data-action="clear-search"]');
  const countEl = panel.querySelector('[data-result-count]');
  const cards = Array.from(main.querySelectorAll('[data-article-list] [data-category]'));
  const empty = main.querySelector('[data-empty-state]');
  const catButtons = Array.from(panel.querySelectorAll('[data-filter-cat]'));
  const levelButtons = Array.from(panel.querySelectorAll('[data-filter-level]'));
  const total = cards.length;

  const state = { q: '', cat: 'all', level: 'all' };
  const params = new URLSearchParams(window.location.search);
  const q0 = params.get('q');
  const c0 = params.get('category');
  const l0 = params.get('level');
  if (q0) state.q = q0;
  if (c0 && categoryMap.has(c0)) state.cat = c0;
  if (l0 && ['入门', '实操', '进阶'].includes(l0)) state.level = l0;
  input.value = state.q;

  function syncButtons() {
    catButtons.forEach((b) => {
      const on = b.dataset.filterCat === state.cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    levelButtons.forEach((b) => {
      const on = b.dataset.filterLevel === state.level;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    clearSearch.hidden = state.q.length === 0;
  }

  function applyFilters({ updateUrl = true } = {}) {
    const q = state.q.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach((card) => {
      const matchCat = state.cat === 'all' || card.dataset.category === state.cat;
      const matchLevel = state.level === 'all' || card.dataset.level === state.level;
      const hay = card.dataset.search || '';
      const matchQuery = terms.every((t) => hay.includes(t));
      const show = matchCat && matchLevel && matchQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    const filtered = Boolean(terms.length) || state.cat !== 'all' || state.level !== 'all';
    countEl.textContent = filtered ? `找到 ${visible} 篇（共 ${total} 篇）` : `共 ${total} 篇`;
    empty.hidden = visible !== 0;
    syncButtons();
    if (updateUrl) {
      const next = new URLSearchParams();
      if (state.q.trim()) next.set('q', state.q.trim());
      if (state.cat !== 'all') next.set('category', state.cat);
      if (state.level !== 'all') next.set('level', state.level);
      const qs = next.toString();
      const url = link('/articles/') + (qs ? `?${qs}` : '');
      try {
        window.history.replaceState(window.history.state, '', url);
      } catch {
        /* ignore */
      }
    }
  }

  input.addEventListener('input', () => {
    state.q = input.value;
    applyFilters();
  });

  panel.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-filter-cat]');
    if (catBtn) {
      state.cat = catBtn.dataset.filterCat;
      applyFilters();
      return;
    }
    const levelBtn = e.target.closest('[data-filter-level]');
    if (levelBtn) {
      state.level = levelBtn.dataset.filterLevel;
      applyFilters();
      return;
    }
    if (e.target.closest('[data-action="clear-search"]')) {
      state.q = '';
      input.value = '';
      applyFilters();
      input.focus();
    }
  });

  main.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="clear-filters"]')) {
      state.q = '';
      state.cat = 'all';
      state.level = 'all';
      input.value = '';
      applyFilters();
      input.focus();
    }
  });

  applyFilters({ updateUrl: false });
}

/* ------------------------------------------------------------------ */
/* Books filter                                                        */
/* ------------------------------------------------------------------ */

function initBooks() {
  const main = document.getElementById('main-content');
  const panel = main && main.querySelector('[data-book-filter-panel]');
  if (!panel) return;
  const cards = Array.from(main.querySelectorAll('[data-book-card]'));
  const countEl = panel.querySelector('[data-book-count]');
  const buttons = Array.from(panel.querySelectorAll('[data-book-filter]'));
  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-book-filter]');
    if (!btn) return;
    const group = btn.dataset.bookFilter;
    let visible = 0;
    cards.forEach((card) => {
      const show = group === 'all' || card.dataset.group === group;
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (countEl) countEl.textContent = `显示 ${visible} 本`;
  });
}

/* ------------------------------------------------------------------ */
/* Search dialog                                                       */
/* ------------------------------------------------------------------ */

const searchIndex = [
  ...content.articles.map((a) => ({
    type: '文章',
    order: 1,
    title: a.title,
    text: a.description,
    meta: `${a.categoryName} · ${a.readingTime} 分钟`,
    url: a.url,
    hay: [a.title, a.description, a.categoryName, a.level, ...a.tags].join(' ').toLowerCase(),
    titleHay: a.title.toLowerCase(),
    tagHay: a.tags.join(' ').toLowerCase(),
  })),
  ...content.tools.map((t) => ({
    type: '工具',
    order: 2,
    title: t.name,
    text: t.tagline,
    meta: `${t.en} · ${t.group}`,
    url: t.url,
    hay: [t.name, t.en, t.tagline, t.description, t.group, t.output].join(' ').toLowerCase(),
    titleHay: `${t.name} ${t.en}`.toLowerCase(),
    tagHay: t.group.toLowerCase(),
  })),
  ...content.books.map((b) => ({
    type: '书单',
    order: 3,
    title: `${b.title}（${b.original}）`,
    text: b.tagline,
    meta: `${b.author} · ${b.year}`,
    url: `/books/#${b.id}`,
    hay: [b.title, b.original, b.author, b.tagline, b.description, b.group, ...b.tags].join(' ').toLowerCase(),
    titleHay: `${b.title} ${b.original}`.toLowerCase(),
    tagHay: `${b.group} ${b.tags.join(' ')}`.toLowerCase(),
  })),
  ...content.categories.map((c) => ({
    type: '栏目',
    order: 4,
    title: c.name,
    text: c.tagline,
    meta: `${c.en} · ${c.count} 篇文章`,
    url: c.url,
    hay: [c.name, c.en, c.tagline, c.description, ...c.topics].join(' ').toLowerCase(),
    titleHay: `${c.name} ${c.en}`.toLowerCase(),
    tagHay: c.topics.join(' ').toLowerCase(),
  })),
];

const dialog = document.getElementById('search-dialog');
const dialogInput = document.getElementById('search-dialog-input');
const dialogResults = document.getElementById('search-dialog-results');
const dialogClear = document.getElementById('search-dialog-clear');
let searchActiveIndex = -1;

function searchHintHTML() {
  return `<div class="search-hint">
    <p>输入关键词，搜索全站文章、实用工具、书单与栏目。</p>
    <div class="search-suggest">
      ${['定价', 'MVP', '验证', '现金流', 'Newsletter'].map((s) => `<button type="button" data-search-suggest="${s}">${s}</button>`).join('')}
    </div>
  </div>`;
}

function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) {
    searchActiveIndex = -1;
    dialogResults.innerHTML = searchHintHTML();
    if (dialogClear) dialogClear.hidden = true;
    return;
  }
  if (dialogClear) dialogClear.hidden = false;
  const terms = q.split(/\s+/).filter(Boolean);
  const matches = searchIndex
    .filter((item) => terms.every((t) => item.hay.includes(t)))
    .map((item) => {
      let score = 0;
      for (const t of terms) {
        if (item.titleHay.includes(t)) score += 12;
        if (item.tagHay.includes(t)) score += 4;
        if (item.hay.includes(t)) score += 2;
      }
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || a.item.order - b.item.order || a.item.title.localeCompare(b.item.title, 'zh-CN'))
    .slice(0, 14)
    .map((x) => x.item);
  if (!matches.length) {
    searchActiveIndex = -1;
    dialogResults.innerHTML = `<div class="search-empty"><span class="empty-icon">${icon('search', { size: 24 })}</span><h3>没有找到与「${esc(query.trim())}」相关的内容</h3><p>换一个更短的关键词试试，比如「定价」「验证」「案例」。</p></div>`;
    return;
  }
  searchActiveIndex = 0;
  dialogResults.innerHTML = `<div class="search-count">找到 ${matches.length} 条相关结果</div>
    <ul class="search-results" role="listbox" aria-label="搜索结果">
      ${matches
        .map(
          (item, i) => `<li role="presentation"><a class="search-result${i === 0 ? ' is-active' : ''}" role="option" aria-selected="${i === 0}" data-search-result href="${link(item.url)}">
            <span class="search-type">${item.type}</span>
            <span class="search-result-copy"><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p><small>${esc(item.meta)}</small></span>
            <span class="search-go">${icon('arrowUpRight', { size: 16 })}</span>
          </a></li>`,
        )
        .join('')}
    </ul>`;
}

function setSearchActive(index) {
  const links = Array.from(dialogResults.querySelectorAll('[data-search-result]'));
  if (!links.length) {
    searchActiveIndex = -1;
    return;
  }
  const next = (index + links.length) % links.length;
  searchActiveIndex = next;
  links.forEach((a, i) => {
    const on = i === next;
    a.classList.toggle('is-active', on);
    a.setAttribute('aria-selected', String(on));
    if (on) a.scrollIntoView({ block: 'nearest' });
  });
}

function openSearch() {
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  document.body.classList.add('search-open');
  const current = dialogInput.value;
  dialogResults.innerHTML = searchHintHTML();
  runSearch(current);
  window.setTimeout(() => {
    dialogInput.focus();
    dialogInput.select();
  }, 20);
}

function closeSearch() {
  if (!dialog) return;
  if (dialog.open && typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
  document.body.classList.remove('search-open');
  if (dialogInput) dialogInput.value = '';
  searchActiveIndex = -1;
}

if (dialog && dialogInput && dialogResults) {
  dialogInput.addEventListener('input', () => runSearch(dialogInput.value));
  dialogInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSearchActive(searchActiveIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSearchActive(searchActiveIndex - 1);
    } else if (e.key === 'Enter') {
      const links = Array.from(dialogResults.querySelectorAll('[data-search-result]'));
      const target = links[searchActiveIndex] || links[0];
      if (target) {
        e.preventDefault();
        target.click();
      }
    }
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      closeSearch();
      return;
    }
    const suggest = e.target.closest('[data-search-suggest]');
    if (suggest) {
      dialogInput.value = suggest.dataset.searchSuggest;
      runSearch(dialogInput.value);
      dialogInput.focus();
    }
  });
  dialogClear?.addEventListener('click', () => {
    dialogInput.value = '';
    runSearch('');
    dialogInput.focus();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('search-open');
  });
}

/* ------------------------------------------------------------------ */
/* Router + page mounting                                              */
/* ------------------------------------------------------------------ */

let currentRoute = null;

function toRoutePath(pathname) {
  const base = getBase();
  const p = pathname || '/';
  if (base === '/') return p;
  if (p === base.slice(0, -1)) return '/';
  if (p.startsWith(base)) return p.slice(base.length - 1);
  return `/${p.replace(/^\/+/, '')}`;
}

function scrollToHash(hash) {
  if (!hash) return;
  let id = hash.replace(/^#/, '');
  try {
    id = decodeURIComponent(id);
  } catch {
    /* keep raw */
  }
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start' });
}

function updateCopyLinkButton(btn) {
  const label = btn.querySelector('span');
  if (!label) return;
  if (!btn.dataset.originalLabel) btn.dataset.originalLabel = label.textContent;
  label.textContent = '已复制链接';
  btn.classList.add('is-copied');
  window.setTimeout(() => {
    label.textContent = btn.dataset.originalLabel;
    btn.classList.remove('is-copied');
  }, 1800);
}

function mountPage(route) {
  lastTocId = '';
  if (route.name === 'article') {
    lastSavedPercent = -1;
    updateReadingUI();
  }
  syncFavoritesUI();
  updateThemeUI();
  if (route.name === 'home') renderResumeSlot();
  if (route.name === 'articles') initArticles();
  if (route.name === 'books') initBooks();
  if (route.name === 'favorites') renderFavorites();
  if (route.name === 'tool') {
    const root = document.querySelector(`[data-tool-root="${route.tool.slug}"]`);
    if (root) mountTool(route.tool.slug, root);
  }
}

function renderLocation({ pop = false } = {}) {
  const routePath = toRoutePath(window.location.pathname);
  const { route, meta, html } = renderPage(routePath);
  currentRoute = route;
  const app = document.getElementById('app');
  if (app) app.innerHTML = html;
  applyHead(meta);
  closeMobileNav();
  closeSearch();
  mountPage(route);
  if (window.location.hash) {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => scrollToHash(window.location.hash));
  } else {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }
  document.documentElement.dataset.route = route.name;
  if (!pop) {
    // Move focus to main for screen-reader users after client-side navigation.
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Global events                                                       */
/* ------------------------------------------------------------------ */

document.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'toggle-theme') {
      toggleTheme();
    } else if (action === 'toggle-menu') {
      toggleMobileNav();
      return;
    } else if (action === 'open-search') {
      e.preventDefault();
      openSearch();
    } else if (action === 'close-search') {
      e.preventDefault();
      closeSearch();
    } else if (action === 'toggle-favorite') {
      e.preventDefault();
      toggleFavorite(actionEl.dataset.slug);
      return;
    } else if (action === 'copy-link') {
      e.preventDefault();
      copyText(window.location.href).then((ok) => {
        if (ok) {
          updateCopyLinkButton(actionEl);
          showToast('文章链接已复制');
        } else {
          showToast('复制失败，请手动复制地址栏链接');
        }
      });
      return;
    } else if (action === 'toggle-toc') {
      e.preventDefault();
      const card = actionEl.closest('[data-toc]');
      if (card) {
        const open = card.classList.toggle('is-open');
        actionEl.setAttribute('aria-expanded', String(open));
      }
      return;
    }
  }

  // Close the desktop "栏目" dropdown when clicking outside it.
  document.querySelectorAll('details.nav-drop[open]').forEach((d) => {
    if (!d.contains(e.target)) d.removeAttribute('open');
  });
  // Close the mobile drawer when clicking outside the header.
  if (!e.target.closest('.site-header')) {
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav && !mobileNav.hidden) closeMobileNav();
  }
  // Any link inside the mobile drawer closes it.
  if (e.target.closest('#mobile-nav a')) closeMobileNav();
});

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a) return;
  if (a.target && a.target !== '_self') return;
  if (a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) return;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (/\.(xml|png|jpe?g|webp|gif|svg|pdf|txt|webmanifest|ico|json)$/i.test(url.pathname)) return;
  const base = getBase();
  if (!url.pathname.startsWith(base)) return;
  e.preventDefault();

  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    if (url.hash) {
      window.history.pushState(window.history.state, '', url.pathname + url.search + url.hash);
      scrollToHash(url.hash);
    }
    if (dialog && dialog.open) closeSearch();
    return;
  }
  window.history.pushState(window.history.state, '', url.pathname + url.search + url.hash);
  if (dialog && dialog.open) closeSearch();
  renderLocation();
});

window.addEventListener('popstate', () => {
  renderLocation({ pop: true });
});

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });

document.addEventListener('keydown', (e) => {
  const target = e.target;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  if (dialog && dialog.open) return;
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault();
    openSearch();
  } else if (e.key === 'Escape') {
    document.querySelectorAll('details.nav-drop[open]').forEach((d) => d.removeAttribute('open'));
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav && !mobileNav.hidden) closeMobileNav();
  }
});

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

updateThemeUI();
// The initial HTML is already prerendered; just mount the current route.
const bootRoute = matchRoute(toRoutePath(window.location.pathname));
// The static HTML may come from a host's SPA fallback (e.g. index.html or
// 404.html for a different URL), so re-render whenever it does not match.
const bootPage = document.getElementById('main-content')?.dataset.page || '';
const bootMatches = bootPage === bootRoute.name || (bootRoute.name === 'tool' && bootPage === 'tools');
if (!bootMatches) {
  renderLocation({ pop: true });
} else {
  currentRoute = bootRoute;
  mountPage(bootRoute);
}
document.documentElement.dataset.route = bootRoute.name;
if (window.location.hash) {
  window.requestAnimationFrame(() => scrollToHash(window.location.hash));
}
