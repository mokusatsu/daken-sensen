"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const grade = 35, ringFloor = 24.5;
  const fortScale = 2, threshold = 15, setback = threshold * fortScale;
  const site = ([u, v, ...rest]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin, ...rest];
  const area = (material, points, level = grade, edge = 5) =>
    ({shape: "area", material, points: points.map(site), level, edge});
  const line = (material, points, width, level = grade, edge = 2) =>
    ({shape: "line", material, points: points.map(site), width, level, edge});
  const rect = (mat, u0, u1, v0, v1, level = grade) =>
    area(mat, [[u0,v0],[u1,v0],[u1,v1],[u0,v1]], level);
  const arc = (u, v, ru, rv, start = 0, end = Math.PI * 2, steps = 36) =>
    Array.from({length: steps + 1}, (_, i) => {
      const angle = start + (end - start) * i / steps;
      return [u + ru * Math.cos(angle), v + rv * Math.sin(angle)];
    });
  const oval = (u, v, ru, rv) => arc(u, v, ru, rv).slice(0, -1);
  const prop = (label, parts, at) => ({label, parts, at: at.map(site)});
  const run = (label, parts, span, ...paths) => ({label, parts, span, runs: paths.map(path => path.map(site))});
  const b = (x,y,z,w,d,h,mat,r=.14) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${r} ${mat}`;
  const e = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod = (a,b,r,mat) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;
  const sides = [-1,1];

  function hexagon(x, y, z, radius, height, material) {
    const rows = Math.floor(radius * Math.sqrt(3) / 2);
    return Array.from({length: rows * 2 + 1}, (_, i) => {
      const dy = i - rows;
      return b(x,y+dy,z,radius-Math.abs(dy)/Math.sqrt(3),.58,height,material,0);
    });
  }
  function spire(x) {
    return [
      ...hexagon(x,1,22.5,4.9,1.4,"steel"),
      ...hexagon(x,1,26,4.3,2.9,"iv"),
      ...[-2.3,0,2.3].map(dx => e(x+dx,4.2,26.1,.64,.66,1.7,"deep")),
      b(x-4,1,26.2,.55,.8,1.65,"deep"),
      ...hexagon(x,1,29,5.1,1,"foam"),
      ...Array.from({length: 12}, (_, i) =>
        hexagon(x,1,30+i,5.65*(1-i/12)**1.34+.38,.58,i===0?"deep":"slate")).flat(),
      rod([x,1,40],[x,1,41.95],.61,"deep"),
    ];
  }
  function arcadeOpening(x, width, spring, crown, main = false) {
    const arch = Array.from({length: 9}, (_, i) => {
      const a = i * Math.PI / 8;
      return [x+Math.cos(a)*(width+.52),13.35,spring+Math.sin(a)*(crown+.48)];
    });
    return [
      b(x,9.4,spring/2,width,6.6,spring/2+.2,"void",0),
      e(x,9.4,spring,width,7.5,crown,"void"),
      ...arch.slice(1).map((p,i) => rod(arch[i],p,main ? .77 : .56,main ? "foam" : "iv")),
      ...sides.map(s => b(x+s*(width+.52),13.17,spring/2,.57,.48,spring/2,main?"iv":"clay")),
    ];
  }
  const fort = [
    b(0,-3,8.6,34.4,16.2,8.6,"clay"),
    b(0,3,6.6,34,2.6,6.4,"ink"),
    b(0,7.4,7.2,34.4,5.8,7.2,"clay"),
    ...sides.map(s => b(s*19.9,-4,.35,14.6,16.5,.62,"ash")),
    ...[-31,-24,-17,-10,10,17,24,31].flatMap(x => arcadeOpening(x,2.55,5.55,2.27)),
    ...arcadeOpening(0,5.74,6.9,3.46,true),
    b(-.48,4.85,5.45,5.94,1,5.75,"ink"),
    b(0,13.52,0,5.75,1.42,.33,"ash",0),
    b(0,-2,12.5,34.9,16,1.1,"iv"),
    b(0,-2,14.2,34.7,15.8,.85,"deep"),
    b(0,-1.4,16.2,34.3,14.45,1.3,"iv"),
    ...Array.from({length: 10}, (_, i) => b((i-4.5)*6.55,13.0,16.2,2.38,.85,1.17,"deep")),
    ...Array.from({length: 9}, (_, i) => b(0,-1.75,18.1+i,34.9,14.8-i*1.63,.68,"slate")),
    rod([-34,-1.75,26.65],[34,-1.75,26.65],.69,"deep"),
    ...sides.flatMap(s => {
      const x = s*23.4;
      return [
        ...Array.from({length: 7}, (_, i) => b(x,6.2,18+i,9.7-i*1.38,8.4,.64,"iv")),
        rod([x-10,14.6,18],[x,14.6,24.4],.61,"foam"),
        rod([x,14.6,24.4],[x+10,14.6,18],.61,"foam"),
        ...[-6.7,-3.35,0,3.35,6.7].flatMap(dx => [
          b(x+dx,14.65,16,1.22,.55,1.52,"deep"),
          e(x+dx,14.62,17.3,1.28,.57,1.3,"deep"),
        ]),
        ...spire(x),
      ];
    }),
    ...[-14,-7,0,7].flatMap(y => [
      b(-34.6,y,14.9,.66,1.8,1.55,"deep"), b(-34.52,y,6.8,.65,1.53,2.08,"deep"),
      b(-34.81,y,4.52,.72,1.96,.57,"iv"),
    ]),
  ];
  const standPalette = {
    ash: ["#716761","#a69f94","#c4baaa"], iv: ["#8c948a","#ced6c8","#eaf0df"],
    foam: ["#abb6a7","#e4e9dc","#f8f7e9"], clay: ["#643c32","#a36550","#c78c6d"],
    steel: ["#586460","#87958f","#acb8ae"], slate: ["#2e3b47","#4a5964","#647682"],
    deep: ["#293836","#445351","#62716a"], ink: ["#1c2224","#272d2c","#373d36"],
  };

  const paddockU = 419, paddockV = -334;
  const paddock = (ru, rv, ...angles) => arc(paddockU,paddockV,ru,rv,...angles);
  const raceOval = (width, turn) => [
    ...arc(-187,-27,width,turn,0,Math.PI,27),
    ...arc(-187,-476,width,turn,Math.PI,Math.PI*2,27),
  ];
  const galleryWalk = [[30,-101],[30,-169],[32,-208],[48,-232],[98,-252],[155,-268],[206,-296]];
  const rail = (span, upper=8.3) => [
    b(0,0,upper,span/2,.73,.76,"foam"),
    b(0,0,upper*.58,span/2,.59,.62,"iv"),
    b(0,0,upper*.49,.94,1,upper*.55,"foam"),
    b(0,0,upper+1,.98,1.02,.64,"iv"),
  ];
  const terrace = [
    b(0,-5,2.8,17,12.1,2.8,"ash"),
    b(0,-3.4,5.9,17.3,12.8,.65,"iv"),
    b(0,-7.8,8.2,17.1,6.5,2.1,"deep"),
    b(0,-9.2,11.1,17.25,7.8,.68,"foam"),
    b(0,-8,15.4,17.3,8.9,.77,"sea"),
    b(0,-10.5,16.1,17.1,5.8,.51,"moss"),
    ...[-13,-5,4,13].flatMap(x => [
      b(x,-2.16,13,.73,.83,2.7,"foam"),
      b(x,7.3,7.12,.67,.66,1.73,"iv"),
    ]),
    b(0,7.3,8.61,17.1,.51,.58,"foam"),
    b(0,-3.2,11.8,17.1,1.1,.67,"moss"),
    ...[-13,-8,-2,5,11].map(x => e(x,-2.5,12.6,2,1.15,1.1,"berry")),
  ];
  const windows = [-10,0,10];
  const clubhouse = [
    b(0,0,8.5,17.4,11,8.5,"iv"), b(0,0,17,17.4,11.3,1.2,"ash"),
    b(0,9,10.6,18.2,5.5,.59,"foam"), b(0,10.3,15.5,18.7,6.7,.77,"sea"),
    b(0,0,19.4,18.1,11.8,.94,"foam"), b(0,0,20.5,18.1,11.7,.45,"moss"),
    ...windows.flatMap(x => [
      b(x,11,5.9,2.6,.61,3.75,"deep"),
      b(x,11,12.5,3.8,.7,1.6,"steel"),
      b(x-3.8,14.3,12.5,.7,.71,2.8,"iv"),
      b(x,13.3,11.15,4.2,1,.62,"ash"),
    ]),
    ...[-7,0,6].map(y => b(-17.3,y,12,.65,1.75,2,"steel")),
  ];
  const canopy = [
    ...[-13,13].flatMap(x => [-5,5].map(y => b(x,y,5.25,.9,.9,5.25,"iv"))),
    b(0,0,10.5,17.1,7.2,.7,"foam"), b(0,-.9,11.45,16.35,6.4,.58,"sea"),
  ];
  const gallery = [
    b(0,-5.8,5,17.25,2.1,5,"deep"), b(0,0,11.3,17.35,8.75,.74,"foam"),
    b(0,-.35,12.5,17.35,8.38,.61,"sea"),b(0,-2.5,13.4,17.3,5.6,.47,"moss"),
    ...[-12,-4,4,12].flatMap(x => [
      b(x,6.65,4.14,.92,.96,4.14,"clay"),
      e(x,6.62,8.7,2.12,.99,2.12,"iv"),
      b(x,6.69,.4,1.25,1.34,.4,"ash"),
    ]),
    b(0,6.15,10.1,17.25,1.2,1.2,"iv"),
  ];
  const vendor = [
    b(0,-2,3.9,12.2,6.5,3.9,"iv"), b(0,-2,9.5,12.6,6.9,1.38,"ash"),
    b(0,4.46,5.84,9.2,1,2.13,"deep"), b(0,4.99,3.37,9.5,1.44,.65,"tea"),
    ...[-8.6,-3,3,8.6].map(x => b(x,5.05,6.25,.58,.69,2.53,"iv")),
    b(0,6,8.2,12.55,4.1,.69,"sea"), b(0,9.05,7.83,12.6,.74,.54,"foam"),
    ...[-6,0,6].map(x => b(x,4.38,10.29,2.4,.53,.58,"gold")),
  ];
  function stable(length) {
    return [
      b(0,0,4.5,length,8.8,4.5,"iv"),
      ...Array.from({length: 5}, (_, i) => b(0,0,9+i,length+.5,9.8-i*1.9,.63,"moss")),
      ...[-14,-6,2,10,18].filter(x => Math.abs(x)<length-1).map(x => b(x,8.8,3.45,2.45,.69,3.5,"deep")),
    ];
  }
  const museum = [
    b(0,-.7,9.7,22,11.9,9.7,"iv"),
    b(0,-.3,20,23.1,12.4,1.7,"ash"),
    b(-6.7,4,22.8,10.7,7.2,1.95,"iv"), b(-6.7,8.6,24.5,8.7,2.3,.7,"iv"),
    b(0,11.5,2.1,22.3,1.32,1.6,"ash"),
    b(-6.7,11.7,7,7.1,1.03,7.1,"sea"),
    ...[-10.9,-6.7,-2.32].map(x => b(x,12.56,6.86,.61,.52,6.86,"foam")),
    b(-6.7,12.9,16.2,9.5,.65,1.35,"foam"),
    b(-6.7,12.4,19.5,6.7,.85,.59,"gold"),
    ...[5.5,13.2,19.4].flatMap(x => [
      b(x,11.3,8.15,2.1,1,2.8,"sea"),e(x,11.3,10.44,2.1,.85,2.7,"sea"),
    ]),
    ...[-15.4,2.1].map(x => b(x,13.15,8.12,1.18,1.7,8.12,"foam")),
    ...[-6,1,7].flatMap(y => [
      b(-22.05,y,6,.62,1.35,2.61,"steel"), e(-22.11,y,8.81,.65,1.3,1.22,"steel"),
      b(-22.2,y,3.14,.57,1.5,.56,"ash"),
    ]),
  ];
  const gate = [
    ...[-15,-7,7,15].flatMap(x => [b(x,0,5,1.54,2.08,5,"iv"),b(x,0,10.3,2.05,2.15,.65,"foam")]),
    b(0,0,11,18.2,2.5,.73,"sea"), b(0,.15,12.2,7.7,1.8,.97,"deep"),
    b(0,1.9,12.4,4.7,.65,.5,"gold"),
  ];
  const table = [
    b(0,0,2,.69,.67,2,"deep"),e(0,0,4.1,3.7,3.55,.48,"tea"),
    rod([0,0,4],[0,0,10.2],.59,"ash"),
    e(0,0,10.12,5.5,5.3,1.6,"sea"),
    ...[-3.8,3.8].map(x => b(x,0,2,1.85,2.32,.54,"wood")),
  ];

  const monument = [
    b(0,0,.63,18.5,7.5,.63,"iv"), b(0,0,1.72,17.6,6.88,.64,"ash"),
    b(0,0,3.2,16.3,5.7,1.41,"slate"), b(1.4,5.69,3.27,4.7,.43,.68,"gold"),
    // 地上から離れた馬体を横桁と後ろの支柱で受ける。
    b(-15.25,-4.05,8.74,1.38,1.15,4.62,"ink"),
    rod([-17.5,-4.05,13.05],[16.1,-4.05,13.05],.94,"deep"),
    rod([-3.9,-4.05,13.05],[-3.9,-1.01,16.6],1.19,"ink"),
    e(-1.6,0,17.25,8.23,2.45,2.32,"wood"),
    e(-7.18,0,17.33,3.88,2.48,2.95,"wood"),e(5,0,17.85,3.05,2.48,2.72,"wood"),
    rod([5.3,0,18.33],[9.6,0,21.93],1.89,"wood"),
    e(10.5,0,21.52,3.12,1.47,1.37,"wood"),e(13.78,0,20.37,1.67,1.28,1.02,"deep"),
    ...sides.map(s => rod([9.5,s*.74,22.07],[9.32,s*.89,24.11],.64,"wood")),
    rod([13.28,-.78,20.95],[5.74,1.26,21.2],.54,"ink"),
    rod([-9.17,.2,17.88],[-14.55,-.12,17.9],1.13,"wood"),
    rod([-14.29,-.12,17.9],[-20.7,.1,16.15],.78,"wood"),
    ...[
      [[4.5,-1.55,17.12],[9.82,-2.07,14.9],[14.85,-2.41,14.88]],
      [[5.2,1.8,17.1],[8.35,2.84,12.12],[11.74,3.14,10.05]],
      [[-7.4,-1.65,17.1],[-9.55,-2.86,12.45],[-12.8,-2.91,10.86]],
      [[-7.55,1.89,17.04],[-4.75,3.1,12.25],[-6.6,3.44,8.68]],
    ].flatMap(([thigh,knee,hoof],i) => [
      rod(thigh,knee,1.12,i%2?"wood":"tea"),rod(knee,hoof,.69,i%2?"tea":"wood"),e(...hoof,.98,.7,.68,"deep"),
    ]),
    e(-2.36,0,19.15,2.89,2.27,.81,"deep"),
    rod([-2.04,0,20.04],[3.42,0,24.13],1.56,"wood"),
    e(4.55,.04,25.06,1.24,1.07,1.29,"tea"),
    e(5.07,.02,26.03,1.52,1.29,.64,"deep"),
    ...sides.flatMap(s => [
      rod([-2.2,s*.87,20.21],[.65,s*2.63,18.45],1.03,"tea"),
      rod([.65,s*2.63,18.45],[-2.23,s*2.71,17.2],.7,"wood"),
      rod([3.03,s*.76,23.88],[4.45,s*1.55,22.34],.81,"wood"),
      rod([4.45,s*1.55,22.34],[6.25,s*1.26,21.2],.63,"tea"),
    ]),
  ];
  const planter = [
    b(0,0,.95,8,3.25,.92,"ash"),e(0,0,2.73,7.47,2.81,2.04,"moss"),
    ...[-5,-2,1,4,6].map((x,i) => e(x,(i%3-1)*1.4,4.15+i%2*.6,1.49,1.24,1.08,i%2?"red":"berry")),
  ];
  const tree = [
    rod([0,0,0],[.5,0,11],1.16,"wood"),
    e(-.1,0,13.7,6.8,7.2,7.3,"moss"),e(3.1,1.9,16.2,4.95,4.72,5.1,"moss"),
    e(-3.5,-1.9,16.1,4.3,4.22,4.44,"moss"),
  ];

  registerRegionalField({
    country: "usa", id: 21, key: "kentucky", place: "ケンタッキー州", name: "チャーチルダウンズの双塔とパドック",
    site: "ケンタッキー州ルイビル、チャーチルダウンズ競馬場のパドックと博物館前",
    landmark: "双塔を持つ歴史スタンドのパドック側回廊口",
    description: "1895年の歴史スタンドには、白い破風を持つ双塔と煉瓦のアーチが並ぶ。手前には緑の芝と赤茶の歩様路を囲む馬蹄形の観覧テラスがあり、双塔の向こうでは芝のコースをダートのコースが囲む。ダービー博物館前では、脚を浮かせて駆けるバーバロと前傾した騎手の青銅像を見られる。パドックと見学通路の幅、施設間の距離を一画面に合わせた。",
    sources: [
      ["ケンタッキー・ダービー・2026年会場案内図", "https://www.kentuckyderby.com/wp-content/uploads/sites/2/2026/04/2026-Facility-Map-Derby-Week.pdf"],
      ["チャーチルダウンズ・競馬場全体図", "https://www.kentuckyderby.com/wp-content/uploads/sites/3/2024/07/Churchill-Downs-Facility-Map-Non-Derby-V3-Vertical.pdf"],
      ["設計者ポピュラス・歴史スタンドの竣工写真", "https://populous.com/uploads/2023/05/21_5383_N33_cropped_1440x1080-1200x900-c-center.jpg"],
      ["設計者ポピュラス・パドックの改修と現地写真", "https://populous.com/article/populous-churchill-downs-unveil-all-new-paddock-experience-for-150th-running-of-the-kentucky-derby"],
      ["チャーチルダウンズ・双塔と回廊の復元", "https://www.churchilldownsincorporated.com/from-legendary-to-extraordinary/"],
      ["ケンタッキー・ダービー博物館・バーバロ記念像", "https://www.derbymuseum.org/hoofnotes/the-barbaro-memorial-statue"],
    ],
    fort, fortScale,
    build(art, kit) {
      const field = buildJapanField(art, kit, this);
      const volume = kit.renderer.sculpt(fort.join(";"),1,1.39,{radius:53,height:64});
      const canvas = document.createElement("canvas");
      const pixelColors = [0];
      for (const [material, tones] of Object.entries(standPalette)) {
        const color = Math.max(...kit.renderer.sculpt(b(0,0,1,2,2,1,material)).data);
        tones.forEach((hex,i) => {
          const rgb = Number.parseInt(hex.slice(1),16);
          pixelColors[color-2+i] = (0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>>16)>>>0;
        });
      }
      kit.renderer.drawStack(canvas,{...volume,pixelColors},heading);
      field.drawEnemyFort = (ctx,x,y,scale) => {
        const size = scale * fortScale;
        ctx.drawImage(canvas,Math.round(x+setback*sin*scale-volume.frameHalf*size),
          Math.round(y-setback*cos*pitch*scale-volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return field;
    },
    terrain: {
      type: "town", base: "land", path: "stone",
      walkableMaterials: ["ground","walkPaving","plazaPaving","palePaving","entryPaving","walkBrick","terracePaving"],
      colors: {
        sky:"#869993",haze:"#91a49a",rock:"#90877b",ground:"#859663",groveGrass:"#75934d",lawn:"#8ea655",
        raceDirt:"#b4834e",raceGroomed:"#b99260",turfGrass:"#497d3b",turfEdge:"#669742",trackVerge:"#b3a57a",
        infieldGrass:"#799249",infieldWalk:"#b1ae8c",servicePaving:"#999b91",
        plazaPaving:"#a29f91",walkPaving:"#b0afb0",palePaving:"#cdcabd",entryPaving:"#c7b89c",walkBrick:"#ad856f",
        arenaStone:"#c1b5a2",terracePaving:"#d2ccb9",ringClay:"#a5644c",ringGrass:"#8cb548",ringLawn:"#77a13d",
        darkPlanting:"#586b3e",road:"#797f79",marking:"#bfc4b2",roseBrick:"#aa7865",entryGrass:"#a3ae6a",
      },
      features: [
        line("servicePaving",[[-442,-892],[-430,-513],[-429,-139],[-435,67],[-412,222]],31),
        area("trackVerge",raceOval(211,184)),
        area("raceDirt",raceOval(204,177)),
        line("raceGroomed",[...raceOval(185,161),raceOval(185,161)[0]],5),
        area("trackVerge",raceOval(166,144)),
        area("turfEdge",raceOval(156,135)),
        area("turfGrass",raceOval(150,128)),
        area("turfEdge",raceOval(113,94)),
        area("infieldGrass",raceOval(105,88)),
        line("infieldWalk",[[-184,47],[-169,-13],[-208,-88],[-204,-205],[-210,-315],[-220,-500]],11),
        line("infieldWalk",[[-270,-123],[-199,-99],[-126,-101]],9),
        area("plazaPaving",[[31,376],[39,-451],[79,-596],[368,-651],[681,-688],[946,-580],
          [1083,-433],[1212,-294],[1272,148],[1132,419],[830,499],[650,401],[515,456],[169,531],[59,449]]),
        area("groveGrass",[[765,-604],[1077,-576],[1181,-513],[1226,-347],[1142,-294],
          [1001,-299],[923,-357],[809,-369],[743,-472]],grade,13),
        line("palePaving",[[713,-476],[811,-481],[903,-436],[971,-386],[1075,-377],[1208,-423]],25),
        line("plazaPaving",[[817,-582],[818,-484],[879,-424],[912,-320],[972,-289],[1044,-251]],11),
        area("entryGrass",[[147,484],[301,476],[535,422],[662,454],[772,557],[1006,472],
          [1161,493],[1310,625],[1325,955],[193,921],[55,704]],grade,20),
        line("road",[[15,630],[193,606],[400,577],[579,551],[730,573],[945,532],[1128,552],[1322,591]],36),
        line("marking",[[77,626],[284,594],[474,568],[626,560],[729,573],[944,532],[1124,552]],3.8),
        line("palePaving",[[15,590],[190,566],[396,536],[590,510],[731,539],[946,490],[1128,511],[1284,543]],10),
        ...[.15,.36,.57,.78].map(t => line("palePaving",[[193+t*33,570],[207+t*33,631]],3)),
        area("entryPaving",oval(345,388,151,127)),
        area("roseBrick",oval(351,392,97,77)),
        area("palePaving",oval(351,392,68,50)),
        area("darkPlanting",oval(351,394,31,24)),
        area("entryPaving",oval(351,395,23,15)),
        line("palePaving",[[286,485],[337,414],[409,339],[509,289],[604,233]],29),
        line("walkBrick",[[372,424],[431,399],[462,334],[540,296],[634,290],[760,367],[908,388],[1009,363]],8),
        area("entryPaving",oval(1043,166,171,198)),
        area("roseBrick",oval(1079,184,121,145)),
        area("palePaving",oval(1086,182,95,114)),
        line("walkBrick",arc(1086,182,65,84,-1.14,1.45,17),7),
        line("palePaving",[[122,234],[242,212],[398,219],[540,227],[687,226],[799,239],
          [875,214],[963,194],[1080,194],[1170,157]],15),
        area("walkPaving",[[39,211],[223,207],[392,195],[539,203],[671,202],[744,193],
          [921,202],[995,180],[1065,137],[1082,-136],[969,-202],[832,-208],[714,-200],
          [624,-198],[474,-200],[293,-198],[117,-204],[39,-205]]),
        line("plazaPaving",[[39,105],[235,81],[408,77],[552,83],[704,79],[850,78],[1068,68]],39),
        line("palePaving",[[45,-124],[190,-115],[340,-122],[460,-122],[596,-119],[748,-135],[861,-125],[975,-100]],6.4),
        line("entryPaving",[[46,3],[165,2],[294,12],[442,20],[576,14],[687,18],[832,16],[998,0]],10,grade,3.5),
        ...[238,432,629,808].map(u => line("walkBrick",[[u,140],[u+4,179],[u+5,204]],2.4)),
        area("palePaving",[[55,-21],[92,-21],[123,-31],[150,-46],[169,-32],[166,32],
          [147,44],[119,31],[91,22],[55,22]]),
        line("walkBrick",[[89,-22],[121,-31],[149,-45]],4),
        line("walkBrick",[[89,22],[119,31],[147,44]],4),
        line("palePaving",[[147,-17],[201,-36],[256,-66],[309,-96],[355,-122],[390,-158],[403,-203]],10),
        line("entryPaving",[[142,48],[194,79],[257,105],[318,123],[402,138],[481,161],[539,176],[598,199],[680,233]],12),
        line("terracePaving",galleryWalk,23),
        line("palePaving",[[100,-211],[164,-234],[234,-238],[315,-230],[396,-204],
          [538,-199],[651,-208],[755,-248],[838,-247],[930,-260],[1036,-210]],11),
        line("palePaving",[[361,287],[445,258],[545,255],[634,276],[715,281],[794,305],
          [903,305],[1017,257],[1098,221]],16),
        line("plazaPaving",[[528,268],[589,266],[658,286],[733,300],[822,329],[906,328],[979,294]],24),
        line("walkBrick",[[427,283],[470,274],[526,275],[578,279],[634,298],[715,307],
          [793,345],[897,339],[1024,274]],6),
        line("darkPlanting",[[446,349],[506,331],[566,329],[620,345],[693,367]],11),
        line("darkPlanting",[[816,393],[897,388],[954,371],[1032,351]],11),
        area("terracePaving",paddock(220,136).slice(0,-1)),
        area("arenaStone",paddock(210,126).slice(0,-1),31.5),
        area("ringClay",paddock(197,113).slice(0,-1),ringFloor,4),
        area("arenaStone",paddock(169,88).slice(0,-1),ringFloor,3),
        area("ringGrass",paddock(162,82).slice(0,-1),ringFloor,3),
        ...[-.73,-.39,-.05,.29,.63].map(n => {
          const span = at => 161*Math.sqrt(1-at*at);
          return area("ringLawn",[[paddockU-span(n),paddockV+n*80],[paddockU+span(n),paddockV+n*80],
            [paddockU+span(n+.13),paddockV+(n+.13)*80],[paddockU-span(n+.13),paddockV+(n+.13)*80]],ringFloor,2);
        }),
        line("arenaStone",paddock(185,100,-.04,1.96,14),4,ringFloor),
        line("ringClay",[[50,-315],[109,-312],[153,-315],[201,-324],[241,-332]],11,ringFloor,5),
        line("entryPaving",[[66,-188],[107,-207],[154,-215],[197,-222],[242,-232],[289,-239]],15),
      ],
    },
    props: [
      run("競走路の外柵",rail(23,6.2),23,raceOval(208,181).slice(0,28),[[21,-476],[21,-27]]),
      run("芝コースの内ラチ",rail(25,5.1),25,raceOval(115,96).slice(0,28),[[-72,-475],[-72,-27]]),
      prop("裏手の緑屋根の厩舎",stable(23),[
        [-422,-389,2.08,heading],[-432,-260,2.04,heading],[-423,-143,1.83,heading],
        [-440,26,1.78,heading],[-427,97,1.91,heading],[-401,154,1.63,heading],
      ]),
      prop("内馬場の上屋",stable(14),[[-230,-11,1.35,heading+90],[-182,-151,1.27,heading+90]]),
      run("双塔とパドックをつなぐアーチ廊",gallery,34,galleryWalk),
      run("馬蹄形の観覧テラスと花の手すり",terrace,34,paddock(211,129,2.91,7.23,29)),
      run("歩様路の白柵",rail(18),18,paddock(192,108,.11,2.91,19),paddock(192,108,3.23,6.03,19)),
      run("芝の周りの白柵",rail(20,6.3),20,paddock(169,88,.16,6.15,29)),
      prop("パドックの奥のクラブハウス",clubhouse,[
        [657,-474,1.73,heading+74],[722,-476,1.85,heading+80],[793,-483,1.97,heading+85],
        [862,-497,1.75,heading+89],
      ]),
      prop("正門側の売店と飲食カウンター",vendor,[
        [668,-255,1.83,heading+89],[710,-261,1.77,heading+90],[752,-270,1.83,heading+89],
        [835,351,1.68,heading-5],[886,348,1.62,heading+6],
      ]),
      prop("売店広場の緑のひさし",canopy,[[802,-279,1.57,heading+89],[890,-313,1.52,heading+90],[929,-319,1.47,heading+95]]),
      prop("売店広場の休憩席",table,[[771,322,1.16,heading],[802,310,1.31,heading+9],[936,301,1.22,heading+2],
        [857,-264,1.23,heading+89],[883,-274,1.34,heading+89],[934,-273,1.32,heading+89]]),
      prop("ダービー博物館",museum,[[237,511,2.43,heading+24]]),
      run("博物館の入口脇の回廊",gallery,34,[[246,562],[293,525],[320,510],[361,498]]),
      prop("バーバロの青銅騎乗像",monument,[[356,399,2.63,10]]),
      prop("パドック・ゲート",gate,[[1112,120,1.69,heading-11],[1117,183,1.84,heading],[1112,247,1.69,heading+11]]),
      prop("園路と広場のバラ花壇",planter,[
        [275,353,1.57,heading-22],[306,425,1.64,heading+44],[388,405,1.68,heading+51],
        [458,342,1.6,heading+78],[488,337,1.7,heading+78],[523,330,1.61,heading+78],
        [557,328,1.65,heading+79],[590,334,1.64,heading+82],[626,346,1.58,heading+84],
        [660,356,1.61,heading+84],[693,367,1.55,heading+81],
        [972,408,1.75,heading+84],[1039,340,1.47,heading+15],
        [958,-283,1.33,heading+94],[900,-306,1.47,heading+86],[841,-342,1.46,heading+12],
      ]),
      prop("クラブ側と前庭の木立",tree,[
        [807,-566,1.23,heading],[864,-497,1.3,heading],[956,-396,1.61,heading],
        [1039,-354,1.4,heading],[1111,-449,1.7,heading],[957,-509,1.27,heading],
        [466,525,1.72,heading],[527,486,1.86,heading],[563,500,1.37,heading],
        [687,470,1.52,heading],[723,493,1.87,heading],[888,499,1.97,heading],
        [922,478,1.36,heading],[983,504,1.63,heading],
      ]),
    ],
  });
})();
