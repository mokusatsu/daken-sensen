"use strict";

registerJapanFieldRevision("aomori", base => {
  const quayEdge = [[-930, 428], [-610, 428], [-610, 555], [-465, 555], [-416, 605], [-416, 830]];
  const cargoWater = [[-1010, -524], [-766, -524], [-766, 428], ...quayEdge.slice(1), [-1010, 830]];
  const walk = [[-488, 231], [-493, 331], [-455, 392], [-364, 416], [-236, 408], [-155, 372], [-63, 333]];
  const bollards = base.props.find(prop => prop.label === "埠頭の係船柱");

  return withJapanFortEntrance({
    ...base,
    site: "青森市 ねぶたの家 ワ・ラッセ西の広場と青森港（浜町埠頭の荷役岸壁を手前に配置）",
    description: "ワ・ラッセ前の西の広場には人形ねぶたと太鼓が並ぶ。岸沿いには青い屋根の上屋と荷役場があり、遊歩道の先には黄色い八甲田丸が浮かぶ。",
    sources: [...base.sources,
      ["国土交通省 青森港湾事務所 浜町埠頭の施設配置と荷役風景", "https://www.pa.thr.mlit.go.jp/aomori/090/030/020/20200101033000.html"],
    ],
    terrain: {
      ...base.terrain,
      colors: {...base.terrain.colors, cargoPaving: "#96999d", loadingPaving: "#777e86", trafficPaint: "#d7be83"},
      features: [
        ...base.terrain.features.filter(feature => !["stationLawn", "gardenGrass"].includes(feature.material)),
        {shape: "area", points: [[-754, 381], [-617, 347], [-510, 342], [-466, 382], [-465, 487], [-400, 564], [-374, 625], [-382, 788], [-776, 808]], material: "cargoPaving", level: 35, edge: 8},
        {shape: "area", points: [[-611, 377], [-522, 372], [-477, 406], [-477, 541], [-611, 541]], material: "loadingPaving", level: 35, edge: 5},
        {shape: "area", points: cargoWater, material: "water", level: 6, edge: 4},
        {shape: "line", points: quayEdge, width: 12, material: "rock", level: 19, edge: 4},
        {shape: "line", points: [[-905, 420], [-602, 420], [-602, 547], [-462, 547], [-408, 601], [-408, 830]], width: 7, material: "seawall", level: 35, edge: 2},
        {shape: "line", points: [[-606, 390], [-534, 384], [-486, 420], [-486, 532], [-594, 532]], width: 3, material: "trafficPaint", level: 35, edge: 1},
        ...[-585, -563, -541, -519].map(side => ({shape: "line", points: [[side, 499], [side, 531]], width: 2, material: "trafficPaint", level: 35, edge: 1})),
        {shape: "line", points: [[-623, 376], [-562, 365], [-485, 363], [-455, 392]], width: 13, material: "westPaving", level: 35, edge: 3},
        {shape: "line", points: walk, width: 13, material: "dockPaving", level: 35, edge: 4},
        {shape: "line", points: [[-474, 344], [-436, 365], [-372, 366], [-296, 344], [-222, 309], [-155, 264]], width: 6, material: "plazaStone", level: 35, edge: 3},
        {shape: "line", points: [[-374, 526], [-402, 489], [-455, 392]], width: 11, material: "dockPaving", level: 35, edge: 3},
      ],
    },
    props: [
      ...base.props.filter(prop => !["埠頭の係船柱", "駅前公園のパーゴラ", "駅前公園の壁泉"].includes(prop.label)).map(prop => {
        if (prop.label === "港と駅前の植栽") return {...prop, at: prop.at.filter(([side, depth]) => side > 0 || depth < 250)};
        if (prop.label === "西の広場の案内板とベンチ") return {...prop, at: [[-506, 253, 1.05, 85], [-349, 327, 1.03, 3], [-443, 343, 1.08, 22], [572, 141, .97, 10]]};
        return prop;
      }),
      {...bollards, at: [...bollards.at, [-590, 541, 1.15, 0], [-551, 541, 1.08, 0], [-506, 541, 1.09, 0], [-456, 553, 1.05, 42], [-420, 592, 1, 62], [-401, 630, 1.06, 90]]},
      {
        label: "浜町埠頭の青い上屋",
        parts: [
          "b 0 0 1 36 15 1 .6 slate", "b 0 0 12 35 14 10 .8 ash",
          "l -34 14 19 34 14 19 1 steel", "l -34 14 4 34 14 4 .9 slate",
          ...[-23, 0, 23].flatMap(x => [
            `b ${x} 14 11 8 1 7 .5 deep`, `b ${x} 15 12 6.8 .7 6.3 .4 steel`,
            `l ${x-6} 16 13 ${x+6} 16 13 .6 ash`, `l ${x-6} 16 9 ${x+6} 16 9 .6 ash`,
          ]),
          ...Array.from({length: 8}, (_, row) => `b 0 0 ${22+row} 37 ${16-row*1.9} .74 .3 sky`),
          "l -35 0 30 35 0 30 1.1 ice", "l -35 16 22 35 16 22 1.05 sky",
          "b 0 15 21 32 4 1.2 .5 steel", "l -34 18 20 34 18 20 .95 sky",
        ],
        at: [[-544, 408, 1.65, 0]],
      },
      {
        label: "荷役岸壁のパレットと袋荷",
        parts: [
          "b 0 0 1 9 7 .85 .4 wood", "l -8 6 1 8 6 1 1 tea",
          "b 0 0 3 8 6 1.3 .8 tan", "b -.8 1 6 7.4 5 1.85 1.25 iv",
          "b .2 .2 9 6.7 4.6 1.35 .8 ash", "l -3 5 2 -3 5 9 .65 tea", "l 3 5 2 3 5 9 .62 tea",
        ],
        at: [[-585, 476, 1.3, 0], [-567, 476, 1.2, 0], [-549, 476, 1.2, 0], [-525, 506, 1.25, 0], [-506, 506, 1.18, 2]],
      },
      {
        label: "荷置き場のフォークリフト",
        parts: [
          "b 0 0 3 7 4 2 .7 sun", "b 3 0 7 3.6 4 2.4 .6 gold", "b 0 0 6 2.2 2 2 .6 deep",
          ...[-5, 4].flatMap(x => [-3.8, 3.8].map(y => `e ${x} ${y} 2 2.2 1.5 2.1 ink`)),
          "a -6 -2 3 -6 -2 12 1 deep", "a -6 2 3 -6 2 12 1 deep", "l -6 -2 11 -6 2 11 .75 steel",
          "l -12 -2 2 -6 -2 3 .7 slate", "l -12 2 2 -6 2 3 .7 slate", "b .5 0 11 4 3 .6 .4 gold",
          "a 3 3 8 3 3 11 .65 deep", "a 3 -3 8 3 -3 11 .65 deep",
        ],
        at: [[-520, 471, 1.55, 12]],
      },
      {
        label: "浜町岸壁の小型貨物船",
        parts: [
          "e 0 0 4 35 9 3.9 ink", "e 0 0 8 33 8 2.9 red", "b -2 0 10 25 6.5 .95 .7 steel",
          "b -2 0 12 17 5.8 2.1 .45 deep", "b -2 0 13 16 5 .9 .4 slate", "l -17 0 14 13 0 14 .65 steel",
          "b -24 0 15 5 5.6 5 .5 iv", "b -24 0 21 5.8 6.3 1.2 .55 ice",
          "b -20 0 18 1.3 4.4 1.4 .25 sky", "b -24 6 18 3.4 1 1.3 .25 sky",
          "l -26 0 20 -26 0 34 1.05 steel", "l -30 0 29 -22 0 29 .75 steel",
          "a 24 0 11 24 0 23 .8 deep", "l 16 0 20 28 0 23 .88 steel",
          "l 13 7 11 30 4 11 .85 steel", "l -30 4 11 -17 8 11 .85 steel",
        ],
        at: [[-545, 573, 1.3, 180]],
      },
    ],
  }, 60);
});
