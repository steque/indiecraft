import { C, F, text, rect, circle, line, path, arrow, defs, wrapSvg, dots, esc } from './art-core.mjs';

const THEMES = [
  { bg: '#F2EEE4', fg: C.ink, muted: '#89867B', accent: C.orange, accent2: C.green, line: '#D8D1C3', card: '#FBF9F4', soft: '#E7E0D3' },
  { bg: '#DCE5D5', fg: C.ink, muted: '#65705E', accent: C.orange, accent2: '#4A5E48', line: '#BCCAB4', card: '#F8F6EF', soft: '#C9D6C2' },
  { bg: '#F2DAC4', fg: C.ink, muted: '#866D58', accent: C.green, accent2: C.ink, line: '#DBBEA2', card: '#FBF4EA', soft: '#EAC9AC' },
  { bg: '#242722', fg: '#F4F0E6', muted: '#A9AC9F', accent: C.orange, accent2: '#9FB395', line: '#3D4339', card: '#2F342D', soft: '#343B32' },
  { bg: '#3A4B3C', fg: '#F4F0E6', muted: '#C1CCBC', accent: '#F0A35F', accent2: '#DCE5D5', line: '#546756', card: '#2E3C30', soft: '#465A47' },
  { bg: '#E8D9C3', fg: C.ink, muted: '#7D7363', accent: C.orange, accent2: '#4E6049', line: '#D3C2A8', card: '#FAF5EB', soft: '#DDCBB1' },
];

