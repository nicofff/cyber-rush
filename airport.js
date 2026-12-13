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
  const groups = ['phone', 'runner', 'bag', 'family', 'walker'];
  for (const [start, stop] of [
    [140, first - 166],
    [last + 95, tsa.x - 166],
    [tsa.x + 110, end - 166],
  ]) {
    let n = 0;
    for (let x = start; x < stop; x += 240 - 30 * difficulty) {
      const seat = choose(rows);
      obstacles.push({ x: x + 42, y: seat, w: 70 });
      if (difficulty === 2 && roll() < 0.35)
        obstacles.push({ x: x + 42, y: choose(rows.filter((y) => y !== seat)), w: 70 });
      for (let j = 0; j <= difficulty; j++) {
        const base = x + 115 + j * 25;
        if (base > stop) continue;
        const type = groups[(n + Math.floor(roll() * 2)) % groups.length];
        n++;
        crowd.push({
          x: base,
          base,
          y: choose(rows),
          type,
          kind: 5 + Math.floor(roll() * 4),
          wait: 0,
          seed: roll() * 6.28,
          flip: true,
        });
      }
    }
  }
  state = airport = Object.assign(hallState(end, goal, obstacles, crowd, travelers), {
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
  const a = time * (1 + difficulty * 0.16) + p.seed;
  const freeze = p.type === 'phone' ? Math.min(a % 4, 2) * Math.PI : a;
  p.y =
    222 +
    Math.sin(freeze * (p.type === 'bag' ? 2.3 : p.type === 'runner' ? 1.85 : 1)) *
      (p.type === 'family' ? 42 : 83);
  p.x = p.base + (p.type === 'runner' ? 95 * Math.cos(a * 1.85) : 0);
  p.flip = p.type === 'runner' ? Math.sin(a * 1.85) > 0 : Math.cos(freeze) < 0;
  p.stopped = p.type === 'phone' && a % 4 >= 2;
}
function touchesTraveler(s, p) {
  const dx = Math.abs(s.x - p.x),
    dy = Math.abs(s.y - p.y);
  if (p.type === 'family') return dx < 23 && dy < 47;
  if (p.type === 'bag') return dx < 16 && dy < 12;
  return dx < 18 && dy < 16;
}
function drawTraveler(p, cam) {
  const x = p.x - cam;
  if (x < -30 || x > 670) return;
  if (p.type === 'bag') {
    rect(x - 5, p.y - 24, 10, 10, ink);
    rect(x - 3, p.y - 22, 6, 7, '#b6cbec');
    panel(x - 9, p.y - 17, 18, 16, '#ec5485', '#601f56', 1);
    rect(x - 6, p.y - 14, 2, 11, gold);
    rect(x - 7, p.y, 4, 4, ink);
    rect(x + 4, p.y, 4, 4, ink);
    return;
  }
  const stride = p.stopped ? 0 : airport.elapsed * (p.type === 'runner' ? 19 : 9) + p.seed;
  if (p.type === 'family') {
    for (let i = 0; i < 3; i++)
      person(x + (i % 2) * 6, p.y - 31 + i * 31, i === 1 ? 1.08 : 1.43, 5 + i, stride, p.flip);
  } else {
    person(x, p.y, 1.5, p.kind, stride, p.flip);
    if (p.stopped) {
      panel(x + 9, p.y - 26, 7, 12, cyan, ink, 1);
      label('...', x, p.y - 53, 10, white);
    }
    if (p.type === 'runner')
      for (let i = 0; i < 3; i++) rect(x + (p.flip ? 15 : -29), p.y - 12 - i * 6, 14, 1, cyan);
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
