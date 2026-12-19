"use strict";

(() => {

  const kernaveHeading = 309;

  function kernaveGate() {
    const u=57, v=0, sill=76, unit=1.23;
    const parts=[];
    const point=(a,b,z)=>[(v-b)/unit,(a-u)/unit,z/unit];
    function add(type,values,material) {
      parts.push(`${type} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      add("b",[...point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l",[...point(...a),...point(...b),radius/unit],material);
    }
    const colors={
      post:["#69543d","#947857","#c3a67f"],
      cutWood:["#876c4b","#aa8962","#d1b487"],
      lintel:["#4f4335","#78644d","#a88d6a"],
      grain:["#493d31","#72604b","#a3896a"],
      underside:["#514a40","#6c6053","#8c7d67"],
      splitBoard:["#686a61","#878b80","#a6a79a"],
      paleBoard:["#7f7d71","#9c9b8e","#b5b3a5"],
      agedBoard:["#565950","#76796f","#939487"],
      fence:["#72654d","#8f8266","#aea082"],
      stand:["#5b4f3d","#79684e","#9e8a69"],
      label:["#a99f85","#c9c0a6","#e6ddc5"],
    };

    for(const post of [-15.6,15.6]) {
      box(61,68,post-3.2,post+3.2,0,26.6,"post");
      box(66.6,68.15,post-2.5,post+2.55,2.5,25.2,"cutWood");
      rod([67.95,post+1.25,3],[68,post+.76,17],.62,"grain");
      rod([48.6,post,24.1],[66.9,post,24.1],1.7,"lintel");
      rod([62.1,post,17.5],[53.1,post,24],1.22,"lintel");
      const sign=Math.sign(post), end=sign<0?53.6:52.1;
      rod([end,sign*18,5.3],[62,sign*16.3,5.3],.73,"grain");
      for(let a=end;a<61.6;a+=2.2) {
        const b=sign*(18-1.7*(a-end)/(62-end));
        box(a-.96,a+.99,b-.86,b+.86,0,10.1+.4*Math.sin(a*7),"fence");
      }
    }
    box(64.1,68.55,-20.5,20.5,22.45,26.5,"lintel");
    box(67.8,68.72,-19.7,19.7,24.1,26.15,"cutWood");
    box(48.2,50.85,-20.3,20.3,23.1,26,"lintel");

    for(const edge of [-23,23]) {
      rod([44.8,edge,25.1],[56.4,edge,32.5],1.35,"underside");
      rod([56.4,edge,32.5],[69.8,edge,25.1],1.35,"underside");
    }
    const boards=["splitBoard","splitBoard","agedBoard","splitBoard","paleBoard","splitBoard"];
    for(let i=0;i<16;i++) {
      const across=-23.1+i*3.08;
      const variation=.24*Math.sin(i*2.1);
      const ridge=[56.35,across,33.3+variation];
      rod([44.8+variation,across,25.65],ridge,1.6,boards[i%boards.length]);
      rod(ridge,[69.75+variation,across,25.7],1.6,boards[i%boards.length]);
    }
    rod([56.35,-24.3,33.65],[56.35,24.3,33.65],1.08,"agedBoard");
    rod([70.3,-24.05,24.8],[70.3,24.05,24.8],1.02,"paleBoard");

    // The low information panel stands beside the gate in the reserve photograph.
    for(const side of [24.1,28.8])rod([55,side,0],[55,side,4.1],.78,"stand");
    box(52,58.5,22.65,30.2,3.3,4.55,"stand");
    box(52.15,54.35,23.05,29.8,4.3,5.6,"label");
    box(54.35,56.5,23.05,29.8,3.9,4.93,"label");
    box(56.5,58.23,23.05,29.8,3.8,4.58,"label");

    return {u,v,sill,unit,parts,colors,bounds:{radius:28,height:34}};
  }

  function lithuaniaFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("ケルナヴェの断面素材の色が多すぎます");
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
          {depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        if(item.shadow===false)for(let i=3;i<pixels.length;i+=4) {
          if(pixels[i]<128)pixels[i]=0;
        }
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function kernaveGateStamp(renderer,camera,gate,paint) {
    const yaw=camera.heading*Math.PI/180;
    const side=-(gate.u-gate.sill)*Math.sin(yaw)-gate.v*Math.cos(yaw);
    const depth=((gate.u-gate.sill)*Math.cos(yaw)-gate.v*Math.sin(yaw))*camera.pitch;
    const {parts,pixelColors}=paint(gate.parts,gate.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,gate.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=gate.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function lithuaniaTerrain() {
    const cell=3.5,heading=309;
    const yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const edge=[[-420,274],[-181,259],[-91,239],[34,210],[176,231],[254,200],[334,205],
      [418,236],[525,216],[608,205],[726,230],[829,207],[935,249],[1050,224],[1164,202],[1240,202],[1570,238]];
    const main=[[70,0,0],[116,0,0],[164,10,0],[207,27,0],[269,46,0],[315,55,0],[347,59,0],
      [424,53,0],[495,47,0],[579,39,0],[650,36,0],[734,35,0],[831,30,0],[925,32,0],
      [991,43,3.6],[1056,57,7],[1147,70,10.5],[1231,76,13.5],[1343,110,17.5],[1491,107,21]];
    const north=[[991,43,3.6],[1021,2,8.27],[1039,-46,10.71],[1064,-112,13.87],[1100,-172,18.22],
      [1143,-223,20.35],[1210,-261,21.64],[1304,-292,22.62],[1480,-303,22.93]];
    const south=[[347,59,0],[390,82,0],[425,116,0],[462,153,0],[491,191,0],[524,225,0],
      [541,254,-19],[548,279,-35],[538,306,-46],[521,334,-53],[507,363,-60],[503,388,-65],
      [513,417,-69],[503,436,-69],[468,441,-69],[427,443,-69],[384,443,-69],[346,448,-69.5],
      [320,454,-70],[304,467,-71],[291,486,-70.5],[275,505,-70],[253,527,-71],[244,551,-73],
      [241,577,-75],[241,611,-76],[232,650,-76],[189,679,-76],[123,706,-76],[53,738,-76],[-52,770,-76]];
    const loop=[[419,112,0],[343,139,0],[251,163,0],[183,171,0],[116,161,0],[55,155,0],
      [5,141,0],[-63,134,0],[-132,105,0],[-166,70,0],[-179,17,0],[-166,-36,0],[-130,-66,0]];
    const street=[[-137,-2,0],[-95,0,0],[-56,1,0],[-23,-3,0],[16,1,0],[49,0,0],[76,0,0]];
    const yard=[[-149,-16],[-143,-89],[-94,-135],[-35,-143],[15,-125],[57,-91],[61,-17],
      [60,20],[60,76],[48,136],[-26,145],[-69,147],[-113,113],[-145,62]];
    const workYards=[
      [[-126,38],[-96,29],[-84,44],[-71,68],[-95,92],[-123,58]],
      [[-33,65],[-7,54],[21,72],[20,110],[-13,116],[-35,94]],
      [[-52,-56],[-20,-63],[0,-55],[16,-29],[-18,-23],[-48,-35]],
    ];
    const backGarden=[[-85,47],[-70,45],[-54,55],[-56,78],[-69,87],[-83,81]];
    const gardens=[
      [[-65,0,0],[-65,-15,0],[-63,-46,0],[-53,-70,0],[-43,-81.5,0]],
      [[-94,0,0],[-94,17,0],[-94,41,0],[-88,61,0],[-83,78,0],[-81,82,0]],
      [[-88,61,0],[-96,63.5,0]],
      [[-13,-2,0],[-13,17,0],[-17,27,0],[-27,33,0]],
      [[-13,21,0],[9,30,0],[29,50,0],[27,70,0],[23,70,0]],
    ];
    const fieldEdges=[[[226,-322],[302,-414],[437,-414],[508,-347],[452,-282],[314,-278]],
      [[563,-374],[607,-477],[766,-493],[887,-422],[851,-351],[697,-317]],
      [[899,-364],[999,-415],[1176,-412],[1253,-332],[1168,-281],[1066,-305]],
      [[682,690],[757,665],[881,673],[974,718],[904,774],[764,757]]];
    const forkGround=[[326,43],[351,40],[373,46],[395,59],[394,74],[373,82],[358,79],[337,67],[321,58]];

    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(a,n)=>a-Math.floor(a/n)*n;
    const quantize=z=>Math.round(z/cell)*cell;
    const {noise}=createFieldTerrainGrid();
    const colors={
      grass:'#96a173',shortGrass:'#9ba579',grassWarm:'#a1a678',grove:'#84966c',valley:'#789674',
      valleyShade:'#708e6e',saddleGrass:'#748964',hillCrown:'#aeb689',hillShoulder:'#9fa97c',hillGrass:'#8e9d71',hillShade:'#788c65',
      slopeEarth:'#a79671',cliffClay:'#9c8968',field:'#9b9d76',fieldLine:'#a6a27c',
      path:'#bfb091',pathEdge:'#a19578',hillPath:'#b7ab89',valleyPath:'#b0a488',summitPath:'#c9b796',fork:'#cbbb9a',
      step:'#b6aa8b',stepNose:'#897b60',yard:'#a49978',yardGrass:'#8e9a6d',yardWork:'#b0a17e',yardPath:'#b9ab88',
      sill:'#d1c0a0',sillEdge:'#a69473',doorTrack:'#ac9a77',
    };
    const walkableMaterials=['ground',...Object.keys(colors)];
    const grass=new Set(['grass','shortGrass','grassWarm','grove','valley','valleyShade','saddleGrass','hillCrown','hillShoulder','hillGrass','hillShade','field','fieldLine','yardGrass']);

    const plans=[
      {label:'Pilies Kalnas',u:350,v:308,ru:180,rv:106,angle:.29,top:-8,slope:.87,depth:64,
        crown:[[-.57,-.19],[-.37,-.5],[.1,-.47],[.52,-.36],[.56,-.03],[.45,.36],[.07,.49],[-.36,.38]],
        toe:[[-1.04,-.21],[-.63,-.88],[-.12,-.99],[.64,-.79],[1.04,-.27],[.96,.39],[.45,.9],[-.09,1.06],[-.79,.64]]},
      {label:'Mindaugo sostas',u:727,v:392,ru:157,rv:83,angle:.64,top:-15,slope:1.03,depth:58,
        crown:[[-.71,-.08],[-.36,-.27],[.21,-.22],[.64,-.07],[.67,.15],[.21,.28],[-.32,.21]],
        toe:[[-1.12,-.19],[-.66,-.68],[-.15,-.93],[.53,-.57],[.95,-.28],[1.08,.11],[.67,.66],[.14,.93],[-.54,.58]]},
      {label:'Aukuro Kalnas',u:176,v:427,ru:122,rv:93,angle:-.1,top:-31,slope:1.13,depth:43,
        crown:[[-.47,-.21],[-.27,-.44],[.17,-.49],[.44,-.2],[.48,.11],[.28,.41],[-.1,.45],[-.39,.3]],
        toe:[[-.97,-.39],[-.58,-.83],[.12,-.98],[.64,-.76],[1.08,-.19],[.99,.38],[.43,.85],[-.2,.98],[-.79,.61]]},
      {label:'Lizdeikos Kalnas',u:411,v:548,ru:154,rv:100,angle:-.4,top:-42,slope:.77,depth:33,
        crown:[[-.43,-.19],[-.21,-.4],[.22,-.36],[.38,-.18],[.34,.11],[.53,.29],[.41,.39],[.03,.35],[-.29,.25]],
        toe:[[-1.03,-.28],[-.56,-.8],[-.05,-.92],[.69,-.75],[1.1,-.19],[1.1,.32],[.64,.7],[.14,.91],[-.48,.83],[-.91,.39]]},
    ];
    function rayRadii(outline) {
      return Array.from({length:120},(_,i)=>{
        const t=i*Math.PI/60,x=Math.cos(t),y=Math.sin(t);
        for(let j=0;j<outline.length;j++) {
          const [a,b]=outline[j],[c,d]=outline[(j+1)%outline.length],du=c-a,dv=d-b;
          const denom=x*dv-y*du;
          if(Math.abs(denom)<1e-8)continue;
          const edge=(a*y-b*x)/denom;
          const r=(a*dv-b*du)/denom;
          if(r>=0&&edge>=-1e-7&&edge<=1+1e-7)return r;
        }
        return 0;
      });
    }
    const hills=plans.map(plan=>({...plan,a:Math.cos(plan.angle),b:Math.sin(plan.angle),
      crownR:rayRadii(plan.crown),toeR:rayRadii(plan.toe)}));
    const summits=hills.map(({label,u,v,ru,rv,top,angle,crown})=>({label,u,v,ru,rv,top,angle,crown}));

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
    function atEdge(u) {
      if(u<edge[0][0])return edge[0][1];
      for(let i=1;i<edge.length;i++) {
        const [a,b]=edge[i-1],[c,d]=edge[i];
        if(u<c)return mix(b,d,(u-a)/(c-a));
      }
      return edge.at(-1)[1];
    }
    function mound(hill,u,v) {
      const [x,y]=[u-hill.u,v-hill.v];
      if(Math.abs(x)>hill.ru*1.24||Math.abs(y)>hill.ru*.78+hill.rv)return null;
      const along=(x*hill.a-y*hill.b)/hill.ru,across=(x*hill.b+y*hill.a)/hill.rv;
      const r=Math.hypot(along,across);
      if(r>1.13)return null;
      const angle=mod(Math.atan2(across,along)*60/Math.PI,120),i=Math.floor(angle),t=angle-i;
      const crown=mix(hill.crownR[i],hill.crownR[(i+1)%120],t);
      const toe=mix(hill.toeR[i],hill.toeR[(i+1)%120],t);
      if(r>=toe)return null;
      const rim=1+.055*Math.sin(along*8+across*12)+.035*Math.cos(across*23);
      const slope=clamp((r-crown)/(toe-crown));
      return {z:hill.top-hill.depth*smooth(slope**hill.slope)*rim,crown:r<=crown,slope};
    }
    const flat=(u,v)=>u>=54&&u<=948&&Math.abs(v)<=189;
    const onYard=contains(yard),onBackGarden=contains(backGarden),onFork=contains(forkGround);
    const onWork=workYards.map(contains),fields=fieldEdges.map(contains);
    function earth(u,v) {
      const lip=atEdge(u)+2*Math.sin(u/35)+5*Math.cos(u/67),distance=v-lip;
      let z=-46* smooth(distance/(88+10*Math.sin(u/135)))-23*smooth((distance-73)/124)-7*smooth((distance-209)/178);
      let hill=null;
      for(const shape of hills) {
        const rise=mound(shape,u,v);
        if(!rise||rise.z<=z)continue;
        z=mix(rise.z,z,smooth((rise.slope-.82)/.18));
        hill=rise;
      }
      let hollow=0;
      if(!hill?.crown&&v>232) {
        for(const gully of gullies) {
          const d=gully(u,v)?.distance??Infinity;
          hollow=Math.max(hollow,1-smooth(d/28));
        }
        z-=5.8*hollow;
      }
      if(v< -226)z=smooth((-v-226)/177)*(10.9+3*Math.cos(u/123)+2.6*Math.sin(v/79+u/103));
      if(u>947&&v<205) {
        const high=smooth((u-947)/178)*(21.2+2.7*Math.sin(v/79))*(1-smooth((v-105)/100));
        z=Math.max(z,high);
      }
      if(flat(u,v))z=0;
      return {z,hill,lip,hollow};
    }

    function pathIndex(points,reach) {
      const size=90,bins=new Map();
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v,len=Math.hypot(du,dv);
        if(!len)continue;
        const span={u,v,z,du,dv,h,len,along};
        along+=len;
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const bin=x*128+y;
            if(!bins.has(bin))bins.set(bin,[]);
            bins.get(bin).push(span);
          }
        }
      }
      return (u,v)=>{
        let min=reach*reach,result=null;
        for(const s of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-s.u,b=v-s.v,t=clamp((a*s.du+b*s.dv)/(s.len*s.len));
          const d=(a-t*s.du)**2+(b-t*s.dv)**2;
          if(d>=min)continue;
          min=d;
          result={distance:Math.sqrt(d),along:s.along+t*s.len,z:mix(s.z,s.h,t)};
        }
        return result;
      };
    }
    const pilies=[[521,334,-53],[497,326,-50],[467,310,-43],[432,300,-31],[399,299,-20],[374,307,-11],[342,306,-8]];
    const mindaugas=[[513,417,-69],[567,431,-62],[621,422,-52],[662,404,-37],[691,395,-22],[713,391,-15]];
    const lizdeika=[[291,486,-70.5],[303,508,-66],[321,518,-61],[344,533,-53],[372,544,-46],[394,544,-42],[411,548,-42]];
    const paths={main,north,south,loop,street,pilies,mindaugas,lizdeika,
      longhouse:gardens[0],backHouse:gardens[1],backShop:gardens[2],frontHouse:gardens[3],shelter:gardens[4]};
    const gullies=[[[230,334],[245,359],[265,385],[283,414],[312,449]],
      [[563,267],[566,320],[554,367],[536,425],[555,463]],
      [[245,472],[278,465],[323,449],[367,450],[421,463],[476,476]]].map(points=>pathIndex(points,29));
    const roadSpecs=[['main',main,13,'path'],['north',north,10.6,'path'],['south',south,7.8,'valleyPath'],
      ['loop',loop,5.1,'hillPath'],['street',street,7.4,'yardPath'],['pilies',pilies,6.9,'summitPath'],
      ['mindaugas',mindaugas,6,'step'],['lizdeika',lizdeika,6.1,'summitPath'],
      ...gardens.map(points=>['yard',points,4.5,'yardPath'])];
    const roads=roadSpecs.map(([name,points,width,material])=>({name,width,material,near:pathIndex(points,width+23)}));
    function nearPath(u,v,margin=0) {
      return roads.some(({width,near})=>(near(u,v)?.distance??Infinity)<=width+margin);
    }

    function sample(u,v) {
      const slope=earth(u,v),n=noise(u/87,v/76),fine=noise(u/26,v/34);
      let {z}=slope;
      let material=n>.58?'grassWarm':n<.28?'grove':'grass';
      if(z< -65)material=n>.46?'valley':'valleyShade';
      if(slope.hill) {
        if(slope.hill.crown)material='hillCrown';
        else if(slope.hill.slope<.14+.12*fine)material='hillShoulder';
        else material=slope.hill.slope>.47&&fine<.64?'hillShade':'hillGrass';
      }
      if(slope.hollow>.47&&fine<.72)material='saddleGrass';
      const onPlateau=v<slope.lip-3;
      if(onPlateau&&v> -225&&u>40)material=.34*n+.66*fine>.55?'shortGrass':'grass';
      if(slope.hill?.slope>.36&&slope.hill.slope<.68&&fine>.73&&n<.43)material='slopeEarth';
      if(!slope.hill&&v>slope.lip+24&&v<slope.lip+66&&n<.32&&fine>.61)material='cliffClay';
      const field=fields.findIndex(test=>test(u,v));
      if(field>=0)material=mod(v+(field%2===1?.24:-.19)*u,13.8)<3?'fieldLine':'field';
      if(onYard(u,v))material=fine>.6?'grassWarm':'yard';
      if(onWork.some(test=>test(u,v)))material='yardWork';
      if(onBackGarden(u,v))material='yardGrass';

      for(const {name,width,material:routeMaterial,near} of roads) {
        const road=near(u,v);
        if(!road||road.distance>width+15)continue;
        const shoulder=name==='south'||name==='pilies'||name==='mindaugas'||name==='lizdeika'?17:11;
        const hold=1-smooth((road.distance-width+1.2)/shoulder);
        z=mix(z,road.z,hold);
        if(road.distance>width)continue;
        const stair=name==='mindaugas'||name==='south'&&road.z< -9&&road.z> -45||name==='lizdeika'&&road.z< -53;
        material=road.distance>width-1.8?'pathEdge':stair?(mod(road.along,6.7)<2.6?'stepNose':'step'):routeMaterial;
      }
      if(onFork(u,v))material='fork';
      if(u>=53&&u<69&&Math.abs(v)<=10.5)material='doorTrack';
      if(u>=69&&u<=85&&Math.abs(v)<=12.5)material=Math.abs(v)>9?'sillEdge':'sill';
      if(flat(u,v)||onYard(u,v))z=0;
      return {z,material};
    }

    const shadeSteps=[.69,.77,.84,.92,.97,1,1.055,1.105,1.16];
    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const terrain={base:'land',color:colors.grass,colors,walkableMaterials,sample,nearPath,paths,summits,shadeSteps,
      elevation(u,v){return quantize(sample(...snap(u,v)).z);},
      features:[{shape:'area',level:0,material:'grass',points:[[54,-189],[948,-189],[948,189],[54,189]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=340,width=2*half+1,area=width*width,origin=25;
        const grid={...createFieldTerrainGrid(),half,width,area},palette={},names=[];
        for(const [name,color] of Object.entries(colors)) {
          const n=Number.parseInt(color.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const colors=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const first=palette[name]=grid.ramp(...colors);
          for(let i=0;i<colors.length;i++)names[first+i]=name;
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),faces=new Uint16Array(area);
        const raw=new Float32Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,{z,material}=sample(u,v);
          raw[i]=z;
          heights[i]=origin+Math.round(z/cell);
          tops[i]=palette[material];
          highest=Math.max(highest,heights[i]);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i],material=names[tops[i]];
          const du=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(cell*2);
          const dv=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(cell*2);
          const slope=varySlope(z,du,dv);
          const light=Math.round(Math.max(-2.6,Math.min(2.6,slope)));
          tops[i]+=5+light;
          const face=grass.has(material)?material:material==='stepNose'?'stepNose':'slopeEarth';
          faces[i]=palette[face]+Math.max(2,(material==='hillShoulder'?5:4)+light);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;
        }
        return {...baked,materialAt,nearPath,isWater(){return false;}};
      },
    };
    function varySlope(z,du,dv) {
      const low=smooth((-z-3)/18);
      return mix((du*.68-dv*.51)*1.7,(du*.52+dv*.96)*2.35,low);
    }
    return {terrain,assets:[],props:[]};
  }

  function kernaveScenery(terrain) {
    const assets=[],props=[];
    const colors={
      log:["#655742","#87745a","#aa9475"],oldLog:["#625748","#7e7160","#9d8d75"],
      cut:["#78674f","#9c886a","#b9a17c"],seam:["#504537","#685947","#837260"],
      shade:["#28241d","#392e24","#514332"],oak:["#69533c","#8a6d4e","#aa8962"],
      threshold:["#847054","#ab946d","#cab48a"],
      silver:["#808075","#9d9a8d","#b9b5a4"],silverShade:["#67685d","#828377","#a2a093"],
      slate:["#63706c","#80908a","#9da9a0"],slateShade:["#505e59","#687774","#88968d"],
      oakRoof:["#7b6b55","#998972","#b7a58a"],oakShade:["#655947","#80735f","#a0927b"],
      pole:["#676154","#847b69","#a69a83"],fence:["#837459","#9e9174","#bcac8d"],
      paleFence:["#887a61","#a8997b","#c4b395"],darkFence:["#77684f","#917e61","#b1a181"],
      wattle:["#827055","#a38c65","#b69d74"],wattleLight:["#8f7b5a","#ad9570","#c3aa81"],
    };
    const roofShade={silver:'silverShade',slate:'slateShade',oakRoof:'oakShade'};
    const unit=1.5;

    function stamp(label,u,v,angle,reach,top,draw,shadow=true) {
      const parts=[];
      const xyz=(x,y,z)=>[-y/unit,x/unit,z/unit];
      function part(form,values,material) {
        parts.push(`${form} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
      }
      function box(a,b,c,d,z,h,material) {
        part('b',[...xyz((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/(2*unit),(b-a)/(2*unit),(h-z)/(2*unit),0],material);
      }
      function rod(a,b,radius,material) {
        part('l',[...xyz(...a),...xyz(...b),radius/unit],material);
      }
      draw({box,rod});
      const id=`lt-${label}`;
      assets.push({label:id,parts,colors,shadow,bounds:{radius:Math.ceil(reach/unit)+3,height:Math.ceil(top/unit)+3}});
      props.push({label:id,at:[[u,v,unit,(309+angle*180/Math.PI)%360,null,1,terrain.elevation(u,v)]]});
    }

    function house({name,u,v,width,length,eaves,rise,angle,overhang,roof,wall,entry=1,opening=3.15,open=false}) {
      const cover=length+1.65,cross=width+overhang;
      stamp(name,u,v,angle,Math.hypot(cross,cover+1.5),eaves+rise+1.8,({box,rod})=>{
        function side(sign,a,b,z,h,depth,material) {
          const x=sign*width,edge=x+sign*depth,inner=x-sign*.9;
          box(Math.min(inner,edge),Math.max(inner,edge),a,b,z,h,material);
        }
        const height=open?Math.min(eaves-3,12.8):eaves*.65;
        box(-width,width,-length,length,0,1.15,'threshold');
        for(const sign of [-1,1]) {
          const x=sign*(width-.7),y=sign*(length-1);
          box(-width,width,y-.84,y+.84,0,1.4,'seam');
          rod([x,-length,1.05],[x,length,1.05],1.05,'seam');
        }
        box(-width,width,-length,-length+1.5,.9,eaves,wall);
        box(-width,width,length-1.5,length,.9,eaves,wall);
        side(-entry,-length,length,1.05,eaves,.03,wall);
        side(entry,-length,-opening,1.05,eaves,.03,wall);
        side(entry,opening,length,1.05,eaves,.03,wall);
        side(entry,-opening,opening,height,eaves,.03,wall);
        for(let z=2.15,course=0;z<eaves-.1;z+=3.37,course++) {
          for(const sign of [-1,1]) {
            const x=sign*(width-.35),y=sign*(length-.35);
            const corner=course%2?1.45:.65;
            rod([-width-corner,y,z],[width+corner,y,z],1.02,wall);
            if(sign!==entry||z>height+.7)rod([x,-length-corner,z],[x,length+corner,z],1.08,wall);
            else {
              rod([x,-length-corner,z],[x,-opening-.68,z],1.08,wall);
              rod([x,opening+.68,z],[x,length+corner,z],1.08,wall);
            }
            const cut=sign*(length+corner);
            if(course%2)rod([x,cut-.36,z],[x,cut+.36,z],1.01,'cut');
          }
        }
        side(entry,-opening-.86,-opening+.05,.75,height+.87,1.13,'cut');
        side(entry,opening-.05,opening+.86,.75,height+.87,1.13,'cut');
        side(entry,-opening-.93,opening+.93,height-.44,height+.89,1.4,'seam');
        const x0=entry*width,x1=entry*(width+(open?4.55:2.55));
        box(Math.min(x0,x1),Math.max(x0,x1),-opening-.75,opening+.75,0,1.02,'threshold');
        if(open) {
          const inside=-entry*(width-1.62);
          box(inside-.45,inside+.45,-opening-.7,opening+.7,1.07,height+.35,'shade');
          const leaf=x0-entry*4.4;
          box(Math.min(x0,leaf),Math.max(x0,leaf),-opening-.12,-opening+.67,1.18,height-.57,'oak');
        } else {
          side(entry,-opening,opening,1.15,height,.58,'oak');
          side(entry,-.37,.37,1.17,height-.35,.67,'seam');
          side(entry,-opening+.28,opening-.28,height*.38,height*.38+.68,.82,'cut');
        }
        if(width>=10)side(-entry,-length*.33-1.95,-length*.33+1.95,eaves*.59,eaves*.76,.65,'shade');

        // Filled boards preserve the two roof faces when thin separated slats fall between small-view voxels.
        const levels=Math.ceil(rise/1.3);
        for(let i=0;i<levels;i++) {
          const a=i/levels,span=cross*(1-a),z=eaves+rise*a,bottom=z-.39,top=z+rise/levels+.45;
          box(-span,0,-cover,cover,bottom,top,roof);
          box(0,span,-cover,cover,bottom,top,roofShade[roof]);
          const gable=width*(1-a),gap=Math.min(.85,span*.2);
          box(-gable,gable,cover-gap,cover+.28,bottom,top-.52,wall);
          box(-gable,gable,-cover-.28,-cover+gap,bottom,top-.52,wall);
        }
        for(const sign of [-1,1]) {
          rod([sign*cross,-cover-.4,eaves-.19],[sign*cross,cover+.4,eaves-.19],.74,'pole');
        }
        rod([0,-cover-1.08,eaves+rise+.18],[0,cover+1.08,eaves+rise+.18],.68,'pole');
      });
    }

    // Facing the enclosed dirt street, each yard has a different roofline and usable opening.
    const houses=[
      {name:'a-long-house',u:-50,v:-96,width:12.5,length:31,eaves:16.8,rise:7.5,angle:1.12,overhang:3.3,roof:'silver',wall:'log',opening:5.1,open:true},
      {name:'a-small-house',u:-12,v:-65,width:7.5,length:10,eaves:10.9,rise:5.4,angle:.08,overhang:2.1,roof:'oakRoof',wall:'oldLog',entry:-1},
      {name:'a-high-annex',u:-100,v:-75,width:7,length:11,eaves:12.2,rise:9.6,angle:-.03,overhang:2.75,roof:'slate',wall:'oldLog'},
      {name:'a-low-annex',u:-94,v:-41,width:5.5,length:8,eaves:9.15,rise:4.6,angle:1.43,overhang:1.7,roof:'silver',wall:'log',opening:2.38},
      {name:'b-yard-house',u:-76,v:96,width:12,length:21,eaves:15.7,rise:9.8,angle:1.24,overhang:2.8,roof:'slate',wall:'log',entry:-1},
      {name:'b-yard-annex',u:-106,v:62,width:8.5,length:12,eaves:11.3,rise:6.3,angle:.15,overhang:2.3,roof:'silver',wall:'oldLog'},
      {name:'b-yard-store',u:-115,v:32,width:6.5,length:8,eaves:8.5,rise:5.3,angle:1.15,overhang:1.7,roof:'oakRoof',wall:'log',opening:2.55},
      {name:'c-steep-house',u:-22,v:48,width:11.5,length:16,eaves:17.7,rise:10.6,angle:1.25,overhang:3,roof:'oakRoof',wall:'log',entry:-1},
      {name:'c-long-annex',u:29,v:109,width:6.7,length:11.5,eaves:10.7,rise:7.4,angle:1.3,overhang:1.8,roof:'silver',wall:'oldLog',entry:-1},
    ];
    for(const shape of houses)house(shape);

    stamp('c-open-shelter',11,76,0,24,18,({box,rod})=>{
      box(-11,12,-12.4,12.4,0,.9,'threshold');
      for(const y of [-11.3,11.3]) {
        rod([-10,y,.25],[-10,y,15.5],1.09,'oak');
        rod([10,y,.25],[10,y,11.4],1.09,'oak');
        rod([10,y,7.5],[6.5,y,10.8],.8,'cut');
      }
      for(const x of [-10,10]) {
        const z=x<0?15:11;
        rod([x,-12.15,z],[x,12.15,z],.99,'seam');
      }
      box(-11.1,-9.15,-11.2,11.2,.83,8.6,'oldLog');
      for(const z of [1.95,4.65,7.28])rod([-9.6,-11.9,z],[-9.6,11.9,z],.76,'log');
      for(let x=-12;x<12;x+=1.5) {
        const height=13.3-x*.20;
        box(x-.3,x+1.81,-14,14,height-.71,height+.96,'oakRoof');
      }
      rod([-12,-14.2,16.17],[12,-14.2,11.37],.61,'oakShade');
      rod([12,-14.6,11.26],[12,14.6,11.26],.73,'pole');
      rod([-12,-14.6,16.05],[-12,14.6,16.05],.73,'pole');
    });

    stamp('b-yard-block',-66,62,.19,3.6,4.5,({box,rod})=>{
      // The reserve photograph shows a low sawn timber block standing on the grass.
      box(-2.6,2.6,-2.3,2.3,0,3.3,'oldLog');
      box(-2.85,2.85,-2.55,2.55,3.12,3.8,'cut');
      rod([2.48,-1.47,.35],[2.48,-1.47,3.2],.43,'seam');
    });

    function fence(label,points,height,planked) {
      for(let i=1;i<points.length;i++) {
        const [a,b]=points.slice(i-1,i+1);
        const du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv);
        const chunks=Math.ceil(length/39),angle=Math.atan2(dv,du);
        for(let chunk=0;chunk<chunks;chunk++) {
          const t=(chunk+.5)/chunks,half=length/(2*chunks);
          stamp(`${label}-${i}-${chunk}`,a[0]+du*t,a[1]+dv*t,angle,half+1.6,height+1.8,({box,rod})=>{
            if(planked) {
              const count=Math.round(half*2/2.8),space=half*2/count;
              box(-half-.13,half+.13,-1.06,1.06,0,height-1.4,'fence');
              for(let j=0;j<count;j++) {
                const x=-half+(j+.5)*space;
                const head=height+.35*Math.sin(j*2.45+i+chunk*2);
                const material=j%5===2?'paleFence':'fence';
                box(x-space*.51,x+space*.51,-1.17,1.17,height-1.8,head,material);
              }
              if(chunk===0)rod([-half,0,.9],[-half,0,height+.52],1.07,'darkFence');
              if(chunk===chunks-1&&i===points.length-1)rod([half,0,.9],[half,0,height+.55],1.07,'darkFence');
              return;
            }
            box(-half-.21,half+.21,-.87,.87,0,height-1.08,'wattle');
            const count=Math.round(half*2/6),space=half*2/count;
            for(let j=0;j<=count;j++) {
              const x=-half+j*space;
              rod([x,0,.82],[x,0,height+.14+(j%3)*.23],.7,'darkFence');
            }
            rod([-half,0,height-1.16],[half,0,height-1.16],.77,'wattleLight');
          },false);
        }
      }
    }

    fence('perimeter-inland',[[-132,-18],[-129,-71],[-92,-125],[-36,-135],[-8,-104],[28,-113],[49,-76],[54,-18]],8.9,true);
    fence('perimeter-valley',[[-135,17],[-137,55],[-111,104],[-68,139],[-26,137],[14,119],[44,132],[52,73],[52,18]],8.85,true);
    fence('inland-back',[[-126,-20],[-74,-14]],6.65,true);
    fence('inland-street',[[-55,-14.4],[-22,-15],[17,-17],[53,-18]],6.65,true);
    fence('valley-back',[[-137,16],[-103,16.75]],6.15,true);
    fence('valley-middle',[[-84,17.1],[-48,18],[-22,17.1]],6.15,true);
    fence('valley-street',[[-4,17],[13,17],[53,18]],6.15,true);
    fence('woven-yard',[[-53,19],[-49,57],[-30,93],[-27,136]],4.25,false);

    return {assets,props};
  }

  function lithuaniaWoods(terrain) {
    const colors={
      bark:["#574f3d","#73634b","#918164"],
      twig:["#747060","#908779","#ada597"],
      leaf:["#3e5841","#58724a","#748859"],
      light:["#526849","#6e8657","#8b9b68"],
      shaded:["#354d3c","#4b664b","#677e57"],
      brush:["#4b6448","#677c52","#889565"],
    };
    const assets=[
      {label:"kernave-valley-canopy",bounds:{radius:23,height:43},parts:[
        "l -.5 0 0 .45 0 27 1.48 bark","l 0 0 10 -5 1 22 1.13 bark",
        "l 0 0 12 6 -2 24 1.12 bark","l .3 1 14 2 5 24 .91 bark",
        "e -4 1.2 22 8.7 7.7 7.1 shaded","e 2 3.5 24.8 8.1 8.9 7.1 leaf",
        "e 6 -2.7 22.9 8 7.8 6.2 leaf","e 2.4 -3.2 27.6 8 6.4 7.2 light",
        "e -4.6 -.1 29 6.7 6.8 6.2 leaf","e 6.8 2.7 26 5.5 7.1 5.4 shaded",
      ]},
      {label:"kernave-edge-tree",bounds:{radius:21,height:41},parts:[
        "l 0 0 0 -1.7 1.1 27 1.25 bark","l 0 0 7 4.9 -1.4 24 .91 twig",
        "l -.6 .4 11 -5.2 -3.5 23 .78 twig",
        "e -3.8 -2.5 24.3 6.5 7.4 7.1 shaded","e 3.6 1.7 24.9 6.5 5.5 8.2 leaf",
        "e -1.8 4.7 22.7 6.4 5.8 6.8 leaf","e -1.6 1.1 30.3 5.8 5.8 5.9 light",
        "e 4.4 -2.2 29 5.8 4.1 5.4 light",
      ]},
      {label:"kernave-canopy-break",bounds:{radius:23,height:36},parts:[
        "l 0 0 0 1.3 1.1 22.2 1.39 bark","l .4 .6 8 -5.8 1.3 17 1.11 bark",
        "l .5 .8 10 6 -2 19 .95 bark",
        "e -5 2.5 17.5 9 6.6 6.1 shaded","e 5.5 1.4 18.3 8 7.9 5.9 leaf",
        "e 1 -2.1 21.4 7.5 7.6 5.8 leaf","e -.9 3.4 23.5 7.4 6.5 5.6 light",
        "e 5.8 -2.1 21.2 6.1 5.6 4.8 light",
      ]},
      {label:"kernave-slope-brush",bounds:{radius:17,height:18},parts:[
        "l 0 0 0 -2.3 0 8.7 .9 bark","l 0 0 1 4.7 1.3 7.2 .85 bark",
        "e -3 1 5.4 5.7 5.2 4.8 brush","e 3.6 -1.3 6.9 6.2 4.6 5.4 leaf",
        "e -2.4 -1.6 8.6 4.7 4.7 5 brush",
      ]},
    ].map(asset=>({...asset,colors,surface:true}));
    const props=assets.map(({label})=>({label,at:[]}));
    const groves=[[-153,246,164,65,29],[-165,-230,124,88,24],[116,-270,84,55,20],
      [361,-459,136,72,30],[522,-291,99,54,22],[746,-545,119,84,31],
      [982,-322,98,73,21],[1104,-453,124,90,26],[1135,231,154,53,21],
      [447,739,125,62,23],[272,790,204,78,31],[708,698,149,85,28],
      [908,545,126,93,20],[426,244,50,24,9],[214,281,42,30,7]];
    let seed=138711;
    function random() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const yaw=kernaveHeading*Math.PI/180,cos=Math.cos(yaw),sin=Math.sin(yaw),pitch=.44;
    const edges=[
      [[133,-300],[209,-313],[278,-324],[348,-358],[420,-350],[475,-325],[531,-306]],
      [[556,-304],[619,-341],[693,-373],[765,-399],[836,-382],[900,-355],[972,-339]],
      [[1032,-30],[1077,-83],[1104,-139],[1149,-183],[1206,-219],[1276,-232]],
    ];
    const taken=[];
    function plant(u,v,shrub,tight=false) {
      if(u>-171&&u<64&&Math.abs(v)<160)return;
      if(u>=44&&u<=957&&Math.abs(v)<207)return;
      const spacing=tight?10.5:13;
      if(terrain.nearPath(u,v,13)||taken.some(([a,b])=>Math.hypot(u-a,v-b)<spacing))return;
      if(terrain.summits.some(hill=>Math.hypot((u-hill.u)/(.68*hill.ru),
        (v-hill.v)/(.65*hill.rv))<1))return;
      const z=terrain.elevation(u,v),size=.73+random()*.50;
      const kind=shrub?3:Math.floor(random()*3);
      const radius=(shrub?11:15)*size+12,rise=(shrub?14:37)*size;
      const top=z+rise;
      if(u-radius-top*cos/pitch<949&&u+radius-z*cos/pitch>53&&
        v-radius+top*sin/pitch<190&&v+radius+z*sin/pitch>-190)return;
      props[kind].at.push([u,v,size,kernaveHeading,null,1,z]);
      taken.push([u,v]);
    }
    for(const edge of edges)for(let i=1;i<edge.length;i++) {
      const [[a,b],[c,d]]=edge.slice(i-1,i+1),du=c-a,dv=d-b;
      const length=Math.hypot(du,dv),count=Math.ceil(length/12.7);
      for(let j=0;j<count;j++) {
        const t=(j+.16+random()*.69)/count,side=(random()-.5)*34;
        const u=Math.round(a+t*du-side*dv/length),v=Math.round(b+t*dv+side*du/length);
        plant(u,v,random()<.12,true);
        if(j%3===0)plant(u+9,v+18,true);
      }
    }
    for(const [centerU,centerV,ru,rv,count] of groves) {
      for(let i=0;i<count;i++) {
        const lean=random()*2-1;
        const u=Math.round(centerU+ru*lean+(random()-.5)*16);
        const v=Math.round(centerV+rv*(lean*.4+(random()-.5)*1.46));
        plant(u,v,(v>211&&v<550)||random()<.19);
      }
    }
    return {assets,props};
  }

  const gate=kernaveGate();
  const land=lithuaniaTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:15,key:"lithuania",place:"リトアニア",name:"ケルナヴェの木柵門と丘砦",
    site:"シルヴィントス地区ケルナヴェ国立文化保護区の野外博物館とパヤウタ谷",
    landmark:"復元された職人屋敷の北東にある公開門",
    description:"板葺きの木柵門の内側に、13～14世紀の職人の暮らしを伝える三つの復元屋敷が並ぶ。門を出た道は、林縁を抜ける上段の道と、四つの丘砦の間からパヤウタ谷に下る道に分かれる。戦場では谷筋を短くまとめ、上段の園路の周りに乾いた短草地を広げた。",
    sources:[
      ["ケルナヴェ国立文化保護区・職人屋敷の復元展示","https://www.kernave.lt/open-air-exposition/"],
      ["ケルナヴェ国立文化保護区・敷地図","https://www.kernave.lt/site-map/"],
      ["ケルナヴェ国立文化保護区・管理計画の野外展示航空写真","https://www.kernave.lt/uploads/Valdymo%20planas/Kernaves%20VP_EN_net_puslapiais_low%20res.pdf#page=34"],
      ["ユネスコ世界遺産センター・ケルナヴェの考古遺跡","https://whc.unesco.org/en/list/1137/"],
      ["リトアニア国土局・正射画像（ORT10LT）","https://www.geoportal.lt/arcgis/rest/services/NZT/ORT10LT_Web_Mercator_102100/MapServer"],
      ["リトアニア考古学会・丘砦の調査等高線","https://www.lad.lt/data/com_ladreports/5875/1-69.pdf#page=41"],
    ],
    terrain,fort:gate.parts,fortScale:gate.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,kernaveScenery(terrain),lithuaniaWoods(terrain)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=lithuaniaFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??kernaveHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??kernaveHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort:kernaveGateStamp(renderer,art.camera,gate,paint),
      };
    },
  });

})();