const BASE_THEME = {
  'creator-mindset': 0,
  'business-ideas': 1,
  'indie-development': 3,
  'digital-products': 5,
  'creator-business': 2,
  'one-person-company': 4,
  'marketing-growth': 0,
  'case-studies': 5,
  'tools-resources': 1,
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < String(str).length; i++) {
    h ^= String(str).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function motifMind(t) {
  return `
    ${circle(0, -6, 142, { stroke: t.fg, sw: 1.5, opacity: 0.25, extra: 'stroke-dasharray="4 9"' })}
    ${path('M -92 92 L -92 -22 A 92 92 0 0 1 92 -22 L 92 92 Z', { fill: t.card, stroke: t.fg, sw: 3 })}
    ${path('M -48 92 L -48 -10 A 48 48 0 0 1 48 -10 L 48 92 Z', { fill: t.accent })}
    ${circle(0, 24, 23, { fill: t.card })}
    ${rect(-132, 92, 322, 10, { fill: t.fg, rx: 2 })}
    ${rect(112, 56, 44, 36, { fill: t.accent2, stroke: t.fg, sw: 2.5, rx: 2 })}
    ${rect(162, 24, 34, 68, { fill: t.soft, stroke: t.fg, sw: 2.5, rx: 2 })}
    ${rect(202, -10, 24, 102, { fill: t.card, stroke: t.fg, sw: 2.5, rx: 2 })}
    ${[0, 1, 2, 3].map((i) => line(16 + i * 18, -108, 28 + i * 18, -128, { stroke: t.accent, sw: 3.5 })).join('')}
    ${circle(-142, -92, 12, { fill: t.accent })}
    ${circle(148, -96, 7, { fill: t.accent2 })}
  `;
}

function motifIdeas(t) {
  const nodes = [[-28, -40], [20, -18], [-6, 22]];
  return `
    ${dots(-178, -92, 4, 4, 15, 2.2, t.accent2, 0.55)}
    ${line(64, 48, 134, 118, { stroke: t.fg, sw: 16, extra: 'stroke-linecap="round"' })}
    ${line(68, 44, 128, 112, { stroke: t.soft, sw: 6, opacity: 0.6, extra: 'stroke-linecap="round"' })}
    ${circle(16, -12, 86, { fill: t.card, stroke: t.fg, sw: 7 })}
    ${path('M -36 -62 A 64 64 0 0 1 8 -82', { stroke: t.accent, sw: 5, extra: 'stroke-linecap="round"' })}
    ${line(nodes[0][0], nodes[0][1], nodes[1][0], nodes[1][1], { stroke: t.fg, sw: 2.5 })}
    ${line(nodes[1][0], nodes[1][1], nodes[2][0], nodes[2][1], { stroke: t.fg, sw: 2.5 })}
    ${line(nodes[2][0], nodes[2][1], nodes[0][0], nodes[0][1], { stroke: t.fg, sw: 2.5, opacity: 0.35, dash: '4 4' })}
    ${nodes.map((n, i) => circle(n[0], n[1], i === 1 ? 13 : 10, { fill: i === 1 ? t.accent : t.accent2, stroke: t.fg, sw: 2.5 })).join('')}
    ${circle(112, -116, 30, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${text(112, -104, '?', { size: 34, weight: 700, fill: t.fg, anchor: 'middle', font: 'serif' })}
    ${rect(-170, 86, 56, 14, { fill: t.accent2, rx: 2 })}
    ${rect(-170, 106, 34, 8, { fill: t.fg, rx: 2, opacity: 0.4 })}
  `;
}

function motifDev(t) {
  return `
    ${rect(-160, -96, 318, 202, { fill: t.card, stroke: t.fg, sw: 3, rx: 10 })}
    ${path('M -157 -62 L -157 -86 A 7 7 0 0 1 -150 -93 L 149 -93 A 7 7 0 0 1 156 -86 L 156 -62 Z', { fill: t.fg })}
    ${circle(-138, -77, 5.5, { fill: t.accent })}
    ${circle(-120, -77, 5.5, { fill: t.accent2 })}
    ${circle(-102, -77, 5.5, { fill: t.card, opacity: 0.78 })}
    ${rect(-30, -84, 112, 14, { fill: t.card, rx: 7, opacity: 0.16 })}
    ${text(-136, -30, 'const idea = validate();', { size: 14, fill: t.fg, font: 'mono', opacity: 0.9 })}
    ${rect(-136, -12, 176, 10, { fill: t.accent2, rx: 5 })}
    ${rect(-136, 10, 232, 10, { fill: t.accent, rx: 5 })}
    ${rect(-112, 32, 152, 10, { fill: t.fg, rx: 5, opacity: 0.35 })}
    ${rect(-136, 54, 102, 10, { fill: t.accent2, rx: 5, opacity: 0.8 })}
    ${text(88, 36, '</>', { size: 46, fill: t.accent, font: 'mono', weight: 700, anchor: 'middle' })}
    ${path('M 150 104 L 150 156 L 164 143 L 176 167 L 187 161 L 175 138 L 194 137 Z', { fill: t.fg, stroke: t.card, sw: 2.5, extra: 'transform="rotate(-10 170 135)"' })}
    ${rect(-168, -120, 68, 52, { fill: t.accent, stroke: t.fg, sw: 2.5, rx: 3, extra: 'transform="rotate(-8 -134 -94)"' })}
    ${text(-134, -87, 'MVP', { size: 17, weight: 700, fill: t.fg, anchor: 'middle', ls: 1.5, extra: 'transform="rotate(-8 -134 -94)"' })}
  `;
}

function motifDigital(t) {
  return `
    ${rect(-126, -102, 224, 158, { fill: t.accent2, stroke: t.fg, sw: 2.5, rx: 8, extra: 'transform="rotate(-11 -14 -23)"' })}
    ${rect(-118, -88, 224, 160, { fill: t.soft, stroke: t.fg, sw: 2.5, rx: 8, extra: 'transform="rotate(5 0 -8)"' })}
    ${rect(-108, -80, 224, 164, { fill: t.card, stroke: t.fg, sw: 3, rx: 9, extra: 'transform="rotate(-2 -10 0)"' })}
    ${rect(-84, -54, 86, 10, { fill: t.fg, rx: 5, opacity: 0.3, extra: 'transform="rotate(-2 -10 0)"' })}
    ${rect(-84, -34, 56, 8, { fill: t.fg, rx: 4, opacity: 0.16, extra: 'transform="rotate(-2 -10 0)"' })}
    ${circle(6, 8, 35, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${path('M 6 -13 L 6 22 M -9 9 L 6 24 L 21 9', { stroke: t.fg, sw: 4.5, extra: 'stroke-linecap="round" stroke-linejoin="round"' })}
    ${rect(-84, 50, 128, 7, { fill: t.fg, rx: 3.5, opacity: 0.18 })}
    ${rect(-84, 50, 82, 7, { fill: t.accent2, rx: 3.5 })}
    ${circle(138, 76, 40, { fill: t.accent, stroke: t.fg, sw: 3 })}
    ${text(138, 89, '¥', { size: 40, weight: 700, fill: t.fg, anchor: 'middle', font: 'serif' })}
    ${circle(138, 76, 49, { stroke: t.fg, sw: 1.5, opacity: 0.3, extra: 'stroke-dasharray="3 6"' })}
    ${rect(-170, -112, 26, 26, { fill: t.accent, rx: 2, extra: 'transform="rotate(14 -157 -99)"' })}
  `;
}

function motifCreator(t) {
  return `
    ${circle(-134, -76, 48, { stroke: t.fg, sw: 2, opacity: 0.25, extra: 'stroke-dasharray="4 6"' })}
    ${circle(-134, -76, 24, { fill: t.accent2, opacity: 0.9 })}
    ${circle(146, 96, 60, { stroke: t.fg, sw: 1.5, opacity: 0.22 })}
    <g transform="rotate(-7)">
      ${path('M -112 -26 L 18 -84 L 18 66 L -112 20 Z', { fill: t.accent, stroke: t.fg, sw: 3.2 })}
      ${rect(-130, -20, 20, 42, { fill: t.fg, rx: 3 })}
      ${rect(18, -94, 36, 170, { fill: t.card, stroke: t.fg, sw: 3.2, rx: 13 })}
      ${path('M -44 42 L -24 102 L -2 102 L -14 42 Z', { fill: t.fg })}
      ${rect(-86, -2, 12, 17, { fill: t.fg, rx: 2, opacity: 0.35 })}
      ${rect(-68, -10, 12, 17, { fill: t.fg, rx: 2, opacity: 0.35 })}
      ${rect(-50, 2, 12, 17, { fill: t.fg, rx: 2, opacity: 0.35 })}
      ${path('M 88 -68 A 82 82 0 0 1 88 40', { stroke: t.fg, sw: 4, extra: 'stroke-linecap="round"' })}
      ${path('M 116 -96 A 118 118 0 0 1 116 68', { stroke: t.fg, sw: 3, opacity: 0.55, extra: 'stroke-linecap="round"' })}
      ${path('M 142 -122 A 152 152 0 0 1 142 94', { stroke: t.accent2, sw: 3, extra: 'stroke-linecap="round"' })}
    </g>
    ${rect(120, -140, 38, 46, { fill: t.card, stroke: t.fg, sw: 2.5, rx: 3, extra: 'transform="rotate(11 139 -117)"' })}
    ${line(130, -122, 150, -118, { stroke: t.fg, sw: 2.5, extra: 'transform="rotate(11 139 -117)"' })}
    ${line(131, -110, 147, -107, { stroke: t.fg, sw: 2.5, extra: 'transform="rotate(11 139 -117)"' })}
  `;
}

function motifOne(t) {
  return `
    ${circle(0, 0, 136, { stroke: t.fg, sw: 1.5, opacity: 0.25, extra: 'stroke-dasharray="3 8"' })}
    ${circle(0, 0, 98, { stroke: t.fg, sw: 2.5 })}
    ${circle(0, 0, 72, { stroke: t.fg, sw: 1.2, opacity: 0.35 })}
    ${circle(0, 0, 44, { fill: t.accent, stroke: t.fg, sw: 3 })}
    ${text(0, 18, '1', { size: 62, weight: 700, fill: t.fg, anchor: 'middle', font: 'serif' })}
    ${[[0, -98, 13, t.accent2], [98, 0, 12, t.card], [0, 98, 10, t.accent2], [-98, 0, 12, t.card]].map(([x, y, r, f]) => circle(x, y, r, { fill: f, stroke: t.fg, sw: 2.5 })).join('')}
    ${circle(69, -69, 11, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${circle(-69, 69, 11, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${line(-164, 142, 164, 142, { stroke: t.fg, sw: 2, opacity: 0.35 })}
    ${rect(-154, -138, 42, 30, { fill: t.card, stroke: t.fg, sw: 2, rx: 3, extra: 'transform="rotate(-8 -133 -123)"' })}
    ${text(-133, -118, 'YOU', { size: 10, weight: 700, fill: t.fg, anchor: 'middle', ls: 1.2, extra: 'transform="rotate(-8 -133 -123)"' })}
    ${rect(122, 106, 42, 42, { fill: t.accent2, stroke: t.fg, sw: 2, rx: 3 })}
    ${path('M 133 127 L 140 134 L 153 118', { stroke: t.fg, sw: 3.5 })}
  `;
}

function motifMarketing(t) {
  return `
    ${circle(-112, -112, 14, { fill: t.accent })}
    ${circle(-68, -142, 9, { fill: t.accent2 })}
    ${circle(-142, -70, 8, { fill: t.fg, opacity: 0.45 })}
    ${path('M -134 -98 L -124 -88 M -94 -138 L -90 -124 M -158 -92 L -144 -88', { stroke: t.fg, sw: 2.2 })}
    ${path('M -146 -62 L 146 -62 L 92 10 L -92 10 Z', { fill: t.card, stroke: t.fg, sw: 3 })}
    ${path('M -92 22 L 92 22 L 58 80 L -58 80 Z', { fill: t.accent, stroke: t.fg, sw: 3 })}
    ${path('M -58 92 L 58 92 L 26 142 L -26 142 Z', { fill: t.accent2, stroke: t.fg, sw: 3 })}
    ${text(0, -20, 'AWARENESS', { size: 17, weight: 700, fill: t.fg, anchor: 'middle', ls: 2.2 })}
    ${text(0, 57, 'TRUST', { size: 16, weight: 700, fill: t.card === '#FBF9F4' || t.card === '#FAF5EB' ? t.fg : t.card, anchor: 'middle', ls: 2.4 })}
    ${path('M 0 154 L 0 180', { stroke: t.fg, sw: 3 })}
    ${path('M -12 168 L 0 182 L 12 168', { stroke: t.fg, sw: 3, extra: 'stroke-linecap="round" stroke-linejoin="round"' })}
    ${circle(150, -114, 36, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${text(150, -102, '+', { size: 36, weight: 700, fill: t.fg, anchor: 'middle', font: 'serif' })}
    ${circle(168, 128, 24, { stroke: t.fg, sw: 2, opacity: 0.35, extra: 'stroke-dasharray="4 5"' })}
  `;
}

function motifCase(t) {
  return `
    ${rect(-176, 88, 352, 2, { stroke: t.fg, sw: 2, opacity: 0.3, dash: '2 7' })}
    ${circle(-138, 89, 8, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${circle(-8, 89, 8, { fill: t.accent2, stroke: t.fg, sw: 2.5 })}
    ${circle(126, 89, 8, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${rect(-152, -72, 196, 142, { fill: t.soft, stroke: t.fg, sw: 2.5, rx: 6, extra: 'transform="rotate(-8 -54 -1)"' })}
    ${rect(-70, -102, 198, 148, { fill: t.accent2, stroke: t.fg, sw: 2.5, rx: 6, extra: 'transform="rotate(3 29 -28)"' })}
    ${rect(-16, -64, 204, 146, { fill: t.card, stroke: t.fg, sw: 3, rx: 7, extra: 'transform="rotate(7 86 9)"' })}
    <g transform="rotate(7 86 9)">
      ${text(4, -36, 'CASE NOTE', { size: 11, weight: 700, fill: t.muted, ls: 1.8 })}
      ${rect(4, -26, 96, 8, { fill: t.fg, rx: 4, opacity: 0.7 })}
      ${rect(4, -12, 62, 6, { fill: t.fg, rx: 3, opacity: 0.25 })}
      ${[38, 28, 50, 42, 66].map((h, i) => rect(6 + i * 28, 66 - h, 18, h, { fill: i === 4 ? t.accent : i === 3 ? t.accent2 : t.soft, stroke: t.fg, sw: 1.5, rx: 1 })).join('')}
      ${line(4, 66, 168, 66, { stroke: t.fg, sw: 2 })}
    </g>
    ${circle(-132, -96, 26, { fill: t.accent, stroke: t.fg, sw: 2.5 })}
    ${path('M -143 -96 L -135 -88 L -120 -104', { stroke: t.fg, sw: 3.5 })}
  `;
}

function motifTools(t) {
  const tiles = [
    { x: -164, y: -138, fill: t.card, glyph: 'code' },
    { x: 8, y: -138, fill: t.accent, glyph: 'pen' },
    { x: -164, y: 6, fill: t.accent2, glyph: 'bars' },
    { x: 8, y: 6, fill: t.soft, glyph: 'check' },
  ];
  let s = '';
  tiles.forEach((tl, i) => {
    s += rect(tl.x, tl.y, 156, 128, { fill: tl.fill, stroke: t.fg, sw: 3, rx: 5 });
    const cx = tl.x + 78, cy = tl.y + 64;
    if (tl.glyph === 'code') {
      const col = i === 0 ? t.fg : t.card;
      s += text(cx, cy + 12, '</>', { size: 40, weight: 700, fill: col, anchor: 'middle', font: 'mono' });
    } else if (tl.glyph === 'pen') {
      s += path(`M ${cx - 26} ${cy + 24} L ${cx - 6} ${cy - 28} L ${cx + 18} ${cy - 8} L ${cx + 2} ${cy + 28} L ${cx - 12} ${cy + 14} Z`, { fill: t.fg });
      s += circle(cx + 1, cy + 8, 5, { fill: t.accent });
    } else if (tl.glyph === 'bars') {
      s += [28, 48, 38, 64].map((h, j) => rect(cx - 48 + j * 26, cy + 34 - h, 16, h, { fill: j === 3 ? t.accent : t.fg, rx: 2 })).join('');
      s += line(cx - 56, cy + 36, cx + 58, cy + 36, { stroke: t.fg, sw: 2.5 });
      s += path(`M ${cx - 44} ${cy - 6} L ${cx - 12} ${cy - 24} L ${cx + 14} ${cy - 14} L ${cx + 46} ${cy - 42}`, { stroke: t.accent, sw: 4 });
    } else {
      s += circle(cx, cy, 34, { fill: t.card, stroke: t.fg, sw: 3 });
      s += path(`M ${cx - 15} ${cy + 1} L ${cx - 4} ${cy + 13} L ${cx + 17} ${cy - 11}`, { stroke: t.fg, sw: 5, extra: 'stroke-linecap="round" stroke-linejoin="round"' });
    }
    s += circle(tl.x + 18, tl.y + 18, 3.5, { fill: tl.glyph === 'code' || tl.glyph === 'check' ? t.fg : t.card, opacity: 0.8 });
  });
  return s;
}

const MOTIFS = {
  'creator-mindset': motifMind,
  'business-ideas': motifIdeas,
  'indie-development': motifDev,
  'digital-products': motifDigital,
  'creator-business': motifCreator,
  'one-person-company': motifOne,
  'marketing-growth': motifMarketing,
  'case-studies': motifCase,
  'tools-resources': motifTools,
};

export function coverSvg({ category, categoryName, categoryEn, categoryIndex, variant = 0, title = '' }) {
  const base = BASE_THEME[category] ?? 0;
  const theme = THEMES[(base + variant) % THEMES.length];
  const h = hash(`${category}:${variant}:${title}`);
  const dx = (h % 31) - 15;
  const dy = ((h >> 5) % 21) - 10;
  const rot = ((h >> 9) % 9) - 4;
  const scale = 0.9 + ((h >> 12) % 11) / 100;
  const motifFn = MOTIFS[category] || motifTools;
  let s = '';
  s += rect(0, 0, 800, 500, { fill: theme.bg, rx: 0 });
  if (theme.bg === '#242722' || theme.bg === '#3A4B3C') {
    s += dots(640, 58, 6, 4, 16, 1.6, theme.fg, 0.25);
    s += dots(44, 378, 5, 3, 16, 1.6, theme.fg, 0.22);
  } else {
    s += dots(44, 368, 5, 3, 16, 1.8, theme.fg, 0.22);
    s += line(612, 52, 752, 52, { stroke: theme.fg, sw: 1, opacity: 0.25 });
  }
  s += text(44, 50, 'INDIE CRAFT / FIELD NOTES', { size: 10.5, weight: 700, fill: theme.muted, ls: 2 });
  s += rect(28, 40, 9, 9, { fill: theme.accent, rx: 1 });
  s += text(756, 50, `NO. ${String(variant + 1).padStart(2, '0')}`, { size: 10.5, weight: 700, fill: theme.muted, anchor: 'end', ls: 1.8 });
  s += text(760, 226, `0${categoryIndex}`, { size: 164, weight: 700, fill: 'none', stroke: theme.fg, sw: 1.3, anchor: 'end', font: 'serif', opacity: 0.16 });
  s += `<g transform="translate(${548 + dx} ${226 + dy}) rotate(${rot}) scale(${scale})">${motifFn(theme)}</g>`;
  s += line(44, 416, 756, 416, { stroke: theme.fg, sw: 1.2, opacity: 0.3 });
  s += text(44, 456, categoryName, { size: 36, weight: 700, fill: theme.fg, font: 'serif', ls: 1 });
  s += text(44, 480, categoryEn.toUpperCase(), { size: 10, weight: 700, fill: theme.muted, ls: 2.4 });
  s += text(756, 480, 'BUILD SMALL · START SIMPLE', { size: 9.5, weight: 700, fill: theme.muted, anchor: 'end', ls: 2 });
  return wrapSvg(800, 500, s);
}

export function logoSvg(size = 40) {
  const s = `
    ${rect(0, 0, 64, 64, { fill: C.ink, rx: 9 })}
    ${circle(32, 32, 19, { fill: C.orange })}
    ${path('M 24 37 L 24 28 C 24 21 28 18 32 18 C 36 18 40 21 40 28 L 40 37 L 35 37 L 35 29 C 35 25 34 23 32 23 C 30 23 29 25 29 29 L 29 37 Z', { fill: C.ink })}
    ${rect(28, 43, 8, 4, { fill: C.cream, rx: 1 })}
  `;
  return wrapSvg(64, 64, s);
}

export function faviconSvg() {
  const s = `${rect(0, 0, 64, 64, { fill: C.ink, rx: 12 })}${circle(32, 32, 20, { fill: C.orange })}${path('M 24 38 L 24 28 C 24 21 28 18 32 18 C 36 18 40 21 40 28 L 40 38 L 35 38 L 35 29 C 35 25 34 23 32 23 C 30 23 29 25 29 29 L 29 38 Z', { fill: C.ink })}${rect(28, 44, 8, 4, { fill: C.cream, rx: 1 })}`;
  return wrapSvg(64, 64, s);
}

export function placeholderCover(title = 'IndieCraft') {
  return coverSvg({ category: 'creator-mindset', categoryName: title, categoryEn: 'IndieCraft', categoryIndex: 0, variant: 0, title });
}
