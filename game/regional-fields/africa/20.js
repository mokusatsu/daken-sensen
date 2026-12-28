"use strict";

(()=>{
  const heading=battleArt.camera.heading,yaw=heading*Math.PI/180;
  const point=([u,v,...rest])=>[-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...rest];
  const strip=(material,points,width,level=35)=>({shape:"line",points:points.map(point),material,width,level,edge:1});
  const slab=(material,l,t,r,b,level=35)=>({shape:"area",points:[[l,t],[r,t],[r,b],[l,b]].map(point),material,edge:1,level});
  const b=(x,y,z,w,d,h,c)=>`b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${c}`;
  const e=(x,y,z,w,d,h,c)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${c}`;
  const l=(x,y,z,i,j,k,r,c)=>`l ${x} ${y} ${z} ${i} ${j} ${k} ${r} ${c}`;
  function gare(){
    const p=[b(0,-3,15,32,15,15,"iv"),b(0,-2,30,34,16,2,"red"),b(0,-3,33,32,14,1,"tan"),
      b(0,5,37,10,9,9,"clay"),b(0,5,47,11,10,1,"red"),b(0,6,49,9,8,1,"gold"),
      e(0,15,38,8,1,8,"deep"),e(0,16,38,5,1,5,"iv"),l(0,17,38,-3,17,40,1,"ink"),l(0,17,38,1,17,42,1,"ink"),
      b(0,15,1,31,4,1,"tan"),b(0,13,26,30,1,2,"gold")];
    for(const x of [-19,0,19]){
      p.push(e(x,13,14,9,1,10,"red"),b(x,13,8,9,1,7,"red"),e(x,14,14,7,1,8,"deep"),b(x,14,8,7,1,7,"ink"),
        b(x,15,14,7,1,1,"tan"),b(x,15,18,1,1,3,"tan"));
    }
    for(const x of [-30,-10,10,30])p.push(b(x,15,12,1,2,11,"iv"),b(x,15,22,2,2,1,"gold"),b(x,15,4,2,2,2,"clay"));
    for(const x of [-28,28])p.push(b(x,6,31,4,7,5,"iv"),b(x,6,37,5,8,1,"red"),b(x,14,32,2,1,2,"sky"));
    for(const y of [-13,-5,3])for(const side of [-1,1])p.push(b(32*side,y,16,1,2,7,"steel"),b(32*side,y,23,1,3,1,"red"));
    return p;
  }
  // 先頭車の丸い運転台と客車の貫通路。長手を線路方向に合わせる。
  function carriage(cab){
    const p=[b(0,0,5,32,10,4,"deep"),b(0,0,15,32,11,8,"iv"),b(0,0,23,32,10,2,"steel"),
      b(0,0,11,32,12,1,"moss"),b(0,0,9,32,12,1,"red"),b(0,0,16,32,12,3,"slate"),b(1,0,26,10,6,1,"ash")];
    for(const x of [-24,-17,-10,-3,4,11,18,25]){
      p.push(b(x,0,16,1,12,3,"iv"));
      if(x===-17||x===18)p.push(b(x,0,14,3,12,6,"sun"),b(x,0,17,2,13,2,"deep"));
    }
    if(cab)p.push(e(-27,0,13,8,11,10,"iv"),b(-33,0,16,2,9,4,"deep"),b(-34,0,10,1,8,1,"red"));
    else p.push(b(-33,0,13,1,8,8,"deep"));
    return p;
  }
  function arcade(stories){
    const p=[b(0,-3,stories*8,30,18,stories*8,"tan")];
    for(let i=0;i<stories;i++){
      const z=16*i;
      p.push(b(0,0,z+16,32,22,1,stories===3?"iv":"clay"));
      for(const x of [-22,-7,8,23])p.push(b(x,16,z+8,4,1,6,"deep"),b(x,-22,z+8,4,1,5,"steel"),b(x,-22,z+13,5,2,1,"iv"),b(x,21,z+5,7,1,1,"iv"));
      for(const x of [-30,-15,0,15,30])p.push(b(x,20,z+8,1,1,8,"iv"));
      for(const x of [-30,30])for(const y of [-14,-3,8])p.push(b(x,y,z+8,1,3,4,"steel"));
    }
    p.push(b(-15,-5,stories*16+4,9,7,3,"iv"),e(18,6,stories*16+5,4,4,5,"slate"));
    return p;
  }
  function carRapide(){
    const p=[b(0,0,10,22,10,7,"sky"),b(0,0,18,22,10,5,"gold"),b(0,0,17,22,11,3,"deep"),
      b(0,0,23,23,11,1,"iv"),b(0,0,11,23,11,1,"red"),b(-18,0,9,9,10,4,"sun")];
    for(const x of [-16,-8,0,8,16])p.push(b(x,0,17,1,11,3,"iv"));
    for(const x of [-15,15])for(const y of [-10,10])p.push(e(x,y,5,5,2,5,"ink"),e(x,y,5,2,3,2,"steel"));
    return p;
  }
  const umbrella=[l(0,0,0,-2,0,25,3,"wood"),l(-2,0,16,14,3,29,2,"wood"),l(0,0,12,-17,-4,24,2,"wood"),
    e(-16,-3,28,17,14,9,"moss"),e(14,3,32,18,17,10,"moss"),e(-4,-4,37,20,16,9,"lime")];
  const shelter=[b(0,0,27,34,16,2,"ash"),b(0,0,24,33,15,1,"moss"),b(0,0,3,19,3,2,"tea"),
    ...[-26,26].flatMap(x=>[b(x,0,13,1,2,13,"steel"),l(x,0,16,x,12,25,1,"slate"),l(x,0,16,x,-12,25,1,"slate")])];
  const taxi=[b(0,0,6,15,7,4,"gold"),b(1,0,12,9,7,3,"deep"),b(2,0,16,8,7,1,"ink"),
    ...[-10,10].flatMap(x=>[-7,7].map(y=>e(x,y,4,3,2,3,"ink")))];
  const features=[
    slab("paving",-125,-226,1220,246),slab("plaza",36,-188,550,196),
    strip("border",[[65,-168],[467,-168],[530,-105],[530,107],[467,168],[65,168]],7),
    strip("border",[[66,-87],[406,-87],[478,0],[406,87],[66,87]],4),
    strip("road",[[741,-648],[741,824]],48),strip("road",[[-220,266],[654,266],[741,220],[892,267],[1397,267]],32),
    slab("median",732,-700,748,700),slab("paving",691,206,791,248),
    slab("platform",-54,-484,1290,-218,42),slab("platform",180,-679,1300,-581,42),
    slab("apron",14,307,634,440,39),slab("garden",24,319,607,381,42),
    slab("road",-96,467,1352,536),slab("paving",-119,539,1330,812,44),
    slab("garden",819,319,1178,436,42),slab("garden",1010,-166,1088,216,39)
  ];
  for(const v of [-313,-425,-539]){
    features.push(slab("ballast",28,v-31,1350,v+31,35));
    for(let u=40;u<1280;u+=16)features.push(slab("sleeper",u,v-20,u+6,v+20,35));
    for(const d of [-13,13])features.push(slab("rail",28,v+d-2,1320,v+d+2,38.5));
  }
  for(let i=0;i<8;i++)features.push(slab("stripe",681+i*16,102,689+i*16,143));
  for(let u=20;u<1160;u+=64)features.push(slab("stripe",u,499,u+31,504));
  const prop=(label,parts,places)=>({label,parts,at:places.map(point)});
  const along=heading+90;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:20,key:"senegal",place:"セネガル",name:"ダカール駅の時計と駅前広場",
    site:"ダカール・プラトー地区、ティライユール広場と鉄道の起点",
    landmark:"白と赤の三連アーチ、中央の時計、近郊鉄道のホームと並木",
    description:"時計の下に三つのアーチが並ぶダカール駅。広場の奥には停車中の近郊列車とホームが延びる。手前の並木道には色鮮やかな乗合バスと黄色いタクシーが客を待つ。",
    sources:[
      ["Au Sénégal｜ダカール駅とTERの路線","https://au-senegal.com/le-chemin-de-fer-et-le-ter%2C345"],
      ["Eiffage｜駅舎の正面と広場","https://www.eiffage.com/files/live/sites/eiffagev2/files/Finance/R%C3%A9sultats/2026/Eiffage-2025-R%C3%A9sultats.pdf#page=24"],
      ["OpenStreetMap｜ダカール駅周辺","https://www.openstreetmap.org/#map=17/14.6766/-17.4331"]
    ],
    terrain:{type:"town",base:"land",path:"paving",features,
      walkableMaterials:["ground","paving","plaza","border","road","median","stripe"],
      colors:{ground:"#bea984",paving:"#c2b9a4",plaza:"#d6be98",border:"#af906f",road:"#888784",stripe:"#d9d5b9",
        garden:"#92a463",median:"#baa98a",ballast:"#8c8076",rail:"#56545b",sleeper:"#66544a",platform:"#b7ae99",apron:"#ae9a81",rock:"#8b796d",water:"#708f96",path:"#bbaa91"}},
    fort:gare(),fortScale:1.83,
    props:[
      prop("線路の車止め",[b(0,0,6,4,19,6,"deep"),b(0,0,13,5,20,2,"red"),b(0,0,16,4,9,1,"iv")],[[38,-313,1,along],[38,-425,1,along],[38,-539,1,along]]),prop("駅の大屋根",shelter,[[92,-244,1.06,along],[196,-249,1.09,along],[273,-249,1.09,along],[350,-249,1.09,along],[750,-365,1.16,along],[831,-365,1.16,along],[912,-365,1.16,along]]),
      prop("近郊電車の運転台",carriage(true),[[416,-313,1.28,along],[832,-539,1.28,along]]),
      prop("連結した客車",carriage(false),[[503,-313,1.28,along],[590,-313,1.28,along],[677,-313,1.28,along],[919,-539,1.28,along],[1006,-539,1.28,along]]),
      prop("街路樹の木陰",umbrella,[[482,-241,.86,heading],[579,-246,.91,along],[427,-366,.88,along],[542,-363,.98,heading],[114,-367,1.06,heading],[186,-367,.85,along],[260,-368,1.06,heading],[965,-249,1,heading],
        [63,350,1.17,heading],[158,345,1.05,along],[231,355,1.22,heading],[342,349,1,along],[420,351,1.12,heading],[551,350,1.17,heading],
        [865,365,1.24,along],[944,383,1.14,heading],[1025,348,1.02,heading],[1058,-120,1,along],[1054,-25,1.12,heading],[1047,139,1.09,along],
        [98,712,1.34,heading],[183,708,1.15,along],[514,730,1.2,heading],[766,558,.82,along],[59,599,1.25,heading],[398,628,1.22,along],[687,647,1.26,heading]]),
      prop("乗合バス",carRapide(),[[95,415,1.09,along],[270,414,1,along],[348,414,1,along],[997,413,1.08,along]]),
      prop("タクシー乗り場",taxi,[[466,421,1.12,along],[516,421,1.12,along],[566,421,1.12,along],[702,371,1.09,heading],[702,445,1.08,heading]]),
      prop("バルコニーの角館",arcade(3),[[251,710,1.30,along],[151,598,1.46,along],[532,604,1.54,along],[1153,-48,1.42,heading],[1174,165,1.53,heading],[824,612,1.36,along]]),
      prop("低層商店",arcade(2),[[637,581,1.18,along],[267,588,1.39,along],[1127,-179,1.35,heading],[1164,65,1.39,heading],[336,719,1.25,heading],[15,675,1.3,along]])
    ]
  },49));
})();
