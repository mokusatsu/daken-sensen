"use strict";

(() => {
  const heading = 309;
  const colors = {
    red:["#723e35","#a15c49","#c47b5d"], clay:["#8e5341","#b87354","#db966f"],
    berry:["#68453c","#905b49","#b67b62"], apr:["#955e45","#bb835e","#dba582"],
    ink:["#192529","#2e3b3d","#455253"], deep:["#233339","#354e51","#5c7270"],
    sea:["#38565a","#5f8182","#83a0a0"], sky:["#577276","#789599","#a2b7bc"],
    slate:["#373e42","#51595b","#697377"], ash:["#626862","#848a81","#a7aaa1"],
    steel:["#4b5754","#73827d","#a0aaa4"], foam:["#7f847b","#a7aaa0","#c8cbbf"],
    iv:["#a49175","#c4b696","#e2d2b1"], tan:["#7d6d55","#a6987d","#c2b89e"],
    wood:["#555043","#796c54","#9f9170"], moss:["#515c3c","#66784a","#879760"],
    lime:["#618058","#7b945f","#9ba974"], tea:["#465c48","#617755","#7d8e65"],
    sun:["#b48739","#d1ad58","#ead083"], gold:["#7b4834","#a36645","#bd805b"],
  };
  const n = value => Number(value.toFixed(3));

  // The recipe's +y face looks south across the square.
  function workshop(originU,originV,unit) {
    const parts=[];
    const point=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit].map(n);
    const span=(...values)=>values.map(value=>n(value/unit));
    function block(u0,u1,v0,v1,z0,z1,mat,round=0) {
      parts.push(`b ${point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2).join(" ")} ${span((v1-v0)/2,(u1-u0)/2,(z1-z0)/2,round).join(" ")} ${mat}`);
    }
    function bar(a,b,r,mat) {
      parts.push(`l ${point(...a).join(" ")} ${point(...b).join(" ")} ${span(r)[0]} ${mat}`);
    }
    function oval(u,v,z,ru,rv,rz,mat) {
      parts.push(`e ${point(u,v,z).join(" ")} ${span(rv,ru,rz).join(" ")} ${mat}`);
    }
    function cylinder(u,v,z,radius,height,mat) {
      parts.push(`t ${point(u,v,z).join(" ")} ${span(height,radius,radius).join(" ")} 1 ${mat}`);
    }
    function hoop(u,v,z,radius,tube,plane,mat) {
      parts.push(`r ${point(u,v,z).join(" ")} ${span(radius,tube).join(" ")} ${plane} ${mat}`);
    }
    function gable(u0,u1,v0,v1,eave,rise,walls,roof) {
      const half=(v1-v0)/2, reach=half*unit/rise;
      for(let z=0;z<rise;z+=unit) {
        const inset=half*z/rise;
        block(u0,u1,v0+inset,v1-inset,eave+z-.65,eave+z+unit,walls);
      }
      for(let z=0;z<rise;z+=unit) {
        const inset=half*z/rise;
        block(u0-1.6,u1+1.25,v0+inset-reach*.58-1.55,v0+inset+reach*.66,
          eave+z-.3,eave+z+unit+1.05,roof);
        block(u0-1.6,u1+1.25,v1-inset-reach*.66,v1-inset+reach*.58+1.55,
          eave+z-.3,eave+z+unit+1.05,roof);
      }
      block(u0-1.3,u1+1.4,(v0+v1)/2-1.9,(v0+v1)/2+1.9,eave+rise-1.3,eave+rise+1.9,roof);
    }
    function sash(axis,face,along,bottom,width,height,corner=0,glass="sea") {
      const band=(lo,hi,start,end,inner,outer,mat)=>axis==="u"
        ? block(face+inner,face+outer,along+lo,along+hi,start,end,mat)
        : block(along+lo,along+hi,face+inner,face+outer,start,end,mat);
      for(let z=-1.6;z<height;z+=Math.max(unit*.8,1.2)) {
        const arc=corner?Math.max(0,z-height+corner):0;
        const half=width/2*(corner?Math.sqrt(Math.max(.17,1-(arc/corner)**2)):1);
        const top=z+Math.max(unit*.84,1.35);
        band(-half-1.6,half+1.6,bottom+z,bottom+top,-2.6,1.85,"iv");
        if(z>=0) band(-half,half,bottom+z,bottom+top,-2.45,3.06,glass);
      }
      const spring=height-corner;
      band(-.7,.7,bottom+.9,bottom+height-2.3,2.15,3.16,"ash");
      if(width>=12) band(-width*.48,width*.48,bottom+spring*.53-.67,bottom+spring*.53+.67,2.29,3.25,"ash");
    }
    return {parts,block,bar,oval,cylinder,hoop,gable,sash};
  }

  function energyBuilding() {
    const u=8, unit=1.44, bounds={radius:112,height:62};
    const {parts,block,bar,oval,cylinder,hoop,gable,sash}=workshop(u,0,unit);

    // The taller hall stands between the lower brick wings.
    block(-51,61.4,-68,68,0,51.4,"red");
    block(49,62.4,-11.15,11.15,0,15.8,"void");
    block(45,48.5,-11,11,0,16.1,"ink");
    block(-47,61,-68,68,48.6,52.6,"berry");
    block(-48,62.3,-69.4,69.4,51,53,"apr");
    gable(-49,58.5,-66,66,52.4,14.7,"clay","slate");
    for(let rise=0;rise<14.75;rise+=unit) {
      const width=Math.max(1,62*(1-rise/14.85));
      block(57.6,62.4,-width,width,52+rise,52+rise+unit,"clay");
    }

    block(-24,59,-145,-68,0,35,"red");
    block(-24,59,-145,-68,33,36,"berry");
    block(-24.6,60.2,-145.8,-68,35,37.7,"apr");
    block(-21,55,-143,-71,36.8,38.7,"slate");
    block(-43,58.4,68,151,0,40,"red");
    block(-43,59,68,152,37.7,40.6,"berry");
    block(-43.6,59.7,68,152.8,40.2,42.4,"apr");
    block(-39,55,70,149,42.3,44.2,"slate");

    for(const v of [-62,-44,-25,-8,9,26,44,62]) {
      block(60.2,63.2,v-1.25,v+1.25,19,50.2,"clay");
    }
    for(const v of [-53,-35,-17,1,19,37,54]) sash("u",61.4,v,20.3,10.4,14,0,"sky");
    for(const v of [-24,0,24]) sash("u",61.35,v,38.7,13.6,9.3,0,"sea");
    block(60.6,64.5,-70.3,70.3,49.7,51.35,"iv");
    bar([61.9,-65,52.4],[61.9,0,67.1],1.12,"apr");
    bar([61.9,0,67.1],[61.9,65,52.4],1.12,"apr");
    oval(61.9,0,59.6,1.06,4.9,4.9,"iv");
    oval(63.25,0,59.6,1.12,3.5,3.55,"deep");

    for(const v of [-132,-111,-89]) sash("u",58.7,v,12.3,11.9,19.8,1.5,"sea");
    for(const v of [80,99,121,140]) sash("u",58.5,v,10.5,10.9,20.7,5.5,"sea");
    for(const u of [-28,-8,13,35]) sash("v",150.8,u,11.2,11.4,20.3,5.7,"sea");
    for(const [u0,u1,v0,v1] of [[-47,58,149.7,152.3],[-24,57,-146,-143],[-50,55,67.8,70.2]]) {
      for(const z of [4,8.1,23.3,37]) {
        block(u0,u1,v0,v1,z,z+.84,z===4?"apr":"berry");
      }
    }
    for(let row=0,z=23;z<49;row++,z+=3.6) {
      for(let v=-63+(row%2)*5.2,i=0;v<63;v+=8.5,i++) {
        if((i*7+row*5)%9<3 && (i+row)%2===0) {
          block(61.28,62.5,v,Math.min(v+4.1,65),z,z+1.18,"berry");
        }
      }
    }

    // The recessed glasses, canopy and angled steel divisions belong to the ground-floor portal.
    block(58,72,-66,66,15.9,19.1,"ink");
    block(60,72.15,-66.3,66.3,16.05,17.65,"slate");
    block(58,69.35,-11.8,11.8,15.55,20.2,"ink");
    block(64.7,68.8,-11.85,11.85,18.95,20.45,"steel");
    for(const center of [-51,-25.5,0,25.5,51]) {
      const open=center===0;
      if(open) {
        for(const side of [-1,1]) {
          const v=side*9.7, jamb=side*7.9;
          block(53.5,64.8,v-2.15,v+2.15,1.2,15.65,"sea");
          block(56.5,65.15,jamb-1.03,jamb+1.03,1.2,16.1,"foam");
          block(60.4,65.2,v-2.0,v+2.0,8.7,10.22,"sky");
        }
        block(58,65.2,-8.7,8.7,14.25,16.35,"foam");
        block(44.7,48.5,-8.1,8.1,1.4,8.7,"deep");
      } else {
        block(58.1,65.1,center-10.75,center+10.75,1.1,15.6,"deep");
        block(59.7,65.55,center-9.2,center+9.2,8.1,13.75,"sea");
        block(61.3,65.7,center+3.1,center+8.7,10.4,12.9,"sky");
        block(60.65,65.65,center-9.7,center+9.7,5.65,7.1,"steel");
        block(62.1,65.9,center-.9,center+.9,1.1,15.9,"slate");
      }
    }
    for(const v of [-64,-38.25,-12.75,12.75,38.25,64]) {
      const side=Math.sign(v);
      for(let x=0;x<5;x++) {
        const face=61.1+x*1.86, lean=v+side*(x*.31-.6);
        block(face,face+2.3,lean-1.42,lean+1.42,0,17.18,x%3===0?"ink":"deep");
      }
    }

    // Cylindrical ventilation and its capped side branch sit above the eastern wing.
    cylinder(43,-104,37.25,9.95,27.65,"ash");
    for(const z of [41.2,49.8,60.9,65.6]) hoop(43,-104,z,9.72,.94,"z","steel");
    cylinder(43,-104,64.8,9.75,1.46,"foam");
    bar([48,-103,59.4],[56,-103,59.4],5.21,"ash");
    oval(57.5,-103,59.4,1.9,5.65,5.33,"foam");
    oval(58.5,-103,59,1.14,4.65,4.3,"steel");
    return {parts,u,unit,bounds};
  }
  function belgiumTerrain() {
    const cell=3.5, heading=309*Math.PI/180, sin=Math.sin(heading), cos=Math.cos(heading);
    const clamp=t=>Math.min(1,Math.max(0,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    const colors={
      grass:'#939974', meadow:'#a3a281', meadowShade:'#87926e', edgeGrass:'#9a9f80',
      tallGrass:'#858d6b', forestFloor:'#75836c', deepForest:'#697762',
      coal:'#696c62', coalDark:'#5f665f', spoil:'#807d6c', oxidized:'#8f8069',
      lowScrub:'#778460', brushShade:'#68795e',
      trail:'#cbb695', trailEdge:'#ab9d7e', townWalk:'#bab6a2', curb:'#c2bfb0', gutter:'#989e92',
      asphalt:'#777e7b', asphaltWarm:'#838782', asphaltLine:'#bcb9a8',
      cobble:'#adafa6', wornCobble:'#b5b6ab', grayCobble:'#a1a69f', cobbleJoint:'#9da59d',
      flagstone:'#c0c2b6', flagJoint:'#aeb5aa', sill:'#e2ddc7', walkStrip:'#c6c9bc', walkJoint:'#acb5aa',
      seam:'#a0a79e', drain:'#99a299', drainSlot:'#878f88',
      yardPave:'#b7b9ad', yardJoint:'#a5aea1', towerPad:'#adb0a3', towerApron:'#c2c2b2',
      terracePave:'#bbb6a5', campusPave:'#c1c4b6', precinct:'#a5ada2', courtyard:'#bdbcae',
      plantedSoil:'#8f9777', plantingTop:'#9da783', plantingEdge:'#b8bb9f',
      mazeFloor:'#aaa692', mazePave:'#bdbeb0', mazeEdge:'#a1aa9c',
      rampDeck:'#929c98', rampTop:'#b8bbb0', rampWall:'#767f78', rampLine:'#aab2a7',
    };
    const walkableMaterials=['ground','cobble','wornCobble','grayCobble','cobbleJoint','flagstone',
      'flagJoint','sill','walkStrip','walkJoint','seam','drain','drainSlot','yardPave','yardJoint','towerPad',
      'towerApron','terracePave','campusPave','precinct','courtyard','mazeFloor','mazePave','mazeEdge',
      'trail','trailEdge','townWalk','curb','gutter','asphalt','asphaltWarm','asphaltLine','rampDeck','rampTop','rampLine'];
    const walkable=new Set(walkableMaterials);
    const roughRock=new Set(['coal','coalDark','spoil','oxidized']);

    const paving=[[27,-209],[180,-217],[421,-228],[648,-234],[831,-218],[997,-205],[1091,-139],
      [1119,-57],[1094,80],[1056,173],[1000,207],[811,219],[552,225],[303,213],[150,219],[22,207]];
    const slab=[[49,-132],[100,-148],[206,-142],[279,-116],[344,-55],[337,92],[272,136],[159,156],[71,140],[38,103]];
    const westApron=[[63,165],[154,177],[234,191],[328,196],[414,205],[481,221],[534,244],
      [548,269],[485,283],[402,279],[320,254],[245,215],[168,211],[95,208]];
    const eastApron=[[307,-204],[449,-211],[582,-221],[718,-226],[826,-221],[866,-235],[875,-259],
      [786,-263],[711,-295],[637,-309],[545,-292],[473,-266],[391,-252]];
    const precinct=[[396,-359],[540,-398],[713,-399],[922,-402],[1098,-414],[1226,-524],
      [1152,-567],[804,-584],[410,-567],[303,-497]];
    const lampCourt=[[668,-340],[822,-353],[899,-393],[949,-446],[700,-471],[626,-414]];
    const artsGround=[[502,359],[604,353],[721,344],[890,360],[991,370],[1025,465],[937,573],[657,614],[556,509]];
    const artsCourt=[[561,491],[615,439],[868,445],[934,479],[961,542],[872,579],[659,574]];
    const artsLawn=[[702,342],[782,357],[864,369],[927,402],[883,460],[790,457],[704,420]];
    const café=[[70,175],[152,193],[211,213],[204,279],[153,288],[111,301],[87,270]];
    const westYard=[[386,329],[451,315],[535,332],[587,383],[575,468],[530,514],[433,503],[362,448],[365,386]];
    const eastYard=[[468,-327],[519,-295],[572,-314],[643,-351],[657,-428],[597,-469],[496,-459],[448,-401]];
    const maze=[[1051,81],[1102,-78],[1283,-29],[1223,143]];
    const mazeCourt=[[1005,103],[1083,-126],[1299,-80],[1320,2],[1263,179],[1223,194],[1050,139]];
    const planted=[
      [[178,235],[229,225],[286,249],[309,278],[249,305],[193,290]],
      [[340,-226],[389,-236],[474,-256],[498,-294],[453,-324],[397,-313]],
      [[649,253],[709,249],[778,285],[829,324],[781,354],[676,331]],
      [[844,-244],[938,-253],[972,-299],[927,-335],[845,-315],[817,-282]],
    ];
    const barenzaal=[-21,113,248,345,'terracePave'];
    const supports=[
      [-55,77,-149,149,'flagstone'],[362,587,315,514,'towerPad'],[497,562,-427,-365,'towerPad'],
      [567,632,-447,-379,'yardPave'],[610,892,453,520,'campusPave'],[339,431,-467,-395,'yardPave'],
      [476,554,-532,-461,'yardPave'],[647,879,-513,-431,'courtyard'],[887,1000,-518,-437,'courtyard'],
      [114,196,225,273,'terracePave'],barenzaal,
    ];
    const wideWalk=[[82,0],[155,-2],[203,6],[263,21],[331,32],[435,41],[541,33],[659,29],[783,12],[911,-10],[982,-24]];
    const farWalk=[[147,-22],[220,-65],[263,-122],[310,-197],[435,-242],[518,-271],[623,-296],
      [725,-312],[812,-305],[925,-305],[1054,-328],[1139,-376]];
    const nearWalk=[[116,67],[165,115],[231,172],[306,230],[398,263],[502,284],[621,291],
      [741,329],[878,337],[1006,315],[1104,290],[1217,281]];
    const drains=[[103,-121],[149,-130],[210,-136],[275,-123],[324,-111],[380,-84],[482,-66],
      [594,-62],[788,-59],[929,-80],[1011,-112]];
    const reliefJoints=[
      [[169,211],[217,171],[254,137]],[[319,210],[363,156],[378,110]],[[352,-216],[378,-171],[407,-84]],
      [[684,-227],[694,-159],[705,-61]],[[755,218],[777,164],[795,92],[796,35]],
    ];
    const hillRoad=[[-265,-567,0],[-278,-395,0],[-293,-193,0],[-306,-14,0],[-305,140,0],
      [-237,166,0],[-152,200,0],[-92,238,0],[-53,270,0],[-54,337,0],[-42,365,0],
      [19,372,0],[84,384,0],[143,394,0],[211,406,0],[291,418,0],[391,472,0],[489,547,0],
      [568,609,0],[652,713,0],[713,843,0],[767,971,0],[842,1105,0]];
    const hillWalk=[[-198,182,0],[-174,220,0],[-146,244,3.5],[-119,275,7],[-91,310,10.5],[-72,349,10.5],
      [-35,392,7],[31,402,7],[88,414,3.5],[148,428,3.5],[216,443,0],[255,444,0],[291,418,0]];
    const parkingRamp=[[908,-303,0],[929,-296,0],[941,-288,-3.5],[989,-285,-7],
      [1036,-297,-10.5],[1091,-320,-14],[1131,-345,-14]];
    const publicRoads=[
      [[-265,-567],[-125,-568],[18,-572],[177,-573],[332,-574],[508,-579],
        [700,-575],[814,-583],[930,-578],[1034,-553],[1127,-519],[1275,-471],[1470,-468]],
      [[1158,474],[1278,332],[1313,214],[1325,34],[1307,-157],[1292,-264],[1275,-471]],
    ];

    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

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
      const tile=105,cells=new Map();
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v;
        const len=Math.hypot(du,dv);
        const section={u,v,z,du,dv,len,dz:h-z,along};
        along+=len;
        for(let j=Math.floor((Math.min(u,a)-reach)/tile);j<=Math.floor((Math.max(u,a)+reach)/tile);j++) {
          for(let k=Math.floor((Math.min(v,b)-reach)/tile);k<=Math.floor((Math.max(v,b)+reach)/tile);k++) {
            const id=j*128+k;
            if(!cells.has(id))cells.set(id,[]);
            cells.get(id).push(section);
          }
        }
      }
      return (u,v)=>{
        let limit=reach*reach,hit=null;
        for(const p of cells.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-p.u,b=v-p.v,t=clamp((p.du*a+p.dv*b)/(p.len*p.len));
          const d=(a-p.du*t)**2+(b-p.dv*t)**2;
          if(d>=limit)continue;
          limit=d;
          hit={d:Math.sqrt(d),z:p.z+t*p.dz,along:p.along+t*p.len,side:(p.du*b-p.dv*a)/p.len};
        }
        return hit;
      };
    }
    function nearest(paths,u,v) {
      let best=null;
      for(const at of paths) {
        const p=at(u,v);
        if(p&&(!best||p.d<best.d))best=p;
      }
      return best;
    }

    const plaza=inside(paving),flag=inside(slab);
    const westSide=inside(westApron),eastSide=inside(eastApron),brickPrecinct=inside(precinct),lampGround=inside(lampCourt);
    const arts=inside(artsGround),campus=inside(artsCourt),schoolGrass=inside(artsLawn);
    const patio=inside(café),westPit=inside(westYard),eastPit=inside(eastYard),mazeGround=inside(maze),mazeSurround=inside(mazeCourt);
    const plantAreas=planted.map(inside);
    const plantEdges=planted.map(points=>ribbon([...points,points[0]],7));
    const approach=ribbon(wideWalk,26),drainAt=ribbon(drains,7),joints=reliefJoints.map(points=>ribbon(points,5));
    const avenue=publicRoads.map(points=>ribbon(points,29));
    const avenueWalk=ribbon(publicRoads[0].map(([u,v])=>[u,v+26]),13);
    const avenueTrees=ribbon(publicRoads[0].map(([u,v])=>[u,v+45]),17);
    const northGroves=[
      [[-259,-437],[-142,-457],[8,-394],[146,-381],[204,-325],[133,-260],[-9,-252],[-211,-281]],
      [[-262,-203],[-171,-231],[-64,-237],[-60,-182],[-112,-134],[-272,-102]],
    ].map(inside);
    const roadAt=ribbon(hillRoad,57),forestWalk=ribbon(hillWalk,58),downRamp=ribbon(parkingRamp,28);
    const sidePaths=[
      farWalk,nearWalk,[[291,418],[332,397],[367,359],[405,340],[447,335]],
      [[398,263],[419,301],[424,341],[449,364],[468,404]],
      [[510,-270],[530,-302],[534,-343],[551,-380],[571,-387]],
      [[413,-275],[517,-323],[548,-385],[647,-416],[760,-411],[892,-411],[1000,-418],[1123,-422],[1219,-463]],
      [[630,-309],[674,-332],[705,-355],[732,-406]],[[821,-309],[872,-335],[961,-354],[1003,-414]],
      [[592,301],[633,326],[655,354],[698,386],[704,443],[771,462],[867,458],[973,455],[1042,451],[1142,488]],
      [[698,386],[699,453],[724,491],[753,526],[857,542],[901,528]],
      [[618,526],[770,529],[881,530],[930,493],[975,457]],[[137,168],[165,191],[189,222],[203,254]],
      [[149,241],[123,255],[115,274],[106,294]],
      [[982,-24],[1025,-96],[1088,-141],[1169,-181],[1298,-201]],
      [[911,-10],[973,74],[1028,137],[1106,183],[1210,213],[1281,173]],
      [[1028,137],[1060,133],[1097,145],[1150,159],[1231,172],[1299,122]],
      [[1135,286],[1180,307],[1252,340],[1278,332]],
    ].map(points=>ribbon(points,18));

    function hillside(u,v,broad,fine,grain) {
      const a=(u-64)/(u<64?211:251),offset=v-474,b=offset/(offset<0?143:192);
      const theta=Math.atan2(b,a);
      const spread=1+.13*Math.sin(theta*3+.62)+.068*Math.cos(theta*5+.3);
      const r=Math.hypot(a,b)/spread;
      if(r>1.48)return null;
      const crest=(1-ease((r-.10)/1.05))*(64+9*broad);
      const shoulder=(1-ease((r-.63)/.85))*(fine-.38)*10;
      const cut=.6+.4*Math.sin(theta*4+r*7+1.1);
      const z=Math.max(0,crest+shoulder-cut*(1-ease((r-.47)/.69))*6);
      const open=(broad*.57+fine*.43+.19*cut)>.55+.15*r;
      const material=r>1.16?(fine>.61?'tallGrass':'edgeGrass'):
        open?(fine>.61?'oxidized':broad<.51||grain>.82?'coalDark':'spoil'):
          r<.51&&grain>.53?'coal':fine<.41?'deepForest':'forestFloor';
      return {z,material};
    }

    function setts(u,v,broad,variation,grain) {
      const y=Math.round(v/cell),x=Math.round((u-500)/cell);
      const join=mod(y,5)===0&&mod(x+Math.floor(y/5)*2,4)<2 || mod(x+Math.floor(y/5)*2,7)===0&&grain>.44;
      return join?'cobbleJoint':variation>.63&&grain>.35?'wornCobble':
        broad<.35&&grain>.41?'grayCobble':'cobble';
    }

    function sample(u,v) {
      const broad=noise(u/90+8,v/87),fine=noise(u/28,v/33+4),grain=hash(Math.round(u/cell),Math.round(v/cell));
      const base=hillside(u,v,broad,fine,grain);
      let z=base?.z??(broad-.55)*5;
      let material=base?.material??(broad>.63?'meadow':fine<.38?'meadowShade':'grass');
      const [a,b,c,d]=barenzaal;
      const gardenMargin=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
      if(base&&gardenMargin<42) {
        z*=ease((gardenMargin-6)/36);
        material=gardenMargin<26?'edgeGrass':material;
      }
      const onSquare=plaza(u,v);
      if(westSide(u,v)||eastSide(u,v)||brickPrecinct(u,v)||arts(u,v)) {
        z=0;
        material=fine>.64?'yardPave':'precinct';
      }
      if(northGroves.some(at=>at(u,v))) {
        z=0;
        material=broad>.51?'forestFloor':'meadowShade';
      }
      const plantingBand=avenueTrees(u,v);
      if(plantingBand&&plantingBand.d<12.8) {
        z=0;
        material=plantingBand.d<9.4?(fine>.60?'forestFloor':'edgeGrass'):'plantingTop';
      }
      if(avenueWalk(u,v)?.d<8.8) {
        z=0;
        material='townWalk';
      }
      if(lampGround(u,v)||patio(u,v)||campus(u,v)) {
        z=0;
        material=patio(u,v)?'terracePave':campus(u,v)?'campusPave':'courtyard';
      }
      if(schoolGrass(u,v)) {
        z=0;
        material=broad<.43?'tallGrass':'edgeGrass';
      }
      const plant=plantAreas.findIndex(at=>at(u,v));
      if(plant>=0) {
        const border=plantEdges[plant](u,v);
        z=border?.d<3.6?3.5:0;
        material=border?.d<3.6?'plantingEdge':fine>.48?'plantingTop':'plantedSoil';
      }
      if(westPit(u,v)||eastPit(u,v)) {
        z=0;
        material=grain>.86&&fine>.56?'towerApron':'towerPad';
      }
      if(mazeSurround(u,v)||mazeGround(u,v)) {
        z=0;
        material=mazeGround(u,v)?'mazeFloor':broad>.49?'mazePave':'mazeEdge';
      }
      if(onSquare) {
        z=0;
        material=setts(u,v,broad,fine,grain);
      }
      if(flag(u,v)) {
        z=0;
        const row=Math.floor((v+144)/24.5);
        material=mod(v-3.5,24.5)<3.5||mod(u-500+row*10.5,35)<3.5?'flagJoint':'flagstone';
      }
      const side=nearest(sidePaths,u,v),middle=approach(u,v);
      if(side&&side.d<10.8) {
        z=0;
        material=side.d<7.8?'townWalk':'yardJoint';
      }
      if(middle&&middle.d<20) {
        z=0;
        material=middle.d>16.5?'walkJoint':mod(middle.along,17.5)<3.5?'flagJoint':'walkStrip';
      }
      if(onSquare&&(!middle||middle.d>19)) {
        const seam=nearest(joints,u,v);
        if(seam&&seam.d<2.9)material='seam';
        const d=drainAt(u,v);
        if(d&&d.d<4.2)material=d.d<2.8&&mod(d.along,10.5)<3.65?'drainSlot':'drain';
      }

      const publicRoad=nearest(avenue,u,v), access=roadAt(u,v);
      if(publicRoad&&publicRoad.d<26.25) {
        material=publicRoad.d<2&&mod(publicRoad.along,49)<22?'asphaltLine':
          publicRoad.d<16.4?'asphalt':publicRoad.d<20.4?'gutter':'curb';
        z=0;
      }
      if(access&&access.d<49) {
        z=mix(z,access.z,1-ease((access.d-12)/37));
        if(access.d<14)material=access.d>11?'gutter':'asphaltWarm';
        else if(access.d<18)material='trailEdge';
      }
      const trail=forestWalk(u,v);
      if(trail&&(!access||access.d>11.8)) {
        const d=trail.d;
        if(d<55)z=mix(z,trail.z,1-ease((d-8.6)/46.4));
        if(d<8.5)material='trail';
        else if(d<12.5&&trail.side> -5.5)material='trailEdge';
        else if(trail.side>0&&u>=-192&&u<=267&&v>231) {
          const scrubWidth=26+broad*13+fine*7.5;
          if(d<scrubWidth)material=d<scrubWidth-5||fine>.56
            ?fine>.45?'lowScrub':'brushShade'
            :broad>.49?'tallGrass':'forestFloor';
        }
      }
      const ramp=downRamp(u,v);
      if(ramp) {
        if(ramp.d<10.0) {
          z=ramp.z;
          material=ramp.d>7.0?'rampLine':'rampDeck';
        } else if(ramp.d<15.8&&ramp.z< -1.75) {
          z=0;
          material=ramp.d<12.8?'rampWall':'rampTop';
        } else if(ramp.d<19&&u>=925&&u<1138) {
          z=mix(ramp.z,0,ease((ramp.d-10)/9));
          material='rampTop';
        }
      }
      for(const [a,b,c,d,finish] of supports) {
        if(u>=a-3.5&&u<=b+3.5&&v>=c-3.5&&v<=d+3.5) {
          z=0;
          if(!walkable.has(material))material=finish;
        }
      }
      if(u>=65&&u<=92&&Math.abs(v)<=16.4) {
        z=0;
        material=u>=69&&u<=85?'sill':'flagstone';
      }
      if(u>=48&&u<=952&&Math.abs(v)<=190.45) {
        z=0;
        if(!walkable.has(material))material=setts(u,v,broad,fine,grain);
      }
      if(u>=48&&u<1066&&v>190.45)z=Math.min(z,Math.max(0,(v-196)*.52));
      return {z,material};
    }

    const level=z=>Math.max(-5,Math.min(23,Math.round(z/cell)));
    const terrain={base:'land',color:colors.meadow,colors,walkableMaterials,sample,
      features:[{shape:'area',level:0,material:'cobble',points:paving.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {
        return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;
      },
      build(renderer,camera) {
        const origin=5,half=364,width=2*half+1,area=width*width;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const shades=[.68,.80,.90,.98,1.045].map(t=>rgb.reduce((a,c)=>(a<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=origin;
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const u=500+(row-half)*cell,v=(half-col)*cell,i=row*width+col;
          const {z,material}=sample(u,v),slot=palette[material];
          const grain=hash(row,col),large=noise(u/73,v/61);
          const tone=2.83+(large-.50)*.70+(grain-.44)*(roughRock.has(material)?1.30:.79);
          const h=heights[i]=origin+level(z);
          top[i]=slot+Math.min(4,Math.max(1,Math.round(tone)));
          walls[i]=material==='rampWall'||material==='rampTop'?palette.rampWall:slot+2;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,top,highest,(r,c,i,z)=>{
          const slot=walls[i];
          return slot===palette.rampWall?slot+(mod(r-c+z*3,11)===0?1:2):slot;
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?names[top[r*width+c]]:null;
        }
        return {...ground,materialAt,isWater(){return false;}};
      },
    };
    return {terrain};
  }
  function belgiumScenery(terrain) {
    const props=[];
    function building(label,u,v,unit,design,lattice=false) {
      const model=workshop(u,v,unit);
      design(model);
      props.push({label,parts:model.parts,at:[[u,v,unit]],lattice});
    }

    function headframe(model,u,v,tall) {
      const {block,bar,oval,hoop}=model;
      const h=tall?101.5:63.5, w=tall?15.5:12.4, depth=tall?10.8:8.3;
      const plinth=tall?19.5:17.3;
      block(u-plinth,u+plinth,v-w-5.5,v+w+5.5,0,2.9,"foam");
      for(const side of [-1,1]) {
        const at=v+side*w, footV=v+side*(tall?31:21.8), footU=u+(tall?44:-35.5);
        block(footU-6.9,footU+6.9,footV-6.9,footV+6.9,0,3.25,"foam");
        const tip=[u-depth,at,h*.73], start=[footU,footV,3.1];
        bar(start,tip,tall?2.65:2.13,"steel");
        bar([footU+4.4,footV,3.1],[u-depth+4.4,at,h*.73],1.35,"ash");
        const divisions=tall?7:4;
        const ramp=t=>start.map((a,j)=>a+(tip[j]-a)*t);
        for(let i=0;i<divisions;i++) {
          const a=ramp(i/divisions), b=ramp((i+1)/divisions);
          b[0]+=4.4;
          bar(a,b,tall?.83:1.02,"foam");
        }
        for(const shift of [-depth,depth]) {
          bar([u+shift,at,2.9],[u+shift,at,h],tall?1.64:1.86,"steel");
        }
      }
      const tiers=tall?7:4;
      for(let i=0;i<tiers;i++) {
        const a=3+i*h*.73/tiers,b=3+(i+1)*h*.73/tiers;
        for(const s of [-1,1]) {
          bar([u+depth,v+s*w,a],[u-depth,v+s*w,a],1.12,"ash");
          bar([u-depth,v+s*w,a],[u+depth,v+s*w,b],.9,"ash");
          if(tall) bar([u+depth,v+s*w,a],[u-depth,v+s*w,b],.87,"steel");
        }
        bar([u+depth,v-w,a],[u+depth,v+w,a],1.12,"ash");
        bar([u+depth,v-w,a],[u+depth,v+w,b],.85,"steel");
      }
      if(!tall) {
        block(u+depth-1.5,u+depth+.45,v-w+.7,v+w-.7,7,h*.58,"ash");
        for(let z=8;z<h*.58;z+=6.1) block(u+depth+.05,u+depth+1.8,v-w+.8,v+w-.8,z,z+1.35,"steel");
      }
      for(const z of [h*(tall?.695:.73),h-2.2]) {
        const rim=tall?2.7:4.1;
        block(u-depth-rim,u+depth+rim,v-w-rim,v+w+rim,z,z+2.6,"ash");
      }
      const radius=tall?10.8:6.25, z=h*(tall?.839:.845), axle=u+(tall?4.1:.6);
      for(const v0 of [v-w*.82,v+w*.82]) {
        hoop(axle,v0,z,radius,tall?1.43:1.13,"x","foam");
        oval(axle,v0,z,2.55,1.7,2.55,"ash");
        for(let a=0;a<Math.PI;a+=Math.PI/4) {
          const du=Math.cos(a)*radius*.91,dz=Math.sin(a)*radius*.91;
          bar([axle-du,v0,z-dz],[axle+du,v0,z+dz],tall?1.01:.84,"steel");
        }
      }
      bar([axle,v-w-2.5,z],[axle,v+w+2.5,z],1.24,"steel");
      block(u-depth-4.9,u+depth+4.9,v-w-6.2,v+w+6.2,h,h+2.6,"steel");
      block(u-depth-3.8,u+depth+4.2,v-w-5.4,v+w+5.4,h+2.2,h+3.4,"foam");
    }

    building("西の1963年立坑櫓",484,431,1.9,model=>{
      headframe(model,484,431,true);
      const {block,bar}=model;
      block(448,465,403,427,0,7.6,"steel");
      block(450,467,401,428,7.4,9.4,"ash");
      for(const v of [406,411,416,421]) block(464.4,466.3,v-1.25,v+1.0,2.5,6.9,"ink");
      for(const v of [389,399]) bar([454,v,0],[454,v,5.5],.95,"gold");
      bar([454,389,5.4],[454,400,5.4],.95,"gold");
    },true);
    building("東の1915年立坑櫓",548,-394,1.65,model=>headframe(model,548,-394,false),true);
    building("東の立坑櫓の煉瓦受取棟跡",599,-412,1.65,({block,bar})=>{
      block(567,631,-446,-379,0,2.45,"slate");
      block(567,631,-447,-439,0,21.6,"red");
      block(567,584,-385,-378.3,0,21.5,"red");
      block(584,608,-385,-378.3,0,18.15,"berry");
      block(608,616,-385,-378.3,0,13.1,"red");
      block(616,631,-385,-378.3,0,19.7,"red");
      block(624,631,-446,-379,0,19.6,"clay");
      block(566.5,572,-444,-415,1.8,13.8,"berry");
      block(575,590,-449,-438,15.9,29.5,"red");
      block(575,582,-446,-423,16.2,29.05,"red");
      block(575,591,-449,-442,29.1,30.3,"apr");
      block(586,601,-439,-434,1.4,5.1,"berry");
      block(624,631.5,-442,-424,18.8,20.6,"apr");
      block(624,631.5,-413,-378,18.8,20.6,"apr");
      for(const [axis,along,clear] of [["u",-433,true],["u",-412,false],["u",-391,true],
        ["v",575,false],["v",596,true],["v",623,false]]) {
        for(let z=2.1;z<14.5;z+=1.65) {
          const half=5.8*Math.sqrt(1-Math.min(.96,(Math.max(0,z-9.2)/6.2)**2));
          const a=along-half,b=along+half;
          const cut=(min,max,near,far,mat)=>axis==="u"?block(near,far,min,max,z,z+1.76,mat):
            block(min,max,near,far,z,z+1.76,mat);
          const face=axis==="u"?631.1:-378.1;
          cut(a-1.35,b+1.35,face-2.09,face+.72,"apr");
          cut(a,b,face-(clear?8.4:2.5),face+1.4,clear?"void":"berry");
        }
      }
      block(553,575,-399,-389,9.3,11.1,"steel");
      for(const u of [554,570]) bar([u,-391,0],[u,-391,11],1.2,"steel");
    });

    building("南広場の鋼板迷路",1165,34,4.15,({block})=>{
      const a=[1051,81],b=[1102,-78],c=[1283,-29],d=[1223,143];
      const point=(x,y)=>a.map((v,i)=>(1-y)*(v+(b[i]-v)*x)+y*(d[i]+(c[i]-d[i])*x));
      const walls=[
        [0,0,.43,0],[.56,0,1,0],[0,0,0,.69],[0,.81,0,1],[1,0,1,1],[0,1,.62,1],[.72,1,1,1],
        [.15,.11,.15,.56],[.15,.56,.39,.56],[.26,.28,.26,.42],[.10,.28,.36,.28],
        [.39,.13,.39,.57],[.32,.13,.58,.13],[.56,.26,.56,.83],[.48,.27,.77,.27],
        [.71,.27,.71,.50],[.48,.50,.86,.50],[.84,.09,.84,.26],[.87,.38,.87,.65],
        [.71,.64,.97,.64],[.71,.64,.71,.88],[.73,.88,.92,.88],[.22,.74,.48,.74],
        [.22,.74,.22,.98],[.42,.64,.42,.87],[.34,.87,.65,.87],[.10,.65,.28,.65],[.59,.79,.68,.79],
      ];
      for(const [index,[x0,y0,x1,y1]] of walls.entries()) {
        const [u0,v0]=point(x0,y0),[u1,v1]=point(x1,y1);
        const length=Math.hypot(u1-u0,v1-v0),count=Math.ceil(length/3.2);
        const edge=index<7, curved=index===4||index===5;
        for(let i=0;i<=count;i++) {
          const t=i/count, u=u0+(u1-u0)*t,v=v0+(v1-v0)*t;
          const notch=curved ? 8*Math.sin(Math.PI*t)**3 : 0;
          const h=(edge?21.3:13.8+(index*3)%6)-notch;
          block(u-1.95,u+1.95,v-1.95,v+1.95,0,h,index%5===1?"slate":"ink");
          block(u-1.95,u+1.95,v-1.95,v+1.95,h-.85,h+.62,index%4===2?"steel":"ash");
        }
      }
    });

    building("LUCA芸術学校の長いガラス棟",751,485,4.26,({block})=>{
      block(610,892,453,518,0,27.7,"foam");
      block(611,890,453.1,519.1,24.1,29,"ash");
      block(614,888,452.7,518.0,28.1,29.6,"slate");
      for(const [a,b,glass] of [[635,720,"sea"],[760,849,"sea"]]) {
        block(a,b,512.5,519.7,4.5,23.4,glass);
        block(a,b,514.9,519.7,13.1,15.25,"ash");
        for(let u=a+6;u<b;u+=11.6) block(u-1.05,u+1.05,515.2,519.9,5.3,22.8,"steel");
      }
      block(610,635,469,520.4,0,28.6,"foam");
      block(852,891,453,520.1,0,29.4,"foam");
      for(const u of [857,873,888]) block(u-.9,u+.9,517.1,520.38,2,23,"ash");
      block(850,890,515.4,520.25,5.65,7.95,"ash");
      block(722,758,510.4,519.4,0,23.5,"deep");
      block(740,743.6,514.1,519.8,0,22.5,"steel");
      block(719,761,514.3,520.7,21.5,24.3,"sun");
      block(723,756,517.4,521.1,0,1.6,"ash");
      block(884.8,892.7,469,503,10,21.8,"steel");
      block(887.2,892.75,473,499,11.6,20.3,"sea");
    });

    building("赤煉瓦のバーレンザール",46,296,2.4,({block,gable,sash})=>{
      block(-21,99,248,344,0,31,"red");
      gable(-21,99,249,344,30.5,13.2,"clay","slate");
      for(const v of [269,298,325]) sash("u",99,v,4,14,20,5.2,"deep");
      for(const u of [-5,19,43,66,88]) sash("v",343,u,10.6,13.4,16,4.8,"sea");
      block(97,101,286,311,20.8,24.4,"berry");
    });
    building("旧鉱山の小作業棟",385,-431,1.72,({block,gable,sash})=>{
      block(340,429,-466,-395,0,29.2,"berry");
      gable(340,429,-466,-395,29,11.4,"red","slate");
      for(const u of [358,385,411]) sash("v",-395,u,3.2,13.2,19.2,5.5,"deep");
      for(const v of [-452,-425]) sash("u",428,v,10,9,13,2,"sea");
    });
    building("キューポラのある旧事務棟",515,-497,1.8,({block,gable,sash,cylinder,oval,bar})=>{
      block(476,553,-532,-461,0,37,"red");
      block(476,553,-532,-461,34,37.65,"apr");
      gable(476,553,-532,-461,36.5,14,"clay","slate");
      block(517,539,-506,-484,44.4,55,"apr");
      block(521,535,-502,-489,53.1,59.3,"clay");
      for(const v of [-516,-494,-474]) sash("u",552,v,13,11.6,20.8,3.1,"sea");
      for(const u of [489,516,540]) sash("v",-461,u,13,11.95,20.2,4.3,"sea");
      cylinder(528,-495,57,8.1,3.65,"slate");
      oval(528,-495,59.2,8.2,8.2,7.8,"steel");
      bar([528,-495,65],[528,-495,69],.93,"slate");
    });
    building("旧浴場とランプ室の長棟",763,-471,3.52,({block,sash})=>{
      block(647,879,-513,-431,0,35.5,"clay");
      block(647,879,-513,-431,31.3,34.7,"red");
      block(646,880,-514,-430,34.7,38.1,"ash");
      block(654,870,-484,-455,37.1,42.8,"slate");
      for(let u=659;u<867;u+=9.9) block(u,u+6.8,-455.7,-453.7,37.9,41.7,"sea");
      block(650,874,-485.3,-453.1,41.55,43.8,"steel");
      for(const u of [664,685,706,727,748,770,792,815,839,862]) sash("v",-431,u,5.1,12.5,23,5.6,"sea");
      for(const v of [-498,-472,-446]) sash("u",879,v,6.9,12.6,20.2,5.8,"deep");
      block(741,765,-431.4,-427.7,0,17.6,"deep");
      block(751,754,-429.6,-426.9,0,18,"steel");
    });
    building("旧ランプ室に隣接する作業棟",943,-477,2.45,({block,gable,sash})=>{
      block(887,927,-517,-437,0,26,"berry");
      block(887,927,-517,-437,25.3,27.2,"steel");
      block(924,999,-519,-450,0,23.3,"red");
      gable(924,999,-519,-450,23.05,9.5,"berry","slate");
      for(const v of [-505,-483,-463]) sash("u",999,v,2.4,11.6,14.2,4.5,"deep");
      for(const u of [935,959,986]) sash("v",-450,u,6,10.45,13.3,1.9,"sea");
    });

    const patio=workshop(0,0,1.18);
    patio.bar([0,0,0],[0,0,13],.77,"wood");
    patio.cylinder(0,0,4.6,4.7,.85,"tan");
    patio.oval(0,0,13,8.6,8.6,2.2,"iv");
    patio.oval(0,0,14.6,4.5,4.6,1.15,"foam");
    props.push({label:"エネルギー棟脇の日除け",parts:patio.parts,surface:true,
      at:[[124,235,1.18],[149,253,1.18],[177,228,1.18]]});
    const chair=workshop(0,0,1);
    chair.block(-1.6,1.6,-1.8,1.8,0,3.1,"clay");
    chair.block(-1.9,1.8,-2.1,2.15,3,4.15,"red");
    chair.block(-2,-.8,-1.9,2,3.6,6.1,"apr");
    props.push({label:"広場の赤い椅子",parts:chair.parts,surface:true,
      at:[[118,240,.87,12],[128,226,1,333],[139,258,.82,34],[157,252,.91,297],[169,232,.87,0],
        [185,228,1,319],[184,258,1,3],[193,260,.91,330],[710,544,1.05],[803,555,1.08],[809,558,1.04]]});

    const bench=workshop(0,0,1.12);
    for(const u of [-6.8,6.8]) bench.block(u-1.7,u+1.7,-2.65,2.65,0,4.7,"ash");
    bench.block(-9.45,9.45,-2.55,2.55,3.8,5.2,"wood");
    bench.block(-9.45,9.45,1.1,2.65,4.6,7.2,"gold");
    props.push({label:"LUCAの外庭のベンチ",parts:bench.parts,surface:true,
      at:[[698,541,1.12],[787,548,1.12],[820,556,1.12,321]]});

    const maple=workshop(0,0,1);
    maple.bar([0,0,0],[.4,0,16],1.19,"wood");
    maple.bar([0,0,7],[-1,4,12],.83,"wood");
    maple.oval(0,2.1,16,6.2,6.5,4.88,"moss");
    maple.oval(-3.4,-2.6,15.7,5.7,5.1,4.58,"tea");
    maple.oval(3.5,-1.1,16.4,5.5,5.4,4.19,"lime");
    maple.oval(.55,-.25,19,4.3,5.05,3.81,"moss");
    const bush=workshop(0,0,1);
    bush.oval(-2,0,3.4,4.8,3.8,3.8,"tea");
    bush.oval(3.4,1.4,4.2,4.25,4.5,3.8,"moss");
    bush.oval(1.8,-2.6,5.26,3.45,3.4,3.5,"lime");
    const arranged=(points,height,spread)=>points.filter(([u,v,s])=>{
      const z=terrain.elevation(u,v);
      return u<-19||u>986||v< -202-spread*s||v-1.77*(z+height*s)-spread*s>202;
    }).map(([u,v,s],i)=>[u,v,s,heading+(i%4)*26]);
    props.push({label:"敷地の並木とボタ山の若木",parts:maple.parts,surface:true,at:arranged([
      [-241,179,.88],[-213,216,.89],[-182,229,1.04],[-157,260,.84],[-124,288,.75],[-97,323,.84],
      [-70,308,.81],[-44,355,.93],[-18,363,.85],[9,389,.89],[31,369,1.02],[57,420,.82],
      [100,441,.88],[129,423,1],[175,462,.71],[189,448,1.04],[218,481,.72],[252,463,.85],[283,481,.96],
      [312,488,.83],[348,509,.82],[394,546,.82],[225,276,.94],[274,286,1.13],[303,289,.99],
      [402,-285,.87],[458,-281,1.1],[627,-397,.9],[701,308,.93],[741,318,1.06],[774,380,.79],
      [804,393,.9],[847,408,1.04],[863,-273,.78],[925,-269,.93],[974,-407,.87],
      [234,-530,.76],[335,-530,1.06],[453,-533,.83],[570,-534,1.13],[697,-532,.9],[823,-537,1.09],[945,-531,.84],
      [-160,-356,.98],[-68,-316,1.15],[40,-340,.92],[95,-351,1.12],[155,-355,.87],
      [749,-547,.81],[831,-531,1.01],[920,-540,.91],[1026,-527,1.07],[1118,-492,1.02],
      [1158,-460,.94],[1236,-425,.85],[1303,-373,1.08],[1310,181,.86],[1282,277,.99],[1236,351,.89],
    ],23.1,9.6)});
    props.push({label:"舗装脇と盛土の低木",parts:bush.parts,surface:true,at:arranged([
      [-173,293,.87],[-152,335,.83],[-117,350,1.21],[-112,310,.91],[-94,355,1.05],[-70,375,1.06],
      [-42,400,1.06],[-19,389,.84],[4,417,1.08],[32,425,1.09],[78,445,.89],
      [111,422,.91],[165,467,1.12],[193,482,.81],[228,289,.97],[284,296,.81],
      [-31,411,1.13],[-19,415,.81],[34,419,1.11],[90,433,1.31],[107,438,.81],
      [145,450,1.16],[198,456,.92],[235,469,1.06],[244,473,.82],
      [379,-265,.89],[462,-304,.85],[664,293,.94],[716,326,.88],[846,-271,.97],[902,-287,.85],
      [-149,-340,.92],[-97,-332,.87],[-42,-351,.96],[59,-345,1.06],[140,-360,.93],
      [249,-540,1.06],[338,-516,.94],[584,-537,.87],[715,-526,.92],[816,-529,.85],
      [944,432,1.04],[968,450,.88],[997,468,.82],[1060,307,.92],[1109,307,1.15],[1191,288,.91],
    ],8.8,8.3)});
    return props;
  }

  function palette(renderer) {
    const pixelColors=[0];
    for(const [material,shades] of Object.entries(colors)) {
      const bright=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${material}`).data);
      for(const [index,shade] of shades.entries()) {
        const rgb=parseInt(shade.slice(1),16);
        pixelColors[bright-2+index]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return pixelColors;
  }

  function fortStamp(renderer,camera,fort,pixelColors) {
    const angle=camera.heading*Math.PI/180, forward=fort.u-76;
    const offsetX=-forward*Math.sin(angle), offsetY=forward*Math.cos(angle)*camera.pitch;
    const sprite=renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...sprite,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+offsetX*scale-sprite.frameHalf*dot),
        Math.round(y+offsetY*scale-sprite.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function sceneryFrames(renderer,fallback,props,pixelColors) {
    const recipes=new Map(props.map(prop=>[prop.label,{parts:prop.parts.join(";"),surface:prop.surface,lattice:prop.lattice}]));
    const frames=new Map();
    return (label,angle,projectedSize,stretch=1)=>{
      const recipe=recipes.get(label);
      if(!recipe) return fallback(label,angle,projectedSize,stretch);
      const target=recipe.lattice?1.25:1.8;
      const resolution=Math.max(.125,Math.min(2.25,Math.round(projectedSize/target*8)/8));
      const key=`${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const bounds=resolution>1 ? {radius:Math.ceil(35*resolution*stretch)+1,height:Math.ceil(63*resolution)+1} : undefined;
        const sprite=renderer.sculpt(recipe.parts,resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...sprite,pixelColors},angle,{depth:true,surface:recipe.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  const fort=energyBuilding();
  const {terrain}=belgiumTerrain();
  const props=belgiumScenery(terrain);

  registerRegionalField({
    country:"eu",id:6,key:"belgium",place:"ベルギー",name:"C-mineと旧ウィンテルスラフ炭鉱",
    site:"ベルギー・ゲンク、C-mineの旧ウィンテルスラフ炭鉱広場",
    landmark:"エネルギー棟の南正面、黒い鋼製ポータルの中央ガラス戸",
    description:"赤煉瓦のエネルギー棟から灰色の敷石へ出る。西の高い立坑櫓と東の古い櫓の間に広場が開き、南の鋼板の迷路、旧浴場とランプ室、芸術学校へ道が分かれる。西側のボタ山は麓を歩道が通る。修繕前の2025年を基準に、広場の幅と各施設までの距離、櫓と丘の高さを画面に合わせた。",
    sources:[
      ["C-mine・施設図とエネルギー棟の南正面","https://c-mine.be/sites/default/files/inline-files/Siteplan.pdf#page=1"],
      ["C-mine・中央ガラス戸の通行写真","https://c-mine.be/media/1395"],
      ["51N4E・旧発電施設の平面と鋼製入口","https://51n4e.com/projects/c-mine/"],
      ["C-mine・東西の立坑櫓の来歴","https://c-mine.be/schachtbokken"],
      ["Gijs Van Vaerenbergh・鋼板の迷路","https://www.gijsvanvaerenbergh.com/works/labyrint"],
      ["LUCA芸術学校・C-mineキャンパス","https://www.luca-arts.be/en/welcome-our-campus-c-mine"],
      ["Visit Genk・建物の用途とボタ山","https://www.visitgenk.be/en/praktisch/vragen/c-mine"],
      ["フランドル政府・2025年3月28日の正射画像","https://www.vlaanderen.be/datavindplaats/catalogus/orthofotomozaiek-middenschalig-winteropnamen"],
      ["フランドル政府・地表高データ","https://www.vlaanderen.be/digitaal-vlaanderen/onze-diensten-en-platformen/digitaal-hoogtemodel-dhm"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const pixelColors=palette(renderer);
      const scenery=createFieldScenery(ground,sceneryFrames(renderer,sceneryFrame,props,pixelColors),terrain.color,art.camera.pitch);
      for(const {label,parts,at,surface} of props) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle=heading] of at) scenery.place(label,u,v,size,angle);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort:fortStamp(renderer,art.camera,fort,pixelColors)};
    },
  });
})();
