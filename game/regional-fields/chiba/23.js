"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.54;
  const {noise}=createFieldTerrainGrid();
  const colors={path:"#a79b83",pathEdge:"#c5b79a",stone:"#aaa99a",step:"#d0c9b4",
    earth:"#816f5e",wood:"#557657",woodShade:"#46664e",fern:"#63815a",leaf:"#739166",
    root:"#6d7d5a",bank:"#a9a17f",reed:"#829b73",shallows:"#659c9e",river:"#468b9a",
    deepRiver:"#347687",glint:"#87bec2"};
  const wet=new Set(["shallows","river","deepRiver","glint"]);
  const path=u=>7*Math.sin(u/175)+5*Math.sin((u-350)/76);
  const shore=u=>-391+23*Math.sin((u-30)/151)+8*Math.sin(u/49);
  const woodTrail=u=>288+31*Math.sin((u-110)/184);
  function sample(u,v){
    const n=noise(u/104,v/80),f=noise(u/18,v/22),dv=v-path(u),coast=shore(u);
    if(v<coast-13){const depth=coast-v;
      return {z:-14,material:depth<40?"shallows":depth<118?"river":"deepRiver"};}
    if(v<coast+17)return {z:-10.5,material:f>.68?"reed":"bank"};
    let z=0,material=n>.55?"wood":"woodShade";
    if(v< -192){
      z=-3.5*Math.min(4,Math.floor((-v-192+8*Math.sin(u/85))/53));
      material=n>.61?"fern":n<.26?"earth":"wood";
      if(v<coast+61)material=f>.53?"reed":"bank";
    }
    if(v>202){
      z=-3.5*Math.min(6,Math.floor((v-202+6*Math.sin(u/100))/65));
      material=n>.57?"leaf":n<.33?"root":"wood";
      if(Math.abs(v-woodTrail(u))<20)material=Math.abs(v-woodTrail(u))<14?"path":"pathEdge";
    }
    // 社殿の前の参道、鳥居へ下る枝道、尾根上の歩道がつながる。
    if(Math.abs(dv)<42){material=Math.abs(dv)<31?"path":"pathEdge";z=0;}
    if(u>633&&u<673&&v>37&&v<woodTrail(u)+74){material="path";z=v>202?-3.5*Math.min(6,Math.floor((v-202)/65)):0;}
    if(u>285&&u<318&&v>37&&v<woodTrail(u)+14){material="step";z=v>202?-3.5*Math.min(6,Math.floor((v-202)/65)):0;}
    if(u>815&&u<846&&v< -35&&v>coast+29){
      material=v< -194?"bank":"path";
      z=v< -192?-3.5*Math.min(4,Math.floor((-v-192)/53)):0;
    }
    if(u>165&&u<337&&v>216&&v<348){material=n>.62?"stone":"earth";z=-3.5;}
    if(Math.abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.wood,floorColor:colors.path,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(m=>!wet.has(m))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,397,17,[.72,.84,.94,1,1.08,1.18,1.28],wet,"deepRiver");}};

  // 神崎神社の拝殿。正面の切妻破風が、柱で開いた拝所まで覆う。
  const shrine=[
    box(0,-6,2,35,29,2,"ash"),
    box(0,-17,15,30,17,13,"wood"),
    box(0,1,16,24,1,10,"deep"),
    box(0,13,3,28,16,2,"tea"),
    box(0,27,2,22,6,2,"ash"),box(0,34,1,17,5,1,"ash"),
    box(0,0,28,33,26,2,"ink"),
    box(-30,-17,15,1,16,11,"deep"),box(30,-17,15,1,16,11,"deep"),
    box(0,-34,15,25,1,11,"deep"),
    box(0,3,13,13,1,9,"wood"),box(0,4,13,2,2,9,"tea"),
    box(0,29,28,31,2,2,"deep"),
    rod(-36,29,30,0,29,47,1.7,"ink"),
    rod(0,29,47,36,29,30,1.7,"ink"),
    rod(0,-34,47,0,30,47,1.5,"slate")
  ];
  for(const x of [-27,-10,10,27]){
    shrine.push(rod(x,26,4,x,26,28,1.6,"wood"),box(x,26,5,2.3,2.3,1,"deep"));
  }
  for(const x of [-27,27])shrine.push(rod(x,3,4,x,3,28,1.3,"deep"));
  for(const x of [-19,-13,-7,7,13,19])shrine.push(box(x,2,14,.7,1,9,"tea"));
  for(let i=0;i<8;i++){
    const x=33.5-i*4.2,z=31.2+i*2.15;
    shrine.push(box(-x,-3,z,4.25,32,1.3,i%3===0?"ash":"slate"),
      box(x,-3,z,4.25,32,1.3,i%3===0?"ash":"slate"));
    if(i<7)shrine.push(box(0,29,31+i*2.2,34-i*4.7,1.1,1,"wood"));
  }
  shrine.push(box(0,-3,48,2.5,33,1.4,"ink"),
    rod(-36,26,30,-36,-34,30,1,"ink"),rod(36,26,30,36,-34,30,1,"ink"),
    rod(-21,27,25,21,27,25,1.1,"tea"),
    rod(-9,25,23,9,25,23,.8,"gold"));
  const torii=[box(-28,0,3,5,5,3,"ash"),box(28,0,3,5,5,3,"ash"),
    rod(-28,0,3,-28,0,46,3.4,"tan"),rod(28,0,3,28,0,46,3.4,"tan"),
    box(0,0,38,31,2.7,2,"tea"),
    rod(-41,0,51,0,0,53,2.1,"tan"),rod(0,0,53,41,0,51,2.1,"tan"),
    box(0,0,43,7,1.8,5,"wood")];
  // 焼けた旧主幹を五本の新しい幹が囲む大クス。
  const greatCamphor=[oval(0,0,3,24,20,4,"ash"),rod(0,0,2,0,0,30,7,"wood"),
    rod(-17,-6,2,-14,-7,54,4.5,"wood"),rod(16,-3,2,17,-4,57,4,"wood"),
    rod(-9,14,2,-18,18,49,3.7,"wood"),rod(9,15,2,21,20,51,3.6,"wood"),
    rod(0,-15,2,5,-19,55,3.8,"wood"),
    oval(-19,-8,50,19,15,11,"moss"),oval(18,-5,52,20,15,12,"lime"),
    oval(-16,17,51,17,14,11,"lime"),oval(20,17,55,17,14,10,"moss"),
    oval(1,-5,60,21,15,7,"moss")];
  const tabu=[rod(0,0,0,3,0,35,4,"wood"),rod(2,0,22,-23,4,39,2,"wood"),
    rod(2,0,25,22,-4,41,2,"wood"),oval(-23,4,41,24,18,13,"moss"),
    oval(23,-4,44,23,17,12,"lime"),oval(0,0,51,24,18,11,"moss")];
  const sudajii=[rod(-1,0,0,0,0,46,4.3,"wood"),oval(-7,0,30,21,18,16,"moss"),
    oval(12,-4,40,21,16,14,"lime"),oval(-6,3,52,22,17,12,"moss")];
  const forestCedar=[rod(0,0,0,-2,0,48,3.2,"wood"),oval(0,0,25,17,15,14,"moss"),
    oval(-4,1,39,17,13,13,"lime"),oval(1,0,52,13,11,10,"moss")];
  const camellia=[rod(0,0,0,1,0,25,2.8,"wood"),oval(-13,1,28,17,15,11,"moss"),
    oval(13,-3,32,18,14,11,"lime"),oval(0,0,41,16,13,8,"moss"),
    oval(-17,8,35,3,3,2,"red"),oval(12,-3,40,3,3,2,"red")];
  const fernMass=[taper(-22,0,7,17,15,3,1,"moss"),taper(-8,6,9,21,13,3,1,"lime"),
    taper(8,-4,8,18,14,3,1,"moss"),taper(23,3,7,15,12,3,1,"lime")];
  const mossBoulders=[oval(-15,0,6,19,12,7,"ash"),oval(12,4,6,14,11,7,"slate"),
    oval(-13,0,13,12,8,3,"moss"),oval(12,4,13,8,7,3,"lime")];
  const stoneLantern=[box(0,0,3,8,8,3,"ash"),rod(0,0,3,0,0,22,2.5,"ash"),
    box(0,0,25,10,9,3,"ash"),box(0,0,29,8,7,3,"iv"),
    box(0,0,33,12,10,2,"slate"),box(0,0,37,6,5,2,"slate")];
  const reedBank=[rod(-15,0,0,-19,2,19,1.2,"lime"),rod(-6,-3,0,-7,-5,22,1.1,"moss"),
    rod(8,4,0,11,5,16,1.2,"lime"),rod(20,-1,0,22,-2,18,1.1,"moss"),
    oval(-6,1,6,21,8,3,"tan")];

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:23,key:"kozaki",place:"神崎町",
    name:"神崎森の神社と利根川",site:"神崎町神崎本宿・神崎神社と神崎森、利根川沿い",
    landmark:"森に包まれた神崎神社の拝殿、五本の幹が伸びる大クス、利根川の岸辺",
    description:"利根川を見下ろす神崎森には、神崎神社と大きなクスノキがある。木々の間を参道が通り、森の向こうに川の水面が広がる。",
    sources:[["神崎町｜神崎神社・大クス・社叢林の歴史と植生","https://www.town.kozaki.chiba.jp/kanko_iju/kanko/history.html"],
      ["神崎町｜神社、神崎森、利根川のまち歩き地図と社殿写真","https://www.town.kozaki.chiba.jp/kanko_iju/kanko/files/201610guidebook-digest.pdf#page=2"],
      ["千葉県教育委員会｜五本の萌芽幹が伸びる大クス","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/n431-005.html"],
      ["千葉県教育委員会｜神崎森の地形・参道・広葉樹林","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/shingikai/bunkazai/documents/shiryou22-3-2.pdf#page=1"],
      ["神崎町｜利根川と神崎町の地形","https://www.town.kozaki.chiba.jp/profile/town_profile.html"]],
    terrain,fort:shrine,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.wood,art.camera.pitch);
      for(const [name,parts] of [["kozaki-shrine",shrine],["forest-torii",torii],
        ["great-camphor",greatCamphor],["tabu",tabu],["sudajii",sudajii],
        ["forest-cedar",forestCedar],["camellia",camellia],["fern-mass",fernMass],
        ["moss-boulders",mossBoulders],["stone-lantern",stoneLantern],
        ["reed-bank",reedBank]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("great-camphor",263,480,1.63,heading-13);
      put("forest-torii",654,353,1.19,heading+90);
      for(const [u,v,s] of [[75,-256,1.12],[318,-266,1.28],[496,-286,1.09],
        [698,-310,1.24],[1027,-266,1.19],[1146,-354,1.18],
        [467,392,1.17],[841,418,1.26],[1089,339,1.12]])put("tabu",u,v,s);
      for(const [u,v,s] of [[142,390,1.18],[384,480,1.25],[546,-364,1.16],
        [912,-282,1.22],[1199,-270,1.3],[996,456,1.18]])put("sudajii",u,v,s);
      for(const [u,v,s] of [[146,-354,1.07],[765,-365,1.19],[1084,-360,1.08],
        [580,494,1.15],[1198,486,1.13]])put("forest-cedar",u,v,s);
      for(const [u,v,s] of [[113,535,1.19],[620,-279,1.07],[988,-331,1.15],
        [738,502,1.21],[1131,548,1.17]])put("camellia",u,v,s);
      for(const [u,v,s] of [[58,310,1.06],[437,314,1.17],[778,341,1.12],
        [960,330,1.03],[1249,367,1.16],[372,-339,1.05],[840,-314,1.11]])put("fern-mass",u,v,s);
      for(const [u,v,s] of [[115,447,1.06],[524,360,1.15],[926,406,1.2],
        [1058,-310,1.08],[357,-307,1.09]])put("moss-boulders",u,v,s);
      for(const [u,v] of [[741,351],[1122,355]])put("stone-lantern",u,v,1.03);
      for(const [u,v,s] of [[383,-362,1.05],[613,-385,1.11],[879,-374,1.04],
        [1042,-399,1.14]])put("reed-bank",u,v,s,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#a4d8cf";
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const phase=((x*.21+y*.69-time*29+7*Math.sin(y*.035))%97+97)%97;
            if(phase<2.2&&Math.sin(x*.26-y*.18)>.1){ctx.globalAlpha=.3;dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"kozaki-shrine",x,y,scale*fortScale);}};
    }},78));
})();
