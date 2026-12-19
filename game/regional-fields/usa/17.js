"use strict";

(() => {
  const yaw = battleArt.camera.heading*Math.PI/180;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const eastTilt = 11*Math.PI/180;
  const eastU = Math.cos(eastTilt), southU = Math.sin(eastTilt);
  const gate = battleArt.fieldLayout?.forts[0] ?? 76;
  // 東がミシガン通りの向こう、南がシカゴ川。原点は双棟間のアーケード。
  const site = ([east,south,...rest]) => {
    const u = gate+east*eastU+south*southU, v = -east*southU+south*eastU;
    return [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  };
  const origin = site([0,0]), east = site([1,0]);
  const eastYaw = Math.atan2(east[1]-origin[1],east[0]-origin[0])*180/Math.PI;
  const southYaw = eastYaw+90;
  const rect = (w,n,e,s) => [[w,n],[e,n],[e,s],[w,s]];
  const court = 35, riverwalk = 14;
  const area = (material,points,level=court,edge=3.5) => ({shape:"area",material,level,edge,points:points.map(site)});
  const line = (material,points,width,level=court,edge=2) => ({shape:"line",material,width,level,edge,points:points.map(site)});
  const place = (label,parts,at) => ({label,parts,at:at.map(([e,s,scale,angle=eastYaw])=>site([e,s,scale,angle]))});
  const run = (label,parts,span,paths) => ({label,parts,span,runs:paths.map(path=>path.map(site))});
  const signs = [-1,1];
  const steps = (count,start,spacing) => Array.from({length:count},(_,i)=>start+i*spacing);
  const box = (x,y,z,w,d,h,mat,r=.12) => ["b",x,y,z,w,d,h,r,mat].join(" ");
  const oval = (x,y,z,w,d,h,mat) => ["e",x,y,z,w,d,h,mat].join(" ");
  const rod = (x,y,z,a,b,c,r,mat) => ["l",x,y,z,a,b,c,r,mat].join(" ");

  function windows(x,y,w,d,zs,bays,sideBays,tint) {
    return zs.flatMap((z,level)=>signs.flatMap(s=>[
      ...bays.map((dx,i)=>box(x+dx,y+s*(d+.35),z,1.2,.58,1.2,(i+level)%6===0?"steel":tint)),
      ...sideBays.map((dy,i)=>box(x+s*(w+.35),y+dy,z,.58,1.2,1.2,(i+level)%6===0?"steel":tint)),
    ]));
  }
  function wrigleyWing(x,depth,w,d,h,southWing) {
    const front = depth+d;
    const facade = [
      box(x,depth,1,w+.5,d+.4,1.1,"ash"),
      box(x,depth,h/2,w,d,h/2,"iv"),
      ...[6.4,9.5,h-4,h-.4].map((z,i)=>box(x,depth,z,w+.63,d+.55,.68,i===3?"foam":"iv")),
      ...windows(x,depth,w,d,steps(Math.ceil((h-11.5)/3.6),11.5,3.6),steps(5,-8.4,4.2),steps(5,-9,4.5),"deep"),
      ...[-w+1,w-1].flatMap(dx=>[
        box(x+dx,front+.56,5,.66,.66,4.6,"foam"),
        box(x+dx,front+.52,23.15,.54,.62,13.33,"iv"),
      ]),
      ...[-9,-5,5,9].flatMap(dx=>[
        box(x+dx,front+.47,3.38,1.25,.68,1.95,"ink"),
        box(x+dx,front+.97,3.05,.51,.61,1.43,"tea"),
        box(x+dx,front+.65,5.56,1.36,.61,.5,"foam"),
      ]),
      ...signs.flatMap(s=>steps(5,-10,5).map(dy=>box(x+s*(w+.48),depth+dy,3.61,.72,1.51,2.21,"deep"))),
      box(x,front+.45,3,3.05,.66,2.81,"deep"),
      oval(x,front+.54,5.59,3.02,.73,2.65,"deep"),
      ...signs.flatMap(s=>[
        box(x+s*3.12,front+1.03,3.25,.52,.67,2.92,"foam"),
        ...steps(3,.28,.39).map(a=>rod(
          x+s*Math.cos(a)*3.4,front+1.07,5.2+Math.sin(a)*3.2,
          x+s*Math.cos(a+.39)*3.4,front+1.07,5.2+Math.sin(a+.39)*3.2,.58,"foam")),
        box(x+s*1.48,front+1.08,1.72,.46,.56,1.52,"gold"),
      ]),
      box(x,front+1.02,4.42,2.81,.55,.55,"tea"),
      ...[-w+1.2,-6,6,w-1.2].flatMap(dx=>[
        box(x+dx,front-.9,h+.73,.66,1.15,.85,"foam"),
        oval(x+dx,front-.9,h+2.04,.68,.72,1.03,"iv"),
      ]),
      box(x,depth,h+.37,w-2,d-2,.53,"ash"),
    ];
    if (southWing) return facade;
    return facade.concat([
      box(x,depth,h+2.5,8.9,7.8,2,"iv"),
      box(x,depth,h+4.62,9.5,8,.61,"foam"),
      box(x,depth,h+6.65,5.53,5.57,2,"iv"),
      ...windows(x,depth,5.53,5.57,[h+6.68],[-2.35,2.35],[-2.35,2.35],"deep"),
      box(x,depth,h+8.71,6.15,6.2,.62,"foam"),
      ...signs.flatMap(s=>signs.map(t=>oval(x+s*4.6,depth+t*5,h+9.36,.94,.95,1.41,"iv"))),
      oval(x,depth,h+10.65,2.32,2.26,1.9,"iv"),
      rod(x,depth,h+11.45,x,depth,h+14.2,.58,"iv"),
    ]);
  }

  const clockX = -20, clockY = -13, clockZ = 49;
  const dial = (turn,side) => {
    const offsets=steps(13,-6,1), tiles=[];
    for (const x of offsets) for (const z of offsets) {
      const radius=Math.hypot(x,z);
      if (radius>6.45) continue;
      const tick=(x===0 || z===0) && radius===5;
      const hour=x<=0 && x>=-4 && Math.abs(z-Math.round(-x*.28))<=1;
      const minute=z>=0 && z<=4 && Math.abs(x-Math.round(z*.57))<=1;
      const hand=hour || minute;
      const mat=radius>5.45 ? "deep" : tick || hand ? "ink" : "iv";
      const normal=hand ? 9.51 : 9.01;
      const [a,b]=turn ? [clockX+side*normal,clockY+x] : [clockX+x,clockY+side*normal];
      tiles.push(box(a,b,clockZ+z,turn ? 1.48 : .54,turn ? .54 : 1.48,.53,mat,0));
    }
    return tiles;
  };
  const fort = [
    ...wrigleyWing(-21,-12,11.5,10.5,32,true),
    ...wrigleyWing(20,-11.5,12.4,10.05,29,false),
    box(-1,-6.9,22.8,10.28,2.45,1.85,"ash"),
    box(-1,-6.9,25.04,10.55,2.67,.57,"iv"),
    box(-1,-6.9,20.77,10.53,2.71,.71,"iv"),
    ...steps(5,-7.2,3.1).flatMap(x=>signs.map(s=>box(x,-6.9+s*2.62,22.96,.89,.56,1.06,"deep"))),
    box(0,-2.38,8.65,9.41,1.15,1.32,"ash"),
    box(0,-2.34,10.29,10.1,1.4,.56,"iv"),
    box(0,-10.6,.28,5.13,5.77,.54,"ash"),
    ...[-7.74,7.74].map(x=>box(x,-2.49,4.08,.72,1.01,4.03,"iv")),
    ...signs.flatMap(s=>[
      box(s*5.45,-2.59,3.51,.72,1.12,3.52,"iv"),
      box(s*5.64,-1.99,.56,.88,.85,.62,"ash"),
      ...steps(4,0,Math.PI/8).map(a=>rod(
        s*Math.cos(a)*5.39,-1.54,3.55+Math.sin(a)*4.07,
        s*Math.cos(a+Math.PI/8)*5.39,-1.54,3.55+Math.sin(a+Math.PI/8)*4.07,.74,"iv")),
    ]),
    box(clockX,clockY,38.23,7.39,7.31,6.75,"iv"),
    ...windows(clockX,clockY,7.39,7.31,[34.8,38.35,41.9],[-4.3,0,4.3],[-4.3,0,4.3],"deep"),
    box(clockX,clockY,43.2,8.43,8.39,.65,"iv"),
    box(clockX,clockY,48.43,7.84,7.83,5.21,"iv"),
    ...signs.flatMap(s=>[...dial(false,s),...dial(true,s)]),
    box(clockX,clockY,53.99,8.81,8.69,.72,"iv"),
    box(clockX,clockY,56.08,6.48,6.34,1.83,"iv"),
    ...signs.flatMap(s=>[-3,0,3].flatMap(a=>[
      box(clockX+a,clockY+s*6.42,56.15,.72,.57,1.23,"deep"),
      box(clockX+s*6.58,clockY+a,56.15,.57,.72,1.23,"deep"),
    ])),
    box(clockX,clockY,58.31,7.02,6.95,.55,"foam"),
    ...signs.flatMap(s=>signs.map(t=>oval(clockX+s*5.55,clockY+t*5.49,59.17,.91,.92,1.48,"iv"))),
    oval(clockX,clockY,59.74,3.57,3.56,1.67,"iv"),
    rod(clockX,clockY,60.14,clockX,clockY,62.3,.63,"foam"),
  ];

  function masonry(w,d,h,bays,wall,trim,tint) {
    const columns=steps(bays,-w+3.5,(2*w-7)/(bays-1));
    const rows=steps(Math.floor((h-8)/4.5),9.6,4.5);
    return [
      box(0,0,1.05,w+.72,d+.65,1.08,"ash"),
      box(0,0,h/2,w,d,h/2,wall),
      ...[6.7,h-1,h+1.1].map(z=>box(0,0,z,w+.76,d+.72,.68,trim)),
      ...windows(0,0,w,d,rows,columns,steps(4,-d+2.9,(2*d-5.8)/3),tint),
      ...columns.flatMap((x,i)=>[
        box(x,d+.6,3.25,1.78,.74,2.51,"deep"),
        box(x,d+1,1.09,1.82,.51,.59,"steel"),
        box(x,d+1.16,5.53,2.2,1.21,.55,i%3===1?trim:wall),
      ]),
      box(-w*.3,-d*.24,h+1,w*.33,d*.38,2.38,"slate"),
      box(w*.42,d*.16,h+2,w*.19,d*.20,1.32,trim),
    ];
  }
  function glassTower(w,d,h,bays,glass,pier,crown) {
    const columns=steps(bays,-w+2.3,(2*w-4.6)/(bays-1));
    const returns=steps(5,-d+1.81,(2*d-3.62)/4);
    return [
      box(0,0,2.1,w+.66,d+.66,2.12,"steel"),
      box(0,0,h/2+2,w,d,h/2-2,glass,1.12),
      ...signs.flatMap(s=>[
        ...columns.map((x,i)=>box(x,s*(d+.31),h/2+2,i%3?.51:.76,.58,h/2-2,pier)),
        ...returns.map(y=>box(s*(w+.34),y,h/2+2,.58,.57,h/2-2,pier)),
        ...steps(Math.floor(h/4),5.4,4).flatMap((z,i)=>[
          box(0,s*(d+.33),z,w,.57,.51,i%3===2?"steel":pier),
          box(s*(w+.37),0,z,.61,d,.55,i%3===2?"steel":pier),
        ]),
      ]),
      box(0,0,h+.48,w+.6,d+.6,.77,pier,.8),
      box(-w*.09,-d*.18,h+2.43,w*.64,d*.56,2.33,crown),
      box(-w*.09,-d*.18,h+4.94,w*.69,d*.6,.55,pier),
    ];
  }
  const tribune = [
    ...masonry(18.2,14,39,6,"ash","iv","deep"),
    box(0,0,43.1,16.14,11.87,4.4,"ash"),
    box(0,0,47.5,16.85,12.66,.72,"iv"),
    box(0,0,51.8,9.23,7.87,5.4,"ash"),
    ...windows(0,0,9.23,7.87,[50.25,54.7],[-5,0,5],[-4.1,0,4.1],"deep"),
    box(0,0,56.9,9.83,8.51,.61,"iv"),
    ...signs.flatMap(s=>signs.flatMap(t=>[
      rod(s*15.93,t*11.8,47.5,s*8.35,t*7.07,56.21,1.15,"iv"),
      box(s*16.04,t*11.82,49.45,1.36,1.43,2.16,"ash"),
      oval(s*16.06,t*11.87,52.27,1.09,1.01,1.89,"iv"),
      box(s*8.52,t*7.58,56,1.04,1.08,3.55,"iv"),
      oval(s*8.52,t*7.58,59.35,.94,1.02,2.24,"foam"),
    ])),
    ...signs.flatMap(s=>[-4,0,4].map(x=>box(x,s*7.57,58.22,.71,.74,1.32,"iv"))),
    box(0,0,57.1,7.9,6.55,1.08,"slate"),
    rod(1.4,-1,58.2,1.4,-1,62,.67,"iv"),
  ];

  const pavilion = [
    box(0,0,.58,24.1,17.6,.61,"ash",.65),
    box(0,-9.9,6.05,22.18,5.65,5.68,"slate",.65),
    box(0,-6.5,7.8,18.19,2.5,3.17,"deep"),
    box(0,12.6,1.3,21.52,2.02,.66,"tan"),
    ...[-13.5,13.5].flatMap(x=>[-7.5,9.5].map(y=>box(x,y,6.3,1,1.04,6.12,"iv"))),
    ...[-11,0,11].flatMap(x=>[
      box(x,7.78,1.63,2.71,1.41,.53,"tan"),
      box(x,7.79,.68,.64,.67,.62,"slate"),
    ]),
    ...signs.flatMap(s=>[
      box(s*22.49,-.31,.83,.56,16.36,.55,"steel"),
      ...[-14,-6,2,10].flatMap((y,i)=>[
        box(s*22.58,y,6.51,.57,.55,5.54,"steel"),
        box(s*22.76,y+1.34,9.21,.55,2.23,2.28,i%2 ? "sky" : "ice"),
      ]),
    ]),
    ...[-19,-12.5,-6,6,12.5,19].flatMap((x,i)=>[
      box(x,16.46,6.21,.57,.57,5.5,"steel"),
      box(x+1.06,16.53,8.9,1.17,.54,2.13,i%2 ? "steel" : "ice"),
      box(x+1.75,16.58,10.53,1.85,.54,.75,i%2 ? "sky" : "steel"),
    ]),
    box(0,16.5,11.61,22.78,.6,.56,"steel"),
    box(0,16.09,.73,22.4,.6,.55,"steel"),
    ...[-2.7,2.7].map(x=>box(x,16.8,2.83,.54,.61,2.3,"steel")),
    box(0,0,12.36,25.93,18.73,.73,"slate",1.43),
    box(0,0,13.08,25.9,18.66,.56,"steel",1.38),
    box(0,-.48,13.65,25.04,17.4,.57,"ash",1.36),
    box(0,17.72,12.0,24.27,.65,.51,"tan"),
  ];

  // 二つの橋台に支えられる二葉。中央で上下の床版がそろう。
  const leaf = [
    box(0,0,19.4,32.4,26.15,.74,"slate"),
    box(0,0,18.03,32.4,28.1,.86,"wood"),
    box(0,0,9,32.4,26.5,.76,"deep"),
    ...signs.flatMap(s=>[
      box(0,s*29.5,19.42,32.4,3.52,.73,"steel"),
      box(0,s*26.36,19.97,32.4,.65,.54,"ash"),
      box(0,s*28.78,8.96,32.4,2.49,.93,"wood"),
      box(0,s*32.86,18.38,32.4,.91,.73,"wood"),
      box(0,s*32.9,23.04,32.37,.57,.64,"wood"),
      box(0,s*32.86,21.51,32.38,.55,.55,"wood"),
      ...steps(12,-30.5,5.55).map(x=>box(x,s*32.85,21.05,.56,.58,2.02,"wood")),
      ...steps(6,-32.4,10.8).flatMap((x,i)=>[
        rod(x,s*29.17,8.12+i*.14,x+10.8,s*29.17,17.86,1.14,"wood"),
        rod(x,s*29.23,7.94+i*.14,x,s*29.23,18.34,.74,"wood"),
        box(x+1.25,s*29.04,9.53,.79,.61,.72,"wood"),
      ]),
      rod(-32.5,s*29.51,6.47,0,s*29.51,8.03,1.15,"wood"),
      rod(0,s*29.51,8.03,32.5,s*29.51,8.92,1.15,"wood"),
      ...steps(5,-28,13).map(x=>box(x,s*13.2,20.01,3,.62,.52,"iv")),
    ]),
    ...steps(5,-26,13).map(x=>box(x,0,20,2.65,.71,.52,"gold")),
    box(32.04,0,20.14,.67,26.6,.42,"deep"),
  ];
  const bridgehouse = [
    box(0,0,1.12,10.64,9.64,1.17,"ash"),
    box(0,0,7.11,8.45,7.82,6.22,"tan"),
    ...[2.05,4.62,11.55].map(z=>box(0,0,z,9.21,8.24,.64,"ash")),
    box(0,0,15.44,7.72,7.12,4.47,"tan"),
    box(0,0,13.45,8.01,7.56,.77,"iv"),
    ...signs.flatMap(s=>[
      box(0,s*8.08,7.63,5.47,.59,2.52,"iv"),
      oval(0,s*8.49,8.22,2.29,.64,1.83,"ash"),
      oval(0,s*8.94,8.29,1.37,.61,1.08,"slate"),
      box(s*8.27,0,3.93,.57,2.42,2.81,"deep"),
      oval(s*8.37,0,6.16,.55,2.53,2.64,"deep"),
      ...[-3.8,0,3.8].flatMap((a,i)=>[
        box(a,s*7.36,17.94,1.11,.63,1.49,"deep"),
        box(s*7.9,a,17.94,.58,1.05,1.51,"deep"),
        ...(i===1 ? [] : [oval(a,s*8.55,7.54,1,.63,1.49,"ash")]),
      ]),
    ]),
    box(0,0,20.03,8.89,8.14,.68,"iv"),
    ...steps(5,0,1).map(i=>box(0,0,21+i*.87,7.8-i*1.27,7.07-i*1.12,.61,i%2 ? "steel" : "slate",.43)),
    oval(0,0,25.69,1.51,1.47,1.37,"iv"),
  ];
  const rail = [
    box(0,0,.55,8.2,.8,.61,"ash"),
    ...[-7.5,0,7.5].map(x=>box(x,0,2.4,.61,.62,2.08,"deep")),
    box(0,0,4.77,8.3,.64,.56,"slate"),
    box(0,0,2.38,8.23,.57,.55,"deep"),
    rod(-7.32,0,2.4,-.15,0,4.5,.53,"slate"),
    rod(.15,0,4.5,7.32,0,2.4,.53,"slate"),
  ];
  const lamp = [
    box(0,0,.72,1.35,1.35,.73,"ash"),
    rod(0,0,.5,0,0,13.8,.63,"deep"),
    rod(0,0,13.2,0,3.08,14.4,.58,"slate"),
    oval(0,3.09,14.55,.96,1.1,1.11,"foam"),
    box(0,3.1,15.4,1.15,1.18,.48,"deep"),
  ];
  const tree = [
    rod(0,0,0,.3,0,13,.98,"tea"),
    rod(0,0,5,-3,1,12,.76,"tea"),
    oval(-2.7,1.1,14.2,5.37,5.3,5.3,"moss"),
    oval(2.9,-2.2,15.2,4.73,4.95,5.8,"moss"),
    oval(.4,2.7,17.2,5.03,4.48,4.62,"moss"),
    oval(-3.24,1.41,17.82,3.53,3.17,3.38,"lime"),
    oval(3.25,-1.88,18.46,3.05,3.55,3.67,"lime"),
  ];
  const planter = [
    box(0,0,1.14,8.5,4.6,1.14,"ash"),
    box(0,0,2.31,8.66,4.71,.56,"iv"),
    box(0,0,2.8,7.66,3.68,.52,"moss"),
    ...[-5.11,0,5.06].map((x,i)=>oval(x,.34*(i%2),3.78,2.44,2.69,1.62,i%2?"lime":"moss")),
  ];
  const bench = [
    ...signs.map(s=>box(s*3.5,0,1.06,.77,1.68,1.08,"slate")),
    box(0,0,2.34,5.19,1.55,.61,"wood"),
    box(0,-1.43,3.25,5.2,.62,.75,"tan"),
  ];
  const kiosk = [
    box(0,0,3.65,9.3,5.37,3.67,"tan"),
    box(0,0,7.68,9.86,5.94,.76,"slate"),
    box(0,5.45,4.26,7.12,.71,1.81,"deep"),
    ...[-5,-1.7,1.7,5].map(x=>box(x,5.98,4.17,.56,.57,1.66,"steel")),
    box(0,6.72,6.58,9.71,2.2,.65,"tea"),
    box(0,6.03,2.37,7.45,.72,.58,"wood"),
  ];
  const cafe = [
    ...masonry(20.5,11,14,6,"tea","tan","deep"),
    box(0,12.28,5.94,20.27,3.69,.62,"slate"),
    ...[-16.2,-8.1,0,8.1,16.2].map(x=>box(x,15.03,5.13,3.31,1.8,.62,"iv",.24)),
    ...[-14.75,-4.7,4.7,14.75].map(x=>box(x,11.95,2.67,3.73,.61,2.02,"deep")),
    ...[-13.3,-3.2,6.2,17].map(x=>box(x,12.59,2.67,1.18,.62,1.61,"steel")),
  ];
  const hotel = [
    ...masonry(26.6,16.5,25,8,"tan","iv","deep"),
    box(-7,-2,36.48,16,12.55,12.11,"ash"),
    ...windows(-7,-2,16,12.55,steps(5,28.55,4.15),steps(6,-12,4.8),[-8,-2.6,2.6,8],"deep"),
    box(-7,-2,48.75,16.64,13.11,.78,"iv"),
    box(-7,-2,51.85,13.76,10.41,2.56,"ash"),
    box(-7,-2,54.69,14.24,10.73,.63,"slate"),
    box(1,17.96,5.48,8.43,3.72,.57,"wood"),
    ...[-6,8].map(x=>box(x,20.37,2.43,.58,.56,2.6,"deep")),
  ];
  const table = [
    box(0,0,.52,1.61,1.61,.57,"ash"),
    box(0,0,2.02,.61,.64,1.53,"slate"),
    oval(0,0,3.46,2.51,2.51,.63,"tan"),
    ...signs.flatMap(s=>[
      box(s*3.69,0,1.66,.86,1.17,.57,"wood"),
      box(s*4.18,0,2.62,.55,1.17,.87,"slate"),
    ]),
  ];

  const northShore = [[-1300,191],[-840,198],[-520,220],[-265,261],[-53,304],[125,337],
    [173,350],[320,350],[362,375],[413,423],[509,431],[575,436],[773,454],[1030,482],[1390,498],[1870,520]];
  const southShore = [[-1300,402],[-840,418],[-520,435],[-265,476],[-53,515],[125,549],
    [173,570],[320,570],[528,601],[744,627],[1030,666],[1390,705],[1870,724]];
  const offset = (points,south) => points.map(([e,s])=>[e,s+south]);
  const strip = (bank,a,b) => offset(bank,a).concat(offset(bank,b).reverse());
  function shoreAt(bank,e) {
    const i=bank.findIndex(([x])=>x>=e);
    const [a,s]=bank[i-1], [b,t]=bank[i];
    return s+(t-s)*(e-a)/(b-a);
  }
  function waterfront(bank,from,to,gap) {
    return offset([[from,shoreAt(bank,from)],...bank.filter(([e])=>e>from && e<to),[to,shoreAt(bank,to)]],gap);
  }
  const michigan = 245, northLanding = 350, southLanding = 570;
  const wacker = offset(southShore,100);
  const eastWestRoads = [
    [[-1230,-128],[-445,-128],[-260,-130],[-133,-128],[144,-128]],
    [[-1200,-390],[72,-390],[245,-390],[490,-390],[760,-390],[1540,-390]],
    [[319,-205],[581,-205],[843,-205],[1118,-205],[1640,-205]],
    [[946,155],[1102,164],[1520,206]],
  ];
  const sideRoads = [[[148,-840],[148,-416],[147,-210]],[[677,-830],[677,-420],[677,-305]],
    [[944,-395],[944,-223],[944,133]],[[996,173],[996,301],[1018,434]]];
  const street = path => [line("curbPaving",path,39),line("walkPaving",path,32),line("asphalt",path,21)];
  const crossing = s => steps(9,208,8.4).map(e=>area("crossing",rect(e,s-6,e+4.8,s+6),court,1.2));
  const courtBands = (west,east,north,south) => [
    ...steps(5,north,(south-north)/4).map(s=>line("plazaJoint",[[west,s],[east,s]],2.95)),
    ...steps(4,west,(east-west)/3).map(e=>line("plazaJoint",[[e,north],[e,south]],2.95)),
  ];
  function stairs(w,e,top,bottom,landing) {
    const direction=Math.sign(bottom-top);
    const treads=steps(6,1,1).map(i=>{
      const tread=top+(bottom-top)*i/6;
      const level=court-i*3.5;
      const riser=area(i%2 ? "stepPaving" : "terracePaving",
        rect(w,Math.min(tread,landing),e,Math.max(tread,landing)),level,.8);
      const lip=tread+2.4*direction;
      return {riser,nose:line("nosePaving",[[w+2,lip],[e-2,lip]],2.35,level,1)};
    });
    return [...treads.map(t=>t.riser),...treads.map(t=>t.nose)];
  }
  const colors = {
    ground:"#92918a", sky:"#b3bbb4", rock:"#a79b8d",
    water:"#487f80", river:"#40787b", bridgeWater:"#386c70",
    walkPaving:"#b1a89a", curbPaving:"#c8beab", plazaPaving:"#c4bcaa",
    granitePaving:"#b8b3a9", plazaJoint:"#9e9890", courtPaving:"#c7b9a6",
    courtBorder:"#b3a38e", squarePaving:"#bcb19f", brickPaving:"#a9826d",
    asphalt:"#555b60", crossingPaving:"#a89d8d", crossing:"#e4d3b6", divider:"#cbbc8e",
    copingPaving:"#c2b7a5", wallPaving:"#ab9d8c", terracePaving:"#a99e8e",
    stepPaving:"#b8aa96", nosePaving:"#d6c8b5", walkBrick:"#a88874", seatPaving:"#9e927e", plantBeds:"#7c8062",
  };

  registerRegionalField({
    country:"usa",id:17,key:"illinois",place:"イリノイ州",name:"シカゴ川と白い時計塔",
    site:"シカゴ、リグレー・ビルからパイオニア・コートとデュセーブル橋",
    landmark:"リグレー・ビル",
    description:"白いテラコッタの双棟を渡り廊下が結び、川寄りの南棟に時計塔が立つ。戦場ではミシガン通りをまたぐ石舗装で、双棟の広場とパイオニア・コートをつないだ。ガラス張りの建物の両脇から階段で川辺に下りられる。デュセーブル橋の赤褐色の鋼桁が、南岸の遊歩道とワッカー・ドライブのそばまで延びる。",
    sources:[
      ["シカゴ建築センター｜リグレー・ビルの双棟と外装","https://www.architecture.org/online-resources/buildings-of-chicago/wrigley-building"],
      ["Goettsch Partners｜広場と玄関の改修写真","https://www.gpchicago.com/architecture/wrigley-building/"],
      ["シカゴ市｜パイオニア・コートと川岸の配置図","https://gisapps.chicago.gov/gisimages/zoning_pds/PD368.pdf#page=159"],
      ["シカゴ建築センター｜デュセーブル橋の二層の車道","https://www.architecture.org/online-resources/buildings-of-chicago/michigan-avenue-bridge-dusable-bridge"],
      ["橋楼博物館｜閉じた橋と橋楼","https://www.bridgehousemuseum.org/about-the-bridge"],
      ["Apple｜川へ下る御影石の階段とガラス張りの外観","https://www.apple.com/newsroom/2017/10/apple-michigan-avenue-opens-tomorrow-on-chicagos-riverfront/"],
      ["シカゴ建築センター｜トリビューン・タワーの石造の上部","https://www.architecture.org/online-resources/buildings-of-chicago/tribune-tower/"],
      ["サイト・デザイン・グループ｜パイオニア・コートの広場と歩道","https://www.site-design.com/case-study/tribune-tower-pioneer-court"],
      ["シカゴ市｜南岸のリバーウォークとワッカー・ドライブ","https://www.chicago.gov/city/en/sites/chicagoriverwalk/home/site-history.html"],
    ],
    fortScale:1.86,fort,
    finishFort(canvas,depth) {
      // 共通の主線と外装を保ち、アーケードにかかる半透明の影を除く。
      if (!depth) return;
      const sprite=canvas.getContext("2d");
      const pixels=sprite.getImageData(0,0,canvas.width,canvas.height);
      for (let i=0;i<depth.length;i++) {
        if (!Number.isFinite(depth[i])) pixels.data[i*4+3]=0;
      }
      sprite.putImageData(pixels,0,0);
    },
    build(art,kit) {
      const field=buildJapanField(art,kit,this);
      let fortFrame;
      field.drawEnemyFort=(ctx,x,y,scale)=>{
        if (!fortFrame) {
          const volume=kit.renderer.sculpt(this.fort.join(";"));
          const canvas=document.createElement("canvas");
          const depth=kit.renderer.drawStack(canvas,volume,art.camera.heading,{depth:true});
          this.finishFort(canvas,depth);
          fortFrame={canvas,originX:volume.frameHalf,originY:volume.floor};
        }
        const {canvas,originX,originY}=fortFrame;
        const size=scale*this.fortScale;
        ctx.drawImage(canvas,Math.round(x-originX*size),Math.round(y-originY*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return field;
    },
    terrain:{
      type:"town",base:"land",path:"stone",colors,
      walkableMaterials:["ground","walkPaving","curbPaving","plazaPaving","granitePaving","plazaJoint","courtPaving",
        "courtBorder","squarePaving","brickPaving","crossingPaving","crossing","copingPaving"],
      features:[
        area("walkPaving",rect(-1280,-1050,1820,1200)),
        area("courtPaving",[[-160,-189],[165,-174],[181,268],[146,301],[-100,278],[-195,189]]),
        area("plazaPaving",rect(308,-201,864,295)),
        area("squarePaving",[[851,-172],[1100,-160],[1302,-105],[1296,274],[1021,352],[864,298]]),
        ...eastWestRoads.flatMap(street),
        ...sideRoads.flatMap(street),
        area("granitePaving",rect(-78,-176,174,231)),
        ...courtBands(-63,166,-154,198),
        area("courtPaving",rect(-39,-82,171,79)),
        line("plazaJoint",[[-79,-80],[168,-80]],3.5),
        line("plazaJoint",[[-79,81],[168,81]],3.5),
        area("granitePaving",rect(317,-172,837,266)),
        ...courtBands(331,818,-154,247),
        area("courtPaving",rect(328,-86,827,106)),
        line("courtBorder",[[327,-88],[827,-88]],4),
        line("courtBorder",[[327,109],[827,109]],4),
        area("brickPaving",rect(338,-196,672,-175)),
        area("brickPaving",rect(641,220,838,267)),
        area("courtBorder",rect(359,-162,817,-140)),
        area("plantBeds",rect(471,-163,621,-144),court),
        area("plantBeds",rect(710,-165,789,-141),court),
        area("water",strip(northShore,0,415),0,3),
        area("river",northShore.concat([...southShore].reverse()),0,3),
        area("walkPaving",offset(southShore,0).concat(offset(southShore,732).reverse())),
        area("bridgeWater",rect(180,northLanding,310,southLanding),0,6),
        area("walkBrick",strip(northShore,-26,1),riverwalk,2.8),
        area("copingPaving",strip(northShore,-4,2),riverwalk,1.9),
        area("terracePaving",strip(southShore,-1,48),riverwalk,2.8),
        area("copingPaving",strip(southShore,-2,5),riverwalk,1.9),
        area("walkBrick",strip(southShore,9,24),riverwalk),
        area("copingPaving",strip(southShore,24,28),riverwalk,1.55),
        area("wallPaving",strip(southShore,48,58),court,2.8),
        ...street(wacker),
        line("divider",wacker,1.85,court,1.4),
        area("seatPaving",[[-257,506],[-189,518],[-157,538],[-225,523]],riverwalk,.9),
        area("seatPaving",[[-119,538],[-49,549],[-36,553],[-54,568],[-123,553]],riverwalk,.9),
        area("granitePaving",[[349,343],[400,343],[406,391],[393,397],[349,371]],riverwalk,.8),
        area("granitePaving",rect(403,329,536,421),riverwalk,.8),
        area("granitePaving",[[532,379],[585,379],[593,421],[532,419]],riverwalk,.8),
        ...stairs(351,393,280,345,369),
        ...stairs(538,581,304,382,414),
        area("granitePaving",[[348,354],[396,354],[396,381],[351,375]],riverwalk,.65),
        ...stairs(-7,32,618,548,537),
        ...stairs(354,393,655,596,584),
        ...stairs(660,696,688,638,628),
        line("walkBrick",[[116,569],[139,565],[163,551],[320,549],[355,554],[381,567],[405,596]],6.8,7,1.15),
        line("terracePaving",[[112,570],[129,568]],6.9,riverwalk,1.2),
        line("terracePaving",[[132,567],[146,561]],6.5,10.5,1.2),
        line("terracePaving",[[391,582],[401,592]],6.5,10.5,1.2),
        line("terracePaving",[[401,592],[412,602]],7,riverwalk,1.2),
        area("wallPaving",rect(154,313,335,northLanding+9),court,.9),
        area("wallPaving",rect(154,southLanding-9,335,607),court,.9),
        area("curbPaving",rect(181,-1180,309,northLanding+9),court,.8),
        area("curbPaving",rect(181,southLanding-9,309,1200),court,.8),
        area("asphalt",rect(197,-1180,293,northLanding+9),court,.8),
        area("asphalt",rect(197,southLanding-9,293,1200),court,.8),
        area("crossingPaving",rect(196,-169,294,263),court,.9),
        area("granitePaving",rect(180,-134,309,-91),court,1.2),
        area("courtPaving",rect(168,-82,328,81),court,1.2),
        area("granitePaving",rect(180,135,309,209),court,1.2),
        line("courtBorder",[[170,-84],[329,-84]],2.7),
        line("courtBorder",[[170,83],[329,83]],2.7),
        line("plazaJoint",[[201,-147],[201,238]],2.9),
        line("plazaJoint",[[289,-147],[289,238]],2.9),
        line("copingPaving",[[198,-166],[292,-166]],2.6),
        line("copingPaving",[[198,259],[292,259]],2.6),
        ...[-155,248].flatMap(crossing),
        ...[-325,-285,-245,-204,278,306,325,606,643,693,733,773,818].map(s=>
          area("divider",rect(michigan-1.6,s,michigan+1.6,s+10),court,1.25)),
        ...[201,289].flatMap(e=>[-309,-273,-237,280,305,325,602,645,689,735].map(s=>
          area("crossing",rect(e-1.37,s,e+1.37,s+10),court,1.2))),
        ...[624,654,686].flatMap(s=>steps(5,161,4.2).map(e=>
          area("crossing",rect(e,s-2,e+2.2,s+2),court,1.1))),
      ],
    },
    props:[
      place("デュセーブル橋の閉じた二枚の鋼桁",leaf,[[michigan,405,1.75,southYaw],[michigan,515,1.75,southYaw+180]]),
      place("四隅の石造橋楼",bridgehouse,[[173,336,1.34,southYaw],[317,336,1.34,southYaw],
        [173,583,1.42,southYaw+180],[317,583,1.42,southYaw+180]]),
      place("パイオニア・コートの川辺のパビリオン",pavilion,[[469,375,2.09]]),
      place("パイオニア・コート北のトリビューン・タワー",tribune,[[418,-258,1.56]]),
      place("トリビューン旧印刷棟と石造の店舗",masonry(26,15.6,34,9,"ash","iv","slate"),
        [[516,-272,1.62],[734,-263,1.58]]),
      place("ミシガン通りの石造オフィスとホテル",masonry(24.3,17,41,8,"tan","iv","deep"),
        [[-244,-204,1.65],[-112,-238,1.51],[55,-257,1.62],[83,-334,1.52,eastYaw+180],
          [824,-272,1.53],[894,-295,1.4,southYaw],[1022,-294,1.54]]),
      place("裏通りの煉瓦造の中層棟",masonry(20,13,35,7,"tea","wood","deep"),
        [[-296,30,1.79],[-201,-34,1.64],[-302,-313,1.61],[-203,-337,1.65],
          [349,-326,1.5,southYaw],[615,-451,1.58],[980,-459,1.76]]),
      place("北側街区の軒庇のある低い店舗",masonry(13.8,11,20,5,"clay","tan","slate"),
        [[-219,-82,1.54],[-169,-180,1.5],[97,-201,1.56],[1086,-250,1.64],
          [1150,-252,1.68],[1233,-248,1.74]]),
      place("街区の角と印刷棟沿いのカフェ",cafe,[[-79,-178,1.51],[596,-251,1.34],
        [663,-251,1.43]]),
      place("北岸の縦桟が見えるガラス棟",glassTower(23.2,16.2,52,9,"sky","steel","deep"),
        [[-256,140,1.68],[-339,-70,1.57],[-9,-335,1.63],[535,-503,1.88],[807,-460,1.82],
          [1098,-450,1.92],[1203,-330,1.95],[1232,321,2.01]]),
      place("パイオニア・コート東の格子状の高層棟",glassTower(25,19.4,53,10,"deep","steel","slate"),
        [[1104,402,2.09],[1159,-135,1.62],[1350,-52,1.9]]),
      place("ワッカー・ドライブ南側の段状のホテル",hotel,
        [[-108,677,1.55,eastYaw+180],[559,803,1.65,eastYaw+180]]),
      place("南の街区の低層商店",cafe,
        [[-37,687,1.51,eastYaw+180],[115,735,1.59,eastYaw+180],[407,762,1.45,eastYaw+180],
          [477,777,1.48,eastYaw+180],[677,777,1.47,eastYaw+180]]),
      place("南の街区の中層ビル",masonry(21.5,13.2,29,7,"tea","iv","slate"),
        [[35,701,1.58,eastYaw+180],[760,829,1.59,eastYaw+180],[947,857,1.79,eastYaw+180]]),
      place("ワッカー・ドライブのガラス張りのビル",glassTower(24,15.8,49,9,"sea","steel","deep"),
        [[-219,671,1.65,eastYaw+180],[670,838,1.82,eastYaw+180],[845,854,1.91,eastYaw+180]]),
      place("南岸遊歩道の売店",kiosk,[-168,-89,478,568].map(e=>[e,shoreAt(southShore,e)+26,1.34,eastYaw+180])),
      place("川を望む屋外テーブル",table,[[-206,531,1.32],[-191,529,1.22],[-157,539,1.32],[-139,542,1.29],
        [427,617,1.3],[445,621,1.35],[505,631,1.39],[521,635,1.36],[540,633,1.4],
        [631,652,1.28],[649,656,1.27],[668,661,1.32],[689,663,1.25],
        [624,408,1.26],[641,410,1.3],[658,412,1.29]]),
      run("北岸遊歩道の鉄柵",rail,16.6,[
        waterfront(northShore,-1070,146,-7),waterfront(northShore,343,1420,-6),
      ]),
      run("南岸遊歩道の鉄柵",rail,16.6,[
        waterfront(southShore,-1070,109,6.5),waterfront(southShore,413,1420,6.5),
      ]),
      place("広場の花壇と街路の低い植え込み",planter,[[474,-155,1.5],[515,-155,1.53],[560,-155,1.55],
        [607,-153,1.56],[714,-153,1.55],[758,-151,1.49],[800,-151,1.62],[954,-221,1.5],
        [-123,217,1.35],[-136,246,1.36],[-189,199,1.41],[915,354,1.45],[989,365,1.42],
        [1036,300,1.42],[1082,326,1.49],[473,630,1.39],[515,643,1.4],[619,656,1.44],
        [413,303,1.45],[512,312,1.49],[689,418,1.43],[782,423,1.38]]),
      place("通りの並木と広場の木陰",tree,[[475,-158,1.66],[557,-158,1.47],[608,-151,1.56],
        [712,-151,1.5],[778,-157,1.67],[853,-232,1.44],[947,-230,1.37],[1005,-258,1.44],
        [-154,-124,1.48],[-219,-124,1.55],[-302,-122,1.58],[-134,245,1.34],[-181,218,1.39],
        [701,423,1.42],[764,426,1.53],[837,435,1.64],[897,442,1.43],[1044,331,1.36],
        [1096,348,1.48],[1258,392,1.63],[-182,551,1.43],[-106,559,1.32],
        [72,599,1.59],[466,636,1.37],[523,650,1.25],[607,665,1.37],[750,692,1.54]]),
      place("川沿いと広場の石台付き街灯",lamp,[[-220,255,1.2],[-143,270,1.27],[-64,294,1.34],
        [100,314,1.38],[145,321,1.31],[344,334,1.21],[416,408,1.23],[598,404,1.32],
        [669,413,1.35],[737,426,1.26],[804,433,1.29],[881,449,1.34],[979,460,1.38],
        [392,-196,1.4],[488,-197,1.34],[582,-193,1.41],[676,-194,1.31],[802,-200,1.46],
        [-237,520,1.29],[-72,547,1.41],[79,567,1.36],[140,580,1.41],[399,610,1.42],
        [450,617,1.47],[547,635,1.45],[627,643,1.35],[722,664,1.38],[832,678,1.38]]),
      place("遊歩道と街区の腰掛け",bench,[[-143,503,1.3,eastYaw+180],[-109,517,1.27,eastYaw+180],
        [82,566,1.39,eastYaw+180],[128,580,1.29,eastYaw+180],[452,615,1.38,eastYaw+180],
        [587,647,1.27,eastYaw+180],[650,653,1.43,eastYaw+180],[718,668,1.39,eastYaw+180],
        [466,-174,1.24],[544,-174,1.31],[623,-174,1.29],[754,-178,1.33],[956,424,1.36]]),
    ],
  });
})();
