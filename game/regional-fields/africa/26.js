"use strict";

(() => {
  const heading=battleArt.camera.heading,yaw=heading*Math.PI/180;
  const at=([u,v,...rest])=>[-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...rest];
  const {box,oval,rod,taper}=fieldShapes;
  const feature=(material,level,points,edge=4)=>({shape:"area",material,level,edge,points:points.map(at)});
  const route=(material,width,points,level=35,edge=4)=>({shape:"line",material,width,level,edge,points:points.map(at)});
  const mass=(kind,u,v,w,d,h,material)=>[kind,...at([u,v]),w,d,h,material];
  // 東門の両脇で塀を切り、門の正面から外庭へ石畳を延ばす。
  const eastGate=fieldStreet(600,-235,0);
  const gatePoint=(along,offset=0)=>eastGate.lot(along,offset,1).slice(0,2);

  // 王宮前の赤土広場から、工芸街と谷の耕地へ扇状に小径が広がる。
  const terrain={
    type:"palace",base:"land",path:"laterite",
    walkableMaterials:["ground","laterite","paving","courtyard","grass","terrace","market","redtile"],
    colors:{ground:"#a77850",laterite:"#b76b46",paving:"#d6ab76",courtyard:"#c98a5d",grass:"#7d995a",
      terrace:"#688552",market:"#c68d57",redtile:"#a75d42",wall:"#76594b",rock:"#675e57",forest:"#497650",water:"#729b98"},
    forms:[
      mass("terrace",264,-523,467,224,56,"forest"),mass("hill",968,-468,341,215,103,"terrace"),
      mass("ridge",1184,-75,210,292,72,"forest"),mass("hill",-150,103,275,310,58,"grass"),
      mass("basin",253,598,346,218,28,"grass"),mass("terrace",763,612,482,187,49,"terrace")
    ],
    features:[
      feature("courtyard",43,[[91,-262],[351,-365],[609,-332],[790,-225],[703,-54],[501,34],[269,-39],[101,-109]],15),
      feature("paving",38,[[340,-126],[488,-207],[632,-142],[650,-17],[534,75],[398,41]],8),
      feature("market",35,[[-323,157],[-85,65],[107,126],[239,240],[156,401],[-62,477],[-273,375]],17),
      feature("grass",32,[[651,204],[900,95],[1127,189],[1287,375],[1123,552],[874,487],[737,573],[547,445]],21),
      feature("terrace",48,[[41,450],[243,347],[467,403],[611,512],[536,679],[302,742],[66,670],[-144,576]],17),
      feature("grass",35,[[52,82],[208,98],[198,263],[43,290],[-61,196]],5),
      feature("grass",35,[[653,-184],[823,-187],[787,-62],[654,-71]],6),
      feature("market",35,[[111,-130],[166,-229],[630,-235],[649,125],[149,149]],4),
      feature("courtyard",35,[[149,-210],[616,-216],[617,109],[150,120]],2),
      route("laterite",41,[[-190,0],[125,0],[686,-7],[890,63],[1140,18]],35,4),
      route("paving",35,[[429,-339],[429,229],[502,363],[631,442]],35,1),
      route("paving",24,[[-45,0],[426,0]],35,2),
      feature("paving",35,[[316,-235],[550,-235],[550,-161],[316,-161]],2),
      feature("redtile",35,[[192,-181],[283,-181],[282,-83],[192,-82]],1),
      feature("redtile",35,[[578,171],[733,152],[761,249],[600,267]],2),
      feature("market",35,[[201,-172],[274,-172],[273,-92],[201,-91]],1),
      route("laterite",29,[[749,19],[770,124],[895,309],[954,404]],35,4),
      route("market",30,[[115,0],[102,273],[132,356]],35,4),
      route("market",32,[[102,355],[281,443],[385,437],[576,367],[762,365],[968,438],[1182,430]],35,3),
      route("wall",9,[[165,-385],[141,-303],[169,-243],[383,-232]],47,1),
      route("paving",16,[gatePoint(0,9),gatePoint(0,116),[686,-7]],35,3),
      route("wall",9,[[475,-235],gatePoint(-29)],47,1),
      route("wall",9,[gatePoint(29),[683,-235],[745,-284],[731,-390]],47,1)
    ]
  };

  // 蜘蛛の脚はドームから地面へ渡り、外周に巻きつく蛇の二つの口は玄関になる。
  function bamounMuseum(){
    const p=[oval(0,-5,4,33,26,4,"tea"),taper(0,-7,4,19,29,27,.84,"tan"),
      oval(0,-7,22,29,23,5,"umber"),oval(0,-7,24,25,22,15,"charcoal"),
      oval(0,-11,39,12,15,9,"charcoal"),oval(0,5,38,9,7,6,"charcoal"),
      oval(0,-12,47,7,9,2,"charcoal"),rod(0,-10,48,0,-10,54,1,"charcoal")];
    for(const side of [-1,1]){
      for(const [y,foot,h] of [[-28,18,38],[-18,31,42],[-3,33,40],[12,29,36]]){
        p.push(rod(side*4,-5,40,side*(foot-7),y,h,2,"charcoal"),rod(side*(foot-7),y,h,side*foot,y,4,2,"charcoal"));
      }
      for(const [x,y] of [[19,-25],[26,-19],[29,-9],[29,1],[25,10],[19,14]]){
        p.push(oval(side*x,y,12,6,6,7,"tan"),oval(side*x,y,19,3,3,2,"tea"));
      }
      // 胴の背から脇へ落ちる山形の斑紋。
      p.push(rod(side*27,-17,18,side*34,-11,11,1.6,"umber"),
        rod(side*34,-11,11,side*31,-5,18,1.6,"umber"),
        rod(side*31,0,18,side*32,6,11,1.6,"charcoal"),
        rod(side*32,6,11,side*26,11,18,1.6,"umber"));
      const cx=side*13;
      p.push(oval(cx,18,13,13,11,13,"tan"),oval(cx,24,20,12,9,6,"tan"),
        oval(cx,27,12,9,6,9,"wood"),oval(cx,29,11,7,4,8,"charcoal"),
        box(cx,29,4,9,5,1,"tan"),box(cx,32,2,10,3,1,"tan"),
        rod(cx+side*12,15,13,cx+side*10,23,20,2,"charcoal"),
        rod(cx+side*11,14,19,cx+side*9,20,23,1.2,"tea"),
        oval(cx+side*7,26,23,3,4,3,"tea"),oval(cx+side*8,28,23,2,2,2,"charcoal"));
      for(const fang of [-7,7])p.push(taper(cx+fang,32,11,7,.6,1.9,1,"iv"));
    }
    return p;
  }
  const royalPalace=[box(0,-3,17,32,14,17,"clay"),box(0,-2,35,34,17,2,"red"),
    box(0,-2,39,31,12,2,"tea"),box(0,-2,43,26,6,2,"clay"),box(0,14,20,8,7,20,"iv"),
    box(0,20,9,5,2,9,"deep"),box(0,21,27,4,1,5,"wood"),taper(0,15,40,17,12,1,1,"red"),
    box(0,11,17,34,5,1,"tan"),...[-29,-20,-12,12,20,29].flatMap(x=>[
      box(x,16,17,1,1,16,"iv"),box(x,11,26,3,1,4,"slate"),box(x,11,9,3,1,5,"wood")])];
  const palaceWing=[box(-5,-5,10,24,12,10,"tan"),box(22,3,12,9,14,12,"clay"),
    box(-6,-5,22,26,14,2,"red"),box(-5,-5,25,24,7,2,"tea"),taper(22,3,24,14,15,3,1,"clay"),
    box(21,17,9,4,1,9,"ink"),...[-25,-12,0,11].map(x=>box(x,7,10,3,2,6,"wood"))];
  const forge=[oval(0,0,2,24,16,2,"tea"),taper(-10,0,3,18,12,6,1,"clay"),oval(-10,0,21,5,5,2,"ink"),
    box(10,0,7,8,8,5,"slate"),rod(10,3,14,19,-4,21,1,"wood"),box(17,-4,21,4,2,2,"deep")];
  const textile=[box(0,-11,9,25,4,9,"wood"),box(0,1,18,26,15,1,"steel"),box(-6,10,10,9,1,7,"sky"),
    box(13,12,9,6,2,8,"gold"),box(-8,5,4,17,5,3,"wood"),box(-23,14,8,1,1,8,"tea")];
  const gatehouse=[box(0,-5,8,21,11,8,"clay"),box(0,-5,17,23,13,2,"red"),box(0,-5,20,19,9,2,"tea"),
    box(0,7,8,6,1,8,"deep"),box(0,11,5,10,4,2,"tan"),box(-15,-5,14,4,7,14,"tea"),box(15,-5,14,4,7,14,"tea")];
  const craftshed=[box(0,0,3,27,16,3,"wood"),box(0,-4,16,28,15,2,"red"),box(0,-4,19,24,10,2,"tea"),
    ...[-21,-7,7,21].flatMap(x=>[rod(x,10,3,x,10,17,1,"wood"),box(x,10,7,4,1,4,"tan")]),
    oval(-8,5,6,5,5,4,"gold"),oval(8,5,6,5,5,4,"red")];
  const roundHut=[oval(0,0,4,14,13,4,"clay"),oval(0,0,9,12,11,4,"tan"),
    ...Array.from({length:7},(_,i)=>oval(0,0,14+i*2,15-i*1.7,14-i*1.7,1.5,i<2?"wood":i%2?"red":"tea")),
    box(0,10,7,3,1,6,"deep")];
  const carvedPost=[box(0,0,3,7,7,3,"tea"),box(0,0,19,4,4,16,"wood"),oval(0,0,33,8,8,5,"gold"),
    oval(0,2,34,3,1,3,"deep"),rod(-7,0,25,7,0,25,1,"clay")];
  const raffiaPalm=[rod(0,0,0,3,0,34,3,"wood")];
  for(const [x,y,z] of [[19,-12,47],[-18,-9,45],[11,17,51],[-22,10,42],[1,-19,49],[-3,22,45],[4,2,57]]){
    raffiaPalm.push(rod(3,0,28,x*.65,y*.65,z,3,"lime"),rod(x*.65,y*.65,z,x,y,z-11,3,"moss"));
  }
  const silk=[rod(0,0,0,1,0,32,3,"wood"),rod(0,0,22,20,1,30,2,"tea"),oval(-13,0,31,18,14,8,"moss"),
    oval(13,0,35,19,14,11,"moss"),oval(4,0,42,18,16,7,"lime")];
  const banana=[rod(0,0,0,1,0,18,1.7,"wood"),rod(1,0,18,-14,2,29,3,"moss"),rod(1,0,18,17,-3,31,3,"lime"),
    rod(1,0,18,0,15,33,3,"moss"),oval(1,0,16,14,12,7,"lime")];
  const redBoulder=[oval(-9,-2,5,14,11,5,"tea"),oval(7,4,8,17,13,8,"clay"),oval(18,-3,4,9,8,4,"ash")];
  const place=(label,parts,items)=>({label,parts,at:items.map(([u,v,s,a=0])=>at([u,v,s,heading+a]))});

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:26,key:"cameroon",place:"カメルーン",
    name:"フンバン王宮と二頭蛇のバムン王博物館",
    site:"西部州フンバンのバムン王宮、バムン王博物館と工芸街",
    landmark:"二頭蛇と蜘蛛紋を組み合わせた王博物館、赤い屋根の王宮、土壁の工芸工房",
    description:"フンバンの博物館に入るには、大きな蛇の口をくぐる。もう一つの頭はどこにあるだろう。丸い屋根を抱え込む黒いクモも、二つの頭を持つ蛇も、バムン王国を象徴する生き物だ。",
    sources:[
      ["Cameroon News Agency｜二頭の蛇の口に開く玄関と王宮の位置","https://cameroonnewsagency.com/world-tourism-day-discover-foumban-museum/"],
      ["カメルーン中小企業・社会経済省観光案内｜二頭蛇と蜘蛛をかたどったフンバン王博物館","https://www.minpmeesa.cm/site/inhoud/uploads/2024/07/guidesiarc2024.pdf#page=21"],
      ["Africanews｜バムン王博物館の二頭蛇、蜘蛛、二重の鐘を用いた建築","https://www.africanews.com/2024/04/15/cameroon-opens-museum-honouring-one-of-its-oldest-and-most-influential-kingdoms/"],
      ["OpenStreetMap｜フンバン王宮と博物館","https://www.openstreetmap.org/#map=16/5.726/10.900"]
    ],
    terrain,fort:bamounMuseum(),fortScale:1.7,
    props:[
      place("バムン王宮",royalPalace,[[365,-338,1.65,90]]),
      place("王宮の翼棟",palaceWing,[[245,-351,1.4,90],[494,-348,1.38,90]]),
      place("王宮の門楼",gatehouse,[[430,-236,1.25,90],eastGate.lot(0,-6,1.31)]),
      place("彫刻の立柱",carvedPost,[[382,-240,1.19,90],[478,-241,1.15,90],[656,-240,1.25,90],[1032,-240,1.36,148]]),
      place("木彫工房",craftshed,[[51,375,1.34,-72],[403,524,1.32,-84],[765,451,1.25,-68],[1043,361,1.18,105]]),
      place("染め布の店",textile,[[166,381,1.33,-65],[482,490,1.21,-102],[920,374,1.25,-77],[871,-306,1.24,94]]),
      place("鋳物の炉",forge,[[286,375,1.41,12],[536,365,1.35,127],[859,513,1.48,76],[981,-277,1.3,112]]),
      place("丸い屋根の離れ",roundHut,[[-49,413,1.29,30],[134,536,1.34,-100],[186,494,1.29,-20],[372,354,1.24,-115],[707,545,1.57,84],[898,-243,1.27,147],[1125,-175,1.38,147],[1152,132,1.48,178]]),
      place("ラフィアヤシ",raffiaPalm,[[21,-341,1.32],[112,-286,1.35,26],[92,496,1.27],[224,552,1.39],[312,599,1.41,32],[508,614,1.3],[607,447,1.39],[698,392,1.53],[965,548,1.47],[1087,464,1.32],[1104,254,1.39,76],[1242,82,1.44],[1068,-332,1.28],[634,-316,1.25],[202,-438,1.24]]),
      place("高原の木立",silk,[[122,-415,1.36],[300,-477,1.27],[443,-479,1.4],[564,-454,1.37],[649,-390,1.29],[817,-415,1.41],[950,-389,1.36],[1146,-315,1.27],[1223,-117,1.29],[1192,377,1.49],[1055,597,1.26],[762,661,1.5],[612,595,1.31],[439,676,1.44],[31,579,1.36],[-68,307,1.33]]),
      place("谷のバナナ",banana,[[56,475,1.3],[168,609,1.29],[225,671,1.36],[300,475,1.39],[387,606,1.33],[476,708,1.28],[531,545,1.26],[657,605,1.38],[687,475,1.32],[822,588,1.39],[998,462,1.34],[1144,536,1.43],[1187,266,1.24],[807,-343,1.33],[1037,-412,1.31]]),
      place("赤土の岩",redBoulder,[[88,645,1.34],[358,695,1.22],[588,688,1.31],[917,661,1.34],[1155,445,1.23],[949,-473,1.4]])
    ]
  },69));
})();
