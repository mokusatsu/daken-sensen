"use strict";

(() => {
  const heading = 309;
  const sill = 76, pivotU = -4, pivotV = -24, fortScale = 1.72;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,a,b,c,r,material) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const colors = {
    ash:["#62645e","#85877e","#a4a395"],
    steel:["#7a7d73","#a9a89b","#c5c3b4"],
    iv:["#908470","#b6a586","#d2bb95"],
    wood:["#8e795d","#ae9471","#cab087"],
    tan:["#a19070","#c1aa85","#d6be95"],
    gold:["#776b53","#9c8b6b","#bbaa83"],
    tea:["#684f43","#8a6755","#a57b65"],
    deep:["#444c44","#636b60","#777e70"],
    moss:["#606754","#7c826a","#959b7c"],
    lime:["#757657","#909275","#a7a989"],
    ink:["#303835","#3d4843","#59605a"],
    sea:["#445c59","#627b73","#8a9c8a"],
    sky:["#40566a","#57748c","#788fa0"],
    ice:["#577374","#779b95","#a6b6a7"],
    slate:["#323b3b","#526160","#75837b"],
    apr:["#5e5947","#807260","#a5997c"],
    foam:["#9a9181","#bfb7a4","#d5cabb"],
    red:["#863d38","#b55047","#d86b60"],
  };

  function hakid() {
    const parts = [];
    const precise = n => Number(n.toFixed(3));
    const local = (u,v,z) => [(pivotV-v)/fortScale,(u-pivotU)/fortScale,z/fortScale].map(precise);
    function panel(u0,u1,v0,v1,z0,z1,mat,round=0) {
      parts.push(box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        ...[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(n=>precise(n/fortScale)),mat,precise(round/fortScale)));
    }
    function bead(a,b,r,mat) {
      parts.push(rod(...local(...a),...local(...b),precise(r/fortScale),mat));
    }
    function inset(u,v,z,w,h,glass) {
      panel(u-2.8,u+.15,v-w/2-1.35,v+w/2+1.35,z-1.65,z+h+1.35,"ink");
      panel(u-.3,u+.72,v-w/2,v+w/2,z,z+h,glass);
      panel(u+.35,u+1.3,v-w/2,v+w/2,z+h*.63,z+h*.63+1.25,"deep");
    }

    // 2002年棟の細長いカフェ。展望台側へ折れ、低い屋根の下に窓が続く。
    panel(-68,35,-150,-29,0,22.4,"ash");
    panel(-67,34,-145,-34,1,21.8,"steel");
    panel(-70,37,-152,-28,21.6,24.3,"deep");
    panel(-67,34,-148,-32,24.1,25.55,"moss");
    panel(-59,23,-142,-43,25.15,25.9,"deep");
    panel(32.9,36.7,-149,-30,0,2.2,"ash");
    for(const v of [-143,-126,-111,-95,-80,-65]) {
      inset(35.55,v,3.4,11.15,14.8,v%2 ? "slate" : "sea");
      panel(35.7,36.9,v-.86,v+.86,3.9,18.1,"steel");
    }
    panel(-51,-10,-150.8,-148.5,3.25,20.8,"ink");
    panel(-48,-12,-152,-150,4.4,19.5,"sea");
    for(const u of [-47,-35,-23,-13]) panel(u-.8,u+.8,-152.5,-150,4.1,19.8,"steel");
    panel(29,43,-154,-132,21.3,23.1,"deep");

    // 2018年増築部の展示棟。縦板の正面と低い片流れを残す。
    panel(-41,69,25,99,0,34.4,"wood");
    panel(-39,71,27,97,0,3.2,"ash");
    for(let i=0;i<15;i++) {
      const v=25+i*5, z=38.1+.027*(v-25);
      const mat=i%5===1 ? "iv" : i%4===2 ? "tan" : "wood";
      panel(69.5,72,v+.42,Math.min(v+4.37,101),3.2,z-.85,mat);
      panel(-42,70.4,v,Math.min(v+5.42,101),33.2,z+.23,"wood");
      panel(-43,71,v,Math.min(v+5.42,102),z-.35,z+1.48,"deep");
    }
    panel(69.1,72.4,25,101,38,40.2,"tea");
    panel(-41.9,71.2,99.8,102,39.2,41.3,"deep");
    for(let u=-39;u<=67;u+=4.95) {
      const mat=Math.round(u*10)%6<1 ? "iv" : "tan";
      panel(u,u+4.1,98.7,101.3,2.8,39.8,mat);
    }
    panel(18,67,81,101.8,0,21.8,"wood");
    inset(71.35,88.7,3,10.75,14.65,"slate");
    panel(68.4,74.1,80.6,97.1,19.9,22.6,"gold");

    // 主玄関の右は打放しコンクリート。円い公園章と黒い二段の銘板。
    panel(8,67.6,-61,-20,0,30.8,"steel");
    panel(65.6,69.2,-61.4,-20,0,2.5,"ash");
    panel(65.1,69.8,-61.9,-19.9,29.6,31.15,"tea");
    bead([68.3,-47.6,2.6],[68.3,-47.6,30],.67,"ash");
    for(const v of [-56,-50,-42,-34,-26]) {
      for(const z of [4.4,10.7,27.9]) bead([67.9,v,z],[68.7,v,z],.55,"ash");
    }
    parts.push(oval(...local(69.2,-33.7,16.1),3.9,1.26,3.9,"red"));
    panel(69.8,73,-39.15,-28.25,15.5,16.7,"foam");
    panel(69.8,73,-34.3,-33.1,10.75,21.5,"foam");
    for(const [v0,v1,z] of [[-44,-40,25.2],[-38.3,-24.65,25.2],[-42.3,-36.1,23],[-34.5,-27.8,23]]) {
      panel(67.9,71.4,v0,v1,z-.7,z+.7,"ink");
    }

    // 浅い赤褐色の庇とガラスの玄関。実際に開く中央だけ舗装が見通せる。
    panel(-5,66,-21.1,25.7,21.2,25.8,"deep");
    panel(-7,58,-20.6,-8.2,0,21.6,"ash");
    panel(-7,58,8.4,24.8,0,21.6,"ash");
    panel(-7,21,-8.2,8.4,0,21.6,"ink");
    panel(49,68,-20.1,-8.2,0,21.5,"ink");
    panel(49,68,8.4,25.7,0,21.5,"ink");
    for(const [v0,v1,mat] of [[-20,-14.7,"sea"],[-13.6,-8.2,"ice"],[8.5,15.6,"sea"],[16.7,23.5,"ice"]]) {
      panel(67.2,70.5,v0,v1,2,14.1,mat);
      panel(68.3,70.6,v0,v1,15.9,22.9,"ice");
    }
    panel(66,70.9,-8.5,8.5,16,23.1,"sea");
    panel(27,66.5,-7.7,7.7,0,1.55,"apr");
    panel(65.2,69.4,-20.8,24.9,14.1,15.55,"ink");
    for(const v of [-20.25,-13.9,-8.05,8.25,16.1,23.5]) {
      panel(69.2,71.4,v-.68,v+.68,0,23.5,Math.abs(v)>18 ? "ink" : "gold");
    }
    panel(63,78,-23,26.5,23.4,26.3,"ink");
    panel(63,78.4,-23,26.5,26.1,29.9,"tea");
    panel(63,78.55,-22.8,26.5,26.15,27.05,"gold");
    panel(65.2,77.4,-22.15,25.7,28.9,30.1,"tea");
    bead([77.7,3.3,29.2],[67.5,3.3,29.2],.46,"gold");
    panel(68.1,70.1,9.6,12.8,9.7,10.9,"foam");
    panel(69.7,71.4,8.5,11.5,6.5,7.5,"steel");
    return parts;
  }

  const fort = hakid();
  const fortBounds = {radius:79,height:35};
  function palette(renderer) {
    const table = [0];
    for(const [name,tones] of Object.entries(colors)) {
      const light = Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      for(let i=0;i<tones.length;i++) {
        const rgb = Number.parseInt(tones[i].slice(1),16);
        table[light-2+i] = (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    return table;
  }

  function fortStamp(renderer,camera,pixelColors) {
    const theta = camera.heading*Math.PI/180;
    const x0 = -(pivotU-sill)*Math.sin(theta)-pivotV*Math.cos(theta);
    const y0 = ((pivotU-sill)*Math.cos(theta)-pivotV*Math.sin(theta))*camera.pitch;
    const sprite = renderer.sculpt(fort.join(";"),1,1,fortBounds);
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas,{...sprite,pixelColors},camera.heading);
    return (ctx,x,y,scale) => {
      const dot = scale*fortScale;
      ctx.drawImage(canvas,Math.round(x+x0*scale-sprite.frameHalf*dot),
        Math.round(y+y0*scale-sprite.floor*dot),
        Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function forecourt() {
    const props=[];
    const posts=[], sections=[];
    const railEdges=[[[35,-226],[58,-244],[91,-254],[116,-251],[136,-235]],
      [[136,-235],[121,-217],[78,-195]]];
    for(const edge of railEdges) {
      posts.push([...edge[0],1,heading]);
      for(let i=1;i<edge.length;i++) {
        const [u,v]=edge[i-1], [a,b]=edge[i], du=a-u, dv=b-v;
        const length=Math.hypot(du,dv), count=Math.ceil(length/10);
        const angle=heading+Math.atan2(du,-dv)*180/Math.PI;
        for(let j=0;j<count;j++) {
          const t=(j+.5)/count;
          sections.push([u+du*t,v+dv*t,1,angle,null,length/(count*10)]);
          if(j===count-1 || j%2===1) posts.push([u+du*(j+1)/count,v+dv*(j+1)/count,1,heading]);
        }
      }
    }
    props.push({
      label:"展望台の鋼の支柱",parts:[rod(0,0,0,0,0,8.4,.78,"ink"),box(0,0,.3,1.05,1.05,.51,"ash")],
      at:posts,surface:true,
    },{
      label:"展望台の細い横桟",parts:[rod(-5.1,0,8,5.1,0,8,.61,"ink"),rod(-5.1,0,4,5.1,0,4,.53,"ash")],
      at:sections,surface:true,
    });

    const wall=[box(0,0,1.7,4.55,20,1.72,"deep",.6),box(0,0,3.44,3.5,17,.62,"moss",.75)];
    for(let i=0;i<9;i++) {
      const y=-18+i*4.4, mat=i%3===1 ? "ash" : i%3===0 ? "deep" : "apr";
      for(const x of [-3.9,3.9]) {
        wall.push(oval(x,y,1.42,1.3,2.3,1.47,mat));
        wall.push(oval(x*.91,y+.75,2.83,1.38,2.1,1.25,"ash"));
      }
      wall.push(oval(.8*Math.sin(i*3),y,4,3.45,2.65,1.04,i%3===0?"lime":"moss"));
    }
    props.push({
      label:"前庭脇の溶岩石積みの植栽縁",parts:wall,at:[[150,210,1.07,heading]],surface:true,
    },{
      label:"P1駐車場の案内標",at:[[725,254,1.2,heading]],surface:true,
      parts:[box(0,0,.35,1.37,1.05,.62,"ash"),rod(0,0,0,0,0,10.45,.82,"ash"),
        box(0,0,10.5,5,1.08,3.85,"ink",.45),box(0,1,10.5,4.42,.67,3.39,"sky",.35),
        rod(-3.03,1.65,8.5,-3.03,1.65,12.2,.57,"foam"),
        rod(-3.03,1.65,12.2,-.97,1.65,12.2,.56,"foam"),
        rod(-.97,1.65,12.2,-.97,1.65,10.6,.54,"foam"),
        rod(-.97,1.65,10.6,-3.03,1.65,10.6,.54,"foam"),
        rod(1.5,1.65,11.4,2.67,1.65,12.37,.6,"foam"),
        rod(2.67,1.65,12.37,2.67,1.65,8.5,.6,"foam")],
    });
    const bayAngle=heading+Math.atan2(28,13)*180/Math.PI;
    function parkedCars(label,paint,points) {
      const parts=[
        box(0,0,2.6,4.4,10.9,1.85,paint,1.5),
        box(0,1.3,4.65,3.64,5.8,1.83,"slate",1.2),
        box(0,1.55,6.25,3.32,4.1,.67,paint,1.16),
        box(0,7.93,3.67,3.9,2.1,.69,paint,.75),
      ];
      for(const x of [-3.7,3.7]) {
        for(const y of [-6.4,6.5]) {
          parts.push(oval(x,y,1.34,1.1,1.41,1.4,"ink"),box(x,y,.42,.95,1.08,.47,"ink",.2));
        }
        parts.push(box(x,9.85,3.15,.75,.66,.58,"foam"),
          box(x,-9.76,3.08,.75,.63,.54,"red"));
      }
      props.push({label,parts,at:points.map(([u,v,reversed])=>[u,v,1,bayAngle+(reversed?180:0)])});
    }
    parkedCars("P1に駐車した淡色の小型車","foam",[[302,291,false],[627,348,true]]);
    parkedCars("P1に駐車した青灰色の小型車","steel",[[344,303,true],[669,360,false]]);
    parkedCars("P1に駐車した赤褐色の小型車","tea",[[386,315,false]]);
    return props;
  }

  const forecourtProps=forecourt();
  function forecourtFrames(renderer,fallback,pixelColors) {
    const recipes=new Map(forecourtProps.map(prop=>[prop.label,{source:prop.parts.join(";"),surface:prop.surface}]));
    const frames=new Map();
    return (label,angle,projectedSize,stretch=1) => {
      const recipe=recipes.get(label);
      if(!recipe) return fallback(label,angle,projectedSize,stretch);
      const resolution=Math.max(1/8,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key=`${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const sprite=renderer.sculpt(recipe.source,resolution,stretch);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...sprite,pixelColors},angle,{depth:true,surface:recipe.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:sprite.frameHalf,y:sprite.floor});
      }
      return frames.get(key);
    };
  }

  // 地形
  function icelandTerrain() {
    const cell=29/8, yaw=309*Math.PI/180;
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
      const a=Math.floor(u), b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }
    const colors={
      flagBasalt:'#6a6a63', flagWarm:'#7d786d', flagGray:'#737670', flagJoint:'#aaa697',
      compactGravel:'#bab49c', trackLight:'#c4bda4', trackShoulder:'#a5a18a', dryMoss:'#a3a381',
      paving:'#8a8e82', asphalt:'#757c76', asphaltOld:'#7f857a', parkingLine:'#dad5b9',
      parkingCurb:'#aaa893', turnout:'#96988a',
      overlook:'#b2ab94', overlookSeam:'#a29d89', trailStone:'#d1c3a4', trailGravel:'#c4b898', trailRim:'#807a66',
      meadow:'#929a76', meadowShade:'#838d69', moss:'#889575', dryGrass:'#a29f74', dwarfMoss:'#778668',
      lavaCap:'#6b6c61', basalt:'#545b55', basaltFace:'#65645e', basaltSplit:'#3d4543', lichen:'#8a8971',
      scree:'#909080', riftFloor:'#809373', floorGravel:'#9eaa8a', valleyMeadow:'#899578', lakeDistance:'#779794',
    };
    const walkableMaterials=['ground','flagBasalt','flagWarm','flagGray','flagJoint','compactGravel','trackLight','trackShoulder',
      'dryMoss','paving','asphalt','asphaltOld','parkingLine','parkingCurb','turnout',
      'overlook','overlookSeam','trailStone','trailGravel','trailRim'];
    const walkable=new Set(walkableMaterials);
    const rocky=new Set(['lavaCap','basalt','basaltFace','basaltSplit','lichen','scree']);

    const nearLip=[[-690,-225],[-330,-247],[-147,-240],[-54,-251],[30,-241],[119,-264],
      [201,-252],[247,-263],[298,-286],[432,-297],[548,-320],[627,-314],[744,-355],[860,-368],
      [997,-409],[1200,-461],[1510,-518],[1870,-575]];
    const nearToe=[[-690,-249],[-330,-270],[-147,-267],[-54,-283],[30,-266],[119,-283],
      [201,-278],[247,-289],[298,-304],[432,-327],[548,-341],[627,-344],[744,-377],[860,-398],
      [997,-430],[1200,-481],[1510,-543],[1870,-607]];
    const farLip=nearLip.map(([u,v],i)=>[u,v-126-(i%3)*9-(u>=-147&&u<933?38:0)]);
    const farToe=farLip.map(([u,v],i)=>[u,v+21+(i%2)*5]);
    const plaza=[[64,-42],[102,-62],[159,-112],[298,-177],[505,-181],[695,-173],[860,-176],
      [962,-119],[1034,-86],[1115,-42],[1140,39],[1045,123],[954,161],[812,169],[621,153],[497,174],
      [263,151],[121,81],[65,45]];
    const forecourt=[[60,-48],[102,-68],[156,-103],[205,-142],[251,-134],[276,-88],[255,-56],
      [268,-4],[251,39],[236,94],[214,129],[125,79],[62,49]];
    const p1=[[742,-25],[804,-49],[932,-52],[1040,-8],[1068,62],[1024,115],[953,134],[910,109],[855,59],[816,24]];
    const apron=[[54,-89],[106,-123],[120,-166],[104,-206],[54,-218],[31,-133]];
    const overlook=[[13,-199],[35,-226],[58,-244],[91,-254],[116,-251],[136,-235],[121,-217],[78,-195],[39,-191]];
    const upperTrail=[[91,-19,0],[104,-57,0],[105,-91,0],[96,-133,0],[81,-173,0],[76,-221,0]];
    const lowerTrail=[[76,-218,0],[75,-232,0],[48,-239,0],[48,-261,-5],[20,-274,-10],[12,-288,-17.5],
      [-4,-298,-25],[-20,-304,-29],[-56,-315,-29],[-110,-330,-29],[-165,-325,-29],
      [-235,-310,-29],[-324,-314,-29],[-574,-311,-29]];
    const gravelRoute=[[151,4,0],[245,-11,0],[398,-8,0],[548,13,0],[678,10,0],[770,-16,0],[864,-20,0],[931,-6,0],[1011,36,0]];
    const lotA=[[247,236],[343,238],[449,285],[472,363],[408,411],[310,383],[218,326]];
    const lotB=[[544,278],[654,281],[781,331],[824,417],[744,462],[623,446],[540,386]];
    const triangle=[[180,227],[207,211],[247,209],[265,221],[282,267],[247,279],[212,263],[193,250]];
    const island2=[[434,252],[481,228],[532,245],[556,278],[515,304],[477,284]];
    const hummocks=[
      [[-215,94],[-124,122],[-103,196],[-176,239],[-262,194],[-273,138]],
      [[183,218],[273,204],[352,254],[344,303],[258,329],[170,267]],
      [[384,340],[425,276],[497,272],[526,330],[483,389],[438,395]],
      [[534,426],[671,392],[744,408],[709,467],[613,498],[568,484]],
      [[831,278],[894,242],[983,250],[1046,311],[980,362],[867,331]],
      [[1006,402],[1128,352],[1240,369],[1335,451],[1260,508],[1140,507]],
      [[1067,-221],[1212,-207],[1305,-132],[1380,-159],[1282,-268],[1157,-288]],
    ];
    const verges=[
      [[239,103],[319,92],[405,102],[472,127],[540,128],[599,150],[509,181],[303,169],[228,151]],
      [[269,-132],[384,-153],[512,-173],[624,-160],[710,-112],[654,-92],[504,-125],[410,-96],[347,-113],[283,-87]],
      [[661,97],[764,94],[822,116],[922,111],[988,139],[951,173],[798,171],[711,160]],
    ];

    function lineAt(points,u) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const [a,x]=points[i-1],[b,y]=points[i];
      return mix(x,y,clamp((u-a)/(b-a)));
    }
    function patch(points,edge=4) {
      const loU=Math.min(...points.map(([u])=>u)),hiU=Math.max(...points.map(([u])=>u));
      const loV=Math.min(...points.map(([,v])=>v)),hiV=Math.max(...points.map(([,v])=>v));
      const segments=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],dx=a-u,dy=b-v;
        return {u,v,b,dx,dy,span:dx*dx+dy*dy};
      });
      return (u,v)=>{
        if(u<loU||u>hiU||v<loV||v>hiV)return 0;
        let inside=false, d=edge*edge;
        for(const p of segments) {
          if((p.v>v)!==(p.b>v)&&u<p.u+(v-p.v)*p.dx/p.dy)inside=!inside;
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.span);
          d=Math.min(d,(a-p.dx*t)**2+(b-p.dy*t)**2);
        }
        return inside?ease(Math.sqrt(d)/edge):0;
      };
    }
    function path(points,range) {
      const tile=84,index=new Map();
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],dx=a-u,dy=b-v,len=dx*dx+dy*dy;
        const segment={u,v,z,dx,dy,len,dz:h-z};
        for(let r=Math.floor((Math.min(u,a)-range)/tile);r<=Math.floor((Math.max(u,a)+range)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-range)/tile);c<=Math.floor((Math.max(v,b)+range)/tile);c++) {
            const key=r*128+c;
            if(!index.has(key))index.set(key,[]);
            index.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let best=range*range,result=null;
        for(const p of index.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.len);
          const d=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),z:p.z+t*p.dz};
        }
        return result;
      };
    }

    const flatPlaza=patch(plaza,8),lavaPlaza=patch(forecourt,7),nearParking=patch(p1,7);
    const overlookTop=patch(overlook),overlookSupport=path([...overlook,overlook[0]],5.6);
    const apronTop=patch(apron,5),viewTrail=path(upperTrail,15),riftTrail=path(lowerTrail,28),dryTravel=path(gravelRoute,23);
    const p1Pedestrian=path([[145,48,0],[161,115,0],[180,181,0],[197,199,0],[253,218,0],[333,237,0],
      [418,253,0],[540,261,0],[675,294,0],[790,323,0],[889,384,0],[1056,465,0]],14);
    const p1Drive=path([[1170,412,0],[1051,397,0],[936,396,0],[829,399,0],[747,421,0],[625,424,0],
      [541,403,0],[471,364,0],[398,358,0],[306,345,0],[229,326,0],[177,298,0]],25);
    const spur=path([[237,325,0],[216,290,0],[184,265,0],[143,252,0],[108,218,0],[103,177,0],[129,119,0]],18);
    const planterBase=patch([[124,201],[176,201],[176,218],[124,218]],3);
    const lots=[patch(lotA,5),patch(lotB,5)];
    const islands=[patch(triangle,14),patch(island2,15)];
    const rises=hummocks.map(points=>patch(points,24)),dryEdges=verges.map(points=>patch(points,10));
    const distantWater=patch([[417,-1032],[676,-892],[957,-787],[1264,-755],[1593,-811],[1753,-1020],[1604,-1178]]);

    function flagstone(u,v) {
      const x=u/19,y=v/16,a=Math.floor(x),b=Math.floor(y);
      let first=Infinity,second=Infinity,grain=0;
      for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++) {
        const g=hash(i,j),dx=x-i-.20-.61*g,dy=y-j-.20-.61*hash(j+37,i-18);
        const d=dx*dx+dy*dy;
        if(d<first){second=first;first=d;grain=g;}
        else if(d<second)second=d;
      }
      if(Math.sqrt(second)-Math.sqrt(first)<.121)return 'flagJoint';
      return grain<.31?'flagWarm':grain<.65?'flagBasalt':'flagGray';
    }
    function parkingLine(u,v,a,b,count) {
      const x=u-a,y=v-b,row=(28*x-13*y)/510,bay=(21*y-6*x)/510;
      return row>=-.17&&row<=count+.17&&bay>=.03&&bay<1.22&&Math.abs(row-Math.round(row))<.17;
    }
    function landform(u,v) {
      const deep=noise(u/136+8,v/123+9), short=noise(u/43-3,v/35+2), grain=noise(u/17,v/16);
      const split=(noise(u/27,4)-.5)*13, terrace=(noise(u/58,22)-.5)*9;
      const lip=lineAt(nearLip,u)+split, toe=lineAt(nearToe,u)+terrace;
      const far=lineAt(farLip,u)+(noise(u/35,9)-.5)*14;
      const beyond=lineAt(farToe,u)+(noise(u/49,21)-.5)*11;
      const saddle=14*ease((u+270)/84)*(1-ease((u-2)/54));
      const brokenHead=Math.max(0,noise(u/31+14,1)-.43)*24;
      if(v>=lip) {
        const shore=v-lip, outcrop=1-ease((shore-7)/42);
        const z=(deep-.48)*6.5-saddle*(1-ease((shore-12)/43))+outcrop*brokenHead;
        const material=saddle>6&&shore<28?(grain>.43?'scree':'basalt'):
          shore<15&&grain<.30?'basaltSplit':outcrop*short>.36?grain>.72?'lichen':'lavaCap':
          deep>.64?'dryGrass':deep<.36?'meadowShade':short>.60?'moss':'meadow';
        return {z,material};
      }
      if(v>=toe) {
        const face=clamp((v-toe)/(lip-toe)), step=clamp(face*.98+(.5-short)*.20);
        const z=-29+(29-saddle+brokenHead*.85)*ease(step)+(face>.72?3.5*deep:0);
        const material=face<.31&&short>.45?'scree':grain<.25?'basaltSplit':short>.68?'lichen':'basaltFace';
        return {z,material};
      }
      if(v>=beyond) {
        const edge=Math.min(toe-v,v-beyond);
        const material=edge<17&&short>.40?'scree':short>.67?'floorGravel':short<.28?'dwarfMoss':'riftFloor';
        return {z:-29,material};
      }
      if(v>=far) {
        const face=clamp((beyond-v)/(beyond-far));
        const notch=8*ease((.58-noise(u/47,18))/.36);
        const z=-29+(17-notch)*ease(face)+(grain-.5)*3.2*face;
        const material=face<.30&&short>.50?'scree':grain<.28?'basaltSplit':short>.71?'lichen':'basalt';
        return {z,material};
      }
      if(distantWater(u,v)>.05)return {z:-51,material:'lakeDistance'};
      const terraceFall=ease((far-v-30)/390),z=mix(-12,-45,terraceFall)+(deep-.5)*8;
      const material=deep>.55?'valleyMeadow':short>.66?'lichen':deep<.34?'meadowShade':'moss';
      return {z,material};
    }

    function sample(u,v) {
      let {z,material}=landform(u,v);
      const rough=noise(u/22-4,v/19+1),clumps=noise(u/52+4,v/39-9);
      for(const rise of rises) {
        const w=rise(u,v);
        if(w<=0)continue;
        z+=w*(4+4*rough+3*clumps);
        if(w>.28)material=rough>.65?'basalt':rough>.52?'lichen':clumps>.58?'dryGrass':'moss';
      }
      const flat=flatPlaza(u,v);
      if(flat>.05) {
        z=mix(z,0,flat);
        material=flat>.55?(clumps>.68?'trackShoulder':'compactGravel'):'trackShoulder';
      }
      if(dryEdges.some(region=>region(u,v)>.12)) {
        z=0;
        material=rough>.58?'trackShoulder':'dryMoss';
      }
      const lotAWeight=lots[0](u,v),lotBWeight=lots[1](u,v),lot=Math.max(lotAWeight,lotBWeight);
      if(lot>.05) {
        z=0;
        material=(lotAWeight>.20&&parkingLine(u,v,263,267,7)||lotBWeight>.20&&parkingLine(u,v,567,318,7))
          ?'parkingLine':lot<.75?'parkingCurb':clumps>.57?'asphaltOld':'asphalt';
      }
      if(nearParking(u,v)>.13) {
        z=0;
        material=clumps>.65?'turnout':'paving';
      }
      const travel=dryTravel(u,v);
      if(travel?.d<18) {
        z=0;
        material=travel.d<12?'trackLight':'trackShoulder';
      }
      const drive=p1Drive(u,v)??spur(u,v);
      if(drive&&drive.d<19&&lot<.2) {
        z=mix(z,drive.z,1-ease((drive.d-11)/8));
        material=drive.d<13?'asphaltOld':'parkingCurb';
      }
      for(const island of islands) {
        const w=island(u,v);
        if(w<.05)continue;
        z=mix(0,5+11*rough,w);
        material=w<.22?'parkingCurb':rough>.55?'basalt':rough>.40?'lavaCap':clumps>.61?'dryGrass':'dwarfMoss';
      }
      const foot=p1Pedestrian(u,v);
      if(foot) {
        z=mix(z,0,1-ease((foot.d-5)/8));
        if(foot.d<7.2)material=foot.d<5?'trailGravel':'trackShoulder';
      }
      if(planterBase(u,v)>.05) {
        z=0;
        material='dryMoss';
      }
      if(apronTop(u,v)>.09||viewTrail(u,v)?.d<7.6||lavaPlaza(u,v)>.12) {
        z=0;
        material=flagstone(u,v);
      }
      const ramp=riftTrail(u,v);
      if(ramp) {
        const halfWidth=u>=-150&&u<=51?11:8.5;
        z=mix(z,ramp.z,1-ease((ramp.d-halfWidth)/14));
        if(ramp.d<halfWidth)material=u> -43?'trailStone':'trailGravel';
        else if(ramp.d<halfWidth+4)material='trailRim';
      }
      if(overlookTop(u,v)>0||overlookSupport(u,v)) {
        z=0;
        material=mod(u-.27*v,17)<2?'overlookSeam':'overlook';
      }
      if(u>=-73&&u<=78&&v>=-158&&v<=106) {
        z=0;
        if(!walkable.has(material))material='flagGray';
      }
      if(u>=50&&u<=949&&Math.abs(v)<=190.2) {
        z=0;
        if(!walkable.has(material))material=rough>.62?'trackShoulder':'dryMoss';
      }
      return {z,material};
    }

    const level=z=>Math.max(-20,Math.min(12,Math.round(z/cell)));
    const terrain={base:'land',color:colors.meadow,colors,walkableMaterials,sample,
      features:[{shape:'area',level:0,material:'compactGravel',points:plaza.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const origin=18,half=374,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palettes={},names=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=[.65,.76,.86,.94,1,1.07].map(t=>rgb.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palettes[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
        }
        const heights=new Uint8Array(area),top=new Uint16Array(area),walls=new Uint16Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),h=heights[i]=origin+level(z),slot=palettes[material];
          const coarse=noise(u/57+5,v/55),grain=hash(r,c);
          const tone=Math.min(5,Math.max(1,Math.round((walkable.has(material)?3.45:2.84)+coarse*.8+grain*.42)));
          top[i]=slot+tone;
          walls[i]=rocky.has(material)?palettes.basaltFace:slot+1;
          if(z> -8&&Math.abs(v-lineAt(nearLip,u))<30&&!walkable.has(material))walls[i]=palettes.basaltFace;
          if(z< -9&&z> -27&&Math.abs(v-lineAt(farLip,u))<21)walls[i]=palettes.basaltFace;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,top,highest,(r,c,i,h)=>{
          if(walls[i]!==palettes.basaltFace)return walls[i];
          const crack=hash(Math.floor(r/2),Math.floor(c/5));
          if(crack<.23)return palettes.basaltSplit+1;
          return palettes.basaltFace+(mod(h+(crack>.71?1:0),4)===1?1:crack>.60?4:3);
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,isWater(u,v) {return materialAt(u,v)==='lakeDistance';}};
      },
    };

    const plants=new Set(['meadow','meadowShade','moss','dryGrass','dwarfMoss','lichen','lavaCap']);
    const chosen=[];
    const groups=[[-194,163,6,40],[-117,192,5,34],[206,247,6,27],[259,257,5,22],
      [467,292,5,22],[513,304,6,33],[570,465,5,41],[690,452,6,40],[882,296,8,47],
      [936,318,6,40],[1038,415,7,59],[1120,450,6,64],[242,-216,6,35],[408,-245,8,42],
      [554,-275,6,33],[684,-288,6,39],[845,-330,4,44],[116,-421,4,47],[375,-493,6,66],
      [615,-504,6,51],[803,-574,7,68],[1008,-625,6,58]];
    for(const [index,[u,v,count,spread]] of groups.entries()) {
      for(let i=0;i<count;i++) {
        const x=u+(hash(index*9,i)-.5)*spread,y=v+(hash(i,index+13)-.5)*spread;
        const size=.65+hash(index,i+6)*.56;
        const a=500+Math.round((x-500)/cell)*cell,b=Math.round(y/cell)*cell;
        if(x>48&&x<952&&Math.abs(y)<203+9*size)continue;
        if(x> -77&&x<86&&y> -168&&y<114)continue;
        if(!plants.has(sample(a,b).material)||sample(a+3,b+2).z<sample(a,b).z-3.5)continue;
        chosen.push([x,y,size,309+(i%4)*90]);
      }
    }
    const shrubs={label:'ハキズの岩間の低木',surface:true,at:chosen,parts:[
      'l -2 0 0 -3 1 4 .7 tea','l 1 1 0 2 -1 4 .7 wood',
      'e -3 1 3 4.6 4.4 2.5 moss','e 2 1 3.4 4.8 4 2.8 moss','e 0 -3 2 4.1 3.6 2.2 lime',
    ]};
    return {terrain,props:[shrubs]};
  }

  const {terrain,props:terrainProps}=icelandTerrain();

  registerRegionalField({
    country:"eu",id:29,key:"iceland",place:"アイスランド",name:"ハキズの案内所とアルマンナギャー",
    site:"シンクヴェトリル国立公園、ハキズの高台",landmark:"ハキズ案内所の南西玄関",
    description:"木張りの案内所を出ると、溶岩を敷いた前庭から礫の歩道とP1の駐車場に続く。展望台の脇を北へ折れた園路は、割れた玄武岩の間を下る。裂け目の奥には草や苔が覆う湖側の低地が広がる。前庭と駐車場の間隔や、裂け目への高低差を一画面に収めた。",
    sources:[
      ["シンクヴェトリル国立公園・案内所の南西玄関","https://www.thingvellir.is/en/things-to-do/visitor-centre/"],
      ["国立公園・展望台からアルマンナギャーへ下る歩道図","https://www.thingvellir.is/media/yn1lbq12/thinghelgi_en_gun_min.pdf#page=1"],
      ["国立公園・2023年のP1歩行者前庭と溶岩の島","https://www.thingvellir.is/fraedsla/frettir/almennar-frettir/umferdastyring-sumar-2023/"],
      ["政府の竣工評価・主玄関と棟の平面図","https://assets.ctfassets.net/8k0h54kbe6bj/2JWCa5KUOPBrzRrKzO3sxP/d728f029f04166c453d131d288fd6dcb/Hakid-Gestastofa-Skilamat.pdf#page=5"],
      ["Gláma・Kím設計者・2002年棟と2018年増築","https://glamakim.is/2018/11/21/staekkun-fraedslumidstodvarinnar-vid-hakid-new-extension-for-the-visitor-center-at-thingvellir/"],
      ["Landslag設計者・展望台、溶岩舗装と石積み","https://landslag.is/midlar/post1/"],
      ["NÁTT・地形標高モデルIslandsDEM","https://gatt.natt.is/geonetwork/srv/api/records/e6712430-a63c-4ae5-9158-c89d16da6361"],
      ["Vantor/Esri・2023年8月9日の正射写真","https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/0/2105295?f=pjson"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const pixelColors=palette(renderer);
      const scenery=createFieldScenery(ground,forecourtFrames(renderer,sceneryFrame,pixelColors),terrain.color,art.camera.pitch);
      for(const {label,parts,at,surface,angle:facing=heading} of [...terrainProps,...forecourtProps]) {
        model(label,parts,facing,surface);
        for(const [u,v,size,angle=facing,motion,stretch] of at) scenery.place(label,u,v,size,angle,motion,stretch);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort:fortStamp(renderer,art.camera,pixelColors)};
    },
  });
})();
