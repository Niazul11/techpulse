// Draws the product pictures in public/products, one SVG per product.
// Real product photos belong to the brands, so the shop uses its own drawings in the right shape and colour.
// Run with: npm run draw
import { mkdirSync, writeFileSync } from 'node:fs';

const SIZE = 800;

// Mixes a colour with white (amount > 0) or black (amount < 0).
function shade(hex: string, amount: number) {
  const target = amount > 0 ? 255 : 0;
  const parts = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(value + (target - value) * Math.abs(amount));
  });
  return `#${parts.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const isDark = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0) < 330;

// Gradients are collected while a picture is drawn and written into its <defs>.
let defs: string[] = [];
function gradient(from: string, to: string, angle = 45) {
  const id = `g${defs.length}`;
  defs.push(`<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`);
  return `url(#${id})`;
}

const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const circle = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const line = (d: string, color: string, width: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const label = (x: number, y: number, size: number, text: string, color: string, more = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-weight="600" ${more}>${text}</text>`;
const metal = (color: string) => gradient(shade(color, 0.22), shade(color, -0.18));
const edge = (color: string) => `stroke="${shade(color, isDark(color) ? 0.25 : -0.25)}" stroke-width="3"`;
const shadow = (width: number, y = 690) => `<ellipse cx="400" cy="${y}" rx="${width}" ry="16" fill="#191d33" opacity=".13"/>`;
const rainbow = () => {
  const id = `g${defs.length}`;
  const colors = ['#ff5f8f', '#ffb13d', '#5fe08c', '#3dc7ff', '#8f6bff'];
  defs.push(`<linearGradient id="${id}">${colors.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>`);
  return `url(#${id})`;
};

const lens = (x: number, y: number, r: number) =>
  circle(x, y, r, '#15171c', 'stroke="#5b606b" stroke-width="4"') + circle(x, y, r * 0.52, '#2b3554') + circle(x - r * 0.2, y - r * 0.22, r * 0.16, '#a9b8e8');

type Camera = 'triangle' | 'diagonal' | 'column' | 'ultra' | 'bar' | 'round' | 'ring' | 'glyph';

function camera(type: Camera, color: string) {
  const plate = shade(color, isDark(color) ? 0.1 : -0.08);
  switch (type) {
    case 'triangle':
      return rect(428, 178, 128, 128, 34, plate) + lens(464, 214, 25) + lens(464, 270, 25) + lens(520, 242, 25);
    case 'diagonal':
      return rect(428, 178, 118, 118, 32, plate) + lens(462, 212, 25) + lens(512, 262, 25);
    case 'column':
      return lens(464, 212, 25) + lens(464, 278, 25) + lens(464, 338, 17);
    case 'ultra':
      return lens(462, 210, 25) + lens(462, 274, 25) + lens(462, 338, 25) + lens(526, 226, 15) + lens(526, 274, 15);
    case 'bar':
      return rect(412, 214, 260, 72, 36, plate) + lens(466, 250, 24) + lens(526, 250, 24) + circle(600, 250, 9, '#f3ead2');
    case 'round':
      return circle(492, 254, 68, plate) + lens(468, 230, 20) + lens(516, 230, 20) + lens(468, 278, 20) + lens(516, 278, 20);
    case 'ring':
      return circle(542, 262, 88, plate) + circle(542, 262, 74, '#15171c') + lens(514, 236, 21) + lens(570, 236, 21) + lens(514, 290, 21) + lens(570, 290, 21);
    case 'glyph': {
      const light = isDark(color) ? '#f4f5f7' : '#b9bbc0';
      return lens(462, 212, 25) + lens(462, 276, 25) + line('M540 190 q70 8 74 78', light, 9) + line('M480 420 a62 62 0 1 1 60 62', light, 9) + line('M542 560 v56', light, 9);
    }
  }
}

function phone(color: string, cam: Camera, screen: [string, string]) {
  return (
    shadow(230) +
    `<g transform="rotate(-6 290 420)">${rect(166, 150, 250, 520, 42, '#101218', 'stroke="#4a4e58" stroke-width="5"')}${rect(178, 162, 226, 496, 32, gradient(...screen, 60))}${rect(262, 180, 58, 17, 9, '#101218')}${label(291, 292, 56, '10:09', '#ffffff', 'opacity=".92"')}${rect(236, 636, 110, 6, 3, '#ffffff', 'opacity=".8"')}</g>` +
    rect(402, 146, 268, 536, 46, metal(color), edge(color)) +
    camera(cam, color)
  );
}

function laptop(color: string, screen: [string, string], glow = false) {
  const keys = [0, 1, 2].map((row) => {
    const width = 470 + row * 26;
    return Array.from({ length: 13 }, (_, i) => rect(400 - width / 2 + (i * width) / 13, 538 + row * 20, width / 13 - 6, 13, 3, glow ? rgbKeys : shade(color, isDark(color) ? 0.18 : -0.62))).join('');
  });
  return (
    shadow(330, 660) +
    rect(166, 190, 468, 322, 20, shade(color, -0.1), edge(color)) +
    rect(180, 204, 440, 290, 8, gradient(...screen, 50)) +
    `<path d="M180 420 q110 -90 220 -20 t220 -60 v146 q0 8 -8 8 h-424 q-8 0 -8 -8z" fill="#ffffff" opacity=".12"/>` +
    `<path d="M166 516 h468 l78 114 q6 20 -18 20 h-588 q-24 0 -18 -20z" fill="${metal(color)}" ${edge(color)}/>` +
    keys.join('') +
    rect(332, 606, 136, 32, 6, shade(color, isDark(color) ? 0.12 : -0.1))
  );
}
let rgbKeys = '';

function memory(color: string, sticks: number, glow: boolean) {
  const stick = (y: number) =>
    rect(130, y + 26, 540, 116, 8, '#1f6b52') +
    Array.from({ length: 26 }, (_, i) => rect(146 + i * 20, y + 142, 12, 20, 2, '#e2b84a')).join('') +
    `<path d="M118 ${y + 20} h564 v98 h-60 l-16 18 h-412 l-16 -18 h-60z" fill="${metal(color)}" ${edge(color)}/>` +
    line(`M170 ${y + 98} l44 -56 h120 M630 ${y + 98} l-44 -56 h-120`, shade(color, isDark(color) ? 0.35 : -0.3), 5) +
    label(400, y + 92, 34, 'DDR5', isDark(color) ? '#ffffff' : '#23262e') +
    (glow ? rect(118, y, 564, 24, 10, rainbow()) : '');
  return shadow(270, sticks > 1 ? 640 : 560) + (sticks > 1 ? stick(210) + stick(430) : stick(320));
}

function processor(top: string, bottom: string, accent: string) {
  const pins = Array.from({ length: 13 }, (_, i) => rect(206 + i * 30.5, 184, 16, 10, 2, '#e2b84a') + rect(206 + i * 30.5, 606, 16, 10, 2, '#e2b84a')).join('');
  return (
    shadow(230, 660) +
    rect(180, 180, 440, 440, 18, '#1f6b52', 'stroke="#174f3d" stroke-width="4"') +
    pins +
    rect(232, 232, 336, 336, 26, gradient('#f1f3f6', '#aab0ba'), 'stroke="#8c929d" stroke-width="3"') +
    rect(272, 300, 64, 8, 4, accent) +
    label(400, 402, 50, top, '#2b2f38') +
    label(400, 456, 36, bottom, '#565c68')
  );
}

const fan = (x: number, y: number, r: number, color: string) =>
  circle(x, y, r, '#14161b', `stroke="${shade(color, 0.3)}" stroke-width="4"`) +
  Array.from({ length: 9 }, (_, i) => `<path d="M${x} ${y} q${r * 0.2} ${-r * 0.62} ${r * 0.62} ${-r * 0.66} q${-r * 0.1} ${r * 0.42} ${-r * 0.62} ${r * 0.66}z" fill="${shade(color, 0.16)}" transform="rotate(${i * 40} ${x} ${y})"/>`).join('') +
  circle(x, y, r * 0.24, shade(color, 0.32));

function graphicsCard(color: string, fans: number, accent: string) {
  const step = 560 / fans;
  const radius = fans === 3 ? 82 : 104;
  return (
    shadow(320, 590) +
    rect(92, 250, 20, 300, 4, '#b9bec8') +
    rect(150, 530, 300, 26, 3, '#e2b84a') +
    rect(112, 262, 588, 272, 26, metal(color), edge(color)) +
    `<path d="M112 300 l70 -38 h90 l-160 96z M700 496 l-70 38 h-90 l160 -96z" fill="${accent}" opacity=".85"/>` +
    Array.from({ length: fans }, (_, i) => fan(126 + step * (i + 0.5), 398, radius, color)).join('')
  );
}

function cooler(color: string) {
  return (
    shadow(300, 690) +
    line('M590 390 q90 60 20 170 t-90 40 M620 370 q140 90 40 230', '#23262e', 18) +
    rect(110, 150, 540, 270, 18, metal(color), edge(color)) +
    fan(246, 285, 116, color) +
    fan(514, 285, 116, color) +
    circle(400, 570, 106, '#14161b', 'stroke="#565c68" stroke-width="8"') +
    circle(400, 570, 86, gradient('#4b3df0', '#12b5d8')) +
    label(400, 588, 50, '32°', '#ffffff')
  );
}

function drive(name: string, size: string, color: string, accent: string) {
  return (
    shadow(290, 520) +
    rect(110, 330, 580, 150, 10, '#1c2b25', 'stroke="#101a16" stroke-width="3"') +
    Array.from({ length: 10 }, (_, i) => rect(92, 342 + i * 13, 22, 8, 1, '#e2b84a')).join('') +
    circle(690, 405, 15, '#f2f3f8', 'stroke="#e2b84a" stroke-width="6"') +
    rect(140, 322, 508, 150, 10, metal(color), edge(color)) +
    Array.from({ length: 5 }, (_, i) => rect(500 + i * 26, 340, 9, 114, 4, shade(color, isDark(color) ? 0.22 : -0.2))).join('') +
    rect(164, 344, 10, 106, 5, accent) +
    label(330, 404, 42, name, isDark(color) ? '#ffffff' : '#23262e') +
    label(330, 444, 26, size, isDark(color) ? '#c5c9d4' : '#565c68')
  );
}

function monitor(screen: [string, string], accent: string, curved = false) {
  const fill = gradient(...screen, 40);
  const frame = curved
    ? `<path d="M92 214 q308 44 616 0 v312 q-308 -44 -616 0z" fill="#15171c" stroke="#3b3f49" stroke-width="4"/><path d="M106 230 q294 40 588 0 v278 q-294 -40 -588 0z" fill="${fill}"/>`
    : rect(92, 196, 616, 356, 14, '#15171c', 'stroke="#3b3f49" stroke-width="4"') + rect(104, 208, 592, 322, 4, fill);
  return (
    shadow(190, 694) +
    `<path d="M374 480 h52 l12 182 h-76z" fill="${gradient('#4b505c', '#23262e')}"/>` +
    `<path d="M282 684 q118 -46 236 0z" fill="#23262e"/>` +
    rect(384, 584, 32, 8, 4, accent) +
    frame +
    `<path d="M106 470 l130 -110 90 70 120 -120 248 170 v${curved ? 30 : 48} h-588z" fill="#ffffff" opacity=".16"/>` +
    circle(560, 292, 30, '#ffffff', 'opacity=".5"')
  );
}

function headphones(color: string, detail: string) {
  const cup = (x: number, side: number) =>
    rect(x - 52, 396, 104, 210, 50, metal(color), edge(color)) + rect(x + side * 38 - 24, 414, 48, 174, 24, shade(color, isDark(color) ? -0.35 : -0.2)) + circle(x - side * 14, 452, 8, detail);
  return (
    shadow(200, 650) +
    line('M214 440 v-60 a186 186 0 0 1 372 0 v60', shade(color, isDark(color) ? 0.12 : -0.12), 34) +
    line('M250 262 a186 186 0 0 1 300 0', shade(color, isDark(color) ? -0.3 : 0.4), 16) +
    cup(214, 1) +
    cup(586, -1)
  );
}

function earbuds(color: string) {
  const bud = (x: number, flip: number) =>
    `<g transform="translate(${x} 200) scale(${flip} 1)"><path d="M0 40 q0 -44 46 -44 q48 0 48 48 q0 30 -26 42 l-8 112 q-2 18 -20 18 t-18 -18 l2 -104 q-24 -14 -24 -54z" fill="${metal(color)}" ${edge(color)}/><ellipse cx="6" cy="52" rx="20" ry="27" fill="#d9dce3" stroke="#b6bac4" stroke-width="3"/><rect x="54" y="26" width="20" height="9" rx="4" fill="#3b3f49"/></g>`;
  return (
    shadow(210, 690) +
    bud(270, 1) +
    bud(530, -1) +
    rect(210, 450, 380, 226, 84, metal(color), edge(color)) +
    line('M214 528 h372', shade(color, -0.2), 4) +
    circle(400, 580, 8, '#5fd18f')
  );
}

function speaker(color: string, accent: string) {
  const dots = Array.from({ length: 9 }, (_, r) => Array.from({ length: 27 }, (_, c) => circle(140 + c * 20 + (r % 2) * 10, 330 + r * 26, 3.2, shade(color, 0.3))).join('')).join('');
  return (
    shadow(300, 610) +
    rect(96, 220, 608, 370, 30, metal(color), edge(color)) +
    rect(118, 300, 564, 268, 12, shade(color, -0.3)) +
    dots +
    rect(118, 240, 564, 44, 8, gradient(accent, shade(accent, -0.25), 0)) +
    [190, 260, 330, 540, 610].map((x) => circle(x, 262, 15, shade(color, 0.12), `stroke="${shade(accent, 0.4)}" stroke-width="3"`)).join('') +
    line('M320 434 h160', shade(accent, 0.2), 10)
  );
}

function watch(body: string, strap: string, face: 'square' | 'classic' | 'sport') {
  const band = `<path d="M326 250 l14 -146 q2 -18 20 -18 h80 q18 0 20 18 l14 146z M326 550 l14 146 q2 18 20 18 h80 q18 0 20 -18 l14 -146z" fill="${metal(strap)}" ${edge(strap)}/>`;
  const hands = line('M400 400 l-46 -34 M400 400 l58 -54', '#ffffff', 11) + circle(400, 400, 10, '#ffc23d');
  if (face === 'square') {
    return shadow(120, 730) + band + rect(262, 232, 276, 336, 80, metal(body), edge(body)) + rect(280, 250, 240, 300, 64, '#0b0c10') + rect(538, 330, 16, 54, 7, shade(body, 0.2)) +
      line('M400 316 a84 84 0 1 1 -80 58', '#ff4d7a', 17) + line('M400 344 a56 56 0 1 1 -52 36', '#a4f13b', 17) + line('M400 372 a28 28 0 1 1 -26 18', '#3de0ff', 17);
  }
  const ticks = Array.from({ length: 12 }, (_, i) => `<rect x="397" y="270" width="6" height="18" rx="3" fill="#c5c9d4" transform="rotate(${i * 30} 400 400)"/>`).join('');
  const bezel = face === 'classic' ? circle(400, 400, 164, metal(body), edge(body)) + circle(400, 400, 144, 'none', `stroke="${shade(body, 0.35)}" stroke-width="10" stroke-dasharray="3 8"`) : circle(400, 400, 160, metal(body), `stroke="${strap}" stroke-width="8"`);
  const inside = face === 'classic' ? ticks + hands : ticks + label(400, 412, 66, '10:09', '#ffffff') + line('M330 458 l30 -16 26 22 34 -36 50 26', '#3de0ff', 8);
  return shadow(120, 730) + band + bezel + circle(400, 400, 136, '#0b0c10') + inside + rect(558, 340, 18, 34, 6, shade(body, 0.25)) + rect(558, 426, 18, 34, 6, shade(body, 0.25));
}

function band(strap: string) {
  return (
    shadow(90, 740) +
    `<path d="M334 270 l10 -170 q2 -20 22 -20 h68 q20 0 22 20 l10 170z M334 530 l10 170 q2 20 22 20 h68 q20 0 22 -20 l10 -170z" fill="${metal(strap)}" ${edge(strap)}/>` +
    rect(316, 208, 168, 384, 78, metal('#3a3d45'), edge('#3a3d45')) +
    rect(330, 222, 140, 356, 66, '#0b0c10') +
    label(400, 366, 62, '10', '#ffffff') +
    label(400, 432, 62, '09', '#ffc23d') +
    line('M366 484 h68', '#3de0ff', 8) +
    line('M366 508 h42', '#a4f13b', 8)
  );
}

function charger(color: string) {
  const port = (y: number) => rect(372, y, 56, 22, 11, '#0b0c10', 'stroke="#8c929d" stroke-width="3"');
  return (
    shadow(150, 690) +
    rect(336, 116, 24, 90, 5, gradient('#f1f3f6', '#aab0ba')) +
    rect(440, 116, 24, 90, 5, gradient('#f1f3f6', '#aab0ba')) +
    rect(262, 190, 276, 488, 52, metal(color), edge(color)) +
    label(400, 306, 60, '65 W', isDark(color) ? '#ffffff' : '#23262e') +
    port(400) +
    port(464) +
    rect(364, 530, 72, 34, 5, '#0b0c10', 'stroke="#8c929d" stroke-width="3"') +
    circle(400, 622, 6, '#5fd18f')
  );
}

function powerBank(color: string) {
  return (
    shadow(140, 712) +
    rect(272, 110, 256, 590, 44, metal(color), edge(color)) +
    rect(272, 110, 256, 150, 44, shade(color, 0.12)) +
    [322, 400].map((x) => rect(x - 26, 140, 52, 20, 10, '#0b0c10', 'stroke="#8c929d" stroke-width="3"')).join('') +
    rect(454, 138, 42, 24, 4, '#0b0c10', 'stroke="#8c929d" stroke-width="3"') +
    rect(306, 292, 188, 150, 18, '#0b0c10') +
    label(400, 372, 62, '100%', '#ffffff') +
    label(400, 414, 26, '140 W', '#5fd18f')
  );
}

function keyboard(color: string, keyColor: string, accent: string, screen: boolean) {
  const rows = [14, 14, 13, 12];
  const keys = rows
    .map((count, row) => {
      const width = 604 / count;
      return Array.from({ length: count }, (_, i) => {
        const special = (row === 0 && i === 0) || (row === 2 && i === count - 1);
        return rect(98 + i * width, 306 + row * 47, width - 7, 38, 7, special ? accent : keyColor);
      }).join('');
    })
    .join('');
  const last = [98, 156, 214].map((x) => rect(x, 494, 50, 38, 7, keyColor)).join('') + rect(272, 494, 256, 38, 7, keyColor) + [536, 594, 652].map((x) => rect(x, 494, 50, 38, 7, keyColor)).join('');
  return (
    shadow(330, 580) +
    rect(74, 252, 652, 304, 24, metal(color), edge(color)) +
    (screen ? rect(612, 268, 90, 28, 5, '#0b0c10') + label(657, 289, 18, '0.2 mm', '#ffffff') : rect(98, 274, 120, 8, 4, rainbow())) +
    keys +
    last
  );
}

function mouse(color: string, wheel: string, thumb: boolean) {
  return (
    shadow(150, 690) +
    (thumb ? `<path d="M268 380 q-66 60 -54 170 q10 70 80 80z" fill="${shade(color, -0.2)}" ${edge(color)}/>` : '') +
    `<path d="M400 130 q142 0 142 190 l14 170 q6 180 -156 180 t-156 -180 l14 -170 q0 -190 142 -190z" fill="${metal(color)}" ${edge(color)}/>` +
    line('M400 134 v190', shade(color, isDark(color) ? -0.4 : -0.2), 5) +
    line('M262 336 q138 -30 276 0', shade(color, isDark(color) ? -0.4 : -0.2), 4) +
    rect(382, 192, 36, 88, 18, '#0b0c10') +
    rect(388, 210, 24, 52, 12, wheel) +
    (thumb ? rect(226, 440, 16, 78, 8, wheel) : rect(246, 392, 12, 46, 6, shade(color, 0.3)) + rect(246, 446, 12, 46, 6, shade(color, 0.3)))
  );
}

const VIOLET: [string, string] = ['#4b3df0', '#ff7ab8'];
const SEA: [string, string] = ['#0ea5b7', '#1b3fa8'];
const DAWN: [string, string] = ['#ffb36b', '#d6477f'];
const NIGHT: [string, string] = ['#1c1f4a', '#6d4bff'];
const LEAF: [string, string] = ['#0f9b77', '#134e5e'];

// Every product and how it is drawn. The first colour is the soft background.
const PICTURES: Record<string, [string, () => string]> = {
  'prod-sp-01': ['#ece8e1', () => phone('#b5aea3', 'triangle', DAWN)],
  'prod-sp-01b': ['#ece8e1', () => phone('#b5aea3', 'triangle', DAWN)],
  'prod-sp-01c': ['#e2e7f0', () => phone('#4c586b', 'triangle', SEA)],
  'prod-sp-01d': ['#e9eaee', () => phone('#33363c', 'diagonal', VIOLET)],
  'prod-sp-02': ['#eceae6', () => phone('#8f8c87', 'ultra', NIGHT)],
  'prod-sp-02b': ['#e6e7ec', () => phone('#35373d', 'ultra', NIGHT)],
  'prod-sp-02c': ['#f7f0dc', () => phone('#e6d5a4', 'ultra', NIGHT)],
  'prod-sp-02d': ['#e2e6f2', () => phone('#34436b', 'column', SEA)],
  'prod-sp-02e': ['#e4e6ef', () => phone('#262d44', 'column', VIOLET)],
  'prod-sp-06': ['#e8e9ec', () => phone('#34373c', 'bar', LEAF)],
  'prod-sp-06b': ['#e2eefa', () => phone('#94bbe0', 'bar', SEA)],
  'prod-sp-07': ['#dff0ea', () => phone('#1f5f4f', 'round', LEAF)],
  'prod-sp-07b': ['#e2edf6', () => phone('#8fb4d3', 'round', SEA)],
  'prod-sp-03': ['#e9e9ec', () => phone('#2b2c30', 'ring', DAWN)],
  'prod-sp-05': ['#e6e7ec', () => phone('#2d3038', 'column', VIOLET)],
  'prod-sp-05b': ['#e3f0f6', () => phone('#bfd8e6', 'column', SEA)],
  'prod-sp-04': ['#e9e9ea', () => phone('#4b4d51', 'glyph', ['#23252b', '#8a8f9c'])],
  'prod-sp-04b': ['#f1efea', () => phone('#eceae3', 'glyph', ['#23252b', '#8a8f9c'])],
  'prod-sp-08': ['#e6e7ec', () => phone('#2a2c31', 'column', DAWN)],
  'prod-sp-09': ['#eceef1', () => phone('#c9ccd2', 'column', LEAF)],
  'prod-sp-10': ['#f5eedd', () => phone('#dcc48f', 'triangle', SEA)],

  'prod-lp-01': ['#e6e9ee', () => laptop('#a5a9b0', VIOLET)],
  'prod-lp-01b': ['#e7e7ea', () => laptop('#3a3c42', DAWN)],
  'prod-lp-02': ['#eeeaf6', () => laptop('#d9dbe0', NIGHT)],
  'prod-lp-02b': ['#e2e6f2', () => laptop('#2f3a5c', SEA)],
  'prod-lp-03': ['#e6e8ec', () => laptop('#5d626d', LEAF)],
  'prod-lp-04': ['#edf0f3', () => laptop('#dfe2e6', DAWN)],
  'prod-lp-05': ['#e6e8ee', () => laptop('#7a808c', SEA)],
  'prod-lp-06': ['#e9e5f2', () => laptop('#24262d', NIGHT, true)],
  'prod-lp-07': ['#e6e9ee', () => laptop('#8f959f', SEA)],
  'prod-lp-08': ['#eceef2', () => laptop('#c3c7ce', LEAF)],

  'prod-pc-ram-01': ['#e8e6f3', () => memory('#26282f', 2, true)],
  'prod-pc-ram-02': ['#eceef3', () => memory('#c4c8d0', 2, true)],
  'prod-pc-ram-03': ['#e8e9ed', () => memory('#2c2e35', 1, false)],
  'prod-pc-ram-04': ['#f0eef8', () => memory('#f2f3f6', 2, true)],
  'prod-pc-cpu-01': ['#e3edf8', () => processor('Core i7', '14700K', '#1f78d1')],
  'prod-pc-cpu-02': ['#fbeae2', () => processor('Ryzen 7', '7800X3D', '#e8622a')],
  'prod-pc-gpu-01': ['#e8e9ed', () => graphicsCard('#3c4048', 3, '#8c929d')],
  'prod-pc-gpu-02': ['#eceaee', () => graphicsCard('#2a2c33', 2, '#c03a44')],
  'prod-pc-gpu-03': ['#e6eaee', () => graphicsCard('#4a5260', 3, '#23262e')],
  'prod-pc-cool-01': ['#e6e8f4', () => cooler('#26282f')],
  'prod-pc-ssd-01': ['#e9e9ee', () => drive('990 PRO', '2 TB  NVMe', '#25272d', '#e0394a')],
  'prod-pc-ssd-02': ['#ebeaea', () => drive('SN850X', '1 TB  NVMe', '#1f2024', '#f08a24')],
  'prod-pc-ssd-03': ['#e4ecf4', () => drive('T500', '2 TB  NVMe', '#39404d', '#2f8fe0')],

  'prod-mon-01': ['#f3e6ea', () => monitor(VIOLET, '#e0394a')],
  'prod-mon-02': ['#e7e8f3', () => monitor(NIGHT, '#8f6bff')],
  'prod-mon-03': ['#e4eef0', () => monitor(SEA, '#3dc7ff')],
  'prod-mon-04': ['#e6e9f2', () => monitor(DAWN, '#3dc7ff', true)],
  'prod-mon-05': ['#f2ebe4', () => monitor(LEAF, '#f08a24')],
  'prod-mon-06': ['#eaebee', () => monitor(SEA, '#f26b21')],

  'prod-au-01': ['#e8e9ed', () => headphones('#2b2d33', '#d9a066')],
  'prod-au-02': ['#e9edf3', () => earbuds('#f7f8fa')],
  'prod-au-03': ['#efece7', () => headphones('#eceae5', '#a9a49a')],
  'prod-au-04': ['#e3e9f3', () => headphones('#3b4660', '#3dc7ff')],
  'prod-au-05': ['#f1ebdf', () => speaker('#24252a', '#c9a24d')],
  'prod-au-06': ['#e8e9ec', () => earbuds('#2b2d33')],
  'prod-au-07': ['#e8eaed', () => headphones('#8d939d', '#ffffff')],

  'prod-wa-01': ['#e6e8ee', () => watch('#2b303c', '#262b36', 'square')],
  'prod-wa-02': ['#e8e8eb', () => watch('#33353b', '#26282e', 'classic')],
  'prod-wa-03': ['#def1f3', () => watch('#2b2d33', '#23a6b5', 'sport')],
  'prod-wa-04': ['#eaebee', () => band('#2b2d33')],
  'prod-wa-05': ['#e6eaf0', () => watch('#34373d', '#3b3e45', 'square')],

  'prod-ac-01': ['#e7e8ec', () => powerBank('#2f3138')],
  'prod-ac-02': ['#efece8', () => keyboard('#565b66', '#e9eaee', '#f08a3c', false)],
  'prod-ac-03': ['#e8e9ec', () => mouse('#45484f', '#a5a9b0', true)],
  'prod-ac-04': ['#e4eee6', () => mouse('#25272c', '#52c95f', false)],
  'prod-ac-05': ['#eae7ee', () => keyboard('#23252b', '#3a3d46', '#e8622a', true)],
  'prod-ac-06': ['#e9ebef', () => charger('#e6e8ec')],
  'prod-ac-07': ['#eceded', () => mouse('#7f848c', '#2f8fe0', false)],
};

export const PICTURE_IDS = Object.keys(PICTURES);

if (process.argv[1]?.includes('draw-products')) {
  const folder = new URL('../public/products/', import.meta.url);
  mkdirSync(folder, { recursive: true });
  for (const [id, [background, draw]] of Object.entries(PICTURES)) {
    defs = [];
    rgbKeys = rainbow();
    const body = draw();
    const back = gradient(shade(background, 0.35), background, 90);
    writeFileSync(
      new URL(`${id}.svg`, folder),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}"><defs>${defs.join('')}</defs>${rect(0, 0, SIZE, SIZE, 0, back)}${body}</svg>\n`,
    );
  }
  console.log(`Drew ${PICTURE_IDS.length} products`);
}
