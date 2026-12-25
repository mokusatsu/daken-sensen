"use strict";

(() => {
  const warehouses = [[-22, 25, 10, "clay"], [0, 27, 12, "wood"], [22, 32, 13, "clay"]];
    const warehouseRoofs = warehouses.flatMap(([x, eaves, rise, gable]) =>
      Array.from({length: rise}, (_, row) => {
        const roofWidth = 12 - 10.7 * row / rise;
        return [
          `b ${x} -4 ${eaves + row + 1} ${roofWidth} 21 .8 0 ${row % 3 ? "slate" : "deep"}`,
          `b ${x} 16.5 ${eaves + row} ${roofWidth - 1} 1 .75 0 ${gable}`,
        ];
      }).flat());
    const waterways = [
      {width: 36, points: [[-945, 37], [-760, 55], [-644, 84], [-566, 132], [-493, 155], [-421, 188], [-347, 220],
        [-308, 268], [-256, 281], [-152, 273], [-51, 277], [20, 320], [57, 365], [103, 400], [184, 453], [284, 482],
        [337, 522], [356, 580], [450, 616], [653, 648], [934, 690]]},
      {width: 25, points: [[-942, -420], [-752, -424], [-616, -473], [-498, -456], [-454, -391], [-388, -375],
        [-353, -407], [-314, -475], [-192, -487], [-108, -473], [-94, -423], [-60, -381], [101, -356], [221, -342],
        [273, -283], [334, -259], [472, -257], [553, -214], [665, -204], [934, -224]]},
      {width: 16, points: [[-644, 84], [-620, 207], [-593, 275], [-548, 324], [-548, 385], [-475, 435], [-415, 513],
        [-416, 685], [-440, 887]]},
      {width: 21, points: [[535, -226], [505, -147], [548, -75], [589, -35], [617, 45], [590, 120], [575, 219],
        [575, 308], [627, 348], [649, 425], [688, 525], [653, 648]]},
      {width: 14, points: [[337, 522], [272, 557], [203, 565], [170, 612], [184, 696], [148, 895]]},
    ];

    const baseField = ({
      id: 40,
      key: "fukuoka",
      prefecture: "福岡県",
      name: "水郷柳川の掘割",
      site: "柳川市三橋町江曲・柳川城外堀と鶴味噌並倉",
      landmark: "鶴味噌並倉",
      description: "低く平らな城下町を掘割が囲み、角を曲がって細い水路へ分かれる。石積みの岸と汲水場のそばをどんこ舟が通り、瓦屋根を連ねた赤煉瓦の並倉が水面に臨む。",
      sources: [
        ["柳川市・掘割", "https://www.city.yanagawa.fukuoka.jp/kanko/kawakudari/kawakudari_horiwari.html"],
        ["柳川市・鶴味噌並倉北棟・中棟・南棟", "https://www.city.yanagawa.fukuoka.jp/rekishibunka/bunkazai/kunibunkazai/5777.html"],
        ["柳川市・川下り", "https://www.city.yanagawa.fukuoka.jp/rekishibunka/bunkamatsuri/bunkamatsuri_kawakudari.html"],
        ["柳川市・水郷柳河保存活用計画（整備）", "https://www.city.yanagawa.fukuoka.jp/library/bunkazai/meishosuikyoyanagawahozonkatuyokeikaku/11chap8.seibi.pdf#page=10"],
        ["柳川市景観計画・城堀沿いの風景", "https://www.city.yanagawa.fukuoka.jp/library/download/03kurashi/06machidukuri/keikansingikai/121122885912.pdf#page=40"],
        ["柳川市観光公式サイト・川下り", "https://www.yanagawa-net.com/ohori/"],
        ["柳川市・並倉と御花を結ぶ川下りコース図", "https://www.city.yanagawa.fukuoka.jp/library/download/03kurashi/06machidukuri/yakan/yakankeikaku.pdf#page=10"],
        ["柳川市・水郷柳河の町割りと境内の樹叢", "https://www.city.yanagawa.fukuoka.jp/rekishibunka/bunkazai/kunibunkazai/kunibunkazai_suikyoyanagawa.html"],
        ["柳川市・掘割の水を引く屋敷の庭園", "https://www.city.yanagawa.fukuoka.jp/fs/2/4/1/2/1/_/kikaku20241223093603.pdf#page=1"],
      ],
      terrain: {
        type: "canal", base: "land", path: "stone",
        colors: {
          ground: "#a9ab8f", water: "#37857d", rock: "#737d77", plant: "#749d73", path: "#c5bca1", sky: "#cce5da",
          packedBank: "#958e76", garden: "#899b72", terrace: "#b3ab91", square: "#b6b6a1", pier: "#a5a899",
        },
        forms: [],
        features: [
          {shape: "area", points: [[-856, 96], [-711, 130], [-671, 238], [-632, 347], [-661, 469], [-808, 418],
            [-943, 352]], material: "garden", level: 42, edge: 14},
          {shape: "area", points: [[-602, 207], [-499, 223], [-471, 294], [-377, 341], [-327, 453], [-412, 491],
            [-508, 411], [-555, 312]], material: "terrace", level: 38, edge: 10},
          {shape: "area", points: [[-360, 328], [-222, 333], [-104, 339], [-29, 382], [-80, 445], [-227, 418],
            [-315, 392]], material: "garden", level: 40, edge: 11},
          {shape: "area", points: [[-20, 398], [57, 455], [163, 505], [204, 547], [137, 581], [75, 540], [-56, 497]],
            material: "square", level: 35, edge: 11},
          {shape: "area", points: [[279, -233], [363, -229], [450, -223], [493, -181], [469, -102], [342, -111],
            [285, -144]], material: "terrace", level: 40, edge: 11},
          {shape: "area", points: [[-62, -334], [78, -321], [182, -303], [221, -225], [165, -180], [8, -215],
            [-54, -250]], material: "garden", level: 40, edge: 12},
          {shape: "area", points: [[554, -170], [678, -178], [715, -136], [677, -70], [626, -37], [564, -70]],
            material: "garden", level: 43, edge: 11},
          ...waterways.map(({points, width}) => ({shape: "line", points, width: width + 13, material: "packedBank", level: 30, edge: 6})),
          ...waterways.map(({points, width}) => ({shape: "line", points, width: width + 5, material: "rock", level: 25, edge: 3})),
          ...waterways.map(({points, width}) => ({shape: "line", points, width, material: "water", level: 14, edge: 3})),
          {shape: "line", points: [[-458, -345], [-415, -321], [-377, -328]], width: 13,
            material: "pier", level: 28, edge: 4},
          {shape: "area", points: [[-271, 326], [-215, 328], [-215, 311], [-271, 309]], material: "pier", level: 31, edge: 3},
          {shape: "area", points: [[-269, 309], [-217, 311], [-217, 300], [-268, 298]], material: "pier", level: 23, edge: 3},
          {shape: "area", points: [[-267, 298], [-218, 300], [-218, 289], [-266, 288]], material: "pier", level: 16, edge: 3},
          {shape: "line", points: [[-925, 110], [-764, 119], [-677, 144], [-576, 183], [-508, 214], [-431, 237],
            [-361, 274], [-326, 329], [-267, 338], [-202, 334], [-103, 324], [-54, 332]],
            width: 8, material: "path", level: 35, edge: 4},
          {shape: "line", points: [[-478, -283], [-395, -292], [-330, -244], [-252, -176], [-123, -150], [-30, -112],
            [59, -49], [174, -5], [278, 49], [359, 84], [490, 82]], width: 12, material: "path", level: 35, edge: 5},
          {shape: "line", points: [[-252, -176], [-213, -99], [-144, -18], [-40, 47], [80, 122], [184, 169], [289, 235],
            [333, 268]], width: 9, material: "path", level: 35, edge: 4},
          {shape: "line", points: [[264, -228], [346, -206], [446, -190], [473, -152], [454, -92], [490, -40], [508, 23]],
            width: 8, material: "path", level: 35, edge: 4},
        ],
      },
      fortScale: 1.96,
      fort: [
        "b 0 -3 2 33 24 2 1 slate", "b 0 -3 5 33 23 1.4 1 ash",
        ...warehouses.map(([x, eaves]) => `b ${x} -4 ${(eaves + 5) / 2} 10.8 20 ${(eaves - 5) / 2} .3 clay`),
        "b 0 -4 11 32 19 6 0 clay", "b 0 16 8 33 1.1 2.2 0 tea",
        ...[12, 16, 20].flatMap((z, row) => Array.from({length: 16}, (_, col) => {
          const x = -30 + col * 4 + (row % 2) * 1.8;
          return `b ${x} 16 ${z} 1.8 1 .5 0 ${(row + col) % 3 ? "tea" : "apr"}`;
        })),
        ...warehouseRoofs,
        ...warehouses.map(([x, eaves, rise]) => `l ${x} -25 ${eaves + rise} ${x} 17 ${eaves + rise} .9 deep`),
        ...[-27, -17, -9, 8, 16, 24, 29].flatMap(x => [
          `b ${x} 17 13 1.9 1.1 3 .4 tea`, `e ${x} 17 16 2 1.3 2.2 tan`,
          `b ${x} 18 13.5 1.1 .7 2.7 0 deep`, `e ${x} 18 16 1.15 1 1.25 deep`,
        ]),
        "e -22 16 29 1.4 1 1.5 deep", "e 0 16 32 1.4 1 1.5 ink", "e 22 16 37 1.8 1.1 1.8 deep",
        "b 0 16 9 4.8 2.8 4.4 1 tan", "e 0 18 13 5.1 1.7 5.2 tan",
        "b 0 19 9 3.3 1.7 4.5 0 deep", "e 0 20 13 3.45 .9 3.6 deep",
        "b 0 25 2.5 7 7 2.5 1 slate", "b 0 24 4 6.8 5 1 0 ash", "b 0 30 1.3 7 3 1.3 1 ash",
        "b 0 21 6 6 1 .85 0 tan", "b 0 21 21 4 1 1 0 tan",
      ],
      props: [
        {
          label: "竿をさす船頭とどんこ舟", angle: 24,
          at: [[-605, 108, .92, 32], [-376, 208, 1.2, 24], [-164, 274, 1.32, -5],
            [-82, 277, .83, 5], [158, 431, 1.03, 33], [390, -258, .88, 181]],
          parts: [
            "e 0 0 3.5 31 7 3.5 wood", "e 0 0 6.4 30 7.5 2.1 tan", "e 0 0 8 26 6 2 void",
            "e 0 0 6 20 5.2 1.2 tea", "a 22 0 5 30 0 10 1.6 wood",
            ...[-10, 1, 11].map(x => `b ${x} 0 7.5 1.7 5 1 0 tan`),
            "b -15 0 7.7 4 5 .8 0 tea", "b 16 0 7.7 4 5 .85 0 tea",
            "b -18 0 13 2.3 2.4 4.5 .6 sky", "e -18 0 19 2.2 2.1 2.35 apr",
            "t -18 0 20 3 3.9 .6 1 gold", "l -17 1 16 -13 5 17 1.25 sky", "l -12 14 0 -15 2 29 .7 tan",
            "e -5 0 11 2.8 2.9 3 lil", "e -5 0 15 1.6 1.85 1.6 apr",
            "e 5 -2 11 2.7 2.8 3 clay", "e 5 -2 15 1.7 1.8 1.75 apr",
            "e 13 2 10 2.6 2.6 2.2 sea", "e 13 2 13 1.6 1.8 1.7 apr",
          ],
        },
        {
          label: "掘割に架かる石橋", angle: 125, at: [[-459, 171, 1.32, 115], [38, 342, 1.34, 141]],
          parts: [
            "b 0 0 11 33 7 11 1 ash", "b 0 0 22 31 7.5 1 .5 iv",
            ...[4, 8, 12, 16, 20].flatMap((z, row) => [
              `b 0 0 ${z} 33 7 .55 0 slate`,
              ...[-29, -19, -9, 1, 11, 21, 31].map(x => `b ${x - row % 2 * 3} 0 ${z + 2} .6 7 2 0 slate`),
            ]),
            ...Array.from({length: 18}, (_, z) => `b 0 0 ${z} ${26 * Math.sqrt(1 - (z / 18) ** 2)} 8 .6 0 void`),
            "k 31 0 18 3 7.6 1.3 ash", "k 33 0 15 1.4 7.8 1.3 slate",
            ...[-28, -15, 0, 15, 28].flatMap(x => [
              `b ${x} -6 25 1 1 3 0 iv`, `b ${x} 6 25 1 1 3 0 iv`,
            ]),
            "b 0 -6 28 29 1.2 .9 .45 iv", "b 0 6 28 29 1.2 .9 .45 iv",
            "a 29 -6 27 33 -6 23 1 ash", "a 29 6 27 33 6 23 1 ash",
          ],
        },
        {
          label: "石橋の取付坂", at: [[-481, 219, 1.2, 295], [-437, 123, 1.2, 115], [-4, 376, 1.2, 321],
            [79, 309, 1.2, 141]],
          parts: [
            ...Array.from({length: 22}, (_, step) => {
              const height = (step + 1) * .34;
              return `b ${step - 11} 0 ${height / 2} .85 7 ${height / 2} 0 ${step % 5 === 0 ? "slate" : "ash"}`;
            }),
            "l -8 -6 1 11 -6 8 .85 iv", "l -8 6 1 11 6 8 .85 iv",
          ],
        },
        {
          label: "城堀のシダレヤナギ", angle: 3,
          at: [[-545, 98, .96, 6], [-523, 203, 1.29, -9], [-334, 174, .89, 22], [-193, 332, 1.33, -13],
            [-148, 327, .77, 27], [98, 453, 1.13, 1], [465, -207, 1.05, 14], [570, 72, 1.01, -15]],
          parts: [
            "l -2 0 0 1 -1 24 2.5 tea", "l 1 -1 19 -8 0 32 1.7 wood", "l 0 0 18 9 -2 31 1.65 wood",
            "e -5 0 31 12 8 8 moss", "e 7 -3 30 11 8 7 moss", "e 1 1 35 12 8 5 lime",
            ...[[-15, 1, 27, 8], [-9, 6, 29, 10], [-4, 7, 31, 12], [3, 8, 31, 10], [10, 7, 29, 13], [17, 2, 27, 7], [13, -7, 30, 11]].flatMap(([x, y, top, tip]) => [
              `l ${x * .64} ${y * .64} ${top + 5} ${x} ${y} ${top} 1.6 moss`,
              `l ${x} ${y} ${top} ${x + .6} ${y + 1} ${tip} 1.2 moss`,
              `l ${x - 1} ${y + 1} ${top - 2} ${x - 1} ${y + 2} ${tip + 4} 1 lime`,
            ]),
          ],
        },
        {
          label: "石積みの裾のアシ", at: [[-609, 151, .92, 68], [-602, 172, 1.05, 73], [-589, 190, .67, 49],
            [-325, 301, .82, 49], [-300, 320, 1.08, 35], [-272, 326, .82, 10], [117, 458, .97, 31],
            [147, 470, .78, 29], [544, -117, .91, 58], [555, -98, .73, 53]],
          parts: [
            "e -6 0 2 12 4 2.4 moss", "e 5 1 2 10 5 2.2 moss",
            ...[[-14, -1, 6], [-10, 3, 12], [-6, -2, 13], [-2, 1, 9], [2, -1, 14], [7, 3, 9], [12, -2, 11],
              [16, 1, 6]].flatMap(([x, y, h]) => [
              `l ${x} ${y} 1 ${x + 1.7} ${y - 1} ${h} .8 moss`, `l ${x + 1.5} ${y - 1} ${h - 2} ${x + 2} ${y - 1} ${h} .85 tan`,
              `l ${x} ${y} 4 ${x - 3} ${y + 1} ${h - 2} .65 lime`,
            ]),
          ],
        },
        {
          label: "城下町の瓦屋根", angle: 18,
          at: [[-456, -287, 1.12, -8], [-579, 183, 1.11, 196], [-524, 212, .87, 194], [-269, 211, 1.1, 14],
            [261, -237, .96, 16], [365, -181, 1.18, 186], [426, -181, 1.02, 191]],
          parts: [
            "b 0 0 2 19 14 2 1 ash", "b 0 -2 11 17 11 8 .5 wood", "b 0 10 15 16 1 4 0 iv",
            "b 0 11 9 4 1.5 6 0 deep", "k 10 11 10 3 1.2 3.2 deep",
            ...[-15, -12, -9, 9, 12, 15].map(x => `l ${x} 12 4 ${x} 12 13 .62 tan`),
            "b 0 12 15 19 3 1 0 deep",
            ...Array.from({length: 11}, (_, row) => `b 0 -2 ${19 + row} 20 ${14 - row * 1.23} .9 .5 ${row % 3 ? "slate" : "deep"}`),
            "l -20 -2 30 20 -2 30 1.25 deep",
          ],
        },
        {
          label: "水辺の舟小屋", at: [[-410, -335, .94, 173], [-391, 263, 1.08, 199], [462, -154, .88, 59]],
          parts: [
            "b 0 0 2 16 11 2 1 ash", "b 0 -2 9 14 9 6.5 0 wood", "b 0 8 7 12 1 5 0 deep",
            "a 12 10 2 12 10 15 1.5 tea", "a 6 10 2 6 10 14 .85 tan",
            "b 0 -2 16 17 12 1 0 deep", "b 0 -3 18 17 9 1 0 slate", "b 0 -4 20 16 6 1 0 slate",
            "l -17 -6 21 17 -6 21 1.15 slate", "a 15 6 2 15 14 2 .95 wood",
          ],
        },
        {
          label: "表通りの町家と蔵",
          at: [[-473, 371, 1.44, 17], [-380, 352, 1.19, 29], [163, -251, 1.28, 13], [300, -188, 1.44, 15]],
          parts: [
            "b 0 0 2 30 21 2 1 ash", "b -12 -3 14 16 14 10 .65 wood", "b 19 -6 12 11 13 9 .6 iv",
            "b -12 11 18 16 1 4 0 tan", "b -12 12 23 17 .9 1.25 0 wood", "b 19 7 14 11 1 2.7 .3 deep",
            "b -13 12 10 11 1 6 .4 deep", "b -5 16 13 23 2 1 0 slate", "b -11 16 11 13 .8 2.6 0 sea",
            "l -28 17 4 -28 17 13 1.2 tea", "l 10 17 4 10 17 13 1.2 tea",
            ...[-23, -20, -17, -14, -11, -8, -5, -2, 1].map(x => `l ${x} 13 5 ${x} 13 12 .68 tan`),
            ...Array.from({length: 8}, (_, row) => `b -12 -3 ${24 + row} 18 ${16 - row * 1.85} .82 .5 ${row % 3 ? "slate" : "deep"}`),
            ...Array.from({length: 8}, (_, row) => `b 19 -6 ${22 + row} 12 ${14 - row * 1.78} .82 .5 ${row % 2 ? "deep" : "slate"}`),
            "l -30 -3 32 6 -3 32 1.1 deep", "l 7 -6 30 31 -6 30 1.1 deep",
            "b 19 11 5 4 2 3 0 tea", "e 24 16 5 3.15 3.15 4 tea", "e 16 16 4 2.7 2.7 3.3 clay",
          ],
        },
        {
          label: "水を引く囲い庭",
          at: [[-299, 349, 1.43, 7], [463, 294, 1.61, 15]],
          parts: [
            "b 0 0 1 30 24 1 1 moss", "e -6 5 2.4 17.5 12 1.4 ash", "e -6 5 3.2 15 10 1.1 sea",
            "l -17 6 4 -6 7 4 .75 ice", "l -11 1 4 1 2 4 .7 foam", "e 8 1 5 4 3.3 3 ash",
            "b 0 -21 5 27.5 1.8 4 0 ash", "b 0 -21 9 29 2.5 1 0 slate", "a 28 -21 9 28 17 9 1.25 slate",
            "a 28 -18 5 28 15 5 1.75 ash", "a 28 -19 2 28 16 2 1.55 ash",
            "l 23 10 2 21 8 12 1.75 tea", "l 21 8 10 12 6 20 1.3 wood",
            "e 14 6 17 10 6 4.3 moss", "e 25 9 15 7 5 4 moss", "e 13 7 20 7 4 2.9 lime",
            "e -23 -13 6 7.5 7 4.6 moss", "e -17 -15 5.5 6.3 5.5 3.9 lime",
            "b 14 -12 2 4 4 2 1 ash", "l 14 -12 2 14 -12 12 1.6 ash", "b 14 -12 13 3.3 3.1 2.2 .4 deep",
            "b 14 -12 16 4.3 4.3 1 .4 ash", "e 14 -12 17 1.7 1.6 1.6 slate",
          ],
        },
        {
          label: "掘割の曲がりを包む樹叢",
          at: [[-687, 278, 1.36, 5], [-674, 345, 1.56, 19], [-622, 379, 1.25, -14], [-424, 425, 1.28, 32],
            [-381, 452, 1.16, -13], [62, -282, 1.3, 14], [119, -295, 1.28, 31], [510, -66, 1.43, -8],
            [530, 246, 1.52, 31], [529, 317, 1.41, -20], [587, 387, 1.3, 18]],
          parts: [
            "l -18 1 0 -16 1 21 2.25 wood", "l 5 -4 0 4 -6 24 2.7 tea", "l 22 5 0 19 4 18 2 wood",
            "l -16 0 12 -6 0 24 1.4 tea", "l 3 -5 12 12 -1 23 1.9 tea",
            "e -20 0 21 13 10 9 moss", "e -13 -4 29 12 9 7 moss", "e -17 2 31 8 6 5 lime",
            "e 3 -5 29 16 12 10 moss", "e 9 2 24 13 10 9 moss", "e 3 -8 34 10 7 6 lime",
            "e 22 4 21 12 9 7 moss", "e 24 2 26 9 7 5 lime", "e -5 10 9 10 7 6 moss",
            "e 25 11 5 7 6 4 moss", "e -18 7 4 10 7 3 moss",
          ],
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.72;
    const oldSteps = new Set([
      "b 0 25 2.5 7 7 2.5 1 slate",
      "b 0 24 4 6.8 5 1 0 ash",
      "b 0 30 1.3 7 3 1.3 1 ash",
    ]);
    const fort = [
      ...base.fort.filter(part => !oldSteps.has(part)),
      "b 0 20 3 6.8 2 1 0 ash",
      "b 0 22 1.5 6.8 1.5 .5 0 slate",
      "b 0 24 .5 6.8 1.5 .5 0 ash",
    ];
    const quay = {
      shape: "area", material: "pier", level: 35, edge: 6,
      points: [[-431,-309],[-415,-342],[-390,-358],[-377,-376],[-348,-380],[-342,-345],[-352,-320],[-378,-297],[-411,-296]],
    };
    const bridgeAngle = 86, bridgeYaw = bridgeAngle*Math.PI/180;
    const bridgePlace = (offset, scale, angle) => [
      -120+offset*Math.cos(bridgeYaw), 275+offset*Math.sin(bridgeYaw), scale, angle,
    ];
    const props = base.props.map(prop => {
      if (prop.label === "掘割に架かる石橋") return {
        ...prop, at: [prop.at[0], bridgePlace(0, 1.34, bridgeAngle)],
      };
      if (prop.label === "石橋の取付坂") return {
        ...prop, at: [...prop.at.slice(0,2), bridgePlace(54, 1.2, bridgeAngle+180), bridgePlace(-54, 1.2, bridgeAngle)],
      };
      if (prop.label === "竿をさす船頭とどんこ舟") return {
        ...prop, at: prop.at.map(point => {
          if (point[0] === -164) return [-176, 275, ...point.slice(2)];
          if (point[0] === -82) return [-71, 277, ...point.slice(2)];
          return point;
        }),
      };
      if (prop.label === "城下町の瓦屋根") return {
        ...prop, at: prop.at.map(point => point[0] === -456 ? [-475, -280, ...point.slice(2)] : point),
      };
      if (prop.label === "水辺の舟小屋") return {
        ...prop, at: prop.at.map(point => point[0] === -410 ? [-448, -343, ...point.slice(2)] : point),
      };
      return prop;
    });
    return withJapanFortEntrance({
      ...base, fortScale, fort, props,
      terrain: {...base.terrain, features: [...base.terrain.features, quay]},
    }, 24.5*fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
