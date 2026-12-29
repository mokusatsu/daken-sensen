"use strict";
(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading;
  const {noise}=createFieldTerrainGrid();
  const colors={lawn:"#9baf70",grass:"#86a069",fresh:"#aabb80",violets:"#b7ad85",petals:"#cea9a6",
    thicket:"#537b58",woodland:"#62895d",deepGreen:"#476b53",reed:"#798c59",
    bank:"#827f6e",riprap:"#a19682",trail:"#c0ab99",granite:"#a79c91",joint:"#948c84",
    parkPath:"#b9a98f",sand:"#d0bd97",landing:"#d9c8ae",brick:"#b98b75",
    lake:"#497e82",shallowWater:"#6b9b91",hillWater:"#416a78",skyWater:"#568d92",blossomWater:"#779a9a"};
  const water=new Set(["lake","shallowWater","hillWater","skyWater","blossomWater"]);
  const walkableMaterials=new Set(Object.keys(colors).filter(material=>!water.has(material)));
  const ovalDistance=(u,v,x,y,rx,ry)=>(Math.hypot((u-x)/rx,(v-y)/ry)-1)*Math.min(rx,ry);
  const theatreWalk=[[685,114],[715,211],[755,235],[851,240],[949,209],[1004,148],[1113,69],[1124,-7]];
  const entryWalk=[[-98,0],[52,0],[141,3],[239,25],[430,40],[615,15],[775,-33],[915,-56],[1078,-17],[1280,26],[1530,79]];
  const museumWalk=[[404,119],[444,223],[443,330],[483,399],[544,391],[608,366],[687,351],[705,273],[715,211]];
  const terraceSteps=[[544,391],[546,353]];
  const lakeWalk=[[182,19],[235,-64],[314,-171],[435,-193],[606,-190],[744,-206],[859,-230],[915,-196],[971,-129],[1034,-98]];
  const lastBend=[[1034,-98],[1078,-17]];

  function pathDistance(u,v,points) {
    let squared=Infinity;
    for(let index=1;index<points.length;index++){
      const [x,y]=points[index-1], [a,b]=points[index];
      const dx=a-x,dy=b-y;
      const t=Math.max(0,Math.min(1,((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy)));
      squared=Math.min(squared,(u-x-t*dx)**2+(v-y-t*dy)**2);
    }
    return Math.sqrt(squared);
  }

  function mergeBasins(first,second,radius) {
    const overlap=Math.max(0,1-Math.abs(first-second)/radius);
    return Math.min(first,second)-overlap*overlap*radius*.25;
  }

  function sample(u,v) {
    const mottled=noise(u/35,v/30), grove=noise((u-75)/88,(v+111)/67);
    const island=ovalDistance(u,v,14,-3,27,51);
    const longPond=ovalDistance(u,v,387,-379+20*Math.sin(u/187),605,161);
    const bankBay=ovalDistance(u,v,691,-325,207,103);
    const shallowEnd=ovalDistance(u,v,-92,-130,145,259);
    const bridgeBay=ovalDistance(u,v,-43,18,99,129);
    const basins=mergeBasins(mergeBasins(longPond,bankBay,26),mergeBasins(shallowEnd,bridgeBay,20),54);
    const bank=Math.max(basins+5*(mottled-.5),-island);
    const court=u>=55&&u<=947&&Math.abs(v)<=190;
    if(island<0){
      return {z:0,material:island>-4?"riprap":Math.abs(v)<22&&u>0?"landing":grove>.51?"reed":"grass"};
    }
    if(bank<0&&!court){
      const material=bank>-18?"shallowWater":bank>-44&&grove>.58?"blossomWater":
        v< -454&&grove>.46?"hillWater":mottled>.58?"skyWater":"lake";
      return {z:-10.5,material};
    }
    const entry=pathDistance(u,v,entryWalk);
    const lookout=pathDistance(u,v,lakeWalk);
    const lawnSlope=42+24*Math.cos((u-151)/169)+21*Math.sin(u/361);
    if(court){
      if(entry<21||u<149&&Math.abs(v)<34)return {z:0,material:entry>17?"landing":"parkPath"};
      if(lookout<8||pathDistance(u,v,theatreWalk)<9||pathDistance(u,v,museumWalk)<8)return {z:0,material:"trail"};
      if(bank<26&&mottled>.62)return {z:0,material:"petals"};
      return {z:0,material:grove>.55?"grass":mottled>.63?"fresh":"lawn"};
    }
    if(bank<7)return {z:-3.5,material:mottled>.46?"riprap":"bank"};
    const perimeter=bank<27;
    if(perimeter||lookout<8||pathDistance(u,v,lastBend)<8){
      return {z:0,material:bank>23&&mottled>.57?"petals":bank<11?"riprap":"trail"};
    }
    if(entry<20)return {z:0,material:entry<17?"parkPath":"landing"};
    if(u>476&&u<615&&v>295&&v<357){
      return {z:7,material:Math.floor((u+.4*v)/19)%5===0?"joint":v>338?"granite":"landing"};
    }
    if(pathDistance(u,v,terraceSteps)<10){
      return {z:v<367?7:v<376?3.5:0,material:"granite"};
    }
    if(pathDistance(u,v,museumWalk)<8||pathDistance(u,v,theatreWalk)<9){
      return {z:0,material:"trail"};
    }
    if(ovalDistance(u,v,798,260,122,51)<0){
      return {z:0,material:v>276&&u>718&&u<846?"sand":mottled>.54?"lawn":"fresh"};
    }
    if(bank<53&&mottled>.68)return {z:0,material:"petals"};
    const ridge=v>0?v-340-lawnSlope:-v-427+54*Math.cos(u/161);
    const steps=Math.max(0,Math.min(12,Math.floor((bank-25)/7),Math.floor((ridge+17*grove)/13)));
    if(steps>0)return {z:steps*3.5,material:grove>.61?"deepGreen":mottled>.43?"woodland":"thicket"};
    if(v>204&&v<338&&grove>.64&&mottled>.53)return {z:0,material:"violets"};
    return {z:0,material:grove>.52?"grass":mottled>.61?"fresh":"lawn"};
  }

  const terrain={base:"land",color:colors.lawn,floorColor:colors.grass,colors,features:[],sample,walkableMaterials,
    isWater:(u,v)=>water.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,411,18,[.68,.8,.92,1,1.09,1.19,1.27],water,"bank");}};

  // 弁天島の朱と白の堂、拝所へ上る弁天橋。
  const fortScale=1.21;
  const fort=[box(0,-10,1,19,14,1.5,"slate"),box(0,-10,3.5,17,12.5,1.5,"ash"),
    box(0,-11,13,12.5,8,8,"iv"),box(0,-2,12,5.5,1,7,"deep"),box(0,-.7,11,4,1,5.4,"wood"),
    box(0,-.1,16,1.1,.7,1.7,"gold"),box(0,-9,20,14.5,10.2,1.8,"red"),
    box(0,6,5,8,4,1,"ash"),box(0,9,3,7,3.3,1,"slate"),box(0,-19.2,15,8,1,4.6,"red"),
    box(0,-20.4,15,6.6,.7,3.8,"deep"),rod(-8,-21,11,8,-21,11,.95,"red")];
  for(const x of [-13.5,13.5]){
    for(const y of [-19,-10,-.5])fort.push(rod(x,y,4,x,y,22,1.5,"red"));
    fort.push(box(x,-10,14,.9,6.2,4,"red"),box(x*1.063,-10,14,.9,4.6,2.9,"deep"));
    for(const y of [-15,-9,-3])fort.push(rod(x*1.14,y,6,x*1.14,y,11,1,"red"));
    fort.push(rod(x*1.14,-18,10,x*1.14,1,10,1,"red"));
  }
  for(let layer=0;layer<=13;layer++){
    const z=22+layer, width=20-layer*1.24, depth=14.4-layer*.84;
    fort.push(box(0,-9,z,width,depth,.62,layer<2?"deep":"slate"));
  }
  fort.push(rod(-17,-9,23,-5,-9,34,1,"steel"),rod(17,-9,23,5,-9,34,1,"steel"),
    rod(0,4,23,0,-9,35,1,"steel"),rod(0,-22,23,0,-9,35,1,"deep"),
    box(0,-9,36,4,1.1,1,"deep"),oval(0,-9,38,1.7,1.7,2,"gold"));
  const heightAt=y=>3+7*Math.sin((y-7)/41*Math.PI);
  for(let y=8;y<=49;y++){
    const z=heightAt(y);
    fort.push(box(0,y,z,6.5,.6,1,"wood"));
    for(const x of [-7,7])fort.push(box(x,y,z+4.3,.8,.62,.83,"red"),box(x,y,z+7,.96,.65,.82,"red"));
  }
  for(const x of [-7,7]){
    for(const y of [9,18,28,38,48]){
      const z=heightAt(y);
      fort.push(rod(x,y,z-1,x,y,z+8,1.02,"red"));
      if(y===9||y===48)fort.push(oval(x,y,z+8,1.6,1.6,1.4,"gold"));
    }
    fort.push(rod(x,24,0,x,24,heightAt(24),.95,"slate"),rod(x,35,0,x,35,heightAt(35),.95,"slate"));
  }

  const gallery=[box(-3,-2,1.2,31,11.6,1.2,"tan"),box(-11,-2,8,20,10,7,"clay"),
    box(18,-2,6.7,10,8.5,5.8,"tea"),box(-3,-3,19,11,9,4.5,"clay"),box(-5,-3,24,13,10,1.3,"slate"),
    box(-20,-2,16,11,11,1.3,"tea"),box(17,-4,13,14,9,1.3,"tea"),
    box(22,-8,14,10,3,1,"deep"),box(-4,9,11,9,1,7,"deep"),box(-5,11,9,5.5,1,4.8,"glass"),
    box(-4,12,16,10.5,4,1.2,"ash"),box(-5,13,1.2,11,3,1.2,"iv"),box(9,13,1,9,2,1,"ash"),
    box(-18,8.5,9,7.5,1.4,4,"glass"),box(18,8,8,7.8,1,3.8,"deep"),box(18,9,8,6,.7,2.5,"sky"),
    box(12,-11,7,10,1,3.1,"deep"),box(-19,-12,8,8.5,1,3.2,"sky"),
    box(-8,5,23,2,4,1.2,"iv"),box(16,-5,16,3,2.5,2,"steel"),
    rod(-31,-11,7,-30,7,7,1,"tan"),rod(28,-9,6,28,6,6,1.1,"tan"),rod(-14,10,10,-14,10,16,1.1,"ash"),
    rod(6,10,9,6,10,16,1.4,"ash"),rod(22,-11,4,22,-11,10,1,"ash")];
  for(const x of [-24,-19,-14,15,20,25])gallery.push(rod(x,9,5,x,9,12,.75,"tea"));
  gallery.push(rod(-10,-12,4,-10,-12,12,1,"tea"),rod(-23,-12,4,-23,-12,12,1,"tea"),
    box(4,7,21,2,1,1,"gold"),box(8,7,21,1.5,1,1,"gold"));

  const pavilion=[box(0,0,1.5,14,8,1.5,"tan"),box(0,-4,6,12,2,1.1,"wood"),
    rod(-12,-5,1,-12,-5,18,1.4,"wood"),rod(12,-5,1,12,-5,18,1.4,"wood"),
    rod(-12,5,1,-12,5,17,1.4,"wood"),rod(12,5,1,12,5,17,1.4,"wood"),
    rod(-12,-5,15,12,-5,15,1.1,"tea"),rod(-12,-5,11,-12,5,15,.9,"tea")];
  for(let y=-8;y<=7;y++)pavilion.push(box(0,y,18+(8-Math.abs(y))*.43,15,.63,.9,"deep"));
  pavilion.push(rod(-15,0,21,15,0,21,1.1,"slate"));

  const bench=[box(0,1,5,13,3,1.1,"tan"),rod(-10,-2,1,-10,1,5,1.3,"slate"),rod(10,-2,1,10,1,5,1.3,"slate"),
    rod(-10,-2,1,-10,-3,10,1.3,"slate"),rod(10,-2,1,10,-3,10,1.3,"slate"),box(0,-3,8,12,1,1,"wood")];
  const plan=[rod(-8,0,0,-8,0,13,1.15,"tea"),rod(8,0,0,8,0,13,1.15,"tea"),box(0,0,15,10,2.2,5,"wood"),
    box(0,2,15,8.5,1,3.4,"ash"),rod(-6,3,14,3,3,17,1,"sea"),rod(3,3,17,6,3,14,1,"moss"),
    box(-4,3,16,1,1,1,"pink"),box(5,3,14,1,1,1,"pink"),rod(-7,-2,12,7,-2,12,.8,"tea")];

  const planting=[
    ["枝垂れ桜の長い花房",174,346,1.6,heading+2,[rod(0,0,0,2,-1,27,2.3,"wood"),rod(1,0,14,-13,3,29,1.4,"tea"),rod(1,-1,22,13,3,35,1.15,"wood"),rod(9,1,28,22,4,21,1,"wood"),oval(-13,2,31,11,8,6,"pink"),oval(1,-3,31,11,10,8,"gum"),oval(15,3,32,13,7,7,"iv"),oval(23,4,23,5,5,9,"pink"),oval(-19,5,23,4,3,7,"gum")]],
    ["湖畔の白いソメイヨシノ",577,-572,1.27,heading+9,[rod(0,0,0,0,-2,24,2.25,"wood"),rod(0,-2,16,-13,1,24,1.3,"tea"),rod(-2,-2,19,10,-5,30,1.2,"wood"),oval(-15,1,25,11,8,6,"iv"),oval(-4,0,29,10,7,6,"gum"),oval(10,-5,31,13,8,7,"iv"),oval(18,-3,23,7,7,5,"pink")]],
    ["横枝が重なる古桜",270,353,1.6,heading-17,[rod(-2,1,0,4,-2,27,2.5,"wood"),rod(1,0,14,-20,6,27,1.6,"wood"),rod(3,-3,19,17,0,27,1.5,"tea"),oval(-22,8,28,12,8,7,"iv"),oval(-14,3,34,10,8,6,"gum"),oval(0,-4,32,11,9,7,"iv"),oval(15,0,28,13,9,7,"pink"),oval(16,5,33,7,5,4,"iv")]],
    ["草地の三つ又の桜",349,329,1.51,heading+13,[rod(0,0,0,-2,3,27,2,"wood"),rod(-1,1,10,-11,-9,20,1.4,"tea"),rod(-2,2,15,13,4,29,1.3,"wood"),oval(-11,-9,21,10,8,7,"gum"),oval(-2,0,29,9,8,7,"iv"),oval(9,5,31,9,9,7,"iv"),oval(17,5,26,7,6,5,"pink")]],
    ["花びらの下のツツジ",396,351,1.42,heading,[oval(-12,-2,6,10,9,6,"moss"),oval(0,2,9,11,9,8,"moss"),oval(11,-3,5,9,7,5,"lime"),oval(-8,-1,11,4,4,3,"berry"),oval(5,2,13,4,4,2,"pink"),oval(14,-4,8,3,4,2,"pink")]],
    ["若葉のケヤキ",487,444,1.49,heading+18,[rod(0,0,0,0,1,31,2.5,"wood"),rod(0,1,14,-15,-4,27,1.5,"tea"),rod(0,1,18,11,4,34,1.4,"wood"),oval(-13,-4,27,11,10,9,"moss"),oval(0,-2,34,12,9,10,"lime"),oval(11,3,37,10,9,10,"moss"),oval(18,4,30,6,7,6,"lime")]],
    ["展示棟裏の山桜",584,472,1.49,heading-7,[rod(0,0,0,-5,0,28,2.2,"wood"),rod(-2,1,15,-13,-8,23,1.3,"tea"),rod(-4,0,18,11,3,33,1.3,"wood"),oval(-15,-7,26,12,8,7,"gum"),oval(-5,0,32,12,9,8,"pink"),oval(11,3,33,11,8,8,"gum"),oval(13,8,26,7,5,4,"iv")]],
    ["湖岸の小さなヨシ",615,-220,1.15,heading+90,[rod(-9,0,0,-11,-2,10,.8,"moss"),rod(-2,0,0,3,0,16,.9,"wood"),rod(6,3,0,10,6,13,.9,"lime"),rod(1,4,0,-3,7,8,.9,"moss"),oval(3,0,16,1.5,1.5,3,"tea")]],
    ["湖を望む短い双幹",750,-568,1.45,heading-14,[rod(-5,0,0,-10,1,21,1.9,"wood"),rod(6,-1,0,10,-3,26,2,"tea"),oval(-11,2,22,11,9,8,"pink"),oval(9,-3,28,13,9,9,"iv"),oval(3,0,23,10,7,7,"gum"),oval(17,-4,24,6,5,5,"pink")]],
    ["花見広場の八重桜",724,379,1.55,heading+22,[rod(-2,0,0,1,2,28,2.2,"wood"),rod(0,1,13,-14,-7,24,1.4,"wood"),rod(0,1,18,13,8,26,1.3,"tea"),oval(-14,-7,26,12,8,8,"pink"),oval(0,2,32,13,9,8,"gum"),oval(13,7,27,12,8,7,"pink"),oval(17,1,32,7,4,5,"iv"),oval(-2,-8,34,6,4,4,"iv")]],
    ["斜面を覆うクスノキ",816,464,1.54,heading-9,[rod(0,0,0,7,1,32,2.8,"wood"),rod(4,0,16,-11,-4,28,1.7,"tea"),oval(-13,-3,30,13,12,10,"moss"),oval(4,0,34,15,11,13,"moss"),oval(16,3,31,11,9,10,"lime"),oval(-6,2,36,10,7,6,"lime")]],
    ["枝先の明るい若桜",893,339,1.42,heading+5,[rod(0,0,0,1,0,22,1.9,"wood"),rod(0,0,13,-11,-4,23,1.1,"tea"),rod(0,0,11,9,5,20,1.15,"wood"),oval(-11,-3,25,10,7,6,"iv"),oval(0,-1,25,9,7,6,"pink"),oval(11,5,23,9,8,6,"iv")]],
    ["弁天湖の木陰を作る桜",975,-323,1.45,heading+23,[rod(0,0,0,3,0,26,2.3,"wood"),rod(1,0,14,-13,4,25,1.3,"tea"),rod(3,0,17,15,-6,30,1.6,"wood"),oval(-14,4,25,8,9,6,"gum"),oval(1,0,29,12,10,9,"iv"),oval(15,-5,32,11,9,7,"pink"),oval(21,-6,29,7,6,6,"iv")]],
    ["あずまや裏の丸い草むら",862,302,1.24,heading,[oval(-11,0,5,9,7,5,"moss"),oval(0,1,5,9,8,6,"lime"),oval(8,-3,7,9,8,5,"moss"),oval(5,1,10,2,2,1,"pink"),oval(-9,3,8,2,1.5,1,"iv")]],
    ["尾根の細いメタセコイア",986,451,1.28,heading-5,[rod(1,-1,0,-1,0,43,2.2,"tea"),oval(0,0,21,12,9,12,"moss"),oval(-2,0,31,9,7,11,"moss"),oval(-1,1,39,5,5,9,"lime"),oval(3,4,20,9,6,7,"lime")]],
    ["県道側の淡い桜",1083,-251,1.47,heading-5,[rod(0,0,0,-4,0,25,2.4,"wood"),rod(-2,0,14,12,5,24,1.3,"tea"),oval(-13,-2,25,12,10,7,"iv"),oval(-1,0,29,11,10,8,"gum"),oval(11,4,26,13,9,7,"iv"),oval(9,-2,32,6,5,5,"pink")]],
    ["島の石垣に枝を伸ばす桜",-6,-26,1.03,heading+4,[rod(0,0,0,1,-3,12,1.5,"wood"),rod(1,-1,7,-7,-2,12,.9,"tea"),oval(-7,-2,14,8,6,5,"gum"),oval(2,-3,17,7,6,6,"iv"),oval(7,1,13,6,6,4,"pink")]],
    ["園路の細長い白桜",884,-234,1.26,heading+12,[rod(0,0,0,1,0,25,2,"wood"),rod(0,0,12,-10,1,20,1.15,"tea"),rod(1,0,17,7,-7,29,1.35,"wood"),oval(-10,1,21,9,5,5,"pink"),oval(1,-2,27,9,7,8,"iv"),oval(8,-7,29,7,6,6,"gum"),oval(1,-5,35,5,5,5,"iv")]],
    ["山側に開く早咲きの桜",118,452,1.47,heading-16,[rod(-3,1,0,-1,1,25,2.15,"wood"),rod(-2,1,12,-9,-8,22,1.3,"tea"),rod(-1,1,16,15,4,26,1.2,"wood"),oval(-11,-7,23,11,7,8,"pink"),oval(-2,1,27,11,10,8,"gum"),oval(13,4,28,13,6,6,"pink"),oval(21,5,24,6,6,4,"gum")]],
    ["木陰のアジサイと下草",317,468,1.37,heading,[oval(-13,0,5,10,8,5,"moss"),oval(-2,2,8,11,7,7,"moss"),oval(12,-3,8,12,8,7,"lime"),oval(-11,2,10,3,3,2,"lil"),oval(0,3,14,4,3,2,"lil"),oval(10,-2,13,5,4,2,"lil"),oval(18,-3,10,3,3,2,"ash")]]
  ];

  function lakeMotion(ground) {
    const views=new WeakMap();
    const shades=["rgba(49,74,94,.18)","rgba(91,137,141,.08)","rgba(181,214,202,.16)",
      "rgba(212,234,217,.30)","rgba(241,224,218,.44)"];
    return (ctx,view,time)=>{
      if(time==null)return;
      const mask=ground.waterMask(ctx,view), pixel=fieldSeaPixel(view,mask);
      if(!views.has(view)){
        const cells=[], step=3.5*view.scale;
        for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
          const x=(Math.round(col*step)+Math.min(view.width,Math.round((col+1)*step)))>>1;
          const y=(Math.round(row*step)+Math.min(view.height,Math.round((row+1)*step)))>>1;
          if(!mask[y*view.width+x])continue;
          const sx=x/view.scale,sy=y/view.scale;
          cells.push([x,y,sx*.039-sy*.088+.64*Math.sin(sx*.027),
            sx*.075+sy*.033+.38*Math.sin(sy*.21),sx*.007+sy*.025]);
        }
        views.set(view,cells);
      }
      ctx.save();
      let previous=-1;
      for(const [x,y,ripple,breeze,reflection] of views.get(view)){
        const swell=Math.sin(ripple-time*1.87+.51*Math.sin(breeze+time*.82));
        const glow=Math.cos(reflection-time*.72);
        const tint=swell>.86&&Math.cos(breeze-time*.37)>.18?(glow>.1?4:3):swell+glow*.44>.34?2:swell<-.37?0:1;
        if(tint!==previous){ctx.fillStyle=shades[tint];previous=tint;}
        pixel(ctx,x,y);
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:46,key:"mobara",place:"茂原市",
    name:"桜に囲まれた茂原公園の弁天湖",
    site:"茂原市高師・茂原公園の弁天湖と園路、美術館・郷土資料館",
    landmark:"弁天湖の赤い弁天橋、島のお堂、湖岸のソメイヨシノ",
    description:"茂原公園では、春になると弁天湖を囲む桜の花がほころびます。赤い弁天橋を渡ると弁天島のお堂に着きます。湖の周りの園路からは、水面に映る桜や丘の緑を眺められます。",
    sources:[
      ["茂原市｜茂原公園の地形、施設、弁天湖と園路","https://www.city.mobara.chiba.jp/promotion/0000001554.html"],
      ["茂原市｜弁天橋と島のお堂の外観写真","https://www.city.mobara.chiba.jp/cmsfiles/contents/0000008/8924/2025-05-01.pdf#page=1"],
      ["茂原市｜茂原公園案内図と各広場の位置","https://www.city.mobara.chiba.jp/promotion/cmsfiles/contents/0000001/1554/mobarakanban.pdf#page=1"],
      ["千葉県｜美術館・郷土資料館の外観と正面アプローチ","https://wwwp.pref.chiba.lg.jp/pbbfmap/facility/3224"],
      ["茂原市｜美術館・郷土資料館の外観写真","https://www.city.mobara.chiba.jp/cmsfiles/contents/0000004/4239/R6-2.pdf#page=1"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const building=renderer.sculpt(fort.join(";"),1,1,{radius:59,height:53}), sprite=document.createElement("canvas");
      renderer.drawStack(sprite,building,heading);
      model("茂原市立美術館・郷土資料館",gallery);scene.place("茂原市立美術館・郷土資料館",547,326,1.9,heading+90);
      model("芝生広場の東屋",pavilion);scene.place("芝生広場の東屋",796,286,1.5,heading-90);
      model("園路の木の腰掛け",bench);scene.place("園路の木の腰掛け",442,393,1.23,heading-13);
      model("弁天湖と園路の案内板",plan);scene.place("弁天湖と園路の案内板",1002,-133,1.2,heading+90);
      for(const [name,u,v,size,angle,parts] of planting){model(name,parts);scene.place(name,u,v,size,angle);}
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,paintMotion:lakeMotion(ground),
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale, frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,building,heading,{removeBottom:Math.floor(building.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-building.frameHalf*size),Math.round(y-building.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }
      };
    }
  },62));
})();
