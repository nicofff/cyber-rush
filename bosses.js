'use strict';
const opponents = [
  [
    {
      name: 'THE BOSS',
      move: 'Quick sync',
      hp: 11,
      pattern: ['block'],
      wait: 2.05,
      shirt: '#573481',
      hair: '#c0b6d0',
      lines: [
        'Got a minute?',
        'Can we just unclick it?',
        'Have you tried turning it off?',
        'Can we pay in exposure?',
      ],
    },
  ],
  [
    {
      name: 'CISO',
      move: 'Zero trust',
      hp: 12,
      pattern: ['block'],
      wait: 1.82,
      shirt: '#17587b',
      hair: '#221638',
      shield: true,
      lines: ['I asked for budget for this!', 'Your jab needs approval.', 'Did you file a risk exception?'],
    },
    {
      name: 'CEO',
      move: 'Hostile takeover',
      hp: 19,
      pattern: ['double', 'fake', 'double', 'block'],
      wait: 1.45,
      shirt: '#8e2c64',
      hair: '#ed914d',
      lines: [
        'Quick call with the board?',
        'Can we call it a beta?',
        'Let’s circle back. Twice.',
        'Can we expense the ransom?',
      ],
    },
  ],
  [
    {
      name: 'ARMY CHIEF',
      move: 'Triple salute',
      hp: 20,
      pattern: ['triple'],
      wait: 1.32,
      shirt: '#396657',
      hair: '#514a59',
      lines: ['Drop and give me twenty tickets!', 'Left! Right! Reply all!', 'Who lost the backup codes?'],
    },
    {
      name: 'DEFENSE SECRETARY',
      move: 'Budget cut',
      hp: 18,
      pattern: ['dodge', 'dodge', 'block'],
      wait: 1.55,
      shirt: '#47528b',
      hair: '#aab2d9',
      armor: true,
      lines: ['I thought the cloud was underground!', 'This meeting is classified.', 'Get me the intern!'],
    },
    {
      name: 'THE PRESIDENT',
      move: 'Executive order',
      hp: 29,
      pattern: ['fake', 'dodge', 'triple', 'block', 'double'],
      wait: 1.21,
      shirt: '#29345c',
      hair: '#4a2149',
      armor: true,
      lines: [
        'ANOTHER password?',
        'I need a national reboot!',
        'Can we pardon the server?',
        'My approval rating is buffering.',
      ],
    },
  ],
];
function setupFight(round = 0) {
  const boss = opponents[difficulty][round];
  state = {
    boss,
    round,
    hp: boss.hp,
    energy: 3,
    step: 0,
    wind: boss.wait + 0.45,
    hit: 0,
    stun: 0,
    attack: 0,
    counter: 0,
    cooldown: 0,
    remaining: 0,
    dodge: 0,
    recover: 0,
    result: '',
    resultLife: 0,
  };
  $('status').textContent = boss.name;
}
function pattern(s) {
  return s.boss.pattern[s.step % s.boss.pattern.length];
}
function dodge() {
  const s = state;
  if (s.recover > 0 || s.stun > 0) return;
  s.dodge = 0.64;
  s.recover = 0.78;
  beep(370, 0.12, 175, 'triangle', 0.12);
}
function fightResult(s, text) {
  s.result = text;
  s.resultLife = 0.36;
}
function jab() {
  const s = state;
  if (s.cooldown > 0 || held.has('down') || s.stun > 0 || s.dodge > 0) return;
  s.hit = 0.16;
  s.cooldown = 0.27;
  const critical = s.counter > 0,
    fake = pattern(s) === 'fake' && s.wind <= 0.78;
  if (!critical && !fake && (s.boss.shield || s.boss.armor || s.remaining > 0)) {
    fightResult(s, 'GUARDED');
    beep(140, 0.12, 88);
    return;
  }
  const damage = critical || fake ? 4 : 1;
  s.hp -= damage;
  s.counter = 0;
  fightResult(s, fake ? 'READ IT!' : critical ? '4X!' : 'POW!');
  if (fake) {
    s.step++;
    s.wind = s.boss.wait;
  }
  beep(damage === 4 ? 810 : 200, 0.12, 62, 'triangle', 0.2);
  if (s.hp <= 0) {
    if (s.round + 1 === opponents[difficulty].length) next();
    else {
      beep(490, 0.32, 1250);
      enter(1, { round: s.round + 1, chase: true });
    }
  }
}
function fight(dt) {
  const s = state;
  for (const k of ['wind', 'hit', 'cooldown', 'attack', 'stun', 'counter', 'dodge', 'recover', 'resultLife'])
    s[k] -= dt;
  if (s.wind > 0) return;
  const kind = pattern(s);
  if (!s.remaining) s.remaining = kind === 'triple' ? 3 : kind === 'double' ? 2 : 1;
  s.remaining--;
  s.attack = 0.2;
  const defended = kind === 'dodge' ? s.dodge > 0 : kind !== 'fake' && held.has('down') && s.dodge <= 0;
  if (defended) {
    fightResult(s, kind === 'dodge' ? 'MISS!' : 'BLOCK!');
    if (!s.remaining) {
      s.dodge = 0;
      s.cooldown = 0;
      s.counter = 0.76;
    }
    beep(610, 0.15, 1130);
  } else {
    s.energy--;
    s.stun = 0.32;
    s.counter = 0;
    fightResult(s, 'OOF!');
    beep(140, 0.23, 49);
    penalty(s.energy ? 1 : 4, s.energy ? s.boss.move.toUpperCase() : 'MEETING INVITE');
    if (!s.energy) s.energy = 3;
  }
  if (s.remaining) s.wind = 0.34;
  else {
    s.wind = s.boss.wait;
    s.step++;
  }
}
function drawFight() {
  const s = state,
    b = s.boss,
    guard = held.has('down'),
    kind = pattern(s),
    danger = s.wind <= (kind === 'dodge' ? 0.6 : 0.78) || s.remaining;
  const shield = (b.shield || b.armor) && s.counter <= 0 && kind !== 'fake';
  if (studio) studio.arena(s, guard, shield);
  else background();
  rect(0, 45, 640, 52, '#160f32da');
  for (const [x, ratio, color, name] of [
    [21, s.energy / 3, cyan, 'YOU'],
    [373, s.hp / b.hp, pink, b.name],
  ]) {
    label(name, x, 60, 9, white, 'left');
    panel(x, 72, 246, 13, ink, '#8476ae');
    rect(x + 2, 74, 242 * ratio, 9, color);
  }
  label(s.round + 1 + '/' + opponents[difficulty].length, 320, 68, 13, gold);
  copy(b.move, 320, 85, 13, white);
  if (!studio) {
    const me = 239 + (s.hit > 0 ? 32 : 0) - (s.stun > 0 ? 29 : 0) - (s.dodge > 0 ? 74 : 0);
    const x = 396 - (s.attack > 0 ? 30 : 0) + (s.hit > 0 ? 16 : 0);
    if (s.dodge > 0) for (let i = 0; i < 5; i++) rect(me + 40, 208 + i * 9, 32 - i * 4, 2, cyan);
    person(me, 293 + Math.sin(stageTime * 6) * 2, 4.4, 0, 0, false, guard ? 'block' : s.hit > 0 ? 'hit' : '');
    person(
      x,
      293 + Math.cos(stageTime * 6) * 2,
      5,
      -1,
      0,
      true,
      s.attack > 0 ? 'hit' : shield ? 'block' : '',
      b,
    );
  }
  bubble(b.lines[s.step % b.lines.length], studio ? 486 : 437, 114);
  if (s.resultLife > 0) {
    panel(262, 181, 116, 24, ink, cyan, 1);
    label(s.result, 320, 193, 11, white);
  }
  const instruction = {
    fake: 'JAB NOW!',
    dodge: 'DODGE!',
    double: 'BLOCK x' + (s.remaining || 2),
    triple: 'BLOCK x' + (s.remaining || 3),
    block: 'BLOCK!',
  };
  const prompt =
    s.counter > 0 ? 'COUNTER!' : danger ? instruction[kind] : shield ? 'GUARDED' : guard ? 'GUARD' : 'JAB!';
  const color = s.counter > 0 ? mint : danger ? pink : gold;
  panel(74, 109, 173, 32, ink, color);
  label(prompt, 160, 125, 12, color);
  rect(76, 145, 169 * clamp(s.wind / b.wait, 0, 1), 4, color);
  const hint =
    s.counter > 0
      ? 'Release guard and tap SPACE!'
      : kind === 'dodge'
        ? 'Tap UP on DODGE, then jab'
        : kind === 'fake'
          ? 'Fake-out! Wait for JAB NOW'
          : kind === 'triple' || kind === 'double'
            ? 'Hold DOWN for every hit, then jab'
            : 'Hold DOWN to block, release and jab';
  panel(132, 296, 376, 21, ink, '#7666b4', 1);
  copy(hint, 320, 306, 16, white);
  footer();
  copy('SPACE jab     DOWN block     UP dodge     SPACE on COUNTER for 4x', 320, 341, 16);
}
