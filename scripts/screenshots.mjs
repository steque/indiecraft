#!/usr/bin/env node
/**
 * Capture real browser screenshots of the built site into /screenshots.
 *
 * Engine: local Playwright if available (`npm i -D playwright`), otherwise the
 * agent-browser CLI (Chromium). Preview is started automatically when the
 * default URL is not reachable.
 *
 *   npm run screenshots
 *   SITE_PREVIEW_URL=http://127.0.0.1:4180/indiecraft/ npm run screenshots
 *   PLAYWRIGHT_MODULE=playwright npm run screenshots
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'screenshots');
const BASE_URL = (process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4180/indiecraft/').replace(/\/?$/, '/');
const VITE_BIN = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');

const TOOL = {
  idea: 'indiecraft:tool:idea-evaluator',
  weekly: 'indiecraft:tool:weekly-workbench',
};

const ideaState = {
  idea: '给自由设计师的报价与合同工具',
  audience: '接海外客户的自由设计师',
  problem: '每次报价都要翻旧邮件、拼合同条款，常常漏掉范围变更。',
  solution: '选模板、填三个字段，三分钟生成可直接发送的报价单与合同。',
  pain: '4',
  pay: '4',
  reach: '3',
  unfair: '4',
  evidence: '3',
  cost: '4',
};

const weeklyState = {
  oneThing: '发布定价页并拿到 3 个预订',
  totalHours: 25,
  tasks: [
    { text: '写完并发布定价页', hours: 8 },
    { text: '发一封更新日志', hours: 4 },
    { text: '约 5 次用户访谈', hours: 5 },
  ],
  commHours: 4,
  opsHours: 2,
  reflect: { main: true, feedback: true, review: false },
};

const SHOTS = [
  {
    file: 'homepage.png',
    path: '',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    label: '首页首屏（桌面端，浅色）',
  },
  {
    file: 'mobile.png',
    path: '',
    viewport: { width: 390, height: 844 },
    theme: 'light',
    label: '首页首屏（移动端）',
  },
  {
    file: 'mobile-menu.png',
    path: '',
    viewport: { width: 390, height: 844 },
    theme: 'light',
    click: '[data-action="toggle-menu"]',
    label: '移动端导航抽屉',
  },
  {
    file: 'article.png',
    path: 'business-ideas/validate-before-you-build/',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    label: '文章页（桌面端）',
  },
  {
    file: 'tools.png',
    path: 'tools/',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    label: '实用工具索引页',
  },
  {
    file: 'tool-idea-evaluator.png',
    path: 'tools/idea-evaluator/',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    storage: { [TOOL.idea]: ideaState },
    scrollTo: '.tool-layout',
    scrollOffset: 88,
    label: '商业想法评估器（填入示例）',
  },
  {
    file: 'tool-weekly-workbench.png',
    path: 'tools/weekly-workbench/',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    storage: { [TOOL.weekly]: weeklyState },
    scrollTo: '.tool-layout',
    scrollOffset: 88,
    label: '创造者每周工作台（填入示例）',
  },
  {
    file: 'category-tools.png',
    path: 'tools-resources/#tool-directory',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    label: '栏目页：工具与资源 · 工具目录',
  },
  {
    file: 'dark-home.png',
    path: '',
    viewport: { width: 1440, height: 900 },
    theme: 'dark',
    label: '首页首屏（深色主题）',
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function isReachable(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(1800) });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensurePreview() {
  if (await isReachable(BASE_URL)) return null;
  if (!fs.existsSync(VITE_BIN)) {
    throw new Error(`未找到 Vite（${VITE_BIN}），请先运行 npm install。`);
  }
  let port = '4180';
  try {
    const parsed = new URL(BASE_URL);
    if (parsed.port) port = parsed.port;
  } catch {
    /* keep default */
  }
  console.log(`[screenshots] 预览服务未运行，启动 vite preview（端口 ${port}）…`);
  const child = spawn(process.execPath, [VITE_BIN, 'preview', '--port', port, '--strictPort', '--host', '127.0.0.1'], {
    cwd: ROOT,
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i += 1) {
    await sleep(500);
    if (await isReachable(BASE_URL)) return child;
    if (child.exitCode !== null) break;
  }
  child.kill();
  throw new Error(`无法启动预览服务：${BASE_URL}。请先运行 npm run build，或手动执行 npm run preview。`);
}

