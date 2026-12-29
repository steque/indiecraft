import { C, F, text, rect, circle, line, path, arrowPath, dots, wrapSvg, defs, esc } from './art-core.mjs';

function sticky(x, y, w, h, rot, fill, rows, accent = C.ink) {
  const cx = x + w / 2, cy = y + h / 2;
  let s = `<g transform="rotate(${rot} ${cx} ${cy})">`;
  s += rect(x + 4, y + 5, w, h, { fill: '#000000', opacity: 0.08, rx: 2 });
  s += rect(x, y, w, h, { fill, stroke: 'rgba(36,38,32,0.12)', rx: 2, sw: 1 });
  s += rect(x + w / 2 - 18, y - 7, 36, 13, { fill: C.paper, opacity: 0.75, rx: 1 });
  rows.forEach((r, i) => {
    if (r === '---') {
      s += line(x + 14, y + 46 + i * 4, x + w - 14, y + 46 + i * 4, { stroke: accent, sw: 2, opacity: 0.7 });
    } else {
      s += text(x + 13, y + 28 + i * 19, r, { size: 11.5, weight: 700, fill: accent, ls: 0.6 });
    }
  });
  s += `</g>`;
  return s;
}

function leaf(cx, cy, rx, ry, rot, fill) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${rot} ${cx} ${cy})"/>`;
}

