"use strict";

(() => {
  const {heading,pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const field=([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const span=(length,fn)=>Array.from({length},(_,i)=>fn(i));
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const blend=(a,b,t)=>a+(b-a)*t;
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

  const court=69, cell=3.5;
  const [gate,ally]=battleArt.fieldLayout.forts;
  const lowerEntry=[-3,133,-24.5];
  const lowerWalk=[lowerEntry,[4,213,-25],[136,247,-25],[218,267,-24],[241,302,-22],
    [355,361,-20],[438,403,-19],[520,455,-15]];
  const overlookWalk=[[520,455,-15],[602,414,-11],[655,368,-6],[680,350,-3]];
  const upperOverlookWalk=[[293,-24,0],[306,124,0],[397,227,0],[499,260,0],[610,279,0],[632,312,-2],
    [650,332,-2.5],[680,350,-3]];
  const railA=[315,419,-24.5],railB=[544,504,-24.5],junction=[218,383,-32.5];
  const railApproach=[[-226,233,-113.5],[-52,281,-61.5],junction];
  const railSides=[-20,20].map(side=>[junction,[railA[0]-side*.348,railA[1]+side*.937,railA[2]]]);

  const coloradoDistanceColors = {
    haze: "#98aebc",
    highRidge: "#8199a6",
    middleRidge: "#6e8586",
    footRidge: "#637761",
    valleyFloor: "#888771",
  };

  // USGS 3DEP。山頂から各方位の2–14、14–38、38–69、69–105kmで地平線に出る地点。
  // 各行は方位 [度]、四区間の仰角 [度]、各地点までの距離 [km]。
  const coloradoHorizon = [
    [117,-7.34,-4.02,-2.56,-2.00,9.3,37.8,69.0,104.9],
    [124,-6.53,-4.15,-2.60,-2.02,13.2,37.8,69.0,104.9],
    [131,-5.58,-4.13,-2.63,-2.06,12.4,37.8,69.0,103.2],
    [139,-3.99,-4.05,-2.57,-2.05,12.8,37.8,69.0,104.9],
    [143,-4.63,-4.02,-2.60,-2.03,7.9,37.8,68.8,104.9],
    [148,-3.77,-3.87,-2.66,-2.01,9.1,37.8,68.8,104.9],
    [154,-4.66,-3.84,-2.62,-1.94,11.2,37.8,69.0,104.9],
    [160,-4.69,-3.76,-2.63,-1.85,13.6,20.1,69.0,104.9],
    [166,-5.36,-3.62,-2.56,-1.84,13.8,23.6,69.0,104.9],
    [172,-5.65,-3.60,-2.47,-1.73,13.8,22.1,69.0,100.2],
    [176,-5.68,-3.91,-2.46,-1.46,13.6,37.6,69.0,104.9],
    [179,-5.70,-3.93,-2.39,-0.81,6.3,37.8,69.0,104.6],
    [184,-5.67,-3.66,-2.26,-0.88,6.1,30.9,69.0,91.2],
    [189,-5.87,-3.73,-1.77,-1.01,5.9,34.2,69.0,89.0],
    [191,-5.71,-3.51,-1.48,-1.02,13.8,30.5,69.0,85.9],
    [194,-6.03,-3.33,-1.52,-1.20,13.8,31.9,68.1,82.6],
    [199,-5.46,-3.07,-1.68,-1.34,13.8,29.9,61.6,104.9],
    [203,-4.97,-3.49,-1.81,-1.05,13.8,27.2,58.0,103.4],
    [204,-4.91,-3.71,-1.80,-0.73,13.8,25.6,58.2,104.4],
    [207,-4.92,-3.63,-1.92,-0.67,13.8,24.2,67.7,104.6],
    [211,-4.42,-3.82,-1.95,-0.67,13.8,36.2,68.4,99.1],
    [213,-4.27,-3.69,-1.90,-0.60,13.8,37.8,69.0,97.7],
    [215,-4.28,-3.40,-1.87,-0.62,13.8,37.6,68.6,97.5],
    [219,-4.63,-3.09,-1.90,-0.67,13.8,34.6,69.0,92.8],
    [222,-4.99,-3.06,-2.05,-0.58,13.8,34.6,65.7,92.6],
    [224,-5.13,-2.77,-2.06,-0.77,13.0,36.8,52.1,92.4],
    [229,-5.15,-2.91,-1.73,-1.06,13.4,37.8,56.9,92.2],
    [230,-5.08,-2.94,-1.77,-0.87,13.6,37.8,57.8,92.6],
    [234,-5.45,-2.86,-1.62,-0.67,13.8,37.8,64.5,91.2],
    [239,-5.01,-2.56,-1.36,-0.82,12.8,36.6,59.8,93.2],
    [244,-5.45,-2.32,-1.11,-1.06,12.8,37.8,67.5,96.5],
    [245,-5.62,-2.32,-1.00,-1.18,13.4,37.4,62.2,98.3],
    [248,-6.18,-2.23,-1.36,-1.19,13.8,37.4,67.5,80.4],
    [252,-6.16,-2.22,-1.52,-1.22,13.4,37.8,61.8,77.6],
    [256,-6.16,-2.38,-1.06,-0.86,13.8,34.2,57.8,104.6],
    [257,-6.24,-2.51,-1.25,-0.67,13.8,37.8,58.6,104.4],
    [258,-6.12,-2.44,-1.41,-1.00,13.8,37.8,63.3,102.8],
  ];

  // [奥行きの中心、距離の基準と縮尺、奥・手前の斜面幅、投影高の基準と縮尺、素材]
  const coloradoRanges = [
    [-612,11,3.1,68,93,236,21,"footRidge"],
    [-716,30,1.6,72,102,222,28,"middleRidge"],
    [-814,60,1.3,57,84,233,32,"highRidge"],
    [-896,94,.85,36,65,245,34,"haze"],
  ];

  function coloradoDistance({side,depth,z,noise,pitch}) {
    if (depth > -322 || z > -38) return undefined;
    const unit = value => Math.max(0,Math.min(1,value));
    const smooth = value => {const t=unit(value);return t*t*(3-2*t);};
    const mix = (a,b,t) => a+(b-a)*t;
    // 北西を向く玄関の北東寄りから南を見る。画面左は南東、右は西南西。
    const bearing = Math.max(117,Math.min(258,188+side*.105));
    const next = coloradoHorizon.findIndex(point => point[0] >= bearing);
    const a = coloradoHorizon[Math.max(0,next-1)], b = coloradoHorizon[next];
    const t = a===b ? 0 : (bearing-a[0])/(b[0]-a[0]);
    const valley = noise(side/188+3,depth/144-1);
    const tributaries = noise(side/106+depth/153,depth/111+6);
    const basinAxis = -631+(side-537)*.064+10*(noise(side/132,7)-.5);
    const broadBasin = smooth((side-366)/171)*(1-smooth(Math.abs(depth-basinAxis)/103));
    const cleft = 1-smooth(Math.abs(side-583+(depth+635)*.66)/105);
    const valleyZ = -230+52*broadBasin+13*(valley-.5)+9*(tributaries-.5);
    let hillZ = valleyZ;
    let material = broadBasin > .52 || valley > .57 ? "valleyFloor" : "footRidge";
    for (let i=0;i<coloradoRanges.length;i++) {
      const [axis,reference,squeeze,back,front,base,gain,rock] = coloradoRanges[i];
      const distance = mix(a[i+5],b[i+5],t);
      const angle = mix(a[i+1],b[i+1],t);
      const ridge = axis-(distance-reference)*squeeze+(noise(side/153,i+13)-.5)*(i===0?22:9);
      const reach = depth-ridge;
      if (i===3 && reach < -back) return null;
      const slope = reach/(reach < 0 ? -back : front);
      if (slope >= 1) continue;
      const summitZ = ridge*pitch+base+angle*gain+(noise(side/31+i,i+7)-.5)*(i===0?11:5)-(i===0?17*cleft:0);
      const flank = Math.max(0,1-slope**1.25);
      const rockZ = valleyZ+(summitZ-valleyZ)*flank+(tributaries-.5)*8*flank*slope;
      if (rockZ > hillZ) {hillZ=rockZ;material=rock;}
    }
    // 谷底を囲む岩の裾につなぎ、地表から隣の峰まで同じ断面で積む。
    const shoulder = smooth((side-192)/268)*smooth((-depth-322)/97)*smooth((-z-38)/52);
    const weight = smooth((-depth-345)/204)*smooth((-z-38)/55);
    return [mix(z-26*shoulder,hillZ,weight),weight < .46 ? undefined : material];
  }

  const colors={
    sky:"#acc7d4", ...coloradoDistanceColors,
    ground:"#b59880", dustyGravel:"#a58970", granite:"#b99883", paleGranite:"#c9ab95",
    rosyGranite:"#b48671", graniteShade:"#886e64", darkTalus:"#977e70", dryTalus:"#a28367",
    tundra:"#817b59", lowHerbage:"#6e7255", lightGround:"#c1a78b", ballast:"#8b8580",
    asphalt:"#6c6967", roadEdge:"#918779", bayStripe:"#d6cbb9", roadStripe:"#e0d7c7",
    plaza:"#b7a695", apron:"#d2beaa", walkPaving:"#cab49b", walkBorder:"#9d8f7e",
    retainingFill:"#a38671", summitPaving:"#b79a83",
  };
  const highway=[[1230,-626,-78],[1100,-521,-42],[1013,-452,-29],[889,-421,-24],[789,-366,-11],
    [681,-347,-5],[543,-297,-1],[419,-265,0],[320,-203,0],[245,-134,0],[195,-77,0],[176,-26,0],[196,26,0]];
  const carPark=[[196,26],[228,77],[258,136],[321,166],[421,196],[531,198],[603,172],[652,131],
    [692,58],[725,-18],[744,-104],[739,-153],[702,-185],[648,-198],[580,-194]];
  const upperParking=[[769,-361],[810,-335],[824,-304],[854,-279],[894,-283],[919,-317],[929,-369]];
  const southWalk=[[535,-103],[599,-168],[642,-222],[664,-270],[677,-329],[777,-318],[897,-250],[998,-231]];
  const westDeck=[[998,-231,-1],[1018,-239,-3.7],[1032,-254,-5.8]];
  const middleDeck=[[650,-258,.25],[638,-273,.25],[624,-292,.25]];
  const entryToNorthDeck=[[610,279,0],[632,312,-2]];
  const summitCircle=span(24,i=>[671+Math.cos(i*Math.PI/12)*27,-329+Math.sin(i*Math.PI/12)*27]);
  const feature=(shape,material,points,width=0,edge=4,level=0,followSlope=false)=>({
    shape,material,points:points.map(field),width,edge,level:court*cell+level,followSlope,
  });
  const area=(material,points,edge,level)=>feature("area",material,points,0,edge,level);
  const line=(material,points,width,edge,level)=>feature("line",material,points,width,edge,level);
  const terrain={base:"land",colors,walkableMaterials:["ground","lightGround","dustyGravel","plaza","apron","walkPaving","walkBorder",
    "asphalt","roadEdge","bayStripe","roadStripe","summitPaving"],features:[
    area("plaza",[[45,-91],[140,-178],[272,-173],[420,-152],[588,-137],[725,-139],[826,-156],
      [934,-132],[974,-103],[1004,112],[967,150],[875,172],[739,164],[607,139],[469,145],[308,174],
      [207,168],[104,140],[41,93]],8),
    area("dustyGravel",[[311,74],[356,62],[385,32],[430,12],[459,22],[434,62],[455,113],
      [409,122],[354,105],[335,93]],11),
    area("dustyGravel",[[473,23],[507,-13],[561,-28],[617,-11],[630,29],[625,62],[556,106],
      [489,110],[477,86],[504,60]],11),
    area("asphalt",[[305,137],[338,165],[416,189],[493,194],[575,164],[604,169],[591,195],[554,224],
      [490,230],[435,218],[366,202],[316,175]],6),
    area("asphalt",[[572,-193],[630,-224],[684,-221],[738,-199],[758,-161],[732,-139],
      [688,-164],[609,-174],[573,-173]],6),
    feature("line","roadEdge",highway,23,5,0,true),feature("line","asphalt",highway,18,3,0,true),
    area("asphalt",[[309,-201],[349,-263],[411,-304],[482,-326],[536,-324],[562,-289],
      [529,-260],[453,-238],[393,-208],[353,-181],[316,-178]],4),
    line("roadEdge",carPark,27,5),line("asphalt",carPark,22,3),
    feature("line","roadEdge",upperParking,21,5,0,true),feature("line","asphalt",upperParking,16,3,0,true),
    area("roadEdge",[[205,33],[225,89],[255,112],[274,157],[249,177],[213,155],[192,104],[178,56]],4),
    line("asphalt",[[193,39],[217,104],[248,151]],15,3),
    area("asphalt",[[461,202],[516,205],[540,222],[535,241],[470,245],[451,236]],5),
    line("roadStripe",[[463,240],[498,240],[531,236]],2,1),
    area("summitPaving",[[69,-25],[116,-51],[154,-56],[194,-35],[201,16],[190,49],[119,58],[69,24]],4),
    line("walkBorder",[[67,0],[155,1],[218,-17],[295,-24],[403,-37],[535,-103],[606,-107],[702,-60],
      [774,-24],[872,-9],[ally,0]],27,5),
    line("apron",[[67,0],[155,1],[218,-17],[295,-24],[403,-37],[535,-103],[606,-107],[702,-60],
      [774,-24],[872,-9],[ally,0]],22,4),
    area("apron",[[387,-49],[426,-56],[484,-11],[504,42],[487,63],[466,44],[446,-8],[418,-18]],6),
    line("walkPaving",[[483,46],[491,92],[509,139],[536,170],[556,197]],9,3),
    line("walkBorder",southWalk.slice(0,-1),14,4),line("walkPaving",southWalk.slice(0,-1),10,3),
    feature("line","walkBorder",southWalk.slice(-2),14,4,0,true),
    feature("line","walkPaving",southWalk.slice(-2),10,3,0,true),
    line("walkPaving",[[648,-229],[650,-258],[629,-275]],10,3),
    line("walkBorder",upperOverlookWalk.slice(0,6),13,3),
    line("walkPaving",upperOverlookWalk.slice(0,6),10,3),
    feature("line","walkBorder",entryToNorthDeck,12,3,0,true),
    feature("line","walkPaving",entryToNorthDeck,8.5,2,0,true),
    feature("line","walkPaving",[[397,227],[350,230],[310,244],[292,259]],8,3,0,true),
    line("walkPaving",[[94,-27],[77,-67],[53,-99],[42,-119]],9,3),
    line("walkPaving",[[169,-231],[148,-239],[128,-241]],7,3),
    area("summitPaving",summitCircle,3),
    ...span(10,i=>{
      const u=319+i*23, v=162+24*Math.sin(i*Math.PI/18);
      return line("bayStripe",[[u,v+4],[u-5,v+32]],3.65,1);
    }),
    ...span(6,i=>{
      const u=612+i*20, v=-213+6*i;
      return line("bayStripe",[[u,v],[u-5,v+17]],3,1);
    }),
    ...span(9,i=>{
      const u=346+i*18,v=-242-i*7.9;
      return line("bayStripe",[[u,v],[u-7,v-14]],3,1);
    }),
    ...span(8,i=>{
      const u=330+i*19,v=-192-i*9.2;
      return line("bayStripe",[[u,v],[u+8,v+15]],3,1);
    }),
    line("roadStripe",[[197,52],[218,95],[246,137]],2.5,1),
    ...span(5,i=>line("roadStripe",[[618+i*6,-210+i*.6],[621+i*6,-175+i*.6]],3.18,1)),
    ...span(5,i=>line("roadStripe",[[371+i*6,168+i*.8],[367+i*6,207+i*.8]],3.18,1)),
    ...span(5,i=>line("roadStripe",[[177+i*6,-22+i*.28],[183+i*6,15+i*.28]],3.18,1)),
  ]};

  function profile(points,u) {
    const index=points.findIndex(([x])=>x>u);
    if(index<=0)return points[index===0?0:points.length-1][1];
    const [x,a]=points[index-1], [ex,b]=points[index];
    return blend(a,b,ease((u-x)/(ex-x)));
  }

  const eastLip=[[-325,150],[-170,225],[-67,231],[83,239],[185,253],[286,268],[411,287],
    [529,315],[660,305],[802,294],[948,248],[1060,224],[1230,205],[1450,158]];
  const westLip=[[-325,-178],[-160,-254],[28,-279],[200,-280],[400,-315],[525,-335],[661,-367],
    [805,-359],[951,-301],[1070,-270],[1220,-207],[1430,-133]];
  const eastBays=[[130,469,85,126,29],[378,554,120,163,61],[643,561,94,159,56],[917,488,113,142,48]];
  const rockSpurs=[[-51,379,101,146,30],[243,490,88,159,47],[518,562,102,170,59],[769,495,108,162,49],
    [1059,467,103,150,31]];
  const railGrades=[[railApproach,11,15],[[railA,railB],35,19],...railSides.map(path=>[path,11,12])];
  const eastWalkGrades=[[lowerWalk,13],[overlookWalk,16],[upperOverlookWalk.slice(5),11]];
  function segmentDistance(u,v,path) {
    let distance=Infinity, z=0;
    for(let i=1;i<path.length;i++) {
      const [x,y,a]=path[i-1], [ex,ey,b]=path[i], dx=ex-x, dy=ey-y;
      const t=clamp(((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy),0,1);
      const at=(u-x-dx*t)**2+(v-y-dy*t)**2;
      if(at<distance){distance=at;z=blend(a,b,t);}
    }
    return [Math.sqrt(distance),z];
  }

  function shapeGround(u,v,noise,distances) {
    const {wide,rough,small,lane}=distances;
    if(lane)return [0,"ground"];
    const cap=Math.max(0,-164-u,u-1030);
    const rise=ease((Math.abs(v)-198)/42);
    const east=Math.max(0,v-profile(eastLip,u)+9*(wide-.52)+4*(small-.52));
    const west=Math.max(0,profile(westLip,u)-v+12*(wide-.55));
    const endFall=cap*.25+Math.max(0,cap-121)*.49;
    const eastFall=east*.16+Math.max(0,east-36)*.36+Math.max(0,east-129)*.42;
    const westFall=west*.15+Math.max(0,west-104)*.13+Math.max(0,west-230)*.26;
    let z=-Math.hypot(eastFall+westFall,endFall)+rise*(3*(wide-.40)+4.5*(rough-.50));
    const limb=(spots)=>spots.reduce((total,[x,y,w,d,h])=>{
      if(Math.abs(u-x)>w || Math.abs(v-y)>d)return total;
      const r=Math.hypot((u-x)/w,(v-y)/d)*(1+.22*(rough-.50));
      return total+h*ease(1-r);
    },0);
    if(east>28) z+=(limb(rockSpurs)-limb(eastBays))*ease((east-28)/39);
    const cuts=ease((v-106)/20)*ease((52-u)/22)*ease((u+106)/31)*(1-ease((v-235)/48));
    if(cuts>0)z=blend(z,-24.5,cuts);
    let material=west>12 || east>8 ? "dryTalus" : "lightGround";
    if(east>20 || west>15 || cap>25) {
      const wash=noise(u/59+v/114,v/64)*.75+rough*.25;
      if(wash>.625 && (west>28 || east>90))material=wash>.72?"lowHerbage":"tundra";
      else if(wash<.32) material="graniteShade";
      else if(east>44 && wash<.52) material="rosyGranite";
      else if(wash>.59) material="paleGranite";
      else material=wash>.42 ? "granite" : "darkTalus";
      z+=(small-.5)*1.8*ease((Math.max(east,west)+cap-7)/48);
    }

    if(v>100 && u<730 && u>-287) {
      let ballast=0;
      const [dStation]=segmentDistance(u,v,[railA,railB]);
      if(dStation>35 && dStation<88 && v>railA[1]+(u-railA[0])*.371) {
        const distance=dStation-35, shoulder=-24.5-distance*1.14;
        z=blend(z,shoulder,1-ease((distance-18)/35));
        if(distance<28)material="graniteShade";
      }
      for(const [path,flat,fade] of railGrades) {
        const [distance,railZ]=segmentDistance(u,v,path);
        const weight=1-ease((distance-flat)/fade);
        if(weight>0) {z=blend(z,railZ,weight);ballast=Math.max(ballast,weight);}
      }
      if((ballast>.88 && dStation<32) || (ballast>.9 && u<316))material="ballast";
      for(const [path,width] of eastWalkGrades) {
        const [distance,deckZ]=segmentDistance(u,v,path);
        const weight=1-ease((distance-width)/13);
        if(weight>0 && ballast<.82){
          const doorway=u<20 && v<157;
          const opening=doorway?deckZ:deckZ-5.5;
          const base=doorway?opening:clamp(z,opening-8,opening);
          z=blend(z,base,weight);
          if(weight>.87) material="retainingFill";
        }
      }
      const [dWall]=segmentDistance(u,v,[[239,290,0],[276,290,0],[276,247,0]]);
      const [dLowerWalk]=segmentDistance(u,v,lowerWalk);
      const wall=(1-ease((dWall-4)/6))*ease((dLowerWalk-10)/5);
      if(wall>0){z=blend(z,-10.5,wall);material="retainingFill";}
      const [dNorth,zNorth]=segmentDistance(u,v,entryToNorthDeck);
      if(dNorth<14)z=blend(z,zNorth,1-ease((dNorth-9)/5));
    }
    if(v<-180 && u>335) {
      const [roadDistance,roadZ]=segmentDistance(u,v,highway);
      if(roadDistance<39)z=blend(z,roadZ,1-ease((roadDistance-19)/20));
      if(u<691 && u>612 && v<-247) {
        const [distance]=segmentDistance(u,v,middleDeck);
        if(distance<17)z=Math.min(z,3.5*ease((distance-12)/5));
      }
      if(u>975 && u<1060 && v<-208) {
        const [distance,base]=segmentDistance(u,v,westDeck);
        if(distance<21) {
          const depth=base-(u<1002?1.6:3.5);
          z=blend(z,Math.min(z,depth),1-ease((distance-13)/8));
        }
      }
    }
    return [z,material];
  }

  function buildTerrain(renderer,camera) {
    const grid=createFieldTerrainGrid();
    const {half,width,area:size,noise,hash,ramp}=grid;
    const heights=new Uint8Array(size);
    const tones=[.57,.70,.82,.91,1,1.08,1.19,1.30];
    const farColors=new Set(Object.keys(coloradoDistanceColors));
    const ramps=Object.fromEntries(Object.entries(colors).map(([key,value])=>{
      const rgb=Number.parseInt(value.slice(1),16), channels=[rgb>>16,rgb>>8&255,rgb&255];
      return [key,ramp(...tones.map(t=>channels.reduce((n,c)=>(n<<8)|clamp(Math.round(c*t),0,255),0)))];
    }));
    const Index=grid.pixelColors.length>256 ? Uint16Array : Uint8Array;
    const top=new Index(size),walls=new Index(size);
    const materials=[];
    for(const [name,offset] of Object.entries(ramps)) for(let i=0;i<tones.length;i++)materials[offset+i]=name;
    const nearby=indexTerrainFeatures(terrain.features);
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell, i=row*width+col;
        const side=-(u-500)*sin-v*cos, depth=(u-500)*cos-v*sin;
        const wide=noise(u/72+3.5,v/80), rough=noise(u/24,v/19+1.5), small=noise(u/9.8+4,v/11.4);
        const lane=u>=45.5 && u<=952 && Math.abs(v)<=195;
        let [z,material]=shapeGround(u,v,noise,{wide,rough,small,lane});

        const distance=coloradoDistance({side,depth,z,noise,pitch:camera.pitch});
        if(distance===null)continue;
        if(distance){z=distance[0];material=distance[1]??material;}

        let paved=false;
        for(const patch of nearby(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.18)continue;
          if(weight>.46) {
            material=patch.material;paved=true;
            if(!patch.followSlope) {
              if(patch.material==="walkPaving" && ((u>616 && v>278) || (u>984 && v<-218))) z=Math.max(-3.5,z);
              else z=patch.level-court*cell;
            }
          }
        }
        if(lane)z=0;
        let tone=clamp(Math.round(3.35+wide*.81+rough*.69+small*.38+(hash(col,row)-.5)*.27),0,7);
        if(paved){
          tone=4+(rough>.73?1:0);
          const bricks=/Paving|^apron$/.test(material);
          if(bricks && (Math.abs(v%12)<2 || Math.abs((u+(Math.floor(v/12)&1)*16)%32)<1.9))tone--;
        } else if(farColors.has(material)) {
          tone=4+(wide>.62?1:0);
        } else if(material==="ballast") {
          tone=3+(hash(col,row)>.76?2:small>.58?1:0);
        }
        const h=clamp(Math.round(z/cell)+court,1,94);
        heights[i]=h;highest=Math.max(highest,h);
        top[i]=ramps[material]+clamp(tone,0,7);
        walls[i]=ramps[paved?"retainingFill":material];
      }
    }
    // 東の岩の筋と西の丸い肩に、斜面の向きに応じた陰影を付ける。
    for(let row=2;row<width-2;row++) for(let col=2;col<width-2;col++) {
      const i=row*width+col;
      if(!top[i] || farColors.has(materials[top[i]]))continue;
      const tone=(top[i]-1)%tones.length;
      const slope=(heights[i+2]-heights[i-2]-heights[i+2*width]+heights[i-2*width])*.23;
      top[i]+=clamp(tone+clamp(Math.round(slope),-1,1),0,7)-tone;
    }
    const terrainRenderer={...renderer,drawStack(canvas,volume,angle,options) {
      return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
    }};
    const ground=bakeFieldTerrain(terrainRenderer,camera,grid,court,heights,top,highest,(_row,_col,i)=>{
      if(farColors.has(materials[top[i]]))return top[i];
      return walls[i] ? walls[i]+3 : 0;
    });
    ground.materialAt=(u,v)=>materials[top[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]] ?? "sky";
    return ground;
  }

  const fortScale=2.30, fortU=7, lowerBase=-28, fortBounds={radius:76,height:32};
  const modelPoint=(u,v,z)=>[-v/fortScale,(u-fortU)/fortScale,z/fortScale];
  const solidAt=(base,u0,u1,v0,v1,z0,z1,material,round=0)=>box(...modelPoint((u0+u1)/2,(v0+v1)/2,(z0+z1)/2-base),
    (v1-v0)/2/fortScale,(u1-u0)/2/fortScale,(z1-z0)/2/fortScale,material,round);
  const beamAt=(base,from,to,thickness,material)=>rod(...modelPoint(from[0],from[1],from[2]-base),
    ...modelPoint(to[0],to[1],to[2]-base),thickness/fortScale,material);
  const solid=solidAt.bind(null,0), beam=beamAt.bind(null,0);
  const lowerSolid=solidAt.bind(null,lowerBase), lowerBeam=beamAt.bind(null,lowerBase);
  const roofHeight=u=>44+(71-u)*.066;
  const graniteBands=["tan","ash","tan","iv","wood","tan"];
  function stonePanels(u0,u1,v0,v1,z0,z1,side,block=solid) {
    const parts=[];
    for(let z=z0;z<z1;z+=4.6) {
      const i=Math.round((z-z0)/4.6);
      for(let a=(side?u0:v0)+(i%2)*2;a<(side?u1:v1);a+=7.4) {
        const b=Math.min(a+6.7,side?u1:v1);
        if(b-a<1)continue;
        const color=graniteBands[(i*7+Math.round(a/7)+300)%graniteBands.length];
        parts.push(side?block(a,b,v1-.1,v1+1.05,z,z+3.85,color,.18):block(u1-.5,u1+1.05,a,b,z,z+3.85,color,.18));
      }
    }
    return parts;
  }

  // 下階の床・テラスには上階と別の基準面を使う。
  const lowerFort=[
    lowerSolid(-65,33,43,117,-24.5,0,"tan"),
    lowerSolid(-58,32,115,125,-24.5,-3,"wood"),
    lowerSolid(-30,17,124,129,-24.5,-7,"slate"),
    lowerSolid(-13,8,128,133,-24.5,-9,"ink"),
    lowerSolid(-3.8,-2.1,132,134.6,-24.5,-9,"steel"),
    lowerSolid(-19,13,126,141,-24.5,-23,"ash"),
    lowerSolid(-54,65,48,54,-8,0,"slate"),
    ...[-34,21,30].map(u=>lowerSolid(u-2,u+2,140,145,-24.5,-1,"tan")),
    ...stonePanels(-58,30,78,117,-21,-3,true,lowerSolid),
    lowerSolid(-64,31,88,151,-3.6,.9,"deep"),
    lowerSolid(-61,33,87,148,.4,2.6,"ash"),
    ...[-58,-40,-21,-2,17,31].map(u=>lowerBeam([u,149,1],[u,149,10],1.12,"deep")),
    lowerBeam([-60,149,9.6],[32,149,9.6],1.12,"deep"),lowerBeam([32,149,9.6],[32,92,9.6],1.12,"deep"),
    lowerBeam([-60,149,4],[32,149,4],.91,"deep"),
    ...[136,118,101].map(v=>lowerBeam([32,v,1],[32,v,10],1.08,"deep")),
  ];
  const fort=[
    solid(-57,63,-57,51,0,36,"tan"),
    // 大石を載せた南西の屋上広場。
    solid(-63,43,-160,-52,0,1.55,"ash"),
    solid(-52,32,-152,-125,0,2.1,"tan"),
    ...[[3,-94,9,7,4.8],[-19,-107,12,6,6.6],[16,-119,9,7,4.9],[-31,-140,7,8,5.7],
      [-5,-146,13,8,7.9],[27,-136,12,10,6.7],[-33,-78,10,7,4.2]].map(([u,v,w,d,h],i)=>
      solid(u-w/2,u+w/2,v-d/2,v+d/2,.5,h,i%3===0?"wood":"tan",.65)),
    ...[-58,-43,-24,-5,14,34].map(u=>beam([u,-155,0],[u,-155,8],.95,"deep")),
    beam([-59,-155,7.8],[40,-155,7.8],1,"deep"),

    // 北西の上階扉は平らな敷石より奥に納める。
    solid(63,71,-54,-14,-.9,39.5,"tan"),solid(63,71,14,53,-.9,38,"tan"),
    ...stonePanels(67,71,-53,-15,1,34,false),...stonePanels(67,71,15,52,1,34,false),
    solid(60,63,-19,19,0,32,"deep"),
    solid(62,73,-25,-16,0,34,"wood"),solid(62,73,16,25,0,34,"wood"),
    solid(63,73,-28,-25,0,34,"tan"),solid(63,73,25,28,0,34,"tan"),
    solid(61,75,-23,23,31,34.5,"wood"),solid(73,79,-26,26,33.1,35.6,"wood"),
    solid(65,70,-16,16,.1,29.5,"iv"),
    solid(68,71,-13,-1.65,2.5,25.2,"ink"),solid(68,71,1.65,13,2.5,25.2,"ink"),
    solid(68,71,-12,-1.8,18,25.2,"slate"),solid(68,71,1.8,12,18,25.2,"slate"),
    solid(70,72,-1.55,1.55,1.4,27,"iv"),solid(70,72,-13.8,13.8,25.5,28,"iv"),
    solid(67,71,-13,13,28.1,30.4,"wood"),
    ...[-43,-28,24,40].flatMap(v=>[solid(69,73,v-5.8,v+5.8,5,34,"ink"),
      solid(72,74,v-4.65,v+4.65,8,31,v===40?"steel":"slate"),
      solid(73,74.6,v-.65,v+.65,9,31,"deep"),solid(73,74.6,v-4.75,v+4.75,17,18.8,"deep")]),

    // 大きな連窓と片流れ屋根。屋根は南東端へ向けて上がる。
    ...span(10,i=>{
      const u=-54+i*12.25, end=u+12.25, top=roofHeight(end)-4.9;
      return [solid(u,end,49,55,0,top,"slate"),
        ...[.5,9.7,19.3,29.1].map((z,j)=>solid(u+.8,end-.7,53,55.9,z+.7,z+8.15,
          ["slate","steel","steel","ice"][(j+(i%3===0?1:0))%4])),
        solid(u-.8,u+1.15,55.1,57.6,0,top,"deep"),
      ];
    }).flat(),
    ...[2.8,11.3,21.5,31.1].map(z=>solid(-55,70,56,58,z-.58,z+.57,"steel")),
    solid(-56,-52,-55,53,0,48,"slate"),
    ...[-42,-29,-15,-1,13,27,41].map(v=>solid(-57,-53,v-.75,v+.75,0,48,"steel")),
    ...span(23,i=>{
      const u=-66+i*6.45, end=u+7.1, z=roofHeight(u);
      return solid(u,end,-64,61,z-4.1,z-.65,"foam");
    }),
    solid(75,82,-65,62,40,43.7,"foam"),solid(-68,-64,-65,62,49.0,53.2,"foam"),
  ];

  function packColor(hex) {
    const rgb=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }
  function fortPalette(renderer) {
    const palette=[0];
    for(const [name,shades] of Object.entries({
      tan:["#a88c78","#cbb196","#e1c7a8"], ash:["#a29589","#bdb2a6","#d4c8b7"],
      iv:["#baa58e","#d4bea0","#e9d2b4"],wood:["#60483e","#856555","#aa8670"],
      deep:["#303233","#414345","#5c5c58"],slate:["#424b55","#57616b","#666f74"],
      ink:["#212b31","#303f48","#4c626b"],steel:["#576d77","#8b9ea3","#bbc7c5"],
      ice:["#6b8086","#9cafb1","#b7cbcf"],foam:["#565e60","#596164","#5c6566"],
    })){
      const light=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      shades.forEach((shade,i)=>{palette[light-2+i]=packColor(shade);});
    }
    return palette;
  }

  const rockParts=[
    [box(-1.43,.4,1.5,3.9,2.8,2.5,"tan",1),box(.86,-.85,1.99,2.61,2.48,1.8,"ash",.95),
      box(2.52,1.05,1.08,2.2,1.42,1.49,"tea",.68)],
    [box(-1.2,-.24,2.4,3.65,2.85,2.72,"wood",.93),box(.23,.2,3.4,2.77,2.4,1.69,"tan",.79),
      box(1.92,1.14,1.14,1.7,2.32,1.67,"tan",.76)],
    [box(.19,.26,1.22,4.41,2.76,1.89,"tan",1.05),box(.67,.63,2.46,3.49,2,1.26,"wood",.65),
      box(-1.11,-1.4,1.03,2.68,1.02,1.28,"ash",.45)],
  ];
  const outcrops=[[-128,207,7,29,19],[-28,218,9,35,13],[73,261,4,28,12],[173,325,8,40,21],
    [224,488,5,31,27],[442,559,8,41,28],[558,584,7,35,32],[671,490,5,42,24],
    [753,442,9,42,28],[862,404,5,38,26],[953,429,8,25,23],[1059,385,5,39,32],[1017,250,7,24,13],
    [-64,-206,5,24,17],[73,-318,5,23,10],[266,-314,7,31,15],[487,-333,5,24,19],
    [568,-326,4,21,12],[734,-401,7,23,21],[843,-379,5,25,15],[1007,-312,4,18,11]];
  const speck=(a,b)=>Math.abs(Math.sin(a*23.517+b*47.184)*47358.545)%1;
  const stones=rockParts.map((parts,variant)=>({label:`花崗岩の岩塊 ${variant+1}`,parts,at:outcrops.flatMap(([u,v,count,du,dv],group)=>
    span(Math.ceil(count/3),i=>{
      const a=variant*113+group*53+i;
      return [u+(speck(a,1)*2-1)*du,v+(speck(a,2)*2-1)*dv,.60+1.37*speck(a,3),Math.round(speck(a,4)*14)*13];
    }))}));

  const shuttle={label:"山頂の黄色いシャトルバス",at:[[492,229,1.37,heading+89]],parts:[
    ...[-10,9].flatMap(x=>[-4.4,4.4].map(y=>oval(x,y,1.48,1.58,.82,1.52,"deep"))),
    box(-1,0,2.74,13.2,4.5,1.17,"deep",.42),box(-2,0,4.86,11.65,4.3,2.67,"sun",.59),
    box(-2,0,7.35,11.55,4.18,1.23,"gold",.76),box(-2,0,8.1,11.63,3.75,.47,"ash",.36),
    box(11.5,0,4.64,3.2,3.72,1.82,"sun",.47),box(8.96,0,6.73,.66,3.72,1.38,"deep",.24),
    box(9.23,0,6.81,.49,3.37,1.07,"steel",.11),box(14.5,0,3.22,.51,3.82,.48,"deep"),
    ...[-4.2,4.2].flatMap(y=>[
      ...[-10,-6.9,-3.7,-.4,2.9].map(x=>box(x,y,6.42,1.25,.39,1.12,"deep")),
      box(-2.7,y*1.027,4.72,10.5,.25,.22,"deep"),
    ]),
    ...[-2.67,2.67].map(y=>box(14.64,y,4.64,.37,.59,.57,"iv")),
  ]};
  const parkingCars=[[371,-267,"iv","山頂駐車場の白い乗用車"],[429,-294,"slate","山頂駐車場の灰色の乗用車"],
    [468,-253,"red","山頂駐車場の赤い乗用車"]].map(([u,v,paint,label],i)=>({
    label,at:[[u,v,1.17,97+i*3]],parts:[
      ...[-5,5].flatMap(x=>[-3,3].map(y=>oval(x,y,1.25,1.31,.78,1.26,"deep"))),
      box(0,0,2.61,7.7,3.61,1.25,paint,.58),box(-.55,0,4.48,3.65,2.9,1.55,paint,.58),
      box(2.73,0,4.43,.6,2.65,1.35,"deep",.22),box(-3.89,0,4.45,.46,2.62,1.28,"deep",.22),
      ...[-2.85,2.85].flatMap(y=>[-2.54,.57].map(x=>box(x,y,4.69,1.2,.36,1.02,"slate"))),
      ...[-2.45,2.45].map(y=>box(7.16,y,2.78,.43,.64,.5,"foam")),
    ],
  }));

  function createColoradoRail({box,rod,oval,field,terrainZ}) {
    const start=[315,419,-22], stop=[544,504,-22], fork=[218,383,-30];
    const upperWalk=[520,455,-15];
    const approach=[[-226,233,-111],[-52,281,-59],fork];
    const length=Math.hypot(stop[0]-start[0],stop[1]-start[1]);
    const ux=(stop[0]-start[0])/length, uy=(stop[1]-start[1])/length;
    const sides=[-1,1], trackOffset=20, gauge=5.3, size=2.64;
    const railProps=[];
    const between=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
    const station=(along,cross,z=-22)=>[
      start[0]+ux*along-uy*cross,start[1]+uy*along+ux*cross,z,
    ];

    function heading(a,b) {
      const [[x,y],[ex,ey]]=[a,b].map(field);
      return Math.atan2(ey-y,ex-x)*180/Math.PI;
    }

    function brush(base) {
      return {
        b:(x,y,z,rx,ry,rz,color,round=0)=>box(x/size,y/size,(z-base)/size,rx/size,ry/size,rz/size,color,round/size),
        l:(x,y,z,ex,ey,ez,r,color)=>rod(x/size,y/size,(z-base)/size,ex/size,ey/size,(ez-base)/size,r/size,color),
        e:(x,y,z,rx,ry,rz,color)=>oval(x/size,y/size,(z-base)/size,rx/size,ry/size,rz/size,color),
      };
    }

    function add(label,center,yaw,base,parts,surface=false) {
      const [u,v]=center;
      railProps.push({label,parts,surface,at:[[u,v,size,yaw,undefined,1,base-terrainZ(u,v)]]});
    }

    function spans(points,limit,draw) {
      let index=0;
      for(let i=1;i<points.length;i++) {
        const a=points[i-1], b=points[i];
        const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/limit);
        for(let j=0;j<count;j++) draw(between(a,b,j/count),between(a,b,(j+1)/count),++index);
      }
    }

    function track(label,points) {
      spans(points,45,(a,b,index)=>{
        const center=between(a,b,.5), span=Math.hypot(b[0]-a[0],b[1]-a[1]), half=span/2;
        const grade=x=>a[2]+(b[2]-a[2])*(x/span+.5);
        const base=Math.min(a[2],b[2])-2.5, {b:rect,l}=brush(base);
        const sleepers=Math.max(1,Math.round(span/5.5)), teeth=Math.max(1,Math.round(span/4.5));
        const parts=[];
        for(let i=0;i<sleepers;i++) {
          const x=((i+.5)/sleepers-.5)*span;
          parts.push(rect(x,0,grade(x)-2.04,1.34,8.0,.72,i%4===2?"slate":"deep"));
        }
        for(const y of [-gauge,gauge]) {
          parts.push(l(-half-.2,y,a[2]-.38,half+.2,y,b[2]-.38,1.41,"slate"));
        }
        parts.push(l(-half-.2,0,a[2]-.45,half+.2,0,b[2]-.45,1.36,"deep"));
        for(let i=0;i<teeth;i++) {
          const x=((i+.5)/teeth-.5)*span;
          parts.push(rect(x,0,grade(x)+.72,1.34,.91,.74,i%3===1?"steel":"ash"));
        }
        add(`${label} ${index}`,center,heading(a,b),base,parts,true);
      });
    }

    track("南から登るストループ式ラック線",approach);
    for(const side of sides) {
      const name=side>0?"谷側":"山側";
      const entry=station(0,0), branch=[fork];
      for(const t of [.25,.5,.75,1]) {
        const p=between(fork,entry,t), spread=side*trackOffset*t*t*(3-2*t);
        branch.push([p[0]-uy*spread,p[1]+ux*spread,p[2]]);
      }
      track(`${name}の分岐線`,branch);
      track(`${name}ホームの走行レールとラック`,[station(0,side*trackOffset),station(length,side*trackOffset)]);

      const end=station(length-.85,side*trackOffset), grade=-24.5, {b,l}=brush(grade);
      const bumper=[
        b(.7,0,grade+.75,4.65,7.35,.95,"wood",.3),
        b(-.55,0,grade+5.7,1.20,8.1,1.25,"tea",.25),
        b(-1.55,0,grade+6.08,.75,6.6,.67,"sun",.1),
        ...sides.flatMap(s=>[
          l(-.4,s*5.4,grade+6.1,4,s*5.4,grade+.55,1.25,"deep"),
          b(-.25,s*5.8,grade+2.9,1.3,1.0,2.75,"slate",.2),
        ]),
      ];
      add(`${name}の低い車止め`,end,heading(start,stop),grade,bumper);
    }

    function deck(label,points,halfWidth,edge="plain") {
      const handrail=edge==="guarded";
      const joinsOverlook=points.at(-1)===upperWalk;
      const lengthOfRun=points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
      let used=0;
      spans(points,39,(a,b,i)=>{
        const center=between(a,b,.5), span=Math.hypot(b[0]-a[0],b[1]-a[1]), half=span/2;
        const grade=x=>a[2]+(b[2]-a[2])*(x/span+.5);
        const nx=-(b[1]-a[1])/span, ny=(b[0]-a[0])/span;
        const feet=sides.map(s=>{
          const y=s*(halfWidth-2.15);
          return [y,terrainZ(center[0]+nx*y,center[1]+ny*y)];
        });
        const base=Math.min(a[2]-3.16,b[2]-3.16,...feet.map(p=>p[1]-.7));
        const {b:rect,l}=brush(base), parts=[];
        const boards=Math.ceil(span/4.35);
        for(let j=0;j<boards;j++) {
          const x=((j+.5)/boards-.5)*span;
          const nearJoin=joinsOverlook && lengthOfRun-used-half-x<9;
          const color=edge==="stone" ? (j%4===1?"ash":"tan") : nearJoin ? (j%2?"tan":"tea") :
            ["wood","tea","wood","tan","wood"][(j+i*2)%5];
          parts.push(rect(x,0,grade(x)-1.38,span/boards*.53,halfWidth,1.53,color));
        }
        if(edge==="yellow") for(const side of sides)
          parts.push(rect(0,side*(halfWidth-1.76),grade(0)-.28,half+.48,2.16,1.02,"gold"));
        for(const [y,ground] of feet) {
          const beam=grade(0)-2.6, height=beam-ground;
          if(height>1.3) {
            parts.push(rect(0,y,ground+height/2,2.3,1.72,height/2+.38,"tan",.14));
            if(height>6) parts.push(rect(0,y,ground+.65,3.2,2.47,1.04,"ash",.18));
          }
        }
        for(const side of sides) {
          const y=side*(halfWidth-1.1);
          parts.push(l(-half,y,a[2]-1.85,half,y,b[2]-1.85,1.59,"tea"));
          if(!handrail) continue;
          const left=-half+Math.max(0,5.4-used);
          const right=half-Math.max(0,5.4-(lengthOfRun-used-span));
          if(right-left<3) continue;
          parts.push(l(left,y,grade(left)+7.75,right,y,grade(right)+7.75,1.50,"deep"));
          parts.push(l(left,y,grade(left)+3.58,right,y,grade(right)+3.58,1.19,"slate"));
          for(const ratio of [.14,.59,.93]) {
            const x=left+(right-left)*ratio, z=grade(x);
            parts.push(l(x,y,z-1.12,x,y,z+8.55,1.55,"deep"));
          }
        }
        add(`${label} ${i}`,center,heading(a,b),base,parts,true);
        used+=span;
      });
    }

    deck("二線間の黄色い縁がある乗降ホーム",[station(7,0,-16),station(length+13,0,-16)],11,"yellow");
    const apron=station(length+13,-28,-16), outerWalk=station(length+13,25,-16);
    deck("車止めの先を回る連絡デッキ",[outerWalk,apron],8,"guarded");
    deck("北展望台へ分かれる連絡デッキ",[apron,[558,471,-15.7],upperWalk],7,"guarded");
    deck("下階玄関の石敷き踊り場",[[-3,133,-24.5],[-1,157,-25]],7,"stone");
    deck("鉄道と下階玄関を結ぶ板道",[[-1,157,-25],[4,213,-25],[136,247,-25],[218,267,-24],
      [241,302,-22],[355,361,-20],[438,403,-19],upperWalk],7,"guarded");

    const gate=station(length+1.6,0,-16), {b:gateBox,l:gateRod}=brush(-19);
    add("乗降口の案内と開いた柵",gate,heading(start,stop),-19,[
      ...sides.flatMap(s=>[
        gateRod(0,s*8.6,-16,0,s*8.6,-5.6,1.03,"deep"),
        gateRod(0,s*5.95,-16,0,s*5.95,-7.5,.83,"slate"),
        gateRod(0,s*6,-7.2,0,s*8.6,-7.2,.75,"deep"),
      ]),
      gateBox(.15,8.53,-7.19,.54,1.88,1.99,"sun",.08),
    ]);

    const trainBase=-24.5, railsOnTrain=2.5;
    const {b,l,e}=brush(0), yaw=heading(start,stop), carHalf=42.7;
    const carCenter=[length*.46-carHalf-1.5,length*.46+carHalf+1.5];
    for(const end of sides) {
      const parts=[
        b(0,0,5.98,carHalf-.35,6.83,1.52,"deep",.52),
        b(0,0,12.70,carHalf-.54,8.24,5.68,"red",1.23),
        b(-end*.88,0,8.82,carHalf-.12,8.13,2.61,"red",.74),
        b(-end*.72,0,18.42,carHalf-.37,8.36,1.41,"red",.57),
        b(-end*.94,0,20.32,carHalf-1.24,6.82,1.70,"ash",1.12),
        b(-end*1.66,0,21.59,carHalf-2.2,5.79,.69,"steel",.37),
        b(-end*7.12,0,22.94,17.12,5.10,1.35,"steel",.59),
        b(end*21.9,0,22.08,3.94,3.20,.88,"steel",.51),
      ];
      for(const wheelX of [-24.8,-17.6,17.6,24.8]) {
        for(const side of sides) parts.push(e(wheelX,side*gauge,railsOnTrain+1.75,2.67,2.20,2.66,"ink"));
      }
      for(const x of [-21.2,21.2]) {
        parts.push(b(x,0,4.3,5.4,3.96,1.18,"slate",.52));
        parts.push(e(x,0,3.4,2.1,1.31,1.65,"deep"));
      }
      for(const s of sides) {
        parts.push(b(-end*.5,s*8.10,10.56,41.72,.44,.57,"iv"));
        parts.push(b(-end*4.0,s*8.12,15.20,34.62,.65,2.11,"ink",.22));
        for(const x of [-28.8,-19.4,-9.7,0,9.7,19.4,28.8]) {
          const color=(Math.round(x/9.7)+4)%3===1?"slate":"deep";
          parts.push(b(x-end*3.1,s*8.15,15.48,3.69,.54,2.36,color,.30));
        }
        for(const x of [-end*35.75,end*34.28]) {
          parts.push(b(x,s*7.66,13.03,3.62,.73,4.87,"deep",.30));
          parts.push(b(x,s*8.0,13.13,3.07,.53,4.46,"red",.22));
          parts.push(b(x,s*8.24,15.31,2.48,.67,2.12,"steel",.25));
          parts.push(b(x+.34,s*8.16,8.32,2.97,.66,.62,"ash"));
        }
        for(const x of [-21.2,21.2]) parts.push(b(x,s*6.34,6.76,4.22,1.13,.61,"deep"));
      }
      parts.push(
        b(end*42.2,0,10.02,.77,6.44,3.48,"red",.4),
        b(end*41.8,0,15.72,.94,6.39,3.02,"deep",.3),
        b(end*42.29,0,16.10,.55,5.15,2.37,"steel",.27),
        b(end*42.53,0,15.55,.51,.68,2.45,"deep"),
        b(end*43.08,0,6.51,.92,6.08,1.1,"slate",.33),
        b(end*43.27,0,6.17,.91,1.39,.75,"deep"),
        b(end*41.62,0,20.31,.63,1.82,.82,"ash",.11),
      );
      for(const side of sides) parts.push(
        b(end*42.61,side*4.72,10.56,.83,1.39,.85,"deep",.16),
        b(end*42.66,side*4.72,10.56,.73,.89,.55,"foam",.08),
      );
      add(end>0?"スイス製赤い連接車の山頂側":"スイス製赤い連接車の山麓側",
        station(carCenter[(end+1)/2],trackOffset),yaw,trainBase,parts);
    }
    add("連接車の蛇腹と連結器",station(length*.46,trackOffset),yaw,trainBase,[
      b(0,0,12.49,2.4,5.69,5.13,"deep",.51),
      b(0,0,5.88,2.46,1.05,.83,"slate",.23),
      b(0,0,18.38,1.56,5.56,.81,"slate",.22),
    ]);
    return railProps;
  }

  function createColoradoSummitProps({box,rod,oval,field,terrainZ}) {
    const props=[];
    const blend=(a,b,t)=>a+(b-a)*t;
    const deckSize=1.62;
    const skin=3.05;
    const railHeight=6.15;
    let serial=0;

    function orientation(du,dv) {
      const [x,y]=field([0,0]), [a,b]=field([du,dv]);
      return Math.atan2(b-y,a-x)*180/Math.PI;
    }

    function add(label,parts,u,v,base,size,angle,surface=false) {
      props.push({label,parts,surface,at:[[u,v,size,angle,null,1,base-terrainZ(u,v)]]});
    }

    function deckPost(label,u,v,top) {
      const z=terrainZ(u,v), h=top-z;
      if(h<.8) return;
      const size=1.25, cut=Math.min(h*.64,4.65), cap=h/size;
      add(`${label}の支持脚 ${++serial}`,[
        box(0,0,.53,2.24,1.9,.65,"tan",.25),
        box(0,0,cut/(2*size),1.45,1.26,cut/(2*size)+.2,"ash",.19),
        box(0,0,(cut+h)/(2*size),.66,.64,(h-cut)/(2*size)+.15,"deep"),
        box(0,0,cap-.28,1.39,1.15,.38,"slate"),
      ],u,v,z,size,orientation(1,0));
    }

    function join(label,a,size=deckSize) {
      const [u,v,z,width]=a, half=width/(2*size);
      add(`${label}の継ぎ目 ${++serial}`,[
        oval(0,0,skin/(2*size),half,half,skin/(2*size),"iv"),
      ],u,v,z-skin,size,orientation(1,0),true);
    }

    // 床板の継ぎ目は狭くし、高さは両端を補間する。
    function walkway(label,points,{startGap=0,endGap=0,initialTone="iv",cap=false}={}) {
      for(let i=0;i<points.length-1;i++) {
        const [u0,v0,z0,w0]=points[i], [u1,v1,z1,w1]=points[i+1];
        const du=u1-u0,dv=v1-v0,len=Math.hypot(du,dv);
        const angle=orientation(du,dv), count=Math.ceil(len/32), run=len/count;
        const outer=t=>blend(w0,w1,t)/2;
        const ground=t=>blend(z0,z1,t);
        for(let j=0;j<count;j++) {
          const first=j/count,last=(j+1)/count,middle=(first+last)/2;
          const u=blend(u0,u1,middle),v=blend(v0,v1,middle);
          const base=Math.min(ground(first),ground(last))-skin;
          const half=run/(2*deckSize), parts=[];
          const x=t=>(t-middle)*len/deckSize;
          const y=t=>outer(t)/deckSize;
          const z=t=>(ground(t)-base)/deckSize;
          const plates=Math.ceil(run/5.4);
          for(let k=0;k<plates;k++) {
            const t=blend(first,last,(k+.5)/plates), span=run/(2*plates*deckSize);
            const color=i===0&&j===0?initialTone:(k+j+i)%6===2?"tan":"iv";
            parts.push(box(x(t),0,z(t)-skin/(2*deckSize),span+.40,y(t)+.09,skin/(2*deckSize),color,.06));
          }

          const railStart=Math.max(first,i===0?startGap/len:0);
          const railEnd=Math.min(last,i===points.length-2?1-endGap/len:1);
          if(railEnd>railStart) {
            for(const side of [-1,1]) {
              const shoulder=t=>side*(y(t)+.14);
              for(const [delta,r,material] of [[.86,.25,"slate"],[railHeight,.48,"deep"]]) {
                parts.push(rod(x(railStart),shoulder(railStart),z(railStart)+delta/deckSize,
                  x(railEnd),shoulder(railEnd),z(railEnd)+delta/deckSize,r,material));
              }
              const bays=Math.max(1,Math.round((railEnd-railStart)*len/9.1));
              for(let k=0;k<=bays;k++) {
                const t=blend(railStart,railEnd,k/bays), dy=shoulder(t);
                parts.push(rod(x(t),dy,z(t)-.2,x(t),dy,z(t)+railHeight/deckSize,.43,"deep"));
              }
            }
          }
          if(cap&&i===points.length-2&&j===count-1) {
            for(const [delta,r] of [[.86,.25],[railHeight,.48]]) {
              parts.push(rod(half,-y(last),z(last)+delta/deckSize,
                half,y(last),z(last)+delta/deckSize,r,"deep"));
            }
            parts.push(rod(half,0,z(last)-.2,half,0,z(last)+railHeight/deckSize,.53,"deep"));
          }
          for(const side of [-1,1]) {
            const sill=Math.max(0,z(middle)-skin/deckSize-.43), dy=side*(y(middle)-1.26);
            parts.push(box(0,dy,sill,half+.48,.73,.56,"deep"));
            const offset=side*(outer(middle)-2.1);
            deckPost(label,u-dv/len*offset,v+du/len*offset,ground(middle)-skin+.24);
          }
          add(`${label} ${++serial}`,parts,u,v,base,deckSize,angle,true);
        }
        if(i<points.length-2) join(label,points[i+1]);
      }
    }

    // 森林局の配置図の三方向を残す。鉄道側は幅14でホームの進入路を受ける。
    const northRail=[[520,455,-15,14],[544,443,-13.829,20],[602,414,-11,24],[655,368,-6,22],
      [668,356,-4.4,20],[679,351,-3,22]];
    const northPlaza=[[632,312,terrainZ(632,312),15],[650,332,-2.5,19],[664,343,-3,21],[679,351,-3,22]];
    walkway("鉄道と北展望台を結ぶ高架歩道",northRail,{startGap:5.5,endGap:11,initialTone:"tan"});
    join("ホームと北展望台の分岐",northRail[0]);
    walkway("山頂広場から北展望台への歩道",northPlaza,{startGap:3.1,endGap:12});
    join("北展望台の手前の踊り場",[679,351,-3,24]);
    walkway("北展望台のせり出した展望床",[[679,351,-3,24],[689,356,-3,36],[700,363,-3,30]],{startGap:4,cap:true});

    // 北端の展望床では鋼の桁と斜材を見せる。
    const braceU=693.5, braceV=358.5, braceRun=Math.hypot(11,7), braceSize=1.3;
    const groundByBrace=(x,y)=>terrainZ(braceU+(11*x-7*y)*braceSize/braceRun,braceV+(7*x+11*y)*braceSize/braceRun);
    const lattice=[-9.7,9.7].map(y=>[y,groundByBrace(-4.4,y),groundByBrace(4.4,y)]);
    const braceBase=Math.min(...lattice.flatMap(row=>row.slice(1)));
    const beam=(-3-skin+.32-braceBase)/braceSize;
    if(beam>1.4) add("北展望台を支える斜材",lattice.flatMap(([y,left,right])=>[
      rod(-4.4,y,Math.min(beam,(left-braceBase+1.45)/braceSize),4.4,y,beam,.51,"deep"),
      rod(-4.4,y,beam,4.4,y,Math.min(beam,(right-braceBase+1.45)/braceSize),.51,"deep"),
    ]),braceU,braceV,braceBase,braceSize,orientation(11,7));

    walkway("南西の中央展望台",[[650,-258,terrainZ(650,-258),14],[638,-273,.25,23],[624,-292,.25,24]],{startGap:4,cap:true});
    walkway("南西の西展望台",[[998,-231,terrainZ(998,-231),14],[1018,-239,-3.7,22],[1032,-254,-5.8,25]],{startGap:4,cap:true});

    function oldWall(a,b,salt) {
      const du=b[0]-a[0],dv=b[1]-a[1], length=Math.hypot(du,dv), size=1.32;
      const u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,angle=orientation(du,dv);
      const base=Math.min(-10,terrainZ(u,v),terrainZ(...a),terrainZ(...b));
      const ht=(6-base)/size, half=length/(2*size), tone=["tan","tea","clay","ash"];
      const parts=[box(0,0,ht*.49,half+.71,2.35,ht*.49,"tea",.15)];
      const tiles=Math.ceil(length/5.7);
      for(let i=0;i<tiles;i++) {
        const x=blend(-half,half,(i+.5)/tiles), crown=ht+(i%3)*.61-(i%4===0?.71:0);
        parts.push(box(x,(i%3-1)*.32,crown,half/tiles+.21,2.64,.87,tone[(i+salt)%4],.33));
        for(const side of [-1,1]) for(let k=1;k<=3;k++) {
          const z=k*(ht-.7)/4+(i%2)*.35;
          parts.push(box(x+(k%2-.5)*.53,side*2.30,z,half/tiles+.18,.63,.77+(i+k)%3*.2,
            tone[(i*3+k+salt+(side>0?1:0))%4],.22));
        }
      }
      if(length>41) for(const x of [-half*.53,half*.43]) {
        parts.push(box(x,0,ht*.39,1.45,3.2,ht*.23,"void",.04));
        parts.push(box(x,0,ht*.64,2.23,2.82,.59,"ash",.10));
      }
      add(`旧サミットハウスの花崗岩壁 ${salt+1}`,parts,u,v,base,size,angle);
    }
    oldWall([237,289],[277,289],0);
    oldWall([277,289],[277,247],1);

    // 円形の石舗装と、低い基準点・背の高い標板。
    const diskSize=1.55;
    const marker=[
      oval(0,0,.69,17.5,17.5,.76,"ash"),
      oval(0,0,1.01,16.73,16.73,.66,"tan"),
      oval(0,2.14,1.13,6.61,6.61,.58,"ash"),
      oval(-.9,2.22,1.78,5.38,4.68,1.38,"tea"),
      oval(1.37,3.01,1.69,3.65,4.65,1.20,"clay"),
      oval(.86,2.28,2.48,1.31,1.13,.42,"gold"),
    ];
    for(let i=0;i<15;i++) {
      const a=i*Math.PI*2/15, ca=Math.cos(a),sa=Math.sin(a);
      marker.push(rod(ca*7.06,sa*7.06+1.35,1.40,ca*16.30,sa*16.30,1.40,.30,"tea"));
    }
    for(let i=0;i<7;i++) {
      const z=1.71+i*2.04, w=5.92-i*.26;
      marker.push(box(-i*.25,-9.1,z,w,.81,1.17,"ink",.08));
    }
    for(const [x,z,w] of [[-1.04,12.36,3.20],[-1.74,10.27,2.58],[-1.59,8.24,3.01],[-1.39,6.67,3.43]]) {
      marker.push(box(x,-8.19,z,w,.25,.35,"iv",.02));
    }
    add("山頂標の黒い標板と円形石敷き",marker,671,-329,0,diskSize,orientation(1,0));

    // 写真で見える細い屋根縁、石目地、短い金属庇とサービス入口。
    const labSize=1.46, labBase=-3.5, plinth=-labBase/labSize;
    const labBox=(x,y,z,...size)=>box(x,y,z+plinth,...size);
    const lab=[
      box(0,0,plinth/2,14.25,28.95,plinth/2,"tea",.1),
      labBox(0,0,.64,14.25,28.95,.64,"ash",.11),
      labBox(0,0,4.69,14.1,28.9,4.69,"tan",.16),
      labBox(0,0,9.33,14.48,29.4,.63,"slate",.12),
      labBox(0,-1.33,9.92,13.8,27.68,.34,"deep"),
      labBox(-5.4,-11.1,10.31,5.16,9.7,.76,"ash"),
      labBox(-4.85,-12.1,11.10,2.02,2.54,.46,"slate"),
      labBox(0,28.97,3.3,2.14,.66,3.3,"deep"),
      labBox(-.25,29.66,3.40,1.63,.38,2.99,"slate"),
      labBox(.92,30.0,3.55,.29,.24,.38,"iv"),
      labBox(0,29.80,.30,2.68,1.49,.31,"ash"),
      labBox(0,29.77,6.8,3.19,1.50,.55,"deep"),
      labBox(-7.9,28.95,4.1,3.20,.59,1.87,"ash"),
      labBox(7.95,28.95,4.1,3.58,.59,1.87,"ash"),
      ...[-7.9,7.95].flatMap(x=>[
        labBox(x,29.49,4.13,2.84,.52,1.5,"deep"),
        labBox(x,30.03,4.1,2.66,.39,1.27,"steel"),
        labBox(x,30.39,4.10,.32,.28,1.3,"slate"),
        labBox(x,29.81,6.27,3.56,1.52,.48,"deep"),
      ]),
    ];
    for(const [x,z] of [[-8.5,7.8],[7.2,7.73],[10.9,7.73]]) {
      lab.push(labBox(x,29.03,z,1.29,.61,.83,"deep"),labBox(x,29.53,z,1.23,.19,.25,"slate"));
    }
    for(let row=0;row<4;row++) for(let i=0;i<13;i++) {
      const y=-26.2+i*4.02+(row%2)*.97;
      lab.push(labBox(-14.06,y,1.81+row*1.79,.43,1.69,.61,(i+row)%5===2?"ash":"tan",.12));
    }
    for(const y of [5.2,14.1,22.05]) {
      lab.push(labBox(-14.18,y,4.21,.57,1.57,1.3,"ash"),labBox(-14.79,y,4.21,.37,1.23,1.02,"deep"),
        labBox(-14.96,y,6.06,.69,1.87,.39,"slate"));
    }
    add("高地研究棟の陸屋根とサービス側の入口",lab,84.1,-242,labBase,labSize,orientation(0,-1));
    return props;
  }

  const sources=[
    ["コロラドスプリングス市・山頂施設と玄関の平面図","https://coloradosprings.gov/system/files/inline-images/floor_plans_for_press.pdf"],
    ["GWWO Architects・上階玄関の写真","https://apos-gwwo-prod.s3.us-east-1.amazonaws.com/attachments/clgm8pzbb3t52d9uojdah828m-pikes-peak-summit-visitor-center-arrival-view.full.jpg"],
    ["GWWO Architects・山頂北東側からの航空写真","https://apos-gwwo-prod.s3.us-east-1.amazonaws.com/attachments/clgm8pzj740p7e0uo3kcqmx78-pikes-peak-summit-visitor-center-drone-to-mt-rosa.max.jpg"],
    ["RTA Architects・鉄道側に開く下階玄関","https://rtaarchitects.com/images/portfolio/projects/community/summit-railway-entry.jpg"],
    ["米国森林局・乗降ホームと北展望台の配置図","https://www.agendasuite.org/iip/elpaso/file/getfile/44390#page=22"],
    ["登山鉄道運営者・山頂駅と車両の写真","https://www.cograilway.com/gallery/"],
    ["Permatrak・完成した展望歩道","https://www.permatrak.com/news-events/permatrak-boardwalk-highlights-grand-opening-of-pikes-peak-summit-complex"],
    ["コロラドスプリングス市・山頂標の写真","https://coloradosprings.gov/system/files/2023-08/ppam_2023_parks_board_presentation.pdf#page=27"],
    ["米国地質調査所・地形の標高","https://www.usgs.gov/the-national-map-data-delivery/gis-data-download"],
    ["Bob Burch・7月の東斜面と登山鉄道（写真）","https://commons.wikimedia.org/wiki/File:Pikes_Peak_Cog_Railroad_near_the_Summit.jpg"],
    ["Colorado Public Radio・7月の山頂広場と板歩道（写真）","https://www.cpr.org/2025/07/31/pikes-peak-shuttle-service-what-to-know/"],
  ];

  registerRegionalField({
    country:"usa",id:8,key:"colorado",place:"コロラド州",name:"パイクス・ピーク山頂",
    site:"コロラドスプリングスの西、パイクス・ピーク山頂の展望路",
    landmark:"パイクス・ピーク山頂ビジターセンターの上階玄関",
    description:"薄い片流れ屋根とガラスの広間があるビジターセンターから、上階玄関を抜けて山頂の広場へ。赤褐色の花崗岩が広がる東斜面の下段には赤い登山列車が停まり、手すり付きの歩道が北展望台と下階の玄関へ続く。南西側は緩やかな岩礫の肩で、園路をたどると黒い山頂標がある。広場内の高架歩道は進軍面に合わせて平らな舗装路にし、展望路と駅までの距離や斜面の高さを一画面に縮めた。",
    sources,terrain,fort,fortScale,props:[...stones,shuttle,...parkingCars],
    build(art,{renderer,model,sceneryFrame}) {
      const ground=buildTerrain(renderer,art.camera);
      const terrainZ=ground.elevation;
      let offset=0;
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>terrainZ(u,v)+offset},sceneryFrame,colors.sky,art.camera.pitch);
      const helpers={box,rod,oval,field,terrainZ};
      const components=[...this.props,...createColoradoRail(helpers),...createColoradoSummitProps(helpers)];
      for(const {label,parts,at,surface} of components) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle,motion,stretch,zOffset=0] of at) {
          offset=zOffset;
          scenery.place(label,u,v,size,angle,motion,stretch);
        }
      }
      offset=0;
      const palette=fortPalette(renderer);
      const buildings=[[lowerFort,lowerBase],[fort,0]].map(([parts,z])=>{
        const volume=renderer.sculpt(parts.join(";"),1,1,fortBounds);
        const canvas=document.createElement("canvas");
        renderer.drawStack(canvas,{...volume,pixelColors:palette},art.camera.heading);
        return {canvas,z,volume};
      });
      const [a,b]=field([fortU,0]), [baseX,baseY]=field([gate,0]);
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale;
          for(const {canvas,z,volume} of buildings) ctx.drawImage(canvas,
            Math.round(x+(a-baseX)*scale-volume.frameHalf*size),Math.round(y+((b-baseY)*pitch-z)*scale-volume.floor*size),
            Math.round(canvas.width*size),Math.round(canvas.height*size));
        },
      };
    },
  });
})();
