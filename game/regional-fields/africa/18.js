"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sine=Math.sin(yaw), cosine=Math.cos(yaw), fortScale=1.61;
  const field=([u,v,...rest])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,...rest];
  const rect=(material,u0,v0,u1,v1,level=35,edge=3)=>({shape:"area",material,points:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(field),level,edge});
  const patch=(material,points,level=35,edge=3)=>({shape:"area",material,points:points.map(field),level,edge});
  const line=(material,points,width,edge=3,level=35)=>({shape:"line",material,points:points.map(field),width,edge,level});
  const prop=(label,parts,at)=>({label,parts,at:at.map(field)});
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;

  // 旧モスクの角塔は石積みの上端へ向かって細くする。礼拝室側は柱の間の通り抜けを残す。
  function ouadaneMosque(){
    const p=[box(0,-3,2,32,25,2,"tea",1),box(2,-1,4,28,21,1,"tan"),
      box(1,-26,9,31,2,7,"clay"),box(26,-27,13,5,4,9,"tea"),
      box(31,-8,7,2,17,5,"clay"),box(22,20,7,9,2,5,"tea"),
      box(-21,20,7,10,2,5,"clay"),box(0,23,2,10,3,2,"tan")];
    for(let z=4;z<78;z+=2){
      const r=14-(z-4)*.062;
      p.push(box(-17,-8,z,r,r,1.1,"tea",1));
    }
    for(const [z,x] of [[22,-16],[43,-19],[64,-15]]){
      p.push(box(x,6-z*.062,z,1.5,1,3,"deep"),box(-31+z*.062,-10,z+7,1,1.5,2,"ink"));
    }
    p.push(box(-17,-8,78,11,11,2,"tan"),box(-17,-8,80,8,8,1,"deep"),
      box(-16,6,12,4,1,8,"wood"),box(-16,7,21,6,2,1,"clay"));
    for(const x of [-26,-8])for(const y of [-17,1])p.push(box(x,y,82,2,2,4,"clay"));
    for(const x of [7,23]){
      for(const y of [-16,-2,12]){
        p.push(box(x,y,11,3,3,7,"clay"),box(x,y,19,4,4,1,"tan"));
      }
      p.push(rod(x,-19,21,x,14,21,1.5,"wood"));
    }
    return p;
  }

  const stoneHouse=[
    box(-6,-2,6,22,15,6,"slate"),box(-6,-2,13,23,16,1,"tan"),box(-6,-2,15,19,12,2,"tea"),
    box(-6,14,8,5,1,7,"ink"),box(-20,9,10,4,1,4,"deep"),box(7,10,10,3,1,4,"deep"),
    box(23,2,7,8,12,7,"clay"),box(23,2,15,9,13,1,"ash"),box(23,12,8,3,1,6,"ink"),
  ];
  const caravanCourt=[
    box(0,0,3,31,24,3,"slate"),box(-21,-2,10,8,18,10,"tea"),box(-21,-2,21,9,19,1,"tan"),
    box(22,4,8,7,15,8,"clay"),box(22,4,17,8,16,1,"ash"),box(0,-20,8,14,6,8,"tea"),box(0,-20,17,15,7,1,"tan"),
    box(0,20,8,10,1,8,"ink"),box(-8,21,14,3,1,3,"deep"),box(9,21,13,3,1,3,"deep"),
    oval(-2,2,5,13,10,2,"tan"),oval(4,5,6,8,7,2,"clay"),
  ];
  const rooflessRuin=[
    box(0,0,4,28,19,4,"slate"),box(-19,-5,12,4,13,8,"tea"),box(-8,10,10,7,3,6,"clay"),
    box(16,6,9,7,8,5,"tea"),box(22,-8,8,4,7,6,"tan"),box(-3,-15,11,13,4,4,"ash"),
    box(0,18,7,6,1,6,"ink"),oval(-4,1,7,10,8,3,"tan"),
  ];
  const stoneStore=[
    box(0,0,6,17,14,6,"tea"),box(0,0,13,18,15,1,"tan"),box(0,0,15,14,11,2,"slate"),
    box(0,14,8,4,1,7,"ink"),box(-14,-5,9,3,1,4,"deep"),box(14,4,9,3,1,4,"deep"),
    oval(-21,8,4,7,6,4,"clay"),oval(22,-7,4,7,6,4,"clay"),
  ];
  const pendulumWell=[
    oval(0,0,3,12,10,3,"slate"),oval(0,0,5,9,7,2,"ink"),
    rod(-12,0,4,-12,0,20,1.2,"wood"),rod(12,0,4,12,0,20,1.2,"wood"),rod(-13,0,20,13,0,20,1,"wood"),
    rod(10,0,19,23,3,9,.9,"tea"),oval(24,3,7,4,3,4,"iv"),
  ];
  const datePalm=[
    rod(0,0,0,3,-1,31,2.6,"wood"),rod(3,-1,23,-8,2,44,1.9,"tea"),
    ...Array.from({length:7},(_,i)=>{const a=i*.9;return rod(-8,2,44,-8+19*Math.cos(a),2+19*Math.sin(a),35+i%3*2,2,i%2?"moss":"lime");}),
    oval(-8,2,43,7,7,5,"gold"),
  ];
  const oasisPlot=[
    box(0,0,2,28,20,2,"moss",2),box(0,0,4,25,17,.8,"lime",2),
    ...[-18,-6,7,19].map(x=>rod(x,-13,4,x,13,4,.7,"tea")),
    ...[-10,0,10].map(y=>rod(-23,y,4,23,y,4,.7,"tea")),
  ];
  const caravanBundles=[
    oval(-12,0,4,11,7,4,"tea"),oval(2,-4,5,12,8,5,"tan"),oval(15,5,4,9,7,4,"clay"),
    box(-4,2,8,25,12,1,"ash",1),rod(-20,-8,4,21,10,4,.8,"wood"),
  ];
  const lowStone=[
    oval(-13,-4,3,11,8,3,"slate"),oval(2,3,4,11,8,4,"tea"),oval(14,-2,3,8,6,3,"tan"),box(0,0,7,20,11,1,"ash",2),
  ];
  const form=(shape,u,v,w,d,h,material)=>{const [side,depth]=field([u,v]);return [shape,side,depth,w,d,h,material];};
  // 地表と家並みで共有する旧市街の主通り・脇道。建物の向きはここからだけ計算する。
  const westAlley=[[191,63],[188,182],[164,240],[164,406]];
  const eastAlley=[[675,155],[597,284],[563,398],[523,569]];
  const caravanRoad=[[-139,-32],[120,-62],[246,0],[322,90],[482,155],[595,126],[681,37],[819,-29],[1091,-14]];
  const upperAlley=[[67,-43],[201,-155],[447,-210],[517,-326],[689,-364],[958,-228],[1177,-267]];
  const centralMarket=[[548,142],[689,205],[790,348],[980,438]];
  // ワジの両岸それぞれの通りに店先を向ける。
  const upperMarket=[[65,-345],[690,-345]],westMarket=[[-128,406],[303,406]],eastMarket=[[420,398],[620,398]];
  function lot(route,u,offset,size){
    return [u,route[0][1]+offset,size,heading+(offset>0?-90:90)];
  }
  const high=(...args)=>lot(upperMarket,...args),west=(...args)=>lot(westMarket,...args),east=(...args)=>lot(eastMarket,...args);
  // 岩山を巻く隊商路から、ワジの底にある囲い畑と井戸へ下る。
  const terrain={
    type:"ksar",base:"land",path:"road",
    walkableMaterials:["bank","gravel","ground","road","alley","sand","wadi","market"],
    colors:{bank:"#bd995f",gravel:"#ba9067",ground:"#c9a573",road:"#ad7748",alley:"#b28554",stoneyard:"#968273",garden:"#8c9f51",sand:"#efd399",wadi:"#d5ae78",market:"#b9986a",rock:"#80634d",sky:"#a8a08a",water:"#7c9998"},
    forms:[
      form("terrace",203,505,420,232,67,"stoneyard"),form("ridge",702,586,388,174,97,"rock"),
      form("hill",1320,465,202,185,55,"sand"),form("basin",889,-473,310,202,17,"wadi"),
      form("ridge",129,-548,359,212,89,"rock")],
    features:[
      patch("stoneyard",[[-155,402],[86,272],[317,318],[575,274],[760,329],[927,414],[900,577],[534,740],[-65,638]],64,18),
      patch("bank",[[332,399],[301,244],[228,112],[269,-50],[416,-131],[529,-173],[619,-321],[820,-345],[799,-146],[769,-44],[681,0],[626,93],[682,236],[688,398]],35,11),
      line("gravel",[[231,503],[351,272],[291,83],[372,-64],[568,-186],[633,-371]],23,4),
      patch("wadi",[[157,752],[347,441],[378,226],[311,79],[408,-74],[584,-182],[630,-348],[917,-640],[1036,-531],[758,-284],[728,-117],[518,27],[502,121],[552,241],[506,478],[423,723]],35,15),
      patch("sand",[[254,628],[356,404],[396,253],[341,92],[374,15],[476,-83],[578,-144],[649,-232],[678,-311],[745,-278],[695,-156],[626,-102],[550,-72],[471,12],[441,79],[508,189],[481,265],[401,376],[384,493]],35,8),
      patch("wadi",[[428,17],[479,-46],[545,-88],[506,-42],[465,-21]],35,3),
      line("wadi",[[390,304],[447,210],[386,103],[399,49],[449,-22],[539,-89],[602,-126],[698,-258]],8,3),
      line("gravel",[[444,223],[474,196],[437,132],[428,82],[457,29],[548,-63],[594,-95]],5,2),
      patch("sand",[[462,53],[500,1],[571,-56],[534,-12],[487,13]],35,2),
      patch("gravel",[[363,80],[377,44],[390,37],[380,62]],35,2),
      patch("gravel",[[570,-106],[610,-146],[632,-157],[611,-133]],35,2),
      line("sand",[[400,90],[481,119],[526,242],[460,414]],13,4),
      line("gravel",[[498,441],[554,229],[499,87],[506,17],[700,-121],[743,-256]],12,2),
      line("sand",[[330,75],[373,-6],[435,-63],[491,-89]],8,3),
      line("road",caravanRoad,32,6),
      line("alley",upperAlley,19,4),
      line("market",centralMarket,15,5),
      patch("stoneyard",[[50,-504],[430,-532],[675,-455],[676,-236],[319,-220],[79,-241]],60,5),
      line("road",upperMarket,22,2,61),
      line("alley",[[294,-163],[294,-238]],14,2,35),
      line("alley",[[294,-238],[294,-345]],14,2,61),
      patch("stoneyard",[[-139,307],[265,293],[307,428],[232,541],[-109,565]],58,4),
      line("road",westMarket,23,3,59),
      line("alley",westAlley.slice(0,3),14,2,35),
      line("alley",westAlley.slice(2),14,2,59),
      patch("stoneyard",[[453,294],[606,279],[611,473],[508,556],[374,524]],52,4),
      line("road",eastMarket,19,2,53),
      line("alley",eastAlley.slice(0,2),13,2,35),
      line("alley",eastAlley.slice(1),13,2,53),
      patch("garden",[[755,371],[991,334],[1248,428],[1229,641],[816,617]],26,5),
      patch("garden",[[592,479],[705,357],[779,458],[742,670],[618,736]],25,4),
      line("rock",[[742,670],[779,458],[705,357],[592,479],[618,736]],9,2,39),
      line("rock",[[816,617],[755,371],[991,334],[1248,428]],9,2,39),
      line("wadi",[[624,445],[657,520],[695,621]],8,1,24),
      line("wadi",[[790,442],[998,399],[1140,460]],8,1,24),
      patch("garden",[[718,-557],[953,-511],[889,-317],[737,-358],[679,-421]],24,4),
      patch("garden",[[951,-498],[1170,-514],[1205,-338],[1068,-298],[914,-357]],26,5),
      line("rock",[[686,-432],[737,-358],[889,-317],[953,-511],[718,-557]],6,2,36),
      line("rock",[[944,-431],[914,-357],[1068,-298],[1205,-338],[1170,-514]],6,2,36),
      line("wadi",[[829,-309],[783,-413],[814,-530]],5,1,23)
    ]};
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:18,key:"mauritania",place:"モーリタニア",
    name:"オアダンのクサール、旧モスクとオアシスの耕地",
    site:"アドラル高原東端のオアダン旧市街、キャラバン道と石造クサール・パームオアシス",
    landmark:"旧モスクの四角いミナレットと礼拝室の石柱、曲がる細い路地、囲われた中庭とオアシスの井戸",
    description:"オアダンの旧モスクの角塔を背に進むと、茶色の隊商路が白い砂の涸れ川を横切る。川床には、雨水が砂州を回り込んだ跡が残る。岩棚の路地には中庭を囲む宿が連なり、町外れでは両岸の井戸からナツメヤシの畑に水を引いている。",
    sources:[
      ["UNESCO都市遺産アトラス｜クサールの中心に建つモスクの方形ミナレットと礼拝室","https://whc.unesco.org/fr/activites/1307"],
      ["UNESCO｜オアダンを含む古代クサール、石の中庭住宅と曲がる路地","https://whc.unesco.org/pg.cfm?cid=31&id_site=750"],
      ["UNESCO都市遺産アトラス｜城壁、外へつながる門・小径、オアダンの囲われた耕地区画","https://whc.unesco.org/en/urban-heritage-atlas/ancient-ksour/"],
      ["UNESCO評価資料｜石・土・木の建築と密な通りの構成","https://whc.unesco.org/document/154180#page=1"],
      ["Ksour.org｜オアダン旧市街の石造建築と崩れた街区","https://www.ksour.org/atlas/ouadane"],
    ],
    terrain,fort:ouadaneMosque(),fortScale,
    props:[
      // 石屋はワジを避け、旧市街の乾いた上段の路地沿いにまとめる。
      prop("市場通りの石屋",stoneHouse,[west(55,-75,1.39),west(214,75,1.3),east(481,-75,1.37),high(608,-74,1.44),high(371,74,1.25),high(483,-74,1.4),high(216,74,1.26)]),
      prop("隊商宿の中庭",caravanCourt,[west(90,75,1.52),east(459,75,1.35),high(365,-74,1.52),high(104,74,1.32)]),
      prop("崩れた街区",rooflessRuin,[west(-22,75,1.34),west(238,-75,1.32),high(575,74,1.39),high(111,-74,1.31),high(230,-74,1.22)]),
      prop("交易品の倉庫",stoneStore,[west(-59,-75,1.2),west(-106,75,1.3),high(476,74,1.24),high(652,74,1.18)]),
      prop("井戸のつるべ",pendulumWell,[[643,455,1.46,heading+10],[829,-309,1.41,heading-20]]),
      prop("ナツメヤシ林",datePalm,[[669,537,1.22,heading],[703,404,1.28,heading+45],[822,418,1.12,heading],[933,416,1.36,heading-35],[1081,445,1.47,heading],
        [727,-467,1.32,heading+18],[770,-382,1.14,heading],[863,-483,1.42,heading-51],[874,-376,1.26,heading],[946,-384,1.45,heading+13],[999,-452,1.23,heading],[1038,-365,1.12,heading-29],[1136,-476,1.38,heading],[1174,-389,1.34,heading],[1092,-288,1.4,heading+56],[972,-263,1.31,heading-15],[739,-242,1.19,heading+20],[782,564,1.35,heading]]),
      prop("畑の畝",oasisPlot,[[870,520,1.02,heading+90],[791,-485,.96,heading],[1074,-444,1.01,heading+90]]),
      prop("荷を解く場所",caravanBundles,[west(121,-62,1.14),east(418,-53,1.12),east(598,57,1.11),high(294,-80,1.01)]),
      prop("尾根の岩",lowStone,[[37,-351,1.48,heading],[34,-258,1.25,heading],[124,236,1.19,heading+27],[1139,184,1.33,heading],[911,309,1.31,heading+19],[539,231,1.19,heading],[1033,-196,1.18,heading]])
    ],
  },62));
})();
