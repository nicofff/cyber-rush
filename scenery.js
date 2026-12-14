'use strict';
if (studio) {
  const { begin, paint, group, box, round, ball, gem, tube, taper, glow, orb, shadow, actor } = studio;
  function palm(x, y, z, scale, rotation = 0) {
    group(
      x,
      y,
      z,
      0,
      rotation,
      0,
      () => {
        for (let i = 0; i < 8; i++)
          tube(
            i * i * 0.085,
            i * 5.5 + 3,
            0,
            5 - i * 0.25,
            6.2,
            5 - i * 0.25,
            i % 2 ? '#824250' : '#a85748',
            0,
            0,
            -0.03 * i,
          );
        for (let i = 0; i < 10; i++) {
          const c = ['#118d79', '#27776e', '#26b789', '#145f65'][i % 4];
          group(5, 45, 0, 0, i * 2.4, 0, () => {
            const slope = i % 2 ? 0.18 : 0.72;
            group(0, 0, 0, slope, 0, 0, () => {
              gem(0, 0, 9, 11, 3.6, 25, c);
              group(0, 0, 16, 0.62, 0, 0, () => gem(0, 0, 6, 8, 2, 18, c));
            });
          });
        }
        for (let i = 0; i < 3; i++) ball(4 + i * 2, 42, 2, 4, 5, 4, '#613347');
      },
      scale,
    );
  }
  function aircraft(x, y, z, scale, yaw) {
    group(
      x,
      y,
      z,
      0.09,
      yaw,
      -0.19,
      () => {
        ball(0, 0, 0, 8, 8, 63, '#e6f5ff');
        ball(0, 1, 23, 5.8, 4.6, 11, '#173153');
        round(0, 5, -24, 2, 14, 9, '#ff4c60', -0.4);
        for (const side of [-1, 1]) {
          round(side * 15, 0, -1, 34, 1.5, 9, '#abccdd', 0, side * 0.4);
          round(side * 11, -3.5, 4, 5, 5, 12, '#f43d54');
          ball(side * 11, -3.5, 9, 4, 4, 2, '#30243e');
          round(side * 7, 2, -24, 16, 1.2, 5, '#ff4c60', 0, side * 0.33);
          for (let i = -3; i <= 4; i++) box(side * 3.86, 1, i * 3, 0.4, 1, 1.4, '#385292');
        }
      },
      scale,
    );
  }
  function skyline(x, z, base, scale, count = 20) {
    group(
      x,
      base,
      z,
      0,
      0,
      0,
      () => {
        for (let i = 0; i < count; i++) {
          const h = 34 + ((i * 83 + i * i * 9) % 83),
            left = (i - count / 2) * 30;
          const c = ['#554576', '#484478', '#74507d', '#343e6a'][i % 4];
          box(left, h / 2, 0, 29, h, 36, c);
          box(left, h, 0, 20, 6, 20, c);
          if (i % 4 === 1) box(left, h + 10, 0, 1, 27, 1, c);
          for (let j = 0; j < 4; j++) {
            const y = h - 6 - j * 9;
            glow(left, y, 18.2, 21, 2, 1, (j + i) % 3 ? '#94669a' : '#ffc999');
          }
        }
      },
      scale,
    );
  }
  function clouds(t, z) {
    for (let i = 0; i < 10; i++) {
      const x = -260 + i * 54 + Math.sin(t * 0.23 + i) * 8,
        y = 58 + ((i * 63) % 60);
      for (let j = 0; j < 3; j++)
        gem(x + j * 10, y + (j % 2) * 4, z, 38 - j * 3, 10 + 7 * (j % 2), 15, '#fff3eb');
    }
  }
  function title(t) {
    const ratio = innerWidth / innerHeight;
    const narrow = ratio <= 1.1;
    const x = narrow ? 0 : 19 * ratio;
    const height = narrow ? Math.max(155, 83 / ratio) : 96;
    begin(
      [0, 29, 135],
      [0, narrow ? 35 : 36, 0],
      (Math.atan(height / 270) * 360) / Math.PI,
      114,
      ['#4636a2', '#dc68aa', '#ffb799', '#ffddba'],
      ratio,
    );
    orb(94, 60, -171, 95, 95, 10, '#ffdd9a');
    clouds(t, -210);
    skyline(-50, -160, -66, 1.05);
    box(0, -2, 32, 650, 4, 155, '#454670');
    for (let i = -5; i < 6; i++) {
      const xx = i * 42 + ((t * 33) % 42);
      box(xx, 0, -38, 40, 6, 7, '#6d5a88');
      glow(xx, 2.5, -34, 34, 0.6, 0.6, '#ff9eac');
      for (const z of [8, 31]) box(xx, 0.1, z, 23, 0.2, 1.5, '#ded1e6');
    }
    for (let i = -3; i <= 3; i++) palm(i * 60 + 16, 0, -49, 1.25 + (i % 2) * 0.35, i * 9);
    aircraft(24 - ((t * 16) % 245), 103 + Math.cos(t * 0.25) * 4, -100, 0.88, -1.14);
    actor(x, 0, 0, -0.52, 1.14, 0, t, t * 6 + 1, 'run');
    for (let i = 0; i < 10; i++) {
      const k = (i * 7.29 + t * 2.8) % 51;
      group(
        x + 13 + k,
        13 + ((i * 13) % 48) + 4 * Math.sin(t + i),
        i % 2 ? 17 : -18,
        t * 0.63 + i,
        i * 2,
        0.4 * Math.sin(i + t),
        () => {
          box(0, 0, 0, 10, 5, 0.16, '#fff8e8');
          box(0, 1.7, 0.12, 10, 1.4, 0.12, i % 2 ? '#f0475b' : '#1399cc');
          for (let j = 0; j < 4; j++) box(2 + j * 0.58, -0.8, 0.12, 0.24, 2, 0.1, '#41355a');
        },
      );
    }
    paint(null);
  }
  Object.assign(studio, { palm, aircraft, skyline, clouds, title });
}
