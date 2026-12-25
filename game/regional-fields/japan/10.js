"use strict";

(() => {
  const fort = [
      "b 0 0 2 33 18 2 0 slate",
      "b 0 0 17 32 16 13 0 red",
      "b 0 0 17 32 16.5 1 0 wood",
      "b 0 0 29 32 16.5 1 0 wood",
      "b 0 0 31 34 19 2 0 deep",
      "b 0 0 42 34 1.3 1.3 .5 deep",
      "b 0 24 1 10 6 1 0 ash",
      "b 0 21 3 10 5 1 0 iv",
    ];
    for (let height = 0; height < 10; height++) {
      fort.push(`b 0 0 ${32 + height} 34 ${18 - height * 1.7} 1 0 slate`);
    }
    for (const z of [7, 13, 20, 26]) {
      fort.push(`b 0 0 ${z} 32.2 16.2 .6 0 clay`);
    }
    for (const x of [-30, -22, -14, 14, 22, 30]) {
      fort.push(`b ${x} 0 16 1 16.6 12 0 wood`);
    }
    for (const x of [-26, -18, -10, 10, 18, 26]) {
      for (const y of [-16, 16]) {
        fort.push(
          `b ${x} ${y} 23 2.8 1 3.6 0 tan`,
          `b ${x} ${y * 1.06} 23 1.8 .7 2.7 0 deep`,
          `b ${x} ${y * 1.07} 23 .55 .7 2.7 0 steel`,
        );
      }
    }
    for (const x of [-25, -16, 16, 25]) {
      fort.push(
        `b ${x} 16 10 3.6 1.2 4.2 0 iv`,
        `b ${x} 17 10 2.5 1 3.1 0 deep`,
        `b ${x} 18 10 2.5 .6 .55 0 steel`,
      );
    }
    fort.push(
      "b 0 11 10 7.2 9 9 0 ink",
      "e 0 12 14 7.2 9 8.2 ink",
      "b 0 16 9 7 7 8 0 void",
      "e 0 18 14 7.2 8 8.2 void",
      "a 8.3 17 4 8.3 17 14 1.55 tan",
      "b 0 18 23 1.65 1.7 2.2 .25 iv",
    );
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * i / 8;
      const b = Math.PI * (i + 1) / 8;
      fort.push(`l ${8.4 * Math.cos(a)} 17 ${14 + 8.3 * Math.sin(a)} ${8.4 * Math.cos(b)} 17 ${14 + 8.3 * Math.sin(b)} 1.45 tan`);
    }

    const tank = [
      "t 0 0 0 3 19 19 1 tan", "t 0 0 3 8 17 17 1 slate",
      "t 0 0 7 5 14.4 14.4 1 void", "r 0 0 11 16 1.25 z steel",
    ];
    for (let i = 0; i < 12; i++) {
      const turn = Math.PI * i / 6;
      const x = Math.cos(turn) * 16.8;
      const y = Math.sin(turn) * 16.8;
      tank.push(`e ${x} ${y} 5 1 1 1 steel`, `e ${x} ${y} 9 1 1 1 steel`);
    }

    const kabura = [
      [-960, 86], [-690, 65], [-585, 84], [-514, 127], [-450, 173], [-352, 185],
      [-269, 228], [-171, 312], [-78, 372], [40, 414], [136, 473], [256, 507],
      [372, 505], [487, 478], [678, 449], [954, 420],
    ];
    function factoryPoint(u, v) {
      return [.777 * (u - 500) - .629 * v, .629 * (u - 500) + .777 * v];
    }
    function factoryLot(start, end, back, front, material) {
      const points = [[start, back], [end, back], [end, front], [start, front]].map(([u, v]) => factoryPoint(u, v));
      return {shape: "area", points, material, level: 35, edge: 8};
    }

    const reelingMill = [
      "b 0 0 2 33 14 2 0 slate", "b 0 0 10 32 12 7 0 clay",
      "b 0 0 17 33 15 1.4 0 deep", "b 0 0 26 29 2.3 3 0 wood",
      "b 0 12 6 4.4 1 5.2 0 deep", "b 0 15 1.5 5.5 3 1.5 0 ash",
    ];
    for (let rise = 0; rise < 9; rise++) {
      reelingMill.push(`b 0 0 ${18 + rise} 33 ${14.4 - rise * 1.46} 1 0 slate`);
    }
    for (const x of [-27, -18, -9, 9, 18, 27]) {
      for (const side of [-1, 1]) {
        const y = side * 12.2;
        reelingMill.push(
          `b ${x} ${y} 10 3.1 1.1 4.9 0 tan`,
          `b ${x} ${y + side} 10 2.35 .6 4.1 0 ink`,
          `b ${x} ${y + side * 1.3} 10 .5 .7 4.1 0 steel`,
          `b ${x} ${y + side * 1.3} 11 2.5 .7 .6 0 steel`,
          `b ${x} ${side * 2.3} 27.3 2.7 .7 .9 0 deep`,
        );
      }
    }
    reelingMill.push("b 0 0 29 30 3.5 1.5 0 deep", "b 0 0 31 30 1.6 1.25 0 slate");

    const brunaHouse = [
      "b 0 0 2 27 20 2 0 slate", "b 0 0 6 25 18 1.7 0 ash",
      "b 0 -2 13 21 12 7 0 iv", "b 0 12 12 4 1.2 5.6 0 deep",
      "b 0 21 2 7 5 2 0 ash", "b 0 19 5 7 4 1 0 iv",
      "b 0 0 21 28 20 1.4 0 deep",
    ];
    for (const x of [-24, -16, -8, 8, 16, 24]) {
      brunaHouse.push(`b ${x} 17 13 1 1 6.4 0 iv`);
      if (Math.abs(x) < 22) {
        brunaHouse.push(`b ${x} 10 14 3 1.05 4.2 0 wood`,
          `b ${x} 11 14 1.8 .65 3.3 0 sky`);
      }
    }
    for (const x of [-24, 24]) {
      for (const y of [-13, -4, 5]) brunaHouse.push(`b ${x} ${y} 13 1 1 6.4 0 iv`);
    }
    for (let rise = 0; rise < 10; rise++) {
      brunaHouse.push(`b 0 0 ${22 + rise} ${28 - 1.32 * rise} ${19 - 1.84 * rise} 1 0 slate`);
    }
    brunaHouse.push("b 0 0 32 16 1.4 1 0 deep");

    const baseField = ({
      id: 10,
      key: "gunma",
      prefecture: "群馬県",
      name: "鏑川と赤れんが",
      site: "富岡市・富岡製糸場と鏑川",
      landmark: "富岡製糸場 東置繭所",
      description: "鏑川の手前に砂利の河原と桑畑が広がる。川向こうの段丘には、要石を掲げた赤れんがの東置繭所、越屋根の繰糸所、白い首長館が並ぶ。",
      sources: [
        ["富岡市 富岡製糸場の建物", "https://www.tomioka-silk.jp/_tomioka-silk-mill/about/building.html"],
        ["富岡市 東置繭所とアーチの要石", "https://www.tomioka-silk.jp/_tomioka-silk-mill/point/"],
        ["富岡市 中高瀬観音山遺跡保存活用計画・自然的環境", "https://www.city.tomioka.lg.jp/www/contents/1617260931107/files/hozon_2-2.pdf#page=3"],
        ["富岡市 富岡製糸場周辺の景観計画区域図", "https://www.city.tomioka.lg.jp/www/contents/1524804269677/files/tomioka_tebiki.pdf#page=5"],
        ["関東運輸局 富岡製糸場の建物配置図", "https://wwwtb.mlit.go.jp/kanto/content/000327921.pdf#page=1"],
        ["文化庁 旧富岡製糸場の鉄水溜", "https://kunishitei.bunka.go.jp/heritage/detail/102/00004009"],
        ["富岡市観光協会 煙突のある風景", "https://www.tomioka-silk.jp/_spot/sightseeing/detail/id=6207"],
        ["富岡市 旧富岡製糸場の敷地と塀外史跡", "https://www.city.tomioka.lg.jp/www/contents/1000000000335/files/seibikatuyoukeikaku.pdf#page=17"],
        ["富岡市観光協会 製糸場入口のれんが塀", "https://www.tomioka-silk.jp/_excursion/traffic/detail/09.html"],
        ["文化庁 旧富岡製糸場の下水竇と外竇", "https://online.bunka.go.jp/index.php/heritages/detail/202929"],
        ["政府広報 富岡製糸場の繰糸所と鉄枠窓", "https://www.gov-online.go.jp/eng/publicity/book/hlj/html/202012/202012_13_jp.html"],
        ["富岡市 旧富岡製糸場の中庭と竹林", "https://www.city.tomioka.lg.jp/www/contents/1000000000335/files/seibikatuyoukeikaku.pdf#page=19"],
        ["富岡市 鏑川と桑畑の景観", "https://www.city.tomioka.lg.jp/www/contents/1000000000869/files/tomiokasikeikankeikaku.pdf#page=14"],
      ],
      terrain: {
        type: "river",
        base: "land",
        colors: {
          ground: "#a09b68", water: "#568e91", rock: "#a08f78", plant: "#79825b", path: "#b59c82",
          sky: "#c8d9dc", gravel: "#bdac91", shoal: "#7fa2a0", yard: "#baad8e", brickYard: "#a98975",
          garden: "#8d9869", dryField: "#a78f69", upperBench: "#8f9364",
        },
        features: [
          {
            shape: "area", material: "upperBench", level: 63, edge: 24,
            points: [[-900, -760], [900, -760], [900, -245], [732, -220], [595, -252], [424, -267], [255, -263], [102, -312], [-47, -364], [-181, -444], [-363, -487], [-523, -545], [-722, -557], [-900, -532]],
          },
          {
            shape: "area", material: "plant", level: 87, edge: 38,
            points: [[-918, -897], [920, -898], [920, -333], [728, -309], [585, -343], [440, -338], [292, -360], [174, -394], [32, -437], [-89, -498], [-273, -553], [-479, -612], [-655, -627], [-918, -657]],
          },
          factoryLot(-65, 690, -162, 151, "yard"),
          factoryLot(-55, 214, -140, 137, "brickYard"),
          factoryLot(232, 560, -148, -51, "garden"),
          factoryLot(232, 574, 28, 130, "brickYard"),
          factoryLot(585, 685, -115, 106, "dryField"),
          factoryLot(215, 692, -43, 25, "path"),
          {
            shape: "area", material: "yard", level: 35, edge: 12,
            points: [[-330, 51], [-245, 67], [-211, 126], [-238, 180], [-307, 132], [-351, 93]],
          },
          {shape: "line", points: kabura, width: 82, material: "gravel", level: 12, edge: 20},
          {shape: "line", points: kabura, width: 55, material: "shoal", level: 5, edge: 9},
          {shape: "line", points: kabura, width: 39, material: "water", level: 1, edge: 8},
          {
            shape: "area", material: "gravel", level: 9, edge: 9,
            points: [[-531, 116], [-472, 136], [-436, 153], [-391, 170], [-343, 173], [-401, 191], [-448, 182], [-481, 167], [-516, 141]],
          },
          {
            shape: "area", material: "gravel", level: 10, edge: 10,
            points: [[-151, 334], [-107, 378], [-65, 400], [-4, 423], [59, 439], [93, 462], [46, 472], [-22, 450], [-64, 436], [-116, 397]],
          },
          {shape: "line", points: [[-189, 132], [-203, 164], [-211, 218], [-221, 258]], width: 6, material: "rock", level: 15, edge: 3},
        ],
      },
      fort,
      props: [
        {
          label: "鉄水溜",
          parts: tank,
          at: [[-273, 100, 1.36]],
        },
        {
          label: "蒸気釜所と煙突",
          parts: [
            "b -4 2 2 18 11 2 0 slate",
            "b -8 2 9 13 10 7 0 red",
            "b 7 -5 8 10 6 6 0 clay",
            "b 7 -5 14 11 7 1 0 slate",
            "b -8 2 16 14 11 1.2 0 slate",
            "b -8 2 18 14 7 1.2 0 slate",
            "b -8 2 20 14 3 1.2 0 deep",
            "b -9 2 22 8 2 2 0 wood",
            "b -9 2 24 9 3.2 1.1 0 slate",
            "b -10 12 10 3 1 3 0 ink",
            "t 9 -4 3 38 6.4 4.6 1 tea",
            "t 9 -4 38 4 5.7 5.2 1 tan",
            "t 9 -4 41 2 2.9 2.8 1 void",
          ],
          at: [[-449, -318, 1.25, 39]],
        },
        {
          label: "連窓と越屋根の繰糸所",
          parts: reelingMill,
          at: [[...factoryPoint(399, -241), 1.61, 39]],
        },
        {
          label: "首長館の高床ベランダ",
          parts: brunaHouse,
          at: [[...factoryPoint(640, -300), 1.47, 39]],
        },
        {
          label: "製糸場の奥の竹林",
          parts: [
            "l -9 0 0 -15 1 39 1.7 moss", "l -3 -4 0 -3 -7 32 1.5 moss",
            "l 3 3 0 9 4 45 1.8 moss", "l 9 -1 0 15 -3 38 1.6 moss",
            "l 1 4 0 -2 5 26 1.4 moss",
            "e -15 2 36 9 4 2.6 moss", "e -9 0 31 8 5 3 lime",
            "e -7 -4 27 8 5 2.4 moss", "e 8 5 40 9 5 3.3 moss",
            "e 14 4 35 9 5 2.5 lime", "e 4 5 27 10 5 3.1 moss",
            "l -8 1 22 -17 4 27 1.2 moss", "l 14 0 28 22 -3 32 1.05 moss",
            "e -16 4 27 6 3 2.1 moss", "e 20 -2 32 6 3 2.2 moss",
          ],
          at: [[170, -265, 1.13, 27], [199, -243, .96, 345], [228, -251, 1.17, 27],
            [262, -236, 1.03, 345], [283, -226, .94, 27], [334, -205, 1.13, 345],
            [365, -204, .98, 27], [388, -180, .8, 345]],
        },
        {
          label: "製糸場口のれんが塀",
          parts: [
            "b 0 0 2 24 3.7 2 0 tan",
            "b 0 0 6 24 2.7 4.5 0 clay",
            "b 0 0 11 24 3.3 1 0 tea",
            "b 0 0 5 24 2.8 .5 0 tan",
            "b 0 0 8 24 2.8 .5 0 tan",
            "b -9 0 7 1.4 3.15 4 0 red", "b 10 0 7 1.4 3.15 4 0 red",
          ],
          runs: [[[-110, 147], [-65, 147], [-65, 198], [138, 198], [233, 198], [249, 220], [321, 220]]
            .map(([u, v]) => factoryPoint(u, v))],
          span: 48,
        },
        {
          label: "鏑川への石造りの排水口",
          parts: [
            "b 0 0 4 11 9 4 1 slate", "b 0 -1 8 10 8 4 1 tan",
            "b 0 -1 11 11 8 1 0 ash", "e 0 5 4.2 5.2 10 5.6 void",
            "b 0 3 1 4.8 9 1 0 void",
            "a 5.7 8 1 5.7 8 5.5 1.5 tea",
            "a 5.7 8 5.5 3.5 8 9 1.4 clay", "a 3.5 8 9 0 8 10 1.4 clay",
          ],
          at: [[-207, 202, 1.15, 13]],
        },
        {
          label: "鏑川の砂州にたまる礫",
          parts: [
            "e -14 -2 2 7 5 3 tan", "b -6 2 3 5 3 3 1.8 ash",
            "e 2 -3 4 7 5 5 tan", "e 10 0 2 4 3 2.5 slate",
            "e 13 3 1.5 4 3 2 iv", "e 8 -5 1.5 3 2 2 ash",
            "e -3 3 1 3 2.5 1.7 iv", "e -12 6 1 3.5 2.6 1.7 slate",
            "e 1 4 1 2 1.7 1.2 tan",
          ],
          at: [[-584, 172, .94, 13], [-556, 188, .72, 29], [-436, 271, 1.1, 29],
            [-415, 277, .82, 29], [-228, 370, .97, 42], [-199, 389, .7, 42],
            [-75, 475, .95, 21], [-44, 492, .82, 21], [135, 570, .67, 29]],
        },
        {
          label: "川岸の茂み",
          parts: [
            "e -9 3 3 8 6 4 moss", "e 4 1 6 10 7 6 moss",
            "e 10 -2 7 7 5 6 moss", "e -2 -3 4 10 5 4 lime",
            "l -9 1 1 -10 5 12 1 moss", "l -6 -1 1 -4 -4 15 .9 lime",
            "l 10 2 1 14 5 13 .9 moss", "l 6 3 1 5 5 11 .8 lime",
            "l 1 -2 1 0 -6 11 .8 moss", "l -12 1 2 -15 -2 10 .8 lime",
          ],
          at: [[-635, 177, 1.15, 8], [-605, 187, .8, 20], [-578, 198, .65, 20],
            [-339, 302, .95, 28], [-306, 324, .75, 28], [-275, 353, 1.15, 40],
            [72, 556, .8, 31], [108, 573, .93, 31], [148, 587, .76, 31]],
        },
        {
          label: "河岸段丘の桑畑",
          parts: [
            "l -12 0 0 -12 0 8 1.65 wood", "l 10 -1 0 9 -1 9 1.7 tea",
            "l -12 0 5 -17 3 10 1.15 tea", "l -12 1 6 -6 -3 10 1.2 wood",
            "l 9 -1 6 4 -4 11 1.2 wood", "l 9 -1 6 16 3 11 1.15 tea",
            "e -17 2 10 6 5 3.9 moss", "e -9 -2 12 7 6 4.6 moss",
            "e -10 3 13 5 3 2.4 lime", "e 5 -3 11 6 5 3.4 moss",
            "e 14 1 12 7 5 4.2 moss", "e 16 -1 13 5 3 2.4 lime",
          ],
          at: [[-557, 321, 1.02, 22], [-502, 343, 1.12, 22], [-447, 365, 1.05, 22], [-391, 388, .93, 22],
            [-576, 369, .98, 22], [-520, 391, 1.1, 22], [-465, 412, 1.09, 22], [-410, 436, 1, 22],
            [-596, 416, .93, 22], [-540, 441, 1.07, 22], [-485, 463, 1.12, 22], [-429, 484, 1.03, 22]],
        },
      ],
    });

  const finalField = (base => {
    const wallOffset = 29;
    return withJapanFortEntrance({
      ...base,
      props: base.props.map(prop => {
        if (prop.label === "蒸気釜所と煙突") {
          return {...prop, at: [[-490, -269, 1.25, 39]]};
        }
        if (prop.label === "製糸場口のれんが塀") {
          return {...prop, runs: prop.runs.map(run => run.map(([side, depth]) =>
            [side - .629 * wallOffset, depth + .777 * wallOffset]))};
        }
        return prop;
      }),
    }, 59);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
