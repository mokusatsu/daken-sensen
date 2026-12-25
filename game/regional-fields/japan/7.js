"use strict";

(() => {
  function snowRoof(x, y, base, width, depth, rise, slopeX, slopeY) {
      const thatch = [];
      const cover = [];
      for (let h = 0; h < rise; h++) {
        const halfWidth = width - h * slopeX;
        const halfDepth = depth - h * slopeY;
        thatch.push(`b ${x} ${y} ${base + h} ${halfWidth} ${halfDepth} .6 0 ${h % 4 ? "tea" : "tan"}`);
        cover.push(`b ${x} ${y} ${base + h + 3} ${halfWidth - .8} ${halfDepth - .8} 1.1 0 foam`);
      }
      return [...thatch, ...cover];
    }

    const fort = [
      "b 0 -1 2 32 23 2 0 slate",
      "b 0 -1 11 31 21 8 0 wood",
      "b 0 20 13 30 1 4 0 iv",
      "b 0 21 13 30 .9 .6 0 wood",
      "b 0 21 8 31 .9 .8 0 deep",
      "b 0 -22 13 30 .8 4 0 tan",
      "b 7 23 4 12 3 1 0 tan",
      "b 7 28 2 12 5 1 0 ash",
      "b 7 30 .7 12 4 .7 0 foam",
      "b 7 22 11 9 2 7 0 deep",
      "b 7 24 10 6 1 5 0 tea",
      "b 7 25 11 1 .7 6 0 deep",
      "b -25 23 10 4 .8 6 0 deep",
      "b -25 24 10 3 .8 4.5 0 tea",
    ];
    for (const x of [-30, -21, -12, -4, 18, 24, 30]) {
      fort.push(`b ${x} 21 11 .9 1 8 0 deep`);
    }
    for (const x of [-1, 15]) {
      fort.push(`b ${x} 28 11 .95 1 8 0 wood`);
    }
    fort.push(
      ...snowRoof(0, -2, 19, 34, 26, 19, .97, 1.26),
      ...snowRoof(7, 24, 18, 12, 9, 10, 1.11, .2),
      "b -10 -2 42 5 3 3 .4 wood", "b -10 -2 45 6 4 1 .5 tea",
      "b -10 -2 47 6 4 1 1 foam",
      "b 8 30 27 1 3 1 1 foam",
    );

    const house = [
      "b 0 0 1 15 21 1 0 slate", "b 0 0 7 14 19 5 0 wood",
      "b 0 19 9 13 .9 2.1 0 iv", "b 0 20 9 13 .7 .6 0 wood",
      "b -10 20 7 2.5 1 3 0 deep", "b 2 20 7 5 1 4 0 deep",
      "b 2 21 7 3.2 .7 3.2 0 tan", "b -1 20 5 1 4 5 0 wood",
      "b 14 0 8 .8 15 1.8 0 tan", "b 15 -5 7 .8 1 4 0 wood",
      ...snowRoof(0, 0, 12, 17, 22, 13, 1.21, .76),
      "e -11 15 14 5 6 2 foam", "e 9 -14 15 4 7 2 iv",
    ];
    const wideHouse = [
      "b 0 0 2 18 25 2 0 slate", "b 0 0 8 17 23 5 0 wood",
      "b 0 23 10 16 1.1 3.5 0 iv", "b 0 24 9 16 .7 .8 0 deep",
      "b -10 24 7 3 1.1 3.4 0 deep", "b 7 24 8 5 1 4.5 0 deep",
      "b 7 25 8 4 .7 3.4 0 tan", "b 5 26 2 8 2.5 .8 0 ash",
      "b 17 -9 6 3 10 4.5 0 tea", "b 17 -9 11 3.8 11 1 0 slate",
      "b 17 -9 13 3.8 11 .9 0 foam",
      ...snowRoof(0, 0, 14, 20, 26, 12, 1.41, 1.19),
      "e -15 12 17 6 7 2 foam", "e 0 -24 17 8 4 2 ash",
    ];
    const tallHouse = [
      "b 0 0 1 13 22 1 0 slate", "b 0 0 8 12 20 6 0 tea",
      "b 0 20 10 11 1 2.7 0 iv", "b 0 21 9 11 .7 .6 0 wood",
      "b -6 22 8 4.2 1.2 4 0 wood", "b 6 22 8 4.2 1.2 4 0 deep",
      "b 6 23 8 3 .5 3 0 tan", "b 0 24 10 .8 1.1 4 0 deep",
      "b 0 27 2 9 4 1 0 ash", "a 8.4 29 2 8.4 29 13 .9 wood",
      "b 0 27 13 10 5 .9 0 wood", "b 0 27 15 10 4 .8 0 foam",
      ...snowRoof(0, 0, 14, 15, 24, 17, .8, .92),
      "e -11 15 17 4 5 1.8 ash", "e 6 15 23 4.8 5 2 foam",
    ];
    const lantern = [
      "t 0 0 0 9 8.5 5.9 .88 ash", "t 0 0 8 3 8.8 8.1 .85 foam",
      "t 0 0 10 6 6.4 6.4 .92 iv",
      "b 0 6 13 4 1 2.4 1 tea", "e .5 7 13 2.7 1 2.1 gold",
      "t 0 0 16 6 9 2.4 .84 foam", "e 0 0 22 2.8 2.4 1.9 iv",
    ];
    const kamakura = [
      "e 0 0 5 18 15 6 ash", "e 0 -1 9 17 15 16 foam",
      "b 0 9 4 6.4 7 4 0 void", "e 0 9 8 6.5 8 7.5 void",
      "b 0 6 1 7 9 1 0 slate", "e -3 3 3 2 1 2 gold",
      "e -6 7 1.6 7 8 1.7 iv", "e 8 9 2.2 5 7 2.6 ash",
    ];

    function streetPoint(u, v) {
      return [
        .777 * (u - 500) - .629 * v,
        .629 * (u - 500) + .777 * v,
      ];
    }
    const streetCourse = [[-240, 305], [3, 326], [166, 330], [841, 330], [1027, 340], [1245, 383], [1410, 417]];
    function streetLine(offset) {
      return streetCourse.map(([u, v]) => streetPoint(u, v + offset));
    }
    function alongStreet(offset, placements, facing = 0) {
      return placements.map(([u, scale]) => {
        const end = streetCourse.findIndex(([run]) => u <= run);
        const [startU, startV] = streetCourse[end - 1];
        const [endU, endV] = streetCourse[end];
        const v = startV + (endV - startV) * (u - startU) / (endU - startU);
        const [sx, sy] = streetPoint(startU, startV);
        const [ex, ey] = streetPoint(endU, endV);
        const angle = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI + facing;
        return [...streetPoint(u, v + offset), scale, Math.round(angle * 10) / 10];
      });
    }
    function homestead(u, back, front, material) {
      const points = [[u - 36, back], [u + 36, back], [u + 36, front], [u - 36, front]]
        .map(([run, across]) => streetPoint(run, across));
      return {shape: "area", points, level: 35, material, edge: 8};
    }
    const backLots = [105, 183, 267, 352, 438, 526, 612, 698, 781, 865, 950];
    const frontLots = [80, 164, 249, 336, 420, 508, 597, 682, 764, 851, 934];

    const takakuraShrine = [
      "b 0 0 2 24 19 2 0 slate", "b 0 0 5 21 17 1.5 0 ash",
      "b 0 0 8 21 16 1.2 0 wood", "b 0 -2 17 19 13 8 0 tea",
      "b 0 12 16 5 1 6.5 0 deep", "b 0 13 16 3.8 .7 5.2 0 wood",
      "b 0 12 21 17 1 1 0 tan", "b 0 25 .9 8 6 .9 0 slate",
      "b 0 23 2.8 8 5 .9 0 ash", "b 0 21 4.7 8 4 .9 0 tan",
      "b 0 19 6.6 7 4 .9 0 wood", "a 8 19 6 8 19 25 1.4 wood",
      "b 0 20 24 11 6 1.05 0 slate", "b 0 20 26 10.4 5 .7 0 foam",
      "l -7 14 19 7 14 19 .9 tan", "l 0 15 20 0 15 10 .65 tan",
      "l -4 15 19 -4 15 16 .6 iv", "l 4 15 19 4 15 16 .6 iv",
      "b 0 -1 25 25 18 1.15 0 deep",
    ];
    for (const x of [-18, -11, 11, 18]) {
      takakuraShrine.push(`b ${x} 11.5 16 .75 1 7 0 wood`);
    }
    for (let h = 0; h < 8; h++) {
      const halfDepth = 17.2 - h * 2;
      takakuraShrine.push(`b 0 -1 ${26 + h} ${25 - h * .45} ${halfDepth} 1 0 slate`,
        `b 0 -1 ${28 + h} ${24.5 - h * .45} ${halfDepth - .2} 1 0 foam`);
    }

    const baseField = ({
      id: 7,
      key: "fukushima",
      prefecture: "福島県",
      name: "雪あかりの大内宿",
      site: "南会津郡下郷町・大内宿",
      landmark: "大内宿町並み展示館（復元本陣）",
      description: "二筋の用水が細い街道を挟み、雪灯籠が茅葺きの家を照らす。本陣の大屋根の下から殿様専用の玄関が張り出し、奥に杉林に囲まれた高倉神社が見える。",
      sources: [
        ["下郷町 大内宿町並み展示館", "https://www.town.shimogo.fukushima.jp/organization/kyouiku/4/209.html"],
        ["文化遺産オンライン 下郷町大内宿の町並みと水路", "https://online.bunka.go.jp/index.php/heritages/detail/57805"],
        ["下郷町 大内宿の屋敷割と町並み", "https://www.town.shimogo.fukushima.jp/organization/kyouiku/4/150.html"],
        ["下郷町 大内宿周辺観光マップ", "https://www.town.shimogo.fukushima.jp/material/files/group/7/accessmap_omote.pdf#page=1"],
        ["文化庁 大内宿と雪まつり", "https://www.bunka.go.jp/tokei_hakusho_shuppan/hakusho_nenjihokokusho/archive/pdf/94101001_01.pdf#page=10"],
        ["下郷町 大内宿の冬景色と雪まつり", "https://www.town.shimogo.fukushima.jp/shimogo_navi/kankou/420.html"],
        ["フォトナビ下郷 高倉神社の社殿・鳥居・杉林", "https://photonavi-shimogo.jp/3271"],
        ["国土交通省 街道から田を通って高倉神社へ", "https://www.mlit.go.jp/kohoshi/2012_08-09/A3.pdf#page=9"],
      ],
      terrain: {
        type: "snow",
        base: "land",
        colors: {
          ground: "#d5dee3", snow: "#dde5e9", water: "#697f8e", rock: "#a5a5ae", plant: "#81909f",
          path: "#c7bdb0", sky: "#acbdce", packedSnow: "#c8c3ba", bankSnow: "#eef1ef",
          houseSnow: "#d3d5d5", yardSnow: "#e5e1d6", treeSnow: "#aebdc9",
        },
        features: [
          {
            shape: "ridge", material: "plant", level: 119, width: 164,
            points: [[-341, -615], [-158, -594], [-27, -531], [136, -510], [227, -475], [362, -407], [492, -395], [595, -307], [720, -291], [861, -348]],
          },
          {
            shape: "ridge", material: "treeSnow", level: 78, width: 92,
            points: [[-137, -498], [25, -413], [139, -388], [269, -324], [362, -290], [463, -204], [558, -197], [682, -170]],
          },
          {
            shape: "ridge", material: "snow", level: 77, width: 117,
            points: [[-870, 82], [-750, 115], [-634, 193], [-570, 283], [-447, 358], [-380, 433], [-200, 519], [-102, 602], [64, 716]],
          },
          {
            shape: "area", material: "houseSnow", level: 35, edge: 22,
            points: [[-570, -18], [-477, -68], [-374, -82], [-281, -20], [-142, 65], [-36, 119], [162, 242], [300, 364], [255, 432], [105, 381], [-111, 278], [-316, 148]],
          },
          ...backLots.map((u, i) => homestead(u, 109, 280, i % 2 ? "yardSnow" : "houseSnow")),
          ...frontLots.map((u, i) => homestead(u, 381, 542, i % 2 ? "houseSnow" : "yardSnow")),
          {
            shape: "line", material: "packedSnow", level: 35, width: 25, edge: 10,
            points: [[76, 5], [88, 93], [117, 166], [153, 221], [204, 286], [220, 330]].map(([u, v]) => streetPoint(u, v)),
          },
          {shape: "line", points: streetLine(0), material: "bankSnow", level: 38, width: 58, edge: 8},
          {shape: "line", points: streetLine(0), material: "packedSnow", level: 35, width: 40, edge: 5},
          {shape: "line", points: streetLine(-40), material: "rock", level: 32, width: 10, edge: 3},
          {shape: "line", points: streetLine(40), material: "rock", level: 32, width: 10, edge: 3},
          {shape: "line", points: streetLine(-40), material: "water", level: 28, width: 5.5, edge: 2},
          {shape: "line", points: streetLine(40), material: "water", level: 28, width: 5.5, edge: 2},
        ],
      },
      fort,
      props: [
        {
          label: "街道の奥側の茅葺き民家",
          parts: house,
          at: alongStreet(-91, [[105, .92], [352, 1.03], [526, 1.06], [781, .98]]),
        },
        {
          label: "街道の手前側の茅葺き民家",
          parts: house,
          at: alongStreet(84, [[80, .99], [336, 1.07], [508, 1.0], [934, .97]], 180),
        },
        {
          label: "間口の広い宿",
          parts: wideHouse,
          at: [
            ...alongStreet(-91, [[183, .98], [438, 1.13], [612, 1.05], [865, .98]]),
            ...alongStreet(84, [[164, 1.1], [420, 1.03], [682, 1.12], [851, 1.08]], 180),
          ],
        },
        {
          label: "深い軒の茅葺き民家",
          parts: tallHouse,
          at: [
            ...alongStreet(-91, [[267, 1.07], [698, .94], [950, .92]]),
            ...alongStreet(84, [[249, 1.02], [597, 1.01], [764, 1.09]], 180),
          ],
        },
        {
          label: "雪灯籠",
          parts: lantern,
          at: [
            ...alongStreet(55, [[299, .98], [373, 1.12], [462, 1], [549, 1.16], [634, 1], [724, 1.17], [814, 1.07], [894, .9]], 180),
            ...alongStreet(-55, [[165, .91], [225, 1.03], [306, .84], [390, .96], [485, .9], [566, .9], [650, .96], [740, .86], [820, 1.05]]),
          ],
        },
        {
          label: "雪まつりのかまくら",
          parts: kamakura,
          at: [...alongStreet(-65, [[137, 1.25], [219, 1.13]]), ...alongStreet(68, [[108, 1.05]], 180)],
        },
        {
          label: "街道沿いの水路",
          parts: [
            "b 0 0 5 4 12 1 0 wood", "l -3 -11 4 -3 11 4 1.1 slate",
            "l 3 -11 4 3 11 4 1.1 slate", "b 0 0 6 .4 11 .5 0 tan",
          ],
          at: [
            ...alongStreet(-40, [[105, 1], [267, 1], [438, 1], [612, 1], [781, 1], [950, 1]]),
            ...alongStreet(40, [[80, 1], [249, 1], [420, 1], [597, 1], [764, 1], [934, 1]]),
          ],
        },
        {
          label: "宿場を囲む雪林",
          parts: [
            "l -4 1 0 -4 1 24 1.9 tea", "t -4 0 5 17 7.1 1 .82 moss",
            "t -4 0 12 19 6.2 .8 .82 moss", "t -4 0 19 14 4.2 .6 .82 moss",
            "e -4 2 15 4.6 4.4 1.6 ash", "e -4 2 23 3.5 3.1 1.4 foam",
            "l 7 -5 0 7 -5 17 1.5 wood", "t 7 -5 4 16 5.4 .8 .85 moss",
            "t 7 -5 13 13 3.7 .5 .85 moss", "e 7 -3 15 3.6 3.2 1.25 foam",
            "t 8 7 1 12 4.5 .6 .8 moss", "e 7 8 8 3 2.5 1.1 foam",
          ],
          at: [[253, -346, 1.04, 25], [279, -335, 1.18, 345], [300, -351, .82, 25], [325, -324, 1.14, 345],
            [498, -227, 1.09, 345], [523, -203, 1.21, 25], [549, -203, .89, 345], [568, -191, .99, 25],
            [-584, 194, .89, 25], [-553, 218, 1.12, 345], [-537, 246, .92, 25],
            [-349, 448, 1.06, 345], [-322, 466, 1.18, 25], [-293, 470, .83, 345]],
        },
        {
          label: "高倉神社の拝殿",
          parts: takakuraShrine,
          at: [[169, -244, 1.42, 322]],
        },
        {
          label: "高倉神社の自然木の鳥居",
          parts: [
            "a 10 1 1 9 1 30 2.2 tea", "l -16 1 32 16 1 31 2.1 wood",
            "l -17 1 33 16 1 32 1.3 foam", "l -12 1 24 12 1 24 1.45 tea",
            "b 0 0 28 2.1 1.15 2.7 0 wood",
            "e -10 1 1 4 3 1.5 ash", "e 10 1 1 4 3 1.5 ash",
          ],
          at: [[251, -139, 1.15, 322], [213, -187, .88, 322]],
        },
        {
          label: "高倉神社の杉林に続く石段",
          parts: [
            "b 0 13 .8 7.2 3.8 .8 0 slate", "b 0 8 1.6 7.2 3.8 1.1 0 ash",
            "b 0 3 2.3 7.2 3.8 1.6 0 slate", "b 0 -2 2.9 7.2 3.8 2.1 0 ash",
            "b 0 -7 3.4 7.2 3.8 2.7 0 slate", "b 0 -12 3.7 7.2 3.8 2.9 0 ash",
            "a 7.5 16 1 7.5 -14 6.5 .95 tan",
          ],
          at: [[203, -201, 1.05, 322]],
        },
        {
          label: "高倉神社の杉の社叢",
          parts: [
            "l -12 2 0 -12 2 34 2.4 wood", "l 3 -4 0 4 -2 39 2.1 wood",
            "l 14 5 0 13 3 24 1.8 tea",
            "t -12 2 13 25 8 .8 .85 moss", "t -12 2 22 21 6.5 .6 .9 moss",
            "t 4 -3 16 28 9 .75 .82 moss", "t 4 -2 27 20 6.2 .6 .84 moss",
            "t 14 4 11 22 7.1 .65 .85 moss", "t 13 3 20 15 4.9 .6 .87 moss",
            "e -13 5 24 6 4 1.7 ash", "e -12 5 34 4.5 3.4 1.55 foam",
            "e 2 0 32 6 4 1.7 ash", "e 4 1 40 4.1 3.2 1.3 foam",
            "e 15 6 26 4.8 3.3 1.45 foam",
          ],
          at: [[96, -263, 1.03, 26], [124, -281, 1.1, 345], [153, -305, 1.18, 26],
            [193, -295, 1.13, 345], [227, -275, .97, 26], [256, -253, 1.09, 345],
            [279, -229, .92, 26], [307, -221, 1.07, 345], [118, -227, .83, 26]],
        },
        {
          label: "畑の雪をかぶった木立",
          parts: [
            "l -4 1 0 -4 0 17 1.7 wood", "l -4 0 10 -12 5 15 1.15 tea",
            "l -4 0 12 3 -3 20 1.1 wood", "l -4 0 16 -7 2 24 .9 tea",
            "l 8 -4 0 8 -5 12 1.3 wood", "l 8 -5 8 14 -6 11 .9 wood",
            "l 8 -5 7 4 -1 12 1 tea", "e 9 3 3 7 5 4 ash",
            "e -6 5 2 7 5 3 foam",
          ],
          at: [[-499, 279, .76, 20], [-462, 308, .87, 345], [-463, 343, .92, 20],
            [-192, 476, .8, 345], [-221, 492, .74, 20], [426, -155, .86, 345]],
        },
      ],
    });

  const finalField = (base => {
    const streetOffset = 50;
    const alongStreet = new Set([
      "街道の奥側の茅葺き民家", "街道の手前側の茅葺き民家",
      "間口の広い宿", "深い軒の茅葺き民家",
      "雪灯籠", "雪まつりのかまくら", "街道沿いの水路",
    ]);
    const foregroundTrees = new Set(["宿場を囲む雪林", "畑の雪をかぶった木立"]);
    const move = ([side, depth, ...placement], offset = streetOffset) =>
      [side - .629 * offset, depth + .777 * offset, ...placement];

    return withJapanFortEntrance({
      ...base,
      terrain: {
        ...base.terrain,
        features: base.terrain.features.map(feature => {
          if (feature.shape === "ridge" && feature.material === "snow") {
            return {...feature, points: feature.points.map(point => move(point, 68))};
          }
          if (feature.shape === "line") {
            const approach = feature.material === "packedSnow" && feature.width === 25;
            return {...feature, points: feature.points.map((point, index) =>
              move(point, approach ? streetOffset * index / (feature.points.length - 1) : streetOffset))};
          }
          if (feature.shape === "area" && feature.edge === 8 &&
              ["houseSnow", "yardSnow"].includes(feature.material)) {
            return {...feature, points: feature.points.map(point => move(point))};
          }
          return feature;
        }),
      },
      props: base.props.map(prop => {
        if (alongStreet.has(prop.label)) return {...prop, at: prop.at.map(placement => move(placement))};
        if (foregroundTrees.has(prop.label)) {
          return {...prop, at: prop.at.map(placement => placement[1] > 0 ? move(placement, 68) : placement)};
        }
        return prop;
      }),
    }, 64);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
