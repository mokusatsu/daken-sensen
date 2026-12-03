"use strict";

(() => {
  const {heading} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const level = 35;
  // 通りの長手が u、アーカンソー川のある南側が v の正方向。
  const field = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const rect = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const area = (material,points,height=level,edge=5) => ({shape:"area",material,level:height,edge,points:points.map(field)});
  const strip = (material,points,width,height=level,edge=4) => ({shape:"line",material,width,level:height,edge,points:points.map(field)});
  const place = (label,parts,sites,angle=heading) => ({label,parts,at:sites.map(([u,v,scale,yaw=angle])=>field([u,v,scale,yaw]))});
  const along = (label,parts,span,paths,surface=false) => ({label,parts,span,surface,runs:paths.map(path=>path.map(field))});
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const box = (x,y,z,w,d,h,mat) => `b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${mat}`;
  const oval = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod = (x,y,z,a,b,c,r,mat) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${mat}`;
  const ring = (x,y,z,r,t,axis,mat) => `r ${x} ${y} ${z} ${r} ${t} ${axis} ${mat}`;

  function windowFace(x,y,z,w,h,trim,glass,face=1) {
    return [box(x,y,z,w,.6,h,trim),box(x,y+face*.8,z,w-.7,.53,h-.7,glass),
      box(x,y+face*1.2,z,.52,.54,h-.54,trim),box(x,y+face*1.2,z,w-.3,.54,.5,trim)];
  }

  function windowSide(x,y,z,w,h,trim,glass) {
    return [box(x,y,z,.61,w,h,trim),box(x+Math.sign(x)*.75,y,z,.54,w-.64,h-.61,glass),
      box(x+Math.sign(x)*1.1,y,z,.53,w-.4,.53,trim)];
  }

  function gable(x,y,z,w,d,rise,mat) {
    return seq(rise+1,i=>box(x,y,z+i,w*(1-i/(rise+1)),d,.5,i===0?"deep":mat));
  }

  const glyphs = {
    A:[2,5,7,5,5],B:[6,5,6,5,6],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],
    G:[7,4,5,5,7],H:[5,5,7,5,5],I:[7,2,2,2,7],K:[5,5,6,5,5],L:[4,4,4,4,7],
    M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],P:[6,5,6,4,4],R:[6,5,6,5,5],S:[7,4,7,1,7],
    T:[7,2,2,2,2],U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,7,7,5],Y:[5,5,2,2,2]," ":[0,0,0,0,0],
  };
  function letters(word,y,z,mat,step=1) {
    return [...word].flatMap((char,i)=>glyphs[char].flatMap((bits,row)=>
      [4,2,1].flatMap((bit,col)=>bits&bit ? [box((i*4+col-(word.length*4-2)/2)*step,y,z+4-row,.52,.51,.51,mat)] : [])));
  }

  const fort = [
    box(0,-18,1,17,12,1,"wood"),box(0,-18,13,16.8,12,11,"iv"),
    ...gable(0,-18,24,18,12,6,"slate"),box(0,-6,18.2,16.8,1,16.8,"iv"),
    ...seq(15,i=>box(0,-4.95,4+i*2,16.3,.5,.5,i%4===0?"ash":"iv")),
    ...[-16.5,16.5].map(x=>box(x,-4.85,18,.66,.51,17,"deep")),
    box(0,-5.8,35.2,18.3,2,.72,"deep"),box(0,-5.7,36.2,18.8,2.55,.58,"slate"),
    ...[-14,-5,5,14].map(x=>rod(x,-5.3,33.2,x,-3.7,35,.48,"deep")),
    ...letters("SOUTHERN",-4.3,28,"ink",.94),
    ...[-6.8,6.8].flatMap(x=>windowFace(x,-4.4,20,3.1,5.1,"deep","steel")),
    ...[-9,-15,-21,-27].flatMap(y=>windowSide(-16.8,y,17.8,2.1,4.6,"deep","steel")),
    ...[-10,-20].flatMap((y,i)=>[box(i?-7:8,y,29,1.65,1.5,4.35,"tea"),box(i?-7:8,y,33.5,1.8,1.6,.55,"clay")]),
    // 玄関前の板床を原点に合わせ、上のバルコニーは四本の柱で支える。
    box(0,-3.22,1.12,17.4,2.64,1.1,"wood"),box(0,-3.22,2.36,17.5,2.66,.56,"tan"),
    box(0,-.83,.48,17.38,.83,.52,"wood"),
    ...[-17.7,17.7].map(x=>box(x,-8.6,.95,2.62,4,.86,"wood")),
    box(0,1.32,.56,4,1.15,.56,"wood"),box(0,.65,1.48,3.9,1,.51,"tan"),
    box(0,-5.04,6.35,4.85,2.15,5.2,"void"),box(0,-6.52,6.15,3.7,.64,4.45,"ink"),
    ...[-4.1,4.1].map(x=>box(x,-3.88,6.35,.77,.91,5.2,"deep")),
    box(9.35,-4,7.2,3.35,.55,1.58,"tan"),
    box(0,-2.2,13.6,17.6,3.6,.72,"deep"),box(0,-2.2,14.45,17.59,3.55,.53,"ash"),
    box(0,1.36,13.9,17.65,.64,.9,"deep"),
    box(0,-4.17,11.55,16.2,.57,1.45,"ink"),
    ...letters("HOTEL",-3.53,9.75,"gold",.73),
    ...[-16,-5.25,5.25,16].map(x=>box(x,-1.36,7.7,.7,.68,5.7,"deep")),
    ...seq(18,i=>box(-16+i*1.9,.69,16.6,.52,.66,1.64,"deep")),
    box(0,.88,18.4,17.1,.77,.61,"deep"),
    ...[-16.7,16.7].flatMap(x=>[box(x,-2.41,18.4,.54,3.2,.54,"deep"),
      ...[-4,-2.4,-.9].map(y=>box(x,y,16.4,.54,.53,1.58,"deep"))]),
    ...seq(11,i=>box(19.3,-13+i*.94,12.3-i*1.03,2.07,.69,.52,"wood")),
    rod(21.2,-14,14.8,21.2,-3.2,3.5,.53,"deep"),rod(21.2,-14,12.55,21.2,-3.2,.85,.64,"wood"),
  ];

  function shop({w,d,h,wall,trim,roof,sign,style="flat",corner=0,annex=false}) {
    const awning = Math.min(h*.62,9.3);
    const crown = h+(style==="tall"?6:style==="gable"?0:3.4);
    const side = corner ? [box(corner*(w+.85),d*.23,awning+1.1,.88,d*.72,.66,roof),
      windowSide(corner*w,d*.43,5.3,3.35,2.61,trim,"steel"),
      box(corner*(w+1.65),d*.29,3.9,.6,.55,3.88,trim)] : [];
    return [
      box(0,0,.82,w,d,.81,"wood"),box(0,0,h*.5,w,d,h*.5,wall),
      ...gable(0,0,h+.37,w+1,d+1,style==="gable"?7:4,roof),
      box(0,d+.25,crown*.51,w,.68,crown*.5,wall),
      box(0,d+.7,crown+1,w+.8,1.16,.69,trim),
      ...(style==="pediment"?seq(5,i=>box(0,d+.69,crown+1.5+i,w*(.64-i*.10),.85,.51,wall)):[]),
      ...(style==="tall" ? [-1,1].flatMap(s=>[box(s*(w-.7),d+.82,crown*.54,.55,.55,crown*.46,trim),
        ...windowFace(s*w*.49,d+.96,crown-4.96,w*.19,2.74,trim,"slate")]) : []),
      ...(annex ? [box(w*.37,-d-4.8,3.95,w*.47,4.85,3.92,wall),
        ...seq(4,i=>box(w*.37,-d-8.58+i*2.25,8.2+i*.55,w*.52,1.15,.63,roof))] : []),
      ...seq(Math.floor(h/2),i=>box(0,-d-.51,2+2*i,w-.5,.52,.53,i%3===0?trim:wall)),
      box(0,-d-.81,4.8,2.75,.58,3.6,trim),box(0,-d-1.4,4.65,1.9,.53,3.06,"wood"),
      ...[-1,1].flatMap(s=>[
        ...windowFace(s*w*.58,d+.96,5.4,w*.25,2.85,trim,style==="gable"?"slate":"steel"),
        ...windowFace(s*w*.59,-d-.59,7.7,1.62,2.44,trim,"slate",-1),
        ...windowSide(s*w,-d*.53,h*.58,1.88,2.89,trim,"steel"),
      ]),
      box(0,d+.92,4.8,2.28,.67,3.65,trim),box(0,d+1.7,4.8,1.6,.66,3.07,"ink"),
      box(0,d+2.88,1.02,w+.4,3.41,.87,"tan"),
      ...seq(style==="flat"?3:5,i=>box(0,d+.63+i*1.02,awning+1.6-i*.58,w+.9,.6,.53,i%3===0?"deep":roof)),
      ...[-w+.62,w-.62].map(x=>box(x,d+4.62,awning*.44,.54,.58,awning*.43,trim)),
      box(0,d+.93,awning+4.75,Math.min(w-.35,sign.length*1.65),.57,2.71,style==="gable"?"iv":"deep"),
      ...letters(sign,d+1.54,awning+2.7,style==="gable"?"deep":"iv",.65),
      ...side,
    ];
  }

  const storefronts = [
    place("Fritz Snitzler’s Saloon",[
      ...shop({w:13,d:11,h:14,wall:"tan",trim:"clay",roof:"wood",sign:"SALOON",style:"tall"}),
      ...[-7,-5,6,8].map((x,i)=>box(x,12,5.6,.68,.52,1.1,i%2?"gold":"moss")),
      box(-6,16,2.31,3.31,.91,.57,"wood"),
    ],[[-1,94,2.08]]),
    place("Turnverein Hall",shop({w:15,d:13,h:18,wall:"iv",trim:"tea",roof:"slate",sign:"HALL",style:"pediment"}),
      [[-2,-113,2.02]]),
    place("J.P. Allen Drug Store",[
      ...shop({w:14,d:13,h:17,wall:"iv",trim:"moss",roof:"slate",sign:"DRUGS",style:"pediment",annex:true}),
      ...[-9,-7,-5,5,7,9].map((x,i)=>box(x,15,5.2,.53,.52,.9+i%2*.5,i%2?"ice":"sea")),
    ],[[-3,177,1.94]]),
    place("Zimmerly Hardware",[
      ...shop({w:12,d:12,h:18,wall:"ash",trim:"tea",roof:"deep",sign:"HARDWARE",style:"tall",annex:true}),
      ...[-7,7].map(x=>box(x,16.3,2.6,2.52,1.52,1.55,"tea")),
    ],[[149,-264,1.85]],heading+90),
    place("Thomas Shaw Music Store",[
      ...shop({w:11,d:10,h:13,wall:"iv",trim:"sea",roof:"slate",sign:"MUSIC",style:"pediment"}),
      box(-7,14.55,3.91,2.74,.63,2.56,"tea"),box(-7,15.24,4.41,2.32,.52,.65,"tan"),
    ],[[200,-267,1.91]],heading+90),
    place("O’Hara’s Barber Shop",[
      ...shop({w:10,d:9,h:12,wall:"foam",trim:"sea",roof:"slate",sign:"BARBER"}),
      ...seq(6,i=>box(7,14,2.7+i*.91,.65,.59,.54,i%2?"red":"iv")),
    ],[[271,-265,1.88]],heading+90),
    place("Fechheimer’s Dry Goods",[
      ...shop({w:15,d:13,h:15,wall:"moss",trim:"iv",roof:"deep",sign:"DRY GOODS",style:"tall"}),
      ...[-8,-5,5,8].map((x,i)=>box(x,15.07,5.68,1.05,.58,1.88,i%2?"apr":"tan")),
    ],[[353,-276,2.05]],heading+90),
    place("Wichita City Eagle Print Shop",[
      ...shop({w:14,d:12,h:17,wall:"ash",trim:"deep",roof:"slate",sign:"EAGLE",style:"tall",annex:true}),
      box(8,16,3.3,2.35,.69,2.1,"wood"),box(8,16.68,3.85,1.72,.5,1.34,"iv"),
    ],[[432,-269,2.11]],heading+90),
    place("Harness and Saddlery",[
      ...shop({w:13,d:12,h:12,wall:"tea",trim:"tan",roof:"wood",sign:"SADDLES",style:"gable"}),
      ...[-8,6].map(x=>ring(x,14.3,6,1.5,.51,"y","wood")),
    ],[[510,-271,1.98]],heading+90),
    place("A. K. Masters General Store",[
      ...shop({w:16,d:12,h:17,wall:"tan",trim:"tea",roof:"slate",sign:"GENERAL",style:"tall",corner:1,annex:true}),
      box(-7,15.1,2.76,2.8,1.55,1.34,"tea"),box(7,15.25,3.12,2.36,1.7,1.61,"wood"),
    ],[[600,-271,2.14]],heading+90),
    place("Finlay Ross Furniture Shop",[
      ...shop({w:14,d:14,h:15,wall:"iv",trim:"moss",roof:"slate",sign:"FURNITURE",style:"pediment"}),
      ...[-7,7].flatMap(x=>[box(x,18,2.16,1.55,1.66,.57,"tan"),box(x,17.05,4.32,1.51,.58,1.75,"wood"),
        ...[-1,1].map(s=>box(x+s,18.6,.96,.53,.56,.96,"tea"))]),
    ],[[735,-274,2.08]],heading+90),
    place("Arkansas Valley Bank",[
      ...shop({w:13,d:12,h:21,wall:"red",trim:"tan",roof:"deep",sign:"BANK",style:"tall"}),
      ...[-10,10].map(x=>box(x,13.61,7,.93,.71,6.02,"tan")),
    ],[[824,-270,2.09]],heading+90),
    place("Klentz Dressmaking and Millinery",shop({w:12,d:11,h:13,wall:"iv",trim:"wood",roof:"slate",sign:"DRESSES",style:"pediment"}),
      [[898,-266,1.95]],heading+90),
    place("Baldwin Photographic Gallery",shop({w:11,d:9,h:13,wall:"ice",trim:"wood",roof:"slate",sign:"PHOTO"}),
      [[968,-262,1.86]],heading+90),
    place("City Marshal’s Office",[
      ...shop({w:10,d:9,h:10,wall:"tan",trim:"iv",roof:"wood",sign:"MARSHAL"}),
      ...[-7,7].flatMap(x=>[-1,1].map(s=>box(x+s,-9.9,6.7,.55,.53,2.3,"deep"))),
    ],[[131,345,1.84]],heading-90),
    place("Meat Market",[
      ...shop({w:12,d:11,h:14,wall:"iv",trim:"tea",roof:"deep",sign:"MARKET",style:"gable",corner:1}),
      box(6.72,-15.1,4.82,5.14,4.45,4.7,"iv"),...seq(4,i=>box(6.72,-19+i*2.27,9.5+i*.64,5.75,1.16,.58,"slate")),
      box(6.72,-19.91,3.86,2.77,.64,3.13,"tea"),...[-1,1].map(s=>rod(6.72,-20.61,1,6.72+s*2.5,-20.61,6.53,.53,"tan")),
    ],[[202,348,2.03]],heading-90),
  ];

  const workshops = [
    place("G.A. Millar Blacksmith Shop",[
      box(-5,-.8,7.6,10.3,12.4,7.5,"wood"),...gable(-5,-.8,15.4,11.7,13,6,"deep"),
      box(-5,13.8,1.11,10.4,6.45,1.03,"wood"),box(-5,11.85,5.35,4,.65,4.82,"ink"),
      box(-5,12.55,12.6,7.5,.58,1.64,"tan"),
      box(-5,-13.25,6.1,4.7,.84,5.62,"deep"),box(-5,-13.45,10.5,5.1,.82,.55,"tan"),
      ...seq(5,i=>box(4.2+i*2.93,-10,15.9-i*1.03,1.51,10.5,.58,"slate")),
      ...[-20,-1].map(y=>box(15.6,y,5.64,.75,.71,5.53,"wood")),
      box(11,-12.6,.95,5.5,8.5,.91,"tea"),box(-12,-8,19.5,1.65,1.75,7.11,"tea"),
      box(-12,-8,26.5,1.92,1.99,.61,"deep"),box(9,-18,2.7,1.72,1.73,2.62,"wood"),
      box(9,-18,5.54,3.75,1.17,.61,"steel"),box(13,-5,3,1.72,1.74,2.04,"wood"),
      ...[-1,1].map(s=>rod(14,-7,3.8,14,-5+s*2,8.2,.5,"deep")),
    ],[[288,351,2.04]],heading-90),
    place("Wichita Carriage Works",[
      box(0,-.3,9.5,15.8,14.5,9.39,"clay"),...gable(0,-.3,19,17.3,15.5,7,"slate"),
      ...seq(7,i=>box(0,-15.55,2.6+i*2.45,15.35,.56,.53,i%3===0?"tea":"clay")),
      ...[-7,7].flatMap(x=>[box(x,-15.65,6.55,5.95,.73,6.24,"tan"),box(x,-16.35,6.48,5.06,.54,5.41,"ink"),
        box(x,-18.2,.8,6.19,2.54,.75,"tea"),box(x,-16.56,2.17,4.91,.88,.81,"wood")]),
      ...[-14,0,14].map(x=>box(x,-21.2,5.64,.71,.66,5.54,"wood")),
      ...seq(5,i=>box(0,-15.14-i*1.53,14.09-i*.73,16.2,.82,.54,i%3===0?"deep":"slate")),
      box(-9,-21.6,3.4,3.6,.92,.53,"wood"),ring(-12,-21.4,4.15,3.38,.57,"y","tan"),
      ...windowSide(-15.9,-2.5,10.34,4.11,3.72,"tan","steel"),
      box(0,14.7,5.6,5,.72,4.88,"deep"),box(0,17.35,.86,15.8,3.82,.83,"wood"),
      box(0,15,15.15,11,.58,2.39,"tea"),...letters("CARRIAGE",15.65,13.17,"tan",.61),
    ],[[804,375,2.08]],heading-90),
    place("Livery Stable",[
      box(0,0,6.96,17.1,13.6,6.93,"tea"),
      ...seq(8,i=>box(0,0,14.1+i,18.1,14.6-i*1.78,.51,i<2?"deep":"slate")),
      ...seq(6,i=>box(0,-14.44,2.1+i*2.1,17,.56,.53,i%3===0?"tan":"wood")),
      box(0,-14.46,6.1,6.66,.75,5.9,"deep"),box(0,-15.26,5.96,5.99,.56,4.88,"wood"),
      ...[-1,1].map(s=>rod(0,-16.1,2.05,s*5.42,-16.11,9.8,.59,"tan")),
      box(8,-14.78,10.1,3.1,.59,2.39,"tan"),box(8,-15.45,10.1,2.16,.5,1.65,"deep"),
      box(-11,-17.1,1.3,5.09,2.54,1.28,"wood"),box(-11,-17.17,2.46,4.6,1.72,.54,"tea"),
      box(0,14,5.35,5.25,.62,4.66,"deep"),box(0,17.61,.68,16.9,3.61,.66,"tan"),
    ],[[901,374,2]],heading-90),
    place("Carpenter’s Shop",[
      box(-5,-1,6.1,8.67,11.25,6.07,"tan"),...gable(-5,-1,12.32,10.12,11.96,5,"wood"),
      ...seq(5,i=>box(3+i*2.34,-7.3,13.05-i*.93,1.19,10.7,.53,"slate")),
      ...[-17.5,2.91].map(y=>box(12.4,y,4.53,.68,.68,4.5,"wood")),
      ...windowFace(-5,-12.66,7.65,3.12,2.95,"wood","steel",-1),
      box(7.8,-14.5,2.25,3.4,2.1,2.1,"wood"),box(7.8,-14.5,4.3,4.15,2.48,.6,"tan"),
      ...seq(5,i=>box(7.8,-19,1.2+i*.68,5.13,1.16,.52,i%2?"tea":"tan")),
      box(-5,11.23,4.95,2.66,.63,4.16,"deep"),box(-5,15.7,.9,8.98,4.86,.81,"wood"),
    ],[[991,370,1.94]],heading-90),
  ];

  const railV = 461;
  const railEnds = [[284,railV],[1083,railV]];
  const scaleU = 478, scaleV = 411, elevatorU = 384, elevatorV = 417, depotU = 599, depotV = 518;
  const crossing = 695;
  const northLane = [[234,-486],[234,-303],[233,-224],[239,-165],[276,-119],[327,-101]];
  const yardLane = [[crossing,550],[crossing,railV],[crossing,278],[690,232],[656,189],[603,158],[553,142]];
  const traffic = [
    place("Arkansas Valley Grain Elevator",[
      box(0,0,14.27,10.5,10.5,14.3,"tan"),box(0,-.2,34.2,7.45,7.6,9.2,"tan"),
      ...seq(13,i=>box(10.73,0,2+i*2.0,.57,10.26,.52,i%3===0?"iv":"tan")),
      ...seq(6,i=>box(0,0,26.08+i*.91,11.85-i*.69,11.43-i*.61,.53,i<2?"deep":"slate")),
      ...gable(0,-.2,43.26,8.85,8.36,4,"slate"),
      ...[7.6,15.7,23.8].map(z=>box(0,10.73,z,10.57,.55,.56,"iv")),
      box(0,10.72,20.65,8.8,.56,1.72,"iv"),box(0,11.45,20.85,7.8,.6,.55,"tea"),
      ...windowSide(7.6,-.4,36.1,1.95,3.33,"iv","slate"),
      box(0,10.9,6.45,4,.6,6.03,"deep"),
      // 線路側に積込口、反対の妻面に荷馬車の上り口。
      box(-6.8,12,12.5,3.8,1.97,3.35,"wood"),rod(-6.8,13,11.6,-6.8,20.3,7.95,1.37,"wood"),
      box(8.5,-1.1,12.2,3.17,5.1,5.65,"void"),box(6.45,-1.1,12.2,.56,4.35,5.10,"deep"),
      ...[-6.15,4].map(y=>box(10.8,y,12.25,.75,.56,5.6,"tea")),box(10.8,-1.1,17.49,.71,5.48,.58,"iv"),
      ...seq(16,i=>box(11+i*.99,-1.1,8.08-i*.51,.62,4.32,.55,"wood")),
      ...[13,17,21,25].flatMap((x,i)=>[-4.8,2.6].map(y=>box(x,y,3.45-i*.79,.62,.59,3.3-i*.77,"wood"))),
      rod(10.8,3.52,9,26.1,3.52,1.07,.51,"tan"),rod(10.8,-5.62,9,26.1,-5.62,1.07,.51,"tan"),
    ],[[elevatorU,elevatorV,1.87]],heading+90),
    place("Arkansas Valley Scale House",[
      box(0,-3,6.7,8.5,6.75,6.9,"tan"),...gable(0,-3,13.55,9.5,7.86,6,"slate"),
      ...windowFace(0,4.1,7.05,3.06,3.25,"tea","steel"),
      box(0,-11,4.64,2.6,.62,3.5,"deep"),box(0,14.25,.51,13,8,.53,"wood"),
      ...seq(15,i=>box(-12+i*1.72,14.25,1.04,.52,7.35,.53,i%3===0?"tan":"wood")),
      ...[-12.7,12.7].map(x=>box(x,14.25,.45,.57,8.4,.48,"steel")),
    ],[[scaleU,scaleV,1.72]],heading-90),
    place("Wichita and Southwestern Depot",[
      box(0,-.5,7.55,18,12.5,7.5,"red"),box(1,13.8,7.42,5.45,3.46,6.04,"tea"),
      ...seq(7,i=>box(0,-.5,15+i,20.4,16.17-i*2.15,.51,i<2?"deep":"slate")),
      ...seq(5,i=>box(1,13.8,15+i,7.0-i*1.2,4.43,.55,"deep")),
      ...[-12,-5.8,1,9.5].flatMap(x=>windowFace(x,x===1?17.33:12.45,7.65,2.16,3.04,"iv","slate")),
      ...[-12,10].flatMap(x=>windowFace(x,-13.15,8.3,2.33,3,"iv","steel",-1)),
      box(0,-13.31,6.72,4.86,.62,4.64,"moss"),box(0,-14.03,6.65,4.04,.56,4.22,"deep"),
      box(0,-14.66,2.55,5.1,.95,.51,"wood"),box(0,-16.07,1.32,5.21,1.2,.62,"tan"),
      box(14.65,12.75,6.55,2.8,.71,5.14,"moss"),box(14.65,13.46,6.5,2.08,.56,4.73,"deep"),
      box(-7,11.85,15.65,10,.8,2.55,"iv"),...letters("WICHITA",12.53,13.5,"deep",.65),
      box(0,17,1.31,23.6,8.72,1.28,"wood"),
      ...seq(18,i=>box(-23+i*2.7,17,2.32,1.32,8.7,.52,i%4===0?"tan":"wood")),
      ...[-1,1].flatMap(s=>seq(5,i=>box(s*(24+i*1.07),17,2.3-i*.52,.61,8.6,.51,"wood"))),
      ...[-19,19].flatMap(x=>[box(x,14,3.98,2.7,1.36,1.52,"tea"),box(x,14,5.3,2.86,1.46,.53,"tan")]),
    ],[[depotU,depotV,1.88]],heading-90),
    along("Railroad ties and steel rails",[
      ...seq(4,i=>box(-12+i*8,0,.57,1.18,5.5,.62,"wood")),
      ...[-3.4,3.4].flatMap(y=>[box(0,y,1.45,16.51,.58,.60,"deep"),box(0,y,2.09,16.51,.53,.52,"steel")]),
    ],32,[railEnds],true),
    along("Railroad crossing planks",[
      ...[-6.3,-5,-1.9,0,1.9,5,6.3].map((y,i)=>box(0,y,1.55,12.64,.74,.51,i%2?"tan":"wood")),
    ],24,[[[crossing-17,railV],[crossing+17,railV]]],true),
    place("Grain freight car",[
      ...[-9.15,9.15].flatMap(x=>[-1.94,1.94].map(y=>ring(x,y,3.48,1.47,.55,"y","deep"))),
      box(0,0,5.14,14.5,3.55,1.03,"deep"),box(0,0,7.22,13.53,3.94,1.8,"tea"),
      box(0,0,12.5,13.53,3.94,3.48,"tea"),box(0,0,16.28,14.05,4.32,.59,"deep"),
      ...[-7.78,7.78].flatMap(x=>[box(x,-4.07,11.43,5.44,.57,4.53,"wood"),box(x,4.07,11.43,5.44,.57,4.53,"wood"),
        rod(x-4.2,4.79,7.7,x+4.2,4.79,15,.48,"tea")]),
      box(0,-3.64,11.77,2.48,1.02,3.43,"void"),box(0,-2.26,11.8,2.18,.53,2.99,"deep"),
      box(0,4.42,11.64,2.82,.72,3.91,"tea"),box(0,5.09,13.59,1.37,.53,.75,"iv"),
      box(0,0,16.96,13.6,2.76,.52,"wood"),...[-1,1].map(s=>box(s*15.2,0,4.5,1.39,.75,.56,"steel")),
    ],[[elevatorU-12.7,railV,1.75]],heading+90),
  ];

  const porchRuns = [
    [[39,-49],[39,-227],[211,-227]],[[254,-227],[647,-227]],[[690,-227],[1008,-227],[1008,-354]],
    [[39,49],[39,244],[71,284],[104,313],[330,313],[353,331],[416,338],[455,352],[583,352],[670,361]],
    [[717,362],[756,336],[1039,336],[1046,405]],
  ];
  const boards = along("Wooden boardwalk",[
    box(0,0,.71,12.6,10.45,.68,"wood"),
    ...seq(7,i=>box(-10.5+i*3.5,0,1.77,1.73,10.34,.52,i%4===0?"tan":"wood")),
  ],24,porchRuns,true);

  const yard = [
    along("Post and rail fences",[
      box(-11,0,3.75,.8,.81,3.86,"wood"),box(0,0,2.55,12.62,.64,.54,"wood"),box(0,0,5.1,12.62,.64,.54,"tan"),
    ],24,[
      [[827,421],[827,442],[753,442]],[[854,440],[923,440]],[[951,440],[1029,440],[1045,422]],
      [[862,-370],[945,-370],[945,-435],[861,-435],[861,-393]],[[32,-365],[109,-365],[109,-455],[59,-455]],
    ]),
    place("Loading wagons",[
      ...[-9,9].flatMap(x=>[-5.2,5.2].flatMap(y=>[
        ring(x,y,3.45,3.1,.64,"y","wood"),rod(x,y,3.45,x,y,6.53,.53,"wood"),
        rod(x-3.1,y,3.45,x+3.1,y,3.45,.57,"tan"),rod(x,-5.6,3.45,x,5.6,3.45,.62,"deep"),
      ])),
      box(0,0,6.63,11.4,4.9,1.43,"tea"),...[-1,1].map(s=>box(0,s*4.45,8.05,10.9,.65,1.58,"wood")),
      box(-10.2,0,8.55,1.17,4.48,2.16,"tan"),...[-1,1].map(s=>rod(11,s*3.8,6.6,21,s*3.8,4.37,.58,"wood")),
      box(-3,0,8.34,3.15,2.94,1.18,"tan"),
    ],[[510,385,1.32],[742,401,1.45],[421,-328,1.45,heading+90],[-100,221,1.55]],heading+90),
    place("Barrels and freight crates",[
      box(3,0,1.96,2.65,2.5,2,"tan"),box(3,0,3.87,2.7,2.55,.53,"wood"),
      box(3,-2.62,2.18,2.7,.56,.56,"wood"),oval(-2,0,2.4,2.58,2.55,2.62,"tea"),
      ...[.86,3.36].map(z=>oval(-2,0,z,2.39,2.42,.58,"deep")),
    ],[[421,386,1.16],[541,507,1.26],[617,509,1.07],[324,329,1.39],[790,413,1.3],
      [579,-230,1.03],[447,-231,1.05],[809,-324,1.24],[975,-334,1.11]],heading+90),
    place("Spoked wheels and a carriage frame",[
      ...[-7.6,7.6].flatMap(x=>[-4.1,4.1].flatMap(y=>[
        ring(x,y,4.1,3.65,.61,"y","wood"),rod(x,y,.51,x,y,7.6,.52,"tan"),
        rod(x-3.5,y,4.1,x+3.5,y,4.1,.52,"tan"),rod(x,-4.25,4.13,x,4.25,4.13,.73,"deep"),
      ])),
      ...[-2.67,2.67].map(y=>box(0,y,6.45,10.5,.79,.61,"tea")),
      ...[-6,5.5].map(x=>box(x,0,6.01,.75,3.26,.62,"deep")),box(-5,0,8.34,2.72,2.74,.54,"wood"),
    ],[[800,434,1.31]],heading-90),
    place("Sawn boards at the carpenter’s yard",[
      ...[-3.4,3.4].map(y=>box(0,y,.67,6.23,.74,.72,"wood")),
      ...seq(5,i=>box(i*.36-.82,0,1.51+i*.69,5.95+(i%3)*.86,3.55,.53,i%2?"wood":"tan")),
      ...[-4.3,4.3].map(x=>box(x,0,2.89,.67,3.85,.54,"tea")),
    ],[[989,428,1.46],[1015,415,1.11],[415,-366,1.36],[931,-352,1.18]],heading+90),
    place("Woodpile beside the back door",[
      ...seq(6,i=>rod(-4.9+i*1.93,-3.6,1.04,-4.4+i*1.87,3.8,1.04,.91,"wood")),
      ...seq(5,i=>rod(-3.8+i*1.92,-3.55,2.51,-3.3+i*1.87,3.82,2.51,.86,"tea")),
      ...seq(4,i=>rod(-2.84+i*1.92,-3.57,3.93,-2.42+i*1.87,3.83,3.93,.81,"tan")),
    ],[[301,402,1.4],[423,-326,1.21],[567,-318,1.27],[921,426,1.5],[954,-410,1.26]],heading+90),
    place("Rear-yard storage sheds",[
      box(0,0,4.83,6.95,7.05,4.78,"wood"),...gable(0,0,9.84,7.77,7.99,5,"slate"),
      box(0,7.24,4.25,3.35,.62,3.77,"tea"),box(0,7.98,4.17,2.46,.57,3.27,"deep"),
      ...windowSide(-7,-1.75,5.76,1.65,1.91,"tan","slate"),
    ],[[79,-409,1.54],[331,-383,1.4],[588,-387,1.53],[793,-377,1.63]],heading+90),
    place("Water troughs and feed bins",[
      ...[-3.8,3.8].map(x=>box(x,0,.86,.81,2.35,.88,"wood")),
      box(0,0,1.92,4.61,2.14,1.13,"wood"),box(0,0,3.11,3.93,1.51,.56,"deep"),
      ...[-1,1].map(s=>box(0,s*2.02,3.13,4.8,.53,.53,"tan")),
    ],[[878,417,1.47],[945,422,1.24],[834,-376,1.05]],heading+90),
    along("Kitchen-garden rows",[
      ...[-7,0,7].flatMap((x,i)=>[oval(x,0,1.55,2.64,2.11,1.61,"moss"),
        oval(x+.6,i%2?.56:-.56,2.82,1.31,1.35,1.57,"lime")]),
    ],21,[-418,-404,-390].map(v=>[[876,v],[930,v]])),
  ];

  const bank = [[-620,689],[-177,661],[154,642],[362,658],[585,696],[792,750],[984,794],[1430,860]];
  const waterline = bank.map(([u,v])=>[u,v+18]);
  const southBank = bank.map(([u,v])=>[u,v+250]);
  const canopy = [
    place("Riverbank cottonwoods",[
      rod(0,0,0,.5,0,18,1.27,"wood"),rod(.4,0,10,-5,1,20,.78,"wood"),rod(.4,0,12,6,-1,22,.78,"wood"),
      oval(-3,2,20,8.6,8.1,7.8,"moss"),oval(6,-2,22.5,7.2,6.9,7.2,"moss"),
      oval(0,0,27,8,7.6,6.3,"moss"),oval(1,1.5,29.1,5.88,6,4.45,"lime"),
    ],[[-268,611,1.9],[-187,634,2.14],[-121,595,1.71],[-51,628,1.92],[46,603,1.65],
      [99,615,1.91],[158,586,1.67],[224,620,2.02],[292,591,1.79],[353,627,2.19],
      [419,621,1.87],[466,651,2.02],[512,632,1.67],[657,653,1.95],[727,668,1.73],
      [-115,-372,1.61],[-64,-440,1.88],[30,-409,1.79],[83,-467,2.05],[213,-480,1.68],[265,-434,1.73],
      [438,-405,1.81],[483,-465,1.78],[644,-481,1.65],[747,-423,1.79],[886,-482,1.62],[970,-424,1.81]]),
    place("Willows and reeds",[
      rod(0,0,0,-1.2,0,9,.82,"wood"),oval(-1.2,0,11,6.59,5.35,5.81,"moss"),
      oval(-5,1,8,3.21,3.12,4.73,"moss"),oval(3.3,-1,9.4,3.56,3.43,5.11,"lime"),
      ...[-5,0,5].map((x,i)=>rod(x,5,0,x+i-1,5,3.51+i*.64,.58,"moss")),
    ],[[-20,629,1.72],[137,632,1.82],[206,636,1.38],[259,636,1.73],[332,646,1.58],
      [394,665,1.72],[502,668,1.81],[556,679,1.44],[693,701,1.74],
      [21,-390,1.52],[378,-406,1.33],[546,-409,1.61],[807,-452,1.74]]),
  ];

  registerRegionalField({
    country:"usa",id:20,key:"kansas",place:"カンザス州",name:"オールド・カウタウンの土の大通り",
    site:"ウィチタ、オールド・カウタウン博物館",landmark:"サザンホテル",
    description:"サザンホテルは、白い板張りの偽正面と、四本の柱が支える二階のバルコニーが目印。板歩道には酒場や薬局、新聞印刷所が軒を連ねる。街区の裏手で枝分かれする荷馬車道は、穀物の秤台と倉庫の搬入口へ続き、踏切を渡るとウィチタ・アンド・サウスウェスタン鉄道の駅に着く。土の通りを広げ、駅から南のアーカンソー川までを一望できるように地区の間隔を縮めた。",
    sources:[
      ["博物館の会場案内図（商店街・荷役場・駅の位置）","https://www.wichita.gov/DocumentCenter/View/38625/Cowtown-Map-PDF"],
      ["米国国立公園局の資料に載る会場図（通り・線路・川の位置）","https://npgallery.nps.gov/GetAsset/07681e47-36a9-4afd-a655-fae238e53e8d/#page=13"],
      ["ウィチタ市の建物・収蔵品案内（ホテルの外観と鉄道施設）","https://www.wichita.gov/2067/Historic-Structures-Collections"],
      ["サザンホテルの外観写真","https://photos.legendsofamerica.com/ks-wichita/h5E58CB89"],
      ["商店街と穀物倉庫の外観写真","https://photos.legendsofamerica.com/blog/2015/10/a-kansas-roadtrip-to-old-cowtown-museum"],
      ["ウィチタ市の穀物倉庫・秤量所の案内（搬入ランプ・貨車への積み込み）","https://www.wichita.gov/Facilities/Facility/Details/-334"],
    ],
    fortScale:2.32,fort,
    terrain:{
      type:"town",base:"land",path:"dirt",horizon:-740,
      colors:{sky:"#bfd8dd",haze:"#a7b5a2",ground:"#979257",rock:"#886a4c",meadow:"#a09d5e",
        shadeGrass:"#788550",bankGrass:"#829553",road:"#ceb188",shoulder:"#bba071",wornEarth:"#c2a47b",
        wheelRut:"#b69870",alley:"#b49772",yard:"#a78962",gardenEarth:"#937653",ballast:"#997f66",
        riverSand:"#b59a6b",shallows:"#719999",river:"#527f8c"},
      walkableMaterials:["ground","meadow","shadeGrass","road","shoulder","wornEarth","wheelRut","alley","yard"],
      features:[
        area("meadow",rect(-700,-770,1410,1050),level,34),
        area("bankGrass",[[-670,519],[196,548],[344,569],[552,597],[790,639],[1046,702],[1430,747],...bank.slice().reverse()],level,20),
        area("riverSand",[...bank,...southBank.slice().reverse()],22,22),
        area("shallows",[...waterline,...southBank.map(([u,v])=>[u,v-17]).reverse()],14,19),
        area("river",[...bank.map(([u,v])=>[u,v+53]),...southBank.map(([u,v])=>[u,v-38]).reverse()],12,38),
        area("shadeGrass",[[-450,-473],[-130,-345],[44,-356],[184,-434],[349,-367],[456,-410],[634,-365],
          [779,-416],[1071,-361],[1260,-488],[1274,-700],[-450,-702]],level,28),
        area("yard",rect(69,-371,1043,-222),level,11),
        area("yard",[[82,324],[193,328],[320,330],[351,358],[424,358],[468,362],[570,350],[661,356],
          [708,351],[775,327],[1100,321],[1097,451],[750,454],[655,574],[480,542],[300,519],[157,454],[80,445]],level,14),
        area("yard",rect(-121,-230,180,241),level,23),
        area("gardenEarth",rect(868,-426,938,-381),level,9),
        strip("alley",[[-34,-347],[122,-349],[305,-344],[463,-347],[654,-352],[849,-356],[1029,-354]],18),
        strip("alley",[[88,411],[195,414],[290,410],[346,416],[424,405],[451,386],[557,387],[647,399],[751,430],[1049,427]],17),
        strip("alley",[[679,-511],[668,-347],[667,-225],[657,-178]],20),
        strip("alley",[[548,540],[621,548],[crossing,550],[661,582],[628,602],[502,590],[363,567],[230,561]],11),
        strip("alley",[[crossing,479],[677,486],[652,486],[631,486]],10,level,6),
        strip("alley",[[41,-231],[44,236],[70,282],[100,315],[145,322]],21,level,12),
        strip("ballast",railEnds,12),
        area("shoulder",[[-226,-208],[41,-239],[503,-239],[851,-239],[1056,-233],[1156,-220],[1226,-221],
          [1338,-264],[1450,-302],[1450,-100],[1348,-87],[1251,-68],[1180,12],[1134,110],[1053,228],
          [1037,313],[721,313],[499,282],[214,313],[-69,316],[-229,216]],level,17),
        area("road",[[-220,-186],[60,-216],[351,-215],[704,-214],[1019,-216],[1137,-197],[1210,-190],
          [1298,-228],[1410,-255],[1450,-251],[1450,-128],[1370,-115],[1280,-110],[1210,-74],[1145,14],
          [1118,115],[1053,205],[1001,239],[694,254],[363,246],[97,253],[-218,192]],level,21),
        strip("wornEarth",[[-194,-165],[62,-179],[368,-180],[711,-179],[1069,-175],[1180,-153]],6,level,5),
        strip("wornEarth",[[-165,148],[98,171],[420,173],[751,169],[971,166],[1070,148],[1120,80]],7,level,5),
        strip("wornEarth",northLane,19,level,11),strip("wornEarth",yardLane,19,level,11),
        strip("wornEarth",[[981,133],[1037,157],[1074,218],[1076,283],[1052,326],[1046,385]],20,level,11),
        ...[-7,7].flatMap(offset=>[
          strip("wheelRut",[[-130,-103],[42,-99],[207,-103],[327,-101],[540,-101],[693,-95],[877,-103],
              [1040,-99],[1120,-101],[1192,-115],[1332,-174],[1423,-188]]
            .map(([u,v])=>[u,v+offset]),3.7,level,3.1),
          strip("wheelRut",[[244+offset,-273],[233+offset,-224],[239+offset,-165],[276+offset,-119],[318,-101+offset]],3.7,level,3.1),
          strip("wheelRut",[[553,142+offset],[603,158+offset],[656,189+offset],[690+offset,232],[crossing+offset,278],
            [crossing+offset,railV-10]],3.8,level,3.3),
          strip("wheelRut",[[-95,131+offset],[109,133+offset],[279,135+offset],[553,142+offset],[798,138+offset],
            [981,133+offset],[1046,147+offset],[1091,109+offset],[1130,53+offset],[1174,-41+offset],
            [1213,-91+offset],[1269,-119+offset],[1385,-153+offset]],3.8,level,3.3),
        ]),
        strip("wornEarth",[[356,415],[418,415],[452,389],[521,388],[565,395]],6,level,4),
      ],
    },
    props:[boards,...storefronts,...workshops,...traffic,...yard,...canopy],
  });
})();
