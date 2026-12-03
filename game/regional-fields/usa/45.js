"use strict";

(() => {
  const {heading} = battleArt.camera;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const gate = battleArt.fieldLayout.forts[0], fortScale = 2.04, gateDepth = 24.5;
  const setback = gateDepth*fortScale;
  const groundLevel = 35, tideLevel = 28;
  const sides = [-1,1];

  // u はブロード通りを西へ、v は交差点から南へ。港の遊歩道は岸に沿って北東へ続く。
  const site = ([u,v,...values]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...values];
  const fortGround = ([x,y]) => [gate-setback+y*fortScale,-x*fortScale];
  function direction(a,b) {
    const [x,y] = site(a), [ex,ey] = site(b);
    return Math.atan2(ey-y,ex-x)*180/Math.PI;
  }
  const broadAngle = direction([0,0],[1,0]);
  const rect = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const area = (material,points,edge=4,level=groundLevel) => ({shape:"area",material,edge,level,points:points.map(site)});
  const line = (material,points,width,edge=3,level=groundLevel) => ({shape:"line",material,width,edge,level,points:points.map(site)});
  const ringPoints = (count,point,rx,ry) => Array.from({length:count},(_,i)=>{
    const a = i*2*Math.PI/count;
    return [point[0]+rx*Math.cos(a),point[1]+ry*Math.sin(a)];
  });
  const prop = (label,parts,positions) => ({label,parts,at:positions.map(site)});
  const run = (label,parts,span,paths) => ({label,parts,span,runs:paths.map(path=>path.map(site))});
  const box = (x,y,z,w,d,h,m) => `b ${x} ${y} ${z} ${w} ${d} ${h} .07 ${m}`;
  const ell = (x,y,z,w,d,h,m) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${m}`;
  const taper = (x,y,z,h,w,end,d,m) => `t ${x} ${y} ${z} ${h} ${w} ${end} ${d} ${m}`;
  const rod = (a,b,r,m) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${m}`;

  function wallFace(x,y,nx,ny) {
    const point = (offset,out,z) => [x+ny*offset+nx*out,y-nx*offset+ny*out,z];
    return (a,z,b,h,out,r,mat) => rod(point(a,out,z),point(b,out,h),r,mat);
  }

  function sash(x,y,z,nx,ny,w=1.4,h=2.5,shutters=false) {
    const bar = wallFace(x,y,nx,ny);
    return [bar(0,z-h+w*.7,0,z+h-w*.7,.3,w,"deep"),
      ...sides.flatMap(s=>[
        bar(s*w,z-h,s*w,z+h,.64,.53,"iv"),bar(-w,z+s*h,w,z+s*h,.64,.56,"iv"),
        ...(shutters ? [bar(s*(w+.9),z-h+.68,s*(w+.9),z+h-.68,.45,.67,"moss")] : []),
      ]),
      bar(-w-.42,z-h-.59,w+.42,z-h-.59,.93,.57,"iv"),
      bar(-w,z,w,z,.71,.46,"ash"),bar(0,z-h,0,z+h,.71,.44,"ash"),
    ];
  }

  function arch(x,y,z,nx,ny,w,h,rim,glass) {
    const bar = wallFace(x,y,nx,ny);
    const span = i => i*Math.PI/12;
    const frame = Array.from({length:12},(_,i)=>bar(
      Math.cos(span(i))*w,z+Math.sin(span(i))*h,
      Math.cos(span(i+1))*w,z+Math.sin(span(i+1))*h,.96,.72,i===5||i===6?"iv":rim));
    const panes = Array.from({length:Math.ceil(h)},(_,i)=>{
      const dz=Math.min(i+.15,h), half=Math.sqrt(1-(dz/h)**2)*(w-.58);
      return bar(-half,z+dz,half,z+dz,.44,.65,glass);
    });
    return [...panes,...frame];
  }

  function roof(w,d,eave,rise,shape,material,overhang=.55) {
    if(shape==="parapet") return [box(0,0,eave,w+.38,d+.32,.65,"iv"),
      box(0,0,eave+1,w-.68,d-.68,.63,material),
      ...sides.flatMap(s=>[box(0,s*d,eave+1.5,w+.17,.53,1.15,"tan"),box(s*w,0,eave+1.5,.53,d,1.15,"tan")])];
    return Array.from({length:rise+1},(_,i)=>{
      const t=i/rise;
      const along=shape==="endGable" ? w*t : shape==="hip" ? i*.76 : 0;
      const across=shape==="endGable" ? 0 : d*(shape==="gambrel" ? t*(.40+.60*t) : t);
      return box(0,0,eave+i,Math.max(.6,w+overhang-along),Math.max(.55,d+.61-across),.62,i===0?"deep":material);
    });
  }

  function chimney(x,y,z,h=5) {
    return [box(x,y,z+h*.5,1.13,1.31,h*.5,"tea"),box(x,y,z+h,1.63,1.67,.58,"wood"),
      box(x,y,z+h+.72,1.06,1.12,.52,"deep")];
  }

  // 旧取引所の西立面。中央の三連アーチと両側のパラディアン窓、屋根上の八角クーポラ。
  const facade = 17.3, eave = 25;
  const fort = [
    box(0,0,1,29,16.1,1.2,"tan"),box(0,0,5.4,28.4,16.3,5.49,"ash"),
    box(0,0,17.65,28.15,16,8.12,"tan"),
    ...[2.2,4.5,6.8,9.13].map(z=>box(0,0,z,28.6,16.46,.55,"iv")),
    box(0,0,10.4,28.7,16.5,.61,"wood"),box(0,0,24.1,28.86,16.69,.65,"iv"),
    box(0,0,eave,29.25,17.1,.68,"deep"),box(0,0,26.06,29.2,16.9,.62,"iv"),
    ...roof(27.2,15.4,26.9,7,"hip","slate"),
    ...sides.flatMap(s=>[
      box(0,s*16.55,27.7,27.6,.65,1.21,"tan"),
      box(s*27.6,0,27.65,.66,16.05,1.21,"tan"),
      box(0,s*16.65,28.9,27.6,.58,.62,"iv"),
      box(s*27.6,0,28.94,.6,16.05,.61,"iv"),
    ]),
    ...sides.flatMap(s=>[
      ...chimney(s*17,-6,29.9,5),
      ...[-20.5,20.5].map(x=>ell(x,s*15.2,30.35,.82,.89,1.02,"tan")),
      ...[-9,0,9].flatMap(y=>[
        ...sash(s*28.18,y,17.81,s,0,1.64,3.33),...sash(s*28.18,y,6.7,s,0,1.93,2.01),
        ...arch(s*28.65,y,8.18,s,0,2.16,2.24,"ash","deep"),box(s*28.46,y,1.58,.52,1.68,.65,"deep"),
      ]),
      box(s*28.2,0,25.16,1.02,14.7,.58,"deep"),
      ...Array.from({length:6},(_,i)=>box(s*28.45,0,26.17+i,.89,14.5-i*2.6,.57,"iv")),
      ...sides.map(end=>rod([s*29.44,end*14.54,26.06],[s*29.44,0,31.61],.54,"ash")),
    ]),
    box(0,16.73,14.1,12.63,2.64,11.9,"tan"),
    ...[-11.69,-3.91,3.91,11.69].flatMap(x=>[
      box(x,19.72,15.99,.73,.97,8.02,"iv"),box(x,19.77,12.17,1.05,1.18,.62,"iv"),
      box(x,19.58,23.48,.95,1.01,.64,"iv"),
    ]),
    box(0,20.25,24.9,13.3,1.42,.57,"iv"),box(0,20.56,26.04,13.79,1.74,.66,"deep"),
    ...Array.from({length:9},(_,i)=>box(0,20.18,27+i,13.73-i*1.63,1.83,.59,"ash")),
    ...sides.map(s=>rod([s*13.89,22.17,26.81],[0,22.17,35.19],.78,"iv")),
    ell(0,22.03,30.2,2.68,.69,2.57,"iv"),ell(0,22.65,30.2,1.98,.67,1.91,"ink"),
    rod([-1.54,23.1,30.2],[1.54,23.1,30.2],.47,"steel"),rod([0,23.1,28.69],[0,23.1,31.71],.47,"steel"),
    ...[-7.8,0,7.8].flatMap(x=>sash(x,19.45,18.2,0,1,1.54,2.81)),
    ...[-7.92,0,7.92].flatMap(x=>[
      box(x,20.02,5.48,2.83,1.59,3.09,"ink"),
      ...arch(x,20.62,7.32,0,1,3.27,3.85,"iv","ink"),
      ...sides.map(s=>box(x+s*3.21,20.61,5.56,.63,.88,2.84,"ash")),
      rod([x-2.53,21.05,7.18],[x+2.53,21.05,7.18],.48,"slate"),
      rod([x,21.07,7.3],[x,21.07,10.15],.45,"slate"),
      ...(x===0 ? [box(0,21.06,4.65,1.78,.58,2.41,"deep")] : [box(x,21.04,4.67,1.89,.52,2.09,"deep")]),
    ]),
    ...sides.flatMap(s=>[
      ...sash(s*20.3,facade,14.47,0,1,2.23,3.35),...arch(s*20.3,facade,17.55,0,1,2.44,2.75,"ash","deep"),
      ...[s*16,s*24.55].flatMap(x=>sash(x,facade,13.51,0,1,.97,2.5)),
      box(s*20.3,18.43,10.9,6.12,1.66,.62,"iv"),
      box(s*14.39,facade,4.86,1.36,.8,2.2,"wood"),...arch(s*14.39,facade,6.5,0,1,1.5,1.55,"iv","wood"),
    ]),
    ...[-17,-8.5,0,8.5,17].flatMap(x=>sash(x,-16,16.8,0,-1,1.5,2.8)),
    box(0,21.1,1.18,12.73,2.24,1.22,"tan"),box(0,21.54,2.38,13,2.31,.52,"ash"),
    ...sides.flatMap(s=>[
      ...Array.from({length:5},(_,i)=>box(s*(12.8+i*1.15),21.12,2.34-i*.47,.72,2.5,.53,i%2?"iv":"ash")),
      rod([s*6.25,23.1,5.73],[s*12.4,23.1,5.73],.66,"ink"),
      rod([s*12.3,23.1,5.73],[s*17.9,23.1,2.77],.64,"ink"),
      ...[6.48,8.25,10.24,12.4,14.5,16.2,17.88].map(x=>rod([s*x,23.1,Math.max(.2,2.43-(x-12.4)*.5)],
        [s*x,23.1,5.65-Math.max(0,x-12.4)*.51],.51,"ink")),
    ]),
    box(0,22.52,1.05,4.82,1.63,1.04,"ash"),box(0,gateDepth-.83,.37,5.42,.83,.49,"tan"),
    taper(0,-1.4,32.2,1.5,5.32,5.1,1,"iv"),
    taper(0,-1.4,33.5,8.4,4.43,4.31,1,"iv"),
    ...[[-4.13,-1.4,-1,0],[0,2.77,0,1],[4.13,-1.4,1,0],[0,-5.58,0,-1]].flatMap(([x,y,nx,ny])=>[
      ...sash(x,y,37.76,nx,ny,1.02,2.33),...arch(x,y,39.59,nx,ny,1.29,1.51,"ash","deep"),
    ]),
    taper(0,-1.4,41.95,1.12,4.94,4.47,1,"ash"),ell(0,-1.4,43.26,4.44,4.5,2.88,"slate"),
    ell(0,-1.4,45.52,1.26,1.28,.92,"iv"),rod([0,-1.4,45.6],[0,-1.4,49.9],.5,"wood"),
    rod([-2.17,-1.4,48.65],[2.85,-1.4,48.65],.54,"gold"),
    box(-1.8,-1.4,49.1,.98,.53,.55,"iv"),ell(.12,-1.4,47.01,.65,.61,.65,"gold"),
  ];

  function dormer(x,y,z,m="tan") {
    return [box(x,y,z,1.55,1.41,1.66,m),box(x,y+1.22,z,1.02,.59,1.09,"deep"),
      box(x,y+.32,z+1.76,1.86,1.65,.58,"slate"),box(x,y+.32,z+2.65,1.04,1.61,.48,"slate")];
  }

  function door(x,y,z,dir,paint) {
    return [box(x,y,z+2.42,1.88,.6,2.43,"iv"),box(x,y+dir*.48,z+2.38,1.25,.6,2.05,paint),
      box(x,y+dir*.43,z+4.51,1.44,.55,.61,"deep"),
      box(x,y+dir*.82,z+.24,2.14,.92,.51,"ash"),box(x,y+dir*1.72,.27,2.35,.71,.45,"tan")];
  }

  function townhouse({w,d,floors,courses,wall,shape,roofColor,rise,bays,entry,shutters=false,dormers=[],stack=[],balcony=false,rear=false,linked=false}) {
    const h = 2+floors*courses;
    return [box(0,0,1,w,d,1.07,"tan"),box(0,0,(h+2)*.5,w,d,(h-2)*.5,wall),
      box(0,0,h-.6,w+(linked?0:.39),d+.33,.66,"iv"),...roof(w,d,h,rise,shape,roofColor,linked?0:.62),
      ...Array.from({length:floors},(_,floor)=>{
        const z=2+courses*(floor+.5);
        return [
          ...bays.filter(x=>floor>0||Math.abs(x-entry)>3).flatMap(x=>sash(x,d+.04,z,0,1,Math.abs(x)>w-3?1.15:1.34,courses*.33,shutters)),
          ...[-w*.48,w*.51].flatMap(x=>sash(x,-d,z,0,-1,1.21,courses*.30)),
          ...sides.flatMap(s=>sash(s*w,-d*.25,z,s,0,1.22,courses*.29)),
        ];
      }).flat(),
      ...door(entry,d+.11,1.05,1,"moss"),...door(-w*.26,-d,1.02,-1,"wood"),
      ...dormers.flatMap(x=>dormer(x,d*.59,h+rise*.29,wall)),
      ...stack.flatMap(x=>chimney(x,-d*.29,h+rise*.58,4.6)),
      ...(balcony ? [box(0,d+.98,2+courses,w*.73,1.8,.59,"ash"),
        rod([-w*.7,d+2.63,courses+4.84],[w*.7,d+2.63,courses+4.84],.5,"ink"),
        ...[-.7,-.42,-.14,.14,.42,.7].map(s=>rod([s*w,d+2.63,courses+2.45],[s*w,d+2.63,courses+4.77],.43,"ink")),
        ...sides.map(s=>box(s*w*.47,d+1.8,courses+3.05,1.16,.78,.65,"moss")),
      ] : []),
      ...(rear ? [box(w*.26,-d-4.7,4.42,w*.65,5.32,4.42,wall),
        ...Array.from({length:5},(_,i)=>box(w*.26,-d-4.7,9+i,w*.7,5.73-i*.97,.61,"wood")),
        ...sash(w*.3,-d-9.94,4.6,0,-1,1.52,1.83),box(-w*.14,-d-10.1,2.35,1.49,.56,2.37,"moss"),
      ] : []),
    ];
  }

  // 南側のイースト・ベイ通りを挟んで、商家の正面は港を向く。
  const rowAxis = [314,423], rowX = Math.cos(Math.PI/12), rowY = Math.sin(Math.PI/12), rowScale = 1.92;
  const rowPoint = (along,offset=0) => [rowAxis[0]+rowX*along-rowY*offset,rowAxis[1]+rowY*along+rowX*offset];
  const rowAngle = direction(rowPoint(0),rowPoint(1));
  const rowhouses = [
    ["107番地の商家",10.5,13,2,7.7,"ice","endGable","slate",9,[-5.6,0,5.7],-5.6,{shutters:true,stack:[5.5],rear:true}],
    ["105番地の商家",11.6,13.6,3,7.2,"sun","parapet","wood",0,[-5.9,0,6],6,{stack:[4],balcony:true}],
    ["103番地の商家",12.4,12.1,3,7.9,"ice","hip","slate",7,[-7,0,6.6],0,{dormers:[-5.3,5.3],stack:[8.1]}],
    ["99〜101番地のビール邸",16,13.7,2,8.2,"gum","gable","tea",9,[-11,-4,4,11],-4,{balcony:true,dormers:[-7.8,5.7],linked:true,stack:[-11]}],
    ["97番地の連棟",10.8,13.7,2,8.2,"foam","gable","tea",9,[-5.4,0,5.5],5.5,{shutters:true,linked:true}],
    ["95番地の商家",9.2,10.3,2,7.1,"apr","gambrel","deep",8,[-4.6,4.8],4.8,{dormers:[0],stack:[4.9],rear:true}],
    ["93番地の商家",12.6,12.5,2,7.6,"tan","hip","slate",7,[-6,0,6.2],0,{shutters:true,dormers:[4],balcony:true}],
    ["91番地の商家",10.4,12,2,8.1,"lil","endGable","wood",10,[-4.9,4.9],-4.9,{stack:[-5],rear:true}],
    ["89番地の商家",13,11.1,2,7.7,"foam","gable","slate",8,[-7,0,6.8],0,{shutters:true,dormers:[0],stack:[4]}],
  ];
  const rowBuildings = [], rowPaths = [];
  let rowEnd = 0;
  for(const [label,w,d,floors,courses,wall,shape,roofColor,rise,bays,entry,details] of rowhouses) {
    const center = rowEnd+w*rowScale;
    const setback = 28+d*rowScale;
    rowBuildings.push(prop(label,townhouse({w,d,floors,courses,wall,shape,roofColor,rise,bays,entry,...details}),
      [[...rowPoint(center,-setback),rowScale,rowAngle]]));
    rowPaths.push(line("lightPaving",[rowPoint(center+entry*rowScale,-17),rowPoint(center+entry*rowScale,-30)],3.9,1.5));
    const alley = rowBuildings.length===3 || rowBuildings.length===6;
    const gap = details.linked ? 0 : alley ? 9 : 1.3;
    rowEnd += 2*w*rowScale+gap;
  }

  const northBlock = [
    [496,-247,13.3,13.1,3,7.7,"tea","parapet","deep",0,[-7,0,7],0,{shutters:true}],
    [553,-242,13.9,10.9,2,8.4,"iv","hip","slate",9,[-7.2,0,7.3],0,{dormers:[-6,6],stack:[-8]}],
    [681,-248,16,13.6,3,7.4,"clay","gable","wood",9,[-10.5,-3.5,3.5,10.5],-3.5,{balcony:true,stack:[-11,11]}],
    [748,-243,14.1,11.4,2,8.2,"tan","endGable","deep",10,[-8,0,8],8,{stack:[-7],rear:true}],
    [798,-241,10.2,9.4,3,6.9,"ice","gable","slate",7,[-4.7,4.7],4.7,{dormers:[0]}],
    [861,-249,17.6,13.7,3,7.8,"wood","hip","slate",9,[-11.8,-4,4,11.8],4,{stack:[-11]}],
    [928,-245,13.8,12.5,2,8.9,"iv","gambrel","deep",8,[-8,0,8],0,{dormers:[-5.5,5.5],shutters:true}],
    [1054,-246,16.4,12.8,3,7.8,"clay","parapet","wood",0,[-9.6,-3.2,3.2,9.6],-3.2,{balcony:true}],
    [1117,-243,13.6,11.4,3,6.7,"tan","gable","slate",8,[-7.5,0,7.5],0,{stack:[-8]}],
    [1175,-245,13.5,12.5,2,8.8,"iv","endGable","deep",10,[-7,0,7],-7,{shutters:true,stack:[7]}],
    [1250,-243,19.6,11.4,3,8.2,"tea","hip","slate",9,[-12,-4,4,12],4,{rear:true,stack:[-12,11]}],
  ];
  const southBlock = [
    [694,346,14.7,11.4,2,7.8,"clay","hip","deep",8,[-7,0,7],0,{rear:true,stack:[9]}],
    [753,353,13.7,13.3,3,7.1,"tan","gable","slate",8,[-8.2,0,8],-8.2,{balcony:true,dormers:[5],stack:[-7]}],
    [818,349,15.2,11.6,2,7.7,"foam","gambrel","wood",9,[-8.5,0,8.5],0,{shutters:true,stack:[8]}],
    [881,349,15.3,11.8,3,7.6,"gum","endGable","deep",7,[-8,0,8],0,{rear:true,stack:[-8]}],
    [1043,356,19.3,15.1,3,7.3,"clay","hip","slate",9,[-12,-4,4,12],4,{dormers:[-8,7],stack:[-11]}],
    [1119,350,16,12.4,2,8.3,"tan","gable","wood",10,[-9,0,9],0,{shutters:true,stack:[9]}],
    [1180,351,13.7,13,3,7.1,"iv","parapet","deep",0,[-6,0,6],-6,{balcony:true}],
  ];
  const vendueBlock = [
    [656,-411,20.5,13.8,2,8.5,"clay","parapet","deep",0,[-13,-6,5,13],-6,{shutters:true,stack:[13]}],
    [727,-424,15.4,15.5,3,7.4,"iv","gable","slate",8,[-9.2,0,9],9,{dormers:[-5,5],rear:true,stack:[8]}],
    [790,-414,14.6,10.7,2,8.7,"tan","hip","deep",8,[-8,0,8],0,{stack:[-9]}],
    [889,-426,22.5,15.6,3,7.3,"tea","parapet","wood",0,[-14,-7,0,7,14],0,{balcony:true}],
    [977,-424,16.8,14.1,3,7.8,"iv","gambrel","slate",9,[-10,-3,4,11],4,{dormers:[-8,7],stack:[11]}],
  ];
  const coates = [
    ...townhouse({w:21,d:9.5,floors:2,courses:7.9,wall:"iv",shape:"gable",roofColor:"tea",rise:8,
      bays:[-16,-9,-2,5,12,18],entry:-2,shutters:true,dormers:[-14,1,14],stack:[-15,15],linked:true}),
    ...[-7,7].map(x=>box(x,9.52,6.85,.54,.53,5.19,"tan")),
    ...[-14,10].flatMap(x=>door(x,9.61,1.03,1,"slate")),
  ];
  function blocks(houses,angle,label) {
    return houses.map(([u,v,w,d,floors,courses,wall,shape,roofColor,rise,bays,entry,details],i)=>
      prop(label+(i+1),townhouse({w,d,floors,courses,wall,shape,roofColor,rise,bays,entry,...details}),[[u,v,2,angle]]));
  }

  const gallery = [
    box(0,0,1.02,19.5,10.1,1.13,"ash"),box(0,0,8.5,19,9.6,7.51,"tan"),
    ...roof(19.2,9.8,16.3,5,"hip","slate"),box(0,10.11,15.21,18.9,.76,.63,"iv"),
    ...[-9,9].flatMap(x=>[
      box(x,9.93,8.21,7.05,.8,6.81,"iv"),box(x,10.69,8.12,5.77,.56,5.75,"steel"),
      box(x,10.99,7.91,5.36,.55,.57,"deep"),box(x,11.02,11.65,5.39,.5,.47,"ash"),
      ...[-4,-1.31,1.31,4].map(offset=>box(x+offset,11.28,8.06,.42,.57,5.32,"iv")),
      ...Array.from({length:5},(_,i)=>box(x,10.17,15.5+i,7.5-i*1.61,1.42,.62,"iv")),
    ]),
    ...[-6,2,13.6].flatMap(x=>sash(x,-9.66,10.05,0,-1,1.49,2.41)),
    box(0,9.72,2.28,1.49,.59,2.33,"deep"),box(0,11.49,.59,5.61,1.83,.63,"ash"),
  ];

  function liveOak() {
    return [rod([0,0,0],[.4,0,15],1.47,"wood"),
      rod([0,0,5],[-6,-1.6,11.8],1.18,"wood"),rod([0,0,7],[7,1.35,14.2],.84,"tea"),
      rod([-.21,1.2,7.3],[-1.7,6.2,13.7],.72,"tea"),
      ell(-6,-2.2,13.1,7.2,5.3,4.9,"moss"),ell(5.15,1.5,14,7.3,6,4.5,"moss"),
      ell(-.94,4.8,14.63,6.1,6.7,4.7,"moss"),ell(-3.51,.32,17.04,6.66,5.69,4.56,"lime"),
      ell(4.25,-1.1,17.18,6.32,4.87,4.65,"moss"),ell(.22,1.8,19.3,5.85,4.46,3.26,"lime"),
      ...[-7,-2,4,8].map((x,i)=>rod([x,2+(i%2),13.6],[x+.42,2+(i%2),10.05+i*.31],.33,"moss")),
    ];
  }

  const palm = [rod([0,0,0],[.22,.14,14],.94,"tan"),rod([.22,.14,14],[.83,.42,19.15],.81,"wood"),
    ...ringPoints(8,[.83,.42],5.65,5.61).flatMap(([x,y],i)=>[
      rod([.83,.42,18.71],[x*.58,y*.57,20.89],.73,i%2?"moss":"lime"),
      rod([x*.58,y*.57,20.89],[x,y,18.08],.78,i%2?"moss":"lime"),
      rod([x,y,18.08],[x*1.37,y*1.37,16.73],.52,"moss"),
    ]),ell(.59,.51,19.24,1.92,1.65,2.43,"moss")];

  const gardenBed = [box(0,0,.56,6.14,3.33,.57,"tan"),box(0,0,1.02,5.56,2.79,.48,"wood"),
    ...[-3.6,0,3.6].flatMap((x,i)=>[ell(x,0,2.1,1.93,1.8,1.35,"moss"),ell(x+.42,.31,3.1,.78,.77,.65,i===1?"gum":"foam")])];
  const hedge = [ell(-3,0,1.43,3.2,2.38,1.8,"moss"),ell(2.17,.42,1.46,4.15,2.31,1.79,"moss"),
    ell(0,.28,2.21,4.3,2.12,1.55,"lime")];
  const marshGrass = [ell(0,0,.4,4.2,2.51,.46,"moss"),...[-3.1,-1.3,.1,1.7,3.4].flatMap((x,i)=>[
    rod([x,0,0],[x*1.42,-.88+(i%3)*.73,2.53+(i%2)*1.46],.48,i%2?"lime":"moss"),
    rod([x*.82,.81,.08],[x*1.16,2.01,1.69+i*.3],.47,"moss"),
  ])];

  const iron = [rod([-9.84,0,1.38],[9.84,0,1.38],.52,"deep"),rod([-9.84,0,3.81],[9.84,0,3.81],.55,"deep"),
    ...[-8.8,-5.57,-2.8,0,2.8,5.57,8.8].map((x,i)=>rod([x,0,0],[x,0,i===0||i===6?5.43:4.36],.58,"ink"))];
  const gardenWall = [box(0,0,1.18,10.5,1.32,1.2,"clay"),box(0,0,2.48,10.55,1.6,.59,"tan"),
    ...[-8,8].flatMap(x=>[box(x,0,2.15,1.02,1.59,2.08,"tea"),box(x,0,4.4,1.42,1.98,.61,"tan")])];
  const bench = [box(0,0,2,5.45,1.4,.51,"wood"),box(0,-1.6,3.42,5.43,.64,.62,"tea"),
    ...[-4.26,4.26].flatMap(x=>[rod([x,-1.33,0],[x,-1.63,4.1],.56,"deep"),rod([x,1.12,0],[x,.77,1.98],.59,"deep")])];
  const lamp = [box(0,0,.43,1.32,1.34,.58,"slate"),rod([0,0,0],[0,0,8.3],.59,"ink"),
    box(0,0,8.51,1.17,1.19,.54,"deep"),ell(0,0,9.88,1.27,1.3,1.59,"foam"),
    taper(0,0,10.81,1.29,1.49,.35,1,"ink")];

  const fountain = [
    taper(0,0,0,1.3,22.04,22.12,1,"tan"),taper(0,0,1.15,1.25,20.25,20.25,1,"ash"),
    taper(0,0,2.2,1.01,18.27,18.24,1,"iv"),taper(0,0,3,2.31,16.82,16.85,1,"sea"),
    `r 0 0 4.17 17.62 1.31 z ash`, `r 0 0 2.01 19.21 .61 z iv`,
    taper(0,0,3.3,3.55,7.1,4.12,1,"tan"),taper(0,0,6,3.6,4.11,10.9,1,"iv"),
    taper(0,0,9.25,1.3,11.7,11.65,1,"ash"),taper(0,0,10.09,.91,10.1,10.02,1,"sea"),
    taper(0,0,10.02,3.22,4.27,2.84,1,"tan"),
    taper(0,0,12.91,2.29,3.07,7.08,1,"iv"),taper(0,0,15.11,1.12,7.51,7.49,1,"ash"),
    taper(0,0,15.91,.78,6.45,6.37,1,"sea"),
    ell(0,0,20.19,3.61,3.6,4.96,"gold"),ell(0,0,23.12,2.74,2.75,2.56,"tan"),
    ...[18.2,20.1,22.2].flatMap((z,i)=>ringPoints(8,[0,0],3.28,3.28).map(([x,y])=>{
      const a=i*.24;
      return ell(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z,.85,.85,.82,"wood");
    })),
    ...ringPoints(7,[0,0],3.6,3.6).map(([x,y])=>rod([x*.27,y*.27,24.36],[x,y,28+(x+1)*.11],.71,"moss")),
    rod([0,0,24],[0,0,29.01],.79,"lime"),
  ];
  const fountainPosition = [173,-265], fountainSize = 1.35;
  const waterSpills = [
    ...ringPoints(6,[0,0],1,1).map(([x,y])=>[[2*x,2*y,28.3],[3.3*x,3.3*y,29.86],[4.61*x,4.61*y,26.53],[5.92*x,5.92*y,16.75]]),
    ...ringPoints(8,[0,0],1,1).map(([x,y])=>[[7.44*x,7.44*y,16.24],[8.52*x,8.52*y,14.51],[9.56*x,9.56*y,10.77]]),
    ...ringPoints(8,[0,0],1,1).map(([x,y])=>[[11.5*x,11.5*y,10.56],[12.41*x,12.41*y,9.11],[14.6*x,14.6*y,5.1]]),
  ];

  // 桟橋は潮位に立つ杭の上へ甲板を組む。シェルターとベンチは甲板と一体で配置する。
  const deck = groundLevel-tideLevel;
  function pierSection(rails, supports=[-8.62,8.62]) {
    return [box(0,0,deck-1.65,12.75,10.25,1.66,"wood"),box(0,0,deck,12.76,10.31,.59,"tan"),
      ...supports.flatMap(x=>sides.map(s=>box(x,s*8.3,deck*.45,1.37,1.44,deck*.55,"wood"))),
      ...rails.flatMap(s=>[
        ...[-8.62,8.62].map(x=>rod([x,s*10.01,deck],[x,s*10.01,deck+3.47],.77,"slate")),
        rod([-12.7,s*10.03,deck+1.45],[12.7,s*10.03,deck+1.45],.52,"wood"),
        rod([-12.7,s*10.03,deck+3],[12.7,s*10.03,deck+3],.58,"slate"),
      ]),
      ...[-8,-4,0,4,8].map(x=>box(x,0,deck+.44,.44,9.5,.48,"wood")),
    ];
  }
  const pierSpan = pierSection(sides);
  const pierShelter = [
    ...[-13.4,0,13.4].flatMap(x=>sides.map(s=>rod([x,s*5.51,deck],[x,s*5.51,deck+10.6],.79,"iv"))),
    box(0,0,deck+10,15.1,5.94,.76,"ash"),...roof(15.24,6.07,deck+10.82,6,"gable","slate"),
    ...sides.flatMap(s=>Array.from({length:5},(_,i)=>box(s*14.85,0,deck+11.36+i,.62,5.83-i*1.11,.55,i%2?"ash":"iv"))),
    ...[-7.4,7.4].flatMap(x=>[
      rod([x-3.47,3.1,deck+4.1],[x-3.47,3.1,deck+9.66],.52,"ink"),
      rod([x+3.47,3.1,deck+4.1],[x+3.47,3.1,deck+9.66],.52,"ink"),
      box(x,3.08,deck+3.81,4.04,1.1,.63,"wood"),box(x,4.1,deck+4.99,4.04,.61,.92,"tan"),
    ]),
  ];

  const shore = [[730,1060],[605,916],[490,773],[379,642],[274,527],[138,399],[43,294],[-74,186],[-117,52],[-111,-78],[-96,-150],[-63,-212],[-12,-257],
    [50,-280],[111,-298],[196,-324],[275,-351],[359,-398],[425,-445],[452,-462],[555,-547],[704,-732],[990,-980]];
  const quay = shore.slice(9).map(([u,v])=>[u+9,v+9]);
  const promenade = shore.slice(8).map(([u,v])=>[u+24,v+18]);
  const southQuay = shore.slice(1,10).map(([u,v])=>[u+11,v-8]);
  const eastBay = [[629,-436],[510,-378],[439,-335],[367,-299],[278,-249],[198,-213],[141,-171],[108,-102],
    [108,82],[150,221],[226,319],[287,380],
    rowPoint(-20),rowPoint(rowEnd+300)];
  const exchangeForecourt = [[34,-23],[35,-9],[33,15],[29,gateDepth+8],[17,gateDepth+16],[-17,gateDepth+16],
    [-29,gateDepth+8],[-33,15],[-35,-9],[-34,-23]].map(fortGround);
  const entrancePaving = [[23,17],[23,gateDepth+2],[17,gateDepth+11],[-17,gateDepth+11],
    [-23,gateDepth+2],[-23,17]].map(fortGround);
  const northWalk = [[112,-81],[149,-139],[249,-180],[361,-202],[472,-217],[674,-219],[890,-218],[1067,-219],[1394,-216]];
  const southWalk = [[117,77],[167,143],[236,201],[389,222],[547,232],[707,233],[990,226],[1375,230]];
  const union = [[602,-385],[609,-257],[611,-154],[613,66],[617,229],[618,348],[638,475],[649,704]];
  const meetingLane = [[982,-417],[981,-244],[978,-135],[981,172],[982,283],[984,415],[1005,620]];
  const pierStart = [425,-445], pierEnd = [267,-445];
  const pierFoot = [pierStart[0]-(pierStart[0]-pierEnd[0])/6,pierStart[1]];
  const parkCrossing = [[425,-445],[451,-445],[478,-423],[526,-402],[583,-382],[612,-356],[611,-257]];
  const wharfStart = [110,372], wharfFoot = [87,372], wharfEnd = [64,372];
  const wharfWalk = [[107,367],[159,359],[210,341],[226,319]];
  const rearStreet = [[544,396],[618,408],[729,414],[843,420],[984,433],[1122,435],[1325,450]];
  const vendue = [[477,-422],[544,-396],[601,-374],[728,-378],[836,-379],[980,-379],[1157,-367],[1375,-366]];
  const gardenPaths = [
    [[291,384],rowPoint(-11,-38),rowPoint(-8,-116),[333,288],[384,263],[479,253],[616,251]],
    [[487,253],[505,282],[539,318],[602,343],[618,348]],
    [rowPoint(130,-16),rowPoint(130,-31),rowPoint(128,-83),rowPoint(151,-107)],
    [rowPoint(262,-17),rowPoint(262,-42),rowPoint(274,-96),[598,365],[625,397]],
    [[710,233],[704,274],[713,309]],[[849,229],[848,279],[849,319]],
    [[650,-219],[650,-265],[646,-329],[612,-346]],[[826,-218],[828,-260],[825,-317],[916,-323],[981,-321]],
    [[1091,-221],[1090,-282],[1101,-329],[1183,-336],[1230,-324]],
  ];
  const parkLawn = [[108,-217],[126,-268],[177,-282],[225,-306],[267,-330],[296,-324],[357,-357],[387,-369],
    [419,-390],[450,-389],[418,-343],[384,-315],[330,-273],[283,-238],[240,-217],[187,-209],[127,-184],[94,-197]];
  const northLawn = [[443,-440],[498,-471],[558,-506],[615,-550],[682,-584],[761,-617],[778,-555],[740,-508],
    [668,-456],[605,-431],[527,-422],[475,-413]];
  const gardenPlots = [rect(434,254,495,308),rect(510,271,565,314),rect(540,324,600,368),
    rect(647,250,693,308),rect(726,250,823,312),rect(859,258,938,320),rect(1010,247,1094,305),
    rect(478,-320,589,-268),rect(666,-325,791,-270),rect(862,-323,945,-271),rect(1079,-331,1225,-274)];
  const plaza = ringPoints(20,fountainPosition,44,35);

  registerRegionalField({
    country:"usa",id:45,key:"southcarolina",place:"サウスカロライナ州",name:"チャールストン旧取引所と港の街路",
    site:"サウスカロライナ州チャールストン、ブロード通り東端とイースト・ベイ通り、ジョー・ライリー・ウォーターフロント・パーク",
    landmark:"旧取引所とプロヴォスト地下牢（オールド・エクスチェンジ）",
    description:"ブロード通り東端に、砂岩色の旧取引所が立つ。西正面の階段と三連アーチの上には、三角破風と風見の付いたクーポラが見える。イースト・ベイ通りを南に進むとレインボー・ロウの商家が続く。港側の北東にはパイナップル噴水と岸辺の遊歩道があり、その北から東へ屋根付きの桟橋が延びる。街区の間隔を詰め、イースト・ベイ通り南側の向きと港の岸線を調整して一画面に収めた。ブロード通りは幅を広げ、旧取引所の正面から味方砦へまっすぐ延びる。",
    sources:[
      ["チャールストン市・旧取引所の案内","https://www.charleston-sc.gov/159/Old-Exchange"],
      ["チャールストン市・旧取引所の平面図","https://www.charleston-sc.gov/DocumentCenter/View/7751/old-exchange-bldg_A-100_2015"],
      ["チャールストン市・西面と南面の立面図","https://www.charleston-sc.gov/DocumentCenter/View/7752/old-exchange-bldg_A-200_2015"],
      ["米国国立公園局・旧取引所の特徴と正面写真","https://www.nps.gov/places/exchange-and-provost-building.htm"],
      ["チャールストン市GIS・2025年航空写真","https://gis.charleston-sc.gov/arcgis2/rest/services/Imagery/Imagery_2025_Pictometry/MapServer"],
      ["チャールストン市・レインボー・ロウの建築台帳","https://www.charleston-sc.gov/AgendaCenter/ViewFile/Agenda/_02262026-10733#page=196"],
      ["米国議会図書館・ビール邸と隣接する商家","https://www.loc.gov/pictures/item/sc1143/"],
      ["ササキ設計事務所・水辺公園の配置図と現地写真","https://www.sasaki.com/projects/charleston-waterfront-park/"],
      ["文化的景観財団・2023〜24年の噴水と桟橋の写真","https://www.tclf.org/sites/default/files/2024-05/JoeRileyWaterfrontPark_1986_2023%2C2024-05.12.2024.pdf"],
      ["チャールストン市・水辺公園の案内","https://www.charleston-sc.gov/266/Park-Directory"],
    ],
    fortScale,fort,
    build(art,kit) {
      const field=buildJapanField(art,kit,this), draw=field.drawEnemyFort;
      field.drawEnemyFort=(ctx,x,y,scale)=>draw(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      return field;
    },
    terrain:{
      type:"town",base:"land",path:"stone",horizon:-760,
      walkableMaterials:["ground","street","roadMark","paleBrick","walkBrick","lightPaving","sandPaving","yardPaving","laneGrass"],
      colors:{sky:"#a8c6ce",haze:"#9bb6b2",water:"#507780",shallows:"#668d8b",ground:"#a6a290",rock:"#888c83",
        street:"#888d88",roadMark:"#c3bbab",paleBrick:"#bda98e",walkBrick:"#b08269",lightPaving:"#c5bca4",
        sandPaving:"#b9ab92",yardPaving:"#ab9d83",laneGrass:"#a0a47a",lawn:"#8f9f68",gardenGrass:"#7f925d",
        pineGrass:"#6e8554",parkGrass:"#819b5f",marshGrass:"#76875f",marshWater:"#72877b",courtSoil:"#8d816c",
        quayGranite:"#b6b5a3",wetGranite:"#929b8e",deckPaving:"#ae9d83"},
      features:[
        area("water",[...shore,[-1470,-1060],[-1480,1120],[700,1120]],3,tideLevel),
        line("shallows",shore.map(([u,v],i)=>[u-32,v+(i<8?5:-8)]),15,9,tideLevel),
        area("marshWater",[[-97,-198],[-78,-232],[-27,-267],[9,-298],[56,-316],[86,-316],[23,-285],[-30,-257],[-62,-216]],5,tideLevel),
        area("marshGrass",[[-103,-200],[-86,-227],[-54,-250],[-8,-278],[19,-284],[14,-269],[-19,-257],[-64,-227]],7,tideLevel),
        area("marshGrass",[[30,-310],[69,-335],[136,-351],[177,-360],[211,-350],[168,-337],[103,-320],[63,-305]],8,tideLevel),
        area("marshGrass",[[-76,190],[-65,211],[-43,237],[-12,258],[34,289],[59,315],[40,310],[-6,280],[-41,254],[-81,211]],7,tideLevel),
        area("marshWater",[[141,430],[174,454],[215,492],[242,526],[231,535],[196,508],[176,479],[144,454]],5,tideLevel),
        area("marshGrass",[[201,474],[229,503],[266,529],[274,549],[258,555],[237,530]],6,tideLevel),
        line("wetGranite",shore,5.6,1.45,31.5),line("quayGranite",quay,4.5,1.4),line("quayGranite",southQuay,5.1,1.5),
        area("gardenGrass",[[-85,98],[-48,90],[-4,117],[42,184],[75,243],[110,276],[179,311],[192,343],[147,349],
          [92,307],[51,283],[-21,214],[-54,176],[-76,140]],9),
        area("parkGrass",[[161,379],[202,364],[246,370],[298,408],[363,476],[351,542],[312,544],[287,518],[240,472],[207,448]],8),
        area("lawn",[[419,677],[461,574],[516,586],[574,625],[650,696],[746,810],[761,899],[696,883],[588,783],[515,730]],12),
        line("sandPaving",southQuay.map(([u,v])=>[u+13,v-12]),8.6,2.5),line("lightPaving",wharfWalk,9.5,2.1),
        line("deckPaving",[[111,372],[127,371],[144,365]],7.8,1.65),
        area("parkGrass",parkLawn,8),
        area("parkGrass",northLawn,7),
        area("lawn",[[488,-452],[518,-464],[577,-471],[608,-489],[648,-520],[694,-516],[669,-484],[631,-458],[574,-436],[529,-437]],7),
        area("lawn",[[207,-302],[240,-314],[280,-332],[302,-329],[303,-316],[277,-295],[236,-281],[209,-278]],6),
        area("pineGrass",[[107,-218],[139,-243],[196,-258],[247,-276],[280,-287],[302,-285],[304,-269],[269,-258],[217,-237],[144,-220]],6),
        line("sandPaving",promenade,10.2,2),line("walkBrick",promenade.slice(2),6.6,1.85),
        line("lightPaving",parkCrossing,12.5,2.8),
        line("walkBrick",[[23,-25],[19,-105],[40,-151],[89,-190],[144,-219],fountainPosition,[216,-292],[275,-320],[322,-343],
          [393,-381],[449,-424],[478,-423]],7.9,2),
        line("walkBrick",[[483,-426],[525,-448],[561,-481],[620,-508],[678,-534],[726,-559],[774,-577]],8.1,2.1),
        area("sandPaving",plaza,3.8),area("lightPaving",ringPoints(20,fountainPosition,36,30),2.5),
        area("paleBrick",ringPoints(18,fountainPosition,31,27),1.6),
        line("sandPaving",[[91,-190],[104,-159],[152,-133],[226,-112]],6.3,2),
        line("deckPaving",[[426,-445],[453,-445],[466,-433]],9.8,1.4),
        area("laneGrass",[[175,-109],[280,-156],[465,-206],[590,-226],[605,-197],[573,-144],[505,-135],
          [419,-108],[344,-119],[268,-93],[205,-86]],9),
        area("laneGrass",[[658,-190],[718,-209],[843,-213],[939,-196],[957,-164],[850,-156],[809,-122],[687,-126]],7.5),
        area("laneGrass",[[1072,-199],[1210,-218],[1353,-195],[1420,-179],[1412,-141],[1265,-132],[1147,-143],[1053,-131]],9),
        area("laneGrass",[[208,91],[318,117],[432,139],[492,169],[550,181],[564,214],[504,243],[403,222],
          [328,223],[262,187],[205,142]],8),
        area("laneGrass",[[647,110],[775,116],[869,151],[930,187],[950,224],[871,229],[776,246],[695,224],[639,192]],9),
        area("laneGrass",[[1003,123],[1148,153],[1283,148],[1400,168],[1383,219],[1227,235],[1107,226],[1020,203]],8),
        ...gardenPlots.map(plot=>area("gardenGrass",plot,4.5)),
        ...[[459,270,487,293],[520,283,550,307],[560,338,590,356],[673,265,683,290],[781,274,811,298],
          [885,278,910,311],[520,-314,558,-286],[702,-311,737,-277],[878,-309,910,-288],[1152,-319,1202,-289]]
          .map(plot=>area("courtSoil",rect(...plot),3)),
        ...gardenPaths.map(path=>line("yardPaving",path,5.7,2)),
        line("lightPaving",rearStreet,13.5,2.8),line("street",rearStreet,9.1,2),
        line("paleBrick",vendue,15,2.5),line("street",vendue,9.9,2.4),
        line("yardPaving",[[630,-435],[698,-479],[767,-480],[823,-456],[886,-450],[1004,-475],[1162,-458]],7,2.7),
        ...[rect(648,-477,684,-434),rect(758,-483,822,-442),rect(846,-479,904,-442),rect(1004,-485,1055,-426)]
          .map(plot=>area("gardenGrass",plot,5.3)),
        line("paleBrick",eastBay,22,3),line("street",eastBay,15.7,2.4),
        ...[-23,20].map(offset=>line("lightPaving",[rowPoint(-23,offset),rowPoint(rowEnd+240,offset)],4.4,1.5)),
        ...rowPaths,
        line("paleBrick",union,16.9,2.9),line("street",union,10.7,2.1),
        line("paleBrick",meetingLane,15.8,2.6),line("street",meetingLane,10,2.1),
        area("paleBrick",exchangeForecourt,4.6),area("lightPaving",entrancePaving,3.1),
        line("sandPaving",[fortGround([0,18]),[gate,0],[117,0]],13,2),
        area("paleBrick",[[106,-44],[164,-64],[232,-71],[445,-72],[528,-77],[668,-68],[855,-74],[1136,-75],[1470,-80],
          [1470,80],[1135,74],[924,70],[790,82],[529,75],[299,73],[195,68],[144,48],[105,36]],4.45),
        area("street",[[114,-34],[167,-53],[234,-57],[445,-60],[534,-63],[668,-54],[855,-60],[1136,-61],[1469,-67],
          [1469,66],[1135,60],[925,58],[790,68],[530,62],[300,59],[197,54],[149,37],[114,26]],3.4),
        line("walkBrick",northWalk,7.8,2.25),line("walkBrick",southWalk,8,2.2),
        line("lightPaving",[[153,-35],[214,-56],[326,-87],[363,-145],[414,-213]],6.1,2),
        line("yardPaving",[[229,59],[279,101],[338,143],[420,198],[492,231]],6.5,2.4),
        line("lightPaving",[[700,66],[745,92],[782,120],[811,177],[852,228]],6.4,2.45),
        ...[243,592,958].flatMap((u,k)=>Array.from({length:6},(_,i)=>{
          const v=-48+i*19;
          return line("roadMark",[[u+(k===0?v*.12:0),v],[u+14+(k===0?v*.12:0),v]],3.5,1.2);
        })),
        ...[288,343,400,458,515,672,728,784,841,897,1019,1078,1139,1195,1251,1302]
          .map(u=>line("roadMark",[[u,-1],[u+19,-1]],2.85,1.1)),
      ],
    },
    props:[
      ...rowBuildings,
      ...blocks(northBlock,broadAngle,"ブロード通り北側の商家 "),
      ...blocks(southBlock,broadAngle+180,"ブロード通り南側の商家 "),
      ...blocks(vendueBlock,broadAngle,"ヴェンデュー通り周辺の街区 "),
      prop("イースト・ベイ通り東側のコーツ・ロウ",coates,[[24,136,1.58,direction([20,170],[10,110])]]),
      prop("埠頭裏の煉瓦造りの商家",townhouse({w:12,d:10.5,floors:2,courses:7.7,wall:"clay",shape:"gambrel",
        roofColor:"wood",rise:7,bays:[-6,0,6],entry:-6,stack:[5]}),[[68,238,1.65,direction([85,268],[53,208])]]),
      prop("トラッド通りへ続く庭付きの商家",townhouse({w:14,d:10,floors:2,courses:8.1,wall:"iv",shape:"endGable",
        roofColor:"slate",rise:8,bays:[-7,0,7],entry:0,shutters:true,stack:[-6],rear:true}),[[857,450,1.83,broadAngle+180]]),
      prop("シティ・ギャラリー",gallery,[[244,-272,1.48,heading+180]]),
      {...prop("パイナップル噴水",fountain,[[...fountainPosition,fountainSize,0]]),motion:{type:"waterfall",width:.74,paths:waterSpills}},
      run("北桟橋の板張りの甲板と杭",pierSpan,25,[[pierFoot,pierEnd],[[267,-483],[267,-456]],[[267,-434],[267,-410]]]),
      run("北桟橋のＴ字の継ぎ目",pierSection([1]),25,[[[267,-456],[267,-434]]]),
      prop("北桟橋の屋根付き腰掛け",pierShelter,[[386,-448,1,broadAngle],[331,-448,1,broadAngle]]),
      run("岸から桟橋への取り付け",pierSection(sides,[8.62]),25,[[pierStart,pierFoot],[wharfStart,wharfFoot]]),
      run("アジャーズ埠頭の展望桟橋",pierSpan,25,[[wharfFoot,wharfEnd],[[64,358],[64,385]]]),
      prop("入り江の塩性湿地",marshGrass,[[-84,203,1.03,45],[-57,239,1.14,44],[-53,249,.94,42],
        [-36,259,1.12,54],[-18,271,1.08,43],[2,292,.96,37],[22,312,1.17,62],[43,329,.91,54],[49,339,1.06,43],
        [140,428,1.03,45],[167,453,.83,52],[210,489,1.11,51],[235,518,1.22,48],[253,543,1.1,46],
        [-86,-214,.91,199],[-57,-241,.88,185],[-41,-248,.85,239],[46,-307,.91,71],[108,-326,.82,91],
        [143,-341,1.05,87],[176,-349,.87,81],[204,-351,.85,99]]),
      run("港の柵",iron,20,[quay.slice(0,8),quay.slice(9)]),
      run("商家の煉瓦塀",gardenWall,21,[
        [rowPoint(22,-91),rowPoint(96,-91),rowPoint(96,-52)],
        [rowPoint(151,-108),rowPoint(212,-108),rowPoint(212,-65)],
        [rowPoint(271,-112),rowPoint(337,-112),rowPoint(337,-72)],
        [[421,259],[421,311],[477,311]],[[545,317],[590,317],[604,354]],
        [[663,303],[690,307],[705,308]],[[742,309],[819,315],[819,286]],[[884,317],[935,318],[935,271]],
        [[479,-277],[479,-323],[529,-323]],[[691,-269],[691,-323],[735,-323]],
        [[856,-283],[854,-326],[918,-326]],[[1069,-281],[1069,-332],[1146,-332]],
        [[643,-434],[640,-477],[680,-477]],[[756,-447],[752,-483],[797,-483]],[[846,-445],[845,-478],[897,-478]],
      ]),
      run("中庭の鉄柵",iron,20,[[[431,254],[473,254]],[[515,269],[541,269]],[[729,251],[813,251]],
        [[864,257],[915,257]],[[482,-271],[534,-271]],[[736,-273],[787,-273]]]),
      prop("屋敷と遊歩道のライブオーク",liveOak(),[
        [-61,168,1.31,52],[-39,189,1.29,13],[-16,203,.91,29],[29,262,.98,67],
        [159,375,1.08,184],[186,402,1.23,21],[245,433,1.19,257],[291,506,1.08,218],
        [363,553,1.33,12],[418,578,1.14,34],[475,621,1.3,97],[527,669,1.36,14],
        [78,-213,1.06,43],[112,-236,1.03,219],
        [139,-226,.89,123],[297,-270,1.05,93],[318,-284,1.06,151],[347,-298,.94,234],[377,-305,1.01,42],
        [389,-324,1.11,91],[410,-352,1.19,132],[424,-326,1.22,231],[438,-350,1.23,254],[451,-333,.96,129],
        [489,-434,1.11,25],[509,-442,1.31,75],[534,-461,1.18,214],[555,-450,1.06,20],[575,-466,1.12,127],
        [602,-465,1.11,141],[638,-480,1.24,316],[667,-497,1.19,110],[686,-487,1.12,191],[719,-509,1.28,320],
        [748,-503,1.14,290],[771,-534,1.16,218],[804,-527,1.25,243],[864,-454,1.16,140],[924,-463,1.12,77],
        [552,-289,1.03,41],[623,-317,1.12,19],[704,-339,1.17,192],[789,-316,1.27,139],
        [958,-283,1.08,263],[1019,-312,1.43,84],[1242,-315,1.34,17],[1298,-273,1.21,39],
        [435,255,1.08,268],[505,261,1.12,63],[573,301,1.23,124],[659,275,1.03,244],[835,286,1.35,45],
        [914,298,1.33,241],[1012,284,1.32,36],[1223,301,1.13,139],[1285,305,1.18,224],
        [682,444,1.1,46],[749,451,1.07,189],[799,461,1.13,9],[921,458,1.25,119],[1003,457,1.2,222],
      ]),
      prop("岸辺とイースト・ベイ通りのヤシ",palm,[[-90,12,.94,53],[-71,-72,1.06,25],[-39,-145,.97,219],
        [14,-212,1.04,35],[83,-252,.91,146],[218,-313,1.06,42],[255,-333,.95,87],
        [328,-369,.96,23],[357,-382,1.05,244],[398,-408,1.08,129],[453,-448,1.11,231],
        [463,-444,.97,231],[486,-451,1.1,250],[524,-488,1.02,240],[557,-508,1.14,107],[608,-534,1.08,80],
        [645,-565,1.16,200],[682,-588,1.1,37],[724,-609,1.08,133],[779,-614,1.18,221],
        [10,271,1.08,51],[156,407,1.11,77],[200,451,.98,192],[262,503,1.05,39],[327,559,1.06,101],
        [231,326,1.25,52],[...rowPoint(19,-18),1.14,42],[...rowPoint(100,-17),1.07,117],
        [...rowPoint(208,-17),1.22,9],[...rowPoint(313,-17),1.14,87],[...rowPoint(410,-17),1.12,46]]),
      prop("噴水広場と遊歩道のベンチ",bench,[[137,-266,.84,110],[206,-273,.89,220],[218,-300,.92,138],
        [101,-202,.87,0],[308,-322,.91,28],[388,-369,.93,31],[486,-432,1,37],[530,-432,.98,38],
        [94,308,.93,39],[125,331,.96,42],[179,406,.92,39],[239,478,.95,40],
        [485,-427,.9,55],[551,-474,.91,56],[594,-494,.91,42],[673,-510,1.02,23],[721,-558,1,58],
        [472,298,.94,broadAngle],[568,365,.94,broadAngle],[879,313,.92,broadAngle]]),
      prop("花壇と中庭",gardenBed,[[145,-282,.87,5],[150,-248,.9,15],[192,-283,.94,18],[196,-248,.88,62],
        [328,-309,.95,78],[351,-318,.89,29],[567,-277,1.15,broadAngle],[668,-308,1.06,61],
        [724,-306,1.09,23],[894,-286,1.13,91],[460,282,1.15,23],[477,289,1.07,23],[536,300,1.1,54],
        [581,342,1.18,97],[676,286,1.09,84],[751,284,1.12,46],[797,276,1.2,73],[881,284,1.21,26],
        [...rowPoint(54,-74),1.01,rowAngle],[...rowPoint(176,-89),1.16,rowAngle],[...rowPoint(282,-91),1.12,rowAngle]]),
      prop("生垣",hedge,[[119,-231,.94,135],[222,-286,1.08,40],[281,-316,.99,43],[307,-298,1.01,41],
        [143,-257,.93,76],[153,-243,.95,28],[196,-245,.96,-25],[204,-258,.97,-64],
        [161,373,1.14,74],[204,393,1.13,45],[219,433,1.02,132],[258,453,1.25,63],[280,475,1.14,73],
        [488,-276,1.2,18],[587,-270,1.21,41],[693,-295,1.12,95],[854,-278,1.12,35],[936,-278,1.09,41],
        [435,303,1.23,14],[494,298,1.11,245],[510,307,1.17,290],[596,359,1.07,74],[671,301,1.17,3],
        [748,310,1.2,13],[800,300,1.15,18],[891,319,1.21,63],[924,314,1.18,13],
        [...rowPoint(35,-89),1.08,rowAngle],[...rowPoint(114,-84),1.17,rowAngle],[...rowPoint(218,-103),1.15,rowAngle]]),
      prop("街灯",lamp,[[42,-115,.91,0],[125,-219,.94,0],[201,-300,1.01,0],[288,-337,1.04,0],
        [353,-356,1,0],[452,-218,1.05,0],[598,-216,.95,0],[631,-213,1.13,0],[788,-212,1.05,0],[963,-214,1.1,0],
        [1001,-219,1.1,0],[1142,-213,1.15,0],[275,240,1.1,0],[460,247,1.11,0],[605,251,1.1,0],
        [632,247,1.05,0],[986,246,1.1,0],[1044,244,1.14,0],[...rowPoint(136,20),1.02,0],[...rowPoint(287,20),1.11,0]]),
    ],
  });
})();
