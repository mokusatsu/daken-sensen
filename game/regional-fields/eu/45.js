"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const colors = {
    brick:["#84382f", "#b65340", "#d77c5d"], darkBrick:["#71322d", "#93453a", "#b9634c"],
    lightBrick:["#96493a", "#c36a51", "#e19775"], white:["#a9a194", "#e3d9c4", "#fff4dc"],
    stone:["#88857f", "#b7b2a5", "#d6ceba"], door:["#34302d", "#51463c", "#776455"],
    green:["#294c43", "#456e56", "#759274"], greenDark:["#29423b", "#3a594d", "#57786a"],
    gold:["#8d6633", "#d7a547", "#f4d67e"], black:["#292d2b", "#383d37", "#51574d"],
    ruby:["#892e2d", "#ce4d41", "#f58b6b"], sand:["#a48d6b", "#d2ba95", "#e9d3a9"],
    cream:["#b4a389", "#e9d9b9", "#fff0ce"], rose:["#a77a68", "#d8a38a", "#ebc2a5"],
    slate:["#576365", "#788b8a", "#a2b1a9"], slateDark:["#46565a", "#627578", "#899a98"],
    glass:["#3e5256", "#64787b", "#8caca9"], blue:["#385f80", "#5889ad", "#8ebbd5"],
    teal:["#38766e", "#5f9d89", "#91c4a7"], crimson:["#9c392f", "#ce5744", "#ed9871"],
    ochre:["#a27839", "#d0a44b", "#e8c77a"], leaf:["#6b7947", "#8e9b57", "#b7b975"],
    wood:["#5c513c", "#866e4b", "#ac9668"], iron:["#414546", "#63706b", "#89918a"],
  };

  function createModel(unit = 1, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      if (u0 >= u1 || v0 >= v1 || z0 >= z1) return;
      add("b", [...point((u0+u1)/2, (v0+v1)/2, (z0+z1)/2),
        (v1-v0)/(2*unit), (u1-u0)/(2*unit), (z1-z0)/(2*unit), round/unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u,v,z),rv/unit,ru/unit,rz/unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a),...point(...b),radius/unit],material);
    }
    function taper(u, v, z, h, low, high, material) {
      add("t", [...point(u,v,z),h/unit,low/unit,high/unit,1],material);
    }
    return {parts,box,oval,rod,taper};
  }

  function archTop(x, radius, spring, rise = radius) {
    return Math.abs(x) < radius ? spring + rise * Math.sqrt(1-(x/radius)**2) : 0;
  }

  function towerRoof(m, u, v, z, width, height, material) {
    for (let i = 0; i < 12; i++) {
      const a = width * (1-i/12)**.83;
      m.box(u-a,u+a,v-a,v+a,z+i*height/12,z+(i+1.06)*height/12,material);
    }
  }

  function spasskaya() {
    const unit = 1.3, u = 33, m = createModel(unit,u), {box,oval,rod} = m;
    // The outer gatehouse is recessed behind the level threshold; its stone arch passes through the lower tower.
    for (let i=-23; i<23; i+=1.5) {
      const v = i+.75, opening = archTop(v,10.7,12,7.8);
      box(12,70,i,i+1.57,opening,29,"brick");
      const rim = archTop(v,14.5,12,10.3);
      if (rim>opening) box(68,71,i,i+1.57,opening,rim,"white");
      if (Math.abs(v)>15) box(14,70,i,i+1.57,0,3,"stone");
    }
    for (const v of [-17,17]) {
      box(65,70,v-3.6,v+3.6,4,23,"lightBrick");
      box(69,72,v-4,v+4,3,5,"white");
      box(69,72,v-3,v+3,22,25,"white");
    }
    box(13,71,-23,23,26,29.5,"white");
    box(12,71,-23.5,23.5,29,31,"brick");
    for (let v=-20;v<=20;v+=8) box(67,71,v-2.7,v+2.7,31,35,"lightBrick");
    box(10,55,-21,21,28,49,"brick");
    for (const z of [35,46,48]) box(9,56,-22,22,z,z+1.7,"lightBrick");
    for (const v of [-17,17]) box(54,57,v-2.2,v+2.2,34,46,"white");
    for (const v of [-8,8]) {
      box(54,57,v-2.2,v+2.2,36,45,"white");
      box(56,58,v-1.2,v+1.2,37,44,"door");
    }
    // The wall-side face repeats the white vertical ornament and slit windows.
    for (const x of [18,35,47]) {
      box(x-2.1,x+2.1,20,22,33,46,"white");
      box(x-1.05,x+1.05,21.3,23,35,44,"door");
    }
    box(8,56,-23,23,48,51,"white");
    for (const a of [-1,1]) for (const b of [-1,1]) {
      const x = 32+a*19, v = b*19;
      box(x-3,x+3,v-3,v+3,51,57,"white");
      box(x-2,x+2,v-2,v+2,57,59,"stone");
    }
    box(15,49,-17,17,51,79,"brick");
    for (const z of [52,77]) box(14,50,-18,18,z,z+2,"white");
    // Gilded black clock faces are visible from both outside the passage and the north-west wall walk.
    for (const side of [-1,1]) {
      const face=32+side*18;
      oval(face+side*1.3,0,65,2.8,11.5,11.5,"gold");
      oval(face+side*3,0,65,2.6,9.5,9.5,"black");
      oval(32,side*19.3,65,11.5,2.8,11.5,"gold");
      oval(32,side*21,65,9.5,2.6,9.5,"black");
      for(let k=0;k<12;k++) {
        const a=k*Math.PI/6, d=7.3*Math.sin(a), z=65+7.3*Math.cos(a);
        oval(face+side*5.2,d,z,.8,.8,.9,"gold");
        oval(32+d,side*23.2,z,.8,.8,.9,"gold");
      }
      for (const [d,z] of [[-5.5,70.1],[3.1,68.3]]) {
        rod([face+side*5.6,0,65],[face+side*5.6,d,z],1.4,"gold");
        rod([32,side*23.6,65],[32+d,side*23.6,z],1.4,"gold");
      }
    }
    box(19,45,-13,13,79,83,"white");
    for(const x of [22,42]) for(const v of [-10,10]) box(x-2,x+2,v-2,v+2,82,87,"white");
    box(19,45,-13,13,82,85,"greenDark");
    towerRoof(m,32,0,85,12.4,24,"green");
    rod([32,0,108],[32,0,112],.8,"gold");
    for(let i=0;i<5;i++) {
      const a=i*2*Math.PI/5, b=a+Math.PI/5;
      rod([32,0,111],[32+2.8*Math.sin(a),2.8*Math.cos(a),111+3.8*(i===0?1:.28)],.75,"ruby");
      rod([32,0,111],[32+1.5*Math.sin(b),1.5*Math.cos(b),110],.65,"ruby");
    }
    return {parts:m.parts,unit,u,bounds:{radius:34,height:91}};
  }

  const wallRun = [{u:23,v:26},{u:23,v:276},{u:230,v:465},{u:409,v:465}];
  const shortWall = [{u:23,v:-23},{u:23,v:-122},{u:-12,v:-191}];
  const gumU = 1140, gumCenterV = 55, gumBay = 76, gumBays = 7;
  const museumSite = {u:561,v:490}, resurrectionSite = {u:708,v:500};
  const basilSite = {u:380,v:-310};
  const slopeEdge = u => -233 - 5*Math.sin(u*.008) - .018*(u-380);
  const squareWalkEdge = u => 241+17*Math.sin(u*.007);
  const basilStreet = u => -315-.045*(u-500);
  const kitaySites = [[515,-425,0],[597,-423,1],[680,-421,0],[765,-419,2],[845,-415,1],[930,-410,0],[1015,-408,2],
    [820,502,2],[904,502,0],[988,502,1],[795,-540,1],[876,-538,2],[960,-533,0]];
  const senateSites = [[-86,107,0],[-86,221,0],[248,624,90],[365,624,90]];

  function terrainDefinition() {
    const palette = {
      cobble:"#b0aba2", cobblePale:"#b7b1a7", cobbleDark:"#a7a39b", mortar:"#aaa49b",
      apron:"#b6b1a5", granite:"#c7bcaa", graniteJoint:"#aca599", curb:"#d5c8b0", gutter:"#8e8884",
      road:"#979696", roadJoint:"#a7a29b", court:"#b0a69a", foundation:"#b9aa96", yard:"#99978c",
      gravel:"#ad9d88", soil:"#a29b86", step:"#b7aba0", slope:"#a39d93", grass:"#9b9c76",
    };
    const allowed = new Set(Object.keys(palette));
    const {hash,noise} = createFieldTerrainGrid();
    const mod = (n,m) => ((n%m)+m)%m;
    function stones(u,v) {
      const row=Math.floor(v/12), x=mod(u+(row%2)*8,16), y=mod(v,12);
      if (x<2 || y<2) return "mortar";
      const h=hash(Math.floor((u+(row%2)*8)/16),row);
      return h>.73?"cobblePale":h<.22?"cobbleDark":"cobble";
    }
    function walk(u,v) {return mod(u,28)<3||mod(v,18)<3?"graniteJoint":"granite";}
    function lineDistance(u,v,a,b) {
      const x=b.u-a.u,y=b.v-a.v,t=clamp(((u-a.u)*x+(v-a.v)*y)/(x*x+y*y),0,1);
      return Math.hypot(u-a.u-x*t,v-a.v-y*t);
    }
    function wallDistance(u,v) {
      return Math.min(...[wallRun,shortWall].flatMap(run=>run.slice(1).map((b,i)=>lineDistance(u,v,run[i],b))));
    }
    function near(site,u,v,ru,rv) {return Math.abs(u-site.u)<=ru && Math.abs(v-site.v)<=rv;}
    function sample(u,v) {
      const wall=wallDistance(u,v), d=Math.abs(v), south=-(v-slopeEdge(u));
      if (u>=50 && u<=976 && d<=219 || u>=-7 && u<50 && d<=31) {
        const band=Math.abs(u-119)<8 || Math.abs(u-884)<6 || Math.abs(d-205)<3;
        return {z:0,material:u<109&&d<34?"apron":band?"graniteJoint":d>208?walk(u,v):stones(u,v)};
      }
      if (wall<19 && (u<55 || v>220) || near({u:23,v:173},u,v,19,19) || near({u:280,v:465},u,v,19,19)) return {z:0,material:"foundation"};
      if (wall<43 && (u<55 || v>220)) return {z:0,material:walk(u,v)};
      for(const [x,y,angle] of senateSites) if(Math.abs(u-x)<=(angle===0?28:62)&&Math.abs(v-y)<=(angle===0?62:28)) return {z:0,material:"foundation"};
      if(u<0&&u>-180&&v>34&&v<300) return {z:0,material:Math.abs(u+45)<11?walk(u,v):"court"};
      if(u>120&&u<445&&v>498&&v<680) return {z:0,material:Math.abs(v-566)<13||Math.abs(u-181)<11||Math.abs(u-424)<11?walk(u,v):"court"};
      for(const [x,y] of kitaySites) if(Math.abs(u-x)<=40&&Math.abs(v-y)<=29) return {z:y>0?4:-8,material:"foundation"};
      if (near(museumSite,u,v,88,64)||near(resurrectionSite,u,v,39,40)) return {z:4,material:"foundation"};
      if (v>430&&u>440&&u<1007) {
        if (v<449 || Math.abs(u-653)<18 || Math.abs(u-750)<22 || Math.abs(u-911)<9&&v>534) return {z:0,material:"road"};
        if (v<461) return {z:4,material:"curb"};
        return {z:4,material:walk(u,v)};
      }
      if (u>1088 && v>-245 && v<356) {
        if (u<1096 || v<-223 || v>337) return {z:4,material:"granite"};
        return {z:4,material:"foundation"};
      }
      if (u>973 && v>-315 && v<435 && u<1195) {
        if (u<999) return {z:0,material:walk(u,v)};
        if (u<1006) return {z:0,material:"gutter"};
        if (u<1072) return {z:0,material:mod(v,34)<3?"roadJoint":"road"};
        return {z:4,material:u<1078?"curb":walk(u,v)};
      }
      if (near(basilSite,u,v,80,60)) return {z:-8,material:"foundation"};
      if (u>180&&u<550&&v<-219&&v>-430) {
        const approach=Math.abs(u-basilSite.u)<29, t=south<1?0:south<15?-4:-8;
        if (approach) return {z:t,material:south<2?"granite":south<18?"step":walk(u,v)};
        if (south<0) return {z:0,material:walk(u,v)};
        return {z:t,material:south<17?"step":south<116?"court":"road"};
      }
      if (v<-219) {
        const z=south<2?0:south<17?-4:-8;
        const offset=Math.abs(v-basilStreet(u));
        if(offset<22)return {z:-8,material:"road"};
        if(offset<36)return {z:-8,material:walk(u,v)};
        return {z,material:south<17?"slope":south<2?"granite":offset<67?"court":"yard"};
      }
      if (v>219) {
        const limit=squareWalkEdge(u);
        if(v<limit+9||Math.abs(v-405)<15)return {z:0,material:walk(u,v)};
        const cross=Math.abs(u-790)<20||Math.abs(u-414)<15;
        if(v<limit+15)return {z:cross?0:4,material:cross?"road":"curb"};
        if(v<limit+60||cross)return {z:0,material:mod(u,35)<2?"roadJoint":"road"};
        if(v<limit+79)return {z:4,material:walk(u,v)};
        if(v<421||u>800&&v<560)return {z:0,material:"court"};
        return {z:4,material:noise(u/49,v/53)>.75?"gravel":"yard"};
      }
      if (u<50) return {z:0,material:Math.abs(v)<31?"apron":wall<65?"court":"yard"};
      return {z:0,material:stones(u,v)};
    }
    return {base:"land",color:palette.cobble,floorColor:palette.cobble,colors:palette,walkableMaterials:allowed,
      sample,wallRun,shortWall,wallDistance,
      isWater(){return false;},
      elevation(u,v){return sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z;},
      features:[{shape:"area",material:"cobble",level:0,points:[[30,-219],[977,-219],[977,219],[30,219]].map(([u,v])=>{
        const a=heading*Math.PI/180;return [-(u-500)*Math.sin(a)-v*Math.cos(a),(u-500)*Math.cos(a)-v*Math.sin(a)];
      })}],
      build(renderer,camera) {
        const half=360,width=half*2+1,area=width*width,origin=12;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const indices={},names=[],shades=[.78,.89,.96,1,1.04,1.10,1.18];
        for(const [name,hex] of Object.entries(palette)) {
          const rgb=parseInt(hex.slice(1),16),channels=[rgb>>16,rgb>>8&255,rgb&255];
          const first=indices[name]=grid.ramp(...shades.map(s=>channels.reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*s)),0)));
          shades.forEach((_,i)=>{names[first+i]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),faces=new Uint8Array(area);
        let highest=origin;
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const u=500+(row-half)*cell,v=(half-col)*cell,i=row*width+col,{z,material}=sample(u,v);
          heights[i]=origin+Math.round(z/cell); highest=Math.max(highest,heights[i]);
          const light=clamp(Math.round((hash(row,col)-.5)*.65+(noise(u/57,v/49)-.5)*.85),-1,1);
          tops[i]=indices[material]+3+light; faces[i]=indices.step+2;
        }
        const rendererSurface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(rendererSurface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        baked.materialAt=(u,v)=>{
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        };
        return baked;
      },
    };
  }

  function scenery() {
    const assets=[],props=[];
    function add(label,m,radius,height,unit=1,shadow=true) {assets.push({label,parts:m.parts,bounds:{radius,height},unit,shadow});}
    function place(label,u,v,size=1,angle=heading){props.push({label,u,v,size,angle});}
    // Continuous merlons and alternating arrow slits follow the wall's short returns.
    function wall(run,label) {
      const unit=3.6,u=(run[0].u+run.at(-1).u)/2,v=(run[0].v+run.at(-1).v)/2,m=createModel(unit,u,v),{box,rod}=m;
      for(let j=1;j<run.length;j++) {
        const a=run[j-1],b=run[j],len=Math.hypot(b.u-a.u,b.v-a.v),n=Math.ceil(len/6);
        for(let i=0;i<=n;i++) {
          const x=a.u+(b.u-a.u)*i/n,y=a.v+(b.v-a.v)*i/n;
          box(x-6,x+6,y-5,y+5,0,26,"brick");
          box(x-6.5,x+6.5,y-5.5,y+5.5,0,3,"darkBrick");
          box(x-6.4,x+6.4,y-5.4,y+5.4,24,27,"darkBrick");
          if(i%5===0)box(x+5,x+7,y-1.7,y+1.7,11,20,"darkBrick");
          if(i%3===0) {
            box(x-5.5,x+5.5,y-4.2,y+4.2,26,31,"brick");
            for(const dir of [-1,1]) box(x-5.5,x+5.5,y+dir*3-2,y+dir*3+2,30,34,"lightBrick");
          }
        }
      }
      add(label,m,Math.ceil(Math.max(...run.map(p=>Math.max(Math.abs(p.u-u),Math.abs(p.v-v))))/unit)+4,13,unit,false);
      place(label,u,v,unit);
    }
    wall(wallRun,"kremlin-eastern-wall"); wall(shortWall,"kremlin-southern-return");
    {
      const m=createModel(1.4),{box}=m;
      box(-14,14,-14,14,0,35,"brick");
      for(const v of [-7,7]) {box(13,15,v-2.1,v+2.1,16,27,"darkBrick");box(-7,7,13,15,20,24,"darkBrick");}
      box(-16,16,-16,16,33,37,"lightBrick");
      for(const v of [-12,0,12]) {box(12,16,v-3,v+3,37,42,"brick");box(-16,-12,v-3,v+3,37,42,"brick");}
      box(-11,11,-11,11,37,43,"brick");
      towerRoof(m,0,0,43,13,17,"greenDark");
      m.rod([0,0,58],[0,0,64],.95,"gold");
      add("kremlin-low-tower",m,15,49,1.4);
      place("kremlin-low-tower",23,173,1.4); place("kremlin-low-tower",280,465,1.3);
    }

    // The central pavilion, long arcades and vaulted side pavilions share one roof and plinth.
    {
      const unit=4,m=createModel(unit),{box,oval}=m,depth=39,total=gumBay*gumBays/2;
      box(-depth,depth,-total,total,0,6,"stone");
      box(-depth+3,depth-3,-total,total,6,58,"sand");
      for(let section=0;section<gumBays;section++) {
        const v=-total+(section+.5)*gumBay,center=section===3,end=section===0||section===6;
        const cap=center?67:end?64:58;
        box(-depth,depth,v-gumBay/2,v+gumBay/2,52,cap,"sand");
        for(const side of [-1,1]) {
          const face=side*(depth-2),u0=face-2.5,u1=face+2.5;
          for(const w of [-26,-8,8,26]) {
            const centerV=v+w;
            box(u0,u1,centerV-7,centerV+7,9,30,"cream");
            oval(face+side*2,centerV,22,2.1,6,7,"cream");
            box(face+side*3-1.8,face+side*3+1.8,centerV-4.5,centerV+4.5,8,22,"glass");
            oval(face+side*4,centerV,22,1.4,4.5,5,"glass");
            for(const z of [36,47]) {
              box(u0,u1,centerV-5.3,centerV+5.3,z-2,z+7,"cream");
              box(face+side*3-1.8,face+side*3+1.8,centerV-3.2,centerV+3.2,z,z+5.4,"glass");
            }
          }
          for(const z of [5,30,43,55]) box(u0-1,u1+1,v-gumBay/2,v+gumBay/2,z,z+2.3,"cream");
          for(const w of [-35,0,35]) box(u0,u1,v+w-2,v+w+2,7,56,"cream");
        }
        const rise=center?17:end?14:11;
        for(let i=0;i<6;i++) {
          const d=depth+3-(depth-13)*i/6;
          box(-d,d,v-gumBay/2,v+gumBay/2,cap+i*rise/6,cap+(i+1.1)*rise/6,i%3===2?"slateDark":"slate");
        }
        if(center||end) {
          const roof=cap+rise;
          for(const w of [-29,29]) {
            box(-20,20,v+w-8,v+w+8,roof-1,roof+8,"sand");
            towerRoof(m,0,v+w,roof+7,9,8,"slateDark");
          }
        }
        if(center) for(const side of [-1,1]) {
          const x=side*39;
          for(let i=0;i<6;i++) box(x-3,x+3,v-20+i*2.8,v+20-i*2.8,cap+i*2,cap+(i+1.1)*2,"cream");
          oval(x+side*3,v,cap+4,2,5.5,5.5,"glass");
        }
      }
      for(const v of [-total,total]) for(const x of [-20,0,20]) for(const z of [15,35,47]) {
        box(x-6,x+6,v-2,v+2,z-3,z+8,"cream"); box(x-3.5,x+3.5,v-3,v+3,z,z+6,"glass");
      }
      add("gum-upper-trading-rows",m,70,29,unit,false); place("gum-upper-trading-rows",gumU,gumCenterV,unit);
    }

    // The State Historical Museum's Russian Revival façade, paired pointed corner towers, and raised plinth.
    {
      const m=createModel(3),{box,oval}=m;
      box(-40,40,-78,78,0,5,"stone"); box(-37,37,-74,74,5,57,"brick");
      box(-40,40,-77,77,54,60,"lightBrick");
      for(let v=-60;v<=60;v+=20) for (const side of [-1,1]) {
        const x=side*36;
        for(const z of [11,30,44]) {
          box(x-2.5,x+2.5,v-6,v+6,z-2,z+12,"lightBrick");
          box(x-3.2,x+3.2,v-3.2,v+3.2,z,z+8,"door");
          oval(x+side*3,v,z+8,1.8,3.4,3.7,"door");
        }
      }
      for(const v of [-50,50]) for(const x of [-28,28]) {
        box(x-13,x+13,v-13,v+13,5,66,"darkBrick");
        box(x-14,x+14,v-14,v+14,63,68,"lightBrick");
        box(x-9,x+9,v-9,v+9,68,76,"brick");
        for(const w of [-1,1])box(x-8,x+8,v+w*8-1,v+w*8+1,69,74,"white");
        towerRoof(m,x,v,76,11,24,"greenDark");
        m.rod([x,v,100],[x,v,104],1.1,"gold");
      }
      for(let i=0;i<7;i++) {
        const w=39-i*4.6;
        box(-w,w,-36,36,59+i*2.4,62+i*2.4,"greenDark");
      }
      for(const side of [-1,1]) {
        const x=side*40;
        for(let i=0;i<7;i++) box(x-3,x+3,-22+i*3,22-i*3,59+i*2.8,62+i*2.8,"brick");
        oval(x+side*3,0,68,2.4,6,6,"white"); oval(x+side*5,0,68,1.5,3.2,3.2,"door");
      }
      add("state-historical-museum",m,29,38,3); place("state-historical-museum",museumSite.u,museumSite.v,2.8,heading+90);
    }
    {
      const m=createModel(1.8),{box,oval,rod}=m;
      for(let v=-35;v<35;v+=2) {
        const x=v+1,d=Math.min(Math.abs(x-15),Math.abs(x+15));
        box(-14,14,v,v+2.1,archTop(d,8.5,11,6),28,"brick");
        const outer=archTop(d,11,12,8),inner=archTop(d,8.5,11,6);
        if(outer>inner)box(13,16,v,v+2.1,inner,outer,"white");
      }
      box(-16,16,-36,36,26,30,"white");
      for(const v of [-15,15]) {
        box(-10,10,v-10,v+10,30,43,"brick");
        box(-11,11,v-11,v+11,41,44,"white");
        for(const x of [-5,5]) box(x-1.5,x+1.5,v+9,v+11,33,41,"door");
        towerRoof(m,0,v,44,12,15,"green"); oval(0,v,61,3,3,4,"gold"); rod([0,v,64],[0,v,69],.9,"gold");
      }
      add("resurrection-gate",m,24,42,1.8);place("resurrection-gate",resurrectionSite.u,resurrectionSite.v,1.8,heading+90);
    }

    // Saint Basil's compact ensemble combines six colored onion roofs around the central tented church.
    {
      const m=createModel(2.6),{box,rod,taper}=m;
      box(-43,43,-42,42,0,5,"stone"); box(-34,34,-35,35,5,17,"brick");
      box(-26,26,-26,26,17,26,"lightBrick");
      const chapels=[[-25,-13,46,"blue"],[-23,23,39,"green"],[5,30,32,"crimson"],[27,13,40,"teal"],[24,-24,35,"ochre"],[-4,-31,45,"greenDark"]];
      for(const [u,v,h,color] of chapels) {
        box(u-9,u+9,v-9,v+9,12,h,"brick");
        for(const side of [-1,1]) {
          box(u+side*8-1,u+side*8+1,v-4,v+4,23,h-3,"white");
          box(u+side*9-1,u+side*9+1,v-1.9,v+1.9,25,h-5,"door");
          box(u-4,u+4,v+side*8-1,v+side*8+1,23,h-3,"white");
        }
        box(u-11,u+11,v-11,v+11,h-1,h+3,"white");
        const rings=[[0,5],[.18,9],[.32,12],[.49,12.7],[.66,9],[.82,5],[.94,2],[1,1.4]],rise=23;
        for(let i=1;i<rings.length;i++) {
          const [at,r]=rings[i-1],[end,next]=rings[i];
          taper(u,v,h+3+at*rise,(end-at)*rise,r,next,i===3?"white":color);
        }
        for(let k=0;k<6;k++) {
          const a=k*Math.PI/3;
          rod([u+10.8*Math.cos(a),v+10.8*Math.sin(a),h+12],[u+8*Math.cos(a+.23),v+8*Math.sin(a+.23),h+20],1.25,color==="crimson"?"white":color);
        }
        rod([u,v,h+25],[u,v,h+31],1,"gold");rod([u,v-2.3,h+29],[u,v+2.3,h+29],.8,"gold");
      }
      box(-11,11,-11,11,24,58,"brick");
      for(const v of [-8,8]) {box(10,12,v-2,v+2,32,55,"white");box(-1,1,v-3,v+3,42,55,"white");}
      box(-13,13,-13,13,55,59,"white");
      towerRoof(m,0,0,59,13,26,"crimson");
      for(const x of [-1,1]) for(const y of [-1,1]) rod([x*12,y*12,59],[0,0,84],1.1,"white");
      taper(0,0,85,7,4,1,"gold"); rod([0,0,91],[0,0,97],1,"gold"); rod([0,-3,94],[0,3,94],1,"gold");
      add("saint-basils-cathedral",m,22,40,2.6);
      // 正面のローカル +u を広場からの参道側（+v）へ向ける。
      place("saint-basils-cathedral",basilSite.u,basilSite.v,2.6,heading+90);
    }

    // Adjoining masonry blocks continue the surrounding streets toward Kitay-gorod.
    for(const [index,h,trim,roof] of [[0,45,"sand","slate"],[1,52,"rose","slateDark"],[2,40,"cream","greenDark"]]) {
      const unit=2.2,m=createModel(unit),{box,oval}=m;
      box(-26,26,-38,38,0,4,"stone");box(-24,24,-37,37,4,h,trim);
      for(const side of [-1,1]) for(const v of [-27,-9,9,27]) for(const z of [10,24,36]) {
        if(z>h-9)continue;
        const x=side*24;
        box(x-2,x+2,v-4.5,v+4.5,z-2,z+9,"cream");box(x-3,x+3,v-2.5,v+2.5,z,z+7,"glass");
        if(z===10) oval(x+side*2,v,z+5,2,2.9,3,"glass");
      }
      box(-27,27,-39,39,h-3,h,"cream");
      for(let i=0;i<6;i++){const w=27-i*3.8;box(-w,w,-39,39,h+i*1.7,h+(i+1.1)*1.7,roof);}
      add(`kitay-block-${index}`,m,21,31,unit);
    }
    for(const [u,v,type] of kitaySites)
      place(`kitay-block-${type}`,u,v,2.2,heading+90);
    {
      const m=createModel(2.4),{box}=m;
      box(-24,24,-58,58,0,5,"stone");box(-22,22,-57,57,5,42,"sand");
      for(const v of [-43,-26,-9,9,26,43])for(const side of [-1,1]) {
        const u=side*22;
        for(const z of [11,26]) {
          box(u-2,u+2,v-5,v+5,z-2,z+11,"cream");box(u-3,u+3,v-2.6,v+2.6,z,z+7,"glass");
        }
      }
      box(-24,24,-58,58,39,43,"cream");
      for(let i=0;i<7;i++)box(-25+i*3,25-i*3,-58+i,58-i,43+i*2,45+i*2,"green");
      add("kremlin-senate-wing",m,27,27,2.4);
      for(const [u,v,angle] of senateSites)place("kremlin-senate-wing",u,v,2.4,heading+angle);
    }

    // Small iron lanterns stand on the granite edges of the open square.
    {
      const m=createModel(),{box,rod,oval}=m;
      box(-2,2,-2,2,0,2,"stone");rod([0,0,1],[0,0,17],1.1,"iron");
      box(-2.3,2.3,-2.3,2.3,15,20,"cream");box(-3,3,-3,3,20,21.5,"iron");oval(0,0,22,1.1,1.1,1.4,"iron");
      add("granite-walk-lantern",m,6,27);
      for(const u of [165,303,434,534,645,759,864])place("granite-walk-lantern",u,squareWalkEdge(u)+70,1.05);
      for(const u of [479,565,739,908])place("granite-walk-lantern",u,basilStreet(u)+29,1.05);
    }
    return {assets,props};
  }

  function createFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum","moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const names=new Map(Object.keys(colors).map((name,i)=>[name,slots[i]])),pixelColors=[0];
    for(const ramp of Object.values(colors))for(const hex of ramp) {
      const rgb=parseInt(hex.slice(1),16);pixelColors.push((0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0);
    }
    const paint=parts=>parts.map(part=>part.replace(/\S+$/,name=>names.get(name)??name));
    const models=new Map(assets.map(asset=>[asset.label,{...asset,parts:paint(asset.parts),frames:new Map()}]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label);if(!item)return fallback(label,angle,size,stretch);
      const resolution=Math.max(.125,Math.min(2,Math.round(size/1.35*8)/8)),key=`${angle}/${resolution}/${stretch}`;
      if(!item.frames.has(key)) {
        const bounds={radius:Math.ceil(item.bounds.radius*resolution*Math.max(1,stretch))+2,height:Math.ceil(item.bounds.height*resolution)+2};
        const volume=renderer.sculpt(item.parts.join(";"),resolution,stretch,bounds),canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors},angle,{depth:true});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        if(!item.shadow)for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255)pixels[i]=0;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,pixelColors,models};
  }

  function fortStamp(renderer,camera,fort,paint,pixelColors) {
    const a=camera.heading*Math.PI/180,du=fort.u-sill,side=-du*Math.sin(a),depth=du*Math.cos(a)*camera.pitch;
    const volume=renderer.sculpt(paint(fort.parts).join(";"),1,1,fort.bounds),canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  const fort=spasskaya(),terrain=terrainDefinition();
  registerRegionalField({country:"eu",id:45,key:"russia",place:"ロシア",
    name:"モスクワの赤の広場", site:"モスクワ・クレムリン東壁と赤の広場", landmark:"スパスカヤ塔の赤の広場側の門",
    description:"1491年に建てられたスパスカヤ塔はクレムリン東壁の通行門で、赤の広場に面する大時計と尖塔で知られる。広場を囲む北東側には長い商業施設グム、北西端には国立歴史博物館と復活門、南東端には色とりどりの玉ねぎ形ドームを持つ聖ワシリイ大聖堂が建つ。現地は広場の長軸に沿って建物が並ぶが、戦場では門から正面へ伸びる進軍方向に合わせて広場を横に広げ、城壁と街区の各距離、聖堂へ続くヴァシリエフスキー坂の高低差を縮約している。",
    sources:[
      ["UNESCO世界遺産・クレムリンと赤の広場","https://whc.unesco.org/en/list/0545/"],
      ["クレムリン博物館・建築配置図","https://kreml.ru/ru/museums/arxitekturnyi-ansambl-moskovskogo-kremlia/karta-kremlia"],
      ["クレムリン博物館・城壁の塔の写真","https://kreml.ru/ru/photo-gallery/basni-kremlia"],
      ["モスクワ市公式刊行物・スパスカヤ塔の時計","https://www.mos.ru/upload/documents/oiv/capital-ideas_7.pdf#page=69"],
      ["スパスカヤ塔の正面写真・Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Spasskaya_Tower_Moscow.jpg"],
      ["国立歴史博物館と聖ワシリイ大聖堂の公式見学案内","https://shm.ru/upload/plan/GIM_Plan_400x210_eng.pdf#page=2"],
      ["国立歴史博物館・聖ワシリイ大聖堂の建築とドーム","https://shm.ru/arkhitektura-i-zhivopis-pokrovskogo-sobora/"],
      ["GUM公式案内・上部商業列の沿革","https://gumrussia.com/history/"],
      ["GUM公式誌・広場のファサードの写真","https://gumrussia.com/upload/iblock/386/38600244e58be855c1496ee87691c566.pdf#page=39"],
      ["赤の広場の建築配置・Red Square","https://en.wikipedia.org/wiki/Red_Square"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const {camera}=art,ground=terrain.build(renderer,camera),{assets,props}=scenery();
      const {frame,paint,pixelColors,models}=createFrames(renderer,sceneryFrame,assets);
      const scene=createFieldScenery(ground,frame,terrain.color,camera.pitch);
      for(const item of models.values())model(item.label,item.parts,heading,false);
      for(const {label,u,v,size,angle} of props)scene.place(label,u,v,size,angle);
      return {...scene,terrain:ground,name:this.name,description:this.description,drawEnemyFort:fortStamp(renderer,camera,fort,paint,pixelColors)};
    },
  });
})();
