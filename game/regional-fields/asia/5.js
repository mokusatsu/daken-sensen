"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.72;

  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // ポルティコの敷居を原点に置く。正面は +y、建築本体は x±35、y=-35..0、z=0..50 に収める。
  function sahyunPortico() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));
    // 敷居を中央の暗いアーチとして見せ、左右の石壁だけを前面まで出す。
    block(-35, -14, -31, -4, 0, 19, "tan");
    block(14, 35, -31, -4, 0, 19, "tan");
    block(-35, -14, -31, -4, 19, 22, "ash");
    block(14, 35, -31, -4, 19, 22, "ash");
    block(-14, -10, -5, 0, 0, 23, "ash");
    block(10, 14, -5, 0, 0, 23, "ash");
    // アーチ開口は基壇より奥に落とし、石の迫り元から頂部まで輪郭をつなぐ。
    block(-10,10,-17,-3,0,24,"ink");
    for(let z=14;z<=25;z++){
      const gap=Math.round(10*Math.sqrt(1-((z-14)/11)**2));
      for(const side of [-1,1]){
        const band=(a,b,y,Y,color)=>block(...(side<0?[-b,-a]:[a,b]),y,Y,z,z,color);
        band(gap,14,-14,-2,"tan");
        band(gap,gap+2,-2,0,z%3===1?"tan":"iv");
        band(gap+3,gap+3,-2,0,"tea");
      }
    }
    block(-14,14,-17,-1,26,30,"tan");
    block(-15,15,-18,0,30,32,"ash");
    for(let x=-12;x<=12;x+=4)block(x,x+1,-2,0,27,28,"wood");
    block(-10,10,-18,-2,33,35,"tan");
    // 入口の左右に石の柱、奥に低いポルティコの屋根を置く。
    for (const x of [-31, -22, -17, 17, 22, 31]) {
      block(x - 1, x + 1, -6, -2, 3, 19, "iv");
      block(x - 2, x + 2, -7, -3, 19, 21, "clay");
    }
    for(const x of [-35,35]){
      for(const y of [-25,-14]){
        block(x,x,y-1,y+1,8,15,"wood");
        block(x,x,y-2,y+2,16,16,"ash");
      }
      block(x,x,-29,-6,3,4,"tea");
    }
    block(-34,34,-35,-18,0,23,"tan");
    block(-34,34,-35,-18,24,25,"ash");
    for (const x of [-28,-17,-6,6,17,28]) block(x-3,x+3,-22,-18,26,29,"tan");
    // 背後左の角形ミナレットは、屋根より一段高い濃い輪郭で分ける。
    block(-32, -19, -35, -22, 26, 43, "tan");
    block(-34, -17, -35, -21, 43, 46, "ash");
    block(-31, -20, -32, -23, 46, 49, "tan");
    block(-27,-24,-22,-20,31,38,"deep"); block(-33,-32,-30,-27,31,38,"deep");
    block(-29, -21, -30, -25, 49, 50, "ash");
    // 右奥の室群と、通路を塞がない左右だけの前方段。
    block(18, 34, -35, -19, 22, 29, "tan");
    block(18, 34, -35, -19, 30, 31, "ash");
    block(23, 29, -20, -18, 24, 28, "deep");
    for (const sign of [-1, 1]) {
      const left = sign < 0 ? -35 : 16, right = sign < 0 ? -16 : 35;
      block(left, right, -5, 0, 0, 3, "ash");
      block(left + 2, right - 2, -3, 0, 3, 5, "ash");
    }
    return parts;
  }

  function cedar() {
    return [
      rod(0, 0, 0, 0, 0, 22, 1.35, "wood"),
      rod(0, 0, 12, -6, 2, 25, .8, "wood"), rod(0, 0, 13, 7, -2, 27, .8, "wood"),
      oval(-5, 1, 18, 10, 8, 8, "moss"), oval(6, -2, 20, 11, 9, 9, "moss"),
      oval(0, 1, 29, 10, 8, 8, "moss"), oval(-2, 0, 37, 7, 6, 6, "lime"),
    ];
  }

  function oak() {
    return [
      rod(0, 0, 0, 0, 0, 16, 1.45, "wood"),
      rod(0, 0, 10, -10, 3, 22, .84, "wood"), rod(0, 0, 11, 9, -3, 24, .8, "wood"),
      oval(-8, 1, 22, 13, 10, 8, "moss"), oval(8, -3, 23, 13, 10, 8, "moss"),
      oval(0, -2, 30, 12, 10, 7, "lime"),
    ];
  }

  function shrub() {
    return [
      oval(-5, 1, 3, 8, 6, 3.5, "moss"), oval(4, -3, 4, 8, 6, 4, "moss"),
      oval(5, 5, 4, 6, 5, 3.4, "lime"),
    ];
  }

  function roundTower() {
    const p=[taper(0,0,0,7,22,19,1,"tea"),taper(0,0,7,26,19,18,1,"tan"),
      taper(0,0,33,3,20,20,1,"ash"),taper(0,0,36,2,17,17,1,"wood")];
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
      p.push(box(x*17,y*17,39,3,3,3,"tan"));
      if(i%2===0)p.push(rod(x*18.5,y*18.5,19,x*18.5,y*18.5,26,1.3,"deep"));
    }
    return p;
  }
  function outcrop(){
    return [oval(-8,0,3,12,8,6,"slate"),oval(6,2,5,11,9,8,"tea"),
      oval(2,-2,10,9,7,6,"tan"),oval(13,-5,3,7,6,4,"ash")];
  }

  function bridgeAbutment() {
    return [
      box(0, 0, 6, 22, 5, 6, "slate"), box(0, 0, 13, 24, 6, 2, "ash"),
      ...[-15, -7, 0, 7, 15].map(x => box(x, 0, 17, 2, 6, 2, "tan")),
    ];
  }

  function castleWall() {
    return [
      box(0, 0, 11, 27, 3, 11, "tan"), box(0, 0, 23, 28, 4, 2, "ash"),
      ...[-20, -10, 0, 10, 20].map(x => box(x, 0, 28, 3, 4, 3, "tan")),
    ];
  }

  function sahyunTerrain() {
    const colors = {
      court: "#c8ad7c", paving: "#b88f62", bridge: "#d0bd91", joint: "#b39c7e", trail: "#aa845f",
      dust: "#b99c73", stone: "#c9b995", wall: "#80624e", sand: "#a88360", ash: "#8c7c68",
      forest: "#566943", pine: "#425b3d", moss: "#667849", lime: "#839260", ridge: "#768257",
      rock: "#928777", cliff: "#655e5a", ravine: "#4e4b4d", haze: "#59664b",
    };
    const walkableMaterials=new Set(["court","paving","bridge","joint","trail","dust","stone","moss","lime","sand"]);
    const {noise,hash}=createFieldTerrainGrid();
    const paver=(u,v,mat)=>{
      const offset=(Math.floor(v/20)&1)*16;
      return Math.abs((u+offset)%32)<3&&Math.abs(v%20)<6?"joint":mat;
    };
    function sample(u,v){
      const a=Math.abs(v),broad=noise(u/142,v/127),grain=noise(u/27,v/30);
      // 沢へ抜ける切通し。両岸は岩層の割れ目で折れ、旧橋の支点だけが掘り残されている。
      const delta=smooth(239,615,a);
      const center=488+delta*(v>0?-34:63)+24*(noise(v/68,5)-.5);
      const bank=Math.abs(u-center)-135-delta*56-(grain-.5)*44;
      if(a>236&&bank<35&&!(u<332&&a<324)){
        const floor=-103+11*broad+grain*9+7*noise(u/51,v/32);
        const ledge=smooth(-29,35,bank);
        const pillar=Math.max(Math.abs(u-474)*.8,Math.abs(v-403),Math.abs(u-474)*.61+Math.abs(v-403)*.55);
        if(pillar<36){
          const crown=11+grain*4;
          const z=pillar<crown?-5:-22-64*Math.pow(smooth(crown,36,pillar),.26);
          return {z,material:pillar<crown?"stone":"rock"};
        }
        const z=floor*(1-ledge)+(grain-.5)*18*ledge;
        return {z,material:ledge<.09?grain>.61?"cliff":"ravine":ledge<.7?"cliff":"rock"};
      }
      if(u>=320&&u<=659&&a<=236){
        const band=Math.min(Math.abs(u-340),Math.abs(u-639));
        const mat=a>211||band<8?"stone":a>186||band<14?"paving":"bridge";
        return {z:0,material:paver(u,v,mat)};
      }
      const edge=a-226;
      const height=smooth(20,244,edge)*(broad*52+grain*15-38);
      if(u<320){
        const rim=Math.max(-u-95,a-281);
        if(rim>0){
          const z=smooth(0,140,rim)*(broad*72+grain*26-58);
          return {z,material:grain>.72?"rock":broad>.5?"moss":"forest"};
        }
        const plaza=Math.max(Math.abs(u-127)*.84,a,Math.abs(u-127)*.57+a*.67);
        if(plaza<139||a<61||Math.abs(u-204)<23)
          return {z:0,material:paver(u,v,plaza<139?"court":"paving")};
        return {z:0,material:plaza<154||a<71?"sand":grain+broad*.55>.89?"lime":"dust"};
      }
      const bend=56*Math.sin((u-652)/114)-117*smooth(940,1220,u);
      const road=Math.abs(v-bend);
      const width=66+143*(1-smooth(655,827,u))+46*smooth(800,900,u)*(1-smooth(934,1060,u));
      const z=height-25*smooth(971,1340,u);
      if(road<width+10){
        const mat=road>width?"sand":road>width-13?"stone":grain>.54?"dust":"trail";
        return {z,material:paver(u,v,mat)};
      }
      if(edge<24)return {z,material:grain+.32*broad>.68?"lime":"moss"};
      return {z,material:grain>.78?"rock":broad>.56?"forest":grain>.37?"pine":"moss"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        // 堀底の下限は -103。壁の6段周期を保ちつつ、最低段が負にならないようにする。
        const {cell, half, width, area} = grid, origin = 34;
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
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const index = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = material === "court" || material === "paving" || material === "bridge" || material === "joint" || material === "trail" || material === "dust";
          const side = paved ? "wall" : material === "ravine" || material === "cliff" ? "cliff" : material;
          sides[index] = palette[side] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(row,col,i,layer)=>{
          const u=500+(row-half)*cell,v=(half-col)*cell;
          if(Math.abs(v)<=236 && u>=320 && u<=660){
            const depth=(origin-layer)*cell;
            const inset=Math.abs((u-325)%110-55);
            const arch=Math.hypot(inset,Math.max(0,62-depth));
            if(arch<41)return palette.ravine+1;
            if(arch<48)return palette.stone+1;
            return palette.wall+((Math.floor(u/12)+Math.floor(layer/2))%3)+1;
          }
          return sides[i]+(layer%4===0?1:0);
        });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = sahyunTerrain(), fort = sahyunPortico();
  registerRegionalField({
    country: "asia", id: 5, key: "syria", place: "シリア",
    name: "カラアト・サラーフ・アッディーンの岩堀",
    site: "ラタキア県アル・ハッファ近郊、カラアト・サラーフ・アッディーン（サヒューン城）",
    landmark: "アユーブ朝期宮殿の入口ポルティコとモスクの角形ミナレット",
    description: "森に囲まれた尾根の東側には、岩を掘り下げた堀と、かつて橋を支えた高さ約28メートルの岩柱が残る。岩柱を手前に見せるため、戦場では旧橋の位置を奥へずらし、十レーンが通れる三連アーチの石橋に置き換えた。橋から宮殿の入口までの距離も縮めている。",
    sources: [
      ["UNESCO｜カラアト・サラーフ・アッディーンの沿革と建築層", "https://whc.unesco.org/en/list/1229"],
      ["UNESCO推薦書｜カラアト・サラーフ・アッディーン総合平面図・等高線", "https://whc.unesco.org/document/168916#page=69"],
      ["Aga Khan Historic Cities Programme｜尾根、岩堀、岩柱、橋、ポルティコとミナレット", "https://static.the.akdn/53832/1641875176-hcp_syria.pdf#page=6"],
      ["UNESCO保存記録｜東側カーテンウォール、円形塔と樹林", "https://whc.unesco.org/document/219005#page=22"],
      ["Wikimedia Commons｜東側の岩掘りの堀と岩柱", "https://commons.wikimedia.org/wiki/File:Qal%27at_Salah_ed-Din_aka_Sahyun_Castle_ditch_from_above_looking_south_4127.jpg"],
      ["Wikimedia Commons｜城内中庭への入口", "https://commons.wikimedia.org/wiki/File:Qal%27at_Salah_ed-Din_aka_Sahyun_Castle_entrance_to_courtyard_4137.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("sahyun-portico", fort);
      model("sahyun-cedar", cedar());
      model("sahyun-oak", oak());
      model("sahyun-shrub", shrub());
      model("tower",roundTower());
      model("boulder",outcrop());
      model("sahyun-abutment", bridgeAbutment());
      model("sahyun-wall", castleWall());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      let seed = 505;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

      function masonry(points,bridge=false){
        for(let i=1;i<points.length;i++){
          const [u,v]=points[i-1],du=points[i][0]-u,dv=points[i][1]-v;
          const length=Math.hypot(du,dv),angle=along+Math.atan2(dv,du)*180/Math.PI;
          const size=bridge?.67:1,unit=bridge?46:55,n=Math.ceil(length/(size*unit));
          for(let j=0;j<n;j++){
            const t=(j+.5)/n;
            place(bridge?"sahyun-abutment":"sahyun-wall",u+du*t,v+dv*t,size,angle,(length/n+1)/(unit*size));
          }
        }
      }
      masonry([[-82,-274],[-82,214],[14,266],[163,270],[290,287]]);
      masonry([[-82,-252],[122,-251],[290,-287],[330,-229]]);
      masonry([[290,287],[330,229]],true);
      for(const s of [-1,1]){
        masonry([[329,s*229],[658,s*229]],true);
        place("tower",290,s*287,.98,heading);
      }
      place("tower",-81,213,1.17,heading);
      place("tower",121,-250,.82,heading);
      function grove(u,v,width,height,count){
        for(let i=0;i<count;i++){
          const angle=random()*Math.PI*2,r=Math.sqrt(random());
          const x=u+Math.cos(angle)*width*r,y=v+Math.sin(angle)*height*r;
          const species=random(),size=.69+random()*.9,rot=random()*360;
          const {z,material}=terrain.sample(x,y);
          if(z< -47||!["moss","forest","pine","lime","rock","ravine"].includes(material))continue;
          if(x>0&&x<1060&&y>-228&&y<332)continue;
          if(x>-147&&x<275&&Math.abs(y)<306)continue;
          if(x>295&&x<682&&Math.abs(y)<438)continue;
          const name=species<.23?"sahyun-cedar":species<.71?"sahyun-oak":species<.9?"sahyun-shrub":"boulder";
          place(name,x,y,size,rot);
        }
      }
      for(const p of [[-170,40,121,340,126],[-32,439,244,134,144],[193,577,165,190,89],
        [146,-383,155,111,96],[298,-477,119,168,84],[801,-480,153,190,109],
        [882,-289,189,77,70],[1092,-444,239,233,188],[1225,-45,164,292,169],
        [1075,263,185,165,92],[861,514,149,167,156],[896,834,298,217,173],
        [105,906,219,270,147],[1329,558,227,194,88]])grove(...p);
      for(const [u,v,w,h,n] of [[209,390,73,64,22],[729,280,58,35,12],
        [187,-224,65,6,9],[68,232,64,7,12],[324,519,56,45,12],[620,388,36,24,11],
        [717,-266,38,28,11],[962,-227,76,13,9],[-30,93,15,71,9]]){
        for(let i=0;i<n;i++){
          const x=u+(random()*2-1)*w,y=v+(random()*2-1)*h;
          if(terrain.sample(x,y).z< -50)continue;
          place(i%3?"sahyun-shrub":"boulder",x,y,.54+random()*.54,random()*360);
        }
      }
      // 岩壁の裾にだけ落石が堆積し、中央の岩柱との間に堀底が見える。
      for(const [u,v] of [[378,351],[306,486],[263,600],[581,468],[498,437],
          [403,-448],[636,-426],[478,-545],[668,-593]]){
        for(let j=0;j<12;j++){
          const x=u+(random()-.5)*66,y=v+(random()-.5)*74;
          if (terrain.sample(x,y).z>-68) continue;
          place(j%5?"boulder":"sahyun-shrub",x,y,.36+random()*.54,random()*360);
        }
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "sahyun-portico", x, y, scale * fortScale); },
      };
    },
  });
})();
