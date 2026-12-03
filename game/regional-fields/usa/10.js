"use strict";

(() => {
  const heading=battleArt.camera.heading;
  const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const screen=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area=(material,points,level=35,edge=4)=>({shape:"area",material,level,edge,points:points.map(screen)});
  const line=(material,points,width,level=35,edge=3)=>({shape:"line",material,width,level,edge,points:points.map(screen)});
  const scenery=(label,parts,points)=>({label,parts,at:points.map(screen)});
  const garden=([u,v,...rest])=>[u+70,v-7,...rest];
  const gardenRect=(material,u0,u1,v0,v1,level,edge=.4)=>
    area(material,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(garden),level,edge);
  const block=(x,y,z,w,d,h,mat)=>`b ${x} ${y} ${z} ${w} ${d} ${h} .09 ${mat}`;
  const oval=(x,y,z,w,d,h,mat)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const limb=(x,y,z,ex,ey,ez,r,mat)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${mat}`;

  function roof(x,y,z,w,d,rise,mat="wood") {
    const dx=w>=d?.52:(w-1.6)/rise, dy=w>=d?(d-1.6)/rise:.52;
    return [block(x,y,z,w+.65,d+.7,.58,"iv"),...Array.from({length:rise},(_,i)=>
      block(x,y,z+i+1,w-i*dx,d-i*dy,.52,i===rise-1?"deep":mat))];
  }

  function sash(x,y,z,side=false) {
    const pane=(across,offset,height,w,d,h,mat)=>side
      ? block(x-offset,y+across,height,d,w,h,mat)
      : block(x+across,y+offset,height,w,d,h,mat);
    return [pane(0,.47,z,2.64,.74,2.37,"ash"),
      pane(-2.11,.95,z,.65,1.04,1.94,"wood"),pane(2.11,.95,z,.65,1.04,1.94,"wood"),
      pane(0,1.0,z,1.43,1.09,2.25,"iv"),pane(0,1.49,z,1.14,1.16,1.64,"deep"),
      pane(0,1.9,z,.21,.68,1.42,"steel"),pane(0,1.19,z-2.07,1.78,.95,.36,"iv")];
  }

  function dormer(x,y,z) {
    return [block(x,y,z,1.48,1.7,1.74,"iv"),block(x,y+1.6,z+.1,.71,.83,1.2,"deep"),
      block(x,y,z+1.9,1.65,1.77,.6,"deep"),block(x,y,z+2.81,.93,1.77,.51,"wood")];
  }

  function wing(x,y,w,d,h,front,side,rise) {
    return [block(x,y,1,w+.22,d+.11,1,"tan"),block(x,y,h/2+1,w,d,h/2,"iv"),
      block(x,y,9,w+.15,d+.15,.48,"ash"),block(x,y,h+1,w+.7,d+.6,.53,"ash"),...roof(x,y,h+2,w,d,rise),
      ...front.flatMap(dx=>[5,12,19].filter(z=>z+2<h).flatMap(z=>sash(x+dx,y+d,z))),
      ...side.flatMap(dy=>[5,12,19].filter(z=>z+2<h).flatMap(z=>sash(x-w,y+dy,z,true)))];
  }

  function chimney(x,y,z) {
    return [block(x,y,z,1.75,1.35,4,"clay"),block(x,y,z+3.7,2.12,1.7,.5,"tan"),
      block(x,y,z+4.35,1.38,1.05,.53,"deep")];
  }

  const fort=[
    ...wing(0,-16,14,11,23,[-10,-4,3,10],[-7,0,7],8),
    ...wing(22,-17,11,9,18,[-6,0,6],[],6),
    ...wing(-19,-20,8,12,18,[-4,3],[-8,-2,5],6),
    ...[-9,-3,5,11].flatMap(x=>dormer(x,-8,28)),
    ...[17,23,29].flatMap(x=>dormer(x,-11,23)),...[-22,-16].flatMap(x=>dormer(x,-11,23)),
    ...chimney(-10,-19,29),...chimney(9,-15,28.5),...chimney(29,-16,22.5),...chimney(-23,-22,25),
    block(-3,-16,33,5.6,.52,.52,"deep"),...[-8,-5,-2,1,3].map(x=>block(x,-16,32.85,.34,.51,1.05,"deep")),
    // 南側のガラス張りの張り出しは、本館の窓列より低い。
    block(-25,-10,4.8,9,7.5,4.8,"steel"),block(-25,-10,1,9.45,7.85,1,"tan"),
    block(-25,-10,10.2,9.6,8.02,.69,"iv"),block(-25,-10,11.1,9.35,7.8,.61,"ash"),
    ...[-32,-28,-24,-20,-16].flatMap(x=>[block(x,-2.4,6.1,1.1,.81,3.85,"deep"),block(x-2,-2.18,6,.51,.93,4.3,"iv")]),
    ...[-15,-11,-7,-3].flatMap(y=>[block(-34,y,6,1.08,1.35,3.9,"deep"),block(-34.6,y-2,6,.67,.52,4.27,"iv")]),
    block(-25,-2.28,7.09,9,.73,.55,"steel"),block(-34.51,-10,7.14,.78,7.5,.55,"steel"),
    // 中央の石造玄関。床と左右の柱の前面を敷居より奥に置く。
    block(0,-4.45,3.5,2.48,.73,3.22,"tan"),block(0,-3.83,3.55,1.7,.49,2.6,"ink"),
    oval(0,-3.82,6.12,1.67,.49,1.24,"ink"),block(0,-3.22,3.45,.24,.36,2.63,"ash"),
    block(0,-2.3,.48,5.5,1.9,.52,"tan"),block(0,-.95,.15,5.6,.88,.35,"iv"),
    ...[-4.5,4.5].flatMap(x=>[block(x,-1.93,3.69,.7,.79,3.5,"iv"),block(x,-1.93,7.08,.95,1,.41,"ash")]),
    block(0,-3.35,7.84,5.78,2.86,.52,"iv"),
    ...Array.from({length:3},(_,i)=>block(0,-3.28,8.55+i*.85,5.95-i*1.64,2.73,.51,"wood")),
  ];

  const drive=[[18,0],[76,0],[127,12],[192,23],[262,10],[355,-37],[430,-69],[503,-73],
    [571,-49],[645,-7],[720,30],[793,33],[857,20],[925,0],[999,19],[1094,55],[1220,84]];
  const gladePath=[[109,45],[129,120],[130,194],[152,262],[194,302],[264,333],[346,343],
    [418,325],[493,291],[564,276],[632,297],[705,345],[776,371],[853,372],
    [925,345],[1018,306],[1111,288],[1210,301]];
  const terraceApproach=[[76,0,35],[79,-39,35],[88,-76,35],[98,-111,35],[117,-149,35],
    [130,-189,35],[149,-220,42],[158,-250,49],[173,-273,52.5],[190,-285,56],[212,-285,59.5]];
  const woodPath=[[130,-288,59.5],[110,-301,59.5],[108,-326,59.5],[118,-348,59.5],[151,-355,56],
    [194,-375,49],[244,-397,35],[306,-396,28],
    [364,-386,24.5],[433,-387,24.5],[494,-389,24.5],[567,-382,28],[606,-342,28],
    [659,-357,28],[716,-406,31.5],[786,-423,35],[872,-420,35],[967,-389,35],
    [1054,-364,35],[1240,-351,35]].map(garden);
  const lowerWalk=[[453,-203,24.5],[513,-203,24.5],[550,-206,24.5],[575,-233,24.5],
    [583,-275,28],[591,-312,28],[606,-342,28]].map(garden);

  function slopingWalk(points,mat,width,edge) {
    return points.slice(1).flatMap(([u,v,z],i)=>{
      const [a,b,h]=points[i];
      const count=Math.max(1,Math.ceil(Math.abs(z-h)/3.5));
      const at=t=>[a+(u-a)*t,b+(v-b)*t];
      return Array.from({length:count},(_,j)=>line(mat,[at(j/count),at((j+1)/count)],width,h+(z-h)*(j+.5)/count,edge));
    });
  }

  const stairAxis=-278;
  // 上の踊り場から池の舗装まで、踏面と石壁が同じ断面を共有する。
  const stairSections=[
    [140,164,59.5,26],
    ...Array.from({length:5},(_,i)=>[164+i*10,174+i*10,56-i*3.5,24-i*.4]),
    [214,237,42,24],
    ...Array.from({length:5},(_,i)=>[237+i*14,251+i*14,38.5-i*3.5,24+i*1.15]),
    [307,335,24.5,31],
  ];
  const stairs=stairSections.flatMap(([from,to,level,halfWidth],i)=>{
    const left=stairAxis-halfWidth, right=stairAxis+halfWidth;
    const sections=[gardenRect("stairPaving",from-.3,to+.3,left,right,level)];
    if(i===0 || i===stairSections.length-1) return sections;
    if(i!==6) sections.push(gardenRect("treadPaving",to-4.5,to+.3,left,right,level));
    for(const side of [-1,1]) {
      const v=(side<0?left:right)+side*4.75, wall=level+(i<7?10.5:7);
      sections.push(gardenRect("wallRock",from-.4,to+.4,v-6.2,v+6.2,wall-1.5),
        gardenRect("copingPaving",from-.4,to+.4,v-4,v+4,wall));
    }
    return sections;
  });
  const forecourt=[[55,-10],[62,19],[115,21],[139,-12],[146,-62],[162,-112],
    [170,-174],[166,-215],[148,-227],[111,-222],[87,-197],[80,-148],[65,-97],[55,-57]];
  const upperCourt=[[82,-320],[111,-348],[163,-347],[167,-211],[117,-211],[91,-224],[80,-256]];
  const middleTerrace=[[141,-243],[158,-222],[190,-209],[223,-214],[245,-233],
    [239,-315],[216,-356],[182,-357],[154,-341],[146,-311]];
  const lowerGarden=[[216,-331],[241,-358],[277,-377],[329,-388],[404,-401],
    [515,-396],[565,-382],[602,-350],[601,-267],[576,-229],[551,-205],
    [423,-207],[330,-212],[298,-218],[248,-219],[226,-237]];
  const formalBeds=[
    [125,161,-333,-305,59.5],
    [113,155,-254,-226,59.5],
    [102,151,-220,-197,49],
  ];
  const beds=formalBeds.flatMap(([u0,u1,v0,v1,level])=>[
    gardenRect("wallRock",u0,u1,v0,v1,level+3.5),
    gardenRect("copingPaving",u0+.6,u1-.6,v0+.6,v1-.6,level+3.5),
    gardenRect("parterreGrass",u0+6,u1-6,v0+6,v1-6,level),
  ]);
  const nearWood=[[42,290],[94,271],[152,255],[210,269],[278,288],[323,300],[393,286],
    [481,246],[574,238],[640,249],[708,284],[766,322],[843,319],[927,304],[990,274],
    [1080,252],[1190,253],[1490,344],[1400,800],[-310,785],[-230,529],[-136,339],[-61,297]];
  const farWood=[[197,-492],[305,-469],[448,-415],[542,-406],[608,-423],[675,-447],
    [749,-472],[814,-457],[906,-418],[1003,-382],[1098,-380],[1240,-412],[1450,-470],
    [1430,-850],[83,-897]];
  const upperBeds=[[[116,-365],[143,-368],[167,-356],[186,-348],[199,-344]],
    [[163,-222],[180,-217],[197,-220],[215,-222],[234,-237]],
    [[227,-329],[252,-336],[279,-345],[304,-354],[327,-362]],
    [[238,-238],[253,-232],[272,-228],[295,-225],[320,-215]],
    [[555,-377],[583,-358],[604,-347],[619,-329]],
    [[570,-215],[588,-222],[599,-252],[617,-277]]].map(points=>points.map(garden));

  function plants(points,spacing,spread,seed,minSize,maxSize) {
    return points.slice(1).flatMap(([u,v],i)=>{
      const [a,b]=points[i], count=Math.ceil(Math.hypot(u-a,v-b)/spacing);
      return Array.from({length:count},(_,j)=>{
        const n=seed+i*37+j, t=(j+.4)/count;
        return [a+(u-a)*t+Math.cos(n*1.31)*spread,b+(v-b)*t+Math.sin(n*2.7)*spread,
          minSize+(maxSize-minSize)*(n*31%67)/66,Math.floor((n*83%360)/30)*30];
      });
    });
  }

  function tree(bark,leaves,light) {
    return [limb(0,0,0,-.5,1.7,18,1.53,bark),limb(0,0,4,3,-1,18,1.24,bark),
      limb(0,0,8,-6,4,20,.85,bark),limb(0,1,10,-1,-4,21,.85,bark),
      oval(-6,3,19,6.5,5.5,5.8,leaves),oval(5,-1,19,7.8,6.7,6.8,leaves),
      oval(1,-4,23,8.4,5.8,7.1,light),oval(-4,-1,25,6.4,5.5,5.1,leaves),
      oval(5,3,24,6.6,5.2,5.2,leaves),oval(1,1,28,6.1,5,4.6,light)];
  }

  function azalea(petal,shade) {
    return [limb(0,0,0,-2,1,4,.72,"wood"),oval(0,0,2.6,6,5.2,2.9,"moss"),
      oval(-3,0,4.5,4.1,3.2,2.35,shade),oval(3,1,4.3,4.2,3.55,2.45,petal),
      oval(-1,-2,5.65,3.7,3.25,2.1,petal),oval(3,-2,2.3,3.6,3.3,1.95,"moss"),
      oval(-4,2,4.45,2.2,2.2,1.65,petal)];
  }

  const fern=[limb(0,0,0,0,0,2,.51,"moss"),...Array.from({length:5},(_,i)=>{
    const r=i*Math.PI*2/5;
    return limb(0,0,1.15,Math.cos(r)*4.5,Math.sin(r)*4.5,3.4,.75,i%2?"moss":"lime");
  })];
  const bluebells=[limb(-2,0,0,-2,0,3.1,.4,"moss"),limb(2,1,0,2,1,3.8,.42,"moss"),
    oval(-2,.4,3.2,1.06,1.05,1.25,"lil"),oval(2,1.1,3.75,1.22,1.1,1.2,"sky"),
    oval(.1,-2,2.8,1.05,1,1.31,"lil"),oval(0,0,.61,3.95,2.9,.89,"moss")];
  const bathhouse=[block(0,0,4,7.5,6.5,4.1,"tan"),block(0,0,1,7.7,6.65,1,"ash"),
    ...roof(0,0,8.25,8,7.4,8,"deep"),block(0,6.54,2.65,2.4,.62,2.78,"ink"),
    oval(0,6.7,5.12,2.4,.54,2.27,"ink"),block(0,6.55,.31,2.62,.84,.32,"ash"),
    block(-7.63,0,4,.55,1.85,2.42,"iv"),block(-7.88,0,4,.54,1.34,1.86,"deep")];
  const planter=[block(0,0,.72,5.9,3.1,.86,"ash"),block(0,0,1.85,6.13,3.35,.54,"iv"),
    oval(-2,0,2.9,3.85,2.8,2,"moss"),oval(2,.3,3.68,3.7,2.8,2.4,"moss")];

  const foregroundGrove=[[54,328],[116,353],[185,388],[277,416],[352,426],[409,401],[467,362],
    [531,339],[603,344],[679,392],[746,423],[830,447],[934,432],[1021,404],[1121,380],[1250,401]];
  const gladeGrove=[[3,476],[84,484],[191,525],[291,508],[397,526],[484,508],[595,467],[706,501],
    [809,511],[930,513],[1056,468],[1167,492],[1300,485]];
  const longForest=[[283,-501],[398,-483],[496,-453],[587,-463],[683,-501],[793,-529],
    [897,-491],[1010,-448],[1112,-428],[1213,-433],[1350,-462]];
  const azaleaWalk=[
    [[145,289],[179,320],[218,343],[257,352],[289,369],[331,370],[369,376]],
    [[172,254],[199,274],[238,292],[275,302],[314,308],[349,314]],
    [[480,317],[525,311],[569,308],[603,320],[632,339],[662,349]],
    [[542,244],[574,246],[605,254],[638,263],[665,275],[702,296],[739,319]],
    [[771,408],[802,416],[835,410],[873,414],[904,398],[943,379],[970,356]],
    [[806,329],[849,329],[885,320],[913,309],[948,290],[982,281],[1014,276],[1051,256],[1091,252]],
    [[1059,341],[1097,332],[1133,340],[1163,346],[1205,362]],
  ];
  const bluebellGlades=[
    [[65,320],[114,323],[149,325],[185,337],[226,345]],
    [[358,359],[387,344],[414,339],[444,322],[475,313],[498,315]],
    [[649,311],[681,325],[713,348],[747,360],[780,376],[819,381]],
    [[919,377],[952,367],[983,345],[1013,331],[1046,320]],
    [[684,-357],[717,-370],[754,-378],[789,-400]],
  ];

  registerRegionalField({
    country:"usa",id:10,key:"delaware",place:"デラウェア州",name:"ウィンタートゥール邸と水鏡の庭",
    site:"デラウェア州ウィンタートゥール、ウィンタートゥール美術館・庭園・図書館",
    landmark:"ウィンタートゥール邸（旧デュポン邸）",
    description:"鎧戸と屋根窓が並ぶデュポン邸を出ると、石敷きの前庭から植栽を囲む段庭へ進める。石の大階段を下りきると、かつて一家が泳いだ長方形の水鏡が広がる。曲がる園路の先では、5月上旬のツツジとブルーベルが木立の下を彩る。公式庭園図と現地・歴史写真をもとに、邸宅から水鏡とツツジの森までの距離を縮め、戦場の向きに合わせた。",
    sources:[
      ["ウィンタートゥール公式庭園図","https://pressroom.winterthur.org/pdfs/Garden-Map_2025-02-02.pdf"],
      ["The Cultural Landscape Foundation・邸宅、段庭、大階段、水鏡の現地写真","https://www.tclf.org/winterthur-winterthur-delaware#page=12"],
      ["スミソニアン協会・1930年の大階段の写真記録","https://gardens.si.edu/collections/explore/ead_component/sova-aag-gca-ref6335"],
      ["ウィンタートゥール年報・春の邸宅外観","https://www.winterthur.org/wp-content/uploads/FY23-Year-in-Review.pdf#page=1"],
      ["ウィンタートゥール公式・庭園の歴史と邸宅の空撮","https://www.winterthur.org/history-of-the-garden/"],
      ["ウィンタートゥール所蔵・水鏡と浴室棟の写真（NEH掲載）","https://www.neh.gov/humanities/2008/novemberdecember/feature/winterthur"],
      ["ウィンタートゥール園芸部門・5月上旬のツツジ","https://www.winterthur.org/winterthur-azalea-prediction/"],
      ["ウィンタートゥール公式・ツツジとブルーベルの開花期","https://www.winterthur.org/major-plant-groupings/"],
    ],
    fortScale:2.74,fort,
    terrain:{
      type:"meadow",base:"land",path:"stone",horizon:-790,
      walkableMaterials:["ground","lawn","path","forecourtPaving"],
      colors:{sky:"#a6bec1",haze:"#759096",ground:"#73884d",lawn:"#819657",woodland:"#566748",
        forestFloor:"#58674c",bluebellGrass:"#5d687e",plantBed:"#4b633f",parterreGrass:"#375c43",path:"#a6a08a",
        forecourtPaving:"#b9b09b",stairPaving:"#988b7a",treadPaving:"#d2c6af",courtPaving:"#b0a38d",
        copingPaving:"#d1c4af",poolRimPaving:"#dbcfb8",wallRock:"#7b756b",rock:"#827660",
        pool:"#305961",shallowWater:"#507675"},
      forms:[["hill",515,-535,459,185,70,"forestFloor"],["hill",-120,655,588,158,45,"woodland"],
        ["hill",875,-354,258,190,31,"woodland"]],
      features:[
        area("lawn",[[-144,-95],[2,-161],[193,-156],[309,-127],[489,-158],[689,-145],
          [823,-114],[970,-90],[1202,-133],[1395,-104],[1450,154],[1120,192],[859,207],
          [633,191],[402,222],[194,182],[-28,152],[-136,93]],35,42),
        area("woodland",nearWood,31.5,30),area("woodland",farWood,49,39),
        area("forestFloor",[[211,344],[297,356],[421,349],[529,321],[627,324],[739,395],
          [868,406],[947,364],[1063,327],[1203,323],[1255,502],[1048,535],[785,555],[495,520],[247,477]],31.5,19),
        area("woodland",[[-206,218],[-111,173],[-34,112],[4,107],[22,181],[56,243],
          [96,283],[44,321],[-110,335],[-238,324]],35,37),
        ...azaleaWalk.map(points=>line("plantBed",points,17,31.5,8)),
        ...bluebellGlades.slice(0,4).map(points=>line("bluebellGrass",points,17,31.5,9)),
        area("plantBed",lowerGarden.map(garden),28,22),
        area("plantBed",middleTerrace.map(garden),42,10),
        area("lawn",upperCourt.map(garden),56,12),
        line("path",drive,17,35,6),line("path",gladePath,13,35,5),
        area("forecourtPaving",forecourt,35,7),
        ...slopingWalk(woodPath,"forestFloor",34,18),...slopingWalk(lowerWalk,"forestFloor",22,13),
        ...upperBeds.map((points,i)=>line("plantBed",points,11,i===0?49:i===1?52.5:28,7)),
        area("forecourtPaving",[[68,-276],[86,-294],[119,-293],[129,-269],[119,-222],
          [94,-217],[76,-234]].map(garden),45.5,8),
        area("courtPaving",[[98,-304],[106,-335],[160,-343],[169,-317],[167,-219],
          [112,-218],[101,-245],[97,-268]].map(garden),59.5,6),
        area("courtPaving",[[303,-336],[325,-365],[504,-370],[549,-367],[569,-345],
          [578,-310],[566,-248],[557,-212],[523,-201],[365,-198],[320,-210],[303,-234]].map(garden),24.5,5),
        ...stairs,
        ...slopingWalk(woodPath,"path",10,4),...slopingWalk(lowerWalk,"path",9,4),
        ...slopingWalk(terraceApproach,"forecourtPaving",21,7),
        ...beds,
        gardenRect("wallRock",332,539,-346,-210,28,2),gardenRect("poolRimPaving",334,537,-343,-213,28,1.3),
        gardenRect("shallowWater",343,528,-334,-222,21,1.5),gardenRect("pool",347,524,-330,-226,21,1.2),
      ],
    },
    props:[
      scenery("水鏡の浴室棟",bathhouse,[[552,-353,1.29,heading+60],[548,-233,1.29,heading+117]].map(garden)),
      scenery("水鏡の石鉢",planter,[[327,-325,1,heading],[327,-231,1,heading],
        [541,-325,1,heading],[540,-231,1,heading]].map(garden)),
      scenery("段庭の刈り込み",[oval(0,0,2.1,6.7,5.6,2.44,"moss"),oval(0,0,3.1,5.8,4.7,1.8,"lime")],
        formalBeds.flatMap(([u0,u1,v0,v1])=>[
          [u0+9,(v0+v1)/2,1,heading],[(u0+u1)/2,(v0+v1)/2,1,heading],[u1-9,(v0+v1)/2,1,heading],
        ]).map(garden)),
      scenery("邸宅の木立",tree("wood","moss","lime"),[[-113,254,1.5,0],[-88,203,1.38,60],
        [-51,229,1.7,90],[-22,199,1.2,150],[-15,267,1.55,90],[22,235,1.43,0],
        ...[[80,-387,1.15,90],[146,-398,1.15,0],[204,-395,.89,60],[260,-422,1.16,120],
          [320,-416,1.28,150],[405,-403,1.25,30],[493,-408,1.28,60]].map(garden),
      ]),
      scenery("園路を覆う広葉樹",tree("wood","moss","lime"),[
        ...plants(foregroundGrove.slice(0,6),37,22,19,.94,1.61),
        ...plants(foregroundGrove.slice(5,9),54,12,84,.8,1.33),
        ...plants(foregroundGrove.slice(8),42,25,64,.83,1.52),
      ]),
      scenery("林の奥の広葉樹",tree("tea","moss","moss"),[
        ...plants(gladeGrove,38,39,49,1.06,1.78),...plants(longForest,36,41,67,.92,1.64),
        [175,443,1.65,0],[265,460,1.45,60],[330,412,1.71,120],[450,431,1.59,0],[643,421,1.64,60],
        [770,469,1.45,180],[911,473,1.74,90],[1066,415,1.46,30],
      ]),
      scenery("岸辺のツツジ",azalea("pink","berry"),[
        ...plants(upperBeds[0],9,7,77,.71,1.27),...plants(upperBeds[3],8,6,51,.75,1.28),
        ...plants(upperBeds[5],9,9,21,.9,1.59),...plants(azaleaWalk[0],9,14,4,.88,1.63),
        ...plants(azaleaWalk[2],8,13,22,.88,1.48),...plants(azaleaWalk[6],9,14,40,.95,1.66),
      ]),
      scenery("淡色のツツジ",azalea("gum","pink"),[
        ...plants(upperBeds[1],9,6,110,.75,1.32),...plants(upperBeds[4],9,10,32,.82,1.4),
        ...plants(azaleaWalk[1],9,12,10,.87,1.54),...plants(azaleaWalk[5],9,10,20,.84,1.51),
      ]),
      scenery("白いツツジ",azalea("iv","gum"),[
        ...plants(upperBeds[2],9,8,90,.83,1.45),...plants(azaleaWalk[3],9,13,54,.88,1.52),
        ...plants(azaleaWalk[4],9,14,63,.91,1.57),
      ]),
      scenery("林床のシダ",fern,[...plants(foregroundGrove,18,15,32,.65,1.25),
        ...plants(longForest,21,15,92,.66,1.16)]),
      scenery("ブルーベルの群生",bluebells,bluebellGlades.flatMap((points,i)=>plants(points,6.9,12,13+i*31,.72,1.15))),
    ],
  });
})();
