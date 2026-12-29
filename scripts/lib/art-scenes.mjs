import { C, F, text, rect, circle, line, path, dots, wrapSvg, defs, gridPattern } from './art-core.mjs';

function leaf(cx, cy, rx, ry, rot, fill, opacity = 1) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}" transform="rotate(${rot} ${cx} ${cy})"/>`;
}

function sticky(x, y, w, h, rot, fill, rows, color = C.ink, size = 16) {
  const cx = x + w / 2, cy = y + h / 2;
  let s = `<g transform="rotate(${rot} ${cx} ${cy})">${rect(x + 6, y + 8, w, h, { fill: '#000', opacity: 0.10, rx: 3 })}${rect(x, y, w, h, { fill, stroke: 'rgba(36,38,32,0.14)', rx: 3, sw: 1.5 })}${rect(x + w / 2 - 24, y - 9, 48, 17, { fill: '#F8F8F5', opacity: 0.7, rx: 1 })}`;
  rows.forEach((r, i) => {
    if (r === '---') s += line(x + 18, y + 52 + i * 5, x + w - 18, y + 52 + i * 5, { stroke: color, sw: 2.5, opacity: 0.6 });
    else s += text(x + 18, y + 36 + i * 26, r, { size, weight: 700, fill: color, ls: 0.5 });
  });
  return s + '</g>';
}

function steam(x, y, color = C.muted, opacity = 0.45) {
  return `<path d="M ${x} ${y} C ${x - 14} ${y - 22}, ${x + 14} ${y - 38}, ${x} ${y - 60} C ${x - 12} ${y - 76}, ${x + 8} ${y - 88}, ${x + 2} ${y - 104}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="${opacity}"/>`;
}

