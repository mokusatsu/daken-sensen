"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const toView=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const court=35, fortScale=1.86, millDrop=14;
  const area=(material,points,level=court,edge=5)=>({shape:"area",material,points:points.map(toView),level,edge});
  const line=(material,points,width,level=court,edge=3)=>({shape:"line",material,points:points.map(toView),width,level,edge});
  const prop=(label,parts,at)=>({label,parts,at:at.map(toView)});
  const box=(x,y,z,w,d,h,material,round=.18)=>`b ${x} ${y} ${z} ${w} ${d} ${h} ${round} ${material}`;
  const oval=(x,y,z,w,d,h,material)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${material}`;
  const beam=(x,y,z,a,b,c,r,material)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const sequence=(count,first,step)=>Array.from({length:count},(_,i)=>first+i*step);

  // 渓流を上流から並べる。各断面には、曲がりの外岸と内岸で異なる幅を与える。
  const creek=[
    [-99,-474,35,38],[-67,-238,32,42],[-71,-146,40,35],[-56,-90,32,27],[-49,-36,31,30],
    [-56,41,40,33],[-61,60,29,36],[-66,87,38,37],[-68,130,46,51],[-59,198,55,48],
    [-40,246,46,55],[-7,278,53,49],[70,310,57,51],[156,343,58,64],[244,379,53,64],
    [349,419,63,58],[440,473,58,65],[532,531,69,55],[598,605,55,60],[645,666,55,62],
    [662,752,57,71],[697,830,66,57],[753,960,74,77],
  ];
  function bank(i,offset) {
    const [u,v]=creek[i], a=creek[Math.max(0,i-1)], b=creek[Math.min(creek.length-1,i+1)];
    const du=b[0]-a[0], dv=b[1]-a[1], distance=Math.hypot(du,dv);
    return [u-dv/distance*offset,v+du/distance*offset];
  }
  function reach(first,last,spread) {
    const sections=creek.slice(first,last+1);
    return sections.map(([, ,left],i)=>bank(first+i,left+spread))
      .concat(sections.map(([, , ,right],i)=>bank(first+i,-right-spread)).reverse());
  }

  const bridgeEnds=[[-116,3],[1,-90]];
  const [bridgeFar,bridgeNear]=bridgeEnds;
  const bridgeMiddle=bridgeFar.map((n,i)=>(n+bridgeNear[i])/2);
  const [a,b]=bridgeEnds.map(toView);
  const bridgeAngle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  const bridgeScale=Math.hypot(b[1]-a[1],b[0]-a[0])/64;
  const shorePath=[bridgeFar,[-126,24],[-134,47],[-142,76],[-142,101],[-120,112]];
  const millApproach=[bridgeNear,[10,-73],[22,-47],[33,-23],[52,-6],[76,0],[111,4],[165,22]];
  const overlookPath=[[50,-13],[83,-28],[114,-50],[136,-81],[161,-125],[213,-166],[267,-195],
    [331,-217],[393,-252],[412,-286],[389,-316],[400,-341],[439,-365],[468,-357]];
  const meadowPath=[[76,0],[116,9],[167,28],[220,45],[288,54],[340,49],[404,25],[457,20],
    [516,33],[591,59],[656,65],[719,48],[781,22],[858,5],[940,0]];
  const creekPath=[[169,29],[178,65],[191,110],[213,154],[238,182],[259,223],[316,257],[363,279],[410,308],[469,342],
    [535,380],[582,434],[624,501],[693,543],[752,580],[812,637]];

  function current(label,anchor,anchorZ,paths,width) {
    const [u,v]=anchor;
    return {
      ...prop(label,["b 0 0 0 .52 .52 .52 .16 sea"],[[u,v,1,heading]]),
      motion:{type:"waterfall",width,paths:paths.map(path=>path.map(([x,y,z])=>[v-y,x-u,z-anchorZ]))},
    };
  }
  function falls(label,index,top,bottom,channels,width) {
    const [u,v]=creek[index];
    const paths=channels.map(([dx,length,bend])=>[
      [u+dx-bend,v-16,top+.7],[u+dx,v-6,top+.8],[u+dx+.4,v-1,top+.4],
      [u+dx+1,v+4,bottom+3],[u+dx+bend,v+9,bottom+1.1],[u+dx+2*bend,v+length,bottom+.7],
    ]);
    return current(label,[u,v+13],bottom,paths,width);
  }

  const stoneFooting=[
    box(2,-29,4.4,16.4,17.4,4.4,"slate"),box(1,-6.5,7.65,12.4,5.1,1.45,"slate"),
    ...sequence(3,2.5,2.45).flatMap((z,i)=>sequence(7,-44+i*1.6,4.4).map((y,j)=>
      box(-14.4,y,z,.8,1.98,.92,["tan","deep","ash","slate"][(i*3+j*5)%4]))),
    box(1,-29,8.8,16.8,17.4,.67,"ash"),box(0,-.28,7.25,5.4,1.44,.62,"ash"),
    box(0,-1.14,8.2,4.51,1.32,.57,"slate"),
  ];
  const eaves=29, mainCenter=-29;
  const roof=[
    ...sequence(13,0,1).map(i=>box(1,mainCenter,eaves+i,15.1,18.65-i*1.41,.68,i%5===0?"slate":"steel")),
    beam(-14.8,mainCenter,41.6,17,mainCenter,41.6,.62,"deep"),
    ...[-1,1].map(s=>beam(-14.8,mainCenter+s*18.6,28.73,-14.8,mainCenter,41.4,.69,"tan")),
  ];
  const siding=[
    box(1,mainCenter,19,14,16.9,10,"wood"),
    ...sequence(12,9.9,1.72).map((z,i)=>box(-13.35,mainCenter,z,1,17.35,.3,i%4===1?"tan":"wood")),
    ...sequence(12,0,1).map(i=>box(-13.2,mainCenter,29.3+i,.88,17-i*1.4,.52,i%3===0?"tan":"wood")),
    box(1,-6.1,16.5,13.05,5.15,7.9,"wood"),
    ...sequence(13,-11,1.94).map((x,i)=>box(x,-.95,16.65,.39,.57,7.55,["tan","wood","tea","deep","wood"][i%5])),
    ...sequence(4,-9.6,1.74).map((y,i)=>box(-12.1,y,16.6,.48,.4,7.55,i%2?"tan":"wood")),
    ...sequence(7,0,1).map(i=>box(1,-1.1-i*1.36,23.7+i*.9,14.2,1.22,.59,i%4===0?"slate":"steel")),
    ...[-12.4,13.9].map(x=>beam(x,-.77,9.1,x,-.77,23.8,.58,"tan")),
  ];
  const pedimentWindows=[[-41,22.4],[-29.3,36.25],[-20,20.1],[-34.5,13.4]].flatMap(([y,z])=>[
    box(-14.12,y,z,.77,1.58,2.65,"tan"),box(-14.88,y,z,.52,1.04,2.05,"deep"),
    box(-15.06,y,z,.45,.28,1.92,"ash"),box(-15.06,y,z+.14,.45,1.08,.25,"ash"),
  ]);
  const door=[
    box(0,.08,12.5,3.39,.78,4.18,"tan"),box(0,.79,12.22,2.5,.56,3.37,"ink"),
    box(-2.73,.85,12.18,.54,.57,3.65,"ash"),box(2.73,.85,12.18,.51,.57,3.65,"tea"),
    box(0,.9,15.94,3.08,.62,.52,"ash"),box(1.68,.91,11.65,.37,.55,.43,"gold"),
    box(7.1,-.72,17.2,1.73,.68,2.23,"tan"),box(7.1,-.12,17.2,1.22,.48,1.68,"steel"),
    box(7.1,-.12,17.2,.28,.49,1.66,"ash"),
  ];

  const wheelY=-38, wheelZ=11, wheelRadius=10.55;
  const flumeZ=y=>21.95+(-41-y)*.095;
  const flume=[
    oval(-14.9,wheelY,10.7,.72,9.8,9.2,"deep"),
    beam(-20.25,-64,flumeZ(-64)-.67,-20.25,-40.7,21.28,3.15,"deep"),
    ...[-23.5,-17].map(x=>beam(x,-64,flumeZ(-64)+.63,x,-40.6,22.58,.78,"wood")),
    ...[-61,-54,-47].flatMap(y=>[
      box(-20.25,y,13,3.28,1.1,9.75,"slate"),box(-20.25,y,17.12,3.38,.91,5.8,"deep"),
      beam(-24.05,y-3,12.6,-24.05,y+3,20.8,.64,"tan"),beam(-24.05,y+3,12.6,-24.05,y-3,20.8,.64,"tan"),
      box(-20.25,y,flumeZ(y)-.78,4.45,.89,.66,"tan"),
    ]),
    beam(-24.1,wheelY,wheelZ,-12.85,wheelY,wheelZ,1.58,"deep"),
    `r -23.4 ${wheelY} ${wheelZ} ${wheelRadius} .92 x clay`,
    `r -17.4 ${wheelY} ${wheelZ} ${wheelRadius} .84 x red`,
    beam(-20.25,-64,flumeZ(-64),-20.25,-41,flumeZ(-41),1.62,"sea"),
    beam(-20.25,-41,flumeZ(-41),-20.25,-40.05,21.3,1.28,"sea"),
  ];
  const fort=[...stoneFooting,...siding,...roof,...pedimentWindows,...door,...flume];
  const millPalette={
    wood:["#523f32","#776656","#94816c"],tea:["#5b4738","#806853","#a68b6a"],
    tan:["#665644","#8b765e","#b19a7b"],deep:["#2e2e2a","#4c4842","#696154"],ink:["#24231f","#302b25","#45392e"],
    slate:["#55504a","#777064","#9c9280"],ash:["#6a645a","#928879","#b4aa95"],
    steel:["#414747","#626665","#838681"],red:["#652c26","#9d493a","#c0634f"],
    clay:["#713526","#a6533b","#c27456"],gold:["#785633","#a38350","#cab080"],
    sea:["#315454","#567d77","#91b7a9"],ice:["#698f8d","#a2bcac","#cfddd1"],
  };
  function millColors(renderer) {
    const colors=[0];
    for(const [material,swatches] of Object.entries(millPalette)) {
      const sample=renderer.sculpt(box(0,0,0,2,2,2,material));
      const lightest=Math.max(...sample.data);
      for(const [i,swatch] of swatches.entries()) {
        const rgb=parseInt(swatch.slice(1),16);
        colors[lightest-2+i]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return colors;
  }
  const frameCount=9;
  function millFrame(frame) {
    const phase=frame/frameCount;
    const buckets=sequence(9,0,1).flatMap(i=>{
      const angle=(i-phase)*2*Math.PI/9;
      const y=wheelY+wheelRadius*.94*Math.cos(angle), z=wheelZ+wheelRadius*.94*Math.sin(angle);
      return [
        beam(-23.55,wheelY,wheelZ,-23.55,y,z,.69,i%3===0?"clay":"red"),
        beam(-17.4,wheelY,wheelZ,-17.4,y,z,.66,"red"),
        beam(-17.2,y,z,-23.8,y,z,.9,i%3===0?"clay":"red"),
      ];
    });
    const glints=sequence(5,0,1).map(i=>{
      const y=-64+(i+phase)*4.55;
      return beam(-20.25,y,flumeZ(y)+1.48,-20.25,y+2.15,flumeZ(y+2.15)+1.48,.66,i%2?"ice":"sea");
    });
    return [...buckets,box(-23.92,wheelY,wheelZ,.99,1.55,1.55,"deep"),...glints,
      beam(-21.45,-41.54,22.5,-21.25,-40.2,20.91,.69,"ice"),
      oval(-20.68,-41.14+phase*.95,22.25-phase*1.45,1.38,.87,.7,"sea"),
      oval(-23.95,-35.87+phase*1.93,2.2+phase*1.23,1.5,1.22,.69,"ice"),
      oval(-23.2,-34.01+phase*1.44,1.12+phase*1.31,1.04,.91,.59,"sea")];
  }

  const bridge=[
    box(0,0,2.62,32,4.3,.62,"deep"),box(0,0,3.26,32,4.18,.52,"wood"),
    box(0,0,3.65,32,3.68,.39,"tan"),
    ...[-24,-8,9,24].flatMap(x=>[box(x,0,1.06,1.67,4.15,1.22,"slate"),box(x,0,2.23,1.96,4.2,.42,"ash")]),
    ...[-3.7,3.7].flatMap(y=>[
      box(0,y,5.37,32,.48,.53,"tea"),box(0,y,6.51,32,.52,.53,"tan"),
      ...sequence(17,-31.25,3.9).map(x=>box(x,y,5.52,.55,.56,1.59,"wood")),
    ]),
  ];
  const rocks=[
    [box(-2,0,2.1,13,8,2.1,"deep",1.3),box(1,-.5,5.25,11.7,7.4,1.7,"slate",1.6),
      box(-.4,0,7.5,10.5,7.35,1.05,"tan",.97),oval(-4,1,8.3,7.5,5.15,1.23,"moss")],
    [oval(-3,-1,3,9.4,8.1,4.1,"deep"),oval(3,1,4.5,8.1,6.8,4.5,"slate"),
      oval(1,-1,6.1,7.3,5,2.65,"tan"),oval(-1,0,7.1,5.9,5.1,1.15,"moss")],
    [box(-2,-.5,3.3,15.2,6.2,3.8,"deep",1.3),box(-2,-1,6.14,16,6.4,1.2,"tan",.85),
      box(2,.55,8.25,13.6,5.2,2.1,"slate",1.2),box(1,1,11.13,12.85,4.84,1.5,"tan",1.12),
      box(-2.32,-.5,12.4,8.55,4.5,1.03,"moss",.9)],
  ];
  function hardwood(low,high,lobes=5) {
    const crowns=[[-5,-1,17,6.5,5.4,6],[4,2,18.5,6,4.7,6.8],[-.5,3,22.5,6.7,5.5,6.4],
      [-3,-3,24.5,5.9,5.2,5.1],[5,-3,24,4.7,4.35,5.55]];
    return [beam(0,0,0,.8,-.2,22,1.17,"wood"),beam(0,0,9,-5,-1,18,.85,"tan"),
      beam(.5,0,13,4,2,22,.7,"wood"),...crowns.slice(0,lobes).map((c,i)=>oval(...c,i===0||i===1?low:high))];
  }
  const evergreen=[beam(0,0,0,-.4,0,23,1.1,"wood"),"t 0 0 4 27 8 .49 .83 moss",
    "t -1 -1 11 20 6.9 .26 .84 moss","t -1 1 14 17 4.9 .23 .86 lime","t 0 0 21 12 3.3 .2 .83 moss"];
  const rhododendron=[oval(-2,0,2.7,4.3,3.8,2.6,"moss"),oval(2,1,3.5,4.6,3.65,2.9,"moss"),
    oval(0,-1,4.5,3.8,3.35,2.25,"lime")];
  let seed=419354;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/2**32;
  const forests=Array.from({length:5},()=>[]);
  function grove(u,v,du,dv,count,size,colors) {
    for(let i=0;i<count;i++) {
      const angle=i*2.39996+random()*.62, distance=Math.sqrt((i+random())/count);
      const x=u+du*Math.cos(angle)*distance, y=v+dv*Math.sin(angle)*distance;
      const species=colors[Math.floor(random()*colors.length)];
      const tree=[x,y,size*(.72+random()*.57),Math.round(random()*12)*30];
      if(x<-149 || x>27 || y<-112 || y>31) forests[species].push(tree);
    }
  }
  // 北側斜面の尾根、製粉所の岩岸、下流の前景で樹高と色を変える。
  grove(184,-377,192,136,43,1.05,[0,1,1,2,3,4,4]);
  grove(446,-463,121,128,33,.93,[0,1,1,2,3,3,4]);
  grove(646,-354,159,100,28,1.11,[0,0,1,2,3,4]);
  grove(862,-331,139,103,25,1.15,[0,1,2,2,3,4,4]);
  grove(1086,-212,110,119,21,1.16,[0,1,2,2,3,4]);
  grove(-192,-199,175,216,38,1.14,[0,1,1,2,3,4,4]);
  grove(-158,70,47,155,26,1.05,[0,0,1,2,3,4]);
  grove(-159,247,49,156,26,1.11,[0,1,1,2,3,4,4]);
  grove(40,425,133,73,25,1.16,[0,1,1,2,3,4]);
  grove(244,537,149,78,26,1.18,[0,1,2,2,3,4,4]);
  grove(450,680,132,100,26,1.24,[0,0,1,2,3,4,4]);
  grove(767,527,99,100,22,1.12,[0,1,1,2,3,4]);
  grove(930,624,147,157,29,1.21,[0,0,1,2,3,4,4]);
  grove(1070,417,146,101,28,1.38,[0,1,1,2,3,4,4]);
  grove(1265,271,122,115,25,1.29,[0,0,1,2,3,4,4]);
  grove(674,-676,168,161,32,.82,[1,2,3,3,4,4]);
  grove(916,-613,187,124,30,.87,[0,1,2,3,4,4]);

  const terrain={
    type:"hill",base:"land",path:"stone",horizon:-574,
    colors:{sky:"#afb9a4",haze:"#798e7c",ground:"#9da46d",meadow:"#a6ab75",roughGrass:"#88945e",
      woodland:"#67764e",darkForest:"#505e46",distantForest:"#70836a",leafLitter:"#8c7454",path:"#b2a382",trail:"#9b886c",
      stonePath:"#a39b8b",thresholdPaving:"#bdb398",rock:"#777063",shaleRock:"#635a52",shelfRock:"#8f806d",wetRock:"#605e56",
      poolWater:"#48636a",water:"#527976",upperWater:"#607b72",riffleWater:"#7d9f97"},
    walkableMaterials:["ground","meadow","roughGrass","path","trail","stonePath","thresholdPaving"],
    forms:[
      ...[[-213,-241,205,242,43,"woodland"],[161,-426,240,181,63,"darkForest"],
        [475,-697,326,177,59,"distantForest"],[719,-705,284,168,58,"distantForest"],
        [974,-601,289,174,67,"distantForest"],
        [415,-341,238,136,53,"woodland"],[676,-365,276,166,87,"darkForest"],
        [923,-337,213,167,61,"darkForest"],[-188,116,138,206,62,"woodland"],
        [94,444,187,116,48,"woodland"],[434,552,217,178,34,"woodland"],
        [715,717,224,167,43,"woodland"],[1070,429,218,156,44,"woodland"],
        [1281,234,235,159,40,"darkForest"],
      ].map(([x,y,w,d,h,m])=>["hill",...toView([x,y]),w,d,h,m]),
    ],
    features:[
      area("roughGrass",[[38,-164],[154,-161],[256,-133],[357,-106],[461,-84],[528,-99],[578,-158],
        [545,-214],[404,-203],[285,-178],[171,-207],[65,-218]],35,11),
      area("meadow",[[49,-8],[141,-46],[268,-42],[325,-12],[377,47],[304,97],[214,105],[161,64],[76,34]],35,12),
      area("meadow",[[385,38],[455,-37],[583,-60],[713,-23],[818,-33],[905,-9],[914,59],[825,114],
        [697,145],[594,112],[477,111]],35,15),
      area("roughGrass",[[178,141],[254,110],[381,112],[447,135],[484,209],[454,273],[316,242],[244,200]],35,13),
      area("roughGrass",[[525,201],[606,159],[691,156],[784,109],[896,84],[952,111],[936,216],[866,290],
        [783,308],[700,269],[608,281]],35,14),
      area("leafLitter",[[902,446],[947,421],[981,422],[1016,449],[1075,435],[1091,472],[1062,498],[1027,502],
        [958,486]],47,17),
      area("leafLitter",[[1095,392],[1132,363],[1176,375],[1221,349],[1264,352],[1271,398],[1233,445],
        [1178,472],[1137,448]],56,17),
      area("leafLitter",[[1158,266],[1201,243],[1246,249],[1256,281],[1219,310],[1164,301]],51,14),
      line("trail",[[833,261],[886,297],[954,330],[1009,352],[1061,370],[1118,384],[1181,427],[1212,493]],8,35,7),
      area("shaleRock",[[-178,62],[-143,47],[-113,63],[-106,86],[-113,115],[-123,142],[-112,181],
        [-101,204],[-81,230],[-69,251],[-104,265],[-135,231],[-155,202],[-168,144]],50,9),
      area("rock",[[-181,77],[-150,65],[-131,73],[-127,102],[-136,134],[-127,177],[-110,214],
        [-96,242],[-116,244],[-147,208],[-164,179],[-172,133]],58,10),
      area("shelfRock",[[-186,84],[-162,75],[-144,85],[-144,128],[-150,156],[-147,179],[-125,217],
        [-118,233],[-145,224],[-164,201],[-176,159]],67,8),
      area("shaleRock",[[-46,84],[-15,73],[3,82],[9,121],[8,147],[-9,168],[-26,152],[-42,133],[-49,106]],41,7),
      area("rock",[[-33,86],[-16,83],[2,92],[7,125],[5,143],[-10,153],[-22,139],[-32,118]],47,7),
      area("shelfRock",[[-27,91],[-11,91],[1,109],[2,132],[-6,145],[-18,137],[-27,119]],54,7),
      area("rock",[[347,-346],[381,-368],[414,-388],[451,-387],[489,-356],[482,-330],[450,-316],
        [432,-293],[405,-283],[369,-302]],75,15),
      area("shelfRock",[[383,-350],[409,-373],[447,-377],[476,-357],[459,-339],[432,-324],
        [416,-300],[403,-300],[390,-320]],86,11),
      area("wetRock",reach(0,creek.length-1,18),26,8),
      area("poolWater",reach(0,creek.length-1,0),5,5),
      area("water",reach(0,12,0),5,4),area("water",reach(0,9,1),12,4),
      area("water",reach(0,8,1),21,4),area("riffleWater",reach(0,6,-1),42,3),
      area("wetRock",reach(0,5,9),58,5),area("upperWater",reach(0,5,0),66.5,4),
      line("water",[[6,37],[2,45],[-6,50]],10,15,4),
      line("water",[[-5,49],[-13,53],[-25,57],[-42,67],[-57,79]],10,21,4),
      area("shelfRock",[[-34,89],[-24,91],[-17,103],[-20,122],[-36,134],[-50,132],[-48,118]],28,5),
      area("shaleRock",[[-108,107],[-96,111],[-93,122],[-105,131],[-117,127],[-121,115]],32,5),
      area("shelfRock",[[-87,116],[-77,116],[-73,123],[-83,134],[-98,133],[-97,126]],25,3),
      area("shelfRock",[[-40,182],[-22,183],[-15,194],[-19,201],[-34,205],[-49,200],[-52,191]],17,4),
      area("shaleRock",[[-105,184],[-92,186],[-88,197],[-100,204],[-114,199],[-117,191]],19,4),
      ...[[-15,272,8],[-1,267,9],[84,326,8],[106,325,7],[165,309,11],[176,320,9],
        [421,493,8],[434,502,8],[402,503,8],[551,540,7],[554,559,8],[574,571,10],[633,646,6],
      ].map(([u,v,h])=>area("wetRock",[[u-12,v-4],[u-6,v-8],[u+9,v-5],[u+13,v+4],[u+3,v+9],[u-10,v+7]],h,3)),
      area("shaleRock",[[-128,-12],[-114,-16],[-104,-7],[-107,10],[-121,24],[-134,15],[-141,0]],71,5),
      area("shelfRock",[[-10,-99],[7,-104],[13,-95],[12,-77],[-6,-74],[-16,-80],[-19,-91]],91,4),
      line("stonePath",shorePath.slice(0,3),9,73.5,5),line("trail",shorePath.slice(2,4),6.5,60,6),
      line("stonePath",shorePath.slice(3),6,51,5),
      line("stonePath",millApproach.slice(0,4),7.3,94,4),
      line("stonePath",millApproach.slice(3),8),line("path",meadowPath,13.5,35,5),
      area("thresholdPaving",[[67,-11],[78,-14],[89,-14],[96,-8],[100,-3],[100,7],[88,11],[75,11],[66,5]],35,3),
      line("path",[[97,-3],[111,5],[125,10]],9,35,4),
      line("trail",creekPath,8,35,4.5),
      line("trail",overlookPath.slice(0,7),7.8,35,4),line("trail",overlookPath.slice(6,9),7.4,51,7),
      line("trail",overlookPath.slice(8,10),7,64,6),line("stonePath",overlookPath.slice(9,12),7,78,5),
      line("stonePath",overlookPath.slice(11),7.5,86,4),
    ],
  };
  const props=[
    falls("取水口の下の小さな急流",5,31.5,7,[[-21,24,1],[-14,24,.7],[-6,22,-1],[8,20,1],[17,20,-.4]],2.3),
    falls("水車の下流にある一段目の滝",8,-14,-24.5,[[-25,20,1],[-18,19,-1.4],[-11,18,.8],
      [-5,20,1],[3,21,-1.8],[10,23,2],[17,22,-.4],[23,19,1]],3.0),
    falls("落水が岩を回りこむ二段目の滝",9,-24.5,-31.5,[[-26,19,-1],[-20,21,1],[-11,23,1.6],[-5,24,-1.4],
      [3,22,-1],[10,22,1.4],[18,21,.5],[24,20,1.5]],2.7),
    current("製粉所の放水路",[-36,64],-14,[
      [[3,39,-9.4],[1,46,-9.6],[-10,51,-13.3],[-23,57,-13.3],[-40,65,-13.3],[-57,76,-13.3]],
      [[0,40,-9.6],[-4,46,-10.2],[-13,54,-13.3],[-29,60,-13.3],[-44,67,-13.3]],
    ],1.6),
    current("渓流の瀬",[132,339],-31.5,[
      [[67,304,-27],[85,312,-27],[105,325,-29],[136,339,-31]],
      [[98,298,-27],[122,307,-27],[146,321,-28],[169,332,-31]],
      [[240,380,-29],[260,387,-29],[293,401,-30],[318,412,-31]],
      [[394,444,-30],[411,456,-30],[437,472,-31],[455,490,-30]],
      [[503,499,-30],[522,511,-30],[545,524,-30],[559,541,-31]],
    ],1.45),
    prop("製粉所前の木橋",bridge,[[...bridgeMiddle,bridgeScale,bridgeAngle]]),
    prop("水平に割れた砂岩の岩盤",rocks[0],[[-113,96,1.14,109],[-114,111,1.38,118],[-105,133,1.14,103],
      [-99,207,1.22,120],[-92,224,1.36,108],[-88,234,1.05,130],
      [84,298,1.31,31],[102,296,1.17,10],[117,303,.92,33],
      [402,487,1.3,80],[420,493,1.46,112],[440,505,1.25,66],
      [383,-316,1.22,23],[417,-370,1.09,11],[469,-341,1.55,45]]),
    prop("川に洗われた丸い砂岩",rocks[1],[[-94,-5,.8,50],[-93,70,.86,44],[-83,81,.75,17],[-80,91,.61,80],
      [-107,212,.89,60],[-92,226,.72,31],[-80,238,.66,77],[106,315,.88,40],[127,327,.78,39],[135,336,.56,64],
      [410,505,.76,37],[429,516,.72,120],[561,545,1.15,61],[569,555,.87,8],[580,557,.67,17]]),
    prop("崩れ縁に残る岩棚",rocks[2],[[-24,82,1.1,110],[-24,103,1.39,112],[-19,124,1.43,109],[-18,143,1.2,119],
      [-146,91,1.35,119],[-145,118,1.61,116],[-147,147,1.38,125],[-139,174,1.24,107],
      [62,350,1.35,44],[79,365,1.45,62],[98,377,1.27,67],[641,500,1.12,39],[664,537,1.27,79],
      [400,-349,1.42,33],[460,-368,1.15,17],[968,400,1.38,18],[984,425,1.75,35],[1105,365,1.61,64],
      [1171,338,1.28,38],[1214,301,1.48,67],[1272,217,1.51,34]]),
    prop("川岸のシャクナゲ",rhododendron,[[-119,-55,1.13,53],[-124,53,.94,60],[-135,147,1.12,60],
      [-9,120,1.04,19],[-13,162,1.14,30],[-17,237,1.14,15],[-31,298,1.15,90],[36,348,.95,40],
      [174,228,.87,41],[248,271,1.13,34],[304,288,1.02,30],[384,325,1.14,33],[466,376,1.15,87],
      [534,417,1.22,48],[590,463,1.14,81],[670,501,1.14,50],[728,542,1.13,100],[823,603,.95,38],
      [238,-229,1.06,83],[329,-262,1.25,90],[451,-329,1.12,18],[481,-375,1.35,10],
      [929,365,1.35,78],[955,375,1.19,37],[1019,380,1.46,67],[1075,386,1.22,48],[1145,357,1.51,119],
      [1204,327,1.28,34],[1268,186,1.21,94],[1306,165,1.22,78],
    ]),
    ...[
      ["深紅の広葉樹",hardwood("berry","red")], ["橙の広葉樹",hardwood("tea","sun")],
      ["黄葉の広葉樹",hardwood("lime","gold",4)], ["緑の広葉樹",hardwood("moss","lime")],
      ["渓谷の常緑樹",evergreen],
    ].map(([label,parts],i)=>prop(label,parts,forests[i])),
  ];

  registerRegionalField({
    country:"usa",id:54,name:"グレイド・クリークの水車と渓谷",
    site:"クリフトップ、バブコック州立公園（ファイエット郡）",landmark:"グレイド・クリーク製粉所",
    description:"秋のグレイド・クリークでは、上流からの水が木の樋を通り、板張りの製粉所に据えた赤褐色の水車を回す。水は砂岩の棚を二段に流れ落ち、両岸では紅葉に常緑樹が混じる。製粉所前の木橋から下流を望む石道と、製粉所の裏からアイランド・イン・ザ・スカイの展望地へ登る道を、ひとつの谷の曲がりに収めた。",
    sources:[
      ["ウェストバージニア州立公園・製粉所の来歴と木橋の現地写真","https://wvstateparks.com/parks/babcock-state-park/park-history/"],
      ["バブコック州立公園の園内図・製粉所と見晴らし道","https://wvstateparks.com/wp-content/uploads/2023/04/2023.04.21-Babcock-State-Park.pdf"],
      ["ウェストバージニア州立公園・秋の製粉所と樋の現地写真","https://wvstateparks.com/your-guide-to-fall-adventures-at-babcock-state-park/"],
      ["ウェストバージニア州立公園・アイランド・イン・ザ・スカイへの道","https://wvstateparks.com/4-babcock-attractions-other-than-the-grist-mill-you-need-to-see-this-fall/"],
      ["ウェストバージニア州観光局・グレイド・クリークの滝の現地写真","https://wvtourism.com/company/glade-creek-grist-mill-falls/"],
      ["米国国立公園局・製粉所周辺の砂岩の地質資料","https://irma.nps.gov/DataStore/DownloadFile/671961?Reference=2206387#page=33"],
    ],
    terrain,props,fort,fortScale,
    build(art,kit) {
      const field=buildJapanField(art,kit,this), frames=new Map();
      let time=null, colors;
      return {...field,hasFortMotion:true,paintMotion(ctx,scene,seconds) {
        time=seconds;
        field.paintMotion(ctx,scene,seconds);
      },drawEnemyFort(ctx,x,y,scale,seconds=time) {
        const index=seconds===null ? 0 : Math.floor(seconds*12+1e-6)%frameCount;
        if(!frames.has(index)) {
          const volume=kit.renderer.sculpt(fort.concat(millFrame(index)).join(";"),1,1,{radius:69,height:48});
          const canvas=document.createElement("canvas");
          colors ??= millColors(kit.renderer);
          kit.renderer.drawStack(canvas,{...volume,pixelColors:colors},kit.heading);
          frames.set(index,{canvas,x:volume.frameHalf,y:volume.floor});
        }
        const frame=frames.get(index), size=scale*fortScale;
        ctx.drawImage(frame.canvas,Math.round(x-frame.x*size),Math.round(y+millDrop*scale-frame.y*size),
          Math.round(frame.canvas.width*size),Math.round(frame.canvas.height*size));
      }};
    },
  });
})();
