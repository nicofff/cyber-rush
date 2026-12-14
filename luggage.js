'use strict';
if (studio) {
  const { begin, paint, group, box, round, ball, tube, loop, glow, shadow, actor } = studio;
  const navy = '#202542',
    paper = '#e5ecff',
    aqua = '#44d3e0',
    berry = '#e74573';
  function gadget(item) {
    if (item === 'Partner' || item === 'Kid') {
      actor(0, -16, 0, 0.2, item === 'Kid' ? 0.51 : 0.65, item === 'Kid' ? 5 : 7, stageTime);
    } else if (item === 'Laptop' || item === 'Tablet') {
      const laptop = item === 'Laptop';
      if (laptop) {
        round(0, -7, 5, 36, 2, 22, paper);
        box(0, -5.7, 4, 30, 0.7, 11, navy);
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 10; i++) box(i * 2.9 - 13, -5.2, j * 3 + 1, 2, 0.4, 2, '#879ac5');
      }
      group(0, laptop ? 5 : 0, -5, -0.3, 0, 0, () => {
        round(0, 0, 0, 35, 24, 2, paper);
        round(0, 0, 1, 32, 21, 0.9, navy);
        glow(0, 0, 1.6, 30, 19, 0.3, '#318ad0');
        for (let i = 0; i < 3; i++) glow(-8, 5 - i * 4, 1.9, 9 + i * 2, 1, 0.4, i === 0 ? gold : cyan);
      });
    } else if (item === 'Console') {
      round(0, 0, 0, 35, 12, 24, paper);
      round(0, 0, 0, 36, 6, 25, navy);
      glow(6, 0, 13, 10, 1, 0.5, aqua);
      tube(0, 6, 0, 15, 2, 15, navy);
      tube(0, 7, 0, 6, 2, 6, berry);
    } else if (item === 'Gamepad') {
      round(0, 3, 0, 32, 12, 13, paper);
      for (const d of [-1, 1]) round(d * 13, -2, 2, 10, 18, 12, paper, -0.48, 0, d * 0.3);
      box(-10, 4, 7, 3, 9, 2, navy);
      box(-10, 4, 7, 9, 3, 2, navy);
      ball(10, 3, 7, 4, 4, 4, berry);
      ball(14, 6, 7, 4, 4, 4, aqua);
    } else if (item === 'Headphones') {
      loop(0, 2, 0, 32, 32, 28, '#af9cf8');
      box(0, -10, 0, 26, 7, 7, navy);
      for (const d of [-1, 1]) {
        tube(d * 13, -6, 0, 18, 8, 18, navy, 0, 0, Math.PI / 2);
        tube(d * 17, -6, 0, 15, 4, 15, aqua, 0, 0, Math.PI / 2);
      }
    } else if (item === 'Keyboard' || item === 'Router') {
      round(0, 0, 0, 43, 6, 19, navy);
      if (item === 'Router') {
        for (const d of [-1, 1]) round(d * 17, 8, -6, 2, 19, 2, paper, 0, 0, -d * 0.21);
        for (let i = -2; i <= 2; i++) glow(i * 5, 0, 10, 2, 2, 0.8, mint);
      } else
        for (let j = -1; j <= 1; j++)
          for (let i = -4; i <= 4; i++) box(i * 4.4, 3, j * 5, 3.8, 3, 4, i === -4 ? berry : paper);
    } else if (item === 'Camera') {
      round(0, 0, 0, 32, 19, 15, navy);
      box(0, 10, 0, 14, 5, 9, paper);
      for (let i = 0; i < 3; i++)
        tube(2, 0, 9 + i * 3, 17 - i * 4, 6, 17 - i * 4, [paper, navy, aqua][i], Math.PI / 2);
      glow(-11, 6, 8, 6, 3, 1, berry);
    } else if (item === 'Shoes') {
      for (const x of [-8, 8]) {
        round(x, -3, 0, 13, 11, 28, berry);
        round(x, -8, 0, 14, 4, 29, paper);
        round(x, 1, -8, 13, 12, 12, berry);
        for (let i = 0; i < 3; i++) box(x, 3, i * 3 - 2, 9, 1.6, 1.5, paper);
      }
    } else if (item === 'Watch') {
      round(0, 0, 0, 10, 3, 36, berry);
      round(0, 3, 0, 19, 6, 19, paper);
      round(0, 6, 0, 17, 2, 17, navy);
      loop(0, 7.2, 0, 12, 12, 8, mint, Math.PI / 2);
    } else if (item === 'Charger') {
      round(0, 1, 0, 19, 19, 16, paper);
      for (const x of [-5, 5]) box(x, 1, 11, 3, 2, 12, '#c1a970');
      box(0, 10.8, 0, 10, 1, 3, navy);
    } else {
      ball(0, 0, 0, 18, 13, 29, paper);
      box(0, 5, -5, 2, 5, 6, navy);
      loop(0, 0, -20, 18, 18, 8, navy, Math.PI / 2);
    }
  }
  studio.tray = (s) => {
    begin([0, 0, 640], [0, 0, 0], 0, 406, ['#151432', '#393064']);
    for (const [i, item] of s.items.entries()) {
      const [left, top] = cell(i),
        x = left + 43 - 320,
        y = 180 - top - 26;
      const active = s.cursor === i,
        done = s.done.includes(item);
      round(x, y - 8, -35, 88, 70, 6, done ? mint : active ? (s.bump > 0 ? pink : gold) : '#74659a');
      round(x, y - 8, -32, active ? 82 : 86, active ? 64 : 68, 5, done ? '#185161' : '#383263');
      group(
        x,
        y,
        0,
        0.51,
        -0.48 + (active && !reduceMotion.matches ? Math.sin(stageTime * 3) * 0.32 : 0),
        0,
        () => gadget(item),
        active ? 1.14 : 1,
      );
    }
    paint();
  };
}
