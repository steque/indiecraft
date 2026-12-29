# IndieCraft — 独立创造者与一人商业指南

一个写给独立创造者、自由职业者与一人公司经营者的中文指南站点：**9 个栏目、51 篇原创长文、12 本书单、7 个打开即用的交互工具**。不追逐风口，也不贩卖焦虑，只讨论如何从真实问题出发，用专业技能与真实价值，慢慢做出自己的产品、内容与一人公司。

站点使用 **Vite + 原生 JavaScript** 构建，没有前端框架与运行时后端；所有页面在构建时静态预渲染为独立 HTML，部署到 GitHub Pages 子路径（默认 `/indiecraft/`）后可直接刷新任意深层链接。

![IndieCraft 首页](screenshots/homepage.png)

## 目录

- [内容与功能](#内容与功能)
- [页面截图](#页面截图)
- [七个交互工具](#七个交互工具)
- [快速开始](#快速开始)
- [页面路由](#页面路由)
- [环境变量与部署](#环境变量与部署)
- [项目结构](#项目结构)
- [内容维护](#内容维护)
- [工具计算口径与边界](#工具计算口径与边界)
- [隐私与本地存储](#隐私与本地存储)
- [SEO 与静态预渲染](#seo-与静态预渲染)
- [质量验证](#质量验证)
- [设计说明](#设计说明)
- [免责声明与已知限制](#免责声明与已知限制)

## 内容与功能

| 模块 | 内容 |
| --- | --- |
| 栏目 | 9 个：创造者思维、发现商业机会、独立开发、数字产品、内容创业、一人公司、营销与增长、真实案例、工具与资源 |
| 文章 | 51 篇原创中文长文，每篇包含封面图、阅读时长、标签、目录、相关阅读、上一篇 / 下一篇 |
| 书单 | 12 本经过挑选的书，按主题分组，附推荐理由与可带走的三条要点，并链接到站内相关文章 |
| 工具 | 7 个交互工具，全部在浏览器本地计算，输入自动保存 |
| 站内功能 | 全站搜索（`/` 或 `Ctrl/⌘ + K`）、文章检索与栏目/阶段筛选、书单主题筛选、文章收藏、阅读进度与「继续阅读」、文章目录高亮、复制链接、深浅色主题 |
| 响应式 | 桌面、平板与手机布局；移动端提供导航抽屉与可折叠文章目录 |
| SEO | 每个预渲染页面独立的标题、描述、canonical、Open Graph、Twitter Card 与 JSON-LD；`sitemap.xml`、`rss.xml`、`robots.txt`、`404.html`、`site.webmanifest` |

## 页面截图

以下截图均由真实 Chromium 打开构建后的站点生成（见 [`scripts/screenshots.mjs`](scripts/screenshots.mjs)），不是设计稿或合成图。

| 首页（桌面端） | 首页（深色主题） |
| --- | --- |
| ![首页](screenshots/homepage.png) | ![首页深色主题](screenshots/dark-home.png) |

| 文章页 | 工具索引页 |
| --- | --- |
| ![文章页](screenshots/article.png) | ![实用工具](screenshots/tools.png) |

| 商业想法评估器 | 创造者每周工作台 |
| --- | --- |
| ![商业想法评估器](screenshots/tool-idea-evaluator.png) | ![创造者每周工作台](screenshots/tool-weekly-workbench.png) |

| 栏目页：工具目录 | 首页（移动端） | 移动端导航 |
| --- | --- | --- |
| ![工具与资源](screenshots/category-tools.png) | ![移动端首页](screenshots/mobile.png) | ![移动端导航](screenshots/mobile-menu.png) |

`tool-idea-evaluator.png` 与 `tool-weekly-workbench.png` 中使用的是演示数据，仅用于展示填写后的界面与结果面板。

## 七个交互工具

| # | 工具 | 路径 | 它帮你回答的问题 | 输出 |
| --- | --- | --- | --- | --- |
| 01 | 商业想法评估器 | `/tools/idea-evaluator/` | 这个想法值不值得继续？短板在哪里？ | 六维百分制评分、维度拆解、最需要补的两项与下一步行动 |
| 02 | 需求验证计划生成器 | `/tools/validation-planner/` | 怎样在一两周内用真实用户验证最关键假设？ | 分步骤验证日历、访谈提纲、预售/测试文案与判断标准 |
| 03 | MVP 范围规划器 | `/tools/mvp-planner/` | 功能和工时都有限时，第一版到底该做什么？ | 容量计算、核心范围检查、可选功能取舍与一周排期 |
| 04 | 数字产品定价计算器 | `/tools/pricing-calculator/` | 定这个价格，扣除各种成本后真的可行吗？ | 单笔利润、保本销量、目标销量、档位对比与可行性判断 |
| 05 | 一人公司收入模型 | `/tools/income-model/` | 几条收入来源加起来，离目标月净收入还有多远？ | 当前净收入、收入结构、盈亏平衡、缓冲月数与 6 个月预测 |
| 06 | 产品发布清单 | `/tools/launch-checklist/` | 发布前两周到发布后一周，有哪些事容易漏？ | 21 项、4 个阶段的清单，阶段进度、完成率与倒计时 |
| 07 | 创造者每周工作台 | `/tools/weekly-workbench/` | 这一周的时间怎样分给优先任务、沟通、运营和缓冲？ | 时间预算分布、超载/缓冲提醒、五天节奏与周五复盘 |

工具的共同约定：

- 不需要注册，不收集任何输入；所有计算在浏览器内完成，输入保存在 `localStorage`。
- 左侧表单与右侧「即时结果」联动，桌面端结果面板吸顶且可独立滚动；窄屏自动改为上下单列。
- 每个工具都有「重置全部输入」按钮，并提示模型假设、常见误用与隐私说明。

## 快速开始

环境要求：**Node.js 20.19+ 或 22.12+**（Vite 8 的要求；本项目在 Node 22.12 上开发验证），npm 10+。

```bash
npm install
npm run dev        # 生成内容数据并启动 Vite 开发服务器（默认 http://localhost:5173/indiecraft/）
npm run build      # 生成内容 → Vite 构建 → 静态预渲染 73 个路由、404、sitemap、RSS、robots 等
npm run preview    # 在 http://127.0.0.1:4180/indiecraft/ 预览构建产物
npm run check      # 检查内容数量、封面、目录、内链、预渲染 HTML、SEO 文件等
```

其他脚本：

| 命令 | 说明 |
| --- | --- |
| `npm run content` | 重新解析 `src/content` 与 `src/data`，生成 `src/generated/content.js` |
| `npm run assets` | 用 `scripts/lib/` 中的生成器重新生成原创 SVG 插画、封面与 Logo |
| `npm run assets:webp` | 通过无头浏览器把 `public/images/source` 中的源图渲染为 WebP（依赖本机 Chromium / agent-browser） |
| `npm run screenshots` | 构建产物就绪后生成 `screenshots/` 下的真实页面截图（如果预览服务未运行会自动启动） |

> `npm run preview` 使用固定端口 `4180`（`strictPort`），以避免与其他本地项目的默认预览端口冲突。开发模式与预览模式的访问路径都带 `/indiecraft/` 前缀。

### 截图脚本说明

`scripts/screenshots.mjs` 会优先使用本地安装的 Playwright（`playwright` 或 `playwright-core`）；如果项目没有安装，则回退到 `agent-browser` CLI 驱动真实 Chromium。相关环境变量：

- `SITE_PREVIEW_URL`：要截图的站点地址，默认 `http://127.0.0.1:4180/indiecraft/`；不可达时会自动执行 `vite preview`。
- `PLAYWRIGHT_MODULE`：可选的 Playwright 入口模块路径或包名（用于复用已安装但不在本项目 `node_modules` 中的 Playwright）。
- `AGENT_BROWSER_BIN`：可选的 `agent-browser` 可执行文件路径；不设置时会尝试从 Node 安装目录、`PATH` 与常见全局目录中查找。
- `SCREENSHOTS_ENGINE=agent`：强制使用 `agent-browser`。

如果没有安装 Playwright 且找不到 `agent-browser`，脚本会提示先安装其一。

## 页面路由

所有页面均为真实静态文件，带尾斜杠，例如 `dist/business-ideas/validate-before-you-build/index.html`。

| 路由 | 页面 |
| --- | --- |
| `/` | 首页：定位、起步路径、编辑精选、七个工具入口、新近文章、栏目索引、方法与原则 |
| `/articles/` | 全部文章：关键词搜索 + 栏目筛选 + 阶段筛选 + 清空筛选 + 空状态 |
| `/<category>/` | 9 个栏目页；`tools-resources` 额外包含工具目录（`#tool-directory`） |
| `/<category>/<slug>/` | 文章详情页：目录、阅读进度、收藏、复制链接、相关阅读、上下篇 |
| `/tools/` | 实用工具索引：七个工具的使用场景、输出与预计用时 |
| `/tools/<slug>/` | 单个交互工具 |
| `/books/` | 书单：按主题筛选 12 本书 |
| `/favorites/` | 我的收藏（`noindex`，不进入 sitemap） |
| `/about/` | 关于本站：编辑原则、内容体系、案例与工具说明、隐私 |
| `404.html` | 通用 404 页面；任意未匹配路径在客户端也会渲染为 404 并设置 `noindex` |

客户端使用 History API 做无刷新跳转，支持浏览器前进 / 后退、锚点滚动与深层链接刷新。若托管平台把未知路径回退到 `index.html`，启动脚本会对比 `<main data-page>` 与当前路由，自动重新渲染正确的页面（包括 404）。

## 环境变量与部署

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `BASE_PATH` | `/indiecraft/` | 站点部署子路径。`vite.config.js`、内容生成、预渲染与 `check` 必须使用同一个值 |
| `SITE_URL` | `https://indiecraft.example` | 站点源（origin），用于预渲染的 canonical、Open Graph、JSON-LD、sitemap 与 RSS 绝对地址 |

示例：部署在用户主页 `https://<user>.github.io` 的 `/indiecraft/` 子路径：

```bash
BASE_PATH=/indiecraft/ SITE_URL=https://<user>.github.io npm run build
BASE_PATH=/indiecraft/ npm run check
```

想部署在域名根路径时，使用 `BASE_PATH=/` 并相应设置 `SITE_URL`。

> Windows 的 Git Bash（MSYS）会把环境变量中以 `/` 开头的值改写成 Git 安装目录下的 Windows 路径（例如 `BASE_PATH=/` 变成 `C:/Program Files/Git/`）。`scripts/base.mjs` 会根据 `EXEPATH` 自动还原为原本的 POSIX 路径，因此在 Git Bash、PowerShell 与 Linux CI 中都可以直接写 `BASE_PATH=/` 或 `BASE_PATH=/indiecraft/`，无需额外设置 `MSYS_NO_PATHCONV`。

### GitHub Pages

仓库已包含 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：

1. 推送到 `main` 分支（或在 Actions 中手动触发 `workflow_dispatch`）。
2. 工作流执行 `npm ci` → `configure-pages`（自动给出 `base_path`）→ 以 `BASE_PATH=<base_path>/` 与 `SITE_URL=https://<owner>.github.io` 运行 `npm run build` → `npm run check` → 上传 `dist` 并部署到 GitHub Pages。
3. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions** 作为来源。

说明：

- 站内链接与资源都通过 `src/site.js` 的 `link()` / `asset()` 拼接 `BASE_PATH`，所以项目页（`/<repo>/`）和用户主页均可工作。
- 若绑定自定义域名，需要把工作流中的 `SITE_URL`（以及 `BASE_PATH`，如果部署在根路径）改成实际值；`configure-pages` 输出的 `base_path` 在项目页场景下即为 `/<repo>`。
- `dist/.nojekyll` 会随构建生成，避免下划线开头的资源被 Jekyll 忽略；`404.html` 也会随构建生成，供 Pages 作为自定义 404 页面使用。

## 项目结构

```text
indiecraft/
├─ index.html                  # Vite 入口模板（含 <!--app-head--> / <!--app-outlet--> / <!--app-scripts-->）
├─ vite.config.js              # base、构建与预览端口配置
├─ package.json
├─ public/
│  ├─ favicon.svg
│  ├─ illustrations/           # 原创 SVG：栏目插画、场景、51 张文章封面
│  └─ images/                  # 站点照片（WebP）、Logo 与 OG 封面图
├─ src/
│  ├─ main.js                  # 路由、主题、搜索、收藏、阅读进度、筛选、全局事件
│  ├─ templates.js             # 全部页面模板、matchRoute、renderPage、renderNotFound
│  ├─ seo.js                   # 动态 head 标签、JSON-LD 序列化、客户端 head 更新
│  ├─ site.js                  # BASE_PATH / SITE_URL、link()、asset()、canonicalUrl()
│  ├─ icons.js                 # 内联 SVG 图标
│  ├─ tools-ui.js              # 7 个工具的表单、计算、结果渲染与本地存储
│  ├─ styles/main.css          # 设计系统、深浅色主题、响应式与打印样式
│  ├─ content/
│  │  ├─ articles/*.md         # 51 篇文章（Markdown + frontmatter）
│  │  ├─ categories/*.json     # 9 个栏目元数据
│  │  └─ books/                # 预留目录（书单当前统一维护在 src/data/books.json）
│  ├─ data/
│  │  ├─ books.json            # 12 本书单数据
│  │  └─ tools.json            # 7 个工具的元数据、使用步骤、边界说明与关联文章
│  └─ generated/content.js     # 由 scripts/content.mjs 生成，请勿手改
├─ scripts/
│  ├─ base.mjs                 # 读取并规范化 BASE_PATH（含 Git Bash 路径还原）
│  ├─ content.mjs              # 解析 Markdown/JSON，渲染 HTML，生成 content.js
│  ├─ prerender.mjs            # 为 73 个路由注入 HTML 与 SEO，输出 404、sitemap、RSS、robots 等
│  ├─ check.mjs                # 源码 + 构建产物完整性检查
│  ├─ generate-assets.mjs      # 生成全部原创 SVG 资产
│  ├─ render-webp.mjs          # 把照片源图渲染为 WebP
│  ├─ screenshots.mjs          # 真实浏览器截图脚本
│  └─ lib/art-*.mjs            # SVG 生成器（核心工具、栏目插画、信息图、场景、封面）
├─ screenshots/                # README 中展示的真实页面截图
└─ .github/workflows/deploy.yml
```

## 内容维护

### 新增或修改文章

文章位于 `src/content/articles/<slug>.md`，由 frontmatter 与 Markdown 正文组成：

```markdown
---
title: "文章标题"
description: "用于列表摘要与 meta description 的一句话说明，建议 60–120 字。"
category: "business-ideas"          # 必须是已有栏目的 slug
slug: "validate-before-you-build"   # 与文件名一致，并与 URL 对应
tags: ["需求验证", "用户访谈"]
date: "2026-03-01"                  # YYYY-MM-DD
updated: "2026-03-10"
level: "实操"                        # 入门 / 实操 / 进阶
featured: 5                         # 可选；数字越小越靠前，首页取前 8 篇（含 1 篇大卡片）
---

正文使用 Markdown。`##` 与 `###` 标题会自动生成 `id="sec-N"` 与文章目录。
```

修改后运行 `npm run content`（或直接 `npm run build`）。`scripts/content.mjs` 会：

- 用 `marked` 渲染正文，为二、三级标题补充锚点并生成 TOC；
- 计算字数、阅读时长、相关文章（同栏目 + 标签重合度）、上一篇 / 下一篇；
- 为站内根相对链接自动加上 `BASE_PATH`，并校验文章内链是否指向存在的路由或资源；
- 写入 `src/generated/content.js`，供预渲染与客户端共同使用。

新增文章后如需要新的封面，请在 `scripts/lib/art-covers.mjs` 的封面生成映射中补充主题，再运行 `npm run assets`。

### 修改栏目、书单与工具信息

- **栏目**：`src/content/categories/*.json`。`number` 决定排序，`art` 指向 `public/illustrations/<art>.svg`，`topics` 用于栏目页标签与搜索索引。栏目文章列表由文章 frontmatter 的 `category` 自动归集。
- **书单**：`src/data/books.json` 是书单的唯一数据源（12 本书）；`group` 用于书单页筛选，`related` 会与文章建立关联。`src/content/books/` 目前是预留目录，不参与构建。
- **工具元数据**：`src/data/tools.json` 控制工具名称、英文名、分组、简介、使用步骤（`howTo`）、边界说明（`notes`）与关联文章（`related`）。工具的具体表单、计算与结果在 `src/tools-ui.js`。

`npm run check` 会检查：9 个栏目（每栏至少 5 篇）、51 篇文章、12 本书、7 个工具、9 篇精选文章、封面与栏目插画存在、正文长度、日期格式、目录、相关文章、工具 `howTo`/`notes`/`related`、文章内链、预渲染文件数量与 SEO 输出。增删内容后请同步更新 `scripts/check.mjs` 中的数量断言。

### 资产说明

站内全部插画、信息图、文章封面、Logo 与 favicon 均由 `scripts/lib/art-*.mjs` 以代码绘制为 SVG，没有使用外部图库或第三方插画。`public/images/` 中的 WebP 为站点自有场景图，`public/images/og-cover.png` 用作社交分享封面。`npm run assets` 会覆盖重新生成 `public/illustrations/` 下的 SVG；如手动改过这些文件，请先备份。

## 工具计算口径与边界

所有工具都是**决策辅助与假设整理工具**，不是预测模型，也不构成财务、法律、税务或投资建议。核心口径如下：

| 工具 | 主要口径 |
| --- | --- |
| 商业想法评估器 | 六个维度：问题痛感 20%、付费意愿 20%、触达渠道 15%、你的优势 15%、验证证据 20%、验证成本 10%。每项 1–5 分线性映射为 `(选项 − 1) / 4 × 权重`，总分四舍五入。≥70 分显示「优先验证」，45–69 分「先补短板」，<45 分「重新想想」。 |
| 需求验证计划生成器 | 根据验证天数、目标人数、渠道与价格，估算访谈人数、招募节奏、预售目标与逐日安排，输出访谈提纲、预售文案与「继续 / 调整 / 停止」的判断标准。 |
| MVP 范围规划器 | 可用产能 = 每周小时 × 周数 × (1 − 缓冲比例)。先检查所有「核心功能」是否超出产能；可选功能按估时从短到长依次尝试纳入剩余容量，放不下的延后；已选功能按工时从大到小做首次适应（first-fit）周排期。 |
| 数字产品定价计算器 | 每单净收入 = 售价 − 平台与支付手续费（按比例）− 固定手续费 − 税费 − 退款与坏账计提 − 变动成本；据此计算净利率、达成目标月净收入所需月销量与推荐价格；另给出三档价位对比、按预期月销的累计净收入与折合前期时薪（不含后续维护）。 |
| 一人公司收入模型 | 每条收入来源按 `月收入 × (1 + 月增长率)^月份` 复利滚动；当前净收入 = 当月总收入 − 固定支出。最多 4 条来源、预测 6 个月、寻找 60 个月内的目标达成月；未计税费、汇率、流失与一次性支出。 |
| 产品发布清单 | 21 项、4 个阶段：发布前 2–4 周、发布前 1–2 天、发布当天、发布后 1 周。完成率为已勾选比例，倒计时以本地日期 00:00 计算，不联网校时。 |
| 创造者每周工作台 | 可支配深度时间 = 总时间 − 用户沟通 − 运营维护；优先任务需求超过可用深度时间时判为「时间超载」，缓冲低于总时间 15% 判为「排得很满」。五天节奏把可排的优先任务工时平均分到周一至周五，按任务顺序填入，并附缓冲与复盘提醒。 |

如果调整计算逻辑，请同步更新工具页的「模型假设」、本表以及 `src/data/tools.json` 中的 `notes`。

## 隐私与本地存储

本站是纯静态站点：没有账号系统、后端接口、评论、统计脚本或第三方字体 / CDN 请求。所有交互状态只保存在当前浏览器的 `localStorage` 中，不会上传到服务器：

| 键 | 内容 |
| --- | --- |
| `indiecraft:theme` | 当前主题：`light` / `dark` |
| `indiecraft:favorites` | 收藏的文章 slug 数组 |
| `indiecraft:reading` | 各文章的阅读进度与更新时间，用于首页「继续阅读」 |
| `indiecraft:tool:idea-evaluator` 等 | 七个工具各自的输入与勾选状态，键名为 `indiecraft:tool:<slug>` |

清除站点数据、更换浏览器或使用隐私模式会丢失这些状态；跨设备不会同步。每个工具都提供「重置全部输入」。

## SEO 与静态预渲染

`npm run build` 依次执行：

1. `scripts/content.mjs`：生成内容数据；
2. `vite build`：输出带 `BASE_PATH` 的静态资源到 `dist/assets/`；
3. `scripts/prerender.mjs`：把每个路由的页面 HTML 注入 Vite 模板，并写入独立的 head 信息。

预渲染覆盖 72 个 sitemap 路由与 `/favorites/`（共 73 个页面文件），额外生成：

- `dist/404.html`：通用 404 页面，带 `noindex`；
- `dist/sitemap.xml`：72 个绝对 URL，文章与栏目带 `lastmod`；
- `dist/rss.xml`：最新 30 篇文章，含标题、链接、发布时间、分类与摘要；
- `dist/robots.txt`：允许抓取并指向 sitemap；
- `dist/site.webmanifest` 与 `.nojekyll`；
- 首页为 `WebSite` + `Organization`（含 `SearchAction`）；文章列表、工具索引与书单页为 `ItemList`；栏目页为 `CollectionPage` + `ItemList`；单个工具页为 `WebApplication`；文章页为 `Article` + `BreadcrumbList`；关于页为 `AboutPage`。`/favorites/` 因内容随时变化且属个人数据，故意不加 JSON-LD。

客户端每次路由切换都会更新 `document.title`、meta description、canonical、Open Graph / Twitter 标签与 JSON-LD；所有由 `seo.js` 生成的标签带 `data-seo` 标记，切换前会整体移除旧标签，避免出现重复 canonical。

## 质量验证

最近一次本地验证结果（Node 22.12，Windows）：

- `npm run build`：成功，输出 73 个预渲染页面、`404.html`、72 条 sitemap URL、30 条 RSS 条目，JS 构建产物约 658 kB（gzip 220 kB），CSS 约 76 kB（gzip 15 kB）。
- `npm run check`：**15 项检查全部通过**，包括 51 篇文章的封面 / 日期 / 长度 / 目录、297 个文章内链、74 个 HTML 文件的占位符与内链 / 资源检查（5,871 个引用）、预渲染文件数量与 sitemap / RSS / robots。
- 浏览器 QA（Chromium，桌面 1440×900 与移动 390×844）：
  - 七个工具逐一验证：输入持久化、重置、增删行、结果联动、复制按钮、边界提示、禁用状态；
  - 全站搜索（按钮打开、输入、方向键与 Enter 跳转、Esc 关闭、`/` 快捷键处理）、文章搜索与组合筛选、书单主题筛选、空状态与清空；
  - 收藏切换、`/favorites/` 渲染、刷新后保留、取消收藏后的空状态；
  - 阅读进度保存、目录高亮、移动端目录折叠、首页「继续阅读」；
  - 深浅色主题切换与主题持久化；移动端导航抽屉通过真实点击打开 / 关闭；
  - 客户端链接跳转、浏览器前进 / 后退；未知路径在 SPA 回退到 `index.html` 时正确渲染 404 并更新 `noindex` 与 canonical；
  - 对 `sitemap.xml` 中 72 个 URL 逐一打开，页面错误数为 0；
  - 使用 axe-core（WCAG 2 A / AA）检查首页、文章页、工具页、书单页与文章列表，报告 0 项违规（渐变背景上的文字对比度被工具标记为需人工复核）。
- 截图：`npm run screenshots` 分别通过 Playwright 与 `agent-browser` 两种引擎验证，输出 `screenshots/` 下 9 张真实页面截图。

> 这些检查覆盖了构建与主要交互路径，但不等同于完整的跨浏览器测试；Safari、Firefox 与真实移动设备建议在发布前再抽查一次。

## 设计说明

- **配色**：暖纸色背景（`#f8f8f5`）、墨色正文（`#242620`）、陶土橙强调色与鼠尾草绿辅助色；深色主题使用墨绿黑底（`#171c18`）与低饱和浅色文字。浅色主题的小号文字与链接对比度均按 WCAG AA 调整。
- **字体**：标题使用系统衬线字体栈（Georgia / 宋体 / 思源宋体等），正文使用系统无衬线字体栈，不加载网络字体，保证离线与隐私友好。
- **插画**：统一使用 800×500 的编辑手记风格 SVG，文章封面以「FIELD NOTES」版式呈现；首页主视觉是独立的桌面场景插画。
- **布局**：最大宽度 1200px，桌面端工具栏采用双栏（表单 + 吸顶结果），内容页采用正文 + 目录侧栏；断点主要覆盖 1100px、1024px、900px、720px 与 560px。
- **可访问性**：语义化地标、跳转到主要内容链接、可见焦点样式、`aria-expanded` / `aria-pressed` / `aria-current` 状态、表单标签关联、`prefers-reduced-motion` 与打印样式。

## 免责声明与已知限制

- 本站文章为学习与经验分享，不构成财务、法律、税务或投资建议。案例栏目中的公司与收入数据来自公开访谈、官方博客、媒体报道或创始人自述；自述数据可能存在选择性披露，文中会尽量标明来源与不确定之处，但无法保证第三方信息始终最新或完全准确。
- 书单推荐仅代表本站的阅读判断，与作者、出版社或销售平台无利益关系；购买前请自行核实版本与价格。
- 工具结果是基于简化假设的估算，不包含税费、汇率、退款之外的坏账、平台政策变化、个人健康与时间波动等因素；请把结果当作比较假设的参照，而不是承诺。
- 站外链接可能失效或变更；站内所有外链都使用 `rel="noopener noreferrer"`（新窗口打开时）。
- 没有后端，因此不提供账号同步、评论、订阅表单或服务端搜索；搜索索引在构建时生成，包含文章、工具、书单与栏目。
- 站点内容的更新通过修改 Markdown / JSON 并重新构建完成；`src/generated/content.js` 与 `dist/` 不应手动编辑。
- 代码以 MIT 许可发布（见 `package.json`）。文中所引用的书名、公司名与商标归各自权利人所有。

---

如果这个站点对你有一点点用处，欢迎把它分享给同样在做自己的东西的人。Build something. Create value. Stay independent.
