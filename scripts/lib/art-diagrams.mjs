import {
  C, F, text, lines, para, rect, circle, line, path, arrow, arrowPath, chip, defs, frame, wrapSvg, dots, gridPattern, esc,
} from './art-core.mjs';

function colCard(x, y, w, h, { fill, fill2, num, kicker, title, icon, bullets, proof }) {
  let out = rect(x, y, w, h, { fill, stroke: C.line, rx: 4 });
  out += rect(x, y, w, 6, { fill: fill2, rx: 0 });
  out += text(x + 22, y + 38, num, { size: 13, weight: 700, fill: C.muted, ls: 1.5 });
  out += text(x + 22, y + 66, kicker, { size: 13, weight: 700, fill: fill2 === C.ink ? C.orange : C.green, ls: 1 });
  out += text(x + 22, y + 102, title, { size: 28, weight: 700, font: 'serif' });
  out += icon(x + w - 68, y + 58);
  let by = y + 142;
  bullets.forEach((b, i) => {
    out += circle(x + 28, by - 5, 3.2, { fill: fill2 === C.ink ? C.orange : C.green });
    out += para(x + 40, by, b, w - 62, { size: 14.5, fill: C.ink, lh: 22 });
    by += 24 * Math.max(1, Math.ceil((b.length * 14.5) / (w - 62))) + 11;
  });
  const proofY = y + h - 54;
  out += line(x + 22, proofY - 14, x + w - 22, proofY - 14, { stroke: C.line, sw: 1, dash: '3 4' });
  out += text(x + 22, proofY + 14, proof, { size: 13, weight: 700, fill: fill2 === C.ink ? C.green : C.ink });
  return out;
}

export function ideaToProduct() {
  const body = `
    ${dots(858, 76, 5, 4, 12, 1.8, C.green, 0.55)}
    ${colCard(40, 168, 268, 322, {
      fill: C.cream, fill2: C.ink, num: 'STEP 01', kicker: 'OBSERVE', title: '一个想法', icon: iconBulb,
      bullets: ['你或身边人反复遇到的具体麻烦', '谁最常遇到？多久发生一次？', '他们现在怎么凑合解决？'],
      proof: '证据：真实发生过的故事',
    })}
    ${arrow(310, 330, 338, 330, C.orange, { sw: 2.4 })}
    ${text(324, 316, '验证', { size: 11, fill: C.muted, anchor: 'middle', weight: 600 })}
    ${colCard(342, 168, 268, 322, {
      fill: C.white, fill2: C.orange, num: 'STEP 02', kicker: 'PROTOTYPE', title: '一个原型', icon: iconWire,
      bullets: ['只做解决核心问题的一个步骤', '手绘、表单、人工交付都算', '目标是学习，不是完美'],
      proof: '证据：用户愿意试用',
    })}
    ${arrow(612, 330, 640, 330, C.orange, { sw: 2.4 })}
    ${text(626, 316, '付费', { size: 11, fill: C.muted, anchor: 'middle', weight: 600 })}
    ${colCard(644, 168, 268, 322, {
      fill: C.greenSoft, fill2: C.green, num: 'STEP 03', kicker: 'PRODUCT', title: '一门生意', icon: iconBrowser,
      bullets: ['把有效动作变成可重复的流程', '清晰承诺、定价与交付边界', '持续收集反馈并改进'],
      proof: '证据：有人愿意持续付费',
    })}
    ${rect(40, 506, 872, 42, { fill: C.dark, rx: 3 })}
    ${text(476, 533, '常见误区：把「我觉得好」当成需求；把「上线」当成终点。', { size: 14.5, fill: C.cream, anchor: 'middle', weight: 600 })}
  `;
  return frame({ idx: '01', en: 'IDEA TO PRODUCT', title: '从创意到产品：价值是怎么被创造出来的', subtitle: '不是先做产品再找用户，而是先确认问题，再一步步交付可验证的价值。', body });
}

function iconBulb(x, y) {
  return `${circle(x, y, 24, { fill: C.orangePale, stroke: C.ink, sw: 2 })}${path(`M ${x - 7} ${y + 10} C ${x - 7} ${y + 2}, ${x - 12} ${y - 2}, ${x - 12} ${y - 9} C ${x - 12} ${y - 19}, ${x - 4} ${y - 23}, ${x} ${y - 23} C ${x + 9} ${y - 23}, ${x + 13} ${y - 16}, ${x + 13} ${y - 8} C ${x + 13} ${y - 2}, ${x + 6} ${y + 2}, ${x + 6} ${y + 10} Z`, { fill: C.orange, stroke: C.ink, sw: 1.8 })}${line(x - 6, y + 14, x + 6, y + 14, { stroke: C.ink, sw: 1.8 })}${line(x - 4, y + 18, x + 4, y + 18, { stroke: C.ink, sw: 1.8 })}`;
}
function iconWire(x, y) {
  return `${rect(x - 28, y - 22, 56, 44, { fill: C.orangePale, stroke: C.ink, sw: 2, rx: 3 })}${rect(x - 20, y - 14, 20, 28, { fill: C.white, stroke: C.ink, sw: 1.5, rx: 2 })}${rect(x + 6, y - 14, 14, 10, { fill: C.orange, stroke: C.ink, sw: 1.5, rx: 2 })}${line(x + 6, y + 4, x + 20, y + 4, { stroke: C.ink, sw: 1.5 })}${line(x + 6, y + 10, x + 16, y + 10, { stroke: C.ink, sw: 1.5 })}`;
}
function iconBrowser(x, y) {
  return `${rect(x - 28, y - 22, 56, 44, { fill: C.white, stroke: C.ink, sw: 2, rx: 3 })}${rect(x - 28, y - 22, 56, 12, { fill: C.ink, rx: 3 })}${circle(x - 20, y - 16, 1.8, { fill: C.orange })}${circle(x - 14, y - 16, 1.8, { fill: C.cream })}${path(`M ${x - 10} ${y + 10} L ${x - 2} ${y + 17} L ${x + 13} ${y}`, { stroke: C.green, sw: 3 })}`;
}

