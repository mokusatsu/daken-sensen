"use strict";

(() => {
  const heading=309;
  const pigments={
    iv:["#b9a991","#d4c5a9","#e8dcc0"], foam:["#c5b49a","#e4d5b8","#f1e4c9"],
    tan:["#9e8f77","#c0ad91","#d4c2a4"], ash:["#877c69","#a79a82","#c3b69a"],
    steel:["#515654","#737c75","#98a195"], slate:["#4a5051","#636a66","#848b80"],
    sea:["#3c5360","#5f7a80","#89a09d"], sky:["#506d70","#799294","#a1b9b7"],
    deep:["#263138","#36434a","#556064"], ink:["#24272b","#373b3c","#54544d"],
    red:["#9a5b44","#bd7659","#d6936b"], clay:["#87584c","#a96953","#c68b67"],
    wood:["#63533d","#876e4f","#a88f66"], tea:["#716047","#92815c","#b6a274"],
    sun:["#b27d32","#e1ac3a","#f9d566"], gold:["#927444","#bf9c63","#debb7b"],
    moss:["#3d5a49","#53745a","#779363"], lime:["#5c694d","#788757","#99a772"],
  };

  function monacoModel(unit,originU,originV) {
    const parts=[];
    const xyz=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    const shape=(type,values,mat)=>parts.push(`${type} ${values.map(value=>+value.toFixed(3)).join(" ")} ${mat}`);
    function box(u0,u1,v0,v1,z0,z1,mat,round=0) {
      shape("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),
        (u1-u0)/(2*unit),(z1-z0)/(2*unit),round/unit],mat);
    }
    function rod(a,b,radius,mat) {
      shape("l",[...xyz(...a),...xyz(...b),radius/unit],mat);
    }
    function oval(u,v,z,ru,rv,rz,mat) {
      shape("e",[...xyz(u,v,z),rv/unit,ru/unit,rz/unit],mat);
    }
    function column(u,v,z,height,base,top,mat) {
      shape("t",[...xyz(u,v,z),height/unit,base/unit,top/unit,1],mat);
    }
    function arch(axis,face,depth,center,base,width,height,mat) {
      const band=(half,z0,z1)=>{
        if(axis==="u")box(face-depth/2,face+depth/2,center-half,center+half,z0,z1,mat);
        else box(center-half,center+half,face-depth/2,face+depth/2,z0,z1,mat);
      };
      const crown=Math.min(height*.48,width*.47), spring=base+height-crown;
      band(width/2,base,spring);
      for(let z=spring;z<base+height;z+=unit) {
        const top=Math.min(base+height,z+unit);
        const t=((z+top)/2-spring)/crown;
        band(width/2*Math.sqrt(1-t*t),z-.13,top+.13);
      }
    }
    return {parts,box,rod,oval,column,arch};
  }

  function monacoMuseum() {
    const unit=1.62, origin=8, bounds={radius:109,height:48};
    const colors={
      iv:["#ac9a80","#cbbb9e","#e0ceb0"], tan:["#8f7e66","#b6a082","#cdb998"],
      ash:["#766b5b","#9b8b72","#b6a78e"], foam:["#c1af8f","#dfcdad","#f3e1bd"],
      sky:["#52686b","#718580","#93a59b"], sea:["#2d4751","#48606a","#6d8589"],
      deep:["#252b32","#333d43","#49555b"],
    };
    const {parts,box,arch,rod,oval,column}=monacoModel(unit,origin,0);

    function trim(u0,u1,v0,v1,z,material) {
      box(u0-1.3,u1+1.35,v0-.9,v1+.9,z,z+1.65,material);
    }

    function opening(axis,face,center,base,width,height) {
      arch(axis,face+.55,3.6,center,base-.2,width+2.35,height+1.25,"tan");
      arch(axis,face+.85,3.35,center,base+.2,width-.7,height-.65,"sea");
      arch(axis,face+.94,3.3,center,base+height*.62,width-.7,height*.34,"deep");
      if(axis==="u") {
        box(face-.3,face+1.4,center-width*.65,center+width*.65,base-.27,base+1.55,"ash");
        if(width>8.9) box(face-1.1,face+.4,center-.6,center+.6,base+1.3,base+height*.82,"tan");
      } else {
        box(center-width*.65,center+width*.65,face-.3,face+1.4,base-.27,base+1.55,"ash");
      }
    }

    function wing(rear,front,left,right,roof,windows) {
      box(rear,front,left,right,0,roof,"tan");
      box(rear+.7,front+.6,left+.9,right-.9,4.2,roof-2.6,"iv");
      for(const z of [1.2,6.8,18.1,roof-4.1]) trim(rear,front,left,right,z,z<8?"ash":"tan");
      trim(rear,front,left,right,roof-.9,"foam");
      box(rear+.1,front+.5,left+.2,right-.2,roof+.45,roof+2,"iv");
      box(rear+3.2,front-2.1,left+2.45,right-2.45,roof+.45,roof+2.2,"ash");
      box(rear+4.2,front-3.3,left+3.55,right-3.55,roof+.58,roof+1.25,"tan");
      for(const v of windows) {
        opening("u",front+.5,v,7.3,7.7,8.6);
        opening("u",front+.5,v,21.3,8.35,Math.min(11,roof-25));
      }
      for(const v of [left+3,right-3]) {
        for(let z=6.7;z<roof-4;z+=4.15) {
          const long=(Math.round(z/4.15)%2)*.85;
          box(front-1.2,front+1.07,v-1.75-long,v+1.75+long,z,z+2.7,"tan");
        }
      }
    }

    wing(-26,54,-146,-48,34.0,[-134,-116,-98,-80,-62]);
    wing(-43,56,49,153,39.2,[62,81,101,122,142]);
    box(-47.2,35.1,149.8,171.2,0,1.64,"ash");
    box(-46.0,34.1,149.9,168.9,1.13,2.95,"tan");
    for(const u of [-32,-13,7,26,46]) {
      opening("v",153,u,7.1,7.6,9.1);
      opening("v",153,u,21.2,8.2,11.9);
    }
    box(-37,-15,94,123,39.8,42.3,"ash");
    box(-35,-16,96,121,42.2,43.9,"sky");
    box(-23,-12,-118,-94,35.1,36.5,"tan");

    // The terrace parapet sits behind the public façade's centered stone pediment.
    box(-48,65,-51.9,52.5,0,47.9,"iv");
    box(-43,59,-48.9,49.8,46,50.1,"tan");
    for(const z of [3.7,8.4,17.35,43.9,47.5]) trim(-47,65,-52,52,z,z<17?"tan":"foam");
    box(-45,59,-44,44,49,50.6,"iv");
    box(-30,18,-17,17,49.8,52.3,"ash");
    box(-29,17,-15.5,15.5,51.9,53.3,"sky");
    for(const v of [-11,0,11]) box(-29,17,v-.5,v+.5,52.9,54,"slate");

    for(let z=0;z<18;z+=unit) {
      const half=49.5*(1-z/18.75);
      box(51.5,68.55,-half,half,49.9+z,49.9+z+unit+.17,"tan");
    }
    rod([69,-51,50.6],[69,0,69.05],1.55,"foam");
    rod([69,0,69.05],[69,51,50.6],1.55,"foam");
    box(65.8,70.75,-51.8,51.8,47.1,49.3,"ash");
    box(65.9,70.9,-52,52,49.1,51.6,"foam");
    oval(68.8,0,57.5,1.24,6.2,4.6,"iv");
    for(const v of [-33,33]) {
      box(57,65.2,v-2.6,v+2.6,54.7,56.7,"tan");
      oval(61,v,58.1,2.23,2.5,2.25,"iv");
    }

    for(const v of [-36.3,-24.2,24.2,36.3]) {
      box(64.6,67.2,v-3.9,v+3.9,20,44.8,"ash");
      box(65.65,70.9,v-3.45,v+3.45,18.3,20.5,"tan");
      column(69.4,v,20.15,24.2,2.65,1.95,"foam");
      box(66.5,71.6,v-3.3,v+3.3,42.6,45.15,"iv");
      oval(70.2,v,44.02,1.55,2.75,1.61,"foam");
    }
    arch("u",65.95,4.1,0,20.4,33.15,26.1,"ash");
    arch("u",66.1,5.8,0,20.4,27.8,23.45,"void");
    arch("u",64.8,4.25,0,20.5,25.8,23.1,"deep");
    arch("u",65.65,2.8,0,21,21.65,18.4,"sea");
    for(const v of [-7.7,0,7.7]) box(64.4,67,v-.77,v+.77,21.1,36.75,"ash");
    for(const z of [26,33.35]) box(64.4,67,-11.4,11.4,z,z+1.35,"tan");
    box(64.4,69.9,-17.1,17.1,17.9,20.4,"foam");
    for(const v of [-45,45]) {
      box(64.5,66.4,v-3.4,v+3.4,22,38.4,"tan");
      oval(66.2,v,28.4,1.05,1.75,5.15,"iv");
      oval(66.6,v+.34,34.7,1.15,1.15,1.5,"foam");
    }

    // Set the deep doorway into the ashlar and leave the apron level with the outside sill.
    for(const z of [1.5,5.2,8.7,12.1,15.7]) {
      box(64.6,66.6,-51,-16.4,z,z+1.5,"tan");
      box(64.6,66.6,16.4,51,z,z+1.5,"tan");
    }
    arch("u",66.5,4.9,0,-.1,30,21.25,"ash");
    arch("u",67,5.6,0,-.1,27.1,20.8,"foam");
    arch("u",67,9.2,0,-.4,21.25,17.7,"void");
    arch("u",62.5,2.7,0,0,20.3,17.05,"ink");
    arch("u",62.9,1.85,0,.7,16.1,15.3,"deep");
    box(62.8,65.75,-6.7,6.7,9.9,11.25,"wood");
    oval(65,0,12.5,1.13,2.5,2.15,"gold");
    for(const v of [-1,1]) {
      rod([65.1,v*1.5,12.1],[65.1,v*4.6,12.9],.92,"wood");
      rod([65.1,v*4.6,12.9],[65.1,v*6.2,11.6],.83,"gold");
    }
    for(const v of [-5.9,5.9]) box(63.8,65.2,v-.6,v+.6,1,9.9,"wood");
    box(65.2,68.8,-10.3,10.3,0,.56,"foam");
    oval(69.2,0,18.6,1.05,2.17,1.53,"iv");
    for(const v of [-26,26]) {
      box(65,69,v-2.35,v+2.35,1.4,3.65,"ash");
      box(65.2,67.3,v-1.45,v+1.45,3.4,10,"tan");
      oval(66.5,v,10.4,1.14,1.25,1.55,"iv");
    }

    return {parts,unit,origin,bounds,colors};
  }
  function monacoEast(terrain) {
    const assets=[],props=[];

    function piece(label,u,v,size,base,bounds,make,options={}) {
      const model=monacoModel(size,u,v);
      make(model);
      assets.push({label,parts:model.parts,bounds,...options});
      props.push({label,at:[[u,v,size,309,null,1,base]]});
    }

    piece("mc-anorep",78,250,1.24,0,{radius:20,height:20},({box,oval,column,rod})=>{
      box(56,101,235,264,0,2.65,"ash");
      box(58,100,237,263,2.1,3,"iv");
      for(const u of [67,86]) {
        box(u-2.4,u+2.4,242.7,257.6,2.9,4.55,"ink");
        rod([u,242.8,4],[u,246.6,7.3],1.12,"steel");
        rod([u,257.2,4],[u,253.6,7.3],1.12,"steel");
      }
      oval(75.3,250,8.7,17.8,6.2,4.45,"sun");
      oval(74,250,5.6,12.6,3.73,2.63,"gold");
      box(87.15,95.35,248.8,251.2,7.35,9.75,"sun");
      for(const u of [68.55,79.15]) {
        column(u,250,11,6,3.9,3.6,"sun");
        oval(u,250,16.75,3.7,3.56,1.47,"sun");
        oval(u,253.9,14.15,2.17,1.3,2.05,"ink");
        oval(u-.28,254.92,14.44,1.1,.62,1.04,"sky");
      }
      box(90.1,96.8,249.1,250.9,6.9,11.4,"sun");
      for(const v of [247.15,252.85]) {
        rod([90.1,v,7.9],[97.8,v,7.9],.68,"gold");
        rod([90.1,v,11.2],[97.8,v,11.2],.68,"gold");
        rod([97.8,v,7.9],[97.8,v,11.2],.7,"gold");
      }
      rod([61.7,254.55,10],[88.4,254.55,8.95],.53,"gold");
      box(58.75,63.35,257.1,260.5,2.85,4.1,"ash");
      box(58.82,63.26,257.3,260.15,3.6,4.3,"iv");
    },{lattice:true});

    piece("mc-museum-sea-wall",-6,170,1.65,-35,{radius:31,height:25},({box})=>{
      box(-49,35,166.5,175,0,34.8,"tan");
      box(-48,34,171.6,175.6,2,9.3,"ash");
      box(-48,34,171.9,175.4,9.4,33.4,"iv");
      for(const z of [8.25,16.4,24.6,32.65]) {
        box(-49.3,35.2,173.2,176.2,z,z+1.5,"ash");
        for(let u=-44+(Math.round(z/7)%2)*3;u<33;u+=11) {
          box(u,u+1.2,174.6,176.15,z+1.4,z+6.1,"tan");
        }
      }
      for(const u of [-37,-18,1,21]) for(const z of [10.7,19.6]) {
        box(u-2.3,u+2.3,174.5,176.2,z,z+5.45,"ash");
      }
      box(-47.4,33.1,166.5,174.8,33.4,35.1,"tan");
    });

    const outbuildingGround=terrain.elevation(1043,304);
    piece("mc-pecheurs-annex",1043,304,1.5,outbuildingGround,{radius:26,height:17},({box,rod})=>{
      box(1022,1064,289,320,0,9.4,"iv");
      box(1022,1064.4,289,320,0,2,"ash");
      box(1063.5,1064.8,302.4,309,0,7.5,"sea");
      box(1045.4,1051.7,319.4,320.7,3.5,7.8,"sea");
      box(1020.6,1065.3,287.9,321.2,9.05,10.8,"clay");
      for(let rise=0;rise<5.55;rise+=1.25) {
        const step=rise*2.62;
        box(1020.8+rise*.26,1065.1-rise*.24,288.2+step,321-step,10.3+rise,12.15+rise,"red");
      }
      rod([1021.8,304.7,15.9],[1064.1,304.7,15.9],.86,"clay");
    });

    const treeShapes=[
      ["mc-parvis-tree",13,5.9,"moss"],
      ["mc-coast-pine",18,8.7,"moss"],
      ["mc-coast-shrub",6.7,4.9,"lime"],
    ];
    for(const [label,height,radius,color] of treeShapes) {
      const {parts,oval,rod}=monacoModel(1,0,0);
      rod([0,0,0],[-1.2,0,height*.77],.79,"wood");
      rod([-.8,0,height*.38],[4,1.4,height*.75],.65,"wood");
      for(const [u,v,scale,z,tone] of [[-2.2,0,.78,.78,"moss"],[2.7,1.6,.72,.83,color],
        [-1.3,-2.8,.66,.93,color],[.7,1,.64,.97,color]]) {
        oval(u,v,height*z,radius*scale,radius*scale*.87,radius*.36,tone);
      }
      assets.push({label,parts});
    }
    props.push({label:"mc-parvis-tree",at:[[120,269,1.06],[180,249,1.12],[308,272,1.0],[392,294,1.13]]});
    props.push({label:"mc-coast-pine",at:[[853,318,.94],[899,321,1.16],[969,326,.86],[1000,303,1.03],
      [1069,308,1.08],[1118,275,.88],[1151,247,.96],[933,270,.81]]});
    props.push({label:"mc-coast-shrub",at:[[146,267,.88],[170,246,.85],[206,260,.88],[281,273,1.01],
      [864,332,.86],[918,305,1.06],[933,329,.92],[982,334,1.02],[1040,338,.82],[1134,283,.93]]});

    return {assets,props};
  }
  function monacoTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const waterLevel=-105;
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }
    const quantize=z=>Math.round(z/cell)*cell;

    const cliff=[[-630,-22],[-490,9],[-328,48],[-220,99],[-138,138],[-65,189],[-15,224],[38,264],
      [103,277],[173,270],[234,269],[312,282],[375,308],[447,324],[517,353],[582,349],[653,372],
      [724,399],[797,411],[869,402],[944,419],[1020,407],[1105,369],[1197,302],[1271,198],[1394,46]];
    const paving=[[47,-203],[213,-219],[363,-221],[545,-242],[672,-225],[816,-211],[955,-203],
      [1012,-104],[1001,116],[988,207],[829,215],[651,226],[455,209],[265,209],[87,207],[42,199]];
    const front=[[71,-105],[137,-123],[252,-138],[375,-134],[391,105],[294,135],[177,135],[83,92]];
    const terrace=[[781,266],[879,262],[978,268],[1059,254],[1119,226],[1169,219],[1191,274],[1124,323],
      [1035,358],[927,373],[840,355],[789,328]];
    const terraceSeaEdge=[[784,331],[840,355],[927,373],[1035,358],[1124,323],[1191,274]];
    const planted=[[873,308],[933,290],[1035,290],[1088,289],[1043,318],[978,337],[917,346]];
    const garden=[[-62,-196],[59,-200],[119,-238],[179,-267],[266,-267],[345,-289],[411,-338],
      [377,-433],[266,-525],[123,-551],[-15,-451],[-97,-324]];
    const gardenBeds=[[[33,-261],[99,-248],[156,-273],[198,-302],[280,-313],[342,-328],[371,-372],
      [305,-439],[207,-479],[84,-466],[19,-436],[-18,-359]],
      [[71,-366],[117,-357],[174,-369],[226,-388],[276,-398],[287,-440],[224,-470],[142,-477],[77,-452],[42,-410]]];
    const outlook=[[209,-384],[231,-401],[259,-391],[270,-368],[246,-348],[219,-354]];
    const school=[[428,-392],[546,-440],[766,-421],[838,-338],[743,-291],[494,-298]];
    const townPads=[[445,606,-516,-419],[587,722,-475,-412],[478,535,-422,-325],[679,730,-425,-337],
      [756,873,-434,-345],[889,962,-389,-316],[966,1048,-380,-314],[1068,1134,-335,-253],
      [1093,1127,-259,-227]];
    const lowerWalk=cliff.flatMap(([u,v],i)=>i<3?[]:[[u+10,v+35+(i%4)*3,
      i===18||i===19?-59.5:quantize(-59-(i%3)*2.3)]]);
    const stair=[[823,335,-14],[815,365,-24.5],[841,391,-38.5],[824,420,-56],
      [808,446,-59.5],[807,452,-59.5]];
    const startRamp=[[767,269,0],[803,276,0],[849,302,-10.5],[885,333,-14],[934,352,-14],
      [1023,341,-14],[1102,307,-14],[1137,270,-14]];
    const displayPad=[51,108,229,274];
    const roadAt=v=>517+.15*v+13*Math.sin(v/145)+.0049*Math.max(0,v-205)**2;
    const gardenZ=v=>-Math.min(22,Math.max(0,(-v-230)*.113));
    const gardenRoute=[[86,-181],[71,-217],[77,-252],[120,-267],[154,-287],[212,-311],[252,-348],[191,-409],
      [130,-406],[109,-432],[55,-447]].map(([u,v])=>[u,v,gardenZ(v)]);
    const gardenSteps=[[148,-282],[178,-303],[217,-312],[247,-332],[275,-371],[230,-424]]
      .map(([u,v])=>[u,v,gardenZ(v)]);
    const roadLine=[...Array.from({length:69},(_,i)=>i*21-1116).map(v=>[roadAt(v),v,0]),[roadAt(332),332,0],
      [690,322,0],[744,307,0],[817,278,0],[879,254,0],[943,235,0],[1008,223,0],[1066,199,0],
      [1112,190,0],[1190,180,0],[1251,143,0],[1334,55,0],[1425,-24,0],[1504,-93,0]];
    const refuge=[[-155,18],[-146,26],[-115,34],[-47,43],[29,41],[87,32],[116,25],[130,19],
      [64,19],[-22,19],[-79,19]].map(([v,x])=>[roadAt(v)+x,v]);

    const colors={
      sea:'#2d6074',oceanMid:'#326779',oceanShelf:'#417985',oceanShallow:'#548d92',
      coastRock:'#9a9075',coastLight:'#b9aa8a',cliffDark:'#9a8d73',cliffFace:'#b6a98e',
      cliffPale:'#d0c2a8',cliffBed:'#bbae95',talus:'#a99c7d',
      levelSoil:'#a49a7c',rockGrass:'#899574',scrub:'#768667',gardenSoil:'#9e9070',
      gardenGreen:'#82916b',gardenShade:'#718461',gardenLight:'#969f75',
      soil:'#aa9b7e',stone:'#a89a80',stoneCoping:'#cabca0',terrace:'#c5ba9f',terraceShade:'#b5aa8e',
      pave:'#bcb9a7',paveWarm:'#c4bdaa',joint:'#aaa792',frontPave:'#cbc0aa',frontJoint:'#bfb49e',
      sill:'#e4d7bc',sillJoint:'#c2b296',promenade:'#cfc4ac',promenadeEdge:'#b8ad93',
      path:'#cbbd9f',pathJoint:'#b5a68b',court:'#c3b397',courtJoint:'#aa9a7e',
      cross:'#bebaae',crossJoint:'#aba89a',crossStripe:'#eee3c8',refuge:'#c8bdab',
      asphalt:'#838a85',asphaltWorn:'#8a908a',roadKerb:'#d5c8ae',roadGutter:'#a7a391',stop:'#f2e7d1',
      lowPave:'#ddd0b2',lowJoint:'#bbaa8c',lowKerb:'#8f826a',step:'#e0cfaf',stepLip:'#9f8f72',
    };
    const walkableMaterials=['ground','pave','paveWarm','joint','frontPave','frontJoint','sill','sillJoint',
      'promenade','promenadeEdge','path','pathJoint','court','courtJoint','cross','crossJoint','crossStripe',
      'refuge','roadKerb','roadGutter','stop','terrace','terraceShade','lowPave','lowJoint','lowKerb','step','stepLip'];
    const wet=new Set(['sea','oceanMid','oceanShelf','oceanShallow']);

    function inside(points) {
      const minU=Math.min(...points.map(p=>p[0])),maxU=Math.max(...points.map(p=>p[0]));
      const minV=Math.min(...points.map(p=>p[1])),maxV=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<minU||u>maxU||v<minV||v>maxV)return false;
        let hit=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))hit=!hit;
        }
        return hit;
      };
    }
    function path(points,reach) {
      const bins=new Map(),tile=105;
      let station=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],dx=a-u,dy=b-v;
        const length=Math.hypot(dx,dy),segment={u,v,z,dx,dy,dz:h-z,length,station};
        station+=length;
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const key=128*r+c;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const x=u-s.u,y=v-s.v,t=clamp((x*s.dx+y*s.dy)/(s.length*s.length));
          const d=(x-t*s.dx)**2+(y-t*s.dy)**2;
          if(d>=best)continue;
          best=d;
          hit={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.station+t*s.length,side:(s.dx*y-s.dy*x)/s.length};
        }
        return hit;
      };
    }
    function atU(points,u) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i],t=clamp((u-a[0])/(b[0]-a[0]));
      return mix(a[1],b[1],t);
    }
    const cliffAt=u=>atU(cliff,u);
    function shoreAt(u) {
      const toe=72+8*Math.sin(u/73)+6*Math.sin(u/39)+3*Math.sin(u/13);
      return Math.max(atU(lowerWalk,u)+25,cliffAt(u)+toe);
    }
    const parvis=inside(paving),inFront=inside(front),inTerrace=inside(terrace),inBed=inside(planted);
    const inGarden=inside(garden),gardenTier=gardenBeds.map(inside),inOutlook=inside(outlook),inSchool=inside(school);
    const inRefuge=inside(refuge),roads=path(roadLine,43),lowerAt=path(lowerWalk,25),stairsAt=path(stair,28);
    const eastRamp=path(startRamp,24),parkAt=path(gardenRoute,22),parkSteps=path(gardenSteps,14);
    const displayWalk=path([[116,129],[109,160],[98,192],[91,219],[80,237]],17);
    const routes=[
      [path([[81,8],[152,10],[243,13],[341,18],[449,8],[591,-1],[736,-16],[885,-20],[971,-8]],19),11,'promenade'],
      [path([[93,-130],[190,-167],[298,-187],[386,-184],[453,-169],[646,-169],[760,-183],[913,-189]],17),6,'promenade'],
      [path([[600,-213],[617,-228],[648,-289],[677,-331],[723,-340],[816,-356]],20),9,'path'],
      [path([[688,194],[729,218],[769,265],[853,283],[935,289],[1012,299]],21),9.6,'path'],
      [path([[588,-407],[646,-384],[686,-354],[726,-333],[799,-327],[866,-306],[932,-278],[1008,-251],[1118,-252]],18),8,'path'],
      [path([[1103,-249],[1118,-240],[1145,-227],[1168,-227]],11),5.5,'path'],
    ];
    const promenades=routes.slice(0,2);
    const onPad=(u,v,[a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d;
    const safe=(u,v)=>u>=46&&u<=951&&Math.abs(v)<=191.5;
    const northLevel=v=>-14*ease((-v-520)/360);
    const panel=(u,v,front)=>{
      const row=front?23:41,col=front?33:78;
      const a=mod(u+.045*v,col),b=mod(v+Math.floor(u/col)*(front?8:13),row);
      if(a<2.3||b<2.5)return front?'frontJoint':'joint';
      return front?'frontPave':hash(Math.floor(u/col),Math.floor(v/row))>.48?'paveWarm':'pave';
    };

    function sample(u,v) {
      const rim=cliffAt(u),coast=shoreAt(u),seaDistance=v-coast;
      if(seaDistance>=0) {
        const offshore=80+26*Math.sin(u/96)+12*Math.sin(u/64);
        const material=seaDistance<15?'oceanShallow':seaDistance<27?'oceanShelf':seaDistance<offshore?'oceanMid':'sea';
        return {z:waterLevel,material};
      }
      const coarse=noise(u/84,v/87),detail=noise(u/27,v/24);
      const ledge=atU(lowerWalk,u),crust=10+5*noise(u/38,43)+4*Math.sin(u/61);
      let z=0,material=coarse>.48?'levelSoil':'soil',face;
      if(v>rim) {
        const cut=(detail-.53)*3.5;
        const t=clamp((v-rim-crust)/(ledge-rim-crust));
        const rimToShelf=mix(-23,-59.5,t+.056*Math.sin(4*Math.PI*t));
        if(v<rim+crust)z=mix(0,-23,clamp((v-rim)/crust));
        else if(v<ledge)z=rimToShelf;
        else z=mix(-59.5,-105,clamp((v-ledge)/(coast-ledge)));
        z+=cut*ease((v-rim)/7)*ease((coast-v)/7);
        const down=-z+5.5*Math.sin(u/53)+5*(coarse-.5);
        const seam=mod(down,27);
        material=seam<4?'cliffBed':seam<15?'cliffFace':coarse>.53?'cliffPale':'cliffFace';
        if(seam<2.4&&coarse<.27)material='cliffDark';
        if(v>coast-9)material=detail>.51?'coastLight':'coastRock';
        if(v<ledge-13&&v>rim+6&&coarse<.36&&detail<.58)material='rockGrass';
        face=v>coast-9?material:coarse>.55?'cliffPale':'cliffFace';
      } else if(v>rim-30||v<-510) {
        material=coarse>.59?'scrub':coarse>.37?'rockGrass':'soil';
        if(v<-520)z=northLevel(v);
        if(v>rim-19)face='cliffFace';
      }

      const museumLedge=ease((u+69)/19)*ease((55-u)/20);
      if(museumLedge>0&&v>163) {
        const height=-35*ease((v-163)/11)*museumLedge;
        if(height<z) {
          z=height;
          material=detail>.35?'cliffPale':'cliffFace';
          face='cliffFace';
        }
      }
      if(u>776&&u<1196) {
        const terraceEdge=atU(terraceSeaEdge,u)-3.5;
        if(v>terraceEdge&&v<ledge+12) {
          const grade=-14-45.5*ease((v-terraceEdge)/(ledge-terraceEdge));
          const edgeBlend=ease((u-776)/30)*ease((1196-u)/41);
          const lowered=mix(z,Math.min(z,grade),edgeBlend);
          if(lowered<z) {
            z=lowered;
            material=v<terraceEdge+10?'talus':coarse>.54?'cliffPale':'cliffFace';
            face='cliffFace';
          }
        }
      }
      const baseWalk=lowerAt(u,v);
      if(baseWalk) {
        const parapet=baseWalk.side>0&&baseWalk.d>7.7&&baseWalk.d<11.2;
        z=mix(z,baseWalk.z,1-ease((baseWalk.d-10.5)/12));
        if(parapet) {
          z=baseWalk.z+3.5;
          material='lowKerb';
          face='stone';
        } else if(baseWalk.d<=8.6) {
          material=baseWalk.d>7?'lowKerb':mod(baseWalk.along,22)<3.6?'lowJoint':'lowPave';
          face='stone';
        }
      }
      if(inGarden(u,v)) {
        z=gardenZ(v);
        material=coarse<.53?'gardenShade':detail<.47?'gardenGreen':'gardenLight';
        if(gardenTier[0](u,v))material=detail>.56?'gardenLight':'gardenGreen';
        if(gardenTier[1](u,v))material=coarse>.52?'gardenGreen':'gardenShade';
      }
      const gardenPath=parkAt(u,v);
      if(gardenPath) {
        z=mix(z,gardenPath.z,1-ease((gardenPath.d-8)/13));
        if(gardenPath.d<8)material=gardenPath.d>6?'pathJoint':'path';
      }
      const gardenStep=parkSteps(u,v);
      if(gardenStep&&gardenStep.d<5.8) {
        z=gardenStep.z;
        material=mod(gardenStep.along,11)<3?'stepLip':'path';
        face='stone';
      }
      if(inOutlook(u,v)) {
        z=-17.5;
        material='path';
      }
      if(inSchool(u,v)||townPads.some(pad=>onPad(u,v,pad))) {
        z=0;
        material=mod(u+.1*v,55)<3?'courtJoint':'court';
      }
      if(inTerrace(u,v)) {
        z=-14;
        material=inBed(u,v)?(coarse>.54?'gardenSoil':'rockGrass'):
          mod(u-.16*v,39)<2.5?'terraceShade':'terrace';
        face='stone';
      }
      if(onPad(u,v,[1017,1069,283,326])) {
        z=-14;
        material='terrace';
        face='stone';
      }
      for(const [nearest,width,ink] of routes) {
        const hit=nearest(u,v);
        if(hit&&hit.d<width+2.8) {
          if(!inTerrace(u,v))z=0;
          material=hit.d<width?ink:ink==='path'?'pathJoint':'promenadeEdge';
        }
      }
      if(parvis(u,v)||safe(u,v)) {
        z=0;
        material=panel(u,v,inFront(u,v));
        for(const [nearest,width,ink] of promenades) {
          const hit=nearest(u,v);
          if(hit&&hit.d<width+2.8)material=hit.d<width?ink:'promenadeEdge';
        }
      }

      const ramp=eastRamp(u,v);
      if(ramp) {
        z=mix(z,ramp.z,1-ease((ramp.d-8)/14));
        if(ramp.d<8)material=ramp.d>5.5?'terraceShade':'path';
      }
      const steps=stairsAt(u,v);
      if(steps) {
        z=mix(z,steps.z,1-ease((steps.d-7.3)/13));
        if(steps.d<=7.3) {
          z=steps.z;
          const landing=steps.along<7||Math.abs(steps.along-31)<5||Math.abs(steps.along-68)<5;
          material=steps.along>110?'lowPave':landing?'step':steps.d>5.8||mod(steps.along,10.5)<3.5?'stepLip':'step';
          face='stone';
        }
      }

      const road=roads(u,v);
      if(road) {
        z=mix(z,northLevel(v),1-ease((road.d-27)/13));
        if(road.d<=27) {
          const stopLine=Math.abs(v)>196&&Math.abs(v)<204;
          if(road.d>20)material=road.d>23?'roadKerb':'roadGutter';
          else if(Math.abs(v)<=194) {
            const offset=u-roadAt(v);
            const stripe=v>=-81&&v<=96&&mod(v+81,33)<12.1&&offset>=-15&&offset<=14.8;
            material=stripe?'crossStripe':mod(v+4,28)<3.5?'crossJoint':'cross';
          } else if(stopLine&&road.d<16.9)material='stop';
          else material=coarse>.68?'asphaltWorn':'asphalt';
        }
      }
      if(inRefuge(u,v)) {
        z=0;
        material=mod(v+4,24)<2.9?'pathJoint':'refuge';
      }
      const display=displayWalk(u,v);
      if(display&&display.d<10) {
        z=0;
        material=display.d<7.3?'path':'pathJoint';
      }
      const [a,b,c,d]=displayPad;
      const margin=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
      if(margin<9&&v>=c) {
        z=mix(0,z,ease(margin/9));
        if(margin===0)material=v>268.5?'stoneCoping':'frontPave';
        if(v>268.5)face='cliffFace';
      }
      if(onPad(u,v,[-55,78,-164,163])) {
        z=0;
        material='frontPave';
      }
      if(u>=68&&u<=98&&Math.abs(v)<=25) {
        z=0;
        material=u>=76&&u<90&&Math.abs(v)<=16?(mod(u-76,7)<2.8?'sillJoint':'sill'):'frontPave';
      }
      return {z,material,face};
    }

    const half=353,width=2*half+1,area=width*width,origin=34;
    const sampleU=u=>500+Math.round((u-500)/cell)*cell;
    const sampleV=v=>-Math.round(-v/cell)*cell;
    const terrain={base:'land',color:colors.sea,colors,walkableMaterials,sample,lowerWalk,stairs:stair,
      cliffAt,shoreAt,waterLevel,roadAt,
      elevation(u,v) {return quantize(sample(sampleU(u),sampleV(v)).z);},
      features:[{shape:'area',level:0,material:'pave',points:paving.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[],waterColors=[],shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const shades=[.67,.79,.89,1,1.05].map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(wet.has(name))waterColors.push(...shades);
          if(name==='oceanShallow'||name==='oceanShelf')shallowWaterColors.push(...shades);
        }
        const height=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        const still=new Set([...walkableMaterials,...wet]);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material,face}=sample(u,v),slot=palette[material];
          const h=height[i]=origin+Math.round(z/cell);
          top[i]=slot+(hash(r,c)>.94&&!still.has(material)?4:3);
          walls[i]=face?palette[face]:slot;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const rocky=new Set([palette.cliffDark,palette.cliffFace,palette.cliffPale,palette.cliffBed,palette.coastRock,palette.coastLight]);
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          const slot=walls[i];
          if(slot===palette.stone) {
            const joint=h%3===0||mod(r-c+Math.floor(h/3)*3,8)===0;
            return slot+(joint?1:3);
          }
          if(!rocky.has(slot))return slot+2;
          const dip=Math.floor(1.8*Math.sin(r/24)+1.1*Math.sin(r/10));
          const seam=mod(h+dip,8);
          return slot+(seam===0?1:seam===1?2:3);
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half+Math.round(-v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]]??null;
        }
        return {...baked,materialAt,waterColors,shallowWaterColors,waterLevel,cliffAt,shoreAt,lowerWalk,
          isWater(u,v) {return wet.has(materialAt(u,v));}};
      },
    };
    return {terrain,assets:[],props:[]};
  }
  function monacoScenery(terrain) {
    const assets=[],props=[];
    const colors={
      iv:["#ac9279","#cab094","#e2cbae"], foam:["#bb9f80","#dbbf9c","#edd4b5"],
      tan:["#a68e75","#c1a78b","#d7bd9f"], ash:["#878379","#a59e8d","#bfb4a1"],
      apr:["#ae8b76","#caa18c","#e4bca0"], sun:["#b3946d","#d2b38a","#e4c99f"],
      clay:["#8e5948","#ad6e56","#c8886b"], red:["#8d5547","#a46652","#c3846a"],
      tea:["#8c604c","#a97559","#c58d6b"], wood:["#5d5142","#76664d","#978269"],
      deep:["#505154","#626460","#7b7a70"], ink:["#414742","#525b50","#667363"],
      moss:["#496144","#5d7651","#768a63"], lime:["#5b704d","#728658","#8a9b69"],
      plum:["#425641","#536848","#697b54"],
      sea:["#44635c","#5d8172","#7b9a83"], steel:["#656d63","#7e8879","#98a092"],
    };
    const fixed=n=>+n.toFixed(3);
    const recipe=(kind,values,color)=>`${kind} ${values.map(fixed).join(" ")} ${color}`;

    function model(label,u,v,size,z,radius,height) {
      const parts=[];
      const local=(a,b,h)=>[(v-b)/size,(a-u)/size,(h-z)/size];
      function block(a,b,c,d,lo,hi,color) {
        parts.push(recipe("b",[...local((a+b)/2,(c+d)/2,(lo+hi)/2),(d-c)/(2*size),
          (b-a)/(2*size),(hi-lo)/(2*size),0],color));
      }
      function line(a,b,r,color) {
        parts.push(recipe("l",[...local(...a),...local(...b),r/size],color));
      }
      function oval(a,b,h,ra,rb,rh,color) {
        parts.push(recipe("e",[...local(a,b,h),rb/size,ra/size,rh/size],color));
      }
      assets.push({label,parts,colors,bounds:{radius,height},surface:false});
      props.push({label,at:[[u,v,size,309,null,1,z]]});
      return {block,line,oval};
    }

    function tiles({block,line},a,b,c,d,eave,rise,roof,hip,across) {
      const layers=Math.ceil(rise/1.7), step=rise/layers;
      const middle=(across?a+b:c+d)/2;
      for(let i=0;i<layers;i++) {
        const t=i/layers,z=eave+i*step;
        if(across) {
          const left=c+hip*t,right=d-hip*t;
          block(a+(middle-a)*t,middle+.2,left,right,z-.38,z+step+.38,roof);
          block(middle-.2,b-(b-middle)*t,left,right,z-.38,z+step+.38,i%5===1?"clay":"tea");
        } else {
          const left=a+hip*t,right=b-hip*t;
          block(left,right,c+(middle-c)*t,middle+.2,z-.38,z+step+.38,roof);
          block(left,right,middle-.2,d-(d-middle)*t,z-.38,z+step+.38,i%5===2?"clay":roof);
        }
      }
      if(across)line([middle,c+hip,eave+rise],[middle,d-hip,eave+rise],.95,"clay");
      else line([a+hip,middle,eave+rise],[b-hip,middle,eave+rise],.95,"tea");
    }

    function facade({block,line},a,b,c,d,eave,floors,bays,skin,shutters,balcony,entry) {
      block(a,b,c,d,-3.5,eave,skin);
      block(a-.25,b+.25,c-.28,d+.28,-3.5,2.75,"ash");
      block(a-.75,b+.75,c-.85,d+.85,eave-2.9,eave-.1,"foam");
      block(a-.8,b+.8,c-.86,d+.86,eave-.95,eave+.85,"tan");
      const spacing=(b-a-13)/bays;
      for(let i=0;i<floors;i++) {
        const step=(eave-6)/floors,z=4.9+i*step,h=Math.min(9.5,step-1.5);
        for(let j=0;j<bays;j++) {
          const u=a+6.5+(j+.5)*spacing;
          const width=Math.min(6.3,spacing*.45);
          if(i===0&&j===Math.floor(bays/2)&&entry) continue;
          block(u-width*.5-1.25,u+width*.5+1.25,d-1,d+1.45,z-.8,z+h+1.15,"foam");
          block(u-width*.5,u+width*.5,d-1.5,d+1.8,z,z+h,"deep");
          block(u-width*.5-2,u-width*.5-.1,d-1,d+1.6,z+.3,z+h-.3,shutters);
          block(u+width*.5+.2,u+width*.5+2.05,d-1,d+1.6,z+.32,z+h-.2,shutters);
          line([u-width*.5-1.2,d+1.1,z-.65],[u+width*.5+1.2,d+1.1,z-.65],.83,"foam");
          if(balcony && i===1 && j>0 && j<bays-1) {
            const r=width*.55+1.8;
            block(u-r,u+r,d-.3,d+4.55,z-1.25,z+.22,"ash");
            line([u-r,d+4,z+3.45],[u+r,d+4,z+3.45],.75,"ink");
            for(const w of [-r,0,r])line([u+w,d+4,z-.2],[u+w,d+4,z+3.6],.61,"deep");
          }
        }
        for (let j=0;j<2;j++) {
          const v=c+(d-c)*(.30+j*.38);
          block(b-.95,b+1.2,v-3.65,v+3.65,z-.6,z+h+.7,"foam");
          block(b-1.5,b+1.6,v-2.45,v+2.45,z,z+h,"deep");
        }
      }
      if(entry) {
        const u=a+6.5+(Math.floor(bays/2)+.5)*spacing;
        block(u-5.5,u+5.5,d-1.6,d+2.2,0,11,"tan");
        block(u-3.4,u+3.4,d-1.3,d+2.55,0,9.1,"wood");
        block(u-4.7,u+4.7,d-1.2,d+2.6,9.8,11.7,"foam");
        if(entry==="arch") {
          block(u-4.2,u+4.2,d-.4,d+2.5,11.5,13.3,"foam");
          block(u-2.4,u+2.4,d-.4,d+2.8,10.1,12.0,"wood");
        }
        block(u-5.4,u+5.4,d-.75,d+3.05,-3.5,.6,"ash");
      }
    }

    // The avenue turns below the first rows. Small shifts in eaves and depth follow the parcel lines.
    const blocks=[
      {id:"upper-avenue",box:[449,600,-512,-423],units:[
        [449,497,-502,-426,34,10,3,3,"sun","clay","sea",false,"arch",true],
        [497,553,-511,-423,36,11.5,3,4,"iv","red","moss",false,"arch",false],
        [553,600,-507,-425,34,10.5,3,3,"foam","clay","sea",false,"arch",false],
      ]},
      {id:"upper-run",box:[600,718,-471,-416],units:[
        [600,639,-465,-416,37,12.2,3,3,"apr","tea","moss",true,"door",false],
        [639,679,-469,-417,40,11,4,3,"sun","red","sea",true,"door",true],
        [679,718,-471,-416,38.5,11.9,3,3,"iv","clay","sea",false,"door",false],
      ]},
      {id:"court-west",box:[482,531,-417,-329],units:[
        [482,531,-417,-329,25,9.4,2,3,"foam","tea","sea",false,"arch",true],
      ]},
      {id:"court-east",box:[683,726,-416,-341],units:[
        [683,726,-416,-341,24,8.4,2,3,"sun","clay","moss",false,"door",true],
      ]},
      {id:"alley-west",box:[760,869,-430,-349],units:[
        [760,796,-430,-353,29,11.3,3,2,"iv","red","sea",true,"door",true],
        [796,832,-425,-349,32,12.3,3,2,"apr","clay","moss",false,"door",false],
        [832,869,-420,-350,30,11.7,3,2,"foam","tea","sea",true,"door",true],
      ]},
      {id:"alley-turn",box:[893,958,-385,-320],units:[
        [893,923,-385,-323,27,10.5,2,2,"sun","clay","moss",false,"arch",true],
        [923,958,-382,-320,29.2,8.9,3,2,"iv","red","sea",false,"door",true],
      ]},
      {id:"alley-north",box:[970,1044,-376,-318],units:[
        [970,1009,-376,-318,34,12.2,3,2,"foam","tea","sea",true,"arch",false],
        [1009,1044,-373,-319,32,12,3,2,"apr","red","moss",false,"door",true],
      ]},
      {id:"lane-end",box:[1072,1130,-330,-257],units:[
        [1072,1130,-330,-257,19.3,7.9,2,3,"foam","tea","sea",false,"door",false],
      ]},
    ];
    for(const {id,box:[a,b,c,d],units} of blocks) {
      const unit=2.35;
      const house=model(`mo-town-${id}`,(a+b)/2,(c+d)/2,unit,-3.5,
        Math.ceil(Math.max(b-a,d-c)/(2*unit))+4,29);
      for(const [u0,u1,v0,v1,eave,rise,floors,bays,skin,roof,shutters,balcony,entry,across] of units) {
        facade(house,u0,u1,v0,v1,eave,floors,bays,skin,shutters,balcony,entry);
        const hip=Math.min(12,(across?v1-v0:u1-u0)*.19);
        tiles(house,u0-1.5,u1+1.5,v0-1.35,v1+1.35,eave,rise,roof,hip,across);
        const u=u0+(u1-u0)*.65,v=v0+(v1-v0)*.57,z=eave+rise*.73;
        house.block(u-1.7,u+2.2,v-1.5,v+1.7,z,eave+rise+3.5,"iv");
        house.block(u-2,u+2.6,v-1.9,v+2,eave+rise+2.8,eave+rise+4.1,"red");
      }
    }

    function vegetation(name,parts,radius,height) {
      assets.push({label:`mo-plant-${name}`,parts,colors,bounds:{radius,height},surface:false});
      return `mo-plant-${name}`;
    }
    const crown=(x,y,z,rx,ry,rz,color)=>recipe("e",[x,y,z,rx,ry,rz],color);
    const twig=(a,b,r,color="wood")=>recipe("l",[...a,...b,r],color);
    const pine=vegetation("wind-pine",[
      twig([0,0,0],[-2,1,11],2.1),twig([-2,1,10],[1.6,1.5,24],1.55),
      twig([-1.5,1,10],[-8,5,18],1.41),twig([.1,1,13],[9,-4,21],1.56),
      twig([.5,1,16],[-1,-7,23],1.22),twig([1,1,16],[4.4,7.5,22],1.17),
      crown(-9,4,21,7.7,6.7,4.4,"plum"),crown(8,-4,23.3,11,7.8,5,"moss"),
      crown(-2,-6,25.2,9,8.25,4.6,"lime"),crown(-4.5,2,26.7,8.3,9,5.1,"moss"),
      crown(5.1,6.5,25.8,8.3,5.9,4.1,"moss"),crown(2,-2,29,8,6,3.85,"lime"),
    ],24,37);
    const pineTall=vegetation("high-pine",[
      twig([0,0,0],[1.1,-1.3,15],1.55),twig([1.1,-1.3,15],[-1,1.6,27],1.45),
      twig([1,-1.3,15],[7,-5,22],1.34),twig([1,-1,13],[-7,6.5,22],1.37),
      crown(7.7,-6,25,8,7.14,5.1,"moss"),crown(-5.5,6,24,9.4,7,4.5,"plum"),
      crown(-3,-1.2,27.5,10.6,10,5.5,"moss"),crown(1.9,4.5,30,8,6,3.75,"lime"),
    ],21,37);
    const broad=vegetation("carob",[
      twig([0,0,0],[.85,0,9],1.67),twig([.7,0,6],[-3.4,1,12],1.18),twig([.8,0,6],[5.6,-1,10.6],1.27),
      crown(-4,1.5,11,7.7,6.1,4.5,"plum"),crown(5,-2,12,8.2,7.3,5.55,"moss"),
      crown(.5,1.5,15,7.9,6.25,4.25,"lime"),crown(2.1,5.25,13,6.3,5.4,5,"moss"),
    ],17,23);
    const hedge=vegetation("maquis",[
      crown(-2,0,2.9,5.6,4.9,3.6,"plum"),crown(3.8,0,3.4,5.8,4.9,4.1,"moss"),
      crown(0,1.75,5.35,5.65,4.7,2.8,"lime"),
    ],13,12);
    const agave=vegetation("agave",[
      ...[0,1,2,3,4,5,6].map((i)=>{
        const theta=i*Math.PI*2/7, x=Math.cos(theta),y=Math.sin(theta);
        return twig([0,0,.75],[x*(i%2?6.8:4.6),y*(i%2?6.8:4.6),i%2?4.8:7.5],1.15,i%2?"moss":"sea");
      }),crown(0,0,1.6,3.3,3.1,2.1,"plum"),
    ],10,12);
    assets.push({label:"mo-town-tree-bed",parts:[
      recipe("b",[0,0,1,6.7,5.2,1.15,1.6],"ash"),
      recipe("b",[0,0,1.65,5.05,3.75,.58,.9],"wood"),
    ],colors,bounds:{radius:11,height:6},surface:false});

    function plant(label,u,v,size,angle=309) {
      const z=terrain.elevation(u,v);
      props.push({label,at:[[u,v,size,angle,null,1,z]]});
    }
    const pines=[
      [55,-252,.83,302],[112,-244,.79,351],[124,-296,.96,295],[142,-320,.95,327],
      [171,-341,1.05,273],[204,-349,.94,316],[254,-410,.83,287],[219,-448,1.06,336],
      [172,-468,.87,318],[133,-437,.98,326],[84,-400,.96,271],[38,-375,.96,320],
      [53,-325,.89,354],[69,-298,.72,278],[311,-422,1.01,317],[332,-452,.87,277],
      [359,-463,.99,337],[384,-411,.76,325],[-12,-329,.85,295],
    ];
    pines.forEach(([u,v,size,angle],i)=>plant(i%4===1?pineTall:pine,u,v,size,angle));
    for (const [u,v,size] of [[31,-309,.79],[155,-270,.73],[276,-319,.8],[329,-345,.84],[284,-462,.76],
      [109,-472,.82],[83,-430,.72],[14,-385,.78],[113,-338,.81],[189,-390,.68]]) plant(broad,u,v,size);
    for (const [u,v,size] of [[25,-268,.74],[78,-281,.8],[130,-309,.91],[190,-324,.75],[271,-345,1],
      [285,-363,.86],[181,-444,.72],[149,-452,.83],[51,-419,.84],[55,-387,.8],[365,-391,.88],[304,-395,.81]])
      plant(hedge,u,v,size);
    for (const [u,v] of [[65,-340],[185,-419],[211,-419],[283,-394],[117,-388]]) plant(agave,u,v,.85);
    for (const [u,v,size] of [[379,-396,1.06],[549,-370,.77],[573,-367,.94],[652,-360,.85],[744,-363,.71],
      [787,-307,.86],[861,-290,.77],[891,-277,.73],[957,-255,.75],[1003,-302,.76],[1146,-257,.83]]) {
      if(/^court/.test(terrain.sample(u,v).material)) plant("mo-town-tree-bed",u,v,1);
      plant(broad,u,v,size);
    }

    const u=235,v=-380,z=terrain.elevation(u,v);
    const outlook=model("mo-garden-navigator",u,v,.8,z,17,30);
    outlook.block(u-4.6,u+4.5,v-4.8,v+4.8,z,z+1.7,"ash");
    outlook.block(u-3.8,u+3.9,v-3.65,v+3.7,z+1.5,z+5.2,"tan");
    outlook.block(u-4.1,u+4.2,v-4.05,v+4.15,z+5.1,z+6.15,"foam");
    outlook.line([u-1.65,v+.65,z+6],[u-.65,v+.55,z+10.6],1.08,"sea");
    outlook.line([u+1.55,v-1.4,z+6],[u+.62,v+.05,z+10.8],1.08,"sea");
    outlook.oval(u,v+.1,z+12.3,1.95,1.48,2.67,"sea");
    outlook.oval(u-.05,v-.55,z+16.1,1.29,1.15,1.4,"sea");
    outlook.line([u-1.55,v+.04,z+13.4],[u-2.55,v-3.45,z+12.1],.73,"sea");
    outlook.line([u+1.55,v-.25,z+13.4],[u+2.05,v-3.45,z+11.8],.74,"sea");
    outlook.line([u,v-3.55,z+6],[u,v-3.55,z+10.5],.85,"sea");
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4,b=(i+1)*Math.PI/4,round=t=>[u+2.38*Math.cos(t),v-3.65,z+10.2+2.38*Math.sin(t)];
      outlook.line(round(a),round(b),.53,"sea");
    }
    outlook.line([u-1.7,v-3.65,z+10.25],[u+1.72,v-3.65,z+10.25],.56,"sea");

    const rail=[[212,-384],[232,-398],[256,-389]];
    const foot=rail.map(([a,b])=>[a,b,terrain.elevation(a,b)]);
    const railBase=Math.min(...foot.map(point=>point[2]))-1.6;
    const edge=model("mo-garden-lookout-edge",u,v,1.06,railBase,32,19);
    for(let i=1;i<foot.length;i++) {
      const a=foot[i-1],b=foot[i];
      const layers=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3.5);
      let prior=null;
      for(let k=0;k<=layers;k++) {
        const q=k/layers,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,ground=terrain.elevation(x,y);
        if(prior) {
          edge.line(prior,[x,y,ground+1.2],1.42,"tan");
          edge.line([prior[0],prior[1],prior[2]+1.4],[x,y,ground+2.6],.94,"foam");
        }
        prior=[x,y,ground+1.2];
      }
    }
    return {assets,props};
  }
  function monacoWaterMotion(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const wet=new Set(ground.waterColors.map(pack));
    const shallow=new Set(ground.shallowWaterColors.map(pack));
    const masks=new WeakMap(), waterZ=ground.waterLevel;
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const glints=[];
    for(let i=0;i<34;i++)for(let j=0;j<15;j++) {
      const seed=i*47+j*13;
      const u=-995+i*79+24*Math.sin(seed*.91);
      const v=ground.shoreAt(u)+44+j*49+19*Math.cos(seed*1.63);
      glints.push({u,v,phase:seed*.97,length:8+(seed*19%22),slope:-.47+.21*Math.sin(seed),bright:seed%9===0});
    }

    return (ctx,scene,seconds)=>{
      if(seconds==null)return;
      const {width,height,scale,middle}=scene;
      let mask=masks.get(scene);
      if(!mask) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        mask=Uint8Array.from(pixels,color=>!wet.has(color)?0:shallow.has(color)?2:1);
        masks.set(scene,mask);
      }

      function stripe(group,length,opacity,place) {
        let previous=-1;
        for(let d=0;d<length;d+=1.5) {
          const [u,v]=place(d);
          const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-waterZ)*scale);
          const pixel=y*width+x;
          if(x<0||x>=width||y<0||y>=height||pixel===previous||mask[pixel]!==group||!ground.isWater(u,v))continue;
          ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
          ctx.fillRect(x,y,1,1);
          previous=pixel;
        }
      }

      ctx.save();
      for(const glint of glints) {
        const phase=glint.phase+seconds*.69;
        const u=glint.u+3.7*Math.cos(phase),v=glint.v+8.1*Math.sin(phase);
        const pulse=.55+.45*Math.cos(phase+.45);
        const opacity=(glint.bright?.28:.19)*pulse;
        ctx.fillStyle=glint.bright?'#90b9bf':'#73a3ae';
        stripe(1,glint.length,opacity,d=>[u+d,v+d*glint.slope+.8*Math.sin(d*.27+phase)]);
      }

      for(let i=0;i<39;i++) {
        const start=-965+i*67+13*Math.sin(i*1.61),length=18+i*13%29;
        const phase=(seconds*(.158+i%3*.012)+i*.314)%1;
        const reach=8.4+(1-phase)*16;
        const opacity=(i%5===0?.43:.34)*Math.sin(Math.PI*phase);
        ctx.fillStyle=i%5===0?'#a9ccc5':'#8fb9b7';
        stripe(2,length,opacity,d=>{
          const u=start+d;
          const v=ground.shoreAt(u)+reach+1.45*Math.sin(u/27+i)+1.1*Math.sin(d*.15);
          return [u,v];
        });
      }
      ctx.restore();
    };
  }

  function monacoFrames(renderer,fallback,assets) {
    const indices=new Map(), palettes=new Map();
    function palette(overrides) {
      if(!palettes.has(overrides)) {
        const pixels=[0];
        for(const [material,ramp] of Object.entries({...pigments,...overrides})) {
          if(!indices.has(material)) {
            const bright=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${material}`).data);
            if(bright<3) throw new Error(`モナコの未定義の素材 ${material}`);
            indices.set(material,bright-2);
          }
          for(const [tone,shade] of ramp.entries()) {
            const rgb=parseInt(shade.slice(1),16);
            pixels[indices.get(material)+tone]=(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
          }
        }
        palettes.set(overrides,pixels);
      }
      return palettes.get(overrides);
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,recipe:asset.parts.join(";"),palette:palette(asset.colors),frames:new Map(),
    }]));
    function frame(label,angle,projectedSize,stretch=1) {
      const asset=models.get(label);
      if(!asset)return fallback(label,angle,projectedSize,stretch);
      const cell=asset.lattice?1.2:1.7;
      const resolution=Math.max(.125,Math.min(1.5,Math.round(projectedSize/cell*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
      if(!asset.frames.has(key)) {
        const radius=asset.bounds?.radius??36, height=asset.bounds?.height??64;
        const bounds={radius:Math.ceil(radius*resolution*Math.max(1,stretch))+2,
          height:Math.ceil(height*resolution)+2};
        const volume=renderer.sculpt(asset.recipe,resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.palette},angle,
          {depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    }
    return {frame,palette};
  }

  function fortStamp(renderer,camera,fort,pixelColors) {
    const radians=camera.heading*Math.PI/180, forward=fort.origin-76;
    const side=-forward*Math.sin(radians), depth=forward*Math.cos(radians)*camera.pitch;
    const volume=renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*dot),
        Math.round(y+depth*scale-volume.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  const fort=monacoMuseum();
  const land=monacoTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:33,key:"monaco",place:"モナコ",name:"海洋博物館とロシェの海岸",
    site:"モナコ旧市街、アヴェニュー・サン＝マルタンとペシュール側の海岸",
    landmark:"海洋博物館北西面の公開アーチ戸",
    description:"海洋博物館の石のアーチ戸を出ると、サン＝マルタン通りの横断歩道と旧市街が続く。前庭の東には黄色い潜水艇ANOREP I、西には松の庭園があり、ペシュール側の石段を下ると石灰岩の崖に沿う海岸歩道に出る。2025年夏を基準に、前庭と横断を広げ、崖と海の高低差を画面に合わせた。",
    sources:[
      ["海洋博物館・建物の来歴と北西の公開玄関","https://musee.oceano.org/visite-virtuelle/chapitre-1-le-temple-de-la-mer/"],
      ["海洋博物館・2025年の玄関と敷地案内","https://musee.oceano.org/wp-content/uploads/sites/2/2025/03/Brochure_Groupes2025-MED2050MAJ2025_071222_FR_Vnum.pdf#page=5"],
      ["モナコ政府・前庭と道路の正射画像","https://tiles.arcgis.com/tiles/DkYiS0lDHb5soLgl/arcgis/rest/services/SIGM_Orthophoto_2020_WGS84_2/MapServer"],
      ["2025年8月の正射画像撮影記録","https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/0/2443481?f=pjson"],
      ["フランス政府・展示艇ANOREP I の側面写真","https://www.ecologie.gouv.fr/sites/default/files/documents/30.05.2025_DP_La_Baleine_UNOC3.pdf#page=10"],
      ["アルプ＝マリティーム県・サン＝マルタン庭園の植生と斜面","https://randoxygene.departement06.fr/annuaire-general/jardins-saint-martin-sainte-barbe"],
      ["モナコ官報・ペシュールの段丘と歩行者の通り道","https://journaldemonaco.gouv.mc/en/Journaux/2025/Journal-8749/Arrete-Municipal-n-2025-2748-du-26-mai-2025-reglementant-la-circulation-des-pietons-et-des-vehicules-a-l-occasion-de-travaux-d-interet-public"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,monacoEast(terrain),monacoScenery(terrain)];
      const assets=layers.flatMap(layer=>layer.assets??[]);
      const props=layers.flatMap(layer=>layer.props??[]);
      const {frame,palette}=monacoFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scenery=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const {label,parts,surface,angle=heading} of assets) model(label,parts,angle,surface);
      for(const prop of props) for(const [u,v,size,angle=prop.angle??heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scenery.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const seaMotion=monacoWaterMotion(ground,art.camera);
      return {...scenery,name:this.name,description:this.description,terrain:ground,hasMotion:true,
        paintMotion(ctx,view,seconds) {
          seaMotion(ctx,view,seconds);
          scenery.paintMotion(ctx,view,seconds);
        },
        drawEnemyFort:fortStamp(renderer,art.camera,fort,palette(fort.colors)),
      };
    },
  });
})();
