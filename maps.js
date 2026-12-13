'use strict';
const tileW = 224,
  tileH = 176,
  islandW = 94,
  islandH = 74;
const distanceTo = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// A bridge would force every route between two parts of the floor through the same aisle.
function hasDetours(nodes, start) {
  const depth = [];
  let bridge = false;
  function visit(i, parent, d) {
    depth[i] = d;
    let low = d;
    for (const j of nodes[i].neighbors) {
      if (j === parent) continue;
      if (depth[j] !== undefined) low = Math.min(low, depth[j]);
      else {
        const back = visit(j, i, d + 1);
        if (back > d) bridge = true;
        low = Math.min(low, back);
      }
    }
    return low;
  }
  visit(start, -1, 0);
  return !bridge;
}
function floorPlan(cols, rows, split = 0) {
  const nodes = [],
    links = [],
    obstacles = [];
  const width = cols * tileW,
    height = rows * tileH;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const id = nodes.length;
      nodes.push({ id, x: (c + 0.5) * tileW, y: (r + 0.5) * tileH, neighbors: [] });
      if (c && c !== split) links.push([id - 1, id]);
      if (r) links.push([id - cols, id]);
    }
  for (const [a, b] of links) {
    nodes[a].neighbors.push(b);
    nodes[b].neighbors.push(a);
  }
  for (const [a, b] of shuffle(links)) {
    const left = nodes[a],
      right = nodes[b];
    if (left.neighbors.length < 3 || right.neighbors.length < 3 || roll() > 0.52 + difficulty * 0.14)
      continue;
    left.neighbors = left.neighbors.filter((n) => n !== b);
    right.neighbors = right.neighbors.filter((n) => n !== a);
    if (!hasDetours(nodes, a)) {
      left.neighbors.push(b);
      right.neighbors.push(a);
      continue;
    }
    const across = left.y === right.y;
    obstacles.push({
      x: (left.x + right.x) / 2,
      y: (left.y + right.y) / 2,
      w: across ? islandW : tileW - islandW,
      h: across ? tileH - islandH : islandH,
      wall: true,
    });
  }
  for (let y = tileH; y < height; y += tileH)
    for (let x = tileW; x < width; x += tileW) {
      if (split && x === split * tileW) continue;
      obstacles.push({ x, y, w: islandW, h: islandH });
    }
  if (split) obstacles.push({ x: split * tileW, y: height / 2, w: islandW, h: height, security: true });
  return { width, height, cols, rows, nodes, obstacles };
}
function clearSight(a, b) {
  const steps = Math.ceil(distanceTo(a, b) / 24);
  for (let i = 1; i < steps; i++) {
    if (blocked(a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps)) return false;
  }
  return true;
}
function destinations(s) {
  if (phase === 5) return s.kiosks.filter((k) => k.working);
  return [phase === 6 ? s.tsa : s.goal];
}
function drawPlan(s, message) {
  const x = 516,
    y = 52,
    w = 116,
    h = 72;
  const width = s.tsaWall ?? s.width;
  const origin = s.tsa && s.x > s.tsaWall ? width : 0;
  const px = (p) => Math.round(x + 6 + ((p.x - origin) * (w - 12)) / width);
  const py = (p) => Math.round(y + 4 + (p.y * (h - 8)) / s.height);
  panel(x, y, w, h, '#100e29ef', '#9788cf', 2);
  for (const a of s.nodes) {
    if (a.x < origin || a.x > origin + width) continue;
    for (const id of a.neighbors) {
      if (id < a.id) continue;
      const b = s.nodes[id];
      rect(px(a) - 2, py(a) - 2, px(b) - px(a) + 4, py(b) - py(a) + 4, '#6c649b');
    }
  }
  if (s.tsa) {
    const checkpoint = phase === 7 ? s.arrivals : s.tsa;
    rect(px(checkpoint) - 2, py(checkpoint) - 2, 4, 4, cyan);
    for (const b of s.belts)
      if (b.x >= origin && b.x < origin + width) rect(px(b), py(b) - 1, 8, 2, b.reverse ? pink : mint);
  }
  for (const target of destinations(s)) {
    const tx = px(target),
      ty = py(target);
    panel(tx - 4, ty - 4, 9, 9, mint, ink, 1);
    rect(tx - 1, ty - 1, 3, 3, ink);
  }
  panel(px(s) - 3, py(s) - 3, 7, 7, gold, ink, 1);
  const changed = phase === 7 && s.changed && s.elapsed - s.changedAt < 4;
  const printed = phase === 6 && s.elapsed - s.printedAt < 2.8;
  if ((printed || changed) && noticeLife <= 0) {
    panel(217, 53, 206, 27, white, changed ? pink : cyan);
    label((changed ? 'GATE CHANGED!  ' : 'PASS PRINTED  ') + s.gate, 320, 67, 10, ink);
  } else if (message) bubble(message.text, message.x, 70);
  const labelText = phase < 2 ? 'EXIT' : phase === 5 ? 'KIOSK' : phase === 6 ? 'TSA' : s.gate;
  const target = destinations(s).sort((a, b) => distanceTo(a, s) - distanceTo(b, s))[0];
  panel(10, 52, 104, 28, ink, mint);
  label(labelText, 50, 66, 10, mint);
  g.save();
  g.translate(93, 66);
  g.rotate(Math.atan2(target.y - s.y, target.x - s.x));
  rect(-9, -2, 11, 4, mint);
  for (let i = 0; i < 7; i++) rect(i, -7 + i, 2, 14 - i * 2, mint);
  g.restore();
}
function drawFloor(s, cam, top) {
  const terminal = !!s.tsa;
  const color = s.wing?.color ?? (terminal ? cyan : mint);
  rect(cam, top, 810, 360, ink);
  if (top < 0) skyline(s, cam);
  const left = Math.max(0, cam),
    right = Math.min(s.width, cam + 810);
  const bottom = Math.min(s.height, top + 360);
  rect(0, 0, s.width, s.height, terminal ? '#334568' : '#39375e');
  for (let x = Math.floor(left / 32) * 32; x < right; x += 32) {
    for (let y = Math.max(0, Math.floor(top / 32) * 32); y < bottom; y += 32) {
      const shade = terminal ? (x < s.tsaWall ? '#455f86' : '#3e537b') : (s.wing?.floor ?? '#504977');
      rect(x, y, 31, 31, shade);
      rect(x + 2, y + 2, 27, 1, '#ffffff11');
    }
  }
  for (const n of s.nodes) {
    if (n.x < left - 120 || n.x > right + 120 || n.y < top - 90 || n.y > bottom + 90) continue;
    for (const id of n.neighbors) {
      const to = s.nodes[id];
      const dx = Math.sign(to.x - n.x),
        dy = Math.sign(to.y - n.y);
      for (let d = 46; d < 83; d += 14) rect(n.x + d * dx - 2, n.y + d * dy - 2, 4, 4, '#ffffff34');
    }
  }
  for (const o of s.obstacles) {
    const x = o.x - o.w / 2,
      y = o.y - o.h / 2;
    if (x > right || x + o.w < left || y > bottom || y + o.h < top) continue;
    panel(x, y, o.w, o.h, '#252343', '#17172e', 3);
    if (o.security) {
      for (let d = 12; d < s.height; d += 24)
        for (const edge of [x + 5, x + o.w - 11]) rect(edge, d, 6, 13, gold);
      for (let d = 88; d < s.height; d += 176) label('SECURE', o.x, d, 9, gold);
    } else if (o.wall) {
      panel(x + 5, y + 5, o.w - 10, o.h - 10, terminal ? '#415a80' : '#5a4773', '#76689a', 2);
      for (let d = 10; d < o.w - 14; d += 18) rect(x + d, y + 8, 14, o.h - 17, '#231e4355');
      rect(x + 6, y + 4, o.w - 12, 2, color);
      const names = terminal
        ? ['LOUNGE', 'DUTY FREE', 'BAG DROP', 'CAFE']
        : s.wing
          ? ['BRIEFING', 'RECORDS', 'PRIVATE', 'IT']
          : ['SALES', 'FINANCE', 'MEETING', 'SUPPORT'];
      const sign = names[Math.floor(o.x / tileW + (o.y / tileH) * 3) % 4];
      panel(o.x - 41, o.y - 11, 82, 22, ink, color, 1);
      label(sign, o.x, o.y, 8, color);
    } else if ((o.x / tileW + (o.y / tileH) * 2) % 4 === 0) {
      panel(x + 4, y + 4, o.w - 8, o.h - 8, '#49385b', '#806589');
      for (const dx of [-24, 0, 24])
        for (const dy of [-14, 12]) {
          const cx = o.x + dx,
            cy = o.y + dy;
          rect(cx - 9, cy - 7, 18, 17, '#145362');
          rect(cx - 12, cy - 3, 24, 7, '#23877f');
          rect(cx - 4, cy - 12, 8, 20, '#41b89a');
          rect(cx - 8, cy - 7, 6, 6, '#62dbc2');
        }
    } else {
      rect(x + 3, y + 2, o.w - 6, 3, '#9586c0');
      desk(o.x, o.y - 4, 84);
      desk(o.x, o.y + 32, 84);
    }
  }
}
function skyline(s, cam) {
  for (let x = Math.floor(cam / 140) * 140; x < cam + 800; x += 140) {
    const sky = s.tsa ? ['#485ab8', '#8467c6', '#e3a6c7'] : ['#5d449a', '#a94c99', '#f88382'];
    sky.forEach((c, i) => rect(x, -132 + i * 44, 140, 44, c));
    for (let i = 0; i < 12; i++) {
      const h = 13 + ((x * 3 + i * 53 + i * i * 7) % 52);
      rect(x + i * 12, -h, 13, h, ink);
      for (let j = 6; j < h; j += 9) rect(x + i * 12 + 3, -h + j, 4, 3, j % 2 ? '#ae77d4' : '#f1919a');
    }
    rect(x, -132, 6, 132, ink);
    rect(x + 7, -132, 5, 132, '#ffffff16');
  }
}
function perimeter(s) {
  const edge = s.wing?.color ?? (s.tsa ? cyan : '#c7afff');
  const x = islandW / 2,
    y = islandH / 2;
  for (const left of [0, s.width - x]) {
    panel(left, 0, x, s.height, '#302950', ink);
    for (let d = 12; d < s.height; d += 44) panel(left + 6, d, x - 12, 34, '#413568', '#504883', 2);
  }
  for (const top of [0, s.height - y]) {
    panel(0, top, s.width, y, '#2b264b', ink);
    for (let d = 10; d < s.width; d += 56) {
      rect(d, top + 5, 52, 24, '#64558d');
      rect(d, top + 7, 52, 8, '#9576bc');
      rect(d + 2, top + 19, 48, 2, edge);
    }
  }
}
