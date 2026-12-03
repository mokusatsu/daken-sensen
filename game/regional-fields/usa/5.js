"use strict";

(() => {
  const {heading} = battleArt.camera;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const court = 35, fortScale = 1.8;
  // フォーダイス浴場の西玄関からマウンテン通りへ進む。v の正側がアーリントン・ローン。
  const view = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material, points, h = 0, edge = 6) =>
    ({shape:"area",material,points:points.map(view),level:court+h,edge});
  const line = (material, points, width, h = 0, edge = 3) =>
    ({shape:"line",material,points:points.map(view),width,level:court+h,edge});
  const prop = (label, parts, at, options = {}) => ({label,parts,at:at.map(view),...options});
  const rect = (a,b,c,d) => [[a,b],[c,b],[c,d],[a,d]];
  const seq = (n, start = 0, step = 1) => Array.from({length:n},(_,i)=>start+i*step);
  const block = (x,y,z,w,d,h,material,round = .12) => ["b",x,y,z,w,d,h,round,material].join(" ");
  const oval = (x,y,z,w,d,h,material) => ["e",x,y,z,w,d,h,material].join(" ");
  const rod = (x,y,z,a,b,c,r,material) => ["l",x,y,z,a,b,c,r,material].join(" ");
  const cone = (x,y,z,h,lower,upper,material) => ["t",x,y,z,h,lower,upper,1,material].join(" ");
  const emitterMarker = [block(0,0,.2,.43,.43,.45,"sea",0)];

  function fortBlock(u0,u1,v0,v1,z0,z1,material) {
    const s=2*fortScale;
    return block(-(v0+v1)/s,(u0+u1-152)/s,(z0+z1)/s,(v1-v0)/s,(u1-u0)/s,(z1-z0)/s,material);
  }
  const ford = [
    fortBlock(-95,43,-85,85,0,3.5,"ash"),
    fortBlock(-94,-37,-67,67,3.5,21,"iv"),
    fortBlock(-94,-37,-67,67,21,31,"tan"),
    fortBlock(-96,-36,-69,69,31,34,"ash"),
    fortBlock(-53,42,-86,86,3.5,16,"iv"),
    fortBlock(-53,42,-86,86,16,43,"sun"),
    fortBlock(-55,45,-89,89,15,17,"iv"),
    fortBlock(-56,46,-90,90,42,46,"iv"),
    fortBlock(-56,47,-90,90,45,48,"sea"),
    ...seq(9).map(i=>fortBlock(-52+i*4,46-i*4,-88+i*.75,88-i*.75,47+i*1.45,49+i*1.45,
      i%3===0?"tea":"red")),
    ...seq(7,-73,24).flatMap((v,i)=>[
      fortBlock(41,44,v-7,v+7,27,34,"iv"),
      fortBlock(43,45,v-5,v+5,28,33,"deep"),
      fortBlock(44,46,v-.8,v+.8,27,34,"tan"),
      fortBlock(43,47,v-7,v+7,26,28,"iv"),
      fortBlock(41,44,v-7,v+7,35,42,"iv"),
      oval(-v/fortScale,(45-76)/fortScale,38/fortScale,6/fortScale,2/fortScale,4.8/fortScale,"ink"),
      fortBlock(44,47,v-7,v+7,34,36,"iv"),
      fortBlock(42,44,v-9.8,v-9.1,18,41,i%2?"tan":"clay"),
    ]),
    ...seq(5,-41,17).flatMap(u=>[
      fortBlock(u-5,u+5,86,89,26,33,"iv"),
      fortBlock(u-3,u+3,88,90,27,32,"deep"),
      fortBlock(u-5,u+5,86,89,35,42,"iv"),
      fortBlock(u-3,u+3,88,90,36,40,"deep"),
    ]),
    ...seq(6).map(i=>fortBlock(-42+i*2.4,-16-i*1.6,84,90,46+i*1.65,49+i*1.65,"sun")),
    oval(-90/fortScale,(-27-76)/fortScale,48/fortScale,1.7,3.55,3.55,"iv"),
    oval(-91/fortScale,(-27-76)/fortScale,48/fortScale,1.4,2.2,2.2,"ash"),
    ...[-65,-49,-31,31,49,65].flatMap(v=>[
      fortBlock(41,45,v-4,v+4,5,12.5,"tea"),
      fortBlock(44,46,v-2.8,v+2.8,6,11,"deep"),
      fortBlock(43,46,v-5,v+5,12,14,"iv"),
    ]),
    fortBlock(41,63,-18,18,3,18,"iv"),
    fortBlock(62,68,-15,15,2.5,16,"ink"),
    fortBlock(65,69,-12,-1,3.3,14,"wood"),fortBlock(65,69,1,12,3.3,14,"wood"),
    fortBlock(68,70,-10,-2.5,7,13.5,"deep"),fortBlock(68,70,2.5,10,7,13.5,"deep"),
    fortBlock(67,70,-16,-13,2,17,"iv"),fortBlock(67,70,13,16,2,17,"iv"),
    fortBlock(66,70,-16,16,15.5,17.8,"iv"),
    fortBlock(44,72,-54,54,26,28,"sea"),
    fortBlock(69,73,-54,54,25.5,26.6,"deep"),
    ...seq(13,-48,8).map(v=>fortBlock(70,73,v-2.4,v+2.4,24.5,26.25,"moss")),
    ...[-50,-26,26,50].map(v=>fortBlock(46,49,v-1.7,v+1.7,3,26,"deep")),
    fortBlock(39,57,-52,52,0,3,"iv"),
    fortBlock(52,69,-16,16,0,3.1,"iv"),
    fortBlock(67,73,-15,15,0,2.2,"ash"),
    fortBlock(72,76,-14,14,0,1.1,"iv"),
    ...[-21,21].map(v=>fortBlock(47,51,v-1,v+1,2.5,7,"slate")),
    fortBlock(-88,-82,41,50,31,41,"clay"),
  ];
  const fortTones = {
    sun:["#a57b4c","#c6a36e","#e1bc80"], tan:["#8b715b","#ad8c69","#c4a482"],
    iv:["#a99f8b","#dacdb3","#efe1c8"], ash:["#80796d","#aaa08c","#c2b8a1"],
    sea:["#284d49","#47766a","#759481"], deep:["#303836","#454945","#666763"],
    red:["#743b31","#9e543e","#ba6e52"], tea:["#694034","#8c543a","#aa714f"],
    clay:["#8a614c","#ae8660","#d1a474"], moss:["#4c5e42","#6b835c","#93a681"],
    wood:["#594033","#775844","#9f775a"], ink:["#222525","#36352c","#514735"],
    slate:["#514f48","#77736a","#aba492"],
  };

  function windows(x,y,z,w,h) {
    return [block(x,y,z,w+.8,.58,h+.6,"iv"),block(x,y+.65,z,w,.55,h,"deep"),
      block(x,y+.92,z,.35,.48,h,"ash"),block(x,y+.86,z-h-.56,w+1,.8,.48,"iv")];
  }
  function arch(x,y,z,w,h) {
    return [block(x,y,z,w+.7,.64,h*.64,"ash"),oval(x,y,z+h*.58,w+.7,.7,h*.67,"iv"),
      block(x,y+.7,z,w,.57,h*.58,"deep"),oval(x,y+.76,z+h*.56,w,.69,h*.54,"deep")];
  }
  function tiledRoof(y,z,w,d,rise,color) {
    return seq(rise).map(i=>block(0,y,z+i,w-i*.22,Math.max(2,d-i*(d-2)/rise),.58,i===0?"tea":color));
  }
  const maurice = [
    block(0,0,8,25.5,26,8,"iv"), block(0,-1,20,23.5,25,5,"iv"),
    block(0,-1,26,24.5,25.5,1.3,"ash"), block(0,11,28,14,11,2,"moss"),
    ...seq(5).map(i=>block(0,11,30+i,14-.85*i,11-1.6*i,.6,i%2?"deep":"steel")),
    block(0,26.5,13.4,25,1,1,"iv"),block(0,26,1,26,2.3,1,"ash"),
    ...seq(5,-19,9.5).flatMap(x=>[...arch(x,26,5.8,3.15,4.3),...windows(x,24.5,20,2.1,2.8)]),
    ...seq(4,-15,9).map(y=>block(-25.5,y,18,.54,1.6,2.6,"deep")),
  ];
  const quapaw = [
    block(0,0,7,24,24,7,"iv"),block(0,-2,17,22,20,5,"iv"),
    ...tiledRoof(-2,22,23,21,5,"red"),
    oval(0,12,27,11.2,10.8,6.8,"tea"),
    ...seq(7).map(i=>oval(0,12,30+i*.6,11-i*1.03,10.2-i*.9,1.15,["gold","steel","sea","gold","tan","sea","clay"][i])),
    cone(0,12,34,2.6,2.1,1,"deep"),oval(0,12,36.5,1.25,1.25,.85,"gold"),
    block(0,23,10,24.3,1.25,.8,"iv"),
    ...seq(7,-19.8,6.6).flatMap(x=>arch(x,24,4.5,2.45,3.6)),
    ...[-17,-9,9,17].map(x=>block(x,21,16,1.75,.7,2.1,"deep")),
  ];
  function rowBath(width,depth,height,brick,roof) {
    return [block(0,0,height*.48,width,depth,height*.48,brick),
      ...tiledRoof(0,height,width+.6,depth+.7,roof==="red"?5:2,roof),
      block(0,depth,1.2,width+.65,1.25,1.2,"iv"),
      ...[-1,0,1].flatMap(i=>[
        ...arch(i*width*.58,depth,height*.25,Math.min(width/6,2.8),height*.16),
        ...windows(i*width*.58,depth,height*.7,Math.min(width/6,2.4),height*.13),
      ]),
      block(0,depth,2.4,1.5,1,2.35,"deep"),block(-width,-depth*.35,height*.6,.6,2.4,2,"steel"),
    ];
  }

  function market({w,d,h,brick,roof,awning,bays = 3,floors = 2,crest = "band",back = "door",corner = 0}) {
    const trim = brick==="iv" ? "tan" : brick==="tea" ? "clay" : "iv";
    const front = d+.58, rear = -d-.51;
    const pierWidth = Math.min(4.4,w/bays*.73);
    const floorLevels = floors===3 ? [h*.52,h*.80] : [h*.70];
    const positions = seq(bays).map(i=>w*((2*i+1)/bays-1));
    const shell = [block(0,0,.63,w+.39,d+.46,.65,"ash"),block(0,0,h/2,w,d,h/2,brick),
      block(0,-.4,h-.16,w-.29,d-.17,.8,roof),block(0,front,h,w+.49,1.02,.69,trim),
      block(0,rear,h-.13,w+.29,.84,.75,brick),
      ...[-1,1].map(s=>block(s*(w-.33),-.28,h-.11,.67,d+.39,.76,brick))];
    const cornice = crest==="metal" ? [
      block(0,front,h+1.8,w+.44,1.05,1.35,"iv"),block(0,front+.72,h+3.24,w+.73,.8,.59,"tan"),
      block(0,front+.65,h-1.66,w+.30,.77,.62,"tan"),
      ...seq(7,-w*.76,w*.253).map(x=>`v ${x} ${front+1.05} ${h+1.67} 1.63 1.08 .84 sea`),
      ...[-1,1].map(s=>block(s*w*.92,front+.55,h+1.92,1.21,.81,1.66,"iv")),
    ] : crest==="step" ? [
      block(0,front-.37,h+.99,w+.34,.86,.95,brick),block(0,front-.33,h+2.35,w*.63,.93,1.03,brick),
      block(0,front-.29,h+3.48,w*.39,1.02,.84,trim),
      block(0,front+.68,h-1.38,w+.31,.62,.56,trim),
    ] : crest==="scallop" ? [
      block(0,front,h+.64,w+.34,.94,.69,brick),
      ...seq(7,-w*.85,w*.283).map(x=>oval(x,front-.32,h+.83,w*.145,1.34,1.98,brick)),
      block(0,front+.6,h-1.37,w+.50,.76,.60,trim),
    ] : crest==="arch" ? [
      block(0,front,h+.82,w+.42,.84,.63,brick),
      ...positions.map(x=>block(x,front+.63,h-1.42,1.13,.77,1.2,trim)),
      oval(0,front-.62,h+1.05,w*.40,1.48,2.43,brick),
    ] : [block(0,front,h+.81,w+.44,.86,.62,brick),block(0,front+.42,h-.91,w+.54,.93,.70,trim)];
    const store = [
      block(0,front,8.76,w+.21,1.07,.81,trim),block(0,front,3.94,w-.82,1.0,3.02,"ink"),
      block(0,front+.97,1.10,w-.45,.83,.78,brick),
      ...seq(bays+1,-w*.89,w*1.78/bays).map(x=>block(x,front+1.09,4.65,.52,.64,3.39,trim)),
      ...positions.flatMap((x,i)=>[block(x,front+1.17,6.43,pierWidth*.92,.72,.49,"slate"),
        block(x,front+1.26,i===0?3.52:3.88,pierWidth*.63,.62,i%2===0?1.38:1.83,"deep")]),
      ...[w*-.94,w*.94].map(x=>block(x,front+.89,4.97,.79,.84,4.70,brick)),
      ...(awning ? [block(0,front+1.67,8.38,w*.94,1.28,.49,awning),
        block(0,front+2.73,7.6,w*.94,.59,.61,awning)]
        : [block(0,front+1.03,8.02,w*.70,.70,.54,"deep")]),
      ...(crest==="metal" ? positions.map(x=>block(x,front+1.58,h*.55,pierWidth*1.17,.93,.56,awning)) : []),
    ];
    const backDoor = back==="service" ? -w*.35 : w*.52;
    const rearDetails = [block(0,rear,h*.47,w-.51,.68,.62,trim),
      block(backDoor,rear,3.7,2.91,1.24,3.47,trim),block(backDoor,rear-.95,3.41,2.16,1.20,2.91,"ink"),
      block(backDoor,rear-1.27,.46,3.20,1.55,.53,"ash"),
      ...floorLevels.flatMap(z=>positions.filter((_,i)=>i!==0 || bays<3).flatMap((x,i)=>[
        block(x,rear,z,2.67,1.21,2.74,trim),block(x,rear-.98,z+.04,1.85,1.12,2.16,i%3===0?"slate":"deep"),
        block(x,rear-1.07,z-2.42,2.78,1.02,.42,"ash"),
      ])),
      ...[-1,1].flatMap(s=>[-.64,.12,.57].map(f=>block(s*(w+.34),f*d,h*.69,.88,1.26,2.38,"deep"))),
    ];
    if(back==="stair") {
      const stepStart = -w*.69, rise = Math.min(10.4,h*.43), y = rear-2.72, end = w*.37;
      rearDetails.push(...seq(7).map(i=>block(stepStart+i*(end-stepStart)/6,y,(1+i)*rise/7,.95,1.17,.54,"slate")),
        block(end+1.63,y,rise,2.36,1.46,.64,"deep"),
        rod(stepStart,y-1.36,2.87,end,y-1.36,rise+2.0,.62,"ink"),
        ...[0,.47,1].map(f=>rod(stepStart+(end-stepStart)*f,y-1.39,Math.max(.12,rise*f-1),
          stepStart+(end-stepStart)*f,y-1.39,rise*f+2.29,.54,"deep")),
        block(end, rear-.87,rise+2.41,1.65,.93,2.44,"ink"));
    } else if(back==="service") {
      rearDetails.push(block(-w*.31,rear-2.42,1.03,4.46,2.38,1.06,"tea"),
        block(-w*.32,rear-1.60,6.22,4.70,1.79,.58,"slate"),
        block(w*.52,rear-1.83,1.50,1.49,1.32,1.49,"wood"));
    }
    const returns = corner ? [
      block(corner*(w+.49),d*.33,h*.55,.68,d*.65,.55,trim),
      block(corner*(w+.59),d*.34,5.12,.96,d*.63,3.10,"ink"),
      block(corner*(w+.88),d*.38,8.24,.98,d*.70,.68,awning ?? "deep"),
      block(corner*(w+1.09),d*.88,4.65,.74,.65,3.44,trim),
      block(corner*(w+1.1),d*.52,4.97,.60,.47,3.01,trim),
      block(corner*(w+1.1),d*.1,4.97,.60,.47,3.01,trim),
      ...floorLevels.flatMap(z=>[-.30,.33,.73].flatMap(v=>[
        block(corner*(w+.53),v*d,z,.95,1.85,2.64,trim),
        block(corner*(w+1.18),v*d,z,.89,1.09,1.95,"deep"),
      ])),
    ] : [];
    return [...shell,...cornice,...store,...rearDetails,...returns,
      ...floorLevels.flatMap(z=>positions.flatMap(x=>[
        block(x,front-.10,z,pierWidth+.22,1.12,2.76,trim),
        block(x,front+.76,z,pierWidth*.74,.99,2.19,"deep"),
        block(x,front+.80,z-2.52,pierWidth+.38,1.01,.41,trim),
      ])),
      block(w*.52,-d*.34,h+1.35,1.51,1.57,1.92,"wood"),
      block(w*.52,-d*.34,h+3.39,1.78,1.90,.56,"slate"),
      ...(back==="service" ? [block(-w*.37,-d*.46,h+.53,3.04,2.66,.84,"ash")] : [])];
  }
  const magnolia = [
    rod(0,0,0,0,0,19,1.5,"wood"),rod(0,0,11,-4,-1,23,.89,"tea"),
    rod(0,0,12,5,0,23,.86,"tea"),
    oval(0,0,21,10,9,8,"moss"),oval(0,-2,30,8.1,7.8,9.1,"moss"),
    oval(-4,1,24,6,6.9,7,"moss"),oval(4,2,25,6,6.7,8,"moss"),
    oval(1,-3,33,5.8,5.7,5.5,"lime"),
    ...[[-5,3,25],[2,5,30],[5,1,30],[-3,1,34],[1,2,37]].map(([x,y,z])=>oval(x,y,z,1.7,1.55,1.45,"iv")),
  ];
  const groveTree = [
    rod(0,0,0,0,0,15,1.16,"wood"),oval(0,0,19,9,8,11.3,"moss"),
    oval(-5,1,18,5.45,5.55,7.15,"moss"),oval(4,-1,23,5.8,5.8,8.1,"lime"),
    oval(0,-1,27,4,4.5,7,"moss"),
  ];
  const bushes = [oval(0,0,3.8,8.7,5.6,4.3,"moss"),oval(-4,0,4.2,4.3,4.3,3.9,"moss"),
    oval(2,1,5.5,4.9,3.6,3.3,"lime")];
  const pier = [
    block(0,0,1.1,4.4,4.3,1.1,"ash"),block(0,0,9,3.25,3.25,7.2,"tan"),
    ...[5.5,9.5,13.5].map(z=>block(0,0,z,3.35,3.39,.4,"ash")),
    block(0,0,17.4,4.15,4.1,1.25,"iv"),oval(0,0,20.4,2.4,1.9,2.6,"deep"),
    oval(-.6,.25,23.1,1.1,1.34,1.45,"deep"),oval(-.7,1.4,23,.8,.75,.58,"gold"),
  ];
  const fountain = [
    cone(0,0,0,2.5,7,6.6,"ash"),cone(0,0,2.1,.9,6.7,6.7,"iv"),
    oval(0,0,3.25,5.65,5.65,.72,"sea"),cone(0,0,2.3,2.5,1.15,.76,"ash"),
  ];
  const light = [
    block(0,0,.91,1.7,1.7,.91,"ash"),rod(0,0,1,0,0,18,1,"deep"),
    rod(-2,0,17.8,2,0,17.8,.65,"moss"),oval(0,0,20,1.75,1.75,2.1,"iv"),
    oval(-2,0,18.6,1.3,1.15,1.15,"iv"),oval(2,0,18.6,1.3,1.15,1.15,"iv"),
  ];
  const bench = [
    block(0,0,2.55,5.4,1.55,.57,"tea"),block(0,-1.2,4.1,5.4,.55,.6,"wood"),
    ...[-4,4].flatMap(x=>[block(x,0,1,0.63,1.2,1,"deep"),block(x,-1.2,2.5,.5,.42,2.1,"deep")]),
  ];
  const tufaBoulders = [
    oval(0,0,2.9,6.8,4.85,4.2,"tan"),oval(-4.1,-1.1,2.1,3.65,3.6,3.25,"ash"),
    oval(2.2,1.55,3.7,4.95,2.75,3.2,"tan"),oval(2.4,2.1,5.5,3.4,2.85,1.6,"moss"),
    oval(-.45,3.25,2.2,5.8,2.15,2.7,"deep"),
  ];

  const central = [[200,-1080],[200,-505],[214,-289],[220,-150],[224,-47],[227,72],
    [236,181],[257,292],[292,404],[329,501],[359,570],[377,730],[386,950]];
  const mountain = [[224,-47],[315,-47],[412,-56],[536,-72],[690,-92],[842,-106],
    [1008,-107],[1200,-104],[1445,-89],[1620,-74]];
  const mountainSide = offset=>mountain.slice(2).map(([u,v])=>[u,v+offset]);
  const lowerPath = [[-119,-118,30],[-124,-43,35],[-120,66,39],[-124,162,42]];
  const ridgePath = [[-124,162,42],[-99,234,49],[-48,301,59.5],[-15,347,66.5],
    [18,388,70],[47,430,70],[81,472,70],[117,511,70],[144,521,70],[147,527,70]];
  const farPath = [[150,543,70],[150,553,70],[166,575,70],[181,607,73.5]];
  const stair = [[8,130,0],[-7,125,3.5],[-17,124,7],[-28,131,10.5],[-39,138,14],
    [-50,145,17.5],[-61,153,21],[-72,155,24.5],[-83,158,28],[-94,160,31.5],
    [-104,161,35],[-113,161,38.5],[-121,162,42]];
  function gradedPath(points) {
    const reaches=points.slice(1).flatMap((b,i)=>{
      const a=points[i], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/15);
      const at=j=>a.map((value,k)=>value+(b[k]-value)*j/n);
      return seq(n).map(j=>{
        const reach=[at(j),at(j+1)];
        const height=(reach[0][2]+reach[1][2])/2;
        return {reach,height};
      });
    });
    return [
      ...reaches.map(({reach,height})=>line("woodland",reach,15,height-3.5,8)),
      ...reaches.map(({reach,height})=>line("ledgePaving",reach,7,height,2)),
      ...reaches.map(({reach,height})=>line("trailBrick",reach,5.2,height,1.2)),
    ];
  }
  function ellipse(u,v,w,d) {
    return seq(16).map(i=>[u+w*Math.cos(i*Math.PI/8),v+d*Math.sin(i*Math.PI/8)]);
  }
  const ponds = [[259,503,27,22],[272,558,27,22]];
  function pondRim(u,v,w,d) {
    return seq(11,-2).map(i=>[u+w*Math.cos(i*Math.PI/14),v+d*Math.sin(i*Math.PI/14)]);
  }
  // 地形と落水に共通の棚。u の境は3.5単位の地形マスの間に置く。
  const upperSpring = [
    [155.25,172.75,535,535,56,7.8],
    [172.75,193.75,535,533,38.5,9.5],
    [193.75,214.75,533,532,21,10.5],
  ];
  const lowerSpring = [
    [[214.75,232.25,529,508,7,7.5],[232.25,235.75,508,505,0,6.8]],
    [[214.75,232.25,537,552,7,7.5],[232.25,246.25,552,558,7,7],
      [246.25,249.75,558,559,0,6.5]],
  ];
  function springShelf([u0,u1,v0,v1,height,width]) {
    return area("springWater",[[u0,v0-width],[u1,v1-width],[u1,v1+width],[u0,v0+width]],height,.65);
  }
  function springFlow(shelves, offset = 0) {
    return shelves.flatMap(([u0,u1,v0,v1,height])=>
      [[u0+.15,v0+offset,height+1],[u1-.15,v1+offset,height+1]]);
  }
  const falls = [
    [...springFlow(upperSpring,-2.7),...springFlow(lowerSpring[0],-.9),[238,504,-2.5],[244,503,-2.5]],
    [...springFlow(upperSpring,2.7),...springFlow(lowerSpring[1],.85),[252,560,-2.5],[256,560,-2.5]],
  ];
  const terrain = {
    type:"town",base:"land",path:"stone",
    walkableMaterials:["ground","forestGrass","meadow","lawn","curbPaving","courtPaving","sharedPaving",
      "street","crossPaving","vergePaving","brickPaving","limestonePaving","ledgePaving","gardenPaving","roadMark"],
    colors:{
      sky:"#8e9d8e",haze:"#758b77",ground:"#827e6d",rock:"#796e5d",woodland:"#5e7350",forestGrass:"#6d8058",
      meadow:"#849554",lawn:"#93a266",leafLitter:"#8d8060",courtPaving:"#aa9b85",curbPaving:"#bfb49e",
      sharedPaving:"#8a8178",street:"#626269",crossPaving:"#dfd4bc",vergePaving:"#a59b87",brickPaving:"#ac7e67",
      limestonePaving:"#b7a78f",gardenPaving:"#b7a286",roadMark:"#ad975f",
      ledgePaving:"#c9bca0",trailBrick:"#b6755a",tufaRock:"#93836d",wetRock:"#7b7965",
      mossRock:"#71805a",poolWater:"#4d8a82",springWater:"#63847b",darkBed:"#414637",
    },
    forms:[
      [-253,-366,385,238,64,"woodland"],[-312,52,373,180,67,"woodland"],
      [-235,385,245,131,79,"woodland"],[-178,571,228,130,74,"forestGrass"],
      [1087,-575,207,162,36,"woodland"],[995,647,245,138,39,"forestGrass"],
    ].map(([u,v,w,d,h,color])=>["hill",...view([u,v]),w,d,h,color]),
    features:[
      area("forestGrass",[[-268,-631],[-73,-531],[-39,-427],[-76,-301],[-98,-141],[-113,75],
        [-124,214],[-85,292],[-36,347],[8,388],[28,454],[91,531],[129,586],[173,646],[-440,852]],38,26),
      area("woodland",[[-338,-665],[-176,-421],[-196,-225],[-156,42],[-151,213],[-87,339],
        [-64,426],[25,508],[94,584],[154,704],[-355,894]],58,32),
      area("leafLitter",[[-199,-248],[-115,-266],[-127,-203],[-134,-103],[-168,-75],[-208,-126]],36,15),
      area("tufaRock",[[-168,97],[-147,112],[-117,144],[-122,189],[-100,231],[-140,223],[-177,190]],32,12),
      area("lawn",[[9,356],[99,369],[201,379],[306,418],[300,616],[224,651],[164,614],[75,504]],0,14),
      area("meadow",[[130,404],[231,418],[285,450],[309,522],[282,594],[239,607],[202,586],[178,500]],0,13),
      area("forestGrass",[[235,-453],[377,-449],[461,-478],[563,-465],[660,-420],[773,-444],
        [928,-439],[1036,-470],[1191,-425],[1273,-484],[1510,-505],[1560,-960],[241,-970]],14,32),
      area("woodland",[[284,-574],[426,-620],[541,-589],[647,-552],[761,-590],[880,-549],
        [1001,-590],[1163,-525],[1324,-580],[1450,-565],[1450,-990],[278,-986]],28,36),
      area("leafLitter",[[380,-536],[430,-543],[459,-521],[440,-511],[407,-505],[377,-516]],10.5,12),
      area("leafLitter",[[705,-511],[760,-524],[794,-504],[771,-491],[733,-489],[704,-496]],14,12),
      area("vergePaving",[[414,-610],[457,-644],[580,-659],[746,-648],[768,-610],
        [734,-557],[654,-530],[592,-520],[469,-521],[427,-562]],0,8),
      line("gardenPaving",[[641,-350],[647,-414],[646,-478],[644,-535]],9,0,4),
      line("curbPaving",[[461,-529],[505,-538],[561,-556],[630,-579],[722,-589]],7.5,0,3),
      line("gardenPaving",[[230,411],[257,447],[278,478],[281,528],[290,566],[315,607]],7,0,2),
      line("gardenPaving",[[272,514],[281,528],[267,554],[275,578],[304,592]],5.5,0,2),
      area("meadow",[[328,138],[612,118],[783,151],[1015,146],[1229,223],[1347,429],
        [1171,580],[830,572],[499,526],[336,379]],0,21),
      area("forestGrass",[[412,494],[631,461],[884,500],[1201,529],[1345,598],[1044,654],[557,629]],0,20),
      area("woodland",[[433,629],[521,601],[625,598],[734,616],[861,630],[977,682],
        [1182,687],[1205,794],[612,923],[431,825]],7,22),
      line("gardenPaving",[[493,524],[523,569],[583,600],[665,628],[792,650],[927,665]],7,0,3),
      area("vergePaving",[[430,761],[473,732],[579,724],[634,751],[643,828],
        [601,864],[488,859],[447,833]],0,7),
      line("gardenPaving",[[383,792],[425,792],[465,792]],11,0,3),
      line("curbPaving",[[475,769],[508,753],[561,750],[605,760]],6.5,0,3),
      area("meadow",[[323,-295],[600,-387],[936,-440],[1309,-382],[1465,-245],[1066,-216],
        [642,-197],[493,-193],[327,-224]],0,18),
      ...[[320,312,501,428],[520,314,699,462],[717,329,956,466],[978,345,1214,488],
        [302,-325,509,-215],[528,-344,759,-223],[779,-338,1002,-216],[1022,-321,1266,-205]].flatMap(([u0,v0,u1,v1])=>[
        area("courtPaving",rect(u0,v0,u1,v1),0,5),
        area("lawn",rect(u0+11,v0+12,u1-11,v1-12),0,7),
      ]),
      ...[[389,381],[586,420],[785,405],[1042,446]].map(([u,v])=>
        area("brickPaving",rect(u-27,v-13,u+32,v+13),0,3)),
      ...[[403,-288],[596,-309],[801,-281],[1097,-269]].map(([u,v])=>
        area("brickPaving",rect(u-31,v-13,u+24,v+13),0,3)),
      ...[305,500,694,967,1212].map(u=>line("gardenPaving",[[u,123],[u+1,305],[u-4,435]],7,0,2)),
      ...[513,773,1004].map(u=>line("gardenPaving",[[u,-142],[u,-235],[u+4,-344]],8,0,2)),
      line("curbPaving",[[305,309],[643,311],[930,321],[1227,345],[1432,387]],12),
      line("curbPaving",[[282,-217],[638,-220],[879,-216],[1193,-211],[1462,-191]],12),
      area("courtPaving",[[63,-196],[159,-201],[183,-177],[181,163],[161,211],[66,195]],0,7),
      area("lawn",rect(103,-169,159,-92),0,8),area("lawn",rect(114,66,167,166),0,8),
      line("brickPaving",[[93,-220],[97,-123],[98,-50],[103,54],[102,131],[98,183]],6),
      line("limestonePaving",[[63,0],[113,-7],[154,-22],[189,-45]],7.8),
      area("courtPaving",[[731,-42],[852,-64],[968,-50],[1030,-4],[1020,112],[899,154],[778,122],[747,60]],0,9),
      line("gardenPaving",[[628,29],[759,43],[880,53],[1037,77],[1172,111]],9),
      ...[[-548,-139],[91,460]].map(([v0,v1])=>line("meadow",
        [[260,v0],[270,(v0+v1)/2],[285,v1]],19,0,5)),
      line("curbPaving",central,54),line("curbPaving",mountain,58),
      line("street",central,42),line("street",mountain,44),
      ...[-53,53].map(offset=>line("vergePaving",mountainSide(offset),3)),
      line("roadMark",central.slice(0,4),2.5,0,1.2),
      line("roadMark",central.slice(5),2.5,0,1.2),
      line("roadMark",mountain.slice(2),2.1,0,1.1),
      area("sharedPaving",rect(181,-86,271,-13),0,2.2),
      ...seq(9,187,9.6).map(u=>line("crossPaving",[[u,-79],[u,-23]],2.9,0,1.2)),
      line("brickPaving",[[181,-266],[254,-266]],7,0,2),
      area("lawn",[[47,102],[50,122],[8,119],[-11,118],[-11,104]],0,4),
      area("lawn",[[48,156],[49,178],[14,181],[-20,153],[7,151]],0,4),
      line("ledgePaving",[[61,142],[42,140],[21,134],[8,130]],11,0,1.2),
      area("mossRock",[[99,496],[132,482],[155,505],[181,509],[190,546],[169,571],
        [151,589],[124,560],[113,536]],49,9),
      area("tufaRock",[[129,515],[145,504],[160,512],[174,515],[173,549],[162,562],
        [151,556],[132,546]],56,4),
      area("wetRock",[[171,505],[187,508],[191,520],[194,538],[189,556],[173,567],[165,551],
        [174,539],[168,524]],38.5,4),
      area("tufaRock",[[187,512],[206,505],[214,522],[212,543],[216,566],[196,574],[183,563]],21,4),
      area("wetRock",[[206,510],[225,492],[241,507],[229,526],[238,540],[253,554],[240,577],
        [218,571],[215,550],[205,533]],7,5),
      ...gradedPath(lowerPath),...gradedPath(ridgePath),...gradedPath(farPath),
      ...stair.slice(1).map(([u1,v1],i)=>{
        const [u0,v0,h]=stair[i];
        return area(i%3?"ledgePaving":"limestonePaving",[[u0+.5,v0-10.3],[u1-.5,v1-10.3],
          [u1-.5,v1+10.3],[u0+.5,v0+10.3]],h,.72);
      }),
      area("ledgePaving",rect(-132,147,-118,177),42,2),
      area("darkBed",rect(139,529,160,542),56,1.2),
      line("springWater",[[131,535],[143,535]],3.4,63,2),
      ...ponds.flatMap(([u,v,w,d])=>[
        area("darkBed",ellipse(u,v,w+6,d+5),-3.5,2),
        area("tufaRock",ellipse(u,v,w+4,d+4),0,2),
        area("poolWater",ellipse(u,v,w,d),-3.5,1.3),
        line("tufaRock",pondRim(u,v,w+3.7,d+3.5),2.3,3.5,1.0),
      ]),
      ...[...upperSpring,...lowerSpring.flat()].map(springShelf),
      line("darkBed",[[233,526],[253,530],[272,534],[288,540]],5,0,1.7),
      line("tufaRock",[[237,526],[253,530],[272,534],[287,539]],3.9,3.5,1.4),
    ],
  };

  function waterFlow(label, anchor, height, paths, width = 2) {
    const [u,v]=anchor;
    return prop(label,emitterMarker,[[u,v,1,heading]],{motion:{type:"waterfall",width,
      paths:paths.map(path=>path.map(([a,b,h])=>[v-b,a-u,h-height]))}});
  }
  const props = [
    prop("モーリス浴場の白壁とガラス屋根",maurice,[[4,253,1.44,heading]]),
    prop("クアポー浴場の白いアーチとモザイク円蓋",quapaw,[[11,-138,1.53,heading]]),
    prop("ヘイル浴場の赤瓦",rowBath(13,19,19,"iv","red"),[[22,310,1.16,heading]]),
    prop("スーペリア浴場の煉瓦",rowBath(13,14,23,"wood","slate"),[[31,346,1.13,heading]]),
    prop("オザーク浴場とバックスタッフ浴場",rowBath(14,18,17,"iv","red"),
      [[55,-212,1.23,heading],[69,-246,1.19,heading]]),
    prop("旧公園入口の鷲を載せた石柱",pier,[[39,114,1.22,heading],[39,169,1.22,heading]]),
    prop("旧公園入口の湯の噴水",fountain,[[32,99,.85,heading],[32,188,.88,heading]]),
    prop("噴水の湯柱",emitterMarker,[[32,99,.57,heading],[32,188,.57,heading]],{motion:{type:"steam",height:5.5}}),
    prop("温泉の暗渠をまたぐレンガ道床",[
      block(0,0,10.7,15.5,6.5,1.35,"ash"),block(0,0,12,15.25,5.45,.57,"clay"),
      ...[-1,1].flatMap(s=>[
        block(0,s*5.6,12,15.2,1.02,.64,"iv"),
        block(s*12.2,0,4.54,2.25,6.1,4.55,"tan"),
        block(s*8.5,5.7,6.8,1.45,.99,2.7,"ash"),
      ]),
      block(0,5.8,8.1,8.9,.7,.93,"deep"),
    ],[[150,535,1.16,heading]]),
    prop("湯に磨かれたトゥファの岩",tufaBoulders,[[168,520,1.28,107],[170,551,1.27,43],
      [187,550,1.15,8],[213,551,.91,57],[225,532,1.10,31]]),
    waterFlow("岩棚を二池へ下る温泉",[259,503],-3.5,falls,2.3),
    prop("トゥファの岩棚から上がる湯けむり",emitterMarker,[[185,536,.80],[247,506,.73],[256,559,.70]],
      {motion:{type:"steam",height:2.6}}),
    ...[
      ["セントラル・アベニュー北角の金属飾りと赤い庇",{w:18,d:16.5,h:23,brick:"iv",roof:"slate",awning:"red",bays:4,crest:"metal",back:"service",corner:-1},
        [[355,334,1.65,heading+180]]],
      ["セントラル・アベニュー南角のガラス店と折れるショーウインドー",{w:12,d:17,h:15,brick:"tan",roof:"steel",awning:"deep",bays:2,corner:1,back:"service"},
        [[313,-257,1.65,heading+180]]],
      ["三間の太い煉瓦柱と屋上の胸壁",{w:23,d:14,h:22,brick:"red",roof:"slate",awning:"moss",bays:3,crest:"arch",back:"stair"},
        [[418,343,1.69,heading-90],[620,347,1.55,heading-90],[822,358,1.64,heading-90],
          [1085,379,1.64,heading-90],[375,-248,1.58,heading+90],[936,-251,1.6,heading+90],[1282,-236,1.73,heading+90]]],
      ["二階の狭い間口と褐色の胸壁",{w:10.3,d:13,h:18.8,brick:"tea",roof:"slate",bays:2,back:"door"},
        [[475,346,1.69,heading-90],[672,346,1.58,heading-90],[887,353,1.72,heading-90],
          [1135,373,1.66,heading-90],[494,-250,1.58,heading+90],[722,-261,1.61,heading+90],[1150,-241,1.64,heading+90]]],
      ["縦長窓と段形の胸壁の三階建て",{w:16,d:15.7,h:31.3,brick:"tan",roof:"steel",awning:"slate",floors:3,crest:"step",back:"stair"},
        [[553,353,1.64,heading-90],[929,366,1.51,heading-90],[1050,-259,1.63,heading+90],[631,-257,1.51,heading+90]]],
      ["石色の飾り帯と四つのショーウインドー",{w:23,d:12.8,h:21.4,brick:"clay",roof:"slate",bays:4,crest:"band",back:"service"},
        [[1187,377,1.48,heading-90],[683,-255,1.47,heading+90],[1113,-243,1.44,heading+90],
          [1400,-231,1.62,heading+90]]],
      ["小路の角を回る煉瓦の三階建て",{w:16,d:15.4,h:27,brick:"wood",roof:"steel",awning:"sea",floors:3,crest:"arch",back:"service",corner:-1},
        [[751,358,1.61,heading-90],[1018,365,1.72,heading-90],[546,-252,1.45,heading+90],[871,-250,1.59,heading+90]]],
      ["細い石骨に分かれた三階の角店",{w:14,d:14.5,h:28.4,brick:"iv",roof:"slate",awning:"red",bays:3,floors:3,crest:"step",back:"door",corner:1},
        [[813,-251,1.56,heading+90],[1203,-246,1.69,heading+90],[1265,396,1.64,heading-90]]],
      ["白煉瓦の丸い胸壁と広い店先",{w:18,d:16.6,h:21.4,brick:"iv",roof:"steel",awning:"deep",bays:4,crest:"scallop",back:"service"},
        [[442,-249,1.63,heading+90]]],
      ["工房の荷さばき口と平らな屋根",{w:13,d:10.2,h:13.4,brick:"wood",roof:"steel",bays:2,back:"service"},
        [[382,453,1.50,heading+180],[448,386,1.39,heading+90],[557,438,1.52,heading+90],
          [636,417,1.36,heading-90],[746,439,1.5,heading+90],[939,421,1.44,heading+180],
          [1138,451,1.50,heading+90],[1306,464,1.50,heading+90],[313,-312,1.44,heading+180],
          [414,-304,1.51,heading-90],[703,-310,1.43,heading-90],[887,-316,1.38,heading-90],[1230,-293,1.49,heading-90]]],
      ["中庭へ扉を開く奥の低い建物",{w:15.1,d:8.7,h:15.4,brick:"tea",roof:"deep",bays:2,crest:"step",back:"door"},
        [[374,411,1.39,heading+180],[466,426,1.45,heading+90],[605,442,1.44,heading+90],
          [797,427,1.48,heading+90],[847,439,1.37,heading+90],[1049,448,1.41,heading+90],
          [1178,466,1.40,heading+90],[443,-310,1.37,heading-90],[584,-315,1.43,heading-90],
          [742,-311,1.45,heading-90],[1066,-294,1.50,heading-90],[1178,-292,1.38,heading-90]]],
      ["横丁の先に続く二階建ての裏棟",{w:18.7,d:13.2,h:19.2,brick:"tea",roof:"steel",bays:3,back:"stair",corner:1},
        [[498,-563,1.63,heading+90],[699,-605,1.73,heading+90]]],
      ["荷さばき庭に面した小さな煉瓦棟",{w:14.4,d:11.1,h:13.1,brick:"wood",roof:"slate",bays:2,back:"service"},
        [[565,-578,1.60,heading+88],[489,769,1.65,heading+90],[573,825,1.58,heading+180]]],
    ].map(([label,model,at])=>prop(label,market(model),at)),
    prop("中庭の木枠と荷物台",[
      block(-3.87,.85,.45,5.38,3.31,.56,"tea"),block(-5.1,.78,2.06,2.23,2.47,1.66,"wood"),
      block(-1.15,-.84,1.74,1.78,1.52,1.38,"tan"),block(3.6,2.36,.99,1.93,2.59,.96,"slate"),
      block(-5.15,.79,3.68,2.35,2.57,.44,"tan"),
    ],[[407,379,.93,heading+1],[581,419,.94,heading+92],[770,410,.97,heading+6],
      [1031,431,1.02,heading],[1155,439,.93,heading+90],[370,-292,.91,heading+90],
      [593,-302,.94,heading+73],[789,-280,.93,heading+104],[1111,-280,.92,heading+87],
      [517,799,1.19,heading+91],[546,808,1.02,heading+79],[590,801,.87,heading],[613,-555,.89,heading+4]]),
    prop("荷さばき庭の低い煉瓦塀",[
      block(0,0,.50,14.9,1.6,.64,"ash"),block(0,0,2.51,14.7,1.44,2.06,"tea"),
      block(0,0,4.40,15.1,1.64,.47,"clay"),
      ...[-13,2,13].map(x=>block(x,0,2.44,.94,1.75,2.47,"wood")),
    ],[[510,844,1.40,heading+90],[616,823,1.34,heading+90],[651,-562,1.26,heading+90]]),
    prop("荷さばき庭と横丁の低木",bushes,[[477,846,1.20,heading],[490,861,1.06,heading+76],
      [628,850,1.32,heading+19],[672,-582,1.18,heading+46],[598,-599,1.24,heading+93]]),
    prop("通り沿いのタイサンボク",magnolia,[[229,361,1.18,21],[267,417,1.22,67],[301,474,1.24,9],
      [144,-253,1.19,8],[148,-307,1.28,64],[147,-365,1.25,103],[137,-421,1.35,55],
      [498,314,1.14,30],[689,312,1.24,81],[862,335,1.18,14],[1074,332,1.2,66],
      [495,-222,1.22,109],[667,-223,1.22,38],[748,-244,1.24,55],[977,-224,1.22,19],[1069,-212,1.13,63]]),
    prop("山腹に連なる広葉樹",groveTree,[
      [-271,-209,1.32,46],[-240,-155,1.24,11],[-209,-116,1.36,66],[-178,-72,1.18,21],[-235,-76,1.30,95],
      [-195,22,1.08,11],[-204,58,1.26,40],[-213,110,1.32,69],[-214,168,1.1,13],[-194,223,1.25,49],
      [-154,263,1.17,73],[-120,295,1.04,115],[-87,319,1.12,45],[-46,363,1.15,13],
      [9,426,.89,68],[56,477,.91,83],[89,500,.75,46],
      [366,-497,1.02,33],[405,-558,1.12,63],[441,-507,1.24,91],[481,-663,1.09,73],
      [557,-666,1.24,52],[590,-499,1.20,9],[674,-674,1.24,64],[698,-483,1.08,120],
      [778,-603,1.28,67],[793,-528,1.16,44],[859,-507,1.32,38],[932,-534,1.15,92],
      [985,-511,1.31,18],[1057,-560,1.22,87],[1125,-505,1.13,67],[1217,-512,1.22,5],
      [519,614,.84,44],[551,630,.94,15],[587,623,.82,48],[643,642,.92,99],
      [710,663,1.09,23],[765,658,.98,61],[836,689,1.06,99],[650,848,1.02,38],
      [591,883,1.03,81],[528,876,.93,55],[455,856,.91,102],
      [482,-510,1.37,51],[678,-513,1.46,69],[882,-505,1.27,80],[1066,-479,1.44,27],
      [590,536,1.34,60],[714,550,1.21,25],[891,564,1.27,105],[1052,571,1.37,6]]),
    prop("低い生垣とヤマツツジ",bushes,[
      [38,93,.54,89],[37,191,.55,88],[24,109,.75,11],[26,168,.77,4],[-55,176,.65,95],
      [165,503,.82,85],[171,560,.93,109],[188,501,.93,28],[191,568,.87,16],
      [209,490,.76,9],[216,581,.94,89],[286,475,.60,85],[292,509,.67,27],[299,581,.73,20],
      [544,292,1.16,67],[577,312,.96,47],[604,281,1.07,94],[762,306,.98,10],
      [581,-229,1.03,36],[619,-239,1.05,92],[722,-246,1.1,14],[863,-246,.97,65],[1005,-241,1.07,18]]),
    prop("三灯の緑の街灯",light,[[222,341,1,heading],[248,391,1,heading],[287,455,1,heading],
      [173,-224,1,heading],[175,-280,1,heading],[155,-406,1,heading],
      [407,308,1,heading],[608,319,1,heading],[820,327,1,heading],[1112,340,1,heading],
      [389,-217,1,heading],[666,-215,1,heading],[835,-215,1,heading],[1025,-208,1,heading]]),
    prop("歩道に面する腰掛け",bench,[[276,377,1,heading+90],[406,462,1,heading+90],[244,-244,1,heading],
      [570,272,1,heading-90],[705,274,1,heading-90],[852,290,1,heading-90],
      [602,-219,1,heading+90],[775,-236,1,heading+90],[974,-222,1,heading+90]]),
  ];

  registerRegionalField({
    country:"usa",id:5,name:"ホットスプリングスの浴場街",
    site:"ホットスプリングス国立公園、バスハウス・ロウ（ガーランド郡）",landmark:"フォーダイス浴場",
    description:"青緑の庇があるフォーダイス浴場の西玄関から、セントラル・アベニューを横切ってマウンテン通りへ。浴場の背後を赤レンガの遊歩道が走る。北のアーリントン・ローンでは、遊歩道の下をくぐった湯が淡いトゥファ岩の棚を流れ、石縁で分かれた二つの池に落ちる。戦場ではマウンテン通り口の横断を広げ、北の温泉滝までの距離を縮めた。",
    sources:[
      ["米国立公園局・浴場街の配置と公園入口の写真","https://www.nps.gov/articles/500341.htm"],
      ["米国立公園局・フォーダイス浴場の玄関","https://npgallery.nps.gov/AssetDetail/de794f1c-c6d0-4d4f-b6ea-375acefb6592"],
      ["米議会図書館・フォーダイス浴場の外観調査","https://tile.loc.gov/storage-services/master/pnp/habshaer/ar/ar0000/ar0035/data/ar0035cap.pdf#page=1"],
      ["米国立公園局・グランド・プロムナード","https://www.nps.gov/thingstodo/grand-promenade-national-recreation-trail.htm"],
      ["米国立公園局・アーリントン・ローンの温泉滝","https://www.nps.gov/places/hot-water-cascade.htm"],
      ["米国立公園局・トゥファ岩と緑藻","https://www.nps.gov/hosp/learn/nature/hotsprings.htm"],
      ["広域交通計画・マウンテン通り口の横断箇所","https://trilakesmpo.org/wp-content/uploads/2025/09/2050-MTP-Final-Edits-1.pdf#page=36"],
      ["米国立公園局・セントラル・アベニュー歴史地区の街並み写真","https://npgallery.nps.gov/GetAsset/18195d15-bdf3-4b67-b1de-fe40609ce075#page=119"],
    ],
    terrain,props,fort:ford,fortScale,
    build(art,kit) {
      const field=buildJapanField(art,kit,this);
      const volume=kit.renderer.sculpt(ford.join(";"),1,1,{radius:100,height:45});
      const canvas=document.createElement("canvas");
      const pixelColors=[0];
      for (const [material,ramp] of Object.entries(fortTones)) {
        const color=Math.max(...kit.renderer.sculpt(block(0,0,1,2,2,1,material)).data);
        ramp.forEach((hex,i)=>{
          const rgb=Number.parseInt(hex.slice(1),16);
          pixelColors[color-2+i]=(0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
        });
      }
      kit.renderer.drawStack(canvas,{...volume,pixelColors},heading);
      field.drawEnemyFort=(ctx,x,y,scale)=>{
        const size=scale*fortScale;
        ctx.drawImage(canvas,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return field;
    },
  });
})();
