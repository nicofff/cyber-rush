'use strict';

function setupOffice(round = 0) {
  const wing = round ? (difficulty === 1 ? executiveFloor : round === 1 ? commandCenter : westWing) : null;
  const gaps = [],
    obstacles = [],
    props = [],
    crowd = [];
  const level = difficulty + round;
  const spacing = 246 - 14 * level;
  const rooms = [
    ['zombie', 'sales', 'zombie', 'sales', 'zombie'],
    ['zombie', 'sales', 'intern', 'hr', 'sales', 'intern'],
    ['sales', 'intern', 'hr', 'assistant', 'sales', 'hr', 'intern'],
  ][difficulty];
  const lineup = wing ? shuffle(rooms.slice(0, 2 + level)) : [rooms[0], ...shuffle(rooms.slice(1))];
  const tools = shuffle(['coffee', 'chair', 'printer', 'door']);
  let side = choose([-1, 1]);
  function add(type, x, y) {
    crowd.push({ type, x, y, kind: 1 + (crowd.length % 4), seed: crowd.length * 1.91, wait: 0, flip: true });
  }
  for (const [i, type] of lineup.entries()) {
    const x = 275 + i * spacing;
    const center = i % 3 === 1 && (round === 2 || (!wing && roll() < 0.6));
    const y = center ? 222 : 222 + side * 60;
    gaps.push({ x, y });
    const narrow = wing || type === 'hr' || (difficulty === 2 && i % 3 === 2);
    const banks = narrow
      ? [
          [224, 264, 304],
          [150, 190, 268, 308],
          [156, 196, 236],
        ]
      : [
          [228, 301],
          [156, 301],
          [156, 228],
        ];
    const rows = banks[center ? 1 : side + 1];
    for (const row of rows) obstacles.push({ x, y: row, w: 86 });
    add(type, x + 20, y);
    if (wing || type === 'assistant' || (difficulty > 0 && i % 2 === 1))
      add('zombie', x - 90, 222 - side * 60);
    if (round === 2 && i % 2 === 0) add('intern', x + 90, 222);
    if (difficulty && (wing || i % 2 === 1)) {
      const prop = tools[props.length % tools.length];
      props.push({ type: prop, x: prop === 'door' ? x : x - 80, y, active: 0 });
    }
    if (!center) side *= -1;
  }
  state = Object.assign(
    hallState(gaps.at(-1).x + 188, 228, obstacles, crowd, wing?.lines ?? chatter[difficulty]),
    {
      round,
      wing,
      openings: gaps,
      props,
      speed: 45 + difficulty * 14 + round * 12,
      sight: 215 + round * 30,
    },
  );
  if (wing)
    $('status').textContent = wing.name + '. Reach the exit to face ' + opponents[difficulty][round].name;
}

function distract(s, point, radius, duration, caller = null) {
  for (const p of s.crowd) {
    if (p === caller || p.target?.lured || p.wait > 0 || Math.hypot(p.x - point.x, p.y - point.y) > radius)
      continue;
    p.cue = p.rush = null;
    p.target = { x: point.x, y: point.y, time: duration, lured: !caller };
  }
}
function useProps(s, dt) {
  for (const item of s.props) {
    if (!item.used && Math.abs(item.y - s.y) < 24 && Math.abs(item.x - s.x) < 23) {
      item.used = true;
      item.active = 2.25;
      beep(710, 0.12, 1080);
      if (item.type === 'coffee' || item.type === 'printer') distract(s, item, 255, item.active);
    }
    if (item.active <= 0) continue;
    item.active -= dt;
    if (item.type === 'chair') {
      item.x += dt * 340;
      if (blocked(item.x, item.y)) item.active = 0;
    }
    if (item.type === 'door' && s.x > item.x + 14) item.closed = true;
    if (item.type === 'chair' || item.closed) {
      for (const p of s.crowd)
        if (Math.abs(p.x - item.x) < 26 && Math.abs(p.y - item.y) < 32) stunCoworker(p);
    }
  }
}
function stunCoworker(p) {
  p.wait = 1.55;
  p.cue = p.rush = p.target = null;
}
function approach(p, target, step) {
  const dx = target.x - p.x,
    dy = target.y - p.y;
  const fraction = Math.min(1, step / Math.max(1, Math.hypot(dx, dy)));
  if (Math.abs(dx) > 1) p.flip = dx < 0;
  if (!blocked(p.x + dx * fraction, p.y)) p.x += dx * fraction;
  if (!blocked(p.x, p.y + dy * fraction)) p.y += dy * fraction;
}
function moveOffice(s, dt, dx, dy) {
  useProps(s, dt);
  for (const p of s.crowd) {
    p.wait -= dt;
    if (p.wait > 0) continue;
    if (p.rush) {
      const x = p.x + p.rush * dt * 320;
      if (blocked(x, p.y) || x < 16 || x > s.end || Math.abs(x - p.origin) > 325) stunCoworker(p);
      else {
        p.x = x;
        for (const other of s.crowd) {
          if (other !== p && other.wait <= 0 && clearance(p, other) < 0) {
            stunCoworker(other);
            stunCoworker(p);
            break;
          }
        }
      }
    } else if (p.target) {
      approach(p, p.target, dt * s.speed * 1.7);
      p.target.time -= dt;
      if (p.target.time <= 0) {
        if (p.target.lured) p.wait = 0.4;
        p.target = null;
      }
    } else if (p.cue) {
      p.cue.time -= dt;
      if (p.cue.time > 0) continue;
      if (p.type === 'sales') {
        p.rush = p.flip ? -1 : 1;
        p.origin = p.x;
      } else if (p.type === 'assistant') distract(s, p.cue, 285, 1.65, p);
      else p.target = { ...p.cue, time: p.type === 'hr' ? 1.55 : 1.1 };
      p.cue = null;
    } else {
      const distance = Math.hypot(p.x - s.x, p.y - s.y);
      if (distance > s.sight) continue;
      if (p.type === 'zombie' || p.spent) approach(p, s, dt * s.speed);
      else if (p.type !== 'hr' || distance < 154) {
        p.spent = true;
        p.flip = p.x > s.x;
        const lead = p.type === 'intern' ? 108 : 0;
        p.cue = {
          x: clamp(s.x + dx * lead, 15, s.end),
          y: clamp(s.y + dy * lead, 132, 309),
          time: p.type === 'sales' ? 0.7 : 0.42,
        };
        if (p.type === 'sales') beep(360, 0.11, 690);
      }
    }
  }
}

