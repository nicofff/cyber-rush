'use strict';

const prologueArt = ['incident', 'rooftop', 'broadcast', 'home'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const alertAt = 0.85;
const messageAt = 1.3;
const ransom = {
  title: 'YOUR FILES ARE ENCRYPTED',
  lines: ['Send 10 bitcoin for the key.', 'We encrypted the backups for free.'],
  message: 'You did make a disaster recovery plan, right?',
  color: '#ff4966',
  glyph: [
    '...######...',
    '..########..',
    '.##########.',
    '.##########.',
    '.##..##..##.',
    '.#...##...#.',
    '.##..##..##.',
    '..###..###..',
    '...######...',
    '...#.##.#...',
  ],
};

// The physical monitor in the illustration spans (33,65) through (371,239).
function monitor(time) {
  const a = ransom;
  g.save();
  g.beginPath();
  g.rect(33, 65, 339, 175);
  g.clip();
  if (time < alertAt - 0.1) {
    rect(33, 65, 339, 175, '#161932');
    label('ALL SYSTEMS ONLINE', 202, 144, 12, mint);
    copy('Have a great weekend!', 202, 169, 18);
  } else if (time < alertAt) {
    rect(33, 65, 339, 175, '#230922');
    for (let i = 0; i < 14; i++) {
      const offset = Math.floor(time * 30) * 73 + i * 49;
      rect(33 + (offset % 200), 65 + i * 13, 45 + (offset % 120), 3 + (i % 4), i % 2 ? pink : cyan);
    }
  } else {
    const bg = '#420617';
    rect(33, 65, 339, 175, bg);
    const glow = g.createRadialGradient(202, 108, 3, 202, 108, 157);
    glow.addColorStop(0, a.color + '33');
    glow.addColorStop(1, a.color + '00');
    g.fillStyle = glow;
    g.fillRect(33, 65, 339, 175);
    const size = 4;
    a.glyph.forEach((row, j) =>
      [...row].forEach((pixel, i) => {
        if (pixel === '#') rect(202 + (i - row.length / 2) * size, 77 + size * j, size, size, a.color);
      }),
    );
    label(a.title, 202, 135, 12, white);
    a.lines.forEach((line, i) => copy(line, 202, 160 + i * 20, 19, i ? white : a.color));
    rect(53, 199, 299, 1, a.color + '72');
    const left = Math.max(0, 86400 - Math.floor(time));
    const digits = [left / 3600, (left / 60) % 60, left % 60].map((n) =>
      String(Math.floor(n)).padStart(2, '0'),
    );
    label('TIME LEFT  ' + digits.join(':'), 202, 217, 9, a.color);
    if (!reduceMotion.matches) rect(33, 65 + ((time * 46) % 175), 339, 3, '#ffffff09');
  }
  for (let i = 0; i < 175; i += 3) rect(33, 65 + i, 339, 1, '#1005241f');
  g.restore();
}

const notifications = [
  // Arrival, unread count, sender, channel, message, portrait.
  [0.15, 1, 'Sam', '#engineering', 'uh… is prod down for anyone else?', 5],
  [1.25, 3, 'Jo', '#support', 'Anyone awake over there?', 8],
  [2.2, 8, 'Max', '#on-call', '@here ALL regions are down.', 6],
  [3.05, 17, 'Rae', '#security', 'Someone took over our cloud account.', 7],
  [3.8, 34, 'Pat', '#finance', 'Good news. Billing still works.', 5],
  [4.45, 58, 'Kim', '#sales', 'Do I just keep sharing my screen?', 8],
  [5, 82, 'Sam', '#engineering', 'Who made the status page private?', 5],
  [5.55, 102, 'CEO', 'Direct message', 'Where’s that recovery plan?', -1],
];
const messageSlideDuration = 0.21;
const slackReadyAt = notifications.at(-1)[0] + messageSlideDuration;
const headline = 'NUCLEAR LAUNCH CODES LEAKED';
const ticker =
  'ADVISOR LEARNS OF LEAK FROM THIS BROADCAST     +++     OFFICIALS ASK PUBLIC TO STOP EDITING THE WIKI     +++     ';
const memory = [
  ['PARTNER', 'But that island doesn’t even have Wi-Fi.'],
  ['YOU', 'I know. It cost extra.'],
];

function beginStoryScene() {
  const flashback = phase === -1;
  const descriptions = [
    'Ransom note. ' + [ransom.title, ...ransom.lines, 'The boss asks', ransom.message].join(' '),
    'Slack notifications. ' + notifications.map(([, , name, , text]) => name + ' says ' + text).join(' '),
    'Live cable news. ' + headline + '. ' + ticker.split('+++')[0] + '. Incoming call from the President.',
    'Six months earlier, at home. Three one-way tickets to Fiji slide into a case marked Break glass in case of cyber emergency. The glass door shuts. ' +
      memory.flat().join(' '),
  ];
  const scene = flashback ? 3 : difficulty;
  state = { soundIndex: 0, image: studio ? null : loadBackdrop(prologueArt[scene], 'high') };
  if (!studio && !flashback) loadBackdrop('home');
  $('status').textContent = (flashback ? '' : 'Friday, 4:59 PM. ') + descriptions[scene];
}

function advanceStory() {
  if (phase >= 0) return;
  if (phase === -2) beep(784, 0.4, 523, 'triangle', 0.12);
  else beep(690, 0.21, 1220);
  enter(phase + 1);
}

const cues = [
  [
    [alertAt, 164, 80],
    [messageAt, 830, 1245],
  ],
  notifications.map(([at], i) => [at, 600 + i * 60, 1090 + i * 80]),
  [
    [0.28, 330, 660],
    [0.43, 494, 988],
    [1.9, 660, 880],
    [2.09, 660, 880],
  ],
  [
    [0.55, 450, 850],
    [0.85, 550, 950],
    [1.15, 650, 1050],
    [1.73, 200, 62],
    [2.13, 988, 1320],
  ],
];
function story() {
  const scene = phase === -1 ? 3 : difficulty;
  const image = state.image;
  // Slow connections should not eat the opening beats of the scene.
  if (!studio && !image.complete) {
    stageTime = 0;
    rect(0, 0, 640, 360, ink);
    label('LOADING...', 320, 180, 10, cyan);
    return;
  }
  const time = reduceMotion.matches ? 4 : stageTime;
  if (studio) studio.story(scene, time);
  else if (image.naturalWidth) g.drawImage(image, 0, 0, 640, 360);
  else rect(0, 0, 640, 360, ink);
  const cue = cues[scene][state.soundIndex];
  if (cue && stageTime >= cue[0]) {
    if (!reduceMotion.matches) beep(cue[1], scene === 1 ? 0.14 : 0.2, cue[2], 'triangle', 0.135);
    state.soundIndex++;
  }
  if (scene === 0) ransomScene(time);
  else if (scene === 1) slackScene(reduceMotion.matches ? slackReadyAt : time);
  else if (scene === 2) newsScene(time);
  else flashbackScene(time);
  if (scene !== 2) {
    const tag = scene === 3 ? 'SIX MONTHS EARLIER' : 'FRI  4:59 PM';
    const edge = scene === 3 ? gold : pink;
    panel(13, 12, tag.length * 8 + 24, 22, '#100c2af2', edge, 1);
    rect(20, 20, 5, 5, edge);
    label(tag, 31, 23, 8, white, 'left');
  }
}

function continueKey(x, y, framed = true) {
  if (framed) panel(x - 47, y - 16, 95, 32, '#110d2bf7', '#f5bb72', 2);
  label(matchMedia('(pointer:coarse)').matches ? 'TAP' : 'ENTER', x - 9, y, 9, gold);
  arrow(x + 24, y - 1, gold);
}

function ransomScene(time) {
  monitor(time);
  if (time < messageAt) return;
  g.save();
  g.translate(0, Math.round(Math.max(0, 1 - (time - messageAt) / 0.16) * 70));
  panel(14, 289, 612, 58, '#110d2bf7', '#9586dc', 2);
  const boss = opponents[0][0];
  panel(25, 297, 44, 42, '#4b3567', '#7565b1', 1);
  person(47, 337, 1.2, -1, 0, false, '', boss);
  label(boss.name, 81, 306, 9, cyan, 'left');
  copy(ransom.message, 81, 327, 19, white, 'left');
  rect(532, 300, 1, 36, '#665782');
  continueKey(578, 318, false);
  g.restore();
}

function slackScene(time) {
  const count = notifications.filter(([at]) => time >= at).length;
  const last = notifications[count - 1];
  const unread = last?.[1] || 0;
  for (let i = 0; i < count; i++) {
    const [at, , name, channel, text, portrait] = notifications[i];
    const boss = portrait === -1;
    const x = 280 + Math.round(368 * Math.pow(clamp(1 - (time - at) / messageSlideDuration, 0, 1), 3));
    const y = 47 + i * 38;
    const color = boss ? gold : ['#c7afff', '#57efc2', cyan, pink][i % 4];
    panel(x, y, 343, 34, boss ? '#43203e' : '#1b1431f7', boss ? gold : '#7660ad', boss ? 2 : 1);
    rect(x + 1, y + 1, 3, 32, color);
    rect(x + 9, y + 4, 26, 26, '#473962');
    person(x + 22, y + 29, 0.8, portrait, 0, false, '', boss ? opponents[1].at(-1) : null);
    label(name, x + 43, y + 9, 9, color, 'left');
    copy(channel, x + 88, y + 8, 14, '#cabde7', 'left');
    copy(text, x + 43, y + 23, 18, white, 'left');
  }
  // Four pixel strokes form the notification icon.
  g.save();
  g.translate(302, 27);
  for (const c of ['#35c5ef', '#26d093', '#ffc250', '#ff4286']) {
    rect(-11, -6, 10, 5, c);
    rect(-6, -11, 5, 4, c);
    g.rotate(Math.PI / 2);
  }
  g.restore();
  label('Slack', 323, 27, 13, white, 'left');
  if (unread) {
    panel(405, 16, 44, 21, '#ce244e', '#ff688b', 1);
    label(unread > 99 ? '99+' : String(unread), 427, 27, 9);
  }
  if (last && time - last[0] < 0.18) {
    for (const side of [-1, 1])
      for (let j = 0; j < 2; j++) {
        rect(215 + side * (28 + 7 * j), 222 + j * 2, 3, 12 - j * 4, cyan);
      }
  }
  if (time >= slackReadyAt) continueKey(62, 329);
}

function newsScene(time) {
  // The remote control crosses the bottom-right of the TV, just below the headline.
  g.save();
  g.beginPath();
  g.moveTo(18, 24);
  g.lineTo(426, 24);
  g.lineTo(426, 197);
  g.lineTo(392, 197);
  g.lineTo(381, 202);
  g.lineTo(381, 213);
  g.lineTo(18, 213);
  g.clip();
  rect(26, 31, 52, 18, '#dc0d2a');
  label('LIVE', 52, 40, 10);
  rect(78, 31, 65, 18, '#0d1c4b');
  copy('4:59 PM', 110, 39, 15);
  rect(360, 31, 58, 22, '#0e1c50');
  label('WNN', 378, 42, 10);
  rect(396, 31, 22, 22, '#c71d36');
  label('24', 407, 42, 9);
  if (time >= 0.25) {
    const x = -Math.round(410 * Math.pow(clamp(1 - (time - 0.25) / 0.34, 0, 1), 3));
    rect(x + 18, 143, 166, 19, '#d4152f');
    label('BREAKING NEWS', x + 29, 153, 10, white, 'left');
    rect(x + 18, 162, 408, 31, white);
    label(headline, x + 222, 178, 13, '#131538');
    rect(x + 18, 193, 408, 20, '#09123f');
    g.save();
    g.beginPath();
    g.rect(77, 193, 304, 20);
    g.clip();
    g.font = '16px Terminal';
    const width = g.measureText(ticker).width;
    const offset = reduceMotion.matches ? 0 : (Math.max(0, time - 1.1) * 49) % width;
    for (let i = 0; i < 2; i++) copy(ticker, 82 - offset + width * i, 202, 16, white, 'left');
    g.restore();
    rect(18, 193, 59, 20, gold);
    label('NOW', 47, 203, 9, ink);
  }
  g.restore();
  if (time < 1.86) return;
  const y = 288 + Math.round(78 * Math.pow(clamp(1 - (time - 1.86) / 0.2, 0, 1), 3));
  panel(15, y, 352, 58, '#111631f7', '#698ec4');
  const wiggle = reduceMotion.matches ? 0 : Math.round(Math.sin(time * 53) * 1.5);
  person(43 + wiggle, y + 50, 1.35, -1, 0, false, '', opponents[2].at(-1));
  copy('INCOMING CALL', 72, y + 15, 16, cyan, 'left');
  label('THE PRESIDENT', 72, y + 37, 11, white, 'left');
  panel(254, y + 14, 100, 30, '#8f183c', pink);
  label('DECLINE', 304, y + 30, 9, white);
  continueKey(575, 329);
}

function boardingPass(i, time) {
  const start = 0.06 + 0.3 * i;
  if (time < start) return;
  const t = clamp((time - start) / 0.49, 0, 1),
    remaining = (1 - t) ** 2;
  const x = 335 + i * 17 - (145 - i * 55) * remaining;
  const y = 144 + i * 10 + 231 * remaining - 14 * Math.sin(t * Math.PI);
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.rotate((i - 1) * 0.13 + remaining * (i % 2 ? -0.6 : 0.6));
  rect(-37, -15, 76, 35, '#1d102c80');
  rect(-38, -17, 76, 34, white);
  rect(-38, -17, 76, 9, ['#226f9a', '#eb6748', '#244fb0'][i]);
  rect(-36, -16, 2, 7, white);
  label('ONE WAY', -30, -12, 5, white, 'left');
  label('FIJI', -30, 0, 8, '#17365a', 'left');
  copy('12' + ['A', 'B', 'C'][i], 10, 0, 11, '#17365a');
  for (let k = 0; k < 5; k++) rect(22, -16 + 7 * k, 1, 4, '#825773');
  for (let k = 0; k < 11; k += 2) rect(25 + k, -5, 1 + (k % 3) / 2, 18, ink);
  rect(-30, 8, 46, 3, '#78cccb');
  rect(-30, 12, 22, 1, '#448892');
  g.restore();
}

function glassDoor(time) {
  const t = clamp((time - 1.23) / 0.5, 0, 1);
  const angle = (1 - t * t) * Math.PI * 0.48;
  // Project the hinged glass pane so the leading edge grows as it swings towards the viewer.
  function point(u, v) {
    const perspective = 425 / (425 - u * Math.sin(angle));
    return [275 + u * Math.cos(angle) * perspective, 154 + v * perspective];
  }
  function pane(vertices, color) {
    g.fillStyle = color;
    g.beginPath();
    for (const [u, v] of vertices) g.lineTo(...point(u, v));
    g.closePath();
    g.fill();
  }
  const width = 154;
  const frame = [
    [0, -40],
    [width, -40],
    [width, 40],
    [0, 40],
  ];
  pane(frame, '#9feafa18');
  for (const x of [41, 54, 142]) {
    const w = x === 54 ? 4 : 9;
    pane(
      [
        [x, -38],
        [x + w, -38],
        [x + w - 37, 38],
        [x - 37, 38],
      ],
      '#eafaff39',
    );
  }
  g.lineJoin = 'bevel';
  for (const [color, size] of [
    ['#390e27', 6],
    ['#e43a33', 4],
    ['#ff9064', 1],
  ]) {
    g.beginPath();
    for (const p of frame) g.lineTo(...point(...p));
    g.closePath();
    g.lineWidth = size;
    g.strokeStyle = color;
    g.stroke();
  }
  const [x, y] = point(width, 0);
  rect(x - 3, y - 7, 7, 14, '#371831');
  rect(x - 2, y - 5, 5, 10, '#c29889');
  rect(x - 2, y - 5, 5, 3, white);
  if (time > 1.73) rect(x - 2, y - 1, 10, 4, gold);
}

function classicCase(time) {
  g.save();
  rect(270, 72, 177, 142, '#48102961');
  rect(265, 69, 174, 139, '#4e1023');
  rect(262, 65, 176, 139, '#791326');
  rect(264, 66, 172, 135, '#db242b');
  rect(265, 67, 170, 3, '#ff9a5b');
  rect(266, 70, 3, 127, '#ff5843');
  rect(271, 73, 158, 35, '#af1724');
  label('BREAK GLASS IN CASE OF', 350, 83, 6.5, white);
  label('CYBER EMERGENCY', 350, 99, 9.5, white);
  rect(271, 110, 162, 88, '#5a1327');
  rect(275, 114, 154, 80, '#36172d');
  rect(277, 119, 149, 73, '#652137');
  for (const x of [267, 431])
    for (const y of [72, 195]) {
      rect(x - 1, y - 1, 5, 5, '#642239');
      rect(x, y, 3, 3, '#ffbd8c');
    }
  for (let i = 0; i < 3; i++) boardingPass(i, time);
  glassDoor(time);
  for (const y of [124, 171]) {
    rect(268, y, 9, 14, '#381330');
    rect(269, y, 7, 12, '#ab7778');
    rect(271, y, 2, 12, white);
  }
  if (!reduceMotion.matches) {
    const shine = clamp((time - 1.73) / 0.68, 0, 1);
    if (shine > 0 && shine < 1) {
      g.save();
      g.beginPath();
      g.rect(278, 117, 148, 73);
      g.clip();
      for (let y = 0; y < 74; y += 2) rect(269 + shine * 221 - y * 0.66, 117 + y, 12, 2, '#ecfaff58');
      g.restore();
    }
    const size = Math.round(11 * clamp(1 - Math.abs(time - 2.24) * 4, 0, 1));
    if (size) {
      rect(429 - size, 115, 2 * size, 2, white);
      rect(428, 116 - size, 2, size * 2, white);
      rect(426, 113, 6, 6, white);
    }
  }
  g.restore();
}
function flashbackScene(time) {
  if (!studio) classicCase(time);
  if (time >= 1.85) {
    panel(368, 220, 255, 46, '#211437fa', '#fdba81');
    label(memory[0][0], 380, 232, 8, gold, 'left');
    copy(memory[0][1], 380, 250, 14.5, white, 'left');
  }
  if (time >= 3.08) {
    panel(16, 245, 240, 51, '#12102cfa', '#ad9ee7');
    label(memory[1][0], 29, 258, 9, cyan, 'left');
    copy(memory[1][1], 29, 279, 19, white, 'left');
    continueKey(575, 329);
  }
}
