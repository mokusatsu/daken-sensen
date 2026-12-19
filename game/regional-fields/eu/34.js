"use strict";

(() => {

  const andorraSanctuary=(()=>{
    const parts=[], unit=1.62, origin=[12,0], sill=76, bounds={radius:106,height:67};
    const colors={
      slate:["#41464a","#555a5b","#686d6a"], deep:["#33373c","#494c4f","#5c605d"],
      ash:["#555956","#686d65","#7b8278"], steel:["#525e62","#667478","#7e8b88"],
      iv:["#a8a597","#d2cdb8","#eae3cc"], foam:["#c0bca7","#dcd5bf","#f1e7d1"],
      tan:["#817768","#9c917b","#b9ad95"], wood:["#51483e","#73624e","#957e60"],
      clay:["#594847","#755955","#8c6b61"], tea:["#69544a","#846a60","#a28270"],
      ink:["#282e34","#384046","#4c5559"], sea:["#435960","#5b757a","#748d8b"],
      ice:["#627571","#7e8e86","#a2aa9b"], moss:["#485848","#61745a","#7e8b65"],
    };
    const number=value=>Number(value.toFixed(4));
    const local=(u,v,z)=>[(origin[1]-v)/unit,(u-origin[0])/unit,z/unit];
    const add=(shape,data,color)=>parts.push(`${shape} ${data.map(number).join(" ")} ${color}`);
    function block(u0,u1,v0,v1,z0,z1,color) {
      if(u1<=u0||v1<=v0||z1<=z0)return;
      add("b",[...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],color);
    }
    function line(a,b,r,color) {add("l",[...local(...a),...local(...b),r/unit],color);}

    function opening(axis,plane,depth,centre,radius,floor,spring,rise,band,material) {
      function interval(a,b,lo,hi) {
        if(axis==="u")block(plane-depth/2,plane+depth/2,a,b,lo,hi,material);
        else block(a,b,plane-depth/2,plane+depth/2,lo,hi,material);
      }
      const layers=Math.ceil((spring+rise-floor)/1.56);
      const step=(spring+rise-floor)/layers;
      function halfWidth(z,r,h) {
        const t=Math.max(0,(z-spring)/h);
        return r*Math.sqrt(Math.max(0,1-t*t));
      }
      for(let i=0;i<layers;i++) {
        const lo=floor+i*step,hi=lo+step,z=lo+step/2;
        const outer=halfWidth(z,radius,rise);
        const inner=band>0?halfWidth(z,radius-band,rise-band):0;
        if(inner<=.45)interval(centre-outer,centre+outer,lo-.08,hi+.08);
        else {
          interval(centre-outer,centre-inner,lo-.08,hi+.08);
          interval(centre+inner,centre+outer,lo-.08,hi+.08);
        }
      }
    }

    function barrel(u0,u1,v0,v1,spring,rise,roof="steel") {
      const centre=(v0+v1)/2, radius=(v1-v0)/2;
      const layers=Math.ceil((v1-v0)/1.73), step=(v1-v0)/layers;
      const high=v=>spring+rise*Math.sqrt(Math.max(0,1-((v-centre)/radius)**2));
      for(let i=0;i<layers;i++) {
        const a=v0+i*step,b=a+step,top=high((a+b)/2);
        block(u0,u1,a-.12,b+.12,spring-2.2,top,roof);
      }
      line([u0+.8,v0,spring],[u1-.8,v0,spring],.72,"ash");
      line([u0+.8,v1,spring],[u1-.8,v1,spring],.72,"ash");
      for(let u=u0+5.1;u<u1-3;u+=12.4) {
        for(let i=0;i<8;i++) {
          const a=v0+(v1-v0)*i/8,b=v0+(v1-v0)*(i+1)/8;
          line([u,a,high(a)+.38],[u,b,high(b)+.38],.61,"ash");
        }
      }
    }

    // The high nave and the lower parts of the Greek cross sit on a shared stone floor.
    block(-48,58,-45,43,0,1.7,"ash");
    block(-38,44,-131,-45,0,1.7,"ash");
    block(-42,54,43,160,0,1.7,"ash");
    block(-48,58,-45,43,1.3,50.8,"deep");
    block(-22,32,-61,60,1.7,42.8,"slate");
    barrel(-49,59,-44,42,48.9,20,"steel");
    block(-17,35,-61,-43,40.5,44.9,"ash");
    block(-18,33,43,59,40.5,44.9,"ash");

    // The south court shares a roof with the vaulted cloister. Its low spine is visible at the west end.
    block(-38,44,-131,-46,1.5,23.4,"slate");
    block(-33,29,-132,-112,23.2,36.1,"deep");
    block(-34,33,-132,-106,34.7,37.9,"ash");
    barrel(-39,45,-110,-83,22.8,7.9,"steel");
    barrel(-39,45,-82,-57,22.8,7.0,"steel");
    for(const [v,r] of [[-104,9.6],[-81,8.6],[-61,7.5]]) {
      opening("u",43.4,4.9,v,r,3.4,13.2,8.4,0,"void");
      opening("u",45,2.98,v,r+1.8,2.9,13.2,10.1,2.1,"iv");
      block(39.9,41.7,v-r+2.5,v+r-2.5,3.8,16.9,"ink");
      block(44.2,46.3,v-r,v+r,1.3,2.8,"tan");
    }
    for(const v of [-125,-116,-106]) {
      block(30.6,31.4,v-2.35,v+2.35,25.3,33.1,"iv");
      block(31.1,32.7,v-1.15,v+1.15,26.4,32.15,"ink");
    }

    // Copper cladding is retained on the tower, including the tall pale frames under its cap.
    block(-54,-18,46,78,0,55,"deep");
    block(-52,-17,47,76,54.4,94.8,"clay");
    block(-52.65,-16.3,46.2,76.9,93.8,96.4,"tea");
    for(let v=49.1;v<75;v+=4.1)block(-17.4,-16.15,v-.34,v+.34,56,93.3,"tea");
    for(let u=-49.1;u<-19;u+=4.0)block(u-.36,u+.36,75.4,76.75,56.8,93.25,"tea");
    for(const v of [55.6,66.5]) {
      block(-17.4,-15.8,v-2.5,v+2.5,64,90,"iv");
      block(-16.1,-14.95,v-1.27,v+1.27,67.3,87.3,"ink");
    }
    for(const u of [-43.7,-32.8]) {
      block(u-2.55,u+2.55,75.75,77.4,64.8,90,"iv");
      block(u-1.23,u+1.23,77.0,78.09,67.9,87.1,"ink");
    }

    // The northern court is roofless between the galleries and its three transverse ribs.
    block(-42,54,43,161,1.3,3.25,"tan");
    block(-42,-28,43,160,3.1,21,"deep");
    block(43,55,43,160,3.1,20.7,"slate");
    block(-42,55,150,162,3.2,29.7,"slate");
    block(-42,-27,42,161,20,22.45,"steel");
    block(42,56.2,43,162,19.9,22.3,"steel");
    for(const v of [53,72,91,110,130,148]) {
      opening("u",51,10.1,v,7.2,4.0,12.7,7.0,0,"void");
      opening("u",55.4,2.7,v,8.4,3.4,12.7,8.0,2.0,"iv");
    }
    for(const v of [62,94,128]) {
      opening("v",v,4.5,9,34,7.2,24.2,26.3,4.3,"ash");
      opening("v",v+.96,3.1,9,31.5,7.3,24.2,23.6,3.7,"foam");
      block(-26.85,-21.35,v-3,v+3.2,3,24.2,"slate");
      block(39.9,45.8,v-3,v+3.2,3,24.2,"slate");
    }
    for(const u of [-25,-8,10,28,44])line([u,48,3.4],[u,148,3.4],.42,"iv");

    // West arm. The plaster rim returns into the recess above the entrance, with glazing above the door.
    block(54,72.4,-45.8,43.8,0,65.9,"deep");
    block(53.7,72.55,-46.7,44.65,64.2,67.2,"ash");
    block(54,71.9,-45.6,-40.9,0,63.9,"slate");
    block(54,71.9,38.2,43.1,0,63.9,"slate");
    for(const z of [7.1,14.6,23.1,30.9,39.3,47.7,57.9]) {
      block(72.1,72.81,-45.2,-33.7,z,z+1.1,"ash");
      block(72.1,72.81,31.1,42.3,z,z+.88,"ash");
    }
    opening("u",66.2,17.5,-1,29.9,0,26.5,29.1,0,"void");
    opening("u",72.55,2.83,-1,34.1,0,26.5,32.8,4.36,"iv");
    opening("u",70.85,3.35,-1,30.4,0,26.5,29.5,2.35,"tan");
    opening("u",61.8,3.1,-1,27.4,17,25.7,27.3,0,"sea");
    opening("u",60.1,2.2,-1,27.0,17.8,25.7,26.5,0,"ink");
    for(const v of [-22,-11,-1,9,20]) {
      const top=25.7+25*Math.sqrt(1-((v+1)/28)**2);
      block(63.1,64.17,v-.9,v+.9,17.8,top,"iv");
    }
    block(63.2,65.12,-26,24,28.7,30.3,"iv");
    block(62.75,64.07,-23,21,39.8,41.12,"ice");
    block(60.4,69.4,-28.8,-12.9,1.6,16.5,"ink");
    block(60.4,69.4,10.95,26.4,1.6,16.5,"ink");
    block(59.2,62.58,-11.6,11.6,1.1,16.6,"ink");
    block(61.5,71.6,-13.4,-10.1,0,18.9,"foam");
    block(61.5,71.6,9.65,12.85,0,18.9,"foam");
    block(61.9,72.0,-13.5,12.88,16.4,19.25,"foam");
    block(62.1,70.1,9.5,19.4,1.0,16.5,"steel");
    block(69.7,71.3,11.4,17.12,3.5,13.75,"sea");
    block(70.3,71.65,14.1,15.4,7,9.3,"iv");
    block(61.5,67.65,-12.7,11.8,0,.72,"tan");
    for(const v of [-38.8,36.8]) {
      block(72.0,73.2,v-2.3,v+2.3,13.1,26.3,"iv");
      block(73.05,73.5,v-1.15,v+1.15,14.35,24.95,"ink");
    }

    // Free-standing arches over the west promenade, beyond the southern edge of the doorway.
    for(const [v,centre,radius,rise] of [[-50,54.7,18.2,22.5],[-79,51.3,19.1,20.3]]) {
      for(const side of [-1,1]) {
        const u=centre+side*(radius-2.2);
        block(u-3.45,u+3.45,v-3.7,v+3.7,0,18.7,"slate");
        block(u-4.05,u+4.05,v-4.4,v+4.4,0,2.75,"ash");
      }
      opening("v",v,6.45,centre,radius,17.1,18.5,rise,5.1,"slate");
      opening("v",v+.75,5.85,centre,radius-2,18.5,18.5,rise-2.3,3.1,"foam");
    }

    function stamp(renderer,camera,palette) {
      const radians=camera.heading*Math.PI/180, u=origin[0]-sill, v=origin[1];
      const xShift=-u*Math.sin(radians)-v*Math.cos(radians);
      const yShift=(u*Math.cos(radians)-v*Math.sin(radians))*camera.pitch;
      const shape=renderer.sculpt(parts.join(";"),1,1,bounds);
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...shape,pixelColors:palette(renderer,colors)},camera.heading);
      return (ctx,x,y,scale)=>{
        const pixel=unit*scale;
        ctx.drawImage(canvas,Math.round(x+xShift*scale-shape.frameHalf*pixel),
          Math.round(y+yShift*scale-shape.floor*pixel),Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
      };
    }

    return {parts,unit,stamp};
  })();

  function andorraTerrain() {
    const cell=3.5, heading=309, yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
    const clamp=t=>Math.min(1,Math.max(0,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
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

    const reserve=[[48,-222],[185,-239],[385,-237],[548,-224],[797,-245],[975,-236],[1035,-164],
      [1055,27],[1029,200],[901,229],[688,215],[492,223],[316,230],[143,218],[48,213]];
    const sourceApron=[[41,-190],[151,-190],[232,-166],[260,-108],[251,76],[221,183],[120,209],[45,188]];
    const plaza=[[210,-163],[327,-187],[437,-181],[531,-132],[616,-99],[711,-13],[731,55],
      [666,113],[608,147],[440,161],[327,183],[234,164]];
    const courtyard=[[-31,203],[61,198],[85,220],[77,258],[66,313],[53,347],[-33,348],[-40,259]];
    const parking=[[681,-165],[738,-191],[886,-207],[975,-179],[1014,-124],[1018,18],[965,59],
      [864,72],[792,60],[716,28],[682,-34]];
    const layby=[[250,-217],[351,-234],[440,-225],[478,-200],[450,-179],[351,-187],[276,-176]];
    const farParking=[[844,-215],[915,-221],[966,-210],[985,-186],[945,-174],[877,-183]];
    const road=[[41,492,9],[39,418,7],[65,384,7],[98,377,6],[125,284,3],[150,213,0],[174,130,0],[182,54,0],
      [188,-25,0],[208,-120,0],[237,-201,0],[282,-261,-5],[363,-294,-10],[442,-321,-12]];
    const connector=[[237,-201,0],[296,-224,0],[356,-229,0],[429,-209,0],[506,-185,0],
      [568,-152,0],[631,-135,0],[716,-125,0]];
    const northWalk=[[149,202,0],[135,226,2],[109,245,4],[83,236,6],[55,219,7],[24,215,7],[16,230,7]];
    const promenade=[[65,0,0],[111,0,0],[151,-3,0],[190,-8,0],[225,-20,0]];
    const bends=[[442,-321,-12],[504,-356,-16],[598,-405,-23],[714,-464,-33],[847,-464,-43],
      [934,-422,-49],[929,-382,-53],[874,-357,-57],[916,-322,-62],[998,-310,-67],
      [1076,-305,-72],[1151,-348,-76],[1200,-451,-77],[1201,-494,-77]];
    const river=[[1254,-750,-97],[1237,-507,-95],[1196,-309,-94],[1148,-181,-92],[1117,-71,-92],
      [1140,67,-91],[1200,230,-89],[1229,484,-89],[1258,780,-85]];
    const bridgeStart=[1138,-234,-77], bridgeEnd=[1158.5,-126,-77];
    const bridgeLength=Math.hypot(bridgeEnd[0]-bridgeStart[0],bridgeEnd[1]-bridgeStart[1]);
    const highways=[
      [[1211,-771,-80],[1192,-505,-78],[1163,-322,-77],[1142,-271,-77],[1137,-252,-77],bridgeStart],
      [bridgeEnd,[1163,-101,-77],[1189,-33,-76],[1232,166,-76],[1263,481,-75],[1308,819,-74]],
    ];
    const riverBank=[[1050,-756,-58],[1065,-488,-63],[1066,-290,-68],[1082,-109,-68],
      [1055,69,-67],[1120,239,-77],[1145,479,-85],[1178,801,-86]];
    const upperWall=[[1027,-171,0],[1044,-80,0],[1056,20,0],[1048,108,0],[1029,200,0]];
    const lowerWall=[[1031,-285,-45],[1067,-210,-50],[1081,-109,-56],[1089,15,-60],[1097,153,-60]];
    const localRoads=[
      [[283,-260,-5],[263,-277,-5],[246,-319,-3.5]],
      [[347,-291,-8],[332,-306,-8],[333,-358,-7]],
      [[432,-318,-12],[412,-336,-13],[403,-371,-14]],
      [[493,-347,-16],[471,-351,-16],[456,-377,-17.5]],
      [[598,-405,-23],[565,-416,-24],[539,-460,-21]],
      [[720,-465,-33],[706,-495,-34],[682,-513,-35]],
    ];
    const houses=[
      [219,-321,-3.5,31,24,-17],[259,-305,-3.5,16,14,-17],[305,-354,-7,36,24,17],
      [360,-339,-10.5,25,20,27],[380,-367,-14,19,10,27],[429,-407,-14,25,31,-23],
      [476,-388,-17.5,20,14,-23],[513,-463,-21,37,28,19],[571,-463,-24.5,25,18,-8],
      [665,-520,-35,33,23,26],[706,-514,-35,16,19,26],
    ];
    const northPads=[[-35,56,230,346,33],[64,115,402,450,47],[97,143,450,488,45]];
    // Holdings above the valley follow the wooded ravines and leave gaps in the hay meadows.
    const groves=[
      [254,435,108,72,30],[446,487,133,108,43],[737,383,91,59,27],[930,501,104,76,33],
      [740,591,179,91,33],[1102,379,89,112,19],[-213,328,95,118,24],
      [-193,66,101,95,15],[-196,-211,98,109,15],[-80,-420,105,105,19],
      [446,-623,134,96,20],[776,-580,108,67,23],[987,-551,108,66,19],
      [1313,-448,95,110,16],[1391,-77,102,126,18],[1402,243,90,142,19],
    ];

    const colors={
      sky:'#a9bdc2', meadow:'#899865', hay:'#a4a574', grassEdge:'#8d9a6c', darkHay:'#768962',
      forest:'#65805f', forestShade:'#586f53', forestLight:'#758759',
      farForest:'#718771', rock:'#88877c', talus:'#9d9582',
      upperStone:'#8b8475', upperCoping:'#ae9f86', lowerStone:'#858675', lowCoping:'#a39c87',
      terraceLawn:'#949672', fineGravel:'#ada48c', plazaSetts:'#bfb39c', plazaJoint:'#b1a58f',
      apron:'#d4c8ae', apronShade:'#cbbfa5', apronJoint:'#bbad95', sillStone:'#e1d3b7',
      courtStone:'#bfb095', courtJoint:'#b1a086', northSetts:'#c6b69a', northVerge:'#a99e83',
      villageSetts:'#bead92', villageJoint:'#aa9b82', villageVerge:'#a29a81', pad:'#a59a84',
      asphalt:'#7b827e', asphaltWorn:'#878b83', curb:'#c4b9a1', roadShoulder:'#a6a18e',
      crosswalk:'#ece0c8', park:'#858781', parkWorn:'#8c8d86', parkingLine:'#dfd8c7',
      roadLower:'#797f7e', asphaltValley:'#6e7475', asphaltEdge:'#a19e90', roadLine:'#c8c5b6',
      riverStone:'#898d81', riverRim:'#627971', riverBlue:'#587681', riverRun:'#6d8b8e', riverPool:'#4f6e79',
    };
    const walkableMaterials=['ground','fineGravel','terraceLawn','plazaSetts','plazaJoint','apron',
      'apronShade','apronJoint','sillStone','courtStone','courtJoint','northSetts','northVerge',
      'villageSetts','villageJoint','villageVerge','pad','asphalt','asphaltWorn','curb','roadShoulder',
      'crosswalk','park','parkWorn','parkingLine','roadLower','asphaltValley','asphaltEdge','roadLine'];
    const walkable=new Set(walkableMaterials);
    const wet=new Set(['riverRim','riverBlue','riverRun','riverPool']);

    function inside(points) {
      const u0=Math.min(...points.map(p=>p[0])),u1=Math.max(...points.map(p=>p[0]));
      const v0=Math.min(...points.map(p=>p[1])),v1=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<u0||u>u1||v<v0||v>v1)return false;
        let covered=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))covered=!covered;
        }
        return covered;
      };
    }

    // A short curve at each corner is more legible at the terrain's 3.5-unit spacing.
    function soften(points) {
      return points.flatMap((p,i)=>{
        if(i===0||i===points.length-1)return [p];
        const blend=(q,t)=>p.map((x,j)=>mix(x,q[j],t));
        return [blend(points[i-1],.23),blend(points[i+1],.23)];
      });
    }

    function path(points,reach) {
      const tile=112, bins=new Map();
      let station=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1],[a,b,h]=points[i], dx=a-u,dy=b-v;
        const length=Math.hypot(dx,dy);
        const segment={u,v,z,dx,dy,length,dz:h-z,station};
        station+=length;
        for(let j=Math.floor((Math.min(u,a)-reach)/tile);j<=Math.floor((Math.max(u,a)+reach)/tile);j++) {
          for(let k=Math.floor((Math.min(v,b)-reach)/tile);k<=Math.floor((Math.max(v,b)+reach)/tile);k++) {
            const key=j*128+k;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let limit=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-s.u,b=v-s.v,t=clamp((a*s.dx+b*s.dy)/(s.length*s.length));
          const d=(a-s.dx*t)**2+(b-s.dy*t)**2;
          if(d>=limit)continue;
          limit=d;
          hit={d:Math.sqrt(d),z:s.z+s.dz*t,along:s.station+t*s.length,side:(s.dx*b-s.dy*a)/s.length};
        }
        return hit;
      };
    }

    function section(points,v) {
      let i=1;
      while(i<points.length-1&&v>points[i][1])i++;
      const [a,b,c]=points[i-1],[d,e,f]=points[i],t=clamp((v-b)/(e-b));
      return [mix(a,d,t),mix(c,f,t)];
    }

    function nearest(a,b) {
      return !a||(b&&b.d<a.d)?b:a;
    }

    const paved=inside(reserve), forecourt=inside(sourceApron), mainPlaza=inside(plaza), oldCourt=inside(courtyard);
    const mainPark=inside(parking), smallPark=inside(layby), outerPark=inside(farParking);
    const streetAt=path(soften(road),66), middleRoadAt=path(soften(bends),35);
    const highwayAt=highways.map(points=>path(soften(points),33));
    const bridgeWay=path([bridgeStart,bridgeEnd],30);
    const lotRoadAt=path(soften(connector),30), northWalkAt=path(soften(northWalk),24);
    const townWalks=localRoads.map(points=>path(soften(points),13));
    const hutEntry=path([[39,415,7],[57,413,7],[67,411,7]],13);
    const approachAt=path(soften(promenade),35);
    const southEntry=path([[398,-218,0],[402,-236,0],[405,-249,-3.5],[405,-269,-7],[407,-310,-10.5]],14);
    const greenLine=path([[240,165,0],[376,176,0],[508,160,0],[646,134,0],[732,103,0],[881,91,0]],12);
    const pathSetts=(u,v,joint,stone)=>mod((u-500)+.18*v,28)<3.6||
      mod(v+Math.floor((u+.18*v)/28)*5,29)<2.5?joint:stone;

    const eastFoot=[[-280,-920,0],[-177,-694,0],[-181,-482,0],[-160,-285,2],[-124,-91,1],
      [-112,106,1],[-163,350,7],[-219,568,11],[-291,810,18]];
    const skyline=[[-447,-1200,21],[-378,-864,32],[-449,-590,33],[-487,-347,17],[-490,-136,12],
      [-450,20,25],[-453,130,15],[-460,228,17],[-391,376,36],[-414,490,25],
      [-439,610,13],[-387,745,25],[-432,1020,35],[-439,1340,39]];

    function plantation(u,v,g) {
      let cover=0;
      for(const [x,y,a,b] of groves) {
        if(Math.abs(u-x)>a*1.15||Math.abs(v-y)>b*1.15)continue;
        cover=Math.max(cover,1-((u-x)/a)**2-((v-y)/b)**2);
      }
      return cover>.23+g*.42;
    }

    function land(u,v,broad,detail,grain) {
      const [foot,base]=section(eastFoot,v);
      const east=Math.max(0,foot-u);
      const north=Math.max(0,v-218),south=Math.max(0,-v-232);
      const [rim]=section(upperWall,v),west=Math.max(0,u-rim);
      const wood=plantation(u,v,broad);
      let z=base+(broad-.5)*5+(detail-.5)*2;
      z+=east*(.31+.24*broad)*ease(east/63);
      z-=north*(.115+.035*broad)*ease(north/110);
      z-=south*(.105+.023*broad)*ease(south/105);
      const southShoulder=ease((south-265)/176)*ease((u-44)/228)*ease((1110-u)/245);
      z+=southShoulder*(18+16*broad);
      if(west>0) {
        const [bank,bankZ]=section(riverBank,v);
        const terraceZ=mix(-2,Math.min(-19,bankZ+17),ease(west/Math.max(45,bank-rim+35)));
        z=mix(z,terraceZ,ease(west/35));
      }
      let material=wood?(detail>.59?'forestLight':broad<.48?'forestShade':'forest'):
        broad>.61?'hay':detail<.35?'darkHay':'meadow';
      const rock=east>38&&detail+.30*grain>1.05 || southShoulder>.22&&broad<.33&&detail>.62;
      if(rock)material=(grain>.55?'rock':'talus');
      return {z,material};
    }

    function valley(u,v,broad,detail,grain) {
      const [center,waterZ]=section(river,v);
      const [rim]=section(upperWall,v);
      const [bank,bankZ]=section(riverBank,v);
      const d=u-center,distance=Math.abs(d);
      const abutmentV=d<0?bridgeStart[1]:bridgeEnd[1];
      const abutment=(d<0?8.8:9.3)*(1-ease(Math.abs(v-abutmentV)/26));
      const waterWidth=17.8+5*broad+1.9*Math.sin(v/68)-abutment;
      if(distance<waterWidth) {
        const channel=mod(d+5*Math.sin(v/49),15.8);
        const material=distance>waterWidth-4.2?'riverRim':channel<3.5&&detail>.44?'riverRun':
          detail<.35?'riverPool':'riverBlue';
        return {z:waterZ,material};
      }
      const highway=nearest(highwayAt[0](u,v),highwayAt[1](u,v));
      const span=bridgeWay(u,v);
      if(span&&span.d<15.3&&span.along>6.5&&span.along<bridgeLength-6.5&&
        distance<waterWidth+13&&highway?.d>=8) {
        return {z:mix(waterZ,waterZ+6,ease((distance-waterWidth)/13)),material:'riverStone'};
      }
      if(highway&&highway.d<27) {
        const z=highway.z;
        const material=highway.d<2&&mod(highway.along,55)<22?'roadLine':
          highway.d<14.3?'asphaltValley':highway.d<17.8?'asphaltEdge':grain>.59?'talus':'rock';
        return {z,material};
      }
      const shore=distance-waterWidth;
      if(shore<10.8)return {z:waterZ+3.5+ease(shore/10.8)*7,material:grain>.37?'riverStone':'rock'};
      if(d>0) {
        const rise=ease((shore-10)/102)*17+(Math.max(0,shore-38))*(.23+.10*broad);
        return {z:waterZ+6+rise+(detail-.5)*4,material:shore<37?'rock':
          broad>.62?'hay':detail<.5?'forest':'farForest'};
      }
      if(u<rim-3||u<bank-120&&v<-250)return null;
      const [lower,lowerZ]=section(lowerWall,v);
      const rimFade=1-ease(Math.max(0,-171-v,v-200)/62);
      const stoneRise=-17.5-rimFade*(1.6*detail);
      const lowerFade=1-ease(Math.max(0,-285-v,v-153)/82);
      if(u-rim>=-3&&u-rim<11.5&&rimFade>.26) {
        return {z:mix(0,stoneRise,ease((u-rim-3.7)/7.8)*rimFade),
          material:u-rim<3.7?'upperCoping':'upperStone'};
      }
      if(u-lower>=-1.6&&u-lower<14.3&&lowerFade>.44) {
        return {z:lowerZ-10.5*ease((u-lower+1.6)/15.9)*lowerFade,
          material:u-lower<3.8?'lowCoping':'lowerStone'};
      }
      const between=ease((u-rim-8)/Math.max(17,lower-rim-6));
      const shoulder=mix(stoneRise,lowerZ,between);
      const below=mix(bankZ,waterZ+7,ease((u-bank)/Math.max(18,center-bank-waterWidth)));
      const z=mix(shoulder,below,ease((u-lower-11)/22))+(detail-.5)*5;
      return {z,material:detail<.29?'talus':detail>.67?'forestShade':broad>.54?'grassEdge':'darkHay'};
    }

    const cores=houses.map(([u,v,z,a,b,heading])=>{
      const t=heading*Math.PI/180;
      return {u,v,z,a,b,cos:Math.cos(t),sin:Math.sin(t)};
    });
    function terracePad(u,v) {
      if(u>=-59&&u<=78&&v>=-142&&v<=167)return 0;
      if(northPads.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d))return 7;
      if(u<178||u>750||v<-567||v>-267)return null;
      let z=null,boundary=4.25;
      for(const p of cores) {
        const a=u-p.u,b=v-p.v;
        const d=Math.max(Math.abs(a*p.cos+b*p.sin)-p.a,Math.abs(b*p.cos-a*p.sin)-p.b);
        if(d<boundary){boundary=d;z=p.z;}
      }
      return z;
    }

    function sample(u,v) {
      const broad=noise(u/92,v/78+13),detail=noise(u/29+17,v/24),grain=hash(Math.round(u/cell),Math.round(v/cell));
      const raw=land(u,v,broad,detail,grain);
      const low=u>968?valley(u,v,broad,detail,grain):null;
      if(low&&wet.has(low.material))return low;
      let {z,material}=low??raw;
      if(u>=-73&&u<=195&&v>=209&&v<=538) {
        for(const [a,b,c,d,run] of northPads) {
          const gap=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
          if(gap>=run)continue;
          const weight=(1-ease(gap/run))*ease((v-209)/15);
          z=Math.max(z,mix(raw.z,7,weight));
          if(gap>0&&weight>.25)material=detail>.63?'darkHay':'grassEdge';
        }
      }
      if(paved(u,v)) {
        z=0;
        material=v>157&&u>239&&v>171-(u-248)*.11?'terraceLawn':'fineGravel';
      }
      if(mainPlaza(u,v)) {
        z=0;
        material=pathSetts(u,v,'plazaJoint','plazaSetts');
      }
      if(forecourt(u,v)) {
        z=0;
        material=pathSetts(u,v,'apronJoint',broad>.5?'apron':'apronShade');
      }
      const promenadeEdge=greenLine(u,v);
      if(promenadeEdge&&promenadeEdge.d<7.2)material=promenadeEdge.d<3.8?'curb':'roadShoulder';
      if(mainPark(u,v)||smallPark(u,v)||outerPark(u,v)) {
        z=0;
        const row=-186+(u-856)**2*.0011;
        const south=mainPark(u,v)&&v>=row-11&&v<=row+20;
        const north=mainPark(u,v)&&v>=32&&v<=67;
        const parallel=smallPark(u,v)&&v>=-224&&v<=-198||outerPark(u,v)&&v<=-189;
        const line=south&&u>735&&u<971&&mod(u-732-(v+175)*.25,34)<4.6 ||
          north&&u>790&&u<972&&mod(u-786-(v-33)*.21,40)<4.6 ||
          parallel&&mod(u-(v+200)*.24,32)<4.6;
        material=line?'parkingLine':detail>.54?'parkWorn':'park';
      }
      if(oldCourt(u,v)) {
        z=7;
        material=pathSetts(u,v,'courtJoint','courtStone');
      }
      let village=null;
      for(const at of townWalks)village=nearest(village,at(u,v));
      if(village) {
        z=mix(z,village.z,1-ease((village.d-5)/8));
        if(village.d<8.6)material=village.d>5.5?'villageVerge':pathSetts(u,v,'villageJoint','villageSetts');
      }
      const turn=middleRoadAt(u,v),street=streetAt(u,v),parkRoad=lotRoadAt(u,v);
      const travel=nearest(street,turn);
      if(travel) {
        const upper=travel===street,halfWidth=upper?21.5:13.5;
        const verge=upper&&v>342?mix(12.5,43,ease((v-342)/54)):12.5;
        if(travel.d<halfWidth+verge) {
          z=mix(z,travel.z,1-ease((travel.d-halfWidth-3)/(verge-3)));
          if(travel.d<=halfWidth)material=upper?(detail>.64?'asphaltWorn':'asphalt'):
            travel.d>11.5?'asphaltEdge':'roadLower';
          else if(travel.d<=halfWidth+8.2)material=travel.d<halfWidth+3.9?'curb':'roadShoulder';
        }
      }
      if(parkRoad&&parkRoad.d<22.5) {
        z=0;
        // The lay-by bays use the outside of this driveway.
        if(parkRoad.d<12||!smallPark(u,v)&&!outerPark(u,v)) {
          material=parkRoad.d<16?'asphaltWorn':parkRoad.d<19?'curb':'roadShoulder';
        }
      }
      const pilgrim=northWalkAt(u,v);
      if(pilgrim&&pilgrim.d<17.5) {
        z=mix(z,pilgrim.z,1-ease((pilgrim.d-11)/6.5));
        if(pilgrim.d<13.6)material=pilgrim.d<10.3?'northSetts':'northVerge';
      }
      const northernDoor=hutEntry(u,v);
      if(northernDoor&&northernDoor.d<8.2) {
        z=7;
        material=northernDoor.d<6?'courtStone':'northVerge';
      }
      const steps=southEntry(u,v);
      if(steps&&steps.d<8.5) {
        z=steps.z;
        material=mod((v-1.75),10.5)<3.5&&v<-232?'villageJoint':'villageSetts';
      }
      const fromDoor=approachAt(u,v);
      if(fromDoor&&fromDoor.d<27&&(!street||street.d>22.75)) {
        z=0;
        material=fromDoor.d>22.5?'curb':pathSetts(u,v,'apronJoint','apron');
      }
      if(travel===street&&street&&street.d<20.3&&v>=-209&&v<=-170&&
        mod(v+(u-229)*.22+2,9.9)<4.8)material='crosswalk';
      const pad=terracePad(u,v);
      if(pad!==null) {
        z=pad;
        if(pad===7&&v>401||!walkable.has(material))material=pad===7?'courtStone':'pad';
      }
      if(u>=70&&u<=115&&Math.abs(v)<20.5) {
        z=0;
        material=u<82?'sillStone':pathSetts(u,v,'apronJoint','apron');
      }
      if(u>=48&&u<=970&&Math.abs(v)<=190.4) {
        z=0;
        if(!walkable.has(material))material='fineGravel';
      }
      return {z,material};
    }

    const level=z=>Math.min(41,Math.max(-31,Math.round(z/cell)));
    const gridU=u=>500+Math.round((u-500)/cell)*cell;
    const gridV=v=>Math.round(v/cell)*cell;
    function groundPresent(u,v,material) {
      if(walkable.has(material)||wet.has(material))return true;
      const q=u-500,side=-q*sin-v*cos,depth=q*cos-v*sin;
      const [edge]=section(skyline,side);
      return depth>=edge;
    }

    function woodedRidges(renderer,camera) {
      const half=225,width=2*half+1,area=width*width;
      const grid={...createFieldTerrainGrid(),half,width,area};
      const far=grid.ramp(0x819894,0x8ca39c,0x96a99e);
      const near=grid.ramp(0x718872,0x7a907c,0x899d84);
      const ridges=[
        {center:-54,spread:177,ramp:far,crest:[
          [67,-820,0],[85,-679,0],[100,-536,0],[89,-444,0],[72,-356,0],[88,-238,0],[100,-145,0],
          [80,-32,0],[69,76,0],[91,210,0],[87,315,0],[101,436,0],[94,544,0],[76,660,0],[93,820,0],
        ]},
        {center:69,spread:166,ramp:near,crest:[
          [80,-814,0],[95,-668,0],[75,-513,0],[91,-420,0],[105,-306,0],[87,-147,0],[71,-23,0],
          [88,111,0],[104,219,0],[89,306,0],[79,442,0],[96,527,0],[104,631,0],[90,826,0],
        ]},
      ];
      const height=new Uint8Array(area),top=new Uint8Array(area),sides=new Uint8Array(area);
      let highest=0;
      for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
        const u=(row-half)*cell,v=(half-col)*cell,i=row*width+col;
        const side=-u*sin-v*cos,depth=u*cos-v*sin;
        const broad=noise(side/66,depth/56),fine=noise((side+depth*.7)/31,depth/41+5);
        let z=0;
        for(const crest of ridges) {
          const axis=crest.center+14*Math.sin(side/117)+6*Math.sin(side/53);
          const width=clamp(1-Math.abs(depth-axis)/crest.spread);
          if(width===0)continue;
          const [summit]=section(crest.crest,side);
          const peak=(summit+(broad-.5)*7+(fine-.5)*5)*width**.83;
          if(peak<=z)continue;
          z=peak;
          top[i]=crest.ramp+(fine>.64?2:fine<.38?0:1);
          sides[i]=crest.ramp+(fine>.62?1:0);
        }
        const level=height[i]=Math.round(z/cell);
        if(!level)top[i]=0;
        highest=Math.max(highest,level);
      }
      return bakeFieldTerrain(renderer,camera,grid,0,height,top,highest,(r,c,i)=>sides[i]);
    }

    const terrain={base:'land',color:colors.sky,colors,walkableMaterials,sample,riverPath:river,
      bridgeEnds:[bridgeStart,bridgeEnd],
      features:[{shape:'area',level:0,material:'fineGravel',
        points:reserve.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {return level(sample(gridU(u),gridV(v)).z)*cell;},
      build(renderer,camera) {
        const origin=31,half=350,width=2*half+1,area=width*width;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const names=[],palette={},waterColors=[];
        let shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.69,.79,.90,.99,1.06].map(t=>rgb.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*t)),0));
          const first=palette[name]=grid.ramp(...shades);
          for(let j=0;j<shades.length;j++)names[first+j]=name;
          if(wet.has(name))waterColors.push(...shades);
          if(name==='riverRim')shallowWaterColors=shades;
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v);
          if(!groundPresent(u,v,material))continue;
          const slot=palette[material],grain=hash(r,c),n=noise(u/65,v/61);
          const h=heights[i]=origin+level(z);
          const shade=n>.68&&grain>.37?4:n<.36&&grain<.68?2:3;
          top[i]=slot+shade;
          const upper=material==='upperCoping'||material==='upperStone';
          const lower=material==='lowCoping'||material==='lowerStone';
          walls[i]=upper?palette.upperStone:lower?palette.lowerStone:slot+2;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,top,highest,(r,c,i,h)=>{
          const slot=walls[i];
          if(slot!==palette.upperStone&&slot!==palette.lowerStone)return slot;
          const joint=mod(c+Math.floor(h/2)*3,7)===0||h%2===0;
          return slot+(joint?1:hash(Math.floor(c/5),h)>.64?4:3);
        });
        const backdrop=woodedRidges(surface,camera);
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]]??null;
        }
        return {...baked,materialAt,riverPath:river,waterColors,shallowWaterColors,
          draw(ctx,scene) {
            const {width,height,scale}=scene;
            const sky=ctx.createLinearGradient(0,0,0,height*.23);
            sky.addColorStop(0,'#a7bdc6');
            sky.addColorStop(1,'#c5d0c7');
            ctx.fillStyle=sky;
            ctx.fillRect(0,0,width,height);
            backdrop.draw(ctx,{width,height,scale,middle:height*.17+width*.027});
            baked.draw(ctx,scene);
          },
          isWater(u,v) {return wet.has(materialAt(u,v));}};
      },
    };

    const box=(x,y,z,a,b,c,ink,r=0)=>'b '+[x,y,z,a,b,c,r,ink].join(' ');
    const rod=(...p)=>'l '+p.join(' ');
    const oval=(...p)=>'e '+p.join(' ');
    const taper=(...p)=>'t '+p.join(' ');
    const vegetation={
      wood:['#565443','#6d6450','#8a785a'],
      deep:['#415b48','#557052','#6b835e'],
      moss:['#4e654d','#688059','#819460'],
      lime:['#5d7554','#7b9061','#93a274'],
      steel:['#76835b','#929867','#a5a676'],
    };
    const shapes={
      pine:{label:'谷のマツ',height:42,radius:15,parts:[
        rod(0,0,0,.7,-.4,29,1.45,'wood'),taper(-.4,0,8,19,10.7,.7,.81,'deep'),
        oval(-6.8,.3,16.8,6.4,5.2,3.2,'deep'),oval(4.7,-2.4,21.4,6.7,5.1,2.9,'moss'),
        taper(.75,-.5,17,18,9.2,.65,.81,'moss'),taper(.4,-.2,25,16.6,5.7,.35,.83,'lime'),
      ]},
      birch:{label:'山裾の広葉樹',height:32,radius:20,parts:[
        rod(.1,.1,0,-.7,-.5,26,1.4,'wood'),rod(-.6,-.3,12,-6.7,2.2,23,1.02,'wood'),
        rod(0,.1,13,7,1,26,1,'wood'),oval(-7,2.6,18,9.7,7.1,6.5,'moss'),
        oval(7.7,.3,19.5,10,7.3,7.4,'deep'),oval(-3.5,-4.5,25.5,8.9,8.4,6.2,'lime'),
        oval(4,4.8,25.2,7.9,6.1,6.2,'moss'),
      ]},
      scrub:{label:'谷側の低木',height:12,radius:13,parts:[
        rod(-3.3,.3,0,-3.6,1.7,7.3,.8,'wood'),rod(2.5,-.1,0,4.5,-1.5,8.6,.88,'wood'),
        oval(-5,1.8,5.3,6.4,5.1,3.8,'moss'),oval(3.5,-2.6,7.0,7.1,5.8,4.5,'lime'),
        oval(4.5,5.2,6,5.1,4.4,3.6,'deep'),
      ]},
      grass:{label:'段丘の草叢',height:6,radius:8,parts:[
        oval(0,0,.7,6,4.5,1.1,'steel'),rod(-3,0,0,-3.9,.4,4.1,.95,'steel'),
        rod(0,0,0,1.3,1.7,5.5,.88,'lime'),rod(3.7,.4,0,4.4,-1.9,4.5,.84,'steel'),
      ]},
    };
    const assets=[],props=[],placed=[],batches={};
    const plantSurface=new Set(['meadow','hay','grassEdge','darkHay','forest','forestShade','forestLight','farForest']);
    function plant(type,u,v,size,angle) {
      const shape=shapes[type],q=gridU(u),w=gridV(v),{z,material}=sample(q,w);
      if(!plantSurface.has(material)||!groundPresent(q,w,material))return;
      if(u>-102&&u<162&&v>-246&&v<358)return;
      const radius=shape.radius*size;
      if(u<1050&&u>-55&&v>-278&&v-1.78*(z+shape.height*size)-radius<197)return;
      if([streetAt(u,v),northWalkAt(u,v),middleRoadAt(u,v),highwayAt[0](u,v),highwayAt[1](u,v),bridgeWay(u,v)]
        .some(p=>p&&p.d<21+radius*.5))return;
      if(placed.some(p=>Math.hypot(u-p[0],v-p[1])<(p[2]+radius)*.58))return;
      placed.push([u,v,radius]);
      (batches[type]??=[]).push([u,v,size,angle]);
    }

    for(const [g,[u,v,wide,deep,count]] of groves.entries())for(let i=0;i<count;i++) {
      const a=2*Math.PI*hash(i+13,g+97),r=Math.sqrt(hash(i+87,g+28)),n=hash(i+23,g+129);
      const type=n>.62?'pine':n>.40?'birch':n>.22?'scrub':'grass';
      plant(type,u+wide*r*Math.cos(a),v+deep*r*Math.sin(a),.68+hash(i+28,g+6)*.60,heading+90*Math.floor(n*4));
    }
    for(const [i,[u,v]] of [[190,286],[229,302],[271,285],[497,277],[522,295],[629,275],[807,306],
      [992,282],[1019,282],[1050,235],[1056,269],[1068,314],[1085,367],[1099,421],[1106,-106],[1105,-43],
      [1132,26],[1147,100],[1121,-277],[1134,-391],[933,-511],[874,-517],[696,-561]].entries()) {
      plant(i%4===0?'grass':'scrub',u,v,.76+.18*hash(i,67),heading+i%4*90);
    }
    for(const [type,at] of Object.entries(batches)) {
      const {label,parts,radius,height}=shapes[type];
      assets.push({label,parts,colors:vegetation,surface:true,bounds:{radius,height:height+2}});
      props.push({label,at});
    }

    // The CG-2 bridge follows the valley obliquely between its two stone abutments.
    const [u0,v0]=bridgeStart,[u1,v1]=bridgeEnd,du=u1-u0,dv=v1-v0;
    const halfSpan=bridgeLength/2,anchorZ=-94.5,deckZ=-77-anchorZ;
    const bridgeColors={
      deep:['#595f61','#6b7172','#81847f'], slate:['#666d69','#838781','#9c9e93'],
      ash:['#626969','#8e948e','#b1b3a8'], steel:['#777f7d','#a5adaa','#c0c6bb'],
      iv:['#ada99e','#d2ccc0','#eee6d3'],
    };
    const bridgeParts=[
      box(0,0,deckZ-2.7,15.8,halfSpan+1.1,2.7,'ash'),
      box(0,0,deckZ-.7,13.1,halfSpan+1.25,1.15,'deep'),
      ...[-1,1].flatMap(s=>[
        box(0,s*(halfSpan-4),8.1,15.4,6.5,8.6,'slate',.8),
        box(s*14.8,0,deckZ+.4,1.65,halfSpan+1,1.0,'ash'),
        rod(s*15.8,-halfSpan,deckZ+5.15,s*15.8,halfSpan,deckZ+5.15,1.06,'steel'),
        ...Array.from({length:9},(_,i)=>(i-4)*(halfSpan-1.8)/4)
          .map(y=>rod(s*15.6,y,deckZ,s*15.8,y,deckZ+5.2,1.0,'steel')),
      ]),
      ...[-41,-19,3,25,47].map(y=>box(0,y,deckZ+.38,1.03,5.1,.53,'iv')),
    ];
    const bridgeLabel='CG-2の東バリラ川橋';
    assets.push({label:bridgeLabel,parts:bridgeParts,colors:bridgeColors,surface:true,
      bounds:{radius:Math.ceil(halfSpan)+4,height:26}});
    props.push({label:bridgeLabel,at:[[(u0+u1)/2,(v0+v1)/2,1,heading+Math.atan2(dv,du)*180/Math.PI,
      null,1,anchorZ]]});
    return {terrain,assets,props};
  }

  const andorraOld = (() => {
    const colors = {
      tan: ["#766d5e", "#a0947a", "#b9ac91"],
      ash: ["#827a6c", "#aa9e88", "#c8bba0"],
      iv: ["#9a8e78", "#beaf94", "#d6c8aa"],
      tea: ["#645c50", "#837663", "#a4967c"],
      clay: ["#6e6254", "#8f806b", "#ac9a7d"],
      slate: ["#41474d", "#5e666a", "#737d80"],
      deep: ["#363e44", "#50595f", "#667177"],
      sea: ["#364950", "#59707a", "#7b9096"],
      ink: ["#292721", "#3c3830", "#4f4940"],
      wood: ["#4e3d32", "#6e5746", "#8c7057"],
      gold: ["#4d4030", "#6d5740", "#8a7356"],
    };
    const assets = [], props = [];

    function make(label, u0, v0, unit, radius, height, draw, shiftU = 0, shiftV = 0) {
      const parts = [];
      const numbers = values => values.map(value => Number((value / unit).toFixed(3))).join(" ");
      const point = (u, v, z) => [v0 - v, u - u0, z];
      const block = (a, b, c, d, low, high, material) => {
        if (b <= a || d <= c || high <= low) return;
        const dimensions = [...point((a + b) / 2, (c + d) / 2, (low + high) / 2),
          (d - c) / 2, (b - a) / 2, (high - low) / 2];
        parts.push(`b ${numbers(dimensions)} 0 ${material}`);
      };
      const line = (a, b, radius, material) => {
        parts.push(`l ${numbers([...point(...a), ...point(...b), radius])} ${material}`);
      };
      const oval = (u, v, z, ru, rv, rz, material) => {
        parts.push(`e ${numbers([...point(u, v, z), rv, ru, rz])} ${material}`);
      };
      draw({block, line, oval});
      assets.push({ label, parts, colors, bounds: {radius, height}, surface: false });
      props.push({ label, at: [[u0 + shiftU, v0 + shiftV, unit, 309, null, 1, 7]] });
    }

    function roof({block, line}, a, b, c, d, eave, rise, face = "tan", roofColor = "slate", roofOnly = false) {
      const ridge = (a + b) / 2, span = (b - a) / 2;
      const height = u => eave + rise * Math.max(0, 1 - Math.abs(u - ridge) / span);
      const count = Math.ceil((b - a) / 1.7), step = (b - a) / count;
      for (let i = 0; i < count; i++) {
        const u = a + i * step, next = u + step, top = height((u + next) / 2);
        if (!roofOnly) block(u - .06, next + .06, c, d, eave - 1, top, face);
        block(u - .16, next + .16, c - 1.9, d + 1.8, top - .4, top + 1.24, roofColor);
        if (i % 4 === 1) {
          const lap = c + (d - c) * (.30 + .17 * (i % 3));
          block(u, next, lap, Math.min(lap + 7.8, d), top + .86, top + 1.54, "deep");
        }
      }
      line([ridge, c - 1.9, eave + rise + .52], [ridge, d + 1.7, eave + rise + .52], .8, "deep");
      line([a, c - 1.9, eave + .45], [a, d + 1.8, eave + .45], .85, "deep");
      line([b, c - 1.9, eave + .45], [b, d + 1.8, eave + .45], .85, "deep");
    }

    function masonry({block}, edge, axis, start, end, floor, top, phase = 0) {
      const materials = ["ash", "tea", "clay", "tan", "ash", "tan"];
      for (let course = 0; floor + course * 3.1 + 1.3 < top; course++) {
        const z = floor + course * 3.1, offset = (course * 3.7 + phase) % 7;
        for (let n = 0, a = start + offset; a + 1.4 < end; n++, a += 7.7) {
          const b = Math.min(end, a + 2.5 + ((n * 7 + course * 3) % 6) * .51);
          const high = Math.min(top, z + 1.12 + ((n + course) % 3) * .35);
          const m = materials[(n * 3 + course * 5 + Math.abs(Math.round(a))) % materials.length];
          if (axis === "u") block(edge - .55, edge + .43, a, b, z, high, m);
          else block(a, b, edge - .46, edge + .55, z, high, m);
        }
      }
    }

    function archWall(block, a, b, plane, thickness, bottom, topAt, apertures, face, edge) {
      const count = Math.ceil((b - a) / 1.15), step = (b - a) / count;
      for (let i = 0; i < count; i++) {
        const left = a + i * step, right = left + step, mid = (left + right) / 2;
        const top = topAt(mid);
        const opening = apertures.find(({centre, half}) => Math.abs(mid - centre) < half);
        let start = bottom;
        if (opening) {
          const {centre, half, floor, spring, rise} = opening;
          const h = (mid - centre) / half;
          start = spring + rise * Math.sqrt(1 - h * h);
          block(left - .04, right + .04, plane, plane + thickness, bottom, floor, face);
          block(left - .08, right + .08, plane - .64, plane + thickness + .22,
            start, Math.min(top, start + 1.95), edge);
        }
        block(left - .055, right + .055, plane, plane + thickness, start, top, face);
      }
      for (const {centre, half, floor, spring} of apertures) {
        for (const side of [-1, 1]) {
          const mid = centre + side * half;
          block(mid - .74, mid + .74, plane - .59, plane + thickness + .18, floor, spring, edge);
        }
      }
    }

    make("ad-old-chapel", 16, 272, 1.64, 43, 46, shape => {
      const {block, line, oval} = shape;
      // Nave and square eastern end, with the low porch attached to the south face.
      block(-22, 48, 248, 324, -1.6, 17.2, "tan");
      block(-1, 26.5, 318, 326.8, -1.5, 12.8, "tea");
      block(-22.6, 48.5, 247.5, 324.4, -.9, 2.3, "tea");
      masonry(shape, 48, "u", 250, 322, 3.2, 16.4);
      masonry(shape, 324, "v", -19, 46, 3.3, 16.4, 2);
      roof(shape, -23.7, 49.7, 247.1, 325.1, 17.2, 14, "tan");
      block(47.8, 49.35, 284.4, 291.6, 4.6, 13.9, "iv");
      block(49.1, 49.85, 286.05, 290.05, 6.25, 12.25, "ink");
      block(8.9, 17.3, 246.2, 248.2, 23.9, 29.8, "iv");
      block(10.6, 15.6, 245.85, 246.5, 25, 29.2, "sea");

      // The floor remains open between the west pier and the return against the nave.
      block(-23.4, 59.2, 220.7, 249.3, -1.1, .9, "ash");
      block(-20.25, 54.6, 224.25, 247.8, .87, 1.15, "tea");
      block(-18.9, 52.5, 228.4, 247.8, 1.13, 1.47, "ink");
      block(-23.1, 55.6, 220.35, 222.95, .62, 1.16, "iv");
      block(-23.4, -19.9, 220.8, 249.4, .8, 11.1, "tan");
      block(54.7, 59.35, 220.85, 225.4, .8, 10.6, "iv");
      block(54.7, 59.35, 244.95, 249.3, .8, 10.6, "tan");
      block(54.75, 59.6, 222, 249.2, 9, 10.65, "tea");
      block(54, 59.55, 224.7, 245.4, .1, .93, "iv");
      // Recess the shaded inner side of the porch behind the stone piers.
      block(47.85, 49.6, 226, 248.2, 1.1, 10.9, "ink");
      block(-20.25, 49.7, 245.9, 248.05, 1.12, 15.5, "tea");
      block(-19.8, 4.0, 245.3, 246.6, 1.1, 12.35, "ink");
      block(27.15, 48.4, 245.3, 246.6, 1.1, 12.35, "ink");
      archWall(block, -24, 56.4, 221, 3.8, .87,
        u => 10 + 12.5 * (1 - Math.abs((u - 15.6) / 42)), [
          {centre: -10.2, half: 8, floor: 1.04, spring: 6.7, rise: 5.5},
          {centre: 15.6, half: 11, floor: 1.04, spring: 10.5, rise: 7.6},
          {centre: 40.8, half: 8.1, floor: 1.04, spring: 6.7, rise: 5.6},
        ], "tan", "iv");
      roof(shape, -24.8, 59.7, 220.2, 250.45, 9.9, 12.8, "tan", "slate", true);
      for (const u of [-20.6, 1.1, 29.1, 52.65]) {
        block(u - .9, u + .8, 220, 221.4, 2.8, 4.15, "tea");
        block(u - 1.65, u + .5, 220, 221.4, 6.2, 7.35, "clay");
      }
      // The actual nave door is recessed behind the centre arch, facing south.
      archWall(block, 4.2, 26.8, 245.2, 2, 1, () => 15.65,
        [{centre: 15.6, half: 6.5, floor: 1, spring: 9.35, rise: 4.3}], "ash", "tea");
      block(9.3, 22, 243.9, 246.1, 1.04, 13.35, "ink");
      block(10.8, 15.1, 243.1, 244.6, 1.11, 12.7, "wood");
      block(15.95, 20.35, 243.1, 244.6, 1.11, 12.7, "wood");
      block(8.8, 22.3, 243.6, 247.25, .96, 1.62, "iv");

      const shoulder = 53, peak = 63.4;
      const topAt = u => shoulder + (peak - shoulder) * (1 - Math.abs((u - 14.5) / 24.4));
      archWall(block, -10, 39, 245, 5, 27.3, topAt, [
        {centre: 3.5, half: 6.35, floor: 38.65, spring: 50.4, rise: 6.35},
        {centre: 25.5, half: 6.35, floor: 38.65, spring: 50.4, rise: 6.35},
      ], "tan", "iv");
      masonry(shape, 250, "v", -8.4, 37.8, 31.35, 38.3, 2.3);
      line([-10.35, 247.65, shoulder + .42], [14.5, 247.65, peak + .42], 1.48, "deep");
      line([14.5, 247.65, peak + .42], [39.3, 247.65, shoulder + .42], 1.48, "deep");
      for (const u of [3.5, 25.5]) {
        // Two bronze replicas were reinstated in 2025. Leave air below and beside them.
        line([u, 247.35, 49.6], [u, 247.35, 55.2], .62, "ink");
        oval(u, 247.35, 48.55, 2.3, 1.8, 2.8, "gold");
        oval(u, 247.35, 46.7, 3, 2.33, 1.15, "gold");
        oval(u, 247.35, 45.55, .64, .68, 1.1, "ink");
      }
      line([14.5, 247.4, 63.8], [14.5, 247.4, 70.3], .63, "ink");
      line([11.2, 247.4, 67.7], [17.8, 247.4, 67.7], .6, "ink");
    }, -8, 15);

    make("ad-north-stone-shed", 89.5, 426, 1.31, 27, 23, shape => {
      const {block} = shape;
      block(68.8, 109.6, 407.8, 443.5, -1.4, 16.2, "clay");
      block(68.45, 110, 407.5, 443.9, -1.3, 2.5, "tea");
      masonry(shape, 109.5, "u", 409, 442, 3.2, 15.1, 1.8);
      masonry(shape, 443.45, "v", 70.3, 108.5, 3.5, 15, 3.7);
      roof(shape, 67.3, 111.25, 408, 443.7, 16.1, 9.4, "clay");
      block(109, 110.5, 416.6, 426, .05, 12.1, "iv");
      block(110.25, 111.35, 417.55, 424.9, .35, 10.95, "wood");
      block(109.7, 111.1, 432.5, 437.6, 8.4, 13.35, "tea");
      block(111, 111.65, 433.2, 436.8, 9.15, 12.75, "ink");
      block(83.6, 91, 443.2, 444.95, 13.15, 20.35, "wood");
      block(84.85, 89.8, 444.75, 445.14, 13.9, 19.55, "ink");
    });

    make("ad-north-low-shed", 120, 469, 1.26, 24, 21, shape => {
      const {block, line} = shape;
      block(102.2, 137, 454.7, 483.4, -1.3, 11.45, "tea");
      block(101.9, 137.35, 454.4, 483.75, -1.25, 2.4, "ash");
      masonry(shape, 137, "u", 456, 482.2, 3.1, 10.8, 4.3);
      masonry(shape, 483.4, "v", 103.7, 136.3, 3.15, 10.9);
      roof(shape, 101, 138.55, 455, 483.15, 11.5, 6.4, "tea", "deep");
      block(136.85, 138.2, 461, 475.55, .14, 9.45, "wood");
      block(138, 138.75, 467.5, 468.35, .24, 9, "ink");
      line([138.4, 462.08, 2.2], [138.4, 474.35, 7.8], .43, "tea");
      block(119.25, 123.7, 483.18, 484.1, 6.6, 10.1, "ink");
    });

    return { assets, props };
  })();

  const andorraVillage = (() => {
    const heading=309, unit=1.8;
    const assets=[], props=[];
    const paint={
      adGoldStone:["#867961","#968770","#a89b82"],
      adBrownStone:["#796b5e","#8b7c6b","#9f8f7d"],
      adPaleStone:["#938b79","#a39a86","#b8ad98"],
      adGrayStone:["#817969","#938a7a","#a39b88"],
      adJoints:["#5c574c","#797268","#978d7c"],
      adQuoins:["#86806e","#a9a18b","#ccc1a5"],
      adWarmSlate:["#4d5655","#65706c","#828982"],
      adBlueSlate:["#424b50","#5c676c","#798588"],
      adSilverSlate:["#565b59","#737976","#919690"],
      adDarkSlate:["#384448","#515b60","#6c787b"],
      adSlateCourse:["#343f42","#4b5658","#65716e"],
      adWood:["#584638","#785f4b","#9c8066"],
      adLightWood:["#73604d","#927b5d","#b39a77"],
      adShutter:["#4a5a52","#627369","#889489"],
      adGlass:["#35464b","#526268","#768685"],
      adOpening:["#393733","#504941","#6a6257"],
    };
    const pigments="iv ash ink red sun apr tea pink sea sky ice lil plum moss lime wood".split(" ");
    const materials=Object.fromEntries(Object.keys(paint).map((name,index)=>[name,pigments[index]]));
    const colors=Object.fromEntries(Object.entries(paint).map(([name,ramp])=>[materials[name],ramp]));
    const stones=["adGoldStone","adBrownStone","adPaleStone","adGrayStone"];
    const slates=["adWarmSlate","adBlueSlate","adSilverSlate","adDarkSlate"];
    // Houses and their bordes are stationed on the terraces of the south access road.
    const homes=[
      [219,-321,-3.5,31,24,32,12,-17,"gable",0,true],
      [259,-305,-3.5,16,14,15,5,-17,"shed",1,false],
      [305,-354,-7,36,24,23,10,17,"hip",1,true],
      [360,-339,-10.5,25,20,32,14,27,"gable",2,true],
      [380,-367,-14,19,10,16,6,27,"shed",0,false],
      [429,-407,-14,25,31,26,13,-23,"gable",3,true],
      [476,-388,-17.5,20,14,18,6,-23,"shed",1,false],
      [513,-463,-21,37,28,25,11,19,"hip",0,true],
      [571,-463,-24.5,25,18,18,6,-8,"gable",1,false],
      [665,-520,-35,33,23,26,12,26,"gable",2,true],
      [706,-514,-35,16,19,14,5,26,"shed",3,false],
    ];
    const n=value=>+(value/unit).toFixed(3);

    for(const [index,[u,v,z,w,d,eave,rise,yaw,roof,tone,house]] of homes.entries()) {
      const label=`ad-village-${index+1}`,parts=[];
      // A masonry plinth reaches the lower terrace at adjoining houses without raising their roofs or doors.
      const footing=[3.5,3.5,3.5,0,0,10.5,3.5,3.5,3.5,0,0][index];
      const angle=yaw*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
      const uv=(x,y)=>[c*x-s*y,s*x+c*y];
      const stone=stones[tone],slate=slates[tone];
      const mesh=(x,y,a,b,low,high,material)=>{
        const polygon=[uv(x,y),uv(a,y),uv(a,b),uv(x,b)];
        const start=Math.ceil(Math.min(...polygon.map(p=>p[0]))/unit);
        const end=Math.floor(Math.max(...polygon.map(p=>p[0]))/unit);
        for(let i=start;i<=end;i++) {
          const y=i*unit,cuts=[];
          for(const [j,p] of polygon.entries()) {
            const q=polygon[(j+1)%4];
            if(y>=Math.min(p[0],q[0])&&y<Math.max(p[0],q[0])) {
              cuts.push(p[1]+(q[1]-p[1])*(y-p[0])/(q[0]-p[0]));
            }
          }
          if(cuts.length!==2)continue;
          const [left,right]=cuts.sort((a,b)=>a-b);
          parts.push(`b ${n(-(left+right)/2)} ${i} ${n((low+high)/2+footing)} ${n((right-left)/2)} .505 ${n((high-low)/2)} 0 ${materials[material]}`);
        }
      };
      const bar=(a,b,r,material)=>{
        const local=([x,y,z])=>{
          const [dU,dV]=uv(x,y);
          return [n(-dV),n(dU),n(z+footing)];
        };
        parts.push(`l ${local(a).join(" ")} ${local(b).join(" ")} ${n(r)} ${materials[material]}`);
      };
      const plinth=index%3===0?2.4:3.4;
      mesh(-w-.7,-d-.6,w+.7,d+.6,-footing,plinth,"adJoints");
      for(let row=-footing+1.5;row<-.35;row+=3.5) {
        mesh(w-.2,-d+.5,w+.73,d-.5,row,row+1,"adGrayStone");
        mesh(-w+.5,d-.2,w-.5,d+.65,row,row+1,"adGrayStone");
      }
      mesh(-w,-d,w,d,plinth-.3,eave,stone);

      const maxRise=roof==="shed"?rise*.74:rise;
      const steps=Math.ceil(maxRise/1.8);
      for(let i=0;i<steps;i++) {
        const t=i/steps,tNext=(i+1)/steps;
        const lo=eave+t*maxRise-.25,hi=eave+tNext*maxRise;
        const roofTop=Math.min(hi+1.3,eave+maxRise);
        const cap=roof==="hip"?d-(d-d*.24)*t:d;
        const roofEdge=w*(1-t);
        const nextEdge=w*(1-tNext);
        const lowX=roof==="shed"?-w:-roofEdge,highX=roof==="shed"?w-2*w*t:roofEdge;
        mesh(lowX,-cap,highX,cap,lo,hi,stone);
        if(roof==="shed") {
          mesh(highX-2*w/steps-1.2,-d-1.7,highX+1.4,d+1.7,lo+.1,roofTop,slate);
        } else {
          mesh(-roofEdge-1.6,-cap-1.7,-nextEdge+.75,cap+1.7,lo+.1,roofTop,slate);
          mesh(nextEdge-.75,-cap-1.7,roofEdge+1.6,cap+1.7,lo+.1,roofTop,slate);
          if(roof==="hip") {
            const end=d-(d-d*.24)*tNext;
            mesh(-roofEdge-1.25,-cap-1.65,roofEdge+1.25,-end+.65,lo+.2,roofTop,slate);
            mesh(-roofEdge-1.25,end-.65,roofEdge+1.25,cap+1.65,lo+.2,roofTop,slate);
          }
        }
      }
      const ridgeX=roof==="shed"?-w:0,ridgeY=roof==="hip"?d*.24:d;
      bar([ridgeX,-ridgeY-1.5,eave+maxRise-.85],[ridgeX,ridgeY+1.5,eave+maxRise-.85],.93,slate);
      bar([w+1.4,-d-1.6,eave-.33],[w+1.4,d+1.6,eave-.33],1.25,"adSlateCourse");
      bar([-w-1.4,-d-1.6,eave+maxRise*(roof==="shed")-.33],
        [-w-1.4,d+1.6,eave+maxRise*(roof==="shed")-.33],1.12,"adSlateCourse");

      // Scattered split stone, with larger dressed pieces at the visible corners.
      for(let row=0;row<Math.floor(eave/4.1)-1;row++) {
        const startZ=4.3+row*3.8,height=1.25+(row+index)%3*.26;
        for(let i=0;i<Math.floor(2*d/8);i++) {
          const v=-d+4+i*8+((row*3+i*2+index)%5);
          if((i*2+row*3+index)%7<4 && v<d-2.2) {
            mesh(w-.7,v-2.1,w+.8,Math.min(d,v+2.25),startZ,startZ+height,
              (i+row+index)%3?"adQuoins":"adJoints");
          }
        }
        for(let i=0;i<Math.floor(2*w/8);i++) {
          const u=-w+4+i*8+((row*2+i+index)%5);
          if((i*3+row*2+index)%7<4 && u<w-2.2) {
            mesh(u-2.2,d-.7,Math.min(w,u+2.4),d+.8,startZ,startZ+height,
              (i+row*3+index)%5?"adQuoins":"adJoints");
          }
        }
      }
      for(let h=0;h<eave-2;h+=4.1) {
        const q=h%8.2<.1?2.9:2.15;
        mesh(w-q,d-q,w+.85,d+.85,h,h+2.4,"adQuoins");
      }

      // Deep-set openings stay wider than a scenery dot at the compact scale.
      const doorBias=[.39,0,-.49,.14,-.28,-.26,0,-.17,0,-.05,0][index];
      const doorY=d*doorBias,doorSpan=house?3.6:Math.min(6,d*.38);
      const doorTop=house?9:Math.min(eave*.64,13);
      mesh(w-1,doorY-doorSpan-1.2,w+1.8,doorY+doorSpan+1.2,0,doorTop+1.5,"adQuoins");
      mesh(w-.6,doorY-doorSpan,w+2.2,doorY+doorSpan,.5,doorTop,house?"adOpening":"adWood");
      mesh(w+.5,doorY-doorSpan-1.4,w+3.15,doorY+doorSpan+1.4,-footing,1.45,"adGrayStone");
      if(!house) {
        mesh(w+1.45,doorY-.65,w+2.7,doorY+.65,.4,doorTop-.2,"adOpening");
        mesh(w+.6,doorY-doorSpan+.8,w+2.55,doorY-1.2,doorTop*.47,doorTop*.47+1.5,"adLightWood");
        if(index%3===1)mesh(w-.4,doorY-2.7,w+1.55,doorY+2.7,doorTop+2,doorTop+4.4,"adOpening");
      } else {
        for(const [floor,z] of [5,eave>28?16.7:14.1].entries()) {
          for(const lateral of floor?[-d*.56,0,d*.55]:[d*(doorBias>0?-.54:.5)]) {
            const width=2.35+(index%3)*.32, end=Math.min(eave-2.1,z+5.55);
            mesh(w-.8,lateral-width-.74,w+1.65,lateral+width+.74,z-.8,end+.9,"adQuoins");
            mesh(w-.4,lateral-width,w+2.25,lateral+width,z,end,"adGlass");
            if((index+floor)%3===1)mesh(w-.2,lateral+width-.75,w+2.4,lateral+width+1.6,
              z-.15,end+.1,"adShutter");
            mesh(w-.4,lateral-width-.8,w+2.6,lateral+width+.8,z-.65,z+.2,"adGrayStone");
          }
        }
        for(const x of [-w*.49,w*.42]) {
          const sill=eave>27?16.1:12.3;
          mesh(x-3.5,d-.65,x+3.5,d+1.7,sill-.85,sill+5.65,"adQuoins");
          mesh(x-2.6,d-.5,x+2.6,d+2.3,sill,sill+4.6,"adGlass");
        }
        if(roof==="gable") {
          mesh(-3.3,d-.8,3.3,d+1.45,eave-.3,eave+4.5,"adQuoins");
          mesh(-2.35,d-.6,2.35,d+1.95,eave+.6,eave+3.5,"adOpening");
        }
      }
      if(house&&index>0&&rise>=10&&index%4!==2) {
        const x=-w*.48,y=d*(index%2===0?-.41:.33),top=eave+rise+.7;
        mesh(x-1.8,y-2.3,x+1.8,y+2.3,top-7,top,stone);
        mesh(x-2.2,y-2.8,x+2.2,y+2.8,top-.55,top+1.35,"adSlateCourse");
      }
      const radius=Math.ceil((Math.hypot(w+4,d+4)+1)/unit),height=Math.ceil((eave+maxRise+footing+4)/unit);
      assets.push({label,parts,bounds:{radius,height},colors,surface:false});
      props.push({label,at:[[u,v,unit,heading,undefined,1,z-footing]]});
    }
    return {assets,props};
  })();

  const andorraVisitors=(()=>{
    const assets=[],props=[];
    function add(label,parts,colors,at) {
      assets.push({label,parts,colors,surface:true,bounds:{radius:15,height:20}});
      props.push({label,at});
    }
    const stem=["#4b4b45","#555751","#74786d"];
    add("ad-promenade-lamp",[
      "t 0 0 0 10 .88 .56 1 deep","t 0 0 0 1.3 1.45 1.13 1 ash",
      "b 0 0 10.1 1.31 .95 .36 .21 deep","t 0 0 10.37 1.82 .91 1.25 .92 iv",
      "t 0 0 12.22 .94 1.53 .4 1 deep",
    ],{deep:stem,ash:["#67645a","#8f897b","#ada692"],iv:["#ada18b","#c8bca0","#ece2c1"]},
    [[167,224,1.06,309],[232,229,1.06,309],[405,239,1.02,309],[782,229,1.03,309]]);
    add("ad-sanctuary-path-marker",[
      "b 0 0 3.7 3.15 1.36 3.7 .2 ash","b .12 1.28 4.34 2.76 .41 1.65 .12 wood",
      "l -1.78 1.77 4.7 2.02 1.77 4.7 .25 tan","l -.9 1.77 3.89 1.37 1.77 3.89 .24 tan",
    ],{ash:["#686555","#8c8572","#aaa089"],wood:["#715440","#947555","#b28e69"],tan:["#b1987c","#c8b194","#e4cfad"]},
    [[145,231,1.08,309]]);

    const dark=["#383b3a","#4a4e4c","#626861"], glass=["#4c5c62","#67777b","#95a4a2"];
    function car(label,paint,y,w,u,v,size,angle) {
      const parts=[`b 0 0 2.5 ${w} ${y} 1.52 .49 red`,
        `b 0 .86 4.63 ${w-.48} ${y*.54} 1.24 .64 red`,
        `b 0 ${-.53*y} 4.31 ${w-.7} .57 .87 .31 steel`,
        `b 0 ${.59*y} 4.3 ${w-.7} .46 .87 .28 steel`,
        `b 0 ${y+.09} 1.6 ${w-.32} .38 .42 .15 ink`];
      for(const x of [-1,1]) {
        for(const end of [-.62,.61])parts.push(`e ${x*(w-.54)} ${end*y} 1.16 1.27 1.7 1.16 ink`);
        parts.push(`b ${x*(w-.29)} .8 4.28 .42 ${y*.43} .65 .1 steel`,
          `b ${x*(w*.67)} ${y+.19} 2.52 .5 .32 .43 .11 iv`);
      }
      add(label,parts,{red:paint,ink:dark,steel:glass,iv:["#9b9384","#c8bda9","#e8daba"]},
        [[u,v,size,angle,undefined,1,0]]);
    }
    car("ad-village-silver-car",["#777c7c","#a5aaa6","#c9cec5"],8.3,3.55,318,-218,1.25,334);
    car("ad-west-berm-red-car",["#714a47","#9c6154","#be8875"],8.8,3.8,890,-207,1.2,348);
    car("ad-west-berm-blue-car",["#5d6869","#778e8f","#9aaeb0"],8.1,3.4,959,-193,1.21,344);
    return {assets,props};
  })();

  const andorraRiver = {
    createMotion(ground,camera) {
      const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
      const shallows=new Set(ground.shallowWaterColors.map(pack));
      const water=new Set(ground.waterColors.map(pack).filter(pixel=>!shallows.has(pixel)));
      const masks=new WeakMap();
      const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      const upstream=ground.riverPath.slice().reverse();
      let total=0;
      const reaches=upstream.slice(1).map(([endU,endV],index)=>{
        const [u,v]=upstream[index],du=endU-u,dv=endV-v,length=Math.hypot(du,dv);
        const reach={u,v,du,dv,length,start:total};
        total+=length;
        return reach;
      });

      return (ctx,scene,seconds)=>{
        if(seconds==null)return;
        const {width,height,scale,middle}=scene;
        let mask=masks.get(scene);
        if(!mask||mask.width!==width||mask.height!==height) {
          const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask={width,height,pixels:Uint8Array.from(pixels,pixel=>water.has(pixel))};
          masks.set(scene,mask);
        }

        ctx.save();
        const count=72;
        for(let i=0;i<count;i++) {
          const speed=14+(i%7)*1.4;
          const head=((i+.24*Math.sin(i*1.73))*total/count+seconds*speed)%total;
          const offset=((i*37)%97/96-.5)*17;
          const length=11+i*13%15;
          const bright=i%5===0;
          const opacity=(bright?.46:.34)*(.85+.15*Math.cos(seconds*.85+i));
          ctx.fillStyle=bright?'#a8bfc0':'#95b0b1';
          let last=-1;
          for(let d=0;d<length;d+=1.5) {
            const at=(head-d+total)%total;
            const reach=reaches.find(({start,length})=>at<start+length);
            const progress=(at-reach.start)/reach.length;
            const u=reach.u+reach.du*progress+offset+1.35*Math.sin(at*.037+i);
            const v=reach.v+reach.dv*progress;
            const material=ground.materialAt(u,v);
            if(material==='riverRim'||!ground.isWater(u,v))continue;
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-ground.elevation(u,v))*scale);
            const pixel=y*width+x;
            if(x<0||x>=width||y<0||y>=height||pixel===last||!mask.pixels[pixel])continue;
            ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
            ctx.fillRect(x,y,1,1);
            last=pixel;
          }
        }
        ctx.restore();
      };
    },
  };

  const parts=[andorraTerrain(),andorraOld,andorraVillage,andorraVisitors,andorraRiver];
  const {terrain}=parts[0];
  const assets=parts.flatMap(part=>part.assets ?? []);
  const props=parts.flatMap(part=>part.props ?? []);

  function palette(renderer,colors) {
    const output=[0];
    for(const [name,ramp] of Object.entries(colors)) {
      const last=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${name}`).data);
      for(const [tone,hex] of ramp.entries()) {
        const rgb=Number.parseInt(hex.slice(1),16);
        output[last-2+tone]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return output;
  }

  function sceneryFrames(renderer,fallback,assets) {
    const details=new Map(assets.map(({label,parts,colors,bounds,surface})=>[label,{
      recipe:parts.join(";"), bounds, surface, colors:colors&&palette(renderer,colors), frames:new Map(),
    }]));
    return (label,angle,projectedSize,stretch=1)=>{
      const asset=details.get(label);
      if(!asset)return fallback(label,angle,projectedSize,stretch);
      const resolution=Math.max(.125,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key=[angle,resolution,stretch].join("/");
      if(!asset.frames.has(key)) {
        const volume=renderer.sculpt(asset.recipe,resolution,stretch,asset.bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.colors},angle,{depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    };
  }

  registerRegionalField({
    country:"eu",id:34,key:"andorra",place:"アンドラ",name:"メリチェイ新聖堂と東バリラの谷",
    site:"カニーリョ教区、メリチェイ（Meritxell）",landmark:"メリチェイ新聖堂の西の戸",
    description:"白いアーチの奥にある西の戸から石敷きへ出る。北の旧聖堂には二つの鐘窓があり、南の回廊の先に板石屋根の集落が続く。横断の先に来訪者の駐車場、その下に東バリラ川と国道がある。進軍面は前庭と駐車段を広げてならし、谷までの高低差と距離を縮めた。",
    sources:[
      ["アンドラ政府・新聖堂の構造、材料と斜め写真","https://www.govern.ad/ca/l/4668609"],
      ["ボフィル建築事務所・竣工写真とスケッチ","https://www.bofill.com/projects/meritxell-sanctuary/"],
      ["原設計・北矢印、西の戸、階段とランプ","https://hpa.unibo.it/article/download/22315/20273/101267#page=2"],
      ["国立博物館・旧聖堂の南ポーチ、新聖堂の西面","https://museus.ad/ca/media/files/publicacions/meritxell_eng.pdf#page=3"],
      ["カニーリョ教区・新旧の聖堂、村、川と道","https://www.canillo.ad/sites/default/files/2025-11/Volum%20IIIb%20Fitxes%20SUC%20i%20SUNC.pdf#page=55"],
      ["アンドラ観光局・2024年の敷地写真","https://visitandorra.com/es/cultura/santuario-de-meritxell/"],
      ["Copernicus DEM・谷の標高","https://registry.opendata.aws/copernicus-dem/"],
    ],
    terrain,fort:andorraSanctuary.parts,fortScale:andorraSanctuary.unit,
    build(art,{renderer,model,sceneryFrame,heading}) {
      const ground=terrain.build(renderer,art.camera);
      let baseZ;
      const placementGround={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const frames=sceneryFrames(renderer,sceneryFrame,assets);
      const scenery=createFieldScenery(placementGround,frames,terrain.color,art.camera.pitch);
      for(const {label,parts,angle=heading,surface} of assets)model(label,parts,angle,surface);
      for(const prop of props) {
        if(prop.parts)model(prop.label,prop.parts,prop.angle??heading,prop.surface);
        for(const [u,v,size,angle=prop.angle??heading,motion=prop.motion,stretch,z] of prop.at) {
          baseZ=z;
          scenery.place(prop.label,u,v,size,angle,motion,stretch);
        }
      }
      baseZ=undefined;
      const motions=parts.flatMap(part=>part.createMotion?[part.createMotion(ground,art.camera)]:[]);
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        hasMotion:motions.length>0||scenery.hasMotion,
        paintMotion(ctx,scene,seconds) {
          for(const motion of motions)motion(ctx,scene,seconds);
          scenery.paintMotion(ctx,scene,seconds);
        },
        drawEnemyFort:andorraSanctuary.stamp(renderer,art.camera,palette),
      };
    },
  });

})();
