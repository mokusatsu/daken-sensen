"use strict";

(() => {
  const tower = [
      "b 0 -2 2 22 18 2 1 steel", "b 0 -4 7 19 14 4 0 iv",
      "b 0 11 7 16 1 3 0 ash", "b 0 12 7 5 1 4 0 deep",
      "b 0 15 11 10 4 1 0 red", "b 0 16 2 8 5 1 0 iv", "b 0 21 1 9 4 1 0 steel",
    ];
    for (let z = 11; z <= 43; z++) {
      const width = 11 - (z - 11) * .105;
      tower.push(`b 0 -3 ${z} ${width} ${width * .85} .5 0 iv`);
    }
    tower.push(
      "a 10 6 11 7 3 42 .8 slate", "a 7 2 41 15 11 45 .9 deep",
      "a 7 -8 41 15 -15 45 .9 deep", "b 0 -3 45 22 17 2 1 ash",
      "b 0 -3 51 21 16 6 1 sky",
    );
    for (const z of [45, 51, 57]) tower.push(`b 0 -3 ${z} 22 17 .8 .6 red`);
    for (const x of [-17, -12, -7, -2, 3, 8, 13, 18]) {
      tower.push(`l ${x} 13 45 ${x} 13 57 .65 foam`, `l ${x} -19 45 ${x} -19 57 .65 foam`);
    }
    for (const y of [-16, -11, -6, -1, 4, 9]) tower.push(`a 21 ${y} 45 21 ${y} 57 .65 foam`);
    tower.push("b 0 -3 58 21 16 1 1 ash");

    const basalt = [
      "e -3 -2 6 18 12 7 deep", "e 10 1 7 12 10 9 slate",
      "t -14 -1 0 19 5.5 4.1 .9 deep", "t -7 -4 1 27 5.8 4.6 1.2 slate",
      "t 1 -6 1 34 5.1 4.4 .9 slate", "t 7 -3 0 29 5.5 4.2 1.25 slate",
      "t 15 0 1 23 5.2 3.9 .9 deep", "t 3 4 0 23 5.1 4.3 1.15 slate",
      "t -5 5 0 18 5.3 3.8 1.13 ash", "t 13 7 0 14 4.8 3.4 1.1 slate",
      "l -9 0 5 -8 1 25 .9 deep", "l 6 0 4 5 0 31 .85 deep",
      "e 1 -7 34 4.2 3.8 1.6 ash", "e 9 -4 27 3.4 4.1 2.4 steel",
    ];
    const coastalPine = [
      "l 2 0 0 0 1 26 2.2 tea", "l 0 1 12 -9 1 19 1.5 wood", "l 0 1 17 11 -3 25 1.4 tea",
      "e -9 1 22 9 6 3.8 moss", "e 8 -3 26 10 7 4.8 moss", "e -2 2 28 9 7 4 moss",
      "e 3 0 33 6 4 3.2 lime", "e 12 -2 22 6 4 2.9 moss",
    ];
    const coastGrass = [
      "e -8 0 4 8 4 4 moss", "e 2 2 4 7 5 4 moss", "e 9 0 4 6 5 4 moss",
      "l -8 0 1 -3 0 10 .9 lime", "l 0 2 1 4 1 13 .85 moss", "l 7 2 1 13 2 10 .9 lime",
      "l 13 -1 1 18 -2 8 .8 tea", "e -4 1 7 5 3 2.8 moss",
    ];
    function shop(width, depth, roof, awning) {
      const parts = [
        `b 0 -2 1 ${width} ${depth + 1} 1 1 slate`, `b 0 -3 10 ${width - 1} ${depth - 1} 8.5 0 tea`,
        `b 0 ${depth - 3} 10 ${width - 3} 1 5.5 0 deep`, `b 0 ${depth - 1} 7 ${width - 3} .8 1.4 0 wood`,
        `b 0 ${depth + 2} 15 ${width - 1} 5 1.1 .8 ${awning}`, `b 0 ${depth + 6} 13 ${width - 1} 1.3 1.3 .5 ${awning}`,
        `a ${width - 3} ${depth + 5} 2 ${width - 3} ${depth + 5} 15 1 wood`,
      ];
      for (let z=0; z<=9; z++) parts.push(`b 0 -3 ${19 + z} ${width + 2 - z * .48} ${depth + 2 - z * (depth + 1) / 9} .55 0 ${roof}`);
      for (const x of [-7,0,7]) parts.push(`b ${x} ${depth - 2} 10 .7 1 4.2 0 iv`);
      return parts;
    }
    const landing = [
      "b 3 0 5 14 6.5 1 0 wood", "a 9 -5 0 9 -5 6 1.2 tea", "a 9 5 0 9 5 6 1.2 tea",
      "b 15 -2 4 4 5 1 0 tea", "l 9 5 6 9 5 10 1.1 wood", "l -8 5 6 -8 5 10 1.1 wood",
      "l -8 5 9 9 5 9 .65 tan",
    ];
    for (let x=-32; x<=-10; x+=2) {
      landing.push(`b ${x} 0 ${6 + (-x - 10) * .48} 1 5 1.05 0 wood`);
    }
    const rockSteps = [];
    for (let x=-32; x<=0; x+=2) {
      rockSteps.push(`b ${x} 0 ${1 - x * .46} 1.15 6 1.15 .4 steel`);
    }
    rockSteps.push("l -31 -5 19 0 -5 5 .7 slate", "l -31 -5 15 -31 -5 19 .75 slate", "l 0 -5 0 0 -5 5 .75 slate");
    const shore = [
      [-925,-40],[-754,17],[-618,32],[-513,63],[-467,119],[-419,174],[-365,207],
      [-336,151],[-305,108],[-267,104],[-243,118],[-226,160],[-205,198],[-171,258],
      [-135,245],[-109,271],[-80,301],[-26,322],[9,353],[55,354],[94,378],[136,397],
      [174,409],[217,465],[266,476],[303,456],[345,421],[393,419],[491,364],[612,387],
      [711,441],[925,414],[925,900],[-925,900],
    ];

    const baseField = ({
      id: 18, key: "fukui", prefecture: "福井県", name: "東尋坊の断崖",
      site: "坂井市三国町安島・東尋坊", landmark: "東尋坊タワー",
      description: "海が深く入る大池を、柱状節理の岬が両側から囲む。岩棚を降りると遊覧船の乗り場に出る。陸側では浜焼きの店が小路に沿って並び、道は海を望む台へ続く。左上には東尋坊タワーが立つ。",
      sources: [
        ["坂井市　東尋坊", "https://www.city.fukui-sakai.lg.jp/kankou/kanko-bunka/kanko/shizen/tojinbo.html"],
        ["坂井市公式観光ガイド　東尋坊タワー", "https://kanko-sakai.com/spot/k004/"],
        ["東尋坊観光遊覧船　船から見る絶景", "https://www.toujinbou-yuransen.jp/view/"],
        ["福井県観光連盟　東尋坊の楽しみ方ガイド", "https://www.fuku-e.com/feature/detail_268.html"],
        ["さかい観光局　東尋坊マップ", "https://kanko-sakai.com/kanko-sakai/wp-content/uploads/WEB%E7%94%A8_tojinbo_pamflet_2026_ol-1.pdf#page=2"],
        ["東尋坊観光遊覧船　乗り場案内", "https://www.toujinbou-yuransen.jp/boarding_point/"],
      ],
      terrain: {
        type: "coast", base: "land",
        colors: { ground: "#878871", water: "#257993", rock: "#706467", plant: "#687855", path: "#b7aa99", sky: "#9cb7c2",
          shelf: "#9a8b80", shallows: "#418797", fissure: "#58565d" },
        forms: [
          ["hill", 306, -360, 246, 121, 52, "plant"], ["hill", 533, -270, 171, 108, 38, "plant"],
        ],
        features: [
          { shape: "ridge", points: [[-753,-14],[-609,12],[-520,38],[-468,83],[-419,132],[-372,179]], width: 61, level: 86, edge: 14, material: "rock" },
          { shape: "ridge", points: [[-531,24],[-482,42],[-429,88],[-392,146],[-360,193]], width: 29, level: 78, edge: 6, material: "rock" },
          { shape: "ridge", points: [[-174,229],[-126,206],[-87,229],[-76,256],[-32,286],[29,321],[88,343],[139,374]], width: 67, level: 75, edge: 17, material: "rock" },
          { shape: "ridge", points: [[-114,214],[-97,251],[-48,276],[-2,308],[36,335]], width: 31, level: 71, edge: 8, material: "rock" },
          { shape: "area", points: shore, level: 0, edge: 5, material: "water" },
          { shape: "area", points: [[-374,194],[-344,181],[-313,142],[-280,122],[-257,122],[-263,144],[-290,174],[-322,200],[-362,219]], level: 17, edge: 9, material: "shelf" },
          { shape: "area", points: [[50,359],[93,360],[131,374],[151,400],[191,420],[180,444],[134,437],[112,411],[79,407],[62,385]], level: 13, edge: 6, material: "shelf" },
          { shape: "area", points: [[236,462],[281,453],[305,437],[347,432],[374,444],[360,477],[320,506],[273,514],[246,499]], level: 18, edge: 8, material: "shelf" },
          { shape: "area", points: [[-542,227],[-527,207],[-500,207],[-472,221],[-468,239],[-498,253],[-529,247]], level: 11, edge: 7, material: "rock" },
          { shape: "line", points: [[-658,180],[-562,226],[-544,237],[-532,264]], width: 12, level: 4, edge: 4, material: "shallows" },
          { shape: "line", points: [[-450,90],[-423,116],[-413,133],[-398,149]], width: 3.5, level: 63, edge: 1.5, material: "fissure" },
          { shape: "line", points: [[-78,264],[-47,267],[-16,295],[2,320]], width: 3.5, level: 61, edge: 1.5, material: "fissure" },
          { shape: "line", points: [[-337,-267],[-217,-172],[-106,-84],[9,7],[142,107],[268,215],[343,275]], width: 10, level: 35, edge: 3, material: "path" },
        ],
      },
      fort: tower,
      fortScale: 1.74,
      props: [
        { label: "商店街から展望台への小路", surface: true, parts: [
          "b 0 0 .6 18 7 .6 0 tan", "b 0 0 1 18 4 .28 0 wood", "b -8 1 1.1 6 1.3 .22 0 tan",
        ], span: 36, runs: [
          [[221,-87],[279,-79],[350,-69],[421,-55],[503,-42],[581,-28]],
          [[503,-42],[534,-11],[553,30],[566,76],[558,129],[560,158]],
        ] },
        { label: "断崖の岩柱", parts: basalt, at: [
          [-484,83,1.24,38],[-465,114,.89,45],[-410,151,1.04,42],[-385,169,1.11,32],
          [-135,222,1.02,37],[-109,256,.8,40],[-46,294,1.12,41],[43,316,.84,31],[63,346,1.03,25],
        ] },
        { label: "波打ち際の柱状節理", parts: [
          "e 0 1 4 17 11 4.5 deep", "t -10 -1 0 17 5 4 .85 slate", "t -2 -3 1 24 5.4 4.8 1.1 slate",
          "t 7 2 1 16 5 3.6 1.2 slate", "t 13 5 0 10 4.6 3.3 1.2 ash", "t -7 5 0 10 4.5 2.8 1.1 steel",
          "l 1 1 6 1 1 22 .8 deep", "e 6 -2 16 3 3 1.4 ash",
        ], at: [
          [-442,133,.72,31],[-342,192,1.19,314],[-323,164,.77,314],[-285,138,.93,328],
          [-21,307,.77,34],[81,382,1.04,38],[103,394,.81,35],[132,416,.73,32],[265,482,.88,342],[295,476,.69,339],
        ] },
        { label: "東尋坊観光遊覧船", parts: [
          "e 0 -1 3 10 24 4 iv", "e 0 1 5 10 26 2.4 sky", "e 0 20 6 6 7 2.4 sea",
          "b 0 -3 11 7 15 5 .7 foam", "b 0 13 12 6 1 3 0 deep",
          "b 0 -4 17 8 15 1 1 iv", "b 0 -8 19 6 6 1 0 red",
          "l 0 7 18 0 7 24 .9 ash", "b 0 7 24 2 .7 .6 0 iv",
          ...[-14, -9, -4, 1, 6].map(y => `a 7 ${y} 10 7 ${y} 14 1.45 sky`),
        ], at: [[-251,195,1.16,15],[21,453,.92,319]] },
        { label: "ろうそく岩", parts: [
          "e 0 1 5 11 10 5 slate", "t -2 0 2 33 6 3.3 .78 slate",
          "l -5 2 6 -3 0 29 1.5 deep", "e -2 0 35 4 3.8 3.2 ash", "e 6 -2 5 5 6 6 slate",
        ], at: [[-418, 283, 1.19]], angle: 322 },
        { label: "大池へ降りる石段", parts: rockSteps, at: [[-286,151,1.26,54]] },
        { label: "遊覧船の乗り場", parts: landing, at: [[-260,178,1.24,48]] },
        { label: "海産物の店", parts: shop(20,13,"slate","sea"), at: [[224,-124,1.07,10],[359,-103,1.12,9],[504,-80,.94,10]] },
        { label: "商店街の茶店", parts: shop(16,11,"deep","clay"), at: [[289,-116,1.04,6],[427,-91,1.12,10],[554,-71,.95,10]] },
        { label: "店先の荷台と浜焼き台", parts: [
          "b -7 0 3 8 4 2.3 1 wood", "k 10 0 1 2 3 1 slate", "b -6 0 6 8 4.5 1 0 tan",
          "b 8 -2 5 5 4 4 0 steel", "b 8 -2 9 5 4 .8 0 deep", "l 4 -3 10 12 -3 10 .75 clay",
          "l 4 -1 10 12 -1 10 .75 sun", "l 4 1 10 11 1 10 .65 clay",
        ], at: [[224,-91,1.11,10],[286,-84,.97,5],[371,-72,1.0,11],[445,-60,1.04,9],[514,-54,.89,10]] },
        { label: "浜の見晴らし台", parts: [
          "b 0 0 2 23 12 2 .8 slate", "b 0 0 4 22 11 1 0 wood", "b 0 9 9 20 .9 1.2 0 wood",
          "a 19 9 4 19 9 14 1.1 tea", "a 9 9 4 9 9 14 1.1 tea", "l 0 9 4 0 9 14 1.1 tea",
          "b 0 -3 7 11 3 1 0 wood", "a 9 -3 3 9 -3 7 1.1 slate", "b -16 -6 7 2.5 2.5 3.3 .6 ash",
        ], at: [[560,172,1.25,14]] },
        { label: "崖の上の風になびく草", parts: coastGrass, at: [
          [-616,4,.79,19],[-596,12,1.08,26],[-570,20,.87,24],[-549,26,.95,21],
          [-449,69,.72,35],[-433,79,.89,39],[-413,92,.74,33],
          [-188,201,.94,41],[-174,210,.8,31],[-157,216,.76,38],
          [-8,302,.72,31],[15,309,.91,24],[39,327,.79,28],
        ] },
        { label: "海側を向く松林", parts: coastalPine, at: [
          [68,-376,.9,20],[92,-355,1.1,35],[110,-385,.99,24],[133,-363,1.16,38],[153,-338,.83,33],
          [248,-327,.91,29],[269,-295,1.17,20],[290,-326,.96,17],[314,-286,1.08,30],[328,-309,.75,25],
          [450,-261,1.11,20],[471,-224,.86,31],[493,-251,1.22,27],[511,-225,.98,34],[536,-251,1.08,13],[550,-212,.89,20],
          [-639,-136,1.04,30],[-605,-123,1.13,29],[-568,-124,1.08,21],[-616,-172,.92,28],[-578,-166,1.02,24],
          [581,124,1.12,22],[611,138,1.21,28],[645,158,1.03,34],[620,182,.93,29],
        ] },
        { label: "松の下の低木", parts: [
          "e -11 0 6 10 6 6 moss", "e -1 -1 7 8 6 8 moss", "e 9 2 6 9 5 6 moss",
          "e -7 -1 10 5 4 3 lime", "e 7 2 10 6 4 4 moss",
        ], at: [[-560,-220,.92],[-538,-211,1.12],[-506,-202,.94],[203,-311,1.05],[355,-274,1.03],[385,-264,.92],[544,-201,1.04],[575,-192,.96]], angle: 30 },
      ],
    });

  const finalField = (base => {
    const eastCoast = ([side, depth, ...placement]) => [
      side, depth + Math.min(110, Math.max(0, (side + 258) * 1.05), Math.max(0, (356 - side) * .60)), ...placement,
    ];
    const coastProps = new Set(["断崖の岩柱", "波打ち際の柱状節理", "崖の上の風になびく草"]);
    const coastMaterials = new Set(["water", "shelf", "fissure"]);
    const features = base.terrain.features.map(feature => {
      if (coastMaterials.has(feature.material)) return {...feature, points: feature.points.map(eastCoast)};
      if (feature.shape !== "ridge" || feature.points[0][0] < -258) return feature;
      const broad = feature.width > 40;
      return {...feature, points: feature.points.map(eastCoast), width: broad ? 56 : 28, level: broad ? 65 : 60};
    });
    const landingWalk = [[-236,-187],[-222,-137],[-223,-79],[-245,-27],[-278,16],[-298,54],[-299,86],[-310,119]];

    return withJapanFortEntrance({
      ...base,
      terrain: {
        ...base.terrain,
        colors: {...base.terrain.colors, walk: "#b7ad98"},
        features: [
          ...features,
          {shape: "line", points: landingWalk, width: 12, level: 35, edge: 4, material: "walk"},
          {shape: "area", points: [[-328,106],[-316,101],[-299,104],[-289,115],[-298,128],[-317,129]],
            level: 35, edge: 4, material: "walk"},
        ],
      },
      fortScale: 1.60,
      props: base.props.map(prop => {
        if (coastProps.has(prop.label)) return {...prop, at: prop.at.map(eastCoast)};
        if (prop.label === "東尋坊観光遊覧船") return {...prop, at: [prop.at[0], eastCoast(prop.at[1])]};
        return prop;
      }),
    }, 44);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