const propNames = { chair: 'KICK', door: 'SLAM', coffee: 'COFFEE', printer: 'PRINT' };
function officeHint(s) {
  const item = s.props.find((o) => !o.used && o.x > s.x - 15 && o.x < s.x + 155);
  if (item)
    return {
      chair: 'Run into the chair to clear a lane',
      door: 'Cross the door to slam it shut',
      coffee: 'Free coffee! Draw the crowd here',
      printer: 'Fix the printer to draw the crowd',
    }[item.type];
  if (s.crowd.some((p) => p.cue && p.type === 'sales')) return 'Dodge the charge or lead it into a desk';
  if (s.wing) return 'Reach the EXIT  /  Next up  ' + opponents[difficulty][s.round].name;
  return 'Reach the EXIT  /  Dash on gold to recharge';
}
function drawOfficeFloor(s, cam) {
  for (const p of s.crowd) {
    if (!p.cue) continue;
    if (p.type === 'sales') {
      const dir = p.flip ? -1 : 1;
      for (let d = 16; d < 325; d += 12) {
        const x = p.x + d * dir;
        if (blocked(x, p.y)) break;
        rect(x - cam - 5, p.y - 4, 9, 4, pink);
      }
    } else {
      const x = p.cue.x - cam,
        y = p.cue.y;
      for (const d of [-1, 1]) {
        rect(x - 10, y + d * 8, 21, 2, gold);
        rect(x + d * 10, y - 7, 2, 16, gold);
      }
    }
  }
  for (const item of s.props) {
    if (item.used && item.active <= 0) continue;
    const x = item.x - cam,
      y = item.y;
    if (x < -40 || x > 680) continue;
    const color = item.used ? gold : mint;
    if (item.type === 'door') {
      for (const d of [-31, 24]) panel(x - 6, y + d, 13, 8, color, ink);
      if (item.closed) panel(x - 4, y - 27, 9, 56, '#b85c77', gold);
    } else {
      panel(x - 16, y - 22, 32, 27, '#1e2748', color);
      if (item.type === 'chair') {
        rect(x - 9, y - 17, 13, 12, cyan);
        rect(x - 9, y - 9, 19, 5, white);
        for (const d of [-7, 5]) rect(x + d, y - 3, 4, 5, cyan);
      } else if (item.type === 'coffee') {
        rect(x - 8, y - 12, 13, 12, white);
        panel(x + 3, y - 10, 7, 7, ink, white);
        for (const d of [-6, -1]) rect(x + d, y - 18, 2, 4, gold);
      } else {
        rect(x - 7, y - 20, 14, 18, white);
        rect(x - 11, y - 15, 22, 9, '#78679e');
        rect(x + 6, y - 13, 3, 3, mint);
      }
    }
    if (!item.used) label(propNames[item.type], x, y - 31, 7, mint);
    else if (item.type === 'printer' || item.type === 'coffee')
      label(item.type === 'printer' ? 'IT WORKS!' : 'FREE!', x, y - 32, 7, gold);
  }
}
function drawCoworker(p, cam) {
  const x = p.x - cam;
  person(x, p.y, 1.5, p.kind, p.wait > 0 || p.cue ? 0 : stageTime * 9 + p.seed, p.flip);
  if (p.wait > 0) label('***', x, p.y - 52, 8, gold);
  else if (p.target?.lured) label('♥', x, p.y - 53, 9, mint);
  else if (p.cue) {
    const text = { sales: 'QUICK QUESTION!', hr: 'HR', intern: 'ON IT!', assistant: 'OVER HERE!' }[p.type];
    const w = text.length * 7 + 10;
    panel(x - w / 2, p.y - 64, w, 15, ink, pink, 1);
    label(text, x, p.y - 56, 7, white);
  } else if (p.type !== 'zombie' && !p.spent) {
    const badge = { sales: '$', hr: 'HR', intern: 'I', assistant: 'EA' }[p.type];
    panel(x - 8, p.y - 60, 16, 12, ink, gold, 1);
    label(badge, x, p.y - 54, 6, gold);
  }
}
