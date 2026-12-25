"use strict";

(() => {
  const fort = [
      "b 0 -3 2 31 20 2 1 slate", "b 0 -3 12 29 18 8 0 ink",
      "b 0 16 16 29 1 2 0 wood", "b 0 16 5 29 1 1 0 tea",
      "b 10 17 1 9 8 1 0 slate", "b 10 16 3 8 5 1 0 ash",
      "b 10 16 10 6 1 6 0 wood", "b 10 17 9 4.6 1 5 0 ink",
      "b -23 16 10 4 1 4 0 ash", "b 23 16 10 3 1 4 0 ash",
    ];
    // 間口の広い母屋に、低い軒と反りのある厚い茅葺き屋根。
    for (let layer = 0; layer <= 32; layer++) {
      const t = layer / 32;
      const width = 33 - 8 * t;
      const depth = 2 + 22 * (1 - t) ** 1.25;
      const color = layer < 3 ? "wood" : layer % 7 === 2 ? "ash" : "slate";
      fort.push(`b 0 -3 ${18 + layer} ${width} ${depth} .72 0 ${color}`);
    }
    fort.push("b 0 -3 51 24 2.7 1.3 0 deep", "l -23 -3 51 -26 -3 52 1.2 deep",
      "l 23 -3 51 26 -3 52 1.2 deep", "b -8 16 10 9 1 5 0 tea");
    for (const x of [-16, -13, -10, -7, -4, -1]) {
      fort.push(`b ${x} 17 10 .7 .75 4 0 ink`);
    }
    for (const x of [-28, -19, 2, 17, 28]) {
      fort.push(`b ${x} 16 11 1.1 1.2 7 0 deep`);
    }
    for (const y of [-17, -10, -3, 4, 11]) {
      fort.push(`b -29 ${y} 10 .7 .9 5 0 wood`, `b 29 ${y} 10 .7 .9 5 0 wood`);
    }
    fort.push("b -5 17 7 12 .75 .65 0 wood", "b -5 17 12 12 .75 .65 0 deep");

    const mill = [
      "b -8 0 2 10 8 2 1 slate", "b -8 0 9 9 7 6 0 wood", "b -8 7 8 3 1 4 0 ink",
      "b 8 -5 2 6 2 2 0 steel", "b 8 4 2 6 2 2 0 steel",
      "l -1 4 11 17 4 11 1.4 wood", "r 12 5 11 9 1.3 y tea", "r 12 2 11 9 1.3 y wood",
    ];
    for (let layer = 0; layer < 9; layer++) {
      mill.push(`b -8 0 ${15 + layer} 11 ${10 - layer} .7 0 ${layer < 2 ? "wood" : "slate"}`);
    }
    for (let spoke = 0; spoke < 8; spoke++) {
      const angle = spoke * Math.PI / 4;
      const x = 12 + 8.6 * Math.cos(angle), z = 11 + 8.6 * Math.sin(angle);
      mill.push(`l 12 5 11 ${x} 5 ${z} .8 wood`, `l ${x} 2 ${z} ${x} 5 ${z} 1 tea`);
    }

    const shinNasho = [[-871, -376], [-685, -325], [-583, -249], [-555, -127], [-564, -29],
      [-571, 83], [-600, 173], [-684, 241], [-914, 298]];
    const awara = [[-570, 96], [-511, 122], [-443, 139], [-369, 150], [-275, 174],
      [-203, 218], [-120, 275], [-40, 293], [57, 337], [125, 415], [185, 483], [263, 518]];
    const springs = [
      // 御釜池、銚子池、底抜池、濁池、湧池、鏡池、菖蒲池、離れた出口池。
      [[-646, 116], [-625, 106], [-602, 118], [-593, 141], [-611, 155], [-635, 143]],
      [[-514, 146], [-481, 147], [-452, 159], [-449, 191], [-477, 213], [-504, 196], [-522, 167]],
      [[-395, 218], [-373, 207], [-333, 214], [-316, 237], [-334, 256], [-377, 269], [-398, 248]],
      [[-441, 109], [-406, 103], [-379, 126], [-395, 151], [-431, 142], [-455, 126]],
      [[-313, 150], [-274, 132], [-249, 139], [-232, 157], [-241, 181], [-286, 192], [-319, 176]],
      [[-254, 128], [-224, 121], [-205, 129], [-202, 151], [-225, 165], [-249, 157]],
      [[-174, 191], [-136, 183], [-104, 194], [-91, 220], [-116, 239], [-154, 235], [-179, 216]],
      [[471, 369], [478, 332], [513, 317], [547, 328], [567, 362], [551, 398], [511, 418], [480, 402]],
    ];

    const baseField = ({
      id: 19, key: "yamanashi", prefecture: "山梨県", name: "忍野八海の湧き水",
      site: "忍野村忍草・忍野八海", landmark: "榛の木林資料館",
      description: "新名庄川と阿原川のそばに湧水池が集まり、田の畦の先に出口池が離れている。忍草の盆地の奥には、北麓から見た富士山の裾野が広がる。",
      sources: [
        ["忍野村教育委員会 富士山構成資産 忍野八海", "https://www.vill.oshino.lg.jp/page/1124.html"],
        ["榛の木林資料館 資料館のご紹介", "https://hannoki.com/museum.html"],
        ["富士五湖観光連盟 忍野八海", "https://www.mt-fuji.gr.jp/jyunrei/oshino-2/"],
        ["山梨県公式観光情報 忍野八海", "https://www.yamanashi-kankou.jp/kankou/spot/p1_4910.html"],
        ["忍野村 忍野八海周辺マップ", "https://www.vill.oshino.lg.jp/uploaded/attachment/1620.pdf"],
        ["忍野村 忍草浅間神社とイチイ群集", "https://www.vill.oshino.lg.jp/page/1120.html"],
        ["忍野村観光協会 お宮橋からの新名庄川", "https://oshino-navi.com/454-2"],
      ],
      terrain: {
        type: "plain", base: "land", horizon: -312,
        colors: {
          ground: "#a3b171", water: "#328f9d", rock: "#6b8299", plant: "#638b58", path: "#d8ba90", sky: "#bad9ee",
          alder: "#87a063", paddy: "#90ad64", wetPaddy: "#7b9b79", fallow: "#bdac77", bund: "#657f4d", rim: "#709687",
        },
        forms: [
          ["hill", -122, -260, 155, 73, 19, "plant"], ["hill", 536, -247, 146, 78, 23, "plant"],
          ["ridge", 246, -197, 374, 152, 23, "plant"],
          ["cone", 226, -193, 322, 145, 106, "rock"], ["cone", 226, -193, 270, 116, 116, "snow"],
        ],
        features: [
          {shape: "area", points: [[-544, 138], [-449, 139], [-344, 157], [-293, 235], [-344, 292], [-472, 271], [-552, 219]], material: "alder", level: 41, edge: 15},
          {shape: "area", points: [[-212, 316], [-29, 358], [93, 458], [66, 535], [-123, 513], [-268, 407]], material: "bund", level: 37, edge: 7},
          {shape: "area", points: [[-208, 326], [-109, 349], [-34, 405], [-67, 462], [-162, 432], [-253, 397]], material: "wetPaddy", level: 31, edge: 5},
          {shape: "area", points: [[-100, 354], [-32, 367], [42, 428], [13, 490], [-58, 466], [-23, 405]], material: "paddy", level: 34, edge: 5},
          {shape: "area", points: [[50, 431], [86, 463], [62, 528], [-12, 514], [20, 474]], material: "fallow", level: 34, edge: 5},
          {shape: "area", points: [[-301, 439], [-207, 474], [-132, 542], [-230, 632], [-429, 566]], material: "fallow", level: 35, edge: 8},
          {shape: "area", points: [[334, 363], [423, 362], [452, 509], [370, 558], [292, 512]], material: "wetPaddy", level: 31, edge: 8},
          {shape: "area", points: [[414, 573], [516, 524], [678, 507], [722, 635], [492, 732]], material: "paddy", level: 34, edge: 10},
          {shape: "line", points: [[-427, 565], [-299, 442], [-212, 316], [-29, 357], [93, 459], [66, 536], [292, 512], [370, 558], [455, 521], [411, 367]], width: 8, material: "bund", level: 39, edge: 4},
          {shape: "line", points: shinNasho, width: 34, material: "rim", level: 29, edge: 7},
          {shape: "line", points: shinNasho, width: 23, material: "water", level: 19, edge: 7},
          {shape: "line", points: awara, width: 19, material: "alder", level: 31, edge: 5},
          {shape: "line", points: awara, width: 10, material: "water", level: 20, edge: 4},
          {shape: "line", points: [[438, 541], [482, 503], [518, 467], [510, 414]], width: 10, material: "water", level: 20, edge: 4},
          ...springs.map((points, index) => ({shape: "area", points, material: "water", level: index === 7 ? 22 : 27, edge: 6})),
          {shape: "line", points: [[-343, -254], [-288, -170], [-230, -86], [-151, -14], [-29, 70], [112, 122], [247, 152], [454, 164]], width: 13, material: "path", level: 35, edge: 5},
          {shape: "line", points: [[-282, 253], [-236, 296], [-176, 317], [-67, 331], [53, 384], [118, 446], [163, 523], [262, 585]], width: 7, material: "path", level: 35, edge: 4},
        ],
      },
      fort,
      props: [
        {label: "茅葺きの水車小屋", parts: mill, at: [[-368, 199, 1.38, 18]]},
        {label: "菖蒲池のショウブ", parts: [
          "e 0 0 1 10 6 1.7 moss", "l 0 0 1 0 1 19 1.1 moss", "l -2 -1 1 -10 -4 15 .8 lime",
          "l 1 1 1 9 5 18 .9 moss", "l 4 1 1 13 2 12 .9 lime", "l -4 3 1 -7 8 13 .9 moss",
          "l 4 -2 1 5 -4 16 1 moss", "l 0 1 12 0 1 18 1.3 gold", "l -2 0 1 -3 -3 16 .8 lime",
        ], at: [[-182, 212, .91], [-170, 232, 1.06], [-151, 241, .93], [-124, 243, 1.09], [-105, 233, 1.1], [-93, 221, .86], [-448, 189, .92], [549, 397, .88], [558, 376, .94]]},
        {label: "霊場の石碑", parts: [
          "b 0 0 2 9 6 2 1 slate", "b 0 0 5 7 5 1 1 steel", "b 0 0 13 4.5 2.4 7 1 ash",
          "e 0 0 19 4.3 2.2 3.4 ash", "b -.5 2 13 .8 1 4 0 slate", "e 6 3 5 4 3 2 moss",
        ], at: [[-437, 203, .95], [-247, 208, 1.04], [-78, 231, 1.16], [462, 366, .91]], angle: 336},
        {label: "阿原川の石積み", parts: [
          "b 0 0 2.1 12.2 3.6 2.1 1 slate", "b -7 0 4.4 5 3.2 1.2 .7 steel", "b 3.1 0 4.7 4.8 3.5 1.1 .8 ash",
          "b 9.1 .2 4.2 3.3 3.1 1.1 .7 steel", "e -7 -.9 5.4 3.2 2 .9 moss",
        ], span: 24, runs: [
          [[-543, 88], [-509, 99], [-471, 111]], [[-393, 169], [-363, 173], [-328, 181]],
          [[-233, 215], [-212, 231], [-192, 247]],
        ]},
        {label: "底抜池の木立", parts: [
          "l -2 0 0 2 0 28 1.9 wood", "l 0 0 9 -9 2 23 1.1 tea", "l 1 -1 15 10 -2 25 1.3 tea",
          "e -7 2 24 8 7 7 moss", "e 6 -3 27 8 7 7 moss", "e 0 1 31 9 7 6 moss",
          "e 3 -1 34 6 5 3 lime", "e 7 2 24 7 6 4 moss",
        ], at: [
          [-539, 177, .91, 30], [-539, 206, 1.02, 55], [-525, 232, .92, 6], [-495, 238, 1.05, 320],
          [-462, 237, .89, 71], [-444, 249, 1.1, 305], [-421, 219, .83, 45], [-407, 186, 1, 20],
          [-471, 99, 1.09, 26], [-438, 78, .82, 290], [-343, 98, .91, 50],
        ]},
        {label: "忍野の萱葺きの離れ", parts: [
          "b 0 0 1 18 11 1 1 slate", "b 0 0 9 17 10 7 0 wood", "b 0 10 8 6 1 5 0 ink",
          "b -12 10 8 3 1.1 3.6 0 tea", "b 11 10 8 3 1.1 3.6 0 tea", "b 0 13 2 6 3 1 0 ash",
          "b 0 0 16 20 12 1.2 1 slate", "b 0 0 18.5 19 10 1.3 1 slate", "b 0 0 21 18 8 1.35 0 slate",
          "b 0 0 23 17 6.1 1.3 0 ash", "b 0 0 25 16 4.3 1.2 0 slate", "b 0 0 27 15 2.5 1.2 0 deep",
        ], at: [[-435, 294, 1.13, 25], [-491, 274, .88, 20]]},
        {label: "忍草の稲株", parts: [
          "l -6 0 0 -9 1 7 .8 moss", "l -6 0 0 -4 2 9 .75 moss", "l -6 0 0 -5 -3 6 .7 lime",
          "l 1 2 0 -1 3 7 .8 moss", "l 1 2 0 3 4 8 .7 lime", "l 6 -2 0 5 -4 8 .8 moss", "l 6 -2 0 8 -1 6 .7 lime",
        ], at: [
          [-221, 371, .84, 19], [-202, 378, .83, 19], [-183, 385, .85, 19], [-164, 392, .9, 19], [-145, 399, .88, 19],
          [-226, 390, .87, 19], [-207, 397, .88, 19], [-188, 404, .9, 19], [-169, 411, .91, 19], [-150, 418, .9, 19],
          [-230, 407, .83, 19], [-211, 415, .83, 19], [-192, 422, .89, 19], [-171, 429, .9, 19],
          [-79, 381, .84, 30], [-60, 392, .9, 30], [-41, 403, .92, 30], [-22, 414, .9, 30],
          [-80, 400, .88, 30], [-61, 411, .87, 30], [-42, 422, .9, 30], [-23, 433, .9, 30],
          [-63, 432, .86, 30], [-44, 443, .9, 30], [-25, 454, .87, 30],
          [363, 426, .83, 14], [382, 440, .91, 20], [401, 454, .9, 23], [420, 468, .88, 25],
          [358, 449, .85, 21], [378, 463, .89, 23], [397, 477, .88, 28], [415, 491, .91, 31],
        ]},
        {label: "新名庄川のお宮橋", parts: [
          "b 0 0 14.5 29 7 1.5 1 ash", "b 0 0 12.5 28.8 7.3 .8 0 slate", "b 0 0 16 28 6.2 .65 0 steel",
          "a 21 0 1 21 0 13 2.2 slate", "b 0 6.6 20 29 .85 .9 0 ash", "b 0 -6.6 20 29 .85 .9 0 ash",
          "a 27 6.6 15 27 6.6 21 1.1 steel", "a 27 -6.6 15 27 -6.6 21 1.1 steel",
          "a 14 6.6 15 14 6.6 20 .8 steel", "a 14 -6.6 15 14 -6.6 20 .8 steel",
          "b 0 6.6 17 28 .55 .55 0 steel", "b 0 -6.6 17 28 .55 .55 0 steel",
          "b 0 6.6 18 1 1 2.2 0 ash", "b 0 -6.6 18 1 1 2.2 0 ash",
        ], at: [[-557, -121, 1.21, 5]]},
        {label: "忍草浅間神社の社殿", parts: [
          "b 0 -1 2.5 18 12 2.5 1 slate", "b 0 10 2 6 5 1.5 0 ash", "b 0 -3 11 13 8 7 0 tea",
          "b 0 6 10 12 1.2 5 0 wood", "b 0 7 10 4.5 1 5 0 ink", "a 12 8 2 12 8 19 1.1 tea",
          "b 0 11 18 17 6 1.3 0 wood", "b 0 7 20 17.3 8.5 1.3 0 deep", "b 0 3 22 17 10 1.25 0 wood",
          "b 0 0 24 16.7 8.7 1.4 0 tea", "b 0 -3 26 16.6 6.7 1.2 0 tea", "b 0 -6 28 15.7 3.6 1.2 0 wood",
          "b 0 -7 30 15 1.6 1 0 deep", "b 0 10 6 14 1.1 .8 0 tea", "a 7 11 3 7 11 8 .8 red",
        ], at: [[-462, -49, 1.08, 338]]},
        {label: "忍草浅間神社のイチイ", parts: [
          "l -2 0 0 1 0 38 2.9 wood", "l 0 0 13 -11 2 25 1.5 tea", "l 0 0 19 12 -2 31 1.5 wood",
          "e -9 2 24 9 7 7 moss", "e 9 -2 28 9 7 8 moss", "e -2 0 34 11 8 9 moss", "e 4 -4 38 7 6 7 moss",
          "e -6 1 35 6 5 5 lime", "e 12 2 27 5 4 4 lime", "e 1 3 25 8 5 5 moss",
        ], at: [[-530, -81, .88, 22], [-520, -120, 1.07, 56], [-488, -104, .94, 31], [-459, -99, 1.02, 8],
          [-419, -80, .93, 73], [-516, -43, .9, 330], [-414, -38, 1.01, 31]]},
        {label: "新名庄川の桜並木", parts: [
          "l -1 0 0 1 0 23 2 wood", "l 0 0 9 -10 2 23 1.2 tea", "l 1 0 13 12 -2 25 1.3 wood",
          "e -10 1 24 8 7 6 gum", "e 10 -2 26 9 8 6 pink", "e 0 0 29 10 8 8 gum",
          "e 2 -4 34 6 6 5 pink", "e -4 4 28 6 6 5 pink",
        ], at: [[-615, -162, .95, 21], [-599, -126, 1.02, 55], [-594, -92, .87, 34], [-606, -48, 1.1, 29], [-607, -7, .88, 56],
          [-524, -174, .87, 15], [-527, -143, .98, 37], [-519, -12, .85, 35], [-531, 27, 1.02, 60]]},
        {label: "出口池を縁取る雑木", parts: [
          "l 0 0 0 -1 2 24 2.4 wood", "l -1 0 9 -9 6 19 1.5 tea", "l -1 1 12 13 -3 21 1.4 tea",
          "e -9 4 22 10 8 6 moss", "e 11 -3 23 10 7 8 moss", "e 0 1 29 12 9 8 moss",
          "e 2 1 32 8 7 4 lime", "e 11 2 23 7 6 4 lime",
        ], at: [[468, 290, .87, 12], [507, 281, 1.07, 37], [548, 292, 1, 66], [583, 322, .89, 15], [601, 358, 1.08, 53],
          [607, 399, .93, 312], [571, 432, .85, 12]]},
        {label: "田へ水を入れる水口", parts: [
          "b 0 -.3 1.3 13 4.5 1.3 1 slate", "b 0 0 3.5 12 3.6 1 1 ash", "b 0 0 4.5 4.6 3.6 .6 0 sea",
          "a 5 1 3.4 5 1 8.4 1.1 wood", "b 0 1.1 6 5 .9 2.2 0 tea", "b 0 1 9 6 .8 .65 0 wood",
          "l 0 .9 7 0 .9 10.2 .7 steel", "e -10 0 4.4 4 3.4 2 moss", "e 9 -1 4.1 4.6 3.6 2.1 moss",
        ], at: [[-63, 343, .97, 136], [125, 453, .96, 126], [441, 508, .9, 24]]},
      ],
    });

  const finalField = (base => {
    const summitSide = 236, summitDepth = -211;
    // 忍野からの眺めでは、頂の両脇を急に落とし、麓ほど裾を広く引く。
    const contours = [
      // 標高、左端、右端、奥、手前、境目の斜面幅、素材
      [42, -8, 671, -272, -118, 43, "fujiMeadow"],
      [50, 7, 615, -268, -137, 34, "fujiFoot"],
      [61, 29, 566, -263, -151, 27, "fujiForest"],
      [72, 49, 522, -259, -165, 24, "fujiForest"],
      [84, 72, 475, -255, -175, 22, "fujiRock"],
      [96, 94, 429, -253, -184, 19, "fujiRock"],
      [108, 117, 391, -253, -190, 17, "fujiRock"],
      [118, 144, 358, -252, -191, 19, "snowShade"],
      [129, 158, 331, -246, -193, 15, "snowShade"],
      [140, 171, 314, -240, -194, 11, "snow"],
      [150, 186, 294, -232, -198, 9, "snow"],
      [160, 202, 277, -226, -201, 8, "snow"],
      [169, 218, 261, -221, -204, 5, "snow"],
    ].map(([level, left, right, back, front, edge, material]) => ({
      shape: "area", level, edge, material,
      points: Array.from({length: 32}, (_, index) => {
        const angle = index * Math.PI / 16;
        const x = Math.cos(angle), y = Math.sin(angle);
        const folds = 1 + .042 * Math.sin(7 * angle + .5) + .026 * Math.cos(11 * angle);
        // 雪は谷に沿って麓側へ伸びる。岩の出た尾根に挟まれた下端ほど長さを変える。
        const snowFingers = material === "snowShade" && y > 0
          ? 1 + .19 * Math.sin(9 * angle + .7) + .09 * Math.cos(5 * angle)
          : 1;
        const side = summitSide + x * (x < 0 ? summitSide - left : right - summitSide) * folds;
        const depth = summitDepth + y * (y < 0 ? summitDepth - back : front - summitDepth) * folds * snowFingers;
        return [side, depth - Math.max(0, 60 - side) * .28];
      }),
    }));

    const millAt = [-368, 199, 1.38, 18];
    const millGround = 7; // 水車小屋が立つハンノキ林の地面と、戦場面との高低差。
    const spokeCount = 8, wheelFrameCount = 6;
    const wheelFrames = Array.from({length: wheelFrameCount}, (_, frame) => {
      const parts = ["r 12 5 11 9 1.3 y tea", "r 12 2 11 9 1.3 y wood"];
      for (let spoke = 0; spoke < spokeCount; spoke++) {
        const angle = (spoke + frame / wheelFrameCount) * 2 * Math.PI / spokeCount;
        const x = 12 + 8.6 * Math.cos(angle), z = 11 + 8.6 * Math.sin(angle);
        parts.push(`l 12 5 11 ${x} 5 ${z} .8 wood`, `l ${x} 2 ${z} ${x} 5 ${z} 1 tea`);
      }
      return parts;
    });

    return withJapanFortEntrance({
      ...base,
      description: "新名庄川と阿原川のそばに湧水池が集まり、水車小屋や茅葺きの家が建つ。田の畦の先には出口池が離れ、盆地の奥には忍野から見上げる富士山の長い裾野が広がる。",
      sources: [...base.sources, ["国土交通省 関東の富士見百景 忍野村からの富士", "https://www.ktr.mlit.go.jp/chiiki/fujimi0117.html"]],
      terrain: {
        ...base.terrain,
        horizon: -228,
        colors: {
          ...base.terrain.colors,
          fujiMeadow: "#97a675", fujiFoot: "#829981", fujiForest: "#708b88", fujiRock: "#6886a2",
          snowShade: "#a9c2db", snow: "#e6eff4", yard: "#c0ad84",
        },
        forms: base.terrain.forms.filter(([shape, side]) => shape === "hill" && side < 0),
        features: [
          ...contours,
          {shape: "area", points: [[-399, -299], [-332, -319], [-293, -292], [-276, -250],
            [-295, -216], [-349, -219], [-394, -256]], material: "yard", level: 35, edge: 18},
          ...base.terrain.features,
          {shape: "line", points: [[-350, 226], [-346, 214], [-345, 201]], width: 4, material: "water", level: 27, edge: 3},
          {shape: "line", points: [[-674, -139], [-625, -130], [-594, -125]], width: 7, material: "path", level: 38, edge: 5},
          {shape: "line", points: [[-521, -117], [-494, -89], [-469, -45], [-462, -14]], width: 7, material: "path", level: 35, edge: 5},
        ],
      },
      fort: base.fort.map(part => part.startsWith("b 10 1") ? part.replace("b 10 ", "b 0 ") : part),
      fortScale: 1.72,
      props: [
        ...base.props.map(prop => {
          if (prop.label === "茅葺きの水車小屋") {
            return {...prop, at: [millAt], parts: prop.parts.slice(0, -2 * spokeCount)
              .filter(part => !part.startsWith("r 12 "))};
          }
          if (prop.label === "忍草浅間神社の社殿") {
            return {...prop, at: [[-462, -13, 1.08, 338]]};
          }
          if (prop.label === "忍草浅間神社のイチイ") {
            return {...prop, at: [
              [-534, -50, .88, 22], [-521, -37, 1.07, 56], [-510, -54, .94, 31], [-499, -17, 1.02, 8],
              [-469, 21, .93, 73], [-520, 13, .9, 330], [-429, 38, 1.01, 31],
            ]};
          }
          if (prop.label === "霊場の石碑") {
            return {...prop, at: [[-437, 203, .95], [-247, 222, 1.04], [-87, 248, 1.16], [462, 366, .91]]};
          }
          return prop;
        }),
        {label: "湧池の波紋", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-278, 157, 1, 0]],
          motion: {type: "waterfall", width: .85, paths: [
            [[-7, -1, 1.2], [-4, -3, 1.2], [2, -4, 1.2], [6, -3, 1.2]],
            [[-7, 4, 1.2], [-2, 5, 1.2], [4, 4, 1.2], [8, 2, 1.2]],
          ]}},
        {label: "水車に沿う流れ", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-346, 214, 1, 0]],
          motion: {type: "waterfall", width: .85, points: [[1, -12, 1.4], [0, 0, 1.4], [-3, 9, 1.4]]}},
        {label: "北麓の針葉樹", parts: [
          "l 0 0 0 1 0 25 1.2 wood", "t 0 0 6 25 8.5 .4 .86 moss",
          "t 0 -1 12 18 6.7 .3 .84 moss", "t -1 1 10 12 4.4 .2 .8 lime",
        ], at: [[437, -113, .73, 21], [456, -101, .87, 51], [482, -102, .76, 36], [502, -111, .91, 9],
          [524, -87, .69, 59], [555, -90, .84, 13], [577, -69, .79, 41], [600, -71, .68, 16]]},
      ],
      build(art, kit) {
        const field = buildJapanField(art, kit, this);
        const [side, depth, scale, heading] = millAt;
        const names = wheelFrames.map((parts, index) => {
          const name = "水車の羽根 " + index;
          kit.model(name, parts, heading);
          return name;
        });
        return {...field, paintMotion(ctx, scene, seconds) {
          field.paintMotion(ctx, scene, seconds);
          const index = seconds === null ? 0 : Math.floor(seconds * 6) % names.length;
          const wheel = kit.sceneryFrame(names[index], heading, scale * scene.scale);
          const unit = scale * scene.scale / wheel.resolution;
          const x = scene.width / 2 + side * scene.scale;
          const y = scene.middle + (depth * art.camera.pitch - millGround) * scene.scale;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(wheel.canvas, Math.round(x - wheel.x * unit), Math.round(y - wheel.y * unit),
            Math.round(wheel.canvas.width * unit), Math.round(wheel.canvas.height * unit));
          ctx.restore();
        }};
      },
    }, 44);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
