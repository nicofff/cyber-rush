'use strict';
if (studio) {
  const {
    begin,
    paint,
    project,
    group,
    box,
    round,
    ball,
    gem,
    tube,
    taper,
    glow,
    loop,
    shadow,
    actor,
    skyline,
    aircraft,
  } = studio;
  const navy = '#252741',
    trim = '#687297',
    pearl = '#ebedf8',
    wood = '#e49269';
  function plant(x, z, size = 1, y = 0) {
    group(
      x,
      y,
      z,
      0,
      x,
      0,
      () => {
        tube(0, 6, 0, 18, 13, 18, '#eee3d2');
        tube(0, 13, 0, 15, 1, 15, '#623942');
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4;
          group(0, 12, 0, 0, a, 0, () =>
            gem(0, 9, 6, 10, 28, 7, ['#158679', '#48c28c', '#18686b'][i % 3], 0.65 - i * 0.08),
          );
        }
      },
      size,
    );
  }
  function deskSet(x, z, wing) {
    const deskColor = wing ? '#864566' : wood;
    box(x, 12, z, 82, 24, 63, '#484570');
    round(x, 25, z, 92, 5, 70, deskColor);
    box(x, 34, z, 91, 20, 4, '#575384');
    for (const d of [-1, 1])
      for (const off of [-21, 21]) {
        const xx = x + off,
          zz = z + 15 * d;
        box(xx, 31, zz, 4, 10, 4, navy);
        round(xx, 40, zz, 29, 18, 3, navy);
        glow(xx, 40, zz + d * 1.6, 26, 15, 0.45, wing ? '#0f8999' : '#dc2651');
        glow(xx, 41, zz + d * 2, 2, 7, 0.5, pearl);
        glow(xx, 35.5, zz + d * 2, 2, 2, 0.5, pearl);
        box(xx, 28, z + 28 * d, 20, 1.7, 7, '#ede1d8');
        box(xx, 29, z + 28 * d, 16, 0.4, 4, trim);
        tube(xx + 15, 31, z + 26 * d, 5, 7, 5, '#fffbee');
        tube(xx + 15, 34.6, z + 26 * d, 4, 0.4, 4, '#4f1c31');
      }
  }

  function seats(x, z) {
    for (const d of [-1, 1])
      for (const i of [-27, 0, 27]) {
        box(x + i, 8, z + d * 12, 6, 16, 7, trim);
        round(x + i, 16, z + d * 15, 25, 7, 23, '#4468bc');
        round(x + i, 28, z + d * 5, 25, 29, 7, '#394f92', -0.14 * d);
        for (const a of [-12, 12]) box(x + i + a, 21, z + d * 16, 1.8, 3, 15, pearl);
      }
  }
  function obstacle(o, s, tag) {
    const { x, y: z, w, h: d } = o;
    if (o.security) {
      box(x, 12, z, w, 24, d, navy);
      for (let k = 35; k < d; k += 44) {
        box(x, 26, k, w - 6, 5, 34, trim);
        for (const side of [-1, 1]) glow(x + side * 39, 29, k, 8, 2, 28, gold);
      }
      for (let k = 88; k < d; k += 176) tag('SECURITY', x, 34, k, gold);
      return;
    }
    shadow(x, z, w * 1.62, d * 1.5);
    if (o.wall) {
      const color = s.tsa ? '#376999' : (s.wing?.floor ?? '#575691');
      round(x, 20, z, w, 40, d, color);
      box(x, 41, z, w - 4, 4, d - 4, navy);
      for (let i = -w / 2 + 9; i < w / 2 - 6; i += 14) box(x + i, 44, z, 9, 2, d - 14, trim);
      glow(x, 34, z + d / 2, w - 10, 2, 1, s.wing?.color ?? cyan);
      const names = s.tsa
        ? ['LOUNGE', 'DUTY FREE', 'BAG DROP', 'CAFÉ']
        : s.wing
          ? ['BRIEFING', 'RECORDS', 'PRIVATE', 'IT']
          : ['SALES', 'FINANCE', 'MEETING', 'SUPPORT'];
      tag(names[Math.floor(x / tileW + (z / tileH) * 3) % 4], x, 46, z, s.wing?.color ?? '#caf3ff');
    } else if ((x / tileW + (z / tileH) * 2) % 4 === 0) {
      round(x, 8, z, 91, 17, 70, '#d0c6ea');
      box(x, 17, z, 83, 1, 59, '#15515b');
      for (const a of [-27, 0, 27]) for (const b of [-15, 15]) plant(x + a, z + b, 0.9, 8);
    } else if (s.tsa) seats(x, z);
    else deskSet(x, z, s.wing);
  }
  function prop(item, tag) {
    if (item.used && item.active <= 0) return;
    const { x, y: z } = item;
    shadow(x, z, 46, 35);
    group(x, 0, z, 0, item.vertical ? Math.PI / 2 : 0, 0, () => {
      if (item.type === 'door') {
        for (const d of [-32, 32]) box(0, 21, d, 8, 42, 7, navy);
        if (item.closed) box(0, 18, 0, 6, 36, 61, '#b94c78');
        else for (let i = -24; i <= 24; i += 8) glow(0, 0.5, i, 6, 0.7, 6, mint);
      } else if (item.type === 'chair') {
        tube(0, 8, 0, 5, 16, 5, navy);
        round(0, 15, 0, 23, 6, 23, '#19888d');
        round(-11, 26, 0, 6, 25, 22, '#2bd4bf');
        for (const dx of [-8, 8]) for (const dz of [-8, 8]) ball(dx, 3, dz, 6, 6, 6, navy);
      } else {
        round(0, 14, 0, 28, 28, 25, navy);
        round(0, 31, 0, 29, 12, 26, pearl);
        if (item.type === 'coffee') {
          box(0, 19, 12, 18, 14, 3, '#563142');
          tube(0, 16, 17, 9, 9, 9, '#ff8662');
          tube(0, 21, 17, 7, 1, 7, '#663144');
        } else {
          box(0, 39, -8, 20, 19, 2, pearl, -0.25);
          box(0, 32, 14, 19, 3, 3, navy);
          box(0, 31, 19, 16, 1, 11, pearl, 0.18);
        }
      }
    });
    tag(item.used ? '✓' : propNames[item.type], x, 54, z, mint);
  }
  function portal(n, name, tag, c) {
    const { x, y: z } = n;
    shadow(x, z, 89, 60);
    for (const dx of [-31, 31]) {
      round(x + dx, 31, z, 8, 62, 12, navy);
      glow(x + dx, 30, z + 6, 3, 55, 1, c);
    }
    box(x, 64, z, 70, 12, 13, navy);
    glow(x, 68, z, 66, 7, 1, c);
    loop(x, 0.8, z, 58, 58, 9, c, Math.PI / 2);
    tag(name, x, 69, z, c, 11);
  }
  function terminal(s, tag, visible) {
    for (const k of s.kiosks) {
      const { x, y: z } = k;
      const c = k.working ? mint : pink;
      round(x, 18, z, 30, 38, 22, navy);
      round(x, 39, z, 34, 29, 19, '#d0daef', -0.16);
      glow(x, 41, z + 9, 27, 18, 3, c, -0.16);
      box(x, 23, z + 12, 16, 3, 1, trim);
      if (s.printedAt !== null && k.working) box(x, 21, z + 16, 12, 1, 10, pearl);
      if (phase === 5) tag(k.working ? 'OK' : '×', x, 65, z, c, 11);
    }
    portal(s.tsa, phase === 5 ? 'TSA • PASS?' : 'TSA', tag, phase === 6 ? mint : gold);
    if (phase === 7) portal(s.goal, 'GATE ' + s.gate, tag, mint);
    for (const b of s.belts) {
      if (!visible(b.x + 76, b.y)) continue;
      box(b.x + 76, 0.5, b.y, 152, 1, 59, navy);
      round(b.x + 76, 6, b.rail, 137, 12, 4, trim);
      const col = b.reverse ? pink : mint;
      glow(b.x + 76, 13, b.rail, 137, 2, 3, col);
      for (let k = 0; k < 5; k++) {
        const xx = b.x + 9 + k * 27 + ((((b.speed * s.elapsed) % 27) + 27) % 27);
        for (const sign of [-1, 1])
          glow(xx, 1.3, b.y + sign * 6, 16, 0.5, 4, col, 0, Math.sign(b.speed) * sign * 0.85);
      }
    }
    for (const c of s.crossings) {
      if (!visible(c.x, c.y)) continue;
      const color = c.warning ? (c.type === 'cart' ? pink : gold) : '#93bed4';
      for (let d = -c.span / 2; d <= c.span / 2; d += 13) {
        const x = c.x + (c.across ? d : 0),
          z = c.y + (c.across ? 0 : d);
        if (c.type === 'cart') glow(x, 0.4, z, c.across ? 5 : 40, 0.7, c.across ? 40 : 5, color);
        else
          for (const side of [-17, 17])
            glow(x + (c.across ? 0 : side), 0.4, z + (c.across ? side : 0), 4, 0.7, 4, color);
      }
      if (c.warning) tag(c.type === 'cart' ? '! CART' : c.type.toUpperCase(), c.x, 9, c.y, color);
    }
  }
  function hall(s, ready) {
    const cx = clamp(s.x, 202, s.width - 202),
      cz = clamp(s.y, 105, s.height - 86);
    begin([cx, 385, cz + 282], [cx, 0, cz - 13], 42, 395, s.tsa ? ['#8075eb', '#ffafa8'] : undefined);
    const visible = (x, z) => Math.abs(x - cx) < 635 && z > cz - 516 && z < cz + 285;
    const labels = [];
    function tag(text, x, y, z, c, size = 8) {
      const [u, v] = project(x, y, z);
      if (u < 14 || u > 626 || v < 53 || v > 312 || (u > 508 && v < 132) || (v < 87 && u < 121)) return;
      labels.push({ u, v, text, c, size });
    }
    const base = s.tsa ? '#70a3bc' : (s.wing?.floor ?? '#887db2');
    for (const x of [-94, s.width + 94]) {
      for (let z = 0; z < s.height + 300; z += 96) {
        if (!visible(cx, z)) continue;
        const h = 30 + ((z * 37) % 130);
        box(x, -h - 160, z, 140, 310, 94, '#404373');
        for (let k = 0; k < 4; k++)
          box(x, -h - 4, z - 30 + k * 20, 117, 4, 8, k === 2 ? '#ffb894' : '#7679bf');
      }
    }
    box(s.width / 2, -8, s.height / 2, s.width, 16, s.height, base);
    for (let x = 0; x <= s.width; x += 44)
      if (Math.abs(x - cx) < 600) box(x, 0.06, s.height / 2, 1, 0.1, s.height, '#514e80');
    for (let z = 0; z <= s.height; z += 44)
      if (visible(cx, z)) box(s.width / 2, 0.06, z, s.width, 0.1, 1, '#514e80');
    for (const n of s.nodes) {
      if (!visible(n.x, n.y)) continue;
      for (const id of n.neighbors) {
        const to = s.nodes[id];
        for (let d = 49; d <= 79; d += 14)
          box(n.x + Math.sign(to.x - n.x) * d, 0.2, n.y + Math.sign(to.y - n.y) * d, 4, 0.3, 4, '#c2d7e6');
      }
    }
    if (cz < 500) {
      skyline(s.width / 2, -210, -142, 2.2, Math.ceil(s.width / 66) + 20);
      if (s.tsa) aircraft(cx + 80 + Math.sin(stageTime * 0.28) * 130, 85, -175, 2.6, -1.2);
      for (let x = 0; x < s.width; x += 112) {
        if (!visible(x, 0)) continue;
        box(x, 56, 8, 6, 112, 8, navy);
        box(x + 56, 53, 8, 112, 4, 7, navy);
        box(x + 56, 104, 8, 112, 8, 7, navy);
        box(x + 56, 14, 15, 112, 28, 42, trim);
        glow(x + 56, 26, 36, 102, 2, 1, s.tsa ? cyan : pink);
      }
    }
    for (const x of [22, s.width - 22]) {
      box(x, 14, s.height / 2, 44, 28, s.height, trim);
      box(x, 29, s.height / 2, 45, 3, s.height, pearl);
      for (let z = 60; z < s.height; z += 160) if (visible(x, z)) plant(x, z, 1.25, 30);
    }
    box(s.width / 2, 7, s.height - 16, s.width, 14, 32, trim);
    for (const o of s.obstacles) if (o.security || visible(o.x, o.y)) obstacle(o, s, tag);
    if (s.tsa) terminal(s, tag, visible);
    else {
      portal(s.goal, 'EXIT', tag, mint);
      for (const p of s.props) if (visible(p.x, p.y)) prop(p, tag);
    }
    for (const p of s.crowd) {
      const { x, y: z } = p;
      if (p.hidden || !visible(x, z)) continue;
      if (p.type === 'cart') {
        round(x, 7, z, 46, 10, 23, navy);
        for (let i = -1; i <= 1; i++) round(x + i * 14, 20, z, 13, 19 + i * 4, 18, [pink, gold, cyan][i + 1]);
        shadow(x, z, 65, 39);
      } else {
        const angle = s.tsa
          ? p.group.across
            ? (p.group.dir * Math.PI) / 2
            : p.group.dir > 0
              ? 0
              : Math.PI
          : Math.atan2(s.x - x, s.y - z);
        actor(
          x,
          0,
          z,
          angle,
          0.87,
          p.kind,
          stageTime,
          p.wait > 0 || p.cue || p.stopped ? 0 : stageTime * 9 + p.seed,
        );
        if (p.type === 'tour') tube(x, 46, z, 25, 4, 24, gold);
        if (p.stopped) tag('...', x, 54, z, white);
      }
      if (p.wait > 0) tag('★', x, 54, z, gold);
      else if (p.cue) {
        tag(
          { sales: 'QUICK QUESTION!', hr: 'HR', intern: 'ON IT!', assistant: 'OVER HERE!' }[p.type],
          x,
          55,
          z,
          pink,
        );
        if (p.type === 'sales') {
          const dir = chargeVector(p);
          for (let d = 16; d < dir.left; d += 12) {
            const u = x + d * dir.x,
              v = z + d * dir.y;
            if (blocked(u, v)) break;
            glow(u, 1, v, 7, 1, 7, pink);
          }
        } else loop(p.cue.x, 1, p.cue.y, 28, 28, 7, gold, Math.PI / 2);
      } else if (p.target?.lured) tag('♥', x, 54, z, mint);
      else if (!s.tsa && !p.spent && p.type !== 'zombie')
        tag({ sales: '$', hr: 'HR', intern: 'I', assistant: 'EA' }[p.type], x, 54, z, white);
      if (ready && canDodge(s, p)) loop(x, 1, z, 41, 41, 8, gold, Math.PI / 2);
    }
    const yaw = Math.atan2(s.dx || 0, s.dy ?? 1);
    loop(s.x, 1, s.y, 47, 47, 12, s.dash > 0 ? cyan : gold, Math.PI / 2);
    actor(s.x, 0, s.y, yaw, 1.06, 0, stageTime, s.walking);
    if (s.dash > 0)
      for (let i = 0; i < 3; i++)
        glow(s.x - 18 * Math.sin(yaw), 9 + i * 5, s.y - 18 * Math.cos(yaw), 2, 2, 39, cyan, 0, yaw);
    paint();
    const [heroX, heroY] = project(s.x, 81, s.y);
    const occupied = [{ x: heroX, y: heroY + 26, w: 23, h: 39 }];
    for (const { u, v, text, c, size } of labels.reverse()) {
      const w = text.length * size * 0.86 + 12;
      if (occupied.some((r) => Math.abs(u - r.x) < w / 2 + r.w && Math.abs(v - r.y) < 9 + r.h)) continue;
      occupied.push({ x: u, y: v, w: w / 2 + 1, h: 9 });
      panel(u - w / 2, v - 8, w, 16, ink, c, 1);
      label(text, u, v, size, c);
    }
    label('YOU', heroX, heroY, 9, gold);
    for (let i = 0; i < 5; i++) rect(heroX + i - 5, heroY + 7 + i, 10 - i * 2, 1, gold);
  }
  Object.assign(studio, { plant, deskSet, hall });
}
if (studio) {
  const { actor, box, round, tube, glow, orb, begin, paint, skyline, plant, deskSet } = studio;
  studio.arena = (s, guard, shield) => {
    const t = stageTime;
    const hit = Math.max(0, s.hit / 0.16),
      attack = Math.max(0, s.attack / 0.2);
    const dodge = Math.max(0, s.dodge / 0.64);
    const jolt = reduceMotion.matches ? 0 : Math.sin(t * 75) * (hit + attack);
    begin([3 + jolt, 58, 203], [0, 49, -10], 44, 192, ['#524ba8', '#ff7797', '#ffa27a']);
    orb(105, 76, -330, 94, 94, 25, '#ffe7ac');
    skyline(-70, -234, -46, 1.18, 27);
    box(0, -3, -20, 500, 6, 184, '#656388');
    for (let i = -4; i <= 4; i++) {
      box(i * 36, 0.1, -15, 0.45, 0.1, 200, '#35355a');
      box(i * 48, 66, -105, 3, 142, 4, '#2a254c');
      box(i * 48, 11, -101, 47, 22, 10, '#3f3959');
    }
    for (let i = 0; i < 6; i++) box(0, 0.1, i * 31 - 95, 400, 0.1, 0.45, '#35355a');
    for (const y of [24, 71, 119]) box(0, y, -106, 450, 3, 4, '#282347');
    glow(0, 23, -99, 440, 2, 2, '#ee4577');
    for (const d of [-1, 1]) {
      deskSet(d * 128, -48, null);
      plant(d * 73, -76, 1.6);
      plant(d * 85, 9, 1.18);
    }
    tube(0, 0.5, 0, 142, 1, 83, '#332450');
    tube(0, 1, 0, 137, 1, 79, '#bb5280');
    tube(0, 1.5, 0, 134, 1, 76, '#49325e');
    const me = -23 + hit * 18 - attack * 4 - dodge * 23;
    const rival = 23 - attack * 17 + hit * 5;
    actor(me, 2, 1, 1.12, 0.93, 0, t, 0, guard ? 'block' : hit ? 'hit' : '');
    actor(rival, 2, 1, -1.12, 1.08, -1, t, 0, attack ? 'hit' : shield ? 'block' : '', s.boss);
    if (hit > 0.5 || attack > 0.5)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        glow(Math.cos(a) * 11, 34 + Math.sin(a) * 11, 13, 5, 1.6, 1.6, hit > 0.5 ? gold : cyan, 0, 0, a);
      }
    paint();
  };
}
