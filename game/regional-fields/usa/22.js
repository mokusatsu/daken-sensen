"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const grade = 35, riverLevel = 17.5, statueU = 1085;
  const riverTone = "#8d8267";
  const sides = [-1, 1];
  const gateHeading = heading + 90;
  // u は大聖堂から川へ、v の正側はセント・ピーター通りと上流。
  const site = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material, points, level = grade, edge = 4) =>
    ({shape: "area", material, points: points.map(site), level, edge});
  const line = (material, points, width, level = grade, edge = 3) =>
    ({shape: "line", material, points: points.map(site), width, level, edge});
  const prop = (label, parts, at, surface = false) => ({label, parts, surface, at: at.map(site)});
  const run = (label, parts, span, paths, surface = false) =>
    ({label, parts, span, surface, runs: paths.map(path => path.map(site))});
  const rect = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const box = (x,y,z,w,d,h,color) => `b ${x} ${y} ${z} ${w} ${d} ${h} .08 ${color}`;
  const oval = (x,y,z,w,d,h,color) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${color}`;
  const cone = (x,y,z,h,bottom,top,color) => `t ${x} ${y} ${z} ${h} ${bottom} ${top} 1 ${color}`;
  const rod = (start,end,r,color) => `l ${start.join(" ")} ${end.join(" ")} ${r} ${color}`;

  function arch(x,y,z,w,h,trim,inner,depth = .72) {
    const crown = h*.50;
    return [box(x,y,z,w+.7,depth,h/2,trim),oval(x,y,z+h/2,w+.7,depth+.19,crown+.65,trim),
      box(x,y+1,z+.05,w,depth+.12,h/2,inner),oval(x,y+1,z+h/2,w,depth+.18,crown,inner)];
  }

  function frame(x,y,z,w,h,depth = 1, trim = "iv") {
    return [box(x,y,z,w+.55,.58,h+.55,trim),box(x,y+depth,z,w,.67,h,"deep"),
      box(x,y+depth,z-h-.45,w+.72,.83,.48,"ash"),box(x,y+depth+.55,z,.37,.49,h,"ash")];
  }

  function roof(y, z, w, d, rise, color, hip = 0) {
    return [box(0,y,z-.48,w+.55,d+.56,.58,"deep"),
      ...Array.from({length: rise}, (_, i) =>
        box(0,y,z+i,w-i*hip,d-i*(d-1.15)/rise,.55,color))];
  }

  function spire(x,y,base,w,rise) {
    const top = base + rise;
    return [box(x,y,base-.58,w+.58,w+.58,.72,"ash"),
      cone(x,y,base,rise,w,.52,"slate"),
      rod([x,y,top-1],[x,y,top+3.4],.57,"gold"),
      rod([x-1.7,y,top+2],[x+1.7,y,top+2],.57,"gold")];
  }

  function clockFace(y,z,radius,material) {
    return Array.from({length:2*radius-1},(_,i) => {
      const dz = i-radius+1;
      return box(0,y,z+dz,Math.sqrt(radius**2-dz**2),1.26,.53,material);
    });
  }

  const cathedral = [
    box(0,-39,1.4,24.6,32.2,1.51,"ash"),box(0,-40,13.5,18.8,31,13.55,"iv"),
    ...roof(-41,27,19.2,29.5,9,"slate",1.63),
    box(0,-15,14,17.6,8,14.05,"iv"),box(0,-14,27.2,17.95,8.7,1.02,"ash"),
    box(0,-15.3,35.7,8.0,6.68,10.5,"iv"),box(0,-14.9,43.55,8.35,7.14,.8,"ash"),
    ...spire(0,-14,44.5,5.32,24),
    ...sides.flatMap(s => [
      box(s*22,-39,8.7,4.7,30.9,8.84,"iv"),box(s*22,-39,17.2,5.1,31.1,.72,"ash"),
      box(s*22,-14.3,15.5,6.34,10.05,15.56,"iv"),box(s*22,-14.3,7.95,6.65,10.23,.52,"ash"),
      box(s*22,-14.3,20.45,6.53,10.35,.58,"ash"),box(s*22,-14.3,30.0,6.71,10.45,.75,"ash"),
      box(s*22,-13.2,32.1,6.22,6.62,2.04,"iv"),box(s*22,-13.1,34.2,5.41,5.29,.49,"ash"),
      ...spire(s*22,-13,34.7,4.12,17),
      ...arch(s*22,-4.3,5.73,3.21,7.9,"ash","ink",1.73),
      ...arch(s*22,-4,24,1.69,5.1,"ash","deep",1.44),
      ...arch(s*11.85,-6,18.1,2.61,6.1,"ash","deep"),
      ...arch(s*4.55,-6,18.2,1.73,5.8,"ash","deep"),
      ...arch(s*3.35,-7.8,39.25,1.72,5.3,"ash","deep"),
      rod([s*14.47,-5.0,7.7],[s*14.47,-5.0,24.12],1.03,"ash"),
      box(s*14.47,-4.9,24.61,1.57,1.08,.72,"iv"),
      rod([s*14.9,-4.6,26.08],[0,-4.6,36.73],.96,"ash"),
      rod([s*14.9,-4.6,27.39],[0,-4.6,38.04],.65,"iv"),
      box(s*6.85,-4.82,23.76,1.08,.94,1.84,"ash"),
      ...[-28,-40,-52,-62].flatMap(y => [
        box(s*26.84,y,9.1,.65,2.38,3.89,"ash"),box(s*27.48,y,8.4,.74,1.51,2.45,"deep"),
        oval(s*27.49,y,11.0,.75,1.52,1.9,"deep"),box(s*27.42,y,5.78,.75,2.56,.55,"iv"),
        box(s*26.88,y-5.1,9.57,.55,.92,7.16,"iv"),
      ]),
      box(s*28.32,-14.28,15.2,.61,3.87,5.24,"ash"),
      oval(s*29.07,-14.28,16,.58,2.45,3.81,"deep"),
      box(s*28.98,-14.28,12.07,.59,2.8,.58,"iv"),
    ]),
    ...arch(0,-5.4,7.00,5.22,9.4,"ash","ink",1.48),
    box(0,-3,4.2,3.48,.91,3.41,"wood"),box(0,-2.22,4,.47,.65,3.23,"ink"),
    ...[-1.88,1.88].map(x => box(x,-2.08,4.62,.47,.53,1.74,"tan")),
    box(0,-2.42,8.13,4.03,.64,.55,"ash"),
    box(0,-2.62,.37,7.75,.71,.46,"ash"),box(0,-3.72,.91,7.66,.57,.57,"iv"),
    box(0,-4.78,1.49,7.56,.61,.62,"ash"),
    box(0,-6.05,24.81,16.98,1.37,.68,"iv"),box(0,-7.03,26.01,15.24,1.37,.54,"ash"),
    box(0,-4.4,32.8,5.32,3.49,5.40,"ash"),
    ...clockFace(-.5,33,6,"deep"),...clockFace(1,33,5,"iv"),
    rod([0,2.6,33],[0,2.6,35.85],1.0,"ink"),rod([0,2.6,33],[2.91,2.6,31.96],.98,"ink"),
    oval(0,-8,36.9,2.0,.62,1.8,"ash"),
  ];
  const fortColors = {
    iv: ["#a7aba7","#e7e6d6","#fffae9"], ash: ["#818b88","#bbc3bc","#e4e6d6"],
    slate: ["#44414c","#56515e","#7e7782"], deep: ["#283036","#3b4448","#60665e"],
    ink: ["#252929","#41423d","#605b52"], gold: ["#a68a58","#c9ae7b","#f0dcab"],
    wood: ["#533d32","#735543","#a18066"], tan: ["#866953","#a99170","#d7bd96"],
  };

  function museum(cabildo) {
    const w = 25.0, front = 23.5;
    return [box(0,0,.56,w,front+.2,.64,"ash"),box(0,0,9.5,w,front,9.47,"iv"),
      box(0,front,10.05,w+.63,1.06,.61,"tan"),box(0,front,11.04,w+.31,1.04,.55,"ash"),
      box(0,0,19.7,w+.57,front+.53,.66,"ash"), ...roof(0,20.5,w+.58,front+.6,9,"slate",.74),
      ...[-21,-14,-7,0,7,14,21].flatMap(x => [
        ...arch(x,front,3.48,2.77,5.9,"ash","ink"),
        ...arch(x,front,13.69,2.58,4.1,"iv","deep"),
        ...((x !== 0 || !cabildo) ? [box(x,front+1.6,11.79,2.8,.47,.29,"tan")] : []),
      ]),
      ...[-19,-10,-3,5,14,21].flatMap(x => [
        box(x,18.6,22.9,1.76,1.53,2.35,"iv"),box(x,20,23.19,.87,.57,1.33,"deep"),
        oval(x,19.2,25.1,1.86,1.52,.68,"ash"),
      ]),
      ...sides.flatMap(s => [
        rod([s*8.2,front+1.0,18.03],[0,front+1.0,21.67],.79,"iv"),
        ...[-13,0,13].flatMap(y => [box(s*25.0,y,6.04,.62,2.24,2.8,"ash"),
          box(s*25.6,y,6.16,.58,1.38,2.31,"deep"),box(s*25.5,y,13.89,.58,1.57,2.07,"deep")]),
      ]),
      box(0,cabildo?-.43:1.6,30.41,4.47,4.18,.92,"ash"),
      box(0,cabildo?-.43:1.6,32.44,2.94,3.11,1.76,"iv"),
      oval(0,cabildo?-.43:1.6,cabildo?34.42:33.61,3.35,3.48,cabildo?2.42:1.76,"slate"),
      rod([0,0,34.52],[0,0,cabildo?38.26:36.67],.58,"deep"),
    ];
  }

  function pontalba(section) {
    const w = 29.5, front = 14, railY = 20;
    const bays = section === "court" ? [-23.2,-15.7,-7.3,4.5,14.2,24.2] : [-24.7,-14.85,-5.45,5.3,15.9,24.85];
    const chimneys = section === "court" ? [-15.8,18.4] : [-23.4,8.6];
    const dormers = section === "court" ? [-19.17,-1.6,17.8] : [-19.17,-7.85,10.55,22.26];
    return [box(0,0,.43,w+.23,14.04,.57,"tea"),box(0,0,12.3,w,14.1,12.36,"red"),
      ...roof(0,24.75,w+.22,14.92,7,"slate"),
      ...chimneys.flatMap(x => [box(x,-5.0,29.2,1.29,1.9,2.46,"red"),box(x,-5.0,31.81,1.61,2.11,.54,"tea")]),
      ...dormers.flatMap(x => [box(x,8.9,27.21,1.72,1.78,2.0,"ash"),
        box(x,10.2,27.32,1.0,.58,1.28,"deep"),box(x,8.7,29.12,1.88,1.95,.59,"slate")]),
      ...bays.flatMap(x => [ ...arch(x,front,3.7,2.95,5.6,"tea","deep"),
        box(x,front+1.4,1.58,2.59,.52,.58,"tan"),
        ...[12.42,19.53].flatMap(z => frame(x,front,z,1.94,2.52,1,"ash")),
        ...[7,14.6,20.8].flatMap(z => [box(x,-14.21,z,2.31,.8,2.25,"tea"),
          box(x,-14.91,z,1.67,.58,1.63,"deep"),box(x-2.26,-14.97,z,.62,.59,1.55,"slate")]),
      ]),
      ...[8,16.15].flatMap(z => [
        box(0,17.0,z,w+.22,3.7,.43,"ash"),
        box(0,railY,z+1.92,w+.24,.60,.45,"deep"),box(0,railY,z+.70,w+.24,.50,.4,"ink"),
        ...Array.from({length:19}, (_,i) => -27+i*3).map(x => rod([x,railY,z+.6],[x+.58,railY,z+1.9],.49,"ink")),
      ]),
      box(0,17.66,23.81,w+.19,3.85,.56,"deep"),box(0,21.41,23.75,w+.20,.49,.51,"ash"),
      ...[-28.6,-19.22,-9.8,0,10.43,20.1,28.6].map(x => rod([x,19.91,.21],[x,19.91,23.49],.63,"deep")),
      box(0,-14.53,16.28,w,.58,.45,"tea"),
      ...(section === "end" ? sides.flatMap(s => [
        ...[-8,-1,6].flatMap(y => [box(s*29.49,y,11.7,.65,2.07,3.01,"ash"),
          box(s*30.14,y,11.7,.54,1.42,2.54,"deep"),box(s*29.5,y,4.34,.79,1.65,2.8,"wood")]),
        ...[8,16.15].flatMap(z => [box(s*29.46,10.93,z,1.66,9.54,.51,"ash"),
          box(s*31.12,10.92,z+1.92,.52,9.55,.49,"deep"),
          ...[2.14,5.2,8.2,11.2,14.33,17.33,20].map(y => box(s*31.12,y,z+1.13,.48,.55,1.04,"ink")),
        ]),
      ]) : []),
    ];
  }

  function quarterHouse(w,d,h,wall,tile,balcony) {
    return [box(0,0,.52,w+.4,d+.5,.64,"tea"),box(0,0,h/2,w,d,h/2+.05,wall),
      ...roof(0,h+.2,w+.24,d+.31,5,tile,.55),box(w*.52,-2.6,h+3.2,1.23,1.45,2.45,"tea"),
      ...[-w*.59,0,w*.59].flatMap(x => [...frame(x,d+.1,h-4.6,1.63,2.16),...arch(x,d,3.53,1.88,5.3,"tan","deep"),
        box(x,-d-.32,h-4.6,1.62,.62,2.17,"deep")]),
      ...sides.flatMap(s => [-d*.67,d*.17].map(y => box(s*(w+.32),y,h-4.6,.57,1.25,2.37,"deep"))),
      box(0,d+.79,h+.25,w+.31,.9,.54,"iv"),
      ...(balcony ? [box(0,d+2.28,7.55,w+.35,2.28,.55,"wood"),box(0,d+3.95,9.15,w+.39,.48,.44,"ink"),
        ...[-.89,-.63,-.37,-.11,.15,.41,.67,.93].map(x => box(x*w,d+3.95,8.42,.45,.49,.84,"deep"))] : []),
    ];
  }

  const monument = [
    box(0,0,.68,12.45,16.7,.73,"ash"),box(0,0,2.33,10.83,14.92,.99,"iv"),
    box(0,0,6.22,9.13,13.3,3.09,"ash"),box(0,0,9.38,10.28,14.23,.70,"iv"),
    box(0,0,10.11,8.97,11.29,.51,"ash"),box(.1,0,10.93,7.47,3.41,.69,"deep"),
    box(0,13.49,6.34,4.56,.57,1.75,"iv"),box(0,14.01,6.35,3.73,.46,.39,"slate"),
    oval(.4,0,16.85,7.2,2.75,3.58,"deep"),oval(-4.86,0,19.75,3.77,2.42,3.35,"ink"),
    rod([-4.42,0,19.9],[-8.73,0,24.67],2.3,"ink"),
    oval(-10.07,0,25.51,3.11,1.62,1.98,"ink"),oval(-12.13,0,24.84,2.16,1.14,1.15,"deep"),
    rod([-8.84,.82,25.31],[-9.23,.64,28.12],.69,"ink"),
    rod([6.11,0,17.76],[9.89,0,17.13],1.27,"deep"),rod([9.89,0,17.13],[12.54,0,13.53],1.02,"ink"),
    ...sides.flatMap(s => [
      rod([3.88,s*1.77,16.25],[6.28,s*2.06,13.24],1.05,"deep"),
      rod([6.28,s*2.06,13.24],[3.84,s*2.36,11.04],.91,"ink"),
      rod([-5.08,s*1.68,18.9],[-10.74,s*2.78,17.9+s*.7],1.09,"ink"),
      rod([-10.74,s*2.78,17.9+s*.7],[-13.42,s*3.16,15.3+s*1.1],.89,"deep"),
      rod([.12,s*1.54,22.61],[-2.24,s*2.63,19.17],.83,"deep"),
    ]),
    oval(.9,0,22.14,2.52,2.12,1.74,"ink"),rod([.85,0,22.72],[1.92,0,26.73],1.59,"ink"),
    oval(1.46,0,28.63,1.46,1.25,1.63,"deep"),
    rod([1.47,1.01,26.06],[-1.13,1.7,28.43],.84,"deep"),
    rod([-1.13,1.7,28.43],[-2.42,1.58,31.42],.69,"ink"),
    oval(-2.68,1.57,32.03,2.07,1.49,.74,"ink"),
    rod([1.5,-1.0,25.58],[-2.41,-1.31,23.71],.74,"deep"),
    rod([-2.41,-1.31,23.71],[-9.1,-1.48,24.29],.40,"ink"),
  ];

  const fence = [box(0,0,.57,11.96,1.32,.71,"ash"),
    box(0,0,3.0,12,.52,.45,"ink"),box(0,0,6.62,12,.57,.51,"ink"),
    ...[-10,-7,-4,-1,2,5,8,11].flatMap(x => [box(x,0,4.98,.52,.53,3.51,"deep"),
      cone(x,0,7.90,1.83,.68,.04,"ink")])];
  const gatePier = [box(0,0,.70,2.95,2.76,.75,"ash"),box(0,0,5.87,2.2,2.18,5.25,"deep"),
    box(0,0,10.9,2.96,2.91,.65,"ink"),cone(0,0,11.39,2.63,1.79,.54,"deep"),
    rod([0,0,13.52],[0,0,16.1],.62,"ink"),
    box(0,0,17.54,1.56,1.52,1.62,"gold"),box(0,0,19.24,1.9,1.83,.60,"deep")];
  const bench = [box(0,0,2.36,4.95,1.55,.62,"wood"),box(0,-1,3.88,5.03,.5,.84,"deep"),
    ...sides.map(s => box(s*3.31,0,1.1,.65,.95,1.1,"deep"))];
  const lamp = [cone(0,0,0,9.8,1.33,.54,"ink"),box(0,0,11.15,1.37,1.41,1.46,"gold"),
    box(0,0,12.74,1.7,1.64,.56,"deep"),oval(0,0,13.62,.66,.69,.68,"deep")];
  const fountain = [cone(0,0,0,1.24,8.03,8.47,"ash"),cone(0,0,1.25,1.26,8.47,8.24,"iv"),
    oval(0,0,2.61,7.42,7.48,.64,"sea"),cone(0,0,2.50,5.28,2.28,1.09,"iv"),
    cone(0,0,7.10,1.47,2.74,3.29,"ash"),oval(0,0,8.44,2.83,2.78,.77,"sea"),
    cone(0,0,8.42,1.20,.95,.46,"ash")];
  const fountainMotion = {
    type: "waterfall", width: .46,
    paths: [0,2.09,4.18].flatMap(angle => {
      const at = (distance,z) => [distance*Math.cos(angle),distance*Math.sin(angle),z];
      return [[at(0,9.52),at(.74,11.22),at(1.56,10.42),at(2.46,8.83)],
        [at(3.05,8.66),at(3.7,7.94),at(4.44,5.8),at(5.14,2.91)]];
    }),
  };
  const hedge = [oval(-3.63,.2,1.55,4.2,2.82,1.72,"moss"),oval(3.4,-.15,1.64,4.16,2.83,1.77,"moss"),
    oval(.12,.3,2.48,4.12,2.49,1.16,"lime")];
  const flowers = [oval(0,0,1.13,4.7,2.64,1.58,"moss"),
    ...[-2.7,-.05,2.65].map((x,i) => oval(x,i%2,2.18,1.45,1.16,.89,i%2 ? "iv" : "pink"))];
  const oak = [cone(0,0,0,13.66,1.75,.65,"tea"),rod([0,0,5.5],[-8.22,1.66,14.3],1.17,"wood"),
    rod([0,0,7.2],[8.93,-3.48,13.84],1.12,"tea"),
    oval(0,0,19.38,11.26,8.82,5.32,"moss"),oval(-8.67,1.36,16.59,8.41,6.42,5.86,"moss"),
    oval(8.26,-2.81,16.68,8.18,6.4,4.84,"moss"),oval(5.74,3.38,20.36,6.34,6.55,4.26,"moss"),
    oval(-3.49,-2.77,21.8,6.9,5.47,3.84,"lime"),oval(8.54,-1.12,20.18,5.89,4.28,3.16,"moss")];
  const myrtle = [cone(0,0,0,11.1,1.08,.57,"tea"),
    ...[[-3.8,2.8,11.7],[.35,-1.9,13.25],[4.0,1.6,11.9]].flatMap(([x,y,z],i) => [
      rod([0,0,4.8],[x,y,z],.81,"wood"),oval(x,y,z,4.68,3.39,3.47,"moss"),
      oval(x+.5,y,z+2.04,3.58,2.71,2.38,i%2 ? "pink" : "berry"),
    ])];

  const shore = [[1510,-1270],[1440,-720],[1394,-460],[1363,-240],[1331,0],[1308,100],[1297,140],[1265,220],
    [1229,341],[1208,451],[1195,563],[1187,750],[1192,1060],[1220,1250]];
  const shoreOffset = distance => shore.map(([u,v]) => [u+distance,v]);
  const shoreLand = distance => [...shoreOffset(distance),[1700,1250],[1700,-1270]];
  const decatur = v => 1235-v*.215;
  const parkEnd = v => decatur(v)-23;
  const outerRing = ellipse(444,310,.92);
  const innerRing = ellipse(335,249,.70);
  const statueRing = Array.from({length:49}, (_,i) => {
    const angle = i*Math.PI/24;
    return [statueU+42*Math.cos(angle),58*Math.sin(angle)];
  });

  function ellipse(radiusU,radiusV,riverShare) {
    return Array.from({length: 73}, (_,i) => {
      const angle = i*Math.PI/36;
      const x = Math.cos(angle);
      const v = radiusV*Math.sin(angle);
      const span = x>0 ? (parkEnd(v)-statueU-12)*riverShare : radiusU;
      return [statueU+span*x,v];
    });
  }

  const frontGate = 212, peter = 393, ann = -350;
  const garden = [[frontGate,ann],[frontGate,peter],[parkEnd(peter),peter],[parkEnd(ann),ann]];
  const riverStreet = [[decatur(-1190),-1190],[decatur(1190),1190]];
  const sideWalks = [-407,452].map(v => [[-220,v],[decatur(v),v]]);
  const bankBand = (material,start,end,v0,v1,level) =>
    area(material,[[decatur(v0)+start,v0],[decatur(v1)+start,v1],[decatur(v1)+end,v1],[decatur(v0)+end,v0]],level,1);
  const oscarTerraces = [
    bankBand("bankPaving",12,55,-112,140,35),bankBand("stepPaving",18,53,-112,140,38.5),
    bankBand("stepPaving",23,48,-112,140,42),bankBand("deckPaving",29,44,-112,140,45.5),
  ];
  const railOffsets = [-29,-23];
  // 広場正面の踏切に沿って、水際と平行な二本のレールをつなぐ。
  const atCrossing = (v,offset) => [1331+offset-v*(v<0 ? 32/240 : 23/100),v];
  const railCrossing = railOffsets.map(offset => [-26,0,26].map(v => atCrossing(v,offset)));
  const row = (v,facing,count,size) => Array.from({length:count}, (_,i) => [267+i*59.08*size,v,size,facing]);
  const upper = row(504,heading-90,8,1.87), lower = row(-452,heading+90,9,2.01);
  const segments = [upper,lower];

  const features = [
    area("townPaving",rect(-660,-1210,1655,1190)),
    ...[[-485,-899,-203,-202],[-483,190,-201,859],[122,-840,914,-421],[410,459,1022,977]]
      .map(bounds => area("lotPaving",rect(...bounds))),
    area("gardenGrass",rect(-215,-56,-50,54),grade,6),
    area("gardenGrass",rect(-225,-405,-68,-211),grade,8),
    area("gardenGrass",rect(-225,225,-62,416),grade,8),
    line("curbPaving",[[-202,-1030],[-202,1150]],23),line("street",[[-202,-1030],[-202,1150]],14),
    line("alleyPaving",[[-199,-61],[137,-61]],10),line("alleyPaving",[[-197,61],[139,61]],10),
    line("curbPaving",[[141,-1040],[142,1195]],55),line("chartresPaving",[[140,-820],[140,920]],37),
    ...[-688,-601,646,735].map(v => line("street",[[-650,v],[1109,v]],16)),
    ...sideWalks.map(path => line("curbPaving",path,32)),
    ...sideWalks.map(path => line("chartresPaving",path,22)),
    area("lotPaving",[[52,-208],[55,220],[150,220],[203,190],[227,154],[237,126],
      [230,-124],[204,-175],[162,-198]],grade,7),
    line("curbPaving",[[64,-215],[65,223]],7),line("curbPaving",[[189,-222],[190,222]],7),
    area("curbPaving",[[65,-58],[70,64],[124,77],[162,66],[194,97],[224,116],
      [255,89],[249,-84],[223,-111],[193,-96],[157,-66]]),
    line("chartresPaving",[[73,0],[139,0],[198,0],[246,0]],37),
    line("chartresPaving",[[185,-218],[191,-145],[207,-103],[219,-47]],7),
    line("chartresPaving",[[187,224],[194,153],[207,104],[220,47]],7),
    area("gardenGrass",garden,grade,12),
    area("lawn",innerRing,grade,10),
    line("gravelPaving",outerRing,16),line("gardenPaving",outerRing,11),line("gardenPaving",innerRing,10),
    line("gardenPaving",statueRing,10),
    area("gardenPaving",[[212,-107],[212,109],[260,122],[302,89],[325,0],[302,-86],[261,-136]]),
    line("gardenPaving",[[218,0],[324,0],[448,0],[560,0],[682,0],[872,0],[998,0],[statueU-42,0]],13),
    line("gardenPaving",[[252,-97],[261,-161],[282,-226],[317,-253],[402,-269],[534,-268],
      [604,-245],[672,-204],[731,-149]],12),
    area("gardenPaving",rect(263,-285,345,-217),grade,10),
    line("gardenPaving",[[249,97],[270,158],[318,218],[396,244],[500,251],[582,247],[650,206],[722,155]],12),
    line("gardenPaving",[[594,-252],[612,-302],[641,-334],[708,-340]],10),
    line("gardenPaving",[[592,244],[628,295],[669,341],[723,359]],10),
    line("gardenPaving",[[statueU+7,-335],[statueU,-239],[statueU,-54]],13),
    line("gardenPaving",[[statueU,54],[statueU,228],[statueU+13,383]],13),
    line("gardenPaving",[[statueU+42,0],[1182,0],[1236,0]],12),
    line("gravelPaving",[[245,-325],[397,-331],[571,-331],[877,-323],[1135,-321],[parkEnd(-330)-12,-329]],9),
    line("gravelPaving",[[242,356],[369,361],[574,358],[815,369],[1084,363],[parkEnd(362)-9,362]],9),
    line("curbPaving",riverStreet,24),line("street",riverStreet,14),
    ...[-410,440].flatMap(v => [-12,-6,0,6,12].map(offset =>
      line("crossPaving",[[decatur(v+offset)-12,v+offset],[decatur(v+offset)+12,v+offset]],1.9,grade,1))),
    area("bankPaving",shoreLand(-45),31.5,2),
    ...oscarTerraces,
    area("bankPaving",shoreLand(-19),28,3),
    ...railOffsets.map(offset => line("rail",shoreOffset(offset),1.72,31.5,1)),
    area("crossPaving",[atCrossing(-26,-37),atCrossing(0,-37),atCrossing(26,-37),
      atCrossing(26,-16),atCrossing(0,-16),atCrossing(-26,-16)],31.5,1),
    area("quayStone",shoreLand(-8),24.5,2),area("quayStone",shoreLand(-3),21,1),
    area("riverWater",shoreLand(0),riverLevel,2),
  ];

  const gardenTrees = [[269,345,2.36,14],[330,367,2.04,95],[407,351,2.26,22],
    [468,365,2.49,348],[618,373,2.43,62],[754,366,2.12,117],
    [810,374,2.51,28],[1010,387,2.56,103],[1097,359,1.98,66],
    [268,-310,2.48,24],[317,-322,2.17,61],[381,-307,2.50,74],[463,-317,2.24,100],[561,-327,2.51,322],[698,-308,2.32,42],
    [765,-318,2.21,89],[912,-308,2.46,54],[1048,-304,2.64,25],[1165,-315,2.11,14],
    [-142,47,1.46,18],[-113,-109,1.42,48],
    [-97,303,1.65,75],[202,595,1.81,54],[298,552,1.68,8],[32,-570,1.6,107],
    [-262,-337,1.82,25],[-343,358,1.56,45]];
  const myrtleTrees = [[456,-221,1.21,29],[518,-271,1.33,65],[586,-228,1.48,59],[758,-252,1.32,25],
    [441,270,1.33,35],[510,284,1.44,61],[629,272,1.28,52],[808,296,1.42,87],
    [981,309,1.46,16],[1067,-248,1.34,64],[-150,-39,1.09,32],[-148,31,1.09,34]];
  const outskirts = [
    prop("ロイヤル通りから続く煉瓦の商家",quarterHouse(11.4,10.8,17,"red","slate",true),
      [[-169,-152,1.66,heading],[29,-218,1.89,heading],[45,291,1.82,heading],
        [-148,186,1.79,heading+4],[-247,119,1.77,heading],[197,-518,1.74,heading+90],
        [249,-513,1.7,heading+90],[276,605,1.69,heading-90],[593,627,1.72,heading-90],
        [661,630,1.81,heading-90],[942,-580,1.92,heading+90]]),
    prop("中庭を囲む漆喰の家",quarterHouse(9.4,13.55,20.8,"tan","steel",false),
      [[-154,-211,1.71,heading],[-119,-320,1.87,heading+90],[34,-277,1.91,heading],
        [36,353,1.68,heading],[-171,239,1.76,heading],[-263,37,1.82,heading],
        [309,-514,1.82,heading+90],[474,-571,1.78,heading+88],[162,652,1.83,heading-90],
        [209,663,1.70,heading-88],[420,631,1.84,heading-90],[531,631,1.71,heading-90]]),
    prop("ロイヤル通りの切妻屋根と鉄の張り出し",quarterHouse(14,9.2,13.4,"tea","deep",true),
      [[-250,-67,1.94,heading],[-165,-267,1.91,heading],[33,-332,1.91,heading],
        [-162,290,1.78,heading],[-137,410,1.70,heading-90],[36,411,1.88,heading],
        [357,-521,1.82,heading+90],[530,-574,1.78,heading+90],[477,615,1.87,heading-90],
        [716,645,1.77,heading-90],[784,629,1.78,heading-92]]),
  ];

  const rippleTracks = [[1350,-1,18],[1362,40,21],[1324,81,16],[1308,115,17],[1334,149,23],
    [1287,172,16],[1303,208,18],[1292,243,24],[1281,278,14],[1284,320,19],[1265,360,16]];

  function waterMotion(field) {
    const paintFountain = field.paintMotion;
    const rgb = Number.parseInt(riverTone.slice(1),16);
    const red = rgb>>>16, green = rgb>>>8&255, blue = rgb&255;
    let cache;
    return (ctx, scene, seconds) => {
      if (seconds === null) return;
      const {width,height,scale,middle} = scene;
      if (cache?.scene !== scene) {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const bare = canvas.getContext("2d",{willReadFrequently:true});
        field.paintTerrain(bare,scene);
        const terrain = new Uint32Array(bare.getImageData(0,0,width,height).data.buffer);
        const scenery = new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        const open = new Uint8Array(terrain.length);
        // 明暗を含む川の色を拾い、岸と景物で隠れた画素を除く。
        for (let i=0; i<open.length; i++) {
          const color = terrain[i], shade = color>>>16&255;
          open[i] = color===scenery[i] && shade>0 &&
            Math.abs((color&255)*blue-shade*red)<=(blue+red)/2 &&
            Math.abs((color>>>8&255)*blue-shade*green)<=(blue+green)/2;
        }
        const tracks = rippleTracks.map(([u,v,length]) => {
          const [x,y] = site([u,v]);
          return [width/2+x*scale,middle+(y*pitch+grade-riverLevel)*scale,length];
        });
        cache = {scene,open,tracks};
      }
      ctx.save();
      ctx.fillStyle = "#d9c9a4";
      cache.tracks.forEach(([x,y,length],i) => {
        const phase = (seconds*.35+i*.37)%1;
        ctx.globalAlpha = .42*Math.sin(phase*Math.PI);
        const drift = phase*38*scale, span = Math.ceil(length*(.61+.39*phase)*scale);
        for (let j=-span; j<=span; j++) {
          // 川はセント・ピーター通り側からセント・アン通り側へ流れる。
          const px = Math.floor(x+cos*drift+j), py = Math.floor(y+sin*pitch*(drift+j/cos));
          if (px>=0 && px<width && py>=0 && py<height && cache.open[py*width+px]) ctx.fillRect(px,py,1,1);
        }
      });
      ctx.restore();
      paintFountain(ctx,scene,seconds);
    };
  }

  registerRegionalField({
    country: "usa", id: 22, key: "louisiana", place: "ルイジアナ州", name: "ジャクソン広場とセントルイス大聖堂",
    site: "ニューオーリンズのフレンチ・クォーター、ジャクソン広場からミシシッピ川岸",
    landmark: "セントルイス大聖堂",
    description: "セントルイス大聖堂の白い正面に三本の尖塔が立ち、正門の前をシャルトル通りの歩道が通る。カビルドとプレスビテールが大聖堂の両脇に並ぶ。ジャクソン広場を挟んで向かい合うポンタルバの煉瓦棟には、鉄のバルコニーが続く。中央門からは園路と芝が騎馬像へ伸びる。デケーター通りの向こうでは、オスカー・ダン公園の石段から踏切を通り、ミシシッピ川の遊歩道へ出る。街路と河岸の間隔を縮め、中央門の開口と園路を広げて小噴水を脇に寄せている。",
    sources: [
      ["ニューオーリンズ市・ジャクソン広場", "https://nola.gov/next/parks-parkways/topics/parks-squares/jackson-square/"],
      ["米国立公園局・街路案内図", "https://www.nps.gov/npgallery/GetAsset/a7295b29-0612-4be7-b8f8-bf2ba5094432#page=1"],
      ["ニューオーリンズ市GIS・広場と河岸の航空写真", "https://gis.nola.gov/arcgis/rest/services/Basemaps/Aerials2019/MapServer/export?bbox=-90.06505,29.95570,-90.06050,29.95865&bboxSR=4326&imageSR=3857&size=1450,1080&format=jpg&f=image"],
      ["フレンチ・クォーター・フェスティバル・2026年の園内案内図", "https://frenchquarterfest.org/wp-content/uploads/2026/02/FQF-2026-VOLUNTEER-MAPS-v4-Working-2.18.pdf#page=8"],
      ["歴史地区調査・大聖堂の正面と側面", "https://vcs.hnoc.org/property_info.php?lot=90000_cath"],
      ["ルイジアナ州立博物館・カビルドとプレスビテール", "https://louisianastatemuseum.org/five-museums-one-incredible-city-louisiana-state-museums-new-orleans"],
      ["米議会図書館・ポンタルバの建物調査図", "https://www.loc.gov/item/la0365/"],
      ["米国立公園局・騎馬像と大聖堂の写真", "https://www.nps.gov/places/places-darmes.htm"],
      ["フレンチ・マーケット公社・オスカー・ダン公園", "https://www.frenchmarket.org/eventapplication/"],
      ["ニューオーリンズ市・ムーン・ウォークと河岸", "https://nola.gov/nola/media/City-Planning/Audubon-Comm-2024-28-Cap-Projects-Hearing-all.pdf#page=5"],
      ["米陸軍工兵隊・ミシシッピ川の観測所と写真", "https://rivergages.mvr.usace.army.mil/WaterControl/stationinfo2.cfm?dt=S&fid=RCKI2&pcode=HG&sid=01300"],
    ],
    fort: cathedral, fortScale: 1.58,
    build(art, kit) {
      const field = buildJapanField(art,kit,this);
      const volume = kit.renderer.sculpt(cathedral.join(";"),1,1,{radius:75,height:73});
      const canvas = document.createElement("canvas"), pixelColors = [0];
      for (const [material,tones] of Object.entries(fortColors)) {
        const light = Math.max(...kit.renderer.sculpt(box(0,0,1,2,2,1,material)).data);
        tones.forEach((hex,i) => {
          const rgb = Number.parseInt(hex.slice(1),16);
          pixelColors[light-2+i] = (0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
        });
      }
      kit.renderer.drawStack(canvas,{...volume,pixelColors},heading);
      field.drawEnemyFort = (ctx,x,y,scale) => {
        const size = scale*this.fortScale;
        ctx.drawImage(canvas,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      field.paintMotion = waterMotion(field);
      return field;
    },
    terrain: {
      type: "park", base: "land", path: "stone",
      walkableMaterials: ["ground","gardenGrass","lawn","gardenPaving","gravelPaving","townPaving","lotPaving","curbPaving","chartresPaving","alleyPaving"],
      colors: {
        sky: "#a0a3a1", haze: "#838b83", ground: "#9e9383", rock: "#8d8174", townPaving: "#a08c76",
        lotPaving: "#a59885", street: "#7b7370", curbPaving: "#bfb2a0", chartresPaving: "#a5a59a",
        alleyPaving: "#8c8075", crossPaving: "#c8c1ac", gardenGrass: "#8d9d5d", lawn: "#97ab62",
        gravelPaving: "#b5a185", gardenPaving: "#cdbb99", bankPaving: "#b1a69a", quayStone: "#8b8070",
        stepPaving: "#c7baa6", deckPaving: "#b8a48c", rail: "#635a55", riverWater: riverTone,
      },
      features,
    },
    props: [
      prop("カビルドの二層のアーケードと小塔",museum(true),[[-4,102,1.86,heading]]),
      prop("プレスビテールの二層のアーケードと小塔",museum(false),[[-4,-102,1.86,heading]]),
      ...outskirts,
      prop("ポンタルバの煉瓦と連続する鉄の回廊",pontalba("court"),
        segments.flatMap(row => row.slice(1,-1).filter((_,i) => i%2===0)),true),
      prop("ポンタルバの中庭と煙突のある間口",pontalba("chimney"),
        segments.flatMap(row => row.slice(1,-1).filter((_,i) => i%2===1)),true),
      prop("ポンタルバの角を回る鉄の回廊",pontalba("end"),
        segments.flatMap(row => [row[0],row.at(-1)]),true),
      run("広場を囲む鉄柵",fence,24,[
        [[frontGate,ann],[frontGate,-226]],[[frontGate,263],[frontGate,peter]],
        [[frontGate,ann],[1078,ann]],[[1161,ann],[parkEnd(ann),ann]],
        [[frontGate,peter],[1092,peter]],[[1162,peter],[parkEnd(peter),peter]],
        [[parkEnd(ann),ann],[parkEnd(-83),-83]],[[parkEnd(88),88],[parkEnd(peter),peter]],
      ]),
      run("セント・アンソニーの庭の柵",fence,24,[[[-200,50],[-200,-49],[-78,-49]],[[-195,51],[-95,51]]]),
      run("岸の遊歩道へ渡る踏切の二本のレール",[box(0,0,.26,12.16,.52,.34,"deep")],24,railCrossing,true),
      prop("ジャクソン広場の門柱と街灯",gatePier,[[frontGate,-229,1.18,gateHeading],[frontGate,266,1.18,gateHeading],
        [parkEnd(-83),-83,1.04,gateHeading],[parkEnd(88),88,1.04,gateHeading],
        [1078,ann,1.04,heading],[1092,peter,1.04,heading]]),
      {...prop("門から二股に分かれる園路の噴水",fountain,[[306,-251,1.89,heading]]),motion:fountainMotion},
      prop("楕円園路の中央、クラーク・ミルズの騎馬像",monument,[[statueU,0,1.61,heading]]),
      prop("園路のオークの木立",oak,gardenTrees), prop("園路のサルスベリ",myrtle,myrtleTrees),
      prop("中央門の脇と楕円園路の刈り込み",hedge,[[428,234,1.32,heading+17],[456,252,1.32,heading+42],
        [491,267,1.32,heading+56],[536,285,1.32,heading+44],[620,263,1.32,heading],
        [678,266,1.31,heading],[725,264,1.28,heading],[836,263,1.28,heading-8],
        [884,254,1.26,heading-9],[423,-203,1.35,heading-23],[461,-203,1.29,heading-27],
        [554,-236,1.29,heading],[642,-235,1.29,heading],[713,-228,1.27,heading],
        [891,-221,1.27,heading],[960,-211,1.27,heading],[1092,-165,1.21,heading+30],
        [1090,179,1.21,heading-30],[1172,102,1.15,heading],[1173,-104,1.15,heading]]),
      prop("芝の縁の花壇",flowers,[[429,-198,1.25,heading],[504,-236,1.30,heading-25],
        [534,-251,1.31,heading-5],[528,277,1.34,heading],[579,292,1.28,heading],
        [609,281,1.25,heading],[657,-261,1.35,heading],[702,-254,1.28,heading],
        [880,-239,1.25,heading],[1112,-84,1.28,heading+22],[1112,79,1.28,heading-28]]),
      prop("歩道の腰掛け",bench,[[156,241,1.34,gateHeading],[158,-247,1.34,gateHeading],
        [324,315,1.29,gateHeading],[318,-282,1.29,gateHeading],[627,-278,1.32,heading+90],
        [745,300,1.29,heading-90],[922,300,1.29,heading-90],[1012,-286,1.29,heading+90]]),
      prop("シャルトル通りと園路の街灯",lamp,[[139,248,1.3,heading],[142,-247,1.3,heading],
        [290,347,1.24,heading],[294,-319,1.24,heading],[550,398,1.11,heading],
        [701,400,1.11,heading],[851,402,1.11,heading],[671,-363,1.18,heading],
        [839,-365,1.18,heading],[1286,-151,1.29,heading],[1269,86,1.29,heading]]),
    ],
  });
})();
