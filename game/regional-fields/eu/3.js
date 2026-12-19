"use strict";

(() => {
  function portugalTerrain() {
    const cell=3.5, waterLevel=-28, angle=309*Math.PI/180;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const clamp=x=>Math.min(1,Math.max(0,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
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
      drySoil:'#b6ac8d', dryPasture:'#a8a27c', dryScrub:'#9ba071', dryGrit:'#baa784', stoneSetts:'#c8bb9e',
      settShade:'#b7a98e', settJoint:'#a69983', threshold:'#d6c8a9', drainage:'#847e71',
      gatePassage:'#c3b69c', gateJoint:'#b4aa93',
      asphalt:'#94998d', roadPatch:'#898e85', curb:'#d0c4aa', curbJoint:'#a19780', shoulder:'#bfaf91',
      townWalk:'#cbbd9f', farmPath:'#c9b691', farmVerge:'#a99b7a', yard:'#b5ad95', yardEdge:'#ab9d80',
      parking:'#939888', parkingLine:'#d0c5aa', patio:'#c5b28a', garden:'#899365',
      serviceSetts:'#c7b89b', yardDrain:'#928774',
      vineEarth:'#a89773', vineEarthWarm:'#b09f7b', vineEarthDry:'#b2a484', vineGrass:'#929561', vineUnder:'#78834e',
      schistCap:'#9e896c', schistDark:'#685743', schistFace:'#a18a70', oliveEarth:'#a4a079',
      railwayBallast:'#ada48f', sleeper:'#8a7a64', railIron:'#5c594f',
      riprap:'#958b6f', bankReed:'#718055', bankGrass:'#859360', wetBank:'#647454',
      farSlope:'#88966b', farDust:'#9b9d75', farVine:'#78885a', farLedge:'#827d60',
      douroEdge:'#648476', douroWater:'#5a8078', douroDeep:'#567b75', douroGlint:'#699084',
    };
    const waterMaterials=['douroEdge','douroWater','douroDeep','douroGlint'],water=new Set(waterMaterials);
    const walkableMaterials=['ground','drySoil','dryPasture','dryGrit','stoneSetts','settShade','settJoint','threshold','gatePassage','gateJoint',
      'drainage','asphalt','roadPatch','curb','curbJoint','shoulder','townWalk','farmPath','farmVerge','yard','yardEdge',
      'parking','parkingLine','patio','garden','serviceSetts','yardDrain'];
    const walkable=new Set(walkableMaterials);
    const dry=[[-108,-209],[60,-209],[183,-220],[381,-232],[613,-233],[805,-235],[984,-218],[1080,-160],
      [1125,-70],[1114,68],[1076,139],[1002,207],[809,216],[604,212],[372,209],[185,211],[77,204],[-65,209]];
    const apron=[[41,-38],[88,-84],[141,-154],[210,-153],[265,-107],[289,-47],[262,1],[225,47],[208,96],[158,128],[88,133],[54,79]];
    const roadPoints=[[58,0],[119,-3],[160,-1],[187,11],[209,42],[240,82],[288,108],[342,113],[424,97],
      [536,63],[656,32],[782,16],[923,9],[1033,-10],[1149,-14],[1310,12],[1490,9],[1730,-3]];
    const roadWidths=[18,24,29,34,36,38,40,44,45,49,51,46,41,37,36,34,34,35];
    const shore=[[-700,-313],[-440,-352],[-240,-362],[-80,-338],[92,-324],[279,-332],[449,-348],
      [609,-378],[746,-400],[905,-421],[1060,-451],[1270,-460],[1640,-435],[1980,-442]];
    const picnic=[[245,437],[337,429],[394,444],[429,463],[448,496],[425,526],[365,527],[276,516],[230,478]];
    const parking=[[286,-177],[351,-206],[470,-226],[619,-246],[692,-218],[674,-164],[580,-146],[485,-143],[388,-153],[320,-159]];
    const railYard=[[287,-215],[425,-231],[630,-276],[884,-285],[1000,-360],[1210,-378],
      [1325,-338],[1283,-221],[1136,-182],[997,-169],[845,-160],[727,-152],[616,-138],[482,-134],[363,-155],[282,-188]];
    const estateWalk=[[73,0,0],[29,1,0],[-18,-2,0],[-67,7,0],[-97,37,3.5],[-103,97,3.5],[-100,166,7],
      [-81,216,7],[-34,249,7],[46,263,10.5],[135,263,10.5],[218,269,14],[296,286,17.5],[365,318,24.5],
      [428,341,28],[486,336,31.5],[523,353,35],[500,384,38.5],[464,417,42],[487,441,45.5],
      [553,464,49],[633,480,56],[707,523,59.5],[772,547,66.5],[762,590,70],[706,635,77],
      [695,704,80.5],[745,815,87.5],[805,911,94.5],[782,1037,105],[858,1237,115.5],[900,1440,129.5]];
    const picnicWalk=[[487,441,45.5],[451,450,42],[428,463,42],[403,469,42],[371,482,42]];
    const olivePath=[[802,210,0],[839,228,3.5],[915,225,7],[1022,245,10.5],[1102,273,14],[1190,314,21]];
    const plots=[
      {base:[[-360,283],[-90,258],[78,238],[224,225],[352,239]], distance:[0,36,81,129,200,272,376,516,673,896,1190],
        height:[0,10,23,38,54,68,86,102,122,141,159]},
      {base:[[400,253],[474,240],[597,232],[688,249],[759,253]], distance:[0,56,123,195,257,399,521,723,989,1301],
        height:[1,12,29,43,56,73,83,112,137,156]},
      {base:[[798,246],[882,222],[1001,241],[1118,271],[1317,296],[1568,345]], distance:[0,48,112,184,297,369,524,712,938,1295],
        height:[0,13,31,38,53,67,101,122,143,169]},
    ];

    function lineAt(points,u) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const [a,x]=points[i-1],[b,y]=points[i];
      return mix(x,y,clamp((u-a)/(b-a)));
    }
    const shoreAt=u=>lineAt(shore,u);
    const railAt=u=>shoreAt(u)+54.5;
    const farBank=u=>shoreAt(u)-252+(noise(u/156+21,5)-.5)*20;
    function zone(points,edge=5) {
      const loU=Math.min(...points.map(([u])=>u)),hiU=Math.max(...points.map(([u])=>u));
      const loV=Math.min(...points.map(([,v])=>v)),hiV=Math.max(...points.map(([,v])=>v));
      const segments=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],dx=a-u,dy=b-v;
        return {u,v,b,dx,dy,len:dx*dx+dy*dy};
      });
      return (u,v)=>{
        if(u<loU||u>hiU||v<loV||v>hiV)return 0;
        let hits=false,d=edge*edge;
        for(const p of segments) {
          if((p.v>v)!==(p.b>v)&&u<p.u+(v-p.v)*p.dx/p.dy)hits=!hits;
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len);
          d=Math.min(d,(a-p.dx*t)**2+(b-p.dy*t)**2);
        }
        return hits?ease(Math.sqrt(d)/edge):0;
      };
    }
    function curve(points) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]];
        const steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/13);
        for(let j=1;j<=steps;j++) {
          const t=j/steps;
          const axis=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([axis(0),axis(1),mix(b[2]??0,c[2]??0,t),mix(b[3]??0,c[3]??0,t)]);
        }
      }
      return result;
    }
    function path(points,reach) {
      const smooth=curve(points),tile=84,index=new Map();
      for(let i=1;i<smooth.length;i++) {
        const [u,v,z=0,w=0]=smooth[i-1],[a,b,h=0,k=0]=smooth[i];
        const dx=a-u,dy=b-v,len=dx*dx+dy*dy;
        if(!len)continue;
        const span={u,v,z,w,dx,dy,len,dz:h-z,dw:k-w};
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const id=r*128+c;
            if(!index.has(id))index.set(id,[]);
            index.get(id).push(span);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,result=null;
        for(const p of index.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len),d=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),z:p.z+t*p.dz,w:p.w+t*p.dw};
        }
        return result;
      };
    }
    function closest(...candidates) {
      let result=null;
      for(const p of candidates)if(p&&(!result||p.d<result.d))result=p;
      return result;
    }
    const dryBase=zone(dry,10),gateApron=zone(apron),trainYard=zone(railYard,10),lot=zone(parking);
    const rest=zone(picnic,8),restFront=path([...picnic,picnic[0]],7.5);
    const road=path(roadPoints.map(([u,v],i)=>[u,v,0,roadWidths[i]]),79);
    const outerWalk=path([[119,47,0],[156,84,0],[181,131,0],[240,161,0],[331,176,0],[396,179,0],
      [467,168,0],[539,153,0],[612,150,0],[720,154,0],[831,141,0],[951,130,0]],12);
    const villageWalk=path([[423,-25,0],[470,-56,0],[495,-91,0],[560,-117,0],[641,-144,0],[692,-147,0],
      [742,-165,0],[802,-181,0],[887,-200,0],[972,-207,0],[1068,-236,0],[1150,-244,0]],15);
    const railWalk=path([[526,-192,0],[598,-216,0],[659,-218,0],[730,-193,0],[780,-200,0],[850,-218,0],
      [914,-230,0],[984,-220,0],[1059,-230,0],[1190,-254,-3.5]],12);
    const stockingWalk=path([[516,-201,0],[604,-218,0],[659,-224,0],[706,-231,0],[741,-247,0],[780,-261,0],
      [831,-258,0],[882,-247,0],[930,-244,0],[969,-250,0],[1009,-252,0],[1055,-264,0],[1124,-273,0]],19);
    const stockLinks=[
      path([[659,-243,0],[659,-219,0],[657,-196,0],[649,-176,0],[641,-144,0]],15),
      path([[780,-281,0],[780,-260,0],[778,-239,0],[780,-201,0]],13),
      path([[831,-277,0],[832,-259,0]],13),
      path([[1009,-270,0],[1009,-251,0],[1005,-236,0],[994,-217,0]],13),
    ];
    const farm=path(estateWalk,23),gardenPath=path(picnicWalk,14),orchardPath=path(olivePath,11);
    const support=[[-79,82,-88,208],[587,743,-289,-224],[749,888,-333,-227],[963,1070,-328,-238]];

    function plantedFractions(plot,row,width) {
      if((plot===1&&[2,4].includes(row))||width<37)return [.57];
      return width<84?[.33,.70]:[.25,.50,.74];
    }
    const terraces=plots.map(({base,distance,height},plot)=>distance.map((gap,row)=>({
      points:curve(base.map(([u,v],i)=>[u+row*(4+plot)*Math.sin(i+.43+plot),
        v+gap+Math.sin((i+1)*.95+row*.52+plot)*row*4.2])),
      height:7+height[row]*.64,
      vines:row<distance.length-1?plantedFractions(plot,row,distance[row+1]-gap):[],
    })));

    function terracesAt(u,v) {
      if(v<213)return null;
      for(let plot=0;plot<terraces.length;plot++) {
        const rows=terraces[plot];
        for(let row=0;row<rows.length-1;row++) {
          const a=rows[row],b=rows[row+1];
          if(u<a.points[0][0]||u>a.points.at(-1)[0])continue;
          const start=lineAt(a.points,u),end=lineAt(b.points,u);
          if(v<start||v>=end)continue;
          const across=v-start,width=end-start,fraction=across/width;
          const w=1-ease((across-2.9)/(5+row%3));
          const z=a.height+1.7*fraction;
          let material=plot===0?'vineEarth':plot===1?'vineEarthDry':'vineEarthWarm';
          if(w>.35||u-a.points[0][0]<6.5||a.points.at(-1)[0]-u<6.5)material='schistCap';
          else if(a.vines.some(t=>Math.abs(fraction-t)*width<3.8))material='vineUnder';
          else if(noise(u/26+row,v/30)>.63)material='vineGrass';
          return {z,material};
        }
      }
      return null;
    }
    function townSetts(u,v) {
      const row=Math.floor((v+4)/11.5), x=mod(u+row*5,14.5),y=mod(v+4,11.5);
      if(y<1.9||x<1.5)return 'settJoint';
      return hash(Math.floor(u/11.6),row)>.59?'settShade':'stoneSetts';
    }
    function riverLand(u,v) {
      const near=shoreAt(u),far=farBank(u),d=v-near;
      if(v>=far&&d<0) {
        const n=noise(u/125+4,v/124-5),s=noise(u/65,v/10);
        const edge=Math.min(-d,v-far);
        return {z:waterLevel,material:edge<11?'douroEdge':n>.64&&s>.72?'douroGlint':n>.46?'douroWater':'douroDeep'};
      }
      if(v<far) {
        const depth=far-v,latitude=noise(u/180,depth/130+3),r=depth+(latitude-.5)*26;
        const gaps=[0,32,54,86,131,179,229,303,389,483,620];
        let i=0;
        while(i<gaps.length-1&&r>=gaps[i+1])i++;
        const material=depth<13?'wetBank':r-gaps[i]<7?'farLedge':mod(r+u*.017,33)<6?'farVine':latitude>.52?'farSlope':'farDust';
        return {z:depth<22?mix(-28,-14,depth/22):-14+i*7,material};
      }
      if(d<40) {
        const t=noise(u/48+9,v/30);
        const z=d<9?mix(waterLevel,-14.5,ease(d/9)):d<32?-14.5+(t-.5)*2:mix(-14.5,-8,ease((d-32)/8));
        return {z,material:d<7?'wetBank':t>.58?'bankReed':t>.29?'bankGrass':'riprap'};
      }
      const offset=Math.abs(v-railAt(u));
      if(offset<15) {
        let material='railwayBallast';
        if(Math.abs(offset-5.25)<2.53)material='railIron';
        else if(offset<9.5&&mod(u+v*.06,14)<4)material='sleeper';
        return {z:-7,material};
      }
      if(d<111)return {z:mix(-7,0,ease((d-70)/41)),material:d<78?'riprap':'drySoil'};
      const broad=noise(u/96+7,v/88),small=noise(u/36,v/33+9);
      const z=v>209?Math.min(117,Math.max(0,(v-221)*.154))+(broad-.5)*6*ease((v-207)/118):-2.5;
      const material=v>210?(broad>.57?'dryScrub':small>.65?'oliveEarth':'dryPasture'):'drySoil';
      return {z,material};
    }

    function sample(u,v) {
      let {z,material}=riverLand(u,v);
      if(water.has(material)||v<farBank(u))return {z,material};
      const cropping=terracesAt(u,v);
      if(cropping)({z,material}=cropping);
      const base=dryBase(u,v),rough=noise(u/53+5,v/42);
      if(base>.07) {
        z=mix(z,0,base);
        material=rough>.59?'dryPasture':'drySoil';
      }
      if(trainYard(u,v)>.14&&Math.abs(v-railAt(u))>14.7) {
        z=mix(z,0,.8);
        material=rough>.6?'yardEdge':'yard';
      }
      const inLot=lot(u,v);
      if(inLot>.05) {
        z=0;
        const lane=(u-337)*.95-(v+199)*.30;
        material=inLot<.45||v<lineAt([[302,-176],[356,-196],[475,-216],[612,-233],[684,-214]],u)+16&&mod(lane,52)<3.5
          ?'parkingLine':'parking';
      }
      const stroll=closest(outerWalk(u,v),villageWalk(u,v),railWalk(u,v));
      if(stroll&&stroll.d<8.6) {
        z=stroll.z;
        material=stroll.d<6.5?'townWalk':'shoulder';
      }
      let shop=stockingWalk(u,v);
      for(const link of stockLinks)shop=closest(shop,link(u,v));
      if(shop&&Math.abs(v-railAt(u))>15) {
        z=mix(z,shop.z,1-ease((shop.d-10)/6));
        if(shop.d<10.5)material=mod(u+.30*v,25)<2.4?'yardEdge':'serviceSetts';
        else if(shop.d<14)material='yardDrain';
      }
      const cityRoad=road(u,v);
      if(cityRoad&&cityRoad.d<cityRoad.w+19) {
        const clearance=cityRoad.d-cityRoad.w;
        z=0;
        material=clearance<0?(rough>.65?'roadPatch':'asphalt'):
          clearance<4.2?(mod(u-.51*v,21)<3.3?'curbJoint':'curb'):'shoulder';
      }
      if(gateApron(u,v)>.1&&(u<113||!cityRoad||cityRoad.d>=cityRoad.w+5)) {
        z=0;
        material=u>=71&&u<=81&&Math.abs(v)<21?'threshold':u>=101&&u<=107&&Math.abs(v)<30?'drainage':townSetts(u,v);
      }
      const gardenLink=gardenPath(u,v),hike=closest(gardenLink,farm(u,v),orchardPath(u,v));
      if(hike&&hike.d<18) {
        z=mix(z,hike.z,1-ease((hike.d-6.7)/10));
        if(hike.d<7.5)material=u<85&&v<75?'stoneSetts':'farmPath';
        else if(hike.d<11)material='farmVerge';
      }
      const garden=rest(u,v);
      if(garden>.06||restFront(u,v)) {
        z=42;
        material=gardenLink?.d<8.4?'patio':garden>.39?(mod(v+.11*u,24)<6||Math.abs(v-474)<8?'patio':'garden'):'schistCap';
      }
      for(const [a,b,c,d] of support)if(u>=a&&u<=b&&v>=c&&v<=d&&Math.abs(v-railAt(u))>=12.2) {
        z=0;
        if(!walkable.has(material))material='yard';
      }
      if(u>=70&&u<=128&&Math.abs(v)<=23.5) {
        z=0;
        material=u<=81?'threshold':mod(u-500+1.75,17.5)<3.5?'gateJoint':'gatePassage';
      }
      if(u>=50&&u<=951&&Math.abs(v)<=190.3) {
        z=0;
        if(!walkable.has(material))material=rough>.57?'dryPasture':'drySoil';
      }
      if(u>=40&&u<=1000&&v>190.3) {
        const ceiling=(v-196)*.55;
        z=Math.min(z,Math.max(0,ceiling));
      }
      return {z,material};
    }

    const level=z=>Math.max(-14,Math.min(43,Math.round(z/cell)));
    const terrain={base:'land',colors,color:colors.dryPasture,walkableMaterials,sample,
      shoreAt,railAt,farAt:farBank,waterLevel,
      features:[{shape:'area',level:0,material:'drySoil',points:dry.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const origin=11,half=385,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palettes={},names=[],waterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.68,.79,.90,.99,1.05].map(t=>rgb.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palettes[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(water.has(name))waterColors.push(...shades);
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),h=heights[i]=origin+level(z),slot=palettes[material];
          const warm=noise(u/58+11,v/66),grain=hash(r,c);
          const shade=Math.min(4,Math.max(1,Math.round(2.53+warm*.62+grain*.44)));
          top[i]=slot+shade;
          walls[i]=material==='schistCap'?palettes.schistFace:slot+1;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,top,highest,(r,c,i,h)=>{
          if(walls[i]!==palettes.schistFace)return walls[i];
          const band=mod(h+Math.floor(c/7),4),grain=hash(Math.floor((r+(h%3)*3)/4),c);
          return band===0||grain<.18?palettes.schistDark+1:palettes.schistFace+(grain>.63?3:1);
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,waterLevel,waterColors,waterMaterials,shoreAt,railAt,farAt:farBank,
          isWater(u,v) {return water.has(materialAt(u,v));}};
      },
    };

    const vineRows=[],soil=new Set(['vineEarth','vineEarthWarm','vineEarthDry','vineGrass','vineUnder']);
    function vineGround(u,v) {
      const q=500+Math.round((u-500)/cell)*cell,w=Math.round(v/cell)*cell;
      const {z,material}=sample(q,w);
      return soil.has(material)&&v-1.77*(z+8)>=198;
    }
    for(const [plot,rows] of terraces.entries())for(let j=0;j<Math.min(rows.length-1,8);j++) {
      const a=rows[j],b=rows[j+1], start=Math.max(a.points[0][0],b.points[0][0])+13;
      const end=Math.min(a.points.at(-1)[0],b.points.at(-1)[0])-14;
      for(const fraction of a.vines) {
        let strip=[];
        function flush() {if(strip.length>=3)vineRows.push(strip);strip=[];}
        for(let u=start;u<=end;u+=11.5) {
          const v=mix(lineAt(a.points,u),lineAt(b.points,u),fraction);
          const fieldBreak=mod(u+(plot*71+j*39),222)<13;
          if(fieldBreak||!vineGround(u,v)) {flush();continue;}
          const last=strip.at(-1);
          if(last&&!vineGround((last[0]+u)/2,(last[1]+v)/2))flush();
          strip.push([u,v]);
        }
        flush();
      }
    }
    return {terrain,props:[],vineRows,shoreAt,railAt};
  }
  function portugalWaterMotion(ground,camera) {
    const waterColors=new Set(ground.waterColors.map(rgb=>(
      0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16
    )>>>0));
    const masks=new WeakMap(), yaw=camera.heading*Math.PI/180;
    const sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const farAt=ground.farAt??(u=>ground.shoreAt(u)-252);

    return (ctx,scene,seconds)=>{
      if(seconds==null||!waterColors.size)return;
      const {width,height,scale,middle}=scene;
      let mask=masks.get(scene);
      if(!mask||mask.width!==width||mask.height!==height) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        mask={width,height,water:Uint8Array.from(pixels,pixel=>waterColors.has(pixel))};
        masks.set(scene,mask);
      }

      function mark(u,v,last) {
        const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
        const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-ground.waterLevel)*scale);
        const i=y*width+x;
        if(x<0||x>=width||y<0||y>=height||i===last||!mask.water[i]||!ground.isWater(u,v))return last;
        ctx.fillRect(x,y,1,1);
        return i;
      }

      ctx.save();
      for(let i=0;i<102;i++) {
        // The broad reflections drift toward Pinhão and the downstream bend.
        const progress=(i*55.47+i*i*.304+seconds*(8.6+1.32*(i%7)))%2140;
        const lead=-580+progress;
        const lane=.057+(i*31%103)*.0087;
        const length=16+(i*13%32)+(i%9===0?16:0);
        const bright=i%6<2;
        const alpha=(bright?.49:.34)*(.76+.24*Math.cos(seconds*.96+i*.77));
        ctx.fillStyle=bright?"#aec8ba":"#85aa9f";
        ctx.globalAlpha=alpha;
        let last=-1;
        for(let distance=0;distance<length;distance+=1.55) {
          if(i%7===0&&distance>length*.47&&distance<length*.65)continue;
          const u=lead-distance,a=farAt(u),b=ground.shoreAt(u);
          const bend=2.5*Math.sin(u*.033+i*.56)+.135*distance;
          const v=a+(b-a)*lane+bend;
          ctx.globalAlpha=alpha;
          last=mark(u,v,last);
          if(i%9===0&&distance>length*.22&&distance<length*.78) {
            ctx.globalAlpha=alpha*.44;
            last=mark(u,v-3.1,last);
          }
        }
      }
      ctx.restore();
    };
  }
  const heading = 309, sill = 76;
  const pivotU = 3, pivotV = 52, fortScale = 1.65;
  const fortBounds = {radius:100,height:66};
  const box = (x,y,z,a,b,c,material,r=0)=>`b ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const oval = (x,y,z,a,b,c,material)=>`e ${x} ${y} ${z} ${a} ${b} ${c} ${material}`;
  const bar = (x,y,z,a,b,c,r,material)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const rounded = n=>Number(n.toFixed(3));

  const colors = {
    iv:['#a69780','#d9c9ae','#fff2d7'], ash:['#776f60','#a99a80','#cfbd9e'],
    ink:['#393330','#514238','#6a594b'], red:['#5c3434','#8e493c','#b46a51'],
    clay:['#7a3f34','#a3533c','#cf7853'], apr:['#935f46','#b77654','#da9268'],
    tea:['#605345','#837058','#ad9473'], tan:['#8f795e','#bbaa88','#d8c39c'],
    slate:['#5b5750','#786e5e','#9a8872'], steel:['#686a62','#939487','#b9b8a5'],
    deep:['#40372f','#59473a','#746052'], moss:['#455631','#647444','#82925d'],
    lime:['#58643c','#758450','#98a372'], sea:['#4e5d49','#6c7c61','#939b79'],
    wood:['#4c3b31','#75624b','#a28a63'], foam:['#a1997e','#d2c7aa','#f5e9cc'],
    sun:['#c5b594','#f6ead2','#fff8e2'], berry:['#773330','#b45146','#de765d'],
  };

  function farmGate() {
    const parts = [];
    const local = ([u,v,z])=>[(pivotV-v)/fortScale,(u-pivotU)/fortScale,z/fortScale].map(rounded);
    function panel(u0,u1,v0,v1,z0,z1,material) {
      parts.push(box(...local([(u0+u1)/2,(v0+v1)/2,(z0+z1)/2]),
        ...[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(x=>rounded(x/fortScale)),material));
    }
    function rod(a,b,r,material) {
      parts.push(bar(...local(a),...local(b),rounded(r/fortScale),material));
    }
    function warehouse(u0,u1,v0,v1,eave,rise,plaster,tile) {
      const mid=(v0+v1)/2, half=(v1-v0)/2;
      panel(u0,u1,v0,v1,0,eave,plaster);
      panel(u0-.7,u1+.8,v0-.8,v1+.8,0,4.7,'ash');
      for(const u of [u0,u1-3.6]) {
        panel(u-.5,u+3.8,v0-.6,v0+2.6,4.7,eave,'tan');
        panel(u-.3,u+3.8,v1-2.6,v1+.6,4.7,eave,'tan');
      }
      for(let z=0,i=0;z<rise;z+=fortScale,i++) {
        const inset=z/rise*half, a=v0+inset, b=v1-inset;
        panel(u0,u1,a,b,eave+z,eave+z+fortScale,plaster);
        const band=i%6===4?'apr':tile;
        panel(u0-3.5,u1+3.6,a-4.2,a+2.5,eave+z+.72,eave+z+fortScale+1.05,band);
        panel(u0-3.5,u1+3.6,b-2.5,b+4.2,eave+z+.72,eave+z+fortScale+1.05,tile);
      }
      panel(u0-3.7,u1+3.9,mid-3.2,mid+3.2,eave+rise-.8,eave+rise+2.2,'clay');
      panel(u0-3.3,u1+3.25,v0-4.9,v0+1.4,eave-.9,eave+2.6,'red');
      panel(u0-3.3,u1+3.25,v1-1.4,v1+4.9,eave-.9,eave+2.6,'red');
    }
    function archedPanel(face,v,base,w,height,curve,fill) {
      for(let z=base-1.5;z<base+height+1.1;z+=fortScale) {
        const top=z-(base+height-curve);
        const part=top<=0?1:Math.sqrt(Math.max(.06,1-(top/(curve+1.6))**2));
        const radius=part*w/2;
        panel(face-.4,face+2.5,v-radius-1.8,v+radius+1.8,z,z+fortScale,'tan');
        if(z>=base&&z<base+height-.6) panel(face+1,face+3.0,v-radius,v+radius,z,z+fortScale,fill);
      }
    }

    // 南西に白い妻を見せる旧貯蔵棟と、奥へ折れる低い棟。
    warehouse(-62,46,143,199,34,14,'foam','apr');
    warehouse(-42,58,29,146,64,26,'iv','clay');
    archedPanel(58,87.5,4.5,31,48,13,'red');
    archedPanel(58,87.5,64,20,15.5,5.5,'deep');
    archedPanel(58,52,26,17,14,5,'deep');
    archedPanel(58,124,27,17,12,4.2,'deep');
    for(const v of [76.4,81.7,87.5,93.2,98.7]) {
      panel(60.2,61.5,v-.7,v+.7,10,v===87.5?49.8:43.2,'tea');
    }
    panel(60.1,61.7,73,102,35.8,37.4,'deep');
    for(const v of [82,87.5,93]) panel(60.2,61.45,v-.65,v+.65,65.5,75,'ash');
    panel(60.2,61.45,81,95,70.5,72,'ash');
    for(let i=0;i<5;i++) {
      const u=-32+i*17.4;
      panel(u,u+11.6,145.3,147.8,17,33.6,'tan');
      panel(u+1.7,u+9.9,146.1,149.2,18.7,32.4,i===3?'red':'deep');
      panel(u+5.1,u+6.8,147.8,149.4,19,32,'ash');
    }
    for(const [u,z] of [[-43,18],[-21,17],[12,14]]) {
      panel(u,u+8,198.9,201.2,z,z+11.1,'tea');
      panel(u-1,u+9,199.2,201.7,z-1.3,z+.6,'ash');
    }

    // 片岩の低い壁、明るい門柱、敷地側へ開いた赤い格子。
    function rubbleWall(v0,v1,h) {
      panel(63.7,73.4,v0,v1,0,h,'slate');
      for (let course=0,z=1.7;z<h-.5;course++,z+=2.9) {
        for (let i=0,v=v0+(course%2)*4.2;v<v1-1;i++,v+=7.4+(i%4)*1.35) {
          const len=4.9+((i*13+course*7)%7)*.85;
          const mat=['ash','tan','slate','tea'][(i*3+course*7)%4];
          panel(72.8,74.1,v,Math.min(v+len,v1),z,z+1.9,mat);
        }
      }
      panel(63,74,v0-.8,v1+.9,h-.2,h+2.1,'ash');
    }
    rubbleWall(29.2,151,16.6);
    rubbleWall(-80,-28.9,11.5);
    for(const [a,b] of [[-30,-20.5],[20.5,30]]) {
      panel(63.9,74.2,a,b,0,24.5,'ash');
      panel(71.8,74.75,a+.85,b-.85,1.05,23.5,'foam');
      panel(62.9,74.95,a-.5,b+.6,23.0,26.4,'tan');
      for(const z of [5.6,11.9,18.65]) panel(72.2,74.5,a+.9,b-.85,z,z+1.17,'ash');
    }
    panel(73.7,75.55,58.2,116.7,2.5,17.7,'ash');
    panel(74.6,76.2,60,115.6,3.8,16.65,'sun');
    const letters={B:['110','101','110','101','110'],O:['111','101','101','101','111'],
      M:['101','111','111','101','101'],F:['111','100','110','100','100'],I:['111','010','010','010','111']};
    for(const [i,letter] of Array.from('BOMFIM').entries()) {
      letters[letter].forEach((row,y)=>Array.from(row).forEach((on,x)=>{
        if(on!=='1')return;
        const v=103-(i*4+x)*1.48,z=11.08-y*1.13;
        panel(76.6,78.03,v-1.15,v+.73,z-.71,z+.69,'ink');
      }));
    }
    panel(76.6,78,86.1,90.45,12.8,14.65,'tea');
    for(const side of [-1,1]) {
      const hinge=21.45*side, inner=(side>0?11.3:10.3)*side;
      rod([69,hinge,3.2],[38,inner,3.2],.94,'berry');
      rod([69,hinge,22.2],[38,inner,12.1],1.10,'berry');
      rod([69,hinge,11],[38,inner,8.6],.94,'red');
      for(let i=0;i<=7;i++) {
        const t=i/7,u=69-31*t,v=hinge+(inner-hinge)*t;
        rod([u,v,2],[u,v,22.2-10.1*t],i===0||i===7?1.18:.96,i%3===2?'red':'berry');
      }
    }
    return parts;
  }

  const fort = farmGate();

  function palette(renderer) {
    const table = [0];
    for(const [name,shades] of Object.entries(colors)) {
      const light = Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      for(const [i,hex] of shades.entries()) {
        const rgb=Number.parseInt(hex.slice(1),16);
        table[light-2+i]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return table;
  }

  function fortStamp(renderer,camera,pixelColors) {
    const yaw=camera.heading*Math.PI/180;
    const x0=-(pivotU-sill)*Math.sin(yaw)-pivotV*Math.cos(yaw);
    const y0=((pivotU-sill)*Math.cos(yaw)-pivotV*Math.sin(yaw))*camera.pitch;
    const sprite=renderer.sculpt(fort.join(';'),1,1,fortBounds);
    const canvas=document.createElement('canvas');
    renderer.drawStack(canvas,{...sprite,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=fortScale*scale;
      ctx.drawImage(canvas,Math.round(x+x0*scale-sprite.frameHalf*dot),
        Math.round(y+y0*scale-sprite.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function estateBuilding(width,depth,eaves,rise,wall,tiles,bays) {
    const parts=[box(0,0,eaves/2,width/2,depth/2,eaves/2,wall),
      box(0,0,1.2,width/2+.3,depth/2+.25,1.2,'ash')];
    const side=depth/2;
    for(let z=0;z<rise;z++) {
      const run=Math.max(.9,side*(1-z/rise));
      parts.push(box(0,0,eaves+z,width/2,run,.57,wall));
      for(const sign of [-1,1]) {
        parts.push(box(0,sign*run,eaves+z+.4,width/2+1.2,1.15,.71,tiles));
      }
    }
    parts.push(box(0,0,eaves+rise,width/2+1.25,1.27,.84,tiles));
    for(let i=1;i<=bays;i++) {
      const x=width*(i/(bays+1)-.5), z=eaves*.46, half=Math.min(3.3,width/(4*(bays+1)));
      parts.push(box(x,side+.25,z,half+.4,.69,z*.67,'tan'));
      parts.push(box(x,side+.75,z,half,.39,z*.58,i===bays?'red':'deep'));
    }
    parts.push(box(width/2+.15,0,eaves*.47,.7,Math.min(2.9,side*.45),eaves*.34,'deep'));
    return parts;
  }

  function farmScenery({terrain,vineRows=[],shoreAt,props=[]}) {
    const scenery=[...props];
    const rowHeading=heading+90;
    scenery.push({
      label:'線路脇の細長い貯蔵棟',
      parts:estateBuilding(61,19,10.5,5,'iv','apr',5),
      at:[[659,-261,2.03,rowHeading-4]],
    },{
      label:'貯蔵棟から離れた白い住宅',
      parts:estateBuilding(25,20,12.4,6,'foam','clay',1),
      at:[[780,-292,1.27,rowHeading+9]],
    },{
      label:'土色の作業棟',
      parts:estateBuilding(37,23,9,4,'tan','red',2),
      at:[[831,-290,1.27,rowHeading+8]],
    },{
      label:'北岸の住居と低い続き屋根',
      parts:[...estateBuilding(29,23,12.6,6,'iv','apr',2),
        box(19,-2,4.7,5.6,9.9,4.7,'tan'),box(19,-2,9,6.2,10.6,1.48,'clay'),
        box(19,-1,11,4.8,8.2,.95,'clay')],
      at:[[1009,-285,1.45,rowHeading-10]],
    });

    const vineBeds=[];
    for(const [row,points] of vineRows.entries()) {
      for(let j=1;j<points.length;j++) {
        const [u,v]=points[j-1], [a,b]=points[j], du=a-u, dv=b-v;
        const length=Math.hypot(du,dv), count=Math.max(1,Math.floor(length/14));
        const facing=Math.round((heading+Math.atan2(du,-dv)*180/Math.PI)/6)*6;
        for(let i=0;i<count;i++) {
          const t=(i+.53)/count, u0=u+du*t, v0=v+dv*t;
          if(u0< -510||u0>1400||v0>1220) continue;
          if((58<u0&&u0<944)&&v0-1.77*(terrain.elevation(u0,v0)+9)<202) continue;
          const size=(.91+((i*7+row*11)%5)*.046);
          vineBeds.push([u0,v0,size,facing]);
        }
      }
    }
    scenery.push({
      label:'葉が連なるブドウの棚',surface:true,at:vineBeds,
      parts:[bar(-4.1,0,.2,-4.1,0,5.8,.62,'wood'),bar(4.2,0,0,4.2,0,5,.59,'wood'),
        bar(-5.5,0,4.1,5.7,0,4.75,.63,'tea'),
        oval(-3.2,.4,4.65,3.25,2.1,2.05,'moss'),oval(.5,-.4,5.2,3.6,1.95,2.23,'lime'),
        oval(3.8,.5,4.6,2.55,2.05,1.97,'moss'),oval(1.9,1.1,5.1,1.55,1.3,1.75,'sea')],
    });

    const shoreTrees=[];
    if(shoreAt) {
      for (const [i,x] of [-30,54,111,187,218,266,299,379,446,524,556,587,615,697,
                           773,805,840,891,936,968,1017,1107,1141,1178,1230].entries()) {
        shoreTrees.push([x,shoreAt(x)+17+(i*7)%13,.78+(i%5)*.091,heading+(i%4)*24]);
      }
    }
    const olives=[[132,247,.94],[168,265,.96],[409,286,1.07],[449,301,.88],
      [252,466,.75],[267,503,.89],[425,515,.92],[803,260,1.03],[826,270,.81],
      [893,282,1.09],[925,282,.87],[973,286,1.15],[1008,303,.95],[1036,328,1.12],
      [1074,306,1.11],[1104,352,.91],[1089,377,1.18],[1033,386,.92],
      [584,-228,1.06],[602,-231,.91],[739,-230,.88],[762,-242,1.07],
      [876,-242,1.09],[891,-260,.83],[929,-266,1.13],[938,-267,.95],[1073,-289,1.04]];
    const olivePlacements=olives.filter(([u,v,size])=>v<0||u<58||u>944||
      v-1.77*(terrain.elevation(u,v)+19*size)-9*size>=197)
      .map(([u,v,size],i)=>[u,v,size,heading+(i%5)*28]);
    scenery.push({
      label:'枝が横に広がるオリーブ',surface:true,at:[...shoreTrees,...olivePlacements],
      parts:[bar(0,0,0,-1,0,12,1.65,'wood'),bar(-.3,0,5,-5,-.5,11,1.3,'wood'),
        bar(0,0,6,4.8,1.2,11,1.25,'wood'),bar(0,0,6,-1,3.2,12,1.03,'wood'),
        oval(-4.8,-1.4,13.2,5.1,3.8,3.55,'sea'),oval(3.9,1.1,13.1,5.2,4.4,3.52,'moss'),
        oval(-.1,-3.0,15.15,4.8,3.75,3.65,'sea'),oval(2.1,2.8,14.5,4.7,3.53,3.05,'lime'),
        oval(-6.2,-2.7,14.4,2.15,2.04,2.63,'lime')],
    },{
      label:'段畑の休憩庭の白い日除け',
      at:[[285,463,.96,heading+40],[339,475,1.03,heading+63],[392,488,1.01,heading+43]],
      parts:[bar(0,0,.1,0,0,13,.81,'wood'),box(0,0,4.5,4.8,3.15,.85,'wood',.85),
        oval(0,0,12.7,8.7,7.8,1.9,'foam'),oval(0,0,14.3,4.9,4.15,1.2,'iv')],
      surface:true,
    });
    return scenery;
  }

  function paintedScenery(renderer,fallback,props,pixelColors) {
    const recipes=new Map(props.map(prop=>[prop.label,{source:prop.parts.join(';'),surface:prop.surface}]));
    const frames=new Map();
    return (label,angle,projectedSize,stretch=1)=>{
      const recipe=recipes.get(label);
      if(!recipe) return fallback(label,angle,projectedSize,stretch);
      const resolution=Math.max(.125,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key=`${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const sprite=renderer.sculpt(recipe.source,resolution,stretch);
        const canvas=document.createElement('canvas');
        const depth=renderer.drawStack(canvas,{...sprite,pixelColors},angle,{depth:true,surface:recipe.surface});
        const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,pixels,depth,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  const land=portugalTerrain();
  const props=farmScenery(land);
  registerRegionalField({
    country:'eu',id:3,key:'portugal',place:'ポルトガル',name:'ボンフィン農園とドウロの段畑',
    site:'ピニャン、キンタ・ド・ボンフィン',landmark:'ボンフィン農園の外門と旧貯蔵棟',
    description:'白い貯蔵棟の脇に赤い鉄格子の外門が開く。石張りの先で道はピニャンの町へ曲がり、斜面の見学路は片岩の石垣とブドウ棚の間を上る。低い方では線路が木立を挟んでドウロ川に沿う。前庭と路肩を広げ、畑の段や対岸までの高低差と距離を縮めた。',
    sources:[
      ['Symington・農園と見学路','https://pt.symington.com/visitar/quinta-do-bomfim/'],
      ['Symington・ブドウ畑の区画図','https://pt.symington.com/img/vineyard/quinta-do-bomfim-_variety_map_8_1534506224.jpg'],
      ['Carlos D. Santos・赤い外門と貯蔵棟の妻','https://carlosdanielsantos.com/portfolio/signage-quinta-do-bomfim/'],
      ['Symington・旧貯蔵棟を使った Bomfim 1896','https://www.symington.com/bomfim1896'],
      ['UNESCO・ドウロ渓谷の片岩の段畑','https://whc.unesco.org/en/list/1046/'],
      ['Vantor / Esri・2025年4月9日の正射','https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/0/2061509?f=pjson'],
    ],
    terrain:land.terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=land.terrain.build(renderer,art.camera);
      const pixelColors=palette(renderer);
      const scenery=createFieldScenery(ground,paintedScenery(renderer,sceneryFrame,props,pixelColors),
        land.terrain.color,art.camera.pitch);
      for(const {label,parts,surface,at} of props) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle=heading] of at) scenery.place(label,u,v,size,angle);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        hasMotion:true,paintMotion:portugalWaterMotion(ground,art.camera),
        drawEnemyFort:fortStamp(renderer,art.camera,pixelColors)};
    },
  });
})();
