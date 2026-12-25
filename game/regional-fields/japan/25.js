"use strict";

(() => {
  function roof(x, y, base, width, depth, rise) {
      return [
        `b ${x} ${y} ${base} ${width + 1} ${depth + 1} 1 1 ink`,
        ...Array.from({length: rise + 1}, (_, i) =>
          `b ${x} ${y} ${base + i} ${width - i * .92} ${depth - (depth - 1.4) * i / rise} 1 1 slate`),
        `l ${x - width + rise * .92} ${y} ${base + rise + 1} ${x + width - rise * .92} ${y} ${base + rise + 1} 1.1 deep`,
      ];
    }
    function gable(x, y, z, half, rise) {
      return [
        ...Array.from({length: rise}, (_, i) =>
          `b ${x} ${y - 1} ${z + i} ${half * (1 - i / rise)} 2 1 0 iv`),
        `l ${x - half - 1} ${y + 1} ${z - 1} ${x} ${y} ${z + rise} 1.15 deep`,
        `l ${x} ${y} ${z + rise} ${x + half + 1} ${y + 1} ${z - 1} 1.15 deep`,
      ];
    }
    const stoneBase = Array.from({length: 13}, (_, z) =>
      `b 0 -1 ${z} ${33 - z * .65} ${24 - z * .49} 1 1 ${z % 3 ? "ash" : "slate"}`);
    const boat = [
      "e 0 0 2 23 7 3 wood", "b 0 0 4 15 5.4 1 1 red", "a 14 0 3 23 0 6 1.4 tea",
      "b 0 0 8 14 4.2 4 0 tea", "b 0 0 12 16 6 1 0 ink",
      "b 0 0 14 15 4.8 1 1 deep", "b 0 0 15 14 3.1 1 1 slate",
      ...[-10, -4, 2, 8].flatMap(x => [
        `b ${x} 4 8 2.45 1 2.4 0 iv`, `b ${x} -4 8 2.45 1 2.4 0 iv`,
      ]),
    ];
    const lakeShore = [[-930, -333], [-776, -318], [-631, -354], [-486, -408], [-347, -431], [-211, -408],
      [-80, -367], [42, -322], [164, -270], [308, -206], [440, -136], [562, -83], [703, -41], [930, -20]];
    const innerMoat = [[-930, -145], [-746, -110], [-637, -56], [-587, 44], [-501, 113], [-393, 152], [-278, 191],
      [-207, 232], [-172, 277], [-129, 305], [-66, 318], [-10, 339], [37, 381], [37, 424], [3, 446], [-49, 449],
      [-92, 431], [-119, 391], [-155, 356], [-222, 329], [-280, 290], [-346, 251], [-428, 226], [-534, 183],
      [-621, 128], [-698, 57], [-806, 13], [-930, 10]];
    const middleMoat = [[-930, 78], [-804, 102], [-741, 152], [-681, 173], [-709, 240], [-596, 280],
      [-624, 347], [-464, 389], [-488, 447], [-329, 491], [-253, 505], [-265, 561], [-79, 606], [146, 615], [185, 715]];

    const baseField = ({
      id: 25, key: "shiga", prefecture: "滋賀県", name: "湖畔の彦根城",
      site: "彦根市・彦根城と琵琶湖の松原浜",
      landmark: "彦根城天守・附櫓",
      description: "弧を描く松原浜の砂浜の先に琵琶湖と島影が広がる。彦根山の裾を内堀が丸く囲み、その外側を中堀が折れ曲がりながら延びる。",
      sources: [
        ["国宝彦根城・天守と附櫓", "https://hikonecastle.com/about.html"],
        ["彦根市・彦根城の観覧案内", "https://www.city.hikone.lg.jp/kakuka/kanko_bunka/8/2_1/3/4586.html"],
        ["彦根市・松原浜の琵琶湖岸", "https://www.city.hikone.lg.jp/kakuka/kanko_bunka/5/hikonefilmcomission/roke-syonsyokai/mizuumishizen/22132.html"],
        ["滋賀県公式観光サイト・彦根城お堀めぐり", "https://www.biwako-visitors.jp/spot/detail/13541/?active=spot"],
        ["彦根市・特別史跡彦根城跡全図", "https://www.city.hikone.lg.jp/material/files/group/4/pamphlet-ver3-zenzu.pdf"],
        ["彦根城・玄宮園の池と鳳翔台", "https://hikonecastle.com/ochaseki.html"],
        ["彦根城博物館・復元された表御殿", "https://hikone-castle-museum.jp/floor/floor2.php"],
        ["彦根市・夢京橋キャッスルロードの町並み", "https://www.city.hikone.lg.jp/kakuka/kanko_bunka/5/hikonefilmcomission/roke-syonsyokai/kaidoumachinami/22124.html"],
      ],
      terrain: {
        base: "land", type: "lake", path: "stone", forms: [],
        colors: {ground: "#a5ac79", water: "#397eaa", rock: "#696d78", plant: "#62815b", path: "#cfbea0",
          sky: "#acc9db", beach: "#d3bd85", shoalWater: "#69a7b7", moat: "#48776e", leveeGrass: "#87976b"},
        features: [
          {shape: "area", points: [[-940, -920], [940, -920], ...lakeShore.slice().reverse()],
            level: 0, edge: 7, material: "water"},
          {shape: "line", points: lakeShore.map(([side, depth]) => [side, depth - 36]),
            width: 49, level: 7, edge: 18, material: "shoalWater"},
          {shape: "line", points: lakeShore, width: 18, level: 20, edge: 7, material: "beach"},
          {shape: "ridge", points: [[135, -435], [164, -447], [200, -442], [221, -428]],
            width: 26, level: 36, edge: 5, material: "plant"},
          {shape: "ridge", points: [[401, -414], [431, -435], [475, -437], [513, -409]],
            width: 44, level: 48, edge: 9, material: "plant"},
          {shape: "ridge", points: [[-667, -240], [-556, -216], [-489, -171], [-438, -114], [-369, -37], [-292, 11]],
            width: 101, level: 80, edge: 14, material: "plant"},
          {shape: "ridge", points: [[-412, 205], [-339, 222], [-271, 251], [-210, 281], [-147, 320]],
            width: 57, level: 53, edge: 10, material: "leveeGrass"},
          {shape: "line", points: middleMoat, width: 40, level: 24, edge: 5, material: "rock"},
          {shape: "line", points: middleMoat, width: 31, level: 11, edge: 4, material: "moat"},
          {shape: "line", points: innerMoat, width: 45, level: 26, edge: 6, material: "rock"},
          {shape: "line", points: innerMoat, width: 36, level: 13, edge: 4, material: "moat"},
          {shape: "line", points: [[-431, 97], [-452, 144], [-471, 187]], width: 10, level: 35, edge: 2, material: "path"},
          {shape: "line", points: [[-259, 192], [-243, 152], [-274, 101], [-337, 40], [-336, -40], [-340, -251]],
            width: 11, level: 35, edge: 4, material: "path"},
          {shape: "line", points: [[-383, 400], [-406, 456], [-445, 523]], width: 9, level: 35, edge: 2, material: "path"},
        ],
      },
      fort: [
        ...stoneBase,
        "b -4 -2 18 23 15 6 0 iv", "b -4 13 16 22 1 1 0 tan",
        "b -4 15 18 4 1.5 4 0 ink", "b -4 17 12 5 3 1 0 iv",
        "b -4 21 8 5 4 1 0 ash", "b -4 25 4 6 4 1 0 slate",
        ...[-21, -14, 7, 14].map(x => `b ${x} 13 18 1.5 1 1.8 0 ink`),
        ...roof(-4, -2, 24, 27, 19, 7),
        "b -4 -2 35 17.5 12 6 0 iv",
        ...[-14, -4, 6].flatMap(x => [
          `b ${x} 10 35 2.4 1 2.6 1 deep`, `e ${x} 10 37 1.8 1 2 ink`,
        ]),
        ...roof(-4, -2, 39, 20, 16, 6),
        "b -4 -2 48 12.8 9 6 0 iv", "b -4 -2 46 14 10.5 1.2 1 deep",
        "l -18 9 49 10 9 49 .9 wood", "l -18 8 49 -18 -10 49 .9 wood",
        ...[-17, -11, -4, 3, 9].map(x => `l ${x} 8 46 ${x} 8 50 .95 wood`),
        ...[-11, 3].flatMap(x => [
          `b ${x} 7 51 2.35 1 2.2 1 deep`, `e ${x} 7 53 1.8 1 1.5 ink`,
        ]),
        ...roof(-4, -2, 53, 16, 12, 5),
        "l -14 -2 59 -17 -2 60 1 deep", "l 6 -2 59 9 -2 60 1 deep",
        ...gable(-12, 15, 25, 9, 8), ...gable(5, 11, 40, 9, 7),
        "b -5 15 40 8 1.3 2 0 iv", "l -14 16 40 -10 16 43 1.2 deep",
        "l -10 16 43 -5 15 44 1.2 deep", "l -5 15 44 0 16 43 1.2 deep",
        "l 0 16 43 4 16 40 1.2 deep",
        "b 24 6 15 8 9 6 0 iv", "b 24 15 15 3 1 2.8 0 ink",
        ...roof(23, 6, 21, 10, 12, 6),
      ],
      props: [
        {label: "内堀の御好屋形船", parts: boat, at: [[-67, 318, 1.25, 19]]},
        {label: "内堀の石垣", span: 40, runs: [[[-225, 181], [-189, 196], [-158, 223], [-119, 251],
          [-68, 270], [-13, 284], [32, 304], [65, 335]]], parts: [
          "b 0 0 3.5 20 6.7 3.5 0 slate", "b 0 -1 7 20 5.6 3.5 0 slate", "b 0 -2 10.5 20 4.7 1.5 0 ash",
          ...[[-15, 2.8, 4], [-6, 3, 4], [3, 2.6, 4], [12, 3, 3.7], [-17, 7, 3], [-10, 7.4, 3.4],
            [-1, 6.7, 4.4], [9, 7.2, 4], [16, 7, 3.3]].map(([x, z, w], i) =>
            `e ${x} ${z < 5 ? 5.6 : 4.3} ${z} ${w} 1.65 2.2 ${i % 3 === 1 ? "steel" : "slate"}`),
        ]},
        {label: "石垣の隅石", at: [[-189, 196, 1.05, 34], [-119, 251, 1.06, 28], [-68, 270, 1.25, 20],
          [-13, 284, 1.12, 21], [65, 335, .91, 43]], parts: [
          "b 0 0 3.1 6.1 6.1 3.1 1 slate", "b 0 -.5 6.6 5.8 5.6 2.1 1 steel",
          "b 0 -1 9.2 5.5 4.8 1.6 1 slate", "b 0 -1 11 5.2 4.7 1 1 ash",
        ]},
        {label: "大手橋", at: [[-452, 144, 1.31, 114]], parts: [
          "b 0 0 1.7 32 7.5 2 0 tea", "b 0 0 3.8 32 7.4 1 0 tan",
          "b -30 0 1 2 8.2 1 0 ash", "b 30 0 1 2 8.2 1 0 ash",
          ...[-7.2, 7.2].flatMap(y => [
            `l -29 ${y} 8 29 ${y} 8 1.12 wood`,
            ...[-28, -18, -8, 2, 12, 22, 28].map(x => `l ${x} ${y} 4 ${x} ${y} 9 1 tea`),
            ...[-19, -2, 15].map(x => `b ${x} ${y} 1 1.1 1.2 1.7 0 deep`),
          ]),
          ...[-24, -16, -8, 0, 8, 16, 24].map(x => `b ${x} 0 4.8 .4 6.5 .3 0 wood`),
        ]},
        {label: "松原浜の松林", at: [[-592, -313, 1.17, 25], [-548, -336, .98, 160],
          [-518, -312, 1.11, -30], [-491, -349, 1.13, 84], [-458, -326, .94, -126], [-427, -364, 1.17, 175],
          [-388, -367, .98, -34], [-125, -352, 1.09, 53], [-82, -337, 1.16, 151], [-54, -314, .98, -77],
          [-22, -320, 1.09, 35], [35, -286, 1.14, -49], [64, -253, 1.06, 76], [111, -263, 1.10, 158],
          [219, -204, 1.11, -16], [249, -169, .95, 49], [290, -164, 1.08, -88], [307, -131, 1.01, 121],
          [363, -132, 1.15, -52], [403, -108, 1.10, 22], [444, -74, .97, 157], [473, -87, 1.12, -131]], parts: [
          "l -4 0 0 2 -2 13 2.2 wood", "l 2 -2 13 -3 -4 27 1.9 tea",
          "l 0 -2 13 -12 0 19 1.5 wood", "l 0 -4 18 12 -6 23 1.5 tea",
          "e -12 0 20 11 7 4 moss", "e -13 -1 22 8 6 3 moss", "e 11 -6 24 10 7 4 moss",
          "e 9 -7 26 7 5.5 2.8 lime", "e -4 -4 28 10 8 4 moss", "e -5 -5 31 7 5 3 lime",
        ]},
        {label: "松原浜の若松", at: [[-628, -303, .93, 18], [-562, -303, 1.03, -27], [-501, -322, .75, 132],
          [-448, -350, .79, 42], [-372, -382, .81, -44], [-66, -353, .86, -41], [-39, -334, 1.01, 143],
          [12, -293, .9, 86], [71, -278, .94, -99], [142, -234, .85, 38], [267, -183, .97, 127],
          [326, -151, .93, -63], [384, -115, .83, 49], [459, -102, .91, 77]], parts: [
          "l -5 0 0 -2 1 18 1.45 wood", "l -3 0 10 7 -1 13 1.25 wood", "l -3 0 8 -9 2 11 1 wood",
          "e -10 2 12 6 5 3 moss", "e 7 -1 14 7 5 3.3 moss", "e -2 1 18 8 5.3 4 moss",
          "e -3 2 20 4.8 4.4 2.15 lime",
        ]},
        {label: "浜辺の草", at: [[-641, -325, .8, 83], [-582, -354, .91, 17], [-504, -367, .81, 43],
          [-75, -348, .82, 72], [3, -320, .71, 151], [55, -295, .86, -18], [131, -258, .83, 81],
          [273, -193, .79, -32], [294, -185, .75, 93], [335, -159, .78, 36], [412, -129, .75, 117]], parts: [
          ...[[-6, -2, -10, 0, 8], [-2, 4, -4, 2, 11], [0, -1, 1, -2, 13], [4, 1, 7, 4, 10], [8, -3, 11, -5, 8]].map(
            ([x, y, ex, ey, z], i) => `l ${x} ${y} 0 ${ex} ${ey} ${z} ${i % 2 ? 1.1 : .85} ${i % 2 ? "moss" : "lime"}`),
        ]},
        {label: "表御殿の敷石", surface: true, at: [[-532, -27, 2.15, 350], [-481, -17, 1.76, 350]], parts: [
          "b 0 0 0 30 23 .6 2 tan", "b 0 -1 0 28 21 .58 2 ash", "b 0 17 0 27 2 .59 0 slate",
          ...[-22, -14, -6, 2, 10, 18].map(x => `b ${x} 16 0 .4 2 .59 0 steel`),
        ]},
        {label: "表御殿の広間", at: [[-537, -35, 1.25, 349]], parts: [
          "b 0 0 2 29 15 2 1 slate", "b 0 0 11 26 10 8 0 iv", "b 0 10 10 25.3 1 5.3 0 deep",
          ...[-22, -15, -8, 0, 8, 15, 22].map(x => `l ${x} 11 4 ${x} 11 16 1.32 wood`),
          "b 0 12 3.9 25 2.4 1 0 tea", "b 0 15 1 7.2 3.5 1 0 ash", "b 0 9 17.4 27 3.4 1 0 tan",
          ...roof(0, -1, 19, 29, 15, 8),
        ]},
        {label: "表御殿の座敷棟", at: [[-594, -60, 1.07, 349], [-472, -11, 1.02, 348], [-555, -82, .96, 350]], parts: [
          "b 0 0 2 21 12 2 1 slate", "b 0 0 9 18 9 6 0 tan", "b 0 9 9 17.8 1.2 3.9 0 iv",
          ...[-15, -9, -3, 3, 9, 15].map(x => `l ${x} 10 4 ${x} 10 15 .9 tea`),
          "b 0 12 3.3 18 2.5 1.1 0 wood", ...roof(0, -1, 15, 21, 12, 6),
        ]},
        {label: "玄宮園の池と中島", surface: true, at: [[255, 536, 3.65, 350]], parts: [
          "e -4 1 0 30 21 .7 moss", "e 11 -4 0 22 18 .7 moss", "e -4 1 0 28.6 19.6 .8 sea",
          "e 11 -4 0 20.5 16.8 .8 sea", "e -15 7 0 15 14 .75 sea", "e 8 7 0 21 11 .8 sea",
          "e -13 -5 0 6.4 4.8 .9 moss", "e -15 -5 0 4.5 3.1 .85 lime", "e 7 6 0 6.2 5.1 .9 moss",
          "e 10 7 0 3.5 3.2 .85 lime", "e 20 -9 0 4.3 3.4 .8 moss", "e -3 11 0 3.3 2.7 .8 moss",
          "l -22 5 0 -15 5 0 .65 ice", "l 14 0 0 24 0 0 .55 ice", "l -1 -10 0 6 -10 0 .65 ice",
        ]},
        {label: "玄宮園の池沿いの園路", surface: true, span: 40, runs: [[[131, 491], [167, 466], [218, 449],
          [282, 445], [346, 449], [394, 465], [427, 501], [431, 548], [405, 597], [348, 617], [286, 622],
          [218, 598], [173, 573], [135, 555], [106, 539], [131, 491]]], parts: [
          "b 0 0 0 20 5.1 .6 0 tan", "b 0 -4.4 0 20 .8 .62 0 tea", "b 0 4.4 0 20 .75 .62 0 tea",
          ...[-13, -3, 7, 15].map(x => `e ${x} -.9 0 1.1 .6 .56 iv`),
        ]},
        {label: "玄宮園の鳳翔台", at: [[285, 458, 1.13, 348]], parts: [
          "e 0 -3 2 20 14 3 slate", "e 0 -2 5 18 12 3 moss", "b 0 1 8 14.5 9.2 1.3 1 wood",
          "b 0 13 2 4.4 3.5 1.35 0 slate", "b 0 11 4.6 4.4 3.5 1 0 ash", "b 0 9.6 6.5 4.4 2.9 1 0 wood",
          "b 0 -4 13 13 5.8 4.5 0 tan", "b 0 1.5 13 12 1 3.4 0 iv", "a 12 8 8 12 8 20 1.15 wood",
          "a 12 -8 8 12 -8 20 1.15 tea", "l -13 8 18 13 8 18 .95 wood", ...roof(0, -2, 20, 16, 11, 6),
        ]},
        {label: "玄宮園の臨地閣と休み所", at: [[149, 502, 1.02, 268], [356, 606, .84, 167]], parts: [
          "b 0 0 2 13 9 2 1 ash", "b 0 0 5 12 8 1.2 0 wood", "b 0 -4 11 10 4.4 4.5 0 tan",
          "a 10 -7 4 10 -7 17 1.15 tea", "a 10 7 4 10 7 17 1.15 tea", "l -11 7 8 11 7 8 .91 wood",
          "b 0 9 2 5 2.2 1.5 0 slate", ...roof(0, -1, 17, 14, 10, 5),
        ]},
        {label: "玄宮園の渡り橋", at: [[199, 509, 1.05, 352], [322, 523, .96, 30]], parts: [
          "e 0 0 3.7 20 5.8 2.5 tea", "b 0 0 5.1 20 5.4 1.25 0 tan", "b -18 0 2 3 5.4 2 0 slate",
          "b 18 0 2 3 5.4 2 0 slate", "a 18 4.8 3 18 4.8 8 1.04 wood", "a 18 -4.8 3 18 -4.8 8 1.04 wood",
          "l -18 4.8 8 18 4.8 8 .85 tea", "l -18 -4.8 8 18 -4.8 8 .85 tea",
        ]},
        {label: "京橋口から続く町並みの通り", surface: true, span: 45, runs: [[[426, 386], [515, 389], [615, 425], [759, 459]],
          [[516, 390], [529, 471], [560, 535], [613, 597]]], parts: [
          "b 0 0 0 22.5 10 .7 0 tan", "b 0 0 0 22.5 7.2 .75 0 ash", "b 0 -8.6 0 22.5 1.9 .82 0 slate",
          "b 0 8.7 0 22.5 1.7 .82 0 slate",
          ...[-16, -8, 0, 8, 16].flatMap(x => [`b ${x} -8.7 0 .48 1.4 .83 0 steel`, `b ${x} 8.7 0 .48 1.4 .83 0 steel`]),
        ]},
        {label: "夢京橋の白壁と黒格子の町家", at: [[437, 355, 1, 2], [486, 357, .94, 8], [533, 368, 1.12, 18],
          [582, 383, 1.04, 19], [632, 402, 1.09, 13], [567, 461, .95, 258], [598, 515, 1.02, 237]], parts: [
          "b 0 0 1 18 12 1 1 slate", "b 0 0 9 16 10 8 0 iv", "b 0 10 7 15.7 1 5 0 deep",
          ...[-14, -11, -8, -5, 5, 8, 11, 14].map(x => `l ${x} 11 2 ${x} 11 12 .75 ink`),
          "b 0 11 5 3.2 .9 4.6 0 tea", "b 0 11 14 8.5 .9 1.8 0 deep", "b 0 12 11 17 2.1 1.15 0 slate",
          ...roof(0, 0, 17, 18, 13, 6),
        ]},
        {label: "城下の蔵と裏庭", at: [[476, 432, .98, 182], [603, 459, 1.01, 201], [647, 478, .96, 198],
          [626, 550, 1.04, 230], [439, 461, .84, 8]], parts: [
          "b 0 0 2.1 13 10 2.1 1 slate", "b 0 0 10 12 9 8 1 iv", "b 0 9.2 10 3.4 1.1 5.9 0 deep",
          "b 0 9.9 10 2.7 .68 5 0 wood", "b 0 9 4 11.5 1 1.1 0 ash", "b 0 9 15 12 1 .75 0 ash",
          ...roof(0, 0, 18, 14, 10, 5),
        ]},
        {label: "池畔と御殿裏の庭木", at: [[-620, -122, .92, 37], [-556, 3, .92, 147], [-510, 19, .91, 23],
          [-462, -45, 1.02, 52], [-452, 16, .81, -48], [104, 530, 1.02, 77], [135, 568, 1.13, 49],
          [174, 601, .96, 32], [208, 610, 1.04, 130], [267, 619, .89, -52], [316, 616, .9, 82],
          [393, 593, 1.03, -49], [418, 560, 1.08, 38], [403, 518, .92, 111], [371, 474, 1.1, 24],
          [334, 460, .98, 150], [231, 456, 1, 77], [182, 477, .96, 22]], parts: [
          "l -4 0 0 -2 -1 22 1.8 wood", "l -2 -1 11 9 1 19 1.4 tea", "l -4 0 8 -13 1 14 1 tea",
          "e -12 1 15 8.3 6.5 3.9 moss", "e 9 2 20 10 7 4.3 moss", "e -3 -1 23 9 7.3 5 moss",
          "e -4 -2 26 6.4 5.7 3.4 lime", "e 9 -1 23 6 5.6 3.2 lime", "e 11 -8 3 7 5.5 3.5 moss",
        ]},
      ],
    });

  const finalField = (base => {
    const lakeMaterials = new Set(["water", "shoalWater", "beach"]);
    const shorePlants = new Set(["松原浜の松林", "松原浜の若松", "浜辺の草"]);
    const shapeShore = ([side, depth, ...rest]) => [
      side, depth - Math.max(0, 38 - Math.abs(side + 91) * .145), ...rest,
    ];
    const wallEnd = ([side, depth, ...rest]) => {
      if (side === 32) return [28,316,...rest];
      if (side === 65) return [60,351,...rest];
      return [side,depth,...rest];
    };

    return withJapanFortEntrance({
      ...base,
      fortScale: 1.55,
      fort: [
        ...base.fort.map(part => part.replace(/^b -4 (15 18|17 12|21 8|25 4) /, "b 0 $1 ")),
        "b 0 28 1.5 6.4 3 1.5 0 ash",
      ],
      terrain: {
        ...base.terrain,
        features: base.terrain.features.map(feature => {
          if (lakeMaterials.has(feature.material)) return {...feature, points: feature.points.map(shapeShore)};
          if (feature.shape === "ridge" && feature.level === 80) {
            return {...feature, points: [[-667,-211],[-585,-177],[-521,-102],[-467,-28],[-407,32],[-353,85],[-302,110]],
              width: 86, level: 71};
          }
          if (feature.material === "path" && feature.points[0][0] === -259) {
            return {...feature, points: [[-259,192],[-243,152],[-274,101],[-337,40],[-336,-40],[-324,-116],
              [-316,-174],[-324,-215],[-329,-267]]};
          }
          return feature;
        }),
      },
      props: base.props.map(prop => {
        if (shorePlants.has(prop.label)) return {...prop, at: prop.at.map(shapeShore)};
        if (prop.label === "内堀の石垣") return {...prop, runs: prop.runs.map(run => run.map(wallEnd))};
        if (prop.label === "石垣の隅石") return {...prop, at: prop.at.map(wallEnd)};
        if (prop.label === "表御殿の敷石" || prop.label === "表御殿の座敷棟") {
          return {...prop, at: prop.at.map(([side,depth,...rest]) =>
            [side, depth + (side > -490 ? 33 : 0), ...rest])};
        }
        if (prop.label === "池畔と御殿裏の庭木") {
          return {...prop, at: prop.at.map(point => {
            if (point[0] === -462) return [-420,97,.96,52];
            if (point[0] === -452) return [-441,47,.81,-48];
            if (point[0] === 231) return [199,495,.94,77];
            if (point[0] === 182) return [171,470,.96,22];
            return point;
          })};
        }
        return prop;
      }),
    }, 49);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
