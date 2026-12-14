'use strict';
const $ = (id) => document.getElementById(id);
const ink = '#100c2a',
  white = '#f7f8ff',
  gold = '#ffdc4f',
  cyan = '#60f9ff',
  pink = '#ff527e',
  mint = '#62ffc5';
const backdrops = new Map();
function loadBackdrop(name, priority = 'low') {
  if (!backdrops.has(name)) {
    const image = new Image();
    image.fetchPriority = priority;
    image.src = 'assets/' + name + '-v2.webp';
    backdrops.set(name, image);
  }
  return backdrops.get(name);
}

function titleArt() {
  const c = $('logo').getContext('2d');
  const letters = {
    C: ['0111110', '1111111', '1100011', '1100000', '1100000', '1100000', '1100011', '1111111', '0111110'],
    Y: ['1100011', '1100011', '1100011', '1110111', '0111110', '0011100', '0011100', '0011100', '0011100'],
    B: ['1111110', '1111111', '1100011', '1100011', '1111110', '1100011', '1100011', '1111111', '1111110'],
    E: ['1111111', '1111111', '1100000', '1100000', '1111110', '1100000', '1100000', '1111111', '1111111'],
    R: ['1111110', '1111111', '1100011', '1100011', '1111110', '1111100', '1101110', '1100111', '1100011'],
    U: ['1100011', '1100011', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
    S: ['0111111', '1111111', '1100000', '1100000', '0111110', '0000011', '0000011', '1111111', '1111110'],
    H: ['1100011', '1100011', '1100011', '1100011', '1111111', '1100011', '1100011', '1100011', '1100011'],
  };
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function word(str, x, y, w, h, colors) {
    const spans = [];
    for (let i = 0; i < h; i++) {
      for (let j = 0; j < str.length; j++) {
        const row = letters[str[j]][Math.floor((i * 9) / h)];
        for (const m of row.matchAll(/1+/g)) {
          const left = Math.round((m.index * w) / 7);
          const width = Math.round(((m.index + m[0].length) * w) / 7) - left;
          spans.push([x + (w + 3) * j + left + Math.floor((h - i) * 0.23), y + i, width]);
        }
      }
    }
    for (const [b, d, color] of [
      [3, 7, '#090722'],
      [2, 6, '#371459'],
      [2, 4, colors[4]],
      [2, 1, '#120930'],
      [1, 0, '#0d0b2f'],
    ]) {
      for (const [u, v, len] of spans) box(u - b, v + d - b, len + b * 2, b * 2 + 1, color);
    }
    for (const [u, v, len] of spans) {
      const idx = (v - y) / h;
      box(u, v, len, 1, colors[idx < 0.06 ? 0 : idx < 0.43 ? 1 : idx < 0.54 ? 2 : idx < 0.87 ? 3 : 2]);
      box(u, v, 1, 1, colors[0]);
      box(u + len - 1, v, 1, 1, colors[4]);
    }
  }
  for (const [x, y, w, h, col] of [
    [7, 23, 36, 2, cyan],
    [15, 18, 25, 1, white],
    [0, 33, 39, 3, '#26c6fa'],
    [11, 38, 30, 1, cyan],
    [18, 59, 32, 3, '#fc3476'],
    [6, 66, 50, 2, '#fc3476'],
    [15, 72, 33, 1, '#ff945c'],
    [2, 79, 48, 3, '#ff3276'],
    [10, 86, 33, 1, '#fc2478'],
  ])
    box(x, y, w, h, col);
  word('CYBER', 24, 8, 28, 36, ['#ffffff', '#edffff', '#93faff', '#31e6fe', '#2451bc']);
  word('RUSH', 25, 49, 33, 41, ['#fff1bc', '#ffac62', '#ff704f', '#ff3c69', '#a51260']);
  for (const [x, y] of [
    [39, 8],
    [161, 52],
    [115, 75],
    [12, 50],
    [188, 31],
  ]) {
    box(x - 1, y - 3, 3, 7, white);
    box(x - 3, y - 1, 7, 3, white);
    box(x - 5, y, 11, 1, white);
    box(x, y - 5, 1, 11, white);
  }
}
titleArt();

const icons = {
  play: 'M4 1h2v2h3v2h3v2h3v3h-3v2H9v2H6v2H4z',
  book: 'M1 3h2V2h10v1h2v11h-2v1H3v-1H1z M3 4v8h4V5H6V4z M9 5v7h4V4h-3v1z',
  trophy:
    'M3 1h10v2h3v5h-2v2h-3v1H9v2h4v2H3v-2h4v-2H5v-1H2V8H0V3h3z M2 5v2h2V5z M12 5v2h2V5z M5 3v4h1V4h2V3z',
  sound: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1z M10 5h1v1h1v4h-1v1h-1z M12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
  muted:
    'M1 6h3V4h2V2h2v12H6v-2H4v-2H1z M10 5h1v1h1v1h1V6h1V5h1v2h-1v2h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V7h-1z',
  full: 'M1 1h6v2H3v4H1z M9 1h6v6h-2V3H9z M1 9h2v4h4v2H1z M13 9h2v6H9v-2h4z',
  shrink: 'M5 1h2v6H1V5h4z M9 1h2v4h4v2H9z M1 9h6v6H5v-4H1z M9 9h6v2h-4v4H9z',
  pause: 'M3 2h4v12H3z M9 2h4v12H9z',
  back: 'M1 8h2V6h2V4h2V2h2v5h6v3H9v5H7v-2H5v-2H3V9H1z',
};
function icon(key) {
  return (
    '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill-rule="evenodd" fill="currentColor" d="' +
    icons[key] +
    '"/></svg>'
  );
}
const g = $('game').getContext('2d');
g.scale(2, 2);
g.imageSmoothingEnabled = false;
function rect(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function panel(x, y, w, h, c = '#211c4a', edge = '#8274cc', b = 2) {
  rect(x - 2, y - 2, w + 4, h + 6, ink);
  rect(x, y, w, h, edge);
  rect(x + b, y + b, w - 2 * b, h - 2 * b, c);
}
function label(t, x, y, size = 10, c = white, align = 'center', font = 'Arcade') {
  g.font =
    studio && font === 'Arcade' ? size * 1.16 + 'px Archivo,sans-serif' : size + 'px ' + font + ',monospace';
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = c;
  g.fillText(t, Math.round(x), Math.round(y) + 1);
}
function copy(t, x, y, size = 17, c = white, align = 'center') {
  label(t, x, y, size, c, align, 'Terminal');
}
function background() {
  rect(0, 0, 640, 360, '#241b49');
  const office = loadBackdrop('office');
  if (office.naturalWidth) g.drawImage(office, 0, 0, 640, 360);
}
function arrow(x, y, color) {
  for (let i = 0; i < 5; i++) rect(x + i * 2, y - 8 + i * 2, 3, 18 - i * 4, color);
}
function bubble(t, x, y, edge = ink) {
  g.font = '16px Terminal';
  const w = g.measureText(t).width + 16,
    left = Math.min(634 - w, Math.max(6, x - w / 2));
  panel(left, y - 12, w, 23, white, edge, 1);
  for (let i = 0; i < 5; i++) rect(x - 5 + i, y + 10 + i, 10 - i * 2, 1, white);
  copy(t, left + w / 2, y - 2, 16, ink);
}
function person(x, y, s, kind, walk = 0, flip = false, pose = '', outfit = null) {
  const boss = kind === -1,
    hero = kind === 0,
    zombie = kind > 0 && kind < 5;
  const face = hero ? '#e8a6a3' : zombie ? '#9cdbba' : kind === 6 ? '#b6674e' : '#ffbb88';
  const hair = boss
    ? outfit.hair
    : ['#211838', '#60285a', '#e87754', '#39326a', '#a65134', '#e69a47'][kind % 6];
  const shirt = boss
    ? outfit.shirt
    : hero
      ? white
      : ['#bdadfc', '#4dd6d9', '#ff7092', '#e9eafc', '#ffbd4f'][kind % 5];
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(flip ? -s : s, s);
  const r = (x, y, w, h, c) => rect(x, y, w, h, c);
  r(-10, -2, 20, 3, '#09062080');
  const stride = walk ? Math.round(Math.sin(walk) * 4) : 0;
  for (const d of [-1, 1]) {
    const foot = d * (3 + stride),
      lift = d * stride < 0 ? 2 : 0;
    r(foot - 2, -9, 5, 9 - lift, ink);
    r(foot - 1, -8, 3, 6 - lift, '#40426a');
    r(foot - 2, -2 - lift, 7, 2, ink);
  }
  g.translate(0, Math.abs(stride) > 2 ? -1 : 0);
  r(-6, -17, 13, 11, ink);
  r(-5, -16, 11, 8, shirt);
  r(-5, -10, 11, 2, boss ? '#332158' : '#817ac0');
  r(0, -16, 2, 6, '#f43658');
  r(-1, -12, 4, 2, '#e33158');
  if (hero) {
    r(-8, -14, 5, 8, ink);
    r(-7, -13, 3, 5, '#62476e');
    r(-4, -16, 2, 7, '#453158');
  }
  const reach = pose === 'hit' ? 19 : zombie ? 9 : 3;
  r(5, -15, reach, 5, ink);
  r(5, -14, reach - 1, 3, shirt);
  r(5 + reach - 3, -14, 3, 3, face);
  r(-6, -14, 4, 6, ink);
  r(-5, -14, 3, 4, shirt);
  r(-5, -10, 3, 2, face);
  r(-7, -28, 15, 12, ink);
  r(-5, -26, 12, 9, face);
  r(-7, -24, 2, 5, face);
  r(-7, -29, 14, 4, hair);
  r(-8, -28, 5, 6, hair);
  r(-4, -30, 8, 3, hair);
  r(4, -28, 5, 3, hair);
  if (!boss) {
    r(-9, -27, 3, 2, hair);
    r(-4, -26, 4, 3, hair);
    r(2, -26, 2, 2, hair);
    r(-5, -29, 6, 1, '#7a589a');
  } else {
    r(-3, -29, 9, 4, face);
    r(-2, -25, 4, 1, ink);
    r(5, -25, 3, 1, ink);
  }
  if (hero) {
    r(-2, -26, 8, 2, face);
    r(-7, -27, 4, 2, '#9292bd');
    r(-8, -26, 3, 1, '#e2e0ff');
    r(-7, -25, 2, 3, '#aaa8cf');
    r(-5, -19, 11, 2, '#b47f89');
    for (const x of [-4, -2, 0, 5]) r(x, -18, 1, 1, '#765571');
    r(-5, -24, 14, 3, ink);
    r(-3, -23, 6, 4, ink);
    r(4, -23, 5, 4, ink);
    for (const [x, width] of [[-2, 4], [5, 3]]) {
      r(x, -23, width, 3, '#946281');
      r(x, -22, width, 1, white);
      r(x + width - 2, -22, 1, 1, ink);
    }
    r(1, -18, 4, 1, ink);
  } else {
    r(-2, -23, 3, 3, zombie ? '#ed2466' : ink);
    r(5, -23, 2, 3, zombie ? '#ed2466' : ink);
    r(1, -19, 4, 2, ink);
  }
  if (boss) {
    if (['THE BOSS', 'ARMY CHIEF'].includes(outfit.name)) r(-1, -20, 8, 2, '#664264');
    if (outfit.name === 'ARMY CHIEF') {
      r(-9, -31, 17, 5, shirt);
      r(-6, -27, 16, 1, ink);
      r(2, -30, 2, 2, gold);
      r(-3, -14, 3, 2, gold);
      r(3, -14, 2, 2, white);
    } else if (outfit.name === 'CISO') {
      r(-6, -24, 15, 4, ink);
      r(-2, -23, 4, 1, cyan);
      r(5, -23, 3, 1, cyan);
      r(-8, -26, 3, 7, hair);
      r(-5, -31, 12, 4, hair);
    } else if (outfit.name === 'CEO') {
      r(-9, -30, 15, 4, hair);
      r(-5, -32, 11, 3, hair);
      r(0, -15, 2, 5, gold);
    } else if (outfit.name === 'THE PRESIDENT') {
      r(-7, -31, 13, 5, hair);
      r(-9, -28, 5, 6, hair);
      r(3, -30, 5, 4, hair);
      for (let i = 0; i < 7; i++) r(-5 + i, -16 + i, 2, 2, gold);
    } else if (outfit.name === 'DEFENSE SECRETARY') {
      r(-7, -29, 13, 3, hair);
      r(-8, -27, 4, 10, hair);
      r(-4, -24, 13, 1, ink);
      r(-3, -21, 5, 1, hair);
      r(4, -21, 4, 1, hair);
    }
  }
  if (pose === 'block') {
    r(-3, -20, 13, 4, '#47385f');
    r(-2, -20, 11, 1, cyan);
    r(9, -22, 3, 10, cyan);
  }
  g.restore();
}
