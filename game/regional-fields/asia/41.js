"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const fortScale = 1.65, doorForward = 25;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,ex,ey,ez,radius,material) => `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x,y,z,height,lower,upper,depth,material) => `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;

  // 西（+v）の湾と東（-v）の外海の間で、岬は南（+u）へゆるく広がる。
  const {noise:shoreNoise}=createFieldTerrainGrid();
  function coast(u,west){
    const tip=Math.min(1,Math.sqrt(Math.max(0,(u+148)/211)));
    const rugged=shoreNoise(u/40,west?15:29)*39+shoreNoise(u/17,2)*14;
    return tip*(west?296+Math.max(0,u-353)*.29+49*Math.cos((u-235)/121)+rugged:
      317+Math.max(0,u-512)*.43+62*Math.sin(u/98)+rugged);
  }
  const westShore=u=>coast(u,true),eastShore=u=>-coast(u,false);
  const coastWater=(u,v)=>u<=-148||v>westShore(u)||v<eastShore(u);

  function fatucamaTerrain() {
    const colors = {
      asphalt: "#777677", steps: "#c8c1ad", stepShade: "#a69b88", path: "#b6ad99", joint: "#837969",
      sand: "#d6c495", beach: "#c9ad78", earth: "#a97454", stone: "#786b5d",
      cliff: "#5e5a52", scrub: "#667a50", leaf: "#80945c", flower: "#bf8964",
      shallow: "#68a9ae", reef: "#438892", sea: "#276a7b", foam: "#b9d9c8",
    };
    const wet = new Set(["shallow","reef","sea","foam"]);
    const walkableMaterials = new Set(["asphalt","steps","stepShade","path","joint","sand","beach","earth","stone","cliff","scrub","leaf","flower"]);
    const {noise,hash} = createFieldTerrainGrid();
    const clamp = (value,low,high) => Math.max(low,Math.min(high,value));

    function sample(u,v) {
      const west = westShore(u), east = eastShore(u);
      const d=Math.abs(v),side=v>0,shore=Math.min(west-v,v-east,u+148);
      const n=noise(u/55,v/42),f=noise(u/23,v/17),grain=hash(u,v);
      if(shore<=0){
        const depth=-shore+16*f+24*n+Math.sin(u*.038+v*.05)*11;
        return {z:-56,material:shore>-9&&grain>.36?"foam":depth<50?"shallow":depth<(side?123:77)+n*52?"reef":"sea"};
      }
      // 岬の鞍部で石段を受け、西の湾に沿って下るカーブへつなぐ。
      if(u>=628){
        const turn=clamp((u-916)/335,0,1),axis=-12+42*Math.sin((u-633)/143)+turn*turn*400;
        const lane=Math.abs(v-axis);
        const radius=80+Math.min(46,(u-628)*.19);
        if(lane<radius+30&&shore>112){
          if(lane>radius+15)return {z:0,material:"stone"};
          if(lane>radius)return {z:0,material:"steps"};
          if(lane>radius-10)return {z:0,material:"stepShade"};
          if(u<686)return {z:0,material:u%16<7?"steps":"stepShade"};
          return {z:0,material:lane<4&&u%66<32?"sand":n>.76?"stone":"asphalt"};
        }
      }
      const path=v-21*Math.sin((u-90)/129);
      const span=77+Math.sin(u/166)*20+Math.max(0,u-640)*.19;
      if(u>-70&&u<628&&Math.abs(path)<span){
          if(Math.abs(path)>span-10)return {z:0,material:"earth"};
          const landing=Math.abs(u-272)<52||Math.abs(u-500)<44||u<118;
          return {z:0,material:landing?"path":u%20<6?"stepShade":"steps"};
      }
      if(d<=199&&u>=40&&u<=961)return {z:0,material:n+f*.48>.75?"scrub":n>.31?"leaf":"earth"};
      const taper=clamp(Math.max((d-201)/68,(40-u)/58,(u-960)/73),0,1);
      const beach=side&&u>155?Math.min(122,35+Math.max(0,u-605)*.22)+f*17:12;
      if(shore<beach)return {z:4*Math.round((-13+shore/beach*3)*taper),material:shore<14?"sand":beach<20?"cliff":f>.66?"beach":"sand"};
      const dist=shore-beach;
      if(side&&u>735&&dist<62)return {z:dist<13?-24:-32,material:dist<13?"stepShade":dist>55?"steps":"asphalt"};
      const exposure=clamp(dist/(side?76:49),0,1),ridge=n*.55+f*.32+noise(u/147,v/82)*.45;
      const low=(ridge-.34)*85*exposure-(1-exposure)*39;
      const h=side&&u>735?-32+(low+32)*clamp((dist-62)/86,0,1):low;
      const rock=dist<42||!side&&n<.4||u<42;
      return {z:4*Math.round(taper*(side?Math.min(h,Math.max(0,(d-214)*.36)):h)/4),material:rock?(f>.62?"stepShade":n>.54?"stone":"cliff"):
        ridge>.86?"leaf":ridge>.54?"scrub":n>.28?"earth":"stone"};
    }

    const shades = [.74,.84,.93,1,1.08,1.17,1.25];
    return {
      base:"land", color:colors.path, floorColor:colors.path, colors, walkableMaterials, sample, features:[], isWater:coastWater,
      build(renderer,camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 17;
        const palette = {}, values = {}, names = [];
        for (const [name,hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1),16), channels = [rgb>>16,rgb>>8&255,rgb&255];
          values[name] = shades.map(shade => channels.reduce((out,channel)=>(out<<8)|Math.min(255,Math.round(channel*shade)),0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_,index) => { names[first+index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row=0;row<width;row++) for (let column=0;column<width;column++) {
          const index = row*width+column, u = 500+(row-half)*cell, v = (half-column)*cell;
          const {z,material} = sample(u,v);
          heights[index] = origin + Math.round(z/cell);
          highest = Math.max(highest,heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          sides[index] = palette[wet.has(material) ? "cliff" : material]+1;
        }
        
        const surface = {...renderer,drawStack(canvas,volume,angle,options) { return renderer.drawStack(canvas,volume,angle,{...options,surface:true}); }};
        const baked = bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_row,_column,index)=>sides[index]);
        baked.materialAt = (u,v) => {
          const row = Math.round((u-500)/cell)+half, column = half-Math.round(v/cell);
          return row>=0 && row<width && column>=0 && column<width ? names[tops[row*width+column]] : null;
        };
        const waterValues = new Set([...wet].map(name=>values[name][3]));
        let priorView, waterPixels;
        baked.waterMask = (ctx,view) => {
          if (priorView === view) return waterPixels;
          const data = new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          waterPixels = new Uint8Array(data.length);
          for (let index=0;index<data.length;index++) {
            const rgba = data[index], rgb = ((rgba&255)<<16)|(rgba&0xff00)|((rgba>>>16)&255);
            if (waterValues.has(rgb)) waterPixels[index] = 1;
          }
          priorView = view;
          return waterPixels;
        };
        return baked;
      },
    };
  }

  function cristoReiFort() {
    return [
      // 南へ開く石段と、岬の頂に置かれた低い踊り場。
      box(0,-7,2,30,21,2,"slate",2),box(-27,19,2,4,4,2,"slate",2),box(27,19,2,4,4,2,"slate",2),
      box(0,-4,5,26,22,2,"ash",2),box(-13,14,5,12,10,2,"tan",1),box(13,14,5,12,10,2,"tan",1),
      box(-25,17,7,4,3,4,"tea",1),box(25,17,7,4,3,4,"tea",1),
      box(-12,22,7,4,3,4,"tea",1),box(12,22,7,4,3,4,"tea",1),
      box(0,-5,8,21,19,3,"tea",2),box(0,-5,12,18,17,2,"gold",1),
      // 海と陸の境を球面に沿わせ、両側から見えるようにする。
      oval(0,-5,21,15,15,13,"cobalt"),
      oval(-9,-14,25,4.5,3.5,3.2,"tan"),oval(-11,-11,22,3.5,4,3,"tan"),
      oval(4,-17,26,7,2,2.1,"iv"),oval(8,-17,23,4,1.7,3,"tan"),
      oval(13,-9,27,2,4,1.8,"tan"),oval(11,3,22,2.8,3.6,4.1,"tan"),
      oval(-6,7,26,5,2.4,2.5,"iv"),oval(-10,5,23,3,2.6,3.5,"tan"),
      oval(-14,-5,19,1.3,3.1,3,"tan"),oval(2,9,18,3,1.6,2,"tan"),
      taper(0,-6,30,19,10,5,.82,"bronze"),box(0,-6,39,6,6,12,"patina",2),
      rod(0,-6,43,0,-31,47,3.1,"bronze"),rod(0,-6,43,0,22,47,3.1,"bronze"),
      oval(0,-6,54,4.5,4.5,5.5,"bronze"),oval(0,-9,56,3.2,2.2,3.4,"charcoal"),
      box(0,-6,34,7,5,2,"patina",1),box(-7,-7,39,2.2,3,5,"bronze"),box(7,-5,39,2.2,3,5,"bronze"),
    ];
  }

  const terrain = fatucamaTerrain(), fort = cristoReiFort();
  registerRegionalField({
    country:"asia", id:41, key:"timor-leste", place:"東ティモール",
    name:"ディリ、ファトゥカマ岬のクリスト・レイ",
    site:"ディリ東端、クリスト・レイ・ビーチからファトゥカマ岬の頂へ上がる石段と両側の海辺",
    landmark:"球体台座のクリスト・レイ像、南へ下る石段、ディリ湾とドロク・オアン側の岩棚",
    description:"クリスト・レイの足元から南側の砂浜と海岸道路へ下る。西にはディリ湾の浅瀬、東には岩棚越しの外海があり、背後の岬の稜線は石段と低木でつながる。長い登りと二つの海辺は、十レーンを通せる最初の踊り場へ縮めた。",
    sources:[
      ["Timor-Leste Tourism｜クリスト・レイ、階段、二つの海辺","https://timorleste.tl/destinations/cristo-rei"],
      ["Timor-Leste Tourism｜ディリ湾、崖と海岸","https://timorleste.tl/destinations/dili"],
      ["Timor-Leste Government｜球体台座、570段、岬の海岸","https://timor-leste.gov.tl/wp-content/uploads/2025/10/ASEAN-MEDIA-GUIDE-ENGLISH_compressed1.pdf#page=42"],
      ["Asosiasaun Turizmu Relijiozu Timor-Leste｜南側駐車場、像の向き","https://atrtl.com/2024/12/06/catholic-faith-cristo-rey/"],
      ["Exploring Timor｜鞍部、海岸道路、二つの階段","https://exploringtimor.com/wp-content/uploads/2025/01/Exploring-Timor-On-Foot-250104.pdf#page=26"],
      ["OpenStreetMap｜クリスト・レイと海岸線","https://www.openstreetmap.org/node/503791961"],
    ],
    terrain, fort, fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("cristo-rei-statue",fort);
      const put=(name,u,v,size,turn,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      };
      put("ridge-cross",220,-256,1.79,0,[box(0,0,3,12,10,3,"slate"),box(0,0,9,7,7,3,"tan"),
        box(0,0,23,2,2,15,"wood"),box(0,0,30,10,2,2,"wood")]);
      put("station",489,-228,1.57,0,[box(0,0,3,21,11,3,"slate"),box(-6,0,16,10,6,10,"tan"),
        box(-6,0,27,13,8,2,"tea"),box(-6,6,17,6,1,7,"wood"),box(-6,7,17,1,1,5,"iv"),
        box(-6,7,19,4,1,1,"iv"),oval(15,2,7,9,10,7,"moss")]);
      put("spur",317,-248,1.47,14,[oval(-13,2,9,17,19,13,"slate"),oval(13,0,12,19,16,14,"steel"),
        oval(16,-10,9,13,14,11,"slate"),oval(-4,0,19,13,13,9,"moss")]);
      put("plumeria",260,301,1.43,0,[rod(0,0,-6,-6,2,17,2,"tea"),rod(-6,2,16,10,0,24,2,"tea"),
        oval(-14,0,22,15,14,10,"moss"),oval(10,0,25,15,12,10,"lime"),oval(16,6,30,5,5,4,"iv"),
        oval(-12,-3,28,4,4,4,"iv")]);
      put("tamarind",768,-304,1.85,10,[rod(0,0,-7,-3,3,20,3,"wood"),rod(-3,3,16,-20,5,29,2,"wood"),
        oval(-15,1,28,18,13,11,"moss"),oval(9,5,34,22,17,12,"lime"),oval(13,-10,24,17,18,9,"moss")]);
      put("beach-palms",963,420,1.81,0,[
        rod(-13,0,-5,-10,1,21,2,"tea"),rod(-10,1,21,2,2,42,2,"wood"),
        rod(2,2,42,17,0,45,3,"lime"),rod(17,0,45,29,0,36,3,"moss"),
        rod(2,2,42,-16,-4,49,3,"lime"),rod(-16,-4,49,-25,-8,39,3,"moss"),
        rod(2,2,42,-5,13,45,3,"moss"),rod(-5,13,45,-9,22,32,3,"moss"),
        rod(2,2,42,11,-16,39,4,"moss"),rod(2,2,42,8,8,55,3,"lime"),
        oval(2,3,39,6,6,5,"tea"),oval(-18,-2,5,12,9,7,"moss")]);
      put("cove",810,358,1.32,0,[oval(-13,0,7,15,12,9,"moss"),oval(10,4,8,17,16,9,"lime"),
        oval(12,6,14,7,6,4,"iv")]);
      put("limestone",108,-243,1.52,0,[box(-11,1,10,10,14,13,"slate",4),
        box(8,-2,14,8,12,17,"steel",3),oval(19,4,6,12,11,7,"ash"),oval(-19,5,8,9,11,8,"moss")]);
      put("trailhead",668,-275,1.44,0,[oval(-16,-4,7,14,10,8,"slate"),oval(6,4,10,21,15,12,"steel"),
        rod(14,-2,0,17,-4,22,2,"wood"),oval(17,-5,26,16,16,12,"moss")]);
      put("lookout",1019,-275,1.73,13,[rod(-13,-4,-3,-14,-6,23,2,"wood"),rod(16,5,-5,14,8,21,2,"wood"),
        oval(-14,-7,25,18,15,11,"moss"),oval(12,6,25,17,15,13,"lime"),oval(14,9,12,14,11,7,"moss")]);
      const waterMotion = (ctx,view,time) => {
        if (time === null) return;
        const mask = ground.waterMask(ctx,view), {width,height} = view;
        ctx.save();
        ctx.fillStyle = "rgba(221,246,234,.43)";
        for (let y=2;y<height-2;y+=2) for (let x=(y%5)+1;x<width-2;x+=3) {
          const index = y*width+x;
          if (!mask[index]) continue;
          const crest = Math.sin(x*.061+y*.113-time*1.82)+Math.sin(x*.023-y*.081+time*1.16);
          if (crest > 1.66) ctx.fillRect(x,y,1,1);
        }
        ctx.restore();
      };
      const shiftX = sine*doorForward*fortScale;
      const shiftY = -cosine*art.camera.pitch*doorForward*fortScale;
      return {
        ...scene, terrain:ground, name:this.name, description:this.description, hasMotion:true,
        paintMotion(ctx,view,time) { scene.paintMotion(ctx,view,time); waterMotion(ctx,view,time); },
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"cristo-rei-statue",x+shiftX*scale,y+shiftY*scale,scale*fortScale); },
      };
    },
  });
})();
