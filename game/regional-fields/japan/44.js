"use strict";

(() => {
  const bowedSupport = Array.from({length: 55}, (_, index) => {
      const z = index + 6;
      const x = 24 - 35 * (index / 54) ** 1.63;
      return `b ${x} -5 ${z} 3.2 7 1 0 slate;b ${x + 1} 2 ${z} 1.2 1 1 0 ash`;
    });
    function tiledRoof(x, y, base, width, depth, rise, insetX, insetY, tile) {
      return [
        `b ${x} ${y} ${base} ${width} ${depth} 1 0 deep`,
        ...Array.from({length: rise}, (_, step) => {
          const t = (step + 1) / rise;
          return `b ${x} ${y} ${base + step + 1} ${width - insetX * t} ${depth - insetY * t} 1 0 ${tile}`;
        }),
      ];
    }
    const coast = [[-960,-82],[-789,-135],[-661,-204],[-534,-306],[-426,-430],[-306,-514],
      [-180,-530],[-49,-506],[84,-461],[228,-391],[343,-312],[446,-226],[550,-109],
      [635,-48],[705,-55],[804,-30],[970,43]];
    const harukiRiver = [[-846,20],[-717,-25],[-602,-97],[-521,-214],[-445,-328],[-365,-412],
      [-283,-457],[-213,-483],[-154,-510],[-111,-549]];
    const sakaiRiver = [[-591,726],[-437,628],[-296,557],[-154,513],[-14,503],[120,491],
      [261,472],[373,419],[455,355],[543,265],[595,171],[616,80],[637,3],[651,-88]];
    const baseField = ({
      id: 44,
      key: "oita",
      prefecture: "大分県",
      name: "別府の湯けむり",
      site: "別府市・別府公園周辺と鉄輪温泉",
      landmark: "ビーコンプラザ グローバルタワー",
      description: "鶴見岳の麓の木立から別府湾へ向かって扇状地が開ける。石垣に沿う坂道には旅館や共同浴場が並び、家々の間から湯けむりが立つ。",
      sources: [
        ["別府市『別府の湯けむり景観』", "https://www.city.beppu.oita.jp/gakusyuu/bunkazai/yukemuri_keikan_index.html"],
        ["別府市『別府八湯ガイド』", "https://www.city.beppu.oita.jp/sangyou/onsen/detail1.html"],
        ["ビーコンプラザ『グローバルタワー』", "https://www.b-conplaza.jp/visiter/globaltower/"],
        ["大分県『別府の扇状地地形』", "https://www.pref.oita.jp/uploaded/attachment/2113914.pdf#page=5"],
        ["別府市『公共施設・共同温泉・文化財マップ』", "https://www.city.beppu.oita.jp/doc/seikatu/kyoudounomatidukuri/tiikikomyunithi/kyogikai/karute/04.pdf#page=2"],
        ["別府市『別府公園平面図』", "https://www.city.beppu.oita.jp/doc/sisetu/kouen_tyuusyajyou/01beppu_heimen.pdf#page=1"],
        ["別府市『別府の湯けむり景観保存計画』鉄輪の共同浴場と旅館", "https://www.city.beppu.oita.jp/doc/gakusyuu/bunkazai/yukemuri_keikan/03_05_1.pdf#page=10"],
        ["別府市『別府公園』季節の楽しみ方・樹木や草花等の紹介", "https://www.city.beppu.oita.jp/sisetu/kouen_tyuusyajyou/03kouen_03-01shokai.html"],
      ],
      terrain: {
        type: "coast",
        base: "land",
        colors: {ground: "#b29e85", water: "#437fa5", rock: "#78726a", plant: "#66835b", path: "#cbbbae",
          sky: "#a8c2d2", fan: "#a89873", slope: "#899061", shoreGravel: "#c4b691",
          river: "#588d96", street: "#c3b2a0", tidal: "#588f9e", district: "#a28b7c",
          park: "#778b62", lawn: "#97a16d", embankment: "#aa9b82"},
        forms: [],
        features: [
          {shape: "area", points: [[-980,-31],[-740,25],[-543,90],[-371,172],[-248,235],[-77,301],
            [110,348],[277,344],[440,308],[593,237],[737,166],[861,121],[980,134],[980,900],[-980,900]],
            material: "fan", level: 47, edge: 54},
          {shape: "area", points: [[-980,64],[-749,136],[-595,216],[-429,325],[-321,403],[-213,482],
            [-78,559],[50,610],[205,652],[282,728],[202,900],[-980,900]],
            material: "slope", level: 65, edge: 55},
          {shape: "ridge", points: [[-970,306],[-781,336],[-659,382],[-599,413],[-531,432],[-445,473],
            [-332,535],[-191,645],[-111,744]], width: 137, material: "plant", level: 119, edge: 34},
          {shape: "ridge", points: [[-810,453],[-669,411],[-602,363],[-548,300],[-468,277],[-364,291]],
            width: 74, material: "plant", level: 128, edge: 22},
          {shape: "area", points: [[-987,-890],[987,-890],[987,112],...coast.map(([x,y]) => [x, y + 58]).reverse(),[-987,-33]],
            material: "shoreGravel", level: 18, edge: 28},
          {shape: "area", points: [[-987,-890],[987,-890],[987,70],...coast.slice().reverse(),[-987,-92]],
            material: "tidal", level: 1, edge: 17},
          {shape: "area", points: [[-987,-890],[987,-890],[987,47],...coast.map(([x,y]) => [x, y - 42]).reverse(),[-987,-134]],
            material: "water", level: 0, edge: 25},
          {shape: "line", points: harukiRiver.slice(0, -1), width: 34, material: "plant", level: 28, edge: 10},
          {shape: "line", points: harukiRiver.slice(0, -1), width: 18, material: "river", level: 17, edge: 4},
          {shape: "line", points: harukiRiver.slice(-3), width: 16, material: "tidal", level: 4, edge: 6},
          {shape: "line", points: sakaiRiver.slice(0, -1), width: 50, material: "plant", level: 25, edge: 15},
          {shape: "line", points: sakaiRiver.slice(0, -1), width: 38, material: "shoreGravel", level: 18, edge: 7},
          {shape: "line", points: sakaiRiver.slice(0, -1), width: 29, material: "river", level: 12, edge: 5},
          {shape: "line", points: [[633,25],[645,-31],[651,-88]], width: 21, material: "tidal", level: 4, edge: 8},
          {shape: "area", points: [[-337,-209],[-260,-237],[-193,-224],[-124,-185],[-73,-134],[-82,-76],
            [-124,-41],[-209,-68],[-277,-101],[-309,-152]], material: "park", level: 35, edge: 26},
          {shape: "area", points: [[-253,-181],[-184,-183],[-117,-143],[-108,-111],[-155,-88],[-210,-122]],
            material: "lawn", level: 35, edge: 16},
          {shape: "line", points: [[-290,-197],[-268,-177],[-251,-153],[-236,-118],[-209,-96],[-182,-77]],
            width: 6, material: "path", level: 35, edge: 3},
          {shape: "area", points: [[-64,-182],[11,-193],[99,-163],[175,-126],[169,-71],[96,-40],
            [24,-73],[-26,-104]], material: "district", level: 35, edge: 18},
          {shape: "area", points: [[126,-253],[194,-275],[271,-246],[323,-204],[318,-169],[245,-156],
            [166,-187]], material: "district", level: 35, edge: 14},
          {shape: "area", points: [[223,-80],[271,-82],[326,-47],[377,-11],[410,27],[372,71],[308,42],
            [269,13]], material: "district", level: 35, edge: 14},
          {shape: "area", points: [[-363,113],[-278,127],[-189,146],[-111,192],[-148,241],[-223,233],
            [-300,208],[-370,172]], material: "embankment", level: 46, edge: 25},
          {shape: "line", points: [[-510,168],[-422,161],[-333,174],[-239,187],[-134,200],[-13,223],
            [115,248],[244,255],[361,230],[483,164],[559,89],[597,21]],
            width: 11, material: "street", level: 43, edge: 4},
          {shape: "line", points: [[-206,-289],[-93,-244],[19,-212],[125,-175],[229,-140],[323,-101],
            [413,-46],[478,7],[526,58]], width: 9, material: "street", level: 35, edge: 4},
          {shape: "line", points: [[-44,221],[-13,151],[48,97],[115,34],[173,-29],[205,-89],[229,-140]],
            width: 7, material: "path", level: 35, edge: 3},
          {shape: "line", points: [[221,255],[229,166],[256,94],[285,30],[313,-40],[323,-101]],
            width: 6, material: "path", level: 38, edge: 3},
          {shape: "line", points: [[3,124],[-27,64],[-54,20],[-86,-4],[-128,-41]],
            width: 6, material: "street", level: 35, edge: 3},
          {shape: "line", points: [[36,-199],[41,-151],[67,-94],[100,-47],[141,-11]],
            width: 5, material: "street", level: 35, edge: 2},
        ],
      },
      fort: [
        "b 1 -1 2 29 17 2 1 slate", "b 1 -1 5 27 16 1 1 ash",
        "b -6 13 6 13 6 4 1 steel", "b -6 19 7 7 1 4 0 deep", "b -6 20 7 4 1 3.2 0 sky",
        "b -6 20 11 8 3 1 0 foam", "b -6 24 1 9 6 1 0 ash", "b -6 20 3 9 6 1 0 steel",
        "l -10 -3 5 -10 -3 55 2.85 iv", "l -2 -3 5 -2 -3 57 2.8 foam",
        ...[14, 21, 28, 35, 42, 49].map(z => `l -10 -3 ${z} -2 -3 ${z} 1.15 steel`),
        "b 24 -5 9 6 9 5 1 ash", ...bowedSupport,
        "b -6 0 46 11 8 1.2 0 slate", "b -6 0 48 10 8 1 0 steel",
        "b -6 1 51 9 7.5 3 0 sky", "b -6 8 52 8 1 2.1 0 ice", "b -6 1 54 10 8 1 0 foam",
        ...[-14, -10, -6, -2, 2].map(x => `l ${x} 9 49 ${x} 9 54 .82 ash`),
        "l 3 -5 49 3 -5 54 .9 ash", "l 3 0 49 3 0 54 .9 ash",
        "b -6 3 49 10 6 .8 0 deep", "b -6 9 54 10 .8 .7 0 iv",
      ],
      props: [
        {
          label: "地獄釜",
          parts: [
            "e 0 0 2 10 9 3 slate", "t 0 0 2 6 8.5 7.5 1 ash", "e 0 0 8.5 8.4 8.4 2 slate",
            "e 0 0 9.7 5.6 5.6 .9 deep", "b 6 -1 10 3 4 1 1 tan", "l 5 -2 11 8 -2 11 .9 tea",
          ],
          motion: {type: "steam", height: 10},
          at: [[-407, 133, 1.12, 19], [-323, 196, .92, 178], [-214, 211, .97, 205],
            [-63, 358, 1.2, 54], [122, 402, 1.02, 202], [182, -216, 1.04, 20],
            [299, -117, .88, 214], [433, -60, 1.12, 113], [504, 14, .94, 245]],
        },
        {
          label: "鉄輪の共同浴場",
          parts: [
            "b 0 -1 2 24 14 2 1 slate", "b -6 -2 8 16 11 6 0 iv", "b 16 -4 7 8 9 5 0 tea",
            "b -6 9 5 16 1 3 0 wood", "b -8 10 8 6 1.5 6 0 ink", "b -8 11 11 6 1.5 2 0 sky",
            "b 6 10 10 3.5 1 2.5 0 tea", "b -8 12 2 8 4 1.3 0 ash",
            ...tiledRoof(16, -4, 12, 11, 11, 6, 9.5, 0, "deep"),
            ...tiledRoof(-6, -2, 14, 20, 14, 9, 6, 12.5, "slate"),
            ...tiledRoof(-8, 11, 12, 8, 6, 5, 6.5, 0, "deep"),
          ],
          at: [[-255, 127, 1.29, 354]],
        },
        {
          label: "熱の湯の共同浴場",
          parts: [
            "b 0 -2 2 20 13 2 0 slate", "b -2 -2 14 17 12 12 0 tan", "b -2 -2 25 18 13 1.5 0 ash",
            "b -2 -2 27 16 11 1 0 slate", "b -2 11 7 5 1 5 0 deep", "b -2 12 14 8 4 1.4 0 tea",
            "b -2 12 16 4.5 1 1.5 0 iv", "b -2 12 2 6 4 1 0 ash",
            ...[-13, -5, 4, 12].map(x => `b ${x} 11 21 3.2 1 2.7 0 deep`),
            "b -14 11 8 3.5 1 2.8 0 steel", "b 10 11 8 3.5 1 2.8 0 steel",
            "b 19 0 18 4 4 1 0 ash", "l 19 11 3 19 0 18 2.2 slate", "l 21 11 7 21 0 22 .9 steel",
          ],
          at: [[398, -96, 1.18, 37]],
        },
        {
          label: "貸間の木造旅館",
          parts: [
            "b 0 -2 2 18 12 2 0 slate", "b 0 -2 10 17 11 7 0 wood", "b 0 -2 22 16 10 6 0 iv",
            "b 0 -2 17 17 11 1 0 deep", "b 0 10 10 14 1 3.5 0 ink", "b 0 9 22 14 1 3.5 0 deep",
            "b 0 -13 23 12 1 2.6 0 tea", "b 17 -2 23 1 7 2.6 0 tea",
            ...[-11, -3, 5, 13].map(x => `b ${x} 10 23 1.2 1.2 4 0 tea;b ${x} 11 10 1.15 1 5 0 tan`),
            ...tiledRoof(0, -2, 28, 19, 14, 8, 6, 12.5, "steel"),
            "b -7 12 6 6 4 4 0 wood", "b -7 16 6 3.5 1 4 0 deep", "b -7 16 2 5 3 1 0 ash",
            ...tiledRoof(-7, 12, 11, 8, 7, 5, 6.5, 0, "slate"),
          ],
          at: [[-351, 132, 1.06, 349], [-192, 248, 1.05, 169], [153, -240, 1.02, 18],
            [485, 35, .92, 223], [-46, -369, 1.19, 28], [302, -220, 1.11, 190],
            [465, 415, 1.25, 306], [548, 349, 1.18, 29]],
        },
        {
          label: "切妻の平屋",
          parts: [
            "b 0 0 2 10 14 2 0 slate", "b 0 0 8 9 13 6 0 tan", "b 0 13 5 9 1 3 0 tea",
            "b 0 14 7 3.5 1 5 0 deep", "k 5 14 10 2 1.4 2.2 ash", "b -9 -4 8 1 4 2.6 0 deep",
            ...tiledRoof(0, 0, 13, 12, 15, 9, 10.5, 0, "clay"),
            "b 0 16 11 7 3 1 0 wood", "b 0 17 2 5 3 1.2 0 ash",
          ],
          at: [[-482, 197, .94, 190], [-207, 115, .96, 10], [-142, 334, 1, 200],
            [283, -159, 1.01, 24], [469, -31, .9, 219], [-95, -340, .96, 24], [11, -316, .93, 102],
            [169, -314, 1.07, 30], [358, -182, 1.04, 220], [494, 366, .99, 316], [586, 313, .9, 302]],
        },
        {
          label: "板張りの商店",
          parts: [
            "b 0 -2 2 13 11 2 1 deep", "b 0 -2 9 12 10 7 0 tea", "b 0 -5 16 11 7 3 0 wood",
            "b 0 9 7 10 1 4 0 ink", "b -7 10 8 1.1 1 5 0 tan", "b 5 10 8 1.1 1 5 0 tan",
            "b 0 12 11 14 5 1.3 0 red", "b -9 14 8 2.2 1 2 0 iv", "b 0 12 2 11 4 1.5 0 slate",
            ...Array.from({length: 7}, (_, n) => `b 0 ${-2 - n} ${16 + n} 14 ${12 - n} 1 0 slate`),
            "b 0 -12 13 8 1 2 0 tan", "b 12 -4 10 1 4 2.5 0 deep",
          ],
          at: [[-314, 144, .9, 12], [-203, 154, .92, 352], [-93, 301, .87, 349],
            [96, 425, 1.05, 210], [226, -181, 1.02, 13], [412, -14, .92, 215],
            [-159, -397, 1, 9], [87, -295, .95, 12], [235, -235, 1.03, 205], [525, 390, 1.09, 203]],
        },
        {
          label: "軒の低い木造家屋",
          parts: [
            "b 0 0 2 16 9 2 1 slate", "b 0 -1 6.5 15 8 5.5 0 clay",
            "b 0 7 4 15 1 2.5 0 wood", "b -7 8 7 4 1 3.2 0 deep", "b 4 8 7 4 1 2.4 0 iv",
            "b -4 -9 7 5 1 2.1 0 deep", "b 10 8 2 5 3 1 0 ash",
            ...tiledRoof(0, -1, 12, 18, 10, 5, 2.5, 8.5, "deep"),
            "b -5 9 9 7 3 1 0 tan", "b -11 11 5 1 1 4 0 tea",
          ],
          at: [[-386, 211, 1.02, 207], [55, 358, 1.05, 62], [104, -212, .9, 17],
            [51, -375, 1.11, 12], [253, -240, .88, 22], [373, 458, 1.17, 337], [422, 429, 1.1, 315]],
        },
        {
          label: "坂の石垣に建つ湯治宿",
          parts: [
            "b -6 0 5 23 12 5 1 slate", "b -6 0 11 22 11 2 1 ash",
            "b -13 -2 20 14 9 10 0 wood", "b 10 -4 17 11 9 6 0 iv", "b 10 4 13 11 1 3 0 tea",
            "b -13 7 22 11 1 3.8 0 deep", "b -13 8 15 11 1 3 0 ink",
            "b -18 8 22 1 1 4.5 0 tan", "b -12 8 22 1 1 4.5 0 tan", "b -6 8 22 1 1 4.5 0 tan",
            ...tiledRoof(-13, -2, 30, 16, 11, 7, 2.5, 9.4, "slate"),
            ...tiledRoof(10, -4, 23, 13, 11, 6, 11, 0, "clay"),
            "b 7 10 3 6 6 3 0 slate", "b 7 7 7 6 5 1.9 0 ash", "b 7 5 10 6 4 1.2 0 steel",
          ],
          at: [[29, -337, 1.19, 200], [223, -286, 1.16, 30], [358, 484, 1.11, 303],
            [-237, 267, 1.08, 207]],
        },
        {
          label: "麓の松林",
          parts: [
            "l -7 1 0 -8 -1 24 2.4 wood", "l 6 1 0 9 -3 18 2 wood", "l -9 -1 12 -18 0 18 1.5 tea",
            "e -14 -1 21 9 7 4 moss", "e -6 -1 27 10 7 4 moss", "e -6 -2 29 6 6 2.8 moss",
            "e 9 -4 19 10 7 4 moss", "e 12 -4 21 6 5 2.2 lime", "e 6 1 17 8 6 3 moss",
            "e 4 6 3 12 6 3 moss",
          ],
          at: [[-621, 375, 1.16, 48], [-599, 421, 1.12, 239], [-554, 389, 1.27, 295],
            [-516, 417, 1.1, 33], [-573, 462, .94, 121], [-469, 417, .92, 147],
            [-482, 479, 1.07, 11], [-435, 469, 1.26, 68], [-409, 510, 1.07, 319],
            [-351, 528, 1.12, 200], [-368, 477, 1.16, 79], [-329, 495, .91, 255],
            [-170, -457, .94, 306], [-130, -472, 1.16, 207], [-108, -449, .91, 6],
            [-39, 444, 1.05, 358], [9, 447, .84, 78], [32, 570, 1.09, 145],
            [625, 315, 1.11, 141], [602, 269, 1.02, 49], [559, 315, .84, 318]],
        },
        {
          label: "斜面の低木",
          parts: ["e -7 0 6 10 8 6 moss", "e 4 -3 8 9 7 7 moss", "e 10 3 5 8 7 5 lime",
            "e -7 4 8 6 5 4 lime", "e 2 5 4 11 5 3 moss"],
          at: [[-640, 397, 1.09, 34], [-531, 455, 1.2, 302], [-503, 503, .96, 125],
            [-430, 549, 1.17, 158], [-356, 539, .99, 227], [-293, 610, 1.2, 155],
            [-197, 458, .94, 47], [-154, 477, 1.1, 14], [-100, 463, 1.12, 173],
            [435, 563, 1.07, 102], [474, 525, .91, 91], [510, 490, 1.09, 349],
            [586, 388, .9, 70], [627, 343, .82, 193], [630, 219, 1.1, 316]],
        },
        {
          label: "別府石の石垣",
          parts: [
            "b 0 0 2 20 5 2 0 deep", "b 0 -1 5 20 4 4 0 slate", "b 0 -1 9 20 4 1 0 steel",
            ...[-16, -8, 0, 8, 16].map((x, index) =>
              `b ${x} 4 3 3.6 1.6 1.7 .6 ${index % 2 ? "slate" : "steel"};b ${x} -5 4 3.6 1.2 2.6 .6 ${index % 2 ? "steel" : "slate"}`),
            ...[-12, -4, 4, 12].map((x, index) =>
              `b ${x} 3 7 3.7 1.4 1.4 .5 ${index % 2 ? "ash" : "steel"}`),
            "b -12 -3 10 5 1.8 .8 0 moss", "b 10 -2 10 4 1.6 .8 0 moss",
          ],
          span: 40,
          runs: [
            [[-369,186],[-332,191],[-286,201],[-255,223]],
            [[-181,278],[-147,292],[-116,302],[-83,319]],
            [[211,-157],[246,-145],[284,-130],[321,-109]],
            [[-141,-362],[-109,-349],[-81,-338],[-65,-320]],
            [[339,536],[381,510],[415,486],[438,453]],
          ],
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.61;
    const shifts = {
      "切妻の平屋": {"-207": [-222,145], "-95": [-58,-367]},
      "鉄輪の共同浴場": {"-255": [-257,138]},
      "板張りの商店": {"-203": [-195,184]},
      "軒の低い木造家屋": {55: [52,369]},
    };
    const props = base.props.map(prop => {
      const points = shifts[prop.label];
      if (points) return {...prop, at: prop.at.map(point => points[point[0]] ? [...points[point[0]], ...point.slice(2)] : point)};
      if (prop.label === "別府石の石垣") return {
        ...prop, runs: prop.runs.map(run => run[0][0] === -141 ? run.map(([x,y]) => [x,y-11]) : run),
      };
      return prop;
    });
    return withJapanFortEntrance({...base, fortScale, props}, 31*fortScale, -6*fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
