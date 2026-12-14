'use strict';

const horizonDescriptions = [
  'You relax in a hammock as the sun sets over a quiet ocean.',
  'You relax in a hammock while two cargo ships collide offshore.',
  'You relax in a hammock as a mushroom cloud rises on the horizon.',
];
const horizon = document.createElement('canvas');
horizon.id = 'horizon';
horizon.width = 1280;
horizon.height = 720;
horizon.setAttribute('aria-hidden', 'true');
const sea = horizon.getContext('2d');
sea.scale(2, 2);

function pixel(x, y, w, h, color) {
  sea.fillStyle = color;
  sea.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function container(x, y, color) {
  pixel(x, y, 15, 7, '#231638');
  pixel(x + 1, y + 1, 13, 5, color);
  pixel(x + 1, y + 1, 13, 1, '#ffd5ff99');
  for (let i = 3; i < 14; i += 3) pixel(x + i, y + 2, 1, 4, '#180f4455');
}

function freighter(side, t) {
  const hit = Math.max(0, t);
  const bow = Math.round(176 + side * (Math.min(t, 0) * 40 + 3 * (1 - Math.exp(-hit * 8))));
  const lift = Math.sin(hit * 6) * Math.exp(-hit * 1.6);
  const list = (1 - Math.exp(-hit * 5)) * (side === 1 ? 0.065 : 0.035);
  const colors = side === 1 ? ['#ed5373', '#a54785', '#fa9478'] : ['#62cbda', '#5372ba', '#c27bd8'];
  sea.save();
  sea.translate(bow, 202 + Math.round(1.5 * Math.sin(t * 4 + side) - lift * 6 + list * 55));
  sea.scale(side, 1);
  sea.rotate(list - 0.12 * lift);
  const navy = '#19143b';
  for (let i = 0; i < 6; i++) {
    pixel(-105 - i * 4, i % 3, 14 + i * 2, 1, '#8ae6ff');
    pixel(-94 + i * 15, 4 + (i % 3) * 2, 13, 2, '#242061aa');
  }
  for (let i = 0; i < 12; i++) pixel(-106 + Math.floor(i / 2), -12 + i, 106 - i, 1, i < 8 ? navy : '#972e65');
  pixel(-106, -12, 106, 1, '#9177b1');
  pixel(-97, -7, 13, 1, '#ffb3ce');
  pixel(-82, -29, 13, 17, navy);
  pixel(-81, -28, 11, 15, '#b399ce');
  pixel(-85, -32, 20, 6, navy);
  pixel(-84, -31, 18, 1, white);
  pixel(-77, -41, 1, 10, navy);
  pixel(-79, -38, 6, 1, navy);
  pixel(-77, -41, 2, 2, pink);
  for (let i = 0; i < 4; i++) pixel(-83 + i * 5, -29, 2, 2, cyan);
  for (let i = 0; i < 3; i++) pixel(-79, -24 + i * 4, 8, 2, navy);
  pixel(-94, -25, 8, 13, navy);
  pixel(-94, -23, 8, 3, colors[0]);
  for (let col = 0; col < 4; col++) {
    const rows = col === 3 ? 2 : col === 1 ? 4 : 3;
    for (let row = 0; row < rows; row++) {
      if (col === 3 && row === 1 && hit > 0) continue;
      container(-67 + col * 15, -19 - row * 7, colors[(col + row) % 3]);
    }
  }
  if (hit > 0 && hit < 0.9) {
    sea.translate(-15 + hit * 19, -23 - hit * (110 + side * 19) + hit * hit * 161);
    sea.rotate(hit * (5 + side * 2));
    container(-7, -3, colors[1]);
  }
  sea.restore();
}

function collision(time) {
  const t = time - 1.6;
  freighter(1, t);
  freighter(-1, t);
  if (t < 0) return;
  const spread = Math.min(1, t * 1.8);
  for (let i = 0; i < 36; i++) {
    const side = i % 2 ? 1 : -1;
    const y = 201 - t * (58 + ((i * 31) % 100)) + t * t * 158;
    if (y <= 202) pixel(176 + side * t * (6 + ((i * 13) % 45)), y, 2, 3, i % 3 ? white : '#65dfff');
    const x = 176 + side * spread * (i * 1.7);
    pixel(x, 204 + Math.sin(i * 5 + t * 6) * 3, 6, 2, i % 3 ? '#8ae6ff' : white);
    const spray = (i * 0.39 + t * 1.9) % 1;
    pixel(
      176 + side * spray * 18,
      202 - spray * (1 - spray) * (70 + (i % 7) * 6),
      3,
      3,
      i % 3 ? '#91e4ff' : white,
    );
  }
}

function drawHorizon(time) {
  if (studio) return studio.island(time);
  // The island and offshore effects must always appear in the same frame.
  const island = loadBackdrop('island');
  if (!island.naturalWidth) {
    sea.clearRect(0, 0, 640, 360);
    return;
  }
  sea.drawImage(island, 0, 0, 640, 360);
  if (difficulty === 1) collision(time);
  if (difficulty === 2) mushroomCloud(time);
  for (let i = 0; i < 52; i++) {
    const length = Math.round(6 * Math.sin(i * 13 + time * 3));
    if (length > 0) pixel((i * 73) % 353, 190 + ((i * 31) % 67), length, 1, '#eaffffad');
  }
}

// Keep the smoke texture independent of the seeded course and stable as it rises.
function smokeTexture() {
  const random = seededRandom(121);
  const tile = new Float32Array(256 * 256);
  for (const size of [32, 16, 8, 4, 2, 1]) {
    const grid = Float32Array.from(tile, () => random() - 0.5);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const a = x - (x % size),
          b = y - (y % size),
          u = (x % size) / size,
          v = (y % size) / size;
        const left = b * 256 + a,
          right = b * 256 + ((a + size) & 255);
        const upper = grid[left] * (1 - u) + grid[right] * u;
        const lower = grid[(left + size * 256) & 65535] * (1 - u) + grid[(right + size * 256) & 65535] * u;
        tile[y * 256 + x] += (upper * (1 - v) + lower * v) * Math.sqrt(size) * 2;
      }
  }
  return tile;
}
let smoke;
function mushroomCloud(time) {
  const t = time - 0.55;
  if (t <= 0) return;
  smoke ??= smokeTexture();
  const rise = 1 - Math.exp(-t * 1.35);
  const scale = 1 - Math.exp(-t * 1.65);
  const glow = sea.createRadialGradient(175, 183 - 80 * rise, 0, 175, 183 - 80 * rise, 160 * scale);
  glow.addColorStop(0, '#ff718dd9');
  glow.addColorStop(1, '#ff698500');
  sea.fillStyle = glow;
  sea.fillRect(0, 0, 350, 183);

  // Work up from the waterline, shading the crown, column and low rolling bank together.
  const palette = ['#341950', '#542061', '#7d256d', '#ad307c', '#e24282', '#ff767e', '#ffb69b', '#ffefdb'];
  for (let y = 0; y < 170 * rise; y++) {
    let last = -1,
      start;
    for (let x = -116; x <= 116; x++) {
      const u = x / scale,
        v = y / rise;
      const index = ((y - Math.floor(t * 9)) & 255) * 256 + 128 + x;
      const n = smoke[index],
        detail = smoke[(index * 2) & 65535];
      const w = u + n * 0.7,
        h = v + detail * 0.65;
      const cap = 1 - (w / 95) ** 2 - ((h - 107) / 37) ** 2;
      const stem = 15 + Math.max(0, h - 53) * 0.85 + Math.max(0, 28 - h) * 0.65 - Math.abs(w);
      const bank = 12 - Math.abs(w) * 0.13 - h;
      const edge = Math.max(cap * 22, Math.min(stem, 96 - h), bank) + n * 0.48;
      let shade = -1;
      if (edge > 0) {
        const rim = Math.max(0, 5 - edge);
        const light = (n + detail * 0.45) * 0.52;
        let value = 2 + light + rim;
        if (cap > 0) {
          value += (h - 110) * 0.05 + Math.max(0, 1 - Math.abs(h - 85) / 13) * 4;
        } else if (v > 18) value += 1.5 - Math.abs(w) * 0.045;
        shade = clamp(Math.round(value), 0, 7);
      }
      if (shade !== last) {
        if (last >= 0) pixel(175 + start, 182 - y, x - start, 1, palette[last]);
        last = shade;
        start = x;
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const y = 184 + ((i * 11) % 49);
    const w = scale * (55 - (y - 184) * 0.8);
    pixel(
      175 + w * Math.sin(i * 7 + t * 2) - 7,
      y,
      5 + ((i * 7) % 17),
      1,
      i % 3 ? '#ff78aba6' : '#ffcee5ce',
    );
  }
}
