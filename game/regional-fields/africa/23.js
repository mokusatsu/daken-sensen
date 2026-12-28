"use strict";

(() => {
  const heading=battleArt.camera.heading;
  const fortScale=1.37;
  const {box,oval,rod,taper}=fieldShapes;

  // 礼拝室の正面は +y。中央の金色ドームを低いアーケードと二本の細いミナレットで受ける。
  function nationalMosque(){
    const p=[box(0,-5,4,39,28,4,"ash",2),box(0,-7,15,35,23,12,"iv",1),box(0,-9,27,37,25,2,"tea"),
      box(0,22,11,33,3,10,"iv"),box(0,23,22,34,4,2,"gold"),box(0,27,5,18,6,4,"tan"),box(0,27,15,11,1,10,"deep"),oval(0,28,19,11,1,7,"deep")];
    p.push(oval(0,-8,31,29,24,8,"gold"),taper(0,-8,35,24,26,2,.84,"gold"),taper(0,-8,58,7,6,1,.84,"tea"),rod(0,-8,65,0,-8,72,1,"gold"));
    for(const x of [-31,31]){
      p.push(box(x,0,26,5,5,26,"iv"),box(x,0,51,6,6,3,"gold"),box(x,0,55,4,4,15,"iv"),taper(x,0,69,8,7,1,.9,"gold"),rod(x,0,77,x,0,84,.8,"tea"));
    }
    for(const x of [-25,-15,-5,5,15,25])p.push(oval(x,23,15,4,1,8,"deep"),box(x,22,8,4,1,6,"iv"),box(x,24,22,5,1,1,"tea"));
    for(const y of [-18,-7,6])p.push(box(-39,y,16,1,2,10,"steel"),box(39,y,16,1,2,10,"steel"));
    return p;
  }
  function ministryWing(levels){
    const p=[box(0,0,5,34,18,5,"ash"),box(0,-2,levels*8,31,15,levels*8,"iv"),box(0,0,levels*16+4,35,19,2,"steel")];
    for(let i=0;i<levels;i++){
      const z=10+i*16;
      p.push(box(0,18,z,32,1,6,"sky"),box(0,-19,z,31,1,5,"steel"));
      for(const x of [-24,-12,0,12,24])p.push(box(x,19,z,2,1,8,"deep"),box(x,-20,z,2,1,7,"sky"));
    }
    p.push(box(-18,19,9,7,1,9,"deep"),box(18,19,9,7,1,9,"deep"));
    return p;
  }
  function embassy(){
    const p=[box(0,-2,6,30,20,6,"tan"),box(-12,1,17,17,13,7,"iv"),box(15,-4,14,13,14,5,"sky"),
      box(0,-1,25,33,22,2,"clay"),box(-12,12,17,4,1,8,"deep"),box(15,11,16,5,1,5,"steel"),box(0,17,7,9,1,7,"wood")];
    for(const x of [-25,-8,9,26])p.push(box(x,19,12,2,1,9,"iv"));
    return p;
  }
  function hotel(){
    const p=[box(0,0,5,32,20,5,"ash"),box(0,-2,27,29,17,23,"iv"),box(0,-2,51,32,20,2,"steel")];
    for(let z=12;z<49;z+=10)for(const x of [-21,-10,1,12,22])p.push(box(x,18,z,3,1,4,"sky"),box(x,-19,z,3,1,4,"steel"));
    p.push(box(-19,18,9,7,1,8,"deep"),box(19,18,9,7,1,8,"deep"),oval(18,-8,57,7,7,4,"gold"));
    return p;
  }
  function courtyardOffice(){
    const p=[box(-11,-3,6,18,14,6,"ash"),box(-11,-3,19,20,16,7,"iv"),box(-11,-3,28,22,18,2,"steel"),
      box(17,5,5,10,18,5,"tan"),box(17,5,16,11,20,6,"iv"),box(17,5,24,13,22,2,"clay"),
      box(0,18,6,8,3,6,"wood"),box(0,20,13,13,1,7,"deep"),box(-11,15,18,4,1,5,"sky"),box(17,20,15,4,1,5,"sky")];
    for(const y of [-10,2,14])p.push(box(-28,y,13,1,2,8,"steel"),box(29,y,12,1,2,7,"steel"));
    return p;
  }
  function canopyTree(){
    return [rod(0,0,0,0,0,27,3,"wood"),rod(0,0,18,-19,4,35,2,"wood"),rod(0,0,19,18,-5,37,2,"wood"),
      oval(-20,5,38,24,18,12,"moss"),oval(20,-5,41,23,19,13,"lime"),oval(0,5,49,25,20,13,"moss")];
  }
  function palmLine(){
    const p=[rod(0,0,0,1,0,31,2.3,"wood")];
    for(let i=0;i<7;i++){const a=i*Math.PI*2/7;p.push(rod(1,0,29,1+Math.cos(a)*16,Math.sin(a)*16,35+i%3,1.5,i%2?"moss":"lime"));}
    return p;
  }
  function fountain(){
    return [oval(0,0,2,25,20,2,"ash"),oval(0,0,5,21,16,1,"sky"),oval(0,0,10,7,7,6,"iv"),oval(0,0,16,12,11,2,"gold"),rod(0,0,17,0,0,27,.8,"sky")];
  }
  function lamp(){
    return [box(0,0,1,2,2,1,"ash"),rod(0,0,1,0,0,23,.8,"steel"),box(0,0,25,5,4,2,"gold"),oval(0,0,28,4,3,2,"iv")];
  }
  function bus(){
    const p=[box(0,0,5,25,10,5,"deep"),box(0,0,14,24,10,6,"iv"),box(0,0,21,25,11,2,"red"),box(0,0,23,22,9,1,"iv"),box(0,10,14,19,1,5,"sky")];
    for(const x of [-17,-8,1,10,19])p.push(box(x,11,15,2,1,4,"sky"));
    for(const x of [-17,17])for(const y of [-7,7])p.push(oval(x,y,4,4,3,4,"ink"));
    return p;
  }
  function roundaboutGarden(){
    return [oval(0,0,2,27,23,2,"moss"),oval(0,0,5,22,18,1,"lime"),oval(-11,2,8,8,7,5,"red"),oval(11,-2,8,8,7,5,"apr"),
      oval(0,0,9,6,6,6,"iv"),oval(0,0,15,10,9,2,"gold"),rod(0,0,16,0,0,26,.8,"sky")];
  }

  // 車道・歩道・敷地は同じ通りの中心線から測る。
  const north=fieldStreet(0,-320,0),south=fieldStreet(0,310,0);
  const districts=[
    {axis:north,side:-1,cross:[238,990],lots:[
      ["ministry-wing",84,91,1.23],["embassy",168,85,1.15],["hotel",321,90,1.1],
      ["ministry-wing",463,96,1.18],["embassy",584,84,1.15],["ministry-wing",726,92,1.3],
      ["embassy",868,88,1.15],["courtyard-office",1080,98,1.1],["ministry-wing",1195,91,1.25],
      ["courtyard-office",146,227,1.1],["hotel",618,231,1.1],["ministry-wing",899,226,1.2]
    ],buses:[35,383,656,923],trees:[28,391,534,803,1138],palms:[135,290,657,938,1034],beds:[350,815]},
    {axis:south,side:1,cross:[70,850],lots:[
      ["ministry-wing",-25,95,1.21],["embassy",170,86,1.15],["ministry-wing",310,91,1.29],
      ["embassy",481,96,1.15],["courtyard-office",631,94,1.1],["embassy",762,99,1.15],
      ["ministry-wing",954,96,1.2],["embassy",1090,84,1.15],["ministry-wing",1197,92,1.25],
      ["hotel",156,236,1.1],["courtyard-office",379,234,1.1],["hotel",566,230,1.1]
    ],buses:[-7,467,767],trees:[-34,226,394,564,702,1026],palms:[124,378,587,803,911,1150],beds:[262,522]}
  ];

  function makeTerrain(){
    const colors={road:"#70757a",asphalt:"#555b62",paving:"#c7bca7",plaza:"#dac69e",sidewalk:"#a99f91",median:"#8e9f61",garden:"#758b55",lawn:"#90a65d",lot:"#b8a887",crossing:"#e4d7b8",shadow:"#637069",gravel:"#9d9284"};
    const walkableMaterials=new Set(["road","asphalt","paving","plaza","sidewalk","median","garden","lawn","lot","crossing"]);
    const {noise}=createFieldTerrainGrid();
    const ellipse=(u,v,x,y,rx,ry)=>((u-x)/rx)**2+((v-y)/ry)**2;
    function sample(u,v){
      const grain=noise(u/18,v/25),broad=noise(u/133,v/143);
      const ring=ellipse(u,v,516,5,170,113);
      const avenue=72*Math.sin((u-180)/236)+8,diagonal=Math.abs(v-avenue);
      let material=grain>.62?"lawn":"garden",z=0;
      if(Math.abs(v)<=168){
        material=diagonal<22?"road":diagonal<31?"sidewalk":broad>.51?"lawn":"garden";
      }
      if(ring<1.26&&ring>.82)material="road";
      else if(ring<=.82)material=ring<.17?"plaza":ring<.38?"garden":grain>.5?"lawn":"plaza";
      if(Math.abs(v)>168){
        const {axis,side,cross,lots}=districts[v<0?0:1];
        const x=axis.along(u,v),d=axis.across(u,v)*side;
        const corner=Math.min(...cross.map(c=>Math.abs(x-c)));
        const edge=Math.min(Math.abs(d)-30,corner-22);
        material=broad>.5?"lawn":"garden";
        if((d>45&&d<137)||(d>190&&d<277))material=grain>.64?"lot":"paving";
        if(d>141&&d<181)material="sidewalk";
        if(lots.some(([,at,depth])=>Math.abs(x-at)<11&&d<depth&&d>depth-66))material="plaza";
        if(edge<15)material="sidewalk";
        if(edge<0){
          material="road";
          if(Math.abs(d)<3&&corner>43&&Math.floor(x/23)%2===0)material="crossing";
          if(corner>29&&corner<42&&Math.abs(d)<26&&Math.floor(d/6)%2===0)material="crossing";
        }
      }
      // 横道は並木帯を抜けて環状大通りに合流する。
      if(Math.abs(v)<=168&&ring>1.26){
        const side=v<avenue?-1:1;
        const gap=Math.min(...districts[side<0?0:1].cross.map(x=>Math.abs(u-x)));
        if(gap<22)material="road";
        else if(gap<37&&diagonal>22)material="sidewalk";
      }
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.06,1.15,1.23];
    return {base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,17,shades);}};
  }

  const terrain=makeTerrain(),fort=nationalMosque();
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:23,key:"nigeria",place:"ナイジェリア",
    name:"アブジャ国立モスクと首都の環状大通り",
    site:"アブジャ中央業務地区、国立モスクとサニ・アバチャ・ウェイ周辺の広場・大通り",
    landmark:"金色の大ドーム、二本のミナレット、舗装された前庭、環状交差点と整然とした街路樹",
    description:"アブジャの街でひときわ光を集めるのは、国立モスクの金色のドーム。両脇の細長いミナレットと見比べると、屋根の丸みと大きさがよく分かる。",
    sources:[
      ["IRCICA｜アブジャ国立モスクの礼拝室、図書館、学校と金色のドーム","https://www.islamicarchitecturalheritage.com/listings/abuja-national-mosque"],
      ["Archnet｜国立モスクの大ドームと複合施設","https://www.archnet.org/sites/703?media_content_id=18826"],
      ["OpenStreetMap｜アブジャ中央業務地区","https://www.openstreetmap.org/#map=15/9.057/7.489"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("national-mosque",fort);model("ministry-wing",ministryWing(3));model("embassy",embassy());model("hotel",hotel());model("courtyard-office",courtyardOffice());model("canopy-tree",canopyTree());model("palm-line",palmLine());model("lamp",lamp());model("bus",bus());model("roundabout",roundaboutGarden());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      for(const {axis,side,lots,buses,trees,palms,beds} of districts){
        for(const [name,x,depth,size] of lots){
          const [u,v,k,a]=axis.lot(x,side*depth,size);
          put(name,u,v,k,heading+a);
        }
        for(const x of buses){const [u,v]=axis.lot(x,0,1.05);put("bus",u,v,1.05,heading+90);}
        const curb=(name,x,d,k,a=0)=>{const [u,v]=axis.lot(x,side*d,k);put(name,u,v,k,heading+a);};
        for(const x of trees)curb("canopy-tree",x,158,1.1,x%35);
        for(const x of palms)curb("palm-line",x,48,1,x%43);
        for(const x of beds)curb("roundabout",x,-73,.94);
        for(const x of side<0?[115,429,623,895,1118]:[207,341,676,941,1080])curb("lamp",x,-47,1.08);
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"national-mosque",x,y,scale*fortScale);}};
    }
  },41*fortScale));
})();
