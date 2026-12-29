"use strict";

(() => {
  function roofCourses(x, y, eave, rise, halfWidth, halfDepth, ridgeAxis, hip) {
      return Array.from({length: rise + 1}, (_, layer) => {
        const height = layer / rise;
        const endSlope = 1 - hip * Math.min(1, height * 2.5);
        const roofSlope = 1 - height ** .79;
        const width = ridgeAxis === "x" ? halfWidth * endSlope : .85 + (halfWidth - .85) * roofSlope;
        const depth = ridgeAxis === "y" ? halfDepth * endSlope : .85 + (halfDepth - .85) * roofSlope;
        return `b ${x} ${y} ${eave + layer} ${width.toFixed(2)} ${depth.toFixed(2)} .68 .24 ${layer === 0 ? "umber" : "redTile"}`;
      });
    }

    function bastionedPlan(scale) {
      const turns = [0, 19, 24, 25, 47, 48, 53];
      const profiles = [
        [1, .865, .84, .816, .6, .67, .72],
        [1, .72, .69, .637, .8, .842, .865],
        [.975, .818, .792, .763, .825, .88, .846],
        [.835, .7, .615, .551, .551, .632, .695],
        [1, .822, .866, .852, .775, .842, .86],
      ];
      return profiles.flatMap((flank, point) => flank.map((radius, turn) => {
        const angle = (point * 72 + turns[turn] + 18) * Math.PI / 180;
        const along = 719 * Math.cos(angle) * radius * scale;
        const across = 490 * Math.sin(angle) * radius * scale - 24;
        return [Math.round(.777 * along - .629 * across), Math.round(.629 * along + .777 * across)];
      }));
    }

    const outerWalk = bastionedPlan(1.19);
    const rampart = bastionedPlan(.994);

    const baseField = ({
      id: 1,
      key: "hokkaido",
      prefecture: "北海道",
      name: "五稜郭",
      site: "函館市 特別史跡五稜郭跡",
      landmark: "箱館奉行所",
      description: "星形の水堀に囲まれた郭内に、瓦屋根と太鼓櫓を持つ箱館奉行所が立つ。南西の入口では二つの木橋が郭外の半月堡を結ぶ。",
      sources: [
        ["函館市 特別史跡五稜郭跡", "https://www.city.hakodate.hokkaido.jp/docs/2014011601161/"],
        ["函館市 五稜郭内の建物と遺構", "https://www.city.hakodate.hokkaido.jp/docs/2014012100380/"],
        ["函館市 箱館奉行所復元建物の工事概要", "https://www.city.hakodate.hokkaido.jp/docs/2014011700789/"],
        ["箱館奉行所 奉行所見学コース・館内平面図", "https://hakodate-bugyosho.jp/guide/"],
        ["五稜郭タワー 五稜星の夢イルミネーション", "https://www.goryokaku-tower.co.jp/eventtopics/20250927-10789/"],
        ["福岡大学 木橋資料館 一の橋・二の橋", "https://tbl.tec.fukuoka-u.ac.jp/bridge/01hakodate_goryokaku/index.html"],
        ["函館市住宅都市施設公社 五稜郭公園リーフレット", "https://www.hakodate-jts-kosya.jp/cms/wp-content/uploads/2024/04/e59ab65881a0ae89d07928e87e309f15.pdf"],
        ["函館市公式観光情報 はこぶら 五稜郭の稜堡と半月堡", "https://www.hakobura.jp/features/146"],
        ["函館市住宅都市施設公社 五稜郭公園 園内の風景", "https://www.hakodate-jts-kosya.jp/park/goryokaku/scenery/"],
      ],
      terrain: {
        type: "snow",
        base: "land",
        colors: {
          ground: "#d5e2e2", water: "#4b7795", rock: "#7f8fa3", plant: "#a3b2ad", path: "#baafad", sky: "#9daebf",
          moatIce: "#6395af", glacis: "#c2d1d9", rampart: "#aabdc0", snowyBank: "#e8ede9",
          courtyard: "#dce8e5", bridgeDeck: "#c0aaa1", slopeWalk: "#bac9d2", parkSnow: "#d8e3e5",
        },
        forms: [],
        features: [
          {shape: "area", points: [[-753, 334], [-637, 318], [-521, 351], [-435, 421], [-417, 513], [-479, 631], [-680, 697], [-785, 597]], material: "parkSnow", level: 35, edge: 12},
          {shape: "line", points: [[-838, 594], [-674, 567], [-543, 537], [-439, 480], [-377, 456], [-260, 458], [-138, 491], [-38, 554], [12, 626], [41, 651]], width: 12, material: "slopeWalk", level: 35, edge: 5},
          // 郭内に10レーンが収まるよう、稜堡の折れを保って堀と土塁を重ねる。
          {shape: "area", points: bastionedPlan(1.24), material: "glacis", level: 37, edge: 7},
          {shape: "line", points: [...outerWalk, outerWalk[0]], width: 6, material: "slopeWalk", level: 37, edge: 2},
          {shape: "area", points: bastionedPlan(1.168), material: "rock", level: 31, edge: 7},
          {shape: "area", points: [[-46, 341], [175, 455], [177, 525], [111, 595], [43, 625], [-28, 566], [-58, 450]], material: "rock", level: 31, edge: 8},
          {shape: "area", points: [[-38, 347], [166, 460], [166, 521], [104, 588], [44, 617], [-22, 562], [-49, 451]], material: "water", level: 25, edge: 6},
          {shape: "area", points: bastionedPlan(1.147), material: "water", level: 25, edge: 5},
          {shape: "area", points: bastionedPlan(1.094), material: "moatIce", level: 25, edge: 6},
          {shape: "area", points: bastionedPlan(1.016), material: "rock", level: 30, edge: 5},
          {shape: "area", points: bastionedPlan(1), material: "rampart", level: 37, edge: 7},
          {shape: "ridge", points: [...rampart, rampart[0]], width: 13, material: "snowyBank", level: 48, edge: 4},
          {shape: "area", points: bastionedPlan(.962), material: "courtyard", level: 35, edge: 10},
          {shape: "line", points: [[-377, -307], [-327, -263], [-193, -164], [-58, -74], [77, 25], [219, 131], [343, 271], [418, 432]], width: 17, material: "path", level: 35, edge: 5},
          {shape: "line", points: [[-408, 140], [-318, 102], [-198, 29], [-49, -19], [87, -122], [193, -226], [217, -301]], width: 8, material: "slopeWalk", level: 35, edge: 3},
          {shape: "line", points: [[95, 389], [111, 312], [212, 111]], width: 11, material: "path", level: 35, edge: 3},
          // 半月堡は南西の凹部の外に浮かび、一の橋・二の橋でつながる。
          {shape: "area", points: [[-4, 499], [144, 525], [105, 564], [53, 597], [12, 557]], material: "rock", level: 35, edge: 6},
          {shape: "area", points: [[11, 507], [129, 528], [98, 558], [55, 582], [25, 552]], material: "snowyBank", level: 40, edge: 5},
          {shape: "line", points: [[94, 386], [74, 527]], width: 8, material: "bridgeDeck", level: 38, edge: 2},
          {shape: "line", points: [[57, 563], [42, 650]], width: 8, material: "bridgeDeck", level: 38, edge: 2},
        ],
      },
      fort: [
        // 正面の棟と左右の部屋が中庭を囲み、大広間側が奥に張り出す。
        "b 0 14 .8 25.6 12.4 .8 .3 steel",
        "b -18 -6 .8 7.6 19.5 .8 .3 slate",
        "b 17 -9 .8 9.6 22.5 .8 .3 slate",
        "b -.6 -20 .8 15.5 4.5 .8 .3 slate",
        "b 0 14 4.1 24.7 11.6 2.9 .42 deep",
        "b -18 -6 4.1 7 19 2.9 .42 deep",
        "b 17 -9 4.1 8.9 22 2.9 .42 deep",
        "b -.6 -20 3.9 15 4 2.7 .35 deep",
        "b 0 25.8 5.2 24.6 .8 1 .2 tan",
        "l -24 26.4 3.5 24 26.4 3.5 .62 ink",
        ...[-23, -19, -15, -11, -7, -3, 1, 5, 9, 13, 17, 21, 24].flatMap(x => [
          `l ${x} 26.1 1.4 ${x} 26.1 6.4 .66 wood`,
          `b ${x + 1.4} 26.2 5.4 .7 .48 .75 .15 tea`,
        ]),
        ...[-27, -22, -17, -12, -7, -2, 3, 8, 13, 18].flatMap(y => [
          `a 25 ${y} 1.6 25 ${y} 6.3 .65 wood`,
          `a 25 ${y} 4.5 25 ${y + 2.6} 4.5 .77 tan`,
        ]),
        "b -10.8 -7 4.3 .65 8.7 1.1 .25 tea",
        "b 8.5 -7 4.3 .65 8.7 1.1 .25 tea",
        "b -.6 -16.1 4.3 9 .65 1.1 .2 tea",
        // 主屋根は左右の棟より高く、太鼓櫓は主屋根の棟から立ち上がる。
        ...roofCourses(-18, -6, 6, 4, 8.6, 21, "y", .075),
        ...roofCourses(17, -9, 6, 5, 11, 24, "y", .08),
        ...roofCourses(-.6, -20, 6, 3, 16, 5.3, "x", .06),
        ...roofCourses(0, 14, 6, 10, 27.4, 14.2, "x", .095),
        "l -24 14 16.3 24 14 16.3 .68 deep",
        "l -18 -24 10.2 -18 8 10.2 .57 deep",
        "l 17 -30 11.2 17 8 11.2 .63 deep",
        "l -23 28 6.8 -23 20.6 11 .63 deep", "l 23 28 6.8 23 20.6 11 .63 deep",
        "l -26 22 7.8 -26 12 15 .52 wood",
        "l 25.7 22 7.8 25.7 12 15 .52 wood",
        "l -24 26.8 7.2 -16 26.8 7.2 .54 steel",
        "l 15 25.6 8.1 23 25.6 8.1 .53 steel",
        "l 18 -30 10.7 18 -24 10.7 .47 ash",
        // 西面の式台玄関と、左に並ぶ内玄関。
        "b 4 29.7 1.1 8.8 4.3 1.1 .4 ash",
        "b 4 32 1.9 6.9 2 .55 .25 ash",
        "b 4 29.4 3.8 6.1 .72 2.15 .23 ink",
        "l -2.5 32 2 -2.5 32 6.6 .75 tea",
        "l 10.5 32 2 10.5 32 6.6 .75 tea",
        "b 4 30.5 6.3 10.3 3.5 .65 .3 deep",
        "b 4 31.5 6.9 9.2 2.6 .59 .23 tea",
        ...roofCourses(4, 26.5, 8, 5, 10, 4.8, "y", .02),
        ...[0, 1, 2, 3, 4].map(row => `b 4 31 ${8 + row} ${7.5 - row * 1.64} .75 .58 .15 ${row > 1 ? "iv" : "tan"}`),
        "l -5 31.1 8 4 31.1 13.1 .78 tea", "l 13 31.1 8 4 31.1 13.1 .78 tea",
        "b 4 31.8 8.4 6.7 .57 .64 .08 wood", "l 4 31.6 9 4 31.6 12.1 .61 deep",
        "b -15.4 29.3 .8 6.3 3.6 .8 .35 ash",
        "b -15.4 27.2 3.7 4.2 .85 2.2 .22 ink",
        "l -20.1 31.2 1.3 -20.1 31.2 5.5 .58 wood", "l -10.7 31.2 1.3 -10.7 31.2 5.5 .58 wood",
        "b -15.4 29.2 5.8 6.4 3.2 .62 .25 deep",
        ...roofCourses(-15.4, 26, 6, 3, 6.8, 4.1, "y", .03),
        ...[0, 1, 2].map(row => `b -15.4 30.1 ${6.5 + row} ${4.8 - row * 1.62} .67 .55 .13 wood`),
        "l -21 30.5 6.5 -15.4 30.5 8.8 .62 tea", "l -9.8 30.5 6.5 -15.4 30.5 8.8 .62 tea",
        // 太鼓櫓は棟から出る板囲い、窓のある望楼、銅板の傘屋根で構成する。
        "b -2.8 11 16.1 3.2 3.3 3.6 .38 ink",
        "b -2.8 11 19.1 4.2 3.9 .62 .35 deep",
        "b -2.8 11 20.9 2.95 2.65 1.8 .27 iv",
        "b -2.8 13.65 21.2 2.24 .64 1.2 .18 ink",
        "b -5.7 11 21.2 .62 1.94 1.11 .16 ink",
        "l -2.8 14.1 19.9 -2.8 14.1 22.6 .64 tea",
        "l -6 11 20.1 -6 11 22.5 .55 wood",
        "b -2.8 11 22.9 4.6 3.9 .69 .36 ink",
        "b -2.8 11 23.8 3.8 3.1 .68 .29 moss",
        "b -2.8 11 24.7 2.78 2.15 .62 .26 deep",
        "b -2.8 11 25.55 1.73 1.03 .58 .21 deep",
        "e -2.8 11 26.6 1.04 .82 .72 tea",
      ],
      fortScale: 2.27,
      props: [
        {
          label: "半月堡と木橋",
          parts: [
            "b 0 0 1 5 29 1 0 tea", "a 5 -28 6 5 28 6 1 wood",
            ...[-28, -21, -14, -7, 0, 7, 14, 21, 28].map(y => `a 5 ${y} 0 5 ${y} 6 1 wood`),
            "a 5 -28 3 5 28 3 .8 tan",
          ],
          at: [[84, 457, 1.45, 8.1], [50, 607, 1.32, 9.8]],
        },
        {
          label: "はね出しの石垣",
          parts: [
            "b 0 0 3 20 6 3 .4 slate", "b 0 -1 7 20 5 3 .3 slate",
            "b 0 -2 12 20 4 3 .3 steel", "b 0 0 15 21 5 1.2 .4 ash",
            "b 0 -1 17 19 3 1.3 .7 foam",
            ...[-16, -8, 0, 8, 16].flatMap(x => [
              `b ${x} 6 3 .6 .6 2.3 0 deep`, `b ${x + 3} 4 8 .6 .6 2.3 0 deep`,
            ]),
            "b -15 2 15 2.1 2.1 .7 .3 gold", "b 15 2 15 2.1 2.1 .7 .3 gold",
          ],
          at: [],
          span: 42,
          runs: [
            [[-323, 93], [-315, 162], [-299, 224]],
            [[134, 423], [176, 452], [221, 464]],
            [[282, -178], [329, -165], [368, -147]],
          ],
        },
        {
          label: "雪の桜並木",
          parts: [
            "b 0 0 1 6 5 1 1 foam", "l 0 0 1 -2 0 21 2.7 wood",
            "l -1 0 10 -12 3 21 1.65 wood", "l -12 3 21 -15 5 31 .9 tea",
            "l -11 3 21 -19 5 25 .8 tea", "l -2 0 15 11 3 25 1.75 wood",
            "l 11 3 25 17 1 33 1 tea", "l 11 3 25 21 7 26 .8 wood",
            "l -3 0 17 -7 -8 29 1.25 wood", "l -7 -8 29 -13 -8 35 .7 tea",
            "l -2 0 21 3 -1 33 1.1 tea", "l 3 -1 33 2 1 39 .75 wood",
            "l -11 3 22 -16 5 27 1.15 foam", "l 10 3 26 17 2 31 1.05 foam",
            "l -5 -5 26 -9 -8 32 .9 iv", "e 3 0 34 2.7 2 1.4 foam",
          ],
          at: [
            [-304, 173, .86, 19], [-286, 203, 1.08, 91], [-280, 239, .94, 218],
            [-267, 277, 1.19, 157], [-247, 315, 1.04, 29], [-208, 325, .92, 303],
            [-172, 323, 1.17, 23], [-129, 302, 1.02, 127], [-91, 289, .88, 17],
            [-57, 273, .99, 249], [12, 301, .88, 94], [45, 330, 1.08, 331],
            [247, 437, .91, 189], [293, 443, 1.13, 82], [337, 452, .97, 342],
            [388, 453, 1.18, 55], [426, 403, .83, 194], [464, 354, 1.04, 228],
            [-143, -399, .91, 18], [-103, -424, 1.18, 138], [-62, -442, .91, 28],
            [-23, -418, 1.13, 208], [19, -389, .98, 71], [59, -349, .88, 337],
            [173, -198, 1.08, 217], [211, -162, .88, 323], [240, -148, 1.12, 186],
            [367, -130, .89, 61], [421, -102, 1.08, 120], [469, -78, .97, 316],
            [-636, 376, 1.23, 91], [-603, 401, .97, 49], [-561, 421, 1.19, 254], [-534, 457, .89, 160],
            [-504, 484, 1.13, 187], [-483, 518, 1.25, 53], [-554, 572, 1.17, 173], [-600, 582, 1.21, 25],
          ],
        },
        {
          label: "堀外の桜の若木",
          parts: [
            "l 0 0 0 1 0 21 1.6 wood", "l 1 0 10 -8 2 21 1.1 tea",
            "l -8 2 21 -12 4 25 .65 tea", "l 1 0 10 7 5 18 1.2 wood",
            "l 7 5 18 12 6 25 .65 wood", "l 1 0 17 4 -6 28 .7 tea",
            "l -6 2 20 -10 3 23 .8 foam", "l 5 3 18 9 5 22 .85 foam",
          ],
          at: [
            [-539, -202, .85, 51], [-520, -161, 1.08, 204], [-488, -131, .75, 123],
            [-392, 240, 1.14, 73], [-385, 282, .99, 218], [-373, 321, .8, 68],
            [-305, 420, 1.1, 156], [-249, 433, .83, 217], [-192, 419, 1.06, 59],
            [168, 605, 1.06, 217], [223, 610, .89, 85], [283, 623, 1.16, 143],
            [-638, 439, 1.12, 171], [-605, 469, 1.12, 91], [-586, 491, .93, 27], [-570, 523, .97, 218],
            [-492, 398, 1.03, 54], [-455, 411, .87, 15], [-430, 444, 1.07, 290],
          ],
        },
        {
          label: "兵糧庫",
          parts: [
            "b 0 0 3 14 9 3 .6 slate", "b 0 0 10 13 8 6 .6 iv",
            "b 0 7 7 13 1.5 3 .3 wood", "b 0 9 9 3 1.7 5 .6 deep",
            "b 0 10 9 2 1 3.8 .3 wood", "b 0 0 16 15 10 1.5 .6 deep",
            "b 0 0 19 13 8 1.8 .6 slate", "b 0 0 22 13 5 1.7 .6 slate",
            "b 0 -2 24 12 2.8 1.5 .6 foam", "b 0 11 2 4 4 2 .6 ash",
            "b 0 10 14 5 3 1 .5 slate", "a 4 12 3 4 12 14 .65 wood",
          ],
          at: [[-255, 133, 1.2, 19]],
        },
        {
          label: "板庫",
          parts: [
            "b 0 0 2 14 8 2 .6 slate", "b 0 0 8 13 7 6 .6 wood",
            "b 0 7 8 12 .65 5.4 .23 deep", "b 3 8 8 4.2 1.2 5.2 .3 tea",
            ...[-10, -6, -2, 2, 6, 10].map(x => `l ${x} 8 3 ${x} 8 13 .55 tea`),
            "b 0 0 14 14 9 1 .5 ink", "b 0 0 16 13 7 1.2 .4 slate",
            "b 0 0 18 13 5 1.1 .4 slate", "b 0 0 20 12 3 1.1 .5 deep",
            "b -3 -1 21 9 2 1 .6 foam", "b 3 9 2 5.5 3 1 .4 ash",
          ],
          at: [[-213, 148, 1.08, 19]],
        },
        {
          label: "土蔵",
          parts: [
            "b 0 0 2 12 9 2 .6 slate", "b 0 0 11 11 8 9 .5 iv",
            "b 0 8 6 11 1.2 4 .4 deep", "b 1 8 9 2.5 1.8 6 .25 wood",
            "b 4 8 16 2.5 1 1.4 .25 deep", "b 0 0 20 13 10 1.4 .5 ink",
            "b 0 0 23 12 7 1.5 .4 slate", "b 0 0 25 11 4.8 1 .4 deep",
            "b 2 -2 27 8 3 1.05 .5 foam", "b 1 9 2 3.7 3 1.2 .5 ash",
          ],
          at: [[-176, 161, 1.03, 19]],
        },
        {
          label: "外周園路のベンチと雪の低木",
          parts: [
            "a 8 0 0 8 0 5 1 slate", "b 0 0 5 10 3.2 .8 .4 wood", "b 0 0 6 10 3.2 .7 .4 foam",
            "b 0 -2.8 8 10 .8 1 .4 wood", "e 11 -4 2 5 4.5 2.2 moss", "e 12 -3.8 4.2 5 3.7 1.7 foam",
          ],
          at: [[-644, 522, 1.19, -22], [-541, 507, 1.13, -28], [-446, 462, 1.11, -21], [-329, 447, 1, 2], [-198, 463, 1.07, 15]],
        },
        {
          label: "二の橋そばの藤棚",
          parts: [
            "a 20 -6 0 20 -6 15 .85 wood", "a 20 6 0 20 6 15 .85 wood",
            "l -22 -6 15 22 -6 15 1.15 tea", "l -22 6 15 22 6 15 1.15 tea",
            ...[-21, -14, -7, 0, 7, 14, 21].map(x => `b ${x} 0 16 .78 8 1 .35 wood`),
            "l -20 6 4 -15 5 15 1 tea", "l -17 5 16 -7 -3 17 .85 tea", "l -8 -3 17 4 1 16 .7 wood",
            "b -6 -6 16.8 13 1.9 .7 .3 foam", "b 13 .5 17 6 4 .7 .3 foam",
          ],
          at: [[126, 387, 1.06, 39]],
        },
      ],
    });

  const finalField = (base => {
    // 園内案内図をもとにした稜堡と堀の輪郭。
    const bastions = [
      [172, -505], [203, -457], [277, -216], [302, -137], [350, -84],
      [562, 148], [590, 193], [578, 244], [324, 411], [283, 480],
      [157, 598], [125, 620], [73, 589], [-156, 319], [-295, 277],
      [-553, 218], [-591, 187], [-593, 141], [-540, -48], [-530, -153],
      [-564, -443], [-555, -492], [-526, -505], [-436, -503], [-224, -480],
      [-104, -389], [-58, -394], [89, -502],
    ];
    const perimeter = size => bastions.map(([side, depth]) => [
      Math.round((side + 20) * size - 20), Math.round((depth + 5) * size - 5),
    ]);
    const closed = points => [...points, points[0]];
    const byName = label => base.props.find(prop => prop.label === label);
    const halfMoon = [[-601, -201], [-559, -135], [-633, -148]];

    return withJapanFortEntrance({
      ...base,
      site: "函館市 特別史跡五稜郭跡（郭内の広場と南西の正面口）",
      description: "雪をかぶった五つの稜堡を、ひと続きの水堀が囲む。郭内には瓦屋根と太鼓櫓を持つ箱館奉行所が立ち、南西の半月堡へ二つの木橋が架かる。",
      terrain: {
        ...base.terrain,
        colors: {
          ...base.terrain.colors,
          water: "#527d94", rock: "#7a8d9a", rampart: "#a4b1ad", snowyBank: "#e3e9de",
          courtyard: "#cfdcda", path: "#bdafa7", slopeWalk: "#b4c2ca",
        },
        features: [
          {shape: "line", points: closed(perimeter(1.095)), width: 7, material: "slopeWalk", level: 35, edge: 3},
          {shape: "line", points: [[-857, 249], [-741, 285], [-597, 312], [-482, 368], [-345, 451], [-258, 531], [-235, 696]], width: 9, material: "slopeWalk", level: 35, edge: 5},
          {shape: "area", points: [[-597, -226], [-553, -212], [-536, -157], [-558, -113], [-611, -94], [-648, -126], [-658, -165], [-647, -206]], material: "water", level: 28, edge: 5},
          {shape: "area", points: perimeter(1.073), material: "water", level: 28, edge: 5},
          {shape: "area", points: perimeter(.986), material: "rock", level: 32, edge: 4},
          {shape: "area", points: perimeter(.972), material: "rampart", level: 40, edge: 6},
          {shape: "ridge", points: closed(perimeter(.959)), width: 11, material: "snowyBank", level: 43, edge: 3},
          {shape: "area", points: perimeter(.943), material: "courtyard", level: 35, edge: 7},
          {shape: "area", points: halfMoon, material: "rock", level: 31, edge: 4},
          {shape: "area", points: [[-603, -192], [-568, -142], [-623, -150]], material: "snowyBank", level: 36, edge: 4},
          {shape: "line", points: [[-601, -174], [-592, -159], [-579, -149]], width: 4, material: "path", level: 35, edge: 2},
          {shape: "line", points: [[-676, -218], [-647, -204]], width: 6, material: "path", level: 35, edge: 3},
          {shape: "line", points: [[-512, -145], [-475, -154], [-433, -184], [-383, -224], [-329, -267], [-207, -168], [-100, -90], [10, -11], [139, 83], [253, 169], [334, 267]], width: 11, material: "path", level: 35, edge: 3},
          {shape: "line", points: [[-406, 113], [-343, 133], [-284, 145], [-210, 156], [-115, 131], [-38, 62], [10, -11], [62, -107], [117, -171], [164, -225]], width: 8, material: "slopeWalk", level: 35, edge: 3},
          {shape: "line", points: [[-104, 196], [-60, 228], [23, 228], [111, 198], [192, 187], [253, 169]], width: 5, material: "path", level: 35, edge: 3},
          {shape: "line", points: [[195, 377], [175, 426], [150, 499], [133, 534]], width: 5, material: "slopeWalk", level: 35, edge: 3},
        ],
      },
      props: [
        {
          label: "半月堡を結ぶ木橋",
          span: 52,
          parts: [
            "b 0 0 8 26 5 1.5 .42 tea", "l -26 -5 8 26 -5 8 .85 wood", "l -26 5 8 26 5 8 .85 wood",
            "l -26 5 14 26 5 14 .8 tea", "l -26 -5 14 26 -5 14 .8 tea",
            ...[-25, -17, -8, 0, 8, 17, 25].flatMap(x => [
              `l ${x} -5 8 ${x} -5 14 .7 wood`, `l ${x} 5 8 ${x} 5 14 .7 wood`,
              `l ${x} -5 9 ${x} 5 9 .44 tan`,
            ]),
            ...[-18, 18].flatMap(x => [-3.8, 3.8].map(y => `l ${x} ${y} 1 ${x} ${y} 8 1 wood`)),
          ],
          runs: [[[-648, -204], [-601, -174]], [[-579, -149], [-512, -146]]],
        },
        {...byName("兵糧庫"), at: [[-342, 163, 1.2, 19]]},
        {...byName("板庫"), at: [[-295, 176, 1.08, 19]]},
        {...byName("土蔵"), at: [[-252, 181, 1.03, 19]]},
        {...byName("雪の桜並木"), at: [
          [-460, 146, 1.04, 19], [-422, 161, .9, 150], [-393, 204, 1.12, 218],
          [-348, 224, 1.18, 137], [-304, 238, .97, 36], [-246, 252, 1.14, 180],
          [-200, 247, .94, 120], [-156, 242, .87, 42], [-105, 262, 1.04, 272],
          [-72, 283, .94, 76], [-38, 318, .91, 248], [10, 359, .92, 61],
          [34, 407, 1.11, 145], [55, 454, .92, 336], [86, 488, 1.12, 55],
          [-153, -385, 1.12, 93], [-114, -351, .94, 15], [-76, -326, 1.03, 220],
          [-29, -337, 1.09, 253], [15, -357, .91, 329], [64, -370, 1.05, 38],
          [109, -375, 1.1, 111], [160, -334, .92, 315], [197, -299, .85, 74],
          [220, -248, 1.08, 30], [248, -208, .91, 182], [264, -171, 1.06, 141],
        ]},
        {...byName("堀外の桜の若木"), at: [
          [-639, 323, 1.15, 19], [-604, 350, .89, 70], [-567, 374, 1.28, 151],
          [-536, 411, 1.08, 14], [-501, 433, 1.12, 96], [-466, 459, 1.05, 218],
          [-432, 486, 1.15, 53], [-404, 520, 1.03, 169], [-342, 545, 1.17, 354], [-314, 590, .97, 63],
          [335, -337, 1.17, 104], [365, -312, .98, 218], [416, -291, 1.21, 89],
          [463, -250, 1.03, 310], [485, -202, 1.2, 112], [515, -153, 1.08, 44],
          [546, -109, 1.12, 128], [584, -58, .94, 312], [615, -15, 1.03, 179],
        ]},
        {...byName("外周園路のベンチと雪の低木"), at: [
          [-616, 307, .99, 23], [-537, 356, 1.06, 29], [-444, 401, 1.02, 26],
          [-324, 485, 1.02, 31], [-260, 578, 1.1, 76],
        ]},
      ],
    }, 79);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
