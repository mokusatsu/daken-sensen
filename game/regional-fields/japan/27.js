"use strict";

(() => {
  function octagon(z, radius, halfHeight, material) {
      return Array.from({length: radius * 2 + 1}, (_, i) => {
        const y = i - radius;
        const halfWidth = radius - Math.max(0, Math.abs(y) - Math.round(radius * .48));
        return `b 0 ${y} ${z} ${halfWidth} .6 ${halfHeight} 0 ${material}`;
      });
    }

    function arcadeRib(y) {
      const arch = [[-17, 23], [-14, 28], [-8, 32], [0, 34], [8, 32], [14, 28], [17, 23]];
      return [
        `a 17 ${y} 1 17 ${y} 23 1.55 steel`,
        ...arch.slice(1).map(([x, z], i) => `l ${arch[i][0]} ${y} ${arch[i][1]} ${x} ${y} ${z} 1.15 steel`),
      ];
    }

    const rails = [
      "b 0 0 1 29 9 1 .6 slate",
      ...[-23, -16, -9, -2, 5, 12, 19, 26].map(x => `b ${x} 0 2 1.05 7 .55 .2 wood`),
      "l -29 -5 3 29 -5 3 .75 steel", "l -29 5 3 29 5 3 .75 steel",
    ];

    const tower = [-329, -267];
    const mainStreet = [[-848, -704], [-520, -441], tower, [42, 39], [362, 294], [843, 680]];
    const marketStreet = [tower, [-310, -92], [-288, 83], [-268, 220], [-201, 375], [-128, 544], [-38, 798]];
    const northStreet = [tower, [-139, -291], [62, -306], [229, -312], [451, -367], [817, -446]];
    const theaterStreet = [[-807, 78], [-612, 115], [-492, 176], [-390, 211], [-268, 220], [-131, 185], [-59, 113], [42, 39]];
    const eastStreet = [tower, [-131, -183], [72, -121], [304, -122], [530, -147], [862, -147]];
    const outerStreet = [tower, [-514, -276], [-658, -226], [-884, -180]];
    const southStreet = [[-364, 522], [-274, 488], [-128, 544], [64, 613], [349, 634], [684, 590]];
    const coveredMarket = [[-651, 231], [-594, 241], [-530, 261], [-475, 287], [-424, 317]];
    const streets = [
      [34, mainStreet], [23, marketStreet], [21, northStreet],
      [19, [tower, [-503, -108], [-585, 127], [-710, 421], [-834, 559]]],
      [17, outerStreet],
      [18, [tower, [-171, -423], [73, -538], [421, -706]]],
      [18, eastStreet], [14, theaterStreet],
      [14, [[95, -684], [149, -516], [209, -419], [229, -312], [254, -207], [304, -122], [497, 32], [676, 211]]],
      [13, southStreet],
    ];

    const shops = {
      kushi: {label: "新世界の串かつ店", width: 12, parts: [
        "b 0 -1 12 11.8 11.2 12 1 tea", "b 0 9 14 11.5 1.6 13 .45 iv", "b 0 -2 24 12 10 1.3 .7 slate",
        "b 0 -5 26 11.9 7 1.2 .7 deep", "a 4 11 20 7 11 20 1.1 steel",
        "a 5 -12 19 7 -12 19 1.45 deep", "b 0 -11.5 7 7 1.8 4 .55 wood", "b 0 -9 26 10 .85 .75 .4 steel",
        "b 0 11 5.5 8 .95 4.6 .6 deep", "b 0 12 13 10 4.4 1.25 .55 red", "l -10 16 13 10 16 13 .74 sun",
        "e -7 14 9 1.8 1.5 2.7 sun", "e 0 14 8.8 1.65 1.4 2.35 iv", "e 7 14 9 1.8 1.5 2.7 sun",
        "b 8 13 22 2.6 1.3 5.5 .6 red", "l 7 14 18 9 14 25 .61 gold",
        "e 7.9 14 21 1.4 .85 1.5 sun", "e 8.7 14 23.5 1.4 .85 1.5 sun",
      ]},
      market: {label: "新世界市場の青果店", width: 16, parts: [
        "b 0 -1 1 16 12 1 .65 slate", "b 0 -3 8 15.5 10 7.5 1.3 tan", "b 0 -3 16 16 10.5 1.65 .8 slate",
        "b 0 7 6.5 14.5 1 4.8 .6 deep", "a 14 10 1 14 10 12 1.04 wood", "l 0 9 1 0 9 13 1.22 wood",
        ...[-12.5, -7.5, -2.5, 2.5, 7.5, 12.5].map((x, i) =>
          `b ${x} 10 ${i % 2 ? 12.5 : 13} 2.5 4.2 1.15 .22 ${i % 2 ? "iv" : "sea"}`),
        "b -7.5 12 3.5 6 2.5 2 .65 tea", "b 7 11 3.5 5.6 2.7 2 .65 tan",
        "e -10 12 6.4 3 2.1 1.85 sun", "e -4 12 6.4 2.6 1.9 1.7 apr", "e 6 12 6.2 3.5 2.1 1.65 moss",
        "b 0 -13 6 12 .85 4.4 .65 wood", "a 6 -13 5 6 -13 10 .84 tan", "l -14 -9 18 14 -9 18 1.1 steel",
      ]},
      coffee: {label: "本通りの喫茶店", width: 13.5, parts: [
        "b 0 -2 15 13 12 15 .75 tan", "b 0 9 15 12.5 1.3 14.5 .55 iv", "b 0 11 6.7 9.2 1.2 5.5 .5 wood",
        "b 0 12 9.7 8.6 .8 2.4 .45 deep", "b 0 11 14 13.2 2.6 1.65 .5 sea",
        "a 5 11 18 6 11 23 2.1 wood", "k 5.5 12 21 1.4 1.05 2.4 sky", "b 0 12 24 10 1.3 .95 .55 wood",
        "b 0 12.6 27.5 5.3 1.1 1.45 .4 gold", "e -6 14 10 1.2 1.2 1.2 sun", "e 6 14 10 1.2 1.2 1.2 sun",
        "b 0 -2 31 13.5 13 1.3 1 deep", "b 0 -2 33 10.3 12.5 1.3 .8 slate", "b 0 -2 35 7.5 12 1.4 .75 slate",
        "b 0 -2 37 4.2 12 1.4 .75 deep", "l 0 -14 38 0 10 38 .95 slate",
        "l -10 10 29 0 10 35 1.1 wood", "l 0 10 35 10 10 29 1.1 wood",
        "a 5 -14 19 7 -14 23 1.6 wood", "a 5 -14 7 7 -14 11 1.55 ash", "b 0 -14 25 10 1 .82 .4 deep",
      ]},
      tavern: {label: "横丁の居酒屋", width: 10.5, parts: [
        "b 0 -1 10 10.4 12 9.5 .7 wood", "b 0 10 11 10.2 1 9 .5 tea", "b 0 10 5 7 1.25 4.7 .4 deep",
        "b 0 -2 20 10.5 13 1.35 .8 deep", "b 0 -3 22 9 10 1.4 .8 slate", "b 0 -4 24 7.2 6.8 1.45 .8 slate",
        "b 0 11 16 8.7 1.1 2.4 .35 ash", "a 2.8 12 14 2.8 12 18 .65 wood", "a 6.3 12 14 6.3 12 18 .65 wood",
        "b 0 12 11 10.5 3 1.2 .65 slate", "b -3.5 14 8.7 3.1 .8 2.25 .35 berry", "b 3.5 14 8.7 3.1 .8 2.25 .35 red",
        "e -8 13 7 1.45 1.45 2.4 sun", "e 8 13 7 1.45 1.45 2.4 sun",
        "b 0 -13 13 8.3 1 .8 .45 tan", "b 0 -13 17 6 .8 1.4 .4 deep", "a 5 -14 4 5 -14 10 .8 tea",
      ]},
      corner: {label: "新世界の角商店", width: 16.5, parts: [
        "b 0 -1 16 16 12 16 1.9 ash", "b 0 -1 32 16.3 12.4 1.5 1 steel", "b 0 -2 36 10 9.5 3 1 slate",
        "b -4 -5 41 3.8 4.3 2.2 .75 ash", "b 8 -7 40 3.4 3.6 1.65 .65 deep",
        "b 0 10.5 12 15.5 1.4 9 .9 iv", "b 0 12.2 5.4 12.4 1.55 4.8 .45 deep", "l 0 13 2 0 13 10 1 wood",
        ...[-10, 0, 10].flatMap(x => [
          `b ${x} 11.9 22 3.3 1.25 3.3 .6 deep`, `b ${x} 12.8 22 .76 .8 3 .4 foam`,
          `b ${x} 11.4 29 3.1 .8 2.3 .65 steel`,
          `b ${x} -13 23 2.8 1.04 2.7 .55 deep`, `b ${x} -13 14 2.55 .88 2.4 .55 slate`,
        ]),
        "b 0 13 12 15.5 3.3 1.8 .75 gold", "b 0 16 11.1 14 .9 .85 .65 red",
        "b 14 12 24 1.55 1.5 6 .7 sea", "l 14 13 21 14 13 27 .88 foam",
        "b 0 -13 27 15.1 .74 .75 .45 steel", "b 0 -13 8 8 1 4 .62 wood",
      ]},
      theater: {label: "新世界国際劇場", width: 19, parts: [
        "b 0 -3 1 19 16 1 1 slate", "b 0 -5 15 17 13 14 1.5 ash", "b 0 8 16 15 2 15 1.7 iv",
        "b 0 -5 29 18 13 2.2 1.5 slate", "b 0 8 29 12 2.4 2.6 1.7 iv",
        "a 13 11 4 13 11 26 1.45 steel", "a 10.5 11 4 10.5 11 26 .9 tan",
        "r 0 11 23 4.25 1 y steel", "e 0 11 23 3.5 1.4 3.5 deep",
        "b 0 12 15 12 3 2 1 wood", "b 0 15 15.5 11 1.4 1.5 .6 gold",
        "b 0 10 7 8.2 1.8 5.3 1 deep", "b 0 12 6 1 1 4.3 .45 tea",
        "b -12 13 7 2.5 1 3.5 .4 red", "b 12 13 7 2.5 1 3.5 .4 sea",
      ]},
    };

    function frontage([x, depth], to, setback, addresses) {
      const dx = to[0] - x, dy = to[1] - depth;
      const length = Math.hypot(dx, dy);
      const widths = addresses.map(([kind, scale]) => (shops[kind].width * 2 + 1.3) * scale);
      const angle = (Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + (setback > 0 ? 180 : 0) + 360) % 360;
      let distance = (length - widths.reduce((sum, width) => sum + width, 0)) / 2;
      return addresses.map(([kind, scale], i) => {
        const along = (distance + widths[i] / 2) / length;
        distance += widths[i];
        return {kind, placement: [x + dx * along - dy * setback / length, depth + dy * along + dx * setback / length, scale, angle]};
      });
    }

    const blocks = [
      frontage([-589, 127], theaterStreet[2], -45, [["theater", 1.13], ["kushi", 1.04], ["market", .99]]),
      frontage(theaterStreet[2], theaterStreet[3], -42, [["coffee", 1.04], ["tavern", 1.05], ["corner", 1.02]]),
      frontage(theaterStreet[0], theaterStreet[1], 42, [["corner", .97], ["tavern", 1.15], ["market", 1.05], ["kushi", 1.07]]),
      frontage([-569, 137], theaterStreet[2], 42, [["tavern", .93], ["coffee", 1.02], ["kushi", 1.1]]),
      frontage(marketStreet[2], marketStreet[3], -51, [["corner", .99], ["kushi", 1.07], ["tavern", 1.05]]),
      frontage(marketStreet[2], marketStreet[3], 49, [["market", .96], ["kushi", 1.04], ["coffee", 1.08]]),
      frontage(marketStreet[3], marketStreet[4], -49, [["coffee", 1.11], ["kushi", 1.1], ["tavern", 1.18], ["corner", 1.01]]),
      frontage([-170, 449], marketStreet[5], -47, [["market", 1.02], ["kushi", 1.08], ["tavern", 1.05]]),
      frontage([0, -301], northStreet[2], -48, [["tavern", .96], ["corner", .95]]),
      frontage(northStreet[2], northStreet[3], -47, [["corner", .92], ["coffee", 1.09], ["market", .92], ["tavern", 1.17], ["kushi", .91]]),
      frontage(northStreet[2], northStreet[3], 45, [["coffee", 1.04], ["kushi", .94], ["market", 1.04], ["corner", .99]]),
      frontage(northStreet[3], northStreet[4], 49, [["market", 1.07], ["corner", .98], ["tavern", 1.16], ["coffee", 1.01], ["kushi", 1.08]]),
      frontage(northStreet[4], [638, -410], 47, [["coffee", 1.05], ["kushi", 1.02], ["corner", 1.17], ["market", 1.01]]),
      frontage(eastStreet[3], eastStreet[4], -43, [["kushi", 1.12], ["tavern", 1.02], ["market", 1.06], ["coffee", 1.12], ["corner", 1.02]]),
      frontage(eastStreet[4], [678, -147], -48, [["market", 1.08], ["kushi", 1.01], ["tavern", 1.18], ["corner", .95]]),
      frontage(outerStreet[1], outerStreet[2], -39, [["market", 1.01], ["tavern", 1.2], ["corner", 1.06], ["coffee", .94]]),
      frontage(southStreet[0], southStreet[1], -37, [["corner", 1.16], ["market", 1.04]]),
      frontage(southStreet[1], [-209, 513], -41, [["tavern", 1.14], ["market", 1.1]]),
      frontage([-98, 555], [46, 606], -39, [["coffee", 1.1], ["market", 1.1], ["corner", 1.22], ["tavern", 1.02]]),
      frontage([434, 352], [677, 546], -55, [["corner", 1.12], ["coffee", 1.14], ["market", 1.04], ["tavern", 1.13], ["kushi", 1.08]]),
    ].flat();

    const baseField = ({
      id: 27,
      key: "osaka",
      prefecture: "大阪府",
      name: "新世界の通天閣",
      site: "大阪市浪速区・新世界の通天閣本通と恵美須町",
      landmark: "通天閣",
      description: "八角形の展望台を載せた通天閣から、新世界の通りが広がる。串かつ店や劇場の先に屋根付きの市場が続き、恵美須町の乗り場には路面電車が入る。",
      sources: [
        ["大阪府・通天閣を眺める新世界", "https://www.pref.osaka.lg.jp/o130170/kenshi_kikaku/viewspotosakaproject/viewspot-o-nani2.html"],
        ["大阪市・浪速区の都市景観資源紹介", "https://www.city.osaka.lg.jp/toshikeikaku/cmsfiles/contents/0000390/390675/naniwa_1.pdf"],
        ["大阪市・浪速区の都市景観資源紹介（新世界国際劇場）", "https://www.city.osaka.lg.jp/toshikeikaku/cmsfiles/contents/0000390/390675/naniwa_2.pdf"],
        ["大阪市・浪速区の商店街地図", "https://www.city.osaka.lg.jp/keizaisenryaku/cmsfiles/contents/0000036/36392/10hh_2025.03ichiran_naniwa.pdf#page=1"],
        ["大阪市・浪速区まちあるきマップ", "https://www.city.osaka.lg.jp/toshikeikaku/cmsfiles/contents/0000570/570178/naniwa_2023machiaruki.pdf#page=1"],
        ["通天閣観光・通天閣公式ガイド", "https://www.tsutenkaku.co.jp/pdf/Tsutenkaku-guide202402.pdf"],
        ["大阪市浪速区・新世界とジャンジャン横丁", "https://www.city.osaka.lg.jp/naniwa/page/0000001012.html"],
        ["阪堺電車・恵美須町停留場の配置図", "https://www.hankai.co.jp/_wp/wp-content/uploads/2020/01/0ebe9b2e6def39e75783c1dd2a588f3f.pdf#page=2"],
      ],
      terrain: {
        type: "town",
        base: "land",
        colors: {ground: "#88878a", water: "#628b99", rock: "#827d80", plant: "#788365", path: "#b4a097",
          sky: "#b5bacb", roadway: "#5b606d", sidewalk: "#aa9d92", arcade: "#b4a98f", block: "#857c7d", retail: "#987f73", trackbed: "#685f5c",
          marketPaving: "#ac9a84", platformPaving: "#a39c8e"},
        forms: [],
        features: [
          {shape: "area", points: [[-604, -6], [-556, -57], [-467, -41], [-367, 13], [-338, 134],
            [-349, 197], [-430, 173], [-556, 134], [-592, 86]], material: "retail", level: 38, edge: 6},
          {shape: "area", points: [[-266, 231], [-153, 254], [-57, 304], [-12, 406], [-117, 426],
            [-184, 398], [-202, 337]], material: "retail", level: 38, edge: 6},
          {shape: "area", points: [[-77, -375], [-44, -433], [96, -424], [202, -404], [275, -372],
            [267, -293], [131, -281], [27, -298]], material: "block", level: 38, edge: 7},
          {shape: "area", points: [[247, -327], [399, -353], [487, -317], [595, -278], [618, -175],
            [551, -155], [448, -181], [352, -201], [261, -218]], material: "retail", level: 38, edge: 8},
          ...streets.map(([width, points]) => ({shape: "line", points, width: width + 9, material: "sidewalk", level: 37, edge: 4})),
          ...streets.map(([width, points]) => ({shape: "line", points, width, material: "roadway", level: 35, edge: 3})),
          {shape: "line", points: [[-307, -63], [-288, 83], [-268, 220], [-201, 375]],
            width: 15, material: "arcade", level: 35, edge: 3},
          {shape: "line", points: [[-37, -298], [62, -306], [229, -312], [308, -331]],
            width: 11, material: "arcade", level: 35, edge: 3},
          {shape: "line", points: [[-234, 375], [-40, 413], [104, 441], [248, 469], [506, 519], [866, 590]],
            width: 18, material: "trackbed", level: 34, edge: 5},
          {shape: "line", points: coveredMarket, width: 31, material: "marketPaving", level: 35, edge: 5},
          {shape: "line", points: [[-421, 317], [-384, 309], [-336, 283], [-281, 244]],
            width: 11, material: "marketPaving", level: 35, edge: 5},
          {shape: "area", points: [[119, 399], [312, 435], [363, 443], [366, 474], [303, 478], [114, 444]],
            material: "platformPaving", level: 35, edge: 6},
          {shape: "area", points: [[-379, -271], [-361, -309], [-316, -322], [-278, -288],
            [-280, -242], [-323, -214], [-363, -230]], material: "path", level: 35, edge: 6},
        ],
      },
      fortScale: 2.03,
      fort: [
        "b 0 0 1 18 17 1 1 slate", "b 0 16 1 7 7 1 1 steel", "b 0 17 3 7 4 1 1 ash",
        "b 0 5 7 4.8 6.5 6 1.2 steel", "b 0 11 7 3 1.1 4.3 .3 deep", "b 0 12 12 5.3 1.6 1 .5 foam",
        "b 0 0 22 4.7 4.7 18 1 slate", "b 0 0 22 3.2 3.2 18 1 steel",
        ...[-1, 1].flatMap(s => [
          `a 14 ${14 * s} 2 10 ${10 * s} 18 1.8 steel`,
          `a 13 ${13*s} 6 4 ${9*s} 17 .9 ash`,
          `l -11 ${10*s} 18 11 ${10*s} 18 1.2 steel`,
          `a 11 ${-10*s} 18 11 ${10*s} 18 1.2 steel`,
        ]),
        ...octagon(17, 12, 1.3, "steel"), ...octagon(19, 11, 1.25, "deep"), ...octagon(21, 11, .8, "ash"),
        // 展望台を支える鉄骨。下段から内に絞り、途中に時計と縦長の看板を挟む。
        ...[[-1,-1],[-1,1],[1,-1],[1,1]].flatMap(([i,j])=>[
          `l ${9*i} ${9*j} 21 ${5*i} ${5*j} 30 .94 steel`,
          `l ${5*i} ${5*j} 30 ${4*i} ${4*j} 46 .93 steel`,
          `l ${9*i} ${9*j} 21 ${-5*i} ${5*j} 30 .68 slate`,
          `l ${9*i} ${9*j} 21 ${5*i} ${-5*j} 30 .68 slate`,
          ...[30,36,41].flatMap(z=>[
            `l ${5*i} ${4*j} ${z} ${-4*i} ${4*j} ${z+5} .72 steel`,
            `l ${4*i} ${5*j} ${z} ${4*i} ${-4*j} ${z+5} .72 steel`,
          ]),
        ]),
        "b 0 0 34 1.8 1.8 12 .45 slate",
        "b 0 5 37 1.8 .8 8 .3 deep", "b 0 6 37 .66 .5 7.2 .2 foam",
        "b -5 0 36 .78 1.75 9 .5 deep", "b -6 0 36 .54 .66 8 .25 foam",
        "a 4 4 43 9 6 47 1 steel", "a 4 -4 43 9 -6 47 1 steel",
        ...octagon(46, 7, .85, "steel"), ...octagon(48, 10, 1.2, "ash"),
        ...octagon(50, 9, 1.36, "deep"), ...octagon(52, 10, .76, "foam"),
        ...octagon(54, 9, .92, "slate"), ...octagon(55, 8, .66, "steel"),
        ...[-4, -2, 0, 2, 4].flatMap(x => [
          `b ${x} 9 50 .52 .76 1.25 0 steel`, `b 9 ${x} 50 .76 .52 1.25 0 steel`,
        ]),
        "e 3 10 50 2.6 1.2 2.6 foam", "r 3 11 50 2.6 .56 y gold",
        "l 3 11 50 3 11 52 .5 ink", "l 3 11 50 4.4 11 49 .5 ink",
        "b 0 0 56.4 3.5 3.5 1 .5 foam", "l 0 0 57 0 0 61 .98 steel", "e 0 0 61 1 1 1 red",
      ],
      props: [
        ...Object.entries(shops).map(([kind, {label, parts}]) => ({
          label, parts, at: blocks.filter(block => block.kind === kind).map(block => block.placement),
        })),
        {
          label: "通天閣本通のアーケード",
          at: [[-268, 220, 1.22, 337], [229, -312, .92, 76]],
          parts: [
            "b 0 0 1 18 22 1 1 slate",
            ...[-11, 0, 11].flatMap((x, column) => [-15, -5, 5, 15].map((y, row) =>
              `b ${x} ${y} 1.7 5 4.4 .4 .3 ${["tan", "sea", "ash", "clay"][(column + row) % 4]}`)),
            ...[-16, 0, 16].flatMap(arcadeRib),
            "a 14 -16 28 14 16 28 1.45 steel", "a 8 -16 32 8 16 32 1.1 sky",
            "l 0 -16 34 0 16 34 1.4 steel", "a 17 -16 23 17 16 23 1.15 steel",
            "b 0 17 24 13 1.5 3.4 1 deep", "b 0 18 25 11 1 1 .45 sea",
            "k 12 18 22 1.5 1.5 1.6 gold",
          ],
        },
        {
          label: "新世界市場の連続した屋根と店先",
          runs: [coveredMarket],
          span: 59,
          parts: [
            "b 0 0 1 30.5 18 1.1 .7 slate", "b 0 0 2.6 30.5 12 1 .5 tan",
            "b 0 -15 10 30.5 4 7 .65 clay", "b 0 -10.4 8.5 29.8 1.25 5 .55 deep",
            ...[-26, -14, -2, 11, 23].flatMap((x, i) => [
              `l ${x} -15 1 ${x} -15 25 1.35 steel`, `l ${x} 15 1 ${x} 15 25 1.35 steel`,
              `b ${x + 2.8} 11 4.2 5 3 1.95 .72 tea`,
              `e ${x + 3} 11 6.2 3.3 2.7 1.45 ${["sun", "moss", "red", "gold", "lime"][i]}`,
              `b ${x + 2} 13.8 14.3 5.5 3 1.1 .48 ${i % 2 ? "sun" : "sea"}`,
              `e ${x} 16.5 11.4 1.62 1.55 2.18 ${i % 2 ? "red" : "iv"}`,
            ]),
            "b 0 0 24 30.5 16.5 1.4 .8 steel", "b 0 -1 26.2 30.5 13.4 1.4 .65 ash",
            "b 0 -1 28.2 30.5 10.3 1.35 .66 sea", "b 0 -2 30 30.5 6.8 1.2 .6 ice",
            "b 0 -2 31.5 30.5 2.6 1.1 .55 ice", "l -30 15.5 23 30 15.5 23 1.2 deep",
            ...[-25, -13, 0, 13, 25].map(x => `b ${x} -1 31 1 7 .7 .3 steel`),
          ],
        },
        {
          label: "新世界市場の縞の日よけの入口",
          at: [[-420, 321, 1.08, 302]],
          parts: [
            "b 0 0 1.3 17 12 1.3 .7 ash", "a 15 -5 1 15 -5 24 1.65 steel",
            "a 15 8 1 15 8 24 1.65 steel", "l -15 8 25 15 8 25 1.65 steel",
            "b 0 3 27 16 10 1.6 .6 slate", "b 0 10 23 13 1.6 3.1 .75 deep",
            "b 0 11.2 23 11.5 .9 1.55 .3 gold",
            ...[-12, -8, -4, 0, 4, 8, 12].map((x, i) =>
              `b ${x} 13 ${17.6 - (i % 2) * .65} 2.1 5 1 .4 ${i % 2 ? "iv" : "red"}`),
            "k 11 13.5 7 2.4 2.2 2.3 sea", "k 8 13.8 5.9 2.3 2.3 1.92 sun",
          ],
        },
        {
          label: "恵美須町停留場の屋根付きホーム",
          at: [[170, 426, 1.16, 11], [239, 439, 1.16, 11], [308, 453, 1.16, 11]],
          parts: [
            "b 0 0 2 30.5 12 2 .9 slate", "b 0 0 4.8 30.5 11.7 1.1 .55 ash",
            "l -30 -11 5.8 30 -11 5.8 .9 sun", "l -30 11 8 30 11 8 .88 steel",
            ...[-25, -8, 8, 25].flatMap(x => [
              `l ${x} -8.5 5 ${x} -8.5 23 1.45 steel`, `l ${x} 9.5 5 ${x} 9.5 23 1.45 steel`,
              `l ${x} -9.5 21 ${x} 10 23 1.13 steel`,
            ]),
            "b 0 0 24 30.5 13 1.17 .6 steel", "b 0 0 25.7 30.5 11 1.1 .54 ash", "b 0 2 27.5 30.5 8.2 1 .5 slate",
            "b 0 9 15 28 1.1 2.15 .6 sea", "b 0 10 15 23 .8 .85 .3 iv",
            "b -8 4 7 7 2.7 1.2 .4 tea", "b 12 3 7 6.3 2.7 1.2 .4 tea",
          ],
        },
        {
          label: "恵美須町停留場の車止めと入口",
          at: [[356, 491, 1.1, 11]],
          parts: [
            "b 0 0 1.1 10 8 1.1 .65 slate", "b 0 0 4 5.4 8 4 .75 deep", "b -3 0 7 2.4 7 1.75 .5 ash",
            "l 0 -5 3 8 -5 12 1.4 slate", "l 0 5 3 8 5 12 1.4 slate", "l 7 -5 11 7 5 11 1.4 sun",
            "l 8 10 0 8 10 22 1.5 steel", "b 8 10 20 2.8 9 3.4 .7 sea", "b 8 19 20 2 .52 2.5 .35 foam",
          ],
        },
        {
          label: "阪堺線の軌道",
          angle: 11,
          at: [[-184, 385, 1.27], [-112, 399, 1.27], [-40, 413, 1.27], [32, 427, 1.27],
            [104, 441, 1.27], [248, 469, 1.27], [320, 483, 1.27]],
          parts: rails,
        },
        {
          label: "恵美須町の阪堺電車",
          angle: 11,
          at: [[176, 455, 1.27]],
          parts: [
            ...rails,
            "k 13 4.7 5 2.6 2.6 2.4 ink", "k 13 -4.7 5 2.6 2.6 2.4 ink",
            "b 0 0 9 21 6.5 4 2 sea", "b 0 0 14 21 6.5 4.1 1.7 iv", "b 0 0 18 20 6.1 1.5 1.2 slate",
            ...[-16, -10, -4, 2, 8, 14].flatMap(x => [
              `b ${x} 6.4 14.8 2.05 .85 2.15 .45 deep`, `b ${x} -6.4 14.8 2.05 .85 2.15 .45 deep`,
            ]),
            "k 21 -2.8 15 1.2 2 2.2 deep", "k 21 2.8 15 1.2 2 2.2 deep", "k 21 0 10 1.4 1.3 1.3 gold",
            "l -3 0 19 2 0 25 .76 slate", "l 2 0 25 7 0 20 .76 slate", "l 2 -2 25 2 2 25 .76 steel",
          ],
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.9;
    const stairSide = 14, stairLanding = 21.5;
    const fort = [
      ...[-14, 14].flatMap(y => [-14, 14].flatMap(x => [
        `b ${x} ${y} 1 3.2 3.2 1 .6 slate`,
        `b ${x} ${y} 2.8 2.5 2.5 1.8 .5 ash`,
        `b ${x} ${y} 4.4 2.5 2.5 .55 .3 deep`,
      ])),
      "b -19 -4 8.5 3.5 4.6 8.5 .75 ash", "b -19 -4 17.5 3.6 4.8 1 .55 foam",
      "b -19 .7 9 2.4 .75 7 .45 deep", "l -19 1.4 3 -19 1.4 15 .6 steel",
      "b -12.5 -4 16.5 7 2.2 1.2 .65 ash",
      // 塔を支える斜材と二つの展望階。
      ...base.fort.slice(8),

      // 地下階段の覆いと街路側の踊り場。
      ...[-4.2, 4.2].flatMap(dx => [
        `b ${stairSide + dx} 15.2 3.9 1.15 3.3 3.9 .45 steel`,
        `b ${stairSide + dx} 18.1 3.7 .76 .8 3.7 .28 gold`,
      ]),
      `b ${stairSide} 12 3.7 3.4 .8 3.7 .4 ink`,
      `b ${stairSide} 15.6 7.8 5.4 3.2 1.2 .55 steel`,
      `b ${stairSide} 18.6 7.9 5 .68 1 .3 iv`,
      `b ${stairSide} 19 8 3.3 .32 .52 .18 red`,
      `b ${stairSide + 2.8} 15.2 9.8 .9 .85 1.8 .38 red`,
      ...["deep", "slate", "steel", "ash"].map((color, i) =>
        `b ${stairSide} ${14 + i * 1.5} 0 3.5 .78 .4 .2 ${color}`),
      `b ${stairSide} 20.5 0 3.5 1 .36 .2 ash`,
    ];

    const angle = battleArt.camera.heading * Math.PI / 180;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const gate = battleArt.fieldLayout.forts[0];
    function onGround([x, y]) {
      const run = gate - 500 + (y - stairLanding) * fortScale;
      const across = (stairSide - x) * fortScale;
      return [-run * sin - across * cos, run * cos - across * sin];
    }
    const tower = onGround([0, 0]);
    const walk = [[8,-22], [18,-21], [22,-14], [22,23], [17,29], [8,26]];
    const paving = [-1, 1].map(side => ({
      shape: "area", points: walk.map(([x, y]) => onGround([x * side, y])),
      material: "sidewalk", level: 35, edge: 4,
    }));
    const stationOffset = 72;
    const outward = ([x, y, ...rest], offset) => [x - offset * cos, y - offset * sin, ...rest];
    const moveStation = point => outward(point, stationOffset);
    // 市場からの軌道は恵美須町の停留場に向けて緩く曲がる。
    function moveTrack(point) {
      const t = Math.min(1, Math.max(0, (point[0] + 40) / 144));
      return outward(point, stationOffset * t * t * (3 - 2 * t));
    }
    const curvePoints = [[-4,420], [32,427], [68,434]];
    const terrain = {...base.terrain, features: [
      ...base.terrain.features
        .filter(feature => feature.shape !== "area" || feature.material !== "path")
        .map(feature => {
          if (feature.material === "platformPaving") return {...feature, points: feature.points.map(moveStation)};
          if (feature.material === "trackbed") return {...feature, points: feature.points
            .flatMap(point => point[0] === 104 ? [...curvePoints, point] : [point]).map(moveTrack)};
          return {...feature, points: feature.points.map(([x, y]) => x === -329 && y === -267 ? tower : [x, y])};
        }),
      ...paving,
    ]};
    const storefronts = new Map([
      ["新世界の角商店", [[-231,119], [-223,175,.99]]],
      ["横丁の居酒屋", [[-223,174], [-231,119,.8]]],
      ["新世界の串かつ店", [[-227,149], [-227.5,144,.99]]],
    ]);
    const props = base.props.map(prop => {
      if (prop.label.startsWith("恵美須町")) return {...prop, at: prop.at.map(moveStation)};
      if (prop.label === "阪堺線の軌道") return {...prop, at: prop.at.map(([x, y, scale]) => {
        const [x0, y0] = moveTrack([x - 18, y - 3.5]);
        const [x1, y1] = moveTrack([x + 18, y + 3.5]);
        return [...moveTrack([x, y]), scale, Math.round(Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI)];
      })};
      const move = storefronts.get(prop.label);
      if (!move) return prop;
      const [[fromX, fromY], to] = move;
      return {...prop, at: prop.at.map(([x, y, scale, angle]) =>
        Math.round(x) === fromX && Math.round(y) === fromY ? [...to, angle] : [x, y, scale, angle])};
    });

    return withJapanFortEntrance({...base, terrain, fort, fortScale, props},
      stairLanding * fortScale, stairSide * fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
