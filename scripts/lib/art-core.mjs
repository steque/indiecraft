export const C = {
  paper: '#F8F8F5',
  cream: '#F1ECE1',
  cream2: '#EAE3D5',
  white: '#FFFFFF',
  ink: '#242620',
  muted: '#777A72',
  orange: '#E58B48',
  orangeSoft: '#F3D9C3',
  orangePale: '#F7E9DC',
  green: '#72866B',
  greenSoft: '#DDE5D6',
  greenPale: '#EDF2E9',
  line: '#DDD9CE',
  lineDark: '#3B4238',
  dark: '#222722',
  dark2: '#2E352D',
  sand: '#D8C6A8',
  wood: '#C99566',
  woodDark: '#A8754A',
};

export const F = {
  sans: "'Segoe UI', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif",
  serif: "Georgia, 'Songti SC', 'STSong', 'Noto Serif SC', serif",
  mono: "Consolas, 'SFMono-Regular', 'Courier New', monospace",
};

export function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function measure(text, size = 16) {
  let w = 0;
  for (const ch of String(text)) {
    if (/[\u2e80-\ufaff\uff00-\uffef]/.test(ch)) w += size;
    else if (ch === ' ') w += size * 0.3;
    else if (/[A-Z]/.test(ch)) w += size * 0.68;
    else w += size * 0.56;
  }
  return w;
}

export function wrap(text, maxWidth, size = 16) {
  const lines = [];
  let cur = '';
  let curW = 0;
  const tokens = String(text).match(/[\u2e80-\ufaff]|[A-Za-z0-9_@#$%&+\-./:]+|\s+|./g) || [];
  for (const tk of tokens) {
    const w = measure(tk, size);
    if (cur && curW + w > maxWidth) {
      lines.push(cur.trimEnd());
      cur = tk.trimStart();
      curW = measure(cur, size);
    } else {
      cur += tk;
      curW += w;
    }
  }
  if (cur.trim()) lines.push(cur.trimEnd());
  return lines;
}

export function text(x, y, str, opts = {}) {
  const {
    size = 16, fill = C.ink, weight = 400, anchor = 'start', font = 'sans',
    ls = 0, opacity = 1, italic = false, extra = '',
  } = opts;
  return `<text x="${x}" y="${y}" font-family="${F[font]}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}" opacity="${opacity}"${italic ? ' font-style="italic"' : ''}${extra ? ' ' + extra : ''}>${esc(str)}</text>`;
}

export function lines(x, y, arr, opts = {}) {
  const { size = 15, fill = C.ink, weight = 400, anchor = 'start', font = 'sans', lh = size * 1.55, ls = 0, opacity = 1 } = opts;
  return `<text x="${x}" y="${y}" font-family="${F[font]}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}" opacity="${opacity}">${arr.map((ln, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lh}">${esc(ln)}</tspan>`).join('')}</text>`;
}

export function para(x, y, str, maxWidth, opts = {}) {
  const { size = 14, lh = size * 1.55 } = opts;
  return lines(x, y, wrap(str, maxWidth, size), { ...opts, size, lh });
}

export function rect(x, y, w, h, opts = {}) {
  const { fill = 'none', stroke = 'none', rx = 4, sw = 1.5, opacity = 1, extra = '' } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${extra ? ' ' + extra : ''}/>`;
}

export function circle(cx, cy, r, opts = {}) {
  const { fill = 'none', stroke = 'none', sw = 1.5, opacity = 1, extra = '' } = opts;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"${extra ? ' ' + extra : ''}/>`;
}

export function line(x1, y1, x2, y2, opts = {}) {
  const { stroke = C.ink, sw = 1.5, dash = '', opacity = 1, extra = '' } = opts;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${opacity}"${extra ? ' ' + extra : ''}/>`;
}

