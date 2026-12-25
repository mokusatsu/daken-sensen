"use strict";

(() => {
  const watchRoof = Array.from({length: 18}, (_, row) => {
      const thatch = row < 9;
      const width = thatch ? 24 - row * .94 : 16 - (row - 9) * .28;
      const depth = thatch ? 19 - row * .98 : 11 - (row - 9) * 1.2;
      const color = thatch ? (row % 3 === 0 ? "tea" : "tan") : (row % 2 ? "tea" : "wood");
      return `b 0 -2 ${41 + row} ${width} ${depth} .86 .65 ${color}`;
    });
    const outerMoat = [[-920, 165], [-690, 172], [-601, 174], [-529, 189], [-463, 212], [-383, 249], [-315, 270],
      [-252, 283], [-202, 307], [-170, 345], [-132, 357], [-72, 354], [-30, 340], [39, 349], [95, 397], [168, 462],
      [247, 518], [332, 549], [455, 539], [575, 502], [715, 484], [928, 528]];
    const southMoat = [[-878, -34], [-762, -12], [-694, 37], [-621, 51], [-582, 37], [-552, 9], [-518, 17], [-500, 52],
      [-510, 76], [-473, 119], [-409, 130], [-374, 152], [-319, 153], [-277, 181], [-245, 213]];
    const northMoat = [[141, -358], [212, -393], [309, -379], [400, -331], [500, -278], [531, -203], [470, -156],
      [355, -141], [269, -182], [216, -237], [158, -294], [141, -358]];

    const baseField = ({
      id: 41,
      key: "saga",
      prefecture: "佐賀県",
      name: "吉野ヶ里の環壕集落",
      site: "神埼市・吉野ヶ里町の吉野ヶ里歴史公園",
      landmark: "南内郭の物見櫓",
      description: "佐賀平野へ伸びる段丘に空堀と土塁がめぐる。丘の上では南内郭の張り出しに物見櫓が立ち、ふもとの低地には畦で区切られた水田が広がる。",
      sources: [
        ["吉野ヶ里歴史公園・吉野ヶ里遺跡とは", "https://www.yoshinogari.jp/introduction/remains/"],
        ["吉野ヶ里歴史公園・南内郭", "https://www.yoshinogari.jp/introduction/restore/minaminaikaku/"],
        ["吉野ヶ里歴史公園・吉野ヶ里遺跡ガイドブック（物見やぐら）", "https://www.yoshinogari.jp/.assets/Yoshinogari-ruins_guidebook.pdf#page=5"],
        ["吉野ヶ里歴史公園・南のムラ", "https://www.yoshinogari.jp/introduction/restore/minaminomura/"],
        ["吉野ヶ里歴史公園・復元建物の写真", "https://www.yoshinogari.jp/information/permit/photo-sample.html"],
        ["吉野ヶ里歴史公園・園内図（南内郭、倉と市、水田）", "https://www.yoshinogari.jp/.assets/riyouannai_yoshinogarihistoricaipark.pdf#page=2"],
        ["吉野ヶ里歴史公園・環壕入口・外壕の断面と土塁", "https://www.yoshinogari.jp/introduction/restore/moat-encircled-village/"],
        ["吉野ヶ里歴史公園・倉と市", "https://www.yoshinogari.jp/introduction/restore/kuratoichi/"],
      ],
      terrain: {
        type: "plain", base: "land",
        colors: {
          ground: "#a1a468", water: "#7a9f89", rock: "#865a41", plant: "#73894f", path: "#bd9e68", sky: "#e6e7c5",
          earthBank: "#a17a52", loam: "#92684a", fieldBank: "#a4a064", seedbed: "#aeb467", stubble: "#c3a763",
        },
        forms: [],
        features: [
          {shape: "area", points: [[-955, -253], [-728, -225], [-572, -146], [-458, -26], [-317, 61], [-234, 181],
            [-155, 280], [-184, 316], [-326, 300], [-487, 267], [-658, 218], [-950, 187]],
            material: "ground", level: 54, edge: 24},
          {shape: "ridge", points: [[-857, -107], [-718, -58], [-619, 5], [-517, 85], [-402, 143], [-297, 212], [-216, 269]],
            width: 83, material: "plant", level: 77, edge: 14},
          {shape: "ridge", points: [[65, -422], [182, -363], [296, -271], [418, -251], [528, -186], [694, -167], [922, -178]],
            width: 113, material: "plant", level: 82, edge: 20},
          {shape: "area", points: [[186, -341], [291, -358], [386, -311], [489, -266], [511, -206], [452, -163],
            [347, -158], [282, -197], [234, -246], [185, -298]], material: "ground", level: 57, edge: 10},
          {shape: "line", points: northMoat, width: 21, material: "earthBank", level: 41, edge: 6},
          {shape: "line", points: northMoat, width: 13, material: "loam", level: 23, edge: 6},
          {shape: "line", points: southMoat, width: 24, material: "earthBank", level: 44, edge: 7},
          {shape: "line", points: southMoat, width: 15, material: "loam", level: 19, edge: 7},
          {shape: "line", points: outerMoat, width: 40, material: "earthBank", level: 32, edge: 10},
          {shape: "line", points: outerMoat, width: 29, material: "loam", level: 15, edge: 11},
          {shape: "line", points: outerMoat, width: 11, material: "rock", level: 9, edge: 5},
          {shape: "ridge", points: [[-706, 211], [-597, 206], [-519, 222], [-464, 245], [-386, 274], [-314, 306],
            [-239, 335], [-176, 368], [-105, 395], [-9, 388], [72, 395]],
            width: 20, material: "plant", level: 57, edge: 4},
          {shape: "area", points: [[-205, 397], [-87, 391], [55, 415], [194, 500], [328, 597], [276, 734],
            [74, 690], [-90, 620], [-238, 556]], material: "fieldBank", level: 29, edge: 6},
          {shape: "area", points: [[-203, 413], [-115, 402], [-65, 424], [-87, 484], [-218, 471]],
            material: "water", level: 24, edge: 4},
          {shape: "area", points: [[-57, 427], [19, 419], [89, 449], [64, 509], [-76, 486]],
            material: "seedbed", level: 26, edge: 4},
          {shape: "area", points: [[101, 455], [177, 499], [217, 532], [185, 574], [75, 517]],
            material: "water", level: 24, edge: 4},
          {shape: "area", points: [[-216, 480], [-88, 494], [-106, 556], [-225, 536]], material: "stubble", level: 26, edge: 4},
          {shape: "area", points: [[-77, 498], [61, 519], [30, 583], [-97, 557]], material: "water", level: 24, edge: 4},
          {shape: "area", points: [[73, 527], [183, 584], [147, 628], [42, 586]], material: "seedbed", level: 26, edge: 4},
          {shape: "area", points: [[224, 541], [305, 601], [282, 662], [161, 631]], material: "stubble", level: 26, edge: 4},
          {shape: "line", points: [[-272, 399], [-168, 398], [-88, 391], [15, 408], [97, 444], [191, 499], [333, 598]],
            width: 9, material: "path", level: 33, edge: 4},
          {shape: "line", points: [[-343, -250], [-280, -169], [-190, -109], [-111, -32], [5, 2], [121, 76], [237, 179],
            [317, 254]], width: 12, material: "path", level: 35, edge: 6},
          {shape: "line", points: [[-294, 187], [-233, 139], [-152, 105], [-75, 59], [4, 1], [108, -73], [187, -117]],
            width: 9, material: "path", level: 35, edge: 5},
        ],
      },
      fortScale: 1.91,
      fort: [
        "b 0 1 1 17 18 1 1 tan", "b 0 25 1 8 8 1 1 clay",
        ...[-14, 0, 14].flatMap(y => [
          `a 12 ${y} 1 12 ${y} 34 2.4 wood`,
          `l -12 ${y} 12 12 ${y} 12 1.55 tea`,
          `l -12 ${y} 24 12 ${y} 24 1.55 tea`,
        ]),
        "a 12 -15 14 12 15 14 1.4 tea", "a 12 -15 24 12 15 24 1.6 tan",
        "b 0 -2 32 20 18 2.3 .7 wood", "b 0 -2 34 21 18 .85 .5 tan",
        ...[-16, -8, 0, 8, 16].map(x => `l ${x} -19 30 ${x} 16 30 1.1 tea`),
        "b 0 -5 37 13 10 4 .5 tea", "b 0 6 37 5 1 3 0 deep",
        "a 4 28 1 4 11 34 1.4 tan",
        ...Array.from({length: 10}, (_, rung) => {
          const y = 27 - rung * 1.65;
          const z = 3 + rung * 3.25;
          return `b 0 ${y} ${z} 4.7 1.25 .85 .35 wood`;
        }),
        ...[-20, -12, -6, 6, 12, 20].map(x => `l ${x} 16 33 ${x} 16 41 .9 tan`),
        ...[-14, -6, 2, 10].map(y => `a 20 ${y} 33 20 ${y} 41 .9 tan`),
        ...[35, 37.5, 40].flatMap(z => [
          `a 6 16 ${z} 20 16 ${z} .8 tan`, `a 20 -18 ${z} 20 16 ${z} .8 tan`,
          `l -20 -18 ${z} 20 -18 ${z} .8 wood`,
        ]),
        ...watchRoof,
        "l -16 -2 59 16 -2 59 1.2 tan", "a 14 -5 55 14 1 60 .8 wood", "a 14 1 55 14 -5 60 .8 wood",
      ],
      props: [
        {
          label: "南のムラの竪穴住居", angle: 14,
          at: [[-390, 182, 1.22, -14], [-295, 219, .99, 37], [-196, 250, 1.06, 15],
            [289, -284, 1.02, 14], [410, -235, .84, 50]],
          parts: [
            "b 0 -2 2 21 16 2 1 tea",
            ...Array.from({length: 18}, (_, row) =>
              `b 0 -2 ${4 + row} ${21 - row * .27} ${16 - row * .81} .86 .5 ${row < 12 ? (row % 4 ? "tan" : "tea") : "wood"}`),
            "l -17 -2 22 17 -2 22 .95 tea", "b 1 11 4 4 5 4 0 deep",
            "l -4 16 2 -4 16 9 1 tea", "l 6 16 2 6 16 9 1 tea", "b 1 13 10 5.7 5 1.3 0 wood",
          ],
        },
        {
          label: "高床倉庫", angle: 28,
          at: [[-232, 185, 1.14, 199], [-129, 270, .94, -8], [339, -262, 1.12, 9], [449, -204, .79, 31],
            [-625, -119, 1.17, 12], [-516, -101, 1.19, 15], [-470, -34, 1.08, 28], [-635, -29, 1.05, 22]],
          parts: [
            ...[-8, 8].flatMap(y => [
              `a 10 ${y} 0 10 ${y} 14 1.6 wood`, `k 10 ${y} 10 3.4 3.4 .9 tan`,
            ]),
            "b 0 0 13 13 10 1.5 0 tan", "b 0 0 20 12 9 6 .5 wood", "b 1 9 19 3.5 .9 4.3 0 deep",
            "a 3 16 0 3 8 14 1.15 tea",
            ...[3, 6, 9, 12].map(z => `b 0 ${17 - z * .63} ${z} 3.4 1.1 .65 0 tan`),
            ...Array.from({length: 10}, (_, row) => `b 0 0 ${25 + row} 15 ${12 - row * 1.14} .9 .5 ${row % 2 ? "tan" : "tea"}`),
            "l -15 0 35 15 0 35 1.1 wood",
          ],
        },
        {
          label: "倉と市の市楼",
          at: [[-565, -47, 1.42, 14]],
          parts: [
            "b 0 -1 2 28 24 2 1 tea", "b 0 0 5 25 21 1 0 tan",
            ...[-14, 0, 14].map(y => `a 17 ${y} 3 17 ${y} 27 2.1 wood`),
            "a 17 -15 13 17 14 13 1.4 tea", "l -18 13 17 18 13 17 1.25 tea",
            "b 0 -1 22 22 18 2 0 wood", "b 0 -1 24 23 19 1 0 tan", "b 0 -3 30 17 13 5 .55 tea",
            "b 0 10 29 5 1 4 0 deep", "a 8 11 25 8 11 35 1.2 tan", "b 0 12 34 19 1 1 0 tan",
            ...[-21, -14, -7, 7, 14, 21].map(x => `l ${x} 17 25 ${x} 17 34 1.05 wood`),
            "a 7 17 32 21 17 32 1.15 tan", "a 22 -17 30 22 16 30 1.05 tea",
            "a 5 29 4 5 16 24 1.25 tan",
            ...Array.from({length: 8}, (_, n) => `b 0 ${28 - n * 1.55} ${5 + n * 2.6} 5.4 1.15 .72 0 tea`),
            ...Array.from({length: 13}, (_, row) =>
              `b 0 -2 ${35 + row} ${25 - row * .32} ${19 - row * 1.45} .85 .55 ${row % 4 ? "tan" : "tea"}`),
            "l -22 -2 48 22 -2 48 1.2 wood", "a 20 -5 44 20 2 49 1.1 tea", "a 20 2 44 20 -5 49 1 tea",
          ],
        },
        {
          label: "市庭の屋根と土器",
          at: [[-475, 54, 1.36, 26], [-392, 79, 1.19, 32]],
          parts: [
            "b 0 0 1 30 24 1 1 tan", "b -13 -5 6 13 10 1.5 .45 tea",
            "a 23 -12 1 23 -12 14 1.4 wood", "a 23 -19 1 23 -19 17 1.3 tea",
            "b 0 -15 16 25 7 1.1 .35 tan", "b 0 -18 18 25 5 .9 .35 tan", "l -25 -22 19 25 -22 19 1.25 wood",
            "b 18 4 4 10 6 1.2 0 tea", "b 16 4 6 7 4 1 0 sun", "e -13 -3 10 4 4 4.8 clay",
            "e -21 4 10 3.6 3.5 4 tea", "r -13 -3 14 2.1 .7 z tea", "r -21 4 13 1.8 .65 z wood",
            "e 6 6 4 4.4 4.8 3.5 clay", "e 12 13 4 3.3 3.5 3 tea", "r 6 6 7 2.5 .8 z wood",
            ...[-26, -20, -14, -8].map(x => `l ${x} 21 0 ${x} 21 ${9 + (x + 26) / 6} .9 tea`),
            "l -27 21 5 -7 21 5 .85 tan", "l -27 21 8 -7 21 8 .85 wood",
          ],
        },
        {
          label: "環壕沿いの木柵", span: 48,
          runs: [
            [[-708, 212], [-597, 206], [-519, 222], [-464, 245], [-386, 274], [-338, 295]],
            [[-288, 316], [-239, 335], [-176, 368]],
            [[221, -300], [263, -335], [329, -330], [398, -298], [465, -267], [490, -218]],
          ],
          parts: [
            ...Array.from({length: 16}, (_, index) => {
              const x = -22.5 + index * 3;
              const tip = 14 + index % 3;
              return `b ${x} 0 6.5 1.3 1.6 6.5 .25 ${index % 3 ? "tan" : "tea"};v ${x} 0 13 1.3 1.6 ${tip - 12} wood`;
            }),
            "b 0 -1.4 5 24 .7 1 0 tea", "b 0 -1.4 10 24 .7 1 0 wood",
          ],
        },
        {
          label: "鳥形飾りのある環壕口", at: [[-316, 307, 1.07, 22]],
          parts: [
            "a 19 0 0 19 0 27 2.15 wood", "a 22 -6 0 19 0 18 1.5 tea",
            "l -24 0 22 24 0 22 1.9 tan", "l -24 0 26 24 0 26 1.8 wood",
            "l 0 0 25 0 0 32 1.55 tea", "e 0 0 32 3 3 3.2 wood",
            "a 1 0 30 10 0 32 1.5 tan", "a 9 0 32 15 1 35 1.05 tea", "l 0 0 33 0 5 35 1.1 tan",
          ],
        },
        {
          label: "折れ目の控え柱", at: [[-520, 222, .94, 21], [-239, 335, .95, 26], [-175, 368, 1, 26],
            [221, -300, .89, -40], [465, -267, .85, 32], [490, -218, .91, 63]],
          parts: ["l 0 0 0 0 0 18 2.2 wood", "l -4 -7 0 0 0 13 1.3 tea", "l 4 -6 0 0 0 13 1.3 tea",
            "e 0 0 18 2.1 2.1 2.8 tan"],
        },
        {
          label: "煮炊き屋", at: [[-337, 220, .89, 28], [369, -205, .88, 43]],
          parts: [
            "a 10 -7 0 10 -7 17 1.1 wood", "a 10 7 0 10 7 17 1.1 tea", "b 0 0 16 13 10 1.4 .6 tea",
            ...Array.from({length: 7}, (_, row) => `b 0 0 ${17 + row} 13 ${9 - row * 1.2} .8 .4 tan`),
            "l -12 0 24 12 0 24 .95 wood", "e -4 2 4 4.5 4.2 3.8 clay", "r -4 2 6 2.4 .85 z tea",
            "l 2 5 2 9 6 2 1.2 tea", "l 3 4 3 9 3 3 1 tan",
          ],
        },
        {
          label: "郭内の集会の館",
          at: [[256, -234, 1.31, 23]],
          parts: [
            "b 0 0 2 28 19 2 .65 tan", "b 0 0 5 25 16 1 0 wood", "b 0 0 7 25 17 .8 .45 tan",
            ...[-23, -12, 0, 12, 23].flatMap(x => [
              `l ${x} -13 5 ${x} -13 24 1.45 wood`, `l ${x} 13 5 ${x} 13 23 1.35 tea`,
            ]),
            "b 0 -10 14 23 1.5 8 .45 wood", "a 22 -12 20 22 13 20 1.05 tea",
            "b 0 0 23 28 18 1.15 .55 tea", "b 0 17 3 9 7 1.5 .25 tan",
            ...Array.from({length: 13}, (_, row) =>
              `b 0 0 ${24 + row} ${27.5 - row * .11} ${18 - row * 1.36} .84 .5 ${row % 4 ? "tan" : "tea"}`),
            "l -26 0 37 26 0 37 1.05 wood", "a 24 -3 33 25 2 40 .86 tea",
          ],
        },
        {
          label: "水田脇の脱穀場",
          at: [[-245, 503, 1.55, 12]],
          parts: [
            "b -1 -3 1 27 22 1 .65 tan", "b -14 -11 2 12 8 2 .5 wood",
            "a 23 -14 1 23 -14 18 1.1 tea", "a 23 -6 1 23 -6 15 1.05 tea",
            "b 0 -10 17 24 8 .95 .4 tan", "b 0 -15 19 24 5 .9 .5 tan", "b 0 -18 21 24 3 .86 .4 tan",
            "l -24 -19 22 24 -19 22 .95 wood", "e -1 5 5 7 6 5 tea", "r -1 5 9 3.4 1 z tan",
            "l -1 6 3 1 10 17 1.4 wood", "e 15 12 4.5 7 6 3.8 sun", "e 22 10 3 5 5 3 tan",
            "l 13 7 6 16 16 6 1 tea", "l 20 7 4 23 14 4 1 wood", "e -17 11 5 5 4.5 4.5 clay",
          ],
        },
        {
          label: "段丘のカシの木立", at: [[-552, 135, .92, 12], [-498, 151, .76, 33], [-533, 113, .83, -23],
            [96, -344, .92, 20], [122, -335, .77, -26], [113, -305, .72, 37]],
          parts: [
            "l -2 0 0 0 0 17 2.1 tea", "l 1 0 8 8 4 18 1.4 wood", "e -5 -1 18 10 8 8 moss",
            "e 6 2 22 10 9 8 moss", "e 1 -3 26 8 7 5 lime", "e -9 3 19 7 6 6 moss",
          ],
        },
        {
          label: "田の稲穂", angle: 5,
          at: [[-194, 513, .91, 10], [-153, 525, .74, 4], [-37, 447, 1.05, 6], [13, 455, .99, 8],
            [-17, 476, .82, 12], [81, 553, 1, 21], [126, 578, .98, 25], [144, 597, .72, 23]],
          parts: [
            ...[-8, 0, 8].flatMap((y, row) => [-18, -12, -6, 0, 6, 12, 18].flatMap((x, col) => {
              const h = 6 + (col + 2 * row) % 5;
              const ground = x + row % 2;
              return [
                `l ${ground} ${y} 0 ${ground + 1} ${y} ${h} .68 moss`,
                `l ${ground + 1} ${y} ${h - 1} ${ground + 4} ${y + 1} ${h + 1} .84 gold`,
                `l ${ground} ${y} 3 ${ground - 2} ${y + 2} ${h - 1} .64 lime`,
              ];
            })),
          ],
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.57;
    const props = base.props.map(prop => prop.label === "高床倉庫" ? {
      ...prop, at: prop.at.map(point => point[0] === -232 ? [-237, 193, ...point.slice(2)] : point),
    } : prop);
    return withJapanFortEntrance({...base, fortScale, props}, 33*fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