export function businessModelCanvas() {
  const boxes = [
    { x: 60, y: 170, w: 160, h: 202, fill: C.cream, en: 'KEY PARTNERS', zh: '关键合作', desc: '工具供应商、设计伙伴、分销与渠道' },
    { x: 230, y: 170, w: 150, h: 96, fill: C.white, en: 'KEY ACTIVITIES', zh: '关键业务', desc: '开发、内容、客服' },
    { x: 230, y: 276, w: 150, h: 96, fill: C.cream, en: 'KEY RESOURCES', zh: '核心资源', desc: '时间、技能与信任' },
    { x: 390, y: 170, w: 180, h: 202, fill: C.orangePale, en: 'VALUE PROPOSITION', zh: '价值主张', desc: '帮谁解决什么具体问题，为什么比替代方案更好' },
    { x: 580, y: 170, w: 150, h: 96, fill: C.cream, en: 'RELATIONSHIPS', zh: '客户关系', desc: '自助购买 + 邮件支持' },
    { x: 580, y: 276, w: 150, h: 96, fill: C.white, en: 'CHANNELS', zh: '渠道通路', desc: '搜索、社区、邮件' },
    { x: 740, y: 170, w: 160, h: 202, fill: C.greenSoft, en: 'CUSTOMER SEGMENTS', zh: '客户细分', desc: '最急需解决该问题的一小群人' },
    { x: 60, y: 382, w: 415, h: 138, fill: C.white, en: 'COST STRUCTURE', zh: '成本结构', desc: '固定工具费、平台手续费、外包费用，以及你投入的时间机会成本' },
    { x: 485, y: 382, w: 415, h: 138, fill: C.greenPale, en: 'REVENUE STREAMS', zh: '收入来源', desc: '一次性购买、订阅、服务费、课程；以及各自对应的交付成本' },
  ];
  let body = '';
  for (const b of boxes) {
    body += rect(b.x, b.y, b.w, b.h, { fill: b.fill, stroke: C.line, rx: 3 });
    body += text(b.x + 14, b.y + 24, b.en, { size: 9.5, weight: 700, fill: C.muted, ls: 1.1 });
    body += text(b.x + 14, b.y + 52, b.zh, { size: b.w > 170 ? 21 : 18, weight: 700, font: 'serif' });
    body += para(b.x + 14, b.y + 78, b.desc, b.w - 28, { size: 12.5, fill: C.muted, lh: 19 });
  }
  body += text(60, 548, '使用顺序：先填「价值主张」和「客户细分」，再倒推渠道、成本与收入。', { size: 13, fill: C.ink, weight: 600 });
  body += text(900, 548, '画布不是一次性作业，而是随验证持续更新。', { size: 13, fill: C.muted, anchor: 'end' });
  return frame({ idx: '02', en: 'BUSINESS MODEL', title: '商业模式画布：一人公司也要想清楚的九件事', subtitle: '把脑子里的想法摊开，看看价值如何被创造、交付和捕获。', body });
}

export function demandValidationFlow() {
  const steps = [
    { n: '01', title: '写下假设', lines: ['为谁', '解决什么问题', '他们现在怎么做'], tone: C.cream },
    { n: '02', title: '找到目标用户', lines: ['8–12 位真实的人', '不是亲友，不是同行', '而是最近遇到过问题的人'], tone: C.white },
    { n: '03', title: '只问过去的行为', lines: ['上一次遇到是什么时候？', '具体怎么处理的？', '花了多少钱和时间？'], tone: C.white },
    { n: '04', title: '寻找真实成本', lines: ['已经为替代方案付费？', '愿不愿意试用你的方案？', '愿意留定金或时间吗？'], tone: C.cream },
    { n: '05', title: '提出下一步请求', lines: ['预定、预付、试用', '介绍给同事', '用行动而不是客气话投票'], tone: C.orangePale },
  ];
  let body = '';
  steps.forEach((s, i) => {
    const x = 40 + i * 180;
    body += rect(x, 174, 162, 190, { fill: s.tone, stroke: C.line, rx: 4 });
    body += circle(x + 28, 200, 15, { fill: C.ink });
    body += text(x + 28, 204.5, s.n, { size: 11, weight: 700, fill: C.cream, anchor: 'middle' });
    body += text(x + 16, 240, s.title, { size: 18.5, weight: 700, font: 'serif' });
    body += lines(x + 16, 270, s.lines, { size: 12.5, fill: C.muted, lh: 21 });
    if (i < steps.length - 1) body += arrow(x + 166, 270, x + 176, 270, C.orange, { sw: 2 });
  });
  body += path('M 865 364 L 865 392 L 480 392 L 480 410', { stroke: C.ink, sw: 1.8 });
  body += circle(865, 364, 3, { fill: C.ink });
  body += `<polygon points="480,404 715,464 480,524 245,464" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>`;
  body += text(480, 457, '他们愿意付出', { size: 16, weight: 700, anchor: 'middle' });
  body += text(480, 480, '真实成本吗？', { size: 18, weight: 700, anchor: 'middle', font: 'serif' });
  body += arrow(668, 464, 716, 464, C.green, { sw: 2.2 });
  body += text(728, 457, '是：进入 MVP 测试', { size: 14, weight: 700, fill: C.green });
  body += text(728, 479, '继续收集付费证据', { size: 12.5, fill: C.muted });
  body += arrow(292, 464, 242, 464, C.muted, { sw: 2.2 });
  body += text(228, 457, '否：调整或放弃', { size: 14, weight: 700, fill: C.ink, anchor: 'end' });
  body += text(228, 479, '换人群 / 换问题 / 换表达', { size: 12.5, fill: C.muted, anchor: 'end' });
  body += text(40, 533, '目标不是证明自己是对的，而是尽早、低成本地发现哪里不成立。', { size: 13, fill: C.ink, weight: 600 });
  return frame({ idx: '03', en: 'VALIDATION', title: '需求验证：在写第一行代码之前，先排除「没人要」', subtitle: '每一步都在寻找反证，而不是寻找赞同。', body });
}

