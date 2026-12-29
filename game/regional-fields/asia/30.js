"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -12, fortScale = 1.69;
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


  function beacon(){
    const p=[box(0,-19,1,25,15,1,"tan",4),box(0,-23,8,21,10,7,"foam",3),
      box(0,-23,16,24,11,1,"deep",2),box(0,-23,18,20,8,2,"slate",3),box(0,-24,21,15,5,2,"slate",3)];
    // 海へ張り出す円形の食堂と、裏手で棟を折る別棟。
    p.push(taper(-24,-19,0,3,10,10,1.25,"wood"),taper(-24,-19,3,11,8,8,1.23,"sea"),
      taper(-24,-19,14,8,11,3,1.24,"iv"),box(-32,-19,8,1,1,6,"iv"),
      box(-24,-9,8,1,1,6,"iv"),box(-30,-12,8,1,1,6,"iv"),
      box(22,-22,8,9,12,8,"iv"),box(22,-10,9,7,1,5,"sea"),box(22,-22,17,11,13,1,"deep"),
      box(22,-22,19,8,11,1,"slate"),box(22,-22,21,4,10,1,"slate"));
    p.push(taper(0,-11,0,35,13,9,1,"iv"),taper(0,-11,16,3,15,15,1,"deep"),
      taper(0,-11,19,2,15,15,1,"foam"),taper(0,-11,22,8,10.7,9.8,1,"cobalt"),
      taper(0,-11,34,2,12,13,1,"slate"),
      taper(0,-11,36,2,13,13,1,"iv"),taper(0,-11,38,8,7,7,1,"gold"),
      taper(0,-11,46,11,11,1,1,"deep"),rod(0,-11,56,0,-11,62,.9,"wood"),
      box(0,1,5,3,1,5,"deep"),oval(0,1,10,3,1,3,"deep"));
    p.push(box(-7,-11,42,1,1,4,"wood"),box(0,-4,42,1,1,4,"wood"),
      box(-5,-6,42,1,1,4,"wood"),box(5,-6,42,1,1,4,"wood"),
      oval(-10,-11,26,1,2,3,"deep"),oval(0,-1,29,2,1,3,"slate"));
    return p;
  }
  function lagoon(){
    const colors={path:"#bc8860",board:"#c8966c",grain:"#dcaf82",timber:"#936545",sill:"#774e3c",
      sand:"#f4e7c7",dune:"#e8cf9d",tide:"#c1dfc2",surf:"#a6eddf",shallows:"#70d9d0",sea:"#34b9be",
      coral:"#299ca4",blue:"#198499",abyss:"#176882",foam:"#dafff1",grass:"#a8b760",shade:"#498348",sun:"#81a748"};
    const wet=new Set(["surf","shallows","sea","blue","coral","abyss","foam"]);
    const walkableMaterials=new Set(["path","board","grain","timber","sand","dune","grass"]);
    const {noise,hash}=createFieldTerrainGrid();
    const spa=u=>556-340*((u-379)/477)**2;
    const onGridLine=(value,period,cell,offset=0)=>Math.abs(value-offset-Math.round((value-offset)/period)*period)<=cell/2;
    const huts=[[379,556,70,63]];
    function sample(u, v, cell = 3.5) {
      const coarse=noise(u/171,v/117),f=noise(u/39,v/33),grit=hash(u,v);
      const coast=705-u+.00155*(v+52)**2+55*(coarse-.5)+13*(f-.5)-400*smooth(91,374,-v);
      const edge=Math.abs(v);
      if(coast>0){
        const spur=u>=379&&u<856&&Math.abs(v-spa(u))<23;
        const rotunda=Math.hypot((u-379)*.9,v-556)-79;
        const deckEdge=rotunda;
        // 板道を十列幅に引き延ばさず、外の列は同じ高さの砂州を通す。
        const platform=Math.hypot((u-30)*1.23,v)<95;
        if(platform||u>32&&edge<58){
          if(!platform&&edge>40&&edge<50)return {z:0,material:"grain"};
          const seam=platform?Math.hypot((u-30)*1.23,v)>85&&!(u>32&&edge<58):edge>49;
          if(seam)return {z:0,material:"timber"};
          return {z:0,material:onGridLine(u,16,cell,-64)?"timber":f>.57?"board":"path"};
        }
        if(spur||deckEdge<0){
          if(deckEdge<0)return {z:0,material:deckEdge>-8?"sill":rotunda<0&&rotunda>-15?"grain":"board"};
          return {z:0,material:onGridLine(v,16,cell)?"timber":"grain"};
        }
        const bar=Math.max(-7-u+13*(f-.5)+.0012*(edge-80)**2+26*Math.sin(.028*v),edge-193-43*coarse-36*f-29*(1+Math.cos(.012*u+v*.012)));
        if(bar<0)return {z:0,material:bar>-38&&edge>194?"tide":coarse+.5*f>.88?"dune":"sand"};
        if(bar<12)return {z:waterLevel,material:"foam"};
        const coralArc=Math.abs(Math.hypot((u-474)*.64,v-458)-292+41*(f-.5));
        if(v>340&&coralArc<57&&coarse+.47*f>.56)
          return {z:waterLevel,material:coralArc<22?"coral":f>.48?"blue":"sea"};
        if(v>315&&Math.hypot((u-477)*.6,v-431)<201)
          return {z:waterLevel,material:coarse>.64?"surf":"shallows"};
        const reef=coast+84*(coarse-.5)+78*(f-.5)-Math.min(365,edge*.72);
        return {z:waterLevel,material:coast<12?"foam":reef<71?"surf":reef<208?"shallows":reef<615?
          (coarse+.41*f>.94?"coral":"sea"):reef<800?"blue":"abyss"};
      }
      if(coast> -20&&edge>208)return {z:-4,material:"tide"};
      if(edge<210&&u<1040 || coast> -96 || Math.abs(v+55*Math.sin(u/94))<62)return {z:0,material:f+coarse*.5>.93?"dune":"sand"};
      const inland=Math.min(-coast-96,Math.abs(v+55*Math.sin(u/94))-62,Math.max(u-1057,edge-263));
      const clearing=Math.min(Math.hypot(u-766,v+309)-48,Math.hypot(u-1100,v-368)-54,
        Math.hypot(u-866,v+326)-72,Math.hypot(u-1042,v+440)-80);
      const frond=noise((u+v)/37,(u-v)/28);
      const crown=smooth(0,49,Math.min(inland,clearing))*(28*f+41*frond+11*coarse);
      return {z:4*Math.floor(crown/4),material:crown>49?"sun":crown>21?"shade":"grass"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, huts, features: [],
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
          const {z, material} = sample(u, v, cell);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          sides[index] = palette[wet.has(material) ? "sill" : material] + 1;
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

  const terrain=lagoon(),fort=beacon();
  registerRegionalField({
    country:"asia",id:30,key:"maldives",place:"モルディブ",name:"マアムナガウ島の白い灯台と桟橋",
    site:"ラー環礁の島端から海へ伸びる桟橋",
    landmark:"水上レストランの白い円塔と濃紺の尖り屋根",
    description:"灯台から板張りの桟橋を渡り、北東の白砂の島へ向かう。手前の弧を描く桟橋はスパの円形棟へ続く。桟橋の両脇に十列が通れる砂州を補い、スパと浜の距離を縮めた。",
    sources:[["島内図の17番と15番","https://kompastour.com/useruploads/tiny_MCE/Maldives/raa-atoll/intercontinental_maldives/intercontinental_maldives_Map.pdf#page=1"],
      ["灯台と桟橋の空撮","https://maldives.intercontinental.com/wp-content/uploads/sites/20/2023/11/07-Press-Release_Chef-Nelly-Robinson-at-InterContinental-Maldives.pdf#page=1"],
      ["施設の案内","https://www.ihg.com/intercontinental/hotels/us/en/maamunagau-island/mlemm/hoteldetail/dining"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("maldives",fort);

      model("spa-round",[taper(0,0,0,3,27,28,.9,"tea"),taper(0,0,3,14,23,23,.9,"sea"),
        taper(0,0,17,2,29,29,.91,"wood"),taper(0,0,19,14,30,8,.91,"iv"),
        taper(0,0,33,4,9,2,.9,"tan"),box(0,-22,9,5,2,7,"deep"),
        box(-22,0,10,2,5,7,"wood"),box(0,21,10,7,2,7,"tea"),box(21,0,11,2,6,6,"wood")]);
      scene.place("spa-round",379,556,1.78,heading-14);
      model("villa",[box(1,0,11,26,19,11,"iv"),box(1,0,10,27,17,8,"sea"),
        box(0,0,22,30,23,2,"wood"),taper(0,0,24,19,34,7,.78,"tea"),rod(-23,0,39,23,0,39,2,"tan"),
        box(-15,-5,9,13,18,9,"tan"),box(0,19,9,8,1,9,"deep")]);
      scene.place("villa",866,-326,1.65,heading+135);
      model("beach-suite",[box(0,0,13,28,22,13,"wood"),box(0,21,12,24,3,9,"glass"),
        box(0,0,26,33,27,2,"tan"),box(0,0,30,29,22,2,"tea"),box(0,0,34,25,15,2,"tan"),
        box(0,0,38,22,7,2,"tea"),box(-18,24,8,8,9,7,"iv")]);
      scene.place("beach-suite",1042,-440,1.74,heading+126);
      model("coconut",[rod(0,0,0,-3,3,26,2.2,"tea"),rod(-3,3,26,-13,7,47,1.9,"wood"),
        oval(-9,7,48,10,7,5,"moss"),rod(-12,7,47,-29,4,56,3,"moss"),rod(-29,4,56,-34,1,44,2,"lime"),
        rod(-12,7,47,-4,-11,53,3,"lime"),rod(-4,-11,53,4,-18,39,2,"moss"),
        rod(-12,7,47,-19,22,57,3,"moss"),rod(-19,22,57,-23,33,46,2,"lime"),
        rod(-12,7,47,6,19,54,3,"lime"),rod(6,19,54,11,24,39,2,"moss"),
        rod(-11,5,48,13,3,49,3,"moss"),rod(13,3,49,19,2,42,2,"lime"),oval(-12,7,42,4,4,4,"tea")]);
      model("beach-bush",[oval(0,3,11,15,13,11,"moss"),oval(10,4,13,10,11,11,"lime"),oval(-6,-6,8,16,12,8,"moss")]);
      scene.place("coconut",766,-309,1.37,heading+56);
      scene.place("beach-bush",711,-282,1.49,heading);
      model("wind-palm",[rod(0,0,0,9,-2,32,2,"tan"),rod(9,-2,32,10,0,44,2,"tea"),
        rod(10,0,44,-13,0,53,3,"moss"),rod(-13,0,53,-23,-3,40,2,"lime"),
        rod(10,0,44,26,15,49,4,"lime"),rod(26,15,49,33,24,34,2,"moss"),
        rod(10,0,45,6,22,51,4,"moss"),rod(6,22,51,3,30,40,2,"lime"),
        rod(10,0,45,4,-17,56,4,"moss"),rod(4,-17,56,-3,-27,47,2,"moss"),
        rod(10,0,45,27,-13,48,4,"lime"),rod(27,-13,48,32,-20,39,2,"moss")]);
      scene.place("wind-palm",1100,368,1.52,heading);
      model("screw-pine",[rod(0,0,0,3,-2,15,2,"wood"),rod(-9,0,0,3,-2,15,2,"tea"),
        oval(-12,0,18,16,14,11,"moss"),oval(9,6,22,20,16,13,"lime"),oval(6,-9,15,16,13,8,"moss")]);
      scene.place("screw-pine",1222,277,1.63,heading);
      model("sea-grape",[oval(-11,-6,8,18,17,8,"moss"),oval(10,4,13,19,15,12,"lime"),
        oval(-9,4,18,15,14,13,"moss"),oval(0,-3,27,11,14,9,"lime")]);
      scene.place("sea-grape",943,-278,1.41,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"maldives",x+19*sine*scale,y-19*cosine*art.camera.pitch*scale,scale*fortScale);},
        paintMotion(ctx,view,time){
          if(time==null)return;
          const sea=ground.waterMask(ctx,view),{width,height}=view;
          // 波頭の位相と、浅瀬で交差する細波の干渉から反射光を求める。
          ctx.save();
          ctx.fillStyle="rgba(218,255,247,.42)";
          const phase=time*2.15;
          for(let y=1;y<height;y++){
            const roll=Math.sin(y*.13-phase)*3;
            for(let x=0;x<width;x++){
              if(!sea[y*width+x])continue;
              const crest=Math.sin(y*.55+x*.064+phase+1.64*Math.cos(x*.041+roll));
              if(crest<.983)continue;
              const shimmer=Math.cos(.21*x-.24*y-phase)+Math.sin(y*.145+phase*.7);
              if(shimmer>1.31)ctx.fillRect(x,y,1,1);
            }
          }
          ctx.restore();
        }
      };
    }
  });
})();
