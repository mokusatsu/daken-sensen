"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sine=Math.sin(yaw), cosine=Math.cos(yaw), fortScale=1.66;
  const field=([u,v,...rest])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,...rest];
  const rect=(material,u0,v0,u1,v1,level=35,edge=3)=>({shape:"area",material,points:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(field),level,edge});
  const patch=(material,points,level=35,edge=3)=>({shape:"area",material,points:points.map(field),level,edge});
  const line=(material,points,width,edge=3,level=35)=>({shape:"line",material,points:points.map(field),width,edge,level});
  const prop=(label,parts,at)=>({label,parts,at:at.map(field)});
  // 棟の正面（モデルの +y）は、街路区間の片側ごとに揃える。個々の最寄り点は使わない。
  const streetFront=(from,to,side)=>heading+Math.atan2(to[1]-from[1],to[0]-from[0])*180/Math.PI+side*90;
  const streetRow=(from,to,side,places)=>places.map(([u,v,scale])=>[u,v,scale,streetFront(from,to,side)]);
  const fieldAxis=(from,to,places)=>places.map(([u,v,scale])=>[u,v,scale,heading+Math.atan2(to[1]-from[1],to[0]-from[0])*180/Math.PI]);
  const {box,oval,rod,taper}=fieldShapes;

  // ギンナの土壁に刻まれた壁龕を、奥の暗い壁と手前の縦リブと棚で表現する。
  function ginna(){
    const p=[box(0,-4,2,33,26,2,"tea",1),box(-5,-6,24,24,19,22,"clay",2),
      box(-5,14,25,23,2,21,"tea"),box(-5,-6,46,25,21,2,"tan",1),
      box(-5,-6,48,21,16,1,"tea"),box(-5,-25,50,24,2,3,"clay"),
      box(-28,-6,51,2,20,4,"clay"),box(18,-6,50,2,20,3,"clay"),
      box(-5,16,50,25,3,4,"clay"),box(-5,19,54,24,1,1,"tan"),
      box(-5,18,12,6,2,10,"deep"),box(-5,20,11,4,1,8,"wood"),
      box(-5,21,21,8,2,2,"wood"),box(-5,23,4,9,4,1,"tan"),
      box(-5,27,2,11,3,1,"ash"),box(-5,21,13,1,1,6,"tea"),
      box(25,-7,13,7,18,11,"tan",1),box(25,-7,25,8,19,2,"clay"),
      box(25,-7,27,6,15,1,"tea"),box(25,11,10,3,2,6,"wood"),
      rod(21,19,2,21,8,31,1,"wood"),rod(28,19,2,28,8,31,1,"wood")];
    for(const z of [6,11,16,21,26])p.push(rod(21,20-z*.38,z,28,20-z*.38,z,1,"wood"));
    for(const x of [-28,-20,-12,2,10,18]){
      p.push(box(x,17,25,2,2,22,"clay"),box(x,17,54,2,2,3,"tan",1));
    }
    for(const z of [6,14,22,30,38,46]){
      p.push(box(-20,17,z,10,2,2,"clay"),box(10,17,z,10,2,2,"clay"));
    }
    p.push(box(-5,17,25,6,2,2,"tan"),box(-5,17,42,6,2,5,"clay"),box(-5,16,32,4,1,5,"wood"));
    for(const y of [-22,-9,4])p.push(box(-29,y,24,2,2,21,"tea"),rod(-34,y,39,-27,y,39,1.4,"wood"));
    return p;
  }

  const cliffShelf=[
    box(0,0,8,43,18,8,"slate",3),box(-10,2,17,35,16,4,"tea",2),box(10,-3,24,25,12,4,"tan",2),
    box(-30,7,28,10,8,4,"clay",2),box(27,-5,30,9,7,4,"ash",2),
    box(-16,19,15,7,1,6,"ink"),box(0,20,20,8,1,7,"ink"),box(19,16,24,6,1,6,"ink"),
    oval(-30,19,23,5,1,4,"deep"),oval(32,11,29,4,1,4,"deep"),
  ];
  const dogonHouse=[
    box(-7,-2,7,17,15,7,"clay"),box(-7,-2,15,18,16,1,"tan"),box(-7,-2,17,14,12,2,"tea"),
    box(-7,14,8,5,1,7,"ink"),box(14,4,8,9,12,8,"tea"),box(14,4,17,10,13,1,"tan"),
    box(14,16,9,3,1,7,"deep"),box(-25,10,5,5,8,5,"ash"),oval(-25,10,11,6,9,2,"tan"),
  ];
  const cliffGranary=[
    oval(0,0,5,12,11,5,"clay"),oval(0,0,10,11,10,3,"tan"),
    ...Array.from({length:8},(_,i)=>oval(0,0,14+i*2.15,14-i*1.35,14-i*1.35,1.25,i<2?"wood":i%2?"tea":"tan")),
    box(0,10,7,3,1,6,"deep"),box(-11,-5,4,3,3,4,"ash"),
  ];
  const cliffStore=[
    box(0,0,5,24,11,5,"tea"),box(0,0,11,25,12,1,"tan"),box(0,0,14,20,8,2,"clay"),
    box(0,11,8,6,1,7,"ink"),box(-17,6,11,4,1,3,"deep"),box(15,6,11,4,1,3,"deep"),
    oval(-25,-7,4,8,6,4,"slate"),oval(26,5,4,7,6,4,"slate"),
  ];
  // 岩棚には岩を背壁として取り込んだ貯蔵室を置く。開口のある泥壁は石の庇より奥。
  const rockChamber=[
    box(-4,-9,12,31,6,12,"tea",3),box(19,0,10,9,12,10,"slate",2),
    box(-14,0,10,17,7,9,"clay"),box(-18,7,11,4,2,5,"deep"),
    oval(-4,-4,22,32,17,5,"ash"),oval(-18,-6,27,16,11,4,"tea"),
    box(-31,7,5,6,6,5,"tan",2),rod(-12,17,0,-12,5,15,1.3,"wood")];
  const terraceHome=[
    box(-5,0,10,14,11,10,"tea"),box(-5,0,21,16,12,1,"tan"),box(-5,-10,24,15,2,2,"clay"),
    box(-5,11,7,3,1,7,"wood"),box(16,-3,4,6,8,4,"clay"),
    rod(3,15,0,3,7,25,1.5,"wood"),rod(-14,-8,22,-14,-8,31,1,"wood"),
    rod(6,-8,22,6,-8,31,1,"wood"),box(-4,-4,32,12,6,1,"wood")];
  const familyYard=[
    box(-20,-1,8,9,14,8,"clay"),box(-20,0,17,11,16,1,"tan"),box(-20,14,7,4,1,6,"wood"),
    box(3,-13,5,16,3,5,"tea"),box(21,-4,5,3,12,5,"clay"),oval(8,1,2,10,11,2,"tan"),
    rod(13,-6,0,11,-5,22,2,"wood"),oval(10,-5,22,14,10,6,"moss")];
  const grainBin=[box(0,0,2,11,10,2,"slate"),box(0,0,12,9,8,9,"tea"),box(0,8,15,3,1,4,"wood"),
    box(0,0,22,12,11,2,"tan"),taper(0,0,23,13,14,1,0,"clay"),rod(0,0,34,0,0,39,1,"wood")];
  const hearth=[oval(0,0,2,12,10,2,"tea"),oval(-4,1,6,7,7,5,"clay"),oval(-4,1,11,4,4,1,"deep"),
    rod(3,7,4,12,1,4,2,"wood"),oval(6,-6,5,4,4,4,"tan")];
  const sheaves=[rod(-3,0,3,-9,1,17,4,"tan"),rod(-3,0,3,1,-4,19,4,"tea"),oval(-4,0,7,6,6,2,"wood"),
    rod(3,6,3,11,3,4,3,"tan")];
  const baobab=[
    rod(0,0,0,-2,1,30,4.6,"wood"),rod(-2,1,17,-20,6,34,2.7,"wood"),rod(-1,1,19,22,-4,38,2.8,"tea"),
    oval(-20,6,37,20,17,12,"moss"),oval(18,-4,42,23,18,14,"lime"),oval(1,2,49,24,20,13,"moss"),
  ];
  const milletPatch=[
    ...[-19,-7,6,18].flatMap(x=>[rod(x,-9,0,x-2,-9,11,.8,"wood"),rod(x,9,0,x+2,9,10,.8,"tea")]),
    oval(-18,0,4,8,16,3,"moss"),oval(3,0,5,9,17,3,"lime"),oval(20,0,4,8,15,3,"moss"),
  ];
  const stoneScatter=[
    oval(-14,-4,3,11,8,3,"slate"),oval(3,4,4,10,8,4,"tea"),oval(15,-1,3,8,6,3,"tan"),box(-1,1,7,19,11,1,"ash",2),
  ];
  const ridge=(shape,u,v,w,d,h,material)=>{const [side,depth]=field([u,v]);return [shape,side,depth,w,d,h,material];};
  // 断崖上の二本の通りと、畑へ下る三本の坂。建物列と地表線で同じ端点を共有する。
  const cliffStreetWest=[[-176,-401],[162,-402],[406,-397],[620,-380]];
  const cliffStreetEast=[[620,-380],[854,-361],[1082,-331],[1328,-304]];
  const courtLaneWest=[[162,-350],[420,-342],[664,-327]];
  const courtLaneEast=[[664,-327],[892,-300],[1114,-275],[1310,-243]];
  const terraceStreetWest=[[-48,-167],[180,-182],[420,-194],[664,-184]];
  const terraceStreetEast=[[664,-184],[892,-164],[1114,-141],[1310,-102]];
  const westStair=[[162,-402],[224,-316],[361,-165]];
  const middleStair=[[620,-380],[582,-312],[556,-198],[491,-102]];
  const eastStair=[[1082,-331],[1028,-244],[976,-114]];
  const mainTrack=[[22,8],[180,-82],[263,-149],[361,-165],[491,-102],[667,-93],[799,-155],[976,-114],[1138,-41]];
  const villageLane=[[361,-165],[291,-18],[394,115],[686,174],[873,40],[995,-4]];
  const westOutlook=[[-201,-176],[9,-208],[180,-268]];
  const eastFieldLane=[[873,40],[971,165],[1104,255],[1283,258]];
  const farmPaths=[
    [[108,270],[188,335],[266,400]],[[845,261],[902,324],[971,385]],
    [[135,320],[260,408],[346,570],[601,628],[909,567]],[[184,364],[356,473],[585,539],[895,505]],
  ];
  const terrain={
    type:"escarpment",base:"land",path:"path",
    walkableMaterials:["ground","path","scree","plateau","field","yard","stonewalk","dust"],
    colors:{ground:"#9f9b59",path:"#d6ad79",scree:"#b5794b",plateau:"#8e6950",field:"#85954a",yard:"#b5a061",stonewalk:"#aa8260",dust:"#d8af79",rock:"#604c43",sky:"#ab9b7c",water:"#789da0"},
    forms:[
      ridge("mesa",231,-507,405,161,73,"plateau"),ridge("ridge",745,-468,545,146,61,"plateau"),
      ridge("ridge",1132,-358,272,119,39,"scree"),ridge("hill",-54,438,245,173,31,"scree"),
    ],
    features:[
      patch("plateau",[[-392,-703],[112,-704],[402,-659],[714,-687],[1096,-638],[1420,-684],[1430,-277],[1129,-244],[878,-276],[621,-229],[358,-266],[83,-238],[-408,-274]],98,32),
      patch("scree",[[-415,-286],[59,-244],[279,-266],[515,-213],[688,-245],[921,-276],[1142,-244],[1420,-282],[1420,-123],[1131,-91],[921,-118],[738,-83],[519,-113],[286,-84],[46,-113],[-415,-78]],38,13),
      patch("field",[[-122,129],[135,41],[274,89],[451,39],[625,-21],[968,95],[1120,449],[698,624],[196,593]],35,11),
      line("dust",[[29,-69],[210,106],[346,431],[637,595]],11,3),
      line("dust",[[183,63],[348,197],[411,370],[690,493],[1041,537]],9,2),
      line("dust",[[316,44],[498,168],[542,284],[781,402],[1032,447]],9,2),
      line("dust",[[462,11],[634,123],[694,236],[901,336],[1112,375]],9,2),
      line("dust",[[605,-22],[782,85],[843,206],[1056,283]],9,2),
      line("stonewalk",cliffStreetWest,14,4,104),line("stonewalk",cliffStreetEast,14,4,104),
      line("dust",courtLaneWest,11,3,96),line("dust",courtLaneEast,11,3,96),
      line("dust",terraceStreetWest,13,3,96),line("dust",terraceStreetEast,13,3,96),
      line("stonewalk",westStair,15,3,102),line("stonewalk",middleStair,17,3,102),line("stonewalk",eastStair,15,3,96),
      line("path",mainTrack,22,6),
      line("path",villageLane,15,4),line("dust",westOutlook,13,3,96),line("dust",eastFieldLane,12,3),
      line("dust",[[667,-93],[595,10],[693,79],[873,40]],10,2),
      patch("yard",[[-386,215],[-151,185],[-24,240],[133,294],[301,278],[498,325],[677,306],[829,351],[1038,331],[1228,386],[1434,365],[1434,671],[1116,718],[839,693],[578,733],[293,698],[41,733],[-231,681],[-409,617]],35,16),
      patch("field",[[-341,271],[-154,240],[-31,303],[35,412],[-101,476],[-289,437]],36,10),
      patch("field",[[943,309],[1127,270],[1322,336],[1370,453],[1211,502],[1012,448]],36,10),
      patch("field",[[334,377],[530,356],[699,424],[664,552],[451,582],[286,493]],36,10),
      line("dust",farmPaths[0],15,4),line("dust",farmPaths[1],15,4),
      line("field",farmPaths[2],88,9),
      line("dust",farmPaths[3],11,2),
      rect("yard",132,-183,297,-107,35,7),rect("yard",979,-185,1154,-104,35,7),
    ],
  };

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:17,key:"mali",place:"マリ",
    name:"バンディアガラ断崖、ドゴンのギンナと岩棚の村",
    site:"バンディアガラ断崖の砂岩台地、岩棚の住居・穀倉と大家族住宅が残る村落景観",
    landmark:"土壁に幾列ものくぼみが並ぶ二階建てのギンナ、岩棚の住居と丸い穀倉",
    description:"岩棚に建つドゴンの大家族住宅、ギンナ。土壁に並ぶくぼみの中央に木の扉がある。戸口から砂利道を下ると、断崖沿いの穀倉の列が途切れ、雑穀畑が広がる。",
    sources:[
      ["UNESCO｜ギンナの階層と土壁の意匠","https://whc.unesco.org/document/216865#page=3"],
      ["UNESCO｜壁龕と彫刻扉のあるファサード","https://whc.unesco.org/document/117094#page=79"],
      ["UNESCO｜断崖・砂岩台地・住居、穀倉、トグナを含む文化的景観","https://whc.unesco.org/en/list/516/"],
      ["UNESCO｜バンディアガラの家・穀倉・トグナの修復事業","https://www.unesco.org/en/articles/unesco-and-aliph-support-rehabilitation-built-heritage-cliff-bandiagara?hub=365"],
      ["UNESCO資料｜岩棚に沿う土の住居、穀倉と断崖の写真","https://whc.unesco.org/uploads/activities/documents/activity-21-20.pdf#page=38"],
      ["UNESCO推薦資料｜メサ、岩塔、峡谷を含む断崖地形","https://whc.unesco.org/document/155137#page=1"],
    ],
    terrain,fort:ginna(),fortScale,
    props:[
      prop("断崖の割れた岩塔",[
        box(-8,-3,18,26,17,18,"tea",3),box(5,4,41,17,12,25,"clay",3),
        box(-17,-7,46,12,14,18,"tan",4),box(-21,-7,68,8,11,6,"tea",2),
        box(6,4,68,18,12,4,"tea",2),box(4,3,76,14,11,5,"tan",2),box(8,2,84,9,9,4,"clay",3),
        box(-4,15,31,4,4,29,"tea",1),box(-23,9,9,15,9,9,"slate",2)
      ],[[153,-391,1.45,heading+4],[591,-347,1.23,heading+91],[949,-406,1.36,heading+8]]),
      prop("風食でえぐれた砂岩の庇",[
        box(-14,0,19,14,18,19,"tea",4),box(15,-6,27,14,11,27,"clay",2),
        box(0,-5,48,32,18,10,"tea",3),box(-6,-6,61,29,17,5,"tan",2),
        box(-6,-6,68,23,13,2,"clay"),oval(16,9,6,13,10,6,"slate")
      ],[[361,-350,1.22,heading+93],[804,-315,1.28,heading+87]]),
      prop("低地に露出した岩盤",[
        box(0,0,7,43,28,7,"tea",4),box(2,-6,18,33,22,6,"clay",4),
        box(-7,-8,26,21,14,3,"tan",2),box(16,19,12,18,9,4,"slate",3),
        box(-35,-3,14,11,16,5,"ash",3)
      ],[[260,538,1.37,heading-5]]),
      prop("岩棚に残る住居と洞窟",cliffShelf,[
        ...streetRow(cliffStreetWest[1],cliffStreetWest[2],1,[[397,-450,1.57],[529,-463,1.78]]),
        ...streetRow(cliffStreetEast[0],cliffStreetEast[1],1,[[822,-440,1.52]]),
        ...streetRow(cliffStreetEast[2],cliffStreetEast[3],1,[[1264,-379,1.46]]),
      ]),
      prop("断崖下の土の住居",dogonHouse,[
        ...streetRow(courtLaneWest[0],courtLaneWest[1],-1,[[317,-282,1.51]]),
        ...streetRow(courtLaneEast[2],courtLaneEast[3],1,[[1152,-317,1.39]]),
        ...streetRow(terraceStreetWest[0],terraceStreetWest[1],1,[[37,-235,1.4]]),
        ...streetRow(terraceStreetEast[2],terraceStreetEast[3],1,[[1286,-169,1.31]]),
      ]),
      prop("屋上に日除けを張った家",terraceHome,[
        ...streetRow(courtLaneWest[1],courtLaneWest[2],-1,[[501,-297,1.5]]),
        ...streetRow(courtLaneEast[0],courtLaneEast[1],-1,[[689,-293,1.35]]),
        ...streetRow(terraceStreetEast[0],terraceStreetEast[1],1,[[745,-248,1.42]]),
        ...streetRow(terraceStreetEast[1],terraceStreetEast[2],1,[[1069,-223,1.53]]),
        ...streetRow(farmPaths[2][0],farmPaths[2][1],-1,[[47,472,1.33]]),
        ...streetRow(farmPaths[2][2],farmPaths[2][3],-1,[[512,629,1.53]]),
        ...streetRow(farmPaths[1][1],farmPaths[1][2],-1,[[795,395,1.28]]),
      ]),
      prop("岩の庇の下の貯蔵室",rockChamber,[
        ...streetRow(cliffStreetEast[0],cliffStreetEast[1],1,[[692,-438,1.47]]),
        ...streetRow(cliffStreetEast[1],cliffStreetEast[2],1,[[1117,-411,1.36]]),
      ]),
      prop("畑に面した囲い庭",familyYard,[
        ...streetRow(terraceStreetEast[2],terraceStreetEast[3],1,[[1217,-238,1.17]]),
        ...streetRow(farmPaths[2][1],farmPaths[2][2],-1,[[153,481,1.34]]),
        ...streetRow(farmPaths[2][2],farmPaths[2][3],-1,[[346,582,1.36]]),
        ...streetRow(farmPaths[2][3],farmPaths[2][4],-1,[[655,633,1.35]]),
      ]),
      prop("丸い屋根の穀倉",cliffGranary,[
        ...streetRow(terraceStreetWest[1],terraceStreetWest[2],1,[[258,-259,1.44],[431,-239,1.31]]),
        ...streetRow(terraceStreetEast[1],terraceStreetEast[2],1,[[966,-247,1.38]]),
        ...streetRow(farmPaths[2][1],farmPaths[2][2],-1,[[171,425,1.22]]),
        ...streetRow(farmPaths[2][2],farmPaths[2][3],-1,[[420,599,1.29],[578,591,1.28]]),
        ...streetRow(farmPaths[3][2],farmPaths[3][3],1,[[748,440,1.25]]),
      ]),
      prop("土のかまど",hearth,[
        ...fieldAxis(farmPaths[2][0],farmPaths[2][1],[[115,377,1.13],[178,368,1.32]]),
        ...fieldAxis(farmPaths[1][1],farmPaths[1][2],[[902,400,1.46]]),
      ]),
      prop("角形の高床穀倉",grainBin,[
        ...streetRow(terraceStreetWest[0],terraceStreetWest[1],1,[[131,-238,1.28]]),
        ...streetRow(courtLaneWest[0],courtLaneWest[1],-1,[[205,-282,1.25],[404,-287,1.29]]),
        ...streetRow(terraceStreetWest[2],terraceStreetWest[3],1,[[552,-246,1.46]]),
        ...streetRow(terraceStreetEast[0],terraceStreetEast[1],1,[[856,-236,1.27]]),
        ...streetRow(courtLaneEast[1],courtLaneEast[2],1,[[1082,-332,1.22]]),
        ...streetRow(terraceStreetEast[2],terraceStreetEast[3],1,[[1134,-246,1.2]]),
      ]),
      prop("石の作業小屋",cliffStore,[
        ...streetRow(westOutlook[0],westOutlook[1],1,[[-201,-176,1.3]]),
        ...streetRow(terraceStreetWest[2],terraceStreetWest[3],1,[[622,-240,1.22]]),
        ...streetRow(eastFieldLane[2],eastFieldLane[3],1,[[1283,258,1.42]]),
        ...streetRow(farmPaths[3][2],farmPaths[3][3],-1,[[697,498,1.28]]),
      ]),
      prop("畑のバオバブ",baobab,[[42,618,1.4,heading],[535,-538,1.3,heading],[661,-541,1.43,heading],[999,508,1.6,heading],[1073,-80,1.35,heading],[1129,167,1.24,heading],[1196,-131,1.27,heading],[-251,333,1.34,heading+9],[109,-307,1.19,heading-6],[1129,425,1.38,heading+6]]),
      prop("石畑の雑穀",milletPatch,[
        ...fieldAxis(farmPaths[2][1],farmPaths[2][2],[[414,392,1.12],[379,449,1.24]]),
        ...fieldAxis(farmPaths[2][2],farmPaths[2][3],[[463,467,1.23],[526,531,1.22]]),
        ...fieldAxis(eastFieldLane[1],eastFieldLane[2],[[1085,334,1.08],[1054,393,1.21]]),
        ...fieldAxis(farmPaths[2][0],farmPaths[2][1],[[-190,363,1.23]]),
        ...fieldAxis(eastFieldLane[2],eastFieldLane[3],[[1280,417,1.14]]),
      ]),
      prop("刈り取った穂束",sheaves,[
        ...fieldAxis(farmPaths[2][1],farmPaths[2][2],[[338,409,1.1],[410,525,1.12]]),
        ...fieldAxis(farmPaths[2][2],farmPaths[2][3],[[495,398,1.14],[549,463,1.12]]),
        ...fieldAxis(eastFieldLane[1],eastFieldLane[2],[[991,384,1.11]]),
        ...fieldAxis(farmPaths[2][0],farmPaths[2][1],[[41,376,1.16]]),
        ...fieldAxis(farmPaths[2][3],farmPaths[2][4],[[595,754,1.46],[628,779,1.27]]),
      ]),
      prop("断崖下の転石",stoneScatter,[[-339,187,1.22,heading],[34,240,1.13,heading+4],[589,255,1.28,heading-7],[897,261,1.17,heading+6],[1351,226,1.25,heading-5],[725,575,1.39,heading+8],[395,724,1.39,heading-9]]),
    ],
  },54));
})();
