'use strict';
const laneX = (i) => 209 + i * 74;
const broadcasts = [
  [
    ['Traffic is light.', 'Unlike your inbox.'],
    ['Local printer', 'demands a raise.'],
    ['Slowdown ahead.', 'Someone is', 'merging a PDF.'],
  ],
  [
    ['Cloud outage!', 'Expect rain.'],
    ['City traffic app', 'shows zero cars.'],
    ['All lights are', 'in safe mode.'],
    ['Your ETA is', 'pending review.'],
  ],
  [
    ['Please stay', 'calm. We will', 'go first.'],
    ['Authorities last', 'seen boarding', 'a private jet.'],
    ['All lanes now', 'express lanes.'],
    ['Bad time to', 'learn stick.'],
  ],
];
function setupRoad() {
  const second = phase === 4;
  const length = [1900, 3170, 4650][difficulty] + (second ? [610, 1020, 1480][difficulty] : 0);
  const cars = [],
    lights = [];
  const spacing = [265, 255, 242][difficulty] - (second ? 17 : 0);
  let safe = 1;
  const colors = ['#6ae1e5', '#ed669a', '#ff893e', '#c9b6fc', '#66cd86'];
  // An adjacent open lane keeps each row reachable even at full boost.
  for (let d = 340, i = 0; d < length - 100; d += spacing, i++) {
    safe = choose([0, 1, 2, 3].filter((l) => Math.abs(l - safe) <= 1));
    const available = shuffle([0, 1, 2, 3].filter((l) => l !== safe));
    const moving = difficulty > 0 && (i % 3 === 1 || (second && i % 3 === 0));
    const count =
      difficulty === 2 && second && i % 4 === 3
        ? 3
        : 1 + Number(roll() < 0.22 + difficulty * 0.28 + (second ? 0.15 : 0));
    let change;
    if (moving) {
      const from = available.find((a) => available.some((b) => Math.abs(a - b) === 1));
      const lane = available.find((b) => Math.abs(from - b) === 1);
      change = { from, lane };
    }
    for (let j = 0; j < count && available.length; j++) {
      let lane = available.shift(),
        from = lane,
        type = 'car';
      if (j === 0 && change) {
        ({ lane, from } = change);
        available.splice(0, available.length, ...[0, 1, 2, 3].filter((l) => ![safe, from, lane].includes(l)));
        type = difficulty === 2 && i % 2 ? 'patrol' : 'merge';
      } else if (difficulty === 1 && j === 0 && i % 3 === 2) type = 'works';
      else if (difficulty === 2 && j === 0) type = i % 2 === 0 ? 'crater' : 'wreck';
      else if (difficulty === 2 && j === 1 && i % 3 === 1) type = 'debris';
      cars.push({ lane, from, d, type, c: choose(colors), moving: ['merge', 'patrol'].includes(type), safe });
    }
  }
  for (let d = 550; d < length - 80; d += [738, 553, 480][difficulty]) {
    const broken = difficulty === 2 || (difficulty === 1 && lights.length % 3 === 0);
    lights.push({
      d,
      broken,
      cop: !broken && (lights.length === 1 || roll() < (difficulty === 1 ? 0.78 : 0.19)),
    });
  }
  state = { length, cars, lights, d: 0, lane: 1, x: laneX(1), speed: 0, spin: 0, immune: 0 };
}
function trafficPosition(car, d) {
  const gap = (car.d - d) * (car.moving ? 0.72 : 1);
  const blend = clamp((171 - gap) / 95, 0, 1);
  return { gap, x: laneX(car.from + (car.lane - car.from) * blend) };
}
function drive(dt) {
  const s = state,
    brake = held.has('down');
  s.immune -= dt;
  s.spin -= dt;
  s.speed = s.spin > 0 ? 33 : brake ? 56 : held.has('up') ? 222 : 141;
  s.d += dt * s.speed;
  s.x += clamp(laneX(s.lane) - s.x, -320 * dt, 320 * dt);
  for (const car of s.cars) {
    const { gap, x } = trafficPosition(car, s.d);
    if (!car.hit && Math.abs(s.x - x) < 34 && Math.abs(gap) < 42 && s.immune <= 0) {
      car.hit = true;
      penalty(
        car.type === 'crater' ? 3 : 2,
        { works: 'ROAD CLOSED', crater: 'NEW POTHOLE', wreck: 'PILEUP', debris: 'FLAT TIRE' }[car.type] ||
          'FENDER BENDER',
      );
      s.spin = 0.6;
      s.immune = 1.15;
    }
  }
  for (const l of s.lights) {
    if (!l.passed && s.d >= l.d) {
      l.passed = true;
      if (l.cop && !brake) penalty(3, 'RED LIGHT');
      else if (!l.broken) beep(440, 0.2, 830, 'triangle', 0.1);
    }
  }
  if (s.d >= s.length) next();
}
function drawTraffic(car) {
  if (car.hit) return;
  const { gap, x } = trafficPosition(car, state.d),
    y = 254 - gap;
  if (y < 8 || y > 355) return;
  if (car.type === 'crater') {
    for (let i = -9; i <= 9; i++) {
      const w = Math.floor(Math.sqrt(91 - i * i) * 3) + Math.sin(i * 7) * 3;
      rect(x - w, y + i * 3, w * 2, 4, '#111025');
      if (w > 8) {
        rect(x - w + 1, y + i * 3, w * 2 - 2, 3, '#ba5556');
        rect(x - w + 5, y + i * 3, w * 2 - 10, 3, i < -4 ? '#50263e' : '#090921');
      }
    }
    for (let i = 0; i < 6; i++) {
      rect(x + 16 + i * 2, y - 24 - i, 6, 2, gold);
      rect(x - 22 - i * 2, y + 15 + i, 6, 2, pink);
    }
  } else if (car.type === 'works' || car.type === 'debris') {
    if (car.type === 'works') {
      for (const dx of [-20, 16]) rect(x + dx, y - 19, 5, 38, gold);
      for (const dy of [-13, 3]) {
        panel(x - 26, y + dy, 52, 10, '#ff6b3a', ink, 1);
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 8; k++) rect(x - 24 + j * 12 + k, y + dy + 1 + k, 6, 1, white);
      }
    } else
      for (let i = 0; i < 5; i++) {
        const dx = x + Math.sin(i * 8) * 16,
          dy = y - 19 + i * 9;
        panel(dx - 7, dy, 15, 11, '#735371', '#c9867c', 1);
        rect(dx - 4, dy + 1, 8, 3, gold);
      }
  } else if (car.type === 'wreck') {
    g.save();
    g.translate(x, y);
    g.rotate(0.54);
    carArt(0, 0, '#938196');
    g.restore();
    for (let i = 0; i < 6; i++) rect(x + i * 2, y - 33 - i * 4, 8 + i, 7, '#9994b5b0');
  } else {
    carArt(x, y, car.c, false, car.type === 'patrol');
    if (car.moving) {
      rect(x - 9, y + 27, 3, 9, white);
      rect(x + 7, y + 27, 3, 9, white);
      if (gap > 80) {
        const dir = Math.sign(car.lane - car.from);
        g.save();
        g.translate(x + dir * 20, y);
        g.scale(dir, 1);
        arrow(0, 0, Math.floor(stageTime * 7) % 2 ? gold : white);
        arrow(8, 0, gold);
        g.restore();
      }
    }
  }
}
function roadScenery() {
  const s = state;
  if (difficulty === 2) {
    for (let i = 0; i < 4; i++) {
      const y = ((s.d + 116 * i) % 464) - 76;
      const x = i % 2 ? 550 : 60;
      for (let j = 0; j < 10; j++) {
        const h = 16 + Math.sin(stageTime * 8 + j * 9) * 10;
        rect(x + j * 5, y - h, 6, h, '#ed435c');
        rect(x + j * 5, y - h * 0.55, 5, h * 0.55, '#ffb34b');
        rect(x + 12 + j * 3, y - j * 7 - 26, 18 + j, 12, '#72677bbb');
      }
    }
  } else if (difficulty === 1) {
    const y = ((s.d + 170) % 400) - 30;
    panel(501, y, 125, 41, ink, pink);
    label('503', 563, y + 13, 12, pink);
    copy('TRAFFIC OFFLINE', 563, y + 29, 13);
  }
  const lines = broadcasts[difficulty],
    message = lines[(Math.floor(stageTime / 4) + (phase === 4 ? 1 : 0)) % lines.length];
  panel(500, 206, 130, 91, '#1d143b', '#7664ab');
  label('FM  99.9', 565, 222, 9, cyan);
  for (let i = 0; i < 17; i++) rect(511 + i * 6.4, 239, 4, -(3 + Math.sin(i + stageTime * 10) * 3), gold);
  message.forEach((line, i) => copy(line, 565, 250 + i * 16, 15));
}
function carArt(x, y, color, hero = false, police = false) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (hero && state.spin > 0) g.rotate(state.spin * 10.47);
  rect(-19, -18, 38, 44, '#0d092978');
  for (const k of [-21, 10]) {
    rect(-18, k, 36, 12, ink);
    rect(-17, k + 2, 34, 5, '#423958');
  }
  rect(-16, -24, 32, 48, ink);
  rect(-14, -26, 28, 52, ink);
  rect(-14, -22, 28, 44, color);
  rect(-12, -24, 24, 48, color);
  rect(-13, -18, 2, 28, '#ffffff86');
  rect(11, -18, 3, 36, '#30144877');
  rect(-11, -14, 22, 24, ink);
  rect(-9, -13, 18, 7, '#442766');
  rect(-8, -12, 11, 3, '#61bbda');
  rect(-12, -6, 24, 14, color);
  rect(-10, -5, 19, 2, '#ffffff80');
  rect(-10, 9, 20, 6, '#342955');
  rect(-10, 11, 14, 2, '#574779');
  for (const x of [-12, 5]) {
    rect(x, -24, 7, 4, white);
    rect(x, 19, 7, 4, '#d11950');
    rect(x + 1, 20, 5, 2, '#ff9e62');
  }
  rect(-4, 21, 8, 3, white);
  if (police) {
    rect(-12, -2, 12, 6, pink);
    rect(0, -2, 12, 6, cyan);
  }
  if (hero && state.speed > 200)
    for (const d of [-9, 7]) {
      rect(d, 26, 4, 11, cyan);
      rect(d + 1, 26, 2, 7, white);
    }
  g.restore();
}
function classicRoad(s) {
  rect(0, 44, 640, 279, phase === 4 ? '#342150' : '#482662');
  for (let i = 0; i < 9; i++) {
    const y = ((s.d + i * 46) % 414) - 30;
    for (const x of [0, 500]) {
      rect(x, y, 140, 42, '#281a4a');
      for (let j = 0; j < 8; j++) rect(x + 3 + j * 18, y + 3, 10, 6, j % 3 === 0 ? '#d36090' : '#5e4485');
      rect(x, y + 13, 140, 2, '#735394');
    }
  }
  roadScenery();
  rect(151, 44, 337, 279, '#776591');
  rect(166, 44, 307, 279, '#26243f');
  for (const x of [171, 465]) rect(x, 44, 3, 279, gold);
  for (let i = 0; i < 9; i++) {
    const y = ((s.d + i * 48) % 432) - 46;
    for (const x of [245, 319, 393]) rect(x, y, 3, 26, '#9995af');
    for (const x of [154, 474]) {
      rect(x, y, 11, 24, '#de5583');
      rect(x, y + 24, 11, 24, '#ffc5b6');
    }
  }
  for (const l of s.lights) {
    const y = 254 - (l.d - s.d);
    if (y < 0 || y > 354) continue;
    rect(166, y - 17, 307, 32, '#37304d');
    for (let x = 177; x < 466; x += 19) rect(x, y - 14, 11, 24, '#a69eb9');
    rect(166, y + 14, 307, 3, white);
    panel(142, y - 18, 20, 32, ink, '#aea3c9');
    rect(146, y - 14, 12, 12, l.broken ? '#4a435e' : l.passed ? mint : pink);
    if (l.cop) carArt(550, y, white, false, true);
  }
  s.cars.forEach(drawTraffic);
  if (s.immune <= 0 || Math.floor(stageTime * 15) % 2) carArt(s.x, 254, gold, true);
}

