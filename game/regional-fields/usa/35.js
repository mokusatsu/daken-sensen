"use strict";

(() => {
  const {heading, pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const view=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area=(material,points,level=35,edge=7)=>({shape:"area",material,points:points.map(view),level,edge});
  const line=(material,points,width,level=35,edge=4)=>({shape:"line",material,points:points.map(view),width,level,edge});
  const prop=(label,parts,at)=>({label,parts,at:at.map(view)});
  const run=(label,parts,span,runs)=>({label,parts,span,runs:runs.map(path=>path.map(view))});
  const seq=(count,start=0,step=1)=>Array.from({length:count},(_,i)=>start+i*step);
  const box=(x,y,z,w,d,h,material,round=0)=>`b ${x} ${y} ${z} ${w} ${d} ${h} ${round} ${material}`;
  const ell=(x,y,z,w,d,h,material)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${material}`;
  const rod=(from,to,radius,material)=>`l ${from.join(" ")} ${to.join(" ")} ${radius} ${material}`;
  const taper=(x,y,z,h,base,top,depth,material)=>`t ${x} ${y} ${z} ${h} ${base} ${top} ${depth} ${material}`;

  // 庇の外側の敷居を出撃点に合わせる。正面は +y。
  const fortScale=2.04, doorY=29.75, fortBounds={radius:62,height:35};
  const stone=["tan","ash","tan","tea","tan","clay"];
  function flatRoof(x,y,z,w,d) {
    return [
      box(x,y,z,w-.65,d-.65,.75,"wood"),
      box(x,y-d+.64,z+1.2,w,.8,1.8,"tan"),
      box(x,y+d-.64,z+1.2,w,.8,1.8,"tan"),
      ...[-1,1].map(sign=>box(x+sign*(w-.6),y,z+1.1,.76,d,1.72,"tan")),
      box(x,y-d+.64,z+2.88,w,.73,.49,"tan"),
      box(x,y+d-.64,z+2.88,w,.73,.49,"tan"),
      ...[-1,1].map(sign=>box(x+sign*(w-.63),y,z+2.84,.72,d,.45,"tan")),
    ];
  }
  function frontSash(x,y,z,w,h) {
    return [
      box(x,y+.55,z,w+.66,.77,h+.53,"wood"),
      box(x,y+1.16,z,w,.59,h,"moss"),
      ...[-1,1].map(sign=>box(x+sign*w*.45,y+1.67,z,(w-.8)*.45,.42,h-.78,"ink")),
      box(x,y+2.01,z,w-.31,.38,.48,"moss"),
      box(x,y+1.04,z-h-1,w+.91,1.12,.53,"tan"),
    ];
  }
  function sideSash(x,y,z,w,h) {
    return [
      box(x-.56,y,z,.81,w+.64,h+.6,"wood"),
      box(x-1.24,y,z,.58,w,h,"moss"),
      ...[-1,1].map(sign=>box(x-1.68,y+sign*w*.43,z,.62,(w-.86)*.46,h-.78,"ink")),
      box(x-2.05,y,z,.38,w-.3,.45,"moss"),
      box(x-1.05,y,z-h-.89,1.15,w+.95,.52,"tan"),
    ];
  }
  function frontStone(x0,x1,y,rows,seed) {
    return seq(rows,2.2,2.12).flatMap((z,row)=>seq(Math.floor((x1-x0)/4),x0+(row%2)*1.25,4.05)
      .filter(x=>x<x1-1.7).map((x,col)=>{
        const tone=(seed+row*5+col*7)%stone.length;
        return box(x,y+.25+tone*.057,z,(1.34+tone*.072),.63,.76,stone[tone],.14);
      }));
  }
  const fort=[
    // 博物館の低い南西翼、元の本館、段差のある北東翼。
    box(-34,6.0,8.3,20.2,14.5,8.55,"tan",.55),
    box(-28,-4.8,8.5,12.8,6.95,8.55,"tan",.46),
    box(2,4.35,10.25,17.8,13.95,10.25,"tan",.55),
    box(31,2.52,8.66,15.3,11.5,8.78,"tan",.44),
    box(44,4.5,7.63,10.8,10,7.90,"tan",.44),
    ...flatRoof(-34,6.0,17.3,20.55,14.4),
    ...flatRoof(-28,-4.8,17.55,12.85,6.96),
    ...flatRoof(2,4.35,20.9,17.3,13.92),
    ...flatRoof(31,2.52,18.2,15.4,11.46),
    ...flatRoof(44,4.5,16.25,11.1,10.0),
    box(-24,-4,19.4,2.2,2.4,2.85,"tea",.26),
    box(-24,-4,22.2,2.6,2.75,.52,"tan"),
    box(39,-3,18.4,2.2,2.5,2.55,"tea",.31),
    box(39,-3,21,2.45,2.65,.54,"tan"),
    ...frontStone(-52,-13,20.18,8,0),
    ...frontStone(19,39,14.15,8,2),
    ...frontStone(40,54,14.75,8,1),
    ...seq(7,2.16,2.18).flatMap((z,row)=>seq(6,-6+(row%2)*1.13,4.2).map((y,col)=>
      box(-54.18-(row+col)%3*.12,y,z,.66,1.42+(col%3)*.18,.77,stone[(row+col*2)%stone.length],.14))),
    ...[-45,-31,-19].flatMap(x=>frontSash(x,20.55,9.8,4.0,3.35)),
    ...[28,45].flatMap(x=>frontSash(x,14.55,9.35,4.35,3.43)),
    ...[-2,10.65].flatMap(y=>sideSash(-54.4,y,9.45,3.75,3.55)),
    box(-49,18,2.76,4.2,2.55,1.67,"tea",.3),
    box(-49,19,4.54,4.3,1.65,.45,"tan"),

    // 中央は木の庇と石敷きのポーチ。戸と側窓は庇の奥にある。
    box(0,22.3,.2,20.4,7.35,.48,"tan"),
    box(0,29.15,.32,19.55,.68,.35,"iv"),
    box(-11.6,19.01,3.0,5.65,.92,2.75,"clay"),
    box(11.64,19.01,3.0,5.65,.92,2.75,"clay"),
    box(-11.6,19.66,6.18,5.68,.54,.53,"iv"),
    box(11.64,19.66,6.18,5.68,.54,.53,"iv"),
    ...[-11.8,11.8].flatMap(x=>frontSash(x,19.2,9.3,4.65,2.5)),
    box(0,19.2,6.0,6.2,1.15,5.9,"moss"),
    box(0,20.1,6.4,4.85,1.07,5.14,"ink"),
    ...[-1,1].flatMap(sign=>[
      box(sign*3.8,20.74,8.16,1.2,.57,2.5,"moss"),
      box(sign*3.76,21.18,8.35,.65,.39,1.95,"deep"),
      box(sign*2.7,20.93,2.0,2.15,.51,1.1,"moss"),
      box(sign*1.94,21.09,5.83,.43,.47,.87,"gold"),
    ]),
    box(0,20.83,7.4,.46,.52,3.65,"moss"),
    box(0,20.77,11.56,6.22,.64,.74,"wood"),
    box(0,23.5,15.8,19.55,7.05,1.14,"wood"),
    box(0,27.65,16.6,19.75,2.93,.52,"tea"),
    box(0,26.77,13.29,19.04,1.03,.73,"ink"),
    box(0,27.5,14.15,19.15,2.12,.66,"wood"),
    ...[-9.2,9.2].flatMap(x=>[
      rod([x,27.84,.15],[x,27.84,14.5],1.12,"wood"),
      box(x,27.84,13.25,2.15,1.36,.76,"tea"),
      box(x,27.64,.79,1.22,1.24,.63,"deep",.2),
    ]),
    ...[-18,-13.8,-9.5,-5.2,4.9,9.2,13.5,17.8].map((x,i)=>
      rod([x,25.1,16.24+(i%3)*.22],[x,32.25+(i%2)*.64,16.24+(i%3)*.22],.81+(i%2)*.17,"wood")),
    ...[-15.4,-11.1,-6.2,2.8,7.6,12.0,16.8].map((x,i)=>
      rod([x,17.33,19.45],[x,21.46+(i%3)*.54,19.45],.64+(i%2)*.18,"tea")),
    ...[-15.9,14.12].flatMap((x,i)=>[
      rod([x,18.7,21.55],[x+.65,22.9+i*.39,21.05],.8,"tea"),
      box(x+.52,22.85+i*.39,21.18,.46,.7,.42,"deep"),
    ]),
    box(0,30.08,16.21,6.95,.64,2.0,"tea",.21),
    ...[-4,-2.1,0,2.1,4].map(x=>box(x,30.8,16.75,.54,.5,.43,"iv")),
    box(0,30.71,15.45,3.6,.53,.42,"tan"),
  ];
  function packColor(hex) {
    const rgb=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }
  function fortPalette(renderer) {
    const materials={
      tan:["#86725f","#ad8c70","#cfaa83"],ash:["#7a7363","#a39a87","#c4b59c"],
      wood:["#39291f","#604333","#815d47"],tea:["#594131","#85604a","#a67c59"],
      clay:["#895347","#af735d","#d5987e"],iv:["#a99b84","#c7b296","#e0c8a6"],
      moss:["#263b30","#3b5140","#6a795f"],deep:["#262722","#383b33","#4e5247"],
      ink:["#191c1a","#252b24","#343d34"],gold:["#876a3a","#b08a4e","#cea15c"],
    };
    const palette=[0];
    for(const [name,shades] of Object.entries(materials)) {
      const light=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      shades.forEach((color,i)=>{palette[light-2+i]=packColor(color);});
    }
    return palette;
  }

  const cliffWall=[
    //  上流から下流へ。各点に崖錐の外縁と壁の高さを置く。
    [-620,93,65],[-460,107,70],[-378,97,81],[-320,99,77],[-271,82,68],
    [-236,76,76],[-209,64,82],[-173,23,68],[-136,-88,53],[-111,-237,57],
    [-32,-277,61],[72,-298,71],[157,-304,66],[229,-321,69],[283,-334,88],
    [341,-348,111],[382,-378,104],[432,-351,122],[490,-355,125],[531,-378,115],
    [573,-421,83],[614,-411,118],[653,-381,142],[701,-390,138],[739,-400,127],
    [794,-439,93],[848,-401,147],[900,-400,155],[956,-391,152],[1001,-411,135],
    [1051,-445,108],[1100,-429,150],[1171,-414,160],[1240,-398,159],
    [1328,-433,127],[1424,-452,158],[1553,-440,176],[1690,-469,164],
  ];
  function northContour(level, setback, material, feather) {
    const edge=cliffWall.map(([u,v,crest],i)=>{
      const groove=Math.sin(i*1.76)*5+Math.sin(u/37)*4;
      return [u,v-setback-Math.max(0,level-crest)*2.45+groove];
    });
    return area(material,[...edge,[1800,-1235],[-720,-1235]],level,feather);
  }
  const cliffPockets=[
    [-244,21,7,9.6,16,true],[-217,19.8,6.7,8.3,17,true],
    [-263,29,3.2,3.8,5],[-235,38,5.1,4,7],[-193,28.6,3.3,3.5,6],
    [326,22,5.5,4.3,9],[354,29,4.6,5.8,7],[384,48,9.2,5.7,13],
    [423,42.5,5.7,4,11],[439,61,5.9,6.4,10],[468,33,5,5.2,8],
    [496,53,8.1,6.7,14],[524,34.5,3.7,3.6,5],[554,43,6.6,4.3,11],
    [627,50,5.2,4.85,9],[652,68.3,9.4,8.5,13],[685,44,5.1,5.9,8],
    [710,55.3,4.5,5.9,7],[762,71,7.1,5.8,11],[827,40,7.1,4.9,10],
    [848,62,8.3,6,12],[888,48,5.2,5.2,11],[905,82,6.8,6.7,14],
    [938,54,10.2,7,15],[961,47,3.8,3.1,9],[982,77,7.5,4.6,10],
    [1032,61,5.3,6.5,9],[1060,36,4.8,4,8],[1090,48.5,6.2,5.21,10],
    [1123,78.5,9.3,6.48,12],[1159,52,7.5,4.84,11],[1177,69,4.5,4.7,9],
    [1201,88,6.1,4.95,12],[1218,52,8.03,6.96,12],[1244,64,4.8,4.6,9],
    [1290,38,6.2,4.2,10],[1324,70.3,8.9,5.16,9],[1394,65,8,7,10],
  ];

  // 高さの異なる層を削って、谷壁に縦溝と奥のある穴を刻む。
  function detailCliffs(volume) {
    if(!volume.pixelColors) return;
    const {cell}=createFieldTerrainGrid();
    const {width,halfWidth,data,area:plane,count}=volume;
    const ramps=Object.fromEntries(Object.keys({snow:0,sand:0,haze:0,...terrain.colors}).map((name,i)=>[name,i*9+1]));
    const rock=["rock","talusRock","shelfRock","cliffRock","capRock","rockShadow"];
    const rockColors=new Set(rock.flatMap(name=>seq(9,ramps[name])));
    let crest=0;
    for(let row=0;row<width;row++) {
      const u=500+(row-halfWidth)*cell;
      if(u<cliffWall[0][0] || u>cliffWall.at(-1)[0]) continue;
      while(crest<cliffWall.length-2 && u>cliffWall[crest+1][0]) crest++;
      const [start,firstV]=cliffWall[crest], [end,lastV]=cliffWall[crest+1];
      const toe=firstV+(lastV-firstV)*(u-start)/(end-start);
      const first=Math.max(0,halfWidth-Math.ceil((toe+28)/cell));
      const last=Math.min(width-1,halfWidth-Math.floor((toe-180)/cell));
      const cavities=cliffPockets.filter(([x,,w])=>Math.abs(u-x)<w*1.16);
      for(let z=15;z<count-1;z++) {
        const layer=z*plane+row*width, elevation=z*cell-35;
        let edge=first;
        while(edge<last&&!data[layer+edge]) edge++;
        if(edge===last||!rockColors.has(data[layer+edge])) continue;
        const narrow=Math.sin(u*.128+Math.sin(u*.027)*1.4+elevation*.037);
        const broad=Math.sin(u*.037+Math.cos(u*.013)*1.18-elevation*.017);
        const gypsum=Math.sin(elevation*.145+Math.sin(u*.018)*1.52);
        const tone=Math.max(1,Math.min(7,Math.round(4.85+narrow*.70+broad*.9+gypsum*.55)));
        const layerRock=gypsum>.58 ? "capRock" : gypsum<-.76 ? "shelfRock" : "cliffRock";
        const groove=narrow>.81 && broad<.65 ? 1+Number(broad<-.42) : 0;
        let recess=0;
        for(const [center,high,wide,tall,depth,dwelling] of cavities) {
          const dz=elevation-high;
          const horizontal=(u-center)/(wide*(.95+Math.sin(elevation*.38+center)*.09));
          const vertical=dwelling ? Math.max(0,Math.abs(dz)-2.3)/(tall-2.3) : dz/tall;
          const profile=horizontal**2+vertical**2;
          if(profile<1) recess=Math.max(recess,Math.max(1,Math.round(depth*Math.sqrt(1-profile)/cell)));
        }
        const inset=Math.min(last-edge-1,groove+recess);
        for(let n=0;n<inset;n++) data[layer+edge+n]=0;
        for(let n=inset;n<Math.min(last-edge,inset+3);n++) {
          if(!data[layer+edge+n]) continue;
          const shade=recess ? ramps.cavityRock+Math.min(6,2+n-inset) :
            groove ? ramps.rockShadow+Math.max(0,tone-2) : ramps[layerRock]+tone;
          data[layer+edge+n]=shade;
        }
      }
    }
  }
  const oppositeRoad=[[-230,424],[-130,422],[54,427],[119,428],[200,440],[315,442],
    [445,451],[549,464],[710,451],[817,451],[980,445],[1170,437],[1280,432],[1460,429],[1590,415]];
  const northWalk=[[91,-133],[104,-203],[223,-211],[390,-217],[558,-262],[724,-248],[845,-246],[1010,-216]];
  const loopTrail=[[23,125],[-59,135],[-120,152],[-178,148],[-225,136],[-252,111],[-306,111],[-515,117]];

  function southContour(level, setback, material, feather) {
    const edge=[[-600,439],[-390,425],[-240,436],[-80,458],[125,471],[285,479],
      [441,477],[592,488],[755,480],[922,485],[1077,483],[1257,475],[1441,493],[1690,465]];
    return area(material,[...edge.map(([u,v],i)=>[u,v+setback+(setback/15)*Math.sin(i*1.8)]),
      [1750,1180],[-660,1180]],level,feather);
  }
  function buildBandelierCreek() {
    const center = [[-350,322],[-105,349],[74,340],[219,365],[400,353],[568,373],
      [746,355],[937,380],[1107,361],[1360,387],[1570,370]];
    const parkEnd = [530,337], bankEnd = [545,407];
    const parkWalk = [[520,206],[517,247],[522,285],[527,311],parkEnd];
    const bankWalk = [bankEnd,[547,424],[555,447],[576,464]];
    const grade = 35, waterLevel = 24.5, waterDrop = grade-waterLevel;
    const {pitch}=battleArt.camera;
    const colors = {
      creekBankGrass:"#889068",siltRock:"#9f9279",gravelRock:"#b6a78d",fineGravelRock:"#878779",
      creekShallowsWater:"#718d87",creekWater:"#547d7d",creekCurrentWater:"#405f65",
      bridgeAsphalt:"#85837a",bridgeStonePaving:"#c4b499",bridgeCurbPaving:"#a5987f",
    };
    const band = (material,north,south,level,edge) => area(material,[
      ...center.map(([u,v],i)=>[u,v-north[i]]),
      ...center.map(([u,v],i)=>[u,v+south[i]]).reverse(),
    ],level,edge);

    function bendAt(u) {
      const i=Math.max(0,center.findIndex(p=>p[0]>u)-1);
      const [[a,b],[c,d]]=center.slice(i,i+2);
      return b+(u-a)*(d-b)/(c-a);
    }

    function gravelBar(a,b,bank,width) {
      const u=a+(b-a)*.42;
      const at=(p,d)=>[p,bendAt(p)+d*bank];
      return [at(a,25),at(u-13,width+5),at(u+11,width),at(b,27),at(b-12,34),at(u-17,32)];
    }
    const gravel = [
      [-212,-142,-1,16],[-22,69,1,18],[166,270,-1,14],[285,396,1,18],
      [612,692,1,16],[698,796,-1,14],[865,980,1,17],[1011,1098,-1,15],
      [1158,1256,1,16],[1307,1391,-1,14],
    ];
    const features = [
      band("creekBankGrass",[45,42,45,43,47,43,45,49,42,49,45],[50,54,46,50,54,46,58,50,53,52,52],35,11),
      band("siltRock",[35,35,37,34,37,34,38,41,34,41,38],[39,43,38,42,43,37,47,39,44,44,39],31.5,7.4),
      band("gravelRock",[27,26,30,27,31,25,28,34,27,34,29],[33,36,30,38,33,34,40,32,37,36,33],31.5,4.8),
      band("fineGravelRock",[20,26,24,22,29,23,24,31,21,30,23],[28,31,25,35,27,30,36,27,33,31,27],28,3.6),
      band("creekShallowsWater",[17,23,19,19,25,22,20,27,18,25,20],[24,26,22,30,24,27,31,24,27,26,24],28,2.8),
      band("creekWater",[13,16,14,14,19,15,14,20,13,19,14],[18,20,16,24,18,22,25,17,23,19,20],waterLevel,2.5),
      band("creekCurrentWater",[3,6,7,4,9,7,4,9,4,7,4],[11,10,5,13,7,10,13,5,11,6,10],waterLevel,1.95),
      ...gravel.map(([a,b,shore,w])=>area("fineGravelRock",gravelBar(a,b,shore,w),28,3.9)),
      line("siltRock",parkWalk,12,35,4.5),
      line("bridgeCurbPaving",parkWalk.slice(0,4),9,35,2.4),
      line("stonePaving",parkWalk.slice(0,4),6.7,35,2.1),
      line("bridgeStonePaving",[[527,311],[528,324]],7.25,38.5,2.4),
      line("bridgeStonePaving",[[529,327],parkEnd],7.45,42,1.8),
      line("siltRock",bankWalk,10.5,35,4.8),
      line("bridgeAsphalt",bankWalk.slice(1),6.3,35,2.6),
      line("bridgeAsphalt",[[546,414],[548,429]],6.65,38.5,2.4),
      line("bridgeAsphalt",[bankEnd,[546,414]],7.15,42,1.85),
    ];

    const scale = 1.4;
    const length = Math.hypot(bankEnd[0]-parkEnd[0],bankEnd[1]-parkEnd[1]);
    const half = length/2;
    const middle = parkEnd.map((coordinate,i)=>(coordinate+bankEnd[i])/2);
    const [a,b] = [parkEnd,bankEnd].map(view);
    const angle = Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    const box = (x,y,z,w,d,h,material,round=0) =>
      `b ${x/scale} ${y/scale} ${(z+waterDrop)/scale} ${w/scale} ${d/scale} ${h/scale} ${round/scale} ${material}`;
    const beam = (p,q,r,color) => `l ${[...p,...q].map((n,i)=>(n+(i%3===2?waterDrop:0))/scale).join(" ")} ${r/scale} ${color}`;
    const sides = [-1,1];
    const abutments = sides.flatMap(s=>[
      box(s*(half-4.6),0,-4.0,6.9,7.75,6.56,"tea",.2),
      box(s*(half-4.43),0,-.65,6.15,7.54,4.96,"tan",.22),
      box(s*(half-4.3),0,4.1,6.29,7.7,.7,"ash",.16),
      ...[-5.2,-1.9,1.25,4.67].flatMap((y,i)=>[
        box(s*(half-10.68),y,.18,1.12,1.41,.97,i%2?"iv":"tan",.21),
        box(s*(half-11.05),y+.36,-2.44,.98,1.36,.86,i%2?"ash":"clay",.2),
      ]),
      ...sides.flatMap(t=>[-8,-3.6,1.4].map((x,i)=>
        box(s*(half+x),t*7.39,1.92-(i%2)*.51,1.43,.81,.84,i===1?"iv":"tan",.2))),
    ]);
    const bridge = [
      ...abutments,
      ...sides.map(s=>box(0,s*3.48,3.97,half+.14,.98,.82,"tea")),
      box(0,0,5.64,half+.05,6.1,1.36,"wood"),
      ...Array.from({length:18},(_,i)=>{
        const gap=(length-.55)/18, x=(i-8.5)*gap;
        return box(x,0,6.31,gap*.42,6.06,.43,i%4===2?"wood":"tan");
      }),
      ...sides.flatMap(s=>{
        const side=s*6.2;
        const posts=[-half+1.8,-23,-11.52,0,11.52,23,half-1.8];
        return [
          ...posts.map((x,i)=>beam([x,side,5.7],[x,side,13.22],i===0||i===6?1.12:.94,"wood")),
          beam([posts[0],side,12.7],[posts.at(-1),side,12.7],.91,"tan"),
          beam([posts[0],side,9.18],[posts.at(-1),side,9.18],.70,"wood"),
          ...[1,3,5].map(i=>beam([posts[i-1]+.53,side,7.45],[posts[i]-.12,side,12.45],.73,"tea")),
        ];
      }),
    ];
    const curb = [
      "b 0 0 .48 4.05 1.05 .57 .16 tan",
      "b -1.76 0 .94 1.24 1.10 .22 .12 ash",
    ];
    const cobbles = [
      "e -2.15 -.51 .66 2.45 1.93 1.59 tan",
      "e 1.21 .85 1.19 2.62 1.55 1.86 ash",
      "e 3.98 -1.57 .33 1.4 .99 1.12 tea",
      "e -4.91 -.62 .4 1.03 1.3 1.34 iv",
      "e .4 -2.74 .48 1.03 .87 1.17 tan",
    ];
    const props = [
      prop("石造橋台のある駐車場脇の木の歩道橋",bridge,[[...middle,scale,angle]]),
      run("橋台手前の石敷きの縁",curb,8.1,[
        [[519,296],[521,306],[523,316]],
        [[531,296],[533,307],[535,316]],
      ]),
      prop("浅瀬と礫浜に残る凝灰岩の転石",cobbles,[
        [-82,-21,1.26,53],[-34,22,.98,92],[24,16,.92,4],[57,26,1.13,43],[123,-21,1.27,18],
        [195,-19,1.21,62],[248,28,1.15,107],[306,22,1.12,31],[345,28,.99,78],[365,-26,1.27,11],
        [423,23,.91,82],[468,-25,1.31,34],[585,-25,1.24,58],[636,22,1.06,121],
        [673,28,1.28,25],[715,-16,.99,73],[808,28,1.23,54],[897,23,.93,11],[923,26,1.03,64],
        [1010,-25,1.26,114],[1055,-19,.95,85],[1129,26,1.29,27],[1198,23,1.05,4],
      ].map(([u,offset,size,heading])=>[u,bendAt(u)+offset,size,heading])),
    ];

    const reaches=center.slice(1).map(([u,v],i)=>{
      const [a,b]=center[i], du=u-a, dv=v-b;
      return {u:a,v:b,du,dv,length:Math.hypot(du,dv)};
    });
    const total=reaches.reduce((sum,r)=>sum+r.length,0);
    function waterPoint(length,offset) {
      for(const r of reaches) {
        if(length<=r.length) {
          const t=length/r.length;
          return [r.u+t*r.du-offset*r.dv/r.length,r.v+t*r.dv+offset*r.du/r.length];
        }
        length-=r.length;
      }
      return center.at(-1);
    }
    const waterShades = new Set(["creekWater","creekShallowsWater","creekCurrentWater"].flatMap(name=>{
      const rgb=Number.parseInt(colors[name].slice(1),16);
      return [.51,.64,.75,.85,.93,1,1.07,1.16,1.26].map(light=>{
        const [r,g,b]=[rgb>>16,rgb>>8&255,rgb&255].map(c=>Math.min(255,Math.round(c*light)));
        return (0xff000000 | b<<16 | g<<8 | r)>>>0;
      });
    }));
    const masks=new WeakMap();

    function paintMotion(ctx,scene,seconds) {
      const {width,height,middle,scale}=scene;
      let water=masks.get(scene);
      if(!water) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        water=Uint8Array.from(pixels,color=>waterShades.has(color));
        masks.set(scene,water);
      }
      const time=seconds??0;
      ctx.save();
      for(let i=0;i<41;i++) {
        const distance=(i*46.37+14+(13+(i%4)*2.75)*time)%total;
        const offset=(i*7%13)-6;
        ctx.fillStyle=i%7===1?"#d8d6b8":"#b1c0a9";
        ctx.globalAlpha=i%7===1?.67:.44;
        let previous=-1;
        for(let k=0;k<6+(i%5);k++) {
          if(k===4 && i%3) continue;
          const [side,depth]=view(waterPoint((distance-k*1.25+total)%total,offset));
          const x=Math.round(width/2+side*scale),y=Math.round(middle+(depth*pitch+waterDrop)*scale);
          const key=y*width+x;
          if(x>=0 && x<width && y>=0 && y<height && water[key] && key!==previous) {
            ctx.fillRect(x,y,1,1);
            previous=key;
          }
        }
      }
      ctx.restore();
    }

    return {
      colors,features,props,paintMotion,
      sources:[
        ["国立公園局・駐車場脇の木橋と両岸の歩道","https://npshistory.com/publications/band/bridge-replacement-ea-2015.pdf#page=17"],
        ["国立公園局・橋の整備決定","https://parkplanning.nps.gov/document.cfm?documentID=64711"],
        ["プラシャント・ジェイン撮影・休息所近くの丸太手すりと渓流","https://losalamosreporter.com/2024/09/06/bandelier-hit-hard-by-flash-flood-during-thursday-afternoons-severe-weather/"],
        ["国立公園局・フリホーレス川の水と植生","https://www.nps.gov/band/learn/photosmultimedia/vtft6.htm"],
      ],
    };
  }
  const creek=buildBandelierCreek();
  const district = (() => {
    const b = (x,y,z,w,d,h,material,edge=.12) => ["b",x,y,z,w,d,h,edge,material].join(" ");
    const l = (x,y,z,a,c,h,r,material) => ["l",x,y,z,a,c,h,r,material].join(" ");
    const every = (count,first,step) => Array.from({length:count},(_,i)=>first+i*step);
    const parkSide = heading+90;

    function roof(x,y,w,d,floor,material,parapet=1.65) {
      return [
        b(x,y,floor/2,w,d,floor/2,material,.18),
        b(x,y,floor-.1,w-.37,d-.37,.7,"wood",.1),
        ...[-1,1].flatMap(side=>[
          b(x,y+side*(d-.38),floor+parapet*.31,w,.73,parapet*.65,material,.16),
          b(x+side*(w-.36),y,floor+parapet*.31,.71,d,parapet*.65,material,.16),
        ]),
      ];
    }

    function tuffFront(x,y,width,face=1) {
      return [1.7,4.55,7.6].flatMap((z,row)=>every(Math.floor(width/2.25),x-width+2.3+row*.9,4.5)
        .filter(stone=>stone<x+width-1.2).map((stone,i)=>
          b(stone,y+face*.06,z,1.42+(i+row)%4*.20,.49,.58+(i*3+row)%5*.12,
            i%7===3?"ash":(i+row)%3===1?"tea":"tan",.22)));
    }

    function beams(xs,y,z,face=1) {
      return xs.map((x,i)=>l(x,y-face*.65,z,x,y+face*(2.1+(i%3)*.35),z-.20,.82,"wood"));
    }

    function drains(xs,y,z,face=1) {
      return xs.flatMap(x=>[
        b(x,y+face*1.31,z,1.51,2.56,.57,"wood"),
        ...[-1,1].map(side=>l(x+side*1.1,y-face*.55,z+.68,x+side*.98,y+face*3.91,z+.32,.53,"tea")),
        b(x,y+face*2.11,z+.47,.56,1.86,.21,"deep",.03),
      ]);
    }

    function timberWindow(x,y,z,w,h,face=1) {
      return [
        b(x,y+face*.14,z,w+.42,.67,h+.44,"wood"),
        b(x,y+face*.69,z,w,.44,h,"ink",.04),
        b(x,y+face*.87,z,.37,.26,h,"tea"),
        b(x,y+face*.82,z+.17,w,.32,.36,"moss"),
        b(x,y+face*.71,z+h+.5,w+.69,.74,.53,"wood"),
        b(x,y+face*.67,z-h-.47,w+.5,.67,.42,"ash"),
      ];
    }

    function doorway(x,y,w,h,face=1,open=false) {
      return [
        b(x,y+face*.26,h/2,w+.52,.62,h/2+.26,"wood"),
        b(x,y+face*.77,h/2,w,.47,h/2-.17,open?"ink":"deep",.05),
        b(x-(open?w*.61:0),y+face*1.02,h*.47,open?w*.31:.31,.35,h*.46,"wood"),
        b(x,y+face*.83,h+.21,w+.91,.9,.61,"wood"),
        b(x,y+face*1.07,.32,w+.68,1.25,.33,"ash"),
      ];
    }

    function portal(x,y,w,d,h,wall="tan") {
      return [
        b(x,y,h,w,d,.8,"wood"),
        b(x,y,h+1.55,w,d,.91,wall),
        ...[-1,1].flatMap(side=>[
          b(x+side*(w-1.0),y+d-.92,.55,1.4,1.15,.56,"ash"),
          l(x+side*(w-1.0),y+d-.92,.58,x+side*(w-1.0),y+d-.92,h-.31,.82,"wood"),
          b(x+side*(w-1.0),y+d-.92,h-.81,1.73,.9,.48,"tea"),
        ]),
        ...beams(every(Math.floor(w/2)+1,x-w+1.17,3.6),y+d,h-.35),
      ];
    }

    // B-9の小さな二つの入口と段違いの陸屋根。
    const comfort = [
      ...roof(-1,-5,12.55,12.0,13.25,"tan"),
      ...roof(5.05,7.2,6.52,9.3,10.45,"tea"),
      ...tuffFront(-1,7.04,11.96),
      ...doorway(-6.75,7.02,2.9,8.15,1,true),
      ...doorway(5.45,16.51,2.74,7.76,1,true),
      ...portal(-6.95,10.33,4.91,3.8,9.53),
      ...beams([1.05,4.96,8.35],16.6,8.96),
      ...drains([9.42],16.45,10.45),...drains([-10.7],7.0,13.10),
      ...timberWindow(7.1,-17.03,6.75,1.72,1.29,-1),
      b(-6.64,7.18,9.1,1.55,.5,.54,"deep"),
    ];

    const cabin = [
      ...roof(-5.2,-2.1,13.4,10.1,12.9,"tan"),
      ...roof(9.85,-1.6,7.6,8.4,10.7,"tea"),
      ...portal(-2.75,8.6,9.66,3.85,9.16),
      ...doorway(-7.4,8.0,2.69,7.44,1,true),
      ...doorway(10.2,6.76,2.51,7.23),
      ...timberWindow(2.7,8.02,5.8,2.37,1.72),
      ...drains([-15.1],7.94,12.65),
      ...beams([5.25,9.05,12.85,16.25],6.9,9.39),
    ];
    const cabinPortal = [
      ...portal(0,0,22.8,4.17,8.52,"tan"),
      ...[-8.4,7.7].flatMap(x=>[
        b(x,3.25,.52,1.41,1.13,.52,"ash"),
        l(x,3.25,.54,x,3.25,8.3,.86,"wood"),
        b(x,3.25,7.72,1.91,1.01,.49,"tea"),
      ]),
      ...drains([14.72],4.23,9.96),
    ];

    // 売店とロッジ中庭のポータル。石の暖炉と木組みを陸屋根から立ち上げる。
    const store = [
      ...roof(-14.4,-1.7,17.2,11.8,16.45,"tan"),
      ...roof(12.57,-2.64,13.95,10.7,13.47,"tan"),
      ...tuffFront(-14.4,10.15,16.5),...tuffFront(12.57,8.11,13.42),
      ...portal(-21.05,10.1,10.45,3.72,12.24),
      ...doorway(-21.0,10.08,4.51,10.13,1,true),
      ...timberWindow(-5.4,10.12,7.6,2.63,2.44),
      ...timberWindow(6.1,8.1,7.25,3.1,2.42),
      ...timberWindow(15.75,8.1,7.42,3.2,2.42),
      ...doorway(22.81,8.1,2.86,8.38),
      ...beams([-30.0,-24.7,-19.4,-14.1,-8.8,-3.5],10.1,14.35),
      ...beams([4.0,9.36,14.72,20.08,24.72],8.06,11.81),
      ...drains([-8.9],10.1,16.28),...drains([13.08],8.06,13.46),
      b(-1.46,9.41,10.45,2.42,2.11,10.45,"tan",.19),
      b(-1.46,9.41,20.84,2.79,2.42,.79,"ash",.18),
      l(-7.8,12.84,13.22,-5.0,15.12,13.22,.43,"wood"),
      b(-5.14,14.87,12.03,2.24,.55,1.16,"wood"),
      b(-5.14,15.25,12.04,1.36,.22,.24,"iv"),
    ];

    const dining = [
      ...roof(-.85,-.9,17.65,13.85,14.45,"tan"),
      ...roof(-11.6,3.9,5.53,9.7,16.67,"tan"),
      ...tuffFront(3.55,13.01,13.6),
      ...portal(-12.0,13.4,6.0,3.25,10.45),
      ...doorway(-11.7,13.67,3.4,8.86,1,true),
      ...[.0,7.42,14.7].flatMap(x=>timberWindow(x,13.0,7.83,2.93,2.60)),
      ...beams([-16,-11.04,-6.08,-1.12,3.84,8.8,13.76],13,12.47),
      ...drains([10.2],13,14.46),
    ];

    const quarters = [
      ...roof(-4.9,-4.75,15.1,10.22,16.26,"tea"),
      ...roof(3.43,3.87,16.89,10.06,12.06,"tan"),
      ...tuffFront(3.31,13.94,15.9),
      ...doorway(6.0,13.94,3.08,8.67,1,true),
      ...timberWindow(-7.7,13.94,6.9,2.33,1.78),
      ...timberWindow(15.68,13.94,6.9,2.36,1.67),
      ...beams([-10.0,-5.3,-.6,4.1,8.8,13.5,18.2],13.94,10.61),
      ...drains([-9.95,13.81],13.94,12.05),
      b(-10.19,-2.94,17.45,2.46,2.2,1.25,"ash"),
    ];

    // B-3は広場へ小窓側を向け、荷口は作業庭へ出る。
    const warehouse = [
      ...roof(-.95,.03,18.46,14.28,14.12,"tea"),
      ...roof(.10,-12.03,6.48,4.95,13.54,"tan"),
      ...tuffFront(-.94,14.32,17.98),...tuffFront(-.94,-14.27,17.98,-1),
      ...timberWindow(-9.3,14.31,8.4,2.49,1.75),...timberWindow(9.31,14.31,8.4,2.49,1.75),
      ...drains([-13.4,12.14],14.32,14.06),
      ...beams([-15.26,-10.86,-6.46,6.46,10.86,15.26],-14.25,12.16,-1),
      ...doorway(.08,-16.99,4.7,10.01,-1),
      b(-1.88,-17.68,4.55,.34,.32,4.38,"tea"),
      b(2.23,-17.68,4.55,.34,.32,4.38,"tea"),
      ...[-5.6,5].flatMap(y=>[
        b(17.7,y,8.13,.95,2.5,1.9,"ink",.05),
        b(18.28,y,10.31,.81,3.05,.61,"wood"),
        b(18.24,y,6.13,.91,2.93,.49,"ash"),
      ]),
      ...[-12.6,-2.7,6.9,11.13].map(y=>l(17.38,y,12.71,20.39,y,12.54,.98,"wood")),
    ];

    const courtWall = [
      b(0,0,2.5,5.42,1.04,2.5,"tan",.22),
      b(0,0,4.94,5.44,1.19,.62,"ash",.21),
      ...tuffFront(0,1.06,5.2).slice(0,3),
    ];

    const colors = {cccPatioPaving:"#c5b9a6",cccService:"#9c8972"};
    const features = [
      line("cccPatioPaving",[[40,151],[50,173],[55,194],[68,214]],8.1,35,1.7),
      area("cccPatioPaving",[[37,221],[49,211],[56,201],[63,198],[73,207],[74,220],
        [64,233],[49,235],[36,232]],35,1.9),
      line("cccPatioPaving",[[67,211],[44.8,227.7]],7.4,35,1.5),
      line("stonePaving",[[103,-203],[116.5,-212],[116.5,-226]],6.7,35,1.8),
      line("stonePaving",[[123,-214],[140,-215],[140,-228.4]],5.1,35,1.8),
      line("cccPatioPaving",[[136,-217],[145,-227],[186,-233],[221,-228],[237,-221]],6.1,35,1.55),
      area("cccPatioPaving",[[222,-212],[228,-232],[247,-238],[292,-238],[334,-239],
        [357,-250],[385,-247],[403,-238],[422,-238],[423,-224],[393,-212],[339,-213],[275,-206]],35,1.85),
      line("stonePaving",[[243.6,-236],[244,-215],[232,-211]],6.15,35,1.1),
      line("stonePaving",[[329.7,-237],[332,-219],[354,-219],[392,-222],[416.05,-241]],7.4,35,1.3),
      line("stonePaving",[[530,-250],[533,-231],[517,-229]],6.5,35,1.45),
      area("cccService",[[573,-269],[592,-289],[635,-297],[647,-337],[657,-326],[656,-284],[631,-268],[589,-255]],35,2.7),
      line("stonePaving",[[585,-260],[605,-267],[641,-275],[650,-299],[641.7,-321]],5.6,35,1.45),
    ];

    const props = [
      prop("B-9 石造便所と小さな木庇",comfort,[[33,218.1,1.46,heading]]),
      prop("B-23 二室の旧宿泊棟と軒下通路",cabin,[[126.1,-238.2,1.28,parkSide]]),
      prop("旧宿泊棟から売店へつながる木柱の通路",cabinPortal,[[186,-239.9,1.65,parkSide]]),
      prop("B-17 売店とロッジの暖炉・木柱の庇",store,[[283.7,-252.65,1.9,parkSide]]),
      prop("B-15 元食堂の太い梁と三連窓",dining,[[434.9,-263.85,1.62,parkSide]]),
      prop("B-15とB-16の低い渡り屋根",roof(0,0,8.15,6.87,10.5,"tea"),[[475.9,-270.0,1.43,parkSide]]),
      prop("B-16 元宿舎の段違いの屋根",quarters,[[521,-270.2,1.57,parkSide]]),
      prop("B-3 倉庫の小窓と作業庭の荷口",warehouse,[[616.65,-320.85,1.44,heading+180]]),
      run("ロッジ中庭の低い石垣",courtWall,10.75,[[[351,-237],[351,-249],[372,-252],[383,-250]],
        [[399,-246],[403,-237]]]),
    ];
    return {colors,features,props};
  })();

  const riparian = (() => {
    const colors = {
      picnicGrass:"#939460",picnicPaving:"#a79984",picnicGravel:"#b4a17f",picnicMark:"#c8bca4",
      picnicTrail:"#c9b18c",slopeTrail:"#dec49c",bankLeafLitter:"#867751",
    };

    // コットンウッド広場の引込は川沿いの道の山側に開く。
    const turnout = [[88,450],[104,444],[145,445],[187,451],[222,457],[245,462],
      [256,474],[243,484],[197,487],[146,480],[111,474],[88,462]];
    const picnicPath = [[166,465],[179,478],[220,493],[247,502],[267,519]];
    const climb = [
      [267,519,45.5],[237,536,49],[190,548,52.5],[195,558,56],[227,565,59.5],
      [283,566,59.5],[329,582,63],[339,594,66.5],[312,610,70],[251,621,73.5],
      [230,636,77],[268,651,80.5],[342,660,84],[395,677,87.5],[409,692,91],
      [387,708,94.5],[349,728,98],[389,751,101.5],[454,783,108.5],
    ];
    function gradedPath(points) {
      return points.slice(1).flatMap(([u1,v1,z1],i)=>{
        const [u0,v0,z0]=points[i], count=Math.max(1,Math.ceil(Math.hypot(u1-u0,v1-v0)/12));
        return seq(count).map(j=>{
          const a=j/count,b=(j+1)/count;
          return line("slopeTrail",[[u0+(u1-u0)*a,v0+(v1-v0)*a],[u0+(u1-u0)*b,v0+(v1-v0)*b]],
            7.2,z0+(z1-z0)*(a+b)/2,3.6);
        });
      });
    }

    const tableSites=[[134,485],[211,500],[286,494]];
    const features = [
      area("picnicGrass",[[74,447],[126,448],[213,457],[267,464],[322,491],[298,519],[247,528],[138,524],[88,499],[74,478]],38.5,15),
      area("picnicPaving",turnout,35,4),
      line("picnicPaving",[[92,433],[108,448],[142,458],[195,465],[230,457],[245,449]],7.7,35,3.2),
      ...[[134,453],[151,455],[168,459],[185,463]].map(([u,v])=>
        line("picnicMark",[[u,v],[u-1,v+8.5]],1.35,35,.85)),
      line("picnicTrail",picnicPath.slice(0,2),4.6,38.5,2.9),
      line("picnicTrail",picnicPath.slice(1,4),4.9,42,3),
      line("picnicTrail",picnicPath.slice(3),4.9,45.5,3),
      ...tableSites.map(([u,v])=>area("picnicGravel",[[u-13,v-8],[u+7,v-9],[u+13,v-1],
        [u+10,v+10],[u-9,v+10],[u-13,v+4]],42,3.6)),
      line("picnicTrail",[[133,469],[136,477],[134,485]],3.6,42,2.1),
      line("picnicTrail",[[236,482],[262,485],[286,494]],3.9,42,2.3),
      ...gradedPath(climb),
      area("bankLeafLitter",[[237,396],[258,391],[293,395],[324,402],[308,412],[261,414]],35,5),
      area("bankLeafLitter",[[694,399],[721,396],[752,399],[779,405],[758,415],[718,414]],35,4.5),
      area("bankLeafLitter",[[1013,398],[1047,391],[1079,397],[1109,412],[1088,423],[1030,418]],35,5),
    ];

    // ナローリーフ・コットンウッドは灰褐色の太い根元と、枝先が別々に上がる樹冠。
    const cottonCrowns = [
      {
        trunk:[-.9,1.2,18.8], girth:2.0,
        leaders:[[-7.5,2.2,24.5,5.6,4.6,7.1],[-2.7,6.3,29.5,4.1,4.5,5.5],
          [6.0,-3.7,24.7,6.1,5.1,6.1],[9.2,.8,20.8,5.2,4.2,4.7],[.3,-6.2,16.9,5.0,4.1,4.0]],
        tones:["gold","lime","gold","sun","moss"],
      },
      {
        trunk:[1.3,-.8,20.5], girth:1.73,
        leaders:[[-5.3,-4.4,25.1,5.7,4.9,6.2],[4.3,-1.1,30.1,5.0,4.2,6.5],
          [8.7,3.1,25.9,4.7,5.05,6.2],[.4,6.6,23.0,5.4,5.0,5.4],[-6.7,5.1,19.7,4.9,4.15,4.0]],
        tones:["lime","gold","gold","moss","lime"],
      },
      {
        trunk:[-1.2,-1.4,15.2], girth:2.33,
        leaders:[[-10.3,1.4,16.7,6.1,5.1,5.25],[-4.6,-4.5,24.1,6.2,5.5,5.8],
          [3.4,1.2,26.9,4.4,5.6,6.55],[10.2,4.0,21.5,6.3,4.45,5.15],[1.9,7.3,17.7,5.5,4.1,4.5]],
        tones:["moss","gold","lime","gold","lime"],
      },
    ];
    function cottonwood({trunk,girth,leaders,tones}) {
      return [
        taper(0,0,0,10.7,girth,girth*.68,.78,"wood"),
        rod([0,0,7.6],trunk,girth*.61,"tea"),
        rod([girth*.68,-.34,.1],[girth*.58,-.12,8.4],.58,"ash"),
        ...leaders.flatMap(([x,y,z,w,d,h],i)=>[
          rod([trunk[0]*.61,trunk[1]*.58,8.6+i*.9],[x*.76,y*.74,z-2.6],.84-(i%3)*.1,"wood"),
          rod([x*.65,y*.69,z-4.2],[x,y,z+2.2],.56,"tea"),
          ell(x*.83,y*.88,z-2,w*.97,d*.91,h*.72,(i%3===2)?"lime":"moss"),
          ell(x,y,z,w,d,h,tones[i]),
          ell(x+(i%2?1:-1)*w*.47,y-i%3+.6,z+h*.5,w*.59,d*.72,h*.52,tones[(i+1)%tones.length]),
          ell(x-w*.53,y+d*.43,z+h*.11,w*.51,d*.53,h*.54,tones[i]),
        ]),
      ];
    }
    const boxElder = [
      taper(0,0,0,9.4,1.18,.61,.85,"wood"),
      rod([0,0,4],[-3.7,1.1,13.1],.63,"wood"),rod([.1,0,3.7],[4.5,-2.4,11.9],.62,"tea"),
      rod([0,0,7],[1.2,3.1,13.5],.62,"tea"),
      ell(-3.49,1.9,13.2,3.7,3.2,4.1,"moss"),ell(-3.5,-1.5,15.4,3.05,2.82,3.8,"lime"),
      ell(4.1,-2.9,12.1,3.6,3.16,3.75,"moss"),ell(4.65,-2.1,14.5,2.83,2.6,3.05,"lime"),
      ell(1.9,3.9,15.5,3.56,3.55,3.51,"moss"),ell(-.2,.1,17.4,3.63,3.0,3.3,"lime"),
    ];
    const willow = [
      ...[[-4.5,1.6,8.8],[-1.2,-2.6,10.8],[2.3,2.2,8.4],[4.2,-.4,7.9]].flatMap(([x,y,z],i)=>[
        rod([.23*i-.4,0,.08],[x*.77,y*.8,z-1.35],.53,"tea"),
        ell(x,y,z,1.8+i%2*.38,2.24,3.3,i%2?"lime":"moss"),
        ell(x*1.3,y+.8,z-2.08,1.57,2.04,2.34,i%2?"moss":"lime"),
      ]),
    ];
    const pine = [
      rod([0,0,0],[.55,-.6,10.2],.96,"wood"),
      rod([.12,0,3.1],[-4.1,2.0,8.8],.63,"tea"),rod([.24,0,4.7],[4.9,-.7,8.8],.69,"wood"),
      ell(-4.5,1.7,8.7,4.8,3.95,3.91,"moss"),ell(4.8,-.5,9.2,5.4,4.14,4.14,"moss"),
      ell(-1.65,-2.4,11.6,4.77,4.05,3.8,"moss"),ell(1.45,2.0,12.9,4.02,4.12,3.54,"moss"),
      ell(.73,-.25,14.14,3.25,3.3,2.73,"lime"),
    ];
    const juniper = [
      rod([0,0,0],[.25,.2,6.1],.83,"wood"),rod([0,-.3,1.6],[-3.5,1.1,4.3],.61,"tea"),
      ell(-3.5,1.2,4.65,3.7,3.45,3.91,"moss"),ell(2.6,-.7,5.04,3.8,3.16,4.79,"moss"),
      ell(.2,-1.55,7.55,2.81,2.68,4.18,"moss"),ell(-1.84,2.3,6.4,2.63,2.83,3.06,"lime"),
      ell(.81,.24,9.54,1.95,1.98,2.62,"moss"),
    ];
    const table = [
      ...[-3.55,3.55].flatMap(x=>[
        rod([x,-2.35,0],[x,1.2,3.0],.54,"wood"),
        rod([x,2.35,0],[x,-1.2,3.0],.54,"wood"),
        box(x,0,1.48,.7,3.7,.48,"tea"),
      ]),
      ...[-1.2,0,1.2].map(y=>box(0,y,3.15,5.25,.56,.43,y===0?"tan":"tea")),
      ...[-3.08,3.08].map(y=>box(0,y,1.79,5.12,.69,.31,"wood")),
    ];
    const trailSign = [
      box(-1.7,0,2.64,.34,.4,2.64,"wood"),box(1.7,0,2.64,.34,.4,2.64,"wood"),
      box(0,0,4.44,2.31,.6,1.23,"tea"),box(0,.64,4.72,1.68,.38,.32,"iv"),
    ];

    const matureSites = [
      [[-4,400,1.72,48],[257,407,2.08,61],[698,409,1.87,95],[1010,415,1.90,27]],
      [[84,406,2.16,18],[318,478,1.88,124],[750,479,2.04,42],[1061,413,1.70,86]],
      [[-37,476,1.79,69],[171,545,1.97,19],[728,418,1.95,12],[1147,412,1.86,40]],
    ];
    const props = [
      ...cottonCrowns.map((crown,i)=>prop("秋のナローリーフ・コットンウッド "+(i+1),cottonwood(crown),matureSites[i])),
      prop("河畔の若いトネリコバノカエデ",boxElder,[
        [32,394,1.30,58],[114,410,1.51,49],[12,482,1.35,22],[318,508,1.26,26],
        [281,406,1.23,26],[352,458,1.36,100],[188,295,1.13,43],[352,301,1.04,119],
        [655,399,1.39,32],[784,408,1.34,58],[827,486,1.32,95],[929,398,1.24,46],
        [1051,461,1.33,105],[1094,428,1.45,17],[1251,413,1.48,78],[1280,486,1.36,21],
      ]),
      prop("礫に根を下ろすヤナギの株",willow,[
        [-50,395,1.30,78],[145,397,1.08,17],[165,401,1.16,47],[212,401,.92,33],
        [329,399,1.21,87],[396,402,1.02,16],[289,302,1.1,55],[311,309,.98,44],
        [439,316,.96,31],[652,393,.99,19],[669,398,1.13,78],[873,406,1.10,13],
        [897,402,1.24,51],[983,406,.98,18],[1019,406,1.09,47],[1164,397,1.30,96],
        [1202,407,1.02,80],[1254,411,.96,58],
      ]),
      prop("斜面の横に広がるピニョンマツ",pine,[
        [54,546,1.40,74],[97,590,1.38,25],[207,583,1.36,43],
        [277,631,1.44,83],[309,638,1.22,30],[379,596,1.49,48],
        [433,643,1.62,105],[458,622,1.42,26],[656,611,1.54,18],
        [784,628,1.32,97],[820,670,1.64,24],[952,630,1.51,39],[1009,698,1.40,94],
      ]),
      prop("土の斜面のジュニパー",juniper,[
        [13,533,1.13,47],[57,588,1.27,10],[91,611,1.08,54],[111,568,1.22,31],
        [188,598,1.15,50],[238,542,1.12,45],[268,556,1.33,19],[312,606,1.15,106],
        [339,657,1.29,78],[392,625,1.13,12],[407,614,1.28,57],
        [486,650,1.21,33],[504,666,1.14,84],[583,655,1.10,17],
        [718,639,1.28,51],[755,660,1.11,73],[846,645,1.26,28],[872,668,1.24,31],
      ]),
      prop("コットンウッド広場の木製ピクニック卓",table,[
        [...tableSites[0],1.58,heading+82],[...tableSites[1],1.51,heading+72],[...tableSites[2],1.61,heading+91],
      ]),
      prop("フリホリート園路の道標",trailSign,[[277,521,1.24,heading+45]]),
    ];
    return {colors,features,props};
  })();

  const terrain={
    type:"town",base:"land",path:"stone",
    colors:{
      sky:"#9b9c80",ground:"#ad9a77",road:"#939083",plaza:"#b0aa9a",plazaShade:"#a6a092",
      stonePaving:"#c7b39b",trail:"#cab18f",grass:"#8f8b5c",forestGrass:"#7e8055",
      meadowGrass:"#a09a63",rock:"#a78967",talusRock:"#a88763",shelfRock:"#bc956e",
      cliffRock:"#cf9c74",capRock:"#d3ac84",rockShadow:"#94705a",cavityRock:"#554236",roadEdge:"#827664",
      lanePaint:"#d0c7b3",...creek.colors,...district.colors,...riparian.colors,
    },
    walkableMaterials:["ground","road","plaza","plazaShade","stonePaving","trail","grass","meadowGrass","lanePaint","cccPatioPaving"],
    features:[
      northContour(49,0,"talusRock",23),northContour(63,23,"shelfRock",17),
      northContour(83,39,"cliffRock",10),northContour(103,47,"cliffRock",8),
      northContour(121,56,"capRock",10),northContour(139,69,"cliffRock",11),
      northContour(153,87,"shelfRock",18),northContour(170,120,"meadowGrass",33),
      area("talusRock",[[360,-400],[409,-408],[433,-365],[415,-332],[399,-306],
        [380,-314],[373,-351]],57,12.6),
      area("shelfRock",[[374,-400],[411,-408],[421,-370],[407,-337],[392,-325],
        [380,-355]],70,10.4),
      area("talusRock",[[671,-408],[727,-417],[763,-401],[750,-365],[720,-332],
        [693,-318],[685,-333],[710,-375]],59,15),
      area("shelfRock",[[697,-414],[735,-418],[745,-390],[724,-360],[709,-345],
        [699,-371]],76,12),
      area("talusRock",[[1026,-469],[1119,-441],[1136,-388],[1113,-341],[1074,-315],
        [1050,-330],[1078,-370],[1053,-413]],52.5,22),
      southContour(52.5,0,"meadowGrass",46),southContour(66.5,71,"forestGrass",46),
      southContour(84,145,"talusRock",52),southContour(105,224,"forestGrass",58),
      southContour(129.5,317,"meadowGrass",76),southContour(154,399,"shelfRock",91),
      area("grass",[[56,186],[450,160],[680,193],[1030,171],[1219,188],[1321,233],[1300,274],
        [1169,313],[878,317],[601,301],[386,285],[191,290],[66,273],[-35,218]],35,25),
      area("grass",[[94,-201],[333,-201],[576,-201],[823,-224],[1042,-244],[1197,-235],[1299,-208],
        [1180,-163],[912,-144],[444,-150],[187,-176]],35,19),
      area("plaza",[[34,-132],[62,-200],[198,-216],[480,-215],[751,-219],[997,-212],[1110,-176],
        [1140,-103],[1084,-49],[1013,-22],[1018,85],[988,181],[917,213],[622,224],[451,215],
        [295,211],[163,205],[58,197],[38,140]],35,8),
      line("plazaShade",[[61,-18],[173,-22],[338,-36],[589,-65],[843,-84],[1044,-113]],34,35,13),
      line("road",[[338,-144],[591,-151],[845,-154],[1002,-143],[1122,-120],[1278,-86],[1435,-68],[1623,-69]],35,35,12),
      line("road",[[175,128],[192,156],[226,184],[272,202],[384,206],[456,205],
        [490,182],[510,160],[543,142]],14.4,35,7.7),
      line("roadEdge",[[219,237],[227,218],[257,207],[391,212],[449,218],
        [470,235],[464,254],[440,270],[301,276],[248,264],[223,250],[219,237]],7.35,35,3.2),
      line("stonePaving",[[224,235],[232,222],[258,211],[389,217],[447,224],[464,236]],3.35,35,1.45),
      area("meadowGrass",[[229,237],[241,224],[266,216],[387,222],[444,230],
        [459,241],[453,254],[431,264],[303,269],[253,257],[231,248]],35,5.5),
      line("stonePaving",[[76,0],[123,5],[179,1],[249,-13]],17,35,5),
      line("stonePaving",northWalk,7.2,35,4.1),
      line("trail",loopTrail,5.6,35,3),
      line("trail",[[148,295],[262,301],[422,299],[522,285]],4.2,35,3),
      line("roadEdge",oppositeRoad,13.5,35,4),
      line("road",oppositeRoad,10.7,35,4),
      line("plazaShade",[[808,452],[842,464],[877,470],[902,463]],12,35,4),
      line("plazaShade",[[995,445],[1038,461],[1080,466],[1126,448]],11,35,4),
      ...[246,267,291,314,337,360,383,406,429,622,646,671,696,720].map(u=>
        line("lanePaint",[[u,167],[u+9,186]],2.9,35,.8)),
      ...[255,281,307,334,669,697,723,748,775].map(u=>line("lanePaint",[[u,-167],[u+9,-188]],2.9,35,.8)),
      ...[339,371,405,437].map(u=>line("lanePaint",[[u,-189],[u+9,-212]],3.05,35,.9)),
      ...district.features,...riparian.features,...creek.features,
    ],
  };

  const pine=[
    taper(0,0,0,18.7,1.15,.51,.87,"wood"),
    ...[[3.0,6.9],[6.2,5.76],[9.7,4.82],[12.5,3.99],[15.7,3.02]]
      .map(([z,w],i)=>taper(i%2*.33,-i*.09,z,7.2,w,.6,1-(i%3)*.06,i<2?"moss":"lime")),
    ell(-2.7,1.2,7.4,4.4,3.15,2.6,"moss"),ell(2.15,-1.27,10.5,3.93,3.11,2.26,"moss"),
  ];
  const boulder=[
    ell(-1.8,.3,1.4,5.2,3.9,2.64,"tea"),ell(1.5,0,1.81,4.46,3.44,2.71,"tan"),
    ell(-.34,1.19,2.83,3.9,2.34,1.95,"tan"),ell(3.9,.2,1.02,2.56,2.18,1.59,"clay"),
  ];
  const cairn=[
    taper(0,0,0,5.4,3.41,1.79,.81,"tan"),ell(-1.6,1.12,1.64,2.84,1.77,1.46,"tea"),
    box(.25,2.2,2.3,1.58,.52,1.05,"wood"),
  ];
  const islandBench=[
    ...[-3.05,3.05].map(x=>box(x,.17,1.03,.53,.84,1.05,"tea")),
    box(0,0,2.08,4.15,1.25,.43,"wood"),
    ...[-3.05,3.05].map(x=>rod([x,-.91,1.07],[x,-1.36,3.44],.39,"wood")),
    box(0,-1.25,3.48,4.06,.4,.55,"tea"),
  ];
  const islandGrass=[
    ...[-2.3,-1.1,.6,1.7,2.35].map((x,i)=>rod([x*.44,.2,0],[x,(i%3)-.6,1.7+(i%2)*1.26],.42,i%2?"moss":"lime")),
    ell(.17,.1,.55,2.18,1.23,.74,"moss"),
  ];
  function parkedCar(color, wagon=false) {
    const roofX=wagon ? -.6 : -.9, roofWidth=wagon ? 4.45 : 3.42;
    return [
      ...[-5.25,5.36].flatMap(x=>[-3.25,3.25].map(y=>ell(x,y,1.43,1.39,.84,1.45,"deep"))),
      box(0,0,2.75,8.9,3.81,1.62,color,.75),
      box(roofX,0,4.59,roofWidth,3.12,1.78,color,.64),
      box(roofX+roofWidth-.18,0,4.75,.58,2.86,1.36,"deep",.48),
      box(roofX-roofWidth+.05,0,4.67,.56,2.69,1.19,"deep",.41),
      ...[-2.88,2.88].flatMap(y=>[
        box(roofX-1.22,y,4.7,1.08,.38,.95,"deep",.16),
        box(roofX+1.27,y,4.7,1.15,.38,1,"deep",.15),
      ]),
      ...[-2.6,2.6].flatMap(y=>[
        box(8.66,y,3.04,.39,.80,.51,"foam"),box(-8.63,y,2.96,.44,.71,.52,"red"),
      ]),
    ];
  }
  const stallAngle=heading+109;
  const props=[
    prop("北岸斜面のポンデローサマツ",pine,[
      [109,-298,1.49,32],[143,-313,1.83,44],[166,-317,1.26,20],
      [365,-313,1.6,90],[375,-333,1.82,66],[413,-323,1.39,43],
      [475,-321,1.52,42],[555,-339,1.35,76],[671,-350,1.59,18],[701,-316,1.23,54],
      [771,-349,1.54,53],[797,-372,1.65,62],[885,-326,1.85,51],[902,-351,1.53,55],
      [924,-329,1.18,34],[1051,-324,1.57,92],[1183,-333,1.73,37],[1240,-312,2.00,14],
    ]),
    prop("駐車島のポンデローサマツ",pine,[[287,253,1.05,36],[419,253,1.13,78]]),
    prop("駐車島の木のベンチ",islandBench,[[323,247,1.18,heading+90],[385,246,1.08,heading+91]]),
    prop("駐車島の草株",islandGrass,[[249,235,1.23,63],[269,251,1.17,31],[302,257,1.43,78],
      [309,251,1.1,45],[347,254,1.31,85],[364,250,1.32,27],[405,249,1.56,52],[444,249,1.3,21]]),
    prop("広場に停まる青いワゴン",parkedCar("sky",true),[[354,-206,1.25,stallAngle]]),
    prop("広場に停まる銀の小型車",parkedCar("steel"),[[386,-203,1.12,stallAngle]]),
    prop("広場に停まる赤褐色の乗用車",parkedCar("wood"),[[420,-206,1.23,stallAngle]]),
    prop("崖錐に落ちた凝灰岩",boulder,[
      [-225,116,.99,46],[-206,114,1.22,111],[-162,36,.9,81],
      [375,-302,1.5,74],[397,-314,1.57,12],[407,-309,.85,33],[576,-382,1.22,20],
      [676,-342,1.25,68],[699,-316,1.64,59],[732,-330,1.16,32],
      [1034,-368,1.57,45],[1053,-361,1.06,81],[1069,-342,1.36,75],[1104,-357,1.21,36],
    ]),
    prop("旧橋跡と下流岸の転石",boulder,[
      [70,303,1.41,33],[95,304,1.13,56],[103,295,.81,42],[166,304,.89,13],
      [1015,313,1.48,76],[1047,310,1.2,33],[1082,304,1.6,64],[1112,303,.98,67],[1157,308,1.35,109],
    ]),
    prop("石積みの記念標",cairn,[[137,234,1.65,heading]]),
    ...district.props,...riparian.props,...creek.props,
  ];

  const sources=[
    ["国立公園局・ビジターセンターの正面写真","https://www.nps.gov/band/learn/news/images/Bandelier-VC-Temporarily-Closed.jpg"],
    ["国立公園局・玄関と崖を望む写真（図48・49）","https://npshistory.com/publications/band/ccc-nhl-clr.pdf#page=91"],
    ["国立公園局・CCC地区の敷地図と棟番号","https://irma.nps.gov/DataStore/FileSource/Get/2253579?filename=BAND1_019_002a.pdf#page=13"],
    ["国立公園局・園内案内図とフリホーレス渓谷","https://npshistory.com/publications/band/brochures/2022.pdf#page=2"],
    ["国立公園局・洪水後の橋と道路の決定書","https://parkplanning.nps.gov/document.cfm?documentID=64711"],
    ["米国農務省・2024年5月23日のフリホーレス渓谷","https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/exportImage?bbox=-106.2732,35.7765,-106.2670,35.7797&bboxSR=4326&imageSR=3857&size=1550,1000&format=jpg&f=image&bandIds=0,1,2&mosaicRule=%7B%22where%22%3A%22Name%3D%27m_3510614_se_13_030_20240523%27%22%7D"],
    ["国立公園局・凝灰岩の穴と崖錐","https://www.nps.gov/band/learn/photosmultimedia/mlt-stop-10.htm"],
    ["国立公園局・フリホーレス川と河畔林","https://www.nps.gov/band/learn/photosmultimedia/mltvt-stop-3.htm"],
    ["国立公園局・コットンウッド広場から上るフリホリート園路","https://www.nps.gov/band/planyourvisit/frijolito-loop-trail.htm"],
    ["米国地質調査所・谷の標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"],
    ...creek.sources.filter(([,url])=>url!=="https://parkplanning.nps.gov/document.cfm?documentID=64711"),
  ];
  registerRegionalField({
    country:"usa",id:35,name:"バンデリアのフリホーレス渓谷",
    site:"ロスアラモス近郊、バンデリア国定公園のフリホーレス渓谷",
    landmark:"バンデリア国定公園ビジターセンターの南東玄関",
    description:"南東の玄関に濃緑の扉と木の垂木がある。石造のビジターセンターを出ると、駐車広場の奥に売店と管理棟、手前にフリホーレス川が続く。細い木橋の対岸では、川沿いの道からコットンウッドの木立を経て、フリホリート園路が斜面を折り返す。谷の高さと施設の間隔を一画面に合わせ、駐車島を川側の縁に寄せた。",
    sources,terrain,props,fort,fortScale,
    build(art,kit) {
      const {renderer}=kit;
      const groundRenderer={...renderer,drawStack(canvas,volume,angle,options) {
        detailCliffs(volume);
        return renderer.drawStack(canvas,volume,angle,options);
      }};
      const field=buildJapanField(art,{...kit,renderer:groundRenderer},this);
      const volume=renderer.sculpt(fort.join(";"),1,1,fortBounds);
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...volume,pixelColors:fortPalette(renderer)},heading);
      field.drawEnemyFort=(ctx,x,y,scale)=>{
        const size=scale*fortScale;
        ctx.drawImage(canvas,Math.round(x+(doorY*sin-volume.frameHalf)*size),
          Math.round(y-(doorY*cos*pitch+volume.floor)*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      return {...field,hasMotion:true,paintMotion(ctx,scene,seconds) {
        field.paintMotion(ctx,scene,seconds);
        creek.paintMotion(ctx,scene,seconds);
      }};
    },
  });
})();
