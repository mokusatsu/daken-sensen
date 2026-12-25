"use strict";

(() => {
  const gallery = [
      "b 0 -2 2 29 23 2 1 slate", "b 0 -2 5 27 21 2 1 ash",
      "b 0 26 1 21 7 1 0 ash", "b 0 23 3 20 7 1 0 iv", "b 0 21 5 19 6 1 0 ash",
      "b 0 -10 18 24 14 13 1 tan", "b 0 3 20 21 1.5 13 0 iv",
      "b 0 5 14 5 1.4 8 0 deep", "b 0 6 14 .65 .5 7.5 0 tea",
      "b -22 12 19 3.3 4 13 .35 iv", "b 22 12 19 3.3 4 13 .35 iv", "b 0 -1 32 26 22 2 0 tan",
      "b 0 -1 35 28 23 1.8 0 iv", "b 0 -1 38 29 24 1 0 ash",
    ];
    // 正面の二本のイオニア式円柱に、柱頭の渦巻きと縦筋を付ける。
    for (const x of [-10, 10]) {
      gallery.push(`t ${x} 17 6 21 3.5 2.65 1 iv`, `b ${x} 17 7 3.9 3.9 .7 1 ash`,
        `b ${x} 17 28 4 3.3 1.1 .65 tan`, `b ${x} 17 30 4.3 3.6 .8 0 iv`);
      for (const offset of [-2.4, 2.4]) {
        gallery.push(`e ${x+offset} 19 28 1.75 1.55 1.7 iv`, `r ${x+offset} 20 28 1.05 .52 y tan`,
          `l ${x+offset} 19.5 9 ${x+offset*.77} 19 25 .55 tan`);
      }
    }
    for (const x of [-16,0,16]) {
      gallery.push(`e ${x} 4.5 23 3.45 1.4 3.4 tan`, `e ${x} 5.5 23 2.65 1 2.6 deep`,
        `l ${x} 6 21 ${x} 6 25 .55 ash`);
    }
    for (let z = 0; z < 12; z++) {
      gallery.push(`b 0 -1 ${38 + z} ${28 - z * 2.34} 22 .8 0 tan`,
        `b 0 22 ${38 + z} ${24 - z * 2.03} .8 .85 0 iv`);
    }
    gallery.push("a 28 23 38 0 23 50 1.3 iv", "a 28 -22 38 0 -22 50 1.2 deep",
      "l 0 23 50 0 -24 50 1.25 deep", "v 0 23 52 1.7 1.45 2.6 tan");
    for (const x of [-24, -20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20, 24]) {
      gallery.push(`b ${x} 21.5 36 1.05 1.8 .8 0 tan`);
    }

    const storehouse = [
      "b 0 -1 2 19 12 2 1 slate", "b 0 -1 13 18 11 11 0 iv",
      "b 0 10 7 18 1 4.9 0 deep", "b 0 11 12 18 1 1 0 iv",
      "b 0 12 9 3 1 8 0 wood", "b 0 13 9 2 1 7.5 0 deep",
      "b 0 -1 22 20 13 1 0 slate",
    ];
    for (let z = 0; z <= 7; z++) {
      storehouse.push(`b 0 -1 ${23 + z} 19 ${12 - z * 1.48} .8 0 deep`);
    }
    storehouse.push("l -20 -1 31 20 -1 31 1.2 slate", "a 18 10 23 18 0 30 .7 ash",
      "a 10 11 17 15 11 17 1.3 tea", "k 12.5 12 17 2.7 .9 1.05 deep");
    for (const x of [-15,-9,9,15]) {
      storehouse.push(`l ${x-3} 11.5 3 ${x+3} 11.5 10 .8 iv`, `l ${x+3} 11.5 3 ${x-3} 11.5 10 .8 iv`);
    }

    const townhouse = [
      "b 0 0 1 22 13 1 1 slate", "b 0 -1 8 21 12 7 1 tea",
      "b 0 -1 18 20.7 11.7 4 0 iv", "b 0 11 9 20.8 1 5.8 0 deep",
      "b 0 13 7 5 1 6 0 wood", "b 0 14 8 3.5 1 4 0 ink", "b 0 15 1 5 1.5 1 0 steel",
      "b 0 13 14 22 4 1 0 slate", "b 0 11 16 20 3 1 0 deep",
      "b 0 -1 21 22 13 1.3 0 slate",
    ];
    for (let z = 0; z <= 7; z++) {
      townhouse.push(`b 0 -1 ${22 + z} 21 ${12 - z * 1.51} .82 0 deep`);
    }
    townhouse.push("l -21 -1 30 21 -1 30 1.23 slate");
    for (const x of [-18,-15,-12,-9,8,11,14,17,20]) {
      townhouse.push(`l ${x} 12 4 ${x} 12 12 .77 tan`);
    }
    for (const x of [-10,10]) {
      townhouse.push(`b ${x} 11 19 4.5 1.1 1.55 0 tea`,
        `b ${x} 12 19 .6 1.1 1.45 0 iv`);
    }
    const narrowTownhouse = [
      "b 0 0 1 15 13 1 1 slate", "b 0 -1 7 14.8 12 6 1 tea", "b 0 -1 16 14.5 11.5 4 0 iv",
      "b -3 11 7 11.2 1 4.8 0 ink", "b 11 12 7 3.4 1.4 5.2 0 tan",
      "b -5 11 17 6.5 1.05 1.8 0 tea", "a 2 12 15.5 2 12 18.5 .6 iv",
      "b 0 13 12 16 4 1.1 0 slate", "b 0 -1 20 16 14 1 0 slate",
      "b 0 -1 22 15 11.8 1.25 0 deep", "b 0 -1 24 15 9 1.25 0 deep", "b 0 -1 26 15 6 1.25 0 deep",
      "b 0 -1 28 15 3.1 1.25 0 deep", "l -15 -1 29 15 -1 29 1.1 slate",
      "a 3 12 3 3 12 11 .8 tan", "a 6 12 3 6 12 11 .8 tan", "l -12 12 3 -12 12 11 .8 tan",
    ];

    const willow = [
      "l 0 0 0 1 0 16 2.3 wood", "l 1 0 16 -2 1 26 1.8 tea",
      "l 1 0 12 10 0 26 1.6 wood", "l 1 0 12 -9 -2 24 1.5 wood",
      "e 0 0 30 12 9 7 moss", "e 8 0 29 9 7 5 moss", "e -10 2 28 7 6 5 lime",
    ];
    for (const [x,y,z] of [[-14,2,18],[-9,6,17],[-3,8,22],[4,7,19],[10,5,17],[14,0,20],[9,-6,21],[-6,-7,23]]) {
      willow.push(`l ${x*.73} ${y*.75} 29 ${x} ${y} ${z-5} 1.28 moss`,
        `e ${x} ${y} ${z+4} 2.5 2.2 7 ${x % 3 ? "lime" : "moss"}`);
    }
    const youngWillow = [
      "l 0 0 0 2 -1 17 1.85 wood", "l 2 -1 17 -1 1 26 1.42 tea",
      "l 2 -1 11 11 2 20 1.31 wood", "e 0 0 26 8.9 7 6.5 moss",
      "e 8 2 23 6.4 5.2 5.1 moss", "e -6 1 23 5.9 5.6 5.3 moss",
      "l -8 1 24 -9 3 9 1.14 lime", "l -3 4 25 -4 5 13 1.35 moss",
      "l 4 4 28 5 6 16 1.08 lime", "l 9 3 24 13 5 12 1 moss",
      "l 5 -2 25 9 -3 12 1.12 moss", "e -2 -1 30 5.3 4.4 2.75 lime",
    ];

    const boatHull = [
      "e 0 0 2.5 21 5.1 2.5 tea", "e 0 0 4.2 20.2 5 2 wood",
      "e 0 0 5.3 17.4 3.6 1.7 void", "l 15 0 4 20 0 6 1.05 tan",
      "b -7 0 4 1.1 4.1 .8 0 tan", "b 0 0 4 1.1 4.1 .8 0 tan", "b 6 0 4 1.1 4.2 .8 0 tan",
    ];

    const weavingMill = [
      "b 0 0 1 32 15 1 1 slate", "b 0 0 11 30 13 10 0 clay",
      "b 0 13 5 30 1 2.5 0 tea", "b 0 13 16 30 1 1.6 0 apr",
      "b 0 14 10 4.55 1 7 0 deep", "e 0 14 17 4.45 1 4.6 deep",
      "e -24 13 8 8 2.5 7.2 moss", "e 21 13 13 9.25 2.8 7.8 moss", "e -27 13 14 4.1 2.35 6 moss",
    ];
    for (let x = -29; x <= 29; x++) {
      const rise = 1.3 + ((x + 29) % 20) * .39;
      weavingMill.push(`b ${x} 0 ${21+rise/2} .62 13.7 ${rise/2} 0 clay`,
        `b ${x} 0 ${21+rise} .64 15 .8 0 slate`);
    }
    for (const x of [-20, -10, 10, 20]) {
      weavingMill.push(`b ${x} 14 15 2.8 .8 4.5 0 deep`, `l ${x} 15 12 ${x} 15 18 .53 tan`);
    }
    const courtyardGarden = [
      "b 0 -1 1 28 18 1 1 ash", "a 15 10 5 27 10 5 2.4 wood", "a 15 10 8 27 10 8 1.35 deep",
      "l -16 0 0 -18 1 23 1.5 tea", "l 10 -3 0 13 -2 17 1.44 wood",
      "e -18 1 23 10 7.5 7 moss", "e -12 -2 26 8.4 7 6 moss",
      "e 12 -2 17 9.8 8 7 moss", "e 17 -3 21 7.5 5.7 5.6 lime",
      "e -2 -4 6 8 6 6 moss", "e 2 -5 1.7 6.6 3.2 2.1 steel",
    ];
    const ivyWall = [
      "b 0 0 3 14 2.75 3 0 clay", "b 0 0 6 14 3.4 1.1 0 tea",
      "e -8 2.5 5 4.8 1.4 2.2 moss", "e 5 2.5 5 4.15 1.75 2.34 moss",
      "e 10 2.75 4 3.4 1.5 2.1 moss",
    ];
    function stoneBridge(railing) {
      const parts = ["b -29 0 15 3 5.8 2 1 slate", "b 29 0 15 3 5.8 2 1 slate"];
      for (let x = -28; x <= 28; x += 2) {
        const z = 15 + 7 * (1 - (x / 29) ** 2);
        parts.push(`b ${x} 0 ${z} 1.4 5.6 2 0 ash`);
        if (railing) {
          parts.push(`b ${x} 5 ${z+3} 1.4 1.15 1.65 0 steel`,
            `b ${x} -5 ${z+3} 1.4 1.15 1.65 0 steel`);
        }
      }
      for (const y of [-5, 5]) parts.push(`a 27 ${y} 15 27 ${y} 22 1.55 ash`);
      return parts;
    }

    const canal = [
      [-960,-335],[-752,-246],[-635,-158],[-539,-77],[-452,-2],[-354,93],
      [-275,166],[-231,198],[-176,216],[-119,237],[-70,276],[-26,318],
      [21,399],[48,480],[57,564],[53,663],[36,785],[18,890],
    ];
    const honmachi = [
      [-786,-265],[-640,-207],[-503,-133],[-369,-71],[-242,-44],[-111,-38],
      [25,-49],[162,-74],[288,-102],[416,-128],[554,-142],[761,-135],[935,-119],
    ];

    const baseField = ({
      id: 33, key: "okayama", prefecture: "岡山県", name: "倉敷川の白壁",
      site: "倉敷市・倉敷美観地区", landmark: "大原美術館本館",
      description: "今橋と中橋を渡ると、倉敷川の両岸に白壁の蔵と格子戸の町家が並ぶ。本町通りの向こうは鶴形山で、川下の赤れんがの工場跡では、のこぎり屋根が中庭を囲む。",
      sources: [
        ["倉敷観光コンベンションビューロー・倉敷美観地区", "https://www.kurashiki-tabi.jp/standard/kurashiki-bikan-historical-quarter/"],
        ["倉敷観光コンベンションビューロー・美観地区の建物群", "https://www.kurashiki-tabi.jp/rm_see/rm-see98/"],
        ["大原美術館・建物ガイド", "https://project.ohara.or.jp/tatemonoguide"],
        ["倉敷観光コンベンションビューロー・倉敷てくてくマップ", "https://kankou-kurashiki.jp/news/2025/12/kurateku2025/"],
        ["倉敷市・倉敷川畔伝統的建造物群保存地区", "https://www.city.kurashiki.okayama.jp/culture/art/1007596/1007597/1011206/1007790/1007791.html"],
        ["倉敷観光コンベンションビューロー・今橋", "https://www.kurashiki-tabi.jp/rm_see/rm-see264/"],
        ["倉敷観光コンベンションビューロー・中橋", "https://www.kurashiki-tabi.jp/rm_see/rm-see256/"],
        ["倉敷アイビースクエア・中庭広場とれんが", "https://www.ivysquare.co.jp/topics/5964102ca66bd74.html"],
        ["倉敷観光コンベンションビューロー・アイビースクエアののこぎり屋根", "https://www.kurashiki-tabi.jp/rm_see/rm-see101/"],
      ],
      terrain: {
        type: "town", base: "land",
        colors: {
          ground:"#a29a8a", water:"#4d827b", rock:"#858585", plant:"#617457", path:"#c9bb9e", sky:"#d6d0bc",
          pavement:"#e2d2b8", quayCobbles:"#c6baaa", granite:"#807e7d", lanePaving:"#c9b89e",
          brickCourt:"#b7856f", masonry:"#c0ad94", plaster:"#c6b397", gravelCourt:"#b7aea2",
        },
        features: [
          {shape:"ridge", points:[[-75,-352],[44,-334],[168,-310],[288,-283],[417,-276],[554,-294],[705,-346]], width:137, material:"plant", level:80, edge:13},
          {shape:"area", points:[[-472,-176],[-364,-135],[-259,-109],[-124,-98],[-98,-59],[-236,-57],[-372,-84],[-492,-124]], material:"plaster", level:35, edge:7},
          {shape:"area", points:[[128,-194],[249,-213],[392,-220],[549,-212],[567,-137],[423,-114],[280,-85],[137,-73]], material:"gravelCourt", level:35, edge:8},
          {shape:"area", points:[[-424,12],[-355,67],[-277,121],[-246,133],[-229,95],[-219,58],[-285,-1],[-340,-28]], material:"plaster", level:35, edge:8},
          {shape:"area", points:[[-229,159],[-133,186],[-74,227],[-23,289],[55,285],[54,211],[-6,117],[-109,90],[-198,106]], material:"gravelCourt", level:35, edge:9},
          {shape:"area", points:[[-566,139],[-414,199],[-325,251],[-271,315],[-335,357],[-462,306],[-553,265],[-623,202]], material:"gravelCourt", level:35, edge:10},
          {shape:"area", points:[[150,319],[352,244],[443,273],[497,409],[464,447],[248,511],[201,484]], material:"brickCourt", level:35, edge:8},
          {shape:"area", points:[[220,340],[352,294],[387,391],[252,438]], material:"masonry", level:35, edge:7},
          {shape:"area", points:[[-602,323],[-511,359],[-436,409],[-358,430],[-383,474],[-486,441],[-565,401],[-628,375]], material:"plaster", level:35, edge:7},
          {shape:"area", points:[[-304,390],[-217,404],[-128,470],[-80,545],[-180,575],[-318,504]], material:"gravelCourt", level:35, edge:8},
          {shape:"line", points:honmachi, width:16, material:"pavement", level:35, edge:4},
          {shape:"line", points:[[-495,-125],[-477,-72],[-451,-25],[-419,10]], width:8, material:"lanePaving", level:35, edge:3},
          {shape:"line", points:[[-300,-51],[-296,-1],[-269,62],[-218,136],[-202,154]], width:9, material:"lanePaving", level:35, edge:3},
          {shape:"line", points:[[-74,-44],[-91,37],[-97,96],[-107,151],[-108,203]], width:9, material:"lanePaving", level:35, edge:3},
          {shape:"line", points:[[120,-75],[136,-8],[153,79],[180,167],[208,264],[211,363],[180,441]], width:10, material:"lanePaving", level:35, edge:3},
          {shape:"line", points:[[-279,240],[-325,294],[-386,350],[-456,393]], width:9, material:"pavement", level:35, edge:3},
          {shape:"line", points:[[-116,329],[-145,371],[-180,421],[-234,463]], width:8, material:"pavement", level:35, edge:3},
          {shape:"line", points:[[-705,316],[-583,368],[-487,399],[-393,454],[-285,486],[-190,524],[-103,560]], width:12, material:"lanePaving", level:35, edge:4},
          {shape:"line", points:[[154,292],[245,258],[348,226],[437,241],[530,270],[649,280]], width:10, material:"pavement", level:35, edge:4},
          {shape:"line", points:canal, width:66, material:"quayCobbles", level:35, edge:12},
          {shape:"line", points:canal, width:43, material:"granite", level:24, edge:6},
          {shape:"line", points:canal, width:34, material:"water", level:7, edge:5},
        ],
      },
      fort: gallery,
      props: [
        {label: "なまこ壁の白い蔵", at: [[-304,53,1.17,37],[-160,147,1.1,24],[302,-149,.98,350]], parts: storehouse},
        {label: "格子戸の町家", at: [[-237,101,1.12,35],[174,-128,.94,352],[366,-164,1.11,352]], parts: townhouse},
        {label: "小間口の町家", at: [[228,-138,1.05,350],[420,-172,.98,354]], parts: narrowTownhouse},
        {label: "倉敷川のしだれ柳", at: [[-482,68,1.17,14],[-296,220,1.21,48],[-147,304,1.14,352],[-43,389,1.17,58]], parts: willow},
        {label: "川辺の若い柳", at: [[-398,148,1.04,353],[-224,261,.94,22],[-98,349,.91,45],[4,492,1.04,33]], parts: youngWillow},
        {label: "今橋", angle: 305, at: [[-234,196,1.47]], parts: stoneBridge(true)},
        {label: "中橋", angle: 308, at: [[-77,270,1.44]], parts: stoneBridge(false)},
        {label: "倉敷川を進む舟", at: [[-349,100,1.42,42]], parts: [
          ...boatHull,
          "l -14 2 4 -10 10 16 .8 tea", "b -13 0 7 1.7 1.6 3.1 0 plum", "e -13 0 11 1.55 1.55 1.7 tan",
          "t -13 0 12 1.9 3.1 0 .93 ash",
        ]},
        {label: "川辺で待つ舟", at: [[-12,337,1.27,242]], parts: [
          ...boatHull, "l -9 -2 5 10 -2 6 .73 tan", "e 11 0 6 2.5 2.3 1.1 tan",
          "b 15 0 6 1.2 1 1.15 0 slate",
        ]},
        {label: "紡績工場跡ののこぎり屋根", at: [[449,320,1.4,18],[499,410,1.18,334],[416,458,1.22,340]], parts: weavingMill},
        {label: "中庭を囲む蔦のれんが塀", span:28, runs:[[[392,350],[435,331]],[[468,367],[493,392],[496,415]],[[368,473],[413,455],[457,435]]], parts: ivyWall},
        {label: "川下の町家", at: [[-508,381,1.1,138],[-410,449,1.17,214],[-301,485,1.14,211],[-174,534,1.06,32]], parts: townhouse},
        {label: "路地の蔵と前庭", at: [[-568,371,1.12,18],[-459,431,1.05,42],[-342,495,1.09,39],[-239,526,1.04,29]], parts: storehouse},
        {label: "町家の塀越しの庭木", at: [[-607,418,1.02,199],[-478,467,1.1,36],[-377,520,1.11,201],[-273,551,1.03,39],[346,408,.97,334]], parts: courtyardGarden},
      ],
    });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    props: base.props.map(prop => {
      if (prop.label === "なまこ壁の白い蔵") return {
        ...prop,
        at: [[-331, 40, .81, 37], [-206, 146, .84, 24], prop.at[2]],
      };
      if (prop.label === "格子戸の町家") return {
        ...prop,
        at: [[-248, 112, .86, 35], [180, -147, .94, 352], prop.at[2]],
      };
      return prop;
    }),
  }, 61))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
