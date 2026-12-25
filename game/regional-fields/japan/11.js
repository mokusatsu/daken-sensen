"use strict";

(() => {
  function copperEaves(base, width, depth, rise) {
      const parts = [`b 0 -1 ${base} ${width} ${depth} .83 1 deep`];
      for (let row = 0; row <= rise; row++) {
        const fraction = row / rise;
        parts.push(`b 0 -1 ${base + .9 + row} ${width - (width - 1) * fraction} ${depth - (depth - 1) * fraction} .77 0 slate`);
      }
      for (const y of [1 - depth, depth - 1]) {
        parts.push(`a ${width - 4} ${y} ${base + 1} ${width} ${y} ${base + 2.3} .94 slate`,
          `a 1 -1 ${base + rise + .8} ${width - 1} ${y} ${base + 1} .72 deep`);
      }
      return parts;
    }

    const bellTower = [
      "b 0 -1 1.35 18 16 1.35 1.5 slate", "b 0 19 1 9.6 8 1 1 ash",
      "b 0 17 2.35 8.3 6.4 .8 1 ash", "b 0 -4 7.8 14.3 11.5 5.1 1 wood",
      "b 0 7.8 7 4.7 2.5 4.5 .8 ink", "b 0 10.3 10.8 6 .75 1.7 0 tea",
      "a 13.55 8.3 2 13.55 8.3 13 1.3 clay", "a 5.8 10.25 2 5.8 10.25 12 1.18 tea",
      "b 0 9.9 7 4.05 .6 3.5 .45 deep", "b 0 13 12.2 9.1 4.1 .95 .9 tea",
      ...copperEaves(11.8, 18.5, 15.3, 3),
    ];
    for (let row = 0; row <= 19; row++) {
      const top = row / 19;
      bellTower.push(`b 0 -1 ${15.2 + row} ${13.4 - 3 * top} ${11.9 - 2.2 * top} .8 0 wood`);
    }
    for (const height of [18, 23, 27.7, 31.6]) {
      const half = 13.1 - 3 * (height - 15) / 19;
      const face = 11.5 - 2.2 * (height - 15) / 19;
      bellTower.push(`l ${-half} ${face - 1} ${height} ${half} ${face - 1} ${height} .7 tea`,
        `a ${half} ${-face - 1} ${height} ${half} ${face - 1} ${height} .71 clay`);
    }
    for (const x of [3.4, 7.1, 12.45]) {
      bellTower.push(`a ${x} 11.05 15.5 ${x * .79} 8.98 34.5 .67 tea`);
    }
    for (const y of [-8.5, -3.5, 2.5, 8.5]) {
      bellTower.push(`a 13.35 ${y} 15.5 10.5 ${y * .82} 34.5 .75 tea`);
    }
    bellTower.push(...copperEaves(33.6, 18, 15.4, 3), "b 0 -1 37.4 11.4 10.4 1 wood",
      "b 0 -1 38.8 10.85 10.2 .65 0 tea", "b 0 8.5 40.2 10.2 .82 1.9 0 wood",
      "b 0 9.2 42.1 10.4 .63 .7 0 clay", "a 10 -9.8 38 10 8 38 1.2 wood",
      "a 9.8 -9.7 41.8 9.8 8.4 41.8 .67 tea", "l -7 -1 49.4 7 -1 49.4 1.2 wood",
      "l 0 -1 46 0 -1 49.5 1.3 gold", "t 0 -1 41.3 2 4.7 3.85 1 deep",
      "t 0 -1 43 4.4 3.85 3 1 slate", "r 0 -1 41.7 4.35 .72 z steel", "e 0 -1 47.2 2.8 2.8 .96 slate",
      "l 6 -1 44.4 16.2 -1 44.4 1.08 wood", "b 0 -1 51.1 12 11.2 1.2 .8 deep",
      ...copperEaves(51.8, 17.8, 15.1, 6), "e 0 -1 59.4 1.9 1.8 1.18 tea");
    for (const y of [-8.9, 7.6]) {
      bellTower.push(`a 8.8 ${y} 37.4 7.8 ${y * .93} 52 1.45 clay`,
        `a 8.8 ${y} 42.5 7.5 ${y * .93} 42.5 1.05 wood`);
    }
    for (const x of [-7, -4, 0, 4, 7]) bellTower.push(`l ${x} 9 38.7 ${x} 9 42 0.52 tea`);

    const warehouse = ["b 0 0 1 20 11 1 1 ash", "b 0 -1 7 17.9 8.8 6 1 tea",
      "b 0 -1 15.5 18 8.7 5.3 .75 deep", "b 0 8.4 6.5 17.5 .9 4.3 0 wood",
      "b 0 9.5 7 13 .9 3.15 0 deep", "b 0 9.4 11 19 .92 .8 0 ink",
      "b 0 9.4 10.8 18 3.8 1.27 .8 slate", "b 0 13.1 10.4 19 .82 .78 0 deep",
      "b 0 10.7 8.6 10.8 .55 1.45 0 deep", "b 0 10 2.1 12 .75 1.3 0 tea",
      "k 8.2 8.2 16 3.2 .7 3.6 ash", "k 8.2 8.9 16 2.5 .65 3.08 slate",
      "k 6.9 9.7 16 1 .8 3.5 deep", "k 9.8 9.7 16 1 .8 3.5 deep",
      "a 13.8 10 2 13.8 10 10 1.1 tea", "a 5 10 2 5 10 8 1 wood"];
    for (let layer = 0; layer <= 8; layer++) {
      const slope = (layer / 8) ** .75;
      warehouse.push(`b 0 -1 ${20.7 + layer} ${20 - slope * 2} ${11.6 - slope * 10.3} .8 0 slate`);
    }
    warehouse.push("b 0 -1 29.8 18.8 1.7 1.25 .75 deep", "k 17.9 -1 30.8 1.7 2.6 2.91 slate",
      "k 18.8 -1 31.4 1.26 1.2 1.3 steel", "a 15.9 9.8 21 20.8 10.6 22.2 .96 slate",
      "a 15.9 -11.8 21 20.8 -12.6 22.2 .96 slate");
    for (const x of [-16, -12, -8, -4, 0, 4, 8, 12, 16]) warehouse.push(`l ${x} 10.55 21.7 ${x} 0 29 .68 steel`);
    for (const x of [-8, -4, 0, 4, 8]) warehouse.push(`b ${x} 11.2 8.2 1.45 .57 1.46 0 ${x < 0 ? "sea" : "sky"}`);
    warehouse.push("b 0 -10.15 11 17.5 .6 .7 0 wood", "b 0 -10.15 16 12.7 .64 2.4 0 slate",
      "a 10 -10.85 13.6 10 -10.85 17.8 .7 steel");

    const plasterStore = ["b 0 -2 1 17 13 1 1 ash", "b 0 -2 6.5 15.5 12 5.4 1 tea",
      "b 0 -2 15 15 11.3 4.6 1 iv", "b 0 10 12.4 16.4 3.3 .95 1 slate",
      "b 0 10.3 5.6 10 .9 3.7 0 deep", "a 13.8 10.1 2 13.8 10.1 11 1.05 wood",
      "b 0 11.8 8.1 11.4 .7 1.7 .4 moss", "b 0 -13.6 11.7 14.3 .65 .8 0 steel",
      "b 0 -13.5 15 9.1 .55 2.65 0 slate"];
    for (let z = 0; z <= 7; z++) {
      plasterStore.push(`b 0 -2 ${19.1 + z} ${17.2 - .23 * z} ${13.8 - 1.7 * z} .76 .5 slate`);
    }
    plasterStore.push("b 0 -2 27.1 16.3 1.45 .91 .7 deep", "k 16 -2 27.4 1.46 2.1 1.83 steel",
      "b 0 9.8 15.7 8.3 .87 2.15 .5 deep", "a 5 10.7 13.6 5 10.7 17.5 .75 slate");

    const osawaHouse = ["b 0 -1 1 28.5 20.3 1 1 ash", "b 0 -5.7 13 26.1 12.9 11.9 1 ink",
      "b 0 -5.7 26.4 26.1 12.9 4.55 1 deep", "b 0 7.4 25.5 12.55 .96 3.75 .66 wood",
      "b 0 8.55 25.5 12.8 .81 3.28 0 tea", "b 0 7.8 8.4 18.75 1.17 6.1 0 deep",
      "b 0 9.15 13.6 25.9 .9 1.4 .6 tea", "a 24 14.6 2.1 24 14.6 15.2 1.24 wood",
      "a 15.2 14.6 2.1 15.2 14.6 14.6 1.04 wood", "b 0 12.1 3.2 12.7 8.2 1.1 1 slate",
      "a 20.6 11.1 6.4 20.6 11.1 11.8 1.65 iv", "a 12.9 10.8 5.9 12.9 10.8 9.9 1.25 tan",
      "b 0 14 15.2 28 6.7 1.05 .7 slate", "b 0 19.4 15.3 28.7 1 .95 .55 deep",
      "b 0 9.9 11.7 12.8 .65 2.25 .4 ink", "v 0 10.5 11.85 1.34 .65 1.13 ash",
    ];
    for (let z = 0; z <= 10; z++) {
      osawaHouse.push(`b 0 -5.7 ${29.3 + z} 28.1 ${16.9 - 1.53 * z} .84 0 slate`);
    }
    for (let x = -12; x <= 12; x += 1.8) osawaHouse.push(`b ${x} 9.35 25.45 .67 .68 3 .4 tan`);
    for (const x of [-25, -18, -11, -4, 4, 11, 18, 25]) osawaHouse.push(`l ${x} 10.6 30 ${x} -3.7 39 .71 steel`);
    osawaHouse.push("b 0 -5.7 40.5 28.9 1 .7 .6 deep", "k 27.7 -5.7 40.1 1.3 1.82 1.25 slate");

    const storeyard = ["b 0 0 1.2 29.2 19.7 1.2 1 tan", "b -16 -1 10 12.1 15.2 8.3 1 ink",
      "b -16 13.6 11.4 9.5 .9 3.4 .8 ash", "b -16 14.5 11.1 7.6 .81 2.6 .5 deep",
      "b 13 -8 8.5 13.1 8.6 7 1 iv", "b 13 .83 8.3 3.8 .83 4.8 .6 wood",
      "b 22.9 12.1 4.3 3.4 5.9 3.5 1 clay", "b 22.9 15.8 1.85 3.7 2.1 1 .6 tea",
      "b 14 18 2.4 6.2 1.04 1.4 0 ash", "b -6 18.2 3.8 5.7 1.1 2.6 .5 clay",
      "e 1 6 3 5 3 3.2 moss", "e 15 11 3.4 4.2 3.1 3.8 moss", "b 2.5 9 1.65 3.6 10 1 .65 ash"];
    for (let z = 0; z <= 7; z++) {
      storeyard.push(`b -16 -1 ${18.2 + z} 13.3 ${17.1 - 2.12 * z} .82 .6 slate`);
      if (z < 6) storeyard.push(`b 13 -8 ${16 + z} 14 ${10.4 - 1.55 * z} .78 .47 steel`);
    }
    storeyard.push("b -16 -1 26.25 14.4 1.7 .83 .7 deep", "b 13 -8 22.2 14.4 1.25 .77 .61 slate");

    const backStore = ["b 0 0 1.05 26 17.1 1.05 1 slate", "b 10 -2.8 11.2 14.1 13.3 10 1 iv",
      "b 10 10.65 11.6 5.1 .86 7.1 .7 deep", "b 10 11.4 12.3 2.4 .61 5.7 .44 wood",
      "b -18 -6.15 5.4 7.7 8.1 4.4 .7 tea", "b -17 -7.1 10.7 9.1 7.8 1.36 .7 slate",
      "b -25.2 7.3 4.3 1.15 8.8 3.47 .53 clay", "b -14 16.3 5 10.7 1.2 4.1 .65 clay",
      "b -14 16.3 9.1 11.5 1.45 .76 .53 deep", "b 21.6 15.6 4.45 3.65 1.3 3.5 .68 clay",
      "e -8 7.8 3.1 5.2 4.3 3.25 moss", "b 9 15 1.8 7 2.2 .8 .59 steel"];
    for (let z = 0; z <= 8; z++) {
      backStore.push(`b 10 -2.8 ${21.15 + z} ${15.15 - .51 * z} ${14.3 - 1.62 * z} .86 .59 slate`);
    }
    backStore.push("b 10 -2.8 30.6 12.05 1.52 .92 .66 deep", "b -17 -9.1 12.1 8.78 1.28 1 .8 slate");

    const rowhouses = ["b 0 -1 1 30.6 13.2 1 1 ash", "b 0 -1 8.8 29.5 11.1 7.65 1 tea",
      "b 0 10.3 8.3 28.5 .92 3.7 .65 deep", "b 0 11.1 3.2 28.7 .84 .89 0 tan",
      "b -16 10.8 10.8 8.3 1 1.6 0 sea", "b 15.5 10.8 10.8 8.2 1 1.65 0 berry",
      "b 0 12.3 12.9 31 3.5 .96 .66 slate", "a 26.1 11 2.1 26.1 11 13 1.2 wood",
      "a 10.1 11 1.3 10.1 11 12.1 1.03 wood", "b 0 11.2 6.4 6.8 .7 4.13 .57 wood"];
    for (let z = 0; z <= 7; z++) rowhouses.push(`b 0 -2 ${16.1 + z} 30.8 ${13.6 - 1.72 * z} .84 .52 slate`);
    for (const x of [-24, -20, -16, 16, 20, 24]) rowhouses.push(`l ${x} 11.2 17 ${x} 0 23 .72 steel`);
    rowhouses.push("b 0 -2 24.2 31.1 1.31 .81 .67 deep", "b 0 10.9 9.2 3.9 .57 1.42 .41 iv");

    const sweetShop = ["b 0 0 1 15.3 10.8 1 1 ash", "b 0 -1 6.8 14 9 5.6 1 tea",
      "b 0 8.2 5.8 11.1 .7 4.2 .7 deep", "b 0 -1 12.5 16.2 11.1 1.2 1 deep",
      "b 0 -1 14.1 15.7 8 1.2 1 slate", "b 0 -1 15.8 15 5.45 1.2 1 slate",
      "b 0 -1 17.4 14.3 3.1 1.25 1 slate", "b 0 -1 19.1 14.7 1.6 1 1 deep",
      "a 12.7 9.1 2 12.7 9.1 12 1.25 wood", "b -1 9.6 7.2 9.3 .62 1.8 0 red",
      "b -1 10.25 7.1 .67 .68 1.3 0 iv", "b -4 11.6 2.4 6.35 2.1 1.6 0 wood",
      "b -4 12 4.35 6.8 2.1 .62 .5 tan", "e -7.4 12.3 5.25 1.9 1.5 1.55 pink",
      "e -3.8 12.1 5.2 1.6 1.5 1.34 lime", "e 0 12.1 5.4 2.2 1.5 1.42 sun",
      "b 8.3 12.6 2.4 2.3 1.2 2.25 1 wood", "b 8.3 12.8 4.9 2.4 1.3 .75 1 iv",
      "l 14.5 11.7 0 14.5 11.7 15 1 wood", "b 14.5 11.7 11 3.1 .68 3.4 0 sun",
      "b 14.5 12.4 11 1.6 .6 .6 0 tea"];

    const stall = ["b 0 -1 1.6 9.4 7.8 1.6 1 wood", "b 0 -1 5.1 8.8 5 2.8 1 tea",
      "a 7.4 4.5 2.1 7.4 4.5 12 .9 clay", "a 7.4 -5.4 2.1 7.4 -5.4 13.5 .9 clay",
      "b 0 4 5.7 9.8 3.25 .8 1 tan", "l -10 -5.8 13 10 -5.8 13 .9 wood",
      "b 0 0 12 10 6 .85 1 ice", "b 0 6.1 10.7 9.2 .85 1.55 .6 sea",
      "e -5.8 5.6 7.1 2.2 1.4 1.3 pink", "e .2 5.6 7.3 1.9 1.7 1.7 sun", "e 5.1 5.6 7.1 1.9 1.75 1.25 apr"];

    const glassPaving = ["b 0 0 .68 18.3 6.2 .7 .7 tan"];
    for (const [x, y, color] of [[-14, -3, "ash"], [-7, -2.8, "tan"], [0, -3.2, "steel"], [8, -2.8, "clay"],
      [15, -3, "ash"], [-15, 3, "tan"], [-6, 3, "clay"], [2, 3.1, "ash"], [9.7, 2.9, "tan"], [16, 3, "steel"]]) {
      glassPaving.push(`b ${x} ${y} 1.22 3.25 2.25 .69 .7 ${color}`);
    }
    for (const [x, y, color] of [[-9, -3, "sea"], [.2, 2.4, "gum"], [13.7, -.1, "sky"]]) {
      glassPaving.push(`b ${x} ${y} .78 1.1 1 .83 .12 ${color}`);
    }

    const ichibangai = [[-920, -222], [-698, -201], [-483, -181], [-309, -174], [-137, -162],
      [38, -162], [198, -159], [359, -153], [525, -136], [903, -123]];

    const baseField = ({
      id: 11, key: "saitama", prefecture: "埼玉県", name: "川越の時の鐘",
      site: "川越市・一番街と菓子屋横丁", landmark: "時の鐘",
      description: "一番街には、格子窓が目印の大沢家住宅と黒い店蔵が並び、奥の中庭にも蔵が建つ。鐘つき通りには時の鐘がそびえ、寺町の長屋を抜けると、色ガラスがきらめく菓子屋横丁の石畳へ続く。",
      sources: [
        ["市指定有形文化財 時の鐘（川越市）", "https://www.city.kawagoe.saitama.jp/kurashi/bunka/1003787/1003798/1003884/1003925/1004039.html"],
        ["蔵造りの町並み（川越市）", "https://www.city.kawagoe.saitama.jp/kanko/k-spots/1011557/1011559.html"],
        ["川越の菓子屋横丁（川越市）", "https://www.city.kawagoe.saitama.jp/kurashi/kankyo/1002738/1002748.html"],
        ["川越市景観計画 第1章 川越市の景観特性（川越市）", "https://www.city.kawagoe.saitama.jp/_res/projects/default_project/_page_/001/010/643/keikankeikaku1.pdf#page=2"],
        ["川越伝統的建造物群保存地区 詳細地図（川越市）", "https://www.city.kawagoe.saitama.jp/_res/projects/default_project/_page_/001/004/111/denkenmap.pdf#page=2"],
        ["国指定重要文化財 大沢家住宅（川越市）", "https://www.city.kawagoe.saitama.jp/kurashi/bunka/1003787/1003798/1003800/1003815.html"],
        ["蔵造りの構造と中庭（川越市）", "https://www.city.kawagoe.saitama.jp/museum/kura/1013742.html"],
        ["寺町通り（川越市）", "https://www.city.kawagoe.saitama.jp/locationlibrary/location/053.html"],
      ],
      terrain: {
        type: "town", base: "land",
        colors: {ground: "#a58f78", water: "#5d8f95", rock: "#6e6770", plant: "#788962", path: "#bbb3a6",
          sky: "#c8d4db", street: "#777379", alley: "#9c9489", lot: "#907b6c", yard: "#b6a18a", hedge: "#657654", cobble: "#c5b093"},
        features: [
          // 一番街の商家は街路側が狭く、敷地は背後へ長く延びる。
          {shape: "area", points: [[-870, -474], [-632, -444], [-484, -376], [-397, -360], [-412, -202],
            [-625, -228], [-880, -262]], material: "lot", level: 38, edge: 7},
          {shape: "area", points: [[-323, -471], [-104, -482], [128, -435], [329, -419], [316, -182],
            [112, -184], [-112, -192], [-350, -197]], material: "lot", level: 38, edge: 7},
          {shape: "area", points: [[414, -480], [900, -466], [905, -182], [485, -188], [401, -229]],
            material: "lot", level: 38, edge: 7},
          {shape: "area", points: [[-790, -158], [-516, -139], [-353, -113], [-371, 131], [-557, 155], [-807, 109]],
            material: "lot", level: 39, edge: 9},
          {shape: "area", points: [[-321, -123], [-112, -116], [68, -113], [49, 147], [-122, 153], [-302, 106]],
            material: "yard", level: 37, edge: 7},
          {shape: "area", points: [[208, -119], [331, -109], [362, 217], [210, 235], [123, 164]],
            material: "lot", level: 39, edge: 7},
          {shape: "area", points: [[458, -98], [906, -81], [929, 230], [456, 211]], material: "lot", level: 38, edge: 7},
          {shape: "area", points: [[-569, 179], [-443, 120], [-335, 145], [-259, 205], [-199, 297],
            [-296, 365], [-422, 348], [-547, 289]], material: "yard", level: 38, edge: 14},
          {shape: "area", points: [[-667, 247], [-560, 246], [-490, 300], [-502, 414], [-641, 430],
            [-708, 350]], material: "plant", level: 38, edge: 11},
          {shape: "area", points: [[507, 258], [640, 239], [784, 256], [897, 295], [910, 462],
            [732, 466], [607, 416], [528, 349]], material: "hedge", level: 40, edge: 20},
          {shape: "area", points: [[-240, 364], [-101, 353], [8, 352], [14, 558], [37, 806],
            [-163, 806], [-254, 605]], material: "lot", level: 37, edge: 7},
          {shape: "area", points: [[74, 359], [177, 326], [274, 336], [359, 384], [380, 693], [162, 756],
            [116, 594]], material: "yard", level: 36, edge: 8},
          {shape: "line", points: [[-638, -251], [-615, -325], [-603, -429]], width: 8, material: "yard", level: 36, edge: 5},
          {shape: "line", points: [[-552, -148], [-567, -64], [-581, 46], [-592, 112]], width: 8, material: "yard", level: 36, edge: 5},
          {shape: "line", points: [[92, -184], [112, -280], [129, -386]], width: 8, material: "yard", level: 36, edge: 5},
          {shape: "line", points: [[224, -182], [238, -250], [264, -415]], width: 9, material: "yard", level: 36, edge: 5},
          {shape: "line", points: [[537, -103], [531, 28], [543, 194]], width: 9, material: "yard", level: 36, edge: 5},
          {shape: "line", points: [[-138, 384], [-129, 496], [-104, 655], [-81, 848]], width: 7, material: "yard", level: 36, edge: 4},
          // 幅のある一番街と札の辻、細く枝分かれする鐘つき通り。
          {shape: "line", points: ichibangai, width: 44, material: "path", level: 35, edge: 5},
          {shape: "line", points: ichibangai, width: 29, material: "street", level: 35, edge: 4},
          {shape: "line", points: [[418, -605], [399, -427], [386, -275], [374, -151], [398, 8], [414, 141],
            [428, 287], [458, 492], [490, 695], [529, 852]], width: 25, material: "street", level: 35, edge: 5},
          {shape: "line", points: [[-416, -178], [-393, -239], [-372, -314], [-340, -410], [-322, -504], [-311, -672]],
            width: 17, material: "alley", level: 35, edge: 4},
          {shape: "line", points: [[-765, 164], [-575, 156], [-384, 123], [-272, 117], [-185, 126], [-36, 141]],
            width: 16, material: "alley", level: 35, edge: 4},
          // 一番街から西へ入った先で、菓子屋横丁の石畳がかぎ形に曲がる。
          {shape: "line", points: [[151, -161], [126, -73], [104, 39], [71, 189], [-99, 218],
            [-93, 288], [-151, 319], [-241, 337], [-381, 332]], width: 21, material: "cobble", level: 35, edge: 5},
          {shape: "line", points: [[-241, 337], [-254, 416], [-272, 503], [-283, 623], [-310, 852]],
            width: 13, material: "alley", level: 35, edge: 5},
        ],
      },
      fort: bellTower, fortScale: 2.02,
      props: [
        {label: "一番街の蔵造りの商家", parts: warehouse, at: [[-607, -259, 1.1, 5], [-504, -248, 1.06, 4],
          [-583, -110, 1.08, 185], [-474, -102, 1.04, 184], [32, -249, .99, 1],
          [239, -239, 1.16, 2], [318, -235, .96, 2], [273, -89, 1.05, 182], [460, -223, 1.1, 6],
          [564, -211, 1.08, 3], [520, -66, 1.06, 183], [624, -58, 1.08, 183]]},
        {label: "白漆喰の店蔵", parts: plasterStore, at: [[-553, -251, 1.11, 5], [-455, -240, .94, 4],
          [-528, -106, 1.16, 184], [78, -255, 1.04, 1], [189, -249, .93, 1], [323, -82, .97, 183],
          [514, -216, 1.1, 5], [619, -207, 1.14, 3], [466, -68, .94, 184], [574, -63, 1.13, 183]]},
        {label: "一番街の大沢家住宅", parts: osawaHouse, at: [[134, -248, 1.3, 1]]},
        {label: "商家の中庭と奥の蔵", parts: storeyard, at: [[-135, -420, 1.18, 6], [6, -357, 1.29, 3],
          [241, -359, 1.2, 5], [-476, 224, 1.26, 352], [-328, 246, 1.15, 6], [-352, 449, 1.32, 185],
          [-185, 438, 1.22, 188]]},
        {label: "れんが塀に囲まれた裏手の土蔵", parts: backStore, at: [[-69, -393, 1.19, 4], [87, -371, 1.1, 0],
          [546, -351, 1.27, 2], [-401, 237, 1.23, 4], [-272, 424, 1.14, 181], [-91, 454, 1.16, 178]]},
        {label: "寺町通りの木造長屋", parts: rowhouses, at: [[-581, 202, 1.29, 352], [-545, 271, 1.14, 3],
          [-444, 402, 1.32, 1], [-246, 488, 1.24, 185], [497, 41, 1.23, 3], [615, 35, 1.22, 4]]},
        {label: "菓子屋横丁の駄菓子屋", parts: sweetShop, at: [[-312, 299, 1.08, 3], [-263, 300, 1.22, 2],
          [-216, 294, 1.13, 348], [-169, 276, .98, 339], [-135, 238, 1.19, 276]]},
        {label: "菓子屋横丁の小さな店先", parts: stall, at: [[-176, 352, 1.13, 169], [-121, 329, 1.05, 151],
          [-163, 204, 1, 348]]},
        {label: "色ガラスを散りばめた石畳", parts: glassPaving, span: 36, surface: true,
          runs: [[[-97, 220], [-93, 288], [-151, 319], [-241, 337], [-381, 332]]]},
      ],
    });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    fortScale: 1.62,
    props: base.props.map(prop => prop.label === "一番街の蔵造りの商家" ? {
      ...prop,
      at: prop.at.map(point => point[0] === 32 ? [32, -257, ...point.slice(2)] : point),
    } : prop),
  }, 45))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