function mug(x, y, scale = 1, color = '#FBF8F1') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="0" cy="98" rx="62" ry="12" fill="#000" opacity="0.10"/>
    <path d="M 46 24 C 94 20, 98 76, 44 74" fill="none" stroke="${C.ink}" stroke-width="8"/>
    <path d="M 46 24 C 90 21, 92 72, 46 72" fill="none" stroke="${color}" stroke-width="4.5"/>
    <path d="M -56 14 L 50 14 L 43 88 C 41 101 -41 101 -43 88 Z" fill="${color}" stroke="${C.ink}" stroke-width="3.5"/>
    <path d="M -54 34 L 48 34 L 46 52 L -51 52 Z" fill="${C.orange}"/>
    <ellipse cx="0" cy="14" rx="53" ry="11" fill="${color}" stroke="${C.ink}" stroke-width="3.5"/>
    <ellipse cx="-3" cy="15" rx="40" ry="7" fill="#8E6240"/>
  </g>`;
}

function plant(x, y, scale = 1, potColor = C.orange, tall = true) {
  const leaves = [];
  const stems = [];
  const spots = tall ? [[-70, -190, -34, 26, 46], [-30, -230, -8, 24, 50], [28, -220, 18, 24, 46], [74, -168, 42, 24, 44], [-102, -126, -62, 22, 38], [106, -108, 66, 22, 36], [-38, -138, -20, 22, 36]] : [[-64, -84, -38, 26, 40], [-20, -112, -10, 24, 42], [36, -102, 20, 24, 40], [76, -68, 46, 22, 36], [-84, -40, -68, 20, 32], [82, -34, 70, 20, 30]];
  spots.forEach(([lx, ly, rot, rx, ry], i) => {
    stems.push(`<path d="M ${x} ${y - 36} C ${x + lx * 0.3} ${y - 90}, ${x + lx * 0.8} ${y + ly + 40}, ${x + lx} ${y + ly}" fill="none" stroke="${C.green}" stroke-width="${5 * scale}" opacity="0.9"/>`);
    leaves.push(leaf(x + lx, y + ly, rx * scale, ry * scale, rot, i % 2 ? '#8A9E82' : C.green));
  });
  return `<g>${stems.join('')}
    <path d="M ${x - 52} ${y} L ${x + 52} ${y} L ${x + 40} ${y + 84} L ${x - 40} ${y + 84} Z" fill="${potColor}" stroke="${C.ink}" stroke-width="3.5"/>
    ${rect(x - 60, y - 12, 120, 20, { fill: '#F3D9C3', stroke: C.ink, sw: 3.5, rx: 4 })}
    ${leaves.join('')}
  </g>`;
}

function frame(w, h, bg, inner, label = 'INDIE CRAFT · STUDIO SERIES') {
  return wrapSvg(w, h, `${defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${inner}${text(w - 36, h - 28, label, { size: 11, weight: 700, fill: C.muted, anchor: 'end', ls: 2 })}`);
}

export function sceneStudioDesk() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#EFE8DB' });
  s += path('M 80 800 L 80 330 C 80 150, 260 70, 470 70 C 690 70 850 160 850 350 L 850 800 Z', { fill: '#E7DDCD' });
  s += circle(962, 168, 82, { fill: C.orange });
  s += circle(962, 168, 118, { stroke: C.orange, sw: 2, opacity: 0.4, extra: 'stroke-dasharray="4 9"' });
  s += dots(100, 92, 7, 4, 18, 2, C.green, 0.4);
  s += line(110, 220, 320, 220, { stroke: C.ink, sw: 4 });
  [[122, 162, 24, 58, C.orange], [150, 148, 20, 72, C.green], [174, 170, 26, 50, C.ink], [204, 156, 18, 64, C.sand]].forEach(([x, y, w, h, f]) => { s += rect(x, y, w, h, { fill: f, rx: 2 }); });
  s += sticky(132, 258, 160, 146, -5, '#F4C99F', ['TALK TO', 'USERS', '---', 'before code'], C.ink, 19);
  s += sticky(852, 252, 158, 140, 5, '#CFDCC6', ['SHIP', 'SMALL', '---', 'learn fast'], C.ink, 20);
  s += sticky(340, 108, 128, 104, 3, '#FBF8F1', ['WHAT', 'HURTS?'], C.orange, 20);
  // desk
  s += `<ellipse cx="600" cy="676" rx="540" ry="26" fill="#000" opacity="0.10"/>`;
  s += rect(28, 646, 1144, 40, { fill: C.wood, rx: 3 });
  s += line(36, 653, 1164, 653, { stroke: '#E3BC92', sw: 3, opacity: 0.8 });
  s += rect(28, 686, 1144, 40, { fill: C.woodDark });
  s += rect(28, 726, 1144, 16, { fill: '#8E6240' });
  // plant left
  s += plant(112, 640, 0.94, C.orange, true);
  // laptop
  s += `<ellipse cx="574" cy="654" rx="310" ry="18" fill="#000" opacity="0.12"/>`;
  s += rect(330, 330, 500, 308, { fill: C.ink, rx: 16 });
  s += rect(348, 348, 464, 272, { fill: '#F8F8F5', rx: 5 });
  s += rect(348, 348, 464, 38, { fill: '#EFE9DD', rx: 5 });
  s += rect(348, 372, 464, 14, { fill: '#EFE9DD' });
  [368, 388, 408].map((x, i) => circle(x, 367, 5.5, { fill: [C.orange, C.sand, C.green][i] })).join('');
  s += rect(490, 358, 180, 18, { fill: C.white, stroke: '#D7D2C6', rx: 9, sw: 1.5 });
  s += text(580, 371, 'myproduct.studio', { size: 11, fill: C.muted, anchor: 'middle', font: 'mono' });
  s += rect(348, 386, 88, 234, { fill: C.dark });
  s += rect(366, 406, 26, 26, { fill: C.orange, rx: 4 });
  s += text(379, 424, 'M', { size: 17, weight: 700, fill: C.ink, anchor: 'middle', font: 'serif' });
  [456, 482, 508, 534, 560, 586].forEach((y, i) => { s += rect(366, y, 48 - (i % 3) * 8, 6, { fill: C.cream, rx: 3, opacity: i === 0 ? 0.9 : 0.28 }); });
  s += circle(380, 598, 12, { fill: C.green });
  s += text(380, 602.5, 'Y', { size: 11, weight: 700, fill: C.cream, anchor: 'middle' });
  s += text(458, 424, 'Build something.', { size: 28, weight: 700, font: 'serif' });
  s += rect(716, 400, 78, 24, { fill: C.greenPale, stroke: C.line, rx: 12, sw: 1.5 });
  s += circle(730, 412, 4, { fill: C.green });
  s += text(740, 416, 'LIVE', { size: 10, weight: 700, fill: C.green, ls: 1 });
  [['VISITORS', '1,284', '+12%'], ['CUSTOMERS', '96', '+8']].forEach(([lab, val, delta], i) => {
    const x = 458 + i * 170;
    s += rect(x, 446, 158, 68, { fill: C.white, stroke: C.line, rx: 5, sw: 1.5 });
    s += text(x + 14, 466, lab, { size: 9.5, weight: 700, fill: C.muted, ls: 1.3 });
    s += text(x + 14, 498, val, { size: 28, weight: 700, font: 'serif' });
    s += text(x + 144, 496, delta, { size: 11, weight: 700, fill: i ? C.orange : C.green, anchor: 'end' });
  });
  s += rect(458, 530, 328, 76, { fill: C.white, stroke: C.line, rx: 5, sw: 1.5 });
  s += text(472, 550, 'GROWTH · LAST 30 DAYS', { size: 9.5, weight: 700, fill: C.muted, ls: 1.3 });
  [566, 580, 592].forEach((y) => { s += line(472, y, 770, y, { stroke: C.line, sw: 1 }); });
  s += path('M 472 594 C 500 590, 520 576, 546 580 C 574 584, 590 564, 616 560 C 646 556, 664 546, 692 536 C 718 528, 744 532, 770 520 L 770 602 L 472 602 Z', { fill: C.orange, opacity: 0.13 });
  s += path('M 472 594 C 500 590, 520 576, 546 580 C 574 584, 590 564, 616 560 C 646 556, 664 546, 692 536 C 718 528, 744 532, 770 520', { stroke: C.orange, sw: 3.5 });
  s += circle(770, 520, 5, { fill: C.orange, stroke: C.white, sw: 2 });
  s += rect(328, 636, 504, 10, { fill: '#A9A9A1', rx: 4 });
  s += rect(262, 644, 636, 22, { fill: '#D6D4CB', rx: 9 });
  s += rect(262, 664, 636, 5, { fill: '#B4B2A8', rx: 2 });
  s += rect(530, 644, 100, 8, { fill: '#B4B2A8', rx: 4 });
  // notebook foreground left
  s += `<g transform="rotate(-5 350 730)">${rect(214, 700, 280, 128, { fill: '#000', opacity: 0.10, rx: 8 })}${rect(208, 692, 280, 128, { fill: '#FBF8F1', stroke: '#DED7C8', rx: 8, sw: 2 })}${line(260, 692, 260, 820, { stroke: '#E2DBCB', sw: 2 })}${text(280, 726, 'THIS WEEK', { size: 13, weight: 700, fill: C.orange, ls: 1.8 })}${text(280, 756, '01  Talk to 5 users', { size: 15, weight: 600 })}${text(280, 782, '02  Ship one small thing', { size: 15, weight: 600 })}${text(280, 808, '03  Ask for the sale', { size: 15, weight: 600 })}</g>`;
  // mug right
  s += steam(1000, 590, C.ink, 0.28) + steam(1024, 586, C.ink, 0.22);
  s += mug(1006, 618, 1.35);
  // small phone
  s += `<g transform="rotate(14 856 708)">${rect(820, 676, 68, 120, { fill: C.ink, rx: 12 })}${rect(828, 688, 52, 92, { fill: '#F8F8F5', rx: 4 })}${circle(850, 706, 10, { fill: C.orange })}${rect(840, 726, 28, 5, { fill: C.ink, rx: 2.5 })}${rect(838, 738, 34, 4, { fill: C.muted, rx: 2, opacity: 0.5 })}${rect(840, 748, 22, 4, { fill: C.muted, rx: 2, opacity: 0.5 })}</g>`;
  return frame(1200, 800, '#EFE8DB', s, 'STUDIO DESK · 01');
}

export function sceneWritingNotes() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#E7D7C2' });
  for (let i = 0; i < 9; i++) s += line(0, 80 + i * 84, 1200, 80 + i * 84, { stroke: '#D8C4A9', sw: 2, opacity: 0.55 });
  s += rect(140, 88, 920, 640, { fill: '#F4EFE5', stroke: '#D9CBBA', rx: 10, sw: 3 });
  s += `<g transform="rotate(-3 600 400)">`;
  s += rect(310, 132, 580, 538, { fill: '#000', opacity: 0.10, rx: 8 });
  s += rect(300, 124, 580, 540, { fill: '#FCF9F2', stroke: '#DDD5C5', rx: 8, sw: 2.5 });
  s += line(590, 124, 590, 664, { stroke: '#E4DCCB', sw: 3 });
  s += rect(448, 240, 280, 208, { fill: C.orangePale, stroke: C.line, rx: 4, sw: 1.5, opacity: 0.75 });
  s += text(340, 190, 'WEEKLY NOTES', { size: 14, weight: 700, fill: C.orange, ls: 3 });
  s += text(340, 230, 'What did users actually do?', { size: 27, weight: 700, font: 'serif' });
  [282, 322, 362].forEach((y) => { s += text(340, y, '—', { size: 18, fill: C.orange, weight: 700 }); s += rect(364, y - 14, 300 + (y % 3) * 42, 7, { fill: C.ink, rx: 3.5, opacity: 0.72 }); s += rect(364, y + 2, 240 - (y % 5) * 10, 6, { fill: C.ink, rx: 3, opacity: 0.22 }); });
  s += circle(556, 502, 44, { fill: C.orange, stroke: C.ink, sw: 3 });
  s += path('M 538 502 L 550 514 L 576 486', { stroke: C.ink, sw: 5.5, extra: 'stroke-linecap="round" stroke-linejoin="round"' });
  s += text(616, 494, 'PAID PILOT', { size: 15, weight: 700, fill: C.ink, ls: 1.4 });
  s += text(616, 516, '3 of 5 said yes', { size: 15, fill: C.muted, font: 'mono' });
  s += line(340, 574, 840, 574, { stroke: C.line, sw: 2, dash: '3 7' });
  s += text(378, 614, 'Next: price test → landing page', { size: 18, fill: C.ink, weight: 600, font: 'mono' });
  s += `</g>`;
  // loose paper bottom left
  s += `<g transform="rotate(9 238 656)">${rect(116, 580, 244, 176, { fill: '#000', opacity: 0.08 })}${rect(110, 572, 244, 176, { fill: '#FBF8F1', stroke: '#DDD5C5', sw: 2 })}${text(134, 608, 'INTERVIEW #04', { size: 13, weight: 700, fill: C.green, ls: 1.5 })}${[630, 652, 674, 696, 718].map((y, i) => rect(134, y, 190 - i * 18, 6, { fill: C.ink, rx: 3, opacity: i === 0 ? 0.55 : 0.2 })).join('')}</g>`;
  // sticky notes top right
  s += sticky(900, 108, 148, 138, 6, '#CFDCC6', ['ASK', 'FOR THE', 'SALE'], C.ink, 22);
  s += sticky(880, 268, 138, 118, -5, '#F4C99F', ['CALL', '5 USERS'], C.ink, 20);
  // top-down coffee
  s += `<g transform="translate(968 598)"><circle cx="8" cy="12" r="92" fill="#000" opacity="0.10"/><circle cx="0" cy="0" r="96" fill="#FBF8F1" stroke="${C.ink}" stroke-width="4"/><circle cx="0" cy="0" r="76" fill="#FBF8F1" stroke="${C.ink}" stroke-width="3"/><circle cx="0" cy="0" r="64" fill="#8E6240"/><path d="M -30 -8 C -10 -34, 28 -30, 38 -4 C 20 10, -12 14, -30 -8 Z" fill="#F8E7D2" opacity="0.8"/><circle cx="94" cy="-24" r="30" fill="none" stroke="${C.ink}" stroke-width="11"/></g>`;
  // pen
  s += `<g transform="translate(80 112) rotate(20 760 560)"><rect x="620" y="548" width="270" height="22" fill="#000" opacity="0.10" rx="10"/><rect x="612" y="538" width="270" height="22" fill="${C.orange}" rx="10"/><rect x="630" y="538" width="18" height="22" fill="${C.ink}"/><polygon points="882,538 928,549 882,560" fill="${C.sand}"/><polygon points="914,546 928,549 914,552" fill="${C.ink}"/><rect x="842" y="538" width="12" height="22" fill="${C.ink}" opacity="0.5"/></g>`;
  // plant corner top-left
  s += `<g opacity="0.95">${leaf(66, 68, 52, 106, -32, C.green)}${leaf(128, 42, 44, 96, 22, '#8A9E82')}${leaf(24, 162, 42, 88, 52, C.green)}${leaf(142, 128, 36, 76, 68, '#5F7358')}</g>`;
  s += dots(1012, 630, 5, 4, 16, 2, C.ink, 0.22);
  return frame(1200, 800, '#E7D7C2', s, 'WRITING DESK · 02');
}

export function sceneDesignWall() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#F0ECE3' });
  s += dots(58, 60, 7, 4, 18, 2, C.ink, 0.2);
  s += rect(60, 74, 1080, 652, { fill: '#E5D7C3', stroke: '#D2C0A6', rx: 8, sw: 3 });
  s += rect(84, 98, 1032, 604, { fill: '#F7F3EA', stroke: '#DFD6C7', rx: 4, sw: 2 });
  s += gridPattern('wallgrid', '#DED6C8', 40, 0.55);
  s += rect(84, 98, 1032, 604, { fill: 'url(#wallgrid)', rx: 4 });
  s += text(116, 148, 'PROTOTYPE / v0.1', { size: 14, weight: 700, fill: C.muted, ls: 3 });
  s += text(116, 190, '把想法钉在墙上，直到它变得清楚。', { size: 30, weight: 700, font: 'serif' });
  // wireframe sheet 1
  s += `<g transform="translate(48 0)"><g transform="rotate(-3 350 420)">`;
  s += rect(164, 248, 364, 420, { fill: '#000', opacity: 0.10 }); s += rect(156, 238, 364, 420, { fill: C.white, stroke: C.ink, sw: 3 });
  s += rect(156, 238, 364, 52, { fill: C.ink }); s += text(178, 270, 'LANDING PAGE / WIREFRAME', { size: 12, weight: 700, fill: C.cream, ls: 1.5 });
  s += circle(182, 328, 10, { fill: C.orange }); s += rect(200, 320, 90, 12, { fill: C.ink, rx: 6 });
  [380, 416, 452].forEach((x) => { s += rect(x, 320, 34, 10, { fill: C.ink, rx: 5, opacity: 0.3 }); });
  s += rect(184, 368, 190, 26, { fill: C.ink, rx: 3 }); s += rect(184, 406, 150, 26, { fill: C.ink, rx: 3, opacity: 0.55 });
  s += rect(184, 450, 138, 7, { fill: C.ink, rx: 3.5, opacity: 0.25 }); s += rect(184, 466, 112, 7, { fill: C.ink, rx: 3.5, opacity: 0.25 });
  s += rect(184, 502, 118, 38, { fill: C.orange, stroke: C.ink, sw: 2.5, rx: 3 }); s += text(243, 527, 'START', { size: 12, weight: 700, fill: C.ink, anchor: 'middle', ls: 1.5 });
  s += rect(390, 368, 104, 148, { fill: C.cream, stroke: C.ink, sw: 2.5, rx: 3 }); s += line(390, 368, 494, 516, { stroke: C.ink, sw: 1.5, opacity: 0.4 }); s += line(494, 368, 390, 516, { stroke: C.ink, sw: 1.5, opacity: 0.4 });
  s += rect(184, 574, 310, 52, { fill: C.greenPale, stroke: C.line, rx: 3 }); s += text(200, 596, 'A small promise, clearly stated.', { size: 13, weight: 700 }); s += text(200, 614, 'Then one obvious next step.', { size: 12, fill: C.muted });
  s += circle(338, 248, 8, { fill: C.orange, stroke: C.ink, sw: 2 }); s += `</g></g>`;
  // wireframe sheet 2 (mobile + dashboard blocks)
  s += `<g transform="rotate(2.5 704 380)">`;
  s += rect(580, 196, 256, 376, { fill: '#000', opacity: 0.09 }); s += rect(572, 188, 256, 376, { fill: C.white, stroke: C.ink, sw: 3 });
  s += rect(572, 188, 256, 42, { fill: C.cream }); s += line(572, 230, 828, 230, { stroke: C.ink, sw: 2.5 });
  s += circle(592, 209, 6, { fill: C.orange });
  [650, 740, 800].forEach((x, i) => { s += rect(x, 204, 36, 9, { fill: C.ink, rx: 4.5, opacity: 0.35 }); });
  s += rect(592, 252, 102, 76, { fill: C.orangePale, stroke: C.ink, sw: 2, rx: 3 }); s += rect(706, 252, 102, 76, { fill: C.greenPale, stroke: C.ink, sw: 2, rx: 3 });
  s += text(606, 278, 'USERS', { size: 9, weight: 700, fill: C.muted, ls: 1.2 }); s += text(606, 310, '128', { size: 30, weight: 700, font: 'serif' });
  s += text(720, 278, 'PAYING', { size: 9, weight: 700, fill: C.muted, ls: 1.2 }); s += text(720, 310, '12', { size: 30, weight: 700, font: 'serif' });
  s += rect(592, 344, 216, 112, { fill: C.cream, stroke: C.ink, sw: 2, rx: 3 });
  s += path('M 610 432 C 636 428, 648 408, 674 414 C 700 420, 714 384, 738 380 C 758 376, 774 388, 792 372', { stroke: C.orange, sw: 4 });
  s += circle(792, 372, 5, { fill: C.orange, stroke: C.ink, sw: 2 });
  [474, 496, 518].forEach((y, i) => { s += circle(602, y, 9, { fill: i === 0 ? C.green : C.cream, stroke: C.ink, sw: 2 }); s += rect(620, y - 5, 132 - i * 16, 8, { fill: C.ink, rx: 4, opacity: 0.3 }); });
  s += circle(700, 198, 8, { fill: C.ink, stroke: C.cream, sw: 2 }); s += `</g>`;
  // swatches
  s += `<g transform="rotate(-1 880 603)">`;
  s += rect(772, 556, 250, 106, { fill: C.white, stroke: C.ink, sw: 3 });
  s += text(790, 580, 'PALETTE', { size: 10, weight: 700, fill: C.muted, ls: 2 });
  [C.ink, C.orange, C.green, C.cream, C.sand].forEach((f, i) => { s += rect(790 + i * 44, 592, 34, 50, { fill: f, stroke: C.ink, sw: 1.5, rx: 2 }); });
  s += `</g>`;
  // sticky notes
  s += sticky(40, 210, 150, 138, -7, '#F4C99F', ['WHO IS', 'IT FOR?', '---', 'one person'], C.ink, 19);
  s += sticky(902, 108, 156, 132, 5, '#CFDCC6', ['ONE', 'OBVIOUS', 'ACTION'], C.ink, 20);
  s += sticky(864, 316, 140, 124, -4, '#FBF8F1', ['PRICE', 'TEST', '---'], C.orange, 19);
  // pins
  [[386, 248, C.orange], [700, 198, C.ink], [896, 118, C.green], [940, 326, C.orange]].forEach(([x, y, f]) => { s += circle(x, y, 11, { fill: C.ink, opacity: 0.18 }); s += circle(x - 1, y - 2, 7, { fill: f, stroke: C.ink, sw: 2 }); });
  s += line(48, 706, 250, 726, { stroke: C.ink, sw: 9, extra: 'stroke-linecap="round"' });
  return frame(1200, 800, '#F0ECE3', s, 'DESIGN WALL · 03');
}

export function sceneShippingCode() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#DDE5D6' });
  s += circle(990, 170, 150, { fill: C.orange, opacity: 0.92 });
  s += circle(990, 170, 190, { stroke: C.ink, sw: 2, opacity: 0.25, extra: 'stroke-dasharray="5 10"' });
  s += dots(74, 76, 8, 5, 19, 2.2, C.ink, 0.25);
  s += text(74, 174, 'SHIPPING DAY', { size: 15, weight: 700, fill: C.ink, ls: 4 });
  s += text(74, 232, 'Ship. Measure.', { size: 48, weight: 700, font: 'serif' });
  s += text(74, 288, 'Learn. Repeat.', { size: 48, weight: 700, font: 'serif', fill: C.green });
  s += sticky(742, 124, 170, 152, 5, '#FBF8F1', ['DONE IS', 'BETTER', 'THAN', 'PERFECT'], C.ink, 20);
  s += `<ellipse cx="600" cy="642" rx="530" ry="24" fill="#000" opacity="0.10"/>`;
  s += rect(24, 610, 1152, 38, { fill: '#2F352F', rx: 3 });
  s += line(32, 617, 1168, 617, { stroke: '#4B534A', sw: 3 });
  s += rect(24, 648, 1152, 36, { fill: '#1C211C' });
  // laptop right
  s += rect(548, 286, 516, 316, { fill: '#151915', rx: 16 });
  s += rect(566, 304, 480, 280, { fill: '#1F2620', rx: 5 });
  s += rect(566, 304, 480, 36, { fill: '#2E372F', rx: 5 });
  [586, 606, 626].forEach((x, i) => { s += circle(x, 322, 5.5, { fill: [C.orange, C.sand, C.green][i] }); });
  s += text(806, 327, 'zsh — indiecraft', { size: 11, fill: '#AEB8A8', anchor: 'middle', font: 'mono' });
  s += text(588, 372, '$ npx ship --small', { size: 16, fill: C.orange, font: 'mono', weight: 700 });
  s += text(588, 402, '✓ validated problem', { size: 14, fill: '#B9C8B2', font: 'mono' });
  s += text(588, 428, '✓ built smallest version', { size: 14, fill: '#B9C8B2', font: 'mono' });
  s += text(588, 454, '✓ landing page live', { size: 14, fill: '#B9C8B2', font: 'mono' });
  s += text(588, 480, '→ first 10 users ...', { size: 14, fill: C.cream, font: 'mono' });
  s += text(588, 514, '$ echo "feedback > assumptions"', { size: 14, fill: C.orangeSoft, font: 'mono' });
  s += rect(588, 534, 13, 20, { fill: C.orange });
  s += `<polygon points="1018,304 1080,304 978,584 916,584" fill="#FFFFFF" opacity="0.04"/>`;
  s += rect(536, 590, 540, 10, { fill: '#9FA39B', rx: 4 });
  s += rect(444, 598, 724, 22, { fill: '#C7CBC2', rx: 9 });
  s += rect(444, 618, 724, 5, { fill: '#A9AEA4', rx: 2 });
  s += rect(750, 598, 112, 8, { fill: '#A9AEA4', rx: 4 });
  // plant left
  s += plant(190, 604, 1.25, '#F3D9C3', true);
  // coffee + notebook foreground
  s += `<g transform="rotate(8 392 720)">${rect(292, 662, 62, 112, { fill: C.ink, rx: 11 })}${rect(299, 672, 48, 88, { fill: '#F8F8F5', rx: 4 })}${circle(323, 690, 9, { fill: C.green })}${rect(312, 710, 26, 5, { fill: C.ink, rx: 2.5 })}${rect(310, 722, 30, 4, { fill: C.muted, rx: 2, opacity: 0.5 })}</g>`;
  s += steam(1010, 558, C.ink, 0.26) + steam(1034, 552, C.ink, 0.2);
  s += mug(1000, 588, 1.35, '#FBF8F1');
  s += `<g transform="rotate(-6 400 750)">${rect(246, 704, 312, 106, { fill: '#000', opacity: 0.10, rx: 6 })}${rect(240, 696, 312, 106, { fill: '#FBF8F1', stroke: '#DCD6CA', rx: 6, sw: 2.5 })}${text(264, 728, 'BUG LIST → FEATURE LIST', { size: 12, weight: 700, fill: C.orange, ls: 1.6 })}${[752, 772, 792].map((y, i) => { return circle(270, y - 5, 4, { fill: i === 0 ? C.green : C.cream, stroke: C.ink, sw: 1.5 }) + rect(284, y - 9, 220 - i * 28, 7, { fill: C.ink, rx: 3.5, opacity: i === 0 ? 0.65 : 0.24 }); }).join('')}</g>`;
  return frame(1200, 800, '#DDE5D6', s, 'SHIPPING DAY · 04');
}

export function sceneRecordingKit() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#F2ECE2' });
  s += path('M 100 800 L 100 280 C 100 126, 250 58, 430 58 C 610 58 760 126 760 280 L 760 800 Z', { fill: '#E9E0D1' });
  s += circle(940, 184, 122, { fill: C.orange, opacity: 0.9 });
  s += circle(940, 184, 160, { stroke: C.ink, sw: 1.5, opacity: 0.3, extra: 'stroke-dasharray="4 9"' });
  s += dots(84, 92, 6, 4, 18, 2, C.green, 0.45);
  s += rect(820, 104, 128, 42, { fill: C.ink, rx: 4 });
  s += circle(842, 125, 6, { fill: C.orange });
  s += text(858, 130, 'ON AIR', { size: 13, weight: 700, fill: C.cream, ls: 2 });
  s += sticky(860, 344, 156, 136, 5, '#CFDCC6', ['IDEAS', 'WORTH', 'SHARING'], C.ink, 20);
  s += sticky(96, 300, 150, 140, -6, '#F4C99F', ['ONE', 'QUESTION', '---', 'one episode'], C.ink, 18);
  // desk
  s += `<ellipse cx="600" cy="666" rx="540" ry="24" fill="#000" opacity="0.10"/>`;
  s += rect(28, 636, 1144, 42, { fill: C.wood, rx: 3 });
  s += line(36, 643, 1164, 643, { stroke: '#E3BC92', sw: 3, opacity: 0.8 });
  s += rect(28, 678, 1144, 42, { fill: C.woodDark });
  s += rect(28, 720, 1144, 16, { fill: '#8E6240' });
  // microphone with boom arm
  s += `<path d="M 1140 120 L 840 190 L 560 332" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M 1140 120 L 840 190 L 560 332" fill="none" stroke="#4A5148" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += circle(840, 190, 12, { fill: C.orange, stroke: C.ink, sw: 3 });
  s += circle(1140, 120, 16, { fill: C.ink });
  s += `<g transform="rotate(18 520 372)">`;
  s += rect(486, 244, 68, 120, { fill: '#3A4039', stroke: C.ink, sw: 4, rx: 10 });
  for (let i = 0; i < 6; i++) s += line(492, 262 + i * 14, 548, 262 + i * 14, { stroke: '#697267', sw: 2.5, opacity: 0.75 });
  s += rect(480, 360, 80, 14, { fill: C.ink, rx: 4 });
  s += rect(506, 374, 28, 86, { fill: '#3A4039', stroke: C.ink, sw: 3.5, rx: 5 });
  s += `<path d="M 470 404 C 450 470, 560 512, 620 462" fill="none" stroke="${C.ink}" stroke-width="5"/>`;
  s += circle(520, 248, 12, { fill: C.orange, stroke: C.ink, sw: 3 });
  s += `</g>`;
  // laptop center-left with waveform
  s += rect(254, 392, 410, 252, { fill: C.ink, rx: 13 });
  s += rect(270, 408, 378, 218, { fill: '#F8F8F5', rx: 4 });
  s += text(292, 444, 'THE INDIE MIC', { size: 12, weight: 700, fill: C.orange, ls: 2.4 });
  s += text(292, 478, 'Episode 12 · Shipping small', { size: 21, weight: 700, font: 'serif' });
  const bars = [18, 42, 30, 62, 84, 54, 36, 70, 92, 44, 26, 58, 76, 40, 24, 50, 68, 34, 20, 46, 60, 28, 16, 38, 54, 30, 22, 44, 36, 18];
  bars.forEach((h, i) => { s += rect(292 + i * 11.6, 580 - h, 6.5, h, { fill: i % 5 === 0 ? C.orange : i % 3 === 0 ? C.green : C.ink, rx: 3, opacity: i % 4 === 0 ? 1 : 0.72 }); });
  s += line(292, 580, 636, 580, { stroke: C.line, sw: 1.5 });
  s += circle(310, 600, 7, { fill: C.orange }); s += text(324, 604, '00:42 / 18:30', { size: 10.5, fill: C.muted, font: 'mono' });
  s += rect(244, 640, 430, 9, { fill: '#A9A9A1', rx: 4 }); s += rect(188, 648, 542, 19, { fill: '#D6D4CB', rx: 8 }); s += rect(188, 665, 542, 4, { fill: '#B4B2A8', rx: 2 });
  // headphones on desk
  s += `<g transform="translate(730 664) rotate(-8)"><path d="M -72 10 C -72 -92, 72 -92, 72 10" fill="none" stroke="${C.ink}" stroke-width="14" stroke-linecap="round"/><rect x="-92" y="-2" width="40" height="68" rx="16" fill="${C.orange}" stroke="${C.ink}" stroke-width="4"/><rect x="52" y="-2" width="40" height="68" rx="16" fill="${C.orange}" stroke="${C.ink}" stroke-width="4"/></g>`;
  // plant right
  s += plant(1072, 630, 0.95, C.green, true);
  // mug
  s += steam(878, 600, C.ink, 0.25) + mug(870, 620, 1.05);
  return frame(1200, 800, '#F2ECE2', s, 'RECORDING KIT · 05');
}

