'use strict';
const practiceRoles = ['it', 'cto', 'natsec'];
let practice = null;

function practiceStages(role) {
  const entries = [
    { key: 'intro', title: 'Incident', phase: -2 },
    { key: 'flashback', title: 'Flashback', phase: -1 },
    { key: 'office', title: stages[0], phase: 0 },
  ];
  opponents[role].forEach((boss, round) => {
    if (round) {
      const wing = officeWing(role, round);
      entries.push({ key: 'wing' + round, title: wing.name, phase: 1, round, chase: true });
    }
    entries.push({ key: 'boss' + (round + 1), title: boss.name, phase: 1, round });
  });
  return entries.concat([
    { key: 'drive', title: stages[2], phase: 2 },
    { key: 'pack', title: stages[3], phase: 3 },
    { key: 'airport-drive', title: stages[4], phase: 4 },
    { key: 'checkin', title: stages[5], phase: 5 },
    { key: 'tsa', title: 'Walk to TSA', phase: 6 },
    { key: 'tray', title: 'TSA tray', phase: 6 },
    { key: 'gate', title: stages[7], phase: 7 },
    { key: 'ending', title: 'Island ending', phase: 8 },
  ]);
}

function enterPractice() {
  // The generators share one seeded stream. Run their setup in order to reproduce the full course.
  for (const entry of practiceStages(difficulty)) {
    const target = entry.key === practice.key;
    if (entry.phase < 0 && !target) continue;
    if (entry.key === 'tsa') {
      const kiosk = airport.kiosks.find((k) => k.working);
      Object.assign(airport, { x: kiosk.x, y: kiosk.y, printedAt: 0 });
    }
    if (entry.key === 'tray') {
      airport.x = airport.tsa.x;
      airport.y = airport.tsa.y;
      setupGrid();
      touchControls();
      $('status').textContent = 'TSA tray';
    } else enter(entry.phase, entry);
    if (target) {
      if (state === airport) state.immune = 0;
      return;
    }
    if (entry.phase === 3) packed = gear.filter((item) => state.required.includes(item));
  }
}

function launchPractice(role, entry, seed) {
  if (!testMode && location.protocol !== 'file:') {
    const query = new URLSearchParams({ stage: entry.key, role: practiceRoles[role], seed });
    history.replaceState(null, '', '?' + query);
  }
  start(role, true, false, { ...entry, seed });
}

function stagePicker(role, seed, back = home) {
  dialog(
    'practice',
    'STAGE SELECT',
    '<div class="modes" id="roles"></div>' +
      '<div id="modeInfo"><label>Seed <input id="seed" type="number" min="0" max="4294967295" value="' +
      seed +
      '"></label><button id="reroll">New seed</button></div>' +
      '<div class="choices" id="jumps"></div><p>Practice only &nbsp; / &nbsp; R retries your jump &nbsp; / &nbsp; No scores saved</p>',
  );
  const readSeed = () => clamp(Math.floor(Number($('seed').value) || 0), 0, 4294967295);
  $('seed').onchange = () => {
    $('seed').value = readSeed();
  };
  $('reroll').onclick = () => {
    $('seed').value = Math.floor(Math.random() * 4294967296);
  };
  ['IT MANAGER', 'SAAS CTO', 'NATSEC'].forEach((name, i) => {
    const el = document.createElement('button');
    el.textContent = name;
    el.setAttribute('aria-pressed', i === role);
    el.onclick = () => stagePicker(i, readSeed(), back);
    $('roles').append(el);
  });
  const entries = practiceStages(role);
  for (const entry of entries) {
    button($('jumps'), entry.title.toUpperCase(), () => launchPractice(role, entry, readSeed()));
  }
  button($('options'), 'BACK', back, 'back');
  const index = entries.findIndex((entry) => {
    if (back !== resume) return entry.key === practice?.key;
    if (entry.phase !== phase) return false;
    if (phase === 1) return entry.round === state.round && !!entry.chase === !!state.wing;
    if (phase === 6) return (entry.key === 'tray') === isGrid();
    return true;
  });
  select(Math.max(0, index), false);
}

function openPicker() {
  if (screen === 'practice') return;
  if (screen === 'play') pauseGame();
  const paused = screen === 'pause';
  const current = paused || screen === 'finish' || screen === 'ending';
  const seed = current ? runSeed : mode === 'daily' ? utcDay() : chosenSeed;
  stagePicker(difficulty, seed, paused ? resume : home);
}

function practiceLink() {
  const role = Math.max(0, practiceRoles.indexOf(params.get('role')));
  const entry = practiceStages(role).find((e) => e.key === params.get('stage'));
  const seed = mode === 'daily' ? utcDay() : chosenSeed;
  if (entry) launchPractice(role, entry, seed);
  else stagePicker(role, seed);
}
