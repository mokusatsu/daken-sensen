"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const gate = battleArt.fieldLayout.forts[0], fortScale = 2.11, threshold = 22.6;
  const setback = threshold * fortScale, grade = 35, axis = (heading + 90) % 360;
  const sides = [-1, 1];
  const site = ([u, v, ...rest]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin, ...rest];
  const fortGround = ([x, y]) => [gate + (y - threshold) * fortScale, -x * fortScale];
  const area = (material, points, edge = 5, level = grade) =>
    ({shape: "area", material, points: points.map(site), edge, level});
  const line = (material, points, width, edge = 4, level = grade) =>
    ({shape: "line", material, points: points.map(site), width, edge, level});
  const prop = (label, parts, placements) => ({label, parts, at: placements.map(site)});
  const run = (label, parts, span, path) => ({label, parts, span, runs: [path.map(site)]});

  const box = (x, y, z, w, d, h, m) => `b ${x} ${y} ${z} ${w} ${d} ${h} .06 ${m}`;
  const ell = (x, y, z, w, d, h, m) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${m}`;
  const taper = (x, y, z, h, w, tip, d, m) => `t ${x} ${y} ${z} ${h} ${w} ${tip} ${d} ${m}`;
  const rod = (a, b, r, m) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${m}`;
  const hoop = (x, y, z, r, t, plane, m) => `r ${x} ${y} ${z} ${r} ${t} ${plane} ${m}`;

  function archedRoof() {
    const panels = [];
    for (let x = 5; x <= 35; x++) for (let z = 0; z <= 33; z++) {
      const horizontal = (x - 20) / 15, vertical = (z - 7) / 26;
      const radius = Math.hypot(horizontal, vertical);
      if (radius > 1.017 || radius < .81) continue;
      const sideGlass = horizontal < -.72 && z < 24;
      const sections = sideGlass ? [[-29,-23], [8,18]] : [[-29,18]];
      for (const [from, to] of sections) {
        panels.push(box(x, (from + to) / 2, z, .5, (to - from) / 2, .5, radius < .91 ? "steel" : "ice"));
        for (const y of [-26,-20,-14,-8,-2,4,10,16,18])
          if (radius > .96 && y >= from && y <= to)
            panels.push(box(x, y, z, .5, .5, .5, y === 18 ? "foam" : "sky"));
      }
    }
    return panels;
  }

  // 入口の鉄骨廊下と外階段。銀色の屋根が左右に巻き込み、長辺の上段にはガラスが続く。
  const letters = ["111100111001111", "100100100100111", "111101101101111",
    "111100111001111", "111100111001111"];
  const wallName = letters.flatMap((glyph, i) => [...glyph].flatMap((bit, n) =>
    bit === "1" ? [box(11 + 4 * i + n % 3, 18.62, 22.6 - Math.floor(n / 3), .54, .61, .54, "iv")] : []));
  const endWall = [
    box(20.6, -7.1, .78, 11.25, 22.2, .8, "ash"),
    box(21.1, 17.17, .66, 11.88, 1.33, .69, "ash"),
    box(21.3, -7.1, 12.12, 10.64, 21.5, 11.8, "clay"),
    box(21.1, 16.25, 12.22, 11.78, 2.1, 12.1, "clay"),
    ...Array.from({length: 7}, (_, row) => {
      const z = 2.5 + 3.37 * row;
      return [
        rod([9.6, 18.18, z], [32.7, 18.18, z], .55, "tan"),
        ...[14.3 + row % 2 * 4.2, 24.2 + row % 2 * 4.2].map(x =>
          rod([x, 18.18, z], [x, 18.18, Math.min(24.17, z + 3.37)], .55, "tan")),
      ];
    }).flat(),
    ...wallName,
    rod([14, 18.5, 5.55], [26.4, 18.5, 5.55], .52, "tea"),
  ];
  const glassWall = [
    box(8.92, -8.9, 7.04, .64, 17.2, 5.72, "deep"),
    box(8.9, -8.9, 17.48, .66, 17.15, 4.75, "sea"),
    box(8.8, -8.9, 13.04, .73, 17.35, .81, "clay"),
    ...[-24, -19, -14, -9, -4, 1, 6].flatMap(y => [
      rod([8.18, y, 1.7], [8.18, y, 12.55], .62, "ash"),
      rod([8.11, y, 13.9], [8.11, y, 22.15], .55, "foam"),
    ]),
    ...[3.1, 8, 12.3, 16.8, 21.9].map(z => rod([8.05, -25.5, z], [8.05, 7.8, z], .57, "ash")),
    box(8.03, 4.2, 5.63, .85, 4.2, 4.91, "ink"),
    ...[.02, 4.2, 8.4].map(y => rod([7.12, y, .7], [7.12, y, 10.2], .64, "foam")),
    rod([7.14, -.24, 10.4], [7.14, 8.7, 10.4], .66, "foam"),
    rod([7.1, 2.5, 4.51], [7.1, 5.87, 4.51], .58, "ash"),
  ];
  const porchDeck = [
    box(0, 12.8, .4, 6.7, 8.95, .55, "slate"),
    box(0, -5.1, .44, 6.7, 12, .56, "slate"),
    box(0, 20.9, .59, 5.96, 1.06, .56, "ash"),
    box(-2, -4.85, 13.5, 7.2, 23.6, .96, "slate"),
    ...[-28, -16, -2, 10.75, 18.7].flatMap(y =>
      sides.flatMap(s => {
        const x = s * 6.25;
        return [
          box(x, y, 1.36, 1.96, 1.94, 1.41, "ash"),
          box(x, y, 7.44, 1.12, 1.22, 6.29, "tea"),
          rod([x, y, 10], [x - s * 2.24, y, 13.5], .72, "wood"),
        ];
      })),
    ...sides.flatMap(s => [
      box(s * 6.25, -5.4, 13.18, 1.06, 24.4, 1.2, "wood"),
      rod([s * -6.25, 18.7, 9.9], [s * 6.25, 18.7, 13.72], .67, "tea"),
      rod([s * 6.1, -29, 17.35], [s * 6.1, 18.2, 17.35], .62, "clay"),
      ...[-29, -23, -17, -11, -5, 1, 7, 13, 18].map(y => rod([s * 6.1, y, 14.22], [s * 6.1, y, 17.35], .55, "tea")),
    ]),
    rod([-6.3, 18.4, 17.33], [6.21, 18.4, 17.33], .61, "clay"),
    rod([-6.3, 18.66, 14.08], [6.21, 18.66, 14.08], .87, "tea"),
    ...[-3.2, 0, 3.2].map(x => rod([x, 18.4, 14.5], [x, 18.4, 17.34], .52, "tea")),
    rod([0, 10.7, 13.2], [0, 10.7, 10.85], .88, "deep"),
  ];
  function flight(x, fromY, fromZ, endY, endZ) {
    const at = (side, t, rise = 0) => [x + side, fromY + (endY - fromY) * t, fromZ + (endZ - fromZ) * t + rise];
    return [
      ...Array.from({length: 7}, (_, i) => {
        const [tx, y, z] = at(0, i / 6);
        return box(tx, y, z - .25, 2.75, .91, .75, "steel");
      }),
      ...[-2.65, 2.65].flatMap(side => [
        rod(at(side, 0, -.7), at(side, 1, -.7), .82, "slate"),
        rod(at(side, 0, 3.01), at(side, 1, 3.01), .67, "tea"),
        ...[0, .5, 1].map(t => rod(at(side, t), at(side, t, 3), .6, "tea")),
      ]),
    ];
  }
  const stairs = [
    ...flight(-15.3, 11.4, 1, 1.62, 6.72),
    ...flight(-9.62, 1.62, 7.02, 11.5, 13.49),
    box(-12.43, .58, 6.58, 5.86, 1.78, .83, "steel"),
    rod([-18.22, -1.12, 9.54], [-6.64, -1.12, 9.54], .65, "tea"),
    ...[-17.58, -7.11].flatMap(x => [
      box(x, -.2, 1, 1.28, 1.5, 1.03, "ash"),
      rod([x, -.2, 1.1], [x, -.2, 9.57], .86, "slate"),
    ]),
    box(-8.78, 12.03, 13.54, 3.56, 1.5, .86, "steel"),
    box(-4.27, -18.7, 18.2, 3.7, 3.25, 7.2, "clay"),
    box(-4.27, -18.7, 25.66, 3.85, 3.38, .6, "tea"),
  ];
  const fort = [...endWall, ...glassWall, ...archedRoof(), ...porchDeck, ...stairs];
  const fortColors = {
    iv: ["#b5b3aa", "#dedbd1", "#fff8e9"], ash: ["#848883", "#acada4", "#d6d4c9"],
    ink: ["#18262b", "#26393d", "#455c60"], steel: ["#81908f", "#a4afac", "#b8c3bf"],
    foam: ["#adbebb", "#d0dad5", "#e2e6dc"], tea: ["#6e4431", "#a16747", "#ba8159"],
    wood: ["#53362b", "#804b34", "#ae7150"], clay: ["#a55730", "#bd7145", "#d68d5e"],
    slate: ["#374248", "#5c656b", "#829192"], deep: ["#263b40", "#3d5459", "#5d7070"],
    sea: ["#354c55", "#607b7c", "#8b9b92"], ice: ["#91a09c", "#a7b6b1", "#bfcac3"],
    sky: ["#9caaa6", "#b0bdb7", "#c6d1c7"], tan: ["#8b4f33", "#9e5f3d", "#b27149"],
  };

  function gable(length, depth, eave, rise, material) {
    return Array.from({length: rise + 1}, (_, i) =>
      box(0, 0, eave + i, length, Math.max(.6, depth * (1 - i / rise)), .61, i === 0 ? "deep" : material));
  }

  function castShed(roof, walls) {
    const eave = 14, rise = 9;
    const columns = [-29, -19, -9, 1, 11, 21, 31];
    return [
      box(0, 0, .65, 33, 12, .67, "slate"),
      box(0, 0, 1.52, 32.6, 10.65, .54, "deep"),
      box(0, -10.6, 7.25, 32.4, .86, 5.83, "ink"),
      ...columns.flatMap(x => sides.flatMap(s => [
        box(x, s * 10.55, 1.37, 1.38, 1.39, 1.16, "ash"),
        rod([x, s * 10.6, 1.3], [x, s * 10.6, eave], .82, "tea"),
        rod([x - 3.8, s * 10.55, 13.1], [x, s * 10.55, 8.9], .62, "clay"),
      ])),
      ...sides.flatMap(s => [
        box(0, s * 10.68, 12.7, 33, .8, 1.7, walls),
        rod([-33, s * 11.85, eave], [33, s * 11.85, eave], .68, "tea"),
        ...columns.map(x => rod([x - 1.6, s * 11.2, 14.45], [x - 1.6, 0, 23.58], .58, walls)),
      ]),
      ...gable(33.2, 12.35, eave, rise, roof),
      rod([-33, 0, 23.51], [33, 0, 23.51], .73, walls),
      ...[-32.85, 32.85].flatMap(x => [
        rod([x, -11.95, eave], [x, 11.96, eave], .8, "wood"),
        ...sides.flatMap(s => [
          rod([x, s * 11.95, eave], [x, 0, eave + rise], .86, "tea"),
          rod([x, s * 8, eave], [x, s * 4.5, 19.7], .63, "clay"),
          rod([x, s * 4.5, 19.7], [x, s * 2.1, eave], .61, "tea"),
        ]),
      ]),
      ...[[-24,-5.1,-13], [-7,8.2,4], [14,-7.4,24]].flatMap(([x, y, end]) => {
        const z = eave + rise * (1 - Math.abs(y) / 12.35) + .58;
        return [rod([x, y, z], [end, y, z], 1.03, walls)];
      }),
    ];
  }

  function blastFurnace(shell, brace) {
    const levels = [15, 29, 46];
    return [
      box(0, 0, .76, 14.5, 11.8, .82, "slate"),
      box(-25.5, 12, .81, 7, 5.2, .9, "ash"),
      taper(0, 0, 1.4, 12.6, 6.3, 8.3, 1, shell),
      taper(0, 0, 14, 16.8, 8.3, 7.6, 1, shell),
      taper(0, 0, 30.3, 10.6, 7.4, 3.8, 1, brace),
      taper(0, 0, 40.8, 8.6, 3.8, 3.95, 1, shell),
      taper(0, 0, 48.2, 4.1, 4.8, 3.53, 1, "deep"),
      rod([0, 0, 50.9], [0, 0, 54.6], 1.65, "tea"),
      ...levels.flatMap((z, i) => [
        hoop(0, 0, z, i === 2 ? 5.5 : 8.2, 1.2, "z", brace),
        hoop(0, 0, z + 2.6, i === 2 ? 5.78 : 8.65, .54, "z", "gold"),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map(j => {
          const a = j * Math.PI / 4, r = i === 2 ? 5.74 : 8.57;
          return rod([r * Math.cos(a), r * Math.sin(a), z], [r * Math.cos(a), r * Math.sin(a), z + 2.65], .54, "tea");
        }),
      ]),
      ...sides.flatMap(x => sides.flatMap(y => [
        box(x * 10.2, y * 8.1, 1.49, 1.5, 1.54, 1.5, "ash"),
        rod([x * 10.2, y * 8.1, .7], [x * 8.9, y * 7.4, 37.5], 1.12, brace),
        rod([x * 10.15, y * 8.1, 4], [-x * 9.6, y * 7.57, 28.75], .77, brace),
        rod([x * 8.95, y * 7.45, 36.8], [x * 4.7, y * 4.8, 46.2], .73, "tea"),
      ])),
      ...[-2.55, 2.55].map(y => rod([-29, 12 + y, 2.3], [-.45, y, 51.9], 1.52, brace)),
      ...Array.from({length: 13}, (_, i) => {
        const t = i / 12, x = -29 + 28.55 * t, y = 12 * (1 - t), z = 2.3 + 49.6 * t;
        return rod([x, y - 3.03, z], [x, y + 3.03, z], .89, shell);
      }),
      rod([-22.2, 9.4, 13.4], [-22.2, 9.4, 1.05], 1.42, "wood"),
      box(-22.2, 9.4, .91, 2.48, 2.34, .92, "ash"),
      rod([-13.4, 4.7, 1.1], [-13.4, 4.7, 28.9], 1.24, "wood"),
      box(-13.4, 4.7, .85, 2.18, 2.09, .88, "ash"),
      box(-1, 0, 52.35, 6.25, 4.32, .66, "tea"),
      ...sides.flatMap(s => [
        rod([-6.5, s * 4.15, 54.64], [4.8, s * 4.15, 54.64], .57, "gold"),
        ...[-6.1, -.7, 4.4].map(x => rod([x, s * 4.03, 52.78], [x, s * 4.03, 54.62], .67, "gold")),
      ]),
      rod([6, -3, 22], [14.8, -5, 21], 2.17, brace),
      rod([14.8, -5, 21], [14.8, -5, 8], 2.21, shell),
      box(14.8, -5, 4.12, 3.22, 3.22, 4.22, "tea"),
    ];
  }

  const stovePositions = [[-24, 0], [-12, 0], [0, 0], [12, 0], [24, 0], [24, -14]];
  const stoves = [
    box(0, -2, .61, 31, 18.9, .65, "slate"),
    ...stovePositions.flatMap(([x, y], i) => {
      const top = 31 + (i % 3) * 1.35, m = ["clay","red","tea"][i % 3];
      return [
        taper(x, y, .9, 2.38, 5.6, 5.55, 1, "wood"),
        taper(x, y, 2.9, top - 2.9, 5, 4.62, 1, m),
        ell(x, y, top - .4, 4.57, 4.57, 4.1, m),
        hoop(x, y, top - .3, 4.64, .7, "z", "tea"),
        hoop(x, y, 10.38, 5.03, .59, "z", "tea"),
        rod([x, y, top + 3], [x, y, top + 7.4], 1.56, "wood"),
        rod([x, y + 3.6, 11.8], [x, 11.6, 11.8], 2.27, "wood"),
      ];
    }),
    rod([-25, 11.6, 11.8], [25, 11.6, 11.8], 2.52, "tea"),
    ...[-24, -7, 9, 24].flatMap(x => [
      box(x, 11.6, .7, 1.64, 1.68, .73, "ash"),
      rod([x, 11.6, .8], [x, 11.6, 11.8], 1.09, "slate"),
      hoop(x, 11.6, 11.8, 2.64, .57, "x", "clay"),
    ]),
    rod([-27, -10.5, 1.15], [-27, -10.5, 49.0], 1.92, "wood"),
    rod([13.3, -12.5, 1.15], [13.3, -12.5, 46], 1.81, "deep"),
  ];
  const boilerBank = [
    box(0, 0, .73, 24.3, 14.48, .77, "slate"),
    ...[-16, -5, 6, 17].flatMap((x, i) => [
      box(x, -2.81, 5.24, 4.97, 9.67, 4.54, i % 2 === 0 ? "wood" : "deep"),
      rod([x, -12, 10.35], [x, 7.51, 10.35], 3.12, "slate"),
      hoop(x, 7.77, 10.35, 2.72, .73, "y", "tea"),
      box(x, 7.02, 5.26, 3.23, 1.18, 2.9, "ink"),
      rod([x, 6.85, 11.32], [x, 10.52, 15.67], 1.17, "tea"),
      box(x, 11.46, .88, 1.9, 1.82, .92, "ash"),
      rod([x, 11.46, 1.14], [x, 11.46, 15], .75, "wood"),
    ]),
    rod([-21, 10.65, 15.4], [23, 10.65, 15.4], 1.67, "tea"),
    rod([23, 10.65, 15.4], [23, 7.36, 11.43], 1.67, "wood"),
    rod([23, 7.36, 11.43], [23, .65, 7.74], 1.62, "wood"),
    box(22.8, .58, 4.14, 1.95, 1.88, 4.17, "wood"),
  ];

  const engineHouse = [
    box(0, 0, .76, 29.1, 12.6, .78, "ash"),
    box(0, 0, 9.65, 28.2, 11.9, 9.1, "wood"),
    ...gable(29.05, 12.9, 18, 9, "slate"),
    ...sides.flatMap(s => [
      rod([-28.8, s * 12, 17.6], [28.8, s * 12, 17.6], .68, "tea"),
      ...[-22, -14, -6, 2, 10, 18, 26].flatMap(x => [
        box(x, s * 11.96, 11.3, 2.2, .61, 4.32, "deep"),
        box(x, s * 12.16, 11.3, 1.64, .6, 3.66, "steel"),
        rod([x, s * 12.72, 7.7], [x, s * 12.72, 14.9], .59, "deep"),
        rod([x - 1.74, s * 12.74, 11.1], [x + 1.68, s * 12.74, 11.1], .57, "slate"),
        rod([x - 2.21, s * 12.6, 6.77], [x + 2.21, s * 12.6, 6.77], .69, "tan"),
      ]),
    ]),
    box(0, 0, 25.7, 27, 2.95, 1.32, "deep"),
    box(0, 0, 27.3, 28, 3.6, .7, "slate"),
    box(28.58, .2, 4.61, .66, 3.71, 4.14, "deep"),
    box(29.05, .2, 6.17, .7, 2.92, 2.15, "slate"),
    rod([29.05, -4, 8.84], [29.05, 4, 8.84], .76, "tan"),
    box(-19.4, -5.3, 18.44, 1.92, 2.02, 15.25, "wood"),
    box(-19.4, -5.3, 33.55, 2.27, 2.34, .76, "tea"),
  ];
  const waterTower = [
    ...sides.flatMap(x => sides.flatMap(y => [
      box(x * 8.1, y * 8.1, .71, 2, 2, .77, "ash"),
      rod([x * 8.1, y * 8.1, .75], [x * 6.4, y * 6.4, 38.6], .82, "deep"),
      rod([x * 8.1, y * 8.11, 2.95], [-x * 7.3, y * 7.3, 19.7], .68, "slate"),
      rod([x * 7.3, y * 7.3, 19.7], [-x * 6.42, y * 6.42, 37.5], .68, "slate"),
      rod([x * 7.29, y * 7.3, 19.7], [x * 7.29, -y * 7.3, 19.7], .61, "steel"),
    ])),
    rod([0, 2.4, .6], [0, 2.4, 40.05], .89, "slate"),
    taper(0, 0, 35.6, 3.65, 4.75, 8.78, 1, "slate"),
    taper(0, 0, 37.7, 1.26, 9.45, 9, 1, "steel"),
    taper(0, 0, 38.8, 10.4, 8.8, 8.8, 1, "ash"),
    taper(0, 0, 48.8, 3.3, 9.12, 3.46, 1, "steel"),
    rod([0, 0, 51.15], [0, 0, 54.03], .68, "deep"),
    hoop(0, 0, 38.95, 8.75, .58, "z", "iv"),
    hoop(0, 0, 47.62, 8.85, .65, "z", "steel"),
    ...[-5, -2.6, 0, 2.55, 4.85].map((x, i) => {
      const y = Math.sqrt(8.87 ** 2 - x * x);
      return box(x, y, 43.2 + i % 2 * .26, .74, .6, 1.3, "deep");
    }),
  ];
  const trestle = [
    ...sides.flatMap(s => [
      box(0, s * 6.7, .86, 3.42, 2.73, .89, "ash"),
      rod([0, s * 6.69, .9], [0, s * 5.25, 17.9], 1.18, "wood"),
      rod([-30.1, s * 5.81, 17.7], [30.1, s * 5.81, 17.7], 1.35, "tea"),
      rod([-30.1, s * 5.81, 14.5], [30.1, s * 5.81, 14.5], .76, "wood"),
      ...[-27, -18, -9, 0, 9, 18, 27].map((x, i) =>
        rod([x - 4, s * 5.82, i % 2 ? 14.42 : 17.65], [x + 4, s * 5.82, i % 2 ? 17.65 : 14.42], .64, "tea")),
      rod([-30, s * 3.02, 19.31], [30, s * 3.02, 19.31], .78, "slate"),
    ]),
    rod([0, 6.68, 2.15], [0, -5.47, 16.69], .83, "tea"),
    rod([0, -6.68, 2.15], [0, 5.47, 16.69], .83, "tea"),
    ...[-27, -20, -13, -6, 1, 8, 15, 22, 29].map(x => box(x, 0, 18.85, 1.27, 6.7, .7, "deep")),
  ];
  const trestleAbutment = [
    box(0, 0, 1.58, 7.4, 10.5, 1.62, "ash"),
    box(.9, 0, 9.39, 4.6, 8.2, 7.97, "slate"),
    box(.3, 0, 17.35, 5.6, 8.62, 1.21, "ash"),
    ...sides.map(s => rod([-7.1, s * 3.02, 19.26], [4.05, s * 3.02, 19.26], .8, "slate")),
  ];
  const ladleCar = [
    box(0, 0, .52, 21, 6.99, .55, "slate"),
    ...sides.flatMap(s => [
      rod([-20.7, s * 3.45, 1.36], [20.7, s * 3.45, 1.36], .77, "deep"),
      ...[-10, 10].map(x => rod([x, s * 3.81, 3.11], [x, s * 2.71, 3.11], 1.82, "deep")),
    ]),
    box(0, 0, 4.26, 14.59, 4.76, 1.5, "wood"),
    ...sides.map(s => rod([-14.76, s * 4.41, 6.18], [14.76, s * 4.41, 6.18], .7, "tea")),
    taper(0, 0, 6.35, 5.7, 4.1, 7.15, .77, "tea"),
    taper(0, 0, 9.77, 3.2, 4.52, 6.39, .72, "void"),
    rod([-15.85, .0, 4.03], [-13, .0, 4.03], .75, "ink"),
    rod([13.0, .0, 4.03], [15.85, .0, 4.03], .75, "ink"),
  ];
  const grabBucket = [
    box(0, 0, .67, 8.6, 5.7, .68, "slate"),
    ...sides.flatMap(s => [
      taper(s * 3.63, 0, 1.04, 3.92, 3.4, 3.75, 1.22, "tea"),
      taper(s * 3.63, -.36, 2.64, 3.03, 2.61, 3.12, 1.16, "void"),
      rod([s * 6.9, -2.79, 4.67], [s * 1.2, -1.02, 14.95], 1.01, "tea"),
      rod([s * 6.9, 2.68, 4.67], [s * 1.2, 1.02, 14.95], .88, "wood"),
      rod([s * 6.9, -2.78, 4.67], [s * 6.9, 2.68, 4.67], .85, "clay"),
    ]),
    rod([0, -1.78, 14.85], [0, 1.78, 14.85], 1.14, "clay"),
  ];
  const metalArt = [
    box(0, 0, .74, 7.78, 4.27, .78, "ash"),
    rod([-5.9, -1.24, .92], [-5.9, -1.24, 19.2], .91, "deep"),
    rod([-5.9, -1.24, 19.04], [1.34, -1.24, 19.04], .93, "deep"),
    rod([1.34, -1.24, 19.04], [1.34, 0, 16.62], .66, "tea"),
    taper(1.34, 0, 4.94, 4.31, 1.2, 2.55, .66, "tea"),
    taper(1.34, 0, 8.8, 4.02, 2.8, 3.14, .65, "clay"),
    taper(1.34, 0, 12.55, 4.48, 2.93, .7, .68, "tea"),
    rod([-1.05, .08, 10.9], [-2.62, .08, 8.94], .98, "clay"),
    rod([3.73, .08, 10.5], [5.61, .08, 8.1], .97, "clay"),
    rod([1.34, .32, 5.55], [-.81, .32, 3.02], 1.06, "clay"),
    rod([1.34, .32, 5.55], [3.89, .32, 3.28], 1.06, "clay"),
  ];
  const steelLoop = [
    box(0, 0, .64, 7.38, 4.24, .68, "ash"),
    hoop(0, 0, 9.82, 7.38, 1.13, "y", "tea"),
    rod([-4.3, 1.53, 1.4], [-4.17, 0, 3.8], .9, "wood"),
    rod([4.83, -1.03, 1.4], [4.14, 0, 3.85], .9, "wood"),
    rod([-6.4, .46, 7.79], [4.9, .46, 13.95], .88, "clay"),
  ];

  const sign = [
    ...sides.map(s => rod([s * 2.47, 0, 0], [s * 2.47, 0, 5.74], .71, "deep")),
    box(0, 0, 5.79, 3.61, .69, 2.22, "steel"),
    box(0, .61, 6, 3.03, .59, 1.55, "iv"),
    rod([-2.62, 1.12, 6.77], [2.52, 1.12, 6.77], .56, "tea"),
  ];
  const bench = [
    ...sides.flatMap(s => [-1.17, 1.3].map(y =>
      rod([s * 3.64, y, .15], [s * 3.64, y, y < 0 ? 4.82 : 2.55], .69, "deep"))),
    box(0, .1, 2.52, 5.06, 1.74, .65, "wood"),
    box(0, -1.48, 4.48, 5.06, .7, 1, "tea"),
  ];
  const fence = [
    rod([-11.5, 0, 3.8], [11.5, 0, 3.8], .68, "slate"),
    rod([-11.5, 0, 1.6], [11.5, 0, 1.6], .59, "slate"),
    rod([0, 0, .04], [0, 0, 4.36], .86, "deep"),
    ...[-8, -4, 4, 8].map(x => rod([x, 0, .9], [x, 0, 3.84], .58, "slate")),
  ];
  const tree = [
    taper(0, 0, 0, 11.65, 1.63, 1.02, 1, "tea"),
    rod([0, 0, 5.1], [-4.91, 2.45, 13], 1.1, "wood"),
    rod([0, 0, 7.4], [4.64, -2.62, 14.56], 1.03, "wood"),
    ell(-5.27, 2.2, 13.56, 5.98, 4.76, 4.37, "moss"),
    ell(4.26, -3.32, 15.18, 5.55, 5.11, 4.21, "moss"),
    ell(.83, .8, 19.05, 5.34, 5.13, 5, "moss"),
    ell(-3.11, -1.7, 17.8, 4.42, 5.05, 3.1, "lime"),
  ];
  const shrubs = [
    ell(-3.4, 1.3, 1.65, 4.11, 2.75, 1.98, "moss"),
    ell(1.62, -1.04, 2.26, 4.59, 2.83, 2.68, "moss"),
    ell(5.52, .9, 1.32, 2.66, 2.5, 1.55, "lime"),
  ];

  const entryPaving = [[-6.9, 2], [6.8, 2], [7.0, 19], [14.5, 39], [-14.5, 39], [-7.2, 20]].map(fortGround);
  const furnaceYard = [[160,-229],[167,-389],[362,-468],[575,-452],[712,-407],[866,-426],[1028,-383],
    [1107,-309],[956,-232],[832,-216],[711,-241],[549,-225],[404,-244],[300,-217],[218,-213]];
  const sculptureWalk = [[422,148],[482,197],[495,247],[532,280],[583,305],[638,294],
    [681,262],[711,214],[767,163],[856,132]];
  const basinEdge = [[805,332],[824,302],[967,298],[999,323],[1005,380],[987,400],[838,408],[809,386]];
  const basinWater = [[814,334],[833,311],[966,307],[989,329],[995,375],[983,390],[842,399],[819,384]];
  const railEdge = [[-371,-302],[-176,-335],[44,-383],[248,-426],[466,-439],[707,-473],[909,-473],
    [1190,-509],[1434,-576]];

  registerRegionalField({
    country: "usa", id: 1, key: "alabama", place: "アラバマ州", name: "スロス・ファーネシズの野外博物館",
    site: "アラバマ州バーミングハム、スロス・ファーネシズ国定歴史建造物",
    landmark: "スロス・ファーネシズ・ビジターセンター",
    description: "1971年に操業を終えた製鉄所跡を歩く。銀色の湾曲屋根と茶色い看板壁がビジターセンターの目印。鉄骨の屋根付き通路の上に、折り返し階段で上がるテラスがある。広場から見学路を進むと、切妻屋根の鋳床、錆色の高炉と熱風炉、原料を運んだ高架が並ぶ。鉄の彫刻と工場で使われた道具の展示を回り、散水池のそばまで園路が続く。",
    sources: [
      ["スロス・ファーネシズ公式案内・現行のセルフガイド園内図","https://www.slossfurnaces.org/visit"],
      ["バーミングハム市・入口と見学路、彫刻の現況写真（2026年）","https://www.birminghamal.gov/news/explore-your-own-pace-self-guided-experience-sloss-furnaces"],
      ["バーミングハム市・スロス・ファーネシズ博物館と製鉄所の沿革","https://www.birminghamal.gov/government/city-departments/sloss-furnaces-museum"],
      ["バーミングハム市・鋳床、テラス、発電棟と散水池","https://www.birminghamal.gov/government/city-departments/sloss-furnaces/sloss-furnaces-venues"],
      ["Tucker-Jones Engineers・ビジターセンター正面と外階段の竣工写真","https://tuckerjones.com/projects/sloss-visitor-center"],
      ["SteelMaster・ビジターセンターの湾曲屋根と外部テラス","https://www.steelmasterusa.com/news/sloss-furnaces-century-old-birmingham-landmark-is-filled-with-history-and-horror/"],
      ["米国議会図書館・高炉と鋳床の写真および実測図","https://www.loc.gov/item/al0249/"],
    ],
    fort, fortScale,
    build(art, kit) {
      const field = buildJapanField(art, kit, this);
      const volume = kit.renderer.sculpt(fort.join(";")), canvas = document.createElement("canvas");
      const colors = [0];
      for (const [material, tones] of Object.entries(fortColors)) {
        const top = Math.max(...kit.renderer.sculpt(box(0, 0, 1, 2, 2, 1, material)).data);
        tones.forEach((hex, i) => {
          const rgb = Number.parseInt(hex.slice(1), 16);
          colors[top - 2 + i] = (0xff000000 | ((rgb & 255) << 16) | (rgb & 0xff00) | (rgb >>> 16)) >>> 0;
        });
      }
      kit.renderer.drawStack(canvas, {...volume, pixelColors: colors}, heading);
      field.drawEnemyFort = (ctx, x, y, scale) => {
        const size = scale * fortScale;
        ctx.drawImage(canvas, Math.round(x + setback * sin * scale - volume.frameHalf * size),
          Math.round(y - setback * cos * pitch * scale - volume.floor * size),
          Math.round(canvas.width * size), Math.round(canvas.height * size));
      };
      return field;
    },
    terrain: {
      type: "park", base: "land", path: "stone", horizon: -755,
      walkableMaterials: ["ground","entryPaving","patioPaving","track","gravel","millYard","meadow","shortGrass","gardenGrass"],
      colors: {
        sky: "#a5b9bf", haze: "#899f97", rock: "#77746b", ground: "#899469",
        entryPaving: "#c3b5a2", patioPaving: "#b0aba0", track: "#8e7a65", gravel: "#ac9c83",
        millYard: "#81786e", meadow: "#a0a464", shortGrass: "#8d9e62", gardenGrass: "#818c52",
        woodland: "#6d7d58", soil: "#6d5c4c", ballast: "#7d7b73", pondPaving: "#a49e8c",
        sprayWater: "#536f6f",
      },
      features: [
        area("woodland", [[-428,543],[-104,508],[140,511],[288,515],[476,485],[632,499],[802,470],
          [1025,491],[1230,483],[1487,525],[1510,864],[-424,864]], 18),
        area("woodland", [[-334,-359],[-88,-419],[161,-431],[297,-522],[564,-566],[765,-502],
          [1030,-526],[1186,-401],[1490,-497],[1650,-827],[-450,-866]], 24),
        area("ground", [[-303,184],[-114,104],[24,121],[151,271],[141,372],[-93,441],[-270,398]], 21),
        area("shortGrass", [[-47,-117],[116,-143],[238,-135],[280,-58],[231,84],[125,185],[31,196],[-80,142]], 11),
        area("millYard", furnaceYard, 9),
        area("millYard", [[153,282],[175,245],[253,246],[290,265],[305,317],[294,385],[231,404],[154,380]], 9),
        area("ballast", [[-205,402],[-114,410],[255,407],[493,409],[518,433],[477,471],[175,488],[-221,477]], 7),
        area("shortGrass", [[257,213],[378,180],[449,191],[469,232],[433,277],[386,297],[337,342],[276,336]], 8),
        area("meadow", [[188,-107],[293,-159],[424,-142],[544,-169],[681,-161],[786,-130],[930,-156],
          [1059,-103],[1086,45],[1024,126],[885,155],[722,148],[618,165],[487,149],[347,168],[239,139],[182,61]], 13),
        area("gardenGrass", [[438,237],[479,223],[513,252],[542,250],[588,261],[639,244],[690,228],[724,253],
          [755,294],[726,355],[665,390],[610,414],[561,416],[511,393],[474,367],[451,312]], 8),
        area("soil", [[535,321],[552,314],[587,323],[642,312],[679,288],[701,296],[710,321],[678,351],
          [638,368],[598,369],[554,362],[538,353]], 6),
        area("shortGrass", [[742,195],[826,186],[869,210],[923,204],[1011,205],[1076,234],[1122,296],[1051,385],
          [1026,435],[911,476],[786,461],[749,412],[749,345],[721,285]], 13),
        area("patioPaving", [[-16,-73],[32,-85],[98,-112],[166,-102],[226,-69],[250,-26],[237,43],[201,75],
          [142,109],[77,113],[27,61],[-17,40]], 6),
        line("gravel", [[150,-7],[233,-5],[301,14],[373,31],[466,21],[566,5],[649,-8],[727,6],[833,22],[946,12],[1006,30]], 43, 12),
        line("entryPaving", [[73,0],[133,0],[200,3],[261,11],[321,27],[385,35],[456,25],[544,11],
          [634,0],[719,9],[813,24],[941,12]], 17, 6),
        line("entryPaving", [[225,9],[249,-61],[271,-128],[320,-170],[363,-195],[429,-196],[502,-215],
          [564,-229],[618,-212],[686,-221],[762,-207],[851,-206],[914,-222],[997,-240]], 11, 4),
        area("patioPaving", [[520,-210],[556,-246],[613,-250],[653,-229],[664,-193],[631,-164],[570,-164],[535,-178]], 5),
        line("gravel", [[680,2],[655,-70],[628,-118],[607,-154],[603,-188]], 12, 4),
        line("patioPaving", [[219,15],[187,77],[183,137],[189,207],[188,253],[213,276],[259,272]], 13, 4),
        line("gravel", [[259,272],[309,250],[353,251],[397,264],[435,281],[474,305]], 10, 4),
        line("entryPaving", [[404,32],[403,94],...sculptureWalk], 13, 4),
        line("track", [[475,249],[474,305],[505,360],[555,388],[614,391],[669,368],[714,327],[726,278],[710,237]], 14, 4),
        line("gravel", [[475,249],[474,305],[505,360],[555,388],[614,391],[669,368],[714,327],[726,278],[710,237]], 9, 3),
        line("millYard", [[366,418],[434,410],[486,395],[526,386]], 12, 4),
        line("track", [[-171,445],[619,445]], 16, 5),
        line("ballast", [[693,324],[743,307],[798,298],[828,282],[910,281],[967,278],[1049,306]], 15, 5),
        line("entryPaving", [[745,178],[788,227],[828,260],[902,267],[976,260],[1015,283],[1049,335],
          [1042,385],[1007,426],[920,440],[849,430],[792,405]], 11, 4),
        area("pondPaving", basinEdge, 5),
        area("sprayWater", basinWater, 4, 24.5),
        line("ballast", railEdge, 21, 7, 38.5),
        ...[-5.5, 5.5].map(offset => line("track", railEdge.map(([u,v]) => [u,v+offset]), 3.8, 1, 38.5)),
        area("entryPaving", entryPaving, 2),
      ],
    },
    props: [
      prop("第2鋳床の赤褐色の切妻屋根", castShed("wood", "tea"), [[271,-244,2.36,axis]]),
      prop("第2高炉と装入斜路", blastFurnace("tea", "wood"), [[369,-272,1.81,axis]]),
      prop("送風機棟の煉瓦壁と屋根の換気窓", engineHouse, [[218,321,1.57,axis+7]]),
      prop("熱風炉の五連と後列の一基", stoves, [[534,-372,1.81,axis+7]]),
      prop("屋外に残るボイラー群と配管", boilerBank, [[443,-279,1.67,axis+4],[627,-367,1.61,axis-9]]),
      prop("給水塔と鉄骨の脚", waterTower, [[604,-218,1.59,heading]]),
      prop("第1高炉と装入斜路", blastFurnace("wood", "tea"), [[686,-297,2.26,axis]]),
      prop("第1鋳床の波板屋根とトラス", castShed("steel", "slate"), [[795,-308,2.47,axis]]),
      run("原料高架のレールと支持列", trestle, 60, [[-160,445],[488,445]]),
      prop("原料高架の受け台", trestleAbutment, [[490,445,1,axis]]),
      prop("台車に載った鋳込み取鍋", ladleCar, [[453,402,1.19,axis-15]]),
      prop("屋外に展示された原料用のつかみバケット", grabBucket, [[369,277,1.36,axis-29],[406,296,1.42,axis-22],[443,314,1.36,axis-13]]),
      prop("彫刻庭の鋼の魚", metalArt, [[556,322,1.59,heading]]),
      prop("彫刻庭の鉄の輪", steelLoop, [[587,351,1.65,axis-21],[677,312,1.48,axis+34],[703,338,1.34,axis-19]]),
      prop("見学路の解説板", sign, [[133,218,1.16,heading],[328,-218,1.13,heading-19],[491,-231,1.13,heading-11],
        [569,246,1.17,heading],[636,291,1.14,heading-22],[813,266,1.2,heading+7],[934,-233,1.16,heading-25]]),
      prop("広場と庭のベンチ", bench, [[153,212,1.09,heading+14],[461,259,1.1,heading-28],[614,389,1.23,axis-10],
        [710,290,1.28,axis-9],[876,270,1.22,axis],[1015,420,1.22,axis+25]]),
      run("鋳床脇の見学柵", fence, 23, [[171,-239],[282,-234],[354,-222]]),
      run("熱風炉前の見学柵", fence, 23, [[417,-240],[502,-247],[557,-242]]),
      run("散水池手前の柵", fence, 23, [[818,426],[857,440],[921,443],[987,432]]),
      prop("敷地境の広葉樹", tree, [[-203,230,2.09,axis+93],[-155,273,1.84,axis+113],[-86,308,1.52,axis+19],
        [22,385,1.75,axis+199],[74,359,1.84,axis+129],[113,509,1.94,axis+41],[183,522,1.74,axis-37],
        [313,511,1.8,axis+53],[376,527,2,axis+92],[528,482,1.72,axis-38],[598,450,1.67,axis-11],
        [702,431,1.7,axis+47],[760,468,1.72,axis+132],[802,456,1.48,axis+223],[1092,402,1.76,axis+18],
        [1179,326,1.86,axis-17],[1110,474,2.06,axis+216],[1260,392,2.06,axis+75],
        [33,-324,1.46,axis-9],[89,-351,1.72,axis+5],[137,-342,1.5,axis+45],[294,-414,1.59,axis+122],
        [463,-400,1.61,axis+9],[808,-415,1.5,axis-11],[905,-367,1.75,axis+57],[963,-317,1.6,axis+99],
        [1023,-298,1.8,axis+31],[1106,-303,2.03,axis+19]]),
      prop("庭の植え込み", shrubs, [[-138,231,1.37,axis+17],[-77,244,1.33,axis+2],[-33,200,1.39,axis+32],
        [97,281,1.15,axis-19],[126,290,1.34,axis+29],[276,285,1.32,axis+24],[302,313,1.54,axis-8],
        [483,369,1.35,axis+52],[519,407,1.15,axis+81],[597,413,1.15,axis+22],[665,409,1.43,axis+13],
        [719,367,1.44,axis+22],[743,355,1.34,axis+11],[802,432,1.34,axis-22],[1015,407,1.25,axis+11],
        [1032,413,1.53,axis+5],[1050,396,1.7,axis+77],[1062,356,1.49,axis+113],
        [162,-257,1.45,axis+43],[396,-246,1.33,axis+88],[881,-240,1.36,axis-11],[959,-239,1.24,axis+70]]),
    ],
  });
})();
