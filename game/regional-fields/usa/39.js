"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const field = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material,points,level=35,edge=4) => ({shape:"area",material,points:points.map(field),level,edge});
  const line = (material,points,width,level=35,edge=3) => ({shape:"line",material,points:points.map(field),width,level,edge});
  const place = (label,parts,at) => ({label,parts,at:at.map(field)});
  const run = (label,parts,span,paths,surface=false) => ({label,parts,span,surface,runs:paths.map(path=>path.map(field))});
  const box = (x,y,z,w,d,h,mat,r=.14) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${r} ${mat}`;
  const oval = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod = (a,b,r,mat) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;
  const rect = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const ellipse = (u,v,depth,width) => Array.from({length:32},(_,i)=>{
    const angle=i*Math.PI/16;
    return [u+depth*Math.cos(angle),v+width*Math.sin(angle)];
  });
  const sides = [-1,1];
  const reflect = (points,sign) => points.map(([u,v])=>[u,v*sign]);

  const doorstep = 15, fortScale = 2.14;
  const archWidth = (z,width,height) => width*Math.sqrt(Math.max(0,1-(Math.max(0,z-9)/height)**2));
  const clock = [
    ...Array.from({length:11},(_,i)=>{
      const z=i-5, outer=Math.sqrt(5.25**2-z*z);
      const dial=Math.abs(z)<5?Math.sqrt(4.45**2-z*z):0;
      return [box(0,12.4,24+z,outer,4.1,.61,"tea"),
        ...(dial?[box(0,13.35,24+z,dial,3.22,.6,"foam")]:[])];
    }).flat(),
    ...[[0,0],[0,1],[0,2],[1,3],[-1,0],[-2,-1]].map(([x,z])=>box(x,16.4,24+z,.63,1.32,.58,"ink")),
  ];
  const fort = [
    // 半ドームは正面の石壁から背後の四分球へ続く。
    box(0,-11,4.1,24,16,4.1,"ash",.8),
    oval(0,5,8,23.6,30,29.4,"ash"),
    box(0,21,25,34,15.5,25,"void"),
    ...[-20,-13,-6,1].flatMap(y => {
      const radius=Math.sqrt(1-((y-5)/30)**2);
      const rim=Array.from({length:19},(_,i)=>{
        const a=Math.PI*i/18;
        return [23.6*radius*Math.cos(a),y,8+29.4*radius*Math.sin(a)];
      });
      return rim.slice(1).map((p,i)=>rod(rim[i],p,.55,y===1?"steel":"slate"));
    }),
    // 低い翼は外に行くほど正面側へ湾曲する。
    ...sides.flatMap(s=>Array.from({length:25},(_,i)=>{
      const x=s*(20+i), front=4.6+i*i*.0215;
      const roof=i<6?11.55:i<13?10.55:9.55;
      return [box(x,front-4.9,roof/2,.73,5.35,roof/2,"iv"),
        box(x,front-4.8,roof,.75,5.28,.62,"slate"),
        box(x,front+.45,roof+.28,.74,.7,.66,"iv"),
        box(x,front-9.8,roof+.18,.74,.65,.54,"ash"),
        ...(i%3===1 ? [box(x,front+.87,4.62,.79,.95,2.4,"deep"),
          box(x,front+1.35,4.83,.65,.64,1.71,"slate")] : []),
        ...(i>=20 ? [box(x,front+1.2,1.06,.7,2.46,.76,"tan")] : []),
      ];
    }).flat()),
    ...sides.flatMap(s=>[
      box(s*43.2,17.45,3.14,1.65,1.28,2.9,"deep"),
      box(s*43.1,18.1,6.48,2.7,2.07,.78,"tan",.32),
      box(s*43.1,18.9,7.23,2.7,1.63,.69,"iv",.32),
    ]),
    ...Array.from({length:39},(_,z)=>{
      const outside=Math.max(.64,archWidth(z,24.5,29.4));
      return box(0,6.2,z,outside,2,.58,z%5===4?"ash":"iv");
    }),
    // セットバックしたガラス窓と、窓帯の両脇の石の帯。
    ...Array.from({length:23},(_,i)=>{
      const z=8+i, w=archWidth(z,19.8,21.3);
      return [box(0,7.75,z,w,1.15,.56,"void"),
        box(0,7.08,z,w-.12,.54,.57,z%5===0?"slate":"deep"),
        ...sides.map(s=>box(s*(w+.95),8.4,z,.67,.44,.55,"tan")),
      ];
    }).flat(),
    ...[-15,-10.7,-6.4,-2.15,2.15,6.4,10.7,15].map(x=>{
      const top=Math.abs(x)<3?33:9+21.3*Math.sqrt(1-(x/19.8)**2);
      return box(x,8.35,(top+7.8)/2,Math.abs(x)<3?.77:.61,.82,(top-7.8)/2,"iv");
    }),
    ...sides.flatMap(s=>[
      box(s*22.9,6.95,10.1,2.19,3.3,10.1,"tan",.3),
      box(s*22.7,9.25,9.15,1.72,1.59,9.15,"iv",.25),
      box(s*22.7,10.85,13.1,.92,.58,4.03,"tan",.25),
      box(s*22.7,11.23,13.4,.64,.46,3.21,"iv",.26),
      box(s*24.5,5.4,20,2.11,3.05,1.49,"iv"),
      box(s*26,4.8,17.55,1.94,2.78,1.28,"ash"),
    ]),
    // 低いひさしの下に連続した玄関を並べる。
    box(0,8.37,7.75,20.15,.76,.73,"iv"),
    box(0,10.58,6.9,20,2.55,.57,"deep",.36),
    box(0,13.03,6.83,19.8,.51,.53,"ash",.4),
    box(0,11.15,.72,20.25,3.85,.72,"iv"),
    ...[-16,-10.7,-5.4,0,5.4,10.7,16].flatMap(x=>[
      box(x,8.53,3.55,2.2,.84,2.56,"ink"),
      box(x,9.28,3.48,1.74,.46,2.2,"slate"),
      box(x,9.63,3.71,.46,.37,2.08,x===0?"foam":"steel"),
      box(x+2.65,10.87,3.53,.57,.69,2.56,"tan"),
    ]),
    box(0,12.95,1.25,4.25,1.85,.83,"iv"),
    ...clock,
  ];

  const fountainCenter = 1131, fountainScale = 2.82;
  const drops = Array.from({length:6},(_,i)=>({y:-8+i*3.6,z:7.25-i*.93,width:10.6+i*.87}));
  const fountain = [
    box(0,-13.1,3.5,16.2,9.4,3.5,"tan",1.2),
    box(0,-13.25,7.22,15,8.65,.82,"iv",.79),
    box(0,-13.15,7.75,13.42,7.3,.54,"moss",.51),
    ...drops.flatMap(({y,z,width},i)=>[
      box(0,y,Math.max(.88,z/2),width+2,2.38,z/2,"tan",.39),
      box(0,y,z,width,2.05,.62,"moss",.39),
      oval(0,y+1.13,z-.07,width,.99,.69,i%2?"sea":"moss"),
      ...sides.flatMap(s=>[
        box(s*(width+1.08),y,z+.5,1.16,2.51,.79,"iv",.52),
        box(s*(6.9+i*.35),y,z+.39,.69,2.52,.66,"tan",.39),
      ]),
    ]),
    // 水路の両側を降りる石段と上段の踊り場。
    ...sides.flatMap(s=>[
      box(s*20.75,-14.2,3.05,7.56,7.8,3.05,"tan",.38),
      box(s*20.75,-14.2,6.3,7.56,7.8,.6,"iv"),
      ...[-19,-14,-9].map((y,i)=>box(s*(19.6+i%2*4.2),y,6.62,3.2,1.18,.37,"ash")),
      ...Array.from({length:7},(_,i)=>{
        const x=s*(18.8+i*.66), y=-5.5+i*4.15, z=6.03-i*.84;
        return [box(x,y,z/2,6.5,2.54,z/2,"tan",.25),
          box(x,y,z+.15,6.65,2.33,.48,"iv"),
          box(x,y-1,z+.34,5.62,.55,.45,"ash")];
      }).flat(),
    ]),
  ];
  const lowerBasin = [
    oval(0,20.6,1.18,22.5,11.85,1.22,"tan"),
    oval(0,20.6,2.1,21.5,11.39,1.02,"iv"),
    oval(0,20.6,2.46,19.8,9.89,.59,"sea"),
    ...sides.map(s=>oval(s*15.8,24,3.13,1.3,1.55,1.25,"iv")),
  ];
  const waterPaths = drops.flatMap(({y,z,width},i)=>[-.84,-.58,-.34,-.13,.16,.39,.59,.83].map(s=>{
    const drift=s*.18, length=i===drops.length-1?4.35:3.15;
    return [[s*width,y+1.14,z+.72],[s*width+drift,y+2.11,z+.59],
      [s*width+drift*2,y+length,i===drops.length-1?2.86:z-.14]];
  }));
  for(const sign of sides) {
    waterPaths.push([[0,-13.6,8.65],[sign*.7,-13.3,12.9],[sign*1.65,-12.1,15.3],
      [sign*2.93,-10.8,13.38],[sign*4.6,-9.7,8.6]]);
  }
  const lowerFoam = [-.74,-.38,-.1,.22,.52,.76].map(t=>{
    const {y,z,width}=drops.at(-1);
    return [[t*width,y+4.45,z+.47],[t*width+1.35,y+5.1,z+.54],[t*width+2.25,y+5.8,z+.4]];
  });

  const drives = sides.map(s=>reflect([
    [1660,325],[1455,291],[1350,256],[1230,218],[1060,209],[949,218],[740,207],[475,215],[322,223],[268,213],[225,184],
    [187,135],[153,89],[137,52],[131,0],
  ],s));
  const beyondYard = [[215,399],[319,417],[448,427],[659,426],[817,451],[997,452],
    [1130,438],[1264,423],[1410,420],[1660,470]];
  const outsideDrives = [
    [24.5,[[-219,431],[-152,423],[-92,411],[-17,398]]],
    [28,[[2,394],[18,390]]],
    [31.5,[[31,388],[54,387]]],
    [35,[[64,386],[133,385],...beyondYard]],
    [24.5,reflect([[-190,430],[-92,411],[34,388],[138,386]],-1)],
    [28,reflect([[155,389],[170,390]],-1)],
    [31.5,reflect([[180,392],[194,395]],-1)],
    [35,reflect([[206,397],...beyondYard],-1)],
  ];
  const parkingEntries = sides.flatMap(s=>[[369,211,436,422],[733,208,804,446],[989,215,1038,448]].map(([u,v,eu,ev])=>
    reflect([[u,v],[u+13,v+38],[eu-11,ev-64],[eu,ev]],s)));
  const wingDrives = [
    [[232,188],[213,231],[178,276],[128,341],[87,385]],
    [[232,-188],[213,-231],[209,-274],[209,-329],[215,-399]],
  ];
  const lotDrive = [[123,347],[242,351],[331,334],[564,333],[622,359],[659,360],[735,349],
    [990,347],[1107,337],[1198,306],[1283,235]];
  const stationForecourt = [[53,-126],[103,-146],[155,-147],[213,-118],[251,-69],[254,68],[211,118],[152,144],[93,140],[53,119]];
  const middleLawn = [[236,76],[271,140],[329,154],[447,157],[620,150],[780,145],[920,153],[984,136],
    [1030,112],[1045,59],[1045,-59],[1030,-112],[984,-136],[920,-153],[780,-145],[620,-150],[447,-157],[329,-154],[271,-140],[236,-76]];
  const gardenInsets = [[274,454,137],[484,709,139],[742,982,130]];
  const fountainPaving = [
    area("courtPaving",ellipse(1125,0,139,126)),
    area("borderPaving",ellipse(1138,0,114,96)),
    area("walkPaving",ellipse(1138,0,109,91)),
    area("borderPaving",ellipse(1139,0,101,84)),
    area("courtPaving",ellipse(1139,0,96,79)),
    area("courtPaving",[[1037,-51],[1041,-68],[1054,-80],[1095,-80],[1103,-51],[1103,51],[1095,80],[1054,80],[1041,68],[1037,51]],49,2.5),
    ...sides.flatMap(s=>[
      ...[45.5,42,38.5,35].map((level,i)=>area("walkPaving",reflect(rect(1090+i*13,47,1107+i*13,78+i*2),s),level,2.1)),
      ...[1093,1106,1119,1132,1160,1174,1188,1202,1216].map((u,i)=>line("borderPaving",
        reflect([[u,i<4?49:63],[u,i<4?77+i*2:88]],s),3.6,i<4?[45.5,42,38.5,35][i]:35,1.8)),
      ...[56,66].map(v=>line("borderPaving",reflect([[1046,v],[1089,v]],s),3.5,49,1.8)),
      area("gardenGrass",reflect([[1033,115],[1047,91],[1077,89],[1095,96],[1135,97],[1175,100],
        [1203,117],[1173,143],[1115,161],[1060,148]],s)),
    ]),
    ...[1050,1060,1070,1080].map(u=>line("borderPaving",[[u,-66],[u,66]],3.2,49,1.6)),
  ];
  const tracks = [
    [[-121,600],[-111,300],[-104,101],[-104,-96],[-95,-161],[-68,-225],[2,-365],[67,-545]],
    [[-89,615],[-81,362],[-75,205],[-72,66],[-72,-95],[-64,-163],[-41,-216],[20,-355],[93,-545]],
    [[-55,600],[-54,320],[-50,215],[-50,-142],[-46,-199],[-23,-251],[31,-371],[110,-554]],
    [[-166,574],[-148,284],[-134,92],[-134,-131],[-124,-206],[-101,-262],[-57,-396]],
    [[-245,560],[-217,365],[-167,225],[-135,113]],
    [[-51,-185],[-22,-220],[36,-252],[75,-284],[101,-356],[122,-439]],
  ];
  const platformPath = [[-35,185],[-35,-125],[-31,-156],[-18,-191],[4,-224]];
  const railParts = [
    ...[-24,-16,-8,0,8,16,24].map(x=>box(x,0,.52,1.35,5.24,.6,"wood")),
    ...[-3.22,3.22].flatMap(y=>[box(0,y,.91,27.2,1.12,.76,"deep"),box(0,y,1.6,27.2,.73,.59,"steel")]),
  ];
  const trackSide = (a,b) => {
    const [x,y]=field(a), [ex,ey]=field(b);
    return Math.atan2(ey-y,ex-x)*180/Math.PI;
  };
  const carOnTrack = (path,segment,t,size) => {
    const [u,v]=path[segment], [eu,ev]=path[segment+1];
    return [u+(eu-u)*t,v+(ev-v)*t,size,trackSide([u,v],[eu,ev])];
  };
  function railCar(passenger, paint) {
    return [
      box(0,0,2.2,17.6,2.9,.73,"deep",.29),
      ...[-12.7,-10.6,10.6,12.7].flatMap(x=>sides.map(s=>oval(x,s*1.95,1.58,1.26,.74,1.25,"ink"))),
      box(0,0,5.28,16.7,3.17,2.8,paint,.64),
      box(0,0,8.18,16.55,2.95,1.02,passenger?"ash":"tan",.69),
      box(0,0,8.99,15.78,2.45,.52,passenger?"steel":paint,.35),
      ...sides.flatMap(s=>passenger?[
        box(0,s*3.21,4.32,16.36,.51,.61,"sea"),
        ...[-12,-8,-4,0,4,8,12].map(x=>box(x,s*3.2,6.5,1.48,.5,.83,"deep")),
      ]:[
        box(0,s*3.2,5.69,4.5,.62,2.48,"tea"),
        ...[-14,-10,-6,-2,2,6,10,14].map(x=>box(x,s*3.38,5.69,.58,.46,2.23,"tan")),
      ]),
    ];
  }
  const platformShelter = [
    ...[-14,-3,9,15].map(x=>box(x,0,3.7,.72,.74,3.7,"deep")),
    box(0,0,7.35,17.4,3.85,.91,"slate",.3),
    box(0,3.54,7.52,17.68,.64,.67,"steel"),
    box(-2,1.3,1.54,5.45,.7,.7,"wood"),
  ];
  function serviceBlock(w,d,h,loading) {
    const bayCount=Math.floor(w/2.4);
    const doors=Array.from({length:bayCount},(_,i)=>(i-(bayCount-1)/2)*4.6);
    return [
      box(0,0,h/2,w,d,h/2,loading?"tan":"iv",.32),
      box(0,0,h,w+.55,d+.6,.96,"ash"),
      box(0,0,h+.78,w-.87,d-.65,.53,"slate"),
      box(-w*.38,-d*.43,h+2.1,w*.24,d*.31,1.12,"steel"),
      ...doors.flatMap(x=>[
        box(x,d+.39,3.43,1.32,.72,loading?2.42:1.95,"deep"),
        box(x,d+.94,3.77,.97,.51,1.39,"steel"),
        ...(h>10 ? [box(x,d+.42,h-3.08,1.26,.75,1.16,"deep")] : []),
      ]),
      ...(loading?[box(0,d+2.6,6.22,w,2.62,.6,"slate"),box(0,d+4.87,.93,w+1.1,5.02,.92,"ash")]:[]),
      ...[-.55,.5].map(y=>box(w+.46,d*y,4,.71,1.02,1.87,"deep")),
    ];
  }
  const cargo = [
    box(0,0,.59,5.25,3.3,.72,"wood"),box(-1,0,1.94,2.95,2.69,1.41,"clay"),
    box(-2.3,-.54,3.71,1.75,2.08,.67,"tan"),box(2.93,.3,1.85,1.95,2.09,1.28,"tea"),
  ];
  const parked = color => [
    box(0,0,1.28,4.53,2.1,1.25,"deep",.55),box(0,0,2.15,4.62,2.05,.85,color,.59),
    box(-.94,0,3.24,2.33,1.72,.85,"deep",.55),box(-.9,0,3.83,1.68,1.55,.52,color,.44),
    ...sides.map(s=>box(3.97,s*1.39,2.17,.68,.58,.53,"foam")),
  ];
  const shuttle = [
    box(0,0,1.1,6.28,2.3,1.06,"deep",.48),box(0,0,2.52,6.38,2.2,1.59,"iv",.51),
    box(.63,0,4.18,5.25,2.12,.46,"gold",.38),
    ...sides.flatMap(s=>[-3,-.4,2.22,4.6].map(x=>box(x,s*2.13,3.12,.67,.65,.58,"slate"))),
    box(5.86,0,3.54,.66,1.89,.71,"deep"),box(5.88,0,1.95,.58,2.16,.68,"tan"),
  ];
  const schoolBus = [
    box(-.8,0,1.56,11.55,2.57,1.42,"ink",.43),box(-1.15,0,3.34,10.45,2.82,2.42,"sun",.62),
    box(10.1,0,2.45,2.14,2.56,1.54,"sun",.5),box(11.95,0,1.52,.61,2.61,.57,"deep"),
    box(8.82,0,4.36,.88,2.54,1.13,"deep"),box(-1.5,0,5.57,9.98,2.4,.63,"gold",.5),
    ...sides.flatMap(s=>[
      box(-1.03,s*2.76,2.98,10.33,.68,.54,"deep"),
      ...[-9.5,-7.15,-4.81,-2.45,-.09,2.26,4.7,7].map(x=>box(x,s*2.76,4.47,.81,.71,.66,"deep")),
      ...[-7.25,7.68].map(x=>oval(x,s*2.5,1.54,1.59,1.08,1.51,"ink")),
      box(12.05,s*1.68,2.26,.49,.64,.48,"foam"),
    ]),
  ];
  const bikeRack = [
    ...[-5.1,-1.85,1.58,4.94].flatMap(x=>[
      rod([x,-1.63,0],[x,-1.63,3.16],.55,"steel"),rod([x,1.63,0],[x,1.63,3.16],.55,"steel"),
      rod([x,-1.63,3.16],[x,1.63,3.16],.59,"steel"),
    ]),
    ...[-3.65,2.75].flatMap((x,i)=>[
      `r ${x} -2.34 1.48 1.42 .5 x ink`,`r ${x} 2.47 1.51 1.42 .51 x ink`,
      rod([x,-2.2,1.61],[x,.6,2.44],.55,i?"sea":"red"),rod([x,.63,2.43],[x,2.5,1.57],.52,i?"sea":"red"),
    ]),
  ];

  const avenueTree = [
    rod([0,0,0],[0,.55,10.5],.92,"wood"),rod([0,0,5.5],[-1.9,.9,10.3],.68,"tea"),
    oval(-2.16,.53,11.9,4.15,3.94,4.94,"moss"),oval(2.23,-.63,12.3,4.59,4.22,5.1,"moss"),
    oval(-.35,1.29,15.3,3.79,3.7,4.49,"moss"),oval(1.81,-1.58,15.53,2.69,2.6,3.08,"lime"),
    oval(-3.03,-.88,13.73,2.6,2.85,3.14,"lime"),oval(2.4,2.43,11.56,3.41,2.58,3.37,"moss"),
  ];
  const hedge = [box(0,0,1.68,9.1,2.97,1.65,"moss",.76),box(0,0,2.95,8.68,2.47,.81,"lime",.66)];
  const flowers = [
    box(0,0,.42,8.7,3.5,.49,"tan"),box(0,0,.92,8.15,3.28,.53,"moss"),
    ...[-6,-3.9,-1.7,.2,2.5,4.83,6.82].flatMap((x,i)=>[
      oval(x,i%2?1.45:-1.42,1.52,1.41,1.22,.79,i%3?"pink":"foam"),
      oval(x,i%2?-1.27:1.16,1.66,1.48,1.23,.87,i%3?"berry":"lil"),
    ]),
  ];
  const pylon = [
    box(0,0,.56,2.25,2.25,.61,"tan"),box(0,0,4.23,1.43,1.46,4.23,"iv",.32),
    box(0,0,8.93,1.09,1.12,.83,"foam",.3),box(0,0,9.77,1.19,1.22,.53,"tan"),
  ];
  const signal = [
    box(0,0,.6,1.75,1.78,.62,"ash"),rod([0,0,0],[0,0,11.4],.72,"steel"),
    box(0,.5,10.18,1.17,1.07,2.15,"ink"),oval(0,1.5,10.52,.5,.47,.56,"red"),
  ];

  registerRegionalField({
    country:"usa",id:39,key:"ohio",place:"オハイオ州",name:"水盤を見渡すユニオン・ターミナル",
    site:"シンシナティ、ユニオン・ターミナルと駅前広場",
    landmark:"シンシナティ・ユニオン・ターミナル",
    description:"大時計と縦長の窓が並ぶ石灰岩の半円アーチをくぐると、湾曲した車寄せと芝生の広場に出る。広場の先には水が流れ落ちる段状の噴水があり、駅の裏では旅客ホームと貨物線が分かれる。",
    sources:[
      ["シンシナティ・ミュージアム・センター｜駅舎と半ドーム","https://www.cincymuseum.org/union-terminal/"],
      ["シンシナティ・ミュージアム・センター｜来館案内と車寄せ","https://www.cincymuseum.org/visit/"],
      ["Amtrak｜旅客駅とプラットフォーム","https://www.greatamericanstations.com/stations/cincinnati-oh-cin/"],
      ["GBBN｜駅舎と噴水広場の改修","https://www.gbbn.com/work/cincinnati-museum-center-restoration-renovation/"],
      ["Cincinnati Art Deco｜改修後の外観と空撮","https://www.cincydeco.com/buildings/union-terminal"],
      ["米国議会図書館｜駅舎、車寄せ、水盤の記録","https://tile.loc.gov/storage-services/master/pnp/habshaer/oh/oh0000/oh0024/data/oh0024data.pdf#page=6"],
    ],
    fortScale,fort,
    build(art,kit) {
      const scenery=buildJapanField(art,kit,this);
      let frame;
      scenery.drawEnemyFort=(ctx,x,y,scale)=>{
        if(!frame) {
          const sprite=kit.renderer.sculpt(fort.join(";"),1,1,{radius:49,height:64});
          const canvas=document.createElement("canvas");
          kit.renderer.drawStack(canvas,sprite,art.camera.heading);
          frame={canvas,sprite};
        }
        const size=scale*fortScale, {canvas,sprite}=frame;
        ctx.drawImage(canvas,Math.round(x-(sprite.frameHalf-doorstep*sin)*size),
          Math.round(y-(sprite.floor+doorstep*cos*art.camera.pitch)*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return scenery;
    },
    terrain:{
      type:"town",base:"land",path:"stone",
      walkableMaterials:["ground","lawn","gardenGrass","courtPaving","walkPaving","borderPaving","streetPaving","yardPaving","lawnEdge"],
      colors:{ground:"#8a9c62",lawn:"#a5b470",gardenGrass:"#729453",sky:"#aab6b1",haze:"#8e9e90",rock:"#9f8b73",
        cutGrass:"#788e61",railGravel:"#8d8274",yardPaving:"#858783",platformPaving:"#bfb5a4",loadingPaving:"#aaa092",
        courtPaving:"#bcaa8c",walkPaving:"#d7caaf",borderPaving:"#8f7964",streetPaving:"#777775",
        parkingPaving:"#858783",stallPaving:"#b4ad9a",lawnEdge:"#839a58",trackGrass:"#778d5c"},
      features:[
        area("cutGrass",[[-685,-965],[-151,-921],[-20,-575],[99,-381],[13,-219],[-23,53],[-30,236],[-13,410],[-60,720],[-700,965]],28,12),
        area("railGravel",[[-600,-900],[138,-583],[115,-394],[49,-272],[-20,-214],[-39,0],[-37,270],[-49,659],[-600,880]],24.5,9),
        line("trackGrass",[[-158,500],[-153,325],[-124,195],[-118,60],[-117,-119],[-97,-204]],7.8,24.5,3),
        line("trackGrass",[[-102,475],[-97,258],[-89,82],[-88,-108],[-62,-212]],5.5,24.5,2.5),
        area("yardPaving",[[-23,-176],[-29,-76],[52,-80],[94,-121],[124,-195],[100,-235],[32,-220]],35,6),
        line("platformPaving",platformPath,8.75,31.5,2),
        line("courtPaving",[[-36,-119],[-18,-119]],9.4,31.5,2),
        line("walkPaving",[[-18,-119],[9,-119],[48,-129],[82,-151],[110,-167]],10.5,35,3),
        line("platformPaving",[[1,-219],[20,-214],[45,-191]],8.45,31.5,2.1),
        line("walkPaving",[[43,-192],[74,-181],[111,-166]],9.8,35,3.4),
        area("loadingPaving",[[62,-270],[96,-314],[125,-413],[158,-437],[218,-442],[249,-371],
          [223,-299],[176,-262],[118,-235]],28,7),
        line("platformPaving",[[89,-286],[117,-351],[140,-420]],10,28,3.4),
        line("loadingPaving",[[158,-283],[187,-258],[236,-254]],13.8,31.5,5),
        line("courtPaving",[[-28,116],[10,118],[59,140],[91,179],[128,215],[162,226]],18.5,35,5),
        area("yardPaving",[[-45,336],[21,327],[89,342],[195,393],[175,475],[72,489],[-35,449]],31.5,7),
        area("yardPaving",[[184,-548],[267,-547],[324,-530],[346,-476],[318,-438],[197,-436],[144,-460]],35,8),
        area("parkingPaving",[[188,480],[246,456],[377,480],[481,510],[489,590],[431,631],[297,603],[218,573]],35,6),
        area("walkPaving",ellipse(326,507,69,13.2)),area("gardenGrass",ellipse(326,507,64,9.3)),
        line("streetPaving",[[209,398],[216,448],[223,472],[243,518],[272,546],[322,563],[368,565],[425,577]],16),
        ...[539,558,577].map(v=>line("stallPaving",[[272,v],[409,v+28]],2.15)),
        ...[[272,539],[409,567]].map(([u,v])=>line("stallPaving",[[u,v],[u,v+39]],2.3)),
        area("parkingPaving",[[554,461],[729,470],[812,507],[865,561],[824,661],[660,651],[529,592]],35,6),
        area("parkingPaving",[[463,-561],[586,-607],[721,-599],[803,-549],[790,-456],[632,-450],[495,-473]],35,7),
        line("streetPaving",[[87,385],[30,408],[-17,463],[56,508],[154,537],[235,558],[350,608],
          [425,656],[472,775],[475,1150]],24),
        line("streetPaving",[[374,-435],[410,-501],[470,-551],[568,-650],[714,-713],[861,-698],[1210,-755],[1515,-886]],26.3),
        line("streetPaving",[[770,453],[693,513],[659,582],[660,690],[721,785],[751,1130]],24.1),
        line("walkPaving",[[163,428],[199,463],[228,477]],8.4),
        ...wingDrives.flatMap(path=>[line("walkPaving",path,22),line("streetPaving",path,15.5)]),
        ...sides.flatMap(s=>[
          area("parkingPaving",reflect([[232,313],[328,277],[557,273],[620,310],[611,395],[513,423],[283,405],[230,369]],s),35,6),
          area("parkingPaving",reflect([[655,300],[725,275],[902,278],[970,306],[1001,366],[995,421],[753,413],[686,381]],s),35,6),
          line("streetPaving",reflect(lotDrive,s),15.5),
          ...[288,315,342,369,396,423,450,477,504,531,558,700,727,754,781,808,835,862,889,916].flatMap(u=>[
            line("stallPaving",reflect([[u,297],[u+9,318]],s),2.25),
            line("stallPaving",reflect([[u+6,369],[u+17,392]],s),2.15),
          ]),
          ...[ [315,393,14], [518,388,17], [682,400,13], [861,397,19], [960,395,16] ].flatMap(([u,v,r])=>[
            area("walkPaving",ellipse(u,s*v,r,10.5)),area("gardenGrass",ellipse(u,s*v,r-4,7.5)),
          ]),
          line("walkPaving",reflect([[209,162],[354,174],[539,170],[702,163],[870,165],[983,176],[1100,171],[1198,172],[1244,126]],s),10.5),
          line("gardenGrass",reflect([[252,171],[343,187],[519,185],[727,179],[896,171],[988,184]],s),8.4),
          line("walkPaving",reflect([[1000,115],[1050,90],[1085,88],[1177,89],[1226,78],[1257,42]],s),11.7),
          area("walkPaving",ellipse(277,s*246,17,9.5)),
        ]),
        area("lawnEdge",middleLawn),
        ...sides.flatMap(s=>gardenInsets.map(([a,b,w])=>area("lawn",reflect([
          [a,42],[a+27,w-19],[a+75,w],[b-44,w],[b-18,w-12],[b,44],[b-14,29],[a+14,29],
        ],s),35,6))),
        line("walkPaving",[[150,0],[248,0],[1008,0],[1044,0],[1283,0],[1610,0]],26.2),
        ...sides.map(s=>line("borderPaving",[[177,s*20],[1028,s*20]],3.3)),
        area("courtPaving",stationForecourt),
        area("walkPaving",ellipse(129,0,71,114)),
        ...sides.flatMap(s=>[line("borderPaving",reflect([[82,58],[100,113],[126,127],[158,132]],s),3.35),
          line("borderPaving",reflect([[70,46],[96,101],[120,112],[147,116]],s),3.32)]),
        ...drives.flatMap(path=>[line("walkPaving",path,31.7),line("streetPaving",path,23.3)]),
        ...tracks.map(path=>line("railGravel",path,10.6,24.5,4)),
        ...outsideDrives.map(([level,path])=>line("walkPaving",path,25,level,5.8)),
        ...outsideDrives.map(([level,path])=>line("streetPaving",path,19.6,level,5.4)),
        ...parkingEntries.map(path=>line("streetPaving",path,12.65)),
        line("walkPaving",[[67,0],[107,0]],18.5),line("walkPaving",[[154,0],[249,0]],18.5),
        ...[-15,-7.5,0,7.5,15].map(v=>line("walkPaving",[[109,v],[153,v]],2.15)),
        ...fountainPaving,
      ],
    },
    props:[
      run("分岐する線路と枕木",railParts,54,tracks,true),
      place("旅客ホームの待合ひさし",platformShelter,[[-35,-107,1.34,trackSide(platformPath[0],platformPath[1])],
        [-15,-193,1.11,trackSide(platformPath[3],platformPath[4])]]),
      place("銀色の旅客車両",railCar(true,"steel"),[
        carOnTrack(tracks[2],2,.92,1.69),carOnTrack(tracks[2],3,.58,1.68),
      ]),
      place("貨物列車のえんじ色の有蓋車",railCar(false,"clay"),[carOnTrack(tracks[5],3,.49,1.55),
        carOnTrack(tracks[0],2,.46,1.61),carOnTrack(tracks[0],2,.17,1.48)]),
      place("貨物列車の青灰色の有蓋車",railCar(false,"slate"),[carOnTrack(tracks[5],4,.22,1.43),
        carOnTrack(tracks[0],2,.73,1.46)]),
      place("操車場の信号",signal,[[-93,211,1.2],[-84,-119,1.1],[-34,-240,1.16],[81,-321,1.21],[112,-424,1.17]]),
      place("駅舎に続く業務棟",serviceBlock(16,8.5,13,false),[[9,-84,1.63,heading],[10,96,1.53,heading]]),
      place("車両基地の保守庫",serviceBlock(21,10,10,true),[[-181,125,1.39,heading+90],[65,381,1.64,heading+86]]),
      place("荷役場の上屋と搬入口",serviceBlock(18,8.6,10.7,true),[[139,-331,1.64,heading+145],[182,-392,1.71,heading+145]]),
      place("倉庫脇の配電棟",serviceBlock(10.8,8.9,8.5,false),[[187,-292,1.34,heading+90],[241,-504,1.77,heading-13],
        [275,-478,1.24,heading+6],[157,440,1.43,heading+75]]),
      place("荷役の木箱とパレット",cargo,[[116,-307,1.32,heading],[131,-364,1.16,heading+62],[151,-379,1.17,heading+72],
        [168,-413,1.14,heading+90],[69,353,1.25,heading+43],[96,368,1.14,heading+39]]),
      place("車寄せと駐車場の車",parked("iv"),[
        [169,-232,1.68,heading+30],[307,313,1.61,heading-60],[472,-302,1.63,heading-43],[502,-313,1.65,heading-43],
        [757,-308,1.49,heading-49],[813,382,1.57,heading+55],[943,-331,1.62,heading+20],[976,-378,1.66,heading-50],
        [269,488,1.67,heading+68],[307,498,1.58,heading+68],[425,582,1.59,heading+73],[643,578,1.63,heading-61],
        [690,-517,1.72,heading-48],[726,-514,1.64,heading-48],
      ]),
      place("駐車場の乗用車",parked("sea"),[
        [329,310,1.72,heading+62],[399,-299,1.61,heading-41],[532,-309,1.62,heading-43],[571,-381,1.65,heading+59],
        [467,376,1.56,heading+61],[784,-312,1.56,heading-47],[841,377,1.64,heading+55],[870,371,1.66,heading+59],
        [335,512,1.71,heading+69],[459,571,1.59,heading+77],[612,575,1.64,heading-60],[757,-515,1.64,heading-48],
      ]),
      place("車寄せの小型バス",shuttle,[[180,252,1.74,heading+80],[247,-325,1.72,heading-21]]),
      place("南駐車場で待機するスクールバス",schoolBus,[[317,553,2.13,heading+79],[378,580,2.06,heading+79]]),
      place("車寄せ北端と南端の駐輪場",bikeRack,[[276,-247,1.49,heading+86],[276,248,1.51,heading+86]]),
      place("街路と車寄せを縁取る並木",avenueTree,[
        [312,-251,1.53,33],[342,-257,1.31,71],[462,-247,1.51,162],[545,-248,1.42,293],[593,-244,1.35,20],
        [691,-235,1.56,58],[824,-247,1.62,198],[870,-259,1.42,308],[967,-261,1.44,274],
        [311,265,1.4,78],[443,260,1.31,52],[470,269,1.55,221],[579,270,1.39,270],
        [677,269,1.48,142],[709,262,1.54,322],[847,266,1.45,79],[960,259,1.33,33],[1018,267,1.41,92],
        [239,459,1.8,198],[254,471,1.62,276],[393,481,1.75,32],[492,473,1.63,271],
        [621,470,1.62,53],[738,485,1.78,33],[809,519,1.52,62],[823,537,1.69,103],
        [354,-434,1.68,290],[517,-459,1.79,76],[556,-466,1.62,318],[658,-471,1.84,280],
        [811,-462,1.56,224],[840,-461,1.65,22],
      ]),
      run("庭園の刈り込み",hedge,17.7,sides.flatMap(s=>[
        reflect([[307,238],[343,243],[371,244]],s),reflect([[454,244],[526,242],[595,243]],s),
        reflect([[637,243],[717,237],[783,235]],s),reflect([[822,240],[890,240],[953,246]],s),
        reflect([[1048,112],[1083,108],[1105,105]],s),reflect([[1166,105],[1189,114],[1197,131]],s),
        reflect([[242,486],[246,523],[249,548]],s),
      ])),
      place("広場の花壇",flowers,sides.flatMap(s=>[
        [280,s*237,1.34,heading+90],[409,s*244,1.39,heading+90],[609,s*237,1.48,heading+90],
        [802,s*238,1.34,heading+90],[966,s*260,1.42,heading+90],
        [1075,s*128,1.39,heading+90],[1110,s*123,1.41,heading+84],[1143,s*124,1.37,heading+96],[1166,s*132,1.41,heading+119],
      ])),
      place("石造の灯柱",pylon,[[1071,-71,1.64],[1071,71,1.64],[1135,-81,1.48],[1135,81,1.48],
        [1200,-78,1.34],[1200,78,1.34],[196,-228,1.55],[196,231,1.52],[664,-242,1.45],[665,244,1.4]]),
      {...place("ユニオン・ターミナルの段状の水盤",fountain,[[fountainCenter,0,fountainScale,heading]]),
        motion:{type:"waterfall",paths:waterPaths,width:.39}},
      {...place("水盤の丸い受け鉢",lowerBasin,[[fountainCenter,0,fountainScale,heading]]),
        motion:{type:"waterfall",paths:lowerFoam,width:.72}},
    ],
  });
})();