export function mvpDevelopmentFlow() {
  const cx = 480, cy = 350, rx = 285, ry = 135;
  const nodes = [
    { a: -90, title: '核心假设', sub: '最危险的那个' },
    { a: -18, title: '最小功能', sub: '只做关键一步' },
    { a: 54, title: '上线交付', sub: '真实用户使用' },
    { a: 126, title: '观察反馈', sub: '行为与付费' },
    { a: 198, title: '迭代或停止', sub: '保留 / 调整 / 放弃' },
  ];
  const pt = (a, r = 1) => [cx + Math.cos(a * Math.PI / 180) * rx * r, cy + Math.sin(a * Math.PI / 180) * ry * r];
  const ptCircle = (a, r = 1) => [cx + Math.cos(a * Math.PI / 180) * (rx + 25) * r, cy + Math.sin(a * Math.PI / 180) * (ry + 32) * r];
  let body = '';
  body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 25}" ry="${ry + 32}" fill="none" stroke="${C.line}" stroke-width="1.5" stroke-dasharray="4 7"/>`;
  nodes.forEach((n, i) => {
    const next = nodes[(i + 1) % nodes.length];
    const a1 = n.a + 20, a2 = (next.a < n.a ? next.a + 360 : next.a) - 20;
    const p1 = ptCircle(a1), p2 = ptCircle(a2);
    const midA = (a1 + a2) / 2;
    const pm = ptCircle(midA, 1.1);
    body += arrowPath(`M ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`, i === 3 ? C.green : C.orange, { sw: 2.2 });
  });
  nodes.forEach((n, i) => {
    const [nx, ny] = pt(n.a);
    const w = 150, h = 56;
    body += rect(nx - w / 2, ny - h / 2, w, h, { fill: i === 0 ? C.orangePale : C.white, stroke: C.ink, sw: 1.6, rx: 4 });
    body += text(nx - w / 2 + 12, ny - h / 2 + 18, `0${i + 1}`, { size: 10, weight: 700, fill: C.orange, ls: 1 });
    body += text(nx, ny - 2, n.title, { size: 16, weight: 700, anchor: 'middle', font: 'serif' });
    body += text(nx, ny + 17, n.sub, { size: 11.5, fill: C.muted, anchor: 'middle' });
  });
  body += circle(cx, cy, 66, { fill: C.ink });
  body += text(cx, cy - 17, '每一轮只回答', { size: 11.5, fill: C.orangeSoft, anchor: 'middle', ls: 1 });
  body += text(cx, cy + 8, '一个关键问题', { size: 18, weight: 700, fill: C.cream, anchor: 'middle', font: 'serif' });
  body += text(cx, cy + 32, '1–2 周 / 一轮', { size: 12, fill: C.cream, anchor: 'middle', opacity: 0.8 });
  body += rect(40, 505, 880, 40, { fill: C.cream, stroke: C.line, rx: 3 });
  body += text(480, 530, '不是 MVP：功能残缺的正式产品  ·  闭门造车三个月  ·  没有验证指标  ·  上线后不收集反馈', { size: 13.5, fill: C.ink, anchor: 'middle', weight: 600 });
  return frame({ idx: '04', en: 'MVP FLOW', title: 'MVP 开发流程：把学习速度放在功能数量之前', subtitle: '一个循环，而不是一条瀑布：假设 → 最小实现 → 真实反馈 → 下一轮。', body });
}

export function onePersonOps() {
  const cx = 480, cy = 340;
  const sats = [
    { x: 120, y: 190, title: '获客系统', en: 'ACQUISITION', items: ['每周固定内容节奏', '搜索与社区入口', '合作与转介绍'] },
    { x: 365, y: 158, title: '产品与交付', en: 'DELIVERY', items: ['标准化交付模板', '自助文档与 FAQ', '异步沟通边界'] },
    { x: 610, y: 190, title: '用户支持', en: 'SUPPORT', items: ['固定答疑时段', '问题沉淀为文档', '高频问题产品化'] },
    { x: 610, y: 388, title: '财务与合规', en: 'FINANCE', items: ['经营账户分离', '税费预留', '月度对账'] },
    { x: 365, y: 448, title: '自动化与复盘', en: 'SYSTEM', items: ['重复步骤脚本化', '每周复盘指标', '先标准，再自动'] },
    { x: 120, y: 388, title: '内容与信任', en: 'TRUST', items: ['公开过程与案例', '邮件列表', '可持续的输出节奏'] },
  ];
  let body = '';
  sats.forEach((s) => {
    const cxs = s.x + 85, cys = s.y + 55;
    body += line(cx, cy, cxs, cys, { stroke: C.line, sw: 2, dash: '5 6' });
  });
  sats.forEach((s) => {
    body += rect(s.x, s.y, 170, 110, { fill: C.white, stroke: C.line, rx: 4 });
    body += text(s.x + 14, s.y + 23, s.en, { size: 9, weight: 700, fill: C.green, ls: 1.2 });
    body += text(s.x + 14, s.y + 48, s.title, { size: 18, weight: 700, font: 'serif' });
    body += lines(s.x + 14, s.y + 70, s.items, { size: 11.5, fill: C.muted, lh: 17 });
    body += circle(s.x + 85, s.y + 55, 5, { fill: C.orange, stroke: C.white, sw: 2 });
  });
  body += circle(cx, cy, 76, { fill: C.ink });
  body += circle(cx, cy, 67, { fill: 'none', stroke: C.orange, sw: 1.5, strokeDasharray: '3 5' });
  body += text(cx, cy - 16, 'ONE PERSON', { size: 10.5, weight: 700, fill: C.orange, anchor: 'middle', ls: 1.8 });
  body += text(cx, cy + 8, '创始人', { size: 25, weight: 700, fill: C.cream, anchor: 'middle', font: 'serif' });
  body += text(cx, cy + 31, '判断 · 创造 · 关系', { size: 11.5, fill: C.cream, anchor: 'middle', opacity: 0.85 });
  return frame({ idx: '05', en: 'ONE-PERSON OPS', title: '一人公司运营系统：把自己从「杂事」里解放出来', subtitle: '不是把所有事都做了，而是让获客、交付、记账和复盘形成可重复的流程。', body });
}

