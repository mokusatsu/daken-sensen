"use strict";

registerJapanFieldRevision("shizuoka", base => {
  // 富士宮から見える剣ヶ峰と、右の稜線を押し出す宝永山の標高断面。
  const contours = [
    // 標高、断面の中心・左端・右端、奥行きの中心・奥端・手前端、境目の斜面幅、素材
    [41, [208, -20, 681], [-217, -271, -120], 45, "fujiMeadow"],
    [51, [208, -1, 647], [-218, -267, -140], 35, "fujiFoot"],
    [64, [209, 26, 602], [-219, -261, -153], 28, "fujiForest"],
    [76, [208, 49, 556], [-220, -257, -164], 25, "fujiForest"],
    [87, [206, 69, 518], [-221, -254, -173], 22, "fujiRock"],
    [92, [365, 271, 510], [-237, -267, -200], 19, "hoeianRock"],
    [99, [206, 83, 447], [-221, -254, -181], 19, "fujiRock"],
    [104, [362, 303, 450], [-236, -253, -207], 16, "hoeianRock"],
    [109, [369, 345, 416], [-236, -246, -215], 10, "hoeianRock"],
    [110, [206, 100, 381], [-220, -254, -184], 17, "fujiRock"],
    [122, [207, 122, 347], [-219, -256, -185], 18, "snowShade"],
    [133, [205, 146, 316], [-218, -246, -190], 14, "snowShade"],
    [145, [204, 160, 292], [-216, -238, -195], 10, "snow"],
    [155, [204, 179, 270], [-214, -230, -199], 8, "snow"],
    [163, [204, 190, 247], [-212, -223, -202], 6, "snow"],
    [170, [205, 197, 232], [-210, -219, -204], 4, "snow"],
  ].map(([level, [center, left, right], [origin, back, front], edge, material]) => ({
    shape: "area", level, edge, material,
    points: Array.from({length: 32}, (_, index) => {
      const angle = index * Math.PI / 16;
      const x = Math.cos(angle), y = Math.sin(angle);
      const folds = 1 + .055 * Math.sin(6 * angle + .8) + .021 * Math.cos(11 * angle + 1.3);
      const snowFingers = material === "snowShade" && y > 0
        ? 1 + .26 * Math.sin(8 * angle + .9) + .10 * Math.cos(5 * angle + .4)
        : 1;
      const side = center + x * (x < 0 ? center - left : right - center) * folds;
      const depth = origin + y * (y < 0 ? origin - back : front - origin) * folds * snowFingers;
      return [side, depth - Math.max(0, 61 - side) * .34];
    }),
  }));

  // 湧玉池を横切る反り橋。桁の高さは水面を基準にし、両端を岸の小道につなぐ。
  const bridgeHalf = 84, sectionWidth = 56;
  const deckHeight = x => 19 + 11 * (1 - (x / bridgeHalf) ** 2);
  const bridge = Array.from({length: 3}, (_, section) => {
    const center = (section - 1) * sectionWidth;
    const depth = section === 0 ? 76 : 88;
    const deckY = 88 - depth;
    const parts = [];
    for (let from = -28; from < 28; from += 8) {
      const to = from + 8, middle = (from + to) / 2;
      const start = deckHeight(center + from), end = deckHeight(center + to);
      parts.push(`b ${middle} ${deckY} ${deckHeight(center + middle)} 4.6 7 1.3 0 tea`);
      for (const y of [deckY - 6, deckY + 6]) {
        parts.push(`l ${from} ${y} ${start + 6} ${to} ${y} ${end + 6} 1.2 red`);
        parts.push(`l ${from} ${y} ${start} ${from} ${y} ${start + 7} 1 clay`);
      }
    }
    if (section === 2) parts.push("l 28 6 19 28 6 26 1 clay", "l 28 -6 19 28 -6 26 1 clay");
    if (section !== 1) {
      const end = section === 0 ? -25 : 25;
      parts.push(`b ${end} ${deckY} 9.5 5 7.5 9.5 1 slate`);
    }
    return {label: "湧玉池の反り橋 " + (section + 1), parts, at: [[-324 + center, depth, 1, 0]]};
  });
  const shrineStreet = [[-942, 299], [-689, 271], [-567, 246], [-487, 225], [-424, 208], [-391, 196]];
  const marketStreet = [[-929, 500], [-750, 468], [-608, 426], [-524, 404], [-443, 379], [-366, 352], [-303, 323]];
  const westBankWalk = [[-408, 88], [-416, 133], [-410, 169], [-391, 196], [-377, 226], [-346, 271], [-303, 323]];

  return withJapanFortEntrance({
    ...base,
    description: "社叢の岩際から湧いた水が湧玉池の上池と下池を満たし、神田川へ流れ出す。門前から朱い反り橋を渡って浅間大社の参道へ向かうと、宝永山を右に抱く富士を望める。",
    sources: [...base.sources, ["富士宮市観光協会 富士宮市街から見る富士山", "https://fujinomiya.gr.jp/mt-fuji/"]],
    terrain: {
      ...base.terrain,
      horizon: -233,
      path: "stone",
      colors: {
        ...base.terrain.colors,
        fujiMeadow: "#9ba480", fujiFoot: "#819083", fujiForest: "#72868d", fujiRock: "#63788f",
        hoeianRock: "#736b7b", snowShade: "#abc1d5", snow: "#e7ecee",
      },
      forms: base.terrain.forms.filter(([shape]) => shape === "hill"),
      features: [
        ...contours,
        ...base.terrain.features.filter(feature => feature.material !== "street" || feature.points[0][0] > 0),
        ...[shrineStreet, marketStreet].flatMap(points => [
          {shape: "line", points, width: 24, material: "walking", level: 35, edge: 5},
          {shape: "line", points, width: 15, material: "street", level: 35, edge: 4},
        ]),
        {shape: "line", points: westBankWalk, width: 7, material: "path", level: 35, edge: 4},
        {shape: "line", points: [[-240, 88], [-216, 68], [-192, 46], [-178, 18]], width: 7, material: "path", level: 35, edge: 4},
      ],
    },
    fortScale: 1.55,
    props: [
      ...base.props.map(prop => {
        if (prop.label === "朱の鳥居") return {...prop, at: [[-24, 365, 1.33]]};
        if (prop.label === "浅間大社の桜") {
          return {...prop, at: [
            [-462, 45, 1.06, 15], [-421, 102, .91, 5], [-211, 273, .89, 48], [-170, 313, .98, 13],
            [-127, 259, .85, 32], [-103, 304, .94, 48], [-71, 362, 1.01, 29], [-26, 425, .9, 52],
            [-76, 341, 1.12, 21], [0, 420, .98, 15], [58, 476, .91, 337], [117, 480, 1.02, 76],
            [324, -91, 1.04, 58], [369, -86, .85, 41],
          ]};
        }
        if (prop.label === "参道の石灯籠") {
          return {...prop, at: [[-117, 284, .94, 333], [-72, 346, .94, 333], [-41, 405, .96, 333],
            [-48, 276, .95, 333], [12, 372, .94, 333]]};
        }
        if (prop.label === "神田川ふれあい広場の東屋") return {...prop, at: [[153, 489, 1.25, 20]]};
        if (prop.label === "門前の店") {
          return {...prop, at: [[-604, 228, .93, 346], [-550, 216, 1.05, 345], [-499, 200, .95, 345],
            [-568, 277, .89, 165], [-507, 260, 1.06, 164], [-455, 245, .92, 163]]};
        }
        if (prop.label === "門前の白壁の家") {
          return {...prop, at: [[-654, 238, .93, 348], [-449, 186, .86, 345],
            [-622, 288, 1.02, 168], [-402, 234, .82, 160]]};
        }
        if (prop.label === "お宮横丁の屋台") {
          return {...prop, at: [[-604, 398, .99, 346], [-543, 382, 1.12, 341], [-481, 364, .89, 343],
            [-557, 443, .93, 162], [-488, 422, .91, 162]]};
        }
        if (prop.label === "お宮横丁の腰掛けと卓") {
          return {...prop, at: [[-522, 429, .96, 347], [-455, 414, 1.03, 348], [-406, 392, .94, 341],
            [-387, 383, 1.08, 341], [196, 506, .88, 19]]};
        }
        return prop;
      }),
      ...bridge,
      {label: "湧玉池の落ち口", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-280, 144, 1, 0]],
        motion: {type: "waterfall", width: 1.3, paths: [
          [[-13, -8, 4.5], [-3, -2, 2.7], [4, 3, 1.2], [10, 10, 1.2]],
          [[-11, -4, 4.2], [-2, 2, 2], [7, 10, 1.2]],
        ]}},
      {label: "神田川の流れ", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-112, 450, 1, 0]],
        motion: {type: "waterfall", width: 1.25, paths: [
          [[-19, -23, 3.5], [-8, -11, 3.5], [1, 1, 3.5], [8, 13, 3.5], [12, 25, 3.5]],
          [[-6, -19, 2.5], [2, -7, 2.5], [10, 7, 2.5], [13, 17, 2.5]],
        ]}},
    ],
  }, 54);
});
