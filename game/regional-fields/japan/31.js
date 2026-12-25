"use strict";

(() => {
  const cafe = [
      "b 0 -1 1 28 24 1 1 ash", "b 5 26 1 11 6 1 1 ash", "b 5 24 3 8 5 1 0 steel",
      "b 0 -8 13 17 15 11 1 wood", "b 0 -11 26 17 12 12 1 tan",
      "b 1 -5 36 29 24 1.4 0 steel", "b 2 -6 38 27 23 1 0 tan",
      "b 0 -10 44 11 9 6 0 wood",
    ];
    // 木の壁を上に行くほど前へ送り、展望階段とデッキを屋根の下に通す。
    for (let z = 4; z < 36; z++) {
      const edge = 6 + z * .48;
      cafe.push(`b 0 ${edge} ${z} ${16 + z * .31} 2.2 .75 0 tan`);
      for (const x of [-13, -8, -3, 2, 7, 12, 17]) {
        cafe.push(`b ${x + z * .04} ${edge + 2.1} ${z} .55 .6 .72 0 wood`);
      }
    }
    cafe.push("b 4 23 12 10 1.6 9 0 steel", "b 4 25 12 9 1 7.9 0 sky",
      "b 4 26 8 3 1 4.5 0 deep", "b 4 25 22 10 1 1.2 0 tan",
      "b 4 26 14 9 1 .8 0 steel", "b -5 26 13 .65 1 8 0 steel",
      "b 13 26 13 .65 1 8 0 steel", "l -3 26 15 2 26 19 .8 ice", "l 7 26 14 12 26 19 .8 ice");
    for (let step = 0; step < 16; step++) {
      const z = 3 + step * 2.07;
      const y = 27 - step * 2.78;
      cafe.push(`b -23 ${y} ${z} 4.5 1.6 1.1 0 slate`, `b -23 ${y + 1.1} ${z + .8} 4.6 .7 .52 0 ash`);
      if (step % 4 === 0) cafe.push(`l -27 ${y} ${z} -27 ${y} ${z + 6.5} .75 steel`);
    }
    cafe.push("l -27 27 9 -27 -17 42 1.25 steel", "l -20 27 3 -20 -17 35 1.1 slate",
      "b 0 17 41 29 .65 .7 0 steel", "b 28 -4 41 .65 21 .7 0 steel",
      "l -21 16 39 -21 16 51 1.15 steel", "l 23 16 39 23 16 49 1.15 steel",
      "b -24 -15 33 8 16 1.2 0 wood");
    for (const x of [-29, -19, -9, 1, 11, 21, 28]) {
      cafe.push(`l ${x} 17 37 ${x} 17 41 .8 steel`);
    }
    for (let x = -29; x <= 32; x += 3) {
      const z = 51 - x * .055;
      cafe.push(`b ${x} -4 ${z} 1.5 ${26 - x * .08} 1.25 0 ${x % 2 ? "wood" : "tan"}`,
        `b ${x} -4 ${z + 1.2} 1.5 ${24 - x * .08} .52 0 ash`);
    }

    function duneSedge(tufts) {
      const parts = [];
      for (const [x, y, z, spread] of tufts) {
        parts.push(`l ${x} ${y} 0 ${x + spread} ${y} ${z} .72 moss`,
          `e ${x + spread} ${y} ${z} 1.05 1.06 2.25 gold`,
          `l ${x} ${y} 1 ${x - 3} ${y - 3} ${z * .55} .82 lime`,
          `l ${x} ${y} 0 ${x + 4} ${y + 2} ${z * .47} .73 moss`);
      }
      return parts;
    }
    const drySedge = duneSedge([[-14,1,10,-3],[-8,-3,15,-2],[-4,3,13,-3],[2,-4,17,-2],[8,1,10,-2]]);
    const lowSedge = duneSedge([[-6,-2,11,-1],[-3,2,14,1],[3,3,10,2],[7,-3,8,3],[12,-4,6,1]]);

    const flowers = ["l -14 1 1 10 -4 1 1.05 moss", "l -5 1 1 0 7 1 .83 moss"];
    for (const [x,y,z] of [[-10,1,3],[-4,1,4],[1,6,5],[8,-3,3]]) {
      flowers.push(`e ${x} ${y - 2} 1.6 2.55 2.1 1.2 moss`,
        `e ${x} ${y} ${z} 2.55 2.24 1.5 pink`, `e ${x} ${y} ${z+1} .95 .92 .68 iv`);
    }
    const duneShrub = [
      "l -8 2 1 6 -2 5 1.2 wood", "l -3 0 1 -10 -4 5 1.1 wood", "l 0 0 1 3 4 7 1.1 wood",
      "e -8 -3 6 5.2 3.45 2.5 moss", "e -5 3 5 4.4 3.6 2.65 moss", "e 5 -2 7 6.2 4.1 3.1 moss",
      "e 2 4 8 4.2 3.2 2.6 lime", "e -10 -4 8.5 2.15 1.55 1.4 lil", "e 7 -2 9.5 2.55 1.6 1.45 lil",
      "e 3 4 10.5 1.95 1.5 1.35 gum",
    ];

    const lakesidePines = [
      "l -17 2 0 -19 2 21 2 tea", "l 1 -4 0 2 -3 29 2.2 tea", "l 17 3 0 16 2 19 1.8 wood",
      "l 1 -3 13 -6 -1 22 1.21 wood", "l 16 2 11 25 2 19 1.12 tea",
      "e -19 0 21 11 7.5 4 moss", "e -14 1 25 8.3 7.3 3.1 moss",
      "e -6 -2 24 8 6.35 4.05 moss", "e 2 -4 31 10 7.7 4.5 moss",
      "e 15 1 21 9.8 7.2 4 moss", "e 24 3 21 8.8 6.1 3.2 moss",
      "e 4 -5 34 5.8 5.9 2.2 lime", "e -20 4 24 5.4 5.7 2.25 lime",
    ];
    const lakesideBrush = [
      "l 5 -3 0 7 -2 18 1.52 tea", "l 6 -2 9 14 -1 17 1.18 wood",
      "e 7 -2 19 9 7 5.5 moss", "e 14 -1 16 7.5 5.6 4.2 moss",
      "e -11 2 5 9 7.5 5.2 moss", "e -3 -2 7 8 6 6.1 lime",
      "e 17 3 4 7.2 5 4.85 moss", "e -13 0 8 5 4.65 4 lime",
    ];
    const boardwalk = [
      "b 0 0 4 15 5.6 1.15 .3 wood", "b 0 0 5.2 15 5.35 .76 .2 tan",
      "a 8 -4.6 0 8 -4.6 8 .74 tea", "a 8 4.6 0 8 4.6 8 .74 tea",
      "l -15 -4.6 8 15 -4.6 8 .77 wood",
    ];
    for (const x of [-12,-7,-2,3,8,13]) boardwalk.push(`b ${x} 0 6 .46 5.3 .42 0 tea`);
    const lilies = ["e -13 2 .7 4.2 3.4 1.05 moss", "e -8 -3 .6 3.7 3.1 .95 moss", "e 0 1 .65 4.3 3.55 1.02 sea",
      "e 6 3 .68 3.6 3.05 .95 moss", "e 11 -2 .7 4.4 3.6 .94 sea", "e 17 2 .66 3.3 2.7 .9 moss"];
    lilies.push("v -7 -2 1.5 1.55 1.22 1.4 foam", "v 10 -2 1.6 1.55 1.45 1.5 pink", "e 10 -2 2 .78 .77 .7 iv");

    const seaEdge = [
      [-960,-345],[-758,-354],[-570,-372],[-382,-389],[-205,-411],[-48,-417],
      [104,-427],[263,-452],[427,-474],[593,-479],[756,-483],[970,-477],
    ];
    const baseField = ({
      id: 31, key: "tottori", prefecture: "鳥取県", name: "馬の背の砂丘",
      site: "鳥取市・鳥取砂丘", landmark: "タカハマカフェ",
      description: "日本海との境に砂丘列が続き、馬の背の稜線の内側にはオアシスとすり鉢状のくぼ地がある。砂丘の南には、砂に谷をせき止められてできた多鯰ヶ池が広がる。",
      sources: [
        ["鳥取砂丘ビジターセンター・鳥取砂丘中心部探検マップ", "https://www.sakyu-vc.com/jp/wp-content/uploads/2019/02/tankenmap201810.pdf"],
        ["鳥取砂丘ビジターセンター・砂丘の植物", "https://www.sakyu-vc.com/jp/nature_cat/plant/"],
        ["鳥取県・鳥取砂丘のカフェ", "https://www.pref.tottori.lg.jp/301690.htm"],
        ["隈研吾建築都市設計事務所・鳥取砂丘会館 タカハマカフェ", "https://kkaa.co.jp/project/tottori-takahama-cafe/"],
        ["鳥取県・鳥取砂丘と多鯰ヶ池の成り立ち", "https://www.pref.tottori.lg.jp/93953.htm"],
        ["鳥取県・鳥取砂丘・多鯰ヶ池の地図", "https://www.pref.tottori.lg.jp/secure/413767/200707map.pdf#page=3"],
        ["鳥取市観光コンベンション協会・多鯰ヶ池の木道と水辺", "https://www.torican.jp/feature/tanegaike-tanegaike"],
      ],
      terrain: {
        type: "dunes", base: "land",
        colors: {
          ground:"#d6b680", water:"#4e89a6", rock:"#a8875d", plant:"#7f8956", path:"#eed096", sky:"#c5e0dd",
          sand:"#d6b680", beach:"#e0c598", strand:"#b8ab8c", dune:"#e2be7d", sandBowl:"#cda870",
          wetSand:"#a79a72", oasisPool:"#799f92", woodland:"#829464", lakeWater:"#4e7e76", reed:"#96a271",
        },
        features: [
          {shape:"area", points:[[-960,-920],[970,-920],[970,900],[-960,900]], material:"sand", level:35, edge:15},
          {shape:"ridge", points:[[339,290],[410,308],[482,329],[563,377]], width:94, material:"woodland", level:64, edge:13},
          {shape:"ridge", points:[[-737,366],[-628,378],[-554,404],[-500,444]], width:87, material:"woodland", level:48, edge:13},
          {shape:"line", points:seaEdge, width:46, material:"beach", level:20, edge:21},
          {shape:"line", points:seaEdge, width:13, material:"strand", level:6, edge:7},
          {shape:"ridge", points:[[-750,-306],[-573,-328],[-381,-346],[-191,-369],[-23,-380],[155,-391],[324,-409],[459,-422],[618,-431]], width:48, material:"beach", level:57, edge:10},
          {shape:"ridge", points:[[-125,-371],[-48,-340],[20,-308],[83,-278],[166,-249],[235,-265],[312,-295],[404,-351]], width:112, material:"dune", level:100, edge:18},
          {shape:"ridge", points:[[209,-203],[260,-193],[316,-199],[374,-226]], width:54, material:"dune", level:79, edge:11},
          {shape:"ridge", points:[[-653,96],[-552,132],[-472,169],[-419,150],[-369,151],[-315,174],[-271,222],[-259,280],[-285,327],[-344,351],[-405,327],[-463,271]], width:57, material:"dune", level:75, edge:13},
          {shape:"area", points:[[-447,208],[-407,186],[-363,188],[-325,209],[-299,246],[-303,278],[-333,306],[-372,313],[-411,300],[-446,262]], material:"sandBowl", level:21, edge:32},
          {shape:"ridge", points:[[-491,297],[-478,339],[-441,385],[-386,411],[-326,420],[-275,445]], width:57, material:"beach", level:63, edge:12},
          {shape:"area", points:[[-255,223],[-207,193],[-164,190],[-127,205],[-102,228],[-115,260],[-161,281],[-214,278],[-255,255]], material:"wetSand", level:27, edge:17},
          {shape:"area", points:[[-234,227],[-201,211],[-159,210],[-135,220],[-126,238],[-150,255],[-190,259],[-221,251]], material:"oasisPool", level:20, edge:13},
          {shape:"area", points:[[72,439],[112,396],[182,375],[244,390],[278,371],[338,366],[407,383],[484,412],[518,458],[554,490],[563,557],[509,618],[392,661],[281,656],[156,627],[83,580],[39,514]], material:"woodland", level:38, edge:25},
          {shape:"area", points:[[99,459],[134,427],[192,417],[249,426],[287,404],[327,400],[381,412],[452,431],[478,464],[470,498],[495,521],[519,559],[484,601],[397,632],[315,633],[251,607],[203,611],[145,585],[112,548],[85,509]], material:"reed", level:27, edge:14},
          {shape:"area", points:[[110,473],[142,440],[194,428],[239,439],[283,422],[327,414],[380,426],[438,443],[464,468],[449,485],[421,492],[444,513],[493,537],[501,563],[472,590],[397,620],[318,616],[260,593],[212,596],[159,575],[125,542],[101,504]], material:"lakeWater", level:16, edge:13},
          {shape:"area", points:[...seaEdge,[970,-910],[-960,-910]], material:"water", level:0, edge:16},
        ],
      },
      fort: cafe,
      props: [
        {label: "砂丘斜面のコウボウムギ", at: [[-331,184,.98,17],[-290,203,1.17,351],[-268,220,.91,339],[239,-207,1.02,14],[266,-220,.8,345]], parts: drySedge},
        {label: "砂のくぼ地のコウボウムギ", at: [[-243,253,.86,19],[-215,278,1.06,349],[-174,280,.92,11],[286,-222,.73,21]], parts: lowSedge},
        {label: "ハマヒルガオ", at: [[-187,296,1.04,351],[-157,317,1.25,335],[-121,323,.84,16],[-432,193,.92,18]], parts: flowers},
        {label: "砂丘入口のハマゴウ", at: [[-426,162,1.25,15],[-406,181,.86,346],[-383,176,1.1,39]], parts: duneShrub},
        {label: "砂丘と池のクロマツ林", at: [[-595,394,1.31,3],[-532,409,1.11,13],[-481,422,1.1,342],[121,413,1.06,34],[315,381,1.12,349],[379,358,1.18,13],[451,377,1.29,344],[515,407,1.2,37]], parts: lakesidePines},
        {label: "湖畔林の縁", at: [[-571,439,1.12,15],[-501,452,1.05,26],[87,436,1.09,344],[202,409,.95,46],[293,394,1.13,349],[410,414,1.2,23],[503,454,1.13,56],[551,494,1.04,3]], parts: lakesideBrush},
        {label: "多鯰ヶ池の木道", span:30, runs:[[[104,482],[125,461],[150,449],[180,441],[213,443],[242,456]]], parts: boardwalk},
        {label: "湖畔の弁天堂", at: [[171,404,1.05,319]], parts: [
          "b 0 1 2 17 12 2 1 slate", "b 0 -2 12 13.2 8.5 8 0 wood", "b 0 7 12 6 1.1 7 0 deep",
          "a 11 8 4 11 8 20 1.28 red", "b 0 8 6 14 3.3 1.2 0 tan", "b 0 14 1 7 4 1 0 ash",
          "b 0 -1 21 17 12 1.3 .5 slate", "b 0 -1 24 16 8 1.35 0 deep",
          "b 0 -1 26.5 14 4.2 1.35 0 deep", "l -12 -1 29 12 -1 29 .99 slate",
        ]},
        {label: "湖のスイレンの群生", at: [[157,482,.86,23],[187,464,1.04,347],[226,478,.98,14],[270,474,1.1,32],[407,468,.94,351],[461,555,1.02,44],[420,579,1.16,348],[389,599,.88,29]], parts: lilies},
        {label: "砂丘の風向風速計", angle: 349, at: [[-396,127,1.27]], parts: [
          "b 0 0 1 6 5 1 1 ash", "l 0 0 1 0 0 23 1.28 steel",
          "l -10 0 21 10 0 21 .84 slate", "l 0 -8 21 0 8 21 .84 slate",
          "e -10 0 21 2.1 1.5 1.6 deep", "e 10 0 21 2.1 1.5 1.6 deep",
          "e 0 -8 21 1.5 2.1 1.6 deep", "e 0 8 21 1.5 2.1 1.6 deep",
          "l 0 0 22 7 0 26 1.05 red",
        ]},
      ],
    });

  const finalField = (base => {
    const seaDepths = new Map([[-382, -406], [-205, -432], [-48, -435]]);
    const cafeSite = {
      shape: "area", material: "sand", level: 35, edge: 22,
      points: [[-389, -386], [-368, -387], [-296, -326], [-283, -287],
        [-340, -216], [-370, -207], [-455, -272], [-463, -297]],
    };
    const lakeside = new Map([
      ["砂丘と池のクロマツ林", new Map([[121, [97, 439]], [315, [390, 401]], [379, [423, 353]]])],
      ["湖畔林の縁", new Map([[202, [128, 423]], [293, [335, 389]]])],
      ["湖畔の弁天堂", new Map([[171, [76, 482]]])],
    ]);
    const fortScale = 1.6;
    return withJapanFortEntrance({
      ...base,
      fortScale,
      terrain: {
        ...base.terrain,
        features: [
          ...base.terrain.features.map(feature => {
            if (feature.material !== "water" && feature.material !== "strand" &&
                !(feature.material === "beach" && feature.shape === "line")) return feature;
            return {...feature, points: feature.points.map(([x, y]) => [x, seaDepths.get(x) ?? y])};
          }),
          cafeSite,
        ],
      },
      props: base.props.map(prop => {
        const positions = lakeside.get(prop.label);
        if (!positions) return prop;
        return {...prop, at: prop.at.map(([x, y, ...style]) => [...(positions.get(x) ?? [x, y]), ...style])};
      }),
    }, 52, 4 * fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
