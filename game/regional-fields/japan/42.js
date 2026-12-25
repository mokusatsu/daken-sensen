"use strict";

(() => {
  function pointedOpening(x, y, bottom, shoulder, peak, width, color) {
      const parts = [`b ${x} ${y} ${(bottom + shoulder) / 2} ${width} 1 ${(shoulder - bottom) / 2} 0 ${color}`];
      for (let z = shoulder + 1; z <= peak; z++) {
        const halfWidth = width * (1 - (z - shoulder) / (peak - shoulder + 1));
        parts.push(`b ${x} ${y} ${z} ${halfWidth} 1 .5 0 ${color}`);
      }
      return parts;
    }

    const naveRoof = Array.from({length: 14}, (_, row) =>
      `b 0 -9 ${21 + row} ${21 - row * 1.52} 20 .75 0 ${row < 2 ? "steel" : "slate"}`);
    const frontGable = Array.from({length: 12}, (_, row) =>
      `b 0 18.5 ${25 + row} ${16 - row * 1.28} 2.5 .85 0 foam`);
    const spire = Array.from({length: 17}, (_, row) => {
      const radius = 6.8 - row * .38;
      return [
        `b 0 13 ${40 + row} ${radius} ${radius * .42} .8 0 sea`,
        `b 0 13 ${40 + row} ${radius * .42} ${radius} .8 0 sea`,
        `b 0 13 ${40 + row} ${radius * .72} ${radius * .72} .8 0 sea`,
      ];
    }).flat();
    const waterfront = [
      [-940, -451], [-676, -448], [-527, -437], [-427, -467], [-290, -461], [-155, -453],
      [-20, -404], [72, -376], [158, -346], [260, -320], [357, -303], [491, -251], [642, -188], [946, -102],
    ];

    const baseField = ({
      id: 42,
      key: "nagasaki",
      prefecture: "長崎県",
      name: "南山手と長崎港",
      site: "長崎市南山手町・大浦天主堂と祈念坂",
      landmark: "大浦天主堂",
      description: "松が枝埠頭が長崎港に張り出し、海岸通りに路面電車が走る。波止場から石畳の坂を上がると、石垣で段をつけた洋館の街並みに大浦天主堂の尖塔が見える。",
      sources: [
        ["長崎市・東山手・南山手地区景観ガイドライン", "https://www.city.nagasaki.lg.jp/uploaded/attachment/26628.pdf#page=7"],
        ["長崎市・南山手伝統的建造物群保存地区の大浦天主堂", "https://www.city.nagasaki.lg.jp/uploaded/attachment/1270.pdf#page=10"],
        ["文化遺産オンライン・大浦天主堂", "https://online.bunka.go.jp/heritages/detail/202449"],
        ["長崎市・坂", "https://www.city.nagasaki.lg.jp/site/miryoku/35869.html"],
        ["長崎電気軌道・車両紹介（形式360）", "https://www.naga-den.com/relays/download/24/5872/110//?file=%2Ffiles%2Flibs%2F6079%2F202506271702006770.pdf#page=18"],
        ["長崎市・南山手と松が枝埠頭の地区図", "https://www.city.nagasaki.lg.jp/uploaded/attachment/26628.pdf#page=5"],
        ["長崎市・グラバー坂と祈念坂の景観まちすじ", "https://www.city.nagasaki.lg.jp/uploaded/attachment/26636.pdf#page=2"],
        ["長崎市・港の商館と山手の洋館", "https://www.city.nagasaki.lg.jp/page/1279.html"],
        ["長崎市・旧居留地の倉庫とサンパン", "https://www.city.nagasaki.lg.jp/nagazine/arukukotsu/index201712.html"],
      ],
      terrain: {
        type: "coast", base: "land", path: "stone",
        colors: {
          ground: "#a5a48e", water: "#39748d", rock: "#777c78", plant: "#678454", path: "#c6b798",
          sky: "#c7e2e8", quay: "#bcbcb0", blocks: "#a29579", stoneWall: "#898779", street: "#828a7f",
          paving: "#b3a891", courtyards: "#beb296",
        },
        forms: [],
        features: [
          {shape: "area", points: [[-960, -900], [960, -900], ...[...waterfront].reverse()], material: "water", level: 0, edge: 3},
          {shape: "area", points: [[169, -875], [176, -556], [257, -504], [408, -452], [533, -408], [676, -461],
            [795, -438], [952, -435], [960, -900]], material: "plant", level: 28, edge: 13},
          {shape: "ridge", points: [[320, -541], [444, -493], [557, -466], [663, -490], [821, -477], [923, -482]],
            width: 64, material: "plant", level: 61, edge: 12},
          {shape: "line", points: waterfront, width: 11, material: "rock", level: 21, edge: 3},
          {shape: "area", points: [[-724, -444], [-700, -498], [-613, -495], [-572, -464], [-606, -427], [-684, -424]],
            material: "quay", level: 21, edge: 4},
          {shape: "area", points: [[17, -394], [96, -477], [254, -458], [318, -403], [264, -300], [147, -324],
            [65, -344]], material: "quay", level: 23, edge: 4},
          {shape: "line", points: [[17, -395], [96, -477], [254, -458], [318, -403]], width: 7,
            material: "rock", level: 19, edge: 2},
          {shape: "line", points: [[65, -390], [109, -438], [241, -422], [284, -385]], width: 9,
            material: "street", level: 23, edge: 3},
          {shape: "area", points: [[-179, -381], [-78, -366], [15, -345], [124, -316], [245, -322], [284, -286],
            [203, -244], [98, -250], [-32, -274], [-143, -315]], material: "quay", level: 34, edge: 8},
          {shape: "area", points: [[-421, -326], [-325, -337], [-253, -291], [-222, -220], [-309, -176], [-405, -228]],
            material: "courtyards", level: 35, edge: 6},
          {shape: "area", points: [[-206, -286], [-127, -281], [-83, -226], [-128, -170], [-204, -194]],
            material: "paving", level: 35, edge: 5},
          {shape: "area", points: [[-68, -277], [39, -259], [95, -218], [68, -174], [-45, -200]],
            material: "paving", level: 35, edge: 5},
          {shape: "area", points: [[135, -257], [247, -254], [302, -232], [267, -165], [176, -181], [115, -216]],
            material: "paving", level: 35, edge: 5},
          {shape: "area", points: [[318, -231], [426, -209], [522, -173], [475, -111], [369, -127], [301, -160]],
            material: "courtyards", level: 35, edge: 7},
          {shape: "line", points: [[-906, -382], [-591, -384], [-464, -367], [-321, -367], [-243, -356], [-160, -329],
            [-64, -297], [285, -297], [392, -250], [543, -201], [708, -124], [915, -70]],
            width: 14, material: "street", level: 35, edge: 5},
          {shape: "line", points: [[-285, -364], [-274, -318], [-305, -242], [-343, -145], [-361, -43], [-329, 46]],
            width: 14, material: "path", level: 35, edge: 5},
          {shape: "ridge", points: [[-894, 158], [-709, 168], [-560, 224], [-489, 317], [-464, 445], [-504, 599]],
            width: 169, material: "plant", level: 125, edge: 20},
          {shape: "ridge", points: [[-706, 297], [-600, 360], [-539, 477], [-476, 638]],
            width: 113, material: "plant", level: 107, edge: 25},
          {shape: "area", points: [[-682, 24], [-549, 28], [-452, 62], [-372, 127], [-312, 170], [-326, 210],
            [-453, 186], [-580, 134], [-648, 118]], material: "blocks", level: 51, edge: 5},
          {shape: "area", points: [[-636, 115], [-549, 123], [-456, 164], [-393, 193], [-321, 234], [-333, 272],
            [-429, 260], [-518, 233], [-605, 194]], material: "blocks", level: 69, edge: 5},
          {shape: "area", points: [[-594, 201], [-501, 226], [-420, 263], [-347, 300], [-334, 369], [-433, 356],
            [-517, 310], [-583, 282]], material: "blocks", level: 84, edge: 5},
          {shape: "line", points: [[-675, 119], [-581, 131], [-479, 159], [-392, 196], [-331, 232]],
            width: 6, material: "stoneWall", level: 61, edge: 3},
          {shape: "line", points: [[-601, 202], [-521, 228], [-444, 255], [-384, 276], [-334, 303]],
            width: 7, material: "stoneWall", level: 76, edge: 3},
          {shape: "line", points: [[-808, 25], [-680, 56], [-550, 57], [-457, 102], [-393, 139], [-306, 174]],
            width: 10, material: "path", level: 52, edge: 4},
          {shape: "line", points: [[-590, 185], [-523, 202], [-452, 225], [-387, 233], [-325, 259], [-255, 287]],
            width: 10, material: "path", level: 68, edge: 4},
          {shape: "line", points: [[-268, 318], [-358, 321], [-437, 299], [-526, 270], [-624, 276]],
            width: 10, material: "path", level: 84, edge: 4},
          {shape: "line", points: [[-262, 183], [-226, 223], [-193, 274], [-115, 306], [-31, 306], [71, 347]],
            width: 11, material: "path", level: 35, edge: 6},
          {shape: "area", points: [[71, 346], [181, 351], [296, 400], [419, 452], [548, 488], [510, 552], [389, 533],
            [277, 488], [159, 452], [93, 426]], material: "blocks", level: 46, edge: 7},
          {shape: "area", points: [[-91, 382], [-7, 371], [72, 416], [106, 480], [72, 536], [-32, 504], [-103, 445]],
            material: "courtyards", level: 47, edge: 5},
          {shape: "area", points: [[102, 453], [218, 478], [327, 522], [424, 551], [507, 633], [473, 727],
            [354, 663], [233, 600], [145, 553], [77, 510]], material: "blocks", level: 58, edge: 7},
          {shape: "line", points: [[76, 347], [112, 381], [209, 413], [297, 460], [389, 495], [508, 523], [701, 578], [928, 627]],
            width: 13, material: "path", level: 44, edge: 6},
          {shape: "line", points: [[-77, 412], [-23, 410], [44, 454], [111, 505], [220, 534], [354, 601], [462, 661]],
            width: 12, material: "path", level: 56, edge: 5},
          {shape: "line", points: [[-307, -225], [-209, -144], [-103, -118], [25, -121], [167, -64], [272, 33], [360, 89]],
            width: 16, material: "path", level: 35, edge: 6},
          {shape: "line", points: [[-145, -323], [-112, -246], [-100, -123], [-37, -45], [46, 21], [104, 92], [189, 160],
            [327, 251]], width: 10, material: "path", level: 35, edge: 5},
        ],
      },
      fortScale: 1.98,
      fort: [
        "b 0 -1 2 24 27 2 1 ash", "b 0 -1 5 23 26 1.5 1 iv",
        "b 0 31 1 10 3 1 0 ash", "b 0 29 2 10 3 2 0 iv", "b 0 26 3 10 3 3 0 ash",
        "b 0 -9 13 19 19 8 1 iv", "b 0 -9 13 22 18 6 0 foam", "b 0 -9 20 22 19 1 0 ash",
        ...naveRoof,
        "l 0 -28 34 0 9 34 1 deep",
        ...[-23, -15, -7, 1].flatMap(y => [
          `a 22 ${y} 5 22 ${y} 18 1.3 ash`,
          `k 22 ${y + 3} 12 1.2 2 3.5 sky`,
          `a 22 ${y + 3} 14 22 ${y + 3} 17 .9 deep`,
        ]),
        "b 0 15 13 22 5 8 .5 iv", "b 0 16 17 16 5 8 .5 foam", "b 0 20 6 23 1 1 0 ash",
        "a 7 19 26 23 19 21 1.15 slate", "a 17 18 6 17 18 23 1.9 iv",
        "b 0 13 28 6.3 6.6 11 1 foam", "b 0 13 39 7.4 7.4 1.25 0 steel",
        ...frontGable,
        "a 16 20 25 1 20 37 1.05 slate", "a 10 20 6 10 20 25 1.4 ash",
        ...pointedOpening(0, 21, 6, 14, 21, 5.6, "ash"),
        ...pointedOpening(0, 22, 6, 13, 19, 4.3, "deep"),
        ...[-14, 14].flatMap(x => pointedOpening(x, 21, 11, 17, 23, 2.5, "sky")),
        ...pointedOpening(0, 21, 25, 32, 36, 3.2, "slate"),
        "b 0 22 28 2 1 2.5 0 sky", "e 0 23 27 1.5 1 2 lil",
        "l 0 23 24 0 23 32 .75 iv", "b 0 21 23 6 1 .75 0 ash",
        ...spire,
        "l 0 13 55 0 13 60 .85 steel", "l -2 13 58 2 13 58 .85 steel",
      ],
      props: [
        {
          label: "長崎の路面電車", angle: 0, at: [[110, -297, 1.28]],
          parts: [
            "k 12 0 5 3.7 6 3.7 deep", "b 0 0 9 20 8 4 2 moss", "b 0 0 17 20 8 5 2 iv",
            "b 0 0 23 21 9 2 2 slate", "b 0 0 26 3 2 .9 0 deep",
            "l -6 0 24 1 0 32 .8 deep", "l 1 0 32 8 0 25 .8 steel", "l -2 0 32 4 0 32 .75 steel",
            ...[-15, -9, -3, 3, 9, 15].flatMap(x => [
              `b ${x} 8 17 2 1.2 2.8 .6 sky`, `b ${x} -8 17 2 1.2 2.8 .6 sky`,
            ]),
            "k 20 0 17 1.2 4.8 2.8 steel", "k 20 0 9 1.4 1.4 1.4 sun",
          ],
        },
        {
          label: "大浦海岸通りの線路", span: 53,
          runs: [[[-906, -382], [-591, -384], [-464, -367], [-321, -367], [-243, -356], [-160, -329], [-64, -297],
            [285, -297], [392, -250], [543, -201], [708, -124], [915, -70]]],
          parts: [
            "l -26 -4.5 1 26 -4.5 1 .94 deep", "l -26 4.5 1 26 4.5 1 .94 slate",
            ...[-21, -11, -1, 9, 19].map(x => `b ${x} 0 0 .65 5.8 .6 0 slate`),
          ],
        },
        {
          label: "祈念坂の石段と煉瓦塀", at: [[-285, 180, 1.08, 236], [-366, 209, 1.21, 220]],
          parts: [
            ...Array.from({length: 8}, (_, step) => {
              const y = 14 - step * 4;
              return `b -3 ${y} ${step + 1} 12 2.3 ${step + 1} .6 ${step % 2 ? "iv" : "ash"}`;
            }),
            "b 12 0 10 2.5 18 10 .5 tea", "b 12 0 20 3.8 18.5 1.3 .5 slate",
            ...[4, 9, 14, 18].map(z => `b 12 0 ${z} 2.6 18 .55 0 clay`),
            "e 11 -13 20 4 7 4 moss", "e 9 -9 15 3 5 6 moss", "e 12 14 20 3 4 3 lime",
          ],
        },
        {
          label: "南山手の洋館", angle: 17,
          at: [[-526, 88, .91, 26], [-456, 125, 1.04, 29], [-515, 175, 1.11, 15], [-435, 199, .92, 24],
            [-482, 249, .94, 205], [-394, 280, .84, 18], [299, 473, .94, 22], [375, 500, 1.05, 18]],
          parts: [
            "b 0 0 2 16 12 2 1 ash", "b 0 -2 11 13 9 8 1 iv", "b 0 9 5 14 4 1 0 ash",
            "a 12 11 4 12 11 18 .9 foam", "a 5 11 4 5 11 18 .9 foam", "b 0 8 18 15 5 1.4 .8 sea",
            "b 0 8 11 2 1.1 5 0 wood", "k 8 8 12 2 1.1 4 sky",
            "a 13 2 10 13 2 15 1.2 sky", "a 13 -5 10 13 -5 15 1.2 sky",
            ...Array.from({length: 7}, (_, row) =>
              `b 0 -2 ${19 + row} ${16 - row * 1.4} ${12 - row * 1.55} .85 0 slate`),
            "b -7 -7 24 2 2 5 .4 clay", "b -7 -7 29 2.5 2.5 1 .3 tan",
          ],
        },
        {
          label: "南山手の石造洋館", at: [[-585, 123, 1.09, 20], [-316, 274, .94, 16], [231, 445, 1.12, 196]],
          parts: [
            "b 0 0 2 18 13 2 1 slate", "b 0 -1 11 16 11 8 1 ash", "b 0 10 4 17 1 1 0 tan",
            ...[8, 12, 16].map(z => `b 0 10 ${z} 16.3 .7 .65 0 steel`),
            "a 15 11 4 15 11 18 1.4 iv", "b 0 11 9 3 1 4.9 0 wood", "k 8 11 10 2.65 1.2 3.4 sky",
            "b 0 13 3 11 3 1 0 iv", "b 0 12 17 17 3 1 0 slate", "a 11 13 4 11 13 17 1.15 iv",
            ...Array.from({length: 8}, (_, row) => `b 0 -2 ${19 + row} ${18 - row * 1.35} ${13 - row * 1.45} .8 .5 ${row < 2 ? "slate" : "deep"}`),
            "b -8 -5 25 2 2 4 .5 clay", "b -8 -5 29 2.35 2.35 1 0 tea",
          ],
        },
        {
          label: "埠頭の荷箱と係留杭", at: [[126, -429, 1.07, 6], [201, -396, .78, 19], [275, -396, 1.01, 31]],
          parts: [
            "b -6 1 3 8 6 3 .35 wood", "b -9 0 9 5 4.4 3 .35 tan", "b 3 -2 3 4.6 5 3 .35 tea",
            "l -14 6 0 -14 6 11 1.8 deep", "l 12 7 0 12 7 9 1.6 slate",
            "l -12 6 9 -7 6 5 .83 tan", "l -7 6 5 5 7 3 .85 tan", "l 5 7 3 11 7 6 .83 tan",
          ],
        },
        {
          label: "大浦の煉瓦倉庫街",
          at: [[-521, -329, 1.18, 12], [-69, -339, 1.27, 11], [208, -237, 1.35, 10], [315, -201, 1.45, 18]],
          parts: [
            "b 0 -2 2 31 20 2 .65 ash", "b -9 -4 12 21 15 9 .25 clay", "b 23 -4 10 9 12 7.5 0 tea",
            ...[7, 11, 15, 19].map(z => `b -9 11 ${z} 21 1 .6 0 tea`),
            ...[-23, -10, 4].flatMap(x => [
              `b ${x} 12 10 3.2 1 4.4 .35 slate`, `e ${x} 12 14 3.2 1.6 2.8 slate`,
              `l ${x} 13 7 ${x} 13 14 .75 ash`,
            ]),
            "b 23 9 10 5.4 1.1 5.2 .5 deep", "e 23 10 14 5.4 1.5 3.6 deep",
            ...Array.from({length: 10}, (_, row) => `b -9 -4 ${21 + row} 22 ${16.5 - row * 1.67} .86 .55 ${row % 3 ? "slate" : "deep"}`),
            ...Array.from({length: 6}, (_, row) => `b 23 -5 ${18 + row} 10 ${13 - row * 2.1} .85 .35 ${row % 2 ? "slate" : "deep"}`),
            "l -31 -4 31 13 -4 31 1.2 slate", "l 13 -5 24 32 -5 24 .9 slate",
            "b -11 14 11 20 4 1 .4 steel", "l -30 17 3 -30 17 11 .85 ash", "l 8 17 3 8 17 11 .85 ash",
            "b -20 17 5 4 4 2.5 0 wood", "b -21 17 8 3.2 3.1 2.2 0 tea", "b 12 15 5 3.7 3.8 2.8 .25 tan",
          ],
        },
        {
          label: "海岸通りの商館と店先",
          at: [[401, -142, 1.41, 22], [507, -112, 1.44, 24], [606, -79, 1.22, 26]],
          parts: [
            "b 0 -1 2 32 18 2 .65 ash", "b -14 -4 16 16 12 13 .8 iv", "b 18 -4 13 13 12 10 .75 tan",
            "b -14 8 28 17 1 1.4 0 ash", "b 18 8 23 14 1 1.15 0 iv", "b -13 9 6 5 1.25 3.8 0 wood",
            ...[-25, -19, -8, -2, 10, 18, 26].flatMap(x => [
              `b ${x} 8 18 2.2 1.15 3.55 .28 sky`, `b ${x - 2} 9 18 .7 .72 3.5 0 sea`,
            ]),
            "b -14 8 25 12 1 1 0 ash", "b 18 9 9 10 1 4 0 deep", "b 18 11 13 14 3 1 .5 sea",
            "l 5 13 3 5 13 12 1.15 wood", "l 29 13 3 29 13 12 1.15 wood",
            ...Array.from({length: 6}, (_, row) => `b -14 -4 ${29 + row} ${17 - row * .88} ${13 - row * 2} .9 .5 slate`),
            ...Array.from({length: 6}, (_, row) => `b 18 -4 ${24 + row} ${14 - row * .72} ${13 - row * 2} .9 .5 deep`),
            "l -27 -4 35 -2 -4 35 1.15 ash", "l 7 -4 30 29 -4 30 1.1 slate",
            "e -25 12 5 3.2 2.9 2.9 moss", "e -17 13 5 3.2 2.9 3.25 lime",
          ],
        },
        {
          label: "坂の煉瓦塀と洋館の囲い庭",
          at: [[94, 449, 1.39, 16], [442, 527, 1.43, 24], [-70, 451, 1.19, 29]],
          parts: [
            "b 0 0 1 30 28 1 .7 ash", "b 0 0 2.4 27 24 .6 .7 moss", "b 3 7 3.2 5 19 .7 .6 iv",
            "b 0 -19 14 19 8 11 .6 iv", "b 0 -11 14 19 1 3 0 ash", "b 0 -9 9 4 2 5 0 deep",
            "k 12 -10 11 3 1 4 sky", "a 14 -8 4 14 -8 20 1.3 foam", "b 0 -9 20 19 4 1 .5 sea",
            ...Array.from({length: 7}, (_, row) => `b 0 -19 ${25 + row} ${20 - row * .72} ${9 - row * 1.21} .85 .4 slate`),
            "b 0 -19 32 16 1.3 1 .45 ash", "b -21 8 5.3 1.6 17.8 4.6 .25 tea", "b -21 8 10.4 2.2 18.5 .9 .3 slate",
            "b 24 10 5.3 1.6 14.4 4.6 .25 tea", "b 24 10 10.4 2.2 15.1 .9 .3 slate",
            "b -14 26 5.3 8.4 1.7 4.6 .25 tea", "b 18 26 5.3 7.8 1.7 4.6 .25 tea",
            "b -14 26 10.4 9 2.4 .9 .3 slate", "b 18 26 10.4 8.5 2.4 .9 .3 slate",
            "a 7 26 1 7 26 13 1.5 ash", "l -14 8 2 -11 8 13 1.3 wood", "e -12 8 13 7 6 5 moss",
            "e -16 4 15 5 4 3 lime", "e 16 10 5 6 5.5 3 moss", "e 18 14 6 5 4 3 lime", "e 17 13 8 2.7 2.8 1.9 gum",
          ],
        },
        {
          label: "長崎港の荷舟",
          at: [[-97, -508, 1.25, 9], [36, -498, 1.08, 27], [549, -322, 1.57, 13]],
          parts: [
            "e 0 0 3 31 8 3 wood", "e 0 0 6 30 8.6 3 tea", "e 0 0 8 26 6.5 2.5 void",
            "b 0 0 5.5 21 4.8 1.3 0 tan", "a 24 0 4 31 0 10 1.8 tea",
            "b -5 0 8 7 4.4 2.6 .35 tea", "b 5 -1 10 4 3.3 3.3 .2 sun", "b 13 1 8 3.8 3.5 2.5 .25 wood",
            "l -19 1 6 -19 1 14 1.1 tea", "l -8 0 5 -8 0 14 1.05 tea", "b -13.5 0 14 8 6 .9 .55 iv",
            "l -27 -5 9 -16 -12 9 .9 tea", "l -19 4 11 -25 11 4 .8 wood",
          ],
        },
        {
          label: "坂の裾の木立", at: [[-621, 263, 1.09, 11], [-584, 246, 1.13, 31], [-556, 271, .87, -16],
            [-609, 311, .81, 32], [-575, 316, 1.29, -17], [-535, 337, .96, 4], [-511, 366, .72, 21],
            [-428, 326, .94, 28], [-397, 352, .73, 3], [499, -465, .69, 18], [543, -458, .82, -17], [575, -464, .66, 43]],
          parts: [
            "l -4 0 0 -3 -1 15 2.05 wood", "l 4 -1 0 6 0 18 2.1 tea", "e -7 1 19 10 8 8 moss",
            "e 7 -2 23 10 8 9 moss", "e -5 0 23 7 6 7 lime", "e 10 3 20 7 6 7 moss", "e 7 -2 28 6 6 4 lime",
          ],
        },
        {
          label: "洋館の庭の植込み", at: [[-548, 112, .78, 24], [-461, 162, .84, 20], [-447, 171, .76, 20],
            [-303, 292, .9, 12], [220, 470, .76, 21], [324, 499, .91, 16], [346, 507, .73, 19], [396, 530, .9, 10]],
          parts: ["b 0 1 1 13 5.5 1 .5 ash", "e -6 0 5 7 5 4 moss", "e 3 1 5 6 5 4 lime", "e 9 0 4 5 4 3 moss",
            "e -7 3 7 2 1.5 1.4 pink", "e 1 3 7 2 1.6 1.3 gum", "e 8 2 6 1.7 1.6 1.4 pink"],
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.76;
    const railway = [[-906,-382],[-591,-384],[-464,-367],[-374,-388],[-292,-425],[-213,-434],
      [-137,-421],[-56,-398],[29,-366],[80,-321],[126,-297],[285,-297],[392,-250],[543,-201],[708,-124],[915,-70]];
    const terrain = {
      ...base.terrain,
      features: base.terrain.features.map(feature => feature.material === "street" && feature.points[0][0] === -906 ? {
        ...feature, points: railway,
      } : feature),
    };
    const props = base.props.map(prop => {
      if (prop.label === "大浦海岸通りの線路") return {...prop, runs: [railway]};
      if (prop.label === "長崎の路面電車") return {...prop, at: [[170, -297, 1.28]]};
      if (prop.label === "大浦の煉瓦倉庫街") return {
        ...prop, at: prop.at.map(point => point[0] === -69 ? [-60, -353, ...point.slice(2)] : point),
      };
      if (prop.label === "南山手の石造洋館") return {
        ...prop, at: prop.at.map(point => point[0] === 231 ? [183, 526, ...point.slice(2)] : point),
      };
      if (prop.label === "坂の煉瓦塀と洋館の囲い庭") return {
        ...prop, at: prop.at.map(point => point[0] === 94 ? [91, 535, ...point.slice(2)] : point),
      };
      return prop;
    });
    return withJapanFortEntrance({...base, fortScale, terrain, props}, 35*fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
