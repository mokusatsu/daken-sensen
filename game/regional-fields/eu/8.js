"use strict";

(() => {

  const luxembourgMasonry={
    tan:["#a79575","#c7b391","#dbc7a4"],
    iv:["#b1a086","#d2c0a0","#e8d7b5"],
    foam:["#bcae96","#d9caac","#e8dbbd"],
    ash:["#8b8170","#a29983","#bbb09a"],
    clay:["#9b7f70","#b59882","#cfad96"],
    slate:["#4e4f54","#5b5d62","#68696f"],
    steel:["#5e5d61","#717177","#86868a"],
    deep:["#38383e","#4b4b50","#606165"],
    ink:["#2c2a2c","#403b38","#544c43"],
    sea:["#3e494c","#566267","#747f80"],
    wood:["#574c42","#71614f","#88735d"],
  };

  function luxembourgModel(unit,[originU,originV]) {
    const parts=[];
    const xyz=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function shape(type,values,material) {
      parts.push(`${type} ${values.map(value=>Number(value.toFixed(4))).join(" ")} ${material}`);
    }
    function box(u0,u1,v0,v1,z0,z1,material,round=0) {
      if(u1<=u0||v1<=v0||z1<=z0)return;
      shape("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),
        (u1-u0)/(2*unit),(z1-z0)/(2*unit),round],material);
    }
    function rod(a,b,radius,material) {
      shape("l",[...xyz(...a),...xyz(...b),radius/unit],material);
    }
    function oval(u,v,z,ru,rv,rz,material) {
      shape("e",[...xyz(u,v,z),rv/unit,ru/unit,rz/unit],material);
    }
    function arch(axis,face,depth,center,width,base,spring,top,material) {
      const layer=(left,right,low,high)=>{
        if(axis==="u")box(face-depth/2,face+depth/2,left,right,low,high,material);
        else box(left,right,face-depth/2,face+depth/2,low,high,material);
      };
      layer(center-width/2,center+width/2,base,spring,material);
      for(let z=spring;z<top;z+=unit) {
        const end=Math.min(top,z+unit);
        const t=((z+end)/2-spring)/(top-spring);
        const r=width/2*Math.sqrt(Math.max(0,1-t*t));
        layer(center-r,center+r,z-.12,end+.12,material);
      }
    }
    function roof(u0,u1,v0,v1,eave,ridge,insetU,insetV,material="slate") {
      for(let z=eave;z<ridge;z+=unit) {
        const t=(z-eave)/(ridge-eave);
        box(u0+insetU*t,u1-insetU*t,v0+insetV*t,v1-insetV*t,z-.14,
          Math.min(ridge,z+unit+.14),material);
      }
    }
    return {parts,box,rod,oval,arch,roof};
  }

  const luxembourgBruch=(()=>{
    const unit=1.8, origin=[40,0], bounds={radius:62,height:47}, sill=76;
    const {parts,box,arch,roof}=luxembourgModel(unit,origin);

    // Robert Bruch faces the Parvis across its original center door.
    box(11,73.4,-103.5,103.5,0,4.4,"ash");
    box(13,72.3,-102.5,102.5,3.1,53.7,"tan");
    box(13,73,-101.8,101.8,3.2,52.4,"iv");
    for(const v of [-99.6,99.6]) {
      box(11.9,73.5,v-3.2,v+3.2,3.5,53.8,"ash");
      for(let z=5.5;z<52;z+=4.5) {
        const reach=Math.round(z/4.5)%2===0?4.28:3.16;
        box(72.1,74,v-reach,v+reach,z,z+3,"foam");
        box(12.1,17.8,v-reach,v+reach,z,z+3,"tan");
        box(66.1,72.8,v-reach,v+reach,z,z+3,"foam");
      }
    }
    box(12,73.8,-103,103,14.1,15.6,"ash");
    box(10,73.9,-105.1,105.1,51.3,54.5,"ash");
    box(9.5,74.5,-106,106,53.2,55.8,"deep");
    roof(9.7,74.5,-105.8,105.8,55.1,75.5,29.7,25,"slate");
    box(40.1,44,65,68.8,73.4,77,"ash");

    // Small pairs of vents sit in the dark slope, below the long hip ridge.
    for(const v of [-82,-71,-38,-27,21,32,72,83]) {
      const u=60.3, z=65.2-Math.max(0,Math.abs(v)-80)*.17;
      box(u-5,u+1,v-2.5,v+2.5,z-3.6,z+.9,"deep");
      roof(u-4.3,u+2,v-3.0,v+3.0,z-.1,z+2.4,.65,2.3,"steel");
    }

    for(const z of [4.2,16.9,28.8,40.5]) {
      for(const v of [-91,-67.5,-45,-22.4,-3.8,3.8,22.4,45,67.5,91]) {
        if(z===4.2&&Math.abs(v)<4)continue;
        arch("u",72.3,3.0,v,6.3,z,z+5.7,z+8.8,"foam");
        arch("u",72.0,6.2,v,4.4,z+.55,z+5.5,z+7.65,"void");
        arch("u",70.6,4.8,v,4.45,z+.35,z+5.55,z+7.5,"sea");
        box(71.6,73.2,v-3.55,v+3.55,z-.45,z+.85,"ash");
      }
      for(const u of [22,42,62]) {
        arch("v",102.35,3.5,u,6.8,z,z+5.75,z+8.7,"tan");
        arch("v",102.3,4.9,u,4.7,z+.3,z+5.5,z+7.45,"void");
        box(u-1.85,u+1.85,97.9,102.2,z+.8,z+6.15,"sea");
        box(u-3.68,u+3.68,101.8,104,z-.35,z+.95,"ash");
      }
    }

    arch("u",72.3,4.45,0,28.7,0,11.6,24.65,"ash");
    arch("u",73.4,4.75,0,26.3,0,11.6,23.1,"foam");
    arch("u",72.8,9.9,0,20.9,-.1,11.3,20.4,"void");
    arch("u",71.85,5.65,0,20.2,-.05,11.4,20.1,"ink");
    arch("u",70.3,5.8,0,15.3,.3,10.65,18.0,"ink");
    box(70,74.2,-.66,.66,1.2,10.3,"wood");
    box(69.9,74.1,-8.6,8.6,10.0,11.45,"wood");
    box(68.4,73.3,-10.8,10.8,-.16,1.23,"foam");

    function stamp(renderer,camera,palette) {
      const yaw=camera.heading*Math.PI/180, offset=origin[0]-sill-4.6;
      const side=-offset*Math.sin(yaw),depth=offset*Math.cos(yaw)*camera.pitch;
      const volume=renderer.sculpt(parts.join(";"),1,1,bounds);
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...volume,pixelColors:palette(renderer,luxembourgMasonry)},camera.heading);
      return (ctx,x,y,scale)=>{
        const pixel=unit*scale;
        ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
          Math.round(y+depth*scale-volume.floor*pixel),Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
      };
    }

    return {parts,unit,stamp};
  })();

  function luxembourgGrounds(ground) {
    const assets=[],props=[];
    const mason=luxembourgMasonry;
    function building(label,model,origin,unit,z,bounds,lattice=false) {
      assets.push({label,parts:model.parts,colors:mason,bounds,surface:false,lattice});
      props.push({label,at:[[...origin,unit,309,undefined,1,z]]});
    }

    // The old workshop has a low slate gable, paired roof vents and a raised side entrance.
    const origin=[360,359.5], hall=luxembourgModel(2.5,origin);
    hall.box(198,522,323,396,-.12,3.1,"ash");
    hall.box(200,520,324,395,2.6,30.2,"tan");
    hall.box(200,521,324,395.6,3.1,29.3,"iv");
    hall.box(197.8,523,322.4,396.8,28,31.3,"ash");
    hall.roof(196.8,523.1,322.0,397.2,30.2,56.3,.85,36.7,"slate");
    hall.roof(517,521.2,325,394,30.2,54.4,.12,33,"iv");
    hall.rod([201,359.5,56.1],[519.3,359.5,56.1],.87,"steel");
    for(const u of [220,256,293,330,368,405,442,480]) {
      hall.arch("v",395.5,3.2,u,8.2,5.4,12.9,16.1,"ash");
      hall.arch("v",395.7,2.6,u,4.65,5.9,12,14.5,"sea");
      hall.box(u-4,u+4,382.9,390.5,33.8,43.4,"deep");
      hall.roof(u-4.55,u+4.55,381.7,391.5,41,45.3,3.4,.2,"ash");
    }
    for(const [v0,v1] of [[330,344],[366,380]]) {
      for(let v=v0;v<=v1;v+=5.6) {
        hall.box(517.4,522.2,v-1.45,v+1.45,29,42.1,"ash");
        hall.box(517.7,522.25,v-.8,v+.8,30.85,41.25,"sea");
      }
    }
    hall.box(518.2,522.3,349-2.35,349+2.35,45.5,50.5,"sea");
    hall.box(516.5,523.4,337.7,362.3,11.9,32,"ash");
    hall.box(518,523.7,338.1,342.7,13,27.3,"foam");
    hall.box(518,523.7,357.3,361.9,13,27.3,"foam");
    hall.box(519.1,523.6,340.5,359.5,26.5,30.1,"foam");
    hall.box(514.7,525.2,342.05,357.95,13,26.6,"void");
    hall.box(517.2,523.25,342.4,357.6,13,26.45,"ink");
    hall.box(518.55,523.2,343.2,348.6,19.2,25,"sea");
    hall.box(518.55,523.2,351.4,356.8,19.2,25,"sea");
    hall.box(520.1,524.1,340.75,359.25,11.8,13.2,"foam");

    // The separate Parvis entrance is recessed into the south wall.
    for(const u of [230,268,303,413,452,490]) {
      hall.box(u-3.6,u+3.7,322.3,326,0,13.4,"ash");
      hall.box(u-2.2,u+2.2,321.6,324.1,2.1,11.9,"iv");
    }
    hall.arch("v",324.25,5.5,359.7,49,5,13.4,29.8,"ash");
    hall.arch("v",323.9,6.25,359.7,39.5,5,12.6,25.25,"iv");
    hall.arch("v",323.5,5.55,359.7,33.2,5,11.7,22.8,"ash");
    hall.arch("v",323.4,4.2,359.7,26,5,11.6,20.8,"foam");
    hall.box(351.9,367.5,321.8,327.1,0,13.2,"ink");
    hall.box(354,365.5,322.4,327.5,3,11.5,"sea");
    building("lu-krieps",hall,origin,2.5,0,{radius:69,height:26},true);

    const rows=[
      {label:"rham-north",box:[-35,52,380,442],z:77,wall:23,rise:15,skin:"tan",axis:"v",hip:6,window:4},
      {label:"rham-middle",box:[88,155,521,618],z:77,wall:20,rise:17,skin:"iv",axis:"v",hip:10,window:5},
      {label:"rham-lower",box:[159,218,604,668],z:77,wall:21,rise:15,skin:"tan",axis:"v",hip:7,window:4},
      {label:"rue-1",box:[614,668,-451,-419],z:-3.5,wall:29,rise:15,skin:"foam",axis:"v",hip:2,window:2},
      {label:"rue-2",box:[668,708,-472,-419],z:-3.5,wall:24,rise:16,skin:"clay",axis:"u",hip:1,window:3},
      {label:"rue-3",box:[716,751,-494,-447],z:-3.5,wall:34,rise:15,skin:"iv",axis:"v",hip:3,window:3},
      {label:"rue-4",box:[752,802,-506,-451],z:-3.5,wall:27,rise:19,skin:"tan",axis:"u",hip:3,window:2},
    ];
    const unit=1.95;
    for(const {label,box:frame,z,wall,rise,skin,axis,hip,window} of rows) {
      const [u0,u1,v0,v1]=frame;
      const center=[(u0+u1)/2,(v0+v1)/2];
      const built=luxembourgModel(unit,center);
      const {box,roof,arch}=built;
      box(u0,u1,v0,v1,-.25,2.6,"ash");
      box(u0+.4,u1-.35,v0+.4,v1-.2,2,wall,skin);
      box(u0-1,u1+.9,v0-.8,v1+1,wall-1,wall+1,"ash");
      roof(u0-1.4,u1+1.3,v0-1.4,v1+1.5,wall,wall+rise,
        axis==="u"?hip:(u1-u0)/2+.15,axis==="v"?hip:(v1-v0)/2+.15,label.endsWith("3")?"deep":"slate");
      const chimneyV=axis==="u"?center[1]+5:v1-8;
      const chimneyU=axis==="v"?center[0]+3:u0+12;
      if(!label.startsWith("rham"))box(chimneyU-1.9,chimneyU+2.1,chimneyV-1.7,chimneyV+1.9,wall+4,wall+rise+.5,"ash");
      for(let i=1;i<=window;i++) {
        const u=u0+(u1-u0)*i/(window+1);
        for(const level of [8,Math.min(wall-7,20)]) {
          box(u-2.7,u+2.7,v1-.45,v1+.7,level-1.1,level+6.5,"foam");
          box(u-1.8,u+1.8,v1-.1,v1+1,level-.05,level+5.15,label==="rue-2"?"wood":"sea");
        }
      }
      for(const level of [7,wall-10]) {
        arch("u",u1+.1,2,center[1],5.65,level,level+5,level+7,"ash");
        box(u1-.1,u1+1,center[1]-1.85,center[1]+1.85,level+.2,level+5.3,"sea");
      }
      const door=u0+(u1-u0)*(label==="rue-4"?.67:.32);
      arch("v",v1+.2,2.1,door,7.6,0,7.3,10.5,"ash");
      arch("v",v1+.58,1.6,door,5.5,0,7.0,9.6,"wood");
      building(`lu-${label}`,built,center,unit,z,{radius:29,height:33});
    }

    const green={
      wood:["#56513e","#716650","#8c7c5e"],
      moss:["#4b6545","#637e50","#809560"],
      lime:["#62764b","#788b58","#9aaa70"],
      sea:["#4d6553","#647f60","#7d9870"],
    };
    const plantTypes=[
      ["elm",21,14.8,[[1.4,-3,15,4.4,4,4.7,"moss"],[-2.6,1.8,12.5,4.2,4.9,4.3,"moss"],
        [2.6,2.4,13.4,4.4,4.1,5.1,"sea"],[-.7,-.1,16.5,4.9,4.7,4.4,"lime"]]],
      ["maple",17,11.6,[[-3.5,1,10.5,5,5.1,4.8,"moss"],[1.9,-2.1,12.1,6.4,5,4.6,"sea"],
        [2.9,2.9,10.7,5.8,4.8,4.2,"moss"],[-1.3,0,14.4,5.9,4.3,3.4,"lime"]]],
      ["copse",11,8.1,[[-2.1,2.7,7.2,4,4.5,4,"moss"],[3,-2,6.2,4.8,3.6,3.9,"sea"],
        [1.2,2.5,8.4,3.7,4.6,3.7,"lime"]]],
      ["scrub",5.3,2.5,[[-1.6,0,2.1,3.2,2.2,2.5,"sea"],[1.55,-1.9,2.75,3.5,2.1,2.1,"moss"],
        [1,1.5,3,3.4,2.5,2.25,"lime"]]],
    ];
    for(const [name,top,branch,canopies] of plantTypes) {
      const model=luxembourgModel(1,[0,0]);
      if(name!=="scrub") {
        model.rod([0,0,0],[.4,.2,branch],name==="elm"?.82:.72,"wood");
        model.rod([.1,.2,branch*.51],[2.7,1.6,branch+2.25],.53,"wood");
        model.rod([.33,.1,branch*.64],[-2.6,-1.4,branch+1.35],.52,"wood");
      }
      for(const crown of canopies)model.oval(...crown);
      assets.push({label:`lu-${name}`,parts:model.parts,colors:green,bounds:{radius:14,height:Math.ceil(top)+3},surface:true});
    }

    const stands=[
      {base:[276,574],items:[[0,-22,2.6,"elm"],[22,1,2.27,"maple"],[-24,17,1.97,"maple"],
        [23,27,2.0,"copse"],[-16,30,2.15,"copse"],[4,25,2.61,"elm"],[-25,-4,2.2,"scrub"],
        [30,-14,1.68,"scrub"],[49,13,2.09,"copse"],[-34,2,2.05,"scrub"]]},
      {base:[446,581],items:[[0,-22,2.75,"maple"],[22,1,2.57,"elm"],[-24,21,1.95,"copse"],
        [23,28,2.6,"maple"],[-16,32,1.85,"copse"],[4,25,2.4,"elm"],[-26,-4,2.2,"scrub"],
        [30,-10,1.49,"scrub"],[55,15,1.92,"copse"],[-36,4,2.24,"scrub"]]},
      {base:[572,627],items:[[0,-23,2.82,"elm"],[21,4,2.48,"maple"],[-26,18,1.7,"scrub"],
        [23,26,2.05,"copse"],[-17,31,2.01,"maple"],[4,25,2.2,"elm"],[-25,-4,2.05,"scrub"],
        [34,-14,1.72,"scrub"],[40,24,1.92,"copse"],[-32,7,1.8,"copse"]]},
      {base:[806,570],items:[[-47,-20,2.5,"elm"],[-25,-33,2.16,"maple"],[9,17,2.55,"elm"],
        [20,38,1.72,"copse"],[62,58,1.98,"maple"],[-7,-20,1.59,"scrub"],[39,44,2.09,"scrub"]]},
      {base:[679,-502],items:[[-44,77,2.05,"maple"],[0,15,2.18,"elm"],[37,-24,1.58,"scrub"],
        [100,-42,2.39,"elm"],[136,-14,1.77,"maple"],[160,-23,1.69,"copse"],[246,12,2.25,"maple"]]},
      {base:[1265,386],items:[[-21,-20,1.55,"copse"],[-15,3,1.85,"maple"],[15,9,1.67,"copse"],
        [38,11,1.91,"maple"],[5,27,1.65,"scrub"],[30,-15,1.9,"scrub"],
        [44,44,2.05,"elm"],[78,94,2.5,"maple"],[63,65,1.82,"copse"]]},
      {base:[1380,603],items:[[-49,-43,1.99,"maple"],[-37,-51,1.5,"scrub"],[16,17,2.47,"elm"],
        [37,5,2.16,"maple"],[51,36,2.25,"elm"],[3,43,1.8,"copse"],[67,36,1.7,"scrub"]]},
    ];
    const plants=new Map(plantTypes.map(([name])=>[name,[]]));
    for(const {base:[u0,v0],items} of stands)for(const [du,dv,unit,name] of items) {
      const u=u0+du,v=v0+dv,z=ground.elevation(u,v);
      if(Number.isFinite(z)&&!ground.isWater?.(u,v))plants.get(name).push([u,v,unit,309+(u+v)%32]);
    }
    for(const [name,at] of plants)props.push({label:`lu-${name}`,at});

    // Klouschtergaart grows each vine on its own short stake.
    const vine=luxembourgModel(1,[0,0]);
    vine.rod([0,0,0],[.1,0,7.8],.72,"wood");
    vine.oval(-1.4,.9,5.2,2.7,2,1.6,"moss");
    vine.oval(1.4,.25,6.05,2.15,2.5,1.65,"lime");
    const vineAt=[];
    for(const [d,v0,v1] of [[82,341,451],[103,344,480],[135,370,484],[86,92,190]]) {
      for(let v=v0;v<=v1;v+=14.5) {
        const u=ground.banksAt(v)[1]+d;
        const stock=ground.materialAt(u,v);
        if(!["garden","vineSoil","vineLeaf"].includes(stock))continue;
        vineAt.push([u,v,1.2+(Math.round(v)%9)*.034,309]);
      }
    }
    assets.push({label:"lu-vine",parts:vine.parts,colors:green,bounds:{radius:7,height:12},surface:true});
    props.push({label:"lu-vine",at:vineAt});
    return {assets,props};
  }

  function luxembourgTerrain() {
    const cell=3.5, heading=309, yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
    const waterLevel=-24.5;
    const clamp=t=>Math.min(1,Math.max(0,t));
    const lerp=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=smooth(u-a),t=smooth(v-b);
      return lerp(lerp(hash(a,b),hash(a+1,b),s),lerp(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const parvis=[[70,-132],[119,-219],[300,-248],[566,-264],[815,-246],[1001,-198],[1015,-58],
      [1023,95],[1010,206],[975,270],[804,284],[570,266],[336,254],[122,228],[70,135]];
    const riverPath=[[640,-1050],[785,-827],[953,-610],[1068,-386],[1124,-155],[1135,47],[1092,167],
      [1037,244],[1018,367],[1038,532],[1083,740],[1131,941]].map(([u,v])=>[u,v,waterLevel]);
    const bridgeEnds=[[947,248,-1],[1137,231,-1]];
    const quay=[[565,-489,-3.5],[719,-430,-3.5],[857,-360,0],[978,-271,0],[1024,-160,0],
      [1041,0,0],[1041,112,0],[1006,191,0],[959,229,0],bridgeEnds[0],[928,297,0],[928,389,0]];
    const quayBack=[[96,-426,-3.5],[242,-364,-3.5],[344,-361,-3.5],[448,-340,-3.5],
      [550,-338,-3.5],[651,-345,-3.5],[726,-314,0],[741,-266,0]];
    const westPath=[[-175,-480,-3.5],[-23,-466,-3.5],[100,-421,-3.5],[172,-337,-3.5],[252,-278,0],
      [392,-269,0],[539,-273,0],[725,-272,0],[885,-237,0],[986,-184,0],[1039,-98,0]];
    const eastWalk=[[128,295,0],[305,292,0],[454,300,0],[598,305,0],[742,330,0],[837,318,0],
      [903,284,0],bridgeEnds[0]];
    const landing=[bridgeEnds[1],[1165,243,-1],[1195,219,0],[1221,151,2],[1265,98,10],[1307,32,18]];
    const rhamPath=[[589,348,0],[575,404,2],[544,466,6],[468,475,13],[451,526,24],[431,556,35],
      [371,520,48],[330,519,58],[337,564,65],[376,619,77],[307,652,77],[223,628,77],[200,638,77]];
    const theatreSteps=[[554,319,0],[542,328,0],[534,338,5],[524,350,13]];
    const trier=[[174,-196,0],[370,-119,0],[523,-34,0],[694,53,0],[866,150,0],bridgeEnds[0]];
    const rhamToe=[[-310,-446,4],[-190,-237,6],[-124,0,7],[-86,192,4],[12,365,0],[151,440,0],
      [251,490,1],[397,518,2],[494,580,-1],[609,669,-3],[716,751,-6]];
    const rhamCrest=[[-240,89,88],[-136,229,87],[-79,357,82],[34,462,79],[151,516,69],
      [265,562,71],[376,619,78],[453,684,77],[516,750,75]];
    const hillsideLow=[[-158,199,63],[-102,245,63],[-14,286,60],[71,355,57],[180,421,57],[294,486,47]];
    const theatreRetaining=[[-61,422,34],[119,436,27],[257,434,19],[414,455,15],[571,451,12],
      [730,402,9],[859,371,9],[969,318,5]];
    const abbeyPads=[[303,392,-423,-375,-3.5],[358,478,-401,-335,-3.5],[423,478,-394,-307,-3.5],
      [462,644,-363,-275,-3.5],[606,809,-514,-412,-3.5]];
    const rhamPads=[[-42,59,374,448,77],[81,162,515,625,77],[152,225,597,675,77]];

    const colors={
      sky:'#b9c9c9',plaza:'#c9c1af',plazaWarm:'#c2bba7',plazaPanel:'#b7b19f',plazaBorder:'#d2c9b4',
      setts:'#bdb49e',joint:'#afa48d',sill:'#e3d5b9',road:'#aaa492',gutter:'#bdb39c',curb:'#d0c2a5',
      path:'#c1b296',pathShade:'#b3a58a',courtyard:'#c6b99f',lowCourt:'#b6ab92',
      gravel:'#aaa088',step:'#d1c2a7',stepLip:'#9f9078',
      lawn:'#a0a278',verge:'#999c73',grass:'#88966c',grassLight:'#969f73',scrub:'#778867',
      woodland:'#738669',woodlandDark:'#62775e',woodlandLight:'#819171',
      talus:'#a3a089',bockRock:'#ad9f86',bockStone:'#c4b69b',rockSeam:'#8d816b',
      rubble:'#a59a80',masonry:'#b3a185',coping:'#cfc0a1',quayStone:'#a99c82',
      garden:'#8b9768',vineSoil:'#9a9271',vineLeaf:'#74855b',
      wetStone:'#777661',riverRim:'#647c73',riverGreen:'#5c797c',riverRun:'#688683',riverDeep:'#425e63',
    };
    const walkableMaterials=['ground','plaza','plazaWarm','plazaPanel','plazaBorder','setts','joint','sill','road','gutter','curb',
      'path','pathShade','courtyard','lowCourt','gravel','step','stepLip','lawn','verge','quayStone'];
    const waterMaterials=new Set(['riverRim','riverGreen','riverRun','riverDeep']);

    function inside(points) {
      return (u,v)=>{
        let found=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))found=!found;
        }
        return found;
      };
    }
    function path(points,reach) {
      const bins=new Map(),tile=96;
      let station=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1],[a,b,h]=points[i],dx=a-u,dy=b-v;
        const length=Math.hypot(dx,dy),segment={u,v,z,dx,dy,dz:h-z,length,station};
        station+=length;
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const key=r*128+c;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const dx=u-s.u,dy=v-s.v,t=clamp((dx*s.dx+dy*s.dy)/(s.length*s.length));
          const d=(dx-t*s.dx)**2+(dy-t*s.dy)**2;
          if(d>=best)continue;
          best=d;
          hit={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.station+t*s.length,side:(s.dx*dy-s.dy*dx)/s.length};
        }
        return hit;
      };
    }
    function interpolate(points,value,axis) {
      let i=1;
      while(i<points.length-1&&value>points[i][axis])i++;
      const a=points[i-1],b=points[i],t=clamp((value-a[axis])/(b[axis]-a[axis]));
      return [lerp(a[1-axis],b[1-axis],t),lerp(a[2],b[2],t)];
    }
    function riverAt(v) {return interpolate(riverPath,v,1)[0];}
    function banksAt(v) {
      const center=riverAt(v),broad=smooth((Math.abs(v-240)-58)/190);
      const crossing=1-smooth((Math.abs(v-242)-14)/52);
      return [center-lerp(54,60+3*Math.sin(v/133),broad)-crossing*10,
        center+lerp(51,63+3*Math.sin(v/115),broad)+crossing*9];
    }
    const inParvis=inside(parvis);
    const routes=[
      [path(trier,23),13,17.5,'road','gutter'],[path(westPath,24),9.5,14,'path','curb'],
      [path(quayBack,24),11,16,'road','path'],[path(quay,25),8,13,'path','quayStone'],
      [path(eastWalk,26),8.5,13,'path','curb'],[path(rhamPath,44),7.5,12,'path','masonry'],
    ];
    const landingAt=path(landing,40);
    const stairAt=path(theatreSteps,17);
    const slopes=[path(rhamCrest,43),path(hillsideLow,40),path(theatreRetaining,55)];
    const oldTownLane=path([[484,-416,-3.5],[569,-420,-3.5],[645,-405,-3.5],[741,-408,-3.5],
      [805,-402,-3.5],[836,-382,-3.5],[860,-355,0]],16);
    const annexRoute=path([[340,-435,-3.5],[345,-423,-3.5],[355,-415,-3.5],[405,-405,-3.5],[437,-399,-3.5]],15);
    const abbeyDoors=[path([[392,-338,-3.5],[397,-327,-3.5],[410,-320,-3.5]],12),
      path([[444,-310,-3.5],[474,-301,-3.5],[485,-295,-3.5]],12),
      path([[640,-318,-3.5],[648,-319,-3.5],[683,-318,-3.5]],12)];
    const abbeyWalks=[oldTownLane,annexRoute,...abbeyDoors];

    function setts(u,v) {
      const course=Math.floor(u/15.5);
      if(mod(u,15.5)<2.1)return 'joint';
      return mod(v+course*6,23)<2.2?'setts':'courtyard';
    }
    function parvisStone(u,v) {
      if(u<205+Math.abs(v)*.15)return setts(u,v);
      const x=u-203,y=v+33;
      const a=mod(x,90),b=mod(y,70);
      if(a<6.7||b<6.5)return 'plazaBorder';
      const panel=hash(Math.floor(x/90),Math.floor(y/70));
      if(panel<.38&&a>15&&a<82&&b>13&&b<63)return 'plazaPanel';
      return panel>.45?'plaza':'plazaWarm';
    }
    const onPad=(u,v,[u0,u1,v0,v1])=>u>=u0&&u<=u1&&v>=v0&&v<=v1;
    const flatApproach=(u,v)=>u>=47&&u<=954&&Math.abs(v)<=191;
    const rhamLevel=d=>d<0?0:d<19?d*.67:d<43?13+(d-19)*.85:d<95?33+(d-43)*.8:77;

    function sample(u,v) {
      const [near,far]=banksAt(v);
      const broad=noise(u/113,v/103),detail=noise(u/34,v/38),rough=noise(u/16,v/19);
      // The stone quay follows the inner bank. On the outer bank the gravel bar faces the Bock shelves.
      if(u>=near&&u<=far) {
        const edge=Math.min(u-near,far-u);
        const bridgeShade=Math.abs(v-(248-(u-947)*17/190));
        const material=bridgeShade<15+detail*9?'riverDeep':edge<7+detail*6?'riverRim':broad>.58?'riverRun':'riverGreen';
        return {z:waterLevel,material};
      }

      let z,material,face;
      if(u>far) {
        const d=u-far,bankHeight=-21+24*smooth((d-3)/49);
        const buttress=.5+.5*Math.sin((v+288)/145);
        const ridge=45+buttress*49+broad*13;
        const ledgeA=65+8*Math.sin(v/118),ledgeB=113+19*Math.sin(v/147),ledgeC=165+26*Math.sin(v/178);
        z=bankHeight+12*smooth((d-ledgeA)/11)+15*smooth((d-ledgeB)/12)+
          16*smooth((d-ledgeC)/17)+(ridge-39)*smooth((d-193)/109);
        z+=(detail-.52)*3*smooth((d-19)/31);
        material=d<6?'wetStone':d<15?'rubble':broad<.4?'grassLight':'grass';
        const masonryFace=(d>ledgeA-1&&d<ledgeA+16)||(d>ledgeB-1&&d<ledgeB+16);
        const rockFace=d>ledgeC-3&&d<ledgeC+27;
        if(masonryFace)material=rough>.74?'coping':'masonry';
        if(rockFace)material=detail>.56?'bockStone':'bockRock';
        if(d>61&&d<169&&v>-500&&v<650&&!masonryFace&&!rockFace) {
          const row=mod(v*.77+d*.33+4*Math.sin(v/42),17);
          material=row<4?'vineLeaf':row<7?'vineSoil':'garden';
        }
        if(d>205)material=broad>.62?'woodlandDark':broad>.42?'woodlandLight':'woodland';
        if(d>180&&d<252&&noise(d/39,v/84)<.48)material=detail<.49?'bockStone':'bockRock';
        const highExposure=smooth((v-112)/93)*smooth((402-v)/73);
        const rockShoulder=d-234-14*Math.sin(v/54)-6*Math.sin(v/31);
        z+=highExposure*(8*smooth(rockShoulder/10)+7*smooth((rockShoulder-40)/9)-
          15*smooth((rockShoulder-66)/33));
        if(highExposure>.27&&rockShoulder>-8&&rockShoulder<62&&noise(v/35,d/24)+highExposure*.27>.37) {
          const seam=mod(z+v*.014,15);
          material=seam<5.3?'bockStone':'bockRock';
        }
        // Two broken ledges on the court-facing shoulder of the Bock, above the planted bank.
        const shoulder=u-(1197+.38*(v-340)+5*Math.sin(v/17));
        const exposure=smooth((v-326)/25)*smooth((438-v)/22);
        const weight=exposure*smooth((shoulder+17)/15)*(1-smooth((shoulder-65)/23));
        const shelves=17+22*smooth((shoulder-1)/11)+23*smooth((shoulder-33)/14);
        z=lerp(z,shelves,weight);
        if(weight>.30&&shoulder>-4&&shoulder<70) {
          const openFace=shoulder<15||shoulder>28&&shoulder<49;
          const joint=mod(v+shoulder*.38+5*Math.sin(v/22),24)<4.8&&rough>.42;
          const seam=mod(z+detail*3,12);
          material=joint?'rockSeam':openFace&&seam<4.8?'bockStone':openFace||detail>.55?'bockRock':'talus';
        }
        const ledge=38+7*Math.sin(v/79)+3*Math.sin(v/36);
        const lowExposure=smooth((v+135)/86)*smooth((221-v)/58);
        if(d>ledge&&d<ledge+22&&lowExposure>.19&&noise(d/18,v/29)>.26) {
          material=mod(z+detail*2,11)<3.9?'bockStone':'bockRock';
        }
        const lowerVerge=27+4*Math.sin(v/102);
        if(v>-434&&v<542&&Math.abs(d-lowerVerge)<6)material='pathShade';
        const gardenToe=76+8*Math.sin(v/92);
        if(v>-392&&v<405&&Math.abs(d-gardenToe)<5.3)material='path';
        if(Math.abs(v-109+Math.sin(d/19)*4)<5&&d>lowerVerge&&d<gardenToe) {
          material=mod(d,7.5)<4.2?'step':'stepLip';
        }
        const dock=landingAt(u,v);
        if(dock) {
          z=lerp(z,dock.z,1-smooth((dock.d-13.5)/17));
          if(dock.d<=13.5)material=dock.d<8.5?'path':'curb';
        }
        if(u>1128&&u<1157&&v>239&&v<269) {
          z=-3.5;
          material='quayStone';
        }
        return {z,material};
      }

      const [toe,toeZ]=interpolate(rhamToe,u,0);
      const d=v-toe+(detail-.5)*11;
      const edge=near-u;
      z=lerp(-24.5,0,smooth((edge-1)/28));
      material=edge<5?'wetStone':edge<12?'quayStone':edge<22?'verge':broad>.56?'grassLight':'grass';
      if(edge>25) {
        const nearHill=toeZ+rhamLevel(d)+(broad-.5)*8*smooth(d/88);
        const oppositeSlope=smooth((-v-500)/360)*smooth((435-u)/430);
        z=lerp(z,nearHill+oppositeSlope*(33+28*broad),smooth((edge-25)/52));
        material=d<8?(broad>.41?'verge':'lawn'):d<72?(broad>.57?'scrub':'grassLight'):
          broad>.58?'woodlandDark':detail>.56?'woodlandLight':'woodland';
        if(v<-416&&u<900&&noise(u/142,v/108)<.6) {
          material=broad<.36?'woodlandDark':broad<.56?'woodland':'woodlandLight';
        }
      }
      for(const [i,nearest] of slopes.entries()) {
        const hit=nearest(u,v);
        if(!hit||edge<50)continue;
        const s=hit.side;
        const rise=i===0?35:i===1?29:16;
        if(s>=-3.8) {
          const lip=hit.z+lerp(-1,4,smooth((s-2)/13));
          const shoulder=1-smooth((hit.d-8)/(i===2?40:29));
          z=Math.max(z,lerp(z,lip,shoulder));
          if(hit.d<4.8)material='coping';
          if(hit.d<(i===2?35:12))face='masonry';
        } else if(hit.d<21&&s<0) {
          z=Math.min(z,lerp(z,hit.z-rise+detail*4,1-smooth((hit.d-5)/16)));
          if(hit.d<8)material='talus';
        }
      }

      if(inParvis(u,v)&&edge>14) {
        z=lerp(z,0,smooth((edge-14)/9));
        material=edge>23?parvisStone(u,v):'verge';
      }
      if(flatApproach(u,v)) {
        z=0;
        if(!inParvis(u,v))material='verge';
      }
      for(const [nearest,half,shoulder,surface,border] of routes) {
        const hit=nearest(u,v);
        if(!hit||hit.d>=shoulder+9||edge<5)continue;
        const height=flatApproach(u,v)?0:hit.z;
        z=lerp(z,height,1-smooth((hit.d-shoulder)/9));
        if(hit.d<shoulder) {
          material=hit.d<half?surface:border;
          if(surface==='road'&&hit.d<half&&hit.d>=half-3.8)material='gutter';
          if(surface==='path'&&mod(hit.along,19)<2.3&&hit.d<half)material='pathShade';
        }
      }
      for(const pad of rhamPads) {
        const [a,b,c,d,height]=pad;
        const clear=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
        if(clear<17)z=lerp(height,z,smooth(clear/17));
        if(onPad(u,v,pad))material='grassLight';
      }
      if(u>=194&&u<=525&&v>=318&&v<=401) {
        z=0;
        material='courtyard';
      }
      if(u>=2&&u<=78&&Math.abs(v)<=110) {
        z=0;
        material=setts(u,v);
      }
      if(u>=58&&u<=94&&Math.abs(v)<=27) {
        z=0;
        material=u>=69&&u<=83&&Math.abs(v)<=13?'sill':'courtyard';
      }
      for(const pad of abbeyPads) {
        if(!onPad(u,v,pad))continue;
        z=pad[4];
        material='lowCourt';
      }
      for(const nearest of abbeyWalks) {
        const hit=nearest(u,v);
        if(!hit||hit.d>12)continue;
        z=-3.5;
        material=hit.d<8?'lowCourt':'curb';
      }
      const stair=stairAt(u,v);
      if(stair&&stair.d<10&&u>=523) {
        z=stair.z;
        material=stair.d>7||mod(stair.along,8)<3.3?'stepLip':'step';
        face='masonry';
      }
      return {z,material,face};
    }
    const half=353,width=2*half+1,area=width*width,origin=12;
    const uGrid=u=>500+Math.round((u-500)/cell)*cell;
    const vGrid=v=>-Math.round(-v/cell)*cell;
    const quantize=z=>Math.round(z/cell)*cell;
    const terrain={base:'land',color:colors.sky,colors,walkableMaterials,sample,
      riverPath,riverAt,banksAt,bridgeEnds,
      elevation(u,v) {return quantize(sample(uGrid(u),vGrid(v)).z);},
      features:[{shape:'area',level:0,material:'plaza',points:[[47,-191],[954,-191],[954,191],[47,191]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const names=[],palette={},waterColors=[];
        let shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.71,.79,.89,1,1.047].map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let j=0;j<shades.length;j++)names[slot+j]=name;
          if(waterMaterials.has(name))waterColors.push(...shades);
          if(name==='riverRim')shallowWaterColors=shades;
        }
        const height=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        const smoothTop=new Set(walkableMaterials);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material,face}=sample(u,v);
          const slot=palette[material],grain=hash(r,c);
          const h=height[i]=origin+Math.round(z/cell);
          top[i]=slot+(grain>.96&&!smoothTop.has(material)?4:3);
          walls[i]=face?palette[face]:material==='coping'?palette.masonry:material==='curb'?palette.quayStone:slot;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const stone=new Set([palette.masonry,palette.quayStone,palette.bockRock,palette.bockStone,palette.rockSeam]);
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          const slot=walls[i];
          if(!stone.has(slot))return slot+2;
          const course=Math.floor(h/2);
          const joint=mod(r+c+course*2,7)===0||mod(h,3)===0;
          return slot+(joint?2:hash(Math.floor((r+c)/7),course)>.82?4:3);
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half+Math.round(-v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]]??null;
        }
        return {...baked,materialAt,riverPath,riverAt,banksAt,waterColors,shallowWaterColors,waterLevel,
          isWater(u,v) {return waterMaterials.has(materialAt(u,v));}};
      },
    };

    const box=(x,y,z,a,b,c,ink,r=0)=>'b '+[x,y,z,a,b,c,r,ink].join(' ');
    const rod=(...p)=>'l '+p.join(' ');
    const stone={deep:['#716857','#93836a','#aa9a80'],slate:['#8e8067','#ad9d81','#c5b499'],
      ash:['#a18f73','#beac8d','#d0bfa2'],iv:['#bdac90','#d5c4a6','#e3d5b9']};
    const assets=[],props=[];
    const [[u0,v0],[u1,v1]]=bridgeEnds,angle=Math.atan2(v1-v0,u1-u0);
    const bridgeFacing=heading+angle*180/Math.PI,anchor=-28;
    const makeBridgeHalf=(start,end,center,label)=>{
      const middle=(start+end)/2,midV=lerp(v0,v1,(middle-u0)/(u1-u0));
      const y=u=>(u-middle)/Math.cos(angle);
      const crown=u=>-20+17*Math.sqrt(Math.max(0,1-((u-center)/28)**2));
      const part=3,count=Math.ceil((end-start)/part);
      const parts=[box(0,0,26.2,8.9,y(end)+.25,1.3,'ash')];
      for(let i=0;i<count;i++) {
        const u=start+(i+.5)*(end-start)/count;
        const inArch=Math.abs(u-center)<28;
        const low=inArch?crown(u):anchor;
        parts.push(box(0,y(u),(low-1)/2-anchor,8.9,(end-start)/count*.51,(-1-low)/2,
          inArch?(i%4===0?'ash':'slate'):(i%5===0?'deep':'slate')));
      }
      for(const x of [-8.95,8.95]) {
        parts.push(box(x,0,29,1.25,y(end)+.25,2.1,'slate'),box(x,0,31.2,1.65,y(end)+.25,.72,'iv'));
        for(let i=0;i<20;i++) {
          const a=Math.PI*i/20,b=Math.PI*(i+1)/20;
          const U=t=>center+28*Math.cos(t);
          const H=t=>-20+17*Math.sin(t)-anchor;
          parts.push(rod(x*.76,y(U(a)),H(a)-.35,x*.76,y(U(b)),H(b)-.35,1.5,'deep'));
          parts.push(rod(x,y(U(a)),H(a),x,y(U(b)),H(b),1.32,i%5===1?'ash':'iv'));
        }
        for(const [a,b] of [[start,center-29],[center+29,end]]) {
          for(const h of [7,13.2,19.6,24]) {
            if(b-a>2)parts.push(rod(x,y(a),h,x,y(b),h,.48,'deep'));
          }
        }
      }
      assets.push({label,parts,colors:stone,surface:true,bounds:{radius:y(end)+5,height:34}});
      props.push({label,at:[[middle,midV,1,bridgeFacing,null,1,anchor]]});
    };
    makeBridgeHalf(u0,1039,1001,'シュティアヒェン橋・広場側');
    makeBridgeHalf(1039,u1,1077,'シュティアヒェン橋・対岸側');

    const tower='橋詰の開背式石塔';
    const towerParts=[];
    for(let i=0;i<16;i++) {
      const a=-.56*Math.PI+i*.10*Math.PI,b=a+.107*Math.PI;
      const x=t=>11.6*Math.cos(t),y=t=>10.5*Math.sin(t);
      for(const [h,radius,ink] of [[2,2.9,'deep'],[6.7,2.7,'slate'],[11.2,2.55,'ash'],[15.7,2.6,'slate'],[21,2.4,'iv']]) {
        towerParts.push(rod(x(a),y(a),h,x(b),y(b),h,radius,ink));
      }
    }
    assets.push({label:tower,parts:towerParts,colors:stone,surface:true,bounds:{radius:17,height:25}});
    props.push({label:tower,at:[[1144,255,1,heading,null,1,-3.5]]});
    return {terrain,assets,props};
  }

  const luxembourgAbbey = (() => {
    const assets = [], props = [];
    const palette = {
      iv:["#ac9a7e","#c7b496","#dfcbaa"], foam:["#c6b494","#dbcaab","#e9dbc1"],
      tan:["#9b886f","#b29e81","#c6b396"], ash:["#807d76","#a09a8b","#b9b0a0"],
      wood:["#63594f","#7d6b57","#97856d"], deep:["#45464b","#53575c","#656971"],
      slate:["#4e5158","#5e646b","#727781"], plum:["#424542","#525752","#666b64"],
      steel:["#565e60","#686f6e","#828b89"], ice:["#6c9298","#8eafb1","#adc7c3"],
      sea:["#5a747b","#749297","#96b0ad"], sky:["#6d858c","#859ba0","#9fb1b4"],
      ink:["#353738","#444748","#585c59"], moss:["#5c6650","#71805f","#8a9473"],
    };
    const fixed = number => +number.toFixed(3);

    function model(label,u,v,size,radius,height,{lattice=false}={}) {
      const floor=-3.5, parts=[];
      const local=(a,b,z)=>[(v-b)/size,(a-u)/size,(z-floor)/size];
      const token=(type,values,color)=>parts.push(`${type} ${values.map(fixed).join(" ")} ${color}`);
      function block(a,b,c,d,low,high,color) {
        token("b",[...local((a+b)/2,(c+d)/2,(low+high)/2),(d-c)/(2*size),(b-a)/(2*size),
          (high-low)/(2*size),0],color);
      }
      function line(start,end,r,color) {
        token("l",[...local(...start),...local(...end),r/size],color);
      }
      assets.push({label,parts,bounds:{radius,height},colors:palette,lattice});
      props.push({label,at:[[u,v,size,309,null,1,floor]]});
      return {block,line};
    }

    function wall({block},a,b,c,d,h,color="iv") {
      block(a,b,c,d,-3.5,h,color);
      block(a-.5,b+.5,c-.5,d+.55,-3.5,1.7,"ash");
      block(a-.6,b+.6,c-.65,d+.65,h-1.45,h+.25,"foam");
      for (const edge of [a,b]) {
        for(let z=6;z<h-2;z+=5.4) {
          const width=(Math.round(z/5.4)%2?3.8:2.4);
          const left=edge===a;
          block(left?a-.5:b-width,left?a+width:b+.5,d-.7,d+.53,z,z+2.55,"foam");
        }
      }
    }

    function slateRoof({block,line},a,b,c,d,z,height,axis="u",hip=.17,dark="deep",light="slate") {
      const layers=Math.ceil(height/1.75), step=height/layers;
      const ridge=(axis==="u"?(c+d):(a+b))/2;
      for(let n=0;n<layers;n++) {
        const p=n/layers, h=z+n*step;
        const base=h-.38, top=h+step+.21;
        if(axis==="u") {
          const left=a+(b-a)*hip*p,right=b-(b-a)*hip*p;
          block(left,right,c+(ridge-c)*p,ridge+.1,base,top,dark);
          block(left,right,ridge-.1,d-(d-ridge)*p,base,top,n%6===1?"steel":light);
        } else {
          const left=c+(d-c)*hip*p,right=d-(d-c)*hip*p;
          block(a+(ridge-a)*p,ridge+.1,left,right,base,top,dark);
          block(ridge-.1,b-(b-ridge)*p,left,right,base,top,n%6===1?"steel":light);
        }
      }
      if(axis==="u") line([a+(b-a)*hip,ridge,z+height],[b-(b-a)*hip,ridge,z+height],.82,light);
      else line([ridge,c+(d-c)*hip,z+height],[ridge,d-(d-c)*hip,z+height],.82,light);
    }

    function windowV({block,line},u,v,z,width,height,topRound=false,light="steel") {
      const rad=width/2;
      const head=topRound?height-rad:height;
      block(u-rad-1.14,u+rad+1.14,v-1.5,v+1.08,z-1.1,z+head+.45,"tan");
      block(u-rad,u+rad,v-1.25,v+1.9,z,z+head,light);
      if(topRound) {
        for(let i=0;i<3;i++) {
          const rim=rad*Math.sqrt(1-(i/3)**2),h=z+head+rad*i/3;
          block(u-rim-1.1,u+rim+1.1,v-1.5,v+1.11,h-.2,h+rad/3+.45,"tan");
          block(u-rim,u+rim,v-1.25,v+1.92,h-.14,h+rad/3,light);
        }
      }
      line([u-rad-.74,v+.8,z-.65],[u+rad+.74,v+.8,z-.65],.84,"foam");
      if (height>8) line([u,v+1.1,z+.24],[u,v+1.1,z+head-.3],.62,"sky");
    }

    function bridgeWing() {
      const west=model("lu-abbey-agora",352,-397,2.2,23,28);
      const {block,line}=west;
      wall(west,306,325,-419,-378,31);
      slateRoof(west,304.6,326.5,-420.7,-376.4,31,14,"v",.13);
      wall(west,365,389,-419,-377,35);
      slateRoof(west,363.8,390.4,-420.5,-375.8,35,18,"v",.13);
      block(366,386,-378.4,-374.7,-3.5,30,"iv");
      // The street gate enters the court between the pitched wings. The glazing sits under their ridges.
      block(325,365,-419,-414,-3.5,23,"iv");
      block(337,352,-421,-413,-3.5,13.8,"ink");
      block(335.8,338.4,-421.5,-413.6,-3.5,15.1,"foam");
      block(351,353.6,-421.5,-413.6,-3.5,15.1,"foam");
      block(336.3,353,-421.5,-413.6,13.9,17.6,"foam");
      block(325,365,-378,-373,-3.5,29,"iv");
      for(const u of [333.5,345,357]) windowV(west,u,-373,8,4.7,10,true,"steel");
      block(325,365,-378,-373,28.1,30.3,"foam");
      const glass=[[-418,32],[-413,36.2],[-407,40],[-401,42.1],[-394,42.6],[-387,41.2],[-380,37.6],[-373,31.2]];
      for(let j=0;j<glass.length-1;j++) {
        const [v0,h0]=glass[j],[v1,h1]=glass[j+1];
        for(let k=0;k<3;k++) {
          const y=v0+(v1-v0)*k/3,next=v0+(v1-v0)*(k+1)/3;
          const z=h0+(h1-h0)*k/3;
          block(325,365,y,next,z-1.45,z+1.12,j<2?"sea":j<5?"ice":"sky");
        }
      }
      for(const u of [326,338.4,352.5,364.5]) for(let i=1;i<glass.length;i++) {
        line([u,glass[i-1][0],glass[i-1][1]+.6],[u,glass[i][0],glass[i][1]+.6],.82,"sky");
      }
      for(const i of [0,2,4,6]) line([326,glass[i][0],glass[i][1]+.8],
        [364.5,glass[i][0],glass[i][1]+.8],.91,i===4?"ice":"sea");
    }

    function cloister() {
      const wing=model("lu-abbey-cloister",418,-358,2.5,26,31);
      const {block,line}=wing;
      wall(wing,360,425,-375.5,-338,42);
      slateRoof(wing,360,426.3,-377.2,-336.4,42,19,"u",.09);
      wall(wing,425,475,-390,-310,38);
      slateRoof(wing,424.7,476.2,-391.5,-308.7,38,23,"v",.13);
      for(const u of [367.5,378.4,389.7,400.8,412.8]) {
        for(const z of [4.1,16.2,28.5]) windowV(wing,u,-338,z,4.85,8.5,z<10,"plum");
      }
      for(const u of [435,446,456.5,468]) {
        for(const z of [3.5,15.7,27.2]) windowV(wing,u,-310,z,4.6,7.7,z<10,"steel");
      }
      windowV(wing,392,-338,-3.5,6.5,10.4,true,"wood");
      windowV(wing,444,-310,-3.5,7.1,11.8,true,"wood");
      line([358,-337.5,13.2],[424.5,-337.5,13.2],.9,"tan");
      line([425,-309.6,12.7],[475,-309.6,12.7],.94,"tan");
      for(const u of [369.5,385.5,403,417.8]) {
        block(u-2.4,u+2.4,-349,-344.8,48.9,53.8,"deep");
        block(u-1.5,u+1.5,-347,-344.25,49.7,52,"foam");
      }
      for(const v of [-368,-345]) {
        block(452.5,458,v-2.8,v+2.8,47.6,53.1,"deep");
        block(456.4,458.5,v-1.45,v+1.45,48.5,51.8,"ash");
      }
    }

    function saintJean() {
      const church=model("lu-abbey-saint-jean",551,-318,2.65,38,45,{lattice:true});
      const {block,line}=church;
      wall(church,467,639,-359,-279,33,"iv");
      slateRoof(church,466,640.6,-360.2,-277.7,32.8,24.8,"u",0,"deep","slate");
      for(let z=33;z<57;z+=1.85) {
        const half=39.25*(57.5-z)/24.7;
        block(634.75,640,-319-half,-319+half,z-.6,z+2,"iv");
      }
      for(const u of [486,509.5,533,556,580,603.5,627]) {
        block(u-2.2,u+2.2,-280,-273.8,-3.5,18.6,"tan");
        block(u-1.8,u+1.8,-280.3,-275.4,18.3,29,"tan");
        line([u-2.1,-274.5,18.4],[u+2.1,-274.5,18.4],.72,"foam");
      }
      for(const u of [497,521,544,567.6,592,615.6]) windowV(church,u,-278.8,7,9.8,19.6,true,"deep");
      line([469,-278.85,27.8],[637,-278.85,27.8],.74,"tan");
      // The Renaissance portal faces the lane from the end of the nave.
      block(635,642.4,-330,-308,-3.5,17.6,"tan");
      block(638.4,643.6,-326.8,-311.3,-3.5,10.9,"wood");
      line([643.3,-319,-2.8],[643.3,-319,10.3],.64,"deep");
      for(const v of [-329.8,-308.4]) {
        block(641,644.5,v-1.4,v+1.4,-3.5,16,"foam");
        block(640.5,643.7,v-1.6,v+1.6,9,13.2,"ash");
      }
      block(640.8,644.3,-332,-306,15.3,17.3,"foam");
      block(640.8,643.6,-322.5,-315.8,17.3,23,"tan");
      block(642,643.9,-321.5,-316.8,18.3,22.1,"ash");
      block(637.9,640.6,-324.4,-313.5,28,41.3,"tan");
      block(639.5,641.2,-322.6,-315.3,29,38.6,"slate");
      block(639.5,641.2,-321.4,-316.6,38.3,40.2,"slate");
      line([641,-319,29],[641,-319,39],.66,"steel");

      wall(church,552,578.7,-335,-309,65.4,"iv");
      windowV(church,565.6,-308.95,49.8,8.4,12.8,true,"ink");
      block(577.7,579.6,-326,-318,51.2,59.7,"plum");
      block(578.1,579.8,-324.7,-319.4,59.4,61.8,"plum");
      block(551.65,579.55,-335.8,-308.65,63.3,66.25,"tan");
      const u=565.1,v=-322.1;
      // The octagonal base has broad slate faces that continue into the thin upper spire.
      for(let z=65.3;z<104;z+=1.45) {
        const r=13.85*Math.pow((104.4-z)/39.1,1.26);
        for(let i=-3;i<3;i++) {
          const low=v+r*i/3,high=v+r*(i+1)/3;
          const edge=Math.max(0,Math.abs(i+.5)-1.45);
          const half=r*(1-edge*.27);
          block(u-half,u,low-.13,high+.13,z-.3,z+1.56,i<0?"deep":"slate");
          block(u,u+half,low-.13,high+.13,z-.3,z+1.56,i===2?"steel":"slate");
        }
      }
      line([u,v,101],[u,v,107.3],.68,"ink");
      line([u-1.45,v,105.15],[u+1.45,v,105.15],.57,"ink");
    }

    bridgeWing();
    cloister();
    saintJean();
    return {assets,props};
  })();

  const luxembourgRiver = {
    createMotion(ground,camera) {
      const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
      const shallow=new Set(ground.shallowWaterColors);
      const water=new Set(ground.waterColors.filter(rgb=>!shallow.has(rgb)).map(pack));
      const masks=new WeakMap();
      const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      const firstV=ground.riverPath[0][1],span=ground.riverPath.at(-1)[1]-firstV;

      return (ctx,scene,seconds)=>{
        if(seconds==null)return;
        const {width,height,scale,middle}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(pixels,pixel=>water.has(pixel));
          masks.set(scene,mask);
        }

        ctx.save();
        const count=119;
        for(let i=0;i<count;i++) {
          const speed=6.1+i%8*.81, length=13+i*17%25;
          const head=(i*span/count+7*Math.sin(i*1.92)+seconds*speed)%span;
          const lane=.13+(i*49%97)/96*.74;
          const bright=i%7===0;
          const opacity=(bright?.37:.26)*(.83+.17*Math.cos(seconds*.59+i));
          ctx.fillStyle=bright?'#a1bcb6':'#8aaba9';
          let last=-1;
          for(let d=0;d<length;d+=1.5) {
            const v=firstV+(head-d+span)%span;
            const [near,far]=ground.banksAt(v);
            const u=near+(far-near)*lane+1.8*Math.sin(v*.034+i)+d*.055;
            if(!ground.isWater(u,v))continue;
            const z=ground.elevation(u,v);
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
            const pixel=y*width+x;
            if(x<0||x>=width||y<0||y>=height||pixel===last||!mask[pixel])continue;
            ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
            ctx.fillRect(x,y,1,1);
            last=pixel;
          }
        }
        ctx.restore();
      };
    },
  };

  function luxembourgFrames(renderer,fallback,assets) {
    const colorIndices=new Map(), palettes=new Map();
    function palette(color) {
      if(!color||palettes.has(color))return palettes.get(color);
      const pixels=[0];
      for(const [name,ramp] of Object.entries(color)) {
        if(!colorIndices.has(name)) {
          const top=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${name}`).data);
          colorIndices.set(name,top-2);
        }
        for(const [tone,hex] of ramp.entries()) {
          const rgb=Number.parseInt(hex.slice(1),16);
          pixels[colorIndices.get(name)+tone]=(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
        }
      }
      palettes.set(color,pixels);
      return pixels;
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,recipe:asset.parts.join(";"),palette:palette(asset.colors),frames:new Map(),
    }]));
    function frame(label,angle,projectedSize,stretch=1) {
      const asset=models.get(label);
      if(!asset)return fallback(label,angle,projectedSize,stretch);
      const cell=asset.lattice?1.35:1.75;
      const resolution=Math.max(.125,Math.min(1.5,Math.round(projectedSize/cell*8)/8));
      const key=[angle,resolution,stretch].join("/");
      if(!asset.frames.has(key)) {
        const bounds=asset.bounds&&{
          radius:Math.ceil(asset.bounds.radius*resolution*stretch)+2,
          height:Math.ceil(asset.bounds.height*resolution)+2,
        };
        const volume=renderer.sculpt(asset.recipe,resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.palette},angle,
          {depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    }
    return {frame,palette:(_renderer,colors)=>palette(colors)};
  }

  const land=luxembourgTerrain();
  const {terrain}=land;
  registerRegionalField({
    country:"eu",id:8,key:"luxembourg",place:"ルクセンブルク",name:"ノイミュンスター修道院とアルゼットの谷",
    site:"ルクセンブルク市グルント地区、ノイミュンスター修道院文化センター",
    landmark:"ロベール・ブルッフ棟の石アーチ戸",
    description:"ロベール・ブルッフ棟の石の戸を出ると、旧トリーア街道の筋を刻んだ広場が開ける。クリーップス劇場の脇にはラム台地へ上る石段があり、反対側にサン＝ジャン教会の尖塔が立つ。広場先でアルゼット川を渡る城壁橋の両詰から、石畳と段々畑の園路が続く。進軍面は実際の広場を広げて平らにし、建物間の距離と谷の高低差を画面に収めた。",
    sources:[
      ["公共建築局・ブルッフ棟の広場側正面と石の主戸","https://travaux.public.lu/dam-assets/fr/abp/publications-abp/brochures/amg_brochure/pdf-amg.pdf#page=23"],
      ["公共建築局・広場、クリーップス劇場、修道棟と川","https://travaux.public.lu/dam-assets/fr/abp/publications-abp/brochures/amg_brochure/pdf-amg.pdf#page=31"],
      ["文化センター・2025年の構内図","https://www.neimenster.lu/wp-content/uploads/2025/04/Programme_210x270_FR_Web.pdf#page=14"],
      ["建築遺産研究所・シュティエルヒェンの二連アーチと城壁","https://inpa.public.lu/fr/itineraires_culturels/itineraire_culturel_forteresse/wenzel/mur_wenceslas.html"],
      ["建築遺産研究所・ラム台地と旧兵舎","https://inpa.public.lu/fr/itineraires_culturels/itineraire_culturel_forteresse/wenzel/caserne_du_rham.html"],
      ["ルクセンブルク市・川岸の段々畑と橋","https://www.vdl.lu/sites/default/files/media/magazine/City_CITY2020_05-BD.pdf#page=97"],
      ["地籍・地形局・2025年夏季正射画像","https://map.geoportail.lu/communes/Luxembourg/ortho/?lang=fr"],
      ["地籍・地形局・2024年LiDAR地形モデル","https://data.public.lu/fr/datasets/lidar-2024-releve-3d-du-territoire-luxembourgeois/"],
    ],
    terrain,fort:luxembourgBruch.parts,fortScale:luxembourgBruch.unit,
    build(art,{renderer,model,sceneryFrame,heading}) {
      const ground=terrain.build(renderer,art.camera);
      const parts=[land,luxembourgAbbey,luxembourgGrounds(ground)];
      const assets=parts.flatMap(part=>part.assets??[]);
      const props=parts.flatMap(part=>part.props??[]);
      const {frame,palette}=luxembourgFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const placementGround={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(placementGround,frame,terrain.color,art.camera.pitch);
      for(const {label,parts,surface,angle=heading} of assets)model(label,parts,angle,surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const river=luxembourgRiver.createMotion(ground,art.camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,sceneInfo,seconds) {
          river(ctx,sceneInfo,seconds);
          scene.paintMotion(ctx,sceneInfo,seconds);
        },
        drawEnemyFort:luxembourgBruch.stamp(renderer,art.camera,palette),
      };
    },
  });

})();
