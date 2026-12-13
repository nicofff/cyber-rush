'use strict';
function setupAirport() {
  const rows = [153, 228, 301];
  const first = [720, 980, 1230][difficulty] + Math.floor(roll() * 120);
  const kiosks = [],
    obstacles = [],
    crowd = [];
  const count = 4 + difficulty;
  const working = shuffle(Array.from({ length: count }, (_, i) => i)).slice(0, 3 - difficulty);
  for (let i = 0; i < count; i++) {
    kiosks.push({ x: first + 135 * i, y: choose(rows), working: working.includes(i) });
  }
  const last = kiosks.at(-1).x;
  const tsa = { x: last + [850, 1300, 1780][difficulty] + Math.floor(roll() * 135), y: choose(rows) };
  const end = tsa.x + [980, 1690, 2270][difficulty] + Math.floor(roll() * 120);
  const goal = choose(rows),
    gate = choose(['A', 'B', 'C']) + (10 + Math.floor(roll() * 28));
  const crossings = [],
    belts = [];
  const patterns = shuffle(['tour', 'cart', 'wave', 'phone']);
  let n = 0;
  for (const [start, stop] of [
    [140, first - 166],
    [last + 95, tsa.x - 166],
    [tsa.x + 110, end - 166],
  ]) {
    const rooms = Math.max(1, Math.floor((stop - start) / 290));
    const spacing = (stop - start) / rooms;
    for (let i = 0; i < rooms; i++, n++) {
      const x = start + spacing * i;
      const dir = choose([1, -1]);
      const type = patterns[n % patterns.length];
      const offset = roll() * 2.5;
      addCrossing(x + spacing * 0.77, type, dir, offset);
      if (difficulty === 2 && i % 2 === 1)
        addCrossing(x + spacing * 0.19, type === 'cart' ? 'wave' : 'cart', -dir, offset + 0.9);
      const seat = x + spacing * 0.48;
      if (n % 3 === 1) {
        for (const y of dir > 0 ? [150, 190, 230] : [228, 268, 308]) obstacles.push({ x: seat, y, w: 70 });
        continue;
      }
      obstacles.push({ x: seat, y: 228, w: 70 });
      if (difficulty > 0) {
        const reverse = difficulty === 2 && n % 3 === 2;
        belts.push({
          x: seat - 76,
          y: dir > 0 ? 162 : 282,
          rail: dir > 0 ? 194 : 250,
          speed: reverse ? -65 : 96,
          length: 152,
        });
      }
    }
  }
  function addCrossing(x, type, dir, offset) {
    const speed = { tour: 84, cart: 205, wave: 124, phone: 98 }[type] + difficulty * 12;
    const count = { tour: 3, cart: 1, wave: 4, phone: 1 }[type];
    const spacing = type === 'tour' ? 0.55 : 0.32;
    const period =
      260 / speed + (count - 1) * spacing + (type === 'phone' ? 1.2 : 0) + 1.45 - difficulty * 0.18;
    const group = { x, type, dir, offset, speed, period };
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
  state = airport = Object.assign(hallState(end, goal, obstacles, crowd, travelers), {
    crossings,
    belts,
    kiosks,
    tsa,
    gate,
    elapsed: 0,
    printedAt: null,
    changed: false,
    changeAt: end - 490,
    newGoal: choose(rows.filter((y) => y !== goal)),
    newGate: 'D' + (10 + Math.floor(roll() * 28)),
  });
}
function moveTraveler(p, time) {
  const { offset, dir, speed, period } = p.group;
  let t = (time + offset + period - p.delay) % period;
  const stop = 114 / speed;
  p.stopped = p.type === 'phone' && t >= stop && t < stop + 1.2;
  if (p.type === 'phone') t -= clamp(t - stop, 0, 1.2);
  const distance = t * speed;
  p.y = dir > 0 ? 102 + distance : 344 - distance;
  p.hidden = distance > 242;
  if (p.hidden) p.evaded = p.close = false;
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
    if (c.type === 'cart' && warning && !c.warning && Math.abs(c.x - s.x) < 330) beep(790, 0.17, 560);
    c.warning = warning;
  }
  for (const p of s.crowd) {
    p.wait -= dt;
    moveTraveler(p, s.elapsed);
  }
}
function drawCrossings(s, cam) {
  for (const b of s.belts) {
    const x = b.x - cam,
      y = b.y;
    if (x > 640 || x + b.length < 0) continue;
    const color = b.speed > 0 ? mint : pink;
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
    const x = c.x - cam;
    if (x < -35 || x > 675) continue;
    const cart = c.type === 'cart';
    const color = c.warning ? (cart ? pink : gold) : '#a6d2f67a';
    for (let y = 127; y < 316; y += 15) {
      if (cart) rect(x - 23, y, 46, 6, c.warning ? '#ff54727a' : '#a6d2f63d');
      else for (const d of [-19, 17]) rect(x + d, y, 2, 7, color);
    }
    const y = c.dir > 0 ? 128 : 309;
    if (c.type === 'phone') {
      for (let i = 0; i < 5; i++) rect(x - 18 + i * 7, y - 5 + i * 2, 7, 5, white);
    }
    const title = { tour: 'TOUR', cart: 'CART', wave: 'GATE', phone: 'EXIT' }[c.type];
    panel(x - 23, y - 8, 46, 16, ink, color, 1);
    label(c.warning ? '! ' + title : title, x, y, 7, c.warning ? color : white);
    for (let i = 0; i < 5; i++) rect(x - 5 + i, y + c.dir * (10 + i), 10 - i * 2, 2, color);
  }
}
function drawTraveler(p, cam) {
  const x = p.x - cam;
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
    if (s.x >= s.tsa.x - 37 && Math.abs(s.y - s.tsa.y) < 30) {
      held.clear();
      setupGrid();
      touchControls();
      beep(690, 0.19, 1100);
      $('status').textContent = 'TSA tray';
    }
  } else {
    if (difficulty === 2 && !s.changed && s.x >= s.changeAt) {
      s.changed = true;
      s.gate = s.newGate;
      s.goal = s.newGoal;
      s.changedAt = s.elapsed;
      beep(940, 0.35, 470);
    }
    if (s.x > s.end - 20 && Math.abs(s.y - s.goal) < 36) next();
  }
}
function passedKiosks() {
  return airport.kiosks.filter((k) => k.working).every((k) => k.x < airport.x - 31);
}
function terminalSigns(cam) {
  const s = airport;
  const changed = s.changed && s.elapsed - s.changedAt < 3;
  const printed = s.printedAt !== null && s.elapsed - s.printedAt < 2.8;
  const sign = phase === 5 ? 'CHECK-IN' : phase === 6 ? 'TSA' : 'GATE ' + s.gate;
  const color = changed ? pink : gold;
  for (let x = -(cam % 320); x < 640; x += 320) {
    rect(x + 184, 81, 46, 5, white);
    rect(x + 177, 82, 58, 3, white);
    for (let j = 0; j < 8; j++) rect(x + 217 - j * 2, 85 + j, 5, 1, white);
    rect(x + 181, 74, 5, 9, white);
    rect(x + 181, 74, 5, 5, pink);
    rect(x + 20, 44, 3, 18, ink);
    rect(x + 130, 44, 3, 18, ink);
    panel(x + 10, 60, 135, 30, ink, color);
    label(sign, x + 65, 75, 10, color);
    if (phase === 5 && passedKiosks()) {
      g.save();
      g.translate(x + 132, 74);
      g.scale(-1, 1);
      arrow(0, 0, color);
      g.restore();
    } else arrow(x + 123, 74, color);
  }
  if (phase > 5) {
    const x = 432;
    panel(x, 52, 195, 52, white, '#282656');
    rect(x, 52, 195, 15, changed ? pink : '#624ba6');
    label(
      changed ? 'GATE CHANGED!' : printed ? 'PASS PRINTED' : 'BOARDING PASS',
      x + 9,
      60,
      8,
      white,
      'left',
    );
    copy('PACIFIC ISLAND', x + 9, 82, 15, ink, 'left');
    label(s.gate, x + 133, 84, 13, ink);
    for (let k = 0; k < 29; k += 3) rect(x + 158 + k, 72, 1 + (k % 2), 22, ink);
  }
}
function terminalObjects(cam, objects) {
  const s = airport;
  for (const k of s.kiosks) {
    const x = k.x - cam,
      y = k.y;
    if (x < -35 || x > 675) continue;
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
  const tx = s.tsa.x - cam,
    ty = s.tsa.y;
  if (tx > -80 && tx < 720) {
    for (let y = 123; y < 318; y += 13) {
      if (Math.abs(y - ty) < 36) continue;
      rect(tx - 8, y, 16, 13, ink);
      rect(tx - 6, y, 12, 6, gold);
    }
    panel(tx - 26, ty - 55, 52, 72, '#233556', phase === 7 ? mint : gold, 4);
    rect(tx - 19, ty - 32, 38, 45, '#3b888e');
    label('TSA', tx, ty - 43, 10);
    arrow(tx - 5, ty - 11, white);
    person(tx + 36, ty + 10, 1.5, 8, 0, true);
  }
  const gx = s.end - cam;
  if (gx < 670) {
    const y = s.goal;
    rect(gx + 53, y - 40, 86, 55, ink);
    rect(gx + 53, y - 37, 86, 48, '#9cabcd');
    for (let i = 0; i < 6; i++) rect(gx + 53 + i * 13, y - 32, 8, 23, '#404574');
    panel(gx - 10, y - 57, 67, 76, '#174265', mint, 3);
    rect(gx - 6, y - 34, 58, 48, '#25827d');
    label(s.gate, gx + 23, y - 44, 12);
    arrow(gx + 17, y - 9, mint);
  }
}
function terminalHint() {
  const s = airport;
  const belt = s.belts.find((b) => onWalkway(s, b));
  if (belt && !s.changed && (phase !== 5 || !passedKiosks()))
    return belt.speed < 0
      ? 'Wrong way! Dash or take the other lane'
      : 'Express lane  /  Watch the crossing ahead';
  if (phase === 5) {
    return passedKiosks()
      ? '<< Go back to a green OK kiosk'
      : 'Dodge travelers and walk to a green OK kiosk  >>';
  }
  const goal = phase === 6 ? s.tsa : { x: s.end, y: s.goal };
  const direction = goal.x - s.x > 64 ? '>>' : s.y < goal.y - 29 ? 'DOWN' : s.y > goal.y + 29 ? 'UP' : '>>';
  const target =
    phase === 6 ? 'Walk to TSA' : s.changed ? 'New gate! Run to ' + s.gate : 'Board at gate ' + s.gate;
  return target + '   ' + Math.ceil((goal.x - s.x) / 10) + ' m   ' + direction;
}