function storageSeedScript(shot) {
  const entries = { ...(shot.storage || {}), 'indiecraft:theme': shot.theme || 'light' };
  return `(() => {
    try {
      ['indiecraft:theme', 'indiecraft:favorites', 'indiecraft:reading'].forEach((k) => localStorage.removeItem(k));
      Object.keys(localStorage).filter((k) => k.startsWith('indiecraft:tool:')).forEach((k) => localStorage.removeItem(k));
      const seed = ${JSON.stringify(entries)};
      Object.keys(seed).forEach((k) => localStorage.setItem(k, typeof seed[k] === 'string' ? seed[k] : JSON.stringify(seed[k])));
    } catch (e) {}
    return 'seeded';
  })()`;
}

const scrollScript = (shot) =>
  `(() => {
    const el = document.querySelector(${JSON.stringify(shot.scrollTo)});
    if (!el) return 'missing';
    const y = el.getBoundingClientRect().top + window.scrollY - ${Number(shot.scrollOffset) || 0};
    window.scrollTo(0, Math.max(0, Math.round(y)));
    return Math.round(window.scrollY);
  })()`;

/* ------------------------------------------------------------------ */
/* Engine 1: Playwright                                                */
/* ------------------------------------------------------------------ */

async function loadPlaywright() {
  if (process.env.SCREENSHOTS_ENGINE === 'agent') return null;
  const specs = [];
  const custom = process.env.PLAYWRIGHT_MODULE;
  if (custom) {
    let p = path.resolve(custom);
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
      const hit = ['index.mjs', 'index.js'].map((f) => path.join(p, f)).find((f) => fs.existsSync(f));
      if (hit) p = hit;
    }
    specs.push(fs.existsSync(p) ? pathToFileURL(p).href : custom);
  }
  specs.push('playwright', 'playwright-core');
  for (const spec of specs) {
    try {
      const mod = await import(spec);
      const chromium = mod.chromium || (mod.default && mod.default.chromium);
      if (chromium) return { chromium, spec };
    } catch {
      /* try next */
    }
  }
  return null;
}

