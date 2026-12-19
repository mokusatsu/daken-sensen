"use strict";

(() => {

  const polandHeading=309;

  function polandModel(unit,originU=0,originV=0) {
    const parts=[];
    const xyz=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function add(type,values,material) {
      parts.push(type+" "+values.map(value=>Number(value.toFixed(3))).join(" ")+" "+material);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      if(u1<=u0||v1<=v0||z1<=z0)return;
      add("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l",[...xyz(...a),...xyz(...b),radius/unit],material);
    }
    function disk(u,v,z,height,radiusU,radiusV,material) {
      add("t",[...xyz(u,v,z),height/unit,radiusV/unit,radiusV/unit,radiusU/radiusV],material);
    }
    function prism(points,z0,z1,material) {
      const start=Math.min(...points.map(point=>point[0]));
      const end=Math.max(...points.map(point=>point[0]));
      const steps=Math.max(2,Math.ceil((end-start)/(unit*.68)));
      const x=Array.from({length:steps+1},(_,j)=>start+j*(end-start)/steps);
      for(let i=1;i<x.length;i++) {
        const u=(x[i-1]+x[i])/2,v=[];
        for(let j=0;j<points.length;j++) {
          const [a,b]=points[j],[c,d]=points[(j+1)%points.length];
          if(Math.min(a,c)<=u&&u<Math.max(a,c))v.push(b+(d-b)*(u-a)/(c-a));
        }
        if(v.length>=2)box(x[i-1]-.08,x[i]+.08,Math.min(...v),Math.max(...v),z0,z1,material);
      }
    }
    function beam(a,b,z0,z1,width,material) {
      const [x,y]=a,[u,v]=b,length=Math.hypot(u-x,v-y);
      if(!length)return;
      const n=(v-y)*width/(2*length),m=(x-u)*width/(2*length);
      prism([[x+n,y+m],[u+n,v+m],[u-n,v-m],[x-n,y-m]],z0,z1,material);
    }
    return {parts,box,rod,disk,beam,prism};
  }

  function polandFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("ヴィエリチカの断面素材の色が多すぎます");
        const names=new Map(entries.map(([name],i)=>[name,slots[i]]));
        const pixels=[0];
        for(const [,ramp] of entries)for(const hex of ramp) {
          const rgb=Number.parseInt(hex.slice(1),16);
          pixels.push((0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0);
        }
        palettes.set(colors,{names,pixels});
      }
      const {names,pixels}=palettes.get(colors);
      return {parts:parts.map(part=>part.replace(/\S+$/,name=>names.get(name)??name)),pixelColors:pixels};
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,...paint(asset.parts,asset.colors),frames:new Map(),
    }]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label);
      if(!item)return fallback(label,angle,size,stretch);
      const pixel=item.lattice?1.12:1.42;
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/pixel*8)/8));
      const key=angle+"/"+resolution+"/"+stretch;
      if(!item.frames.has(key)) {
        const bounds={
          radius:Math.ceil((item.bounds?.radius??35)*resolution*Math.max(1,stretch))+2,
          height:Math.ceil((item.bounds?.height??63)*resolution)+2,
        };
        const volume=renderer.sculpt(item.parts.join(";"),resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:item.pixelColors},angle,
          {depth:true,surface:item.surface,coarse:item.lattice===true});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function polandFortStamp(renderer,camera,fort,paint) {
    const yaw=camera.heading*Math.PI/180,du=fort.u-fort.sill,dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw);
    const depth=(du*Math.cos(yaw)-dv*Math.sin(yaw))*camera.pitch;
    const {parts,pixelColors}=paint(fort.parts,fort.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function wieliczkaGraduation() {
    const u=18,v=-10,sill=76,unit=1.42;
    const {parts,box,rod,beam,prism}=polandModel(unit,u,v);
    const colors={
      brush:["#383531","#4b443a","#625548"],
      brushDark:["#302e2c","#423b34","#554c42"],
      brushWarm:["#4a4137","#605345","#756453"],
      brushDry:["#5c5145","#736453","#8e7c67"],
      brine:["#73675b","#928579","#ad9b82"],
      charcoal:["#323230","#42413b","#514c43"],
      stone:["#777466","#969381","#b9b09a"],
      timberDark:["#624a36","#806146","#9a7959"],
      timber:["#826245","#a27c53","#c39a69"],
      larch:["#96714e","#ba946c","#dfb987"],
      endGrain:["#a08462","#c3a282","#e1c19c"],
      archWood:["#917959","#bfa27d","#e5c9a2"],
      archLip:["#a88f6d","#d5b993","#f0d8b4"],
      joint:["#684f36","#896746","#a7825d"],
      roof:["#5f4840","#7b5c4e","#99785f"],
      roofLight:["#795b4a","#997357","#b68e70"],
      roofEdge:["#473932","#634b3a","#835f48"],
      plaque:["#3f4946","#535e57","#747a6f"],
      plaqueEdge:["#67706b","#7f877c","#a3a096"],
    };
    const wallPath=[[68.9,-20],[69,-40],[61,-61],[44,-77],[23,-85],[0,-83],[-23,-73],
      [-37,-56],[-42,-33],[-42,-10],[-36,16],[-28,40],[-15,57],[1,64],
      [16,61],[25,48],[30,34],[42,28],[56,39],[68,36],[68.9,20]];
    const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

    function brushBands(a,b,width,top,index) {
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const [du,dv]=[(b[0]-a[0])/length,(b[1]-a[1])/length];
      const outer=[dv,-du];
      const brush=index%4===1?"brushWarm":index%4===2?"brushDark":"brush";
      const point=(along,cross)=>[a[0]+du*along+outer[0]*cross,a[1]+dv*along+outer[1]*cross];
      beam(point(-.6,0),point(length+.6,0),0,top,width,brush);
      beam(a,b,0,1.5,width+.8,"stone");
      for(let across of [-1,1]) {
        for(let k=0;k<Math.floor(length/2.6);k++) {
          const along=k*2.6+.82;
          const start=1.7+((index*17+k*13+7*across)%13+13)%13*.7;
          const end=top-1.75-((index*7+k*19)%6)*.6;
          const p=point(along,(width*.5-.13)*across);
          const q=point(along+.8,(width*.5-.02)*across);
          rod([...p,start],[...q,Math.min(top-.4,end)],.41,k%4===0?"brushDry":k%4===3?"brushDark":brush);
          for(let j=0;j<4;j++) {
            const z=2.35+((index*19+k*23+j*7)%Math.floor(top-3));
            const d=point(along-1.05,(width*.5+.05)*across);
            rod([...d,z],[...q,z+.31],.45,j===0&&k%4===1?"brine":j%2?"brushWarm":"brushDry");
          }
          const z=(index*11+k*17)%12+3.4;
          const next=point(along+1.7,(width*.5-.08)*across);
          beam(p,next,z,z+2.2+(index+k)%4,1.08,k%3===0?"brushDark":"brushWarm");
        }
      }
    }

    function gallery(a,b,base,asRoof=false) {
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const across=[(b[1]-a[1])/length,(a[0]-b[0])/length];
      const offset=(p,d)=>[p[0]+across[0]*d,p[1]+across[1]*d];
      beam(a,b,base-.4,base+.9,7.15,"timberDark");
      beam(a,b,base+.9,base+1.88,6.8,"timber");
      for(const side of [-2.85,2.85]) {
        const c=offset(a,side),d=offset(b,side);
        beam(c,d,base+3.05,base+4.32,1.5,"timberDark");
        beam(c,d,base+5.1,base+6.42,1.98,"larch");
        const n=Math.max(1,Math.round(length/12.2));
        for(let j=0;j<n;j++) {
          const [x,y]=at(c,d,j/n);
          box(x-.77,x+.77,y-.77,y+.77,base+.8,base+5.72,"timberDark");
        }
      }
      if(asRoof) {
        beam(a,b,base+8.55,base+9.5,7.9,"roofEdge");
        beam(a,b,base+9.5,base+10.5,7.12,"roofLight");
      }
    }

    for(let i=1;i<wallPath.length;i++) {
      const a=wallPath[i-1],b=wallPath[i];
      brushBands(a,b,5.5,22.25,i);
      gallery(a,b,22.25,i<4||i>16);
      if(i>1) {
        const [x,y]=a;
        prism([[x-2.8,y],[x,y-3.15],[x+2.8,y],[x,y+3.15]],21.8,23.8,"timber");
        const corner=(start,end,side)=>{
          const du=end[0]-start[0],dv=end[1]-start[1],length=Math.hypot(du,dv);
          return [x+side*dv/length,y-side*du/length];
        };
        for(const side of [-2.85,2.85]) {
          beam(corner(wallPath[i-2],a,side),corner(a,b,side),27.35,28.67,1.94,"larch");
        }
      }
    }

    const tower=[54,-47];
    const octagon=(radiusU,radiusV,shift=0)=>Array.from({length:8},(_,i)=>{
      const theta=Math.PI*(i/4+1/8);
      return [tower[0]+shift+radiusU*Math.cos(theta),tower[1]+radiusV*Math.sin(theta)];
    });
    const feet=octagon(18.7,22.4),body=octagon(16.85,20.8),deck=octagon(17.7,21.95);
    prism(feet,0,2.1,"stone");
    prism(feet,2.1,13.6,"brushDark");
    prism(octagon(18.1,22.1),13.15,27.4,"brush");
    prism(octagon(17.5,21.45),27,39.7,"brushDark");
    prism(body,39.2,46.98,"brush");
    for(let i=0;i<8;i++) {
      const a=feet[i],b=feet[(i+1)%8],c=body[i],d=body[(i+1)%8];
      for(let j=0;j<7;j++) {
        const p=at(a,b,j/7),q=at(c,d,(j+.27)/7);
        const z=4+(i*11+j*7)%14;
        const end=43-((i*7+j*3)%11);
        rod([...p,z],[...q,end],j%3===1?.78:.49,j%3===1?"brushDry":"brushWarm");
        for(let k=1;k<=4;k++) {
          const t=k/5,xy=at(p,q,t),offset=at(a,b,(j+.61)/7);
          const xy2=at(xy,offset,.22);
          const h=z+(end-z)*t;
          rod([...xy,h],[...xy2,h+.25],.45,k===2?"brine":"brushWarm");
        }
      }
    }

    prism(deck,46.7,48.5,"charcoal");
    prism(octagon(16.1,19.8),48.5,49.25,"brushDark");
    const roofLift=5.55;
    for(let i=0;i<8;i++) {
      const a=deck[i],b=deck[(i+1)%8],[x,y]=a;
      box(x-1.24,x+1.24,y-1.24,y+1.24,48.15,70.35+roofLift,"archWood");
      beam(a,b,50.1,51.5,1.54,"timber");
      beam(a,b,53.38,54.73,1.84,"archLip");
      const [q,r]=at(a,b,.49);
      box(q-.73,q+.73,r-.73,r+.73,48.5,54.6,"timber");
      const bracket=at(a,b,.27);
      rod([...a,66.45+roofLift],[...bracket,69.36+roofLift],.78,"timber");
    }
    prism(octagon(18.85,23),69.38+roofLift,70.3+roofLift,"roofEdge");
    prism(octagon(19.6,23.3),70.3+roofLift,71.06+roofLift,"timber");
    for(let j=0;j<5;j++) {
      const radius=1-j*.19;
      prism(octagon(19.45*radius,22.97*radius),71.01+roofLift+j*.64,71.73+roofLift+j*.64,j<3?"roof":"roofLight");
    }

    // The wood-lined passage and the pavement in front use the same zero level.
    const face=69.55;
    box(62.4,face,-21.9,-16,0,24.3,"brushDark");
    box(62.4,face,16,21.9,0,24.3,"brush");
    box(62.6,face-.05,-16.75,-15.2,0,9.75,"archWood");
    box(62.6,face-.05,15.2,16.75,0,9.75,"archWood");
    for(let z=2.05;z<9.7;z+=2.15) {
      box(63.2,face-.6,-16.28,-15.78,z,z+.49,"joint");
      box(63.2,face-.6,15.78,16.28,z,z+.49,"joint");
    }
    const half=16.05;
    for(let j=0;j<22;j++) {
      const a=-half+j*2*half/22,b=-half+(j+1)*2*half/22,mid=(a+b)/2;
      const z=9.15+13.65*Math.sqrt(Math.max(0,1-(mid/half)**2));
      box(62.85,face+.03,a-.08,b+.08,z+.12,26.87,j%6===0?"brushWarm":"brush");
      box(62.5,face-.23,a-.09,b+.09,z-1.39,z+.84,j%3===1?"larch":"archWood");
      box(face-.71,face+.72,a-.09,b+.09,z-.74,z+1.47,"archLip");
    }
    for(const q of [-16.03,16.03]) {
      box(face-.89,face+.71,q-.98,q+.98,0,9.86,"archLip");
    }
    box(62.65,face+.65,-22.2,21.9,26.42,27.65,"timberDark");
    box(face+.17,face+.61,-19.1,20.9,24.14,26.1,"plaque");
    box(face+.18,face+.68,-19.35,21.13,25.98,26.75,"plaqueEdge");
    for(const q of [-17.8,19.65])box(face+.11,face+.69,q-.55,q+.55,23.83,24.67,"plaqueEdge");
    gallery([66.25,-20.25],[66.25,20.25],27.15,true);
    return {u,v,sill,unit,parts,colors,bounds:{radius:58,height:60}};
  }

  function polandTerrain() {
    const cell=2.5,heading=309;
    const yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const survey={sill:237.72,parkingSouth:237.55,parkingMiddle:236.79,parkingNorth:235.42,street:234.97,
      circle:238.62,pondNorth:242.43,pondWest:242.84,pondEast:241.56,baths:247.02,shaft:248.67};
    const streetLevel=-9,pondLevel=12.5,bathsLevel=27.5,shaftLevel=25;
    const unitPerMetre=streetLevel/(survey.street-survey.sill);
    const circleLevel=(survey.circle-survey.sill)*unitPerMetre;
    const {noise,hash}=createFieldTerrainGrid();
    const court=[[68,-14],[67,-50],[39,-69],[5,-74],[-30,-51],[-34,-17],[-26,29],[-5,54],
      [16,53],[32,25],[50,25],[66,32],[71,20]];
    const pond=[[-31,318],[1,296],[32,300],[61,321],[94,339],[138,360],[178,391],
      [176,414],[153,427],[129,422],[101,406],[60,384],[28,362],[-4,349],[-30,348]];
    const apron=[[72,-24],[119,-33],[168,-34],[207,-29],[232,-13],[229,23],[179,29],[112,24],[72,25]];
    const lot=[[216,16],[262,-27],[405,-47],[507,-61],[637,-80],[707,-60],[735,-19],[750,26],
      [711,80],[631,116],[555,130],[506,119],[464,135],[382,130],[298,109],[224,68]];
    const circulation=[[183,-14],[213,27],[264,54],[347,75],[452,83],[556,72],[661,55],[719,39],
      [725,-8],[691,-34],[615,-49],[523,-40],[413,-22],[308,-10],[213,27]];
    const islandStrips=[[[279,34],[320,40],[344,42]],[[370,45],[413,47],[443,50]],
      [[486,53],[530,51],[550,48]],[[576,44],[618,36],[653,24]]];
    const parkingAprons=[[[262,17],[328,-2],[399,-13],[448,-11],[490,-22],[574,-34],[644,-38],[681,-16],
      [693,11],[679,43],[633,59],[567,65],[527,74],[449,81],[382,78],[330,67],[273,52],[258,35]]];
    const bayRuns=[
      [266,67,394,89,8,18],[426,92,527,85,7,19],[559,81,657,63,7,18],
      [268,3,373,-24,7,-18],[404,-32,522,-49,8,-15],[554,-53,661,-61,7,-16],
    ];
    const shaftCourt=[[281,441],[310,453],[428,447],[475,480],[493,531],[479,566],[428,560],
      [343,509],[313,500],[288,467]];
    const outerStalls=[[434,236],[449,238],[464,242],[476,248],[490,250],[517,251],[535,249],[547,243],[560,239]];
    const approach=[[68,0,0],[112,-1,0],[158,-9,0],[194,-11,0],[235,-9,0],[300,3,0],[392,25,0],
      [508,33,0],[612,23,0],[714,10,0],[798,-1,0],[873,-2,0],[925,0,0],[1001,0,0]];
    const road=[[406,-936,-19],[428,-837,-17.5],[469,-733,-15],[548,-634,-12.5],[650,-515,-11.5],[772,-404,-15],[886,-336,-12.5],
      [948,-245,-10],[985,-120,streetLevel],[1023,0,streetLevel],[1022,128,streetLevel],[987,266,-7.5],
      [946,380,8],[910,499,22.5],[877,687,27.5],[849,846,24],[827,1010,21]];
    const loopAccess=[[719,39,0],[796,58,0],[880,68,0],[948,72,0],[971,74,-2.5],
      [1001,66,-7.5],[1022.5,64,streetLevel]];
    const park=[[216,40,0],[201,81,0],[188,143,0],[156,196,0],[141,221,2.5],[154,228,2.5],
      [158,241,2.5],[154,256,2.5],[156,289,9],
      [193,331,15],[242,372,20],[255,400,22.5],[218,453,25],[167,498,27.5],[115,508,27.5],
      [90,518,27.5],[64,512,26],[35,478,24],[19,438,20],[-15,411,19],[-44,380,18]];
    const pondPath=[[193,331,15],[155,322,15],[110,306,15],[66,288,15],[22,278,15],
      [-20,282,15],[-50,313,15],[-61,342,15]];
    const pondTurn=[[141,221,2.5],[126,225,2.5],[121,242,2.5],[115,252,6],[93,258,10],[61,288,15]];
    const shaftPath=[[158,241,2.5],[201,245,5],[250,274,10],[285,315,16],[291,354,21],[304,392,24],
      [296,436,25],[313,473,25],[348,488,25],[401,494,25],[403,510,25],[415,522,25],
      [441,539,25],[464,550,25],[494,561,24]];
    const highPath=[[306,480,25],[250,512,27.5],[217,564,30],[267,615,32.5],[355,628,31.5],
      [435,587,28],[494,561,24],[574,571,26.5],[671,547,26.5],[752,496,23.5],[831,447,12],[914,425,12]];
    const bathsPath=[[115,508,27.5],[128,504,27.5],[128,492,27.5]];
    const pondFoot=[[-15,411,19],[20,411,17.5],[59,414,17.5],[98,427,17.5],
      [127,437,17.5],[159,442,20],[181,432,21],[204,419,22.5],[238,427,23.5]];
    const lowerBaths=[[35,478,24],[53,455,23],[78,444,22.5],[103,445,25],[124,446,27.5],[129.5,449,27.5]];
    const shaftDoor=[[401,494,25],[396,466,25],[396,461,25],[396,458,25]];
    const shaftRear=[[304,392,24],[333,398,25],[374,402,25],[396,408,25]];
    const smallShaftDoor=[[286,474,25],[286,489,25],[297,486,25],[306,480,25]];
    const sideParking=[[410,78,0],[410,108,0],[406,135,0],[399,172,0],
      [414,212,0],[469,236,0],[535,243,0]];
    const sideBays=[[415,225,0],[470,244,0],[536,247,0],[583,231,0]];
    const ticketPath=[[232,214,2.5],[243,223,2.5],[252,229,2.5],[264,239,2.5],[279,241,2.5],[201,245,5]];
    const houses=[
      {pad:[776,835,-454,-408,-15],entry:[[805.5,-411,-15],[803,-400,-15],[800,-385,-14.4]],
        yard:[[789,-416],[815,-417],[824,-408],[820,-399],[789,-401]]},
      {pad:[846,880,-424,-387,-15],entry:[[863,-390,-15],[856,-378,-15],[848,-366,-13.3],[841,-361,-13.5]],
        yard:[[849,-393],[872,-394],[874,-385],[861,-373],[845,-376]]},
      {pad:[1013,1056,-169,-130,-10],entry:[[1016,-149.5,-10],[1008,-143,-10],[1007,-126,-10],[982,-124,streetLevel]],
        yard:[[1001,-158],[1019,-159],[1025,-145],[1017,-139],[1000,-140]]},
      {pad:[1029,1070,-115,-77,-10],entry:[[1032,-96,-10],[1020,-103,-10],[1007,-126,-10]],
        yard:[[1016,-108],[1034,-107],[1037,-96],[1030,-88],[1015,-91]]},
    ];

    const colors={
      lawn:'#9aa67b',shortGrass:'#a2ab82',meadow:'#96a679',grove:'#8c9c76',shoreGrass:'#7c9272',
      bankStone:'#a19a81',bankWalk:'#bab39b',soil:'#9d9779',stoneEdge:'#afa58e',parkPath:'#c1b69b',parkEdge:'#a79e87',
      parkStep:'#b7ae98',stepNose:'#8d856e',apron:'#c9c1ad',apronJoint:'#b0a897',sill:'#daceb5',
      archFloor:'#a39987',courtStone:'#bfb8a8',courtJoint:'#a8a396',basinRim:'#9e9d8b',
      parking:'#a8a795',parkingBay:'#b4b5a7',parkingEdge:'#a5a694',parkingDrive:'#878f87',parkingLink:'#91988e',bayMark:'#dedaca',
      islandGrass:'#829475',islandLight:'#909d7d',islandEdge:'#b0ae9d',road:'#858b86',roadEdge:'#a5a698',
      roadMark:'#c6c7b5',terrace:'#bab39d',houseYard:'#a39e88',flowerSoil:'#8d956c',flowerEdge:'#c1b393',
      pondDeep:'#546e73',pondOpen:'#5b787a',pondShallow:'#728b80',pondRipple:'#829a8d',basin:'#64827e',
    };
    const water=new Set(['pondDeep','pondOpen','pondShallow','pondRipple','basin']);
    const grass=new Set(['lawn','shortGrass','meadow','grove','shoreGrass','islandGrass','islandLight']);
    const walkableMaterials=['ground',...Object.keys(colors).filter(name=>!water.has(name)&&name!=='basinRim')];
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(a,n)=>a-Math.floor(a/n)*n;
    const quantize=z=>Math.round(z/cell)*cell;

    function contains(points) {
      const u0=Math.min(...points.map(p=>p[0])),u1=Math.max(...points.map(p=>p[0]));
      const v0=Math.min(...points.map(p=>p[1])),v1=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<u0||u>u1||v<v0||v>v1)return false;
        let inside=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))inside=!inside;
        }
        return inside;
      };
    }
    function path(points,reach) {
      const size=91,bins=new Map();
      let cum=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v,length=Math.hypot(du,dv);
        if(!length)continue;
        const span={u,v,z,h,du,dv,length,cum};
        cum+=length;
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const key=x*128+y;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(span);
          }
        }
      }
      return (u,v)=>{
        let min=reach*reach,result=null;
        for(const s of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-s.u,b=v-s.v,t=clamp((a*s.du+b*s.dv)/(s.length*s.length));
          const d=(a-t*s.du)**2+(b-t*s.dv)**2;
          if(d>=min)continue;
          min=d;
          result={distance:Math.sqrt(d),side:(a*s.dv-b*s.du)/s.length,along:s.cum+t*s.length,z:mix(s.z,s.h,t)};
        }
        return result;
      };
    }
    const inPond=contains(pond),pondRim=path([...pond,pond[0]],64);
    const inCourt=contains(court),inApron=contains(apron),inLot=contains(lot),inShaftCourt=contains(shaftCourt);
    const bathPorch=contains([[111,443],[138,442],[146,448],[145,460],[114,460],[108,453]]);
    const frontYards=houses.map(({yard})=>contains(yard));
    const lane=path(circulation,30),medians=islandStrips.map(line=>path(line,24));
    const innerParking=parkingAprons.map(contains);
    const bays=bayRuns.map(([a,b,c,d,_count,depth])=>contains([[a,b],[c,d],[c+.9,d+depth],[a+.9,b+depth]]));
    const bayBreaks=[
      contains([[394,95],[426,98],[427,121],[394,122]]),contains([[527,91],[559,87],[560,110],[528,113]]),
      contains([[373,-32],[404,-39],[404,-65],[373,-58]]),contains([[522,-55],[554,-59],[554,-81],[522,-80]]),
    ];
    const ellipse=(u,v,a,b,w,h,theta=0)=>{
      const du=u-a,dv=v-b,c=Math.cos(theta),s=Math.sin(theta);
      return ((du*c+dv*s)/w)**2+((-du*s+dv*c)/h)**2;
    };
    const supportPads=[
      [-49,77,-88,70,0], [74,176,450,499,bathsLevel], [111,146,443,460,bathsLevel],
      [267,525,407,524,shaftLevel], [231,258,215,242,2.5],...houses.map(({pad})=>pad),
    ];
    const paths={approach,road,loopAccess,park,pondPath,pondTurn,pondFoot,shaftPath,highPath,bathsPath,lowerBaths,
      shaftDoor,shaftRear,smallShaftDoor,sideParking,sideBays,ticketPath,
      ...Object.fromEntries(houses.map(({entry},i)=>[`house${i+1}`,entry]))};
    const routeSpecs=[['approach',approach,16.3,'apron'],['road',road,17.2,'road'],['loopAccess',loopAccess,14,'parkingLink'],
      ['park',park,7.6,'parkPath'],['pond',pondPath,6.3,'parkPath'],['pondTurn',pondTurn,5.8,'parkPath'],['pondFoot',pondFoot,5.1,'bankWalk'],
      ['shaft',shaftPath,6.6,'parkPath'],['high',highPath,7.3,'parkPath'],['baths',bathsPath,5.9,'terrace'],
      ['lowerBaths',lowerBaths,5.6,'terrace'],['shaftDoor',shaftDoor,7.1,'terrace'],['shaftRear',shaftRear,4.8,'terrace'],
      ['smallShaftDoor',smallShaftDoor,5.3,'terrace'],
      ['sideParking',sideParking,12.5,'parkingDrive'],
      ['sideBays',sideBays,16,'parkingBay'],['ticket',ticketPath,5,'parkPath'],
      ...houses.map(({entry})=>['driveway',entry,4.65,'houseYard'])];
    const routes=routeSpecs.map(([name,points,width,material])=>({name,width,material,near:path(points,width+16)}));
    const stallMarks=outerStalls.flatMap(([u,v])=>[[[u-5.6,v-8],[u-5.6,v+8]],[[u+5.6,v-8],[u+5.6,v+8]]]);
    for(const [a,b,c,d,count,depth] of bayRuns) {
      for(let i=0;i<=count;i++) {
        const u=mix(a,c,i/count),v=mix(b,d,i/count);
        stallMarks.push([[u,v],[u+.85,v+depth]]);
      }
    }
    const marks=stallMarks.map(line=>path(line,3));
    const flat=(u,v)=>u>=54&&u<=946&&Math.abs(v)<=189;
    const atPad=(u,v,[a,b,c,d])=>Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
    function nearPath(u,v,margin=0) {
      return inApron(u,v)||inLot(u,v)||inShaftCourt(u,v)||routes.some(r=>(r.near(u,v)?.distance??Infinity)<=r.width+margin);
    }

    function terrainHeight(u,v) {
      const shoulder=215+7*Math.sin(u/84)+6*Math.cos(u/153),rise=120+25*Math.sin(u/149+1.1);
      const parkRise=(survey.pondNorth-survey.sill)*unitPerMetre;
      let south=smooth((v-shoulder)/rise)*(parkRise+3.6+4.5*Math.sin(u/145)+2.7*Math.cos(v/95));
      south+=smooth((v-450)/130)*(10.5+3.5*Math.cos(u/91));
      const north=-smooth((-v-218)/168)*(15+3*Math.cos(u/133))+8*smooth((-v-438)/153);
      const descent=streetLevel*smooth((u-948)/72)*(1-smooth((Math.abs(v)-151)/157));
      const outsidePlinth=Math.max(smooth((u-1003)/19),smooth((Math.abs(v)-28)/20));
      return south+north+descent*outsidePlinth;
    }

    function sample(u,v) {
      const coarse=noise(u/119,v/107),fine=noise(u/31,v/29),rim=pondRim(u,v)?.distance??Infinity;
      if(inPond(u,v)) {
        const line=mod(u*.19+v*.32,18+1.8*coarse)<.85;
        const material=rim<7.8+5*fine?'pondShallow':line&&coarse>.44?'pondRipple':coarse>.54?'pondOpen':'pondDeep';
        return {z:pondLevel,material};
      }
      const basin=ellipse(u,v,29,29,13,8,.55);
      if(basin<1.45)return {z:0,material:basin<.91?'basin':'basinRim'};

      let z=terrainHeight(u,v),material='lawn';
      if(v>218||v< -218)material=coarse<.36?'grove':coarse>.58?'meadow':'lawn';
      else if(coarse*.36+fine*.64>.59)material='shortGrass';
      if(rim<43) {
        const bank=pondLevel+2.5+2.5*smooth(rim/14);
        z=mix(bank,z,smooth((rim-10)/33));
        if(rim<6)material=fine>.54?'bankStone':'shoreGrass';
        else if(rim<17&&coarse>.42)material='shoreGrass';
      }
      const isBay=bays.some(test=>test(u,v));
      if(inLot(u,v)||isBay) {
        z=0;
        const d=lane(u,v)?.distance??Infinity;
        if(isBay)material='parkingBay';
        else if(d<12.2)material='parkingDrive';
        else if(d<16)material='parkingEdge';
        else if((innerParking.some(test=>test(u,v))||u>250&&u<675&&d<23)&&!bayBreaks.some(test=>test(u,v)))material='parking';
      }
      const medianDistance=Math.min(...medians.map(near=>near(u,v)?.distance??Infinity));
      if(medianDistance<=9.6)material=medianDistance>6.5?'islandEdge':fine>.53?'islandLight':'islandGrass';
      if(ellipse(u,v,485,-10,27,8,-.17)<1||ellipse(u,v,569,-21,19,7,-.21)<1)material='islandGrass';

      for(const {name,width,material:surface,near} of routes) {
        const r=near(u,v);
        if(!r||r.distance>width+13)continue;
        if(r.distance>width&&!grass.has(material)&&name!=='road')continue;
        z=mix(z,r.z,1-smooth((r.distance-width+1)/12));
        if(r.distance>width)continue;
        if(name==='road') {
          material=r.distance>.85*width?'roadEdge':r.distance<1.6&&mod(r.along,48)<15?'roadMark':'road';
          continue;
        }
        if(name==='park'&&r.z>14.2&&r.z<20.2&&r.distance<width-1.6) {
          material=mod(r.along,9.5)<2.8?'stepNose':'parkStep';
          continue;
        }
        if(name==='approach'&&inLot(u,v))continue;
        material=r.distance>width-1.8?(name==='loopAccess'?'parkingEdge':'parkEdge'):surface;
      }
      const smallCircle=ellipse(u,v,139,240,25,22);
      if(smallCircle<1) {
        z=mix(circleLevel,z,smooth((smallCircle-.76)/.24));
        material=smallCircle>.4?'terrace':smallCircle>.25?'stoneEdge':'shortGrass';
      }
      if(inShaftCourt(u,v)) {
        z=shaftLevel;
        material='terrace';
      }
      const ovalBed=ellipse(u,v,443,516,41,16,.54);
      if(ovalBed<1)material=ovalBed>.7?'flowerEdge':'flowerSoil';
      if(frontYards.some(test=>test(u,v)))material='houseYard';
      if(outerStalls.some(([a,b])=>Math.abs(u-a)<=7.9&&Math.abs(v-b)<=10.3)) {
        z=0;
        material='parkingBay';
      }
      if((isBay||material==='parkingBay'||material==='parkingEdge')&&
          marks.some(near=>(near(u,v)?.distance??Infinity)<2.27))material='bayMark';

      for(const pad of supportPads) {
        const gap=atPad(u,v,pad);
        if(gap<14)z=mix(pad[4],z,smooth(gap/14));
      }
      if(bathPorch(u,v)) {
        material='terrace';
        z=bathsLevel;
      }
      if(inApron(u,v)) {
        const joint=mod(u,8)<1.35||mod(v+1.8*Math.floor(u/8),6.5)<1.35;
        material=joint?'apronJoint':'apron';
        z=0;
      }
      if(inCourt(u,v)) {
        material=mod(.95*u+.17*v,7.7)<1.3||mod(v-.35*u,6.7)<1.25?'courtJoint':'courtStone';
        z=0;
      }
      if(u>=54&&u<70&&Math.abs(v)<=15.5)material='archFloor';
      if(u>=70&&u<=84&&Math.abs(v)<=17.1)material='sill';
      if(flat(u,v))z=0;
      if(u>=947&&u<=1004&&Math.abs(v)<=27)z=0;
      return {z,material};
    }

    const shadeSteps=[.72,.81,.89,.95,1,1.053,1.108];
    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const terrain={base:'land',color:colors.lawn,colors,shadeSteps,walkableMaterials,nearPath,paths,sample,survey,
      pond,pondLevel,streetLevel,outerStalls,plantsMaterial:[...grass],
      elevation(u,v){return quantize(sample(...snap(u,v)).z);},
      features:[{shape:'area',level:0,material:'lawn',points:[[54,-189],[946,-189],[946,189],[54,189]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=429,width=2*half+1,area=width*width,origin=12;
        const grid={...createFieldTerrainGrid(),cell,half,width,area},palette={},ramps={},names=[];
        for(const [name,color] of Object.entries(colors)) {
          const value=Number.parseInt(color.slice(1),16),rgb=[value>>>16,value>>>8&255,value&255];
          const swatches=ramps[name]=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const first=palette[name]=grid.ramp(...swatches);
          for(let i=0;i<swatches.length;i++)names[first+i]=name;
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),faces=new Uint16Array(area),raw=new Float32Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,{z,material}=sample(u,v);
          raw[i]=z;
          heights[i]=origin+Math.round(z/cell);
          highest=Math.max(highest,heights[i]);
          tops[i]=palette[material];
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i],m=names[tops[i]];
          const du=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(2*cell);
          const dv=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(2*cell);
          const light=water.has(m)?0:Math.round(Math.max(-2,Math.min(2,(du*.58-dv*.75)*2.0)));
          tops[i]+=4+light;
          const sides=grass.has(m)?m:m==='stepNose'?'stepNose':water.has(m)?'bankStone':'stoneEdge';
          faces[i]=palette[sides]+Math.max(2,3+light);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        function materialAt(u,v) {
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        }
        return {...baked,materialAt,nearPath,pond,pondLevel,streetLevel,isWater(u,v){return water.has(materialAt(u,v));},
          waterColors:[...water].flatMap(name=>ramps[name]),pondColors:['pondDeep','pondOpen','pondShallow','pondRipple'].flatMap(name=>ramps[name]),
          basinColors:ramps.basin};
      },
    };

    const assets=[],props=[];
    const treeColors={bark:['#504c3d','#746b53','#938769'],dark:['#4a674e','#617957','#7c8e62'],
      leaf:['#5b7757','#748863','#93a075'],light:['#68845d','#899962','#a8ae7c'],
      willow:['#607c50','#7b9060','#99a373']};
    const trunks=[[],[],[]],canopies=[25,30,21];
    const clusters=[[86,268,78,14,6],[125,420,69,26,10],[168,495,53,41,7],[238,338,50,38,13],
      [319,359,34,34,8],[169,569,78,45,9],[528,361,112,45,13],[535,540,88,53,10],[582,657,117,61,16],
      [798,345,81,30,10],[686,567,105,49,13],[856,538,92,57,11],[1089,484,103,58,11],
      [195,-244,75,38,9],[328,-298,106,31,13],[544,-298,88,44,10],[654,-391,59,38,11],[866,-377,60,29,12]];
    const planted=[];
    for(const [i,[cu,cv,ru,rv,count]] of clusters.entries()) {
      let placed=0;
      for(let j=0;j<200&&placed<count;j++) {
        const u=cu+(hash(j,i*7+5)*2-1)*ru,v=cv+(hash(j,i*7+7)*2-1)*rv;
        const type=Math.floor(hash(j,i*7+11)*3),size=.65+.48*hash(j,i*7+13),h=canopies[type]*size,z=terrain.elevation(u,v);
        const radius=h*.45+3;
        if(v>0?v-radius-(z+h)*1.77<192:v+radius+Math.max(0,-z)*1.77> -192)continue;
        if(inPond(u,v)||(pondRim(u,v)?.distance??Infinity)<radius+7||nearPath(u,v,7))continue;
        if(supportPads.some(pad=>atPad(u,v,pad)<radius+4)||planted.some(([x,y])=>Math.hypot(u-x,v-y)<11))continue;
        if(!grass.has(sample(u,v).material))continue;
        trunks[type].push([u,v,size,heading,null,1,z]);
        planted.push([u,v]);
        placed++;
      }
    }
    for(const [i,at] of trunks.entries()) {
      const label=`pl-kinga-tree-${i+1}`,h=canopies[i],sway=[2.4,-2.2,3.4][i];
      const ball=(x,y,z,a,b,c,tone)=>`e ${[x,y,z,a,b,c,tone].join(' ')}`;
      const limb=(x,y,z,a,b,c,r)=>`l ${[x,y,z,a,b,c,r,'bark'].join(' ')}`;
      const parts=[limb(0,0,.1,sway,.6,h*.73,1.05),limb(sway*.5,0,h*.39,-h*.25,h*.14,h*.68,.58),
        limb(sway*.6,0,h*.53,h*.25,-h*.13,h*.72,.59),
        ball(-h*.18,h*.12,h*.67,h*.26,h*.25,h*.27,'dark'),
        ball(h*.21,-h*.13,h*.73,h*.26,h*.24,h*.23,i===2?'willow':'leaf'),
        ball(-h*.12,-h*.14,h*.86,h*.26,h*.26,h*.24,'leaf'),
        ball(h*.12,h*.15,h*.87,h*.24,h*.25,h*.23,'light'),
        ball(sway,0,h*.95,h*.19,h*.19,h*.18,i===2?'willow':'light')];
      assets.push({label,parts,colors:treeColors,surface:true,bounds:{radius:17,height:h+6}});
      props.push({label,at});
    }
    return {terrain,assets,props};
  }

  function polandBuildings(terrain) {
    const assets=[],props=[];
    const colors={
      brick:["#865445","#a26551","#bb7f63"],brickDeep:["#71473c","#8e5947","#ad725b"],
      cream:["#ab9b7e","#cabd9e","#e5d7b7"],plaster:["#baa888","#d7c7a8","#edddbd"],
      stone:["#796f60","#9b8e77","#b8aa8d"],chalk:["#b5ab91","#d0c4a7","#e9ddc0"],
      glass:["#454c47","#5f6960","#828d7d"],doors:["#423a30","#5c5040","#7c6c55"],
      bathRoof:["#784c42","#965e50","#b47a64"],bathShade:["#63473f","#80554a","#9c6b59"],
      tile:["#9b6349","#b67b5a","#cd9775"],tileShade:["#795643","#986a51","#b5866a"],
      lead:["#575c56","#707870","#92978a"],leadShade:["#484f4c","#606a63","#7d8477"],
      timber:["#75503a","#92664a","#b38863"],timberDark:["#5e4030","#7b563d","#996c4e"],
      copper:["#6a4737","#885c46","#a47658"],rail:["#7b744e","#a19665","#beb082"],
      steel:["#51605f","#687775","#89948f"],steelLight:["#6c7873","#87978e","#acb4a8"],
      iron:["#414846","#585e58","#747b72"],garden:["#576445","#6c7d53","#89986a"],
      green:["#665f4a","#7e775f","#9c9676"],bloom:["#8d6555","#a6836b","#c4a78a"],
    };

    function stamp(name,originU,originV,radius,top,draw,options={}) {
      const [u,v]=options.at??[originU,originV];
      const unit=options.unit??1.65,model=polandModel(unit,originU,originV);
      draw(model,unit);
      const label=`pl-${name}`;
      assets.push({label,parts:model.parts,colors,lattice:options.lattice,
        bounds:{radius:Math.ceil(radius/unit)+3,height:Math.ceil(top/unit)+3}});
      props.push({label,at:[[u,v,unit,309,null,1,terrain.elevation(u,v)]]});
    }

    function wallFace({box},axis,plane,side,a,b,z,h,pigment,depth=1.1) {
      const x=plane+side*depth,back=plane-side*.58;
      if(axis==='v')box(a,b,Math.min(x,back),Math.max(x,back),z,h,pigment);
      else box(Math.min(x,back),Math.max(x,back),a,b,z,h,pigment);
    }

    function window(model,axis,plane,side,at,z,span,height,trim='chalk') {
      const a=at-span/2,b=at+span/2;
      wallFace(model,axis,plane,side,a-.68,b+.68,z-.35,z+height+.57,trim,1.16);
      wallFace(model,axis,plane,side,a,b,z+.25,z+height-.11,'glass',1.52);
      if(span>4.9)wallFace(model,axis,plane,side,at-.41,at+.41,z+.45,z+height-.14,trim,1.68);
      wallFace(model,axis,plane,side,a-.79,b+.79,z-.54,z+.23,trim,1.73);
    }

    function arch(model,axis,plane,side,at,z,span,height,trim,inside,pointed=false) {
      const r=span/2,crown=pointed?height*.34:Math.min(r,height*.35),shoulder=z+height-crown;
      function opening(outer,pigment,depth) {
        wallFace(model,axis,plane,side,at-r-outer,at+r+outer,z-.18,shoulder+.31,pigment,depth);
        const intervals=4;
        for(let i=0;i<intervals;i++) {
          const t=i/intervals,tip=pointed?1-t:Math.sqrt(1-t*t),width=r*tip+outer;
          wallFace(model,axis,plane,side,at-width,at+width,shoulder+crown*t-.18,
            shoulder+crown*(i+1)/intervals+outer*.83,pigment,depth);
        }
      }
      opening(.78,trim,1.08);
      opening(0,inside,1.51);
    }

    function roof(model,limits,z,rise,sun,shade,style='gable',axis='u') {
      const {box,rod}=model,[u0,v0,u1,v1]=limits,eave=1.32;
      const a=axis==='u'?u0:v0,b=axis==='u'?u1:v1;
      const low=axis==='u'?v0:u0,high=axis==='u'?v1:u1,mid=(low+high)/2;
      const cross=(high-low)/2+eave,length=b-a;
      const cap=style==='hip'?Math.min(cross*.8,length*.26):0;
      function slab(x0,x1,y0,y1,bottom,top,pigment) {
        if(axis==='u')box(x0,x1,y0,y1,bottom,top,pigment);
        else box(y0,y1,x0,x1,bottom,top,pigment);
      }
      slab(a-eave,b+eave,mid-cross,mid+cross,z-.58,z+.65,shade);
      const count=Math.ceil(rise/1.35);
      for(let i=0;i<count;i++) {
        const t=i/count;
        const width=cross*(style==='mansard'&&t<.57?1-t*.27/.57:style==='mansard'?.73*(1-t)/.43:1-t);
        const inset=cap*t,bottom=z+t*rise-.38,top=z+(i+1)/count*rise+.38;
        slab(a-eave+inset,b+eave-inset,mid-width,mid,bottom,top,sun);
        slab(a-eave+inset,b+eave-inset,mid,mid+width,bottom,top,shade);
      }
      if(axis==='u')rod([a-eave+cap,mid,z+rise],[b+eave-cap,mid,z+rise],.56,shade);
      else rod([mid,a-eave+cap,z+rise],[mid,b+eave-cap,z+rise],.56,shade);
    }

    stamp('salt-baths',111,456,57,36,model=>{
      const {box}=model;
      box(65,157,439,472,0,1.36,'stone');
      box(65.17,156.83,439.17,471.83,1.03,3.7,'brickDeep');
      box(65.65,156.35,439.5,471.5,3.45,14.65,'cream');
      for(const v of [439.4,471.55]) {
        box(65.45,156.55,v-.71,v+.71,3.25,4.18,'brick');
        box(65.3,156.75,v-.7,v+.7,11.9,13.44,'chalk');
        for(const u of [68.5,87.3,100.5,130.4,143.9,153.3])box(u-.8,u+.8,v-.65,v+.65,3,13.2,'brick');
        for(const u of [74,81.5,92.6,97.5,133.5,139.2,147.4,152.2])
          window(model,'v',v,v<450?-1:1,u,5.8,3.65,5.25,'chalk');
      }
      for(const u of [65.1,156.9])for(const v of [446.65,461.2])window(model,'u',u,u<111?-1:1,v,5.6,4.9,5.55);
      roof(model,[65,439,157,472],14.6,11.65,'bathRoof','bathShade','mansard');
      for(const u of [79.75,94.4,138.8,150.1]) {
        box(u-3.5,u+3.5,464.3,470.2,18.55,21.9,'brickDeep');
        window(model,'v',470.2,1,u,18.8,4.1,3.04,'timberDark');
        box(u-4.0,u+4.0,463.7,471.05,21.5,22.65,'bathShade');
      }

      // The restored central bay has a curved brick gable above three park-side openings.
      box(103,128,434,480,0,1.85,'stone');
      box(103.1,127.9,434.15,479.85,1.54,4.33,'brickDeep');
      box(103.2,127.8,434.35,479.6,3.98,21.75,'brick');
      roof(model,[103,434.5,128,479.5],21.2,10.4,'bathRoof','bathShade','gable','v');
      const outline=[[12.6,20.6,23.5],[11.2,23.25,26.25],[9.8,26.02,28.34],
        [7.8,28.14,30.33],[5.5,30.11,31.85],[3.3,31.62,33.3],[1.7,33.07,34.78]];
      for(const [plane,side] of [[434.2,-1],[479.8,1]]) {
        for(const [span,lo,hi] of outline)wallFace(model,'v',plane,side,115.5-span,115.5+span,lo,hi,'brick',1.1);
        wallFace(model,'v',plane,side,112.85,118.15,32.15,32.56,'brickDeep',1.4);
        window(model,'v',plane,side,115.5,26.32,3.7,4.65,'chalk');
        for(const u of [107.7,115.5,123.3])window(model,'v',plane,side,u,13.05,3.73,6.15);
        for(const u of [104.75,126.25])wallFace(model,'v',plane,side,u-.9,u+.9,2.2,12.7,'chalk',1.24);
      }
      wallFace(model,'v',434.1,-1,104.32,126.7,1.25,11.2,'plaster',1.38);
      wallFace(model,'v',433.4,-1,108.05,122.95,10.7,13.05,'chalk',1.1);
      for(const [u,w,h] of [[108,4.4,6.9],[115.5,6.8,8.65],[123,4.4,6.9]])
        arch(model,'v',432.7,-1,u,.91,w,h,'chalk','doors');
      box(104.9,126.2,430.35,434.5,0,.96,'stone');
      box(106.28,124.72,431.23,434.4,.69,1.44,'chalk');
      for(const u of [108,115.5,123])window(model,'v',479.83,1,u,4.15,4.05,5.88,'chalk');
      for(const [u,v] of [[91.5,452],[135.5,457]]) {
        box(u-1.55,u+1.55,v-1.6,v+1.6,23.6,28.2,'brickDeep');
        box(u-1.82,u+1.82,v-1.9,v+1.9,27.5,28.5,'chalk');
      }
    },{at:[125,473]});

    stamp('danilowicz-shaft-house',374,435,76,33,model=>{
      const {box}=model;
      box(308,436,419,454,0,1.65,'stone');
      box(308.45,435.55,419.45,453.55,1.4,13.65,'cream');
      for(const side of [-1,1]) {
        const v=side>0?453.64:419.36;
        wallFace(model,'v',v,side,309,435,11.78,13.29,'chalk',.65);
        for(const u of [315.5,326.8,338.15,349.55,361.35,372.65,416.6,428.6])
          window(model,'v',v,side,u,4.05,5.55,6.85);
      }
      for(const u of [308.45,435.55])window(model,'u',u,u<370?-1:1,439,4.1,5.85,6.8);
      roof(model,[308,419,436,454],13.65,9.5,'tile','tileShade','hip');
      box(381,411,411,458,0,2.2,'stone');
      box(381.27,410.73,411.36,457.64,1.75,22,'plaster');
      roof(model,[381,411,411,457.5],21.5,9.42,'tile','tileShade','gable','v');
      for(const side of [-1,1]) {
        const v=side>0?458.1:410.92;
        for(let i=0;i<6;i++) {
          const half=15.15*(1-i/6),z=21.65+i*1.54;
          wallFace(model,'v',v,side,396-half,396+half,z-.13,z+1.75,'chalk',1.02);
          const inset=Math.max(.4,half-1.5);
          wallFace(model,'v',v,side,396-inset,396+inset,z-.15,z+1.45,'plaster',1.18);
        }
        for(const u of [387.1,396,404.9])window(model,'v',v,side,u,13.8,4.72,6.59);
        wallFace(model,'v',v,side,387.15,404.85,11.65,12.82,'chalk',1.45);
        for(const u of [381.92,409.82])wallFace(model,'v',v,side,u-.7,u+.7,1.6,21.3,'chalk',1.29);
      }
      wallFace(model,'v',458.66,1,390.65,401.35,.85,8.9,'doors',1.55);
      wallFace(model,'v',458.66,1,391.7,400.3,3.9,8.4,'glass',1.72);
      for(const u of [390.15,396,401.85])wallFace(model,'v',458.66,1,u-.42,u+.42,1.05,9.2,'chalk',1.95);
      wallFace(model,'v',458.5,1,383.9,408.0,9.35,10.62,'leadShade',2.58);
      box(389.15,402.85,457.9,462.25,0,1.02,'chalk');
      wallFace(model,'v',411.08,-1,392.3,399.7,.68,8.55,'doors',1.14);
      box(391.05,400.95,407.74,411.69,0,.88,'chalk');
      wallFace(model,'v',458.08,1,389.6,402.4,23,24.25,'iron',1.27);
      box(394.05,397.95,458.01,459.18,25.25,27.85,'chalk');
    });

    stamp('danilowicz-headframe',394,432,27,60,(model,unit)=>{
      const {box,rod,parts}=model;
      // The narrow enclosed upright rises beside paired inclined steel legs and the covered landing.
      box(389.9,396.1,428.8,434.25,0,39.5,'steel');
      box(389.5,390.89,428.55,434.48,13.9,40.25,'steelLight');
      box(389.6,396.59,433.75,435.2,0,39.9,'iron');
      for(const [a,b] of [[427.6,426.9],[438.65,446.05]]) {
        rod([415.4,b,2],[397.3,a,46.4],1.91,'steelLight');
        rod([414.3,b-.12,1.09],[396.6,a-.05,44.8],.92,'steel');
        box(412.8,418.05,b-2.05,b+2.05,0,2.56,'stone');
      }
      rod([408.4,427.2,18.2],[408.4,443.9,18.2],.89,'steel');
      rod([404.1,427.52,30.1],[404.1,442.45,30.1],.91,'steel');
      box(387.65,400.4,426.15,439.55,39.55,41.48,'iron');
      box(386.85,403.05,425.65,440.5,46.1,47.75,'steelLight');
      for(const u of [388.0,401.7])for(const v of [426.67,439.6])rod([u,v,47.11],[u,v,56.7],.91,'steel');
      for(const z of [49.72,51.38]) {
        rod([388,439.9,z],[402.05,439.9,z],.53,'rail');
        rod([402.05,426.5,z],[402.05,439.9,z],.53,'rail');
      }
      for(const v of [431.58,437.74]) {
        parts.push(`r ${(432-v)/unit} ${3.5/unit} ${42.16/unit} ${4.75/unit} ${.83/unit} x iron`);
      }
      rod([397.5,429.7,42.16],[397.5,439.14,42.16],.85,'steelLight');
      box(386.1,403.35,424.9,441.05,56.4,57.72,'iron');
      box(386.52,402.93,425.23,440.71,57.38,58.06,'steelLight');
    },{lattice:true});

    stamp('paderewski-shaft-house',287,462,23,34,model=>{
      const {box,rod}=model;
      box(273,301,449,474,0,1.65,'stone');
      box(273.53,300.47,449.55,473.45,1.42,11.85,'timber');
      for(const v of [449.2,473.65]) {
        for(const u of [275.25,280.7,286.55,292.35,298.35])
          wallFace(model,'v',v,v<460?-1:1,u-.38,u+.38,1.7,11,'timberDark',.59);
      }
      for(const u of [274,300.0]) {
        for(const v of [454.1,460.7,467.1])window(model,'u',u,u<287?-1:1,v,4.0,3.36,5.0,'timberDark');
      }
      roof(model,[273,449,301,474],11.5,9.1,'copper','timberDark','gable','v');
      for(let i=0;i<6;i++) {
        const half=13.4*(1-i/6),z=11.6+i*1.47;
        wallFace(model,'v',474,1,287-half,287+half,z-.14,z+1.61,'timber',.88);
      }
      for(const [u,w] of [[279.9,3.8],[287,6.55],[294.2,3.8]])arch(model,'v',474.1,1,u,1.0,w,8.62,'timber','doors',true);
      for(const u of [283.5,290.5])window(model,'v',474.4,1,u,13.25,3.24,4.1,'timberDark');
      box(282.9,291.1,473.95,477.1,0,1.0,'timberDark');
      box(284.3,289.7,458.4,464.4,18.2,26.4,'timberDark');
      for(const z of [22.1,23.62,25.0])box(284.05,289.95,458.14,464.66,z,z+.65,'copper');
      for(let i=0;i<6;i++) {
        const d=3.85*(1-i/6),z=25.8+i*1.15;
        box(287-d,287+d,461.4-d,461.4+d,z,z+1.38,'copper');
      }
      rod([287,461.4,32.6],[287,461.4,34.1],.52,'iron');
    });

    function smallBuilding(name,[u0,v0,u1,v1],h,rise,wall,cover,shade,style,doorSide=1,doorAxis='v') {
      const u=(u0+u1)/2,v=(v0+v1)/2,axis=style==='gable'&&u1-u0<v1-v0?'v':'u';
      stamp(name,u,v,Math.hypot(u1-u0,v1-v0)/2+3,h+rise+2,model=>{
        const {box}=model,alongU=doorAxis==='v',face=alongU?(doorSide>0?v1:v0):(doorSide>0?u1:u0);
        const facadeStart=alongU?u0:v0,facadeEnd=alongU?u1:v1,width=facadeEnd-facadeStart,center=(facadeStart+facadeEnd)/2;
        box(u0,u1,v0,v1,0,1.4,'stone');
        box(u0+.3,u1-.3,v0+.3,v1-.3,1.19,h,wall);
        for(const x of [facadeStart+width*.22,facadeEnd-width*.22])
          window(model,doorAxis,face,doorSide,x,h*.32,Math.min(4.4,width*.15),h*.42,wall==='timber'?'timber':'chalk');
        wallFace(model,doorAxis,face,doorSide,center-2.1,center+2.1,1.0,h*.69,'doors',1.2);
        wallFace(model,doorAxis,face,doorSide,center-2.55,center+2.55,0,1.07,'stone',2.12);
        if(alongU&&width>30)window(model,'u',u1,1,v,3.3,4.9,h*.47);
        if(!alongU)for(const x of [u-6.2,u+6.2])window(model,'v',v1,1,x,3.3,4.9,h*.47);
        roof(model,[u0,v0,u1,v1],h,rise,cover,shade,style,axis);
        if(h>12) {
          const vent=u+(u1-u0)*.18;
          box(vent-1.15,vent+1.15,v-1.25,v+1.25,h+rise*.52,h+rise+.72,'brickDeep');
        }
      });
    }

    smallBuilding('garden-pavilion',[469,500,488,517],8.9,5.65,'cream','tile','tileShade','hip',-1);
    smallBuilding('shaft-office',[481,453,523,482],11.35,9.6,'plaster','tile','tileShade','hip');
    smallBuilding('park-booth',[234,219,254,239],7.55,4.6,'timber','lead','leadShade','gable',-1);

    const roadside=[
      [[779,-451,832,-411],16.5,12,'cream','tile','tileShade','hip'],
      [[849,-421,877,-390],10.8,12.8,'green','lead','leadShade','gable'],
      [[1016,-166,1053,-133],12.6,10.5,'cream','bathRoof','bathShade','hip',-1,'u'],
      [[1032,-112,1067,-80],9.8,13.2,'brick','tile','tileShade','gable',-1,'u'],
    ];
    roadside.forEach((house,i)=>smallBuilding(`dembowskiego-${i+1}`,...house));

    const planter=[
      [424.2,508.1,4.4,3.9,3.65],[435.6,508.5,3.7,3.87,3.21],
      [447.7,521.9,4.6,4.1,4.45],[458.65,523.1,4.0,3.55,3.64],
      [470,530.2,3.55,3.45,2.75],
    ];
    for(const [i,[u,v,a,b,h]] of planter.entries()) {
      stamp(`forecourt-shrub-${i+1}`,u,v,5,6,({disk})=>{
        disk(u,v,0,h*.43,a,b,'green');
        disk(u-.18,v,h*.35,h*.4,a*.89,b*.92,'garden');
        disk(u-.42,v+.13,h*.74,h*.22,a*.62,b*.69,'garden');
        if(i===0||i===2)disk(u+.8,v+.83,h*.59,h*.19,a*.33,b*.34,'bloom');
      });
    }
    return {assets,props};
  }

  function polandFixtures(terrain) {
    const assets=[],props=[];
    const parking=[
      [434,236,false,["#676e6c","#8d9a94","#bbc6bb"]],
      [464,242,true,["#928b79","#c2bca7","#e5dfc9"]],
      [490,250,false,["#654c44","#9c6b59","#be8571"]],
      [535,249,false,["#536163","#7e9394","#a7bbba"]],
      [560,239,true,["#6d6358","#9e8f73","#c6b694"]],
    ];
    for(let i=0;i<parking.length;i++) {
      const [u,v,high,body]=parking[i],unit=1.06;
      const {parts,box,rod}=polandModel(unit);
      const colors={body,tire:["#332f30","#474140","#57534d"],
        glass:["#485653","#6e7e78","#9eaba4"],lamp:["#a39477","#d2bfa2","#eee1bd"],
        tail:["#6d4139","#a0624c","#c98264"]};
      box(-5.48,5.2,-3.18,3.18,.83,2.67,"body");
      box(-3.55,2.8,-2.72,2.72,2.29,high?4.48:3.79,"glass");
      box(-3.37,2.4,-2.65,2.65,high?4.52:3.7,high?5.23:4.36,"body");
      box(-5.6,5.3,-3.3,3.3,.68,1.13,"tire");
      for(const y of [-3.34,3.34])for(const x of [-3.37,3.22]) {
        rod([x,y-1.01,.86],[x,y+1.01,.86],.81,"tire");
      }
      for(const y of [-2,2]) {
        box(4.82,5.43,y-.61,y+.61,1.72,2.49,"lamp");
        box(-5.61,-5.12,y-.55,y+.55,1.62,2.42,"tail");
      }
      const label="pl-p1-car-"+i,z=terrain.elevation(u,v);
      assets.push({label,parts,colors,bounds:{radius:7,height:7},lattice:true});
      props.push({label,at:[[u,v,unit,39,null,1,z]]});
    }
    const bench=polandModel(1.18);
    for(const v of [-5.6,5.6]) {
      bench.box(-2,-.1,v-.7,v+.7,0,3.1,"metal");
      bench.box(1.1,2.25,v-.7,v+.7,0,3.1,"metal");
      bench.rod([-1.4,v,2.92],[-2.8,v,6.6],.54,"metal");
    }
    bench.box(-2,2.38,-6.7,6.7,2.85,3.66,"slat");
    bench.box(-3.08,-2.17,-6.7,6.7,4.1,4.85,"slat");
    bench.box(-3.24,-2.33,-6.7,6.7,5.32,6.12,"slat");
    const label="pl-kinga-bench", unit=1.18;
    assets.push({label,parts:bench.parts,lattice:true,bounds:{radius:7,height:8},
      colors:{metal:["#3b3d36","#505348","#666b5a"],slat:["#785b3d","#a58761","#c5a778"]}});
    props.push({label,at:[[119,242,unit,313,null,1,terrain.elevation(119,242)],
      [22,-18,unit,309,null,1,terrain.elevation(22,-18)]]});
    return {assets,props};
  }

  const graduation=wieliczkaGraduation();
  const land=polandTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:16,key:"poland",place:"ポーランド",name:"ヴィエリチカの塩水濃縮塔と聖キンガ公園",
    site:"マウォポルスカ県ヴィエリチカ、聖キンガ公園と塩水濃縮塔",
    landmark:"塩水濃縮塔の北北東の公開アーチ",
    description:"黒いスピノサスモモの枝壁に木の回廊が巡り、八角の展望塔が立つ。木張りの公開アーチから小舗石を渡ると、駐車場の中島と二列の区画が見える。手前の斜面には園池と旧浴場、その先には白いダニウォヴィチ立坑棟と細い巻上櫓が並ぶ。2026年の公開期の景色をもとに、門前と駐車場を広げてならし、園路の距離を縮めた。",
    sources:[
      ["鉱山運営者・2026年春の公開アーチ","https://www.kopalnia.pl/kopalnia-wiedzy/zapraszamy-na-spacer-w-tezni-solankowej-0olt"],
      ["鉱山運営者・濃縮塔と駐車場、公園の敷地図","https://www.kopalnia.pl/turysta-indywidualny/informacje-praktyczne/mapa-i-dojazd"],
      ["施工者・枝の濃縮壁と八角の展望塔","https://www.skanska.com/pl/pl/komunikaty-prasowe/2014/uroczyste-otwarcie-tni-solankowej-w-kopalni-soli-w-wieliczce"],
      ["製塩博物館・ダニウォヴィチ立坑周辺と聖キンガ公園の保存調査","https://www.smdz.pl/pliki/artykuly/TomXXX/Art.1%20Przemiany%20otoczenia%20nadszybia%20szybu....pdf"],
      ["Grand Sal・旧浴場の庭側正面","https://grandsal.pl/poznaj-hotel"],
      ["ユネスコ世界遺産センター・ヴィエリチカとボフニアの岩塩坑","https://whc.unesco.org/en/list/32/"],
      ["GUGiK・裸地標高、Esriでの収録範囲","https://www.arcgis.com/home/item.html?id=3af669838f594b378f90c10f98e46a7f"],
    ],
    terrain,fort:graduation.parts,fortScale:graduation.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,polandBuildings(terrain),polandFixtures(terrain)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=polandFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??polandHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??polandHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort:polandFortStamp(renderer,art.camera,graduation,paint),
      };
    },
  });

})();
