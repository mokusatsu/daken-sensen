"use strict";

(() => {

  const finlandHeading = 309;

  function finlandModel(unit, originU=0, originV=0) {
    const parts=[];
    const xyz=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function add(type,values,material) {
      parts.push(type+" "+values.map(value=>Number(value.toFixed(3))).join(" ")+" "+material);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      add("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l",[...xyz(...a),...xyz(...b),radius/unit],material);
    }
    function disk(u,v,z,height,radiusU,radiusV,material) {
      add("t",[...xyz(u,v,z),height/unit,radiusV/unit,radiusV/unit,radiusU/radiusV],material);
    }
    return {parts,box,rod,disk};
  }

  function finlandVapriikki() {
    const u=13,v=-1,sill=76,unit=1.55,frontage=71;
    const {parts,box,rod}=finlandModel(unit,u,v);
    const colors={
      ashlar:["#756456","#968476","#ae9d8a"],
      footing:["#67564e","#8a7464","#a18b74"],
      hallBrick:["#754739","#955a46","#a86b51"],
      wingBrick:["#8b503d","#ad694f","#c07d5b"],
      shopBrick:["#7f5545","#9e6b52","#b38365"],
      burntBrick:["#653e35","#865244","#a06752"],
      header:["#8e5c47","#b47c58","#c69067"],
      mortar:["#875f4c","#a7795c","#bb8b70"],
      lintel:["#4b4444","#60544f","#786a5c"],
      redFrame:["#743f38","#965149","#b56c59"],
      redLight:["#824e45","#aa6b57","#c1846b"],
      doorWood:["#926a56","#b98a70","#d4a281"],
      glass:["#2b3638","#3a484a","#526060"],
      glassLight:["#424b4b","#566460","#798578"],
      portal:["#202529","#293236","#3a4241"],
      reveal:["#3c3935","#4d443c","#6e5b4d"],
      threshold:["#968472","#b5a18b","#d3bca1"],
      seam:["#474a4e","#65676a","#7b7c74"],
      roof:["#41464c","#555960","#696b6a"],
      roofSide:["#4b4e54","#626569","#737374"],
      monitor:["#353d44","#4a5359","#666d70"],
      gutter:["#434340","#5a5550","#6d6860"],
      lettering:["#abab9b","#c9c5af","#dfd8be"],
    };

    function wall(u0,u1,v0,v1,height,brick) {
      box(u0,u1,v0,v1,0,4.6,"footing");
      box(u0,u1,v0,v1,4.6,height,brick);
      box(u0-.45,u1+.45,v0-.55,v1+.55,3.3,5.4,"ashlar");
      box(u0-.65,u1+.65,v0-.7,v1+.7,height-1.6,height+.4,"gutter");
    }
    function buildingRoof(u0,u1,v0,v1,eave,rise,alongU) {
      const layers=Math.ceil(rise/unit);
      const depth=alongU?(v1-v0)/2:(u1-u0)/2;
      box(u0-1.2,u1+1.2,v0-1.15,v1+1.15,eave-1,eave+.8,"roofSide");
      for(let n=0;n<layers;n++) {
        const z=eave+n*rise/layers;
        const inset=n*depth/layers;
        const end=z+rise/layers+.17;
        if(alongU)box(u0-.45,u1+.45,v0+inset,v1-inset,z,end,n===layers-1?"roof":"roofSide");
        else box(u0+inset,u1-inset,v0-.45,v1+.45,z,end,n===layers-1?"roof":"roofSide");
      }
      if(alongU) {
        const mid=(v0+v1)/2;
        for(let at=u0+7;at<u1-2;at+=12.4) {
          rod([at,v0+.65,eave+1.4],[at,mid-2,eave+rise-.2],.54,"seam");
          rod([at,mid+2,eave+rise-.2],[at,v1-.8,eave+1.3],.52,"roof");
        }
      } else {
        const mid=(u0+u1)/2;
        for(let at=v0+3;at<v1-2;at+=11.7) {
          rod([mid+.7,at,eave+rise+.1],[u1-1,at,eave+1.25],.61,"seam");
          rod([u0+1,at,eave+1.18],[mid-1,at,eave+rise-.15],.48,"roof");
        }
      }
    }

    function finishWall(face,offset,min,max,story,brick) {
      function wallBox(a,b,z0,z1,material,outside=.45,inside=1.2) {
        const back=Math.max(inside,unit*2.8);
        if(face==="front")box(offset-back,offset+outside,a,b,z0,z1,material);
        else box(a,b,offset-back,offset+outside,z0,z1,material);
      }
      function window(at,width,bottom,height,arched,large=false) {
        const left=at-width/2,right=at+width/2;
        const top=bottom+height;
        const trim=large?"redLight":"redFrame";
        wallBox(left-1,right+1,bottom-1,top,trim,.92,1.8);
        wallBox(left+1.25,right-1.25,bottom+1.2,top-1.25,"glass",1.1,1.48);
        wallBox(left+1.25,left+width*.43,bottom+height*.50,top-1.24,"glassLight",1.44,1.55);
        wallBox(at-.68,at+.73,bottom+.7,top-.1,trim,1.77,1);
        for(const q of large?[.68]:[.35,.70]) {
          wallBox(left+.35,right-.35,bottom+height*q-.47,bottom+height*q+.5,trim,1.8,1);
        }
        wallBox(left-1.9,right+1.9,bottom-1.5,bottom-.1,"ashlar",1.53,1.35);
        const curve=arched?2.3:.4;
        const rise=[[left-2.1,top],[left+2,top+curve*.67],[at,top+curve],
          [right-2,top+curve*.67],[right+2.1,top]];
        for(let i=1;i<rise.length;i++) {
          const [a,lo]=rise[i-1],[b,hi]=rise[i];
          wallBox(a,b,(lo+hi)/2-.1,(lo+hi)/2+1.4,large?"lintel":"header",1.65,1);
        }
      }
      wallBox(min,max,story-.62,story+.38,"header",.84,1.2);
      for(let row=0;row<10;row++) {
        const z=5.9+row*3.51;
        for(let i=min+3+row%2*6;i<max-8;i+=14.15) {
          const n=(Math.round(i*17)+row*13+Math.round(offset*5))&31;
          if(n>22)continue;
          wallBox(i,i+5+n%5,z,z+.56,n%5===0?"mortar":brick,.58,1.05);
        }
      }
      return {window,wallBox};
    }

    // 主玄関を置く1898年のW5と、広場に面する煉瓦の両翼。
    wall(-54,frontage,-63,109,43.5,"hallBrick");
    const main=finishWall("front",frontage,-63,109,20.6,"burntBrick");
    for(const at of [-47,-23,9,36,64,91]) {
      main.window(at,14.5,28.4,10.9,true);
    }
    for(const at of [-49,-30,33,59,84]) {
      main.window(at,12.8,8.7,10.7,true);
    }
    finishWall("side",109,-54,frontage,20.8,"burntBrick").window(-38,14,24,14,true);
    buildingRoof(-54,frontage,-63,109,43.5,9.4,false);

    // 屋根の採光帯には格子窓と立ち上がりがある。
    box(-12,15,-56,102,50.3,58.8,"monitor");
    for(let at=-52;at<=94;at+=12) {
      box(14,16.2,at,at+9.8,52.1,57.9,"glass");
      box(15.3,16.6,at,at+2.7,55.4,57.8,"glassLight");
      box(14.5,16.9,at+9.3,at+11.2,51.7,58.7,"gutter");
    }
    box(-13.2,17.4,-57.7,103.4,58.35,59.6,"roof");
    box(-15,14,-57.8,103.1,59.1,60.4,"roofSide");
    rod([16.1,-57.5,51.15],[16.1,102.8,51.15],.62,"seam");

    const signage={
      V:["101","101","101","101","010"],A:["010","101","111","101","101"],
      P:["110","101","110","100","100"],R:["110","101","110","101","101"],
      I:["111","010","010","010","111"],K:["101","110","100","110","101"],
    };
    for(const [i,glyph] of Array.from("VAPRIIKKI").entries()) {
      for(const [row,bits] of signage[glyph].entries())for(const [column,bit] of Array.from(bits).entries()) {
        if(bit!=="1")continue;
        const at=36.2-(4*i+column)*unit,z=(38-row)*unit;
        box(26.5,31,at-.6,at+.6,z-.63,z+.63,"lettering");
      }
    }

    wall(-42,79,-148,-58,36.8,"wingBrick");
    const nwEnd=finishWall("front",79,-148,-58,17.9,"burntBrick");
    const nwCourt=finishWall("side",-58,-42,79,17.9,"burntBrick");
    for(const at of [-133,-110,-86]) {
      nwEnd.window(at,13.6,21.6,11.7,false);
      nwEnd.window(at,13.6,5.9,10.2,false);
    }
    for(const at of [-31,-9,28,49,68]) {
      nwCourt.window(at,13.3,21.9,11.3,false);
      if(at>16)nwCourt.window(at,11.4,5.6,10.6,false);
    }
    buildingRoof(-42,79,-148,-58,36.8,5.3,false);

    wall(-4,83,97,145,42.3,"shopBrick");
    const shopEnd=finishWall("front",83,97,145,21.8,"burntBrick");
    const shopWall=finishWall("side",145,-4,83,21.8,"burntBrick");
    shopEnd.window(121,24.3,6.75,13.9,true,true);
    shopEnd.window(109,11.7,25.2,13.2,true);
    shopEnd.window(131,11.7,25.2,13.2,true);
    for(const at of [8,32,57,73]) {
      shopWall.window(at,14,25.2,13.2,true);
      shopWall.window(at,14,7.2,10.4,true);
    }
    buildingRoof(-4,83,97,145,42.3,7.65,true);
    box(15,22,131,137,47.2,52.8,"burntBrick");
    box(14.2,22.8,130.4,137.6,52.3,53.3,"header");

    // 写真の売店窓とは異なる、W5奥壁の暗色の来館入口。
    box(61.2,72.8,-19.45,19.45,0,25.55,"void");
    box(61.2,64.2,-19.3,19.3,.3,25.3,"portal");
    box(64,69.4,-19.6,-16.65,.3,24.7,"reveal");
    box(64,69.4,16.65,19.6,.3,24.7,"reveal");
    box(64.2,67.5,-16.5,-1.8,1.6,22.7,"glass");
    box(64.2,67.5,1.8,16.5,1.6,22.7,"portal");
    box(67.3,68.4,-16.55,-12.2,3.6,20.5,"glassLight");
    box(67.3,68.4,10.7,15.7,10.9,21.6,"glass");
    box(67.6,69.6,-1.72,1.72,1.8,24.4,"doorWood");
    box(67.5,70,-18.3,-16.45,1.6,24.5,"redLight");
    box(67.5,70,16.45,18.3,1.6,24.5,"redLight");
    box(66.4,70,-19.4,19.4,22.8,24.5,"redFrame");
    box(66.2,70.2,-19.65,19.65,0,1.7,"threshold");
    const archivolt=[[-21,22.4],[-16,25.15],[-8,26.3],[8,26.3],[16,25.15],[21,22.4]];
    for(let i=1;i<archivolt.length;i++) {
      const [a,z0]=archivolt[i-1],[b,z1]=archivolt[i];
      rod([70.7,a,z0+1.8],[70.7,b,z1+1.8],1.03,"lintel");
      rod([70.7,a,z0+3.2],[70.7,b,z1+3.2],.75,"header");
    }
    box(70,71.25,-10.5,10.5,26.1,27.4,"gutter");
    for(let n=-8.25;n<=8.6;n+=2.4) {
      box(71,71.5,n,n+.8,26.35,27.15,"lettering");
    }
    return {u,v,sill,unit,parts,colors,bounds:{radius:104,height:42}};
  }

  function finlandFrames(renderer,fallback,assets) {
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

  function finlandFortStamp(renderer,camera,fort,paint) {
    const yaw=camera.heading*Math.PI/180,du=fort.u-fort.sill,dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw);
    const depth=(du*Math.cos(yaw)-dv*Math.sin(yaw))*camera.pitch;
    const {parts,pixelColors}=paint(fort.parts,fort.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function finlandTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const waterLevels={upper:-17.5,lower:-49},deckLevel=3.5,bridgeHalfWidth=14;
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>x-Math.floor(x/n)*n;
    const quantize=z=>Math.round(z/cell)*cell;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),x=smooth(u-a),y=smooth(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),x),mix(hash(a,b+1),hash(a+1,b+1),x),y);
    }
    function upperReach([u,v,z]) {
      const t=smooth((v+220)/143)*(1-smooth((v-100)/116));
      return [u-13*t,v+42*t,...(z===undefined?[]:[z])];
    }

    const east=[[126,-670,22],[107,-470,17],[52,-320,10],[-43,-216,7],[-77,-152,5],[-124,-45,deckLevel],
      [-110,-9,1],[-104,34,0],[-103,87,0],[-54,154,-2],[-5,218,-5],[61,288,-9],[97,365,-15],
      [61,488,-21],[-5,626,-22],[-29,890,-23]].map(upperReach);
    const west=[[-376,-670,25],[-325,-469,23],[-279,-340,16],[-254,-256,12],[-241,-174,9],[-219,-67,deckLevel],
      [-220,-23,4],[-225,37,3],[-237,91,2],[-187,157,-1],[-143,221,-6],[-111,290,-11],[-79,360,-16],
      [-116,475,-22],[-182,614,-23],[-226,890,-23]].map(upperReach);
    const tailrace=v=>smooth((v-14)/26)*(1-smooth((v-83)/60));
    function eastBank(v) {
      const [u,z]=axis(east,1,v);
      return [u+26*tailrace(v),z];
    }
    const bridgeEnds=[west[5],east[5]];
    const westWalk=[...[[-355,-130,10.5],[-280,-103,deckLevel]].map(upperReach),bridgeEnds[0]];
    const eastWalk=[bridgeEnds[1],...[[-123,-23,deckLevel],[-114,-55,deckLevel],[-101,-88,deckLevel],[-81,-127,deckLevel],
      [-53,-164,5],[7,-196,7],[109,-224,7],[164,-229,7],[222,-232,3.5]]
      .map(([u,v,z])=>[Math.max(u,eastBank(v)[0]+8),v,z])];
    const dropPaths=[
      {points:[[-203,-55,-17.5],[-206,-49,-24.5],[-208,-39,-38.5],[-210,-27,-49]].map(upperReach),halfWidth:7.5},
      {points:[[-145,-41,-17.5],[-142,-35,-24.5],[-137,-25,-38.5],[-132,-14,-49]].map(upperReach),halfWidth:7.5},
    ];
    const rock=[[-184,-55],[-166,-50],[-139,-43],[-122,-30],[-132,-8],[-130,42],[-128,81],[-144,117],
      [-172,86],[-194,42],[-195,-12]].map(upperReach);
    const lowerBridge=[[-312,418,-14],[-228,420,-14],[-174,416,-14],[-144,412,-14],[-105,382,-17.5],[-79,360,-17.5],[97,365,-14],[120,371,-10.5],
      [164,366,-3.5],[201,355,7],[224,352,14]];
    const northPark=[[49,-319,12],[111,-300,14],[204,-304,14],[231,-278,14],[232,-244,7],[151,-223,7],[95,-193,7],[31,-174,7]];
    const crown=[[113,-217,5],[159,-225,7],[245,-235,10.5],[349,-256,17.5],[500,-264,21],
      [662,-269,24.5],[838,-270,28],[1190,-268,31.5],[1570,-252,31.5]];
    const highStreet=[[106,-318,14],[241,-321,17.5],[372,-330,21],[511,-316,24.5],[668,-314,28],
      [814,-293,31.5],[952,-301,31.5],[1102,-304,31.5],[1330,-326,35]];
    const lowStreet=[[131,238,0],[242,232,3.5],[358,240,3.5],[515,246,7],[672,248,10.5],[779,259,14],[1056,238,7],[1179,221,7]];
    const southLink=[[78,357,-7],[90,326,-3.5],[133,307,3.5],[196,282,10.5],[262,268,7],[294,266,7],[350,253,3.5]];
    const promenade=[[176,418,0],[234,374,14],[302,357,17.5],[411,373,17.5],[553,365,17.5],
      [684,357,21],[811,385,17.5],[915,387,17.5],[1041,335,14],[1180,344,17.5]];
    const yard=[[178,476],[298,475],[423,489],[524,494],[629,524],[581,591],[477,583],[341,544],[224,513]];
    const terrace=[[165,512,7],[228,552,7],[342,582,10.5],[468,604,7],[571,620,7]];
    const terraceTop=terrace.map(([u,v,z])=>[u+13,v-24,z+10.5]);
    const workshops=[[391,483,17.5],[398,513,17.5],[413,543,17.5],[414,570,17.5]];
    const millSide=[[539,436,17.5],[552,441,17.5],[577,440,17.5],[589,431,17.5]];
    const millWest=[[188,468,14],[188,481,14],[204,495,17.5]];
    const flatEntrance=[[487,-344,28],[490,-334,28],[495,-328,24.5]];
    const crossStreet=[[206,-255,7],[218,-234,3.5],[233,-211,0],[248,-180,0],[259,-70,0],[277,63,0],
      [290,153,0],[304,218,0],[319,273,7],[340,318,17.5]];
    const curveStreet=[[258,-49,0],[370,-70,0],[497,-54,0],[601,-17,0],[654,44,0],[708,112,0],[773,156,0],
      [873,174,0],[1010,169,0],[1132,197,10.5]];
    const cobbles=[[74,-14],[89,-103],[113,-203],[247,-211],[339,-104],[316,83],[264,211],[113,201],[90,102],[74,14]];
    const smallPlaza=[[425,-175],[519,-187],[662,-142],[751,-103],[821,-109],[888,-42],[933,43],[873,111],[748,120],[654,66],[590,-4],[456,-84]];
    const millLanding=[[531,430],[570,431],[594,423],[602,442],[586,463],[549,463],[530,449]];
    const millFrontWalk=[[391,483,17.5],[404,493,17.5],[440,500,17.5],[487,511,17.5],
      [521,505,17.5],[539,490,17.5],[544,473,17.5],[544,454,17.5],[553,442,17.5],[577,440,17.5],[589,431,17.5]];
    const safe=[[74,-15],[87,-98],[108,-207],[249,-220],[480,-217],[730,-221],[920,-219],[1038,-176],[1067,146],
      [972,213],[583,221],[303,219],[107,208],[87,100],[74,15]];
    const supports=[
      [-58,78,-67,112,0],[-46,72,-152,-55,0],[-8,87,94,149,0],
      [-455,-296,-279,-133,10.5],[-285,-224,-10,49,3.5],[-322,-228,49,180,3.5],[-393,-327,-22,146,7],
      [-361,-179,219,309,-3.5],[-318,-162,330,394,-10.5],
      [115,246,-453,-351,17.5],[291,457,-452,-368,21],[443,598,-441,-341,28],
      [637,749,-414,-342,28],[793,924,-438,-318,31.5],[948,1103,-417,-325,31.5],
      [212,542,382,486,17.5],[151,211,395,471,14],[550,636,371,434,17.5],
      [762,858,422,513,17.5],[1081,1244,353,484,17.5],[105,160,209,256,0],[158,218,238,279,0],
    ];

    const colors={
      court:'#ada79c',sett:'#bbb2a6',settLight:'#c1b9ad',settWarm:'#b5ab9e',joint:'#aba194',limestone:'#d4c1a5',
      terraceGravel:'#b5a894',dressedStone:'#aa9f8e',stepTread:'#bcb09d',
      millPaving:'#c4b9a8',millPavingJoint:'#aa9e8e',millTread:'#d3c5ae',millNosing:'#dfd3bd',millRiser:'#887a6d',
      square:'#b5aca1',squareWarm:'#bbb2a6',squareJoint:'#a79c90',squareBorder:'#c0b4a3',
      asphalt:'#9a9891',asphaltShade:'#8f8d86',curb:'#bfb2a0',walkway:'#b5aa9a',crossing:'#ded5c6',stripe:'#c3bcb0',
      park:'#899477',parkShade:'#78866b',parkSun:'#929982',grassVerge:'#92947d',
      headwall:'#8e8577',headwallJoint:'#756d62',quay:'#999185',
      rock:'#a7a08b',rockPale:'#b8ac96',rockShade:'#8f8979',rockStrata:'#9c917c',gateStone:'#88877c',
      upperOpen:'#547680',upperDeep:'#486b77',upperRim:'#65868a',
      lowerOpen:'#3f6576',lowerDeep:'#345b6d',lowerRim:'#5d7c86',
      fallFace:'#6e919f',fallGlint:'#a2b7b4',fallFoam:'#bdc9bf',
      bridgeWalk:'#b9b7a9',bridgeCycle:'#858b86',bridgeMark:'#c5c1b2',bridgeBeam:'#455454',bridgePier:'#7b837c',
      graniteBridge:'#a99d8b',graniteSeam:'#847b6e',bridgeAsphalt:'#8b8a83',
    };
    const waterGroupsRaw={upper:new Set(['upperOpen','upperDeep','upperRim']),lower:new Set(['lowerOpen','lowerDeep','lowerRim'])};
    const fallMaterials=new Set(['fallFace','fallGlint','fallFoam']);
    const waterMaterials=new Set([...waterGroupsRaw.upper,...waterGroupsRaw.lower,...fallMaterials]);
    const walkableMaterials=['ground',...Object.keys(colors).filter(m=>!waterMaterials.has(m))];

    function contains(points) {
      return (u,v)=>{
        let inside=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))inside=!inside;
        }
        return inside;
      };
    }
    function path(points,reach) {
      const bins=new Map(),size=100;
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1],[a,b,h]=points[i],du=a-u,dv=b-v,len=Math.hypot(du,dv);
        const item={u,v,z,du,dv,dz:h-z,len,along};
        along+=len;
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const key=x*128+y;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(item);
          }
        }
      }
      return (u,v)=>{
        let nearest=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-s.u,b=v-s.v,t=clamp((s.du*a+s.dv*b)/(s.len*s.len));
          const q=(a-t*s.du)**2+(b-t*s.dv)**2;
          if(q>=nearest)continue;
          nearest=q;
          hit={d:Math.sqrt(q),z:s.z+t*s.dz,along:s.along+t*s.len,side:(a*s.dv-b*s.du)/s.len};
        }
        return hit;
      };
    }
    function axis(points,dimension,t) {
      let j=1;
      while(j<points.length-1&&t>points[j][dimension])j++;
      const a=points[j-1],b=points[j],s=clamp((t-a[dimension])/(b[dimension]-a[dimension]));
      return [mix(a[1-dimension],b[1-dimension],s),mix(a[2],b[2],s)];
    }
    const banksAt=v=>[axis(west,1,v)[0],eastBank(v)[0]];
    const riverAt=v=>{const [a,b]=banksAt(v);return (a+b)/2;};
    const riverPath=[-1100,-670,-470,-320,-216,-152,-90,-72,-46,-24,-12,0,24,60,110,155,220,288,365,488,626,890,1190]
      .map(v=>[riverAt(v),v,v<(bridgeEnds[0][1]+bridgeEnds[1][1])/2+8.4?waterLevels.upper:waterLevels.lower]);
    const rockShape=contains(rock),court=contains(cobbles),plaza=contains(smallPlaza),dry=contains(safe),southYard=contains(yard);
    const millCourt=contains(millLanding),squareEdge=path([...smallPlaza,smallPlaza[0]].map(([u,v])=>[u,v,0]),10);
    const millWalk=path(millFrontWalk,19);
    function millPaving(u,v) {
      const row=Math.floor((v-.18*u)/17.5);
      return mod(v-.18*u,17.5)<2.6||mod(u+.23*v+11*mod(row,2),27)<2.7?'millPavingJoint':'millPaving';
    }
    const reserve=(u,v)=>u>=48&&u<=950&&Math.abs(v)<=190;
    const road=path(crossStreet,58),curve=path(curveStreet,78);
    const north=path(highStreet,54),low=path(lowStreet,38),south=path(promenade,51),link=path(southLink,29);
    const parkWay=path(northPark,18),westWay=path(westWalk,36),eastWay=path(eastWalk,38);
    const doorWays=[path(workshops,13),path(millSide,13),path(millWest,13),path(flatEntrance,12)];
    const terracePath=path(terrace,49),terraceRim=path(terraceTop,27),terminal=path(lowerBridge,24);
    const routes=[[road,27],[curve,53],[north,27],[low,12],[south,17],[link,8],[parkWay,8],[westWay,15],[eastWay,14],[terracePath,12]];
    function nearStreet(u,v,margin=0) {
      return routes.some(([find,width])=>(find(u,v)?.d??Infinity)<=width+margin);
    }
    const [A,B]=bridgeEnds,du=B[0]-A[0],dv=B[1]-A[1],length=Math.hypot(du,dv),tx=du/length,ty=dv/length;
    function onBridge(u,v) {
      const a=u-A[0],b=v-A[1];
      return {t:a*tx+b*ty,w:-a*ty+b*tx};
    }
    const crestAt=u=>A[1]+(u-A[0])*dv/du+8.4;
    function lowerChannel(u,v,lo,hi,large) {
      if(rockShape(u,v)) {
        const seam=mod(v*.26-u*.39+large*5.1,12);
        const peak=-31-(v+10)*.123+(large-.5)*9.4+1.5*Math.cos(u/13+v/31);
        const material=seam<2?'rockStrata':large>.57?'rockPale':large<.34?'rockShade':'rock';
        return {z:Math.max(waterLevels.lower+3.5,peak),material,face:'rockStrata'};
      }
      const edge=Math.min(u-lo,hi-u);
      return {z:waterLevels.lower,material:edge<11?'lowerRim':large>.48?'lowerOpen':'lowerDeep'};
    }
    function water(u,v,lo,hi,large,grain) {
      for(const {points,halfWidth} of dropPaths) {
        if(v<points[0][1]-2||v>points.at(-1)[1]+6)continue;
        const [centre,z]=axis(points,1,v),d=Math.abs(centre-u);
        if(d>halfWidth)continue;
        const material=z< -45||z> -21&&d<halfWidth*.36?'fallFoam':grain>.56&&d<halfWidth*.72?'fallGlint':'fallFace';
        return {z,material,face:material};
      }
      const crest=crestAt(u);
      if(v<=crest) {
        const edge=Math.min(u-lo,hi-u);
        return {z:waterLevels.upper,material:edge<11?'upperRim':large>.51?'upperOpen':'upperDeep'};
      }
      if(v<crest+7) return {z:-14,material:'gateStone',face:'headwallJoint'};
      return lowerChannel(u,v,lo,hi,large);
    }

    function under(u,v) {
      const broad=noise(u/79,v/67),detail=noise(u/23,v/20),grain=hash(Math.floor(u/cell),Math.floor(v/cell));
      const [westU,westZ]=axis(west,1,v),[eastU,eastZ]=eastBank(v);
      const bridge=onBridge(u,v);
      const abutment=Math.abs(bridge.w)<=17&&(bridge.t>=-16&&bridge.t<=6||bridge.t>=length-6&&bridge.t<=length+17);
      if(u>westU&&u<eastU&&!abutment)return water(u,v,westU,eastU,broad,detail);

      const left=u<westU,bankDistance=left?westU-u:u-eastU;
      const bankTop=left?westZ:eastZ;
      let z=bankTop,material=bankDistance<34?'quay':broad>.48?'park':'parkShade',face='headwall';
      if(left) {
        z+=smooth((bankDistance-38)/175)*(v< -140?16:5);
        if(u< -268&&v> -48&&v<430)material=broad>.53?'terraceGravel':'quay';
      } else {
        const [edge,high]=axis(crown,0,u),step=smooth((edge-v)/85);
        if(v<edge)z=mix(bankTop,high,step);
        if(v<edge-40)z+=9*smooth((edge-v-76)/165);
        if(v>=edge&&v<205)z=mix(bankTop,0,smooth(bankDistance/76));
        if(v>=205) {
          const [near,lowest]=axis(lowStreet,0,u),[upper,upperZ]=axis(promenade,0,u);
          z=mix(bankTop,lowest,smooth(bankDistance/71));
          if(v>near)z=mix(z,upperZ,smooth((v-near)/Math.max(53,upper-near)));
          if(v>upper+33)z=mix(z,upperZ+2.5,smooth((v-upper-33)/125));
          material=broad>.50?'grassVerge':'parkShade';
        }
        if(bankDistance<29)material='quay';
        if(v>14&&v<143&&bankDistance<39) {
          const shelf=tailrace(v)*(1-smooth((bankDistance-12)/27));
          z=mix(z,Math.min(z,-24.5+.55*bankDistance),shelf);
          if(shelf>.35){material='dressedStone';face='headwallJoint';}
        }
      }

      const flat=reserve(u,v)||dry(u,v);
      if(flat)material=mod(u-.275*v,44)<3?'squareJoint':'court';

      const r1=road(u,v),r2=curve(u,v),r3=north(u,v),r4=low(u,v),r5=south(u,v),r6=link(u,v);
      for(const [p,width,lanes,surface] of [[r2,54.5,40.5,'asphalt'],[r1,27.5,19.5,'asphaltShade'],
        [r3,27.5,18.5,'asphalt'],[r4,14.5,8,'walkway'],[r5,17,11.5,'asphaltShade'],[r6,8.5,7,'walkway']]) {
        if(!p||p.d>width+12)continue;
        z=mix(z,p.z,1-smooth((p.d-width)/12));
        if(p.d<=width)material=p.d>=width-3.5?'curb':p.d>lanes?'walkway':surface;
      }
      if(court(u,v)&&!(r1&&r1.d<22.5)) {
        const arc=mod(v+31,69)-34.5,row=mod(u+.014*arc*arc+2.4*detail,13.6);
        material=row<2.55?'joint':grain>.66?'settLight':grain<.30?'settWarm':'sett';
      }
      if(plaza(u,v)&&!(r1&&r1.d<22.5)) {
        const edge=squareEdge(u,v)?.d??Infinity,row=mod(u-.44*v,37),column=mod(v+Math.floor((u-.44*v)/37)*11,27);
        material=edge<5?'squareBorder':row<2.95||column<2.5?'squareJoint':grain>.58?'squareWarm':'square';
      }
      if(r1&&r1.d<20.2&&((v>=-76&&v<=-31&&u>=248&&u<=282&&mod(v+76,10.5)<5.8)||
        (v>=86&&v<=130&&u>=271&&u<=303&&mod(v-86,10.5)<5.8)))material='crossing';
      if(r2&&r2.d<2&&mod(r2.along,142)<14&&!(r1&&r1.d<30))material='stripe';
      if(u>=69&&u<=91&&Math.abs(v)<=17) {z=0;material=u>=71&&u<=85?'limestone':'settLight';}

      for(const [p,width] of [[westWay(u,v),14],[eastWay(u,v),13],[parkWay(u,v),7]]) {
        if(!p||p.d>width+11)continue;
        z=mix(z,p.z,1-smooth((p.d-width)/11));
        if(p.d<width)material=detail>.56?'dressedStone':'walkway';
      }
      if(r1&&r1.d<=20&&u>197&&v< -208&&v> -262) {
        z=r1.z;
        material=r1.d>17?'curb':'asphaltShade';
      }
      if(southYard(u,v)||millCourt(u,v)) {
        z=17.5;
        material=millPaving(u,v);
      }
      for(const near of doorWays) {
        const p=near(u,v);
        if(!p)continue;
        z=mix(z,p.z,1-smooth((p.d-5)/8));
        if(p.d<5.5)material='dressedStone';
      }
      const below=terracePath(u,v),above=terraceRim(u,v);
      if(below&&below.d<18) {
        z=mix(z,below.z,1-smooth((below.d-7)/11));
        if(below.d<7)material='walkway';
      }
      if(above&&above.d<14) {
        z=mix(z,above.z,1-smooth((above.d-5)/9));
        if(above.d<5)material='stepTread';
      }
      if((millWalk(u,v)?.d??Infinity)<12.25)material=millPaving(u,v);
      if(u>=398&&u<=433&&v>=548&&v<568) {
        z=17.5;
        material=millPaving(u,v);
      }
      if(u>=398&&u<=433&&v>=568&&v<=599) {
        const steps=Math.min(3,Math.floor((v-568)/7.0));
        z=17.5-steps*3.5;
        material=mod(v-568,7.0)>4.3?'millNosing':'millTread';
        face='millRiser';
      }
      if(u>=548&&u<=577&&v>=451&&v<=470) {
        const steps=Math.min(2,Math.floor((v-451)/7));
        z=17.5-steps*3.5;
        material=mod(v-451,7)>4.3?'millNosing':'millTread';
        face='millRiser';
      }
      const riverStreet=terminal(u,v);
      if(riverStreet&&riverStreet.d<24) {
        z=mix(z,riverStreet.z,1-smooth((riverStreet.d-17)/7));
        if(riverStreet.d<=17)material=riverStreet.d>12?'curb':'bridgeAsphalt';
      }

      for(const [a,b,c,d,h] of supports) {
        const gap=Math.max(0,a-u,u-b,c-v,v-d);
        if(gap>7)continue;
        z=mix(h,z,smooth(gap/7));
        if(gap===0&&!['limestone','sett','settLight','settWarm','joint','crossing','curb','millPaving','millPavingJoint'].includes(material)) {
          material='terraceGravel';
        }
      }
      if(abutment){z=deckLevel;material='dressedStone';}
      if(flat)z=0;
      return {z,material,face};
    }

    function crossing(u,v) {
      const {t,w}=onBridge(u,v);
      if(t>=-8&&t<=length+8&&Math.abs(w)<=bridgeHalfWidth+1.7) {
        const pier=t<6||t>length-6||[.21,.50,.79].some(q=>Math.abs(t-length*q)<=3.3&&Math.abs(w)<=7.8);
        const material=Math.abs(w)<6?'bridgeCycle':Math.abs(w)<8.3?'bridgeMark':'bridgeWalk';
        return {kind:1,z:deckLevel,pier,material};
      }
      const b=terminal(u,v);
      if(!b||b.d>17||u< -99||u>117)return null;
      const bay=mod(u+76,52)-26;
      const aperture=b.z-8.4-9.6*(Math.abs(bay)/22)**2;
      return {kind:2,z:b.z,pier:Math.abs(bay)>=22||u<=-79||u>=97,aperture,
        material:b.d>11.5?'graniteBridge':'bridgeAsphalt'};
    }
    function sample(u,v) {
      const ground=under(u,v),deck=crossing(u,v);
      return deck&&quantize(deck.z)>=quantize(ground.z)?deck:ground;
    }

    const shadeSteps=[.66,.77,.86,.94,1,1.056,1.115];
    const half=342,width=2*half+1,area=width*width,origin=17,level=z=>origin+Math.round(z/cell);
    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const terrain={base:'land',color:colors.parkShade,colors,shadeSteps,walkableMaterials,sample,under,nearStreet,
      waterLevels,riverPath,banksAt,riverAt,dropPaths,bridgeEnds,bridgeHalfWidth,deckLevel,westWalk,eastWalk,lowerBridge,rock,
      crossStreet,curveStreet,highStreet,promenade,terrace,terraceTop,millFrontWalk,
      elevation(u,v){return quantize(sample(...snap(u,v)).z);},
      features:[{shape:'area',level:0,material:'court',points:[[48,-190],[950,-190],[950,190],[48,190]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),half,width,area},palettes={},materials=[];
        const waterColors=[],shallowWaterColors=[],fallColors=[],waterGroups={upper:[],lower:[]};
        for(const [material,color] of Object.entries(colors)) {
          const n=Number.parseInt(color.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const shades=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const start=palettes[material]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)materials[start+i]=material;
          if(waterMaterials.has(material))waterColors.push(...shades);
          if(material==='upperRim'||material==='lowerRim')shallowWaterColors.push(...shades);
          if(fallMaterials.has(material))fallColors.push(...shades);
          for(const tier of ['upper','lower'])if(waterGroupsRaw[tier].has(material))waterGroups[tier].push(...shades);
        }
        const height=new Uint8Array(area),bed=new Uint8Array(area),walls=new Uint16Array(area),floor=new Uint16Array(area);
        const top=new Uint16Array(area),structure=new Uint8Array(area),supports=new Uint8Array(area),arch=new Uint8Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell;
          const base=under(u,v),deck=crossing(u,v);
          bed[i]=level(base.z);
          const shade=base.material==='rock'||base.material==='rockPale'?Math.round(2*noise(u/19,v/15))-1:0;
          floor[i]=palettes[base.material]+4+shade;
          walls[i]=palettes[base.face??base.material]+(waterMaterials.has(base.material)?4:2);
          if(deck&&level(deck.z)>=bed[i]) {
            height[i]=level(deck.z);top[i]=palettes[deck.material]+4;
            structure[i]=deck.kind;supports[i]=deck.pier?1:0;
            if(deck.kind===2)arch[i]=Math.max(0,level(deck.aperture));
          } else {
            height[i]=bed[i];top[i]=floor[i];
          }
          highest=Math.max(highest,height[i]);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          const kind=structure[i];
          if(kind===1&&h===height[i]-1)return palettes.bridgeBeam+3;
          if(kind===2&&(h>=arch[i]||h===height[i]-1))
            return palettes[mod(h+Math.floor(r/7+c/14),4)===0?'graniteSeam':'graniteBridge']+3;
          if(kind&&supports[i]&&h>bed[i])return palettes[kind===1?'bridgePier':'graniteBridge']+3;
          if(h>bed[i])return 0;
          if(h===bed[i])return floor[i];
          return walls[i];
        });
        function index(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?r*width+c:-1;
        }
        const materialAt=(u,v)=>materials[top[index(u,v)]]??null;
        const underMaterialAt=(u,v)=>materials[floor[index(u,v)]]??null;
        const underElevation=(u,v)=>(bed[index(u,v)]-origin)*cell;
        return {...baked,materialAt,underMaterialAt,underElevation,waterLevels,riverPath,banksAt,riverAt,dropPaths,
          waterColors,shallowWaterColors,fallColors,waterGroups,bridgeEnds,bridgeHalfWidth,deckLevel,nearStreet,
          isWater(u,v){return waterMaterials.has(materialAt(u,v));},
          isRiver(u,v){const i=index(u,v);return !supports[i]&&waterMaterials.has(materials[floor[i]]);}};
      },
    };

    const parts=[],voxel=1.35,halfDeck=length/2;
    function rod(x,y,z,a,b,h,r,material) {
      parts.push(`l ${[x,y,z,a,b,h,r].map(value=>Number((value/voxel).toFixed(3))).join(' ')} ${material}`);
    }
    for(const x of [-13.2,13.2]) {
      rod(x,-halfDeck-2,8.35,x,halfDeck+2,8.35,.76,'handrail');
      for(let i=0;i<=9;i++) {
        const y=mix(-halfDeck,halfDeck,i/9);
        rod(x,y,.35,x,y,8.35,.74,'upright');
      }
    }
    const assets=[{label:'fi-palatsinsilta-railing',surface:true,lattice:true,parts,
      colors:{handrail:['#414c49','#566762','#697970'],upright:['#4c5956','#63706a','#7a897e']},
      bounds:{radius:Math.ceil(length/(2*voxel))+6,height:18}}];
    const props=[{label:'fi-palatsinsilta-railing',at:[[(A[0]+B[0])/2,(A[1]+B[1])/2,voxel,heading+Math.atan2(dv,du)*180/Math.PI,null,1,deckLevel]]}];
    return {terrain,assets,props};
  }

  function finlandBuildings(terrain) {
    const assets=[],props=[];
    const colors={
      red:["#783e35","#9e5745","#b87158"], berry:["#693a35","#8e5045","#a96854"],
      apr:["#8e5142","#ae6c53","#c3876a"], clay:["#805447","#9e6a55","#b7866b"],
      wood:["#70524a","#8e6857","#ac8370"], tan:["#807565","#a49683","#bfad96"],
      ash:["#6c6560","#878078","#a29a8c"], foam:["#9c9686","#c3bca7","#d8d2bb"],
      ink:["#383536","#50484a","#6a5c58"], deep:["#48474c","#5e5b60","#777477"],
      slate:["#50565a","#656b6c","#84898a"], steel:["#626b6d","#81898a","#9ea49f"],
      sea:["#435759","#5c7170","#7d8b82"], ice:["#748a89","#91a6a1","#b5c3b8"],
      tea:["#816e5c","#9c8771","#b19b82"], sky:["#4a636a","#657e85","#8a9b9b"],
    };

    function building(label,bounds,top,make,unit=2.5) {
      const [a,b,c,d]=bounds,u=(a+b)/2,v=(c+d)/2,z=terrain.elevation(u,v);
      const model=finlandModel(unit,u,v);
      make(model);
      assets.push({label:`fi-${label}`,parts:model.parts,colors,
        bounds:{radius:Math.ceil(Math.max(b-a,d-c)/(2*unit))+8,height:Math.ceil(top/unit)+5}});
      props.push({label:`fi-${label}`,at:[[u,v,unit,309,null,1,z]]});
    }

    function face({box},axis,edge,side,a,b,z,h,color,reach=1.3) {
      const lo=Math.min(edge-side*.55,edge+side*reach),hi=Math.max(edge-side*.55,edge+side*reach);
      if(axis==="u")box(lo,hi,a,b,z,h,color);
      else box(a,b,lo,hi,z,h,color);
    }

    function window(model,axis,edge,side,x,z,w,h,frame="tea",glass="sea",arch=false) {
      face(model,axis,edge,side,x-w/2-.8,x+w/2+.8,z-.65,z+h+.32,frame);
      face(model,axis,edge,side,x-w/2,x+w/2,z+.75,z+h-(arch?2.65:.54),glass,1.75);
      if(arch)face(model,axis,edge,side,x-w*.36,x+w*.36,z+h-2.8,z+h-.84,glass,1.75);
      if(w>=8.7)face(model,axis,edge,side,x-.61,x+.61,z+.6,z+h-1.15,frame,1.94);
      if(h>=12)face(model,axis,edge,side,x-w*.46,x+w*.46,z+h*.41,z+h*.41+.73,frame,1.97);
      face(model,axis,edge,side,x-w*.57,x+w*.57,z-.55,z+.56,frame,1.8);
    }

    function door(model,axis,edge,side,x,z,w,h,steps=true,leaf="ink") {
      const {box}=model;
      face(model,axis,edge,side,x-w/2-1.1,x+w/2+1.1,z+.18,z+h+1.58,"tea");
      face(model,axis,edge,side,x-w/2,x+w/2,z+.7,z+h,leaf,2.25);
      face(model,axis,edge,side,x-.64,x+.64,z+.7,z+h-1.15,"ink",2.5);
      if(!steps)return;
      const a=Math.min(edge,edge+side*3.2),b=Math.max(edge,edge+side*3.2);
      if(axis==="u")box(a,b,x-w/2-1.8,x+w/2+1.8,0,1.65,"tan");
      else box(x-w/2-1.8,x+w/2+1.8,a,b,0,1.65,"tan");
    }

    function wall({box},a,b,c,d,h,color) {
      box(a,b,c,d,0,h,color);
      box(a-.36,b+.36,c-.4,d+.4,0,3.2,"ash");
      box(a-.65,b+.65,c-.65,d+.65,h-1.35,h+.36,"ink");
    }

    function roof({box,rod},axis,a,b,c,d,h,rise,material,edge="deep") {
      const slab=axis==="u"?box:(a,b,c,d,z,h,m)=>box(c,d,a,b,z,h,m);
      const p=(x,y,z)=>axis==="u"?[x,y,z]:[y,x,z];
      const mid=(c+d)/2,count=Math.ceil(rise/2.0);
      for(let i=0;i<count;i++) {
        const t=i/count,lo=c+(mid-c)*t,hi=d+(mid-d)*t;
        slab(a,b,lo,hi,h+rise*t-.25,h+rise*(i+1)/count+.14,material);
      }
      for(const end of [a,b])for(const side of [c,d])
        rod(p(end,side,h+.1),p(end,mid,h+rise),.73,edge);
      rod(p(a,mid,h+rise),p(b,mid,h+rise),.83,edge);
    }

    function powerHouse() {
      const front=-244;
      building("tr52-powerhouse",[-281,front,1,45],31,model=>{
        const {box}=model;
        wall(model,-281,front,1,45,23.1,"berry");
        box(-282.25,front+1.9,-.3,46.1,21.5,23.65,"tea");
        box(-280.65,front+.4,.6,45.4,23.25,24.85,"berry");
        roof(model,"v",.15,46.0,-281.2,front+.2,24.5,3.25,"slate");
        for(const v of [6.1,14.3,22.5,30.7,38.9]) {
          window(model,"u",front,1,v,5.65,5.3,13.9,"foam","ink",true);
          face(model,"u",front,1,v-4.1,v-3.1,3.05,21.2,"red",.98);
        }
        for(const u of [-272.5,-262.7,-252.1]) {
          window(model,"v",45,1,u,5.8,6.8,13.85,"tea","sea");
          window(model,"v",1,-1,u,5.85,6.65,13.8,"tea","ink");
        }
        door(model,"u",-281,-1,19,1.3,9.1,12,false);
      },2.12);
    }

    function koskitehdas() {
      const front=-253.3;
      building("tr4-koskitehdas",[-318,front,53,176],42,model=>{
        const {box}=model;
        wall(model,-318,front,53,176,31.85,"red");
        roof(model,"v",51.85,177.1,-319.15,front+1.25,31.7,7.13,"slate");
        box(-317.9,front+.8,52.35,176.55,29.7,31.65,"berry");
        for(const v of [60.9,73.4,86.5,99.35,112.5,125.5,138.4,151.4,165.3]) {
          for(const z of [4.35,13.1,21.9])
            window(model,"u",front,1,v,z,6.45,7.1,"tea","ink",true);
          face(model,"u",front,1,v+5.4,v+6.35,3.9,29.1,"berry",1.08);
        }
        for(const side of [-1,1])for(const u of [-305.5,-290.5,-275.5,-261.5]) {
          const v=side>0?176:53;
          for(const z of [4.45,13.35,22.0])window(model,"v",v,side,u,z,7.2,7.25,"tea","sea",true);
        }
        door(model,"u",-318,-1,109,1.35,11.0,13.5,false);
        box(-276.55,-271.8,136.1,142.5,37.9,41.15,"deep");
      },2.33);
    }

    function loomHall() {
      building("tampella-weaving-hall",[216,538,386,482],55,model=>{
        const {box,rod}=model;
        wall(model,216,538,386,482,39,"red");
        roof(model,"u",214.85,539.25,384.75,483.2,38.9,7.2,"slate");
        box(231.5,522.6,425.3,441.4,43.4,51.25,"steel");
        box(232,522.6,424.7,442.2,50.65,53.8,"deep");
        box(231.5,522.6,439.55,442.0,44.4,51.3,"sea");
        box(232,522.35,424.25,426.05,44.35,51.25,"sea");
        for(let u=237.5;u<521;u+=16.25) {
          rod([u,442.11,44.45],[u,442.11,51.65],.77,"ice");
          rod([u,425.15,44.45],[u,425.15,51.65],.72,"steel");
        }
        box(216,538,480.76,483.65,36.8,38.1,"berry");
        for(let u=228;u<531;u+=21.5) {
          for(const [z,h] of [[5.8,13.1],[22.6,12.85]]) {
            if(z>15||Math.abs(u-391)>13)window(model,"v",482,1,u,z,10.25,h,"foam","sea",true);
            window(model,"v",386,-1,u,z,10.15,h,"tea","sea",true);
          }
          const pier=u+10.25;
          box(pier-.85,pier+.85,481.2,482.86,3.4,36.7,"berry");
        }
        for(const v of [403.5,429.1,454.3,473])
          window(model,"u",538,1,v,v===429.1?20.6:7.3,v===473?7.5:11.7,v===429.1?14.5:23.3,"foam","sea",true);
        for(const v of [405.15,430.2,455.3])window(model,"u",216,-1,v,8.1,9.55,20.6,"tea","sea",true);
        door(model,"v",482,1,391,1.16,12.1,14.55,true,"sea");
        box(383.5,398.5,481.5,487.55,15.05,16.55,"ink");
        door(model,"u",538,1,436.0,1.16,11.35,13.6,true,"sea");
        box(537.65,542.25,429.45,442.55,14.3,15.65,"ink");
      },2.85);
    }

    function housing() {
      building("tampella-glazed-balconies",[447,594,-437,-345],55,model=>{
        const {box,rod}=model;
        wall(model,447,594,-437,-345,48,"clay");
        box(447.3,593.7,-436.6,-345.2,46.8,49.5,"slate");
        box(497,548,-413.5,-388,49,51.8,"deep");
        box(447.35,593.55,-346.5,-343.8,4.15,45.88,"clay");
        for(const x of [470,503.6,537.4,570.8]) {
          for(const z of [9.3,19.1,29.05,39.0]) {
            face(model,"v",-343.8,1,x-11.1,x+11.1,z,z+6.4,"sky",1.65);
            box(x-12.0,x+12.1,-344.2,-335.45,z-.95,z+.7,"tea");
            box(x-12,x+12,-336.25,-334.65,z+.55,z+3.65,"ice");
            for(const u of [x-11.7,x,x+11.7])rod([u,-334.75,z+.55],[u,-334.75,z+5.22],.67,"steel");
            rod([x-12,-334.75,z+5.1],[x+12.1,-334.75,z+5.1],.75,"foam");
          }
        }
        for(const v of [-425,-408,-389,-369,-352])for(const z of [6,15.5,25.4,35.3])
          window(model,"u",594,1,v,z,7.3,5.85,"tan","sea");
        door(model,"v",-344.7,1,487,1.0,8.5,10.7);
      },2.6);
    }

    function streetBlock(label,a,b,c,d,h,rise,axis,color,bays,entry) {
      building(label,[a,b,c,d],h+rise+3,model=>{
        const {box}=model;
        wall(model,a,b,c,d,h,color);
        if(rise>0) {
          if(axis==="u")roof(model,"u",a-.7,b+.72,c-.8,d+.8,h,rise,"deep");
          else roof(model,"v",c-.75,d+.72,a-.8,b+.82,h,rise,"slate");
        } else box(a,b,c,d,h-.42,h+2.05,"slate");
        for(let i=0;i<bays;i++) {
          const v=c+(d-c)*(i+.5)/bays;
          window(model,"u",b,1,v,h*.29,7.0,h*.36,"tea","sea",h>31);
          if(h>28)window(model,"u",b,1,v,h*.69,6.45,h*.2,"tea","ink",h>38);
        }
        for(let u=a+12;u<b-7;u+=16.5) {
          if(!entry||Math.abs(u-entry[0])>10)window(model,"v",d,1,u,h*.28,6.9,h*.36,"tea","sea",h>28);
          if(h>31)window(model,"v",d,1,u,h*.7,6.1,h*.2,"tea","ink");
        }
        if(entry)door(model,"v",d,1,entry[0],1,entry[1],entry[2],true,entry[3]);
      },2.53);
    }

    powerHouse();
    koskitehdas();
    loomHall();
    housing();
    streetBlock("finlayson-inner-wing",-389,-331,-18,142,32,6.7,"v","berry",9,null);
    streetBlock("finlayson-lower-mill",-357,-183,223,305,37,7.75,"v","berry",6,null);
    streetBlock("finlayson-finishing-wing",-314,-166,334,390,32,3.4,"v","clay",4,null);
    streetBlock("guard-building",155,207,399,467,25,4.15,"v","clay",3,[188,9.3,12.9,"ink"]);
    streetBlock("low-weaving-annex",554,632,375,430,20,2.3,"u","berry",3,[589,12.1,13.0,"slate"]);
    streetBlock("park-edge-block",119,242,-449,-355,32,8.45,"v","apr",5,null);
    streetBlock("fine-stone-block",295,433,-448,-372,38,2.05,"u","tan",5,null);
    streetBlock("brick-workshop",641,745,-410,-346,26.5,14.1,"u","apr",4,null);
    streetBlock("north-factory",797,920,-434,-322,41,7.65,"u","red",6,null);
    streetBlock("upper-street-block",952,1099,-413,-329,32,2.7,"v","tan",5,null);
    streetBlock("lower-terrace-house",766,854,426,509,32.5,8.6,"v","clay",4,null);
    streetBlock("lower-yard-works",1085,1240,357,480,38,9.2,"u","berry",7,null);
    return {assets,props};
  }

  function finlandPlanting(terrain) {
    const assets=[],props=[];
    function crown(seed,tree) {
      let state=seed;
      const random=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
      const {parts,box,rod,disk}=finlandModel(1.5);
      const height=tree?31:21;
      const width=tree?13:10;
      rod([0,0,0],[1,-.7,height*.75],tree?1.11:1.25,tree?"birch":"bark");
      for(let i=0;i<(tree?22:16);i++) {
        const angle=random()*2*Math.PI,range=random()*width;
        const depth=.7+random()*.3;
        const u=Math.cos(angle)*range,v=Math.sin(angle)*range*depth;
        const top=(tree?15.9:10.6)+random()*(height*.47)-range*.19;
        const r=(tree?4.3:3.1)+random()*(tree?3.6:2.7);
        if(i%5===0)rod([0,0,height*.41],[u*.8,v*.8,top+1.6],.58,tree?"birch":"bark");
        disk(u,v,top,r*1.18,r,r*(.81+random()*.25),
          ["shadowLeaf","leaf","sunLeaf","leaf"][Math.floor(random()*4)]);
      }
      box(-.8,1.2,-.9,1.1,0,2.3,tree?"birch":"bark");
      return parts;
    }
    const treeColors={
      birch:["#676358","#a29b87","#c7c0a9"],
      bark:["#514638","#70604a","#8b7358"],
      shadowLeaf:["#4c634d","#627756","#728864"],
      leaf:["#607451","#778c5e","#899970"],
      sunLeaf:["#738458","#8b9e68","#a0ae78"],
    };
    const typical=[
      {label:"fi-park-birch",parts:crown(57,true),at:[]},
      {label:"fi-verge-tree",parts:crown(221,false),at:[]},
      {label:"fi-park-broadleaf",parts:crown(851,true),at:[]},
    ];
    for(const asset of typical) {
      assets.push({label:asset.label,parts:asset.parts,colors:treeColors,bounds:{radius:18,height:29}});
      props.push({label:asset.label,at:asset.at});
    }
    const placements=[
      [32,-268,1.56,0],[79,-265,1.48,2],[92,-284,1.41,1],[134,-263,1.58,0],
      [159,-287,1.45,2],[184,-300,1.26,1],[191,-254,1.47,0],
      [270,-306,1.16,1],[331,-302,1.35,0],[408,-305,1.45,2],
      [388,-264,1.21,1],[432,-271,1.3,0],[477,-272,1.32,0],[525,-273,1.26,1],
      [572,-271,1.28,0],[616,-277,1.34,2],[654,-281,1.23,1],
      [538,-300,1.42,0],[751,-293,1.44,2],
      [781,-307,1.3,0],[920,-291,1.48,2],[1000,-288,1.26,0],
      [-289,-147,1.44,2],[-315,-131,1.49,0],[-346,-121,1.44,2],
      [152,334,1.19,1],[172,315,1.23,0],[332,346,1.33,0],
      [239,522,1.39,2],[380,531,1.49,0],[533,642,1.46,2],[568,497,1.34,1],
      [476,315,1.14,1],[533,318,1.18,0],[581,315,1.24,2],[645,313,1.25,1],
      [694,482,1.33,0],[712,525,1.48,2],[904,449,1.58,2],[975,407,1.2,1],
      [780,319,1.37,0],[864,331,1.19,2],[952,312,1.17,1],[1054,306,1.32,0],
    ];
    const planted=new Set(["park","parkShade","parkSun","grassVerge","terraceGravel"]);
    for(const [u,v,unit,key] of placements) {
      if(planted.has(terrain.sample(u,v).material))
        typical[key].at.push([u,v,unit,finlandHeading+(u%39)]);
    }

    // 石張りの島にあるテラコッタの鉢と細い常緑樹。
    const unit=1.3,u=134,v=239;
    const {parts,rod,disk}=finlandModel(unit,u,v);
    disk(u,v,0,1.7,23,13.2,"island");
    disk(u,v,1.1,.7,21,11.6,"paving");
    for(const [x,y,h] of [[120,238,12.8],[134,243,16.9],[146,234,14.1]]) {
      disk(x,y,1.65,4.6,3.6,3.5,"pot");
      disk(x,y,5.6,1.1,4.3,4,"rim");
      disk(x,y,6.55,.65,3.25,3.05,"soil");
      rod([x,y,7],[x+.25,y,7+h*.8],.54,"bark");
      for(let i=0;i<6;i++) {
        const t=i/6,r=3.55*(1-t*.8);
        disk(x+.6*Math.sin(i*1.5),y,7+h*t,h/6+.18,r,r*.9,i%2?"leaf":"shadowLeaf");
      }
    }
    assets.push({label:"fi-veturiaukio-pots",parts,bounds:{radius:24,height:24},
      colors:{...treeColors,island:["#8d7a69","#a89683","#c1ae95"],paving:["#7f786c","#9d9181","#b5a899"],
        pot:["#8f5f48","#ae7b5d","#c49470"],rim:["#a87557","#c38b63","#d4a27e"],soil:["#5b5141","#706048","#856f52"]}});
    props.push({label:"fi-veturiaukio-pots",at:[[u,v,unit,finlandHeading,null,1,0]]});

    const rackUnit=1.2;
    const rack=finlandModel(rackUnit);
    for(let i=-13;i<=13;i+=8.5) {
      rack.rod([0,i-2.7,0],[0,i-2.7,5.8],.56,"frame");
      rack.rod([0,i-2.7,5.8],[0,i+2.7,5.8],.56,"frame");
      rack.rod([0,i+2.7,5.8],[0,i+2.7,0],.56,"frame");
      for(const x of [-7,5.9]) {
        for(let side=0;side<10;side++) {
          const a=2*Math.PI*side/10,b=2*Math.PI*(side+1)/10;
          rack.rod([x+3.25*Math.cos(a),i,3.35+3.23*Math.sin(a)],
            [x+3.25*Math.cos(b),i,3.35+3.23*Math.sin(b)],.43,"tire");
        }
        rack.rod([x,i,1.1],[x,i,5.8],.34,"frame");
      }
      const rear=[-7,i,3.6],center=[-.5,i,3.25],neck=[3.2,i,7.7],seat=[-3.6,i,7.75];
      for(const [a,b] of [[rear,seat],[rear,center],[center,seat],[center,neck],[seat,neck]]) {
        rack.rod(a,b,.62,"white");
      }
      rack.rod(neck,[5.9,i,3.5],.54,"white");
      rack.rod([3.5,i,7.5],[3.1,i,10.1],.52,"frame");
      rack.rod([3.1,i-1.8,10.1],[3.1,i+1.8,10.1],.50,"frame");
      rack.rod([-5.1,i,8.4],[-2.4,i,8.4],.62,"tire");
    }
    const bikeParking=[187,258];
    const tarmac=new Set(["terraceGravel","dressedStone","walkway","curb","sett","court","squareJoint",
      "millPaving","millPavingJoint"]);
    function fixedGround(x,y,dx,dy) {
      const z=terrain.elevation(x,y);
      return [[x,y],[x-dx,y-dy],[x-dx,y+dy],[x+dx,y-dy],[x+dx,y+dy]]
        .every(([u,v])=>tarmac.has(terrain.sample(u,v).material)&&terrain.elevation(u,v)===z);
    }
    if(fixedGround(...bikeParking,10,14)) {
      assets.push({label:"fi-vapriikki-bicycle-rack",parts:rack.parts,lattice:true,bounds:{radius:23,height:16},
        colors:{frame:["#626359","#858578","#a19e8d"],tire:["#393b38","#555751","#76776b"],
          white:["#a6a59b","#c3c1b0","#ded9c2"]}});
      props.push({label:"fi-vapriikki-bicycle-rack",at:[[...bikeParking,rackUnit,finlandHeading]]});
    }
    const benchUnit=1.35;
    const seat=finlandModel(benchUnit);
    seat.box(-9.8,9.8,-2.1,2.1,3,3.9,"wood");
    seat.box(-9.8,9.8,1.6,2.4,5.1,6.9,"wood");
    for(const x of [-6.7,6.7]) {
      seat.box(x-.9,x+.9,-2.45,2.45,0,3.0,"iron");
      seat.box(x-.8,x+.8,1.45,2.65,3.1,6.6,"iron");
    }
    const furnishings=[[146,252],[612,529],[901,373]]
      .filter(([u,v])=>fixedGround(u,v,7,2)).map(([u,v])=>[u,v,benchUnit,finlandHeading]);
    if(furnishings.length) {
      assets.push({label:"fi-terrace-bench",parts:seat.parts,bounds:{radius:12,height:10},
        colors:{wood:["#9e8e74","#c0af8d","#d8c7a4"],iron:["#66665b","#878374","#9e9886"]}});
      props.push({label:"fi-terrace-bench",at:furnishings});
    }
    return {assets,props:props.filter(prop=>prop.at.length)};
  }

  function finlandWaterMotion(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const upper=1,drop=2,lower=4, colors=new Map(),masks=new WeakMap();
    for(const [kind,palette] of [[upper,ground.waterGroups.upper],[drop,ground.fallColors],[lower,ground.waterGroups.lower]]) {
      for(const rgb of palette) {
        const color=pack(rgb);
        colors.set(color,(colors.get(color)??0)|kind);
      }
    }
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const floor=ground.waterLevels.lower;
    const fraction=n=>n-Math.floor(n);
    const routes=ground.dropPaths.map(({points,halfWidth})=>{
      const head=points[0],toe=points.at(-1),du=toe[0]-head[0],dv=toe[1]-head[1];
      const span=Math.hypot(du,dv);
      let length=0;
      const segments=points.slice(1).map(([u,v,z],i)=>{
        const from=points[i],delta=[u-from[0],v-from[1],z-from[2]];
        const size=Math.hypot(...delta),start=length;
        length+=size;
        return {from,delta,start,size};
      });
      return {head,toe,halfWidth,segments,length,across:[dv/span,-du/span],along:[du/span,dv/span]};
    });

    return (ctx,scene,seconds)=>{
      if(seconds==null)return;
      const {width,height,scale,middle}=scene;
      let view=masks.get(scene);
      if(!view) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        const mask=Uint8Array.from(pixels,color=>colors.get(color)??0),foam=[];
        const radius=Math.ceil(18*scale)+3;
        for(const {toe,halfWidth,along,across} of routes) {
          const [a,b]=toe;
          const cx=Math.round(width/2+(-(a-500)*sin-b*cos)*scale);
          const cy=Math.round(middle+(((a-500)*cos-b*sin)*pitch-floor)*scale);
          for(let y=Math.max(0,cy-radius);y<Math.min(height,cy+radius+1);y++) {
            const depth=((y+.5-middle)/scale+floor)/pitch;
            for(let x=Math.max(0,cx-radius);x<Math.min(width,cx+radius+1);x++) {
              if(!(mask[y*width+x]&drop))continue;
              const side=(x+.5-width/2)/scale,u=500-side*sin+depth*cos,v=-side*cos-depth*sin;
              const down=(u-a)*along[0]+(v-b)*along[1],cross=(u-a)*across[0]+(v-b)*across[1];
              if(down< -1.1||down>6.4||Math.abs(cross)>halfWidth+.6)continue;
              if(ground.isRiver(u,v)&&ground.underElevation(u,v)===floor&&ground.underMaterialAt(u,v)==='fallFoam') {
                foam.push({x,y,phase:cross*.52+down*.91});
              }
            }
          }
        }
        view={mask,foam};
        masks.set(scene,view);
      }

      function mark(kind,u,v,z,opacity,previous=-1) {
        const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
        const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
        const index=y*width+x;
        if(x<0||x>=width||y<0||y>=height||index===previous||!(view.mask[index]&kind))return previous;
        ctx.globalAlpha=opacity;
        ctx.fillRect(x,y,1,1);
        return index;
      }

      function flow(kind,[anchorU,anchorV],minV,extent,z,seed) {
        const [west,east]=ground.banksAt(anchorV);
        const slot=(anchorU-west)/(east-west),count=kind===upper?19:22;
        for(let j=0;j<count;j++) {
          const i=j+seed, speed=kind===upper?6+i%5:13+i%8;
          const head=((j+.28*Math.sin(i*1.61))*extent/count+seconds*speed)%extent;
          const length=(kind===upper?9:13)+i*11%14;
          const offset=(i*17%19-9)*1.27;
          const opacity=(kind===upper?.22:.34)*(.82+.18*Math.cos(seconds*.7+i));
          let previous=-1;
          for(let d=0;d<length;d+=1.5) {
            const v=minV+(head-d+extent)%extent,[a,b]=ground.banksAt(v);
            const u=a+(b-a)*slot+offset+.85*Math.sin(v*.055+i);
            if(ground.isRiver(u,v)&&ground.underElevation(u,v)===z) {
              previous=mark(kind,u,v,z,opacity*Math.sin(Math.PI*(d+1)/(length+2)),previous);
            }
          }
        }
      }

      ctx.save();
      for(const [i,route] of routes.entries()) {
        const {head,toe,halfWidth,segments,length,across,along}=route;
        ctx.fillStyle='#85a9af';
        flow(upper,head,head[1]-171,159,ground.waterLevels.upper,i*45);
        ctx.fillStyle='#88aeb1';
        flow(lower,toe,toe[1]+11,147,ground.waterLevels.lower,19+i*38);

        for(let strand=0;strand<13;strand++) {
          const phase=fraction(seconds*(.76+strand%5*.123)+strand*.147+i*.263);
          const offset=halfWidth*((strand*9%13)/12-.5)*1.74;
          ctx.fillStyle=strand%4===0?'#d1e5dd':'#adcac7';
          let previous=-1;
          for(let j=0;j<5;j++) {
            const p=phase-j*.028;
            if(p<0)break;
            const at=(.56*p+.44*p*p)*length;
            const {from,delta,start,size}=segments.find(s=>at<s.start+s.size)??segments.at(-1);
            const t=(at-start)/size;
            const u=from[0]+delta[0]*t+across[0]*offset,v=from[1]+delta[1]*t+across[1]*offset;
            const z=from[2]+delta[2]*t;
            previous=mark(drop,u,v,z,(.54-j*.079)*(.66+.34*p),previous);
          }
        }

        ctx.fillStyle='#b1ccc9';
        for(let j=0;j<12;j++) {
          const phase=fraction(seconds*(1.23+j%4*.16)+j*.223+i*.32);
          const ahead=1.6+phase*(8+j%5),side=halfWidth*((j*7%13)/12-.5)*1.7;
          const u=toe[0]+along[0]*ahead+across[0]*side,v=toe[1]+along[1]*ahead+across[1]*side;
          if(ground.isRiver(u,v)&&ground.underElevation(u,v)===floor) {
            const splash=ground.underMaterialAt(u,v)==='fallFoam'?drop:lower;
            mark(splash,u,v,floor,(.38-j%3*.04)*(1-phase));
          }
        }
      }
      ctx.fillStyle='#d6e5dc';
      for(const {x,y,phase} of view.foam) {
        ctx.globalAlpha=.08+.105*(1+Math.cos(seconds*5.5-phase));
        ctx.fillRect(x,y,1,1);
      }
      ctx.restore();
    };
  }

  const vapriikki=finlandVapriikki();
  const land=finlandTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:12,key:"finland",place:"フィンランド",name:"ヴァプリッキ博物館とタンメルコスキ",
    site:"ピルカンマー県タンペレ、タンペッラ地区とタンメルコスキ上流",
    landmark:"ヴァプリッキ博物館（Museokeskus Vapriikki）主ホールの来館口",
    description:"水力で発展したタンペレの工場街。煉瓦の機械工場を使った博物館の暗い戸を出ると、石畳と街路の横断歩道が続く。上流のパラツィンシルタの下で川は露岩と両岸の水路に分かれる。手前に織物棟と石段、坂の上に新旧の建物が並ぶ。戦場では広場を広げ、橋と街区を近づけている。",
    sources:[
      ["タンペレ市博物館・来館口と旧機械工場の平面図","https://siiri.tampere.fi/displayContent.do?disposition=attachment&type=master&uri=http%3A%2F%2Fsiiri.tampere.fi%2Fcontent%2F20230901%2F16946693019840.pdf#page=44"],
      ["ヴァプリッキ博物館・石畳の広場と玄関の写真","https://www.vapriikki.fi/uploads/sites/81/2024/11/813d22ed-toimintakertomus2023_pieni.pdf#page=2"],
      ["タンペレ大学・主玄関と両翼の現地写真","https://events.tuni.fi/csear2026/venues/"],
      ["タンペレ市・正射モザイクと国土測量局の標高資料","https://www.tampere.fi/kartta/paikkatietoaineistojen-latauspalvelut-ja-rajapinnat"],
      ["タンペレ市・パラツィンシルタと上流の工業景観","https://www.tampere.fi/sites/default/files/2023-03/yk051_tammerkosken_ylittavien_siltojen_selvitys_7.3.2023.pdf#page=44"],
      ["タンペレ市・タンメルコスキの発電水路と落差","https://www.tampere.fi/sites/default/files/2023-03/yk051_tammerkosken_ylittavien_siltojen_selvitys_7.3.2023.pdf#page=82"],
      ["タンペレ市・対岸のフィンレイソン工場群の建物台帳","https://kartat.tampere.fi/www/arkisto/kaava_seloste/007299.pdf#page=10"],
      ["タンペレ市博物館・織物工場と坂の上の街区","https://siiri.tampere.fi/displayContent.do?disposition=attachment&type=master&uri=http%3A%2F%2Fsiiri.tampere.fi%2Fcontent%2F20230901%2F16946693019840.pdf#page=20"],
    ],
    terrain,fort:vapriikki.parts,fortScale:vapriikki.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,finlandBuildings(terrain),finlandPlanting(terrain)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=finlandFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??finlandHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??finlandHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const water=finlandWaterMotion(ground,art.camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,camera,seconds) {
          scene.paintMotion(ctx,camera,seconds);
          water(ctx,camera,seconds);
        },
        drawEnemyFort:finlandFortStamp(renderer,art.camera,vapriikki,paint),
      };
    },
  });

})();

