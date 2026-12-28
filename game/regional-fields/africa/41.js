"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box:b,oval:e,rod:r,taper:t}=fieldShapes;

  // 石造の塔身を太く、灯室を細く積み、入口をローカル +Y 側へ開く。
  function secondoLidoLighthouse(){
    const p=[e(0,0,3,35,30,3,"slate"),b(0,-3,9,31,27,10,"ash"),b(0,-3,19,28,24,12,"iv"),
      t(0,-3,30,19,22,17,1,"ash"),b(0,19,11,10,2,10,"deep"),e(0,21,19,10,2,7,"deep"),
      b(0,23,4,16,6,2,"tan"),b(-12,17,19,3,1,11,"sea"),b(12,17,19,3,1,11,"sea"),
      b(-14,-5,30,3,4,18,"iv"),b(14,-5,30,3,4,18,"iv"),t(0,-3,47,12,16,5,1,"slate"),
      b(0,-3,52,13,14,6,"ink"),b(0,-3,57,10,11,6,"sea"),e(0,7,59,8,6,4,"sun"),b(0,-3,63,13,14,2,"iv"),
      t(0,-3,65,8,9,1,1,"tea"),r(0,-3,66,0,-3,72,1,"gold"),
      b(0,26,11,14,2,14,"deep"),e(0,27,24,14,2,7,"deep"),b(0,30,3,21,10,2,"tan"),
      b(-15,4,27,2,4,7,"deep"),b(-15,5,25,3,5,2,"sea"),b(15,4,27,2,4,7,"deep"),b(15,5,25,3,5,2,"sea")];
    for(const x of [-20,20])p.push(b(x,-2,15,3,5,14,"ash"),b(x,-2,29,4,6,2,"slate"));
    for(const x of [-5,5])p.push(b(x,20,11,3,1,7,"iv"));
    return p;
  }

  // 港へ向く三連アーチ、屋上の水タンク、ベランダを別の高さで構成する。
  const coralArcade=[b(0,-3,10,32,18,10,"iv"),b(0,-3,21,34,20,2,"tan"),b(0,-3,24,29,15,1,"clay"),
    b(0,17,9,28,2,6,"deep"),...[-20,0,20].flatMap(x=>[b(x,19,11,5,1,9,"ash"),b(x,20,19,7,2,3,"iv")]),
    b(-16,-8,28,12,8,6,"iv"),b(-16,-8,34,14,10,2,"tea"),e(-16,-8,37,5,5,4,"slate"),
    b(17,-9,29,9,8,8,"ash"),b(17,-9,38,11,10,2,"tea"),b(21,14,16,4,1,7,"sea")];
  const oldTownHouse=[b(0,-2,9,26,16,9,"clay"),b(0,-2,19,28,18,2,"tan"),b(0,-2,22,24,14,1,"red"),
    b(0,14,8,7,1,9,"deep"),b(-9,15,16,4,1,6,"sky"),b(9,15,16,4,1,6,"sky"),
    b(-9,-8,25,7,7,9,"iv"),b(-9,-8,34,9,9,2,"tea"),b(13,4,26,7,7,5,"iv")];
  const harbourWarehouse=[b(0,0,9,34,17,9,"ash"),b(0,0,19,36,19,2,"slate"),b(0,0,22,32,15,1,"tea"),
    b(0,17,9,9,2,8,"deep"),b(-12,18,15,5,1,5,"sea"),b(12,18,15,5,1,5,"sea"),
    b(-20,-7,19,6,6,18,"ash"),b(-20,-7,38,8,8,2,"tea"),r(-20,-7,40,-20,-7,53,1,"wood"),
    r(-20,-7,50,-4,5,50,1,"wood"),b(-3,5,45,12,5,3,"tan")];
  const fishStall=[b(0,0,3,29,12,3,"wood"),r(-13,-7,1,-13,-7,20,1.3,"wood"),r(13,-7,1,13,-7,20,1.3,"wood"),
    r(-13,-7,19,13,-7,19,1,"wood"),b(0,-7,17,31,4,3,"red"),b(0,-7,20,28,5,1,"iv"),
    e(-7,5,6,6,5,4,"sea"),e(5,5,6,7,5,4,"gold"),e(12,5,6,4,4,3,"clay"),b(0,7,5,24,2,3,"tea")];
  const fishAuction=[b(0,0,3,38,23,3,"wood"),r(-16,-10,1,-16,-10,22,1.4,"wood"),r(16,-10,1,16,-10,22,1.4,"wood"),
    r(-16,-10,21,16,-10,21,1.2,"wood"),b(-8,-10,19,17,4,3,"iv"),b(10,-10,19,13,4,3,"red"),
    b(-11,6,7,10,7,7,"wood"),b(2,8,7,11,7,7,"tan"),b(13,4,7,7,7,7,"tea"),
    e(-13,-4,7,8,8,7,"wood"),e(10,-3,7,8,8,7,"clay"),e(16,5,6,5,5,4,"sea"),e(-1,5,10,11,7,4,"gold"),
    r(-18,5,7,-7,5,7,1,"iv"),r(3,5,11,18,5,11,1,"iv")];
  // ハマル・ウェインの漁船。船尾から船首へ各断面の幅と舷の反りを変える。
  const fishingBoat=[e(-4,0,3,32,8,3,"tea"),b(-32,0,9,2,9,6,"iv")];
  for(const [x,w,z] of [[-30,10,13],[-26,11,12],[-22,12,11],[-18,12,11],[-14,12,11],[-10,12,11],[-6,12,11],[-2,12,11],[2,12,11],[6,12,11],[10,12,12],[14,11,12],[18,10,13],[22,9,14],[26,7,15],[30,5,17],[34,3,19],[38,1,21]]){
    const bottom=Math.max(1,z-12);
    fishingBoat.push(b(x,0,bottom+2,2.2,w,2,"sea"),b(x,0,bottom+4,2.2,w,1,"deep"));
    for(const side of [-1,1]){
      fishingBoat.push(b(x,side*(w-1),z-5,2.2,1.9,4,"iv"),b(x,side*(w-1),z,2.2,2,1.6,"sea"));
    }
  }
  for(const x of [-19,-2,15])fishingBoat.push(b(x,0,10,2,10,1.6,"ice"));
  const skiff=[e(-4,0,4,26,10,4,"sea"),e(-4,0,7,26,10,3,"iv"),e(-4,0,10,22,8,2,"deep"),
    b(-26,0,9,2,8,4,"iv"),b(-28,0,14,3,3,5,"slate"),b(-10,0,12,2,9,1,"tan"),b(5,0,12,2,9,1,"tan")];
  for(const side of [-1,1])skiff.push(r(-26,side*8,12,8,side*9,12,1.6,"ice"),
    r(8,side*9,12,30,0,18,1.8,"iv"),r(12,side*7,7,29,0,15,2,"sea"));
  const netRack=[r(-13,0,1,-13,0,23,1.5,"wood"),r(13,0,1,13,0,23,1.5,"wood"),r(-16,0,21,16,0,21,1.5,"tea"),
    r(-12,0,18,11,0,6,1,"iv"),r(-8,0,17,13,0,10,1,"iv"),e(0,3,4,9,7,3,"gold")];
  const seaWall=[b(0,0,4,17,10,4,"slate"),b(0,0,8,15,8,3,"ash"),b(0,6,11,11,2,2,"iv"),
    b(-7,7,12,3,2,5,"tea"),b(7,7,12,3,2,5,"tea")];
  const palm=[r(0,0,0,2,0,31,2.6,"wood"),r(2,0,21,-8,3,39,1.9,"wood"),r(2,0,24,11,-5,42,1.9,"wood")];
  for(const a of [0,.72,1.46,2.2,2.95,3.7,4.45,5.18,5.92]){
    const x=Math.cos(a),y=Math.sin(a);
    palm.push(r(4,-1,39,4+x*15,-1+y*15,44,2.1,a%1?"moss":"lime"),r(4+x*15,-1+y*15,44,4+x*27,-1+y*27,37,1.35,"moss"));
  }
  const rock=[e(-10,0,4,18,12,4,"slate"),e(7,3,7,20,14,7,"ash"),e(18,-3,4,11,8,4,"tea"),r(-13,1,8,-25,4,16,1.3,"ink")];
  const lamps=[b(0,0,1,3,3,1,"ash"),r(0,0,2,0,0,22,.8,"deep"),b(0,0,24,4,4,2,"gold"),e(0,0,27,4,4,2,"sun")];
  const bundle=[e(0,0,3,13,9,3,"wood"),r(-10,0,2,11,0,2,1,"tea"),r(-8,0,5,8,0,5,1,"tan"),e(2,1,7,9,6,5,"gold")];

  const colors={street:"#b99a73",plaza:"#d2b487",paving:"#d9c194",coral:"#c98464",wall:"#aa765d",roof:"#857461",shade:"#5d794d",lawn:"#819650",sand:"#e2bd80",dune:"#c99862",quay:"#837267",rock:"#6e6966",reef:"#688e8b",shallows:"#68aaab",ocean:"#357f8c",foam:"#d9ecd9",path:"#bd956b",grass:"#91a258"};
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["ocean","shallows","foam"]);
  const bazaar=433,lanes=[[176,20],[640,18]];
  const lot=(u,offset,size)=>[u,bazaar+offset,size,offset<0?90:-90];
  // 岸壁を背にした荷場。二本の突堤の間に船溜まりを設ける。
  function coast(u){
    return 270+Math.max(0,510-u)*.26+Math.max(0,u-1050)*.32+13*Math.sin(u/58);
  }
  function sample(u,v){
    const broad=noise(u/97,v/83),grain=noise(u/16,v/19),d=-v-coast(u);
    // 荷揚げ用の掘り込みは商家の東端から内陸へ入る。西岸の階段を市場の路地につなぐ。
    const cut=Math.max(282-v,Math.abs(u-924)-61,Math.abs(u-924)+.55*(342-v)-75);
    if(cut<0)return {z:-14,material:cut> -13?"foam":cut> -32?"shallows":"ocean"};
    if(cut<24)return {z:0,material:cut<8?"rock":"paving"};
    if(v>360&&v<446&&u>783&&u<840)return {z:0,material:u%16<6?"paving":"quay"};
    const pier=Math.min(Math.abs(u-733),Math.abs(u-1070));
    if(d>0 && pier<38 && d<187)
      return {z:0,material:pier>30||d>174?"paving":d%32<4?"rock":"quay"};
    if(d>74+grain*22)return {z:-14,material:"ocean"};
    if(d>12+grain*7)return {z:-14,material:d<26?"foam":"shallows"};
    if(d>0)return {z:-7,material:"reef"};
    if(d>-27)return {z:0,material:d>-9?"quay":"paving"};
    // 両端の突堤から競り場へ荷車の通る石畳を延ばす。
    const west=Math.abs(u-733+.91*(v+190)),east=Math.abs(u-1070+.63*(v+190));
    const landing=Math.min(west,east);
    const square=Math.max(Math.abs(u-370)-185,Math.abs(v-131)-104,Math.abs(u-370)+Math.abs(v-131)-231);
    let material=grain>.73?"dune":broad>.48?"sand":"plaza";
    if(v>175){
      const block=Math.abs(v-bazaar);
      material=block<25?"plaza":block<40?"paving":broad>.55?"wall":"street";
      if(v>568+42*broad)material=grain>.54?"grass":"shade";
      if(lanes.some(([axis,half])=>Math.abs(u-axis)<half))material="coral";
    }
    if(square<12)material=square>0?"paving":Math.abs(v-133)<12?"coral":grain>.62?"plaza":"street";
    if(v<254&&landing<44)material=landing>32?"paving":"quay";
    if(u<319&&Math.abs(v+.45*u)<19)material="paving";
    return {z:0,material};
  }
  const terrain={base:"land",color:colors.street,floorColor:colors.street,colors,features:[],sample,
    walkableMaterials:new Set(["street","plaza","paving","coral","wall","shade","lawn","sand","dune","quay","rock","reef","path","grass"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,18,[.74,.85,.94,1,1.07,1.15,1.24],wet,"reef");}};

  const fort=secondoLidoLighthouse(),fortScale=1.47;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:41,key:"somalia",place:"ソマリア",name:"モガディシュ旧港、セコンド・リド灯台と海辺の市場",
    site:"モガディシュ旧港の岩場に立つセコンド・リド灯台、ハマル・ウェインの海辺と漁の荷場",
    landmark:"石造の灯台と小さな灯室、船溜まりを囲む二本の突堤、青い舷の漁船、アーチのある海辺の商家",
    description:"モガディシュ旧港の岩場には、海から入る船を導いた石造の灯台が立つ。港のそばでは、網を干す台と白と青の漁船の間を、魚を運ぶ小さな市場の道が通っている。",
    sources:[
      ["AMISOM｜ハマル・ウェイン旧港の漁船（2013年5月）","https://commons.wikimedia.org/wiki/File:2013_05_22_Mogadishu_Outing_B_(1)_(8785324018).jpg"],
      ["UNESCO｜モガディシュのセコンド・リド灯台と旧市街の歴史的景観","https://whc.unesco.org/en/tentativelists/6754/"],
      ["UNESCO｜灯台とハマル・ウェイン旧市街の保存調査","https://www.unesco.org/en/articles/illuminating-past-mogadishus-lighthouse-leads-heritage-revival-somalia?hub=66969"],
      ["Visit Somalia｜旧港の岩場に立つ石造の灯台","https://www.visitsomalia.travel/heritage/mogadishu-secondo-lido-lighthouse"],
      ["OpenStreetMap｜モガディシュ旧港とハマル・ウェイン","https://www.openstreetmap.org/#map=15/2.040/45.340"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.ocean,art.camera.pitch);
      model("secondo-lido-lighthouse",fort);
      const place=(label,parts,points)=>{model(label,parts);for(const [u,v,s,a=0] of points)scene.place(label,u,v,s,heading+a);};
      // 市場の両側で戸口を向かい合わせ、石段と二本の横道を空ける。
      place("港のアーケード商家",coralArcade,[lot(64,-113,1.33),lot(361,-94,1.39),lot(728,-94,1.3),lot(261,108,1.22),lot(549,113,1.32)]);
      place("旧市街の二階屋",oldTownHouse,[lot(261,-98,1.28),lot(465,-96,1.29),lot(551,-91,1.25),lot(1056,96,1.31),lot(80,103,1.34),lot(354,110,1.22),lot(740,105,1.19)]);
      place("港の倉庫と荷役柱",harbourWarehouse,[lot(-64,-90,1.23),lot(449,108,1.29),lot(1077,-92,1.25)]);
      place("魚市場のひさし",fishStall,[[59,269,1.16,89],[768,275,1.13,89],[524,263,1.13,90]]);
      place("競り場の布と魚箱",fishAuction,[[360,270,1.12,88]]);
      place("青い舷の漁船",fishingBoat,[[492,-356,1.36,61],[866,-373,1.31,74],[566,-222,1.22,83]]);
      place("船外機の小舟",skiff,[[349,-246,1.25,69],[629,-393,1.18,105],[919,391,1.18,4]]);
      place("網干し台",netRack,[[50,-253,1.13,12],[450,-210,1.18,-11],[796,-222,1.12,16],[1130,225,1.12,34]]);
      place("突堤の係留石",seaWall,[[733,-288,1.07],[733,-395,1.07],[1070,-307,1.07],[1070,-403,1.07]]);
      place("海辺のヤシ",palm,[[-112,241,1.23,12],[-8,360,1.19,3],[306,373,1.22,-13],[598,322,1.16,24],[804,313,1.2,-8],[1146,347,1.15,32],[1185,62,1.25,142],[1028,-209,1.32,91],[225,-235,1.2,65],[24,-318,1.22,37],[319,601,1.32,55],[491,609,1.21,34],[243,610,1.13,19]]);
      place("岸の岩",rock,[[-96,-321,1.31,22],[250,-270,1.21,-9],[686,-231,1.16,17],[965,-207,1.12,-21],[1220,-249,1.22,37]]);
      place("漁の荷束",bundle,[[116,225,1.08,37],[286,236,1.1,82],[420,229,1.13,-20],[666,228,1.11,17],[735,-333,1.1,-43],[1056,216,1.1,59]]);
      const motion={...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,drawEnemyFort(ctx,x,y,k){stamp(ctx,"secondo-lido-lighthouse",x,y,k*fortScale);}};
      const shores=new WeakMap();
      return {...motion,paintMotion(ctx,view,time){
        if(time===null)return;
        const water=ground.waterMask(ctx,view),w=view.width,unit=w/880;
        if(!shores.has(view)){
          const edge=[];
          // 同じ画面列に海と荷揚げ水路があるので、水域ごとに波打ち際を拾う。
          for(let x=0;x<w;x++){
            let run=0;
            for(let y=0;y<view.height;y++){
              if(water[y*w+x]){run++;continue;}
              if(run>13*unit)edge.push([x,y-1,run]);
              run=0;
            }
          }
          shores.set(view,edge);
        }
        const dot=fieldSeaPixel(view,water);
        ctx.save();ctx.fillStyle="#e0f0dc";
        // 描画関数は格子の中心だけを受け付ける。波頭が行をまたいでも途切れないようにする。
        const pitch=3.5*view.scale;
        const center=row=>(Math.round(row*pitch)+Math.round((row+1)*pitch))>>1;
        for(const [x,shore,run] of shores.get(view)){
          const u=x/unit,cycle=time*.39+.12*Math.sin(u*.044);
          const phase=cycle-Math.floor(cycle);
          const arc=Math.sin(u*.089+time*1.7)+.48*Math.cos(u*.163-time*1.1);
          if(arc<-.47)continue;
          const reach=Math.min(run-3,27*unit);
          const y=shore-Math.round((1-phase)*reach+unit*(3+2*Math.cos(u*.11)));
          ctx.globalAlpha=.74*Math.sin(Math.PI*phase)*Math.min(1,arc+.48);
          const row=Math.floor(y/pitch);
          dot(ctx,x,center(row));
          if(arc>.65&&phase>.36){
            ctx.globalAlpha*=.45;
            dot(ctx,x,center(row-2));
          }
        }
        ctx.restore();
      }};
    }
  },64));
})();