export function heroStudio() {
  const w = 760, h = 720;
  let s = '';
  s += rect(0, 0, w, h, { fill: '#F1ECE2', rx: 0 });
  s += `<rect x="16" y="16" width="${w - 32}" height="${h - 32}" rx="14" fill="none" stroke="#DCD5C7" stroke-width="1.5"/>`;
  s += path('M 62 690 L 62 316 C 62 130 210 58 380 58 C 550 58 698 130 698 316 L 698 690 Z', { fill: '#E9E0D1' });
  s += path('M 62 690 L 62 316 C 62 130 210 58 380 58 C 550 58 698 130 698 316 L 698 690', { stroke: '#D9CFBE', sw: 1.5 });
  s += dots(84, 82, 7, 4, 13, 1.6, C.green, 0.35);
  s += dots(622, 400, 5, 5, 13, 1.6, C.ink, 0.22);

  // Sun + orbit
  s += circle(612, 142, 86, { stroke: C.orange, sw: 1.5, opacity: 0.45, extra: 'stroke-dasharray="3 7"' });
  s += circle(612, 142, 56, { fill: C.orange });
  s += path('M 584 142 A 28 28 0 0 1 640 142', { stroke: C.orangePale, sw: 3, opacity: 0.5 });
  s += circle(540, 78, 5, { fill: C.green });
  s += circle(694, 196, 4, { fill: C.ink, opacity: 0.5 });

  // Shelf
  s += line(92, 150, 236, 150, { stroke: C.ink, sw: 3 });
  s += rect(104, 108, 15, 42, { fill: C.orange, rx: 1 });
  s += rect(121, 98, 13, 52, { fill: C.green, rx: 1 });
  s += rect(136, 116, 18, 34, { fill: C.ink, rx: 1 });
  s += rect(156, 104, 12, 46, { fill: C.sand, rx: 1 });
  s += line(192, 150, 192, 128, { stroke: C.ink, sw: 2 });
  s += leaf(186, 118, 10, 16, -32, C.green);
  s += leaf(198, 115, 10, 17, 26, C.green);
  s += circle(192, 124, 6, { fill: C.green });
  s += `<path d="M 180 150 L 186 132 L 198 132 L 204 150 Z" fill="${C.orangeSoft}" stroke="${C.ink}" stroke-width="1.6"/>`;

  // Sticky notes
  s += sticky(92, 210, 106, 108, -5, '#F4C99F', ['TALK TO', 'USERS', '---', 'not build', 'first'], C.ink);
  s += sticky(620, 224, 104, 98, 4, '#CFDCC6', ['SHIP', 'SMALL', '---', 'learn fast'], C.ink);
  s += sticky(100, 332, 92, 86, 3, '#FBF8F1', ['WHAT', 'HURTS?', '---'], C.orange);

  // Dotted connector from notes to laptop
  s += path('M 196 262 C 250 250, 240 300, 262 330', { stroke: C.orange, sw: 1.7, dash: '3 6', opacity: 0.75 });
  s += circle(262, 330, 4, { fill: C.orange });

  // Desk
  s += `<ellipse cx="380" cy="552" rx="330" ry="16" fill="#000000" opacity="0.10"/>`;
  s += rect(20, 530, 720, 26, { fill: C.wood, rx: 2 });
  s += line(24, 534, 736, 534, { stroke: '#E0B78C', sw: 2, opacity: 0.8 });
  s += rect(20, 556, 720, 24, { fill: C.woodDark, rx: 0 });
  s += rect(20, 580, 720, 8, { fill: '#8E6240', rx: 0, opacity: 0.7 });

  // Plant right (behind mug)
  s += path('M 704 548 C 700 490, 690 450, 666 418', { stroke: C.green, sw: 3 });
  s += path('M 708 548 C 714 490, 730 462, 742 438', { stroke: C.green, sw: 3 });
  s += path('M 706 548 C 706 500, 706 466, 704 428', { stroke: C.green, sw: 2.6 });
  s += leaf(660, 414, 15, 28, -34, C.green);
  s += leaf(676, 444, 13, 24, -58, '#8A9E82');
  s += leaf(744, 436, 15, 27, 32, C.green);
  s += leaf(732, 466, 12, 22, 62, '#8A9E82');
  s += leaf(702, 420, 14, 26, -6, '#5F7358');
  s += leaf(696, 468, 12, 22, -26, C.green);
  s += `<path d="M 680 548 L 734 548 L 727 606 L 688 606 Z" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/>`;
  s += rect(676, 542, 62, 11, { fill: C.orangeSoft, stroke: C.ink, sw: 2, rx: 2 });
  s += line(696, 568, 716, 568, { stroke: C.ink, sw: 1.5, opacity: 0.3 });
  s += line(694, 580, 718, 580, { stroke: C.ink, sw: 1.5, opacity: 0.3 });

  // Laptop shadow
  s += `<ellipse cx="426" cy="528" rx="236" ry="13" fill="#000000" opacity="0.12"/>`;
  // Laptop screen
  s += rect(250, 254, 356, 252, { fill: C.ink, rx: 12 });
  s += rect(262, 266, 332, 226, { fill: '#F8F8F5', rx: 4 });
  // browser bar
  s += rect(262, 266, 332, 28, { fill: '#EFE9DD', rx: 4 });
  s += rect(262, 282, 332, 12, { fill: '#EFE9DD', rx: 0 });
  s += circle(278, 280, 4, { fill: C.orange });
  s += circle(292, 280, 4, { fill: C.sand });
  s += circle(306, 280, 4, { fill: C.green });
  s += rect(360, 273, 136, 14, { fill: C.white, stroke: '#D7D2C6', rx: 7, sw: 1 });
  s += text(428, 283, 'myproduct.studio', { size: 8.5, fill: C.muted, anchor: 'middle', font: 'mono' });
  // sidebar
  s += rect(262, 294, 62, 198, { fill: C.dark });
  s += rect(274, 308, 18, 18, { fill: C.orange, rx: 3 });
  s += text(283, 321, 'M', { size: 12, weight: 700, fill: C.ink, anchor: 'middle', font: 'serif' });
  s += rect(274, 344, 38, 6, { fill: C.cream, rx: 3, opacity: 0.95 });
  [362, 380, 398, 416, 434].forEach((yy, i) => {
    s += rect(274, yy, 28 - (i % 2) * 6, 4, { fill: C.cream, rx: 2, opacity: i === 0 ? 0.45 : 0.28 });
  });
  s += circle(286, 470, 9, { fill: C.green });
  s += text(286, 473.5, 'Y', { size: 9, weight: 700, fill: C.cream, anchor: 'middle' });

  // main area
  s += text(340, 322, 'Build something.', { size: 17, weight: 700, font: 'serif', fill: C.ink });
  s += rect(520, 307, 54, 18, { fill: C.greenPale, stroke: C.line, rx: 9, sw: 1 });
  s += circle(530, 316, 3, { fill: C.green });
  s += text(537, 319.5, 'LIVE', { size: 7.5, weight: 700, fill: C.green, ls: 0.8 });
  // stat cards
  s += rect(340, 336, 112, 50, { fill: C.white, stroke: C.line, rx: 4, sw: 1 });
  s += text(350, 351, 'VISITORS', { size: 6.8, weight: 700, fill: C.muted, ls: 1 });
  s += text(350, 373, '1,284', { size: 19, weight: 700, font: 'serif' });
  s += text(430, 372, '+12%', { size: 8, weight: 700, fill: C.green, anchor: 'end' });
  s += rect(462, 336, 112, 50, { fill: C.white, stroke: C.line, rx: 4, sw: 1 });
  s += text(472, 351, 'CUSTOMERS', { size: 6.8, weight: 700, fill: C.muted, ls: 1 });
  s += text(472, 373, '96', { size: 19, weight: 700, font: 'serif' });
  s += text(552, 372, '+8', { size: 8, weight: 700, fill: C.orange, anchor: 'end' });
  // chart card
  s += rect(340, 396, 234, 76, { fill: C.white, stroke: C.line, rx: 4, sw: 1 });
  s += text(350, 412, 'GROWTH', { size: 6.8, weight: 700, fill: C.muted, ls: 1 });
  s += text(564, 412, 'Last 30 days', { size: 7.5, fill: C.muted, anchor: 'end' });
  [432, 444, 456].forEach((yy) => s += line(350, yy, 562, yy, { stroke: C.line, sw: 0.7, opacity: 0.8 }));
  s += path('M 350 454 C 372 450, 388 444, 406 446 C 426 448, 438 430, 456 428 C 474 426, 488 420, 506 410 C 522 402, 542 406, 562 396 L 562 460 L 350 460 Z', { fill: C.orange, opacity: 0.12 });
  s += path('M 350 454 C 372 450, 388 444, 406 446 C 426 448, 438 430, 456 428 C 474 426, 488 420, 506 410 C 522 402, 542 406, 562 396', { stroke: C.orange, sw: 2.4 });
  s += circle(562, 396, 3.5, { fill: C.orange, stroke: C.white, sw: 1.5 });
  // backlog strip
  s += text(350, 486, 'Next: talk to 5 users', { size: 8, fill: C.muted });
  s += rect(470, 477, 104, 12, { fill: C.cream, rx: 6 });
  s += rect(470, 477, 62, 12, { fill: C.green, rx: 6 });
  // screen glare
  s += `<polygon points="470,266 532,266 430,492 368,492" fill="#FFFFFF" opacity="0.07"/>`;

  // Laptop base
  s += rect(246, 506, 364, 8, { fill: '#A9A9A1', rx: 3 });
  s += rect(198, 512, 460, 17, { fill: '#D6D4CB', rx: 7 });
  s += rect(198, 528, 460, 4, { fill: '#B4B2A8', rx: 2 });
  s += rect(386, 512, 80, 6, { fill: '#B4B2A8', rx: 3 });
  s += line(230, 520, 262, 520, { stroke: '#9E9C93', sw: 1.5 });
  s += line(624, 520, 656, 520, { stroke: '#9E9C93', sw: 1.5 });

  // Notebook foreground left
  s += `<g transform="rotate(-6 150 598)">`;
  s += rect(44, 566, 204, 120, { fill: '#000000', opacity: 0.10, rx: 7 });
  s += rect(40, 560, 204, 120, { fill: '#FBF8F1', stroke: '#DED7C8', rx: 7, sw: 1.5 });
  s += line(78, 560, 78, 680, { stroke: '#E2DBCB', sw: 1.5 });
  [576, 594, 612, 630, 648, 666].forEach((yy) => s += circle(58, yy, 3.2, { fill: 'none', stroke: C.ink, sw: 1.4 }));
  s += text(92, 588, 'IDEAS', { size: 13, weight: 700, fill: C.orange, ls: 1.6 });
  s += line(92, 596, 138, 596, { stroke: C.orange, sw: 2 });
  s += text(92, 618, '01  Talk to 5 users', { size: 11, fill: C.ink, weight: 600 });
  s += text(92, 638, '02  Build one small thing', { size: 11, fill: C.ink, weight: 600 });
  s += text(92, 658, '03  Ask for the sale', { size: 11, fill: C.ink, weight: 600 });
  s += circle(226, 606, 13, { fill: C.greenPale, stroke: C.green, sw: 1.5 });
  s += path('M 220 606 L 225 611 L 233 601', { stroke: C.green, sw: 2.2 });
  s += `</g>`;
  // pencil
  s += `<g transform="rotate(-18 280 650)">`;
  s += rect(240, 644, 82, 9, { fill: C.orange, rx: 1.5 });
  s += `<polygon points="240,644 228,648.5 240,653" fill="${C.sand}"/>`;
  s += `<polygon points="232,646.5 228,648.5 232,650.5" fill="${C.ink}"/>`;
  s += rect(314, 643, 8, 11, { fill: '#E8A6A0', rx: 1.5 });
  s += `</g>`;

  // Phone (right of laptop base)
  s += `<g transform="rotate(12 590 582)">`;
  s += rect(570, 542, 42, 78, { fill: '#000000', opacity: 0.10, rx: 8 });
  s += rect(566, 538, 42, 78, { fill: C.ink, rx: 8 });
  s += rect(571, 546, 32, 62, { fill: '#F8F8F5', rx: 3 });
  s += circle(585, 560, 8, { fill: C.orange });
  s += path('M 581 560 L 584 563 L 590 556', { stroke: C.cream, sw: 1.8 });
  s += rect(578, 576, 18, 3.5, { fill: C.ink, rx: 1.5, opacity: 0.8 });
  s += rect(576, 584, 22, 3.5, { fill: C.muted, rx: 1.5, opacity: 0.5 });
  s += rect(578, 592, 14, 3.5, { fill: C.muted, rx: 1.5, opacity: 0.5 });
  s += `</g>`;

  // Coffee mug
  s += `<ellipse cx="648" cy="618" rx="48" ry="8" fill="#000000" opacity="0.10"/>`;
  s += path('M 676 564 C 712 560, 716 604, 674 602', { stroke: C.ink, sw: 6 });
  s += path('M 676 564 C 708 561, 710 600, 676 600', { stroke: '#F4EFE6', sw: 3 });
  s += `<path d="M 614 552 L 676 552 L 670 608 C 668 618 622 618 620 608 Z" fill="#FBF8F1" stroke="${C.ink}" stroke-width="2.2"/>`;
  s += path('M 616 566 L 675 566 L 674 578 L 617 578 Z', { fill: C.orange });
  s += `<ellipse cx="645" cy="552" rx="31" ry="7" fill="#FBF8F1" stroke="${C.ink}" stroke-width="2.2"/>`;
  s += `<ellipse cx="645" cy="553" rx="23" ry="4.5" fill="#8E6240"/>`;
  s += path('M 630 536 C 622 524, 636 518, 628 506', { stroke: C.ink, sw: 1.8, opacity: 0.35 });
  s += path('M 646 534 C 638 520, 652 514, 644 500', { stroke: C.ink, sw: 1.8, opacity: 0.35 });
  s += path('M 662 536 C 654 524, 668 518, 660 508', { stroke: C.ink, sw: 1.8, opacity: 0.35 });

  // Small paper clips / details
  s += circle(684, 662, 5, { fill: C.orange });
  s += circle(700, 646, 3.5, { fill: C.green });
  s += circle(116, 694, 3, { fill: C.ink, opacity: 0.4 });
  // small caption plate bottom
  s += rect(44, 668, 112, 24, { fill: C.paper, stroke: C.line, rx: 2, sw: 1, opacity: 0.92 });
  s += text(100, 684, 'STUDIO / 2026', { size: 8.5, weight: 700, fill: C.muted, anchor: 'middle', ls: 1.4 });

  return wrapSvg(w, h, `${defs()}${s}`);
}
