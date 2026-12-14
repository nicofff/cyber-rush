'use strict';
if (studio) {
  const {
    begin,
    paint,
    fog,
    project,
    group,
    box,
    round,
    ball,
    tube,
    gem,
    glow,
    orb,
    shadow,
    aircraft,
    skyline,
    palm,
  } = studio;
  const wheel = '#201e34',
    windowTint = '#213755',
    metal = '#c4d7ea';
  function vehicle(x, z, yaw, c, police = false, hero = false) {
    group(x, 0, z, 0, yaw, 0, () => {
      shadow(0, 1, 58, 86);
      round(0, 9, 0, 34, 11, 55, c);
      round(0, 12, 1, 34.5, 6, 52, c);
      round(0, 17, 1, 29, 12, 33, windowTint);
      round(0, 23, 2, 28, 3, 24, c);
      for (const sign of [-1, 1]) {
        round(sign * 14.4, 18, 1, 1.2, 10, 2, c);
        round(sign * 15, 17, 15, 2.5, 10, 3, c, -0.15);
        round(sign * 18, 15, -10, 5, 3, 5, c);
        for (const end of [-1, 1]) {
          tube(sign * 16, 6, end * 16, 12.6, 5, 12.6, wheel, 0, 0, Math.PI / 2);
          tube(sign * 18.65, 6, end * 16, 7.4, 0.7, 7.4, metal, 0, 0, Math.PI / 2);
        }
        glow(sign * 11, 11, 27.3, 10, 3.2, 1, '#ff1c45');
        glow(sign * 12, 11.5, 27.9, 6, 1, 0.3, '#ffb2a5');
        glow(sign * 11, 11, -27.3, 9, 3, 1, '#fff7ca');
        round(sign * 10, 4, 26, 5, 4, 5, wheel);
        if (police) glow(sign * 6, 26, 0, 11, 4, 5, Math.sin(stageTime * 21) * sign > 0 ? pink : cyan);
        if (hero && state.speed > 200) {
          const len = 10 + 5 * Math.sin(stageTime * 36 + sign);
          glow(sign * 10, 4, 29 + len / 2, 3, 2, len, cyan);
        }
      }
      round(0, 6, 27, 31, 3.2, 3, wheel);
      box(0, 9, 28, 9, 4, 1, metal);
      if (hero) {
        for (const d of [-10, 10]) box(d, 17, 23, 2, 6, 2, wheel);
        round(0, 20, 24, 35, 2, 6, wheel);
        for (const d of [-3, 3]) box(d, 24.6, 2, 3.5, 0.45, 22, wheel);
      }
    });
  }
  function freeway(s) {
    const offset = (s.x - 320) * 0.24;
    begin([offset, 119, 217], [offset * 0.6, 7, -137], 48, 320, ['#4142ac', '#fe7c94', '#ffd0a4', '#6d5280']);
    fog('#eb91ad', 590, 1580);
    orb(160, 106, -1390, 260, 260, 100, '#fff3a6');
    for (let j = -4; j <= 4; j++) gem(j * 340, -71, -1140, 660, 250 + ((j * j * 36) % 240), 430, '#544986');
    skyline(0, -910, -65, 1.8, 34);
    if (phase === 4)
      aircraft(Math.sin(stageTime * 0.25) * 360, 92 + Math.sin(stageTime * 0.5) * 14, -670, 2.6, 1.19);
    box(0, -4, -448, 352, 8, 1260, '#47455d');
    for (let j = 0; j < 23; j++) {
      const z = 139 - j * 53 + ((s.d * 1.25) % 53);
      for (const dx of [-74, 0, 74]) box(dx, 0.15, z, 2, 0.22, 26, '#f0e6cd');
    }
    for (const side of [-1, 1]) {
      box(side * 147, 0.2, -448, 3, 0.3, 1260, gold);
      box(side * 165, 6, -448, 17, 13, 1260, '#d9c7c7');
      for (let j = 0; j < 11; j++) {
        const section = j + Math.floor((s.d * 1.25) / 105);
        const z = 65 - section * 105 + s.d * 1.25;
        box(side * 165, 13, z, 16, 2, 48, '#eb5473');
        box(side * 156, 6, z, 1, 5, 48, '#eb5473');
        palm(side * 196, -9, z, 1.7, section + side);
        if (section % 2 === 0) {
          box(side * 150, 45, z, 2, 90, 2, windowTint);
          round(side * 143, 89, z, 16, 3, 4, windowTint);
          glow(side * 141, 87, z, 12, 2, 3, '#fff7c0');
        }
        const h = 70 + ((section * 37) % 83);
        box(side * 285, h / 2 - 12, z, 89, h, 96, section % 2 ? '#72518a' : '#514677');
        for (let k = 4; k < h - 14; k += 12) glow(side * 239, k, z, 1, 4, 80, k % 3 ? '#be7fb0' : '#ffdb96');
        if (difficulty === 2) {
          for (let k = 0; k < 4; k++)
            gem(
              side * (178 + k * 4),
              7,
              z + k * 6,
              18,
              32 + Math.sin(stageTime * 9 + k) * 15,
              17,
              k % 2 ? '#ff5f29' : '#ffbe2f',
            );
          for (let k = 0; k < 5; k++)
            gem(side * 182, 27 + k * 14, z + 14 + k * 5, 18 + k * 3, 25, 22, '#55445d');
        }
      }
    }
    for (const l of s.lights) {
      const z = (s.d - l.d) * 1.25;
      if (z < -730 || z > 150) continue;
      for (let x = -136; x < 147; x += 22) box(x, 0.35, z, 12, 0.4, 24, '#eee1ce');
      box(0, 0.4, z + 14, 293, 0.55, 3, '#fcf8e7');
      for (const side of [-1, 1]) {
        box(side * 145, 34, z, 3, 68, 3, wheel);
        round(side * 145, 63, z, 13, 27, 8, wheel);
        for (const d of [-6, 6])
          ball(
            side * 145,
            63 + d,
            z + 4,
            8,
            8,
            3,
            l.broken ? windowTint : d > 0 && !l.passed ? '#ff1737' : d < 0 && l.passed ? mint : '#484461',
          );
      }
      if (l.cop) vehicle(-178, z, 0.5, '#d9e4ff', true);
    }
    const arrows = [];
    for (const car of s.cars) {
      const pos = trafficPosition(car, s.d);
      if (car.hit || pos.gap > 700 || pos.gap < -100) continue;
      const x = pos.x - 320,
        z = -pos.gap * 1.25;
      if (car.type === 'crater') {
        tube(x, 0.65, z, 59, 1, 63, '#ed8057');
        tube(x, 1.35, z, 50, 1, 53, '#1a1428');
        for (let i = 0; i < 9; i++)
          gem(x + Math.cos(i * 2) * 27, 2, z + Math.sin(i * 2) * 28, 7, 6, 9, '#865160');
      } else if (car.type === 'works') {
        for (const side of [-1, 1]) box(x + side * 18, 12, z, 4, 24, 6, wheel);
        for (const y of [10, 21]) {
          box(x, y, z, 54, 7, 3, '#fc6329');
          for (let i = -2; i <= 2; i++) box(x + 10 * i, y, z + 2, 4, 7, 1, '#fff4d9', 0, 0, 0.4);
        }
      } else if (car.type === 'debris') {
        for (let i = -2; i <= 2; i++) gem(x + i * 8, 5, z + Math.sin(i * 2) * 12, 15, 11, 19, '#dd8263');
      } else {
        const tilt =
          car.type === 'wreck'
            ? 0.65
            : car.moving && pos.gap < 171 && pos.gap > 76
              ? Math.sign(car.from - car.lane) * 0.31
              : 0;
        vehicle(x, z, tilt, car.type === 'wreck' ? '#704957' : car.c, car.type === 'patrol');
        if (car.type === 'wreck')
          for (let i = 0; i < 5; i++) gem(x + 1.5 * i, 24 + i * 6, z - 8, 12 + i, 10 + i, 10, '#65546f');
        if (car.moving && pos.gap > 80 && pos.gap < 250) arrows.push([x, z, Math.sign(car.lane - car.from)]);
      }
    }
    vehicle(
      s.x - 320,
      0,
      s.spin > 0 ? s.spin * 10.47 : clamp((s.x - laneX(s.lane)) * 0.005, -0.31, 0.31),
      '#ffb415',
      false,
      true,
    );
    paint();
    for (const [x, z, dir] of arrows) {
      const [u, v] = project(x, 36, z);
      g.save();
      g.translate(u, v);
      g.scale(dir, 1);
      arrow(0, 0, gold);
      arrow(10, 0, white);
      g.restore();
    }
    const lines = broadcasts[difficulty];
    const message = lines[Math.floor(stageTime / 4) % lines.length];
    panel(503, 55, 125, 77, ink, '#7373ad', 1);
    label('FM   99.9', 565, 69, 10, cyan);
    message.forEach((line, i) => copy(line, 565, 88 + i * 16, 15));
  }
  studio.freeway = freeway;
}
