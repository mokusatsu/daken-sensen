"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const court = 35;
  const view = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material, path, edge = 8) => ({shape:"area",material,points:path.map(view),level:court,edge});
  const line = (material, path, width, edge = 3) => ({shape:"line",material,points:path.map(view),width,level:court,edge});
  const prop = (label, parts, at) => ({label,parts,at:at.map(view)});
  const run = (label, parts, span, paths) => ({label,parts,span,runs:paths.map(path=>path.map(view))});
  const seq = (count, start = 0, step = 1) => Array.from({length:count},(_,i)=>start+i*step);
  const box = (x,y,z,w,d,h,m) => `b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${m}`;
  const ell = (x,y,z,w,d,h,m) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${m}`;
  const rod = (a,b,r,m) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${m}`;
  const cone = (x,y,z,h,b,t,m) => `t ${x} ${y} ${z} ${h} ${b} ${t} 1 ${m}`;
  const sides = [-1,1];

  // 西玄関の敷居を原点に合わせると、北の控壁が画面の手前に来る。
  const fortScale = 1.88, doorY = 30.3;
  const bellX = 16.1, bellY = 19.5;
  const roughStone = ["tan","iv","clay","tan","ash","tan","tea"];
  const church = [
    box(0,1.3,1.3,13.4,24.2,1.3,"tea"),
    box(0,1.4,10.1,12.4,24.4,9.6,"tan"),
    box(0,2.0,20.1,12.85,23.9,.9,"ash"),
    box(0,2.0,21.3,11.85,23.3,.7,"wood"),
    box(-16.0,20.3,11.7,6.8,7.1,11.65,"tan"),
    box(-16.0,20.3,24.25,7.1,7.12,1.25,"tan"),
    ...[-20.2,-16.2,-12.1].map(x=>box(x,27.57,24,1.18,.88,.99,"deep")),
    box(-16.0,20.3,25.6,7.15,7.2,.55,"iv"),
    ...seq(6,3.2,3.6).flatMap((z,row)=>seq(3,15.25+(row%2)*1.3,3.95).map((y,col)=>
      box(-22.8-(row+col)%3*.24,y,z,.66,1.5+(row+col)%3*.25,.86,roughStone[(row*2+col)%roughStone.length]))),
    ...seq(5,3.6,4.15).map((z,i)=>box(-22.52,26.78,z,.91,1.12,.81,i%2?"ash":"iv")),
    box(bellX,bellY,12.6,6.9,7.0,12.55,"tan"),
    box(bellX,bellY,25.2,7.45,7.45,.68,"iv"),
    box(bellX,bellY,26.23,7.72,7.65,.72,"tea"),
    box(bellX,bellY,27.37,7.0,7.00,.57,"iv"),
    ...sides.flatMap(a=>sides.map(b=>box(bellX+a*5.2,bellY+b*5.15,31.1,1.45,1.45,3.65,"tan"))),
    ...seq(11,-5).flatMap(n=>{
      const arch = 31.25+Math.sqrt(26-n*n)*.66;
      const span = (35.2-arch)/2;
      return sides.flatMap(s=>[
        box(bellX+n,bellY+s*5.3,arch+span,.55,1.08,span,"iv"),
        box(bellX+s*5.3,bellY+n,arch+span,1.08,.55,span,"iv"),
      ]);
    }),
    box(bellX+3.65,bellY-3.66,30.92,.63,2.5,2.44,"wood"),
    cone(bellX-.72,bellY+1.76,29.4,4.13,2.36,1.22,"deep"),
    box(bellX-.72,bellY+1.76,29.58,1.87,1.73,.43,"gold"),
    rod([bellX-.72,bellY+1.76,33.02],[bellX-.72,bellY+1.76,34.6],.56,"deep"),
    box(bellX,bellY,35.26,7.05,6.95,.76,"tea"),
    box(bellX,bellY,36.26,7.15,7.02,.72,"iv"),
    ...seq(5).map(i=>box(bellX,bellY,36.8+i*.78,5.9-i*1.12,5.65-i*1.06,.54,i===0?"wood":"ash")),
    ...sides.flatMap(a=>sides.map(b=>ell(bellX+a*6.0,bellY+b*5.88,37.3,.68,.68,1.1,"iv"))),
    rod([bellX,bellY,40.2],[bellX,bellY,44.9],.69,"deep"),
    box(bellX,bellY,43.2,2.35,.69,.58,"deep"),
    ...[-15.5,-3.8,9.5,19.1].flatMap(y=>[
      box(-13.9,y,3.7,2.8,2.15,3.7,"clay"),box(-13.4,y,10.5,2.2,1.88,3.2,"tan"),
      box(-13.0,y,15.7,1.75,1.62,2.6,"iv"),
    ]),
    ...seq(5,3,3.45).flatMap((z,row)=>seq(9,-22+(row%2)*1.8,4.7).map((y,col)=>
      box(-12.55-(row+col)%4*.14,y,z,.58,1.05+(row+col)%3*.32,.65,roughStone[(row*3+col*2)%roughStone.length]))),
    ...seq(5,3,3.62).flatMap((z,row)=>seq(5,9.8+(row%2),2.65).map((x,col)=>
      box(x,26.9,z,.72+(row+col)%3*.18,.58,.69,roughStone[(row+col*3)%roughStone.length]))),
    ...seq(17,-8).map(x=>box(x,-10.6,24.5,.55,Math.min(8.1,12-Math.abs(x)),3.55,"tan")),
    box(0,-10.6,28.05,7.4,7.4,.7,"iv"),
    box(-8.3,-10.6,25.9,.59,1.35,1.55,"deep"),
    box(0,-2.15,25.9,1.30,.62,1.55,"deep"),
    ell(0,-10.6,28.65,8.3,8.23,6.98,"iv"),
    ell(0,-10.6,35.65,1.02,1.02,1.15,"iv"),
    box(17.6,-4.7,5.47,10.7,16.9,5.42,"tan"),
    box(17.6,-5.0,10.56,10.38,16.5,.9,"ash"),
    ...[-18,-8,2,11].map(y=>box(28.2,y,11.5,.84,3.05,1.25,"iv")),
    ell(28.5,-1.55,6.55,.93,2.94,3.18,"iv"),ell(29.4,-1.55,6.55,.68,1.52,2.16,"deep"),
    ...[-13,8].map(y=>box(28.1,y,4.6,1.8,1.2,4.6,"tan")),
    // 上下の彫刻と楕円窓を淡い切石で、玄関の奥行きを暗い開口で表す。
    box(0,25.55,14.1,8.95,1.29,13.35,"tan"),
    box(0,27.75,4.70,4.42,2.25,4.60,"deep"),
    ell(0,28.15,8.25,4.44,2.02,3.03,"deep"),
    ...sides.flatMap(s=>[
      box(s*4.24,28.65,4.1,.76,.60,4.14,"wood"),
      box(s*5.12,28.12,5.05,.96,1.18,4.94,"iv"),
      box(s*5.12,28.38,1.22,1.28,1.20,1.24,"iv"),
      box(s*5.1,28.09,10.0,1.44,1.06,.83,"iv"),
      box(s*7.25,27.52,7.8,1.72,.92,3.6,"iv"),
      ell(s*7.22,28.23,8.6,1.09,.73,2.31,"tea"),
      rod([s*7.24,28.87,7.2],[s*7.20,28.87,9.98],.82,"iv"),
      ell(s*7.17,28.95,10.3,.75,.58,.65,"iv"),
      ell(s*4.5,27.7,17.1,1.66,.78,3.4,"iv"),
      ell(s*5.95,27.75,21.2,1.64,.8,1.5,"ash"),
      ell(s*4.3,28.37,18.2,.95,.58,1.82,"tea"),
      rod([s*4.4,28.8,17.3],[s*4.1,28.8,19.1],.61,"iv"),
    ]),
    ...seq(9,0,Math.PI/8).map(a=>ell(Math.cos(a)*4.82,28.51,8.7+Math.sin(a)*3.37,.93,.83,.83,"iv")),
    box(0,28.09,12.85,8.8,1.09,.76,"iv"),
    box(0,27.95,13.85,8.16,1.16,.59,"ash"),
    ell(0,29.07,18.7,4.23,1.40,4.67,"iv"),ell(0,30.15,18.7,3.10,1.16,3.35,"deep"),
    box(0,31.07,18.7,.32,.48,2.71,"wood"),
    ell(0,27.5,23.58,2.14,1.12,2.40,"iv"),rod([0,28.35,22.42],[0,28.35,24.72],.64,"ash"),
    box(0,25.72,26.0,5.1,1.0,.67,"iv"),
    rod([0,25.7,26.3],[0,25.7,29.1],.55,"deep"),rod([-1.2,25.7,28],[1.2,25.7,28],.52,"deep"),
    ...[-16.0,16.2].flatMap(x=>[
      box(x,27.1,7.6,1.78,.82,2.28,"iv"),box(x,27.89,7.6,1.02,.66,1.49,"deep"),
    ]),
    box(0,28.7,.38,5.08,1.37,.38,"iv"),
  ];

  const churchColors = {
    tan:["#77664f","#a99877","#c6b391"], iv:["#a28e70","#d7c3a0","#f3e4c8"],
    tea:["#645544","#897257","#ad9476"], clay:["#806b51","#ac8c67","#c8aa84"],
    ash:["#776c59","#a79a83","#cdc0a5"], deep:["#24221f","#353029","#504638"],
    wood:["#4c4234","#746657","#9e8a70"], gold:["#634827","#9a762f","#bd9a51"],
  };

  const westPath = [[75,0],[170,-5],[404,-13],[630,-24],[895,-44],[1038,-68],[1125,-87],[1265,-103]];
  const northWall = [[-123,242],[-49,276],[156,297],[411,322],[694,333],[962,346]];
  const southWall = [[135,-321],[330,-292],[571,-267],[729,-259],[920,-251]];
  const northPath = [[56,18],[127,63],[158,142],[183,235],[235,274],[392,290],[669,302],[899,311],[954,299]];
  const northReturnPath = [[127,63],[103,96],[74,125],[24,147],[-37,151],[-86,148],[-92,126],
    [-109,113],[-130,117],[-145,138],[-148,170]];
  const southPath = [[140,-7],[154,-53],[171,-119],[205,-182],[250,-226],[425,-242],[648,-238],[891,-223],[945,-235],[964,-252],[967,-298]];
  const eastPath = [[205,-182],[169,-184],[135,-194],[107,-204],[79,-217],[54,-231]];
  const eastGatePath = [[54,-231],[19,-230],[-7,-225],[-34,-228],[-92,-236]];
  const conventoPath = [[54,-231],[40,-225],[26,-216],[23,-204],[15,-194]];
  const southeastPath = [[250,-226],[236,-256],[212,-281],[204,-311],[198,-348],[184,-372]];
  const innerWestPath = [[962,-240],[988,-227],[999,-149],[1005,-91],[1015,-71],[1006,-23],[998,71],[985,152],[970,216],[949,254]];
  const doorWalks = [[[984,-233],[1007,-235]],[[991,-193],[1004,-193]],[[994,-156],[996,-146]],
    [[1002,-119],[1014,-114]],[[999,-28],[1015,-28]],[[990,25],[1008,28]],[[992,67],[986,72]],
    [[989,104],[1008,108]],[[983,138],[982,145]],[[973,197],[995,197]],[[968,209],[974,215]]];
  const roosevelt = [[170,-485],[330,-496],[511,-503],[666,-474],[810,-441],[964,-408],[1093,-362],[1243,-337],[1447,-385]];
  const exteriorWestPath = [[1125,-87],[1265,-103],[1297,-151],[1292,-242],[1260,-342]];
  const millApproach = [[-95,454],[-45,416],[9,389],[30,369],[106,350],[146,319],[155,286]];
  const dryPatch = (u,v,w,d) => seq(10).map(i=>{
    const angle=i*Math.PI/5, rough=.89+.12*Math.sin(i*2.65+u*.015);
    return [u+w*Math.cos(angle)*rough,v+d*Math.sin(angle)*rough];
  });

  function buildMill() {
    // 製粉所の南を東西に通るアセキア。東側は木橋と製粉所に向かう。
    const channel = [[-291,484],[-153,478],[-74,473],[15,468],[91,463],[160,458],[216,455]];
    const bank = offset => channel.map(([u,v])=>[u,v+offset]);
    const lowered = (material,path,width,edge,height) => {
      const feature=line(material,path,width,edge);
      return {...feature,level:feature.level+height};
    };
    const stones = ["tan","ash","tan","tea","iv","tan"];
    const stone = (x,z,w,h,material) => `b ${x} 0 ${z} ${w} 1.6 ${h} 0.16 ${material}`;
    const lining = [
      stone(0,1.15,9.15,1.15,"tea"),
      ...stones.map((material,i)=>stone(-7.42+2.95*i,2.2+(i%3)*.28,1.38,.63+(i%2)*.16,material)),
    ];
    const colors = {acequiaGrass:"#788856",acequiaRock:"#9e8b68",acequiaBed:"#776447",acequiaSilt:"#9d8862"};
    const features = [
      lowered("acequiaGrass",bank(14),19,11,3.5),
      lowered("acequiaRock",channel,14.5,8,-3.5),
      lowered("acequiaBed",channel,8.9,4.2,-7),
      lowered("acequiaRock",bank(-10.6),3.6,2,-3.5),
      lowered("acequiaRock",bank(10.6),3.6,2,-3.5),
      lowered("acequiaSilt",[[194,456],[210,455],[225,454]],7.9,4.4,-3.5),
      lowered("acequiaGrass",[[213,454],[234,452],[248,449]],14,8,0),
    ];
    const props = [run("製粉所へ続くアセキアの石張り",lining,18,[
      bank(-10.6).slice(1),
      bank(10.6).slice(1),
    ])];
    const sources = [
      ["国立公園局の写真・アセキアと木橋","https://whc.unesco.org/uploads/nominations/1466.pdf#page=69"],
      ["国立公園局・製粉所の取水と水平水輪","https://www.nps.gov/places/mission-san-jose-gristmill.htm"],
    ];
    return {colors,features,props,sources};
  }
  const mill=buildMill();

  const terrain = {
    type:"park",base:"land",path:"stone",horizon:-730,
    walkableMaterials:["ground","shortGrass","dryGrass","bareSoil","scuffedGrass","pathGravel","wornEarth","walkPaving","courtBrick"],
    colors:{
      sky:"#aaa99b",haze:"#8b9270",rock:"#a18b60",ground:"#918f58",
      shortGrass:"#a3945e",dryGrass:"#b39e65",scuffedGrass:"#a69c62",bareSoil:"#b6a073",
      exteriorGrass:"#788454",grove:"#6e8050",outsideSoil:"#93815e",edgeGrass:"#8d8c54",
      pathGravel:"#c4b292",wornEarth:"#aa976f",walkPaving:"#d0bfa1",courtBrick:"#b28a68",
      drive:"#807e73",roadShoulder:"#a69d7f",roadEdge:"#b9ae91",planting:"#627347",gardenGrass:"#82934e",
      ...mill.colors,
    },
    features:[
      area("exteriorGrass",[[-406,-638],[411,-712],[1173,-558],[1560,-592],[1610,917],[-417,891]],35),
      area("grove",[[-127,360],[196,353],[423,377],[728,379],[948,390],[1091,410],[1400,535],[1439,820],[33,762]],29),
      area("grove",[[-53,-404],[291,-403],[637,-375],[943,-362],[1204,-275],[1424,-455],[1480,-762],[370,-811]],25),
      area("shortGrass",[[-116,241],[-37,278],[155,298],[412,323],[695,335],[955,346],[1000,245],[1058,-247],[1062,-257],
        [919,-254],[732,-260],[574,-268],[333,-295],[131,-324],[-54,-263],[-66,-81]],12),
      area("edgeGrass",[[149,267],[429,302],[714,306],[946,285],[997,174],[989,225],[959,326],[670,339],[419,327],[147,306]],9),
      ...[[218,104,91,71],[417,-60,109,71],[677,115,133,72],[811,-113,127,46],[540,215,134,43],
        [389,-186,114,37],[730,-194,92,35],[1020,80,61,72]].map(p=>area("dryGrass",dryPatch(...p),13)),
      ...[[266,35,34,19],[320,-17,22,17],[472,110,68,32],[621,34,67,38],[711,-66,40,20],[874,41,48,22],
        [180,-132,44,20],[830,-174,72,37]].map(p=>area("scuffedGrass",dryPatch(...p),7)),
      ...[[115,14,24,14],[209,-7,22,9],[352,71,33,16],[600,-24,37,17],[705,156,29,12],
        [802,-39,32,14],[928,-72,37,12],[923,102,29,18]].map(p=>area("bareSoil",dryPatch(...p),5)),
      ...[[171,-48,56,30],[308,151,48,19],[471,-124,64,32],[537,130,81,36],
        [746,31,38,24],[830,-98,39,25],[909,159,47,26]].map(p=>area("bareSoil",dryPatch(...p),11)),
      line("roadShoulder",roosevelt,27,4),line("drive",roosevelt,21,3),
      line("roadEdge",roosevelt.map(([u,v])=>[u,v+18]),1.9,1.1),
      line("roadEdge",roosevelt.map(([u,v])=>[u,v-18]),1.9,1.1),
      line("wornEarth",exteriorWestPath,16,5),line("pathGravel",exteriorWestPath,11,3),
      line("outsideSoil",[[1052,-252],[1091,-213],[1101,-156],[1105,-97],[1147,-18],[1224,74]],18,9),
      line("roadShoulder",[[967,-299],[972,-333],[964,-408]],15),line("pathGravel",[[945,-235],[964,-252],[967,-299],[972,-333],[964,-399]],10),
      line("wornEarth",northPath,12,5),line("wornEarth",southPath,12,5),
      line("pathGravel",northPath,7.7),line("pathGravel",southPath,7.5),line("pathGravel",innerWestPath,8.3),
      line("wornEarth",northReturnPath,9.2,4),line("pathGravel",northReturnPath,5.9,2.3),
      line("wornEarth",southeastPath,13,4.2),line("pathGravel",southeastPath,8.2,2.5),
      area("wornEarth",[[969,-240],[997,-242],[1015,-220],[1020,-99],[996,-86],[982,-159]],7),
      area("wornEarth",[[975,-27],[1019,-39],[1019,109],[997,172],[973,179],[967,100]],8),
      ...doorWalks.map(path=>line("walkPaving",path,4.45,1.45)),
      area("walkPaving",[[904,246],[941,244],[945,263],[938,299],[943,335],[917,338],[902,317],[909,285]],4.8),
      line("pathGravel",[[949,254],[926,287],[926,327]],7.4),
      line("walkPaving",[[927,267],[935,262],[945,259.5]],5.5,1.75),
      area("outsideSoil",[[-53,412],[-17,369],[51,357],[93,387],[65,423],[11,443]],9),
      line("pathGravel",millApproach,8.1,3.3),line("pathGravel",[[155,286],[170,263],[188,246],[206,251]],6.7,2.3),
      line("pathGravel",[[783,309],[823,307],[860,305],[897,313],[924,335]],6.2,2.2),
      area("gardenGrass",[[-30,-229],[4,-214],[55,-213],[83,-228],[70,-263],[31,-273],[-12,-259]],5),
      area("courtBrick",[[-22,-110],[4,-109],[26,-125],[31,-159],[21,-189],[-25,-199]],6),
      line("planting",[[18,-262],[35,-264],[53,-262]],4.2,2),
      line("planting",[[62,-260],[70,-257],[75,-251]],4.1,2.2),
      line("courtBrick",[[0,-244],[34,-246],[60,-244],[87,-247],[112,-253],[141,-269],[170,-302]],5.9),
      line("wornEarth",eastPath,13,4),line("courtBrick",eastPath,8.9,2.4),
      line("walkPaving",eastGatePath,7.2,2.2),line("courtBrick",conventoPath,6.9,2.1),
      line("wornEarth",westPath,16.3,4),line("pathGravel",westPath,12.25),
      area("walkPaving",[[65,-14],[94,-15],[112,-10],[112,10],[96,15],[66,14]],3.2),
      line("walkPaving",[[76,0],[102,0],[133,-3],[170,-5]],7.55,2.2),
      line("walkPaving",[[1008,-61],[1038,-68],[1050,-70]],12.0,2),
      ...mill.features,
    ],
  };

  function arches(x,y,base,turn = false) {
    return seq(7,-3).map(i=>{
      const top=base+2.38+Math.sqrt(10.2-i*i)*.92;
      return turn ? box(x,y+i,(base+top)*.5,2.1,.62,(top-base)*.5,"void")
        : box(x+i,y,(base+top)*.5,.62,2.1,(top-base)*.5,"void");
    });
  }
  const convento = [
    box(0,0,6.7,26.45,1.37,6.7,"tan"),box(0,0,13.5,26.6,1.52,.6,"iv"),
    box(0,0,6.65,26.45,1.56,.43,"ash"),
    ...seq(5,-21.2,10.6).flatMap(x=>[...arches(x,0,0),...arches(x,0,6.95)]),
    ...seq(6,-26.5,10.6).flatMap((x,i)=>[
      box(x,.83,2.35,1.50,.9,2.35,"tea"),box(x,.81,9.6,1.12,.90,2.58,"iv"),
      box(x,.78,13.4-(i%2)*.35,1.04,.86,.74,"tan"),
    ]),
    ...seq(5,-21.2,10.6).flatMap((x,i)=>[
      box(x,1.44,5.58,1.45,.69,.66,i%2?"iv":"ash"),
      box(x,1.44,12.65,1.50,.72,.62,i%2?"ash":"iv"),
    ]),
    box(-25.5,11.5,5.5,1.05,11.8,5.5,"tan"),
    box(-25.5,11.6,11.13,1.33,11.9,.63,"iv"),
    ...[5.7,16.1].map(y=>box(-25.6,y,3.0,1.82,3.5,3.0,"void")),
    box(25.45,16.6,6.62,1.32,16.63,6.62,"tan"),
    box(25.45,16.6,13.45,1.45,16.55,.58,"iv"),
    ...[5.48,16.4,27.5].flatMap(y=>[...arches(25.45,y,0,true),...arches(25.45,y,6.87,true),
      box(24.13,y,5.65,.86,1.49,.65,"ash"),box(24.14,y,12.43,.86,1.4,.60,"iv")]),
    ...[0.8,11.0,22.0,32.1].flatMap(y=>[
      box(24.65,y,3.2,1.02,1.06,3.2,"tea"),box(24.81,y,9.89,.93,.89,2.55,"iv"),
    ]),
    ...[-14,10].map(x=>box(x,6.5,1.0,1.0,7.3,1,"ash")),
    ...seq(12).map(i=>box(-24+i*4.12,1.47,i%2?12:5.56,.82,.61,.47,i%3?"ash":"tea")),
  ];

  const adobeWall = [
    box(0,0,3.2,11.3,2.05,3.2,"tan"),box(0,0,6.65,11.45,2.13,.55,"iv"),
    ...[-7.8,0,7.9].flatMap((x,i)=>[
      box(x,2.14,2.0,1.28,.61,.79,i%2?"ash":"tea"),box(x+1.8,-2.12,3.9,1.58,.65,.59,"iv"),
    ]),
  ];
  const foundation = [box(0,0,1.1,11.25,1.15,1.15,"tan"),box(0,0,2.34,11.27,1.20,.57,"ash"),
    ...[-8.2,-1.9,5.65].map((x,i)=>box(x,1.16,1.5,1.55,.53,.49,i%2?"iv":"tea"))];
  const hedge = [ell(-3,0,2.1,4.1,3.3,2.7,"moss"),ell(2.9,0,2.3,4.1,3.4,2.8,"lime")];

  function buildWestWing() {
    const block = (x,y,z,w,d,h,material,round=.08) => ["b",x,y,z,w,d,h,round,material].join(" ");
    const beam = (x,y,z,a,b,c,r,m) => rod([x,y,z],[a,b,c],r,m);
    const stones = ["tan","tan","ash","clay","iv","tan","wood","tan"];

    function masonry(y, width, rows, start=1.6) {
      return seq(rows).flatMap(row=>{
        const z=start+row*2.7;
        const columns=seq(Math.floor(width/2.4),-width+2.1+1.4*(row%2),4.8);
        return columns.filter(x=>x<width-1.2).map((x,i)=>
          block(x,y,z,1.65+(i+row)%3*.34,.45+(i%2)*.22,.75+(i*3+row)%3*.19,
            stones[(i*3+row*5)%stones.length],.17));
      });
    }

    function gateway() {
      const cheeks=[-1,1].flatMap(s=>[
        block(s*19.25,0,1.2,3.25,3.9,1.2,"tea"),
        ...seq(5,2.4,3).flatMap((z,i)=>[-1,1].map(face=>
          block(s*(18.05+.55*(i%2)),face*3.94,z,2.36,.7,1.29,i%2?"tan":"tea",.13))),
      ]);
      const archStones=[-1,1].flatMap(face=>seq(13).map(i=>{
        const a=Math.PI*i/12;
        const x=17.65*Math.cos(a), z=12.35+9.69*Math.sin(a);
        return block(x,face*4.04,z,1.73,.84,1.18,i===6?"iv":"tan",.13);
      }));
      return [
        block(0,0,11.6,21.9,3.82,11.6,"tea",.28),
        ...cheeks,...archStones,
        ...seq(9,-19,4.75).map((x,i)=>
          block(x,0,i===4?24.08:23.6,2.48,4.38,.74,i===4?"iv":"tan",.16)),
        block(0,0,6.16,15.25,12,6.34,"void"),ell(0,0,12.35,15.25,24,8.32,"void"),
        // 開いた板戸は石柱から庭の左右に向ける。
        ...[-1,1].flatMap(s=>[
          ...seq(7).map(i=>block(s*(15.92+i*.95),-4.55-i*.83,6.21,.72,.61,6.12,
            i%3===1?"tea":"wood")),
          ...[3.2,9.62].map(z=>beam(s*15.5,-4.3,z,s*21.85,-9.6,z,.38,"deep")),
          beam(s*15.61,-4.5,9.62,s*21.74,-9.5,3.21,.36,"deep"),
        ]),
      ];
    }

    function wallParts() {
      return [
        block(0,0,5.1,7.8,2.2,5.1,"tan",.16),
        ...masonry(-2.22,7.5,3),...masonry(2.22,7.5,3),
        ...seq(4,-5.9,4).map((x,i)=>
          block(x,0,10.3+(i===2?.42:0),2.13,2.44,.49,i===2?"ash":"tan",.14)),
      ];
    }

    function longDoor(x, y, wide, high, face=1, open=false) {
      const leafX=open?x-wide*.63:x;
      const leafWidth=open?wide*.31:wide-.55;
      return [
        block(x,y,high/2,wide+.66,.64,high/2+.4,open?"ink":"deep"),
        block(leafX,y+face*.53,high/2,leafWidth,.42,high/2-.7,"wood"),
        ...seq(3,-1,1).map(i=>block(leafX+i*leafWidth*.59,y+face*.89,high/2,.23,.29,high/2-.61,"tea")),
        block(x,y+face*.73,high+.33,wide+.72,.75,.44,"wood"),
        block(x,y+face*.82,.25,wide+.7,1.13,.3,"iv"),
      ];
    }

    function quarter(width, depth, details) {
      const h=details.height;
      const roof=[block(0,0,h,width,depth,.64,details.roof),
        block(0,-depth+.34,h+.4,width,.8,.76,details.wall),
        block(0,depth-.42,h,width,.77,.57,"tan")];
      const openings=details.doors.flatMap((door,i)=>{
        const x=width*door, small=details.doors.length>1;
        return longDoor(x,depth+.48,small?2.28:2.7,small&&i===0?5.2:6.2,1,i===0);
      });
      const vents=[-.54,.47].map((p,i)=>
        block(width*p,-depth-.22,h*.64,.73+(i===0?.44:0),.58,.78,"deep"));
      const rafters=[-1,1].flatMap(face=>seq(Math.round(width/2.3)+1,-width+1.5,4.1)
        .filter(x=>x<width-1.1).map(x=>beam(x,face*(depth-.25),h-1.2,x,face*(depth+1.35),h-1.2,.37,"wood")));
      const furnishings=details.kitchen?[
        block(width*.35,depth-2.6,h+1.12,1.45,1.4,1.27,"tan"),
        block(width*.35,depth-2.6,h+2.33,1.31,1.23,.4,"ash"),
        ell(width*.71,depth+2.2,.78,.86,.86,.83,"clay"),
        ell(width*.58,depth+1.82,.59,.63,.63,.61,"tea"),
      ]:[block(-width*.55,depth+1.3,.65,1.25,.85,.65,"wood")];
      return [
        block(0,0,.45,width,depth+.21,.45,"ash"),
        block(0,0,h*.5,width,depth,h*.5,details.wall,.18),
        ...masonry(-depth-.12,width,3,.9),...masonry(depth+.12,width,3,.9),
        ...roof,...vents,...rafters,...openings,...furnishings,
      ];
    }

    function courtyardReturn(cooking) {
      return [
        block(2.5,0,3.68,10.65,5.6,3.68,cooking?"tan":"clay",.13),
        block(2.5,0,7.65,10.83,5.79,.62,cooking?"tan":"wood"),
        ...longDoor(-3.8,5.89,2.55,5.81,1,true),
        block(1.5,5.97,4.28,1.17,.64,1.19,"deep"),
        ...[-6.5,-2,2.6,7.2].map(x=>beam(x,5.4,6.94,x,7.3,6.94,.43,"wood")),
        ...(cooking?[ell(1.25,8.45,.68,1.15,1.1,.9,"clay"),ell(3.65,8.3,.57,.69,.72,.62,"tea")]:
          [block(.82,8.02,.71,1.54,.91,.71,"wood")]),
      ];
    }

    function granary() {
      const buttress=(x,side)=>[
        block(x,side*14.37,1.56,2.34,3.78,1.56,"tea",.26),
        ...seq(8).map((_,i)=>{
          const face=18.1-i*.76, back=11.37;
          return block(x,side*(face+back)/2,2.18+i*1.32,1.94-i*.054,(face-back)/2,.85,
            i%4===0?"wood":"tea",.18);
        }),
      ];
      const vents=seq(4,-20.7,13.8).flatMap(x=>[
        block(x,12.04,10.23,2.98,.82,2.47,"tan"),
        block(x,12.56,10.17,2.53,1.62,1.99,"void"),
        block(x,12.8,10.21,2.42,1.25,1.94,"ink",.02),
        block(x,12.72,8.12,2.72,1.06,.36,"tea"),
        ...[-1,1].map(s=>beam(x+s*2.47,12.92,12.21,x,13.06,12.96,.49,"tea")),
      ]);
      const lowerCourses=[-1,1].flatMap(side=>
        seq(6,-25,9.2).flatMap((x,i)=>[
          block(x,side*11.94,1.81,2.65,.4,.61,i%3===1?"wood":"tea",.12),
          block(x+2.15,side*11.92,4.05,2.29,.36,.54,i%3===0?"tea":"wood",.13),
        ]));
      return [
        block(0,0,.45,30,12,.45,"tea"),
        block(0,0,6.2,30,11.9,6.2,"tea",.17),
        ...lowerCourses,
        ...seq(3,-7.8,6.1).flatMap((y,i)=>seq(2,1.55,2.45).map((z,j)=>
          block(-30.09,y,z,.39,1.67,.61,i===j?"tan":"wood",.12))),
        block(0,0,12.85,29.8,11.9,.94,"tan"),
        ...seq(5).map((_,i)=>block(0,-.12,13.6+i*.39,29.13,9.82-i*1.49,.38,"wood")),
        ...[-1,1].map(s=>block(0,s*11.7,13.25,30,.62,.86,"tan")),
        block(-28.79,-10.1,14.23,1.25,1.02,.57,"iv"),
        ...seq(5,-28,14).flatMap(x=>buttress(x,1)),
        ...[0,14,28].flatMap(x=>buttress(x,-1)),...vents,
        ...[-16.4,3.1,22.9].flatMap((x,i)=>longDoor(x,12.09,i===2?1.72:2.02,i%2?5.23:4.46)),
        // HABS TX-333、写真28の中庭側の南寄りの戸口。
        ...longDoor(21,-12.09,2.05,5.06,-1,true),
        block(-30.02,3.1,7.4,.43,1.06,1.16,"deep"),
        block(-30.19,3.1,8.81,.53,1.53,.35,"ash"),
      ];
    }

    // 住居は西の外壁に沿わせ、土間や仕事場は東の共用庭へ向ける。
    const roomTypes={
      living:{name:"居室",height:8.3,wall:"tan",roof:"tan",doors:[.03]},
      kitchen:{name:"台所のある住居",height:8.7,wall:"tan",roof:"wood",doors:[-.42,.43],kitchen:true},
      work:{name:"作業場のある住居",height:7.8,wall:"ash",roof:"clay",doors:[-.40,.43]},
    };
    const bays=[
      [-247,-221,1048,1046,27,"work"],[-221,-194,1046,1044,30,"living"],
      [-194,-159,1044,1042,36,"kitchen"],[-159,-127,1042,1040,29,"living"],
      [-127,-91,1040,1038,33,"kitchen"],[-46,-16,1038,1037,28,"living"],
      [-16,22,1037,1036,34,"work"],[22,58,1036,1034,36,"kitchen"],
      [58,91,1034,1033,30,"living"],[91,128,1033,1032,35,"kitchen"],
      [128,165,1032,1029,30,"work"],[165,194,1029,1024,32,"living"],
      [194,226,1024,1018,29,"kitchen"],
    ];
    const residences=bays.map(([v0,v1,u0,u1,depth,type],i)=>{
      const scale=1.35;
      const length=Math.hypot(u1-u0,v1-v0);
      const angle=Math.atan2(u0-u1,v1-v0);
      const u=(u0+u1)/2-depth*Math.cos(angle)/2, v=(v0+v1)/2-depth*Math.sin(angle)/2;
      const detail=roomTypes[type];
      const parts=quarter((length+.8)/(2*scale),depth/(2*scale),detail);
      return {label:"西翼の"+detail.name+" "+(i+1),parts,at:[[u,v,scale,heading+180+angle*180/Math.PI]]};
    });

    return [
      {label:"石の浅いアーチと開いた板戸の西門",parts:gateway(),at:[[1038,-68,1,heading]]},
      {label:"南西門の石アーチ",parts:gateway(),at:[[964,-252,.78,heading-90]]},
      ...residences,
      {label:"共用庭へ折れた住居の小さな土間",parts:courtyardReturn(true),at:[
        [999,-153,1.13,heading+90],[989,65,1.13,heading+90],[986,138,1.13,heading+90],
      ]},
      {label:"共用庭へ折れた低い作業室",parts:courtyardReturn(false),at:[
        [1002,-212,1.14,heading+90],[992,6,1.13,heading+90],[977,209,1.13,heading+90],
      ]},
      {label:"西翼の囲壁が南西門と穀倉に折れる石積み",parts:wallParts(),span:15.4,runs:[
        [[1048,-247],[1031,-251],[980,-252]],
        [[948,-252],[920,-251]],
        [[1039,-94],[1038,-88.5]],
        [[1038,-47.5],[1037,-41.6]],
        [[1018,225],[1000,234],[978,247]],
        [[962,335],[962,346]],
      ]},
      {label:"四つの小窓と控壁を持つ北西の穀倉",parts:granary(),at:[[962,291,1.5,heading]]},
    ];
  }

  function buildCourtEdges() {
    const stoneColors = ["tan","ash","tan","tea","clay","tan","wood","iv"];
    const scale = 1.42;
    const [northCorner,northElbow,northPass,northMiddle,northLate,northWest] = northWall;
    const [southCorner,southElbow,southMiddle,southLate,southWest] = southWall;
    const [eastU,eastV] = [-34,-228];
    const eastGateSouth = [-34,-246];
    const atU = (a,b,u) => [u,a[1]+(u-a[0])*(b[1]-a[1])/(b[0]-a[0])];
    const northPassEast = atU(northElbow,northPass,137);
    const northPassWest = atU(northPass,northMiddle,164);
    const southeastGate = atU(southCorner,southElbow,204);
    const southeastGateEast = atU(southCorner,southElbow,181);
    const southeastGateWest = atU(southCorner,southElbow,227);
    const southTangent = Math.atan2(southElbow[1]-southCorner[1],southElbow[0]-southCorner[0])*180/Math.PI;

    function masonryFace(y,w,h,seed) {
      return seq(Math.floor(h/2.65),1.35,2.65).flatMap((z,row)=>
        seq(Math.floor(w/2),-w+1.8+(row%2)*1.31,4.12).filter(x=>x<w-1.55).map((x,i)=>
          box(x,y,z+((i+row+seed)%3-1)*.2,1.23+(i*3+row+seed)%4*.17,.62,.62+(i+row)%3*.13,
            stoneColors[(i*3+row+seed)%stoneColors.length])));
    }

    function doorway(x,y,w,h,face=1) {
      return [
        box(x,y,h/2,w+.5,.75,h/2,"deep"),
        box(x,y+face*.54,h/2-.12,w-.35,.49,h/2-.41,"wood"),
        ...[-.44,.16,.61].map(t=>box(x+w*t,y+face*1.05,h/2,.21,.43,h/2-.53,"tea")),
        box(x,y+face*.44,h+.23,w+.63,.94,.51,"wood"),
        box(x,y+face*.73,.37,w+.79,1.22,.37,"ash"),
      ];
    }

    function smallWindow(x,y,h,w) {
      return [box(x,y,h,w+.36,.6,1.23,"ash"),box(x,y+Math.sign(y)*.52,h,w,.57,.79,"deep")];
    }

    const profiles = {
      wall:{name:"石を積んだ囲壁",h:8.1,depth:7,side:"tan",roof:"tan"},
      link:{name:"住居をつなぐ控え壁",h:9.6,depth:13,side:"tan",roof:"tan"},
      living:{name:"板戸の居室",h:12.9,depth:24,side:"tan",roof:"wood",doors:[-.52,.53]},
      kitchen:{name:"煙突のある台所と居室",h:11.65,depth:23,side:"tan",roof:"tan",doors:[-.68,.42],chimney:true},
      storage:{name:"低い収納室",h:10.2,depth:17.5,side:"tan",roof:"tea",doors:[-.23]},
      guard:{name:"北の兵士詰所",h:14.6,depth:29.3,side:"tan",roof:"tan",doors:[-.48,.46],guard:true},
      residence:{name:"北西のカサ・レアル",h:12.55,depth:26.1,side:"tan",roof:"wood",doors:[-.52,.52]},
      eastRoom:{name:"東門脇の低い居室",h:8.7,depth:19,side:"tan",roof:"wood",doors:[.15]},
    };

    function bayModel(w,d,type,seed) {
      const {h,side,roof,doors,chimney,guard}=profiles[type];
      const jambs=[
        box(0,0,.54,w,d,.54,"tea"),box(0,0,h/2,w,d,h/2,side),
        ...masonryFace(-d-.11,w,h,seed),...masonryFace(d+.11,w,h,seed+3),
        box(0,0,h+.11,w+.13,d+.18,.75,roof),
        box(0,-d+.31,h+.43,w+.21,.67,.55,side),
      ];
      if (!doors) return jambs;
      return [
        ...jambs,
        box(0,d-.29,h-.22,w,.54,.57,side),
        ...doors.flatMap((t,i)=>doorway(w*t,d+.36,guard?2.46:i%2?1.88:2.19,guard?7.1:6.42)),
        ...[[-.79,3.5],[.15,5.08],[.83,4.45]].slice(0,guard?3:2).flatMap(([t,z],i)=>
          smallWindow(w*t,-d-.27,z+(guard?1.86:0),i===0?.88:1.06)),
        ...seq(Math.floor(w/2.82)+1,-w+1.5,5.25).filter(x=>x<w-1.5).map(x=>
          rod([x,d-.23,h-1.2],[x,d+1.24,h-1.2],.42,"wood")),
        ...(chimney?[
          box(w*.59,-d*.28,h+1.52,1.21,1.24,1.82,"tan"),
          box(w*.59,-d*.28,h+3.13,1.43,1.41,.40,"ash"),
        ]:[]),
        ...(guard?[
          ...[-1,1].map(sign=>box(sign*(w-2.47),d+.47,3.89,1.11,1.75,3.89,"ash")),
          box(0,d+.83,6.9,1.25,.54,1.07,"ink"),
        ]:[]),
      ];
    }

    // 屋根と背壁は隣の区画に接し、板戸と梁端は共用の広場へ向く。
    function row(side,a,b,types) {
      const weights=[.92,1.13,.94,1.20,.81,1.06];
      const total=types.reduce((sum,_,i)=>sum+weights[i],0);
      const du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv);
      const tangent=Math.atan2(dv,du)*180/Math.PI;
      let offset=0;
      return types.map((type,i)=>{
        const share=weights[i]/total,middle=offset+share/2;
        offset+=share;
        const room=profiles[type],half=room.depth/2;
        const u=a[0]+du*middle-side*dv/length*half;
        const v=a[1]+dv*middle+side*du/length*half;
        const width=(length*share+1.94)/(2*scale);
        return {label:`${side<0?"北の囲壁":"南東・南の囲壁"}・${room.name} ${a[0]}-${i+1}`,
          parts:bayModel(width,half/scale,type,i+Math.abs(Math.round(a[0]))%7),surface:true,
          at:[[u,v,scale,heading+tangent+side*90]]};
      });
    }

    function shallowGate(w,h,shoulderDrop=0) {
      const rise=h*.36,spring=h*.49,clear=w*.60;
      const baseTop=h-shoulderDrop;
      const crest=shoulderDrop?seq(11,-w*10/11,2*w/11).flatMap(x=>{
        const height=h-shoulderDrop*Math.abs(x/w)**.84;
        return [
          box(x,0,(height+baseTop)/2,w/11+.08,3.7,(height-baseTop)/2+.12,"tan"),
          box(x,0,height,w/11+.09,3.92,.55,"tan"),
        ];
      }):[box(0,0,h+.21,w,4.0,.73,"tan")];
      return [
        box(0,0,baseTop/2,w,3.7,baseTop/2,"tan"),
        ...masonryFace(3.72,w,baseTop,4),...masonryFace(-3.72,w,baseTop,2),
        ...crest,
        ...[-1,1].flatMap(s=>[
          box(s*(clear+1.02),0,.63,1.1,4.02,.63,"tea"),
          ...seq(11,0,Math.PI/10).map(t=>ell((clear+.72)*Math.cos(t),s*3.83,
            spring+(rise+.94)*Math.sin(t),1.07,.64,.94,"tan")),
          box(s*(clear+1.33),-5.82,spring*.57,.55,2.68,spring*.57,"wood"),
          rod([s*(clear+1.31),-7.66,1.3],[s*(clear+1.31),-3.32,spring],.47,"tea"),
        ]),
        box(0,0,spring/2,clear,10,spring/2+.24,"void"),
        ell(0,0,spring,clear,11,rise,"void"),
      ];
    }

    const bastion = [
      cone(0,0,0,1.5,11.96,11.56,"tea"),
      cone(0,0,1.2,10.65,11.46,11.24,"tan"),
      cone(0,0,11.15,1.23,11.72,11.67,"tan"),
      cone(0,0,12.2,1.02,11.47,11.46,"tan"),
      cone(0,0,12.11,1.19,9.37,9.18,"void"),
      ...seq(4,2.11,2.71).flatMap((z,i)=>seq(21).map(j=>{
        const a=(j+i*.52)*Math.PI*2/21, r=11.22+(i%2)*.06;
        return ell(r*Math.cos(a),r*Math.sin(a),z+(j%3-1)*.22,1.16,1.17,.75+(i+j)%3*.13,
          stoneColors[(i+j*3)%stoneColors.length]);
      })),
      ...[-135,-77,-16,49,122].map(degrees=>{
        const t=degrees*Math.PI/180;
        return ell(11.3*Math.sin(t),11.3*Math.cos(t),8.14,.84,.84,1.44,"deep");
      }),
    ];

    const northEndRoom = [
      box(0,1.06,4.58,6.83,11.1,4.58,"tan"),box(-.44,-2.15,3.96,12.1,4.4,3.96,"tan"),
      box(0,-10.41,3.62,4.36,3.2,3.62,"tan"),
      box(0,1.06,9.18,7.06,11.23,.79,"tan"),box(-.44,-2.15,8.05,12.28,4.57,.73,"wood"),
      box(0,-10.41,7.36,4.48,3.32,.72,"tan"),
      ...masonryFace(-6.58,11.6,7.67,6),...masonryFace(12.12,6.74,9.02,7),
      ...doorway(-1.04,-13.47,1.65,5.85,-1),
      box(-12.91,-2.05,4.77,.67,1.27,1.2,"deep"),box(12.02,-2.41,4.93,.72,1.24,1.13,"deep"),
    ];

    const arbor = [
      ...[-14,-4.5,6.2,15.1].flatMap(x=>[-4.1,4.1].flatMap(y=>[
        box(x,y,.92,1.02,1.04,.92,"tan"),rod([x,y,1.0],[x,y,8.6],.72,"tea"),
      ])),
      ...[-4.33,4.30].map(y=>rod([-16,y,8.67],[17,y,8.67],.79,"wood")),
      ...seq(10,-14.9,3.36).map(x=>rod([x,-5.79,9.29],[x,5.16,9.29],.49,"wood")),
      ell(-10.28,1.95,9.4,5.8,3.48,1.72,"moss"),ell(-4.7,-1.46,10.58,5.6,3.21,1.95,"moss"),
      ell(3.43,3.06,9.66,4.89,2.38,1.48,"moss"),ell(11.4,-1.95,9.7,4.06,3.83,1.45,"moss"),
    ];

    function stoneWell(square) {
      const lip=square?[box(0,0,1.29,4.52,3.8,1.29,"tan"),box(0,0,2.55,4.62,3.9,.55,"ash")]:[
        cone(0,0,0,2.71,4.31,4.45,"tan"),cone(0,0,2.34,.87,4.64,4.54,"ash"),
        ...seq(10,0,Math.PI/5).map(t=>ell(3.92*Math.cos(t),3.92*Math.sin(t),1.52,.8,.78,.71,"tea")),
      ];
      return [
        ...lip, ell(0,0,3.06,3.04,2.9,.38,"deep"),
        ...[-3.8,3.8].flatMap(x=>[box(x,.24,3.9,.93,1.37,3.9,"tan"),box(x,.24,7.83,1.18,1.52,.55,"ash")]),
        rod([-4.98,.25,8.61],[4.98,.25,8.61],.65,"wood"),
        rod([.41,.25,8.73],[.41,.25,5.18],.35,"tea"),
        ...seq(4,-1.95,1.25).map(x=>rod([x,-2.25,3.21],[x,2.25,3.21],.26,"wood")),
      ];
    }

    const horno = [
      box(0,0,.81,5.32,4.58,.81,"tea"),
      ell(0,-.22,1.76,5.05,4.51,4.26,"tan"),
      ...seq(12).map(i=>{
        const a=i*Math.PI/6;
        return ell(4.4*Math.cos(a),4.04*Math.sin(a),1.21+(i%3)*.69,.89,.82,.66,stoneColors[i%8]);
      }),
      ell(0,3.87,2.06,2.37,.94,2.26,"ash"),ell(0,4.85,1.69,1.52,1.0,1.72,"deep"),
      box(.41,-2.01,5.55,1.58,1.45,2.47,"tan"),
      box(.4,-2.01,8.12,1.77,1.63,.56,"ash"),
      ell(.41,-2.03,8.66,.87,.87,.24,"deep"),
    ];

    const spreadingOak = [
      rod([0,0,0],[1.65,-.33,12.9],1.79,"wood"),
      rod([.73,.15,5.9],[-10.3,1.31,13.3],1.26,"tea"),
      rod([.38,.5,7.1],[11,-1.4,19.8],1.37,"wood"),
      rod([-8.2,1.13,11.8],[-14.2,7.23,15.8],.97,"tea"),
      rod([4.88,-.21,12.3],[3.47,-12.2,18],.84,"wood"),
      rod([.75,.02,10.6],[4.12,9.62,18.8],1.05,"wood"),
      ell(-13.4,3.13,17.5,11.4,8.7,4.7,"moss"),ell(-7.3,9,19,9.81,7.9,5.13,"moss"),
      ell(-4.58,-6.17,22.4,9.74,7.8,5.57,"moss"),ell(12.8,-2.67,22.3,13.2,8.3,6.05,"moss"),
      ell(2.3,4.44,25.65,11.8,8.75,5.33,"moss"),ell(9.48,-7.89,19.3,9.91,8.14,4.16,"moss"),
      ell(-11.73,5.35,21.32,5.17,4.27,3.3,"lime"),ell(4.64,4.4,29.12,6.22,5.21,2.55,"lime"),
    ];
    const lowOak = [
      rod([0,0,0],[-1.92,1.2,7.1],1.62,"tea"),
      rod([-1.15,.5,3.16],[-11.66,4.14,10.95],1.32,"wood"),
      rod([-1.29,.28,3.94],[9.46,-1.64,11.95],1.21,"wood"),
      rod([-1.12,1.07,4.4],[2.47,9.67,13.88],.99,"tea"),
      rod([-.6,0,5.09],[-6.85,-7.74,14.32],.89,"wood"),
      ell(-12.04,4.5,13.25,9.31,7.9,4.02,"moss"),ell(9.82,-2.57,15.31,12.69,8.32,5.44,"moss"),
      ell(-6.95,-6.07,16.84,9.31,7.78,5.7,"moss"),ell(.65,8.39,16.75,9.64,7.94,5.38,"moss"),
      ell(-6.93,-.37,20.1,7.59,6.65,4.18,"moss"),ell(5.38,4.3,21.03,6.03,4.62,2.3,"lime"),
    ];
    const youngOak = [
      rod([0,0,0],[1.12,-.24,15.4],1.38,"tea"),
      rod([.15,.03,4.0],[-5.5,2.3,17.65],.99,"wood"),
      rod([.44,-.53,7.14],[5.88,-5.05,19.92],.87,"wood"),
      ell(-5.55,2.27,20.24,7.41,6.86,5.48,"moss"),
      ell(4.14,-4.14,23.85,8.47,7.64,5.98,"moss"),ell(2.78,3.85,25.63,8.13,6.87,5.46,"moss"),
      ell(2.0,1.7,29.7,5.15,5.17,2.86,"lime"),
    ];
    const scrub = [
      rod([0,0,0],[1.24,1.2,4.92],.94,"tea"),rod([0,0,1.05],[-3.99,1.4,4.12],.65,"wood"),
      ell(-4.01,1.39,3.93,4.95,3.72,2.92,"moss"),ell(4.55,-1.95,4.23,5.32,4.29,3.42,"moss"),
      ell(-.65,2.41,5.98,5.13,4.18,2.32,"moss"),ell(2.51,1.68,7.05,3.15,2.83,1.86,"lime"),
    ];
    const pricklyPear = [
      ell(.1,0,1.37,2.35,1.21,1.37,"moss"),ell(-1.95,.46,3.11,2.18,1.19,2.64,"moss"),
      ell(2.25,.05,3.76,1.58,1.09,2.76,"moss"),ell(3.87,-.13,5.43,1.16,.89,1.94,"lime"),
      ell(-3.71,.62,4.91,1.48,1.07,1.59,"moss"),ell(.08,-.68,6.29,1.41,1.03,2.08,"lime"),
      ell(-1.65,-.36,6.59,.56,.55,.71,"clay"),
    ];
    const yuccaPlants = [
      box(0,0,.51,1.02,1.01,.51,"tea"),
      ...seq(13).map(i=>{
        const t=i*2.39996,r=4.44+(i%3)*.73;
        return rod([0,0,1.23],[r*Math.cos(t),r*Math.sin(t),3.42+(i%4)*1.23],.61,i%3?"moss":"lime");
      }),
      rod([0,0,1.3],[.36,.15,10.88],.53,"wood"),ell(.36,.15,10.46,1.07,.90,2.03,"iv"),
    ];

    return [
      ...row(-1,[-118,156],[-128,201],["link"]),
      ...row(-1,[-128,201],northCorner,["wall"]),
      ...row(-1,northCorner,northElbow,["living","link"]),
      ...row(-1,northElbow,northPassEast,["storage","guard","guard","link"]),
      ...row(-1,northPassWest,northMiddle,["link","living","kitchen","storage","living"]),
      ...row(-1,northMiddle,northLate,["living","kitchen","link","living","storage"]),
      ...row(-1,northLate,atU(northLate,northWest,909),["link","kitchen","residence","residence"]),
      ...row(-1,atU(northLate,northWest,909),northWest,["wall"]),
      ...row(1,eastGateSouth,[46,-292],["wall","eastRoom"]),
      ...row(1,[46,-292],southCorner,["eastRoom","link"]),
      ...row(1,southCorner,southeastGateEast,["storage"]),
      ...row(1,southeastGateWest,southElbow,["living","kitchen"]),
      ...row(1,southElbow,southMiddle,["living","kitchen","storage","living","link"]),
      ...row(1,southMiddle,southLate,["storage","kitchen","living"]),
      ...row(1,southLate,southWest,["living","storage","kitchen","link"]),
      {label:"北囲壁東端の十字に張り出す平屋",parts:northEndRoom,at:[[-118,149,1.35,heading+102]]},
      {label:"カサ・レアルの広場側のブドウ棚",parts:arbor,at:[[827,312,1.4,heading-90]]},
      {label:"東門の低い石アーチ",parts:shallowGate(17.55,12.85,5.1),at:[[eastU,eastV,1.04,heading]]},
      {label:"南東門の低い石アーチ",parts:shallowGate(19.94,16.6),at:[
        [...southeastGate,1.19,heading+90+southTangent],
      ]},
      {label:"南東隅の丸い石造稜堡",parts:bastion,at:[[southCorner[0]+2,southCorner[1]-3,1.45,heading]]},
      {label:"南井戸と西井戸の石積みと梁",parts:stoneWell(false),at:[[718,-218,1.32,heading],[974,119,1.25,heading+90]]},
      {label:"東門内の角形の石井戸",parts:stoneWell(true),at:[[106,-244,1.28,heading+67]]},
      {label:"住居の調理場の石積みの炉",parts:horno,at:[
        [257,257,1.23,heading-90],[517,278,1.12,heading-90],[777,293,1.22,heading-90],
        [350,-238,1.23,heading+90],[643,-216,1.27,heading+90],[970,193,1.19,heading+180],
      ]},
      {label:"広く枝を伸ばすライブオーク",parts:spreadingOak,at:[
        [275,420,1.47,14],[402,383,1.37,27],[722,416,1.53,31],[846,397,1.41,128],
        [385,-365,1.46,73],[630,-346,1.23,112],[905,-341,1.42,22],[1090,-290,1.36,100],
      ]},
      {label:"低く幹の分かれたライブオーク",parts:lowOak,at:[
        [240,396,1.31,79],[321,405,1.25,101],[744,448,1.47,20],[951,404,1.12,115],
        [206,262,.88,106],[587,271,.98,25],[332,-360,1.26,46],
        [634,-373,1.15,20],[773,-318,1.11,124],[922,-367,1.21,83],
      ]},
      {label:"草地に離れて立つ細いライブオーク",parts:youngOak,at:[
        [297,449,1.18,36],[523,416,1.38,116],[685,407,.98,86],[768,425,1.1,12],
        [254,-363,1.05,113],[405,-385,1.11,25],[531,-332,1.16,29],[930,-316,.93,46],
        [1052,-317,1.17,68],[1142,-210,1.23,47],
      ]},
      {label:"囲壁の外の低木の群落",parts:scrub,at:[
        [169,381,1.14,42],[183,391,1.56,74],[211,406,1.23,115],[263,458,1.49,20],[304,460,.81,34],
        [393,447,1.16,63],[417,450,1.31,14],[516,373,.93,78],[525,380,.76,116],[548,404,1.46,70],
        [665,448,1.42,53],[687,456,1.13,81],[774,464,1.28,27],[785,451,1.45,80],[848,432,1.08,109],
        [944,433,1.43,84],[973,416,1.31,73],[247,-389,1.29,61],[274,-382,1.6,73],[291,-367,.93,87],
        [429,-358,1.07,109],[452,-373,1.45,94],[578,-380,1.51,71],[604,-389,1.17,81],
        [804,-335,1.14,79],[817,-349,1.36,14],[1118,-325,1.36,92],
      ]},
      {label:"外の草むらのウチワサボテン",parts:pricklyPear,at:[
        [182,370,1.3,93],[191,376,1.04,142],[264,432,1.26,31],[369,365,1.17,61],[389,363,1.51,84],
        [539,387,1.18,21],[714,452,1.22,84],[803,392,1.4,119],[927,398,1.13,78],
        [242,-376,1.17,39],[362,-356,1.28,93],[581,-361,1.37,107],[598,-354,.94,85],
        [829,-328,1.34,48],[1011,-310,1.22,43],
      ]},
      {label:"石壁の端にまとまるユッカ",parts:yuccaPlants,at:[
        [235,262,.94,54],[276,253,1.09,91],[293,254,.86,126],[510,265,.98,22],[802,284,1.1,36],
        [828,291,1.15,35],[839,285,.88,97],[284,-250,.92,12],[393,-235,1.07,90],
        [743,-221,.94,100],[750,-226,.77,112],[860,-217,1.15,61],
      ]},
    ];
  }

  const props = [
    ...mill.props,
    ...buildWestWing().map(({at,runs,...model})=>at ? {...model,at:at.map(view)} : {...model,runs:runs.map(path=>path.map(view))}),
    ...buildCourtEdges().map(({at,...model})=>({...model,at:at.map(view)})),
    prop("屋根を失った修道院の二層アーチ",convento,[[-7,-157,1.85,heading]]),
    run("教会の奥から修道院へ続く石壁",adobeWall,22,[[[-19,-43],[-18,-77],[-11,-111]]]),
    run("工房跡の石積み",foundation,22,[[[258,-223],[315,-217],[327,-242]],[[539,-218],[567,-220],[576,-246]],
      [[664,-219],[698,-219],[705,-233]],[[36,-245],[58,-247],[64,-252]]]),
    prop("回廊南庭の生け垣",hedge,[[19,-262,.8,heading],[29,-264,.88,heading],[42,-264,.91,heading],
      [54,-262,.78,heading],[65,-260,.85,heading],[73,-255,.80,heading]]),
  ];

  registerRegionalField({
    country:"usa",id:48,key:"texas",place:"テキサス州",name:"ミッション・サン・ホセ",
    site:"テキサス州サンアントニオ、ミッション・サン・ホセ",landmark:"ミッション・サン・ホセ教会の西玄関",
    description:"サンアントニオのミッション・サン・ホセ。石彫りの西玄関から草の広場に出ると、西門へ園路が延びる。囲壁に平屋が並び、北西には控壁のある穀倉、南東には丸い稜堡がある。教会の奥には二層のアーチを残す回廊が立ち、北壁の外には製粉所へ続く石張りの水路が残る。戦場では西玄関前の広場を広げ、建物の間隔を一画面に合わせた。",
    sources:[
      ["国立公園局・ミッションの案内と敷地図","https://www.nps.gov/saan/planyourvisit/sanjose.htm"],
      ["国立公園局・西門越しに見る教会","https://www.nps.gov/media/photo/gallery-item.htm?gid=CE6C2F07-155D-451F-67E3039B09234BB1&id=ce6f396c-155d-451f-674e-f83d0669acd4"],
      ["国立公園局・教会、穀倉と回廊の現況写真","https://www.nps.gov/articles/000/then-now.htm"],
      ["連邦議会図書館・教会西面と北面の写真","https://cdn.loc.gov/service/pnp/habshaer/tx/tx0000/tx0025/photos/155534pv.jpg"],
      ["連邦議会図書館・西玄関の建築調査","https://tile.loc.gov/storage-services/master/pnp/habshaer/tx/tx0000/tx0025/data/tx0025data.pdf#page=3"],
      ["国家歴史登録・教会、穀倉、囲壁、四門","https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/78003147.pdf#page=34"],
      ["世界遺産推薦書・ミッションの敷地図","https://whc.unesco.org/uploads/nominations/1466.pdf#page=68"],
      ...mill.sources,
    ],
    terrain,props,fort:church,fortScale,
    build(art,kit) {
      const field=buildJapanField(art,kit,this), {renderer}=kit;
      const volume=renderer.sculpt(church.join(";")), canvas=document.createElement("canvas"), colors=[0];
      for(const [material,tones] of Object.entries(churchColors)) {
        const top=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,material)).data);
        tones.forEach((hex,i)=>{
          const rgb=Number.parseInt(hex.slice(1),16);
          colors[top-2+i]=(0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
        });
      }
      renderer.drawStack(canvas,{...volume,pixelColors:colors},heading);
      field.drawEnemyFort=(ctx,x,y,scale)=>{
        const size=scale*fortScale;
        ctx.drawImage(canvas,Math.round(x+(doorY*sin-volume.frameHalf)*size),
          Math.round(y-(doorY*cos*pitch+volume.floor)*size),Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return field;
    },
  });
})();
