'use strict';
if (studio) {
  const {
    begin,
    paint,
    group,
    box,
    round,
    tube,
    ball,
    gem,
    orb,
    glow,
    actor,
    plant,
    skyline,
    palm,
    clouds,
    shadow,
  } = studio;
  const navy = '#24223d',
    paper = '#fff7e7',
    red = '#e2384c';
  function caseScene(time) {
    round(31, 43, 91, 186, 151, 14, navy);
    round(30, 45, 100, 181, 146, 11, red);
    box(30, 26, 107, 158, 86, 4, '#5b2336');
    for (let i = 0; i < 3; i++) {
      const k = clamp((time - 0.06 - 0.3 * i) / 0.49, 0, 1);
      const shift = (1 - k) ** 2;
      group(
        15 + i * 17 - (145 - i * 55) * shift,
        36 - i * 10 - 235 * shift + 14 * Math.sin(k * Math.PI),
        113 + i * 2,
        0,
        shift * 1.35,
        (1 - i) * 0.13,
        () => {
          box(0, 0, 0, 76, 34, 1, paper);
          box(0, 13, 0.7, 76, 8, 1, ['#3e659f', '#f34840', '#188794'][i]);
          for (let d = 0; d < 6; d++) box(23 + d * 2, -4, 1, 1, 17, 1, navy);
          for (let d = 0; d < 3; d++) box(-14, 4 - d * 6, 1, 36 - 5 * d, 2, 1, navy);
        },
      );
    }
    const angle = (1 - clamp((time - 1.23) / 0.5, 0, 1) ** 2) * 1.42;
    group(-47, 26, 125, 0, -angle, 0, () => {
      for (const sign of [-1, 1]) {
        round(77, sign * 41, 0, 158, 5, 5, red);
        round(77 + sign * 77, 0, 0, 5, 86, 5, red);
      }
      round(151, 0, 4, 9, 14, 5, '#eab864');
      for (const k of [116, 125]) box(k, 0, 3, 3, 83, 1, '#a4e5f4', 0, 0, -0.24);
    });
    for (const sign of [-1, 1]) tube(-47, 26 + sign * 22, 125, 9, 14, 9, '#8a86a1');
  }
  studio.story = (scene, time) => {
    const home = scene === 3;
    begin([0, 0, 640], [0, 0, 0], 0, 430, ['#5248a6', '#fe879d', '#ffc783']);
    skyline(0, -360, -150, 1.94);
    for (let x = -318; x < 325; x += 104) box(x, 25, -197, 8, 342, 9, navy);
    box(0, 4, -195, 665, 8, 9, navy);
    box(0, -192, 0, 690, 42, 560, '#644966');
    if (home) {
      box(45, 0, -170, 451, 394, 25, '#637696');
      for (let x = -167; x < 261; x += 47) box(x, 0, -156, 2, 400, 1, '#42597a');
      plant(263, -70, 5, -171);
      for (const y of [-136, -99]) {
        round(130, y, 0, 120, 34, 66, y === -136 ? '#007795' : '#ff8b40');
        for (const dx of [-31, 31]) box(130 + dx, y, 34, 8, 34, 2, navy);
      }
      caseScene(time);
      actor(-208, -207, 50, 0.57, 5.9, 0, time, 0);
      actor(205, -211, 78, -0.59, 4.96, 7, time, 0);
    } else {
      const left = scene === 1;
      const hero = left ? -190 : 194;
      const yaw = left ? 0.71 : -0.69;
      actor(hero, -242, 48, yaw, 6.55, 0, time, 0, left ? 'phone' : '');
      if (left) {
        plant(156, -56, 6, -170);
      } else {
        const tv = scene === 2;
        const x = tv ? -99 : -118;
        box(x, -74, 4, 21, 117, 16, navy);
        round(x, tv ? 61 : 28, 16, tv ? 430 : 360, tv ? 208 : 197, 22, navy);
        round(x, tv ? 61 : 28, 29, tv ? 410 : 340, tv ? 190 : 177, 4, '#363d7b');
        if (tv) {
          for (let i = -3; i <= 3; i++) box(-99 + i * 55, 53, 34, 53, 168, 3, i % 2 ? '#3b5ab6' : '#346aca');
          actor(-112, -91, 77, 0.1, 3.55, 7, time, 0, 'anchor');
        }
        box(0, -128, 36, 680, 27, 241, '#ba705c');
        round(-107, -108, 123, 206, 18, 65, navy);
        for (let i = 0; i < 14; i++) box(-200 + i * 14, -98, 141, 10, 6, 13, paper);
        tube(57, -83, 105, 54, 64, 54, '#63a3b1');
        tube(57, -50, 105, 46, 2, 46, '#552941');
      }
    }
    paint();
    if (home) {
      label('BREAK GLASS IN CASE OF', 350, 82, 7, white);
      label('CYBER EMERGENCY', 350, 98, 10, white);
    }
  };
  function ship(x, z, dir, t) {
    const impact = Math.max(t - 1.65, 0);
    group(x, 5 + Math.sin(t * 3 + dir), z, 0, dir * 0.16, dir * Math.min(0.45, impact * 0.27), () => {
      round(0, 1, 0, 96, 15, 27, navy);
      box(0, -3, 0, 95, 4, 27, red);
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++)
          box(
            (i - 2) * 14 + dir * 7,
            11 + j * 8,
            0,
            13,
            7,
            22,
            [red, '#24789c', '#ff9a54', '#32607b'][(i + j) % 4],
          );
      round(-dir * 33, 18, 0, 19, 23, 22, paper);
      box(-dir * 33, 24, 11, 17, 4, 2, navy);
      tube(-dir * 34, 33, 0, 6, 11, 6, red);
    });
  }
  studio.island = (t) => {
    begin([0, 62, 210], [0, 33, 0], 37, 258, ['#8763ce', '#ff8294', '#ffcb9b', '#ffd9b8']);
    orb(-88, 65, -408, 117, 117, 20, '#ffefaa');
    clouds(t, -370);
    box(0, -4, -265, 1200, 7, 960, '#208faf');
    for (let j = 0; j < 120; j++) {
      const x = ((j * 137) % 490) - 245;
      const z = 54 - ((j * 129) % 440);
      glow(x, 0, z, 7 + Math.sin(t * 2 + j) * 5, 0.45, 1.2, j % 3 ? '#72d9d9' : '#ffdebe');
    }
    ball(59, -10, 47, 355, 34, 194, '#fcbe79');
    for (let i = 0; i < 7; i++) gem(155 + i * 9, 4, -224 + i * 4, 74, 54 + (i % 3) * 21, 61, '#496985');
    const impact = Math.max(t - 1.65, 0);
    if (difficulty === 1) {
      const gap = Math.max(1.65 - t, 0) * 42;
      for (const d of [-1, 1]) ship(-91 - d * (46 + gap), -142, d, t);
      if (impact > 0)
        for (let i = 0; i < 16; i++) {
          const p = Math.min(1, impact * (1 + (i % 4) * 0.19));
          gem(
            -91 + Math.cos(i * 16) * p * 29,
            10 + Math.sin(p * 3.14) * (35 + (i % 3) * 10),
            -127 + i,
            7,
            11,
            6,
            i % 2 ? '#fff9da' : '#7cdde1',
          );
        }
    }
    if (difficulty === 2 && t > 0.43) {
      const k = Math.min(1, (t - 0.43) * 0.8);
      orb(-112, 4, -241, 145 * k, 60 * k, 36, '#ffae62');
      for (let i = 0; i < 9; i++)
        gem(-112 + Math.sin(i) * 6, i * 11 * k, -220, 41 * k, 39 * k, 45 * k, i % 2 ? '#ed6e4b' : '#ba575a');
      for (let i = 0; i < 30; i++) {
        const a = i * 2.4,
          d = (i % 4) * 16;
        const r = (41 + (i % 5) * 5) * k;
        gem(
          -112 + d * Math.sin(a) * k,
          88 * k + (i % 3) * 13 * k,
          -225 + d * Math.cos(a),
          r,
          r * 0.8,
          r,
          i % 3 === 1 ? '#ff9e43' : '#bd4962',
        );
      }
    }
    palm(-7, 4, 35, 2.08, 0.5);
    palm(111, 3, 33, 2.55, 3.4);
    palm(-127, 1, 65, 1.45, -1);
    group(52, 0, 35, 0.045 * Math.sin(t * 2), 0, 0, () => {
      for (let j = -9; j <= 9; j++) {
        const h = 17 + j * j * 0.39;
        round(j * 6, h, 0, 8, 4, 32, j % 3 ? '#f36842' : paper, 0, 0, j * 0.13);
      }
      group(-33, 32, 4, -0.37, 0.04, -1.4, () => actor(0, 0, 0, 0, 1.1, 0, t, 0, 'relax'));
    });
    for (const x of [6, 101]) plant(x, 62, 0.78, 5);
    paint(sea);
  };
}
