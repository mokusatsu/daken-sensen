"use strict";

(() => {
  const heading=309;
  const pigments={
    tan:["#8f8272","#b7a58e","#cbbba1"], iv:["#9f9484","#c3b29a","#dbceb7"],
    foam:["#a5a69b","#ced1c5","#e8e8d5"], ash:["#7e7e70","#9a9b8d","#b6b6a6"],
    slate:["#4e5857","#69736f","#88918a"],
    steel:["#52615e","#7a8681","#a2aaa0"], deep:["#2e4040","#475958","#697675"],
    ink:["#252c2d","#374144","#536061"], sea:["#395756","#5d7974","#88a09a"],
    sky:["#416373","#6f99a6","#a0bbbf"], red:["#8c4946","#b1554e","#d8886c"],
    clay:["#895f4e","#ac826a","#c39a7d"], berry:["#775f51","#9a7862","#b79a7e"],
    wood:["#5b5142","#7e6e59","#a69879"], tea:["#665f48","#887f62","#aba282"],
    moss:["#445b48","#617853","#7e9464"], lime:["#626f51","#818c63","#a5ad7c"],
  };

  function germanyModel(unit,originU,originV) {
    const parts=[];
    const xyz=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    const shape=(type,values,mat)=>parts.push(`${type} ${values.map(value=>+value.toFixed(3)).join(" ")} ${mat}`);
    function box(u0,u1,v0,v1,z0,z1,mat) {
      shape("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),
        (u1-u0)/(2*unit),(z1-z0)/(2*unit),0],mat);
    }
    function rod(a,b,radius,mat) {shape("l",[...xyz(...a),...xyz(...b),radius/unit],mat);}
    function oval(u,v,z,ru,rv,rz,mat) {shape("e",[...xyz(u,v,z),rv/unit,ru/unit,rz/unit],mat);}
    function column(u,v,z,height,base,top,mat) {
      shape("t",[...xyz(u,v,z),height/unit,base/unit,top/unit,1],mat);
    }
    function rounded(u0,u1,v0,v1,z0,z1,radius,mat) {
      box(u0+radius,u1-radius,v0,v1,z0,z1,mat);
      for(let i=0;i<radius;i+=unit) {
        const end=Math.min(radius,i+unit),delta=radius-(i+end)/2;
        const trim=radius-Math.sqrt(radius*radius-delta*delta);
        box(u0+i-.14,u0+end+.14,v0+trim,v1-trim,z0,z1,mat);
        box(u1-end-.14,u1-i+.14,v0+trim,v1-trim,z0,z1,mat);
      }
    }
    return {parts,box,rod,oval,column,rounded};
  }

  function germanyStation() {
    const u=10,unit=1.57,bounds={radius:103,height:47};
    const colors={
      iv:["#9c8c7f","#b4a18e","#cbb8a1"], tan:["#837669","#9f8d7c","#c1ae96"],
      foam:["#aaa797","#d0c8b4","#e2dbc4"], clay:["#8c7164","#a68a77","#c0a38b"],
      slate:["#485350","#68726a","#858d84"], ash:["#898273","#a29b89","#c1b5a1"],
      ink:["#272b2b","#343c3a","#4a4e46"], red:["#7c3f3a","#aa4945","#cf6657"],
    };
    const {parts,box,rod,oval,column}=germanyModel(unit,u,0);

    // The public mall lies below the historic reception hall, on the open plaza level.
    box(-9,64,-151,155,0,19.8,"deep");
    box(-9.5,65,-152,156,13.2,20.6,"iv");
    box(-10,67.2,-153,156,19.9,22.9,"ash");
    box(-8,65.3,-151,154,21.5,23.35,"tan");
    box(-7.6,63.4,-148.5,151.4,22.85,23.45,"ash");
    for(let row=0;row<3;row++) {
      const z=14.25+row*2.67;
      for(let v=-151+row*3;v<150;v+=15.9) {
        const gap=(Math.round((v+151)/16)+row*2)%4===0;
        const right=Math.min(v+(gap?7.45:15.5),155.5);
        box(65.4,67.95,v,right,z,z+2.26,row%2===0?"iv":"tan");
        if(gap) box(65.05,68.26,right,v+15.65,z+.1,z+1.88,"ink");
      }
      for(let at=-2+row*3;at<61;at+=15) {
        box(at,Math.min(at+13,64.5),155.5,157,z,z+2.15,row%2===0?"iv":"tan");
      }
    }
    box(-9,68.3,-151,156,13.05,14.6,"ash");
    box(-9,65.9,-153,156,0,1.45,"slate");

    const bays=[[-145,-124],[-122,-102],[-100,-80],[-78,-56],[-54,-36],[-34,-20],
      [19,41],[43,64],[66,88],[90,110],[112,133],[135,154]];
    const panes=["sea","steel","slate","sea"];
    for(const [n,[left,right]] of bays.entries()) {
      box(64.05,66.65,left,right,1.45,13.1,panes[n%panes.length]);
      box(66.35,67.75,left-.35,left+1.32,1.45,13.25,"deep");
      box(66.15,67.6,right-1.45,right+.35,1.45,13.25,"deep");
      box(66.25,67.75,left,right,7.3,8.18,"steel");
      if(n%3===1 || n%4===0) {
        rod([67.15,left+3.5,2.18],[67.15,right-2,12.5],.93,"foam");
        rod([67.35,left+6.9,2.1],[67.35,left+2.6,12.85],.91,"iv");
      }
      if(n%3===2) box(66.9,67.84,left+2.2,left+8.4,2.05,5.65,"tea");
    }
    for(const v of [-128,-90,-47,51,96,134]) column(67.1,v,0,13.55,1.65,1.39,"foam");
    for(let at=-1;at<62;at+=12.8) {
      box(at,at+10.6,154.4,156,1.45,13.05,"steel");
      box(at+1.2,at+2.1,156.1,157.3,1.4,13.1,"deep");
    }

    box(57.3,70.6,-19.5,19.5,0,13.5,"ink");
    box(61,71.9,-13,13,0,11.9,"void");
    box(57.75,61.05,-12.5,12.5,0,11.1,"ink");
    box(62.4,70.4,-16.4,-12.65,0,12.9,"sea");
    box(62.4,70.4,12.65,16.4,0,12.9,"sea");
    for(const v of [-14.9,14.9]) box(67,70.4,v-.76,v+.76,0,11.9,"foam");
    box(66.4,70.4,-16.35,16.35,11.25,13.15,"foam");
    box(66.7,69.4,-9.65,9.65,13.15,17.72,"foam");
    box(67.15,70,-8.2,8.2,13.85,17.3,"red");
    box(60.6,69.4,-12.7,12.7,-.08,.52,"tan");

    function oldWing(rear,fore,left,right,top,centers) {
      box(rear,fore,left,right,22.45,top,"clay");
      box(rear+.5,fore+.66,left+.9,right-.9,25.2,top-2,"tan");
      for(const z of [23.75,34,top-3.2]) {
        box(rear-.6,fore+1.23,left-.6,right+.6,z,z+1.52,"iv");
      }
      box(rear-1,fore+1.65,left-1.12,right+1.12,top-.9,top+1.27,"slate");
      box(rear+3.4,fore-3.2,left+2.2,right-2.2,top+.9,top+2.2,"slate");
      for(const v of centers) for(const base of [26.4,36.65]) {
        const high=Math.min(top-2.9,base+6.55);
        if(high<base+2)continue;
        box(fore+.12,fore+3.0,v-3.75,v+3.75,base-.8,high+.8,"iv");
        box(fore+.4,fore+3.25,v-2.5,v+2.5,base,high,"deep");
        box(fore+1.4,fore+3.43,v-.61,v+.61,base,high,"ash");
      }
    }

    oldWing(-27,29,-125,-53,42.2,[-117,-103,-88,-72,-58]);
    oldWing(-31,30,54,137,47.25,[60,76,92,106,121,132]);
    oldWing(-31.5,31.2,-57,59,48.6,[-44,-26,-9,10,25,44]);
    box(30.9,43.8,-47.2,49,22.6,49.2,"clay");
    box(42.7,44.7,-46.6,48.1,25.45,47.3,"berry");
    for(const v of [-31,-10,12,33]) for(const z of [25.1,38]) {
      box(43.8,46.5,v-4.7,v+4.7,z-.55,z+8.75,"tan");
      box(44.1,46.75,v-3.15,v+3.15,z+.3,z+7.6,"deep");
      box(44.5,46.92,v-.61,v+.61,z+.36,z+7.6,"ash");
    }
    for(const v of [-43,-17,17,43]) {
      box(44.7,55.25,v-3.8,v+3.8,23.4,25.65,"iv");
      column(50.7,v,24.75,23.4,3.12,2.42,"foam");
      box(45.7,54.45,v-3.53,v+3.53,45.9,48.89,"iv");
    }
    box(39.5,55.55,-53.3,55.3,48.65,50.74,"iv");
    box(40.2,55.7,-52.4,54.35,50.4,53.2,"tan");
    for(let z=0;z<13.34;z+=unit) {
      const half=53.3*(1-z/13.5);
      box(39.3+z*.2,56.5,-half,half,52.7+z,52.7+z+unit+.13,"clay");
    }
    rod([56.75,-54.7,53.4],[56.75,0,66.7],1.2,"iv");
    rod([56.75,0,66.7],[56.75,55.3,53.4],1.2,"iv");
    oval(48,0,67.1,2.7,2.7,2.45,"tan");

    return {parts,u,unit,bounds,colors};
  }
  function germanySurroundings(terrain) {
    const assets=[],props=[];

    function piece(label,area,size,z,draw,options={}) {
      const [u0,u1,v0,v1]=area,u=(u0+u1)/2,v=(v0+v1)/2;
      const model=germanyModel(size,u,v);
      draw(model);
      assets.push({label,parts:model.parts,...options});
      props.push({label,at:[[u,v,size,309,null,1,z]]});
    }

    const cup=[210,391,328,489];
    piece("de-kubus",cup,2.85,0,({box,rod,rounded})=>{
      rounded(212,389,330,487,0,53.3,20,"berry");
      rounded(210,391,328,489,5,54.5,23,"clay");
      for(const [lo,hi] of [[8.45,16.75],[20.25,28.45],[32,40.8]]) {
        rounded(209.9,391.1,327.9,489.1,lo,hi,23.1,"deep");
        rounded(209.85,391.15,327.85,489.15,lo+.86,hi-.5,23.15,"sea");
        for(const u of [233,248,262,278,293,308,324,341,357,370]) {
          box(u,u+1.8,488.15,490.2,lo,hi,"berry");
        }
        for(let v=351;v<475;v+=14.4) box(390.3,392.4,v,v+1.7,lo,hi,"berry");
      }
      for(const [i,u] of [247,264,287,304,321,346,366].entries()) {
        const panel=["berry","clay","tan","clay"][i%4];
        box(u,u+10+i%3*3,487.6,490.4,41.55,52.9,panel);
        box(u+.6,u+1.7,487.9,490.7,41.28,53.2,"berry");
      }
      for(const v of [355,373,401,422,450]) box(390.2,392.2,v,v+12,42,53.35,"berry");
      rounded(211,390,329,488,53.8,56.9,22,"ash");
      rounded(230,368,347,471,55.9,58.45,16,"slate");
      for(const [u,v,w] of [[262,377,11],[279,404,14],[314,432,9]]) {
        box(u,u+46,v,v+w,58.25,62,"ash");
        rod([u+4,v+w-.2,61.8],[u+40,v+w-.2,61.8],.85,"foam");
      }
      box(389.5,392.35,375,433,0,11.55,"ink");
      box(390.9,392.75,377,431,1.2,11.4,"sea");
      for(const v of [379,392,411,429]) box(391.85,393.29,v-.7,v+.7,0,12.6,"clay");
    });

    function building(label,area,size,z,eave,rise,stone,roof,bays,shop=false) {
      const [u0,u1,v0,v1]=area, center=(u0+u1)/2;
      piece(label,area,size,z,({box,rod})=>{
        box(u0,u1,v0,v1,0,eave,stone);
        box(u0+.45,u1+.78,v0+.6,v1-.6,0,4.9,"ash");
        box(u0-.6,u1+1.35,v0-.9,v1+.9,eave-2,eave+.85,"ash");
        if(rise) {
          for(let h=0;h<rise;h+=size) {
            const trim=(u1-u0-14)*h/(2*rise);
            box(u0+trim-1,u1-trim+1,v0-.9+h*.62,v1+.9-h*.62,eave+h-.5,
              eave+Math.min(rise,h+size)+.95,roof);
          }
          rod([center,v0+rise*.7,eave+rise],[center,v1-rise*.7,eave+rise],1.15,"slate");
        } else box(u0+3.5,u1-3.5,v0+4,v1-4,eave-.5,eave+1.3,roof);
        for(let bay=0;bay<bays;bay++) {
          const v=v0+(v1-v0)*(bay+.5)/bays;
          const width=(v1-v0)/bays*.43;
          for(let h=11.2;h+6<eave-2;h+=11.4) {
            box(u1-.43,u1+2.65,v-width*.6,v+width*.6,h-.78,h+6.2,"iv");
            box(u1+.6,u1+2.8,v-width/2,v+width/2,h+.4,h+5.5,"deep");
          }
          if(shop)box(u1+.12,u1+2.85,v-width*.8,v+width*.8,2.8,9.3,bay%2?"sea":"steel");
        }
        for(let at=u0+10;at<u1-8;at+=17) for(let h=9;h+6<eave-1;h+=12) {
          box(at-2.5,at+2.5,v1-.5,v1+2.2,h,h+6,"deep");
        }
        if(shop) {
          box(u1,u1+2.7,v0+5,v1-5,9.4,11.1,"tan");
          box(u1+.45,u1+3.1,v0+15,v0+22,0,9.1,"ink");
        }
      });
    }

    building("de-rail-agency",[54,250,-629,-432],3.3,0,46,9,"tan","slate",9,true);
    building("de-agency-wing",[64,173,-423,-369],2.35,0,32,4,"iv","steel",3);
    building("de-agency-outbuilding",[185,265,-424,-375],1.85,0,18,0,"tan","ash",3,true);

    const town=[
      ["de-west-inn",[1190,1301,-553,-426],2.35,48,7,"tan","ash",8],
      ["de-west-corner",[1198,1338,-411,-346],2.25,42,7,"iv","slate",4],
      ["de-office-north",[1197,1323,-334,-267],2.12,55,0,"ash","slate",5],
      ["de-market-north",[1200,1288,-245,-152],2.0,43,3.5,"iv","steel",6],
      ["de-hotel-north",[1212,1358,59,147],2.5,46,11,"tan","berry",6],
      ["de-corner-shops",[1210,1338,170,240],2.25,53,8,"iv","slate",5],
      ["de-shops-east",[1208,1345,246,348],2.35,46,5,"clay","steel",7],
      ["de-east-hotel",[1219,1361,379,478],2.4,56,9,"ash","slate",7],
      ["de-north-inn",[1248,1435,481,581],3.0,44,5,"iv","steel",7],
      ["de-town-end",[1268,1441,611,722],3.0,49,8,"tan","ash",6],
    ];
    for(const [label,area,size,eave,rise,stone,roof,bays] of town) {
      building(label,area,size,-21,eave,rise,stone,roof,bays,true);
    }

    // The shop roofs run along the B7 footbridge, with the main paving clear between them.
    for(const [side,v0,v1,roof] of [["west",-249,-216,"moss"],["east",223,263,"lime"]]) {
      piece(`de-bridge-shop-${side}`,[439,727,v0,v1],4.25,0,({box})=>{
        box(441,725,v0,v1,0,7.4,"tan");
        box(439,727,v0-.15,v1+.15,6.5,9.5,"ash");
        box(443,722,v0+4,v1-4,8.7,10.55,roof);
        box(440.9,726,v0-.34,v0+.75,.1,2.35,"slate");
        box(440.9,726,v1-.75,v1+.34,.1,2.35,"slate");
        for(let u=451;u<715;u+=17) {
          box(u,u+11.1,v0+5+u%9,v0+14.2+u%9,9.7,11.2,u%3?"moss":"tea");
          const towardPlaza=side==="west"?v1:v0;
          box(u,u+11.4,towardPlaza-1.2,towardPlaza+1.21,.65,6.85,"deep");
          box(u+2.5,u+9.9,towardPlaza-1.3,towardPlaza+1.3,4.3,6.56,"sea");
        }
      },{noShadow:true});
    }

    for(const [i,[u,v,length]] of [[205,515,223],[262,542,187],[318,542,221],[371,584,158]].entries()) {
      piece(`de-bus-canopy-${i}`,[u-7,u+25,v,v+length],3.65,21,({box,rod,rounded})=>{
        rounded(u-4,u+22,v,v+length,0,1.15,11,"ash");
        box(u+23,u+26,v+12,v+length-13,0,1.3,"foam");
        for(const at of [v+22,v+length*.39,v+length*.64,v+length-22]) {
          rod([u+18,at+.65,1],[u+14,at-1.65,15.3],1.25,"steel");
          rod([u+18,at+.65,1],[u+6,at-3.6,15.3],1.16,"foam");
          box(u+9,u+16,at+5,at+14,.4,3.7,"steel");
        }
        rounded(u,u+21,v+2,v+length-4,14.1,15.7,9.8,"steel");
        rounded(u+.43,u+20.63,v+2.6,v+length-4.6,15.1,17.8,9.6,"foam");
        for(let at=v+45;at<v+length-23;at+=53) box(u+3,u+17,at,at+1.55,17.25,17.65,"iv");
      });
    }
    for(const [i,[u,v,color]] of [[386,514,"sky"],[289,630,"steel"]].entries()) {
      piece(`de-bus-${i}`,[u,u+15,v,v+60],1.52,21,({box,oval,rounded})=>{
        rounded(u,u+15,v,v+60,2.1,10.6,3.3,"foam");
        rounded(u-.17,u+15.17,v+.18,v+59.82,2.3,5.8,3,color);
        rounded(u-.35,u+15.33,v+.48,v+59.6,5.75,9.4,2.8,"deep");
        for(const at of [v+10,v+30,v+49]) box(u+14.3,u+16,at,at+1.1,5.8,9.4,"ash");
        for(const at of [v+12,v+45]) for(const ax of [u+1.85,u+12.8]) {
          oval(ax,at,1.85,1.75,3.15,1.98,"ink");
        }
      });
    }

    const pavilions=[
      ["de-cafe-cosa",[910,956,310,365],13,1.55],
      ["de-wupper-info",[884,924,455,525],11.6,1.68],
    ];
    for(const [label,area,height,size] of pavilions) {
      const [u0,u1,v0,v1]=area;
      piece(label,area,size,terrain.elevation((u0+u1)/2,(v0+v1)/2),({box,rounded})=>{
        rounded(u0,u1,v0,v1,0,height-1.8,15,"sea");
        rounded(u0+1,u1-1,v0+1,v1-1,0,2.4,14.6,"ash");
        for(let v=v0+13;v<v1-9;v+=7.6) box(u1-1.4,u1+.9,v,v+1.3,2.3,height-1.8,"steel");
        rounded(u0-1.3,u1+1.3,v0-1.2,v1+1.2,height-2,height+.3,15.4,"ash");
        rounded(u0+.4,u1-.4,v0+.35,v1-.35,height+.1,height+1.2,14.3,"moss");
      });
    }

    const {parts:tree,oval,rod}=germanyModel(1,0,0);
    rod([0,0,0],[.34,-.7,15],1,"wood");
    rod([0,0,7],[-3,3,16],.67,"wood");
    for(const [u,v,z,ru,rv,tone] of [[0,0,16,7,8,"moss"],[-2.6,2,17.4,5,5.6,"lime"],
      [3.8,1.2,15,4.4,5,"moss"],[1.2,-2.4,18.1,5.1,5.6,"lime"]]) oval(u,v,z,ru,rv,5.3,tone);
    assets.push({label:"de-street-tree",parts:tree});
    props.push({label:"de-street-tree",at:[[299,-408,1.15],[336,-392,1.2],[315,-365,.93],
      [873,272,.88],[961,294,1.05],[941,410,1.11],[893,412,1.22],[861,481,.94],
      [977,526,1.13],[893,593,1.0],[944,640,1.14],
      [151,294,.82,309,null,1,1.8],[211,277,.82,309,null,1,1.8],
      [327,274,.82,309,null,1,1.8],[392,281,.82,309,null,1,1.8]]});
    props.push({label:"de-street-tree",at:[-751,-668,-581,-520,-464,-397,-348,-299]
      .map((v,i)=>[terrain.roadAt(v)+187+(i%3)*4,v,.74+(i%4)*.11])});

    const {parts:rings,oval:ringOval}=germanyModel(1,0,0);
    ringOval(0,0,.7,15.3,15.3,2.25,"foam");
    ringOval(0,0,1.5,12.45,12.45,1.05,"tea");
    assets.push({label:"de-ring-seat",parts:rings,surface:true});
    props.push({label:"de-ring-seat",at:[[151,294,1],[211,277,.97],[327,274,1.02],[392,281,.98]]});

    return {assets,props};
  }
  function germanyTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const waterLevel=-56,roadLevel=-42,upperLevel=21,shelfLevel=-21;
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    const quantize=z=>Math.round(z/cell)*cell;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }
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
      const segments=points.slice(1).map(([a,b,h=0],i)=>{
        const [u,v,z=0]=points[i],dx=a-u,dy=b-v;
        return [u,v,z,dx,dy,h-z,dx*dx+dy*dy];
      });
      return (u,v)=>{
        let limit=reach*reach,hit=null;
        for(const [a,b,z,du,dv,dz,len] of segments) {
          const x=u-a,y=v-b,t=clamp((x*du+y*dv)/len);
          const d=(x-t*du)**2+(y-t*dv)**2;
          if(d>=limit)continue;
          limit=d;
          hit={d:Math.sqrt(d),z:z+t*dz};
        }
        return hit;
      };
    }

    const plazaPoints=[[46,-214],[210,-235],[380,-254],[427,-223],[451,216],[352,230],[289,265],
      [197,263],[101,232],[46,226]];
    const deckPoints=[[403,-207],[775,-207],[809,-213],[804,214],[729,207],[403,211]];
    const riverPlazaPoints=[[740,-245],[868,-248],[1032,-226],[1054,219],[1005,229],[884,243],[771,247]];
    const upperPoints=[[-355,-877],[64,-816],[142,-550],[147,-295],[65,-201],[16,222],[173,465],
      [375,498],[388,1140],[-355,1140]];
    const parkPoints=[[779,250],[861,225],[1006,237],[1022,325],[997,478],[973,629],[880,666],[810,567],[792,442]];
    const busPoints=[[98,495],[100,979],[334,975],[422,806],[405,494],[222,461]];
    const westPoints=[[77,-370],[320,-445],[401,-413],[427,-256],[257,-231],[119,-238],[72,-290]];
    const southBridge=[989,-16,0],northBridge=[1220,-16,-21];
    const riverBridgeShape=[[989,-68],[1041,-49],[1144,-47],[1176,-51],[1220,-51],
      [1220,21],[1176,22],[1144,15],[1041,15],[992,36]];
    const riverBridgeSteps=[[989,0],[1041,-3.5],[1144,-10.5],[1176,-17.5],[1220,-21]];
    const westStairs=[[114,-275,0],[198,-277,21],[218,-278,21],[213,-312,21]];
    const riverStairs=[[985,261,0],[1012,278,-21]];
    const westPads=[[42,261,-637,-425],[50,183,-432,-362],[177,272,-433,-369]];
    const shopPads=[[434,733,-255,-209],[434,733,217,271]];
    const parkPads=[[904,962,305,369],[878,929,451,531],[910,958,554,629]];
    const spans=[-92,89,290,492,697,898];
    const roadAt=v=>582-.105*v+29*Math.sin(v/380);
    const riverAt=v=>1088-.07*v+10*Math.sin(v/270);
    const banksAt=v=>[riverAt(v)-56,riverAt(v)+56];
    const railFeet=spans.flatMap(v=>[-1,1].map(s=>[riverAt(v)+s*70,v,shelfLevel]));

    const colors={
      ground:'#90917e',valleyGrass:'#7f8b71',valleyShadow:'#6e8067',grassLight:'#939d7e',
      sill:'#dfd6be',frontPave:'#c4c1b3',frontJoint:'#b4b0a2',pave:'#b9b6a9',paveJoint:'#a8a698',
      plazaBand:'#b0ac9d',apron:'#c1bca9',apronJoint:'#afa996',stoneSeat:'#b0a997',
      bridgeDeck:'#a9aea5',bridgeJoint:'#969c93',bridgeEdge:'#c0beb0',bridgeDrain:'#92988f',
      bridgeStone:'#9c9e94',bridgeShade:'#686f69',parapet:'#78877f',riverBridge:'#cbc3af',riverBridgeJoint:'#a49e8b',
      pier:'#8d9285',embankment:'#a39e90',cutStone:'#9a998b',step:'#c9bda5',riser:'#938975',
      riverTread:'#babdb0',riverRiser:'#848c80',
      asphalt:'#626a66',asphaltShadow:'#485653',asphaltEdge:'#747b72',lane:'#c6c3ac',laneShadow:'#939c85',
      curb:'#b4a995',roadWalk:'#a99c88',redWalk:'#b09d89',median:'#889175',
      busPad:'#b7b4a9',busAsphalt:'#7b827a',busLine:'#d6d1bd',
      ballast:'#7e7f75',sleepers:'#6e7168',rails:'#4c5553',platform:'#a8aca5',platformEdge:'#d4cdb9',
      park:'#869773',parkShade:'#798a6e',parkWalk:'#babca7',parkJoint:'#acb097',
      quay:'#a49f8b',quayWalk:'#c0b7a2',quayStone:'#8e9284',quayCap:'#b0ab99',
      riverRim:'#536d63',riverBlue:'#547872',riverRun:'#628279',riverDark:'#466762',
    };
    const walkableMaterials=['ground','frontPave','frontJoint','pave','paveJoint','plazaBand','apron','apronJoint',
      'sill','stoneSeat','bridgeDeck','bridgeJoint','bridgeEdge','bridgeDrain','riverBridge','riverBridgeJoint',
      'step','riser','riverTread','riverRiser','curb','roadWalk','redWalk','busPad','busLine','platform','platformEdge','parkWalk','parkJoint',
      'quay','quayWalk','quayCap'];
    const wet=new Set(['riverRim','riverBlue','riverRun','riverDark']);
    const onPad=(u,v,[a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d;
    const safe=(u,v)=>u>=47&&u<=954&&Math.abs(v)<=192;
    const kubusPad=[206,395,324,493];
    const inPlaza=inside(plazaPoints),inDeck=inside(deckPoints),inRiverPlaza=inside(riverPlazaPoints);
    const inUpper=inside(upperPoints),inBus=inside(busPoints),inPark=inside(parkPoints),inWest=inside(westPoints);
    const inRiverBridge=inside(riverBridgeShape);
    const stairsAt=path(westStairs.slice(0,2),31),riverStepsAt=path(riverStairs,20);
    const westWay=path([[80,-222,0],[89,-259,0],[114,-275,0],[157,-316,0],[237,-346,0],[281,-392,0]],19);
    const koeboWay=path([[987,-91,0],[999,-108,0],[1008,-111,-10.5],[1018,-112,-21],[1028,-116,-21]],13);
    const busWay=path([[120,460,21],[213,468,21],[310,472,21],[382,503,21],[416,555,21]],29);
    const parkWays=[
      [[776,247],[822,265],[852,306],[883,363],[920,376],[957,431],[939,499],[951,562],[982,602]],
      [[851,307],[861,377],[848,431],[852,509],[879,569]],
      [[995,249],[998,341],[994,421],[974,526],[970,596]],
    ].map(points=>path(points,15));
    const northWay=path([[1185,-780],[1201,-212],[1193,12],[1206,362],[1221,830]],24);
    const roadOffsets=[-129,-89,-49,48,89,129];
    const railRows=[-255,-216,-171,-131];

    function street(u,v,shadow=false) {
      const side=u-roadAt(v),distance=Math.abs(side);
      if(distance<7)return {z:roadLevel+3.5,material:'median'};
      if(distance>136)return {z:roadLevel,material:distance<154?'roadWalk':'redWalk'};
      if(distance>131)return {z:roadLevel,material:'curb'};
      const stripe=roadOffsets.some(mark=>Math.abs(side-mark)<2.6&&
        (Math.abs(mark)===129||mod(v+17,42)<16));
      if(stripe)return {z:roadLevel,material:shadow?'laneShadow':'lane'};
      return {z:roadLevel,material:shadow?'asphaltShadow':distance>107?'asphaltEdge':'asphalt'};
    }
    function joint(u,v,material,edge,length,width) {
      const row=Math.floor(u/length);
      return mod(u,length)<2.8||mod(v+row*8,width)<2.5?edge:material;
    }
    function footShelf(u,v) {
      return railFeet.some(([a,b])=>Math.abs(u-a)<9.5&&Math.abs(v-b)<9.5);
    }
    function under(u,v) {
      const d=u-riverAt(v),shore=Math.abs(d);
      if(shore<=56) {
        const n=noise(u/116,v/91);
        const material=shore>47?'riverRim':n>.58?'riverRun':n>.35?'riverBlue':'riverDark';
        return {z:waterLevel,material,face:'quayStone'};
      }
      if(d>56) {
        const way=northWay(u,v);
        const plaza=u<1430&&u>1167&&v>-65&&v<63;
        const material=shore<58.8?'quayCap':plaza||shore<80||way&&way.d<13?'quayWalk':'quay';
        return {z:shelfLevel,material,face:'quayStone'};
      }
      const southBank=-d-56,roadDistance=Math.abs(u-roadAt(v));
      if(southBank<29&&u>930&&!footShelf(u,v)) {
        const material=southBank<3.2?'quayCap':southBank<9?'quay':'quayWalk';
        let z=shelfLevel;
        const link=koeboWay(u,v);
        const stairs=riverStepsAt(u,v);
        if(link&&link.d<7.8)z=link.z;
        if(stairs&&stairs.d<10)z=stairs.z;
        return {z,material:stairs&&stairs.d<10?(mod(u-riverStairs[0][0],7)<3.5?'riverRiser':'riverTread'):material,face:'quayStone'};
      }
      if(footShelf(u,v))return {z:shelfLevel,material:'quay',face:'quayStone'};
      const buses=inBus(u,v),kubus=onPad(u,v,kubusPad);
      if(roadDistance<=166&&!buses&&!kubus) {
        return {...street(u,v,Math.abs(v)<277&&u>416&&u<753),face:'embankment'};
      }

      let z=0,material='ground',face='embankment';
      if(u<-312) {
        const wild=noise(u/190,v/100);
        z=21+(13+21*wild)*ease((-u-312)/290);
        material=wild<.42?'valleyShadow':wild<.64?'valleyGrass':'grassLight';
      }
      if(inUpper(u,v)||buses||u>=-50&&u<=53.7&&Math.abs(v)<=156) {
        z=upperLevel;
        material='busPad';
        const inTrack=u>-279&&u<-111&&v>-870&&v<1130;
        if(inTrack) {
          material='ballast';
          for(const center of railRows) {
            const a=Math.abs(u-center);
            if(a<10&&mod(v,15)<3)material='sleepers';
            if(Math.abs(a-5.2)<1.88)material='rails';
          }
        }
        if(u>=-157&&u<=-143&&v>=-422&&v<=818)material=u>-151.5?'platformEdge':'platform';
        if(buses)material='busAsphalt';
        for(const [c,v0,len] of [[205,515,229],[262,524,238],[318,542,224],[371,568,187]]) {
          if(u>=c-6&&u<=c+25&&v>=v0&&v<=v0+len)material=u>c+19?'busLine':'busPad';
        }
        if(busWay(u,v)?.d<15)material='busPad';
      }
      if(inWest(u,v)||westPads.some(pad=>onPad(u,v,pad))) {
        z=0;
        material=onPad(u,v,[200,314,-371,-278])?'park':'apron';
      }
      if(westWay(u,v)?.d<10&&z===0)material='parkWalk';
      const westStep=stairsAt(u,v);
      if(westStep&&u>=110&&u<=200&&v>=-292&&v<=-258) {
        z=westStep.z;
        material=mod(u-114,14)<3.6?'riser':'step';
        face='cutStone';
      }
      if(onPad(u,v,[195,221,-328,-250])||onPad(u,v,[151,221,-327,-294])) {
        z=21;
        material='busPad';
        face='cutStone';
      }

      if((u>=54||z!==upperLevel)&&(inPlaza(u,v)||inRiverPlaza(u,v)||safe(u,v))) {
        z=0;
        const fine=u<423&&u>68&&v>-168&&v<171;
        material=fine?joint(u,v,'frontPave','frontJoint',24,23):joint(u,v,'pave','paveJoint',39,46);
        if(Math.abs(Math.abs(v)-189)<3.6||u>787&&u<1030&&Math.abs(v)>181)material='plazaBand';
        face='cutStone';
      }
      if(u>=5&&u<=77&&Math.abs(v)<157&&u>53) {
        z=0;
        material='frontPave';
      }
      if(u>=68&&u<=87&&Math.abs(v)<=16) {
        z=0;
        material=u>=72&&u<=82?'sill':'frontPave';
      }
      if(kubus||onPad(u,v,[121,437,227,328])) {
        z=0;
        material='apron';
      }
      if(inPark(u,v)||parkPads.some(pad=>onPad(u,v,pad))) {
        z=0;
        const n=noise(u/48,v/52);
        material=n>.43?'park':'parkShade';
        if(parkWays.some(route=>route(u,v)?.d<11.8))material=joint(u,v,'parkWalk','parkJoint',26,34);
        face='quayStone';
      }
      const pathToKoebo=koeboWay(u,v);
      if(pathToKoebo&&pathToKoebo.d<8) {
        z=pathToKoebo.z;
        material='quayWalk';
      }
      const riverStep=riverStepsAt(u,v);
      if(riverStep&&riverStep.d<10) {
        z=riverStep.z;
        material=mod(u-riverStairs[0][0],7)<3.5?'riverRiser':'riverTread';
        face='quayStone';
      }
      if(u>1013&&u<1054&&v>217&&southBank>=29)material='quayWalk';
      if(roadDistance>166&&roadDistance<194&&u>340&&u<840&&Math.abs(v)>243&&!buses&&!kubus) {
        z=mix(roadLevel,0,ease((roadDistance-165)/28));
        material=z<-26?'roadWalk':z<-8?'embankment':'ground';
        face='embankment';
      }
      return {z,material,face};
    }

    function bridge(u,v) {
      const shop=shopPads.some(pad=>onPad(u,v,pad));
      const main=inDeck(u,v)||shop||onPad(u,v,[402,808,-199,199]);
      if(main) {
        const edge=Math.abs(v)>199||u<433||u>752;
        const rail=(u<435||u>731)&&(Math.abs(v-210)<2.3||Math.abs(v+206.5)<2.3);
        const pier=u>=427&&u<=448||u>=725&&u<=745;
        const material=edge?'bridgeEdge':Math.abs(v)>176?'bridgeDrain':joint(u,v,'bridgeDeck','bridgeJoint',41,32);
        return {z:rail?7:0,floor:0,material:rail?'parapet':material,top:material,rail,pier,
          post:mod(u+7,14)<3.7,road:true};
      }
      if(!inRiverBridge(u,v))return null;
      let i=1;
      while(i<riverBridgeSteps.length-1&&u>riverBridgeSteps[i][0])i++;
      const [a,z]=riverBridgeSteps[i-1],[b,h]=riverBridgeSteps[i];
      const floor=mix(z,h,clamp((u-a)/(b-a)));
      const rail=u>=1036&&u<=1172&&(Math.abs(v-13.7)<2.6||Math.abs(v+46.1)<2.6);
      const pier=(Math.abs(u-1037)<5.4||Math.abs(u-1142)<5.4)&&v>=-43&&v<=14;
      const material=joint(u,v,'riverBridge','riverBridgeJoint',27,22);
      return {z:rail?floor+3.5:floor,floor,material:rail?'parapet':material,top:material,rail,pier,
        post:mod(u,13)<4,road:false};
    }
    function sample(u,v) {
      const ground=under(u,v),surface=bridge(u,v);
      if(surface&&surface.z>=ground.z-1e-6)return {z:surface.z,material:surface.material};
      return {z:ground.z,material:ground.material};
    }

    const half=350,width=2*half+1,area=width*width,origin=20;
    const gridU=u=>500+Math.round((u-500)/cell)*cell;
    const gridV=v=>-Math.round(-v/cell)*cell;
    const level=z=>origin+Math.round(z/cell);
    const terrain={base:'land',color:colors.ground,colors,walkableMaterials,sample,under,roadAt,riverAt,banksAt,railFeet,
      waterLevel,roadLevel,upperLevel,westStairs,riverStairs,riverBridgeEnds:[southBridge,northBridge],
      elevation(u,v) {return quantize(sample(gridU(u),gridV(v)).z);},
      features:[{shape:'area',level:0,material:'pave',points:[[47,-192],[954,-192],[954,192],[47,192]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[],waterColors=[],shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const shades=[.68,.79,.9,1,1.045].map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(wet.has(name))waterColors.push(...shades);
          if(name==='riverRim')shallowWaterColors.push(...shades);
        }
        const height=new Uint8Array(area),top=new Uint16Array(area),lowerHeight=new Uint8Array(area);
        const lowerTop=new Uint16Array(area),wall=new Uint16Array(area),deckHeight=new Uint8Array(area);
        const deckTop=new Uint16Array(area),flags=new Uint8Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          let land=under(u,v);
          const next=bridge(u,v);
          if(next?.road&&land.z===roadLevel&&land.material!=='roadWalk'&&land.material!=='redWalk') {
            land={...street(u,v,true),face:land.face};
          }
          const base=lowerHeight[i]=level(land.z),baseInk=lowerTop[i]=palette[land.material]+3;
          wall[i]=palette[land.face??land.material];
          height[i]=base;
          top[i]=baseInk;
          if(next&&level(next.z)>=base) {
            height[i]=level(next.z);
            top[i]=palette[next.material]+3;
            deckHeight[i]=level(next.floor);
            deckTop[i]=palette[next.top]+3;
            flags[i]=(next.pier?1:0)|(next.post?2:0)|(next.road?4:0);
          }
          highest=Math.max(highest,height[i]);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const masonry=new Set([palette.embankment,palette.cutStone,palette.quayStone]);
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          const floor=deckHeight[i],base=lowerHeight[i],model=flags[i];
          if(floor&&h>floor)return model&2?palette.parapet+1:0;
          if(floor&&h===floor)return deckTop[i];
          if(floor&&h>=floor-2)return (h===floor-1?palette.bridgeStone:palette.bridgeShade)+(model&4?3:2);
          if(floor&&model&1&&h>base-1)return palette.pier+(h%3===0?1:3);
          if(h>base)return 0;
          if(h===base)return lowerTop[i];
          const slot=wall[i];
          return slot+(masonry.has(slot)&&h%4===0?1:2);
        });
        function index(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half+Math.round(-v/cell);
          return r<0||r>=width||c<0||c>=width?-1:r*width+c;
        }
        const materialAt=(u,v)=>names[top[index(u,v)]]??null;
        const underMaterialAt=(u,v)=>names[lowerTop[index(u,v)]]??null;
        return {...baked,materialAt,underMaterialAt,roadAt,riverAt,banksAt,railFeet,waterLevel,waterColors,shallowWaterColors,
          underElevation(u,v) {return (lowerHeight[index(u,v)]-origin)*cell;},
          isWater(u,v) {return wet.has(materialAt(u,v));},
          isRiver(u,v) {const i=index(u,v);return !(flags[i]&1)&&wet.has(names[lowerTop[i]]);}};
      },
    };
    return {terrain,assets:[],props:[]};
  }
  function germanyRail(terrain) {
    const assets=[],props=[];
    const colors={
      iv:["#aca99b","#c6c4b6","#ddd9cc"], foam:["#bbb6a5","#d7d2c2","#e7e3d3"],
      ash:["#85877b","#a2a496","#b9b9a9"], tan:["#8c895e","#a9a67b","#ccc696"],
      deep:["#343c3e","#4b5453","#636b66"], steel:["#465855","#627872","#7d938b"],
      moss:["#3e6055","#527568","#719286"], lime:["#526e5b","#6f8b73","#8b9e83"],
      sea:["#455d61","#658087","#87a1a1"], plum:["#383d41","#4d5558","#677274"],
      ink:["#2c3436","#3a4444","#4f5c59"], sky:["#477e9a","#69aecb","#98cbe0"],
      ice:["#6a98ae","#8dbbce","#b1d3dc"], gold:["#8d845b","#afa071","#c6b684"],
      red:["#79524d","#a56358","#c3806b"], sun:["#a28b62","#bb9d6b","#d9bb83"],
    };
    const sections=[-92,89,290,492,697,898];
    const rails=v=>1065-.04*Math.max(v,0);
    const supports=sections.map(v=>[v,terrain.riverAt(v)-70,terrain.riverAt(v)+70]);
    const floor=9.3;
    const cars=[[-122,-88],[-85,-72],[-69,-35]];
    const drives=[-115,-93,-63,-42];
    const fixed=n=>+n.toFixed(3);

    function model(label,originU,originV,z,size,radius,height,lattice=false) {
      const parts=[];
      const xyz=(u,v,h)=>[(originV-v)/size,(u-originU)/size,(h-z)/size];
      const emit=(kind,values,color)=>parts.push(`${kind} ${values.map(fixed).join(" ")} ${color}`);
      function block(u0,u1,v0,v1,z0,z1,color,round=0) {
        if(u1<=u0||v1<=v0||z1<=z0)return;
        emit("b",[...xyz((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*size),
          (u1-u0)/(2*size),(z1-z0)/(2*size),round/size],color);
      }
      function line(a,b,r,color) {
        emit("l",[...xyz(...a),...xyz(...b),r/size],color);
      }
      function oval(u,v,h,ru,rv,rz,color) {
        emit("e",[...xyz(u,v,h),rv/size,ru/size,rz/size],color);
      }
      function arch(face,a,b,center,width,low,spring,top,color) {
        const layer=(left,right,z0,z1)=>{
          if(face==="u")block(a,b,left,right,z0,z1,color);
          else block(left,right,a,b,z0,z1,color);
        };
        layer(center-width/2,center+width/2,low,spring);
        for(let h=spring;h<top;h+=1.55) {
          const step=Math.min(h+1.55,top),t=((h+step)/2-spring)/(top-spring);
          const radius=width/2*Math.sqrt(1-t*t);
          layer(center-radius,center+radius,h-.24,step+.15);
        }
      }
      assets.push({label,parts,colors,bounds:{radius,height},lattice,surface:false});
      props.push({label,at:[[originU,originV,size,309,null,1,z]]});
      return {block,line,oval,arch};
    }

    function koeboHouse() {
      const {block,line,oval,arch}=model("de-rail-koebo",1090,-192,-56,2.35,36,48);
      // Carry the house on two riverbank sleeves, leaving a water opening between them.
      block(1022,1054,-245,-133,-56,-19,"ash");
      block(1129,1160,-244,-133,-56,-19,"ash");
      block(1036,1149,-248,-128,-8,-4,"deep");
      block(1034,1150,-247,-128,-4,-.1,"ash");
      line([1052,-137,-20],[1069,-137,-7],1.59,"steel");
      line([1129,-137,-20],[1114,-137,-7],1.59,"steel");
      for(let z=-49;z<-20;z+=5.2) {
        for(const [left,right] of [[1022,1054],[1129,1160]]) {
          line([left,-133.2,z],[right,-133.2,z],.67,"deep");
        }
      }
      for(const [left,right] of [[1039,1051.6],[1091,1145]]) {
        block(left,right,-258,-124,-20,9.2,"ash");
        block(left,right,-258,-124,8.8,38.6,"iv");
        block(left-.6,right+.65,-258.65,-123.3,36.6,39.5,"foam");
        block(left-.5,right+.65,-258.2,-123.2,8.7,11.2,"ash");
        block(left-.5,right+.65,-258.65,-123.3,39.1,40.25,"steel");
      }
      // A single high stone arch admits both tracks. Its dark reveal remains open at track level.
      block(1051,1092,-259,-124,42.3,44.2,"iv");
      block(1051,1092,-132,-122,3.7,44.4,"foam");
      arch("v",-133,-121.1,1071.6,35.8,-1.2,31.6,42.6,"void");
      for(let z=43.5;z<52;z+=1.55) {
        const taper=Math.max(2,22*(52.4-z)/8.9);
        block(1071.6-taper,1071.6+taper,-132,-123,z-.55,z+1.55,"iv");
      }
      line([1049,-123,43.4],[1071.6,-123,52],1.1,"foam");
      line([1071.6,-123,52],[1094,-123,43.4],1.1,"foam");
      oval(1071.6,-122.2,46.55,3.6,1.25,3.3,"tan");
      oval(1071.6,-121.65,46.6,2.65,1.33,2.45,"deep");
      line([1042,-255,40],[1145,-255,40],1.2,"deep");
      for(const x of [1099,1110.2,1121.4,1132.6,1140.8]) {
        block(x-3,x+3,-125.2,-122.2,17.8,33,"tan");
        block(x-2.15,x+2.15,-125,-121.8,19.1,32,"sea");
        line([x-2.2,-122.4,24.8],[x+2.2,-122.4,24.8],.64,"foam");
      }
      for(const v of [-246,-231,-214,-197,-180,-164,-148]) {
        block(1143.6,1147.2,v-4,v+4,16.5,33.4,"tan");
        block(1144,1148,v-2.8,v+2.8,17.6,32.6,"sea");
        line([1147.4,v-2.7,24.7],[1147.4,v+2.7,24.7],.72,"iv");
      }
      // The side access on the city bank opens onto the low riverside pavement.
      arch("u",1144.1,1148,-143,13.6,-21,-9,-3.7,"foam");
      arch("u",1143.6,1149,-143,9.4,-21,-9,-5.7,"ink");
      arch("v",-125,-122,1045.2,9.4,-21,-11,-5,"deep");
      block(1041,1051,-123.7,-121.6,-9.2,-6.5,"red");
      block(1097,1136,-125,-122.25,-9.15,-6.35,"deep");
      for(const x of [1101.5,1106.3,1111.2,1116,1120.2,1125.9,1130.7]) {
        block(x-.74,x+.74,-122.8,-121.9,-8.63,-6.88,"foam");
      }
    }

    function platforms() {
      const {block,line}=model("de-rail-platforms",1070,-71,-21,1.9,36,29,true);
      const levels=[{min:1048.1,max:1059.1,edge:1058.6,outer:1048.8},
        {min:1083.9,max:1095.35,edge:1084.6,outer:1094.7}];
      for(const {min,max,edge,outer} of levels) {
        block(min,max,-127,-17,6.75,floor,"steel");
        block(min+.04,max-.04,-126.85,-17.35,floor-.65,floor+.24,"ash");
        block(edge-.72,edge+.72,-123,-20,floor-.06,floor+.37,"gold");
        line([outer,-127,6.7],[outer,-17,6.7],1.15,"steel");
        line([outer,-127,floor+3.8],[outer,-17,floor+3.8],.9,"steel");
        for(const v of [-122,-111,-101]) {
          line([outer,v,7.1],[outer,v,22.8],1.15,"moss");
          line([min,v,22.2],[max,v,23.6],.89,"steel");
        }
        block(min-.45,max+.4,-125,-100,22.6,24.25,"ash");
        block(min+1.15,max-1.05,-124.3,-100.45,23.6,24.9,"steel");
        for(const v of [-117,-108]) line([min,v,24.5],[max,v,24.5],.61,"iv");
        // The outer platform beam sits on the existing steel portal and the station wall.
        const railSide=outer<1065?supports[0][1]:supports[0][2];
        const pole=outer<1065?rails(-92):rails(-92)+13;
        const snap=railSide+(pole-railSide)*((.1+18)/(37+18));
        line([snap,-92,.1],[outer,-92,7.6],1.44,"moss");
        line([outer,-127,1.7],[outer,-91,7.35],1.28,"moss");
        line([outer,-92,3.6],[outer,-66,7.15],1.18,"steel");
        line([outer,-125,2.9],[outer,-18,7.1],1.1,"moss");
      }
      for(let i=0;i<14;i++) {
        const u=1035+i*.64,v=-119.5+i*1.1,z=-20.8+i*2.18;
        block(u-3.6,u+3.6,v-1.2,v+1.2,z-2.35,z,"ash");
      }
      line([1032,-120.6,-18.35],[1040.2,-105.5,9.7],.85,"steel");
      line([1040.2,-105.5,9.7],[1048.2,-104.95,floor+.3],.85,"steel");
      block(1040,1049.1,-109,-102,5.95,floor,"ash");
    }

    function bankWalk(side,a,b,c,d) {
      const {block,line}=model(`de-rail-${side}-entrance`,(a+b)/2,(c+d)/2,-21,1,18,10,true);
      block(a,b,c,d,-21,-20.15,"ash");
      line([a+.5,d-.1,-18.05],[b-.5,d-.1,-18.05],.82,"steel");
      for(let u=a+2;u<b;u+=7.5)line([u,d-.1,-21],[u,d-.1,-17.85],.76,"steel");
    }

    function portal(v,south,north) {
      const a=rails(v),b=a+13;
      const center=a+6.5, radius=Math.ceil((Math.max(center-south,north-center)+9)/1.85);
      const {block,line}=model(`de-rail-portal-${v}`,center,v,-21,1.85,radius,38,true);
      for(const [u,top,flip] of [[south,a,1],[north,b,-1]]) {
        block(u-7,u+7,v-7,v+7,-21,-18,"ash");
        block(u-5.5,u+5.5,v-5.5,v+5.5,-19.6,-17.35,"iv");
        const z=36.3;
        const bend=u+(top-u)*.72;
        const base=[u,v,-18],knee=[bend,v,15],cap=[top,v,z];
        line(base,knee,2.25,"moss");
        line(knee,cap,2.18,"moss");
        line([u+flip*1.55,v+1.45,-17.5],[bend+flip*1.5,v+1.25,15.2],.79,"lime");
        line([bend+flip*1.5,v+1.25,15.2],[top+flip*1.5,v+1.25,36.8],.76,"lime");
        line([u,v-4,-17.4],[u+flip*8.6,v,-7.65],1.03,"steel");
        line([top-flip*4,v,30.8],[top+flip*3.25,v,35.8],1.03,"steel");
      }
      line([a-2.1,v,37],[b+2.1,v,37],2.05,"moss");
      line([a+1.5,v+.85,34.7],[b-1.5,v+.85,34.7],.91,"lime");
    }

    function span(start,end,index) {
      const mid=(start+end)/2;
      const unit=2.1;
      const {line}=model(`de-rail-span-${index}`,rails(mid)+6.5,mid,27.3,unit,
        Math.ceil((end-start)/(2*unit))+3,10,true);
      const segments=start<0&&end>0?[[start,0],[0,end]]:[[start,end]];
      for(const off of [0,13]) {
        for(const [a,b] of segments) {
          line([rails(a)+off,a,30.3],[rails(b)+off,b,30.3],1.52,"moss");
          line([rails(a)+off,a,37.15],[rails(b)+off,b,37.15],1.33,"moss");
          line([rails(a)+off-.45,a,31.2],[rails(b)+off-.45,b,31.2],.68,"steel");
        }
        let k=0;
        for(let v=start;v<end;v+=13.5) {
          const next=Math.min(end,v+13.5),u=rails(v)+off,un=rails(next)+off;
          line([u,v,k%2?36.5:30.65],[un,next,k%2?30.65:36.5],.83,k%3?"moss":"lime");
          line([u,v,30.4],[u,v,37.1],.69,"moss");
          k++;
        }
      }
      for(let v=start+8;v<end;v+=24)line([rails(v),v,36.6],[rails(v)+13,v,36.6],.94,"steel");
    }

    function stoppedTrain() {
      const center=rails(-80);
      const {block,line,oval}=model("de-rail-gtw15",center,-78.5,8.5,1.24,40,23,true);
      for(const [i,[front,back]] of cars.entries()) {
        const end=Math.min(i,2-i)===0;
        const a=i===0?front+1.35:front,b=i===2?back-1.35:back;
        block(center-4.95,center+4.95,a,b,8.8,21.65,"sky",1.48);
        block(center-4.52,center+4.54,a-.1,b+.1,19.57,22.1,"ice",.85);
        block(center-5.14,center+5.14,a+.12,b-.12,9.45,14.05,"sky",.3);
        block(center-5.16,center+5.16,a+.2,b-.2,13.25,14.25,"ice",.3);
        block(center-5.19,center+5.19,a+.48,b-.48,14.3,19.15,"plum",.46);
        for(let v=a+3.9;v<b-2.2;v+=5.25) {
          block(center-5.27,center+5.27,v-.47,v+.47,14,20.5,"sky");
          block(center+4.35,center+5.38,v+.65,Math.min(v+4.1,b-.4),15.94,18.4,"sea");
        }
        const doors=end?(i===0?[a+9,b-7.1]:[a+7.1,b-9]):[(a+b)/2];
        for(const v of doors)for(const sign of [-1,1]) {
          const side=center+sign*5;
          block(side-.47,side+.47,v-2.45,v+2.45,floor-.05,19.48,"ice");
          block(side-.55,side+.55,v-1.9,v+1.9,12.86,17.9,"plum");
          line([side+sign*.45,v,10.02],[side+sign*.45,v,18.87],.52,"sky");
          block(side-.58,side+.58,v-2.03,v+2.03,8.86,floor+.25,"iv");
        }
      }
      for(const [a,b] of [[-88,-85],[-72,-69]]) {
        block(center-4.8,center+4.8,a-.34,b+.34,9.25,21.25,"ink",.42);
        for(const v of [a+.42,b-.42])line([center+4.65,v,9.92],[center+4.65,v,20.7],.52,"deep");
      }
      for(const [v,sign] of [[-122,-1],[-35,1]]) {
        const a=Math.min(v,v-sign*2.1),b=Math.max(v,v-sign*2.1);
        block(center-4.36,center+4.36,a,b,12.65,20.6,"sky",.83);
        block(center-4.08,center+4.08,a+.23,b-.23,14,19.35,"deep",.63);
        for(const u of [center-2.87,center+2.87])oval(u,v-sign*.48,12.82,.82,.64,.61,"foam");
        line([center-2,v-sign*.27,19.8],[center+2.1,v-sign*.27,19.8],.61,"sun");
      }
      // Two bogies on each end section. The arms rise from the roof to wheels at rail height.
      for(const v of drives) {
        block(center-3.3,center+4.15,v-1.75,v+1.75,21.3,22.68,"steel");
        line([center+3.33,v,21.88],[center+4.46,v,25.61],1.17,"deep");
        line([center+4.46,v,25.61],[center+.7,v,29.83],1.1,"moss");
        line([center+.7,v,29.83],[center,v,32.55],1.11,"ink");
        block(center-1.55,center+1.65,v-2.1,v+2.1,31.45,33.73,"steel");
        for(const d of [-1.63,1.63]) {
          oval(center,v+d,32.43,1.47,1.48,1.47,"ink");
          oval(center+.6,v+d,32.4,.92,.97,.99,"ash");
        }
      }
    }

    koeboHouse();
    platforms();
    bankWalk("south",1020.1,1050,-130.5,-116);
    bankWalk("north",1143,1161.85,-139,-125);
    supports.forEach(([v,south,north])=>portal(v,south,north));
    const joins=[-258,-129,...sections,928];
    for(let i=1;i<joins.length;i++) span(joins[i-1],joins[i],i);
    stoppedTrain();
    return {assets,props,supports};
  }
  function germanyWaterMotion(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const shallow=new Set(ground.shallowWaterColors);
    const water=new Set(ground.waterColors.filter(rgb=>!shallow.has(rgb)).map(pack));
    const masks=new WeakMap(), level=ground.waterLevel;
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const upstream=1160, lengthOfRiver=2250;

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
      const count=124;
      for(let i=0;i<count;i++) {
        const speed=5.8+i%8*.69, length=12+i*17%22;
        const head=((i+.26*Math.sin(i*1.89))*lengthOfRiver/count+seconds*speed)%lengthOfRiver;
        const lane=.12+(i*41%97)/96*.76;
        const bright=i%8===0;
        const opacity=(bright?.36:.26)*(.84+.16*Math.cos(seconds*.62+i));
        ctx.fillStyle=bright?'#9cb8ac':'#84a39a';
        let previous=-1;
        // Increasing travel follows the Wupper from east to west.
        for(let d=0;d<length;d+=1.5) {
          const v=upstream-(head-d+lengthOfRiver)%lengthOfRiver;
          const [near,far]=ground.banksAt(v);
          const u=near+(far-near)*lane+1.35*Math.sin(v*.041+i)+d*.045;
          if(!ground.isRiver(u,v))continue;
          const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-level)*scale);
          const index=y*width+x;
          if(x<0||x>=width||y<0||y>=height||index===previous||!mask[index])continue;
          ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
          ctx.fillRect(x,y,1,1);
          previous=index;
        }
      }
      ctx.restore();
    };
  }

  function germanyFrames(renderer,fallback,assets) {
    const indices=new Map(),palettes=new Map();
    function palette(overrides) {
      if(!palettes.has(overrides)) {
        const pixels=[0];
        for(const [material,ramp] of Object.entries({...pigments,...overrides})) {
          if(!indices.has(material)) {
            const bright=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${material}`).data);
            if(bright<3) throw new Error(`未定義の素材 ${material}`);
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
      const pixel=asset.lattice?1.2:1.69;
      const resolution=Math.max(.125,Math.min(1.9,Math.round(projectedSize/pixel*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
      if(!asset.frames.has(key)) {
        const radius=asset.bounds?.radius??36,height=asset.bounds?.height??64;
        const bounds={radius:Math.ceil(radius*resolution*Math.max(1,stretch))+2,height:Math.ceil(height*resolution)+2};
        const volume=renderer.sculpt(asset.recipe,resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.palette},angle,{depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        // The broad model shadow would spill from the edge shops across the footbridge.
        if(asset.noShadow) {
          for(let i=3;i<pixels.length;i+=4) if(pixels[i]<255)pixels[i]=0;
        }
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    }
    return {frame,palette};
  }

  function stationStamp(renderer,camera,fort,pixelColors) {
    const yaw=camera.heading*Math.PI/180,offset=fort.u-76;
    const side=-offset*Math.sin(yaw),depth=offset*Math.cos(yaw)*camera.pitch;
    const volume=renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*dot),
        Math.round(y+depth*scale-volume.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  const fort=germanyStation();
  const land=germanyTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:9,key:"germany",place:"ドイツ",name:"ヴッパータール中央駅と懸垂鉄道",
    site:"ヴッパータール、デッパースベルクからアルテ・フライハイトまで",
    landmark:"中央駅の下段正面、北北西を向く公開出口1のガラス戸",
    description:"ヴッパータール中央駅の下段出口から石敷きの広場に出る。歩行者橋は谷の車道B7を越え、その先の広場から別の橋が旧市街へ渡る。川沿いの緑の桁には青い懸垂列車が停まり、上段には四柱の旧駅舎と白いバス停の庇が並ぶ。2025年夏を基準に、歩行者橋の床を広げ、上段と谷の高さや前後の距離を画面に合わせた。",
    sources:[
      ["DB・公開出口1の構内案内","https://www.bahnhof.de/downloads/station-plans/6914.pdf#page=1"],
      ["JSWD・デッパースベルクの竣工写真と断面","https://jswd.de/projects/bahnhofsareal-doeppersberg"],
      ["ヴッパータール市・駅前広場とB7上の歩行者橋","https://www.wuppertal.de/microsite/doeppersberg/planung/content/Tor-zur-Stadt.php"],
      ["ノルトライン＝ヴェストファーレン州・2025年6月20日の正射","https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&REQUEST=GetCapabilities"],
      ["ノルトライン＝ヴェストファーレン州・谷の地形標高","https://www.wcs.nrw.de/geobasis/wcs_nw_dgm?SERVICE=WCS&REQUEST=GetCapabilities"],
      ["懸垂鉄道・ケーボー館と中央駅停留所","https://schwebebahn.de/stationen/hauptbahnhof"],
      ["mobil.nrw・連節車G15の外観と寸法","https://infoportal.mobil.nrw/technik/stadt-strassenbahn/schwebebahn-gtw-15.html"],
      ["ヴッパータール市・川沿いの小石形の建物と園路","https://www.wuppertal.de/tourismus-freizeit/gruenes_wuppertal/plaetze/wupperpark-ost.php"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const regions=[land,germanySurroundings(terrain),germanyRail(terrain)];
      const assets=regions.flatMap(part=>part.assets??[]),props=regions.flatMap(part=>part.props??[]);
      const {frame,palette}=germanyFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scenery=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const {label,parts,surface,angle=heading} of assets)model(label,parts,angle,surface);
      for(const prop of props) for(const [u,v,size,angle=prop.angle??heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scenery.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const river=germanyWaterMotion(ground,art.camera);
      return {...scenery,name:this.name,description:this.description,terrain:ground,hasMotion:true,
        paintMotion(ctx,view,seconds) {
          river(ctx,view,seconds);
          scenery.paintMotion(ctx,view,seconds);
        },
        drawEnemyFort:stationStamp(renderer,art.camera,fort,palette(fort.colors)),
      };
    },
  });
})();