function findCachedChromium() {
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : null,
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter((p) => p && fs.existsSync(p));
  const rels =
    process.platform === 'win32'
      ? [
          ['chromium_headless_shell-', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'],
          ['chromium-', 'chrome-win64', 'chrome.exe'],
          ['chromium-', 'chrome-win', 'chrome.exe'],
        ]
      : process.platform === 'darwin'
        ? [
            ['chromium_headless_shell-', 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'],
            ['chromium_headless_shell-', 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'],
            ['chromium-', 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'],
          ]
        : [
            ['chromium_headless_shell-', 'chrome-headless-shell-linux64', 'chrome-headless-shell'],
            ['chromium-', 'chrome-linux64', 'chrome'],
            ['chromium-', 'chrome-linux', 'chrome'],
          ];
  for (const root of roots) {
    let dirs = [];
    try {
      dirs = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      continue;
    }
    for (const [prefix, ...segments] of rels) {
      const matches = dirs.filter((d) => d.startsWith(prefix)).sort().reverse();
      for (const dir of matches) {
        const exe = path.join(root, dir, ...segments);
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  return null;
}

async function launchChromium(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    // The matching browser build may be absent while another Chromium build
    // from Playwright's cache is present; reuse it as a fallback.
    const exe = findCachedChromium();
    if (!exe) throw err;
    return chromium.launch({ headless: true, executablePath: exe });
  }
}

async function runWithPlaywright(pw) {
  const browser = await launchChromium(pw.chromium);
  try {
    for (const shot of SHOTS) {
      const context = await browser.newContext({
        viewport: shot.viewport,
        colorScheme: shot.theme === 'dark' ? 'dark' : 'light',
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const url = new URL(shot.path, BASE_URL).href;
      await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      await page.evaluate(storageSeedScript(shot));
      await page.reload({ waitUntil: 'load', timeout: 45000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      if (shot.scrollTo) await page.evaluate(scrollScript(shot));
      if (shot.click) {
        await page.click(shot.click);
        await page.waitForTimeout(350);
      }
      await page.evaluate(() => (document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true)).catch(() => {});
      await page.waitForTimeout(450);
      const out = path.join(OUT_DIR, shot.file);
      await page.screenshot({ path: out, fullPage: false });
      console.log(`  ✓ ${shot.file} — ${shot.label}`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

/* ------------------------------------------------------------------ */
/* Engine 2: agent-browser CLI (fallback)                              */
/* ------------------------------------------------------------------ */

function resolveAgentBrowser() {
  const custom = process.env.AGENT_BROWSER_BIN;
  if (custom && (fs.existsSync(custom) || !path.isAbsolute(custom))) return custom;
  const exe = 'agent-browser-win32-x64.exe';
  const candidates = [];
  if (process.platform === 'win32') {
    candidates.push(path.join(path.dirname(process.execPath), 'node_modules', 'agent-browser', 'bin', exe));
    if (process.env.APPDATA) candidates.push(path.join(process.env.APPDATA, 'npm', 'node_modules', 'agent-browser', 'bin', exe));
    candidates.push('C:/Program Files/nodejs/node_modules/agent-browser/bin/' + exe);
    for (const dir of (process.env.PATH || '').split(path.delimiter)) {
      if (dir) candidates.push(path.join(dir, 'node_modules', 'agent-browser', 'bin', exe));
    }
  } else {
    candidates.push('/usr/local/bin/agent-browser', '/usr/bin/agent-browser', '/opt/homebrew/bin/agent-browser');
  }
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

async function runWithAgentBrowser() {
  const bin = resolveAgentBrowser();
  if (!bin) {
    throw new Error(
      '未找到 Playwright 或 agent-browser。请运行 npm i -D playwright && npx playwright install chromium，或安装 agent-browser 并设置 AGENT_BROWSER_BIN。',
    );
  }
  const session = `indiecraft-shots-${process.pid}`;
  const run = (args, timeout = 90000) => {
    const res = spawnSync(bin, ['--session', session, ...args], { encoding: 'utf8', timeout });
    if (res.error) throw res.error;
    if (res.status !== 0) {
      throw new Error(`agent-browser ${args.join(' ')} 失败：${(res.stderr || res.stdout || '').trim().slice(0, 300)}`);
    }
    return res.stdout || '';
  };
  try {
    run(['close'], 20000);
    for (const shot of SHOTS) {
      run(['set', 'viewport', String(shot.viewport.width), String(shot.viewport.height)]);
      const url = new URL(shot.path, BASE_URL).href;
      run(['open', url]);
      await sleep(600);
      run(['eval', storageSeedScript(shot)]);
      run(['reload']);
      await sleep(900);
      if (shot.scrollTo) {
        run(['eval', scrollScript(shot)]);
        await sleep(300);
      }
      if (shot.click) {
        run(['click', shot.click]);
        await sleep(400);
      }
      run(['eval', "(() => { if (document.fonts && document.fonts.ready) return document.fonts.ready.then(() => 'ok'); return 'ok'; })()"]);
      await sleep(300);
      run(['screenshot', path.join(OUT_DIR, shot.file)]);
      console.log(`  ✓ ${shot.file} — ${shot.label}`);
    }
  } finally {
    spawnSync(bin, ['--session', session, 'close'], { encoding: 'utf8', timeout: 20000 });
  }
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  if (!fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    throw new Error('未找到 dist/index.html，请先运行 npm run build。');
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`[screenshots] URL: ${BASE_URL}`);
  const preview = await ensurePreview();
  try {
    const pw = await loadPlaywright();
    if (pw) {
      console.log('[screenshots] 引擎：Playwright Chromium');
      await runWithPlaywright(pw);
    } else {
      console.log('[screenshots] 引擎：agent-browser CLI（Chromium）');
      await runWithAgentBrowser();
    }
    console.log(`[screenshots] 完成：${SHOTS.length} 张截图已写入 screenshots/`);
  } finally {
    if (preview) preview.kill();
  }
}

main().catch((err) => {
  console.error(`[screenshots] 失败：${err.message}`);
  process.exitCode = 1;
});