export function sceneReadingStack() {
  let s = '';
  s += rect(0, 0, 1200, 800, { fill: '#EAE2D4' });
  s += path('M 70 800 L 70 360 C 70 176, 230 88, 420 88 C 610 88 770 176 770 360 L 770 800 Z', { fill: '#E1D6C5' });
  s += dots(84, 84, 6, 4, 18, 2, C.ink, 0.2);
  s += circle(984, 170, 112, { fill: C.orange, opacity: 0.92 });
  s += circle(984, 170, 150, { stroke: C.orange, sw: 2, opacity: 0.38, extra: 'stroke-dasharray="4 9"' });
  s += sticky(994, 352, 160, 132, 4, '#FBF8F1', ['READ', 'SLOWLY', '---', 'apply one idea'], C.ink, 17);
  // desk
  s += `<ellipse cx="560" cy="672" rx="500" ry="26" fill="#000" opacity="0.10"/>`;
  s += rect(28, 642, 1144, 40, { fill: C.wood, rx: 3 });
  s += line(36, 649, 1164, 649, { stroke: '#E3BC92', sw: 3, opacity: 0.8 });
  s += rect(28, 682, 1144, 40, { fill: C.woodDark });
  s += rect(28, 722, 1144, 16, { fill: '#8E6240' });
  // stack of books
  const books = [
    { x: 300, y: 590, w: 470, h: 56, c: C.ink, label: 'REWORK', tc: C.cream, rot: -1.5 },
    { x: 284, y: 542, w: 448, h: 50, c: C.orange, label: 'THE MOM TEST', tc: C.ink, rot: 1 },
    { x: 306, y: 496, w: 452, h: 48, c: C.green, label: 'COMPANY OF ONE', tc: C.cream, rot: -1 },
    { x: 292, y: 452, w: 438, h: 46, c: '#FBF8F1', label: 'THE MINIMALIST ENTREPRENEUR', tc: C.ink, rot: 1.6, border: true },
    { x: 316, y: 410, w: 424, h: 44, c: C.sand, label: 'START SMALL, STAY SMALL', tc: C.ink, rot: -1.2 },
  ];
  books.forEach((b) => {
    s += `<g transform="rotate(${b.rot} ${b.x + b.w / 2} ${b.y + b.h / 2})">${rect(b.x + 6, b.y + 8, b.w, b.h, { fill: '#000', opacity: 0.12, rx: 4 })}${rect(b.x, b.y, b.w, b.h, { fill: b.c, stroke: C.ink, sw: 3, rx: 4 })}${rect(b.x + 16, b.y + 10, 16, b.h - 20, { fill: b.tc, opacity: 0.22, rx: 2 })}${text(b.x + 52, b.y + b.h / 2 + 6, b.label, { size: b.label.length > 22 ? 15 : 17, weight: 700, fill: b.tc, ls: 1.3, font: 'serif' })}${line(b.x + b.w - 60, b.y + 14, b.x + b.w - 60, b.y + b.h - 14, { stroke: b.tc, sw: 1.5, opacity: 0.3 })}</g>`;
  });
  // open book on top
  s += `<g transform="rotate(-2 540 350)">`;
  s += path('M 332 390 C 400 372, 480 380, 540 404 C 600 380, 680 372, 748 390 L 736 322 C 670 308, 596 314, 540 338 C 484 314, 410 308, 344 322 Z', { fill: '#000', opacity: 0.10 });
  s += path('M 332 382 C 400 364, 480 372, 540 396 C 600 372, 680 364, 748 382 L 736 314 C 670 300, 596 306, 540 330 C 484 306, 410 300, 344 314 Z', { fill: '#FCF9F2', stroke: C.ink, sw: 3.5 });
  s += path('M 540 330 L 540 396', { stroke: C.ink, sw: 2.5 });
  [336, 350, 364].forEach((off, i) => { s += path(`M 362 ${346 + off} C 410 ${332 + off}, 466 ${338 + off}, 512 ${356 + off}`, { stroke: C.muted, sw: 2.5, opacity: 0.5 }); s += path(`M 568 ${356 + off} C 614 ${338 + off}, 670 ${332 + off}, 716 ${346 + off}`, { stroke: C.muted, sw: 2.5, opacity: 0.5 }); });
  s += `</g>`;
  // bookmark ribbon
  s += path('M 560 390 L 560 452 L 572 438 L 584 452 L 584 392 Z', { fill: C.orange, stroke: C.ink, sw: 2 });
  // lamp right
  s += `<g><ellipse cx="930" cy="648" rx="76" ry="14" fill="${C.ink}"/><rect x="922" y="404" width="14" height="236" fill="${C.ink}"/><circle cx="929" cy="404" r="16" fill="${C.orange}" stroke="${C.ink}" stroke-width="4"/><path d="M 862 266 L 1004 330 L 1028 268 L 880 214 Z" fill="${C.green}" stroke="${C.ink}" stroke-width="4"/><circle cx="980" cy="306" r="16" fill="#F8E6B8"/><path d="M 986 326 L 1010 506 L 886 500 L 884 320 Z" fill="#F8E6B8" opacity="0.22"/></g>`;
  // mug + glasses
  s += steam(214, 600, C.ink, 0.28) + steam(238, 596, C.ink, 0.22) + mug(230, 616, 1.25, '#FBF8F1');
  s += `<g transform="translate(800 646) rotate(-10)"><circle cx="-28" cy="0" r="23" fill="none" stroke="${C.ink}" stroke-width="4.5"/><circle cx="28" cy="0" r="23" fill="none" stroke="${C.ink}" stroke-width="4.5"/><path d="M -5 -2 C -2 -9, 2 -9, 5 -2" fill="none" stroke="${C.ink}" stroke-width="4.5"/><line x1="-51" y1="-4" x2="-88" y2="-16" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/><line x1="51" y1="-4" x2="88" y2="-16" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/></g>`;
  // plant left
  s += plant(132, 640, 1.05, C.orange, true);
  return frame(1200, 800, '#EAE2D4', s, 'READING CORNER · 06');
}

export function sceneMap() {
  return {
    'studio-desk': sceneStudioDesk(),
    'writing-notes': sceneWritingNotes(),
    'design-wall': sceneDesignWall(),
    'shipping-code': sceneShippingCode(),
    'recording-kit': sceneRecordingKit(),
    'reading-stack': sceneReadingStack(),
  };
}
