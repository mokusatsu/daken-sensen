"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.72;
  const {box,oval,rod,taper}=fieldShapes;

  // 正面の戸口は y=0 側。左右の祠室を分け、中央の暗い戸口は奥へ引っ込める。
  function beseaseShrine(){
    const p=[],b=(x0,x1,y0,y1,z0,z1,m)=>p.push(box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2,m));
    b(-34,-13,-32,-3,0,17,"clay");b(13,34,-32,-3,0,17,"clay");
    b(-35,-14,-34,-25,0,23,"tea");b(14,35,-34,-25,0,23,"tea");
    b(-31,-16,-4,-1,0,8,"tan");b(16,31,-4,-1,0,8,"tan");
    // 裏の戸口だけを濃くし、兵が出る中央の敷居は低い形状を残さない。
    b(-10,10,-19,-17,0,19,"ink");b(-12,-9,-27,-25,2,19,"iv");b(9,12,-27,-25,2,19,"iv");b(-12,12,-28,-25,18,21,"tan");
    for(const x of [-24,24]){
      b(x-13,x+13,-28,-8,17,21,"tea");b(x-11,x+11,-26,-10,22,25,"tan");
      b(x-9,x+9,-24,-12,26,29,"tea");b(x-6,x+6,-22,-14,30,33,"tea");b(x-3,x+3,-20,-16,34,36,"tea");
      for(const z of [7,13])b(x-9,x-5,-3,-1,z,z+3,"iv");
      for(const y of [-26,-18,-10])p.push(oval(Math.sign(x)*34,y,9,1,3,4,"iv"));
    }
    b(-13,13,-34,-25,21,28,"iv");b(-15,15,-36,-24,28,31,"tea");b(-11,11,-34,-26,32,35,"tea");b(-7,7,-32,-28,36,39,"tea");
    for(const x of [-30,-20,-10,10,20,30])b(x-2,x+2,-3,-1,18,22,"tea");
    return p;
  }
  const shrineRoom=[box(0,-4,9,18,15,9,"clay"),box(0,-4,19,18,15,4,"iv"),box(0,12,10,4,1,10,"wood"),
    box(0,-3,24,23,19,2,"tea"),box(0,-3,28,20,15,2,"tan"),box(0,-3,32,17,11,2,"tea"),box(0,-3,36,14,7,2,"tan"),box(0,-3,40,12,3,2,"tea"),
    oval(12,12,13,3,1,3,"iv"),oval(-12,12,13,3,1,3,"iv")];
  const drummersHall=[box(0,-14,10,29,4,10,"tea"),box(0,0,2,30,17,2,"tan"),box(0,-1,21,33,19,2,"wood"),
    box(0,-1,25,31,14,2,"tea"),box(0,-1,29,28,7,2,"tan"),box(0,-1,32,25,3,1,"tea"),
    ...[-26,-9,9,26].map(x=>box(x,14,12,2,2,10,"clay")),...[-16,0,16].map(x=>oval(x,4,8,5,5,6,"wood"))];
  const hearth=[box(-8,-4,7,13,11,7,"tea"),box(-7,0,16,16,17,2,"tan"),box(-6,0,20,14,10,2,"tea"),
    box(-6,0,23,12,5,1,"tan"),box(-8,8,5,4,1,5,"deep"),oval(12,4,4,9,8,4,"clay"),oval(13,4,8,5,5,3,"slate"),
    box(19,-10,4,4,8,4,"wood")];
  const attendants=[box(-11,0,8,15,13,8,"clay"),box(14,-4,6,10,16,6,"iv"),box(-10,14,7,4,1,7,"wood"),
    box(14,14,12,12,6,1,"wood"),box(14,-4,14,12,17,2,"slate"),box(-11,0,18,17,16,2,"tea"),
    box(-11,0,22,16,12,2,"tan"),box(-11,0,26,14,5,2,"tea")];
  function splayedWall(){return [box(0,0,3,31,2,3,"clay"),box(0,0,7,32,3,1,"tan"),box(-30,0,7,3,4,6,"tea"),box(30,0,7,3,4,6,"tea"),box(-34,-3,5,5,2,4,"clay"),box(34,3,5,5,2,4,"clay")];}
  function cocoaTree(){return [rod(0,0,0,1,0,31,2.5,"wood"),rod(0,0,17,-13,4,32,1.7,"wood"),rod(0,0,19,14,-5,30,1.7,"wood"),oval(-9,3,31,19,17,11,"moss"),oval(10,-4,30,20,18,12,"lime"),oval(1,1,42,18,16,9,"moss")];}
  function plantain(){return [rod(0,0,0,0,0,25,2,"wood"),rod(0,0,23,-18,1,31,2.7,"lime"),rod(0,0,23,17,-5,31,2.7,"moss"),rod(0,0,22,3,17,29,2.5,"lime"),oval(0,0,14,14,12,7,"moss")];}
  function forestClump(){return [oval(-10,-2,5,18,15,5,"moss"),oval(8,4,6,17,14,6,"moss"),rod(-7,0,3,-10,0,18,1.7,"wood"),rod(7,2,3,10,3,20,1.8,"wood"),oval(-8,0,19,14,13,8,"moss"),oval(10,3,21,16,13,9,"lime"),oval(1,0,25,18,15,9,"moss")];}
  function shrineCourt(){return [box(0,0,2,23,19,2,"tan"),box(0,-18,6,22,2,5,"clay"),box(-22,0,6,2,18,5,"clay"),box(22,0,6,2,18,5,"clay"),box(0,15,4,7,3,4,"tea"),oval(0,15,8,8,4,2,"gold")];}
  function drumCircle(){const p=[oval(0,0,2,20,20,2,"tan")];for(let i=0;i<6;i++){const a=Math.PI*2*i/6;p.push(oval(Math.cos(a)*13,Math.sin(a)*13,5,3,3,4,i%2?"tea":"wood"));}return p;}

  function asanteTerrain(){
    const colors={laterite:"#ab674b",court:"#bd7655",path:"#c7835d",dust:"#dcac78",mud:"#875b48",grass:"#9aaf67",moss:"#718b55",leaf:"#637b50",root:"#855d47",drain:"#73594c",edge:"#e2b27c",ash:"#a9997c"};
    const walkableMaterials=new Set(["laterite","court","path","dust","grass","moss","edge","ash"]),{noise,hash}=createFieldTerrainGrid();
    function sample(u,v){
      const n=noise(u/88,v/67),g=noise(u/19,v/27),r=Math.hypot((u-455)/1.25,v-420),q=Math.hypot((u-770)/1.45,v+391);
      const grove=Math.abs(v)>550||u>1030||(u<210&&v>245)||(u>940&&v>180)||(u<300&&v<-260)||(u>930&&v<-230),track=Math.abs(v-.18*(u-500));
      let z=0,material=n+.22*g>.73?"dust":"laterite";
      if(r<166||q<172){material=r<107||q<112?"court":"path";z=r<121&&q>128?3.5:0;}
      else if(track<24||Math.abs(v+343+.08*(u-640))<18){material=track<7?"edge":"path";}
      else if(grove){material=g>.55?"leaf":n>.52?"moss":"grass";z=n>.78?3.5:0;}
      else if(Math.abs(v)>365&&n>.62){material="mud";z=3.5*Math.round(Math.max(0,(n-.6)*4));}
      else if(g>.76){material="root";} else if(g<.14){material="ash";}
      // 進軍帯は平坦に保ちつつ、赤土の広場から各中庭へ向かう枝道を地面の模様だけで描く。
      if(u>=35&&u<=970&&Math.abs(v)<=330){
        const main=Math.abs(v-50*Math.sin((u-90)/145)),north=Math.abs(v+.9*(u-227)),south=Math.abs(v-1.2*(u-490));
        const court=Math.min(Math.hypot((u-188)/1.6,(v-218)/.85),Math.hypot((u-512)/1.7,(v+208)/.85),Math.hypot((u-803)/1.5,(v-188)/.9));
        z=0;
        if(main<24||north<15||south<16)material=main<9?"edge":"path";
        else if(court<58)material=court<42?"court":"dust";
        else material=n>.71?"dust":n+g*.24<.48?"moss":n>.47?"laterite":"grass";
      }
      if(Math.abs(v)>550||u>1030||u< -12){
        z=3.5*Math.round(Math.max(0,Math.min(1,Math.max(Math.abs(v)-550,u-1030,-u)/150))*n*12);
        material=n>.6?"moss":"leaf";
      }
      return {z,material};
    }
    const shades=[.77,.87,.95,1,1.07,1.15,1.23];
    return {base:"land",color:colors.grass,floorColor:colors.laterite,colors,walkableMaterials,sample,features:[],isWater:()=>false,
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,27,shades);}
    };
  }

  const terrain=asanteTerrain(),fort=beseaseShrine();
  registerRegionalField({
    country:"africa",id:12,key:"ghana",place:"ガーナ",name:"エジス・ベセアセのアシャンティ伝統建築",
    site:"クマシ北東、エジス・ベセアセのアシャンティ伝統建築と中庭集落",landmark:"土壁の浮彫、急勾配の茅葺き、四棟で囲む中庭",
    description:"エジス・ベセアセの祠を敵拠点にし、赤土の小径の両側へ土壁と茅葺きの中庭集落を置いた。祠室の間をつなぐ低い屏と、ココアやプランテンの木陰が、開いた祭祀庭と畑の境をつくっている。",
    sources:[["ガーナ博物館・記念物委員会｜アシャンティ伝統建築（四棟と中庭、屏壁）","https://gmmb.gov.gh/asante-traditional-buildings/"],["UNESCO｜アシャンティ伝統建築（材料、茅葺き、浮彫、クマシ近郊の祠）","https://whc.unesco.org/en/list/35"],["UNESCO｜世界遺産教育資料（中庭、赤い下壁と装飾、茅葺き）","https://whc.unesco.org/uploads/activities/documents/activity-21-20.pdf#page=36"],["UNESCO｜建築記録と象徴的な装飾","https://whc.unesco.org/document/189881#page=7"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch),h=art.camera.heading;
      model("besease-shrine",fort);model("shrine",shrineRoom);model("drummers",drummersHall);model("hearth",hearth);model("attendants",attendants);model("splayed-wall",splayedWall());model("cocoa",cocoaTree());model("plantain",plantain());model("forest-clump",forestClump());model("shrine-court",shrineCourt());model("drum-circle",drumCircle());
      const put=(name,u,v,s=1,a=h)=>scene.place(name,u,v,s,a);
      // 奥・手前とも四棟が中庭を囲む。開口と屋根の向きは庭と小径へそろえる。
      // 各庭の祭室を正面に、太鼓を置く吹き放しの棟は庭側に開く。
      for(const [u,v,a] of [[391,-451,90],[656,-467,90],[957,-413,0],[69,447,180],[394,530,-90],[592,440,180],[902,445,0]])put("shrine",u,v,1.07,h+a);
      for(const [u,v,a] of [[312,-382,0],[575,-384,0],[880,-317,-90],[120,361,90],[457,437,180],[719,464,180],[843,551,-90]])put("drummers",u,v,1.04,h+a);
      for(const [u,v,a] of [[457,-373,180],[706,-365,180],[811,-429,0],[178,522,-90],[313,425,0],[691,366,90],[803,385,90]])put("hearth",u,v,1.15,h+a);
      for(const [u,v,a] of [[390,-328,-90],[626,-334,-90],[195,397,172],[380,350,90],[615,538,-90]])put("attendants",u,v,1.12,h+a);
      for(const [u,v,s,a] of [[393,-390,.58,h-90],[650,-391,.6,h-90],[880,-390,.58,h-90],[119,444,.62,h+90],[384,451,.62,h+90],[653,455,.64,h+90],[850,468,.54,h+90]])put("shrine-court",u,v,s,a);
      for(const [u,v,s,a] of [[268,-452,.56,h-90],[760,-455,.54,h-90],[267,550,.58,h+90],[760,560,.53,h+90]])put("splayed-wall",u,v,s,a);
      for(const [u,v,s] of [[211,-475,.86],[486,-483,.82],[745,-484,.88],[1022,-444,.78],[-11,439,.87],[129,578,.84],[437,583,.89],[711,589,.85],[922,493,.77]])put("cocoa",u,v,s,h);
      for(const [u,v,s] of [[85,610,.78],[303,608,.8],[563,613,.76],[838,610,.75],[1042,-360,.7],[246,-474,.7],[953,-480,.66]])put("plantain",u,v,s,h);
      for(const [u,v,s,a] of [[120,-470,.8,h],[336,-487,.88,h+25],[590,-505,.82,h-20],[875,-480,.86,h+18],[1045,-445,.76,h],[ -69,344,.88,h],[13,555,.86,h-25],[244,625,.8,h],[511,622,.9,h+20],[788,628,.86,h-15],[975,545,.78,h]])put("forest-clump",u,v,s,a);
      for(const [u,v,z] of [[-38,210,1.11],[71,-244,1.25],[155,-283,1.28],[202,-354,1.09],[322,-246,1.19],[496,-267,1.22],[736,-276,1.19],[905,-242,1.09],[1127,-272,1.3],[1179,-189,1.2],[1048,-112,1.05],[1146,23,1.36],[1063,125,1.22],[1112,256,1.18],[1030,359,1.25],[913,606,1.13],[625,716,1.35],[514,741,1.26],[359,683,1.31],[119,703,1.29],[21,650,1.18],[230,375,1.01],[507,389,1.22],[779,409,1.09]])put("cocoa",u,v,z,h+u%60);
      for(const [u,v] of [[-86,53],[-73,-104],[211,-242],[278,-303],[393,-253],[553,-277],[654,-254],[804,-262],[1033,-234],[1107,-42],[1210,99],[1073,209],[940,347],[376,599],[787,702],[251,718],[195,615],[582,680],[27,720],[462,689],[68,805],[316,765],[462,841],[672,799],[553,-548],[792,-560],[647,-547]])put("forest-clump",u,v,1.28,h+u%53);
      put("drum-circle",259,451,.58,h+90);put("drum-circle",521,549,.56,h+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"besease-shrine",x,y,scale*fortScale);}};
    }
  });
})();
