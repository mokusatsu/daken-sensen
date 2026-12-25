"use strict";

(() => {
  const fort = [
      "b 0 1 3 32 22 3 1 slate", "b 0 0 8 30 20 3 1 steel", "b 0 -1 12 28 18 2 1 slate",
      "b 7 23 1 8 9 1 0 slate", "b 7 21 3 8 7 1 0 steel", "b 7 19 5 7 6 1 0 ash",
      "b -20 0 16 12 10 3 0 ink", "b -20 0 20 11 9 2 0 iv",
      "b 24 13 15 8 9 2 0 ink", "b 24 13 18 8 9 1 0 red",
      "b 24 20 16 9 1 1 0 red", "b 24 23 14 4 2 1 0 slate",
    ];

    function tileRoof(x, y, z, width, depth) {
      for (let lift = 0; lift < 4; lift++) {
        fort.push(`b ${x} ${y} ${z + lift} ${width - lift * 1.3} ${depth - lift * 1.5} .7 0 deep`);
      }
      for (const side of [-1, 1]) {
        const corner = x + side * width;
        const eave = y + depth - 2;
        fort.push(`l ${corner - side * 5} ${eave} ${z} ${corner} ${eave} ${z + 1.8} .9 slate`);
      }
    }

    // 五重の大天守と、渡櫓でつながる三重の乾小天守。
    const mainFloors = [[14, 18, 15], [23, 16, 13], [32, 14, 11], [41, 11, 9], [50, 8, 7]];
    for (const [base, width, depth] of mainFloors) {
      fort.push(`b 5 -5 ${base + 2} ${width} ${depth} 2 0 ink`,
        `b 5 -5 ${base + 4.5} ${width} ${depth} 1.5 0 iv`);
      for (const offset of [-.54, 0, .54]) {
        fort.push(`b ${5 + width * offset} ${depth - 4} ${base + 3.5} 1.2 1 1.8 0 deep`);
      }
      tileRoof(5, -5, base + 6, width + 2, depth + 2);
    }
    for (const [base, width, depth] of [[13, 10, 11], [22, 8, 9], [30, 6, 7]]) {
      fort.push(`b -22 -2 ${base + 2} ${width} ${depth} 2 0 ink`,
        `b -22 -2 ${base + 4} ${width} ${depth} 1.5 0 iv`,
        `b -22 ${depth - 1} ${base + 3} 2.7 1 2 0 deep`);
      tileRoof(-22, -2, base + 5.5, width + 2, depth + 2);
    }
    fort.push("l -16 11 22 -8 11 22 1 deep", "b 5 -5 59 6 1 1 0 slate",
      "l -2 -5 59 -3 -5 60 1 deep", "l 12 -5 59 13 -5 60 1 deep",
      "l -5 12 27 5 11 32 1.4 deep",
      "l 15 12 27 5 11 32 1.4 deep", "b 7 14 13 3.4 1.3 5 0 wood",
      "b 7 15 12 2.3 1 4.4 0 deep");

    // 朱の刎ね勾欄と吹き放しの月見櫓。
    for (const x of [16, 20, 24, 28, 32]) {
      fort.push(`b ${x} 22 20 1 .9 2 0 red`);
      if (x !== 20 && x !== 28) fort.push(`b ${x} 17 23 1 1 4 0 red`);
    }
    fort.push("b 24 22 22 9 1 1 0 red", "b 32 14 22 1 8 1 0 red", "b 32 10 23 1 1 4 0 red");
    tileRoof(24, 13, 26, 10, 11);

    const bridge = ["b -16 0 6 1.8 4.3 6 0 slate", "b 16 0 6 1.8 4.3 6 0 slate"];
    const bridgeRise = x => 12 + 4 * (1 - (x / 22) ** 2);
    for (let x = -22; x < 22; x += 4) {
      const z = bridgeRise(x), next = bridgeRise(x + 4);
      bridge.push(`b ${x + 2} 0 ${(z + next) / 2} 2.1 4.8 1 0 tea`);
      for (const y of [-5, 5]) {
        bridge.push(`l ${x} ${y} ${z} ${x} ${y} ${z + 5} .8 red`,
          `l ${x} ${y} ${z + 4} ${x + 4} ${y} ${next + 4} .9 red`);
      }
    }

    const honmaru = [[-623, -504], [-390, -472], [-212, -360], [-343, -228], [-540, -249]];
    const innerMoat = [
      [-711, -559], [-379, -542], [-182, -431], [-248, -384], [-323, -346],
      [-390, -294], [-446, -235], [-515, -162], [-548, -82], [-477, -7],
      [-453, 64], [-343, 125], [-212, 132], [-193, 166], [-227, 190],
      [-353, 179], [-512, 176], [-623, 124], [-690, 47], [-710, -133],
    ];
    const outerMoat = [
      [-84, 459], [132, 465], [239, 484], [370, 472], [500, 442], [579, 389], [904, 358],
      [904, 436], [616, 455], [531, 506], [397, 538], [240, 548], [136, 525], [-87, 514],
    ];

    const townHouse = [
      "b 0 0 1 16 10 1 1 slate", "b 0 0 9 15 9 8 0 wood", "b 0 -2 19 14 8 3 0 tea",
      "b 0 10 7 12 1 5 0 deep", "b 0 11 12 16 1 1 0 wood", "b 0 10 18 8 1 3 0 iv",
      "b 0 13 13 17 4 1 0 deep", "l -17 14 13 17 14 13 .7 slate",
    ];
    const storehouse = [
      "b 0 0 2 15 11 2 1 slate", "b 0 0 15 14 10 12 0 iv", "b 0 0 8 14.5 10.5 5 0 ink",
      "b 0 12 8 4 1.5 6 0 wood", "b 0 13 8 2.7 1 4.6 0 deep", "b 0 11 21 3 1 2.5 0 ink",
      "b 0 12 24 4 1 1 0 ash", "b 0 14 2 5.8 3 1.6 0 steel",
    ];
    for (let lift = 0; lift < 9; lift++) {
      townHouse.push(`b 0 -1 ${22 + lift} 17 ${11 - lift * 1.15} .7 0 deep`);
      storehouse.push(`b 0 0 ${27 + lift} 16 ${12 - lift * 1.22} .7 0 slate`);
    }
    for (const x of [-11, -6, 6, 11]) {
      townHouse.push(`b ${x} 11 7 .8 .6 4.2 0 tea`, `b ${x} 11 18 .8 .6 3 0 deep`);
    }
    for (const x of [-11, -6, 6, 11]) {
      storehouse.push(`l ${x - 2.5} 11 7 ${x} 11 11 .55 iv`, `l ${x} 11 11 ${x + 2.5} 11 7 .55 iv`,
        `l ${x + 2.5} 11 7 ${x} 11 4 .55 iv`, `l ${x} 11 4 ${x - 2.5} 11 7 .55 iv`);
    }

    const baseField = ({
      id: 20, key: "nagano", prefecture: "長野県", name: "松本城の内堀",
      site: "松本市・松本城公園", landmark: "松本城天守",
      description: "南西の角を落とした本丸に沿って内堀が曲がり、二の丸の外に城下の町筋が続く。赤い埋橋と堀端の桜の奥に、北アルプスの峰々が連なる。",
      sources: [
        ["松本市公式観光サイト 国宝 松本城", "https://visitmatsumoto.com/spot/detail_1001.html"],
        ["松本市 松本城天守", "https://www.city.matsumoto.nagano.jp/soshiki/134/3771.html"],
        ["国宝 松本城 国宝に指定された天守五棟", "https://www.matsumoto-castle.jp/about/tower/details"],
        ["国宝 松本城 場内のご案内", "https://www.matsumoto-castle.jp/about"],
        ["松本市 松本城の歴史と縄張り", "https://www.city.matsumoto.nagano.jp/soshiki/135/4121.html"],
        ["国宝 松本城 黒門と太鼓門", "https://www.matsumoto-castle.jp/about/gate"],
        ["国宝 松本城 縄手と中町の城下町", "https://www.matsumoto-castle.jp/town"],
        ["松本市公式観光サイト 松本市の市街地", "https://visitmatsumoto.com/course/detail_17.html"],
      ],
      terrain: {
        type: "plain", base: "land", horizon: -360,
        colors: {
          ground: "#94a86a", water: "#3a687d", rock: "#657381", plant: "#718f66", path: "#d2c5a8", sky: "#bed8e4",
          yard: "#b1b47b", town: "#b3a28d", lane: "#d9cab4", lots: "#9f8e84", bank: "#77837b",
        },
        forms: [
          ["ridge", 273, -313, 375, 99, 34, "plant"],
          ["cone", -6, -259, 107, 81, 61, "rock"], ["cone", 102, -257, 139, 86, 68, "rock"],
          ["cone", 211, -243, 145, 108, 84, "rock"], ["cone", 308, -258, 124, 85, 68, "rock"],
          ["cone", 418, -272, 121, 73, 55, "rock"], ["hill", 517, -274, 119, 79, 42, "plant"],
          ["cone", 102, -257, 110, 73, 75, "snow"], ["cone", 211, -243, 119, 88, 91, "snow"],
          ["cone", 308, -258, 94, 68, 74, "snow"],
        ],
        features: [
          {shape: "area", points: [[-224, 237], [29, 213], [307, 340], [485, 464], [436, 530], [-169, 438]], material: "yard", level: 35, edge: 12},
          {shape: "area", points: [[375, -101], [705, -146], [932, -36], [932, 433], [625, 370], [439, 243]], material: "town", level: 35, edge: 9},
          {shape: "area", points: [[-900, 121], [-646, 158], [-535, 260], [-478, 417], [-566, 605], [-909, 573]], material: "town", level: 35, edge: 9},
          {shape: "area", points: [[-907, 522], [-550, 492], [-194, 510], [150, 577], [561, 619], [928, 511], [939, 902], [-914, 899]], material: "town", level: 35, edge: 9},
          {shape: "area", points: innerMoat, material: "water", level: 20, edge: 8},
          {shape: "area", points: honmaru, material: "yard", level: 35, edge: 5},
          {shape: "line", points: [honmaru[0], honmaru[4], honmaru[3]], width: 8, material: "bank", level: 35, edge: 3},
          {shape: "line", points: [[-687, 56], [-620, 126], [-514, 180], [-354, 184], [-227, 195]], width: 11, material: "bank", level: 34, edge: 4},
          {shape: "area", points: outerMoat, material: "water", level: 19, edge: 9},
          {shape: "line", points: outerMoat.slice(0, 7), width: 8, material: "bank", level: 32, edge: 4},
          {shape: "line", points: [[-355, -260], [-301, -201], [-174, -148], [-41, -100], [95, -23], [297, 105], [448, 171], [657, 219], [930, 209]], width: 15, material: "lane", level: 35, edge: 4},
          {shape: "line", points: [[-323, 189], [-283, 247], [-172, 295], [-30, 328], [142, 373], [194, 445]], width: 12, material: "path", level: 35, edge: 5},
          {shape: "area", points: [[-180, 273], [-49, 300], [-81, 384], [-218, 360]], material: "bank", level: 35, edge: 3},
          {shape: "area", points: [[-173, 282], [-58, 307], [-86, 375], [-208, 353]], material: "yard", level: 35, edge: 4},
          {shape: "line", points: [[457, -123], [521, -47], [549, 35], [612, 122], [658, 227], [702, 430]], width: 16, material: "lane", level: 35, edge: 4},
          {shape: "line", points: [[415, 102], [563, 54], [724, 50], [929, 71]], width: 12, material: "lane", level: 35, edge: 4},
          {shape: "line", points: [[-924, 250], [-755, 267], [-622, 311], [-505, 357], [-364, 420], [-186, 450]], width: 18, material: "lane", level: 35, edge: 5},
          {shape: "area", points: [[-695, 293], [-615, 320], [-555, 342], [-576, 382], [-650, 368], [-716, 340]], material: "lots", level: 35, edge: 6},
          {shape: "area", points: [[579, 69], [675, 64], [701, 143], [619, 175]], material: "lots", level: 35, edge: 6},
        ],
      },
      fort,
      props: [
        {label: "赤い埋橋", parts: bridge, at: [[-338, 153, 1.38]], angle: 90},
        {label: "内堀の桜", parts: [
          "l 2 0 0 -2 1 24 2.5 wood", "l 0 0 11 13 -1 23 1.8 tea", "l 0 0 17 -12 -4 25 1.6 wood",
          "e -3 0 27 12 10 8 gum", "e 10 -1 25 9 9 7 pink", "e -13 -3 25 8 7 6 pink",
          "e -3 -5 33 7 8 5 pink", "e 3 7 28 9 7 6 pink", "e -7 5 24 7 7 5 gum",
        ], at: [
          [-605, 153, .95, 7], [-578, 181, 1.02, 33], [-543, 206, 1.12, 23], [-502, 213, .88, 8],
          [-459, 218, 1.03, 26], [-421, 220, 1.12, 4], [-384, 222, .91, 14],
          [-299, 225, 1.08, 1], [-253, 232, .94, 349], [-206, 256, 1.06, 26], [-166, 278, .89, 41],
          [-53, 403, 1.02, 27], [-8, 420, 1.11, 8], [41, 428, .91, 25], [85, 444, .86, 0],
        ]},
        {label: "内堀の石垣", parts: [
          "b 0 0 3 18.4 5.8 3 0 slate", "b 0 0 8 18.4 4.8 2.8 0 steel", "b 0 0 11.5 18.4 4 1.15 0 ash",
          "b -13 5 5 4.2 1.5 2 1 steel", "b -3 5 4 4.8 1.5 2.2 1 ash",
          "b 7 5 4.8 4.4 1.5 2.4 1 steel", "b 15 4.8 4 3 1.4 2 1 slate",
          "b -10 4 9 5 1.1 1.6 .7 slate", "b 2 4 8.6 6.4 1.2 1.7 .7 steel", "b 14 4 8 3.6 1.2 1.6 .7 slate",
        ], span: 36, runs: [
          [[-634, 132], [-598, 155], [-516, 186], [-371, 190]], [[-306, 192], [-232, 202]],
          [[-570, -343], [-542, -249], [-462, -240]],
        ]},
        {label: "城下の格子町家", parts: townHouse, at: [
          [-630, 275, .93, 18], [-521, 304, 1.09, 21], [-461, 333, .88, 25],
          [-547, 389, .93, 203], [-421, 440, 1.01, 203],
          [437, 52, .9, -18], [541, 13, 1.06, -15], [623, 79, .9, 56], [646, 147, .86, 56],
        ]},
        {label: "城下のなまこ壁の蔵", parts: storehouse, at: [
          [-576, 285, .91, 21], [-606, 367, 1.08, 201], [-491, 411, .89, 205],
          [488, 39, .96, -18], [596, 13, 1.03, -3], [644, 110, 1.03, 54],
        ]},
        {label: "本丸庭園の松", parts: [
          "l 0 0 0 3 0 15 2.4 wood", "l 3 0 15 -3 0 30 1.8 tea", "l 1 0 11 -12 4 19 1.5 wood",
          "l 2 0 17 11 -2 24 1.5 wood", "e -13 3 19 9 6 3.3 moss", "e 12 -2 24 8 6 3.5 moss",
          "e -4 -1 30 9 7 4 moss", "e -4 -1 32 5.5 5 2.2 lime", "e 8 -3 25 6 5 2 lime",
        ], at: [[-517, -325, .88, 20], [-453, -318, .97, 76], [-450, -264, .86, 323], [-188, 303, 1, 13],
          [-160, 322, .88, 264], [-106, 363, 1.04, 310], [210, 460, .82, 30], [249, 477, .9, 77]]},
        {label: "黒門の高麗門", parts: [
          "a 12 0 1 12 0 22 2.1 ink", "a 12 -11 2 12 -11 15 1.2 wood", "a 12 -11 13 12 0 16 1.4 wood",
          "b 0 0 21 18 2 2 0 deep", "b 0 0 24 21 6 1.2 0 deep", "b 0 0 26 20 4.4 1.2 0 slate",
          "b 0 0 28 18.8 2.3 1.2 0 deep", "b 0 0 29.4 18 1.1 .7 0 deep",
          "a 12 -11 17 12 -1 20 2.2 slate", "a 9 -11 17 9 -1 20 1.45 deep", "a 15 -11 17 15 -1 20 1.45 deep",
          "k 12 0 2.8 3.7 3.3 2.7 slate", "b 0 1 15 11 1 .9 0 ink", "a 10 1 2 10 1 16 1.25 ink",
        ], at: [[-503, -278, 1.12, 12]]},
        {label: "枡形の控塀", parts: [
          "b 0 0 2 16.1 2.8 2 0 slate", "b 0 0 7 15.9 1.65 4 0 iv", "b 0 0 11.5 16.2 2.7 1 0 deep",
          "b 0 0 13.2 16.2 1.6 .8 0 slate", "a 8 1.8 6 8 1.8 9 .7 ink", "b 0 1.8 5.7 .9 .65 1.6 0 ink",
        ], span: 32, runs: [[[-538, -299], [-557, -326], [-527, -351]], [[-480, -273], [-451, -291]]]},
        {label: "縄手通りの軒店", parts: [
          "b 0 -1 1 16 10 1 1 slate", "b 0 -1 8 15 9 6 0 wood", "b 0 8 7 12 1 5 0 deep",
          "a 12 9 1 12 9 14 1.2 tea", "b 0 10 5 11 1.4 1 0 tea", "b 0 12 13 16 4.1 1.3 0 deep",
          "b -3 13 11 8.6 .8 1.6 0 red", "b -3 13.7 11 1.3 .5 .75 0 iv",
          "b 0 -1 15.5 16.5 10.5 1.1 0 deep", "b 0 -1 17.4 15.9 8 1 0 slate", "b 0 -1 19.3 15.4 5 1.05 0 slate",
          "b 0 -1 21 14.7 2 .9 0 deep", "b -9 10 6.4 4.5 2.1 1.1 0 ash", "e -10 10 8 3.7 1.7 1.45 sun",
        ], at: [[-466, 504, 1.05, 17], [-379, 524, .88, 16], [-289, 540, .95, 8], [-203, 552, 1.03, 7], [-105, 565, .93, 8]]},
        {label: "縄手通りの格子店", parts: [
          "b 0 0 1.5 20 11 1.5 1 slate", "b 0 -1 12 19 10 9 0 wood", "b -4 -1 22 15 8 3.5 0 tea",
          "b 0 9 7 15.5 1 4.5 0 deep", "b -5 8 22 11 1.4 2.5 0 ink", "a 10 10 4 10 10 11 .8 tea",
          "a 5 10 4 5 10 11 .8 tea", "b 0 12.7 12.6 20 4.1 1.15 0 slate", "b 6 14 10.8 6.4 .9 1.5 0 moss",
          "b -4 -1 26 17.4 9.4 1 0 slate", "b -4 -1 28 17 7.4 1 0 deep", "b -4 -1 30 16 5 1.15 0 slate",
          "b -4 -1 32 14.5 2 1 0 slate", "b 9 10 16 3.4 1 2.2 0 tan", "b 15 14 6 2.9 2 4 1 wood",
        ], at: [[-424, 512, .94, 13], [-335, 534, 1.03, 10], [-244, 546, .84, 8], [-153, 558, 1.02, 7], [-53, 565, .87, 0]]},
        {label: "城下の湧水井戸", parts: [
          "e 0 0 1.4 14 9 1.6 slate", "r 0 0 4.2 7 2.1 z ash", "e 0 0 3.2 5.4 4.5 .9 sea",
          "a 8 -4 1 8 -4 16 1.3 wood", "a 8 4 1 8 4 16 1.3 wood", "b 0 0 15.3 11 7 .7 0 wood",
          "b 0 0 17 10.8 5.1 1 0 slate", "b 0 0 18.8 10.2 3.4 1 0 slate", "b 0 0 20.2 9.3 1.5 1 0 deep",
          "b 12 3 2.6 3 2.9 2.6 .65 tea", "e 12 3 5 2.4 2.3 .5 steel",
        ], at: [[22, 556, 1.1, 11]]},
      ],
    });

  const finalField = (base => {
    const prop = (label, placement) => ({...base.props.find(item => item.label === label), ...placement});
    const moat = [
      [-838, -572], [-586, -572], [-377, -527], [-231, -455], [-247, -416], [-386, -480],
      [-550, -496], [-587, -443], [-610, -344], [-605, -239], [-556, -168], [-521, -75],
      [-458, -47], [-392, -40], [-343, -16], [-321, 18], [-341, 57], [-404, 105], [-492, 99],
      [-565, 63], [-638, 7], [-719, -112], [-767, -263], [-821, -401],
    ];
    const entranceWalk = [[-379, -306], [-330, -265], [-273, -206], [-274, -137], [-295, -78],
      [-291, -26], [-296, 43], [-309, 91], [-298, 145], [-249, 210], [-156, 264]];
    const blossomBank = [[-602, 43], [-553, 96], [-490, 130], [-439, 136]];
    const townStreet = [[-794, 262], [-671, 278], [-586, 313], [-502, 353], [-410, 396],
      [-330, 426], [-269, 469], [-224, 510], [-142, 545], [-49, 571], [40, 590]];
    const easternStreet = [[321, -115], [456, -91], [535, -77], [620, -52], [700, -22], [825, 18], [940, 12]];
    const outerMoat = [[-102, 460], [51, 466], [198, 489], [347, 483], [495, 447], [606, 399], [905, 353],
      [905, 429], [629, 457], [520, 504], [369, 537], [208, 546], [54, 519], [-113, 512]];

    const bridge = [];
    const deck = x => 5.1 + 2.4 * (1 - (x / 32) ** 2);
    for (let x = -32; x < 32; x += 4) {
      const z = deck(x), next = deck(x + 4);
      bridge.push(`b ${x + 2} 0 ${(z + next) / 2} 2.12 3.2 .65 0 tea`,
        `l ${x} -2.8 ${z - .6} ${x + 4} -2.8 ${next - .6} .5 wood`);
      for (const y of [-3.5, 3.5]) {
        bridge.push(`l ${x} ${y} ${z + 2.9} ${x + 4} ${y} ${next + 2.9} .5 red`);
        if (x % 8 === 0) bridge.push(`l ${x} ${y} ${z} ${x} ${y} ${z + 3.2} .55 red`);
      }
    }
    for (const x of [-32, 32]) {
      bridge.push(`b ${x} 0 2.65 2.3 4 2.65 0 slate`,
        `b ${x} 0 5 2.7 4.1 .7 0 steel`);
    }

    const gate = [
      "b -12 0 2.5 3.6 4 2.5 1 slate", "b 12 0 2.5 3.6 4 2.5 1 slate",
      "l -12 0 4 -12 0 22 2.35 ink", "l 12 0 4 12 0 22 2.35 ink",
      "b 0 0 17.5 13.6 1.8 1.7 0 ink", "b 0 0 21.5 16 2.2 1.05 0 wood",
      "b 0 0 23 18.5 5.1 1 0 deep", "b 0 0 24.8 18 3.6 1 0 slate",
      "b 0 0 26.7 17.5 2 1 0 deep", "b 0 0 28.2 17.5 .9 .75 0 deep",
      "l -18 5 23 18 5 23 .66 slate", "l -9 -4 2 -9 -4 14 1.1 wood",
      "l 9 -4 2 9 -4 14 1.1 wood",
    ];

    const fort = base.fort.map(part => part.replace(/^b 7 (23|21|19|14|15) /, "b 0 $1 "));
    return withJapanFortEntrance({
      ...base,
      description: "黒い大天守と赤い月見櫓が、石垣に囲まれた本丸に立つ。南の黒門から本丸へ道が入り、西の赤い埋橋が内堀を渡る。二の丸の外には城下の町筋が続き、遠くに北アルプスの峰がのぞく。",
      fort,
      fortScale: 1.58,
      terrain: {
        ...base.terrain,
        horizon: -335,
        colors: {...base.terrain.colors, rock: "#71858d", yard: "#a2ad73", lane: "#d8cbb0", lots: "#ac9983"},
        forms: [
          ["ridge", 200, -350, 444, 94, 42, "plant"], ["ridge", 554, -332, 391, 88, 32, "plant"],
          ["cone", -35, -319, 119, 82, 57, "rock"], ["cone", 80, -326, 131, 86, 77, "rock"],
          ["cone", 205, -320, 145, 94, 94, "rock"], ["cone", 319, -334, 125, 80, 68, "rock"],
          ["cone", 454, -328, 139, 83, 58, "rock"],
          ["cone", 80, -326, 120, 73, 82, "snow"], ["cone", 205, -320, 126, 81, 99, "snow"],
          ["cone", 319, -334, 99, 66, 73, "snow"],
        ],
        features: [
          {shape: "area", points: [[-588, -461], [-385, -457], [-247, -398], [-244, -316], [-302, -237],
            [-369, -177], [-494, -186], [-572, -244], [-596, -335]], material: "yard", level: 35, edge: 5},
          {shape: "area", points: [[-307, 111], [-192, 136], [-124, 218], [-8, 250], [180, 322],
            [306, 405], [219, 455], [-21, 415], [-196, 339], [-325, 261]], material: "yard", level: 35, edge: 15},
          {shape: "area", points: [[-923, 212], [-703, 229], [-582, 267], [-446, 328], [-297, 389],
            [-196, 502], [-25, 542], [65, 575], [51, 707], [-294, 620], [-588, 496], [-925, 468]],
            material: "town", level: 35, edge: 10},
          {shape: "area", points: [[336, -163], [552, -185], [731, -121], [940, -73], [940, 123], [696, 59],
            [551, -12], [427, -28], [362, -82]], material: "town", level: 35, edge: 12},
          {shape: "area", points: moat, material: "water", level: 20, edge: 7},
          {shape: "area", points: outerMoat, material: "water", level: 19, edge: 9},
          {shape: "line", points: outerMoat.slice(0, 7), width: 7, material: "bank", level: 32, edge: 3},
          {shape: "line", points: [[-590, -442], [-612, -345], [-608, -237], [-555, -168], [-522, -76]],
            width: 7, material: "bank", level: 34, edge: 3},
          {shape: "line", points: [[-428, -51], [-428, -91], [-407, -127], [-364, -171], [-323, -215], [-330, -265]],
            width: 9, material: "lane", level: 35, edge: 3},
          {shape: "line", points: [[-428, 116], [-428, 133], [-388, 164], [-331, 174], [-286, 162]],
            width: 9, material: "lane", level: 35, edge: 3},
          {shape: "line", points: entranceWalk, width: 13, material: "lane", level: 35, edge: 4},
          {shape: "line", points: [[-330, -265], [-229, -200], [-105, -123], [36, -39], [203, 68],
            [343, 163], [496, 227], [700, 252], [934, 211]], width: 15, material: "path", level: 35, edge: 5},
          {shape: "line", points: townStreet, width: 23, material: "lots", level: 35, edge: 4},
          {shape: "line", points: townStreet, width: 13, material: "lane", level: 35, edge: 3},
          {shape: "line", points: easternStreet, width: 22, material: "lots", level: 35, edge: 4},
          {shape: "line", points: easternStreet, width: 12, material: "lane", level: 35, edge: 3},
          {shape: "line", points: [[-438, 380], [-375, 333], [-303, 288], [-239, 220], [-196, 172]],
            width: 10, material: "path", level: 35, edge: 3},
          {shape: "area", points: [[-258, 202], [-210, 169], [-142, 199], [-125, 262], [-176, 286], [-236, 256]],
            material: "bank", level: 35, edge: 5},
          {shape: "area", points: [[-246, 205], [-210, 178], [-150, 205], [-136, 254], [-177, 275], [-227, 251]],
            material: "yard", level: 35, edge: 4},
        ],
      },
      props: [
        {label: "埋橋", parts: bridge, at: [[-428, 31, 2.58, 90]]},
        prop("内堀の石垣", {runs: [
          [[-612, -345], [-608, -237], [-555, -168], [-521, -73], [-458, -43]],
          blossomBank,
          [[-414, 112], [-396, 109], [-367, 89]],
        ]}),
        {label: "黒門の高麗門", parts: gate, at: [[-298, 145, 1.24, -35]]},
        prop("枡形の控塀", {runs: [
          [[-370, 138], [-331, 161], [-318, 159]], [[-278, 135], [-249, 122], [-218, 138]],
        ]}),
        prop("内堀の桜", {at: [[-588, 67, .98, 15], [-554, 109, 1.12, 30], [-513, 135, 1.03, 22],
          [-465, 153, .98, 8], [-381, 146, 1.05, 4], [-226, 180, .83, 27],
          [477, -199, 1.05, 24], [507, -201, .91, 5], [577, -167, 1.07, 12]]}),
        prop("本丸庭園の松", {at: [[-531, -286, .92, 75], [-498, -323, 1.06, 315], [-512, -373, .91, 323],
          [-223, 216, 1.15, 13], [-196, 236, .85, 264], [-163, 245, 1.04, 310]]}),
        prop("城下の格子町家", {at: [[-635, 265, .95, 24], [-520, 317, 1.11, 25],
          [-596, 342, 1.03, 202], [-443, 400, .93, 204], [415, -125, .95, 12], [594, -94, 1.03, 17]]}),
        prop("城下のなまこ壁の蔵", {at: [[-578, 283, 1.05, 24], [-520, 372, .90, 205], [-383, 440, 1.05, 202],
          [474, -113, 1.05, 9], [674, -74, 1.02, 18]]}),
        prop("縄手通りの軒店", {at: [[-283, 433, .93, 42], [-194, 491, 1.08, 28],
          [-87, 528, .91, 21], [545, -101, .92, 14]]}),
        prop("縄手通りの格子店", {at: [[-236, 466, 1.03, 36], [-138, 512, .94, 23], [644, -82, .84, 18]]}),
        prop("城下の湧水井戸", {at: [[-481, 375, 1.16, 25]]}),
      ],
    }, 53);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
