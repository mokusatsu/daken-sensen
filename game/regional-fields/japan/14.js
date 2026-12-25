"use strict";

(() => {
  const fort = [
      "b 0 -3 2 33 18 2 1 slate", "b 0 -3 16 32 15 13 0 clay",
      "b 0 -3 6 32 15.5 1.1 0 tea", "b 0 -3 28.5 33 16 1 0 tea",
      "b 0 23 1 8 7 1 0 slate", "b 0 20 3 8 6 1 0 steel",
      "b 0 17 9 5 2 6 1 red", "b 0 19 8 3.8 1 4.8 0 deep", "e 0 19 12 3.8 1.5 2.9 deep",
    ];
    // 長い寄棟屋根を煉瓦の仕切りで区切り、海側には荷役用の庇と塔屋を置く。
    for (let layer = 0; layer <= 13; layer++) {
      fort.push(`b 0 -3 ${29 + layer} ${33 - layer * .8} ${16.5 - layer * 1.16} .75 0 slate`);
    }
    fort.push("b 0 -3 43 22 1 1 0 deep");
    for (const x of [-22, -11, 0, 11, 22]) {
      fort.push(`l ${x} -20 30 ${x} -3 44 1 clay`, `l ${x} -3 44 ${x} 14 30 1 clay`);
    }
    for (const z of [10, 18, 25]) {
      for (const x of [-29, -18, -11, -6, 6, 11, 18, 29]) {
        fort.push(`b ${x} 12.4 ${z} 1.4 .7 1.9 0 deep`, `e ${x} 12.5 ${z + 1.6} 1.4 .8 1.6 ink`,
          `b ${x} 13 ${z - 2} 2 .8 .5 0 tea`);
      }
      for (const y of [-14, -7, 0, 7]) {
        fort.push(`a 32 ${y} ${z - 2} 32 ${y} ${z + 2} 1.15 deep`);
      }
    }
    for (const x of [-24, 24]) {
      fort.push(`b ${x} 13 19 4 5 16 0 red`, `b ${x} 13 35 5 6 .9 0 tea`,
        `b ${x} 13 37 4 5 1.2 0 deep`, `b ${x} 13 39 2.8 3 .9 0 slate`,
        `b ${x} 18 30 1.9 1.15 2.3 0 deep`, `b ${x} 18 21 1.7 1.15 2.3 0 deep`,
        `b ${x} 18 12 1.7 1.15 2.3 0 deep`);
    }
    for (const z of [11, 20]) {
      fort.push(`b 0 17 ${z} 23 4 .75 0 wood`, `b 0 21 ${z + 2.6} 23 .85 .65 0 tea`);
      for (const x of [-20, -15, -10, -5, 5, 10, 15, 20]) {
        fort.push(`b ${x} 21 ${z + 1.15} .7 .7 1.5 0 red`);
      }
    }
    fort.push("b 0 23 15 7 5 1 0 deep", "a 6 26 4 6 26 14 1.2 tea", "b 0 29 15 7 1 1 0 steel");

    const crane = [
      "b 0 0 2 12 10 2 1 steel", "b 0 0 5 9 8 1 0 slate", "b 0 0 26 7 6 1.2 0 deep",
      "b -3 0 32 16 3 1.2 0 slate", "b -3 0 38 16 3 1.3 0 deep",
      "b -14 0 35 5 4 3 0 steel", "b 3 4 31 3 3 2.6 0 slate",
      "l 12 1 32 12 1 18 .8 ink", "l 12 1 18 14 1 16 .8 ink", "l 14 1 16 15 1 18 .8 ink",
    ];
    for (const side of [-1, 1]) {
      const y = side * 4;
      crane.push(`a 8 ${y} 5 4 ${y} 31 1.15 deep`, `a 8 ${y} 5 -5 ${y} 27 .85 slate`,
        `a 7 ${y} 17 6 ${y} 17 1.4 steel`, `l -13 ${side * 2} 32 -5 ${side * 2} 38 1 slate`,
        `l -5 ${side * 2} 38 3 ${side * 2} 32 1 slate`, `l 3 ${side * 2} 32 12 ${side * 2} 38 1 slate`);
    }

    const platform = ["b 0 0 2 23 9 2 1 slate", "b 0 0 5 23 9 1 0 ash", "b 0 0 17 23 1 1 0 deep"];
    for (const x of [-21, -10, 1, 12, 21]) {
      platform.push(`b ${x} 0 10 1 1 5 0 deep`, `l ${x} 0 13 ${x} -8 20 .85 slate`, `l ${x} 0 13 ${x} 8 20 .85 slate`);
    }
    for (let rise = 0; rise < 4; rise++) {
      const y = 2 + rise * 2;
      platform.push(`b 0 ${y} ${17 + rise} 23 1.25 .8 0 steel`, `b 0 ${-y} ${17 + rise} 23 1.25 .8 0 steel`);
    }
    platform.push("b -8 4 7 7 2 1 .5 tea", "b -8 6 8 7 1 2 .5 wood", "b 15 -5 7 5 2 1 .5 tea");

    const wheel = ["r 0 0 24 17 1.05 y ash", "r 0 0 24 15.5 .8 y steel", "e 0 0 24 3.5 2.5 3.5 sky",
      "a 13 -3 0 0 0 24 1.2 steel", "a 13 3 0 0 0 24 1.2 steel"];
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      const x = Math.cos(angle) * 17, z = 24 + Math.sin(angle) * 17;
      wheel.push(`l 0 0 24 ${x} 0 ${z} .6 steel`, `b ${x} 0 ${z - 1} 1.9 1.7 1.4 .7 ${i % 2 ? "sky" : "gum"}`);
    }

    const quayEdge = [
      [641, -148], [667, 75], [606, 192], [625, 315], [542, 402], [398, 481], [246, 509],
      [87, 486], [-57, 424], [-148, 369], [-260, 314], [-321, 298], [-314, 224], [-447, 149], [-575, 75],
    ];
    const hammerhead = [[-575, 75], [-469, 110], [-432, 294], [-415, 337], [-559, 373],
      [-617, 342], [-603, 295], [-631, 130], [-689, 123], [-689, 77]];
    const secondPier = [[-449, 114], [-367, 122], [-307, 225], [-242, 403],
      [-261, 448], [-320, 438], [-405, 292], [-438, 198]];

    const warehouse = [
      "b 0 0 1 20 10 1 1 slate", "b 0 0 8 18 9 6 0 ash", "b 0 0 15 20 11 1 0 slate",
      "b 0 0 17 19.5 8 1 0 steel", "b 0 0 19 19 5 1 0 steel", "b 0 0 21 18.5 2 1 0 slate",
      "b 0 9 8 16 1 4 0 deep", "b 0 12 12 19 3.5 1 0 steel", "b 0 14 11 19.5 1.2 .8 0 slate",
    ];
    const tower = [
      "b 0 0 2 12 12 2 1 slate", "b 0 0 23 10 9 19 0 sky", "b 0 0 43 10.7 9.5 2 0 steel",
      "b 0 0 46 7 6 1 0 sky", "b 0 10 6 5.7 1 4.5 0 ink", "a 8 9 4 8 9 40 1.2 steel",
    ];
    for (const x of [-13, -4.5, 4.5, 13]) {
      warehouse.push(`b ${x} 10 7 3.4 1 4 0 slate`, `b ${x} 11 9 3.1 1 1.8 0 deep`);
    }
    for (const z of [10, 16, 22, 28, 34, 40]) {
      tower.push(`b 0 9.7 ${z} 8 .9 .85 0 ice`, `a 10 0 ${z} 10 -8 ${z} .7 steel`);
    }

    const gangway = [
      "b -21 0 34.5 9.5 5.5 1.1 0 steel", "l -29 5 40 -11 5 40 .9 steel", "l -29 -5 40 -11 -5 40 .9 steel",
      "l -11 5 39.5 31 5 12 .85 ash", "l -11 -5 39.5 31 -5 12 .85 ash",
      "b 29 0 6.5 3.8 5.4 .75 .4 ash", "b -28 0 35 2.5 5.5 .85 .5 ash",
      "l -28 5 34.5 -28 5 40 .8 steel", "l -28 -5 34.5 -28 -5 40 .8 steel",
    ];
    for (let x = -10; x <= 30; x += 4) {
      const height = 34.5 - (x + 10) * .7;
      gangway.push(`b ${x} 0 ${height} 2.2 5.5 1.4 0 steel`);
      if ((x + 10) % 8 === 0) {
        gangway.push(`l ${x} 5 ${height} ${x} 5 ${height + 5} .8 steel`, `l ${x} -5 ${height} ${x} -5 ${height + 5} .8 steel`);
      }
    }

    const archShed = [
      "b 0 0 1.5 32 14.5 1.5 1 slate", "b 0 -12 9.6 31 1.25 8 0 steel", "b 0 12 17.9 32 1.7 1.5 0 slate",
      "a 30 0 9.5 30 0 19 1.2 steel", "k 30 0 17.6 1.1 12.3 10.5 ash", "k 31 0 24.6 .65 8 2.4 sky",
      "b 0 16 1.8 32 4.5 1.4 .6 steel", "b 0 19 1.3 32 1.1 1 .4 ash",
      "b 0 13 20 31 1.55 1 0 deep", "b 0 -13 20 31 1.55 1 0 deep",
    ];
    for (let y = -13; y <= 13; y++) {
      const height = 17.5 + 11 * Math.sqrt(1 - (y / 13.7) ** 2);
      archShed.push(`b 0 ${y} ${height} 32 .72 1 0 ${y > 5 ? "steel" : "slate"}`);
    }
    for (const x of [-29, -19, -9, 1, 11, 21, 30]) {
      archShed.push(`b ${x} 12.5 10 1.15 1.35 8.5 0 steel`, `l ${x} 12 15 ${x} 9 21.5 .8 steel`,
        `b ${x} 12.5 2.6 1.8 1.8 1 0 ash`);
    }

    const cargoStacks = ["b 0 0 .9 26 13 .9 1 slate", "b 0 0 2.2 25 12 1 .65 wood"];
    for (const [x,y,width,height,material] of [[-17,-5,7,12,"wood"], [-17,5,7,8,"tan"], [0,-4,7.1,16,"tea"],
      [0,6,7.1,9,"wood"], [16,-4,7.6,10,"clay"], [17,6,6,7,"tea"]]) {
      cargoStacks.push(`b ${x} ${y} ${3 + height / 2} ${width} 4.5 ${height / 2} .5 ${material}`,
        `b ${x} ${y} ${3 + height} ${width + .5} 4.9 .5 0 tan`, `b ${x} ${y + 4.6} ${4 + height / 2} ${width - .7} .5 1.2 0 wood`);
    }

    const passengerHall = [
      "b 0 0 2 33 17 2 1 slate", "b 0 0 4.5 32 16 1.1 .7 ash", "b 0 -2 12.8 29.8 13.8 7.5 0 iv",
      "b 0 12.3 12 29 .85 6.5 0 sky", "b 0 13.4 9.8 25.8 1.2 4.7 0 sky", "b 0 13.9 5.6 27.2 .8 .8 0 ice",
      "b 0 0 21.7 33 15 1.4 0 steel", "b 0 -1 23.9 32 13 1 0 foam", "b 0 -2 25.6 30.5 10.5 1.1 0 ash",
      "b -11 -3 28 16 8.3 1.4 0 slate", "b -11 -3 30.2 14.8 7.6 1.1 0 steel",
      "b 0 18 17.2 34 5.5 .9 0 foam", "b 0 23 16.1 34 1.1 .85 0 steel", "b 0 18 1.6 20 5 1.1 .6 ash",
      "b 0 24 1.1 18 2.5 .9 .5 steel", "b 0 13.2 8.7 4.2 .85 4.6 0 ink", "b 0 16 14.1 5.1 1.4 1.2 0 gold",
    ];
    for (const x of [-29, -21, -12, -5, 5, 12, 21, 29]) {
      passengerHall.push(`l ${x} 14 5 ${x} 14 21.2 .8 foam`, `l ${x} 21 3 ${x} 21 16.7 .85 steel`);
    }

    const baseField = ({
      id: 14, key: "kanagawa", prefecture: "神奈川県", name: "横浜港の赤レンガ",
      site: "横浜市中区・新港ふ頭の赤レンガパーク", landmark: "横浜赤レンガ倉庫2号館",
      description: "新港ふ頭から二つの突堤が横浜港へ伸び、岸壁の内側に荷さばき場と赤レンガパークの緑地が並ぶ。旧横浜港駅のホームには、かつての線路跡が続く。",
      sources: [
        ["横浜市中区 赤レンガ倉庫", "https://www.city.yokohama.lg.jp/naka/kurashi/machizukuri_kankyo/machizukuri/rekiken/n01.html"],
        ["横浜市 赤レンガ倉庫の屋根改修工事", "https://www.city.yokohama.lg.jp/kanko-bunka/minato/taikan/asobu/spot/red-renga/hozon/yanekouji.html"],
        ["横浜赤レンガ倉庫 横浜赤レンガ倉庫とは", "https://www.yokohama-akarenga.jp/about/"],
        ["横浜赤レンガ倉庫 隠れた魅力スポット", "https://www.yokohama-akarenga.jp/about/attraction/"],
        ["横浜市 新港ふ頭", "https://www.city.yokohama.lg.jp/kanko-bunka/minato/yokohamako/gaiyo/sinko.html"],
        ["横浜ハンマーヘッド ヒストリー", "https://www.hammerhead.co.jp/history/"],
        ["みなとみらいエリアマネジメント 赤レンガパーク", "https://ymm21.jp/database/post_53-3/"],
        ["横浜市 新港地区の土地利用計画図", "https://www.city.yokohama.lg.jp/business/bunyabetsu/kowan/keikan/keikan.files/0055_20230111.pdf#page=6"],
        ["横浜市観光情報 シーバスとピア赤レンガ", "https://www.welcome.city.yokohama.jp/ride/ride3.php"],
        ["横浜市 新港ふ頭の上屋と鉄道の整備", "https://www.city.yokohama.lg.jp/kanko-bunka/minato/taikan/asobu/spot/red-renga/gaiyo/planning.html"],
      ],
      terrain: {
        type: "coast", base: "water",
        colors: {
          ground: "#b5aba0", water: "#326e92", rock: "#66717b", plant: "#7f9f74", path: "#d9c4a7", sky: "#bfdded",
          quay: "#bcaf9f", street: "#7e868a", paving: "#c6b6a4", loading: "#a69c91", promenade: "#d9c9ab",
          redPaving: "#be9680", rail: "#7d6a60", trackBed: "#aa9883", shorePark: "#89a879", coping: "#9d9f95",
        },
        features: [
          {shape: "area", points: [[-926, -912], [922, -910], [924, -308], [637, -318], [499, -333], [381, -428], [211, -508], [-103, -563], [-395, -635], [-925, -672]], material: "loading", level: 35, edge: 7},
          {shape: "line", points: [[-927, -679], [-395, -641], [-103, -570], [210, -516], [380, -436], [501, -348], [638, -330], [917, -321]], width: 11, material: "coping", level: 35, edge: 4},
          {shape: "area", points: [[-652, -559], [-372, -544], [-200, -441], [15, -411], [218, -360], [523, -277], ...quayEdge, [-624, -19], [-666, -192]], material: "quay", level: 35, edge: 7},
          {shape: "area", points: hammerhead, material: "paving", level: 35, edge: 6},
          {shape: "area", points: secondPier, material: "loading", level: 35, edge: 6},
          {shape: "line", points: quayEdge.slice(0, 13), width: 11, material: "coping", level: 34, edge: 4},
          {shape: "line", points: [[-614, 337], [-556, 364], [-425, 331], [-443, 300], [-479, 141]], width: 9, material: "coping", level: 35, edge: 4},
          {shape: "line", points: [[-400, 293], [-315, 431], [-266, 440], [-249, 402]], width: 8, material: "coping", level: 35, edge: 4},
          {shape: "area", points: [[-503, -360], [-359, -380], [-173, -264], [-114, -101], [-259, -5], [-400, -115]], material: "redPaving", level: 35, edge: 9},
          {shape: "area", points: [[-431, -277], [-318, -317], [-194, -236], [-167, -171], [-254, -83], [-369, -163]], material: "paving", level: 35, edge: 5},
          {shape: "area", points: [[-114, 86], [64, 168], [211, 272], [224, 399], [142, 439], [-14, 386], [-106, 308], [-160, 204]], material: "shorePark", level: 35, edge: 9},
          {shape: "area", points: [[327, -198], [517, -161], [604, -74], [584, 48], [449, 15], [344, -55]], material: "shorePark", level: 35, edge: 8},
          {shape: "area", points: [[-406, 45], [-314, 67], [-241, 115], [-225, 196], [-310, 187], [-369, 126]], material: "loading", level: 35, edge: 6},
          {shape: "line", points: [[-618, -154], [-442, -109], [-283, -76], [-70, 31], [116, 113], [278, 187], [457, 256], [590, 301]], width: 21, material: "street", level: 35, edge: 5},
          {shape: "line", points: [[244, -314], [204, -201], [188, -80], [147, 17], [116, 113], [116, 237], [142, 334], [209, 451]], width: 14, material: "street", level: 35, edge: 5},
          {shape: "line", points: [[-321, 239], [-239, 261], [-146, 317], [-50, 370], [85, 423], [211, 461], [382, 452], [536, 375]], width: 17, material: "promenade", level: 35, edge: 5},
          {shape: "line", points: [[-230, 265], [-145, 313], [-41, 357], [54, 386], [154, 406], [238, 438]], width: 8, material: "trackBed", level: 35, edge: 3},
          {shape: "line", points: [[-53, 357], [52, 389], [154, 410], [236, 442]], width: 3.2, material: "rail", level: 35, edge: 1},
          {shape: "line", points: [[-48, 348], [55, 381], [156, 402], [239, 434]], width: 3.2, material: "rail", level: 35, edge: 1},
          {shape: "line", points: [[931, 413], [795, 416], [702, 430], [624, 457], [596, 493], [612, 537], [646, 570]], width: 15, material: "rock", level: 21, edge: 5},
        ],
      },
      fort, fortScale: 1.95,
      props: [
        {label: "ハンマーヘッドクレーン", parts: crane, at: [[-508, 322, 1.4]], angle: 356},
        {label: "旧横浜港駅プラットホーム", parts: platform, at: [[123, 395, 1.38]], angle: 350},
        {label: "みなとみらいの観覧車", parts: wheel, at: [[540, -343, 1.35]], angle: 350},
        {label: "岸壁の係船柱", parts: [
          "b 0 0 1 19 6 1 1 steel", "b 0 0 3 19 5 1 1 slate", "k 13 0 6 3 2 3 deep",
          "k 13 0 10 4.5 2.7 2 ink", "b 0 0 7 6 1 1 0 tea",
        ], at: [
          [-573, 347, .93, -13], [-519, 343, .96, -13], [-464, 329, .98, -13],
          [-307, 415, .85, 12], [-268, 424, .87, 12], [42, 446, .87, 25], [286, 480, .88, -10], [541, 384, .81, -47],
        ]},
        {label: "岸壁の欄干", parts: [
          "b 0 0 9 20.2 .7 .7 0 deep", "b 0 0 5 20.2 .6 .6 0 slate", "a 18 0 0 18 0 10.5 1.15 steel",
          "b 0 0 5.4 1 1 5.4 0 steel", "k 18 0 10.5 1.5 1.5 1 slate", "b 0 0 10.5 1.65 1.65 .7 0 ash",
        ], span: 40, runs: [
          [[-136, 359], [-52, 410], [77, 466]], [[179, 483], [246, 496], [394, 468], [479, 419]],
          [[500, 407], [531, 389], [603, 309]],
        ]},
        {label: "荷さばき場の上屋", parts: warehouse, at: [
          [-568, 164, .93, 77], [-451, 236, .88, 77], [-259, 150, 1.42, 32],
        ]},
        {label: "新港ふ頭のアーチ屋根の上屋", parts: archShed, at: [[-448, 86, 1.42, 32], [-349, 145, 1.27, 32]]},
        {label: "荷役用レールと枕木", parts: [
          "b 0 0 .55 23.5 9.5 .55 0 slate", "l -23 -5 1.8 23 -5 1.8 .65 steel", "l -23 5 1.8 23 5 1.8 .65 steel",
          "a 17 -7 1.2 17 7 1.2 .65 wood", "a 9 -7 1.2 9 7 1.2 .65 wood", "l 0 -7 1.2 0 7 1.2 .7 wood",
        ], span: 46, runs: [[[-473, 177], [-402, 212], [-336, 251], [-265, 286]]]},
        {label: "上屋前の荷置き場", parts: cargoStacks, at: [[-438, 148, 1.21, 31]]},
        {label: "引込線脇の鋼管置き場", parts: [
          "a 13 -9 2 13 9 2 1.8 wood","a 14 -9 1 14 -9 11 1.2 steel",
          "l -20 -5 5 20 -5 5 3.8 slate","l -18 3 5 23 3 5 3.8 steel",
          "l -21 -1 11 18 -1 11 3.6 ash","l 18 -1 11 19 -1 11 2.1 deep",
        ],at:[[-367,190,1.13,31]]},
        {label: "貨物線の門型ホイスト", parts: [
          "a 15 -7 1 14 0 22 1.5 steel","a 15 7 1 14 0 22 1.5 steel",
          "b 0 0 23 21 2 2 0 gold","b -7 0 21 4 4 2 1 deep","l -7 0 20 -7 0 11 1 ink",
          "b -7 0 10 9 3 1 1 tea","b -6 0 4 8 6 4 1 tan",
        ],at:[[-296,216,1.21,33]]},
        {label: "ふ頭の煉瓦の事務棟", parts: [
          "b 0 0 1.5 17 11 1.5 1 slate", "b 0 0 11 16 10 8 0 clay", "b 0 0 20 16.8 10.6 1 0 wood",
          "b 0 0 22 17 11.2 1 0 slate", "b 0 0 24 16 8.7 1.1 0 slate", "b 0 0 26 15 6.4 1.1 0 slate",
          "b 0 0 28 14 3.5 1.2 0 deep", "b 11 -2 28 2.2 2.2 6 0 tea", "b 11 -2 34 2.4 2.4 1 0 slate",
          "b 0 10 8 3.3 1.2 5 0 deep", "a 9 11 8 9 11 12 1.8 wood", "a 7 10 14 7 10 17 1.65 deep",
          "b 0 15 12 5.5 4.2 1 0 slate", "a 4.8 18 2 4.8 18 12 1.0 wood",
        ], at: [[-493, -66, .97, 16], [-608, -189, .89, 196], [279, -185, .93, 100], [254, -93, 1.06, 106]]},
        {label: "街路沿いの低層棟", parts: [
          "b 0 0 2 20 11 2 1 slate", "b 0 0 10 19 10 7 0 steel", "b 0 -1 20 17 8 5 0 ash",
          "b 0 -2 26 17.5 8.7 1.1 0 slate", "b 0 -3 28 5 4.2 1.2 0 steel", "b 0 10 10 16 1.3 2.3 0 sky",
          "b 0 8 20 15 1 2.5 0 sky", "a 10 10 8 10 10 12 1.1 ice", "a 11 8 18 11 8 22 1.1 ice",
          "b 0 13 11 17.5 3.2 1 0 ash", "a 15 15 2 15 15 11 1 steel",
        ], at: [[-554, -91, .92, 16], [301, -246, .99, 105], [281, -70, .86, 103], [326, -58, .96, 106]]},
        {label: "みなとみらいのガラス棟", parts: tower, at: [[426, -418, .9, 35], [622, -350, 1.05, 8]]},
        {label: "観覧車越しの帆形ホテル", parts: [
          "b 0 0 3 19 10 3 1 ash","b -12 0 24 5 8 20 1 iv","b -12 0 45 5 8 1 1 ice",
          "b -5 0 20 5 8 15 0 foam","b 2 0 16 5 8 11 0 iv","b 9 0 11 5 8 6 0 foam",
          "l -16 8 43 15 8 12 1.4 iv","l -16 -8 43 15 -8 12 1.4 iv",
          "b -2 8 12 13 1 1 0 sky","b -6 8 19 10 1 1 0 steel","b -10 8 27 6 1 1 0 sky",
          "b -14 8 34 3 1 1 0 steel","l -15 0 44 -15 0 51 1 ash"
        ],at:[[503,-377,.98,24]]},
        {label: "対岸の段状街区", parts: [
          "b 0 0 2 19 12 2 1 slate", "b 0 0 12 18 11 9 0 steel", "b -3 -2 26 13 8 10 0 iv",
          "b -6 -3 38 8 7 2.7 0 ash", "b -6 -3 41 5 4.4 1.3 0 slate", "b 0 0 22 18 11.5 1.2 0 iv",
          "b 0 11 6 15 1.1 2.3 0 sky", "b 0 11 13 15 1.1 2.3 0 sky", "b -3 6.5 26 12 1.1 1.7 0 sky",
          "b -3 6.5 32 12 1.1 1.7 0 sky", "a 9 11 4 9 11 18 1.1 ash", "b 0 13 5 10 2.8 1.2 0 ash",
        ], at: [[471, -398, .91, 29], [581, -359, .91, 10], [648, -337, .85, 8]]},
        {label: "赤レンガパークの並木", parts: [
          "l 0 0 0 1 0 23 2 wood", "l 1 0 12 -5 1 20 1.5 tea", "l 1 0 15 8 -2 22 1.4 tea",
          "e -6 1 22 8 7 6 moss", "e 7 -1 25 8 7 6 moss", "e 0 0 29 10 8 6 moss",
          "e -3 -3 33 7 6 3.4 lime", "e 3 3 25 8 6 5 moss",
        ], at: [
          [-109, 316, .85, 12], [-73, 334, .91, 33], [-40, 350, 1.03, 51], [-10, 368, .9, 56],
          [27, 383, 1.02, 14], [63, 398, .9, 61], [100, 425, .89, 51],
          [363, -163, .84, 28], [406, -149, 1.06, 37], [448, -128, .9, 13], [492, -111, 1.04, 54],
          [537, -91, .86, 15], [569, -62, .98, 46], [552, -13, .91, 39],
        ]},
        {label: "海上交通船シーバス", parts: [
          "b -5 0 2 25.5 6.7 2 1.7 deep", "b -5 0 5 26 7.1 1.7 1.4 slate", "e 21 0 4 10 7.4 3.3 steel",
          "b -6 0 7.4 25 7.6 1.2 1 iv", "e 22 0 7.9 10 7.75 1.8 foam", "e -28 0 6.5 4.4 6.5 2.2 foam",
          "b -1 0 11.7 20 6.3 4.1 1.3 foam", "b 0 0 15.7 21.1 6.7 1 0 ice", "b 21 0 12 1.5 5.4 2.6 .8 sky",
          "b 18 0 14.6 5.2 6.1 1.2 .7 iv", "e 24 0 9 8.2 5.5 2.1 ice", "a 30 0 9 27 4 10.2 .65 steel",
          "b -20 6.4 11.7 2.7 .85 1.4 .45 red", "b -12 6.5 11.7 3.2 .85 1.4 .45 sun", "b -3 6.5 11.7 3.1 .85 1.4 .45 sun",
          "b 6 6.5 11.7 3.1 .85 1.4 .45 sun", "b 14 6.3 11.7 2.8 .85 1.4 .45 sky", "b 1 -6.5 11.7 17 .8 1.45 0 sky",
          "l 12 0 16 12 0 20 1 steel", "l -28 0 8 -28 0 13 .65 slate", "b -28 .5 12 1.6 .85 1 .5 red",
        ], at: [[308, 548, 1.46, -9]]},
        {label: "新港ふ頭の港内作業艇", parts: [
          "b -3 0 3.2 19 6.7 3.2 1.4 ink", "e 15 0 3.7 9 6 3.8 deep", "b -3 0 6.5 20.5 7.4 1.3 1 slate",
          "e 16 0 7.2 8.5 6.6 1.4 red", "b -6 0 8.5 16 6 1 0 tea", "b 0 0 13 8.2 5.5 4.7 .9 iv",
          "b 0 0 18 9 6.25 1 0 sun", "b 0 5.7 15 6.65 .9 1.6 .7 deep", "b 8.4 0 15 .9 4.3 1.5 .65 deep",
          "b -12 -2 11.8 2.2 2 3.2 .75 wood", "b -12 -2 15.2 2.5 2.3 .65 .65 red",
          "l 1 0 19 2 0 24 .9 steel", "l 2 -4 22 2 4 22 .65 ash", "k 11 7.5 5 2.5 1.2 2.2 ink",
        ], at: [[-462, 460, 1.27, 16]]},
        {label: "ピア赤レンガの桟橋設備", parts: [
          "b 0 0 2.2 24 8.8 2.2 1 slate", "b 0 0 5.2 24 8.2 .9 1 steel", "b 0 0 6.3 22.5 7.6 .75 .5 ash",
          "a 20 -6 0 20 -6 17 1.55 steel", "k 20 -6 17 2.1 2 .8 ash", "b 0 -7 10.5 20 .65 .9 0 deep",
          "a 10 -7 6 10 -7 11 1.1 steel", "b 0 -3 7.5 7.5 2.1 1.15 0 wood", "b -13 4 8 3.3 2.5 2.1 .9 foam",
          "e -10 9 2.9 2.8 1.45 2.4 deep", "e 9 9 3 2.8 1.3 2.5 deep",
        ], at: [[502, 465, 1.14, -33]]},
        {label: "ピア赤レンガの渡り桟橋", parts: gangway, at: [[496, 444, 1, 77]]},
        {label: "乗船広場の待合棟", parts: passengerHall, at: [[513, 216, 1.31, 18]]},
        {label: "水際の屋根付きデッキ", parts: [
          "b 0 0 2 33 15 2 1 slate", "b 0 0 4.5 32 14.3 .85 .8 ash", "a 29 11 4 29 11 20 1.25 steel",
          "a 29 -11 4 29 -11 20 1.25 steel", "a 12 11 4 12 11 21.6 1.1 steel", "a 12 -11 4 12 -11 20 1.1 steel",
          "b 0 -6 20.2 33 8.5 1 0 steel", "b 0 3 21.3 33 6.8 1.2 0 foam", "b 0 11 22.5 33 4 1 0 ice",
          "b 0 15.5 21.5 33 1.3 .8 0 steel", "b 0 -12 19.2 33 1.2 .9 0 slate", "b 0 -8 7.8 24 2.2 .85 .6 wood",
          "a 17 -8 4 17 -8 8 .95 wood", "a 6 12 4 6 12 21 1.1 steel", "b 0 14 4.6 23 2.3 1.2 .5 ash",
        ], at: [[514, 349, 1.27, -12]]},
        {label: "乗船口の案内とベンチ", parts: [
          "b 0 0 1.4 21 9 1.4 1 slate", "b 0 0 3.4 20 8 .7 .7 ash", "a 14 -4 3.5 14 -4 18 1.1 steel",
          "b 0 -4 16 16 1.2 3.3 .75 sky", "b 0 -2.7 16 12.3 .75 1.5 0 ice", "b 0 2 7.7 14.4 2.3 .8 .5 wood",
          "a 11 2 3 11 2 7.1 .95 steel", "b 0 0 10 14.4 .75 1.4 .5 wood",
        ], at: [[570, 261, 1.05, 20], [564, 352, 1.04, -12]]},
        {label: "荷さばき場の木箱と巻胴", parts: [
          "b -7 0 4.8 5.3 5.4 4.8 .35 wood", "b -7 0 10 5.6 5.7 .65 0 tan", "b -7 5.5 5 4.7 .55 3.4 0 tea",
          "b 4 -3 3.2 5.7 4 3.2 0 tea", "b 4 -3 7 5.8 4.2 .7 0 sun", "b 4 0 3.6 4.1 .7 2.6 0 wood",
          "e 8 5 3.4 4.5 3.8 3.45 wood", "e 8 6 3.6 4.8 1.1 3.5 tea", "e 8 7 3.6 2.1 .8 1.6 deep",
        ], at: [[-563, 257, 1.12, 77], [-527, 273, .88, 78], [-481, 267, 1.16, 74], [-398, 102, .95, 36],
          [-322, 285, .92, 64], [-293, 337, 1.07, 65], [174, 448, .92, 19]]},
        {label: "新港ふ頭の台車", parts: [
          "b 0 0 4.2 10.5 5 1.4 .6 wood", "a 8 4 3 8 -4 3 2.2 ink", "k 8 5 3 2.5 1.4 2.5 slate",
          "a 7 -5 4 7 -9 9 .9 steel", "l -7 -9 9 7 -9 9 .85 steel", "b 1 0 8.2 6 3.6 2.7 .55 tan",
        ], at: [[-497, 284, 1.11, 76], [-356, 112, .9, 38], [-307, 323, 1.02, 68], [164, 430, .89, 16]]},
      ],
    });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    props: base.props.map(prop => {
      if (prop.label === "旧横浜港駅プラットホーム") return {...prop, at: [[51, 382, 1.38]], angle: 12};
      if (prop.label === "赤レンガパークの並木") {
        return {...prop, at: prop.at.map(([x, y, ...rest]) => {
          if (x === 27) return [6, 410, ...rest];
          if (x === 63) return [70, 446, ...rest];
          return [x, y, ...rest];
        })};
      }
      return prop;
    }),
  }, 60))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
