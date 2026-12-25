"use strict";

(() => {
  const hall = [
      "b 0 -1 4 29 19 1 0 wood", "b 0 2 7 30 19 1.5 0 ash",
      "b 0 3 9 29 18 1 0 tan", "b 0 21 9 23 5 1 0 wood",
      "b 0 28 1 9 6 1 0 ash", "b 0 26 3 8 6 1 0 wood", "b 0 24 5 8 6 1 0 tan",
      "b 0 22 7 8 6 1 0 wood", "b 0 -16 17 26 1.5 7 0 deep",
      "b 0 15 26 29 2 1.5 0 red", "b 0 -15 26 29 2 1.5 0 red",
      "b 0 15 23 27 1.5 1.75 0 moss", "b 0 0 27 32 19 1.5 0 tea",
    ];
    // 開けた祓殿の柱列、海に向かう板敷きと低い勾欄。
    for (const x of [-26,-17,-8,8,17,26]) {
      for (const y of [-14,14]) {
        hall.push(`b ${x} ${y} 1 2.05 2.2 1 1 steel`,
          `l ${x} ${y} 2 ${x} ${y} 27 1.55 red`,
          `b ${x} ${y} 25 2.5 2.5 1 0 clay`);
      }
    }
    for (const x of [-23,-15,-7,0,7,15,23]) {
      hall.push(`b ${x} 16 23 .68 1.1 1.65 0 iv`);
    }
    for (const side of [-1, 1]) {
      hall.push(`l ${side * 9} 24 15 ${side * 24} 24 15 1.05 red`,
        `l ${side * 9} 24 12 ${side * 24} 24 12 .75 red`);
      for (const x of [10, 17, 24]) {
        hall.push(`l ${side * x} 24 8 ${side * x} 24 16 1.16 red`, `e ${side * x} 24 16 1.45 1.35 1.4 gold`);
      }
    }
    for (let z = 0; z <= 13; z++) {
      hall.push(`b 0 0 ${28+z} ${32-z*.77} ${20-z*1.44} .85 0 ${z < 2 ? "slate" : "deep"}`);
    }
    hall.push("l -23 0 42 23 0 42 1.35 slate", "a 19 0 42 26 0 44 1.15 deep",
      "a 25 18 28 33 17 30 1.25 slate", "a 25 -18 28 33 -17 30 1.25 slate");

    const torii = [
      "a 12.5 0 1 11.5 0 34 2.8 red", "a 12.5 0 1 12.5 0 4 3.1 wood",
      "b 0 0 29 18.5 2 1.18 0 red", "b 0 0 35 21.5 3.2 1.65 1 red",
      "b 0 0 38 22 4 1.4 1 deep", "b 0 0 39 22.6 4.55 .72 0 moss",
      "a 19 0 39 25 0 41 1.4 deep", "a 20 0 40 25 0 42 1.05 moss",
      "b 0 3 33 2.2 .7 2.9 0 gold", "b 0 4 33 1.3 .55 2.05 0 deep",
    ];
    for (const side of [-1, 1]) {
      const y = side * 8;
      torii.push(`a 13 ${y} 1 12.5 ${y} 18 1.85 red`,
        `a 13 ${y} 1 13 ${y} 3 2.2 wood`,
        `a 12.5 0 14 12.5 ${y} 14 1.1 red`,
        `a 12.5 ${y} 19 12.5 ${y} 19 2.2 deep`);
    }

    const stage = [
      "b 0 0 3 21 15 3 1 ash", "b 0 0 6 20 14 1 0 slate", "b 0 0 8 19 13 1 0 tan",
      "b 0 16 1 7.2 5.2 1 0 ash", "b 0 14 3 7 5 1 0 slate", "b 0 13 5 7 4 1 0 ash",
    ];
    for (const z of [11, 14]) {
      stage.push(`l -18 -12 ${z} 18 -12 ${z} .85 red`,
        `a 8 12 ${z} 18 12 ${z} .85 red`, `a 18 -12 ${z} 18 12 ${z} .85 red`);
    }
    for (const y of [-12, 12]) {
      for (const x of [-18,-9,9,18]) {
        stage.push(`l ${x} ${y} 8 ${x} ${y} 16 1.1 red`, `e ${x} ${y} 16 1.4 1.4 1.5 gold`);
      }
    }

    const deerBody = [
      "e -1 0 13 10 4.3 4.6 tea", "e 6 0 14 4 3.55 4.9 wood", "e -7 0 13 5 3.8 3.65 tan",
      "l -9 0 15 -13 0 16 1 tan",
    ];
    for (const y of [-2.3, 2.3]) {
      deerBody.push(`l -7 ${y} 13 -9 ${y} 7 1.05 tea`, `l -9 ${y} 7 -8 ${y} 1 .86 wood`,
        `l 5 ${y} 13 5 ${y} 1 .9 tea`, `e -8 ${y} 1 1.1 .95 .8 deep`, `e 5 ${y} 1 1.05 .95 .8 deep`);
    }
    for (const [x,z] of [[-6,16],[-2,17],[2,16],[-4,13]]) {
      deerBody.push(`e ${x} 3.25 ${z} 1.15 1.1 .7 iv`, `e ${x} -3.25 ${z} 1.15 1.1 .7 iv`);
    }
    const deer = [
      ...deerBody,
      "l 6 0 13 10 0 21 2.45 tea", "e 11 0 22 3.7 2.2 2.5 wood", "e 14 0 21 2.45 1.45 1.3 tan",
      "e 12 2 23 .72 .68 .7 ink", "e 12 -2 23 .72 .68 .7 ink", "e 16 0 21 1 .9 .95 deep",
      "l 9 1 22 8 4 25 1.05 tea", "l 9 -1 22 8 -4 25 1.05 tea",
      "l 10 1 23 8 2 29 .76 tan", "l 8 2 27 6 3 28 .64 tan",
      "l 10 -1 23 9 -2 29 .76 tan", "l 9 -2 27 6 -3 29 .64 tan",
    ];
    const grazingDeer = [
      ...deerBody,
      "l 6 0 14 12 0 10 2.7 tea", "l 12 0 10 15 0 5 1.85 wood",
      "e 15 0 5 3.2 2.1 2.5 wood", "e 17 0 3 2.15 1.4 1.55 tan", "e 18.5 0 2.1 .9 .86 .9 deep",
      "e 16 1.8 5 .7 .67 .68 ink", "e 16 -1.8 5 .7 .67 .68 ink",
      "l 13 1 6 11 4 8 .92 tea", "l 13 -1 6 11 -4 8 .92 tea",
    ];
    const coastPines = [
      "l -7 0 0 -8 1 12 1.95 tea", "l -8 1 12 -16 1 22 1.62 wood",
      "l 8 0 0 12 -1 16 1.65 tea", "l 12 -1 14 19 2 20 1.4 tea",
      "e -14 1 23 10 6.5 3.4 moss", "e -7 2 25 7.7 5.6 4.1 moss",
      "e 15 1 20 9.4 6.4 3.65 moss", "e 18 2 22 6.5 5.25 2.7 lime",
    ];
    const seawall = [
      "b 0 0 2.6 15 4.85 2.65 .55 slate", "b 0 0 5.4 15 4.2 1.6 .42 steel",
      "b -11 4.35 3.4 3.05 .68 1.13 .4 steel", "b -3 4.35 2.2 3.4 .67 1.3 .35 slate",
      "b 4 4.35 3.2 3.1 .67 1.18 .45 steel", "b 11 4.35 1.8 3.3 .68 1.05 .3 slate",
      "b -7 4 5.5 2.8 .9 .97 .4 slate", "b 7 4 5.5 2.8 .9 .97 .4 slate",
    ];
    const wallEnds = [
      "b 0 0 2.7 4.85 5.4 2.7 .45 slate", "b 0 0 5.75 4.4 4.9 1.35 .38 steel",
      "b 0 0 7.1 3.95 4.45 .6 .3 ash",
    ];
    const hollowWalkway = [
      "b 0 0 7 15 7 1.25 0 wood", "b 0 0 24 15 9.5 1.2 0 slate",
      "b 0 0 26 15 7 1.2 0 deep", "b 0 0 28 15 4.05 1.2 0 deep",
      "l -15 0 30 15 0 30 1 slate", "b 0 6 20 15 1.2 1.3 0 red",
      "b 0 -6 20 15 1.2 1.3 0 red", "b 0 6 11 15 .79 1.2 0 red",
    ];
    for (const x of [-12,-4,4,12]) {
      hollowWalkway.push(`l ${x} 6 0 ${x} 6 24 1.13 red`, `l ${x} -6 0 ${x} -6 24 1.13 red`);
    }
    const waterfrontHouses = [
      "b 0 -1 1 33 15 1 1 slate", "b -16 -1 10 14 13 9 0 wood",
      "b 15 -2 8 14.5 11.5 7.5 1 clay", "b -16 12 12 13 1 5 0 deep", "b 15 10 11 14 1 3.6 0 iv",
      "b -16 13 8 15 2.9 1.2 0 slate", "b 15 11 7 15.5 2.45 1 0 deep",
      "b -16 -1 20 16 15 1.1 0 slate", "b -16 -1 22 15.3 10 1.2 0 deep",
      "b -16 -1 24 14.5 6 1.2 0 deep", "b -16 -1 26 14 3 1.1 0 deep",
      "l -28 -1 28 -3 -1 28 1 slate", "b 15 -2 16 16 14 1 0 slate",
      "b 15 -2 18 15.2 9.5 1.15 0 deep", "b 15 -2 20 14.4 6.15 1.2 0 deep",
      "b 15 -2 22 13.6 3.45 1.2 0 deep", "l 3 -2 24 27 -2 24 1 slate",
    ];
    for (const x of [-27,-23,-19,-14,-10,2,8,12,20,24]) {
      waterfrontHouses.push(`l ${x} 13 2 ${x} 13 7 .8 wood`);
    }
    const hillsideHome = [
      "b 0 -1 1 23 16 1.1 1 ash", "b 0 -3 10 20 13 9 1 clay",
      "b 0 10 7 18.7 1 5 0 deep", "b 0 11 14 21 3.2 1.3 0 slate",
      "b 0 -3 19 22 16 1 0 slate", "b 0 -3 21 20 12 1.2 0 deep",
      "b 0 -3 23 19 8.6 1.2 0 deep", "b 0 -3 25 18.4 5 1.2 0 deep", "l -18 -3 27 18 -3 27 1.2 slate",
      "b -11 10 16 6.4 1 1.9 0 iv", "b 11 10 16 4.4 1 1.8 0 iv",
    ];
    const forestHollow = [
      "l -19 1 0 -20 1 24 1.7 wood", "l 0 -6 0 3 -6 31 1.9 tea", "l 14 4 0 14 3 25 1.5 tea",
      "t -20 1 12 22 9 .8 .87 moss", "t 3 -5 16 22 10 .9 .92 moss",
      "t 14 3 11 19 9 1 .82 moss", "e 24 2 15 9 7.5 8 moss",
      "e -8 3 12 9 7 8 moss", "e 20 5 18 7.1 6.7 6.4 lime",
    ];
    const forestBank = [
      "l -15 0 0 -15 -1 25 1.97 tea", "l 1 -5 0 2 -5 21 1.33 tea",
      "l 18 0 0 17 0 24 1.82 wood", "e -16 -1 25 10 8 10.5 moss",
      "e -18 1 28 7.4 7.2 7 moss", "t 3 -5 11 21 9 1 .92 moss",
      "e 17 0 22 11 8 10 moss", "e 19 2 27 7.7 6.3 7.1 lime",
      "e -4 4 8 9.6 7.5 7 moss", "e 22 6 10 8 7 6.6 moss",
    ];

    const inlet = [
      [-960,31],[-752,76],[-618,134],[-540,205],[-499,251],[-459,268],[-422,255],[-386,225],
      [-341,171],[-296,136],[-252,117],[-211,123],[-168,145],[-126,178],[-103,218],
      [-83,264],[-46,316],[-4,353],[60,378],[114,378],[155,355],[166,326],[152,294],
      [161,273],[201,264],[270,278],[352,311],[433,352],[522,400],[624,456],[738,496],[960,548],
    ];

    const baseField = ({
      id: 34, key: "hiroshima", prefecture: "広島県", name: "宮島の潮だまり",
      site: "廿日市市・宮島の嚴島神社", landmark: "嚴島神社 祓殿",
      description: "弥山の森を背に町家が並び、御笠浜の先に朱の回廊と高舞台が張り出す。西松原と浜に挟まれた入江では、潮の引いた砂地の向こうに大鳥居が立つ。",
      sources: [
        ["廿日市市・嚴島神社と大鳥居", "https://www.city.hatsukaichi.hiroshima.jp/hatsutabi/kanko/itsukushimashrine.html"],
        ["宮島観光協会・嚴島神社の建物と舞台", "https://www.miyajima.or.jp/sightseeing/ss_itsukushima.html"],
        ["宮島観光協会・大鳥居", "https://www.miyajima.or.jp/sightseeing/ss_ootorii.html"],
        ["宮島観光協会・世界文化遺産登録の範囲", "https://www.miyajima.or.jp/pickup/heritage.html"],
        ["廿日市市・宮島地域のシカ", "https://www.city.hatsukaichi.hiroshima.jp/soshiki/29/12458.html"],
        ["廿日市市・御笠浜と西松原が載る宮島案内絵図", "https://www.city.hatsukaichi.hiroshima.jp/site/kanko/105272.html"],
        ["宮島観光協会・嚴島神社の潮の満ち引き", "https://www.miyajima.or.jp/new/blog/lowtide_hightide/"],
        ["廿日市市・宮島の町並みと町家", "https://www.city.hatsukaichi.hiroshima.jp/soshiki/110/124753.html"],
      ],
      terrain: {
        type: "coast", base: "land",
        colors: {
          ground:"#a2a579", water:"#418a97", rock:"#827972", plant:"#466d53", path:"#c3b093", sky:"#bbd5ce",
          forest:"#365b42", woodedGrove:"#708359", beach:"#c9b691", flatSand:"#ad9b7e",
          shoalWater:"#6d9d97", tidalChannel:"#517f82", cobble:"#a49d85", townGravel:"#b7aa8c",
        },
        forms: [
          ["hill", 280,-330, 227,170, 34,"woodedGrove"], ["hill", -498,-272, 196,123, 19,"woodedGrove"],
        ],
        features: [
          {shape:"ridge", points:[[-502,-345],[-359,-385],[-216,-389],[-79,-363],[47,-338],[178,-310],[289,-319],[426,-342],[525,-382]], width:166, material:"forest", level:103, edge:16},
          {shape:"ridge", points:[[130,-332],[211,-283],[279,-198],[354,-141],[462,-96],[583,-83]], width:112, material:"plant", level:86, edge:12},
          {shape:"ridge", points:[[398,-345],[500,-312],[596,-270],[687,-192],[778,-157]], width:123, material:"plant", level:97, edge:14},
          {shape:"area", points:[[615,-290],[642,-245],[650,-192],[629,-123],[649,-66],[705,-12],[721,64],[693,129],[670,95],[658,27],[599,-22],[571,-99],[581,-170],[572,-231]], material:"woodedGrove", level:48, edge:27},
          {shape:"line", points:[[616,-289],[619,-235],[621,-187],[603,-120],[618,-66],[667,-9],[686,50],[687,111],[708,174],[746,227],[775,282],[791,364],[813,527]], width:9, material:"tidalChannel", level:26, edge:5},
          {shape:"line", points:inlet, width:38, material:"beach", level:18, edge:20},
          {shape:"area", points:[...inlet,[960,915],[-960,915]], material:"water", level:0, edge:10},
          {shape:"area", points:[[-463,274],[-422,255],[-382,226],[-339,184],[-292,154],[-250,142],[-204,144],[-153,162],[-121,196],[-99,234],[-119,285],[-152,283],[-164,251],[-181,222],[-222,213],[-260,211],[-294,225],[-335,253],[-362,280],[-406,291]], material:"shoalWater", level:2, edge:15},
          {shape:"area", points:[[-431,264],[-383,219],[-338,177],[-290,152],[-250,144],[-219,151],[-187,166],[-169,194],[-174,224],[-194,244],[-224,251],[-248,270],[-269,292],[-306,317],[-343,333],[-388,327],[-420,306]], material:"flatSand", level:5, edge:13},
          {shape:"area", points:[[-110,228],[-93,249],[-74,280],[-38,322],[7,359],[50,380],[96,386],[124,389],[151,410],[128,431],[84,435],[44,425],[1,398],[-44,369],[-76,325],[-103,284],[-119,254]], material:"flatSand", level:4, edge:12},
          {shape:"area", points:[[121,393],[152,359],[175,326],[166,298],[187,279],[236,275],[291,296],[318,329],[312,375],[278,395],[239,407],[200,429],[147,441]], material:"shoalWater", level:2, edge:16},
          {shape:"line", points:[[-230,156],[-238,177],[-257,202],[-257,239],[-240,265],[-237,313],[-243,356],[-222,382]], width:10, material:"tidalChannel", level:0, edge:6},
          {shape:"line", points:[[-315,177],[-314,213],[-325,239],[-348,263],[-356,293],[-378,319]], width:7, material:"tidalChannel", level:0, edge:4},
          {shape:"line", points:[[-105,239],[-104,269],[-84,303],[-70,325],[-45,351],[-28,373],[-2,387]], width:6, material:"tidalChannel", level:0, edge:4},
          {shape:"line", points:[[-603,138],[-538,186],[-503,217],[-469,229],[-428,221],[-392,194],[-358,158],[-304,128],[-253,112],[-203,116],[-158,130]], width:11, material:"cobble", level:34, edge:4},
          {shape:"area", points:[[-39,303],[8,314],[46,318],[87,306],[115,293],[131,311],[122,339],[91,358],[50,361],[12,347],[-24,325]], material:"woodedGrove", level:31, edge:12},
          {shape:"line", points:[[-95,203],[-72,249],[-38,290],[-3,316],[42,339],[83,344],[118,333]], width:8, material:"path", level:34, edge:4},
          {shape:"area", points:[[-736,-29],[-620,0],[-544,37],[-471,78],[-399,129],[-424,197],[-492,181],[-558,147],[-632,102],[-736,52]], material:"townGravel", level:35, edge:17},
          {shape:"line", points:[[-722,28],[-645,64],[-573,101],[-499,139],[-424,180],[-390,174]], width:8, material:"cobble", level:35, edge:5},
          {shape:"line", points:[[-571,97],[-566,59],[-552,20],[-523,-21]], width:7, material:"cobble", level:35, edge:4},
        ],
      },
      fort: hall,
      props: [
        {label: "嚴島神社の大鳥居", at: [[-244,316,1.48,41]], parts: torii},
        {label: "舞楽の高舞台", at: [[-154,212,1.3,41]], parts: stage},
        {label: "海に張り出す朱の回廊", span:30, runs:[[[-176,174],[-145,192],[-121,219],[-97,253],[-68,294],[-40,323]]], parts: hollowWalkway},
        {label: "御笠浜の背後の町家", at: [[-620,68,1.14,24],[-542,101,1.16,29],[-470,142,1.17,23]], parts: waterfrontHouses},
        {label: "谷へ続く小路の町家", at: [[-596,15,1.1,334],[-545,33,1.01,22],[-490,68,1.04,33],[-414,133,1.19,31]], parts: hillsideHome},
        {label: "弥山の林の深いところ", at: [[-561,-255,1.23,30],[-518,-271,1.07,12],[-481,-288,1.08,348],[-167,-381,1.06,331],[-77,-335,1.04,21],[-99,-346,1.06,61],[201,-336,1.21,8],[230,-297,1.12,47],[259,-322,1.15,346],[476,-275,1.14,7],[610,-245,1.03,22]], parts: forestHollow},
        {label: "山裾の混じり林", at: [[-536,-216,1.05,38],[-483,-221,1.09,14],[-444,-257,.98,332],[-54,-325,1.07,16],[235,-246,1.15,3],[267,-278,1.11,28],[303,-248,1.06,51],[494,-218,1.13,350],[538,-192,1.08,52],[571,-217,1.18,33],[623,-196,1.06,3]], parts: forestBank},
        {label: "西松原の石積み護岸", parts: seawall, span:30, at:[], runs: [[[-79,253],[-48,291],[-4,331],[43,351],[80,358],[114,355]]]},
        {label: "護岸の端石", at: [[-79,253,.91,51],[114,355,1,355]], parts: wallEnds},
        {label: "西松原の松", at: [[32,318,1.03,24],[85,333,.87,66]], parts: coastPines},
        {label: "渚のシカ", at: [[-376,158,1.15,165]], parts: deer},
        {label: "草を食べるシカ", at: [[-348,145,.83,132],[-5,307,1.04,232]], parts: grazingDeer},
        {label: "康頼灯籠", at: [[-202,114,1.25]], parts: [
          "b 0 0 1 6 5 1 1 slate", "b 0 0 3 4.3 4 1 1 ash", "t 0 0 4 12 2.3 1.6 1 steel",
          "b 0 0 16 4.3 4 1.25 1 ash", "b 0 0 19 3.55 3.45 2 0 slate",
          "b 0 3.5 19 1.7 1.05 1.4 0 deep", "b 0 0 22 5.2 5.2 1 1 steel",
          "t 0 0 23 4 5 1.4 1 ash", "e 0 0 28 1.5 1.5 1.5 steel",
        ]},
      ],
    });

  const finalField = (base => {
    const beach = base.terrain.features.find(feature => feature.shape === "line" && feature.material === "beach");
    const shore = [
      ...beach.points.filter(([x]) => x <= 114),
      [145, 392], [178, 421], [219, 436], [264, 432], [310, 414], [362, 397], [416, 390], [472, 392],
      ...beach.points.filter(([x]) => x >= 522),
    ];
    const shallows = [
      [130, 395], [162, 424], [198, 445], [238, 451], [279, 444], [321, 429], [362, 413],
      [384, 421], [348, 448], [299, 470], [251, 481], [209, 479], [170, 465], [140, 440], [123, 417],
    ];
    const shrineClearing = {
      shape: "area", material: "forest", level: 35, edge: 21,
      points: [[-407, -390], [-374, -399], [-343, -379], [-311, -347], [-279, -305], [-292, -271],
        [-326, -227], [-367, -212], [-414, -235], [-456, -271], [-469, -312], [-450, -350]],
    };
    const shrineCourt = {
      shape: "area", material: "townGravel", level: 35, edge: 8,
      points: [[-398, -367], [-374, -374], [-351, -359], [-328, -336], [-305, -305], [-314, -280],
        [-339, -248], [-369, -237], [-403, -254], [-434, -280], [-443, -310], [-429, -338]],
    };

    return withJapanFortEntrance({
      ...base,
      terrain: {
        ...base.terrain,
        features: [...base.terrain.features.map(feature => {
          if (feature === beach) return {...feature, points: shore};
          if (feature.material === "water") return {...feature, points: [...shore, ...feature.points.slice(-2)]};
          if (feature.material === "shoalWater" && feature.points[0][0] > 0) {
            return {...feature, points: shallows};
          }
          return feature;
        }), shrineClearing, shrineCourt],
      },
      props: base.props.map(prop => {
        if (prop.label === "弥山の林の深いところ") return {
          ...prop,
          at: prop.at.map(point => point[0] === -167 ? [-12, -315, ...point.slice(2)] : point),
        };
        if (prop.label === "西松原の松") return {...prop, at: [[20, 336, 1.03, 24], [64, 348, .84, 66]]};
        if (prop.label === "康頼灯籠") return {...prop, at: [[-288, 100, 1.25]]};
        return prop;
      }),
    }, 63);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
