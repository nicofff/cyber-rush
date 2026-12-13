'use strict';
const roles = [
  {
    role: 'IT MANAGER',
    level: 'NORMAL',
    incident: 'Small business. Big ransomware note.',
    ending: 'Out of office. For password resets, ask the printer.',
  },
  {
    role: 'SAAS CTO',
    level: 'HARD',
    incident: 'Your cloud account has a new owner.',
    ending: 'Your new uptime guarantee is one hammock per day.',
  },
  {
    role: 'NATIONAL SECURITY ADVISOR',
    level: 'CHAOS',
    incident: 'National emergency. The launch codes leaked.',
    ending: 'The island has no signal. A national treasure.',
  },
];
const stages = [
  'Office escape',
  'Boss rush',
  'Drive home',
  'Pack up',
  'Airport drive',
  'Check-in',
  'TSA',
  'Gate rush',
];
const held = new Set();
let airport,
  previous = null,
  packed = [],
  difficulty = 0,
  phase = -2,
  state = {},
  started = null,
  pauseAt = 0,
  lastFrame = 0,
  splits = [],
  penalties = 0,
  stageTime = 0,
  notice = '',
  noticeLife = 0,
  flash = 0;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let roll = Math.random;
function seededRandom(seed) {
  let value = seed >>> 0;
  return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const choose = (a) => a[Math.floor(roll() * a.length)];
function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function format(t) {
  const pad = (x) => String(Math.floor(x)).padStart(2, '0');
  return pad(t / 60000) + ':' + pad((t / 1000) % 60) + '.' + pad((t / 10) % 100);
}
function clock() {
  return started === null ? 0 : Math.max(0, performance.now() - started) + 1000 * penalties;
}
function isRoad() {
  return phase === 2 || phase === 4;
}
function isGrid() {
  return phase === 3 || (phase === 6 && state !== airport);
}
function isFight() {
  return phase === 1 && !!state.boss;
}
function stageName() {
  return state.wing?.name ?? stages[phase];
}
let runSeed, runMode;
function start(index, skip = false, retry = false) {
  if (!retry) {
    runMode = mode;
    runSeed =
      runMode === 'daily'
        ? utcDay()
        : runMode === 'seed'
          ? chosenSeed
          : (window.testResults?.seed ?? Math.floor(Math.random() * 4294967296));
  }
  roll = seededRandom(runSeed);
  airport = null;
  difficulty = index;
  started = null;
  splits = [];
  penalties = 0;
  previous = best(index, runMode, runSeed);
  packed = [];
  view('play');
  lastFrame = performance.now();
  enter(skip ? 0 : -2);
}
function enter(index, { round = 0, chase = false } = {}) {
  phase = index;
  // The tray temporarily owns input. Returning to the same terminal keeps the route and crowd intact.
  if (index === 6 || index === 7) {
    state = airport;
    state.talk = 0;
    state.immune = 1;
    if (index === 7) {
      state.x = state.tsa.x + 39;
      state.dash = 0;
      state.cooldown = 0;
    }
    $('status').textContent = stages[index];
    if (index === 7) {
      held.clear();
      touchControls();
      noticeLife = flash = 0;
    }
    return;
  }
  state = {};
  noticeLife = stageTime = flash = 0;
  held.clear();
  if (phase === stages.length) {
    finish();
    return;
  }
  if (phase >= 0) {
    if (phase === 0) loadBackdrop('office');
    if (phase === 5) loadBackdrop('island');
    $('status').textContent = stages[phase];
    if (isRoad()) setupRoad();
    else if (isGrid()) setupGrid();
    else if (phase === 1 && !chase) setupFight(round);
    else if (phase === 5) setupAirport();
    else setupOffice(round);
  } else beginStoryScene();
  touchControls();
}
function next() {
  splits.push(clock());
  beep(450, 0.23, 1350);
  enter(phase + 1);
}
function penalty(amount, what) {
  penalties += amount;
  notice = what + '  +' + amount + 's';
  noticeLife = 1.12;
  flash = 0.18;
  beep(180, 0.27, 48, 'sawtooth');
}
function input(key) {
  if (phase < 0) {
    if (key === 'action') advanceStory();
    return;
  }
  held.add(key);
  if (started === null) started = performance.now();
  if (isGrid()) {
    if (key === 'action') pick();
    else {
      const n = state.cursor;
      state.cursor = (n + { up: -4, down: 4, left: -1, right: 1 }[key] + 12) % 12;
      beep(370, 0.05, 460);
    }
  } else if (isRoad()) {
    if (key === 'left' || key === 'right') state.lane = clamp(state.lane + (key === 'left' ? -1 : 1), 0, 3);
  } else if (isFight()) {
    if (key === 'action') jab();
    else if (key === 'up') dodge();
  } else if (key === 'action' && state.cooldown <= 0) {
    state.dash = 0.21;
    state.cooldown = 1.35;
    beep(240, 0.14, 870, 'triangle', 0.1);
  }
}
function loop(now) {
  frame(now);
  requestAnimationFrame(loop);
}
function frame(now, render = true) {
  const dt = clamp((now - lastFrame) / 1000, 0, 0.08);
  lastFrame = now;
  if (screen === 'ending') {
    const island = loadBackdrop('island');
    if (!island.complete) return;
    if (!island.naturalWidth) return resultsScreen();
    if (render && (!reduceMotion.matches || stageTime === 0))
      drawHorizon(reduceMotion.matches ? 2.15 : stageTime);
    stageTime += dt;
    if (stageTime >= 4) resultsScreen();
    return;
  }
  if (screen === 'play') {
    stageTime += dt;
    flash -= dt;
    noticeLife -= dt;
    if (phase < 0) {
      if (render) story();
    } else {
      if (started !== null) {
        if (isGrid()) updateGrid(dt);
        else if (isRoad()) drive(dt);
        else if (isFight()) fight(dt);
        else walk(dt);
      }
      if (render && screen === 'play') {
        if (isGrid()) drawGrid();
        else if (isRoad()) drawRoad();
        else if (isFight()) drawFight();
        else drawHall();
        hud();
      }
    }
  }
}
function footer() {
  rect(0, 323, 640, 37, ink);
}
function hud() {
  rect(0, 0, 640, 44, ink);
  rect(0, 43, 640, 2, '#605293');
  label('0' + (phase + 1) + '/08', 15, 17, 9, cyan, 'left');
  label(stageName().toUpperCase(), 79, 17, 10, white, 'left');
  for (let i = 0; i < 8; i++) rect(15 + i * 28, 30, 25, 4, i < phase ? mint : i === phase ? gold : '#48416f');
  label(format(clock()), 581, 23, 15, gold, 'right');
  if (previous) {
    const i = splits.length - 1;
    const delta = clock() - previous.splits[phase];
    const diff = (delta > 0 || i < 0 ? delta : splits[i] - previous.splits[i]) / 1000;
    if (i < 0 && delta < 0) copy('PB ' + format(previous.time), 250, 13, 14, mint, 'left');
    else
      copy((diff < 0 ? '' : '+') + diff.toFixed(2) + 's vs PB', 250, 13, 14, diff > 0 ? pink : mint, 'left');
    copy('Best leg ' + format(previous.legs[phase]), 250, 30, 14, cyan, 'left');
  } else {
    copy((runMode === 'daily' ? 'DAILY  ' : 'SEED  ') + runSeed, 250, 22, 14, cyan, 'left');
  }
  if (penalties) copy('+' + penalties + 's', 420, 23, 19, pink, 'right');
  rect(0, 322, 640, 2, '#625599');
  if (flash > 0) rect(0, 45, 640, 277, '#ff315133');
  if (noticeLife > 0) {
    panel(198, 48, 244, 24, '#75193f', pink);
    label(notice, 320, 60, 9);
  }
}
const chatter = [
  [
    'Is the internet closed?',
    'Did you get my ticket?',
    'I only clicked it twice!',
    'My mouse feels encrypted.',
    'I need Excel by five!',
    'Can you fix my home Wi-Fi?',
    'I saved it to the cloud. Which cloud?',
    'Is this a bad time?',
  ],
  [
    'Can we roll back Friday?',
    'The demo starts in two minutes!',
    'Have you tried more cloud?',
    'Sales promised zero downtime.',
    'Is this bill in dollars?',
    'Can we expense the ransom?',
  ],
  [
    'Is this on the record?',
    'Who authorized the reply-all?',
    'The hotline is on hold!',
    'Can you redact the internet?',
    'Are we still doing casual Friday?',
  ],
];
const travelers = [
  'They just called group ONE!',
  'Can we swap seats?',
  'My suitcase is a personal item.',
  'This queue goes to the queue.',
  'Where is gate B12?',
  'I have priority everything.',
];
const executiveFloor = {
  name: 'Executive floor',
  color: mint,
  floor: '#304f65',
  lines: [
    'The board wants an ETA!',
    'Can you join from the elevator?',
    'We sold an uptime guarantee!',
    'Your calendar looked free.',
    'Is the CEO still on mute?',
  ],
};
const commandCenter = {
  name: 'Command center',
  color: cyan,
  floor: '#304673',
  lines: [
    'Who cleared you for this hallway?',
    'The hotline needs a PIN!',
    'Sir, the briefing got longer!',
    'Is this hallway classified?',
    'Even the bunker needs an update!',
  ],
};
const westWing = {
  name: 'West Wing',
  color: pink,
  floor: '#5c365b',
  lines: [
    'You’re live in five!',
    'The President wants a word!',
    'Can you look less worried?',
    'The press found the group chat!',
    'Quick! Define cyber!',
  ],
};
function officeDesks(end) {
  const obstacles = [],
    rows = [153, 228, 301];
  let route = 1;
  for (let x = 270; x < end - 110; x += 195) {
    route = (route + choose([1, 2])) % 3;
    const blocked = shuffle(rows.filter((_, i) => i !== route));
    for (const y of blocked.slice(0, roll() < 0.36 + difficulty * 0.18 ? 2 : 1))
      obstacles.push({ x, y, w: 86 });
  }
  return obstacles;
}
function setupOffice(round = 0) {
  const crowd = [],
    openings = [];
  let end = 1310 + difficulty * 285;
  let count = 7 + difficulty * 4;
  let obstacles, wing;
  if (!round) obstacles = officeDesks(end);
  else {
    wing = difficulty === 1 ? executiveFloor : round === 1 ? commandCenter : westWing;
    const columns = 2 + difficulty + round;
    const spacing = 242 - 14 * (difficulty + round);
    end = 275 + (columns - 1) * spacing + 185;
    count = columns * 2 + round;
    obstacles = [];
    let top = roll() < 0.5;
    for (let i = 0; i < columns; i++) {
      // Overlap collision boxes so each bank funnels the player through one opening.
      const middle = round === 2 && i % 3 === 1;
      const rows = middle ? [150, 190, 268, 308] : top ? [156, 196, 236] : [224, 264, 304];
      const x = 275 + i * spacing;
      openings.push({ x, y: middle ? 222 : top ? 282 : 162 });
      for (const y of rows) obstacles.push({ x, y, w: 86 });
      if (!middle) top = !top;
    }
  }
  const rows = wing ? [162, 222, 282] : [153, 228, 301];
  for (let i = 0; i < count; i++) {
    const x = 240 + ((end - 310) * (i + 0.35 * roll())) / count;
    const y = choose(
      rows.filter(
        (y) => !obstacles.some((o) => Math.abs(o.y - y + 7) < 21 && Math.abs(o.x - x) < o.w / 2 + 14),
      ),
    );
    crowd.push({ x, y, kind: 1 + (i % 4), flip: true, seed: i * 1.91, wait: wing ? 0.85 : 0 });
  }
  state = hallState(end, 228, obstacles, crowd, wing?.lines ?? chatter[difficulty]);
  state.round = round;
  state.wing = wing;
  state.openings = openings;
  state.speed = 45 + difficulty * 14 + round * 12;
  state.sight = 215 + round * 30;
  if (wing) {
    $('status').textContent = wing.name + '. Reach the exit to face ' + opponents[difficulty][round].name;
  }
}
function hallState(end, goal, obstacles, crowd, lines) {
  return {
    x: 60,
    y: 227,
    end,
    goal,
    obstacles,
    crowd,
    dash: 0,
    cooldown: 0,
    immune: 0,
    stun: 0,
    flip: false,
    walking: 0,
    talk: 0,
    speech: '',
    speaker: null,
    lines: shuffle(lines),
  };
}
function blocked(x, y) {
  return state.obstacles.some((o) => Math.abs(o.x - x) < o.w / 2 + 9 && Math.abs(y - o.y + 7) < 21);
}
function walk(dt) {
  const s = state;
  if (phase >= 5) s.elapsed += dt;
  for (const key of ['dash', 'cooldown', 'immune', 'stun', 'talk']) s[key] -= dt;
  let dx = Number(held.has('right')) - Number(held.has('left')),
    dy = Number(held.has('down')) - Number(held.has('up'));
  if (s.dash > 0 && !dx && !dy) dx = s.flip ? -1 : 1;
  if (dx) s.flip = dx < 0;
  if (s.stun <= 0 && (dx || dy)) {
    const d = (dt * (s.dash > 0 ? 395 : 139)) / Math.hypot(dx, dy);
    const x = clamp(
        s.x + d * dx,
        phase === 7 ? s.tsa.x + 35 : 15,
        phase === 5 || phase === 6 ? s.tsa.x - 24 : s.end,
      ),
      y = clamp(s.y + dy * d, 132, 309);
    if (!blocked(x, s.y)) s.x = x;
    if (!blocked(s.x, y)) s.y = y;
    s.walking += dt * 17;
  } else s.walking = 0;
  for (const p of s.crowd) {
    p.wait -= dt;
    if (phase < 2) {
      const dx = s.x - p.x,
        dy = s.y - p.y,
        dist = Math.hypot(dx, dy);
      if (dist < s.sight && dist > 1 && p.wait <= 0) {
        const d = (s.speed * dt) / dist;
        p.flip = dx < 0;
        if (!blocked(p.x + dx * d, p.y)) p.x += dx * d;
        if (!blocked(p.x, p.y + dy * d)) p.y += dy * d;
      }
    } else {
      moveTraveler(p, s.elapsed);
    }
    const touching = phase < 2 ? Math.abs(s.x - p.x) < 18 && Math.abs(s.y - p.y) < 16 : touchesTraveler(s, p);
    if (touching && s.dash <= 0 && s.immune <= 0) {
      penalty(2, phase < 2 ? 'IT SUPPORT' : 'CROWD SURF');
      s.immune = 1.25;
      s.stun = 0.22;
      p.wait = 1.6;
    }
  }
  if (s.talk <= 0) {
    const p = s.crowd.filter((p) => p.type !== 'bag' && p.x > s.x + 52 && p.x < s.x + 355).at(-1);
    if (p) {
      s.speaker = p;
      s.speech = s.lines.shift();
      s.lines.push(s.speech);
      s.talk = 1.9;
    }
  }
  if (phase >= 5) airportProgress();
  else if (s.x > s.end - 20 && Math.abs(s.y - s.goal) < 36) {
    if (!s.wing) next();
    else {
      beep(450, 0.23, 1350);
      enter(1, { round: s.round });
    }
  }
}
function hallWall(cam) {
  const airport = phase >= 5;
  const wing = state.wing;
  rect(0, 44, 640, 279, airport ? '#34486e' : '#3e3865');
  for (let x = -(cam % 42); x < 640; x += 42) {
    for (let y = 111; y < 323; y += 34) {
      rect(x, y, 41, 33, wing?.floor ?? (airport ? '#465f88' : '#504977'));
      rect(x + 2, y + 2, 37, 1, airport ? '#516b98' : '#5a5485');
    }
  }
  rect(0, 44, 640, 73, '#211e46');
  for (let x = -(cam % 120); x < 640; x += 120) {
    for (const [i, c] of (airport
      ? ['#6761ce', '#b07ddc', '#ffc0ac']
      : ['#8447ae', '#e5599a', '#ff965c']
    ).entries())
      rect(x + 3, 47 + i * 20, 112, 20, c);
    for (let k = 0; k < 10; k++) {
      const h = 7 + ((k * 29 + Math.floor((x + cam) / 120) * 9) % 31);
      rect(x + 3 + k * 11, 109 - h, 11, h, '#302456');
      for (let m = 5; m < h; m += 6) rect(x + 5 + k * 11, 108 - h + m, 5, 2, m % 3 ? '#db74a5' : '#ed9876');
    }
    rect(x + 4, 74, 110, 3, '#3b295e');
    rect(x + 58, 46, 4, 63, ink);
    rect(x + 5, 49, 4, 57, '#ffffed38');
    rect(x + 9, 50, 5, 55, '#ffffed17');
    rect(x, 108, 120, 4, '#9f82c2');
  }
  rect(0, 118, 640, 3, '#2b224b');
  if (airport) {
    terminalSigns(cam);
    return;
  }
  for (let x = 100 - (cam % 310); x < 640; x += 310) {
    panel(x, 59, 123, 28, '#19234e', wing?.color ?? '#cbadff');
    label(
      wing ? 'EXIT ' + (state.round + 1) + '/' + opponents[difficulty].length : 'EXIT',
      x + 49,
      73,
      10,
      white,
    );
    arrow(x + 101, 72, wing?.color ?? mint);
  }
}
function desk(x, y, w) {
  rect(x - w / 2 - 2, y - 8, w + 5, 16, '#24163788');
  if (state.wing) {
    const left = x - w / 2;
    const color = state.wing.color;
    panel(left, y - 33, w, 36, '#272541', '#171630');
    rect(left + 2, y - 32, w - 4, 11, state.wing === executiveFloor ? '#ac6b78' : '#55527a');
    rect(left + 2, y - 22, w - 4, 2, color);
    if (state.wing === executiveFloor) {
      rect(left + 3, y - 19, w - 6, 19, '#714461');
      for (const dx of [-26, 10]) {
        rect(x + dx, y - 28, 18, 7, '#41314e');
        panel(x + dx, y - 37, 18, 11, '#41314e', ink, 1);
        rect(x + dx + 3, y - 34, 12, 2, mint);
      }
      rect(x - 5, y - 30, 10, 6, white);
      rect(x - 2, y - 28, 7, 1, '#775684');
    } else if (state.wing === commandCenter) {
      for (const dy of [-17, -9]) {
        rect(left + 4, y + dy, w - 8, 7, '#11152f');
        for (let i = 0; i < 9; i++) rect(left + 7 + i * 5, y + dy + 1, 3, 5, '#454b70');
        for (let i = 0; i < 3; i++) rect(x + 18 + i * 7, y + dy + 2, 4, 3, i ? cyan : pink);
      }
    } else {
      for (const dx of [-35, 29]) rect(x + dx, y - 33, 6, 35, '#74688d');
      rect(x - 21, y - 16, 42, 12, '#8f224a');
      label('SECRET', x, y - 10, 6, white);
    }
  } else if (phase === 0) {
    panel(x - w / 2, y - 30, w, 30, '#745582', '#392848');
    rect(x - w / 2 + 2, y - 30, w - 4, 13, '#ecb68e');
    rect(x - w / 2 + 2, y - 17, w - 4, 3, '#b7807b');
    for (const d of [-20, 16]) {
      rect(x + d - 6, y - 28, 13, 3, ink);
      rect(x + d - 2, y - 38, 4, 11, ink);
      panel(x + d - 12, y - 49, 24, 18, '#ad1b4f', '#161435');
      label('!', x + d, y - 40, 10, '#ffbe91');
      rect(x + d - 9, y - 24, 18, 4, '#423854');
    }
    rect(x + 31, y - 32, 6, 8, white);
    rect(x + 32, y - 32, 4, 2, '#66365c');
  } else {
    for (let i = -1; i <= 1; i++) {
      const left = x + i * 24 - 10;
      rect(left + 1, y - 4, 4, 6, ink);
      rect(left + 15, y - 4, 4, 6, ink);
      panel(left, y - 30, 20, 24, '#392c61', '#9786b3');
      rect(left, y - 11, 20, 6, '#635994');
      rect(left + 2, y - 29, 16, 2, '#e59cc1');
    }
  }
}
function drawHall() {
  const s = state,
    cam = clamp(s.x - 188, 0, s.end - 565);
  hallWall(cam);
  if (phase < 2) {
    for (const gap of s.openings) {
      const x = gap.x - cam;
      const y = gap.y - 7;
      rect(x - 55, y - 14, 110, 28, '#16183985');
      for (const d of [-14, 13]) rect(x - 45, y + d, 90, 1, s.wing.color);
      for (const offset of [-45, -6, 33]) arrow(x + offset, y, s.wing.color);
    }
    const x = s.end - cam - 9,
      y = s.goal;
    panel(x, y - 56, 59, 70, '#193952', mint);
    rect(x + 5, y - 47, 49, 53, '#247a7d');
    arrow(x + 24, y - 18, mint);
    label('EXIT', x + 30, y - 47, 9);
    if (x > 640 && s.x > s.end - 460) arrow(618, s.goal - 8, gold);
  }
  const objects = s.obstacles.map((o) => ({ y: o.y, paint: () => desk(o.x - cam, o.y, o.w) }));
  if (phase >= 5) terminalObjects(cam, objects);
  for (const p of s.crowd)
    if (p.x > cam - 40 && p.x < cam + 680)
      objects.push({
        y: p.y,
        paint: () =>
          phase < 2
            ? person(p.x - cam, p.y, 1.5, p.kind, p.wait > 0 ? 0 : stageTime * 9 + p.seed, p.flip)
            : drawTraveler(p, cam),
      });
  objects.push({
    y: s.y,
    paint: () => {
      const x = s.x - cam;
      if (s.dash > 0) for (let i = 1; i <= 4; i++) rect(x + (s.flip ? 10 : -40), s.y - i * 8, 30, 2, cyan);
      if (s.immune <= 0 || Math.floor(stageTime * 12) % 2) person(x, s.y, 1.68, 0, s.walking, s.flip);
      label('YOU', x, s.y - 65, 8, gold);
      for (let i = 0; i < 5; i++) rect(x - 5 + i, s.y - 60 + i, 10 - i * 2, 1, gold);
    },
  });
  objects.sort((a, b) => a.y - b.y).forEach((o) => o.paint());
  if (s.talk > 0.28 && s.speaker) {
    const p = s.speaker,
      x = p.x - cam;
    const near = Math.abs(s.x - p.x) < 130;
    const y = near ? Math.min(p.y - 66, s.y - 90) : p.y - 66;
    if (x > 15 && x < 625) bubble(s.speech, x, Math.max(64, y));
  }
  footer();
  const target = s.wing
    ? 'Reach the EXIT  /  Next up  ' + opponents[difficulty][s.round].name
    : phase === 0
      ? 'Reach the EXIT  /  WASD or arrows'
      : terminalHint();
  copy(started === null ? 'Move to start the clock  /  WASD or arrows' : target, 14, 341, 17, white, 'left');
  label(s.cooldown > 0 ? 'CHARGING' : 'SPACE: DASH', 625, 342, 9, s.cooldown > 0 ? '#aaa2d3' : cyan, 'right');
}

const gear = [
  'Laptop',
  'Console',
  'Headphones',
  'Keyboard',
  'Charger',
  'Tablet',
  'Camera',
  'Router',
  'Gamepad',
  'Mouse',
];
function setupGrid() {
  const pack = phase === 3;
  const pool = pack ? ['Partner', 'Kid', ...gear] : [...gear, 'Shoes', 'Watch'];
  const required = pack
    ? [
        'Partner',
        'Kid',
        'Laptop',
        'Console',
        'Headphones',
        ...shuffle(gear.slice(3)).slice(0, difficulty * 2),
      ]
    : shuffle([...packed, 'Shoes', 'Watch']).slice(0, 3 + 2 * difficulty);
  state = {
    items: shuffle(pool),
    required,
    done: [],
    cursor: 0,
    bump: 0,
    elapsed: 0,
    message: '',
    messageLife: 0,
    kidTimer: 4,
    unpacked: 0,
    blackout: false,
    revised: false,
  };
}
function gridMessage(text) {
  state.message = text;
  state.messageLife = 2.6;
  beep(300, 0.19, 175);
}
function updateGrid(dt) {
  const s = state;
  s.elapsed += dt;
  s.bump -= dt;
  s.messageLife -= dt;
  if (phase !== 3 || !difficulty) return;
  s.blackout = difficulty === 2 && s.elapsed % 5.5 > 1.85;
  if (!s.done.includes('Console') && s.unpacked < 3) {
    s.kidTimer -= dt;
    if (s.kidTimer <= 0) {
      const item = s.done.find((x) => gear.includes(x));
      if (item) {
        s.done.splice(s.done.indexOf(item), 1);
        s.kidTimer = 4;
        s.unpacked++;
        gridMessage('Kid unpacked ' + item + ' to fit a gaming PC!');
      }
    }
  }
}
function gridTitle() {
  const s = state;
  if (s.messageLife > 0) return s.message;
  if (phase === 6) return 'TSA  /  Put these items in a tray';
  if (s.blackout) return 'Blackout! Move your flashlight';
  if (difficulty && !s.done.includes('Console')) return 'Pack the console to distract the kid!';
  return 'Round up the family & pack!';
}
function cell(i) {
  return [18 + (i % 4) * 96, 86 + Math.floor(i / 4) * 78];
}
function pick() {
  const s = state,
    item = s.items[s.cursor];
  if (s.done.includes(item)) return;
  if (!s.required.includes(item)) {
    s.bump = 0.3;
    penalty(2, phase === 3 ? 'NO ROOM' : 'WRONG TRAY');
    return;
  }
  beep(500 + s.done.length * 65, 0.18, 1180);
  s.done.push(item);
  if (phase === 3 && difficulty === 2 && s.done.length === 3 && !s.moved) {
    s.moved = true;
    const free = s.items.filter((x) => !s.done.includes(x));
    s.items = s.items.map((x) => (s.done.includes(x) ? x : free[(free.indexOf(x) + 3) % free.length]));
    gridMessage('The family rearranged the bags!');
  }
  if (phase === 6 && difficulty === 2 && s.done.length === 3 && !s.revised) {
    const replacement = choose([...packed, 'Shoes', 'Watch'].filter((x) => !s.required.includes(x)));
    const out = s.required.find((x) => !s.done.includes(x));
    s.required[s.required.indexOf(out)] = replacement;
    s.revised = true;
    gridMessage('TSA changed its mind! ' + replacement + ' replaces ' + out);
  }
  if (s.done.length === s.required.length) {
    if (phase === 3) packed = gear.filter((item) => s.done.includes(item));
    next();
  }
}
function itemArt(item, x, y) {
  g.save();
  g.translate(x, y);
  const r = rect;
  if (item === 'Partner' || item === 'Kid')
    person(0, 18, item === 'Kid' ? 0.95 : 1.2, item === 'Kid' ? 7 : 6);
  if (item === 'Laptop' || item === 'Tablet') {
    panel(-18, -14, 36, 25, '#455abd', '#b0b0e5');
    r(-14, -10, 27, 3, cyan);
    r(-14, -5, 15, 2, '#8cd1fc');
    if (item === 'Laptop') {
      r(-22, 12, 44, 5, '#b5b1e4');
      r(-6, 12, 12, 2, '#584583');
    }
  }
  if (item === 'Console' || item === 'Gamepad') {
    panel(-22, -10, 44, 22, '#49518a', ink);
    r(-22, -10, 10, 22, cyan);
    r(12, -10, 10, 22, pink);
    if (item === 'Console') {
      r(-11, -9, 22, 20, ink);
      r(-9, -7, 18, 16, '#724eae');
      r(-9, -7, 18, 4, '#b98bf4');
    } else {
      r(-22, 6, 10, 9, cyan);
      r(12, 6, 10, 9, pink);
    }
    r(-19, -3, 6, 2, ink);
    r(-17, -5, 2, 6, ink);
    r(14, 1, 3, 3, ink);
    r(17, -3, 3, 3, ink);
  }
  if (item === 'Headphones') {
    r(-16, -11, 32, 18, '#a391fd');
    r(-12, -7, 24, 16, '#292452');
    r(-10, -15, 20, 5, '#cab7ff');
    for (const x of [-18, 10]) panel(x, -2, 9, 17, '#3a286b', cyan);
  }
  if (item === 'Keyboard' || item === 'Router') {
    if (item === 'Router') for (const x of [-18, 16]) r(x, -16, 3, 23, '#a3a9dd');
    panel(-22, -5, 44, 17, '#493c75', '#c0b4eb');
    for (let j = 0; j < (item === 'Router' ? 1 : 3); j++)
      for (let i = 0; i < 8; i++) r(-18 + i * 5, -1 + j * 4, 3, 2, j === 1 ? pink : mint);
  }
  if (item === 'Charger' || item === 'Mouse') {
    panel(-9, -9, 18, 23, '#c4c5ef', white);
    r(-2, -7, 4, 7, '#6757a6');
    if (item === 'Mouse') {
      r(-1, -18, 2, 10, white);
      r(-7, 1, 14, 2, ink);
    } else for (const x of [-6, 4]) r(x, -16, 3, 8, white);
  }
  if (item === 'Camera') {
    r(-12, -14, 16, 6, '#bdbfe5');
    panel(-18, -10, 36, 24, '#574377', '#dadbf3');
    panel(-7, -6, 16, 16, '#2d2352', cyan);
    r(-3, -2, 4, 4, white);
    r(11, -6, 4, 3, gold);
  }
  if (item === 'Watch') {
    r(-6, -17, 12, 34, pink);
    panel(-11, -10, 22, 22, '#483d74', white);
    copy('12', 0, 0, 14, cyan);
  }
  if (item === 'Shoes')
    for (let i = -1; i <= 1; i += 2) {
      r(-17, i * 8 - 6, 13, 11, '#e45792');
      r(-14, i * 8 - 3, 27, 9, pink);
      r(-17, i * 8 + 4, 32, 3, white);
    }
  g.restore();
}
function drawGrid() {
  const s = state,
    pack = phase === 3;
  background();
  rect(0, 44, 640, 279, '#100927de');
  const title = gridTitle();
  label(title, 20, 64, Math.min(11, Math.floor(590 / title.length)), s.messageLife > 0 ? cyan : gold, 'left');
  s.items.forEach((item, i) => {
    const [x, y] = cell(i),
      focus = s.cursor === i,
      done = s.done.includes(item);
    panel(
      x,
      y,
      87,
      69,
      done ? '#205268' : '#292452',
      done ? mint : focus ? (s.bump > 0 ? pink : gold) : '#675799',
      focus ? 3 : 1,
    );
    itemArt(item, x + 43, y + 26);
    copy(item, x + 43, y + 54, 15, focus ? gold : white);
    if (done) {
      rect(x + 3, y + 3, 81, 63, '#1b17339c');
      label('OK', x + 44, y + 33, 13, mint);
    }
  });
  if (s.blackout) {
    const [x, y] = cell(s.cursor);
    g.save();
    g.beginPath();
    g.rect(0, 78, 409, 245);
    g.clip();
    const beam = g.createRadialGradient(x + 43, y + 34, 47, x + 43, y + 34, 107);
    beam.addColorStop(0, '#ffda4c12');
    beam.addColorStop(1, '#060516f8');
    g.fillStyle = beam;
    g.fillRect(0, 78, 409, 245);
    g.restore();
  }
  panel(417, 86, 203, 225, '#191532', '#9485d2');
  label(pack ? 'BRING' : 'REMOVE', 436, 105, 10, cyan, 'left');
  label(s.done.length + '/' + s.required.length, 603, 105, 10, gold, 'right');
  s.required.forEach((item, i) => {
    const y = 130 + i * (s.required.length > 7 ? 20 : 25),
      done = s.done.includes(item);
    rect(436, y - 5, 10, 10, done ? mint : '#62588b');
    rect(438, y - 3, 6, 6, done ? mint : ink);
    copy(item, 456, y, 18, done ? mint : white, 'left');
    if (done) rect(454, y, 5 + 7 * item.length, 1, mint);
  });
  footer();
  const hint = s.blackout
    ? 'Hover or tap to shine   /   Tap again or SPACE to pack'
    : pack && s.elapsed < 3
      ? 'Partner: “Got the passports?”    You: “I got the NAS.”'
      : 'Click an item   /   Arrows to browse   /   SPACE to select   /   Mistakes +2s';
  copy(hint, 320, 341, 16);
}
