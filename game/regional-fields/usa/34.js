"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const shoreFacing = (heading + 90) % 360;
  const field = ([u, v, ...rest]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin, ...rest];
  const area = (material, points, level = 35, edge = 3) => ({shape:"area", material, points:points.map(field), level, edge});
  const line = (material, points, width, edge = 3, level = 35) => ({shape:"line", material, points:points.map(field), width, level, edge});
  const place = (label, parts, at) => ({label, parts, at:at.map(field)});
  const run = (label, parts, span, paths) => ({label, parts, span, runs:paths.map(path => path.map(field))});
  const box = (x, y, z, w, d, h, mat, r = .25) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${r} ${mat}`;
  const rod = (a, b, r, mat) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;

  const inlandEdge = [
    [-670,32],[-443,29],[-281,11],[-165,-43],[-70,-123],[-6,-184],[68,-219],[174,-236],
    [317,-246],[506,-232],[695,-223],[878,-232],[976,-229],[1057,-216],[1158,-221],
    [1289,-279],[1495,-348],[1680,-383],
  ];
  const oceanEdge = [
    [-670,193],[-440,195],[-248,201],[-85,214],[78,219],[224,222],[329,223],[476,222],
    [518,226],[548,253],[626,253],[658,223],[778,217],[908,217],[973,215],[1048,192],
    [1154,146],[1277,79],[1485,-26],[1680,-68],
  ];
  const shore = [
    [-670,345],[-448,344],[-252,354],[-102,366],[26,379],[120,375],[224,363],[331,367],
    [414,379],[501,374],[585,360],[681,357],[791,369],[904,375],[983,366],[1071,339],
    [1147,301],[1236,268],[1334,211],[1451,154],[1543,123],[1680,82],
  ];
  const frontPlaza = [
    [59,-211],[124,-229],[247,-230],[352,-213],[388,-179],[382,-120],[338,-82],
    [219,-72],[176,-39],[164,41],[133,76],[83,67],[48,42],[31,-7],[41,-104],
  ];
  const plazaPassages = [
    [[145,63],[145,109],[143,182],[135,233]],
    [[293,-78],[292,-47],[301,40],[293,122],[273,221]],
  ].map(points=>[...points.map(([u,v])=>[u-9,v]),...points.map(([u,v])=>[u+9,v]).reverse()]);
  const seaSide = (points, offset = 0) => [
    ...points.map(([u,v]) => [u,v+offset]), [1680,1180], [-670,1180],
  ];
  const edgeAt = (points, u) => {
    const i = points.findIndex(([x]) => x >= u);
    if (i <= 0) return points[i === 0 ? 0 : points.length - 1][1];
    const [[x0,y0],[x1,y1]] = points.slice(i-1,i+1);
    return y0+(y1-y0)*(u-x0)/(x1-x0);
  };
  const section = (points, start, end, offset = 0) => [
    [start,edgeAt(points,start)], ...points.filter(([u]) => u>start && u<end), [end,edgeAt(points,end)],
  ].map(([u,v]) => [u,v+offset]);
  const deckAt = (u, fraction) => edgeAt(inlandEdge,u)*(1-fraction)+edgeAt(oceanEdge,u)*fraction;
  const deck = [...inlandEdge,...[...oceanEdge].reverse()];

  function paintPlankJoints(canvas, sprite, pitch) {
    const ctx=canvas.getContext("2d");
    const {cell}=createFieldTerrainGrid();
    const plankBands=[.018,.245,.49,.75,.985];
    const point=(u,v)=>{
      const [x,y]=field([u,v]);
      return [sprite.frameHalf+x/cell,sprite.floor+(y*pitch-35)/cell];
    };
    const trace=points=>points.forEach(([u,v],i)=>ctx[i ? "lineTo" : "moveTo"](...point(u,v)));
    ctx.save();
    ctx.beginPath(); trace(deck); ctx.closePath(); ctx.clip();
    for(const outline of [frontPlaza,...plazaPassages]) {
      ctx.beginPath(); ctx.rect(0,0,canvas.width,canvas.height);
      trace(outline); ctx.closePath(); ctx.clip("evenodd");
    }
    ctx.lineWidth=.78;
    for(let start=-650,i=0;start<1610;start+=13,i++) {
      let u=start;
      const points=[[u,deckAt(u,plankBands[0])]];
      for(let band=1;band<plankBands.length;band++) {
        const a=plankBands[band-1], b=plankBands[band];
        u+=(band%2 ? 1.34 : -.87)*(deckAt(u,b)-deckAt(u,a));
        points.push([u,deckAt(u,b)]);
      }
      ctx.strokeStyle=i%6===0 ? "rgba(93,64,46,.32)" : "rgba(103,74,54,.23)";
      ctx.beginPath(); trace(points); ctx.stroke();
    }
    ctx.restore();
  }

  const gateStep = 29; // 柱廊の外縁にそろえた玄関前の踊り場。
  const fortScale = 1.92;
  const archCenters = [-18,-12,-6,0,6,12,18];
  const hall = [
    // 煉瓦の講堂を覆う連続したアーチ屋根。
    box(0,-15,11,26,19,11,"tea",.38),
    ...Array.from({length:18},(_,i) => {
      const z=22+i, width=26*Math.sqrt(1-(i/18)**2);
      return [box(0,-15,z,width,19,.6,i<2?"tea":"slate"),
        ...[-30,-23,-16,-9,-2,3].map(y => box(0,y,z,width+.3,.63,.64,"steel")),
        box(0,4.2,z,width,.85,.65,"tan"),box(0,4.9,z,width-.97,.69,.57,"tea"),
        box(0,-34,z,width,.82,.58,"tea")];
    }).flat(),
    ...[-25.9,25.9].flatMap(x => [-30,-23,-16,-9,-2].flatMap(y => [
      box(x,y,10,.76,1.12,10,"clay"), box(x+Math.sign(x)*.35,y+3.2,12,.7,1.78,4.2,"deep"),
      ...[5,15,19].map(z => box(x,y+3.15,z,.7,3.36,.52,"tan")),
    ])),
    box(0,7,11.7,30,4.1,11.7,"iv",.31),
    box(0,10.9,23.2,29.8,1.32,1.41,"tan"),
    box(0,11.1,25,30.2,1.65,.79,"iv"),
    box(0,11,25.8,29.6,1.23,.52,"wood"),
    ...archCenters.flatMap(x => {
      const door=x===0;
      return [
        // 地上の玄関と上階ロッジアの奥に続く青いガラス窓。
        box(x,11,4.3,door?3.7:2.27,2,door?4.5:3.55,"void",.06),
        box(x,9.62,door?4.7:4.05,door?3.48:2.18,.75,door?4.45:3.4,"deep"),
        box(x,10.28,door?4.1:4.45,door?2.93:1.7,.58,door?3.25:2.5,"steel"),
        ...(door ? [box(x,10.92,3.4,2.76,.74,2.94,"ink")] : [box(x,10.92,4.55,.62,.49,2.43,"sky")]),
        box(x,11.45,14.9,2.56,2.57,4.61,"void",.1),
        `e ${x} 11.48 19.25 2.62 2.83 3.47 void`,
        box(x,9.47,15.26,2.54,.76,4.37,"deep"),
        `e ${x} 9.47 19.3 2.55 .78 3.06 deep`,
        box(x-.72,10.1,15.46,1.15,.51,4.24,"sky"),
        box(x+.92,10.15,15.46,.48,.55,4.18,"steel"),
        box(x,11.95,10.68,2.54,1.04,.58,"tan"),
        ...Array.from({length:11},(_,i) => {
          const t=i*Math.PI/10;
          return box(x+2.8*Math.cos(t),11.74,19.25+3.57*Math.sin(t),.65,.86,.69,i%2===0?"tan":"iv");
        }),
        box(x+3,11.3,15.3,.63,.94,4.18,"iv"),box(x+3,11.44,19.25,.87,.94,.65,"tan"),
      ];
    }),
    box(0,12.2,9.55,23,1.37,.69,"iv"),
    box(0,13.35,8.91,4.6,1.75,.72,"tea"),
    box(0,13.11,10.16,4.9,1.45,.56,"iv"),
    ...[-3.57,3.57].map(x=>box(x,12.17,4.14,.74,1.14,3.88,"tan")),
    box(0,gateStep-3,.5,6.9,3.35,.5,"ash"),
    ...[0,1,2].map(i => box(0,19-i*2, .65+i*.78,6.9-i*.34,5-i*.45,.65,"iv")),
    ...[-1,1].flatMap(sign => {
      const x=sign*26.5;
      return [
        box(x,8,14.5,3.28,5.45,14.5,"tan",.36), box(x,13.25,17.5,2.98,1.15,11.5,"iv"),
        box(x,8,28.7,3.8,5.82,1.34,"iv"),box(x,8,30.38,3.55,4.95,.69,"tan"),
        box(x,7.5,32.4,2.64,3.29,2.11,"deep"),
        ...[31,32,33,34].map(z=>box(x,7.5,z,2.77,3.41,.43,"steel")),
        box(x,7.5,35,2.9,3.55,.64,"iv"),
        box(x,14.1,5.1,1.74,.83,3.88,"deep"),
        `v ${x} 14.35 19.55 1.7 .76 2.08 tan`,
        box(sign*32,7,7.2,2.8,5.65,7.2,"iv"),box(sign*32,7,14.3,3,5.98,.79,"tan"),
        ...[-3,0,3].map(dy => box(sign*34.68,7+dy,8.6,.61,.95,2.3,"deep")),
      ];
    }),
  ];

  // 海側に張り出す二列の柱廊と、両端の四本柱の小屋根。
  const exedra = [-1,1].flatMap(sign => {
    const columns = [[8.5,22.2],[12.7,24.9],[17,25.6],[21.4,24.8],[25.4,22.5],[29.1,19.5],[32,15.7]]
      .map(([x,y])=>[sign*x,y]);
    return [
      ...columns.flatMap(([x,y],i)=>[
        ...[-1,1].flatMap(side => {
          const row=y+side*1.85;
          return [box(x,row,3.6,.64,.67,3.6,side===1?"iv":"tan"),box(x,row,7.11,.98,.96,.58,"iv"),
            box(x,row,.55,.91,.99,.56,"tan")];
        }),
        ...(i===columns.length-1 ? [] : [
          ...[-1.9,0,1.9].map(d=>rod([x,y+d,8.22],[columns[i+1][0],columns[i+1][1]+d,8.22],1.01,"iv")),
          rod([x,y+2.17,9.2],[columns[i+1][0],columns[i+1][1]+2.17,9.2],.57,"tan"),
        ]),
      ]),
      ...[-2,2].flatMap(x=>[-2.05,2.05].map(y=>box(sign*31.7+x,15.75+y,4.2,.89,.92,4.2,"iv"))),
      box(sign*31.7,15.75,8.72,3.5,3.56,.74,"iv"),box(sign*31.7,15.75,9.75,3.04,3.12,.63,"tan"),
      box(sign*31.7,15.75,10.76,2.45,2.51,.61,"iv"),
    ];
  });

  const windows = (y, levels, xs) => levels.flatMap(z => xs.flatMap(x => [
    box(x,y,z,1.86,.65,2.02,"deep"),box(x,y+.42,z+.15,.93,.63,1.67,"steel"),
    box(x,y+.58,z-1.86,2.17,.85,.62,"iv"),
  ]));

  function shop(wall, awning, w, h, sloped = false) {
    return [
      box(0,0,h/2,w,9,h/2,wall), box(0,0,1,w+.46,9.45,1,"tan"),
      box(0,0,h,w+.8,9.75,.92,"iv"),
      ...Array.from({length:5},(_,i)=>box(0,0,h+1+i,w+.74-i*.6,sloped?9.35-i*1.55:8.35,.66,sloped?"slate":"deep")),
      box(0,9.17,4.63,w-2,.75,3.18,"deep"),box(0,9.75,4.65,w-3,.46,2.65,"steel"),
      box(0,10.35,4.5,2.05,.8,3.3,"deep"),
      ...[-.6,.6].map(s=>box(s*w,10.6,4.4,.58,.43,2.42,"iv")),
      box(0,9.33,10.2,w-.9,1,1.52,awning),box(0,10.05,10.3,w*.5,.56,.58,"iv"),
      ...[0,1,2,3].flatMap(i=>[
        box(0,10.4+i*1.65,8.9-i*.45,w+.54,1.05,.69,awning),
        ...[-.71,-.23,.25,.72].map(s=>box(w*s,10.73+i*1.65,9.02-i*.45,.89,1.1,.58,"iv")),
      ]),
      ...windows(9.15,h>17?[h-4.4]:[],[-w*.58,0,w*.58]),
      ...[-1,1].flatMap(s=>[-4.5,3.8].map(y=>box(s*(w+.23),y,h-4.3,.62,1.36,1.77,"deep"))),
    ];
  }

  function hotel(wall, trim, h, w, d, terraced = false) {
    const bays = [-.71,-.36,0,.36,.71].map(x=>x*w);
    return [
      box(0,0,h/2,w,d,h/2,wall),box(0,0,1.1,w+.46,d+.5,1.1,trim),
      box(0,0,h,w+.59,d+.55,1.1,trim),box(0,-1,h+1.55,w-.85,d-1,.69,"slate"),
      ...(terraced ? [box(0,-2,h+3,w*.71,d*.75,2.5,wall),box(0,-2,h+5.65,w*.76,d*.8,.72,trim)] : []),
      ...windows(d,[9,15.3,21.6,27.9,34.2,40.5].filter(z=>z<h-2),bays),
      ...[-1,1].flatMap(s=>[-.68,-.2,.33,.72].flatMap(t=>[9,15.3,21.6,27.9,34.2,40.5].filter(z=>z<h-2).map(z=>
        box(s*(w+.2),t*d,z,.62,1.44,1.8,"deep")))),
      ...[6,18.7,h-4].map(z=>box(0,0,z,w+.62,d+.62,.52,trim)),
      box(0,d+.18,3.25,4.35,.8,3.25,"deep"),box(0,d+2.75,6.3,w*.65,3.26,.72,"sea"),
      box(0,d+5.78,6.18,w*.62,.72,.75,trim),
    ];
  }

  const cornerHotel = [
    box(-8,-2,14.3,18.8,11.8,14.3,"tan"),box(-8,-2,29.25,19.55,12.45,1.25,"iv"),
    box(-10,-2,30.48,16.12,10.42,.69,"slate"),box(-24,-12.1,16,2.35,5.75,16,"iv"),
    ...windows(9.8,[8,14.5,21.2,26.1],[-21,-15,-9,-3,3,9]),
    ...[10,18,25].map(z=>box(-8,-2,z,19.1,12,.51,"iv")),
    "t 16 3 0 35 10.25 9.3 1.06 clay", "t 16 3 34.3 2 10.2 10.1 1.04 iv",
    "t 16 3 36 5.8 10.05 6.1 1.02 sea", "t 16 3 41 2.88 6.8 4.7 1.02 moss",
    ...windows(12.1,[11,17.3,23.3,29.7],[12,16,20]),
    ...[13.2,19.6,27.7].map(z=>box(24.1,3.6,z,.72,2.8,2.16,"deep")),
    box(16,13,3.73,3.62,.72,3.35,"deep"),box(16,13.47,6.77,5.48,1.84,.77,"sea"),
    box(-9,-12.58,3.72,4.81,.63,3.43,"deep"),
  ];

  const arcadeBlock = [
    box(-8,-.8,6.85,20.1,9.2,6.85,"clay"),box(17,-3.3,9.25,10.8,11.5,9.25,"tan"),
    box(-8,-.8,13.2,20.9,9.8,.72,"iv"),box(-8,-1.3,14.42,18.65,8.44,1.03,"slate"),
    ...Array.from({length:6},(_,i)=>box(17,-3.5,17.7+i,11.4-i*.99,12.1-i*1.02,.68,i===0?"iv":"slate")),
    ...[-23,-15.5,-7.6,.4,8.8].flatMap(x=>[
      box(x,8.53,4.2,2.7,.91,2.82,"deep"),box(x,9.2,4.58,1.94,.56,1.9,"steel"),
      `e ${x} 9.08 6.93 2.78 .58 1.6 deep`,box(x+3.56,9.35,4.34,.73,.8,4.07,"iv"),
    ]),
    ...windows(8,[6.8,13.3],[14,20,25]),
    box(-8.8,11.15,7.88,18.92,2.8,.65,"sea"),box(-8.8,14.05,7.67,19,.67,.63,"iv"),
    box(17.3,8.68,1.35,5.63,2.46,1.26,"tan"),box(17.3,8.32,3.35,2.91,.92,3.16,"deep"),
  ];

  const theatre = [
    box(-4,-1,8,22.5,12.5,8,"ash"),box(-10,-9,16.45,18.3,6.8,.91,"slate"),
    box(13,-1,13.03,8.9,12.8,13.03,"tan"),box(13,-1,26.1,9.45,13.68,.81,"iv"),
    box(13,-2,27.45,6.91,10.35,.9,"deep"),
    ...[-19,-13,-7,-1,6,13,21].map(x=>box(x,12,4.32,1.75,.94,3.57,"deep")),
    box(-5.9,14.98,9.55,17.5,4.45,1.73,"tea"),box(-5.9,19.25,9.55,17.74,.76,1.36,"iv"),
    box(-5.9,19.97,9.56,14.43,.74,.72,"sea"),box(11.4,13.73,17.9,.92,2.15,7.08,"tea"),
    box(11.4,15.84,18.22,.96,.74,5.6,"iv"),
    ...[-11.3,0,7.4].map(y=>box(-26.49,y,8.1,.62,2.04,2.85,"deep")),
  ];

  function townhouses(walls, roofs) {
    return [-18,-5,9,23].flatMap((x,i)=>{
      const h=[17.25,21.8,18.6,15.8][i], w=[6.25,6.73,7,6.15][i], y=[-.6,1.5,0,-1.3][i];
      return [
        box(x,y,h/2,w,7.65,h/2,walls[i]),box(x,y,h,w+.52,8.15,.68,"iv"),
        ...Array.from({length:6},(_,z)=>box(x,y,h+z+.37,w+.44-z*.13,8-z*1.06,.54,roofs[i])),
        ...windows(y+7.65,[8,h-4.35],[x-2.68,x+2.68]),
        box(x,y+8.03,3.2,1.94,.79,2.97,"deep"),box(x,y+9.7,.74,3.7,2.17,.75,"tan"),
        box(x+2.68,y-2.7,h+3.3,1.12,1.17,2.8,"clay"),box(x+2.68,y-2.7,h+6.02,1.35,1.44,.59,"slate"),
      ];
    });
  }

  const rail = [
    box(0,0,7.4,8.5,.85,.63,"wood"),box(0,0,3.28,8.5,.53,.56,"steel"),
    ...[-7.5,0,7.5].map(x=>box(x,0,3.7,.81,.88,3.7,"deep")),
  ];
  const slatFence = [
    box(0,0,4.3,8.5,.51,.59,"tan"),box(0,0,1.82,8.5,.53,.59,"wood"),
    ...[-8,-4,-.2,3.65,7.6].map(x=>box(x,0,2.61,.59,.63,2.65,"wood")),
  ];
  const lamp = [
    box(0,0,.74,1.72,1.72,.73,"slate"),rod([0,0,0],[0,0,15.4],.82,"deep"),
    ...[-1,1].flatMap(s => [
      rod([0,0,13.6],[s*2.15,0,16.45],.72,"deep"), rod([s*2.15,0,16.45],[s*4.15,0,15.6],.67,"deep"),
      `e ${s*4.05} 0 14.72 1.4 1.33 1.35 foam`,box(s*4.05,0,15.9,1.48,1.35,.52,"deep"),
    ]),
  ];
  const rollingChair = (canopy) => [
    ...[-3.6,3.6].map(x=>`r ${x} .6 2.4 2.15 .74 x deep`),
    `r 0 4.1 1.45 1.33 .64 x steel`,
    box(0,1.55,3.2,3.78,3.9,.72,"wood"),box(0,-.95,4.6,3.65,2.09,.91,"tan"),
    box(0,-2.8,6.3,3.81,.82,2.37,"tan"),
    box(0,-2.33,5.47,2.78,.62,1.66,"iv"),box(0,3.7,3.76,3.1,1.55,.64,"tan"),
    ...[-3.5,3.5].flatMap(x=>[
      rod([x,-2.8,3],[x,-3.04,10.75],.62,"wood"),rod([x,-2.81,6.85],[x,2.38,6.15],.67,"tan"),
      rod([x,-2.96,6.82],[x,-5.6,8.05],.56,"wood"),
    ]),
    box(0,-.74,10.67,4.35,3.49,.87,canopy,.5),box(0,-1.15,11.48,4,2.73,.67,canopy,.45),
    box(0,2.55,10.3,4.28,.58,.63,"iv"),
  ];

  const beachGrass = [
    "e 0 0 .7 3.8 2.6 1.18 moss", "e 2.2 -.9 .72 2.91 2.37 1.14 lime",
    ...Array.from({length:13},(_,i)=>{
      const t=i*2.39, x=Math.cos(t), y=Math.sin(t), h=3.5+i%5*.74;
      return rod([x*1.12,y,0],[x*(2.1+h*.23),y*(1.7+h*.15),h],.53,i%3===0?"tan":i%3===1?"moss":"lime");
    }),
  ];
  const rescueBoat = [
    "e 0 0 1.2 12 3.7 1.56 red","e 0 0 2.3 11.6 3.54 1.32 foam", "e 0 0 3.1 10.2 2.64 .91 sky",
    ...[-4,2.4].map(x=>box(x,0,3.52,.7,2.47,.57,"tan")),
    rod([-8,-.8,4],[8,2,4],.62,"wood"),box(8.1,2.04,4,2.12,.85,.56,"tan"),
    rod([-11,1.4,.8],[-14,2.8,.45],.62,"iv"),
  ];
  const guardChair = [
    ...[-1,1].flatMap(x=>[-1,1].map(y=>rod([x*4.7,y*4.3,0],[x*3.2,y*3.2,8.65],.81,"iv"))),
    box(0,0,8.15,4.26,3.92,.81,"tan"),box(0,-1.66,11.1,3.88,.84,2.95,"iv"),
    box(0,-2.38,12.8,4.25,.55,.78,"red"),
    ...[-1.8,1.8].map(x=>rod([x,8.8,0],[x,3.06,8.2],.64,"iv")),
    ...[1,2,3,4].map(i=>box(0,8.8-i*1.11,i*1.67,2.07,.72,.51,"tan")),
    rod([3.35,-.8,8.4],[3.35,-.8,19.2],.67,"deep"),box(5,-.76,18.1,2.2,.61,1.19,"red"),
  ];
  const boatGear = [
    box(0,0,.75,6.16,3.82,.75,"tan"),box(-2.6,-.3,2.6,3.44,2.29,1.93,"iv"),
    box(-2.6,-.3,4.51,3.58,2.3,.72,"red"),box(2.64,2.04,2.28,2.21,1.72,1.82,"wood"),
    rod([-6,-3,5.5],[6,-3,5.5],.68,"wood"),
    ...[-5.4,5.4].map(x=>rod([x,-3,0],[x,-3,5.55],.71,"tan")),
  ];
  const planter = [
    box(0,0,.85,6.2,3.65,.85,"tan"),box(0,0,1.74,5.9,3.45,.75,"iv"),
    ...[-3.4,0,3.4].map(x=>`e ${x} 0 3.25 2.37 2.5 2.28 moss`),
  ];
  const chairStation = [
    box(0,0,.7,3.8,2.8,.7,"tan"),box(0,0,2.7,3.65,2.21,1.9,"wood"),
    ...[-2.4,2.4].map(x=>box(x,-1.5,5,.69,.69,4.75,"deep")),
    box(0,-1.45,9.57,3.23,.81,1.17,"sea"),box(0,-.74,9.61,2.82,.53,.71,"iv"),
  ];

  const memorial = [
    "t 0 0 0 1.35 11.4 10.8 .85 tan", "t 0 0 1 1.68 10.6 10.15 .84 iv",
    box(0,0,2.3,2.63,2.05,1.28,"slate"),box(0,0,4.7,2.28,1.69,2.25,"iv"),
    box(0,0,6.67,2.52,1.9,.64,"tan"), "e 0 0 8 2.46 1.42 1.1 wood", "e .2 0 9.68 1.33 1.15 1.62 tea",
    ...[-1,1].map(x=>box(x*7.5,-5,3.05,.76,.89,3.05,"iv")),
  ];

  const access = [[272,222],[274,244],[285,262],[305,277],[322,298]];
  const duneLines = [
    [[-430,229],[-282,242],[-167,249],[-56,253]],
    [[-29,255],[38,266],[97,266]],[[136,263],[184,269],[232,255]],
    [[316,251],[364,265],[416,275],[476,267]],[[498,276],[559,284],[634,287]],
    [[668,254],[731,255],[801,254]],[[827,255],[893,260],[962,256]],
    [[1001,254],[1080,230],[1163,197],[1245,156]],[[1265,143],[1369,91],[1511,20]],
  ];
  const duneGrass = [[-388,240,5],[-249,249,7],[-146,260,2],[-90,261,6],[40,266,2],[95,270,3],
    [177,273,6],[211,258,3],[336,264,1],[481,275,5],[552,290,6],[627,292,3],
    [679,266,4],[737,263,3],[850,263,2],[950,273,6],[1007,252,4],[1144,209,5],[1233,161,2],
    [1328,126,5],[1437,87,3],[1510,23,6],
  ].flatMap(([u,v,count],index)=>Array.from({length:count},(_,i)=>[
    u+(i*17%43)-20,v+(i*13%20)-4,1.09+((index+i*3)%5)*.16,13+index*47+i*65,
  ]));

  const storefronts = [
    ["煉瓦の甘味店","clay","red",12,17,false,[[-222,-36,1.25], [359,-271,1.48], [859,-268,1.28], [1134,-250,1.48]]],
    ["緑のひさしの土産店","tan","sea",13,20,true,[[-150,-112,1.34],[396,-277,1.38],[1255,-294,1.5]]],
    ["青いひさしの食堂","ash","sky",12,16,false,[[-202,-89,1.23],[703,-254,1.5],[973,-260,1.47],[1294,-315,1.38]]],
    ["縞のひさしの売店","iv","tea",11.6,19,false,[[224,-275,1.37],[491,-266,1.41],[1066,-247,1.6]]],
  ];
  const hotels = [
    ["褐色のホテル","clay","tan",36,20,15,true,[[450,-357,1.7],[920,-354,1.76],[1289,-405,1.62]]],
    ["白いバルコニーの宿","iv","ash",26,17.9,13.2,false,[[173,-284,1.62],[530,-274,1.51],[1180,-276,1.61]]],
    ["石造りのホテル","tan","iv",43,22,17.5,true,[[810,-338,1.67],[1095,-327,1.59]]],
    ["奥通りの高層ホテル","ash","steel",49,21,15,true,[[749,-465,1.59],[1037,-415,1.71],[1221,-454,1.59]]],
  ];
  const sideStreet = [[300,-246],[297,-299],[272,-369],[263,-438],[281,-573],[277,-850]];
  const cityLanes = [
    [[-280,4],[-287,-46],[-283,-191],[-300,-387]], sideStreet,
    [[596,-230],[584,-288],[563,-352],[554,-425],[576,-539],[563,-815]],
    [[1009,-224],[1018,-279],[982,-349],[998,-419],[966,-560],[957,-739]],
    [[1370,-311],[1367,-367],[1342,-438],[1336,-550]],
    [[-485,-76],[-321,-171],[-211,-239],[-112,-298],[122,-346],[288,-372],[452,-395],
      [560,-374],[662,-397],[806,-392],[1001,-372],[1185,-417],[1500,-496]],
    [[301,-487],[427,-512],[577,-507],[683,-513],[822,-547],[976,-554],[1192,-560]],
    [[675,-333],[675,-379],[659,-448],[682,-513]],[[881,-341],[888,-410],[866,-481],[873,-565]],
    [[270,-608],[416,-589],[548,-616],[646,-622],[728,-650],[882,-689],[1048,-716]],
  ];
  const cityLots = [
    ["yardPaving",[[-456,12],[-344,17],[-299,-9],[-320,-127],[-429,-137]]],
    ["brickPaving",[[-264,-20],[-205,-42],[-148,-97],[-66,-158],[-77,-223],[-152,-216],[-246,-112]]],
    ["yardPaving",[[-100,-171],[-5,-212],[93,-241],[151,-241],[154,-329],[-109,-288]]],
    ["brickPaving",[[81,-241],[174,-257],[258,-264],[263,-318],[119,-341],[82,-300]]],
    ["yardPaving",[[339,-252],[522,-246],[559,-240],[553,-327],[524,-360],[359,-385],[315,-350]]],
    ["gardenGrass",[[582,-265],[681,-246],[678,-308],[654,-384],[575,-351]]],
    ["brickPaving",[[696,-252],[835,-245],[875,-254],[864,-333],[788,-364],[686,-389]]],
    ["yardPaving",[[897,-256],[985,-249],[1006,-296],[959,-359],[899,-358]]],
    ["yardPaving",[[327,-413],[444,-417],[543,-396],[540,-475],[416,-493],[331,-471]]],
    ["brickPaving",[[582,-421],[643,-419],[671,-478],[573,-485]]],
    ["gardenGrass",[[704,-432],[818,-432],[840,-474],[817,-526],[704,-511]]],
    ["yardPaving",[[898,-409],[973,-403],[973,-469],[926,-523],[892,-516]]],
    ["brickPaving",[[356,-514],[524,-525],[533,-598],[419,-571],[368,-586]]],
    ["yardPaving",[[607,-532],[685,-538],[781,-553],[766,-642],[656,-615],[595,-602]]],
    ["gardenGrass",[[509,-634],[574,-639],[655,-653],[645,-716],[539,-708]]],
    ["brickPaving",[[149,-239],[220,-247],[277,-236],[278,-203],[233,-195],[169,-210]]],
    ["yardPaving",[[1076,-247],[1184,-251],[1332,-306],[1350,-389],[1213,-371],[1106,-392],[1049,-324]]],
  ];

  const crests = Array.from({length:31},(_,i)=>({u:-579+i*74+Math.sin(i*3.4)*17,length:32+i*29%43}));

  function paintSurf(ctx, scene, seconds, pitch) {
    const grain=Math.max(1,Math.round(1.8*scene.scale));
    ctx.save();
    for (const [index, crest] of crests.entries()) {
      for (let row=0;row<2;row++) {
        if (row && index%3===2) continue;
        const age=(.22+(seconds ?? 0)*(.24-row*.045)+index*.137+row*.37)%1;
        const foam=Math.sin(age*Math.PI)**1.65*(row ? .41 : .87);
        if (foam<.035) continue;
        const retreat=Math.max(0,age-.83)*48;
        const drift=28-37*age+retreat+row*24+(index%4)*1.7;
        const start=crest.u+row*26, length=crest.length*(row ? .91 : 1);
        for(let step=0;step<length;step+=1.95) {
          const u=start+step;
          const t=step/length, arc=Math.sin(t*Math.PI);
          const bend=(1-arc)*(5+index%5)+Math.sin(t*7+index)*2.4;
          const offset=drift+bend;
          const height=7+Math.max(0,Math.min(3.5,(5-offset)*.37));
          const [x,y]=field([u,edgeAt(shore,u)+offset]);
          const gx=Math.round((scene.width/2+x*scene.scale)/grain)*grain;
          const gy=Math.round((scene.middle+(y*pitch+35-height)*scene.scale)/grain)*grain;
          if (gx<-grain || gx>scene.width || gy<0 || gy>scene.height) continue;
          const strength=foam*(.3+.7*arc);
          ctx.globalAlpha=strength*.62;
          ctx.fillStyle="#afd5cc";
          ctx.fillRect(gx,gy+grain,grain*2,grain);
          if (Math.sin(step*.45+index*2.6+age*8)<-.69 && arc<.91) continue;
          ctx.globalAlpha=strength;
          ctx.fillStyle=arc>.61 ? "#f0f5e6" : "#beddd2";
          ctx.fillRect(gx,gy,grain,grain);
          if (!row && age>.62 && arc>.61 && Math.sin(step*.58+index)>.52) {
            ctx.globalAlpha=strength*.53;
            ctx.fillRect(gx+grain,gy-grain,grain,grain);
          }
        }
      }
    }
    ctx.restore();
  }

  registerRegionalField({
    country:"usa", id:34, key:"new-jersey", place:"ニュージャージー州", name:"アトランティックシティの遊歩道",
    site:"アトランティックシティ、ケネディ広場とミシシッピ通りの海岸",
    landmark:"ボードウォーク・ホール",
    description:"大屋根のホールから、石敷きの広場と杉綾張りの遊歩道へ出る。ケネディ広場の先のスロープを下ると、草の生えた砂丘と大西洋の波打ち際に着く。海側に弧を描く石の柱廊は保存資料に残る姿を取り入れた。",
    sources:[
      ["国立公園局・ホールの建築と海に張り出す柱廊","https://npgallery.nps.gov/GetAsset/489eafaf-2a1f-4f0b-9a56-c05423a4a1de#page=2"],
      ["国立公園局・大屋根と柱廊の記録写真","https://npgallery.nps.gov/NRHP/GetAsset/NHLS/87000814_photos#page=5"],
      ["ニュージャージー州歴史財団・ホールの保存事業","https://www.nj.gov/dca/njht/funded/sitedetails/Atlantic_City_Convention_Hall.shtml"],
      ["Visit Atlantic City・ホール外観と木張りの広場","https://www.visitatlanticcity.com/media-gallery/item/jim-whelan-boardwalk-hall-exterior-%283%29/62ed85ab7f1397369c6d25b5/"],
      ["アトランティックシティ市・ケネディ広場の記念像","https://www.acnj.gov/_Content/pdf/Atlantic-City-Master-Plan-2008.pdf#page=374"],
      ["Visit Atlantic City・ミシシッピ通りの降浜路","https://www.visitatlanticcity.com/things-to-do/beaches-boardwalk/access-facilities/"],
      ["アトランティックシティ市条例・杉綾張りの板道と手押し乗用椅子","https://ecode360.com/15211104"],
      ["Visit Atlantic City・遊歩道と沿道の発展","https://www.visitatlanticcity.com/blog/post/history-of-the-atlantic-city-boardwalk/"],
    ],
    fortScale,
    fort:[...hall,...exedra],
    build(art,kit) {
      const renderer={...kit.renderer,drawStack(canvas,sprite,angle,options) {
        const depth=kit.renderer.drawStack(canvas,sprite,angle,options);
        paintPlankJoints(canvas,sprite,art.camera.pitch);
        return depth;
      }};
      const model=buildJapanField(art,{...kit,renderer},this);
      const stamp=model.drawEnemyFort;
      const setback=gateStep*fortScale;
      model.drawEnemyFort=(ctx,x,y,scale)=>stamp(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      model.paintMotion=(ctx,scene,seconds)=>paintSurf(ctx,scene,seconds,art.camera.pitch);
      model.hasMotion=true;
      return model;
    },
    terrain:{
      type:"town", base:"land", path:"stone",
      walkableMaterials:["ground","deck","deckRib","plazaPaving","plazaWalk","sidewalk","street","chairDeck"],
      colors:{
        ground:"#837b78", sky:"#9698a1", rock:"#8d7a6e", water:"#2e7a92",
        deck:"#b49a80", deckRib:"#bba187", plazaPaving:"#cdbca6", plazaWalk:"#c0a489", chairDeck:"#a68870",
        sidewalk:"#afa8a0", street:"#676976", rampPlank:"#a5836c",
        gardenGrass:"#858876", yardPaving:"#998b84", brickPaving:"#a38c80",
        drySand:"#e0c58d", duneSand:"#d2b67e", plantGrass:"#a1a273", beachSand:"#e6ca96", wetSand:"#c3a68e",
        patrolSand:"#d1b68c", shallows:"#579a9e", nearshoreWater:"#65aba9", ocean:"#3b809b", washWater:"#7db9b0",
      },
      features:[
        ...cityLots.map(([material,points])=>area(material,points,35,7)),
        ...cityLanes.flatMap((points,i)=>[line("sidewalk",points,i===1?27:20,4),line("street",points,i===1?15:12,3)]),
        line("sidewalk",inlandEdge,15,4),
        area("deck",deck),
        ...[.245,.49,.75].map(f=>line("deckRib",oceanEdge.map(([u])=>[u,deckAt(u,f)]),2.8,2)),
        area("plazaPaving",frontPlaza,35,4),
        ...plazaPassages.map(points=>area("plazaWalk",points,35,4.4)),
        area("chairDeck",[[533,222],[545,238],[551,251],[625,251],[637,234],[622,223]],35,3),
        line("plazaWalk",[[541,230],[554,226],[627,227]],2.8,2),
        area("drySand",seaSide(oceanEdge),24.5,13),
        ...duneLines.map((points,i)=>({shape:"ridge",material:i%3===0?"plantGrass":"duneSand",points:points.map(field),width:[20,25,29][i%3],level:[39,48,43][i%3]})),
        area("beachSand",seaSide(shore,-57),17.5,19),
        area("patrolSand",[[336,287],[359,292],[390,290],[449,298],[468,315],[456,343],[421,348],[361,329],[331,305]],21,8),
        area("patrolSand",[[783,305],[824,302],[879,309],[907,329],[893,344],[837,339],[801,328]],21,8),
        area("wetSand",seaSide(shore,-20),10.5,16),
        area("nearshoreWater",seaSide(shore),7,11),
        area("shallows",seaSide(shore,15),7,14),
        area("ocean",seaSide(shore,39),7,18),
        ...[[-437,-393,13],[-287,-231,18],[-136,-74,22],[49,110,13],[178,249,23],[366,421,18],
          [522,577,14],[647,704,20],[812,892,18],[998,1064,21],[1177,1236,19],[1375,1412,16]].map(([a,b,v])=>
          line("washWater",section(shore,a,b,v),4.3,5.3,7)),
        area("plazaPaving",[[82,210],[113,215],[146,220],[168,226],[177,239],[166,252],[138,260],[109,250],[90,234]],35,5),
        ...access.slice(1).map((point,i)=>line("rampPlank",[access[i],point],12.9-i*.85,5.5,35-i*3.5)),
        line("plazaPaving",[[270,211],[272,224]],13.5,4),
        line("rampPlank",[[779,217],[782,239],[789,255],[795,277]],9.2,5,24.5),
      ],
    },
    props:[
      run("遊歩道の海側手すり",rail,16,[
        section(oceanEdge,-660,85,2),section(oceanEdge,170,258,2),
        section(oceanEdge,287,760,2),section(oceanEdge,796,1665,2),
      ]),
      run("ミシシッピ通りの降浜路の手すり",rail,16,[-11.5,11.5].map(offset=>access.map(([u,v])=>[u+offset,v+2]))),
      run("砂丘の木柵",slatFence,16,[
        [[-334,242],[-260,250],[-179,252],[-129,255]],[[7,264],[54,272],[88,272]],
        [[357,273],[397,283],[446,278],[481,270]],[[679,262],[729,262],[762,259]],
        [[851,264],[897,268],[953,260]],[[1038,245],[1097,227],[1144,208],[1180,194]],
      ]),
      place("ケネディの胸像",memorial,[[136,239,1.66,shoreFacing]]),
      place("広場と交差点の植え込み",planter,[[117,-214,1.26,shoreFacing],[259,-213,1.29,shoreFacing],
        [337,-229,1.37,shoreFacing],[605,-259,1.49,shoreFacing],[638,-255,1.33,shoreFacing],[980,-267,1.31,shoreFacing]]),
      place("二灯式の街灯",lamp,[
        [-184,-80,1.24],[-116,-130,1.3], [198,-237,1.28], [244,-242,1.25], [331,-244,1.41],
        [458,-229,1.28],[589,-226,1.33],[706,-225,1.34],[822,-228,1.35],[947,-228,1.26],
        [1057,-218,1.32],[1176,-229,1.36],[1331,-307,1.42],
      ].map(p=>[...p,shoreFacing])),
      place("手押し乗用椅子の待機場",chairStation,[[539,232,1.25,shoreFacing],[633,235,1.22,shoreFacing]]),
      place("青い幌の手押し乗用椅子",rollingChair("sea"),[[551,233,1.45,shoreFacing],[585,236,1.36,shoreFacing],[620,234,1.4,shoreFacing]]),
      place("赤い幌の手押し乗用椅子",rollingChair("red"),[[568,235,1.38,shoreFacing],[604,235,1.44,shoreFacing]]),
      place("浜の見張り台",guardChair,[[373,309,1.47,shoreFacing],[808,319,1.4,shoreFacing+13]]),
      place("浜の救護用具",boatGear,[[399,308,1.24,shoreFacing],[830,318,1.34,shoreFacing+8]]),
      place("砂浜に引き上げた救助艇",rescueBoat,[[416,336,1.52,shoreFacing+12],[445,328,1.3,shoreFacing+5],[857,332,1.55,shoreFacing+16]]),
      place("砂丘の海浜草",beachGrass,duneGrass),
      ...storefronts.map(([label,wall,awning,w,h,slope,at])=>place(label,shop(wall,awning,w,h,slope),at.map(p=>[...p,shoreFacing]))),
      ...hotels.map(([label,wall,trim,h,w,d,terraced,at])=>place(label,hotel(wall,trim,h,w,d,terraced),at.map(p=>[...p,shoreFacing]))),
      place("銅色の屋根の角のホテル",cornerHotel,[[649,-320,1.82,shoreFacing],[430,-465,1.42,shoreFacing+180]]),
      place("アーケードに沿う店",arcadeBlock,[[71,-250,1.33,shoreFacing-13],[444,-270,1.12,shoreFacing+4],
        [916,-268,1.61,shoreFacing+7],[752,-424,1.25,shoreFacing+180]]),
      place("ひさしの張り出す劇場",theatre,[[777,-262,1.65,shoreFacing],[350,-371,1.38,shoreFacing-91]]),
      place("裏通りの煉瓦の長屋",townhouses(["tea","ash","tan","clay"],["slate","deep","moss","slate"]),[
        [-335,-26,1.17,shoreFacing-15],[-40,-217,1.27,shoreFacing-31],[241,-320,1.31,shoreFacing-88],
        [491,-455,1.35,shoreFacing],[673,-466,1.28,shoreFacing+3],[844,-503,1.38,shoreFacing+85],
        [961,-513,1.32,shoreFacing-9],
        [424,-551,1.28,shoreFacing-8],[620,-574,1.35,shoreFacing+176],[751,-618,1.36,shoreFacing-7],
      ]),
      place("裏通りのベランダ付きの家",townhouses(["iv","tan","clay","iv"],["tea","slate","slate","moss"]),[
        [-249,-110,1.21,shoreFacing-79],[424,-324,1.12,shoreFacing+178],[540,-454,1.23,shoreFacing-89],
        [923,-432,1.26,shoreFacing+87],[1042,-498,1.46,shoreFacing-13],
        [503,-555,1.27,shoreFacing+95],[673,-587,1.35,shoreFacing+11],[632,-662,1.28,shoreFacing+177],
      ]),
    ],
  });
})();
