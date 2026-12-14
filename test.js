'use strict';
// Browser-only smoke tests. Input goes through the same handlers as a live run.
async function runChecks() {
  const results = (window.testResults = {
    status: 'running',
    renderer: studio ? 'WebGL 2' : 'Canvas 2D',
    runs: [],
    checks: 0,
  });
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
    if (!studio) await state.image.decode();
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
  function route(s, from, goals, skipDirect = false) {
    const queue = [[from]];
    const seen = new Set([from.id]);
    for (const path of queue) {
      const n = path.at(-1);
      if (goals.some((g) => g.id === n.id)) return path;
      for (const id of n.neighbors)
        if (!seen.has(id) && !(skipDirect && n === from && goals[0].id === id)) {
          seen.add(id);
          queue.push([...path, s.nodes[id]]);
        }
    }
  }
  function checkMap(s) {
    check(
      s.height > 500 && s.width > 800 && s.nodes.every((n) => n.neighbors.length >= 2),
      'Two-dimensional floor with alternate exits',
    );
    for (const a of s.nodes)
      for (const id of a.neighbors) {
        if (id < a.id) continue;
        const b = s.nodes[id];
        check(route(s, a, [b], true), 'Every aisle has a detour');
        check(
          !blocked(a.x, a.y) && !blocked((a.x + b.x) / 2, (a.y + b.y) / 2),
          'Every marked passage is open',
        );
      }
    if (s.tsa) {
      check(
        s.kiosks.every((k) => route(s, s.start, [k]) && route(s, k, [s.tsa])),
        'Kiosks connect to check-in and TSA',
      );
      check(
        !route(s, s.start, [s.goal]) && route(s, s.arrivals, [s.goal]) && route(s, s.arrivals, [s.newGoal]),
        'Only TSA connects to both gates',
      );
    } else
      check(
        route(s, s.start, [s.goal]) && s.goal.x !== s.x && s.goal.y !== s.y,
        'Office exit requires travel on both axes',
      );
  }
  let waypoints, destination;
  function navigateMap(s) {
    const goals = destinations(s);
    if (!goals.includes(destination)) {
      const closest = s.nodes.reduce((a, b) => (distanceTo(a, s) < distanceTo(b, s) ? a : b));
      waypoints = route(s, closest, goals);
      if (!waypoints) throw Error('Unreachable destination on seed ' + runSeed);
      destination = goals.find((g) => g.id === waypoints.at(-1).id);
    }
    while (waypoints.length > 1 && distanceTo(s, waypoints[0]) < 10) waypoints.shift();
    const to = waypoints[0];
    const dx = to.x - s.x,
      dy = to.y - s.y;
    steer(
      Math.abs(dx) > 4 ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : null,
      Math.abs(dy) > 4 ? (dy > 0 ? 'ArrowDown' : 'ArrowUp') : null,
    );
  }
  function checkPractice(role, terminal, originalGate) {
    const recordsBefore = JSON.stringify([...testStorage]);
    const seed = runSeed;
    const entries = practiceStages(role);
    for (const [index, entry] of entries.entries()) {
      tap('j');
      check(screen === 'practice', 'Stage selector opens');
      $('roles').children[role].click();
      $('seed').value = seed;
      $('jumps').children[index].click();
      tick();
      check(
        practice?.key === entry.key && phase === entry.phase && runSeed === seed && difficulty === role,
        'Jump to ' + entry.title,
      );
      if (phase === 1)
        check(state.round === entry.round && isFight() === !entry.chase, 'Correct boss or wing');
      if (phase >= 5 && phase <= 7) {
        check(
          JSON.stringify(airport.nodes) === JSON.stringify(terminal.nodes) &&
            airport.tsa.id === terminal.tsa.id &&
            airport.gate === originalGate,
          'Same seeded terminal in practice',
        );
        check(!!isGrid() === (entry.key === 'tray'), 'Separate checkpoint and tray jumps');
        if (isGrid())
          check(
            state.required.every((x) => [...packed, 'Shoes', 'Watch'].includes(x)),
            'Loaded luggage for TSA practice',
          );
      }
      if (entry.key === 'gate') {
        const before = state;
        tap('j');
        tap('Escape');
        check(screen === 'play' && state === before, 'Cancel picker without losing progress');
        tap('ArrowUp');
        tick(false);
        tap('r');
        check(
          phase === 7 && state !== before && clock() === 0 && runSeed === seed,
          'Retry the selected gate on the same seed',
        );
      }
      if (entry.key === 'ending') {
        tap('Enter');
        check(
          screen === 'finish' && !result.saved && JSON.stringify([...testStorage]) === recordsBefore,
          'Practice never writes a score',
        );
        tap('Escape');
        check(screen === 'home' && !practice, 'Leaving practice restores normal play');
      }
    }
  }
  function checkHallRules() {
    function resetHall() {
      tap('r');
      Object.assign(state, { x: 60, y: 227, obstacles: [], props: [] });
    }
    resetHall();
    const s = state;
    const actor = (type, x, y) => ({ type, x, y, wait: 0 });
    s.crowd = [actor('zombie', 84, 227), actor('zombie', 168, 227)];

    tap(' ');
    check(s.cooldown === 0 && s.chain === 1, 'Last-second dodge recharges immediately');
    for (let f = 0; f < 13; f++) tick(false);
    tap(' ');
    check(s.chain === 2 && s.cooldown === 0, 'Separate opponents can chain');
    resetHall();
    state.crowd = [actor('zombie', 62, 227)];
    tap('ArrowRight');
    tick(false);
    check(penalties === 2 && state.hits === 1, 'Walking into a coworker still costs time');
    resetHall();
    state.cooldown = 1.35;
    state.speed = 0;
    state.crowd = [actor('zombie', 90, 248)];
    steer('ArrowRight');
    for (let f = 0; f < 30; f++) tick(false);
    check(Math.abs(state.cooldown - 0.3) < 0.01 && penalties === 0, 'Near miss grants one partial recharge');
    resetHall();
    const sales = actor('sales', 200, 162);
    const victim = actor('zombie', 124, 162);
    state.crowd = [sales, victim];
    state.speed = 0;
    tap('ArrowDown');
    tick(false);
    check(sales.cue && !sales.rush, 'Sales warns before charging');
    for (let f = 0; f < 60; f++) tick(false);
    check(
      sales.y === 162 && sales.wait > 0 && victim.wait > 0,
      'Charging in a fixed lane stuns both coworkers',
    );
    resetHall();
    state.props = [{ type: 'printer', x: 60, y: 227, active: 0 }];
    state.crowd = [actor('zombie', 63, 227)];
    tap('ArrowRight');
    tick(false);
    check(state.crowd[0].target.lured && penalties === 0, 'Printer draws a harmless crowd');
  }
  function checkTerminalRules(s) {
    const cart = s.crowd.find((p) => p.type === 'cart');
    check(!!cart && s.crossings.some((c) => c.type === 'tour'), 'Tour and cart crossings on each route');
    const probe = { ...cart };
    const t = cart.group.period - cart.group.offset;
    moveTraveler(probe, t - 0.5);
    check(probe.hidden, 'Cart leaves a clear crossing before the next warning ends');
    moveTraveler(probe, t + 0.2);
    const position = { x: probe.x, y: probe.y };
    moveTraveler(probe, t + 0.2 + cart.group.period);
    check(!probe.hidden && distanceTo(probe, position) < 0.01, 'Crossings repeat at the same speed and time');
    check(
      (difficulty ? s.belts.some((b) => !b.reverse) : s.belts.length === 0) &&
        s.belts.some((b) => b.reverse) === (difficulty === 2),
      'Walkway difficulty',
    );
    for (const b of s.belts) {
      const sample = { x: b.x + 30, y: b.y, belts: [b], crossings: [], crowd: [] };
      moveTerminal(sample, 0.1);
      check(
        Math.abs(sample.x - b.x - 30 - b.speed * 0.1) < 0.01,
        'Walkway carries the player in its marked direction',
      );
    }
  }
  function pilot() {
    const s = state;
    if (s.nodes) {
      navigateMap(s);
      if (s.dash <= 0 && s.cooldown <= 0 && s.crowd.some((p) => canDodge(s, p) && clearance(s, p) < 10))
        tap(' ');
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
      if (run < 3 && !studio) {
        check(
          backdrops.has(prologueArt[i]) && prologueArt.slice(i + 1, 3).every((name) => !backdrops.has(name)),
          'Only selected roles load their opening artwork',
        );
      }
      if (!studio && !run)
        check(backdrops.size === 2 && backdrops.has('home'), 'Only the flashback loads ahead');
      check(runSeed === (category === 'daily' ? utcDay() : seed >>> 0), 'Expected route seed');
      await playScene();
      tap('Enter');
      check(phase === -1, 'Flashback');
      await playScene();
      $('game').dispatchEvent(new PointerEvent('pointerdown'));
      tick();
      check(phase === 0 && clock() === 0, 'First move starts clock');
      if (!studio && !run) await backdrops.get('office').decode();
      const initial = JSON.stringify(state);
      tap('ArrowUp');
      tick();
      tap('r');
      tick();
      check(clock() === 0 && initial === JSON.stringify(state), 'Instant retry preserves layout');
      tap('ArrowUp');
      tick();
      tap('Escape');
      check(screen === 'pause', 'Pause opens');
      const before = now;
      now += 5000;
      tap('Escape');
      check(
        screen === 'play' && clock() < 20 && Math.abs(now - before - 5000) < 0.001,
        'Pause time excluded',
      );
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
      if (!run && !watch) checkHallRules();
      tap('r');
      const halls = [state];
      checkMap(state);
      const seen = new Set(),
        defeated = new Set(),
        moves = new Set();
      let lastHall = state;
      const officeRoute = ['chase 0'];
      let terminal,
        passPoint,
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
              state.crowd.length / state.nodes.length > lastHall.crowd.length / lastHall.nodes.length,
            'Each chase increases speed, pursuit range and crowd density',
          );
          check(
            state.crowd.every((p) => Number.isFinite(p.y) && !blocked(p.x, p.y)),
            'Clear coworker spawns',
          );
          checkMap(state);
          check(held.size === 0 && state.cooldown <= 0, 'Fresh movement controls after a fight');
          halls.push(state);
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
            if (!studio && !run) await backdrops.get('island').decode();
            terminal = state;
            halls.push(state);
            checkTerminalRules(terminal);
            firstGate = state.gate;
            check(state.kiosks.filter((k) => k.working).length === 3 - i, 'Correct working kiosk count');
            checkMap(state);
            check(
              state.crossings.some((c) => c.x < state.tsaWall) &&
                state.crossings.some((c) => c.x > state.tsaWall),
              'Crowds on both sides of security',
            );
          }
          if (phase === 6) {
            passPoint = { x: state.x, y: state.y };
            check(
              terminal === state &&
                !isGrid() &&
                state.printedAt !== null &&
                distanceTo(state, state.tsa) > 335,
              'Kiosk prints a pass and keeps the player in the concourse',
            );
          }
          if (phase === 7)
            check(
              terminal === state && distanceTo(state, state.arrivals) < 6,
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
            check(
              distanceTo(airport, passPoint) > 300 && distanceTo(airport, airport.tsa) < 34,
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
      for (const hall of halls)
        check(
          hall.hits === 0,
          'Collision in ' + (hall.wing?.name ?? (hall.kiosks ? 'airport' : 'office')) + ' seed ' + seed,
        );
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
        document.querySelector('.route a').href ===
          new URL('?seed=' + runSeed + (params.has('classic') ? '&classic=1' : ''), location.href).href,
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
        hallHits: halls.reduce((n, h) => n + h.hits, 0),
        time: format(splits[7]),
        stages: seen.size,
        penalties,
      });
      if (watch) await wait(900);
      tap('Escape');
      if (run < 3 && !watch) checkPractice(i, terminal, firstGate);
      if (run % 3 === 2) await wait(0);
    }
    if (studio) {
      const gl = $('diorama').getContext('webgl2');
      check(!gl.isContextLost() && gl.getError() === gl.NO_ERROR, '3D scenes render without WebGL errors');
      check(backdrops.size === 0, '3D runs use geometry for every scene');
      check(
        scoreKey(0, 'random', 0) !== scoreKey(0, 'random', 0, 'maps-v1'),
        '3D records are separate from the classic game',
      );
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
    results.renderer +
    ' / ' +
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
