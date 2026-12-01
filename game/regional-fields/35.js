"use strict";

(() => {
  const fort = [
    "b 0 0 1 30 24 1 1 slate", "b 0 0 4 28 23 3 1 ash", "b 0 0 8 26 21 3 1 steel",
    "b 0 27 1 7 6 1 0 ash", "b 0 24 3 7 6 1 0 iv", "b 0 21 5 7 6 1 0 ash",
    "b 0 -1 16 23 18 7 0 wood", "b 0 18 16 21 1 5 0 deep",
    "b 0 -1 28 16 13 6 0 deep", "b 0 -1 34 15 12 3 0 wood",
    "b 0 -1 37 21 16 2 0 deep", "b 0 -1 42 20 15 5 0 iv",
    "b 0 -1 46 19 14 1 0 ash", "b 0 -1 48 11 10 4 0 wood",
  ];
  // 白い四階は暗い下階の外へ張り出す。三つの屋根に反りのある軒を付ける。
  for (const [base, width, depth, rise] of [[21, 28, 23, 6], [32, 24, 20, 5], [48, 24, 18, 9]]) {
    for (let z = 0; z < rise; z++) {
      fort.push(`b 0 -1 ${base + z} ${width - z * 1.26} ${depth - z * 1.63} 1 0 ${z === 0 ? "slate" : "deep"}`);
    }
    for (const edge of [-1, 1]) {
      const y = -1 + edge * (depth - 1);
      fort.push(`a ${width - 8} ${y} ${base} ${width + 1} ${y} ${base + 2} 1.25 slate`);
    }
  }
  fort.push("b 0 -1 57 13 2 1.4 1 slate", "a 11 -1 57 14 -1 59 1.6 ash",
    "b 0 20 12 4 1 5 0 deep", "b 0 20 18 5 2 1 0 tan",
    "b 0 14 41 3 1 4 0 deep", "e 0 14 44 3 1.15 3 deep");
  for (const x of [-17, -11, 11, 17]) {
    fort.push(`b ${x} 14 42 1.45 1.1 2.3 0 deep`, `b ${x} 13 38 1.25 2.5 1.1 0 tan`);
  }
  for (const x of [-19, -12, -6, 6, 12, 19]) {
    fort.push(`b ${x} 17 19 1.8 1.5 1.3 0 tan`);
  }
  for (const [y, z, offset] of [[23, 3, 0], [21, 7, 3]]) {
    for (const x of [-22, -15, -9, 9, 15, 22]) {
      fort.push(`b ${x + offset} ${y} ${z} 2.5 1.3 1.3 1 ${x % 2 ? "slate" : "iv"}`);
    }
  }

  const bridge = ["b 32 0 2 1 4.7 1 0 tan"];
  const edges = [-32, -20, -7, 7, 20, 32];
  for (let i = 1; i < edges.length - 1; i++) {
    bridge.push(`b ${edges[i]} 0 2 2.7 5.7 2 1 slate`, `b ${edges[i]} 0 5 2.3 5.2 1 1 ash`,
      `b ${edges[i]} 0 6 3 5.8 .7 0 steel`);
  }
  for (let span = 0; span < edges.length - 1; span++) {
    const start = edges[span];
    const length = edges[span + 1] - start;
    const height = fraction => {
      const arch = Math.sin(Math.PI * fraction);
      if (span === 0) return 2 + 5 * fraction + 1.6 * arch;
      if (span === 4) return 7 - 5 * fraction + 1.6 * arch;
      return 7 + 7.2 * arch;
    };
    for (let step = 0; step < 7; step++) {
      const x = start + step * length / 7;
      const endX = x + length / 7;
      const z = height(step / 7);
      const endZ = height((step + 1) / 7);
      bridge.push(`b ${x} 0 ${z} 1.25 4.7 1 0 tan`);
      for (const y of [-4.3, 4.3]) {
        bridge.push(`l ${x} ${y} ${z - 1.7} ${endX} ${y} ${endZ - 1.7} 1.37 deep`,
          `l ${x} ${y} ${z - .66} ${endX} ${y} ${endZ - .66} .91 tea`,
          `l ${x} ${y} ${z + 3.5} ${endX} ${y} ${endZ + 3.5} .8 tan`);
        if (step % 2 === 0) bridge.push(`l ${x} ${y} ${z} ${x} ${y} ${z + 3.4} .85 tea`);
      }
    }
  }

  const river = [
    [-950,-241],[-721,-220],[-613,-169],[-514,-87],[-421,12],[-338,104],
    [-258,181],[-191,245],[-87,323],[39,400],[169,475],[281,509],[392,491],
    [496,443],[581,371],[668,293],[766,244],[950,223],
  ];

  const cherry = [
    "l -1 0 0 -1 1 16 2.15 tea", "l -1 1 10 -10 -3 21 1.3 tea", "l -1 1 11 9 4 23 1.35 wood",
    "l -1 1 15 2 -3 27 1.45 tea", "e -10 -2 24 9 6.3 5.8 gum", "e 8 3 26 10 7 5.3 pink",
    "e -1 -4 31 8 7 5.3 pink", "e 1 3 27 7.2 7.1 4.2 gum", "e -12 -3 28 5 5 3.6 apr",
    "e 10 5 29 5.6 4.5 3.25 apr", "e 0 -6 34 4.5 4 2.6 iv",
  ];
  const youngCherry = [
    "l 0 0 0 -3 1 20 1.58 wood", "l -2 1 9 7 0 18 1.15 tea",
    "e -4 0 22 7 5.9 5.7 pink", "e 7 1 19 6.8 4.5 4.5 gum", "e 4 -2 23 4.8 4.4 3.5 apr",
    "e -6 1 25 4.5 4.25 3.1 apr",
  ];

  function roof(parts, x, y, base, width, depth, rise) {
    parts.push(`b ${x} ${y} ${base} ${width} ${depth} 1 0 slate`);
    for (let z = 1; z <= rise; z++) {
      parts.push(`b ${x} ${y} ${base+z} ${width-z*.22} ${depth*(1-z/rise)+1} .8 0 deep`);
    }
    parts.push(`l ${x-width+2} ${y} ${base+rise+1} ${x+width-2} ${y} ${base+rise+1} 1 slate`);
  }

  const inn = [
    "b 0 -1 1 24 16 1 1 slate", "b 0 -2 14 22 14 12 0 wood",
    "b 0 -2 30 18 12 5 0 iv", "b 0 12 9 21 1.2 5 0 deep",
    "b 0 12 22 20 1.1 4 0 tan", "b 0 14 18 24 3.9 1.2 0 deep",
    "b 0 13 27 20 2.1 1.2 0 slate", "b 0 15 2 9 3.2 1.25 .4 ash",
  ];
  roof(inn, 0, -2, 35, 22, 15, 9);
  for (const x of [-16,-8,0,8,16]) {
    inn.push(`b ${x} 13 9 2.4 .9 3.3 0 tan`, `b ${x} 13 22 2.5 1.05 2.8 0 deep`,
      `b ${x} 11 30 2 1.05 2.2 0 slate`, `b ${x} 14 8 .55 .7 3.1 0 tea`);
  }

  const housePair = [
    "b 0 0 1 33 17 1 1 slate", "b -17 -1 11 13 13 10 0 tea", "b -17 12 6 12 1.25 4.2 0 deep",
    "b -17 11 16 12 1.15 3.4 0 iv", "b 14 0 8 15 12 7 0 iv", "b 14 12 5 14.5 1 3.5 0 wood",
    "b 14 13 12 16 2.75 1.2 0 slate", "b 13 13 6 3 1.2 5 0 ink",
  ];
  roof(housePair, -17, -1, 21, 15, 15, 7);
  roof(housePair, 14, 0, 16, 16, 14, 6);
  for (const x of [-27,-23,-18,-13,-9,4,8,19,24]) {
    housePair.push(`l ${x} 13 3 ${x} 13 10 .8 wood`);
  }

  const walledHome = [
    "b 0 -5 1 29 23 1 1 slate", "b 2 -9 9 17.5 12 7 1 tea", "b 2 3 8 16 1 5 0 deep",
    "b -17 14 4 11 1.65 4 0 iv", "b 17 14 4 11 1.65 4 0 iv",
    "b -17 14 8 11 2.15 1 0 slate", "b 17 14 8 11 2.15 1 0 slate",
    "a 6 14 1 6 14 13 1.2 wood", "b 0 14 13.5 8 3.4 1.4 0 deep",
    "l 17 -2 0 15 -1 18 1.5 tea", "e 15 -1 20 8.1 6.4 4.5 moss",
  ];
  roof(walledHome, 2, -9, 17, 20, 15, 7);

  const longGate = [
    "b 0 0 1 33 12 1 1 steel", "b -20 0 8 12 9.5 7 0 iv", "b 20 0 8 12 9.5 7 0 iv",
    "b -20 9 4 12 1.15 3 0 deep", "b 20 9 4 12 1.15 3 0 deep",
    "a 8 9.5 2 8 9.5 18 1.9 tea", "b 0 0 17 32 10 2 0 tea", "a 19 9.7 4 19 9.7 17 1.1 wood",
  ];
  roof(longGate, 0, 0, 20, 33, 13, 8);

  const pavilion = [
    "b 0 -1 2 23 14 2 1 slate", "b 0 -1 5 22 13 1.25 1 steel", "b 0 -1 8 22 13 1.5 0 tan",
    "b 0 -8 19 19 4 9 0 iv", "b 0 1 19 21 10 1.4 0 tan", "b 0 13 12 20 1 1.15 0 tea",
    "b 0 13 15 20 1.1 1.2 0 wood", "b 0 12 22 20 1 1 0 tea", "b 0 4 28 22 11 2 0 wood",
  ];
  roof(pavilion, 0, 0, 30, 24, 15, 8);
  for (const x of [-19,-10,0,10,19]) {
    pavilion.push(`l ${x} 10 6 ${x} 10 29 1.35 tea`);
  }

  const gardenWall = [
    "b 0 0 2 15 2.25 2 0 slate", "b 0 0 6 15 2 3 0 iv",
    "b 0 0 9 15 2.9 .85 0 slate", "l -15 0 10 15 0 10 .86 deep",
  ];
  const steps = [
    "b 0 -9 2 11 10 2 1 slate", "b 0 -12 5 10.5 7 1.3 0 ash",
    "b 0 -16 8 10.4 4.5 1.3 0 steel", "b 0 -19 10 10.2 3 1.1 0 ash",
    "b 0 5 1.5 11 8 1.5 0 wood", "a 10 1 0 10 1 7 1.05 tea",
    "a 10 11 0 10 11 6 1 wood", "l -10 11 6 -10 1 7 .85 tea",
  ];

  function woods(trees) {
    const parts = [];
    for (const [x,y,h,r,shade] of trees) {
      parts.push(`l ${x} ${y} 0 ${x-2} ${y} ${h*.64} 1.35 tea`,
        `e ${x} ${y} ${h*.69} ${r} ${r*.72} ${h*.28} ${shade}`,
        `e ${x-4} ${y+1} ${h*.56} ${r*.75} ${r*.65} ${h*.22} moss`,
        `e ${x+2} ${y-3} ${h*.83} ${r*.7} ${r*.62} ${h*.19} ${shade}`);
    }
    return parts;
  }
  const forest = woods([[-19,3,31,13,"moss"],[-7,-9,37,10,"moss"],[10,3,30,11,"moss"],[20,-7,36,13,"moss"]]);
  const forestEdge = woods([[-18,-1,23,10,"moss"],[-4,4,31,12,"moss"],[10,-6,25,10,"lime"],[21,2,21,8,"moss"]]);
  const irises = [];
  for (const [x,y,z] of [[-16,-3,8],[-9,0,10],[-3,5,7],[3,-4,11],[10,-1,9],[17,4,7]]) {
    irises.push(`l ${x} ${y} 0 ${x-2} ${y} ${z} .78 moss`,
      `l ${x} ${y} 0 ${x+3} ${y+1} ${z*.72} .83 moss`,
      `e ${x-2} ${y} ${z} 2.35 1.7 1.58 lil`, `e ${x-2} ${y} ${z+1} .75 .7 .62 iv`);
  }
  const irisRows = [
    [[227,-114],[284,-101],[344,-80],[409,-58]],
    [[269,-81],[322,-63],[377,-43],[428,-29]],
    [[441,-65],[478,-55],[513,-43]],
  ];
  const irisBed = [...irises];
  for (const [x,y,z] of [[-15,5,12],[-10,-5,8],[-4,0,10],[2,5,8],[9,5,10],[15,-5,12]]) {
    irisBed.push(`l ${x} ${y} 0 ${x+1} ${y} ${z} .89 moss`,
      `e ${x+1} ${y} ${z} 2.7 1.9 1.7 plum`, `e ${x} ${y} ${z+1} 1.4 1.3 .8 gum`);
  }
  const reeds = ["e -8 0 1.1 14 6.15 1.7 moss", "e 9 3 1 10 5.1 1.55 moss"];
  for (const [x,y,z,lean] of [[-17,2,9,-2],[-13,-3,14,-4],[-7,2,11,3],[-2,-4,16,2],[5,3,12,3],[11,-1,14,2],[18,4,10,3]]) {
    reeds.push(`l ${x} ${y} 0 ${x+lean} ${y} ${z} .67 moss`, `l ${x} ${y} 1 ${x-3} ${y+3} ${z*.66} .8 lime`,
      `e ${x+lean} ${y} ${z} .93 .8 1.75 tan`);
  }

  const ukiBridgePath = [[-237,303],[-284,358],[-325,407],[-355,473],[-379,571]];
  const downstreamStreet = [[-682,187],[-567,220],[-465,270],[-377,323],[-284,358],[-192,406],[-92,470],[33,530],[133,573],[265,606]];
  const moatCourse = [[-341,18],[-304,55],[-256,93],[-212,128],[-180,149]];
  const embankmentWalk = [[62,537],[146,585],[267,612],[368,601],[451,567],[546,524],[630,464],[711,391]];
  const upperEmbankment = [[345,361],[422,349],[500,315],[579,257],[653,199],[757,169]];

  registerJapanField({
    id: 35, key: "yamaguchi", prefecture: "山口県", name: "錦川の五連橋",
    site: "岩国市・錦帯橋と城山", landmark: "岩国城",
    description: "錦見の町家と船着き場から五連の錦帯橋を渡ると、横山の吉香公園に堀割と門が続く。広い礫の河原を抱く錦川の奥に、城山の森と岩国城が見える。",
    sources: [
      ["岩国市観光振興課・岩国城", "https://kankou.iwakuni-city.net/iwakunijyo.html"],
      ["岩国市・景観重要建造物", "https://www.city.iwakuni.lg.jp/site/keikan-keikaku/18334.html"],
      ["岩国市・錦帯橋の諸元", "https://kintaikyo.iwakuni-city.net/tech/tech1.html"],
      ["岩国市観光振興課・錦帯橋のう飼", "https://kankou.iwakuni-city.net/ukai.html"],
      ["岩国市・城山と城下町の景観形成方針", "https://www.city.iwakuni.lg.jp/uploaded/attachment/53980.pdf"],
      ["岩国市観光振興課・岩国城周辺散策マップ", "https://kankou.iwakuni-city.net/wp-content/uploads/2026/09/iwakunijyo_sansaku2026.pdf"],
      ["岩国市観光振興課・吉香公園", "https://kankou.iwakuni-city.net/kikkoukouen.html"],
      ["文化庁・錦川と岩国城下町の文化的景観", "https://kunishitei.bunka.go.jp/heritage/detail/412/00004153"],
      ["岩国市観光協会・錦帯橋の屋形舟", "https://ukai.iwakuni-city.net/"],
    ],
    terrain: {
      type: "river", base: "land",
      colors: {
        ground:"#92a365", water:"#387986", rock:"#7b736a", plant:"#476c52", path:"#c6ab82", sky:"#dce1c0",
        bank:"#b2aa8d", gravel:"#d1c2a8", shallows:"#6a9d91", park:"#72935a",
        pavement:"#cbb99d", townClay:"#a99175", gardenLawn:"#819c65", moat:"#55796c", moatStone:"#a49782", irisGrass:"#658657",
      },
      forms: [
        ["hill", 159,-280, 293,129, 29,"park"], ["hill", -507,-200, 151,145, 18,"park"],
      ],
      features: [
        {shape:"ridge", points:[[-614,-348],[-483,-382],[-301,-393],[-139,-366],[-24,-322],[107,-317],[233,-338],[399,-372],[541,-371]], width:147, material:"plant", level:95, edge:13},
        {shape:"ridge", points:[[13,-317],[50,-270],[88,-223],[161,-191],[276,-188]], width:74, material:"plant", level:71, edge:10},
        {shape:"ridge", points:[[444,-419],[526,-338],[612,-278],[741,-254]], width:99, material:"park", level:81, edge:10},
        {shape:"line", points:river, width:103, material:"bank", level:23, edge:25},
        {shape:"line", points:river, width:70, material:"shallows", level:10, edge:10},
        {shape:"line", points:river, width:51, material:"water", level:8, edge:8},
        {shape:"area", points:[[-586,0],[-532,44],[-460,100],[-423,161],[-379,200],[-318,248],[-271,273],[-277,309],[-342,301],[-429,248],[-516,160],[-562,78]], material:"gravel", level:16, edge:16},
        {shape:"area", points:[[-79,406],[-11,438],[68,459],[130,496],[132,524],[76,522],[28,503],[-45,480],[-99,449]], material:"gravel", level:14, edge:15},
        {shape:"area", points:[[75,356],[131,377],[224,407],[308,424],[371,404],[335,434],[272,449],[207,439],[143,400]], material:"gravel", level:17, edge:12},
        {shape:"area", points:[[-555,-209],[-426,-155],[-325,-76],[-261,-9],[-224,55],[-231,76],[-287,58],[-368,-9],[-452,-72],[-534,-126]], material:"park", level:35, edge:15},
        {shape:"line", points:[[-353,-94],[-300,-66],[-244,-17],[-207,27],[-177,81],[-157,126],[-147,180]], width:10, material:"path", level:35, edge:3},
        {shape:"area", points:[[-785,163],[-663,169],[-559,199],[-467,247],[-377,302],[-333,340],[-362,407],[-457,381],[-553,326],[-650,281],[-785,233]], material:"townClay", level:35, edge:12},
        {shape:"area", points:[[-292,382],[-193,425],[-98,480],[5,534],[88,570],[205,584],[187,699],[36,667],[-102,613],[-202,546],[-295,487]], material:"townClay", level:35, edge:13},
        {shape:"area", points:[[-171,386],[-117,399],[-46,426],[28,460],[94,498],[143,530],[161,554],[111,567],[53,540],[-18,513],[-82,474],[-142,430]], material:"gravel", level:17, edge:16},
        {shape:"line", points:downstreamStreet, width:12, material:"pavement", level:35, edge:4},
        {shape:"line", points:ukiBridgePath, width:13, material:"pavement", level:35, edge:4},
        {shape:"line", points:[[-550,228],[-537,279],[-516,325],[-495,365]], width:9, material:"pavement", level:35, edge:3},
        {shape:"line", points:[[-440,264],[-434,317],[-403,373],[-376,419]], width:9, material:"pavement", level:35, edge:3},
        {shape:"line", points:[[-151,433],[-162,484],[-192,547],[-222,602]], width:8, material:"pavement", level:35, edge:3},
        {shape:"area", points:[[-682,399],[-601,425],[-531,476],[-551,548],[-622,526],[-706,473]], material:"gardenLawn", level:35, edge:14},
        {shape:"area", points:[[-543,459],[-474,491],[-413,534],[-394,579],[-445,622],[-501,594],[-559,536]], material:"townClay", level:35, edge:15},
        {shape:"line", points:[[-703,353],[-631,392],[-564,433],[-484,488],[-414,536],[-360,579]], width:10, material:"pavement", level:35, edge:4},
        {shape:"line", points:[[-424,316],[-414,278],[-402,232],[-390,191],[-373,163]], width:13, material:"pavement", level:24, edge:5},
        {shape:"line", points:moatCourse, width:27, material:"moatStone", level:31, edge:10},
        {shape:"line", points:moatCourse, width:16, material:"moat", level:23, edge:7},
        {shape:"area", points:[[151,-223],[254,-253],[423,-237],[531,-196],[566,-131],[583,-49],[554,71],[451,49],[315,-3],[235,-60],[172,-141]], material:"gardenLawn", level:37, edge:20},
        {shape:"area", points:[[195,-204],[287,-218],[409,-204],[495,-160],[532,-108],[523,-66],[473,-51],[407,-67],[336,-91],[260,-112],[197,-139]], material:"moatStone", level:33, edge:9},
        {shape:"area", points:[[210,-192],[288,-205],[395,-190],[478,-150],[516,-107],[506,-79],[471,-66],[409,-84],[336,-108],[259,-126],[207,-149]], material:"moat", level:27, edge:9},
        ...irisRows.map(points=>({shape:"line", points, width:8, material:"irisGrass", level:32, edge:4})),
        {shape:"line", points:[[167,-222],[227,-238],[350,-237],[471,-213],[535,-172],[557,-113],[565,-46],[551,31]], width:8, material:"pavement", level:37, edge:4},
        {shape:"line", points:[[166,-151],[213,-109],[257,-77],[316,-49],[371,-27],[443,-8],[505,12],[551,31]], width:10, material:"pavement", level:37, edge:4},
        {shape:"line", points:[[116,543],[190,572],[277,589],[366,574],[441,541],[517,500],[591,442],[667,374],[737,329]], width:26, material:"gravel", level:23, edge:15},
        {shape:"line", points:embankmentWalk, width:9, material:"path", level:32, edge:5},
        {shape:"line", points:upperEmbankment, width:11, material:"path", level:35, edge:6},
      ],
    },
    props: [
      {label: "錦帯橋", angle: 309, at: [[-191,245,2.24]], parts: bridge},
      {label: "火籠を掲げた鵜舟", at: [[-89,343,1.43,35]], parts: [
        "e 0 0 3 20 5.2 3 slate", "e 0 0 5 19.5 5 2.3 tea", "e 0 0 6.8 16.8 3.6 1.6 void",
        "b -6 0 5 1.2 3.9 .8 0 tan", "b 5 0 5 1.2 3.9 .8 0 tan", "l 14 0 5 19 0 7 1.25 wood",
        "b -7 0 8 2.2 1.8 2.9 1 slate", "e -6.5 0 11.8 1.4 1.25 1.65 tan", "e -6.5 0 13 2.2 2 1.05 deep",
        "l -7 0 9 -10 10 3 1.03 wood", "b -10 10 2.9 1.2 2.1 .7 .5 tea",
        "l 11 0 5 17 0 14 1.05 tea", "l 17 0 14 19 0 14 .85 steel",
        "t 19 0 13.5 3.25 2.3 3.05 .83 slate", "e 19 0 16.5 2.45 1.9 1.1 deep",
        "e 19.5 .5 16.6 1.02 .75 .57 red",
      ]},
      {label: "錦川を泳ぐ鵜", at: [[-44,365,1.27,37]], parts: [
        "e -5 0 1.5 4.6 2.3 1.8 deep", "l -1 0 2 1 0 6 1.05 ink", "e 1 0 6 1.3 1.05 1.1 ink",
        "l 2 0 6 4 0 6 .55 tan", "e 8 -5 1.2 3.45 1.9 1.4 ink", "l 9 -5 2 12 -5 4 .92 deep",
        "e 12 -5 4 1.16 .95 .96 ink", "l 13 -5 4 15 -5 4 .51 tan",
      ]},
      {label: "河原の丸石", at: [[-444,170,1.08,43],[-320,263,1.01,352],[-40,453,1.15,25]], parts: [
        "e -7 -1 2.4 8.8 5.9 3.1 steel", "e 4 4 3.1 5.6 4 3.9 ash",
        "e 10 -3 1.8 4.6 3.6 2.2 slate", "e -14 4 1.45 3.6 3.1 1.8 iv",
      ]},
      {label: "礫州の小石", at: [[-505,98,.94,42],[-412,201,1.04,26],[-290,288,.82,8],[20,487,1.13,23],[77,513,.87,9]], parts: [
        "e -10 0 1.45 4.8 3.8 1.8 ash", "e -4 4 1.25 2.8 2.05 1.5 tan",
        "e 0 -2 1.6 4.1 3.3 2.05 steel", "e 6 1 1.2 3.5 2.55 1.45 slate",
        "e 11 4 1.4 3.1 2.6 1.75 ash",
      ]},
      {label: "錦帯橋下の桜", at: [[-490,-131,1.03,21],[-428,-83,.94,348],[-365,-28,1.11,36]], parts: cherry},
      {label: "河岸の若い桜", at: [[-544,-220,.84,346],[-515,-153,.77,35],[-443,-89,1.01,356]], parts: youngCherry},
      {label: "橋詰の木造三階旅館", at: [[-330,363,1.35,42],[-160,484,1.04,206],[-575,251,1.12,29]], parts: inn},
      {label: "錦見の町家と蔵", at: [[-639,229,1.09,22],[-496,292,1.23,26],[-403,355,1.19,31],[-85,530,1.17,212],[54,599,1.13,24]], parts: housePair},
      {label: "大明小路の門と前庭", at: [[-599,186,1.02,206],[-474,230,1.06,207],[-219,452,1.06,202],[-275,514,1.13,231],[-157,572,.98,205],[126,622,1.05,12]], parts: walledHome},
      {label: "岩国側の船着き場", at: [[-373,146,1.42,222]], parts: steps},
      {label: "上流に浮かぶ屋形舟", at: [[-396,39,1.31,48]], parts: [
        "e 0 0 2.8 27 6.4 2.7 tea", "e 0 0 4.6 26 6 2 tan", "b 1 0 6 17 5.4 1 0 wood",
        "a 13 4.5 6 13 4.5 14 1.05 tea", "a 13 -4.5 6 13 -4.5 14 1.05 tea",
        "a 3 4.5 6 3 4.5 14 .86 tea", "a 3 -4.5 6 3 -4.5 14 .86 tea",
        "b 0 0 14 16.5 7 1 0 tan", "b 0 0 16 16 5.5 1.1 .8 clay", "b 0 0 17 15.5 3.9 1.05 .8 wood",
        "l -16 0 17 16 0 17 1.1 tea",
      ]},
      {label: "係留の舟", at: [[-329,145,1.03,224]], parts: [
        "e 0 0 2 22 5 2.25 slate", "e 0 0 4 21 4.9 1.65 tea", "e 0 0 5 17.5 3.5 1.7 void",
        "b -10 0 4 1.4 4 .7 0 wood", "b 4 0 4 1.4 4 .7 0 tan", "e 14 -1 5 2.3 2 1.4 tan",
      ]},
      {label: "堀割に張り出す錦雲閣", at: [[-259,93,1.14,39]], parts: pavilion},
      {label: "香川家長屋門", at: [[369,-27,1.34,17]], parts: longGate},
      {label: "長屋門の塀", span:30, runs:[[[262,-61],[326,-40]],[[412,-14],[479,8],[517,35]]], parts: gardenWall},
      {label: "堀割の花菖蒲", at: [[-348,36,.83,32],[-308,76,1.08,43],[-219,145,.97,27]], parts: irises},
      {label: "吉香花菖蒲園の畝", span:40, runs:irisRows, parts: irisBed},
      {label: "池を囲む庭木", at: [[194,-166,1.13,28],[214,-211,1.15,342],[305,-222,.89,15],[488,-170,1.1,350],[534,-131,1.14,14],[545,-73,1.2,47],[536,48,1.16,333]], parts: forestEdge},
      {label: "城山の雑木林", at: [[-562,-277,1.14,21],[-530,-252,.98,347],[-489,-301,1.2,42],[-172,-386,1,336],[-133,-365,1.19,23],[-98,-379,.95,347],[-35,-333,1.1,33],[117,-319,1.09,0],[202,-329,1.16,349],[233,-301,1.06,33],[264,-310,.91,64],[525,-284,1.11,22],[563,-258,1.17,51],[611,-274,1.02,13]], parts: forest},
      {label: "森の縁の木立", at: [[-540,-222,1.02,1],[-491,-245,1.13,39],[-454,-277,.94,42],[-60,-317,1.06,325],[94,-286,.91,16],[167,-278,1.09,38],[274,-262,1.04,13],[426,-232,1.04,52],[551,-217,1.08,37],[589,-200,.94,3],[628,-232,1.06,62]], parts: forestEdge},
      {label: "土手町の裏庭", at: [[-594,502,1.23,21],[-476,545,1.24,211]], parts: walledHome},
      {label: "裏小路の庭木", at: [[-638,466,1.04,9],[-597,438,1.1,18],[-554,522,.87,358],[-512,492,.95,41],[-432,582,1.07,27]], parts: forestEdge},
      {label: "錦川の下流の葦", at: [[117,553,1.14,38],[162,573,.93,24],[245,583,1.05,2],[271,577,.9,16],[334,572,1.12,356],[429,543,1.11,340],[513,516,1.14,312],[589,454,1.08,322],[615,440,.9,304]], parts: reeds},
      {label: "下流の河畔林", at: [[192,614,1.05,47],[351,624,1.02,13],[401,598,1.19,10],[534,550,1.12,22],[606,499,1.01,344],[440,331,1.13,347],[498,305,.91,13],[573,235,1.22,6],[606,219,1.06,36],[653,172,1.12,352]], parts: forestEdge},
    ],
    fort,
  });
})();
