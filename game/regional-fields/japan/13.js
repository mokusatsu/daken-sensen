"use strict";

(() => {
  const tower = [
      "b 0 0 1.5 25 22 1.5 2 slate", "b 0 24 1 10 8 1 1 ash", "b 0 21 2 9 6 1 1 iv",
      "b 0 -1 5 15 11 3 1 iv", "b 0 -1 8 16 12 1 1 steel", "b 0 10 5 12 .9 1.7 0 ice",
      "b 0 12 4 3.8 1 2 0 deep", "b 0 13 6.7 5.3 2.5 .8 1 steel",
    ];
    const levels = [[3, 20], [11, 15.2], [19, 11.6], [27, 8.2], [34, 6.4], [40, 4.8], [46, 3.5], [52, 2.1]];
    for (let i = 1; i < levels.length; i++) {
      const [floor, wide] = levels[i - 1];
      const [top, narrow] = levels[i];
      const color = i === 5 || i === 7 ? "iv" : "red";
      const beam = i < 4 ? 1.65 : 1.28;
      for (const direction of [-1, 1]) {
        const y = wide * direction;
        const nextY = narrow * direction;
        tower.push(`a ${wide} ${y} ${floor} ${narrow} ${nextY} ${top} ${beam} ${color}`,
          `a ${wide} ${y} ${floor} ${-narrow} ${nextY} ${top} .94 ${color}`,
          `l ${y} ${wide} ${floor} ${nextY} ${-narrow} ${top} .94 ${color}`,
          `l ${y} ${-wide} ${floor} ${nextY} ${narrow} ${top} .94 ${color}`,
          `l ${-narrow} ${nextY} ${top} ${narrow} ${nextY} ${top} 1 ${color}`,
          `l ${nextY} ${-narrow} ${top} ${nextY} ${narrow} ${top} 1 ${color}`);
      }
    }

    // 主展望台の二段の連窓と、細い塔体の上に載る特別展望台。
    for (const z of [27, 30.5]) {
      tower.push(`b 0 0 ${z} 9.2 9.2 1.7 1.3 steel`, `b 0 0 ${z + .4} 8.7 9.4 .9 0 ice`,
        `a 9.3 -8.6 ${z + .4} 9.3 8.6 ${z + .4} .8 ice`, `b 0 0 ${z + 1.6} 9.6 9.6 .6 1 iv`);
      for (const x of [-6, -2, 2, 6]) {
        tower.push(`l ${x} 9.7 ${z - .5} ${x} 9.7 ${z + 1.4} .7 slate`,
          `a 9.7 ${x} ${z - .5} 9.7 ${x} ${z + 1.4} .7 slate`);
      }
    }
    tower.push("t 0 0 43 2 4.4 6.4 1 iv", "t 0 0 45 2.6 6.3 5.7 1 ice", "t 0 0 47.4 1.25 6.1 4.7 1 iv",
      "l 0 0 52 0 0 55 1.5 red", "l 0 0 55 0 0 57.8 1.15 iv", "l 0 0 58 0 0 60.5 .72 red");

    const templeGate = [
      "b 0 0 1 20 12 1 2 ash", "b 0 11 1 13 3 1 1 ash",
      "b 0 0 14 17 8 1.6 1 berry", "b 0 0 20 15 6.4 4 1 red",
      "b 0 6.5 19 13.3 .8 1.7 0 berry", "b 0 7.6 16 17 1 .6 0 red",
    ];
    for (const y of [-6, 6]) {
      for (const x of [5.5, 15.5]) templeGate.push(`a ${x} ${y} 2 ${x} ${y} 14 1.45 red`);
    }
    for (const x of [-11, 0, 11]) templeGate.push(`b ${x} 7.2 20 2.4 .6 1.8 0 deep`);
    for (const [base, width, depth, rise] of [[14, 21, 11, 4], [24, 19.5, 10, 6]]) {
      for (let row = 0; row <= rise; row++) {
        const ratio = row / rise;
        templeGate.push(`b 0 0 ${base + row} ${width - 6.8 * ratio} ${depth - (depth - 1.2) * ratio} .84 0 slate`);
      }
      templeGate.push(`b 0 0 ${base + rise + 1} ${width - 5.8} 1.2 .88 0 deep`,
        `a ${width - 5} ${depth - 1} ${base} ${width} ${depth} ${base + 1.2} .93 steel`);
    }

    const mainHall = [
      "b 0 -3 2.1 30 22 2.1 2 ash", "b 0 -3 6.9 28.8 20.2 3.8 1 iv",
      "b 0 28.9 1.2 11.5 5.1 1.2 1 ash", "b 0 27 2.9 10.9 5.2 1.05 1 ash",
      "b 0 24.6 4.6 10.9 5.65 1.15 1 iv", "b 0 21.9 6.4 10.6 5.3 1.18 1 ash",
      "a 11.1 32.3 1.55 10.75 17.8 8.5 .89 steel", "b 0 -3 15.4 25.7 17.8 6.8 1 iv",
      "b 0 15.1 14.9 12.3 .95 6.4 0 ink", "b 0 15.8 22.1 25.5 1.1 1.2 0 wood",
      "b 0 -3 31.4 22.7 14.7 6.2 1 deep", "b 0 12.4 31.8 20 .86 3.7 0 steel",
      "a 23.8 15.4 8.6 23.8 15.4 24 1.55 wood", "a 13.2 15.4 8.6 13.2 15.4 23.9 1.43 tea",
      "a 6.1 15.6 9 6.1 15.6 22.2 1.52 wood", "b 0 17 19.8 2 .6 1.8 .4 gold",
    ];
    for (const z of [12.2, 16.5, 20]) {
      mainHall.push(`a 25.8 -17 ${z} 25.8 12.7 ${z} .78 wood`);
    }
    for (const x of [-16, -8, 0, 8, 16]) mainHall.push(`b ${x} 12.9 32.4 1.3 .75 3.5 0 deep`);
    for (const [eaves, width, depth, rise] of [[22.8, 32.7, 22.7, 6], [36.9, 30.9, 21.2, 12]]) {
      mainHall.push(`b 0 -3 ${eaves - .7} ${width} ${depth} .97 .8 ink`);
      for (let row = 0; row <= rise; row++) {
        const slope = (row / rise) ** .79;
        mainHall.push(`b 0 -3 ${eaves + row} ${width - slope * 10} ${depth - (depth - 1.4) * slope} .89 0 slate`);
      }
      for (const side of [-1, 1]) {
        mainHall.push(`a ${width - 4.5} ${-3 + side * (depth - .8)} ${eaves + .5} ${width} ${-3 + side * depth} ${eaves + 2.5} .92 steel`);
      }
      mainHall.push(`b 0 -3 ${eaves + rise + 1} ${width - 8.7} 1.55 .95 .74 deep`);
    }
    mainHall.push("a 20.4 -3 50 23 -3 51 1.1 gold", "a 23 -3 51 23.8 -3 54 1.25 gold", "a 23.8 -3 54 22 -3 54.7 .9 sun");

    const ginkgo = ["l 0 0 0 -1 1 29 2.15 wood", "l 0 0 10 -10 -1 22 1.45 tea",
      "l 0 0 15 11 -2 26 1.4 tea", "e -7 0 23 9 7 7 sun", "e 8 -1 25 9 8 8 gold",
      "e 0 2 29 10 9 8 gold", "e -3 -2 34 5.8 5 6.5 sun", "e 5 3 34 6.4 5.5 6 gold",
      "e -12 1 27 4.6 5.1 3.6 gold", "e 10 2 30 5.4 4.3 5 sun"];
    const camphorTree = ["l -2 0 0 -1 0 29 3.4 wood", "l -2 0 11 -16 -1 28 2.1 wood", "l -1 0 13 14 3 29 2.4 tea",
      "e -14 0 28 13 11 9 moss", "e 15 3 29 12 10 9 moss", "e 0 -5 32 16 12 12 moss",
      "e -8 0 37 13 10 10 moss", "e 8 -2 37 11 9 9 lime", "e -17 3 34 7 6 6 lime", "e 18 2 32 8 5 5 moss"];
    const maples = ["l -4 -1 0 -6 1 20 2 tea", "l 5 1 0 7 0 23 1.7 wood", "l -5 1 9 -15 3 19 1.2 tea",
      "e -15 4 20 9 7 5 clay", "e -6 1 23 11 9 7 red", "e 7 1 25 11 8 6 red",
      "e 16 -2 23 8 7 6 clay", "e 2 3 27 9 7 5 apr", "e -7 -3 29 6 7 5 red"];

    const stoneOffice = ["b 0 0 1 21 10 1 1 ash", "b 0 0 15 20 9 13 1 iv", "b 0 0 28 20.5 9.5 1 1 ash",
      "b -7 -2 30.5 9 5 2.5 1 steel", "b 10 1 30 4 4 1.4 .8 iv", "b 0 9.5 4 14 1 2.3 0 deep",
      "b 0 10 7 17.5 .7 .7 0 ash"];
    for (const z of [10, 16, 22]) {
      stoneOffice.push(`b 0 9.3 ${z} 17.7 .7 1.55 0 steel`, `b 0 -9.3 ${z} 17.7 .7 1.25 0 steel`,
        `a 20.1 -8 ${z} 20.1 8 ${z} .9 sky`);
      for (const x of [-13, -5, 5, 13]) stoneOffice.push(`b ${x} 9.95 ${z} .6 .55 1.6 0 iv`);
    }

    const glassTower = ["b 0 0 1.3 14 13 1.3 1 steel", "b 0 0 24 12.5 11 22 1 sea",
      "b 0 0 47 13 11.7 1.4 1 steel", "b -1 -2 49.6 10 8.5 1.6 1 ice", "b -4 -3 52 6.5 4 1.1 .8 sea",
      "a 10.2 11.6 6 10.2 11.6 46 .83 foam", "a 4.4 11.7 7 4.4 11.7 46 .68 ice",
      "a 9.5 -11.45 5.6 9.5 -11.45 46 .77 ice", "a 3.5 -11.45 6.8 3.5 -11.45 46 .68 ice",
      "b 0 11.8 5.4 6.4 .75 3.8 0 deep", "b 0 12.2 9.8 8 .7 .7 0 steel",
      "a 12.7 -1.6 9 12.7 -1.6 46 .77 ice"];
    for (const z of [13, 21, 29, 37, 44]) {
      glassTower.push(`b 0 11.2 ${z} 11.8 .7 .64 0 steel`, `b 0 -11.2 ${z} 11.8 .7 .64 0 steel`,
        `a 12.65 -10 ${z} 12.65 10 ${z} .64 sky`);
    }

    const brickHotel = ["b 0 0 1.1 12 17 1.1 1 clay", "b 0 0 19 11 16 17 1.4 tea",
      "b 0 0 36.8 11.5 16.2 .9 1 tan", "b 0 0 38.4 9.6 14.3 1.1 1 clay",
      "b 1 -6 40.2 6 6.5 1.6 1 tan", "b 1 -6 42 6.3 6.8 .75 1 slate",
      "b 0 16.2 5.2 5 .8 3.4 0 deep", "b 0 17 8.1 6.6 1 .72 .5 tan"];
    for (const z of [12, 18, 24, 30]) {
      for (const x of [-7, 0, 7]) {
        brickHotel.push(`b ${x} 16.35 ${z} 1.9 .65 1.9 0 ice`, `b ${x} -16.35 ${z} 1.75 .65 1.9 0 steel`);
      }
      for (const y of [-10, -3, 4, 11]) brickHotel.push(`a 11.3 ${y} ${z - 1.8} 11.3 ${y} ${z + 1.8} 1.15 steel`);
    }

    const steppedTower = ["b 0 0 1.4 15 12 1.4 1 slate", "b 0 0 16 14 11 14 1 deep",
      "b 1 -1 39 11.2 9.8 11 1 slate", "b 4 -2 52 7.7 8 2.8 1 deep",
      "b 4 -2 55 7.8 8.4 .85 1 ash", "b 7 -5 56.8 3.5 4 1.1 1 deep", "b -9 -5 31.6 4.5 5 1.5 1 steel",
      "b 0 11.7 5.5 9.5 1 3.8 1 steel", "b 0 12.7 4.9 4.2 .8 3.2 0 ink"];
    for (const z of [11, 17, 23, 29, 35, 41, 47]) {
      const upper = z > 30;
      const face = upper ? 9.05 : 11.5;
      steppedTower.push(`b 1 ${face} ${z} ${upper ? 9.8 : 12.6} .79 1.25 0 sky`,
        `b 1 ${upper ? -11.15 : -11.5} ${z} ${upper ? 9.8 : 12.6} .79 1.25 0 steel`,
        `l ${upper ? -10.5 : -14.1} -8 ${z} ${upper ? -10.5 : -14.1} 7 ${z} .67 steel`);
    }

    const whiteOffice = ["b 0 0 1.2 12 11 1.2 1 ash", "b 0 0 12.4 11.5 10 10.9 2 iv",
      "b 0 0 23.8 12 10.4 1.2 1 iv", "b 0 -2 25.7 9 6.7 1.2 1 ash", "b -4 -3 27.1 4 3.5 .8 .6 steel",
      "b 0 10.2 4.6 6.4 .65 2.5 1 deep"];
    for (const x of [-7, -2.4, 2.4, 7]) {
      whiteOffice.push(`b ${x} 10.25 14 .85 .63 6 0 steel`, `b ${x} -10.25 14 .85 .63 5.2 0 sky`);
    }
    for (const z of [8, 13, 18]) {
      whiteOffice.push(`a 11.55 -7.8 ${z} 11.55 7.8 ${z} .79 steel`, `b 0 10.5 ${z} 9 .58 .53 0 iv`);
    }

    const neighborhoodOffice = ["b 0 0 1.2 19 17 1.2 1 slate", "b 0 -1 17.6 18 15.5 15.5 1 tan",
      "b 0 -1 33.5 18.8 16.3 1.2 1 ash", "b -5 -4 36.1 8.5 7.5 2.25 .9 iv", "b -5 -4 38.5 9.4 8.3 .92 .8 slate",
      "b 0 14.9 4.6 15.2 .92 2.6 0 deep", "b 0 16 8 15.6 1 .68 0 wood", "b 6.5 6 35.8 4.5 4 1.65 1 steel",
      "b 6.5 6 37.8 3.2 3.4 .65 .45 moss"];
    for (const z of [12, 18, 24, 30]) {
      neighborhoodOffice.push(`b 0 14.8 ${z} 16.5 .76 1.55 0 deep`, `b 0 -16.8 ${z} 16.8 .7 1.47 0 slate`,
        `a 18.1 -14.5 ${z} 18.1 12.3 ${z} .96 steel`);
    }
    neighborhoodOffice.push("a 10 15.4 9 10 15.4 32 .8 iv", "a 17.9 7 9 17.9 7 32 .78 iv");

    const neighborhoodStreet = ["b 0 0 .47 18.45 7.75 .52 .43 deep",
      "b 0 -7.15 .75 18.32 .87 .75 .45 slate", "b 0 7.15 .75 18.32 .87 .75 .45 slate"];
    const sideStreet = ["b 0 0 .47 18.45 6.25 .53 .45 deep",
      "b 0 -5.85 .75 18.3 .72 .7 .44 slate", "b 0 5.85 .75 18.3 .72 .7 .44 slate"];
    const streetJunction = ["b 0 0 .48 8.75 8.4 .52 .45 deep"];


    // 日比谷通り沿い。カーブに面した街区、角地の吹き抜け、通り抜けのある中庭を分ける。
    const offices = [
      {label:"公園北側の石張り事務所", parts:stoneOffice, at:[[-28,-492,.88,7.1],[159,-489,.8,339.1]]},
      {label:"大殿裏の宿泊棟", parts:brickHotel, at:[[24,-484,.79,7.1],[115,-474,.8,7.1]]},
      {label:"参道北の別館", parts:whiteOffice, at:[[69,-478,.9,7.1],[247,-525,.64,339.1]]},
      {label:"北の折れ角の小劇場", parts:[
        "b 0 0 8 19 14 8 2 clay","b -7 -3 16 11 10 7 1 tea","b -7 -3 24 12 11 1 1 ash",
        "b 8 9 8 10 6 7 1 steel","b 8 15 10 12 2 1 1 iv","b 8 15 4 7 1 4 0 deep",
        "b -8 11 18 7 2 3 0 tan","b -11 -3 26 2 7 2 0 slate"
      ],at:[[204,-507,.88,339.1]]},
      {label:"交差点の吹き抜けホール", parts:[
        "b 0 0 2 24 19 2 1 slate","b -11 -4 19 11 14 16 1 iv","b -11 -4 36 12 15 1 1 steel",
        "b -10 10 19 8 1 11 0 sky","b 10 -8 12 12 9 10 1 steel","b 11 8 9 10 8 6 1 ice",
        "b 10 2 21 13 16 1 1 ash","b 21 12 12 1 3 9 0 iv","b 1 14 12 1 3 9 0 iv",
        "b -16 -3 39 5 9 2 0 ash","b -6 2 38 3 3 2 1 moss"
      ],at:[[465,-437,1.24,355.4]]},
      {label:"大通りのガラス高層棟",parts:glassTower,
        at:[[635,-419,1.19,355.4],[462,-295,1.12,355.4],[559,-139,1.06,173.9],[644,123,1.1,354.8],[564,327,1.01,353.5],[639,456,1.08,173.5]]},
      {label:"斜線に沿う段状の屋上",parts:steppedTower,
        at:[[548,-460,.75,355.4],[597,-306,1.09,355.4],[510,-134,1,173.9],[546,133,1.01,354.8],[640,216,1.03,354.8],[608,322,1.06,353.5]]},
      {label:"通りのれんがホテル",parts:brickHotel,at:[[600,-464,.86,355.4],[556,-303,1.04,355.4],[462,-129,.97,173.9],[601,-47,1,354.9],[553,224,.95,354.8],[595,461,1.12,173.5]]},
      {label:"日比谷通りの低層事務所",parts:whiteOffice,at:[[589,-415,1.05,355.4],[511,-299,1,355.4],[646,-149,.92,173.9],[596,220,1.07,354.8],[650,317,1,353.5]]},
      {label:"歩道に面する商業棟",parts:stoneOffice,at:[[547,-412,1.05,355.4],[640,-310,.99,355.4],[604,-144,1.04,173.9],[596,128,1.05,354.8],[550,466,1.03,173.5]]},
      {label:"公園向かいの中庭と渡り廊下",parts:[
        "b 0 0 1 34 17 1 1 ash","b 1 -6 2 15 9 1 1 moss","b -23 0 13 10 16 12 1 tan",
        "b 22 0 21 10 16 20 1 slate","b 0 -13 16 17 4 4 1 steel","b 0 -8 16 13 1 2 0 ice",
        "b -23 0 26 11 17 1 1 iv","b 22 0 42 11 17 1 1 ash","b 24 -6 45 6 4 2 1 steel",
        "b -23 16 11 6 1 8 0 deep","b 22 16 21 8 1 16 0 sky","b 23 15 7 11 3 1 0 iv",
        "b 32 0 22 1 13 15 0 steel","b 32 -4 22 1 2 18 0 iv","b 32 6 22 1 1 18 0 iv"
      ],at:[[503,-37,1.12,354.9]]},
    ];

    const baseField = ({
      id: 13, key: "tokyo", prefecture: "東京都", name: "芝公園の鉄塔",
      site: "港区・芝公園と増上寺周辺", landmark: "東京タワー",
      description: "日比谷通りから三解脱門をくぐると、石段と重なる瓦屋根の大殿が見える。芝丸山古墳のまわりにクスノキの大木が茂り、塔の足元から続くもみじ谷の斜面は秋色に染まる。",
      sources: [
        ["東京タワー（文化遺産オンライン）", "https://online.bunka.go.jp/heritages/detail/206677"],
        ["タワペディア（東京タワー）", "https://www.tokyotower.co.jp/plan/towerpedia/"],
        ["芝公園（東京都公園協会）", "https://www.tokyo-park.or.jp/park/siba/"],
        ["芝公園 園内マップ（東京都公園協会）", "https://www.tokyo-park.or.jp/park/siba/assets/files/shiba_map.pdf"],
        ["三解脱門（大本山 増上寺）", "https://www.zojoji.or.jp/sangedatsumon/"],
        ["境内散歩・大殿（大本山 増上寺）", "https://www.zojoji.or.jp/keidai/"],
        ["東京タワー周辺めぐり（GO TOKYO）", "https://www.gotokyo.org/jp/story/walks-and-tours/tokyo-tower/index.html"],
      ],
      terrain: {
        type: "town", base: "land",
        colors: {ground: "#a5a49b", water: "#58878a", rock: "#736c68", plant: "#7d975c", path: "#c1ab87",
          sky: "#c4d6df", asphalt: "#7b7d83", curb: "#bdbdb3", precinct: "#cfb998", lawn: "#9ca66c",
          planted: "#627750", block: "#8c989d", courtStone: "#bcb5a5"},
        features: [
          // 日比谷通りに沿う園地と高層街区、その西側の増上寺境内。
          {shape: "area", points: [[-408, -365], [-169, -455], [120, -467], [287, -397], [300, -43],
            [143, 63], [-122, 103], [-267, 144], [-430, 60], [-478, -116]], material: "precinct", level: 35, edge: 10},
          {shape: "area", points: [[-135, -286], [42, -269], [65, -173], [-103, -114], [-190, -140],
            [-190, -232]], material: "courtStone", level: 35, edge: 6},
          {shape: "area", points: [[-102, -159], [71, -159], [177, -142], [258, -141], [260, -83],
            [177, -78], [55, -106], [-103, -103]], material: "courtStone", level: 35, edge: 5},
          {shape: "line", points: [[-112, -131], [57, -131], [183, -111], [313, -109]],
            width: 19, material: "path", level: 35, edge: 4},
          {shape: "area", points: [[-80, -670], [275, -700], [280, -506], [118, -444], [-58, -466]],
            material: "block", level: 38, edge: 6},
          {shape: "area", points: [[408, -735], [825, -709], [784, -254], [441, -224], [405, -390]],
            material: "block", level: 39, edge: 7},
          {shape: "area", points: [[409, -158], [790, -201], [806, 29], [467, 48]],
            material: "block", level: 38, edge: 6},
          {shape: "area", points: [[493, 92], [820, 62], [855, 348], [537, 382], [518, 246]],
            material: "block", level: 38, edge: 6},
          {shape: "area", points: [[511, 419], [852, 375], [882, 802], [562, 835]], material: "block", level: 38, edge: 7},
          {shape: "line", points: [[355, -618], [339, -363], [316, -93], [319, 120], [337, 319], [398, 680]],
            width: 55, material: "curb", level: 35, edge: 4},
          {shape: "line", points: [[355, -618], [339, -363], [316, -93], [319, 120], [337, 319], [398, 680]],
            width: 40, material: "asphalt", level: 35, edge: 3},
          {shape: "line", points: [[353, -215], [498, -224], [681, -239], [846, -258]],
            width: 27, material: "asphalt", level: 35, edge: 4},
          {shape: "line", points: [[365, 375], [519, 399], [678, 381], [856, 348]],
            width: 19, material: "asphalt", level: 35, edge: 4},
          {shape: "area", points: [[378, -139], [413, -153], [440, -88], [441, 12], [472, 131], [462, 249],
            [403, 257], [385, 143], [375, 42]], material: "planted", level: 39, edge: 9},
          {shape: "area", points: [[394, 92], [430, 70], [449, 108], [454, 188], [438, 210], [410, 197]],
            material: "lawn", level: 39, edge: 6},
          // 崖線をたどる緑地。もみじ谷から弁天池へ、塔の下を回る。
          {shape: "area", points: [[-659, -461], [-518, -432], [-426, -340], [-403, -241], [-424, -131],
            [-358, -47], [-369, 25], [-447, 78], [-539, -3], [-578, -122], [-677, -259]],
            material: "planted", level: 53, edge: 33},
          {shape: "line", points: [[-550, -334], [-519, -276], [-537, -207], [-509, -148], [-465, -114],
            [-453, -57], [-431, -26]], width: 23, material: "rock", level: 26, edge: 13},
          {shape: "area", points: [[-482, -68], [-448, -81], [-420, -67], [-380, -41], [-369, -9], [-384, 17],
            [-416, 36], [-455, 25], [-478, 8], [-490, -22]], material: "water", level: 34, edge: 7},
          {shape: "line", points: [[-605, -515], [-565, -400], [-507, -345], [-481, -270], [-479, -190],
            [-456, -151], [-391, -94], [-351, -36], [-353, 33], [-320, 103]],
            width: 12, material: "path", level: 43, edge: 7},
          // 南の園地に前方後円形の芝丸山古墳と、周囲を歩く園路。
          {shape: "area", points: [[-614, 103], [-489, 68], [-371, 94], [-270, 132], [-147, 147],
            [-34, 196], [33, 266], [81, 414], [-11, 532], [-249, 578], [-446, 466], [-565, 350]],
            material: "lawn", level: 37, edge: 16},
          {shape: "area", points: [[-280, 172], [-236, 151], [-189, 168], [-155, 213], [-119, 238],
            [-63, 226], [-39, 339], [-112, 367], [-173, 311], [-207, 313], [-262, 290],
            [-296, 242], [-303, 206]], material: "planted", level: 50, edge: 18},
          {shape: "area", points: [[-265, 185], [-229, 172], [-197, 183], [-170, 226], [-147, 254],
            [-81, 242], [-58, 325], [-110, 346], [-169, 295], [-219, 295], [-253, 272],
            [-281, 231], [-286, 205]], material: "plant", level: 65, edge: 25},
          {shape: "line", points: [[-359, 39], [-340, 105], [-341, 198], [-328, 265], [-274, 322],
            [-220, 364], [-139, 393], [-60, 390], [8, 342], [22, 253], [5, 189], [60, 111]],
            width: 13, material: "path", level: 39, edge: 6},
        ],
      },
      fort: tower, fortScale: 2.06,
      props: [
        {label: "増上寺の三解脱門", parts: templeGate, at: [[234, -111, 1.34]], angle: 270.9},
        {label: "増上寺の大殿", parts: mainHall, at: [[140, -219, 1.55]], angle: 318.3},
        {label: "芝公園のイチョウ", parts: ginkgo, at: [[-580, -139, .72, 322], [-548, -129, 1.07, 288],
          [-504, -159, .85, 27], [-457, -108, .94, 41], [-407, 127, .8, 13], [-380, 114, 1.12, 20],
          [-353, 150, .96, 343], [-385, 250, .91, 90], [-359, 236, 1.05, 10], [-346, 278, .76, 294],
          [-265, 367, .86, 14], [-232, 353, 1.16, 320], [-200, 391, 1.07, 42], [-139, 427, .78, 335],
          [-103, 404, 1.04, 27], [-28, 393, .88, 276], [429, -96, .9, 291], [440, -49, 1.02, 8], [451, 9, .83, 330]]},
        {label: "芝公園のクスノキの大木", parts: camphorTree, at: [[-531, 199, 1.3, 318], [-484, 223, 1.48, 40],
          [-528, 264, 1.14, 287], [-479, 287, 1.25, 34], [-437, 261, 1.43, 340], [-429, 320, 1.21, 50],
          [-177, 186, 1.16, 322], [-132, 223, 1.28, 18]]},
        {label: "もみじ谷の紅葉", parts: maples, at: [[-599, -231, 1.13, 39], [-558, -207, 1.3, 334],
          [-511, -218, .95, 50], [-493, -173, 1.06, 350], [-547, -166, 1.12, 15], [-502, -138, 1.14, 327]]},
        ...offices,
        // 芝公園の西と南、園地が市街地に接する外周。
        {label: "芝公園の南を通る区道", parts: neighborhoodStreet, span: 36, surface: true,
          runs: [[[-508, 617], [-406, 617]], [[-390, 617], [-136, 617]], [[-120, 617], [114, 617]], [[130, 617], [199, 617]]]},
        {label: "区道から横に延びる路地", parts: sideStreet, span: 36, surface: true,
          runs: [[[-700, 467], [-524, 467]], [[-516, 424], [-516, 459]], [[-516, 475], [-516, 609]],
            [[-398, 507], [-398, 609]], [[-128, 569], [-128, 609]], [[-128, 625], [-128, 726]],
            [[122, 469], [122, 609]], [[207, 625], [207, 726]]]},
        {label: "区道と路地の交差点", parts: streetJunction, surface: true,
          at: [[-516, 467, 1, 0], [-516, 617, 1, 0], [-398, 617, 1, 0], [-128, 617, 1, 0], [122, 617, 1, 0], [207, 617, 1, 0]]},
        {label: "公園外周の中層ビル", parts: neighborhoodOffice, at: [[-624, 253, 1.05, 90], [-603, 384, 1.1, 90],
          [-557, 426, 1.15, 0], [-475, 528, 1.12, 90], [-351, 572, 1.09, 0],
          [-253, 657, 1.03, 180], [-82, 580, 1.05, 0], [159, 520, 1.1, 90]]},
        {label: "公園外周の長い石張りビル", parts: stoneOffice, at: [[-614, 308, 1.02, 90], [-606, 430, 1.14, 0],
          [-552, 520, 1.08, 180], [-428, 534, .97, 90], [-483, 665, .96, 180], [-37, 581, 1.01, 0], [84, 507, 1.05, 270]]},
        {label: "公園外周のれんが色のビル", parts: brickHotel, at: [[-600, 514, 1.06, 180], [-469, 579, 1.02, 0],
          [-305, 578, 1.06, 0], [-201, 653, .95, 180], [162, 570, 1.02, 90]]},
        {label: "公園外周の白いビル", parts: whiteOffice, at: [[-433, 655, 1.06, 180], [166, 657, 1.14, 180]]},
      ],
    });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    fortScale: 1.64,
    terrain: {
      ...base.terrain,
      features: [...base.terrain.features, {
        shape: "area",
        points: [[-415, -310], [-376, -279], [-376, -268], [-390, -251], [-430, -284], [-431, -300]],
        material: "precinct", level: 35, edge: 5,
      }],
    },
    props: base.props.map(prop => prop.label === "芝公園のクスノキの大木" ? {
      ...prop,
      at: prop.at.map(([x, y, ...rest]) => {
        if (x === -177) return [-225, 316, ...rest];
        if (x === -132) return [-69, 363, ...rest];
        return [x, y, ...rest];
      }),
    } : prop),
  }, 55))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
