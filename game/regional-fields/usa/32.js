"use strict";

(() => {
  const name = "ラスベガス・Sphereの東広場";
  const origin = [20,3], sill = 76, unit = 2.05;
  const cycle = 8, frameCount = 36, turn = 2*Math.PI;
  const shellHeight=100, shellRadius=72, shellCenter=shellHeight-shellRadius;
  const sections=[13,16,20,24,29,34,39,45,51,57,63,69,74,79,83,87,90,93,95,97,99,100]
    .map(z=>{
      const radius=Math.sqrt(Math.max(0,shellRadius**2-(z-shellCenter)**2));
      return [z,radius*Math.min(1,.73+.27*(z-13)/11)];
    });
  const finish = {
    ash:["#585467","#85808e","#aaa0a7"], iv:["#7f727d","#ad9c9f","#dbcdca"],
    deep:["#25283d","#393a53","#50536b"], ink:["#1b1928","#2b2639","#43384a"],
    steel:["#4f5a70","#768496","#9da5ae"], sky:["#2a445c","#476781","#7292a5"],
    ice:["#264b65","#4b687e","#738d98"], sun:["#ad7d61","#dcb493","#f6deb4"],
    sea:["#010304","#010304","#010304"],
  };
  const ledTag = rgba("#010304");

  function rgba(hex) {
    const rgb = Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }

  function sphereRecipe() {
    const parts = [];
    const point = (u,v,z) => [(origin[1]-v)/unit,(u-origin[0])/unit,z/unit];
    function block(u0,u1,v0,v1,z0,z1,material) {
      const center = point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2);
      const half = [(v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit)];
      parts.push(`b ${center.join(" ")} ${half.join(" ")} 0 ${material}`);
    }
    function ring(u,v,z0,z1,r0,r1,material) {
      parts.push(`t ${point(u,v,z0).join(" ")} ${(z1-z0)/unit} ${r0/unit} ${r1/unit} 1 ${material}`);
    }

    ring(18,-3,0,13.2,52.8,54.5,"ash");
    ring(18,-3,12.2,17.7,54.5,57,"iv");
    ring(18,-3,16.7,19.4,57,53,"deep");
    for(let i=1;i<sections.length;i++) {
      const [z0,r0]=sections[i-1], [z1,r1]=sections[i];
      ring(...origin,z0,z1,r0,r1,"sea");
    }

    // 低い基壇の曲面にガラス列を沿わせ、中央の黒い仕切りの南隣を出撃戸とする。
    const radius=54.2;
    const at = v => 18+Math.sqrt(radius**2-(v+3)**2);
    for(let v=-42;v<=40;v+=4.4) {
      const u=at(v), recess=v>=-13 && v<=13;
      if(recess) {
        block(u-6,u+5,v-2.6,v+2.6,0,15.5,"void");
        block(u-7,u-5.2,v-2.5,v+2.5,0,15.5,"deep");
      } else {
        block(u-2.2,u+.7,v-2.52,v+2.52,1.3,13.3,"ink");
        block(u-.8,u+1.35,v-1.9,v+1.9,1,10.7,"sky");
        block(u-.3,u+1.55,v-2.2,v-1.2,1.1,11.2,"steel");
        block(u-.5,u+1.4,v-2.5,v+2.5,11.15,14,"ink");
        if(Math.round(v)%4===0) block(u+.2,u+1.6,v-.9,v+.9,12,13,"sun");
      }
    }
    // 玄関の一組だけ、黒い間口の奥のガラスと暖色の庇を一続きに見せる。
    block(68,72.7,-14.8,14.8,0,17.4,"ink");
    block(70.5,74.1,-15.4,-11.0,1,17.5,"ink");
    block(70.5,74,11.2,14.3,1,17.5,"ink");
    for(const v of [-5.6,5.6]) {
      block(71,74.1,v-4.6,v+4.6,1.5,14.7,"ice");
      block(73.8,74.45,v-4.2,v+4.0,12.2,13.15,"steel");
      block(73.8,74.45,v-2.1,v-.65,4.9,6.8,"sun");
    }
    block(72.6,74.2,-1.2,1.2,1.6,15.5,"ink");
    block(70.2,74.7,-14.8,14.8,15.0,17.4,"ink");
    block(73.6,75.8,-14.1,14.1,16.8,18.9,"sun");
    return parts;
  }

  const fort = sphereRecipe();

  function sphereStamp(renderer,camera) {
    const {heading,pitch}=camera, yaw=heading*Math.PI/180;
    const sin=Math.sin(yaw), cos=Math.cos(yaw);
    const offsetU=origin[0]-sill, offsetV=origin[1];
    const offsetX=-offsetU*sin-offsetV*cos, offsetY=(offsetU*cos-offsetV*sin)*pitch;
    const palette=[0];
    for(const [material,tones] of Object.entries(finish)) {
      const sample=renderer.sculpt(`b 0 0 2 1 1 1 0 ${material}`);
      const bright=Math.max(...sample.data);
      tones.forEach((color,tone)=>{palette[bright-2+tone]=rgba(color);});
    }
    const volume=renderer.sculpt(fort.join(";"),1,1,{radius:39,height:52});
    const source=document.createElement("canvas");
    const depth=renderer.drawStack(source,{...volume,pixelColors:palette},heading,{depth:true});
    const frame=sphereFrames(source,depth,volume,heading,pitch);
    let cut;
    return (ctx,x,y,scale,seconds) => {
      const time=seconds===null ? 0 : (seconds%cycle+cycle)%cycle;
      const index=Math.floor(time*frameCount/cycle);
      let canvas;
      if(ctx.fortCut) {
        const removed=Math.floor(volume.count*ctx.fortCut.progress);
        if(!cut||cut.removed!==removed) {
          const source=document.createElement("canvas");
          const depth=renderer.drawStack(source,{...volume,pixelColors:palette},heading,{depth:true,removeBottom:removed});
          cut={removed,frame:sphereFrames(source,depth,{...volume,floor:volume.floor+removed},heading,pitch)};
        }
        canvas=cut.frame(index);
        ctx.fortCut.stamped=true;
      } else canvas=frame(index);
      const dot=unit*scale;
      ctx.drawImage(canvas,Math.round(x+offsetX*scale-volume.frameHalf*dot),Math.round(y+offsetY*scale-volume.floor*dot),
        Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function sphereFrames(source,depth,volume,heading,pitch) {
    const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
    const {width,height}=source, {frameHalf,floor}=volume;
    const still=depth && source.getContext("2d").getImageData(0,0,width,height);
    const colors=still ? new Uint32Array(still.data.buffer) : [];
    const leds=[];
    for(let i=0;i<colors.length;i++) {
      if(colors[i]!==ledTag) continue;
      const sx=i%width-frameHalf, sy=Math.floor(i/width)-floor;
      // 投影の深度から球殻上の位置を求め、全コマで同じ断面と輪郭を使う。
      const z=Math.round((depth[i]*pitch-sy)/(1+pitch*pitch));
      const flatY=(sy+z)/pitch;
      const x=Math.round(sx*cos+flatY*sin), y=Math.round(flatY*cos-sx*sin);
      const angle=Math.atan2(-x,y), progress=(z*unit-13)/(shellHeight-13);
      const shade=.64+.35*Math.max(0,Math.cos(angle-.85))+.045*Math.cos((x-y)*Math.PI/2);
      const wave=angle+progress*7.4+.65*Math.sin(3*angle-4*progress);
      leds.push({index:i,wave,shade,progress});
    }
    const frames=new Array(frameCount);
    return function frame(index) {
      if(!still) return source;
      if(frames[index]) return frames[index];
      const canvas=index===0 ? source : document.createElement("canvas");
      canvas.width=width;
      canvas.height=height;
      const ctx=canvas.getContext("2d"), image=ctx.createImageData(width,height);
      image.data.set(still.data);
      const pixels=new Uint32Array(image.data.buffer);
      const phase=index*turn/frameCount;
      for(const {index:at,wave,shade,progress} of leds) {
        const primary=((1+Math.cos(wave-phase))*.5)**4;
        const stripe=((1+Math.cos(2*(wave-phase)+.92))*.5)**10;
        const r=Math.round((27+57*primary+17*stripe+8*progress)*shade);
        const g=Math.round((41+130*primary+32*stripe)*shade);
        const b=Math.round((81+111*primary-9*stripe+18*progress)*shade);
        pixels[at]=(0xff000000|(b<<16)|(g<<8)|r)>>>0;
      }
      ctx.putImageData(image,0,0);
      frames[index]=canvas;
      return canvas;
    };
  }

  function nevadaTerrain() {
    const {heading}=battleArt.camera;
    const cell=3.5, court=11;
    const colors={
      soil:0x77635e, gravel:0x91786b, dry:0x746f60, turf:0x536650, green:0x577659,
      bunkerEdge:0x857960, sand:0xb2a185, asphalt:0x4c4858, access:0x575361, parking:0x625b65,
      shoulder:0x7b6f70, slab:0xaaa2a7, path:0x9b9091, joint:0x9d959e, curb:0xb9aea4,
      stripe:0x948b94, yellow:0x8f795b, median:0x88796d, portalLight:0xc3b19a, portalSpill:0xb0a39e,
    };
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); };
    const mod=(n,d)=>((n%d)+d)%d;

    const sands=[[-680,-303,4],[-342,-320,2.5],[50,-338,-3.25],[360,-354,-9],
      [715,-365,-14],[1105,-378,-18],[1258,-380,-20],[1430,-366,-23],[1645,-343,-24.5]];
    const manhattan=[[1258,-380,-20],[1266,-152,-19],[1282,32,-17],[1310,285,-14],[1355,647,-11],[1377,875,-10]];
    const westchester=[[-342,730,-7],[44,714,-5.8],[426,698,-6.5],[679,689,-9.2],
      [1045,665,-11],[1355,647,-11],[1639,630,-13]];
    const koval=[[-367,-700,4],[-342,-320,2.5],[-343,-163,1],[-337,-45,-.4],
      [-326,178,-3],[-328,430,-4],[-342,730,-7],[-338,890,-8]];
    const privateRoad=[[341,-350,-8.6],[370,-295,-3.5],[417,-202,0],[448,-115,0],[469,-10,0],
      [471,92,0],[454,194,0],[418,275,-3.5],[355,345,-7],[314,433,-8],
      [356,512,-9],[504,605,-9],[679,689,-9.2]];
    const driveEdge=[[523,218,-3.5],[631,262,-7],[666,318,-8],[682,415,-9],
      [674,490,-10],[615,572,-10.5],[679,689,-9.2]];
    const firstParkingExit=[[470,41,0],[580,22,0],[673,36,0],[730,93,0],[755,178,0],
      [743,255,-4],[666,318,-8]];
    const parkingEnd=[[728,93,0],[897,104,0],[1067,88,-3.5],[1192,37,-13],[1282,32,-17]];
    const golfAccess=sands.map(([u,v,z])=>[u,v-91,z+3.5]);
    const islands=[[[465,274,-3.5],[612,340,-7]],[[419,350,-7],[589,425,-7]],[[390,426,-7],[563,511,-7]]];
    const lotDivider=[[445,542,-7],[489,562,-7],[547,564,-7],[570,549,-7],[601,525,-7]];
    const northWalk=[[96,-213,0],[229,-226,-.5],[315,-255,-1.5],[366,-307,-4]];
    const westWalk=[[100,226,0],[177,247,-1.75],[262,271,-3.5],[320,300,-5.5],[356,330,-7]];
    const pickupWalk=[[470,-25,0],[538,-26,0],[590,-52,0],[608,-136,0],[613,-212,-1.5],[645,-257,-3.5]];
    const garageWalk=[[-274,-72,-3.5],[-214,-97,-3.5],[-158,-105,-3.5],[-87,-100,-2],[-42,-70,-1]];

    const canopy=[[-470,-62,21],[-402,-47,21],[-342,-41,21],[-275,-40,21],[-232,-44,21],
      [-189,-57,21],[-150,-73,21],[-105,-76,20.5],[-65,-57,20],[-32,-30,20]];
    const guideway=[[-328,568,31],[-330,380,34],[-337,180,37],[-349,-45,43],[-347,-173,42],
      [-334,-233,40],[-295,-284,36],[-226,-313,33],[-130,-328,30],
      ...sands.slice(2).map(([u,v,z])=>[u,v-3,z+34])];

    function curve(points,step=26) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const a=points[Math.max(0,i-1)], b=points[i], c=points[i+1], d=points[Math.min(points.length-1,i+2)];
        const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step);
        for(let j=1;j<=count;j++) {
          const t=j/count;
          const cubic=(bb,cc,aa,dd)=>bb+.5*t*(cc-aa+t*(2*aa-5*bb+4*cc-dd+t*(3*bb-3*cc+dd-aa)));
          result.push([cubic(b[0],c[0],a[0],d[0]),cubic(b[1],c[1],a[1],d[1]),mix(b[2],c[2],t)]);
        }
      }
      return result;
    }

    // Clip path sampling to nearby segments before finding the closest spot on the pavement.
    const bucketSize=96;
    function corridor(points,margin,smooth=true) {
      const route=smooth?curve(points):points;
      const slots=new Map();
      let length=0;
      for(let i=1;i<route.length;i++) {
        const a=route[i-1], b=route[i], du=b[0]-a[0], dv=b[1]-a[1], len=Math.hypot(du,dv);
        const segment={a,b,du,dv,len,start:length};
        length+=len;
        for(let x=Math.floor((Math.min(a[0],b[0])-margin)/bucketSize);x<=Math.floor((Math.max(a[0],b[0])+margin)/bucketSize);x++) {
          for(let y=Math.floor((Math.min(a[1],b[1])-margin)/bucketSize);y<=Math.floor((Math.max(a[1],b[1])+margin)/bucketSize);y++) {
            const key=x*128+y;
            if(!slots.has(key))slots.set(key,[]);
            slots.get(key).push(segment);
          }
        }
      }
      return (u,v,key)=>{
        const nearby=slots.get(key);
        if(!nearby)return null;
        let best=margin*margin, hit;
        for(const {a,b,du,dv,len,start} of nearby) {
          const x=u-a[0], y=v-a[1], t=clamp((x*du+y*dv)/(len*len),0,1);
          const d2=(x-du*t)**2+(y-dv*t)**2;
          if(d2>best)continue;
          best=d2;
          hit={distance:Math.sqrt(d2),side:(du*y-dv*x)/len,z:mix(a[2],b[2],t),chain:start+len*t};
        }
        return hit??null;
      };
    }

    const roads={
      sands:corridor(sands,90), manhattan:corridor(manhattan,50), westchester:corridor(westchester,55),
      koval:corridor(koval,55), private:corridor(privateRoad,52), loop:corridor(driveEdge,51),
      access:corridor(golfAccess,26), turnout:corridor(firstParkingExit,36), parkingEnd:corridor(parkingEnd,31),
    };
    const walks=[northWalk,westWalk,pickupWalk,garageWalk].map(p=>corridor(p,15));
    const parkingDivider=corridor(lotDivider,23);
    const raisedIslands=[...islands.map(points=>corridor(points,20,false)),parkingDivider];
    const sandsOpenings=[[-342,-320,43],[350,-349,32],[1258,-380,32]];
    const parkingRows=[
      [516,718,-239,-211,26],[766,1018,-227,-197,24],[1020,1128,-253,-217,23],
      [554,930,247,277,27],[823,1126,323,359,24],[834,1117,424,462,25],
      [765,1040,520,555,25],[425,549,527,550,23],
    ];
    const plaza=[[-112,-125],[42,-199],[258,-209],[398,-204],[462,-86],[466,111],
      [415,207],[246,253],[90,277],[-81,216],[-127,51]];
    const parking=[[483,-144],[509,-236],[704,-266],[1075,-250],[1172,-190],[1192,108],
      [1138,546],[1036,654],[806,683],[732,534],[742,278],[598,203],[518,199],[481,79]];
    const eastApron=[[488,-77],[560,-110],[613,-153],[655,-144],[654,-84],[611,-32],[564,-5],[483,-11]];
    const dropOff=[[393,239],[525,229],[631,272],[669,348],[687,484],[645,569],
      [586,638],[475,643],[376,584],[279,473],[270,394],[342,310]];

    function inside(u,v,points) {
      let found=false;
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [x,y]=points[i], [a,b]=points[j];
        if((y>v)!==(b>v) && u<(a-x)*(v-y)/(b-y)+x)found=!found;
      }
      return found;
    }

    const bunks=[
      [484,-531,38,21,.29,.5],[807,-529,49,20,-.18,2.3],[1004,-593,40,28,-.42,3.9],
    ];
    function patch(u,v,x,y,w,h,angle,phase=0) {
      const a=u-x, b=v-y, c=Math.cos(angle), s=Math.sin(angle);
      const xx=(a*c+b*s)/w, yy=(b*c-a*s)/h, t=Math.atan2(yy,xx);
      return Math.hypot(xx,yy)/(1+.13*Math.cos(3*t+phase)+.08*Math.sin(5*t+phase));
    }

    const city={
      base:"land",features:[],color:"#574c51",
      walkableMaterials:["ground","slab","path","joint","asphalt","access","parking","shoulder","stripe","yellow",
        "curb","portalLight","portalSpill"],
      elevation(u,v) {
        const x=500+Math.round((u-500)/cell)*cell, y=Math.round(v/cell)*cell;
        return Math.round(sample(x,y).z/cell)*cell;
      },
    };
    function sample(u,v) {
      const key=Math.floor(u/bucketSize)*128+Math.floor(v/bucketSize);
      const protectedGround=u>=52 && u<=951 && Math.abs(v)<=192.5;
      const north=roads.sands(u,v,key);
      let z=-3.5-8*ease((u-760)/625)-3.5*ease((v-254)/372)+2*Math.cos(u/212+v/187);
      let material="soil";
      if(u>=48 && u<=1113 && Math.abs(v)<=201)material="slab";
      if(u>=-10 && u<=145 && v>=286 && v<=405){z=-3.5;material="shoulder";}

      const avenueV=-340-.043*u;
      if(v<avenueV-76) {
        z+=3.5*ease((avenueV-95-v)/35);
        material="gravel";
        const front=-474-.032*u+18*Math.sin(u/175)+7*Math.sin(u/58);
        if(u>211 && v<front) {
          const wave=Math.sin(u/163+v/211)+.47*Math.sin(v/43-u/159);
          z+=2+5*ease((front-v)/138)+2*wave;
          material=wave>.27?"turf":"dry";
          if(patch(u,v,641,-588,122,55,-.14,.7)<1)material="turf";
          if(patch(u,v,589,-566,47,28,-.38,2)<1)material="green";
          for(const shape of bunks) {
            const r=patch(u,v,...shape);
            if(r<1.18) {
              material=r<1?"sand":"bunkerEdge";
              if(r<.85)z-=2*ease((.85-r)/.4);
            }
          }
        }
      }
      if(Math.abs(v)<282 && u>-131 && u<468 && inside(u,v,plaza)) {
        material="slab";
        z=mix(0,-3.5,ease((Math.abs(v)-180)/110));
        const seam=Math.abs(mod(v+u*.044,55)-27.5)<2.5 || Math.abs(mod(u+v*.075,79)-39.5)<2.5;
        if(u>100 && u<403 && seam)material="joint";
      }
      if(u>470 && Math.abs(v)<690 && inside(u,v,parking)) {
        material=inside(u,v,eastApron)?"slab":"parking";
        z=-3.5*ease((Math.abs(v)-185)/70)-7*ease((u-1000)/200)-3.5*ease((v-340)/240);
        for(const [a,b,c,d,space] of parkingRows) {
          if(u>=a && u<=b && v>=c && v<=d && (v-c<5 || mod(u-a-(v-c)*.14,space)<4.9))material="stripe";
        }
      }
      if(u>265 && u<690 && v>229 && v<645 && inside(u,v,dropOff)) {
        material="asphalt";
        z=-8.4-2.1*ease((v-325)/210);
      }
      if(u>=482 && u<=700 && v>=-288 && v<=-244) {
        z=-3.5;
        material=v<-282?"curb":"access";
      }

      function road(hit,width,paint,edge="shoulder") {
        if(!hit)return;
        const {distance}=hit;
        if(distance>=width+17)return;
        z=mix(hit.z,z,ease((distance-width-3)/14));
        if(distance<width)material=paint;
        else if(edge && distance<width+7)material=edge;
      }

      const sideAccess=roads.access(u,v,key), east=roads.manhattan(u,v,key), south=roads.westchester(u,v,key);
      const west=roads.koval(u,v,key);
      road(sideAccess,14,"access");
      road(west,30,"asphalt");
      road(south,26,"asphalt");
      road(east,24,"asphalt");
      for(const [hit,width] of [[west,30],[south,26],[east,24]]) {
        if(hit && hit.distance<width-10 && Math.abs(hit.side)<2.6 && mod(hit.chain,57)<31)material="yellow";
      }

      for(const walk of walks) {
        const hit=walk(u,v,key);
        if(hit && hit.distance<11) {
          material=hit.distance>7?"path":"slab";
          z=mix(hit.z,z,ease((hit.distance-5)/8)*.35);
        }
      }
      const outer=roads.loop(u,v,key), turnout=roads.turnout(u,v,key), outlet=roads.parkingEnd(u,v,key);
      road(outer,22,"asphalt");
      road(turnout,23,"access");
      if(!east || east.distance>14)road(outlet,18,"parking",null);
      const site=roads.private(u,v,key);
      if(site) {
        const width=mix(30,21,ease((v-199)/60));
        road(site,width,"asphalt");
        if(site.distance>=width && site.distance<width+7)material="path";
        if(v>258 && site.distance>width-5 && site.distance<width-1 && mod(site.chain,58)<26)material="stripe";
      }
      const northConnector=north?.side>15 && u>312 && u<409 && site?.distance<32;
      if(north) {
        const join=sandsOpenings.some(([x,y,w])=>Math.hypot(u-x,v-y)<w);
        if(!northConnector || north.distance<57)road(north,60,"asphalt");
        if(!join && north.distance<6.5) {
          material="median";
        }
        if(!join && north.distance>7 && north.distance<55 && mod(north.chain,63)<28 &&
          (Math.abs(north.distance-23)<2.7 || Math.abs(north.distance-42)<2.75))material="stripe";
      }

      for(const island of raisedIslands) {
        const hit=island(u,v,key);
        if(!hit || hit.distance>11)continue;
        z=hit.z;
        material=hit.distance<5?"gravel":"curb";
        if(hit.distance<3 && hit.chain<15)material="slab";
      }
      if(u>=75 && u<=108 && Math.abs(v)<=12) {
        const falloff=Math.hypot((u-83)/24,(v+1)/12);
        if(falloff<.96)material=falloff<.60?"portalLight":"portalSpill";
      }
      if(protectedGround)z=0;
      return {z,material};
    }

    city.build=(renderer,camera)=>{
      const grid=createFieldTerrainGrid(), {width,half,area,noise,hash,ramp}=grid;
      const shade=[.80,.90,.98,1.05,1.12];
      const names=[];
      const palettes=Object.fromEntries(Object.entries(colors).map(([name,value])=>{
        const rgb=[value>>16,value>>8&255,value&255];
        const start=ramp(...shade.map(t=>rgb.reduce((rgb,c)=>(rgb<<8)|clamp(Math.round(c*t),0,255),0)));
        for(let i=0;i<shade.length;i++)names[start+i]=name;
        return [name,start];
      }));
      const height=new Uint8Array(area), top=new Uint8Array(area), faces=new Uint8Array(area);
      let highest=court;
      for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
        const u=500+(row-half)*cell, v=(half-col)*cell, i=row*width+col;
        const {z,material}=sample(u,v);
        const h=clamp(court+Math.round(z/cell),0,18);
        height[i]=h;
        highest=Math.max(h,highest);
        const wide=noise(u/59,v/56), fine=noise(u/13+3,v/14);
        const earth=/^(soil|dry|turf|green|sand|gravel|bunkerEdge)$/.test(material);
        const tone=earth?clamp(Math.round(.8+wide*2.2+fine*.52+hash(col,row)*.32),0,4):wide>.79?3:2;
        top[i]=palettes[material]+tone;
        faces[i]=palettes[material]+1;
      }
      const surfaceRenderer={...renderer,drawStack(canvas,volume,angle,options){
        return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
      }};
      const ground=bakeFieldTerrain(surfaceRenderer,camera,grid,court,height,top,highest,(_row,_col,i)=>faces[i]);
      const drawGround=ground.draw;
      const angle=camera.heading*Math.PI/180, sin=Math.sin(angle), cos=Math.cos(angle);
      ground.draw=(ctx,scene)=>{
        drawGround(ctx,scene);
        const project=([u,v])=>[scene.width/2+(-(u-500)*sin-v*cos)*scene.scale,
          scene.middle+((u-500)*cos-v*sin)*camera.pitch*scene.scale];
        ctx.fillStyle="#c1b8b6";
        // Keep the painted bars continuous at both render sizes above the level road surface.
        for(const du of [-22,-11,0,11,22]) {
          const points=[[468+du-3.5,-17],[468+du+3.5,-17],[471+du+3.5,18],[471+du-3.5,18]];
          ctx.beginPath();
          ctx.moveTo(...project(points[0]));
          for(const point of points.slice(1))ctx.lineTo(...project(point));
          ctx.closePath();
          ctx.fill();
        }
      };
      ground.materialAt=(u,v)=>{
        const row=Math.round((u-500)/cell)+half, col=half-Math.round(v/cell);
        return names[top[row*width+col]];
      };
      return ground;
    };

    const props=[];
    const scale=1.9;
    const box=(x,y,z,w,d,h,material)=>`b ${x/scale} ${y/scale} ${z/scale} ${w/scale} ${d/scale} ${h/scale} 0 ${material}`;
    function put(label,u,v,z,parts,angle=heading) {
      props.push({label,parts,surface:true,at:[[u,v,scale,angle,undefined,1,z-city.elevation(u,v)]]});
    }
    function elevated(points,unitLabel,parts) {
      for(let i=1;i<points.length;i++) {
        const [u0,v0,z0]=points[i-1], [u1,v1,z1]=points[i];
        const u=(u0+u1)/2,v=(v0+v1)/2,z=(z0+z1)/2;
        const length=Math.hypot(u1-u0,v1-v0);
        put(unitLabel+" "+i,u,v,z,parts(length,i),heading+Math.atan2(v1-v0,u1-u0)*180/Math.PI);
      }
    }
    function supports(points,kind,low,wide,capRaise=0) {
      for(const [i,[u,v,z]] of points.entries()) {
        const base=Math.min(low(u,v),z-5)-1.8;
        put(kind+" "+(i+1),u,v,base,[box(0,0,(z-base)/2,wide,wide,(z-base)/2,"slate"),
          box(0,0,z-base-1.5+capRaise,wide*1.65,wide*1.38,1.5,"ash")]);
      }
    }
    const roofPieces=curve(canopy,43);
    elevated(roofPieces,"ベネチアンからの連絡橋",(length,i)=>{
      const half=length/2+1.8, broad=(i>=8 && i<roofPieces.length-2)?14:10;
      const frame=[box(0,0,-.75,broad,half,1.4,"slate"),box(0,0,4.4,broad-1.55,half,.55,"deep"),
        box(0,0,7.5,broad+1.1,half+1.3,1.35,"deep"),box(0,0,8.8,broad-1,half,.55,"slate")];
      for(const side of [-1,1]) {
        frame.push(box(side*(broad-1),0,3.5,.65,half,3.2,"deep"));
        frame.push(box(side*broad,0,3.5,.9,half*.68,2.45,"slate"));
        for(const y of [-half*.49,half*.49])frame.push(box(side*broad,y,3.5,1.1,1.15,3.8,"ash"));
      }
      return frame;
    });
    supports([[-414,-49,20],[-281,-40,19.6],[-222,-48,19.6],[-152,-73,19.6],[-72,-61,19.2]],
      "連絡橋の支柱",city.elevation,3.5);

    const garage=[box(0,0,2,32,63,3.5,"slate"),box(0,0,8.8,32,63,1.55,"slate"),
      box(0,0,15,32,63,1.7,"slate"),box(0,0,17.2,31,61,1,"slate"),
      box(-13,46,19,10,12,2.6,"slate"),box(22,-40,13.4,8,17,5.7,"deep")];
    for(const x of [-30,30])for(const y of [-56,-35,-13,10,32,54]) {
      garage.push(box(x,y,9.5,1.75,2.8,7.4,"slate"));
    }
    put("コーバル・レーン東の立体駐車場",-222,3,-2.8,garage);

    const railPieces=curve(guideway,84);
    elevated(railPieces,"モノレールの軌道桁",length=>{
      const h=length/2+1.4;
      return [-1,1].flatMap(side=>[box(side*4.1,0,0,2.1,h,2.2,"deep"),
        box(side*4.1,0,1.65,2.12,h,.9,"slate")]);
    });
    supports([[-328,500,30],[-332,298,33],[-341,107,37],[-348,-120,40],[-314,-263,36],
      [-147,-326,28],[46,-337,28],[240,-348,24],[436,-356,22],[620,-363,19],[827,-368,17],
      [1042,-376,14],[1202,-380,12],[1390,-370,10],[1560,-352,8]],"モノレールの橋脚",city.elevation,2.8,1.1);

    return {terrain:city,props};
  }

  function nevadaStreetscape(terrainZ = () => 0, pools = false) {
    const heading=309;
    const box=(x,y,z,rx,ry,rz,mat,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${mat}`;
    const oval=(x,y,z,rx,ry,rz,mat)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${mat}`;
    const rod=(x,y,z,a,b,c,r,mat)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${mat}`;
    const at=(u,v,size,turn=0,level=terrainZ(u,v))=>[u,v,size,heading+turn,null,1,level-terrainZ(u,v)];
    const props=[];
    const prop=(label,parts,places,surface=false)=>props.push({label:`Sphere ${label}`,parts,at:places,surface});

    // 南の設備棟は車路に沿って角を落とし、屋根上に円筒と低い機器を分ける。
    const origin=[67,347], scale=2.50, buildingRatio=.43;
    const stone=[];
    const local=(u,v,z)=>[-(v-origin[1])/scale,(u-origin[0])/scale,z/scale];
    const solid=(u0,u1,v0,v1,z0,z1,color)=>box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
      (v1-v0)/(2*scale),(u1-u0)/(2*scale),(z1-z0)/(2*scale),color);
    const barrel=(u,v,z,r,rz,color)=>oval(...local(u,v,z),r/scale,r/scale,rz/scale,color);
    const tube=(a,b,r,color)=>rod(...local(...a),...local(...b),r/scale,color);
    const bays=[[-8,9,331,380],[8,28,320,396],[27,54,310,398],[53,81,305,393],
      [80,108,299,383],[107,130,293,364],[129,144,288,345]];
    for(const [u0,u1,v0,v1] of bays) {
      stone.push(solid(u0,u1,v0,v1,0,4,"ash"),solid(u0,u1,v0,v1,3,21.9,"slate"),
        solid(u0-1,u1+1,v0-1,v1+1,21,26.4,"ash"),solid(u0,u1,v0,v1,24,26.7,"iv"),
        solid(u0,u1,v1-2,v1+1,24.4,27.7,"steel"));
      stone.push(solid(u0+2,u1-2,v1-2,v1+1,4,6.2,"deep"));
    }
    for(const [u0,u1,v] of [[11,27,396],[30,50,398],[60,77,393],[85,105,383]]) {
      stone.push(solid(u0,u1,v-2,v+2,7,17,"deep"));
      for(const z of [8.8,12.6,16.4])stone.push(solid(u0+1,u1-1,v,v+2.8,z-.8,z+.7,"steel"));
    }
    stone.push(solid(113,125,363,366,3,17,"deep"),solid(114,124,364,367,3,15,"wood"),
      solid(129,145,314,336,4,15,"deep"),solid(130,145,316,335,6,13,"slate"),
      solid(113,145,337,351,15,18,"ash"),solid(109,143,338,352,0,3,"tan"),
      solid(112,123,364,368,14,17,"gold"));

    for(const [u,v,r,top] of [[10,349,7.9,44.3],[32,341,8.8,46.2],[53,334,7.6,44.0]]) {
      stone.push(solid(u-r-2,u+r+2,v-r-2,v+r+2,25.5,29.4,"slate"));
      for(let z=29.2;z<=top;z+=2.20)stone.push(barrel(u,v,z,r,1.76,"deep"));
      stone.push(barrel(u,v,top-.3,r+1.25,1.65,"steel"),barrel(u,v,top+1.1,r-1.1,1.50,"slate"));
      stone.push(tube([u-4,v+2,29],[u-4,v+13,29],1.8,"steel"));
    }
    for(const [u,v,depth,width,h] of [[42,376,8,10,6.2],[72,370,7,12,5.0],
      [90,358,6.5,9,5.6],[117,326,6.3,10,4.3]]) {
      stone.push(solid(u-width,u+width,v-depth,v+depth,26,26+h,"ash"),
        solid(u-width,u+width,v-depth,v+depth,24.8+h,27+h,"steel"));
      for(let w=-width+2;w<=width-2;w+=4.2)stone.push(solid(u+w-.8,u+w+.8,v-depth+2,v+depth-2,26+h,28+h,"deep"));
    }
    stone.push(tube([54,364,30],[86,341,30],2.0,"steel"),tube([87,341,30],[102,345,30],2.0,"steel"),
      solid(22,104,380,383,25.4,27.5,"tan"));
    const supports=bays.flatMap(([u0,u1,v0,v1])=>[[u0+3,v0+3],[u1-3,v1-3]])
      .map(([u,v])=>[origin[0]+(u-origin[0])*buildingRatio,origin[1]+(v-origin[1])*buildingRatio]);
    const floor=Math.min(terrainZ(...origin),...supports.map(p=>terrainZ(...p)));
    prop("南側の設備棟と屋上機器",stone,[at(...origin,scale*buildingRatio,0,floor)]);

    const islands=[[[465,274],[612,340]],[[419,350],[589,425]],[[390,426],[563,511]]];
    const along=([a,b],t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const headingOf=([a,b])=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    const signParts=(name,short=false)=>[
      box(0,0,1.0,3.2,1.95,1.15,"slate",.39),box(0,0,short?4.3:6.0,2.75,1.05,short?4.25:5.95,"deep"),
      box(0,1,short?5.5:8.15,2.35,.68,2.36,name),box(-.6,1.57,short?5.5:8.22,1.16,.45,.62,"iv"),
      box(.95,1.61,short?5.15:7.85,.52,.45,.48,"iv"),box(0,1.06,3.10,1.76,.56,.56,"steel"),
    ];
    ["sea","steel","gold"].forEach((color,i)=>prop(["ヴァレー案内","リムジン案内","タクシー案内"][i],
      signParts(color,true),[at(...along(islands[i],.102),1.22,headingOf(islands[i])+180)]));
    prop("配車アプリ乗降場の案内",signParts("sea"),[at(497,-246,1.35,151),at(602,-250,1.35,147)]);

    const lowStones=[[-8,303,1.13],[15,296,.95],[49,284,1.36],[91,287,.86],[117,274,1.36],
      [157,270,.91],[224,278,1.31],[259,283,1.11],[302,270,.95]];
    const angularStone=[oval(-.55,0,1.65,3.6,4.6,1.85,"tea"),oval(.85,1.0,2.8,2.6,3.6,2.22,"tan"),
      box(-.65,-2.0,2.65,1.45,1.78,1.15,"ash",.59)];
    prop("広場縁の砂礫の岩",angularStone,lowStones.map(([u,v,size],i)=>at(u,v,size,i*31)),true);
    const sage=[oval(-1.8,.1,2.15,3.3,2.3,2.3,"moss"),oval(1.65,1.0,2.95,2.75,3.2,2.64,"lime"),
      oval(.4,-2.0,1.75,2.25,2.85,1.8,"moss")];
    const islandPlants=[[0,.45,.73],[1,.66,.65],[2,.27,1.01],[2,.42,1.15],[2,.56,.99],[2,.69,.91],[2,.84,1.05]];
    prop("乗降島の低木",sage,islandPlants.map(([i,t,size])=>at(...along(islands[i],t),size,headingOf(islands[i]))),true);
    prop("歩道脇の乾いた低木",sage,[[115,280,.92],[178,278,.83],[209,281,1.00],[279,296,.80],
      [326,534,1.25],[429,620,1.01],[573,582,.96],[682,581,1.08]].map(([u,v,s],i)=>at(u,v,s,21*i)),true);

    const cars=[
      [[503,-258,2],[558,-275,11],[604,260,-3],[738,263,0]],
      [[530,-269,8],[597,-274,12],[644,255,3],[533,470,27]],
      [[656,-275,0],[696,244,2],[565,371,20],[633,532,11]],
      [[514,414,23]],
    ];
    function car(body,kind) {
      const long=kind===3, tall=kind===2, length=long?11.8:8.4, top=tall?6.35:5.6;
      const p=[box(0,0,2.65,3.75,length,1.5,body,1.14),box(0,-.34,4.50,3.33,length*(long?.71:.61),1.24,"deep",.85),
        box(0,-.95,top,2.72,length*(long?.53:.43),.84,body,.51),
        box(0,2.45,4.95,2.65,1.48,1.00,"steel",.42),box(0,length-1.2,3.0,3.26,1.34,.85,body,.47)];
      for(const side of [-1,1]) {
        for(const y of [-length*.64,length*.59])p.push(oval(side*3.22,y,1.52,.92,1.43,1.56,"ink"));
        p.push(box(side*2.21,-length+.08,2.45,.69,.5,.55,"red"),
          box(side*2.33,length+.04,2.57,.73,.49,.59,"iv"));
      }
      if(kind===2)p.push(box(0,-.80,7.15,1.33,1.1,.85,"gold",.37));
      return p;
    }
    for(const [i,[name,color,size]] of [["銀色の乗用車","ash",1.17],["濃い色の乗用車","slate",1.23],
      ["淡色の送迎車","tan",1.18],["静止中のリムジン","deep",1.22]].entries()) {
      prop(name,car(color,i),cars[i].map(([u,v,turn])=>at(u,v,size,turn)));
    }

    const lights=[
      [[143,250,-68,1.24],[234,286,-45,1.42,19],[333,300,0,1.31,19],[461,251,171,1.35],
        [702,381,172,1.38],[805,425,95,1.37]],
      [[543,309,113,1.37,16,16],[474,374,113,1.34,16,16],[514,-287,90,1.32,12,18],
        [649,-291,90,1.42,12,15],[797,-298,-90,1.40],[981,-312,-91,1.40],[1154,-315,-93,1.37]],
    ];
    for(const [kind,stops] of lights.entries()) {
      const parts=[box(0,0,.80,1.85,1.85,.98,"steel",.38),rod(0,0,.75,0,0,14.9,.94,"slate")];
      for(const side of kind===1?[-1,1]:[1]) {
        parts.push(rod(0,0,14.3,0,side*5.1,14.27,.65,"slate"),box(0,side*5.0,14.12,1.85,2.06,.69,"deep",.39),
          box(0,side*5.38,13.57,1.73,1.72,.63,"gold",.27),box(0,side*5.58,13.19,1.29,1.29,.43,"iv",.25));
      }
      prop(kind===0?"片側灯の道端灯":"両側灯の車路灯",parts,stops.map(([u,v,turn,size])=>at(u,v,size,turn)),true);
    }
    if(pools) {
      const reflections=lights.flatMap(stops=>stops.flatMap(([u,v,direction,,near=12,far])=>{
        const beams=far?[[direction,near],[direction+180,far]]:[[direction,near]];
        return beams.map(([turn,distance])=>{
          const angle=turn*Math.PI/180;
          return at(u+distance*Math.cos(angle),v+distance*Math.sin(angle),1.19,turn);
        });
      }));
      prop("路肩の照り返し",[oval(0,0,.02,9.5,12.8,.84,"gold"),oval(0,1.1,.15,6.9,9.6,1.06,"tan"),
        oval(0,2.1,.33,4.1,5.8,1.12,"iv")],reflections,true);
    }

    const crown=[rod(0,0,0,1.03,.65,11.35,1.05,"wood"),rod(0,0,6.7,-4.1,-1.2,13.3,.71,"wood"),
      oval(-2.95,-1.5,11.45,5.0,4.8,4.2,"moss"),oval(2.9,1.5,13.4,5.05,4.45,4.6,"moss"),
      oval(-.3,-1,15.25,4.30,4.3,3.7,"lime"),oval(2.75,-2.20,10.9,4.5,3.9,3.85,"moss")];
    const trees=[[180,-461,1.26],[225,-472,1.35],[274,-475,1.15],[850,-475,1.30],[896,-480,1.41],
      [944,-485,1.16],[1192,324,1.12],[1242,354,1.21],[1290,386,1.39]];
    prop("道路沿いの街路樹",crown,trees.map(([u,v,size],i)=>at(u,v,size,28*i)));
    return props;
  }

  function nevadaStreetFrames(frame) {
    const color=(hex,alpha=255)=>{
      const n=Number.parseInt(hex.slice(1),16);
      return ((alpha<<24)|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;
    };
    const others=new Map(), lamplight=new Map(), pool=new Map(), cache=new WeakMap();
    function shades(table,standard,changed) {
      standard.forEach((hex,i)=>table.set(color(hex),color(changed[i])));
    }
    shades(others,["#938caa","#cdc6d5","#ece6eb"],["#716f82","#9492a0","#a8a4ab"]);
    shades(others,["#baa9bb","#f1e6d8","#fff8e8"],["#8e8589","#b1a8a6","#c3beb4"]);
    shades(others,["#30273c","#49435c","#686282"],["#282536","#3e394c","#595367"]);
    shades(others,["#4f4a65","#74758f","#a2a6bb"],["#4b475d","#686579","#8a8895"]);
    shades(others,["#62738a","#a0b4bf","#d0dddc"],["#5d6479","#808798","#a1a3ad"]);
    shades(others,["#4c5c46","#698b59","#a6b77d"],["#3f4e4a","#526459","#687c6d"]);
    shades(others,["#7f8b45","#b9c65c","#e1e99b"],["#626347","#777b56","#959571"]);
    shades(others,["#996d64","#ca9e7c","#efd2a7"],["#76665e","#a58a72","#b49e83"]);
    shades(others,["#7c4f45","#b97853","#dfa977"],["#77615c","#87705e","#ad9277"]);
    shades(others,["#287480","#3faca8","#8cdbbf"],["#42717d","#66949c","#8bb5bb"]);
    shades(lamplight,["#b28a45","#e5bd57","#ffeba0"],["#bc935e","#eac18b","#ffe1ac"]);
    shades(lamplight,["#baa9bb","#f1e6d8","#fff8e8"],["#dbb68f","#fbd7a2","#ffe9bf"]);
    for(const [colors,tint,alpha] of [
      [["#b28a45","#e5bd57","#ffeba0"],"#bc9267",55],
      [["#996d64","#ca9e7c","#efd2a7"],"#d5a979",84],
      [["#baa9bb","#f1e6d8","#fff8e8"],"#f1bf89",104],
    ]) for(const hex of colors) pool.set(color(hex),color(tint,alpha));
    return (name,...args)=>{
      const original=frame(name,...args);
      if(!name.startsWith("Sphere ") || !original.pixels)return original;
      if(!cache.has(original)) {
        const pixels=original.pixels.slice(), words=new Uint32Array(pixels.buffer);
        const light=name.endsWith("灯"), reflection=name.endsWith("照り返し");
        for(let i=0;i<words.length;i++)words[i]=reflection?(pool.get(words[i])??words[i])
          : (light?lamplight.get(words[i]):null)??others.get(words[i])??words[i];
        cache.set(original,{...original,pixels});
      }
      return cache.get(original);
    };
  }

  const {terrain,props:terrainProps}=nevadaTerrain();
  const sources=[
    ["Sphere・駐車場と地上玄関の公式図","https://www.thesphere.com/plan-your-visit/maps"],
    ["施工会社・地上玄関の完成写真","https://uploads.performancecontracting.com/2017/11/01201417/PCI_WWCCA-2023-POTY_MSG-SPHERE.pdf#page=1"],
    ["設計者・球殻と歩道橋の構造","https://populous.com/showcases/sphere"],
    ["Sphere・球面LEDの公式映像","https://www.thesphere.com/xo-stream"],
    ["ラスベガス・モノレールの公式路線図","https://www.lvmonorail.com/route-map/"],
    ["ウィン・ゴルフ・クラブの案内とコース写真","https://www.wynnlasvegas.com/experiences/golf/the-course"],
    ["米国農務省・2024年5月16日の航空写真","https://data.source.coop/nthh/naip/nv/2024/60cm/rgb/36115/m_3611563_ne_11_060_20240516.tif"],
    ["Esri・2025年9月12日の撮影記録","https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/0/634586?f=pjson"],
    ["米国地質調査所・地表標高","https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/NV_ClarkCounty_B22/TIFF/USGS_1M_11_x66y400_NV_ClarkCounty_B22.tif"],
  ];

  registerRegionalField({
    country:"usa",id:32,key:"nevada",place:"ネバダ州",name,
    site:"ラスベガス、サンズ・アベニュー",landmark:"Sphereの地上玄関 Plaza Entry",
    description:"日没後のラスベガス。Sphereの球面に青緑の光が流れ、地上のガラス戸から広場の舗装、曲線車路の横断、三列の乗降島へと続く。北のサンズ・アベニューに沿ってモノレールの桁が延び、その向こうにウィン・ゴルフ・クラブの芝と砂地が見える。",
    sources,terrain,fort,fortScale:unit,
    finishFort(canvas,depth,volume,heading,pitch) {
      sphereFrames(canvas,depth,volume,heading,pitch)(0);
    },
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const frames=nevadaStreetFrames(sceneryFrame);
      let zOffset=0;
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>ground.elevation(u,v)+zOffset},
        frames,terrain.color,art.camera.pitch);
      for(const prop of [...terrainProps,...nevadaStreetscape(ground.elevation,true)]) {
        model(prop.label,prop.parts,prop.angle,prop.surface);
        for(const [u,v,size,angle=prop.angle,motion=prop.motion,stretch=1,dy=0] of prop.at) {
          zOffset=dy;
          scenery.place(prop.label,u,v,size,angle,motion,stretch);
        }
      }
      const drawFort=sphereStamp(renderer,art.camera);
      let time=null;
      return {...scenery,terrain:ground,name,description:this.description,hasMotion:true,hasFortMotion:true,
        paintMotion(ctx,scene,seconds) {
          time=seconds;
          scenery.paintMotion(ctx,scene,seconds);
        },
        drawEnemyFort(ctx,x,y,scale,seconds=time) { drawFort(ctx,x,y,scale,seconds); },
      };
    },
  });
})();
