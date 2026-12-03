"use strict";

(() => {
  const heading = battleArt.camera.heading, radians = Math.PI/180;
  const sin = Math.sin(heading*radians), cos = Math.cos(heading*radians);
  const gate = battleArt.fieldLayout?.forts[0] ?? 76, level = 35;
  const archAngle = 18, archX = 340, archDepth = -128, archSize = 2.68;
  const northX = Math.cos(archAngle*radians), northDepth = Math.sin(archAngle*radians);
  const field = ([u,v]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const park = ([north,east]) => [archX+north*northX+east*northDepth,archDepth+north*northDepth-east*northX];
  const range = (n,start=0,step=1) => Array.from({length:n},(_,i)=>start+i*step);
  const rect = (x0,y0,x1,y1) => [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const land = (material,points,height=level,edge=5) => ({shape:"area",material,level:height,edge,points});
  const line = (material,points,width,height=level,edge=4) => ({shape:"line",material,width,level:height,edge,points});
  const box = (x,y,z,w,d,h,material,round=.08) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${round} ${material}`;
  const oval = (x,y,z,w,d,h,material) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${material}`;
  const rod = (x,y,z,a,b,c,r,material) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const taper = (x,y,z,h,lo,hi,material) => `t ${x} ${y} ${z} ${h} ${lo} ${hi} 1 ${material}`;

  function pediment(y,z,width,depth,x=0) {
    return [box(x,y,z,width+.48,depth+.45,.59,"iv"),
      ...range(5).map(i=>box(x,y,z+i*.88+.48,width*(1-i/5),depth,.57,i%2?"ash":"iv")),
      rod(x-width,y+depth,z+.54,x,y+depth,z+4.81,.61,"iv"),
      rod(x,y+depth,z+4.81,x+width,y+depth,z+.54,.61,"iv")];
  }

  function courtWindow(x,y,z,side=false) {
    return [box(x,y,z,side?.55:1.24,side?1.24:.55,2.05,"ash"),
      box(x-(side?.75:0),y+(side?0:.51),z,side?.57:.82,side?.82:.51,1.45,"deep"),
      box(x-(side?.79:0),y+(side?0:.79),z-1.8,side?.40:1.39,side?1.39:.40,.41,"iv")];
  }

  function courthouseDome() {
    const y=-21, base=32;
    const roundBand = (z,h,low,high,mat) => taper(0,y,z,h,low,high,mat);
    return [
      roundBand(16,1.2,9.7,9.4,"ash"),roundBand(17,2.1,9.1,8.8,"iv"),
      roundBand(19,9,8.22,8.22,"ash"),
      ...range(16).flatMap(i=>{
        const a=i*Math.PI/8, x=Math.cos(a), d=Math.sin(a);
        return [rod(x*8.42,y+d*8.42,19.3,x*8.42,y+d*8.42,26.1,.56,"iv"),
          oval(x*8.17,y+d*8.17,24.5,.73,.73,1.68,"deep"),
          oval(x*8.16,y+d*8.16,28.68,.61,.61,.65,"deep")];
      }),
      roundBand(26.6,1,8.78,8.78,"iv"),roundBand(28,2.6,8.34,8.33,"ash"),
      roundBand(30,1.3,9.03,8.68,"iv"),roundBand(31,1,8.35,8.18,"sea"),
      ...range(8).map(i=>roundBand(base+i,1.04,8.05*Math.sqrt(1-(i/8.5)**2),
        8.05*Math.sqrt(1-((i+1)/8.5)**2),i===0?"moss":"sea")),
      ...range(8).flatMap(i=>{
        const a=i*Math.PI/4, rib=(z)=>[Math.cos(a)*8.03*Math.sqrt(1-((z-base)/8.5)**2),
          y+Math.sin(a)*8.03*Math.sqrt(1-((z-base)/8.5)**2),z];
        return [rod(...rib(32),...rib(35.7),.43,"moss"),rod(...rib(35.7),...rib(38.7),.43,"moss")];
      }),
      roundBand(39,1.2,2.6,2.6,"iv"),roundBand(40,3.5,1.62,1.58,"ash"),
      ...range(6).map(i=>rod(Math.cos(i*Math.PI/3)*1.66,y+Math.sin(i*Math.PI/3)*1.66,40,
        Math.cos(i*Math.PI/3)*1.66,y+Math.sin(i*Math.PI/3)*1.66,43.05,.47,"iv")),
      roundBand(43.3,1.0,2.04,1.61,"sea"),roundBand(44.3,1.7,1.68,.46,"sea"),
      oval(0,y,46.28,.67,.67,.65,"gold"),
    ];
  }

  const fort = [
    box(0,-21,.85,25.8,11.6,.95,"ash"),box(0,-21,7.25,24.9,10.63,6.55,"iv"),
    box(0,-21,4.7,25.22,10.92,.42,"tan"),box(0,-21,13.3,25.35,11,.68,"ash"),
    box(0,-21,14.08,25.77,11.33,.64,"iv"),
    ...range(5).map(i=>box(0,-20.9,14.98+i*.82,25.1-i*.64,10.9-i*1.67,.64,i<3?"slate":"steel")),
    ...[-22,-18,-14,14,18,22].flatMap(x=>[...courtWindow(x,-10.16,8.27),...courtWindow(x,-10.16,2.9)]),
    ...[-27.3,-22.5,-17.8,-12.8].flatMap(y=>[...courtWindow(-25,y,8.3,true),...courtWindow(-25,y,2.9,true)]),
    ...[-24.2,-12.1,12.1,24.2].map(x=>box(x,-10.15,8.2,.53,.61,5.15,"ash")),
    ...[-18.47,18.47].flatMap(x=>[
      box(x,-12.3,7.25,6.97,2.29,6.4,"iv"),box(x,-12.25,13.52,7.15,2.54,.59,"ash"),
      ...[-4.35,0,4.35].flatMap(dx=>[...courtWindow(x+dx,-9.64,8.27),...courtWindow(x+dx,-9.64,2.9)]),
      ...pediment(-12.36,14.04,7.11,2.62,x),
    ]),
    box(0,-10.7,.67,10.62,7.08,.74,"tan"),box(0,-14,7.66,9.53,5.83,6.23,"ash"),
    box(0,-8.17,7.31,8.84,.52,5.29,"slate"),box(0,-7.23,12.15,9.83,.56,.46,"slate"),
    box(0,-12.71,14.18,10.15,6.59,.61,"ash"),box(0,-12.96,15.15,9.42,6.24,.76,"steel"),
    box(0,-3.82,.35,11.34,2.91,.37,"ash"),box(0,-4.52,.92,10.96,2.72,.58,"tan"),
    box(0,-5.13,1.5,10.65,2.72,.53,"iv"),
    ...[-8.9,-5.35,-1.78,1.78,5.35,8.9].flatMap(x=>[
      box(x,-4.77,1.99,1.13,1.04,.55,"ash"),
      taper(x,-4.77,2.22,10.22,.90,.72,"iv"),
      box(x,-4.77,12.44,1.05,1.04,.55,"ash"),box(x,-4.77,13.12,1.05,1.02,.43,"iv"),
    ]),
    ...[-5.35,0,5.35].flatMap(x=>[
      box(x,-8.06,4.23,1.76,.45,2.55,"tan"),box(x,-7.58,4.19,1.35,.50,2.18,"deep"),
      oval(x,-7.52,6.29,1.39,.45,1.02,"deep"),box(x,-7.45,4.08,.19,.53,1.8,"wood"),
      ...courtWindow(x,-8.04,10.2),
    ]),
    box(0,-4.85,13.65,10.75,2.66,.76,"tan"),box(0,-3.79,13.13,10.2,1.73,.42,"ash"),
    ...pediment(-4.87,14.24,10.86,2.88),
    ...courthouseDome(),
  ];

  function gatewayArch() {
    // 懸垂曲線の接線に直交する三角断面を、積層用の水平断面に切り直す。
    const peak=57.5, halfSpan=26.5, curvature=3;
    const heightFactor=peak/(Math.cosh(curvature)-1);
    const sections=range(241,-1,1/120).map(t=>{
      const dz=-heightFactor*curvature*Math.sinh(curvature*t)/halfSpan;
      const length=Math.hypot(1,dz);
      const z=peak-heightFactor*(Math.cosh(curvature*t)-1);
      const width=6.38+(2.35-6.38)*z/peak;
      return {x:halfSpan*t,z,nx:-dz/length,nz:1/length,r:width/Math.sqrt(3)};
    });
    const parts=[];
    for(let x=-30;x<=30;x++) for(let z=0;z<=59;z++) {
      let nearest, distance=Infinity;
      for(const section of sections) {
        const gap=(x-section.x)**2+(z-section.z)**2;
        if(gap>=distance) continue;
        distance=gap;
        nearest=section;
      }
      if(distance>16) continue;
      const {x:sx,z:sz,nx,nz,r}=nearest, normal=(x-sx)*nx+(z-sz)*nz;
      for(let y=-3;y<=4;y++) {
        const rear=y+r/2, width=(r-y)/Math.sqrt(3);
        if(rear<-.29 || Math.abs(normal)>width+.26) continue;
        const material=rear<width-Math.abs(normal)?"steel":normal>0?"foam":"ash";
        parts.push(box(x,y,z,.51,.51,.51,material,0));
      }
    }
    return parts;
  }

  const entry = [188,-135], entryAngle = 34, entrySize = 2.4;
  const entryCos = Math.cos(entryAngle*radians), entrySin = Math.sin(entryAngle*radians);
  const vestibule = ([x,y]) => [entry[0]+x*entryCos-y*entrySin,entry[1]+x*entrySin+y*entryCos];
  const polar = (r,a) => [r*Math.cos(a),-r*Math.sin(a)];
  function visitorCanopy() {
    const points=range(23,-.12,(Math.PI+.24)/22);
    const point=(r,a,z)=>[...polar(r,a),z];
    const canopy=points.flatMap((a,i)=>{
      if(!i) return [];
      const prev=points[i-1];
      const doorway=Math.abs((a+prev)/2-Math.PI/2)<.27;
      return [
        ...(doorway?[]:[rod(...point(14,prev,1.12),...point(14,a,1.12),.93,"deep"),
          rod(...point(14,prev,2.96),...point(14,a,2.96),1.0,"steel")]),
        rod(...point(14,prev,4.24),...point(14,a,4.24),.79,"steel"),
        ...[15.2,17,18.8,20.6,22.4].map((r,j)=>rod(...point(r,prev,4.62+j*.33),...point(r,a,4.62+j*.33),1.02,j%2?"ash":"steel")),
        ...(Math.abs(a-Math.PI/2)<.29?[]:[rod(...point(13.7,a,.2),...point(13.7,a,4.72),.43,"deep")]),
        rod(...point(14,a,4.85),...point(23,a,6.17),.48,"foam"),
        rod(...point(23,prev,6.14),...point(23,a,6.14),.62,"iv"),
      ];
    });
    return [...canopy,box(0,-13.9,4.05,4.25,.74,.49,"ash"),...[-1,1].flatMap(side=>[
      box(side*2.78,-13.99,1.98,1.28,.64,1.98,"deep"),box(side*2.78,-13.41,2.32,.87,.56,1.31,"steel"),
      rod(side*1.53,-13.5,0,side*1.53,-13.5,4.2,.50,"foam"),
    ])];
  }

  function ellipse(x,y,rx,ry) {
    return range(32,0,Math.PI/16).map(a=>[x+rx*Math.cos(a),y+ry*Math.sin(a)]);
  }

  function smooth(points,closed=true) {
    return points.flatMap((a,i)=>{
      if(!closed && i===points.length-1) return [a];
      const before=points[i-1]??(closed?points.at(-1):a);
      const b=points[(i+1)%points.length], after=points[i+2]??(closed?points[(i+2)%points.length]:b);
      return range(4,0,.25).map(t=>a.map((v,k)=>{
        const m=(b[k]-before[k])/2, n=(after[k]-v)/2;
        return v+t*(m+t*(3*(b[k]-v)-2*m-n+t*(2*(v-b[k])+m+n)));
      }));
    });
  }

  const northPond=[[420,-36],[447,-73],[483,-84],[522,-66],[555,-54],[602,-59],[640,-37],
    [646,2],[612,31],[560,22],[518,7],[477,26],[436,13]];
  const southPond=[[-574,286],[-527,250],[-475,253],[-423,285],[-380,313],[-321,304],[-253,319],
    [-218,365],[-247,410],[-305,418],[-367,391],[-414,385],[-467,419],[-522,419],[-567,379],[-589,326]];
  function pond(points,x,y) {
    const shape=smooth(points);
    const ring=(size)=>shape.map(([a,b])=>[x+(a-x)*size,y+(b-y)*size]);
    return [land("pondGrass",ring(1.22),35,21),land("pondEdgePaving",ring(1),31.5,3.2),
      land("pondWater",ring(.931),28,1.1),land("pondDeepWater",ring(.79),28,8)];
  }

  const shore=[[-1300,-665],[-990,-636],[-753,-606],[-554,-574],[-359,-522],[-194,-473],[-39,-434],
    [113,-401],[218,-373],[323,-340],[425,-307],[527,-276],[644,-257],[785,-239],[957,-208],[1350,-154]];
  const riverSide = (offset) => [[-1370,-1190],[1430,-1190],...shore.map(([x,y])=>[x,y+offset]).reverse()];
  const shoreWalk = shore.map(([x,y])=>[x,y+42]);
  const stairFlight = (from,to,wide,alt,material) => land(material,rect(-wide,from,wide,to).map(park),alt,1.1);
  const stairFlights=[
    [20,52,65,35],[49,68,63,31.5],[65,84,61,28],[81,101,60,24.5],
    [99,125,58,21],[123,154,56,17.5],[151,167,60,17.5],
  ];
  const climb = (sign) => [[145,166],[123,143],[103,119],[94,91],[98,70],[116,62],[137,60],[152,49],[147,36],[115,28],[71,27]]
    .map(([x,y])=>park([sign*x,y]));
  const rampHeights=[17.5,17.5,21,24.5,24.5,28,28,31.5,31.5,35,35];
  function ramp(sign) {
    const walk=climb(sign);
    return walk.slice(1).map((end,i)=>line("riverwalkPaving",[walk[i],end],6.8,rampHeights[i],2.5));
  }

  const smithNorth=[[gate+9,-3],[144,-51],[206,-89],[279,-89],[337,-59],[391,-58]].map(field);
  const smithSouth=[[gate+9,3],[144,49],[208,76],[282,72],[339,34],[391,-58]].map(field);
  const smithLawn=[[102,-8],[144,-52],[194,-83],[266,-88],[325,-61],[363,-20],
    [336,41],[286,64],[221,75],[150,47]].map(field);
  const southBeds=[[-423,-43],[-402,-23],[-383,1],[-371,25],[-367,56]];
  const northBeds=[[-135,-395],[-104,-389],[-72,-378],[-43,-362],[-17,-343]];
  const smithSouthTerrace=[[-414,-60],[-384,-42],[-364,-18],[-348,14],[-341,40],[-359,73]];
  const smithNorthTerrace=[smithNorth[3],[-108,-258],[-100,-308],[-111,-352],[-84,-365],[-48,-349],[-24,-333],[6,-305]];
  const mainWalk=[[gate-8,0],[gate+20,0],[170,-4],[243,-9],[320,-31],[391,-58],[460,-84],[529,-109],[592,-160]].map(field)
    .concat([[179,-80],[178,-95],[171,-104],vestibule([0,28])]);
  const smithToSouth=[smithSouth[2],[-298,-65],[-332,8],[-373,70],[-418,126],[-456,172],[-493,227]];
  const southPath=[[-667,222],[-574,222],[-493,227],[-442,253],[-391,283],[-326,282],[-281,288],
    [-216,317],[-157,310],[-87,265],[-55,202],[18,159],[94,144],[187,164],[259,157],[335,95],[379,40]];
  const southLoop=[[-657,323],[-620,380],[-577,436],[-496,463],[-413,448],[-370,417],[-316,444],
    [-247,443],[-182,410],[-154,357],[-157,310]];
  const northPath=[vestibule([24,19]),[265,-95],[330,-63],[390,-19],[379,40],[414,51],[466,62],[527,42],[571,49],[626,60],[681,43],
    [707,-14],[707,-59],[671,-87],[604,-113],[546,-111],[483,-113],[427,-114],[392,-121]];
  const archApproach=[vestibule([39,7]),[268,-102],[310,-95],park([44,-4]),park([54,17])];
  const fortPlaza=[[gate-13,-16],[121,-21],[144,-10],[144,11],[121,20],[gate-13,17]].map(field);
  const archWalk=[[-126,17],[-93,3],[-75,0],[-50,3],[-21,15],[13,16],[45,5],[71,0],[91,1],[122,13]].map(park);
  const cityStreet=[[-57,-84],[-54,35],[-53,164],[-51,339],[-52,535]].map(field);
  const cityCross=[[-338,-84],[-212,-86],[-129,-85],[-57,-84]].map(field);
  const cityPlatform=rect(-247,-77,-69,405).map(field);
  const citySidewalk=[[-76,-83],[-74,-14],[-72,73],[-73,158],[-72,233],[-68,339]].map(field);
  const courtYard=rect(gate-76,-74,gate+6,74).map(field);
  const southCathedral=[-134,320];

  const terrain={
    type:"park",base:"land",path:"stone",horizon:-580,
    walkableMaterials:["ground","lawn","smithGrass","parkPaving","walkShoulder","grassVerge","bankGrass","entryPaving","entryRimPaving","courtBrickPaving"],
    colors:{ground:"#98a777",lawn:"#9baa74",smithGrass:"#a3b779",grassVerge:"#879966",bankGrass:"#839d63",
      pondGrass:"#899b60",treeGrass:"#798e5b",rock:"#82796b",sky:"#94b6c5",haze:"#8da6a3",
      river:"#527f93",riverWater:"#618797",shoreWater:"#79939a",pondWater:"#668d8e",pondDeepWater:"#507b83",
      farGrass:"#678875",farTrees:"#6c8677",riverRock:"#91877a",wetCobble:"#ad9d87",leveeCobble:"#b9ae99",
      riverwalkPaving:"#c6bdb0",upperPaving:"#c6bfad",stairPaving:"#aeb4b8",stairLandingPaving:"#ded4bc",
      parkPaving:"#d2c6ad",walkShoulder:"#bbb296",pondEdgePaving:"#c9c5ac",
      entryPaving:"#c9c1ad",entryRimPaving:"#ddd2b9",entryBasalt:"#69757a",entryPlantGrass:"#778857",
      townPaving:"#b4aba0",courtBrickPaving:"#bd9b86",gardenSoil:"#81735d",street:"#777e84"},
    features:[
      land("grassVerge",riverSide(110),31.5,19),land("bankGrass",riverSide(78),24.5,13),
      land("leveeCobble",riverSide(55),17.5,7),land("riverRock",riverSide(31),10.5,9),
      land("wetCobble",riverSide(17),3.5,8),
      land("river",riverSide(3),0,6),land("riverWater",riverSide(-36),0,10),land("river",riverSide(-90),0,17),
      land("shoreWater",[[-1390,-1130],[1370,-1130],[1350,-562],[965,-578],[687,-596],[437,-606],[196,-619],[-31,-635],[-355,-681],[-701,-715],[-1031,-767],[-1370,-778]],0,13),
      land("farGrass",[[-1390,-1130],[1370,-1130],[1340,-582],[964,-598],[703,-616],[423,-631],[179,-648],[-43,-662],[-369,-698],[-710,-742],[-1040,-784],[-1369,-806]],10.5,29),
      land("farTrees",[[-1390,-1130],[1370,-1130],[1341,-616],[967,-627],[713,-653],[420,-668],[162,-676],[-48,-707],[-367,-742],[-706,-779],[-1050,-817],[-1370,-841]],21,41),
      line("riverwalkPaving",shoreWalk,9,17.5,3),
      land("lawn",[[-613,-142],[-270,-176],[4,-192],[265,-207],[496,-148],[741,25],[831,312],
        [715,535],[339,600],[-105,575],[-469,434],[-603,180]],level,40),
      ...pond(northPond,530,-20),...pond(southPond,-414,334),
      land("treeGrass",smooth([[-711,168],[-613,142],[-501,166],[-433,194],[-420,237],[-505,224],[-614,227],[-709,251]]),35,15),
      land("treeGrass",smooth([[-554,492],[-468,490],[-413,463],[-376,436],[-327,465],[-226,468],[-130,411],[-84,454],[-156,528],[-301,563],[-474,555]]),35,16),
      land("treeGrass",smooth([[83,419],[150,397],[201,427],[254,474],[332,483],[449,451],[618,377],
        [715,383],[673,454],[560,523],[407,559],[265,579],[151,542]]),35,17),
      land("treeGrass",smooth([[429,59],[481,60],[531,62],[572,77],[637,83],[685,58],[683,102],[635,138],[548,135],[477,119]]),35,17),
      land("smithGrass",smooth(smithLawn),level,8),land("courtBrickPaving",courtYard,level,5),land("parkPaving",fortPlaza,level,5),
      land("smithGrass",smooth([[-453,-62],[-401,-69],[-355,-20],[-334,27],[-345,88],[-379,90],[-433,29]]),level,13),
      land("smithGrass",smooth([[-164,-412],[-111,-421],[-58,-402],[-8,-374],[15,-330],[-4,-294],[-57,-314],[-142,-340]]),level,12),
      land("townPaving",cityPlatform,level,4),
      ...[cityCross,cityStreet].flatMap(path=>[line("townPaving",path,20,level,4),line("street",path,12.7,level,3)]),
      line("parkPaving",citySidewalk,5.3,level,2.2),
      ...[smithNorth,smithSouth,mainWalk,smithToSouth,smithSouthTerrace,smithNorthTerrace,southPath,southLoop,northPath].flatMap((path,i)=>[
        line("walkShoulder",smooth(path,false),i===2?15:10.5,level,3.7),
        line("parkPaving",smooth(path,false),i===2?11.4:6.8,level,2.5),
      ]),
      ...[southBeds,northBeds].map(bed=>line("gardenSoil",smooth(bed,false),8.6,level,3)),
      line("parkPaving",[[-279,296],[-206,305],[-162,326],[-131,338],[-87,337],[-30,307],[9,271],[69,245],[132,251],[179,286],
        [220,347],[299,402],[383,409],[464,386],[534,329],[633,287],[709,305]],8,level,3),
      land("parkPaving",ellipse(...southCathedral,65,39),level,7),
      land("grassVerge",ellipse(0,-16,72,56).map(vestibule),38.5,12),
      line("parkPaving",smooth(archApproach,false),10,level,4.5),
      land("entryRimPaving",ellipse(0,0,56,50).map(vestibule),level,4),
      land("entryPaving",ellipse(0,0,53.8,47.8).map(vestibule),level,3),
      land("entryPlantGrass",ellipse(0,8,28,25).map(vestibule),level,3.6),
      land("entryRimPaving",ellipse(0,8,23,20).map(vestibule),level,2.8),
      land("entryBasalt",ellipse(0,7,16,13).map(vestibule),level,2.8),
      land("upperPaving",rect(-76,-12,76,27).map(park),level,5),
      line("upperPaving",archWalk,12.4,level,4.5),
      ...stairFlights.map(([a,b,w,h],i)=>stairFlight(a,b,w,h,i%3===0?"stairLandingPaving":"stairPaving")),
      ...ramp(-1),...ramp(1),
    ],
  };

  function canopy(top,outer) {
    return [rod(0,0,0,-.7,0,17,1.35,"wood"),rod(0,0,7,-5.9,-1.5,17.3,.89,"wood"),
      rod(0,0,9,5.6,1.7,19.5,.98,"wood"),oval(-5.5,-.6,17.4,6.6,6.6,6.39,outer),
      oval(5.35,1.3,18.75,6.5,6.25,6.42,outer),oval(-1.9,3.7,17.85,7.28,5.76,6.71,outer),
      oval(-2.2,-2.9,22.8,6.7,6.6,5.5,top),oval(3.6,-.7,23.5,5.94,5.84,5.6,top)];
  }

  function trees(path,spacing,phase,size=1.35) {
    return path.slice(1).flatMap(([x,y],i)=>{
      const [sx,sy]=path[i], count=Math.max(1,Math.round(Math.hypot(x-sx,y-sy)/spacing));
      return range(count,.5/count,1/count).map((t,j)=>{
        const n=(i*29+j*53+phase)%89;
        return [sx+(x-sx)*t+(n%7-3)*1.7,sy+(y-sy)*t+(n%13-6)*1.2,size+(n%11-5)*.048,n*7];
      });
    });
  }

  const shopBlock=[
    box(0,0,9.5,20,11,9.5,"tan"),box(0,0,1.11,20.4,11.2,1.12,"ash"),
    box(0,0,18.8,20.47,11.61,.64,"iv"),box(0,0,20.1,19.82,11.4,1.06,"tea"),
    box(-7,-2,21.7,5.4,3.45,1.4,"ash"),box(-7,-2,23.06,5.53,3.6,.58,"slate"),
    ...range(5,-15,7.5).flatMap(x=>[
      box(x,11.32,3.61,2.85,.70,2.44,"deep"),box(x,12.12,5.25,3.37,1.82,.57,"sea"),
      ...[9,14.32].map(z=>box(x,11.21,z,1.48,.53,1.64,"slate")),
    ]),
    ...[-7,0,7].flatMap(y=>[
      box(-20.2,y,3.76,.56,2.07,2.13,"deep"),box(-20.25,y,10.0,.55,1.72,1.58,"slate"),
      box(-20.25,y,14.35,.55,1.72,1.61,"slate"),
    ]),
  ];
  const brickBlock=[
    box(0,0,12,17.78,12.24,12,"tea"),box(0,0,2.6,18.16,12.54,2.62,"tan"),
    box(0,0,23.62,18.13,12.58,.77,"iv"),box(0,-1,27.02,14.4,10.46,3.4,"tea"),
    box(0,-1,30.99,14.74,10.83,.63,"tan"),box(-1,-3,33.37,8.31,6.31,2.18,"tea"),
    box(-1,-3,35.46,8.55,6.61,.54,"slate"),
    box(0,12.79,3.4,3.05,.62,2.73,"slate"),box(0,13.02,5.29,3.46,.75,.61,"ash"),
    ...[7.5,12.22,17.09,21].flatMap(z=>[
      ...range(6,-13.5,5.4).map(x=>box(x,12.35,z,1.24,.63,1.37,"slate")),
      ...range(4,-8.1,5.36).map(y=>box(-17.95,y,z,.59,1.28,1.35,"slate")),
    ]),
    ...[-9,-3,3,9].map(x=>box(x,9.56,27.08,1.34,.61,1.45,"slate")),
  ];
  const glassOffice=[
    box(0,0,1.21,16.15,14.3,1.21,"ash"),box(0,-.9,22,14.5,12.08,20.05,"slate"),
    box(0,-.9,43.12,14.87,12.48,1.28,"steel"),box(-1,-2,45.3,7.61,6.74,1.4,"ash"),
    box(0,11.7,4.62,5.31,.82,3.86,"deep"),box(0,13.04,8.0,5.55,2.01,.6,"ash"),
    ...range(7,11,4.74).flatMap(z=>[
      box(0,11.41,z,12.57,.65,1.29,"steel"),box(-14.49,-.84,z,.58,10.79,1.29,"steel"),
    ]),
    ...[-12.9,-6.45,0,6.45,12.9].map(x=>box(x,11.89,25.9,.5,.58,17.41,"ash")),
    ...[-10.7,-4.15,2.4,9.1].map(y=>box(-14.85,y,25.6,.55,.54,17.2,"ash")),
  ];

  const cathedral=[
    box(0,-13,1.12,9.82,19.02,1.2,"tan"),box(0,-13,6.6,9.4,18.4,5.8,"iv"),
    ...range(6).map(i=>box(0,-13,12.5+i,9.9-i*1.55,18.95,.59,i<2?"slate":"steel")),
    ...[-26,-20,-14,-8,-2].flatMap(y=>[
      box(-9.44,y,7.18,.64,1.21,3.04,"ash"),box(-10.02,y,7.3,.43,.83,2.45,"slate"),
      oval(-10.02,y,9.2,.44,.84,1.26,"slate"),
    ]),
    ...[-7,-2.3,2.3,7].map(x=>taper(x,6.1,1.4,10.77,.67,.59,"iv")),
    box(0,6.05,.68,8.11,2.6,.67,"ash"),...pediment(4.8,12.1,8.38,2.1),
    box(0,1.17,18,3.27,3.19,4.05,"iv"),box(0,4.38,18.4,1.12,.51,2.03,"deep"),
    box(-3.31,1.17,18.4,.43,1.09,2.03,"deep"),box(0,1.17,21.85,3.64,3.5,.62,"iv"),
    taper(0,1.17,22,10.24,3.18,.35,"sea"),rod(0,1.17,32,0,1.17,34,.39,"tan"),
  ];

  const bench=[box(0,0,2.05,4.4,1.28,.54,"wood"),box(0,-.92,3.4,4.51,.42,.62,"tea"),
    ...[-3.4,3.4].flatMap(x=>[rod(x,.78,0,x,.78,2.12,.48,"slate"),rod(x,-.85,0,x,-.85,3.54,.48,"slate")])];
  const lamp=[taper(0,0,0,1.8,.89,.66,"slate"),rod(0,0,.1,0,0,9.1,.53,"deep"),
    rod(0,0,9.1,2.51,0,9.1,.51,"deep"),box(2.52,0,8.95,1.14,.55,.32,"foam")];
  const parkTuft=[oval(0,0,1.2,3.31,2.56,1.26,"moss"),...range(5,-2.8,1.4).map((x,i)=>
    rod(x,0,.4,x+(i-2)*.65,(i%3-1)*1.24,3.4+(i%2)*1.8,.59,i%2?"lime":"moss"))];
  const props=[
    {label:"ゲートウェイ・アーチの二脚と頂部",parts:gatewayArch(),at:[[archX,archDepth,archSize,archAngle]]},
    {label:"ビジターセンターの半円形のガラス屋根",parts:visitorCanopy(),at:[[...entry,entrySize,entryAngle]]},
    {label:"ビジターセンター正面の石の腰掛け",parts:[taper(0,0,0,1.49,1.57,1.61,"ash"),taper(0,0,1.3,.55,1.67,1.59,"iv")],
      at:range(9,12,37).map(deg=>{
        const a=deg*radians;
        return [...vestibule([24*Math.cos(a),7+19*Math.sin(a)]),1.06,0];
      })},
    {label:"旧大聖堂と緑青の鐘楼",parts:cathedral,at:[[...southCathedral,1.6,298]]},
    {label:"旧裁判所の西側街区の商店と庇",parts:shopBlock,at:[[-110,78,1.72],[-172,148,1.5]].map(([u,v,size])=>[...field([u,v]),size,heading])},
    {label:"旧裁判所の西側街区の段を重ねた煉瓦建物",parts:brickBlock,at:[[-121,3,1.75],[-113,218,1.47]].map(([u,v,size])=>[...field([u,v]),size,heading])},
    {label:"旧裁判所の西側街区のガラス張りのオフィス",parts:glassOffice,at:[[-123,151,1.62],[-172,44,1.55]].map(([u,v,size])=>[...field([u,v]),size,heading])},
    {label:"スミス広場につながる園路の植栽帯",parts:parkTuft,at:[...trees(southBeds,8.8,18,1.12),...trees(northBeds,8.8,13,1.16)]},
    {label:"南の池と木陰の園路に沿う広葉樹",parts:canopy("moss","moss"),at:[
      ...trees([[-699,196],[-643,171],[-602,167],[-546,187],[-475,186],[-430,209]],30,19),
      ...trees([[-650,376],[-613,430],[-585,481],[-530,500],[-476,497],[-422,485],[-368,466],[-308,486],[-242,481],[-199,431]],35,30),
      ...trees([[57,453],[107,474],[172,517],[232,533],[298,527],[361,487],[431,459],[501,439],[574,403],[629,386],[683,362]],30,41),
      ...trees([[109,528],[211,560],[326,551],[448,522],[550,478],[645,456],[723,416]],32,8),
    ]},
    {label:"池の縁と木立に混じる黄葉",parts:canopy("lime","moss"),at:[
      ...trees([[-667,214],[-594,188],[-511,196],[-458,212]],48,21,1.21),
      ...trees([[-621,408],[-539,480],[-474,480],[-396,464],[-316,478],[-243,472],[-206,419]],53,34,1.21),
      ...trees([[131,520],[201,550],[322,546],[404,488],[502,470],[598,408],[689,392]],46,42,1.3),
      ...trees([[445,82],[489,92],[540,74],[602,81],[654,62],[693,23]],39,51,1.02),
    ]},
    {label:"北の池と川側の園路の並木",parts:canopy("moss","moss"),at:[
      ...trees([[432,74],[477,86],[518,82],[552,99],[605,107],[650,89],[693,56],[722,5]],31,9,1.2),
      ...trees([[445,-135],[485,-142],[526,-143],[575,-129],[624,-109],[678,-107],[713,-88]],32,14,1.06),
      ...trees([[44,-256],[104,-257],[161,-259],[196,-216],[224,-193]],30,41,1.12),
    ]},
    {label:"木陰のベンチ",parts:bench,at:[[-579,430,1.56,14],[-499,451,1.56,8],[-348,430,1.56,168],
      [-262,426,1.56,182],[-183,391,1.56,138],[483,56,1.47,14],[559,57,1.41,12],[629,47,1.47,347],
      [175,490,1.56,40],[369,426,1.56,0],[474,397,1.56,345]]},
    {label:"スミス広場から続く園路の腰掛け",parts:bench,at:[[-410,-37,1.57,58],[-391,-14,1.57,52],[-369,19,1.57,62],
      [-104,-370,1.55,19],[-76,-367,1.55,22],[-43,-353,1.55,30]]},
    {label:"園路に沿う照明",parts:lamp,at:[[-595,224,1.47,25],[-498,237,1.47,20],[-364,287,1.47,35],
      [-274,292,1.47,340],[-184,362,1.47,310],[-37,312,1.47,336],[183,495,1.47,34],
      [311,408,1.47,19],[408,415,1.47,3],[505,377,1.47,330],
      [414,50,1.47,15],[513,56,1.47,15],[597,59,1.47,7],[660,45,1.47,340]]},
    {label:"河岸の草地に続く低木",parts:[oval(-2,0,1.38,4.1,4.02,1.61,"moss"),oval(2,0,1.71,3.7,3.4,1.89,"lime")],at:[
      ...trees([[45,-292],[112,-308],[176,-286],[192,-256],[216,-226]],16,61,1.31),
      ...trees([[469,-181],[525,-178],[572,-156],[629,-145],[697,-131]],16,43,1.22),
      ...trees([[-521,503],[-459,490],[-394,475],[-352,479],[-289,489],[-209,458]],16,31,1.2),
      ...trees([[200,462],[263,485],[345,500],[457,476],[542,431],[669,409]],17,72,1.25),
    ]},
  ];

  const current=[[-197,-548,23],[-153,-524,30],[-101,-565,20],[-42,-510,22],[61,-529,33],[145,-493,27],
    [204,-457,25],[480,-380,21],[530,-408,32],[588,-363,20],[660,-385,34],[715,-342,20],[765,-327,29]];

  registerRegionalField({
    country:"usa",id:29,key:"missouri",place:"ミズーリ州",name:"ゲートウェイ・アーチの河岸公園",
    site:"セントルイス、ゲートウェイ・アーチ国立公園",landmark:"セントルイス旧裁判所",
    description:"緑青のドームを載せた旧裁判所から、ルーサー・イーライ・スミス広場を抜けて半円形の入口へ。二つの池と並木の先に銀色のゲートウェイ・アーチが立ち、その向こうの大階段がミシシッピ川の河岸へ下りる。芝生と園路を広く取り、アーチの縮尺と建物間の距離を縮め、川岸を画面奥に斜めに配した構図。",
    sources:[
      ["米国国立公園局・公園案内と景観写真","https://www.nps.gov/jeff/planyourvisit/park-brochure.htm"],
      ["米国国立公園局・公園の配置図","https://www.nps.gov/jeff/getinvolved/upload/JEFF_FD_SMALL_508_2023-1130.pdf#page=2"],
      ["米国国立公園局・旧裁判所の東正面","https://www.nps.gov/media/photo/gallery-item.htm?gid=AEEEC356-6BE7-49FA-ACE9-D7EB62DB77D1&id=88f400df-9095-4ad6-aa1d-a680463c166c"],
      ["米国国立公園局・ビジターセンターの西入口","https://www.nps.gov/jeff/planyourvisit/images/West-Entrance_3.jpg?autorotate=false&maxwidth=650"],
      ["米国国立公園局・アーチの断面寸法","https://www.nps.gov/jeff/planyourvisit/gateway-arch-fact-sheet.htm"],
      ["米国国立公園局・アーチの曲線","https://www.nps.gov/jeff/planyourvisit/mathematical-equation.htm"],
    ],
    fortScale:2.27,fort,terrain,props,
    build(art,kit) {
      const model=buildJapanField(art,kit,this);
      model.hasMotion=true;
      model.paintMotion=(ctx,scene,seconds)=>{
        if(seconds===null) return;
        const {width,middle,scale}=scene, pitch=art.camera.pitch;
        ctx.save();
        ctx.fillStyle="#c6d5cc";
        current.forEach(([x,y,length],i)=>{
          const t=(seconds*.19+i*.37)%1, slide=t*15;
          ctx.globalAlpha=Math.sin(t*Math.PI)*.34;
          ctx.fillRect(Math.round(width/2+(x+slide)*scale),Math.round(middle+((y+slide*.22)*pitch+level)*scale),
            Math.round(length*scale),Math.max(1,Math.round(scale)));
        });
        ctx.restore();
      };
      return model;
    },
  });
})();