export function digitalProductRevenue() {
  const stages = [
    { label: '被看见', sub: '曝光 · 搜索 · 推荐', w: 360, fill: C.cream, fg: C.ink },
    { label: '被理解', sub: '内容 · 案例 · 免费价值', w: 300, fill: C.orangePale, fg: C.ink },
    { label: '被选择', sub: '落地页 · 定价 · 支付', w: 235, fill: C.orangeSoft, fg: C.ink },
    { label: '被留住', sub: '交付 · 支持 · 更新', w: 170, fill: C.greenSoft, fg: C.ink },
  ];
  let body = '';
  body += text(52, 180, '从看见到复购', { size: 16, weight: 700, font: 'serif' });
  stages.forEach((s, i) => {
    const x = 50 + (360 - s.w) / 2;
    const y = 202 + i * 72;
    body += rect(x, y, s.w, 56, { fill: s.fill, stroke: C.line, rx: 3 });
    body += text(x + 18, y + 26, s.label, { size: 17, weight: 700, font: 'serif' });
    body += text(x + 18, y + 44, s.sub, { size: 11.5, fill: C.muted });
    if (i > 0) body += arrow(230, y - 13, 230, y - 1, C.orange, { sw: 2 });
  });
  body += rect(450, 168, 460, 300, { fill: C.white, stroke: C.line, rx: 4 });
  body += text(474, 198, '单笔经济模型 · 示例假设', { size: 12, weight: 700, fill: C.green, ls: 1 });
  body += text(474, 231, '标价 ¥100 的一份数字产品', { size: 21, weight: 700, font: 'serif' });
  const bx = 474, bw = 390, by = 254, bh = 34;
  body += rect(bx, by, bw, bh, { fill: C.orangePale, stroke: C.line, rx: 2 });
  const wFee = bw * 0.08, wCost = bw * 0.10, wProfit = bw * 0.82;
  body += rect(bx, by, wFee, bh, { fill: C.orange, rx: 0 });
  body += rect(bx + wFee, by, wCost, bh, { fill: C.sand, rx: 0 });
  body += rect(bx + wFee + wCost, by, wProfit, bh, { fill: C.greenSoft, rx: 0 });
  body += text(bx + wFee / 2, by + 38, '费 8', { size: 10.5, fill: C.ink, anchor: 'middle' });
  body += text(bx + wFee + wCost / 2, by + 38, '本 10', { size: 10.5, fill: C.ink, anchor: 'middle' });
  body += text(bx + wFee + wCost + wProfit / 2, by + 22, '贡献毛利 ¥82', { size: 14, weight: 700, anchor: 'middle' });
  body += text(bx + wFee + wCost + wProfit / 2, by + 40, '还没扣固定成本、税费与你的时间', { size: 10.5, fill: C.muted, anchor: 'middle' });
  body += line(474, 318, 886, 318, { stroke: C.line, sw: 1, dash: '3 4' });
  const rows = [
    ['平台与支付费', '8% → −¥8', C.muted],
    ['直接成本（素材、工具分摊）', '−¥10', C.muted],
    ['单笔贡献毛利', '¥82', C.ink],
    ['固定成本（示例 ¥200 / 月）', '月销 20 份 → ¥1,640 − ¥200', C.ink],
    ['经营利润（未计创始人时间）', '¥1,440', C.green],
  ];
  rows.forEach((r, i) => {
    const yy = 346 + i * 24;
    body += text(474, yy, r[0], { size: 12.5, fill: r[2], weight: i === 2 || i === 4 ? 700 : 400 });
    body += text(886, yy, r[1], { size: 12.5, fill: r[2], anchor: 'end', weight: i === 2 || i === 4 ? 700 : 400 });
  });
  body += rect(40, 494, 880, 38, { fill: C.cream, stroke: C.line, rx: 3 });
  body += text(480, 518.5, '流水 ≠ 利润：售价 × 销量只是起点。先验证有人买，再放大流量。', { size: 13.5, weight: 600, anchor: 'middle' });
  return frame({ idx: '06', en: 'UNIT ECONOMICS', title: '数字产品收入模型：售价不等于你赚到的钱', subtitle: '先算清单笔经济模型，再决定卖什么、卖多少钱、卖多少次。', body });
}

