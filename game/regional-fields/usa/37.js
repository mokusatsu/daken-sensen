"use strict";

(() => {
  const {heading,pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, cos=Math.cos(yaw), sin=Math.sin(yaw);
  const grade=35, fortScale=2.2;
  const enemy=battleArt.fieldLayout.forts[0]-500;
  const gate=[-enemy*sin,enemy*cos], gateLocal=[-18.5,30];
  const fortAt=([x,y])=>{
    const across=(x-gateLocal[0])*fortScale, out=(y-gateLocal[1])*fortScale;
    return [gate[0]+across*cos-out*sin,gate[1]+across*sin+out*cos];
  };
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const ellipse=([x,y],rx,ry,count=40)=>Array.from({length:count},(_,i)=>{
    const angle=i*2*Math.PI/count;
    return [x+rx*Math.cos(angle),y+ry*Math.sin(angle)];
  });
  const area=(material,points,edge=5,level=grade)=>({shape:"area",material,points,edge,level});
  const line=(material,points,width,edge=4,level=grade)=>({shape:"line",material,points,width,edge,level});
  const prop=(label,parts,at)=>({label,parts,at});
  const box=(x,y,z,w,d,h,mat)=>`b ${x} ${y} ${z} ${w} ${d} ${h} .04 ${mat}`;
  const oval=(x,y,z,w,d,h,mat)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod=(a,b,r,mat)=>`l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;
  const span=(a,b,step=1)=>Array.from({length:Math.floor((b-a)/step)+1},(_,i)=>a+i*step);
  const sides=[-1,1];

  // 1958年の平面図と南・東立面。ローカルの +x が北、+y が東。
  // 南東の玄関テラスと南西の式典テラスを開け、北西を Flight Room とする。
  const slab=(x0,y0,x1,y1,z,h,material)=>box((x0+x1)/2,(y0+y1)/2,z,(x1-x0)/2,(y1-y0)/2,h,material);
  const windowWall=(axis,at,a,b,bottom,top,bays)=>{
    const part=(along,z,w,d,h,mat)=>axis==="x"?box(at,along,z,d,w,h,mat):box(along,at,z,w,d,h,mat);
    const w=(b-a)/bays, center=(a+b)/2;
    return [
      ...span(0,bays-1).flatMap(i=>[
        part(a+w*(i+.5),(top+bottom)/2,w/2+.03,.48,(top-bottom)/2,i%3===1?"steel":"deep"),
        part(a+w*(i+.5),bottom+1.05,w/2,.56,.46,"slate"),
      ]),
      ...span(0,bays).map(i=>part(a+w*i,(top+bottom)/2,.44,.69,(top-bottom)/2,"clay")),
      ...[bottom,top-1.5,top].map(z=>part(center,z,(b-a)/2,.71,.42,"clay")),
    ];
  };
  const flightCenter=[14,-14.5], flightRoof=[];
  // 反り上がる四辺は薄い庇。弧の下に採光窓、庇の上に浅いシェルが載る。
  for(const axis of ["x","y"]) for(const side of sides) {
    for(const offset of span(-13,13)) {
      const arch=9.7+7.4*Math.sqrt(Math.max(0,1-(offset/13)**2));
      const slice=(across,depth,z,w,d,h,mat)=>axis==="x" ?
        box(flightCenter[0]+side*depth,flightCenter[1]+across,z,d,w,h,mat) :
        box(flightCenter[0]+across,flightCenter[1]+side*depth,z,w,d,h,mat);
      if(axis==="x"||side===-1)
        flightRoof.push(slice(offset,13.08,(arch+9.25)/2,.56,.55,Math.max(.52,(arch-9.25)/2),offset%4===0?"steel":"deep"));
      for(const z of span(Math.ceil(arch),18)) {
        const outset=13.1+4.35*((z-9)/9)**2;
        flightRoof.push(slice(offset*(outset/13),outset,z,.73,.71,.55,z>16?"ash":"tan"));
      }
    }
  }
  const fort=[
    slab(-28.5,-28.5,28.5,28.5,.62,.76,"tan"),
    slab(-28,-28,28,28,1.5,.76,"ash"),
    slab(-27,-27,1,-1,2.08,.44,"ash"),
    slab(-27,13,-9,28.4,1.93,.52,"ash"),
    slab(-27.5,26,-9.7,29.1,.97,.59,"ash"),
    slab(-28.1,28.5,-9.7,30,.28,.51,"ash"),
    slab(-29.2,14,-26.4,28.7,.52,.68,"ash"),
    slab(-29.8,14,-28.2,29,.14,.52,"ash"),
    slab(-23,-1.25,27,12.2,5.55,3.57,"tan"),
    slab(-24,-1.8,27.9,13.4,9.15,.72,"ash"),
    slab(-23.5,-1.3,27.4,12.9,9.88,.58,"slate"),
    slab(-8.9,13.7,27.6,26.9,5.35,3.51,"tan"),
    slab(-9.6,13.15,28.4,28.55,8.84,.74,"ash"),
    slab(-9.1,13.65,27.9,28.05,9.61,.57,"wood"),
    slab(-7.9,25,11.9,26.1,5.2,3.52,"deep"),
    ...[-8.55,-3.1,3.5,10.2,19.1,27.7].map(x=>box(x,27.14,5.25,.78,1.42,3.46,"ash")),
    slab(11.55,26.3,27.9,28.3,5.55,3.51,"tan"),
    ...[12.3,17.2,22.3,27.76].map(x=>box(x,28.4,5.57,.43,.48,3.12,"ash")),
    ...windowWall("y",12.7,-23,-9.4,2.55,8.55,4),
    box(-18.5,13.53,5.38,3.27,.47,2.95,"deep"),
    ...[-21.45,-18.5,-15.55].map(x=>box(x,13.78,5.36,.45,.43,2.98,"clay")),
    box(-18.5,13.76,7.3,3.44,.4,.39,"clay"),
    box(-18.5,14.18,2.33,3.53,1,.44,"iv"),
    ...[-19.17,-17.85].map(x=>box(x,14.01,4.85,.35,.36,.57,"steel")),
    ...[-23.75,-13].flatMap(x=>[
      rod([x,21.6,2],[x,21.6,5.28],.37,"steel"),
      rod([x,26,1.39],[x,26,4.65],.38,"steel"),
      rod([x,21.6,5.25],[x,26,4.62],.41,"steel"),
    ]),
    // 低い東棟のテラス側に打放しコンクリートのレリーフ。
    ...[-1,1].flatMap(sign=>span(0,5).map(i=>
      box(-9.63,19.5+sign*(.4+i*.92),3.3+i*.44,.36,.55,.52,i%2?"iv":"ash"))),
    ...windowWall("y",-1.7,-22,-.7,2.35,8.61,5),
    ...windowWall("x",.79,-27.3,-1.2,2.35,8.95,7),
    ...windowWall("y",-27.27,1.12,26.85,2.35,8.95,7),
    ...windowWall("x",26.99,-27.1,-1.3,2.35,8.95,7),
    ...[.9,26.9].flatMap(x=>[-27,-1.6].map(y=>box(x,y,5.55,1.16,1.09,3.58,"ash"))),
    box(...flightCenter,9.15,13.95,13.95,.78,"ash"),
    box(...flightCenter,17.77,17.63,17.63,.65,"tan"),
    box(...flightCenter,18.41,17.86,17.86,.57,"ash"),
    oval(...flightCenter,18.59,15.65,15.65,2.71,"ash"),
    ...flightRoof,
    ...[-23,-17,-11,-5].map(y=>box(-15.4,y,2.1,.50,2.54,.43,"tan")),
    ...[-22,-16,-10,-4].map(y=>box(-27.65,y,2.02,.43,2.46,.43,"tan")),
  ];
  const fortOrigin=fortAt([0,0]);
  const concretePalette={
    tan:[0x7d7264,0xa09583,0xc3b7a2],ash:[0x8d8275,0xaaa092,0xd1c7b9],
    iv:[0xa49885,0xc4b9a3,0xe0d7c3],slate:[0x555650,0x73736b,0x98968a],
    wood:[0x494741,0x66615a,0x8f8876],deep:[0x182b30,0x33454a,0x576969],
    steel:[0x566563,0x788a86,0xb0bfb5],clay:[0x944b2f,0xc87744,0xec9b58],
  };
  const rgba=rgb=>(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  function visitorColors(renderer) {
    const colors=[0];
    for(const [material,tones] of Object.entries(concretePalette)) {
      const brightest=Math.max(...renderer.sculpt(box(0,0,0,2,2,2,material)).data);
      tones.forEach((rgb,i)=>{
        colors[brightest-2+i]=rgba(rgb);
      });
    }
    return colors;
  }

  const summit=[-387,311], hillRadii=[179,173], monumentScale=2.18;
  const hillRise=80.5;
  const duneGrass="#a49d6a", summitGrass="#a7ac78";
  const duneForms=[
    ["hill",...summit,...hillRadii,hillRise,"duneGrass"],
    ["hill",-475,348,117,115,42,"duneGrass"],
    ["hill",-344,421,140,79,36,"duneGrass"],
    ["hill",-477,380,54,45,53,"duneSwardGrass"],
    ["hill",-417,431,54,58,48,"duneSwardGrass"],
    ["hill",-312,334,55,32,69,"duneSwardGrass"],
    ["hill",-279,309,48,39,54,"exposedSand"],
    ["hill",-463,367,66,39,59,"duneSwardGrass"],
  ];
  const crest=area("summitGrass",ellipse(summit,hillRadii[0]*.42,hillRadii[1]*.42),19,grade+hillRise);
  const crestAt=indexTerrainFeatures([crest]), {noise}=createFieldTerrainGrid();
  function hillLevel([x,y]) {
    // 地形の丘と同じ傾斜を使い、園路の舗装を土の上に保つ。
    const u=500-x*sin+y*cos, v=-x*cos-y*sin;
    const scale=.96+.10*(noise(u/94+37,v/77)-.5)+.045*(noise(u/27,v/31+37)-.5);
    const rise=Math.max(...duneForms.map(([,cx,cy,w,d,height])=>{
      const r=Math.min(1,Math.hypot((x-cx)/w,(y-cy)/d)*scale);
      return height*(1-r)*(1+r*.85);
    }));
    const level=grade+rise;
    return crestAt(x,y).reduce((current,top)=>current+(top.level-current)*top.weight(x,y),level);
  }
  const summitWalk=[
    [-225,183],[-227,219],[-243,248],[-264,264],[-268,299],[-253,330],[-266,356],
    [-299,373],[-331,361],[-347,336],[-350,321],[-359,310],
  ];
  const westWalk=[
    [-609,306],[-580,305],[-551,293],[-525,278],[-498,270],[-472,283],[-453,309],[-426,328],[-408,341],[-390,347],
  ];
  const southWalk=[
    [-418,514],[-404,474],[-363,445],[-337,422],[-319,397],[-324,376],[-331,361],
  ];
  // 各区間の土の高さで舗装し、折れた園路を斜面と頂上の星形へつなぐ。
  function slopeWalk(points,width) {
    const lerp=([x,y],[ex,ey],t)=>[x+(ex-x)*t,y+(ey-y)*t];
    return points.slice(1).flatMap((to,i)=>{
      const from=points[i], count=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/4);
      return span(0,count-1).map(j=>{
        const a=lerp(from,to,j/count), b=lerp(from,to,(j+1)/count);
        return line("summitPaving",[a,b],width,3,hillLevel(lerp(a,b,.5)));
      });
    });
  }
  function polygonSlab(points,z,h,mat) {
    const low=Math.ceil(Math.min(...points.map(p=>p[1]))), high=Math.floor(Math.max(...points.map(p=>p[1])));
    return span(low,high).flatMap(y=>{
      const cuts=points.flatMap(([ax,ay],i)=>{
        const [bx,by]=points[(i+1)%points.length];
        return (ay>y)===(by>y)?[]:[ax+(y-ay)*(bx-ax)/(by-ay)];
      }).sort((a,b)=>a-b);
      return span(0,cuts.length/2-1).map(i=>{
        const a=cuts[i*2], b=cuts[i*2+1];
        return box((a+b)/2,y,z,Math.max(.39,(b-a)/2),.55,h,mat);
      });
    });
  }
  const star=r=>span(0,9).map(i=>{
    const theta=Math.PI/2+i*Math.PI/5, radius=i%2?r*.65:r;
    return [radius*Math.cos(theta),radius*Math.sin(theta)];
  });
  function shaftProfile(z) {
    const i=z-4;
    return [5.25-i*.084+4.1*Math.exp(-i/3.9),5.2-.067*i+1.5*Math.exp(-i/5),-10.2+.19*i];
  }
  function feather(side,i) {
    const points=[[8.1+i*.72,.88-i*.12],[14.6+i*1.3,.72-i*.105],[23+i*1.7,.29-i*.055]].map(([z,t])=>{
      const [width,front,back]=shaftProfile(z);
      return [side*(width*t+.20),back+(front-back)*t,z];
    });
    return [rod(points[0],points[1],.64,"ash"),rod(points[1],points[2],.56,i%2?"steel":"ash")];
  }
  const monument=[
    ...polygonSlab(star(23.4),.55,.82,"steel"),
    ...polygonSlab(star(22.7),1.55,.63,"ash"),
    ...polygonSlab(star(21.7),2.35,.6,"steel"),
    ...polygonSlab(star(20.8),2.96,.56,"iv"),
    ...polygonSlab(star(19.2),3.25,.47,"ash"),
    // 台座の三角形から側面の翼へ続く繰形。
    ...span(0,29).flatMap(i=>{
      const [w,front,back]=shaftProfile(4+i);
      return polygonSlab([[-w,front],[w,front],[0,back]],4+i,.6,i===0?"ash":"iv");
    }),
    ...sides.flatMap(s=>span(0,4).flatMap(i=>feather(s,i))),
    ...polygonSlab([[-3.12,3.57],[3.12,3.57],[0,-4.8]],33.25,.75,"ash"),
    oval(0,.2,34.23,1.39,1.54,.94,"deep"),
    box(0,6.22,6.14,1.65,.56,2.48,"deep"),
    ...[-1.6,1.6].map(x=>box(x,6.62,6.09,.5,.64,2.58,"ash")),
    ...[10.55,11.64,13.2,14.23].map((z,i)=>box(0,5.24-i*.06,z,2.06-(i%2)*.48,.35,.34,"ash")),
    ...[-3.4,3.4].flatMap(x=>[
      box(x,12.3,4.53,.88,.86,1.04,"iv"),oval(x,12.37,6.03,.81,.61,.58,"deep"),
      oval(x,12.42,6.77,.51,.48,.65,"moss"),
    ]),
  ];

  const launch=[64,-320], foot=.64, north=[.991,-Math.sqrt(1-.991**2)];
  const onFlightLine=(feet,offset=0)=>[
    launch[0]+feet*foot*north[0]-offset*north[1],launch[1]+feet*foot*north[1]+offset*north[0],
  ];
  const flightAngle=Math.atan2(north[1],north[0])*180/Math.PI;
  const distances=[120,175,200,852];
  const boulder=[
    oval(0,0,3.1,7.7,4.65,4.3,"ash"),oval(-2,.46,6.1,4.53,3.84,2.59,"steel"),
    oval(2.2,-.4,6.18,4.1,3.73,3.23,"iv"),box(.75,4.14,5.05,2.9,.65,1.91,"deep"),
    ...[4.45,5.33,6.25].map((z,i)=>box(.75,4.67,z,2.05-i*.17,.38,.24,"gold")),
  ];
  const marker=[
    box(0,0,.37,3.05,2.19,.65,"steel"),box(0,0,2.68,2.87,1.87,2.62,"ash"),
    box(0,-.17,4.77,2.72,1.69,.76,"iv"),box(0,1.84,3.29,2.37,.53,1.13,"slate"),
    ...[3.01,3.64].map(z=>box(0,2.22,z,1.64,.38,.31,"iv")),
  ];
  const railHalf=60*foot/2;
  const launchRail=[
    box(0,0,.5,railHalf,.97,.57,"wood"),box(0,0,1.12,railHalf,.54,.35,"steel"),
    ...span(-15,15,5).map(x=>box(x,0,.25,1.09,1.93,.54,"tan")),
  ];

  function campRoof(w,d,eave,rise) {
    return span(-w-1,w+1).flatMap(x=>{
      const z=eave+rise*Math.max(0,1-Math.abs(x)/(w+1));
      return [box(x,0,z,.56,d+1,.63,"slate"),
        ...[-d-.99,d+.99].map(y=>box(x,y,z,.57,.42,.53,"steel"))];
    }).concat(span(-d,d,3).flatMap(y=>sides.map(sign=>
      rod([0,y,eave+rise+.44],[sign*(w+1),y,eave+.48],.34,"steel"))));
  }
  const hangar=[
    box(0,0,.33,12.5,5.95,.63,"wood"),
    box(0,-5.41,4.33,12.1,.56,4.41,"slate"),
    ...sides.map(sign=>box(sign*11.57,0,4.33,.62,5.49,4.42,"slate")),
    box(0,-4.69,4.18,11.49,.59,4.08,"deep"),
    ...span(1,8,1.55).flatMap(z=>[box(0,-5.76,z,11.85,.43,.29,"steel"),
      ...sides.map(sign=>box(sign*12.04,0,z,.41,5.5,.32,"steel"))]),
    // 格納庫の長辺が大きく開き、跳ね上げた板戸は園路側へ張り出す。
    ...[-11.78,11.78].map(x=>box(x,5.58,4.38,.62,.69,4.42,"steel")),
    box(0,5.57,8.56,12.21,.71,.74,"wood"),
    ...span(0,6).map(i=>box(0,5.66+i*.62,8.51-i*.16,11.52,.53,.43,i%2?"slate":"steel")),
    ...[-10.67,10.67].flatMap(x=>[
      rod([x,5.47,4.2],[x,9.24,7.57],.48,"steel"),
      rod([x,9.26,0],[x,9.26,7.59],.52,"slate"),
    ]),
    ...span(-5,5).map(y=>box(0,y,8.9+(6-Math.abs(y))*.59,12.85,.56,.68,"slate")),
    ...span(-12,12,3).flatMap(x=>sides.map(sign=>
      rod([x,0,12.89],[x,sign*6.08,9.31],.32,"steel"))),
    box(-6,1.8,1.13,1.53,2.08,1.12,"tan"),box(8,-2.8,.74,2.4,1.25,.78,"tan"),
  ];
  const workshop=[
    box(0,0,.29,5.07,11.02,.59,"wood"),box(0,0,4.04,4.99,10.76,4.09,"ash"),
    ...span(-9.5,10,1.5).flatMap((y,i)=>sides.map(s=>
      box(s*5.04,y,4.1,.43,.34,3.93,i%3===0?"steel":"ash"))),
    ...sides.flatMap(s=>span(-4.4,4.4,1.25).map((x,i)=>
      box(x,s*10.79,4.05,.36,.41,3.96,i%3===2?"steel":"ash"))),
    ...span(0,3).map(i=>box(0,10.57,8.19+i*.9,4.7-i*1.02,.54,.53,"ash")),
    box(0,10.9,3.45,1.57,.56,3.52,"deep"),
    box(1.98,11.48,3.51,1.01,.58,3.55,"slate"),
    ...[1.08,5.66].map(z=>box(1.98,11.99,z,1.04,.48,.43,"steel")),
    box(0,11.06,8.8,1.14,.46,1.67,"deep"),
    box(0,11.52,8.89,1.25,.36,.34,"steel"),
    box(5.19,5.5,5.23,.43,1.21,1.29,"deep"),box(5.42,5.51,5.25,.46,1.33,.35,"steel"),
    box(-2.33,2.88,10.64,.59,.61,2.29,"deep"),
    ...campRoof(5.03,10.76,8.32,3.9),
  ];
  const wayside=[
    ...sides.map(s=>rod([s*2.1,0,0],[s*2.1,0,4.5],.47,"deep")),
    box(0,.16,4.27,3.32,1.19,.5,"steel"),
    box(0,.75,4.59,3.05,.55,.46,"iv"),
    box(-1.59,.69,4.89,.75,.58,.3,"wood"),box(1.14,.65,4.89,1.03,.25,.28,"slate"),
  ];
  const bench=[
    ...sides.flatMap(s=>[box(s*3.5,0,.95,.56,1.13,1.04,"ash"),box(s*3.5,-1,2.57,.46,.5,1.42,"steel")]),
    box(0,0,2.17,5.1,1.26,.46,"wood"),box(0,-1.24,3.36,5.1,.51,.68,"tan"),
  ];

  const garden=[-431,564], gardenRadii=[120,64], flyerScale=2.74, flyerAngle=-13;
  const struts=[-16,-10,-4,4,10,16];
  const bronzeFlyer=[
    // 記念彫刻の上下主翼と張り線、前方の二枚の昇降舵、後方の二枚の方向舵。
    ...[5.2,16.1].flatMap(z=>span(-20,20).map(x=>{
      const tip=Math.max(0,Math.abs(x)-16)/4;
      return box(x,-.2+tip*.54,z-tip*.39,.58,2.77-tip*.85,.58,"tea");
    })),
    ...[5.22,16.13].flatMap(z=>[
      rod([-18.6,2.44,z],[18.6,2.44,z],.38,"tan"),
      rod([-18.9,-2.6,z],[18.9,-2.6,z],.39,"wood"),
    ]),
    ...struts.flatMap(x=>sides.map(sign=>
      rod([x,sign*2.1,5.51],[x,-.24+sign*2.21,15.78],.38,"tan"))),
    ...struts.slice(0,-1).flatMap((x,i)=>[
      rod([x,2.13,5.47],[struts[i+1],2.14,15.72],.29,"wood"),
      rod([x,-2.07,15.72],[struts[i+1],-1.98,5.47],.29,"wood"),
    ]),
    ...sides.flatMap(s=>[
      rod([s*4,-8.1,2.78],[s*4,7.7,2.94],.54,"wood"),
      rod([s*3.8,7.6,2.97],[s*3.65,12.8,7.15],.52,"tea"),
      rod([s*3.9,2.3,15.63],[s*3.65,12.8,9.2],.42,"tan"),
      rod([s*3.78,-3.3,4.68],[s*1.79,-13.3,5.6],.45,"wood"),
      rod([s*3.78,-2.6,14.7],[s*1.79,-13.3,9.9],.4,"tan"),
      box(s*1.59,-12.54,8.3,.5,2.74,2.56,"tea"),
      box(s*1.59,-14.72,8.36,.44,1.04,2.64,"tan"),
      rod([s*1.48,1.9,0],[s*1.48,1.85,4.6],.54,"deep"),
    ]),
    ...[7.07,9.25].map(z=>box(0,12.46,z,5.71,1.35,.53,"tan")),
    ...[-4.76,4.76].map(x=>rod([x,12.5,7.16],[x,12.55,9.46],.39,"wood")),
    ...sides.map(s=>rod([s*4.85-.95,-4.2,5.31],[s*4.85+1.05,-4.14,13.4],.62,"wood")),
    box(-1.61,-.18,6.22,1.05,1.82,1.2,"deep"),
    oval(1.6,.86,6.45,.95,2.2,.82,"wood"),oval(1.7,3.25,6.78,.75,.74,.68,"tan"),
  ];
  function witness(pose) {
    const reaching=pose==="run", bend=pose==="camera";
    const lean=reaching?1.15:bend?2.2:0;
    return [
      rod([-1.13,reaching?1.88:1,0],[-.75,-.25,3.5],.64,"deep"),
      rod([1.26,reaching?-1.68:-.75,0],[.5,-.03,3.62],.66,"moss"),
      rod([0,0,3.65],[.13,lean,5.68-(bend?1.35:0)],.98,"moss"),
      oval(.15,lean+.21,bend?4.6:6.48,.70,.65,.79,"steel"),
      box(.15,lean+.22,bend?5.21:7,.82,.76,.41,"moss"),
      rod([-.55,lean-.2,bend?4.24:5.48],[-1.59,bend?3.38:.98,bend?4.19:4.17],.48,"moss"),
      pose==="raised"?rod([.57,0,5.51],[1.75,.77,7.97],.49,"steel"):
        rod([.57,lean,bend?4.25:5.48],[reaching?.55:1.6,lean+(reaching?3.2:1.13),bend?4.51:5.02],.49,"moss"),
    ];
  }
  const cameraTripod=[
    ...[[-1.7,1.6],[1.75,1.5],[.3,-1.8]].map(([x,y])=>rod([x,y,0],[0,0,4.6],.38,"wood")),
    box(0,0,4.8,1.06,.91,.72,"deep"),box(-.08,.93,4.87,.6,.56,.55,"tan"),
  ];
  const grass=[
    ...[-2.8,-1.6,-.5,.55,1.43,2.55].map((x,i)=>
      rod([x*.47,0,0],[x*1.12+1.5,(i%3-1)*1.45,1.9+(i%3)*.7],.32,i%3?"moss":"gold")),
    ...[-1.84,.57,1.6].map((x,i)=>rod([x*.48,.71,0],[x+1.98,.7,3.1+i*.46],.34,"tan")),
  ];
  const scrub=[
    rod([0,0,0],[1.48,-.62,4.02],.67,"wood"),rod([0,0,0],[-3.2,.46,3.97],.55,"wood"),
    oval(-2.45,0,2.45,3.89,2.85,2.89,"moss"),oval(3.19,-.6,3.91,4.69,3.06,3.66,"moss"),
    oval(1.44,-1.67,5.13,3.17,2.44,2.55,"lime"),
  ];
  const oak=[
    rod([0,0,0],[1.7,-1.4,8.8],1.3,"wood"),
    rod([.93,-.82,5.15],[-6.1,-1.55,12.87],.91,"wood"),
    rod([1.22,-.9,5.46],[7.9,1.38,13.64],.98,"tea"),
    rod([1.27,-.84,7.21],[2.4,-5.8,14.68],.74,"wood"),
    oval(-5.9,-.85,12.53,6.5,4.69,4.2,"moss"),oval(7.3,.71,13.55,6.71,4.93,4.3,"moss"),
    oval(-.19,-4.23,14.49,6.6,4.33,4.62,"moss"),oval(3.6,2.28,15.32,6.27,4.65,4.45,"moss"),
    oval(-3.8,2.8,15.45,5.91,4.41,3.38,"lime"),oval(6.55,-2.13,16.55,5.84,4.32,3.48,"moss"),
    oval(-1.13,-1.89,17.91,6.46,5.04,3.97,"moss"),
  ];
  const pilotDeck=[
    box(0,0,4.92,10.4,10.09,3.45,"tan"),box(0,5.31,1.1,11.1,13.3,1.1,"iv"),
    box(0,10.4,2.24,11.16,7.62,.51,"wood"),box(0,10.36,2.65,10.82,7.5,.43,"tan"),
    box(0,9.97,5.64,3.68,.49,2.35,"iv"),box(0,10.39,5.58,3.12,.43,2.03,"deep"),
    ...[-2.79,0,2.79].map(x=>box(x,10.82,5.54,.41,.35,2.13,"iv")),
    ...[-7.05,7.05].flatMap(x=>[box(x,10.27,6.09,1.55,.4,1.59,"iv"),box(x,10.57,6.09,1.19,.38,1.28,"steel")]),
    ...[-10.2,10.2].flatMap(x=>[15.3,7.3,-4.9].map(y=>rod([x,y,2.7],[x,y,11],.69,"iv"))),
    box(0,2.9,10.74,10.84,13.22,.56,"iv"),
    ...span(-11,11).map(x=>box(x,3,11.0+(1-Math.abs(x)/11)*7.3,.55,13.48,.63,"slate")),
    ...sides.flatMap(s=>[
      rod([s*11.14,16.48,11],[0,16.48,18.36],.64,"iv"),
      rod([s*6.55,16.41,15.13],[0,16.41,11],.54,"iv"),
      rod([s*10.13,16.15,4.35],[s*3.85,16.15,4.35],.52,"tan"),
      ...[4.2,6.1,8.03,9.92].map(x=>rod([s*x,16.14,2.7],[s*x,16.14,4.26],.37,"wood")),
    ]),
    rod([0,16.4,11],[0,16.4,18.25],.59,"iv"),
    ...span(0,3).map(i=>box(0,20.4-i*.93,.26+i*.58,3.85,.66,.51,"tan")),
    ...span(0,7).flatMap(i=>[
      box(11.63+i*1.32,11.85,2.28-i*.27,.77,2.28,.50,"tan"),
      ...[[-1,9.56],[1,14.25]].map(([s,y])=>rod([11.23+i*1.32,y,2.14-i*.26],
        [11.23+i*1.32,y,3.97-i*.26],.31,s<0?"wood":"tan")),
    ]),
    ...[9.58,14.23].map(y=>rod([10.9,y,4.19],[21.13,y,2.11],.51,"wood")),
  ];
  const picnicTable=[
    box(0,0,3.15,5.12,2.04,.49,"tan"),
    ...sides.flatMap(s=>[
      box(0,2.83*s,1.72,5.23,.75,.41,"tan"),
      rod([-3.4,1.68*s,2.93],[-3.4,2.93*s,0],.53,"deep"),
      rod([3.4,1.68*s,2.93],[3.4,2.93*s,0],.53,"deep"),
    ]),
    ...[-3.4,3.4].map(x=>rod([x,-3.35,1.44],[x,3.35,1.44],.54,"wood")),
  ];
  const pilotKiosk=[
    ...sides.map(s=>rod([s*3.08,0,0],[s*3.08,0,9.51],.57,"slate")),
    box(0,0,6.38,3.56,.58,3.16,"deep"),box(0,.62,6.36,3.14,.43,2.63,"iv"),
    box(0,.79,8.61,2.86,.39,.51,"slate"),
    oval(-.62,.84,6.16,1.64,.43,1.51,"moss"),
    rod([.31,1.05,4.74],[-1.69,1.05,7.76],.29,"steel"),
    ...[5.24,6.23,7.23].map(z=>box(2.25,1,z,.53,.31,.25,"slate")),
  ];
  function plantPatch(x,y,w,d,count) {
    return span(0,count-1).map(i=>{
      const a=i*2.39996, r=Math.sqrt((i+.5)/count);
      return [x+w*r*Math.cos(a),y+d*r*Math.sin(a),.87+i%5*.14,12+i%6*6];
    });
  }

  const memorialLoop=ellipse([-393,317],213,194,36);
  const visitorApron=[[-26,26],[-18,30],[-15.5,43],[-10,52],[1,60]].map(fortAt);
  const hangarAt=[-58,-344], workshopAt=[13,-343];
  const airstripPath=[
    [-183,349],[-157,377],[-104,399],[-53,423],[37,458],[139,484],[239,506],[303,531],[359,547],[414,552],[472,553],
  ];
  const picnicAt=[353,556], pilotAt=[452,511], pilotKioskAt=[423,550];
  const airstrip=area("airstripPaving",[[565,558],[630,491],[703,474],[765,510],[707,628],[637,669],[557,635]],5);
  const airstripAt=indexTerrainFeatures([airstrip]);
  const canPlant=([x,y])=>Math.hypot((x-garden[0])/130,(y-garden[1])/73)>1&&
    !airstripAt(x,y).some(paving=>paving.weight(x,y)>0);
  const routes=[
    [gate,[-292,-258],[-255,-300],[-208,-322],[-150,-326],[-101,-321],[-58,-321],[13,-318],[63,-309],onFlightLine(0,17)],
    [[-150,-326],[-193,-299],[-224,-241],[-233,-171],[-207,-109],[-182,-42],[-198,35],[-207,113],summitWalk[0]],
    [[-667,295],westWalk[0]],
    [[-235,552],[-297,534],[-373,515],southWalk[0]],
    [onFlightLine(362,17),[333,-300],[361,-254],[404,-225],[464,-211],[527,-220],[590,-201],[660,-162],[708,-141]],
  ];
  const planting=[
    [-614,444,57,52,22],[-549,497,29,33,13],[-498,615,57,23,18],[-377,625,47,23,11],
    [-292,581,38,31,17],[-203,524,30,26,8],[-549,226,37,19,14],[-541,370,36,17,13],
    [-463,394,25,23,17],[-281,421,28,21,12],[-242,270,19,22,12],[-513,309,21,23,7],
    [52,-505,61,59,20],[230,-528,60,34,19],[400,-536,67,39,17],[542,-510,61,42,19],
    [645,-410,63,62,21],[596,-292,41,21,12],[670,-248,36,24,12],
    [432,591,48,25,9],[512,550,38,33,15],[632,580,77,37,26],[702,500,51,45,17],
  ];
  const outerScrub=[
    [-623,435,1.43,81],[-595,478,1.24,62],[-571,521,1.45,121],[-574,579,1.35,178],
    [-470,632,1.67,232],[-324,620,1.08,51],[-265,579,1.54,14],[-180,555,1.28,167],
    [-557,218,1.45,29],[-522,214,1.15,82],[-530,363,1.18,93],[-463,418,1.24,26],
    [-287,414,1.08,116],[-268,401,1.21,196],[-237,350,1.34,74],
    [-379,-416,1.54,64],[-352,-416,1.51,71],[-307,-438,1.43,19],[-264,-452,1.29,51],
    [108,-523,1.32,138],[168,-567,1.14,74],[262,-588,1.49,51],[300,-566,1.51,113],
    [472,-558,1.44,165],[565,-539,1.21,98],[618,-507,1.43,18],[645,-469,1.66,77],
    [610,-434,1.41,164],[654,-378,1.26,104],[678,-335,1.56,60],[642,-263,1.26,16],
    [520,564,1.46,81],[562,570,1.57,127],[619,585,1.43,220],[666,570,1.7,34],
  ];

  registerRegionalField({
    country:"usa",id:37,key:"north-carolina",place:"ノースカロライナ州",
    name:"キルデビルヒルズのライト兄弟国立記念公園",
    site:"ノースカロライナ州キルデビルヒルズ、ライト兄弟国立記念公園",
    landmark:"ライト兄弟国立記念公園ビジターセンター（ミッション66）",
    description:"東側から入るビジターセンターの Flight Room は、反り上がる薄い屋根と橙色の窓枠が目印。平地の発進レールと自然石に続き、120、175、200、852フィートに着地点の石標がある。草に覆われた旧砂丘へ園路を登ると、星形の基壇に翼を刻んだ花崗岩の記念碑が立つ。丘の南には初飛行を再現した青銅のライト・フライヤーがあり、周回路からはオークの木陰を通って現在の滑走場の見学場所へ行ける。園路と施設の間隔や向きを一画面に収め、石標の距離の比を保った。",
    sources:[
      ["米国国立公園局・園内図","https://www.nps.gov/npgallery/GetAsset/75326733-64b7-4283-bc66-c2d100608712#page=1"],
      ["米国国立公園局・ビジターセンターの平面図と立面図","https://irma.nps.gov/DataStore/FileSource/Get/2197817?filename=NPS_2002-Wright_Brothers_National_Memorial_Visitor_Center_Historic_Structure_Report.pdf#page=64"],
      ["米国国立公園局・ミッション66ビジターセンターの写真と来歴","https://www.nps.gov/wrbr/learn/historyculture/historic-mission-66-visitor-center-and-museum.htm"],
      ["米国国立公園局・記念碑の空撮とビジターセンターの展示室","https://irma.nps.gov/DataStore/FileSource/Get/2240597?filename=WRBR_StateOfThePark.pdf#page=30"],
      ["米国国立公園局・園内案内と復元キャンプ","https://www.nps.gov/wrbr/planyourvisit/park-brochure.htm"],
      ["米国国立公園局・復元された作業・生活小屋の写真","https://www.nps.gov/media/photo/gallery-item.htm?gid=64274236-1DD8-B71C-07DB6099AD03B723&id=1b921cd8-dee3-4945-b11c-39453c7d9598"],
      ["米国国立公園局・動力飛行の発進レールと着地点","https://www.nps.gov/places/3-four-powered-flights.htm"],
      ["米国国立公園局・記念碑の園路","https://www.nps.gov/wrbr/planyourvisit/physical-mobility.htm"],
      ["米国国立公園局・1903年の初飛行を記念する彫刻","https://www.nps.gov/places/000/december-17-1903.htm"],
      ["米国国立公園局・滑走場の操縦士休憩所","https://www.nps.gov/places/000/kffa-pilots-facility.htm"],
      ["米国国立公園局・オークの木陰のピクニック卓","https://www.nps.gov/places/000/picnic-area-3.htm"],
      ["米国国立公園局・滑走場横の園内案内板","https://www.nps.gov/places/10-airport-kiosk-pilot-booth.htm"],
    ],
    fort,fortScale,
    build(art,kit) {
      const field=buildJapanField(art,kit,this);
      const volume=kit.renderer.sculpt(fort.join(";"));
      const canvas=document.createElement("canvas");
      kit.renderer.drawStack(canvas,{...volume,pixelColors:visitorColors(kit.renderer)},heading);
      const dx=fortOrigin[0]-gate[0], dy=(fortOrigin[1]-gate[1])*pitch;
      field.drawEnemyFort=(ctx,x,y,scale)=>{
        const size=scale*fortScale;
        ctx.drawImage(canvas,Math.round(x+dx*scale-volume.frameHalf*size),Math.round(y+dy*scale-volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return field;
    },
    terrain:{
      type:"meadow",base:"land",path:"stone",horizon:-585,
      walkableMaterials:["ground","lawnGrass","flightGrass","cutGrass","roughGrass","parkPaving","cyclePaving","roadPaving"],
      colors:{
        sky:"#abc5c5",haze:"#8f9e82",ground:"#8d9c60",lawnGrass:"#9da96f",flightGrass:"#b0b780",
        cutGrass:"#9faa73",roughGrass:"#a29e6a",duneGrass,summitGrass,rock:"#8d8363",
        duneSwardGrass:"#929866",exposedSand:"#b8aa7d",
        parkPaving:"#c7bba0",cyclePaving:"#a6ad9b",roadPaving:"#8d9387",summitPaving:"#cdc6ac",
        shellSand:"#dbc69d",borderDune:"#b7a778",scrubGrass:"#7c885a",
        oakGrass:"#80895f",picnicEarth:"#aea286",airstripPaving:"#777f7b",edgePaving:"#b1b09a",
      },
      forms:[
        ...duneForms,["hill",-583,485,133,188,10,"roughGrass"],["hill",640,-456,159,258,14,"borderDune"],
        ["hill",383,-661,224,97,13,"roughGrass"],["hill",690,562,204,139,13,"borderDune"],
      ],
      features:[
        area("lawnGrass",[[-605,-379],[-493,-426],[-291,-451],[-52,-434],[189,-474],[373,-503],
          [566,-504],[603,-347],[632,-96],[692,258],[500,459],[424,561],[110,515],[-105,429],[-158,253],[-276,151],[-597,120]],30),
        area("roughGrass",[[-756,283],[-655,293],[-621,368],[-578,402],[-515,477],[-330,576],
          [-168,535],[-68,590],[-46,730],[-777,746]],36),
        area("scrubGrass",[[9,-584],[161,-589],[274,-632],[464,-675],[655,-641],[737,-473],[795,-282],
          [700,-203],[645,-287],[593,-373],[529,-507],[344,-549],[138,-509],[23,-520]],32),
        area("roughGrass",[[317,584],[409,551],[503,517],[580,526],[624,490],[749,421],[820,686],[474,759]],31),
        area("scrubGrass",[[-575,-481],[-496,-518],[-425,-522],[-371,-496],[-286,-468],[-267,-430],
          [-309,-404],[-469,-369],[-561,-387]],28),
        line("cutGrass",[onFlightLine(-86,-23),onFlightLine(915,-23)],30,12),
        line("flightGrass",[onFlightLine(-75),onFlightLine(884)],24,11),
        line("parkPaving",[onFlightLine(-8,19),onFlightLine(870,19)],8.4,3),
        ...distances.map(distance=>line("parkPaving",[onFlightLine(distance,1),onFlightLine(distance,19)],5.5,1.7)),
        area("parkPaving",ellipse(onFlightLine(0,2),13,9,20),2),
        area("parkPaving",ellipse(onFlightLine(852,10),16,13,22),3),
        area("parkPaving",[[-91,-337],[-42,-337],[-16,-344],[29,-345],[47,-312],[22,-309],
          [-4,-310],[-40,-315],[-73,-316],[-98,-322]],5),
        line("parkPaving",visitorApron,19,6),
        area("parkPaving",rect(-27,28,-9,36).map(fortAt),2),
        area("cyclePaving",rect(-31,-30,31,31).map(fortAt),3),
        ...routes.map((route,i)=>line("parkPaving",route,i===0?11:8,3)),
        line("roadPaving",[...memorialLoop,memorialLoop[0]],10,4),
        line("roadPaving",[[-576,204],[-580,118],[-528,33],[-475,-65],[-417,-133],[-338,-165],[-292,-165],[-269,-206],[-287,-233]],10,4),
        crest,
        area("parkPaving",ellipse(garden,...gardenRadii),6),
        area("shellSand",ellipse(garden,gardenRadii[0]-10,gardenRadii[1]-10),7),
        line("parkPaving",[southWalk[0],[-381,516],[-344,540],[-326,559],[-344,580],[-372,608]],8,3),
        area("parkPaving",ellipse([-338,560],16,11,20),4),
        area("borderDune",ellipse([-595,502],37,27,20),15,42),
        area("borderDune",ellipse([-561,452],41,31,20),15,38.5),
        area("borderDune",ellipse([-258,576],45,24,24),13,42),
        area("borderDune",ellipse([620,-409],43,61,26),19,42),
        area("borderDune",ellipse([570,477],42,28,24),17,42),
        ...slopeWalk(southWalk,8),
        ...slopeWalk(westWalk,8),
        ...slopeWalk(summitWalk,10),
        area("oakGrass",[[267,538],[293,510],[362,509],[408,491],[482,482],[534,535],[504,610],[437,643],
          [323,633],[273,603]],24),
        area("picnicEarth",ellipse(picnicAt,77,47,32),15),
        area("picnicEarth",ellipse([407,599],49,29,28),13),
        area("parkPaving",[[425,490],[479,480],[520,511],[529,541],[491,569],[437,567],[403,540]],9),
        line("parkPaving",airstripPath,9,3),
        line("parkPaving",[[472,553],[508,553],[531,540],[551,524],[601,522]],8,3),
        airstrip,
        line("edgePaving",[[571,555],[632,494],[703,477]],2.9,1.1),
        line("edgePaving",[[601,601],[623,577],[668,531],[710,513]],2.0,1.0),
      ],
    },
    props:[
      prop("花崗岩の記念碑と星形基壇",monument,[[...summit,monumentScale,-56]]),
      prop("初飛行地点の花崗岩の自然石",boulder,[[...launch,1.83,flightAngle]]),
      prop("60フィートの復元発進レール",launchRail,[[...onFlightLine(-30,-4),1,flightAngle]]),
      prop("4回の着地点の石標",marker,distances.map(distance=>[...onFlightLine(distance),1.79,flightAngle+80])),
      prop("1903年の復元格納庫",hangar,[[...hangarAt,2.17,flightAngle+5]]),
      prop("1903年の復元作業・生活小屋",workshop,[[...workshopAt,2.07,flightAngle+5]]),
      prop("飛行場と復元キャンプの解説板",wayside,[
        [-20,-320,1.31,flightAngle],onFlightLine(-4,32).concat(1.22,flightAngle),
        onFlightLine(854,31).concat(1.25,flightAngle),
      ]),
      prop("ブロンズのライト・フライヤー",bronzeFlyer,[[-462,552,flyerScale,flyerAngle]]),
      prop("初飛行を見守った人々のブロンズ像",witness(),[
        [-383,565,2.18,69],[-394,582,2.03,91],[-410,589,2.02,106],
      ]),
      prop("翼の脇を走るウィルバーのブロンズ像",witness("run"),[[-424,574,2.14,25]]),
      prop("腕を掲げる目撃者のブロンズ像",witness("raised"),[[-367,549,2.17,91]]),
      prop("写真を撮るジョン・ダニエルズのブロンズ像",witness("camera"),[[-366,590,2.18,-90]]),
      prop("初飛行を撮ったカメラの三脚",cameraTripod,[[-358,590,2.04,-90]]),
      prop("記念彫刻前の解説板",wayside,[[-330,562,1.46,47],[-346,586,1.36,64]]),
      prop("滑走場横の操縦士休憩所",pilotDeck,[[...pilotAt,2.38,-26]]),
      prop("滑走場横の園内案内板",pilotKiosk,[[...pilotKioskAt,1.85,9]]),
      prop("見学場所のオーク",oak,[[314,555,2.19,33],[377,608,2.32,-29],[503,477,2.12,53],
        [540,475,1.72,28],[492,601,1.6,57]]),
      prop("木陰のピクニック卓",picnicTable,[[348,545,1.9,-8],[367,565,1.89,17],[387,552,1.93,23],
        [408,623,1.91,-10],[447,608,1.81,12]]),
      prop("園路のベンチ",bench,[[-264,142,1.38,28],[-329,536,1.34,-16],[-450,624,1.38,155],
        [-548,395,1.21,-43],[-120,-371,1.42,0],[658,-134,1.21,19]]),
      {...prop("風に沿う海岸の草",grass,planting.flatMap(p=>plantPatch(...p)).filter(canPlant)),surface:true},
      {...prop("砂丘外縁の低木",scrub,outerScrub.filter(canPlant)),surface:true},
    ],
  });
})();
