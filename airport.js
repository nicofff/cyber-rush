'use strict';
function setupAirport() {
  const side = 4 + difficulty;
  const rows = 5 + difficulty;
  const map = floorPlan(side * 2, rows, side);
  const tsaWall = side * tileW;
  const dir = choose([-1, 1]);
  const publicSide = map.nodes.filter((n) => (n.x - tsaWall) * dir < 0);
  const airside = map.nodes.filter((n) => (n.x - tsaWall) * dir > 0);
  const start = choose(publicSide.filter((n) => Math.abs(n.x - tsaWall) > (side - 1) * tileW));
  const tsa = choose(
    publicSide.filter((n) => Math.abs(n.x - tsaWall) < tileW && Math.abs(n.y - start.y) >= tileH),
  );
  const arrivals = map.nodes[tsa.id + dir];
  const choices = shuffle(publicSide.filter((n) => distanceTo(n, start) > 385 && distanceTo(n, tsa) > 390));
  const kiosks = choices.slice(0, 4 + difficulty).map((n, i) => ({ ...n, working: i < 3 - difficulty }));
  const gates = airside.filter((n) => distanceTo(n, arrivals) > (side - 1) * tileW);
  const goal = choose(gates);
  const newGoal = choose(
    airside.filter(
      (n) => distanceTo(n, goal) > 440 && distanceTo(n, goal) < 740 && distanceTo(n, arrivals) > 425,
    ),
  );
  const gate = choose(['A', 'B', 'C']) + (10 + Math.floor(roll() * 28));
  const crossings = [],
    belts = [],
    crowd = [];
  const patterns = shuffle(['tour', 'cart', 'wave', 'phone']);
  for (const zone of [publicSide, airside]) {
    const aisles = [];
    for (const a of zone)
      for (const id of a.neighbors) {
        if (id <= a.id) continue;
        const b = map.nodes[id];
        aisles.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vertical: a.x === b.x });
      }
    const express = shuffle(aisles.filter((a) => !a.vertical)).slice(0, difficulty * 2);
    for (const [i, a] of express.entries()) {
      const reverse = difficulty === 2 && i % 2 === 1;
      belts.push({
        x: a.x - 76,
        y: a.y,
        rail: a.y + 33,
        length: 152,
        speed: dir * (reverse ? -65 : 96),
        reverse,
      });
    }
    const lanes = shuffle(aisles.filter((a) => !express.includes(a)));
    for (const a of lanes.slice(0, Math.ceil(lanes.length * (0.5 + difficulty * 0.12)))) {
      addCrossing(a, patterns[crossings.length % 4], choose([-1, 1]), roll() * 2.5);
    }
  }
  function addCrossing({ x, y, vertical }, type, dir, offset) {
    const speed = { tour: 84, cart: 205, wave: 124, phone: 98 }[type] + difficulty * 12;
    const count = { tour: 3, cart: 1, wave: 4, phone: 1 }[type];
    const spacing = type === 'tour' ? 0.55 : 0.32;
    const span = vertical ? 108 : 76;
    const period =
      span / speed + (count - 1) * spacing + (type === 'phone' ? 1.2 : 0) + 1.6 - difficulty * 0.2;
    const group = { x, y, across: vertical, span, type, dir, offset, speed, period };
    crossings.push(group);
    for (let i = 0; i < count; i++) {
      const p = {
        x,
        y: 0,
        type,
        kind: type === 'tour' ? 6 : 5 + i,
        group,
        delay: i * spacing,
        wait: 0,
        seed: roll() * 6,
        flip: dir < 0,
        width: type === 'cart' ? 25 : 18,
      };
      moveTraveler(p, 0);
      crowd.push(p);
    }
  }
  state = airport = Object.assign(hallState(map, start, goal, crowd, travelers), {
    crossings,
    belts,
    kiosks,
    tsaWall,
    arrivals,
    tsa,
    gate,
    elapsed: 0,
    printedAt: null,
    changed: false,
    newGoal,
    newGate: 'D' + (10 + Math.floor(roll() * 28)),
  });
}
function moveTraveler(p, time) {
  const { offset, dir, speed, period, span, x, y, across } = p.group;
  let t = (time + offset + period - p.delay) % period;
  const stop = span / 2 / speed;
  p.stopped = p.type === 'phone' && t >= stop && t < stop + 1.2;
  if (p.type === 'phone') t -= clamp(t - stop, 0, 1.2);
  const distance = t * speed;
  const shift = dir * (distance - span / 2);
  p.x = across ? x + shift : x;
  p.y = across ? y : y + shift;
  p.hidden = distance > span;
  if (p.hidden) p.passed = p.evaded = p.close = false;
}
function onWalkway(s, belt) {
  return s.x >= belt.x && s.x <= belt.x + belt.length && Math.abs(s.y - belt.y) <= 30;
}
function moveTerminal(s, dt) {
  for (const belt of s.belts) {
    if (onWalkway(s, belt)) s.x += belt.speed * dt;
  }
  for (const c of s.crossings) {
    const until = c.period - ((s.elapsed + c.offset) % c.period);
    const warning = until < 0.85;
    if (c.type === 'cart' && warning && !c.warning && distanceTo(c, s) < 310) beep(790, 0.17, 560);
    c.warning = warning;
  }
  for (const p of s.crowd) {
    p.wait -= dt;
    const hidden = p.hidden;
    moveTraveler(p, s.elapsed);
    if (hidden && !p.hidden && clearance(s, p) < 8) p.evaded = true;
  }
}
function drawCrossings(s) {
  for (const b of s.belts) {
    const x = b.x,
      y = b.y;
    const color = b.reverse ? pink : mint;
    panel(x, y - 31, b.length, 56, '#25284d', '#151d3e');
    for (const d of [-28, 20]) rect(x + 3, y + d, b.length - 6, 2, color);
    const rail = b.rail - 5;
    for (let i = 9; i < b.length - 5; i += 22) rect(x + i, rail, 4, 8, ink);
    rect(x + 8, rail, b.length - 16, 3, color);
    for (let i = 0; i < 6; i++) {
      const pos = (((s.elapsed * b.speed) % 23) + 23) % 23;
      const left = x + 4 + i * 23 + pos;
      for (let k = 0; k < 6; k++) {
        const xx = left + (b.speed > 0 ? k : 5 - k);
        rect(xx, y - 12 + k, 3, 3, color);
        rect(xx, y - 2 - k, 3, 3, color);
      }
    }
  }
  for (const c of s.crossings) {
    const cart = c.type === 'cart';
    const color = c.warning ? (cart ? pink : gold) : '#a6d2f67a';
    for (let d = -c.span / 2 + 6; d < c.span / 2; d += 15) {
      const stripe = c.warning ? '#ff54727a' : '#a6d2f63d';
      if (cart) {
        if (c.across) rect(c.x + d, c.y - 23, 6, 46, stripe);
        else rect(c.x - 23, c.y + d, 46, 6, stripe);
      } else
        for (const edge of [-19, 17]) {
          if (c.across) rect(c.x + d, c.y + edge, 7, 2, color);
          else rect(c.x + edge, c.y + d, 2, 7, color);
        }
    }
    const x = c.x - (c.across ? c.dir * 62 : 0),
      y = c.y - (c.across ? 0 : c.dir * 43);
    const title = { tour: 'TOUR', cart: 'CART', wave: 'WAVE', phone: 'PHONE' }[c.type];
    panel(x - 23, y - 8, 46, 16, ink, color, 1);
    label(c.warning ? '! ' + title : title, x, y, 7, c.warning ? color : white);
    for (let i = 0; i < 5; i++) {
      if (c.across) rect(x + c.dir * (25 + i), y - 5 + i, 2, 10 - i * 2, color);
      else rect(x - 5 + i, y + c.dir * (10 + i), 10 - i * 2, 2, color);
    }
  }
}
function drawTraveler(p) {
  const x = p.x;
  if (p.type === 'cart') {
    panel(x - 21, p.y - 22, 42, 22, '#61557e', ink);
    for (const i of [-16, 10]) rect(x + i, p.y - 2, 7, 6, ink);
    for (let i = 0; i < 3; i++) {
      const h = i === 1 ? 25 : 15;
      panel(x - 18 + 12 * i, p.y - h - 7, 12, h, [pink, cyan, gold][i], ink, 1);
      rect(x - 14 + 12 * i, p.y - h - 6, 2, h - 3, white);
    }
    rect(x - 20, p.y - 9, 40, 5, gold);
    return;
  }
  const stride = p.stopped ? 0 : airport.elapsed * (p.type === 'wave' ? 16 : 9) + p.seed;
  person(x, p.y, 1.5, p.kind, stride, p.flip);
  if (p.stopped) {
    panel(x + 9, p.y - 26, 7, 12, cyan, ink, 1);
    label('...', x, p.y - 53, 10, white);
  }
  if (p.type === 'tour') {
    rect(x - 11, p.y - 46, 22, 5, gold);
    rect(x - 7, p.y - 49, 14, 4, gold);
  }
}
function airportProgress() {
  const s = airport;
  if (phase === 5) {
    for (const k of s.kiosks) {
      if (Math.abs(k.x - s.x) >= 31 || Math.abs(k.y - s.y) >= 31) continue;
      if (k.working) {
        s.printedAt = s.elapsed;
        next();
        return;
      }
      if (!k.seen) {
        k.seen = true;
        penalty(1, 'OUT OF PAPER');
      }
    }
  } else if (phase === 6) {
    if (distanceTo(s, s.tsa) < 33) {
      held.clear();
      setupGrid();
      touchControls();
      beep(690, 0.19, 1100);
      $('status').textContent = 'TSA tray';
    }
  } else {
    if (difficulty === 2 && !s.changed && distanceTo(s, s.goal) < 260 && clearSight(s, s.goal)) {
      s.changed = true;
      s.gate = s.newGate;
      s.goal = s.newGoal;
      s.changedAt = s.elapsed;
      beep(940, 0.35, 470);
    }
    if (distanceTo(s, s.goal) < 34) next();
  }
}
function terminalObjects(objects) {
  const s = airport;
  for (const k of s.kiosks) {
    const x = k.x,
      y = k.y;

    objects.push({
      y,
      paint: () => {
        const c = k.working ? mint : pink;
        panel(x - 17, y - 44, 34, 47, '#382961', '#b8b3e2');
        rect(x - 13, y - 40, 26, 18, c);
        label(k.working ? 'OK' : 'X', x, y - 30, 9, ink);
        rect(x - 9, y - 16, 18, 4, ink);
        rect(x - 7, y - 15, 14, k.working && phase > 5 ? 10 : 2, white);
        if (k.working && phase === 5) label('▼', x, y - 56 + Math.sin(s.elapsed * 5) * 2, 13, c);
      },
    });
  }
  const { x: tx, y: ty } = s.tsa;
  panel(tx - 26, ty - 55, 52, 72, '#233556', phase === 6 ? mint : gold, 4);
  rect(tx - 19, ty - 32, 38, 45, '#3b888e');
  label('TSA', tx, ty - 43, 10);
  label(phase === 5 ? 'PASS?' : phase === 6 ? 'ENTER' : 'DONE', tx, ty - 10, 7, white);
  person(tx + 38, ty + 10, 1.5, 8, 0, true);
  if (phase === 7) {
    const { x, y } = s.goal;
    panel(x - 34, y - 58, 68, 76, '#174265', mint, 3);
    rect(x - 29, y - 32, 58, 45, '#25827d');
    label(s.gate, x, y - 44, 12);
    label('BOARD', x, y - 10, 9, white);
  }
}
function terminalHint() {
  const s = airport;
  const belt = s.belts.find((b) => onWalkway(s, b));
  if (phase === 5) return 'Find a green OK kiosk on the map';
  if (phase === 6) return 'Gate ' + s.gate + '  /  Take your pass to TSA';
  if (s.changed && s.elapsed - s.changedAt < 4) return 'Gate changed! Find ' + s.gate;
  if (belt)
    return belt.reverse
      ? 'Reverse walkway  /  Dash or take the side'
      : 'Express walkway  /  Board at ' + s.gate;
  const target = 'Board at gate ' + s.gate;
  return target + '   /   ' + Math.ceil(distanceTo(s, s.goal) / 10) + ' m';
}
