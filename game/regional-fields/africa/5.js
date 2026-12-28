"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sine=Math.sin(yaw), cosine=Math.cos(yaw), fortScale=1.55;
  const field=([u,v,...rest])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,...rest];
  const rect=(material,u0,v0,u1,v1,level=35,edge=3)=>({shape:"area",material,points:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(field),level,edge});
  const patch=(material,points,level=35,edge=3)=>({shape:"area",material,points:points.map(field),level,edge});
  const line=(material,points,width,edge=3,level=35)=>({shape:"line",material,points:points.map(field),width,edge,level});
  const prop=(label,parts,at)=>({label,parts,at:at.map(field)});
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;

  // 東の供物礼拝堂。奥の祭室と前庭を囲む低い壁を、正面の双塔門で結ぶ。
  function offeringChapel(){
    const p=[box(0,0,2,32,32,2,"tea"),box(0,0,4,30,31,1,"tan"),
      box(0,-19,16,19,13,12,"clay"),box(0,-19,29,21,14,2,"tea"),
      box(0,-19,32,22,15,1,"tan"),box(0,-5,14,6,1,10,"deep"),
      box(0,21,15,10,6,12,"wood"),box(0,28,13,8,1,12,"ink"),
      box(0,22,27,12,8,2,"tan"),oval(0,30,27,3,1,3,"red"),
      box(0,31,2,10,3,2,"iv")];
    for(const side of [-1,1]){
      p.push(box(side*25,-6,10,3,21,7,"tea"),box(side*25,-6,18,4,22,1,"tan"));
      const x=side*20;
      for(let j=0;j<18;j++)p.push(box(x,21,5+j*2,12-j*.16,10-j*.16,1.1,j%5===0?"tea":"clay"));
      p.push(box(x,21,42,11,9,2,"tea"),box(x,21,45,12,10,1,"tan"),
        box(x,30,23,6,1,12,"tea"),oval(x,32,29,2,1,3,"tan"),
        rod(x,32,26,x,32,18,2,"tan"),rod(x-4,32,12,x,32,19,1,"tan"),
        rod(x+3,32,12,x,32,19,1,"tan"),rod(x-4,32,25,x+4,32,22,1,"tan"));
    }
    return p;
  }
  // 王墓群の遠景は、それぞれ傾きと礼拝堂を変えた低い三基に分ける。
  const queenPyramid=[
    box(0,0,2,18,16,2,"deep"),box(0,0,5,17,15,1.6,"clay"),
    ...Array.from({length:13},(_,i)=>box(-2+i*.17,-1,7+i*1.78,16-i*.98,14-i*.91,1,"tan",.35)),
    box(0,16,6,9,4,6,"tea"),box(0,20,7,3,1,5,"ink"),oval(0,20,11,3,1,2,"ink"),
  ];
  const brokenPyramid=[
    box(0,0,2,23,17,2,"deep"),box(0,0,5,21,16,1.7,"clay"),
    ...Array.from({length:11},(_,i)=>box(-4+i*.33,1,7+i*1.62,20-i*1.32,15-i*.98,1,"tea",.42)),
    oval(12,-2,13,8,7,7,"tan"),box(-9,13,7,9,4,6,"clay"),box(-9,17,7,2,1,5,"ink"),
  ];
  // 北墓地の列に立つ、頂部を失った中型墓。主塔の複製に見えないよう、片側の礼拝堂を低く潰す。
  const truncatedPyramid=[
    box(0,0,2,19,15,2,"deep"),box(0,0,5,18,14,1.5,"clay"),
    ...Array.from({length:9},(_,i)=>box(1-i*.18,-2,7+i*2,17-i*1.18,13-i*.94,1.2,i%3?"tan":"tea",.35)),
    box(-3,-2,26,8,6,2,"ash"),oval(7,3,19,7,6,5,"clay"),box(0,16,7,10,4,5,"tea"),box(0,20,7,3,1,4,"ink"),
  ];
  // 風で削れた小型墓は、横倒しのブロックと片側に残る斜面で構成する。
  const fallenPyramid=[
    box(0,0,2,21,15,2,"deep"),box(-5,1,5,18,14,2,"clay"),box(-9,0,9,15,12,2,"tea"),
    box(-13,1,13,10,9,2,"tan"),oval(9,-4,6,10,8,5,"clay"),oval(16,2,8,9,7,6,"tea"),
    box(2,13,6,10,4,5,"ash"),box(2,17,6,3,1,4,"ink"),box(-19,-5,4,4,6,3,"tan"),
  ];
  // 礼拝堂に続く低い石囲い。墓群の手前では線ではなく面を持つ区画として置く。
  const tombEnclosure=[
    box(0,0,2,31,22,2,"ash"),box(0,0,5,29,20,1.4,"tan"),
    box(-24,-12,10,5,7,6,"clay"),box(-14,-12,10,5,7,6,"tea"),box(20,-11,9,7,8,5,"clay"),
    box(-23,14,7,5,6,4,"tea"),box(22,13,7,6,7,4,"tan"),box(0,15,6,11,4,4,"clay"),box(0,19,7,4,1,4,"ink"),
    box(-8,3,8,8,8,3,"clay"),box(10,4,7,7,7,2,"tea"),oval(-3,-4,8,7,6,3,"tan"),
  ];
  const pyramidTailings=[
    oval(-19,-2,3,14,9,3,"clay"),oval(-5,4,4,12,10,4,"tan"),oval(12,-2,5,13,8,5,"tea"),
    box(1,0,7,25,12,2,"ash",2),box(-17,8,10,5,5,3,"clay"),box(18,-7,8,6,5,3,"tan"),
  ];
  const chapelRuin=[
    box(0,0,3,19,14,3,"clay"),box(-9,2,9,9,11,4,"tea"),box(8,-3,8,8,10,3,"tan"),
    box(-5,5,14,11,8,2,"ash"),box(3,9,11,3,1,7,"deep"),
    ...[-15,-7,1,11,17].map((x,i)=>box(x,-10+(i%2)*5,6+i%3,3,4,3,"clay")),
  ];
  const acacia=[
    rod(0,0,0,2,1,22,2.4,"wood"),rod(2,1,15,-14,4,29,1.45,"tea"),rod(2,1,15,18,-4,28,1.5,"wood"),
    oval(-13,4,27,18,12,7,"moss"),oval(14,-4,28,19,13,8,"lime"),oval(1,2,35,16,11,7,"moss"),
  ];
  const dryScrub=[oval(-6,1,4,9,8,4,"moss"),oval(6,-2,5,8,7,4,"tea"),rod(0,0,0,1,1,8,1.1,"wood")];
  const offeringStone=[
    box(0,0,3,7,5,3,"ash"),box(0,-1,8,5,4,2,"tan"),box(-2,1,12,2,1.5,4,"tea"),box(2,-1,11,2,1.5,3,"clay"),
  ];
  const sandstoneSpill=[
    oval(-11,-3,3,11,8,3,"clay"),oval(3,3,4,10,8,4,"tan"),oval(13,-2,5,8,6,5,"tea"),box(0,1,7,20,11,2,"ash",2),
  ];
  const duneForm=(shape,u,v,w,d,h,mat)=>{const [side,depth]=field([u,v]);return [shape,side,depth,w,d,h,mat];};
  const processional=[[ -310,9],[-87,5],[106,-10],[289,-3],[468,9],[623,2],[808,-11],[1016,-4],[1320,10]];
  const royal=[
    box(0,0,2,17,17,2,"tea"),...Array.from({length:23},(_,j)=>box(0,-2,j*2+5,16-j*.64,16-j*.64,1,j<5?"tea":"clay")),
    box(0,19,7,10,6,7,"tan"),box(0,25,6,3,1,6,"wood"),box(0,19,15,11,7,1,"iv")];
  const blackRock=[box(-9,-4,5,18,9,6,"wood",4),box(7,2,7,15,10,8,"tea",3),
    box(15,6,13,10,7,4,"tan",2),oval(-20,5,4,10,7,4,"slate")];
  // 墓域の東を +v に取り、北の段丘では各礼拝堂から手前の参道へ下りる。
  // 南の墓域は同じ方位のまま、石囲いの開口を横切る別の小径へ出る。
  const north=[[239,-304],[339,-304],[439,-304],[580,-349],[683,-349],[792,-349],[895,-349],[1000,-349],[1100,-349]];
  const south=[[194,330],[420,451],[663,410],[906,310],[1089,256]];
  const east=heading+90;
  const terrain={
    type:"desert",base:"land",path:"sand",
    walkableMaterials:["ground","processional","packed","gravel","wadiSilt","sand","duneFoot","cemeteryApron","chapelYard"],
    colors:{ground:"#c59d6e",processional:"#d7b782",packed:"#c9a574",gravel:"#9f835f",wadiSilt:"#b79872",sand:"#dfc08c",duneFoot:"#c6a06f",cemeteryApron:"#b9986d",chapelYard:"#cbae7a",rock:"#826b52",sky:"#a9b2a0",path:"#d5b57f",water:"#6d9296"},
    forms:[
      duneForm("ridge",379,-513,330,152,47,"gravel"),duneForm("ridge",1077,-419,381,120,37,"sand"),
      duneForm("ridge",572,674,349,159,39,"gravel"),duneForm("hill",-117,328,189,197,32,"sand"),
    ],
    features:[
      patch("packed",[[-251,-121],[43,-187],[383,-209],[612,-71],[811,-87],[1293,-182],[1182,145],[681,76],[287,166],[-213,97]]),
      line("processional",processional,26,9),
      line("wadiSilt",[[-200,173],[26,131],[194,105],[371,120],[553,68],[700,110],[984,90],[1278,6]],40,17),
      line("sand",[[157,218],[357,156],[482,128],[588,52],[723,10],[867,-149],[931,-213]],17,9),
      patch("gravel",[[121,-274],[343,-305],[436,-491],[668,-590],[949,-516],[1145,-397],[958,-270],[842,-236],[526,-218],[219,-198]],46,25),
      patch("cemeteryApron",[[323,-279],[475,-348],[500,-451],[662,-504],[825,-428],[1012,-341],[924,-271],[648,-263],[447,-238]],58,16),
      line("chapelYard",[[88,-220],[458,-220],[567,-264],[1146,-264]],14,3,62),
      ...north.map(([u,v])=>line("sand",[[u,v+22],[u,v+85]],9,2,64)),
      patch("duneFoot",[[-82,279],[116,249],[219,270],[340,283],[528,302],[769,271],[946,289],[1257,338],[1281,547],[685,711],[339,673],[88,506]],42,29),
      line("gravel",[[78,508],[249,540],[386,614],[483,605],[671,523],[745,434],[992,411],[1137,524]],81,32,57),
      line("sand",[[90,427],[226,408],[306,353],[430,379],[522,437],[715,368],[902,344],[1123,382]],29,14,42),
      ...south.flatMap(([u,v])=>[
        rect("chapelYard",u-48,v-44,u+48,v+50,56,3),
        line("gravel",[[u-19,v+50],[u-48,v+50],[u-48,v-44],[u+48,v-44],[u+48,v+50],[u+19,v+50]],5,1,60),
        line("sand",[[u,v+28],[u,v+82]],10,2,63)
      ]),
      line("chapelYard",south.map(([u,v])=>[u,v+82]),13,2,62)
    ],
  };

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:5,key:"sudan",place:"スーダン",
    name:"メロエ王墓群、クシュのピラミッドと砂の行列路",
    site:"バガラウィヤ北墓地の王墓群、供物礼拝堂と王都東側の乾いた砂礫地",
    landmark:"東側の供物礼拝堂と双塔門、背後の急角度のヌビア式ピラミッド、風で埋まりかける砂岩の墓域",
    description:"クシュの王墓に付く東側の礼拝堂から、砂礫の平原へ出る。北の尾根には急な斜面を持つ王墓が並び、南には崩れた礼拝堂と低い石囲いが残る。墓域の間隔を縮め、乾いた川筋に沿って砂の道を広げた。",
    sources:[
      ["国連スーダン｜三つの墓域と東面の砂岩礼拝堂","https://sudan.un.org/sites/default/files/2019-10/180520_WH%20sites%20Final%20en_0.pdf#page=31"],
      ["UNESCO｜メロエ島の考古遺跡群、ピラミッド・宮殿・水管理施設","https://whc.unesco.org/en/list/1336"],
      ["スーダン文化情報省｜王都東4kmの王族墓地とメロエのピラミッド","https://mociat.gov.sd/en/archaeological-sites/"],
      ["ドイツ考古学研究所｜メロエ王墓群の砂岩ピラミッドと供物礼拝堂","https://www.dainst.org/en/research/projects/noslug/3877"],
      ["UNESCO推薦書｜王墓群と構成要素の位置関係","https://whc.unesco.org/document/116986#page=16"],
    ],
    terrain,fort:offeringChapel(),fortScale,
    props:[
      prop("急勾配の王墓と東礼拝堂",royal,[[...north[1],1.59,east],[...north[3],1.71,east],[792,-481,1.88,east],[...north[8],1.65,east],[308,485,1.64,east]]),
      prop("王妃の墓",queenPyramid,[[...north[0],1.58,east],[...north[4],1.56,east],[...north[6],1.63,east],[548,552,1.7,east]]),
      prop("崩れた王墓の斜面",brokenPyramid,[[439,-415,1.6,east],[898,-476,1.55,east],[832,476,1.65,east]]),
      prop("頂部を失った王墓",truncatedPyramid,[[...north[2],1.61,east],[580,-479,1.83,east],[...north[7],1.47,east],[146,481,1.6,east]]),
      prop("風で崩れた墓",fallenPyramid,[[324,322,1.32,east],[521,-284,1.16,east],[...north[5],1.27,east],[994,-473,1.56,east],[1105,431,1.75,east]]),
      prop("供物礼拝堂跡",chapelRuin,[[92,-300,1.68,east],[680,-463,1.22,east],[...south[3],1.42,east],[...south[4],1.67,east]]),
      prop("墓の石囲い",tombEnclosure,[[...south[0],1.56,east],[...south[1],1.61,east],[...south[2],1.43,east]]),
      prop("砂岩片",sandstoneSpill,[[47,282,1.42,heading+48],[1289,291,1.51,heading-25],[936,-232,1.38,heading+25]]),
      prop("崩落した砂岩",pyramidTailings,[[455,289,1.43,heading+3],[657,260,1.25,heading+25],[1203,-208,1.48,heading]]),
      prop("石の供物台",offeringStone,[[194,376,1.32,east],[420,498,1.25,east],[663,456,1.24,east]]),
      prop("岩棚",blackRock,[[40,439,1.68,heading-28],[463,611,1.85,heading+34],[611,648,1.5,heading+22],[712,575,1.66,heading+59],[989,504,1.54,heading-10],[1165,96,1.5,heading+7],[1233,-64,1.77,heading],[1107,-523,1.56,heading]]),
      prop("アカシア",acacia,[[-122,157,1.42,heading+14],[92,367,1.19,heading+12],[552,391,1.29,heading-18],[1225,206,1.55,heading-26],[1115,-161,1.21,heading]]),
      prop("礫原の灌木",dryScrub,[[-78,242,1.24,heading],[125,234,1.15,heading-7],[235,466,1.57,heading],[523,336,1.46,heading+11],[812,302,1.49,heading],[1282,154,1.57,heading],[1138,-73,1.33,heading+33],[812,564,1.53,heading],[1157,-230,1.16,heading]]),
    ],
  },63));
})();