function drawRoad() {
  const s = state;
  if (studio) studio.freeway(s);
  else classicRoad(s);
  const light = s.lights.find((l) => !l.passed && l.d - s.d < 222);
  panel(10, 93, 125, 79, '#201739', '#846eb1');
  label(phase === 2 ? 'HOME' : 'AIRPORT', 72, 111, 10, white);
  copy(Math.ceil(s.length - s.d) + ' m', 72, 134, 21, cyan);
  rect(19, 151, 107, 9, '#48416f');
  rect(19, 151, (107 * s.d) / s.length, 9, gold);
  if (light) {
    const c = light.cop ? pink : mint;
    panel(10, 195, 125, 77, ink, c);
    label(light.broken ? 'LIGHTS OUT' : light.cop ? 'PATROL!' : 'NO COPS', 72, 213, 10, c);
    copy(light.cop ? 'Hold DOWN' : 'Floor it!', 72, 236, 18);
    copy(Math.ceil(light.d - s.d) + ' m', 72, 255, 16, gold);
  }
  footer();
  copy(
    difficulty === 2
      ? 'LEFT / RIGHT steer   UP boost   Avoid craters, debris and merging traffic'
      : 'LEFT / RIGHT steer     UP boost     Hold DOWN over red lights with patrols',
    320,
    341,
    16,
  );
}
