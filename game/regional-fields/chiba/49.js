"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes, heading=battleArt.camera.heading;
  const fortScale=1.27;
  const colors={field:"#a6a263",moss:"#849560",fern:"#779257",cedar:"#506f53",olive:"#677c4e",
    maple:"#a46a48",goldLeaf:"#b2934c",ochre:"#986d43",floor:"#8e8763",stone:"#9b8771",silt:"#8a9179",
    road:"#8b8b83",curb:"#a9a594",landing:"#a4a69a",joint:"#8c958e",gravel:"#c0ad8c",clearing:"#b8a481",
    lake:"#408f88",waterDeep:"#2d756f",waterGreen:"#357f75",waterLight:"#64a197",shallow:"#76ab9a"};
  const wet=new Set(["lake","waterDeep","waterGreen","waterLight","shallow"]);
  const {noise}=createFieldTerrainGrid();
  const hills=[
    [225,-528,276,235,68],[573,-489,168,183,49],[999,-533,232,201,69],[1196,-244,206,135,49],
    [-120,412,258,162,54],[97,578,208,215,70],[355,590,104,155,43],[761,674,190,196,68],
    [1127,536,185,212,65]
  ];
  const bank=u=>288+50*Math.sin((u+18)/117)-21*Math.sin(u/46)+45*Math.exp(-(((u-178)/67)**2));
  const opposite=u=>496+75*Math.sin((u-198)/210)+29*Math.sin(u/68);
  const armCenter=v=>824+.18*(v+372)+12*Math.sin((v+383)/56);
  const armWidth=v=>31+59*Math.exp(-(((v+430)/86)**2));
  const parkRoad=u=>146+26*Math.cos((u-264)/123)-10*Math.sin(u/49);
  const ridgeRoad=u=>-117-37*Math.sin((u-35)/242)+11*Math.cos(u/67);
  const dockU=428;
  const bridgeV=-370, bridgeU=armCenter(bridgeV);

  function sample(u,v) {
    const leaf=noise(u/88,v/65), mottled=noise(u/13-4,v/16+9), soil=noise(u/25,v/22);
    const south=Math.min(v-bank(u),opposite(u)-v);
    const inlet=Math.min(-v-290,armWidth(v)-Math.abs(u-armCenter(v)));
    const tail=Math.min(-u-28,155-Math.abs(v+28));
    const depth=Math.max(south,inlet,tail)+(soil-.5)*9;
    if(depth>0){
      const ripples=noise((u+.94*v)/79,v/25);
      const material=depth<13?"shallow":depth<37?"waterLight":
        ripples>.64?"lake":depth>90&&ripples<.46?"waterDeep":"waterGreen";
      return {material,z:-31.5};
    }

    let elevation=0;
    for(const [x,y,rx,ry,height] of hills){
      const radius=((u-x)/rx)**2+((v-y)/ry)**2;
      if(radius<1)elevation=Math.max(elevation,height*(1-radius)**1.1);
    }
    const bedrock=depth> -61 ? -31.5*Math.max(0,1+depth/61) : 0;
    const slope=Math.max(elevation,Math.min(elevation+11,-depth*.15))*Math.max(0,Math.min(1,(-depth-27)/59))+bedrock;
    const frontLimit=v<0?Infinity:Math.max(0,v-214)*.43;
    const z=Math.min(3.5*Math.round(slope/3.5),3.5*Math.floor(frontLimit/3.5));
    let material=leaf>.64?"field":leaf>.46?"moss":"fern";
    if(z>14){
      const canopy=noise(.013*u+.005*v,.012*v-.004*u)+.2*(mottled-.5);
      material=canopy<.32?"cedar":canopy<.47?"olive":canopy<.61?"ochre":canopy<.73?"maple":"goldLeaf";
    }
    if(depth> -16)material=mottled>.57?"silt":"stone";
    else if(depth> -63&&mottled>.49)material=depth> -34?"stone":"floor";

    const upper=Math.abs(v-ridgeRoad(u));
    const lower=Math.abs(v-parkRoad(u));
    if(upper<21 || u>215&&lower<18)return {material:upper>16&&upper<21||lower>13&&lower<18?"curb":"road",z:0};
    if(u<=215&&Math.abs(v)<166&&u> -24)return {material:Math.abs((v+168)%83)<3?"joint":"landing",z:0};
    if(u>181&&u<368&&v>ridgeRoad(u)&&v<parkRoad(u)&&Math.abs(u-274-.45*v)<15)return {material:"road",z:0};

    // 案内所の前庭、駐車場と堤頂へ戻る道。
    if(u>253&&u<471&&v> -263&&v< -168)return {material:u<282||v< -251?"curb":"landing",z:0};
    if(u>299&&u<439&&v<= -253&&v> -361)return {material:"clearing",z:0};
    if(Math.abs(u-365)<14&&v> -251&&v<ridgeRoad(u)+4)return {material:"gravel",z:0};
    // 川俣大橋の両側は斜面を切り、湖岸道路から橋台へつなぐ。
    const bridgeLane=bridgeV+Math.max(0,690-u)*.98+Math.max(0,u-969)*.62;
    if(u>473&&u<1260&&Math.abs(v-bridgeLane)<16)
      return {material:Math.abs(v-bridgeLane)>11?"curb":"road",z:Math.abs(v)<=193?0:3.5};
    if(u>1002&&u<1075&&Math.abs(v+189)<63&&Math.abs(u-1046+.28*(v+190))<15)return {material:"road",z:0};

    if(u>377&&u<488&&v>parkRoad(u)-4&&depth< -56&&v<bank(u)-43)
      return {material:noise(u/24,v/37)>.38?"gravel":"clearing",z:0};
    if(Math.abs(u-dockU)<14&&v>parkRoad(u)&&depth> -68)
      return {material:"gravel",z:3.5*Math.round(bedrock/3.5)};
    if(u>631&&u<1144&&v>113&&v<bank(u)-42&&Math.abs(v-parkRoad(u))<64)
      return {material:soil>.52?"moss":"field",z:0};
    if(u>=25&&u<=1040&&Math.abs(v)<=199)return {material:Math.abs(v)<36&&u<362?"gravel":material,z:0};
    return {material,z};
  }

  const terrain={base:"land",color:colors.lake,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(material=>!wet.has(material))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,397,13,[.73,.82,.92,1,1.09,1.16,1.24],wet,"silt");}};

  const dam=[];
  const downstream=z=>34-.8*z;
  // 水を受ける側はほぼ垂直で、下流側は河床に向けて大きく広がる。
  for(let z=1;z<=42;z++){
    const back=-24+z*.055, face=downstream(z);
    dam.push(box(-1,(back+face)/2,z,60+z*.047,(face-back)/2,.55,z<6?"slate":"ash"));
    if(z>4&&z<34){
      dam.push(box(-7,face+.32,z,26,.82,.57,z<13?"slate":"steel"));
      dam.push(box(-35,face-.62,z,2.5,1.6,.55,"ash"),box(22,face-.16,z,2.4,1.4,.55,"ash"));
    }
  }
  dam.push(
    box(-1,-15,42,62,8,1,"steel"),box(-3,-10,43,61,4,.85,"slate"),box(-3,-6,43,60,1,.9,"ash"),
    box(-7,3,41,30,1,5.5,"deep"),box(-7,4,46,30,2,1,"ash"),
    box(-36,3,39,3,4,7,"ash"),box(23,2,40,4,5,6,"ash"),
    rod(-44,23,12,-42,6,32,.85,"slate"),rod(34,22,15,35,7,34,.85,"steel"),
    rod(42,25,9,45,14,25,.8,"slate"),rod(-60,-21,44,-38,-21,44,1.1,"iv"),
    rod(23,-21,44,48,-21,44,1.1,"iv")
  );
  // 巻上部を天端の高さに収め、放流ゲートを傾斜面の上端に取り付ける。
  for(const x of [-28,-14,0,14]){
    for(let z=36;z<=44;z++){
      const bow=5.1+.031*(z-41)**2;
      dam.push(box(x,bow,z,5.45,1.24,.6,z>40?"ice":"sky"));
    }
    dam.push(rod(x-5,7.25,37,x+5,7.25,37,.68,"steel"),
      rod(x-5,6.15,41,x+5,6.15,41,.66,"steel"));
  }
  for(const x of [-35,-21,-7,7,21])dam.push(box(x,3,40,1.55,3.8,5.5,"ash"));

  // 湖側の張り出しには丸い取水部、反対の岸には小さな操作室と艇庫への斜路がある。
  dam.push(
    oval(-48,-25,19,10,11,19,"steel"),oval(-48,-26,37,10,11,5,"ash"),
    oval(-48,-27,44,11,12,2.1,"iv"),oval(-48,-27,47,8.5,9,1.5,"ash"),
    box(-48,-18,42,7,9,1.6,"slate"),box(-48,-25,47,4,4,1,"steel"),
    rod(-57,-28,23,-57,-28,41,.8,"iv"),rod(-50,-36,22,-50,-36,41,.8,"slate"),
    rod(-43,-34,24,-43,-34,40,.8,"iv"),rod(-54,-33,28,-54,-33,39,.8,"deep"),
    box(51,-10,45,9,8,5,"iv"),box(51,-11,51,10,9,1.2,"steel"),
    box(50,-1,45,5,1,2.5,"glass"),box(61,-12,45,1,4,2.4,"sea"),
    box(51,-19,45,5,1,2.2,"slate"),box(48,0,42,2.1,2,4.5,"deep"),
    box(63,-23,28,7,9,6,"ash"),box(64,-24,35,8,10,1,"slate"),
    box(63,-33,26,5,1,4.8,"deep"),rod(60,-31,21,67,-42,4,2.25,"steel"),
    rod(65,-31,21,72,-42,3,1.15,"slate")
  );

  // 法面と放流設備の足元を、左右で傾きの違う岩盤へ接続する。
  dam.push(
    box(-66,3,4,15,24,4,"slate",-16),box(-66,3,11,13,21,3,"steel",-16),
    box(-66,0,17,12,18,3,"slate",-16),box(-67,-3,23,10,14,3,"moss",-16),
    box(-68,-6,28,8,12,2.6,"moss",-14),box(-69,-8,33,6,9,2.6,"lime",-12),
    rod(-77,8,14,-59,15,10,1.1,"tan"),rod(-74,5,21,-60,12,17,1.15,"ash"),
    box(63,9,5,13,20,5,"slate",22),box(65,5,14,11,16,4,"steel",25),
    box(65,1,22,9,13,4,"moss",27),box(67,-1,28,8,8,3,"moss",30),
    oval(65,18,7,7,9,5,"ash"),oval(58,23,5,9,7,4,"slate"),
    box(8,29,6,10,5,6,"slate"),box(8,28,12,11,6,1.3,"ash"),
    box(8,34,5.6,4.6,1.1,5,"deep"),box(3,34,6,.8,1,5,"steel"),
    box(13,34,6,.8,1,5,"steel"),box(8,35,1,8,2,1.2,"steel"),
    box(38,23,6,8,7,6,"steel"),oval(38,30,7,3.2,1.5,3,"deep"),
    box(38,22,12,8,7,1,"ash"),rod(-27,28,3,-20,35,2,1.5,"slate")
  );

  const lodge=[box(0,-5,3,37,25,3,"slate"),box(-15,-10,14,20,17,11,"tan"),
    box(22,-12,20,16,17,17,"iv"),box(22,-12,37,17,18,1.7,"ash"),
    box(22,-12,40,15,16,1.4,"iv"),box(22,6,21,16,1,1,"steel"),
    box(-15,8,15,17,2,6,"sea"),box(-15,10,22,22,3,2,"wood"),
    box(-14,16,4,23,9,2,"tea"),box(24,6,11,7,2,8,"deep"),
    box(24,10,22,11,6,1.8,"iv"),box(34,14,12,1,1,9,"ash"),
    box(24,14,3,10,10,2,"iv"),box(23,7,33,12,1,2,"tan"),
    box(-19,-28,15,6,1,4,"sea"),box(17,-30,14,5,1,4,"steel"),
    box(30,-30,27,4,1,4,"glass"),box(15,-30,27,4,1,4,"glass"),
    box(39,-18,17,1,6,5,"steel"),box(39,-11,28,1,8,4,"sea"),
    box(-36,-13,17,1,6,5,"glass"),box(27,-15,42,4,3,1.5,"slate"),
    box(8,13,9,2,3,5,"red"),box(8,17,11,2,1,2,"iv")];
  for(let level=0;level<9;level++)
    lodge.push(box(-15,-10,25+level,22-level*.68,19-level*1.75,.7,level===0?"umber":"tea"));
  lodge.push(rod(-32,-10,34,1,-10,34,1.1,"umber"),
    rod(-37,22,8,-3,22,8,1,"wood"),rod(-37,22,3,-37,22,9,1,"wood"),
    rod(-16,22,3,-16,22,9,1,"wood"),rod(-3,22,3,-3,22,9,1,"wood"));
  for(const x of [-28,-18,-8,1])lodge.push(box(x,10,16,1,1,6,"wood"));
  for(const x of [12,23,33])lodge.push(box(x,6,27,3,1,3,"sea"));
  const bridge=[box(0,0,36,83,12,2,"iv"),box(0,0,39,85,11,1,"slate"),
    box(-77,0,17,7,13,17,"ash"),box(77,0,17,7,13,17,"ash")];
  for(const y of [-12,12]){
    const arch=x=>38+28*(1-(x/81)**2);
    for(let x=-80;x<80;x+=10)bridge.push(rod(x,y,arch(x),x+10,y,arch(x+10),1.75,"red"));
    for(let x=-69;x<=69;x+=14)bridge.push(rod(x,y,40,x,y,arch(x),.8,"red"));
    bridge.push(rod(-83,y,43,83,y,43,1,"red"),rod(-83,y,48,83,y,48,1,"red"));
  }
  for(const x of [-56,-28,0,28,56])bridge.push(rod(x,-12,66-28*(x/81)**2,x,12,66-28*(x/81)**2,1.2,"red"));

  const pier=[box(0,-2,5,11,40,2,"umber"),box(1,4,8,10,35,1,"tea"),
    box(6,-29,7,17,9,2,"wood"),box(0,43,12,9,9,2,"tea"),box(0,50,16,9,6,2,"wood"),
    rod(-10,22,9,-10,56,21,1.15,"tan"),rod(10,22,9,10,56,21,1.15,"tan")];
  for(const [x,y] of [[-8,-35],[8,-35],[-8,-17],[8,-17],[-8,11],[8,11],[0,31]])
    pier.push(rod(x,y,0,x,y,10,1.1,"umber"));
  for(let y=-33;y<=34;y+=5)pier.push(rod(-9,y,9,11,y,9,.55,"tan"));
  const rowboat=[oval(0,-1,4,21,7,4,"sun"),oval(0,1,7,18,5,1,"deep"),box(-4,0,8,1,5,1,"tan"),
    box(8,0,8,1,5,1,"tan"),rod(-14,-7,7,18,-4,7,1,"tan"),rod(-14,7,7,18,4,7,1,"tan"),
    rod(0,-8,8,11,-19,8,1,"wood"),rod(11,-19,8,16,-24,8,1.5,"tan"),box(22,1,5,2,1,1,"iv")];
  const swan=[oval(0,0,6,15,9,6,"ash"),oval(1,0,10,12,7,4,"iv"),box(0,0,13,6,5,1.5,"sea"),
    oval(-4,-8,11,8,2,5,"foam"),oval(-3,8,11,8,2,5,"iv"),
    rod(9,0,11,13,0,20,3,"iv"),rod(13,0,20,11,0,27,2.5,"iv"),
    oval(13,0,28,5,3,3,"iv"),box(17,0,27,3,2,1.5,"sun"),box(15,-3,29,1,1,1,"ink"),
    box(15,3,29,1,1,1,"ink")];
  const visitorBoard=[box(0,0,2,17,8,2,"slate"),rod(-13,0,2,-13,0,30,1.5,"umber"),
    rod(13,0,2,13,0,28,1.5,"umber"),box(0,0,23,16,2,9,"wood"),box(0,3,24,14,1,6,"tan"),
    box(-4,4,25,9,1,3,"moss"),box(6,4,29,5,1,1,"iv"),rod(-6,3,21,9,3,25,.7,"sea")];

  const woods=[
    ["湖尻の二股カエデ",-92,436,1.54,7,[rod(0,0,0,3,1,29,3,"wood"),rod(3,1,21,-17,3,40,2,"wood"),
      oval(-19,3,40,18,13,10,"red"),oval(10,4,37,19,15,14,"sun"),oval(-3,-11,49,14,12,11,"clay")]],
    ["岩場のイヌシデ",6,452,1.56,-14,[rod(0,0,0,-8,1,34,2.8,"umber"),rod(-8,1,23,16,6,36,1.9,"wood"),
      oval(-12,-1,40,20,15,11,"clay"),oval(14,5,39,18,13,10,"moss"),oval(-13,-14,24,12,10,9,"sun")]],
    ["湖尻のアカガシ",113,517,1.74,20,[rod(1,0,0,5,-3,31,3.8,"umber"),rod(5,-3,19,-17,-7,35,2,"umber"),
      oval(-13,-6,37,17,11,9,"moss"),oval(9,2,42,21,16,13,"moss"),oval(23,11,33,11,10,8,"lime")]],
    ["岩棚の若モミジ",204,556,1.51,15,[rod(0,0,0,-4,2,17,2,"tea"),rod(-4,2,15,-14,6,25,1.2,"umber"),
      oval(-14,6,26,12,11,6,"red"),oval(5,-4,27,14,11,8,"clay"),oval(-3,0,33,10,9,5,"sun")]],
    ["南斜面の広がるコナラ",274,574,1.48,5,[rod(0,0,0,5,-4,43,3.5,"umber"),rod(4,-2,24,-20,-6,34,2,"wood"),
      oval(-20,-5,36,19,14,11,"clay"),oval(9,0,43,21,15,12,"tea"),oval(0,11,50,15,12,8,"sun")]],
    ["湖底へ下る崖上のハンノキ",349,592,1.29,-4,[rod(-13,1,0,-12,1,35,2,"umber"),rod(12,3,0,11,2,33,2.4,"wood"),
      oval(-12,1,34,14,13,13,"moss"),oval(11,2,39,13,10,12,"lime"),oval(4,-9,25,11,9,7,"clay")]],
    ["窪地のひこばえ",236,649,1.53,19,[rod(0,-2,0,4,-1,28,3,"wood"),rod(3,-1,11,-14,8,23,1.8,"wood"),
      oval(-14,8,25,15,13,9,"gold"),oval(5,-1,28,15,14,9,"clay"),oval(14,-7,36,13,10,7,"red"),
      oval(-7,-13,15,12,10,7,"moss")]],
    ["岸の落石とシダ",283,299,1.04,31,[oval(0,0,4,13,9,6,"slate"),oval(-12,6,3,8,6,5,"ash"),
      rod(12,2,0,18,5,12,1,"moss"),oval(15,0,8,8,5,3,"lime"),rod(-16,-9,0,-22,-12,9,.9,"moss")]],
    ["公園の小さなハゼ",527,248,1.23,-16,[rod(0,0,0,1,2,19,2,"umber"),rod(1,2,11,12,7,21,1.2,"umber"),
      oval(10,5,23,10,9,7,"clay"),oval(-8,-4,25,12,11,9,"red"),oval(-4,5,17,8,7,5,"sun")]],
    ["坂の黄葉混じりの藪",709,247,1.18,23,[oval(-9,1,6,13,10,7,"moss"),oval(17,-2,8,10,8,8,"sun"),
      rod(4,-2,0,1,-4,19,1.8,"wood"),oval(1,-4,20,13,9,7,"lime"),oval(14,9,4,9,5,4,"clay")]],
    ["岬先の山桜",845,301,1.2,-6,[rod(0,0,0,4,-4,22,2.5,"wood"),rod(4,-4,14,-13,3,22,1.2,"wood"),
      oval(-10,3,24,10,8,7,"red"),oval(8,-4,30,15,10,7,"clay"),oval(15,6,22,12,10,6,"tea")]],
    ["湖面に垂れるモミジ",1000,280,1.35,39,[rod(0,0,0,-8,2,26,2.4,"umber"),rod(-8,2,15,11,10,21,1.5,"tea"),
      oval(-9,0,30,17,13,9,"red"),oval(14,11,20,12,10,7,"clay"),oval(-11,15,20,8,9,5,"sun")]],
    ["河岸のツバキ",1096,270,1.12,10,[rod(-7,0,0,-3,-3,22,2.2,"wood"),rod(10,3,0,12,3,14,1.5,"umber"),
      oval(-2,-2,25,15,12,10,"moss"),oval(10,5,17,12,11,7,"moss"),oval(-10,9,19,8,8,5,"lime")]],
    ["案内所の先のイチョウ",216,-242,1.53,4,[rod(0,0,0,-3,0,47,3.2,"wood"),
      oval(-4,1,41,15,12,14,"sun"),oval(-14,0,31,12,10,11,"gold"),oval(9,-4,34,10,8,9,"sun")]],
    ["案内所裏の紅葉",351,-419,1.66,-3,[rod(-10,-1,0,-11,-2,29,2.7,"wood"),rod(11,4,0,11,2,33,2.5,"umber"),
      oval(-10,0,37,16,15,9,"red"),oval(10,3,38,15,13,12,"clay"),oval(1,-7,49,11,9,8,"sun")]],
    ["斜面の三本杉",477,-496,1.45,12,[rod(-15,-1,0,-15,0,57,2.4,"umber"),taper(-15,0,18,44,12,1,1,"moss"),
      rod(13,-5,0,14,-6,46,2.3,"umber"),taper(14,-6,12,40,12,1,1,"moss"),
      rod(4,16,0,4,16,37,2,"wood"),taper(4,16,7,34,9,1,1,"lime")]],
    ["曲がった柿",537,-247,1.59,25,[rod(0,0,0,6,0,33,3,"wood"),rod(6,0,18,-18,5,27,1.8,"umber"),
      oval(-15,4,30,14,11,9,"sun"),oval(7,0,39,16,12,12,"tea"),oval(20,5,29,10,8,7,"clay")]],
    ["尾根の山桜と下草",611,-469,1.46,-11,[rod(0,0,0,-2,-1,33,2.9,"umber"),rod(-2,-1,20,15,8,28,1.8,"umber"),
      oval(-6,-2,37,19,13,13,"clay"),oval(15,10,31,14,8,10,"red"),oval(-19,11,6,12,8,6,"moss")]],
    ["木陰のシロモジ",556,-385,1.32,3,[rod(-6,0,0,-7,1,31,2.4,"wood"),rod(9,0,0,12,0,26,2.3,"umber"),
      oval(-11,4,34,14,11,11,"gold"),oval(12,0,32,18,12,8,"sun"),oval(13,10,22,9,10,7,"moss")]],
    ["入江西側のかえで林",670,-410,1.55,30,[rod(-16,2,0,-18,3,30,3.1,"wood"),rod(12,-6,0,9,-4,41,3.3,"umber"),
      oval(-18,4,35,17,13,8,"red"),oval(7,-5,45,22,15,9,"clay"),oval(14,10,37,16,12,8,"red")]],
    ["橋西詰のウルシ",702,-254,1.39,-17,[rod(0,0,0,-2,0,29,2.3,"wood"),
      oval(-13,4,31,13,10,8,"red"),oval(4,-3,42,13,10,9,"sun"),oval(11,5,30,10,9,6,"clay")]],
    ["入江東の常緑樹",944,-476,1.47,12,[rod(0,0,0,1,2,35,3.4,"umber"),rod(1,2,17,-18,-5,24,1.7,"wood"),
      oval(-15,-6,29,16,13,9,"moss"),oval(12,5,30,15,13,10,"moss"),oval(1,0,39,15,12,11,"lime")]],
    ["尾根の黄葉と若枝",1023,-428,1.56,-9,[rod(-11,0,0,-5,-2,39,2.7,"umber"),rod(13,3,0,9,7,25,2,"tea"),
      oval(-9,-2,42,15,13,10,"sun"),oval(2,-10,31,12,11,10,"clay"),oval(11,7,27,13,10,9,"gold")]],
    ["公園裏のヒサカキ",1121,-351,1.84,-19,[rod(0,0,0,1,0,31,3.4,"wood"),rod(1,0,19,-13,8,30,2.2,"umber"),
      oval(-13,8,34,18,14,10,"moss"),oval(12,-8,39,23,14,14,"moss"),oval(-23,-4,8,13,11,6,"lime")]],
    ["斜面のヤマモミジ",1200,-445,1.69,10,[rod(0,0,0,-5,0,34,3,"umber"),rod(-5,0,22,17,-5,37,1.7,"wood"),
      oval(-7,4,40,18,14,10,"red"),oval(18,-6,39,14,12,12,"sun"),oval(6,0,50,12,11,9,"clay")]]
  ];

  function lakeMotion(ground) {
    const frames=new WeakMap();
    return (ctx,view,time)=>{
      if(time==null)return;
      const mask=ground.waterMask(ctx,view), dot=fieldSeaPixel(view,mask);
      let cells=frames.get(view);
      if(!cells){
        cells=[];
        const step=3.5*view.scale;
        for(let j=0,top=0;top<view.height;j++){
          const bottom=Math.min(view.height,Math.round((j+1)*step)), y=(top+bottom)>>1;
          for(let i=0,left=0;left<view.width;i++){
            const right=Math.min(view.width,Math.round((i+1)*step)), x=(left+right)>>1;
            if(mask[y*view.width+x]){
              const u=x/view.scale, v=y/view.scale;
              cells.push([x,y,.26*v+.047*u+1.42*Math.sin(.031*u+.02*v),Math.sin(.019*u-.047*v)]);
            }
            left=right;
          }
          top=bottom;
        }
        frames.set(view,cells);
      }
      ctx.save();
      ctx.fillStyle="#c1dfc8";
      ctx.globalAlpha=.34;
      for(const [x,y,phase,ripple] of cells){
        if(Math.sin(phase-2.3*time)>.78&&Math.sin(ripple*2.7+.012*x+.41*time)>-.29)dot(ctx,x,y);
      }
      ctx.fillStyle="#185c58";
      ctx.globalAlpha=.21;
      for(const [x,y,phase,ripple] of cells){
        if(Math.sin(phase-2.3*time)<-.59&&Math.sin(ripple*2.7+.012*x+.41*time)>-.55)dot(ctx,x,y);
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:49,key:"kimitsu",place:"君津市",name:"亀山湖の紅葉と川俣大橋",
    site:"君津市川俣・豊田の亀山湖と小櫃川の亀山ダム",
    landmark:"四つの青い放水ゲートを備えた亀山ダム。千葉県で最初に造られた多目的ダムです。",
    description:"入り江がいくつもある亀山湖には、赤い橋が架かり、岸辺には遊歩道やボート乗り場があります。秋の終わりごろには、山の紅葉を湖の上から眺められます。",
    sources:[
      ["千葉県｜亀山ダムの堤体写真・断面図・立面図と湖の空撮","https://www.pref.chiba.lg.jp/d-kameyama/kameyamadamugaiyo.html"],
      ["千葉県｜重力式コンクリートの堤体と四つのラジアルゲート","https://www.pref.chiba.lg.jp/d-kameyama/documents/r5jigyougaiyou.pdf#page=8"],
      ["千葉県｜半円形の表面取水設備と利水放流設備","https://www.pref.chiba.lg.jp/d-kameyama/documents/r5jigyougaiyou.pdf#page=21"],
      ["君津市｜亀山湖の入り江・橋・観光案内所の配置図","https://www.city.kimitsu.lg.jp/uploaded/attachment/31781.pdf"],
      ["君津市｜湖畔の紅葉・赤い橋・紅葉狩りクルーズの写真","https://www.city.kimitsu.lg.jp/uploaded/attachment/36538.pdf#page=3"],
      ["君津市｜亀山やすらぎ館の外観と入口","https://www.city.kimitsu.lg.jp/site/kanko/2179.html"],
      ["君津市｜案内所の白い館と茶色の低層棟、木製テラス","https://www.city.kimitsu.lg.jp/uploaded/attachment/22967.pdf#page=110"],
      ["ものつくり大学｜川俣大橋の赤い鋼アーチと構造形式","https://www.iot.ac.jp/building/ohgaki/%E5%8D%83%E8%91%89%E3%81%AE%E6%A9%8B/"],
      ["亀山ダム現地写真｜青いゲートと堤頂道路","https://note.com/dam_2106/n/nf13fb1c3f8dc"],
      ["亀山ダム現地写真｜上下流から見た堤体と湖側の艇庫","https://ameblo.jp/dam-kana/entry-12903923569.html"]
    ],
    terrain,fort:dam,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.lake,art.camera.pitch);
      const volume=renderer.sculpt(dam.join(";"),1,1,{radius:88,height:58});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);

      model("亀山やすらぎ館",lodge);scene.place("亀山やすらぎ館",360,-307,1.12,heading+90);
      model("川俣大橋",bridge);scene.place("川俣大橋",bridgeU,bridgeV,1.02,heading+90);
      model("湖畔の貸しボート桟橋",pier);scene.place("湖畔の貸しボート桟橋",dockU,bank(dockU)+42,1,heading-90);
      model("貸しボート",rowboat);scene.place("貸しボート",dockU-21,bank(dockU)+53,.97,heading+83);
      model("スワンボート",swan);scene.place("スワンボート",dockU+36,bank(dockU)+66,1.16,heading+19);
      model("湖畔案内板",visitorBoard);scene.place("湖畔案内板",481,232,.96,heading-90);
      for(const [name,u,v,scale,angle,parts] of woods){
        model(name,parts);
        scene.place(name,u,v,scale,heading+angle);
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion:lakeMotion(ground),
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale, frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },56,10));
})();