export function contentMarketingFunnel() {
  const rows = [
    { stage: '看见', en: 'AWARENESS', w: 500, fill: C.cream, metric: '有效曝光 · 新访客', action: '搜索友好的长文、短视频、公开分享' },
    { stage: '认同', en: 'RESONANCE', w: 430, fill: C.orangePale, metric: '读完率 · 收藏 · 回访', action: '具体观点、真实数据、反常识拆解' },
    { stage: '信任', en: 'TRUST', w: 360, fill: C.orangeSoft, metric: '订阅 · 邮件打开 · 咨询', action: '过程记录、案例、失败复盘、免费工具' },
    { stage: '行动', en: 'ACTION', w: 295, fill: C.greenSoft, metric: '购买 · 预约 · 下载', action: '产品页、邮件序列、清晰的下一步' },
    { stage: '留存', en: 'RETENTION', w: 235, fill: C.green, fg: C.cream, metric: '复购 · 转介绍 · 续费', action: '持续更新、用户社群、正反馈循环' },
  ];
  let body = '';
  body += text(50, 174, '阶段', { size: 12, weight: 700, fill: C.muted, ls: 1.2 });
  body += text(590, 174, '内容任务与衡量指标', { size: 12, weight: 700, fill: C.muted, ls: 1.2 });
  rows.forEach((r, i) => {
    const y = 188 + i * 66;
    const cx = 285;
    const nextW = i < rows.length - 1 ? rows[i + 1].w : r.w - 40;
    // trapezoid with curved-ish sides
    body += `<path d="M ${cx - r.w / 2} ${y} L ${cx + r.w / 2} ${y} L ${cx + nextW / 2} ${y + 54} L ${cx - nextW / 2} ${y + 54} Z" fill="${r.fill}" stroke="${C.line}" stroke-width="1.2"/>`;
    const fg = r.fg || C.ink;
    body += text(cx, y + 25, r.stage, { size: 19, weight: 700, fill: fg, anchor: 'middle', font: 'serif' });
    body += text(cx, y + 43, r.en, { size: 9.5, weight: 700, fill: fg, anchor: 'middle', ls: 1.5, opacity: 0.75 });
    if (i > 0) body += arrow(cx, y - 12, cx, y - 2, C.orange, { sw: 1.8 });
    body += rect(570, y + 2, 330, 50, { fill: C.white, stroke: C.line, rx: 3 });
    body += text(584, y + 22, r.metric, { size: 12.5, weight: 700 });
    body += text(584, y + 40, r.action, { size: 11.5, fill: C.muted });
    body += line(552, y + 27, 570, y + 27, { stroke: C.line, sw: 1.2, dash: '3 3' });
    body += circle(558, y + 27, 2.5, { fill: C.orange });
  });
  body += text(50, 536, '每一层只问一个问题：用户为什么愿意走到下一步？', { size: 13, weight: 600 });
  return frame({ idx: '07', en: 'CONTENT FUNNEL', title: '内容营销漏斗：从「被看见」到「愿意付费」', subtitle: '内容不是发出去就结束，每一层都要有清晰的下一步。', body });
}

export function growthFlywheel() {
  const cx = 480, cy = 342, rx = 240, ry = 125;
  const nodes = [
    { a: -90, title: '解决真实问题', fill: C.orangePale },
    { a: -18, title: '用户获得结果', fill: C.white },
    { a: 54, title: '案例与口碑', fill: C.cream },
    { a: 126, title: '更低成本获客', fill: C.greenSoft },
    { a: 198, title: '更多反馈与收入', fill: C.white },
  ];
  const pt = (a, r = 1) => [cx + Math.cos(a * Math.PI / 180) * rx * r, cy + Math.sin(a * Math.PI / 180) * ry * r];
  let body = '';
  body += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${C.line}" stroke-width="2" stroke-dasharray="4 8"/>`;
  nodes.forEach((n, i) => {
    const next = nodes[(i + 1) % nodes.length];
    const a1 = n.a + 24, a2 = (next.a < n.a ? next.a + 360 : next.a) - 24;
    const p1 = pt(a1), p2 = pt(a2), pm = pt((a1 + a2) / 2, 1.09);
    body += arrowPath(`M ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`, i === 4 ? C.green : C.orange, { sw: 2.2 });
  });
  nodes.forEach((n, i) => {
    const [nx, ny] = pt(n.a);
    const w = 168, h = 54;
    body += rect(nx - w / 2, ny - h / 2, w, h, { fill: n.fill, stroke: C.ink, sw: 1.4, rx: 4 });
    body += circle(nx - w / 2 + 20, ny, 12, { fill: C.ink });
    body += text(nx - w / 2 + 20, ny + 4, String(i + 1), { size: 11, weight: 700, fill: C.cream, anchor: 'middle' });
    body += text(nx + 10, ny + 5, n.title, { size: 15.5, weight: 700, anchor: 'middle', font: 'serif' });
  });
  body += circle(cx, cy, 64, { fill: C.dark });
  body += text(cx, cy - 8, '真实价值', { size: 21, weight: 700, fill: C.cream, anchor: 'middle', font: 'serif' });
  body += text(cx, cy + 15, 'THE FLYWHEEL', { size: 9.5, weight: 700, fill: C.orange, anchor: 'middle', ls: 1.5 });
  body += text(cx, cy + 34, '转得越久，越省力', { size: 11, fill: C.cream, anchor: 'middle', opacity: 0.65 });
  body += rect(40, 502, 880, 38, { fill: C.cream, stroke: C.line, rx: 3 });
  body += text(480, 526.5, '飞轮转不动时，先别加大投放：回到第一步，检查用户是否真的获得了结果。', { size: 13.5, weight: 600, anchor: 'middle' });
  return frame({ idx: '08', en: 'GROWTH FLYWHEEL', title: '产品增长飞轮：让每一次交付都成为下一次获客', subtitle: '增长不是一次性冲刺，而是让价值、口碑与反馈彼此加速。', body });
}

