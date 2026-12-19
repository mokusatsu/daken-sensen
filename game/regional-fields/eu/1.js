"use strict";

(() => {
  const heading = 309;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod = (x,y,z,a,b,c,r,material) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const fortScale = 1.65;
  const sill = 76, pivot = [-10,16];
  const castleColors = {
    ash:["#706e67","#97958b","#b4b0a2"],
    steel:["#797b77","#a6a6a0","#bdbcb3"],
    iv:["#9b988c","#c2bdad","#ded8c5"],
    deep:["#444d50","#606765","#87908a"],
    slate:["#4b5458","#6c7475","#929a95"],
    ink:["#2d302e","#464947","#73736a"],
    wood:["#33322d","#535047","#746e5c"],
    gold:["#887450","#b5a273","#ddcba3"],
    tea:["#636b69","#838a85","#aab0a4"],
  };

  function kilkennyCastle() {
    const parts = [];
    const precise = n => Number(n.toFixed(3));
    const local = (u,v,z) => [(pivot[1]-v)/fortScale,(u-pivot[0])/fortScale,z/fortScale].map(precise);
    function stone(u0,u1,v0,v1,z0,z1,material,bevel=0) {
      parts.push(box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        ...[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(n=>precise(n/fortScale)),material,precise(bevel/fortScale)));
    }
    function molding(a,b,r,material) {
      parts.push(rod(...local(...a),...local(...b),precise(r/fortScale),material));
    }
    function roundTower(u,v,base,height,radius,end,material) {
      parts.push(`t ${local(u,v,base).join(" ")} ${[(height-base)/fortScale,radius/fortScale,end/fortScale,1].map(precise).join(" ")} ${material}`);
    }
    function roof(u0,u1,v0,v1,eave,rise) {
      for(let z=0;z<rise;z+=1.65) {
        const inset = (u1-u0)*z/(2*rise);
        stone(u0+inset,u1-inset,v0,v1,eave+z,eave+Math.min(z+1.7,rise),"slate");
      }
      const ridge = (u0+u1)/2;
      molding([ridge,v0,eave+rise],[ridge,v1,eave+rise],1,"ash");
    }
    function window(u,v,z,w=5,h=8) {
      stone(u-2,u+.3,v-w/2-1,v+w/2+1,z-1,z+h+1,"ash");
      stone(u-1.4,u+.9,v-w/2,v+w/2,z,z+h,"ink");
      stone(u-.7,u+1.45,v-.6,v+.6,z,z+h,"steel");
      stone(u-2,u+1.9,v-w*.68,v+w*.68,z-1.8,z-.3,"iv");
    }
    function wallMarks(u,v0,v1,z0,z1) {
      for(let z=z0;z<z1;z+=6.6) {
        for(let v=v0+((z*1.1)%8);v<v1;v+=9.9) {
          const width=2.5+((v+2*z+120)%6)*.47;
          stone(u-1.5,u,Math.max(v0,v-width),Math.min(v1,v+width),z,z+1.68,(v+z)%7>2 ? "ash" : "steel");
        }
      }
    }
    function bastion(u,v,r,h) {
      roundTower(u,v,0,8,r+2,r,"ash");
      roundTower(u,v,3,h-10,r,r-.6,"steel");
      roundTower(u,v,h-11,h-7,r+.5,r+1.5,"ash");
      roundTower(u,v,h-8,h-5,r+2,r+2,"iv");
      roundTower(u,v,h-7,h-1,r-2,3.5,"deep");
      const merlons=15;
      for(let i=0;i<merlons;i++) {
        const a=i*2*Math.PI/merlons, c=Math.cos(a), s=Math.sin(a);
        const point = rr => [u+rr*c,v+rr*s];
        const [x,y]=point(r);
        stone(x-2.4,x+2.4,y-2.4,y+2.4,h-6,h,"steel",.5);
        if(i%3!==0) continue;
        const [p,q]=point(r+.2);
        for(let z=13+(i%2)*3;z<h-14;z+=17.7) {
          const length=3.8;
          molding([p,q,z],[p,q,z+length],1.18,"ink");
          molding([p+1.3*c,q+1.3*s,z-1],[p+.9*c,q+.9*s,z-1],1.15,"iv");
        }
      }
      for(let row=0,z=4;z<h-11;row++,z+=5.4) {
        const count=17;
        for(let i=0;i<count;i++) {
          const a=(i+.52*(row%2))*2*Math.PI/count;
          const rr=r+.09;
          const x=u+rr*Math.cos(a), y=v+rr*Math.sin(a);
          molding([x-1.75*Math.sin(a),y+1.75*Math.cos(a),z],
            [x+1.75*Math.sin(a),y-1.75*Math.cos(a),z],.73,(row+i)%4 ? "ash" : "iv");
        }
      }
    }

    // 中庭を囲む北東の絵画回廊と北西翼。南東の辺は芝の方へ開く。
    stone(-89,-58,-82,113,0,34,"steel");
    roof(-89,-58,-83,113,34,10.5);
    stone(-70,43,85,114,0,52,"steel");
    roof(-69,43,84,114,52,10);
    for(const v of [-68,-47,-25,-3,18,39,61,82]) {
      window(-57.5,v,10,4.8,8.5);
      window(-57.5,v,22,6,9.5);
    }
    for(const [u,h] of [[-51,19],[-30,16],[-9,15],[13,15],[33,14]]) {
      for(const z of [11,30]) {
        stone(u-4,u+4,112,115.5,z,z+h*.52,"ash");
        stone(u-3,u+3,114.1,116.1,z+.5,z+h*.52,"ink");
        stone(u-.8,u+.8,115.2,117,z,z+h*.51,"iv");
      }
      stone(u-3,u+3,100,105,57,64,"steel");
    }
    bastion(-71,129,21,61);

    // 南西の九間。三間ずつの窓列を石造の正面玄関が分ける。
    for(const [v0,v1,bays] of [[-105,-19,[-88,-67,-47]],[19,111,[45,66,86]]]) {
      stone(28,67,v0,v1,0,59,"steel");
      roof(27,64,v0,v1,59,10.4);
      stone(62,68.4,v0,v1,0,4.4,"ash");
      stone(63,68.8,v0,v1,42,44,"ash");
      stone(61,69.5,v0,v1,55.8,59.5,"iv");
      stone(61,69,v0,v1,59.5,62.3,"steel");
      wallMarks(68.1,v0,v1,7,55);
      for(let v=v0+2;v<v1-3;v+=9.9) stone(62,69,v,Math.min(v+5.5,v1),61,67.1,"steel",.3);
      for(const v of bays) for(const z of [11,26,46]) window(68.7,v,z,5.5,z>40?6.5:9.5);
    }
    bastion(8,116,27,84);
    bastion(31,-99,26,60);

    // 半円アーチの上は縦板。正対右の木戸だけを開いて中庭側へ納める。
    const front = 72.4;
    for(const side of [-1,1]) {
      const interval = (r0,r1) => side<0 ? [-r1,-r0] : [r0,r1];
      stone(57,front,...interval(19.7,37),0,62.2,"iv");
      stone(58,front+.1,...interval(22,32.5),14,38.8,"ash");
      stone(62,front+.75,...interval(24,31),16,36.3,"ash");
      for(let z=32;z<=38;z+=1.65) {
        const span = 4.3*Math.sqrt(Math.max(0,1-((z-32)/6.6)**2));
        stone(66,front+1.15,...interval(27.5-span,27.5+span),z,z+1.7,"steel");
      }
      for(const n of [21.4,35.8]) {
        const strip=interval(n-1.6,n+1.6);
        stone(66,front+.65,...strip,3.4,57.7,"iv");
        stone(65,front+1.45,...interval(n-2.65,n+2.65),54.5,58.7,"iv");
        stone(64,front+1.35,...interval(n-3.3,n+3.3),.2,4.8,"ash");
      }
      for(const [a,b,d] of [[22,25,52],[25,34,50],[34,37,52]]) {
        molding([front+1,side*a,d],[front+1,side*b,d-1.1],1.18,"gold");
      }
    }
    for(let z=31;z<52.4;z+=1.65) {
      const half = Math.sqrt(Math.max(0,1-((z-31)/20.8)**2))*19.7;
      const edge = Math.sqrt(Math.max(0,1-((z-31)/23.5)**2))*23;
      stone(56,front,-39,-half,z,z+1.73,"iv");
      stone(56,front,half,39,z,z+1.73,"iv");
      stone(59,front+.6,-edge,-half,z,z+1.73,"steel");
      stone(59,front+.6,half,edge,z,z+1.73,"steel");
      if(half>1.75) stone(64,70.8,-half,half,z,z+1.7,"ink");
    }
    for(const v of [-14.5,-9.7,-4.8,0,4.8,9.7,14.5]) {
      const tall=31+19*Math.sqrt(1-(v/19.7)**2);
      stone(69,71.5,v-.75,v+.75,32,tall,"wood");
    }
    stone(65,71.8,-19.7,19.7,30.5,32.7,"wood");
    stone(70,72.5,-3.2,3.2,40,45.2,"gold",1.3);
    stone(71,73.1,-1.8,1.8,41.3,44.2,"slate",.35);
    molding([70,-18.9,1],[56,-14.1,1],1.0,"wood");
    for(let z=2;z<29.5;z+=1.5) molding([70,-18.9,z],[56,-14.1,z],.92,"ink");
    for(const fraction of [.12,.4,.68,.94]) {
      const u=70-14*fraction, v=-18.9+4.8*fraction;
      molding([u,v,1],[u,v,29],.66,"wood");
    }
    for(const [z,w,material] of [[51,76,"iv"],[55.6,78,"steel"],[59.6,81,"iv"],[63.1,82,"iv"]]) {
      stone(57,front+.65,-w/2,w/2,z,z+2.9,material);
    }
    for(let z=64.5;z<83;z+=1.65) {
      const span=40*(1-(z-64.5)/19);
      stone(57,front,-span,span,z,z+1.72,"iv");
    }
    molding([front+1,-42,64.5],[front+1,0,83.7],1.45,"steel");
    molding([front+1,0,83.7],[front+1,42,64.5],1.45,"steel");
    molding([front+1,-40,64.5],[front+1,40,64.5],1,"steel");
    return parts;
  }

  const fort = kilkennyCastle();
  const fortBounds = {radius:91,height:58};
  function palette(renderer,materials) {
    const colors = [0];
    for(const [name,tones] of Object.entries(materials)) {
      const light = Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      for(let i=0;i<tones.length;i++) {
        const rgb = Number.parseInt(tones[i].slice(1),16);
        colors[light-2+i] = (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return colors;
  }

  function fortStamp(renderer,camera) {
    const turn = camera.heading*Math.PI/180;
    const u = pivot[0]-sill, v = pivot[1];
    const offsetX = -u*Math.sin(turn)-v*Math.cos(turn);
    const offsetY = (u*Math.cos(turn)-v*Math.sin(turn))*camera.pitch;
    const volume = renderer.sculpt(fort.join(";"),1,1,fortBounds);
    const canvas = document.createElement("canvas");
    const colors = palette(renderer,castleColors);
    renderer.drawStack(canvas,{...volume,pixelColors:colors},camera.heading);
    return (ctx,x,y,scale) => {
      const dot = fortScale*scale;
      ctx.drawImage(canvas,Math.round(x+offsetX*scale-volume.frameHalf*dot),
        Math.round(y+offsetY*scale-volume.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function irishParkDetails() {
    const colors = {
      ash:["#777970","#91937f","#b4b4a1"],
      iv:["#898c80","#adb2a1","#cccebb"],
      ink:["#29342e","#41483e","#636c5c"],
      sea:["#566a64","#768e81","#a2b9a8"],
    };
    const parts = [];
    // セント・スティーブンズ・グリーンから移した鋳鉄の門。葉は園路側へ開く。
    for(const side of [-1,1]) {
      const pier = side*15.4;
      parts.push(box(pier,0,1.15,2.65,2.25,1.25,"ash"),
        box(pier,0,6.5,2.15,1.9,5.55,"ash",.28),
        box(pier,0,11.5,2.48,2.24,.75,"iv",.35));
      for(let z=2.25;z<10;z+=2.05) parts.push(box(pier,1.6,z,2.1,.35,.25,"iv"));
      for(const y of [-9,-7,-5,-3,-1]) {
        const x = side*(14.12+.08*y);
        const height = 7.7+.19*(-y);
        parts.push(rod(x,y,.7,x,y,height,.42,"ink"),
          oval(x,y,height,.46,.48,.63,"ink"));
      }
      for(const z of [1.55,6.5]) parts.push(rod(side*13.36,-10,z,side*14.1,0,z,.56,"ink"));
      for(const [x,y,width] of [[side*22.4,-.18,4.75],[side*31.4,-.62,5.05]]) {
        parts.push(box(x,y,2.46,width,1.3,2.5,"ash",.3),
          box(x,y,4.95,width+.24,1.49,.63,"iv",.26));
        for(let dx=-width+1;dx<width;dx+=2.4) {
          parts.push(rod(x+dx,y,5.3,x+dx,y,8.2,.34,"ink"));
        }
        parts.push(rod(x-width,y,7.65,x+width,y,7.65,.4,"ink"));
      }
    }
    const basin = [oval(0,0,.65,7.9,7.9,.8,"ash"),oval(0,0,1.35,7.15,7.15,.43,"sea"),
      oval(0,0,1.47,1.5,1.5,.7,"iv")];
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12, b=(i+1)*Math.PI/12;
      const point = angle => {
        const radius=7.15+.52*Math.cos(4*angle);
        return [radius*Math.cos(angle),radius*Math.sin(angle),2.02];
      };
      basin.push(rod(...point(a),...point(b),.74,"iv"));
    }
    const paths = Array.from({length:5},(_,i) => {
      const turn=2*Math.PI*i/5;
      return [[0,0,1.85],[.45*Math.cos(turn),.45*Math.sin(turn),9],
        [1.25*Math.cos(turn),1.25*Math.sin(turn),12-i*.32],
        [3*Math.cos(turn),3*Math.sin(turn),8.9],[5.9*Math.cos(turn),5.9*Math.sin(turn),2.1]];
    });
    return {colors,props:[
      {label:"パレード塔の南東にある公園の鉄門",parts,at:[[100,-249,1.57,heading]],
        bounds:{radius:41,height:21},surface:true},
      {label:"バラ園の石灰岩の噴水",parts:basin,at:[[208,367,1.56,heading,{type:"flow",paths,width:.43}]],surface:true},
    ]};
  }

  // 地形と景物
  function irishTerrain() {
    const cell=3.5, waterLevel=-56, walkLevel=-42, angle=309*Math.PI/180;
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const riverLayout=typeof irishRiverLayout==="undefined"?null:irishRiverLayout;
    const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const mod=(a,b)=>((a%b)+b)%b;
    const ease=x=>{const f=clamp(x);return f*f*(3-2*f);};
    const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const colors={
      granite:"#b9b7aa",graniteWarm:"#c1beaf",graniteShade:"#afada1",slabJoint:"#aba99e",
      gatePaving:"#c2bfb0",gateJoint:"#b1afa3",passagePaving:"#c5b79e",marbleLine:"#92968a",drainLine:"#9b9a8e",drainCap:"#aaa89b",
      streetSetts:"#929388",streetJoint:"#8c8e83",crossing:"#b3b3a5",crossingJoint:"#a5a69a",borderStone:"#b4b2a3",
      shopPaving:"#b2aea0",courtPaving:"#bfb7a3",courtJoint:"#aaa48e",serviceSetts:"#9e9b90",sidePath:"#afa990",
      canalFloor:"#b8b4a6",canalBand:"#939789",canalSquare:"#b2afa2",bridgeEntry:"#a9a395",stepStone:"#a39b88",
      lawn:"#88935e",parkLawn:"#7f8b57",groveFloor:"#6b7750",gardenLawn:"#939c67",roseBed:"#6b6d53",
      bankGrass:"#78835d",bankStone:"#777669",limestone:"#8b8677",lowerQuay:"#838476",
      noreDeep:"#4a706d",noreWater:"#567a76",noreEdge:"#63807a",
    };
    const waterMaterials=["noreDeep","noreWater","noreEdge"], water=new Set(waterMaterials);
    const walkableMaterials=["ground","granite","graniteWarm","graniteShade","slabJoint","gatePaving","gateJoint","passagePaving","marbleLine",
      "drainLine","drainCap","streetSetts","streetJoint","crossing","crossingJoint","borderStone","shopPaving","courtPaving",
      "courtJoint","serviceSetts","sidePath","canalFloor","canalBand","canalSquare","bridgeEntry","stepStone"];
    const walkable=new Set(walkableMaterials);

    const safe=[[-8,-214],[175,-200],[305,-210],[650,-221],[1053,-187],[1053,208],[708,260],[342,228],[-8,206]];
    const river=[[-1000,-203],[-780,-216],[-425,-225],[-250,-248],[-105,-265],[64,-286],
      [194,-249],[247,-179],[274,-141],[286,-136],[297,-114],[305,-86],[326,-28],[334,14],[343,20],
      [350,22],[365,24],[380,32],[427,5],[470,-15],[580,-37],[850,-112],[1500,-138]];
    const street=[[691,-900,-7],[718,-606,-3.5],[752,-250,0],[747,197,0],[669,322,-3.5],
      [631,457,-7],[674,560,-10.5],[756,682,-10.5],[851,793,-14],[950,934,-14]];
    const parade=[[363,210],[631,182],[823,194],[1053,215],[1118,458],[983,641],[703,677],[498,617],[359,460]];
    const pavingNearGate=[[70,-124],[246,-175],[415,-156],[605,-98],[703,-35],[706,65],[586,116],
      [394,157],[169,143],[70,90]];
    const promenade=[[66,147,0],[68,248,0],[110,366,0],[178,452,-3.5],[290,515,-7],
      [397,559,-7],[555,602,-10.5]];
    const roseInnFront=[[410,566,-7],[413,581,-10.5],[425,599,-14],[468,599,-14],
      [506,596,-14],[529,597,-14],[545,600,-10.5],[555,602,-10.5]];
    const highStreet=[[534,648,-14],[528,704,-14],[510,799,-14],[509,908,-14],
      [518,1012,-14],[527,1161,-14]];
    const parkWalk=[[99,-215,0],[107,-259,0],[118,-301,0],[182,-410,-3.5],[269,-506,-3.5],[347,-689,-7]];
    const parkFork=[[291,-320,0],[334,-371,-3.5],[414,-443,-3.5],[523,-505,-3.5],[622,-561,-7]];
    const canalRise=[[130,350,-42],[169,386,-35],[197,447,-28],[303,502,-21],
      [441,521,-10.5],[592,537,-7]];
    const stairs=[[-25,265,0],[-53,281,-21],[-84,274,-42]];
    const saddle=[[99,350,-42],[124,350,-42],[137,354,-42]];
    const farApproach=[[-55,350,-42],[-73,348,-38.5],[-105,345,-38.5],[-189,324,-35]];
    const upperRearLane=[[-25,265,0],[22,267,0],[66,247,0]];
    const townRows=[
      [723,779,328,369,-2],[709,773,369,405,-3.5],[695,760,405,445,-5],[684,751,445,484,-6.5],
      [688,757,484,517,-7.5],[733,791,540,581,-9],[759,815,581,617,-11],[795,871,617,665,-12],
      [804,856,341,384,-3],[796,855,384,430,-5],[781,844,446,489,-7],[776,841,489,525,-8.5],
      [826,887,556,590,-10],[838,900,590,631,-11],[889,938,637,685,-12],
    ];

    function riverCenter(v) {
      if(riverLayout&&v>=-780&&v<=580)return riverLayout.centerAt(v);
      let i=1;
      while(i<river.length-1&&v>river[i][0])i++;
      const [a,x]=river[i-1],[b,y]=river[i];
      return mix(x,y,clamp((v-a)/(b-a)));
    }
    function curve(points) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(i-1,0)],points[i],points[i+1],points[Math.min(i+2,points.length-1)]];
        const steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/13);
        for(let j=1;j<=steps;j++) {
          const t=j/steps;
          const p=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([p(0),p(1),mix(b[2],c[2],t)]);
        }
      }
      return result;
    }
    function outline(points,edge) {
      const loU=Math.min(...points.map(p=>p[0])), hiU=Math.max(...points.map(p=>p[0]));
      const loV=Math.min(...points.map(p=>p[1])), hiV=Math.max(...points.map(p=>p[1]));
      const segments=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],dx=a-u,dy=b-v;
        return {u,v,b,dx,dy,len:dx*dx+dy*dy};
      });
      return (u,v)=>{
        if(u<=loU||u>=hiU||v<=loV||v>=hiV)return 0;
        let inside=false, distance=edge*edge;
        for(const p of segments) {
          if((p.v>v)!==(p.b>v)&&u<p.u+(v-p.v)*p.dx/p.dy)inside=!inside;
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len);
          distance=Math.min(distance,(a-p.dx*t)**2+(b-p.dy*t)**2);
        }
        return inside?ease(Math.sqrt(distance)/edge):0;
      };
    }
    function nearPath(points,range) {
      const tile=84,cells=new Map();
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1],[a,b,h]=points[i], dx=a-u,dy=b-v,len=Math.hypot(dx,dy);
        const seg={u,v,z,dx,dy,len,dz:h-z};
        for(let r=Math.floor((Math.min(a,u)-range)/tile);r<=Math.floor((Math.max(a,u)+range)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-range)/tile);c<=Math.floor((Math.max(v,b)+range)/tile);c++) {
            const key=r*128+c;
            if(!cells.has(key))cells.set(key,[]);
            cells.get(key).push(seg);
          }
        }
      }
      return (u,v)=>{
        const lines=cells.get(Math.floor(u/tile)*128+Math.floor(v/tile));
        if(!lines)return null;
        let best=range*range,result=null;
        for(const p of lines) {
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/(p.len*p.len));
          const d=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),side:(p.dx*b-p.dy*a)/p.len,z:p.z+t*p.dz};
        }
        return result;
      };
    }

    const features=[], zones=[], routes=[];
    function patch(material,points,z,edge=5) {
      zones.push({material,z,weight:outline(points,edge)});
      features.push({shape:"area",material,points,edge,level:z});
    }
    function route(material,inLine,width,edge,soft=null) {
      const points=curve(inLine);
      features.push({shape:"line",material,points,width,edge});
      return {material,width,edge,soft,near:nearPath(points,width+edge+1)};
    }
    patch("granite",parade,null,13);
    patch("granite",safe,0,12);
    patch("graniteWarm",pavingNearGate,0,13);
    patch("courtPaving",rect(-119,85,-130,163),0,9);
    patch("gatePaving",[[47,-42],[92,-48],[139,-29],[144,30],[105,53],[57,45]],0,5);
    patch("passagePaving",rect(20,82,-23,23),0,4);
    patch("graniteShade",[[243,-200],[466,-209],[641,-212],[688,-172],[561,-145],[337,-148]],0,16);
    patch("courtPaving",[[842,-220],[1051,-226],[1120,-203],[1146,-169],[1158,205],[1083,237],[950,226],[842,205]],0,12);
    patch("courtPaving",rect(1090,1301,-169,234),0,8);
    patch("gardenLawn",rect(1164,1243,-88,150),0,7);
    patch("courtPaving",rect(1031,1286,-19,19),0,5);
    patch("gardenLawn",rect(116,301,266,468),0,6);
    for(const u of [165,251])for(const v of [308,422])patch("roseBed",rect(u-22,u+22,v-31,v+31),0,5);
    const gardenA=[[208,268,0],[208,468,0]], gardenB=[[116,367,0],[302,367,0]];
    patch("sidePath",Array.from({length:24},(_,i)=>{
      const a=i*2*Math.PI/24;
      return [208+15*Math.cos(a),367+15*Math.sin(a)];
    }),0,4);
    patch("parkLawn",rect(91,112,-282,-267),0,4);
    patch("parkLawn",rect(91,112,-231,-216),0,4);
    patch("canalSquare",[[88,329],[123,328],[151,343],[150,367],[129,389],[98,384],[86,369]],walkLevel,7);
    patch("shopPaving",[[447,426],[485,414],[523,445],[562,494],[580,534],[548,553],[492,526],[464,490]],-7,11);
    for(const [a,b,c,d,z] of townRows)patch("serviceSetts",rect(a-2,b+4,c-1,d+1),z,4);
    routes.push(route("sidePath",promenade,10.5,8,"borderStone"),route("sidePath",parkWalk,10.3,9),
      route("sidePath",parkFork,6,8),route("canalSquare",canalRise,14.5,13,"borderStone"),
      route("bridgeEntry",saddle,14,10),route("bridgeEntry",farApproach,14,10),
      route("sidePath",upperRearLane,9,7),
      route("shopPaving",roseInnFront,7,6,"borderStone"),
      route("serviceSetts",[[530,601,-14],[530,625,-14],[534,652,-14]],6,7,"shopPaving"),
      route("streetSetts",highStreet,9,7,"borderStone"),
      route("sidePath",gardenA,6,5),route("sidePath",gardenB,5.6,5),
      route("shopPaving",[[708,327,-2],[702,365,-2],[694,392,-3.5],[678,425,-5],[666,461,-7],
        [673,496,-7],[689,525,-7],[711,549,-10.5],[744,590,-10.5],[768,620,-10.5],[780,648,-12]],10,8,"borderStone"),
      route("serviceSetts",[[656,527,-7],[706,529,-7],[771,534,-7],[833,541,-9],[900,551,-10.5],
        [972,564,-10.5]],7.5,6,"shopPaving"),
      route("serviceSetts",[[791,344,-3.5],[785,386,-3.5],[774,429,-7],[765,478,-7],[768,516,-7],
        [799,549,-10.5],[813,590,-10.5],[841,631,-10.5],[871,658,-10.5]],7.5,6));
    const carriage=route("streetSetts",street,21,12,"borderStone");
    const stairPad=nearPath(stairs,26);
    const stairFoot=outline(rect(-91,-79,260,289),3);
    const footings=[
      [700,744,514,521,-7.5],[805,848,426,435,-5],[785,833,522,530,-8.5],
      [846,893,628,637,-11],[883,944,632,691,-12],[696,710,365,410,-3.5],[684,695,427,447,-3.5],
      [471,488,498,510,-7],[418,525,588,655,-14],
    ].map(([a,b,c,d,z])=>({z,weight:outline(rect(a,b,c,d),3)}));

    function sample(u,v) {
      const broad=noise(u/138+9,v/123-11),corners=noise(u/38+13,v/40),grain=noise(u/15,v/17+5);
      const d=u-riverCenter(v);
      let z=0,material="lawn";
      if(d>-63&&d<46) {
        const shallow=Math.min(d+63,46-d), streak=noise((d+62)/14,v/83+4);
        return {z:waterLevel,material:shallow<9+3*streak?"noreEdge":streak>.5?"noreWater":"noreDeep"};
      }
      if(d<=-63) {
        const bank=-d-63;
        z=walkLevel+3.5*ease(bank/10)+22*ease((bank-43)/246)+(broad-.5)*6*ease((bank-28)/146);
        material=bank<6?"lowerQuay":bank<25?"canalFloor":broad>.57?"groveFloor":"bankGrass";
      } else if(d<111) {
        const pocket=4*(corners-.6);
        const raise=31.5*ease((d-72)/7)+10.5*ease((d-82)/29);
        z=walkLevel+raise+pocket*ease((d-77)/12);
        if(d<70)material=d<49?"lowerQuay":"canalFloor";
        else if(d<83)material=d<76?"limestone":"bankStone";
        else material=corners>.64?"bankStone":"bankGrass";
        if(d>48&&d<70&&mod(v+.04*u,46)<3.8)material="canalBand";
      } else {
        const towardTown=-3.5*ease((v-205)/220)-10.5*ease((v-356)/284);
        const upslope=-8*ease((-v-219)/430)+(broad-.5)*3.5*ease((Math.abs(v)-244)/220);
        z=towardTown+upslope;
        material=v< -314&&broad>.54?"groveFloor":v< -245?"parkLawn":broad>.61?"gardenLawn":"lawn";
      }

      for(const zone of zones) {
        const w=zone.weight(u,v);
        if(w<=0)continue;
        if(zone.z!==null)z=mix(z,zone.z,w);
        if(w>.32)material=zone.material;
      }
      for(const path of routes) {
        const p=path.near(u,v);
        if(!p)continue;
        z=mix(z,p.z,1-ease((p.d-path.width)/path.edge));
        if(p.d<path.width)material=path.material;
        else if(path.soft&&p.d<path.width+3)material=path.soft;
      }
      const stair=stairPad(u,v);
      if(stair&&v>248&&v<300) {
        const tread=d<69?walkLevel:Math.max(walkLevel,Math.round(stair.z/cell)*cell-3.5);
        z=mix(z,tread,1-ease((stair.d-10.7)/12));
        if(stair.d<10.7)material="stepStone";
        const foot=stairFoot(u,v);
        if(foot>0) {z=mix(z,walkLevel,foot);if(foot>.52)material="canalFloor";}
        if(Math.abs(u+53)<3&&Math.abs(v-281)<4)z=-21;
        if(u>=-28.5&&Math.abs(v-265)<10.5)z=0;
      }
      const road=carriage.near(u,v);
      if(road) {
        z=mix(z,road.z,1-ease((road.d-21)/12));
        if(road.d<21)material=Math.abs(v)<86?"crossing":"streetSetts";
        else if(road.d<33)material=road.side>0&&road.d<28?"marbleLine":"borderStone";
      }
      for(const base of footings) {
        const t=base.weight(u,v);
        if(t<=0)continue;
        z=mix(z,base.z,t);
        if(t>.36)material="shopPaving";
      }
      if(u>=72&&u<=946&&Math.abs(v)<=189) {
        z=0;
        if(!walkable.has(material))material="granite";
      }
      if(["granite","graniteWarm","graniteShade","gatePaving","passagePaving","shopPaving","courtPaving","canalSquare"].includes(material)) {
        const row=Math.floor((v+1.75)/28), along=mod(u-500+mod(row,3)*14+1.75,42);
        const across=mod(v+1.75,28);
        if(across<3.5||along<3.5)material=material==="gatePaving"?"gateJoint":material==="courtPaving"||material==="passagePaving"?"courtJoint":"slabJoint";
        else if(v>226&&u>340&&u<719&&along>38.5&&grain>.52)material="drainCap";
        else if(v>230&&u>410&&u<655&&mod(v+.12*u,61)<1.9&&grain>.37)material="drainLine";
      } else if(material==="streetSetts"||material==="crossing") {
        const phase=mod(Math.floor((u-500+1.75)/10.5),2);
        if(mod(v+phase*3.5+1.75,10.5)<3.5&&grain>.28||mod(u-500+1.75,10.5)<3.5&&grain>.72) {
          material=material==="crossing"?"crossingJoint":"streetJoint";
        }
      }
      return {z,material};
    }

    const level=z=>clamp(Math.round(z/cell),-25,28);
    const terrain={base:"land",color:colors.parkLawn,colors,walkableMaterials,riverCenter,sample,
      features:features.map(f=>({...f,points:f.points.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])})),
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const court=26,half=384,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area};
        const names=[], palettes={},waterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const shades=[.70,.78,.86,.94,1,1.055,1.1].map(t=>rgb.reduce((value,c)=>(value<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palettes[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(water.has(name))waterColors.push(...shades);
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=court;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),h=heights[i]=court+level(z),slot=palettes[material];
          const broad=noise(u/55+17,v/53),grain=hash(r,c);
          const tone=water.has(material)?3.6+broad*.74:walkable.has(material)?3.47+broad*.77+grain*.22:2.86+broad*1.15+grain*.7;
          top[i]=slot+clamp(Math.round(tone),1,6);
          if(water.has(material))walls[i]=palettes.lowerQuay+1;
          else if(z< -15)walls[i]=palettes.bankStone+1;
          else walls[i]=slot+(walkable.has(material)?2:1);
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,court,heights,top,highest,(r,c,i,h)=>{
          if(h-court< -4 && heights[i]-h>5 && walls[i]===palettes.bankStone+1) {
            return palettes.bankStone+(mod(h+Math.floor(c/12),5)===0?2:0);
          }
          return walls[i];
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,waterColors,waterMaterials,waterLevel,riverCenter,
          isWater(u,v) {return water.has(materialAt(u,v));}};
      },
    };
    const props=[], heading=309;
    const oval=(x,y,z,a,b,c,color)=>`e ${x} ${y} ${z} ${a} ${b} ${c} ${color}`;
    const rod=(x,y,z,a,b,c,r,color)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${color}`;
    const canopy=[rod(0,0,0,.4,-.7,29.7,1.85,"tea"),rod(.2,0,12.6,9.7,-.8,26.1,1.32,"wood"),
      rod(-.4,0,13,-8.6,5.3,27,1.41,"tea"),rod(0,0,17.5,.2,-9.5,31,1.10,"tea"),
      oval(-7,1,25.4,12.8,11.5,10.4,"moss"),oval(6.8,3.9,27.6,12.0,11.8,10.6,"moss"),
      oval(.6,-8,25.9,11.6,10.2,10,"moss"),oval(-5.2,-2.2,33.8,11.4,9.3,10.2,"moss"),
      oval(7.7,-3,35.8,10.5,10,9.4,"moss"),oval(2,3.7,37.4,10.2,8.7,8.6,"moss"),
      oval(-7.8,4.2,35.7,8.6,7.5,8.3,"moss")];
    const beech=[rod(0,0,0,-.7,1,37,1.82,"tea"),rod(.2,0,16,-6.7,-6,31,1.34,"wood"),
      rod(-.3,.6,15.7,8.1,2.5,29.5,1.48,"tea"),
      oval(-3.1,-3.6,28,10,9.3,12.3,"moss"),oval(6.0,2.3,29.6,10.6,10.3,11.2,"moss"),
      oval(-6.8,5.3,34.7,9.7,8,10.4,"moss"),oval(.6,-.8,37.9,11.7,10,11,"moss"),
      oval(3.6,-3.4,43.2,7.1,7.45,9.2,"moss"),oval(-5.2,2.4,43.7,6.9,6.4,8.3,"moss")];
    const shrub=[rod(-2,0,0,-3.3,1.4,4.2,.76,"wood"),rod(1,0,0,1.8,-.7,4.9,.8,"tea"),
      oval(-3.9,1.1,3.7,4.9,5.7,3.5,"moss"),oval(2.6,1.1,4.3,5.3,4.7,3.9,"moss"),
      oval(.9,-4.2,3.2,4.8,4.5,3.6,"moss")];
    const rose=[...shrub,oval(-3,1.4,6.65,1.22,1.1,1.1,"red"),oval(3.7,1.2,6.8,1.6,1.4,1.1,"berry"),
      oval(0,-3.6,5.9,1.25,1.25,1.13,"apr")];
    const tall=[], narrow=[], bushes=[], beds=[];
    const solidGround=new Set(["lawn","parkLawn","groveFloor","gardenLawn","bankGrass","roseBed"]);
    function plant(into,u,v,size,turn,tolerance) {
      const [a,b]=[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
      if(!solidGround.has(sample(a,b).material))return;
      if(sample(a+tolerance,b).z<sample(a,b).z-4||sample(a,b+tolerance).z<sample(a,b).z-4)return;
      into.push([u,v,size,heading+turn]);
    }
    for(const [u,v,size,turn] of [[62,230,.93,0],[108,273,1,90],[165,505,.86,180],[230,458,1.06,270],
      [286,534,.8,90],[347,561,.89,0],[394,580,.84,90],[425,585,.77,180]])plant(tall,u,v,size,turn,2);
    for(const [u,v,size,turn] of [[135,-314,.93,0],[177,-354,1.1,180],[200,-392,1.15,270],[229,-402,.86,90],
      [267,-454,1.13,180],[293,-560,1.09,0],[342,-542,1.13,270],[372,-486,.95,90],[381,-382,1.22,270],
      [418,-367,.96,90],[440,-403,1.24,0],[483,-455,1.08,270],[511,-424,.88,180],[515,-574,1.14,0],
      [553,-534,1.12,0],[570,-487,1.23,270],[596,-415,.94,180],[594,-596,1.26,0],[646,-492,1.07,90],
      [681,-586,1.01,270],[722,-548,1.14,90],[764,-680,1.12,0],[456,-683,1.16,90]])plant(narrow,u,v,size,turn,2);
    for(const [u,v,size,turn] of [[199,-314,.79,0],[238,-336,1.13,90],[312,-376,.89,180],[451,-379,.87,270],
      [475,-409,.84,0],[550,-471,1.02,90],[636,-440,.82,270],[713,-478,1.13,180],
      [331,471,.85,0],[380,523,.96,90],[424,558,1.03,0],[487,585,.92,270],[574,617,1.13,90]])plant(bushes,u,v,size,turn,1.7);
    for(const [index,[u,v]] of [[165,308],[251,308],[165,422],[251,422]].entries()) {
      for(const a of [-15,-5,5,15])for(const b of [-23,-10,4,18]) {
        const n=hash(a+index*11,b+45);
        plant(beds,u+a+(n-.5)*2,v+b+(n-.5)*2,.68+.23*n,index*90,1.5);
      }
    }
    props.push({label:"旧バラ園の脇と城下の並木",parts:canopy,at:tall,surface:true},
      {label:"公園斜面の広葉樹",parts:beech,at:narrow,surface:true},
      {label:"園路脇の低木",parts:shrub,at:bushes,surface:true},
      {label:"キルケニー城のバラ園の株",parts:rose,at:beds,surface:true});
    return {terrain,props};
  }

  function irishTown({heading, box, rod, oval}) {
    const colors = {
      limestone: ["#626b68","#979a8c","#b7b8a8"], ashlar: ["#777c73","#a5a79b","#cdccbb"],
      mortar: ["#626866","#828780","#9da094"], coping: ["#959484","#c6c3ad","#ded9c2"],
      brick: ["#724b49","#9c6255","#b47965"], russet: ["#77554c","#a77161","#bd8c72"],
      salmon: ["#795b51","#ae8270","#c39a85"], sand: ["#7e7361","#baa98f","#d3c5a8"],
      stucco: ["#828479","#b8b9a8","#d4d3c3"], limewash: ["#8c8775","#c1ba9f","#d6cbb0"],
      slate: ["#3e454d","#59626a","#747980"], graphite: ["#3e4549","#50595d","#687173"],
      slateWarm: ["#4b494c","#646068","#79747b"], lead: ["#5c656c","#828787","#a2a5a0"],
      glass: ["#303947","#455662","#6a848d"], shopGlass: ["#364047","#5b6b69","#899292"],
      archShade: ["#343b42","#484f52","#656d68"], wood: ["#443d39","#64574a","#7f6d59"],
      moss: ["#33484b","#476967","#6d8275"], copper: ["#3e6664","#5a8781","#96afa0"],
      burgundy: ["#5a3a40","#7a4e52","#9e6a63"], navy: ["#383e54","#525a73","#757b89"],
      iron: ["#343941","#4d5356","#656b66"], brass: ["#776548","#a88f64","#cfb887"],
    };
    const props = [];
    function model(label, u, v, scale, radius, height, shape, surface = false) {
      const n = value => +((value / scale).toFixed(3));
      const point = (a,b,z) => [n(v-b),n(a-u),n(z)];
      const parts = [];
      const block = (a,x,b,y,z,h,color,round = 0) => parts.push(
        box(...point((a+x)/2,(b+y)/2,(z+h)/2),n((y-b)/2),n((x-a)/2),n((h-z)/2),color,n(round)));
      const bar = (a,b,r,color) => parts.push(rod(...point(...a),...point(...b),n(r),color));
      const round = (a,b,z,ra,rb,rz,color) => parts.push(oval(...point(a,b,z),n(rb),n(ra),n(rz),color));
      shape({block,bar,round});
      props.push({label,parts,at:[[u,v,scale,heading]],bounds:{radius,height},surface});
    }

    function gable({block,bar}, a,x,b,y,eave,rise,roof,wall, ridgeAlongU = false) {
      const mid = ridgeAlongU ? (b+y)/2 : (a+x)/2;
      const half = (ridgeAlongU ? y-b : x-a)/2;
      const slices = Math.ceil(half/2.7), step = half/slices;
      for(let i=-slices;i<=slices;i++) {
        const c=mid+i*step, z=eave+rise*(1-Math.abs(i)/slices), w=step*.61;
        if(ridgeAlongU) {
          if(z>eave+.3) block(a,x,c-w,c+w,eave-.6,z,wall);
          block(a-1.3,x+1.3,c-w,c+w,z-.8,z+1.1,roof);
        } else {
          if(z>eave+.3) block(c-w,c+w,b,y,eave-.6,z,wall);
          block(c-w,c+w,b-1.3,y+1.3,z-.8,z+1.1,roof);
        }
      }
      if(ridgeAlongU) bar([a-1,b+half,eave+rise+1],[x+1,b+half,eave+rise+1],.8,"lead");
      else bar([a+half,b-1,eave+rise+1],[a+half,y+1,eave+rise+1],.8,"lead");
    }

    function face({block}, axis, edge, direction, along, z0,z1, half, color, depth=.8) {
      const near=edge+direction*(depth-1.25), far=edge+direction*(depth+.72);
      if(axis==="u") block(Math.min(near,far),Math.max(near,far),along-half,along+half,z0,z1,color);
      else block(along-half,along+half,Math.min(near,far),Math.max(near,far),z0,z1,color);
    }
    function sash(shape,axis,edge,dir,along,z,w,h, frame="coping", glass="glass") {
      face(shape,axis,edge,dir,along,z-.9,z+h+.8,w+.95,frame);
      face(shape,axis,edge,dir,along,z+.15,z+h-.25,w,glass,1.52);
      face(shape,axis,edge,dir,along,z+h*.57,z+h*.57+.85,w,"lead",2.05);
      face(shape,axis,edge,dir,along,z-.95,z+.3,w+1.55,frame,2);
    }
    function doorway(shape, axis, edge, dir, along, z, h, w, frame, color) {
      face(shape,axis,edge,dir,along,z,z+h-2,w+.95,frame);
      face(shape,axis,edge,dir,along,z+h-3,z+h,w*.77,frame);
      face(shape,axis,edge,dir,along,z+.15,z+h-3,w,color,1.67);
      face(shape,axis,edge,dir,along,z+h-3.7,z+h-1,w*.67,"glass",1.72);
    }

    const terraces = [
      [723,779,328,369,40,12,"russet","slate","moss"],
      [709,773,369,405,50,11,"brick","graphite","wood",true],
      [695,760,405,445,45,14,"limewash","slateWarm","burgundy",true],
      [684,751,445,484,49,15,"russet","slate","navy",true],
      [688,757,484,517,42,13,"brick","slateWarm","wood",true],
      [733,791,540,581,33,14,"stucco","slate","moss"],
      [759,815,581,617,43,11,"salmon","graphite","burgundy"],
    ];
    const backs = [
      [804,856,341,384,28,12,"sand","slate","moss"],
      [796,855,384,430,34,10,"brick","graphite","wood"],
      [781,844,446,489,32,17,"stucco","slateWarm","navy"],
      [776,841,489,525,27,14,"sand","slate","wood"],
      [826,887,556,590,35,12,"salmon","slateWarm","moss"],
      [838,900,590,631,30,15,"russet","graphite","wood"],
      [889,938,637,685,27,11,"limewash","slate","burgundy"],
    ];

    function house(data,index,back) {
      const [a,x,b,y,eave,rise,wall,roof,trim,parapet]=data;
      const quarter=(y-b)*.25,c=(b+y)/2, chimney=index%2?b+6:y-6;
      const upper=eave>=45?[17,27,37]:eave>=32?[15,24]:[15];
      const label=index===5&&!back?"アテナエウム":`${back?"パトリック通り裏手の棟":"パレードに面した住商連棟"} ${index+1}`;
      model(label,(a+x)/2,c,1.26,38,Math.ceil((eave+rise+9)/1.26),shape=>{
        const {block,bar}=shape;
        block(a,x,b,y,-4,4,"limestone");
        block(a,x,b,y,3,eave,wall);
        const roofFront=parapet?a+3:a;
        gable(shape,roofFront,x,b,y,eave-.5,rise,roof,wall,index===2&&back);
        if(parapet) {
          block(a-1.1,a+3,b,y,eave-3,eave+2.7,wall);
          block(a-1.5,a+3.7,b-.4,y+.4,eave+2.5,eave+3.9,"coping");
        }
        block((a+x)/2-3,(a+x)/2+3,chimney-3,chimney+3,eave+rise-7,eave+rise+6,wall);
        block((a+x)/2-4,(a+x)/2+4,chimney-4,chimney+4,eave+rise+5,eave+rise+7,"ashlar");
        for(const [edge,dir] of [[a,-1],[x,1]]) {
          for(const [story,z] of upper.entries()) {
            const bays=index===5&&!back?[c-2*quarter*.75,c-quarter*.75,c,c+quarter*.75,c+2*quarter*.75]:[c-quarter,c,c+quarter];
            for(const v of bays)
              sash(shape,"u",edge,dir,v,z,2.65-story*.12,7.7-story*.8,wall==="brick"?"ashlar":"coping");
          }
          const front=edge===a&&!back;
          const laneShop=back&&index===4&&edge===x;
          if(index===5&&!back) {
            for(const v of [c-14,c-7,c+7,c+14]) sash(shape,"u",edge,dir,v,5,2.05,7.7);
            doorway(shape,"u",edge,dir,c,0,12.8,3.15,"coping","wood");
            face(shape,"u",edge,dir,c,32.7,34.5,18.6,"coping",1.3);
            for(const v of [-15,-10,-5,0,5,10,15]) {
              const h=4.8*(1-Math.abs(v)/17);
              face(shape,"u",edge,dir,c+v,34,34+h,2.9,"stucco",1.3);
            }
            bar([edge+dir*2,c-17,34],[edge+dir*2,c,39],.74,"coping");
            bar([edge+dir*2,c,39],[edge+dir*2,c+17,34],.74,"coping");
          } else if(laneShop||(front&&(index===0||index===6))) {
            face(shape,"u",edge,dir,c,11.8,14.5,(y-b)*.455,trim,1.6);
            face(shape,"u",edge,dir,c,11.7,12.45,(y-b)*.455,"coping",2.4);
            for(const d of [-.83,.83]) sash(shape,"u",edge,dir,c+quarter*d,2.4,quarter*.62,8.8,trim,"shopGlass");
            doorway(shape,"u",edge,dir,c,0,11,2.7,trim,"wood");
            for(const p of [-.89,.89]) face(shape,"u",edge,dir,c+(y-b)*.5*p,1,12,.8,trim,2);
            if(index===6) for(let i=0;i<9;i++)
              face(shape,"u",a,-1,c+(i-4)*3.35,10.9,12.6,1.71,i%2?"coping":"burgundy",4.6);
          } else if(front) {
            for(const v of [c-quarter,c+quarter]) sash(shape,"u",edge,dir,v,5,3,8,"ashlar");
            doorway(shape,"u",edge,dir,c+(index===1?quarter*.42:0),.25,13.2,3.2,"ashlar",trim);
          } else {
            doorway(shape,"u",edge,dir,c-quarter,.2,10.1,2.65,"ashlar",trim);
            sash(shape,"u",edge,dir,c+quarter,5.0,3.3,7.5,"ashlar");
          }
          for(const z of [3.35,eave-2]) face(shape,"u",edge,dir,c,z,z+1,(y-b)*.5,"ashlar");
        }
        for(const edge of [b,y]) {
          const dir=edge===b?-1:1;
          for(const along of [a+(x-a)*.26,a+(x-a)*.68]) {
            for(const z of upper) sash(shape,"v",edge,dir,along,z,2.55,6.6,"ashlar");
            if(back||index===4||index===5) doorway(shape,"v",edge,dir,along,0,9.6,2.7,"ashlar",trim);
          }
        }
        bar([x-.5,y-.55,2],[x-.5,y-.55,eave-2],.67,"iron");
      });
    }
    terraces.forEach((building,i)=>house(building,i,false));
    backs.forEach((building,i)=>house(building,i,true));

    const roseInn = [
      [425,456,607,650,33,13,"limewash","slate","moss"],
      [456,487,607,647,39,11,"brick","slateWarm","navy"],
      [487,518,603,646,28,13,"stucco","graphite","burgundy"],
    ];
    roseInn.forEach(([a,x,b,y,eave,rise,wall,roof,trim],index)=>{
      const mid=(a+x)/2, side=(b+y)/2, corner=index===2;
      model(`ローズ・イン通り側の連棟 ${index+1}`,mid,side,1.12,29,57,shape=>{
        const {block,bar}=shape;
        block(a,corner?x-3:x,b,y,-3.5,eave,wall);
        if(corner) {
          block(x-3.5,x,b+3,y,-3.5,eave,wall);
          for(let i=0;i<10;i++) {
            const t=i/10,z=eave+i*rise/10;
            block(a-.8,x+1.1-13*t,b-1.1+(y-b)*.5*t,y+1.1-(y-b)*.5*t,z-.7,z+rise*.14,roof);
          }
          block(mid-4,mid+4,y-11.2,y-4,32,39,wall);
          gable(shape,mid-4.8,mid+4.8,y-12,y-3.8,38.1,3.2,roof,wall);
          sash(shape,"v",y-4,1,mid,34,2.2,4.2,"coping");
          for(const v of [b+9,b+19,b+30,b+39]) {
            sash(shape,"u",x,1,v,17,2.25,7.8);
            doorway(shape,"u",x,1,v,.25,12.1,2.7,"ashlar",v===b+19?trim:"shopGlass");
          }
          face(shape,"u",x,1,side,12.4,14.3,(y-b)*.47,trim,1.85);
        } else gable(shape,a,x,b,y,eave,rise,roof,wall,true);
        const chimney=corner?a+7:x-5;
        block(chimney-2.7,chimney+2.7,side-3,side+3,eave+rise-6,eave+rise+6,index===1?"brick":"ashlar");
        block(chimney-3.45,chimney+3.45,side-3.55,side+3.55,eave+rise+5,eave+rise+6.65,"coping");
        for(const [edge,dir] of [[b,-1],[y,1]]) {
          for(const at of [a+6.6,mid,x-6.6]) {
            if(index===0&&at===mid) {
              sash(shape,"v",edge,dir,at-2.4,16.4,1.85,7.6);
              sash(shape,"v",edge,dir,at+2.4,16.4,1.85,7.6);
            } else sash(shape,"v",edge,dir,at,16.4,2.35,7.6);
            if(!corner) sash(shape,"v",edge,dir,at,index===1?28:26,2.15,index===1?6.2:4.9);
          }
          if(dir<0) {
            face(shape,"v",edge,dir,mid,11.5,14.1,14.5,trim,1.7);
            face(shape,"v",edge,dir,mid,13.4,14.15,14.5,"coping",2.1);
            for(const u of [a+7.1,x-7.1]) sash(shape,"v",edge,dir,u,2.7,4.8,8,trim,"shopGlass");
            doorway(shape,"v",edge,dir,mid,.05,11.4,2.8,trim,"wood");
          } else {
            doorway(shape,"v",edge,dir,mid-7.8,.1,10.5,2.45,"ashlar",index===1?"wood":trim);
            sash(shape,"v",edge,dir,mid+6.5,4.5,3.6,7,"ashlar");
          }
          face(shape,"v",edge,dir,mid,eave-1.7,eave-.3,15.4,"ashlar");
        }
        if(index===0) for(const v of [b+12,b+26,b+35]) sash(shape,"u",a,-1,v,15.5,2.1,7.7);
        bar([x-.6,y,2],[x-.6,y,eave-1.5],.62,"iron");
      });
    });

    for(const i of [1,2,3,4]) {
      const [a,,b,y]=terraces[i], c=(b+y)/2, edge=a-5.7;
      model("階段脇の鉄柵 "+i,edge,c,.82,28,13,({block,bar})=>{
        for(const [from,to] of [[b+1.4,c-5.2],[c+5.2,y-1.4]]) {
          block(edge-1.25,edge+1.55,from,to,-2,1.1,"ashlar");
          for(let v=from;v<=to+.1;v+=3.15) bar([edge,v,.7],[edge,v,5.6],.48,"iron");
          bar([edge,from,5.2],[edge,to,5.2],.62,"iron");
          for(const v of [from,to]) bar([edge,v,0],[edge,v,6.15],.78,"iron");
        }
      },true);
    }

    model("ハイストリート角の旧銀行",831.5,641,1.48,40,41,shape=>{
      const {block,bar}=shape;
      const a=795,x=871,b=617,y=665,h=44;
      block(a,x,b,y,-4,15,"limestone",1.3);
      block(a,x,b,y,14,h,"ashlar",1.3);
      const roofSections=8;
      for(let i=0;i<roofSections;i++) {
        const t=i/roofSections;
        block(a+1+t*19,x-1-t*19,b+1+t*23,y-1-t*23,h+i*1.45,h+(i+1)*1.49,"slate");
      }
      for(const z of [3,16,30,43,46]) block(a-1.25,x+1.25,b-1.25,y+1.25,z,z+1.2,"coping");
      block(831,839,632,639,52,59,"ashlar");
      for(const [axis,edge,d,centres] of [
        ["u",a,-1,[624,632.5,641,649.5,658]],
        ["v",y,1,[806,820,833,846,860]],
        ["u",x,1,[627,641,655]]]) {
        for(const k of centres) {
          doorway(shape,axis,edge,d,k,3,10,2.55,"ashlar","glass");
          sash(shape,axis,edge,d,k,20,2.9,8.4);
          sash(shape,axis,edge,d,k,33,2.25,6.3);
        }
      }
      block(788,797,631,651,.2,2.5,"ashlar");
      block(789,796,632,650,2.4,4.1,"coping");
      for(const v of [632.5,649.5]) block(790,794,v-1.6,v+1.6,3.95,15.3,"ashlar");
      block(788,797,630.5,651.5,14.4,17.4,"coping");
      for(const v of [620,627,634,648,655,662]) block(a-.4,a+2,v-.9,v+.9,45.8,49.3,"ashlar");
      bar([a,619,49],[a,664,49],.85,"coping");
    });

    model("旧厩舎の正面棟と馬蹄形の厩舎",1191,32,2.56,91,30,shape=>{
      const {block,bar,round}=shape;
      const low=-156,high=220;
      const arch= b => Math.abs(b)<17 ? 12+13*Math.sqrt(1-(b/17)**2) : 0;
      const arcade= v => {
        const spans=[-84,-55,-26,3,32,61,90,119,148];
        const distance=Math.min(...spans.map(c=>Math.abs(v-c)));
        return distance<9 ? 6.6+8.9*Math.sqrt(1-(distance/9)**2) : 0;
      };
      // The shared roof and walls make one outlined silhouette, including the entrance range.
      for(let v=low+1.28;v<high;v+=2.56) {
        const end=Math.min(v+1.36,high), start=Math.max(v-1.36,low);
        block(1093,1148,start,end,arch(v)-.7,30.8,"limestone");
        const mortarLength=7+Math.abs(Math.sin((v+4)*.4))*6;
        for(let i=0;i<4;i++) {
          const z=5.1+i*6.25;
          if(z>arch(v)+2.1&&((v+i*5)%mortarLength+20)%8>3.4) {
            block(1092,1093.8,start,end,z,z+.82,"mortar");
            block(1147.2,1148.7,start,end,z+1,z+1.85,"mortar");
          }
        }
      }
      gable(shape,1091.5,1149.2,low,high,30.1,15.4,"graphite","limestone");
      for(const edge of [1092,1149]) {
        const dir=edge===1092?-1:1;
        for(let v=-143;v<=208;v+=14.6) {
          if(Math.abs(v)<25) continue;
          sash(shape,"u",edge,dir,v,21,2.4,6.5,"ashlar");
          if(Math.abs(v)<74) doorway(shape,"u",edge,dir,v,1,15,3.55,"ashlar","shopGlass");
          else if(Math.abs(v)<138) sash(shape,"u",edge,dir,v,5,2.6,8,"ashlar");
          else if(Math.round(v)%2===0) doorway(shape,"u",edge,dir,v,0,12,2.6,"ashlar","wood");
        }
        for(let i=0;i<20;i++) {
          const v=i*1.7-16.15,next=v+1.7;
          const z=arch(v),nz=arch(next);
          if(z&&nz) bar([edge+dir*.8,v,z],[edge+dir*.8,next,nz],1.65,"coping");
        }
        for(const v of [-19,19]) {
          face(shape,"u",edge,dir,v,0,35.5,1.9,"ashlar");
          face(shape,"u",edge,dir,v,10,12.4,2.9,"coping");
        }
        bar([edge,low,29],[edge,high,29],1.32,"coping");
        bar([edge,low,30.9],[edge,high,30.9],.82,"iron");
      }
      gable(shape,1089.3,1150.5,-22,22,33,13,"slate","ashlar",true);
      for(const u of [1088.9,1151.1]) {
        bar([u,-22.2,33],[u,0,46],1.38,"coping");
        bar([u,0,46],[u,22.2,33],1.38,"coping");
        bar([u,-21.8,33],[u,21.8,33],1.03,"coping");
        round(u,0,37.5,.9,2.65,2.65,"archShade");
      }
      block(1114.5,1128,-7,7,42,54,"ashlar");
      block(1113.7,1128.8,-7.8,7.8,52.4,54.2,"coping");
      round(1121.3,0,54.4,7.1,7.2,5.9,"copper");
      round(1121.3,0,60,1.4,1.4,1.3,"brass");
      for(const side of [-1,1])
        face(shape,"v",side*7,side,1121.3,46.1,51.2,2.4,"archShade");
      for(const [u,v] of [[1123,-104],[1123,91],[1125,177]]) {
        block(u-3,u+3,v-3.4,v+3.4,41.3,51.6,"limestone");
        block(u-3.6,u+3.6,v-4,v+4,50.2,52.2,"coping");
      }
      // Curved arcade and slate ridgeline wrap into the entrance range without separate sprites.
      const inner = v => 1172+83*Math.sqrt(Math.max(0,1-((v-32)/170)**2));
      for(let v=-137.6;v<=201.7;v+=2.56) {
        const a=inner(v),x=a+31, start=v-1.37,end=v+1.37;
        const opening=arcade(v);
        block(a+5,x,start,end,-2,25.1,"limestone");
        block(a,a+6.1,start,end,opening-.25,25.1,"limestone");
        if(opening>1) block(a+2.4,a+5.4,start,end,.1,opening+.6,"shopGlass");
        if(opening>1) block(a+1.2,a+2.9,start,end,opening-.5,opening+2.1,"ashlar");
        for(let i=0;i<=12;i++) {
          const t=i/12, u=a+t*31, z=25.1+10.8*(1-Math.abs(2*t-1));
          if(z>25.2) block(u-1.65,u+1.65,start,end,24.5,z,"limestone");
          block(u-1.67,u+1.67,start,end,z-.95,z+1.5,"graphite");
        }
        block(x-1.9,x+1.32,start,end,22.1,24.8,"ashlar");
        if(Math.round(v/2.56)%4<2) block(x-.75,x+1.4,start,end,4.8,7.4,"mortar");
      }
      for(const v of [-113,-84,-55,-26,3,32,61,90,119,148,174]) {
        const u=inner(v);
        round(u-.1,v,20.3,1.45,3.0,3.0,"ashlar");
        round(u-1,v,20.3,1.25,1.92,1.92,"archShade");
        bar([u-1.8,v-1.4,20.3],[u-1.8,v+1.4,20.3],.59,"lead");
        bar([u-1.8,v,18.85],[u-1.8,v,21.75],.59,"lead");
        if(v>-95&&v<157) {
          bar([u+.9,v,1],[u+.9,v,14.7],.95,"ashlar");
          bar([u+1.4,v-6.6,5.4],[u+1.4,v+6.6,5.4],.74,"iron");
        } else doorway(shape,"u",u,-1,v,0,11,3.7,"ashlar","wood");
        const outer=u+31.4;
        if(v!==3&&v!==119) {
          face(shape,"u",outer,1,v,4.1,12.7,3.6,"ashlar",1.8);
          face(shape,"u",outer,1,v,5.05,11.85,2.45,v%2?"wood":"archShade",2.7);
        }
        round(outer+.85,v,17.75,1.95,2.75,2.85,"archShade");
      }
      for(const [b,y] of [[low,-131],[195,high]]) {
        block(1145,1198,b,y,-2,26,"limestone");
        gable(shape,1145,1198,b,y,25.7,10.8,"graphite","limestone",true);
        const edge=y===high?b:y,direction=y===high?-1:1;
        for(const u of [1158,1173,1187]) sash(shape,"v",edge,direction,u,7,2.7,8.2,"ashlar");
        for(const u of [1158,1173,1187]) sash(shape,"v",edge,direction,u,18,2.1,5.3,"ashlar");
        const exterior=y===high?y:b;
        const outside=-direction;
        doorway(shape,"v",exterior,outside,1173,0,13.8,4,"ashlar","wood");
        for(const u of [1157,1189]) sash(shape,"v",exterior,outside,u,7.8,2.9,7.5,"ashlar");
        bar([1147,exterior,24.8],[1196,exterior,24.8],1.3,"ashlar");
      }
    });
    return {props,colors};
  }

  const irishRiverLayout=(()=>{
    const reaches=[[-780,-216],[-425,-225],[-250,-248],[-105,-265],[64,-286],[194,-249],
      [247,-179],[274,-141],[286,-136],[297,-114],[305,-86],[326,-28],[334,14],[343,20],[350,22],
      [365,24],[380,32],[427,5],[470,-15],[580,-37]];
    const waterZ=-56, walkZ=-42;
    const bridge={ends:[[-55,350,walkZ],[99,350,walkZ]],center:[22,350],width:28};
    const stairs={top:[-25,265,0],landing:[-53,281,-21],foot:[-84,274,walkZ],width:24,
      approach:[[-25,265,0],[22,267,0],[66,247,0]]};
    function centerAt(v) {
      let i=1;
      while(i<reaches.length-1&&v>reaches[i][0])i++;
      const [a,x]=reaches[i-1],[b,y]=reaches[i];
      const t=Math.min(1,Math.max(0,(v-a)/(b-a)));
      return x+(y-x)*t;
    }
    return {reaches,centerAt,waterZ,walkZ,bridge,stairs};
  })();

  function irishRiver({heading,box,rod,oval}) {
    const {reaches,centerAt,waterZ,walkZ,bridge,stairs}=irishRiverLayout;
    const colors={
      slate:["#4f5350","#686e65","#838779"], ash:["#737870","#91978a","#adb0a3"],
      iv:["#979a8b","#bcbaab","#d2cdbc"], deep:["#484944","#626650","#7d816e"],
      tan:["#676b61","#858674","#a3a090"], moss:["#4d5749","#606b55","#79846a"],
      steel:["#606f70","#8a9995","#bdc4b8"], ink:["#363f40","#525d5d","#717b78"],
      tea:["#59584e","#747466","#929285"], foam:["#797e72","#a8aa99","#bcbbab"],
    };
    const props=[];
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const mix=(a,b,t)=>a+(b-a)*t;
    const angle=(du,dv)=>heading+Math.atan2(dv,du)*180/Math.PI;
    const station=(v,offset)=>[centerAt(v)+offset,v];

    function model(label,anchor,size,facing,draw,bounds) {
      const parts=[];
      const n=x=>Number((x/size).toFixed(3));
      draw({
        block:(x,y,z,a,b,h,material,round=.06)=>parts.push(box(n(x),n(y),n(z),n(a),n(b),n(h),material,n(round))),
        bar:(a,b,r,material)=>parts.push(rod(...a.map(n),...b.map(n),n(r),material)),
        boulder:(x,y,z,a,b,h,material)=>parts.push(oval(n(x),n(y),n(z),n(a),n(b),n(h),material)),
      });
      props.push({label,parts,at:[[...anchor,size,facing]],bounds,surface:true});
    }

    function sections(start,end,stride,offset,paint) {
      const nodes=[start,...reaches.map(([v])=>v).filter(v=>v>start&&v<end),end];
      for(let i=1;i<nodes.length;i++) {
        const a=nodes[i-1], b=nodes[i];
        const count=Math.ceil(Math.hypot(centerAt(b)-centerAt(a),b-a)/stride);
        for(let j=0;j<count;j++) {
          const v=mix(a,b,j/count), endV=mix(a,b,(j+1)/count);
          const [u]=station(v,offset), [endU]=station(endV,offset);
          const du=endU-u,dv=endV-v,len=Math.hypot(du,dv);
          paint([u+du/2,v+dv/2],angle(du,dv),len,du/len,dv/len);
        }
      }
    }

    // Stone above the walk is the garden retaining wall, with a break at the side steps.
    let wallIndex=0;
    for(const [start,end] of [[-585,255],[305,331],[376,432]]) {
      sections(start,end,31,69,(anchor,face,length,du,dv)=>{
        const index=++wallIndex;
        const x=8*dv,y=8*du;
        const top=30.5+1.8*Math.sin(anchor[1]*.047);
        model(`城丘の石灰岩擁壁 ${index}`,anchor,1.42,face,({block,boulder})=>{
          block(x+.88,y,top*.46,4.45,length/2+.32,top*.50,"slate",.5);
          const rowHeight=top/7;
          for(let row=0;row<7;row++) {
            const z=(row+.49)*rowHeight;
            let along=-length/2;
            for(let count=0;along<length/2-.4;count++) {
              const seam=(index*13+row*7+count*3)%11;
              const bay=Math.min(length/2-along,4.4+seam*.37);
              const middle=along+bay*.5;
              const shade=row===6&&seam<5?"moss":seam<3?"ash":seam<7?"tan":"slate";
              block(x-3.32+seam*.11,y+middle,z,1.53,bay*.45,rowHeight*.42,shade,.6);
              if(seam===2&&row>3)boulder(x-4.30,y+middle,z+.72,1.08,bay*.29,.78,"moss");
              along+=bay;
            }
          }
          block(x+.12,y,top-.3,4.63,length/2+.36,1.25,"ash",.44);
        },{radius:20,height:28});
      });
    }

    // Stainless uprights stand on the paved side of the river edge.
    let railIndex=0;
    for(const [start,end] of [[-563,322],[373,423]]) {
      sections(start,end,33,55,(anchor,face,length,du,dv)=>{
        const index=++railIndex,x=-2*dv,y=-2*du, half=length/2;
        model(`カナル・ウォークのステンレス柵 ${index}`,anchor,1.26,face,({block,bar})=>{
          const start=y-half,end=y+half;
          bar([x,start,6.7],[x,end,6.7],.93,"steel");
          bar([x,start,1.85],[x,end,1.85],.41,"ink");
          const count=Math.max(1,Math.round(length/6.3));
          for(let i=0;i<count;i++) {
            const point=mix(start,end,(i+.13)/count);
            const post=i%4===0;
            bar([x,point,0],[x,point,6.66],post?.66:.43,post?"ink":"steel");
            if(post)block(x,point,.44,1.10,1.17,.61,"ash");
          }
        },{radius:19,height:9});
      });
    }

    const paving=[];
    for(const v of [142,174,202,231,255,304,322,387]) {
      const a=centerAt(v-1), b=centerAt(v+1);
      paving.push([...station(v,59),1.26,angle(b-a,2)]);
    }
    props.push({label:"川沿いの舗装を横断する淡い石帯",parts:[box(0,0,.12,7.35,.68,.16,"iv")],at:paving,surface:true});

    const low=stairs.foot,middle=stairs.landing,high=stairs.top;
    function flight(label,a,b) {
      const [u,v,z]=a, [endU,endV,endZ]=b;
      const du=endU-u,dv=endV-v,len=Math.hypot(du,dv);
      const count=Math.round((endZ-z)/3.5), run=len/count, half=stairs.width/2;
      model(label,[u,v],1.53,angle(du,dv),({block,bar})=>{
        for(let i=1;i<=count;i++) {
          const y=(i-.47)*run,z=3.5*i;
          block(0,y,z/2,half,run/2+.21,z/2,"slate",.16);
          block(0,y,z-.34,half+.30,run/2+.27,.59,"iv",.10);
          block(0,y-run*.46,z-1.07,half+.16,.85,.62,"ash",.10);
          for(const x of [-half+.62,half-.62])block(x,y,z-.46,.92,run/2+.22,.72,"tan");
        }
        for(const side of [-1,1]) {
          const x=side*(half-1.35);
          bar([x,.9,8],[x,len-.65,3.5*count+5.1],.61,"steel");
          for(let i=0;i<count;i+=2) {
            const h=3.5*(i+1), y=run*(i+.25);
            bar([x,y,h],[x,y,h+5.05],.59,"ink");
          }
        }
      },{radius:31,height:21});
    }
    flight("バラ園脇から川へ下る石段・下段",low,middle);
    flight("バラ園脇から川へ下る石段・上段",middle,high);
    model("川へ下りる石段の踊り場",middle.slice(0,2),1.35,heading,({block})=>{
      block(0,0,.35,11.25,10.30,.74,"iv",.63);
      block(0,0,1,.41,9.6,.29,"tan");
    },{radius:14,height:5});

    model("カナル広場の磨いた石の腰掛け",[110,366],1.35,heading+13,({block})=>{
      block(0,0,1.7,8.6,2.3,1.87,"ash",.32);
      block(0,0,4.04,9.1,2.54,.74,"iv",.35);
    },{radius:10,height:8});

    const halfSpan=(bridge.ends[1][0]-bridge.ends[0][0])/2;
    const deckBase=walkZ-waterZ;
    const deck=y=>deckBase+3.3*(1-clamp(Math.abs(y)/halfSpan,0,1)**2)**1.20;
    const apertureWidth=59, apertureCenter=-7;
    const opening=y=>-2.0+14.9*Math.sqrt(Math.max(0,1-((y-apertureCenter)/apertureWidth)**2));
    model("1910年のジョンズ橋・浅い一径間アーチ",bridge.center,1.78,heading,({block,bar})=>{
      const halfWidth=bridge.width/2;
      for(let y=-halfSpan+1.04;y<halfSpan;y+=2.08) {
        const top=deck(y), within=Math.abs(y-apertureCenter)<apertureWidth;
        const low=within?Math.max(0,opening(y)):0;
        block(0,y,(top-1.0+low)/2,halfWidth,1.73,(top-1.0-low)/2,"slate");
        block(0,y,top-.54,halfWidth-1.65,1.72,.71,"tea");
        for(const x of [-halfWidth,halfWidth]) {
          block(x,y,(top-.35+low)/2,1.22,1.71,(top-.35-low)/2,"ash");
          if(within)block(x*1.044,y,low+.82,.85,1.69,1.12,"foam");
          block(x*1.016,y,top+2.42,1.05,1.76,2.66,"iv");
          block(x*1.024,y,top+4.64,1.34,1.78,.66,"ash");
        }
      }
      for(const x of [-halfWidth,halfWidth]) {
        for(let y=-halfSpan;y<halfSpan;y+=11) {
          const next=Math.min(halfSpan,y+11);
          bar([x,y,deck(y)+4.83],[x,next,deck(next)+4.83],.84,"ash");
        }
      }
      for(const y of [-66,66]) {
        const x=y<0?-13.8:13.8,z=deck(y)+4.5;
        bar([x,y,z-1],[x,y,z+11],.83,"ink");
        block(x,y,z+11,1.62,1.53,1.52,"ink",.62);
        block(x,y,z+11,1.14,1.08,1.0,"iv",.35);
        block(x,y,z+12.46,1.62,1.6,.57,"ink",.5);
      }
    },{radius:49,height:23});

    function createMotion(ground,camera) {
      const pack=rgb=>{
        const n=typeof rgb==="string"?Number.parseInt(rgb.slice(1),16):rgb;
        return (0xff000000|(n&255)<<16|n&0xff00|n>>>16)>>>0;
      };
      const waterColors=new Set((ground.waterColors??[]).map(pack));
      const riverCenter=ground.riverCenter??centerAt;
      const masks=new WeakMap(), yaw=camera.heading*Math.PI/180;
      const sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      return (ctx,scene,seconds)=>{
        if(seconds==null||!waterColors.size)return;
        const {width,height,middle,scale}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(pixels,pixel=>waterColors.has(pixel));
          masks.set(scene,mask);
        }
        ctx.save();
        for(let i=0;i<65;i++) {
          const speed=22+2.8*(i%7), travel=(i*43.71+i*i*.673+seconds*speed)%1320;
          const downstream=603-travel;
          const lane=-55+((i*17)%94), size=11+(i*13%29);
          const strong=i%5<2;
          ctx.fillStyle=strong?"#a4bfb4":"#8eafaa";
          ctx.globalAlpha=(strong?.50:.34)*(.78+.22*Math.sin(seconds*2.7+i)**2);
          let last=-1;
          for(let distance=0;distance<size;distance+=1.4) {
            if(i%6===1&&distance>size*.48&&distance<size*.66)continue;
            const v=downstream+distance;
            const u=riverCenter(v)+lane+Math.sin(v*.039+i*.7)*3.25+.29*distance;
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-waterZ)*scale);
            const index=y*width+x;
            if(x>=0&&x<width&&y>=0&&y<height&&mask[index]&&index!==last) {
              ctx.fillRect(x,y,1,1);
              last=index;
            }
          }
        }
        ctx.restore();
      };
    }

    return {props,colors,createMotion};
  }

  function irishPlaza({heading,box,rod}) {
    const colors={
      ash:["#77766a","#99998a","#b6b6a5"],iv:["#8e8c7d","#aaa99a","#c8c6b6"],
      slate:["#525650","#6c7167","#898b7d"],ink:["#353937","#4b504c","#66695c"],
      steel:["#657270","#86928b","#a8aea4"],ice:["#596969","#788582","#a7afa0"],
      sun:["#9f7e46","#c4a254","#dec47b"],tea:["#625244","#81705e","#a2947d"],
    };
    const props=[];
    function add(label,parts,at,surface=true){props.push({label,parts,at,surface});}
    const put=(u,v,size=1,angle=0)=>[u,v,size,heading+angle];

    // The stone-coloured information kiosk has a long flat roof and a glazed exhibition strip.
    const kiosk=[
      box(0,0,1.1,18.7,6.0,1.1,"ash"),
      box(0,0,8.8,18.1,5.42,7.7,"ash"),
      box(0,0,16.5,19,6.36,1.28,"iv"),
      box(-11.82,5.44,8.7,6.0,.82,6.55,"slate"),
      box(3.1,5.46,8.6,8.75,.45,5.1,"ink"),
      box(3.1,5.9,9.0,8.16,.38,4.65,"ice"),
      box(13.65,5.45,8.4,1.48,.73,6.20,"tea"),
      box(0,5.78,2.13,18.0,.58,1.13,"iv"),
      box(-17.55,0,8.42,.62,5.0,6.96,"ash"),
    ];
    for(const x of [-7.65,-3.85,0,3.85,7.65,11.65])
      kiosk.push(box(x,6.27,8.75,.41,.23,5.2,"steel"));
    for(const x of [-7.8,8.95])
      kiosk.push(box(x,6.30,10.95,1.24,.28,2.15,"sun"));
    kiosk.push(rod(-5.8,6.36,12.15,4.72,6.36,5.7,.46,"iv"),
      rod(1.5,6.36,12.2,7.8,6.36,6.57,.4,"iv"));
    add("パレード広場のコンクリートの案内所",kiosk,[put(490,485,1.1,12)],false);

    const bench=[
      box(0,0,1.18,10.85,2.75,1.18,"ash"),
      box(0,-1.03,3.2,11.65,3.52,1.28,"iv",.52),
      box(0,1.35,4.95,11.65,1.16,2.38,"ash",.42),
    ];
    add("並木沿いのコンクリートの腰掛け",bench,[
      put(472,440,1.12,8),put(515,480,.94,11),put(552,520,1.08,13),
    ]);
    add("並木沿いの自転車ラック",[
      rod(-3.8,0,0,-1.8,0,4.6,.71,"steel"),
      rod(-1.8,0,4.6,1.75,0,4.6,.71,"steel"),
      rod(1.75,0,4.6,3.8,0,0,.71,"steel"),
    ],[put(530,490,1,10),put(541,497,1,10),put(552,504,1,10)]);
    return {props,colors};
  }

  const {terrain,props:terrainProps} = irishTerrain();
  const pieces = [irishTown({heading,box,rod,oval}), irishRiver({heading,box,rod,oval}), irishPlaza({heading,box,rod,oval})];

  function sceneryModel(renderer,fallback,recipes) {
    const frames = new Map();
    return (label,angle,projectedSize,stretch=1) => {
      const model = recipes.get(label);
      if(!model) return fallback(label,angle,projectedSize,stretch);
      const resolution = Math.max(1/8,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key = `${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const bounds = model.bounds && {
          radius:Math.ceil(model.bounds.radius*Math.max(1,stretch)),height:model.bounds.height,
        };
        const sprite = renderer.sculpt(model.parts.join(";"),resolution,stretch,bounds);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas,{...sprite,pixelColors:model.colors},angle,{depth:true,surface:model.surface});
        const pixels = canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  function resolvedPieces(renderer) {
    const slots = ["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    return [...pieces,irishParkDetails()].flatMap(({props,colors}) => {
      const names = Object.keys(colors);
      const indices = new Map(names.map((name,index)=>[name,slots[index]]));
      const shades = palette(renderer,Object.fromEntries(names.map(name=>[indices.get(name),colors[name]])));
      return props.map(prop=>({...prop,colors:shades,
        parts:prop.parts.map(part=>part.replace(/\S+$/,name=>indices.get(name)??name))}));
    });
  }

  registerRegionalField({
    country:"eu",id:1,key:"ireland",place:"アイルランド",name:"キルケニー城とパレード広場",
    site:"キルケニー、パレード広場とノア川",landmark:"キルケニー城のパレード側の公開門",
    description:"円塔の間にある石門を抜けると、石敷きのパレード広場に出る。細い車道の向かいには、馬蹄形の中庭を抱く旧厩舎。赤煉瓦の連棟が広場の縁を囲み、バラ園の下では石積みと遊歩道がノア川をたどる。門前の舗装を広げ、川と街区までの距離を一画面に収めた。",
    sources:[
      ["アイルランド公共事業局・街路側の公開門の写真","https://heritageireland.ie/assets/uploads/2022/04/Social-Story-Children-April-2022-Kilkenny.pdf#page=7"],
      ["アイルランド公共事業局・城、庭園と街区の案内図","https://www.kilkennycastle.ie/wp-content/uploads/2022/06/map-Eng_compressed-1.pdf#page=2"],
      ["アイルランド公共事業局・庭園の噴水と公園の鉄門","https://www.kilkennycastle.ie/park-and-gardens/"],
      ["アイルランド建築遺産台帳・キルケニー城","https://www.buildingsofireland.ie/buildings-search/building/12001066/kilkenny-castle-the-parade-castle-road-dukesmeadows-st-patricks-par-kilkenny-kilkenny"],
      ["キルケニー県・旧厩舎と広場沿いの保護建築","https://kilkennycoco.ie/eng/services/planning/conservation/record-of-protected-structures/2024-kilkenny-city-and-environs-rps.pdf#page=18"],
      ["キルケニー県・ハイ・ストリートとローズ・イン・ストリートの保全地区","https://ourplan.kilkenny.ie/archive/node/131.html"],
      ["GKMP設計者・広場、擁壁と川沿いの遊歩道","https://www.gkmp.ie/3251810-urban-landscaping-kilkenny"],
      ["アイルランド建築遺産台帳・ジョンズ橋","https://www.buildingsofireland.ie/buildings-search/building/12000229/johns-bridge-rose-inn-street-john-street-lower-gardens-st-johns-par-kilkenny-kilkenny"],
      ["キルケニー県・川岸の街路地図と図面","https://consult.kilkenny.ie/en/system/files/materials/6840/01_App%20A%20-%20Drawings.pdf#page=3"],
      ["Vantor/Esri・2025年4月9日の正射画像","https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/0/2081773?f=pjson"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const placement = resolvedPieces(renderer);
      const recipes = new Map(placement.map(prop=>[prop.label,prop]));
      const scenery = createFieldScenery(ground,sceneryModel(renderer,sceneryFrame,recipes),terrain.color,art.camera.pitch);
      for(const {label,parts,at,surface,angle:facing=heading} of [...terrainProps,...placement]) {
        model(label,parts,facing,surface);
        for(const [u,v,size,angle=facing,motion,stretch] of at) scenery.place(label,u,v,size,angle,motion,stretch);
      }
      const waterMotion = pieces.find(piece=>piece.createMotion)?.createMotion(ground,art.camera);
      function paintMotion(ctx,scene,seconds) {
        scenery.paintMotion(ctx,scene,seconds);
        if(seconds!==null) waterMotion?.(ctx,scene,seconds);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,paintMotion,
        hasMotion:scenery.hasMotion||!!waterMotion,
        drawEnemyFort:fortStamp(renderer,art.camera)};
    },
  });
})();
