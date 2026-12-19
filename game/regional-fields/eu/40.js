"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -24;
  const bridgeU = 430, bridgeV = 410, nearBank = 292, farBank = 528;
  const clamp = (value, lower, upper) => Math.min(upper, Math.max(lower, value));
  function ease(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createModel(unit = 1, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    return {parts, box, oval, rod};
  }

  const stoneColors = {
    rubble: ["#666257", "#918875", "#b3a994"],
    limestone: ["#8f8977", "#b8af98", "#d4cab4"],
    cream: ["#a19783", "#cbbfa7", "#e5d9bf"],
    mortar: ["#645e52", "#80786b", "#9e9581"],
    dark: ["#373730", "#504c42", "#696353"],
    moss: ["#62674b", "#7d8059", "#a1a17b"],
  };

  function acropolis() {
    const u = 37, v = 0, unit = 1.65;
    const m = createModel(unit, u, v), {box, rod} = m;
    const back = 1, face = 66;
    // The barbican wings terminate behind the portal's threshold.
    for (const [a, b] of [[-81, -22], [22, 81]]) {
      box(back, face, a, b, 0, 43, "rubble");
      box(back + 4, face - 6, a, b, 43, 46, "limestone");
      box(face - 8, face + 1, a, b, 43, 51, "limestone");
      for (let x = a + 1; x + 6 < b; x += 14) {
        box(face - 8, face + 1, x, Math.min(b, x + 9), 51, 55 - 2 * Number(x % 3 === 0), "rubble");
      }
      for (let row = 0; row < 8; row++) {
        const z = row * 5.4 + .8;
        for (let x = a + (row % 2) * 5; x < b - 2; x += 11) {
          box(face - 1.5, face + .55, x, Math.min(b, x + 8.5 + Math.sin(row + x)), z, z + 3.8,
            Math.sin(x * .58 + row * 1.8) > -.15 ? "limestone" : "rubble");
        }
        for (let y = back + (row % 2) * 6; y < face - 1; y += 13) {
          const x = a < 0 ? a : b;
          box(y, Math.min(face, y + 10), x - .8, x + .8, z, z + 3.8, "limestone");
        }
      }
    }
    for (const [a,b,h] of [[-76,-43,62],[47,79,56]]) {
      box(back - 1, back + 29, a, b, 0, h, "rubble");
      box(back - 1, back + 31, a-1, b+1, h-3, h, "limestone");
      box(back + 26, back + 30, a-1, b+1, h, h+6, "limestone");
      for (let x=a; x<b-6; x+=11) box(back+25, back+30, x, x+6, h+6, h+9, "rubble");
      for (const z of [33,46]) box(back+29, back+30, (a+b)/2-1.6, (a+b)/2+1.6, z, z+7, "dark");
    }
    // One deep barrel vault and a pale arch ring, assembled from radial stone courses.
    const half = 21, spring = 17, rise = 20;
    for (let x = -31; x < 31; x += 1.65) {
      const mid = x + .825;
      const inner = Math.abs(mid) < half ? spring + rise * Math.sqrt(1 - (mid / half) ** 2) : 0;
      const outer = Math.abs(mid) < half + 8 ? spring + (rise + 8) * Math.sqrt(1 - (mid / (half + 8)) ** 2) : 0;
      box(back + 8, face + 2, x, x + 1.75, inner, 49, "rubble");
      if (outer > inner) box(face + 1.7, sill, x, x + 1.75, inner, outer, "cream");
      if (inner > 0) box(back+8, face+1, x, x+1.75, inner, inner + 2.5, "dark");
    }
    for (const sign of [-1, 1]) {
      const a = Math.min(sign * half, sign * (half + 8)), b = a + 8;
      box(face, sill, a, b, 0, spring, "cream");
      const inner=sign*half;
      box(back+8,face+1,inner-1,inner+1,0,spring,"dark");
      for (const z of [6,12]) box(sill-.3, sill, a,b,z,z+1.3,"mortar");
      for (let i=0; i<7; i++) {
        const a = .13 + i * .20;
        rod([sill, sign * half * Math.cos(a), spring + rise * Math.sin(a)],
          [sill, sign * (half+8) * Math.cos(a), spring + (rise+8) * Math.sin(a)], .72, "mortar");
      }
    }
    box(face - 2, sill, -31, 31, 48, 52, "limestone");
    box(face - 8, face + 1, -28, 28, 52, 55, "rubble");
    for (const x of [-25,-12,0,13]) box(face-8,face+1,x,x+8,55,60,"limestone");
    box(sill-2,sill,-4,4,40,48,"cream");
    return {parts: m.parts, colors: stoneColors, unit, u, v, sill, bounds: {radius: 55, height: 50}};
  }

  function beratTerrain() {
    const colors = {
      cobble: "#bdb3a1", cobbleJoint: "#aaa08e", lane: "#b2a996", laneJoint: "#9e9687",
      paving: "#cbbda4", pavingJoint: "#b6ac98", curb: "#ded0b6", earth: "#a39a81", gravel: "#c3b89c",
      grass: "#8a9261", brush: "#718052", limestone: "#bcb9a8", rockFace: "#999887", shelf: "#d2cbbb",
      quay: "#c5bca5", quayFace: "#948875", wall: "#898273", wallCap: "#d3c8ad", wallFace:"#776e5f", gateFloor:"#686158",
      water: "#5a958b", waterStreak: "#659f96", shallow: "#78a698",
    };
    const wet = new Set(["water", "waterStreak", "shallow"]);
    const walkableMaterials = new Set(["cobble", "cobbleJoint", "lane", "laneJoint", "paving", "pavingJoint", "curb", "earth", "gravel", "grass"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    function banks(u) {
      const bend = ease(30, 115, Math.abs(u-bridgeU)) * (16 * Math.sin((u-bridgeU)*.006) + 7*Math.sin((u-bridgeU)*.013));
      return [nearBank+bend, farBank+bend + ease(33,140,Math.abs(u-bridgeU))*10*Math.sin(u*.008)];
    }
    function contour(u) {
      return -14*Math.sin(u*.009) + 8*Math.sin(u*.018 + .7);
    }
    const rows = [
      {center:-264, width:60, z:12, houses:[[203,0],[288,1],[378,2],[458,0],[553,1],[656,2],[752,3],[847,1],[942,0],[1023,2]]},
      {center:-335, width:57, z:27, houses:[[295,2],[385,3],[481,1],[577,0],[667,2],[757,1],[848,0],[936,3],[1025,1],[1120,2]]},
      {center:-404, width:57, z:44, houses:[[387,1],[477,2],[557,0],[644,3],[738,1],[820,2],[900,0],[985,3],[1080,2],[1160,1]]},
    ];
    const goricaRows = [
      {center:586, width:58, z:12, houses:[[-20,4],[90,5],[195,4],[300,5],[665,4],[780,5],[890,4],[1005,5]]},
      {center:703, width:54, z:37, houses:[[25,6],[103,7],[175,6],[251,7],[322,6],[652,7],[729,6],[806,7],[884,6],[949,7]]},
    ];
    const branches = [-21, 160, 547, 748, 930];
    function cobblestone(u,v,across,along) {
      const row=Math.floor(v/across), x=u+(row%2)*along/2;
      return v-row*across<3.6 || x-Math.floor(x/along)*along<3.5;
    }
    function masonry(u,v) {return cobblestone(u,v,14,24) ? "laneJoint" : "lane";}
    function rowCenter(row,u,side) {return row.center + (side===-1 ? contour(u) : banks(u)[1]-farBank);}
    function hill(u,v) {
      const d=-v+contour(u), rise= Math.max(0,d-203);
      return 12*ease(0,26,rise) + 15*ease(62,95,rise) + 17*ease(139,164,rise) + 28*ease(223,330,rise);
    }
    const wallPath = [[18,-78],[20,-146],[2,-209],[-42,-258],[-95,-313],[-175,-337],[-270,-353]];
    const rearWall = [[18,78],[0,114],[-38,149],[-75,184],[-117,218],[-183,229],[-246,202]];
    const wall = indexTerrainFeatures([{shape:"line",width:10,edge:4,points:wallPath},{shape:"line",width:10,edge:4,points:rearWall}]);
    function sample(u,v) {
      const [near,far] = banks(u), riverDist=Math.min(v-near,far-v);
      if (riverDist>0) {
        const streak=Math.sin(u*.026+v*.087 + 1.5*Math.sin(u*.009))*Math.cos(v*.11)>.6;
        return {z:waterLevel,material:riverDist<15?"shallow":streak?"waterStreak":"water"};
      }
      if (v>=far) {
        const distance=v-far, bridgeRoad=Math.abs(u-bridgeU)<20;
        if (distance<5) return {z:0,material:"quay"};
        if (distance<28 || bridgeRoad && distance<172) {
          return {z:0,material:cobblestone(u,v,16,29)?"pavingJoint":"paving"};
        }
        const d=v-(far-farBank);
        const h=12*ease(558,568,d)+25*ease(626,672,d)+18*ease(735,808,d);
        for (const row of goricaRows) {
          const offset=v-rowCenter(row,u,1);
          if (Math.abs(offset)<row.width/2+7) return {z:row.z,material:offset<-row.width/2+8?masonry(u,v):"earth"};
        }
        const coarse=noise(u/49,v/38), fine=noise(u/21,v/23), step=Math.sin((d+8*Math.sin(u*.023))*.15);
        return {z:h,material:coarse>.70?"brush":coarse<.34&&step>.48?"shelf":coarse<.39&&fine>.65?"limestone":"grass"};
      }
      if (v>near-40) return {z:0,material:v>near-5?"quay":cobblestone(u,v,17,28)?"pavingJoint":"paving"};
      if (v>196 && u>35) {
        if (Math.abs(u-bridgeU)<24 || v>near-72) return {z:0,material:cobblestone(u,v,16,28)?"pavingJoint":"paving"};
        return {z:0,material:noise(u/55,v/20)>.48?"grass":"gravel"};
      }
      const castleRise=40*ease(0,105,-u)*(1-.40*ease(182,275,Math.abs(v)));
      const ridgeWeight=wall(u,v).reduce((max,path)=>Math.max(max,path.weight(u,v)),0);
      for(const [x,y] of [[-38,149],[-117,218],[2,-209]]) {
        const distance=Math.max(Math.abs(u-x),Math.abs(v-y));
        if(distance<15){
          const z=hill(u,v)+castleRise+32+(distance>8&&distance<14&&(Math.floor(u/8)+Math.floor(v/8))%2===0?6:0);
          return {z,material:distance>8?"wallCap":"wall"};
        }
      }
      if (ridgeWeight>.05) {
        const teeth=Math.floor((u+v*1.5)/12)%2===0?4:0;
        const z=hill(u,v)+castleRise+20+ridgeWeight*6+teeth;
        return {z,material:ridgeWeight>.65?"wallCap":"wall"};
      }
      if(u<12 && castleRise>2) {
        const grit=noise(u/25,v/25), bands=Math.sin((-u+6*Math.sin(v*.06))*.24);
        return {z:castleRise+hill(u,v),material:grit>.70?"brush":grit>.57?"grass":bands>.45?"shelf":bands<-.45?"rockFace":"limestone"};
      }
      if(u<50&&u>0&&Math.abs(v)<20)return {z:0,material:"gateFloor"};
      if (v>=-202) {
        const offset=v-11*Math.sin(u*.007), threshold=118+11*Math.sin(u*.012);
        return {z:0,material:Math.abs(Math.abs(offset)-threshold)<7?"curb": Math.abs(offset)<threshold || u<165?
          cobblestone(u,v,23,37)?"cobbleJoint":"cobble":Math.abs(v)>179?"lane":noise(u/85,v/27)>.57?"earth":"gravel"};
      }
      const z=hill(u,v);
      for (const row of rows) {
        const offset=v-rowCenter(row,u,-1);
        // These tight shelves follow the curving streets instead of one shared plinth.
        if (u>135+(row.z-16)*2 && Math.abs(offset)<row.width/2+8) {
          if (offset>row.width/2-8 || branches.some(x=>Math.abs(u-x-contour(u))<9)) return {z:row.z,material:masonry(u,v)};
          return {z:row.z,material:noise(u/44,v/33)>.71?"grass":"earth"};
        }
      }
      const d=-v+contour(u), strata=Math.sin(d*.21 + 2*Math.sin(u*.025)), coarse=noise(u/48,v/31), fine=noise(u/18,v/21);
      return {z,material:coarse>.69?"brush":coarse>.57?"grass":strata>.62?"shelf":strata<-.6?"rockFace":fine>.44?"limestone":"earth"};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    const terrain={base:"land", color:colors.cobble, floorColor:colors.cobble, colors, walkableMaterials,
      sample, banks, rows, goricaRows, rowCenter, wallPath,
      isWater(u,v){return wet.has(sample(u,v).material);},
      elevation(u,v){return Math.round(sample(u,v).z/cell)*cell;},
      features:[{shape:"area",material:"cobble",level:0,points:[[52,-198],[952,-198],[952,198],[52,198]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=360,width=2*half+1,area=width*width,origin=11;
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},values={},names=[];
        for (const [name,hex] of Object.entries(colors)) {
          const rgb=parseInt(hex.slice(1),16), channels=[rgb>>16,rgb>>8&255,rgb&255];
          values[name]=shades.map(s=>channels.reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*s)),0));
          const first=palette[name]=grid.ramp(...values[name]);
          values[name].forEach((_,i)=>{names[first+i]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),faces=new Uint8Array(area),raw=new Float32Array(area);
        let highest=origin;
        const masonryNames=new Set(["quay","wall","wallCap","paving","pavingJoint","lane","laneJoint"]);
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell;
          const {z,material}=sample(u,v);
          raw[i]=z; heights[i]=origin+Math.round(z/cell); highest=Math.max(highest,heights[i]); tops[i]=palette[material];
        }
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const i=row*width+col,z=raw[i],name=names[tops[i]];
          const du=((row+1<width?raw[i+width]:z)-(row?raw[i-width]:z))/(2*cell);
          const dv=((col?raw[i-1]:z)-(col+1<width?raw[i+1]:z))/(2*cell);
          const light=wet.has(name)?0:clamp(Math.round((du*.65-dv*.50)*1.8+(hash(col,row)-.5)*.7),-2,2);
          tops[i]+=3+light;
          const face=name==="quay"?"quayFace":name==="wall"||name==="wallCap"?"wallFace":masonryNames.has(name)?"wall":"rockFace";
          faces[i]=palette[face]+2+Math.round(light/2);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(row,col,i,z)=>
          faces[i]-Number(masonryNames.has(names[tops[i]])&&(z+(row>>3)+(col>>4))%3===0));
        const waterColors=new Set([...wet].map(name=>values[name][3]));
        let lastView,mask;
        baked.waterMask=(ctx,view)=>{
          if(lastView===view)return mask;
          const data=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          mask=new Uint8Array(data.length);
          for(let i=0;i<data.length;i++){
            const c=data[i],rgb=((c&255)<<16)|(c&0xff00)|((c>>>16)&255);
            if(waterColors.has(rgb))mask[i]=1;
          }
          lastView=view; return mask;
        };
        baked.materialAt=(u,v)=>{
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        };
        return baked;
      },
    };
    return terrain;
  }

  const townColors={
    ...stoneColors,
    plaster:["#c8c3b8","#f2eee5","#fff9ee"], warm:["#b5a28c","#e4d5bc","#f5ebcf"],
    tile:["#84503f","#b66a4e","#d68d65"], oldTile:["#694136","#94523e","#b96b50"],
    roofEdge:["#664a37","#8b5b45","#b17d5d"], window:["#3d4039","#55564b","#73736a"],
    pane:["#4d5d5b","#677b77","#92a49a"], timber:["#5e4936","#8b684b","#aa8761"],
    door:["#504435","#75604a","#94795e"], olive:["#516547","#728653","#97a370"],
    twig:["#574f3d","#7a684b","#a28a65"], brush:["#586c40","#7e8e51","#a1aa6b"],
  };
  const houseTypes=[
    {label:"mangalem-window-house",width:30,depth:18,height:42,windows:5,roof:9,style:"windows",walls:"plaster"},
    {label:"mangalem-balcony-house",width:37,depth:19,height:38,windows:4,roof:12,style:"balcony",walls:"plaster"},
    {label:"mangalem-narrow-house",width:25,depth:21,height:48,windows:3,roof:10,style:"stone",walls:"warm"},
    {label:"mangalem-merchant-house",width:35,depth:22,height:29,windows:5,roof:9,style:"shop",walls:"plaster"},
    {label:"gorica-veranda-house",width:41,depth:23,height:39,windows:5,roof:12,style:"veranda",walls:"plaster"},
    {label:"gorica-merchant-house",width:39,depth:21,height:42,windows:4,roof:10,style:"balcony",walls:"warm"},
    {label:"gorica-stone-home",width:23,depth:16,height:23,windows:3,roof:9,style:"cottage",walls:"limestone"},
    {label:"gorica-plaster-home",width:25,depth:18,height:28,windows:3,roof:10,style:"cottage",walls:"plaster"},
  ];

  function houseModel(type) {
    const unit=1.25, m=createModel(unit),{box,rod}=m;
    const {width:w,depth:d,height:h,windows,roof,style,walls}=type;
    const basement=style==="stone"?16:10;
    box(-d,d,-w,w,0,basement,"rubble");
    box(-d,d,-w,w,basement,h,walls);
    for(let z=2;z<basement;z+=4.5)for(let x=-w+(Math.floor(z/4.5)%2)*4;x<w-1;x+=10) {
      box(d-.7,d+.8,x,Math.min(w,x+7.5),z,z+3,"limestone");
      box(-d-.7,-d+.5,x,Math.min(w,x+7.5),z,z+3,"limestone");
      if(x>-w+5&&x<w-5)box(-d,d,-w-.4,-w+.4,z,z+2.2,"limestone");
    }
    const tall=style!=="cottage" && style!=="shop";
    const levels=tall?[basement+3,h-13]:[h-14];
    for(const z of levels)for(let i=0;i<windows;i++) {
      const x=-w+(i+.5)*2*w/windows, half=Math.min(3.2, .18*2*w/windows), top=z+8.4;
      for(const sign of [-1,1]) {
        const y=sign*d;
        box(y-.8,y+.8,x-half-1.1,x+half+1.1,z-1.1,top+1.1,"timber");
        box(y-1.25,y+1.25,x-half,x+half,z,top,"window");
        box(y-1.7,y+1.7,x-half+.6,x+half-.6,z+2,top-1.4,"pane");
        box(y-2,y+2,x-.45,x+.45,z,top,"timber");
        box(y-1.9,y+1.9,x-half-1.3,x+half+1.3,z-1.4,z-.1,"cream");
      }
    }
    for(const z of levels)for(const y of [-d*.46,d*.46])for(const sign of [-1,1]) {
      const x=sign*w;
      box(y-3.2,y+3.2,x-.9,x+.9,z,z+8,"timber");
      box(y-2.3,y+2.3,x-1.4,x+1.4,z+1,z+7,"window");
    }
    const entry=style==="shop"?w*.32:0;
    box(d-.7,d+1.1,entry-4,entry+4,0,11,"door");
    box(d+.7,d+2.2,entry-.5,entry+.5,1,10,"timber");
    box(d+.7,d+3,entry-5,entry+5,0,1.6,"cream");
    if(style==="shop")box(d-.8,d+1.2,-w*.73,-w*.10,2,10,"dark");
    if(style==="balcony" || style==="veranda") {
      const limit=style==="veranda"?w-4:w*.53, z=style==="veranda"?12:h-15;
      // The upper merchant galleries continue around the side facing the valley.
      for(const sign of [-1,1]){
        const near=sign*d, outer=sign*(d+6), a=Math.min(near,outer), b=Math.max(near,outer);
        if(sign<0&&style!=="veranda")continue;
        box(a,b,-limit,limit,z-1.8,z,"timber");
        box(outer-1,outer+1,-limit,limit,z+6,z+7,"timber");
        for(let x=-limit;x<=limit;x+=5)rod([outer,x,z],[outer,x,z+6],.65,"timber");
        if(style==="veranda") {
          for(let x=-limit;x<=limit;x+=14)rod([outer,x,z],[outer,x,z+15],1,"timber");
          box(a-.7,b+.7,-limit-1,limit+1,z+15,z+17,"oldTile");
        }
      }
      if(style==="veranda") {
        box(-d,d,w,w+6,11,13,"timber");
        for(let y=-d;y<=d;y+=7)rod([y,w+5,13],[y,w+5,20],.7,"timber");
        box(-d,d,w+4.5,w+5.8,19,20.4,"timber");
      }
    }
    box(-d-2,d+2,-w-2,w+2,h,h+2.1,"roofEdge");
    const tile=style==="stone"||style==="veranda"?"oldTile":"tile";
    const steps= Math.max(5,Math.round(roof/1.6));
    for(let k=0;k<steps;k++) {
      const f=k/steps, next=(k+1)/steps, z=h+2+roof*f;
      const slopeD=(d+3)*(1-f), slopeW=w+3-(style==="stone"?3:10)*f;
      box(-slopeD,slopeD,-slopeW,slopeW,z,h+2+roof*next,tile);
      if(k%2===0)for(let x=-slopeW+4;x<slopeW-1;x+=7) {
        const trim=style==="stone"?"tile":"oldTile";
        box(-slopeD-.4,-slopeD+1.3,x,x+1.2,z,z+1.2,trim);
        box(slopeD-1.3,slopeD+.4,x,x+1.2,z,z+1.2,trim);
      }
    }
    if(style!=="shop"){
      box(-4,1,w*.44,w*.44+5,h+roof-3,h+roof+8,"limestone");
      box(-5,2,w*.44-1,w*.44+6,h+roof+7,h+roof+9,"cream");
    }
    return {parts:m.parts,unit,bounds:{radius:Math.ceil((w+8)/unit),height:Math.ceil((h+roof+11)/unit)}};
  }

  function bridgeModel() {
    const unit=1.6, base=-36, m=createModel(unit,bridgeU,bridgeV),{box}=m;
    const endA=252,endB=568, half=13.6, start=nearBank+17.5, spacing=33.5;
    function deck(v){return 13*Math.sin(Math.PI*clamp((v-endA)/(endB-endA),0,1));}
    // Seven semicircular barrels share the same stone deck and stand on six cutwater piers.
    for(let v=endA;v<endB;v+=1.6) {
      const mid=v+.8, top=deck(mid), n=Math.round((mid-start)/spacing), delta=mid-(start+n*spacing);
      const under=n>=0&&n<7&&Math.abs(delta)<half;
      const spring=-14, arch=under?spring+half*Math.sqrt(1-(delta/half)**2):base;
      box(bridgeU-13,bridgeU+13,v,v+1.65,arch-base,top-base,"limestone");
      for(const side of [-1,1]) {
        const x=bridgeU+side*13;
        if(under)box(x-1.1,x+1.1,v,v+1.65,arch-base,Math.min(top-2,arch+3.8)-base,"cream");
        box(x-2,x+2,v,v+1.65,top-base-2,top-base,"cream");
        if(v>endA+4&&v<endB-5) {
          box(x-1.9,x+1.9,v,v+1.65,top-base,top-base+5.1,"rubble");
          box(x-2.3,x+2.3,v,v+1.65,top-base+5,top-base+6.4,"cream");
        }
      }
      for(let z=Math.ceil((arch+5)/5)*5;z<top-3;z+=5) {
        if(Math.floor((v+z*.8)/4)%3!==0)continue;
        box(bridgeU-13.5,bridgeU-12.3,v,v+1.45,z-base,z-base+3,"rubble");
        box(bridgeU+12.3,bridgeU+13.5,v,v+1.45,z-base,z-base+3,"rubble");
      }
    }
    for(let i=0;i<6;i++) {
      const v=start+(i+.5)*spacing;
      box(bridgeU-18,bridgeU+18,v-3,v+3,0,18,"rubble",1.8);
      box(bridgeU-17,bridgeU+16,v-3.2,v+3.2,17,20,"cream",1.4);
    }
    for(const v of [endA,endB]) {
      box(bridgeU-13,bridgeU+13,v-3.5,v+3.5,0,-base,"limestone");
    }
    return {parts:m.parts,unit,base,endA,endB,bounds:{radius:105,height:40}};
  }

  function beratAssets(terrain) {
    const assets=[], props=[];
    const add=(label, recipe, surface=false)=>assets.push({label,...recipe,colors:townColors,surface});
    const place=(label,u,v,size,angle,z=terrain.elevation(u,v))=>props.push({label,u,v,size,angle,z});
    for(const type of houseTypes)add(type.label,houseModel(type));
    for(const [side,rows] of [[-1,terrain.rows],[1,terrain.goricaRows]])for(const row of rows) {
      for(const [u,index] of row.houses) {
        const v=terrain.rowCenter(row,u,side), gradient=(terrain.rowCenter(row,u+8,side)-terrain.rowCenter(row,u-8,side))/16;
        const angle=heading+90*Math.sign(-side)+Math.atan(gradient)*180/Math.PI;
        place(houseTypes[index].label,u,v,1.25,angle);
      }
    }
    const bridge=bridgeModel();
    add("gorica-bridge",bridge); place("gorica-bridge",bridgeU,bridgeV,bridge.unit,heading,bridge.base);
    {
      const m=createModel(1.1),{box,oval,rod}=m;
      rod([0,0,0],[0,-1,13],2,"twig");
      for(const [u,v,z,ru,rv,rz] of [[-5,-6,15,8,7,8],[5,7,18,9,7,8],[4,-4,21,10,7,7],[-7,4,20,9,8,6],[0,0,26,7,6,5]]) {
        rod([0,0,9],[u,v,z],1.3,"twig"); oval(u,v,z,ru,rv,rz,"olive");
      }
      add("olive",{parts:m.parts,unit:1.1,bounds:{radius:18,height:33}});
    }
    {
      const m=createModel(1),{oval}=m;
      oval(-4,0,3,6,7,3,"brush"); oval(4,3,4,6,5,4,"olive"); oval(0,-5,3,6,6,3,"brush");
      add("scrub",{parts:m.parts,unit:1,bounds:{radius:12,height:10}});
    }
    {
      const m=createModel(1.25),{box}=m;
      box(-6,5,-13,13,0,3,"limestone",2);
      box(-5,5,-10,11,2,5,"rubble",2); box(-4,5,-8,8,4,7,"cream",2);
      add("limestone-outcrop",{parts:m.parts,unit:1.25,bounds:{radius:16,height:8}},true);
    }
    for(const [u,v,size] of [[-23,-236,1.1],[45,-255,1.1],[114,-281,1.1],[155,-327,1.0],[194,-364,1.0],
      [293,-390,1.1],[367,-472,1.1],[479,-474,1.1],[537,-500,1.1],[740,-494,1.1],[907,-475,1.1],
      [25,278,1.0],[140,269,1.0],[232,270,.95],[585,281,1.05],[721,280,1.0],[809,277,1.0],[980,279,1.0],
      [78,742,1.1],[215,750,1.1],[285,745,1.1],[507,748,1.1],[618,743,1.1],[699,758,1.0]]){
      if(!terrain.isWater(u,v)&&Math.abs(terrain.elevation(u,v)-terrain.elevation(u+8,v))<=4)
        place("olive",u,v,size,heading+u%17);
    }
    for(const [u,v,size] of [[-88,-260,1.2],[-18,-222,1.1],[53,-237,1.4],[99,-247,1.2],[166,-284,1.4],[234,-363,1.3],
      [260,-415,1.2],[310,-456,1.4],[369,-493,1.1],[558,-478,1.3],[719,-482,1.3],[903,-505,1.3],
      [62,234,1],[148,242,1],[243,238,1],[309,243,1],[552,239,1],[655,244,1],[752,243,1],[881,243,1],[1028,247,1],
      [28,714,1.3],[129,725,1.3],[179,741,1.3],[263,721,1.2],[350,712,1.2],[506,714,1.3],[579,711,1.3],[655,723,1.2],[750,718,1.4]]){
      if(!terrain.isWater(u,v))place("scrub",u,v,size,heading+u%28);
    }
    for(const [u,v] of [[-70,-224],[-41,-252],[18,-241],[70,-281],[116,-306],[160,-343],[213,-389],[283,-424],
      [337,-483],[395,-491],[541,-511],[707,-508],[933,-487],[91,752],[158,735],[298,757],[542,756]]){
      const z=terrain.elevation(u,v); if(!terrain.isWater(u,v))place("limestone-outcrop",u,v,1.25,heading+u%20,z-2);
    }
    return {assets,props};
  }

  function createFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum","moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors), names=new Map(entries.map(([name],i)=>[name,slots[i]])), pixels=[0];
        if(entries.length>slots.length)throw new RangeError("ベラトの色数が上限を超えました");
        for(const [,ramp] of entries)for(const hex of ramp){
          const rgb=parseInt(hex.slice(1),16); pixels.push((0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0);
        }
        palettes.set(colors,{names,pixels});
      }
      const {names,pixels}=palettes.get(colors);
      return {parts:parts.map(part=>part.replace(/\S+$/,name=>names.get(name)??name)),pixelColors:pixels};
    }
    const models=new Map(assets.map(asset=>[asset.label,{...asset,...paint(asset.parts,asset.colors),frames:new Map()}]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label); if(!item)return fallback(label,angle,size,stretch);
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/1.45*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
      if(!item.frames.has(key)) {
        const bounds={radius:Math.ceil(item.bounds.radius*resolution*Math.max(1,stretch))+2,height:Math.ceil(item.bounds.height*resolution)+2};
        const volume=renderer.sculpt(item.parts.join(";"),resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:item.pixelColors},angle,{depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function fortStamp(renderer,camera,fort,paint) {
    const yaw=camera.heading*Math.PI/180, du=fort.u-fort.sill,dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw), depth=(du*Math.cos(yaw)-dv*Math.sin(yaw))*camera.pitch;
    const {parts,pixelColors}=paint(fort.parts,fort.colors), volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas"); renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function waterMotion(ground,camera,terrain) {
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),frac=x=>x-Math.floor(x);
    return (ctx,view,seconds)=>{
      if(seconds===null)return;
      const mask=ground.waterMask(ctx,view),{width,height,scale,middle}=view;
      ctx.save();ctx.fillStyle="#caeadd";
      for(let i=0;i<184;i++) {
        const u=-280+1600*frac(i*.618-seconds*.031), [near,far]=terrain.banks(u),v=near+8+(far-near-16)*frac(i*.371);
        for(let k=0;k<5;k++) {
          const x=Math.round(width/2+(-(u+k*2.8-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u+k*2.8-500)*cos-v*sin)*camera.pitch-waterLevel)*scale);
          if(x<0||x>=width||y<0||y>=height||!mask[y*width+x])continue;
          ctx.globalAlpha=.40*Math.sin(Math.PI*(k+.5)/5);ctx.fillRect(x,y,1,1);
        }
      }
      ctx.restore();
    };
  }

  const fort=acropolis(),terrain=beratTerrain();
  registerRegionalField({
    country:"eu",id:40,key:"albania",place:"アルバニア",
    name:"ベラトの千の窓とオスム川",
    site:"ベラト城丘・マングァレム歴史地区からオスム川、ゴリツァ地区",
    landmark:"ベラト城アクロポリス東門とバービカン",
    description:"城丘を守る低い石塔と厚いアーチの東門から石畳を進むと、白漆喰と赤茶色の瓦屋根を持つマングァレムの家並みが斜面に重なる。石積みの河岸と遊歩道に沿ってオスム川が流れ、七連の石造アーチを持つゴリツァ橋の先では大きな木のベランダを持つ家々と丘の小さな石の住居が見える。城丘までの距離と高低差、橋の長さ、両地区の戸数を縮め、細い石畳の路地を戦場の幅に広げている。",
    sources:[
      ["アルバニア観光局・ベラト城アクロポリス","https://www.akt.gov.al/en/attractions/acropolis/"],
      ["アルバニア観光局・ベラト城","https://akt.gov.al/en/attractions/The-Castle-of-Berat/"],
      ["アルバニア観光局・マングァレム地区","https://akt.gov.al/en/atraksionet/mangalemi/"],
      ["アルバニア観光局・ゴリツァ地区","https://akt.gov.al/en/atraksionet/lagjia-gorice/"],
      ["アルバニア観光局・ゴリツァ橋","https://akt.gov.al/en/atraksionet/ura-e-gorices/"],
      ["ベラト市・旧市街観光地図と地区写真","https://www.berat.al/assets/pdf/berati%20map%2059.4x42%20cm.pdf#page=2"],
      ["UNESCO世界遺産・ベラトとジロカストラ歴史地区地図","https://whc.unesco.org/en/list/569/maps/"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const {camera}=art,ground=terrain.build(renderer,camera),{assets,props}=beratAssets(terrain);
      const {frame,paint,models}=createFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,camera.pitch);
      for(const item of models.values())model(item.label,item.parts,heading,item.surface);
      for(const {label,u,v,size,angle,z} of props){baseZ=z;scene.place(label,u,v,size,angle);}
      baseZ=undefined;
      const animate=waterMotion(ground,camera,terrain);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,seconds){scene.paintMotion(ctx,view,seconds);animate(ctx,view,seconds);},
        drawEnemyFort:fortStamp(renderer,camera,fort,paint)};
    },
  });
})();

