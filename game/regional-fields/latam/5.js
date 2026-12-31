"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.95;
  const colors={
    short:"#9fae59",blade:"#839d50",straw:"#b9b55f",green:"#659245",sedge:"#759652",
    dark:"#3a694b",brush:"#507944",root:"#345a48",sand:"#d59b5c",silt:"#aa613f",
    ochre:"#c0794c",bank:"#999477",slab:"#bbbdbd",bay:"#aeb5b9",joint:"#959ca1",
    edge:"#e2e3d5",guide:"#dda02f",alloy:"#606979",asphalt:"#7b8291",gravel:"#bc9b7a",
    vent:"#4a5061",wall:"#737a81",near:"#77beb0",jade:"#3f9e9d",lake:"#2c8194",
    pool:"#417e73",reed:"#699984"
  };
  const wet=new Set(["near","jade","lake","pool","reed"]);
  const {noise,hash}=createFieldTerrainGrid();
  const flat=material=>({z:0,material});
  const clamp=x=>Math.max(0,Math.min(x,1));
  const cycle=(x,m)=>x-m*Math.floor(x/m);

  // 北面の扉から搬送路が延びる。東側に取水所、西側に発射台を置く。
  function terrainAt(u,v){
    const n=noise(u/76,v/67),fine=noise(u/19,v/26);
    const tooth=hash(Math.floor(u/3.5),Math.floor(v/3.5));
    const mottled=n+.34*(fine-.5)+.13*(tooth-.5);
    const slab=cycle(u+13,68)<5.5||cycle(v+27,53)<5.5?"joint":mottled<.32?"bay":"slab";
    const laterite=mottled<.33?"silt":fine>.73?"sand":"ochre";
    const yard=Math.max(Math.abs(u-20)-155,Math.abs(v)-126,Math.abs(u-20)+Math.abs(v)-257);
    const pad=Math.max(Math.abs(u-819)-217,Math.abs(v+338)-120);
    const store=Math.max(Math.abs(u-1192)-107,Math.abs(v+26)-121);
    const intake=Math.max(Math.abs(u-268)-65,Math.abs(v-437)-47);
    const treatment=Math.max(Math.abs(u-481)-83,Math.abs(v-404)-62);
    const depot=Math.max(Math.abs(u-297)-89,Math.abs(v+320)-57);
    const building=Math.min(yard,pad,store,intake,treatment,depot);
    const t=clamp((u-345)/378),slope=338*6*t*(1-t)/378;
    const line=(v+338*t*t*(3-2*t))/Math.sqrt(1+slope*slope);
    const transport=u>=64&&u<710?Math.abs(line):Infinity;
    if(pad<=0){
      // 二つの排気口は表面から一段ずつ下がる。軌道は発射台から退避位置まで水平。
      const offset=Math.abs(v+338);
      const mouth=Math.max(Math.abs(u-761)-31,Math.abs(offset-84)-25);
      if(mouth<0) return {z:mouth< -9?-14:-7,material:mouth< -9?"vent":"wall"};
      if(mouth<5)return flat("edge");
      if(u>=716&&u<=1016&&Math.abs(offset-43)<12)
        return flat(Math.abs(Math.abs(offset-43)-6)<4.25?"alloy":"bay");
      if(transport<4)return flat("guide");
      if(pad> -6)return flat("edge");
      return flat(slab);
    }
    // 端で直線に接するS字の搬送路。曲線の法線方向に路肩の幅を取る。
    if(transport<41){
      if(transport>33.5)return flat("edge");
      if(transport<4.4)return flat("guide");
      if(cycle(u,49)<3.5)return flat("joint");
      return flat(transport>30||mottled<.21?"bay":"slab");
    }
    if(building<0){
      if(yard<0&&u>79){
        const spur=Math.abs(Math.abs(v)-(45+8*Math.sin((u-82)/32)));
        if(spur<2&&u<134)return flat("guide");
      }
      if(store<0&&Math.hypot(u-1160,v-60)<30)return flat("joint");
      if(store<0&&store> -6||depot<0&&depot> -5)return flat("edge");
      return flat(slab);
    }
    // 水処理所・湖岸へ下る管理道と、貯蔵区画を結ぶ外周路。
    const east=Math.min(
      Math.max(Math.abs(u-7),v-326,90-v),
      Math.max(Math.abs(v-311-.37*(u-7))*.938,7-u,u-229),
      Math.max(Math.abs(v-395),195-u,u-475));
    const west=Math.min(Math.max(Math.abs(v+318),-340-u,u-600),
      Math.max(Math.abs(u+113),v+105,-325-v));
    const link=Math.max(Math.abs(u-1086-.398*(v+145))*.93,-343-v,v+42);
    const service=Math.min(east,west,link,Math.max(u+117,Math.abs(v)*.5));
    if(service<16)return flat(service>10?"edge":"asphalt");
    if(transport<49||building<8||service<19)return flat("gravel");
    if(building<17||service<24||transport<55)return flat(laterite);
    if(u>=128&&u<1088){
      const path=Math.abs(v-(u<306?0:37*Math.sin(Math.PI*clamp((u-306)/669))));
      if(path<13)return flat(fine>.8?"sand":"gravel");
    }
    let shoreLift=1;
    if(v>305){
      // ロシュ・ニコルの旧採石面。斜めに切られた岸が浅瀬を囲む。
      const dx=u-317,dy=v-755-.22*dx;
      const rock=Math.max(Math.abs(dx)-354,-dy-216,dy-371,
        .68*Math.abs(dx)+Math.max(-.74*dy,.11*dy)-286,dx*.91-dy*.43-307)
        +16*(n-.5)+7*(fine-.5)+11*Math.sin(u/29);
      if(rock<0)return {z:-14,material:rock> -16?"near":rock> -51||mottled>.82?"jade":"lake"};
      if(rock<35)return {z:3.5*(Math.floor(rock/8.75)-3),material:rock<9?"bank":mottled>.57?"sand":laterite};
      shoreLift=clamp((rock-35)/60);
      // プリプリのくぼ地。季節的に水を含む草原と、年中水の残る深み。
      const marsh=Math.min(
        Math.hypot((u-796)*.52,v-442-.17*(u-796))-71,
        Math.hypot((u-931)*.72,v-554-.47*(u-931))-79,
        Math.hypot((u-1153)*.7,v-359+.36*(u-1153))-53)
        +51*(n-.5)+16*(fine-.5);
      if(marsh<0)return {z:-7,material:marsh> -14?"reed":"pool"};
      if(marsh<65)return {z:marsh<25?-3.5:0,material:marsh<16?"sedge":mottled>.63?"blade":"green"};
    }
    // 造成斜面に沿う浅い集水溝。土手から離れるにつれて草を深くする。
    if(u>128&&u<606&&v>219){
      const ditch=Math.abs(v-267-28*Math.cos((u-289)/68)-12*(fine-.5));
      const along=Math.min(1,(u-128)/61,(606-u)/109);
      if(ditch<16*along)return {z:ditch<7*along?-3.5:0,material:mottled>.35?"sedge":"ochre"};
    }
    const hinter=Math.max(v-214,-v-226,25-u,u-1040);
    if(hinter>0){
      const ridge=noise((u-v*.45)/140,(v+u*.52)/72);
      const forest=Math.max(
        (-u-122)/170+n*.74,
        (-v-376)/133+ridge*.82,
        (v-537)/145+n*.8,
        (u-1290)/145+ridge*.47);
      const cover=forest+.26*mottled;
      const roll=(4*ridge+2.5*n+2*Math.max(0,Math.min(1,cover)))*clamp(hinter/144)
        *clamp((building-29)/46)*clamp((service-38)/40)*shoreLift;
      if(cover>.71){
        const material=mottled<.37?"root":mottled>.74?"brush":"dark";
        return {z:3.5*Math.round(roll),material};
      }
      if(hinter>53&&mottled>.81)return {z:3.5*Math.round(roll*.31),material:laterite};
    }
    const swale=clamp((hinter+35)/128);
    if(mottled<.16+.17*swale)return flat("green");
    if(mottled>.81-.12*swale)return flat("straw");
    return flat(mottled+.13*Math.sin((v+.26*u)/13)>.49?"short":"blade");
  }
  const terrain={
    base:"land",color:colors.blade,floorColor:colors.blade,colors,features:[],sample:terrainAt,
    isWater:(u,v)=>wet.has(terrainAt(u,v).material),
    walkableMaterials:new Set(["short","blade","green","straw","sand","silt","ochre","slab","bay","joint","edge","guide","gravel"]),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,393,9,[.72,.83,.92,1,1.09,1.17,1.26],wet,"lake");
    }
  };

  // 組立棟の東壁は非常口のある長辺、西壁には一段低い設備棟が付く。
  function assemblyBuilding(){
    const p=[
      box(0,7,9,17,21,9,"foam"),
      box(0,7,1,17.4,21.4,1,"slate"),
      box(0,28,7,6.8,2,7,"void"),
      box(0,28,7,6,2,7,"ink"),
      box(0,30,11,5,.6,.7,"deep"),
      box(0,30,5,5,.6,4,"deep"),
      box(0,27,14,7,2,1,"steel"),
      box(0,30,16,17,1,2,"iv"),
      box(0,31,15,18,.6,.6,"cobalt"),
      box(0,31,13,7,1,.8,"gold"),
      box(0,32,15,8,1,.6,"steel")
    ];
    for(const sign of [-1,1]){
      const x=sign*12;
      p.push(box(x,29,7,4,1,7,"steel"),box(x,30,7,3,.65,6,"cobalt"),
        box(x,31,6,3,.5,4,"sky"),box(x,31,3,3,.55,.6,"steel"),
        box(sign*7,30,7,1,1,7,"iv"),box(sign*17,30,8,1,1,8,"ash"),
        box(sign*7,31,5,.8,.8,5,"sun"),box(sign*7,31,4,.85,.9,.8,"ink"),
        box(sign*8,31,12,.6,.6,1,"red"));
    }
    // 透ける荷下ろし場。2本の橋形クレーンの通りを桁と柱で示す。
    p.push(box(0,-14,8,16,.7,8,"steel"),box(-7,-15,7,5,.5,6,"deep"),
      box(7,-15,7,5,.5,6,"slate"),box(0,-27,15,16,1,1,"sun"),
      box(-8,-27,13,3,2,1,"tea"),rod(-8,-27,12,-8,-27,8,.75,"deep"),
      box(0,-32,16,17,1,1,"steel"));
    for(const y of [-32,-23,-14]){
      for(const x of [-17,17])p.push(box(x,y,9,1,1,9,"steel"),box(x,y,2,1.4,1.4,2,"slate"));
      p.push(rod(-17,y,14,-10,y,18,.8,"iv"),rod(17,y,14,10,y,18,.8,"iv"));
    }
    p.push(rod(-17,-32,5,-17,-23,16,.8,"steel"),rod(-17,-23,5,-17,-32,16,.8,"steel"),
      box(-17,-22,16,1,10,1,"ash"));
    // 東側は高窓と縦の雨樋。手前の庇の下に人の出入り用の小扉を置く。
    p.push(box(-17,7,14,1.2,21,1.5,"cobalt"),box(-18,7,14,.85,20,.5,"sky"),
      box(-17,7,4,.7,21,.6,"steel"));
    for(const y of [-13,-4,5,14,23,28])p.push(box(-18,y,9,.75,.9,8,"steel"));
    p.push(box(-18,8,4,1,2,4,"deep"),box(-19,8,4,.6,1.6,3,"cobalt"),
      box(-20,8,8,3,3,.6,"steel"),box(-19,-9,4,1,1.6,3.6,"slate"),
      box(-19,22,4,1,2,3,"steel"),box(-19,22,4,1.4,1,.6,"deep"),
      box(20,5,6,3,22,6,"steel"),box(20,6,10,3.4,20,1,"cobalt"),
      box(20,5,12,4,23,1,"iv"),box(20,28,5,2,.6,5,"deep"),
      box(20,12,14,2,5,1,"ash"),box(20,-6,14,2,3,1,"ash"));
    // 切妻の屋根を低く重ねる。組立室と荷下ろし場の境で棟を一段落とす。
    p.push(box(0,-1,18,18,33,1,"steel"),box(0,-1,19,17,33,.6,"iv"),
      box(0,9,20,12,23,.6,"foam"),box(0,9,21,5,23,.5,"iv"),
      box(0,-24,20,9,9,.55,"ash"),box(0,-24,21,3,9,.5,"foam"),
      box(0,-14,20,18,.55,1,"slate"));
    for(const x of [-15,-9,0,9,15]){
      const z=Math.abs(x)>12?20:x===0?22:21;
      p.push(box(x,9,z,.72,23,.58,"steel"));
    }
    for(const [x,y] of [[-6,-4],[6,-4],[-6,19],[6,19]]){
      p.push(box(x,y,21,2.5,4.5,1,"slate"),box(x,y,22,1.5,3,.5,"ice"));
    }
    p.push(rod(-16,26,19,-16,26,24,.6,"steel"),oval(-16,26,25,1,1,1,"red"));
    return p;
  }

  // 機体と供給マスト。機体を挟む2本の短いブースターが左右に見える向き。
  function flightModel(){
    const p=[
      box(-3,-3,1,15,14,1,"slate"),box(-3,-3,3,14,13,1,"steel"),
      box(0,0,4,10,10,.8,"deep"),box(-12,-10,6,4,4,3,"slate"),
      box(-12,-10,29,2,2,24,"steel"),box(-13,-11,46,3,2,8,"slate"),
      rod(-15,-13,3,-15,-13,58,.8,"steel"),rod(-10,-13,4,-10,-13,57,.8,"iv"),
      rod(-15,-8,4,-15,-8,55,.8,"ash"),box(-13,-11,55,3,3,1,"iv"),
      rod(-14,-12,54,-13,-12,61,.7,"steel"),oval(-13,-12,61,1,1,.8,"red")
    ];
    for(let z=9;z<=49;z+=8){
      p.push(box(-12,-10,z,3,3,.75,"steel"),
        rod(-15,-13,z-5,-15,-8,z,.6,"slate"),rod(-15,-8,z,-15,-13,z+3,.6,"ash"));
    }
    p.push(rod(-12,-9,34,-6,-2,38,1.2,"gold"),rod(-12,-11,38,-3,-6,38,1.3,"sun"),
      rod(-13,-10,38,-6,0,38,1.1,"sun"),rod(-6,0,38,-3,1,38,.9,"gold"),
      rod(-3,-6,38,1,-3,38,.8,"gold"),box(-12,-10,37,4,4,1,"sun"),
      taper(0,0,4,4,2.3,1.3,1,"steel"),taper(0,0,8,3,2.4,3.3,1,"slate"),
      taper(0,0,11,33,3.6,3.6,1,"iv"),taper(0,0,12,2,3.75,3.75,1,"steel"),
      taper(0,0,33,2,3.7,3.7,1,"steel"),taper(0,0,40,1,3.85,3.85,1,"slate"),
      taper(0,0,42,8,4,4,1,"foam"),taper(0,0,41,1,4,4,1,"cobalt"),taper(0,0,50,4,4,3.2,1,"foam"),
      taper(0,0,54,5,3.2,.65,1,"iv"),oval(0,0,59,.8,.8,1,"iv"),
      rod(-3,1,16,-3,1,31,.52,"ash"),box(-2,3,46,1,.7,2,"cobalt"),
      box(-3,2,29,.8,1,1,"sky"));
    for(const s of [-1,1]){
      const x=s*5.2,y=s*5.2;
      p.push(taper(x,y,4,3,2.5,1.9,1,"slate"),taper(x,y,7,17,2.85,2.85,1,"foam"),
        taper(x,y,24,5,2.85,.5,1,"iv"),taper(x,y,8,1,2.7,2.7,1,"steel"),
        taper(x,y,21,1,3,3,1,"steel"),rod(x,y,21,s*2,s*2,21,.85,"ash"),
        rod(x,y,11,s*2,s*2,11,.9,"steel"),box(x,y,5,2.5,2.5,1,"slate"));
    }
    p.push(box(6,-10,5,5,1,1,"gold"),box(-9,7,5,3,2,.75,"sun"));
    return p;
  }

  // 整備塔は北へ退避し、機体の通る上下の大扉を南へ向ける。
  function mobileGantry(){
    const p=[box(0,-14,24,17,2,19,"iv"),box(0,-12,8,16,3,3,"slate"),
      box(0,-16,18,16,.8,1,"steel"),box(0,-16,34,16,.8,.8,"steel"),
      box(0,-16,39,17,.9,2,"cobalt"),box(0,-16,7,16,.9,1,"slate"),
      box(0,-10,49,17,2,6,"foam"),box(0,-12,48,16,.6,1,"steel"),
      box(0,-12,54,17,.8,1,"slate"),box(0,-10,42,17,5,1,"ash")];
    for(const x of [-15,-5,5,15]){
      p.push(box(x,-17,23,.7,.65,14,"steel"),box(x,-13,49,.7,.65,4,"iv"));
    }
    for(const s of [-1,1]){
      // 左右の台車が二本のレールをまたぐ。
      for(const y of [-11,11]){
        p.push(box(s*16,y,2,3.1,5,2,"deep"),box(s*16,y,4,3.1,5,1,"sun"),
          box(s*16,y,8,2.8,5,3,"steel"));
      }
      p.push(box(s*14,0,24,3,16,18,"foam"),box(s*15,0,6,3,16,1,"slate"),
        box(s*14,0,48,3,10,6,"iv"),box(s*15,15,23,2,1,15,"ash"),
        box(s*13,16,24,.7,1,20,"slate"),box(s*15,16,12,2,2,7,"steel"),
        box(s*13,8,26,1,2,18,"deep"),box(s*10,-16,5,2,1,4,"steel"),
        box(s*10,-17,5,1.3,.7,3,"deep"),box(s*10,-18,9,2,1,.7,"gold"));
      for(const z of [11,19,27,35,43]){
        p.push(box(s*12,0,z,1,11,.65,"steel"),box(s*12,11,z,1,.65,.55,"gold"));
      }
      p.push(box(s*17,0,25,.76,1,18,"ash"),box(s*17,-11,24,.8,1,16,"steel"),
        box(s*17,11,24,.8,1,16,"steel"));
    }
    // 頭部では棟を一段絞る。東側の昇降路と踊り場を側面に沿わせる。
    p.push(box(0,0,54,17,11,2,"iv"),box(0,10,52,12,1,1,"cobalt"),
      box(0,8,51,10,2,1,"sun"),box(-3,8,50,2,2,1,"tea"),
      box(0,0,56,18,12,1,"steel"),box(0,0,57,16,11,.6,"foam"),
      box(0,-4,58,12,4,1,"ash"),box(0,-4,59,11,3,.55,"iv"),
      box(17,0,39,1,16,2,"cobalt"),box(17,0,8,1,16,1,"slate"),
      box(18,-5,26,1,5,16,"steel"),box(19,-5,26,.7,4,16,"slate"),
      box(18,6,25,1,2,16,"ash"));
    for(const z of [11,20,29]){
      p.push(rod(20,-9,z,20,-1,z+4,.8,"ice"),rod(20,-1,z+4,20,-9,z+9,.8,"steel"),
        box(20,-5,z,.7,5,.6,"sun"),rod(18,8,z,18,14,z+8,.65,"steel"));
    }
    for(const x of [-16,16]){
      p.push(rod(x,10,57,x,10,60,.95,"steel"),oval(x,10,61,1.3,1.3,1,"red"));
    }
    return p;
  }

  function lightningMast(){
    const p=[box(0,0,1,5,5,1,"slate"),box(0,0,2,4,4,1,"ash")];
    for(const [x,y] of [[-3.5,-2.5],[3.5,-2.5],[0,3.5]]) p.push(rod(x,y,2,x*.35,y*.35,48,.95,"steel"));
    for(let z=3;z<45;z+=7){
      const r=3.6-z/24;
      p.push(rod(-r,-r,z,0,r,z+6,.84,"ash"),rod(0,r,z+6,r,-r,z,.84,"slate"),
        rod(-r,-r,z,r,-r,z+6,.85,"steel"));
    }
    p.push(box(0,0,46,1.7,1.7,.8,"red"),rod(0,0,47,0,0,57,.92,"iv"),
      rod(0,0,54,0,0,60,.86,"red"),rod(0,0,60,0,0,62,.55,"slate"));
    return p;
  }

  function waterTower(){
    const p=[taper(0,0,0,3,10,9,1,"slate"),taper(0,0,3,3,8,6.5,1,"steel"),
      taper(0,0,6,49,6.2,6.2,1,"foam"),taper(0,0,55,2,6.8,6.8,1,"steel"),
      taper(0,0,57,1,6,6,1,"iv"),box(-6,3,6,1.7,2,4,"steel"),
      box(-7,3,5,1,1.7,3,"cobalt"),rod(-5,-4,4,-5,-4,56,.8,"ash")];
    for(const z of [14,25,36,47])p.push(box(-5,-4,z,1.5,1.5,.7,"slate"));
    for(const x of [-5,5])for(const y of [-4,4])p.push(rod(x,y,56,x,y,59,.65,"steel"));
    p.push("r 0 0 59 6.2 0.72 z steel",rod(2,1,58,2,1,62,.8,"slate"));
    return p;
  }

  // 湖岸の取水所と処理場。吸水管は湖側の壁、操作室は構内通路側。
  function pumpHouse(){
    const p=[box(0,0,2,20,24,2,"slate"),box(0,-3,10,17,18,7,"iv"),
      box(0,-3,18,19,20,1,"steel"),box(0,-2,19,17,18,.7,"sky"),
      box(-7,15,9,7,1,5,"deep"),box(8,15,10,5,1,3,"cobalt"),box(8,16,11,4,1,1,"ice"),
      box(0,16,16,18,4,.75,"sea"),box(12,-4,22,4,8,3,"ash"),
      taper(12,-5,25,2,3,3,1,"slate"),box(-17,-6,12,1,13,2,"steel"),
      box(-16,19,6,2,4,3,"gold")];
    for(const y of [-13,-4,5]){
      p.push(rod(-16,y,9,-22,y,9,1.65,"sky"),rod(-22,y,9,-22,y,3,1.6,"cobalt"),
        rod(-22,y,3,-31,y,3,1.5,"steel"),box(-30,y,1,2,3,1,"ash"),
        rod(-20,y,9,-20,y,12,1,"red"));
    }
    return p;
  }
  function settlingBasin(){
    const p=[taper(0,0,0,3,23,22,1,"slate"),taper(0,0,3,9,21,21,1,"ash"),
      taper(0,0,12,1,22,22,1,"steel"),taper(0,0,13,1,19,19,1,"deepTeal"),
      taper(0,0,14,1,17,17,1,"sea"),taper(0,0,14,3,4,4,1,"iv"),
      box(-6,-1,17,17,1,.8,"steel"),rod(-21,1,20,1,1,20,.68,"sun"),
      box(12,-1,16,2,2,2,"cobalt"),box(22,1,8,3,5,8,"steel"),
      rod(24,-1,13,29,-1,13,1.5,"ice"),rod(29,-1,13,29,-1,1,1.5,"steel")];
    for(const x of [-21,-13,-6,1])p.push(rod(x,1,17,x,1,20,.65,"sun"));
    return p;
  }
  function filterBeds(){
    const p=[box(0,0,4,19,25,4,"steel"),box(0,0,9,20,26,1,"iv"),
      box(0,-13,12,18,11,3,"ash"),box(0,-13,16,19,12,1,"cobalt"),
      box(-19,-14,10,.8,5,4,"slate"),box(0,5,10,16,5,.6,"deepTeal"),
      box(0,18,10,16,5,.6,"sea"),box(-11,0,12,2,24,.6,"steel"),
      rod(-15,-24,4,-15,-24,27,1,"slate"),rod(-15,-24,27,-5,-24,27,1,"steel")];
    for(const x of [4,11])p.push(rod(x,-7,16,x,-7,19,1,"gold"),
      rod(x,-7,19,x,12,19,1,"sun"),rod(x,12,19,x,12,11,1,"gold"));
    return p;
  }

  // 空の輸送車。低床の台車と両端の運転室、機材を支える受けを別々に組む。
  function transporter(){
    const p=[box(0,0,5,8,30,2,"sun"),box(0,0,8,8,31,1,"gold"),box(0,0,9,5,23,.6,"slate")];
    for(const y of [-26,26]){
      p.push(box(0,y,12,6,5,4,"cobalt"),box(0,y,15,6.2,5.2,2,"ice"),
        box(0,y,18,7,6,.65,"foam"),box(0,y+Math.sign(y)*5,11,4,1,1,"steel"));
    }
    for(const s of [-1,1]){
      for(const y of [-23,-18,-13,-7,7,13,18,23]){
        p.push(oval(s*7,y,3,2.5,2.5,3,"deep"),oval(s*9,y,3,1,1,1,"ash"));
      }
      p.push(box(0,s*14,11,7,2,2,"steel"),box(-6,s*14,14,1,2,3,"sun"),
        box(6,s*14,14,1,2,3,"sun"),rod(s*8,-4,9,s*8,4,9,1,"red"));
    }
    return p;
  }
  function quayShed(){
    const p=[box(0,-1,1,18,28,1,"slate"),box(0,-7,12,16,19,10,"iv"),
      box(-17,-8,16,1,17,2,"steel"),box(0,12,10,11,.7,8,"deep"),
      box(0,13,15,10,.6,3,"sky"),box(0,0,23,18,27,1,"steel"),
      box(0,-2,24,13,25,1,"ash"),box(0,0,25,4,25,.6,"foam"),
      box(-10,-16,26,3,6,2,"steel"),box(14,-8,7,6,14,6,"ash")];
    for(const x of [-15,15])p.push(rod(x,24,2,x,24,22,1,"steel"),box(x,24,4,2,2,3,"gold"));
    return p;
  }

  function oxygenTrailer(){
    const p=[box(0,0,4,10,30,2,"slate"),box(0,-1,6,10,27,1,"steel"),
      rod(0,-21,15,0,19,15,9,"foam"),box(0,28,10,9,4,6,"steel"),
      box(0,30,10,8,3,4,"cobalt"),rod(0,26,17,0,30,17,1.5,"sun"),
      rod(-7,29,17,7,29,17,1.2,"gold")];
    for(const y of [-19,15]){
      p.push(rod(0,y,15,0,y+1,15,9.5,"steel"),box(0,y,7,10,2,2,"ash"));
      for(const x of [-9,9])p.push(oval(x,y,3,2,3,3,"deep"),oval(x,y+6,3,2,3,3,"deep"));
    }
    return p;
  }
  function pressureStation(){
    const p=[box(0,0,1,28,22,1,"slate"),box(9,0,8,17,18,6,"iv"),
      box(9,0,15,18,20,1,"sky"),box(9,19,7,8,1,5,"cobalt"),
      taper(-15,-7,2,20,7,7,1,"steel"),oval(-15,-7,22,7,7,4,"foam"),
      taper(-15,9,2,12,6,6,1,"iv"),oval(-15,9,14,6,6,3,"ash"),
      rod(-15,-7,26,-15,-7,29,1,"sun"),rod(-15,-7,29,4,-7,29,1,"gold"),
      rod(4,-7,29,4,-7,16,1.2,"sun"),rod(-15,9,16,-15,9,19,1,"steel"),
      rod(-15,9,19,2,9,19,1,"ice"),rod(2,9,19,2,9,15,1,"steel"),
      box(18,-9,18,5,7,2,"steel"),rod(-26,18,2,-26,18,29,.9,"slate"),
      box(-26,18,30,2,1,1,"iv")];
    return p;
  }
  function returnContainer(){
    return [box(0,0,1,10,27,1,"steel"),box(0,0,8,9,24,6,"iv",2),
      box(0,24,8,8,1,6,"cobalt"),box(0,25,8,6,.5,4,"sky"),
      box(0,0,14,6,23,1,"foam"),box(-9,0,6,1,22,1,"steel"),
      ...[-20,-7,7,20].map(y=>box(0,y,8,10,1,7,"ash",2))];
  }

  // カルアボの小高い場所には厚い常緑の樹冠。低い枝を横に張る木を林縁へ。
  function grove(u,v,h,lean){
    const p=[rod(0,0,0,lean,1,h*.68,3.4,"umber"),rod(-7,3,0,1,0,9,2.1,"wood"),
      rod(3,-6,0,0,0,8,2.3,"umber")];
    const spread=14+6*hash(u,v);
    const levels=h>35?7:4;
    for(let i=0;i<levels;i++){
      const a=6.28*(i/levels+hash(v,u)),r=spread*(.5+.39*hash(u+i,v));
      const x=lean*.7+Math.cos(a)*r,y=Math.sin(a)*r;
      const z=h*(.52+.36*hash(v-i,u));
      const rx=(h<33?8:11)+5*hash(u,v+i),length=7+6*hash(v,u-i);
      p.push(rod(lean,1,h*.4,x,y,z,1.8,"umber"),
        oval(x,y,z-3,rx,length,7,"deepTeal"),
        oval(x+1,y+2,z+1,rx-1,length-1,6.6,i%3?"moss":"deepTeal"));
      if(i===2&&h>35)p.push(rod(x,y,z,x-2,y+4,z-12,1.4,"moss"));
      if(i===1||i===levels-1)p.push(oval(x-2,y+2,z+4,rx*.61,length*.72,4,"moss"));
    }
    const width=10+Math.abs(lean);
    p.push(oval(lean,-2,h-4,width,12,9,"deepTeal"),oval(lean+2,0,h,width-1,10,7,"moss"));
    if(h>32&&lean<0)p.push(oval(lean-8,4,h+1,8,7,5,"moss"),oval(lean+10,-7,h-1,10,6,6,"moss"));
    if(hash(u,v)>.7)p.push(oval(lean-4,1,h+4,7,6,4,"lime"));
    return p;
  }

  function moriche(u,v,height,bend){
    const p=[taper(0,0,0,5,4,2.3,1,"wood"),rod(0,0,4,bend*.42,1,height*.6,2.1,"wood"),
      rod(bend*.42,1,height*.6,bend,0,height,2,"tan"),
      oval(bend,0,height-1,4,4,5,"umber")];
    const turn=hash(u,v)*6.28;
    for(let i=0;i<10;i++){
      const ang=turn+i*2.4+.33*hash(u,v-i),dx=Math.cos(ang),dy=Math.sin(ang);
      const len=10+hash(u+i,v)*9+height*.06;
      const rise=(i<3?10:i<7?4:-1)+3*(hash(v,u-i)-.5);
      const baseX=bend+dx*8,baseY=dy*8,tipZ=height+rise;
      const color=i<3?"lime":i<8?"moss":"deepTeal";
      p.push(rod(bend,0,height,baseX,baseY,tipZ,1.3,"moss"));
      // 扇葉は葉柄の先で三つに分かれ、外側の葉先ほど垂れる。
      for(const k of [-1,0,1]){
        const ex=bend+dx*len-4*k*dy,ey=dy*len+4*k*dx;
        const ez=tipZ-4-2*Math.abs(k)-i*.4;
        p.push(rod(baseX,baseY,tipZ,ex,ey,ez,1.8,color));
      }
    }
    if(height>36)p.push(oval(bend+4,0,height-6,2.5,2,4,"tea"),
      oval(bend-2,3,height-6,2,2.4,3.5,"clay"));
    return p;
  }

  function savanna(u,v,flowers){
    const p=[];
    const count=4+Math.floor(3*hash(v,u)),step=6+2*hash(u,v);
    for(let i=0;i<count;i++){
      const x=step*(i-(count-1)/2),y=7*Math.sin(i*1.8+u),h=5+11*hash(v+i,u);
      const dx=(hash(u+i,v)-.5)*11;
      p.push(oval(x,y,3,6,5,3.5,"deepTeal"),
        rod(x,y,2,x+dx,y-2,h,2.1,"moss"),rod(x,y,3,x-dx-3,y+2,h*.84,1.8,"lime"));
      if(!flowers&&i%2===0)p.push(oval(x+1,y-2,6,8,5,4,"moss"));
      if((i===1||i===count-1)&&flowers){
        p.push(rod(x,y,4,x+1,y,h+3,1,"moss"),rod(x+1,y,h,x+3,y,h+4,1.7,flowers),
          rod(x+1,y,h+3,x-1,y-1,h+7,1.4,flowers==="red"?"sun":"lil"));
      }
    }
    return p;
  }

  const fort=assemblyBuilding();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:5,place:"仏領ギアナ",
    name:"クールーのギアナ宇宙センター",
    site:"クールー・ギアナ宇宙センター 第4発射施設",
    landmark:"アリアン6の機体組立棟",
    description:"ヤシの茂る湿地の向こうに、白いロケットと高い塔が並んでいる。長い組立棟で横に寝かせて組み立てたロケットの胴体は、広い道を通って発射台まで運ばれ、そこで立てられる。",
    sources:[
      ["CNES・ギアナ環境局｜組立棟・移動整備塔の開口と方向","https://www.guyane.developpement-durable.gouv.fr/IMG/pdf/volume_1_-_renseignements_administratifs_2_expurge_le_10_03_17.pdf#page=29"],
      ["Antea・CNES｜ロシュ・ニコルと湿地の地形・排水","https://www.guyane.developpement-durable.gouv.fr/IMG/pdf/enjeux_lies_a_l_eau_et_aux_milieux_aquatiques_de_l_ensemble_de_lancement_ariane_6_ela4__correction_cnes_151116.pdf#page=58"],
      ["ESA｜組立棟の外形と発射設備の縮尺","https://www.esa.int/articles/about-us/directorates/space-transportation/launch-vehicles/ariane-6-overview"],
      ["フランス土木学会｜整地面・鉄骨と移動用レール","https://www.afgc.asso.fr/app/uploads/2018/11/pages134-138.pdf#page=4"],
      ["3AF Midi-Pyrénées｜施設の区分と搬送路","https://3af-mp.fr/wp-content/uploads/2016/07/Gazette_35-1.pdf#page=35"],
      ["ArianeGroup｜組立棟の荷下ろし口と案内線","https://www.ariane.group/actualite/dans-les-coulisses-du-batiment-dassemblage-lanceur-dariane-6/"],
      ["CNESmag 95号｜発射施設と森の俯瞰","https://cnes.fr/sites/default/files/2024-06/cnesmag-95-transport-spatial.pdf#page=6"],
      ["ESA・CNES｜整備塔、給水塔と周辺の貯蔵施設","https://www.esa.int/ESA_Multimedia/Images/2020/12/Ariane_6_launch_complex_at_Europe_s_Spaceport4"],
      ["CNES｜打上げ前の機体と移動整備塔の退避","https://cnes.fr/projets/ariane-6/assemblage-lancement"],
      ["ESA｜黄色い接続アームと散水設備","https://www.esa.int/Enabling_Support/Space_Transportation/Ariane/Ariane_6_the_launch_zone"],
      ["CNES｜アリアン6初号機の搬送と組立","https://cnes.fr/communiques/premiere-campagne-de-lancement-dariane-6-commence-de-tir"],
      ["ArianeGroup｜機体の直径と補助ロケットの数","https://www.ariane.group/actualite/ariane-6-en-chiffres-ariane-62-et-ariane-64/"],
      ["CNES｜機体断面と先端カバーの形状","https://cnes.fr/projets/ariane-6/modeles"],
      ["Arianespace｜機体を起こす場所と移動整備塔の関係","https://www.arianespace.com/app/uploads/sites/4/2024/10/Mua-6_Issue-2_Revision-0_March-2021.pdf#page=119"],
      ["CNES｜保護容器と輸送車の長さ","https://cnes.fr/index.php/actualites/ariane-6-lanceur-transporte-assemble"],
      ["ギアナ環境局｜カルアボのサバンナの植生","https://www.guyane.developpement-durable.gouv.fr/IMG/pdf/00100004_Savanes_de_Karouabo.pdf#page=1"],
      ["CNES・ギアナ環境局｜ELA-4周辺の土地利用と湿地","https://www.guyane.developpement-durable.gouv.fr/IMG/pdf/ged_17349_v2_ed_03_rev_00_etude_d_impact.pdf#page=28"],
      ["ギアナ地理情報局・TRAMES｜低い草原とプリプリ湿地の植生","https://www.guyane-sig.fr/geonetwork/srv/api/records/699317b6-bae6-434a-ba87-603b2de7244c/attachments/PROJET_TRAMES_METHODE_ENJEUX_TVB_CACL.pdf#page=28"],
      ["ESA・CNES｜組立棟側の上空から見た整備塔と給水塔","https://www.esa.int/ESA_Multimedia/Images/2020/12/Ariane_6_launch_complex_at_Europe_s_Spaceport5"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const put=(name,parts,u,v,size,angle=0)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+angle);
      };
      model("bal",fort);
      put("ariane-62",flightModel(),761,-338,2.1);
      put("portique",mobileGantry(),957,-338,43/16,180);
      put("deluge",waterTower(),1160,60,2.07);
      model("paratonnerre",lightningMast());
      for(const [u,v] of [[625,-414],[809,-407],[677,-249],[901,-260]])
        scene.place("paratonnerre",u,v,1.88,heading);

      put("roche-nicole",pumpHouse(),268,437,1.35);
      put("clarificateur",settlingBasin(),439,412,1.41);
      put("filtres",filterBeds(),521,395,1.34);
      put("hangar",quayShed(),254,-346,1.15);
      put("transporteur",transporter(),317,-297,1.64);
      put("conteneur",returnContainer(),-41,88,1.39);
      put("oxygene",oxygenTrailer(),1183,-81,1.76);
      put("distribution",pressureStation(),1232,31,1.59);

      for(const [u,v,h,lean,size] of [
        [-304,-77,37,3,1.65],[-233,-70,32,8,1.34],[-190,-184,37,-5,1],
        [-375,71,39,-7,1.52],[-322,96,52,3,1.84],[-278,56,34,5,1.48],
        [-245,147,41,-3,1.54],[-201,79,32,2,1.35],[-183,198,44,6,1.75],
        [-139,148,31,-5,1.36],[-135,262,39,2,1.75],[-101,217,42,-4,1.21],
        [-31,395,31,3,1.44],[127,-392,42,3,1.5],[215,-429,43,-5,1.67],
        [304,-463,31,8,1.2],[358,-418,40,-4,1.3],[391,-484,50,3,1.77],
        [464,-436,36,-8,1.4],[509,-521,42,-3,1.8],[538,-602,36,4,1.4],
        [613,-590,51,2,1.94],[632,-509,35,-5,1.64],[687,-686,42,-6,1.78],
        [716,-557,47,4,1.7],[763,-490,31,3,1.3],[798,-636,50,-6,1.83],
        [836,-553,39,2,1.62],[903,-496,42,-2,1.8],[528,549,37,-5,1.24],
        [591,615,43,5,1.62],[649,648,36,-4,1.72],[687,728,44,-5,1.95],
        [711,789,33,7,1.5],[781,712,46,4,1.58],[849,683,34,-2,1.47],
        [908,730,37,1,1.92],[710,825,49,3,1.9],[747,895,32,-7,1.57],
        [1087,612,32,4,1.41],[1243,383,41,-7,1.81],[1271,302,35,-2,1.23],
        [1333,229,46,-4,1.68],[1415,152,40,-6,1.89],[1378,60,33,3,1.41],
        [1447,22,38,5,1.81],[1340,-112,42,-4,1.34]
      ]) put("ilot-"+u+"-"+v,grove(u,v,h,lean),u,v,size,lean*7);

      for(const [u,v,h,bend,size] of [
        [-92,324,37,7,1.65],[-56,260,49,-4,1.25],[77,295,39,4,1.45],
        [128,301,35,-4,1.29],[131,438,46,-5,1.67],[177,469,35,5,1.39],
        [152,427,26,-4,1.06],[138,-247,35,7,1.46],[200,-228,31,-4,1.18],
        [438,-236,42,-3,1.39],[493,-246,34,5,1.29],[382,493,46,2,1.55],
        [415,507,34,-4,1.19],[580,496,34,-2,1.3],[605,558,46,4,1.73],
        [622,397,47,-7,1.66],[661,459,34,5,1.44],[690,527,44,-5,1.74],
        [731,552,48,3,1.32],[784,564,33,4,1.46],[806,603,39,-3,1.5],
        [895,325,38,-4,1.37],[930,365,26,7,1.24],[1003,425,50,3,1.48],
        [1055,492,39,-6,1.33],[1176,259,44,-6,1.7],[1226,232,33,4,1.36],
        [1302,166,39,-5,1.59],[1381,-14,37,-2,1.33],[1156,-262,49,7,1.57],
        [1219,-202,29,-3,1.3]
      ]) put("bache-"+u+"-"+v,moriche(u,v,h,bend),u,v,size,bend*11);

      for(const [u,v,size,angle,flower] of [
        [-68,166,1.18,-21,"red"],[-44,309,0.94,-17,"berry"],[-30,451,0.97,-7,null],
        [44,407,1.22,-37,"berry"],[94,445,1.12,-45,null],[124,392,0.88,12,"red"],
        [197,312,1.22,37,"red"],[241,293,0.99,75,null],[282,323,1.19,77,"berry"],
        [375,308,1.16,49,"red"],[440,276,1.12,74,null],[476,282,1.09,38,"berry"],
        [543,294,1.2,93,"red"],[589,312,0.9,111,null],[593,429,0.87,114,"red"],
        [649,334,1.03,92,null],[745,323,1.16,75,"berry"],[805,338,1.18,80,"red"],
        [872,354,1.12,72,null],[938,384,0.83,-54,"red"],[1049,455,1.07,-75,null],
        [1116,465,1.23,40,"berry"],[1167,230,1.09,43,"red"],[1224,206,1.38,74,null],
        [1292,139,0.9,89,"berry"],[354,476,0.97,0,"red"],[458,514,1.18,30,null],
        [566,564,1.12,31,"berry"],[646,515,0.84,110,"red"],[737,537,1.28,68,null],
        [828,567,0.99,64,"red"],[990,436,0.95,110,"berry"],[15,-221,1.23,84,null],
        [98,-265,0.89,61,"red"],[163,-227,1.03,72,"berry"],[287,-224,1.24,90,null],
        [413,-254,1.11,44,"red"],[486,-386,1.08,92,"berry"],[581,-441,0.85,64,null],
        [637,-491,1.13,72,"red"],[1104,-276,1,43,null],[1166,-186,1.29,83,"red"]
      ]) put("savane-"+u+"-"+v,savanna(u,v,flower),u,v,size,angle);

      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const water=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,water);
          ctx.save();
          ctx.fillStyle="#d1f3da";
          for(let y=0;y<view.height;y++)for(let x=0;x<view.width;x++){
            if(!water[y*view.width+x])continue;
            const band=.27*y+.033*x+.56*Math.sin(x*.037+y*.058)-time*1.65;
            if(Math.sin(band)>.91&&Math.sin(x*.093+y*.037+.75*time)>.42){
              ctx.globalAlpha=.18+.11*Math.cos(x*.12-y*.03+time);
              dot(ctx,x,y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"bal",x,y,scale*fortScale);}
      };
    }
  },33*fortScale));
})();
