"use strict";

(() => {
  function stoneBase(x, y, width, depth, height) {
      return Array.from({length: height + 1}, (_, z) => {
        const setback = 6 * (1 - (1 - z / height) ** 2.3);
        const halfWidth = width - setback, halfDepth = depth - setback * .62;
        const slab = `b ${x} ${y} ${z} ${halfWidth} ${halfDepth} 1 0 slate`;
        return z % 3 !== 2 ? slab : [slab, ...[-.76, -.42, -.09, .32, .66].map((offset, index) =>
          `b ${x + offset * halfWidth} ${y + halfDepth} ${z - .4} 2.65 1 1 .5 ${index % 2 ? "ash" : "steel"}`)].join(";");
      });
    }

    function tiledRoof(x, y, z, width, depth, height) {
      return [
        `b ${x} ${y} ${z} ${width} ${depth} 1 0 slate`,
        ...Array.from({length: height}, (_, step) =>
          `b ${x} ${y} ${z + step + 1} ${width - step * .84} ${depth - step * (depth - 2) / (height - 1)} 1 0 deep`),
        `b ${x} ${y} ${z + height + 1} ${width - (height - 1) * .84} 1.3 1 0 slate`,
      ];
    }

    function gable(x, front, base, width, height) {
      return Array.from({length: height}, (_, rise) => {
        const halfWidth = width * (1 - rise / height) ** 1.65;
        const z = base + rise;
        return `b ${x} ${front} ${z} ${halfWidth} 2 1 0 iv;b ${x - halfWidth} ${front + 1} ${z} 1 2 1 0 slate;b ${x + halfWidth} ${front + 1} ${z} 1 2 1 0 slate`;
      });
    }

    const yaw = 309 * Math.PI / 180;
    function world(u, v) {
      const run = u - 500;
      return [-run * Math.sin(yaw) - v * Math.cos(yaw), run * Math.cos(yaw) - v * Math.sin(yaw)];
    }
    function placement(u, v, ...sizeAndAngle) {
      return [...world(u, v), ...sizeAndAngle];
    }
    const points = path => path.map(([u,v]) => world(u,v));
    const river = points([[-515,604],[-272,551],[-138,469],[-68,381],[22,326],[117,306],[257,303],
      [529,303],[762,303],[849,306],[932,299],[1003,277],[1078,222],[1143,163],
      [1236,125],[1360,84],[1540,22],[1710,-46]]);
    const moat = points([[-67,248],[-43,208],[4,187],[51,184],[94,196],[132,218],[134,238],
      [99,255],[65,259],[23,256],[-24,271],[-52,267]]);

    const baseField = ({
      id: 43,
      key: "kumamoto",
      prefecture: "熊本県",
      name: "坪井川と銀杏城",
      site: "熊本市中央区・熊本城と坪井川",
      landmark: "熊本城天守閣",
      description: "坪井川の長塀と行幸橋の先に備前堀が残る。茶臼山の石垣には白壁の櫓とイチョウが並び、川向こうには城下の瓦屋根が広がる。",
      sources: [
        ["熊本市『熊本城の地形と地質』", "https://www.city.kumamoto.jp/kiji00357322/3_57322_up_k2eejy8z.pdf"],
        ["熊本市『熊本水遺産』", "https://www.city.kumamoto.jp/kankyo/kiji00320561/index.html"],
        ["熊本市『長塀』", "https://www.city.kumamoto.jp/kiji00357322/3_57322_up_5t6elhqv.pdf"],
        ["熊本城『熊本城紹介』", "https://castle.kumamoto-guide.jp/about/"],
        ["熊本城『歴史』", "https://castle.kumamoto-guide.jp/history/"],
        ["熊本市『古樹の紹介』", "https://www.city.kumamoto.jp/kiji00353094/index.html"],
        ["熊本市『熊本城探検マップ』", "https://www.city.kumamoto.jp/kiji00357322/5_57322_410420_up_01jmgb7i.pdf#page=1"],
        ["国土交通省『特別史跡熊本城跡 長塀』", "https://www.mlit.go.jp/tagengo-db/R2-02022.html"],
        ["熊本市『特別史跡熊本城跡総括報告書』堀", "https://www.city.kumamoto.jp/kiji00319443/5_19443_143534_up_1UBYGJO2.pdf#page=7"],
        ["桜の馬場 城彩苑『桜の小路』", "https://www.sakuranobaba-johsaien.jp/wp-content/uploads/2019/03/228edc8cd321a017b7811f555d619c24.pdf#page=2"],
      ],
      terrain: {
        type: "river",
        base: "land",
        colors: {ground: "#a6a16d", water: "#4e7e83", rock: "#776f6d", plant: "#7c8e59", path: "#c5bba0",
          sky: "#b9c9d2", bank: "#8a8673", turf: "#8c9962", moat: "#537f84", street: "#b5ae98",
          court: "#bfb395", town: "#a7a08a"},
        forms: [],
        features: [
          {shape: "area", points: points([[-170,-506],[40,-567],[273,-583],[475,-550],[632,-510],[769,-450],
            [827,-383],[826,-326],[750,-326],[748,-255],[621,-255],[620,-285],[503,-283],
            [493,-234],[371,-234],[371,-268],[231,-266],[231,-226],[79,-226],[78,-252],[-63,-248],[-170,-302]]),
            material: "rock", level: 61, edge: 11},
          {shape: "area", points: points([[-143,-485],[44,-546],[263,-561],[465,-529],[624,-489],[752,-431],
            [809,-370],[806,-345],[732,-344],[727,-274],[643,-276],[640,-305],[489,-302],[474,-254],
            [391,-254],[389,-289],[215,-285],[203,-249],[105,-246],[102,-270],[-45,-267],[-143,-319]]),
            material: "turf", level: 61, edge: 15},
          {shape: "area", points: points([[-4,-523],[207,-548],[412,-519],[547,-470],[674,-409],
            [684,-356],[580,-356],[580,-330],[469,-330],[469,-309],[344,-310],[341,-341],[207,-341],
            [207,-317],[75,-320],[-4,-360]]), material: "rock", level: 81, edge: 8},
          {shape: "area", points: points([[15,-510],[203,-531],[401,-502],[533,-454],[654,-398],
            [660,-374],[562,-374],[560,-347],[450,-347],[449,-326],[363,-328],[360,-357],[188,-357],
            [186,-337],[89,-340],[15,-371]]), material: "plant", level: 81, edge: 15},
          {shape: "area", points: points([[57,-541],[227,-591],[431,-550],[556,-487],[560,-433],[508,-402],
            [369,-402],[369,-376],[254,-377],[252,-418],[130,-419],[57,-444]]), material: "rock", level: 97, edge: 8},
          {shape: "area", points: points([[74,-529],[226,-571],[418,-534],[538,-478],[541,-447],[495,-417],
            [350,-418],[347,-392],[270,-393],[270,-433],[146,-438],[74,-454]]), material: "turf", level: 97, edge: 13},
          {shape: "area", points: points([[35,-51],[157,-110],[279,-116],[371,-89],[433,-57],[458,8],[381,70],
            [258,95],[158,75],[63,40]]), material: "court", level: 35, edge: 38},
          {shape: "line", points: points([[93,20],[174,8],[260,-3],[376,10],[507,7],[626,0],[763,-5],[886,0]]),
            width: 12, material: "path", level: 35, edge: 6},
          {shape: "line", points: points([[236,18],[236,-85],[313,-84],[313,-157],[385,-157],[385,-208],[460,-207],[460,-246]]),
            width: 11, material: "path", level: 43, edge: 5},
          {shape: "line", points: river, width: 76, material: "turf", level: 31, edge: 16},
          {shape: "line", points: river, width: 55, material: "bank", level: 19, edge: 9},
          {shape: "line", points: river, width: 42, material: "water", level: 7, edge: 5},
          {shape: "line", points: points([[157,231],[450,231],[677,231],[891,231]]),
            width: 15, material: "rock", level: 42, edge: 5},
          {shape: "area", points: moat, material: "bank", level: 28, edge: 13},
          {shape: "area", points: points([[-52,246],[-29,218],[9,201],[50,199],[93,210],[117,223],
            [117,237],[89,248],[52,246],[17,244],[-20,257],[-43,256]]), material: "moat", level: 22, edge: 9},
          {shape: "line", points: points([[143,165],[143,222],[143,247]]), width: 12, material: "path", level: 35, edge: 5},
          {shape: "line", points: points([[143,362],[143,408],[129,465],[95,543]]), width: 12, material: "path", level: 35, edge: 5},
          {shape: "area", points: points([[194,431],[359,424],[498,430],[537,486],[505,535],[333,549],[207,510]]),
            material: "town", level: 35, edge: 20},
          {shape: "area", points: points([[595,428],[753,427],[830,436],[857,492],[792,525],[624,513]]),
            material: "town", level: 35, edge: 18},
          {shape: "line", points: points([[31,424],[154,413],[269,396],[486,392],[678,392],[839,395],
            [941,378],[1051,332],[1161,246],[1244,196],[1448,133]]), width: 13, material: "street", level: 35, edge: 4},
        ],
      },
      fort: [
        ...stoneBase(-9, -6, 24, 21, 16), ...stoneBase(20, 3, 14, 15, 12),
        "b -9 28 1 8 5 1 0 ash", "b -9 24 3 8 5 1 0 slate", "b -9 20 5 8 5 1 0 ash",
        "b -9 14 9 6 2 5 1 deep", "b -9 15 11 5 2 3 0 ink", "b -9 17 14 7 2 1 0 slate",
        "b -9 -6 21 17 14 5.5 0 ink", "b -9 8 25 17 1 2 0 iv",
        ...[-19, -10, -1, 6].map(x => `b ${x} 9 23 1.3 1 2.3 0 deep`),
        ...tiledRoof(-9, -6, 27, 22, 17, 7), ...gable(-9, 9, 28, 16, 10),
        "b -9 -6 36 13 9 5.6 0 ink", "b -9 4 38 13 1 1.2 0 iv",
        ...tiledRoof(-9, -6, 40, 17, 12, 5), ...gable(-9, 4, 41, 10, 7),
        "b -9 -6 47 11 6 4.5 0 ink", "b -9 1 49 11 1 1 0 iv",
        ...[-16, -9, -2].map(x => `b ${x} 2 47 1.8 1 2 0 slate`),
        ...tiledRoof(-9, -6, 51, 13, 9, 5),
        ...Array.from({length: 15}, (_, index) => {
          const dx = index - 7;
          const z = 48 + 4 * Math.exp(-((dx / 3.5) ** 2));
          return `b ${-9 + dx} 2 ${z} 1 2 1 0 iv;b ${-9 + dx} 3 ${z + 1} 1 2 1 0 slate`;
        }),
        "l -20 -6 57 -21 -6 60 1.1 steel", "l 2 -6 57 3 -6 60 1.1 steel",
        "b 20 3 17 9.5 10 5.5 0 ink", "b 20 13 21 9.5 1 1.3 0 iv",
        ...tiledRoof(20, 3, 22, 13.5, 12, 6), ...gable(20, 14, 23, 10, 6),
        "b 20 3 30 8 8 4 0 ink", "b 20 11 32 8 1 1.2 0 iv",
        ...tiledRoof(20, 3, 34, 10, 10, 5),
        "l 12 3 40 11 3 42 1 steel", "l 28 3 40 29 3 42 1 steel",
      ],
      props: [
        {
          label: "東竹の丸の白壁の櫓",
          parts: [
            "b 0 0 2 24 12 2 1 slate", "b 0 0 10 22 10 6 0 iv", "b 0 0 6 22 10.5 2.5 0 ink",
            "b 0 10 11 8 1 2.5 0 deep", "b 0 11 10 6 1 1 0 steel",
            "b -14 10 11 3 1 2.3 0 deep", "b 14 10 11 3 1 2.3 0 deep",
            "b 0 -10 10 18 1 1.4 0 ash", ...tiledRoof(0, 0, 16, 25, 13, 7),
            ...gable(0, 10, 17, 12, 6), "l -19 0 22 -20 0 25 1 steel", "l 19 0 22 20 0 25 1 steel",
          ],
          at: [placement(587, -291, 1.42, 35), placement(758, -321, 1.3, 126)],
        },
        {
          label: "郭の櫓門",
          parts: [
            "b -16 0 5 9 11 5 1 slate", "b 16 0 5 9 11 5 1 slate",
            "b -12 1 11 3 5 9 0 wood", "b 12 1 11 3 5 9 0 wood", "b 0 0 18 24 10 2.5 0 ink",
            "b 0 0 24 23 9 4 0 iv", "b 0 9 24 6 1 2.2 0 deep", "k 14 9 24 2.2 1.2 2 ash",
            ...tiledRoof(0, 0, 28, 27, 12, 6), "a 20 1 34 26 11 29 1 slate",
          ],
          at: [placement(460, -243, 1.1, 39)],
        },
        {
          label: "郭を囲む漆喰塀",
          parts: [
            "b 0 0 2 20 4 2 0 slate", "b 0 0 5 20 3 2 0 ink", "b 0 0 9 20 3 2.5 0 iv",
            "b 0 0 12 20 4.5 1 0 deep", "b 0 0 13 20 2.5 1 0 slate", "b 0 0 14 20 1 1 0 deep",
          ],
          span: 40,
          runs: [points([[505,-264],[534,-282],[561,-284]]), points([[619,-284],[668,-285],[706,-294],[728,-313]]),
            points([[788,-318],[813,-331],[802,-358]])],
        },
        {
          label: "坪井川沿いの長塀",
          parts: [
            "b 0 0 4 20 8 4 0 slate", "b 0 0 9 20 6 2 0 slate",
            ...[-16, -8, 0, 8, 16].map((x, index) =>
              `b ${x} -7 4 3.8 1.8 2.1 .5 ${index % 2 ? "steel" : "ash"};b ${x} 7 4 3.8 1.8 2.1 .5 ${index % 2 ? "ash" : "steel"}`),
            "b 0 0 12 20 4 2.2 0 ink", "b 0 0 15 20 4 1.5 0 iv",
            "b 0 0 17 20 5.5 1 0 deep", "b 0 0 18 20 3.7 1 0 slate", "b 0 0 19 20 1 1 0 deep",
          ],
          at: Array.from({length: 16}, (_, index) => placement(174 + index * 46, 231, 1.2)),
          angle: 39,
        },
        {
          label: "城内のイチョウ",
          parts: [
            "l -1 0 0 2 -1 28 3.1 tea", "l 0 0 1 -3 2 12 1.8 wood",
            "l 1 -1 12 -10 2 27 1.8 wood", "l 1 0 16 11 -3 30 1.7 tea",
            "l 2 -1 21 3 1 35 1.7 tea", "e -8 1 26 9 7 8 sun", "e 9 -2 28 9 7 7 gold",
            "e -4 2 33 9 7 7 gold", "e 3 -1 37 8 6 5 gold", "e 4 3 29 7 7 5 sun",
            "e -11 2 27 5 4 4 gold", "v 8 2 33 5 4 5 sun",
          ],
          at: [placement(330, 211, 1.43, 347), placement(404, -286, .98, 16),
            placement(446, -283, .77, 72), placement(627, -332, 1.12, 282)],
        },
        {
          label: "城と川辺のクスノキ",
          parts: [
            "l 0 0 0 1 -1 21 3 wood", "l 0 0 7 -11 0 20 2.5 wood", "l 1 -1 11 11 -4 23 2.1 wood",
            "e -9 0 22 10 8 7 moss", "e 9 -3 24 10 9 7 moss", "e 2 3 25 14 10 8 moss",
            "e -6 3 27 7 6 4 lime", "e 2 1 30 9 7 6 moss", "e 10 0 28 6 7 4 lime",
          ],
          at: [
            placement(-89, 196, .77, 226), placement(-53, 183, 1.18, 15), placement(-18, 174, .94, 334),
            placement(223, 211, .85, 8), placement(254, 215, 1.08, 355), placement(280, 208, .79, 137),
            placement(219, 424, 1.19, 64), placement(254, 450, .95, 146), placement(288, 437, 1.1, 95),
            placement(614, 412, .84, 250), placement(642, 425, 1.16, 284), placement(680, 409, .95, 296),
            placement(235, -301, .85, 24), placement(270, -327, 1.16, 89), placement(304, -291, .92, 71),
            placement(709, -320, 1.14, 156), placement(743, -294, .79, 121), placement(772, -331, .95, 254),
            placement(5, -215, 1.12, 10), placement(-28, -184, .88, 241), placement(48, -228, 1.04, 115),
            placement(855, -255, 1.33, 131), placement(877, -272, 1.11, 339), placement(910, -253, .94, 52),
            placement(955, -293, 1.4, 340), placement(992, -319, 1.01, 218), placement(945, -342, .99, 58),
            placement(423, 509, 1.14, 114), placement(472, 519, 1.2, 266), placement(568, 456, .89, 309),
            placement(1051, 342, .97, 143), placement(1120, 339, 1.11, 13), placement(1207, 270, .88, 200),
          ],
        },
        {
          label: "城下の格子戸の町家",
          parts: [
            "b 0 0 2 20 12 2 1 slate", "b 0 0 10 19 11 7 0 wood", "b 0 0 19 18 10 4 0 iv",
            "b 0 11 9 15 1 4 0 ink", "b 0 11 19 13 1 2.3 0 deep", "b 0 12 13 19 4 1 0 deep",
            ...[-15,-10,-5,0,5,10,15].map(x => `b ${x} 12 9 1 1 4 0 tan`),
            ...tiledRoof(0, 0, 23, 22, 13, 8), "b -10 15 2 6 3 1 0 ash", "b 20 -2 17 1 5 2 0 tea",
          ],
          at: [placement(149, 487, 1.35, 205), placement(278, 532, 1.23, 218), placement(373, 489, 1.38, 212),
            placement(518, 476, 1.18, 38), placement(772, 460, 1.36, 205), placement(1081, 361, 1.31, 317),
            placement(1199, 297, 1.18, 315)],
        },
        {
          label: "瓦屋根の蔵",
          parts: [
            "b 0 0 2 13 15 2 0 slate", "b 0 0 12 12 14 9 0 iv", "b 0 0 7 12 14.5 4 0 deep",
            "b 0 14 10 5 1.5 5 0 ink", "b 0 15 18 5 1 2 0 ash", "b 0 -14 17 3 1 2 0 deep",
            ...tiledRoof(0, 0, 21, 15, 16, 7), "b 0 16 14 9 2.5 1 0 slate",
          ],
          at: [placement(214, 477, 1.21, 39), placement(329, 540, 1.14, 132), placement(470, 472, 1.1, 215),
            placement(831, 464, 1.18, 207), placement(1137, 339, 1.08, 316)],
        },
        {
          label: "行幸橋",
          parts: [
            "k 14 0 12 3 8 12 slate", "b 0 0 24 16.5 7 2 0 ash", "b 0 0 26 16.5 6 1 0 slate",
            "b 0 7 30 16.5 1 1 0 iv", "b 0 -7 30 16.5 1 1 0 iv",
            "a 12 7 26 12 7 31 1 iv", "a 12 -7 26 12 -7 31 1 iv",
          ],
          at: [placement(143, 270, 1.08), placement(143, 306, 1.08), placement(143, 342, 1.08)],
          angle: 129,
        },
      ],
    });

  const finalField = (base => {
    const fortScale = 1.58;
    const heading = 309*Math.PI/180, sin = Math.sin(heading), cos = Math.cos(heading);
    const place = (u, v, ...rest) => [-(u-500)*sin-v*cos, (u-500)*cos-v*sin, ...rest];
    const wallBank = [157,450,677,891].map(u => place(u, 257));
    const terrain = {
      ...base.terrain,
      features: base.terrain.features.map(feature => feature.material === "rock" && feature.shape === "line" && feature.width === 15 ? {
        ...feature, points: wallBank,
      } : feature),
    };
    const camphorBank = [[199,365],[246,378],[295,366]];
    const props = base.props.map(prop => {
      if (prop.label === "坪井川沿いの長塀") return {
        ...prop, at: prop.at.map((point, index) => place(174+index*46, 257, ...point.slice(2))),
      };
      if (prop.label === "城内のイチョウ") return {
        ...prop, at: [place(348, -251, ...prop.at[0].slice(2)), ...prop.at.slice(1)],
      };
      if (prop.label === "城と川辺のクスノキ") return {
        ...prop, at: prop.at.map((point, index) => camphorBank[index-3] ? place(...camphorBank[index-3], ...point.slice(2)) : point),
      };
      return prop;
    });
    return withJapanFortEntrance({...base, fortScale, terrain, props}, 34*fortScale, -9*fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
