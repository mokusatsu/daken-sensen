"use strict";

(() => {
  const baseField = ({
    id: 5,
    key: "akita",
    prefecture: "秋田県",
    name: "角館の武家屋敷通り",
    site: "仙北市 角館伝統的建造物群保存地区",
    landmark: "青柳家薬医門",
    description: "桧木内川の堤にはソメイヨシノ、武家屋敷通りにはシダレザクラが咲く。青柳家の薬医門の先には、煉瓦蔵の建つ商人町が広がる。",
    sources: [
      ["仙北市 武家屋敷", "https://www.city.semboku.akita.jp/sightseeing/spot/07_buke.html"],
      ["仙北市 角館武家屋敷通りの四季", "https://www.city.semboku.akita.jp/sightseeing/spot/bukeyashiki_season.html"],
      ["仙北市 文化財", "https://www.city.semboku.akita.jp/citizens/12_07.html"],
      ["仙北市 角館の町並み", "https://www.city.semboku.akita.jp/sightseeing/spot/07_matinami.html"],
      ["仙北市 角館めぐりマップ", "https://www.city.semboku.akita.jp/sightseeing/documents/R5_sakura_map.pdf#page=2"],
      ["仙北市 城下町角館の位置と歴史的環境", "https://www.city.semboku.akita.jp/citizens/documents/hiyoke_02.pdf"],
      ["国土交通省 石黒家武家屋敷", "https://www.mlit.go.jp/tagengo-db/common/001555081.pdf"],
      ["仙北市 桧木内川堤ソメイヨシノ", "https://www.city.semboku.akita.jp/sightseeing/spot/07_someiyoshino.html"],
      ["仙北市 蔵と商家", "https://www.city.semboku.akita.jp/sightseeing/spot/07_kura.html"],
    ],
    terrain: (() => {
      const streetPoint = (along, across) => [Math.round(along * .777 - across * .629), Math.round(along * .629 + across * .777)];
      const block = (start, end, near, far, material) => ({
        shape: "area", points: [streetPoint(start, near), streetPoint(end, near), streetPoint(end, far), streetPoint(start, far)],
        level: 35, material, edge: 4,
      });
      const river = [[-904, -522], [-737, -316], [-668, -139], [-635, 18], [-584, 160], [-520, 262], [-428, 346], [-345, 436], [-338, 541], [-405, 653], [-510, 843]];
      return {
        type: "town",
        base: "land",
        colors: {
          ground: "#b2ad95", water: "#56858c", rock: "#89857a", plant: "#81936e", path: "#c1ad94", sky: "#e2c5c0",
          gravel: "#d2bba1", yard: "#a0a583", yardShade: "#8e987b", dike: "#9ca477", riverBar: "#a9a39a", firebreak: "#c3b49d",
          merchantGround: "#b0a38f", merchantPath: "#c5b19b",
        },
        forms: [],
        features: [
          {shape: "ridge", points: [[-224, -529], [-68, -475], [88, -410], [186, -346], [323, -319], [453, -228]], width: 102, level: 77, material: "plant", edge: 18},
          {shape: "ridge", points: [[91, -453], [211, -396], [334, -371], [455, -281]], width: 55, level: 89, material: "yardShade", edge: 13},
          block(-500, -282, 57, 251, "yardShade"), block(-270, -109, 55, 248, "yard"),
          block(-97, 77, 55, 244, "yardShade"), block(89, 247, 56, 241, "yard"),
          block(-464, -320, -227, -54, "yard"), block(-307, -160, -222, -53, "yardShade"),
          block(-148, 18, -234, -58, "yard"), block(32, 184, -225, -58, "yardShade"),
          block(197, 259, -226, -58, "yard"), block(269, 367, -204, 218, "firebreak"),
          block(385, 498, -198, -40, "yard"), block(507, 668, -170, -42, "yardShade"),
          block(385, 514, 44, 198, "yardShade"), block(524, 675, 54, 221, "yard"),
          {shape: "line", points: [streetPoint(-644, 0), streetPoint(269, 0), streetPoint(269, 27), streetPoint(782, 27)], width: 39, material: "gravel", level: 35, edge: 6},
          {shape: "line", points: [streetPoint(-482, -147), streetPoint(260, -147), streetPoint(260, -182), streetPoint(546, -182)], width: 12, material: "gravel", level: 35, edge: 3},
          {shape: "line", points: [streetPoint(-440, 210), streetPoint(267, 210), streetPoint(267, 169), streetPoint(593, 169)], width: 12, material: "path", level: 35, edge: 3},
          {shape: "line", points: [streetPoint(358, -210), streetPoint(358, -113), streetPoint(335, -113), streetPoint(335, 233)], width: 12, material: "path", level: 35, edge: 3},
          {shape: "line", points: river, width: 77, edge: 12, material: "riverBar", level: 13},
          {shape: "line", points: river, width: 57, edge: 6, material: "water", level: 6},
          {shape: "area", points: [[-619, 183], [-593, 171], [-522, 246], [-475, 303], [-500, 319], [-557, 268]], material: "riverBar", level: 11, edge: 11},
          {shape: "ridge", points: [[-570, -211], [-566, -62], [-540, 78], [-501, 180], [-442, 265], [-359, 337], [-273, 424], [-263, 539], [-312, 650], [-404, 819]], width: 28, material: "dike", level: 48, edge: 7},
          {shape: "line", points: [[-575, -214], [-570, -60], [-542, 77], [-503, 178], [-445, 266], [-360, 337], [-273, 425], [-263, 539], [-319, 656], [-404, 819]], width: 5, material: "gravel", level: 48, edge: 1.5},
          {shape: "area", points: [[127, 383], [263, 378], [406, 405], [518, 464], [562, 584], [493, 662], [357, 633], [231, 556], [154, 480]], material: "merchantGround", level: 35, edge: 7},
          {shape: "line", points: [[148, 344], [176, 448], [240, 471], [362, 503], [492, 542], [635, 588]], width: 22, material: "merchantPath", level: 35, edge: 4},
          {shape: "line", points: [[376, 503], [355, 569], [318, 651], [291, 757]], width: 12, material: "path", level: 35, edge: 4},
        ],
      };
    })(),
    fort: [
      "b 0 -5 2 31 25 2 .8 slate",
      "b 0 -14 12 24 11 10 .6 tea",
      "b 0 -2 12 20 1.1 9 .5 tan",
      "b 0 0 11 18 1.2 4 .5 deep",
      ...[-16, -11, -6, 0, 6, 11, 16].map(x => `b ${x} .7 14 .7 1 8 0 wood`),
      "b 0 -13 22 27 15 2 1 ink",
      "b 0 -13 25 25 13 2 1 tea",
      "b 0 -13 29 22 10 2 1 tea",
      "b 0 -13 33 19 7 2 1 tan",
      "b 0 -13 37 16 4.5 2 1 tea",
      "b 0 -13 40 13 2.5 1.5 1 wood",
      "a 23 16 3 17 15 3 2 slate",
      "b 0 23 2 10 6 2 .8 ash",
      "a 11 20 2 11 20 26 2.1 wood",
      "a 10 10 2 10 10 24 1.6 tea",
      "a 11 20 17 10 10 17 1.5 wood",
      "b 0 19 22 13 2 2 .5 wood",
      "b 0 14 26 17 10 1.8 .6 ink",
      "b 0 14 29 16 8 1.7 .5 deep",
      "b 0 14 32 15 6 1.7 .5 slate",
      "b 0 14 35 14 3.5 1.7 .5 deep",
      "b 0 14 38 13 1.4 1 .5 ink",
      "a 13 22 25 16 23 26 1.3 slate",
      "a 10 22 17 10 22 20 .7 gold",
      "b -23 18 10 10 1.1 9 .5 ink",
      "b 23 18 10 10 1.1 9 .5 ink",
      "a 16 18 19 33 18 19 1.4 deep",
      ...[16, 19, 22, 25, 28, 31].map(x => `a ${x} 19 3 ${x} 19 18 .7 slate`),
      "b 25 19 13 3 .8 2 .2 wood",
      "b 25 20 13 2 .7 1.3 0 deep",
    ],
    fortScale: 1.95,
    props: [
      {
        label: "シダレザクラ",
        parts: [
          "l 0 0 0 -2 0 23 3 wood", "a 0 0 10 13 1 25 1.7 tea",
          "l -2 0 20 4 -8 32 1.8 wood", "l -2 0 21 -11 7 30 1.4 tea",
          "e 0 -3 31 10 9 6 gum", "e -10 2 29 8 6 6 pink", "e 11 1 29 9 6 5 pink",
          "e 4 -7 34 7 6 4 iv", "e -7 -5 34 7 6 4 pink", "e 1 6 28 10 7 5 pink",
          "l -16 5 28 -19 7 15 2.6 pink", "l -11 7 30 -14 10 18 2.4 gum",
          "l 15 5 28 18 7 15 2.5 pink", "l 10 8 29 13 10 18 2.4 iv",
          "l -4 9 30 -7 13 15 2.1 pink", "l 4 9 29 6 12 16 2.3 gum",
        ],
        at: [
          [-390, 37, .87, 177], [-354, 81, 1.23, 37], [-315, 114, .99, 206],
          [-274, 145, 1.28, 122], [-236, 166, 1.13, 18], [-183, 233, .97, 338],
          [-137, 266, 1.33, 82], [-98, 294, .96, 188], [-57, 331, 1.2, 44],
          [19, 366, 1.04, 206], [57, 396, 1.21, 96], [92, 433, .92, 24],
          [90, -274, .99, 96], [129, -230, 1.28, 223], [215, -244, 1.09, 32],
          [273, -180, 1.21, 243], [318, -159, .86, 13], [349, -147, 1.04, 162],
          [244, 551, 1.1, 173], [277, 589, .87, 205], [476, 606, 1.12, 217],
        ],
      },
      {
        label: "堤のソメイヨシノ",
        parts: [
          "l 0 0 0 -1 0 18 2.6 wood", "l -1 0 12 -12 3 20 1.6 wood", "l -1 0 15 14 0 25 1.4 wood",
          "l -1 0 16 3 -8 27 1.6 tea", "l -8 2 16 -6 9 23 1.2 tea",
          "e -11 1 24 8.5 6.2 5.7 pink", "e 10 0 27 9 6.5 6 iv", "e -1 -5 29 10 6 6 iv",
          "e 1 6 23 11 6 5 gum", "e -6 7 26 7 5.5 4.6 iv", "e 7 3 28 8.2 6 5 apr",
          "e -4 -3 32 7 5.2 4 iv", "e 2 4 27 7 6 5 iv",
        ],
        at: [
          [-566, -93, 1.1, 31], [-561, -54, .87, 156], [-551, -4, 1.15, 202], [-547, 43, .99, 66],
          [-533, 93, 1.24, 221], [-518, 136, .91, 34], [-493, 191, 1.09, 93], [-473, 225, 1.21, 226],
          [-442, 272, 1.18, 141], [-407, 308, 1.06, 276], [-375, 331, 1.24, 20], [-339, 365, .97, 145],
          [-302, 398, 1.13, 82], [-268, 437, .89, 11], [-264, 481, 1.22, 216], [-260, 521, 1.03, 36],
          [-270, 565, 1.19, 157], [-292, 606, 1.13, 41], [-315, 651, .95, 226],
        ],
      },
      {
        label: "黒塗りのささら子塀",
        parts: [
          "b 0 0 2 21 2 1.8 .4 slate", "b 0 0 8 21 1 6 .3 ink",
          "b 0 0 14 22 2.4 1.2 .6 deep", "b 0 .9 4 21 1.2 1 .2 deep",
          ...[-19, -14, -9, -4, 1, 6, 11, 16, 20].map(x => `l ${x} 1 4 ${x} 1 13 .65 slate`),
          "a 20 0 1 20 0 14 1.5 deep",
        ],
        at: [],
        span: 45,
        runs: [
          [[-462, -47], [-399, 3], [-351, 42], [-345, 72]],
          [[-324, 67], [-280, 104], [-233, 141], [-195, 172], [-192, 202]],
          [[-163, 192], [-113, 230], [-67, 268], [-33, 294], [-19, 322]],
          [[12, 326], [65, 369], [117, 411], [146, 402]],
          [[73, -251], [122, -211], [147, -192]],
          [[183, -163], [229, -127], [265, -97], [287, -107]],
        ],
      },
      {
        label: "モミの木立",
        parts: [
          "l 0 0 0 0 0 21 1.8 wood", "t 0 0 9 14 10 2 .83 moss",
          "t 0 0 17 13 8 1 .82 moss", "t 0 0 24 13 5.9 .6 .83 moss",
          "l -12 -5 0 -12 -5 16 1.3 tea", "t -12 -5 9 11 6 1 .8 moss",
          "t -12 -5 14 13 4.6 .6 .8 moss",
        ],
        at: [
          [-137, -385, .93, 18], [-92, -363, 1.12, 149], [-52, -350, .93, 217],
          [23, -344, 1.07, 112], [59, -325, .94, 247], [94, -329, 1.22, 40],
          [154, -334, .94, 185], [191, -329, 1.18, 63], [224, -313, .95, 249],
          [278, -287, 1.09, 127], [328, -248, .91, 29], [362, -226, 1.18, 211],
          [407, -189, .9, 326], [463, -153, 1.17, 145], [495, -121, .91, 211],
          [-303, 199, .86, 36], [-267, 230, 1.07, 195], [-225, 242, .86, 317],
          [-133, 367, 1.07, 134], [-96, 391, .85, 45], [-67, 414, 1.09, 216],
        ],
      },
      {
        label: "井戸屋形",
        parts: [
          "t 0 0 0 4 7 6 1 slate", "t 0 0 3 7 6 6 1 ash", "e 0 0 10 4 4 1 deep",
          "a 8 0 0 8 0 23 1.3 wood", "b 0 0 23 11 7 1 .4 tea",
          "a 0 -7 23 0 0 29 1.5 deep", "a 10 7 23 10 0 29 1.5 deep",
          ...[0, 1, 2, 3, 4, 5].map(z => `b 0 0 ${24 + z} 10 ${6 - z} .7 0 slate`),
          "l -8 0 18 8 0 18 1.1 tea", "l 0 1 18 0 1 11 .8 tan",
        ],
        at: [[-191, 283, 1.05, 218]],
      },
      {
        label: "石黒家の母屋",
        parts: [
          "b 0 0 2 21 13 2 .6 steel", "b 0 0 9 20 12 6 .4 wood",
          "b 0 12 9 17 .7 5 .2 deep", "b 0 13 9 16 .6 4.2 .2 tan",
          ...[-15, -10, -5, 0, 5, 10, 15].map(x => `b ${x} 14 9 .5 .55 4.6 0 tea`),
          ...[0, 1, 2, 3, 4, 5, 6, 7].map(row =>
            `b 0 -1 ${15 + row * 1.6} ${22 - row * 1.16} ${14 - row * 1.72} 1 .5 ${row < 2 ? "wood" : "tan"}`),
          "b 0 -1 27 13 2.2 1 .6 tea", "b -7 12 5 5 4 2 .4 ash",
          "a 4 15 4 4 15 14 .7 wood", "b -7 15 13 6 3 1 .4 ink",
          ...[0, 1, 2].map(row => `b -7 15 ${14 + row} ${5 - row * 1.5} 2 .7 .3 slate`),
        ],
        at: [[173, -233, 1.19, 39]],
      },
      {
        label: "屋敷の米蔵",
        parts: [
          "b 0 0 2 12 9 2 .5 slate", "b 0 0 10 11 8 7 .5 iv",
          "b 0 8 6 11 1 4 .4 deep", "b -3 9 9 3.5 1.1 5.5 .35 wood",
          "b 4 8 14 2 1.1 1.5 .4 ink", "b 0 0 17 13 10 1 .5 deep",
          "b 0 0 19 12 8 1.2 .4 slate", "b 0 0 22 11 5 1.4 .4 slate",
          "b 0 -1 24 10 2 1 .4 deep", "b -3 11 2 4.5 3 1.4 .4 ash",
        ],
        at: [[-147, 311, 1.14, 219]],
      },
      {
        label: "安藤醸造の煉瓦蔵座敷",
        parts: [
          "b 0 0 2 19 14 2 .6 steel", "b 0 0 13 18 13 11 .6 clay",
          ...[5, 10, 15, 20, 23].map(z => `b 0 13 ${z} 17.8 .65 .45 .1 tea`),
          "a 16 13 4 16 13 23 1.3 red", "b 0 13 15 5.3 1 4 .25 deep",
          "a 6 13 6 6 13 20 .75 tan", "b 0 0 24 20 15 1.1 .7 ink",
          ...[0, 1, 2, 3, 4, 5, 6].map(row => `b 0 -1 ${25 + row} 19 ${13 - row * 1.6} .7 .2 ${row < 3 ? "slate" : "deep"}`),
          "b 0 14 8 4 1.5 5 .3 ink", "b 0 15 2 7.5 3.2 1.4 .5 ash",
          "b 0 15 14 8 3 1 .4 slate",
        ],
        at: [[268, 430, 1.33, 15]],
      },
      {
        label: "外町の商家",
        parts: [
          "b 0 0 2 21 15 2 .7 slate", "b 0 0 12 19.5 13 10 .65 wood",
          "b 0 13 8 17 1.1 5 .25 deep", "b 0 13 17 16 1 3 .25 tan",
          ...[-15, -11, -7, -3, 1, 5, 9, 13].map(x => `b ${x} 14 9 .6 .55 6 .2 tea`),
          "b 0 0 23 21 15 1.1 .7 ink", "b 0 0 25 20 11 1.3 .5 slate",
          "b 0 0 28 20 7.5 1.7 .5 slate", "b 0 -1 31 20 3.3 1.4 .4 deep",
          "b 0 14 13 20 4.8 1.2 .6 slate", "a 18 17 3 18 17 12 .85 wood",
          "b 5 16 9 6 1 3.5 .2 plum", "b 5 16 4 6 1.3 1.2 .2 tan",
        ],
        at: [[349, 451, 1.25, 17], [455, 484, 1.34, 19]],
      },
      {
        label: "商家の店先の桶",
        parts: [
          "t -5 0 0 8 4.3 4.9 .9 wood", "t -5 0 2 1 4.6 4.8 .9 ink", "t -5 0 7 1 5.2 5.4 .9 ink",
          "t 6 -2 0 6.5 3.4 4 .94 tea", "t 6 -2 2 1 3.8 4 .94 ink", "t 6 -2 5.5 1 4.2 4.4 .94 wood",
          "b 0 1 1 10 4 1 .5 wood",
        ],
        at: [[305, 470, 1.1, 15], [397, 498, 1.04, 20], [496, 525, 1.12, 18]],
      },
    ],
  });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      features: [...base.terrain.features,
        {shape: "line", points: [[238, 473], [220, 500], [205, 521], [202, 547]], width: 11, material: "merchantPath", level: 35, edge: 4},
      ],
    },
    fort: [
      ...base.fort.filter(part => part !== "b 0 23 2 10 6 2 .8 ash"),
      "b 0 19 2 8 8 2 .2 void",
      "a -11 20 2 -11 20 26 2.1 wood", "a -10 10 2 -10 10 24 1.6 tea",
      "a -11 20 17 -10 10 17 1.5 wood", "l -10 20 19 10 20 19 .9 tea",
      "b -11 17 1 3.4 3.5 1 .45 slate", "b 11 17 1 3.4 3.5 1 .45 slate",
    ],
    props: base.props.map(prop => {
      if (prop.label === "シダレザクラ") return {...prop, at: prop.at.map(([side, depth, ...rest]) =>
        [side, depth + (side === -274 ? 15 : side === 57 ? 26 : 0), ...rest])};
      if (prop.label === "安藤醸造の煉瓦蔵座敷") return {...prop, at: [[203, 528, 1.33, 15]]};
      return prop;
    }),
  }, 46))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
