'use strict';
// Browser-only smoke tests. Input goes through the same handlers as a live run.
async function runChecks() {
  const results = (window.testResults = { status: 'running', runs: [], checks: 0 });
  function check(ok, message) {
    if (!ok) throw Error(message + ' (stage ' + phase + ', role ' + difficulty + ')');
    results.checks++;
  }
  const watch = testMode === 'watch';
  const key = (name, down) =>
    document.body.dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { key: name, bubbles: true, cancelable: true }),
    );
  const tap = (name) => {
    key(name, true);
    key(name, false);
  };
  const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  function steer(...wanted) {
    for (const name of directions) {
      const down = wanted.includes(name);
      if (down !== held.has(keymap[name.toLowerCase()])) key(name, down);
    }
  }
  let now = 100;
  performance.now = () => now;
  const tick = (render = true) => {
    now += 1000 / 60;
    frame(now, render);
  };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function playScene() {
    await state.image.decode();
    const scene = phase === -1 ? 3 : difficulty;
    const frames = [100, Math.ceil(slackReadyAt * 60) + 12, 150, 198][scene];
    const description = [
      'YOUR FILES ARE ENCRYPTED',
      'Slack notifications',
      'Live cable news',
      'Three one-way tickets',
    ][scene];
    check($('status').textContent.includes(description), 'Scene announcement');
    for (let f = 0; f < frames; f++) {
      tick(watch || f % 8 === 0 || f === frames - 1);
      if (watch) await wait(16);
    }
    check(state.soundIndex === cues[scene].length && clock() === 0, 'Scene plays before the run clock');
    if (watch) await wait(1700);
  }
  function targetY(y) {
    return Math.abs(state.y - y) > 3 ? (state.y > y ? 'ArrowUp' : 'ArrowDown') : null;
  }
  function pilot() {
    const s = state;
    if (s.wing) {
      const gap = s.openings.find((p) => p.x + 54 > s.x);
      const y = targetY(gap?.y ?? s.goal);
      steer(y, !y || (gap && gap.x - s.x > 60) ? 'ArrowRight' : null);
      if (!y && s.cooldown <= 0 && s.x < s.end - 140) tap(' ');
    } else if (phase === 0 || (phase >= 5 && !isGrid())) {
      const goal =
        phase === 5 ? s.kiosks.find((k) => k.working) : phase === 6 ? s.tsa : { x: s.end, y: s.goal };
      const close = s.x > goal.x - 55;
      const y = targetY(close ? goal.y : 185);
      steer(y, close && y ? null : 'ArrowRight');
      if (!y && !close && s.cooldown <= 0 && s.x < goal.x - 150) tap(' ');
    } else if (isFight()) {
      const move = pattern(s);
      if (s.wind < 0.26 && move === 'dodge') {
        steer();
        if (s.dodge <= 0) tap('ArrowUp');
      } else if (s.wind < 0.27 && move !== 'fake') steer('ArrowDown');
      else {
        steer();
        if (
          s.cooldown <= 0 &&
          (s.counter > 0 || (!s.boss.armor && !s.boss.shield) || (move === 'fake' && s.wind < 0.6))
        )
          tap(' ');
      }
    } else if (isRoad()) {
      const row = s.cars.filter((c) => c.d - s.d > 0 && c.d - s.d < 150);
      if (row.some((c) => c.lane === s.lane)) {
        const safe = [0, 1, 2, 3]
          .filter((i) => !row.some((c) => c.lane === i))
          .sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane));
        tap(safe[0] > s.lane ? 'ArrowRight' : 'ArrowLeft');
      }
      steer(s.lights.some((l) => l.cop && !l.passed && l.d - s.d < 12) ? 'ArrowDown' : 'ArrowUp');
    } else {
      const target = s.items.indexOf(s.required.find((item) => !s.done.includes(item)));
      if (s.cursor === target) tap(' ');
      else tap('ArrowRight');
    }
  }
  try {
    await document.fonts.ready;
    check(backdrops.size === 0, 'No scene art requested on the title screen');
    for (let run = 0; run < (testMode === 'soak' ? 60 : 3); run++) {
      const i = run % 3;
      const seed = Number(new URLSearchParams(location.search).get('seed') ?? 457 + run);
      results.seed = seed;
      tap('Enter');
      check(screen === 'scenarios', 'Start Run opens scenarios');
      const category = mode;
      tap('ArrowRight');
      check(
        mode !== category && document.querySelector('[aria-pressed=true]').dataset.mode === mode,
        'Mode picker changes',
      );
      tap('ArrowLeft');
      check(mode === category, 'Selected category restored');
      for (let step = 0; step < (i - difficulty + 4) % 4; step++) tap('ArrowDown');
      tap('Enter');
      check(phase === -2 && difficulty === i, 'Correct story');
      if (run < 3) {
        check(
          backdrops.has(prologueArt[i]) && prologueArt.slice(i + 1, 3).every((name) => !backdrops.has(name)),
          'Only selected roles load their opening artwork',
        );
      }
      if (!run) check(backdrops.size === 2 && backdrops.has('home'), 'Only the flashback loads ahead');
      check(runSeed === (category === 'daily' ? utcDay() : seed >>> 0), 'Expected route seed');
      await playScene();
      tap('Enter');
      check(phase === -1, 'Flashback');
      await playScene();
      $('game').dispatchEvent(new PointerEvent('pointerdown'));
      tick();
      check(phase === 0 && clock() === 0, 'First move starts clock');
      if (!run) await backdrops.get('office').decode();
      const initial = JSON.stringify(state.obstacles);
      tap('ArrowUp');
      tick();
      tap('r');
      tick();
      check(clock() === 0 && initial === JSON.stringify(state.obstacles), 'Instant retry preserves layout');
      tap('ArrowUp');
      tick();
      tap('Escape');
      check(screen === 'pause', 'Pause opens');
      const before = now;
      now += 5000;
      tap('Escape');
      check(screen === 'play' && clock() < 20 && now - before === 5000, 'Pause time excluded');
      tap('Escape');
      tap('ArrowDown');
      tap('Enter');
      tick();
      check(
        phase === 0 && clock() === 0 && held.size === 0 && penalties === 0 && splits.length === 0,
        'Restart resets the run',
      );
      tap(' ');
      tick();
      check(state.dash > 0 && state.cooldown > 0, 'Dash starts and has cooldown');
      const seen = new Set(),
        defeated = new Set(),
        moves = new Set();
      let lastHall = state;
      const officeRoute = ['chase 0'];
      let terminal,
        passX,
        trayX,
        firstGate,
        revised = false,
        blackout = false,
        firstRoad,
        stored = best(i);
      const pilotEvents = [];

      let countered = false;
      let testedGuard = false;
      const previousRecord = best(i)?.time ?? Infinity;
      for (let f = 0; f < 24000 && screen === 'play'; f++) {
        const first = !seen.has(phase);
        if (state.wing && state !== lastHall) {
          officeRoute.push('chase ' + state.round);
          check(splits.length === 1 && started !== null, 'Extra chases stay in the timed boss split');
          check(
            state.speed > lastHall.speed &&
              state.sight > lastHall.sight &&
              state.crowd.length / state.end > lastHall.crowd.length / lastHall.end,
            'Each chase increases speed, pursuit range and crowd density',
          );
          check(
            state.crowd.every((p) => Number.isFinite(p.y) && !blocked(p.x, p.y)),
            'Clear coworker spawns',
          );
          check(
            state.openings.every((p) => !blocked(p.x, p.y)),
            'Clear path through each bank of desks',
          );
          check(held.size === 0 && state.cooldown <= 0, 'Fresh movement controls after a fight');
          lastHall = state;
          tick();
        }
        if (isFight()) {
          if (!defeated.has(state.boss.name)) officeRoute.push(state.boss.name);
          defeated.add(state.boss.name);
          moves.add(pattern(state));
          if (!testedGuard && state.boss.shield) {
            tap(' ');
            check(state.hp === state.boss.hp && state.result === 'GUARDED', 'CISO blocks ordinary jabs');
            testedGuard = true;
          }
        }
        if (phase === 3) blackout ||= state.blackout;
        if (phase === 6 && isGrid()) revised ||= state.revised;
        if (first) {
          seen.add(phase);
          tick();
          if (phase === 5) {
            if (!run) await backdrops.get('island').decode();
            terminal = state;
            firstGate = state.gate;
            check(state.kiosks.filter((k) => k.working).length === 3 - i, 'Correct working kiosk count');
            check(
              state.crowd.some((p) => p.x < state.kiosks[0].x) &&
                state.crowd.some((p) => p.x > state.kiosks.at(-1).x && p.x < state.tsa.x) &&
                state.crowd.some((p) => p.x > state.tsa.x),
              'Three crowd sections',
            );
          }
          if (phase === 6) {
            passX = state.x;
            check(
              terminal === state && !isGrid() && state.printedAt !== null && state.tsa.x - passX > 650,
              'Kiosk prints a pass and keeps the player in the concourse',
            );
          }
          if (phase === 7)
            check(
              terminal === state && state.x > trayX && state.x - trayX < 90,
              'Exit at TSA on the original map',
            );
          if (isRoad()) {
            if (phase === 2) firstRoad = state.length;
            else check(state.length > firstRoad, 'Airport drive is longer');
            const types = state.cars.map((c) => c.type);
            check(
              i === 2 ? state.lights.every((l) => !l.cop) : state.lights.some((l) => l.cop),
              'Patrol rules',
            );
            check(
              i === 0
                ? types.every((t) => t === 'car')
                : i === 1
                  ? types.includes('works') && types.includes('merge')
                  : types.includes('crater') && types.includes('patrol') && types.includes('wreck'),
              'Scenario road hazards',
            );
            check(
              state.cars.every((c) => c.safe !== c.lane && c.safe !== c.from),
              'Every row has a clear lane',
            );
          }
          if (watch) await wait(450);
        }
        if (isGrid() && !pilotEvents.includes(phase)) {
          pilotEvents.push(phase);
          if (phase === 6) {
            trayX = airport.x;
            check(
              trayX > passX + 650 && Math.abs(trayX - airport.tsa.x) < 40,
              'Reached the TSA checkpoint on foot',
            );
            check(
              state.required.length === 3 + 2 * i &&
                state.required.every((x) => [...packed, 'Shoes', 'Watch'].includes(x)),
              'Security only requests carried items',
            );
          }
          const bad = state.items.findIndex((item) => !state.required.includes(item));
          const [x, y] = cell(bad),
            b = $('game').getBoundingClientRect();
          const old = penalties;
          $('game').dispatchEvent(
            new PointerEvent('pointerdown', {
              clientX: b.left + ((x + 30) * b.width) / 640,
              clientY: b.top + ((y + 20) * b.height) / 360,
            }),
          );
          check(penalties === old + 2, 'Wrong pointer selection adds two seconds');
          if (phase === 3 && i > 0) {
            const [x, y] = cell(state.items.indexOf('Laptop'));
            $('game').dispatchEvent(
              new PointerEvent('pointerdown', {
                clientX: b.left + ((x + 30) * b.width) / 640,
                clientY: b.top + ((y + 20) * b.height) / 360,
              }),
            );
            check(state.done.includes('Laptop'), 'Packed an item');
            for (let j = 0; j < 245; j++) {
              tick(watch);
              if (watch && j % 4 === 0) await wait(16);
            }
            blackout ||= state.blackout;
            check(state.unpacked === 1 && !state.done.includes('Laptop'), 'Kid unpacks equipment');
          }
          if (watch) await wait(350);
        }
        if (isFight() && state.counter > 0 && !countered) {
          const hp = state.hp;
          pilot();
          check(!isFight() || state.hp === hp - 4, 'Counter prompt accepts an immediate jab');
          countered = true;
        }
        if (!isGrid() || !watch || f % 6 === 0) pilot();
        tick(watch || f % 60 === 0);
        if (watch && f % 4 === 0) await wait(16);
      }
      check(screen === 'ending' && seen.size === 8, 'All stages lead to the island');
      check(defeated.size === i + 1 && opponents[i].every((b) => defeated.has(b.name)), 'Full boss lineup');
      check(
        officeRoute.join('/') ===
          opponents[i].flatMap((boss, round) => ['chase ' + round, boss.name]).join('/'),
        'Each boss follows its own office chase',
      );
      check(
        i === 0
          ? moves.has('block')
          : i === 1
            ? moves.has('double') && moves.has('fake')
            : moves.has('triple') && moves.has('dodge') && moves.has('fake'),
        'Scenario attacks',
      );
      check(
        terminal.changed === (i === 2) && (i !== 2 || terminal.gate !== firstGate),
        'Last minute gate change',
      );
      check(revised === (i === 2), 'TSA revision');
      check(blackout === (i === 2), 'Flashlight blackout');
      check(
        $('horizon') && $('status').textContent.includes(['quiet ocean', 'cargo ships', 'mushroom cloud'][i]),
        'Scenario ending',
      );
      for (let f = 0; f < 210; f++) {
        tick(watch || f === 60 || f === 120 || f === 209);
        if (run === 1 && f === 120 && location.protocol !== 'file:') {
          check(
            sea.getImageData(1100, 300, 1, 1).data[3] === 255,
            'Hammock is visible during the offshore effects',
          );
        }
        if (watch) await wait(16);
      }
      if (run >= 3 && run % 2) {
        for (let f = 0; f < 32; f++) tick(false);
      } else tap('Enter');
      tick();
      check(screen === 'finish' && result.time === splits[7], 'Epilogue ends without changing the run time');
      check(
        document.querySelector('.route a').href === new URL('?seed=' + runSeed, location.href).href,
        'Shared seed links open the game entry point',
      );
      check(
        best(i).legs.every(
          (t, j) => t === Math.min(stored?.legs[j] ?? Infinity, splits[j] - (splits[j - 1] || 0)),
        ),
        'Fastest legs saved independently',
      );

      check(
        splits.length === 8 && splits.every((t, j) => t > (splits[j - 1] || 0)),
        'Eight increasing splits',
      );
      check(countered, 'Block opens a counter window');
      check(
        best(i)?.time === Math.min(previousRecord, splits[7]),
        'Fastest time kept in isolated test store',
      );
      check(
        modes.filter((m) => m !== category).every((m) => !best(i, m, runSeed)),
        'Other score categories untouched',
      );
      results.runs.push({
        seed: runSeed,
        role: roles[i].role,
        officeRoute,
        time: format(splits[7]),
        stages: seen.size,
        penalties,
      });
      if (watch) await wait(900);
      tap('Escape');
      if (run % 3 === 2) await wait(0);
    }
    results.status = 'passed';
  } catch (error) {
    results.status = 'failed';
    results.error = error.stack;
    console.error(error);
  }
  const log = document.createElement('pre');
  log.id = 'test-results';
  log.style.cssText =
    'position:absolute;bottom:0;right:0;z-index:4;background:#100c2a;color:#fff;padding:16px;max-width:100vw;white-space:pre-wrap';
  log.textContent =
    results.status.toUpperCase() +
    ' / ' +
    results.checks +
    ' checks\n' +
    (results.error ||
      results.runs
        .slice(-3)
        .map((r) => r.role + '   ' + r.stages + '/8   ' + r.time)
        .join('\n'));
  const exit = document.createElement('a');
  exit.href = location.href.split(/[?#]/)[0];
  exit.textContent = 'Play Cyber Rush';
  exit.style.color = gold;
  log.append('\n\n', exit);
  $('arcade').append(log);
}
runChecks();
