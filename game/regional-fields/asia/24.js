"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -12, fortScale = 1.73;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 北東側の敷居。埋没前の開口を八角の基壇に戻し、張り出しの下に持送りを残す。
  function minaret() {
    const p=[];
    const ring=(z,h,r,t,c)=>p.push(taper(0,-15,z,h,r,t,1,c));
    for(let x=-12;x<=12;x++){
      const d=Math.min(12,17-Math.abs(x));
      p.push(box(x,-15,3,.5,d,3,"tea"), box(x,-15,6,.5,d,.65,"tan"));
    }
    ring(6,25,9.5,7.8,"clay");
    ring(9,2,10,9.5,"wood");
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7, x=Math.cos(a),y=Math.sin(a);
      p.push(rod(x*9,-15+y*9,12,x*7.8,-15+y*7.8,24,.85,"tan"));
      p.push(rod(x*7.5,-15+y*7.5,28,x*10,-15+y*10,32,.7,"wood"));
    }
    ring(24,1,8.6,8.6,"tea");
    ring(25,3,8.5,8.5,"sea");
    ring(28,1,8.6,8.6,"tan");
    ring(31,2,10.5,10.5,"tea");
    ring(33,13,6,5.5,"tan");
    ring(36,2,6.4,6.4,"wood");
    ring(43,2,6,6,"sea");
    ring(45,2,7,8,"tea");
    ring(47,9,4.7,4.2,"clay");
    ring(55,1,5.5,5.5,"wood");
    for(let i=0;i<6;i++) p.push(rod(3.6*Math.cos(i*1.047),-15+3.6*Math.sin(i*1.047),55,
      3.6*Math.cos(i*1.047),-15+3.6*Math.sin(i*1.047),60,.95,"tan"));
    ring(60,2,5,3.5,"tea");
    p.push(box(0,-3,4,3,1,4,"deep"),oval(0,-3,8,3,1,3,"deep"));
    return p;
  }

  function confluence(){
    const colors={path:"#d2b085", gravel:"#b79b7a", fan:"#bea487", dust:"#ddc097", dry:"#b69862",
      stone:"#95816c", shale:"#705f56", ledge:"#947363", clay:"#ac825d", wall:"#806052",
      reed:"#8d9459", mud:"#978966", ripple:"#7bb5a3", channel:"#467f84", clear:"#52979a", rim:"#a6c7b2"};
    const wet=new Set(["ripple","channel","clear","rim"]);
    const walkableMaterials=new Set(["path","gravel","fan","dust","dry","stone"]);
    const {noise,hash}=createFieldTerrainGrid();
    // ハリー川の南岸は中州の手前で湾曲する。南から来る支流の砂州も両河の距離で決める。
    const hari=u=> -414+53*Math.sin((u-185)/156)+31*Math.cos(u/82)+.14*Math.max(u-970,0);
    const jam=v=>-113-32*Math.sin(v/156)-.17*v;
    function sample(u,v){
      const patch=noise(u/75,v/52), chip=noise(v/26,u/21), bench=noise(u/158,v/187);
      const grit=hash(Math.round(u/4),Math.round(v/4));
      const main=v-hari(u), branch=u-jam(v);
      const distance=Math.min(Math.abs(main)-68-27*patch,v>hari(u)?Math.abs(branch)-42-15*patch:Infinity)+(chip-.5)*14;
      const pointBar=Math.hypot((u-569)/103,(main+26)/23)+chip*.23;
      if(distance<0 && pointBar>1) return {z:waterLevel,material:distance>-6?"rim":distance>-27?"ripple":patch+chip*.45>.67?"clear":"channel"};
      if(pointBar<1.01 || distance<16) return {z:-8,material:grit>.47?"mud":"stone"};
      if(distance<39) return {z:-4,material:patch>.65?"reed":"gravel"};
      const ridge=Math.max(-main-116, -branch-104, v-318+62*Math.cos((u-450)/119));
      const fold=38*Math.sin(u/56+v/98)+26*Math.cos((v-u)/49)+33*patch;
      const terrace=smooth(142,280,Math.hypot((u-378)*.72,v-336));
      const climb=smooth(0,204,ridge+fold)*terrace;
      if (terrace===0) return {z:0,material:grit>.7?"dust":"fan"};
      if(climb>0){
        const height=Math.min((118*bench+40+fold+36*chip+62*noise(u/18,v/13)+9*grit)*climb,v>0&&u>0?Math.max(0,(v-286)*(.18+.19*chip)):245);
        if(height>3) {
          const cut=Math.floor((height+u*.37-v*.13+patch*23)/16);
          return {z:4*Math.floor(height/4),material:chip>.71?"stone":bench>.64?"shale":cut%3===0?"wall":patch>.43?"clay":"ledge"};
        }
      }
      const trace=Math.abs(v-55*Math.sin((u-76)/148)+14*Math.sin((u-76)/51)+(chip-.5)*16);
      const silt=patch*.4+chip*.2+bench*.24+grit*.16;
      return {z:0,material:trace<33?grit>.86?"dust":"path":silt>.62?"dry":silt>.52?"fan":silt>.36?"gravel":"stone"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, hari, jam, features: [],
      isWater(u, v) { return wet.has(sample(u,v).material); },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 16;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) =>
            (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[first + index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, u = 500 + (row - half) * cell, v = (half - column) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          sides[index] = palette[wet.has(material) ? "wall" : material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        const waterColors = new Set([...wet].map(name => values[name][3]));
        let lastView, mask;
        baked.waterMask = (ctx, view) => {
          if (lastView === view) return mask;
          const pixels = new Uint32Array(ctx.getImageData(0, 0, view.width, view.height).data.buffer);
          mask = new Uint8Array(pixels.length);
          for (let index = 0; index < pixels.length; index++) {
            const value = pixels[index], rgb = ((value & 255) << 16) | (value & 0xff00) | ((value >>> 16) & 255);
            if (waterColors.has(rgb)) mask[index] = 1;
          }
          lastView = view;
          return mask;
        };
        return baked;
      },
    };
  }

  const terrain=confluence(),fort=minaret();
  registerRegionalField({
    country:"asia",id:24,key:"afghanistan",place:"アフガニスタン",
    name:"ジャームのミナレットと二つの川",
    site:"ゴール州、ハリー川とジャーム・ルードの合流地点",
    landmark:"八角の基壇、青緑の施釉煉瓦と張り出しを挟んで細くなる塔身、頂部の小亭",
    description:"ハリー川の南岸で、ジャーム・ルードが運んだ礫の先に煉瓦塔が立つ。現在は土に埋もれた北東の入口を想像で補い、河岸段丘の幅を広げた。東側に残る中庭の痕跡は低い壁で示している。",
    sources:[
      ["UNESCO｜煉瓦装飾と青い帯、山間の立地","https://whc.unesco.org/en/list/211/"],
      ["UNESCO｜地形と遺構の位置","https://whc.unesco.org/en/documents/103296"],
      ["世界遺産推薦書｜南岸の堆積と基壇","https://whc.unesco.org/uploads/nominations/211rev.pdf#page=5"],
      ["Encyclopaedia Iranica｜旧入口の方位、三段の塔身と小亭","https://www.iranicaonline.org/articles/jam-minaret/"],
      ["UNESCO｜現地の三次元記録","https://www.unesco.org/en/articles/see-minaret-jam-never"],
      ["ジャーム発掘調査｜中庭建築と河床の堆積","https://www.researchgate.net/publication/256000102_Environmental_Evidence_from_the_Minaret_of_Jam_Archaeological_Project_Afghanistan"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("jam-minaret",fort);
      model("jam-apse",[box(0,0,3,29,5,3,"wood"),box(-24,14,4,5,16,4,"tea"),
        box(22,9,5,7,12,5,"tea"),box(23,7,11,4,8,1,"tan"),box(-14,0,8,13,4,2,"clay")]);
      model("jam-walled-room",[box(0,0,3,32,6,3,"tea"),box(27,13,3,5,15,3,"wood"),
        box(-26,16,5,6,19,5,"clay"),box(-18,30,5,13,5,5,"tea"),box(-23,22,11,5,11,1,"tan")]);
      model("jam-pier",[box(0,0,4,12,10,4,"wood"),box(2,2,10,9,8,3,"clay"),
        box(5,1,14,5,7,2,"tan")]);
      scene.place("jam-apse",322,301,1.64,heading+90);
      scene.place("jam-walled-room",431,303,1.6,heading+90);
      scene.place("jam-pier",345,392,1.35,heading);
      model("fallen-cap",[box(0,0,2,17,7,2,"wood"),box(-9,0,6,7,7,2,"tan"),oval(11,4,3,8,7,4,"tea")]);
      scene.place("fallen-cap",414,389,1.04,heading-14);
      model("jam-willow",[rod(0,0,0,4,1,21,2,"wood"),oval(-4,1,19,11,8,16,"moss"),
        oval(7,-4,25,10,8,13,"lime"),oval(3,7,19,9,9,10,"moss")]);
      model("jam-talus",[box(0,0,3,9,8,4,"tan",3),box(4,2,8,6,6,3,"tea",2),oval(-8,-7,2,7,5,3,"wood")]);
      model("jam-flagstone",[box(0,0,3,15,9,3,"wood",3),box(2,-1,7,12,8,2,"tan",3)]);
      model("jam-saltbush",[oval(-3,-2,4,7,5,4,"moss"),oval(4,1,6,5,6,6,"lime"),oval(-2,5,3,6,5,4,"gold")]);
      scene.place("jam-willow",34,267,1.22,heading);
      scene.place("jam-talus",124,324,1.52,heading-31);
      scene.place("jam-flagstone",737,423,1.62,heading);
      scene.place("jam-saltbush",647,-288,1.29,heading);
      model("jam-grove",[rod(-14,0,0,-19,2,34,2,"wood"),rod(10,2,0,7,-3,28,2,"tea"),
        oval(-17,0,31,10,13,21,"moss"),oval(7,2,25,13,10,18,"lime"),oval(18,0,13,11,12,9,"moss")]);
      scene.place("jam-grove",907,-297,1.26,heading);
      model("jam-thicket",[oval(-16,4,8,14,13,9,"lime"),oval(3,-2,13,12,11,12,"moss"),
        oval(16,1,6,16,9,6,"moss"),rod(10,-4,0,18,-7,17,2,"tea")]);
      scene.place("jam-thicket",756,-326,1.37,heading);
      model("jam-flank",[box(-11,0,8,19,14,8,"wood",5),box(-14,3,16,14,9,4,"tan",3),
        oval(9,7,8,18,12,9,"tea"),box(17,-5,4,11,14,5,"clay",3)]);
      scene.place("jam-flank",584,432,1.67,heading);
      const {hash}=createFieldTerrainGrid();
      return {
        ...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"jam-minaret",x+4*sine*scale,y-4*cosine*art.camera.pitch*scale,scale*fortScale);},
        paintMotion(ctx,view,t){
          if(t==null) return;
          const mask=ground.waterMask(ctx,view), {width,height,scale,middle}=view;
          ctx.save();
          for(let k=0;k<220;k++){
            const onHari=k<158, speed=onHari?-24:-16;
            const advance=(hash(k,13)*2100+t*speed%2100+2100)%2100-550;
            const u=onHari?advance:terrain.jam(advance)+58*(hash(k,69)-.5);
            const v=onHari?terrain.hari(u)+135*(hash(k,42)-.5):advance;
            const x=Math.round(width/2-((u-500)*sine+v*cosine)*scale);
            const y=Math.round(middle+((cosine*(u-500)-sine*v)*art.camera.pitch-waterLevel)*scale);
            const dy=onHari?.35:-.51;
            ctx.fillStyle="rgba(230,249,219,"+(.35+.23*Math.sin(t*3+k))+")";
            for(let p=0;p<8;p++){
              const a=x+p,b=y+Math.round(dy*p);
              if(a>=0&&a<width&&b>=0&&b<height&&mask[b*width+a]) ctx.fillRect(a,b,1,1);
            }
          }
          ctx.restore();
        },
      };
    },
  });
})();
