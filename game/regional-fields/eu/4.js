"use strict";

(() => {
  const heading=309;
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(...values)=>"l "+values.join(" ");
  const oval=(...values)=>"e "+values.join(" ");
  const tools={heading,box,rod,oval};

  function spainCampus({heading,box,rod,oval}) {
    const colors = {
      brick:["#81493e","#b96953","#d78a68"], terracotta:["#8e5444","#b96d4d","#dc946b"],
      mortar:["#876955","#b08565","#d1a27d"], roof:["#7c4435","#a66347","#c78158"],
      darkTile:["#765042","#98604a","#be825f"], cream:["#a48e73","#cfb795","#e8d5ad"],
      sandstone:["#928370","#b8a78a","#dcc7a5"], base:["#756f68","#a39a8a","#c6bba5"],
      iron:["#353b3f","#525b58","#788482"], teal:["#334f56","#597981","#8ca0a0"],
      deep:["#34333d","#48444a","#6e6360"],
      gold:["#9d754e","#cda366","#e0c288"], ceramic:["#66716c","#91a79c","#c3c9ab"],
      turf:["#536548","#76885a","#929d68"],
      foliage:["#4f633f","#758750","#a0a86d"], cedar:["#60513e","#887251","#b09368"],
      pool:["#4d747b","#799a9a","#99b5af"], linen:["#9a8c72","#cac2a0","#e7daba"],
      clock:["#c2bea4","#eee8c8","#fff2cf"],
    };
    const props=[];
    const blend=(a,b,t)=>a+(b-a)*t;
    const mixPoint=(a,b,t)=>a.map((x,i)=>blend(x,b[i],t));
    function recipe(origin,offset,unit) {
      const parts=[];
      const n=x=>+(x/unit).toFixed(3);
      const to=(u,v,z)=>[n(offset-v),n(u-origin),n(z)];
      function block(a,x,b,y,z,h,material,round=0) {
        parts.push(box(...to((a+x)/2,(b+y)/2,(z+h)/2),
          n((y-b)/2),n((x-a)/2),n((h-z)/2),material,n(round)));
      }
      const bar=(a,b,r,m)=>parts.push(rod(...to(...a),...to(...b),n(r),m));
      const ell=(u,v,z,ru,rv,rz,m)=>parts.push(oval(...to(u,v,z),n(rv),n(ru),n(rz),m));
      function slab(points,z,h,m) {
        const first=Math.ceil((Math.min(...points.map(p=>p[0]))-origin)/unit);
        const last=Math.floor((Math.max(...points.map(p=>p[0]))-origin)/unit);
        for(let i=first;i<=last;i++) {
          const u=origin+i*unit;
          const cuts=[];
          for(const [index,[a,b]] of points.entries()) {
            const [x,y]=points[(index+1)%points.length];
            if(u>=Math.min(a,x)&&u<Math.max(a,x))cuts.push(b+(y-b)*(u-a)/(x-a));
          }
          cuts.sort((a,b)=>a-b);
          for(let j=0;j+1<cuts.length;j+=2)
            if(cuts[j+1]-cuts[j]>.25)block(u-unit*.53,u+unit*.53,cuts[j],cuts[j+1],z,h,m);
        }
      }
      return {parts,block,bar,ell,slab};
    }
    function siteModel(label,u,v,scale,radius,height,draw,surface=false) {
      const shape=recipe(u,v,scale);
      draw(shape);
      props.push({label,parts:shape.parts,at:[[u,v,scale,heading]],bounds:{radius,height},surface});
    }
    function front(shape,u,v,width,z,h,trim="cream",fill="teal",arch=true) {
      const {block,bar}=shape;
      const spring=z+h*(arch?.71:1);
      block(u-.9,u+1.3,v-width-1.2,v+width+1.2,z-.35,spring,trim);
      block(u+.04,u+2.12,v-width,v+width,z+.6,spring+.05,fill);
      if(arch) {
        for(const [t,w] of [[0,1],[.27,.94],[.55,.79],[.78,.60],[.91,.39]]) {
          const low=spring+h*.29*t;
          block(u-.9,u+1.3,v-width*w-1.2,v+width*w+1.2,low,low+h*.087+.72,trim);
          if(w>.4)block(u+.1,u+2.12,v-width*w,v+width*w,low-.1,low+h*.077+.45,fill);
        }
      }
      for(const d of [-.42,.42])
        bar([u+2.1,v+width*d,z+.7],[u+2.1,v+width*d,h+z-(arch?1.8:.65)],.52,"ceramic");
      bar([u+1.8,v-width-.9,z],[u+1.8,v+width+.9,z],.85,trim);
    }
    const origin=15,scale=1.38,sill=76;
    const fortShape=recipe(origin,0,scale);
    const {block,bar,ell,slab}=fortShape;

    for(const sign of [-1,1]) {
      const wing=[[-70,sign*93],[-55,sign*104],[1,sign*49],[-32,sign*28]];
      const [a,b,c,d]=wing;
      slab(wing,9.8,41,"brick");
      slab(wing,10,13.6,"sandstone");
      const cU=wing.reduce((sum,p)=>sum+p[0],0)/4;
      const cV=wing.reduce((sum,p)=>sum+p[1],0)/4;
      for(let k=0;k<5;k++) {
        const shrink=1-k*.095;
        slab(wing.map(([u,v])=>[blend(cU,u,shrink),blend(cV,v,shrink)]),39.4+k*1.05,40.9+k*1.15,
          k%2?"darkTile":"roof");
      }
      for(const z of [15.4,25.1,34,40.2]) {
        bar([b[0]+.3,b[1],z],[c[0]+.7,c[1],z],.68,z===40.2?"cream":"mortar");
      }
      for(let i=1;i<10;i++) {
        const [u,v]=mixPoint(b,c,i/10);
        const [r]=mixPoint(a,d,i/10);
        for(const z of [17.9,27.1,35.1]) {
          bar([u+.78,v,z],[u+.78,v,z+3.55],1.52,"teal");
          bar([u+.85,v-1.6,z],[u+.85,v+1.6,z],.68,"cream");
        }
        bar([r,v,40],[r,v,43.4],.92,"terracotta");
        block(u-3.9,u-1.1,v-1.25,v+1.25,41.2,46.0,i%2?"terracotta":"mortar");
      }
      const [a0,a1]=sign>0?[83,100]:[-100,-83];
      block(-71,-53,a0,a1,10.1,40.3,"brick");
      block(-71.5,-52.6,a0-.7,a1+.7,39,41.05,"cream");
      for(const v of [a0+5,a1-4]) {
        front(fortShape,-52.8,v,2,16.3,6.2,"sandstone");
        front(fortShape,-52.75,v,2,28.3,7.1,"cream");
      }
    }

    block(-64,-31,-34,34,10,45,"brick");
    block(-31,-23,-31,31,10,13,"sandstone");
    block(-65,-31,-35,35,10.1,14.1,"sandstone");
    for(let k=0;k<7;k++) {
      const t=k/7;
      block(-65+t*13,-32-t*2,-34+t*33,34-t*33,44.5+k*1.46,46.7+k*1.48,"roof");
      block(-31.85,-29.7,-34+t*32,34-t*32,44+k*1.24,46+k*1.25,"brick");
    }
    for(const v of [-23,0,23]) {
      const width=v===0?8.3:6.5;
      front(fortShape,-30,v,width,14,12.55,"cream","deep");
      front(fortShape,-30,v,width,28,9.5,"cream","teal");
      front(fortShape,-30,v,width-1,41,v?6:9,"cream","teal");
      block(-30.85,-27.3,v-width-1,v+width+1,26.8,28,"ceramic");
      block(-30.7,-27.95,v-width-1,v+width+1,38,40,"gold");
      for(const d of [-3.9,0,3.9])
        ell(-27.95,v+d,39,.92,.65,1.15,"linen");
    }
    for(const v of [-34,-13,13,34]) {
      bar([-28.9,v,12],[-28.9,v,42],.96,"cream");
      block(-30.25,-27.3,v-1.25,v+1.25,41.6,49.2,"terracotta");
      block(-30.55,-26.8,v-1.7,v+1.7,46.6,48.2,"sandstone");
      ell(-28.75,v,49.6,1,1,1.5,"gold");
    }
    for(const s of [-1,1])
      bar([-28.7,s*34.7,44.7],[-28.7,0,53.3],1.1,"cream");
    ell(-27.65,0,39,1.06,5.08,2.7,"cream");
    ell(-26.66,0,39,.95,2.0,1.65,"sandstone");

    // 中央棟の棟飾りから立ち上がる時計塔。四隅の小尖塔の間に透かしを残す。
    block(-47,-31,-9,9,47,64,"brick");
    for (const v of [-7,0,7]) bar([-30,v,51],[-30,v,64],1.16,"cream");
    block(-48,-30,-10,10,62,65,"sandstone");
    for(const side of [-1,1]) {
      for(const x of [-46,-32]) {
        const y=side*7.1;
        bar([x,y,64],[x,y,77],1.4,"terracotta");
        bar([x,y,76],[x,y,81],.94,"cream");
        ell(x,y,81,1.3,1.3,1.7,"gold");
      }
      bar([-39,side*6.3,64],[-39,side*6.3,70],1,"cream");
    }
    ell(-39,0,67,3.4,3.4,2.7,"iron");
    block(-46,-32,-7.2,7.2,69,78,"cream");
    for(const side of [-1,1]) {
      ell(-39+side*7,0,74,1.75,5.3,5.1,"deep");
      ell(-39+side*8.3,0,74,1.72,4.1,4.1,"clock");
      ell(-39,side*7,74,5.3,1.75,5.1,"deep");
      ell(-39,side*8.3,74,4.1,1.72,4.1,"clock");
      const u=-39+side*10, v=side*10;
      bar([u,0,74],[u,0,77],.85,"deep");
      bar([u,0,74],[u,2.3,73],.86,"deep");
      bar([-39,v,74],[-39,v,77],.8,"deep");
    }
    for(let tier=0;tier<8;tier++) {
      const w=6.3-tier*.74, z=78+tier*1.52;
      block(-39-w,-39+w,-w,w,z,z+1.8,tier%3?"terracotta":"cream");
    }
    bar([-39,0,89],[-39,0,95],1.06,"gold");
    bar([-39,-2.9,92],[-39,2.9,92],.94,"cream");

    // The street gate's leaves fold back into the forecourt.
    for(const sign of [-1,1]) {
      const mid=sign*33.4;
      block(67.1,74.6,mid-6.8,mid+6.8,0,4.15,"base",.75);
      block(67.5,75.25,mid-5.95,mid+5.95,3.1,19.5,"brick",.85);
      for(const v of [mid-4.45,mid+4.45])
        ell(72.0,v,13.8,3.15,2.0,6.55,"terracotta");
      for(const z of [4.25,7.0,9.8,12.6,15.5,17.9])
        bar([74.95,mid-5.95,z],[74.95,mid+5.95,z],.52,"mortar");
      block(66.5,75.15,mid-6.05,mid+6.05,18.6,21.2,"sandstone",.9);
      block(67.2,74.9,mid-4.65,mid+4.65,20.65,25.3,"brick",1.25);
      slab([[73.8,mid-4.5],[75.1,mid-3],[75.25,mid+3],[73.8,mid+4.5]],21.3,24.8,"cream");
      ell(74.85,mid,23.7,1.05,2.45,2.5,"cream");
      bar([75.1,mid,22.2],[75.1,mid,25.1],.62,"sandstone");
      block(66.3,75,mid-5.85,mid+5.85,24.7,27.0,"cream",.65);
      for(const d of [-4.7,-1.65,1.65,4.7])
        ell(70.25,mid+d,27.6,1.95,1.12,1.15,"cream");
      const fold0=[68,sign*29.4],fold1=[48,sign*33.2];
      for(let i=0;i<7;i++) {
        const [u,v]=mixPoint(fold0,fold1,i/6);
        bar([u,v,1],[u,v,13.4],.67,"iron");
        ell(u,v,13.25,.67,.65,.9,"iron");
      }
      for(const z of [2.2,6.34,11.4])
        bar([...fold0,z],[...fold1,z],.61,"iron");

      const curb=[[73.8,sign*41.6,.15],[60,sign*68,.1],[26,sign*108,2],[-14,sign*143,7]];
      for(const [i,a] of curb.slice(0,-1).entries()) {
        const b=curb[i+1];
        bar(a,b,1.6,"base");
        bar([a[0],a[1],a[2]+7.2],[b[0],b[1],b[2]+7.2],.79,"iron");
        for(let j=0;j<14;j++) {
          const [u,v,z]=mixPoint(a,b,j/14);
          bar([u,v,z],[u,v,z+7.9],.54,"iron");
        }
      }
    }

    // The stair and memorial are fixed to the site behind the outward gate.
    for(let i=0;i<7;i++) {
      const u=12-i*5.18,z=1.54+i*1.48,w=33+i*.92;
      block(u-5.45,u,-w,w,0,z,"base");
      block(u-1.3,u+.22,-w-.32,w+.32,z-.78,z+.06,"sandstone");
    }
    ell(.5,0,7.2,7.1,9.3,1.65,"sandstone");
    ell(.5,0,8.53,6.15,8.15,.98,"cream");
    ell(.5,0,9.09,4.86,6.74,.8,"pool");
    block(-1.2,2.2,-2.25,2.25,8.6,12.6,"cream",.7);
    ell(.1,0,14.4,1.08,1.32,2.4,"linen");
    ell(.34,0,17.1,.94,.81,1.06,"cream");
    for(const v of [-4.3,4.3])ell(.2,v,10.7,1.8,1.3,1.05,"sandstone");

    for(const sign of [-1,1]) {
      const u=-15,v=sign*61.7;
      ell(u-2.8,v,10.95,10.8,13,1.34,"turf");
      bar([u,v,10.3],[u-2.1,v,29.5],1.44,"cedar");
      ell(u-1.7,v,28.5,2.8,3,2.2,"cedar");
      for(let j=0;j<11;j++) {
        const t=j*Math.PI*2/11,a=13*Math.cos(t),b=13*Math.sin(t);
        bar([u-1.15,v,30.5],[u+a*.57,v+b*.53,32.8],1.51,j%3?"foliage":"turf");
        bar([u+a*.57,v+b*.53,32.8],[u+a,v+b,26.1],1.15,j%3?"foliage":"turf");
      }
    }

    for(const [row,U] of [-231,-151].entries()) for(const s of [-1,1]) {
      const V=s*157;
      siteModel("庭を挟んで並ぶ旧病棟 "+(row+1)+(s>0?"西":"東"),U,V,1.56,55,41,shape=>{
        const {block,bar,ell}=shape;
        block(U-19,U+23,V-56,V+56,0,22.1,"brick");
        block(U-19.65,U+23.65,V-56.7,V+56.7,.15,3.05,"sandstone");
        for(let i=-8;i<=8;i++) {
          const a=U+2+i*2.48,z=22.1+(1-Math.abs(i)/8)*10.7;
          if(z>22.2)block(a-1.46,a+1.46,V-55.15,V+55.15,21.8,z,"brick");
          block(a-1.49,a+1.49,V-57,V+57,z-.75,z+1.35,i%2?"roof":"terracotta");
          for(let j=-4;j<=4;j++)if(Math.abs(j)%2===Math.abs(i)%2)
            block(a-.85,a+.85,V+j*10.5-1.3,V+j*10.5+1.3,z+.6,z+1.65,i%2?"gold":"darkTile");
        }
        for(let j=-4;j<=4;j++)for(const z of [5.2,12.7])
          front(shape,U+23.2,V+j*11.7,2.6,z,5.7,"sandstone","teal",z<9);
        for(const v of [V-55.7,V+55.7])
          bar([U-19,v,20.6],[U+22,v,20.6],.85,"cream");
        const towerV=V-s*46.8;
        block(U+3,U+22,towerV-10.5,towerV+10.5,1,20.8,"brick",3);
        for(let i=0;i<8;i++) {
          const t=2*Math.PI*i/8;
          const u=U+12.5+9.5*Math.cos(t),v=towerV+9.3*Math.sin(t);
          bar([u,v,17.4],[u,v,26],1.18,"sandstone");
        }
        ell(U+12.5,towerV,25.1,10.35,10,2.25,"ceramic");
        ell(U+12.5,towerV,27.1,8.05,8.35,5.55,"gold");
        for(let i=0;i<8;i++) {
          const t=i*Math.PI/4;
          bar([U+12.5+7.1*Math.cos(t),towerV+7.3*Math.sin(t),26.45],
            [U+12.5,towerV,32.6],.8,"ceramic");
        }
        ell(U+12.5,towerV,33.4,1.1,.9,1.65,"cream");
      });
    }
    for(const [i,[u,v]] of [[-122,96],[-112,-145],[-193,95],[-198,-96]].entries()) {
      siteModel("病棟間の庭木 "+(i+1),u,v,.97,20,34,({bar,ell})=>{
        const H=13+(i%3)*2;
        bar([u,v,0],[u+.6,v-.8,H+1.8],1.11,"cedar");
        for(const [a,b,z,ru,rv,rz,tint] of [
          [0,0,H,9.6,9,6.2,"turf"],[-4.2,3.5,H+1.6,6.1,5.8,5.5,"foliage"],
          [3.6,-2.2,H+3,6.6,5.8,5.9,"foliage"],[0,-.5,H+7,4.8,5.5,4.7,"turf"]]) {
          ell(u+a,v+b,z,ru,rv,rz,tint);
        }
      });
    }
    return {fort:{parts:fortShape.parts,origin,sill,scale,bounds:{radius:114,height:73}},props,colors};
  }

  function spainTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180;
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const clamp=x=>Math.min(1,Math.max(0,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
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

    const colors={
      streetWalk:'#adaba2', streetJoint:'#a5a298', panot:'#bbb8ad', panotJoint:'#b0ada2',
      asphalt:'#858885', asphaltRepair:'#7c807e', asphaltLocal:'#8f948c', cityCurb:'#c0bba9', gutter:'#939485',
      zebra:'#e9e3cd', laneLine:'#d0cbb5', tactile:'#b5a379', bikeLane:'#a2877a', bikeEdge:'#d1c5ae',
      gateStone:'#c9c2b1', gateJoint:'#bab4a3', gateSill:'#d4c8ae', gateEdge:'#d6c9b0',
      approach:'#c2bbac', approachJoint:'#b6afa1', avenue:'#d7cdb4', avenueShade:'#cfc5ae', avenueJoint:'#beb5a0',
      division:'#9e9c8d', frontage:'#c0b9a6', frontageJoint:'#b2ac9d', stoneFrame:'#aea596',
      innerStone:'#d2c4a6', innerJoint:'#b8ae94', innerLimestone:'#cdbda0', terraceWall:'#a99879',
      wardGravel:'#c3b79d', gardenLawn:'#81916c', gardenDry:'#9a9e77', gardenEdge:'#b0a284',
      courtStone:'#b7ac94', courtJoint:'#a79c84', courtGarden:'#929774', treeSoil:'#978a71', treePit:'#a69d87',
    };
    const walkableMaterials=Object.keys(colors).filter(m=>!['gardenLawn','gardenDry','courtGarden','treeSoil'].includes(m));
    walkableMaterials.push('ground');
    const walkable=new Set(walkableMaterials);
    const safe=[[73,-22],[96,-218],[299,-245],[530,-240],[911,-225],[987,-211],
      [988,219],[544,252],[303,244],[96,221],[73,23]];
    const gateApron=[[76,-24],[96,-142],[138,-180],[175,-186],[207,-164],[228,-130],[242,-68],
      [246,-10],[238,54],[219,116],[195,153],[152,181],[102,151],[77,28]];
    const centralApproach=[[412,-58],[450,-105],[536,-155],[652,-187],[724,-218],[771,-216],
      [784,215],[724,218],[637,191],[532,152],[462,104],[411,60]];
    const avenue=[[447,2,0],[557,0,0],[724,-3,0],[790,-5,0],[1005,2,0],[1271,18,-7],[1710,22,-17.5]];
    const roads=[
      [[-352,730,3.5],[-109,402,0],[190,156,0],[319,0,0],[511,-227,0],[858,-618,-3.5],[1190,-950,-10.5]],
      [[-355,-734,3.5],[-83,-450,0],[160,-196,0],[319,0,0],[503,221,0],[805,555,-3.5],[1190,948,-7]],
      [[570,-970,-7],[735,-715,-3.5],[943,-455,0],[1115,-254,-3.5],[1271,0,-7],[1458,247,-10.5],[1680,486,-14]],
      [[680,971,-7],[905,722,-3.5],[1095,526,-3.5],[1271,0,-7],[1399,-180,-10.5],[1565,-403,-14],[1730,-700,-17.5]],
    ];
    const blocks=[
      [[535,-420],[635,-372],[986,-397],[1077,-452],[982,-573],[854,-648],[603,-564],[507,-496]],
      [[210,-491],[290,-445],[483,-530],[594,-647],[555,-794],[470,-861],[266,-778],[177,-622]],
      [[41,424],[149,395],[283,489],[362,594],[329,749],[232,809],[24,696],[-55,590]],
      [[513,453],[597,350],[935,350],[1039,398],[958,539],[858,634],[774,651],[600,562]],
      [[1034,385],[1169,365],[1393,516],[1465,629],[1387,768],[1270,802],[1081,670],[981,544]],
    ];
    const hospitalYard=[[-95,-105],[18,-118],[62,-108],[77,-66],[83,0],[77,64],[65,109],[19,128],[-95,114]];
    const upperYard=[[-101,-102],[-78,-118],[-31,-118],[-8,-105],[8,-74],[1,-46],[-22,-40],[-22,40],
      [1,46],[8,74],[-8,105],[-37,118],[-82,116],[-105,101]];
    const campus=[[-400,-370],[-123,-332],[-55,-267],[-33,-152],[-32,153],[-70,268],[-125,323],[-378,375],[-517,250],[-516,-274]];
    const yardBeds=[-1,1].map(s=>[[-68,52*s],[-57,43*s],[-43,45*s],[-39,51*s],[-26,49*s],[-15,45*s],
      [-11,49*s],[-15,65*s],[-21,75*s],[-30,82*s],[-50,82*s],[-64,71*s]]);
    const streetTrees=[
      [609,249,.83],[656,282,1.08],[721,281,.99],[795,286,1.03],[865,282,.94],[944,281,1.09],[1040,293,1.04],
      [548,-354,.94],[639,-298,1.02],[728,-306,1.08],[804,-312,.92],[885,-330,1.07],[966,-338,1.04],
      [146,270,.93],[226,324,1.01],[295,381,.94],[401,448,.88],[160,-283,1.01],[318,-399,1.03],
    ];

    function patch(points,edge=5) {
      const loU=Math.min(...points.map(([u])=>u)),hiU=Math.max(...points.map(([u])=>u));
      const loV=Math.min(...points.map(([,v])=>v)),hiV=Math.max(...points.map(([,v])=>v));
      const segments=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],dx=a-u,dy=b-v;
        return {u,v,b,dx,dy,len:dx*dx+dy*dy};
      });
      return (u,v)=>{
        if(u<loU||u>hiU||v<loV||v>hiV)return 0;
        let inside=false,d=edge*edge;
        for(const p of segments) {
          if((p.v>v)!==(p.b>v)&&u<p.u+(v-p.v)*p.dx/p.dy)inside=!inside;
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len);
          d=Math.min(d,(a-p.dx*t)**2+(b-p.dy*t)**2);
        }
        return inside?ease(Math.sqrt(d)/edge):0;
      };
    }
    function roadEdge(points,reach) {
      const tile=99,index=new Map();
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],dx=a-u,dy=b-v;
        const length=Math.hypot(dx,dy),len=length*length;
        const segment={u,v,z,dx,dy,len,length,dz:h-z,along};
        along+=length;
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const id=r*128+c;
            if(!index.has(id))index.set(id,[]);
            index.get(id).push(segment);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,result=null;
        for(const p of index.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len);
          const distance=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(distance>=best)continue;
          best=distance;
          result={d:Math.sqrt(distance),z:p.z+t*p.dz,along:p.along+t*p.length,side:(p.dx*b-p.dy*a)/p.length};
        }
        return result;
      };
    }
    function avenueAt(u) {
      let i=1;
      while(i<avenue.length-1&&u>avenue[i][0])i++;
      const [a,v,z]=avenue[i-1],[b,w,h]=avenue[i];
      const t=clamp((u-a)/(b-a));
      return [mix(v,w,t),mix(z,h,t)];
    }
    function nearest(roads,u,v) {
      let closest=null;
      for(const find of roads) {
        const road=find(u,v);
        if(road&&(!closest||road.d<closest.d))closest=road;
      }
      return closest;
    }

    const traffic=roads.map(points=>roadEdge(points,71));
    const westClaretWalk=roadEdge([[125,237,0],[146,270,0],[226,324,0],[295,381,0],[401,448,0],
      [447,487,0],[493,509,0],[532,483,0],[573,427,0],[601,378,0]],37);
    const westShopWalk=roadEdge([[44,401,0],[136,370,0],[169,370,0],[239,413,0],[295,459,0],[324,506,0],
      [364,548,0],[434,525,0],[493,509,0]],23);
    const reserve=patch(safe,7),apron=patch(gateApron,6),approach=patch(centralApproach,7);
    const gateInside=patch(hospitalYard,9),gardenPlatform=patch(upperYard,10),pavilionPlatform=patch(campus,21);
    const beds=yardBeds.map(p=>patch(p,4));
    const buildingBlocks=blocks.map(points=>{
      const u=points.reduce((s,p)=>s+p[0],0)/points.length,v=points.reduce((s,p)=>s+p[1],0)/points.length;
      const courtyard=points.map(([a,b])=>[u+(a-u)*.69,v+(b-v)*.68]);
      return {foot:patch(points,3.5),edge:roadEdge([...points,points[0]],28),court:patch(courtyard,6),u,v};
    });
    const crossingCenters=[
      [274,54,.64,-.77],[365,-53,.66,-.75],[273,-57,.63,.78],[364,54,.64,.77],
      [1216,-98,.58,.81],[1321,68,.59,.81],
    ];
    function crosswalk(u,v) {
      for(const [a,b,du,dv] of crossingCenters) {
        const x=u-a,y=v-b;
        if(Math.abs(x)>46||Math.abs(y)>49)continue;
        const t=x*du+y*dv,s=-x*dv+y*du;
        if(Math.abs(t)<8.8&&Math.abs(s)<40&&mod(s+40,9.5)<4.7)return 'zebra';
        if(Math.abs(t)<9.7&&Math.abs(s)>41&&Math.abs(s)<49)return 'tactile';
      }
      return null;
    }
    function squareStone(u,v,line,stone,span=14) {
      const row=Math.floor((v+1.75)/span);
      return mod(v+1.75,span)<2||mod(u-500+row*span*.5+1.75,span)<2?line:stone;
    }
    function avenueStone(u,v,offset) {
      if(offset<131) {
        const row=Math.floor((v+1.75)/24.5);
        if(mod(v+1.75,24.5)<2.2||mod(u-500+row*10.5+1.75,21)<2.2)return 'avenueJoint';
        return hash(Math.floor(u/21),row)>.58?'avenueShade':'avenue';
      }
      if(offset<137||offset>=163&&offset<168)return 'division';
      if(offset<167)return squareStone(u,v,'panotJoint','panot',10.5);
      if(offset<217)return squareStone(u,v,'frontageJoint','frontage',17.5);
      if(offset<224)return 'cityCurb';
      if(offset<261)return mod(u-500,50)<3&&offset>252?'laneLine':'asphaltLocal';
      if(offset<271)return 'gutter';
      return squareStone(u,v,'panotJoint','panot',14);
    }

    function sample(u,v) {
      const noiseBand=noise(u/58+4,v/48),flat=reserve(u,v);
      let z=-Math.max(0,u-1010)*.024;
      let material=squareStone(u,v,'streetJoint','streetWalk',17.5);
      if(flat>.04) {
        z=0;
        material=squareStone(u,v,'approachJoint','approach',21);
      }
      const [mid,avenueZ]=avenueAt(u),offset=Math.abs(v-mid);
      if(u>=724&&offset<326) {
        z=avenueZ;
        material=avenueStone(u,v,offset);
      } else if(approach(u,v)>.04) {
        z=0;
        material=offset>157?squareStone(u,v,'panotJoint','panot',14):squareStone(u,v,'approachJoint','approach',21);
      }
      const claretWalk=westClaretWalk(u,v), shopWalk=westShopWalk(u,v);
      if(shopWalk?.d<20) {
        z=0;
        material=shopWalk.d<14?squareStone(shopWalk.along,shopWalk.side,'frontageJoint','frontage',14):'panot';
      }
      if(claretWalk) {
        z=0;
        if(claretWalk.side>=-14&&claretWalk.side<13)material=squareStone(claretWalk.along,claretWalk.side,'panotJoint','panot',14);
        else if(claretWalk.side< -14&&claretWalk.side>=-18.5)material='cityCurb';
        else if(claretWalk.side< -18.5&&claretWalk.side>=-32)material='asphaltLocal';
        else if(claretWalk.side>=13&&claretWalk.side<18)material='division';
      }
      const street=nearest(traffic,u,v);
      const junction=Math.hypot(u-319,v)<57||Math.hypot(u-1271,v)<50;
      if(street&&street.d<61) {
        z=mix(z,street.z,1-ease((street.d-49)/12));
        if(street.d<39.5) {
          material=!junction&&Math.abs(street.side)<1.9&&mod(street.along,45)<14?'laneLine':
            noiseBand<.32?'asphaltRepair':'asphalt';
          if(u>444&&v> -512&&v<462&&street.d>30.5&&street.side<0&&Math.abs(v)>278) {
            material=street.d>36.5?'bikeEdge':'bikeLane';
          }
        } else if(street.d<43.3)material='gutter';
        else if(street.d<48)material='cityCurb';
        else material=squareStone(street.along,street.side,'panotJoint','panot',10.5);
      }
      const outside=apron(u,v);
      if(outside>.03) {
        z=0;
        material=outside<.57?'gateEdge':squareStone(u,v,'gateJoint','gateStone',17.5);
      }
      const crossing=crosswalk(u,v);
      if(crossing&&outside<.6)material=crossing;
      for(const block of buildingBlocks) {
        const foot=block.foot(u,v),edge=block.edge(u,v);
        if(edge?.d<17) {
          z=0;
          material=edge.d<4.5?'stoneFrame':squareStone(edge.along,edge.side,'panotJoint','panot',10.5);
        }
        if(foot>.005) {
          z=0;
          const patio=block.court(u,v),du=u-block.u,dv=v-block.v;
          if(patio>.54&&Math.abs(du)>11&&Math.abs(dv)>8&&noiseBand>.47)material='courtGarden';
          else material=squareStone(u,v,'courtJoint','courtStone',17.5);
        }
      }

      const ward=pavilionPlatform(u,v);
      if(ward>.02) {
        z=mix(z,10.5,ward);
        if(ward>.47) {
          const court=Math.abs(v)<47||Math.abs(v)>223&&Math.abs(v)<252||mod(u+246,81)<17;
          material=court?squareStone(u,v,'innerJoint','wardGravel',17.5):noiseBand>.53?'gardenLawn':'gardenDry';
        } else material='gardenEdge';
      }
      if(u>=-251&&u<=-114&&Math.abs(v)>=95&&Math.abs(v)<=226) {
        z=10.5;
        if(!walkable.has(material))material=noiseBand>.52?'gardenLawn':'wardGravel';
      }
      if(gateInside(u,v)>.03) {
        z=0;
        material=squareStone(u,v,'innerJoint','innerStone',14);
      }
      const top=gardenPlatform(u,v);
      const lowerStair=u>=-20.4&&u<=12.2&&Math.abs(v)<=40.5;
      const rearLanding=u>=-92&&u<=-20.5&&Math.abs(v)<=94;
      const footing=u>=-84&&u<=2.5&&Math.abs(v)>=27&&Math.abs(v)<=121;
      if(!lowerStair&&(top>.02||footing||rearLanding)) {
        z=10.5;
        material=top<.46&&!footing&&!rearLanding?'terraceWall':squareStone(u,v,'innerJoint','innerLimestone',14);
        const planting=Math.max(beds[0](u,v),beds[1](u,v));
        if(planting>.05)material=planting<.62?'gardenEdge':noiseBand>.48?'gardenLawn':'gardenDry';
      }
      if(lowerStair||u>=12.5&&u<=78&&Math.abs(v)<=125) {
        z=0;
        if(u<69)material=squareStone(u,v,'innerJoint','innerStone',14);
        if(u>64&&Math.abs(v)>=24&&Math.abs(v)<=41)material='gateStone';
      }
      if(u>=72&&u<=86&&Math.abs(v)<=24) {
        z=0;
        material='gateSill';
      }

      for(const [a,b] of streetTrees) {
        const du=Math.abs(u-a),dv=Math.abs(v-b);
        if(du<=7.5&&dv<=8.8) {
          z=u<1005?0:avenueZ;
          material=du>5.2||dv>6.6?'treePit':'treeSoil';
        }
      }
      if(u>=50&&u<=952&&Math.abs(v)<=190.3) {
        z=0;
        if(!walkable.has(material))material='panot';
      }
      return {z,material};
    }

    const level=z=>Math.max(-14,Math.min(14,Math.round(z/cell)));
    const terrain={base:'land',color:colors.streetWalk,colors,walkableMaterials,sample,
      features:[{shape:'area',level:0,material:'approach',points:safe.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const origin=15,half=369,width=half*2+1,area=width*width;
        const grid=createFieldTerrainGrid(half,cell);
        const names=[],palettes={};
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.70,.81,.90,.97,1.03].map(t=>rgb.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palettes[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),h=heights[i]=origin+level(z),slot=palettes[material];
          const shade=Math.min(4,Math.max(1,Math.round(2.63+noise(u/48,v/51)*.58+hash(r,c)*.39)));
          top[i]=slot+shade;
          walls[i]=z>4&&u<14?palettes.terraceWall+1:slot+1;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,top,highest,(r,c,i,h)=>{
          const wall=walls[i];
          return wall===palettes.terraceWall+1&&mod(h+Math.floor(c/8),3)===0?wall+1:wall;
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,isWater() {return false;}};
      },
    };

    const treeShape=[
      'l 0 0 0 -.4 .6 18.4 1.6 tea','l -.3 0 8.5 -5 -1.7 18.5 1.14 wood',
      'l -.2 .4 9.4 5.6 2.1 19.5 1.12 tea','l 0 .2 11 -.2 -6.1 20.6 1.02 wood',
      'e -5 -1 18.2 7.7 7.4 6.9 moss','e 4.4 2 19 8.1 7.5 7.1 moss',
      'e -1 -4.6 21 7.4 6.6 7.2 moss','e -3.9 4.2 20.3 6.4 6.3 6.3 moss',
      'e 2.6 -.9 24.4 7.7 6.8 5.9 moss','e 4.9 -3 24.9 5.7 5.2 5.1 moss',
    ];
    const props=[{label:'ガウディ通りのプラタナス',surface:true,parts:treeShape,
      at:streetTrees.map(([u,v,size],i)=>[u,v,size,heading+(i%4)*22])}];
    return {terrain,props};
  }

  function spainCity({heading,box,rod,oval}) {
    const colors={
      honey:["#a1876e","#c5a686","#dcc1a0"], stucco:["#a2957d","#c6b99c","#ded2b5"],
      terra:["#936e5e","#b48672","#cda38c"], stone:["#948779","#b6a998","#d2c4b0"],
      ochre:["#a48a69","#c5aa80","#deca9c"], rose:["#9b7d77","#bc9a90","#d8b6a6"],
      clay:["#734c43","#9b6957","#bf896e"], tile:["#864e3e","#a8654c","#cf8963"],
      felt:["#807b74","#9e9a90","#bcb6a7"], curb:["#958775","#b7a995","#d6c8b0"],
      trim:["#9b8c7b","#c3b19a","#e0cfb5"], relief:["#8e7463","#a78972","#c3a287"],
      shade:["#655b55","#857871","#a49586"], iron:["#434543","#5e655f","#7c867c"],
      glass:["#485b64","#687d80","#94a099"], shutter:["#616b61","#7b8879","#a0a996"],
      plant:["#616e51","#828d68","#a2a980"], soil:["#898573","#a7a086","#c0b99e"],
      wine:["#855b54","#a77567","#c5917a"], indigo:["#526477","#748895","#97a8ad"],
      canvas:["#938878","#bdb49b","#dcd0b3"], maple:["#876e54","#a68c68","#c9ad85"],
      lamp:["#a59579","#d2ba8d","#eddbb2"],
    };
    const props=[];
    // Surveyed outer faces in field coordinates, including the corners cut toward the junctions.
    const blocks=[
      ["ガウディ通り東側の街区",[[535,-420],[635,-372],[986,-397],[1077,-452],[982,-573],[854,-648],[603,-564],[507,-496]],49],
      ["アシャンプラ東外側の街区",[[210,-491],[290,-445],[483,-530],[594,-647],[555,-794],[470,-861],[266,-778],[177,-622]],46],
      ["カルタヘナ通り西側の街区",[[41,424],[149,395],[283,489],[362,594],[329,749],[232,809],[24,696],[-55,590]],54],
      ["ガウディ通り西側の街区",[[513,453],[597,350],[935,350],[1039,398],[958,539],[858,634],[774,651],[600,562]],51],
      ["アシャンプラ西手前の街区",[[1034,385],[1169,365],[1393,516],[1465,629],[1387,768],[1270,802],[1081,670],[981,544]],57],
    ];
    const mix=(a,b,t)=>a+(b-a)*t;
    const point=(a,b,t)=>a.map((value,i)=>mix(value,b[i],t));

    function model(label,u,v,scale,radius,height,draw,surface=false) {
      const parts=[];
      const local=n=>+(n/scale).toFixed(3);
      const at=([x,y,z])=>[local(v-y),local(x-u),local(z)];
      function mass(a,b,z,h,m,round=0) {
        const p=point(a,b,.5);
        parts.push(box(...at([...p,(z+h)/2]),local((b[1]-a[1])/2),local((b[0]-a[0])/2),
          local((h-z)/2),m,local(round)));
      }
      const bar=(a,b,width,m)=>parts.push(rod(...at(a),...at(b),local(width),m));
      const ell=(x,y,z,rx,ry,rz,m)=>parts.push(oval(...at([x,y,z]),local(ry),local(rx),local(rz),m));
      function slab(points,z,h,m) {
        // Slices on the model lattice keep the surveyed diagonals instead of stair-stepping whole buildings.
        const first=Math.ceil((Math.min(...points.map(p=>p[0]))-u)/scale);
        const last=Math.floor((Math.max(...points.map(p=>p[0]))-u)/scale);
        for(let i=first;i<=last;i++) {
          const x=u+i*scale;
          const crossings=[];
          for(const [j,a] of points.entries()) {
            const b=points[(j+1)%points.length];
            if(x>=Math.min(a[0],b[0]) && x<Math.max(a[0],b[0])) {
              crossings.push(mix(a[1],b[1],(x-a[0])/(b[0]-a[0])));
            }
          }
          crossings.sort((a,b)=>a-b);
          for(let j=0;j+1<crossings.length;j+=2) {
            mass([x-scale*.505,crossings[j]],[x+scale*.505,crossings[j+1]],z,h,m);
          }
        }
      }
      draw({mass,bar,ell,slab});
      props.push({label,parts,at:[[u,v,scale,heading]],bounds:{radius,height},surface});
    }

    const walls=["honey","stucco","terra","stone","ochre","rose"];
    const roofs=["tile","felt","clay","soil"];
    const shopfronts=["shutter","wine","indigo"];
    function blockModel(label,polygon,targetHeight,index) {
      const center=polygon.reduce((sum,p)=>sum.map((n,i)=>n+p[i]/polygon.length),[0,0]).map(Math.round);
      const unit=2;
      const radius=Math.ceil(Math.max(...polygon.flatMap(p=>p.map((x,i)=>Math.abs(x-center[i]))))/unit)+8;
      const winding=Math.sign(polygon.reduce((sum,a,i)=>{
        const b=polygon[(i+1)%polygon.length];
        return sum+a[0]*b[1]-a[1]*b[0];
      },0));
      model(label,...center,unit,radius,42,({mass,slab,bar,ell})=>{
        // These courts contain service roofs and small light wells, with planting where the block opens.
        for(const [j,corner] of polygon.entries()) {
          if(j%3!==index%3)continue;
          const [x,y]=point(center,corner,index===3?.23:.31);
          const w=8+(index+j*3)%8,d=6+(index+j*5)%7;
          mass([x-w,y-d],[x+w,y+d],0,2.1,"curb");
          mass([x-w+2,y-d+2],[x+w-2,y+d-2],1.7,3.4,"soil");
          for(const sign of [-1,1]) {
            bar([x+sign*w*.5,y,2.5],[x+sign*w*.5,y,5],.9,"maple");
            ell(x+sign*w*.5,y,6.3,4.5,4,3.8,"plant");
          }
        }

        for(const [edge,a] of polygon.entries()) {
          const b=polygon[(edge+1)%polygon.length];
          const delta=b.map((q,i)=>q-a[i]),length=Math.hypot(...delta);
          const tangent=delta.map(q=>q/length);
          const normal=[-tangent[1]*winding,tangent[0]*winding];
          const depth=[.49,.55,.43,.57,.48][index];
          const inA=point(a,center,depth),inB=point(b,center,depth);
          const lots=Math.max(1,Math.round(length/(57+(edge+index*4)%11)));
          const along=(s,d=0)=>a.map((q,i)=>q+s*tangent[i]+d*normal[i]);
          const strip=(s,t,d,e,z,h,material)=>slab([
            along(s,d),along(t,d),along(t,e),along(s,e),
          ],z,h,material);
          const axis=(s,d,z)=>[...along(s,d),z];

          for(let lot=0;lot<lots;lot++) {
            const variant=(11*index+5*edge+3*lot)%17;
            const start=lot*length/lots,end=(lot+1)*length/lots,span=end-start;
            const wall=walls[(variant+edge)%walls.length],roof=roofs[(variant+index)%roofs.length];
            const levels=5+(variant+index)%3;
            const roofZ=targetHeight+(levels-6)*5.8+((variant*3)%7-3);
            const floor=(roofZ-10)/levels;
            const mid=(start+end)/2;
            const servicePassage=lot===Math.floor(lots/2)&&lots>2&&edge===(index+4)%8;
            const leftEnd=servicePassage?mid-4:start;
            const rightStart=servicePassage?mid+4:end;

            const highDepth=.7+(variant%4)*.11;
            const rear=(s,t=1)=>point(along(s),point(inA,inB,s/length),highDepth*t);
            function volume(s,t,reach,z,h,material,lip=0) {
              slab([along(s,lip),along(t,lip),rear(t,reach),rear(s,reach)],z,h,material);
            }
            function rearStrip(s,t,first,last,z,h,material) {
              const offset=(f,d)=>rear(f).map((p,i)=>p+normal[i]*d);
              slab([offset(s,first),offset(t,first),offset(t,last),offset(s,last)],z,h,material);
            }
            volume(start,end,1,servicePassage?10:0,roofZ,wall);
            if(servicePassage) {
              volume(start,leftEnd,1,0,10,wall);
              volume(rightStart,end,1,0,10,wall);
            }
            volume(start,end,1,roofZ-.25,roofZ+1.8,"shade",-.9);
            const seam=Math.min(2.6,span*.065);
            slab([along(start+seam,2),along(end-seam,2),rear(end-seam,.93),rear(start+seam,.93)],
              roofZ+1.65,roofZ+3.2,roof);
            strip(start,end,-2.05,2.05,roofZ-2.2,roofZ+.8,"trim");
            if(variant%3!==1) {
              strip(start+2,end-2,-.7,2.6,roofZ+1.9,roofZ+4.6,wall);
              strip(start+2,end-2,-1,3,roofZ+4.35,roofZ+5.5,"trim");
            }

            const retreat=8+(variant%4)*3;
            const hatch=start+span*(.28+variant%4*.11);
            const shed=variant%3===1?13:8;
            strip(hatch-shed,hatch+shed,retreat,retreat+12,roofZ+2.8,roofZ+7.6,variant%2?"stone":wall);
            strip(hatch-shed-1,hatch+shed+1,retreat-1,retreat+13,roofZ+7.4,roofZ+9.8,variant%3?"felt":"tile");
            if(variant%4===1) {
              // A low tile-roofed service bay, with a ridge parallel to the frontage.
              const roofA=start+span*.2,roofB=end-span*.2;
              const depth=17+(variant%3)*3;
              for(let rung=0;rung<5;rung++) {
                strip(roofA,roofB,depth+rung,depth+12-rung,roofZ+1+rung,roofZ+3+rung,"tile");
              }
            }
            if(variant%4===2) {
              strip(start+span*.64,start+span*.72,24,28,roofZ+1.5,roofZ+8.1,"relief");
              strip(start+span*.62,start+span*.74,23,29,roofZ+7.5,roofZ+8.8,"clay");
            }
            // A few rear galeries share a glazed frame and roll-up shades, amid the plainer walls.
            const gallery=index===0&&edge===6&&lot===2 || index===2&&edge===7&&lot===1 ||
              index===3&&edge===1&&(lot===2||lot===4) || index===4&&edge===7&&lot===1;
            const rearBays=Math.max(2,Math.round(span/18));
            rearStrip(start+1,end-1,-1.2,1.8,roofZ-2,roofZ+.85,"trim");
            if(variant%5===2) {
              rearStrip(start+6,end-6,-.8,13,0,9,"stone");
              rearStrip(start+4,end-4,-1.4,15,8.7,11,variant%2?"tile":"felt");
            } else if(variant%5===4) {
              rearStrip(start+span*.23,end-span*.2,0,7,0,18,wall);
              rearStrip(start+span*.22,end-span*.19,-.9,8,17.8,20.1,"clay");
            }
            for(let bay=0;bay<rearBays;bay++) {
              const s=start+(bay+.5)*span/rearBays;
              const width=variant%4===2?3.9:2.9;
              rearStrip(s-width,s+width,-1,1.55,.2,6.1,bay===0?"shade":"glass");
              for(let level=0;level<levels;level++) {
                const z=11+floor*level;
                const top=z+Math.min(4.85,floor-1.65);
                rearStrip(s-width-1,s+width+1,-1.2,1.9,z-.45,top+.4,"trim");
                rearStrip(s-width,s+width,-.8,2.8,z,top,(level+variant)%5===0?"shutter":"glass");
                if((variant+bay)%3===0)rearStrip(s-width-1,s+width+1,-.1,3.3,z-.65,z+.25,"relief");
              }
            }
            if(gallery) {
              const left=start+span*.18,right=end-span*.17;
              rearStrip(left-1,right+1,-.6,3.3,10.5,roofZ-2,"trim");
              for(let level=0;level<levels-1;level++) {
                const z=11+floor*level;
                rearStrip(left,right,1.4,4.4,z+.7,z+floor-1.4,"glass");
                rearStrip(left-1,right+1,1.6,4.1,z-.15,z+.95,"relief");
                for(let pane=1;pane<4;pane++) {
                  const x=mix(left,right,pane/4);
                  rearStrip(x-.72,x+.72,1.5,4.9,z+.95,z+floor-1.28,"trim");
                }
                if((level+lot)%3===0)rearStrip(left,mix(left,right,.49),4.25,5.5,
                  z+floor-3.1,z+floor-1.3,"canvas");
              }
            }

            const bays=Math.max(2,Math.round(span/(variant%4===0?14.5:17.3)));
            for(let bay=0;bay<bays;bay++) {
              const s=start+(bay+.5)*span/bays;
              const shop=variant%3!==1;
              if(!servicePassage || Math.abs(s-mid)>8) {
                const door=bay===bays-1||!shop;
                const width=door?2.7:4.1;
                strip(s-width-1,s+width+1,-.95,1.55,.1,8.2,door?"relief":shopfronts[variant%3]);
                strip(s-width,s+width,-1.5,.8,door?.3:1.1,door?7.6:6.8,door?"shade":"glass");
                if(!door) {
                  strip(s-.7,s+.7,-1.8,.9,1.4,6.7,shopfronts[variant%3]);
                  if(variant%4===3)strip(s-width-1,s+width+1,-3.5,.6,7,8.5,shopfronts[variant%3]);
                }
              }
              for(let level=0;level<levels;level++) {
                const z=11+floor*level;
                const width=variant%5===0?3.85:2.8;
                const top=z+Math.min(4.8,floor-1.25);
                if(variant%3!==2)strip(s-width-1,s+width+1,-1.3,1.2,z-.45,top+.55,variant%3?"trim":"relief");
                strip(s-width,s+width,-2.25,.85,z,top,variant%5===3?"shutter":"glass");
                if((level+variant)%3===0 || variant%5===2&&bay===Math.floor(bays/2)) {
                  const balcony=width+2;
                  strip(s-balcony,s+balcony,-4.2,-.15,z-1.05,z+.45,"trim");
                  bar(axis(s-balcony,-3.6,z+1.65),axis(s+balcony,-3.6,z+1.65),.96,"iron");
                  if(variant%5===1 && bay%2===0)ell(...along(s+1.9,-2.6),z+1.7,1.7,1.3,1.1,"plant");
                }
              }
            }
            strip(start+.5,end-.5,-1.3,1.4,9,10.4,"trim");
            if(variant%3!==1) {
              strip(start+.6,end-.6,-1.2,1.2,10+floor*2-.65,10+floor*2+.6,"relief");
            }
          }
        }
      });
    }
    blocks.forEach(([label,polygon,height],index)=>blockModel(label,polygon,height,index));

    // Falqués' lamps on the avenue have a pale obelisk with a curved, dark iron overhang.
    for(const [u,v,side] of [[596,239,1],[762,275,1],[962,279,1],[628,-274,-1],[762,-314,-1],[954,-324,-1]]) {
      model("ファルケスの街灯 "+u+":"+v,u,v,1.25,14,24,({mass,bar,ell})=>{
        mass([u-3.9,v-3.5],[u+3.9,v+3.5],0,2.4,"stone");
        mass([u-2.9,v-2.4],[u+2.9,v+2.4],2.2,5.1,"trim");
        bar([u,v,4.8],[u,v,13.8],1.7,"trim");
        ell(u,v,14.1,1.35,1.35,2.3,"stone");
        const curve=[[v,9.2],[v,17.9],[v+side*2.8,21],[v+side*6.3,21.7],[v+side*8.9,19.1]];
        for(let i=1;i<curve.length;i++)bar([u,...curve[i-1]],[u,...curve[i]],.83,"iron");
        bar([u,v,13.6],[u,v+side*4.1,18.6],.66,"iron");
        bar([u,v+side*4.1,18.6],[u,v+side*6.8,19.4],.66,"iron");
        ell(u,v+side*8.9,17.8,1.75,1.7,1.9,"lamp");
        ell(u,v+side*8.9,19.6,2,1.95,.86,"iron");
      },true);
    }

    for(const [i,[u,v]] of [[680,301],[810,313],[463,347],[748,-323],[975,-388]].entries()) {
      model("ガウディ通りの歩道テラス "+(i+1),u,v,1.2,19,14,({mass,bar,ell})=>{
        for(const [offset,color] of [[-8,i%2?"wine":"canvas"],[8,i%2?"canvas":"shutter"]]) {
          const x=u+offset;
          bar([x,v,0],[x,v,7.7],.68,"iron");
          ell(x,v,4.2,3.3,3.05,.8,"maple");
          for(const dir of [-1,1]) {
            const y=v+dir*4.3;
            mass([x-1.8,y-1.45],[x+1.8,y+1.45],0,.83,"iron");
            mass([x-1.8,y-1.45],[x+1.8,y+1.45],1.1,2.15,"maple");
            bar([x-1.3,y+dir,1.7],[x-1.3,y+dir,3.6],.57,"iron");
            bar([x+1.3,y+dir,1.7],[x+1.3,y+dir,3.6],.57,"iron");
            bar([x-1.4,y+dir,3.5],[x+1.4,y+dir,3.5],.66,"maple");
          }
          if(i!==2 || offset<0) {
            ell(x,v,7.6,5.5,5.05,1.1,color);
            ell(x,v,8.45,3.7,3.4,.85,color);
          }
        }
      },true);
    }
    return {props,colors};
  }

  const campus=spainCampus(tools), city=spainCity(tools);
  const {terrain,props:terrainProps}=spainTerrain();
  const {fort}=campus;
  const pigments=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
    "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];

  function palette(renderer,colors) {
    const entries=Object.entries(colors);
    if(entries.length>pigments.length) throw new RangeError("断面モデルの色数が上限を超えています");
    const ids=new Map();
    const shades=[0];
    for(const [index,[name,ramp]] of entries.entries()) {
      const id=pigments[index];
      ids.set(name,id);
      const last=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,id)).data);
      for(const [tone,hex] of ramp.entries()) {
        const rgb=Number.parseInt(hex.slice(1),16);
        shades[last-2+tone]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return {shades,parts:recipes=>recipes.map(part=>part.replace(/\S+$/,name=>ids.get(name)??name))};
  }

  function fortStamp(renderer,camera) {
    const {parts,shades}=palette(renderer,campus.colors);
    const shape=renderer.sculpt(parts(fort.parts).join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...shape,pixelColors:shades},camera.heading);
    const direction=camera.heading*Math.PI/180, u=fort.origin-fort.sill;
    const dx=-u*Math.sin(direction),dy=u*Math.cos(direction)*camera.pitch;
    return (ctx,x,y,scale) => {
      const pixel=fort.scale*scale;
      ctx.drawImage(canvas,Math.round(x+dx*scale-shape.frameHalf*pixel),Math.round(y+dy*scale-shape.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function sceneryFrames(renderer,fallback,assets) {
    const recipes=new Map(assets.map(asset=>[asset.label,asset]));
    const frames=new Map();
    return (label,angle,projectedSize,stretch=1)=>{
      const asset=recipes.get(label);
      if(!asset) return fallback(label,angle,projectedSize,stretch);
      const resolution=fieldSceneryResolution(projectedSize);
      const key=[label,angle,resolution,stretch].join("/");
      if(!frames.has(key)) {
        const bounds=asset.bounds&&{...asset.bounds,radius:Math.ceil(asset.bounds.radius*Math.max(1,stretch))};
        const sprite=renderer.sculpt(asset.parts.join(";"),resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...sprite,pixelColors:asset.shades},angle,{depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  registerRegionalField({
    country:"eu",id:4,key:"spain",place:"スペイン",name:"サン・パウ旧病院とガウディ通り",
    site:"バルセロナ、サン・パウ旧病院（Recinte Modernista de Sant Pau）",
    landmark:"サン・パウ旧病院の街路側の公開鉄門",
    description:"煉瓦の柱に挟まれた鉄門から、クレアレット通りとカルタヘナ通りの交差点を渡ってガウディ通りへ。斜めの歩行者通りの両側に、角を切った街区が続く。門内では石段の先に時計塔が立ち、左右の翼の奥に色瓦の病棟が並ぶ。進軍面は緩い坂をならし、横断と石敷きの歩道をつないだ。",
    sources:[
      ["サン・パウ旧病院・公開する鉄門の正面写真","https://santpaubarcelona.org/wp-content/uploads/2023/04/politica_turisme_responsable_eng.pdf#page=1"],
      ["サン・パウ旧病院・管理館と病棟列の航空写真","https://santpaubarcelona.org/wp-content/uploads/2025/08/Cataleg-Espais-SPRM-2025-ENG_compressed-opt.pdf#page=38"],
      ["カタルーニャ建築家協会・管理館の修復","https://www.arquitecturacatalana.cat/ca/obres/rehabilitacio-del-pavello-de-ladministracio-de-lhospital-de-la-santa-creu-i-de-sant-pau"],
      ["カタルーニャ建築家協会・時計塔の石材と文字盤の修復","https://www.arquitecturacatalana.cat/ca/obres/restauracio-de-la-torre-del-rellotge-de-lhospital-de-la-santa-creu-i-sant-pau"],
      ["バルセロナ市・交差点とガウディ通りの街区図","https://media-edg.barcelona.cat/wp-content/uploads/2024/12/04141656/p2405-ega-sagrfam-1.pdf#page=30"],
      ["バルセロナ観光局・ガウディ通りと街灯","https://www.barcelonaturisme.cat/wv3/en/page/1238/avinguda-gaudi.html"],
      ["カタルーニャ地図地質研究所・2025年版正射","https://www.icgc.cat/es/Geoinformacion-y-mapas/Servicios-en-linea-Geoservicios/WMS-Ortoimagenes/WMS-Ortofoto-Territorial"],
      ["カタルーニャ地図地質研究所・2022年バルセロナ都市圏LiDAR","https://www.icgc.cat/ca/Geoinformacio-i-mapes/Geoinformacio-en-linia-Geoserveis/WMS-Elevacions/WMS-Elevacions-territorial"],
    ],
    terrain,fort:fort.parts,fortScale:fort.scale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const assets=[campus,city].flatMap(({props,colors})=>{
        const {parts,shades}=palette(renderer,colors);
        return props.map(prop=>({...prop,parts:parts(prop.parts),shades}));
      });
      const scenery=createFieldScenery(ground,sceneryFrames(renderer,sceneryFrame,assets),terrain.color,art.camera.pitch);
      for(const {label,parts,at,surface,angle:facing=heading} of [...terrainProps,...assets]) {
        model(label,parts,facing,surface);
        for(const [u,v,size,angle=facing,motion,stretch] of at) scenery.place(label,u,v,size,angle,motion,stretch);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,drawEnemyFort:fortStamp(renderer,art.camera)};
    },
  });
})();