export function path(d, opts = {}) {
  const { fill = 'none', stroke = 'none', sw = 2, dash = '', opacity = 1, marker = '', extra = '' } = opts;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${opacity}"${marker ? ` marker-end="url(#m-${marker})"` : ''}${extra ? ' ' + extra : ''}/>`;
}

export function arrow(x1, y1, x2, y2, color = C.ink, opts = {}) {
  const { sw = 2, dash = '' } = opts;
  const key = markerKey(color);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#m-${key})"/>`;
}

export function markerKey(color) {
  const map = {
    [C.ink]: 'ink', [C.orange]: 'orange', [C.green]: 'green', [C.muted]: 'muted',
    [C.paper]: 'paper', [C.white]: 'paper', [C.dark]: 'ink', [C.cream]: 'paper',
    [C.orangePale]: 'paper', [C.orangeSoft]: 'orange',
  };
  return map[color] || 'ink';
}

export function arrowPath(d, color = C.ink, opts = {}) {
  const { sw = 2, dash = '' } = opts;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#m-${markerKey(color)})"/>`;
}

export function chip(x, y, label, opts = {}) {
  const { bg = C.cream, fg = C.ink, size = 13, h = 28, padX = 12, stroke = 'none', weight = 600 } = opts;
  const w = Math.ceil(measure(label, size)) + padX * 2;
  return {
    w,
    svg: rect(x, y, w, h, { fill: bg, stroke, rx: 2, sw: 1 }) + text(x + w / 2, y + h / 2 + size * 0.35, label, { size, fill: fg, weight, anchor: 'middle' }),
  };
}

export function badge(x, y, label, opts = {}) {
  return chip(x, y, label, opts).svg;
}

export function defs(extra = '') {
  const colors = { ink: C.ink, orange: C.orange, green: C.green, muted: C.muted, paper: C.paper };
  const markers = Object.entries(colors).map(([k, v]) => `<marker id="m-${k}" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse" markerUnits="strokeWidth"><path d="M0,0.6 L10,5 L0,9.4 z" fill="${v}"/></marker>`).join('');
  return `<defs>${markers}${extra}</defs>`;
}

export function dots(x, y, cols, rows, gap, r, color, opacity = 0.5) {
  let out = '';
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      out += circle(x + i * gap, y + j * gap, r, { fill: color, opacity });
    }
  }
  return out;
}

export function wrapSvg(w, h, inner, extraAttrs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"${extraAttrs ? ' ' + extraAttrs : ''}>${inner}</svg>`;
}

export function gridPattern(id, color = C.line, size = 32, opacity = 0.45) {
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${color}" stroke-width="1" opacity="${opacity}"/></pattern>`;
}

export function frame({ w = 960, h = 600, idx = '01', en = 'FIELD NOTE', title, subtitle, body, bg = C.paper, footer = 'INDIE CRAFT · 独立创造者手册', note = '图表是思考工具，不构成经营或收入承诺' }) {
  const inner = `
  ${defs()}
  <rect width="${w}" height="${h}" fill="${bg}"/>
  ${rect(0, 0, w, h, { fill: 'none', stroke: C.line, rx: 0, sw: 1.5 })}
  ${text(40, 42, `FIELD NOTE ${idx}`, { size: 12, weight: 700, ls: 2.2, fill: C.ink })}
  ${rect(22, 31, 10, 10, { fill: C.orange, rx: 1 })}
  ${text(w - 40, 42, `INDIE CRAFT / ${en}`, { size: 12, weight: 700, anchor: 'end', ls: 1.8, fill: C.muted })}
  ${line(40, 62, w - 40, 62, { stroke: C.line, sw: 1.5 })}
  ${text(40, 108, title, { size: 33, weight: 700, font: 'serif', fill: C.ink })}
  ${text(40, 138, subtitle, { size: 14.5, fill: C.muted })}
  ${body}
  ${line(40, h - 42, w - 40, h - 42, { stroke: C.line, sw: 1.5 })}
  ${text(40, h - 18, footer, { size: 11, ls: 1.4, weight: 600, fill: C.muted })}
  ${text(w - 40, h - 18, note, { size: 11, fill: C.muted, anchor: 'end' })}
  `;
  return wrapSvg(w, h, inner);
}
