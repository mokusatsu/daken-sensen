"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -20, fortScale = 1.69;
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

  // 階ごとに軒を張り出し、壁の上端をラプセの赤い帯で囲う。
  function dzong(){
    const p=[];
    function ridge(x,y,z,w,d,tiles="redTile") {
      p.push(box(x,y,z,w+.5,d+.5,1,"wood"));
      for(let i=0;i<6;i++) p.push(box(x,y,z+i+1,w-i,d*(1-i/6),.7,i===0?"tea":tiles));
      p.push(rod(x-w+2,y,z+7,x+w-2,y,z+7,.8,"gold"));
    }
    p.push(box(0,-14,9,32,8,9,"iv",1),box(0,-14,17,32,8,2,"red"),box(-26,-22,11,6,11,11,"iv"),box(28,-21,9,4,10,9,"iv"));
    for (const x of [-27,-20,-13,13,20,27]) {
      p.push(box(x,-6,15,2,1,3,"wood"),box(x,-6,11,3,1,.8,"tea"));
    }
    for(const y of [-27,-20,-13]) p.push(box(-32,y,14,1,2,3,"wood"));
    ridge(0,-14,20,34,9);
    ridge(-26,-25,22,8,10);
    p.push(box(5,-23,25,12,11,25,"iv"),box(5,-23,46,12,11,3,"red"));
    for(const y of [-26,-21,-16]) p.push(box(-7,y,38,1,1.4,3,"wood"));
    for(const x of [-9,-3,3,9]) p.push(box(x+5,-12,38,1.4,1,4,"wood"));
    ridge(5,-23,49,16,12,"slate");
    p.push(taper(5,-23,56,6,2.5,.5,1,"gold"),box(0,-6,12,10,5,12,"wood"),
      box(0,-1,8,6,1,8,"deep"),box(0,-1,18,10,1,1,"gold"),box(0,-1,21,10,1,2,"red"));
    ridge(0,-8,23,14,7);
    return p;
  }

  function paroValley(){
    const colors={walk:"#e2c69b",curb:"#937057",path:"#c2ad90",slate:"#928578",sun:"#d7c09a",soil:"#99805e",meadow:"#93a75a",pine:"#536b46",
      bank:"#a8997e",wall:"#806f5c",rock:"#777360",shallow:"#85b9af",blue:"#42798b",run:"#509199",foam:"#b0d6be"};
    const wet=new Set(["shallow","blue","run","foam"]);
    const walkableMaterials=new Set(["walk","curb","path","slate","sun","soil","meadow"]);
    const {noise,hash}=createFieldTerrainGrid();
    function river(u) {
      const bend=smooth(64,283,Math.abs(u-542));
      return -384+bend*(53*Math.sin((u-182)/163)+27*Math.cos(u/69))-.16*Math.max(0,u-885);
    }
    function sample(u,v) {
      const grit=hash(Math.floor(u/4),Math.floor(v/4)),row=noise(u/36,v/57), hill=noise(u/122,v/135);
      const center=river(u),side=v-center;
      const edge=Math.abs(side)-78-smooth(48,165,Math.abs(u-542))*(21*(hill-.48)+12*(row-.45));
      if(edge<0) return {z:waterLevel,material:edge>-8&&grit>.6?"foam":edge>-19?"shallow":row> .57?"run":"blue"};
      const bridge=Math.abs(u-542);
      if(bridge<=42 && v<28 && v>-582){
        const step=clamp(Math.floor((v+300)/16),0,5);
        return {z:v< -460?-8:-8+4*Math.min(2,step),material:bridge>33||Math.abs(v)%29<4?"curb":"walk"};
      }
      if(edge<14) return {z:-16,material:"rock"};
      if(edge<34) return {z:-8,material:"bank"};
      if(side<0){
        if(Math.abs(v+546)<32) return {z:-8,material:Math.abs(v+546)>25?"curb":"walk"};
        return {z:4*Math.floor((hill*14+5*row)*smooth(570,835,-v)),material:hill>.51?"pine":"meadow"};
      }
      const ridge=v-252-35*Math.sin((u-47)/135)-22*Math.sin(u/45)+28*(row-.4);
      const high=Math.max(0,Math.floor((ridge+24)/93));
      if(high>0){
        const stone=(ridge+24)%93;
        const canopy=smooth(0,141,ridge-108)*noise(u/24,v/26);
        const z=Math.min(175,high*20+4*Math.floor(hill*4+canopy*19));
        if(canopy>.34)return {z,material:canopy>.72?"meadow":"pine"};
        return {z,material:stone<11?"wall":stone<23?"rock":stone<42?"soil":hill+row>.89?"pine":"meadow"};
      }
      const path=v-43*Math.sin((u-76)/174)-25*Math.cos(u/94);
      if(Math.abs(path)<82+23*row || u<219 && Math.abs(v)<197) {
        if(Math.abs(path)>76 && u>218) return {z:0,material:"curb"};
        const cut=Math.abs((u+Math.floor((v+410)/23)*17)%48)<4 || (v+410)%23<2;
        return {z:0,material:cut?"slate":row>.63?"sun":"path"};
      }
      return {z:0,material:row+hill>.83?"meadow":"soil"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, river, features: [],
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
          sides[index] = palette[["meadow","pine","soil","wall"].includes(material)?"wall":material] + 1;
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

  function coveredBay(gable){
    const p=[box(0,0,11,32,21,1,"wood"),box(0,0,12,32,19,1,"tan")];
    for(const y of [-18,18]){
      p.push(box(0,y,17,32,1,4,"tea"),box(0,y,22,32,1,1,"gold"));
      for (const x of [-29,0,29]) p.push(rod(x,y,12,x,y,36,1.6,"red"));
      p.push(box(0,y,36,32,1,2,"wood"));
    }
    for(let i=0;i<9;i++) p.push(box(0,0,38+i,32,25-i*2.9,1,i===0?"red":"tea"));
    p.push(box(0,0,47,32,1,1,"gold"));
    if(gable) for(let i=0;i<5;i++) p.push(box(0,0,48+i,15-i*2,12-i*2,1,"slate"));
    return p;
  }

  const terrain=paroValley(),fort=dzong();
  registerRegionalField({
    country:"asia",id:27,key:"bhutan",place:"ブータン",name:"パロ・リンンプン・ゾンとニャマイ・ザム",
    site:"パロ・チュ東岸の城郭僧院と町から上る石畳",
    landmark:"赤帯の白壁から一段高くそびえるウツェ、橋側の外門と屋根付き木橋",
    description:"白い城壁の外門から石畳を進むと、右手に屋根付きのニャマイ・ザムが見える。山腹には針葉樹に囲まれた段状の石垣が続く。城と町の間の坂を短くし、橋へ下りる道を広げた。",
    sources:[
      ["UNESCO｜ゾンの外周棟と中央塔","https://whc.unesco.org/en/tentativelists/5695"],
      ["Visit Bhutan｜橋からの歩行経路","https://www.visitbhutan.com/destination-detail.php?id=1"],
      ["衛星図｜城、川と橋の位置","https://www.google.com/maps/@27.4269,89.4208,18z/data=!3m1!1e3"],
      ["Wikimedia Commons｜白壁と木橋","https://commons.wikimedia.org/wiki/File:Rinpung_Dzong,_Bhutan_17.jpg"],
      ["Oriental Architecture｜外門の区別と稜線","https://www.orientalarchitecture.com/sid/1550/bhutan/paro/rinpung-paro-dzong"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("paro-dzong",fort);
      const approach=coveredBay(false);
      approach.push(box(25,0,5,7,21,5,"slate"),rod(25,16,2,-12,16,10,2,"wood"),
        rod(25,-16,2,-12,-16,10,2,"wood"));
      model("nemi-town",approach);
      const landing=coveredBay(false);
      landing.push(box(-25,0,5,7,22,5,"ash"),box(-25,0,37,7,20,3,"red"),
        box(-28,18,21,4,3,12,"wood"),box(-28,-18,21,4,3,12,"wood"));
      model("nemi-landing",landing);
      model("nemi-crest",coveredBay(true));
      // 河道は v=-462..-306。橋床の両端 v=-480,-288 は高さ -8 の橋台に載る。
      scene.place("nemi-town",542,-448,1,heading);
      scene.place("nemi-crest",542,-384,1,heading);
      scene.place("nemi-landing",542,-320,1,heading);
      model("paro-pine",[rod(0,0,0,0,0,47,2,"wood"),taper(0,0,10,28,17,1,1,"moss"),
        taper(0,0,24,23,13,2,1,"moss"),taper(0,0,34,24,10,0,1,"moss")]);
      model("paro-fir",[rod(0,0,0,0,0,35,2,"wood"),oval(0,0,22,10,13,16,"moss"),
        taper(0,0,29,17,10,0,1,"lime")]);
      model("paro-scrub",[oval(-6,0,6,9,8,6,"moss"),oval(3,4,9,8,9,9,"lime"),oval(5,-5,5,9,6,6,"moss")]);
      model("paro-rubble",[box(0,0,4,11,8,4,"slate",3),box(6,4,7,7,6,4,"ash",3)]);
      // 門脇から山腹へ折れる白壁。木造の回廊と石垣の高さを分ける。
      const wing=[box(0,0,10,33,9,10,"iv"),box(0,0,19,33,10,3,"red"),
        box(0,0,23,35,12,1,"wood"),box(0,0,25,34,8,1,"redTile"),box(0,0,27,33,4,1,"redTile")];
      for(const x of [-25,-15,-5,5,15,25]) wing.push(box(x,9,12,2,1,3,"wood"));
      model("paro-gallery",wing);
      scene.place("paro-gallery",20,115,1.62,heading);
      model("river-wing",[box(0,0,8,33,11,8,"iv"),box(0,0,18,33,11,2,"red"),
        box(0,0,21,35,13,1,"wood"),box(0,0,23,33,8,1,"redTile"),box(0,0,25,31,4,1,"redTile"),
        box(19,9,11,5,3,5,"wood"),box(-10,11,9,3,1,4,"tea")]);
      scene.place("river-wing",20,-115,1.62,heading);
      model("paro-corner",[box(0,0,15,14,14,15,"iv"),box(0,0,30,14,14,3,"red"),
        box(0,0,34,18,18,1,"wood"),taper(0,0,35,8,18,3,1,"redTile"),taper(0,0,43,4,2,0,1,"gold")]);
      scene.place("paro-corner",20,191,1.5,heading);
      const {hash,noise}=createFieldTerrainGrid();
      scene.place("paro-pine",121,405,1.27,heading);
      scene.place("paro-fir",731,582,1.67,heading);
      scene.place("paro-scrub",332,-231,1.28,heading);
      scene.place("paro-rubble",714,-252,1.28,heading);
      model("pine-slope",[taper(-14,-8,0,54,16,1,1,"moss"),taper(15,3,0,38,16,0,1,"lime"),
        oval(-4,14,13,14,12,13,"moss"),taper(-17,-5,33,26,10,0,1,"lime")]);
      scene.place("pine-slope",457,486,1.43,heading);
      model("bank-cedar",[rod(0,0,0,2,1,28,3,"wood"),oval(-3,2,24,17,19,16,"lime"),
        taper(2,1,25,26,15,1,1,"moss"),oval(15,2,13,13,13,10,"moss")]);
      scene.place("bank-cedar",940,-308,1.45,heading);
      model("ridge-fir",[taper(0,0,0,61,19,1,1,"moss"),taper(0,0,22,25,17,1,1,"lime"),
        oval(-22,-1,18,12,13,18,"moss"),oval(20,-3,10,13,13,10,"lime")]);
      scene.place("ridge-fir",907,547,1.76,heading);
      model("corner-wood",[oval(0,0,24,18,17,24,"moss"),oval(13,0,28,16,14,20,"lime"),
        taper(-18,2,0,39,12,0,1,"moss")]);
      scene.place("corner-wood",15,352,1.53,heading);
      model("willow-bank",[rod(-7,0,0,-2,0,28,3,"tea"),oval(0,0,30,16,14,20,"moss"),
        oval(14,-2,24,13,15,14,"lime"),oval(-18,2,19,12,13,16,"lime")]);
      scene.place("willow-bank",316,-590,1.26,heading);
      // 山腹の石積みの上から谷筋を避けながら伸びた針葉樹林。
      model("far-bank",[taper(-14,0,2,49,17,1,1,"moss"),oval(9,0,19,14,11,19,"lime"),
        oval(15,7,9,18,15,9,"moss"),taper(18,-8,7,52,12,1,1,"moss")]);
      scene.place("far-bank",689,-627,1.92,heading);
      model("hillside",[oval(-11,0,15,17,19,15,"moss"),oval(12,1,17,17,14,17,"lime"),
        taper(3,0,14,44,16,1,1,"moss"),taper(-15,9,7,28,9,0,1,"lime")]);
      scene.place("hillside",323,623,2.21,heading);
      model("timberline",[taper(0,0,0,60,13,0,1,"moss"),taper(14,0,0,49,13,0,1,"lime"),
        taper(-16,-4,0,43,14,2,1,"moss"),oval(-2,9,12,23,12,12,"moss")]);
      scene.place("timberline",710,794,2.16,heading);
      return {
        ...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"paro-dzong",x+6*sine*scale,y-6*cosine*art.camera.pitch*scale,scale*fortScale);},
        paintMotion(ctx,view,time){
          if(time===null) return;
          const water=ground.waterMask(ctx,view),{width,height,middle,scale}=view;
          ctx.save();
          for(let k=1;k<194;k++){
            const u=((hash(137,k)*1590-time*32)%1590+1590)%1590-145;
            const v=terrain.river(u)+(hash(7,k)-.5)*149;
            const x=Math.round(width/2-((u-500)*sine+v*cosine)*scale);
            const y=Math.round(middle+((cosine*(u-500)-sine*v)*art.camera.pitch-waterLevel)*scale);
            ctx.fillStyle="rgba(215,252,247,"+(.31+.19*Math.cos(time*4+k))+")";
            for(let step=0;step<9;step++){
              const a=x+step,b=y+Math.floor(step*.31);
              if(a>=0&&a<width&&b>=0&&b<height&&water[b*width+a]) ctx.fillRect(a,b,1,1);
            }
          }
          ctx.restore();
        }
      };
    }
  });
})();
