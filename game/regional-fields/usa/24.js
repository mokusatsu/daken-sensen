"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const along = heading+90, across = heading+180;
  const screen = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material,points,level=35,edge=4) => ({shape:"area",material,level,edge,points:points.map(screen)});
  const line = (material,points,width,level=35,edge=4) => ({shape:"line",material,width,level,edge,points:points.map(screen)});
  const prop = (label,parts,points) => ({label,parts,at:points.map(screen)});
  const block = (x,y,z,w,d,h,mat) => `b ${x} ${y} ${z} ${w} ${d} ${h} .07 ${mat}`;
  const rod = (x,y,z,a,b,c,r,mat) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${mat}`;
  const oval = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const fortScale = 1.85, stairFoot = 22, houseY = -12;

  function hexagon(radius,z,h,mat) {
    const rows = Math.floor(radius*Math.sqrt(3)/2);
    return Array.from({length:rows*2+1},(_,i) => {
      const row = i-rows;
      return block(0,houseY+row,z,radius-Math.abs(row)/Math.sqrt(3),.53,h,mat);
    });
  }

  function ring(radius) {
    return Array.from({length:6},(_,i) => [radius*Math.cos(i*Math.PI/3),houseY+radius*Math.sin(i*Math.PI/3)]);
  }

  function gallery(radius,floor,stairs=false) {
    const posts = ring(radius);
    return posts.flatMap(([x,y],i) => {
      const [a,b] = posts[(i+1)%posts.length];
      const run = (from,to) => {
        const axis = t => [x+(a-x)*t,y+(b-y)*t];
        const [lx,ly] = axis(from), [rx,ry] = axis(to);
        const count = Math.max(2,Math.round(radius*(to-from)/2.4));
        return [rod(lx,ly,floor+4,rx,ry,floor+4,.72,"iv"),
          rod(lx,ly,floor+1,rx,ry,floor+1,.63,"ash"),
          ...Array.from({length:count},(_,n) => {
            const [px,py] = axis(from+(to-from)*n/(count-1));
            return rod(px,py,floor,px,py,floor+4,.53,"iv");
          })];
      };
      return stairs && i===1 ? [...run(0,.24),...run(.76,1)] : run(0,1);
    });
  }

  function window(x,y,z,angle) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const point = (offset,out) => [x+offset*dx-out*dy,y+offset*dy+out*dx];
    const upright = (offset,out,rise,width,mat) => {
      const [a,b] = point(offset,out);
      return rod(a,b,z-rise,a,b,z+rise,width,mat);
    };
    const [a,b] = point(-1.4,1.25), [c,d] = point(1.4,1.25);
    return [upright(-2.25,.53,2.1,.62,"ink"),upright(2.25,.53,2.1,.62,"ink"),
      upright(0,.67,2.07,1.17,"deep"),upright(0,1.11,1.58,.81,"steel"),
      rod(a,b,z,c,d,z,.53,"iv"),rod(a,b,z-2.35,c,d,z-2.35,.57,"iv")];
  }

  const deckPiles = ring(16.7);
  const fort = [
    ...deckPiles.flatMap(([x,y],i) => {
      const [a,b] = deckPiles[(i+1)%deckPiles.length];
      return [rod(x*1.035,houseY+(y-houseY)*1.09,0,x*.87,houseY+(y-houseY)*.89,11,1.05,"deep"),
        rod(x, y,2,a*.88,houseY+(b-houseY)*.9,10,.63,"slate"),
        rod(x*.63,houseY+(y-houseY)*.64,10,a*.63,houseY+(b-houseY)*.64,10,.69,"ink")];
    }),
    ...hexagon(19,10.1,.87,"ash"),...hexagon(19.2,11.15,.66,"iv"),
    ...hexagon(14.7,17.75,6.5,"iv"),
    ...[13,15,21,23].flatMap(z => hexagon(14.9,z,.22,"iv")),
    block(0,1,15.4,2.05,.66,3.14,"deep"),block(0,2,13.05,1.53,.62,1.08,"wood"),
    ...window(-5.55,1,17.8,0),...window(5.55,1,17.8,0),
    ...window(-11.45,-6.2,18.1,Math.PI/3),...window(-11.45,-17.8,18.1,2*Math.PI/3),
    ...window(11.45,-6.2,18.1,-Math.PI/3),
    ...gallery(18.7,11.5,true),
    ...Array.from({length:11},(_,i) => {
      const tread = 11-i*.99;
      return block(0,5.1+i*1.59,Math.max(.4,tread-.4),4.12,.94,.64,"wood");
    }),
    block(0,21.35,.21,4.2,.79,.45,"ash"),
    ...[-4,4].flatMap(x => [rod(x,5,15.1,x,19.1,6,.82,"iv"),
      rod(x,5,10.5,x,21,0,.8,"ash"),
      ...[[5,10.7,15],[10,7.5,12],[15,4.5,9],[19,2.1,6.2]].map(([y,z,h]) => rod(x,y,z,x,y,h,.67,"iv"))]),
    ...hexagon(17.5,24.8,.85,"ash"),
    ...Array.from({length:10},(_,i) => hexagon(17.45-i*1.17,26+i,.61,i===0?"deep":"slate")).flat(),
    ...ring(17.0).map(([x,y]) => rod(x,y,26,x*.39,houseY+(y-houseY)*.39,35,.52,"deep")),
    block(-5,-.4,29.1,3.36,2.15,2.68,"iv"),block(-5,2,29.1,2.15,.57,1.87,"ice"),
    block(-5,2.55,29.1,.54,.61,1.87,"iv"),
    ...[4.1,3.25,2.07,.86].map((w,i) => block(-5,-.4,32+i,w,2.7,.6,"slate")),
    ...hexagon(6.6,35.2,1.6,"iv"),...hexagon(8.1,37,1,"ash"),...gallery(7.8,38),
    `t 0 ${houseY} 38 1.5 5.2 5.2 1 deep`,
    `t 0 ${houseY} 40 6 4.85 4.85 1 ice`,
    block(0,houseY,42.5,2.55,2.55,2.42,"gold"),
    ...ring(4.65).map(([x,y]) => rod(x,y,39,x,y,46,.64,"deep")),
    `t 0 ${houseY} 46 4.3 5.8 .72 1 deep`,
    rod(0,houseY,50,0,houseY,51.7,.62,"ink"),
  ];

  // 艇首は +x。船底を水面に置き、船首側は細く絞り、船尾側に舵を納める。
  function hull(aft,bow,beam,height,mat,open=false,keel=0) {
    return Array.from({length:bow-aft+1},(_,i) => {
      const x = aft+i, t = i/(bow-aft);
      const width = Math.max(.56,beam*Math.min(.57+i*.16,1,Math.sin(Math.PI*t)**.53));
      const sheer = height + Number(t>.88) + Number(t>.96);
      return Array.from({length:sheer+1},(_,z) => {
        const w = Math.max(.5,width*(.66+.34*z/sheer));
        const color = z===0?"wood":z===sheer?"foam":mat;
        return open && z>1 && w>1.4
          ? [-1,1].map(side => block(x,side*(w-.53),z+keel,.59,.67,.56,color))
          : block(x,0,z+keel,.59,w,.56,color);
      }).flat();
    }).flat();
  }

  function mast(base,tip,height,boom) {
    return [rod(base,0,4,tip,0,height,.78,"tan"),rod(base,0,8,boom,0,8.2,.59,"wood"),
      rod(tip,0,height,boom,0,8.2,.52,"slate"),rod(tip,0,height-2,base-2,-6,4,.56,"deep"),
      rod(tip,0,height-2,base-2,6,4,.56,"deep"),rod(base-1,0,9,boom+1,0,9,.83,"iv")];
  }

  const bugeye = [
    ...hull(-26,28,9,4,"iv"),block(-2,0,4.4,16.4,5.4,.58,"tan"),
    block(-16,0,6.3,4.6,3.2,2.1,"iv"),block(-16,0,8.5,5,3.6,.59,"wood"),
    block(-11,0,7,.59,1.73,1.05,"ink"),
    rod(23,0,5.1,34,0,9.2,.87,"iv"),rod(34,0,9.2,-1,0,35,.58,"deep"),rod(33,0,8.2,24,0,4.9,.62,"ink"),
    ...mast(4,-1,35,-10),...mast(-13,-18,27,-24),
    rod(-20,-6,4,-19.3,-11.5,8.7,.6,"tan"),rod(20,-4,4,21.15,-11.5,8.7,.6,"tan"),
    ...[-12,-8].map(x => `r ${x} 6 5 1.35 .55 y ash`),
  ];
  const skipjack = [
    ...hull(-21,22,7,3,"tan"),block(-9,0,3.9,10,4.9,.68,"wood"),
    block(-11,0,5.4,3.8,2.85,1.6,"iv"),block(-11,0,7.2,4,3.12,.6,"tan"),
    rod(17,0,4,29,0,7,.76,"wood"),rod(29,0,7,-1,0,27,.65,"deep"),
    ...mast(3,-1,30,-20),rod(17,3,4,18.85,15.25,9.4,.64,"tan"),rod(-15,4,4,-18.85,15.25,9.4,.64,"tan"),
  ];
  const skiff = [
    ...hull(-10,12,4,2,"sea",true),
    ...[-5,0,5].map(x => block(x,0,1.8,.71,3.05,.58,"tan")),
    rod(-2,-3,2.3,6,4,3.1,.59,"wood"),rod(7,2,2.6,8,9,8.5,.64,"tan"),
  ];
  const deadrise = [
    ...hull(-18,20,6.5,3,"iv"),block(-7,0,3.3,9,4.4,.59,"tan"),
    block(5,0,6,4.42,3.65,3.1,"foam"),block(5,0,9.3,5.17,4,.59,"moss"),
    block(8.8,0,7.2,1,2.9,1.15,"deep"),block(5,3.7,7.2,2.62,.68,1.15,"steel"),
    block(5,-3.7,7.2,2.62,.68,1.15,"steel"),block(3,0,9.6,.67,.67,1.49,"slate"),
    rod(-13,-4,3.6,-16.7,-10.3,10.5,.61,"tan"),rod(14,-3.7,4.2,15.55,-10.3,10.5,.61,"tan"),
  ];
  const dryBoat = [
    ...[-10,9].flatMap(x => [block(x,0,.45,1.5,6,.55,"wood"),
      ...[-4,4].map(y => rod(x,y,0,x,y*.5,5,.9,"wood"))]),
    ...hull(-14,15,5.6,3,"tan",true,4),
    ...[-8,-2,4,9].map(x => block(x,0,5.6,.93,4.3,.45,"tea")),
  ];

  function shed(w,d,body,roof,doors,raised=0) {
    return [
      ...[-1,1].flatMap(x => [-1,1].map(y => rod(x*(w-1),y*(d-1),0,x*(w-1),y*(d-1),raised+1,.83,"wood"))),
      block(0,0,raised+.7,w+.22,d+.25,.73,"wood"),block(0,0,raised+5,w,d,4.8,body),
      block(0,0,raised+9.9,w+.6,d+.65,.64,"iv"),
      ...Array.from({length:6},(_,i) => block(0,0,raised+10.9+i,w+.8,d+.75-i*d/6,.64,i%3===0?"deep":roof)),
      ...doors.flatMap(([x,wide]) => [block(x,d+.28,raised+3.6,wide+.56,.73,3.4,"iv"),
        block(x,d+.86,raised+3.38,wide,.65,3.05,"deep"),
        block(x,d+1.21,raised+3.35,.43,.57,3,"wood"),block(x,d+1.22,raised+5.77,wide,.61,.44,"tan")]),
      ...[-4,3].map(y => block(-w-.39,y,raised+5.7,.57,1.51,1.47,"ice")),
      ...[-w+2,w-2].map(x => block(x,d+.5,raised+7.6,1.2,.56,.62,"steel")),
    ];
  }

  function dock(label,length,width,elevation,[u,v,angle],bollards=[]) {
    const size = Math.max(1.85,length/33), half = length/size, breadth = width/size;
    const deck = Math.round(elevation/size);
    const count = Math.round(length/2.8), spacing = 2*half/count;
    const planks = Array.from({length:count},(_,i) => -half+(i+.5)*spacing);
    return prop(label,[block(0,0,deck-1,half,breadth,.64,"wood"),
      block(0,0,deck,half,breadth,.54,"tan"),
      ...planks.filter((_,i) => i%3===1).map(x => block(x,0,deck,.53,breadth-.4,.51,"wood")),
      ...planks.filter((_,i) => i%7===1 || i===planks.length-1).flatMap(x => [-1,1].map(s => {
        const y = s*(breadth-.64);
        return rod(x,y,0,x,y,deck+.5,.68,"wood");
      })),...bollards.map(([x,y]) => rod(x/size,y/size,deck,x/size,y/size,deck+2.45,.69,"wood"))],[[u,v,size,angle]]);
  }

  const workshop = [
    block(0,0,.46,20.8,8,.59,"wood"),block(0,-6.8,5.9,20,1.01,5.7,"tea"),
    block(-19.6,-.7,5.9,.8,6.58,5.7,"wood"),block(19.6,-.7,5.9,.8,6.58,5.7,"wood"),
    block(-13,0,5.2,6.7,7.3,5,"iv"),block(-13,7.75,4,.22,.54,2.62,"deep"),
    block(-14.5,7.72,7.05,3.27,.65,1.43,"steel"),block(-14.5,8.2,7.05,.47,.69,1.47,"iv"),
    block(0,0,11.74,21,8.52,.59,"iv"),
    ...Array.from({length:7},(_,i) => block(0,0,12.7+i,21.1,8.7-i*1.24,.64,i%3===0?"wood":"red")),
    ...[-20,-6,7,20].map(x => rod(x,7.75,0,x,7.75,11.45,.69,"wood")),
    rod(-6,7.65,8.24,-3.7,7.65,11.15,.68,"wood"),rod(7,7.65,8.24,4.5,7.65,11.15,.68,"wood"),
    block(4,1.5,3.48,6.6,2.1,.71,"tan"),
    ...[-1.1,9].map(x => block(x,1.5,1.65,.69,.88,1.69,"wood")),
    block(5,1.37,4.46,2.24,.82,.6,"steel"),rod(7,1.5,4.45,9,1.5,5,.59,"deep"),
    ...[12,14,16].map((x,i) => rod(x,7.35,3.85,x+.8,7.35,6.9+i*.47,.55,"steel")),
  ];

  const point = [[-80,10],[-102,-50],[-126,-125],[-121,-193],[-78,-258],[-8,-304],[63,-327],[135,-349],
    [204,-332],[270,-300],[328,-271],[382,-242],[449,-229],[525,-245],[590,-267],[649,-293],
    [717,-315],[786,-325],[854,-331],[934,-359],[1030,-405],[1255,-491],[1510,-211],[1490,598],
    [1290,481],[1137,431],[1023,413],[925,401],[840,403],[793,383],[698,361],[615,353],[543,318],
    [487,285],[432,268],[372,269],[321,325],[278,353],[219,366],[148,344],[84,295],[64,258],
    [54,222],[45,190],[32,151],[8,122],[-24,96],[-47,75],[-67,43]];
  const landing = [[269,-808],[985,-950],[1510,-819],[1537,-315],[1261,-303],[1130,-311],
    [1020,-330],[934,-367],[860,-405],[778,-430],[683,-466],[577,-509],[481,-557],[382,-621],[294,-709]];
  const apron = [[90,218],[175,211],[242,221],[308,240],[333,275],[328,317],[278,347],[220,361],[151,340],[91,291],[69,260]];
  const promenade = [[74,0],[139,4],[198,26],[258,36],[320,29],[389,9],[454,-2],[523,-2],[574,19],
    [627,54],[684,61],[744,48],[818,10],[890,0],[960,14],[1025,56],[1125,77]];
  const harborWalk = [[198,32],[197,64],[206,111],[228,151],[241,196],[247,238],[231,270],[283,290],
    [329,257],[387,233],[445,235],[506,259],[574,308],[663,320],[721,321],[803,340],[890,338],[966,329],
    [1031,324],[1107,299],[1200,272],[1275,274],[1388,289],[1490,314]];
  const coveWalk = [[139,4],[144,-45],[163,-102],[176,-165],[200,-233],[250,-264],[304,-241],[359,-211],
    [429,-199],[494,-206],[554,-231],[621,-248],[708,-267],[787,-277],[870,-287],[947,-308],[1022,-341],[1118,-359]];
  const waterLevel = 21, slipU = 164, slipOrigin = 352, slipSize = 2.35;
  const slipLevel = v => 35-Math.min(14,Math.max(0,(v-299)*.25));
  const slipX = v => (v-slipOrigin)/slipSize;
  const slipZ = v => (slipLevel(v)-waterLevel)/slipSize;
  const railZ = v => slipZ(v)+1.29*Math.min(1,Math.max(0,(417-v)/23));
  const slipStrip = (from,to,level,material="rampGravel") => area(material,[[slipU-15,from],[slipU+15,from],
    [slipU+15,to],[slipU-15,to]],level,.45);
  const slipSurface = [slipStrip(268,306.4,35),
    ...[31.5,28,24.5].map((level,i) => slipStrip(306+i*14-.6,320+i*14+.6,level)),
    slipStrip(347.4,378,waterLevel,"harborWater")];
  const cradleKeel = v => slipZ(v)+6.0;
  const railway = [
    ...Array.from({length:21},(_,i) => {
      const v = 275+i*6.8;
      return block(slipX(v),0,slipZ(v)+.18,.67,4.45,.59,v<348?"wood":"slate");
    }),
    ...[-3,3].flatMap(y => [[275,299],[299,355],[355,391],[391,417]].map(([a,b]) =>
      rod(slipX(a),y,railZ(a),slipX(b),y,railZ(b),.65,"deep"))),
    rod(slipX(273),0,slipZ(273)+1.5,slipX(321),0,slipZ(321)+3.4,.57,"ink"),
    ...[-3,3].flatMap(y => [320,346].map(v => oval(slipX(v),y,railZ(v)+1.38,1.31,1.08,1.42,"ink"))),
    ...[-1,1].map(s => rod(slipX(314),s*3.86,slipZ(314)+3.8,slipX(351),s*3.86,slipZ(351)+3.8,.79,"wood")),
    ...[320,333,346].flatMap(v => [block(slipX(v),0,slipZ(v)+3.95,.91,4.62,.71,"wood"),
      ...[-1,1].map(s => rod(slipX(v),s*3.12,slipZ(v)+4.2,slipX(v),s*1.26,cradleKeel(v),.76,"wood"))]),
    rod(slipX(306),0,cradleKeel(306),slipX(358),0,cradleKeel(358)+.75,1.12,"tea"),
    ...[312,320,329,338,347,353].flatMap((v,i) => {
      const beam = [3,4.7,5.85,5.82,4.51,2.7][i];
      const x = slipX(v), keel = cradleKeel(v);
      return [-1,1].flatMap(s => [rod(x,0,keel,x,s*beam*.71,keel+.93,.64,"tan"),
        rod(x,s*beam*.71,keel+.93,x,s*beam,keel+3.98,.72,"tan"),
        rod(x,s*beam,keel+3.98,x,s*beam*.92,keel+5.63,.61,"clay")]);
    }),
    ...[-1,1].flatMap(s => [rod(slipX(312),s*3,cradleKeel(312)+5.11,slipX(333),s*5.85,cradleKeel(333)+5,.65,"tan"),
      rod(slipX(333),s*5.85,cradleKeel(333)+5,slipX(353),s*2.7,cradleKeel(353)+5.41,.65,"tan")]),
  ];

  const winch = [block(0,0,.64,5.4,4.6,.74,"wood"),...[-3,3].flatMap(y => [
    rod(-2,y,1,0,y,4.6,.74,"deep"),rod(2,y,1,0,y,4.6,.74,"deep"),
    `r 0 ${y} 4.2 1.95 .61 y steel`]),rod(0,-3.8,4.2,0,3.8,4.2,1.28,"wood")];
  const bandstand = [
    ...hexagon(8,1.2,1,"wood"),...hexagon(8.1,2.22,.59,"tan"),
    ...ring(7.45).map(([x,y]) => rod(x,y,2,x,y,10,.61,"iv")),
    ...hexagon(8.25,10.2,.65,"iv"),
    ...Array.from({length:7},(_,i) => hexagon(8.55-i*1.03,11.4+i,.61,i===0?"sea":"moss")).flat(),
    oval(0,houseY,18.25,.83,.83,1.15,"gold"),
  ];
  const bell = [block(0,0,.73,4.1,4.1,.84,"ash"),block(0,0,4,3.65,3.65,3.9,"iv"),
    ...[-2.72,2.72].flatMap(x => [-2.72,2.72].map(y => rod(x,y,7,x,y,14,.7,"iv"))),
    "t 0 0 8.6 3 2.4 1 1 clay",block(0,0,12,.65,3.26,.65,"wood"),
    ...Array.from({length:5},(_,i) => block(0,0,14+i,4.25-i*.83,4.25-i*.83,.61,"moss")),
  ];

  const oak = [rod(0,0,0,-.5,0,16,1.15,"wood"),rod(0,0,5,-6,2,16,.76,"wood"),
    rod(0,0,8,5,-1,19,.76,"wood"),oval(-5,2,16,7,6,5.3,"moss"),oval(4,-1,17,7,6.5,6.3,"moss"),
    oval(-2,-1,21,6.7,6,6,"lime"),oval(4,2,21,5.4,5.5,5.1,"moss")];
  const grass = [oval(0,0,.6,4,2.3,1.5,"moss"),...[-3,0,3].map(x => rod(x*.25,0,0,x,1,3.1,.55,"lime"))];
  const sawHorses = [-7,0,7].flatMap(x => [block(x,0,1,2.45,5,.69,"tea"),
    block(x,0,2.5,2.2,4.2,.65,"tan"),block(x,.37,3.6,1.4,3.9,.59,"wood")]);
  const traps = [-4,4].flatMap(x => [block(x,0,.6,3.2,3.3,.6,"wood"),
    ...[-2,0,2].map(y => `r ${x} ${y} 1.7 2.35 .58 y tan`),
    rod(x-2,0,.9,x+2,0,.9,.63,"steel")]);
  const timbers = [-4,0,4].flatMap((y,i) => [block(i-1,y,.54,8.2-i*.65,.69,.61,"wood"),
    block(-1,y,1.6,7.45-i*.59,.71,.55,"tan"),block(i,y,2.67,6.2,.68,.61,"tea"),
    block(-5,y,3.66,1.15,.65,.51,"clay")]);
  const loading = [-4,2].flatMap((x,i) => [block(x,0,1.45,2.26,2.15,1.52,"wood"),
    block(x,0,3,.99+i,1.86,.62,"tan"),...[-1.34,1.34].map(y => block(x,y,3.15,2.42,.59,.67,"tan"))]);
  const shells = [block(0,0,.42,7.2,3.73,.55,"wood"),...[-3.5,3.5].flatMap(y => [
    block(0,y,1.24,7.24,.69,.68,"wood"),...[-5,-1.8,1.8,5.1].map((x,i) =>
      oval(x,y*.47,1.47+i%2*.25,2.3,1.65,1.14,i%2?"iv":"ash"))]),
    ...[-6.5,6.5].map(x => block(x,0,1.26,.64,3.9,.71,"clay"))];
  const oarRack = [
    ...[-5,5].flatMap(x => [rod(x,-2.2,0,x,0,5.5,.68,"wood"),rod(x,2.2,0,x,0,5.5,.68,"wood")]),
    rod(-6,0,4.55,6,0,4.55,.71,"tea"),
    ...[-4,0,4].flatMap((x,i) => [rod(x,-2,0,x,1.5,6.18+i*.42,.63,"tan"),
      block(x,-1.82,.85,1.08,.58,.91,"wood")]),
  ];
  const picnic = [block(0,0,2.6,4.1,2.34,.54,"wood"),...[-2.7,2.7].flatMap(x => [
    rod(x,-3.4,0,x,3,2.5,.56,"wood"),rod(x,3.4,0,x,-3,2.5,.56,"wood")]),
    ...[-3.6,3.6].map(y => block(0,y,1.32,4.28,.69,.55,"tan"))];

  registerRegionalField({
    country:"usa",id:24,key:"maryland",place:"メリーランド州",name:"ネイビー・ポイントの灯台と船大工の港",
    site:"メリーランド州セント・マイケルズ、チェサピーク湾海事博物館とネイビー・ポイント",
    landmark:"フーパー海峡灯台（1879年建造、1966年に移築）",
    description:"鉄の脚に載る白いフーパー海峡灯台から階段を下りると、鐘楼と演奏亭のあるネイビー・ポイントの芝生に出る。港側の造船所では木造船の骨組みが船台に載り、桟橋には二本マストのカキ漁船がつながれている。フォッグズ・コーブの対岸には漁師の埠頭とカキ漁の展示が並ぶ。公式館内図と港の平面図をもとに二つの岸のつながりを残し、桟橋の間隔、船の位置と園路の向きを一画面に組み直した。",
    sources:[
      ["チェサピーク湾海事博物館・公式館内図","https://cbmm.org/campus-map/"],
      ["同館・港とフォッグズ・コーブの平面図","https://cbmm.org/wp-content/uploads/Boaters-Guide_2025_04-11-2025.pdf#page=3"],
      ["同館・フーパー海峡灯台の移築記録","https://cbmm.org/hooper-strait-lighthouse/"],
      ["同館・フーパー海峡灯台の外観写真と展示","https://cbmm.org/1879-hooper-strait-lighthouse/"],
      ["同館・トルチェスター・ビーチの演奏亭","https://cbmm.org/tolchester-beach-bandstand-1880/"],
      ["同館・カキ漁船エドナ E・ロックウッド号の帆装と船台の写真","https://cbmm.org/edna-e-lockwood-bugeye-1889/"],
      ["同館・稼働中の造船所と木造船の修復","https://cbmm.org/shipyard/"],
      ["同館・漁師の埠頭と浅い漁舟","https://cbmm.org/watermans-wharf/"],
      ["同館・スキップジャックとチェサピーク湾のカキ漁","https://cbmm.org/oystering-on-the-chesapeake/"],
    ],
    fortScale,fort,
    build(art,kit) {
      const field = buildJapanField(art,kit,this), draw = field.drawEnemyFort;
      const distance = stairFoot*fortScale;
      field.drawEnemyFort = (ctx,x,y,scale) => draw(ctx,x+distance*sin*scale,y-distance*cos*art.camera.pitch*scale,scale);
      return field;
    },
    terrain:{
      type:"coast",base:"water",path:"gravel",
      walkableMaterials:["ground","lawn","path","yardGravel"],
      colors:{water:"#3b6f7d",coveWater:"#588b90",harborWater:"#487e88",shoreWater:"#64978d",
        rock:"#566267",sky:"#98b7be",haze:"#789695",ground:"#829755",lawn:"#92a864",wetGrass:"#788b53",
        path:"#c6b797",yardGravel:"#b4a483",rampGravel:"#918b78",dockRock:"#78766a",woodland:"#546d54",bankSand:"#959578"},
      features:[
        area("water",[[-1340,-1450],[1900,-1450],[1900,1450],[-1340,1450]],waterLevel),
        area("harborWater",[[-1050,-195],[-238,-110],[-175,-15],[96,175],[392,235],[790,201],[1560,112],[1580,990],[-1030,1160]],waterLevel,45),
        area("coveWater",[[-258,-426],[40,-736],[398,-885],[1030,-835],[1500,-578],[1270,-128],[402,-153],[83,-165],[-152,-219]],waterLevel,38),
        area("shoreWater",point.map(([u,v]) => [410+(u-410)*1.033,v*1.065]),24.5,13),
        area("shoreWater",landing.map(([u,v]) => [905+(u-905)*1.035,-758+(v+758)*1.062]),24.5,11),
        area("dockRock",point.map(([u,v]) => [410+(u-410)*1.011,v*1.028]),31.5,5),
        area("dockRock",landing.map(([u,v]) => [905+(u-905)*1.01,-758+(v+758)*1.021]),31.5,4),
        area("ground",point),area("ground",landing),
        area("lawn",[[-73,-62],[-51,-152],[83,-158],[243,-141],[362,-155],[475,-174],[541,-135],
          [722,-115],[840,-92],[958,-110],[1080,-87],[1175,131],[932,186],[820,173],[632,206],[467,198],
          [333,204],[214,155],[86,151],[33,133],[-28,84],[-65,31]],35,21),
        line("bankSand",[[-63,5],[-44,53],[-13,89],[20,119],[47,170]],6,34,4),
        area("wetGrass",[[-49,41],[-25,77],[14,107],[38,145],[53,201],[63,219],[68,209],[52,181],[42,130],[24,96],[-2,63],[-24,37]],35,7),
        area("yardGravel",apron,35,11),area("yardGravel",[[544,-586],[663,-538],[749,-496],[735,-450],
          [677,-464],[581,-509],[519,-552]],35,9),
        area("yardGravel",[[642,329],[693,305],[745,306],[793,331],[791,369],[719,356],[660,345]],35,7),
        area("yardGravel",[[702,-520],[761,-519],[817,-474],[811,-439],[787,-428],[737,-443]],35,8),
        area("wetGrass",[[809,-483],[868,-473],[950,-423],[1013,-374],[999,-356],[932,-387],[864,-424],[805,-452]],35,11),
        area("woodland",[[523,-722],[764,-770],[927,-744],[1099,-640],[1320,-466],[1340,-512],[1350,-920],
          [944,-966],[558,-875]],35,28),
        line("path",promenade,17),line("path",harborWalk,10),line("path",coveWalk,9),
        line("path",[[75,0],[48,18],[31,57],[6,82],[-13,75]],10),
        line("path",[[175,-163],[147,-191],[138,-219],[150,-245],[172,-245],[201,-233]],8),
        area("yardGravel",[[111,-223],[113,-248],[133,-270],[160,-274],[185,-258],[189,-235],
          [165,-217],[133,-211]],35,8),
        line("path",[[229,-247],[223,-292],[196,-315]],11),
        line("path",[[529,-576],[551,-552],[592,-538],[643,-509],[702,-474],[735,-471],[783,-461],[838,-439]],10),
        line("path",[[347,-216],[343,-247],[343,-279]],9),
        line("path",[[459,240],[473,261],[484,279]],11),
        line("path",[[718,321],[729,339],[731,366]],8),
        ...slipSurface,
      ],
    },
    props:[
      prop("造船所の船台と加工中の船枠",railway,[[slipU,slipOrigin,slipSize,across]]),
      prop("船台の巻き上げ機",winch,[[slipU,266,2.35,across]]),
      prop("船大工の開いた工房",workshop,[[242,318,2.45,along-5]]),
      prop("造船所の材木上屋",shed(10,6,"tan","wood",[[0,6.4]]),[[316,296,1.82,along+2]]),
      prop("木工の作業台",sawHorses,[[213,264,1.65,along-9],[278,255,1.49,along-9]]),
      prop("積み重ねた造船用材木",timbers,[[123,273,1.38,along-5],[275,284,1.63,along-12],[306,269,1.38,along-3],
        [684,334,1.45,along+5],[753,334,1.65,along+12],[774,352,1.5,along-1]]),
      prop("陸揚げした木造漁舟",dryBoat,[[210,297,1.29,across+15]]),
      dock("港の板桟橋",45,11,14,[485,319,across]),
      dock("カキ漁船の係留桟橋",68,11,14,[456,347,along],[[-43.45,8.81],[43.45,8.81]]),
      prop("二本マストの丸木造カキ漁船",bugeye,[[454,381,2.15,along]]),
      prop("小舟小屋",shed(16,9,"ash","wood",[[-8,3.1],[4,4.75]]),[[204,-299,2.43,along+3]]),
      dock("小舟小屋の桟橋",53,10.7,14,[215,-366,across],[[12.55,-8.5],[-23.49,8.5]]),
      prop("入り江と港の浅い漁舟",skiff,[[238,-366,1.55,across],[193,-376,1.55,across+180],
        [644,-404,1.54,across+180],[705,423,1.65,across+180]]),
      dock("コーブ側の板桟橋",65,9.9,13.5,[343,-318,across]),
      dock("コーブ側の係留桟橋",56,10.1,13.9,[343,-381,along],[[-34.88,-8.78],[34.88,-8.78]]),
      prop("一本マストのスキップジャック",skipjack,[[343,-418,1.85,along]]),
      prop("カキ漁の展示小屋",shed(15.5,7.9,"iv","red",[[0,3.3],[9,2.1]]),[[611,-533,2.47,along+19]]),
      prop("カキ漁展示の荷扱い上屋",shed(10.5,5.3,"tan","wood",[[0,5]]),[[581,-570,2.14,along+18]]),
      prop("漁師の埠頭とカニ小屋",shed(7.2,5.3,"wood","slate",[[0,2.1]],5.35),[[681,-448,2.35,along-6]]),
      dock("漁師の板桟橋",65.4,17.4,12.75,[672,-447,across],[[30.6,14.54]]),
      dock("漁師の埠頭の横桟橋",51.7,11.45,13.45,[675,-404,along]),
      dock("港の奥の板桟橋",70.4,12.2,14,[731,405,across],[[4.8,11.1]]),
      dock("港の奥の係留桟橋",77,11.88,13.9,[732,452,along],[[-11,10.78],[47.52,10.78]]),
      prop("操舵室のある湾の漁船",deadrise,[[751,481,1.8,along]]),
      prop("櫂を干す木枠",oarRack,[[710,343,1.68,along-6],[745,340,1.5,along+7],[771,-466,1.55,along+12]]),
      prop("荷揚げしたカキの殻",shells,[[697,-483,1.7,along+13],[732,-469,1.86,along+16],
        [762,-465,1.82,along+15],[766,-483,1.69,along-13]]),
      prop("漁師のウナギかごとカニかご",traps,[[645,-485,1.44,along],[655,-474,1.25,along+16],[715,-477,1.57,along-9],
        [747,-482,1.82,along+9]]),
      prop("荷揚げ用の木箱",loading,[[565,-537,1.65,along+19],[602,-516,1.59,along+19],[687,-451,1.65,along-8],
        [701,-434,1.5,along-8]]),
      prop("トルチェスター・ビーチの演奏亭",bandstand,[[164,-239,1.83,heading]]),
      prop("ポイント・ルックアウトの鐘楼",bell,[[-4,81,1.59,heading]]),
      prop("芝生のピクニック卓",picnic,[[91,-233,1.26,along],[116,-204,1.22,along-9],[218,-219,1.16,along+12]]),
      prop("岸の木立",oak,[[-72,-168,.92,0],[-46,-181,1.02,65],[-21,-205,.9,100],
        [77,-267,1.12,0],[115,-298,1.22,60],[141,-290,1.02,45],[279,-246,.93,65],[326,-238,1.05,30],
        [546,-587,1.49,105],[589,-603,1.34,40],[645,-574,1.5,100],[696,-553,1.39,0],[729,-523,1.1,45],
        [834,355,1.1,90],[862,363,1.16,40],[892,355,.96,75],[963,377,1.15,55],
        [1001,368,1.08,5],[1050,349,1.23,100],[1106,337,1.25,65]]),
      prop("岸辺の草",grass,[[-59,10,.98,10],[-44,33,1.15,40],[-35,61,.82,120],[-22,79,1.1,65],
        [12,105,1.03,20],[27,121,.8,0],[38,145,1.12,65],[44,163,.8,7],[53,195,.69,134],
        [61,218,1.0,45],[74,244,1.16,60],[89,260,.9,0],[487,265,1.1,90],[503,281,.9,30],
        [527,296,1.08,190],[549,307,1.23,45],[583,331,1.35,65],[607,338,1.05,130],[634,342,1.09,0],
        [653,349,1.26,90],[682,349,1.3,50],[713,351,1.04,0],[776,370,1.23,40]]),
    ],
  });
})();
