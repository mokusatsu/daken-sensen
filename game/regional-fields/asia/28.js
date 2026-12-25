"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -8, fortScale = 2.32;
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

  function prayerHall(){
    const p=[box(0,-18,8,32,15,8,"tea"),box(0,-18,16,32,15,1,"tan"),
      box(0,-18,18,32,15,1,"clay"),box(0,-4,11,4,2,11,"clay")];
    // 十一間・七列の平面。身廊は丸屋根と区別できる四勾配の棟。
    for(let bay=-5;bay<=5;bay++){
      const x=bay*5.55, span=bay===0?2.35:1.35, h=bay===0?13:9;
      p.push(box(x,-2,h/2,span,1,h/2,"deep"),oval(x,-2,h,span,1,span*1.5,"deep"));
      for(let j=0;j<7;j++){
        const y=-5.5-4.12*j;
        if(bay===0) {
          p.push(box(0,y,20,3.4,2.1,1.5,"tea"),box(0,y,22,2.1,1.5,.8,"tan"));
        } else p.push(oval(x,y,18.7,2.58,2.05,2.85,"tan"));
        if(bay===-5) p.push(box(-32,y,5,1,1.1,5,"wood"),oval(-32,y,10,1,1.1,2,"wood"));
      }
    }
    for(const x of [-31,31]) for(const y of [-31,-4]){
      p.push(taper(x,y,0,20,3.7,3.3,1,"clay"),taper(x,y,15,1,4,4,1,"tan"),
        taper(x,y,20,2,4,4,1,"wood"),oval(x,y,22,3.6,3.6,4,"tan"));
    }
    return p;
  }

  function bagerhat(){
    const colors={path:"#b77859",tile:"#ca9771",joint:"#956752",sward:"#83aa56",sun:"#a8bc66",
      wetland:"#5b804a",mud:"#7a714b",embankment:"#9d8359",hedge:"#48783e",understory:"#4a6943",
      canopy:"#66903f",bud:"#91ac47",deep:"#30716c",green:"#4b8b77",shore:"#77ab80",street:"#817766"};
    const wet=new Set(["deep","green","shore"]);
    const walkableMaterials=new Set(["sward","sun","path","tile","joint"]);
    const east=v=>-94-19*Math.sin(v/150)-.00012*v*v;
    const {noise,hash}=createFieldTerrainGrid();
    function sample(u,v){
      const tuft=noise(u/24,v/20), soil=noise(u/114,v/79), grit=hash(u,v);
      const bank=Math.max(u-east(v),Math.abs(v-70)-655,-621-u)+9*(tuft-.5);
      if(bank<0) return {z:-8, material:bank>-16?"shore":soil>.44?"green":"deep"};
      if(bank<15) return {z:-4,material:"embankment"};
      const d=Math.abs(v);
      // 東の参道から北の庭に入る分岐と、南の水際で止まる細道。
      const north=Math.abs(u-318+v*.69);
      if(v<0&&v>=-320&&north<24) return {z:0,material:north>16?"joint":"tile"};
      const south=Math.abs(u-244+133*Math.sin(v/154));
      if(v>0&&v<249&&south<17) return {z:0,material:south>12?"joint":"tile"};
      if(u<87&&u> -36&&d<167) return {z:0,material:d>151||u>78?"joint":tuft>.54?"tile":"path"};
      if(u>54&&u<705&&v< -244&&v> -410){
        if((v> -267&&Math.abs(u-497)>46)||v< -389||u<76||u>683)return {z:12,material:"hedge"};
        return {z:0,material:"sun"};
      }
      if(u>1260 && v>205) return {z:0,material:"street"};
      if(u>=60 && d<53 || u<60&&u>-56&&Math.abs(v)<121){
        const border=d>39&&u>=60;
        return {z:0,material:border?d>46?"tile":"joint":((u+1000)%28<4||Math.abs(v)%16<4)?"joint":"path"};
      }
      const swale=v-437+53*Math.sin(u/121)+38*(tuft-.5);
      const flood=Math.hypot((u-442)/565,swale/169)+.21*(tuft-.5);
      if(flood<1.08){
        if(flood>.92||soil>.69&&tuft>.46)return {z:-4,material:"wetland"};
        return {z:-8,material:flood>.79?"shore":soil>.45?"green":"deep"};
      }
      if(swale> -94 && swale<132 && u<1060) return {z:swale>0?-4:0,material:soil+tuft>.89?"wetland":"mud"};
      const grove=Math.max(-v-348, v-586, u-1310, -u-647);
      if(grove>0 && bank>34 && d>86){
        const crown=noise((u-v)/51,(u+v)/61)*.46+tuft*.28+soil*.26;
        if(crown>.34){
          const z=4*Math.floor(smooth(0,88,grove)*(3+23*crown));
          return {z,material:crown>.68?"bud":crown>.49?"canopy":"understory"};
        }
      }
      return {z:0,material:soil+tuft*.36+grit*.09>.85?"sun":"sward"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, east, features: [],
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
          sides[index] = palette[wet.has(material) ? "mud" : material] + 1;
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

  const terrain=bagerhat(),fort=prayerHall();
  registerRegionalField({
    country:"asia",id:28,key:"bangladesh",place:"バングラデシュ",name:"バゲルハットの六十ドーム・モスク",
    site:"ゴラ・ディギー東岸の礼拝堂と前庭",
    landmark:"東の十一連アーチと四隅の円塔、身廊を挟む小ドーム群",
    description:"池を背にした礼拝堂から、東へ赤い煉瓦道が伸びる。北庭を刈り込みで区切り、南の湿地に水草とヤシを描いた。十列が通る芝生を広げた。",
    sources:[["UNESCOの調査資料","https://whc.unesco.org/document/162466#page=12"],
      ["建築図","https://www.archnet.org/sites/1498"],
      ["周辺図","https://www.openstreetmap.org/#map=18/22.67450/89.74182"],
      ["東面写真","https://commons.wikimedia.org/wiki/File:Sixty_Dome_Mosque%2CBagerhat.jpg"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const {hash}=createFieldTerrainGrid();
      model("bangladesh",fort);

      model("dighi-palm",[rod(0,0,0,-4,0,32,3,"wood"),rod(-4,0,32,2,-5,47,2,"tan"),
        oval(1,-4,46,9,8,6,"moss"),rod(0,-3,48,-19,-3,55,4,"moss"),
        rod(-19,-3,55,-23,-7,43,3,"lime"),rod(1,-2,49,6,16,53,4,"lime"),
        rod(6,16,53,9,20,38,3,"moss"),rod(1,-4,45,17,-16,55,4,"moss"),
        rod(17,-16,55,26,-13,42,3,"lime"),rod(3,-3,47,-7,-22,51,3,"lime")]);
      model("fig",[rod(0,0,0,-4,1,21,3,"wood"),rod(-2,0,9,11,1,22,2,"tea"),
        oval(-8,0,21,15,14,12,"moss"),oval(9,0,21,13,15,11,"moss"),oval(0,-3,30,15,15,9,"lime")]);
      model("sedge",[rod(0,0,0,-9,-4,10,2,"moss"),rod(-1,1,0,2,-3,14,2,"lime"),
        oval(6,0,4,7,6,5,"moss"),rod(0,0,1,-2,8,11,1.6,"lime")]);
      scene.place("dighi-palm",42,279,1.02,heading);
      scene.place("fig",904,-339,1.84,heading);
      scene.place("sedge",417,289,1.39,heading);
      model("north-grove",[rod(-12,0,0,-14,0,32,3,"wood"),rod(17,4,0,12,1,22,3,"tea"),
        oval(9,0,26,22,19,15,"moss"),oval(-14,-3,34,18,19,21,"lime"),oval(16,-9,36,17,13,12,"lime")]);
      scene.place("north-grove",132,-331,1.51,heading);
      model("banyan",[rod(-9,0,0,-9,0,26,3,"tea"),rod(11,1,0,5,0,28,4,"wood"),
        oval(0,0,31,32,26,17,"moss"),oval(11,0,42,18,21,10,"lime"),oval(-16,9,33,15,14,13,"moss")]);
      scene.place("banyan",1048,426,1.74,heading);
      model("bank-reeds",[oval(-14,1,6,12,11,7,"moss"),rod(-5,0,2,0,0,19,3,"lime"),
        rod(7,0,0,18,4,13,3,"moss"),oval(18,4,4,11,10,5,"lime")]);
      scene.place("bank-reeds",933,291,1.19,heading);
      model("south-mango",[rod(0,0,0,4,1,19,4,"wood"),oval(-10,-7,24,20,17,16,"moss"),
        oval(14,2,22,16,18,15,"moss"),oval(-2,-5,36,19,16,12,"lime")]);
      scene.place("south-mango",672,714,1.98,heading);
      model("hedge-corner",[oval(-18,3,12,14,15,12,"moss"),oval(0,0,15,12,14,14,"lime"),
        oval(17,0,10,16,18,11,"moss")]);
      scene.place("hedge-corner",732,-301,1.48,heading);
      model("pond-shade",[rod(-17,-3,0,-12,2,30,3,"wood"),rod(-12,2,30,5,5,43,3,"wood"),
        rod(5,5,43,21,3,40,2,"tea"),rod(-12,2,24,-25,1,27,2,"tea"),
        oval(13,3,43,21,11,9,"moss"),oval(-21,0,32,14,11,7,"lime"),
        oval(-6,5,48,17,15,9,"lime"),oval(-4,9,10,15,8,9,"moss")]);
      scene.place("pond-shade",484,672,1.77,heading);
      model("marsh-palm",[rod(0,0,0,12,-4,38,2,"tan"),rod(12,-4,38,-9,3,46,4,"moss"),
        rod(-9,3,46,-21,7,32,3,"moss"),rod(11,-3,37,18,15,44,4,"lime"),
        rod(18,15,44,21,25,30,3,"moss"),rod(11,0,39,22,-14,51,4,"moss"),
        rod(22,-14,51,32,-18,43,3,"lime"),rod(12,0,39,-8,-15,36,4,"lime")]);
      scene.place("marsh-palm",801,646,1.56,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"bangladesh",x+6*sine*scale,y-6*cosine*art.camera.pitch*scale,scale*fortScale);},
        paintMotion(ctx,view,time){
          if(time==null)return;
          const {width,height}=view,mask=ground.waterMask(ctx,view);
          ctx.save();
          for(let i=0;i<220;i++){
            const phase=(hash(i,6)+time*.47)%1,r=phase*15;
            ctx.fillStyle="rgba(200,245,181,"+(.53*Math.sin(phase*Math.PI))+")";
            for(let j=0;j<31;j++){
              const x=Math.round(hash(i,8)*width*(i<110?.26:.79)+r*Math.sin(j*.202));
              const y=Math.round((hash(i,9)*.48+(i<110?0:.52))*height+r*.37*Math.cos(j*.202));
              if(x>=0&&y>=0&&mask[y*width+x])ctx.fillRect(x,y,1,1);
            }
          }
          ctx.restore();
        }
      };
    }
  });
})();
