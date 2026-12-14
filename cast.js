'use strict';
if (studio) {
  const { group, box, round, ball, gem, tube, taper, loop, glow, shadow } = studio;
  const night = '#20213f',
    shoe = '#342236',
    shirt = '#e5f4ff',
    tie = '#ed3058';
  const skinTones = ['#ffc39c', '#b96b4a', '#ed986b', '#824734'];
  const outfits = ['#4bbda6', '#db618e', '#5753ad', '#fe9636'];
  function face(person, hero, zombie, boss, skin, hair, t) {
    const blink = Math.sin(t * 2.3 + person * 3) > 0.993;
    const glasses = hero || boss?.shield || person === 7;
    const tired = hero || zombie;
    round(0, 0, 0, 20, 20, 18, skin);
    for (const side of [-1, 1]) {
      ball(side * 10, 0, 0, 4.4, 6, 4.5, skin);
      round(side * 9.4, 5, -1, 2.8, 11, 15, hair);
      round(side * 9.8, 1.2, 5, 2.1, 5, 3, hair);
      if (hero) round(side * 10, 6, 1, 2.6, 1.3, 9, '#ced0dd');
      group(side * 4.65, 0, 9, 0, 0, 0, () => {
        if (glasses) round(0, 0.4, 0.48, 9.85, 7.4, 1.9, night);
        round(
          0,
          0.45,
          glasses ? 1.36 : 0.03,
          glasses ? 8.25 : 6.1,
          glasses ? 5.9 : 4.6,
          1,
          glasses ? '#b4d6e5' : shirt,
        );
        const front = glasses ? 2 : 0.7;
        round(0.15, 0, front, 2.15, blink ? 0.45 : 3.2, 0.7, zombie ? '#bb255a' : night);
        if (!blink) ball(0.65, 0.78, front + 0.34, 0.68, 0.75, 0.45, '#f5ffff');
        if (tired || blink)
          round(
            0,
            1.95,
            front + 0.23,
            glasses ? 8 : 6,
            blink ? 5 : 2.75,
            0.5,
            glasses ? '#8d9bb5' : skin,
            0,
            0,
            -side * 0.12,
          );
        round(
          0,
          glasses ? 5.3 : 3.4,
          1,
          6.7,
          1.45,
          1.4,
          hair,
          0,
          0,
          side * (boss ? 0.32 : hero ? -0.3 : 0.07),
        );
        if (hero) {
          round(0, -3.7, 0.31, 5, 0.76, 0.8, '#c87566', 0, 0, side * 0.07);
          round(-2.5, 1.2, 2.62, 0.64, 3, 0.23, '#d9faff', 0, 0, -0.45);
        }
      });
      if (glasses) box(side * 9.5, 1.1, 4, 1.3, 1.7, 12, night);
    }
    if (glasses) round(0, 1, 10.1, 3.1, 1.4, 1.1, night);
    round(0, -1.9, 10, 3.25, 3.3, 3.3, zombie ? '#6aa789' : '#de825d');
    round(0, 5, -6, 20.6, 11, 9, hair);
    if (hero) {
      ball(-4, 10, -2, 13, 3.5, 13, hair);
      for (let i = 0; i < 4; i++)
        round(-8 + i * 2, 10.6 + i * 0.14, 1, 2, 1.2, 11 - i * 1.3, hair, -0.06, -0.45, 0);
      round(0, -6.3, 9.25, 6, 1.4, 1, shoe, 0, 0, -0.12);
      for (let i = 0; i < 9; i++)
        round(((i % 5) - 2) * 2.55, -7.7 - Math.floor(i / 5), 8.92, 0.45, 0.95, 0.53, '#955e59', 0, 0, 0.24);
      for (const y of [7.5, 8.7]) round(3, y, 8.96, 6, 0.32, 0.35, '#da9276');
    } else {
      round(0, 9.7, -0.6, 21, 6, 20, hair);
      for (let i = 0; i < 4; i++) round(-7 + i * 4.7, 10.5, 5, 6, 6 + (i % 2) * 2, 10, hair, -0.13, 0, 0.33);
      round(0, -5.8, 9.1, 6, zombie ? 4 : 1.7, 1, shoe);
      if (zombie) box(0, -4.6, 9.7, 4, 1, 0.3, shirt);
    }
    if (boss?.name === 'ARMY CHIEF') {
      round(0, 12, 0, 24, 6, 22, boss.shirt);
      round(0, 9, 9, 19, 1.2, 9, night);
      round(0, 9.7, 0, 23, 1, 22, night);
      box(0, 11, 10.7, 5, 2.8, 1, '#ffba3a');
    }
  }
  function suitcase(x, y, z) {
    group(x, y, z, 0, 0, -0.15, () => {
      round(0, -8, 0, 8, 12, 17, '#dc5831');
      round(0, -8, 0, 8.5, 10.6, 15.6, '#ff9b18');
      for (const side of [-1, 1]) {
        round(0, -8, side * 5, 8.8, 12.4, 1.5, shoe);
        round(0, -1, side * 2.8, 1.4, 4, 1.3, night);
      }
      round(0, 1, 0, 1.5, 1.4, 7, night);
      round(4.45, -6, 0, 0.45, 3.1, 5, shirt, 0.25);
    });
  }
  function actor(x, y, z, yaw, scale, person, t, stride = 0, pose = '', boss = null) {
    const hero = person === 0,
      zombie = person > 0 && person < 5;
    const skin = zombie ? '#87d6ac' : skinTones[Math.abs(person) % 4];
    const hair = hero ? '#54485a' : (boss?.hair ?? ['#47334d', '#28203c', '#ab4a2f', '#633755'][person % 4]);
    const coat = hero ? shirt : (boss?.shirt ?? (zombie ? '#9eb4c9' : outfits[person % 4]));
    const pants = hero ? '#27416b' : night;
    const run = pose === 'run',
      step = Math.sin(stride),
      swing = run ? 1 : stride ? 0.68 : 0;
    const lift = Math.abs(step) * swing * 2 + (stride ? 0 : Math.sin(t * 3) * 0.24);
    const guard = pose === 'block',
      hit = pose === 'hit';
    group(
      x,
      y,
      z,
      0,
      yaw,
      0,
      () => {
        if (pose !== 'anchor' && pose !== 'relax') shadow(0, 1, 42, 27);
        if (pose !== 'anchor')
          for (const side of [-1, 1]) {
            const a = pose === 'relax' ? -0.44 : side * step * swing;
            group(side * 4.3, 19 + lift, 0, -a * 0.91 - (guard ? 0.25 : 0), 0, side * 0.08, () => {
              round(0, -5, 0, 7.4, 12, 8, pants);
              group(0, -10, 0, 0.16 + Math.max(0, -a) * 0.75, 0, 0, () => {
                round(0, -3.3, 0, 6.6, 9, 7.5, pants);
                round(0, -7, 1.6, 7.9, 4.8, 12, shoe);
                round(0, -8.9, 1.6, 8, 0.95, 12.2, hero ? '#cb844e' : night);
              });
            });
          }
        group(
          0,
          19 + lift,
          0,
          run ? 0.24 : guard ? 0.25 : hit ? 0.18 : 0.04,
          hit ? 0.33 : 0,
          -step * swing * 0.07,
          () => {
            round(0, 0, 0, 16.5, 6, 11, pants);
            round(0, 10, 0, 18, 19, 12, coat);
            round(0, 2, 0, 17.4, 2.3, 12, shoe);
            box(0, 2, 6.2, 4, 2.3, 0.8, '#d5a45c');
            round(0, 19, 0, 9, 5, 9, skin);
            for (const side of [-1, 1]) {
              round(side * 3.6, 18, 4.2, 7, 4, 5, shirt, 0, 0, side * 0.52);
              const punch = hit && side === 1,
                phone = pose === 'phone' && side === 1,
                rest = pose === 'relax';
              const angle = rest
                ? -2.68
                : phone
                  ? -0.21
                  : punch
                    ? -1.5
                    : guard
                      ? -1.15
                      : zombie
                        ? -1.42
                        : side * step * swing * 0.98;
              group(side * 10.5, 16, 0, angle, 0, side * (guard ? 0.34 : 0.16), () => {
                round(0, -4, 0, 6.4, 10.6, 8, coat);
                round(0, -8, 0, 6.6, 2.7, 8.1, shirt);
                group(
                  0,
                  -9,
                  0,
                  rest
                    ? -1.34
                    : phone
                      ? -1.27
                      : punch
                        ? -0.1
                        : guard
                          ? -1.18
                          : run
                            ? side === 1
                              ? -0.28
                              : -1.02
                            : -0.34,
                  0,
                  0,
                  () => {
                    round(0, -3, 0, 5.4, 8.5, 6.5, boss ? coat : skin);
                    if (side === -1 && hero) {
                      tube(0, -5.4, 0, 6.6, 2, 7, night);
                      box(-3.3, -5.4, 0, 0.8, 3, 3, '#58c9df');
                    }
                    round(0, -8, 0, 6.7, 6.5, 7, skin);
                    ball(-side * 2.8, -7, 2.1, 3.5, 4, 3.2, skin);
                    if (phone)
                      group(0, -8, 1, 1.27, -0.95, 0, () => {
                        round(0, 5, 1, 7.7, 13, 1.4, '#464872');
                        round(0, 5, 1.74, 7.3, 12.7, 0.66, '#242340');
                        for (let i = 0; i < 3; i++)
                          ball(
                            -2 + (i % 2) * 1.7,
                            10 - Math.floor(i / 2) * 1.7,
                            2.24,
                            1.4,
                            1.4,
                            0.8,
                            '#646998',
                          );
                      });
                    if (run && side === 1) group(2, -9, 0, -angle + 0.1, 0, 0, () => suitcase(0, 0, 0));
                  },
                );
              });
            }
            if (hero || boss || zombie) {
              const c = hero
                ? tie
                : boss?.name === 'THE PRESIDENT'
                  ? '#64cfff'
                  : boss
                    ? '#f2b743'
                    : '#804579';
              round(0, 16, 6.7, 3.7, 3.6, 2, c, 0, 0, 0.77);
              group(0, 15, 7, run ? -0.42 : 0, 0, run ? -0.95 + step * 0.28 : 0.08, () => {
                round(0, -5, 0, 3, 10.5, 1.4, c);
                box(0, -10, 0, 2.4, 2.4, 1.4, c, 0, 0, 0.78);
              });
              if (boss?.name === 'ARMY CHIEF') {
                for (let i = 0; i < 3; i++) {
                  box(4 + i * 1.5, 13, 6.3, 1.4, 2.5, 1, [pink, cyan, shirt][i]);
                  ball(4 + i * 1.5, 11.3, 6.9, 1.5, 1.5, 1, gold);
                }
              } else if (boss?.name === 'THE PRESIDENT') {
                box(0, 10, 8, 5.4, 18, 1, shirt, 0, 0, -0.71);
                box(0, 10, 8.7, 3.6, 18, 1, '#e84d68', 0, 0, -0.71);
                tube(5, 13, 9, 4, 1, 4, gold, Math.PI / 2);
              } else if (hero) {
                round(5.8, 10.4, 6.35, 4.8, 6.2, 0.7, '#83a6c4');
                box(5.8, 10.7, 6.8, 4, 4.2, 0.6, shirt);
                box(5.8, 12, 7.2, 4, 1.2, 0.4, '#40abbd');
              }
            }
            group(
              0,
              30,
              1,
              run ? -0.34 : -0.1 + Math.sin(t * 2) * 0.035,
              -Math.sin(t * 1.7) * 0.09,
              hero ? -0.05 : 0.02,
              () => face(person, hero, zombie, boss, skin, hair, t),
            );
          },
        );
      },
      scale,
    );
  }
  Object.assign(studio, { actor, suitcase });
}
