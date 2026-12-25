"use strict";

(() => {
  const redRibbons = Array.from({length: 13}, (_, index) => {
      const x = -29 + index * 4.8;
      const lean = index % 3 - 1;
      return [
        `l ${x} 15 34 ${x + lean * 2} 18 22 1.3 red`,
        `l ${x + lean * 2} 18 22 ${x - lean} 19 5 1.4 red`,
        `l ${x + 1.7} 15 34 ${x + lean * 2 + 1.1} 18 22 .9 berry`,
      ];
    }).flat();
    const shore = [[-922, -502], [-431, -502], [-431, -466], [-322, -466], [-322, -438], [-138, -438], [-138, -408], [123, -408], [123, -286], [333, -286], [333, -162], [545, -162], [545, -63], [725, -63], [725, 27], [931, 27]];
    const circlePoint = (radius, fraction) => {
      const angle = fraction * Math.PI * 2;
      return [-417 + radius * Math.cos(angle), 277 + radius * Math.sin(angle)];
    };
    const historyCircle = [
      {shape: "area", points: Array.from({length: 36}, (_, index) => circlePoint(67, index / 36)), material: "brass", level: 35, edge: 1},
      ...Array.from({length: 20}, (_, index) => {
        const from = index / 20, to = (index + .94) / 20;
        return {
          shape: "area", points: [circlePoint(65, from), circlePoint(65, to), circlePoint(55, to), circlePoint(55, from)],
          material: index % 3 ? "copper" : "darkCopper", level: 35, edge: .7,
        };
      }),
      {shape: "area", points: Array.from({length: 36}, (_, index) => circlePoint(53, index / 36)), material: "plazaStone", level: 35, edge: 1},
    ];

    const baseField = ({
      id: 2,
      key: "aomori",
      prefecture: "青森県",
      name: "青森港のねぶた",
      site: "青森市 ねぶたの家 ワ・ラッセと青森港",
      landmark: "ねぶたの家 ワ・ラッセ",
      description: "ワ・ラッセの西の広場から、駅前公園と商店街へ石畳が続く。港では人形ねぶたが灯り、埠頭のそばに黄色い八甲田丸が浮かぶ。",
      sources: [
        ["青森市 青森市文化観光交流施設（ねぶたの家ワ・ラッセ）", "https://www.city.aomori.aomori.jp/shisetsu/1005725/1005730.html"],
        ["菊川工業 Nebuta Museum Wa Rasse", "https://www.kikukawa.com/en/product/nebuta-museum-wa-rasse/"],
        ["青森県 青森のねぶた", "https://www.pref.aomori.lg.jp/soshiki/kyoiku/e-bunka/minzoku_mukei_02.html"],
        ["青森市 青函連絡船メモリアルシップ 八甲田丸", "https://www.city.aomori.aomori.jp/shisetsu/1005725/1005731.html"],
        ["青森県 青森港", "https://www.pref.aomori.lg.jp/soshiki/kendo/kowan/kowan_aomorikou.html"],
        ["青森県 青森港概要図", "https://www.pref.aomori.lg.jp/soshiki/kendo/ao-kendo/files/aomorikougaiyouzu.pdf"],
        ["青森市 青森駅を中心としたまちづくりの考え方", "https://www.city.aomori.aomori.jp/_res/projects/default_project/_page_/001/005/855/06_dai1kai_sankoushiryou.pdf#page=27"],
        ["青森県観光情報サイト 青森駅前＆ベイエリアを散策", "https://aomori-tourism.com/feature/detail_230.html"],
        ["青森市 ワ・ラッセ西の広場のヒストリーサークル", "https://www.city.aomori.aomori.jp/bunka_sports_kankou/kankou/1005230/1005231/1005235.html"],
        ["青森市 青森駅周辺地区のウォーカブルな取組", "https://www.city.aomori.aomori.jp/shisei/machizukuri/1005842/1005844/1005845/1010170.html"],
        ["パークメンテ青い森グループ 駅前公園", "https://park-mente.jp/park/ekimae/"],
        ["国土交通省 みなとオアシスあおもり 施設案内図", "https://www.pa.thr.mlit.go.jp/minato-oasis/020/010/01_aomori.pdf#page=2"],
      ],
      terrain: {
        type: "coast",
        base: "land",
        colors: {
          ground: "#9c9baa", water: "#335d78", rock: "#647584", plant: "#788e85", path: "#c0b6b4", sky: "#9dacc2",
          harbor: "#477891", wharf: "#a7a8ae", seawall: "#bbc0bb", asphalt: "#838e9e", apron: "#a9a9b4",
          westPaving: "#adaeaf", dockPaving: "#c7bdaf", marketPaving: "#a4aeb5", plazaStone: "#b1b8bb",
          stationLawn: "#7b8f72", gardenGrass: "#97a180", brass: "#d4b17d", copper: "#a77562", darkCopper: "#80655e",
        },
        forms: [],
        features: [
          {shape: "area", points: [[-922, -869], [931, -869], ...[...shore].reverse()], material: "water", level: 2, edge: 4},
          {shape: "area", points: [[-123, -497], [330, -497], [441, -451], [493, -352], [397, -289], [153, -290], [122, -409], [-127, -410]], material: "harbor", level: 3, edge: 14},
          {shape: "line", points: shore, width: 12, material: "rock", level: 26, edge: 4},
          {shape: "line", points: shore.map(([side, depth]) => [side - 9, depth + 10]), width: 6, material: "seawall", level: 34, edge: 2},
          // 船溜まりを挟む岸壁のうち、連絡船桟橋は細く、新中央埠頭は幅を取る。
          {shape: "area", points: [[-224, -426], [-162, -426], [-162, -525], [-229, -522]], material: "seawall", level: 35, edge: 3},
          {shape: "area", points: [[-215, -424], [-172, -424], [-172, -514], [-218, -512]], material: "wharf", level: 36, edge: 3},
          {shape: "area", points: [[226, -244], [425, -244], [425, -445], [378, -474], [231, -474]], material: "seawall", level: 35, edge: 4},
          {shape: "area", points: [[239, -243], [411, -243], [411, -436], [370, -461], [242, -461]], material: "wharf", level: 36, edge: 4},
          {shape: "area", points: [[266, -273], [386, -273], [386, -389], [266, -389]], material: "asphalt", level: 36, edge: 4},
          {shape: "line", points: [[290, -284], [290, -368], [363, -368]], width: 3, material: "seawall", level: 36, edge: 1},
          {shape: "area", points: [[492, -117], [672, -117], [672, -286], [614, -328], [492, -328]], material: "seawall", level: 35, edge: 4},
          {shape: "area", points: [[507, -118], [657, -118], [657, -277], [607, -313], [508, -313]], material: "wharf", level: 36, edge: 4},
          {shape: "line", points: [[393, -537], [529, -549], [649, -507], [840, -523]], width: 13, material: "rock", level: 18, edge: 4},
          {shape: "line", points: [[401, -538], [529, -550], [649, -508], [836, -523]], width: 5, material: "seawall", level: 20, edge: 2},
          {shape: "area", points: [[-119, -413], [113, -413], [111, -354], [88, -320], [58, -301], [5, -304], [-55, -328], [-89, -364]], material: "harbor", level: 5, edge: 5},
          {shape: "area", points: [[-73, -353], [-32, -325], [7, -311], [52, -308], [89, -325], [105, -349], [110, -305], [66, -280], [4, -277], [-59, -307]], material: "sand", level: 24, edge: 7},
          // 西の広場、駅へ続く歩道、公園と新町通りの店先。
          {shape: "area", points: [[-732, 174], [-527, 88], [-405, 138], [-309, 203], [-221, 306], [-243, 404], [-408, 441], [-586, 403], [-725, 327]], material: "westPaving", level: 35, edge: 7},
          {shape: "area", points: [[-514, 220], [-448, 179], [-343, 204], [-295, 272], [-337, 348], [-451, 375], [-527, 319]], material: "plazaStone", level: 35, edge: 6},
          {shape: "area", points: [[-733, 367], [-605, 339], [-516, 366], [-447, 406], [-412, 483], [-467, 567], [-623, 629], [-743, 584]], material: "stationLawn", level: 35, edge: 7},
          {shape: "area", points: [[-668, 405], [-606, 386], [-537, 400], [-512, 441], [-551, 470], [-628, 474], [-665, 451]], material: "gardenGrass", level: 35, edge: 5},
          {shape: "area", points: [[-651, 516], [-585, 497], [-528, 515], [-517, 553], [-591, 588], [-653, 577]], material: "gardenGrass", level: 35, edge: 6},
          {shape: "area", points: [[-439, 488], [-416, 446], [-262, 412], [-158, 403], [-61, 462], [-92, 538], [-276, 587], [-421, 597]], material: "marketPaving", level: 35, edge: 7},
          {shape: "area", points: [[-473, 43], [-299, 44], [-123, 130], [30, 226], [188, 356], [75, 454], [-257, 395], [-493, 218]], material: "apron", level: 35, edge: 9},
          {shape: "line", points: [[-469, 115], [-285, 191], [-134, 291], [44, 423], [167, 476]], width: 17, material: "path", level: 35, edge: 4},
          {shape: "line", points: [[-531, -350], [-328, -265], [-102, -147], [92, -15], [309, 149], [648, 383]], width: 26, material: "asphalt", level: 35, edge: 6},
          {shape: "area", points: [[426, 154], [605, 90], [800, 145], [880, 372], [684, 390], [510, 306]], material: "plant", level: 36, edge: 10},
          {shape: "line", points: [[-325, -236], [-408, -117], [-496, -9], [-499, 139], [-474, 231], [-468, 323], [-403, 389], [-304, 396], [-162, 398], [21, 419]], width: 17, material: "dockPaving", level: 35, edge: 4},
          {shape: "line", points: [[-710, 546], [-618, 523], [-563, 487], [-505, 433], [-468, 373], [-468, 323]], width: 15, material: "dockPaving", level: 35, edge: 4},
          {shape: "line", points: [[-786, 594], [-669, 565], [-504, 557], [-385, 550], [-271, 525], [-151, 499], [-61, 471], [21, 419]], width: 20, material: "dockPaving", level: 35, edge: 5},
          {shape: "line", points: [[136, -239], [196, -200], [317, -177], [423, -139], [488, -96], [538, -35], [592, 112]], width: 13, material: "dockPaving", level: 35, edge: 4},
          ...historyCircle,
        ],
      },
      fort: [
        "b 0 0 2 33 23 2 1 slate",
        "b 0 -3 18 28 15 14 1 deep",
        "b 0 12 19 28 1 13 .4 ink",
        "b 0 13 17 27 .9 10 .3 sky",
        "b 0 14 9 20 .8 4 .2 gold",
        "b 0 13 27 26 .7 4 .3 steel",
        ...[-25, -19, -13, -7, 0, 7, 13, 19, 25].map(x => `l ${x} 14 6 ${x} 14 31 .7 deep`),
        "b 0 -3 34 30 18 1 .4 berry",
        "b 0 -5 36 29 16 1 .7 deep",
        "b 0 -7 38 28 14 1 .6 slate",
        ...redRibbons,
        ...[-13, -7, -1, 5, 11].flatMap(y => [
          `a 29 ${y} 33 30 ${y + 2} 21 1.3 red`,
          `a 30 ${y + 2} 21 30 ${y} 4 1.2 berry`,
        ]),
        "b 0 22 2 13 8 1.8 .7 ash",
        "b 0 25 5 9 5 1 .5 steel",
        "b 0 21 13 8 1 7 .6 deep",
        "b 0 22 13 6 1 6 0 gold",
        "b 0 23 13 .9 .8 6 0 deep",
        "b 0 21 22 10 4 1.2 .6 berry",
      ],
      fortScale: 1.97,
      props: [
        {
          label: "人形ねぶた",
          parts: [
            "k 12 5 3 4.5 3 3 ink", "k 12 -5 3 4.5 3 3 ink",
            "b 0 0 7 21 10 4 1 ink", "b 0 0 11 20 10 1.2 .5 red",
            "l -19 10 9 19 10 9 1.2 gold", "e 0 0 15 18 10 5 sun",
            "e 0 0 22 12 7 10 red", "e -11 2 23 8 7 5 sea",
            "l -11 2 22 -18 8 29 4 sea", "e -19 8 30 4 4 4 apr",
            "l 9 1 22 18 5 27 4 gold", "e 18 6 28 4 3 3 iv",
            "v 14 4 33 3 2 9 gold", "l 13 4 31 18 9 28 1.1 deep",
            "e 0 1 31 8.5 7 8.6 ink", "e 0 5 30 7.4 5.7 7.6 iv",
            "e 0 1 37 7 6 3.3 berry", "l -7 3 36 7 3 36 1.8 red",
            "k 3.4 10 30 1.8 1.2 1.1 deep", "a 1.4 9 31 6 8 33 1.05 ink",
            "v 0 10 28.6 2.1 2 2.5 apr", "l -3 10 27 3 10 27 .85 berry",
            "a 4 9.5 28 6 8.8 27 .9 red", "a 7 1 34 11 0 37 1.8 gold",
            "k 13 4 15 5 5 3 foam", "a 7 8 19 16 9 17 1.3 sun",
          ],
          at: [[-295, 174, 1.36, 24], [-135, 289, 1.23, 32]],
        },
        {
          label: "祭りの太鼓",
          parts: [
            "b 0 0 3 13 7 2 .7 wood", "a 9 -3 4 11 -4 12 1.3 wood",
            "a 9 3 4 11 4 12 1.3 wood", "e 0 0 17 10 6 10 red",
            "e 0 5 17 8.8 2 8.8 iv", "r 0 5.5 17 9 1.15 y tea",
            "a 5.5 6.5 10 6 6.7 10.8 .75 ink", "a 5.5 6.5 24 6 6.7 23.2 .75 ink",
            "a 8.5 6 15 8.5 6 19 .7 ink",
          ],
          at: [[-247, 211, 1.1, 24], [-82, 328, .99, 32]],
        },
        {
          label: "青函連絡船 八甲田丸",
          parts: [
            "e 0 0 4 27 8 4 deep", "b -3 0 8 19 7 4 .7 sun", "e 16 0 8 11 7 4 sun",
            "b -4 0 12 19 6.5 2 .7 gold", "b -4 0 15 17 5.8 2 .7 iv",
            "b 6 0 19 10 5.5 2 .7 foam", "b 12 0 22 5 5 2 .8 iv",
            "l -16 6 15 16 6 15 .9 steel", "l 8 5 22 16 5 22 1 sky",
            ...[-16, -10, -4, 2, 8, 14].map(x => `b ${x} 6 15 1.2 .9 1.1 .2 deep`),
            "b -8 0 22 4 3 5 .7 sun", "b -8 0 27 4 3 1.3 .7 deep",
            "l 13 0 24 13 0 37 .9 steel", "l 9 0 32 17 0 32 .7 steel",
            "l 4 0 27 13 0 36 .55 ash",
          ],
          at: [[190, -418, 1.48, -67]],
        },
        {
          label: "A-FACTORY",
          parts: [
            "b 0 0 1.5 32 15 1.5 .7 steel", "b 0 0 7.5 30 13 6 .5 iv",
            ...[-25, -15, -5, 5, 15, 25].flatMap(x => [
              `b ${x} 13 7 3.8 .8 5 .2 sky`, `b ${x} 14 7 .65 .55 5 0 deep`,
              ...[0, 1, 2, 3, 4, 5, 6].map(row =>
                `b ${x} 0 ${14 + row * 1.35} ${5.3 - row * .7} 14 1 .3 ${row < 2 ? "steel" : "foam"}`),
              `l ${x - 4} 14 14 ${x} 14 22 .65 iv`, `l ${x + 4} 14 14 ${x} 14 22 .65 iv`,
            ]),
            "b 0 14 2 30 1 1.3 .3 ash", "b -18 15 6 3.4 1.6 3.7 .4 gold",
            "b -18 16 6 .85 .7 3.4 0 steel",
          ],
          at: [[181, -226, 1.3, 0]],
        },
        {
          label: "埠頭の係船柱",
          parts: [
            "b 0 0 1 11 4 1 .5 steel", "a 8 0 1 8 0 6 1.7 ink",
            "k 8 0 7 3.2 2.6 1.3 deep", "l -4 0 2 4 0 2 1.1 sun",
            "a 10 0 2 10 0 4 .7 gold",
          ],
          at: [
            [237, -440, .81, 90], [235, -402, .71, 90], [235, -364, .78, 90], [235, -327, .76, 90],
            [241, -286, .79, 90], [409, -414, .78, 90], [411, -370, .75, 90], [415, -330, .8, 90],
            [416, -290, .76, 90], [502, -302, .73, 90], [500, -263, .77, 90], [499, -226, .83, 90],
            [635, -292, .77, 30], [662, -266, .75, 90], [663, -220, .82, 90],
          ],
        },
        {
          label: "親水デッキの手すり",
          parts: [
            "b 0 0 1 19 4 1 .5 tea", "l -19 0 9 19 0 9 .8 steel", "l -19 0 5 19 0 5 .65 steel",
            ...[-18, -9, 0, 9, 18].map(x => `l ${x} 0 1 ${x} 0 10 .65 deep`),
          ],
          at: [],
          span: 38,
          runs: [
            [[128, -271], [178, -271], [221, -271]],
            [[432, -151], [488, -151], [515, -122]],
          ],
        },
        {
          label: "広場の街灯",
          parts: [
            "b 0 0 1 3 3 1 .45 steel", "l 0 0 0 0 0 19 .9 deep",
            "a 0 0 18 4 .4 21 .75 steel", "k 5 0 21 2.3 1.5 1.1 gold",
            "a 0 0 21 6 0 22 .55 deep",
          ],
          at: [
            [-415, 105, .98, 23], [-359, 132, 1.04, 23], [-268, 201, 1.03, 28],
            [-198, 244, 1.1, 32], [-106, 308, .92, 30], [-20, 370, 1.08, 32], [60, 421, 1.03, 28],
            [145, -254, .83, 0], [220, -251, .92, 0], [453, -140, .95, 8], [534, -99, .9, 16],
          ],
        },
        {
          label: "港と駅前の植栽",
          parts: [
            "l 0 0 0 -.5 0 18 2 wood", "l -.5 0 9 8 3 17 1.15 wood",
            "e -4 -2 18 10 8 5 moss", "e 6 -1 19 8 7 5 moss", "e 2 1 22 7 6 4 lime",
            "e -9 3 15 6 5 4 moss", "e 10 3 17 5 5 3 moss",
          ],
          at: [
            [481, 138, .91, 23], [514, 123, 1.12, 215], [550, 110, .93, 12], [595, 103, 1.18, 163],
            [611, 153, .82, 87], [561, 243, 1.09, 42], [593, 274, .93, 68], [635, 304, 1.22, 145],
            [-652, 412, 1.28, 39], [-618, 433, 1.08, 122], [-627, 466, 1.25, 226],
            [-578, 393, 1.27, 18], [-544, 414, 1.1, 104], [-499, 382, 1.22, 253],
            [-629, 565, 1.15, 96], [-599, 589, 1.24, 219], [-549, 568, 1.19, 306], [-506, 559, 1.03, 160],
            [-608, 172, 1.02, 49], [-579, 198, 1.14, 177], [-552, 219, .88, 226],
          ],
        },
        {
          label: "西の広場の案内板とベンチ",
          parts: [
            "a 7 0 0 7 0 4 1 steel", "b 0 0 4 9 2.6 .7 .3 tea", "b 0 -2 7 9 .7 1.2 .3 tea",
            "l 13 -.6 0 13 -.6 10 .85 deep", "b 13 -.6 11 3 .6 3.1 .45 steel",
            "b 13 .1 11 2.2 .35 2.45 .25 iv",
          ],
          at: [[-516, 245, 1.05, 85], [-349, 327, 1.03, 3], [-617, 506, 1.08, -29], [-529, 462, 1.1, -28], [572, 141, .97, 10]],
        },
        {
          label: "駅前公園のパーゴラ",
          parts: [
            "b 0 0 1 24 11 1 .65 ash", "a 20 -8 1 20 -8 19 1.25 wood", "a 20 7 1 20 7 19 1.25 wood",
            "l -22 -8 18 22 -8 18 1.1 tea", "l -22 7 18 22 7 18 1.1 tea",
            ...[-22, -16, -10, -4, 2, 8, 14, 20].map(x => `b ${x} 0 20 1.05 10.4 1 .3 tan`),
            "b 0 -7 4 18 2 1 .45 tea", "a 15 -7 0 15 -7 4 .8 deep",
            "l -21 7 7 -18 8 19 1.4 moss", "e -13 4 19 7 5 3 moss", "e -5 -3 20 6 5 3 moss",
          ],
          at: [[-554, 452, 1.28, 15]],
        },
        {
          label: "駅前公園の壁泉",
          parts: [
            "b 0 0 2 24 11 2 1.6 ash", "b 0 1 4 22 9 1 .55 steel",
            "b 0 1 5 20 7 1.2 .65 sky", "b 0 0 6 14 5 .75 .55 ice",
            "b 0 -5 11 21 2.4 6 .7 slate", "b 0 -5 17 22 3 1 .7 ash",
            ...[-15, -9, -3, 3, 9, 15].map(x => `l ${x} -2.5 14 ${x} .8 5 .7 ice`),
            "a 21 -4 3 21 6 3 1.4 ash", "b 0 8 5 19 1 1 .5 foam",
          ],
          at: [[-604, 537, 1.24, -10]],
        },
        {
          label: "新町通りのアーケード店舗",
          parts: [
            "b 0 0 1.5 25 15 1.5 .65 steel", "b 0 -1 15 22 12.5 13 .8 tea",
            "b 0 11 15 21 .8 12 .6 tan", "b 0 -1 29 24 14 1 .6 slate",
            "b 0 11 31 24 1 2 .65 deep", "b 0 11 22 20 1.2 2.4 .5 iv",
            ...[-16, -8, 0, 8, 16].flatMap(x => [
              `b ${x} 12 9 2.9 1 5.8 .3 gold`, `b ${x} 13 10 .53 .65 4.6 .1 ink`,
              `b ${x} 12 22 2.6 1 2.8 .35 sky`,
            ]),
            "b 0 15 16 24 7.4 1.1 .4 red", "l -24 22 15 24 22 15 .7 berry",
            "a 21 21 0 21 21 15 1.15 steel", "b 0 13 2 20 4 1 .6 ash",
          ],
          at: [[-385, 468, 1.3, -12], [-216, 431, 1.1, -12]],
        },
        {
          label: "新町通りの角店",
          parts: [
            "b 0 0 2 20 15 2 .6 slate", "b 0 0 14 19 13 12 .6 steel",
            "b 0 0 27 21 15 1.3 .5 iv", "b -5 1 29 13 11 1.3 .6 deep",
            "b 0 13 8 17 1.4 5 .5 gold", "b 0 13 21 17 1.2 3.6 .3 sky",
            "b 18 0 11 .8 11 5.5 .3 ice", "b 0 14 15 19 1 1.1 .35 ink",
            ...[-14, -7, 0, 7, 14].map(x => `b ${x} 15 9 .7 .75 6 0 steel`),
            "b 0 17 15 20 5 1 .6 deep", "l -18 21 14 18 21 14 .8 foam",
            "a 17 21 1 17 21 15 .85 steel", "b 0 17 2 16 3 1 .5 ash",
          ],
          at: [[-298, 450, 1.27, -12]],
        },
        {
          label: "店先のテラス席",
          parts: [
            "l 0 0 0 0 0 13 .75 wood", "t 0 0 12 2 6.5 3.8 .92 iv", "t 0 0 13 2 5.2 .8 .93 berry",
            "t 0 0 5 1.5 3.5 3.5 1 tea", "a 5 2 1 5 2 4 .9 wood", "k 5 2 4 1.6 1.6 .75 tan",
            "b -10 -2 2 3.8 3 2 .5 tea", "b -10 -2 4.5 3 2.5 .7 .4 moss", "k 9 -2 5 1.1 1.1 .9 red",
          ],
          at: [[-359, 509, 1.16, -12], [-331, 501, 1.06, -12], [-266, 487, 1.13, -12], [-238, 482, 1.03, -12], [-174, 467, 1.13, -12]],
        },
        {
          label: "遊歩道の花壇",
          parts: [
            "b 0 0 3 11 3.7 3 .7 slate", "b 0 0 6 10.5 3.3 1 .6 tea",
            "k 7 0 6.5 3.2 3.3 2.4 moss", "e 0 .8 8 4.4 3.8 2.1 moss",
            "k 5 .5 9 1.4 1.25 1.2 apr", "e -1 1 10 1.4 1.3 1.4 gold",
            "k 8 -1.4 8 1.2 1 1.3 pink",
          ],
          at: [
            [-522, 282, 1.12, 92], [-516, 319, 1.14, 80], [-492, 350, 1.05, 54],
            [-451, 391, 1.1, 20], [-411, 412, 1.13, 10], [-355, 413, 1.01, 0],
            [-299, 416, 1.13, 0], [-239, 428, 1.15, 12], [-156, 434, 1.08, 17],
            [-472, 532, 1.05, -8], [-428, 536, 1.14, -6], [561, 62, 1.02, 70], [575, 89, 1.06, 65],
          ],
        },
      ],
    });

  const finalField = (base => {
    const quayEdge = [[-930, 428], [-610, 428], [-610, 555], [-465, 555], [-416, 605], [-416, 830]];
    const cargoWater = [[-1010, -524], [-766, -524], [-766, 428], ...quayEdge.slice(1), [-1010, 830]];
    const walk = [[-488, 231], [-493, 331], [-455, 392], [-364, 416], [-236, 408], [-155, 372], [-63, 333]];
    const bollards = base.props.find(prop => prop.label === "埠頭の係船柱");

    return withJapanFortEntrance({
      ...base,
      site: "青森市 ねぶたの家 ワ・ラッセ西の広場と青森港（浜町埠頭の荷役岸壁を手前に配置）",
      description: "ワ・ラッセ前の西の広場には人形ねぶたと太鼓が並ぶ。岸沿いには青い屋根の上屋と荷役場があり、遊歩道の先には黄色い八甲田丸が浮かぶ。",
      sources: [...base.sources,
        ["国土交通省 青森港湾事務所 浜町埠頭の施設配置と荷役風景", "https://www.pa.thr.mlit.go.jp/aomori/090/030/020/20200101033000.html"],
      ],
      terrain: {
        ...base.terrain,
        colors: {...base.terrain.colors, cargoPaving: "#96999d", loadingPaving: "#777e86", trafficPaint: "#d7be83"},
        features: [
          ...base.terrain.features.filter(feature => !["stationLawn", "gardenGrass"].includes(feature.material)),
          {shape: "area", points: [[-754, 381], [-617, 347], [-510, 342], [-466, 382], [-465, 487], [-400, 564], [-374, 625], [-382, 788], [-776, 808]], material: "cargoPaving", level: 35, edge: 8},
          {shape: "area", points: [[-611, 377], [-522, 372], [-477, 406], [-477, 541], [-611, 541]], material: "loadingPaving", level: 35, edge: 5},
          {shape: "area", points: cargoWater, material: "water", level: 6, edge: 4},
          {shape: "line", points: quayEdge, width: 12, material: "rock", level: 19, edge: 4},
          {shape: "line", points: [[-905, 420], [-602, 420], [-602, 547], [-462, 547], [-408, 601], [-408, 830]], width: 7, material: "seawall", level: 35, edge: 2},
          {shape: "line", points: [[-606, 390], [-534, 384], [-486, 420], [-486, 532], [-594, 532]], width: 3, material: "trafficPaint", level: 35, edge: 1},
          ...[-585, -563, -541, -519].map(side => ({shape: "line", points: [[side, 499], [side, 531]], width: 2, material: "trafficPaint", level: 35, edge: 1})),
          {shape: "line", points: [[-623, 376], [-562, 365], [-485, 363], [-455, 392]], width: 13, material: "westPaving", level: 35, edge: 3},
          {shape: "line", points: walk, width: 13, material: "dockPaving", level: 35, edge: 4},
          {shape: "line", points: [[-474, 344], [-436, 365], [-372, 366], [-296, 344], [-222, 309], [-155, 264]], width: 6, material: "plazaStone", level: 35, edge: 3},
          {shape: "line", points: [[-374, 526], [-402, 489], [-455, 392]], width: 11, material: "dockPaving", level: 35, edge: 3},
        ],
      },
      props: [
        ...base.props.filter(prop => !["埠頭の係船柱", "駅前公園のパーゴラ", "駅前公園の壁泉"].includes(prop.label)).map(prop => {
          if (prop.label === "港と駅前の植栽") return {...prop, at: prop.at.filter(([side, depth]) => side > 0 || depth < 250)};
          if (prop.label === "西の広場の案内板とベンチ") return {...prop, at: [[-506, 253, 1.05, 85], [-349, 327, 1.03, 3], [-443, 343, 1.08, 22], [572, 141, .97, 10]]};
          return prop;
        }),
        {...bollards, at: [...bollards.at, [-590, 541, 1.15, 0], [-551, 541, 1.08, 0], [-506, 541, 1.09, 0], [-456, 553, 1.05, 42], [-420, 592, 1, 62], [-401, 630, 1.06, 90]]},
        {
          label: "浜町埠頭の青い上屋",
          parts: [
            "b 0 0 1 36 15 1 .6 slate", "b 0 0 12 35 14 10 .8 ash",
            "l -34 14 19 34 14 19 1 steel", "l -34 14 4 34 14 4 .9 slate",
            ...[-23, 0, 23].flatMap(x => [
              `b ${x} 14 11 8 1 7 .5 deep`, `b ${x} 15 12 6.8 .7 6.3 .4 steel`,
              `l ${x-6} 16 13 ${x+6} 16 13 .6 ash`, `l ${x-6} 16 9 ${x+6} 16 9 .6 ash`,
            ]),
            ...Array.from({length: 8}, (_, row) => `b 0 0 ${22+row} 37 ${16-row*1.9} .74 .3 sky`),
            "l -35 0 30 35 0 30 1.1 ice", "l -35 16 22 35 16 22 1.05 sky",
            "b 0 15 21 32 4 1.2 .5 steel", "l -34 18 20 34 18 20 .95 sky",
          ],
          at: [[-544, 408, 1.65, 0]],
        },
        {
          label: "荷役岸壁のパレットと袋荷",
          parts: [
            "b 0 0 1 9 7 .85 .4 wood", "l -8 6 1 8 6 1 1 tea",
            "b 0 0 3 8 6 1.3 .8 tan", "b -.8 1 6 7.4 5 1.85 1.25 iv",
            "b .2 .2 9 6.7 4.6 1.35 .8 ash", "l -3 5 2 -3 5 9 .65 tea", "l 3 5 2 3 5 9 .62 tea",
          ],
          at: [[-585, 476, 1.3, 0], [-567, 476, 1.2, 0], [-549, 476, 1.2, 0], [-525, 506, 1.25, 0], [-506, 506, 1.18, 2]],
        },
        {
          label: "荷置き場のフォークリフト",
          parts: [
            "b 0 0 3 7 4 2 .7 sun", "b 3 0 7 3.6 4 2.4 .6 gold", "b 0 0 6 2.2 2 2 .6 deep",
            ...[-5, 4].flatMap(x => [-3.8, 3.8].map(y => `e ${x} ${y} 2 2.2 1.5 2.1 ink`)),
            "a -6 -2 3 -6 -2 12 1 deep", "a -6 2 3 -6 2 12 1 deep", "l -6 -2 11 -6 2 11 .75 steel",
            "l -12 -2 2 -6 -2 3 .7 slate", "l -12 2 2 -6 2 3 .7 slate", "b .5 0 11 4 3 .6 .4 gold",
            "a 3 3 8 3 3 11 .65 deep", "a 3 -3 8 3 -3 11 .65 deep",
          ],
          at: [[-520, 471, 1.55, 12]],
        },
        {
          label: "浜町岸壁の小型貨物船",
          parts: [
            "e 0 0 4 35 9 3.9 ink", "e 0 0 8 33 8 2.9 red", "b -2 0 10 25 6.5 .95 .7 steel",
            "b -2 0 12 17 5.8 2.1 .45 deep", "b -2 0 13 16 5 .9 .4 slate", "l -17 0 14 13 0 14 .65 steel",
            "b -24 0 15 5 5.6 5 .5 iv", "b -24 0 21 5.8 6.3 1.2 .55 ice",
            "b -20 0 18 1.3 4.4 1.4 .25 sky", "b -24 6 18 3.4 1 1.3 .25 sky",
            "l -26 0 20 -26 0 34 1.05 steel", "l -30 0 29 -22 0 29 .75 steel",
            "a 24 0 11 24 0 23 .8 deep", "l 16 0 20 28 0 23 .88 steel",
            "l 13 7 11 30 4 11 .85 steel", "l -30 4 11 -17 8 11 .85 steel",
          ],
          at: [[-545, 573, 1.3, 180]],
        },
      ],
    }, 60);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
