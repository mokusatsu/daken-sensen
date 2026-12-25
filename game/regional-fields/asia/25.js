"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw);
  const cosine = Math.cos(yaw);
  const fortScale = 2.85;
  const entranceForward = 30;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    ["b", x, y, z, rx, ry, rz, round, material].join(" ");
  const oval = (x, y, z, rx, ry, rz, material) =>
    ["e", x, y, z, rx, ry, rz, material].join(" ");
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function citadel(){
    const colors={path:"#cfaa82",fired:"#b37456",mud:"#be9478",sand:"#dbbd94",silt:"#c19e72",well:"#734b42",
      ash:"#99654d",loam:"#ad7358",chalk:"#e1b798",step:"#be8860",edge:"#a06751",earth:"#997953"};
    const walkableMaterials=new Set(["path","mud","sand","silt","fired"]);
    const {noise,hash}=createFieldTerrainGrid();
    // 発掘された壁の軸線。端の切れ目を入口と通水口にする。
    const walls=[],footings=[];
    const lot=(x,y,w,d,z)=>footings.push([x,y,x+w,y+d,z]);
    const bond=(z,width,...points)=>{
      for(let i=2;i<points.length;i+=2) {
        const a=points[i-2],b=points[i-1],c=points[i],d=points[i+1];
        walls.push([Math.min(a,c)-width,Math.min(b,d)-width,Math.max(a,c)+width,Math.max(b,d)+width,z]);
      }
    };
    // 西の大基壇の放射状の通風溝と、南へ折れる排水。
    lot(-170,286,655,370,16);
    lot(-128,310,581,322,12);
    bond(16,10,-158,306,-158,639,470,639,470,417);
    bond(12,8,-137,303,112,303,112,374,283,374);
    bond(20,13,181,308,445,308,445,382,346,382);
    for(const [x,w,d] of [[-102,50,166],[-15,56,190],[83,61,165],[181,37,196],[259,55,137],[362,63,174]])
      lot(x,412,w,d,12);
    bond(12,7,-240,249,387,249,387,267,515,267,515,579);
    bond(8,6,-240,222,419,222,419,237,547,237,547,568);
    // 路地の東側の井戸棟・小室と中庭。南へ街路が二つに分かれる。
    lot(-222,-595,681,356,8);
    bond(24,9,-202,-246,163,-246,163,-412,410,-412,410,-350);
    bond(16,9,211,-246,448,-246,448,-575,244,-575);
    bond(32,9,202,-403,202,-547,381,-547,381,-451,326,-451);
    bond(12,7,279,-545,279,-483);
    bond(16,6,264,-256,264,-356,182,-356);
    bond(28,10,323,-259,323,-369,365,-369);
    bond(32,8,73,-251,73,-339,-57,-339,-57,-502,102,-502,102,-434);
    bond(20,8,15,-339,15,-293);
    bond(20,10,-153,-252,-153,-409,-99,-409);
    bond(16,7,-227,-552,137,-552,137,-489);
    lot(548,-795,562,547,12);
    bond(32,12,568,-270,568,-704,903,-704,903,-462,818,-462);
    bond(28,9,617,-265,757,-265,757,-562,676,-562,676,-440,564,-440);
    bond(12,9,568,-368,702,-368);
    bond(16,10,866,-265,1076,-265,1076,-633,953,-633,953,-488);
    bond(24,7,999,-276,999,-393,828,-393,828,-318);
    bond(20,8,889,-385,889,-353);
    lot(643,288,444,428,8);
    bond(16,12,666,364,666,307,877,307,877,487,757,487,757,391);
    bond(20,9,667,411,667,621,1001,621,1001,370,942,370);
    bond(20,7,663,504,718,504);
    bond(12,7,770,306,770,352);
    bond(28,11,938,307,1070,307,1070,662,826,662);
    bond(12,8,932,378,932,564,779,564);
    bond(20,11,-295,-209,-105,-209,-105,145,-266,145);
    bond(24,8,-256,-81,-107,-81);
    const strips=new Map();
    for(const piece of walls) for(let i=Math.floor(piece[0]/32);i<=Math.floor(piece[2]/32);i++){
      if(!strips.has(i)) strips.set(i,[]);
      strips.get(i).push(piece);
    }
    function sample(u,v){
      const fine=noise(u/32,v/39),salt=noise(u/120,v/189),t=hash(Math.floor(u/4),Math.floor(v/4));
      const s=Math.abs(v);
      let z=0,wall=0;
      for(const [a,b,c,d,h] of footings) if(u>=a&&u<=c&&v>=b&&v<=d) z+=h;
      for(const [a,b,c,d,h] of strips.get(Math.floor(u/32))||[]) if(u>=a&&u<=c&&v>=b&&v<=d) wall=Math.max(wall,h);
      if(wall) return {z:z+wall-4*Math.round((fine+.3*t)*2),material:fine>.66?"chalk":salt>.56?"step":"loam"};
      if(z>0) return {z,material:z>30?"step":fine>.62?"mud":t>.83?"sand":"path"};
      if(v>227&&v<244&&u<397 || v>242&&v<261&&u>397&&u<541 || u>518&&u<542&&v>246&&v<577)
        return {z:-4,material:"well"};
      const axis=Math.abs(v-14*Math.sin(u/122));
      const worn=axis<89+fine*26 || u>562&&u<636;
      if(worn) return {z:0, material:((v+1504)%16<4 || (u+1000+Math.floor((v+1504)/16)*14)%32<4)?"mud":salt>.62?"path":"fired"};
      if(s>236 && u>1120 || s>730) return {z:-8*Math.floor(4*salt),material:salt>.52?"earth":"silt"};
      return {z:0,material:fine*.6+salt*.4>.56?"sand":"silt"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, features: [],
      isWater(u, v) { return false; },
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
          sides[index]=palette[material==="step"?"fired":"ash"];
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row,col,index,k)=>sides[index]+(k%3===1?1:3+Math.floor(hash(row>>2,col>>2)*3)));
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      }
    };
  }
  function greatBath(){
    const p=[box(0,-5,1,19,27,1,"deep"),box(-21,-5,4,3,29,4,"tea"),
      box(22,-5,5,4,29,5,"clay"),box(0,-32,5,26,3,5,"tea"),box(0,21,3,21,3,3,"clay"),
      box(-21,-7,8,3,25,1,"tan"),box(20,-5,10,2,27,1,"tan"),
      box(-25,-5,3,3,18,3,"clay"),box(-31,-20,4,3,14,4,"tea"),
      box(-25,-33,4,9,2,4,"clay"),box(-27,-9,4,6,2,4,"tea"),
      "t -27 -21 6 5 7 7 1 tan",oval(-27,-21,12,5,5,1,"ink"),
      box(25,9,6,3,10,6,"tea"),box(28,2,4,5,2,4,"clay")];
    // 両側の段鼻には明るい煉瓦を置き、中央の水槽床は日陰にする。
    for(let i=0;i<5;i++){
      const level=2+i*1.5;
      p.push(box(0,-10-i*4,level/2,12,2,level/2,"wood"),box(0,-9-i*4,level,12,1,.7,"tan"),
        box(0,3+i*3.5,1+i*.57,11,1.8,1+i*.57,"tea"),box(0,3+i*3.5,2+i*1.14,11,.6,.5,"iv"));
    }
    p.push(box(-22,23,5,5,4,5,"tea"),box(12,23,5,15,4,5,"tea"),
      box(-10,26,4,7,1,4,"deep"),box(-10,25,9,8,3,1,"tan"));
    return p;
  }
  const terrain=citadel();
  const fort = greatBath();

  registerRegionalField({
    country: "asia",
    id: 25,
    key: "pakistan",
    place: "パキスタン",
    name: "モヘンジョ・ダロ、大浴場の南入口",
    site: "パキスタン・シンド州ラールカーナ県、モヘンジョ・ダロ城塞部の大浴場南面",
    landmark: "沈んだ長方形水槽、北と南の階段、低い南外壁の西寄り入口、東側の井戸小室",
    description: "大浴場の南面西寄りの入口から、焼成煉瓦の敷き道が乾いた城塞面へ広がる。奥には南北二本の階段を持つ沈下水槽、東には井戸と小室、西には排水脇の大きな煉瓦基壇を残した。実地では狭い南側通路と離れた遺構を、戦場では十レーンを保てる短い外周路としてつないでいる。",
    sources: [
      ["シンド州考古局｜モヘンジョ・ダロ、大浴場の水槽・階段・西の排水", "https://antiquities.sindhculture.gov.pk/tour/mohenjodaro-larakana/"],
      ["UNESCO｜モヘンジョ・ダロの城塞部、焼成煉瓦と計画都市", "https://whc.unesco.org/en/list/138"],
      ["ケンブリッジ大学考古学・人類学博物館｜大浴場の水槽と南北階段", "https://collections.maa.cam.ac.uk/photographs/327811/"],
      ["Harappa.com｜大浴場脇の南北街路、排水、背後の大基壇と住居壁", "https://www.harappa.com/indus6/greatbathgranary23.html"],
      ["Marshall 編『Mohenjo-daro and the Indus Civilization』｜大浴場南側の出入口と東側小室", "https://telibrary.com/wp-content/uploads/2022/08/Mohenjo-Daro-And-The-Indus-Civilization.pdf#page=180"],
    ],
    terrain,
    fort,
    fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("mohenjo-great-bath",fort);
      model("indus-drain",[box(0,0,2,28,8,2,"wood"),box(0,6,5,27,2,4,"clay"),
        box(0,-6,5,27,2,4,"tea"),box(-13,0,10,8,9,1,"tan")]);
      scene.place("indus-drain",530,409,1,heading);
      model("indus-acacia",[box(0,0,10,2,2,10,"wood"),oval(-9,0,23,14,12,10,"moss"),
        oval(9,-3,25,16,14,9,"lime"),oval(3,9,20,11,11,7,"moss")]);
      scene.place("indus-acacia",1203,276,1.51,heading);
      // 発掘区切れ目の向こうでは土に埋もれた外壁だけが見える。
      model("silt-edge",[box(0,0,2,29,6,2,"tan"),box(-23,14,3,6,18,3,"tea"),
        box(17,-11,4,9,7,4,"clay"),box(15,-18,2,6,8,2,"tea")]);
      scene.place("silt-edge",1210,-319,1.85,heading);
      // 西寄りの開口は局所座標(-10,23)。開口を原点へ寄せて外壁の前を空ける。
      const shiftX=(sine*entranceForward+10*cosine)*fortScale;
      const shiftY=(-cosine*entranceForward+10*sine)*art.camera.pitch*fortScale;
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "mohenjo-great-bath", x + shiftX * scale, y + shiftY * scale, scale * fortScale);
        },
      };
    },
  });
})();
