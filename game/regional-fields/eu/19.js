"use strict";

(() => {

  const austriaHeading=309;
  const visitorSill=76;

  function austriaModel(unit,originU,originV) {
    const parts=[];
    const point=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function add(shape,values,material) {
      parts.push(`${shape} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      add("b",[...point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l",[...point(...a),...point(...b),radius/unit],material);
    }
    function oval(u,v,z,ru,rv,rz,material) {
      add("e",[...point(u,v,z),rv/unit,ru/unit,rz/unit],material);
    }
    return {parts,box,rod,oval};
  }

  function austriaVisitorCentre() {
    const u=9, v=1, unit=1.44;
    const {parts,box,rod,oval}=austriaModel(unit,u,v);
    const colors={
      concrete:["#706f69","#898981","#a7a69d"],
      base:["#5b615f","#787c75","#9c9c90"],
      roof:["#817e75","#a6a59a","#c2beb1"],
      roofShade:["#686c62","#909389","#a5a69c"],
      metal:["#455354","#687776","#9da9a0"],
      rail:["#5d6e70","#819494","#a9b6aa"],
      glassDeep:["#293f4a","#3d5a69","#617989"],
      glassBlue:["#3a5360","#597887","#829ba4"],
      glassCloud:["#49626b","#6b8791","#94aaaf"],
      glassStone:["#425453","#62756e","#82928a"],
      pv:["#293a4b","#3a4957","#52626c"],
      pvLight:["#343e4d","#4b586a","#677982"],
      inner:["#1c292e","#26383d","#3c4e51"],
      reflection:["#667978","#8b9c96","#b4c4b8"],
      inkGreen:["#0e553e","#137554","#26946b"],
      sunGreen:["#116348","#1b8560","#2b9d73"],
      sign:["#abb6a8","#cdd4c6","#e5e7da"],
    };
    // The west service wall is in rock and the glass screen follows the level promenade.
    box(-55,69,-61,116,0,2.4,"base");
    box(-54,69,-58,115,2.4,37.5,"concrete");
    box(-23,69,-60,117,34.2,44.4,"roofShade");
    box(-54,-23,-59,117,35.6,38.4,"roof");
    box(-26,72,-60,117,43.6,46,"roof");
    box(-56,-37,93,117,34.8,38.4,"roofShade");
    box(-31,-3,-44,95,45.15,46.4,"roofShade");
    rod([70.7,-58,45.9],[70.7,117,45.9],.82,"metal");
    rod([-24,116.5,46],[-24,-57,46],.65,"rail");
    for(const pane of [[-9,75,1.1],[-18,37,1.55],[-7,-23,.93],[14,94,1.04]]) {
      const [p,q,r]=pane;
      box(p-3.5,p+3.8,q-4.8,q+4.2,46.1,46.8+r,"roofShade");
      box(p-3.7,p+4,q-4.5,q+4.4,46.8+r,47.65+r,"concrete");
    }
    for(let z=7;z<=34;z+=12.1) {
      box(-33,32,115.6,116.6,z,z+4.45,"base");
      for(const x of [-22,-5,11,26])box(x-2.9,x+2.9,116.35,117.05,z+.55,z+4,"glassStone");
    }

    function facade(uFace,v0,v1,top,count) {
      const width=(v1-v0)/count;
      const bands=["glassBlue","glassCloud","glassDeep","glassBlue","glassStone"];
      for(let i=0;i<count;i++) {
        const vLeft=v0+i*width, vRight=vLeft+width;
        for(let row=0;row<4;row++) {
          const z=1.45+(top-2)*row/4,h=(top-2)/4;
          const pane=bands[(i+2*row+Math.floor(i/4))%bands.length];
          box(uFace-1.4,uFace-.04,vLeft+.51,vRight-.51,z,z+h-.6,pane);
          if(row)box(uFace-.2,uFace+.55,vLeft+1.0,vRight-1.0,z+2.1,z+5.25,
            (i+row)%5===0?"pvLight":"pv");
          if((i+row)%4!==1) {
            const glint=1.0+1.2*Math.sin(i*.64+row*1.07);
            rod([uFace+.14,vLeft+1.4,z+h-2.37+glint*.28],
                [uFace+.14,vRight-1.85,z+h-2.9+glint*.37],.58,row===0?"glassStone":"reflection");
          }
          rod([uFace+.25,vLeft,z+.05],[uFace+.25,vRight,z+.05],.52,"metal");
        }
        rod([uFace+.38,vLeft,.35],[uFace+.38,vLeft,top+.1],.61,"metal");
      }
      rod([uFace+.25,v1,0],[uFace+.25,v1,top],.73,"metal");
    }

    facade(71.3,-60,117,43.8,14);
    box(44,70,-105,-60,0,47.7,"base");
    box(33,70,-104,-61,46.4,50.5,"roofShade");
    box(35,72,-105,-59,49.8,51.2,"roof");
    facade(71.1,-104,-60,49.65,4);
    rod([71.65,-60.5,0],[71.65,-60.5,50.1],.88,"rail");

    // The two glazed doors open onto the same pavement. The green entrance is recessed.
    box(58,73.7,-8.6,8.6,0,15.8,"void");
    box(54,57.8,-8.7,8.7,0,15.9,"inner");
    box(56.6,57.85,-5.9,6.55,.55,12.28,"glassDeep");
    rod([57.8,-.63,.4],[57.8,-.63,12.8],.7,"base");
    rod([58,-5.8,9.5],[58,6.2,9.5],.53,"glassStone");
    box(68.2,71.9,-12.7,12.1,15.45,18.55,"inner");
    box(69.6,72.65,8.25,12.7,0,17.95,"inkGreen");
    const surround=[
      [17.45,23.5],[4.2,23.5],[-4.85,22.97],[-9.65,21.32],[-12.72,18.1],
      [-14.1,14.4],[-14.1,0],[-8.15,0],[-8.15,13.8],[-6.35,16.5],
      [-3.75,17.6],[9.9,17.6],[13.15,19.45],
    ];
    for(let h=.66;h<23.6;h+=unit) {
      const span=[];
      for(let i=0;i<surround.length;i++) {
        const a=surround[i],b=surround[(i+1)%surround.length];
        if((a[1]>h)!==(b[1]>h))span.push(a[0]+(b[0]-a[0])*(h-a[1])/(b[1]-a[1]));
      }
      span.sort((a,b)=>a-b);
      for(let i=0;i<span.length;i+=2)
        box(70.15,72.9,span[i],span[i+1],Math.max(0,h-unit/2),h+unit/2,"sunGreen");
    }
    oval(72.35,-3.8,15.95,.75,2.2,2.1,"sunGreen");
    for(const [z,width] of [[14.1,5.5],[11.6,18.9],[9.12,14.4]]) {
      rod([72.32,39,z],[72.32,39-width,z],.59,"sign");
    }

    box(62,73,-49,-26,.5,12.45,"void");
    box(60,62,-49,-26,.65,12.75,"inner");
    for(let v=-49;v<=-26;v+=7.65)rod([69.8,v,.58],[69.8,v,12.6],.78,"rail");
    rod([69.8,-48.7,12.45],[69.8,-26.1,12.45],.77,"rail");
    box(66.35,68.15,-47.3,-42.5,.69,10.82,"glassBlue");
    box(66.35,68.15,-34.6,-28.2,.69,10.82,"glassStone");
    rod([68.8,-47.3,4.9],[68.8,-42.1,4.9],.56,"reflection");

    return {u,v,sill:visitorSill,unit,parts,colors,bounds:{radius:87,height:40}};
  }

  function austriaHighBuildings(terrain) {
    const assets=[],props=[];
    const colors={
      wall:["#746659","#9a8974","#baaa93"],
      stone:["#656863","#858a80","#a6a79a"],
      sill:["#847c6b","#a9a18a","#c2bba3"],
      darkRoof:["#555a58","#777973","#97978c"],
      roofEdge:["#636761","#858a80","#a4aaa0"],
      darkGlaze:["#34474d","#586e73","#789299"],
      glass:["#395e68","#638c97","#8cadb3"],
      brightGlass:["#67838a","#8eacaa","#b9cfcc"],
      frame:["#535e5b","#73807a","#9ba599"],
    };
    const cafe=austriaModel(1.36,-15,184);
    cafe.box(-63,34,144,220,0,2.3,"stone");
    cafe.box(-62,31,146,217,2.15,20.2,"wall");
    cafe.box(-66,-34,147,215,0,17.6,"wall");
    cafe.box(-63,36,141,221,19.25,21.5,"roofEdge");
    for(let k=0;k<5;k++) {
      const inset=k*6.4, height=20.65+k*1.2;
      cafe.box(-65+inset*.33,35-inset*.72,141+inset,221-inset,height,height+1.62,"darkRoof");
    }
    for(const v of [153,166,180,194,207]) {
      cafe.box(30.4,31.62,v-4.66,v+4.6,5.2,14.3,"darkGlaze");
      cafe.rod([31.7,v,5.3],[31.7,v,14.1],.64,"frame");
    }
    for(const u of [-53,-36,-19,-2,16]) {
      cafe.box(u-4.8,u+5.1,216.4,217.8,5.25,13.35,"darkGlaze");
    }
    cafe.box(30,33,155,163,.5,11.8,"darkGlaze");
    cafe.box(31.5,37,151,167,0,.9,"sill");
    cafe.rod([34.4,143,20.6],[34.4,220,20.6],.8,"roofEdge");
    const cafeLabel="freiwandeck-restaurant";
    assets.push({label:cafeLabel,parts:cafe.parts,colors,lattice:true,shadow:false,bounds:{radius:46,height:25}});
    const restaurant={label:cafeLabel,at:[[-15,184,1.36,austriaHeading,null,1,terrain.elevation(-15,184)]]};
    props.push(restaurant);

    const crystal=austriaModel(.97,0,0);
    crystal.box(-8.6,9.4,-9.55,7.45,0,3.5,"stone");
    crystal.box(-7.75,8.44,-9,7,.5,15.05,"glass");
    for(const u of [-7.5,.4,8.5]) {
      crystal.rod([u,-8.85,2.4],[u,-8.85,14.52],.59,"frame");
      crystal.rod([u,7.25,2.4],[u,7.25,14.52],.59,"frame");
    }
    for(const z of [3.45,7.5,11.3,14.5]) {
      crystal.rod([8.55,-8.8,z],[8.55,7,z],.54,"frame");
      crystal.rod([-7.5,7.25,z],[8.55,7.25,z],.52,"brightGlass");
    }
    for(let i=0;i<5;i++) {
      const z=14.4+i*1.42,r=1-i/5;
      crystal.box(-8.2*r,8.3*r,-9.15*r,7.2*r,z,z+1.67,"brightGlass");
    }
    crystal.rod([8.4,7.35,14.4],[.2,-.2,22.2],.65,"frame");
    crystal.rod([8.4,-8.9,14.4],[.2,-.2,22.2],.61,"frame");
    crystal.rod([-8.4,7.35,14.4],[.2,-.2,22.2],.57,"frame");
    const crystalLabel="kaiserstein-observatory";
    assets.push({label:crystalLabel,parts:crystal.parts,colors,lattice:true,bounds:{radius:15,height:28}});
    props.push({label:crystalLabel,at:[[-35,-166,.97,austriaHeading,null,1,terrain.elevation(-35,-166)]]});
    return {assets,props,restaurant};
  }

  function austriaFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("展望広場の断面素材の色が多すぎます");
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
      const unit=item.lattice?1.14:1.44;
      const resolution=Math.max(.125,Math.min(1.75,Math.round(size/unit*8)/8));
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
        if(item.shadow===false)for(let i=3;i<pixels.length;i+=4) {
          if(pixels[i]<128)pixels[i]=0;
        }
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function austriaVisitorStamp(renderer,camera,fort,paint,frame,restaurant) {
    const yaw=camera.heading*Math.PI/180, du=fort.u-fort.sill, dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw);
    const along=du*Math.cos(yaw)-dv*Math.sin(yaw);
    const {parts,pixelColors}=paint(fort.parts,fort.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    const depth=renderer.drawStack(canvas,{...volume,pixelColors},camera.heading,{depth:true});
    let prepared;
    function bounds(x,y,scale) {
      const pixel=fort.unit*scale;
      return [Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+along*camera.pitch*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel)];
    }
    function renderPrepared(view,project,source=canvas,sourceDepth=depth,removed=0) {
      const {scale}=view;
      const [x,y]=project(fort.sill,0);
      const [left,top,width,height]=bounds(x,y,scale);
      const stamp=document.createElement("canvas");
      stamp.width=width;stamp.height=height;
      const ctx=stamp.getContext("2d");
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(source,0,0,width,height);
      const image=ctx.getImageData(0,0,width,height);

      // 手前のレストランと案内所を同じ奥行き軸で比較し、屋根と主線が見える部分だけ背景を残す。
      const [u,v,size,angle,,stretch,z]=restaurant.at[0];
      const roof=frame(restaurant.label,angle,size*scale,stretch);
      const [rx,ry]=project(u,v),unit=size/roof.resolution,step=unit*scale;
      const dx=Math.round(rx-roof.x*step)-left,dy=Math.round(ry-z*scale-roof.y*step)-top;
      const w=Math.round(roof.canvas.width*step),h=Math.round(roof.canvas.height*step);
      const offset=(ry-y)/(camera.pitch*scale)+camera.pitch*z-along;
      for(let j=Math.max(0,dy);j<Math.min(height,dy+h);j++) {
        const row=Math.floor((j-dy+.5)*roof.canvas.height/h)*roof.canvas.width;
        const fortRow=Math.floor((j+.5)*canvas.height/height)*canvas.width;
        for(let i=Math.max(0,dx);i<Math.min(width,dx+w);i++) {
          const r=row+Math.floor((i-dx+.5)*roof.canvas.width/w);
          const f=fortRow+Math.floor((i+.5)*canvas.width/width);
          if(roof.pixels[4*r+3]===255 && offset+roof.depth[r]*unit>(sourceDepth[f]-camera.pitch*removed)*fort.unit)
            image.data[4*(j*width+i)+3]=0;
        }
      }
      ctx.putImageData(image,0,0);
      return {view,project,x,y,stamp,left,top};
    }
    function prepare(view,project) {
      if(prepared?.view!==view) prepared=renderPrepared(view,project);
    }
    let cut;
    function drawEnemyFort(ctx,x,y,scale) {
      if(prepared && scale===prepared.view.scale && x===prepared.x && y===prepared.y) {
        let stamp=prepared;
        if(ctx.fortCut) {
          const removed=Math.floor(volume.count*ctx.fortCut.progress);
          if(!cut||cut.removed!==removed||cut.original!==prepared) {
            const source=document.createElement("canvas");
            const sourceDepth=renderer.drawStack(source,{...volume,pixelColors},camera.heading,{depth:true,removeBottom:removed});
            cut={removed,original:prepared,stamp:renderPrepared(prepared.view,prepared.project,source,sourceDepth,removed)};
          }
          stamp=cut.stamp;
          ctx.fortCut.stamped=true;
        }
        ctx.drawImage(stamp.stamp,stamp.left,stamp.top);
      } else ctx.drawImage(canvas,...bounds(x,y,scale));
    }
    return {prepare,drawEnemyFort};
  }

  function austriaTerrain() {
    const cell=2.5,heading=309*Math.PI/180,sin=Math.sin(heading),cos=Math.cos(heading);
    const {noise,hash}=createFieldTerrainGrid();
    const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
    const mod=(x,n)=>(x%n+n)%n;
    const snapped=z=>Math.round(z/cell)*cell;
    const colors={
      sky:'#9da8a8', paving:'#b7b4a7', darkPaving:'#9b9e93', vistaStone:'#c4bda9', innerStone:'#a9aa9e',
      flagstone:'#cfc4ad', slabJoint:'#a6a293', floorJoint:'#b0a898', threshold:'#dacfb7',
      coping:'#a49c8c', edgeStone:'#938e82', wallStone:'#757772', exhibit:'#a5aa9d', exhibitEdge:'#93998c',
      path:'#c8b99e', pathEdge:'#a39781', step:'#d0c2a8', stepNose:'#8d8171', landRail:'#888278',
      station:'#a59c8e', road:'#767c7b', roadEdge:'#a29e92', roadPaint:'#b8b4a5',
      scree:'#888981', rock:'#797f7d', darkRock:'#656e6f', rockFace:'#91958c', alpine:'#82886a',
      moraine:'#838984', gravel:'#9a9e94', wetStone:'#8e9b91', alpineLight:'#949576',
      mountain:'#747e7c', mountainFace:'#919a95', mountainShadow:'#606d72', snow:'#dbe2df', snowShade:'#bfcfd1',
      ice:'#bbcdd0', iceShade:'#a0b8be', iceWhite:'#d6e1e0', iceCrack:'#819ba4', dirtyIce:'#899e9e',
      melt:'#739e9c', meltEdge:'#a0b8af', lake:'#608989', lakeGlide:'#6a9493', lakeShallow:'#85a4a0',
    };
    const water=new Set(['melt','meltEdge','lake','lakeGlide','lakeShallow']);
    const walkableMaterials=['ground',...Object.keys(colors).filter(name=>!water.has(name)&&name!=='sky')];
    const rim=[[-409,606],[-355,628],[-315,663],[-274,742],[-230,916],[-204,986],[-166,1023],
      [-80,1052],[0,1058],[86,1045],[143,1022],[192,1008],[226,939],[245,786],[255,556],[264,344],
      [275,173],[287,88]];
    const northRim=[[53,251],[112,265],[165,304],[200,320],[253,321],[288,303],[327,268],[362,236],
      [414,232],[458,251],[493,301],[538,325],[582,334],[625,320],[666,280],[703,234],[751,224],
      [785,243],[819,287],[852,310],[886,306],[920,279],[959,232],[992,191],[1022,143]];
    const farWall=[
      [-40,522,110],[5,532,180],[55,549,223],[96,563,203],[126,579,247],[165,591,217],
      [195,559,231],[222,566,211],[255,576,159],[295,591,108],
    ];
    const glacierPoints=[
      [129,737,104,80],[154,708,91,79],[182,677,76,77],[208,650,61,75],[233,627,43,69],
      [256,609,24,63],[277,590,3,53],[296,574,-16,41],[308,563,-32,31],[316,555,-45,22],
    ];
    const meltPoints=[[321,551,-47,7],[331,542,-54,9],[339,532,-62,11],[351,525,-69,14],
      [365,526,-79,12],[380,533,-86,10],[397,543,-87,9]];
    const lake=[[361,452],[391,432],[435,426],[486,440],[534,455],[573,477],[594,504],[598,535],[583,565],
      [556,589],[518,614],[481,618],[449,604],[414,575],[383,550],[361,514],[350,480]];
    const stairPoints=[[598,-242,0],[621,-258,0],[642,-281,0],[682,-302,0],[686,-304,0],[703,-312,-9],[718,-316,-23],[735,-319,-23]];
    const railPoints=[[746,-313,-23],[760,-315,-23],[781,-318,-31],[830,-324,-39],[880,-329,-48],[927,-337,-58],
      [960,-344,-68],[972,-347,-68]];
    const glacierWalk=[[751,-299,-23],[753,-297,-23],[770,-276,-26],[808,-269,-32],[830,-282,-36],[864,-283,-43],
      [891,-299,-53],[916,-302,-55],[946,-316,-63],[960,-330,-68],[978,-338,-68],[1000,-347,-68]];
    const valleyWalk=[[1000,-347,-68],[1017,-333,-70],[1049,-300,-74],[1105,-248,-76],[1141,-186,-78],[1156,-116,-79],
      [1147,-49,-78],[1142,29,-77],[1122,116,-76],[1088,202,-75],[978,281,-72],[840,365,-76],[727,370,-77],[671,384,-78],
      [598,407,-80],[598,436,-81],[605,465,-82],[604,489,-84]];
    const roads=[[28,-225,0],[53,-251,0],[115,-323,0],[174,-379,-1],[302,-445,1],[410,-463,4],[491,-487,6],
      [538,-536,9],[540,-625,16],[628,-692,23],[773,-681,26],[909,-759,30],[1140,-845,27]];
    const backWalk=[[49,127,0],[31,172,0],[17,217,0],[16,228,0],[13,246,5],[0,279,11],[-21,312,17],
      [-77,397,28],[-125,471,34],[-174,555,42]];
    const southeast=[[449,-169,0],[504,-208,0],[547,-245,0],[594,-278,0],[631,-313,0],[630,-359,-1],[602,-403,0],
      [584,-441,2],[554,-489,7],[532,-498,7.6],[517,-504,7.5]];
    const towerWalk=[[-10,-222,0],[-33,-226,2],[-44,-209,6],[-48,-189,9],[-41,-177,12],[-35,-166,12]];
    const plazaWalk=[[76,0,0],[157,-7,0],[260,-20,0],[368,-34,0],[485,-45,0],[585,-69,0],[674,-106,0],[737,-158,0],
      [766,-201,0],[755,-249,0]];
    const northWalk=[[57,210,0],[138,248,0],[213,272,0],[278,259,0],[358,211,0],[417,211,0],[474,255,0],
      [541,282,0],[608,280,0],[671,244,0],[715,209,0],[762,211,0],[833,258,0],[883,260,0],[950,218,0],[1002,148,0]];
    const westShelf=[[372,220,0],[384,240,0],[394,264,-5],[420,284,-10],[454,289,-15],[479,321,-23],
      [493,350,-32],[487,375,-41],[511,398,-54],[553,421,-68],[598,436,-81]];
    const eastShelf=[[710,213,0],[726,237,0],[732,259,-5],[756,283,-11],[777,302,-18],
      [789,311,-25],[809,312,-36],[826,323,-45],[809,338,-53],[824,349,-65],[840,365,-76]];
    const rockShelves=[[344,300,-11,41,26],[440,324,-23,70,32],[462,367,-38,52,30],[664,323,-12,47,27],
      [707,339,-24,49,30],[775,350,-36,41,24],[953,286,-24,53,28]];
    const rockOutcrops=[[338,294,23,17,9],[352,316,16,12,6],[451,333,28,19,12],[469,351,15,14,7],
      [488,374,20,17,9],[662,313,25,16,13],[676,332,18,12,7],[725,357,31,19,14],[791,340,21,15,8],
      [945,292,25,14,8],[1001,-307,13,12,5],[571,-341,17,12,7]];

    function curve(points) {
      return points.flatMap((b,i)=>{
        const c=points[i+1];
        if(!c)return [b];
        const a=points[Math.max(i-1,0)],d=points[Math.min(i+2,points.length-1)];
        return Array.from({length:4},(_,j)=>{
          const t=j/4;
          return b.map((n,k)=>n+.5*t*((c[k]-a[k])+t*((2*a[k]-5*n+4*c[k]-d[k])+t*(-a[k]+3*n-3*c[k]+d[k]))));
        });
      });
    }

    function polygon(points) {
      const us=points.map(p=>p[0]),vs=points.map(p=>p[1]);
      const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
      return (u,v)=>{
        if(u<u0||u>u1||v<v0||v>v1)return false;
        let inside=false,[a,b]=points.at(-1);
        for(const [x,y] of points) {
          if((b>v)!==(y>v)&&u<a+(x-a)*(v-b)/(y-b))inside=!inside;
          a=x;b=y;
        }
        return inside;
      };
    }
    function path(points,half,margin=0) {
      let total=0;
      const segments=points.slice(1).map(([a,b,h,w],i)=>{
        const [u,v,z,q]=points[i],du=a-u,dv=b-v,length=Math.hypot(du,dv),reach=Math.max(w??half,q??half)+margin;
        const section={u,v,z,h,q,w,du,dv,length,total,u0:Math.min(u,a)-reach,u1:Math.max(u,a)+reach,
          v0:Math.min(v,b)-reach,v1:Math.max(v,b)+reach};
        total+=length;
        return section;
      });
      const bounds=segments.reduce(([a,b,c,d],s)=>[
        Math.min(a,s.u0),Math.min(b,s.v0),Math.max(c,s.u1),Math.max(d,s.v1),
      ],[Infinity,Infinity,-Infinity,-Infinity]);
      function at(u,v,extra=0) {
        if(u<bounds[0]-extra||u>bounds[2]+extra||v<bounds[1]-extra||v>bounds[3]+extra)return null;
        let best=null,minimum=Infinity;
        for(const s of segments) {
          if(u<s.u0-extra||u>s.u1+extra||v<s.v0-extra||v>s.v1+extra)continue;
          const x=u-s.u,y=v-s.v,t=clamp((x*s.du+y*s.dv)/(s.length*s.length));
          const du=x-s.du*t,dv=y-s.dv*t,d=du*du+dv*dv,width=s.q===undefined?half:mix(s.q,s.w,t);
          if(d>=minimum||d>(width+margin+extra)**2)continue;
          minimum=d;
          best={d:Math.sqrt(d),cross:(s.du*dv-s.dv*du)/s.length,along:s.total+t*s.length,z:mix(s.z,s.h,t),width,margin};
        }
        return best;
      }
      return {points,half,at};
    }

    function profile(points,axis) {
      let i=1;
      while(i<points.length-1&&points[i][0]<axis)i++;
      const a=points[i-1],b=points[i],t=clamp((axis-a[0])/(b[0]-a[0]));
      return a.slice(1).map((x,k)=>mix(x,b[k+1],t));
    }
    const rimAt=v=>profile(rim,v)[0];
    const coast=[...rim.filter(([v])=>v<143).map(([v,u])=>[u,v]),...northRim.slice().reverse()];
    const outline=[[66,-330],[rimAt(-330),-330],...coast.filter(([,v])=>v>-330),[53,-218],[66,-218]];
    const inPlateau=polygon(outline);
    const plateau=(u,v)=>inPlateau(u,v);
    const protectedFloor=(u,v)=>u>=53&&u<=951&&Math.abs(v)<=190;
    const cliffEdge=path(coast.map(([u,v])=>[u,v,0]),0,420);
    const inLake=polygon(lake);
    const lakeRim=path([...lake,lake[0]].map(p=>[...p,-87]),0,172);
    const iceAxis=path(glacierPoints,42,90);
    const meltPath=path(meltPoints,10,40);
    const morainePaths=[
      [[305,518,-56],[329,505,-66],[340,490,-73],[346,482,-84],[351,498,-86]],
      [[322,563,-44],[341,548,-58],[352,532,-73],[365,543,-85]],
      [[514,627,-82],[548,598,-76],[573,555,-78],[591,520,-69]],
    ].map(points=>path(points,7.8,24));
    const paths={
      back:path(curve(backWalk),8.5,18),tower:path(towerWalk,7.4,15),road:path(curve(roads),19.6,34),
      southeast:path(curve(southeast),12.5,30),valley:path(curve(valleyWalk),7,80),glacier:path(glacierWalk,7,21),
      rail:path(railPoints,8,16),stairs:path(stairPoints,11.5,20),plaza:path(curve(plazaWalk),47,6),
      north:path(curve(northWalk),17,5),westShelf:path(curve(westShelf),9,17),eastShelf:path(curve(eastShelf),9,17),
    };
    const dryRoutes=[paths.back,paths.tower,paths.road,paths.southeast,paths.valley,paths.glacier,paths.rail,paths.stairs,
      paths.westShelf,paths.eastShelf];
    const supports=[
      [-63,77,-108,119,0],[-20,71,-227,-102,0],[-77,57,136,235,0],[-50,-20,-181,-145,12],
      [717,761,-335,-295,-23],[957,1003,-368,-327,-68],
    ];
    const arcApron=polygon([[58,-219],[112,-225],[153,-193],[151,-111],[119,-62],[124,25],[145,97],[137,177],
      [102,230],[58,249]]);
    const northVista=polygon([[96,108],[149,85],[243,98],[361,127],[508,143],[668,154],[802,133],[914,102],
      [1002,60],[1033,91],[976,177],[898,225],[783,242],[592,253],[413,251],[248,253],[117,264],[96,234]]);
    const exhibit=polygon([[237,-264],[266,-292],[341,-310],[434,-304],[514,-278],[555,-252],[544,-232],[492,-215],
      [417,-210],[333,-216],[268,-232]]);
    const sideVista=polygon([[167,-226],[229,-256],[348,-273],[523,-263],[654,-270],[723,-241],[882,-186],[959,-167],
      [983,-107],[977,-75],[927,-74],[866,-128],[768,-158],[674,-198],[568,-204],[408,-202],[278,-197],[168,-184]]);
    const endArc=polygon([[801,-197],[886,-189],[971,-166],[1018,-124],[1042,-61],[1048,20],[1028,101],[994,152],
      [929,199],[876,214],[811,184],[829,133],[878,90],[904,25],[892,-50],[858,-117]]);
    const shadeSteps=[.76,.84,.92,1,1.045,1.09];

    function iceAt(u,v) {
      const p=iceAxis.at(u,v);
      if(!p)return null;
      const ripples=1.6*Math.sin((v+u*.4)/8.2)+1.3*noise(u/16,v/9);
      const width=p.width*(.97+.12*(noise(u/15,v/19)-.5));
      if(p.d>width)return null;
      const edge=Math.abs(p.cross)/width;
      const lane=mod(p.cross+ripples,16.7);
      const cut=lane<2.1&&noise(u/37,v/26)>.42;
      const stripped=p.z<21&&edge>.46;
      let material=edge>.79||stripped?'dirtyIce':cut?'iceCrack':lane<6.2?'iceShade':lane>12.9?'iceWhite':'ice';
      if(p.z<0&&edge>.69&&noise(u/12,v/9)>.62)material='iceShade';
      return {z:p.z-p.cross*.40+1.2*(1-edge)+ripples*.58,material};
    }

    function higherSlope(u,v) {
      if(u<farWall[0][0]-115||u>farWall.at(-1)[0]+105||v<340||v>845)return null;
      const [axis,crest]=profile(farWall,u);
      const ridgeDistance=v-axis;
      const endFade=smooth(farWall[0][0]-115,farWall[0][0]+12,u)*
        (1-smooth(farWall.at(-1)[0]-15,farWall.at(-1)[0]+105,u));
      const fan=(ridgeDistance>0?154:184)+21*noise(u/43,7.3);
      const ridges=4.2*Math.sin(u/19+v/17)+6*Math.cos(u/31-v/24);
      const slope=Math.abs(ridgeDistance)/fan;
      const rise=(1-.28*smooth(0,.28,slope)-.40*smooth(.16,.67,slope)-.32*smooth(.53,1,slope))*endFade*
        smooth(340,385,v)*(1-smooth(805,845,v));
      const z=-112+(crest+112)*rise*.94+ridges*smooth(0,.75,rise);
      if(rise<=0)return null;
      const whiten=rise+.11*Math.sin(u/18)+.12*noise(u/22,v/23);
      const material=whiten>.63&&z>135?(ridgeDistance>8?'snowShade':'snow'):
        Math.sin(u/29+v/23)>.63?'mountainFace':ridgeDistance>13?'mountainShadow':'mountain';
      return {z,material};
    }

    function land(u,v,ledge) {
      const slope=maxSlope(u,v,ledge);
      const shoulder=19+22*noise(u/126,v/104);
      const shelf=53+37*noise(u/91,v/79);
      const descent=-23*smooth(0,shoulder,slope)-28*smooth(shoulder+8,shelf+34,slope)-
        30*smooth(shelf+24,210,slope)-24*smooth(172,345,slope);
      const sideNoise=(noise((u+v*.42)/32,(v-u*.32)/27)-.5)*11;
      const high=smooth(18,218,-u)*(27+23*noise(u/95,v/81))+smooth(217,615,-v)*(18+27*noise(u/105,v/96));
      const deep=(high*(1-smooth(270,1055,u)))*(1-smooth(0,148,slope));
      let z=descent+deep+sideNoise*smooth(0,168,slope)+
        13*(noise((u+v*.31)/68,v/65)-.46)*smooth(334,592,v)*smooth(45,166,slope);
      for(const [x,y,h,ru,rv] of rockShelves) {
        const d=Math.hypot((u-x)/ru,(v-y)/rv);
        if(d<1.35)z=Math.max(z,mix(h+5*(noise(u/31,v/24)-.5),z,smooth(.56,1.35,d)));
      }
      return z;
    }
    function maxSlope(u,v,ledge) {
      const distance=Math.max(u-ledge,(v-(268+11*Math.sin(u/87)))*.88);
      if(u>=53&&(u>ledge||v>200))return mix(distance,cliffEdge.at(u,v)?.d??420,smooth(-409,-330,v));
      return distance;
    }
    const isAlpine=(u,v,z)=>v<425&&z>-42&&noise((u+v*.27)/74,v/67)>.52&&noise(u/19,v/21)>.28;
    const lookoutPads=[[216,273,76,45],[550,285,79,46],[861,264,63,37]];
    function pavement(u,v,ledge) {
      const around=cliffEdge.at(u,v)?.d??420;
      const slabRow=Math.floor((v+330)/37);
      const joint=mod(u+.24*v+(slabRow%2)*17,43)<2.15||mod(v+330,37)<1.9;
      if(u>=70&&u<=91&&Math.abs(v)<=13)return 'threshold';
      if(exhibit(u,v))return joint?'exhibitEdge':'exhibit';
      if(around<9)return 'edgeStone';
      if(around<16)return 'coping';
      const promenade=paths.north.at(u,v);
      if(promenade)return promenade.d>14?'pathEdge':joint?'floorJoint':'flagstone';
      if(paths.stairs.at(u,v)||paths.southeast.at(u,v)||paths.westShelf.at(u,v)||paths.eastShelf.at(u,v))
        return joint?'slabJoint':'flagstone';
      if(lookoutPads.some(([x,y,ru,rv])=>((u-x)/ru)**2+((v-y)/rv)**2<1))return joint?'slabJoint':'vistaStone';
      if(v>245||v<-295)return joint?'floorJoint':'innerStone';
      if(paths.plaza.at(u,v))return joint?'floorJoint':'flagstone';
      if(arcApron(u,v))return joint?'slabJoint':'darkPaving';
      if(northVista(u,v))return joint?'floorJoint':'vistaStone';
      if(endArc(u,v))return joint?'floorJoint':'innerStone';
      if(sideVista(u,v))return joint?'slabJoint':'innerStone';
      return joint?'floorJoint':'paving';
    }

    const lakeLevel=-87;
    function sample(u,v) {
      const ledge=rimAt(v);
      if(plateau(u,v)||protectedFloor(u,v))return {z:0,material:pavement(u,v,ledge)};
      for(const [a,b,c,d,h] of supports)if(u>=a&&u<=b&&v>=c&&v<=d) {
        return {z:h,material:h<0?'station':h>0?'rockFace':'darkPaving'};
      }
      const grain=hash(Math.floor(u/4),Math.floor(v/4));
      const broad=noise((u+v*.40)/45,(v-u*.21)/57);
      const shore=lakeRim.at(u,v);
      const melt=meltPath.at(u,v);
      if(inLake(u,v)) {
        const shallow=shore&&shore.d<11+8*broad;
        return {z:lakeLevel,material:shallow?'lakeShallow':broad>.64?'lakeGlide':'lake'};
      }
      if(melt&&melt.d<melt.width)return {z:Math.max(lakeLevel,melt.z),material:melt.d>melt.width-1.8?'meltEdge':'melt'};
      const ice=iceAt(u,v),mountain=higherSlope(u,v);
      if(ice)return ice;

      let z=land(u,v,ledge),material=broad<.30?'darkRock':broad>.64?'rockFace':grain<.19?'scree':'rock';
      if(isAlpine(u,v,z))material=grain<.19?'alpineLight':'alpine';
      if(mountain&&mountain.z>z) {
        if(mountain.z-z>12)material=mountain.material;
        z=mountain.z;
      }
      for(const [x,y,ru,rv,h] of rockOutcrops) {
        const a=(u-x)/ru,b=(v-y)/rv;
        const d=Math.max(Math.abs(a+.27*b),Math.abs(b-.18*a),Math.abs(a*.62-b*.91));
        if(d>=1)continue;
        z+=h*(1-smooth(.12,1,d))*(.8+.2*noise(u/15,v/11));
        material=a+b*.52>.28?'darkRock':d<.67?'rockFace':'scree';
      }
      if(shore) {
        const shoreZ=lakeLevel+2.8;
        z=mix(shoreZ,z,smooth(1,124,shore.d));
        if(shore.d<9+7*broad)material=grain<.33?'wetStone':'gravel';
        else if(shore.d<57)material=grain<.31?'gravel':'moraine';
      }
      for(const moraine of morainePaths) {
        const p=moraine.at(u,v);
        if(!p)continue;
        const crest=p.z+3.8*(1-smooth(0,p.width,p.d));
        z=mix(crest,z,smooth(p.width*.75,p.width+p.margin,p.d));
        if(p.d<10)material=grain<.33?'gravel':'moraine';
      }
      const glacierBank=iceAxis.at(u,v);
      if(glacierBank) {
        const {z:iceZ,d,cross,width,margin}=glacierBank;
        const blend=smooth(width*.94,width+margin,d);
        const edgeZ=iceZ-clamp(cross,-width,width)*.40-2.5;
        const nearSide=cross>0?19*smooth(width,width+margin*.6,d):0;
        z=mix(edgeZ-nearSide,z,blend);
        if(blend<.42)material=grain<.35?'gravel':'moraine';
      }
      if(melt) {
        z=mix(melt.z+1.8,z,smooth(melt.width,melt.width+30,melt.d));
        if(melt.d<melt.width+6)material=grain<.29?'wetStone':'moraine';
      }
      for(const trail of dryRoutes) {
        const touch=trail.at(u,v);
        if(!touch)continue;
        const {d,width,margin}=touch;
        const shelf=trail===paths.valley?15:0;
        const taper=1-smooth(width+shelf,width+margin,d);
        const cut=Math.max(0,touch.z-z);
        const cliffBuffer=trail===paths.valley?1-smooth(width,width+13,d)*
          (1-smooth(8,43,cliffEdge.at(u,v)?.d??420)):1;
        const junction=trail===paths.westShelf||trail===paths.eastShelf?paths.valley.at(u,v):null;
        const keepValley=junction?smooth(junction.width,junction.width+3+12*smooth(0,width,d),junction.d):1;
        z=mix(z,touch.z,taper*cliffBuffer*keepValley);
        if(d>width)continue;
        if(trail===paths.stairs&&u>=687&&u<=718) {
          z=snapped(touch.z);
          material=mod(touch.along,5.2)<2.5?'stepNose':'step';
        } else if(trail===paths.road) {
          material=d>16.9?'roadEdge':d<1.85&&mod(touch.along,31)<12.5?'roadPaint':'road';
        } else if(trail===paths.rail) {
          material='landRail';
        } else {
          material=d>width-2.35?'pathEdge':'path';
          if(trail===paths.valley&&cut>12)z=touch.z;
        }
      }
      return {z:Math.max(-112.5,z),material};
    }

    const floorColor=colors.sky;
    const terrain={
      base:'land',color:floorColor,floorColor,colors,shadeSteps,walkableMaterials,paths,sample,rim,rimAt,
      rail:railPoints,stairs:stairPoints,lake,lakeLevel,meltPath:meltPoints,iceAxis:glacierPoints,northRim,
      supports,nearPath(u,v,extra=0){
        return plateau(u,v)||dryRoutes.some(route=>{const p=route.at(u,v,extra);return p&&p.d<=p.width+extra;});
      },
      elevation(u,v){return snapped(sample(500+snapped(u-500),snapped(v)).z);},
      features:[{shape:'area',material:'paving',level:0,points:[[53,-190],[951,-190],[951,190],[53,190]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const surface={...renderer,drawStack(canvas,volume,angle,options){
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const near=bake(surface,camera,false),far=bake(surface,camera,true);
        const cache=new WeakMap();
        function picture(scene) {
          if(cache.has(scene))return cache.get(scene);
          const {width,height}=scene;
          const canvas=document.createElement('canvas'),range=document.createElement('canvas');
          canvas.width=range.width=width;canvas.height=range.height=height;
          const ctx=canvas.getContext('2d',{willReadFrequently:true}),over=range.getContext('2d',{willReadFrequently:true});
          ctx.imageSmoothingEnabled=over.imageSmoothingEnabled=false;
          near.baked.draw(ctx,scene);far.baked.draw(over,scene);
          const image=ctx.getImageData(0,0,width,height),distant=over.getImageData(0,0,width,height);
          const front=new Uint32Array(image.data.buffer),peaks=new Uint32Array(distant.data.buffer),choice=new Uint8Array(width*height);
          for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i++) {
            if(peaks[i]===0||far.baked.depthAt(scene,x,y)<=near.baked.depthAt(scene,x,y))continue;
            front[i]=peaks[i];choice[i]=1;
          }
          ctx.putImageData(image,0,0);
          const result={canvas,choice};
          cache.set(scene,result);
          return result;
        }
        const waterColors=[...water].flatMap(name=>near.ramps[name]);
        return {...near.baked,elevation:terrain.elevation,rimAt,paths,waterColors,
          waterLevel:snapped(lakeLevel),lake,meltPath:meltPoints,
          shallowWaterColors:[...near.ramps.lakeShallow,...near.ramps.meltEdge],
          materialAt(u,v){return sample(500+snapped(u-500),snapped(v)).material;},
          isWater(u,v){return water.has(this.materialAt(u,v));},
          draw(ctx,scene){ctx.drawImage(picture(scene).canvas,0,0);},
          depthAt(scene,x,y,minHeight) {
            const choice=picture(scene).choice;
            const layer=choice[y*scene.width+x]?far:near;
            return layer.baked.depthAt(scene,x,y,minHeight);
          },
        };
      },
    };

    function bake(renderer,camera,distant) {
      const pitch=distant?7.5:cell,half=distant?183:512,width=2*half+1,area=width*width,origin=distant?-8:45;
      const grid={...createFieldTerrainGrid(),cell:pitch,half,width,area},palette={},names=[],ramps={};
      for(const [name,color] of Object.entries(colors)) {
        const n=Number.parseInt(color.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
        ramps[name]=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
        const first=palette[name]=grid.ramp(...ramps[name]);
        shadeSteps.forEach((_,i)=>{names[first+i]=name;});
      }
      const heights=new Uint8Array(area),tops=new Uint16Array(area),faces=new Uint16Array(area),raw=new Float32Array(area);
      const frost=new Set(['ice','iceWhite','iceShade','iceCrack','dirtyIce','snow','snowShade']);
      const frostCells=new Uint8Array(area);
      let highest=origin;
      for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
        const i=row*width+col,u=500+(row-half)*pitch,v=(half-col)*pitch;
        const p=sample(u,v);
        if(distant&&p.z<60)continue;
        const z=distant?p.z:Math.min(p.z,67.5);
        raw[i]=z;
        heights[i]=origin+Math.round(z/pitch);
        highest=Math.max(highest,heights[i]);
        tops[i]=palette[p.material];
      }
      for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
        const i=row*width+col,z=raw[i],m=names[tops[i]];
        if(!m)continue;
        frostCells[i]=Number(frost.has(m));
        const du=((row+1<width&&tops[i+width]?raw[i+width]:z)-(row&&tops[i-width]?raw[i-width]:z))/(2*pitch);
        const dv=((col&&tops[i-1]?raw[i-1]:z)-(col+1<width&&tops[i+1]?raw[i+1]:z))/(2*pitch);
        const tone=water.has(m)?0:clamp(Math.round((du*.48-dv*.67)*1.65),-2,2);
        tops[i]+=3+tone;
        const side=m==='step'||m==='stepNose'?'stepNose':water.has(m)?m:
          distant&&(m==='snow'||m==='snowShade')?'mountainFace':m==='coping'||m==='edgeStone'?'wallStone':m;
        faces[i]=palette[side]+clamp(2+tone,1,4);
      }
      const stoneSides=palette.mountainFace;
      return {baked:bakeFieldTerrain(renderer,camera,grid,origin,heights,tops,highest,(_r,_c,i,z)=>{
        return frostCells[i]&&(heights[i]-z)*pitch>10?stoneSides+2:faces[i];
      }),ramps};
    }
    return {terrain,assets:[],props:[]};
  }

  function austriaScenery(terrain) {
    const assets = [], props = [];
    const building = {
      concrete:["#787d7a","#a2a6a1","#c6c6bb"], cap:["#9b9b91","#b8b7aa","#cfcfc1"],
      deck:["#8a8981","#a4a39b","#b7b7ac"], paint:["#a4a294","#c9c5af","#ddd9c3"],
      shadow:["#252e31","#374346","#505654"], glass:["#405968","#587480","#7d979d"],
      glassPale:["#506a76","#7e999f","#a4b8b7"], solar:["#2d424f","#455f70","#657c86"],
      mullion:["#677577","#8f9a97","#b3bfba"], zinc:["#6d706f","#929695","#b3b7af"],
      stone:["#79766a","#989488","#b6b1a0"], joint:["#656256","#7b796d","#969383"],
      wood:["#60574a","#837665","#a69a83"], woodDark:["#524940","#746753","#91816a"],
      tire:["#2a3436","#414749","#596063"], ivoryCar:["#868987","#c1c5b9","#e0e2d2"],
      blueCar:["#415965","#5e7781","#7d97a1"], redCar:["#6e4740","#9e6657","#ba8575"],
      carGlass:["#34454a","#4b6268","#718285"],
    };
    const terrace = {
      serpentine:["#6f766b","#909b8c","#a5b1a0"], splitStone:["#626e65","#828e81","#a0aa9c"],
      paleSlab:["#82877b","#a3a99a","#c0c4b2"], chlorite:["#56645b","#728176","#909f8f"],
      patina:["#413c31","#645747","#847965"], bronze:["#574737","#806a51","#a28a69"],
      bronzeLip:["#665441","#92795a","#b79c73"], bronzeInside:["#34332d","#4e463b","#695d4b"],
      timber:["#655649","#8b7460","#ab9377"], timberEdge:["#51483b","#6e5b4c","#917961"],
      baseStone:["#747367","#9e9988","#bdb4a0"], railing:["#4c514e","#646963","#838782"],
      railCap:["#67716b","#818b83","#a2a99c"], frame:["#5b6860","#758078","#939c91"],
      face:["#8c9a8d","#b6bfae","#d2d8c5"], map:["#748c7f","#91a79a","#b2c5b3"],
      tie:["#635a4d","#807263","#a09481"], steel:["#626b6a","#9fa6a1","#c6cec5"],
      darkSteel:["#454d4a","#676e67","#909489"], lens:["#2f454b","#435c61","#73918c"],
      greenSign:["#496251","#617c63","#92a589"],
    };

    function model(name, u, v, baseZ, unit, radius, height, colors, draw, lattice = false) {
      const parts = [];
      const point = (x,y,z) => [(v-y)/unit,(x-u)/unit,(z-baseZ)/unit];
      function add(op, values, pigment) {
        parts.push(`${op} ${values.map(value => Number(value.toFixed(3))).join(" ")} ${pigment}`);
      }
      function box(a,b,c,d,z,h,pigment) {
        add("b",[...point((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/(2*unit),(b-a)/(2*unit),(h-z)/(2*unit),0],pigment);
      }
      function rod(a,b,r,pigment) {
        add("l",[...point(...a),...point(...b),r/unit],pigment);
      }
      function disk(x,y,z,h,ru,rv,pigment) {
        add("t",[...point(x,y,z),(h-z)/unit,rv/unit,rv/unit,ru/rv],pigment);
      }
      function strip(a,b,z,h,width,pigment) {
        const du=b[0]-a[0], dv=b[1]-a[1];
        add("b",[...point((a[0]+b[0])/2,(a[1]+b[1])/2,(z+h)/2),width/(2*unit),
          Math.hypot(du,dv)/(2*unit),(h-z)/(2*unit),Math.atan2(dv,du)*180/Math.PI],pigment);
      }
      draw({box,rod,disk,strip});
      const label=`at-${name}`;
      assets.push({label,parts,colors,lattice,shadow:false,
        bounds:{radius:Math.ceil(radius/unit)+3,height:Math.ceil(height/unit)+3}});
      props.push({label,at:[[u,v,unit,309,null,1,baseZ]]});
    }

    function garage({box,rod}) {
      box(-17,46,-202,-104,0,26.5,"concrete");
      box(-16,45.5,-200,-105,25.1,26.75,"deck");
      for(const z of [1.8,9.9,17.9]) {
        box(45.8,47,-201,-105,z,z+6.4,"glass");
        box(46.45,47.8,-201,-105,z+3.2,z+5.5,"solar");
        box(45.9,48,-201,-105,z+6.35,z+7.5,"mullion");
      }
      for(const v of [-195,-182,-169,-156,-143,-130,-117,-106]) {
        box(46.3,48,v-.78,v+.78,1.1,25.9,"glassPale");
      }
      box(45.6,48.3,-202,-104,25.3,27.25,"cap");
      box(-17,-13,-197,-105,26.5,27.8,"concrete");
      box(41.3,44.75,-200,-105,26.5,28.2,"concrete");
      for(const v of [-195,-183,-171,-159,-147,-135,-123,-111]) {
        box(-10,11.5,v-.73,v+.73,26.65,27.72,"paint");
        box(23,39.8,v-2.5,v-1.04,26.65,27.72,"paint");
      }
      for(const v of [-189,-169,-148,-127]) box(16.2,17.75,v-4.65,v+4.65,26.65,27.5,"paint");
      for(const [u,v,color] of [[-.5,-176,"ivoryCar"],[30,-146,"blueCar"],[.5,-138,"redCar"]]) {
        box(u-7.4,u+7.6,v-3.95,v+3.95,26.68,28.95,"tire");
        box(u-8,u+8,v-3.75,v+3.75,27.6,30.9,color);
        box(u-4,u+4.3,v-3.1,v+3.1,30.8,32.31,"carGlass");
        box(u-2.4,u+2.35,v-2.8,v+2.8,32.05,33.45,color);
      }
      rod([43.9,-199,28.25],[43.9,-106,28.25],.7,"mullion");
    }
    model("garage",15,-153,0,1.65,61,36,building,garage);

    model("ramp-tower",28,-206,0,1.25,27,32,building,({box,rod,disk})=>{
      disk(28,-206,0,25.9,21,16.7,"concrete");
      for(const z of [3.2,11.4,19.45]) {
        disk(28,-206,z,z+4.6,21.5,17.7,"shadow");
        disk(28,-206,z+4.6,z+5.78,21.6,17.8,"cap");
      }
      for(const v of [-213,-209,-205,-201]) box(47.5,50,v-.85,v+.85,1.5,25.7,"concrete");
      disk(28,-206,25.45,27.15,22.05,18,"cap");
      disk(28,-207,27.1,28.25,11.6,8.9,"zinc");
      disk(28,-207,28.23,28.95,8.1,5.7,"shadow");
      const curve=[[47,-214],[40,-220],[30,-223],[20,-222],[11,-215]];
      for(let i=0;i<curve.length;i++) {
        const a=curve[i];
        rod([...a,27],[...a,31],.72,"mullion");
        if(i)rod([...curve[i-1],30.6],[...a,30.6],.82,"mullion");
      }
    },true);

    // The oval slabs are low, with several stepped edges and an open bronze hull.
    model("wellenberg",399,-260,0,1.8,155,23,terrace,({box,rod,disk,strip})=>{
      disk(397,-259,0,1.58,145,43,"chlorite");
      const rows=[
        [263,522,-240,13.5,2.65,5.7,"serpentine"],
        [249,547,-255,15,3.2,7.35,"splitStone"],
        [270,528,-274,15,3.3,7.1,"serpentine"],
        [310,497,-286,12,2.65,4.2,"paleSlab"],
      ];
      rows.forEach(([first,last,v,width,rise,crest,stone],row)=>{
        const count=Math.ceil((last-first)/25);
        const offset=t=>v+7*Math.sin(t*5.3+.9*row)+(row-1.5)*4*(t-.5);
        for(let i=0;i<count;i++) {
          const a=i/count,b=(i+.955)/count,u=first+(last-first)*a,end=first+(last-first)*b;
          const h=rise+(crest-rise)*Math.sin(Math.PI*(a+b)/2);
          const pigment=i%5===2?"paleSlab":i%7===0?"splitStone":stone;
          strip([u,offset(a)],[end,offset(b)],.6,h,width*(.71+.29*Math.sin(Math.PI*(a+b)/2)),pigment);
        }
      });
      box(355,437,-262.5,-252,4.9,8,"splitStone");
      const sections=[
        [342,-255,1.2,8.7,11.2],[353,-254,6,7.6,12.4],[375,-255,8.35,7.6,12.75],
        [404,-256,8.7,7.65,12.85],[434,-260,7.8,8.05,13.9],[453,-263,5.4,9.7,16.4],[466,-268,.8,13.4,19.7],
      ];
      for(let i=1;i<sections.length;i++) {
        const a=sections[i-1],b=sections[i];
        strip(a,b,Math.min(a[3],b[3])-.2,Math.max(a[3],b[3])+1.3,(a[2]+b[2])*.78,"bronzeInside");
        for(const sign of [-1,1]) {
          for(const [blend,r,pigment] of [[.22,1.05,"patina"],[.52,1.47,"bronze"],[.77,1.41,"bronze"],[1,1.12,"bronzeLip"]]) {
            const hull=([x,y,w,bottom,top])=>[x,y+sign*w*(.43+.57*blend),bottom+(top-bottom)*blend];
            rod(hull(a),hull(b),r,pigment);
          }
        }
      }
      for(const [u,v,span,h] of [[368,-255,6.2,10.3],[395,-256,7.2,10.95],[424,-259,6.8,11.45]]) {
        box(u-2,u+2,v-span,v+span,h,h+1.55,"bronzeLip");
      }
    });

    const benches=[[283,-285],[591,-277],[172,272],[269,277],[503,289],[606,288],[826,265],[900,254]];
    for(const [index,[u,v]] of benches.entries()) {
      const floor=terrain.elevation(u,v);
      model(`bench-${index}`,u,v,floor,1.22,22,12,terrace,({box,rod})=>{
        const wood=index!==0, span=wood?16:18;
        for(const x of [u-span+4,u+span-4]) box(x-2.4,x+2.4,v-2.8,v+2.8,floor,floor+3.6,"baseStone");
        box(u-span,u+span,v-3.6,v+3.6,floor+3.2,floor+4.9,wood?"timber":"paleSlab");
        if(wood) {
          for(const x of [u-10,u+10]) rod([x,v-2.6,floor+4],[x,v-3.45,floor+9],.78,"railing");
          box(u-span,u+span,v-3.9,v-2.5,floor+7.15,floor+9.45,"timberEdge");
        }
      },true);
    }

    function board(name,u,v,large) {
      const floor=terrain.elevation(u,v), width=large?15:10, lift=large?7.4:3.2;
      model(name,u,v,floor,1.08,13,11,terrace,({box,rod,strip})=>{
        const ends=[v-width*.29,v+width*.29];
        for(const y of ends) rod([u+1,y,floor+.73],[u-1,y,floor+lift],1.1,"frame");
        for(let row=0;row<4;row++) {
          const a=u-4+row*2,z=floor+lift+.98-row*.62;
          box(a,a+2.3,v-width/2,v+width/2,z-.75,z+.85,"frame");
          box(a-.12,a+2.2,v-width/2+1.2,v+width/2-1.15,z+.39,z+1.18,row<2?"face":"map");
        }
        if(large) strip([u-3,v-width/2+2],[u-3,v+width/2-2],floor+lift+2,floor+lift+2.55,1.3,"map");
      },true);
    }
    board("wellenberg-sign",317,-293,false);
    for(const [i,v] of [-134,38].entries()) {
      board(`panorama-${i}`,Math.min(terrain.rimAt(v-8),terrain.rimAt(v+8))-15,v,true);
    }

    function panoramaBoard(index,u,v) {
      const z=terrain.elevation(u,v);
      model(`lookout-plan-${index}`,u,v,z,.98,19,13,terrace,({box,rod})=>{
        for(const x of [u-10,u+10])rod([x,v,z],[x,v,z+9],1.1,"frame");
        for(let i=0;i<5;i++) {
          const y=v-4+i*1.6,h=z+6.1+i*.66;
          box(u-15,u+15,y,y+1.9,h,h+1.5,"frame");
          box(u-13.8,u+13.8,y+.12,y+1.85,h+1.03,h+1.85,"face");
          for(const x of [u-10,u-2,u+5])box(x,x+3.3,y+.2,y+1.65,h+1.84,h+2.3,"map");
        }
        rod([u-15,v+4.2,z+10.6],[u+15,v+4.2,z+10.6],.72,"greenSign");
      },true);
    }
    function telescope(index,u,v) {
      const z=terrain.elevation(u,v);
      model(`lookout-scope-${index}`,u,v,z,1.03,11,15,terrace,({rod,disk})=>{
        disk(u,v,z,z+1.6,3.8,3.8,"baseStone");
        rod([u,v,z+1],[u,v,z+9],1.4,"darkSteel");
        rod([u,v-5.3,z+9.6],[u+1.2,v+6.1,z+11.8],2.1,"greenSign");
        rod([u+1.1,v+4.7,z+11.6],[u+1.3,v+6.4,z+11.9],2.5,"darkSteel");
        rod([u+1.3,v+6.1,z+11.9],[u+1.5,v+6.7,z+12.05],1.55,"lens");
        rod([u,v-5.8,z+9.5],[u,v-4,z+9.8],1.65,"steel");
      },true);
    }
    for(const [index,u,v] of [[0,211,297],[1,548,312],[2,860,288]])panoramaBoard(index,u,v);
    for(const [index,u,v] of [[0,245,303],[1,580,307],[2,-31,-151]])telescope(index,u,v);

    function directionSign(name,u,v) {
      const z=terrain.elevation(u,v);
      model(name,u,v,z,1.02,13,18,terrace,({box,rod})=>{
        rod([u,v,z],[u,v,z+15],1.1,"darkSteel");
        for(const [h,sign] of [[13,1],[10,-1]]) {
          box(u-1,u+1,Math.min(v,v+sign*10),Math.max(v,v+sign*10),z+h-1.8,z+h+1.2,"greenSign");
          rod([u-.98,v+sign*2,z+h],[u-.98,v+sign*8.5,z+h],.48,"face");
        }
      },true);
    }
    directionSign("station-sign",650,-258);
    directionSign("glacier-walk-sign",767,-284);
    directionSign("promenade-sign",392,227);

    const cloth={pole:["#5e6465","#8c9796","#b0b9b5"],red:["#8c5050","#b0655c","#c78377"],
      ivory:["#aab1a8","#dedfd2","#eee8d9"],blue:["#3c5969","#56758b","#7f95a2"]};
    for(const [index,u,v] of [[0,174,-231],[1,195,-245],[2,215,-258]]) {
      const z=terrain.elevation(u,v);
      model(`terrace-flag-${index}`,u,v,z,.96,21,31,cloth,({rod,strip})=>{
        rod([u,v,z],[u,v,z+27],.7,"pole");
        const flag=[[u,v,z+26],[u+9,v+1,z+25],[u+17,v-1,z+23]];
        for(let i=1;i<flag.length;i++) {
          const a=flag[i-1],b=flag[i],h=Math.min(a[2],b[2]);
          for(const [j,color] of (index===1?['blue','blue','blue']:['red','ivory','red']).entries())
            strip(a,b,h-3.5*j-3.7,h-3.5*j,1.3,color);
        }
      },true);
    }

    function intervals(points,spacing) {
      return points.flatMap((p,i)=>{
        if(i===points.length-1)return [p];
        const q=points[i+1], n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/spacing);
        return Array.from({length:n},(_,j)=>p.map((x,k)=>x+(q[k]-x)*j/n));
      });
    }

    function fencing(name, points) {
      const posts=intervals(points,18).map(([u,v])=>[u,v,terrain.elevation(u,v)]);
      for(let start=0;start<posts.length-1;start+=4) {
        const run=posts.slice(start,start+5),[u,v]=run[Math.floor(run.length/2)];
        const base=Math.min(...run.map(p=>p[2]));
        const height=Math.max(...run.map(p=>p[2]))-base+10;
        model(`${name}-${start}`,u,v,base,1.16,48,height,terrace,({rod})=>{
          run.forEach(([x,y,z],i)=>{
            if(i||!start)rod([x,y,z+.75],[x,y,z+8.38],.95,"railing");
            if(i)for(const [h,r,pigment] of [[4.15,.90,"railing"],[8.15,1.10,"railCap"]]) {
              const [px,py,pz]=run[i-1];
              rod([px,py,pz+h],[x,y,z+h],r,pigment);
            }
          });
        },true);
      }
    }
    for(const [i,marks] of [[-329,-320],[-291,-274,-230,-204,-166,-80,0,86,143]].entries()) {
      fencing(`rim-${i}`,marks.map(v=>[Math.min(terrain.rimAt(v-1.25),terrain.rimAt(v+1.25))-7.5,v]));
    }
    for(const [index,[first,last]] of [[1,7],[9,15],[17,23]].entries()) {
      fencing(`lookout-rim-${index}`,terrain.northRim.slice(first,last+1).map(([u,v])=>[u,v-8]));
    }
    fencing("east-rim",[[951,221],[982,184],[1014,137]]);
    fencing("west-descent-guard",[[373,239],[382,256],[392,271],[412,281]]);
    fencing("east-descent-guard",[[716,236],[720,254],[729,269],[747,281]]);
    fencing("stair-guard",[[670,-305],[686,-309],[702,-319],[715,-322],[723,-324]]);
    fencing("stair-guard-inland",[[676,-289],[689,-293],[710,-301],[722,-307]]);

    const upper=terrain.elevation(738,-314), lower=terrain.elevation(981,-347);
    model("upper-station",739,-314,upper,1.15,23,17,building,({box,rod})=>{
      const z=upper;
      box(722.4,755.5,-329.5,-302.2,z,z+1.3,"stone");
      box(724.2,743.5,-328.75,-312.4,z+1.16,z+9.2,"concrete");
      box(737,754,-324,-319.35,z+1.2,z+8.1,"concrete");
      box(737,754,-306.8,-303.5,z+1.2,z+8.1,"concrete");
      box(749,754.7,-323.5,-303.4,z+7.1,z+9.05,"stone");
      box(723,745.4,-329.28,-312.12,z+8.6,z+10.25,"cap");
      for(let i=0;i<4;i++) {
        box(736,755.25,-324.4+1.65*i,-302.7-1.65*i,z+8.5+i*.88,z+9.55+i*.88,"zinc");
      }
      rod([735.4,-313.6,z+12],[755.65,-313.6,z+12],.72,"cap");
      box(723.5,724.75,-325.7,-319.25,z+1.2,z+7.2,"shadow");
      box(730,738.4,-329.25,-328.15,z+3.2,z+6.95,"glass");
      box(751,754.25,-318.7,-307.3,z+1.23,z+2.15,"shadow");
    },true);

    model("lower-station",981,-347,lower,1.17,24,16,building,({box,rod})=>{
      const z=lower;
      box(964.5,998.9,-361.75,-332.5,z,z+1.3,"stone");
      box(972.5,995.7,-359.8,-335.5,z+1.2,z+8.05,"wood");
      box(966,974,-358.1,-352.1,z+1.2,z+7.5,"concrete");
      box(966,974,-341.75,-336.5,z+1.2,z+7.5,"concrete");
      box(965.5,975.6,-359.1,-335.6,z+7.05,z+8.95,"concrete");
      for(let i=0;i<5;i++) {
        box(971.25,997.24,-361+2.32*i,-334.8-2.32*i,z+7.6+i*.71,z+8.76+i*.71,"zinc");
      }
      rod([972,-347.9,z+11.8],[997,-347.9,z+11.8],.67,"cap");
      box(995.35,996.5,-351.5,-344.3,z+1.25,z+6.65,"woodDark");
      box(995.67,996.55,-349.98,-346.2,z+4.45,z+6.2,"glass");
      for(const u of [978,985,991]) box(u-2.3,u+2.3,-336,-334.95,z+3.2,z+5.8,"glass");
      box(995.35,999.2,-352.65,-343.25,z+.2,z+1.45,"cap");
    },true);

    // Short parts follow the grade and keep the rail heads and their supports together.
    const track=intervals(terrain.rail,6.1).map(([u,v])=>[u,v,terrain.elevation(u,v)]);
    for(let start=0;start<track.length-1;start+=7) {
      const run=track.slice(start,start+8), [u,v]=run[Math.floor(run.length/2)];
      const base=Math.min(...run.map(p=>p[2]))-1.1;
      const height=Math.max(...run.map(p=>p[2]))-base+5;
      model(`track-${start}`,u,v,base,1.04,30,height,terrace,({rod,strip})=>{
        run.forEach(([x,y,z],i)=>{
          const a=track[Math.max(0,start+i-1)], b=track[Math.min(track.length-1,start+i+1)];
          const length=Math.hypot(b[0]-a[0],b[1]-a[1]), nx=(a[1]-b[1])/length, ny=(b[0]-a[0])/length;
          if(i||!start)strip([x-5.6*nx,y-5.6*ny],[x+5.6*nx,y+5.6*ny],z-.4,z+1.15,2.05,"tie");
          if(i)for(const side of [-1,1]) {
            const [px,py,pz]=run[i-1], shift=side*2.95;
            const railA=[px+nx*shift,py+ny*shift,pz+1.65], railB=[x+nx*shift,y+ny*shift,z+1.65];
            rod(railA,railB,1.06,"darkSteel");
            rod([railA[0],railA[1],railA[2]+.52],[railB[0],railB[1],railB[2]+.52],.68,"steel");
          }
        });
      },true);
    }
    return {assets,props};
  }

  const austriaCentre=austriaVisitorCentre();
  const austriaLand=austriaTerrain();
  const {terrain}=austriaLand;

  registerRegionalField({
    country:"eu",id:19,key:"austria",place:"オーストリア",name:"グロースグロックナーを望む展望広場",
    site:"ケルンテン州ハイリゲンブルート、カイザー・フランツ・ヨーゼフス・ヘーエ",
    landmark:"国立公園案内所の緑の入口",
    description:"緑の戸を出て石張りの広場を歩くと、蛇紋岩と青銅の舟、山を望む案内板と展望設備が並ぶ。南東の石段から旧氷河ケーブルカーの軌道へ下り、岩棚の道がパステルツェの融水湖まで続く。対岸では雪稜から氷河とモレーンが谷を下る。展望設備を広場の周囲にまとめ、岩棚の落差と谷の距離を縮めている。",
    sources:[
      ["グロースグロックナー高所道路・案内所と展望広場","https://www.grossglockner.at/de/naturerlebnis-grossglockner/kaiser-franz-josefs-hoehe"],
      ["ホーエ・タウエルン国立公園・2025年の案内所と展望所","https://hohetauern.at/images/250307_SoPro_2025_WEB.pdf#page=21"],
      ["ハイリゲンブルート村・2025年の土地利用図","https://heiligenblut.gv.at/fileadmin/heiligenblut/user_upload/Planunterlagen_FlaeWi_2025__1_.pdf#page=5"],
      ["国立公園・ガムスグルーベン道の案内図","https://www.parcs.at/nphtk/pdf_public/2019/38353_20190808_111803_InfoGamsgrubenweg.pdf"],
      ["国立公園・パステルツェ氷河道と旧ケーブルカーの案内図","https://www.parcs.at/nphtk/pdf_public/2019/38354_20190808_111911_InfoGletscherwegPasterze.pdf"],
      ["ホーエ・タウエルン国立公園・2023年に設置された観察用望遠鏡","https://tauernfreund.at/de/ueber-uns/neuigkeiten/uebergabe-des-neuen-beobachtungsfernrohres-auf-der-kaiser-franz-josefs-hoehe.html"],
      ["高所道路・展望テラスと野外展示の写真","https://www.grossglockner.at/de/die-hochalpenstrasse/erlebniswelten-am-grossglockner"],
      ["ヨハン・ヴァイリンガー・展望広場の作品 Wellenberg","https://www.weyringer.com/skulpturen"],
      ["オーストリア・アルペン協会・パステルツェの写真と測量","https://www.alpenverein.at/portal/service/presse/2026/2026_07_02_pasterze.php"],
      ["オーストリア各州・ウィーン市・正射画像","https://basemap.at/orthofoto/"],
    ],
    terrain,fort:austriaCentre.parts,fortScale:austriaCentre.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const buildings=austriaHighBuildings(terrain);
      const layers=[austriaLand,austriaScenery(terrain),buildings];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=austriaFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??austriaHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??austriaHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const stamp=austriaVisitorStamp(renderer,art.camera,austriaCentre,paint,frame,buildings.restaurant);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        paint(ctx,view,project) {
          scene.paint(ctx,view,project);
          stamp.prepare(view,project);
        },
        drawEnemyFort:stamp.drawEnemyFort,
      };
    },
  });

})();

