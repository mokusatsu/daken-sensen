"use strict";

(() => {
  const fort = [
      "b 0 -1 2 29 24 2 1 slate", "b 0 -1 5 27 22 1 0 steel", "b 0 -2 7 25 19 1 0 red",
      "b 0 27 1 8 7 1 0 slate", "b 0 25 3 8 6 1 0 ash", "b 0 22 5 7 6 1 0 steel",
      "b 0 -3 14 23 15 6 0 clay", "b 0 14 13 6 2 6 0 tea", "b 0 16 12 4 1 4.5 0 ink",
      "b 0 15 19 23 2 1 0 red", "b 0 -4 32 17 12 1.6 0 red",
      "b 0 -7 39 15 10 6 0 red", "b 0 4 39 13 1 5 0 clay",
    ];

    for (const x of [-24, -15, -5, 5, 15, 24]) {
      fort.push(`b ${x} 15 14 1.5 1.5 7 0 red`, `b ${x} 17 19 2.2 2 1.2 0 clay`,
        `b ${x} 19 10 .8 .8 2.8 0 red`);
    }
    for (const y of [-12, -3, 6]) {
      fort.push(`a 24 ${y} 7 24 ${y} 22 1.2 red`, `a 26 ${y} 9 26 ${y} 12 1 red`);
    }
    fort.push("a 8 19 11.8 25 19 11.8 .8 red", "a 25 -15 11.8 25 19 11.8 .8 red");

    // 五間の寄棟の上に、前へ流れる檜皮葺の三間社を重ねる。
    for (let layer = 0; layer <= 11; layer++) {
      fort.push(`b 0 -3 ${21 + layer} ${31 - 1.17 * layer} ${24 - 1.52 * layer} .7 0 ${layer < 2 ? "tea" : "wood"}`);
    }
    fort.push("l -27 19 22 -31 19 23 1 tea", "l 27 19 22 31 19 23 1 tea",
      "b 0 24 21 9 3 .8 0 wood", "b 0 20 23 8 3 1.2 0 wood");
    for (const x of [-15, -5, 5, 15]) {
      fort.push(`b ${x} 5 39 1.25 1.1 6 0 clay`, `b ${x} 9 34 .9 .9 3 0 red`);
    }
    for (const x of [-10, 0, 10]) {
      fort.push(`b ${x} 6 40 2.3 1.1 2 0 ink`, `b ${x} 7 40 .6 1 2.3 0 gold`);
    }
    fort.push("b 0 8 33 17 3 1.2 0 red", "b 0 10 36 17 1 1 0 clay", "a 17 -15 36 17 10 36 1 red");
    for (let layer = 0; layer <= 15; layer++) {
      const t = layer / 15;
      const front = 17 - 32 * t + 8 * t * t, rear = -23 + 16 * t;
      fort.push(`b 0 ${(front + rear) / 2} ${44 + layer} ${18.7 - 1.4 * t} ${(front - rear) / 2 + .8} .8 0 ${layer < 2 ? "tea" : "wood"}`);
    }
    fort.push("l -17 -7 60 17 -7 60 1 deep", "a 14 -7 60 18 -7 60 1 slate",
      "a 13 15 44 19 16 45 1 tea");

    const upperPond = [[-396, -4], [-342, 10], [-314, 41], [-279, 55], [-251, 98],
      [-262, 132], [-310, 146], [-349, 124], [-378, 97], [-402, 59]];
    const lowerPond = [[-296, 129], [-265, 142], [-215, 153], [-177, 179], [-158, 218],
      [-183, 255], [-252, 272], [-293, 253], [-321, 211], [-310, 171]];
    const kanda = [[-248, 251], [-234, 286], [-206, 327], [-164, 368], [-152, 402],
      [-109, 454], [-83, 527], [-56, 660], [-17, 783], [15, 911]];

    const stall = [
      "b 0 0 1 14 10 1 1 slate", "b 0 -1 9 13 8 7 0 tea", "b 0 8 8 8.5 1.2 5.8 0 deep",
      "a 10 8 2 10 8 15 1.1 wood", "b 0 11 13 13 3 1.3 0 wood", "b 0 13 11 9 1 1.5 0 red",
      "b 0 11 5 7 1 1.5 0 tan", "b 0 9 15 6 1 1.2 0 ash",
    ];
    for (let lift = 0; lift < 7; lift++) {
      stall.push(`b 0 -1 ${16 + lift} 14 ${10 - 1.32 * lift} .7 0 deep`);
    }

    const baseField = ({
      id: 22, key: "shizuoka", prefecture: "静岡県", name: "富士宮の湧玉池",
      site: "富士宮市宮町・富士山本宮浅間大社", landmark: "富士山本宮浅間大社本殿",
      description: "社叢の岩際から湧いた水が湧玉池の上池と下池を満たし、境内を出て神田川になる。石畳の参道から、右肩に宝永山が張り出す富士を望む。",
      sources: [
        ["富士宮市 富士山本宮浅間大社", "https://www.city.fujinomiya.lg.jp/1015150000/p001616.html"],
        ["静岡県 水の都ふじのくに水紀行 富士エリア", "https://www.pref.shizuoka.jp/kurashikankyo/shizenkankyo/mizu_miyako/1002389/1012426.html"],
        ["静岡県 富士山本宮浅間大社の桜", "https://www.pref.shizuoka.jp/kurashikankyo/shizenkankyo/sakura/1057743/1058370/1058384.html"],
        ["休暇村富士 富士山撮影スポット 富士宮市編", "https://www.qkamura.or.jp/fuji/blog/detail/?id=98689"],
        ["富士宮市 富士山本宮浅間大社の境内案内図", "https://www.city.fujinomiya.lg.jp/documents/1503/visuf8000000s59y.pdf#page=2"],
        ["静岡県 神田川ふれあい広場の親水池と東屋", "https://www.pref.shizuoka.jp/machizukuri/keikan/keikanshou/1003607/1044070/1042554.html"],
        ["富士宮市観光協会 お宮横丁", "https://fujinomiya.gr.jp/guide/8890/"],
      ],
      terrain: {
        type: "river", base: "land", horizon: -323,
        colors: {
          ground: "#a6ad84", water: "#347f89", rock: "#728497", plant: "#567c57", path: "#d2c6af", sky: "#bbdbe7",
          lava: "#566672", grove: "#58765e", sandCourt: "#c7b897", walking: "#a79984", garden: "#8fab73", street: "#a49b8e",
        },
        forms: [
          ["hill", 419, -147, 116, 74, 19, "plant"], ["ridge", 341, -231, 297, 121, 20, "plant"],
          ["cone", 198, -200, 248, 132, 105, "rock"], ["cone", 198, -200, 205, 103, 111, "snow"],
          ["cone", 338, -218, 138, 103, 69, "rock"], ["hill", 515, -261, 140, 78, 21, "plant"],
        ],
        features: [
          {shape: "area", points: [[-934, -382], [-726, -409], [-574, -373], [-421, -295], [-448, -179], [-499, -53], [-582, 58], [-728, 109], [-923, 79]], material: "grove", level: 47, edge: 25},
          {shape: "ridge", points: [[-754, -250], [-609, -144], [-520, -70], [-448, -18], [-387, 31]], width: 70, material: "plant", level: 70, edge: 8},
          {shape: "area", points: [[-439, -297], [-366, -336], [-251, -281], [-191, -203], [-216, -146], [-327, -112], [-427, -163]], material: "sandCourt", level: 35, edge: 8},
          {shape: "area", points: [[-165, -45], [-127, -98], [-43, -44], [46, 66], [45, 235], [-13, 298], [-123, 266], [-130, 146]], material: "garden", level: 35, edge: 9},
          {shape: "area", points: [[116, 240], [244, 223], [367, 269], [420, 355], [352, 424], [241, 451], [121, 398], [70, 330]], material: "garden", level: 36, edge: 13},
          {shape: "line", points: [[118, 259], [229, 243], [333, 281], [385, 345], [341, 395], [241, 424], [143, 393]], width: 10, material: "walking", level: 35, edge: 5},
          {shape: "area", points: [[-458, 8], [-408, -15], [-348, 2], [-310, 43], [-278, 94], [-278, 142], [-322, 160], [-364, 124], [-421, 112]], material: "lava", level: 34, edge: 8},
          {shape: "area", points: [[-325, 146], [-275, 132], [-196, 148], [-154, 188], [-146, 240], [-189, 273], [-242, 282], [-301, 271], [-339, 221]], material: "rock", level: 27, edge: 7},
          {shape: "line", points: kanda, width: 39, material: "lava", level: 25, edge: 9},
          {shape: "line", points: kanda, width: 24, material: "water", level: 7, edge: 7},
          {shape: "area", points: upperPond, material: "water", level: 16, edge: 8},
          {shape: "area", points: lowerPond, material: "water", level: 12, edge: 8},
          {shape: "line", points: [[-303, 132], [-282, 144], [-252, 154]], width: 16, material: "water", level: 13, edge: 6},
          {shape: "area", points: [[-438, 6], [-397, 6], [-382, 37], [-399, 64], [-441, 44]], material: "lava", level: 46, edge: 7},
          {shape: "area", points: [[17, 387], [86, 401], [125, 427], [107, 471], [33, 465], [-4, 437]], material: "garden", level: 32, edge: 8},
          {shape: "area", points: [[29, 398], [80, 410], [111, 431], [100, 458], [37, 455], [8, 438]], material: "water", level: 22, edge: 8},
          {shape: "line", points: [[-343, -267], [-254, -103], [-151, 96], [-84, 242], [-24, 365], [35, 490], [102, 621]], width: 28, material: "walking", level: 35, edge: 7},
          {shape: "line", points: [[-343, -267], [-254, -103], [-151, 96], [-84, 242], [-24, 365], [35, 490], [102, 621]], width: 16, material: "path", level: 35, edge: 5},
          {shape: "line", points: [[-925, 277], [-689, 267], [-573, 243], [-482, 218], [-362, 231]], width: 20, material: "street", level: 35, edge: 7},
          {shape: "line", points: [[-921, 470], [-671, 457], [-521, 427], [-417, 347], [-301, 326]], width: 18, material: "street", level: 35, edge: 7},
          {shape: "line", points: [[250, 529], [430, 496], [625, 512], [924, 609]], width: 23, material: "street", level: 35, edge: 7},
        ],
      },
      fort,
      props: [
        {label: "朱の鳥居", parts: [
          "k 12 0 2 3.1 3 2.5 slate", "a 12 0 3 10 0 30 2.15 red",
          "b 0 0 24 16 2 1.4 0 red", "b 0 0 32 17 2.7 1.9 0 red",
          "a 13 0 33 18 0 35 1.8 deep", "l -13 0 34 13 0 34 1.25 deep",
          "b 0 .4 28 2.3 1.4 3.8 0 red", "b 0 1.8 29 1.5 .65 2.5 0 gold",
        ], at: [[-84, 242, 1.33]], angle: 337},
        {label: "湧玉池の水屋神社", parts: [
          "e -6 0 3 12 9 5 slate", "e 7 1 3 10 8 5 steel", "b 0 -2 8 10 8 1.4 0 wood",
          "b 0 -2 14 8 6 5 0 red", "b 0 5 13 3.4 1 3.8 0 ink", "a 8 6 9 8 6 19 1 red",
          "b 0 8 7 4 4 1.3 0 tea", "b 0 -2 19 12 11 1 0 tea", "b 0 -4 21 11 8 1.1 0 wood",
          "b 0 -6 23 11 5 1.1 0 wood", "b 0 -8 25 11 2.7 1.4 0 wood", "l -11 -8 26 11 -8 26 1 deep",
        ], at: [[-417, 36, 1.25]], angle: 350},
        {label: "浅間大社の桜", parts: [
          "l 1 0 0 0 0 21 2.5 wood", "l 0 0 8 -11 4 23 1.6 tea", "l 0 0 16 13 0 28 1.7 wood",
          "e -10 5 23 10 8 7 gum", "e 0 0 28 10 10 9 gum", "e 11 0 28 10 7 7 pink",
          "e 4 -6 34 8 8 6 pink", "e -5 2 30 9 8 5 pink", "e 10 4 23 7 7 6 gum",
        ], at: [
          [-462, 45, 1.06, 15], [-421, 102, .91, 5], [-211, 273, .89, 48], [-170, 313, .98, 13],
          [-127, 259, .85, 32], [-100, 310, .94, 48], [-71, 362, 1.01, 29], [-26, 425, .9, 52],
          [-41, 280, 1.12, 21], [-17, 327, .98, 15], [57, 371, .91, 337], [104, 395, 1.02, 76],
          [324, -91, 1.04, 58], [369, -86, .85, 41],
        ]},
        {label: "社叢の高木", parts: [
          "l 0 0 0 0 0 36 1.9 wood", "t 0 0 9 27 11 .7 .78 moss", "t -1 0 16 26 8.6 .5 .82 moss",
          "t 0 -1 22 21 6.4 .4 .85 moss", "t -2 1 21 13 5 .5 .8 lime", "t -1 0 29 14 5 .3 .9 moss",
          "e -3 0 14 6.5 5 5 moss", "e 3 -2 21 5.3 4.7 7 moss",
        ], at: [
          [-650, -247, 1.02, 25], [-617, -272, 1.12, 18], [-586, -240, .91, 12], [-550, -248, 1.09, 47],
          [-630, -185, .91, 34], [-599, -170, 1.09, 7], [-567, -186, .96, 58], [-529, -173, .95, 31],
          [-646, -121, 1, 15], [-604, -106, .89, 46], [-572, -117, 1.07, 77], [-541, -80, 1.1, 32],
          [-608, -54, 1, 10], [-573, -27, .89, 50], [-536, -30, 1.06, 32], [-494, -10, .87, 72],
        ]},
        {label: "社叢の下草", parts: [
          "e -7 1 3 7 5 3 moss", "e 3 -2 4 7 4 4 moss", "e 7 2 2 7 5 2 moss", "e -1 3 4 6 4 2 lime",
          "l -6 1 2 -9 2 6 1 moss", "l 2 1 2 6 4 6 .7 lime",
        ], at: [
          [-637, -151, .9, 20], [-601, -135, .91, 57], [-575, -94, .86, 27], [-550, -40, .88, 43],
          [-519, -25, 1.03, 10], [-505, 2, .9, 55], [-480, 4, .96, 19], [-464, 23, .86, 77],
          [-454, 63, .85, 27], [-443, 73, .95, 51], [-430, 97, 1, 7],
        ]},
        {label: "社殿の透塀", parts: [
          "b 0 0 1.5 16.2 2.8 1.5 0 slate", "b 0 0 4 15.5 2.1 1.1 0 red", "b 0 0 14 16.2 3 1.1 0 wood",
          "b 0 0 16 16.3 2.2 1 0 deep", "a 13 0 3 13 0 14 1.4 red", "a 5 0 3 5 0 14 1.05 red",
          "b 0 0 8 16 1.1 .8 0 clay", "b 0 0 10.8 12 1 .7 0 red",
        ], span: 32, runs: [
          [[-456, -288], [-415, -323], [-377, -339]], [[-462, -284], [-474, -238], [-491, -208]],
        ]},
        {label: "神田川の石護岸", parts: [
          "b 0 0 2.2 17.4 4.7 2.2 0 slate", "b 0 0 5.5 17.4 4 1.3 0 steel",
          "b -12 4 3.2 4.6 1 1.7 .7 steel", "b -2.6 4 3 4.1 .9 1.5 .7 ash", "b 7 4 3.2 4.5 1 1.6 .7 steel",
          "b 14 4 3.5 3.2 .9 1.6 .65 slate", "b 0 0 7 17.5 3.7 .85 0 ash",
        ], span: 34, runs: [
          [[-281, 267], [-269, 303], [-238, 347], [-198, 392], [-181, 431], [-140, 481], [-126, 521]],
        ]},
        {label: "参道の石灯籠", parts: [
          "e 0 0 1.5 5.9 5.5 2 steel", "b 0 0 6.5 1.8 1.8 4 0 ash", "b 0 0 11.5 3.8 3.8 1.4 .7 steel",
          "b 0 0 15 2.9 2.9 2.4 .7 ash", "b 0 3 15 1.5 .6 1.4 0 ink", "b 0 0 18 5.1 4.9 1 .7 slate",
          "b 0 0 19.5 3.4 3.3 1 .7 ash", "e 0 0 21.4 1.4 1.4 1.5 ash",
        ], at: [[-117, 284, .94, 333], [-72, 346, .94, 333], [-41, 405, .96, 333], [-49, 251, .95, 333], [12, 372, .94, 333]]},
        {label: "門前の店", parts: stall, at: [
          [-566, 203, .93, -14], [-514, 183, 1.05, -16], [-460, 184, .95, 7],
          [-556, 288, .89, 165], [-459, 267, 1.06, 185], [-403, 277, .92, 185],
        ]},
        {label: "門前の白壁の家", parts: [
          "b 0 0 1.5 19 10 1.5 1 slate", "b 0 0 13 18 9 10.5 0 iv", "b 0 0 5 18.6 9.6 3 0 wood",
          "b 0 10 8 13 1.2 5 0 deep", "a 8 10 15 8 10 21 1.6 slate", "b 0 10 18 5 1.3 2.4 0 wood",
          "b 0 12 12 18.4 3.5 .9 0 slate", "b 0 0 23 20 11 1 0 deep", "b 0 0 25 19.5 8 1.1 0 slate",
          "b 0 0 27 19 6 1.1 0 slate", "b 0 0 29 18 4.3 1.1 0 slate", "b 0 0 31 17 2.3 1.1 0 deep",
        ], at: [[-621, 212, .93, -11], [-413, 197, .86, 7], [-507, 279, 1.02, 165], [-353, 289, .82, 189]]},
        {label: "富士の裾野の常緑樹", parts: [
          "l 0 0 0 -1 0 35 2.8 wood", "l -1 0 13 -14 4 29 1.45 tea", "l 0 0 18 12 -1 35 1.9 wood",
          "e -12 3 29 10 8 8 moss", "e 11 0 34 11 8 8 moss", "e -2 -1 39 11 9 9 moss",
          "e 2 -1 42 8 6.1 5 lime", "e 8 5 30 11 8 6.5 moss", "e -9 9 26 7 6 5 moss", "e -8 -3 34 8 7 6 lime",
        ], at: [[449, -78, 1.08, 43], [481, -107, .93, 12], [520, -124, 1.1, 31], [558, -117, .86, 70], [582, -86, .99, 56],
          [616, -98, 1.15, 32], [627, -43, .87, 8], [571, -17, 1.06, 58], [531, -26, .9, 57], [599, 24, .91, 20]]},
        {label: "林縁の常緑低木", parts: [
          "e -7 1 6 9 7 6 moss", "e 6 -3 7 10 8 7 moss", "e 0 4 6.7 9 7.4 4.5 lime",
          "e -7 -2 10 5 5 3.6 lime", "e 7 3 12 6.2 5.4 4.3 moss", "e 13 3 4 5 4 4 moss",
        ], at: [[418, -58, .91, 56], [456, -44, 1.01, 16], [480, -69, .93, 23], [520, 16, .94, 17], [546, 37, 1.09, 61],
          [582, 55, .95, 20], [626, 38, 1.02, 46], [633, -3, .9, 10], [489, -9, .86, 47]]},
        {label: "神田川ふれあい広場の東屋", parts: [
          "b 0 0 2.1 22 13 2.1 1 slate", "b 0 0 4.4 20 11.4 .9 1 tea", "a 18 9 4 18 9 22 1.65 wood",
          "a 18 -9 4 18 -9 22 1.65 wood", "b 0 0 20 21 11.3 .9 0 tea", "b 0 0 22 23 13.5 .9 0 wood",
          "b 0 0 23.8 22 10 1 0 wood", "b 0 0 25.6 21 6.9 1 0 slate", "b 0 0 27.4 20 3.2 1.2 0 slate",
          "b 0 0 28.8 19 1 .8 0 deep", "b 0 -7 7.6 13 2.3 .85 0 wood", "a 11 -7 4 11 -7 7 .9 wood",
          "b 0 15 1.6 8 3.8 1 0 ash",
        ], at: [[141, 428, 1.25, 20]]},
        {label: "親水広場の飛び石", parts: [
          "e -1 0 2.8 7.3 5.9 3.6 slate", "e -1 -.5 5.5 5.3 4.8 1.7 steel",
          "e -2 1 6 4.9 4.2 .9 ash", "e 2 2 4.3 4.5 3.9 1.5 moss",
        ], at: [[-176, 362, .96, 48], [-166, 374, 1.12, 38], [-154, 386, .93, 8], [-147, 400, 1.08, 51], [-134, 412, .89, 17]]},
        {label: "親水広場の石段", parts: [
          "b 0 0 1.3 16.7 10.5 1.3 0 slate", "b 0 3 3.9 16.7 7.5 1.3 0 steel", "b 0 6.4 6.5 16.7 4.2 1.3 0 ash",
          "b 0 9 9 16.7 1.65 1.1 0 steel", "b -8 -9 2.8 .65 1.15 .4 0 ash", "b 6 -9 2.7 .65 1 .45 0 ash",
          "b 0 -4 5.2 .65 1.2 .45 0 deep", "b -10 3 7.8 .65 1.2 .45 0 steel", "b 10 3 7.8 .65 1.2 .45 0 steel",
        ], span: 33, runs: [[[-80, 447], [-108, 412], [-131, 377], [-149, 342]]]},
        {label: "お宮横丁の屋台", parts: [
          "b 0 0 1.5 12 8 1.5 1 slate", "a 10 7 1 10 7 16 1.15 wood", "a 10 -6 1 10 -6 18 1.2 wood",
          "b 0 -7 9 10.5 1.3 7 0 tea", "b 0 7 2.6 10.2 1.3 1.3 0 wood", "b 0 8 7.7 10.2 2.2 1 0 wood",
          "b 0 0 17.4 12.9 10 1.25 0 red", "b 0 -1 19 12.5 7.5 1.2 0 red", "b 0 -4 21 11.9 3 1.2 0 clay",
          "b 0 9 13.5 10.8 .75 1.3 0 apr", "a 8.8 9 15.5 8.8 9 16.5 .8 iv", "e 4 7.9 9.6 3.1 1.6 .7 steel",
        ], at: [[-604, 422, .99, 349], [-534, 404, 1.12, 327], [-464, 379, .89, 331], [-448, 434, .93, 154], [-385, 380, .91, 169]]},
        {label: "お宮横丁の腰掛けと卓", parts: [
          "a 8 0 0 8 0 6 1.1 tea", "b 0 0 7.2 11.2 4 1.2 .65 wood", "b 0 6 4.5 10.5 1.5 .7 0 tea",
          "a 7 6 0 7 6 4.5 .9 tea", "b 0 -6 4.5 10.5 1.5 .7 0 tea", "a 7 -6 0 7 -6 4.5 .9 wood",
          "e 3 0 8.8 2.3 1.5 .6 ash", "e -3 -1 8.8 2.1 1.5 .6 steel",
        ], at: [[-574, 423, .96, 347], [-506, 478, 1.03, 348], [-423, 394, .94, 330], [-413, 442, 1.08, 339], [200, 476, .88, 19]]},
      ],
    });

  const finalField = (base => {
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
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