export function personalBrandSystem() {
  const pillars = [
    { x: 40, title: '定位', en: 'POSITION', fill: C.orangePale, lines: ['为哪一类人', '解决哪一个', '具体问题', '为什么是你'] },
    { x: 180, title: '内容', en: 'CONTENT', fill: C.cream, lines: ['稳定输出', '观点、过程', '案例与局限', '让价值可感知'] },
    { x: 320, title: '产品', en: 'OFFER', fill: C.greenSoft, lines: ['免费内容', '轻量产品', '核心服务', '清晰的承诺'] },
  ];
  let body = '';
  pillars.forEach((p, i) => {
    body += rect(p.x, 174, 130, 300, { fill: p.fill, stroke: C.line, rx: 4 });
    body += text(p.x + 16, 202, p.en, { size: 9.5, weight: 700, fill: C.muted, ls: 1.2 });
    body += text(p.x + 16, 238, p.title, { size: 26, weight: 700, font: 'serif' });
    body += line(p.x + 16, 252, p.x + 114, 252, { stroke: C.ink, sw: 1.2 });
    body += lines(p.x + 16, 282, p.lines, { size: 13.5, fill: C.ink, lh: 28 });
    body += text(p.x + 16, 450, `0${i + 1}`, { size: 30, weight: 700, fill: C.ink, font: 'serif', opacity: 0.18 });
  });
  body += rect(40, 474, 410, 42, { fill: C.ink, rx: 3 });
  body += text(245, 500, '一致的承诺与兑现  →  信任', { size: 14, weight: 600, fill: C.cream, anchor: 'middle', ls: 0.5 });
  body += rect(500, 174, 420, 342, { fill: C.dark, rx: 4 });
  body += text(528, 206, 'PERSONAL BRAND LOOP', { size: 10.5, weight: 700, fill: C.orange, ls: 1.8 });
  body += text(528, 238, '个人品牌不是人设，', { size: 22, weight: 700, fill: C.cream, font: 'serif' });
  body += text(528, 266, '而是「可预期的价值」。', { size: 22, weight: 700, fill: C.cream, font: 'serif' });
  const loop = ['被目标用户看见', '用内容证明理解', '用免费价值建立信任', '用产品兑现承诺', '用结果带来复购与转介绍'];
  loop.forEach((t, i) => {
    const yy = 306 + i * 39;
    body += circle(540, yy - 5, 5, { fill: i === 4 ? C.green : C.orange });
    body += text(558, yy, t, { size: 15, fill: C.cream, weight: 600 });
    if (i < loop.length - 1) body += line(540, yy + 2, 540, yy + 27, { stroke: C.cream, sw: 1, opacity: 0.25, dash: '2 3' });
  });
  body += text(528, 500, '品牌是别人在需要时，会不会想起你。', { size: 12.5, fill: C.cream, opacity: 0.65, italic: true });
  return frame({ idx: '09', en: 'PERSONAL BRAND', title: '个人品牌体系：不是人设，而是可预期的价值', subtitle: '定位、内容、产品与信任，四层互相支撑。', body });
}

export function creatorCapabilityModel() {
  const cx = 270, cy = 342, R = 128;
  const axes = [
    { label: '发现需求', top: true },
    { label: '产品构建', top: true },
    { label: '内容表达', right: true },
    { label: '销售转化', bottom: true },
    { label: '系统运营', bottom: true },
    { label: '财务意识', left: true },
  ];
  const angle = (i) => (-90 + i * 60) * Math.PI / 180;
  const vertex = (i, val) => [cx + Math.cos(angle(i)) * R * val / 5, cy + Math.sin(angle(i)) * R * val / 5];
  const poly = (vals) => vals.map((v, i) => vertex(i, v).map(n => n.toFixed(1)).join(',')).join(' ');
  let body = '';
  [1, 2, 3, 4, 5].forEach((ring) => {
    const pts = axes.map((_, i) => vertex(i, ring).map(n => n.toFixed(1)).join(',')).join(' ');
    body += `<polygon points="${pts}" fill="${ring === 5 ? C.cream : 'none'}" stroke="${C.line}" stroke-width="1.2" ${ring < 5 ? 'stroke-dasharray="2 4"' : ''}/>`;
  });
  axes.forEach((a, i) => {
    const [x, y] = vertex(i, 5);
    body += line(cx, cy, x, y, { stroke: C.line, sw: 1.2 });
    let lx = x, ly = y, anchor = 'middle';
    if (Math.abs(x - cx) > 5) { lx = x + Math.sign(x - cx) * 24; anchor = x > cx ? 'start' : 'end'; ly = y + 4; }
    else ly = y > cy ? y + 28 : y - 12;
    body += text(lx, ly, a.label, { size: 13, weight: 700, anchor, fill: C.ink });
  });
  body += `<polygon points="${poly([3, 5, 3, 2, 3, 2])}" fill="rgba(229,139,72,0.22)" stroke="${C.orange}" stroke-width="2.4"/>`;
  body += `<polygon points="${poly([4, 2, 5, 4, 3, 2])}" fill="rgba(114,134,107,0.20)" stroke="${C.green}" stroke-width="2.4" stroke-dasharray="6 4"/>`;
  body += line(74, 506, 98, 506, { stroke: C.orange, sw: 3 });
  body += text(106, 511, '偏技术背景', { size: 12.5, weight: 600 });
  body += line(194, 506, 218, 506, { stroke: C.green, sw: 3, dash: '6 4' });
  body += text(226, 511, '偏内容背景（示意）', { size: 12.5, weight: 600 });
  const notes = [
    ['01', '先补「离收入最近」的短板', '不会写代码，可以先用无代码工具；不会表达，就从记录真实的用户对话开始。'],
    ['02', '用协作与工具替代全能', '把不擅长且低频的事外包、自动化，或者设计成不需要它的产品形态。'],
    ['03', '能力会过时，学习循环不会', '每月完成一次小交付，拿到真实反馈，比囤完所有课程更有用。'],
  ];
  let ny = 184;
  notes.forEach((n) => {
    body += text(500, ny, n[0], { size: 12, weight: 700, fill: C.orange, ls: 1 });
    body += text(530, ny, n[1], { size: 17, weight: 700, font: 'serif' });
    body += para(530, ny + 23, n[2], 372, { size: 13, fill: C.muted, lh: 21 });
    ny += 92;
  });
  body += rect(500, 464, 410, 48, { fill: C.cream, stroke: C.line, rx: 3 });
  body += text(518, 484, '没有六边形战士。优势来自：知道缺什么，', { size: 12.5, weight: 600 });
  body += text(518, 502, '并设计出一条不需要样样精通的路径。', { size: 12.5, weight: 600 });
  return frame({ idx: '10', en: 'CAPABILITY MODEL', title: '创作者能力模型：技术只是其中一块', subtitle: '越往后走，越需要把「做出东西」和「理解市场」放在同一张桌子上。', body });
}

