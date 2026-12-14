'use strict';
const testMode = params.get('test');
const testStorage = new Map();
let screen = 'home',
  buttons = [],
  selected = 0,
  soundOn = read('sound', true),
  audio;
function read(key, fallback) {
  if (testMode) return testStorage.get(key) ?? fallback;
  try {
    return JSON.parse(localStorage.getItem('rush.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, val) {
  if (testMode) {
    testStorage.set(key, val);
    return true;
  }
  try {
    localStorage.setItem('rush.' + key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}
function beep(hz = 650, len = 0.07, end = hz, type = 'square', volume = 0.032) {
  if (testMode || !soundOn || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const o = audio.createOscillator(),
    a = audio.createGain(),
    t = audio.currentTime;
  o.type = type;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(end, t + len);
  a.gain.setValueAtTime(volume, t);
  a.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(a);
  a.connect(audio.destination);
  o.start(t);
  o.stop(t + len);
}
function soundIcon() {
  $('sound').innerHTML = icon(soundOn ? 'sound' : 'muted');
  $('sound').setAttribute('aria-label', soundOn ? 'Mute sound' : 'Enable sound');
}
$('sound').onclick = () => {
  soundOn = !soundOn;
  save('sound', soundOn);
  soundIcon();
  beep();
};
soundIcon();
$('fullscreen').innerHTML = icon('full');
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $('fullscreen').hidden = true;
  }
};
if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
document.onfullscreenchange = () => {
  $('fullscreen').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'full');
  $('fullscreen').setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
};
$('pause').innerHTML = icon('pause');
$('pause').onclick = () => pauseGame();
for (let i = 0; i < 24; i++) {
  const star = document.createElement('i');
  star.style.cssText =
    'left:' +
    Math.random() * 49 +
    '%;top:' +
    Math.random() * 54 +
    '%;animation-delay:-' +
    Math.random() * 3 +
    's';
  $('stars').append(star);
}
function select(i, noise = true) {
  if (!buttons.length) return;
  buttons[selected]?.classList.remove('selected');
  selected = (i + buttons.length) % buttons.length;
  buttons[selected].classList.add('selected');
  if (noise) beep(470, 0.065, 580);
}
function view(name) {
  screen = name;
  buttons = [];
  selected = 0;
  held.clear();
  const title = name === 'home',
    active = name === 'play',
    paused = name === 'pause';
  $('home').hidden = !title;
  $('arcade').classList.toggle('playing', active || paused);
  $('stage').hidden = !(active || paused);
  $('overlay').hidden = title || active;
  $('overlay').dataset.view = name;
  $('overlay').replaceChildren();
  $('tools').hidden = !title;
  $('hints').hidden = !title;
  $('touch').hidden = true;
  $('pause').hidden = !active;
}
function button(parent, text, action, symbol, cls = 'btn') {
  const el = document.createElement('button');
  el.className = cls;
  el.innerHTML = (symbol ? icon(symbol) : '') + text;
  const i = buttons.length;
  el.onpointermove = () => {
    if (i !== selected) select(i);
  };
  el.onfocus = () => select(i, false);
  el.onclick = () => {
    beep(700, 0.12, 1160);
    action();
  };
  parent.append(el);
  buttons.push(el);
}
function dialog(name, title, body = '') {
  view(name);
  $('overlay').innerHTML =
    '<div class="panel"><h2>' + title + '</h2>' + body + '<nav id="options"></nav></div>';
}
function backButton() {
  button($('options'), 'BACK', home, 'back');
  select(0, false);
}
function gameLink(options) {
  const url = new URL(location.pathname, location.href);
  url.search = new URLSearchParams(options);
  if (params.has('classic')) url.searchParams.set('classic', '1');
  return url.href;
}
function home() {
  if (!testMode && location.protocol !== 'file:' && new URLSearchParams(location.search).has('stage')) {
    history.replaceState(
      null,
      '',
      gameLink(mode === 'seed' ? { seed: chosenSeed } : mode === 'daily' ? { daily: 1 } : {}),
    );
  }
  practice = null;
  view('home');
  invalidateTitle();
  $('menu').replaceChildren();
  button($('menu'), 'START RUN', scenarios, 'play');
  button($('menu'), 'HOW TO PLAY', help, 'book');
  button($('menu'), 'BEST TIMES', times, 'trophy');
  $('hints').innerHTML =
    '<span class="key">↑</span><span class="key">↓</span><span>Navigate</span><span class="key">Enter</span><span>Select</span>';
  select(0, false);
}

const modes = ['random', 'daily', 'seed'];
const utcDay = () => Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''));
let mode = params.has('daily') ? 'daily' : params.has('seed') ? 'seed' : 'random';
let chosenSeed = params.has('seed') ? Number(params.get('seed')) >>> 0 : 457;
function modeBar() {
  return (
    '<div class="modes">' +
    modes
      .map(
        (m) =>
          '<button data-mode="' +
          m +
          '" aria-pressed="' +
          (mode === m) +
          '">' +
          m.toUpperCase() +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<div id="modeInfo">' +
    (mode === 'seed'
      ? '<label>Route <input id="seed" type="number" min="0" max="4294967295" value="' +
        chosenSeed +
        '"></label>'
      : mode === 'daily'
        ? 'Same route worldwide / ' + utcDay() + ' UTC'
        : 'Fresh route every run') +
    '</div>'
  );
}
function chooseMode(nextMode) {
  mode = nextMode;
  const prior = selected;
  if (screen === 'times') times();
  else scenarios();
  select(prior, false);
}
function wireModes() {
  for (const el of document.querySelectorAll('[data-mode]')) el.onclick = () => chooseMode(el.dataset.mode);
  if ($('seed')) {
    $('seed').oninput = (e) => {
      chosenSeed = clamp(Math.floor(Number(e.target.value) || 0), 0, 4294967295);
      if (screen === 'times') $('records').innerHTML = records();
    };
    $('seed').onchange = (e) => {
      e.target.value = chosenSeed;
    };
  }
}
function scenarios() {
  dialog('scenarios', 'CHOOSE YOUR CRISIS', modeBar() + '<div class="choices" id="choices"></div>');
  roles.forEach((r, i) =>
    button(
      $('choices'),
      r.role +
        '<strong>' +
        r.level +
        '</strong><small>' +
        r.incident +
        ' / ' +
        (i + 1) +
        (i ? ' bosses' : ' boss') +
        '</small>',
      () => start(i),
      null,
      'choice',
    ),
  );
  backButton();
  select(difficulty, false);
  wireModes();
}
function row(a, b) {
  return '<div class="row"><b>' + a + '</b><span>' + b + '</span></div>';
}
function help() {
  dialog(
    'help',
    'HOW TO PLAY',
    '<p>Follow the map to your flight. Gold marks you. Green marks the current objective.</p>' +
      row('OFFICE & GATE', 'Move with arrows / WASD. Space to dash.') +
      row('BOSS RUSH', 'Space jab / ↓ block / ↑ dodge. Follow cues.') +
      row('DRIVING', '← → steer. ↑ boost. ↓ brake for patrols.') +
      row('PACK & UNPACK', 'Click items or use arrows and Space.') +
      row('AIRPORT', 'Watch crossings. Green kiosk → TSA → gate.') +
      row('CLOCK', 'First move starts it. Mistakes add time.') +
      row('SHORTCUTS', 'J jumps. Esc pauses. R retries. M mutes.'),
  );
  backButton();
}
function scoreKey(i, category, seed, version = studio ? '3d-v1' : 'maps-v1') {
  return version + '.' + i + '.' + category + (category === 'random' ? '' : '.' + seed);
}
function best(i, category = mode, seed = mode === 'daily' ? utcDay() : chosenSeed) {
  return read(scoreKey(i, category, seed), null);
}
function records() {
  return roles
    .map((r, i) => {
      const b = best(i),
        classic = read(
          scoreKey(i, mode, mode === 'daily' ? utcDay() : chosenSeed, i === 0 ? 'v2' : 'v3'),
          null,
        ),
        shortCourse = i > 0 && read(scoreKey(i, mode, mode === 'daily' ? utcDay() : chosenSeed, 'v2'), null),
        legacy = read('record' + i, null);
      return (
        '<div class="record">' +
        row(r.role, b ? '<em>' + format(b.time) + '</em>' : '--:--.--') +
        (b
          ? '<div class="legs">' +
            b.legs.map((leg, j) => '<span>' + stages[j] + ' ' + format(leg) + '</span>').join('') +
            '</div>'
          : '') +
        (classic ? '<small>Classic course ' + format(classic.time) + '</small>' : '') +
        (shortCourse ? '<small>Back-to-back bosses ' + format(shortCourse.time) + '</small>' : '') +
        (legacy && mode === 'random' ? '<small>Original course ' + format(legacy.time) + '</small>' : '') +
        '</div>'
      );
    })
    .join('');
}
function times() {
  dialog(
    'times',
    'BEST TIMES',
    modeBar() + '<div id="records">' + records() + '</div><p>Local records / fastest legs across runs</p>',
  );
  backButton();
  wireModes();
}
function pauseGame() {
  if (screen !== 'play') return;
  pauseAt = performance.now();
  dialog(
    'pause',
    'PAUSED',
    '<p>' +
      roles[difficulty].role +
      ' / ' +
      (phase < 0 ? 'Prologue' : stageName()) +
      '</p><p>Seed ' +
      runSeed +
      (practice ? ' / R to retry this jump' : ' / R to retry this route') +
      '</p>',
  );
  button($('options'), 'RESUME', resume, 'play');
  button($('options'), practice ? 'RETRY JUMP' : 'RESTART RUN', () => start(difficulty, true, true));
  button($('options'), 'STAGE SELECT', openPicker);
  button($('options'), 'MAIN MENU', home);
  select(0, false);
}
function resume() {
  if (started !== null) started += performance.now() - pauseAt;
  view('play');
  lastFrame = performance.now();
  touchControls();
}
let result;
function finish() {
  const time = splits.at(-1) ?? 0,
    record = !previous || time < previous.time;
  const legs = splits.map((split, i) => split - (splits[i - 1] || 0));
  const fastest = legs.map((t, i) => Math.min(t, previous?.legs[i] ?? Infinity));
  const saved =
    !practice &&
    save(scoreKey(difficulty, runMode, runSeed), {
      ...(record ? { time, splits, seed: runSeed } : previous),
      legs: fastest,
    });
  result = { time, record, legs, saved };
  view('ending');
  $('overlay').innerHTML = '<button id="skip">ENTER / TAP &nbsp; SKIP &gt;</button>';
  $('skip').onclick = resultsScreen;
  $('overlay').prepend(horizon);
  $('status').textContent = horizonDescriptions[difficulty];
  drawHorizon(reduceMotion.matches ? 2.15 : 0);
}
function resultsScreen() {
  if (practice) {
    dialog(
      'finish',
      'PRACTICE COMPLETE',
      '<p>' + roles[difficulty].role + ' / ' + practice.title + '</p><p>No score saved</p>',
    );
    if (studio) $('overlay').prepend(horizon);
    button($('options'), 'RETRY JUMP', () => start(difficulty, true, true), 'play');
    button($('options'), 'STAGE SELECT', openPicker);
    button($('options'), 'MAIN MENU', home);
    select(0, false);
    return;
  }
  const { time, record, legs, saved } = result;
  dialog(
    'finish',
    'FLIGHT BOARDED!',
    '<p>' +
      roles[difficulty].ending +
      '</p><p class="total">' +
      format(time) +
      '</p>' +
      '<p>' +
      (!saved ? 'Saving unavailable' : record ? 'NEW PERSONAL BEST!' : 'Best ' + format(previous.time)) +
      ' &nbsp; / &nbsp; +' +
      penalties +
      's penalties</p>' +
      [0, 2, 4, 6]
        .map(
          (i) =>
            '<div class="row">' +
            [i, i + 1]
              .map(
                (j) =>
                  '<span>' +
                  stages[j] +
                  '<em>' +
                  (!previous || legs[j] < previous.legs[j] ? '★ ' : '') +
                  format(legs[j]) +
                  '</em></span>',
              )
              .join('') +
            '</div>',
        )
        .join('') +
      '<p class="route"><a>' +
      (runMode === 'daily' ? 'Daily' : 'Seed') +
      ' ' +
      runSeed +
      '</a> &nbsp; ★ Best leg</p>',
  );
  if (studio) $('overlay').prepend(horizon);
  document.querySelector('.route a').href = gameLink({ seed: runSeed });
  button($('options'), 'RUN AGAIN', () => start(difficulty, true), 'play');
  button($('options'), 'CHANGE CRISIS', scenarios);
  button($('options'), 'MAIN MENU', home);
  select(0, false);
  [523, 659, 784, 1046, 784, 1046].forEach((freq, i) =>
    setTimeout(() => {
      if (screen === 'finish') beep(freq, 0.31, freq, 'triangle', 0.14);
    }, i * 103),
  );
}
const keymap = {
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  ' ': 'action',
  enter: 'action',
  escape: 'pause',
  p: 'pause',
};
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.id === 'seed') {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      e.target.blur();
    }
    return;
  }
  if (e.key.toLowerCase() === 'j' && !e.repeat) {
    openPicker();
    return;
  }
  if (screen === 'practice' && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
    buttons.at(-1).click();
    return;
  }
  if (e.key.toLowerCase() === 'r' && !e.repeat && ['play', 'pause', 'ending', 'finish'].includes(screen)) {
    start(difficulty, true, true);
    return;
  }
  if (e.key.toLowerCase() === 'm' && !e.repeat) {
    $('sound').click();
    return;
  }
  const key = keymap[e.key.toLowerCase()];
  if (!key) return;
  if (screen === 'ending' && !e.repeat) {
    e.preventDefault();
    resultsScreen();
    return;
  }
  if (['scenarios', 'times'].includes(screen) && ['left', 'right'].includes(key)) {
    e.preventDefault();
    if (!e.repeat) chooseMode(modes[(modes.indexOf(mode) + (key === 'right' ? 1 : 2)) % 3]);
    return;
  }
  if (e.key === 'Enter' && e.target.tagName === 'A') return;

  if (key === 'action' && e.target.matches?.('button:focus-visible') && !e.repeat && screen !== 'play')
    return;
  e.preventDefault();
  if (e.repeat) return;
  if (screen === 'play') {
    if (key === 'pause') pauseGame();
    else input(key);
  } else if (key === 'pause') {
    if (screen === 'pause') resume();
    else home();
  } else if (key === 'action') buttons[selected]?.click();
  else {
    const step = screen === 'practice' && ['up', 'down'].includes(key) ? 2 : 1;
    select(selected + (['up', 'left'].includes(key) ? -step : step));
    document.activeElement.blur();
  }
});
window.addEventListener('keyup', (e) => held.delete(keymap[e.key.toLowerCase()]));
if (!testMode) {
  window.addEventListener('blur', pauseGame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame();
  });
}
$('game').onpointermove = (e) => {
  if (screen === 'play' && isGrid() && state.blackout && e.pointerType === 'mouse') gridPointer(e, false);
};
$('game').onpointerdown = (e) => {
  if (screen !== 'play') return;
  if (phase < 0) {
    advanceStory();
    return;
  }
  if (isGrid()) gridPointer(e, true);
};
function gridPointer(e, click) {
  const b = $('game').getBoundingClientRect(),
    x = ((e.clientX - b.left) * 640) / b.width,
    y = ((e.clientY - b.top) * 360) / b.height;
  if (isGrid()) {
    state.items.forEach((_, i) => {
      const [l, t] = cell(i);
      if (x >= l && x < l + 87 && y >= t && y < t + 69) {
        const inspect = state.blackout && state.cursor !== i;
        state.cursor = i;
        if (click && !inspect) pick();
      }
    });
  }
}
function touchControls() {
  const target = $('touch');
  target.replaceChildren();
  target.hidden =
    phase < 0 || isGrid() || (!matchMedia('(pointer:coarse)').matches && !navigator.maxTouchPoints);
  if (target.hidden) return;
  const dpad = document.createElement('div'),
    actions = document.createElement('div');
  dpad.className = 'dpad';
  actions.className = 'actions';
  target.append(dpad, actions);
  function pad(parent, key, text, col = 0) {
    const el = document.createElement('button');
    el.className = 'pad';
    el.textContent = text;
    if (col) el.style.gridColumn = col;
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      input(key);
    };
    el.onlostpointercapture = () => held.delete(key);
    parent.append(el);
  }
  if (isFight()) {
    pad(dpad, 'up', 'DODGE');
    pad(actions, 'down', 'BLOCK');
    pad(actions, 'action', 'JAB');
  } else if (isRoad()) {
    pad(dpad, 'left', '◀');
    pad(dpad, 'right', '▶');
    pad(actions, 'down', 'BRAKE');
    pad(actions, 'up', 'BOOST');
  } else {
    pad(dpad, 'up', '▲', 2);
    pad(dpad, 'left', '◀', 1);
    pad(dpad, 'down', '▼');
    pad(dpad, 'right', '▶');
    pad(actions, 'action', 'DASH');
  }
}
reduceMotion.addEventListener('change', invalidateTitle);
$('jump').onclick = openPicker;
if (!testMode && params.has('stage')) practiceLink();
else home();
if (testMode) {
  const script = document.createElement('script');
  script.src = new URL('test.js', document.currentScript.src).href;
  document.body.append(script);
} else requestAnimationFrame(loop);
