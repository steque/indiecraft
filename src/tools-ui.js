import content from './generated/content.js';
import { escapeHtml as esc, link } from './site.js';
import { icon } from './icons.js';

const articleMap = new Map(content.articles.map((a) => [a.slug, a]));
const toolMap = new Map(content.tools.map((t) => [t.slug, t]));
const STORE_PREFIX = 'indiecraft:tool:';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const num = (value, fallback = 0) => {
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const int = (value, fallback = 0, lo = -Infinity, hi = Infinity) => clamp(Math.round(num(value, fallback)), lo, hi);
const fmt = (value, digits = 0) => {
  const n = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
};
const yuan = (value, digits) => {
  const n = Number.isFinite(value) ? value : 0;
  const d = digits === undefined ? (Number.isInteger(n) ? 0 : 2) : digits;
  const sign = n < 0 ? '-' : '';
  return `${sign}¥${fmt(Math.abs(n), d)}`;
};
const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;
const listText = (items) => items.map((s) => `<li>${s}</li>`).join('');

function textInput({ id, field, value = '', placeholder = '', type = 'text', min, max, step, ariaLabel = '', autocomplete = 'off', inputmode = '' }) {
  const attrs = [`id="${id}"`, `class="field-input"`, `type="${type}"`, `value="${esc(value)}"`];
  if (field) attrs.push(`data-field="${field}"`, `data-kind="${type === 'number' ? 'number' : 'text'}"`);
  if (placeholder) attrs.push(`placeholder="${esc(placeholder)}"`);
  if (min !== undefined) attrs.push(`min="${min}"`);
  if (max !== undefined) attrs.push(`max="${max}"`);
  if (step !== undefined) attrs.push(`step="${step}"`);
  if (type === 'number') attrs.push('inputmode="decimal"');
  else if (inputmode) attrs.push(`inputmode="${inputmode}"`);
  attrs.push(`autocomplete="${autocomplete}"`);
  if (ariaLabel) attrs.push(`aria-label="${esc(ariaLabel)}"`);
  return `<input ${attrs.join(' ')}>`;
}

function field(label, id, control, hint = '') {
  return `<div class="field"><label class="field-label" for="${id}">${label}</label>${control}${hint ? `<p class="field-hint">${hint}</p>` : ''}</div>`;
}

function selectEl({ id, field, value, options }) {
  const opts = options
    .map(([v, label]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(label)}</option>`)
    .join('');
  return `<select id="${id}" class="field-input field-select" data-field="${field}" data-kind="text">${opts}</select>`;
}

function formFoot(note = '输入会自动保存在本机浏览器') {
  return `<div class="tool-form-foot"><button type="button" class="btn btn-ghost btn-sm" data-action="tool-reset">重置全部输入</button><span class="tool-save-note">${icon('check', { size: 14 })} ${note}</span></div>`;
}

function sectionTitle(step, title, meta = '') {
  return `<div class="tool-section-title"><span class="step-label">${step}</span><h3>${title}</h3>${meta ? `<span class="step-meta">${meta}</span>` : ''}</div>`;
}

function relatedBlock(slug) {
  const tool = toolMap.get(slug);
  if (!tool) return '';
  const items = tool.related.map((s) => articleMap.get(s)).filter(Boolean);
  if (!items.length) return '';
  return `<div class="tool-next"><h3>配合阅读</h3><ul>${items
    .map((a) => `<li><a href="${link(a.url)}"><span>${esc(a.title)}</span>${icon('arrowRight', { size: 15 })}</a></li>`)
    .join('')}</ul></div>`;
}

function emptyResult(text) {
  return `<div class="result-empty"><span class="result-empty-mark">${icon('compass', { size: 22 })}</span><p>${text}</p></div>`;
}

function copyBlock(title, id, inner, buttonLabel = '复制') {
  return `<div class="copy-block"><div class="copy-head"><h4>${title}</h4><button type="button" class="copy-btn" data-copy-target="${id}">${icon('copy', { size: 14 })}<span>${buttonLabel}</span></button></div>${inner}</div>`;
}

/* ------------------------------------------------------------------ */
/* 01 · Idea evaluator                                                 */
/* ------------------------------------------------------------------ */

const IDEA_DIMS = [
  {
    key: 'pain',
    label: '问题痛感',
    weight: 20,
    advice: '把问题缩小到一个具体场景，找到正在为此花时间或花钱的人；如果只是「有点不方便」，很难撑起一门生意。',
    options: [
      [1, '1 · 很少人抱怨，只是偶尔不方便'],
      [2, '2 · 有一些抱怨，但不紧急'],
      [3, '3 · 经常被提到，有明确的不便'],
      [4, '4 · 用户已经在花时间或钱解决'],
      [5, '5 · 不解决会影响收入、合规或核心工作'],
    ],
  },
  {
    key: 'pay',
    label: '付费意愿',
    weight: 20,
    advice: '别问「你会买吗」，去了解对方现在为哪些替代方案付费、付了多少，以及这笔预算由谁决定。',
    options: [
      [1, '1 · 只愿意用免费替代品'],
      [2, '2 · 价格非常敏感，稍高就放弃'],
      [3, '3 · 有付费习惯，但会比较价格'],
      [4, '4 · 已经在为类似方案付费'],
      [5, '5 · 有人明确愿为结果付合理价格（有证据）'],
    ],
  },
  {
    key: 'reach',
    label: '触达渠道',
    weight: 15,
    advice: '先列出 30 位目标用户能直接联系到的方式（社群、搜索词、名单、合作者），再决定做什么产品。',
    options: [
      [1, '1 · 不知道用户聚集在哪里'],
      [2, '2 · 只能在公开平台广撒网'],
      [3, '3 · 能找到几个垂直社区或社群'],
      [4, '4 · 有明确的搜索词或渠道可稳定触达'],
      [5, '5 · 已有受众或可直接联系的目标名单'],
    ],
  },
  {
    key: 'unfair',
    label: '你的优势',
    weight: 15,
    advice: '找一个你比大多数人更懂、或更容易被信任的切入点，把它写进定位：为什么是你来做这件事？',
    options: [
      [1, '1 · 没有明显优势，谁都能做'],
      [2, '2 · 只是比别人更努力或更便宜'],
      [3, '3 · 有相关经验或技能'],
      [4, '4 · 有独特洞察、渠道或已有作品'],
      [5, '5 · 优势明显，别人短期难以复制'],
    ],
  },
  {
    key: 'evidence',
    label: '验证证据',
    weight: 20,
    advice: '本周约 3 位目标用户做访谈，并尝试一次预售或收取定金；在没有真实证据前，别急着开发。',
    options: [
      [1, '1 · 只有自己的猜测'],
      [2, '2 · 朋友说「听起来不错」'],
      [3, '3 · 做过 3 次以上真实用户访谈'],
      [4, '4 · 有人愿意留联系方式或参与试用'],
      [5, '5 · 有人已经付定金或预购'],
    ],
  },
  {
    key: 'cost',
    label: '验证成本',
    weight: 10,
    advice: '把第一版缩小到一到两周内能交付的范围，最好先用手工或现成工具交付，再决定是否开发。',
    options: [
      [1, '1 · 需要辞职、贷款或大笔投入'],
      [2, '2 · 需要数千元与数月时间'],
      [3, '3 · 需要几个月业余时间与少量费用'],
      [4, '4 · 可在 4–6 周内用业余时间完成'],
      [5, '5 · 一周内能做出可测试的版本'],
    ],
  },
];

function ideaResult(state) {
  let raw = 0;
  const rows = IDEA_DIMS.map((d) => {
    const v = clamp(int(state[d.key], 3), 1, 5);
    const value = ((v - 1) / 4) * 100;
    raw += ((v - 1) / 4) * d.weight;
    return { ...d, v, value };
  });
  const score = clamp(Math.round(raw), 0, 100);
  const level =
    score >= 70
      ? {
          tone: 'good',
          pill: '优先验证',
          title: '有值得验证的潜力',
          summary: '分数不错，但分数只是整理假设的起点。下一步用真实访谈或预售，检验得分最低的那一项。',
        }
      : score >= 45
        ? {
            tone: 'mid',
            pill: '先补短板',
            title: '有潜力，但别急着开发',
            summary: '把这个想法当作一组待验证的假设：先补齐分数最低的维度，再决定是否投入时间构建。',
          }
        : {
            tone: 'low',
            pill: '重新想想',
            title: '现在还不值得投入大量时间',
            summary: '先别写代码或做课程。回到问题本身：确认有人正在为此花时间或钱，并且你能找到他们。',
          };

  const weakest = [...rows].sort((a, b) => a.value - b.value || b.weight - a.weight).slice(0, 2);
  const strongest = [...rows].sort((a, b) => b.value - a.value || b.weight - a.weight);
  const advice = weakest.map((d) => d.advice);
  const evidence = rows.find((r) => r.key === 'evidence');
  if (evidence && evidence.v < 4 && !weakest.some((d) => d.key === 'evidence')) advice.push(evidence.advice);
  if (evidence && evidence.v === 1) advice.unshift('先别问别人「这个想法好不好」。约 3 位目标用户，只聊他们最近一次遇到问题的经过。');
  if (advice.length < 3) advice.push(`你的相对优势是「${strongest[0].label}」。把它写成一句清晰的定位，放进后续的访谈与预售文案里。`);
  if (score >= 70) advice.push('高分最怕自嗨：在四周内完成一次真实预售或收定金测试，再扩大投入。');

  const context =
    state.idea || state.audience
      ? `<p class="result-context">${state.idea ? `评估对象：<strong>${esc(state.idea)}</strong>` : ''}${state.idea && state.audience ? ' · ' : ''}${state.audience ? `目标用户：${esc(state.audience)}` : ''}</p>`
      : '';

  return `
    <div class="score-hero tone-${level.tone}">
      <div class="score-ring" style="--score:${score}"><div class="score-ring-in"><strong>${score}</strong><span>/ 100</span></div></div>
      <div class="score-copy"><span class="pill pill-${level.tone}">${level.pill}</span><h3>${level.title}</h3><p>${level.summary}</p></div>
    </div>
    ${context}
    <div class="result-block">
      <h4>六个维度</h4>
      <div class="dim-list">
        ${rows
          .map(
            (r) => `<div class="dim-row"><div class="dim-head"><span>${r.label}<small>权重 ${r.weight}%</small></span><strong>${r.v} / 5</strong></div><div class="bar"><span style="width:${r.value}%"></span></div></div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="result-block">
      <h4>下一步建议</h4>
      <ul class="result-list numbered">${listText(advice)}</ul>
    </div>
    <p class="result-foot">评分用于暴露假设的短板，不是市场预测，也不构成任何收入承诺。建议每 2–4 周根据新证据重新评估。</p>`;
}

/* ------------------------------------------------------------------ */
/* 02 · Validation planner                                             */
/* ------------------------------------------------------------------ */

function validationPlan(state) {
  const idea = (state.idea || '').trim() || '你的产品想法';
  const audience = (state.audience || '').trim() || '你的目标用户';
  const assumption = (state.assumption || '').trim() || '他们愿意为解决这个问题付费';
  const days = clamp(int(state.days, 7), 1, 60);
  const people = clamp(int(state.targetPeople, 15), 3, 500);
  const price = clamp(Math.round(num(state.price, 199)), 1, 1000000);
  const channelMap = {
    existing: '你已有的关系与联系人',
    communities: '目标用户聚集的垂直社区',
    content: '搜索与内容渠道',
    direct: '冷启动的一对一触达',
  };
  const channel = channelMap[state.channel] || channelMap.communities;
  const interviews = Math.max(3, Math.round(people * 0.6));
  const presale = Math.max(3, Math.round(people * 0.5));
  const day1End = Math.max(1, Math.round(days * 0.15));
  const day2End = Math.max(day1End, Math.round(days * 0.45));
  const day3End = Math.max(day2End, Math.round(days * 0.55));
  const day4End = Math.max(day3End, days - 1);
  const interviewDays = Math.max(1, day2End - Math.max(2, day1End + 1) + 1);
  const perDay = Math.ceil(interviews / interviewDays);
  const range = (a, b) => {
    const start = clamp(a, 1, days);
    const end = clamp(Math.max(a, b), 1, days);
    return start === end ? `第 ${start} 天` : `第 ${start}–${end} 天`;
  };

  const steps = [
    {
      when: range(1, Math.min(days, day1End)),
      title: '锁定名单与一句话假设',
      body: `列出 ${people} 位符合「${audience}」的具体人选，写下你准备验证的假设，并准备 3 个只问过去事实的问题。`,
      done: `名单有姓名和联系方式；假设能写成一句话（见上方摘要）；不邀请任何「可能碍于情面」的人。`,
    },
    {
      when: range(Math.min(days, day1End + 1), Math.max(1, day2End)),
      title: `做 ${interviews} 次真实访谈`,
      body: `通过「${channel}」接触名单，目标 ${interviewDays} 天内完成，平均每天约 ${perDay} 位。每次 20–30 分钟，当天整理原话，不推销产品。`,
      done: `收齐 ${interviews} 份笔记，能说出 3 个反复出现的问题或现有替代方案。`,
    },
    {
      when: range(day2End + 1, Math.max(day2End + 1, day3End)),
      title: '把反馈分成信号与噪音',
      body: `把每条反馈标为强信号（已付费、愿留联系方式、主动追问价格或时间）、弱信号（口头称赞）或反证；统计愿意以 ${yuan(price)} 左右价格购买的人数。`,
      done: '写出一页证据摘要：强信号 / 弱信号 / 反证各有多少，以及你因此改掉了什么假设。',
    },
    {
      when: range(day3End + 1, Math.max(day3End + 1, days - 1)),
      title: '用预售测试真实承诺',
      body: `向约 ${presale} 位潜在用户发出预售或意向邀约，说明交付物、时间与首发价 ${yuan(price)}。优先联系访谈中给出强信号的人。`,
      done: '至少 3 位支付定金或完成预购，或 5 位明确承诺在首周以该价格购买。',
    },
    {
      when: `第 ${days} 天`,
      title: '按规则做决定，不拖延',
      body: '对照下方决策规则，选择推进、调整或暂停；把决定、依据与下一步日期写在同一个文档里。',
      done: '写下一个决定和它的截止日期；若推进，进入 MVP 范围规划。',
    },
  ];

  const questions = [
    `回想最近一次遇到「${assumption}」相关的情况，可以跟我讲讲当时发生了什么吗？`,
    '你现在是怎么解决这个问题的？为此花了多少时间或钱？',
    `如果有一个「${idea}」，你最希望它先帮你做到哪一件事？哪一部分你其实用不上？`,
    '这类问题上一次让你觉得麻烦是什么时候？你当时试过哪些办法，为什么没有继续用？',
    '关于这件事，我还有什么应该问、但没问到的吗？',
  ];

  const presaleText = `主题：我在做「${idea}」，想邀请你先预订

嗨 [名字]，

谢谢你之前聊到「${audience}」的困扰。根据最近 ${interviews} 次交流，我正在制作「${idea}」，帮助你在 [时间] 内得到 [具体结果]。

首版包含：
- [交付物 1]
- [交付物 2]
- [交付物 3]

预计交付时间：[日期]
首发价格：${yuan(price)}（正式版计划为 [更高价格]）

如果你正好需要，可以回复「预订」，我会发送付款链接并为你保留首发价格；如果暂时不需要，也欢迎告诉我你最卡住的一步，这对我同样有帮助。

[你的名字]
[链接]`;

  return {
    idea,
    audience,
    assumption,
    days,
    people,
    interviews,
    presale,
    perDay,
    price,
    steps,
    questions,
    presaleText,
    channel,
  };
}

function validationResult(state) {
  const p = validationPlan(state);
  const summary = [
    ['计划接触', `${p.people} 位`],
    ['访谈目标', `${p.interviews} 位`],
    ['预售邀约', `${p.presale} 位`],
    ['访谈节奏', `约 ${p.perDay} 位 / 天`],
    ['决策日', `第 ${p.days} 天`],
  ];
  return `
    <div class="stat-grid five">
      ${summary.map(([k, v]) => `<div class="stat"><span>${k}</span><strong>${v}</strong></div>`).join('')}
    </div>
    <p class="result-context">验证假设：<strong>${esc(p.assumption)}</strong></p>
    <div class="result-block">
      <h4>${p.days} 天验证路线图</h4>
      <ol class="plan-list">
        ${p.steps
          .map(
            (s, i) => `<li><div class="plan-head"><span class="plan-num">${i + 1}</span><strong>${esc(s.title)}</strong><span class="plan-when">${s.when}</span></div><p>${esc(s.body)}</p><p class="plan-done"><span>完成标志</span>${esc(s.done)}</p></li>`,
          )
          .join('')}
      </ol>
    </div>
    ${copyBlock(
      '访谈提纲（直接使用，别照本宣科）',
      'vp-interview',
      `<ol class="script-list" id="vp-interview">${p.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>`,
    )}
    ${copyBlock('预售邀约消息模板', 'vp-presale', `<pre class="copy-text" id="vp-presale">${esc(p.presaleText)}</pre>`)}
    <div class="result-block">
      <h4>决策规则</h4>
      <ul class="rule-list">
        <li><span class="pill pill-good">推进</span><span>≥ 3 位支付定金/预购，或 ≥ 5 位明确承诺首周以 ${yuan(p.price)} 购买 → 进入 MVP 规划。</span></li>
        <li><span class="pill pill-mid">调整</span><span>1–2 位预付，或很多人说「不错」但没人愿付费 → 缩小人群或重写承诺，再验证一轮。</span></li>
        <li><span class="pill pill-low">暂停</span><span>0 人愿意以此价格购买，或对方已用免费方案且不觉得痛 → 暂停构建，重新选问题。</span></li>
      </ul>
      <p class="result-foot">口头称赞不是验证信号；预购、定金和明确的时间承诺才是。样本量建议只用于安排精力，不代表统计显著性。</p>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* 03 · MVP planner                                                    */
/* ------------------------------------------------------------------ */

const mvpDefaults = () => ({
  features: [
    { name: '核心流程：用户完成一次关键任务', hours: 9, core: true },
    { name: '注册 / 登录（或先用手工开通替代）', hours: 6, core: false },
    { name: '支付与订阅', hours: 8, core: false },
    { name: '管理后台与数据看板', hours: 7, core: false },
    { name: '移动端精细适配', hours: 8, core: false },
  ],
  hoursPerWeek: 10,
  weeks: 4,
  buffer: 30,
});

function mvpRows(state) {
  return `<div class="feature-head" aria-hidden="true"><span>功能名称</span><span>粗估工时</span><span>首版必须？</span><span></span></div>
  ${state.features
    .map(
      (f, i) => `<div class="feature-row">
        <input class="field-input" type="text" id="mvp-name-${i}" data-mvp="name" data-index="${i}" value="${esc(f.name || '')}" placeholder="例如：邀请链接与权限" aria-label="功能 ${i + 1} 名称" autocomplete="off">
        <span class="input-unit"><input class="field-input" type="number" id="mvp-hours-${i}" data-mvp="hours" data-index="${i}" value="${esc(f.hours)}" min="0" max="2000" step="1" inputmode="decimal" aria-label="功能 ${i + 1} 预计小时"><span class="input-unit-suffix">小时</span></span>
        <label class="check-inline"><input type="checkbox" data-mvp="core" data-index="${i}" ${f.core ? 'checked' : ''}><span>必须有</span></label>
        <button type="button" class="icon-btn row-remove" data-mvp-remove="${i}" aria-label="删除功能 ${i + 1}" title="删除">${icon('close', { size: 16 })}</button>
      </div>`,
    )
    .join('')}
  <div class="rows-foot"><button type="button" class="btn btn-ghost btn-sm" data-mvp-add>${icon('layers', { size: 15 })} 添加一个功能</button><span class="field-hint">示例可覆盖，估时只算「做完」，别忘了测试与上线。</span></div>`;
}

function mvpPlan(state) {
  const features = (state.features || []).map((f, i) => ({
    name: String(f.name || '').trim() || `功能 ${i + 1}`,
    hours: Math.max(0, round1(num(f.hours, 0))),
    core: !!f.core,
    index: i,
  }));
  const total = round1(features.reduce((s, f) => s + f.hours, 0));
  const coreTotal = round1(features.filter((f) => f.core).reduce((s, f) => s + f.hours, 0));
  const hpw = Math.max(0, round1(num(state.hoursPerWeek, 10)));
  const weeks = clamp(int(state.weeks, 4), 1, 104);
  const buffer = clamp(int(state.buffer, 30), 0, 80);
  const capacity = round1(hpw * weeks);
  const usable = round1(capacity * (1 - buffer / 100));
  const usablePerWeek = round1(hpw * (1 - buffer / 100));
  return { features, total, coreTotal, hpw, weeks, buffer, capacity, usable, usablePerWeek };
}

function mvpResult(state) {
  const p = mvpPlan(state);
  if (!p.features.length) {
    return emptyResult('先在左侧添加至少一个功能，并勾选「必须有」的核心功能，这里会立即生成你的 MVP 范围与分周计划。');
  }
  if (p.hpw <= 0) {
    return `${mvpNote(p)}${emptyResult('每周可投入小时数需要大于 0，才能估算周期与排期。')}`;
  }
  const coreOver = p.coreTotal > p.usable;
  const remainingAfterCore = Math.max(0, p.usable - p.coreTotal);
  const optional = p.features
    .filter((f) => !f.core)
    .sort((a, b) => a.hours - b.hours || a.index - b.index);
  const chosenOptional = [];
  let left = remainingAfterCore;
  const deferred = [];
  for (const f of optional) {
    if (f.hours <= left) {
      chosenOptional.push(f);
      left = round1(left - f.hours);
    } else {
      deferred.push(f);
    }
  }
  const selected = [...p.features.filter((f) => f.core), ...chosenOptional];
  const selectedTotal = round1(selected.reduce((s, f) => s + f.hours, 0));
  const requiredWeeks = p.coreTotal > 0 ? Math.ceil(p.coreTotal / Math.max(0.1, p.usablePerWeek)) : 0;
  const minWeeksForCore = Math.ceil(p.coreTotal / Math.max(0.1, p.hpw * (1 - p.buffer / 100)));

  // First-fit decreasing weekly schedule for the selected scope.
  const weekLoads = Array.from({ length: p.weeks }, () => ({ hours: 0, items: [] }));
  const unscheduled = [];
  const ordered = [...p.features.filter((f) => f.core).sort((a, b) => b.hours - a.hours || a.index - b.index), ...chosenOptional.sort((a, b) => b.hours - a.hours || a.index - b.index)];
  for (const f of ordered) {
    if (f.hours > p.hpw) {
      unscheduled.push(f);
      continue;
    }
    const slot = weekLoads.find((w) => w.hours + f.hours <= p.hpw + 1e-9);
    if (slot) {
      slot.items.push(f);
      slot.hours = round1(slot.hours + f.hours);
    } else {
      unscheduled.push(f);
    }
  }

  const tone = coreOver ? 'low' : deferred.length === 0 ? 'mid' : 'good';
  const pill = coreOver ? '核心范围超载' : deferred.length === 0 ? '没有延后项' : '范围可执行';
  const headline = coreOver
    ? `核心功能已超出可用容量 ${round1(p.coreTotal - p.usable)} 小时`
    : `首版可放入 ${selected.length} 个功能，共 ${selectedTotal} 小时`;

  const notes = [];
  if (coreOver) {
    notes.push(`仅核心功能就需要 ${p.coreTotal} 小时，比扣除 ${p.buffer}% 缓冲后的可用容量（${p.usable} 小时）多 ${round1(p.coreTotal - p.usable)} 小时。按每周 ${p.hpw} 小时估算，核心范围至少需要 ${minWeeksForCore} 周；你也可以继续拆小核心功能。`);
  } else if (deferred.length === 0) {
    notes.push(`所有列出的功能都被放进了首版，总估时 ${selectedTotal} 小时，仍在可用容量 ${p.usable} 小时内。请再问自己一次：每个功能都直接服务于验证核心价值吗？`);
  } else {
    notes.push(`已自动挑选耗时较短的加分功能填满余量；余下 ${deferred.length} 个功能共 ${round1(deferred.reduce((s, f) => s + f.hours, 0))} 小时，建议等到有人付费或明确承诺后再做。`);
  }
  if (!coreOver && left >= 2) notes.push(`首版范围用掉 ${selectedTotal} 小时，还剩余量约 ${round1(p.usable - selectedTotal)} 小时，留给联调、文案、支付测试与上线准备。`);
  if (unscheduled.length) {
    notes.push(`${unscheduled.map((f) => `「${esc(f.name)}」`).join('、')} 单个或打包后无法排进 ${p.weeks} 周，需要拆小、减少每周其他安排，或延长到 ${Math.max(minWeeksForCore, requiredWeeks)} 周以上。`);
  }
  notes.push('估时天然不准确：如果某个功能超过每周可用时间的一半，先把它拆成两个更小的验证步骤。');

  return `
    <div class="result-banner tone-${tone}"><span class="pill pill-${tone}">${pill}</span><h3>${esc(headline)}</h3><p>可用容量 ${p.usable} 小时 = 每周 ${p.hpw} 小时 × ${p.weeks} 周 ×（1 − ${p.buffer}% 缓冲）；全部功能共 ${p.total} 小时。</p></div>
    <div class="stat-grid four">
      <div class="stat"><span>核心功能估时</span><strong>${p.coreTotal} h</strong></div>
      <div class="stat"><span>建议首版范围</span><strong>${selectedTotal} h</strong></div>
      <div class="stat"><span>扣除缓冲后可用</span><strong>${p.usable} h</strong></div>
      <div class="stat"><span>核心所需最短周期</span><strong>${p.coreTotal > 0 ? `${minWeeksForCore} 周` : '—'}</strong></div>
    </div>
    <div class="result-block">
      <h4>首版范围 vs 延后清单</h4>
      <div class="scope-grid">
        <div class="scope-col scope-in"><span class="scope-title">${icon('check', { size: 14 })} 纳入 MVP（${selected.length}）</span>
          <ul class="scope-list">${selected.length ? selected.map((f) => `<li><span>${esc(f.name)}</span><em>${f.hours}h${f.core ? ' · 核心' : ''}</em></li>`).join('') : '<li class="scope-empty">还没有勾选核心功能</li>'}</ul>
        </div>
        <div class="scope-col scope-out"><span class="scope-title">${icon('clock', { size: 14 })} 延后或砍掉（${deferred.length}）</span>
          <ul class="scope-list">${deferred.length ? deferred.map((f) => `<li><span>${esc(f.name)}</span><em>${f.hours}h</em></li>`).join('') : '<li class="scope-empty">没有延后项</li>'}</ul>
        </div>
      </div>
    </div>
    <div class="result-block">
      <h4>分周排期（每周上限 ${p.hpw} 小时）</h4>
      <div class="week-list">
        ${weekLoads
          .map(
            (w, i) => `<div class="week-row"><span class="week-tag">第 ${i + 1} 周</span><div class="week-body"><div class="week-head"><strong>${w.items.length ? w.items.map((f) => esc(f.name)).join('、') : '缓冲 / 用户访谈 / 上线准备'}</strong><em>${w.hours} / ${p.hpw} h</em></div><div class="bar"><span style="width:${clamp((w.hours / p.hpw) * 100, 0, 100)}%"></span></div></div></div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="result-block">
      <h4>取舍提醒</h4>
      <ul class="result-list">${listText(notes)}</ul>
    </div>
    <p class="result-foot">排期按「先核心、后省时」的贪心规则估算，只用于范围讨论，不是交付承诺。能手动交付的环节，在 MVP 阶段不必先写成代码。</p>`;
}

function mvpNote(p) {
  return `<div class="result-banner tone-low"><span class="pill pill-low">缺少输入</span><h3>当前选择：${p.features.filter((f) => f.core).length} 个核心功能，共 ${p.coreTotal} 小时</h3><p>每周可投入小时数需要大于 0。</p></div>`;
}

/* ------------------------------------------------------------------ */
/* 04 · Pricing calculator                                             */
/* ------------------------------------------------------------------ */

const pricingDefaults = () => ({
  price: 99,
  targetIncome: 5000,
  monthlySales: 20,
  platformFee: 5,
  paymentFee: 2.9,
  fixedFee: 0,
  taxPct: 0,
  refundPct: 3,
  hours: 80,
  months: 6,
});

function pricingPlan(state) {
  const price = Math.max(0, round2(num(state.price, 0)));
  const target = Math.max(0, Math.round(num(state.targetIncome, 0)));
  const sales = Math.max(0, Math.round(num(state.monthlySales, 0)));
  const platformFee = clamp(num(state.platformFee, 0), 0, 100);
  const paymentFee = clamp(num(state.paymentFee, 0), 0, 100);
  const fees = platformFee + paymentFee;
  const taxPct = clamp(num(state.taxPct, 0), 0, 100);
  const refundPct = clamp(num(state.refundPct, 0), 0, 100);
  const fixedFee = Math.max(0, round2(num(state.fixedFee, 0)));
  const hours = Math.max(0, round1(num(state.hours, 0)));
  const months = clamp(int(state.months, 6), 1, 36);
  const variablePct = fees + taxPct + refundPct;
  const marginRate = 1 - variablePct / 100;
  const valid = marginRate > 0;
  const netAt = (p) => p * marginRate - fixedFee;
  const requiredPrice = sales > 0 && valid ? (target + fixedFee * sales) / (sales * marginRate) : null;
  const recommended = requiredPrice !== null ? Math.max(0, Math.ceil(requiredPrice)) : null;
  const net = netAt(price);
  const requiredSales = net > 0 ? Math.ceil(target / net) : null;
  const monthlyNet = net * sales;
  const cumulative = Math.max(0, net) * sales * months;
  const breakEvenSales = net > 0 && hours > 0 ? Math.ceil(hours / net) : null;
  const hourly = hours > 0 ? cumulative / hours : null;
  const tierBase = recommended !== null ? recommended : price;
  const tierPrices = [...new Set([Math.max(1, Math.round(tierBase * 0.8)), Math.round(tierBase), Math.max(1, Math.round(tierBase * 1.25))])];
  const tiers = tierPrices.map((p, i) => {
    const tNet = netAt(p);
    return {
      price: p,
      net: tNet,
      requiredSales: tNet > 0 ? Math.ceil(target / tNet) : null,
      monthlyNet: tNet * sales,
      isRecommended: recommended !== null ? p === recommended : i === 1,
      label: tierPrices.length === 3 ? ['保守', '建议', '进取'][i] : recommended === null ? '参考' : '建议',
    };
  });
  return {
    price,
    target,
    sales,
    platformFee,
    paymentFee,
    fees,
    taxPct,
    refundPct,
    fixedFee,
    hours,
    months,
    marginRate,
    valid,
    net,
    requiredPrice,
    recommended,
    requiredSales,
    monthlyNet,
    cumulative,
    breakEvenSales,
    hourly,
    tiers,
  };
}

function pricingResult(state) {
  const p = pricingPlan(state);
  if (!p.valid) {
    return `<div class="result-banner tone-low"><span class="pill pill-low">检查费率</span><h3>费率与计提合计已达 ${fmt(p.fees + p.taxPct + p.refundPct, 1)}%</h3><p>每卖出一份都无法留下收入。请把平台费、支付费率、税费与退款计提的合计控制在 100% 以内。</p></div>`;
  }
  const breakdown = [
    ['售价', yuan(p.price), 'gross'],
    [`平台与支付手续费（${fmt(p.fees, 1)}%）`, `− ${yuan(round2((p.price * p.fees) / 100))}`],
    ['每笔固定费用', `− ${yuan(p.fixedFee)}`],
    [`税费预留（${fmt(p.taxPct, 1)}%）`, `− ${yuan(round2((p.price * p.taxPct) / 100))}`],
    [`退款与坏账计提（${fmt(p.refundPct, 1)}%）`, `− ${yuan(round2((p.price * p.refundPct) / 100))}`],
    ['每单净收入', yuan(p.net), 'net'],
  ];
  const marginPct = p.price > 0 ? (p.net / p.price) * 100 : 0;

  let statusTone = 'good';
  let statusPill = '当前定价可行';
  let statusText = '';
  if (p.recommended === null) {
    statusTone = 'mid';
    statusPill = '缺少销量假设';
    statusText = '预期月销量为 0，无法反推建议定价。先填写一个保守的月销量估计，再观察所需价格如何变化。';
  } else if (p.price <= 0 || p.net <= 0) {
    statusTone = 'low';
    statusPill = '当前定价不赚钱';
    statusText = `按当前定价 ${yuan(p.price)}，每单净收入为 ${yuan(p.net)}。每卖一单都在亏损或没有留下任何收入，需要提高定价或降低成本。`;
  } else if (p.requiredSales !== null && p.requiredSales <= p.sales) {
    statusText = `按当前定价 ${yuan(p.price)}，每单净收入 ${yuan(p.net)}，预计月净收入 ${yuan(p.monthlyNet)}，已达到 ${yuan(p.target)} 的目标。可以测试更高价位或把销量目标再提高一点。`;
  } else {
    statusTone = 'mid';
    statusPill = '定价偏低或销量偏保守';
    statusText = `按当前定价 ${yuan(p.price)}，每单净收入 ${yuan(p.net)}；要达成 ${yuan(p.target)} 的目标，每月需要卖出 ${p.requiredSales} 份，比预期多 ${p.requiredSales - p.sales} 份。可考虑把价格调到 ${yuan(p.recommended)} 左右，或提高销量、降低成本。`;
  }

  return `
    <div class="price-hero">
      <div>
        <span class="eyebrow">建议单价</span>
        <strong>${p.recommended !== null ? yuan(p.recommended) : '—'}</strong>
        <p>${p.recommended !== null ? `在预期月销 ${p.sales} 份、每笔固定费用 ${yuan(p.fixedFee)} 的前提下，达成 ${yuan(p.target)} 月净收入所需的价格。` : '填写大于 0 的预期月销量后，可反推达成目标所需的单价。'}</p>
      </div>
      <span class="pill pill-${statusTone}">${statusPill}</span>
    </div>
    <div class="result-block"><p class="result-lead">${statusText}</p></div>
    <div class="stat-grid four">
      <div class="stat"><span>每单净收入</span><strong>${yuan(p.net)}</strong><small>按当前定价 ${yuan(p.price)}</small></div>
      <div class="stat"><span>净利率</span><strong>${fmt(marginPct, 1)}%</strong><small>扣除费率、税费与退款计提</small></div>
      <div class="stat"><span>当前定价所需月销</span><strong>${p.requiredSales !== null ? `${p.requiredSales} 份` : '—'}</strong><small>${p.requiredSales !== null ? `预期 ${p.sales} 份 / 月` : '每单净收入需大于 0'}</small></div>
      <div class="stat"><span>预计月净收入</span><strong>${yuan(p.monthlyNet)}</strong><small>按预期月销 ${p.sales} 份</small></div>
    </div>
    <div class="result-block">
      <h4>每单收入拆解（按当前定价 ${yuan(p.price)}）</h4>
      <div class="ledger">
        ${breakdown.map(([k, v, kind]) => `<div class="ledger-row${kind ? ` ledger-${kind}` : ''}"><span>${k}</span><strong>${v}</strong></div>`).join('')}
      </div>
    </div>
    <div class="result-block">
      <h4>三档价位对比</h4>
      <div class="table-wrap"><table class="result-table">
        <thead><tr><th>档位</th><th>定价</th><th>每单净收入</th><th>达成目标所需月销</th><th>按预期销量的月净收入</th></tr></thead>
        <tbody>
          ${p.tiers
            .map(
              (t) => `<tr${t.isRecommended ? ' class="is-highlight"' : ''}><td><span class="tier-name">${t.label}${t.isRecommended ? ' <em>推荐</em>' : ''}</span></td><td>${yuan(t.price)}</td><td>${yuan(t.net)}</td><td>${t.requiredSales !== null ? `${t.requiredSales} 份` : '—'}</td><td>${yuan(t.monthlyNet)}</td></tr>`,
            )
            .join('')}
        </tbody>
      </table></div>
    </div>
    <div class="result-block">
      <h4>时间投入视角</h4>
      <div class="stat-grid three">
        <div class="stat"><span>回本所需销量</span><strong>${p.breakEvenSales !== null ? `${p.breakEvenSales} 份` : '—'}</strong><small>${p.hours > 0 ? `覆盖前期 ${p.hours} 小时投入` : '填写前期制作小时'}</small></div>
        <div class="stat"><span>${p.months} 个月累计净收入</span><strong>${yuan(p.cumulative)}</strong><small>假设月销稳定在 ${p.sales} 份</small></div>
        <div class="stat"><span>折合前期时薪</span><strong>${p.hourly !== null ? yuan(round1(p.hourly)) : '—'}</strong><small>累计净收入 ÷ 制作小时，不含后续维护</small></div>
      </div>
    </div>
    <p class="result-foot">简化模型：未计入所得税、汇率、地区差异与后续维护时间，实际到账以支付平台结算单为准。价格是测试出来的，工具只帮你缩小试验范围。</p>`;
}

/* ------------------------------------------------------------------ */
/* 05 · One-person income model                                        */
/* ------------------------------------------------------------------ */

const incomeDefaults = () => ({
  streams: [
    { name: '数字产品', price: 99, units: 10, growth: 5 },
    { name: '咨询或服务', price: 600, units: 2, growth: 0 },
    { name: '内容与联盟', price: 50, units: 4, growth: 3 },
  ],
  fixedCosts: 800,
  target: 10000,
  savings: 15000,
});

function incomeRows(state) {
  return `${state.streams
    .map(
      (s, i) => `<div class="income-row">
        <input class="field-input" type="text" id="inc-name-${i}" data-inc="name" data-index="${i}" value="${esc(s.name || '')}" placeholder="例如：模板${i + 1}" aria-label="收入来源 ${i + 1} 名称" autocomplete="off">
        <span class="input-unit"><span class="input-unit-prefix">¥</span><input class="field-input" type="number" id="inc-price-${i}" data-inc="price" data-index="${i}" value="${esc(s.price)}" min="0" max="1000000" step="1" inputmode="decimal" aria-label="收入来源 ${i + 1} 单价"></span>
        <input class="field-input" type="number" id="inc-units-${i}" data-inc="units" data-index="${i}" value="${esc(s.units)}" min="0" max="1000000" step="1" inputmode="decimal" aria-label="收入来源 ${i + 1} 月销量或月单量">
        <span class="input-unit"><input class="field-input" type="number" id="inc-growth-${i}" data-inc="growth" data-index="${i}" value="${esc(s.growth)}" min="-50" max="100" step="0.5" inputmode="decimal" aria-label="收入来源 ${i + 1} 月增长率"><span class="input-unit-suffix">%</span></span>
        <button type="button" class="icon-btn row-remove" data-inc-remove="${i}" ${state.streams.length <= 1 ? 'disabled' : ''} aria-label="删除收入来源 ${i + 1}" title="删除">${icon('close', { size: 16 })}</button>
      </div>`,
    )
    .join('')}
  <div class="rows-foot"><button type="button" class="btn btn-ghost btn-sm" data-inc-add ${state.streams.length >= 4 ? 'disabled' : ''}>${icon('layers', { size: 15 })} 添加收入来源</button><span class="field-hint">最多 4 条；增长率为参考假设，按复利逐月滚动。</span></div>`;
}

function incomePlan(state) {
  const streams = (state.streams || []).map((s, i) => ({
    name: String(s.name || '').trim() || `收入来源 ${i + 1}`,
    price: Math.max(0, round2(num(s.price, 0))),
    units: Math.max(0, round1(num(s.units, 0))),
    growth: clamp(round2(num(s.growth, 0)), -50, 100),
  }));
  const fixed = Math.max(0, Math.round(num(state.fixedCosts, 0)));
  const target = Math.max(0, Math.round(num(state.target, 0)));
  const savings = Math.max(0, Math.round(num(state.savings, 0)));
  const revenueOf = (s, m) => s.price * s.units * Math.pow(1 + s.growth / 100, m);
  const snapshot = (m) => {
    const list = streams.map((s) => ({ ...s, revenue: revenueOf(s, m) }));
    const total = list.reduce((sum, s) => sum + s.revenue, 0);
    return { list, total, profit: total - fixed };
  };
  const now = snapshot(0);
  const shares = now.list.map((s) => ({ name: s.name, revenue: s.revenue, share: now.total > 0 ? s.revenue / now.total : 0 }));
  let hitMonth = null;
  if (now.profit >= target && target >= 0) hitMonth = 0;
  else {
    for (let m = 1; m <= 60; m += 1) {
      if (snapshot(m).profit >= target) {
        hitMonth = m;
        break;
      }
    }
  }
  const projection = Array.from({ length: 7 }, (_, m) => snapshot(m));
  const bufferMonths = fixed > 0 ? savings / fixed : null;
  return { streams, fixed, target, savings, now, shares, hitMonth, projection, bufferMonths, revenueOf };
}

function incomeResult(state) {
  const p = incomePlan(state);
  const { now } = p;
  const top = [...p.shares].sort((a, b) => b.share - a.share)[0];
  const gap = p.target - now.profit;
  const progress = p.target > 0 ? clamp((now.profit / p.target) * 100, 0, 100) : 0;
  const tone = now.profit < 0 ? 'low' : now.profit >= p.target ? 'good' : 'mid';
  const pill = now.profit < 0 ? '当前净亏损' : now.profit >= p.target ? '已达到目标' : '尚未达到目标';
  const maxRev = Math.max(...p.projection.map((x) => x.total), 1);

  const notes = [];
  if (p.target <= 0) notes.push('把「目标月净收入」设为大于 0 的数，才能看到达成目标所需时间。');
  if (now.profit < 0) notes.push(`当前每月净亏损 ${yuan(-now.profit)}：月收入 ${yuan(now.total)} 低于固定支出 ${yuan(p.fixed)}。需要把收入提高 ${yuan(-now.profit)}，或先削减固定支出。`);
  if (now.profit >= 0 && now.profit < p.target) notes.push(`距离目标月净收入还差 ${yuan(gap)}。先找出对收入影响最大的那条来源，做一次小幅提价或转化测试，而不是同时改动全部。`);
  if (now.profit >= p.target && p.target > 0) notes.push(`按当前数据已达成目标，超出部分 ${yuan(now.profit - p.target)} 可优先补足现金缓冲。`);
  if (p.now.total > 0 && top && top.share > 0.7) notes.push(`收入集中度偏高：「${esc(top.name)}」占月收入的 ${fmt(top.share * 100, 0)}%。一条渠道波动就可能让现金流承压，值得培育第二条来源。`);
  for (const s of now.list) {
    if (s.revenue === 0) notes.push(`「${esc(s.name)}」目前月收入为 0，先验证是否有人愿意付费，再把它计入增长预测。`);
  }
  if (p.bufferMonths !== null) {
    notes.push(`现金缓冲 ${yuan(p.savings)} 可覆盖约 ${fmt(p.bufferMonths, 1)} 个月固定支出${p.bufferMonths < 3 ? '，低于常见的 3–6 个月安全垫，建议优先补足。' : '。'}`);
  }
  notes.push('预测按给定的月增长率复利计算，未考虑流失、季节性、税费与一次性支出；它只用于比较不同假设，不是收入承诺。');

  return `
    <div class="result-banner tone-${tone}"><span class="pill pill-${tone}">${pill}</span><h3>当前月净收入 ${yuan(now.profit)}</h3><p>月收入 ${yuan(now.total)} − 固定支出 ${yuan(p.fixed)}。${p.target > 0 ? `目标 ${yuan(p.target)}，完成度 ${fmt(progress, 0)}%。` : ''}</p></div>
    <div class="result-block">
      <div class="progress-row"><div class="bar bar-lg"><span style="width:${progress}%"></span></div><em>${fmt(progress, 0)}%</em></div>
    </div>
    <div class="stat-grid four">
      <div class="stat"><span>月总收入</span><strong>${yuan(now.total)}</strong><small>${now.list.length} 条收入来源</small></div>
      <div class="stat"><span>${gap > 0 ? '距离目标还差' : '超出目标'}</span><strong>${yuan(Math.abs(gap))}</strong><small>目标 ${yuan(p.target)} / 月</small></div>
      <div class="stat"><span>盈亏平衡月收入</span><strong>${yuan(p.fixed)}</strong><small>${now.profit < 0 ? `还差 ${yuan(-now.profit)}` : '已越过盈亏平衡'}</small></div>
      <div class="stat"><span>到达目标</span><strong>${p.hitMonth === 0 ? '已达成' : p.hitMonth ? `约第 ${p.hitMonth} 个月` : '60 个月内未达成'}</strong><small>按当前增长率滚动估算</small></div>
    </div>
    <div class="result-block">
      <h4>收入结构</h4>
      <div class="dim-list">
        ${p.shares
          .map(
            (s) => `<div class="dim-row"><div class="dim-head"><span>${esc(s.name)}</span><strong>${yuan(s.revenue)} · ${fmt(s.share * 100, 0)}%</strong></div><div class="bar"><span style="width:${clamp(s.share * 100, 0, 100)}%"></span></div></div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="result-block">
      <h4>未来 6 个月滚动估算</h4>
      <div class="table-wrap"><table class="result-table">
        <thead><tr><th>月份</th><th>月收入</th><th>固定支出</th><th>月净收入</th></tr></thead>
        <tbody>
          ${p.projection
            .map(
              (row, m) => `<tr${m === p.hitMonth ? ' class="is-highlight"' : ''}><td>${m === 0 ? '当前' : `第 ${m} 个月`}${m === p.hitMonth ? ' <em class="tier-name">达标</em>' : ''}</td><td>${yuan(row.total)}<span class="cell-bar" style="width:${clamp((row.total / maxRev) * 100, 0, 100)}%"></span></td><td>${yuan(p.fixed)}</td><td class="${row.profit < 0 ? 'neg' : ''}">${yuan(row.profit)}</td></tr>`,
            )
            .join('')}
        </tbody>
      </table></div>
    </div>
    <div class="result-block">
      <h4>提醒</h4>
      <ul class="result-list">${listText(notes)}</ul>
    </div>`;
}

/* ------------------------------------------------------------------ */
/* 06 · Launch checklist                                               */
/* ------------------------------------------------------------------ */

const LAUNCH_PHASES = [
  {
    id: 'before',
    name: '发布前 2–4 周',
    en: 'Prepare',
    items: [
      { id: 'b1', text: '能用一句话说清「为谁解决什么问题」，并让三位陌生人复述出来' },
      { id: 'b2', text: '核心流程从头到尾走通，至少 3 位真实用户亲手试用过' },
      { id: 'b3', text: '销售页写明价格、交付内容、适用对象、常见问题与退款说明' },
      { id: 'b4', text: '用真实小额交易测试支付链路，并确认失败、退款与对账流程' },
      { id: 'b5', text: '准备好 3–5 条真实用户反馈或具体使用场景素材（不夸大、不虚构）' },
      { id: 'b6', text: '列出 30 位最可能感兴趣的具体人选，以及 3 个允许分享的社区' },
    ],
  },
  {
    id: 'eve',
    name: '发布前 1–2 天',
    en: 'Warm up',
    items: [
      { id: 'e1', text: '在手机与桌面端检查页面加载、排版、错别字与失效链接' },
      { id: 'e2', text: '写好发布文案：为什么做、解决什么、价格、链接与首发说明' },
      { id: 'e3', text: '确认数据统计可用：访问、关键转化与来源渠道都能看到' },
      { id: 'e4', text: '准备好客服邮箱或表单，以及常见问题的回复模板' },
      { id: 'e5', text: '确认邮件、文件下载与支付失败时的回退方案' },
    ],
  },
  {
    id: 'day',
    name: '发布当天',
    en: 'Launch day',
    items: [
      { id: 'd1', text: '先一对一通知最可能购买的 30 位名单，而不是只在群里丢链接' },
      { id: 'd2', text: '在 2–3 个社区发布，提前读过版规并在社区里真诚参与讨论' },
      { id: 'd3', text: '发布公告文章或动态，讲清「为什么做」而不只是贴购买链接' },
      { id: 'd4', text: '全天保持响应，记录每一个问题、卡点与付款失败案例' },
      { id: 'd5', text: '只盯 3 个指标：访问、关键转化、实际付款，不被浏览量牵着走' },
    ],
  },
  {
    id: 'after',
    name: '发布后 1 周',
    en: 'Follow through',
    items: [
      { id: 'a1', text: '给试用未购买的人发一封简短跟进，询问卡在哪一步' },
      { id: 'a2', text: '把高频问题补进销售页 FAQ 与产品引导' },
      { id: 'a3', text: '计算真实转化率，与发布前的假设逐项对比' },
      { id: 'a4', text: '写一页复盘：什么有效、什么无效、下一轮只改哪一件事' },
      { id: 'a5', text: '感谢早期用户，邀请真实反馈或推荐（不诱导虚假好评）' },
    ],
  },
];

const LAUNCH_TOTAL = LAUNCH_PHASES.reduce((sum, ph) => sum + ph.items.length, 0);

const launchDefaults = () => ({ date: '', checked: {} });

function launchResult(state) {
  const checked = state.checked || {};
  const done = LAUNCH_PHASES.reduce((sum, ph) => sum + ph.items.filter((it) => checked[it.id]).length, 0);
  const percent = Math.round((done / LAUNCH_TOTAL) * 100);
  let countdown = '填写发布日期后，这里会显示倒计时';
  let countdownTone = 'neutral';
  if (state.date) {
    const target = new Date(`${state.date}T00:00:00`);
    if (!Number.isNaN(target.getTime())) {
      const today = new Date();
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const diff = Math.round((target - start) / 86400000);
      if (diff > 0) {
        countdown = `距离发布还有 ${diff} 天`;
        countdownTone = diff <= 3 ? 'mid' : 'good';
      } else if (diff === 0) {
        countdown = '就是今天发布，保持专注、及时响应';
        countdownTone = 'good';
      } else {
        countdown = `已发布 ${Math.abs(diff)} 天，继续完成复盘`;
        countdownTone = 'mid';
      }
    }
  }
  const nextItems = [];
  for (const ph of LAUNCH_PHASES) {
    for (const it of ph.items) {
      if (!checked[it.id]) nextItems.push({ ...it, phase: ph.name });
    }
  }
  const tone = percent === 100 ? 'good' : percent >= 50 ? 'mid' : 'neutral';
  return `
    <div class="score-hero tone-${tone === 'neutral' ? 'low' : tone}">
      <div class="score-ring" style="--score:${percent}"><div class="score-ring-in"><strong>${percent}%</strong><span>${done} / ${LAUNCH_TOTAL}</span></div></div>
      <div class="score-copy"><span class="pill pill-${countdownTone}">${esc(countdown)}</span><h3>${percent === 100 ? '清单全部完成' : `已完成 ${done} 项，还有 ${LAUNCH_TOTAL - done} 项`}</h3><p>${percent === 100 ? '把复盘结论变成下一轮行动，然后给自己留一天休息。' : '不必追求全部打勾：优先完成与支付、承诺和真实用户相关的条目。'}</p></div>
    </div>
    <div class="result-block">
      <h4>各阶段进度</h4>
      <div class="dim-list">
        ${LAUNCH_PHASES.map((ph) => {
          const n = ph.items.filter((it) => checked[it.id]).length;
          const pctDone = Math.round((n / ph.items.length) * 100);
          return `<div class="dim-row"><div class="dim-head"><span>${ph.name}</span><strong>${n} / ${ph.items.length}</strong></div><div class="bar"><span style="width:${pctDone}%"></span></div></div>`;
        }).join('')}
      </div>
    </div>
    ${
      nextItems.length
        ? `<div class="result-block"><h4>接下来最值得做的 ${Math.min(3, nextItems.length)} 件事</h4><ol class="next-list">${nextItems
            .slice(0, 3)
            .map((it) => `<li><span class="next-phase">${it.phase}</span>${esc(it.text)}</li>`)
            .join('')}</ol></div>`
        : `<div class="result-block"><p class="result-lead">全部 ${LAUNCH_TOTAL} 项已完成。建议把「什么有效、什么无效、下一轮只改哪一件事」写进复盘文档。</p></div>`
    }
    <p class="result-foot">清单是通用提醒，不替代法律、税务或支付合规方面的专业意见。进度保存在当前浏览器，清除站点数据后会丢失。</p>`;
}

/* ------------------------------------------------------------------ */
/* 07 · Creator weekly workbench                                       */
/* ------------------------------------------------------------------ */

const weeklyDefaults = () => ({
  oneThing: '',
  totalHours: 20,
  tasks: [
    { text: '', hours: 3 },
    { text: '', hours: 2 },
    { text: '', hours: 1 },
  ],
  commHours: 4,
  opsHours: 2,
  reflect: { main: false, feedback: false, review: false },
});

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五'];
const REFLECT_ITEMS = [
  ['main', '每天先推进了最重要的一件事'],
  ['feedback', '记录了至少一条来自真实用户或读者的反馈'],
  ['review', '周五回顾了时间去向，并决定下周要调整什么'],
];

function weeklyPlan(state) {
  const total = Math.max(0, round1(num(state.totalHours, 0)));
  const comm = Math.max(0, round1(num(state.commHours, 0)));
  const ops = Math.max(0, round1(num(state.opsHours, 0)));
  const tasks = (state.tasks || []).map((t, i) => ({
    text: String(t.text || '').trim() || `优先任务 ${i + 1}`,
    named: Boolean(String(t.text || '').trim()),
    hours: Math.max(0, round1(num(t.hours, 0))),
  }));
  const taskHours = round1(tasks.reduce((s, t) => s + t.hours, 0));
  const focusHours = round1(total - comm - ops);
  const remaining = round1(focusHours - taskHours);
  const deepRatio = total > 0 ? focusHours / total : 0;
  const overheadRatio = total > 0 ? (comm + ops) / total : 0;
  let status = 'ok';
  if (total <= 0) status = 'empty';
  else if (focusHours <= 0) status = 'blocked';
  else if (remaining < 0) status = 'over';
  else if (remaining / total < 0.15) status = 'tight';
  return { total, comm, ops, tasks, taskHours, focusHours, remaining, deepRatio, overheadRatio, status };
}

function weeklyPlanDays(p) {
  const days = WEEK_DAYS.map((d) => ({ day: d, hours: 0, items: [] }));
  if (p.status === 'empty' || p.status === 'blocked' || p.focusHours <= 0) return days;
  const active = p.tasks.filter((t) => t.hours > 0);
  if (!active.length) return days;
  const workHours = Math.min(p.taskHours, p.focusHours);
  const perDay = workHours / 5;
  const queue = active.map((t) => ({ ...t, left: t.hours }));
  let qi = 0;
  for (const d of days) {
    let room = Math.min(perDay, workHours - days.reduce((s, x) => s + x.hours, 0));
    // Fixed per-day target; the last days absorb rounding differences.
    while (room > 1e-9 && qi < queue.length) {
      const item = queue[qi];
      if (!item || item.left <= 1e-9) {
        qi += 1;
        continue;
      }
      const used = Math.min(item.left, room);
      item.left = round1(item.left - used);
      room = round1(room - used);
      d.hours = round1(d.hours + used);
      const label = item.named ? item.text : '推进最重要的一件事';
      if (!d.items.some((x) => x.text === label)) d.items.push({ text: label, hours: 0 });
      const target = d.items.find((x) => x.text === label);
      target.hours = round1(target.hours + used);
      if (item.left <= 1e-9) qi += 1;
    }
  }
  // Any leftover hours (rounding or overloaded capacity) are marked as spill.
  const assigned = round1(days.reduce((s, d) => s + d.hours, 0));
  if (assigned < round1(workHours)) days[days.length - 1].hours = round1(days[days.length - 1].hours + (round1(workHours) - assigned));
  return days;
}

function weeklyResult(state) {
  const p = weeklyPlan(state);
  if (p.status === 'empty') {
    return emptyResult('先填写本周可投入的小时数，工作台会帮你把时间分配到优先任务、用户沟通与运营维护上。');
  }
  const days = weeklyPlanDays(p);
  const statusMap = {
    ok: { tone: 'good', pill: '节奏可持续' },
    tight: { tone: 'mid', pill: '排得很满' },
    over: { tone: 'low', pill: '时间超载' },
    blocked: { tone: 'low', pill: '没有创造时间' },
  };
  const st = statusMap[p.status];
  const maxScale = Math.max(p.total, p.taskHours + p.comm + p.ops, 1);
  const segments = [
    { label: '优先任务', value: p.taskHours, cls: 'seg-task' },
    { label: '用户沟通', value: p.comm, cls: 'seg-comm' },
    { label: '运营维护', value: p.ops, cls: 'seg-ops' },
  ];
  if (p.remaining > 0) segments.push({ label: '余量 / 缓冲', value: p.remaining, cls: 'seg-buffer' });

  const headline =
    p.status === 'over'
      ? `超载 ${round1(-p.remaining)} 小时，需要做减法`
      : p.status === 'blocked'
        ? '沟通与运营占满了全部时间'
        : p.status === 'tight'
          ? '优先任务能放下，但几乎没有缓冲'
          : `优先任务之外还有 ${p.remaining} 小时余量`;

  const advice = [];
  if (p.status === 'over') {
    const lowest = [...p.tasks].reverse().find((t) => t.hours > 0);
    if (lowest) advice.push(`先减少或延后「${lowest.named ? lowest.text : '优先级最低的任务'}」（${lowest.hours} 小时）：去掉它后${lowest.hours >= -p.remaining ? '基本回到可执行范围' : `仍超载 ${round1(-p.remaining - lowest.hours)} 小时`}。`);
    advice.push('把沟通集中到每天固定的 1–2 个时段，运营维护设定上限；不要用延长工作时间来解决排期问题。');
  } else if (p.status === 'tight') {
    advice.push('缓冲不足总时间的 15%：把一件非核心任务延后一周，或每天少排 30–60 分钟，留给临时状况与恢复。');
  } else if (p.status === 'blocked') {
    advice.push('用户沟通和运营维护已经吞掉全部可用时间。检查哪些沟通可以模板化、哪些维护可以暂停或自动化。');
  } else {
    advice.push(`还有 ${p.remaining} 小时余量：优先留作缓冲和复盘，不要立刻塞满；如果连续两周都有余量，可以考虑多接一个用户访谈或开始一个小实验。`);
  }
  if (p.overheadRatio > 0.6) advice.push(`沟通与运营合计占 ${fmt(p.overheadRatio * 100, 0)}%，超过总时间的一半，考虑设定固定答疑时段或模板化回复。`);
  if (!state.oneThing || !state.oneThing.trim()) advice.push('还没有写下「本周最重要的一件事」。先写一句可验证的结果，再检查三件优先任务是否真的服务于它。');
  if (!p.tasks.some((t) => t.named && t.hours > 0)) advice.push('优先任务还没填写：写下具体动作与预计小时，而不是「做产品」「推广」这类笼统目标。');
  const unnamedOver = p.tasks.filter((t) => !t.named && t.hours > 0).length;
  if (unnamedOver) advice.push(`有 ${unnamedOver} 项优先任务还是占位符，建议改成具体到交付物的描述，例如「写完并发布定价页」。`);
  if (p.comm + p.ops > 0 && p.overheadRatio <= 0.6) advice.push('把用户沟通放进日程，而不是等有空才做；早期用户的反馈往往比多写两小时代码更值钱。');

  const reflectDone = REFLECT_ITEMS.filter(([key]) => state.reflect && state.reflect[key]).length;

  return `
    <div class="result-banner tone-${st.tone}"><span class="pill pill-${st.tone}">${st.pill}</span><h3>${headline}</h3><p>总时间 ${p.total} h= 优先任务 ${p.taskHours} h + 沟通 ${p.comm} h + 运营 ${p.ops} h + ${p.remaining >= 0 ? `余量 ${p.remaining} h` : `超载 ${round1(-p.remaining)} h`}。</p></div>
    ${state.oneThing && state.oneThing.trim() ? `<p class="result-context">本周最重要的一件事：<strong>${esc(state.oneThing.trim())}</strong></p>` : ''}
    <div class="stat-grid four">
      <div class="stat"><span>可支配深度时间</span><strong>${p.focusHours > 0 ? `${p.focusHours} h` : '0 h'}</strong><small>总时间 − 沟通 − 运营，占 ${fmt(clamp(p.deepRatio * 100, 0, 100), 0)}%</small></div>
      <div class="stat"><span>优先任务需求</span><strong>${p.taskHours} h</strong><small>${p.tasks.filter((t) => t.hours > 0).length} 项有预估的任务</small></div>
      <div class="stat"><span>${p.remaining >= 0 ? '余量 / 缓冲' : '超载'}</span><strong>${p.remaining >= 0 ? `${p.remaining} h` : `−${round1(-p.remaining)} h`}</strong><small>${p.remaining >= 0 ? '建议至少留出总时间的 15%' : '需要砍任务或降低范围'}</small></div>
      <div class="stat"><span>周五复盘</span><strong>${reflectDone} / 3</strong><small>勾选左侧复盘项即可更新</small></div>
    </div>
    <div class="result-block">
      <h4>时间预算分布</h4>
      <div class="seg-bar" role="img" aria-label="时间预算分布">
        ${segments
          .filter((s) => s.value > 0)
          .map((s) => `<span class="${s.cls}" style="width:${(s.value / maxScale) * 100}%" title="${s.label} ${s.value} 小时"></span>`)
          .join('')}
      </div>
      <div class="seg-legend">
        ${segments
          .filter((s) => s.value > 0)
          .map((s) => `<span><i class="${s.cls}"></i>${s.label} <strong>${s.value} h</strong></span>`)
          .join('')}
      </div>
    </div>
    <div class="result-block">
      <h4>建议的五天节奏</h4>
      ${
        days.some((d) => d.hours > 0)
          ? `<div class="day-list">${days
              .map(
                (d) => `<div class="day-row"><span class="day-tag">${d.day}</span><div class="day-body"><strong>${d.hours > 0 ? `深度工作 ${d.hours} 小时` : '不排深度工作'}</strong><p>${d.items.length ? d.items.map((it) => `${esc(it.text)}（${it.hours}h）`).join(' + ') : '处理沟通、运营与收尾，或留白恢复'}</p></div></div>`,
              )
              .join('')}</div>`
          : `<p class="result-lead">给优先任务填上大于 0 的预计小时，并确保有可支配的深度时间，这里会给出周一到周五的安排建议。</p>`
      }
    </div>
    <div class="result-block">
      <h4>节奏提醒</h4>
      <ul class="result-list">${listText(advice)}</ul>
    </div>
    <p class="result-foot">时间是预算，不是承诺。把每天第一个深度时段留给最重要的事；如果连续两周超载，需要调整的是承诺范围，而不是意志力。</p>`;
}

/* ------------------------------------------------------------------ */
/* Tool definitions                                                    */
/* ------------------------------------------------------------------ */

const defs = {
  'idea-evaluator': {
    defaults: () => ({
      idea: '',
      audience: '',
      problem: '',
      solution: '',
      pain: '3',
      pay: '3',
      reach: '3',
      unfair: '3',
      evidence: '2',
      cost: '3',
    }),
    form: (s) => `
      ${sectionTitle('01', '描述你的想法', '只需一句话')}
      <div class="field-grid two">
        ${field('想法名称（可选）', 'f-idea', textInput({ id: 'f-idea', field: 'idea', value: s.idea, placeholder: '例如：给独立设计师的报价与合同工具' }))}
        ${field('目标用户', 'f-audience', textInput({ id: 'f-audience', field: 'audience', value: s.audience, placeholder: '越具体越好，例如：接海外客户的自由设计师' }))}
      </div>
      ${field('你想解决的问题', 'f-problem', textInput({ id: 'f-problem', field: 'problem', value: s.problem, placeholder: '他们现在遇到了什么麻烦？怎么解决的？' }))}
      ${field('你的解决方案（一句话）', 'f-solution', textInput({ id: 'f-solution', field: 'solution', value: s.solution, placeholder: '例如：三分钟生成可直接发给客户的报价与合同' }))}
      ${sectionTitle('02', '按最近 30 天的真实情况打分', '不确定就选中间值')}
      <div class="field-grid two">
        ${IDEA_DIMS.map((d) => field(d.label, `f-${d.key}`, selectEl({ id: `f-${d.key}`, field: d.key, value: s[d.key], options: d.options }))).join('')}
      </div>
      ${formFoot()}`,
    result: (s) => ideaResult(s),
  },

  'validation-planner': {
    defaults: () => ({
      idea: '',
      audience: '',
      assumption: '',
      channel: 'communities',
      days: 7,
      targetPeople: 15,
      price: 199,
    }),
    form: (s) => `
      ${sectionTitle('01', '你要验证什么', '一次只验证最关键的一条假设')}
      ${field('产品想法', 'f-idea', textInput({ id: 'f-idea', field: 'idea', value: s.idea, placeholder: '例如：自动整理客户反馈的周报工具' }))}
      <div class="field-grid two">
        ${field('目标用户', 'f-audience', textInput({ id: 'f-audience', field: 'audience', value: s.audience, placeholder: '例如：有 5–20 位客户的独立顾问' }))}
        ${field('核心假设', 'f-assumption', textInput({ id: 'f-assumption', field: 'assumption', value: s.assumption, placeholder: '例如：愿意每月付 199 元节省整理时间' }), '写成「谁会为什麼结果付多少钱」。')}
      </div>
      <div class="field-grid two">
        ${field('首选触达渠道', 'f-channel', selectEl({ id: 'f-channel', field: 'channel', value: s.channel || 'communities', options: [['existing', '已有关系与联系人'], ['communities', '垂直社区与社群'], ['direct', '冷启动一对一触达'], ['content', '搜索与内容渠道']] }))}
        ${field('计划接触人数', 'f-people', textInput({ id: 'f-people', field: 'targetPeople', value: s.targetPeople, type: 'number', min: 3, max: 500, step: 1 }), '3–500 人；人数越多，每日行动量越高。')}
      </div>
      <div class="field-grid two">
        ${field('验证周期', 'f-days', `<span class="input-unit">${textInput({ id: 'f-days', field: 'days', value: s.days, type: 'number', min: 1, max: 60, step: 1 })}<span class="input-unit-suffix">天</span></span>`, '建议 7–14 天，太长容易拖延。')}
        ${field('计划售价', 'f-price', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-price', field: 'price', value: s.price, type: 'number', min: 1, max: 1000000, step: 1 })}</span>`, '用于预售邀约与购买意愿测试。')}
      </div>
      ${formFoot()}`,
    result: (s) => validationResult(s),
  },

  'mvp-planner': {
    defaults: mvpDefaults,
    normalize: (s) => ({
      ...mvpDefaults(),
      ...s,
      features: Array.isArray(s.features) && s.features.length ? s.features.map((f) => ({ name: String(f.name || ''), hours: Math.max(0, num(f.hours, 0)), core: !!f.core })) : mvpDefaults().features,
    }),
    form: (s) => `
      ${sectionTitle('01', '列出候选功能', '示例可覆盖，也可删除')}
      <div class="feature-table" data-mvp-rows>${mvpRows(s)}</div>
      ${sectionTitle('02', '你的时间与期限')}
      <div class="field-grid three">
        ${field('每周可投入', 'f-hpw', `<span class="input-unit">${textInput({ id: 'f-hpw', field: 'hoursPerWeek', value: s.hoursPerWeek, type: 'number', min: 1, max: 168, step: 1 })}<span class="input-unit-suffix">小时</span></span>`)}
        ${field('目标上线周期', 'f-weeks', `<span class="input-unit">${textInput({ id: 'f-weeks', field: 'weeks', value: s.weeks, type: 'number', min: 1, max: 104, step: 1 })}<span class="input-unit-suffix">周</span></span>`)}
        ${field('预留缓冲', 'f-buffer', selectEl({ id: 'f-buffer', field: 'buffer', value: String(s.buffer), options: [[20, '20% · 比较紧'], [30, '30% · 推荐'], [40, '40% · 较稳妥'], [50, '50% · 新手友好']] }))}
      </div>
      ${formFoot()}`,
    result: (s) => mvpResult(s),
    onInput: (e, state) => {
      const el = e.target;
      if (!el.dataset || !el.dataset.mvp) return false;
      const i = Number(el.dataset.index);
      const row = state.features[i];
      if (!row) return false;
      if (el.type === 'checkbox') row.core = el.checked;
      else if (el.dataset.mvp === 'hours') row.hours = clamp(num(el.value, 0), 0, 2000);
      else row.name = el.value;
      return true;
    },
    onClick: (e, state, ctx) => {
      const add = e.target.closest('[data-mvp-add]');
      if (add) {
        if (state.features.length >= 20) return;
        state.features.push({ name: '', hours: 4, core: false });
        ctx.rows();
        return;
      }
      const rm = e.target.closest('[data-mvp-remove]');
      if (rm) {
        state.features.splice(Number(rm.dataset.mvpRemove), 1);
        ctx.rows();
      }
    },
    rerenderRows: (root, state) => {
      const box = root.querySelector('[data-mvp-rows]');
      if (box) box.innerHTML = mvpRows(state);
    },
  },

  'pricing-calculator': {
    defaults: pricingDefaults,
    form: (s) => `
      ${sectionTitle('01', '目标与定价')}
      <div class="field-grid two">
        ${field('当前预期售价', 'f-price', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-price', field: 'price', value: s.price, type: 'number', min: 0, max: 10000000, step: 1 })}</span>`, '你打算标在销售页上的价格。')}
        ${field('目标月净收入', 'f-target', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-target', field: 'targetIncome', value: s.targetIncome, type: 'number', min: 0, max: 100000000, step: 100 })}</span>`, '扣除费率后，希望每月实际留下的金额。')}
      </div>
      ${field('预期月销量', 'f-sales', `<span class="input-unit">${textInput({ id: 'f-sales', field: 'monthlySales', value: s.monthlySales, type: 'number', min: 0, max: 1000000, step: 1 })}<span class="input-unit-suffix">份 / 月</span></span>`, '宁可按保守估计填写；填写 0 将无法反推建议定价。')}
      ${sectionTitle('02', '成本与费率')}
      <div class="field-grid two">
        ${field('平台抽成', 'f-platform', `<span class="input-unit">${textInput({ id: 'f-platform', field: 'platformFee', value: s.platformFee, type: 'number', min: 0, max: 100, step: 0.1 })}<span class="input-unit-suffix">%</span></span>`)}
        ${field('支付通道费率', 'f-payment', `<span class="input-unit">${textInput({ id: 'f-payment', field: 'paymentFee', value: s.paymentFee, type: 'number', min: 0, max: 100, step: 0.1 })}<span class="input-unit-suffix">%</span></span>`, '不含每笔固定费用。')}
        ${field('每笔固定费用', 'f-fixed', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-fixed', field: 'fixedFee', value: s.fixedFee, type: 'number', min: 0, max: 1000, step: 0.1 })}</span>`, '例如每笔 ¥0.30 的支付固定费。')}
        ${field('税费预留', 'f-tax', `<span class="input-unit">${textInput({ id: 'f-tax', field: 'taxPct', value: s.taxPct, type: 'number', min: 0, max: 100, step: 0.5 })}<span class="input-unit-suffix">%</span></span>`, '按你的实际税负估算，不确定时先填 0 并咨询专业人士。')}
        ${field('退款与坏账计提', 'f-refund', `<span class="input-unit">${textInput({ id: 'f-refund', field: 'refundPct', value: s.refundPct, type: 'number', min: 0, max: 100, step: 0.5 })}<span class="input-unit-suffix">%</span></span>`, '数字产品常见的退款与争议比例。')}
      </div>
      ${sectionTitle('03', '前期时间投入')}
      <div class="field-grid two">
        ${field('制作总投入', 'f-hours', `<span class="input-unit">${textInput({ id: 'f-hours', field: 'hours', value: s.hours, type: 'number', min: 0, max: 100000, step: 1 })}<span class="input-unit-suffix">小时</span></span>`, '含内容制作、页面、上架与测试。')}
        ${field('回本观察期', 'f-months', `<span class="input-unit">${textInput({ id: 'f-months', field: 'months', value: s.months, type: 'number', min: 1, max: 36, step: 1 })}<span class="input-unit-suffix">个月</span></span>`)}
      </div>
      ${formFoot()}`,
    result: (s) => pricingResult(s),
  },

  'income-model': {
    defaults: incomeDefaults,
    normalize: (s) => {
      const base = incomeDefaults();
      const streams = Array.isArray(s.streams) && s.streams.length ? s.streams.slice(0, 4).map((x) => ({ name: String(x.name || ''), price: Math.max(0, num(x.price, 0)), units: Math.max(0, num(x.units, 0)), growth: clamp(num(x.growth, 0), -50, 100) })) : base.streams;
      return { ...base, ...s, streams };
    },
    form: (s) => `
      ${sectionTitle('01', '收入来源', '最多 4 条，可增删')}
      <div class="income-table" data-inc-rows>${incomeRows(s)}</div>
      ${sectionTitle('02', '支出、缓冲与目标')}
      <div class="field-grid three">
        ${field('每月固定支出', 'f-fixedcosts', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-fixedcosts', field: 'fixedCosts', value: s.fixedCosts, type: 'number', min: 0, max: 10000000, step: 50 })}</span>`, '软件订阅、服务器、外包等。')}
        ${field('目标月净收入', 'f-target', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-target', field: 'target', value: s.target, type: 'number', min: 0, max: 100000000, step: 500 })}</span>`, '扣除固定支出后，每月想留下的钱。')}
        ${field('现金缓冲', 'f-savings', `<span class="input-unit"><span class="input-unit-prefix">¥</span>${textInput({ id: 'f-savings', field: 'savings', value: s.savings, type: 'number', min: 0, max: 100000000, step: 1000 })}</span>`, '可动用的存款或备用金。')}
      </div>
      ${formFoot()}`,
    result: (s) => incomeResult(s),
    onInput: (e, state) => {
      const el = e.target;
      if (!el.dataset || !el.dataset.inc) return false;
      const i = Number(el.dataset.index);
      const row = state.streams[i];
      if (!row) return false;
      const key = el.dataset.inc;
      if (key === 'name') row.name = el.value;
      else if (key === 'growth') row.growth = clamp(num(el.value, 0), -50, 100);
      else if (key === 'units') row.units = clamp(num(el.value, 0), 0, 1000000);
      else row.price = clamp(num(el.value, 0), 0, 100000000);
      return true;
    },
    onClick: (e, state, ctx) => {
      const add = e.target.closest('[data-inc-add]');
      if (add) {
        if (state.streams.length >= 4) return;
        state.streams.push({ name: '', price: 100, units: 1, growth: 0 });
        ctx.rows();
        return;
      }
      const rm = e.target.closest('[data-inc-remove]');
      if (rm) {
        if (state.streams.length <= 1) return;
        state.streams.splice(Number(rm.dataset.incRemove), 1);
        ctx.rows();
      }
    },
    rerenderRows: (root, state) => {
      const box = root.querySelector('[data-inc-rows]');
      if (box) box.innerHTML = incomeRows(state);
    },
  },

  'launch-checklist': {
    defaults: launchDefaults,
    normalize: (s) => ({ date: typeof s.date === 'string' ? s.date : '', checked: s.checked && typeof s.checked === 'object' ? s.checked : {} }),
    form: (s) => {
      const checked = s.checked || {};
      return `
      ${sectionTitle('01', '计划发布日期', '可选，仅用于倒计时')}
      <div class="launch-date-row">
        ${field('计划发布日', 'f-launch-date', textInput({ id: 'f-launch-date', field: 'date', value: s.date || '', type: 'date' }))}
        <p class="field-hint">先浏览全部条目，挑出真正适用于你这次发布的，不适用可以跳过。</p>
      </div>
      ${LAUNCH_PHASES.map(
        (ph, idx) => `<fieldset class="launch-phase">
          <legend><span class="step-label">0${idx + 1}</span><span class="launch-phase-name">${ph.name}</span><span class="launch-phase-count" data-phase-count="${ph.id}">${ph.items.filter((it) => checked[it.id]).length}/${ph.items.length}</span></legend>
          <div class="check-list">${ph.items
            .map(
              (it) => `<label class="check-item"><input type="checkbox" data-launch-item="${it.id}" ${checked[it.id] ? 'checked' : ''}><span class="check-box" aria-hidden="true">${icon('check', { size: 13 })}</span><span class="check-text">${it.text}</span></label>`,
            )
            .join('')}</div>
        </fieldset>`,
      ).join('')}
      ${formFoot()}`;
    },
    result: (s) => launchResult(s),
    onInput: (e, state, root) => {
      const el = e.target;
      if (el.dataset && el.dataset.launchItem) {
        if (state.checked[el.dataset.launchItem] === el.checked) return false;
        state.checked[el.dataset.launchItem] = el.checked;
        const label = el.closest('.check-item');
        if (label) label.classList.toggle('is-checked', el.checked);
        updateLaunchPhaseCounts(root, state);
        return true;
      }
      if (el.dataset && el.dataset.field === 'date') {
        state.date = el.value;
        return true;
      }
      return false;
    },
    onMount: (root, state) => {
      // Reflect persisted checkbox state on labels (in case the browser restored form values).
      root.querySelectorAll('[data-launch-item]').forEach((el) => {
        const label = el.closest('.check-item');
        if (label) label.classList.toggle('is-checked', el.checked);
      });
      updateLaunchPhaseCounts(root, state);
    },
  },

  'weekly-workbench': {
    defaults: weeklyDefaults,
    normalize: (s) => {
      const base = weeklyDefaults();
      const tasks = Array.isArray(s.tasks) && s.tasks.length === 3 ? s.tasks.map((t) => ({ text: String(t.text || ''), hours: Math.max(0, num(t.hours, 0)) })) : base.tasks;
      return { ...base, ...s, tasks, reflect: { ...base.reflect, ...(s.reflect || {}) } };
    },
    form: (s) => `
      ${sectionTitle('01', '本周焦点', '先定方向，再排时间')}
      ${field('本周最重要的一件事', 'f-onething', textInput({ id: 'f-onething', field: 'oneThing', value: s.oneThing, placeholder: '例如：完成定价页并收到 3 笔预售' }), '写成一件可验证结果的事，而不是「努力工作」。')}
      ${field('本周可投入总时间', 'f-totalhours', `<span class="input-unit">${textInput({ id: 'f-totalhours', field: 'totalHours', value: s.totalHours, type: 'number', min: 0, max: 120, step: 1 })}<span class="input-unit-suffix">小时</span></span>`, '只算真正能用于工作的时间，别按「理论上醒着的时间」填。')}
      ${sectionTitle('02', '三件优先任务', '为每件任务估个时长')}
      <div class="task-table">
        ${s.tasks
          .map(
            (t, i) => `<div class="task-row">
              <span class="task-num">${i + 1}</span>
              <input class="field-input" type="text" id="wk-task-${i}" data-task="text" data-index="${i}" value="${esc(t.text || '')}" placeholder="${i === 0 ? '例如：写完销售页首屏与定价区' : i === 1 ? '例如：联系 10 位潜在用户' : '例如：整理常见问题模板'}" aria-label="优先任务 ${i + 1}" autocomplete="off">
              <span class="input-unit"><input class="field-input" type="number" id="wk-hours-${i}" data-task="hours" data-index="${i}" value="${esc(t.hours)}" min="0" max="80" step="0.5" inputmode="decimal" aria-label="优先任务 ${i + 1} 预计小时"><span class="input-unit-suffix">小时</span></span>
            </div>`,
          )
          .join('')}
      </div>
      ${sectionTitle('03', '沟通与运营', '别忘了这些隐形时间')}
      <div class="field-grid two">
        ${field('用户沟通与反馈', 'f-comm', `<span class="input-unit">${textInput({ id: 'f-comm', field: 'commHours', value: s.commHours, type: 'number', min: 0, max: 120, step: 0.5 })}<span class="input-unit-suffix">小时</span></span>`, '客服、访谈、社群与私信。')}
        ${field('运营与维护', 'f-ops', `<span class="input-unit">${textInput({ id: 'f-ops', field: 'opsHours', value: s.opsHours, type: 'number', min: 0, max: 120, step: 0.5 })}<span class="input-unit-suffix">小时</span></span>`, '记账、修 bug、内容排版、行政。')}
      </div>
      ${sectionTitle('04', '周五复盘', '做完再勾')}
      <div class="check-list reflect-list">
        ${REFLECT_ITEMS.map(([key, text]) => `<label class="check-item"><input type="checkbox" data-reflect="${key}" ${s.reflect && s.reflect[key] ? 'checked' : ''}><span class="check-box" aria-hidden="true">${icon('check', { size: 13 })}</span><span class="check-text">${text}</span></label>`).join('')}
      </div>
      ${formFoot()}`,
    result: (s) => weeklyResult(s),
    onInput: (e, state) => {
      const el = e.target;
      if (el.dataset && el.dataset.task) {
        const i = Number(el.dataset.index);
        const row = state.tasks[i];
        if (!row) return false;
        if (el.dataset.task === 'hours') row.hours = clamp(num(el.value, 0), 0, 80);
        else row.text = el.value;
        return true;
      }
      if (el.dataset && el.dataset.reflect) {
        if (state.reflect[el.dataset.reflect] === el.checked) return false;
        state.reflect[el.dataset.reflect] = el.checked;
        return true;
      }
      return false;
    },
  },
};

function updateLaunchPhaseCounts(root, state) {
  const checked = state.checked || {};
  for (const ph of LAUNCH_PHASES) {
    const el = root.querySelector(`[data-phase-count="${ph.id}"]`);
    if (el) el.textContent = `${ph.items.filter((it) => checked[it.id]).length}/${ph.items.length}`;
  }
}

function innerMarkup(slug, state) {
  const def = defs[slug];
  return `<form class="tool-form" data-tool-form novalidate>${def.form(state)}</form>
    <aside class="tool-side">
      <div class="tool-output">
        <div class="tool-output-head"><span class="eyebrow">LIVE RESULT</span><span class="tool-output-title">即时结果</span></div>
        <div class="tool-result" data-tool-result aria-live="polite">${def.result(state)}</div>
      </div>
      ${relatedBlock(slug)}
    </aside>`;
}

export function renderTool(slug, state = null) {
  const def = defs[slug];
  if (!def) return '';
  const s = state || def.defaults();
  return `<div class="tool-widget" data-tool-root="${slug}">${innerMarkup(slug, s)}</div>`;
}

/* ------------------------------------------------------------------ */
/* Client mounting                                                     */
/* ------------------------------------------------------------------ */

function loadState(slug) {
  try {
    const raw = window.localStorage.getItem(STORE_PREFIX + slug);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveState(slug, state) {
  try {
    window.localStorage.setItem(STORE_PREFIX + slug, JSON.stringify(state));
  } catch {
    /* storage may be unavailable (private mode); calculations still work */
  }
}

function clearState(slug) {
  try {
    window.localStorage.removeItem(STORE_PREFIX + slug);
  } catch {
    /* ignore */
  }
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
    /* fall through to legacy path */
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

export function mountTool(slug, root) {
  const def = defs[slug];
  if (!def || !root || root.dataset.mounted === '1') return;
  root.dataset.mounted = '1';
  let state = { ...def.defaults(), ...loadState(slug) };
  if (def.normalize) state = def.normalize(state);
  root.innerHTML = innerMarkup(slug, state);
  if (def.onMount) def.onMount(root, state);

  const refresh = () => {
    const box = root.querySelector('[data-tool-result]');
    if (box) box.innerHTML = def.result(state);
  };
  const persist = () => {
    saveState(slug, state);
    refresh();
  };
  const rerenderRows = () => {
    if (def.rerenderRows) def.rerenderRows(root, state);
  };

  const onEdit = (e) => {
    const el = e.target;
    if (!el || !el.dataset) return;
    // Avoid duplicate work when both input & change fire for the same edit.
    if (el.type === 'checkbox' && e.type === 'input') return;
    if (el.dataset.toolField !== undefined) return;
    let changed = false;
    if (el.dataset.field !== undefined) {
      const key = el.dataset.field;
      if (el.dataset.kind === 'number') {
        const lo = el.min !== '' ? num(el.min, -Infinity) : -Infinity;
        const hi = el.max !== '' ? num(el.max, Infinity) : Infinity;
        state[key] = clamp(num(el.value, 0), lo, hi);
      } else {
        state[key] = el.value;
      }
      changed = true;
    }
    if (def.onInput && def.onInput(e, state, root) === true) changed = true;
    if (changed) persist();
  };
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);

  root.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy-target]');
    if (copyBtn) {
      const target = root.querySelector(`#${copyBtn.dataset.copyTarget}`);
      if (target) {
        const ok = await copyText(target.innerText || target.textContent || '');
        const label = copyBtn.querySelector('span');
        if (label) {
          const original = label.textContent;
          label.textContent = ok ? '已复制' : '复制失败';
          window.setTimeout(() => {
            label.textContent = original;
          }, 1800);
        }
      }
      return;
    }
    const resetBtn = e.target.closest('[data-action="tool-reset"]');
    if (resetBtn) {
      if (window.confirm('确定要清空并重置这个工具的全部输入吗？')) {
        clearState(slug);
        state = def.defaults();
        root.innerHTML = innerMarkup(slug, state);
        if (def.onMount) def.onMount(root, state);
        refresh();
        const first = root.querySelector('input, select');
        if (first) first.focus({ preventScroll: true });
      }
      return;
    }
    if (def.onClick) {
      def.onClick(e, state, {
        rows: () => {
          rerenderRows();
          persist();
        },
      });
    }
  });
}