export function productLifecycle() {
  const phases = [
    { x: 40, name: '探索期', en: 'EXPLORE', fill: C.cream, q: '问题真的存在吗？', dont: '别急着做完整产品', w: 218 },
    { x: 258, name: '验证期', en: 'VALIDATE', fill: C.orangePale, q: '有人愿意付费吗？', dont: '别急着投放放大', w: 218 },
    { x: 476, name: '增长期', en: 'GROW', fill: C.greenSoft, q: '获客与交付能重复吗？', dont: '别让成本跑在收入前', w: 218 },
    { x: 694, name: '成熟 / 转型', en: 'RENEW OR EXIT', fill: C.cream2, q: '还值得继续投入吗？', dont: '别把惯性当成增长', w: 226 },
  ];
  let body = '';
  phases.forEach((p, i) => {
    body += rect(p.x, 168, p.w, 46, { fill: p.fill, stroke: C.line, rx: 3 });
    body += circle(p.x + 24, 191, 5, { fill: i === 3 ? C.muted : C.orange });
    body += text(p.x + 38, 196, p.name, { size: 16, weight: 700, font: 'serif' });
    body += text(p.x + p.w - 12, 195, p.en, { size: 8.5, weight: 700, fill: C.muted, anchor: 'end', ls: 1.1 });
    if (i > 0) body += line(p.x, 232, p.x, 450, { stroke: C.line, sw: 1, dash: '3 5' });
  });
  // curve
  body += path('M 40 442 C 140 440, 200 436, 258 430 C 340 422, 380 394, 476 372 C 550 354, 580 280, 694 252 C 770 234, 850 238, 920 226', { stroke: C.ink, sw: 3.2 });
  body += path('M 694 252 C 770 234, 850 238, 920 226', { stroke: C.orange, sw: 6.5, opacity: 0.9 });
  const pts = [[70, 441, '问题'], [300, 425, '付费信号'], [520, 350, '可重复增长'], [760, 240, '效率与边界']];
  pts.forEach(([x, y, label], i) => {
    body += circle(x, y, 7, { fill: C.white, stroke: C.ink, sw: 2.5 });
    body += circle(x, y, 2.5, { fill: i === 3 ? C.orange : C.green });
    body += text(x + 12, y - 12, label, { size: 11.5, fill: C.muted, weight: 600 });
  });
  // branch down
  body += path('M 810 235 C 872 250, 872 318, 838 356', { stroke: C.muted, sw: 1.8, dash: '5 5', marker: 'm-muted' });
  body += text(862, 380, '转型 / 退出', { size: 12, fill: C.muted, anchor: 'middle', weight: 600 });
  phases.forEach((p, i) => {
    body += text(p.x + 10, 478, p.q, { size: 12.5, weight: 700 });
    body += text(p.x + 10, 498, p.dont, { size: 12, fill: C.muted });
  });
  body += text(40, 533, '每个阶段都有不同的关键问题；在错误阶段做正确的事，也可能拖垮现金流。', { size: 13, fill: C.ink, weight: 600 });
  return frame({ idx: '11', en: 'PRODUCT LIFECYCLE', title: '产品生命周期：不同阶段，做不同的事', subtitle: '很多产品不是死于不努力，而是死在错误阶段做了错误的事。', body });
}

