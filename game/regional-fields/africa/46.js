"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box,oval,rod,taper}=fieldShapes;
  const {noise}=createFieldTerrainGrid();

  // 切り残した岩の四隅を深くえぐり、屋根の十字を三段で彫り分ける。
  function bieteGiyorgis(){
    const p=[box(0,0,2,35,34,2,"wood",2),box(0,-31,11,33,3,10,"tea"),
      box(-32,-5,7,3,26,7,"tea"),box(32,-8,10,3,23,10,"tea")];
    for(const [z,w,l,h,color] of [[6,12,29,2,"tan"],[23,9,27,16,"clay"],[21,10,28,1,"tea"],
      [37,10,28,1,"tan"],[40,10,29,2,"wood"],[43,8,27,1,"apr"],[45,5,23,1,"tea"],[46,3,20,1,"tan"]]){
      p.push(box(0,0,z,l,w,h,color),box(0,0,z,w,l,h,color));
    }
    for(const a of [-5,0,5])p.push(box(-27,a,30,1,1,4,"deep"),box(a,27,30,1,1,4,"deep"));
    for(const a of [14,22,-14,-22])p.push(box(-9,a,29,1,2,5,"wood"),box(a,9,29,2,1,5,"deep"));
    p.push(box(0,28,13,5,1,9,"deep"),box(0,31,3,8,3,3,"tan"));
    return p;
  }

  const fort=bieteGiyorgis(),fortScale=1.65;
  const rockCut=[box(0,0,4,36,23,4,"slate",2),box(0,-3,17,33,21,14,"clay",2),
    box(0,19,16,29,2,14,"tea"),box(0,21,12,8,1,10,"deep"),oval(0,22,22,8,1,7,"deep"),
    rod(-23,20,5,-23,20,27,1.5,"slate"),rod(23,20,5,23,20,27,1.5,"slate"),
    rod(-12,20,29,-12,20,38,1.4,"deep"),rod(12,20,29,12,20,38,1.4,"deep")];
  // 谷側からは岩盤の裏壁と、上部に掘った細い採光窓が見える。
  rockCut.push(box(0,-24,27,32,2,2,"tea"),box(0,-24,10,32,2,2,"tea"));
  for(const x of [-20,0,20])rockCut.push(box(x,-25,19,3,1,5,"deep"));
  const nicheChapel=[box(0,0,3,27,19,3,"slate",2),box(0,1,13,23,16,11,"tea",2),
    taper(0,-2,23,16,24,6,1,"clay"),box(0,17,11,7,1,8,"deep"),oval(0,18,18,7,1,6,"deep"),
    rod(-16,16,4,-16,16,22,1.3,"apr"),rod(16,16,4,16,16,22,1.3,"apr")];
  const tallTukul=[oval(0,0,3,20,18,3,"slate"),oval(0,0,15,17,16,13,"clay"),
    oval(0,14,14,7,1,8,"deep"),taper(0,-1,27,20,21,3,1,"gold"),rod(-10,12,4,-10,12,22,1.2,"tea"),rod(10,12,4,10,12,22,1.2,"tea")];
  const lowTukul=[oval(0,0,3,19,16,3,"slate"),oval(0,0,11,17,15,8,"tea"),
    taper(0,-2,19,16,20,3,1,"gold"),box(0,13,8,6,1,6,"deep"),rod(-11,11,4,-11,11,15,1,"clay"),rod(11,11,4,11,11,15,1,"clay")];
  const tuffLedge=[oval(-17,-4,5,21,16,6,"slate"),oval(8,3,10,26,17,10,"tea"),oval(19,-7,17,15,13,11,"clay"),
    oval(-12,8,19,18,14,10,"apr"),rod(-29,8,25,28,-7,30,1.2,"deep")];
  const steppedWall=[box(0,0,4,33,7,4,"slate",1),box(0,-2,10,31,6,3,"tea",1),box(0,-4,15,27,5,3,"clay",1),
    rod(-30,4,18,30,4,18,1,"deep"),rod(-25,5,21,25,5,21,1,"apr")];
  const highlandTree=[rod(0,0,0,1,0,29,2.4,"wood"),rod(1,0,17,-14,6,39,1.7,"wood"),rod(1,0,18,16,-4,36,1.8,"tea"),
    oval(-14,5,39,17,13,8,"moss"),oval(14,-3,38,18,14,8,"moss"),oval(1,2,48,20,16,9,"lime")];
  const aloe=[rod(0,0,2,0,0,26,1.4,"wood"),rod(0,0,15,-17,5,25,2,"moss"),rod(0,0,15,18,-6,25,2,"moss"),
    rod(0,0,15,-7,-15,24,1.7,"lime"),rod(0,0,15,9,15,24,1.7,"moss"),oval(0,0,5,12,10,4,"tea"),oval(0,0,29,2,2,4,"red")];
  const processionalShade=[rod(-18,0,0,-18,0,21,1.3,"wood"),rod(18,0,0,18,0,21,1.3,"wood"),
    rod(-18,-12,21,18,-12,21,1.2,"wood"),rod(-18,12,21,18,12,21,1.2,"wood"),
    taper(0,0,21,5,27,22,1,"gold"),box(0,0,5,15,9,2,"clay")];
  const carvedPost=[box(0,0,11,5,5,11,"clay",1),box(0,0,23,8,7,2,"apr"),rod(0,0,24,0,0,37,1.2,"wood"),
    rod(-9,0,31,9,0,31,1,"wood"),oval(0,0,5,10,8,3,"slate")];

  const colors={tuff:"#b76a50",redstone:"#d08b62",scoria:"#915649",basalt:"#63605a",deep:"#403d45",clay:"#9f6f54",
    heather:"#9ca35b",grass:"#b6b56c",moss:"#617a4c",olive:"#7f8c55",lime:"#9cae63",straw:"#d0ad6a",path:"#d49668",dust:"#c7815d",drain:"#765257",shade:"#53624a",wood:"#705747",gold:"#c99b58",red:"#c96a52"};
  const ridge=fieldStreet(410,-311,4),valley=fieldStreet(477,429,6);
  const eastern=fieldStreet(998,-260,78);
  function sample(u,v){
    const broad=noise(u/127,v/109),fine=noise(u/19,v/23);
    const pit=Math.max(Math.abs(u+29)-95,Math.abs(v)-90);
    if(pit<116){
      if(pit<14||u>23&&Math.abs(v)<36+u*.32)return {z:0,material:pit<0?"scoria":"dust"};
      if(pit<42)return {z:0,material:fine>.43?"drain":"clay"};
      const bank=Math.min(1,(116-pit)/34,Math.max(0,(-26-u)/63));
      return {z:3.5*Math.floor(bank*(11+broad*6)),material:fine>.65?"redstone":"tuff"};
    }
    const rim=Math.max(-v-337+46*Math.sin(u/81)+31*broad,v-455+43*Math.cos(u/96),-u+108+25*Math.sin(v/77),u-1102+31*Math.cos(v/88));
    const cutA=Math.abs(v+98*Math.sin((u-102)/171)-42*Math.cos(u/54));
    const cutB=Math.abs(u-688-.32*v+37*Math.sin(v/83));
    const pilgrimage=Math.abs(v-118*Math.sin((u-251)/185)-17*Math.cos(u/57));
    const patio=Math.min(Math.hypot((u-164)/1.15,(v+381)*1.23),Math.hypot((u-981)/1.18,(v-471)*1.19),Math.hypot((u-1115)/1.12,(v+196)*1.35));
    let z=0,material=fine>.71?"grass":fine>.39?"heather":"tuff";
    if(patio<201){z=0;material=patio<86?"basalt":patio<132?"scoria":broad>.57?"moss":"redstone";}
    if(rim>104){z=Math.max(z,Math.floor((rim-104+20*broad)/43)*7);material=broad>.62?"shade":"scoria";}
    if(cutA<16||cutB<13)material=cutA<7||cutB<6?"drain":"basalt";
    if(pilgrimage<28)material=pilgrimage<12?"path":fine>.48?"dust":"clay";
    if(Math.abs(u-491-.18*v+25*Math.sin(v/61))<8&&v>214&&v<544)material="path";
    if(rim<104&&patio>206&&broad>.68)material="grass";
    // 岩盤を掘った中庭を細い巡礼路でつなぐ。
    for(const [route,lo,hi,sign] of [[ridge,-531,537,-1],[valley,-537,579,1],[eastern,-165,165,-1]]){
      const x=route.along(u,v),y=route.across(u,v)*sign;
      if(x<lo||x>hi||y< -25||y>159)continue;
      if(y<18)return {z:0,material:y< -12?"scoria":"path"};
      if(y<137)return {z:0,material:y>127?"scoria":fine>.7?"dust":"redstone"};
      return {z:7,material:"tuff"};
    }
    return {z,material};
  }
  const terrain={base:"land",color:colors.tuff,colors,features:[],sample,
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,18,[.72,.84,.93,1,1.08,1.16,1.25]);}};

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:46,key:"ethiopia",place:"エチオピア",name:"ラリベラ、岩窟教会と赤い凝灰岩の巡礼路",
    site:"エチオピア北部ラリベラ。岩を掘り下げた中世の教会群と、周囲のラスタの円い石造家屋",
    landmark:"十字形の屋根を持つ聖ギオルギス教会、掘り残した岩盤の礼拝堂、円い石の家と高原の小道",
    description:"ラリベラでは岩の地面を掘り下げ、その中に教会を残した。十字形の屋根を見下ろす小道の先には、丸い石の家と草葺きの屋根が並ぶ。",
    sources:[
      ["UNESCO｜ラリベラの11の岩窟教会と円いラスタの家","https://whc.unesco.org/en/list/18/"],
      ["UNESCO｜赤い火山岩から掘られた教会、通路・洞窟・地下墓所","https://whc.unesco.org/en/activities/160/"],
      ["OpenStreetMap｜ラリベラの教会群と周辺の地形","https://www.openstreetmap.org/#map=16/12.031/39.042"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.shade,art.camera.pitch);
      model("biete-giyorgis",fort);
      const place=(label,parts,points)=>{model(label,parts);for(const [u,v,s,a=0] of points)scene.place(label,u,v,s,heading+a);};
      place("掘り下げた礼拝堂",rockCut,[ridge.lot(-450,-78,1.34),ridge.lot(-180,-83,1.38),ridge.lot(142,-80,1.44),ridge.lot(441,-75,1.36),eastern.lot(37,-80,1.38),
        valley.lot(-386,80,1.35),valley.lot(-110,80,1.4),valley.lot(248,76,1.39),valley.lot(517,78,1.33)]);
      place("小さな岩窟",nicheChapel,[ridge.lot(-305,-69,1.22),ridge.lot(-24,-65,1.21),ridge.lot(323,-69,1.19),valley.lot(-249,73,1.25),valley.lot(111,71,1.26)]);
      place("二階の円い石の家",tallTukul,[ridge.lot(243,-90,1.22),eastern.lot(-92,-58,1.3),valley.lot(370,68,1.28),valley.lot(-489,59,1.22)]);
      place("低い草葺きの家",lowTukul,[ridge.lot(-366,-75,1.16),valley.lot(19,64,1.18),valley.lot(439,96,1.12)]);
      place("凝灰岩の露頭",tuffLedge,[[-132,-373,1.53,9],[91,-502,1.42,33],[706,-511,1.52,71],[1039,-450,1.43,111],[1219,70,1.53,141],[924,678,1.48,128],[497,711,1.43,89],[14,611,1.53,37]]);
      place("石積みの段",steppedWall,[ridge.lot(-171,-126,1.21),ridge.lot(151,-129,1.26),valley.lot(240,125,1.19),valley.lot(-118,127,1.22)]);
      place("高原の木",highlandTree,[[-96,-264,1.31,15],[311,-487,1.22,52],[457,-454,1.36,86],[958,-208,1.16,122],[1210,246,1.32,152],[1096,510,1.22,143],[674,690,1.31,106],[184,678,1.27,36],[-103,262,1.35,8]]);
      place("岩陰のアロエ",aloe,[[91,-261,1.16,38],[352,-263,1.25,82],[888,-223,1.2,108],[1116,321,1.23,143],[804,611,1.17,131],[510,632,1.27,83],[-73,172,1.24,7]]);
      place("草葺きの休み所",processionalShade,[[333,631,1.23,-84],[1068,655,1.3,-84],[91,-524,1.2,94]]);
      place("木の十字標",carvedPost,[[148,604,1.14,52],[458,-556,1.18,91],[1084,406,1.21,-84],[118,403,1.14,24]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"biete-giyorgis",x,y,k*fortScale);}};
    }
  },60));
})();
