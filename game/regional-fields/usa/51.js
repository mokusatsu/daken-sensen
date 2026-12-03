"use strict";

(() => {
  const {heading} = battleArt.camera;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const fortScale = 2, gateDepth = 36;
  const gate = battleArt.fieldLayout.forts[0], streetAngle = heading+90;
  const fortOrigin = gate-gateDepth*fortScale;
  const fortGround = ([x,y]) => [fortOrigin+y*fortScale,-x*fortScale];
  const site = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const level = 35;
  const rect = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const area = (material,points,edge=4,height=level) => ({shape:"area",material,level:height,edge,points:points.map(site)});
  const line = (material,points,width,edge=4) => ({shape:"line",material,level,edge,width,points:points.map(site)});
  const prop = (label,parts,points) => ({label,parts,at:points.map(site)});
  const run = (label,parts,span,paths) => ({label,parts,span,runs:paths.map(path=>path.map(site))});
  const box = (x,y,z,w,d,h,mat) => `b ${x} ${y} ${z} ${w} ${d} ${h} .05 ${mat}`;
  const oval = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod = (a,b,r,mat) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;
  const taper = (x,y,z,h,w,end,d,mat) => `t ${x} ${y} ${z} ${h} ${w} ${end} ${d} ${mat}`;
  const pair = [-1,1];

  // 窓まわりと扉の板を壁面に沿わせる。法線は外向き。
  function face(x,y,nx,ny) {
    const point = (across,out,z) => [x+ny*across+nx*out,y-nx*across+ny*out,z];
    const bar = (a,b,c,d,out,r,mat) => rod(point(a,out,b),point(c,out,d),r,mat);
    return {point,bar};
  }

  function sash(x,y,z,nx,ny,w=1.7,h=2.7,trim="iv",shutter=false) {
    const {bar} = face(x,y,nx,ny), out = .7;
    return [
      bar(0,z-h+w,0,z+h-w,.23,w,"deep"),
      ...pair.flatMap(sign=>[
        bar(sign*w,z-h,sign*w,z+h,out,.54,trim),
        bar(-w,z+sign*h,w,z+sign*h,out,.61,trim),
        ...(shutter?[bar(sign*(w+1.45),z-h+.55,sign*(w+1.45),z+h-.55,.28,.98,"moss")]:[]),
      ]),
      bar(-w,z,w,z,out,.50,trim),bar(0,z-h,0,z+h,out,.45,trim),
      bar(-w-.31,z-h-.59,w+.31,z-h-.59,out+.41,.61,trim),
    ];
  }

  function roundWindow(x,y,z,nx,ny,r,glass="deep") {
    const {point,bar} = face(x,y,nx,ny);
    const rim = Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6;
      return point(Math.cos(a)*r,1.19,z+Math.sin(a)*r);
    });
    const rows=Array.from({length:2*Math.floor(r)+1},(_,i)=>{
      const dz=i-Math.floor(r), half=Math.sqrt(r*r-dz*dz);
      return bar(-half,z+dz,half,z+dz,1,.65,glass);
    });
    return [...rows,...rim.map((p,i)=>rod(p,rim[(i+1)%rim.length],.65,"iv")),
      ...(glass==="deep"?[bar(-r+.43,z,r-.43,z,1.23,.52,"iv"),bar(0,z-r+.43,0,z+r-.43,1.23,.52,"iv")]:[]),
    ];
  }

  function chimney(x,y,z,h=6,w=1.7,d=1.4) {
    return [box(x,y,z+h/2,w,d,h/2,"clay"),box(x,y,z+h,w+.63,d+.53,.63,"wood"),
      box(x,y,z+h+1,w+.33,d+.28,.56,"clay"),box(x,y,z+h+1.66,w-.38,d-.28,.44,"deep")];
  }

  function dormer(x,y,z,dir,side=false) {
    const part = (offset,z,w,d,h,mat) => side ? box(x+offset,y,z,d,w,h,mat) : box(x,y+offset,z,w,d,h,mat);
    return [part(0,z,1.65,2.1,2.39,"iv"),part(dir*2,z+.08,1.01,.71,1.44,"deep"),
      part(dir*2.61,z+.1,.30,.61,1.34,"iv"),
      ...[2.16,1.51,.83].map((w,i)=>part(0,z+2.2+i*.81,w,2.31,.54,"deep"))];
  }

  // 東を +x、北を +y とした H 字平面。両翼の南端は半円、北端は隅棟。
  const south = -6, wingEnd = 22, wingRadius = 9, wingX = 18.5;
  function wingPlan(x,r,z,h,mat,end=wingEnd) {
    return [box(x,(south+end)/2,z,r,(end-south)/2,h,mat),
      ...Array.from({length:Math.floor(r)},(_,i)=>{
        const y=i+1, w=Math.max(.52,Math.sqrt(r*r-y*y));
        return box(x,south-y,z,w,.57,h,mat);
      })];
  }

  function capitolWing(x) {
    return [
      ...wingPlan(x,9.35,1.05,1.13,"wood",22.3),
      ...wingPlan(x,wingRadius,10.95,9.95,"clay"),
      ...wingPlan(x,9.45,11.2,.67,"tea",22.4),
      ...wingPlan(x,9.7,21,.71,"tan",22.7),
      ...wingPlan(x,10,22,.56,"iv",23),
      ...Array.from({length:10},(_,i)=>wingPlan(x,9.8-i*.94,23+i,.59,i===0?"deep":"wood",22.8-i*.83)).flat(),
      ...[0,7,14,20].flatMap(y=>[
        ...sash(x-wingRadius,y,17,-1,0,1.45,2.36),
        ...(y===0 && x<0?[]:sash(x-wingRadius,y,6.4,-1,0,1.58,2.8)),
      ]),
      ...[2,12,19].flatMap(y=>sash(x+wingRadius,y,17,1,0,1.35,2.55)),
      ...[Math.PI/4,3*Math.PI/4].flatMap(theta=>{
        const nx=Math.cos(theta), ny=-Math.sin(theta);
        const px=x+nx*wingRadius, py=south+ny*wingRadius;
        return [...roundWindow(px,py,7,nx,ny,2.7),...sash(px+nx*.31,py+ny*.31,16.8,nx,ny,1.65,2.65)];
      }),
      ...pair.flatMap(sign=>sash(x+sign*4.05,wingEnd,16.6,0,1,1.44,2.59)),
      ...[3,13].flatMap(y=>dormer(x-6.2,y,25,-1,true)),
    ];
  }

  // 南のアーチ越しに見える東翼の内壁は、回廊の屋根で陰になる。
  const arcadeShade = Array.from({length:10},(_,i)=>{
    const y = -11+i, curve = Math.min(0,y-south);
    const x = Math.ceil(wingX-Math.sqrt(wingRadius**2-curve**2));
    return box(x,y,4.65,.54,.53,4.56,"deep");
  });

  const arcadeY = -5, arcadeFace = -13;
  const arches = [-7,0,7];
  const arcade = [
    box(0,arcadeY,15.2,12.6,8,5.63,"clay"),
    box(0,arcadeFace+1,5.41,12.55,1.46,5.44,"clay"),
    box(0,arcadeY,10.71,12.52,6.57,.58,"wood"),
    box(0,arcadeY,11.3,12.85,8.27,.62,"tea"),box(0,arcadeY,21,12.9,8.73,.72,"tan"),
    box(0,arcadeY,22,13.2,8.88,.64,"iv"),
    ...Array.from({length:8},(_,i)=>box(0,arcadeY,23+i,13.25,8.85-i*1.03,.57,i===0?"deep":"wood")),
    ...arches.flatMap(x=>[
      box(x,arcadeFace+1.1,3.49,2.58,2.43,3.53,"void"),
      ...[.55,1.52,2.51,3.43].map((dz,i)=>{
        const w=[2.62,2.58,2.25,1.48][i];
        return box(x,arcadeFace+1.1,6.47+dz,w,2.44,.56,"void");
      }),
      // 奥の袖壁と天井裏は影の色。通り抜ける床面は空ける。
      ...pair.map(sign=>box(x+sign*3.11,arcadeFace+3.19,3.43,.58,1.59,3.26,"deep")),
      box(x,arcadeFace+3.19,9.75,2.38,1.38,.79,"deep"),
      ...Array.from({length:9},(_,i)=>{
        const t=i*Math.PI/8;
        return oval(x+Math.cos(t)*3.04,arcadeFace-.29,6.38+Math.sin(t)*3.88,.71,.68,.78,"tea");
      }),
      box(x,arcadeFace+1.68,.29,2.42,3.87,.49,"wood"),box(x,arcadeFace-.58,.33,2.42,1.55,.46,"tan"),
      ...sash(x,arcadeFace,16.8,0,-1,1.53,2.48),...dormer(x,-10,25,-1),
    ]),
    box(0,arcadeFace-.82,10.78,1.06,.63,.64,"tan"),
    box(0,-14.3,.11,3.7,2.8,.39,"ash"),box(0,-15.7,.11,3.02,1.9,.38,"tan"),
  ];

  const towerY = arcadeY;
  const cupola = [
    box(0,towerY,30,3.55,3.53,.62,"tan"),box(0,towerY,32.2,3,3,2.31,"iv"),
    box(0,towerY,34.9,3.41,3.36,.57,"iv"),box(0,towerY,37,3.05,3.07,2.55,"iv"),
    ...[[-3,towerY,-1,0],[0,towerY-3,0,-1],[3,towerY,1,0],[0,towerY+3,0,1]].flatMap(([x,y,nx,ny])=>
      sash(x,y,36.21,nx,ny,1.31,1.7,"iv")),
    box(0,towerY,40.05,3.12,3.13,2.15,"iv"),
    ...[[-3.21,towerY,-1,0],[0,towerY-3.32,0,-1]].flatMap(([x,y,nx,ny])=>{
      const {bar} = face(x,y,nx,ny);
      return [...roundWindow(x,y,40,nx,ny,1.8,"ash"),bar(0,40,.64,41.19,1.66,.48,"ink"),
        bar(-.93,39.65,0,40,1.64,.48,"ink")];
    }),
    box(0,towerY,42.42,3.76,3.72,.66,"iv"),taper(0,towerY,43,3.86,3.51,.69,1,"deep"),
    oval(0,towerY,46.43,.89,.88,.79,"gold"),box(.51,towerY-.51,48.11,.64,.64,2.23,"deep"),
    box(1.78,towerY-.47,49.46,1.37,.67,.76,"red"),
  ];

  const westEntry = [
    box(-26.38,0,3.46,1.62,1.99,3.53,"clay"),
    box(-28.09,0,3.28,.79,1.63,3.05,"deep"),oval(-28.06,0,5.52,.91,1.65,1.46,"deep"),
    box(-28.56,0,7.03,1.31,2.71,.64,"tan"),box(-28.1,0,8.1,1.78,3.17,.57,"iv"),
    ...sash(-27.5,0,15.1,-1,0,1.58,2.95),
    ...pair.flatMap(sign=>[
      rod([-28.5,sign*3.01,8.51],[-28.5,sign*3.01,11.18],.53,"deep"),
      rod([-28.5,sign*3.01,11.11],[-26,sign*3.01,11.11],.49,"deep"),
    ]),
    rod([-28.51,-3.01,11.13],[-28.51,3.01,11.13],.50,"deep"),
    ...[-2,-1,0,1,2].map(y=>rod([-28.51,y,8.61],[-28.51,y,11.03],.42,"deep")),
    box(-28.79,0,1.18,1.23,2.76,.6,"tan"),box(-29.6,0,.4,1.46,3.16,.46,"ash"),
    box(-30.8,0,.12,1.69,3.56,.42,"tan"),
  ];

  // 街路側の西門を開き、門柱の外側に出撃点を置く。
  const westGate = pair.flatMap(sign=>[
    box(-32,sign*4.9,2.51,1.36,1.21,2.51,"clay"),box(-32,sign*4.9,5.24,1.48,1.46,.61,"iv"),
    taper(-32,sign*4.9,5.65,1.18,1.04,.44,1,"wood"),
    box(-32,sign*13,1.22,1.19,7.02,1.24,"clay"),box(-32,sign*13,2.62,1.45,7.13,.53,"wood"),
    box(-32,sign*22.9,1.21,1.17,3.25,1.25,"clay"),box(-32,sign*22.9,2.58,1.43,3.25,.53,"wood"),
    ...[17.5,25.49].flatMap(y=>[box(-32,sign*y,1.87,1.33,1.01,1.91,"clay"),
      box(-32,sign*y,3.83,1.53,1.25,.51,"tan")]),
    rod([-31.3,sign*4.45,1.34],[-28.2,sign*4.11,1.34],.46,"deep"),
    rod([-31.3,sign*4.45,3.81],[-28.2,sign*4.11,3.49],.51,"deep"),
    ...[-31.25,-30.21,-29.18,-28.21].map((x,i)=>rod([x,sign*(4.46-i*.12),.8],[x,sign*(4.46-i*.12),4.32-i*.14],.46,"deep")),
  ]);
  const southGate = pair.flatMap(sign=>[
    box(sign*15.3,-22,1.22,10.24,1.21,1.26,"clay"),box(sign*15.3,-22,2.53,10.33,1.4,.53,"tea"),
    box(sign*5.5,-21.85,2.22,1.19,1.26,2.25,"clay"),box(sign*5.5,-21.87,4.71,1.48,1.5,.56,"tan"),
    rod([sign*4.81,-21,2.69],[sign*4.78,-17,2.29],.57,"deep"),
    ...[-21,-19,-17].map(y=>rod([sign*4.82,y,.78],[sign*4.82,y,3.27],.45,"deep")),
  ]);
  // 平面図 (東 +x、北 +y) を、西門が正面 +y になる模型の座標へ移す。
  function faceWest(parts) {
    return parts.map(part=>{
      const [shape,x,y,z,...args] = part.split(" ");
      switch(shape) {
        case "b":
        case "e": {
          const [width,depth,...rest] = args;
          return [shape,y,-Number(x),z,depth,width,...rest].join(" ");
        }
        case "l": {
          const [endX,endY,endZ,r,material] = args;
          return rod([y,-Number(x),z],[endY,-Number(endX),endZ],r,material);
        }
        case "t": {
          const [height,base,tip,depth,material] = args;
          const ratio = Number(depth);
          return taper(y,-Number(x),z,height,Number(base)*ratio,Number(tip)*ratio,1/ratio,material);
        }
        default: throw new Error("議事堂の断面形状が不明です " + shape);
      }
    });
  }
  const fort = faceWest([...capitolWing(wingX),...capitolWing(-wingX),...arcadeShade,...arcade,...cupola,...westEntry,...westGate,...southGate]);

  function houseRoof(w,d,eave,rise,material,shape) {
    return Array.from({length:rise},(_,i)=>{
      const t = i/rise;
      const shrink = shape==="gambrel" ? t<.57?t*.55:.3135+(t-.57)*1.53 : t;
      return box(0,0,eave+1+i,w+.82-(shape==="hip"?i*.89:0),Math.max(.7,d+.76-d*shrink),.62,i===0?"deep":material);
    });
  }

  function door(x,y,z,dir,paint="moss") {
    return [box(x,y,z+2.56,1.86,.76,2.59,"iv"),box(x,y+dir*.58,z+2.46,1.18,.69,2.27,paint),
      box(x+1,y+dir*1.05,z+2.25,.47,.39,.45,"gold"),box(x,y+dir*.96,z+.14,2.04,1.2,.55,"tan"),
      box(x,y+dir*1.97,Math.max(.25,z-.67),2.29,1,.57,"wood")];
  }

  function house({w,d,wall,roof="deep",shape="gable",eave=9,rise=8,base=1,entry=0,shutters=false,
    front=[],attic=[],stacks=[0],upperFloor=eave>=12,frontShade}) {
    const walls = [
      box(0,0,base/2,w+.2,d+.22,base/2,"clay"),box(0,0,(eave+base)/2,w,d,(eave-base)/2,wall),
      box(0,0,eave,w+.68,d+.52,.63,wall==="clay"?"tan":"iv"),
    ];
    const courses = wall === "clay" ? [3,6] : [3,5,7,10,13];
    return [...walls,...houseRoof(w,d,eave,rise,roof,shape),
      ...courses.filter(z=>z<eave-1 && z>base).map(z=>box(0,0,z,w+.32,d+.37,.51,wall==="clay"?"clay":"tan")),
      ...(frontShade?[box(0,d+.13,(eave+base)*.5,w-.6,.49,(eave-base)*.5-.6,frontShade)]:[]),
      ...front.flatMap(x=>sash(x,d,base+3.9,0,1,1.25,1.84,"iv",shutters)),
      ...[-.56,.57].flatMap(t=>sash(t*w,-d,base+3.9,0,-1,1.43,1.91,"iv",shutters)),
      ...pair.flatMap(sign=>[...sash(sign*w,-d*.42,base+3.9,sign,0,1.39,2.09),
        ...sash(sign*w,d*.42,base+3.9,sign,0,1.39,2.09),
        ...(shape==="hip"?[]:sash(sign*(w+.75),0,eave+rise*.37,sign,0,1.08,1.56)),
      ]),
      ...(upperFloor?front.flatMap(x=>sash(x,d,eave-2.93,0,1,1.31,1.99)):[]),
      ...door(entry,d+.41,base,1),...door(0,-d-.36,base,-1,"deep"),
      ...attic.flatMap(x=>dormer(x,d*.61,eave+rise*.33,1)),
      ...stacks.flatMap(x=>chimney(x,-1,eave+rise-4,eave>=12?8:6)),
    ];
  }

  const coffee = [
    ...house({w:18,d:11,wall:"iv",roof:"wood",eave:13,rise:7,base:5,front:[-13,-6,6,13],stacks:[],
      upperFloor:false,frontShade:"wood"}),
    ...chimney(2,-2,14,10,2.54,2.1),...[-8,8].flatMap(x=>dormer(x,-7.5,16,-1)),
    box(0,14.82,4.65,18.61,4.19,.61,"clay"),box(0,14.81,5.33,18.8,4.36,.57,"tan"),
    ...Array.from({length:6},(_,i)=>box(0,12+i*1.42,14.22-i*.53,19.22,1,.57,"wood")),
    box(0,19.23,11.51,19.16,.66,.62,"iv"),box(0,18.91,10.86,19.06,.69,.52,"wood"),
    ...[-17.25,-8.5,8.5,17.25].flatMap(x=>[rod([x,18.65,5.4],[x,18.65,11.04],.82,"iv"),
      box(x,18.62,5.53,.99,.94,.59,"tan")]),
    ...pair.flatMap(sign=>[rod([sign*17.3,18.58,7.14],[sign*4.6,18.59,7.14],.56,"iv"),
      rod([sign*17.3,18.58,5.94],[sign*4.6,18.59,5.94],.43,"tan")]),
    ...Array.from({length:5},(_,i)=>box(0,23.45-i*1.06,.4+i*1.01,4.32,.69,.52,"tan")),
    ...Array.from({length:5},(_,i)=>box(23.72-i*1.11,14.65,.37+i*1.02,.74,2.78,.57,"tan")),
    rod([18.37,17.69,7.45],[23.17,17.69,3],.59,"iv"),rod([19,17.69,4.41],[19,17.69,6.89],.52,"iv"),
    rod([23.03,17.69,.44],[23.03,17.69,3.37],.55,"iv"),
    rod([-10,17,10.8],[-10,21.9,10.72],.51,"ink"),box(-10,21.93,9.14,1.88,.61,1.43,"gold"),
    ...[-5,5].flatMap(y=>[box(18.66,y,2.13,.7,1.7,2.02,"clay"),box(19.04,y,2.24,.67,1.23,1.78,"wood"),
      box(19.23,y,4.05,.74,1.41,.52,"tan")]),
  ];

  const raleigh = [
    ...house({w:27,d:11,wall:"iv",eave:10,rise:12,base:1,front:[-22,-15,-7,7,15,22],stacks:[],shutters:true}),
    ...[-20,-10,0,10,20].flatMap(x=>dormer(x,7.75,15.45,1)),
    ...[-23,22].flatMap(x=>chimney(x,-1,17.8,8.4,2.2,1.67)),
    box(16,-15,4.1,9.8,6.2,4.18,"iv"),box(16,-15,8.58,10.21,6.63,.59,"ash"),
    ...Array.from({length:6},(_,i)=>box(16,-15,9.4+i,10.21-i*1.43,6.55,.6,"wood")),
    ...door(16,-21.38,.93,-1),...sash(25.85,-15,4.4,1,0,1.45,1.85),
    ...[-2.74,2.74].map(x=>box(x,12.4,3.68,.71,1.03,3.12,"iv")),
    box(0,12.56,6.71,3.4,1.22,.63,"iv"),
    ...[-1,1].map(sign=>rod([sign*3.47,12.63,7.51],[sign*.78,12.6,9.08],.65,"iv")),
    box(0,13,7.44,.87,.71,.52,"wood"),oval(0,13.035,8.01,1.2,.63,.73,"steel"),
    oval(0,13.08,9.07,.69,.61,.96,"steel"),
    box(0,13.62,.59,3,1.07,.55,"ash"),box(0,14.69,.25,3.49,.84,.43,"tan"),
  ];

  const bakery = [
    ...house({w:11,d:8,wall:"clay",roof:"wood",eave:8,rise:7,front:[5.7],entry:-4.5,stacks:[]}),
    ...chimney(7,-2,10,10,2.6,2.42),
    box(-5,8.6,6.73,5.2,2.05,.55,"wood"),box(-4.5,8.59,5.8,2.37,.59,.68,"tan"),
    box(-7,5.8,1,2.68,4.13,1.1,"clay"),oval(-7,7.05,2.35,2.77,3.67,2.22,"wood"),
    box(-7,10.18,1.76,1.48,.69,1.44,"deep"),
  ];

  const well = [
    taper(0,0,0,2.4,4.19,4.06,1,"clay"),taper(0,0,2.4,1,4.38,4.18,1,"tan"),
    taper(0,0,1.25,3.7,2.8,3.31,1,"void"),
    ...pair.flatMap(x=>[rod([x*3.65,0,1.2],[x*3.65,0,9],.66,"wood"),
      rod([x*3.63,0,8.22],[x*2.36,0,10.1],.59,"tan")]),
    rod([-3.7,0,7.08],[3.7,0,7.08],.81,"wood"),rod([0,0,7.06],[0,0,3.72],.43,"iv"),
    box(0,0,9.5,4.93,3.61,.55,"wood"),box(0,0,10.6,4.48,2.51,.83,"deep"),box(0,0,11.5,4.45,1.03,.61,"wood"),
  ];

  function oak(dark,light) {
    return [rod([0,0,0],[.7,-.4,17.1],1.48,"tea"),rod([0,0,7.8],[-5.9,-1,18.9],.94,"wood"),
      rod([.51,-.2,11.9],[5.8,2.65,19],.99,"wood"),rod([0,0,9],[1.6,-5,22.1],.75,"tea"),
      oval(-5,-1.2,18.3,6.5,5.4,5.5,dark),oval(4.92,1.64,18.8,6.5,5.4,6.4,dark),
      oval(1,-4.2,21.7,6.44,5.44,6.3,dark),oval(-3.46,1.8,24,5.7,5.64,5.9,light),
      oval(4.2,.92,24.1,5.96,5.8,5.85,light),oval(1,1.6,27.4,5.38,4.67,4.38,light),
    ];
  }

  const fruitTree = [
    rod([0,0,0],[-.2,1.1,13.2],.78,"wood"),rod([0,0,5.9],[-4.2,-1.5,12.5],.68,"tea"),
    rod([0,0,9],[4.8,1.8,14.4],.56,"tea"),oval(-4.15,-1.28,12.6,4.25,3.84,4.2,"moss"),
    oval(3.81,1.89,13.35,4.44,4.03,4.31,"moss"),oval(0,1.5,16,4.65,4.6,3.24,"lime"),
    oval(4.6,4.1,12.6,1.07,1.19,1.19,"gold"),oval(3.9,-1.32,16.1,.88,.88,.98,"gold"),
  ];

  const shed = [
    box(0,-5.9,4.91,10.11,.93,4.92,"tea"),box(0,0,.44,10.3,6.33,.48,"clay"),
    box(9.5,-.5,4.8,.72,5.85,4.75,"wood"),box(-9.5,-.5,4.8,.72,5.85,4.75,"wood"),
    ...[-9.4,-3.66,4.34,9.4].map(x=>rod([x,5.41,0],[x,5.41,9.41],.67,"wood")),
    ...houseRoof(10.15,6.01,9.2,7,"wood","gable"),
    ...[-8,-5,-2].map((x,i)=>box(x,1.25,2.04+i*.48,1.02,4.14,.91,"tan")),
    box(5.91,2.72,2.88,2.74,1.91,.56,"tan"),...pair.map(s=>box(5.89+s*2.03,2.77,1.42,.58,1.55,1.48,"wood")),
  ];

  const logs = [
    ...[[-3,-1.8,1],[0,-1.8,1],[3,-1.8,1],[-1.5,-1.8,2.5],[1.55,-1.8,2.5],[0,-1.8,4]].flatMap(([x,y,z])=>[
      rod([x,y-3.3,z],[x,y+3.3,z],.86,"wood"),oval(x,y+3.58,z,.68,.51,.68,"tan"),
    ]),
    rod([4.3,1.7,.74],[8.2,2.15,1.33],.68,"wood"),
  ];

  const fence = [
    ...[-8,-4,0,4,8].map((x,i)=>rod([x,0,0],[x,0,i===0||i===4?5.4:4.7],.62,"iv")),
    rod([-9,0,1.45],[9,0,1.45],.51,"tan"),rod([-9,0,3.6],[9,0,3.6],.51,"tan"),
  ];
  const rail = [
    ...[-8,0,8].map(x=>rod([x,0,0],[x,0,4.11],.71,"wood")),
    rod([-9,0,1.53],[9,0,1.12],.66,"wood"),rod([-9,0,3.39],[9,0,2.87],.68,"tea"),
  ];
  const herbBed = [
    box(0,0,.6,8.3,3.83,.63,"wood"),box(0,0,1.08,7.87,3.45,.43,"tea"),
    ...[-6,-3,0,3,6].flatMap((x,i)=>[-2,1.7].map((y,j)=>oval(x,y,1.63,.96,.91,1.09,(i+j)%3===0?"lime":"moss"))),
  ];
  const hedge = [oval(-3.33,0,2.27,4.3,2.81,2.4,"moss"),oval(3.33,0,2.57,4.2,2.97,2.7,"moss"),
    oval(0,0,3.38,4.8,2.29,2.19,"lime")];
  const tradeSign = [rod([-1.4,0,0],[-1.4,0,9.91],.59,"wood"),rod([-1.46,0,9.6],[3.93,0,9.6],.5,"deep"),
    rod([.4,0,9.55],[.4,0,7.9],.41,"deep"),rod([3.52,0,9.55],[3.52,0,7.9],.41,"deep"),
    box(1.93,0,6.65,2.12,.67,1.71,"deep"),box(1.93,.55,6.65,1.62,.57,1.18,"gold"),
    oval(1.95,1.04,6.71,.57,.29,.72,"tan")];
  const raleighSign = [
    rod([-2.8,0,0],[-2.8,0,11.85],.70,"wood"),rod([-2.8,0,11.63],[5.39,0,11.63],.57,"deep"),
    rod([-2.7,0,9.19],[.55,0,11.64],.48,"wood"),
    ...[-.6,4.2].map(x=>rod([x,0,10],[x,0,11.59],.49,"deep")),
    box(1.76,0,7.76,3.26,.71,2.48,"ink"),box(1.76,.62,7.7,2.69,.52,1.91,"wood"),
    oval(1.73,1.21,7.25,1.68,.46,.91,"tan"),oval(1.62,1.24,8.83,.86,.47,1.07,"gold"),
    oval(2.25,1.34,8.7,.71,.41,.39,"tan"),
  ];
  const bench = [
    box(0,0,2.06,6.39,1.45,.56,"wood"),box(0,-1.44,3.42,6.34,.72,.65,"tea"),
    ...[-4.94,4.94].flatMap(x=>[box(x,0,1.05,.55,1.25,1.05,"wood"),
      rod([x,-1.34,0],[x,-1.45,4.14],.56,"wood")]),
  ];
  const barrels = [
    ...[[-2.6,0,3],[2.62,1.2,2.57]].flatMap(([x,y,z])=>[
      oval(x,y,z*.61,2.08,2.08,z*.72,"tea"),box(x,y,z+.32,1.55,1.52,.57,"tan"),
      `r ${x} ${y} ${z*.41} 1.77 .52 z deep`,`r ${x} ${y} ${z*.91} 1.76 .48 z deep`,
    ]),
    box(1.2,-3.65,1.16,2.34,1.84,1.17,"wood"),box(1.2,-3.65,2.39,2.45,1.96,.55,"tan"),
  ];

  const northWalk = [[113,-43],[150,-122],[174,-191],[209,-207],[401,-208],[595,-206],[795,-205],[979,-203],[1166,-199],[1450,-198]];
  const southWalk = [[105,54],[145,116],[188,187],[261,219],[397,228],[630,227],[794,240],[1031,237],[1221,242],[1420,245]];
  const northAngle = streetAngle, southAngle = streetAngle+180;
  const northHouses = [
    ["書記官の庁舎",51,-225,1.63,{w:15,d:9,wall:"clay",shape:"hip",eave:8,rise:7,front:[-9,9],stacks:[]}],
    ["エディンバラの宿",315,-242,1.72,{w:15,d:11,wall:"iv",eave:13,front:[-9,8],attic:[-8,8],stacks:[13],shutters:true}],
    ["薬種商の店",395,-243,1.82,{w:14,d:10,wall:"tan",shape:"gambrel",eave:10,rise:9,front:[-9,4,9],entry:-2,attic:[2],stacks:[10]}],
    ["仕立ての店",497,-236,1.64,{w:12,d:9,wall:"iv",shape:"gable",eave:8,rise:8,front:[-7,8],entry:2,stacks:[-9]}],
    ["銀細工師の店",751,-242,1.85,{w:13,d:10,wall:"clay",shape:"hip",eave:11,rise:8,front:[-8,8],stacks:[-9]}],
    ["ガラス窓の商店",824,-235,1.7,{w:13,d:8,wall:"tan",shape:"gambrel",eave:8,rise:9,front:[-7,8],attic:[-7,7],stacks:[9]}],
    ["ボテトート通り向かいの店",979,-237,1.66,{w:15,d:10,wall:"iv",eave:9,front:[-9,9],attic:[0],stacks:[10]}],
    ["通り奥の商館",1082,-244,1.74,{w:18,d:11,wall:"clay",shape:"hip",eave:13,front:[-12,-6,7,13],stacks:[-12,12]}],
    ["通り奥の小屋",1178,-240,1.64,{w:13,d:9,wall:"tan",shape:"gable",eave:9,entry:2,front:[-7,8],stacks:[9]}],
  ];
  const southHouses = [
    ["パーマー邸",244,289,1.95,{w:16,d:12,wall:"clay",shape:"gable",eave:12,rise:9,front:[-10,-5,5,10],stacks:[-15,15]}],
    ["シールズの宿",392,310,1.96,{w:19,d:11,wall:"iv",shape:"gable",eave:9,rise:11,front:[-13,-8,8,13],attic:[-11,0,11],stacks:[14]}],
    ["王の紋章亭",562,293,2.04,{w:21,d:12,wall:"iv",shape:"gable",eave:13,rise:9,front:[-14,-7,7,14],attic:[-8,8],stacks:[-16,16],shutters:true}],
    ["宿の隣の商家",686,302,1.88,{w:14,d:10,wall:"clay",shape:"hip",eave:10,rise:9,front:[-8,8],stacks:[-10]}],
    ["ウェザーバーンの宿",782,316,1.73,{w:20,d:12,wall:"tan",shape:"gambrel",eave:10,rise:11,front:[-12,-6,7,13],attic:[-10,0,10],stacks:[-17,17]}],
    ["ボテトート通りの角屋",982,303,1.78,{w:15,d:10,wall:"iv",shape:"gable",eave:12,rise:9,front:[-8,8],stacks:[-10]}],
    ["通り奥の赤煉瓦の家",1094,319,1.87,{w:19,d:11,wall:"clay",shape:"hip",eave:11,rise:9,front:[-10,-5,6,12],stacks:[12]}],
  ];

  registerRegionalField({
    country:"usa",id:51,key:"virginia",place:"バージニア州",name:"ウィリアムズバーグの旧議会議事堂と商いの通り",
    site:"バージニア州ウィリアムズバーグ、コロニアル・ウィリアムズバーグのデューク・オブ・グロスター通り東端",
    landmark:"旧バージニア植民地議会議事堂（現地の復元建物）",
    description:"通りの東端に立つ現在の復元議事堂は、南面に煉瓦の半円形の両翼と三連のアーケードがあり、その上に白い時計塔が立つ。西門を抜けると、通りの北側にチャールトンのコーヒーハウスとローリー・タバーンが並ぶ。路地から奥へ入ると、パン焼き場や井戸、畑がある。現地の建物の順序を残しながら、街区の間隔を縮め、通り脇の芝を進軍用に広げ、南面の回廊を見通せるように両翼との奥行きを調整した。",
    sources:[
      ["コロニアル・ウィリアムズバーグ財団・公式街区図","https://www.colonialwilliamsburg.org/documents/124/Summer_2025_Map__Guide.pdf#page=2"],
      ["同財団・議事堂の復元設計","https://research.colonialwilliamsburg.org/DigitalLibrary/view/index.cfm?doc=ResearchReports%5CRR0036.xml"],
      ["同財団・復元議事堂の外観写真","https://www.colonialwilliamsburg.org/events/capitol/"],
      ["同財団図書館・街路から見た議事堂の西門と西面","https://rocklib.omeka.net/items/show/142"],
      ["同財団・チャールトンのコーヒーハウスの外観","https://www.colonialwilliamsburg.org/events/charltons-coffeehouse/"],
      ["同財団・コーヒーハウスの敷地と復元調査","https://research.colonialwilliamsburg.org/projects/coffeehouse/"],
      ["同財団・ローリー・タバーン","https://www.colonialwilliamsburg.org/locations/raleigh-tavern/"],
      ["同財団・ローリー・タバーン玄関の胸像","https://www.colonialwilliamsburg.org/events/raleigh-tavern/reproducing-sir-walter-raleigh/"],
      ["同財団・ローリー・タバーンのパン焼き場","https://www.colonialwilliamsburg.org/stay-play/dining/grab-go/raleigh-tavern-bakery/"],
    ],
    fortScale,fort,
    build(art,kit) {
      const field = buildJapanField(art,kit,this), draw = field.drawEnemyFort;
      const setback = gateDepth*fortScale;
      field.drawEnemyFort = (ctx,x,y,scale) => draw(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      return field;
    },
    terrain:{
      type:"meadow",base:"land",path:"gravel",horizon:-735,
      walkableMaterials:["ground","lawn","vergeGrass","path","streetEarth","laneEarth","walkBrick","gatePaving","wheelEarth","ditchEarth"],
      colors:{sky:"#a6bcc3",haze:"#8eaa9f",ground:"#82945f",lawn:"#97a875",vergeGrass:"#879966",
        path:"#b8a780",streetEarth:"#b4a68e",laneEarth:"#a89c83",wheelEarth:"#ac987a",walkBrick:"#ac8068",
        ditchEarth:"#8e8267",gatePaving:"#bcb49d",yardEarth:"#aa9d7b",gardenSoil:"#857758",groveGrass:"#6a8057",
        ravineGrass:"#667c57",bankGrass:"#768959",orchardGrass:"#89965b",plantSoil:"#796a53",furrowGrass:"#71854f"},
      features:[
        area("lawn",[[-98,-112],[26,-119],[165,-181],[330,-198],[671,-187],[952,-196],[1218,-183],
          [1551,-160],[1541,239],[1172,243],[942,235],[683,244],[360,237],[194,226],[69,177],[-96,123]],21),
        area("groveGrass",[[-314,-132],[-162,-208],[36,-315],[105,-346],[180,-343],[239,-384],
          [350,-389],[451,-428],[531,-424],[622,-372],[730,-381],[871,-426],[962,-411],
          [1094,-443],[1437,-493],[1670,-716],[83,-854],[-438,-660]],26),
        area("bankGrass",[[76,-329],[114,-296],[162,-283],[214,-287],[246,-267],[271,-273],[274,-316],
          [315,-353],[386,-387],[387,-425],[294,-409],[237,-354],[160,-345],[87,-363]],18,31.5),
        area("ravineGrass",[[89,-330],[135,-311],[177,-306],[216,-310],[246,-294],[265,-310],
          [305,-350],[344,-372],[361,-409],[299,-401],[241,-348],[189,-331],[134,-336],[94,-350]],11,28),
        area("groveGrass",[[-107,333],[55,294],[141,325],[237,431],[469,514],[653,490],[792,462],
          [1144,547],[1401,527],[1510,777],[128,823],[-243,648]],33),
        area("vergeGrass",[[54,-52],[114,-112],[241,-126],[515,-121],[773,-128],[1134,-127],[1490,-125],
          [1480,124],[1179,127],[856,119],[463,116],[223,118],[128,92],[58,54]],14),
        area("path",[[72,-15],[99,-30],[136,-65],[190,-96],[456,-93],[724,-96],[980,-92],[1270,-98],[1465,-94],
          [1475,86],[1265,89],[988,87],[601,85],[302,88],[177,83],[131,55],[97,27],[72,15]],11),
        area("streetEarth",[[75,-10],[95,-20],[137,-55],[195,-77],[450,-73],[740,-76],[1014,-72],
          [1440,-76],[1450,67],[1215,71],[988,69],[604,68],[296,72],[174,69],[124,43],[91,18],[75,10]],11),
        line("wheelEarth",[[150,-16],[207,-29],[378,-28],[636,-29],[836,-26],[1115,-33],[1440,-30]],8,6),
        line("wheelEarth",[[157,19],[328,24],[610,25],[853,22],[1145,28],[1425,26]],9,7),
        line("ditchEarth",[[128,-65],[170,-88],[236,-91],[459,-88],[716,-91],[864,-89]],4.4,3),
        line("ditchEarth",[[929,-86],[1083,-89],[1251,-92],[1448,-90]],4.4,3),
        line("ditchEarth",[[135,55],[185,77],[305,82],[596,79],[861,82]],4.5,3),
        line("ditchEarth",[[934,83],[1162,83],[1429,85]],4.4,3),
        area("gatePaving",rect(-5,-11,25,47),4),
        area("gatePaving",rect(gate-19,-11,gate+3,11),3),
        area("gatePaving",rect(fortOrigin,15,fortOrigin+16,53),3),
        line("walkBrick",[[-8,51],[15,49],[44,39],[67,25],[gate+8,15]],6.5,2),
        line("gatePaving",[fortGround([0,25]),[gate+4,0],[gate+27,0]],9,2),
        line("laneEarth",[[99,-32],[102,-99],[124,-167],[109,-244],[102,-286]],13,5),
        line("laneEarth",[[100,35],[121,92],[165,160],[163,220],[132,289],[128,369]],13,5),
        line("laneEarth",[[902,-467],[900,-301],[897,-178],[898,-51],[898,67],[912,219],[917,341],[927,574]],19,5),
        line("walkBrick",northWalk,9,2),line("walkBrick",southWalk,9,2),
        line("laneEarth",[[86,-284],[138,-275],[173,-272],[203,-286],[230,-298],[266,-292],
          [289,-316],[328,-328],[388,-336],[478,-340],[605,-340],[752,-350],[898,-344],[1078,-352],[1262,-351]],10,4),
        line("laneEarth",[[157,377],[254,385],[398,391],[506,391],[703,399],[911,400],[1037,400],[1270,433]],11,4),
        line("walkBrick",[[184,-85],[185,-150],[185,-205],[185,-231]],6.5,2),
        line("walkBrick",[[237,-206],[238,-219],[237,-231]],5.6,2),
        line("laneEarth",[[274,-86],[278,-143],[279,-205],[278,-248],[277,-275],[290,-316]],8.6,3),
        line("walkBrick",[[613,-86],[610,-151],[610,-205],[610,-231]],6.5,2),
        area("walkBrick",rect(553,-223,666,-192),5),
        line("laneEarth",[[316,77],[322,151],[323,219],[322,292],[322,349],[331,389],[334,415]],9,3),
        line("laneEarth",[[457,77],[459,138],[459,211],[456,283],[450,357],[462,396]],8,3),
        line("walkBrick",[[565,81],[563,158],[562,226],[562,275]],6.5,2),
        ...[459,690,866].map((u,i)=>line("yardEarth",[[u,-208],[u+(i%2)*8,-268],[u+3,-338]],7,3)),
        ...[622,725,850,1031].map((u,i)=>line("yardEarth",[[u,236+i*1.2],[u-5,314],[u+11,389]],7,3)),
        area("yardEarth",rect(498,-343,566,-285),6),area("yardEarth",rect(643,-322,711,-262),6),
        area("yardEarth",rect(351,325,446,391),9),area("yardEarth",rect(491,316,609,388),8),
        area("yardEarth",rect(719,336,828,392),8),area("yardEarth",rect(731,-321,834,-272),8),
        area("orchardGrass",[[101,364],[151,348],[215,375],[257,401],[287,455],[273,511],[161,530],[95,493],[77,423]],17),
        area("orchardGrass",rect(272,413,461,521),14),area("orchardGrass",rect(1020,331,1109,390),6),
        area("yardEarth",rect(294,421,459,493),7),
        ...[[297,433,342,486],[352,433,397,486],[407,434,450,486]].flatMap(([a,b,c,d])=>[
          area("gardenSoil",rect(a,b,c,d),3),
          ...Array.from({length:4},(_,i)=>line(i%2?"furrowGrass":"plantSoil",[[a+5+i*10,b+4],[a+5+i*10,d-3]],2.6,1.2)),
        ]),
        line("path",[[349,394],[349,417],[349,452],[349,505]],4.5,2),
        ...[[182,-296,216,-268],[542,-306,569,-286],[674,-307,711,-287],[333,315,365,379],[486,325,537,375],
          [654,329,706,384],[772,-314,827,-286],[935,333,971,387]].map(bounds=>area("gardenSoil",rect(...bounds),3)),
        ...[[51,-193,-204],[315,-208,-223],[399,-208,-220],[501,-207,-215],[747,-206,-224],
          [823,-205,-218],[976,-203,-218],[244,218,265],[392,228,288],[684,232,284],[784,240,295],
          [981,237,283]].map(([u,a,b])=>line("walkBrick",[[u,a],[u,b]],5.8,2)),
      ],
    },
    props:[
      prop("チャールトンのコーヒーハウス",coffee,[[185,-258,2.15,northAngle]]),
      prop("ローリー・タバーン",raleigh,[[610,-241,2.22,northAngle]]),
      ...northHouses.map(([label,u,v,size,style])=>prop(label,house(style),[[u,v,size,northAngle]])),
      ...southHouses.map(([label,u,v,size,style])=>prop(label,house(style),[[u,v,size,southAngle]])),
      prop("ローリー・タバーンのパン焼き場",bakery,[[522,-318,1.87,northAngle]]),
      prop("奥庭の井戸",well,[[700,-279,1.62,northAngle],[440,352,1.58,southAngle],[999,349,1.34,southAngle]]),
      prop("納屋と庭の作業小屋",house({w:9,d:7,wall:"tan",roof:"wood",eave:6,rise:6,front:[4],stacks:[]}),
        [[363,-303,1.46,northAngle],[767,-308,1.48,northAngle],[769,369,1.7,southAngle],
          [518,365,1.5,southAngle],[1062,378,1.42,southAngle]]),
      prop("畑の作業小屋",shed,[[315,411,1.86,northAngle],[448,404,1.47,northAngle]]),
      prop("作業小屋の薪棚",logs,[[285,417,1.52,northAngle],[470,410,1.66,northAngle],[461,368,1.47,southAngle]]),
      prop("ローリー・タバーンの肖像看板",raleighSign,[[658,-212,1.92,northAngle]]),
      prop("ローリー・タバーンの店先",bench,[[571,-209,1.13,northAngle],[632,-209,1.18,northAngle]]),
      prop("宿と店の吊り看板",tradeSign,[[414,-215,1.09,northAngle],[776,-213,1.06,northAngle],
        [587,271,1.36,southAngle],[420,288,1.21,southAngle]]),
      prop("パン焼き場と裏口の樽",barrels,[[528,-292,1.34,northAngle],[681,-278,1.31,northAngle],
        [212,-213,1,northAngle],[419,344,1.31,southAngle],[601,332,1.35,southAngle],[794,348,1.47,southAngle]]),
      prop("台所庭の菜園",herbBed,[[230,-278,1.15,northAngle],[551,-320,1.39,northAngle],[592,-319,1.42,northAngle],
        [620,-301,1.31,northAngle],[792,-304,1.45,northAngle],[822,-296,1.31,northAngle],
        [515,341,1.51,southAngle],[511,354,1.53,southAngle],[673,348,1.61,southAngle],[683,367,1.49,southAngle],
        [367,447,1.44,southAngle],[378,461,1.48,southAngle],[429,447,1.44,southAngle],[429,471,1.4,southAngle],
        [951,358,1.39,southAngle],[949,375,1.42,southAngle]]),
      prop("路地と生垣",hedge,[[246,-267,1.29,northAngle],[256,-215,1.1,northAngle],[341,-216,1.08,northAngle],
        [678,-220,1.45,northAngle],[708,-217,1.37,northAngle],[854,-213,1.15,northAngle],[1024,-218,1.23,northAngle],
        [283,266,1.45,southAngle],[302,277,1.56,southAngle],[651,281,1.44,southAngle],[818,281,1.65,southAngle],
        [980,269,1.33,southAngle],[1023,277,1.89,southAngle],[1108,282,1.74,southAngle]]),
      run("板塀",fence,18,[[[135,-213],[145,-213]],[[247,-216],[267,-216],[267,-252]],
        [[266,-277],[266,-317],[221,-317]],[[318,-271],[318,-324],[403,-324]],
        [[472,-251],[472,-320],[494,-324]],[[504,-347],[564,-347],[564,-319]],[[658,-323],[714,-323],[714,-287]],
        [[710,-251],[710,-320],[816,-320]],[[853,-250],[853,-305],[886,-305]],
        [[273,303],[273,369],[313,369]],[[326,300],[326,368],[381,369]],
        [[470,280],[470,354],[488,354]],[[536,378],[605,378],[605,344]],
        [[650,315],[650,385],[713,385]],[[804,379],[843,380],[843,335]],[[1018,331],[1018,383],[1075,387]],
        [[288,431],[288,501],[346,502]],[[358,502],[459,502],[466,466]]]),
      run("庭と果樹の木柵",rail,18,[[[105,374],[139,370],[179,380]],[[193,391],[240,411]],
        [[101,392],[88,451],[112,509],[179,521]],[[207,517],[267,500],[275,465]],
        [[274,413],[315,411]],[[357,412],[426,413]],[[63,-239],[92,-243]],
        [[131,-281],[166,-282]],[[237,-282],[262,-279]],[[958,-312],[1033,-313],[1033,-248]]]),
      prop("街路北側の木立",oak("moss","lime"),[[120,-238,1.10,northAngle],[257,-259,.91,32],
        [305,-345,1.28,63],[395,-359,1.31,18],[458,-260,1.14,225],[495,-389,1.52,231],
        [720,-319,1.45,210],[735,-364,1.31,145],[825,-358,1.37,81],[862,-279,1.12,124],
        [1063,-328,1.55,39],[1117,-284,1.45,33],[1230,-324,1.56,66]]),
      prop("谷向こうの木立",oak("moss","moss"),[[-188,-259,1.77,5],[-163,-284,1.48,76],[-135,-314,1.95,143],
        [-51,-290,1.88,127],[-27,-331,1.42,195],[77,-370,1.35,39],[101,-388,1.61,120],
        [145,-388,1.79,90],[176,-411,1.61,185],[269,-388,1.32,249],[298,-410,1.86,338],
        [329,-431,1.41,41],[351,-407,1.78,290],[425,-444,2.07,338],[461,-463,1.5,225],
        [548,-430,1.62,22],[579,-405,1.54,68],[607,-449,1.79,129],[633,-414,1.67,64],
        [787,-455,1.72,120],[815,-449,1.52,53],[861,-481,1.83,92],[883,-455,1.5,93],
        [973,-415,1.67,78],[1002,-441,1.65,212],[1091,-432,1.38,32],[1115,-455,1.67,101],
        [1212,-450,1.86,32],[1271,-489,1.62,79],[1299,-454,1.47,109]]),
      prop("谷の裾の若木",fruitTree,[[113,-333,1.22,54],[169,-343,1.43,255],[191,-351,1.09,217],
        [225,-366,1.31,87],[295,-370,1.2,212],[333,-385,1.38,159],[530,-409,1.22,300],
        [584,-380,1.25,339],[756,-381,1.35,270],[884,-407,1.31,247],[943,-388,1.2,83],
        [979,-383,1.35,149],[1150,-404,1.24,52]]),
      prop("手前の果樹園",fruitTree,[[108,415,1.36,90],[155,408,1.45,150],[195,431,1.27,208],
        [126,460,1.45,20],[172,469,1.54,133],[217,488,1.43,264],[266,506,1.22,13],
        [310,513,1.37,116],[364,523,1.26,199],[436,514,1.27,300]]),
      prop("手前の中庭と道沿いの高木",oak("moss","lime"),[[-27,343,1.34,40],[55,336,1.32,70],
        [252,388,1.03,209],[420,381,1.25,235],[551,421,1.21,120],[699,447,1.6,61],
        [835,371,1.47,65],[970,436,1.54,212],[1116,401,1.6,94]]),
    ],
  });
})();
