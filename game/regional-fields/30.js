"use strict";

(() => {
  function pagodaFloor(z, wall, eaves, room) {
    const y = room + 1;
    return [
      `b 0 0 ${z + wall / 2} ${room} ${room} ${wall / 2} .8 red`,
      `b 0 ${room} ${z + wall / 2} ${room - 2} .85 ${wall / 2 - 2} .3 iv`,
      `b ${room} 0 ${z + wall / 2} .85 ${room - 2} ${wall / 2 - 2} .3 iv`,
      `b 0 ${y} ${z + wall / 2 - 1} 3 1.1 ${wall / 2 - 1} .3 wood`,
      `a ${room - 1} ${y} ${z} ${room - 1} ${y} ${z + wall} 1.1 red`,
      `a 3 ${y} ${z} 3 ${y} ${z + wall} .85 red`,
      `a ${room} -${room} ${z} ${room} -${room} ${z + wall} 1.1 red`,
      `l ${room + 1} -${room} ${z + 3} ${room + 1} ${room} ${z + 3} 1.1 red`,
      `l -${room} ${y} ${z + 3} ${room} ${y} ${z + 3} 1.1 red`,
      `b 0 0 ${z + wall} ${eaves} ${eaves} 1.3 1.2 red`,
      `b 0 0 ${z + wall + 1.5} ${eaves} ${eaves} 1.45 1.4 deep`,
      ...[1, 2, 3, 4, 5].map(i =>
        `b 0 0 ${z + wall + 1 + i} ${eaves - (i / 5) ** 1.4 * 6} ${eaves - (i / 5) ** 1.4 * 6} 1 1 slate`),
      ...[-1, 1].map(sign =>
        `a ${eaves - 6} ${sign * (eaves - 6)} ${z + wall + 2.1} ${eaves - 1} ${sign * (eaves - 1)} ${z + wall + 4} 1.35 steel`),
    ];
  }

  const nachiRiver = [[161, -264], [219, -217], [287, -189], [365, -204], [436, -229], [507, -182],
    [574, -109], [653, -46], [752, -87], [891, -5]];
  const lowerApproach = [[54, 792], [9, 714], [-22, 644], [-53, 573], [-86, 478], [-155, 429], [-198, 365], [-229, 327]];
  const landing = [[-273, 273], [-291, 275], [-311, 266]];
  const upperApproach = [[-351, 208], [-367, 178], [-389, 144], [-425, 108], [-462, 77], [-483, 50]];

  function stoneSteps([x, y, foot], [endX, endY, top], count) {
    const dx=endX-x, dy=endY-y, length=Math.hypot(dx,dy), tx=dx/length, ty=dy/length;
    return Array.from({length:count}, (_, i) => {
      const start=i*length/count-1.7, end=(i+1)*length/count+1.7;
      const half=14.2+i%3*.4;
      const level=foot+(top-foot)*(i+1)/count;
      const tread=(a,b)=>[[a,-half],[b,-half],[b,half],[a,half]].map(([along,across]) =>
        [x+tx*along-ty*across,y+ty*along+tx*across]);
      return [
        {shape:"area", points:tread(start,end), edge:1.4, level,
          material:i%4===2 ? "mossPaving" : "stonePaving"},
        {shape:"area", points:tread(start,start+4.8), edge:1.3, level, material:"stepStonework"},
      ];
    }).flat();
  }

  const hall = [
    "b 0 0 2 26 17 2 1 slate", "b 0 0 5 24 16 1.5 .6 ash",
    "b 0 -2 14 21 13 8.5 0 wood", "b 0 11 14 20 1 7 0 tea", "b 0 12 13 7 1 6 0 ink",
    "b 0 15 8 21 5 1 0 tan", "b 0 20 2 7 4 1.7 .6 ash", "b 0 18 5 7 4 1 .6 slate",
    ...[-18,-12,-6,6,12,18].flatMap(x => [
      `b ${x} 12.5 14 1.15 1 7.5 0 tan`, `b ${x} 13 15 2 .55 3 .4 ash`,
    ]),
    ...[-19,-6,6,19].map(x=>`l ${x} 18 8 ${x} 18 25 1.4 wood`),
    "b 0 0 25 29 21 1.3 1 slate", "b 0 0 27 28 19 1.3 1 deep",
    ...Array.from({length:12},(_,i)=>`b 0 0 ${28+i} ${28-i*.55} ${19-i*1.48} .85 .65 slate`),
    "b 0 0 40 22 1.2 1 .4 deep", "a 22 0 40 28 18 28 1.05 deep",
    "b 0 18 23 24 .8 .7 0 tea", "r 0 20 24 2.6 .8 y gold",
  ];

  const torii = [
    "k 9 0 1 2.6 2.5 1.5 ash", "a 9 0 1 9 0 23 1.55 red",
    "l -12 0 15 12 0 15 1.25 red", "l -13 0 21 13 0 21 1.65 red",
    "l -13 0 23 13 0 23 1.15 deep", "a 11 0 23 15 0 25 1.15 deep", "b 0 1 18 1.5 .8 2.2 .25 wood",
  ];

  const cedar = [
    "l 0 0 0 -1 0 48 2.4 wood", "e 0 0 1 4.3 3.4 2.1 tea",
    "t 0 0 16 22 10.5 1.65 .8 moss", "t -1 0 26 19 8.5 .85 .84 moss", "t -1 0 35 14 6 .45 .92 moss",
    "l -1 0 18 -7 1 26 1.2 tea", "e -6 2 25 5.7 5.3 4.8 moss", "e 4 -3 31 5.9 4.8 4.7 moss",
    "e -4 3 36 4.7 4.1 4.1 lime", "e 1 -2 40 4.2 3.9 4.6 moss",
  ];
  const forestCanopy = [
    "l -4 0 0 -3 0 31 2.35 wood", "l 7 -5 0 6 -5 28 2.05 tea",
    "t -3 -1 10 19 10.2 .75 .8 moss", "t -3 0 19 17 8 .7 .79 moss", "t -3 0 27 12 5.8 .45 .91 moss",
    "t 6 -5 8 17 8.5 .5 .86 moss", "t 6 -5 16 14 7 .65 .83 moss", "t 6 -5 23 12 4.4 .45 .9 moss",
    "e -8 4 22 6 5.6 4.8 moss", "e -6 3 25 4 4 3.9 lime", "e 8 -3 21 4.8 4.5 4.3 moss",
  ];
  const forestAngles=[31, 112, 209, 291, 342];
  const forestScales=[.87, 1.13, .97, 1.21, .79];

  registerJapanField({
    id: 30,
    key: "wakayama",
    prefecture: "和歌山県",
    name: "那智の滝と三重塔",
    site: "那智勝浦町・那智山の青岸渡寺、那智の滝、大門坂",
    landmark: "那智山青岸渡寺の三重塔",
    description: "夫婦杉の間を抜け、苔むした大門坂の石段を登ると社寺の境内に出る。杉の間から朱塗りの三重塔が見え、谷の向こうでは那智の滝が原始林の断崖を一筋に落ちる。",
    sources: [
      ["和歌山県公式観光サイト・那智山青岸渡寺", "https://www.wakayama-kanko.or.jp/spots/detail_501.html"],
      ["和歌山県・那智の滝", "https://www.pref.wakayama.lg.jp/prefg/081300/d00215008.html"],
      ["熊野那智大社・那智山と大門坂", "https://kumanonachitaisha.or.jp/pavilion/mountain/"],
      ["熊野那智大社・境内案内図", "https://kumanonachitaisha.or.jp/wp-content/themes/kumanonachitaisha/assets/files/pavilion.pdf"],
      ["和歌山県公式観光サイト・熊野古道 大門坂", "https://www.wakayama-kanko.or.jp/spots/detail_3254.html"],
      ["環境省・吉野熊野国立公園の那智山地形図", "https://www.env.go.jp/park/yoshino/intro/files/plan_3.pdf#page=36"],
      ["南紀熊野ジオパーク・那智大滝の地形", "https://nankikumanogeo.jp/view_point/view_point-5362/"],
    ],
    terrain: {
      type: "valley",
      base: "land",
      colors: {ground: "#667b5c", water: "#477985", rock: "#727a76", plant: "#46785b", path: "#b0a893",
        sky: "#9bb9b5", shadowForest: "#41664f", cliff: "#747979", riverbed: "#808685", pool: "#5d8e96", moss: "#688358",
        stonePaving:"#b9b4a3", mossPaving:"#9ea493", stepStonework:"#747e77", courtyard:"#a4a197"},
      forms: [
        ["hill", -564, -298, 104, 155, 51, "shadowForest"],
      ],
      features: [
        {shape: "ridge", points: [[-861, -410], [-662, -327], [-534, -295], [-422, -332], [-317, -410], [-241, -519]],
          width: 167, material: "plant", level: 100},
        {shape: "ridge", points: [[-204, -503], [-51, -457], [71, -439], [219, -467], [389, -490], [523, -432]],
          width: 157, material: "shadowForest", level: 101},
        {shape: "ridge", points: [[277, -369], [391, -354], [501, -341], [599, -287], [688, -194], [815, -134]],
          width: 133, material: "plant", level: 96},
        {shape: "area", points: [[51, -376], [98, -418], [181, -428], [232, -403], [262, -352], [248, -314],
          [198, -300], [188, -289], [155, -292], [149, -311], [115, -298], [84, -319], [39, -332]],
          material: "cliff", level: 84, edge: 9},
        {shape: "line", points: [[192, -514], [176, -456], [167, -401], [154, -353], [161, -303]],
          width: 8, material: "water", level: 82, edge: 3},
        {shape: "line", points: nachiRiver, width: 52, material: "rock", level: 36, edge: 13},
        {shape: "line", points: nachiRiver, width: 30, material: "riverbed", level: 23, edge: 8},
        {shape: "line", points: nachiRiver, width: 17, material: "water", level: 20, edge: 4},
        {shape: "area", points: [[145, -288], [174, -285], [198, -263], [198, -234], [186, -218], [164, -209],
          [139, -221], [132, -251], [132, -271]], material: "pool", level: 20, edge: 6},
        {shape: "ridge", points: [[-856, 174], [-651, 154], [-505, 216], [-408, 281], [-314, 393], [-153, 453],
          [-48, 493], [130, 594], [320, 680], [514, 814]], width: 159, material: "plant", level: 77},
        {shape: "ridge", points: [[-624, 465], [-489, 458], [-322, 495], [-227, 570], [-75, 643], [128, 752]],
          width: 118, material: "shadowForest", level: 71},
        {shape: "ridge", points: [[-489, 66], [-431, 103], [-394, 141], [-365, 176], [-325, 210], [-271, 267]],
          width: 58, material: "moss", level: 67},
        {shape:"line", points:lowerApproach, width:62, material:"moss", level:42, edge:43},
        {shape:"line", points:lowerApproach, width:13, material:"path", level:42, edge:3.5},
        {shape:"line", points:upperApproach, width:13, material:"stonePaving", level:73.5, edge:3.5},
        {shape:"line", points:landing, width:15, material:"mossPaving", level:56, edge:2.4},
        ...stoneSteps([-229,327,42],[-273,273,56],4),
        ...stoneSteps([-311,266,56],[-351,208,73.5],5),
        {shape:"area", points:[[-549,19],[-529,-9],[-479,-18],[-451,12],[-444,48],[-468,69],[-513,72],[-543,53]],
          material:"courtyard", level:73.5, edge:7},
        {shape:"line", points:[[-480,47],[-479,-4],[-471,-56],[-445,-104],[-406,-159],[-367,-195],[-334,-240]],
          width:11, material:"path", level:60, edge:5},
      ],
    },
    fortScale: 1.8,
    fort: [
      "b 0 0 2 23 20 2 1.3 slate", "b 0 0 5 21 18 2 1.1 ash",
      "b 0 25 1 6.5 7 1 .8 slate", "b 0 21 2.6 6.5 7 1 .8 ash", "b 0 18 4.2 6.5 5 1 .8 slate",
      ...pagodaFloor(7, 11, 21, 14), ...pagodaFloor(23, 9, 17, 10), ...pagodaFloor(37, 7, 13, 7),
      "t 0 0 49 4 4.5 2.4 1 gold", "l 0 0 51 0 0 59 1.25 sun",
      ...[53, 55, 57].map((z, i) => `r 0 0 ${z} ${3.6 - i * .48} .66 z gold`),
      "v 0 0 59 2 2 2 gold",
    ],
    props: [
      {
        label: "那智の滝",
        angle: 342,
        at: [[161, -265, 1.38]],
        parts: [
          "b 0 -7 27 15 7 26 1.8 deep", "b -10 -1 28 8 7 25 2.8 slate", "b 11 -3 24 8 7 23 2.7 slate",
          "b -4 -4 51 10 7 4 1.2 ash", "b 8 -5 53 10 7 4 1.2 slate", "b -13 -8 49 8 5 6 1.5 slate",
          "b -12 5 14 5 4 11 1 slate", "b 13 5 12 6 4 12 1 steel",
          "b 11 3 37 4 4 12 1 ash", "b -13 3 40 5 4 13 1 steel",
          "e -15 -7 53 9 7 6 moss", "e 16 -7 55 8 7 5 moss", "e 11 -9 57 6 6 4 moss",
          "e -16 3 9 8 7 9 moss", "e 15 4 15 7 6 10 moss", "e -12 2 27 6 6 6 moss",
        ],
        motion: {type: "waterfall", points: [[0, -8, 56], [0, 3, 55], [-1, 8, 22], [1, 12, 2]], width: 4.5},
      },
      {
        label:"青岸渡寺の素木の本堂",
        parts:hall,
        at:[[-513,26,1.30,31]],
      },
      {
        label:"那智山の朱鳥居",
        parts:torii,
        at:[[-455,86,1.06,325]],
      },
      {
        label:"大門坂入口の夫婦杉",
        parts:cedar,
        at:[[-176,452,1.54,27],[-126,404,1.43,250]],
      },
      {
        label:"石畳沿いの杉",
        parts:cedar,
        at:[[-532,102,1.18,291],[-482,141,1.03,112],[-429,69,.97,31],[-400,95,1.11,291],[-380,119,1.02,209],
          [-350,147,1.15,342],[-322,172,.96,112],[-288,195,1.12,31],[-254,217,1.08,209],[-213,248,.94,291],
          [-376,329,.91,342],[-327,405,.89,112],[-287,470,.99,112],[-254,497,.93,209],[-200,339,1.12,112],
          [-177,371,1.03,291],[-109,418,.9,31],[-121,514,.98,291],[-31,478,1.16,342],[21,530,1.05,209],[56,553,1.13,112]],
      },
      {
        label:"那智原始林の木立",
        parts:forestCanopy,
        at:[[-633,-288],[-595,-248],[-558,-275],[-541,-217],[-505,-235],[-488,-180],[-460,-210],[-436,-234],
          [-553,21],[-577,57],[-564,99],[-570,129],[-521,155],[-475,188],[-456,220],[-433,246],[-390,281],
          [-357,309],[-343,391],[-316,433],[-284,433],[-247,477],[-218,488],[-187,515],[-139,542],[-102,594],
          [-50,393],[12,397],[43,433],[87,459],[116,475],[153,495],[196,516],[241,544],[309,592],
          [-59,-343],[-19,-318],[18,-350],[38,-283],[73,-248],[99,-221],[84,-345],
          [218,-340],[243,-289],[270,-302],[312,-335],[348,-298],[374,-265],[409,-271],[442,-227],
          [223,-199],[254,-157],[291,-159],[328,-145],[363,-153],[404,-163],[455,-150],[503,-111],
        ].map(([x,y],i)=>[x,y,forestScales[i%5],forestAngles[(i*3)%5]]),
      },
    ],
  });
})();
