"use strict";

(() => {
  function bridgeSpan(height, slope, finials) {
      const deck = x => height + x * slope;
      return [
        ...[-20, -10, 0, 10, 20].map(x => `b ${x} 0 ${deck(x)} 5.2 7 1.4 0 tan`),
        ...[-18, 18].flatMap(x => [
          `l ${x} -4 0 ${x} -4 ${deck(x)} 1.7 wood`, `l ${x} 4 0 ${x} 4 ${deck(x)} 1.7 wood`,
          `l ${x} -6 ${deck(x) - 8} ${x} 6 ${deck(x) - 8} 1.1 tea`,
        ]),
        ...[-6.8, 6.8].flatMap(y => [
          `l -25 ${y} ${deck(-25) + 4} 25 ${y} ${deck(25) + 4} 1.15 wood`,
          ...finials.flatMap(x => [
            `l ${x} ${y} ${deck(x)} ${x} ${y} ${deck(x) + 6} 1.05 tan`,
            `e ${x} ${y} ${deck(x) + 6.6} 1.25 1.25 1.45 gold`,
          ]),
        ]),
      ];
    }
    const thatchedRoof = Array.from({length: 16}, (_, i) =>
      `b 0 -5 ${30 + i} 24 ${15 - i * .91} 1.15 .7 ${i < 2 ? "wood" : "tea"}`);
    const ridgeLogs = Array.from({length: 10}, (_, i) => {
      const x = (i - 4.5) * 3.3;
      return `l ${x} -9.5 46 ${x} -.5 46 1.2 tan;e ${x} -.4 46 1.25 1 1.25 gold;e ${x} -9.6 46 1.25 1 1.25 gold`;
    });
    const torii = [
      "a 12 0 0 10 0 26 1.95 tan", "l -14 0 20 14 0 20 1.45 wood",
      "l -18 0 28 18 0 28 2 tan", "l -19 0 30 19 0 30 1.25 iv",
    ];
    const bridgeFoot = [
      "b 0 0 1.4 13.5 7.6 1.4 0 slate", "b 0 0 2.8 13.5 7.15 .9 0 tan",
      "l -12.3 -7.4 2 12.3 -7.4 2 1 wood", "l -12.3 7.4 2 12.3 7.4 2 1 wood",
      ...[-9, -4, 2, 8].map(x => `b ${x} 0 3.55 .38 6.4 .4 0 wood`),
    ];
    const isuzu = [[-940, -214], [-789, -151], [-659, -100], [-549, -44], [-460, 26], [-388, 92],
      [-313, 159], [-245, 222], [-171, 285], [-74, 364], [29, 443], [132, 512], [241, 553],
      [352, 568], [459, 554], [553, 500], [620, 430], [666, 332], [687, 224], [701, 104],
      [730, -25], [786, -168], [846, -330], [920, -525]];
    const tributary = [[429, -490], [485, -398], [505, -299], [538, -214], [574, -145],
      [622, -56], [663, 27], [701, 104]];

    const baseField = ({
      id: 24, key: "mie", prefecture: "三重県", name: "五十鈴川と宇治橋",
      site: "伊勢市・伊勢神宮 内宮と五十鈴川",
      landmark: "伊勢神宮 内宮 正殿",
      description: "五十鈴川が森を囲うように大きく曲がり、浅瀬に小石の洲がのぞく。宇治橋を渡ると玉砂利の参道が続き、川辺には石畳の御手洗場がある。",
      sources: [
        ["伊勢神宮・社殿の建築", "https://www.isejingu.or.jp/about/architecture/"],
        ["伊勢神宮・内宮と正宮", "https://www.isejingu.or.jp/about/naiku/"],
        ["伊勢神宮・宇治橋と五十鈴川", "https://www.isejingu.or.jp/about/naiku/ujibashi.html"],
        ["伊勢神宮・神宮の自然", "https://www.isejingu.or.jp/nature/"],
        ["伊勢神宮・内宮の神域案内図", "https://www.isejingu.or.jp/asset/pdf/download/map_naikugeku.pdf#page=1"],
        ["伊勢市景観計画・宇治橋付近の河原と自然石の護岸", "https://www.city.ise.mie.jp/_res/projects/default_project/_page_/001/007/826/iseshikeikankeikaku0329.pdf#page=86"],
        ["伊勢神宮・御稲御倉と忌火屋殿", "https://www.isejingu.or.jp/visit/map/index.html"],
        ["伊勢神宮・参道の神楽殿", "https://www.isejingu.or.jp/about/kaguraden/"],
      ],
      terrain: {
        base: "land", type: "river", path: "gravel", forms: [],
        colors: {ground: "#87996a", water: "#347d7d", rock: "#808177", plant: "#42664d",
          path: "#d0c4a4", sky: "#aecac5", forest: "#3b6250", lightGrass: "#718a60",
          shallows: "#6b9e91", gravelSand: "#bcc099", cobble: "#9e9a8b"},
        features: [
          {shape: "ridge", points: [[-111, -366], [16, -416], [164, -353], [252, -337], [367, -365], [486, -298], [562, -243]],
            width: 142, level: 102, edge: 17, material: "forest"},
          {shape: "ridge", points: [[-25, -282], [93, -270], [180, -243], [264, -225], [349, -207], [480, -142]],
            width: 88, level: 77, edge: 13, material: "plant"},
          {shape: "ridge", points: [[-757, 230], [-639, 241], [-562, 279], [-501, 328], [-394, 391], [-255, 486], [-163, 540]],
            width: 125, level: 77, edge: 15, material: "plant"},
          {shape: "area", points: [[-71, 166], [-3, 167], [89, 227], [175, 274], [308, 301], [444, 273],
            [557, 233], [575, 319], [533, 414], [454, 470], [340, 493], [258, 486], [141, 455], [2, 350], [-106, 241]],
            level: 41, edge: 21, material: "lightGrass"},
          {shape: "line", points: tributary, width: 40, level: 15, edge: 7, material: "gravelSand"},
          {shape: "line", points: tributary, width: 28, level: 7, edge: 5, material: "water"},
          {shape: "line", points: isuzu, width: 92, level: 20, edge: 14, material: "gravelSand"},
          {shape: "line", points: isuzu, width: 79, level: 11, edge: 8, material: "shallows"},
          {shape: "line", points: isuzu, width: 71, level: 7, edge: 6, material: "water"},
          {shape: "area", points: [[-586, -45], [-542, -28], [-505, 8], [-471, 56], [-478, 65], [-509, 53], [-547, 11], [-575, -20]],
            level: 16, edge: 4, material: "gravelSand"},
          {shape: "area", points: [[317, 541], [361, 532], [400, 531], [447, 517], [465, 520], [450, 537],
            [412, 553], [370, 560], [335, 556]], level: 15, edge: 5, material: "gravelSand"},
          {shape: "area", points: [[571, 425], [589, 401], [607, 381], [628, 353], [632, 369], [617, 400], [595, 430], [579, 437]],
            level: 15, edge: 4, material: "gravelSand"},
          {shape: "line", points: [[-105, 203], [-65, 170], [-44, 134], [-48, 90], [-98, 51], [-148, 0], [-219, -54],
            [-260, -110], [-297, -192], [-332, -263]], width: 16, level: 35, edge: 4, material: "path"},
          {shape: "line", points: [[-58, 155], [-36, 205], [-18, 254], [10, 297], [47, 333]],
            width: 10, level: 33, edge: 3, material: "path"},
          {shape: "area", points: [[28, 325], [49, 319], [76, 337], [62, 359], [32, 350], [21, 334]],
            level: 26, edge: 4, material: "cobble"},
          {shape: "line", points: [[-245, 373], [-278, 400], [-289, 444], [-308, 483]],
            width: 16, level: 35, edge: 5, material: "path"},
        ],
      },
      fort: [
        "b 0 -4 1 29 19 1 1 ash", "b 0 -5 11 24 14 2.2 0 wood",
        ...[-20, -10, 0, 10, 20].flatMap(x => [-16, 6].map(y =>
          `l ${x} ${y} 0 ${x} ${y} 29 1.8 tan`)),
        "b 0 -6 21 21 10.8 9 0 tan", "b 0 5 21 20 1.2 7.05 0 wood", "b 0 7 21 4.9 1.2 8 0 deep",
        ...[-17, -10, 10, 17].map(x => `l ${x} 6.5 13 ${x} 6.5 29 1.1 iv`),
        "b 0 -5 13.4 25 15 1.25 0 iv", "a 7 11 18 23 11 18 1.1 tan",
        ...[8, 15, 22].map(x => `a ${x} 11 14 ${x} 11 19 1.05 wood`),
        "b 0 13 10 6 3 1.15 0 tan", "b 0 16 8 6 3 1.15 0 tan", "b 0 19 6 6 3 1.15 0 tan",
        "b 0 22 4 6 3 1.15 0 tan", "b 0 25 2 6 3 1.3 0 tan",
        "a 26 -5 2 26 -5 44 1.7 tan", "a 23 -19 30 23 -5 45 1.4 tan",
        "a 23 9 30 23 -5 45 1.4 tan", ...thatchedRoof,
        "b 0 -5 45 25 2 1.1 .6 wood", ...ridgeLogs,
        "a 24 -18 30 24 4 55 1.6 tan", "a 24 8 30 24 -14 55 1.6 tan",
        "a 24 3 54 24 5 56 1.25 gold", "a 24 -13 54 24 -15 56 1.25 gold",
        "a 31 -22 6 31 10 6 1.1 wood", "a 31 -22 9 31 10 9 1.1 tan",
        ...[-22, -14, -6, 2, 10].map(y => `a 31 ${y} 1 31 ${y} 10 1.3 tan`),
      ],
      props: [
        {label: "宇治橋の内宮側", parts: bridgeSpan(24.6, -.096, [-20, -3, 14]), at: [[-134.1, 238.7, 1.23, 309]]},
        {label: "宇治橋の中央", parts: bridgeSpan(27, 0, [-13, 13]), at: [[-171.8, 285.3, 1.23, 309]]},
        {label: "宇治橋の入口側", parts: bridgeSpan(24.6, .096, [-14, 3, 20]), at: [[-209.6, 332, 1.23, 309]]},
        {label: "宇治橋の橋詰", parts: bridgeFoot, at: [[-109, 208, 1.24, 309], [-239, 369, 1.24, 309]]},
        {label: "宇治橋の大鳥居", parts: torii, at: [[-105, 203, 1.12, 39], [-242, 373, 1.22, 39]]},
        {label: "宇治橋の木除杭", at: [[-144, 308, .94, 309], [-174, 342, .94, 309]], parts: [
          "l -10 0 0 -10 0 10 1.45 tea", "l 0 -.5 0 0 -.5 12 1.5 wood", "l 10 .5 0 10 .5 10 1.45 tea",
          "l -10 0 9 10 .5 9 .9 wood", "l -10 0 5 0 -.5 9 .73 tea", "l 0 -.5 9 10 .5 5 .73 tea",
        ]},
        {label: "参道脇の手水舎", at: [[-62, 228, 1.05, 241]], parts: [
          "b 0 0 1.5 13.5 10 1.5 1 ash", "b 0 0 3.2 12 9 1 0 slate",
          "a 9.2 -6.2 3 9.2 -6.2 19 1.35 wood", "a 9.2 6.2 3 9.2 6.2 19 1.35 wood",
          "b 0 0 5 7.8 3.8 2.3 1 ash", "b 0 0 7.3 7.8 3.9 .8 1 steel",
          "b 0 0 7.95 6.5 2.9 .5 0 sea", "l -7 0 8 -2.2 0 8 .8 tan", "l 2.3 1 8 6.6 1 8 .7 tan",
          ...Array.from({length: 6}, (_, i) => `b 0 0 ${19 + i} ${14 - i * .78} ${10.5 - i * 1.75} 1 1 ${i ? "sea" : "deep"}`),
          "b 0 0 25 10.3 1.35 1 1 moss",
        ]},
        {label: "神宮林の杉と檜", at: [
          [10, -283, 1.16, 79], [40, -293, .97, 12], [65, -250, 1.04, 155], [96, -271, .91, -100],
          [126, -255, 1.20, 48], [122, -295, .87, -67], [164, -289, 1.08, 90], [185, -248, .92, 23],
          [223, -258, .96, -112], [251, -282, 1.13, 46], [257, -217, .89, 150], [282, -238, 1.17, 69],
          [321, -277, 1.03, -27], [344, -252, .93, 131], [379, -227, 1.22, -116], [421, -198, 1.10, 52],
          [445, -234, .88, 96], [463, -166, 1.06, -18], [496, -181, 1.06, 106],
          [-449, 291, 1.10, -14], [-428, 321, .96, 111], [-398, 292, 1.13, 93], [-380, 329, .94, 152],
          [-342, 335, 1.20, 17], [-318, 356, .88, -95], [-306, 377, 1.02, 29], [-313, 412, .91, 188],
          [-185, 432, 1.06, 49], [-175, 456, 1.13, -73], [-154, 475, 1.09, 132], [-166, 516, 1.12, -51],
          [-113, 501, .98, 122], [-88, 522, 1.08, 37],
        ], parts: [
          "l -6 2 0 -6 2 26 1.7 wood", "l 7 -1 0 7 -1 34 1.65 tea",
          "t -6 2 10 19 10 1 .78 moss", "t -6 2 18 15 7 0 .85 moss",
          "t -5 3 21 12 5 0 .8 lime", "t 7 -1 12 20 10 2.2 .76 moss",
          "t 7 -1 22 18 7.5 0 .8 moss", "t 8 0 27 13 5 0 .79 lime",
        ]},
        {label: "神宮林の楠", at: [[77, -298, .94, 132], [145, -279, 1.02, -55], [197, -273, 1.15, 42],
          [266, -260, .97, 79], [301, -258, .92, -122], [351, -289, 1.19, 178], [397, -259, 1.13, 12],
          [468, -197, .98, 91], [-465, 321, 1.07, 193], [-404, 346, .94, -25], [-374, 369, 1.12, 158],
          [-335, 396, .92, 21], [-189, 479, 1.06, -76], [-148, 499, .98, 110]], parts: [
          "l -2 0 0 0 0 22 2.35 wood", "l -1 0 14 -9 3 21 1.65 tea", "l 0 -1 13 10 -4 22 1.65 tea",
          "e -10 3 24 9 7 7 moss", "e 9 -3 25 10 8 8 moss", "e 0 0 30 10 8 8 moss",
          "e -9 2 29 6 5 4 lime", "e 4 -4 34 7 5 4 moss", "e 10 -3 29 6 5 5 lime",
        ]},
        {label: "神苑の松", at: [[92, 380, .85, 35], [130, 397, .98, 179], [176, 428, 1.10, -37],
          [352, 453, .91, 91], [399, 441, 1.03, -40], [430, 430, .82, 34]], parts: [
          "l -5 0 0 2 -1 11 1.8 tea", "l 2 -1 11 -2 0 24 1.6 wood", "l 0 -1 12 -12 -3 17 1.3 tea",
          "l 0 0 15 12 2 21 1.4 wood", "e -11 -3 18 9 5.7 3.1 moss", "e 11 2 21 9 6 3.1 moss",
          "e -2 0 24 10 6.2 3.9 moss", "e -2 1 26 6.2 5 2.7 lime",
        ]},
        {label: "川辺の葦", at: [[-543, 77, .94, 17], [-511, 105, .82, 42], [-479, 128, .94, 124],
          [-453, 175, 1.03, 17], [-423, 197, .87, 55], [-398, 226, 1.14, 69], [-353, 268, .88, 60],
          [-302, 314, .83, 46], [-259, 360, .79, 94], [250, 468, .87, 164], [276, 447, .93, 26],
          [328, 462, .89, 34], [462, 443, .94, 150], [505, 418, .96, 82], [538, 385, .88, 39]], parts: [
          ...[[-7, 0, 12], [-3, 3, 15], [0, -2, 16], [4, 1, 14], [8, -4, 12]].flatMap(([x, y, z], i) => [
            `l ${x} ${y} 0 ${x + i - 2} ${y + 1} ${z} .84 moss`,
            `l ${x} ${y} 2 ${x + (i % 2 ? 5 : -5)} ${y + 1} ${z - 4} .73 lime`,
            `e ${x + i - 2} ${y + 1} ${z - 1} 1 1 2 tea`,
          ]),
        ]},
        {label: "社殿を結ぶ玉砂利", surface: true, span: 42, runs: [
          [[-600, -257], [-536, -271], [-481, -289], [-427, -315], [-386, -314], [-378, -289]],
          [[-389, -30], [-345, 0], [-304, 28], [-258, 68], [-210, 110], [-168, 150], [-117, 191]],
          [[-490, -285], [-500, -320], [-526, -354]],
        ], parts: [
          "b 0 0 0 21 9.3 .58 0 tan", "b 0 0 0 21 7.8 .66 0 iv", "b 0 -8.6 0 21 .8 .68 0 ash",
          ...[-16, -7, 3, 12].flatMap(x => [`e ${x} 3.5 0 1.1 .85 .7 tan`, `e ${x + 2} -3.8 0 .95 .8 .71 ash`]),
        ]},
        {label: "神明造の御稲御倉", at: [[-491, -327, 1.21, 348]], parts: [
          "b 0 0 1 15.5 11 1 1 slate", "a 11.5 -7 1 11.5 -7 18 1.5 wood", "a 11.5 6 1 11.5 6 18 1.5 wood",
          "b 0 0 7.8 14 9.4 1.1 0 tan", "b 0 -1 14 12 7.5 6 0 wood", "b 0 7 14 11.6 .7 4.9 0 tan",
          "b 0 8 14 4 1 5 0 deep", "b 0 10 6.1 4.6 3.2 1 0 tan", "b 0 13 3.6 4.6 2.7 1 0 wood",
          ...[10, 14, 18].map(z => `b 0 7.3 ${z} 11.6 .56 .55 0 tea`),
          ...Array.from({length: 8}, (_, i) => `b 0 -1 ${19 + i} 15.9 ${10.5 - i * 1.2} 1 1 ${i < 2 ? "wood" : "tea"}`),
          "b 0 -1 27 15.7 1.65 .92 1 tan", "a 14 8 19 14 -4.5 32 1.15 tan", "a 14 -10 19 14 2.5 32 1.15 tan",
        ]},
        {label: "忌火屋殿と供え物の倉", at: [[-413, -360, 1.08, 350], [-554, -302, .93, 348],
          [-447, -260, .85, 345]], parts: [
          "b 0 0 1.1 18 10 1.1 1 ash", "b 0 -1 9.5 16 9 7.4 0 tan", "b 0 8 8.5 15.4 1 5.9 0 wood",
          "b 0 9 8.5 4.1 1 5 0 ink", "a 10.8 9 4 10.8 9 13.5 1.15 tan", "b 0 11.5 2.5 5.3 2.8 1 0 ash",
          "b 0 -1 15.8 19 12 1.05 1 deep",
          ...Array.from({length: 7}, (_, i) => `b 0 -1 ${17 + i} ${18.2 - .66 * i} ${11 - 1.5 * i} 1 1 ${i < 2 ? "moss" : "sea"}`),
          "b 0 -1 24.4 14.1 1.25 .9 1 deep",
        ]},
        {label: "御倉の木柵", span: 39, runs: [[[-581, -321], [-551, -338], [-503, -364], [-448, -387]],
          [[-469, -237], [-441, -245], [-400, -267]]], parts: [
          "b 0 0 2.7 19.5 2 2.7 0 wood", "l -19.5 0 6 19.5 0 6 1 tan",
          ...[-18, -12, -6, 0, 6, 12, 18].map(x => `l ${x} .3 0 ${x} .3 8.5 .82 tea`),
        ]},
        {label: "参道に面した神楽殿", at: [[-286, 67, 1.21, 26]], parts: [
          "b 0 0 2 28 15.6 2 1 ash", "b 0 0 11 24 12 7.6 0 tea", "b 0 12 11 23 1 5.4 0 deep",
          ...[-20, -12, -5, 5, 12, 20].map(x => `l ${x} 13 4 ${x} 13 19 1.22 tan`),
          "b 0 13 4 26 2.25 1.2 0 wood", "b 0 16 2 7 3.5 1.1 0 ash", "b 0 -1 19 28 15 1.2 1 slate",
          ...Array.from({length: 9}, (_, i) => `b 0 -1 ${20 + i} ${28 - i * .87} ${14.6 - i * 1.65} 1.18 1 ${i < 2 ? "deep" : "sea"}`),
          "b 0 -1 29 21.4 1.35 1.05 1 deep", "a 18 11 21 26 14 22.5 1 moss",
        ]},
        {label: "参集殿と参道の休み所", at: [[-207, 137, 1.16, 31], [-376, -13, 1, 33]], parts: [
          "b 0 0 1.6 21 12.5 1.6 1 slate", "b 0 0 9 18.3 10 6 0 wood", "b 0 10 9 17.5 1.1 4.3 0 tan",
          "b 0 11 8 6 1.1 4.5 0 deep", "a 13 10.7 3 13 10.7 15 1.3 wood", "a 6 10.8 3 6 10.8 15 1.1 tea",
          "b 0 12.8 4 20 2.8 1.4 0 tan", "b 0 15.2 2.1 7 2.3 1.1 0 ash",
          ...Array.from({length: 7}, (_, i) => `b 0 -1 ${15.6 + i} ${21 - i * .59} ${12 - i * 1.73} 1 1 deep`),
        ]},
        {label: "神路山の杉林と森の若木", at: [[-137, -368, 1.14, 20], [-97, -381, 1.04, 152],
          [-63, -337, 1.06, 48], [-35, -376, 1.17, -36], [9, -344, 1.13, 82], [46, -369, .9, 143],
          [92, -339, 1.12, 14], [126, -365, 1.17, -83], [155, -328, .92, 22], [204, -323, 1.08, 96],
          [247, -344, 1.03, -20], [282, -319, 1.11, 76], [335, -328, 1.07, 141], [381, -311, 1.12, 37],
          [424, -286, 1.14, 46], [454, -265, .99, -71], [492, -237, 1.09, 100], [526, -133, .98, 82],
          [546, -93, 1.12, -40], [503, -66, 1.04, 136], [565, -42, .96, 27], [579, 5, 1.15, 93],
          [551, 44, 1.08, 156], [598, 84, 1.09, 59], [565, 121, .96, 25], [590, 173, 1.06, -63],
          [-629, 272, 1.08, 24], [-603, 306, 1.06, 87], [-570, 269, .96, 158], [-539, 320, 1.17, 31],
          [-509, 285, 1.11, 66], [-473, 349, .91, -28], [-536, 389, 1.18, 66], [-498, 428, 1.04, 124],
          [-459, 413, 1.13, 39], [-430, 453, 1.11, 162], [-386, 461, 1.02, 122], [-348, 485, 1.15, 31],
          [-373, 530, 1.03, -42], [-313, 543, 1.05, 94], [-273, 565, 1.14, 28], [-220, 562, 1.01, -59]], parts: [
          "l -13 3 0 -12 2 34 1.6 tea", "l 1 -4 0 2 -4 45 1.85 wood", "l 13 5 0 13 5 22 1.45 tea",
          "t -12 2 12 23 9.1 .9 .81 moss", "t -12 2 21 15 6.6 0 .84 moss", "t 2 -4 15 30 11 1.1 .82 moss",
          "t 2 -4 28 18 8.1 0 .85 moss", "t 3 -1 35 11 4.6 0 .77 lime",
          "e 13 5 22 7.9 6.5 6.6 moss", "e 16 7 19 6.2 5.2 4 lime", "e -11 8 4 7.8 5.5 4.3 moss",
          "e 6 7 6 6.9 5.4 4.7 moss", "e -3 9 3.2 5.3 4.8 3.8 lime",
        ]},
      ],
    });

  const finalField = (base => {
    const bridgeShift = 64;
    const approach = [[-242,437],[-261,457],[-277,481],[-299,506],[-335,527],[-379,546],
      [-428,565],[-477,593],[-539,618],[-610,633],[-700,683]];
    const innerApproach = [[-105,267],[-72,239],[-53,205],[-47,151],[-58,101],[-98,51],[-148,0],
      [-219,-54],[-260,-110],[-297,-192],[-332,-263]];
    const riverBend = ([side, depth, ...placement]) => [
      side, depth + Math.max(0, Math.min(32, (-235 - side) * .38),
        Math.min(bridgeShift, (side + 459) * .34, (188 - side) * .26)), ...placement,
    ];
    const waterLevel = 7;
    const line = (points, width, level, material, edge = 4) => ({shape: "line", points, width, level, material, edge});
    const currents = [
      [[-651,-107],[-596,-82],[-548,-56],[-518,-34]],
      [[-472,9],[-439,36],[-406,67]],
      [[-381,82],[-348,111],[-314,142],[-287,177]],
      [[-254,207],[-212,246],[-173,280],[-131,315],[-99,341]],
      [[-50,371],[-14,398],[25,427],[68,454],[116,483]],
      [[153,502],[197,520],[240,533],[284,539]],
      [[312,546],[360,548],[406,541],[448,530]],
      [[480,512],[520,491],[551,464],[584,430]],
      [[608,393],[631,349],[650,299],[661,247]],
      [[674,184],[681,126],[691,65]],
    ].map(points => line(points.map(riverBend), 5, waterLevel, "currentWater", 3));
    const flowRuns = [currents[0], currents[4], currents[5]];
    const features = base.terrain.features.flatMap(feature => {
      const [side, depth] = feature.points[0];
      if (feature.shape === "ridge") {
        if (feature.material === "forest") {
          return {...feature, points: [[-111,-493],[16,-431],...feature.points.slice(2)]};
        }
        if (depth < 0) {
          return {...feature, points: [[-25,-386],[93,-302],...feature.points.slice(2)]};
        }
        return [
          {...feature, points: [[-757,236],[-639,254],[-555,305],[-474,363],[-421,425],[-416,474],[-469,514]],
            width: 94, level: 64},
          {...feature, points: [[-184,441],[-167,478],[-121,533],[-82,591]], width: 68, level: 58},
        ];
      }
      if (feature.material === "path") {
        if (depth === 373) return line(approach, 19, 35, "path", 6);
        if (depth === 203) return {...feature, points: innerApproach};
        return {...feature, points: [[-53,205],[-36,247],[-18,291],[10,335],[47,370]]};
      }
      if (feature.material === "water" && side < -400) return [{...feature, points: feature.points.map(riverBend)}, ...currents];
      if (["shallows", "gravelSand", "cobble"].includes(feature.material)) return {...feature, points: feature.points.map(riverBend)};
      return feature;
    });
    const grovePlacements = new Map([
      ["-137,-368", [-109,-421]], ["-63,-337", [-63,-362]],
      ["-348,485", [-402,494]], ["-373,530", [-454,500]],
      ["-313,543", [-204,580]], ["-273,565", [-245,588]],
    ]);
    const props = base.props.map(prop => {
      if (prop.label.startsWith("宇治橋") || prop.label === "参道脇の手水舎") {
        return {...prop, at: prop.at.map(([side, depth, ...placement]) => [side, depth + bridgeShift, ...placement])};
      }
      switch (prop.label) {
        case "神路山の杉林と森の若木":
          return {...prop, at: prop.at.map(([side, depth, ...placement]) => [
            ...(grovePlacements.get(side+","+depth) ?? [side, depth]), ...placement,
          ])};
        case "参道に面した神楽殿":
          return {...prop, at: [[-285,105,1.13,26]]};
        case "参集殿と参道の休み所":
          return {...prop, at: [[-207,149,1.05,31],[-376,11,1,33]]};
        case "神宮林の杉と檜":
        case "神宮林の楠":
          return {...prop, at: prop.at.map(([side, depth, ...placement]) => [
            side, side > -210 && depth > 410 ? depth + 24 : depth, ...placement,
          ])};
        case "神苑の松":
          return {...prop, at: [[92,412,.82,35],[130,439,.85,179],[159,452,.88,-37],...prop.at.slice(3)]};
        case "川辺の葦":
          return {...prop, at: prop.at.map(point => riverBend(point[0] === -259 ? [-287,346,...point.slice(2)] : point))};
        case "社殿を結ぶ玉砂利":
          return {...prop, runs: [
            prop.runs[0], [[-403,-8],[-356,23],[-312,57],[-263,91],[-220,128],[-175,170],[-137,213],[-115,256]],
            prop.runs[2],
          ]};
        default:
          return prop;
      }
    });

    return withJapanFortEntrance({
      ...base,
      terrain: {
        ...base.terrain,
        colors: {...base.terrain.colors, water: "#34777b", currentWater: "#4b8686", shallows: "#6c9e91"},
        features,
      },
      fortScale: 1.60,
      props,
      build(art, kit) {
        const field = buildJapanField(art, kit, this);
        const waterDrop = 10 * createFieldTerrainGrid().cell - waterLevel;
        const {pitch} = art.camera;
        return {...field, hasMotion: true, paintMotion(ctx, scene, seconds) {
          field.paintMotion(ctx, scene, seconds);
          const {width, middle, scale} = scene;
          ctx.save();
          ctx.strokeStyle = "rgba(167, 208, 197, .32)";
          ctx.lineWidth = Math.max(1, 1.4 * scale);
          ctx.setLineDash([9 * scale, 19 * scale]);
          for (const [index, {points}] of flowRuns.entries()) {
            ctx.lineDashOffset = -((seconds ?? 0) * 15 + index * 11) * scale;
            ctx.beginPath();
            for (const [side, depth] of points) {
              ctx.lineTo(width / 2 + side * scale, middle + (depth * pitch + waterDrop) * scale);
            }
            ctx.stroke();
          }
          ctx.restore();
        }};
      },
    }, 46);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