export function cashFlowDiagram() {
  let body = '';
  body += text(50, 178, '现金流入', { size: 17, weight: 700, font: 'serif' });
  body += text(50, 198, 'INFLOWS · 到账时间各不相同', { size: 9.5, weight: 700, fill: C.muted, ls: 1.3 });
  const inflows = ['服务回款', '产品销售', '订阅续费', '课程 / 咨询'];
  inflows.forEach((it, i) => {
    const y = 214 + i * 52;
    body += rect(50, y, 176, 40, { fill: i % 2 ? C.cream : C.white, stroke: C.line, rx: 3 });
    body += circle(68, y + 20, 4, { fill: C.green });
    body += text(82, y + 25, it, { size: 13.5, weight: 600 });
    body += arrow(232, y + 20, 282, y + 20, C.green, { sw: 1.8 });
  });
  body += text(52, 452, '注意：待收款、预付、退款', { size: 11.5, fill: C.muted });
  body += text(52, 470, '都会让「账面收入」与现金错位。', { size: 11.5, fill: C.muted });
  body += rect(300, 200, 280, 258, { fill: C.dark, rx: 4 });
  body += text(324, 230, 'BUSINESS ACCOUNT', { size: 10, weight: 700, fill: C.orange, ls: 1.6 });
  body += text(324, 262, '经营账户', { size: 26, weight: 700, fill: C.cream, font: 'serif' });
  const acct = ['收入按到账日记录', '固定支出单独列清单', '税费按比例先预留', '给自己发固定「工资」', '应急缓冲不轻易挪用'];
  acct.forEach((t, i) => {
    const yy = 296 + i * 28;
    body += circle(328, yy - 4, 2.8, { fill: C.orange });
    body += text(340, yy, t, { size: 12.5, fill: C.cream, opacity: 0.9 });
  });
  body += arrow(584, 330, 624, 330, C.orange, { sw: 2.4 });
  body += text(604, 318, '分配', { size: 11, fill: C.muted, anchor: 'middle' });
  body += text(642, 178, '现金流出', { size: 17, weight: 700, font: 'serif' });
  body += text(642, 198, 'OUTFLOWS · 先于收入发生', { size: 9.5, weight: 700, fill: C.muted, ls: 1.3 });
  const outflows = [
    ['平台与支付手续费', '按交易发生，通常可预估'],
    ['工具与软件订阅', '固定、周期、容易低估'],
    ['退款与售后成本', '提前设比例，不靠运气'],
    ['税费预留', '按当地规定与自身情况'],
    ['生活开支 / 创始人工资', '不要把利润全部当工资'],
    ['再投资 / 应急缓冲', '优先建立 3–6 个月缓冲'],
  ];
  outflows.forEach((o, i) => {
    const y = 212 + i * 42;
    body += circle(638, y + 9, 4, { fill: i === 5 ? C.green : C.orange });
    body += text(652, y + 13, o[0], { size: 13, weight: 600 });
    body += text(920, y + 13, o[1], { size: 10.5, fill: C.muted, anchor: 'end' });
  });
  body += rect(40, 492, 880, 42, { fill: C.greenPale, stroke: C.line, rx: 3 });
  body += text(58, 519, '安全垫：账上现金至少覆盖 3–6 个月固定支出。', { size: 13.5, weight: 700 });
  body += text(900, 519, '利润是观点，现金是事实。', { size: 12.5, fill: C.muted, anchor: 'end', italic: true });
  return frame({ idx: '12', en: 'CASH FLOW', title: '现金流示意：利润是观点，现金是事实', subtitle: '收入不等于到账，到账也不等于可支配。预留缓冲，是独立经营者最重要的纪律。', body });
}

export function creatorPath() {
  const w = 1240, h = 310;
  const steps = [
    ['01', '发现问题', '从自己的麻烦开始'],
    ['02', '寻找需求', '谁最痛、最常遇到？'],
    ['03', '验证想法', '有人愿付真实成本？'],
    ['04', '打造产品', '只做最小可行的一步'],
    ['05', '获得用户', '去他们已经在的地方'],
    ['06', '建立收入', '先验证付费再放大'],
    ['07', '持续改进', '用小步迭代留住用户'],
  ];
  const xs = steps.map((_, i) => 100 + i * 173.3);
  let inner = `<rect width="${w}" height="${h}" fill="${C.paper}"/>${defs()}`;
  inner += text(36, 38, 'THE CREATOR PATH', { size: 11.5, weight: 700, fill: C.muted, ls: 2.2 });
  inner += text(1204, 38, '从问题到收入，不是直线，而是循环', { size: 12.5, fill: C.muted, anchor: 'end' });
  inner += line(60, 112, 1180, 112, { stroke: C.line, sw: 2 });
  inner += path(`M 60 112 L ${xs[6]} 112`, { stroke: C.orange, sw: 3 });
  steps.forEach((s, i) => {
    const x = xs[i];
    inner += circle(x, 112, 27, { fill: i === 6 ? C.green : i === 0 ? C.ink : C.paper, stroke: i === 0 || i === 6 ? 'none' : C.ink, sw: 2 });
    inner += text(x, 118, s[0], { size: 14, weight: 700, fill: i === 0 || i === 6 ? C.cream : C.ink, anchor: 'middle' });
    inner += text(x, 174, s[1], { size: 21, weight: 700, font: 'serif', anchor: 'middle' });
    inner += text(x, 200, s[2], { size: 12.5, fill: C.muted, anchor: 'middle' });
    if (i < 6) inner += arrow(x + 60, 112, x + 108, 112, C.orange, { sw: 2 });
  });
  inner += path('M 1129 236 C 1040 288, 200 288, 108 236', { stroke: C.green, sw: 1.8, dash: '6 6', marker: 'm-green' });
  inner += text(618, 288, '反馈回路：任何阶段都可能回到「验证」，这不是失败，而是必经之路。', { size: 12.5, fill: C.muted, anchor: 'middle', weight: 600 });
  return wrapSvg(w, h, inner);
}

export function diagramMap() {
  return {
    'idea-to-product': ideaToProduct(),
    'business-model-canvas': businessModelCanvas(),
    'demand-validation-flow': demandValidationFlow(),
    'mvp-development-flow': mvpDevelopmentFlow(),
    'one-person-ops': onePersonOps(),
    'digital-product-revenue': digitalProductRevenue(),
    'content-marketing-funnel': contentMarketingFunnel(),
    'product-growth-flywheel': growthFlywheel(),
    'personal-brand-system': personalBrandSystem(),
    'creator-capability-model': creatorCapabilityModel(),
    'product-lifecycle': productLifecycle(),
    'cash-flow-diagram': cashFlowDiagram(),
  };
}
