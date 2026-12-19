"use strict";

(() => {
  const heading=309;
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(x,y,z,a,b,c,r,material)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;

  function franceGuardhouse({box,rod,oval}) {
    const scale=1.65,origin=8,sill=76,bounds={radius:86,height:55};
    const colors={
      ash:["#8f8879","#af9f83","#c5b69c"],
      iv:["#a29783","#c8b89c","#ded2b9"],
      foam:["#aa9b84","#d1c2a6","#e5d8bb"],
      tan:["#9b8a75","#b5a68e","#d1bda0"],
      slate:["#594a49","#77594e","#917368"],
      clay:["#69514a","#925e4c","#ac7a63"],
      berry:["#6d544d","#936451","#aa7d66"],
      steel:["#615d56","#7a7868","#a19e87"],
      ink:["#302b27","#46403a","#686054"],
      deep:["#242726","#33352f","#514a3d"],
      wood:["#6f6555","#92846f","#b9a786"],
    };
    const parts=[];
    const n=value=>Number(value.toFixed(3));
    const local=(u,v,z)=>[-v/scale,(u-origin)/scale,z/scale];
    const step=scale;

    function block(u0,u1,v0,v1,z0,z1,material,round=0) {
      const center=local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2);
      const size=[(v1-v0)/2/scale,(u1-u0)/2/scale,(z1-z0)/2/scale];
      parts.push(box(...[...center,...size].map(n),material,n(round/scale)));
    }
    function bar(a,b,r,material) {
      parts.push(rod(...local(...a).map(n),...local(...b).map(n),n(r/scale),material));
    }
    function disc(center,rx,ry,rz,material) {
      parts.push(oval(...local(...center).map(n),...[rx,ry,rz].map(r=>n(r/scale)),material));
    }

    function hip(slab,u0,u1,v0,v1,eaves,rise,material,upper=.53) {
      const half=(u1-u0)/2,end=Math.min(half*.86,(v1-v0)*.31);
      for(let z=0;z<=rise;z+=step) {
        const height=z/rise;
        const pitch=height<upper ? height*.80 : upper*.8+(height-upper)*(1-upper*.8)/(1-upper);
        slab(u0+half*pitch*.90,u1-half*pitch*.90,v0+end*pitch,v1-end*pitch,
          eaves+z,eaves+z+step,Math.round(z/step)%5===2 ? "berry" : material);
      }
      slab(u0+.8,u1-.8,v0+.5,v1-.5,eaves-.9,eaves+.45,"slate");
    }

    function sash(slab,u,v,z,w,h) {
      slab(u-.65,u+1.46,v-w/2-1.25,v+w/2+1.25,z-.65,z+h+1.2,"foam");
      slab(u+.14,u+2.05,v-w/2,v+w/2,z,z+h,"steel");
      slab(u+.45,u+2.72,v-.92,v+.92,z,z+h,"iv");
      slab(u+.50,u+2.74,v-w/2,v+w/2,z+h*.53-.74,z+h*.53+.74,"iv");
      slab(u-.75,u+2.65,v-w/2-1.55,v+w/2+1.55,z-1.32,z+.02,"tan");
    }

    function dormer(slab,side,u,v,z,w,h) {
      const left=v-w/2,right=v+w/2;
      slab(u-7.1,u+.35,left,right,z,z+h+2.2,"ash");
      const front=side>0?u:u-7;
      sash(slab,front,v,z+1.1,w*.57,h*.83);
      for(let dz=0;dz<=3.7;dz+=step) {
        const inset=dz*.72;
        slab(u-8,u+1.8,left-1.3+inset,right+1.3-inset,z+h+1.8+dz,z+h+3.46+dz,"clay");
      }
    }

    function ashlar(slab,u,v0,v1,z0,z1) {
      for(let row=0,z=z0;z<z1;row++,z+=5) {
        for(let col=0,v=v0-(row%2)*5.45;v<v1;col++,v+=11) {
          const a=Math.max(v0,v),b=Math.min(v1,v+10.25);
          if(b-a<.55) continue;
          const color=(row*7+col*11)%13;
          slab(u-1.6,u+.65,a,b,z,Math.min(z+3.85,z1),color<3?"ash":color<9?"iv":"tan");
        }
      }
    }

    // 西と東の翼はそれぞれ中庭の弧に沿う。
    for(const side of [-1,1]) {
      const angle=-side*.115,c=Math.cos(angle),s=Math.sin(angle);
      function rotated(u0,u1,v0,v1,z0,z1,material) {
        const corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>[21+u*c-v*s,side*86+u*s+v*c]);
        const low=Math.min(...corners.map(([u])=>u)),high=Math.max(...corners.map(([u])=>u));
        for(let y=Math.ceil((low-origin)/scale);y<=Math.floor((high-origin)/scale);y++) {
          const u=origin+y*scale;
          const across=corners.flatMap(([a,v],i)=>{
            const [b,w]=corners[(i+1)%corners.length];
            if(u<Math.min(a,b)||u>Math.max(a,b)) return [];
            return a===b?[v,w]:[v+(w-v)*(u-a)/(b-a)];
          });
          if(across.length) block(u,u,Math.min(...across),Math.max(...across),z0,z1,material);
        }
      }
      rotated(-41.7,37.7,-47.3,47.3,0,23.4,"iv");
      rotated(-41,38.9,-47.4,47.4,0,2.9,"ash");
      hip(rotated,-43.4,39.8,-48.7,48.7,24,22,"clay");
      ashlar(rotated,38.5,-47,47,3.4,22);
      for(const v of [-31,-10,10,32]) sash(rotated,38.7,v,3.6,5.3,12.6);
      for(const v of [-26,0,25]) dormer(rotated,1,29.6,v,29.7,8.4,7.3);
      for(const v of [-43,42]) {
        for(let i=0;i<5;i++) {
          rotated(37.7,40.2,v-2.6,v+2.6,i*4.4,i*4.4+3.55,i%2?"foam":"tan");
        }
      }
    }

    block(-23.5,19.8,-37.6,37.6,0,39.8,"iv");
    block(-21.8,20.1,-38.4,38.4,0,3.8,"ash");
    hip(block,-26.3,66.4,-38.5,38.5,40.2,35,"clay");
    for(const v of [-24.8,24.8]) dormer(block,1,53.3,v,52.6,9.7,8.8);
    for(const z of [7,14,21,28,35]) {
      bar([-20,37.8,z],[63,37.8,z],.75,"ash");
      for(const u of [-14,1,20,41,56]) block(u-1.8,u+1.8,37.3,39.15,z+.6,z+2.3,"tan");
    }
    for(const u of [-5,14,35]) {
      block(u-3.5,u+3.5,37.15,39.25,15,29.3,"foam");
      block(u-2.4,u+2.4,38.15,40.0,16.0,28.4,"steel");
      block(u-.76,u+.76,39.0,40.6,16,28.8,"iv");
    }

    const front=73.45,half=16.5,shoulder=17.6,archHeight=12.3;
    const arch=z=>z<shoulder ? half : half*Math.sqrt(Math.max(0,1-((z-shoulder)/archHeight)**2));
    for(let z=0;z<34;z+=step) {
      const opening=arch(z);
      for(const side of [-1,1]) {
        const [a,b]=side<0?[-37,-opening]:[opening,37];
        block(19.2,front,a,b,z-.42,z+.53,z%5.5<1.6?"ash":"iv");
      }
      if(opening>0) block(47.0,59.3,-opening-.3,opening+.3,z-.42,z+.50,z<3.3?"wood":"deep");
    }
    block(19.2,front,-37.3,37.3,33.4,42.8,"iv");
    ashlar(block,front-.65,-37,-half,3.7,31.4);
    ashlar(block,front-.65,half,37,3.7,31.4);
    ashlar(block,front-.65,-36.5,36.5,32.7,40.8);

    for(let i=0;i<11;i++) {
      const a=(i+.14)*Math.PI/11,b=(i+.86)*Math.PI/11;
      const center=(a+b)/2,r=i===5?5.3:3.85;
      const edge=[front+(i===5?1.05:.46),-half*Math.cos(center),shoulder+archHeight*Math.sin(center)];
      const tip=[edge[0],-(half+r)*Math.cos(center),shoulder+(archHeight+r)*Math.sin(center)];
      bar(edge,tip,1.39,i===5?"foam":i%3?"iv":"tan");
      bar([72.1,-(half-.25)*Math.cos(a),shoulder+(archHeight-.2)*Math.sin(a)],
        [72.1,-(half-.25)*Math.cos(b),shoulder+(archHeight-.2)*Math.sin(b)],.89,"ash");
    }

    for(const v of [-27.2,27.2]) {
      sash(block,front-.55,v,3.9,4.8,11.3);
      sash(block,front-.55,v,23.7,4.8,11.0);
    }
    block(69,74.4,-38,38,41.0,43.0,"foam");
    for(let z=0;z<15.3;z+=step) {
      const v=37.2*(1-z/16.1);
      block(64.4,74.1,-v,v,42.6+z,42.6+z+step,"iv");
    }
    bar([74,-38,42.2],[74,0,59.1],1.4,"foam");
    bar([74,0,59.1],[74,38,42.2],1.4,"foam");
    bar([73.8,-38.6,42.2],[73.8,38.6,42.2],1.23,"tan");
    disc([73.8,0,49.7],4.6,.9,4.5,"foam");
    disc([74.5,0,49.7],2.65,.74,2.55,"deep");

    // 鉄格子を通路の左右に開き、踏面の先は明るい砂利へ続く。
    block(50,63.5,-15.4,15.4,0,.68,"wood");
    block(63.2,68.6,-15.4,15.4,0,.68,"foam");
    for(const side of [-1,1]) {
      const v=u=>side*(12.0+(u-58)*.28);
      for(let u=58;u<=70.1;u+=3.3) {
        bar([u,v(u),0],[u,v(u),16.8],.96,"ink");
      }
      for(const z of [2.4,11.9,16.4]) bar([57.7,v(57.7),z],[70.3,v(70.3),z],.92,"ink");
    }

    // 外の列柱玄関は中庭に対して背面にある。
    block(-61,-22,-35.4,35.4,25.1,29.6,"ash");
    block(-62,-21.5,-37,37,28.8,31.5,"iv");
    for(const [u,v] of [...[-30,-18,-6,6,18,30].map(v=>[-57.4,v]),[-42,-30],[-42,30]]) {
      for(let z=0;z<25;z+=step) {
        const r=2.96-.52*z/25;
        disc([u,v,z+.55],r,r,1.15,"iv");
      }
      block(u-3.15,u+3.15,v-3.15,v+3.15,22.8,25.1,"foam");
    }
    return {parts,colors,scale,origin,sill,bounds};
  }

  function franceTerrain() {
    const cell=3.5, center=1100, heading=309, radians=heading*Math.PI/180;
    const sin=Math.sin(radians),cos=Math.cos(radians);
    const clamp=t=>Math.max(0,Math.min(1,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const mod=(x,n)=>((x%n)+n)%n;
    const colors={
      grass:'#9ba76f', lawnWest:'#919f68', grassEdge:'#9ba16f',
      orchard:'#879563', meadow:'#a6a372', meadowShade:'#91986a', grassStrip:'#9ba478',
      field:'#a8a57c', cutField:'#b0aa7d', hedgerow:'#89916a',
      gravel:'#ded2b1', gravelWorn:'#d2c6a6', gravelEdge:'#c6b697',
      sill:'#e9ddc1', ring:'#ded3b5', ringEdge:'#c8bda0', verge:'#b3a787',
      limestone:'#d8cdb0', limestoneJoint:'#beb396', backCourt:'#d0c8ad',
      outerWalk:'#c9bb99', link:'#d5c4a1', yardWalk:'#bfb797',
      street:'#7e8478', streetPatch:'#888e80', streetEdge:'#b6ae98', streetLine:'#d5c9aa',
      bedSoil:'#9b875f', bedStone:'#c2b38d', carrots:'#788554', herbs:'#8d9861',
      grassBed:'#a59969', russet:'#a99567', humus:'#8e805c', plotGrit:'#b5a384',
      northGrass:'#98a36c', northGold:'#a7a876', northFlower:'#898f65', northBed:'#9a8a64',
      northPath:'#dacaab', northEdge:'#c4b896', wallStone:'#8b8170', wallCap:'#b1a28a',
    };
    const walkableMaterials=[
      'ground','grass','lawnWest','grassEdge','meadow','meadowShade','grassStrip','gravel','gravelWorn',
      'gravelEdge','sill','ring','ringEdge','verge','limestone','limestoneJoint','backCourt','outerWalk',
      'link','yardWalk','street','streetPatch','streetEdge','streetLine','northPath','northEdge',
    ];
    const walkable=new Set(walkableMaterials);
    const mown=new Set(['grass','lawnWest','grassStrip','northGrass','northGold']);
    const oldRing={length:1012,width:510},walkRing={length:1317,width:735},wallRing={length:1348,width:758};
    const northOrigin=1250,northLength=403,northWidth=611;
    const street=[
      [-186,-890,0],[-181,-430,0],[-192,0,0],[-183,450,0],[-194,928,0],
    ];
    const exitPath=[
      [160,186],[126,196],[76,205],[22,208],[-49,217],[-117,242],[-175,258],
    ];
    const lobbyPath=[[-210,0],[-131,0],[-40,0]];
    const backPaths=[
      [[1061,-467],[1160,-470],[1293,-470],[1384,-384]],
      [[1061,456],[1160,456],[1293,456],[1384,374]],
      [[1149,-72],[1196,-71],[1249,-64]],
      [[1149,73],[1196,71],[1249,64]],
    ];

    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v);
      const fade=t=>t*t*(3-2*t);
      const s=fade(u-a),t=fade(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    function ellipse(x,v,{length,width}) {
      const a=x/length,b=v/width;
      const gradient=Math.hypot(a/length,b/width);
      return gradient===0?-length:(a*a+b*b-1)/(2*gradient);
    }
    function arc(angle,length,width) {
      return [center-length*Math.cos(angle),width*Math.sin(angle)];
    }
    function roadAt(v) {
      let i=1;
      while(i<street.length-1&&v>street[i][1])i++;
      const [a,b]=street[i-1],[c,d]=street[i];
      return mix(a,c,clamp((v-b)/(d-b)));
    }

    function path(points,padding=67) {
      const [x0,y0]=points[0];
      let loU=x0,hiU=x0,loV=y0,hiV=y0;
      const segments=points.slice(1).map(([u,v],i)=>{
        const [a,b]=points[i],du=u-a,dv=v-b;
        loU=Math.min(loU,u);hiU=Math.max(hiU,u);loV=Math.min(loV,v);hiV=Math.max(hiV,v);
        return {u:a,v:b,du,dv,len:du*du+dv*dv};
      });
      return (u,v)=>{
        if(u<loU-padding||u>hiU+padding||v<loV-padding||v>hiV+padding)return Infinity;
        let nearest=padding*padding;
        for(const s of segments) {
          const a=u-s.u,b=v-s.v,t=clamp((a*s.du+b*s.dv)/s.len);
          nearest=Math.min(nearest,(a-s.du*t)**2+(b-s.dv*t)**2);
        }
        return Math.sqrt(nearest);
      };
    }

    function frame(u,v) {
      const angle=Math.atan2(-v,center-u);
      return {u,v,c:Math.cos(angle),s:Math.sin(angle)};
    }
    function relative(u,v,p) {
      const a=u-p.u,b=v-p.v;
      return [a*p.c+b*p.s,b*p.c-a*p.s];
    }

    const exit=path(exitPath,28),exteriorEntry=path(lobbyPath,36);
    const behind=backPaths.map(points=>path(points,29));
    const gardenLinks=[],gardenPlots=[],pavilions=[];
    for(const side of [-1,1]) {
      for(let i=0;i<6;i++) {
        const a=side*(.41+i*.166);
        gardenLinks.push(path([arc(a,1031,526),arc(a,1156,629),arc(a,1317,735)],17));
        gardenPlots.push({type:i,...frame(...arc(side*(.43+i*.16),1236,690))});
      }
      for(const [u,v,depth,width] of [
        [side>0?252:298,side*(side>0?374:359),66,163],
        [580,side*510,72,179],
        [988,side*526,39,53],
      ])pavilions.push({depth,width,...frame(u,v)});
    }
    const northRing={length:northLength,width:northWidth};
    const northSpokes=Array.from({length:11},(_,i)=>{
      const a=(i-5)*Math.PI/12;
      return path([[northOrigin,0],[northOrigin+northLength*Math.cos(a),northWidth*Math.sin(a)]],15);
    });

    function distanceTo(paths,u,v) {
      let distance=Infinity;
      for(const at of paths)distance=Math.min(distance,at(u,v));
      return distance;
    }
    function frontage(u,v,ringDistance) {
      for(const p of pavilions) {
        if(Math.abs(u-p.u)>149||Math.abs(v-p.v)>127)continue;
        const [x,y]=relative(u,v,p),a=p.depth*.5,b=p.width*.5;
        if(x>=-a-8&&x<=p.depth*.58+8&&Math.abs(y)<=b+7)return 'limestone';
        if(ringDistance< -13.6)continue;
        if(x>=a&&x<=a+37&&Math.abs(y)<=b+8)return 'ring';
        if(x>=a&&x<=a+112&&Math.abs(y)<20)return 'link';
      }
      return null;
    }
    function garden(u,v,broad) {
      for(const p of gardenPlots) {
        if(Math.abs(u-p.u)>61||Math.abs(v-p.v)>57)continue;
        const [x,y]=relative(u,v,p);
        if(x< -43||x>25||y< -37||y>35)continue;
        if(x< -39||x>21||y< -33||y>31)return 'bedStone';
        if(p.type===2) {
          if(Math.abs(y+2)<6||Math.abs(x+8)<6)return 'plotGrit';
          return broad>.51?'herbs':'grassBed';
        }
        if(p.type===5) {
          const radius=Math.hypot(x+9,y*.91);
          return radius>23&&radius<31?'plotGrit':radius<=23?'herbs':'humus';
        }
        if(p.type===4) {
          if(x>11||Math.abs(y+.21*x)<5)return 'plotGrit';
          return mod(y+1.2*x,14)<7?'herbs':'grassBed';
        }
        if(mod(y+34,11.2)<4.5||x>16)return p.type===0?'bedSoil':'humus';
        return ['carrots','herbs','grassBed','russet'][(p.type+Math.floor((y+35)/11))%4];
      }
      return null;
    }

    function northernGarden(u,v,broad) {
      if(u<northOrigin-10||Math.abs(v)>northWidth+20)return null;
      const d=ellipse(u-northOrigin,v,northRing);
      if(d>16)return null;
      const radius=Math.hypot(u-northOrigin,v);
      if(radius<77)return radius>69?'northEdge':'northPath';
      if(Math.abs(u-northOrigin)<9||Math.abs(d)<11.5)return 'northPath';
      if(Math.abs(d)<16)return 'northEdge';
      if(distanceTo(northSpokes,u,v)<5.6)return 'northPath';
      const r=Math.hypot((u-northOrigin)/northLength,v/northWidth);
      const theta=Math.atan2(v/northWidth,(u-northOrigin)/northLength);
      const sector=Math.floor((theta+Math.PI/2)/(Math.PI/12));
      if(Math.abs(r-.76)<.021)return 'outerWalk';
      if(r>.81)return broad>.50?'orchard':'northFlower';
      if(r>.21&&r<.72&&sector%5===2&&broad>.5)return 'northFlower';
      if(r>.72&&(sector===1||sector===5||sector===8))return 'northBed';
      return sector%3===0?'northGold':'northGrass';
    }

    function sample(u,v) {
      const broad=noise(u/99,v/104),fine=noise(u/41+12,v/47),grain=hash(Math.round(u/cell),Math.round(v/cell));
      const old=u<1120?ellipse(center-u,v,oldRing):Infinity;
      const wall=u<1100?ellipse(center-u,v,wallRing):Infinity;
      const outsidePath=u<1108?ellipse(center-u,v,walkRing):Infinity;
      const inHistoric=wall<6&&u<=1243||u>=1080&&u<=1243&&Math.abs(v)<604;
      const north=northernGarden(u,v,broad);
      const road=Math.abs(u-roadAt(v));
      const entry=exteriorEntry(u,v),leave=exit(u,v);
      const townPath=distanceTo(behind,u,v),gardenPath=distanceTo(gardenLinks,u,v);
      const lawn=u>=66&&u<1049&&old<=-12;
      let material=broad>.58?'meadow':fine<.37?'meadowShade':'field';
      let z=0;
      if(!inHistoric&&!north) {
        z=road<94?-3.5:wall<60?0:-7;
        if(Math.abs(v)>805&&fine>.48)material=mod(u+.37*v,119)<4?'hedgerow':'cutField';
      }
      if(inHistoric) {
        material=broad>.58?'grassEdge':fine<.38?'orchard':'grassStrip';
      }
      if(lawn)material=v<0?'lawnWest':'grass';
      const plot=garden(u,v,broad);
      if(plot&&old>33){material=plot;z=0;}
      if(gardenPath<7.7){material=gardenPath<5.2?'outerWalk':'verge';z=0;}
      if(Math.abs(outsidePath)<9.8&&Math.abs(v)>220) {material='outerWalk';z=0;}
      if(Math.abs(old)<19.1&&u>=84&&u<=1104) {
        material=Math.abs(old)>13.6?'ringEdge':'ring';
        z=0;
      }
      const landing=frontage(u,v,old);
      if(landing) {
        material=landing==='limestone'&&mod(u+.17*v,27)<3.6?'limestoneJoint':landing;
        z=0;
      }
      if(u>=1028&&u<=1185&&Math.abs(v)<=535) {
        z=0;
        material=u<1037?'ringEdge':u>1168?'backCourt':'limestone';
      }
      if(Math.hypot(u-1052,(v*.78))<56) {
        z=0;
        material='gravel';
      }
      if(u>=1180&&u<=1248&&Math.abs(v)<=604) {
        z=0;
        material=Math.abs(v)<54||Math.abs(v)>=542?'backCourt':
          u<1190||u>1228?'yardWalk':fine>.50?'grassStrip':'orchard';
      }
      if(north){material=north;z=0;}
      if(townPath<12.5){material=townPath<9?'backCourt':'verge';z=0;}
      const boilHouse=u>=1069&&u<=1179&&Math.abs(v)>=90&&Math.abs(v)<=314;
      const director=u>=1079&&u<=1205&&Math.abs(v)<=51;
      if(boilHouse||director){material=u>=1171?'backCourt':'limestone';z=0;}
      if(Math.abs(u-1242)<4.25&&Math.abs(v)>79&&Math.abs(v)<604&&townPath>15) {
        material='wallCap';
        z=3.5;
      }
      if(Math.abs(wall)<7.4&&Math.abs(v)>246&&u<1088&&road>29&&leave>14.7) {
        material=Math.abs(wall)<3.4?'wallCap':'wallStone';
        z=material==='wallCap'?7:3.5;
      }
      if(road<22.8) {
        material=road>18.4?'streetEdge':road<2.2&&mod(v+13,67)<19?'streetLine':
          broad>.67&&fine>.48?'streetPatch':'street';
        z=0;
      }
      if(entry<27&&u>-210) {
        material=entry>23.0?'gravelEdge':'gravelWorn';
        z=0;
      }
      if(leave<12.0) {
        material=leave>8.6?'gravelEdge':'link';
        z=0;
      }
      if(u>=-65&&u<=78&&Math.abs(v)<=139) {
        z=0;
        material=u>=50?'gravelWorn':material;
      }
      if(u>=66&&u<=1045&&Math.abs(v)<26) {
        z=0;
        material=Math.abs(v)>21.6?'gravelEdge':Math.abs(v+7)<2.8||grain>.92&&fine>.55?'gravelWorn':'gravel';
      }
      if(u>=72&&u<=80&&Math.abs(v)<=16.5){material='sill';z=0;}
      if(u>=48&&u<=953&&Math.abs(v)<=190.4) {
        z=0;
        if(!walkable.has(material))material=v>0?'grass':'lawnWest';
      }
      return {z,material};
    }

    const terrain={
      base:'land',color:colors.field,colors,walkableMaterials,sample,
      features:[{shape:'area',level:0,material:'grass',points:[[48,-192],[953,-192],[953,192],[48,192]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {
        return Math.round(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z/cell)*cell;
      },
      build(renderer,camera) {
        const origin=2,half=380,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const shades=[.77,.88,.95,1.0,1.048].map(t=>rgb.reduce((a,c)=>(a<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),sides=new Uint16Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),slot=palette[material];
          const grain=hash(r,c),warm=noise(u/77+1,v/81);
          const stripes=Math.cos((v+.034*u)*Math.PI/44);
          const light=mown.has(material)?2.96+(warm-.5)*.57+stripes*.30+(grain-.50)*.68:
            2.59+warm*.53+(grain-.36)*.85;
          tops[i]=slot+Math.round(light);
          sides[i]=material==='wallCap'||material==='wallStone'?palette.wallStone:slot+2;
          const h=heights[i]=origin+Math.round(z/cell);
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const base=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(r,c,i,h)=>{
          const slot=sides[i];
          return slot===palette.wallStone?slot+(mod(r-c+4*h,9)===0?0:Math.round(1+2*hash(Math.floor((r-c)/7),h))):slot;
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[tops[r*width+c]];
        }
        return {...base,materialAt,isWater() {return false;}};
      },
    };
    return {terrain,props:[]};
  }

  function franceWorkshops({heading,box,rod,oval}) {
    const colors={
      limestone:["#9f917a","#beb098","#dbccb1"],
      paleStone:["#a69c89","#c9bda5","#e3d6bc"],
      cutStone:["#a69881","#cbbba0","#e2d3b2"],
      boss:["#9a8a76","#b6a78d","#d1c1a5"],
      joint:["#857663","#9f9079","#baaa90"],
      plinth:["#918979","#b0a68f","#cfc0a6"],
      forgeTile:["#74473b","#9b634e","#b78166"],
      cooperTile:["#574640","#73574f","#947363"],
      homeTile:["#61534c","#827063","#a1917d"],
      officeTile:["#665448","#826455","#a3826a"],
      eave:["#615047","#7c6053","#9d7c68"],
      ridge:["#7c5948","#a77f68","#c19676"],
      iron:["#4c4f4c","#6b6d62","#929183"],
      glass:["#58656b","#788280","#9a9e91"],
      shadow:["#4e453e","#69584a","#8d7761"],
      door:["#785444","#906a54","#ae8468"],
      redDoor:["#854b3b","#a35947","#c48064"],
    };
    const props=[];
    const grounds=[
      ["fr-forge",252,374,66,163,"forge"],
      ["fr-cooperage",298,-359,66,163,"cooper"],
      ["fr-berniers-east",580,510,72,179,"home"],
      ["fr-berniers-west",580,-510,72,179,"home"],
      ["fr-gabelle",988,526,39,53,"office"],
      ["fr-commis",988,-526,39,53,"office"],
    ];
    const unit=1.9, n=x=>+(x/unit).toFixed(3);
    for(const [label,u,v,depth,width,kind] of grounds) {
      const parts=[];
      const home=kind==="home",office=kind==="office",forge=kind==="forge";
      const tile={forge:"forgeTile",cooper:"cooperTile",home:"homeTile",office:"officeTile"}[kind];
      const stone=forge?"limestone":"paleStone";
      const half=width/2,back=-depth/2,front=depth/2;
      const bow=y=>office?0:2.5*(y/half)**2;
      const angle=heading-Math.atan2(v,1100-u)*180/Math.PI;
      function solid(x0,x1,y0,y1,z0,z1,material) {
        parts.push(box(n(-(y0+y1)/2),n((x0+x1)/2),n((z0+z1)/2),
          n((y1-y0)/2),n((x1-x0)/2),n((z1-z0)/2),material));
      }
      function curved(x0,x1,y0,y1,z0,z1,material) {
        const courses=Math.max(1,Math.ceil((y1-y0)/8));
        for(let i=0;i<courses;i++) {
          const a=y0+(y1-y0)*i/courses,b=y0+(y1-y0)*(i+1)/courses,d=bow((a+b)/2);
          solid(x0+d,x1+d,a,b,z0,z1,material);
        }
      }
      function wall(a,b,left,right,eaveZ,curvedWall) {
        const mass=curvedWall?curved:solid;
        mass(a-.35,b+.35,left-.27,right+.27,0,2.1,"plinth");
        mass(a,b,left,right,1.65,eaveZ,stone);
        mass(a-.9,b+.9,left-.6,right+.6,eaveZ-2,eaveZ-.55,"cutStone");
        for(let z=4.2;z<eaveZ-3;z+=4.5) {
          mass(b-.7,b+.65,left,right,z,z+.58,"joint");
          mass(a-.65,a+.65,left,right,z,z+.58,"joint");
          mass(a,b,left-.65,left+.65,z,z+.58,"joint");
          mass(a,b,right-.65,right+.65,z,z+.58,"joint");
          for(const s of [-1,1]) {
            const edge=s<0?left:right,lateral=(Math.round(z/4.5)%2===0?4.3:2.65);
            const near=edge-(s<0?.7:lateral),far=edge+(s>0?.7:lateral);
            mass(a-.8,a+2.9,near,far,
              z+.55,z+3.85,"boss");
            mass(b-2.9,b+.8,near,far,z+.55,z+3.85,"cutStone");
          }
        }
      }
      function roof(a,b,left,right,z,rise,hipInset,mansard,bowed) {
        const mass=bowed?curved:solid;
        const mid=(a+b)/2,run=(b-a)/2;
        const slices=Math.ceil(rise/1.55);
        const thatch=t=>mansard?(t<.54?t*.29/.54:.29+(t-.54)*.71/.46):t;
        const profile=(t,e)=>Math.max(.6,(run+e)*(1-thatch(t)));
        for(let i=0;i<slices;i++) {
          const t=i/slices,lift=z+rise*t;
          const far=profile(t,1.45);
          const inset=hipInset*thatch(t);
          mass(mid-far,mid+far,left-1.3+inset,right+1.3-inset,lift-.15,lift+rise/slices+.2,tile);
        }
        for(const t of mansard?[.19,.38,.54,.69,.84]:[.21,.42,.63,.82]) {
          const far=profile(t,1.45),h=z+rise*t;
          const inset=hipInset*thatch(t);
          const material=t===.54?"eave":tile;
          mass(mid+far-.6,mid+far+.22,left-.25+inset,right+.25-inset,h-.4,h+.5,material);
          mass(mid-far-.22,mid-far+.6,left-.25+inset,right+.25-inset,h-.4,h+.5,material);
        }
        mass(mid-.9,mid+.9,left+hipInset-1,right-hipInset+1,z+rise-.75,z+rise+.45,tile);
      }
      function window(facing,x,y,z,span,height,withSash=true) {
        const d=.65*facing;
        const at=(a,b,l,r,bottom,top,m)=>solid(Math.min(a,b),Math.max(a,b),l,r,bottom,top,m);
        at(x-d,x+d*1.6,y-span/2-1.05,y+span/2+1.05,z-.9,z+height+1.25,"cutStone");
        at(x,x+d*2.55,y-span/2,y+span/2,z,z+height,"glass");
        if(withSash) {
          at(x+d,x+d*3.15,y-.47,y+.47,z,z+height,"limestone");
          at(x+d,x+d*3.15,y-span/2,y+span/2,z+height*.46,z+height*.46+.72,"limestone");
        }
        at(x-d,x+d*3.6,y-span/2-1.1,y+span/2+1.1,z-.8,z+.05,"plinth");
      }
      function pediment(x,halfSpan,z,rise) {
        const points=Math.ceil(rise/1.2);
        for(let i=0;i<points;i++) {
          const t=i/points,w=halfSpan*(1-t);
          solid(x-2.1,x+.75,-w,w,z+rise*t,z+rise*(i+1)/points+.18,"cutStone");
          solid(x+.35,x+1.2,-w-1,-w+.65,z+rise*t,z+rise*(i+1)/points+.3,"limestone");
          solid(x+.35,x+1.2,w-.65,w+1,z+rise*t,z+rise*(i+1)/points+.3,"limestone");
        }
        solid(x-1.6,x+1.9,-halfSpan-.75,halfSpan+.75,z-1.25,z+.25,"cutStone");
        parts.push(oval(0,n(x+1.13),n(z+rise*.32),n(2.05),n(1.04),n(2),"iron"));
      }
      function portal(x,r,spring,wood) {
        solid(x-.65,x+1.4,-r-2.25,r+2.25,0,spring,"cutStone");
        solid(x-.22,x+1.75,-r,r,.15,spring,"shadow");
        for(let z=0;z<r+1.6;z+=.88) {
          const outer=Math.sqrt(Math.max(0,(r+1.9)**2-z*z));
          const inner=Math.sqrt(Math.max(0,r*r-z*z));
          if(outer>.7)solid(x-.55,x+1.6,-outer,outer,spring+z,spring+z+1.08,"cutStone");
          if(inner>.55)solid(x+.65,x+1.94,-inner,inner,spring+z,spring+z+1.05,"shadow");
        }
        for(const side of [-1,1]) {
          for(let z=3.3;z<spring;z+=3.25) {
            const y=side*(r+.95);
            solid(x+.6,x+1.74,y-1.05,y+1.05,z,z+.75,"boss");
          }
        }
        solid(x+1.55,x+2.2,-r*.61,r*.61,.4,spring*.84,wood);
        solid(x+1.72,x+2.45,-.55,.55,.6,spring*.83,"shadow");
        solid(x-.35,x+3.8,-r-2,r+2,0,1.65,"plinth");
        solid(x+1.34,x+2.1,-1.48,1.48,spring+r-.75,spring+r+2.4,"boss");
      }
      function dormer(x,y,z,facing,span=5) {
        const down=x-facing*5;
        const prism=(a,b,left,right,low,high,m)=>solid(Math.min(a,b),Math.max(a,b),left,right,low,high,m);
        prism(x,down,y-span/2-1.1,y+span/2+1.1,z,z+5.7,"cutStone");
        prism(x-facing*.4,x+facing*.75,y-span/2,y+span/2,z+.55,z+4.45,"glass");
        prism(x-facing*.35,x+facing*1.06,y-.42,y+.42,z+.55,z+4.6,"paleStone");
        for(let step=0;step<3;step++) {
          const w=span/2+1.85-step*.95;
          prism(x+facing*.64,down-facing*.85,y-w,y+w,z+5.45+step*.9,z+6.61+step*.9,tile);
        }
      }
      const wingZ=office?24:home?19:20;
      const wingRise=office?14.5:home?18:19;
      wall(back,front,-half,half,wingZ,!office);
      roof(back,front,-half,half,wingZ,wingRise,office?13:32,false,!office);
      if(office) {
        const center=front+1.3;
        solid(front-2.2,center,-17,17,0,wingZ,"boss");
        for(let z=3.9;z<wingZ-2;z+=3.6)solid(center-.6,center+.7,-17,17,z,z+.65,"joint");
        pediment(center,21,wingZ,7.6);
        portal(center,6.8,12,"redDoor");
        for(const y of [-17,17]) {
          window(1,center,y,4,4.1,6.7);
          window(1,center,y,15.4,4.15,5.5);
        }
        for(const y of [-14,0,14])window(-1,back,y,4,4.1,8);
        for(const side of [-1,1]) {
          for(const x of [-8,8]) {
            const y=side*half;
            solid(x-2.2,x+2.2,y-.62,y+.62,5,13,"glass");
            solid(x-2.1,x+2.1,y-.68,y+.68,16,21.5,"glass");
          }
          dormer(side*(depth/2-6),0,wingZ+5.4,side,4.6);
        }
        solid(-3.2,1.7,-7.5,-3,wingZ+wingRise-3,wingZ+wingRise+4.3,"boss");
        solid(-3.65,2.15,-8,-2.5,wingZ+wingRise+4,wingZ+wingRise+5.1,"eave");
      } else {
        const center=depth*.58,rear=back-2.85;
        const centralWidth=home?50:forge?51:48;
        const centralZ=home?26.5:27.5,centralRise=home?20:21;
        wall(rear,center,-centralWidth/2,centralWidth/2,centralZ,false);
        roof(rear,center,-centralWidth/2,centralWidth/2,centralZ,centralRise,centralWidth*.32,true,false);
        const ridge=(center+rear)/2;
        parts.push(rod(0,n(ridge),n(centralZ+centralRise-.2),0,n(ridge),n(centralZ+centralRise+3.2),n(.69),"iron"));
        pediment(center,centralWidth/2+.75,centralZ-.6,7.2);
        portal(center,home?6.25:forge?8.2:7.25,home?9.7:11.6,forge?"shadow":home?"iron":"door");
        for(const y of [-17,17]) {
          window(1,center,y,4.25,4.9,8.1);
          window(1,center,y,centralZ-11,4.55,7.65);
          window(-1,rear,y,4.2,4.5,8.5);
          window(-1,rear,y,15.4,4.55,7.35);
        }
        dormer(rear+6.2,0,centralZ+6.6,-1,6);
        const wingWindows=home?[32,45,59,73]:[32,46,62];
        for(const side of [-1,1]) {
          for(const y of wingWindows) {
            window(-1,back+bow(side*y),side*y,4.4,4.8,9.2);
          }
          const mid=side*(home?53:49);
          window(1,front+bow(mid),mid,4.4,5.6,9.8);
          for(const pos of [34,69]) {
            const y=side*(home?pos+2:pos),x=front+bow(y);
            parts.push(oval(n(-y),n(x+.2),n(7.2),n(2.15),n(1.3),n(3.1),"joint"));
            parts.push(oval(n(-y),n(x+1.15),n(7.3),n(1.32),n(1.04),n(1.75),"cutStone"));
          }
          for(const pos of [34,49,64]) {
            const y=side*(home?pos+3:pos);
            const x=depth/2-7.3;
            dormer(x+bow(y),y,wingZ+4.8,1);
          }
          const edge=side*half;
          for(const x of [-12,11]) {
            const shift=bow(edge);
            solid(x+shift-2.5,x+shift+2.5,edge-.7,edge+.7,5.2,14.4,"glass");
            solid(x+shift-3.2,x+shift+3.2,edge-.86,edge+.86,4.5,5.55,"cutStone");
          }
        }
        const chimneys=home?[-45,45]:forge?[-33,37]:[-31,47];
        for(const y of chimneys) {
          const uOffset=(forge?-.8:5)+bow(y);
          solid(uOffset-2.1,uOffset+2.1,y-2.35,y+2.35,wingZ+wingRise-4.5,wingZ+wingRise+6.05,"boss");
          solid(uOffset-2.8,uOffset+2.8,y-2.8,y+2.8,wingZ+wingRise+5.7,wingZ+wingRise+7,"eave");
        }
      }
      const bounds={radius:Math.ceil((half+10)/unit),height:30};
      props.push({label,parts,at:[[u,v,unit,angle]],bounds,surface:false});
    }
    return {props,colors};
  }

  function franceBoilers({heading,box,rod}) {
    const props=[];
    const colors={
      iv:["#a79e8d","#c8c0ac","#e3dac4"], ash:["#898679","#a9a393","#c6c0ad"],
      tan:["#a09583","#b8ad99","#d0c6b1"], foam:["#b9b2a1","#dad2be","#ebe2cb"],
      clay:["#706154","#89796b","#a39782"], wood:["#696257","#82796b","#a39681"],
      slate:["#63645f","#75776e","#8a8b80"], deep:["#5f584f","#706558","#877a6e"],
      ink:["#343a38","#444b46","#58605a"], steel:["#586561","#74817b","#949c92"],
      ice:["#929a91","#aeb3aa","#c8cbc0"], plum:["#4f4942","#625850","#74695d"],
    };

    function model(label,u,v,size,bounds) {
      const parts=[];
      const local=(u,v,z)=>[-v/size,u/size,z/size];
      function block(u0,u1,v0,v1,z0,z1,material) {
        if(u1<=u0||v1<=v0||z1<=z0)return;
        parts.push(box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
          (v1-v0)/(2*size),(u1-u0)/(2*size),(z1-z0)/(2*size),material));
      }
      function line(start,end,r,material) {
        parts.push(rod(...local(...start),...local(...end),r/size,material));
      }
      props.push({label,parts,bounds,surface:false,at:[[u,v,size,heading]]});
      return {block,line};
    }

    function masonry({block},u0,u1,v0,v1,h) {
      block(u0,u1,v0,v1,0,h,"iv");
      block(u0-.24,u1+.35,v0-.35,v1+.35,0,2.5,"ash");
      block(u0-.45,u1+.63,v0-.64,v1+.64,h-2.76,h-.27,"tan");
      block(u0-.82,u1+.88,v0-.83,v1+.83,h-.91,h+.8,"foam");
      for(let z=4.7;z<h-1.3;z+=3.7) {
        const band=Math.round(z/3.7);
        for(let v=v0+5+(band%3)*5;v<v1-4;v+=16.7) {
          const len=6+((band*17+Math.round(v))%7+7)%7;
          const color=(Math.round(v*1.66)+band)%4===0?"ash":"tan";
          block(u1-.26,u1+.39,v,Math.min(v+len,v1-1),z,z+.71,color);
        }
        for(let u=u0+8+(band%2)*7;u<u1-3;u+=17) {
          block(u,Math.min(u+8.3,u1-1.35),v1-.26,v1+.41,z-.32,z+.46,"tan");
        }
        const q=band%2?4.5:6.6;
        for(const v of [v0,v1])block(u1-.29,u1+.88,v===v0?v-.42:v-q,v===v0?v+q:v+.55,z-.95,z+.54,"foam");
        block(u1-q,u1+.39,v1-.31,v1+.77,z-.95,z+.54,"foam");
      }
    }

    function hip({block,line},u0,u1,v0,v1,eave,rise,near="deep",far="slate") {
      const ridge=(u0+u1)/2;
      const short=Math.min((u1-u0)*.5,(v1-v0)*.32);
      const layers=Math.ceil(rise/1.48), delta=rise/layers;
      for(let i=0;i<layers;i++) {
        const t=(i+.16)/layers,a=v0+short*t,b=v1-short*t;
        const z=eave+i*delta;
        block(u0+(ridge-u0)*t,ridge+.2,a,b,z-.34,z+delta+.35,far);
        block(ridge-.12,u1-(u1-ridge)*t,a,b,z-.34,z+delta+.35,near);
      }
      line([ridge,v0+short,eave+rise],[ridge,v1-short,eave+rise],.77,"plum");
      line([u1,v0,eave],[u1,v1,eave],.65,"plum");
      for(const v of [v0,v1]) {
        const target=v===v0?v+short:v-short;
        line([u1,v,eave],[ridge,target,eave+rise],.68,"plum");
        line([u0,v,eave],[ridge,target,eave+rise],.68,"plum");
      }
    }

    function window({block},axis,end,c,z,w,h,glass="steel") {
      const wall=(a,b,lo,hi,depth,material)=>{
        if(axis==="u")block(end-.31,end+depth,a,b,lo,hi,material);
        else block(a,b,end-.31,end+depth,lo,hi,material);
      };
      const left=c-w/2,right=c+w/2;
      wall(left-1.33,right+1.33,z-.82,z+h+.94,.9,"foam");
      wall(left,right,z,z+h,1.47,glass);
      wall(c-.43,c+.43,z+.45,z+h-.35,1.75,"iv");
      if(h>6.4)wall(left+.48,right-.5,z+h*.51-.35,z+h*.51+.35,1.8,"iv");
      wall(left-1.39,right+1.38,z-1.25,z-.13,2.08,"ash");
    }

    function door({block},axis,end,c,w,h,material="ice") {
      const left=c-w/2,right=c+w/2;
      function face(a,b,z0,z1,depth,color) {
        if(axis==="u")block(end-.3,end+depth,a,b,z0,z1,color);
        else block(a,b,end-.3,end+depth,z0,z1,color);
      }
      face(left-1.85,right+1.85,0,h+1.48,.83,"foam");
      face(left,right,.58,h-.1,1.41,material);
      face(c-.32,c+.32,1,h-.31,1.66,"ash");
      face(c+.96,c+1.85,h*.48,h*.48+.92,1.87,"ink");
      face(left-1.65,right+1.65,0,1.03,4.8,"tan");
    }

    function dormer(model,axis,plane,c,z,w,h,roof) {
      const {block,line}=model;
      function pieces(front0,front1,a,b,lo,hi,mat) {
        if(axis==="u")block(front0,front1,a,b,lo,hi,mat);
        else block(a,b,front0,front1,lo,hi,mat);
      }
      const a=c-w/2,b=c+w/2;
      pieces(plane-8,plane+.63,a,b,z-6,z+h,"tan");
      window(model,axis,plane+.67,c,z+.88,w-3.5,h-2.2,"ink");
      for(let i=0;i<4;i++) {
        const d=i*.86;
        pieces(plane-8.56,plane+1.32,a-.55+d,b+.55-d,z+h+i,z+h+i+1.29,roof);
      }
      const end=plane+1.35;
      const point=(v,z)=>axis==="u"?[end,v,z]:[v,end,z];
      line(point(a-.43,z+h+.1),point(c,z+h+3.66),.58,"wood");
      line(point(c,z+h+3.66),point(b+.43,z+h+.1),.58,"wood");
    }

    function berne(side) {
      const east=side===1;
      const modelParts=model(east?"fr-berne-est":"fr-berne-ouest",1122,side*202,1.91,{radius:62,height:39});
      const {block,line}=modelParts;
      masonry(modelParts,-47.1,45.9,-107.2,107.2,28.65);
      hip(modelParts,-49,47.6,-109.4,109.4,29.15,34.3,east?"deep":"slate",east?"slate":"plum");
      // The north elevation retains the low ashlar wall, service doors and small upper lights.
      const doors=east?[-78.2,-24.3,32.1,75.6]:[-86.6,-31.4,20.7,74.3];
      for(const v of doors)door(modelParts,"u",46,v,7.2,12.7,v>0&&east?"foam":"ice");
      const panes=east?[-96,-57,-39,-6,13,53,94]:[-66,-49,-12,5,39,58,93];
      for(const v of panes)window(modelParts,"u",46.1,v,4.5,5,9.5);
      for(const v of [-89,-62,-38,-11,12,38,62,89]) {
        block(45.78,46.49,v-3.4,v+3.4,22.1,25.69,"tan");
        block(46.15,46.89,v-2.64,v+2.64,22.7,24.98,"slate");
        for(const t of [-1.22,1.22])block(46.71,47.17,v+t-.35,v+t+.35,22.7,25.05,"iv");
      }
      block(46,46.84,-106.7,106.7,20.47,21.46,"tan");
      for(const v of [-82.6,-56.4,-30.1,29.6,55.1,81.8]) {
        dormer(modelParts,"u",32.6,v,42.5,11.3,7.7,east?"plum":"deep");
      }
      // The hipped end has its own pair of roof lights and plain stone door surrounds.
      for(const u of [-23.4,13.1])dormer(modelParts,"v",94.6,u,42.6,10.8,8.1,east?"deep":"plum");
      for(const u of [-25.3,15.6])door(modelParts,"v",107.25,u,8.4,13.3,"foam");
      window(modelParts,"v",107.21,-5.9,5.7,5.25,8.15,"ash");
      block(-47,46.42,107.09,108.14,18.16,19.29,"tan");
      line([-.3,-61,62.6],[-.3,-61,66.05],.68,"wood");
    }

    berne(1);
    berne(-1);

    const director=model("fr-director-north",1136,0,1.74,{radius:40,height:55});
    const {block,line}=director;
    masonry(director,-52.1,45.6,-45.6,45.6,39.3);
    hip(director,-53.1,46.9,-47.2,47.2,39.9,29.6,"deep","slate");
    masonry(director,32.4,57.6,-34.4,34.4,39.9);
    // The photographed north entrance has a pediment and fanlight above the window courses.
    const layers=17;
    for(let i=0;i<layers;i++) {
      const t=i/layers,z=39.85+i*1.35;
      const w=35*(1-t);
      block(38.2,58.14,-w,w,z-.19,z+1.5,"iv");
      block(38.2,59.4,-w-.56,-w+1.57,z-.28,z+1.62,"foam");
      block(38.2,59.4,w-1.57,w+.56,z-.28,z+1.62,"foam");
    }
    line([59.07,-35.8,39.95],[59.07,0,63.35],1.0,"foam");
    line([59.07,0,63.35],[59.07,35.8,39.95],1.0,"foam");
    block(57.06,59.5,-35.6,35.6,39.15,41.3,"foam");
    for(const z of [6.7,23.5]) {
      for(const v of [-25.2,-12.6,0,12.6,25.2]) {
        if(z<8&&v===0)continue;
        window(director,"u",57.78,v,z,6.25,10.6,z>8?"ink":"steel");
      }
      for(const u of [-36.5,-20,-3.6,14.5,30.4])window(director,"v",45.63,u,z,5.1,10.4,"steel");
    }
    door(director,"u",57.73,0,7.2,15,"ice");
    block(59,63.2,-7.6,7.6,0,2.44,"ash");
    block(62.7,66,-8.7,8.7,0,1.23,"tan");
    for(const v of [-7.7,7.7]) {
      line([59.7,v,5.1],[65.6,v,2.65],.56,"ink");
      line([60.7,v,1.8],[60.7,v,4.7],.43,"ink");
      line([65.2,v,0],[65.2,v,2.88],.44,"ink");
    }
    for(const v of [-29,-19.6,19.6,29])block(57.5,58.38,v-1.69,v+1.69,1.06,3.99,"ink");
    for(const [radius,start,depth,material] of [[13.0,46.75,60.25,"tan"],[10.65,47.6,61.37,"ink"]]) {
      for(let i=0;i<8;i++) {
        const h=(i+.43)*radius/8;
        const half=Math.sqrt(radius*radius-h*h);
        block(58.12,depth,-half,half,start+i*radius/8,start+(i+1.28)*radius/8,material);
      }
    }
    line([61.28,-10.2,47.25],[61.28,10.2,47.25],.58,"iv");
    for(const v of [-6.3,0,6.3]) {
      const h=Math.sqrt(103-v*v);
      line([61.28,v*.18,48.5],[61.28,v,48.35+h],.35,"iv");
    }

    // The square lantern and low roof cap rise above both hips.
    block(-12.3,20.2,-15.95,15.95,67,82.85,"ash");
    block(-12.5,20.7,-16.35,16.35,80.92,83.55,"iv");
    hip(director,-14,22,-18.3,18.3,83.35,4.35,"plum","deep");
    for(const v of [-9.7,0,9.7]) {
      block(20,20.8,v-2.32,v+2.32,73.38,79.13,"foam");
      block(20.64,21.3,v-1.51,v+1.51,74.28,78.86,"ink");
    }
    for(const u of [-6.1,5.1,15.2]) {
      block(u-2.32,u+2.32,15.83,16.71,72.95,79.14,"foam");
      block(u-1.55,u+1.55,16.5,17.19,74.11,78.66,"ink");
    }
    block(-5.4,2.3,22.6,27.99,59.9,74.9,"wood");
    block(-5.73,2.69,22.25,28.37,73.8,75.5,"plum");
    return {props,colors};
  }

  function franceGardens({heading,box,rod,oval}) {
    const colors={
      trunk:["#55483b","#6d5543","#84705a"],
      shade:["#496547","#607b53","#738c60"],
      green:["#647449","#78895a","#929f68"],
      leaf:["#6e825b","#8c9c68","#aab281"],
      herb:["#657151","#7d885e","#939c6d"],
      straw:["#8b805f","#a99b73","#bbaf7f"],
      plum:["#7f6e66","#9b857c","#b4a096"],
      wood:["#7d6852","#9b866a","#b49c7d"],
      metal:["#676b60","#7c8172","#9b9e87"],
      earth:["#826e55","#9b7f5d","#ad9271"],
    };
    const props=[];
    const put=(u,v,size=1,angle=heading)=>[u,v,size,angle];
    const group=(label,parts,at)=>props.push({label,parts,at,surface:true});
    const courtTree=[
      rod(0,0,0,.6,.1,24,1.45,"trunk"),
      rod(.14,0,9,7.5,1.2,20,1.04,"trunk"),rod(.15,-.2,10,-6.6,4.5,21,1.05,"trunk"),
      rod(.2,.2,12,2.6,-7.3,22,.85,"trunk"),
      oval(-6.1,0,20.3,7.7,7.6,7.25,"shade"),oval(6.5,1.1,21.8,7.9,7.4,7.7,"green"),
      oval(-7.0,2.2,25.5,7.0,6.9,6.6,"green"),oval(4.6,-6.6,26.4,7.1,7.7,7.3,"leaf"),
      oval(7.7,5.7,25.1,7.2,6.9,7.1,"green"),oval(-2.0,6.5,26.1,7.5,7.7,7.1,"shade"),
      oval(-4,-4.1,31.5,7.0,6.0,7.0,"leaf"),oval(2.7,3.3,32.7,7.4,7.2,6.7,"green"),
      oval(1.1,-1.5,36.6,6.75,6.45,5.65,"leaf"),
    ];
    group("大きな中庭の外縁に立つ落葉樹",courtTree,[
      put(285,270,.84,heading+20),put(389,-252,1.04,heading+135),put(438,-282,.89,heading-68),
    ]);

    const orchard=[
      rod(0,0,0,.1,.4,11.8,.81,"trunk"),rod(0,.1,4,-3.0,2.8,11.7,.63,"trunk"),
      oval(-3.7,.96,10.8,4.25,3.8,4.4,"shade"),oval(3.1,1.82,11.3,3.9,4.6,4.4,"green"),
      oval(-1.4,-3.1,13.2,4.3,4.1,4.4,"green"),oval(.75,1.92,15.2,4.4,4.05,4.0,"leaf"),
    ];
    const orchardAnchors=[];
    const raisedBeds=[],herbBeds=[],simpleRows=[];
    const outerTrees=[];
    for(const side of [-1,1]) {
      for(let i=0;i<6;i++) {
        const a=.43+i*.16,u=1100-1236*Math.cos(a),v=side*690*Math.sin(a);
        const facing=heading+Math.atan2(-v,1100-u)*180/Math.PI;
        const angle=(facing-heading)*Math.PI/180;
        const c=Math.cos(angle),s=Math.sin(angle);
        const from=(forward,across,pace=1)=>put(u+forward*c-across*s,v+forward*s+across*c,pace,facing);
        if(i===1 || i===5) {
          for(const across of [-20,0,20]) orchardAnchors.push(from(-14,across,.97+i*.05));
          for(const across of [-13,13]) orchardAnchors.push(from(10,across,1.04));
        } else {
          const beds=i===0 || i===4 ? raisedBeds : herbBeds;
          for(const across of [-19,-6,7,20]) beds.push(from(-2,across,1));
        }
        if(i<5) {
          const outer=.55+i*.178;
          outerTrees.push(put(1100-1308*Math.cos(outer),side*733*Math.sin(outer),.87+i%3*.12,heading+side*i*19));
        }
      }
    }
    group("外周園路の落葉樹",courtTree,outerTrees);
    group("離れた区画に並ぶ低い果樹",orchard,orchardAnchors);

    const vegetable=[box(0,0,1.18,5.35,18.3,1.18,"earth",.43),
      box(0,0,1.06,5.5,18.6,1.06,"wood",.22)];
    for(let y=-15;y<=15;y+=5) {
      vegetable.push(oval(-2.2,y,3.12,2.2,2.35,1.99,"green"),
        oval(2.13,y+1.4,3.15,2.18,2.12,1.78,"leaf"));
    }
    group("庭園の木縁と葉野菜の畝",vegetable,raisedBeds);

    const herbs=[];
    for(let y=-14;y<=14;y+=4.6) {
      const x=y%3*.18;
      herbs.push(rod(x,y,0,x,y,2.4,.74,"herb"));
      herbs.push(oval(x,y,1.67,3.6,3.4,1.63,"herb"));
      herbs.push(oval(x-1.4,y+1.25,2.9,1.9,1.6,1.27,"plum"),
        oval(x+1.6,y-.72,2.55,1.54,1.45,1.14,"leaf"));
    }
    group("香草と花をまとめた外庭の一列",herbs,herbBeds);

    for(const i of [-5,-4,-2,2,4,5]) {
      const a=i*Math.PI/12;
      const v=420*Math.sin(a)+Math.sign(i)*15;
      const u=1260+251*Math.cos(a);
      for(const step of [0,18,36]) simpleRows.push(put(u+step*Math.cos(a),v+step*Math.sin(a),1.12,heading+a*180/Math.PI));
    }
    const meadow=[];
    for(const y of [-6,-2,2,6]) {
      meadow.push(oval(-1.8,y,1.05,2.5,2.8,1.05,"green"),
        rod(1.5,y,0,.7,y+.9,4.7,.67,"straw"));
    }
    group("北庭の放射状の草花の帯",meadow,simpleRows);

    const bench=[box(0,0,3.2,9.6,2.5,.88,"wood",.24),
      box(0,-1.62,5.6,9.65,.72,2.0,"wood",.26),
      box(-6.6,-.25,1.3,1.18,2.1,1.3,"metal"),box(6.6,-.25,1.3,1.18,2.1,1.3,"metal")];
    group("工房と外庭の休憩ベンチ",bench,[put(156,-222,.88,heading+25),put(391,373,.91,heading-24),put(856,-435,.88,heading+44)]);
    return {props,colors};
  }

  const tools={heading,box,rod,oval};
  const fort=franceGuardhouse(tools);
  const {terrain,props:terrainProps}=franceTerrain();
  const pieces=[franceWorkshops(tools), franceBoilers(tools), franceGardens(tools)];

  function palette(renderer,materials) {
    const colors=[0];
    for(const [name,tones] of Object.entries(materials)) {
      const light=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      for(let i=0;i<tones.length;i++) {
        const rgb=Number.parseInt(tones[i].slice(1),16);
        colors[light-2+i]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return colors;
  }

  function fortStamp(renderer,camera) {
    const turn=camera.heading*Math.PI/180,u=fort.origin-fort.sill;
    const offsetX=-u*Math.sin(turn),offsetY=u*Math.cos(turn)*camera.pitch;
    const sprite=renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...sprite,pixelColors:palette(renderer,fort.colors)},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=fort.scale*scale;
      ctx.drawImage(canvas,Math.round(x+offsetX*scale-sprite.frameHalf*dot),
        Math.round(y+offsetY*scale-sprite.floor*dot),Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function sceneryModel(renderer,fallback,recipes) {
    const frames=new Map();
    return (label,angle,projectedSize,stretch=1)=>{
      const model=recipes.get(label);
      if(!model) return fallback(label,angle,projectedSize,stretch);
      const resolution=Math.max(1/8,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key=`${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const bounds=model.bounds && {radius:Math.ceil(model.bounds.radius*Math.max(1,stretch)),height:model.bounds.height};
        const sprite=renderer.sculpt(model.parts.join(";"),resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...sprite,pixelColors:model.colors},angle,{depth:true,surface:model.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  function coloredProps(renderer) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    return pieces.flatMap(({props,colors})=>{
      const names=Object.keys(colors);
      const indices=new Map(names.map((name,index)=>[name,slots[index]]));
      const shades=palette(renderer,Object.fromEntries(names.map(name=>[indices.get(name),colors[name]])));
      return props.map(prop=>({...prop,colors:shades,
        parts:prop.parts.map(part=>part.replace(/\S+$/,name=>indices.get(name)??name))}));
    });
  }

  registerRegionalField({
    country:"eu",id:5,key:"france",place:"フランス",name:"アルク＝エ＝スナン王立製塩所",
    site:"ドゥー県アルク＝エ＝スナン、旧王立製塩所の中庭",
    landmark:"門衛棟の中庭側中央の鉄格子戸",
    description:"門衛棟の切石のアーチを抜けると、刈芝を分ける砂利道に出る。鍛冶と樽の工房、製塩工の住居は曲がる園路に並ぶ。砂利道の先は所長館と、塩水を煮詰めた二つの長棟。背後には放射状の庭園が広がる。棟の間隔と中庭の奥行きを縮め、砂利道脇の木を芝の外縁へ寄せた。",
    sources:[
      ["王立製塩所・来訪図と出入口","https://www.salineroyale.com/wp-content/uploads/2024/10/FALC-infos-pratiques.pdf#page=2"],
      ["ブルゴーニュ＝フランシュ＝コンテ地域圏・門衛棟の中庭側","https://patrimoine.bourgognefranchecomte.fr/sites/default/files/phototheque/IVR43_20152501408NUC4A.jpg"],
      ["王立製塩所・門衛棟と外側のポーチの図面","https://www.salineroyale.com/wp-content/uploads/2022/04/Architecture-%E2%80%93-dossier-enseignants.pdf#page=7"],
      ["王立製塩所・塩づくりと各棟の用途","https://www.salineroyale.com/un-patrimoine/une-manufacture-de-sel/"],
      ["フランス国立図書館・半円に並ぶ製塩工の住居","https://passerelles.essentiels.bnf.fr/fr/image/957ae7ec-ee0a-4d15-b557-2ddc6546197f-logements-ouvriers-berniers-sur-arc-cercle"],
      ["ブルゴーニュ＝フランシュ＝コンテ地域圏・煮詰め棟と所長館の北面","https://patrimoine.bourgognefranchecomte.fr/sites/default/files/phototheque/IVR43_20152501440NUC4A.jpg"],
      ["王立製塩所・北庭と外周庭園","https://www.salineroyale.com/jardins/un-cercle-immense/"],
      ["UNESCO・加熱で塩を採る製塩所の来歴","https://whc.unesco.org/fr/list/203"],
      ["IGN・敷地の正射画像","https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/diffusion/wms-raster/"],
      ["IGN・RGE ALTIの標高計算","https://github.com/IGNF/cartes.gouv.fr-documentation/blob/main/content/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/calcul-altimetrique.md"],
    ],
    terrain,fort:fort.parts,fortScale:fort.scale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const placement=coloredProps(renderer);
      const recipes=new Map(placement.map(prop=>[prop.label,prop]));
      const scenery=createFieldScenery(ground,sceneryModel(renderer,sceneryFrame,recipes),terrain.color,art.camera.pitch);
      for(const {label,parts,at,surface,angle:facing=heading} of [...terrainProps,...placement]) {
        model(label,parts,facing,surface);
        for(const [u,v,size,angle=facing,motion,stretch] of at) scenery.place(label,u,v,size,angle,motion,stretch);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,drawEnemyFort:fortStamp(renderer,art.camera)};
    },
  });
})();
