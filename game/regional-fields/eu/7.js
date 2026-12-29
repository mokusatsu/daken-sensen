"use strict";

(() => {

  const yardBridge=[[31.4,-13.3,0],[35.15,-17.4,1.2],[39.1,-21.8,1.2],[41.85,-26.1,0]];
  const yardBridgeRailOffset=5.55;

  function kinderdijkTerrain() {
    const cell=3.5, heading=309, angle=heading*Math.PI/180, sin=Math.sin(angle), cos=Math.cos(angle);
    const clamp=t=>Math.min(1,Math.max(0,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;

    const dry=[[52,-224],[185,-245],[380,-245],[600,-253],[875,-237],[1043,-227],[1077,-183],
      [1077,193],[1013,218],[827,221],[637,232],[430,250],[255,255],[120,252],[51,228]];
    const north=[[-430,191],[3,230],[255,255],[430,250],[637,232],[827,221],[1013,218],[1175,254],[1460,302]];
    const middle=[[-450,449],[15,460],[316,467],[546,462],[704,453],[846,452],[1067,484],[1282,549],[1520,670]];
    const over=[[-395,655],[19,666],[265,647],[469,628],[617,606],[753,596],[933,638],[1169,729],[1410,860]];
    const south=[[-380,-111],[20,-226],[238,-294],[444,-297],[686,-305],[899,-300],[1100,-313],[1320,-370],[1510,-435]];
    const walk=[[76,0,0],[146,2,0],[263,18,0],[376,30,0],[530,25,0],[652,32,0],
      [764,24,0],[863,4,0],[955,-13,0],[1050,-19,0],[1200,-41,0]];
    const alternate=[[247,16,0],[333,-43,0],[445,-88,0],[536,-79,0],[640,-38,0],[744,22,0]];
    const bridge=[[598,249,0],[561,304,1],[518,365,2],[474,423,.2],[444,464,-3]];
    const bridgeNear=[[514,30,0],[549,87,0],[573,160,0],[592,228,0],bridge[0]];
    const bridgeFar=[[343,466,-3.5],[391,465,-3.5],[421,464,-3.5],
      bridge.at(-1),[471,463,-3.5],[512,462,-3.5],[565,461,-3.5]];
    const race=[[-195,-164,-14],[-99,-142,-10.5],[-54,-92,-10.5],[-6,-58,-10.5],
      [22,-22,-7],[37,-29,-7],[44,-34.8,-7],[49,-33.35,-7],[50.5,-18,-7],[50.5,-8,-7],[46,7,-7],[40,17,-7],[33,26,-7],[32,35,-7]];
    const tail=[[32,35,-7],[19,36,-7],[5,42,-7],[-18,73,-7],[-37,97,-10.5],
      [-81,152,-10.5],[-112,205,-10.5],[-128,248,-10.5]];
    const yards=[[-106,-94],[91,-103],[130,-62],[152,20],[112,93],[55,140],[-39,164],[-97,114]];
    const orchard=[[-118,53],[-97,140],[-87,178],[-42,190],[36,168],[64,126],[26,83],[-57,56]];
    const mills=[[242,649,24*.77+1],[413,640,24*.90+1],[704,607,24*.97+1]];
    const station=[[-48,-104,27,21],[-105,-150,21,14],[-80,-120,22,34]];

    const colors={
      meadow:'#93a56f', grassSun:'#9ea976', grassShade:'#839765', meadowPath:'#a6aa7c',
      cutGrass:'#9eab78', reedFloor:'#7c8b58', reedDry:'#8e9060', willowShade:'#788765',
      peat:'#8b815b', wetSoil:'#88825e', marshGrass:'#7f9468', fieldGrass:'#99a974', fieldShade:'#87996b',
      plotSoil:'#887858', yardEarth:'#ac9b76', yardVerge:'#9a996c', padStone:'#baa98a', stoneLip:'#958b70',
      path:'#c1b494', pathShade:'#b5a989', pathEdge:'#aba782', brick:'#bba287', brickJoint:'#aa9176',
      sill:'#c9b59b', yardBrick:'#be9472', gateJoint:'#ad8065', bankTrack:'#b8ad90', bankGravel:'#a89f82',
      bridgeSetts:'#b8a582', bridgeSoil:'#948464', dikeWalk:'#a69778', dikeVerge:'#9c8c6c',
      nederBlue:'#517a84', nederDeep:'#4a737f', nederLight:'#5b858e', nederShallow:'#607e77',
      overBlue:'#587c85', overDeep:'#527883', overLight:'#648991', overShallow:'#637e74',
      polderBlue:'#5d7c78', polderShade:'#527370', polderShallow:'#6b8373',
      raceBlue:'#5a7d7c', raceShallow:'#69857d', yardRace:'#537b86', marshBlue:'#607e7b', marshShallow:'#6e8775',
    };
    const waterMaterials={
      neder:['nederBlue','nederDeep','nederLight','nederShallow'],
      over:['overBlue','overDeep','overLight','overShallow'],
      polder:['polderBlue','polderShade','polderShallow'],
      race:['raceBlue','raceShallow','yardRace'],
      marsh:['marshBlue','marshShallow'],
    };
    const waterKeys=new Set(Object.values(waterMaterials).flat());
    const waterLevels={neder:-10.5,over:-7,polder:-14,race:-7,marsh:-10.5};
    const walkableMaterials=['ground','meadow','grassSun','grassShade','meadowPath','cutGrass','yardEarth',
      'yardVerge','padStone','stoneLip','path','pathShade','pathEdge','brick','brickJoint','sill','yardBrick','gateJoint','bankTrack','bankGravel',
      'bridgeSetts','bridgeSoil','dikeWalk','dikeVerge',
      'meadow','fieldGrass','fieldShade'];
    const walkable=new Set(walkableMaterials);

    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    function channel(chain) {
      return u=>{
        let i=1;
        while(i<chain.length-1&&u>chain[i][0])i++;
        const [a,v]=chain[i-1],[b,w]=chain[i];
        return mix(v,w,clamp((u-a)/(b-a)));
      };
    }
    const northAt=channel(north),middleAt=channel(middle),overAt=channel(over),southAt=channel(south);
    const banks={northAt,middleAt,overAt,southAt};

    function inside(points) {
      const loU=Math.min(...points.map(p=>p[0])),hiU=Math.max(...points.map(p=>p[0]));
      const loV=Math.min(...points.map(p=>p[1])),hiV=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<loU||u>hiU||v<loV||v>hiV)return false;
        let hit=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))hit=!hit;
        }
        return hit;
      };
    }

    function ribbon(points,reach) {
      const tile=96,bins=new Map();
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v;
        const len=Math.hypot(du,dv),segment={u,v,z,du,dv,len,along,dz:h-z};
        along+=len;
        for(let j=Math.floor((Math.min(u,a)-reach)/tile);j<=Math.floor((Math.max(u,a)+reach)/tile);j++) {
          for(let k=Math.floor((Math.min(v,b)-reach)/tile);k<=Math.floor((Math.max(v,b)+reach)/tile);k++) {
            const key=j*128+k;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let d2=reach*reach,nearest=null;
        for(const s of bins.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-s.u,b=v-s.v,t=clamp((a*s.du+b*s.dv)/(s.len*s.len));
          const d=(a-s.du*t)**2+(b-s.dv*t)**2;
          if(d>=d2)continue;
          d2=d;
          nearest={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.along+t*s.len};
        }
        return nearest;
      };
    }
    const field=inside(dry),millYard=inside(yards),yardGrass=inside(orchard);
    const mainPath=ribbon(walk,24),sidePath=ribbon(alternate,15);
    const nearLanding=ribbon(bridgeNear,20),farLanding=ribbon(bridgeFar,14);
    const [landingU,landingV]=yardBridge.at(-1);
    const brickWalk=ribbon([[landingU,landingV],[63.3,-18],[69,-11],[76,0],[147,2]],18);
    const millApproach=ribbon([[82,9],[79,27],[67,52],[57,73],[53,91]],10);
    const wheelRace=ribbon(race,15),millTail=ribbon(tail,16);
    const landingBoard=ribbon([[-104,202,0],[-56,209,0],[-13,217,0]],14);
    const servicePaths=[
      [[-101,-147],[-77,-129],[-59,-104],[-30,-99],[14,-56],[24,-31]],
      [[-70,171],[-48,147],[-7,129],[19,116],[29,91]],
    ].map(points=>ribbon(points,11));

    function basinWidth(u,v,tier) {
      const q=.6*Math.sin(u/123+tier)+.4*Math.sin(u/37+tier*.78);
      return v+q*(tier===0?2.2:3.4);
    }
    function basinsAt(u) {
      return {
        neder:[basinWidth(u,northAt(u)+26,0),basinWidth(u,middleAt(u)-30,1)],
        over:[basinWidth(u,middleAt(u)+29,2),basinWidth(u,overAt(u)-33,3)],
      };
    }

    function wetRange(u,v,lo,hi,group,broad,fine) {
      if(v<lo||v>hi)return null;
      const d=Math.min(v-lo,hi-v);
      const band=group==='neder'?9.0:8.2;
      const current=d*2/(hi-lo)+(broad-.5)*.15;
      const material=d<band&&fine>.38?group+'Shallow':d<23&&broad>.50?group+'Light':
        current>.76?group+'Deep':group+'Blue';
      return {z:waterLevels[group],material};
    }

    function bankSlope(v,axis,crest,edge,water,broad,fine) {
      const d=Math.abs(v-axis);
      const z=mix(crest,water,ease((d-12)/(edge-12)));
      const material=d<5.8?'bankTrack':d<12?'cutGrass':
        d<18&&fine>.54?'grassShade':fine>.57?'reedDry':broad>.49?'reedFloor':'wetSoil';
      return {z,material};
    }

    function polders(u,v,broad,fine) {
      const edge=southAt(u),d=v-edge;
      if(Math.abs(d)<=11.4+2.2*broad) {
        return {z:waterLevels.polder,material:Math.abs(d)>8.4?'polderShallow':broad>.5?'polderBlue':'polderShade'};
      }
      if(d>0) {
        const z=mix(-10.5,0,ease((d-13)/45));
        return {z,material:d<19?fine>.46?'reedFloor':'wetSoil':fine>.63?'reedDry':'grassShade'};
      }
      const mouth=u+.130*(v-edge);
      const interval=135;
      const plot=Math.floor((mouth+361)/interval);
      const stagger=3*Math.sin(plot*6.7)+2.2*Math.sin((v-edge)/83+plot);
      const width=plot%4===0?8.5:6.1+(plot%3)*.65;
      const lane=Math.abs(mod(mouth+361+stagger+interval/2,interval)-interval/2);
      if(lane<width&&d> -850+(plot%5)*28)
        return {z:waterLevels.polder,material:lane>width-2.6?'polderShallow':fine>.56?'polderBlue':'polderShade'};
      const cross=plot%5===1&&Math.abs(d+293)<5&&lane<interval*.33&&lane>8;
      if(cross)return {z:waterLevels.polder,material:'polderBlue'};
      const z=-10.5+(broad-.49)*2.4;
      return {z,material:lane<width+5||d> -22?'reedFloor':fine>.67?'grassSun':
        plot%3===0?'fieldShade':plot%3===1?'fieldGrass':'cutGrass'};
    }

    function marsh(u,v,axis,broad,fine) {
      const d=v-axis;
      const channels=[[63,29],[130,20],[214,33],[329,21],[451,37]];
      for(const [offset,width] of channels) {
        const center=offset+12*Math.sin(u/173+offset*.05)+8*Math.sin(u/48+offset*.07);
        const q=Math.abs(d-center);
        if(q<width*.57&&broad+fine*.25>.27)
          return {z:waterLevels.marsh,material:q>width*.42?'marshShallow':'marshBlue'};
      }
      return {z:d<48?-3.5:-7+(broad-.45)*3.1,
        material:d<46?fine>.51?'reedDry':'reedFloor':fine>.58?'marshGrass':broad<.43?'willowShade':'fieldShade'};
    }

    function bankTerrain(u,v,broad,fine) {
      const n=northAt(u),m=middleAt(u),o=overAt(u);
      const [nl,nh]=[basinWidth(u,n+26,0),basinWidth(u,m-30,1)];
      const [ol,oh]=[basinWidth(u,m+29,2),basinWidth(u,o-33,3)];
      const blue=wetRange(u,v,nl,nh,'neder',broad,fine)??wetRange(u,v,ol,oh,'over',broad,fine);
      if(blue)return blue;
      if(v>nh&&v<ol)return bankSlope(v,m,-3.5,v<m?m-nh:ol-m,v<m?-10.5:-7,broad,fine);
      if(v>=oh&&v<o+31)return bankSlope(v,o,0,v<o?o-oh:31,v<o?-7:-7,broad,fine);
      if(v>=o+31)return marsh(u,v,o,broad,fine);
      if(v>n-16) {
        return {z:mix(0,-10.5,ease((v-n+1)/(nl-n+1))),
          material:v<n+4?'cutGrass':fine>.58?'reedDry':broad>.47?'reedFloor':'peat'};
      }
      if(v<southAt(u)+51)return polders(u,v,broad,fine);
      return {z:0,material:fine>.61?'grassSun':broad<.39?'grassShade':'meadow'};
    }

    function sample(u,v) {
      const broad=noise(u/96,v/79+7),fine=noise(u/31+9,v/27),grain=hash(Math.round(u/cell),Math.round(v/cell));
      let {z,material}=bankTerrain(u,v,broad,fine);
      if(field(u,v)) {
        z=0;
        material=fine>.61?'grassSun':broad<.36?'grassShade':'meadow';
      }
      if(millYard(u,v)) {
        z=0;
        material=fine>.6?'yardVerge':'yardEarth';
      }
      if(yardGrass(u,v)) {
        z=0;
        material=fine>.53?'yardVerge':'cutGrass';
      }
      for(const [a,b,w,d] of station) {
        if(Math.abs(u-a)>w||Math.abs(v-b)>d)continue;
        z=0;
        material=u<-69&&v>-147&&v<-103&&mod(v+146,17.5)<10.5?'plotSoil':'yardEarth';
      }
      for(const at of servicePaths) {
        const p=at(u,v);
        if(p&&p.d<5.2){z=0;material='pathShade';}
      }
      const board=landingBoard(u,v);
      if(board&&board.d<6.7){z=0;material='bankGravel';}
      const direct=mainPath(u,v),branch=sidePath(u,v);
      if(branch&&branch.d<7.1){z=0;material=branch.d>4?'pathEdge':'pathShade';}
      if(direct&&direct.d<15.4){z=0;material=direct.d>11.8?'pathEdge':fine>.59?'pathShade':'path';}
      const near=nearLanding(u,v),far=farLanding(u,v);
      if(near&&near.d<9.8) {
        z=0;
        material=near.d>6.1?'pathEdge':near.along>201?'dikeWalk':'path';
      }
      if(far&&far.d<9.6) {
        z=-3.5;
        material=far.d>6.0?'dikeVerge':'dikeWalk';
      }
      for(const [a,b,w,d,h] of [[598,247,20,11,0],[444,464,20,13,-3.5]]) {
        const rim=Math.hypot((u-a)/w,(v-b)/d);
        if(rim>1.21||waterKeys.has(material))continue;
        if(rim<=.84) {
          z=h;
          material=mod(u-.22*v+500,12.25)<3.5?'dikeWalk':'bridgeSetts';
        } else if((near&&near.d<=6.1)||(far&&far.d<=6.0)) {
          z=h;
          material='dikeWalk';
        } else {
          z=mix(h,z,ease((rim-.84)/.37));
          material=rim<1.09?'bridgeSoil':'peat';
        }
      }

      const mainMill=Math.hypot(u-29,v-73);
      if(mainMill<42) {
        z=3.5*(1-ease((mainMill-34)/8));
        material=mainMill<34?'padStone':mainMill<37.6?'stoneLip':'yardEarth';
      }
      for(const [x,y,radius] of mills) {
        const d=Math.hypot(u-x,v-y),edge=radius+12.5;
        if(d>edge)continue;
        z=d<radius+3.5?0:mix(0,z,ease((d-radius-3.5)/9));
        material=d<radius+3.5?'padStone':fine>.48?'cutGrass':'grassShade';
      }
      if(u>727&&u<768&&v>592&&v<624) {
        z=0;
        material='yardEarth';
      }
      const side=brickWalk(u,v);
      if(side&&side.d<12.2) {
        z=0;
        const joint=mod(u-500,10.5)<3.52&&mod(v-1.75,14)<10.6;
        material=joint?'brickJoint':'brick';
      }
      const entry=millApproach(u,v);
      if(entry&&entry.d<6.7) {
        z=0;
        material=entry.d<4.3?'bankTrack':'pathEdge';
      }
      const approachCenter=mix(landingV,0,ease((u-landingU)/(71-landingU)));
      const approachWidth=mix(6.4,25.6,ease((u-57)/14))*mix(1,.42,ease((u-75)/21));
      if(u>=73&&u<=77&&Math.abs(v)<=24.4) {
        z=0;
        material='sill';
      } else if(u>=landingU&&u<=96&&Math.abs(v-approachCenter)<=approachWidth) {
        z=0;
        const joint=mod(u+500,10.5)<3.5&&mod(v+7,14)<10.5;
        material=Math.abs(v-approachCenter)>approachWidth-2.8?'pathEdge':joint?'gateJoint':'yardBrick';
      }
      if(u>82&&u<=101&&Math.abs(v)<=9.2) {
        z=0;
        material='brick';
      }
      const head=wheelRace(u,v),exit=millTail(u,v);
      const millWater=head&&(!exit||head.d<=exit.d)?head:exit;
      const narrow=ease((v-4)/10)*ease((43-v)/6)*ease((u-4)/13);
      const flowWidth=mix(5.7,3.35,narrow);
      const nearYardBridge=u<55&&v>-38&&v<15;
      if(millWater&&millWater.d<flowWidth+3&&(u<43||nearYardBridge)&&mainMill>34&&
        (millWater.d<flowWidth||!waterKeys.has(material))) {
        z=millWater.d<flowWidth?millWater.z:mix(millWater.z,Math.max(z,-3.5),ease((millWater.d-flowWidth)/3.3));
        if(millWater.d>=flowWidth)material='wetSoil';
        else if(nearYardBridge&&u>=39&&v<5)material='yardRace';
        else material=grain>.68?'raceShallow':'raceBlue';
      }
      if(Math.abs(u-32)<7.5&&Math.abs(v-35)<3.75&&mainMill>34) {
        z=-7;
        material='raceBlue';
      }
      if((u>=41.5&&u<=45.6&&Math.abs(v+13.3)<=8.15)||(u>=54.5&&u<=59.1&&Math.abs(v+26.1)<=8.4)) {
        z=0;
        material='padStone';
      }
      if(u>=55&&u<=1078&&Math.abs(v)<=190.5) {
        z=0;
        if(!walkable.has(material))material='meadow';
      }
      return {z,material};
    }

    const level=z=>Math.max(-5,Math.min(2,Math.round(z/cell)));
    const terrain={base:'land',color:colors.fieldGrass,colors,walkableMaterials,sample,banks,basinsAt,waterLevels,bridge,
      features:[{shape:'area',level:0,material:'meadow',points:dry.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {
        return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;
      },
      build(renderer,camera) {
        const origin=5,half=365,width=half*2+1,area=width*width;
        const grid=createFieldTerrainGrid(half,cell);
        const palette={},names=[],waterColors=[];
        const waterGroups=Object.fromEntries(Object.keys(waterMaterials).map(name=>[name,[]]));
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const shades=[.72,.82,.91,.99,1.045].map(t=>rgb.reduce((a,c)=>(a<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(!waterKeys.has(name))continue;
          waterColors.push(...shades);
          const group=Object.keys(waterMaterials).find(key=>waterMaterials[key].includes(name));
          if(!name.endsWith('Shallow'))waterGroups[group].push(...shades);
        }
        const height=new Uint8Array(area),top=new Uint16Array(area),facing=new Uint16Array(area);
        let highest=origin;
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const u=500+(row-half)*cell,v=(half-col)*cell,i=row*width+col;
          const {z,material}=sample(u,v),slot=palette[material],grain=hash(row,col);
          const soft=noise(u/74,v/61),wet=waterKeys.has(material);
          const h=height[i]=origin+level(z);
          const tone=material==='sill'?(u>=71&&u<=76.5?4:3):
            wet?2.73+(soft-.48)*.81:2.85+(soft-.47)*.62+(grain-.52)*.92;
          top[i]=slot+Math.min(4,Math.max(1,Math.round(tone)));
          facing[i]=wet?palette.wetSoil+1:material==='padStone'||material==='stoneLip'?palette.stoneLip+1:slot+2;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i)=>facing[i]);
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...baked,materialAt,banks,basinsAt,waterColors,waterGroups,waterLevels,race,tail,bridge,
          isWater(u,v) {return waterKeys.has(materialAt(u,v));}};
      },
    };

    const box=(x,y,z,a,b,c,ink,round=0)=>'b '+[x,y,z,a,b,c,round,ink].join(' ');
    const rod=(...values)=>'l '+values.join(' ');
    const assets=[],props=[],supportZ=-10.5;
    const bridgeColors={
      ash:['#898b81','#b0ab9a','#d2cbb6'],wood:['#5e594c','#8b7c66','#ab9b80'],
      deep:['#515750','#73746a','#999482'],iv:['#a2a69a','#e1dbca','#f3efdb'],
    };

    for(let i=1;i<bridge.length;i++) {
      const [u,v,z]=bridge[i-1],[a,b,h]=bridge[i];
      const du=a-u,dv=b-v,length=Math.hypot(du,dv),half=length/2;
      const at=t=>mix(z,h,t)-supportZ;
      const parts=[],planks=Math.ceil(length/4.65);
      for(let j=0;j<planks;j++) {
        const t=(j+.5)/planks,y=(t-.5)*length;
        parts.push(box(0,y,at(t)-.7,6.2,length/(2*planks)+.48,1.0,j%5===0?'wood':'ash'));
      }
      for(const s of [-1,1]) {
        parts.push(rod(s*6.3,-half-.42,at(0)-.5,s*6.3,half+.42,at(1)-.5,1.1,'deep'));
        parts.push(rod(s*6.8,-half-.55,at(0)+5.55,s*6.8,half+.55,at(1)+5.55,1.10,'iv'));
        parts.push(rod(s*6.8,-half-.55,at(0)+3.12,s*6.8,half+.55,at(1)+3.12,.82,'iv'));
        const steps=Math.ceil(length/13);
        for(let j=0;j<=steps;j++) {
          const t=j/steps,y=(t-.5)*length;
          parts.push(rod(s*6.8,y,at(t)-.2,s*6.8,y,at(t)+5.5,1.13,'iv'));
        }
      }
      const stations=i===bridge.length-1?[.40]:[.33,.78];
      for(const t of stations) {
        const y=(t-.5)*length;
        for(const s of [-1,1])parts.push(rod(s*4.6,y,0,s*4.2,y,at(t)-.65,1.42,'deep'));
        parts.push(rod(-4.8,y,at(t)-2,4.8,y,at(t)-2,1.03,'wood'));
      }
      const label='nl-white-bridge-'+i;
      const facing=heading+Math.atan2(dv,du)*180/Math.PI;
      assets.push({label,parts,colors:bridgeColors,surface:true,bounds:{radius:Math.ceil(half)+3,height:22}});
      props.push({label,at:[[(u+a)/2,(v+b)/2,1,facing,null,1,supportZ]]});
    }
    return {terrain,assets,props};
  }

  function kinderdijkYard(ground) {
    const colors = {
      ink:["#302b29","#4a4037","#625347"], wood:["#564438","#80634d","#a58664"],
      tan:["#837356","#a38f6a","#c1aa84"], ash:["#6c6657","#8d8572","#ada58e"],
      iv:["#a19b83","#cbc5ae","#e2ddc3"], deep:["#354448","#526160","#70827b"],
      slate:["#453f3a","#62564b","#827365"], clay:["#715449","#9e6955","#bb8d68"],
      tea:["#465a41","#667755","#86976b"], moss:["#526445","#71855b","#91a478"],
      lime:["#6c7750","#899c63","#aeb289"], steel:["#5a7067","#7d9082","#a5b19a"],
      sea:["#355862","#557d84","#789c9c"], sky:["#68888b","#9ab2ad","#c2cdbe"],
      gold:["#755d42","#9d885f","#b8a679"], foam:["#929d94","#bec6b9","#dedcc6"],
    };
    const assets=[], props=[];

    function register(label,origin,unit,radius,height,draw,surface=false) {
      const parts=[];
      const row = values => values.map(value=>Number((value/unit).toFixed(3))).join(" ");
      const point = (u,v,z) => [origin[1]-v,u-origin[0],z];
      function block(a,b,c,d,z,h,material) {
        if (b<=a || d<=c || h<=z) return;
        parts.push(`b ${row([...point((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/2,(b-a)/2,(h-z)/2])} 0 ${material}`);
      }
      function line(a,b,r,material) {
        parts.push(`l ${row([...point(...a),...point(...b),r])} ${material}`);
      }
      function oval(u,v,z,ru,rv,rz,material) {
        parts.push(`e ${row([...point(u,v,z),rv,ru,rz])} ${material}`);
      }
      draw({block,line,oval});
      const asset={label,parts,colors,bounds:{radius,height},surface};
      assets.push(asset);
      return asset;
    }
    const place=(asset,u,v,size,z)=>props.push({label:asset.label,at:[[u,v,size,309,null,1,z]]});
    function gate() {
      const asset=register("nl-blokweer-gate",[76,0],1.55,41,16,({block,line})=>{
        const [landingU,landingV]=yardBridge.at(-1);
        // The rail on the bridge side meets its landing post. The opposite wing follows the yard edge.
        const wings=[
          [[landingU,landingV-yardBridgeRailOffset,4.45],[63.5,-29.8,5.7],[71,-26,6.6],[71,-44,6.25],[64,-52,5.8]],
          [[71,26,6.6],[72,37,6.25],[76,47,5.8],[80,55,5.4]],
        ];
        for(const v of [-26,26]) {
          block(69.65,72.35,v-1.55,v+1.55,0,10,"ink");
          block(69.7,72.1,v-1.4,v+1.4,9.6,10.9,"wood");
        }
        wings.forEach((posts,wing)=>{
          for(let i=1;i<posts.length;i++) {
            const a=posts[i-1],b=posts[i];
            line(a,b,1.03,"slate");
            line([a[0],a[1],a[2]*.44],[b[0],b[1],b[2]*.44],.92,"wood");
          }
          for(const [u,v,h] of posts.slice(wing===0?1:0)) {
            if(u===71&&Math.abs(v)===26)continue;
            block(u-1.12,u+1.12,v-1.12,v+1.12,0,h+1.25,"ink");
          }
        });
        block(70.65,72.11,-31.9,-27,5.65,7.95,"ash");
      });
      asset.lattice=true;
      return {label:asset.label,at:[[76,0,1.55,309,null,1,0]]};
    }
    if (!ground) return {fort:gate(),assets};

    const footbridge=register("nl-yard-footbridge",[37,-19.5],1.28,18,13,({block,line})=>{
      const points=yardBridge;
      for (let i=0;i<points.length-1;i++) {
        const [a,v,z]=points[i],[b,w,h]=points[i+1];
        for (let u=a;u<b;u+=1.9) {
          const t=(u-a)/(b-a), mid=v+(w-v)*t, top=z+(h-z)*t;
          block(u,Math.min(u+1.95,b),mid-5.7,mid+5.7,top-.8,top+.7,Math.round(u/1.9)%3===0?"tan":"iv");
        }
        for (const side of [-yardBridgeRailOffset,yardBridgeRailOffset]) {
          line([a,v+side,z+4.45],[b,w+side,h+4.45],.7,"tan");
        }
      }
      for (const [u,v,z] of points) for (const side of [-yardBridgeRailOffset,yardBridgeRailOffset]) {
        block(u-.83,u+.83,v+side-.76,v+side+.76,z-.85,z+4.75,"wood");
      }
    });
    footbridge.lattice=true;
    place(footbridge,37,-19.5,1.28,0);

    function cottage(label,u,v,w,d,wallH,rise,roofColor,base) {
      const size=1.43;
      const asset=register(label,[u,v],size,29,26,({block,line})=>{
        const a=u-w/2,b=u+w/2,c=v-d/2,e=v+d/2;
        block(a,b,c,e,-1.2,2.05,"iv");
        block(a,b,c,e,1.4,wallH,"wood");
        for (let h=4;h<wallH;h+=2.6) {
          block(b-.45,b+.42,c+.2,e-.2,h,h+.62,"ink");
          block(a+.2,b-.2,e-.4,e+.38,h,h+.59,"ink");
        }
        for (let f=0;f<1;f+=.13) {
          const inset=d/2*f,z=wallH+rise*f;
          block(a-.05,b+.05,c+inset,e-inset,z-.45,z+rise*.145,"slate");
          for (const side of [-1,1]) {
            const edge=v+side*(d/2-inset);
            block(a-1.5,b+1.6,edge-1.65,edge+1.65,z-.29,z+rise*.16,roofColor);
            if (f>.02 && f<.76) for (let j=a+3;j<b-2;j+=7.2) {
              block(j+f*2,j+f*2+1.6,edge-.7,edge+1.05,z+.30,z+rise*.16+.18,"slate");
            }
          }
        }
        line([a-1.3,v,wallH+rise],[b+1.6,v,wallH+rise],.92,"slate");
        block(b-.5,b+1.1,v-2.5,v+4.0,0,wallH-.7,"iv");
        block(b+.6,b+1.65,v-1.63,v+3.04,1.55,wallH-1.65,"tea");
        block(b+1.45,b+1.9,v-.57,v+.2,6.0,6.85,"wood");
        for (const x of [u-7,u+7]) {
          block(x-2.9,x+2.9,e-.15,e+1.2,wallH*.34,wallH*.78,"iv");
          block(x-1.95,x+1.95,e+.75,e+1.55,wallH*.43,wallH*.70,"sea");
          block(x-.35,x+.35,e+1.35,e+1.6,wallH*.43,wallH*.70,"iv");
        }
      });
      place(asset,u,v,size,base);
    }
    cottage("nl-millers-cottage",-48,-107,42,31,12.2,9.7,"clay",0);
    cottage("nl-yard-shed",-106,-145,29,21,9,5.7,"slate",0);
    cottage("nl-water-side-shed",752,605,35,17,8.6,4.5,"slate",1);

    const garden=register("nl-yard-beds",[-70,-133],1.38,23,8,({block,oval,line})=>{
      for (let i=0;i<3;i++) {
        const v=-154+i*16;
        block(-85,-56,v-6,v+5,-.4,.55,"tan");
        for (const x of [-83,-76,-69,-62]) for (const delta of [-2.5,2.5]) {
          oval(x,v+delta,1,1.3,1.45,1.0,i===1?"lime":"moss");
        }
        line([-84,v-6,.7],[-56,v-6,.7],.43,"wood");
        line([-84,v+5,.65],[-56,v+5,.65],.43,"wood");
      }
    },true);
    place(garden,-70,-133,1.38,0);

    const yardFence=register("nl-low-yard-fence",[-24,-104],1.31,25,11,({line,block})=>{
      for (const v of [-126,-105,-85]) {
        block(-25.8,-23.65,v-1.2,v+1.2,0,7.1,"ink");
      }
      for (const h of [2.55,5.7]) line([-24.7,-126,h],[-24.7,-85,h],.7,"wood");
    });
    place(yardFence,-24,-104,1.31,0);

    const bench=register("nl-yard-bench",[0,0],1.12,12,9,({block,line})=>{
      block(-3,3,-6.7,6.7,3.0,3.9,"iv");
      for (const v of [-5.4,5.4]) {
        line([-2.4,v,0],[-2.4,v,3.55],.46,"ink");
        line([2.4,v,0],[2.4,v,7],.46,"ink");
      }
      for (const z of [5.0,6.55]) block(2.2,3.15,-6.7,6.7,z,z+.74,"iv");
    });
    for (const [u,v] of [[-15,-70],[-18,120],[-62,143]]) place(bench,u,v,1.12,0);

    const shrub=register("nl-pollarded-willow",[0,0],1.3,22,31,({oval,line})=>{
      line([0,0,0],[1.2,-.25,13.9],1.8,"wood");
      for (const [u,v,z,ru,rv,m] of [[0,0,17.8,8,8,"tea"],[5,1,19.2,7,6.2,"steel"],
        [-3,4.5,21.6,5.9,6.2,"moss"],[-3,-4,16.8,6.4,5.8,"tea"],[2.8,-5.5,22.5,6.1,5.5,"steel"]]) {
        line([.75,-.22,9.2],[u,v,z-2],.62,"wood");
        oval(u,v,z,ru,rv,4.3,m);
      }
    });
    const reeds=register("nl-bank-reeds",[0,0],1.15,16,18,({line,oval})=>{
      for (const [u,v,h,m] of [[-6,2,7.9,"tea"],[-3,2,9.9,"moss"],[-1,-2,6.9,"lime"],
        [2,1,10.8,"moss"],[3,4,5.6,"lime"],[-5,-3,4.7,"tea"],[7,0,7,"moss"]]) {
        line([u,v,0],[u+2.65,v+.5,h],.55,m);
        line([u+.75,v,2.2],[u+3.7,v-1.6,h*.57],.4,"lime");
        oval(u+2.65,v+.5,h,.56,.52,1.1,"gold");
      }
    },true);
    for (const [u,v,size] of [[-112,-89,1.27],[-77,-82,.93],[122,278,1.32],[162,285,.83],
      [376,265,1.12],[401,267,.76],[775,249,1.19],[1005,263,1.2],[304,490,.87],
      [755,499,1.25],[939,681,.88],[-78,186,1.0],[720,-335,1.03]]) {
      const material=ground.materialAt(u,v);
      if (!ground.isWater(u,v) && !/path|dock|road|walk|pave|brick/i.test(material))
        place(shrub,u,v,size);
    }
    const reedBank = [
      [52,250,.77,4],[159,277,1.02,5],[281,274,.95,4],[390,270,1.05,6],[518,261,1.11,3],
      [676,242,.8,4],[786,240,1.14,5],[932,240,.77,5],[1004,242,1.02,3],
      [40,445,.89,6],[184,450,1.22,5],[305,446,1.11,6],[386,445,.83,3],
      [507,443,.91,5],[675,433,1.12,7],[800,433,.77,6],[878,439,1.04,4],
      [298,628,1.04,5],[475,609,1.16,6],[615,585,1.0,4],[783,581,1.16,6],
      [123,-276,.8,3],[251,-300,1.03,4],[363,-301,.92,5],[504,-310,1.06,6],[656,-313,.78,3],
    ];
    const offsets=[[0,0],[-7,-1],[9,3],[-15,4],[18,-4],[-24,1],[28,-3]];
    for (const [u,v,scale,count] of reedBank) {
      for (const [i,[du,dv]] of offsets.slice(0,count).entries()) {
        const x=u+du,y=v+dv,material=ground.materialAt(x,y);
        if ((!ground.isWater(x,y) && !/path|track|ditchBed/i.test(material)) || /Shallow/.test(material))
          place(reeds,x,y,scale*(.75+i*.076));
      }
    }

    const landing=register("nl-visitor-landing",[-76,219],1.43,28,17,({block,line})=>{
      for (let u=-100;u<-53;u+=3.5) block(u,u+3.55,227,236,5.8,7.4,"wood");
      for (let v=202;v<227;v+=2.9) block(-81,-72,v,v+2.9,5.6+(v-202)*.016,6.95+(v-202)*.016,"tan");
      for (const u of [-98,-84,-66,-54]) for (const v of [227.4,235.2]) {
        line([u,v,.1],[u,v,9.2],.82,"ink");
      }
    },true);
    place(landing,-76,219,1.43,-10.5);

    const boat=register("nl-boezem-passenger-boat",[0,0],1.45,25,15,({block,oval,line})=>{
      oval(.4,0,.7,19.9,4.6,1.14,"deep");
      oval(1.2,0,2.0,19.2,4.06,1.15,"foam");
      block(-13.2,10.7,-3.15,3.15,1.6,5.12,"sea");
      block(-13.5,11,-3.65,3.65,4.75,5.91,"foam");
      block(10.6,16.7,-2.89,2.89,1.4,3.49,"foam");
      for (const u of [-10.1,-6.22,-2.34,1.54,5.42,9.3]) {
        block(u,u+.74,3,3.5,2.35,4.88,"foam");
      }
      line([-17,2.65,2.46],[-13.1,3.13,2.46],.58,"iv");
    });
    for (const [u,v,size] of [[363,343,1.24],[807,379,1.46]]) {
      if (ground.isWater(u,v)) place(boat,u,v,size,ground.elevation(u,v));
    }
    return {fort:gate(),assets,props};
  }

  const kinderdijkMills = (() => {
    const assets = [], props = [], axes = [];
    const waterAxis = {u:32,v:35,z:3.5,radius:11.5,level:-7};
    const radians = angle => angle * Math.PI / 180;
    const colors = {
      iv:["#a7a592","#c8c6b1","#e5e1cd"], foam:["#c2bfaa","#e2e0ce","#f3efe0"],
      ash:["#82837b","#969a90","#b1b3a8"], steel:["#535d60","#697377","#858e8f"],
      slate:["#454e53","#5a6264","#777c7b"], deep:["#30373a","#414748","#585c5a"],
      ink:["#212a2a","#2a3131","#414746"], plum:["#262923","#333934","#464d47"],
      moss:["#2c493d","#426052","#587564"], sea:["#38554b","#5e7771","#899c91"],
      ice:["#687779","#89999a","#aab4ae"], clay:["#6f5244","#8b6b55","#ae8a6d"],
      wood:["#584a3e","#6e5b47","#8b755a"], tea:["#6b5c47","#857253","#a58e66"],
      tan:["#6d5c43","#907a5a","#ab9270"], gold:["#806747","#9b825d","#b49870"],
    };
    const fixed = number => +number.toFixed(3);
    const recipe = (kind, values, material) => `${kind} ${values.map(fixed).join(" ")} ${material}`;

    function sculpture(label,u,v,z,size,heading,bounds,offset=0) {
      const parts = [];
      const cos = Math.cos(radians(heading)), sin = Math.sin(radians(heading));
      const local = (a,b,h) => [-a*sin-b*cos,a*cos-b*sin,h+offset];
      function line(a,b,radius,material) {
        parts.push(recipe("l",[...local(...a),...local(...b),radius],material));
      }
      function slice(corners,bottom,top,material) {
        const points = corners.map(([a,b]) => local(a,b,0));
        const first = Math.ceil(Math.min(...points.map(point => point[1])));
        const last = Math.floor(Math.max(...points.map(point => point[1])));
        for (let y=first;y<=last;y++) {
          const intersection = [];
          for (let i=0;i<points.length;i++) {
            const [x0,y0] = points[i], [x1,y1] = points[(i+1)%points.length];
            if (y0===y1 || y<Math.min(y0,y1) || y>Math.max(y0,y1)) continue;
            intersection.push(x0+(x1-x0)*(y-y0)/(y1-y0));
          }
          if (intersection.length<2) continue;
          const min = Math.min(...intersection), max = Math.max(...intersection);
          parts.push(recipe("b",[(min+max)/2,y,(bottom+top)/2+offset,
            (max-min)/2+.06,.5,(top-bottom)/2,0],material));
        }
      }
      function block(a0,a1,b0,b1,z0,z1,material) {
        slice([[a0,b0],[a1,b0],[a1,b1],[a0,b1]],z0,z1,material);
      }
      function save() {
        assets.push({label,parts,bounds,colors});
        props.push({label,at:[[u,v,size,309,null,1,z]]});
      }
      return {line,slice,block,save};
    }

    function windshaft(model,u,v,floor,size,heading,tilt,extension,height,radius,phase,back) {
      const rise = Math.sin(radians(tilt));
      const angle = radians(heading);
      model.line([back,0,height-(extension-back)*rise],[extension,0,height],
        size===1?1.4:1.22,"wood");
      axes.push({u:u+size*extension*Math.cos(angle),v:v+size*extension*Math.sin(angle),
        z:floor+size*height,size,heading,tilt,radius:size*radius,phase});
    }

    function blokker() {
      const u=29,v=73,floor=3,heading=36;
      const model=sculpture("nl-de-blokker",u,v,0,1,heading,{radius:38,height:74},floor);
      const {line,slice,block}=model;
      const skirt = [[25,14],[18,23],[-18,23],[-25,14],[-25,-14],[-18,-23],[18,-23],[25,-14]];
      slice(skirt,-3,.5,"ash");
      slice(skirt,0,4.5,"iv");
      slice(skirt.map(([a,b])=>[a*.98,b*.98]),0,1.5,"ash");
      slice(skirt,4.5,7.5,"deep");
      for (let z=7;z<=34;z++) {
        const scale=1-(z-5)*.0165;
        const corners=skirt.map(([a,b])=>[a*scale,b*scale]);
        const seam=z%4===3;
        slice(corners,z-.5,z+.49,seam?"slate":"steel");
        slice([[0,0],...corners.slice(2,7)],z-.5,z+.49,seam?"deep":"slate");
      }
      for (const b of [-15,-8,7.5,14.5]) {
        line([24.5,b,5.7],[14.4,b*.58,28.5],.7,"slate");
      }
      // The door and green shutter share the pitched face. The open leaf stays outside the frame.
      block(22,28,-7,5,-3,1.5,"iv");
      block(17.5,25,-7.5,5.5,1.5,16.75,"foam");
      block(21,26,-5,3,2,12.8,"void");
      block(16.6,21,-5.5,3.5,2,12.8,"ink");
      block(22.5,25.3,-5,3,13.6,16.2,"ice");
      line([25,-1,13.5],[25,-1,16.6],.68,"foam");
      slice([[23.8,4.1],[29.2,8.4],[29.7,7.3],[24.6,3.4]],1.9,12.6,"foam");
      line([29.2,8.15,2.5],[29.2,8.15,12],.73,"moss");
      line([25.3,4.9,9.7],[28.5,7.35,9.7],.74,"ice");
      block(18.2,23.2,-18.4,-9.6,5,12.4,"deep");
      block(19.1,23.7,-16.5,-10,6,12.2,"foam");
      block(22.7,24.2,-15.5,-11.4,7,11.1,"ice");
      line([24,-13.55,7],[24,-13.55,11.4],.64,"foam");
      block(20,24.4,-19,-16.25,6,12.1,"moss");

      // Black vertical boards on the upper, pivoting house. It stops behind the sail plane.
      block(-22,15.4,-14.8,14.8,30,58.6,"deep");
      block(-22.8,15.8,-15.4,15.4,30.1,33,"ink");
      block(14.1,15.7,-14.5,14.5,35,58.7,"plum");
      for (const b of [-11,-6,0,6,11]) line([15.7,b,34],[15.7,b,58.4],.66,"ink");
      for (const a of [-19,-13,-7,-1,5,11]) line([a,14.8,33],[a,14.8,57.7],.66,"ink");
      line([-21.6,15.1,36],[14.5,15.1,36],.86,"plum");
      line([15.4,-14.7,34],[15.4,14.7,34],.86,"steel");
      block(14.2,15.8,-6.4,6.4,48.4,55.5,"ink");
      block(14,15.4,-5,5,48.3,50.2,"moss");
      block(14,15.25,-5,5,54,55.4,"iv");
      block(-14,-7,13.7,15.1,46.8,53.4,"ink");
      line([-11,15,47.2],[-11,15,52.8],.68,"ash");
      for (let z=58;z<=65;z++) {
        const half=15.4*(66-z)/8;
        block(-23,15.1,-half,0,z-.55,z+.54,"deep");
        block(-23,15.1,0,half,z-.55,z+.54,"slate");
      }
      line([-22.7,0,65],[15.25,0,65],.91,"slate");
      line([-22.7,15,58.4],[14.5,15,58.4],.91,"ash");
      line([14.5,15,58.5],[14.5,0,65.1],.85,"ash");
      line([14.5,0,65.1],[14.5,-15,58.5],.81,"steel");
      windshaft(model,u,v,floor,1,heading,14,22,57,55,10,13.8);
      model.save();
    }

    function overwaard({name,u,v,size,phase,thatch,shadow,edge,capBack,capWidth,ridge,doorB}) {
      const heading=180/3.4;
      const model=sculpture(`nl-overwaard-${name}`,u,v,0,size,heading,{radius:26,height:70});
      const {line,slice,block}=model;
      // One unit of masonry is below the historical reference plane, on the dike crown.
      const level=1/size;
      const section=radius=>Array.from({length:8},(_,i)=>{
        const t=(i+.5)*Math.PI/4;
        return [radius*Math.cos(t),radius*Math.sin(t)];
      });
      slice(section(18.9),0,level+3.8,"clay");
      slice(section(18.5),level+1.6,level+3.7,"iv");
      for (let z=4;z<=51;z++) {
        const radius=z<12?19-z/6:17-(z-12)*.175;
        const corners=section(radius);
        const stitch=z>16&&z<48&&(z+phase)%7===0;
        slice(corners,level+z-.5,level+z+.49,stitch?edge:thatch);
        slice([[0,0],...corners.slice(3,8)],level+z-.5,level+z+.49,stitch?thatch:shadow);
      }
      const doorA=16.8;
      block(14,doorA+1.6,doorB-3.3,doorB+3.3,level+1,level+12.5,"iv");
      block(16,doorA+2,doorB-2.25,doorB+2.25,level+2,level+10.6,"moss");
      block(16,doorA+2.2,doorB-2.25,doorB+2.25,level+8.2,level+10.6,"plum");
      block(14.5,doorA+2.8,doorB-4.4,doorB+4.4,0,level+1.8,"ash");
      block(-5.8,1,14,16.2,level+16,level+23.5,"ash");
      block(-4.9,-.1,15.5,17,level+17.8,level+22.2,"deep");
      line([-2.5,16.8,level+17.8],[-2.5,16.8,level+22.3],.7,"iv");
      for (const a of [-8,0,8]) line([a,16,level+10],[a*.64,10.3,level+47],.62,shadow);

      const crown=53;
      for (let z=49;z<=ridge;z++) {
        const slope=Math.max(0,(z-crown)/(ridge+1-crown));
        const nose=12.3-(z<52?52-z:0)*1.5-slope*4.4;
        const rear=capBack+slope*4.1;
        const half=capWidth*Math.sqrt(1-slope);
        const corners=[[nose,half*.7],[nose-3.3,half],[rear+2.2,half],[rear,half*.61],
          [rear,-half*.61],[rear+2.2,-half],[nose-3.3,-half],[nose,-half*.7]];
        slice(corners,level+z-.56,level+z+.55,z<=51?"deep":shadow);
        slice([[0,0],...corners.slice(0,4)],level+z-.56,level+z+.55,z<=51?"slate":thatch);
      }
      line([capBack+3.6,0,level+ridge],[8,0,level+ridge-.45],.86,edge);
      line([11,-6.3,level+52],[11,6.3,level+52],.99,"moss");
      block(10.8,12.4,-4,4,level+52,level+57.6,"ink");
      line([11.5,-3.6,level+56.7],[11.5,3.6,level+56.7],.68,"iv");
      windshaft(model,u,v,1,size,heading,12,19,crown,44,phase,10);
      model.save();
    }

    function wheelBed() {
      const {u,v,z,level}=waterAxis;
      const model=sculpture("nl-blokker-wheel-bed",u,v,level-3.5,1,0,{radius:22,height:25},3.5);
      const {line,block}=model;
      // Low masonry and stained wooden cheeks define the channel. The centre stays open to water.
      for (const [bank,inside] of [[-8.4,-4.6],[4.6,8.4]]) {
        block(-13,13,bank,inside,-3.5,2.3,"ash");
        block(-11.8,11.5,bank,inside,2.3,4.8,"wood");
        for (const a of [-10.4,9.9]) block(a-1.15,a+1.15,bank,inside,1,6.4,"deep");
      }
      for (const b of [-6.6,6.6]) {
        block(-2.1,2.3,b-1.55,b+1.55,2.2,11.5,"deep");
        line([-7,b,3.7],[-1,b,z-level-.8],1,"wood");
        line([6.6,b,3.7],[1.2,b,z-level-.8],1,"wood");
      }
      line([0,-7.2,z-level],[0,12.6,z-level],1.27,"ink");
      model.save();
    }

    blokker();
    overwaard({name:"west",u:242,v:649,size:.77,phase:18,thatch:"tea",shadow:"wood",edge:"tan",
      capBack:-11.8,capWidth:10.9,ridge:63,doorB:-2});
    overwaard({name:"middle",u:413,v:640,size:.9,phase:34,thatch:"tan",shadow:"tea",edge:"gold",
      capBack:-11.4,capWidth:10.1,ridge:64,doorB:2.2});
    overwaard({name:"east",u:704,v:607,size:.97,phase:13,thatch:"gold",shadow:"wood",edge:"tan",
      capBack:-10.6,capWidth:11.6,ridge:62,doorB:-1.6});
    wheelBed();
    return {assets,props,axes,waterAxis};
  })();

  function kinderdijkMotion(camera) {
    const radians = degrees => degrees * Math.PI / 180;
    const pitch = camera.pitch;
    const rgba = rgb => (0xff000000 | Number.parseInt(rgb.slice(4,6) + rgb.slice(2,4) + rgb.slice(0,2),16)) >>> 0;
    const ink = rgba("282137"), spar = rgba("514b45"), wood = rgba("836e59");
    const mesh = rgba("685f57"), leading = rgba("c0c1ae"), cloth = rgba("9faaa5");
    const clothShade = rgba("697d7e"), metal = rgba("c1bba5"), wheel = rgba("594a3c");
    const buffers=new Map();

    // A centred sprite patch carries the real view depth of each moving pixel.
    function paint(ctx, project, axis, scale, body, ground, scene, draw) {
      const yaw = radians(camera.heading), sin = Math.sin(yaw), cos = Math.cos(yaw);
      const anchor = point(axis.u,axis.v,axis.z);
      const reach = Math.ceil((axis.radius + 5) * scale * 1.22) + 2;
      const size = reach * 2 + 1, left = Math.round(anchor[0]) - reach, top = Math.round(anchor[1]) - reach;
      if (!buffers.has(size)) {
        const scratch = document.createElement("canvas");
        scratch.width = scratch.height = size;
        const layer = scratch.getContext("2d");
        const patch = layer.createImageData(size,size);
        buffers.set(size,{scratch,layer,patch,colors:new Uint32Array(patch.data.buffer),depths:new Float32Array(size*size)});
      }
      const {scratch,layer,patch,colors,depths}=buffers.get(size);
      colors.fill(0);
      depths.fill(-Infinity);
      const passGround = ground && ground.contactTolerance + .5 / (scale * pitch);
      function point(u,v,z) {
        const [x,y] = project(u,v);
        return [x,y-z*scale,(u-500)*cos-v*sin+pitch*z,z];
      }
      function dot(x,y,d,z,color) {
        const col = x - left, row = y - top;
        if (col < 0 || row < 0 || col >= size || row >= size || x < 0 || y < 0 ||
            x >= ctx.canvas.width || y >= ctx.canvas.height) return;
        const index = row * size + col;
        if (d < depths[index] || d < body.depthAt(x,y) - .36) return;
        if (ground && d + passGround < ground.depthAt(scene,x,y,z)) return;
        colors[index] = color;
        depths[index] = d;
      }
      function line(a,b,radius,color,minHeight=-Infinity) {
        const step = Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*1.2));
        const range = Math.max(0,Math.round(radius * scale - .24));
        for (let j=0;j<=step;j++) {
          const f=j/step, z=a[3]+(b[3]-a[3])*f;
          if (z < minHeight) continue;
          const x=Math.round(a[0]+(b[0]-a[0])*f), y=Math.round(a[1]+(b[1]-a[1])*f);
          const d=a[2]+(b[2]-a[2])*f;
          for (let oy=-range;oy<=range;oy++) for (let ox=-range;ox<=range;ox++) {
            if (ox*ox+oy*oy<=range*range) dot(x+ox,y+oy,d,z,color);
          }
        }
      }
      function triangle(a,b,c,color) {
        const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
        if (Math.abs(det)<.01) return;
        for (let y=Math.floor(Math.min(a[1],b[1],c[1]));y<=Math.ceil(Math.max(a[1],b[1],c[1]));y++) {
          for (let x=Math.floor(Math.min(a[0],b[0],c[0]));x<=Math.ceil(Math.max(a[0],b[0],c[0]));x++) {
            const q=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/det;
            const r=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/det;
            const s=1-q-r;
            if (Math.min(q,r,s)>=0) dot(x,y,q*a[2]+r*b[2]+s*c[2],q*a[3]+r*b[3]+s*c[3],color);
          }
        }
      }
      function quad(a,b,c,d,color) {
        triangle(a,b,c,color);
        triangle(a,c,d,color);
      }
      draw({point,line,quad});
      layer.putImageData(patch,0,0);
      ctx.drawImage(scratch,left,top);
      if(ctx.fortDepthPatches)ctx.fortDepthPatches.push({left,top,width:size,height:size,
        depth:Float32Array.from(depths,z=>z*scale)});
    }

    function sailPhase(axis,seconds,index) {
      const speed = [34,30,26,28][index];
      return radians(axis.phase + (seconds===null ? 0 : (seconds*speed) % 360));
    }

    function sails(ctx,project,axis,scale,body,ground,scene,seconds,index) {
      const rotation=sailPhase(axis,seconds,index);
      const head=radians(axis.heading), tilt=radians(axis.tilt);
      const sh=Math.sin(head), ch=Math.cos(head), st=Math.sin(tilt), ct=Math.cos(tilt);
      const large=index===0, radius=axis.radius, breadth=axis.size*(large ? 6.3 : 5.65);
      paint(ctx,project,axis,scale,body,ground,scene,({point,line,quad})=>{
        for (let i=0;i<4;i++) {
          const angle=rotation+i*Math.PI/2,s=Math.sin(angle),c=Math.cos(angle);
          const blade=(r,w,face=.25)=>{
            const lateral=r*c-w*s, vertical=r*s+w*c, forward=face*ct-vertical*st;
            return point(axis.u+forward*ch-lateral*sh,axis.v+forward*sh+lateral*ch,
              axis.z+vertical*ct+face*st);
          };
          const root=radius*.21, clothStart=radius*(large ? .37 : .42);
          if (i%2===0) {
            quad(blade(clothStart,.9),blade(radius-.6,.9),blade(radius-.6,breadth-.55),
              blade(clothStart,breadth-.55),i===0?cloth:clothShade);
            line(blade(clothStart,breadth-.7,.75),blade(radius-.65,breadth-.7,.75),.55,leading);
          }
          line(blade(1,0),blade(radius,0),large?1.4:1.1,ink);
          line(blade(4,0,.9),blade(radius,0,.9),.45,spar);
          line(blade(root,breadth),blade(radius,breadth),.6,ink);
          line(blade(radius,0),blade(radius,breadth),.67,mesh);
          const cross=axis.size*(large?5.3:6.4);
          for (let r=root;r<radius-.2;r+=cross)
            line(blade(r,.1,1),blade(r,breadth,1),.51,mesh);
          if (large || scale*axis.size>.62)
            line(blade(root,breadth*.51,1),blade(radius,breadth*.51,1),.38,wood);
        }
        const pin=point(axis.u+.9*ch,axis.v+.9*sh,axis.z);
        line(pin,pin,large?2.4:1.65,ink);
        const boss=point(axis.u+1.7*ch,axis.v+1.7*sh,axis.z+.8);
        line(boss,boss,large?1.5:1.15,metal);
      });
    }

    function scoopWheel(ctx,project,axis,scale,body,seconds) {
      // The mill register records 0.46 wheel turns for one turn of the sails.
      const angle = radians(19) + (seconds===null ? 0 : -(radians(34)*seconds*.46) % (Math.PI*2));
      paint(ctx,project,axis,scale,body,null,null,({point,line})=>{
        const r=axis.radius;
        const at=(a,radius,v)=>point(axis.u+radius*Math.cos(a),axis.v+v,axis.z+radius*Math.sin(a));
        const limit=axis.level+.04;
        for (const v of [-1.7,1.7]) {
          for (let i=0;i<24;i++) {
            const a=i*Math.PI/12, b=(i+1)*Math.PI/12;
            line(at(a,r,v),at(b,r,v),.85,wheel,limit);
          }
        }
        for (let i=0;i<10;i++) {
          const a=angle+i*Math.PI/5;
          line(at(a,1.2,1.7),at(a,r,1.7),.64,spar,limit);
          line(at(a,r,-2.05),at(a,r,2.05),1.12,wood,limit);
          line(at(a+.095,r*.83,2.03),at(a,r,2.03),.62,ink,limit);
        }
        line(at(0,0,1.7),at(0,0,2.4),1.35,spar,limit);
      });
    }
    return {sails,scoopWheel};
  }

  function kinderdijkWater(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const roles={neder:1,over:2,polder:4,race:8,marsh:16};
    const rawWater=new Set(ground.waterColors), byColor=new Map(), masks=new WeakMap();
    for(const [group,bit] of Object.entries(roles)) {
      for(const swatch of ground.waterGroups[group]) {
        if(!rawWater.has(swatch))continue;
        const pixel=pack(swatch);
        byColor.set(pixel,(byColor.get(pixel)??0)|bit);
      }
    }
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const {southAt,overAt}=ground.banks;
    const [wheelU,wheelV]=ground.tail[0];
    const start=-590,span=2140;
    const phase=(distance,length)=>((distance%length)+length)%length;

    return (ctx,scene,seconds)=>{
      if(seconds==null)return;
      const {width,height,scale,middle}=scene;
      let mask=masks.get(scene);
      if(!mask) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        mask=Uint8Array.from(pixels,pixel=>byColor.get(pixel)??0);
        masks.set(scene,mask);
      }

      function ripple(group,length,opacity,sample) {
        const level=ground.waterLevels[group],bit=roles[group];
        let last=-1;
        for(let d=0;d<length;d+=1.5) {
          const [u,v]=sample(d);
          if(group==='race'&&Math.hypot(u-wheelU,v-wheelV)<18)continue;
          const material=ground.materialAt(u,v);
          if(!material?.startsWith(group)||material.endsWith('Shallow'))continue;
          const z=group==='race'?ground.elevation(u,v):level;
          const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
          const pixel=y*width+x;
          if(x<0||x>=width||y<0||y>=height||pixel===last||!(mask[pixel]&bit))continue;
          ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
          ctx.fillRect(x,y,1,1);
          last=pixel;
        }
      }

      ctx.save();
      for(const [group,count,seed] of [['neder',94,0],['over',67,55]]) {
        for(let j=0;j<count;j++) {
          const i=j+seed, length=15+i*11%23;
          const head=start+phase((j+.28*Math.sin(i*1.9))*span/count+seconds*(4.8+i%7*.65),span);
          const lane=.073+(i*43%97)/96*.854;
          const opacity=(i%7===0?.35:.25)*(.79+.21*Math.cos(seconds*.66+i*.89));
          ctx.fillStyle=i%7===0?'#a4bdbc':'#8caeb1';
          ripple(group,length,opacity,d=>{
            const u=head-d,[near,far]=ground.basinsAt(u)[group];
            const v=near+(far-near)*lane+1.5*Math.sin(u*.029+i)+d*.055;
            return [u,v];
          });
        }
      }

      ctx.fillStyle='#92aca5';
      for(let i=0;i<34;i++) {
        const head=start+phase(i*span/34+seconds*(3.2+i%5*.6),span);
        ripple('polder',12+i%9,.24,d=>[head-d,southAt(head-d)+1.9*Math.sin(i)]);
      }
      for(let i=-1;i<15;i++) {
        const mouth=-361+i*135;
        for(let j=0;j<3;j++) {
          const distance=19+phase(i*61+j*192+seconds*(3.4+j),670);
          ripple('polder',8+j*3,.24,d=>{
            const offset=distance-d,u=mouth+.13*offset+Math.sin(i+j);
            return [u,southAt(u)-offset];
          });
        }
      }

      ctx.fillStyle='#94afa6';
      for(let i=0;i<52;i++) {
        const head=start+phase(i*span/52+seconds*(3.8+i%4*.52),span);
        const offset=[63,130,214,329,451][i%5];
        ripple('marsh',11+i%8,.22,d=>[head-d,overAt(head-d)+offset+4*Math.sin(i)]);
      }

      for(const path of [ground.race,ground.tail]) {
        for(let i=1;i<path.length;i++) {
          const [u,v]=path[i-1],[a,b]=path[i],du=a-u,dv=b-v,length=Math.hypot(du,dv);
          const head=phase(length*.37+i*9.8+seconds*4.1,length);
          ripple('race',Math.min(11,head),.24,d=>[u+du*(head-d)/length,v+dv*(head-d)/length]);
        }
      }
      ctx.restore();
    };
  }

  function kinderdijkFrames(renderer,fallback,assets) {
    const palettes=new Map(), materialIndices=new Map();
    function shades(colors) {
      if (!colors || palettes.has(colors)) return palettes.get(colors);
      const pixels=[0];
      for (const [material,ramp] of Object.entries(colors)) {
        if (!materialIndices.has(material)) {
          materialIndices.set(material,Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${material}`).data)-2);
        }
        for (const [index,hex] of ramp.entries()) {
          const rgb=Number.parseInt(hex.slice(1),16);
          pixels[materialIndices.get(material)+index]=(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
        }
      }
      palettes.set(colors,pixels);
      return pixels;
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,recipe:asset.parts.join(";"),palette:shades(asset.colors),frames:new Map(),
    }]));
    return (label,angle,projectedSize,stretch=1,turning=false)=>{
      const asset=models.get(label);
      if (!asset) return fallback(label,angle,projectedSize,stretch);
      const resolution=fieldSceneryResolution(projectedSize);
      // 図鑑は角度ごとに画像を蓄積せず、同じ断面と描画先を使う。
      const key=[turning?"guide":angle,resolution,stretch].join("/");
      const last=asset.frames.get(key);
      if (last?.angle!==angle) {
        const bounds=asset.bounds && {
          radius:Math.ceil(asset.bounds.radius*resolution*stretch)+2,
          height:Math.ceil(asset.bounds.height*resolution)+2,
        };
        const volume=last?.volume ?? renderer.sculpt(asset.recipe,resolution,stretch,bounds);
        const canvas=last?.canvas ?? document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.palette},angle,
          {depth:true,surface:asset.surface});
        const pixels=canvas.getContext?.("2d").getImageData(0,0,canvas.width,canvas.height).data;
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor,
          volume:turning ? volume : undefined});
      }
      return asset.frames.get(key);
    };
  }

  function screenPart(prop,ground,camera,frames,project,scale,turning=false) {
    const [[u,v,size,angle=309,,stretch=1,absolute]]=prop.at;
    const z=absolute ?? ground.elevation(u,v), yaw=camera.heading*Math.PI/180;
    const [x,y]=project(u,v), frame=frames(prop.label,camera.heading===309 ? angle : camera.heading,size*scale,stretch,turning);
    const unit=size/frame.resolution, step=unit*scale;
    const left=Math.round(x-frame.x*step), top=Math.round(y-z*scale-frame.y*step);
    const width=Math.max(1,Math.round(frame.canvas.width*step));
    const height=Math.max(1,Math.round(frame.canvas.height*step));
    const base=(u-500)*Math.cos(yaw)-v*Math.sin(yaw)+camera.pitch*z;
    return {
      base,
      paint(ctx) {ctx.drawImage(frame.canvas,left,top,width,height);},
      depthAt(x,y) {
        if (x<left || x>=left+width || y<top || y>=top+height) return -Infinity;
        const col=Math.floor((x-left+.5)*frame.canvas.width/width);
        const row=Math.floor((y-top+.5)*frame.canvas.height/height);
        const index=row*frame.canvas.width+col;
        return frame.pixels[index*4+3]>=128 ? base+frame.depth[index]*unit : -Infinity;
      },
    };
  }

  const fieldParts=kinderdijkTerrain();
  const {terrain}=fieldParts;
  const [gateDefinition]=kinderdijkYard().assets;
  registerRegionalField({
    country:"eu",id:7,key:"netherlands",place:"オランダ",name:"キンデルダイクの風車と干拓地",
    site:"アルブラッセルダム、キンデルダイク＝エルスハウトの風車網",
    landmark:"ブロクウェール博物館風車の木門",
    description:"煉瓦道に面した木門から、細い水路を渡る庭の板橋へ進む。庭の低い木柵は板橋の欄干へ折れ、脇には外の水車で水をくみ上げる風車と菜園がある。貯水路の白い橋の先には中央堤と風車の列が続く。木門と堤の幅を広げ、堤道を歩きやすい高さにそろえた。",
    sources:[
      ["キンデルダイク世界遺産・博物館風車と庭の空撮","https://kinderdijk.nl/activiteiten/museummolen-blokweer/"],
      ["現地案内・敷地の木門と風車の戸","https://kinderdijk.nl/en/accessibility/"],
      ["オランダ風車協会・外水車と風車の記録","https://www.molens.nl/ontdek-molens/alle-molens/de-blokker-blokweerse-wip-te-alblasserdam"],
      ["UNESCO・風車網と二つの水系","https://whc.unesco.org/en/list/818"],
      ["オランダ文化遺産庁・世界遺産区域の地図","https://whc.unesco.org/document/135582"],
      ["キンデルダイクの景観計画・低位水路と堤","https://hnsland.nl/documents/51/Gebiedsvisie_Kinderdijk_definitief_S.pdf#page=70"],
      ["PDOK・2025年の公開正射","https://app.pdok.nl/viewer/"],
      ["AHN・オランダの地表高","https://www.ahn.nl/dataroom"],
    ],
    terrain,fort:gateDefinition.parts,fortScale:1.55,
    build(art,{renderer,model,sceneryFrame}) {
      const camera=art.camera, ground=terrain.build(renderer,camera), rotor=kinderdijkMotion(camera);
      const yard=kinderdijkYard(ground), mills=kinderdijkMills;
      const frames=kinderdijkFrames(renderer,sceneryFrame,[...fieldParts.assets,...yard.assets,...mills.assets]);
      const [main,...otherMills]=mills.props.slice(0,4), waterbed=mills.props[4];
      let baseZ, lastSeconds=null, sceneProjection=null;
      const placementGround={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scenery=createFieldScenery(placementGround,frames,terrain.color,camera.pitch);
      for (const {label,parts,surface} of [...fieldParts.assets,...yard.assets,...mills.assets]) {
        model(label,parts,camera.heading,surface);
      }
      for (const prop of [...fieldParts.props,...yard.props,...otherMills]) {
        for (const [u,v,size,angle=camera.heading,motion,stretch,z] of prop.at) {
          baseZ=z;
          scenery.place(prop.label,u,v,size,angle,motion,stretch);
        }
      }
      baseZ=undefined;
      const water=typeof kinderdijkWater==="function" ? kinderdijkWater(ground,camera) : null;
      const yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
      const guideCamera={...camera};
      let guideRotor;
      function drawMill(ctx,view,motion,project,scale,seconds,turning) {
        const body=screenPart(main,ground,view,frames,project,scale,turning);
        const stand=screenPart(waterbed,ground,view,frames,project,scale,turning);
        const gate=screenPart(yard.fort,ground,view,frames,project,scale,turning);
        ctx.imageSmoothingEnabled=false;
        if (turning) {
          for (const part of [body,stand,gate].sort((a,b)=>a.base-b.base)) part.paint(ctx);
        } else {
          body.paint(ctx);
          stand.paint(ctx);
          gate.paint(ctx);
        }
        if (ctx.canvas) {
          const fixed={depthAt:(x,y)=>Math.max(body.depthAt(x,y),stand.depthAt(x,y),gate.depthAt(x,y))};
          motion.sails(ctx,project,mills.axes[0],scale,fixed,null,null,seconds,0);
          motion.scoopWheel(ctx,project,mills.waterAxis,scale,fixed,seconds);
        }
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,hasMotion:true,hasFortMotion:true,
        drawGuideFort(canvas,rotation,seconds=0) {
          // 風車と門の中間を回転中心に取り、羽根の先まで一周分の余白を確保する。
          const scale=2;
          if (canvas.width!==504) canvas.width=504;
          if (canvas.height!==404) canvas.height=404;
          const ctx=canvas.getContext("2d");
          ctx.clearRect(0,0,canvas.width,canvas.height);
          guideCamera.heading=camera.heading+rotation;
          guideRotor??=kinderdijkMotion(guideCamera);
          const angle=guideCamera.heading*Math.PI/180, s=Math.sin(angle), c=Math.cos(angle);
          const project=(u,v)=>[canvas.width/2-((u-46)*s+(v-29)*c)*scale,
            302+((u-46)*c-(v-29)*s)*camera.pitch*scale];
          drawMill(ctx,guideCamera,guideRotor,project,scale,seconds,true);
        },
        paint(ctx,scene,project) {
          sceneProjection=project;
          scenery.paint(ctx,scene,project);
        },
        paintMotion(ctx,scene,seconds) {
          lastSeconds=seconds;
          if (water) water(ctx,scene,seconds);
          scenery.paintMotion(ctx,scene,seconds);
          if (!sceneProjection) return;
          for (const [index,prop] of otherMills.entries()) {
            const body=screenPart(prop,ground,camera,frames,sceneProjection,scene.scale);
            rotor.sails(ctx,sceneProjection,mills.axes[index+1],scene.scale,body,ground,scene,seconds,index+1);
          }
        },
        drawEnemyFort(ctx,x,y,scale,seconds=lastSeconds) {
          const project=(u,v)=>[x+(-(u-76)*sin-v*cos)*scale,y+((u-76)*cos-v*sin)*camera.pitch*scale];
          drawMill(ctx,camera,rotor,project,scale,seconds,false);
        },
      };
    },
  });

})();
