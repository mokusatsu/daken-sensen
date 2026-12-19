"use strict";

(() => {

  const estoniaHeading=309;

  const stagePortals = [
    {v:-134,width:14,depth:.23},
    {v:-77,width:14,depth:.24},
    {v:0,width:24,depth:.32},
    {v:62,width:15,depth:.24},
  ];

  function estoniaStage(towers = estoniaTowers) {
    const u=41, v=11.5, sill=76, unit=1.6;
    const parts=[];
    const colors={
      stone:["#8d8575","#a99f8a","#c7bea7"],
      foundation:["#777065","#8b8272","#aaa18c"],
      chalk:["#bdb9ab","#e3ded0","#f2eee2"],
      cast:["#a39f91","#c3c1b3","#d5d2c3"],
      glass:["#414e51","#586669","#74837e"],
      glassLight:["#60706f","#798a84","#a6b3a7"],
      metal:["#4b4d50","#5d6466","#7f8380"],
      fireBowl:["#443936","#544743","#695950"],
      iron:["#5e6461","#909289","#bcbcaf"],
      lead:["#9ba8ab","#a6b3b5","#b3bfc0"],
      leadPale:["#a2afb1","#adbbbc","#bac6c6"],
      leadSeam:["#91a0a5","#9eacaf","#abb8bb"],
      warmLiner:["#52443c","#70594c","#877161"],
      oakShadow:["#594a43","#776658","#968473"],
      ashSteps:["#aaa498","#c1bfb1","#d6d2c1"],
      shelteredSteps:["#8b8275","#a49a8b","#bcb3a1"],
      lowerSteps:["#a79f8d","#c9c3b4","#e2ddd0"],
      tread:["#897f6f","#aaa18e","#c5bba5"],
      threshold:["#ada38d","#c0b49b","#d4c9ae"],
      portal:["#262626","#41403a","#60594e"],
      sidePortal:["#4b463d","#696052","#827765"],
      rear:["#79776e","#949289","#b5b2a4"],
    };
    const xyz=(worldU,worldV,z)=>[(v-worldV)/unit,(worldU-u)/unit,z/unit];

    function add(type,values,material) {
      parts.push(type+" "+values.map(value=>Number(value.toFixed(3))).join(" ")+" "+material);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      add("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l",[...xyz(...a),...xyz(...b),radius/unit],material);
    }
    function disk(worldU,worldV,z,height,radiusU,radiusV,material) {
      add("t",[...xyz(worldU,worldV,z),height/unit,radiusV/unit,radiusV/unit,radiusU/radiusV],material);
    }
    const mix=(start,end,t)=>start+(end-start)*t;
    function stepFront(worldV) {
      return 70.6+4.6*Math.min(1.22,((worldV+38)/146)**2);
    }
    function stepAt(t,worldV) {
      return stepFront(worldV)-t*(88-37*((worldV+38)/145)**2);
    }
    function archAt(t,lateral) {
      const arch=Math.max(0,1-lateral*lateral);
      const front=61+7*lateral*lateral;
      const back=-51+34*lateral*lateral;
      return [mix(front,back,t)-3*Math.sin(Math.PI*t)*lateral*lateral,
        -38+lateral*(135+7*t),
        mix(9+57*arch**.68,9+29*arch**.72,t)-6*Math.sin(Math.PI*t)*arch];
    }
    function archLine(t,radius,material,offset=0,segments=70) {
      let start=archAt(t,-1);
      for(let i=1;i<=segments;i++) {
        const end=archAt(t,-1+2*i/segments);
        rod([start[0],start[1],start[2]+offset],[end[0],end[1],end[2]+offset],radius,material);
        start=end;
      }
    }
    function roof() {
      const left=Math.ceil((v+38-135)/unit);
      const right=Math.floor((v+38+135)/unit);
      for(let x=left;x<=right;x++) {
        const lateral=(v-x*unit+38)/135;
        const front=archAt(0,lateral)[0],rear=archAt(1,lateral)[0];
        const first=Math.ceil((rear-u)/unit),last=Math.floor((front-u)/unit);
        let bandStart=first, height, finish;
        for(let y=first;y<=last+1;y++) {
          const t=(front-(y*unit+u))/(front-rear);
          const z=y>last?Infinity:Math.round(archAt(t,lateral)[2]/unit);
          const division=Math.round(t*36);
          const material=division%11===0?"leadSeam":division%9===3?"leadPale":"lead";
          if(z===height&&material===finish)continue;
          if(y>first) {
            const middle=(bandStart+y-1)/2, depth=(y-bandStart-.12)/2;
            if(Math.abs(lateral)<.65) {
              add("b",[x,middle,height-2,.45,depth,.52,0],"warmLiner");
            }
            const thickness=Math.abs(lateral)<.65?.86:1.37;
            add("b",[x,middle,height-.65,.45,depth,thickness,0],finish);
          }
          bandStart=y;height=z;finish=material;
        }
      }
      archLine(.09,2.25,"warmLiner",-4.1);
      archLine(.13,2.4,"oakShadow",-3.2);
    }
    function wing([a,b],[c,d]) {
      const slices=Math.ceil(Math.abs(d-b)/3.2);
      for(let i=0;i<slices;i++) {
        const start=mix(b,d,i/slices),end=mix(b,d,(i+1)/slices);
        const t=(i+.5)/slices;
        const centre=mix(a,c,t)-21*Math.sin(Math.PI*t);
        const height=mix(11.0,7.25,t);
        box(centre-5.35,centre+5.35,Math.min(start,end)-.24,Math.max(start,end)+.24,0,2.7,"foundation");
        box(centre-4.55,centre+4.55,Math.min(start,end)-.25,Math.max(start,end)+.25,2.45,height-1.7,"stone");
        box(centre-5.5,centre+5.5,Math.min(start,end)-.3,Math.max(start,end)+.3,height-2.25,height,"chalk");
      }
    }

    // 合唱段の各段。継いだ石の床を、四つの通路の幅だけ切る。
    const cuts=new Set([-176,104]);
    for(let at=-176;at<104;at+=4)cuts.add(at);
    for(const portal of stagePortals) {
      cuts.add(portal.v-portal.width/2);
      cuts.add(portal.v+portal.width/2);
    }
    const spans=[...cuts].sort((a,b)=>a-b);
    for(let i=1;i<spans.length;i++) {
      const a=spans[i-1], b=spans[i], mid=(a+b)/2;
      const portal=stagePortals.find(item=>Math.abs(mid-item.v)<item.width/2);
      const front=stepFront(mid);
      const rearU=stepAt(1,mid);
      const y0=-56+36*((mid+38)/145)**2;
      box(Math.min(y0,rearU)-3,rearU+3,a-.16,b+.16,0,20.15,"rear");
      if (!portal) box(rearU,front,a-.14,b+.14,0,1.1,"foundation");
      for(let row=17;row>=0;row--) {
        const t=row/18,next=(row+1)/18;
        if(portal && t<portal.depth)continue;
        const toe=stepAt(t,mid), back=stepAt(next,mid)-.3;
        const height=1.85+18.1*t;
        box(back,toe,a-.15,b+.15,0,height,row>=11?"shelteredSteps":row>=4?"ashSteps":"lowerSteps");
        if ((row+1)%3!==0)box(toe-1.45,toe,a-.12,b+.12,height-1.12,height+.42,row>=11?"cast":"chalk");
      }
    }

    for(const {v:middle,width,depth} of stagePortals) {
      const low=middle-width/2, high=middle+width/2;
      const main=middle===0;
      const mouth=main?72.45:Math.min(74.0,stepFront(middle));
      const back=stepAt(depth,middle);
      const height=1.85+18.1*depth;
      const turn=mouth*.58+back*.42;
      const reveal=back+(main?4.8:1.9);
      if(!main) {
        box(back-.5,turn,low+.35,high-.35,0,1.4,"tread");
        box(turn,mouth,low+.3,high-.3,0,.79,"threshold");
      }
      const dark=main?"portal":"sidePortal";
      box(reveal-1.05,reveal+.65,low+1.1,high-1.1,0,height+(main?.42:.03),dark);
      box(reveal-1.5,reveal+2.75,low+.8,high-.8,0,.91,dark);
      for(const end of [low,high]) {
        const outside=end+Math.sign(end-middle)*.55;
        const cheek=mouth-(main&&end<0?2.8:.35);
        rod([cheek,outside,1.3],[back-.2,outside,height-1.0],main?1.55:1.2,main?"chalk":"cast");
        rod([mouth-2.8,end,3.8],[back-.3,end,height+2.1],1.04,"iron");
        for(const t of [.15,.73]) {
          const position=mix(mouth-2.8,back-.3,t), head=mix(3.8,height+2.1,t);
          rod([position,end,head-3.0],[position,end,head],.82,"chalk");
        }
      }
      if(!main)for(const frac of [.44,.74]) {
        const at=mix(mouth,back,frac);
        box(at-1.1,at+.24,low+1.32,high-1.32,0,1.24,"tread");
      }
    }

    // 中央高段の開口と、その下に続く合唱段。
    const highDoor=stepAt(.72,-38);
    box(highDoor-5.0,highDoor+1.3,-47,-29,12.7,19.15,"void");
    box(highDoor-6.9,highDoor-4.7,-46.8,-29.2,12.7,19.0,"portal");
    box(highDoor-6.9,highDoor+1.1,-47.4,-28.6,18.7,20.1,"cast");
    for(const side of [-47,-29])box(highDoor-5.8,highDoor+.6,side-1.13,side+1.13,12.4,19,"cast");
    box(highDoor-4,highDoor+1.6,-48,-28,12,13.0,"chalk");

    wing([62,-170],[175,-219]);
    wing([51,96],[133,242]);
    for(const lateral of [-1,1]) {
      const [a,b]=archAt(0,lateral);
      box(a-14,a+1,b-6.2,b+6.2,0,8.5,"cast");
      rod([a-6,b,6.6],[a,b,11.3],3.15,"chalk");
      const [c,d]=archAt(1,lateral);
      box(c-3.7,c+3.8,d-3.2,d+3.2,0,9.5,"foundation");
    }

    // 銀灰色の曲面。客席側は桟の暗い木目と鋼の白い縁を持つ。
    roof();
    archLine(1,2.8,"cast");
    archLine(0,3.0,"iron",-.7);
    archLine(0,2.65,"chalk",.95);
    archLine(0,1.35,"chalk",2.5);
    towers({box,rod,disk});

    return {u,v,sill,unit,parts,colors,bounds:{radius:172,height:49}};
  }

  function estoniaTowers({box,rod,disk}) {
    // The flame tower has a tall glazed stair, eight projecting landings and a roof terrace.
    box(166.5,185.5,-234,-211.8,0,1.5,"foundation");
    box(167.8,178.9,-233.2,-212.6,1.2,58.6,"foundation");
    box(178.6,184.55,-233.2,-229.45,1.2,58.6,"foundation");
    box(178.6,184.55,-216.2,-212.6,1.2,58.6,"foundation");
    for (const z of [4,12.2,17.1,24.5,30.3,37.6,45.7,52.6]) {
      box(168.5,175+z%6.7,-212.9,-211.95,z,z+.97,"stone");
    }
    box(178.7,184.75,-229.55,-216.1,6.1,58.25,"glass");
    box(183.2,185.2,-229.15,-216.55,39.7,58.65,"glass");
    box(184.75,185.5,-227.3,-225.25,40.25,58.35,"glassLight");
    for (const side of [-229.45,-216.27]) {
      box(182.5,185.75,side-.49,side+.49,39.2,58.65,"cast");
    }
    box(184.85,185.6,-222.65,-221.8,39.75,58.5,"iron");
    for (const z of [43.4,48.55,53.6]) {
      box(184.48,185.5,-229.13,-216.61,z,z+.58,"iron");
    }
    for (const z of [6.15,10.5,14.85,19.2,23.55,27.9,32.25,36.6]) {
      box(182,187.5,-229.3,-216.3,z-.13,z+.51,"cast");
      box(183.7,188.05,-229.3,-216.3,z+.48,z+1.48,"chalk");
    }
    for (const z of [9.5,19.8,30.1,40.4,50.7]) {
      box(172.3,174.05,-233.85,-233.1,z,z+1.2,"cast");
    }
    box(179.45,181.3,-227.35,-219.1,1.1,6.2,"metal");
    box(181.2,182.2,-226.75,-219.65,1.25,5.9,"glass");
    box(181.8,183.3,-224.01,-223.06,1.2,6.1,"iron");
    box(182.15,188.15,-229.1,-216.2,0,.68,"cast");
    box(182.05,186.85,-228.9,-216.4,.55,1.15,"chalk");
    for (const side of [-229.15,-216.15]) {
      rod([186.8,side,.72],[186.8,side,2.92],.38,"iron");
      rod([183.2,side,3.08],[186.8,side,2.92],.36,"iron");
    }
    box(166.4,185.65,-234.7,-211.1,58.15,60.45,"chalk");
    box(167.15,184.9,-233.9,-211.9,60.3,61.05,"cast");
    for (const side of [-233.75,-212.05]) {
      rod([167.3,side,62.6],[184.75,side,62.6],.43,"iron");
      for (const u of [167.6,171.6,176.3,181,184.45]) {
        rod([u,side,60.8],[u,side,62.6],.38,"iron");
      }
    }
    for (const u of [167.5,184.65]) {
      rod([u,-233.7,62.6],[u,-212.15,62.6],.43,"iron");
      for (const v of [-228.6,-223,-217.4]) rod([u,v,60.8],[u,v,62.6],.35,"iron");
    }
    disk(177.2,-223.65,60.75,3.8,1.22,1.25,"metal");
    disk(177.2,-223.65,63.75,1.03,2.3,2.55,"fireBowl");
    disk(177.2,-223.65,64.6,1.05,4.18,4.69,"fireBowl");
    disk(177.2,-223.65,65.5,.73,5.6,6.1,"fireBowl");

    estoniaRadioHouse({box,rod});
  }

  function estoniaRadioHouse({box:placeBox,rod:placeRod}) {
    const forward=u=>136+(u-136)*1.2;
    const lateral=v=>235.6+(v-235.6)*1.38;
    const height=z=>z*1.18;
    const at=([u,v,z])=>[forward(u),lateral(v),height(z)];
    const box=(u0,u1,v0,v1,z0,z1,material)=>
      placeBox(forward(u0),forward(u1),lateral(v0),lateral(v1),height(z0),height(z1),material);
    const rod=(a,b,radius,material)=>placeRod(at(a),at(b),radius,material);
    // The Radio House has four horizontal ribbons, an external stair and a smaller mast terrace.
    box(123,149,235.6,262.5,0,1.28,"foundation");
    box(124.1,147.25,236.6,259.9,1.2,22.15,"foundation");
    box(146.9,148,238.05,260.55,1.15,22.1,"stone");
    for (const z of [1.26,6.29,11.32,16.35]) {
      box(147.6,151.55,236.9,260.85,z,z+3.55,"glass");
      box(130.15,151.08,259.8,262.65,z,z+3.55,"glass");
      box(149.15,151.63,237.35,240.05,z+.18,z+3.35,"portal");
      box(130.75,133.05,261.2,262.74,z+.18,z+3.35,"portal");
      for (const v of [245.6,253.5]) box(150.3,151.7,v-.42,v+.42,z+.4,z+3.39,"iron");
      box(141.1,142,261.7,262.8,z+.4,z+3.39,"iron");
      for (const v of [241.6,247.8,254]) {
        box(123.45,124.2,v-1.8,v+1.8,z+.55,z+3.05,"glassLight");
      }
      box(147.9,153.32,235.6,263.7,z+3.6,z+4.92,"chalk");
      box(129.15,152.9,260.7,264.13,z+3.6,z+4.92,"chalk");
    }
    box(150.7,152.05,253.7,260.1,.72,4.7,"portal");
    box(146.15,153.35,253.45,260.35,0,.7,"cast");
    for (let step=0;step<7;step++) {
      const u=122.4+step*1.41, z=step*.75;
      box(u-1.2,u+.55,260.15,263.7,z,z+.57,"metal");
    }
    rod([121.1,263.5,.3],[131.3,263.5,5.2],.49,"metal");
    rod([121.4,264,.4],[121.4,264,2.4],.38,"iron");
    rod([130.8,264,4.8],[130.8,264,7],.39,"iron");
    rod([121.4,264,2.4],[130.8,264,7],.38,"iron");
    box(123.15,151.05,237.25,263.1,21.03,22.6,"chalk");
    box(124.1,150.1,237.7,262.15,22.45,23.1,"cast");
    box(130.15,143.75,243,259.75,22.95,25.02,"foundation");
    box(129.5,144.55,242.3,260.4,24.85,25.67,"chalk");
    for (const [v,u,z] of [[243.6,133.4,31.1],[251.2,136.4,30.7],[257.9,137.4,31.1]]) {
      rod([u,v,25.1],[u,v,z],.91,"iron");
    }
    for (const side of [243,260.1]) {
      rod([130.1,side,26.8],[143.8,side,26.8],.39,"iron");
      for (const u of [130.3,137,143.6]) rod([u,side,25.15],[u,side,26.8],.36,"iron");
    }
  }

  function estoniaFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("断面素材の色が多すぎます");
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
      const pixel=item.lattice?1.13:1.42;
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
          {depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function estoniaFortStamp(renderer,camera,fort,paint) {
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

  function estoniaTerrain() {
    const survey={
      grid:{u:-704,v:-1204,step:21,offset:-24,unit:2.05,rows:[
        "444333333333345AAAAAAAAABCA9ABBBBCCDDEEEFGHHHIIIIIIJJJJJKKKLMNORVZdfffffffffffffgggggghgggggggggggggggggggggggggggg",
        "4443333333333449AAAAAAAAACB99BBBBCCCDDEEFFGHHHIIIIIIJJJJJKKKLMNPSWaeffffffffffffggggggghggggggggggggggggggggggggggg",
        "4443333333333447AAAAAAAAABBA9BBBBBCCDDDEEFFGHHHIIIIIIJJJJJKKKLMNPTWaeffffffffffffggggggghgggggggggggggggggggggggggg",
        "4444333333333345AAAAAAAAABCA9ABBBBCCDDDDEEFFGHHHIIIIIIJJJJJKKKLMNPTXbfffffffffffffggggggghggggggggggggggggggggggggg",
        "44443333333333449AAAAAAAAACB99BBBBCCCDDDEEEFFGHHHIIIIIIJJJJJKKKLMOQUYbfffffffffffffgggggghhgggggggggggggggggggggggg",
        "44443333333333447AAAAAAAAABBA9BBBBBCCDDDDEEEFGGHHHIIIIIIJJJJJKKKLMOQUYcfffffffffffggfgggggggggggggggggggggggggggggg",
        "34444333333333345AAAAAAAAABCA9ABBBBCCDDDDDEEEFGGHHIIIIIIIJJJJJKKLMMORVZdfffffffffffffgggggggggggggggggggggggggggggg",
        "344443333333333449AAAAAAAAACB99BBBBCCCDDDDDEEEFGHHHIIIIIIJJJJJKKKLMNORVZcffffeffffffffggggggggggggggggggggggggggggg",
        "344443333333333447AAAAAAAAABBA9BBBBBCCDDDDDDEEFFGHHHIIIIIIJJJJJKKKLLMORVYcfeffefffffffgffgggggggggggggggggggggggggg",
        "134444333333333345AAAAAAAAABCA9ABBBBCCCDDDDDDEEFFGHHHIIIIIIJJJJKKKKLLMORVYceeefeeeffffffggggggggggggggggggggggggggg",
        "0344443333333333449AAAAAAAAACB99BBBBCCCCDDDDDDEEFFGHHHIIIIIJJJJJKKKLLMMPSVZdeeeeeeeeeffffgfgggggggggggggggggggggggg",
        "0344443333333333447AAAAAAAAABBA9BBBBBCCCCDDDDDEEEFFGGHHHIIIIJJJJKKKLLLMNPTXadeefeeeeefffffffffffgggggggggggggggggff",
        "0134444333333333345AAAAAAAAABCA9ABBBBCCCCCDDDDDDDEGGHIIIIIIIJJJJKKKKLLLMORUYbeeeeeeeeeefffffffffffggggggggggfffffgg",
        "00344443333333333449AAAAAAAAACB99BBBBBCCCCDDDDDDDDEGHHHIIIJJJJJJKKKKKLLLNOSWZeeeeeeeeeeeeefffffffffggggfffffggggfff",
        "00344443333333333447AAAAAAAAABBA9BBBBBCCCCCDDDDDDDDFHHHHIIJJJJJJKKKKLLLLMNQUXbeeeeeeeeeeeeeefffgfgffggfggggffffffff",
        "00134444333333333345AAAAAAAAABCA99BBBBCCCCCCDDDDDDDEGHHHIIIJJJJJJKKKLLLLMMPSWZdeeeeeeeeeeeeefffffggfgggffffffffffff",
        "000344443333333333449AAAAAAAAACBA9ABBBCBCCCCDDDDDEEFGHHHIIIIIJJJJKKKKLLLMMOQUYbdeeeeeeeedeeefeffffgffffffffffffffff",
        "000334443333333333347AAAAAAAAACBAAABBBCCCCCCDDDDDEEEFHHHIHIIIIJJJKKKKLLLMNOQTWadeeeeeeeeeeeeeeeffffffffffffffffffff",
        "000134444333333333345AAAAAAAAABBBBBBBBCCCCCCCDDDDDEEFHHHHHIIIIIJJJJKKKLLMMNPSWZdeeeeeeedeeeeeeeffffffffffffffffffff",
        "0000344443333333333449AAAAAAABBBBBBBBBCCCCCCCCDDDDDDFGHHHHIIIIJJJJJKKKLLMMNPSWZeeeeeeedddddeeeeefffffffffffffffffff",
        "0000334443333333333347AAAAAAA9BBBBBBBBCCCCCCCDDDDEEEFGHHHIIIIIIIJJJJKKKLLMNOSWZeeeeeeeeeddedeeeeeffffffffffffffffff",
        "0000134444333333333345AAAAAAA9BBBCBBBBBCCCCCCCCCCCDDEGHHHHHIIIIIIJJJKKKLLMNORVYcfffffeeeeeeeeeeeeeeeeeeeeefffffffff",
        "0000034444333333333344AAAAAAABBCCCBBBBBBBBCCCCCCCCCDEGHHHHHHHIIIIJJJJKKLLMMOQTXbefffffffeeeeeeeeeeeeeeffeegffffffff",
        "0000033444333333333344AAA9AABBBBBCCBBBBBBBBBCCCCCCCDEFGHHHHHHHIIIJJJJKKLLMMORUXaefffeeeefeeeeeeeeeeeeeeefffffffffff",
        "00000034444333333333568AAAAABBBABBBBBBBBBBBBBBBCCCCDEFGHHHHHHHHIIIJJJKKLLLMORUYbeffffeeeeeeeeeeeeeeeeeeeeeeffffffff",
        "0000003444433333333237AAAAAABBBAABBBBBBBBBBBBCCCCCCDEFGGHHHHHHHIIIIJJKKKLLMORVYceeefffeeeeeeeeeeeeeeeeeeefeeeffffff",
        "00000033444333333323368AAAAABBAAABBBBBBBBBBBBBCCCCCDEFGGGHHHHHHHIIIIJJKKKLMOSVZceeeeeeeeeefeeeeeeeeeeeeeeeeeeeeefff",
        "000000034444333333233799AAAABBAABBBBBBBBBBBBBBCCCCCDEFGGGHHHHHHHHIIIJJKKLLMPTWZcddeeeeeeeeeeeeeeeeeeddddeeeeeeeeeff",
        "0000000344433333333337A9AAAAAAAABBBBBBBBBBBCCCCCCCCDDFGGGHHHHHHHHIIIJJKKLMNPTWZccddddeeeeeeeeeeeeeeeddddddeeeeeeefe",
        "0000000344433333333337999AAAAAAAABBBBBBBBBBBBBCCCCCDDEFGGHHHHHHHHHIIJJKKLMNPSWZbcccddddeeeeeeeeeeeeeeeeeeeeeeeeffee",
        "000000034443333333344AAA9AAAA9AABBBBBBBBBBBBBBBCCCCDDEGGGGGHHHHHHHIIIJKKLMNPRUXZbbcccddddeeeeeeeeeeeeeeeeeeeeefeeee",
        "00000003443333333336799AAAAAA98AAABBBBBBBBBBBBBCCCCDDEFGGGGHHHHHHHIIIJJKLLMORTVXYabcccdddddeeeeeeeeeefeeeeeeeeeeeee",
        "000000334433333333357999AAAAAAAAAABBBBBBBBBBBBCCCCCDDEFGGGGHHHHHHHIIIJKKKLMNQSVWXYaabcccddddeeeeeeeeeeeeeeeeeeeeeee",
        "0000003344333333333579AABAAAAAAAAABBBBBBBBBBBBCCCCCCDEFGGGGHHHHHHHIIIJKKKKLNORTWYZaabbbccdddeeeeeeeeeeeeeeefeeeeeee",
        "00000033433333333335789AB99AAAAAAABBBBBBBBBBBBCCCCCCDEFGGGGGGGHHHHIIJJKKKKLMOQUXZaaaabbbccdddeeeeeeeeeeeeeeeeeeeeee",
        "0000003343333333334567999999AAAAAABBBBBBBBBBBBBCCCCCDDEFGGGGGHHHHHIIJJJKKKLMORUXZaaaabbbbcdddeeeeeeeeeeeeeeeeeeeeee",
        "00000333433333333345678999999AAAAABBBBBBBBBBBBBBBCCCCDEFGGGGGHHHHIIIJJJKKKKLORVXZaaaaabbbccdddeeeeeeeeeeeeeeeeeeeee",
        "00000333333333333334678999999999AAABBBBBBBBBBBBBBCCCCDEFFGGGGHHHIIIJJJKKKLLNQTWYZaaabbbbbcccdddeeeeeeeeeeeeeeeeeeee",
        "00000333333333333344678889999999AABBBBBBBBBBBBBBBCCCDDEEFGGGGHHIIIJJKKKLLLMORVWYZabbbbbccccccddeeeeeeeeeeeeeeeedeee",
        "00000333333333333344667888889999AABBBBBBBBBBBBBBCCCCDDEEFFGGHHHIIJJKKLMMMMNPTVXZZZaaaaabbbbbcdddeeeeeeeeeeeeeeddddd",
        "00002333333333333344567888889999AABBBBBBBBBBBBBCCCCDDDEEFFGGHHHIIJJKLLMNNOPRTVXZZZZZZaaaaaabbcdddeeeeeeeeeeeeeddddd",
        "00003333333333333344568888889999AAABBBBBBBBBBBBBCCCCDDEEFFGGHHIIJJKKLMNOOPQRUWXZZZZZZZZZaaaabccddddeeeeeeeddccddeed",
        "000033333233333333445688888899999AABBBBBBBBBBBBBBCCCDDEEFFGGHHIIJJKKLMNOPQRSUWYZZZZZZZZZZaaabcccdddddedddeedcccdddd",
        "000233333333333333345788888899999AABBBBBBBBBBBBBCCCCDDEEEFFGGHIIJJKKLMNOPQSSUXYZYYZZZZZZZZaabbccccdddddddddcccddddd",
        "000233333333333333345778888899999AABBBBBBBBBBBBBBCCCDDDEEFFGGHIIJJKKLMNOPQSTUWYZYYZZZZZZZZaabbbccccddddddddcccddddd",
        "00033333333333333344577A888899999AABBBBBBBBBBBBBCCCCCDDEEFFGGHIIJJKKLMNOPRSTUWYZYYYZZZZZZZaabbbcccccdddddddcccddddd",
        "000333333333333333445678888899999AABBBBBBBBBBBBBCCCCCDDEEFFGGHIIJJKKLMNOPQSTUVYYYYYZZZZZZZZaabbbccccccdddddcccddddd",
        "000333333333333333345678888889999AABBBBCBBBBBBBBCCCCCDDEEFFGGHIIJJKKLMNOPQSTUVXYYYYYYZZZZZZaaabbbccccccddddccdddddd",
        "000333333333323333445677888889999AABBBBCBBBBBBBCCCCCCDDEEFFGGHHIJJKKLMNOPQSTUVXYYYYYYYZZZZZaaabbbbcccccddddccdddddd",
        "002333333333333334445677888889999AABBBCCBBBBBBCCCCCCCDDEEFFGGHHIJJKKLMNOPQSTUVWXYYYYYYYZZZZaaabbbbcccccddddccdddddd",
        "00333333333333333444567788888999AAABBCCCBBBBBBCCCCCCCDDEEFFGGHHIJJKKLMNOPQSTUVVWWXYYYYYYZZZZaaabbbbbbccdddcccdddddd",
        "00333333333333334445567788888999AABBBCCCBBBBBCCCCCCCCDDEEFFGGHHIJJKKLMNOPQRTUVVWXXXYYYYYZZZZZaabbbbbbbcdddcccdddddd",
        "00333333333333334455667788888999AAABBCCCCBCCBCCCCCCCCDDEEFFGGHHIJJKLLMNOPQRTUVVWXXXYYYYYYZZZZaaabbbbbbcdddcccdddddd",
        "00333333333333334455667777888999AAABBCCCCBCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQRTUVVWWXXXYYYYYZZZZaaaabbbbbcddddccdddddd",
        "01333333333333344455666777888999AABBBCCCCBCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQRTUVVWWXXXYYYYYZZZZZaaaaaabbcddddccdddddd",
        "0333333333333334445566777788999AAABBBCCCCCCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQSTUVVWWXXXXYYYYZZZZZaaaaaabbcddddcccddddd",
        "3333333333333334455566777888999AAABBBCCCCCCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQSTUVVWWXXXXYYYYZZZZZZaaaaaaccdddddddddddd",
        "3333333333333334445566777888899AAABBBCCCCCCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQSTUVVWWXXXXYYYYZZZZZZZZZaaaccdddddddddddd",
        "3333333333333334445566777788899AAABBBCCCCCCCCCCCCCCCCDDEEFFGGHHIJJKLLMNOPQSTUVVWWXXXXYYYYYZZZZZZZZZabcddddddddddddd",
        "3333333333333334445566777788899AAABBBCCCCCCCCCCCCCCCDDDEEFFGGHIIJJKLLMNOPRSTUVWWWXXXXXYYYYZZZZZZZZZabcdddddddddcddd",
        "33333333333333344455667778889999AABBBCCCCCCCCCCCCCCCDDDEEFFGGHIIJKKLLMNOPRSTUVVWWXXXXXYYYYZZZZYYZZZabccdcdddddcccdd",
        "3333333333333343445566788898999AAABBBCCCCCCCCCCCCCCDDDEEEFFGHHIIJKKLMMNOQRSTUVVWWWXXXYYYYYZZZYYYYZZacccdcdddddcbadd",
        "3333333323333343445566778888999AAAABBBCCCCCCCCCCCCCDDDEEFFFGHHIIJKKLLMNOQRSTUVWWWXXXXYYYYYZZZYYYYZZbcccdcdddddcbadd",
        "33333333333333434455667788889999AAABBBCCCCCCCCCCCCCDDDEEFFFGHHIIJKKLLMNOQRSTUVWWXXXXXXXYYYZZZYXYYZacccccccddddddabd",
        "33333333333333444455667788889999AAABBBCCCCCCCCCCCCDDDDEEFFGGHHIIJKKLLMNPQRSTUVWWXXXXXXXYYYYZZXXYYZbcccccccddddddddd",
        "33333333333333444455667788889999AAABBBBCCCCCCCCCCCDDDDEEFFGGHHIIJKKLMMNPQRSUUVVWWWWXXXXXYYYZXXXXYabcccccccddddddddd",
        "33333333333333344455667778889999AAABBBBBCCCCCCCCCDDDDDEEFFGGHHIJJKKLMMNPQRTUUVWWWWWXXXXXXYYYWXXXZbbbccccdcddddddddd",
        "33333333333333344455667778888999AAABBBBBCCCCCCCCCDDDDEEEFFGGHIIJJKLLMMOPQRTUUVWWWWWWXXXXYYYWWWXYabbbcccddcddddddddd",
        "33333333333333344455667778888999AABBBBBCCCCCCCCCDDDDDEEFFFGGHIIJJKLLMMOPQSTUUVWWWWWWWXXXXXVWWWXZabbbcccddcddddddddd",
        "33343333333333344455667778888999AABBBBBCCCCCCCCDDDDDEEEFFGGHHIIJJKLLMNOPQSTUVVWWWWWWWXXXXVVVWWYaabbbccccddddddddddd",
        "33443333333333334455677788888999AABBBBCCCCCCCCDDDDDDEEFFFGGHHIIJKKLLMNOPRSTUVVVVWWWWWWXXVVVVWXZaabbccccdddddddddddd",
        "34433333333333344455677778888999AABBBCCCCCCCCCDDDDDDDEEFFGGHHIIJKKLLMNOPRSTUVVVVWWWWWWWVUUVVWZZaabbccccdddddddddddd",
        "44333333333333344456677777888999ABBBBCCCCCCCCCDDDDDDEEFFFGGHHIJJKKLLMNOQRSUUVVVVVWWWWWVUUUVVYZaaabbccccdddddddddddd",
        "33333333333333344456677777888999ABBCCCCCCCCDDDDDDDDEEEFFFGGGHHIIJKLLMNOQRTUVVVVVWWWVTTTUUUWXYZaabbbcccddddddddddddd",
        "33333333323333344557777777888999ABCCCCCDDDDDDDDDDDEEEEFFFGGGHHIIJKKLMNOQSUVVVVVVUSSSSTTUVXXYZaaabbcccddccccdddddddd",
        "33332222222333344566677777888899BBCCCCDDDDDDDDDDEEEEEFFFGGGHIIIJJKKKMNOQRTUUUTRRRRRSSTUVWXYZZZZabbccccccccdddddcccc",
        "33322233322333344566777777888999ABCCDDDDDDDEEEEEEEEEEFFFGGGHHHIIIJKLMNOPPPPPPPQQRRSUVWWXXYYYYZZabbbcbccccccccdcccbb",
        "3222233332323334566677777777899AACCCDDDDDDDEEEEEEEEEEFFFGGGGGHHIJKLMMNNNOOOPPQRTVVWWWWXXXYYYZZZbbbbbbcccdcccddddccc",
        "22233333333333345667777777778999ACCCDDDDDEEEEEFFFFFFFFGGGHIJJKKLLLMMMMNNOQTUUUUVVWWWXXWXXXXYZZabbbbccccbbbcdddddddd",
        "23333333333333445677777777778999ABCCDDDEEEEFFFFGGGGHHHIIIJJJKKKKLLLLMPRSTUVVVVVWWWXWWWWXXXYYYZbbbbcbbbbbbcccddddddd",
        "3333333333433334566777777777789AACBCDDDEEEEFFFFFGGGHHHIIIIIIJJJJJKLLMPSUVVVVVVWWWWWWWWWXXXXYYYbbabbbaabbbcccddddddd",
        "333333333434434556677777777889AAABBCCDDEEEEEEEEFFFFFGHHHHGGGIJJJKLLLOPQSUUVVVWWWWWWWWWWXXXYYabbbbbbabbbbbcccddddddd",
        "3333333333444445566777777788899AABBCCCCDDDDDDDEEEEEFFFFFFFGHIIJKNQRUVVWWWWWVVVVVWWWWWWWWXXYZbbbbbbbbbbbbbcccddedddd",
        "33333333444444456666777777888999AABBCCCCDDDDDDDEEEEFFFFFGGGIIIJJLMNQTVVVVVVUVVWWWWXWXXXXXYZabbbcccbbbbbbbcccddeedde",
        "333333444444444556667777777889999ABBCCCCCCCDDDDDDEEEEEEFGGGIIIIJLNQSUVVVVVTVVVWWWWXXXXXXYZabbbcdccbbbbbbccccdddeeee",
        "333334443344444556666677778889999ABBCCDDDDDCCCDDDDEEEFFFFGGGHHIKMOQTUVUTTSUVVVWWWWXXXXYYYaabbcddccbbbbcccccddddeeee",
        "3334443333444455666666777778899999BBCABDCCCCCCDDDDDDDDEEFFFGGGHIKMOQQONNUVVVWWWWWXXXYYYZZaaabccccbbbcccccccdddddeee",
        "3444333333444556666667667778899999BBCACCCCCCCCCDDCDDDDDEEFFFGGFGGIJKJJLQTUUTSTTUWXXXYZZZaaabcccbbabcccccccdddddddee",
        "4433333344445566666666667778889999BABBBBBBBBCBCDDCCDDDDEEEEEFHIJJJIIJJLMMMNNNNOOPSUWXYZaaaaabbbbbbccccccccdddddddee",
        "3333334444445666666666667778889999AAABBBBBBCCCDDDDDDCDDEEEFFIKNPPPPOONNNNOQRUVVUTSTTUXZaaaabbbbbbcccccccccddddddede",
        "3333444445566666766566667778889999AAAAAAABBCCDDDDEEEEEEFGGGHILNQTTUVVVWWWXXXXXXYYYYZZZaaaabbdccccccccccccdddddddddd",
        "334444445555667777747776778888999AAAAABBBBCCCDDDDEEFFFGGGGHIKMORTVVWWXXXXYYYYYYYYXXYZaaaabbcdcdddccccccdddddddddddd",
        "44444455555567777774677777889999AAAABBBBBBCCDDDEEFFFFGGGHHIKMNQTUVVWXXXXYYYYYYYYYZZaaaaabbccdddddccccccdddddddddddd",
        "44445555556677777787788777888999AAAAABBBCCCCDDEEEFFFFGHHHIJLMPSUVVWXXXXXYYYYYYYYXZZaaaabbccdddccccccccddddddddddddd",
        "4455555566777777887787878788889999AAABBCCCDDDEEEFFFFFGGHIJKLNQTVVVXXXXXYYYYYZYYXXZaaaabbcddddcccccccddddddddddddddd",
        "555555667777788877788887887788888888BBCCCDDDDEEEEEEGGHHHIKLMORUVWWXXYXXYYYYYYYYZZaaaaabcdcddccccccddddddddddddddddd",
        "5555567777777888888888788888888889BBBCCCDDDDEEEFFEEFHHIIJKLNRVXXYXXYYZZZZYYYYYZZaaaaabcddddddddddddddeddddddddddddd",
        "55567777777789888887888888878889AABBCDDDDDEEFFFFGGGGHHHIJLNQTWXYXXYYYZZZZZZZZZZaaaabbbcdddddddddddddeeedddddddddddd",
        "567777777789A986688888888889799AABBCCDEEEEEFFFFGGGGHHHIJKMPTWWXXXYYYYZZZZZZZZaaaaaabbcdddddddddddddddeeeddddddddddd",
        "6777777788A9986667888888998799AABBCDDDEEEFFFFFGGGGHHHIJKLORUWXXXYYYYYYZZZZZaaaaaaabbdddddddddddddddddddeedddddddddd",
        "77777788A99886666688889999999AAABCDDEDEEEFFFGGGGHHHIIJKLORUWWXXYYYYYYZZZZZaaaaaaabbcddddddddddddddddddddedddddddddd",
        "778788A998866666678889999ABBABBBCDEDEEEFFFGGGGHHHHIIIKLORSVWXXYYYYZZZZZZZaaaaaaaabbbcdddddddddddddddddddeeddddddddd",
        "8788A998866666667888899ABBCFECCDEEFFFEFFGGGHHHHHIJJKKMORTUVWXXXYYYYYZZZZZZaaaaaaaabbbcdddddddddddddddddddeedddddddd",
        "88AA988666666667888899ABCEFGGFGFEFFFGGGHHHHHHHIIIJKLLOQSTUVWXXYYYYYYYZZZZZZaaaaaaaabbbcddddddddddddddddddeeeddddddd",
        "AA988666666666787889AACDEGGGHHHIHIHGHHHHHHHHIJJJKKLMOPQSTUVWXYYYYYYYYYZZZZZZaaaaaaaabbbcddddddddddddddddddeeedddddd",
        "9886666666667788898ABCDEGHHHHHIIIIIIJIIIIIIIIJJKKLMNOQSTUVWWXXYYYYYYYYYZZZZZaaaaaaaabbbbdddddddddddddddddddeeeddddd",
        "87666666667778889AACBEFFGHHHHIIIIIJJJJJJJJJJKKKLMMNOPQSTTUVWWXXYYYYYYYYZZZZZZaaaaaaaabbbbddddddddddddddddddddeddddd",
        "6666666677788899AACDEFEGHHHHIIIIIIJJJJKJJKKKKLLMMNNNOPRSTTUVWWXYYYYYYYYYZZZZZZaaaaaaaabbbcddddddddddddddddddddedddd",
        "66666677888899AABCEFFGGGFHHIIHIIJJJJJJJJKKKKKLLLMMNNOOPRSTTVVWWXYYYYYYYYYZZZZZZaaaaaaaabbbcdddddddddddddddddddeeddd",
        "666677888899AABCDEFFGGGGHHGHHHIIJIIJJJJKKKKKKKLLLMMNNOPQRSTUVVVWXYYYYYYYYYZZZZZZaaaaaaaabbbcdddddddddddddddddddeedd",
        "6677888899AABCDEEFFGGGGGGGHHGHIIIIIIJJJJKKKKKKKLLLMMNNOPQRTTUVWVXXYYYYYYYYYZZZZZZaaaaaaaabbbcddddddddddddddddddeeed",
        "77888889AABCDEEFFFFGGGGGGHHHHIHIIIIIJJJJJKKKKKKKLLLMMNNOPQRTTUVWWXXYYYYYYYYYZZZZZZaaaaaaaabbbdddddddddddddddddddeee",
        "8888899ABCDEEFFFFFFFGGGGGHHHHHIIIIIIIJJJJJKKKKKKKLLLMMNNOPQSTTUVWWXXYYYYYYYYYZZZZZaaaaaaaabbbbdddddddddddddddddddee",
        "88899ABCDEEFFFFFFFFFFFGGGGHHHHIIHIIIIJJJJJJKKKKKKKLLMMNNNOPQSTTUVWWXXYYYYYYYYZZZZZZaaaaaaaabbbbdddddddddddddddddddd",
        "899ABCDEEFFFFFFFFFFFFFFGGGHHHHHIIIIIIJJJJJJJKKKKKKLLLMMNNNOPRSTTUVWWXYYYYYYYYYZZZZZZaaaaaaaabbbcddddddddddddddddddd"
      ]},
      apron: [[162.3,-271.04],[218.92,-259.56],[217.47,60.31],[221.82,211.3],[97.52,247.09],[50.58,108.89],[46.92,-21.99],[70.96,-183.22]],
      lawn: [[213.69,-261.8],[367.21,-319.13],[510.58,-344.05],[673.94,-370.93],[785.96,-351.44],[857.06,-308.85],[895.55,-215.08],[911.9,-55.79],[908.55,76.06],[856.28,215.58],[741.54,296.7],[584.93,306],[436.31,302.86],[294.76,274.17],[219.67,216.73],[213.76,7.95]],
      paths: {
        "axial": [[130.99,-14.69],[292.22,-12.5],[367.6,-40.62],[458.98,-39.69],[561.44,-43.55],[633.44,-47.72],[729.13,-57.65],[834.67,-53.85]],
        "first-cross": [[351.83,-311.78],[379.25,-162.57],[385.77,36.95],[364.89,189.87],[314.76,270.01]],
        "second-cross": [[440.43,-329.79],[466.02,-173.13],[466.68,-20.53],[451.66,179.31],[419.69,283.07]],
        "third-cross": [[550.57,-347.96],[576.16,-211.79],[577.14,-36.85],[584.89,198.1],[552.92,301.86]],
        "upper-cross": [[656.41,-361.03],[678.92,-247.25],[681.11,-144.78],[686.71,95.6],[687.39,302.14]],
        "upper-branch": [[681.11,-144.78],[780.49,-156.3],[905.1,-169.75]],
        "upper-lookout": [[688.86,90.17],[777.17,83.44],[883.32,77.98],[928.85,40.3]],
        "ring-north": [[174.3,-262.74],[305.37,-292.47],[412.43,-321.99],[543.19,-346.46],[669.03,-361.48],[768.11,-352.04],[838.28,-315.6],[888.78,-221.14],[905.11,-115.8],[918.07,13.49]],
        "ring-south": [[176.89,185.78],[238.14,262.69],[323.68,270.65],[433.84,285.94],[576,305.37],[703.08,307.92],[814.15,283.27],[877.51,192.91],[907.33,94.57],[918.07,13.49]],
        "oru": [[164.38,427.99],[169.9,388.84],[166.8,359.89],[170.78,318.94],[201.52,247.06],[238.14,262.69],[327.38,269.05]],
        "narva": [[13.69,469.58],[160.39,443.6],[444.68,411.15],[723.44,392.51],[964.95,345.53],[1159.68,237.19],[1263.63,75.31],[1373.1,-169.89],[1468.41,-359.19]],
        "narva-walk": [[45.41,446.92],[148.08,429.2],[432.36,396.76],[716.97,374.82],[928.02,327.69],[1101.82,190.28],[1201.47,39.26],[1311.86,-192.86],[1389.94,-374.93]],
        "mere": [[-480.42,128.46],[-389.27,109.55],[-307.23,87.14],[-223.13,66.97],[-118.25,37.52],[-59.19,-54.15],[-33.07,-159.2],[37.05,-213.52]],
        "cromatico": [[744.1,-359.84],[806.83,-423.3],[843.42,-466.65],[829.55,-508.2]],
        "top": [[918.07,13.49],[988.19,-124.76],[1024.15,-261.72],[1073.04,-340.09]]
      }
    };
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>x-Math.floor(x/n)*n;
    const quantize=z=>Math.round(z/cell)*cell;
    const symbols='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const {grid,apron,lawn}=survey;
    const crosswalks=new Set(['first-cross','third-cross','upper-cross']);
    const paths=Object.fromEntries(Object.entries(survey.paths)
      .filter(([label])=>label!=='second-cross')
      .map(([label,points])=>[label,crosswalks.has(label)?curveAcrossLawn(points):points]));
    const rows=grid.rows.map(row=>Uint8Array.from(row,c=>symbols.indexOf(c)));
    function curveAcrossLawn(points) {
      return points.flatMap((p,i)=>{
        if(i===0||i===points.length-1)return [p];
        const before=p.map((n,j)=>mix(n,points[i-1][j],.23));
        const after=p.map((n,j)=>mix(n,points[i+1][j],.23));
        return [before,p.map((n,j)=>n*.5+(before[j]+after[j])*.25),after];
      });
    }
    function measuredHeight(u,v) {
      const x=Math.max(0,Math.min(rows[0].length-1.0001,(u-grid.u)/grid.step));
      const y=Math.max(0,Math.min(rows.length-1.0001,(v-grid.v)/grid.step));
      const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b;
      return grid.offset+grid.unit*mix(mix(rows[b][a],rows[b][a+1],f),mix(rows[b+1][a],rows[b+1][a+1],f),g);
    }
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),x=smooth(u-a),y=smooth(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),x),mix(hash(a,b+1),hash(a+1,b+1),x),y);
    }

    const plaza=[[-78,-160],[20,-253],[166,-241],[267,-212],[226,212],[186,238],[128,274],[29,252],[-74,165]];
    const sillRoute=[[55,0],[96,0],[112,-7],paths.axial[0]];
    const radioRoute=[[152,252],[155,263],[179,278],[203,289],[238.14,262.69]];
    const towerRoute=[[194,-217],[195,-228],[186,-247],paths['ring-north'][0]];
    const oruLanding=[[169.9,388.84],[182,395],[193,401]];
    const oruTickets=[[81,422],[95,422],[98,412],[129,404],[164,414]];
    const oruTicketDoor=[[130,398],[129,404]];
    const musicWalk=[[837,-489],[826,-489]];
    const supports=[[-82,80,-180,110,0],[165,189,-235,-211,0],[184,197,-226,-208,0],
      [119,153,232,267,0],[147,160,242,265,0],[169,201,367,433,3.5]];
    const wings=[[[62,-170],[171,-219]],[[51,96],[128,242]]];

    const colors={
      grass:'#809057',grassShade:'#778752',grassLight:'#89975f',
      lawnOpen:'#89985e',lawnSun:'#8c9b61',lawnDense:'#828f56',northGrass:'#728651',forestFloor:'#627b52',forestShade:'#566e49',
      southGrass:'#778950',grassShoulder:'#87916b',cliffGrass:'#7e8b63',
      pavement:'#b1a89a',pavementWarm:'#b7ab98',pavementJoint:'#a29a8a',plazaEdge:'#a49e91',servicePlaza:'#929186',
      threshold:'#daceb5',thresholdJoint:'#bcaf96',thresholdSeam:'#d0c4ad',
      walk:'#b9b19f',walkEdge:'#a7a18e',crossPath:'#aea991',crossEdge:'#9c9d7c',turfWalk:'#92976b',ringPath:'#b4ad9e',
      road:'#737c7d',roadLane:'#798082',roadEdge:'#96968b',roadMark:'#c7c2ae',roadWalk:'#aaa99b',
      towerSquare:'#b5aea0',stoneBase:'#9e9584',
    };
    const walkableMaterials=['ground',...Object.keys(colors)];
    function contains(points) {
      const minU=Math.min(...points.map(p=>p[0])),maxU=Math.max(...points.map(p=>p[0]));
      const minV=Math.min(...points.map(p=>p[1])),maxV=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<minU||u>maxU||v<minV||v>maxV)return false;
        let inside=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))inside=!inside;
        }
        return inside;
      };
    }
    function roundPath(points,width) {
      return points.flatMap((p,i)=>{
        if(i===0||i===points.length-1)return [p];
        return [points[i-1],points[i+1]].map(q=>{
          const t=Math.min(.14,(width+2.5)/Math.hypot(p[0]-q[0],p[1]-q[1]));
          return p.map((n,j)=>mix(n,q[j],t));
        });
      });
    }
    function toPath(points,reach) {
      const size=92,bins=new Map();
      let distance=0;
      for(let i=1;i<points.length;i++) {
        const [u,v]=points[i-1],[a,b]=points[i],du=a-u,dv=b-v,len=Math.hypot(du,dv);
        const span={u,v,du,dv,len,distance};
        distance+=len;
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const key=x*128+y;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(span);
          }
        }
      }
      return (u,v)=>{
        let nearest=reach*reach,hit=null;
        for(const span of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-span.u,b=v-span.v,t=clamp((a*span.du+b*span.dv)/(span.len*span.len));
          const q=(a-t*span.du)**2+(b-t*span.dv)**2;
          if(q>=nearest)continue;
          nearest=q;
          hit={d:Math.sqrt(q),along:span.distance+t*span.len,side:(a*span.dv-b*span.du)/span.len};
        }
        return hit;
      };
    }

    const onLawn=contains(lawn),onApron=contains(apron),onPlaza=contains(plaza);
    const lip=toPath([...apron,apron[0]],13);
    const wingPads=wings.map(points=>toPath(points,18));
    const oruBase=toPath(oruLanding,32);
    const routeDetails={
      narva:[20,'road'], 'narva-walk':[5,'roadWalk'],
      'ring-north':[10,'ringPath'], 'ring-south':[10,'ringPath'],
      oru:[11,'walk'],mere:[11,'walk'],cromatico:[7,'walk'],top:[7,'walk'],axial:[4.2,'turfWalk'],
      'first-cross':[5.5,'crossPath'],'third-cross':[5.5,'crossPath'],'upper-cross':[5.5,'crossPath'],
      'upper-branch':[3.8,'turfWalk'],'upper-lookout':[3.8,'turfWalk'],
      threshold:[11,'threshold'],radio:[6.8,'walk'],tower:[6.8,'walk'],'oru-landing':[8,'towerSquare'],
      'oru-tickets':[5.8,'walk'],'oru-ticket-door':[4.8,'walk'],'cromatico-entry':[6,'walk'],
    };
    const routes=Object.entries({...paths,threshold:sillRoute,radio:radioRoute,tower:towerRoute,'oru-landing':oruLanding,
      'oru-tickets':oruTickets,'oru-ticket-door':oruTicketDoor,'cromatico-entry':musicWalk})
      .map(([label,points])=>{
        const [width,material]=routeDetails[label];
        return {label,width,material,at:toPath(roundPath(points,width),width+30)};
      });
    function nearPath(u,v,margin=0) {
      return onPlaza(u,v)||routes.some(route=>(route.at(u,v)?.d??Infinity)<=route.width+margin);
    }
    const flat=(u,v)=>u>=45&&u<=951&&Math.abs(v)<=190;
    function ground(u,v) {
      const edge=smooth((Math.abs(v)-207)/148);
      const end=Math.max(smooth((u-947)/210),1-smooth((u+130)/90));
      let z=measuredHeight(u,v)*Math.max(edge,end);
      if(u>35&&u<1000&&v>185)z=Math.min(z,.44*Math.max(0,v-204));
      const ally=Math.hypot(u-925,v);
      if(u>880&&ally<194)z*=smooth((ally-110)/84);
      return z;
    }

    function sample(u,v) {
      let z=ground(u,v);
      const broad=noise(u/123,v/102),grain=noise(u/31,v/27);
      const onLowerLawn=onLawn(u,v);
      const forest=smooth((-v-335)/250);
      let material=broad>.57?'grassLight':broad<.34?'grassShade':'grass';
      if(onLowerLawn) {
        material=z>5.5+5*broad?'lawnDense':broad>.58?'lawnSun':'lawnOpen';
      } else if(forest>.24) {
        material=forest<.58?'northGrass':broad>.49?'forestFloor':'forestShade';
      } else if(v>329&&u>170&&u<1290) {
        material=grain>.62?'grassLight':'southGrass';
      } else if(z>35)material='cliffGrass';
      if(onPlaza(u,v))material='servicePlaza';
      if(onApron(u,v)) {
        const along=mod(u+.018*v,21),across=mod(v-4*(Math.floor(u/21)%2),17.5);
        material=along<2.55||across<2.1?'pavementJoint':broad<.43?'pavementWarm':'pavement';
        if((lip(u,v)?.d??Infinity)<5.3)material='plazaEdge';
      }
      for(const route of routes) {
        const p=route.at(u,v);
        if(!p||p.d>route.width+2.7)continue;
        if(route.material==='turfWalk') {
          if(p.d<=route.width) {
            if(onApron(u,v))material='walkEdge';
            else if(grass.has(material))material='turfWalk';
          }
          continue;
        }
        if(route.material==='crossPath') {
          if(p.d<=route.width)material=p.d>route.width-1.75?'crossEdge':'crossPath';
          continue;
        }
        if(p.d>route.width&&(!grass.has(material)||material==='turfWalk'))continue;
        material=p.d>route.width?(route.label==='narva'?'roadEdge':'grassShoulder'):
          p.d>route.width-2.25?'walkEdge':route.material;
        if(route.label==='narva') {
          if(p.d<17)material=p.d<2.25&&mod(p.along,73)<23?'roadMark':p.d<10?'road':'roadLane';
          else material='roadEdge';
        }
        if(route.label==='threshold') {
          const seam=u<77?mod(u-59,18)<1.5:u>96&&mod(p.along,16.5)<1.6;
          material=p.d>route.width-2.2?'thresholdJoint':seam?'thresholdSeam':'threshold';
          z=0;
        }
        if(route.label==='oru-landing')z=mix(z,3.5,1-smooth((p.d-5)/6));
      }
      for(const [a,b,c,d,h] of supports) {
        const gap=Math.max(0,a-u,u-b,c-v,v-d);
        if(gap>10)continue;
        z=mix(h,z,smooth(gap/10));
        if(gap===0&&u>105)material='towerSquare';
      }
      for(const near of wingPads) {
        const d=near(u,v)?.d??Infinity;
        if(d<14)z*=smooth((d-7.5)/6.5);
      }
      const oru=oruBase(u,v);
      if(oru&&oru.d<=12) {
        z=mix(3.5,z,smooth((oru.d-8)/4));
        if(oru.d<=8)material='towerSquare';
      }
      if(flat(u,v))z=0;
      return {z,material};
    }

    const shadeSteps=[.69,.79,.87,.94,1,1.058,1.114];
    const grass=new Set(['grass','grassShade','grassLight','lawnOpen','lawnSun','lawnDense','northGrass',
      'forestFloor','forestShade','southGrass','grassShoulder','cliffGrass','turfWalk']);
    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const terrain={base:'land',color:colors.forestFloor,colors,shadeSteps,walkableMaterials,sample,nearPath,paths,apron,
      measuredHeight,ground,elevation(u,v){return quantize(sample(...snap(u,v)).z);},
      features:[{shape:'area',level:0,material:'lawnOpen',points:[[45,-190],[951,-190],[951,190],[45,190]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=342,width=2*half+1,area=width*width,origin=9;
        const grid={...createFieldTerrainGrid(),half,width,area},palette={},materials=[];
        for(const [material,color] of Object.entries(colors)) {
          const n=Number.parseInt(color.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const shades=shadeSteps.map(t=>rgb.reduce((sum,c)=>(sum<<8)|Math.min(255,Math.round(c*t)),0));
          const start=palette[material]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)materials[start+i]=material;
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),faces=new Uint16Array(area);
        const raw=new Float32Array(area),green=new Uint8Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,s=sample(u,v);
          raw[i]=s.z;
          heights[i]=origin+Math.round(s.z/cell);
          tops[i]=palette[s.material];
          green[i]=grass.has(s.material)?1:0;
          faces[i]=palette[green[i]?s.material:'stoneBase'];
          highest=Math.max(highest,heights[i]);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i];
          const du=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(cell*2);
          const dv=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(cell*2);
          const lighting=Math.round(Math.max(-1.65,Math.min(1.65,1.5*(du*.68-dv*.47))));
          const landscape=green[i]?4+lighting:4;
          tops[i]+=landscape;
          faces[i]+=Math.max(3,landscape-1);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?materials[tops[r*width+c]]:null;
        }
        return {...baked,materialAt,nearPath,isWater(){return false;}};
      },
    };
    return {terrain,assets:[],props:[]};
  }

  function estoniaScenery(terrain) {
    const assets=[],props=[];
    const colors={
      masonry:["#8f8a78","#b4ae99","#c9c4ae"],mortar:["#a19c8c","#bdb8a7","#d1ccbb"],
      plinth:["#777468","#989182","#aea797"],fascia:["#929791","#bec0b4","#d4d3c4"],
      roof:["#747e7e","#8f9893","#aeb2a6"],rim:["#8e8c7b","#b4b19f","#cbc7b4"],
      glazing:["#35484b","#536466","#77817b"],door:["#404944","#5d6860","#777d70"],
      metal:["#252b2b","#333c3b","#515a54"],
      concrete:["#979789","#b8b8a7","#d0cfbd"],castTop:["#a8a89b","#c2c2b2","#d7d5c4"],
      concreteShade:["#686f66","#8c9082","#a7a897"],recess:["#3f4940","#4b594b","#646e5e"],
      bark:["#58523f","#70634c","#8b7959"],branch:["#655946","#7c7055","#9a8861"],
      leafDark:["#3d593b","#536c46","#6f8051"],leaf:["#4e6741","#657e4b","#7e8e55"],
      linden:["#607747","#77894d","#8e9e5d"],sunLeaf:["#75854a","#8b9a54","#a2ab67"],
      woodLeaf:["#485c42","#5e744b","#78895a"],brush:["#556c42","#6b8050","#82935d"],
    };

    function shape(label,radius,height,at,build,surface=false) {
      const parts=[];
      function add(kind,args,material) {
        parts.push(`${kind} ${args.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
      }
      function box(u0,u1,v0,v1,z0,z1,material) {
        add("b",[-(v0+v1)/2,(u0+u1)/2,(z0+z1)/2,(v1-v0)/2,(u1-u0)/2,(z1-z0)/2,0],material);
      }
      function rod([u0,v0,z0],[u1,v1,z1],radius,material) {
        add("l",[-v0,u0,z0,-v1,u1,z1,radius],material);
      }
      function oval(u,v,z,ru,rv,rz,material) {
        add("e",[-v,u,z,rv,ru,rz],material);
      }
      build({box,rod,oval});
      assets.push({label,parts,colors,bounds:{radius,height},surface,lattice:true});
      props.push({label,at});
    }

    // Oru's low ticket windows sit in pale masonry under a projecting sheet-metal fascia.
    for (const [id,u,v,length] of [["walk",119,395,11],["street",87,409,10.4]]) {
      const z=terrain.elevation(u,v);
      shape(`ee-oru-${id}`,21,17,[[u,v,1,309,null,1,z]],({box})=>{
        box(-length,length,-8.4,8.4,0,.85,"plinth");
        box(-length+.45,length-.45,-7.75,7.8,.68,10.25,"masonry");
        for (const height of [2.9,5.8,8.65]) box(-length+.78,length-.78,7.71,7.98,height,height+.48,"mortar");
        box(-length-.7,length+.7,-8.35,9.2,10.01,11.3,"roof");
        box(-length-1.15,length+1.15,8.55,10.5,10.75,12.62,"fascia");
        box(-length-.85,length+.95,-8.65,10.45,11.4,12.85,"roof");
        for (const a of [-7.55,-2.65,2.1,7.04]) {
          box(a-2.05,a+2.05,7.69,8.35,3.61,9.1,"rim");
          box(a-1.69,a+1.69,8.28,9.15,3.92,8.88,"glazing");
          box(a-1.59,a+1.59,8.71,9.08,5.64,6.16,"fascia");
        }
        const a=2.9;
        box(length-.65,length+.16,a-2.25,a+2.25,.55,8.9,"rim");
        box(length+.07,length+.7,a-1.65,a+1.65,.58,8.4,"door");
        box(length+.2,length+1.25,a-2.4,a+2.4,0,.58,"plinth");
      });
    }
    // Limestone posts flank the walk. The steel leaves swing clear of its centre.
    shape("ee-oru-passage",28,16,[[169,398,1,309,null,1,terrain.elevation(169,398)]],({box,rod})=>{
      const gates=[[-21,-3,[-18.3,-1.5],[-9.65,-12.2]],[22,2,[19.2,2.2],[8.25,9.6]]];
      for (const [u,v,start,end] of gates) {
        box(u-3.55,u+3.55,v-3.28,v+3.28,0,1.38,"plinth");
        box(u-3.2,u+3.2,v-2.95,v+2.95,1.1,10.94,"mortar");
        for (const z of [3.66,6.62,9.42]) box(u-3.26,u+3.26,v+2.73,v+3.04,z,z+.61,"masonry");
        box(u-3.65,u+3.65,v-3.35,v+3.35,10.56,11.9,"fascia");
        for (const side of [start,end]) rod([...side,.49],[...side,10.61],1,"metal");
        for (const h of [1.24,10.29]) rod([...start,h],[...end,h],.81,"metal");
        for (const t of [.16,.33,.50,.67,.84]) {
          const a=start[0]+(end[0]-start[0])*t,b=start[1]+(end[1]-start[1])*t;
          rod([a,b,1.16],[a+.66,b-.44,5.18],.63,"metal");
          rod([a+.66,b-.44,5.18],[a,b,10.25],.63,"metal");
        }
      }
    });

    // Cromatico: seven natural notes and five raised notes in adjoining concrete resonators.
    const musicU=812,musicV=-487;
    shape("ee-cromatico",54,31,[[musicU,musicV,1,309,null,1,terrain.elevation(musicU,musicV)]],({box})=>{
      const front=[
        [5,-523,8.9,10.5],[4.3,-514.1,9.3,12.25],[5.35,-504.8,10.3,14.7],
        [7,-494.5,10.4,16.1],[7.3,-484.1,11.2,18.85],[8.8,-472.9,12,20.6],
        [9.05,-460.9,12.9,23.2],
      ];
      const back=[
        [-14,-520.5,9.9,12.3],[-12.5,-510.6,10.4,13.9],[-10.6,-500.2,10.8,16.3],
        [-5.9,-476.6,11.7,18.6],[-2.5,-464.9,13.2,20.6],
      ];
      for (const [index,[a,start,width,h]] of [...front,...back].entries()) {
        const b=start-musicV,end=b+width;
        const isFront=index<front.length;
        const open=(b+end)/2,half=width*(index%3===0?.305:.258);
        const far=a-(isFront?12.9:11.4),face=a+5.9;
        const head=h*(isFront?(index%2===0?.77:.72):.73);
        box(far,face,b,end,-.55,.46,"concreteShade");
        box(far,face,b,end,h-1.55,h,"castTop");
        box(far,face,b,b+1.27,0,h-1.25,"concrete");
        if (index===6) {
          // The tallest chamber also opens through its exposed end wall.
          const mid=(far+face)/2;
          box(far,mid-3.1,end-1.44,end,0,h-1.25,"concrete");
          box(mid+3.1,face,end-1.44,end,0,h-1.25,"concrete");
          box(mid-3.14,mid+3.14,end-1.44,end,head,h-1.25,"concrete");
          box(mid-4.2,mid+4.2,end-5.8,end-5.48,.48,head-.2,"recess");
        } else box(far,face,end-1.27,end,0,h-1.25,"concrete");
        box(far,far+1.58,b+1.13,end-1.12,0,h-1.16,"recess");
        box(face-5.55,face-4.41,b+1.05,end-1.05,.28,head+.15,"recess");
        box(face-1.52,face,b+.89,open-half,0,head+.15,"concrete");
        box(face-1.52,face,open+half,end-.84,0,head+.15,"concrete");
        box(face-1.52,face,b+.89,end-.84,head,h-1.2,"concrete");
        for (const side of [-1,1]) {
          const jamb=open+side*half;
          box(face-3.55,face-.72,jamb-.36,jamb+.36,.33,head,"concreteShade");
        }
      }
    });

    // Linden avenues have related crowns. The old cliff beyond has mixed and uneven foliage.
    const trees=[[],[],[],[]];
    const foliage=["leafDark","leaf","linden","sunLeaf","woodLeaf"];
    for (const [index,at] of trees.entries()) {
      const lean=[-.85,1.6,-3.15,2.65][index],broad=[1,1.15,1.19,.9][index];
      shape(`ee-${["linden-upright","linden-wide","cliff-tree-wide","cliff-tree-high"][index]}`,20,40,at,({rod,oval})=>{
        const mottled=index>1;
        oval(0,0,1.24,2.37,2.14,1.5,"bark");
        rod([0,0,.35],[lean,1.05,20.5],1.38,"bark");
        rod([lean*.55,.57,10],[lean+1.7,1.43,29.4],.86,"branch");
        rod([lean*.37,.42,8.5],[lean-5.6,6.2,22.85],.97,"bark");
        rod([lean*.62,.72,12.4],[lean+5.45,-5.25,25.3],.82,"branch");
        rod([lean*.5,.64,11.4],[lean-2.3,-5.7,23.5],.75,"branch");
        const lobes=[
          [-3.4,2.7,19.1,6.45,5.5,5.3,0],[-.3,-2.85,20.35,6.9,6.85,6.2,0],
          [3.8,2.4,21.35,6.75,6.1,6.0,4],[-6.1,-3.55,22.3,5.4,6.2,6.1,1],
          [-4.5,5.03,23.3,6.4,5.46,5.6,1],[5.4,-4.3,24.5,6.4,5.7,6.55,1],
          [4.35,5.5,25.75,6.3,5.3,6.5,2],[-5.3,1.7,27.1,6.35,6.0,6.65,2],
          [1.34,-2.2,28.8,8.65,7.45,6.9,2],[2.1,2.3,31.35,6.8,6.05,5.28,3],
          [5.4,-1.2,29.9,4.15,4.15,5.4,3],
        ];
        for (const [i,[u,v,z,a,b,c,shade]] of lobes.entries()) {
          const color=mottled&&shade===3?"linden":mottled&&i%3===0?"woodLeaf":foliage[shade];
          const lift=mottled?((i*7+index*3)%5-2)*.67:0;
          oval(lean+u*broad,v*broad,z+lift,a*broad,b*broad,c,color);
        }
      });
    }

    const frontage=[
      [-157,275,23],[-119,298,29],[-95,325,34],[-69,308,25],[-21,338,29],[21,387,31],
      [56,413,29],[110,369,27],[208,458,30],[236,504,34],[252,462,25],[286,461,34],
      [300,478,38],[325,471,22],[371,469,32],[407,466,29],[425,481,23],[456,466,37],
      [472,483,33],[555,449,30],[595,435,28],[628,455,31],[666,447,34],[683,464,36],
      [703,451,25],[738,430,32],[779,437,34],[802,415,38],[838,419,30],[868,400,25],
      [901,381,21],[940,402,30],
    ];
    const avenue=[
      [275,-312,25],[311,-320,28],[351,-328,31],[390,-340,30],[431,-352,31],[468,-365,29],
      [507,-378,32],[549,-390,34],[591,-403,29],[638,-422,35],[680,-438,31],[720,-453,29],
      [-265,172,24],[-221,157,24],[-182,142,24],[-152,131,26],
      [-260,59,24],[-222,40,28],[-187,21,27],[-154,3,24],
    ];
    const woods=[
      [551,-516,36],[589,-559,35],[611,-540,39],[648,-574,42],[670,-569,46],[694,-553,36],
      [733,-581,44],[752,-582,38],[804,-585,43],[838,-593,35],[872,-568,44],[901,-575,42],
      [944,-555,39],[983,-541,32],[1032,-503,38],[1069,-565,43],[1117,-512,38],[1174,-479,41],
      [1190,-550,47],[1223,-426,32],[585,-630,34],[644,-624,28],[685,-622,40],[710,-643,34],
      [760,-632,33],[790,-625,38],[830,-637,27],[879,-618,34],[932,-624,32],[966,-604,32],
      [992,-616,43],[1035,-616,38],[1070,-606,36],[1151,-593,38],[1176,-599,42],[1187,-669,46],
      [698,690,38],[723,670,32],[741,698,45],[782,690,42],[810,658,32],[829,680,38],
      [869,698,37],[893,683,42],[975,649,38],[1008,681,47],[1027,654,42],[1044,629,35],
      [1072,672,45],[1101,684,47],[1138,634,44],[1155,650,43],[1181,615,40],[1197,635,31],
      [1229,621,46],[1252,600,42],[1282,626,43],[1290,588,35],[1314,617,37],[1341,596,36],
    ];
    const plant=[...frontage,...avenue,...woods];
    for (const [index,[u,v,height]] of plant.entries()) {
      if (terrain.nearPath(u,v,6) || !/grass|forest|lawn/i.test(terrain.sample(u,v).material))continue;
      const z=terrain.elevation(u,v),size=height/36,radius=15*size;
      const top=z+height+1.4;
      if (u+radius-1.43*z>=49 && u-radius-1.43*top<=952 &&
          v+radius-1.766*z>=-193 && v-radius-1.766*top<=193)continue;
      const group=(index<frontage.length+avenue.length?0:2)+(index%3===0?1:0);
      trees[group].push([u,v,size,309+(index*17%29)-14,null,1,z]);
    }

    const lowBrush=[];
    shape("ee-cliff-understory",13,13,lowBrush,({rod,oval})=>{
      for (const [u,v,z,r,material] of [[-4.8,1.8,4.1,4.8,"woodLeaf"],[3.2,-2.5,4.8,5.1,"brush"],
        [1.5,3.7,5.2,5.4,"leaf"],[-.7,-.9,7.3,4.6,"brush"]]) {
        rod([0,0,.35],[u,v,z],.64,"bark");
        oval(u,v,z,r,r*.86,3.95,material);
      }
    },true);
    for (const [u,v,size] of [[103,454,.9],[130,477,.77],[336,488,.91],[504,453,.84],
      [852,454,.93],[929,403,.78],[533,-508,.83],[633,-522,1.04],[761,-536,.95],[873,-530,1.14],
      [959,-531,.88],[1005,-467,.91],[1224,-498,1.18],[892,666,.91],[1217,602,1.03]]) {
      if (terrain.nearPath(u,v,10))continue;
      lowBrush.push([u,v,size,309,null,1,terrain.elevation(u,v)]);
    }

    return {assets,props};
  }

  const stage=estoniaStage();
  const land=estoniaTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:13,key:"estonia",place:"エストニア",name:"タリン歌の広場",
    site:"ハルユ県タリン、ナルヴァ通り沿いの歌の広場",
    landmark:"歌の広場の合唱舞台（Tallinna laululava）",
    description:"白い鋼の大アーチと銀灰色の鞍形屋根の下で、合唱段の通路口が石敷きの前庭へ開く。北に火皿を載せた聖火塔、南に帯窓の旧放送棟が立つ。芝の客席を横切る園路は菩提樹の縁へ続き、北の林の手前には音響彫刻クロマティコがある。戦場では客席の中央を平らにして横園路を三本にまとめ、外周と舞台裏の並木道までの距離を縮めている。",
    sources:[
      ["タリン歌の広場の運営者・舞台と聖火塔、放送棟の構造","https://www.lauluvaljak.ee/en/lauluvaljakust/lauluvaljak/"],
      ["エストニア建築センター・舞台正面と音響彫刻","https://estonianarchitecture.com/project/song-festival-stage/"],
      ["タリン歌の広場の運営者・2025年のパノラマ","https://virtuaaltuur.lauluvaljak.ee/"],
      ["歌と踊りの祭典の主催者・出演者の道と客席","https://2023.laulupidu.ee/wp-content/uploads/2023/06/XIII-Noortepidu-Puha-on-maa-20230606-Lauluvaljak-osaleja-.pdf#page=1"],
      ["エストニア土地・空間開発庁・2025年の正射画像","https://geoportaal.maaruum.ee/eng/Services/Public-WMS-WFS-p346.html"],
      ["エストニア土地・空間開発庁・1mの裸地標高","https://geoportaal.maaruum.ee/eng/spatial-data/elevation-data/download-elevation-data-p664.html"],
      ["音響彫刻クロマティコ・12室の施工記録","https://www.heidelbergmaterials.com/en/reference-projects/cromatico-sculpture"],
    ],
    terrain,fort:stage.parts,fortScale:stage.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const park=estoniaScenery(terrain);
      const {frame,paint,models}=estoniaFrames(renderer,sceneryFrame,[...land.assets,...park.assets]);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??estoniaHeading,item.surface);
      for(const prop of [...land.props,...park.props])for(const [u,v,size,angle=prop.angle??estoniaHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort:estoniaFortStamp(renderer,art.camera,stage,paint),
      };
    },
  });

})();

