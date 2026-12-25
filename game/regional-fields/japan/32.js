"use strict";

(() => {
  const hall = [
      "b 0 -3 1 26 23 1 1 slate", "b 0 -3 3 24 21 1 1 ash",
      "b 0 -3 10 22 19 1.4 0 wood", "b 0 -3 20 17 15 9 0 tea",
      "b 0 13 20 17 1 7.5 0 tan", "b 8 15 20 4.1 1.8 7 0 deep",
      "b 8 16 20 .7 1 7 0 tea", "b 0 17 11 21 3 1 0 tan",
      "b 8 30 1 6 4 1 0 ash", "b 8 28 2.5 5 4 1 0 wood",
      "b 8 25 4.5 5 4 1 0 wood", "b 8 22 6.5 5 4 1 0 wood",
      "b 8 19 8.5 5 4 1 0 wood", "l 13 30 4 13 18 13 1.15 tea", "l 3 30 4 3 18 13 1.15 tea",
      "b 0 8 8 22 1 1 0 tea", "b 0 -3 27 22 20 1 0 wood",
    ];
    for (const x of [-17, -8, 8, 17]) {
      for (const y of [-17, 12]) hall.push(`l ${x} ${y} 4 ${x} ${y} 27 1.4 wood`);
    }
    for (const x of [-20, -16, -12, -8, -4, 0, 4]) {
      hall.push(`b ${x} 18 12 .6 1.5 2 0 tea`);
    }
    // 妻入りの大屋根と、棟の両端で交差する二組の千木。
    for (let level = 0; level <= 22; level++) {
      const x = 25.5 - 24 * (level / 22) ** .66;
      hall.push(`b 0 -3 ${28 + level} ${x} ${24 - level * .12} .8 0 tea`);
      if (level < 18) hall.push(`b 0 ${21 - level * .12} ${28 + level} ${x * .76} .65 .65 0 deep`);
    }
    hall.push("l 0 -27 50 0 21 50 1.85 deep", "a 6 19 45 -10 21 59 1.65 deep",
      "a 6 -22 45 -10 -22 59 1.65 deep", "v 0 20 46 2 1.4 2 gold",
      "a 10 15 18 12 15 18 .8 gold");
    for (const y of [-13, -4, 5]) hall.push(`l -5 ${y} 51 5 ${y} 51 1.25 slate`);

    const rope = [
      "b 0 -2 2 18 11 2 1 slate", "b 0 -3 9 15 9 6 1 tea",
      "b 0 7 8 13 1 4 0 deep", "a 14 9 3 14 9 16 1.5 wood",
      "b 0 -2 15 19 12 1 0 slate", "b 0 -2 19 16 9 1 0 tea",
      "b 0 -2 22 11 6 1 0 wood", "l -9 -2 24 9 -2 24 1.3 deep",
      "e -7 10 12 8 2.3 2.3 gold", "e 5 10 13 9 2.2 2.2 tan",
    ];
    for (const x of [-10, -3, 4, 10]) {
      rope.push(`l ${x - 2} 12 11 ${x + 1} 12 14 .65 gold`,
        `t ${x} 10 6 6 1.7 .7 .87 gold`);
    }

    const shoreline = [
      [-951,27],[-736,84],[-582,147],[-465,219],[-371,281],[-268,339],
      [-151,377],[-24,407],[116,436],[259,460],[440,481],[613,488],[920,473],
    ];
    const pineWalk = [[-280,87],[-195,157],[-108,227],[-21,299],[69,371]];

    const pineWide = [
      "l 0 0 0 -3 1 12 2.7 tea", "l -3 1 12 3 0 26 2.2 wood",
      "l -1 1 13 -15 -1 20 1.7 wood", "l 0 0 17 12 3 25 1.62 tea",
      "l 1 0 22 3 -4 31 1.35 tea", "e -14 -1 21 10 6 3.5 moss", "e -10 -3 24 7.3 6 3.65 moss",
      "e 11 2 26 9 6 3.9 moss", "e 5 -3 30 9 6.7 3.6 moss", "e 3 -4 33 6.6 5.1 2.5 lime",
    ];
    const pineTall = [
      "l -1 0 0 3 1 15 2.75 tea", "l 3 1 15 0 -1 31 2 wood", "l 0 -1 31 -2 0 37 1.2 tea",
      "l 3 0 16 -6 -4 23 1.3 wood", "l 2 0 22 12 1 27 1.61 tea",
      "e -7 -4 25 7.35 6 3.65 moss", "e 10 0 29 8.1 5 3.7 moss", "e -2 0 34.5 7 6 3.95 moss",
      "e -3 -1 38 5.45 4.8 2.5 moss", "e 8 0 30 5 3.25 2.2 lime",
    ];
    const pineYoung = [
      "l 0 0 0 1 1 15 1.65 tea", "l 0 0 6 -7 -1 11 1.13 wood", "l 1 1 10 6 1 15 1.1 wood",
      "e -6 0 12 6.2 4.2 2.85 moss", "e 5 1 16 6.1 4.7 3.6 moss", "e 2 -2 18 4.6 4.5 2.65 lime",
    ];

    const shrineRow = [
      "b 0 -2 1 32 12 1 1 slate", "b 0 -2 4 31 11 1.3 0 ash", "b 0 -2 11 30 9 6.4 0 tan",
      "b 0 8 5 31 1.4 1 0 wood", "b 0 8 16 31 1.4 1 0 tea",
      "b 0 -2 18 33 13 1.2 0 slate", "b 0 -2 20 32 10 1.25 0 wood",
      "b 0 -2 22 31 7 1.15 0 wood", "b 0 -2 24 30 4 1.15 0 wood",
      "l -29 -2 26 29 -2 26 1.25 deep",
    ];
    for (let x = -27; x <= 27; x += 3) {
      shrineRow.push(`b ${x} 7 11 1.15 1.08 3.7 0 tea`, `b ${x} 8 11 .62 .7 3.05 0 deep`);
    }
    const shrineFence = [
      "b 0 0 1.4 15 2.65 1.45 .4 ash", "b 0 0 3 15 2.15 .7 .2 slate",
      "b 0 0 10.5 15 .91 .77 0 tea",
    ];
    for (const x of [-12,-8,-4,0,4,8,12]) shrineFence.push(`b ${x} 0 7 .61 1 4 .1 tan`);

    const shrineGrove = [
      "l -18 1 0 -18 1 23 1.6 tea", "l -3 -4 0 -5 -4 30 2.2 wood", "l 16 1 0 17 0 23 1.65 tea",
      "e -18 1 22 10 8 9 moss", "e -16 -1 27 8 6 6.8 moss",
      "e -5 -4 27 12 8 13 moss", "e -1 -4 33 8 7 10 moss",
      "e 17 0 21 11 8 9 moss", "e 19 3 25 8 7 7.5 lime", "e 9 -1 14 8 6 6.8 moss",
    ];
    const bronzeGate = [
      "a 12 0 1 11.5 0 29 1.85 sea", "a 12 0 1 12 0 3 2.33 deep",
      "b 0 0 20 15 1.45 1 0 sea", "b 0 0 28 17 2 1.1 0 moss",
      "b 0 0 30 18 2.6 1.23 0 sea", "a 14 0 31 20 0 32 1.02 sea",
      "b 0 1.45 24 1.5 .68 2.25 0 steel",
    ];

    const baseField = ({
      id: 32, key: "shimane", prefecture: "島根県", name: "稲佐の浜と出雲の社",
      site: "出雲市・稲佐の浜と出雲大社", landmark: "出雲大社御本殿",
      description: "弁天島の岩から白い砂浜が長く弧を描く。浜を出た神迎の道は松の参道へつながり、八雲山の麓に千木の交差する御本殿が立つ。",
      sources: [
        ["出雲観光協会・稲佐の浜", "https://www.izumo-kankou.gr.jp/spot/213"],
        ["出雲観光協会・出雲大社", "https://izumo-kankou.gr.jp/special/676"],
        ["出雲大社・御本殿", "https://izumooyashiro.or.jp/precinct/keidai-index/gohonden"],
        ["出雲大社・神楽殿", "https://izumooyashiro.or.jp/kaguraden"],
        ["出雲大社・境内全域図", "https://izumooyashiro.or.jp/precinct/zeniki"],
        ["島根県観光連盟・出雲大社周辺図", "https://www.kankou-shimane.com/and_goen/wp-content/uploads/sites/14/2023/06/2023_goen_pamphlet_web.pdf#page=12"],
      ],
      terrain: {
        type: "coast", base: "land",
        colors: {
          ground:"#a0a571", water:"#467da1", rock:"#7d7469", plant:"#416958", path:"#c8b894", sky:"#c8d9d1",
          grove:"#749061", beach:"#e1cda5", wetBeach:"#bba990", foam:"#9cbebc", stream:"#688e8f", paving:"#cec4a8",
          shrineYard:"#b0a58a",
        },
        features: [
          {shape:"ridge", points:[[-507,-385],[-386,-400],[-227,-393],[-100,-364],[30,-335],[161,-322],[300,-349],[469,-371]], width:141, material:"plant", level:90, edge:13},
          {shape:"ridge", points:[[157,-257],[190,-213],[230,-185],[274,-160]], width:63, material:"grove", level:72, edge:13},
          {shape:"area", points:[[-950,-56],[-735,-13],[-576,58],[-420,157],[-334,194],[-239,251],[-125,294],[12,334],[174,367],[351,396],[545,411],[740,417],[950,399],[950,573],[-950,573]], material:"beach", level:25, edge:32},
          {shape:"line", points:shoreline, width:35, material:"wetBeach", level:11, edge:13},
          {shape:"area", points:[...shoreline,[950,900],[-951,900]], material:"water", level:0, edge:12},
          {shape:"line", points:[[-671,121],[-581,157],[-485,213],[-397,268]], width:4, material:"foam", level:2, edge:3},
          {shape:"line", points:[[-195,371],[-101,400],[32,429],[168,455],[275,474],[397,490],[544,505],[669,507]], width:4, material:"foam", level:2, edge:3},
          {shape:"ridge", points:[[-612,102],[-573,115],[-546,146],[-522,156]], width:24, material:"rock", level:56, edge:5},
          {shape:"area", points:[[-396,255],[-370,261],[-336,277],[-311,297],[-313,321],[-335,337],[-366,333],[-386,312],[-398,284]], material:"beach", level:10, edge:9},
          {shape:"line", points:[[-337,264],[-322,223],[-285,189],[-245,180],[-209,167],[-195,157]], width:10, material:"path", level:35, edge:4},
          {shape:"line", points:[[-326,-206],[-320,-102],[-316,-25],[-304,37],[-280,87]], width:16, material:"path", level:35, edge:4},
          {shape:"line", points:[[303,-380],[336,-334],[356,-292],[362,-244],[341,-182],[332,-135],[361,-86],[406,-55],[454,-43]], width:7, material:"stream", level:42, edge:3},
          {shape:"line", points:pineWalk, width:36, material:"grove", level:35, edge:14},
          {shape:"line", points:pineWalk, width:13, material:"paving", level:35, edge:3},
          {shape:"area", points:[[-577,-191],[-510,-171],[-444,-127],[-402,-84],[-390,-39],[-438,-22],[-508,-64],[-579,-111]], material:"shrineYard", level:35, edge:12},
          {shape:"area", points:[[176,-240],[263,-251],[328,-236],[354,-199],[323,-160],[251,-150],[192,-173]], material:"shrineYard", level:43, edge:16},
          {shape:"line", points:[[-425,-41],[-397,-7],[-356,19],[-310,36]], width:9, material:"paving", level:35, edge:3},
        ],
      },
      fort: hall,
      props: [
        {label: "弁天島と沖御前神社", angle: 328, at: [[-345,299,1.42]], parts: [
          "e 0 0 3 22 13 4 ash", "b -3 0 7 16 10 5 4 slate", "e -8 -2 12 13 10 12 slate",
          "e 4 0 11 11 9 10 steel", "b -4 -2 18 8 6 4 2 ash", "e -11 -4 22 8 5 4 moss",
          "e -5 -6 25 5 4 3 moss", "b 2 -1 22 5 4 1 1 slate", "b 2 -2 25 4 3 3 1 iv",
          "b 2 1 25 2 .8 1.8 0 wood", "b 2 -2 28 5 4 1 0 deep", "b 2 -2 30 3 3 1 0 slate",
          "l -1 6 17 0 6 25 1 ash", "l 6 6 17 5 6 25 1 ash",
          "l -3 6 23 8 6 23 .8 iv", "l -3 6 26 8 6 26 1 iv",
        ]},
        {label: "参道に枝を広げる松", at: [[-297,110,1.17,352],[-234,103,1.09,27],[-162,154,1.14,337],[-68,294,1.15,32],[57,335,1.03,64]], parts: pineWide},
        {label: "参道の背の高い松", at: [[-263,134,.98,24],[-215,171,1.15,352],[-110,259,1.09,28],[-42,254,1.13,75]], parts: pineTall},
        {label: "参道の若い松", at: [[-281,124,.83,56],[-133,175,.9,39],[-91,270,.8,339],[-11,337,.83,10]], parts: pineYoung},
        {label: "神楽殿を囲む木立", at: [[262,-253,1.11,14],[340,-229,.94,71]], parts: [
          "l -8 -1 0 -8 0 14 1.7 tea", "l 6 2 0 9 3 19 1.55 wood",
          "e -8 0 15 8.2 7 7.1 moss", "e -10 -2 19 6.4 5.15 5.3 moss",
          "e 9 2 21 9 7.7 9.3 moss", "e 11 3 23 6.4 6 6.2 lime",
        ]},
        {label: "神楽殿の大しめ縄", angle: 326, at: [[297,-231,1.28]], parts: rope},
        {label: "出雲大社の銅鳥居", at: [[-297,62,1.17,332]], parts: bronzeGate},
        {label: "十九社の連なる扉", at: [[-483,-131,1.25,331],[225,-183,1.02,356]], parts: shrineRow},
        {label: "社を囲む玉垣", span:30, runs:[[[-551,-155],[-521,-96],[-461,-66],[-418,-25]],[[188,-195],[217,-160],[267,-149]]], parts: shrineFence},
        {label: "八雲山の社叢", at: [[-592,-244,1.17,17],[-546,-245,1.03,36],[-429,-310,1.09,337],[-94,-343,1.03,17],[-23,-305,1.16,353],[58,-289,.92,44],[382,-262,1.08,347],[436,-280,1.07,27]], parts: shrineGrove},
        {label: "屏風岩の割れ目", at: [[-568,127,1.19,35]], parts: [
          "b -8 0 7 15 9 7 3 slate", "b -11 -2 16 11 8 8 2 steel", "b -11 -4 24 8.2 7 3.2 2 ash",
          "b 7 0 9 9 8.2 9 2 slate", "b 9 -1 17 6.2 7 3 1.4 steel",
          "l -4 8 9 -5 5 24 1.3 deep", "l 3 8 4 3 5 17 1.2 slate", "e -16 -4 25 5.4 5 2.3 moss",
        ]},
      ],
    });

  const finalField = (base => {
    const bronzeGate = [-318, 114];
    const pineWalkStart = [-272, 140];
    const shrineCourt = {
      shape: "area", material: "shrineYard", level: 35, edge: 22,
      points: [[-400, -385], [-380, -389], [-304, -324], [-297, -286],
        [-344, -218], [-385, -210], [-463, -272], [-469, -301]],
    };
    const shrineGrounds = new Map([
      ["参道に枝を広げる松", new Map([[-234, [-267, 153]], [-162, [-202, 204]], [57, [25, 372]]])],
      ["参道の背の高い松", new Map([[-215, [-222, 180]], [-110, [-117, 268]], [-42, [-81, 303]]])],
      ["参道の若い松", new Map([[-133, [-144, 188]]])],
      ["出雲大社の銅鳥居", new Map([[-297, bronzeGate]])],
      ["十九社の連なる扉", new Map([[-483, [-516, -130]]])],
      ["八雲山の社叢", new Map([[-429, [-455, -334]]])],
    ]);
    const fortScale = 1.58;
    return withJapanFortEntrance({
      ...base,
      fortScale,
      terrain: {
        ...base.terrain,
        features: base.terrain.features.flatMap(feature => {
          if (feature.shape !== "line") return [feature];
          const [start] = feature.points;
          if (start[0] === -326) {
            const points = [[-330, -267], ...feature.points.slice(0, 3), [-321, 43], bronzeGate, pineWalkStart];
            return [shrineCourt, {...feature, points}];
          }
          if (start[0] === -280) return [{...feature, points: [pineWalkStart, ...feature.points.slice(1)]}];
          return [feature];
        }),
      },
      props: base.props.map(prop => {
        const positions = shrineGrounds.get(prop.label);
        if (!positions) return prop;
        return {...prop, at: prop.at.map(([x, y, ...style]) => [...(positions.get(x) ?? [x, y]), ...style])};
      }),
    }, 55, 8 * fortScale);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
