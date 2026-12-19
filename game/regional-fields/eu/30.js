"use strict";

(() => {

  const borgundHeading=309;

  function borgundModel(unit,originU,originV) {
    const parts=[];
    const coordinates=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function shape(type,values,material) {
      parts.push(`${type} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0,u1,v0,v1,z0,z1,material,round=0) {
      if(u0>=u1||v0>=v1||z0>=z1)return;
      shape("b",[...coordinates((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),
        (u1-u0)/(2*unit),(z1-z0)/(2*unit),round/unit],material);
    }
    function rod(a,b,radius,material) {
      shape("l",[...coordinates(...a),...coordinates(...b),radius/unit],material);
    }
    function oval(u,v,z,ru,rv,rz,material) {
      shape("e",[...coordinates(u,v,z),rv/unit,ru/unit,rz/unit],material);
    }
    return {parts,box,rod,oval};
  }

  function borgundStaveChurch() {
    const u=12,v=0,unit=1.34,sill=76;
    const {parts,box,rod,oval}=borgundModel(unit,u,v);
    const colors={
      tar:["#2f2928","#443731","#5d4b40"], oak:["#43352e","#5d4737","#795b43"],
      weather:["#514139","#6e5544","#876e53"], eave:["#332c2b","#4d4039","#665348"],
      lower:["#3a3533","#514942","#6d6056"], nave:["#3a3332","#4d4543","#6c5e55"],
      choir:["#453832","#594b42","#756259"], tower:["#4c4239","#61574b","#796b5e"],
      tile:["#423833","#554840","#6a5b51"], cap:["#5b4e48","#766356","#8c7964"],
      stone:["#645d54","#827976","#a79b8a"], seam:["#574e4c","#746a60","#928676"],
      recess:["#292426","#362b2a","#483934"], metal:["#363330","#55524b","#756a58"],
      litOak:["#5c4434","#806044","#9b7d5d"], threshold:["#867969","#a09582","#c1b29a"],
    };
    const rail=(u0,u1,v0,v1,z,r,ink)=>rod([u0,v0,z],[u1,v1,z],r,ink);
    const lerp=(a,b,t)=>a+(b-a)*t;

    function gable(axis,begin,end,left,right,z,rise,roof,withTiles=true) {
      const base=(left+right)/2, layers=Math.ceil(rise/1.40);
      for(let i=0;i<layers;i++) {
        const t=i/layers,e=(i+1)/layers;
        const lo=lerp(left,base,t), hi=lerp(right,base,t);
        const color=withTiles&&i%4===3?"tile":roof;
        if(axis==="v")box(lo,hi,begin,end,z+t*rise,z+e*rise+.1,color);
        else box(begin,end,lo,hi,z+t*rise,z+e*rise+.1,color);
      }
      const p=(a,b,h)=>axis==="v"?[b,a,h]:[a,b,h];
      for(const end0 of [begin,end])for(const side of [left,right])
        rod(p(end0,side,z+.5),p(end0,base,z+rise),.87,"cap");
      for(const side of [left,right])rod(p(begin,side,z),p(end,side,z),.75,"eave");
      rod(p(begin,base,z+rise),p(end,base,z+rise),.86,"cap");
      if(!withTiles)return;
      for(const side of [left,right])for(let row=0;row<4;row++) {
        const t=.18+row*.18,l=lerp(side,base,t);
        for(let a=begin+4+(row%2)*2;a<end-3;a+=6.2) {
          const h=z+rise*t+.70;
          rod(p(a,l,h),p(a+1.35,l,h),.36,(row+Math.floor(a/6.2))%5===0?"weather":"cap");
        }
      }
    }

    function galleryRoof(a,b,c,d,innerA,innerB,innerC,innerD,z,h,roof) {
      const steps=Math.ceil(h/1.45);
      for(let i=0;i<steps;i++) {
        const t=i/steps,low=z+h*t,high=z+h*(i+1)/steps+.12;
        const x=lerp(a,innerA,t),y=lerp(b,innerB,t),l=lerp(c,innerC,t),r=lerp(d,innerD,t);
        const color=i%4===2?"tile":roof;
        box(x,x+4,l,r,low,high,color);
        box(y-4,y,l,r,low,high,color);
        box(x,y,l,l+3.8,low,high,color);
        box(x,y,r-3.8,r,low,high,color);
      }
      rail(a,b,c,c,z+.2,.85,"eave");rail(a,b,d,d,z+.2,.85,"eave");
      rail(a,a,c,d,z+.2,.85,"eave");rail(b,b,c,d,z+.2,.85,"eave");
    }

    function pyramid(u0,v0,z,half,rise) {
      const count=Math.ceil(rise/1.32);
      for(let i=0;i<count;i++) {
        const inset=half*(1-i/count);
        box(u0-inset,u0+inset,v0-inset,v0+inset,z+i*rise/count,z+(i+1)*rise/count+.15,
          i%4===2?"tile":"tower");
      }
      for(const a of [-half,half])for(const b of [-half,half])
        rod([u0+a,v0+b,z],[u0,v0,z+rise],.76,"cap");
    }

    function gallerySection(a,b,z,h) {
      box(44,53,a,b,z,h,"tar");
      box(51,54,a,b,h-.55,h+1.3,"oak");
      box(49,54,a,b,20.2,23,"oak");
      const n=Math.max(1,Math.round((b-a)/5.5));
      for(let i=0;i<=n;i++) {
        const v0=lerp(a,b,i/n);
        box(50,54.4,v0-.79,v0+.79,h,22,"oak");
        if(i===n)continue;
        const b0=lerp(a,b,(i+1)/n),c=(v0+b0)/2;
        rod([54.3,v0,17.2],[54.3,c,20.3],.75,"oak");
        rod([54.3,c,20.3],[54.3,b0,17.2],.75,"oak");
      }
      for(let v0=a+3;v0<b;v0+=6.7)
        rod([53.2,v0,4],[53.2,v0,h-.4],.40,"weather");
    }

    // Stone packing under the sills and the enclosed wall behind the gallery.
    box(-51,53,-47,54,-.7,2.15,"stone",.65);
    box(-46,46,-43,50,2,7,"oak");
    box(-42,43,-39,47,5,36,"tar");
    box(-50,-46,-44,52,4,23,"tar");
    box(-48,51,48,54,3,17.1,"tar");
    box(-49,53,-47,-43,3,22.5,"tar");
    for(const a of [-37,-25,-13,-1,11,23,35,47])rod([a,54,4],[a,54,16],.54,"weather");
    for(const a of [-48,49])for(const b of [-46,51])rod([a,b,2],[a,b,23],1.65,"oak");
    gallerySection(-46,-20.5,2.4,13.4);
    gallerySection(20.5,53,2.4,13.4);
    galleryRoof(-57,58,-51,58,-36,36,-43,47,22,15,"lower");

    // Raised central room over the lower aisle, with small round openings beneath the eaves.
    box(-36,38,-40,45,29,47.8,"tar");
    for(const z of [32.3,45.8])rail(38,38,-40,45,z,1.1,"oak");
    for(const v0 of [-27,-9,9,27]) {
      oval(38.4,v0,41.7,.88,1.9,1.93,"cap");
      oval(39.01,v0,41.7,.55,.95,.94,"recess");
    }
    for(const v0 of [-39,-29,-18,-7,5,16,27,38])rail(38.4,38.4,v0,v0+6,34.2,.53,"weather");
    gable("v",-45,50,-40,42,46,25,"nave");

    // A gable carries the two square, tapering roofs and the thin wood-and-iron tip.
    box(-12.5,14.4,-17,19,64.5,77.2,"tar");
    rail(15.0,15.0,-17,19,76.8,1.05,"cap");
    for(const v0 of [-14,-8,-2,4,10,16])rod([14.5,v0,68.5],[14.5,v0,76.3],.53,"weather");
    gable("v",-21.5,24.5,-15.5,15.5,76,8,"tower",false);
    box(-6.6,6.6,-5.5,9.5,81,86.8,"tar");
    pyramid(0,2,85.1,9.7,7.1);
    box(-2.65,2.65,-.8,4.8,90.1,93.4,"oak");
    pyramid(0,2,92.25,4.65,4.1);
    rod([0,2,93.6],[0,2,98.7],.86,"metal");
    rod([0,.25,97.2],[0,3.75,97.2],.70,"metal");

    // Dragon necks rise out of their ridges, with a forward jaw and an ear.
    for(const [end,sign,z,u0] of [[-45,-1,71,1],[50,1,71,1],[-21.5,-1,83.6,0],[24.5,1,83.6,0]]) {
      rod([u0,end-2*sign,z-.3],[u0,end+3.8*sign,z+1],1.03,"tar");
      rod([u0,end+3.8*sign,z+1],[u0,end+6.6*sign,z+4],1.02,"oak");
      rod([u0,end+6.4*sign,z+3.9],[u0,end+10*sign,z+3.15],.79,"oak");
      rod([u0,end+6.3*sign,z+3.94],[u0,end+6.2*sign,z+5.15],.62,"tar");
      rail(u0,u0,end+7.2*sign,end+8.7*sign,z+3.25,.46,"cap");
    }

    // Lower choir and half-round apse east of the entrance.
    box(-35,34,-80,-43,-.25,3.05,"stone");
    box(-35,35,-78,-42,3,24,"tar");
    galleryRoof(-42,42,-83,-39,-25,27,-77,-46,19,12,"lower");
    box(-25,28,-74,-44,25,33.2,"tar");
    gable("v",-80,-39,-35,36,31,20,"choir");
    const apseU=-2,apseV=-80;
    for(const [centerZ,ru,rv,baseZ] of [[0.9,24,14,1.4],[11,22,16,11],[25,18,14,7.4]])
      oval(apseU,apseV,centerZ,ru,rv,baseZ,centerZ<2?"stone":"tar");
    for(const [z,ru,rv,levels,rise] of [[17,25,18,6,8],[31,21,15,7,13],[45,13,9,8,16]]) {
      for(let i=0;i<levels;i++) {
        const k=1-i/levels;
        oval(apseU,apseV,z+(i+.5)*rise/levels,ru*k,rv*k,rise/levels*.73,
          i%4===3?"tile":"choir");
      }
      rail(apseU-ru*.90,apseU+ru*.90,apseV,apseV,z,.62,"eave");
    }
    rod([apseU,apseV,60],[apseU,apseV,64],.56,"metal");
    rail(apseU,apseU,apseV-1.3,apseV+1.3,62.8,.46,"metal");

    // The actual dark door opens inward from the stone-floored south gallery.
    box(43.2,45.4,-18.3,18.3,2.0,31.0,"recess");
    box(48.7,50,-16.5,16.5,1.2,25.3,"recess");
    box(49.8,54.8,-12.7,12.7,1.6,22.5,"oak");
    box(54.6,55.9,-10.0,10.0,2.15,20.35,"tar");
    for(const s of [-1,1]) {
      rod([55.65,s*11.0,1.1],[55.65,s*11.0,19.8],1.21,"litOak");
      rod([55.25,s*10.6,19.7],[55.25,s*6.4,23.4],.91,"litOak");
      rod([55.25,s*6.4,23.4],[55.25,0,24.55],.91,"litOak");
      for(const k of [3.4,6.5])rod([55.9,s*k,2.5],[55.9,s*k,19.9],.43,"eave");
    }
    box(49.8,57.8,-11.4,11.4,.06,1.48,"litOak");
    box(58.2,67.2,-18.2,18.2,.12,1.65,"threshold");
    for(const v0 of [-9.0,3.9,12.5])rod([58.5,v0,1.64],[66.5,v0,1.64],.46,"stone");
    oval(56.2,-3.7,11.15,.68,1.15,.98,"metal");
    for(const s of [-1,1]) {
      const min=s*20.6-1.8,max=s*20.6+1.8;
      box(57.8,70.4,min,max,1.65,20.2,"oak");
      box(68.0,71.6,min-.5,max+.5,.36,2.2,"stone");
      rod([70.35,s*20.6,2],[70.35,s*20.6,20.7],1.58,"litOak");
      rod([70.8,s*20.6,3.1],[70.8,s*20.6,18.5],.51,"cap");
      box(57.5,69.2,min+.45,max-.45,13.5,17.0,"tar");
      rod([70.55,s*20.6,18.0],[70.55,s*9.1,22.8],1.05,"oak");
      rod([70.6,s*9.1,22.8],[70.6,0,24.2],1.1,"oak");
      rod([71.1,s*22.6,20.1],[71.1,0,42.8],1.32,"litOak");
    }
    gable("u",35,71,-26.9,26.9,19,23.6,"lower");
    rail(70,70,-21,21,22.2,.90,"oak");
    for(const v0 of [-12,-6,0,6,12])
      rod([71.55,v0,22.1],[71.55,v0,39-Math.abs(v0)*.86],.87,"oak");

    return {u,v,unit,sill,parts,colors,bounds:{radius:78,height:80}};
  }

  function borgundGrounds(ground,camera) {
    const assets=[], props=[];
    const colors={
      rock:["#655e55","#838074","#a59d88"], pale:["#867f69","#a8a08c","#bcb6a3"],
      moss:["#576344","#758059","#909775"], iron:["#3a383a","#514d46","#6d675a"],
      soil:["#776c57","#928469","#b0a081"], trunk:["#5a4b37","#796745","#8f7850"],
      fir:["#3b5350","#4b6858","#658165"], spruce:["#405846","#587458","#728d67"],
      alder:["#476349","#63845a","#7d9a68"], birch:["#566f4e","#789361","#95ab73"],
      logs:["#777360","#99927b","#b4a990"], glass:["#425052","#637676","#859491"],
      eave:["#555853","#757467","#8b8b79"], roof:["#666353","#81806e","#9e997e"],
    };
    function build(label,u,v,unit,bounds,draw,surface=false,baseZ=undefined) {
      const model=borgundModel(unit,u,v);
      draw(model);
      assets.push({label,parts:model.parts,colors,bounds,surface});
      props.push({label,at:[[u,v,unit,borgundHeading,null,1,baseZ]]});
    }
    let seed=1868;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const range=(a,b)=>a+(b-a)*random();

    const edges=[
      [[-114,167],[-60,172],[15,173],[45,165],[71,118],[75,76]],
      [[-114,-156],[-60,-166],[0,-168],[41,-165],[69,-105],[75,-77]],
    ];
    edges.forEach((points,side)=>{
      const u=-8,v=side===0?124:-126;
      build(`no-churchyard-wall-${side}`,u,v,1.42,{radius:86,height:13},({box,oval,rod})=>{
        for(let i=1;i<points.length;i++) {
          const [a,b]=points[i-1],[c,d]=points[i],length=Math.hypot(c-a,d-b);
          const n=Math.max(2,Math.ceil(length/6.1));
          const at=t=>[a+(c-a)*t,b+(d-b)*t];
          for(let j=0;j<n;j++) {
            const [x,y]=at((j+.5)/n), [x1,y1]=at((j+.99)/n);
            oval(x,y,1.05,4.9,4.5,2.1,j%8===2?"moss":"rock");
            oval(x1,y1,3.2,range(3.3,4.5),range(3.7,4.6),2.05,j%4===0?"pale":"rock");
            oval(x,y,5.45,range(3.6,4.65),range(3.3,4.0),range(1.4,2.0),j%5===0?"moss":j%4===0?"rock":"pale");
          }
        }
        const [x,y]=points.at(-1);
        box(x-2.7,x+2.5,y-2.7,y+2.7,-.3,10.2,"pale",.51);
        box(x-2.9,x+2.4,y-2.4,y+2.45,9.8,11.3,"rock",.53);
        if(side===1) {
          const bars=[[74.6,-77.8],[67.9,-98.7]];
          for(const z of [2.15,7.4])rod([...bars[0],z],[...bars[1],z],.78,"iron");
          for(let i=0;i<=5;i++) {
            const q=bars[0].map((p,j)=>p+(bars[1][j]-p)*i/5);
            rod([...q,1.80],[...q,8.9],i===0?.91:.49,"iron");
          }
        }
      },false,0);
    });

    for(let type=0;type<5;type++) {
      const label=`no-old-gravestone-${type}`;
      const shape=borgundModel(1.25,0,0);
      const {box,oval,rod}=shape;
      box(-1.45,1.55,-2.8,2.8,-.15,1.4,"rock",.3);
      if(type===3) {
        rod([0,0,1.35],[0,0,7.1],.47,"iron");
        rod([0,-2.0,5.25],[0,2.0,5.25],.42,"iron");
      } else if(type===4) {
        box(-1.9,1.85,-2.2,2.2,1.0,2.05,"pale",.44);
      } else {
        const top=4.45+type*.64;
        box(-.89,.93,-1.78,1.78,.85,top,"pale",.28);
        oval(0,0,top,.87,1.77,.82,"pale");
      }
      assets.push({label,parts:shape.parts,colors,bounds:{radius:6,height:8},surface:true});
      props.push({label,at:[]});
    }
    for(const [a,b,rows,count] of [[-101,121,3,3],[-91,-115,2,4],[-143,-72,2,4],[-144,81,2,4]]) {
      for(let i=0;i<rows;i++)for(let j=0;j<count;j++) {
        const u=a+i*12.8+range(-1.7,1.7),v=b+j*7.7+range(-1.25,1.25);
        const type=Math.floor(range(0,5));
        props[2+type].at.push([u,v,1.25*range(.85,1.13),borgundHeading+range(-6,6),null,1,0]);
      }
    }

    build("no-borgund-visitor",169,-334,1.47,{radius:25,height:17},({box,rod})=>{
      box(154,184,-347,-321,-.75,1.55,"rock");
      box(155.5,182.5,-345,-323,1.4,11.8,"logs");
      for(let u=158;u<=179;u+=3.05) {
        box(u-1.05,u+1.05,-322.9,-322.1,3.4,9.75,"glass");
        rod([u+1.3,-322.02,3.4],[u+1.3,-322.02,10],.40,"eave");
      }
      box(157.6,162.7,-322.75,-321.1,1.2,9.45,"glass");
      for(let i=0;i<6;i++) {
        const t=i/6, z=11+i*.75;
        box(152+t*14,186-t*13,-349,-319,z,z+.9,i%4===1?"eave":"roof");
      }
      rod([152,-319,11],[186,-319,11],.62,"eave");
      rod([154,-320,2],[165,-320,2],.63,"pale");
    });

    const woodland=[];
    for(const [kind,baseHeight,width] of [["fir",39,10],["spruce",52,13],["fir",56,9],
      ["alder",33,13],["birch",40,14],["spruce",23,8],["alder",14,8]]) {
      const label=`no-woodland-${woodland.length}`, unit=1.48;
      const {parts,oval,rod}=borgundModel(unit,0,0);
      const drift=range(-2.2,2.2);
      rod([0,0,-1.05],[drift,0,baseHeight*.89],baseHeight*.025,"trunk");
      if(kind==="fir"||kind==="spruce") {
        for(const [row,f] of [.30,.43,.57,.68,.79,.89].entries()) {
          const spread=width*(1-row*.137),z=baseHeight*f;
          oval(drift*f,0,z,spread*.72,spread*.83,baseHeight*.093,kind);
          for(let j=0;j<4;j++) {
            const a=(j*.5+.13*row)*Math.PI;
            const u=Math.cos(a)*spread,v=Math.sin(a)*spread;
            rod([drift*f,0,z+baseHeight*.046],[u,v,z-baseHeight*.045],Math.max(.65,spread*.145),row%3===2?"spruce":kind);
          }
        }
        rod([drift,0,baseHeight*.86],[drift*.8,0,baseHeight],.71,kind);
      } else {
        for(let i=0;i<6;i++) {
          const a=(i*.38+.12)*Math.PI, r=width*range(.28,.63);
          const z=baseHeight*range(.61,.83);
          const u=Math.sin(a)*r,v=Math.cos(a)*r;
          rod([drift*.65,0,baseHeight*.37],[u,v,z],.48,"trunk");
          oval(u,v,z,width*range(.39,.59),width*range(.43,.64),baseHeight*range(.126,.186),i%3===0?"alder":kind);
        }
        oval(drift,0,baseHeight*.85,width*.50,width*.63,baseHeight*.16,kind);
      }
      assets.push({label,parts,colors,bounds:{radius:17,height:43},surface:true});
      woodland.push({label,at:[]});
    }

    const groves=[
      [-112,353,110,40,23], [72,418,105,68,30], [231,477,103,78,24], [389,358,108,31,20],
      [580,435,151,81,44], [797,359,100,48,28], [950,503,131,93,35], [1220,372,169,55,42],
      [245,583,105,81,24], [547,644,125,88,28], [898,666,130,113,31], [1140,558,86,61,21],
      [52,-521,64,45,16], [238,-648,126,65,25], [539,-672,120,86,37], [843,-606,133,52,24],
      [1085,-595,114,68,28], [1325,-569,115,51,23],
    ];
    const centers=[];
    const soilTypes=new Set(["meadow","meadowDry","meadowGreen","grazed","grassVerge","roughGrass",
      "forest","forestShade","birchGround"]);
    const angle=camera.heading*Math.PI/180;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const screen=(u,v)=>[-u*sin-v*cos,(u*cos-v*sin)*camera.pitch-ground.elevation(u,v)];
    const turfBend=[[278,351],[266,350],[254,343]].map(([u,v])=>screen(u,v));
    const treeHeights=[39,52,56,33,40,23,14];
    for(const [cu,cv,ru,rv,count] of groves)for(let j=0;j<count;j++) {
      const a=range(0,Math.PI*2), factor=Math.sqrt(random());
      const u=cu+Math.cos(a)*ru*factor,v=cv+Math.sin(a)*rv*factor;
      if(!Number.isFinite(ground.elevation(u,v))||!soilTypes.has(ground.materialAt(u,v)))continue;
      if((u>171&&u<322&&v>263&&v<410)||(u<132&&u>8&&v>-520&&v<-382))continue;
      if([[u-12,v],[u+12,v],[u,v-14],[u,v+14]].some(([x,y])=>
        ["wornGrass","walkEdge","lightWalk"].includes(ground.materialAt(x,y))))continue;
      const type=cv>0?(j%11===0?6:j%5===0?4:j%4===0?3:j%3):j%7;
      const factorSize=type>=5?range(.77,1.26):range(.64,1.08);
      const [sx,sy]=screen(u,v);
      if(v>338&&turfBend.some(([x,y])=>Math.abs(sx-x)<18*factorSize+2&&sy>=y-3&&sy-treeHeights[type]*factorSize<y+3))continue;
      if(centers.some(([a,b])=>Math.hypot(u-a,v-b)<12.8*factorSize))continue;
      centers.push([u,v]);
      woodland[type].at.push([u,v,1.48*factorSize,borgundHeading+Math.round(range(-4,4))*8]);
    }
    props.push(...woodland);
    for(const [i,u,v] of [[0,310,505],[1,469,589],[2,715,450],[3,957,592],[4,1087,463]]) {
      build(`no-valley-ledge-${i}`,u,v,1.5,{radius:12,height:7},({oval})=>{
        oval(u-1,v,1.2,7.5,5.8,2.25,"rock");
        oval(u+5,v-4,1.6,7.3,5.1,2.7,"rock");
        oval(u+2,v+3,2.45,5.6,3.8,1.7,"moss");
        oval(u-7,v+4,.75,3.6,3.1,1.6,"pale");
      },true);
    }
    return {assets,props};
  }

  function borgundTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const deckLevel=-17.5,bridgeHalfWidth=12.8;
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    const quantize=z=>Math.round(z/cell)*cell;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=smooth(u-a),t=smooth(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const safe=[[68,-31],[83,-202],[104,-232],[240,-245],[830,-241],[1060,-221],[1130,-155],
      [1190,-67],[1177,96],[1110,192],[980,226],[583,244],[234,247],[103,235],[83,202],[68,31]];
    const westEdge=[[-760,267,0],[-291,269,0],[-48,283,0],[247,287,0],[413,264,0],[627,279,0],
      [817,269,0],[994,256,0],[1330,248,0],[1750,219,0]];
    const eastEdge=bend([[-760,-342,-14],[-232,-345,-17],[-33,-270,-22],[34,-265,-18],[107,-284,-7],
      [254,-289,-7],[441,-328,-7],[651,-335,-7],[914,-321,-7],[1115,-301,-7],[1700,-269,-7]],.83);
    const riverPath=bend([[-780,-560,-30],[-535,-493,-31],[-303,-423,-33],[-56,-354,-36],[55,-338,-37],
      [151,-399,-38],[280,-479,-39],[452,-511,-41],[641,-475,-43],[836,-432,-45],[1037,-440,-46],
      [1248,-409,-47],[1424,-387,-48],[1770,-397,-49]],1);
    const road=bend([[-780,-383,-11],[-523,-366,-13],[-286,-337,-15],[-133,-289,-18],[-15,-256,-21],
      [31,-257,-18],[99,-296,-9],[254,-307,-7],[456,-349,-7],[653,-358,-7],[904,-346,-7],
      [1115,-323,-7],[1670,-289,-7]],.93).map(([u,v,z])=>
      [u,v,mix(z,-24.5,smooth((u-28)/17)*(1-smooth((u-109)/67)))]);
    const entry=[[76,0,0],[84,0,0],[118,0,0],[165,3,0],[209,2,0],[270,5,0],[328,8,0],[410,19,0],
      [503,29,0],[610,23,0],[722,10,0],[850,-3,0],[1010,-9,0],[1220,-13,0]];
    const fork=[[165,3,0],[212,-50,0],[245,-118,0],[260,-196,0],[266,-239,0],[267,-266,-2],
      [261,-285,-5],[254,-307,-7]];
    const bridgeEnds=[[46,-234,deckLevel],[60,-346,deckLevel]];
    const bridgeWest=[[25,-195,-10.5],[29,-205,-14],[34,-216,-14],[39,-223,deckLevel],bridgeEnds[0]];
    const bridgeEast=[bridgeEnds[1],[68,-356,deckLevel],[78,-370,deckLevel],[91,-387,-17.5],[107,-411,-14]];
    const westTerraces=[[0,0,0],[55,7,7],[186,22,19],[324,48,42],[508,94,61],[790,187,73]];
    const eastTerraces=[[0,0,0],[44,7,6],[216,42,35],[449,91,91],[820,152,98]];
    const churchyard=[-155,83,-177,179,0];
    const pads=[[199,252,-264,-213,0],[436,504,-316,-223,0],[212,278,291,355,10.5]];
    const visitorPad=[149,190,-352,-316,-14];
    const supports=[...pads,visitorPad];
    const churchPath=[[377,24,0],[425,-21,0],[455,-124,0],[466,-199,0],[470,-229,0],[470,-238,0]];
    const bellPath=[[255,-166,0],[235,-191,0],[213,-201,0],[195,-204,0],[191,-214,0],[194,-228,0],[204,-229,0]];
    const turfPath=[[219,260,0],[232,273,3.5],[264,286,7],[285,300,10.5],[288,332,10.5],
      [278,351,10.5],[266,350,10.5],[254,343,10.5],[254,338,10.5]];
    const visitorPath=[[157,-319,-14],[161,-313,-14],[163,-307,-10.5],[166,-299,-7]];

    const colors={
      meadow:'#96a26e',meadowDry:'#a1a977',meadowGreen:'#899a68',grazed:'#9fa86f',grassVerge:'#8b9868',
      forest:'#6d875e',forestShade:'#627b56',birchGround:'#829772',
      roughGrass:'#879571',wornGrass:'#acaa82',stoneOutcrop:'#969889',rockShade:'#7c8678',
      gravel:'#c8bda1',gravelWarm:'#bdb398',gravelEdge:'#aaa17e',
      slab:'#c5c1ad',slabJoint:'#a8a38c',sill:'#d3c9b0',
      lightWalk:'#c0b59a',walkEdge:'#9d9678',yard:'#a5a082',bridgeApproach:'#b8b298',
      road:'#969985',roadWear:'#a3a18b',roadEdge:'#b4ab90',
      bankGrass:'#818f70',bankFoot:'#9a9b80',bankRock:'#a7ab96',barGravel:'#b3b29e',
      palePebble:'#c2bba7',wetGravel:'#969f91',
      riverShallow:'#829d94',riverRun:'#6a8987',riverBlue:'#567a7b',riverDeep:'#4e7074',
      bridgePlank:'#bc9b6d',bridgeJoint:'#a08663',bridgeBeam:'#514a3b',bridgeRail:'#d8c4a2',
      bridgePost:'#756651',bridgeStone:'#a7a297',bridgeMortar:'#85827a',
    };
    const walkableMaterials=['ground','meadow','meadowDry','meadowGreen','grazed','grassVerge','roughGrass','wornGrass',
      'gravel','gravelWarm','gravelEdge','slab','slabJoint','sill','lightWalk','walkEdge','yard','road','roadWear',
      'roadEdge','bankGrass','bankFoot','bankRock','barGravel','palePebble','wetGravel','bridgeApproach','bridgePlank','bridgeJoint'];
    const waterMaterials=new Set(['riverShallow','riverRun','riverBlue','riverDeep']);

    function bend(points,amount) {
      const first=-206,last=181;
      const shift=u=>49*smooth((u-first)/193)*(1-smooth((u-71)/(last-71)));
      const controls=points.filter(([u])=>u>first&&u<last).map(([u])=>u);
      for(let u=first;u<last;u+=14)controls.push(u);
      controls.push(last);
      return points.filter(([u])=>u<=first||u>=last)
        .concat([...new Set(controls)].map(u=>{const [v,z]=atU(points,u);return [u,v+shift(u)*amount,z];}))
        .sort((a,b)=>a[0]-b[0]);
    }
    function inside(points) {
      const a=Math.min(...points.map(p=>p[0])),b=Math.max(...points.map(p=>p[0]));
      const c=Math.min(...points.map(p=>p[1])),d=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<a||u>b||v<c||v>d)return false;
        let yes=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [x,y]=points[i],[n,m]=points[j];
          if((y>v)!==(m>v)&&u<x+(n-x)*(v-y)/(m-y))yes=!yes;
        }
        return yes;
      };
    }
    function rounded(points) {
      return points.flatMap((p,i)=>{
        if(i===0||i===points.length-1)return [p];
        const blend=q=>p.map((x,j)=>mix(x,q[j],.16));
        return [blend(points[i-1]),blend(points[i+1])];
      });
    }
    function path(points,reach) {
      const bins=new Map(),tile=102;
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
          const x=u-s.u,y=v-s.v,t=clamp((x*s.dx+y*s.dy)/(s.length*s.length));
          const d=(x-t*s.dx)**2+(y-t*s.dy)**2;
          if(d>=best)continue;
          best=d;
          hit={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.station+t*s.length};
        }
        return hit;
      };
    }
    function atU(points,u) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i],t=clamp((u-a[0])/(b[0]-a[0]));
      return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
    }
    function slopes(distance,u,sections) {
      let i=1;
      while(i<sections.length-1&&distance>sections[i][0])i++;
      const [a,b,c]=sections[i-1],[d,e,f]=sections[i];
      const shape=.32+.42*Math.sin(u/214)+.18*Math.cos(u/148)+.46*noise(u/172,distance/115);
      return mix(b+c*shape,e+f*shape,clamp((distance-a)/(d-a)));
    }
    const riverAt=u=>atU(riverPath,u)[0];
    function banksAt(u) {
      const v=riverAt(u),wide=36.5+3.9*Math.sin(u/177)+2.55*Math.sin(u/86);
      const bend=7.7*smooth((u-180)/140)*(1-smooth((u-570)/180));
      const visitor=3.6*(1-smooth(Math.abs(u-73)/23));
      return [v-wide-bend,v+wide+bend-visitor];
    }
    const riverLevelAt=u=>quantize(atU(riverPath,u)[1]);
    const wetAxis=riverPath.map(([u,v,z])=>[u,v,quantize(z)]);
    const inSafe=inside(safe),reserve=(u,v)=>u>=47&&u<=949&&Math.abs(v)<=189.5;
    const onPad=(u,v,[a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d;
    const loweringRoad=path(rounded(road),34),shedGlade=path([[217,302,0],[262,345,0],[302,400,0]],82);
    const bridgeWing=path([...bridgeWest.slice(-2),[49,-248,deckLevel],[51,-257,deckLevel]],23);
    const walks=[
      [path(rounded(entry),24),17,'gravel'],[path(rounded(fork),18),11.7,'gravel'],
      [path(rounded(churchPath),16),8.0,'lightWalk'],[path(rounded(bellPath),12),6.3,'lightWalk'],
      [path(rounded(turfPath),10),5.4,'wornGrass'],[path(rounded(visitorPath),12),6.3,'lightWalk'],
      [path(rounded(bridgeWest),19),11.5,'bridgeApproach'],
      [path(rounded(bridgeEast),19),9.3,'bridgeApproach'],
    ];
    const [westTip,eastTip]=bridgeEnds,spanU=eastTip[0]-westTip[0],spanV=eastTip[1]-westTip[1];
    const length=Math.hypot(spanU,spanV),axisU=spanU/length,axisV=spanV/length;

    function under(u,v) {
      const [low,high]=banksAt(u),waterZ=riverLevelAt(u),curve=riverAt(u);
      const broad=noise(u/106,v/103),detail=noise(u/27,v/30),coarse=noise(u/59,v/53);
      const visitor=onPad(u,v,visitorPad);
      if(v>=low&&v<=high&&!visitor) {
        const edge=Math.min(v-low,high-v),angle=v-curve;
        const bars=(u>225&&u<619&&angle>0||u>682&&u<888&&angle<0);
        if(bars&&edge<7+9*detail&&broad>.49) {
          return {z:waterZ+cell,material:detail>.57?'palePebble':'barGravel',face:'wetGravel'};
        }
        const material=edge<6+7*detail?'riverShallow':broad>.69?'riverRun':Math.abs(angle)<12?'riverDeep':'riverBlue';
        return {z:waterZ,material,face:'bankRock'};
      }

      const west=atU(westEdge,u)[0],[east,lower]=atU(eastEdge,u);
      const d=v-west;
      let z,material,face;
      if(v<low) {
        const distance=low-v;
        z=mix(waterZ+cell,waterZ+19,smooth((distance-2)/50));
        material=distance<6?'wetGravel':distance<20?(detail>.57?'palePebble':'barGravel'):
          distance<43?'bankFoot':'bankGrass';
        if(distance>46) {
          z+=slopes(distance-46,u,eastTerraces)+(coarse-.5)*10*smooth((distance-51)/107);
          material=distance>103?(broad>.55?'forestShade':coarse>.45?'forest':'birchGround'):'roughGrass';
          if(distance>85&&distance<300&&detail>.69&&coarse<.41)material='stoneOutcrop';
        }
        face=distance<22?'bankRock':undefined;
      } else if(v<east) {
        const distance=v-high;
        z=mix(waterZ+cell,waterZ+18,smooth((distance-5)/37));
        z=mix(z,lower,smooth((distance-23)/Math.max(18,east-high-23)));
        material=distance<6?'wetGravel':distance<20?(detail>.64?'palePebble':'barGravel'):
          distance<34?'bankFoot':'bankGrass';
        face=distance<22?'bankRock':undefined;
      } else if(d>0) {
        const contours=d+44*Math.sin(u/118)*smooth((d-36)/215)+31*(broad-.5)*smooth((d-41)/82);
        z=slopes(contours,u,westTerraces)+(coarse-.5)*11*smooth((d-47)/110);
        const woodland=smooth((d-33+24*Math.sin(u/104))/107);
        material=woodland>.63?(broad>.55?'forestShade':coarse>.44?'forest':'birchGround'):
          woodland>.25&&coarse>.43?'roughGrass':broad>.52?'meadowGreen':'grassVerge';
        if(d>69&&d<245&&detail>.67&&coarse<.36)material=broad>.48?'stoneOutcrop':'rockShade';
        const glade=shedGlade(u,v);
        if(glade&&glade.d<54+14*broad) {
          material=glade.d>24&&detail>.60&&coarse<.54?(broad>.53?'stoneOutcrop':'rockShade'):
            coarse>.46?'meadowGreen':'roughGrass';
        }
      } else {
        const blend=smooth((v-east)/Math.max(23,-205-east));
        z=mix(lower,0,blend);
        const verge=smooth((Math.abs(v)-158+17*Math.sin(u/148))/115);
        material=verge>.58?(broad>.52?'grassVerge':'meadowGreen'):
          coarse>.58?'meadowDry':broad>.34?'meadow':'grazed';
      }

      const inApproach=inSafe(u,v)||reserve(u,v);
      if(inApproach)z=0;
      if(onPad(u,v,churchyard))z=0;
      const lowerRoad=loweringRoad(u,v);
      if(lowerRoad&&lowerRoad.d<28) {
        if(!inApproach)z=mix(z,lowerRoad.z,1-smooth((lowerRoad.d-18)/10));
        if(lowerRoad.d<20.7)material=lowerRoad.d>16?'roadEdge':detail>.66?'roadWear':'road';
      }
      for(const [near,half,ink] of walks) {
        const hit=near(u,v);
        if(!hit||hit.d>half+4)continue;
        if(!inApproach)z=mix(z,hit.z,1-smooth((hit.d-half)/4));
        material=hit.d>half?(ink==='wornGrass'?'grassVerge':'walkEdge'):
          ink==='gravel'&&(hit.d>half-3||detail>.58)?'gravelWarm':ink;
      }
      for(const [a,b,c,d,h] of supports) {
        const gap=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
        if(gap>11)continue;
        z=mix(h,z,smooth(gap/11));
        if(gap===0&&!['lightWalk','wornGrass','bridgeApproach'].includes(material))material=h===10.5?'grazed':'yard';
      }
      const wing=bridgeWing(u,v);
      if(wing&&z>deckLevel)z=mix(deckLevel,z,smooth((wing.d-12)/11));
      if(wing&&wing.d<=8&&v>bridgeEnds[0][1]-1)material='bridgeApproach';
      if(u>=67&&u<=133&&Math.abs(v)<=25) {
        z=0;
        material=u>=73&&u<=81&&Math.abs(v)<=19?'sill':mod(u-78,11)<2.7?'slabJoint':'slab';
      }
      if(inApproach)z=0;
      if(!visitor&&!reserve(u,v)&&v>high&&u>54&&u<184&&v< -197) {
        const trough=smooth((u-54)/25)*(1-smooth((u-114)/70));
        const slope=mix(waterZ+cell,-24.5,smooth((v-high)/38));
        const [a,b,c,d]=visitorPad;
        const gap=Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
        z=mix(z,Math.min(z,slope),trough*(1-smooth((v+226)/29))*smooth(gap/10));
      }
      return {z,material,face};
    }

    function bridge(u,v) {
      const du=u-westTip[0],dv=v-westTip[1],along=du*axisU+dv*axisV;
      const side=du*axisV-dv*axisU,across=Math.abs(side);
      if(along< -2.5||along>length+2.5||across>bridgeHalfWidth)return null;
      const abut=along<9.5||along>length-9.5;
      const rails=along>4.1&&along<length-3.7&&across>=8.4;
      const post=rails&&(mod(along,25)<5.5||along<8.4||along>length-8.4);
      const planks=mod(along+2.5,10.5)<3.5?'bridgeJoint':'bridgePlank';
      return {z:rails?deckLevel+7:deckLevel,material:rails?'bridgeRail':planks,planks,rails,post,abut};
    }
    function sample(u,v) {
      const base=under(u,v),crossing=bridge(u,v);
      if(crossing&&crossing.z>=base.z)return {z:crossing.z,material:crossing.material};
      return {z:base.z,material:base.material};
    }

    const half=349,width=2*half+1,area=width*width,origin=17;
    const gridU=u=>500+Math.round((u-500)/cell)*cell;
    const gridV=v=>Math.round(v/cell)*cell;
    const level=z=>origin+Math.round(z/cell);
    const shadeSteps=[.67,.77,.85,.92,1,1.063,1.123];
    const terrain={base:'land',color:colors.forest,colors,shadeSteps,walkableMaterials,sample,under,bridgeEnds,
      riverPath:wetAxis,riverAt,banksAt,riverLevelAt,deckLevel,bridgeHalfWidth,entry,fork,bridgeWest,bridgeEast,
      elevation(u,v) {return quantize(sample(gridU(u),gridV(v)).z);},
      features:[{shape:'area',level:0,material:'meadow',points:[[47,-189],[949,-189],[949,189],[47,189]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[],waterColors=[],shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const shades=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(waterMaterials.has(name))waterColors.push(...shades);
          if(name==='riverShallow')shallowWaterColors.push(...shades);
        }
        const height=new Uint8Array(area),lowerHeight=new Uint8Array(area),flags=new Uint8Array(area);
        const top=new Uint16Array(area),lowerTop=new Uint16Array(area),wall=new Uint16Array(area),planks=new Uint16Array(area);
        const raw=new Float32Array(area),lit=new Uint8Array(area),sideShade=new Uint8Array(area);
        const grass=new Set(['meadow','meadowDry','meadowGreen','grazed','grassVerge','forest','forestShade',
          'birchGround','roughGrass','bankGrass','stoneOutcrop','rockShade']);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const base=under(u,v),crossing=bridge(u,v);
          raw[i]=base.z;
          const h=lowerHeight[i]=level(base.z);
          const slot=palette[base.material];
          lowerTop[i]=slot;
          wall[i]=palette[base.face??base.material];
          lit[i]=grass.has(base.material)?1:0;
          height[i]=h;
          top[i]=slot;
          if(crossing&&level(crossing.z)>=h) {
            height[i]=level(crossing.z);
            top[i]=palette[crossing.material];
            planks[i]=palette[crossing.planks]+4;
            flags[i]=1|(crossing.abut?2:0)|(crossing.post?4:0);
          }
          highest=Math.max(highest,height[i]);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i];
          const dx=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(cell*2);
          const dy=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(cell*2);
          const shade=lit[i]?Math.round(Math.min(1.5,Math.max(-1.7,1.32*(.62*dx+dy)))):0;
          lowerTop[i]+=4+shade;
          top[i]+=4+(flags[i]?0:shade);
          sideShade[i]=Math.max(0,3+shade);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const floor=level(deckLevel);
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          const path=flags[i];
          if(path&&h>floor)return path&4?palette.bridgePost+3:0;
          if(path&&h===floor)return planks[i];
          if(path&&h===floor-1)return palette.bridgeBeam+3;
          if(path&2&&h>=lowerHeight[i])return (h%3===0?palette.bridgeMortar:palette.bridgeStone)+3;
          if(h>lowerHeight[i])return 0;
          if(h===lowerHeight[i])return lowerTop[i];
          return wall[i]+sideShade[i];
        });
        function index(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?-1:r*width+c;
        }
        const materialAt=(u,v)=>names[top[index(u,v)]]??null;
        const underMaterialAt=(u,v)=>names[lowerTop[index(u,v)]]??null;
        return {...baked,materialAt,underMaterialAt,riverPath:wetAxis,riverAt,banksAt,riverLevelAt,
          waterColors,shallowWaterColors,deckLevel,bridgeEnds,bridgeHalfWidth,
          underElevation(u,v){return (lowerHeight[index(u,v)]-origin)*cell;},
          isWater(u,v){return waterMaterials.has(materialAt(u,v));},
          isRiver(u,v){const i=index(u,v);return !(flags[i]&2)&&waterMaterials.has(names[lowerTop[i]]);}};
      },
    };
    return {terrain,assets:[],props:[]};
  }

  function borgundBuildings() {
    const assets=[],props=[];
    const unit=2.5;
    const colors={
      ash:["#6e6760","#8c8476","#aaa18d"], tan:["#77746b","#989386","#b2aa9b"],
      ink:["#272724","#393733","#4c4740"], deep:["#32312e","#494744","#605c56"],
      tea:["#484037","#606059","#7c786b"], wood:["#49382c","#674d39","#86664a"],
      clay:["#544033","#765943","#9b7957"], red:["#713831","#9b4b40","#b85d4e"],
      berry:["#65322d","#86433a","#aa554a"], apr:["#803f37","#a35145","#c66556"],
      slate:["#676c6b","#8a8d87","#a9aba2"], steel:["#787b79","#969891","#b0b2a7"],
      foam:["#a2998b","#cec6b4","#e6dfcd"], sea:["#323c39","#525a53","#777c6e"],
      moss:["#56613c","#758154","#92a16a"], lime:["#667244","#87915c","#a5ac75"],
      gold:["#6b6847","#8b8455","#aaa071"], gum:["#211a16","#362820","#513a29"],
    };

    function building(label,u,v,z,radius,height) {
      const geometry=borgundModel(unit,0,0);
      assets.push({label,parts:geometry.parts,colors,bounds:{radius,height}});
      props.push({label,at:[[u,v,unit,borgundHeading,null,1,z]]});
      return geometry;
    }

    function cross({rod},u,v,z,height,width,color) {
      rod([u,v,z-.3],[u,v,z+height],.74,color);
      rod([u-width,v,z+height*.67],[u+width,v,z+height*.67],.68,color);
    }

    function gable({box,rod},axis,first,last,left,right,eave,crest,roof,course,edge,wall) {
      const mid=(left+right)/2,rise=crest-eave,steps=Math.ceil(rise/2.15);
      const slab=axis==="v"?box:(a,b,c,d,z,h,m)=>box(c,d,a,b,z,h,m);
      const point=(a,b,z)=>axis==="v"?[a,b,z]:[b,a,z];
      for(let i=0;i<steps;i++) {
        const f=i/steps,g=(i+1)/steps;
        const a=left+(mid-left)*f,b=right+(mid-right)*f;
        const low=eave+rise*f-.2,high=eave+rise*g+.25;
        const material=i%4===2?course:roof;
        for(const [x,y] of [[a,left+(mid-left)*g+2.2],[right+(mid-right)*g-2.2,b]])
          slab(x,y,first,last,low,high,material);
        if(wall) {
          slab(a,b,first+1.4,first+4.2,low,high-.15,wall);
          slab(a,b,last-4.2,last-1.4,low,high-.15,wall);
        }
      }
      for(const end of [first,last])for(const side of [left,right])
        rod(point(side,end,eave),point(mid,end,crest),.91,edge);
      rod(point(mid,first,crest),point(mid,last,crest),.91,edge);
    }

    function belfry() {
      const model=building("no-borgund-belfry",225,-239,0,16,28);
      const {box,rod}=model;
      box(-22.5,22.5,-20.7,20.7,0,3.6,"ash",.58);
      box(-22.1,22.2,-20.2,-11.6,2.6,4.75,"tan");
      // The stone foot and the lower horizontal boards follow the unequal east and west posts.
      for(let i=0;i<10;i++) {
        const z=3.05+i*3.2,f=i/9;
        box(-21+4.9*f,21-3.9*f,-19.8+4.55*f,19.8-4.65*f,z,z+3.52,i%3===1?"tea":"deep");
      }
      const westDoor=11.2;
      box(-21.55,-20.6,westDoor-4.3,westDoor+4.5,3.5,14.8,"ink");
      for(const v of [westDoor-4.9,westDoor+4.9])rod([-21.55,v,2.8],[-20.48,v,14.45],.72,"wood");
      box(-22.72,-19.2,westDoor-5.5,westDoor+5.5,13.9,15.25,"tea");
      box(-25,-20.5,westDoor-5.3,westDoor+5.3,0,1.8,"ash");
      // The narrow arcade under the eaves and the diagonal lattice remain open above the boards.
      box(-15.6,15.7,-13.9,13.9,32.8,39.55,"ink");
      for(const v of [-15,-10,-5,0,5,10,15]) {
        box(15.65,17.42,v-1.05,v+1.05,32.2,39.7,"tea");
        box(-17.25,-15.55,v-.91,v+.91,32.2,39.7,"deep");
      }
      for(const u of [-16,-10.7,-5.3,0,5.3,10.7,16])
        for(const v of [-15.4,15.4])rod([u,v,32.4],[u,v,39.65],.96,"tea");
      for(const v of [-15.7,15.7])for(const u of [-17,17])
        rod([u+Math.sign(u)*4.3,v+Math.sign(v)*3.8,3.2],[u,v,40.05],1.03,"wood");
      for(const v of [-17.65,17.65]) {
        rod([-17,v,39.1],[17,v,39.1],.91,"deep");
        for(const u of [-13,-6.5,0,6.5,13]) {
          const height=39+16*(1-Math.abs(u)/18.8);
          rod([u-3.7,v,39],[u,v,height],.79,"tea");
          rod([u+3.7,v,39],[u,v,height],.79,"tea");
        }
      }
      gable(model,"v",-19.2,19.2,-21,21,39.25,57.2,"deep","tea","tea");
      for(const v of [-18.5,18.5])cross(model,0,v,56.4,4.35,2.35,"wood");
    }

    function windowGroup({box},u,v,half,bottom,top,panes) {
      box(u-.95,u+.95,v-half,v+half,bottom,top,"foam");
      const step=(2*half-1.55)/panes;
      for(let i=0;i<panes;i++) {
        const x=v-half+.78+step*i;
        box(u-1.14,u+1.14,x+.25,x+step-.21,bottom+.74,top-1.15,"sea");
      }
      box(u-1.2,u+1.2,v-half,v+half,bottom+3.8,bottom+4.65,"foam");
    }

    function redChurch() {
      const model=building("no-borgund-red-church",470,-272,0,23,34);
      const {box,rod,oval}=model;
      box(-26.9,26.9,-36.5,33.3,0,3.6,"ash",.45);
      box(-21.5,21.5,-37.1,-19.7,2.1,5.2,"tan");
      box(-8,8,-39.25,-34.8,0,5.13,"ash",.35);
      for(const v of [-31,-26,-21.5,16,23,29])
        for(const u of [-26,26])box(u-.82,u+.82,v-1.9,v+1.83,1.85,2.93,"tan");

      box(-25.7,25.7,-17,25.7,3.1,14.25,"red");
      box(-20.5,20.5,-34.5,-14.6,3.95,14.55,"berry");
      box(-15.85,15.85,-16.7,26.2,13.3,36.9,"red");
      box(-12.8,12.8,-34.4,-15.25,13.75,34.95,"red");
      box(-7.8,7.8,-38.15,-31.5,4.8,23.3,"berry");
      box(-5.55,5.55,-39.1,-36.1,4.8,23.2,"red");

      for(const side of [-1,1]) {
        for(let v=-15;v<25;v+=4.3)rod([side*25.65,v,3.6],[side*25.65,v,13.2],.55,"berry");
        for(const v of [-16.1,-2.9,11.9,25.15]) {
          rod([side*15.8,v,20.1],[side*15.8,v,36.7],.82,"apr");
          rod([side*25.65,v,3.5],[side*25.65,v,13.6],.74,"apr");
        }
        for(const v of [-9.4,4.55,18.6])windowGroup(model,side*15.8,v,5.7,22.2,33.85,5);
        for(const v of [-30.2,-21.8])windowGroup(model,side*12.8,v,3.44,21.65,32.5,3);
      }
      // Side aisles and the lower chancel step down from the nave's lead-gray slate.
      for(let i=0;i<5;i++) {
        const f=i/5,z=13.5+7.25*f,w=27.4-11.7*f,d=21.8-9.25*f;
        for(const s of [-1,1]) {
          box(Math.min(s*w,s*(w-4.7)),Math.max(s*w,s*(w-4.7)),-17.5,27.4,z,z+1.73,"slate");
          box(Math.min(s*d,s*(d-4.2)),Math.max(s*d,s*(d-4.2)),-35.6,-15.75,z,z+1.73,"steel");
        }
        box(-27.1+10.3*f,27.1-10.3*f,26.9-4.7*f,30.1-4.7*f,z,z+1.73,"steel");
      }
      gable(model,"v",-17.9,27.85,-18.1,18.1,35.55,51.9,"slate","steel","red","red");
      gable(model,"v",-35.7,-15.35,-14.42,14.42,33.45,45.6,"slate","steel","red","berry");
      for(let i=0;i<5;i++) {
        const f=i/5,z=22.65+i*1.92;
        box(-9.15+8.0*f,9.15-8.0*f,-39.65+6.8*f,-30.15,z,z+2.2,i%3===1?"steel":"slate");
      }
      for(const v of [-35,-17.25,27.6])cross(model,0,v,v < -30 ? 45.35 : 51.55,4.2,2.2,"apr");

      // The west gallery has a paneled double door behind an open red colonnade.
      box(-18.45,18.45,26.2,35.9,2.2,3.65,"wood");
      box(-4.6,4.6,25.4,27.25,3.55,17,"ink");
      rod([0,27.28,3.45],[0,27.28,16.2],.53,"deep");
      for(const s of [-1,1]) {
        const lo=s<0?-18.75:4.15,hi=s<0?-4.15:18.75;
        box(lo,hi,33.45,36.6,3.3,8.55,"red");
        box(lo,hi,33.45,36.6,13.4,15.3,"berry");
        for(const u of [4.95,9.4,14.15,18.05])rod([s*u,35.15,7.95],[s*u,35.15,15.05],.95,"apr");
        box(lo,hi,29.3,37.1,14.82,16.45,"steel");
        for(const u of [17.5,22.1]) {
          box(s*u-1.7,s*u+1.7,25.25,26.55,8.1,13.2,"foam");
          box(s*u-.8,s*u+.8,26.05,26.8,9.15,12.5,"sea");
        }
      }
      for(const [u,top] of [[-4.2,34.75],[0,37.4],[4.2,34.75]]) {
        box(u-1.84,u+1.84,25.95,27.15,24.05,top,"foam");
        box(u-1.12,u+1.12,26.65,27.3,25.1,top-1.05,"sea");
      }
      gable(model,"v",29.4,37.4,-7.9,7.9,14.7,24.35,"steel","slate","apr");
      cross(model,0,37.4,24.2,3.15,1.65,"red");
      box(-6.15,6.15,34,40.45,0,1.3,"tan");
      box(-5.6,5.6,34,38.1,1.15,2.6,"ash");
      box(-5.18,5.18,33.9,36.45,2.5,3.63,"tan");

      // The small roof rider is separate from the bell tower that serves both churches.
      const v=4.5;
      box(-4.15,4.15,v-4.3,v+4.3,49.3,54.05,"red");
      for(const u of [-2.8,2.8])for(const d of [-2.8,2.8])
        rod([u,v+d,53.6],[u,v+d,60.4],.95,"apr");
      rod([-2.85,v+2.8,56.8],[0,v+2.8,60.12],.8,"berry");
      rod([2.85,v+2.8,56.8],[0,v+2.8,60.12],.8,"berry");
      for(let i=0;i<7;i++) {
        const half=4.9-i*.67,z=59.9+i*1.99;
        box(-half,half,v-half,v+half,z,z+2.13,i%4===2?"steel":"slate");
      }
      oval(0,v,73.5,1.29,1.29,.96,"tea");
      cross(model,0,v,73.3,4.95,2.15,"deep");
    }

    function turfShed() {
      const model=building("no-borgund-turf-shed",245,322,10.5,16,16);
      const {box,rod,oval}=model;
      box(-21.4,21.4,-14.7,14.7,0,4.75,"ash",.55);
      for(const [u,v] of [[-15,14.3],[-5.7,14.4],[3.8,14.4],[15.5,14.3],[20.4,-8.6],[20.4,1.1]])
        box(u-3.6,u+3.6,v-1.18,v+1.18,.85,3.28,"tan",.45);
      for(let i=0;i<6;i++) {
        const h=4.05+i*2.42,over=i%2===0?1.65:.6;
        box(-19.4-over,19.4+over,-14.1,14.1,h,h+2.42,i%3===1?"clay":"wood");
        for(const u of [-18.4,18.4])rod([u,-14.45-over,h+.87],[u,14.45+over,h+.87],.96,"clay");
      }
      box(.5,17.65,13.35,16.17,4.55,15.68,"ink");
      box(3.1,15.05,14.55,16.22,4.45,14.55,"gum");
      box(.25,2.9,14.45,16.34,3.2,15.65,"clay");
      box(15.3,17.9,14.45,16.34,3.2,15.65,"clay");
      box(.05,18.15,14.41,16.36,14.05,16.53,"wood");
      box(2.2,16.8,13.95,19.85,0,2.18,"ash",.45);
      box(3.2,15.9,14.1,18.3,1.9,4.05,"tan",.4);
      gable(model,"u",-24,24.5,-17.6,17.6,17.5,27.6,"moss","lime","wood","deep");
      for(const side of [-1,1]) {
        box(-23.95,24.4,side*17.05-.75,side*17.05+.75,17.2,18.65,"clay");
        for(const u of [-18,-9.6,1.1,11.5,21.2]) {
          const v=side*(12.85+(Math.floor(Math.abs(u))%3)*1.15);
          oval(u,v,18.95+(.35*(17-v*side)),2.6,2.45,1.35,u===11.5?"gold":"lime");
        }
      }
      for(const [u,v,z,r] of [[-15.5,6.9,23.5,3.1],[-6.8,-5.4,24.4,4],[5.5,5.6,24.3,3.55],[15.2,-3.3,25,2.85]])
        oval(u,v,z+1.2,r,2.6,1.45,"lime");
    }

    belfry();
    redChurch();
    turfShed();
    return {assets,props};
  }

  function norwayWaterMotion(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const wet=new Set(ground.waterColors.map(pack));
    const shallows=new Set(ground.shallowWaterColors.map(pack));
    const masks=new WeakMap();
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const start=ground.riverPath[0][0],span=ground.riverPath.at(-1)[0]-start;

    return (ctx,scene,seconds)=>{
      if(seconds==null)return;
      const {width,height,scale,middle}=scene;
      let mask=masks.get(scene);
      if(!mask) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        mask=Uint8Array.from(pixels,color=>!wet.has(color)?0:shallows.has(color)?2:1);
        masks.set(scene,mask);
      }

      ctx.save();
      for(const kind of [1,2]) {
        const shallow=kind===2,count=shallow?166:142;
        for(let i=0;i<count;i++) {
          const offset=(i+.27*Math.sin(i*1.57))*span/count+(shallow?7.5:0);
          const speed=shallow?5.4+i%5*.8:12.8+i%8*1.17;
          const head=(offset+seconds*speed)%span;
          const length=shallow?6+i*13%13:14+i*17%23;
          const lane=.10+(i*39%97)/96*.8;
          const atBank=shallow&&i%4!==0;
          const bright=i%7===0;
          const opacity=(shallow?.25:bright?.41:.31)*(.81+.19*Math.cos(seconds*.81+i));
          ctx.fillStyle=shallow?'#a5bab0':bright?'#adc9bf':'#92b3ae';
          let previous=-1;
          for(let d=0;d<length;d+=1.45) {
            const u=start+(head-d+span)%span;
            const [low,high]=ground.banksAt(u);
            const inset=2.2+(i*7)%12;
            const mid=atBank?(i%2?low+inset:high-inset):low+(high-low)*lane;
            const v=mid+1.1*Math.sin(u*.038+i)+d*.075;
            if(!ground.isRiver(u,v))continue;
            const z=ground.riverLevelAt(u);
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
            const index=y*width+x;
            if(x<0||x>=width||y<0||y>=height||index===previous||mask[index]!==kind)continue;
            ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
            ctx.fillRect(x,y,1,1);
            previous=index;
          }
        }
      }
      ctx.restore();
    };
  }

  function borgundFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("ボルグンの色数が上限を超えました");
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
      const pixel=item.lattice?1.13:1.58;
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/pixel*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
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

  function borgundFortStamp(renderer,camera,fort,paint) {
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

  const fort=borgundStaveChurch();
  const land=borgundTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:30,key:"norway",place:"ノルウェー",name:"ボルグンのスターヴ教会と谷",
    site:"ヴェストラン県ラールダール、ボルグン・スターヴ教会（Borgund stavkyrkje）",
    landmark:"ボルグン・スターヴ教会の南ポーチ",
    description:"黒茶の板葺き屋根に竜頭がのる木造教会から、南ポーチの石敷きと石垣の門を抜けて谷の園路へ。芝屋根の小屋と独立鐘楼の先に赤い新教会が立ち、谷路の向こうを礫の多いラールダール川が流れる。園路脇の乾いた草地を進軍用に広げ、敷居の先の緩い上りをならした。来訪者施設の上流に架かる小橋は、両岸の道と水面が見えるように手前へ寄せた。",
    sources:[
      ["ノルウェー古建築保存協会・ボルグン・スターヴ教会","https://fortidsminneforeningen.no/en/museum/borgund-stave-church/"],
      ["ノルウェー古建築保存協会・実測平面と立体調査","https://fortidsminneforeningen.no/aktuelt/digitale-borgund/"],
      ["Norges Kirker・南戸、板葺きの棟飾り、鐘楼の実測調査","https://norgeskirker.no/wiki/Borgund_stavkyrkje"],
      ["地元運営・園路、鐘楼と竜頭の写真","https://www.visitkongevegen.no/opplevingar/aktivitetar/opplev-borgund-stavkyrkje/"],
      ["ラールダール教区・石垣、門とY字園路を示す墓地区画図","https://www.kirken.no/globalassets/fellesrad/lardal/bilder/kyrkjer/kart%20borgund%20gravplass.pdf#page=1"],
      ["ラールダール市・ラールダール川水系管理計画","https://laerdal.kommune.no/_f/p2/i96807011-1b5f-4e73-9aee-ef7645d1fe4a/forvaltningsplan-for-lardalsvassdraget-2019_vedteken.pdf#page=7"],
      ["Kartverket・国土の1m標高モデル","https://data.norge.no/nb/data-services/1dc55424-6762-3c51-a705-6034c79b8b48/hoydedata-laser-nasjonal-hoydemodell-digital-terrengmodell-25832-wcs"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,borgundGrounds(ground,art.camera),borgundBuildings()];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=borgundFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??borgundHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??borgundHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const water=norwayWaterMotion(ground,art.camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,camera,seconds) {
          scene.paintMotion(ctx,camera,seconds);
          water(ctx,camera,seconds);
        },
        drawEnemyFort:borgundFortStamp(renderer,art.camera,fort,paint),
      };
    },
  });

})();

