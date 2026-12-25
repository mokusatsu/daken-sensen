"use strict";

(() => {
  const fort = [
      "b 0 0 1 28 25 1 1 slate",
      "b 0 0 5 24 22 3 0 tan",
      "b 0 0 10 18 17 4 0 wood",
      "b 0 0 19 18 17 7 0 tea",
      "b 0 18 18 6 1.2 10 0 deep",
      "b 0 19 18 4.5 .9 9 0 wood",
      "b 0 20 18 .6 .6 9 0 tea",
      "b 0 29 1 8 5 1 0 ash",
      "b 0 27 3 8 4 1 0 tan",
      "b 0 25 5 8 4 1 0 wood",
      "b 0 23 7 8 3 1 0 tea",
      "b 0 0 27 22 21 2 .55 wood",
      "b 0 0 30 31 29 1 0 deep",
      "e 0 0 50 3 3 3 slate",
      "e 0 0 53 1.4 1.4 1.6 steel",
    ];
    for (const x of [-19, -6.5, 6.5, 19]) {
      fort.push(`l ${x} 17 8 ${x} 17 27 1.45 tan`, `l ${x} -17 8 ${x} -17 27 1.45 tan`);
    }
    for (const side of [-1, 1]) {
      const x = side * 22;
      fort.push(
        `l ${x} -20 12 ${x} 21 12 1.15 tan`,
        `l ${x} -20 9 ${x} 21 9 .85 wood`,
        `l ${side * 8} 21 12 ${x} 21 12 1.15 tan`,
        `l ${side * 8} 21 9 ${x} 21 9 .85 wood`,
        `l ${side * 9} 27 7 ${side * 9} 27 25 1.6 tan`,
        `l ${side * 9} 29 22 ${side * 9} 22 26 1.3 wood`,
      );
      for (const y of [-20, -10, 0, 10, 21]) {
        fort.push(`l ${x} ${y} 6 ${x} ${y} 13 1 wood`);
      }
      for (const dx of [-13, 0, 13]) {
        fort.push(`e ${dx} ${side * 18} 26 2.9 1.3 1.5 tan`,
          `e ${side * 19} ${dx} 26 1.4 2.8 1.4 tan`);
      }
    }
    for (let rise = 0; rise < 19; rise++) {
      const fall = Math.sqrt(rise / 19);
      fort.push(`b 0 0 ${31 + rise} ${30 - 28 * fall} ${28 - 26 * fall} .7 0 slate`);
    }
    for (const side of [-1, 1]) {
      fort.push(
        `a 29 ${side * 27} 34 20 ${side * 19} 33 1.35 deep`,
        `a 20 ${side * 19} 33 10 ${side * 9} 41 1.05 deep`,
        `a 10 ${side * 9} 41 0 0 49 1.05 deep`,
        `k 29 ${side * 27} 35 1.6 1.6 2.1 deep`,
      );
    }
    for (let y = 20; y <= 32; y++) {
      const rise = (32 - y) / 4;
      fort.push(`b 0 ${y} ${26 + rise} 12.5 .75 1.1 .4 slate`);
    }
    fort.push("a 12 22 29 12 33 27 1.1 deep", "l -12 33 27 12 33 27 1.2 deep");

    const bridge = [];
    const bridgeStart = -33;
    const bridgeEnd = 34;
    const bridgeScale = 1.57;
    function deckHeight(y) {
      const progress = (y - bridgeStart) / (bridgeEnd - bridgeStart);
      // 岸側は舗装面、島側は岩棚の標高で受ける。
      return (35 - 3.5 * progress) / bridgeScale + 13 * progress * (1 - progress);
    }
    for (let y = bridgeStart; y <= bridgeEnd; y++) {
      const height = deckHeight(y);
      for (const x of [-5, 5]) bridge.push(`b ${x} ${y} ${height - .6} 2.15 .8 .7 0 tan`);
    }
    for (let y = bridgeStart; y < bridgeEnd; y += 5) {
      const next = Math.min(y + 5, bridgeEnd);
      const height = deckHeight(y);
      const nextHeight = deckHeight(next);
      bridge.push(
        `l -10 ${y} ${height - 1.5} 10 ${y} ${height - 1.5} 1.15 wood`,
        `a 10 ${y} ${height + 8} 10 ${next} ${nextHeight + 8} 1.4 red`,
        `a 10 ${y} ${height + 4} 10 ${next} ${nextHeight + 4} 1.05 red`,
      );
    }
    for (const y of [bridgeStart, -21, -9, 3, 15, bridgeEnd]) {
      const height = deckHeight(y);
      bridge.push(`a 10 ${y} ${height - 3} 10 ${y} ${height + 9} 1.4 red`);
    }
    for (const y of [-22, 21]) bridge.push(
      `a 8 ${y} 0 8 ${y} ${deckHeight(y) - 2} 1.9 deep`,
      `l -8 ${y} 5 8 ${y} ${deckHeight(y) - 3} 1.25 wood`,
    );

    const bellIsland = [
      "b 0 0 4 29 13 4 3 slate", "b 0 0 8 28 12 4 3 tan",
      "e 7 -1 13 22 12 6 ash", "e -8 0 11 20 11 6 tan",
      "e 14 -2 17 12 10 4 moss", "e -5 1 15 12 8 3 moss",
      "l 13 -1 16 11 -3 24 1.3 wood", "e 10 -3 23 7 4 2.2 moss",
      "l 2 -2 14 -1 -4 20 1.05 tea", "e -1 -4 20 6 3 2.1 moss",
    ];
    for (const [x, width, height] of [[-21, 3.3, 5.5], [-9, 4.1, 6.3], [4, 4.8, 7.5], [17, 4.6, 8.5]]) {
      bellIsland.push(`b ${x} 0 2 ${width - .3} 13 2 0 void`,
        `e ${x} 0 4 ${width} 18 ${height} void`);
    }

    const bayEdge = [
      [-950, -78], [-687, -77], [-614, -106], [-551, -83], [-516, -45], [-483, -21],
      [-436, -29], [-385, -15], [-340, 1], [-299, 27], [-267, 91], [-223, 134],
      [-184, 135], [-152, 169], [-123, 212], [-89, 228], [-46, 287], [11, 309],
      [58, 357], [100, 373], [148, 424], [185, 455], [239, 470], [299, 453],
      [339, 418], [385, 400], [410, 351], [448, 309], [466, 273], [498, 249],
      [534, 226], [544, 163], [549, 130], [592, 80], [604, 31], [581, -24],
      [625, -68], [643, -139], [681, -195], [769, -218], [950, -235],
    ];
    function bay(material, level, offset, edge) {
      const points = bayEdge.map(([side, depth]) => [side, depth + offset]);
      return {shape: "area", points: [...points, [950, 900], [-950, 900]], material, level, edge};
    }

    const kanrantei = [
      "b 0 0 2 31 22 2 0 slate", "b 0 0 6 30 20 1.7 0 wood",
      "b 0 -3 13 25 15 6 0 tea", "b 0 0 20 31 23 1.35 0 deep",
      "b 0 19 8 29 1 1 0 tan", "b 0 23 2.5 8 5 1.65 0 ash",
      "b 0 20 4.5 7 4 1.45 0 wood",
    ];
    for (const x of [-25, -15, -5, 5, 15, 25]) {
      kanrantei.push(`b ${x} 17 13 .8 .8 5.8 0 wood`,
        `b ${x} 12 14 3.5 .9 4 0 iv`, `b ${x} 13 14 .55 .65 4.2 0 tea`);
    }
    for (let h = 0; h < 10; h++) {
      kanrantei.push(`b 0 0 ${21 + h} ${31 - h * 1.16} ${22 - h * 2.15} .75 0 slate`);
    }
    kanrantei.push("b 0 0 31 21 1.4 .9 0 deep");

    const museum = [
      "b -5 -4 2 25 16 2 0 slate", "b -6 -5 12 20 12 9 0 iv",
      "b -6 -5 21 22 13 1.2 0 deep", "b 8 9 8 17 10 6.4 0 foam",
      "b 8 20 8 5.8 .9 5.7 0 tan", "b 8 21 8 4 .6 5.1 0 deep",
      "b -16 7 13 3.2 .8 3.8 0 wood", "b -10 7 13 2.6 .8 3.8 0 steel",
      "b 8 9 15 18.3 11 1 0 deep", "b 8 9 17 18.3 9 1 0 slate",
      "b 8 7 19 18.3 7 1 0 slate",
    ];
    for (let h = 0; h < 7; h++) {
      museum.push(`b -6 -5 ${22 + h} 22 ${13 - h * 1.91} .75 0 slate`);
    }

    const nioMaru = [
      "e 0 0 2 33 10 3.3 sky", "e 0 0 4 34 10.5 3.6 iv",
      "b 3 0 7 28 10 2 1 foam", "v -27 0 6 6 8 3.5 iv",
      "b 2 0 9 29.3 10.65 1.05 .55 sky",
      "b 3 0 14 23 8.3 4.2 .65 iv", "b 1 0 18 25 9.1 1.2 .6 sky",
      "b 3 0 22 21 7.8 4 1 iv", "b 3 0 26 22 8.3 .9 .7 sky",
      "b -16 0 25 7 6.1 2.8 1 foam", "b -22 0 25 1 5.9 1.35 .4 deep",
      "b -13 0 28 5.6 4 1.15 .55 iv", "l -10 0 28 -8 0 35 .7 ash",
      "b -8 0 35 2 1.3 .5 .35 iv", "b 19 0 29 3 2.8 2 .6 sky",
    ];
    for (const side of [-1, 1]) {
      nioMaru.push(
        `b 5 ${side * 8.45} 14 18.5 .8 2.35 .35 deep`,
        `b 5 ${side * 7.9} 22 17.5 .7 2 .35 deep`,
        `l 26 ${side * 8} 10 30 ${side * 5} 11 .8 iv`,
      );
      for (const x of [-12, -6, 0, 6, 12, 18]) {
        nioMaru.push(`b ${x} ${side * 9.1} 14 .52 .7 2.5 0 steel`,
          `b ${x} ${side * 8.35} 22 .52 .6 2.1 0 steel`);
      }
    }

    const baseField = ({
      id: 4,
      key: "miyagi",
      prefecture: "宮城県",
      name: "松島の透かし橋",
      site: "宮城郡松島町・五大堂と松島湾",
      landmark: "瑞巌寺 五大堂",
      description: "朱塗りの透かし橋のそばに五大堂が立ち、対岸に観瀾亭の縁側が見える。白い岩の島が細い水道を挟んで連なり、仁王島や鐘島の沖を二階建ての遊覧船が通る。",
      sources: [
        ["宮城県 瑞巌寺五大堂の建築", "https://www.pref.miyagi.jp/soshiki/bunkazai/03godaidou.html"],
        ["松島町 五大堂・透橋", "https://www.town.miyagi-matsushima.lg.jp/page/1199.html"],
        ["宮城県 県立自然公園松島の地形と松", "https://www.pref.miyagi.jp/soshiki/sizenhogo/matusima.html"],
        ["松島町 松島湾の島々", "https://www.town.miyagi-matsushima.lg.jp/page/1408.html"],
        ["宮城県 松島湾の島列と水道", "https://www.pref.miyagi.jp/soshiki/mts-park/ma-6.html"],
        ["松島町 都市計画マスタープラン・松島湾と松島丘陵の地形図", "https://www.town.miyagi-matsushima.lg.jp/uploaded/attachment/2253.pdf#page=25"],
        ["環境省 閉鎖性海域・松島湾", "https://www.env.go.jp/water/heisa/heisa_net/waters/matusimawan.html"],
        ["松島町 観瀾亭の四方縁と松島博物館", "https://www.town.miyagi-matsushima.lg.jp/page/1140.html"],
        ["松島島巡り観光船 二階建ての仁王丸", "https://www.matsushima.or.jp/ship/"],
      ],
      terrain: {
        type: "islands",
        base: "land",
        colors: {
          ground: "#90a478", water: "#52899f", rock: "#b4b49e", plant: "#617f5e", path: "#c1baa1",
          sky: "#b9d4dd", shelf: "#78a9b0", coastalRock: "#b9bdab", seaLane: "#467b92", tidalSand: "#a0b3a8",
        },
        features: [
          {
            shape: "ridge", material: "plant", level: 90, width: 150,
            points: [[-660, -480], [-460, -424], [-329, -435], [-193, -401], [-50, -381], [96, -302], [232, -319], [350, -266], [513, -210]],
          },
          {
            shape: "line", material: "path", level: 35, width: 19, edge: 7,
            points: [[-382, -285], [-329, -266], [-321, -210], [-309, -139], [-305, -78], [-319, -34], [-327, 12]],
          },
          bay("tidalSand", 12, -4, 13),
          bay("shelf", 5, 13, 13),
          bay("water", 0, 38, 18),
          {
            shape: "line", material: "seaLane", level: 0, edge: 15, width: 43,
            points: [[-946, 147], [-733, 180], [-617, 155], [-515, 152], [-465, 185], [-370, 200], [-281, 202], [-143, 296], [-39, 371], [70, 441], [192, 491], [307, 477], [412, 420], [506, 347], [589, 246], [711, 102], [941, 58]],
          },
          {
            shape: "area", material: "coastalRock", level: 31, edge: 9,
            points: [[-454, 108], [-431, 78], [-402, 76], [-376, 81], [-364, 102], [-384, 132], [-413, 146], [-447, 128]],
          },
          {
            shape: "ridge", material: "plant", level: 39, width: 23,
            points: [[-433, 96], [-420, 114], [-409, 120]],
          },
          {
            shape: "area", material: "rock", level: 59, edge: 8,
            points: [[-608, 240], [-599, 212], [-569, 193], [-540, 192], [-515, 201], [-509, 217], [-473, 230], [-474, 251], [-504, 270], [-548, 282], [-580, 270]],
          },
          {
            shape: "ridge", material: "plant", level: 75, width: 31,
            points: [[-573, 221], [-544, 234], [-511, 241]],
          },
          {
            shape: "area", material: "coastalRock", level: 29, edge: 8,
            points: [[-411, 259], [-373, 236], [-346, 242], [-337, 261], [-355, 277], [-392, 282]],
          },
          {
            shape: "area", material: "rock", level: 40, edge: 9,
            points: [[-94, 339], [-73, 315], [-37, 314], [-15, 325], [2, 331], [-2, 350], [-31, 367], [-64, 366]],
          },
          {
            shape: "ridge", material: "plant", level: 55, width: 22,
            points: [[-46, 337], [-23, 336], [-14, 344]],
          },
          {
            shape: "area", material: "coastalRock", level: 49, edge: 8,
            points: [[60, 489], [82, 468], [126, 466], [156, 480], [189, 485], [177, 512], [130, 532], [94, 523], [72, 509]],
          },
          {
            shape: "ridge", material: "plant", level: 63, width: 27,
            points: [[98, 485], [128, 495], [152, 497]],
          },
          {
            shape: "area", material: "rock", level: 38, edge: 7,
            points: [[248, 516], [272, 493], [313, 492], [338, 473], [363, 464], [399, 449], [423, 473], [412, 504], [374, 522], [352, 515], [314, 541], [279, 546]],
          },
          {
            shape: "ridge", material: "plant", level: 58, width: 29,
            points: [[281, 516], [319, 517], [359, 493], [389, 485]],
          },
          {
            shape: "area", material: "coastalRock", level: 26, edge: 9,
            points: [[486, 449], [520, 405], [544, 391], [576, 407], [568, 443], [534, 455]],
          },
        ],
      },
      fort,
      props: [
        {
          label: "朱塗りの透かし橋",
          parts: bridge,
          at: [[-353, 52, bridgeScale, 38]],
        },
        {
          label: "松島湾を望む観瀾亭",
          parts: kanrantei,
          at: [[535, 102, 1.51, 337]],
        },
        {
          label: "観瀾亭裏手の松島博物館",
          parts: museum,
          at: [[463, 18, 1.22, 337]],
        },
        {
          label: "松島湾の遊覧船・仁王丸",
          parts: nioMaru,
          at: [[-409, 402, 1.58, 12]],
        },
        {
          label: "仁王島",
          parts: [
            "e -4 0 3 20 11 5 slate", "b -2 0 6 15 9 4 3 ash",
            "b -5 1 9 12 7 2 .9 tan", "e 3 -1 10 9 6 5 ash",
            "l 4 -1 10 1 0 17 3.5 tan", "l 1 0 16 3 0 25 2.6 ash",
            "b 3 -1 24 8 5 2 1 tan", "b 4 0 27 7 4 1.55 .7 iv",
            "e 2 -.7 30 4.9 3.7 2 tan", "e 0 -.8 32 3 2.5 1.3 ash",
            "e -12 -1 10 5 3 1.55 moss",
          ],
          at: [[26, 425, 1.36, 348]],
        },
        {
          label: "四つの洞門の鐘島",
          parts: bellIsland,
          at: [[-185, 266, 1.4, 21]],
        },
        {
          label: "島のクロマツ",
          parts: [
            "l -5 2 0 -7 2 10 2.8 wood", "l -7 2 10 1 1 22 1.75 tea",
            "l -6 1 11 -13 4 16 1.65 tea", "l -2 1 16 13 -4 22 1.4 wood",
            "l 2 0 20 15 1 25 1.3 tea", "e -12 4 17 8 5 3.6 moss",
            "e 11 -4 22 11 5 3.8 moss", "e 4 1 24 10 7 4.6 moss",
            "e 3 2 27 7 5 2.1 moss", "e 15 1 25 7 4.3 2.6 lime",
          ],
          at: [[-430, 106, .87, 14], [-415, 123, 1.05, 14], [-567, 216, .94, 341],
            [-544, 232, 1.09, 18], [-522, 246, .84, 341], [-29, 338, 1.04, 19],
            [116, 491, 1.13, 26], [152, 497, .88, 26], [349, 497, 1.09, 328],
            [373, 489, .94, 328], [396, 481, .8, 341]],
        },
        {
          label: "磯の小さな松と草地",
          parts: [
            "l -8 4 0 -7 5 9 1.8 tea", "l -7 5 8 -13 6 13 1.2 wood",
            "l -6 5 10 1 1 14 1.15 wood", "e -11 5 13 8 4.5 3 moss",
            "e -1 1 15 7 5 3 moss", "e 6 2 3 7 5 3 lime",
            "e 11 -4 3 8 5 3.7 moss", "e -2 -4 2 6 5 3 moss",
          ],
          at: [[-414, 96, .75, 19], [-570, 251, .89, 341], [-516, 225, .77, 18],
            [-384, 259, .9, 341], [-361, 250, .84, 18], [-47, 345, .86, 19], [-13, 334, .72, 341],
            [100, 507, .92, 24], [136, 488, .75, 24], [287, 518, .9, 328], [315, 528, .85, 328],
            [516, 427, .75, 21], [541, 415, .87, 341]],
        },
        {
          label: "丘陵のアカマツ林",
          parts: [
            "l -8 2 0 -8 2 19 2.6 tea", "l -9 2 12 -15 2 17 1.5 wood",
            "l -8 2 15 -1 4 23 1.35 wood", "l 8 -4 0 9 -3 23 2.3 tea",
            "l 8 -4 15 15 -1 21 1.3 tea", "e -15 2 18 7 6 4 moss",
            "e -2 3 23 9 7 4.7 moss", "e 11 -3 23 9 6 5 moss",
            "e 13 2 25 7 5 2 moss", "e 3 -5 16 6 4 3 lime",
          ],
          at: [[209, -284, 1, 344], [237, -274, 1.12, 13], [264, -270, .89, 344],
            [290, -246, .96, 13], [412, -234, 1.03, 337], [446, -232, 1.12, 13],
            [472, -221, .91, 337], [491, -197, .93, 344], [486, 73, .86, 13],
            [526, 32, 1.12, 337], [562, 18, 1.22, 337], [584, 52, .93, 13]],
        },
      ],
    });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      features: [
        ...base.terrain.features.map(feature => feature.shape === "ridge" && feature.points[0][1] < 0 ? {
          ...feature, width: 113,
          points: [[-663, -510], [-477, -474], [-361, -486], [-246, -469], [-101, -455], [44, -364],
            [207, -320], [361, -278], [537, -222]],
        } : feature),
        {shape: "line", points: [[-418, -339], [-372, -301], [-329, -267]], width: 19, material: "path", level: 35, edge: 6},
        {shape: "line", points: [[-325, 1], [-328, 14], [-331, 23]], width: 13, material: "path", level: 35, edge: 3},
        {shape: "line", points: [[-390, 101], [-395, 105], [-408, 118]], width: 12, material: "coastalRock", level: 31.5, edge: 4},
      ],
    },
    fort: [
      ...base.fort,
      "b 0 18 17 4.8 4.4 9 .4 void", "b 0 13 17 4.5 .8 9 .3 deep",
      "l -6 18 8 -6 18 27 .95 tea", "l 6 18 8 6 18 27 .95 tea", "l -6 18 27 6 18 27 1.15 tan",
    ],
    props: base.props.map(prop => {
      if (prop.label === "朱塗りの透かし橋") return {
        ...prop,
        at: [[-362, 63, 1.57, 38]],
        parts: [
          ...prop.parts,
          ...prop.parts.filter(part => part.startsWith("a 10 "))
            .map(part => part.replace(/^a 10 (\S+) (\S+) 10 /, "a -10 $1 $2 -10 ")),
          "a -8 -22 0 -8 -22 22 1.9 deep", "a -8 21 0 -8 21 22 1.9 deep",
        ],
      };
      if (prop.label === "島のクロマツ") return {...prop, at: prop.at.map(([side, depth, ...rest]) => {
        if (side === -415) return [-425, 126, ...rest];
        if (side === -29) return [-35, 348, ...rest];
        return [side, depth, ...rest];
      })};
      if (prop.label === "磯の小さな松と草地") return {...prop, at: prop.at.map(([side, depth, ...rest]) => side === -414 ? [-431, 105, ...rest] : [side, depth, ...rest])};
      return prop;
    }),
  }, 63))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
