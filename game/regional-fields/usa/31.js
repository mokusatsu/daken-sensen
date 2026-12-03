"use strict";

(() => {
  const heading = battleArt.camera.heading, radians = Math.PI / 180;
  const sin = Math.sin(heading * radians), cos = Math.cos(heading * radians);
  const [gate, ally] = battleArt.fieldLayout?.forts ?? [76, 925];
  const base = 35, fortScale = 2.29, entryX = 26;
  const field = ([u,v]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const visitorGround = ([x,y]) => field([gate+y*fortScale,(entryX-x)*fortScale]);
  const land = (material,points,edge=7) => ({shape:"area",material,points,edge,level:base});
  const line = (material,points,width,edge=5) => ({shape:"line",material,points:points.map(field),width,edge,level:base});
  const box = (x,y,z,w,d,h,color,round=.1) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${round} ${color}`;
  const rod = (x,y,z,a,b,c,r,color) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${color}`;
  const oval = (x,y,z,w,d,h,color) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${color}`;
  const span = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const blend = (a,b,t) => a+(b-a)*t;
  const unit = n => Math.max(0,Math.min(1,n));
  const soften = n => n*n*(3-2*n);

  // 峠に沿う測線ごとの崖錐の裾、壁の縁、段丘と頂部の高さ。
  const eagle = [
    [-600,497,679,12,0],[-210,428,641,10,0],[15,386,590,8,0],[189,358,516,5,0],
    [290,325,441,8,0],[352,287,394,19,0],[412,254,377,32,0],[466,232,358,44,0],
    [509,221,344,56,0],[553,213,321,73,3],[598,210,307,92,9],[634,210,299,104,20],
    [658,210,297,112,25],[684,211,300,110,28],[706,211,302,109,23],[742,211,311,106,14],
    [779,216,327,99,5],[823,227,345,89,0],[877,238,362,83,0],[936,243,383,83,3],
    [1004,271,407,88,7],[1090,293,445,92,8],[1280,327,486,98,9],[1660,361,521,107,9],
  ];
  // 硬い砂岩の主壁。斜めに折れる正面、壁の天端、その奥に残った頂を測線で結ぶ。
  const eagleFace = [
    [187,-204,0,0,46],[213,-174,12,0,47],[237,-158,36,0,49],[255,-146,59,2,53],
    [275,-139,96,3,56],[292,-137,111,6,60],[307,-135,115,11,59],[322,-134,124,23,54],
    [335,-133,125,22,53],[349,-133,117,8,54],[361,-132,116,5,56],[379,-131,120,16,59],
    [393,-130,118,9,60],[411,-129,112,12,61],[428,-131,113,4,58],[443,-136,110,3,57],
    [465,-150,99,2,53],[492,-166,79,0,51],[515,-187,49,0,49],[546,-208,18,0,47],[570,-230,0,0,44],
  ];
  const sentinel = [
    [-630,369,518,48,0],[-220,342,496,45,0],[75,355,518,33,0],[249,319,489,30,0],
    [341,295,422,42,0],[405,281,398,52,0],[457,274,394,60,0],[503,266,396,69,0],
    [558,256,410,70,0],[601,250,411,77,0],[629,252,415,79,0],[642,253,418,81,39],
    [664,253,419,82,43],[690,253,418,82,43],[714,254,418,81,43],[736,254,421,80,40],
    [747,256,428,77,0],[775,263,445,69,0],[821,276,458,60,0],[869,292,481,54,0],[923,322,496,46,0],
    [1009,350,554,35,0],[1180,391,613,34,0],[1660,471,653,40,0],
  ];

  function section(rows,u) {
    const right = rows.findIndex(row => row[0]>u);
    if (right<1) return rows[right<0?rows.length-1:0].slice(1);
    const left = rows[right-1], next = rows[right], fraction=(u-left[0])/(next[0]-left[0]);
    return left.slice(1).map((value,i)=>blend(value,next[i+1],fraction));
  }

  function eagleWall([front,table,cap,back],side,depth,seam) {
    const inset=front-depth+2.15*Math.sin(side*.067)+1.35*Math.sin(side*.14)-seam*6;
    if(inset<0) return 0;
    const wall=table*unit(inset/4);
    const summit=cap*soften(unit((inset-6)/18));
    return (wall+summit)*(1-soften(unit((inset-back)/46)));
  }

  function bluff(distance,profile,u,north,noise) {
    const [toe,wall,table,cap] = profile;
    if (distance<=toe-11) return 0;
    // 肋と溝は崖の縁から裾へ開く。硬い層の直下では斜面を一度寝かせる。
    const groove = Math.max(0,Math.cos(u/11+distance*.024+noise*1.15)-.24);
    const edge = wall-distance+groove*11-4*Math.sin(u/29);
    const skirt = unit((distance-toe)/(wall-toe-35));
    let height;
    if (edge>35) height=table*.36*skirt**1.38;
    else if (edge>22) height=table*blend(.36,.51,(35-edge)/13);
    else if (edge>14) height=table*blend(.51,.56,(22-edge)/8);
    else if (edge>-7) height=table*blend(.56,.96,(14-edge)/21);
    else height=table*blend(.96,1,unit((-7-edge)/15));
    const roof = soften(unit((-edge-(north?9:12))/(north?17:6)))*(1-soften(unit((-edge-(north?51:61))/(north?22:6))));
    const backside = distance-wall-(north?41:69)+groove*(north?7:4);
    const fall = .55*soften(unit(backside/(north?34:37)))+.40*soften(unit((backside-37)/(north?82:114)));
    return Math.max(0,height+cap*roof-groove*(north?7:8)*Math.sin(Math.PI*skirt*.85))*(1-fall);
  }

  const drive = [[-200,76],[-39,60],[51,52],[132,48],[224,53],[316,66],[410,56],
    [507,41],[595,18],[679,-4],[762,-18],[845,-9],[ally,0],[1000,14],[1130,29],[1400,34]];
  const walkway = [[gate,0],[127,-12],[166,-43],[193,-86],[219,-144],[248,-185],[286,-216],
    [334,-233],[388,-238],[458,-234],[513,-225]];
  const historicTrail = [[408,-205],[470,-234],[533,-247],[604,-240],[677,-232],[731,-224],
    [791,-223],[863,-232],[934,-231],[1001,-210],[1138,-187],[1261,-182],[1395,-184]];
  const apron = [[-35,-31],[-8,-35],[22,-34],[35,-25],[35,1],[31,8],[20,11],[5,3],[-19,3],[-36,1],[-38,-18]].map(visitorGround);
  const displays = [[273,-258],[337,-275],[408,-286]];
  const colors = {
    sky:"#92b4c5", haze:"#9eaa98", ground:"#9f9b65", sageGrass:"#8b905c", amberGrass:"#afa16d", rootGrass:"#818752",
    dryGrass:"#ae9b64", ochreGrass:"#a79967", dust:"#b5a17b", laneDirt:"#c5ad84", tireDust:"#a99473",
    walkGravel:"#cdb48d", walkPaving:"#a79e90", apronPaving:"#c6bb9c", swaleSoil:"#a48b66",
    northTalus:"#b49b6e", northSandstone:"#ccac82", northStrata:"#9e8267", northLedge:"#dcc09a",
    southTalus:"#a29771", southSandstone:"#ae977c", southStrata:"#847c65", southLedge:"#c7b693",
  };
  const pineGroves = [[169,-267],[289,-322],[441,-324],[512,-289],[862,-414],[966,-450],
    [465,408],[814,405],[930,472],[1067,503]];
  const terrain = {
    base:"land", colors,
    walkableMaterials:["ground","sageGrass","amberGrass","rootGrass","dryGrass","ochreGrass","dust","laneDirt",
      "tireDust","walkGravel","walkPaving","apronPaving","swaleSoil"],
    features:[
      line("ochreGrass",drive,37,12),line("dust",drive,24,7),line("laneDirt",drive,17,5),
      ...[-7,8].map(offset=>line("tireDust",drive.map(([u,v],i)=>[u,v+offset+2*Math.sin(i*1.33)]),2.5,1.8)),
      land("apronPaving",apron),line("apronPaving",walkway.slice(0,4),12,6),
      line("walkGravel",walkway,12.5,5),line("walkPaving",walkway,8.6,3.8),line("walkGravel",historicTrail,7.3,4),
      line("walkPaving",historicTrail.slice(9),6.8,3),
      ...displays.map(([u,v],i)=>line("walkGravel",[[u-10,-216-i*11],[u-8,v+3]],4.7,3)),
      ...displays.map(([u,v])=>land("swaleSoil",span(12,i=>{
        const angle=i*Math.PI/6;
        return field([u+30*Math.cos(angle),v+25*Math.sin(angle)]);
      }),7)),
    ],
  };

  function buildTerrain(renderer,camera,recipe) {
    const grid = createFieldTerrainGrid(), {cell,half,width,area,noise,hash,ramp} = grid;
    const court = base/cell, lights = [.55,.64,.73,.82,.90,1,1.08,1.15,1.23];
    const names = Object.keys(recipe.colors), materialIds = Object.fromEntries(names.map((name,i)=>[name,i]));
    const shades = names.map(name=>{
      const rgb=parseInt(recipe.colors[name].slice(1),16);
      const channels=[rgb>>>16,(rgb>>>8)&255,rgb&255];
      return ramp(...lights.map(light=>channels.reduce((packed,c)=>(packed<<8)|Math.min(255,Math.round(c*light)),0)));
    });
    const heights=new Uint8Array(area), materials=new Uint8Array(area), top=new Uint8Array(area);
    const faceTone=new Uint8Array(area), faceBandShift=new Int8Array(area);
    const near=indexTerrainFeatures(recipe.features);
    const faceStart=eagleFace[0][0], faceSpan=eagleFace.at(-1)[0]-faceStart+1;
    const faceProfiles=span(faceSpan,i=>section(eagleFace,i+faceStart));
    const plantShade=indexTerrainFeatures(pineGroves.map(([u,v],i)=>land("rootGrass",span(10,j=>{
      const angle=j*Math.PI/5, radius=30+9*Math.sin(2.3*j+i);
      return field([u+1.6*radius*Math.cos(angle),v+radius*Math.sin(angle)]);
    }),23)));
    const swale=indexTerrainFeatures([
      line("swaleSoil",historicTrail.slice(0,4),33,22),line("swaleSoil",historicTrail.slice(3,8),23,15),
      line("swaleSoil",historicTrail.slice(7,11),18,12),
    ]);
    const sandstone=(z,north)=>{
      if (z<(north?18:16)) return north?"northTalus":"southTalus";
      if (z<(north?27:24)) return north?"northLedge":"southSandstone";
      if (z<(north?32:29)) return north?"northStrata":"southStrata";
      if (z<(north?64:45)) return north?"northSandstone":"southLedge";
      if (z<(north?68:50)) return north?"northStrata":"southStrata";
      if (z<(north?94:67)) return north?"northSandstone":"southSandstone";
      if (z<(north?99:73)) return north?"northStrata":"southStrata";
      if(north && z<115) return "northSandstone";
      return north?"northLedge":"southLedge";
    };
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell, northSection=section(eagle,u), southSection=section(sentinel,u);
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell, at=row*width+col, [side,depth]=field([u,v]);
        const north=v<0, distance=Math.abs(v), broad=noise(u/73,v/59), small=noise(u/18+5,v/24);
        const relief=soften(unit((distance-192)/34));
        const profile=north ? faceProfiles[Math.round(side)-faceStart] : null;
        let seam=0, bluffRise=bluff(distance,north?northSection:southSection,u,north,small);
        if(profile) {
          const cleft=side+1.7*Math.sin(depth*.055);
          seam=Math.max(0,1-Math.abs(cleft-303)/5,1-Math.abs(cleft-360)/6,1-Math.abs(cleft-389)/3.5);
          bluffRise*=1-.58*unit((profile[1]-20)/75);
        }
        const wallRise=profile?eagleWall(profile,side,depth,seam):0;
        const rise=Math.max(bluffRise,wallRise);
        if(wallRise>bluffRise+8) {
          faceTone[at]=seam>.28?4:side>438?6:5;
          faceBandShift[at]=Math.round(.8*Math.sin(side*.043)+.31*Math.sin(side*.11));
        }
        let z=base+relief*(rise+(broad-.54)*9+Math.sin(u/57+v/80)*2.8);
        const meadow=broad*.71+noise(u/43-3,v/89+2)*.29;
        let material=meadow>.62?"sageGrass":meadow<.39?"amberGrass":"ground";
        if(rise<25) for(const patch of plantShade(side,depth)) {
          if(patch.weight(side,depth)>.32+small*.44) material=meadow>.53?"rootGrass":"sageGrass";
        }
        if (rise>11 && (rise>33 || material!=="rootGrass"))
          material=rise<32 && small>.64?"dryGrass":sandstone(rise+2*(small-.5),north);
        const horizon=-470+71*soften(unit((side-68)/233))+18*Math.sin(side/109)+10*Math.cos(side/67);
        if (depth<horizon && rise<13 && distance>290) {
          z=Math.max(0,z+(depth-horizon)*.66+Math.sin(side/79)*4);
          material=z>4?"haze":"sky";
        }
        for(const patch of near(side,depth)) {
          const weight=patch.weight(side,depth);
          if (weight<=0) continue;
          z=blend(z,patch.level,weight);
          if (weight>.18 && (weight>.94 || small<.42+weight*.57)) material=patch.material;
        }
        let bowl=0;
        for(const rim of swale(side,depth)) bowl=Math.max(bowl,rim.weight(side,depth));
        if (bowl>0 && distance>191) {
          z-=10*relief*soften(bowl);
          if(bowl>.38 && material!=="walkGravel") material="swaleSoil";
        }
        const height=Math.min(95,Math.max(0,Math.round(z/cell)));
        heights[at]=height; materials[at]=materialIds[material]; highest=Math.max(highest,height);
        const grain=hash(row,col), fleck=grain>.974 ? .75 : grain<.043 ? -.55 : 0;
        let value=4.55+broad*.83+small*.36+grain*.65+fleck;
        if (faceTone[at]) value=4.88+.43*broad+.28*grain-seam*.48;
        else if (rise>12) value+=Math.sin(u/11+distance*.024)*.63;
        if (material==="sky") value=4.7+unit((horizon-depth)/120)*1.7;
        top[at]=Math.min(lights.length-1,Math.floor(value));
      }
    }
    for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
      const at=row*width+col;
      const slope=row>1 && row<width-2 && col>1 && col<width-2 ?
        (heights[at+2]-heights[at-2]-heights[at+2*width]+heights[at-2*width])*.32 : 0;
      const slopeTone=faceTone[at]?Math.min(1,Math.max(-1,slope)):slope;
      top[at]=shades[materials[at]]+Math.max(0,Math.min(lights.length-1,top[at]+Math.round(slopeTone)));
    }
    const northWalls=span(highest+1,z=>shades[materialIds[sandstone((z-court)*cell,true)]]);
    const southWalls=span(highest+1,z=>shades[materialIds[sandstone((z-court)*cell,false)]]);
    const surface=bakeFieldTerrain(renderer,camera,grid,court,heights,top,highest,(row,col,at,z)=>{
      if (heights[at]<=court+1) return shades[materials[at]]+3;
      const strata = col>half?northWalls:southWalls;
      if(faceTone[at]) {
        const shift=Math.max(0,Math.min(highest,z+faceBandShift[at]));
        const localZ=(z-court)*cell, tone=faceTone[at];
        const groove=tone===4 && localZ>43 && localZ<105 && localZ>47+hash(row>>3,col>>3)*13;
        return strata[shift]+(groove?4:Math.max(5,tone))-(hash(row>>1,col>>2)<.12?1:0);
      }
      return strata[z]+3+Math.floor(hash(row>>1,col>>2)*3);
    });
    surface.materialAt=(u,v)=>names[materials[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
    return surface;
  }

  function roof(x,y,z,w,d,hip,rise) {
    return [box(x,y,z,w+.7,d+.55,.56,"deep"),...span(rise,i=>{
      const fraction=(i+.3)/rise;
      return box(x,y,z+1+i,w-hip*fraction,d*(1-.88*fraction),.56,i===rise-1?"slate":"deep");
    })];
  }

  function grille(x,y,z) {
    return [box(x,y,z,2.52,.51,1.11,"wood"),...
      [-2,0,2].map(dx=>box(x+dx,y+1,z,.45,.54,1.11,"tan"))];
  }

  const historicArch = span(9,z=>{
    const x=-13, curve=Math.max(0,z-3.4)/4.85, radius=4.5*Math.sqrt(1-curve*curve);
    return [box(x,-5.36,z,radius+.91,.89,.53,"tea"),box(x,-5.08,z,radius,1.46,.52,"void"),
      box(x,-6.12,z,radius,.65,.52,"ink")];
  }).flat();

  const visitorCenter = [
    box(-4,-13,.48,24.4,6.8,.53,"tan"),box(-4,-13,4.85,24.1,6.55,4.86,"tan"),
    ...roof(-4,-13,9.8,24.5,6.8,.48,5),
    box(5,-23,.5,6.9,10.5,.53,"tan"),box(5,-23,4.55,6.7,10.25,4.6,"tan"),
    ...roof(5,-23,9.3,6.9,10.5,5.67,4),
    ...[-8,-2,4,10,16].flatMap(x=>grille(x,-6,7.35)),
    ...[-23,-28].map(y=>box(-2,-.2+y,5.16,.55,1.44,1.49,"wood")),
    ...historicArch,box(-13,-4.61,.31,4.26,1,.34,"ash"),
    box(-28,-11,.52,6.55,6.5,.53,"tan"),box(-28,-11,14.1,6.42,6.23,14.08,"tan"),
    ...roof(-28,-11,28.4,6.63,6.6,6.13,4),
    box(-28,-4.54,21.25,2.61,.62,3.23,"wood"),box(-28,-3.87,21.25,2.05,.55,2.58,"deep"),
    box(-28,-3.53,21,.5,.51,2.64,"tan"),box(-28,-4.35,5.62,3.8,.62,3.14,"wood"),
    box(-28,-3.75,5.62,3.06,.59,2.68,"deep"),box(-28,-3.32,5.56,.52,.51,2.68,"tan"),
    box(-34.55,-11,21,.63,2.89,3,"wood"),box(-35,-11,21,.51,2.23,2.42,"deep"),
    box(-34.6,-11,5.5,.55,3.19,3,"wood"),box(-35,-11,5.5,.55,2.53,2.54,"deep"),
    box(25.3,-5.7,.48,8.45,6.05,.54,"tan"),box(25.3,-7.54,4.37,8.09,4.17,4.39,"tan"),
    box(19.41,-2.86,4.14,1.25,2.45,4.14,"tan"),box(32.5,-2.86,4.14,1.12,2.45,4.14,"tan"),
    ...roof(25.2,-5.8,8.9,8.67,5.47,7.05,5),
    box(entryX,-2.17,4.31,4.5,.62,4.1,"wood"),box(entryX,-1.56,4.07,3.75,.55,3.59,"deep"),
    ...[-1.88,1.88].map(x=>box(entryX+x,-1.03,4.89,1.23,.52,2.1,"slate")),
    box(entryX,-.97,4.27,.49,.52,3.6,"deep"),box(entryX,-.54,.49,4.75,.55,.52,"ash"),
    box(entryX,-.63,8.05,4.99,.57,.51,"tea"),
  ];

  function wheel(x,y,r) {
    const z=r+.55, face=y+Math.sign(y)*.58;
    return [`r ${x} ${y} ${z} ${r} .68 y deep`,`r ${x} ${face} ${z} ${r-.44} .55 y red`,
      ...span(8,i=>{
        const theta=i*Math.PI/4;
        return rod(x,y,z,x+(r-.25)*Math.cos(theta),y,z+(r-.25)*Math.sin(theta),.42,"red");
      }),rod(x,y-.92,z,x,y+.78,z,.83,"wood")];
  }

  function wagon(paint,canvas,length,width,rear,front,bend=0) {
    const bed=rear+.68, axle=Math.round(length*.36), track=Math.round(width+.8);
    const parts=[rod(-length*.62,0,bed,length*.63,0,bed,.85,"wood"),
      rod(-axle,-track,rear+.55,-axle,track,rear+.55,.77,"wood"),
      rod(axle,-track,front+.55,axle,track,front+.55,.77,"wood"),
      rod(length*.53,0,bed,length*.94,0,front+.39,.58,"wood"),
      ...[-1,1].flatMap(sign=>[...wheel(-axle,sign*track,rear),...wheel(axle,sign*track,front)]),
    ];
    for(let x=-length/2;x<=length/2+.01;x+=1) {
      const sweep=bend*(x/(length/2))**2;
      parts.push(box(x,0,bed+1+sweep,.59,width,1.63,paint));
      for(const sign of [-1,1]) parts.push(box(x,sign*width,bed+2.55+sweep,.61,.61,.58,"wood"));
    }
    for(const x of [-length/2,-length/4,0,length/4,length/2]) {
      const zs=bed+2.78+bend*(x/(length/2))**2;
      const bow=span(9,i=>[x,Math.cos(i*Math.PI/8)*width,zs+Math.sin(i*Math.PI/8)*(width+.61)]);
      parts.push(...bow.slice(1).map((pt,i)=>rod(...bow[i],...pt,.48,canvas?"ash":"tea")));
    }
    if(canvas) for(let i=1;i<8;i++) {
      const t=i*Math.PI/8, y=Math.cos(t)*(width+.25), z=bed+2.85+Math.sin(t)*(width+.65);
      parts.push(...[-1,1].flatMap(sign=>[rod(sign*length*.54,y,z+bend,sign*length*.26,y,z+bend*.25,.91,"iv"),
        rod(sign*length*.26,y,z+bend*.25,0,y,z,.91,"iv")]));
    }
    return parts;
  }

  function plantGroups(centers,count,spread,seed,min=.86,max=1.34) {
    return centers.flatMap(([u,v],c)=>span(count,i=>{
      const key=seed+c*59+i*17, angle=key*2.39996, distance=spread*Math.sqrt((i+.2)/count);
      return [u+Math.cos(angle)*distance,v+Math.sin(angle)*distance,
        blend(min,max,(key*19%71)/71),key%12*30];
    }));
  }

  const props = [
    {label:"スチュードベーカーの幌馬車",at:[[...displays[0],2.15,-13]],parts:wagon("sky",true,12,3.25,3.85,2.76)},
    {label:"幌骨を見せたマーフィーの馬車",at:[[...displays[1],2.13,12]],parts:wagon("moss",false,13,3.4,4,2.9)},
    {label:"貨物用コネストーガの幌馬車",at:[[...displays[2],2.20,-8]],parts:wagon("sea",true,17,3.7,4.82,3.37,1.73)},
    {label:"オレゴン・トレイルの解説板",at:[[240,-223,1.18,5],[544,-251,.91,14],[791,-242,1.08,3]],parts:[
      rod(-2.91,0,0,-2.91,0,4.1,.69,"deep"),rod(2.91,0,0,2.91,0,4.1,.69,"deep"),
      box(0,0,4.38,5.13,1.74,.63,"deep"),box(0,.3,5.11,4.55,1.31,.51,"tan"),
      box(-2.1,0,5.55,1.52,.71,.52,"slate"),
    ]},
    {label:"園路を示す木の柵",at:[[217,-218,1.2,10],[256,-292,1.26,2],[279,-302,1.16,8],
      [310,-306,1.29,9],[337,-320,1.25,-7],[368,-326,1.24,-3],[399,-337,1.3,-8],[426,-337,1.18,-5]],parts:[
      ...[-7,7].map(x=>rod(x,0,0,x,0,5.7,.69,"wood")),
      rod(-7.4,0,2.3,7.4,0,2.5,.56,"tea"),rod(-7.4,0,4.66,7.4,0,4.8,.55,"wood"),
    ]},
    {label:"草原の枯れ草",plants:true,at:plantGroups([[79,279],[205,266],[340,278],[443,295],[570,279],[706,275],[831,290],
      [995,282],[1092,328],[1210,348],[541,-290],[661,-269],[779,-264],[861,-291],[1005,-269]],8,24,47,.88,1.6),parts:[
      rod(0,0,0,-2.5,-1.2,4,.61,"tea"),rod(.5,0,0,1.4,-1,5.1,.51,"gold"),
      rod(0,0,0,2.6,1.4,3.68,.61,"tan"),rod(0,1,0,-1.4,2.1,3.3,.55,"gold"),
    ]},
    {label:"ソープウィード・ユッカ",plants:true,at:plantGroups([[321,313],[458,306],[560,325],[810,320],[912,336],
      [514,-277],[669,-298],[801,-277],[1010,-318]],4,21,18,1.04,1.51),parts:[
      ...span(8,i=>{
        const angle=i*Math.PI/4;
        return rod(0,0,.4,Math.cos(angle)*4.32,Math.sin(angle)*4.32,2.8+i%3,.59,"moss");
      }),rod(0,0,1,.16,0,8.17,.55,"tea"),oval(.16,0,7.58,1.1,1.1,1.7,"iv"),
    ]},
    {label:"斜面の灌木",plants:true,at:plantGroups([[336,-365],[472,-320],[560,-290],[691,-269],[766,-314],[889,-357],
      [271,397],[458,349],[552,345],[690,355],[777,391],[950,397],[1120,446]],4,28,23,1.03,1.57),parts:[
      rod(0,0,0,1.2,.4,4.45,.62,"wood"),oval(-1.8,-.5,2.29,3.6,2.34,2.11,"moss"),
      oval(1.66,.12,3.3,3.1,2.23,2.76,"moss"),oval(.2,1.13,4.63,2.56,2.01,1.77,"tea"),
    ]},
    {label:"ポンデローサマツ",plants:true,at:plantGroups(pineGroves,4,21,13,1.12,1.92),parts:[
      rod(0,0,0,-.6,0,15.5,1.02,"wood"),rod(0,0,4,-4,0,10,.62,"wood"),rod(0,0,7,4.2,-.03,11.9,.68,"wood"),
      oval(-3.3,-.1,10.6,4.18,3.37,3.62,"moss"),oval(2.93,.2,12.8,4.17,3.91,3.84,"moss"),
      oval(-1.13,-.62,15.47,4.09,3.02,3.55,"moss"),oval(-.7,-.1,19.1,2.3,2.1,2.72,"moss"),
    ]},
  ];

  registerRegionalField({
    country:"usa",id:31,key:"nebraska",place:"ネブラスカ州",name:"スコッツ・ブラフのミッチェル峠",
    site:"ゲーリング西郊、スコッツ・ブラフ国定公園のミッチェル峠",
    landmark:"スコッツ・ブラフ・ビジターセンター（旧オレゴン・トレイル博物館）",
    description:"丸みのあるイーグル・ロックと、小さな角形の頂を載せたセンチネル・ロックが峠を挟む。ビジターセンターを出て復元馬車の展示を過ぎると、幌馬車の往来と風雨で削れた幅広い窪地が峠へ続く。戦場では峠と展示の間を縮め、建物と園路の位置を移し、進軍路の幅を広げている。",
    sources:[
      ["米国国立公園局・公園地図と案内","https://www.nps.gov/scbl/planyourvisit/park-brochure.htm"],
      ["米国国立公園局・ミッチェル峠の写真と沿革","https://www.nps.gov/places/mitchell-pass.htm"],
      ["米国国立公園局・イーグル・ロックとセンチネル・ロック","https://www.nps.gov/scbl/learn/historyculture/five-rocks.htm"],
      ["米国国立公園局・峠道の窪地","https://www.nps.gov/places/a-transportation-corridor-wayside.htm"],
      ["米国国立公園局・園路と幌馬車の展示","https://www.nps.gov/places/oregon-trail-pathway.htm"],
      ["米国国立公園局・展示馬車の形と用途","https://www.nps.gov/articles/000/wagons-on-the-trails.htm"],
      ["米国国立公園局・馬車展示の音声ガイド","https://www.nps.gov/places/murphy-wagon-replica.htm"],
      ["米国国立公園局・草原と斜面の植物","https://www.nps.gov/scbl/learn/nature/plants.htm"],
      ["米国国立公園局・ビジターセンターの現況写真","https://www.nps.gov/scbl/planyourvisit/visitorcenters.htm"],
      ["米国国立公園局・公園施設の配置図","https://irma.nps.gov/DataStore/FileSource/Get/2227765?filename=Scotts_Bluff.pdf#page=22"],
      ["米国国立公園局・博物館の正面と建物の構成","https://irma.nps.gov/DataStore/FileSource/Get/2306956?filename=SCBL+HSR+FINAL+2017.pdf#page=53"],
      ["米国国立公園局・博物館の歴史と窓・玄関","https://irma.nps.gov/DataStore/FileSource/Get/2306956?filename=SCBL+HSR+FINAL+2017.pdf#page=38"],
    ],
    terrain, props, fort:visitorCenter, fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}) {
      const ground=buildTerrain(renderer,art.camera,terrain);
      const scenery=createFieldScenery(ground,sceneryFrame,colors.sky,art.camera.pitch);
      model("fort",visitorCenter);
      for(const {label,at,parts,plants} of props) {
        model(label,parts);
        for(const [u,v,size,angle] of at) {
          if(plants && ground.elevation(u,v)>25 && /(?:Sandstone|Strata|Ledge)$/.test(ground.materialAt(u,v))) continue;
          scenery.place(label,u,v,size,angle);
        }
      }
      return {name:this.name,description:this.description,paint:scenery.paint,paintTerrain:scenery.paintTerrain,
        drawEnemyFort(ctx,x,y,scale) {
          const size=scale*fortScale;
          stamp(ctx,"fort",x-entryX*cos*size,y-entryX*sin*art.camera.pitch*size,size);
        }};
    },
  });
})();
