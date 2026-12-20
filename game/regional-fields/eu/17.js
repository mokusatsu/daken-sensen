"use strict";

(() => {

  const czechiaHeading=309;

  function czechiaGong() {
    const u=-14.7,v=0,sill=76,unit=1.12;
    const parts=[];
    const colors={
      base:["#404142","#535655","#6e716c"],
      tank:["#3e4244","#555b5b","#737772"],
      returnPanel:["#353d41","#484d50","#5d6464"],
      iron:["#394145","#535c5e","#777e78"],
      brace:["#414648","#5a6160","#858a80"],
      rim:["#515b5d","#79807d","#a2a6a0"],
      bell:["#858c8c","#b2b7b3","#c9cbc3"],
      roof:["#909695","#aeb4b0","#c0c2b9"],
      skylight:["#536a73","#778d8e","#a8b8ae"],
      glass:["#40575f","#526d77","#809194"],
      glassSky:["#5d767f","#718991","#97a7a6"],
      glassShade:["#354950","#455e64","#677e7d"],
      opening:["#20292f","#29373b","#3a4746"],
      innerGlass:["#324249","#566d70","#8a9c96"],
      sillStone:["#8b8270","#bdb29d","#d3cab5"],
      doorFrame:["#808984","#aeb7a7","#d2d6c7"],
      foyerLight:["#8a8171","#b0a691","#c7beaa"],
    };
    const xyz=(U,V,z)=>[(v-V)/unit,(U-u)/unit,z/unit];
    const put=(kind,values,color)=>parts.push(
      kind+" "+values.map(number=>typeof number==="number"?Number(number.toFixed(3)):number).join(" ")+" "+color,
    );
    function box(u0,u1,v0,v1,z0,z1,color) {
      put("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],color);
    }
    function disk(z,height,bottom,top,color) {
      put("t",[...xyz(u,v,z),height/unit,bottom/unit,top/unit,1],color);
    }
    function rod(from,to,radius,color) {
      put("l",[...xyz(...from),...xyz(...to),radius/unit],color);
    }
    function hoop(z,radius,thickness,color) {
      put("r",[...xyz(u,v,z),radius/unit,thickness/unit,"z"],color);
    }
    function polar(theta,radius,z) {
      return [u+radius*Math.cos(theta),v+radius*Math.sin(theta),z];
    }

    // 水封槽、その上に引き上げられた鐘、浅い放射状の屋根。
    disk(0,2.65,87.8,88.2,"base");
    disk(2.05,21.6,86.2,85.9,"tank");
    hoop(9.35,86.0,.63,"returnPanel");
    hoop(19.6,86.1,.75,"returnPanel");
    disk(22.6,2.85,86.5,87.4,"rim");
    disk(25.2,23.55,85.6,85.5,"bell");
    put("e",[...xyz(u,v,48.0),85.7/unit,85.7/unit,7.16/unit],"roof");
    disk(54.79,1.33,25.5,25.5,"iron");
    disk(55.81,3.62,24.0,23.8,"skylight");
    disk(58.94,1.55,25.0,23.8,"rim");
    disk(60.27,.82,23.9,5.2,"roof");

    // 玄関のある低層だけ、槽を切って曲面のガラスを入れた区画を示す。
    const bayStep=Math.PI*2/28;
    const glassRadius=87.8,glassLimit=69;
    for(let x=Math.ceil(-glassLimit/unit);x<=Math.floor(glassLimit/unit);x++) {
      const lateral=x*unit;
      const front=u+Math.sqrt(glassRadius**2-lateral**2);
      const sector=Math.round(Math.asin(lateral/glassRadius)/bayStep);
      const lower=["glass","glassShade","glassSky"][((sector%3)+3)%3];
      box(front-2.25,front,lateral-.66,lateral+.66,2.65,13.8,lower);
      box(front-2.2,front-.1,lateral-.66,lateral+.66,13.8,22.2,"glassSky");
    }
    for(let i=-11;i<=11;i++) {
      const angle=i*bayStep/2;
      if(!i)continue;
      rod(polar(angle,88.2,2.2),polar(angle,88.2,22.4),.84,"iron");
    }
    for(const z of [3.25,13.15,21.55]) {
      for(let i=-11;i<11;i++) {
        rod(polar(i*bayStep/2,88.4,z),polar((i+1)*bayStep/2,88.4,z),.73,"rim");
      }
    }

    // 公開戸の凹みを空け、暗い側面とガラスの両開きを奥に収める。
    box(62.9,79,-13.9,13.9,.5,18.2,"void");
    box(59.0,62.0,-13.8,13.8,1.05,18.05,"opening");
    box(62.0,71.8,-13.9,-12.2,1.0,18.4,"opening");
    box(62.0,71.8,12.2,13.9,1.0,18.4,"opening");
    box(62.0,72.25,-12.3,12.3,16.65,18.4,"opening");
    box(64.2,71.65,-12.25,12.25,0,1.22,"sillStone");
    for(const sign of [-1,1]) {
      const edge=sign*12.4;
      box(70.15,71.78,edge-1.56,edge+1.56,1,11.4,"doorFrame");
      const from=sign<0?-11.8:1.15,to=sign<0?-1.15:11.8;
      box(67.9,70,from,to,1.2,10.6,"innerGlass");
      box(69.7,70.95,from+.7,to-.7,1.55,3.6,"foyerLight");
      rod([69.2,from+.25,4.1],[69.2,from+.25,10.2],.79,"opening");
    }
    box(67.9,69.63,-1.1,1.1,1,10.85,"opening");
    box(70.45,72.12,-12.6,12.6,9.62,11.2,"doorFrame");
    box(70.5,72.8,-11.5,11.5,17.7,22.75,"opening");
    for(const z of [18.0,20.25,22.15]) {
      rod([72.7,-11.15,z],[72.7,11.15,z],.77,"rim");
    }

    // 外周のガイド柱と鐘上部のＸ字ブレース。前面の戸を横切る柱間を空ける。
    for(let i=0;i<28;i++) {
      const a=(i+.5)*bayStep,b=(i+1.5)*bayStep;
      const foot=i===0||i===27?2.75:1.15;
      rod(polar(a,90.25,foot),polar(a,90.25,49.25),1.23,"iron");
      rod(polar(a,90.25,47.1),polar(a,92.35,53.0),.85,"iron");
      rod(polar(a,88.1,50.35),polar(a,91.6,53.45),.84,"rim");
      for(const [lo,hi] of [[25.35,37.12],[37.12,48.15]]) {
        rod(polar(a,88.5,lo),polar(b,88.5,hi),1.15,"brace");
        rod(polar(b,88.5,lo),polar(a,88.5,hi),1.15,"brace");
      }
      rod(polar(a,90.15,47.93),polar(b,90.15,47.93),.81,"iron");
      rod(polar(a,90.5,50.45),polar(b,90.5,50.45),.62,"rim");
    }
    for(let i=0;i<22;i++) {
      const angle=(i+.5)*Math.PI*2/22;
      rod(polar(angle,24.15,56.6),polar(angle,24.15,58.8),.62,"iron");
    }
    // 共通主線の分だけ敷居から控え、手前の石敷きは地形側へ続ける。
    return {u:u-2.25,v,sill,unit,colors,parts,bounds:{radius:86,height:61}};
  }

  function czechiaFrames(renderer,fallback,assets) {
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

  function czechiaGongStamp(renderer,camera,fort,paint,frame,pipes,ground) {
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const du=fort.u-fort.sill,side=-du*sin-fort.v*cos;
    const along=du*cos-fort.v*sin,pitch=camera.pitch;
    const {parts,pixelColors}=paint(fort.parts,fort.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const image=document.createElement("canvas");
    const depth=renderer.drawStack(image,{...volume,pixelColors},camera.heading,{depth:true});
    let prepared;

    function footprint(x,y,scale) {
      const step=fort.unit*scale;
      return {
        left:Math.round(x+side*scale-volume.frameHalf*step),
        top:Math.round(y+along*pitch*scale-volume.floor*step),
        width:Math.round(image.width*step),height:Math.round(image.height*step),
      };
    }
    const cached=new WeakMap();
    function renderPrepared(scene,project,source=image,sourceDepth=depth,removed=0) {
      const {scale,middle}=scene;
      const [x,y]=project(fort.sill,0);
      const rect=footprint(x,y,scale);
      const canvas=document.createElement("canvas");
      canvas.width=rect.width;canvas.height=rect.height;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
      const stamp=ctx.getImageData(0,0,canvas.width,canvas.height);
      const depthAtSill=(y-middle)/(pitch*scale)+along;

      // 管が手前にある画素では、すでに描いた背景をそのまま見せる。
      for(const prop of pipes)for(const [u,v,size,angle=prop.angle??camera.heading,,stretch=1,z] of prop.at) {
        const face=frame(prop.label,angle,size*scale,stretch);
        const [px,py]=project(u,v);
        const base=z??ground.elevation(u,v);
        const startDepth=(py-middle)/(pitch*scale)+pitch*base;
        const unit=size/face.resolution,step=unit*scale;
        const left=Math.round(px-face.x*step),top=Math.round(py-(base+face.y*unit)*scale);
        const width=Math.max(1,Math.round(face.canvas.width*step));
        const height=Math.max(1,Math.round(face.canvas.height*step));
        const x0=Math.max(left,rect.left),x1=Math.min(left+width,rect.left+rect.width);
        const y0=Math.max(top,rect.top),y1=Math.min(top+height,rect.top+rect.height);
        for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++) {
          const fx=Math.floor((sx-left+.5)*face.canvas.width/width);
          const fy=Math.floor((sy-top+.5)*face.canvas.height/height);
          const sample=fy*face.canvas.width+fx;
          if(face.pixels[sample*4+3]!==255)continue;
          const vx=sx-rect.left,vy=sy-rect.top;
          const mx=Math.floor((vx+.5)*image.width/rect.width);
          const my=Math.floor((vy+.5)*image.height/rect.height);
          const model=sourceDepth[my*image.width+mx]-pitch*removed;
          const pipe=face.depth[sample];
          if(!Number.isFinite(model)||!Number.isFinite(pipe))continue;
          if(startDepth+pipe*unit>depthAtSill+model*fort.unit+.25) {
            stamp.data[(vy*rect.width+vx)*4+3]=0;
          }
        }
      }
      ctx.putImageData(stamp,0,0);
      return {scene,project,x,y,scale,canvas,...rect};
    }
    function prepare(scene,project) {
      prepared=cached.get(scene)??renderPrepared(scene,project);
      cached.set(scene,prepared);
    }
    let cut;
    function drawEnemyFort(ctx,x,y,scale) {
      if(prepared&&scale===prepared.scale&&Math.abs(x-prepared.x)<.01&&Math.abs(y-prepared.y)<.01) {
        let stamp=prepared;
        if(ctx.fortCut) {
          const removed=Math.floor(volume.count*ctx.fortCut.progress);
          if(!cut||cut.removed!==removed||cut.original!==prepared) {
            const source=document.createElement("canvas");
            const sourceDepth=renderer.drawStack(source,{...volume,pixelColors},camera.heading,{depth:true,removeBottom:removed});
            cut={removed,original:prepared,stamp:renderPrepared(prepared.scene,prepared.project,source,sourceDepth,removed)};
          }
          stamp=cut.stamp;
          ctx.fortCut.stamped=true;
        }
        ctx.drawImage(stamp.canvas,stamp.left,stamp.top);
        return;
      }
      const {left,top,width,height}=footprint(x,y,scale);
      ctx.drawImage(image,left,top,width,height);
    }
    return {prepare,drawEnemyFort};
  }

  function czechiaTerrain() {
    const cell=2.5, heading=309*Math.PI/180, sin=Math.sin(heading), cos=Math.cos(heading);
    const {hash,noise}=createFieldTerrainGrid();
    const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
    const mod=(x,n)=>(x%n+n)%n;
    const colors={
      hardstand:'#8a8478', soil:'#847d70', slag:'#7c756b', slagRough:'#756d62', yard:'#9b9385', service:'#969087',
      grass:'#737950', grassDry:'#82815a', road:'#555957', roadPaint:'#c8c3b3', curb:'#b7ae9d',
      verge:'#8e8c80', streetWalk:'#a8a295', parking:'#71736c', parkingPaint:'#c4c0ad',
      plaza:'#a5a39b', plazaEdge:'#b0aaa0', lineStone:'#938c7e',
      apron:'#b7b0a3', fanJoint:'#928a7b', sill:'#d4c8b3', sillJoint:'#b5a590',
      walkway:'#b5ab99', walkwayEdge:'#938776', u6Stone:'#b3aa9b', u6Joint:'#968a79',
      u6Edge:'#a29989', foundation:'#a29a8d', footing:'#969085',
      railBed:'#6e665e', railTie:'#897763', rail:'#b39c84',
    };
    const walkableMaterials=['ground',...Object.keys(colors)];
    const pipePath=[[-104,247,30],[-74,223,34],[-19,163,37],[47,130,39],
      [90,85,41],[100,30,43],[101,-22,44],[101,-88,43],[116,-148,41],
      [200,-213,37],[315,-268,34],[416,-345,33]];
    const pipeSupports=[0,2,3,9,11];
    const pipeGround=[12.5,0,0,0,-5];
    const pipePads=pipeSupports.map((index,i)=>{
      const [u,v]=pipePath[index];
      return {index,u,v,z:pipeGround[i]};
    });
    const plaza=[
      [52,-119],[100,-156],[201,-201],[392,-224],[568,-235],[748,-238],[853,-219],
      [1026,-159],[1122,-108],[1153,49],[1106,139],[1035,151],[850,218],[648,243],
      [460,256],[278,249],[149,204],[68,143],
    ];
    const innerPlaza=[
      [79,-91],[160,-139],[334,-164],[492,-174],[697,-175],[889,-169],[1010,-94],
      [1019,22],[934,141],[746,169],[518,179],[330,163],[181,131],[121,91],[80,75],
    ];
    const apron=[[64,-79],[102,-108],[189,-124],[258,-103],[276,-74],[246,73],[190,113],[136,118],[68,99]];
    const yard=[[-430,-620],[428,-720],[777,-552],[805,-295],[698,-222],[122,-178],[-95,-156],[-288,-243]];
    const u6Apron=[[646,-220],[705,-247],[742,-263],[751,-298],[782,-321],[824,-340],[893,-307],[921,-245],
      [853,-206],[770,-184],[687,-197]];
    const cover=[
      [[-331,249],[-232,155],[-164,140],[-132,163],[-150,209],[-100,243],[-129,316],[-241,326]],
      [[-117,109],[-98,101],[-56,131],[-53,176],[-75,188],[-117,160]],
      [[459,-475],[497,-512],[571,-484],[609,-424],[575,-388],[501,-404]],
      [[-130,449],[-101,407],[-21,405],[59,430],[88,449],[75,462],[-55,460]],
      [[760,-643],[810,-673],[902,-620],[942,-551],[891,-485],[802,-510]],
    ];

    function area(points) {
      const us=points.map(p=>p[0]), vs=points.map(p=>p[1]);
      const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
      return (u,v)=>{
        if(u<u0||u>u1||v<v0||v>v1)return false;
        let inside=false,[a,b]=points.at(-1);
        for(const [x,y] of points) {
          if((b>v)!==(y>v)&&u<(x-a)*(v-b)/(y-b)+a)inside=!inside;
          a=x;b=y;
        }
        return inside;
      };
    }
    const inPlaza=area(plaza),inInner=area(innerPlaza),inApron=area(apron),inYard=area(yard),inU6=area(u6Apron);
    const inCover=cover.map(area);
    const serviceYards=[
      [[-461,-225],[-349,-349],[-166,-391],[-137,-224],[-199,-168],[-329,-165]],
      [[178,-417],[289,-470],[485,-457],[572,-389],[509,-314],[432,-298],[296,-339],[212,-330]],
      [[-136,421],[104,423],[222,450],[212,602],[79,636],[-151,595]],
      [[282,432],[495,416],[616,427],[661,602],[534,633],[341,594]],
      [[633,414],[823,403],[994,355],[1206,343],[1270,508],[1140,587],[817,611],[683,574]],
    ].map(area);
    const u6Yaw=-59*Math.PI/180, u6Cos=Math.cos(u6Yaw),u6Sin=Math.sin(u6Yaw);
    function u6Distance(u,v) {
      const x=u-801.5,y=v+377.5;
      return Math.hypot(Math.max(0,Math.abs(x*u6Cos+y*u6Sin)-74.5),
        Math.max(0,Math.abs(-x*u6Sin+y*u6Cos)-53.5));
    }

    function curve(points) {
      return points.flatMap((b,i)=>{
        const c=points[i+1];
        if(!c)return [b];
        const a=points[Math.max(i-1,0)],d=points[Math.min(i+2,points.length-1)];
        return Array.from({length:6},(_,j)=>{
          const t=j/6;
          return b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(-a[k]+3*x-3*c[k]+d[k]))));
        });
      });
    }

    function line(points,half,edge=0) {
      let length=0;
      const span=half+edge;
      const segments=points.slice(1).map(([x,y,z],i)=>{
        const [u,v,h]=points[i],du=x-u,dv=y-v,d=Math.hypot(du,dv);
        const result={u,v,h,z,du,dv,d,length,u0:Math.min(u,x)-span,u1:Math.max(u,x)+span,
          v0:Math.min(v,y)-span,v1:Math.max(v,y)+span};
        length+=d;
        return result;
      });
      const u0=Math.min(...segments.map(s=>s.u0)),u1=Math.max(...segments.map(s=>s.u1));
      const v0=Math.min(...segments.map(s=>s.v0)),v1=Math.max(...segments.map(s=>s.v1));
      function at(u,v,margin=0) {
        if(u<u0-margin||u>u1+margin||v<v0-margin||v>v1+margin)return null;
        let d2=(span+margin)**2,best=null;
        for(const s of segments) {
          if(u<s.u0-margin||u>s.u1+margin||v<s.v0-margin||v>s.v1+margin)continue;
          const x=u-s.u,y=v-s.v,t=clamp((x*s.du+y*s.dv)/(s.d*s.d));
          const eu=x-t*s.du,ev=y-t*s.dv,n=eu*eu+ev*ev;
          if(n>=d2)continue;
          d2=n;
          best={d:Math.sqrt(n),along:s.length+t*s.d,cross:(ev*s.du-eu*s.dv)/s.d,
            z:s.h===undefined?null:mix(s.h,s.z,t)};
        }
        return best;
      }
      return {points,half,edge,at};
    }

    const roads={
      ruska:line(curve([[-560,402,-2.5],[-450,390,-2.5],[-90,368,-2.5],[125,396,-5],[324,390,-5],
        [512,387,-7.5],[757,366,-7.5],[934,332,-7.5],[1137,239,-7.5],[1450,157,-10],[1685,101,-10]]),25.5,14),
      vitkovicka:line(curve([[388,-1235,-12.5],[462,-1060,-12.5],[666,-745,-10],[746,-570,-10],[915,-443,-7.5],
        [991,-316,-7.5],[1069,-240,-7.5],[1114,-96,-7.5],[1153,48,-7.5],[1137,239,-7.5],[1112,463,-10],[1140,590,-10],[1160,950,-12.5]]),25.5,14),
    };
    const paths={
      furnace:line([[-274,260,15],[-173,188,15],[-94,153,0],[-43,122,0],[16,103,0],[71,96,0],[139,49,0],
        [186,0,0],[347,-64,0],[534,-122,0],[681,-191,0],[864,-224,-2.5],[931,-268,-5],[991,-316,-7.5]],11.8,5),
      tower:line([[182,48,0],[218,123,0],[246,192,0],[265,245,-2.5],[281,304,-5],
        [304,348,-5],[324,390,-5],[337,426,-5],[351,446,-7.5]],10.5,5),
      u6:line([[602,-130,0],[655,-199,0],[705,-225,-2.5],[752,-246,-5],[752,-262,-5],
        [765,-283,-5],[777.4,-308.3,-5]],12.8,5),
      furnaceAccess:line([[516,-111,0],[491,-190,0],[437,-249,-2.5],[384,-284,-5],[384,-309,-5]],9,5),
      oldPaving:line([[162,258,0],[253,282,-2.5],[274,281,-5],[305,279,-5],[408,273,-2.5],
        [607,273,-2.5],[775,253,-2.5],[915,222,-2.5]],8.5,4),
      u6Service:line([[867,-360,-5],[891,-367,-5],[950,-386,-7.5]],9,4),
      control:line([[-93,211,2.5],[-84,204,2.5],[-82,187,2.5],[-70,174,2.5],[-68,146,0]],7,4),
      westPlant:line([[-67,483,-2.5],[-72,447,-2.5],[-44,419,-2.5],[-28,381,-2.5]],7,4),
      workshop1:line([[498,460,-7.5],[489,438,-7.5],[476,414,-7.5]],8,4),
      workshop2:line([[774,444,-7.5],[766,412,-7.5],[749,382,-7.5]],7.5,4),
      workshop3:line([[1038,388,-7.5],[1042,362,-7.5],[1081,297,-7.5]],8.5,4),
    };
    const approach=Object.values(paths);
    const u6Strips=line([[648,-177],[725,-208],[837,-232],[921,-256],[957,-286]],8.4,2.8);
    const u6Verge=line([[708,-238],[743,-254],[789,-275],[837,-282],[877,-271]],2.2);
    const forecourtDrain=line([[358,112],[512,129],[659,122],[803,111],[979,45]],2);
    const railLead=line([[-80,-184],[62,-192],[218,-222],[340,-266],[405,-302]],9.5,2.5);
    const tramTrack={u0:327,u1:399,v:-289,z:-5};
    const stalls=[
      {u0:477,u1:621,v0:415,v1:446,z:-7.5,center:430,members:[510,547,581]},
      {u0:1167,u1:1261,v0:248,v1:292,z:-7.5,center:275,members:[1188,1224]},
    ];
    const stallsAccess=[
      line([[477,429,-7.5],[456,423,-7.5],[446,393,-7.5]],7.5,4),
      line([[616,430,-7.5],[628,416,-7.5],[632,376,-7.5]],8,4),
      line([[1167,271,-7.5],[1152,265,-7.5],[1139,240,-7.5]],8,4),
    ];

    const padBoxes=[
      [-96,98,438,577,-2.5,10],[338,614,447,579,-7.5,9],
      [636,908,428,560,-7.5,9],[934,1200,373,541,-7.5,10],
      [-134,-90,191,223,2.5,7],
      [273,429,-408,-274,-5,13],
      [432,458,-367,-339,-5,9],
      [-86,33,284,341,0,3.5],
      [438,596,-465,-419,0,8],
    ];
    const firstHotStoves=[[-63,235],[-72,255],[-54,273]];
    const dotPads=[[258,337,27,-2.5],[-24,231,35,2.5],...firstHotStoves.map(([u,v])=>[u,v,10,2.5])];

    // DMR 5G is reduced to a 16 m grid in the surveyed entrance axes, in half-units
    // above the 215.972 m Bpv threshold. The compressed site uses the same axes.
    const heights16m=[
      [33,31,30,28,27,29,28,27,16,3,0,3,-4,-4,-4,-7,-9,-7,-5,26,31,31,31,30,4,1,8,4,-11,-34,-7,-1,-7],
      [33,32,31,28,30,31,26,26,9,0,3,-1,-3,-2,-4,-5,-8,-6,13,10,31,30,28,26,16,12,3,-1,-3,-3,-6,-8,-7],
      [35,35,33,33,33,32,31,29,7,4,3,3,-2,0,-3,-6,-5,36,34,8,19,18,13,8,5,2,1,-3,-12,-14,-6,-6,-9],
      [37,36,35,33,33,33,32,30,1,3,4,2,3,-2,-2,-4,35,27,-1,-3,4,2,0,2,-1,1,-3,-9,-16,-15,-10,-10,-10],
      [37,35,34,30,32,33,33,28,3,3,6,12,10,0,0,9,7,8,3,2,-3,1,2,1,0,-7,-34,-20,-19,-16,-15,-9,-10],
      [36,34,35,35,36,35,32,4,5,11,14,14,13,5,4,-2,4,3,2,2,-1,0,-7,-7,-7,-22,-33,-28,-26,-25,-19,-16,-12],
      [38,38,37,37,36,34,13,7,31,22,14,14,12,12,6,5,3,2,2,2,1,0,-2,-14,-14,-22,-36,-31,-28,-26,-23,-20,-16],
      [38,38,38,37,35,20,9,31,30,23,15,13,12,8,2,2,2,2,2,1,0,-3,-2,-5,-13,-24,-32,-30,-28,-26,-25,-28,-21],
      [37,38,41,35,15,13,31,28,26,18,14,14,7,5,2,2,2,3,3,0,-3,-7,-8,-6,-8,-31,-30,-27,-26,-24,-27,-22,-24],
      [38,38,38,35,26,31,28,25,15,15,13,7,3,3,3,3,3,3,9,1,-1,-1,-7,-11,-15,-17,-20,-23,-22,-21,-23,-25,-25],
      [38,37,35,32,31,27,24,13,15,10,4,4,5,4,4,3,3,2,0,0,-1,-3,-12,-12,-16,-18,-23,-20,-22,-21,-23,-25,-26],
      [36,36,33,29,26,22,9,12,7,7,5,4,4,4,4,3,3,1,-2,0,2,-12,-10,-13,-15,-18,-18,-20,-21,-21,-22,-25,-28],
      [37,33,32,26,13,5,5,5,9,13,7,4,2,4,3,3,3,2,1,2,2,-12,-12,-13,-15,-17,-19,-20,-20,-22,-23,-24,-25],
      [38,34,26,18,7,4,4,5,4,5,4,3,4,4,4,3,2,1,1,-1,-12,-12,-12,-13,-14,-16,-18,-27,-20,-20,-20,-22,-24],
      [37,30,20,12,5,6,5,5,4,5,3,4,4,3,3,2,1,0,-2,-5,-10,-13,-12,-13,-16,-17,-17,-16,-17,-19,-21,-23,-21],
      [36,30,7,6,7,5,5,4,4,4,2,3,3,2,2,1,0,-1,-3,-5,-9,-12,-12,-15,-15,-16,-16,-17,-17,-20,-22,-20,-22],
      [31,29,8,7,6,4,4,4,4,3,3,2,1,1,0,0,-1,-2,-5,-7,-9,-11,-14,-14,-15,-16,-17,-17,-19,-21,-20,-22,-23],
      [31,29,10,6,5,4,4,3,3,2,1,0,-1,-1,-1,-2,-3,-5,-7,-8,-10,-13,-13,-14,-15,-16,-17,-18,-19,-22,-22,-23,-24],
      [31,29,6,4,4,3,3,2,3,2,1,-1,-2,-3,-3,-5,-6,-5,-7,-10,-12,-13,-13,-14,-15,-16,-17,-18,-20,-23,-24,-24,-25],
      [34,23,3,3,2,3,2,3,2,1,0,-2,-3,-4,-6,-7,-8,-9,-10,-15,-15,-14,-13,-13,-14,-15,-17,-18,-20,-22,-24,-25,-25],
      [20,2,2,2,2,2,2,2,1,0,-1,-2,-3,-5,-6,-7,-6,-10,-9,-14,-15,-13,-13,-13,-14,-15,-17,-18,-20,-22,-23,-24,-26],
      [41,2,2,2,2,2,1,1,0,-2,-2,-3,-4,-6,-6,-5,-7,-8,-10,-14,-15,-13,-13,-13,-14,-15,-16,-18,-20,-21,-22,-23,-26],
      [44,3,1,1,1,0,-1,-1,-1,-2,-2,-3,-6,-5,-5,-6,-7,-7,-8,-11,-15,-13,-12,-12,-13,-15,-16,-18,-19,-21,-22,-23,-25],
      [45,40,1,-1,1,-1,-2,-2,-2,-2,-3,-5,-1,-2,-3,-5,-6,-7,-7,-7,-11,-12,-11,-11,-12,-14,-16,-18,-19,-21,-22,-23,-25],
      [46,43,2,0,-2,-3,-2,-2,-1,-3,-2,5,5,4,1,-2,-5,-7,-7,-8,-9,-10,-11,-10,-12,-15,-17,-18,-19,-20,-22,-24,-26],
      [48,44,41,1,-2,-1,-1,-1,-1,2,9,14,14,10,5,1,-3,-7,-8,-8,-9,-10,-11,-11,-12,-17,-17,-17,-18,-19,-20,-25,-26],
      [47,45,42,14,-1,2,2,1,4,12,19,25,23,17,11,4,-1,-6,-8,-9,-10,-9,-10,-13,-14,-17,-15,-15,-16,-17,-21,-24,-26],
      [46,46,44,40,4,2,1,2,8,19,29,37,35,26,16,7,-1,-7,-8,-9,-9,-10,-11,-10,-15,-13,-7,-17,-16,-16,-20,-23,-25],
      [46,46,44,43,2,2,0,1,9,22,38,49,48,32,20,9,-1,-8,-9,-9,-10,-11,-12,-15,-16,-16,-15,-18,-18,-14,-18,-21,-24],
    ];
    function measured(u,v) {
      const x=clamp(((u>=76?(u-76)/8:(u-76)/.69)+272)/16,0,31.999);
      const left=Math.sign(v)*(Math.min(205,Math.abs(v))/7.3+Math.max(0,Math.abs(v)-205)/2.05);
      const y=clamp((left+224)/16,0,27.999);
      const ix=Math.floor(x),iy=Math.floor(y),dx=x-ix,dy=y-iy;
      return .5*mix(mix(heights16m[iy][ix],heights16m[iy][ix+1],dx),
        mix(heights16m[iy+1][ix],heights16m[iy+1][ix+1],dx),dy);
    }
    function safe(u,v) {
      return u>=52&&u<=956&&Math.abs(v)<=192;
    }
    function sample(u,v) {
      const d=Math.max(smooth(193,272,Math.abs(v)),smooth(956,1120,u),1-smooth(-155,-102,u));
      let z=clamp(measured(u,v),-19,20)*d;
      if(u>30&&u<1000&&v>190)z=Math.min(z,Math.max(0,(v-246)*.1));
      const grain=hash(Math.floor(u/5),Math.floor(v/5));
      let material=inYard(u,v)?(grain<.19?'slagRough':'slag'):(grain<.13?'soil':'hardstand');
      if(serviceYards.some(test=>test(u,v)))material=grain<.15?'yard':'service';
      if(inCover.some(test=>test(u,v))) {
        material=noise((u-v*.3)/28,v/17)+grain*.12<.58?'grass':'grassDry';
      }
      for(const [a,b,r,h] of dotPads) {
        const dst=Math.hypot(u-a,v-b);
        if(dst>=r+10)continue;
        z=mix(h,z,smooth(r,r+10,dst));
        if(dst<=r)material='foundation';
      }
      for(const [a,b,c,e,h,shoulder] of padBoxes) {
        const dst=Math.hypot(Math.max(a-u,0,u-b),Math.max(c-v,0,v-e));
        if(dst>=shoulder)continue;
        z=mix(h,z,smooth(0,shoulder,dst));
        if(dst===0)material=h===-5?'yard':'foundation';
      }
      const atU6=u6Distance(u,v);
      if(atU6<17) {
        z=mix(-5,z,smooth(0,17,atU6));
        if(atU6===0)material='u6Stone';
      }

      if(inPlaza(u,v)||safe(u,v))material=inInner(u,v)?'plaza':'plazaEdge';
      if(inApron(u,v)) {
        const x=u-46,y=v*.95+2,r=Math.hypot(x,y);
        const phase=mod(r,21.8),slice=Math.floor(r/21.8);
        const joints=mod(Math.atan2(y,x)*r+slice*11,23);
        material=phase<3.45||joints<1.6&&phase<10?'fanJoint':'apron';
      }
      if(forecourtDrain.at(u,v))material='lineStone';

      for(const trail of approach) {
        const p=trail.at(u,v);
        if(!p)continue;
        z=mix(p.z,z,smooth(trail.half,trail.half+trail.edge,p.d));
        if(p.d>trail.half)continue;
        if(trail===paths.u6||trail===paths.u6Service)material='u6Stone';
        else if(trail===paths.furnace&&p.z===0&&inInner(u,v)) {
          if(p.d>9.7&&u>214)material='lineStone';
        } else if(trail===paths.oldPaving)material=p.d>6.3?'walkwayEdge':'verge';
        else material=p.d>trail.half-2.5?'walkwayEdge':'walkway';
      }
      if(inU6(u,v)) {
        material=mod(1.08*u+.52*v,28)<2.7||mod(v-.48*u,14.4)<2.25?'u6Joint':'u6Stone';
        if(atU6===0)z=-5;
      }
      const strip=u6Strips.at(u,v);
      if(strip)material=strip.d>6.1?'u6Edge':mod(strip.along,14)<2.65?'u6Joint':'u6Stone';
      if(u6Verge.at(u,v)&&!paths.u6.at(u,v))material='u6Edge';

      const lead=railLead.at(u,v);
      if(lead) {
        if(Math.abs(lead.d-6.1)<1.82)material='rail';
        else if(mod(lead.along,10.5)<2.65)material='railTie';
        else if(lead.d<9.5)material='railBed';
      }
      if(tramTrack.u0<=u&&u<=tramTrack.u1&&Math.abs(v-tramTrack.v)<=9.5) {
        z=tramTrack.z;
        if(Math.abs(Math.abs(v-tramTrack.v)-6.4)<=1.55)material='rail';
        else material=mod(u-tramTrack.u0,10)<3.1?'railTie':'railBed';
      }

      const ruska=roads.ruska.at(u,v),vitkovicka=roads.vitkovicka.at(u,v);
      const road=ruska&&(!vitkovicka||ruska.d<vitkovicka.d)?ruska:vitkovicka;
      if(road) {
        z=mix(road.z,z,smooth(31,39.5,road.d));
        material='streetWalk';
        if(road.d>35)material='verge';
        else if(road.d>25.5&&road.d<28.2)material='curb';
        else if(road.d<=25.5) {
          const cross=ruska&&Math.abs(u-324)<7.5&&mod(v-366,8.7)<3.5;
          const junction=ruska&&vitkovicka&&Math.max(ruska.d,vitkovicka.d)<30;
          const dash=road.d<1.85&&mod(road.along,34)<12&&!junction;
          material=cross||dash?'roadPaint':'road';
        }
      }
      if(u>=-86&&u<=33&&v>=329&&v<344&&ruska&&ruska.d>26.5) {
        z=mix(0,z,smooth(339,344,v));
      }
      for(const access of stallsAccess) {
        const link=access.at(u,v);
        if(!link||road?.d<25.5)continue;
        z=mix(link.z,z,smooth(access.half,access.half+access.edge,link.d));
        if(link.d<=access.half)material='parking';
      }
      for(const slot of stalls) {
        if(u<slot.u0||u>slot.u1||v<slot.v0||v>slot.v1)continue;
        z=slot.z;
        const cross=slot.members.some(x=>Math.abs(u-x+15)<1.85)&&Math.abs(v-slot.center)<13.5;
        const endLine=Math.abs(v-slot.center-11)<1.55&&u>=slot.members[0]-15&&u<=slot.members.at(-1)+16;
        material=cross||endLine?'parkingPaint':'parking';
      }

      if(Math.hypot(u+14.7,v)<94.8) {
        z=0;
        if(!inApron(u,v))material='foundation';
      }
      if(u>=61&&u<=97&&Math.abs(v)<=14) {
        z=0;
        material=(u<70||u>85)&&mod(u,12.5)<2.4?'sillJoint':'sill';
      }
      if(safe(u,v))z=0;
      for(const pad of pipePads) {
        const dst=Math.hypot(u-pad.u,v-pad.v);
        if(dst>=17)continue;
        z=mix(pad.z,z,smooth(10,17,dst));
        if(dst<=9.6)material='footing';
      }
      return {z,material};
    }

    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,cell*Math.round(v/cell)];
    const nearPath=(u,v,margin=0)=>inPlaza(u,v)||safe(u,v)||
      [...approach,...Object.values(roads)].some(path=>path.at(u,v,margin));
    const shades=[.82,.89,.955,1,1.045,1.092];
    const terrain={
      base:'land',color:colors.hardstand,colors,shadeSteps:shades,walkableMaterials,sample,nearPath,
      paths,roads,pipePath,pipePads,pipeSupports,pipeRadius:5.2,tramTrack,stalls,
      elevation(u,v){return Math.round(sample(...snap(u,v)).z/cell)*cell;},
      features:[{shape:'area',level:0,material:'plaza',points:[[52,-192],[956,-192],[956,192],[52,192]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=480,width=2*half+1,area=width*width,origin=8;
        const grid={...createFieldTerrainGrid(),cell,half,width,area},palette={},names=[];
        for(const [name,color] of Object.entries(colors)) {
          const value=Number.parseInt(color.slice(1),16),rgb=[value>>>16,value>>>8&255,value&255];
          const swatches=shades.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const first=palette[name]=grid.ramp(...swatches);
          swatches.forEach((_,i)=>{names[first+i]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),faces=new Uint8Array(area),raw=new Float32Array(area);
        let highest=origin;
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell,{z,material}=sample(u,v);
          raw[i]=z;
          heights[i]=origin+Math.round(z/cell);
          highest=Math.max(highest,heights[i]);
          tops[i]=palette[material];
        }
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const i=row*width+col,z=raw[i],m=names[tops[i]];
          const du=((row+1<width?raw[i+width]:z)-(row?raw[i-width]:z))/(2*cell);
          const dv=((col?raw[i-1]:z)-(col+1<width?raw[i+1]:z))/(2*cell);
          const shade=clamp(Math.round((.55*du-.65*dv)*2.6),-2,2);
          tops[i]+=3+shade;
          const face=m==='grass'||m==='grassDry'?m:m==='foundation'||m==='u6Stone'?'footing':'slag';
          faces[i]=palette[face]+Math.max(1,2+shade);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        return {...baked,nearPath,isWater(){return false;},materialAt(u,v){
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        }};
      },
    };
    return {terrain,assets:[],props:[]};
  }

  function czechiaPipe(terrain) {
    const {pipePath:knots,pipePads,pipeRadius:radius}=terrain;
    const assets=[],props=[],centreline=[];
    const colors={
      pipe:['#503c33','#77513e','#a37051'],
      seam:['#493b34','#5b4538','#8f674f'],
      feeder:['#675446','#93745a','#b18a67'],
      footing:['#6f6759','#9b9080','#b3a894'],
      plate:['#483f35','#625241','#937458'],
      leg:['#483d33','#68513e','#907056'],
      brace:['#594537','#785840','#a57c5b'],
    };
    const heading=309;
    const slices=6;
    const welds=new Set([1,3,5,7,9,10]);
    const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);

    function routePoint(i,t) {
      const a=knots[Math.max(i-1,0)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)];
      return b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(-a[k]+3*x-3*c[k]+d[k]))));
    }
    for(let i=0;i<knots.length-1;i++)for(let j=0;j<slices;j++)centreline.push(routePoint(i,j/slices));
    centreline.push(knots.at(-1));

    function axes(i) {
      const a=centreline[Math.max(0,i-1)], b=centreline[Math.min(centreline.length-1,i+1)];
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;
      return [u,v,-v,u];
    }

    function model(label,u,v,z,lattice) {
      const parts=[];
      let r=1,h=1;
      const coord=([a,b,c])=>{
        r=Math.max(r,Math.hypot(a-u,b-v));
        h=Math.max(h,c-z);
        return [v-b,a-u,c-z];
      };
      const add=(type,values,material)=>{
        parts.push([type,...values.map(n=>Number(n.toFixed(3))),material].join(' '));
      };
      return {
        rod(a,b,radius,material){add('l',[...coord(a),...coord(b),radius],material);},
        box(u,v,z,du,dv,dz,material){add('b',[...coord([u,v,z]),dv,du,dz,0],material);},
        finish() {
          assets.push({label,parts,colors,bounds:{radius:Math.ceil(r)+8,height:Math.ceil(h)+8},surface:true,lattice});
          props.push({label,at:[[u,v,1,heading,null,1,z]]});
        },
      };
    }

    for(let i=0;i<knots.length-1;i++) {
      const begin=i*slices, end=(i+1)*slices;
      const head=centreline[begin],tail=centreline[end];
      const first=Math.max(0,begin-1),last=Math.min(centreline.length-1,end+1);
      const origin=lerp(head,tail,.5);
      const base=Math.floor(Math.min(...centreline.slice(first,last+1).map(p=>p[2]))-radius-2);
      const tube=model('cz-gas-pipe-'+(i+1),origin[0],origin[1],base,false);
      for(let j=first;j<last;j++)tube.rod(centreline[j],centreline[j+1],radius,'pipe');
      for(let j=first;j<last;j++) {
        const feeder=k=>{
          const [u,v,z]=centreline[k],[,,nu,nv]=axes(k);
          return [u+nu*2.75,v+nv*2.75,z+4.25];
        };
        tube.rod(feeder(j),feeder(j+1),1.1,'feeder');
      }
      if(welds.has(i)) {
        const [du,dv]=axes(begin);
        tube.rod([head[0]-du*.8,head[1]-dv*.8,head[2]],
          [head[0]+du*.85,head[1]+dv*.85,head[2]],radius+.26,'seam');
      }
      tube.finish();
    }

    for(const [n,{index,u,v,z}] of pipePads.entries()) {
      const level=knots[index][2],top=level-radius+.25;
      const [a,b,c,d]=axes(index*slices);
      const point=(along,across,h)=>[u+a*along+c*across,v+b*along+d*across,h];
      const stand=model('cz-gas-foot-'+(n+1),u,v,z,true);
      stand.box(u,v,z+.65,5.7,5.7,.65,'footing');
      for(const side of [-1,1]) {
        for(const end of [-1,1]) {
          const foot=point(end*3.25,side*4.7,z+1.28);
          const neck=point(end*2.45,side*2.2,top);
          stand.box(foot[0],foot[1],z+1.62,1.45,1.45,.34,'plate');
          stand.rod(foot,neck,1.38,'leg');
        }
        stand.rod(point(-3.1,side*4.5,z+3.5),point(2.55,side*2.4,top-2.5),.82,'brace');
        stand.rod(point(3.1,side*4.5,z+3.5),point(-2.55,side*2.4,top-2.5),.82,'leg');
        stand.rod(point(-2.5,side*2.23,top-.7),point(2.5,side*2.23,top-.7),1.2,'plate');
      }
      stand.rod(point(0,-3.5,top-.48),point(0,3.5,top-.48),1.36,'plate');
      stand.finish();
    }
    return {assets,props,centreline};
  }

  function czechiaScenery(terrain) {
    const assets=[],props=[];
    const colors={
      brick:["#80503d","#a7664b","#ba7e61"],brickDark:["#634538","#815846","#9e6d54"],
      concrete:["#77746a","#999589","#b7b1a0"],sill:["#8b877a","#aaa696","#c7bfaa"],
      roof:["#3a4444","#505c5e","#687274"],roofLit:["#495455","#647071","#7a8684"],
      glass:["#4c6266","#718e92","#95aaa7"],glassPale:["#6a8080","#8fa4a1","#afbdb3"],
      iron:["#394245","#4d595a","#657471"],recess:["#303638","#404c4d","#53605d"],
      frameDark:["#4f443b","#6f594a","#89715c"],frameRust:["#664c3c","#886649","#a98766"],
      shelf:["#604d3f","#7d664f","#9a8166"],rust:["#74513f","#9c674b","#b98666"],
      hot:["#5c4a3e","#795d4b","#98745a"],heated:["#927060","#af8b72","#c7a78a"],
      coal:["#463e37","#605143","#7f6b56"],pipe:["#65716b","#849088","#a0a79b"],
      galvanized:["#7e8881","#9da59b","#b9bdb0"],handrail:["#8e7b5f","#b19d7b","#cbbc9a"],
      waterRust:["#765440","#966b51","#b48664"],tram:["#805342","#a7694e","#c78962"],
      buff:["#9a8c73","#b8aa8f","#d4c5a6"],ties:["#5e5146","#7b6b58","#98846d"],
    };

    function stamp(name,u,v,reach,top,draw,{unit=1.62,angle=309,lattice=false,surface=false}={}) {
      const parts=[];
      const coords=(x,y,z)=>[-y/unit,x/unit,z/unit];
      function append(type,args,material) {
        parts.push(`${type} ${args.map(value=>Number(value.toFixed(3))).join(' ')} ${material}`);
      }
      function box(a,b,c,d,z,h,material) {
        if(b<=a||d<=c||h<=z)return;
        append('b',[...coords((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/(2*unit),(b-a)/(2*unit),(h-z)/(2*unit),0],material);
      }
      function rod(a,b,radius,material) {
        append('l',[...coords(...a),...coords(...b),radius/unit],material);
      }
      function tube(x,y,z,h,low,high,material) {
        append('t',[...coords(x,y,z),(h-z)/unit,low/unit,high/unit,1],material);
      }
      function layers(x,y,levels) {
        for(let i=1;i<levels.length;i++) {
          const [z,low]=levels[i-1],[h,high,material]=levels[i];
          tube(x,y,z,h,low,high,material);
        }
      }
      draw({box,rod,tube,layers});
      const label=`cz-${name}`;
      assets.push({label,parts,colors,lattice,surface,bounds:{radius:Math.ceil(reach/unit)+3,height:Math.ceil(top/unit)+3}});
      props.push({label,at:[[u,v,unit,angle,null,1,terrain.elevation(u,v)]]});
    }

    stamp('u6',801.5,-377.5,93,63,({box,rod})=>{
      const front=-71.05,back=71.05,flank=50.05;
      const crown=t=>Math.abs(t)<=33?58-Math.abs(t)*6/33:52-(Math.abs(t)-33)*10/17;
      box(-71,71,-50,50,0,7.8,'concrete');
      box(-71,71,-50,50,7.5,42.25,'brick');
      // The roofs are contiguous, with a slightly shallower upper pitch and a narrow roof monitor.
      for(let i=-25;i<25;i++) {
        const a=i*2,b=a+2,top=crown((a+b)/2);
        box(-72.8,72.8,a-.16,b+.16,41.4,top+.62,i<0?'roofLit':'roof');
        for(const q of [front,back])box(q-.64,q+.64,a,b,41.2,top-.28,'brick');
      }
      for(const t of [-51,51])rod([-73,t,41.64],[73,t,41.64],.93,'iron');
      box(-53.85,55.05,-8.55,8.55,56.2,60.96,'roofLit');
      box(-53.3,54.5,7.85,9.24,57.6,60.32,'iron');
      for(const q of [-42,-21,0,21,42])box(q-.57,q+.57,8.11,9.38,57.8,60.43,'galvanized');
      box(-54.4,55.6,-9.2,9.2,60.55,62.03,'roof');

      // Deep red piers and one masonry transom divide the six panes into three bays on the short end.
      const glazed=(a,b,z,h,material,lip=2.38)=>box(front-lip,front+.41,a,b,z,h,material);
      for(const [a,b,peak] of [[-44,-17,44.8],[-13,13,52.4],[17,44,44.8]]) {
        const topAt=t=>peak-(peak>50?Math.abs(t)*.116:Math.abs(t)>18?(Math.abs(t)-18)*.30:0);
        for(let t=a;t<b;t+=3.1)glazed(t,Math.min(t+3.27,b),13.58,topAt(t+1.55),'glass');
        const mid=(a+b)/2;
        glazed(a+.3,b-.3,31.6,36.2,'glassPale',2.6);
        for(const t of [a+.38,mid-(b-a)*.173,mid+(b-a)*.173,b-.4])
          glazed(t-.67,t+.67,13.58,topAt(t)-.32,'iron',2.73);
        for(const h of [19.35,25.65,38.25])glazed(a,b,h-.64,h+.64,'iron',2.77);
        glazed(a-.49,b+.49,29.05,31.5,'brick',2.82);
      }
      for(const t of [-48,-15,15,48])glazed(t-1.36,t+1.36,9.65,crown(t)-1.6,'brick',2.93);
      glazed(-50.22,50.22,10.37,11.94,'sill',2.81);
      for(const [a,b] of [[-31,-9],[-6,6],[8,23],[29,44]]) {
        glazed(a,b,1.11,8.35,'recess');
        for(const t of [a+.22,b-.22])glazed(t-.49,t+.49,.92,8.64,'concrete',2.73);
      }
      glazed(10,19.95,1.0,7.77,'glass',2.59);
      glazed(14.36,15.62,.78,8.28,'iron',2.89);
      box(front-5.89,front+.48,5.35,24.62,0,.87,'sill');

      // The flank remains brick between tall steel-framed windows.
      for(const sign of [-1,1]) {
        const outside=sign*flank;
        const panel=(a,b,z,h,material,depth=1.02)=>{
          const d=outside+sign*depth;
          box(a,b,Math.min(outside-sign*.25,d),Math.max(outside-sign*.25,d),z,h,material);
        };
        for(const [a,b] of [[-65,-43],[-36,-13],[-6,17],[24,43],[50,65]]) {
          panel(a-.52,b+.52,10,39,'brickDark');
          panel(a+.44,b-.44,10.95,38.28,'glass',1.41);
          panel(a+.44,b-.44,27.77,37.7,'glassPale',1.48);
          for(const i of [.32,.67]) {
            const u=a+(b-a)*i;
            panel(u-.57,u+.57,10.55,38.23,'iron',1.57);
          }
          panel(a+.15,b-.15,23.2,24.42,'iron',1.61);
          panel(a-.64,b+.64,8.67,10.18,'sill',1.51);
        }
      }
    },{angle:250});

    stamp('water-tower',258,337,19,75,({box,layers,tube})=>{
      // The smooth neck meets the tank through an outward-sloping concrete shoulder.
      layers(0,0,[[0,11.8],[1.65,11.8,'concrete'],[4,8.0,'concrete'],[32.7,6.54,'concrete'],
        [37.1,7.45,'concrete'],[46.7,13.3,'concrete'],[50.15,15.05,'sill'],
        [52.0,15.4,'waterRust'],[67.2,15.4,'waterRust'],[68.7,15.65,'iron'],[70.28,13.2,'roof']]);
      for(const z of [53.2,59.25,65.6])tube(0,0,z,z+1.12,15.59,15.59,'hot');
      tube(0,0,70.02,71.4,5.62,5.62,'galvanized');
      box(-4.9,4.8,6.3,8.15,.95,9.85,'recess');
      box(-6.05,5.95,6.54,8.01,9.3,10.32,'concrete');
      box(-5.45,5.45,7.4,10.35,0,1.18,'concrete');
    });

    function steelCage({box,rod},halfU,halfV,high,levels,steel) {
      const corners=[[-halfU,-halfV],[halfU,-halfV],[halfU,halfV],[-halfU,halfV]];
      const point=([u,v],h)=>[u*(1-.16*h/high),v*(1-.13*h/high),h];
      for(const [i,p] of corners.entries()) {
        box(p[0]-4,p[0]+4,p[1]-3.9,p[1]+3.9,0,2.5,'concrete');
        rod(point(p,1.7),point(p,high),2.39,steel);
        const b=corners[(i+1)%corners.length];
        for(const h of levels)rod(point(p,h),point(b,h),1.53,'shelf');
        rod(point(p,5.2),point(b,levels[1]),1.15,'frameDark');
        if(i%2)rod(point(b,5.2),point(p,levels[1]),1.09,'frameDark');
        rod(point(b,levels[1]+1.5),point(p,high-2.3),1.12,steel);
      }
    }

    stamp('furnace-one',-24,231,42,81,model=>{
      const {box,rod,tube,layers}=model;
      layers(0,0,[[0,12.65],[3.1,12.65,'concrete'],[8,10.7,'coal'],[22.4,15.4,'hot'],
        [34.9,15.5,'rust'],[49.5,11.8,'hot'],[68.25,8.6,'hot'],[72.55,10.05,'frameRust'],[74.1,6.56,'coal']]);
      for(const z of [12.1,30.8,45.2])tube(0,0,z,z+1.18,z===30.8?16:12.7,z===30.8?16:12.7,'frameDark');
      steelCage(model,24,21,78.1,[18.5,39.5,61.5,78.1],'frameRust');
      for(const [radius,z] of [[21,18.2],[19,39.5],[16.5,61],[21.5,76.92]]) {
        box(-radius,radius,-radius*.81,radius*.81,z-.62,z+.36,'shelf');
      }
      for(const dv of [-5.2,5.2]) {
        rod([-23,21+dv,2.3],[-2.4,7.3+dv,51.5],1.63,'galvanized');
        rod([-23,21+dv,3.28],[-2.4,7.3+dv,51.6],.75,'iron');
      }
      box(-27.35,-20.65,17.25,27.3,0,2.64,'concrete');
    },{lattice:true});

    stamp('bolt-tower',-24,231,24,106,({rod,layers,tube})=>{
      const u=2.55,v=-3.2;
      layers(u,v,[[76.5,11.42],[79,11.42,'iron'],[101.03,10.2,'glassPale'],[102.4,11.55,'galvanized'],
        [103.94,11.55,'roof'],[104.65,10.65,'roofLit']]);
      for(const z of [83.75,91.78,98.03])tube(u,v,z,z+1.22,11.11,11.11,'iron');
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4,x=u+10.57*Math.cos(a),y=v+10.57*Math.sin(a);
        rod([x,y,79.1],[x,y,102.57],.72,i%2?'galvanized':'iron');
      }
      const path=[];
      for(let i=0;i<=16;i++) {
        const a=-.78+i*Math.PI/8;
        path.push([u+14.42*Math.cos(a),v+14.42*Math.sin(a),79.1+1.33*i]);
      }
      for(let i=1;i<path.length;i++) {
        const a=path[i-1],b=path[i];
        rod(a,b,1.18,'handrail');
        if(i%4===1)rod([a[0],a[1],a[2]+.87],[a[0],a[1],103.94],.69,'galvanized');
      }
    },{lattice:true});

    function stove(name,u,v,h,r,pigment) {
      stamp(name,u,v,r+1.5,h+2,({layers,tube})=>{
        layers(0,0,[[0,r*.91],[1.8,r*.91,'concrete'],[3.25,r,'coal'],[h-6.5,r,pigment],
          [h-3.4,r*.91,pigment],[h-.75,r*.50,'hot'],[h,0,'roofLit']]);
        for(const z of [5.75,h*.52,h-8.8])tube(0,0,z,z+1.02,r+.28,r+.28,'frameDark');
        tube(0,0,h-1.15,h+1.33,r*.22,r*.22,'pipe');
      });
    }

    for(const [i,[u,v,h,r]] of [[-63,235,43,7.35],[-72,255,48,7.6],[-54,273,44,7.35]].entries())
      stove(`furnace-one-stove-${i+1}`,u,v,h,r,i===1?'heated':'hot');

    stamp('furnace-control-house',-112,207,28,16,({box})=>{
      box(-19,19,-13,13,0,1.77,'concrete');
      box(-18.67,18.67,-12.67,12.67,1.43,12.9,'brickDark');
      box(-19.8,19.8,-13.75,13.75,12.57,14.65,'concrete');
      box(17.8,19.41,-10.35,1.9,5.4,10.85,'glassPale');
      for(const v of [-9.9,-4.8,.42])box(18.7,20.03,v-.48,v+.48,5.23,11,'iron');
      box(18.36,20.42,2.82,9.28,.77,8.97,'recess');
      box(19.03,23.92,.54,7.85,0,.84,'concrete');
    });

    function furnace(name,u,v,halfU,halfV,high,pigment,steel) {
      stamp(name,u,v,Math.hypot(halfU,halfV)+7,high+9,model=>{
        const {layers,tube,rod,box}=model;
        layers(0,0,[[0,10.6],[2.45,10.6,'concrete'],[11.4,11.1,'frameDark'],[23.25,14.95,pigment],
          [31.25,14.25,pigment],[43.7,10.45,pigment],[high-5,8.42,'hot'],[high-2,10.58,steel],[high,8.06,'coal']]);
        for(const z of [12.6,22.4,34.6])tube(0,0,z,z+1.35,z===22.4?14.95:12.15,z===22.4?14.95:12.15,steel);
        steelCage(model,halfU,halfV,high,[14.5,31.2,high-10,high],steel);
        box(-halfU+3,halfU-3,-halfV+2,halfV-2,high-.75,high+.6,'shelf');
        rod([5,-2,high],[7,-7,high+5.1],3.15,'pipe');
        rod([7,-7,high+5.1],[14.2,-12.15,high+5.1],3.15,'pipe');
        rod([14.2,-12.15,high+5.1],[19,-16,high-1.5],3.05,'pipe');
      },{lattice:true});
    }
    furnace('furnace-four',302,-318,21.2,21.2,56.2,'coal','frameDark');
    furnace('furnace-six',401,-379,17.25,17.2,58.3,'rust','frameRust');

    for(const [i,[u,v,h,r]] of [[311,-347,38,7.9],[290,-353,42,8.0],[338,-314,35,8.13],[357,-321,37,8.1],[375,-329,33,7.65]].entries())
      stove(`furnace-four-stove-${i+1}`,u,v,h,r,i<3?'heated':'rust');

    stamp('furnace-four-chimney',322,-365,7.5,66,({layers,tube})=>{
      layers(0,0,[[0,5.25],[3.4,5.25,'concrete'],[14.5,4.38,'frameRust'],[63.3,3.32,'hot'],
        [65.02,3.9,'frameDark'],[65.75,3.85,'coal']]);
      tube(0,0,65.12,66.02,2.28,2.28,'recess');
    });

    stamp('furnace-six-incline',450,-359,46,55,({box,rod})=>{
      box(-4.9,5.1,-5.2,5.15,0,2.18,'concrete');
      for(const side of [-3.9,3.9]) {
        const low=[-.82,side,2.38],mid=[-18.55,-6.32+side,24.5],high=[-37.37,-12.78+side,50.2];
        rod(low,mid,2.02,'frameRust');
        rod(mid,high,2.06,'frameRust');
        rod([low[0],low[1],low[2]+3.5],[mid[0],mid[1],mid[2]+3.5],.91,'heated');
        rod([mid[0],mid[1],mid[2]+3.5],[high[0],high[1],high[2]+3.5],.91,'heated');
      }
      rod([-.83,0,3.4],[-18.55,-6.32,25.44],2.74,'shelf');
      rod([-18.55,-6.32,25.44],[-37.37,-12.78,51.28],2.66,'shelf');
    },{lattice:true});

    stamp('casting-hall',365,-360.5,44,23,({box,rod})=>{
      box(-39,39,-13.5,13.5,0,1.42,'concrete');
      box(-39,39,-13.5,13.5,1.1,12.25,'brickDark');
      for(let i=0;i<7;i++) {
        const t=i/7,z=12.1+9.1*t,left=-13.5+17.45*t,right=13.5-9.55*t;
        box(-40.22,40.22,left,3.95,z-.37,z+1.74,'roofLit');
        box(-40.22,40.22,3.95,right,z-.37,z+1.74,'roof');
      }
      rod([-40.6,3.95,21.2],[40.6,3.95,21.2],.69,'iron');
      for(const u of [-29,-10,10,29]) {
        box(u-6.8,u+6.8,13.37,14.4,1.49,9.81,'recess');
        box(u-6.34,u+6.35,13.89,14.58,7.7,9.12,'glass');
        box(u-7.34,u-6.20,13.48,14.64,1.19,10.2,'brick');
        box(u+6.18,u+7.32,13.48,14.61,1.19,10.2,'brick');
      }
    });

    stamp('exhibition-rails',363,-289,39,2,({box})=>{
      for(let u=-32;u<=32;u+=8)box(u-1.04,u+1.04,-7.64,7.64,0,.6,'ties');
      for(const v of [-5.85,5.85])box(-36,36,v-.68,v+.68,.23,1.01,'galvanized');
    },{surface:true});
    stamp('exhibition-car',363,-289,32,14,({box,tube})=>{
      for(const u of [-17,16.4])for(const v of [-5.55,5.55])tube(u,v,.48,3.66,1.84,1.83,'recess');
      box(-28.2,28.2,-7.15,7.15,2.15,11.73,'tram');
      box(-28.75,28.75,-7.28,7.28,2.65,3.6,'frameDark');
      box(-29.1,29.1,-7.64,7.64,11.4,12.62,'buff');
      box(-27.5,27.5,-6.8,6.8,12.21,13.43,'roofLit');
      for(const v of [-7.3,7.3]) {
        for(let i=0;i<6;i++) {
          const u=-24.3+i*8.25;
          box(u,u+5.74,v-.44,v+.44,6.45,10.6,'glass');
        }
        box(-28.2,28.2,v-.36,v+.36,5.44,6.31,'buff');
      }
      for(const u of [-28.25,28.25])box(u-.43,u+.43,-4.9,4.9,6.45,10.66,'recess');
    });

    return {assets,props};
  }

  function czechiaStreet() {
    const assets=[], props=[];
    const colors={
      brick:["#685147","#906f5b","#aa8872"],
      darkBrick:["#5a4543","#765a4d","#986d57"],
      stone:["#67645a","#89867a","#aba492"],
      roof:["#424649","#5b5f60","#757775"],
      roofDark:["#373c3f","#4a5051","#696c68"],
      roofRust:["#564347","#765354","#976c68"],
      zinc:["#747975","#92978d","#b0ae9e"],
      glass:["#404d53","#58686e","#819092"],
      iron:["#4e5355","#656969","#8c8b80"],
      door:["#3f413d","#595d54","#808174"],
      car:["#515b61","#738789","#a2afa9"],
      carWarm:["#695653","#927370","#b39686"],
      carLight:["#777a76","#acafa0","#d5d2bf"],
      trunk:["#55483b","#74604b","#89745a"],
      leaf:["#455138","#657349","#838e5b"],
      leafLight:["#596342","#788452","#9da77c"],
      light:["#a29878","#c0b192","#daccac"],
    };
    function add(label,parts,at,bounds) {
      assets.push({label,parts,colors,bounds});
      props.push({label,at});
    }
    const layouts=[
      {area:[-86,88,449,568],height:16,pitch:5,wall:"brick",roof:"roof",form:"small"},
      {area:[348,604,458,568],height:35,pitch:12,wall:"darkBrick",roof:"roofDark",form:"lantern"},
      {area:[646,898,439,549],height:22,pitch:7,wall:"brick",roof:"roof",form:"joined"},
      {area:[944,1190,383,530],height:29,pitch:8,wall:"darkBrick",roof:"roofRust",form:"wing"},
    ];
    for(const [index,{area:[a,b,c,d],height,pitch,wall,roof,form}] of layouts.entries()) {
      const u=(a+b)/2,v=(c+d)/2,size=2.25;
      const x=(d-c)/(2*size),y=(b-a)/(2*size),z=height/size,h=pitch/size;
      const parts=[];
      const box=(x,y,z,rx,ry,rz,color)=>parts.push(
        `b ${x} ${y} ${z} ${rx} ${ry} ${rz} 0 ${color}`,
      );
      function shed(x0,x1,y0,y1,wallHeight,roofRise,sheet) {
        const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
        box(cx,cy,.5,rx+.26,ry+.28,.51,"stone");
        box(cx,cy,wallHeight/2,rx,ry,wallHeight/2,wall);
        box(cx,cy,wallHeight-.26,rx+.61,ry+.65,.78,sheet);
        const lifts=Math.ceil(roofRise);
        for(let i=1;i<=lifts;i++) {
          box(cx,cy,wallHeight+i-.16,rx*(1-.9*i/lifts),ry+.2,.65,sheet);
        }
        return [cx,cy,rx,ry];
      }
      if(form==="lantern") {
        const [cx]=shed(-x*.53,x,-y,y,z,h,roof);
        shed(-x,-x*.5,-y+7,y*.56,z*.46,1.1,"roofRust");
        for(const [start,end] of [[-y+7,-9],[3,y-8]]) {
          const long=(end-start)/2,mid=(end+start)/2;
          box(cx,mid,z+h-.3,2.9,long,1.06,"zinc");
          box(cx-1.65,mid,z+h+.28,.48,long-.55,.57,"glass");
        }
        for(let oy=-y+8;oy<y*.56-3;oy+=11) {
          box(-x-.03,oy,z*.29,.47,2.75,1.8,"door");
          box(-x-.58,oy,z*.29,.26,.44,1.8,"iron");
        }
        for(let oy=-y+9;oy<y-5;oy+=10)box(-x*.53-.09,oy,z*.75,.53,2.8,1.55,"glass");
      } else if(form==="joined") {
        shed(-x,x,-y,-5,z*.73,1.35,"roof");
        shed(-x*.72,x,-8,y*.24,z,2.75,"roofDark");
        shed(-x,x,y*.18,y,z*.83,1.8,"roof");
        for(let oy=-y+9;oy<y-2;oy+=11) {
          const a=oy< -8||oy>y*.22?-x:-x*.72;
          const band=oy< -8?z*.54:oy>y*.22?z*.61:z*.68;
          box(a-.05,oy,band,.57,2.42,1.6,"glass");
          box(a-.65,oy,band,.26,.42,1.6,"iron");
        }
        for(const oy of [-y*.7,-y*.38,0,y*.37,y*.7]) {
          box(2,oy,z*.74,8.6,.53,.72,"zinc");
        }
      } else if(form==="wing") {
        const [cx]=shed(-x*.95,x*.42,-y,y,z,h,roof);
        shed(x*.41,x,-y+12,y-4,z*.62,2.35,"roofDark");
        shed(-x,-x*.72,1,y,z*.52,1.05,"roofDark");
        for(const offset of [-x*.59,cx,cx+4.4]) {
          box(offset,0,z+h-.3,1.01,y-7,.61,"iron");
        }
        for(let oy=-y+10;oy<y-4;oy+=14) {
          box(-x*.95-.08,oy,z*.72,.53,3.35,1.95,"glass");
          box(-x*.95-.67,oy,z*.72,.24,.41,1.99,"iron");
        }
      } else {
        shed(-x,x,-y,y,z,h,roof);
        for(let oy=-y+7;oy<y-3;oy+=13)box(-x-.08,oy,z*.54,.56,2.55,1.93,"glass");
      }
      for(const xx of (form==="lantern"?[-10,12]:[-2])) {
        box(xx,y+.06,2.9,3.34,.53,2.8,"door");
        box(xx,y+.5,5.64,4.0,.55,.58,"stone");
        for(const z0 of [1.61,2.84,4.11])box(xx,y+.63,z0,2.98,.32,.34,"iron");
      }
      add(`cz-ruska-workshop-${index+1}`,parts,[[u,v,size,czechiaHeading]],{
        radius:Math.ceil(Math.max(x,y)+2),height:Math.ceil(z+h+4),
      });
    }
    add("cz-plant-service-west",[
      "b 0 0 .64 11.50 24.95 .64 0 stone",
      "b 0 0 3.83 11.42 24.92 3.83 0 darkBrick",
      "b 0 0 7.64 11.64 25.06 .72 0 roofDark",
      "b 0 0 8.85 8.56 25.02 .64 0 roofDark",
      "b 0 0 9.78 3.1 25 .53 0 roof",
      "b -11.52 -11.7 3.47 .51 4.7 2.1 0 glass",
      "b -11.58 1.33 2.51 .52 4.15 2.52 0 door",
      "b -11.61 13.7 3.47 .55 3.63 2.1 0 glass",
      "b 7.75 10.35 10.68 1.55 1.97 3.4 0 brick",
    ],[[-26.5,311.5,2.25,czechiaHeading]],{radius:28,height:16});
    add("cz-plant-service-north",[
      "b 0 0 .54 8.45 33.33 .55 0 stone",
      "b 0 -3.9 3.68 8.25 29.19 3.68 0 brick",
      "b 0 -3.9 7.3 8.71 29.55 .68 0 roofRust",
      "b 0 -3.9 8.27 6.1 29.23 .52 0 roofRust",
      "b 0 -3.9 9.19 2.7 29.04 .5 0 roof",
      "b -1.5 26.65 2.5 6.75 6.62 2.49 0 darkBrick",
      "b -1.5 26.65 5.31 7.12 6.8 .52 0 roof",
      "b -8.38 -24.4 3.75 .59 4.4 1.69 0 glass",
      "b -8.38 -3.7 3.22 .57 5.6 2.09 0 glass",
      "b -8.38 14.0 3.10 .56 5.21 1.78 0 glass",
    ],[[517,-442,2.25,czechiaHeading]],{radius:36,height:13});
    add("cz-ruska-lamp",[
      "b 0 0 .47 1.2 1.2 .56 0 stone",
      "l 0 0 0 0 0 10.9 .51 iron",
      "l 0 0 10.72 .62 1.8 10.91 .46 iron",
      "b .64 2.08 10.81 .61 1.05 .39 0 light",
    ],[[179,302,1.85],[379,347,1.9],[597,337,1.9],[834,331,1.86],
      [1034,283,1.87],[650,-258,1.86],[908,-254,1.82]],{radius:4,height:13});
    add("cz-ruska-post",[
      "b 0 0 .3 1.4 1.4 .36 0 stone",
      "b 0 0 1.66 .57 .55 1.31 0 iron",
    ],[[279,291,1.9],[467,308,1.8],[788,293,1.9],[837,286,1.85],[928,268,1.9]],{
      radius:3,height:5,
    });
    add("cz-gong-wayfinding",[
      "b -2.75 0 2.55 .45 .56 2.55 0 iron",
      "b 2.75 0 2.55 .45 .56 2.55 0 iron",
      "b 0 .02 6.25 3.48 .68 2.31 0 stone",
      "b 0 .67 6.53 2.73 .13 1.65 0 glass",
      "b -1.1 .77 7.37 1.14 .15 .29 0 light",
      "b .4 .76 6.05 1.61 .17 .20 0 zinc",
    ],[[150,222,1.36,czechiaHeading+14],[632,-246,1.24,czechiaHeading-18]],{radius:5,height:11});
    add("cz-gong-bench",[
      "b -3.2 0 .69 .55 1.21 .69 0 iron",
      "b 3.2 0 .69 .55 1.21 .69 0 iron",
      "b 0 0 1.64 4.52 1.31 .43 0 brick",
      "b 0 -1.07 2.97 4.5 .37 .55 0 brick",
    ],[[169,230,1.64,czechiaHeading+3],[182,238,1.62,czechiaHeading+3],
      [651,-241,1.63,czechiaHeading+18],[671,-257,1.63,czechiaHeading+18]],{radius:6,height:5});
    for(const [material,positions] of [
      ["car",[[510,430],[1188,275]]],["carWarm",[[547,429]]],["carLight",[[581,430],[1224,264]]],
    ]) {
      add(`cz-ruska-${material}`,[
        `b 0 0 1.65 2.65 6.75 1.34 .85 ${material}`,
        "b 0 -.42 2.91 2.04 2.89 1.23 .55 glass",
        `b 0 -.46 3.97 1.95 2.3 .49 .3 ${material}`,
        "b 0 6.71 1.35 2.03 .42 .43 .17 stone",
      ],positions.map(([u,v])=>[u,v,1.74,czechiaHeading+8]),{radius:8,height:7});
    }
    add("cz-dov-tree",[
      "l 0 0 0 .36 -.12 7.2 .71 trunk",
      "e -.9 .7 7.45 3.78 4.11 3.4 leaf",
      "e 1.37 -.9 7.88 3.2 3.75 3.49 leaf",
      "e .21 .26 9.2 3.8 3.6 3.35 leafLight",
    ],[[-100,187,1.45],[-78,184,1.72],[-58,208,1.78],[-83,215,1.62],[-124,203,1.38],
      [604,-446,1.65],[628,-432,1.73],[611,-408,1.56]],{radius:8,height:15});
    return {assets,props};
  }

  const gong=czechiaGong();
  const land=czechiaTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:17,key:"czechia",place:"チェコ",name:"ドルニー・ヴィートコヴィツェ",
    site:"モラヴィア・スレスコ州オストラヴァ、ドルニー・ヴィートコヴィツェ旧製鉄所",
    landmark:"旧ガスホルダーを転用した多目的ホールGong",
    description:"銀灰色の円筒を鉄骨が囲むGongのガラス戸が、扇目地を敷いた広場へ開く。使われなくなったガス管が支柱の上を曲がり、給水塔と、赤煉瓦の旧第6動力施設U6の間を通る。奥には高炉と熱風炉が残り、ルスカー通りは長い工場の屋根に沿う。2024年の公開時の姿をもとに、広場を広げてならし、高炉までの距離を縮めた。",
    sources:[
      ["運営者・Gongのガスホルダーと地上階の公開施設","https://www.dolnivitkovice.cz/gong/popis"],
      ["AP atelier・円筒、ガス管と主玄関の設計写真","https://www.apatelier.cz/projekty/konverze-plynojemu-v-narodni-kulturni-pamatce-v-do"],
      ["政府の事業資料・旧製鉄所の敷地図","https://irop.gov.cz/getmedia/7c9690c5-77ab-4e43-9fec-d79085b89664/mapa_DOV_2020.PDF.aspx?ext=.pdf#page=1"],
      ["2024年の広場利用条件・Gongの主玄関とU6の間の広場","https://smlouvy.gov.cz/smlouva/soubor/37031716/sml.450-2024reg.pdf#page=7"],
      ["Fránek Architects・旧第6動力施設U6の妻面と鉄枠窓","https://www.franekarchitects.com/cs/vi-energeticka-ustredna-vitkovice?Project_page=3"],
      ["国立産業博物館・第4、第6高炉と熱風炉","https://museum-plus.cz/virtualni-muzeum/online-vystavy/vystavba-vysoke-pece-c-4-a-c-6-v-dnesnich-dolnich-vitkovicich"],
      ["チェコ測量局・正射画像と数値地形データ","https://ags.cuzk.gov.cz/opendata/"],
    ],
    terrain,fort:gong.parts,fortScale:gong.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const pipe=czechiaPipe(terrain);
      const layers=[land,pipe,czechiaScenery(terrain),czechiaStreet()];
      const {frame,paint,models}=czechiaFrames(renderer,sceneryFrame,layers.flatMap(layer=>layer.assets));
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??czechiaHeading,item.surface);
      for(const {props} of layers)for(const prop of props) {
        for(const [u,v,size,angle=prop.angle??czechiaHeading,motion=prop.motion,stretch,z] of prop.at) {
          baseZ=z;
          scene.place(prop.label,u,v,size,angle,motion,stretch);
        }
      }
      baseZ=undefined;
      const stamp=czechiaGongStamp(renderer,art.camera,gong,paint,frame,pipe.props,ground);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        paint(ctx,picture,project) {
          scene.paint(ctx,picture,project);
          stamp.prepare(picture,project);
        },
        drawEnemyFort:stamp.drawEnemyFort,
      };
    },
  });

})();
