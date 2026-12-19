"use strict";

(() => {
  const heading = 309;
  const box = (x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod = (x,y,z,a,b,c,r,material)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;

  function belfastMuseum() {
    const scale = 1.65, origin = 10, sill = 76;
    const bounds = {radius:82,height:48};
    const colors = {
      iv:["#a4b0b9","#bcc7cd","#cbd4d8"],
      ash:["#8c9da9","#a6b5bf","#b5c2ca"],
      steel:["#7a8d9f","#91a5b2","#a7b7c1"],
      ice:["#b5c4ca","#d4dddf","#e6e9e7"],
      tan:["#9a9c9b","#b9bdbd","#cccfc9"],
      slate:["#657580","#7e909a","#94a4ad"],
      deep:["#243039","#354653","#567382"],
      ink:["#121c24","#222e37","#526470"],
      sea:["#244854","#456978","#7d9ca6"],
      sky:["#3a5c6b","#6b919e","#a8bec1"],
      foam:["#718d99","#9eafb6","#c0d0d2"],
    };
    const parts = [];
    const toLocal = ([u,v,z]) => [-v/scale,(u-origin)/scale,z/scale];
    const num = value => Number(value.toFixed(3));
    const lerp = (a,b,t) => a+(b-a)*t;
    const point = (a,b,t) => a.map((part,i)=>lerp(part,b[i],t));
    const mod = (value,divisor) => ((value%divisor)+divisor)%divisor;
    const strip = (u0,u1,v0,v1,z0,z1,color) => {
      const center = toLocal([(u0+u1)/2,(v0+v1)/2,(z0+z1)/2]);
      parts.push(box(...[...center,(v1-v0)/(2*scale),(u1-u0)/(2*scale),(z1-z0)/(2*scale)].map(num),color));
    };
    function bar(a,b,r,color) {
      parts.push(rod(...toLocal(a).map(num),...toLocal(b).map(num),num(r/scale),color));
    }

    // 水平断面を横一列ずつ塗る。外板とガラスは同じ立体の表面に置く。
    function cutVolume(base,roof,shade) {
      const edges = base.flatMap((a,i)=>{
        const j = (i+1)%base.length;
        return [[a,base[j]],[roof[i],roof[j]],[a,roof[i]]];
      });
      const lower = Math.ceil(Math.min(...base.map(p=>p[2]))/scale);
      const upper = Math.floor(Math.max(...roof.map(p=>p[2]))/scale);
      const slices = new Map();
      for(let k=lower;k<=upper;k++) {
        const z = k*scale;
        const points = edges.flatMap(([a,b])=>{
          if(z<Math.min(a[2],b[2]) || z>Math.max(a[2],b[2])) return [];
          return a[2]===b[2] ? [a,b] : [point(a,b,(z-a[2])/(b[2]-a[2]))];
        });
        if(points.length<3) continue;
        const cu = points.reduce((sum,p)=>sum+p[0],0)/points.length;
        const cv = points.reduce((sum,p)=>sum+p[1],0)/points.length;
        points.sort((a,b)=>Math.atan2(a[1]-cv,a[0]-cu)-Math.atan2(b[1]-cv,b[0]-cu));
        const minY = Math.ceil((Math.min(...points.map(p=>p[0]))-origin)/scale);
        const maxY = Math.floor((Math.max(...points.map(p=>p[0]))-origin)/scale);
        const rows = new Map();
        for(let y=minY;y<=maxY;y++) {
          const u = origin+y*scale;
          const hits = points.flatMap((a,i)=>{
            const b = points[(i+1)%points.length];
            if(u<Math.min(a[0],b[0]) || u>Math.max(a[0],b[0])) return [];
            return a[0]===b[0] ? [a[1],b[1]] : [lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]))];
          });
          if(!hits.length) continue;
          const lo = Math.ceil(-Math.max(...hits)/scale), hi = Math.floor(-Math.min(...hits)/scale);
          if(hi>=lo) rows.set(y,[lo,hi]);
        }
        slices.set(k,rows);
      }
      for(const [k,rows] of slices) for(const [y,[lo,hi]] of rows) {
        const below = rows.get(y-1), above = rows.get(y+1), next = slices.get(k+1)?.get(y);
        const covers = (row,x)=>row && x>row[0] && x<row[1];
        const u = origin+y*scale, z = k*scale;
        let start = lo, previous;
        for(let x=lo;x<=hi+1;x++) {
          const edge = !covers(below,x) || !covers(above,x) || x-lo<2 || hi-x<2;
          const top = !covers(next,x);
          const material = x>hi ? null : shade(u,-x*scale,z,edge,top);
          if(x===lo) previous = material;
          if(material===previous) continue;
          if(previous) parts.push(box((start+x-1)/2,y,k,(x-1-start)/2,0,0,previous));
          previous = material;
          start = x;
        }
      }
    }

    const atriumPlan = [[-56,-33],[-36,-57],[39,-50],[64,-26],[70,1],[63,29],[39,51],[-35,54],[-56,33]];
    const atriumRoof = [34,40,41,53,69,54,45,41,33];
    cutVolume(atriumPlan.map(([u,v])=>[u,v,0]),atriumPlan.map(([u,v],i)=>[u,v,atriumRoof[i]]),
      (u,v,z,edge,top)=>{
        if(u>55 && Math.abs(v)<9.65 && z<13.8) return null;
        if(top && z<46) return mod(u+9,16.5)<1.65 ? "slate" : "deep";
        if(!edge && !top) return "deep";
        const sillBand = mod(z,8.25)<1.65, mullion = mod(v+42,8.25)<1.65;
        if(u>43 && z>43) {
          if(sillBand || mullion) return "sea";
          return mod(v*.1+z*.19,3)<1.15 ? "foam" : "sky";
        }
        if(sillBand || mullion) return "ink";
        return z<11 || mod(u*.44+v*.32+z*.017,7)>4.7 ? "sea" : "deep";
      });

    const bows = [
      {plan:[[-61,-44],[-48,-75],[-23,-80],[-4,-39]],
        roof:[[-63,-44,45],[-58,-96,48],[-20,-103,53],[0,-37,49]],vents:[]},
      {plan:[[-53,39],[-46,69],[-23,80],[12,45]],
        roof:[[-62,41,48],[-57,99,54],[-21,113,62],[12,48,52]],vents:[2]},
      {plan:[[16,-30],[39,-76],[64,-67],[66,-25]],
        roof:[[15,-32,53],[38,-102,60],[82,-121,67],[66,-25,53]],vents:[2]},
      {plan:[[14,28],[40,77],[65,69],[68,24]],
        roof:[[16,28,52],[36,103,63],[85,126,73],[67,25,54]],vents:[1,2]},
    ];
    bows.forEach(({plan,roof,vents},index)=>{
      const toe = plan.map(([u,v])=>[u-1,v*.985,0]);
      const base = plan.map(([u,v])=>[u,v,6.6]);
      const eave = Math.min(...roof.map(vertex=>vertex[2]));
      cutVolume(toe,base,(_u,v,z,edge)=>z>5.6 ? "slate" : edge && mod(v,8.25)<2.2 ? "ink" : "sea");
      cutVolume(base,roof,(u,v,z,edge,top)=>{
        if(top && (z>=eave || !edge)) return mod(u+12,16.5)<1.65 ? "steel" : "slate";
        if(!edge && !top) return "iv";
        const line = (z+u*.072-v*.047)/4.8;
        const row = Math.floor(line);
        const across = (v*.86+u*.56-z*.86-row*3.1+index*5.1)/12.2;
        const col = Math.floor(across);
        const shift = mod(row*11+col*7+index*3,13);
        const facet = mod(across,1)+mod(line,1)*.4;
        const side = Math.abs(v)>65+(z-20)*.6;
        if(facet<.22 && shift<9) return side ? "ash" : "steel";
        if(facet>.84 && shift>8) return side ? "ice" : "iv";
        if(shift<3) return "tan";
        return side || shift>7 ? "iv" : "ash";
      });
      bar(base[2],roof[2],.86,"foam");
      for(const edge of vents) {
        const next = (edge+1)%plan.length;
        const facingA = edge===1 ? [0,index===3?.95:-.95] : [1,0];
        function along(t,z) {
          const low = point(base[edge],base[next],t), high = point(roof[edge],roof[next],t);
          const [u,v] = point(low,high,(z-low[2])/(high[2]-low[2]));
          return [u+facingA[0]*1.1,v+facingA[1]*1.1,z];
        }
        for(const [t,z] of [[.24,41],[.40,42.5],[.57,41.7]]) {
          bar(along(t,z-1.5),along(t+.095,z+2.2),1.4,"deep");
          bar(along(t,z-3),along(t+.095,z+.7),.92,"steel");
        }
      }
    });

    // アトリウム北面の自動引き戸。下の開口と舗装は同じ高さ。
    for(const side of [-1,1]) {
      const a = side*8.7, b = side*19.5, lo = Math.min(a,b), hi = Math.max(a,b);
      strip(59.7,70.7,lo,hi,0,14.8,"deep");
      strip(70.3,74.5,lo,hi,0,13.4,"sea");
      strip(72.8,74.5,side*18-1.02,side*18+1.02,0,13.4,"foam");
      strip(72.6,74.9,a-1.18,a+1.18,0,13.75,"ice");
      strip(74,74.8,side*13.8-.83,side*13.8+.83,1.65,11.05,"sky");
    }
    strip(69.3,75.1,-19.95,19.95,13.05,15.95,"foam");
    strip(71,74.7,-18.9,18.9,15.1,16.95,"steel");
    strip(73.2,74.6,-17.8,17.8,13.13,13.73,"ice");
    return {parts,colors,bounds,scale,origin,sill};
  }

  function belfastTerrain() {
    const cell=3.5, waterLevel=-21, angle=309*Math.PI/180;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const clamp=x=>Math.min(1,Math.max(0,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u), b=Math.floor(v), s=ease(u-a), t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }
    const colors={
      paving:'#c7c3b6', pavingJoint:'#b7b5a9', mapLand:'#a0a79e', landJoint:'#919a92',
      seaGrid:'#afafa2', landGrid:'#89938a', voyageInlay:'#d3ccaf', hullInlay:'#a0b1b3',
      upperEdge:'#b7b4a5', stairStone:'#b5b2a6', stairNose:'#9b9f94', stepWall:'#828a84',
      slipConcrete:'#aaada4', slipJoint:'#9ba097', titanicDeck:'#b4b6a9', deckInlay:'#cdd0be', railSlot:'#83796c',
      lawn:'#87946b', lawnShade:'#7b885e', memorialLawn:'#748c62', memorialWood:'#9b8f78', timberSeam:'#8e826e',
      pavement:'#b8b1a0', pavementJoint:'#aaa596', terraceGravel:'#a4a48f', curb:'#c8c2ae',
      asphalt:'#737e7e', asphaltPatched:'#77817e', roadMark:'#ddd7be', yard:'#9b9c91', yardConcrete:'#a6a59a',
      yardParking:'#838d8b', parkingMark:'#bdb9a7', yardGravel:'#92968c', yardDrain:'#818781',
      quayPaving:'#a5aba0', quayRubble:'#626b68', quayStone:'#7a8279', quayWall:'#626d6b',
      farPort:'#878e8d', farQuay:'#9ea19a',
      poolKerb:'#969f98', poolWater:'#566f76', poolDeep:'#4b656d',
      laganEdge:'#557782', laganBlue:'#607e88', laganDeep:'#587680',
    };
    const waterMaterials=['laganEdge','laganBlue','laganDeep'],river=new Set(waterMaterials);
    const poolMaterials=new Set(['poolWater','poolDeep']);
    const walkableMaterials=['ground','paving','pavingJoint','mapLand','landJoint','seaGrid','landGrid','voyageInlay',
      'hullInlay','upperEdge','stairStone','stairNose','slipConcrete','slipJoint','titanicDeck','deckInlay','railSlot',
      'memorialWood','timberSeam','pavement','pavementJoint','terraceGravel','curb','asphalt','asphaltPatched','roadMark',
      'yard','yardConcrete','yardParking','parkingMark','yardGravel','yardDrain','quayPaving','quayStone','farPort','farQuay'];
    const walkable=new Set(walkableMaterials);
    const plaza=[[-203,-235],[-142,-279],[-24,-296],[226,-265],[542,-259],[973,-266],[1025,-258],
      [1025,290],[781,292],[526,284],[242,275],[71,268],[-153,249],[-201,158]];
    const west=[[-480,-335,0],[-220,-350,0],[152,-360,0],[430,-386,0],[730,-423,0],[1120,-467,-12],
      [1512,-451,-18],[1722,-346,-20],[1840,36,-21]];
    const east=[[1038,316],[1150,325],[1260,335],[1450,341],[1611,344],[1722,290],[1840,36]];
    const far=[[-398,-610],[-80,-610],[248,-634],[492,-608],[687,-660],[1071,-675],[1440,-630]];
    const yardRoad=[[-315,317,0],[-105,322,0],[42,325,0],[248,328,0],[456,396,0],[752,412,0],
      [957,407,0],[1120,405,-10],[1350,421,-17.5],[1630,447,-17.5],[1850,476,-14]];
    const stairRanges=[[-250,-215],[-53,-16],[42,76],[249,280]];
    const meadow=[[1151,1190],[1207,1246],[1263,1304],[1320,1449]];

    function valueAt(points,u,axis) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i];
      return mix(a[axis],b[axis],clamp((u-a[0])/(b[0]-a[0])));
    }
    const shoreV=u=>valueAt(west,u,1);
    const shoreZ=u=>valueAt(west,u,2);
    const farV=u=>valueAt(far,u,1);
    const slipwayZ=u=>u<=1220?-14:u<1490?-17.5:-21;
    const inside=(points)=>{
      const left=Math.min(...points.map(([u])=>u)),right=Math.max(...points.map(([u])=>u));
      const bottom=Math.min(...points.map(([,v])=>v)),top=Math.max(...points.map(([,v])=>v));
      return (u,v)=>{
        if(u<left||u>right||v<bottom||v>top)return false;
        let hit=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[x,y]=points[j];
          if((b>v)!==(y>v)&&u<(x-a)*(v-b)/(y-b)+a)hit=!hit;
        }
        return hit;
      };
    };
    function spline(points) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(points.length-1,i+2)]];
        const steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/15);
        for(let j=1;j<=steps;j++) {
          const t=j/steps;
          const p=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([p(0),p(1),mix(b[2]??0,c[2]??0,t)]);
        }
      }
      return result;
    }
    function nearestPath(points,reach) {
      const tile=84, index=new Map();
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1],[a,b,h]=points[i];
        const dx=a-u,dy=b-v,length2=dx*dx+dy*dy;
        if(!length2)continue;
        const span={u,v,dx,dy,z,dz:h-z,length2};
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const key=r*128+c;
            if(!index.has(key))index.set(key,[]);
            index.get(key).push(span);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,result=null;
        for(const s of index.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const x=u-s.u,y=v-s.v,t=clamp((x*s.dx+y*s.dy)/s.length2);
          const d=(x-t*s.dx)**2+(y-t*s.dy)**2;
          if(d>=best)continue;
          best=d;
          result={distance:Math.sqrt(d),z:mix(s.z,s.z+s.dz,t)};
        }
        return result;
      };
    }
    const path=(points,reach)=>nearestPath(spline(points),reach);
    const onPlaza=inside(plaza);
    const lowerApron=inside([[1025,-258],[1038,316],...east.slice(1),[1722,-346],[1512,-316],[1220,-283]]);
    const westernLawn=inside([[-570,-335],[-220,-350],[152,-360],[430,-386],[730,-423],[1120,-467],
      [1512,-451],[1722,-346],[1512,-316],[1220,-283],[1025,-258],[973,-266],[542,-259],[226,-265],[-24,-296],[-570,-261]]);
    const forecourt=inside([[-83,365],[-7,355],[280,364],[349,397],[323,538],[240,552],[-83,549]]);
    const serviceYard=inside([[252,478],[338,422],[545,439],[663,448],[854,451],[1030,458],[1156,475],
      [1180,579],[1111,641],[945,655],[824,704],[736,824],[592,845],[458,785],[356,675],[276,592]]);
    const parkingCourt=inside([[332,514],[440,486],[555,503],[681,502],[756,550],[771,667],
      [745,760],[661,807],[523,781],[409,717],[345,645]]);
    const loadingApron=inside([[617,465],[730,460],[895,471],[1053,465],[1156,488],[1162,605],
      [1104,644],[968,620],[831,637],[714,606],[649,573]]);
    const parkingRows=[[395,631,546,575],[453,686,637,669],[512,722,721,752]];
    const road=path(yardRoad,51);
    const yardBranch=path([[838,410,-1],[834,470,-1],[816,550,-1],[788,666,-3.5],[768,840,-7]],34);
    const queenRoad=path([[-285,552,0],[-62,552,0],[132,559,0],[255,628,-3.5],
      [412,770,-3.5],[555,852,-3.5],[729,906,-7],[930,944,-7]],42);
    const lotEntry=path([[818,532,-1],[770,555,-3.5],[723,597,-3.5],[665,606,-3.5],
      [590,606,-3.5],[486,594,-3.5],[385,591,-3.5]],19);
    const westDrive=path([[-390,-279,0],[-40,-292,0],[255,-283,0],[661,-297,0],
      [831,-305,0],[911,-320,-1.75],[980,-330,-3.5]],15);
    const walkLink=path([[941,-248,0],[958,-278,0],[973,-307,0],[969,-348,-3.5],
      [964,-389,-7],[978,shoreV(978)+15,shoreZ(978)]],16);
    const crossing=path([[295,269,0],[301,291,0],[307,316,0],[329,372,0],[337,396,0],[333,412,0]],11);
    const yardWalk=path([[173,391,0],[230,389,0],[270,385,0],[306,391,0],[337,397,0]],10);
    const eastWalk=path([[333,400,0],[402,426,0],[472,438,0],[576,447,0],[686,455,0],
      [790,455,0],[940,452,0],[1052,452,-3.5],[1155,454,-10.5]],13);
    const yardPaths=[path([[414,429,0],[416,472,-3.5],[406,514,-3.5],[385,538,-3.5]],12),
      path([[632,449,0],[646,482,0],[670,503,0]],12),path([[934,452,0],[942,484,0],[943,511,0]],12)];
    const hqWalk=inside(rect(-40,310,512,540));
    const loop=inside([[944,-341],[967,-344],[984,-353],[1001,-354],[1017,-344],[1023,-331],
      [1020,-317],[1009,-310],[995,-308],[982,-312],[966,-320],[944,-320]]);
    const loopLine=path([[957,-331],[975,-332],[993,-341],[1008,-335],[1008,-326],[996,-320],
      [975,-326],[957,-331]],2.4);
    const officePads=[[-35,289,469,517,0],[40,120,387,478,0],[144,229,387,478,0],[-28,15,391,478,0],
      [236,284,391,478,0],[258,296,387,470,0],[8,243,413,477,0],
      [658,744,463,558,0],[760,865,488,599,0],[911,1009,469,571,0],[1048,1148,480,601,-7]];
    const ponds=[
      [[-67,80],[-53,145],[23,147],[51,108]],
      [[-61,-80],[-28,-146],[17,-144],[51,-109]],
    ].map(points=>{
      const u=points.reduce((a,p)=>a+p[0],0)/points.length,v=points.reduce((a,p)=>a+p[1],0)/points.length;
      return {rim:inside(points),water:inside(points.map(([a,b])=>[mix(u,a,.81),mix(v,b,.81)]))};
    });

    // Trace the inlaid northern-hemisphere map from the 2021 orthophoto. The warps use the door and transverse stairs.
    function fromOrtho([x,y]) {
      const e=x-578,n=925-y;
      return [76+(e*.326+n*.945)*1.97,(e*.945-n*.326)*.70];
    }
    const continents=[
      [[255,541],[345,519],[451,502],[576,500],[665,509],[716,525],[752,537],[769,553],
        [757,570],[777,583],[768,597],[748,602],[743,617],[719,613],[707,630],[685,627],
        [661,641],[636,631],[612,642],[580,640],[553,634],[526,649],[505,641],[482,656],
        [460,654],[438,670],[420,659],[395,649],[369,638],[335,622],[309,611],[284,591]],
      [[33,808],[141,767],[221,744],[280,704],[324,718],[366,705],[398,716],[424,730],[453,715],
        [482,706],[517,695],[550,687],[589,682],[615,689],[639,697],[648,716],[639,733],
        [613,744],[580,758],[549,777],[535,794],[549,806],[553,822],[574,830],[573,847],
        [552,877],[525,895],[501,919],[466,945],[418,978],[365,1014],[302,1044],[235,1090],
        [154,1081],[93,1014],[35,940]],
      [[594,782],[620,778],[634,788],[646,803],[633,822],[638,846],[619,850],[605,832],
        [589,837],[571,825],[581,812]],
      [[566,891],[584,893],[613,907],[632,919],[630,944],[608,957],[582,947],[566,935]],
      [[943,1003],[961,1018],[979,1023],[985,1044],[1005,1054],[1017,1069],[1039,1080],
        [1042,1102],[1070,1120],[1107,1148],[1160,1182],[1179,1217],[898,1219],[866,1142]],
    ].map(points=>inside(points.map(fromOrtho)));
    const graticules=[
      [[266,538],[336,516],[437,501],[550,499],[657,509],[775,545],[876,597],[972,676],[1051,759],
        [1120,859],[1173,959],[1202,1064],[1217,1151]],
      [[310,634],[436,611],[555,609],[663,620],[764,651],[862,700],[950,770],[1030,852],[1096,949],
        [1143,1053],[1170,1147]],
      [[429,620],[602,662],[751,704],[890,742],[1048,786]],
    ].map(points=>path(points.map(fromOrtho),2.2));
    const routeInlay=path([[188,-230],[292,-204],[396,-174],[497,-147],[573,-117],[620,-83],
      [682,-41],[747,-21],[836,-2]],2.6);
    const hulls=[-1,1].map(sign=>path([
      [152,sign*211],[249,sign*251],[478,sign*257],[728,sign*251],[1019,sign*230],
      [1060,sign*226],[1170,sign*232],[1590,sign*219],[1699,sign*193],[1728,sign*154],
      [1658,sign*91],[1170,sign*68],[1052,sign*61],[1017,sign*59],[729,sign*68],
      [439,sign*86],[244,sign*133],[152,sign*211],
    ],2.45));

    function pavingTile(u,v) {
      const a=(u+v)*Math.SQRT1_2,b=(u-v)*Math.SQRT1_2, span=14;
      const col=Math.floor(a/span),row=Math.floor(b/span);
      const x=(col+.5)*span,y=(row+.5)*span;
      const land=continents.some(region=>region((x+y)*Math.SQRT1_2,(x-y)*Math.SQRT1_2));
      if(u>134&&routeInlay(u,v))return 'voyageInlay';
      if(hulls.some(find=>find(u,v)))return 'hullInlay';
      if(graticules.some(find=>find(u,v)))return land?'landGrid':'seaGrid';
      if(mod(a,span)<1.25||mod(b,span)<1.25)return land?'landJoint':'pavingJoint';
      return land?'mapLand':'paving';
    }
    function deckDrawing(u,v) {
      if(v> -211&&v< -78&&u>1222&&u<1760) {
        const wide=mod(u-1222,120), y=Math.abs(v+144);
        if((Math.abs(wide-3)<2.2||Math.abs(wide-108)<2.2)&&y<52||Math.abs(y-52)<1.7&&wide<109)return true;
        const radius=Math.hypot((wide-25)*.68,(v+145));
        return Math.abs(radius-13)<2.1||Math.abs(wide-78)<1.6&&y<30;
      }
      return false;
    }
    function drySlipway(u,v) {
      const z=slipwayZ(u), a=Math.abs(v);
      let material=v<-37?'titanicDeck':'slipConcrete';
      if(v>70&&v<263&&u>=1131&&u<=1457) {
        if(meadow.some(([start,end])=>u>=start&&u<=end))material='memorialLawn';
        else material=mod(u-.09*v,7)<1.2?'timberSeam':'memorialWood';
      } else if(deckDrawing(u,v))material='deckInlay';
      else if(u>=1047&&(u<=1218||v<0&&u<1315)&&[94,109,177,196].some(track=>Math.abs(track-a)<2.1))material='railSlot';
      else if(hulls.some(find=>find(u,v)))material='hullInlay';
      else if(mod(u-22,66)<2||mod(v+(Math.floor(u/66)%2)*24,48)<1.6)material='slipJoint';
      return {z,material};
    }
    function eastYard(u,v) {
      if(parkingCourt(u,v)) {
        for(const [start,end,a,b] of parkingRows)if(u>=start&&u<=end&&v>=a&&v<=b) {
          if(v-a<3.5||mod(u-start+1.75,21)<3.5)return 'parkingMark';
        }
        return 'yardParking';
      }
      if(loadingApron(u,v))return mod(u+.7*v,49)<1.6||mod(v,38)<1.6?'yardDrain':'yardConcrete';
      if(serviceYard(u,v))return 'yardGravel';
      return 'yard';
    }

    function sample(u,v) {
      const bank=shoreV(u), opposite=farV(u), d=v-bank;
      if(v<opposite) {
        const material=opposite-v<13?'farQuay':mod(v+.07*u,125)<1.5?'quayPaving':'farPort';
        return {z:-7,material};
      }
      if(d<0||u>=1840&&v<152) {
        const band=Math.min(-d,v-opposite);
        return {z:waterLevel,material:band<12?'laganEdge':noise(u/78-7,v/88)>.52?'laganBlue':'laganDeep'};
      }
      const quay=shoreZ(u);
      if(d<7.4) {
        const edge=d<3.3;
        const z=Math.min(quay,Math.max(waterLevel+3.5,quay-(edge?14:7)));
        return {z,material:edge?'quayRubble':'quayStone'};
      }
      if(d<23)return {z:quay,material:'quayPaving'};

      const onLawn=westernLawn(u,v);
      let z=onLawn?mix(quay,0,ease((d-23)/102)):-3.5;
      let material=onLawn?noise(u/80,v/67)>.65?'lawnShade':'lawn':eastYard(u,v);
      if(lowerApron(u,v))({z,material}=drySlipway(u,v));
      if(onPlaza(u,v)) {
        z=0;
        material=u>1018?'upperEdge':pavingTile(u,v);
      }
      if(u>=1025&&u<=1049&&v>=-258&&v<=290) {
        const stair=stairRanges.some(([a,b])=>v>=a&&v<=b);
        const tread=Math.min(4,Math.floor((u-1025)/5));
        z=stair?-3.5*tread:-14;
        material=stair?mod(u-1025,5)<2.4?'stairNose':'stairStone':'slipConcrete';
      }
      if(forecourt(u,v)||hqWalk(u,v)) {
        z=0;
        material=mod(u+.4*v,21)<1.8?'pavementJoint':'pavement';
      }
      const mainRoad=road(u,v), branch=yardBranch(u,v), outerRoad=queenRoad(u,v);
      if(mainRoad||branch||outerRoad) {
        const base=mainRoad??branch??outerRoad, width=mainRoad?29.5:branch?17:23;
        z=mix(z,base.z,1-ease((base.distance-width-10)/10));
        if(base.distance<width+10) {
          if(base.distance<2.1&&mod(u,46)<14)material='roadMark';
          else if(base.distance<width)material=noise(u/60,v/18)>.67?'asphaltPatched':'asphalt';
          else material=base.distance<width+3.5?'curb':'pavement';
        }
      }
      const entry=lotEntry(u,v);
      if(entry&&entry.distance<15) {
        z=mix(z,entry.z,1-ease((entry.distance-10)/5));
        material=entry.distance<12?'asphaltPatched':'yardGravel';
      }
      const eastSide=eastWalk(u,v);
      const apronPath=yardPaths.map(find=>find(u,v)).find(Boolean);
      if(eastSide||apronPath) {
        const p=apronPath??eastSide;
        z=mix(z,p.z,1-ease((p.distance-7)/5));
        if(p.distance<8)material=mod(u+.3*v,26)<1.7?'pavementJoint':'pavement';
        else if(p.distance<10.5)material='yardDrain';
      }
      const drive=westDrive(u,v);
      if(drive||loop(u,v)) {
        z=loop(u,v)?-3.5:drive.z;
        material=loopLine(u,v)||drive?.distance<1.9&&mod(u,34)<11?'roadMark':'asphalt';
      }
      const link=walkLink(u,v);
      if(link) {
        z=mix(z,link.z,1-ease((link.distance-8)/6));
        if(link.distance<8.5)material=drive&&mod(v,9)<3.2?'roadMark':'terraceGravel';
        else if(link.distance<11.5)material='pavement';
      }
      const yardFoot=yardWalk(u,v), cross=crossing(u,v);
      if(yardFoot?.distance<7||cross?.distance<9) {
        z=0;
        material=cross&&mainRoad?.distance<29.5
          ?mod(u-.41*(v-346),10.5)<4.3?'roadMark':'asphalt'
          :'pavement';
      }
      for(const [a,b,c,d,h] of officePads)if(u>=a&&u<=b&&v>=c&&v<=d) {
        z=h;
        material=u>550?'yardConcrete':'pavement';
      }
      for(const pond of ponds)if(pond.rim(u,v)) {
        if(pond.water(u,v))return {z:-3.5,material:noise(u/24,v/22)>.55?'poolWater':'poolDeep'};
        return {z:0,material:'poolKerb'};
      }
      if(u>=72&&u<=948&&Math.abs(v)<=190) {
        z=0;
        if(!walkable.has(material))material='paving';
      }
      return {z,material};
    }

    const level=z=>Math.max(-15,Math.min(10,Math.round(z/cell)));
    const terrain={base:'land',color:colors.laganBlue,colors,walkableMaterials,sample,
      shoreV,farV,waterLevel,
      features:[{shape:'area',level:0,material:'paving',points:plaza.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const groundLevel=12,half=384,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area};
        const palettes={},names=[],waterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.71,.81,.90,.97,1.035].map(t=>rgb.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palettes[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(river.has(name))waterColors.push(...shades);
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=groundLevel;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v), h=heights[i]=groundLevel+level(z);
          const wide=noise(u/85+27,v/74), small=hash(r,c);
          const tone=Math.min(4,Math.max(1,Math.round(2.65+wide*.52+small*.38)));
          top[i]=palettes[material]+tone;
          walls[i]=palettes[material==='quayStone'||material==='quayRubble'||material==='farQuay'?'quayWall':
            material==='upperEdge'||material==='stairNose'?'stepWall':material]+1;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,groundLevel,heights,top,highest,(r,c,i,h)=>{
          const material=walls[i];
          if(material===palettes.quayWall+1&&heights[i]-h>2)return palettes.quayWall+(mod(r+Math.floor(h/2),9)===1?2:0);
          return material;
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,waterColors,waterMaterials,waterLevel,shoreV,farV,
          isWater(u,v) {const material=materialAt(u,v);return river.has(material)||poolMaterials.has(material);}};
      },
    };
    return {terrain,props:[]};
  }

  function belfastSlipways({heading,box,rod}) {
    const colors = {
      zinc:["#687577","#929b97","#bcc4b9"],
      alloy:["#7e8987","#a4aeaa","#ccd0c3"],
      rust:["#574337","#795742","#a2765a"],
      wood:["#625746","#8c7659","#b79a6f"],
      grain:["#78624f","#a78965","#c4a77a"],
      sill:["#66736c","#8d998d","#b1b4a2"],
      frame:["#49615a","#667f72","#84a295"],
      pane:["#455b55","#738781","#a5b1a0"],
      pale:["#92a39b","#b4b9a8","#d1d2be"],
    };
    const props = [];
    const put = (u,v,size=1,angle=heading)=>[u,v,size,angle];
    const support = (label,parts,at,surface=false)=>props.push({label,parts,at,surface});

    // 航路図の外縁にモールス符号の長椅子と短椅子を並べる。
    for(const [label,length,at] of [
      ["航路広場の短いモールスベンチ",7,[[178,-244],[265,233],[511,254],[623,-248]]],
      ["航路広場の長いモールスベンチ",16,[[142,-242],[206,-248],[302,231],[333,237],[483,252],[542,258],[655,-252]]],
    ]) {
      const parts = [box(0,0,4.05,2.45,length/2,1.09,"wood",.28)];
      for(const x of [-1.6,0,1.6]) parts.push(rod(x,-length/2,5,x,length/2,5,.6,"grain"));
      for(const y of [-length*.33,length*.33]) parts.push(box(0,y,1.8,1.75,1.14,1.8,"zinc"));
      support(label,parts,at.map(([u,v])=>put(u,v,1.35)),true);
    }

    const stairSpans = [[-250,-215],[-53,-16],[42,76],[249,280]];
    const closed = [[-260,-250],[-215,-53],[-16,42],[76,249],[280,285]];
    for(const [start,end] of closed) {
      const n = Math.ceil((end-start)/46);
      for(let i=0;i<n;i++) {
        const a = start+(end-start)*i/n, b = start+(end-start)*(i+1)/n;
        const scale = 1.55, w = (b-a)/(2*scale), h = 6/scale;
        const parts = [rod(-w,0,h,w,0,h,.62,"alloy")];
        // 各階段に間隔を空け、段上の支柱を敷石に載せる。
        for(const x of i===0?[-w,0,w]:[0,w]) {
          parts.push(rod(x,0,0,x,0,h,.77,"zinc"));
          parts.push(box(x,0,.3,.87,1.03,.3,"alloy"));
        }
        support(`段上の手すり ${start}.${i}`,parts,[put(1021.5,(a+b)/2,scale)],true);
      }
    }
    const handrail = [
      rod(0,-15.1,15.1,0,-.1,5.6,.76,"alloy"),
      rod(0,-14.1,9,0,-14.1,14.6,.75,"zinc"),
      rod(0,-7.15,4.35,0,-7.15,10.2,.76,"zinc"),
      rod(0,-.1,0,0,-.1,5.6,.75,"zinc"),
    ];
    support("短い階段の下り手すり",handrail,stairSpans.flatMap(([a,b])=>[
      put(1048,a+2,1.55),put(1048,b-2,1.55),
    ]),true);

    const pole = [box(0,0,12.15,.76,.95,12.15,"rust"),
      box(0,0,1.05,1.2,1.3,1.05,"zinc"),
      rod(-2.8,0,18.35,2.8,0,18.35,.56,"rust"),
      box(-2.55,.38,17.7,.93,1.22,.58,"zinc"),box(2.55,.38,17.7,.93,1.22,.58,"zinc"),
      box(-2.55,.7,17.33,.62,.66,.38,"pale"),box(2.55,.7,17.33,.62,.66,.38,"pale"),
    ];
    support("両船台の細高い照明柱",pole,[-1,1].flatMap(side=>[
      put(1065,side*244,1.40),put(1133,side*244,1.32),put(1204,side*243,1.35),
      put(1269,side*242,1.38),put(1356,side*229,1.28),
      put(1078,side*38,1.37),put(1173,side*38,1.32),put(1282,side*38,1.24),
    ]),true);

    const plinth = [
      box(0,0,1.16,21.85,19.18,1.16,"sill",.32),
      box(0,0,4.1,21.35,18.57,2.8,"frame"),
      box(0,0,6.76,20.6,17.82,.84,"pane"),
      box(0,-7,7.2,19.75,4.54,.75,"pale"),
      box(0,6.1,7.14,19.75,6.93,.66,"pane"),
    ];
    for(const x of [-20.85,-13.9,-7,0,7,13.9,20.85]) {
      plinth.push(rod(x,-18.81,2.4,x,-18.81,6.96,.63,"zinc"));
      plinth.push(rod(x,18.81,2.4,x,18.81,6.96,.63,"zinc"));
      plinth.push(rod(x,-17.7,7.5,x,17.7,7.5,.49,"frame"));
    }
    support("二つの船台に残る低い展示台",plinth,[put(1106,-122,1.5),put(1106,202,1.5)],true);
    return {props,colors};
  }

  function belfastYard({heading,box,rod,oval}) {
    const colors={
      brick:["#6c4542","#995e51","#b2715d"], terracotta:["#7c5047","#a96c58","#c68b72"],
      brickDark:["#624848","#825650","#a46e5d"], redSand:["#805647","#a87560","#c68a71"],
      buff:["#8d8170","#bdb39a","#d7cbb0"], render:["#8d948d","#b3b5a6","#d8dacc"],
      grit:["#6f716e","#92938a","#b4b4a6"], joints:["#69544b","#8f6a58","#b18a72"],
      slate:["#3b474f","#57616a","#77818a"], zinc:["#566169","#768187","#a2aaac"],
      corrugated:["#676f6e","#959c94","#b9bdb3"],
      modern:["#4d5058","#626871","#7f838b"], steel:["#495b61","#6c8286","#9caaac"],
      glass:["#314757","#486b7b","#729aaa"], glassLight:["#526e77","#78969c","#a8babc"],
      black:["#343646","#4b5159","#656b70"], wood:["#493d3d","#65524c","#907467"],
      roller:["#4b585b","#707d7a","#96a39b"],
    };
    const props=[];
    function asset(label,u,v,size,radius,height,shape,surface=false) {
      const parts=[];
      const n=x=>+(x/size).toFixed(3);
      const point=(a,b,z)=>[n(v-b),n(a-u),n(z)];
      const block=(a,x,b,y,z,h,m,r=0)=>parts.push(
        box(...point((a+x)/2,(b+y)/2,(z+h)/2),n((y-b)/2),n((x-a)/2),n((h-z)/2),m,n(r)));
      const bar=(a,b,r,m)=>parts.push(rod(...point(...a),...point(...b),n(r),m));
      const round=(a,b,z,ru,rv,rz,m)=>parts.push(oval(...point(a,b,z),n(rv),n(ru),n(rz),m));
      shape({block,bar,round});
      const prop={label,parts,at:[[u,v,size,heading]],bounds:{radius,height},surface};
      props.push(prop);
      return prop;
    }
    function trim({block}, axis, edge, dir, q, w, z,h,color,out=1) {
      const q0=q-w,q1=q+w;
      const center=edge+dir*out, a=center-1.12,x=center+1.12;
      if(axis==="u")block(a,x,q0,q1,z,h,color);
      else block(q0,q1,a,x,z,h,color);
    }
    function opening(shape,axis,edge,dir,q,w,z,h,frame="buff",fill="glass",arch=false) {
      trim(shape,axis,edge,dir,q,w+.94,z-.4,h-Number(arch)*2.5,frame,1.15);
      if(arch)trim(shape,axis,edge,dir,q,w*.71,z+2,h+1.25,frame,1.15);
      trim(shape,axis,edge,dir,q,w,z+.4,h-(arch?2.1:.65),fill,1.97);
      if(arch)trim(shape,axis,edge,dir,q,w*.64,h-2.6,h+.2,fill,2.25);
      trim(shape,axis,edge,dir,q,w+.95,z-.5,z+.85,frame,2.5);
      if(h-z>6.5)trim(shape,axis,edge,dir,q,w,z+(h-z)*.48,z+(h-z)*.48+.78,frame,2.47);
    }
    function roof(shape,a,x,b,y,eave,rise,metal,masonry,ridgeU,over=1.1) {
      const {block,bar}=shape;
      const midpoint=ridgeU?(b+y)/2:(a+x)/2;
      const half=ridgeU?(y-b)/2:(x-a)/2;
      const slices=Math.ceil(half/2.4),step=half/slices;
      for(let i=-slices;i<=slices;i++) {
        const k=midpoint+i*step,dz=rise*(1-Math.abs(i)/slices),z=eave+dz,w=step*.66;
        if(ridgeU) {
          if(dz>.5)block(a,x,k-w,k+w,eave-.5,z,masonry);
          block(a-over,x+over,k-w,k+w,z-.95,z+1.35,metal);
        } else {
          if(dz>.5)block(k-w,k+w,b,y,eave-.5,z,masonry);
          block(k-w,k+w,b-over,y+over,z-.95,z+1.35,metal);
        }
      }
      if(ridgeU)bar([a,midpoint,eave+rise+1],[x,midpoint,eave+rise+1],.79,metal);
      else bar([midpoint,b,eave+rise+1],[midpoint,y,eave+rise+1],.79,metal);
    }
    function bays(a,x,n) {
      return Array.from({length:n},(_,i)=>a+(x-a)*(i+.5)/n);
    }
    function brickSide(shape,axis,edge,dir,from,to,height,n,material) {
      const mid=(from+to)/2,half=(to-from)/2;
      for(const z of [3,14.6,25.4,height-2.1])
        trim(shape,axis,edge,dir,mid,half,z,z+1.6,z<15?"redSand":"joints",1.45);
      for(const at of bays(from,to,n)) {
        for(const [z,h] of [[4.9,12.9],[17.0,23.9],[28.0,34.4]])
          if(h<height-1)opening(shape,axis,edge,dir,at,2.9,z,h,material==="redSand"?"joints":"redSand","glass",z<14);
      }
    }

    const office=asset("ハーランド・アンド・ウルフの旧本部と二つの製図室",68,453,2.14,84,34,shape=>{
      const {block,bar,round}=shape;
      // Queen's Road frontage and returns are joined by the stone courses under the mansard.
      for(const [a,x,m] of [[-95,-54,"brick"],[-54,55,"redSand"],[55,133,"terracotta"],[133,186,"redSand"],[186,220,"brick"]]) {
        block(a,x,472,513,-2.5,39.3,m);
        brickSide(shape,"v",513,1,a+1,x-1,39.3,Math.round((x-a)/14),m);
        brickSide(shape,"v",472,-1,a+1,x-1,39.3,Math.round((x-a)/17),m);
        for(const u of [a+1.35,x-1.35])trim(shape,"v",513,1,u,1.1,4,38,"brickDark",1.4);
      }
      block(-95.5,220.5,471.6,513.4,0,3.0,"grit");
      block(-96.2,221.2,470.8,514.2,38.2,40.9,"redSand");
      block(-94,219,473.4,511.7,40,42.7,"buff");
      for(let i=0;i<7;i++) {
        const t=i/6;
        block(-91+t*7,216-t*7,474+t*7.3,511-t*7.3,42+i*1.19,44+i*1.19,"slate");
      }
      // Reinstated low mansard floor with recessed dormers along the street and the courtyard.
      for(const u of bays(-87,215,34)) for(const [v,dir] of [[505.6,1],[479.4,-1]]) {
        block(u-2.6,u+2.6,v-2.2,v+2.2,42.5,48.6,"zinc");
        trim(shape,"v",v+dir*1.6,dir,u,1.73,44,48.1,"glass",1.2);
      }
      for(const u of [-66,-8,145,201]) {
        block(u-3.05,u+3.05,487.5,494.1,46,54.4,"brickDark");
        block(u-3.7,u+3.7,487,494.7,53.6,55.5,"redSand");
      }
      const entrance=78;
      opening(shape,"v",513,1,entrance,4.95,.1,16.4,"buff","wood",true);
      for(const u of [entrance-7,entrance+7])trim(shape,"v",513,1,u,1.7,.2,16,"redSand",2.6);
      block(entrance-9.6,entrance+9.6,512.3,516.2,15.1,17.5,"buff");
      bar([entrance-8.6,515.4,17.5],[entrance,515.4,22],1.1,"redSand");
      bar([entrance,515.4,22],[entrance+8.6,515.4,17.5],1.1,"redSand");
      block(entrance-8,entrance+8,513,519,0,1.7,"grit");

      for(const [a,x] of [[-89,-54],[175,215]]) {
        block(a,x,395,474,-2.8,35.7,"brick");
        brickSide(shape,"v",395,-1,a,x,35.7,3,"brick");
        brickSide(shape,"u",a,-1,396,472,35.7,5,"brick");
        brickSide(shape,"u",x,1,396,472,35.7,5,"brick");
        roof(shape,a,x,396,474,35.2,8.6,"slate","brick",false);
        for(const v of [405,455]) {
          block((a+x)/2-3,(a+x)/2+3,v-3,v+3,41,48,"brickDark");
          block((a+x)/2-4,(a+x)/2+4,v-3.7,v+3.7,47,49,"redSand");
        }
      }
      for(const [a,x,b] of [[-21,51,391],[83,160,391]]) {
        const mid=(a+x)/2;
        block(a,x,b,474,-2.8,29.1,"brick");
        block(a+.35,x-.35,b-1.45,b+2.4,0,29.2,"render");
        roof(shape,a,x,b-1.1,474,28.6,15.8,"zinc","render",false);
        for(const u of bays(a+3,x-3,6)) {
          opening(shape,"v",b-1.2,-1,u,3.15,3.1,13.6,"buff","glass",true);
          trim(shape,"v",b-1.1,-1,u-4.05,.8,2.5,16.1,"buff",1.42);
        }
        for(const d of [-21,-10.5,0,10.5,21])
          opening(shape,"v",b-1.1,-1,mid+d,3.35,20.7,36.5-Math.abs(d)*.37,"buff","glassLight",true);
        round(mid,b-2,39.0,2.5,1.32,1.98,"slate");
        for(const [dir,u] of [[-1,a],[1,x]]) {
          for(const v of [408,423,438,453,468])
            opening(shape,"u",u,dir,v,3.2,8.5,18.9,"redSand","glass",true);
          bar([u+dir,392,27],[u+dir,471,27],1.2,"zinc");
        }
        for(const v of [410,430,450,465]) for(const d of [-11,11]) {
          block(mid+d-3.2,mid+d+3.2,v-5.4,v+5.4,37.3,39.8,"steel");
          block(mid+d-2.25,mid+d+2.25,v-4.3,v+4.3,39.55,41.75,"glassLight");
        }
        block(mid-2.55,mid+2.55,b+5,b+10,42.4,49,"render");
      }

      // The three glazed links occupy the gaps between the old gabled workshops.
      for(const [a,x,b,h] of [[-54,-20,416,12.5],[51,84,389,15.4],[160,175,417,12.1]]) {
        block(a,x,b,474,.2,2.2,"grit");
        block(a+.4,x-.4,b+1.5,474,2.2,h,"glassLight");
        roof(shape,a,x,b,474,h,5.9,"steel","glassLight",false,.7);
        for(const u of bays(a+1,x-1,Math.max(2,Math.round((x-a)/5))))
          trim(shape,"v",b,-1,u,1.0,1.8,h,"steel",1.25);
        trim(shape,"v",b,-1,(a+x)/2,(x-a)*.46,8.4,9.5,"steel",1.5);
        opening(shape,"v",b,-1,(a+x)/2,3.7,.35,8.8,"steel","glass");
      }
      opening(shape,"v",390,-1,112,4.75,.1,11.5,"steel","glass");
      block(105,119,384.7,390,.1,1.15,"grit");

      // Northern addition. Steel and glass link remains below the restored red block.
      block(197,227,391,466,-2.8,41.9,"modern");
      block(200,227,398,458,41.8,53.1,"modern");
      block(200,227,398,458,52.1,54.4,"zinc");
      block(202,226,394,404,0,9.7,"glassLight");
      for(const [axis,e,d,centers] of [["u",227,1,[399,411,431,448,459]],["v",391,-1,[204,217]],["v",466,1,[205,218]]]) {
        for(const at of centers) {
          trim(shape,axis,e,d,at,2.85,.6,39.2,"steel",1.5);
          for(const z of [2,13.4,23.7,32.2])
            trim(shape,axis,e,d,at,1.97,z,z+6.6,z<7?"glassLight":"glass",2.25);
        }
      }
      for(const v of [402,421,442,456]) {
        trim(shape,"u",227,1,v,.76,0,46,"modern",2.6);
      }
      block(202,222,465.5,473.2,0,12.15,"glassLight");
      block(202,222,465.5,474.2,11.9,13.65,"zinc");
      for(const u of [204,210,216,222])trim(shape,"v",471,1,u,.8,1.1,11.7,"steel",1.4);
    });
    office.at[0][0]=133;

    const sheds=[
      ["船台に近い低い作業上屋",662,737,470,553,14.2,7.6,"grit","corrugated"],
      ["二連屋根の造船所上屋",764,861,495,594,16.2,7.4,"render","zinc"],
      ["金属扉と庇の作業棟",915,1005,477,567,14.7,6.8,"grit","corrugated"],
      ["造船所奥の暗い長屋根",1052,1144,484,597,18.1,8.7,"grit","slate"],
    ];
    for(const [i,[label,a,x,b,y,eave,rise,wall,metal]] of sheds.entries()) {
      const u=(a+x)/2,v=(b+y)/2;
      asset(label,u,v,1.66,47,24,shape=>{
        const {block,bar}=shape, double=i===1;
        block(a,x,b,y,-2,3.5,"grit");
        block(a,x,b,y,2.4,eave,wall);
        const wings=double?[[b,v],[v,y]]:[[b,y]];
        for(const [low,high] of wings) {
          roof(shape,a,x,low,high,eave,rise,metal,wall,true,1.4);
          const center=(low+high)/2;
          for(const U of bays(a+3,x-3,i===3?5:4)) {
            block(U-2.9,U+2.9,center-5.5,center+4.4,eave+rise-1.7,eave+rise+1.1,"steel");
            block(U-2.4,U+2.4,center-4.5,center+3.4,eave+rise,eave+rise+1.7,"glassLight");
          }
        }
        for(const [edge,dir] of [[b,-1],[y,1]]) {
          trim(shape,"v",edge,dir,u,(x-a)*.49,eave-1.6,eave-.3,"steel",1.2);
          for(const [j,U] of bays(a+2,x-2,i===2?5:4).entries()) {
            const vehicle=dir<0&&j===1||dir>0&&j%2===i%2;
            if(vehicle) {
              opening(shape,"v",edge,dir,U,i===1?7.2:6.05,.12,11,"steel",j===1?"roller":"black");
              for(const z of [3.3,5.6,8.1])
                trim(shape,"v",edge,dir,U,5.35,z,z+.6,"grit",2.68);
            } else opening(shape,"v",edge,dir,U,3.75,6.2,11.9,"steel","glass");
            trim(shape,"v",edge,dir,U-(x-a)*.105,1.1,.5,eave,"grit",1.4);
          }
        }
        for(const [k,V] of bays(b+6,y-6,i===3?6:4).entries()) {
          opening(shape,"u",x,1,V,k%3===0?5.0:3.8,k%3===0?.15:6.4,12.2,"steel",k%3===0?"roller":"glass");
        }
        if(i===2) {
          block(u-17,u+17,b-3.05,b+1.4,11.6,13.1,"zinc");
          bar([u-17,b-2.6,11.3],[u-17,b-2.6,1.1],.77,"steel");
          bar([u+17,b-2.6,11.3],[u+17,b-2.6,1.1],.77,"steel");
        }
        bar([x+.4,y,1],[x+.4,y,eave],.72,"black");
        if(i===1||i===3)for(const V of [v+8,v+21])
          block(u-2.5,u+2.5,V-2.15,V+2.15,eave+2,eave+rise+3.5,"zinc");
      });
    }
    return {props,colors};
  }

  function belfastParking({heading,box}) {
    const colors={
      rubber:["#2f3236","#43484a","#5b6060"],
      glass:["#304d56","#4c6870","#789397"],
      silver:["#979e9f","#bac0bf","#d9dcd5"],
      blue:["#415263","#5f7185","#8898a3"],
      beige:["#8c7662","#a89377","#c1b197"],
      tail:["#71474a","#9c6a68","#c29083"],
    };
    const props=[];
    for(const [label,u,v,facing,color,wagon] of [
      ["駐車場の銀灰のワゴン",405.5,560.5,90,"silver",true],
      ["駐車場の青灰の乗用車",489.5,560.5,270,"blue",false],
      ["駐車場のベージュの乗用車",505.5,653,90,"beige",false],
      ["駐車場の白いワゴン",606.5,736.5,270,"silver",true],
    ]) {
      const d=wagon?11:10.3, roof=wagon?9.6:8.6, rear=wagon?-7.8:-5.3;
      const a=(rear+4.5)/2, b=(4.5-rear)/2;
      const parts=[box(0,0,4.05,4.4,d,1.8,color,.9),
        box(0,a,(5.6+roof)/2,3.95,b,(roof-5.6)/2,"glass",.6),
        box(0,a-.2,roof,3.65,b-1.2,.65,color,.42)];
      for(const x of [-3.45,3.45]) {
        for(const y of [-d*.62,d*.6]) parts.push(box(x,y,1.15,1.35,1.6,1.15,"rubber"));
        parts.push(box(x,1.1,(5.8+roof)/2,.53,.57,(roof-5.8)/2,color));
        parts.push(box(x*.8,d-.2,4.15,.78,.54,.6,"silver"),box(x*.8,-d+.25,4.15,.78,.54,.6,"tail"));
      }
      props.push({label,parts,at:[[u,v,1.06,heading+facing]],surface:true});
    }
    return {props,colors};
  }

  const belfastRiverLayout=(()=>{
    const waterLevel=-21;
    const shore=[[-480,-335,0],[-220,-350,0],[152,-360,0],[430,-386,0],[730,-423,0],
      [1120,-467,-12],[1512,-451,-18],[1722,-346,-20],[1840,36,-22]];
    const far=[[-398,-610],[-80,-610],[248,-634],[492,-608],[687,-660],[1071,-675],[1440,-630]];
    const walkwayOffset=15;
    const link=[[941,-248,0],[958,-278,0],[973,-307,0],[969,-348,-3.5],[964,-389,-7],[978,-436,-7]];
    function along(points,u,index) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i];
      const t=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));
      return a[index]+(b[index]-a[index])*t;
    }
    return {waterLevel,shore,far,link,walkwayOffset,
      shoreV:u=>along(shore,u,1), farV:u=>along(far,u,1), walkwayZ:u=>Math.round(along(shore,u,2)/3.5)*3.5};
  })();

  function belfastRiver({heading,box,rod,oval}) {
    const {shoreV,farV,waterLevel}=belfastRiverLayout;
    const colors={
      slate:["#4d595b","#637172","#7d8782"], ash:["#717d7c","#949e96","#adb4a8"],
      iv:["#939f9e","#b1bab6","#cbd0c5"], deep:["#415457","#556969","#667a78"],
      moss:["#5a6558","#75816c","#929b82"], steel:["#536c74","#798e90","#a0aca6"],
      ink:["#3a4b52","#526268","#65777b"], wood:["#665f51","#877d68","#a29981"],
      tan:["#6d776c","#8a9786","#9da698"], foam:["#6e8488","#93a5a6","#bac4bc"],
      sun:["#82754c","#ab975c","#c6b780"], tea:["#71665e","#8c7c6e","#9c8e7b"],
      red:["#6d504d","#8b645b","#aa8172"], sea:["#415f6a","#5d7980","#829297"],
    };
    const props=[];
    const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const angle=(du,dv)=>heading+Math.atan2(dv,du)*180/Math.PI;

    function model(label,anchor,size,facing,draw,bounds) {
      const parts=[];
      const n=value=>Number((value/size).toFixed(3));
      draw({
        block:(x,y,z,a,b,h,material,round=.07)=>parts.push(box(n(x),n(y),n(z),n(a),n(b),n(h),material,n(round))),
        bar:(a,b,r,material)=>parts.push(rod(...a.map(n),...b.map(n),n(r),material)),
        ellipse:(x,y,z,a,b,h,material)=>parts.push(oval(n(x),n(y),n(z),n(a),n(b),n(h),material)),
      });
      props.push({label,parts,at:[[...anchor,size,facing]],surface:true,bounds});
    }

    // Stones lie along the outside of the footway and rest in the revetment.
    for(let i=0;i<29;i++) {
      const u=-177+i*46+4.1*Math.sin(5*i),v=shoreV(u);
      const facing=angle(10,shoreV(u+5)-shoreV(u-5));
      const span=9+i%4*2.5;
      model(`西の護岸の捨て石 ${i+1}`,[u,v+5.2],1.45,facing,({block,ellipse})=>{
        block(1.24,-.54,1.01,3.05,span*.62,1.21,"slate",.61);
        for(let j=0;j<4;j++) {
          const drift=Math.sin(i*9.6+j*6.8);
          const x=2.0+drift*1.1,y=(j-1.51)*span*.46+.8*Math.sin(i+j);
          const tall=1.82+(i*7+j*3)%9*.16;
          ellipse(x,y,tall*.41,2.8+drift*.7,3.55+Math.cos(i+j),tall,j===1?"ash":"slate");
          if((i+j)%4===0)block(x-1.3,y-.65,1.44,2.6,2.8,1.18,"moss",.61);
        }
      },{radius:20,height:8});
    }

    // Barriers are confined to the short paved viewpoints, clear of the path junction.
    const overlooks=[[714,749],[751,786],[1021,1056],[1058,1093]];
    for(const [index,[a,b]] of overlooks.entries()) {
      const v0=shoreV(a),v1=shoreV(b),u=(a+b)/2,v=(v0+v1)/2;
      const cap=Math.hypot(b-a,v1-v0)/2;
      model(`ラガン川の遊歩道の短い柵 ${index+1}`,[u,v+11.9],1.41,angle(b-a,v1-v0),({block,bar})=>{
        const x=2.12;
        block(x,0,.39,1.15,cap+.22,.71,"ash");
        bar([x,-cap,7.1],[x,cap,7.1],1.02,"steel");
        bar([x,-cap,3.63],[x,cap,3.63],.64,"ink");
        for(let y=-cap+.4;y<cap;y+=7.0) {
          block(x,y,.43,1.12,1.11,.67,"ash");
          bar([x,y,.48],[x,y,7.06],.71,"steel");
        }
      },{radius:17,height:10});
    }
    for(const [index,u] of [492,837,1081].entries()) {
      model(`河岸の腰掛け ${index+1}`,[u,shoreV(u)+28.5],1.45,angle(16,shoreV(u+8)-shoreV(u-8)),({block})=>{
        for(const y of [-6.6,6.6])block(0,y,1.91,1.82,1.48,1.93,"slate");
        block(0,0,3.88,2.61,9.19,.73,"wood");
        block(-1.9,0,5.81,.67,9.12,.67,"wood");
      },{radius:12,height:9});
    }

    function shed(label,u,v,length,width,wall,rise,skin,roof,doorA,doorB) {
      model(label,[u,v],1.65,heading-4,({block,bar})=>{
        const halfLength=length/2,halfWidth=width/2;
        block(0,0,wall*.49,halfWidth,halfLength,wall*.51,skin,.5);
        const rows=Math.ceil(rise/1.15);
        for(let i=0;i<=rows;i++) {
          const z=wall+i*rise/rows, span=halfWidth*(1-i/(rows+1));
          block(0,0,z,span+.62,halfLength+.78,1.01,roof);
        }
        bar([0,-halfLength-.9,wall+rise+.39],[0,halfLength+.9,wall+rise+.39],.85,"ash");
        for(const [index,y] of [-halfLength*.61,-halfLength*.02,halfLength*.62].entries()) {
          const arch=wall*.39;
          block(-halfWidth-.23,y,arch,1.08,index===1?6.85:4.22,arch,doorB);
          block(-halfWidth-.73,y,arch,.75,index===1?5.9:3.52,arch*.83,doorA);
          block(-halfWidth-.99,y,arch*1.80,.54,index===1?6.2:3.73,.63,"iv");
        }
        for(const y of [-halfLength-.15,halfLength+.15]) {
          block(0,y,wall*.55,halfWidth*.31,.76,wall*.43,doorB);
          block(.3,y,wall*.93,halfWidth*.39,.85,.68,"iv");
        }
      },{radius:42,height:21});
    }

    // The far wharf has a dominant pale long roof, with lower sheds behind it.
    shed("ヨーク・ドック側の長い白屋根の上屋",618,farV(618)-51,102,38,12.2,6.3,"ash","iv","slate","foam");
    shed("対岸の青灰色の作業上屋",493,farV(493)-29,58,31,10.9,4.3,"steel","foam","ink","ash");
    shed("対岸の岸壁に沿う低い倉庫",740,farV(740)-31,67,29,10.1,4.7,"tan","ash","deep","foam");

    const craneU=555;
    model("対岸の短い荷役ブーム",[craneU,farV(craneU)-10],1.67,heading-12,({block,bar,ellipse})=>{
      block(0,0,1.05,5.76,7.12,1.12,"slate",.5);
      ellipse(0,0,2.4,3.81,4.84,1.65,"tan");
      block(0,0,8.3,2.40,2.92,5.61,"sun");
      block(1.92,-1.1,14.2,2.88,3.43,2.08,"sun",.42);
      block(1.81,1.83,14.86,2.26,.78,1.14,"ink");
      const foot=[-.25,.35,15.5], tip=[-36.0,3.9,31.2];
      bar(foot,tip,1.66,"sun");
      bar([-2.1,.2,13.82],[-36.0,3.9,30.6],1.12,"tea");
      for(let j=0;j<5;j++) {
        const a=j/5,b=(j+1)/5;
        bar([mix(foot[0],tip[0],a),mix(foot[1],tip[1],a),mix(foot[2],tip[2],a)-1.32],
          [mix(foot[0],tip[0],b),mix(foot[1],tip[1],b),mix(foot[2],tip[2],b)+.26],.65,"sun");
      }
      bar([-.3,0,18.3],[5,-.95,10.8],.94,"slate");
      bar(tip,[tip[0],tip[1],12.1],.51,"slate");
      block(tip[0],tip[1],11.72,.96,1.07,.85,"sun");
    },{radius:27,height:25});

    const landingU=512;
    model("対岸の作業桟台と水面の支柱",[landingU,farV(landingU)+9],1.56,heading,({block,bar})=>{
      for(const x of [-7.5,5.9])for(const y of [-9,8.6]) {
        bar([x,y,0],[x,y,13.9],1.43,"deep");
        block(x,y,6.21,1.22,1.56,4.6,"ink");
      }
      block(1.2,0,13.45,11.6,11.82,1.37,"tan");
      block(-10.26,0,13.92,1.08,11.17,.89,"iv");
      block(1.12,9.6,14.13,9.1,.92,.71,"ash");
    },{radius:13,height:12});

    for(const [index,u] of [409,451,585,672,711,757,808].entries()) {
      model(`対岸の係船柱と岸壁の縁 ${index+1}`,[u,farV(u)-5.8],1.37,heading-5,({block,ellipse})=>{
        block(-1.01,0,.43,2.1,8.3,.61,"foam");
        ellipse(-.72,-.74,1.84,1.39,1.60,1.16,"ink");
        block(-1.16,-.74,2.77,1.58,1.45,.58,"slate",.44);
      },{radius:10,height:5});
    }

    const rows=[{u:574,offset:25,spacing:12,tone:"tea"},{u:695,offset:26,spacing:11,tone:"sea"}];
    for(const [index,row] of rows.entries()) {
      model(`対岸の荷捌き場の資材列 ${index+1}`,[row.u,farV(row.u)-row.offset],1.57,heading,({block})=>{
        for(let j=0;j<3;j++) {
          const y=(j-1)*row.spacing;
          block(0,y,2.36,3.39,row.spacing*.44,2.34,j===0?"slate":row.tone,.21);
          block(-3.06,y,2.54,.54,row.spacing*.40,2.13,"ash");
          block(-.15,y,4.82,3.08,row.spacing*.40,.46,"foam");
        }
      },{radius:14,height:8});
    }
    for(const [index,u] of [594,656,712,775].entries()) {
      const v=farV(u);
      model(`対岸の荷捌き場の区画線 ${index+1}`,[u,v-19],1.45,angle(18,farV(u+9)-farV(u-9)),({block,bar})=>{
        block(-4.3,0,.39,.53,10.85,.47,"ash");
        for(const y of [-9.75,-2.9,4.25,11.0])bar([-4.25,y,.81],[3.1,y+3.95,.81],.69,"foam");
      },{radius:12,height:5});
    }

    function boat(label,u,offset,length,reverse) {
      const half=length/2;
      model(label,[u,farV(u)+offset],1.54,heading+(reverse?180:0),({block,ellipse,bar})=>{
        for(let y=-half+.5;y<half;y+=2.25) {
          const shape=clamp(y>0?1-(y/(half+5))**2:1+(y/half)*.18,.19,1);
          const width=6.9*shape;
          block(0,y,1.24,width,1.38,1.24,"ink",.28);
          block(0,y,2.68,width*.94,1.38,.57,"sea",.21);
          block(0,y,3.45,width*.86,1.37,.49,"ash",.19);
        }
        block(0,-half*.30,5.84,4.61,6.82,2.03,"iv",.39);
        block(0,-half*.28,7.23,3.65,5.12,.61,"slate");
        block(0,-half*.10,6.41,3.93,.61,.82,"deep");
        block(-3.97,-half*.27,6.50,.66,4.38,.74,"deep");
        ellipse(.5,-half*.54,7.51,1.22,1.42,1.35,"tea");
        bar([.7,-half*.20,7.60],[.7,-half*.21,10.57],.69,"steel");
        block(0,half*.49,4.15,2.64,2.13,.49,"foam");
      },{radius:26,height:10});
    }
    boat("対岸係船場の作業艇",424,26,51,false);
    boat("対岸岸壁に係留する支援船",677,22,62,true);

    function createMotion(ground,camera) {
      const pack=value=>{
        const rgb=typeof value==="string"?Number.parseInt(value.slice(1),16):value;
        return (0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
      };
      const permitted=new Set((ground.waterColors??[]).map(pack));
      const masks=new WeakMap(),yaw=camera.heading*Math.PI/180;
      const sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      const near=ground.shoreV??shoreV,opposite=ground.farV??farV,level=ground.waterLevel??waterLevel;
      return (ctx,scene,seconds)=>{
        if(seconds==null||!permitted.size)return;
        const {width,height,middle,scale}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const back=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(back,pixel=>permitted.has(pixel));
          masks.set(scene,mask);
        }
        ctx.save();
        for(let i=0;i<91;i++) {
          const inshore=i%6===0;
          const travel=(i*51.07+i*i*.361+seconds*(13+2.3*(i%7)))%1920;
          const start=-521+travel;
          const length=(inshore?9:16)+(i*7%33);
          const lane=inshore?.85+(i%4)*.027:.09+(i*19%68)/100;
          const strength=.77+.23*Math.cos(seconds*1.65+i*.72);
          ctx.fillStyle=i%5<2?"#b4c6c8":"#88a7af";
          ctx.globalAlpha=(inshore?.36:i%5<2?.46:.33)*strength;
          let last=-1;
          for(let d=0;d<length;d+=1.52) {
            if(i%5===0&&d>length*.49&&d<length*.68)continue;
            const u=start-d;
            const v=mix(opposite(u),near(u),lane)+2.7*Math.sin(start*.137+d*.123)+d*.10;
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-level)*scale);
            const index=y*width+x;
            if(x>=0&&x<width&&y>=0&&y<height&&index!==last&&mask[index]) {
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

  const fort = belfastMuseum();
  const {terrain,props:terrainProps} = belfastTerrain();
  const tools = {heading,box,rod,oval};
  const pieces = [belfastSlipways(tools), belfastYard(tools), belfastParking(tools), belfastRiver(tools)];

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
    const turn = camera.heading*Math.PI/180, u = fort.origin-fort.sill;
    const offsetX = -u*Math.sin(turn), offsetY = u*Math.cos(turn)*camera.pitch;
    const volume = renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors:palette(renderer,fort.colors)},camera.heading);
    return (ctx,x,y,scale) => {
      const dot = fort.scale*scale;
      ctx.drawImage(canvas,Math.round(x+offsetX*scale-volume.frameHalf*dot),
        Math.round(y+offsetY*scale-volume.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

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

  function coloredProps(renderer) {
    const slots = ["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    return pieces.flatMap(({props,colors}) => {
      const names = Object.keys(colors);
      const indices = new Map(names.map((name,index)=>[name,slots[index]]));
      const shades = palette(renderer,Object.fromEntries(names.map(name=>[indices.get(name),colors[name]])));
      return props.map(prop=>({...prop,colors:shades,
        parts:prop.parts.map(part=>part.replace(/\S+$/,name=>indices.get(name)??name))}));
    });
  }

  registerRegionalField({
    country:"eu",id:2,key:"united-kingdom",place:"イギリス",name:"タイタニック・ベルファストと造船所",
    site:"北アイルランド・ベルファスト、ラガン川河口のタイタニック・クォーター",
    landmark:"タイタニック・ベルファストの船台側（北）の自動引き戸",
    description:"四つの銀の船首が青灰色の吹き抜けを囲む。北の自動引き戸から外へ出ると、航路図を敷いた広場があり、短い階段の先にタイタニックとオリンピックの船台が並ぶ。芝と軌条の向こうにラガン川、陸側には赤煉瓦の旧製図事務所がある。船台と対岸までの距離を縮め、製図事務所を街路沿いに、ベンチの一部を広場の縁へ寄せた。",
    sources:[
      ["タイタニック・ベルファスト・2025–26年版の出口案内","https://www.titanicbelfast.com/media/mrljmdxi/titanic-belfast-sensory-guide-2025-26.pdf#page=7"],
      ["タイタニック・ベルファスト・地上の四つの戸とバリアフリー設備","https://www.titanicbelfast.com/accessibility"],
      ["タイタニック・ベルファスト・広場と二つの船台","https://www.titanicbelfast.com/explore/slipways-plaza"],
      ["タイタニック・ベルファスト・航路広場と船台の地図","https://www.titanicbelfast.com/media/imqk2vy1/titanic-belfast-teachers-guide-2025-26.pdf#page=14"],
      ["TODD Architects・館の外観とアトリウムの断面","https://www.toddarch.com/project/titanic-quarter/"],
      ["2023年5月撮影・北の引き戸と階段","https://charamana.com/2023/08/31/titanic-belfast/"],
      ["Maritime Belfast・旧製図事務所と本部棟の修復","https://www.maritimebelfast.com/our-heritage/drawing-offices-hq-building-hotel-project/"],
      ["DAERAとBluesky・2021年の沿岸正射","https://tiles-eu1.arcgis.com/kswen6BYexuc1SUk/arcgis/rest/services/Lot1_Ortho_NI/MapServer"],
      ["DAERA・2021年の沿岸LiDAR地表モデル","https://www.data.gov.uk/dataset/b484a473-c9f8-4ce3-b861-252386daab69/2021-ni-3d-coastal-survey-topographic-lidar-digital-terrain-model4"],
    ],
    terrain,fort:fort.parts,fortScale:fort.scale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const placement = coloredProps(renderer);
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
