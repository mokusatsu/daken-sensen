"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.65;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

  // 正関台の三連塔。中央塔を一段高くし、左右塔は胸壁・矢狭間の高さをずらす。
  // +y 側の地上を広く開け、全レーンが城門の外へ出られるようにする。
  function zhengguanTerrace() {
    const b=box,p=[
      b(0,-1,3,35,19,3,"deep"),b(0,-2,13,33,17,7,"slate"),
      b(0,-2,21,35,19,1,"ash"),b(0,-2,32,13,13,10,"steel"),
      b(0,-2,43,15,15,1,"deep"),b(0,-2,45,16,16,1,"slate"),
      b(0,-2,48,13,13,2,"wood"),b(0,-2,52,10,8,2,"slate"),
      b(0,-2,55,8,4,1,"deep"),rod(-10,-2,57,10,-2,57,1,"steel"),
      b(0,17,7,6,1,7,"ink"),oval(0,17,14,6,1,5,"ink")
    ];
    for(const x of [-8,0,8])p.push(b(x,11,31,2,1,5,"ink"),oval(x,11,36,2,1,2,"deep"),
      b(-13,x-2,31,1,2,5,"deep"));
    for(const d of [-1,1]){
      const x=d*27,y=d*11-1;
      p.push(b(x,y,29,7,7,7,"slate"),b(x,y,37,8,8,1,"steel"),
        b(x,y,39,7,7,1,"deep"),b(x,y,41,5,5,1,"slate"),b(x,y,43,4,2,1,"wood"),
        b(x,y+7,29,2,1,4,"ink"),b(x-7,y,29,1,3,4,"deep"),
        b(x+5,y-6,40,2,2,2,"ash"),b(x-5,y-6,40,2,2,2,"ash"),
        b(x-5,y+6,40,2,2,2,"ash"),b(x+5,y+6,40,2,2,2,"ash"),
        b(d*14,15,11,2,1,4,"ink"),b(d*26,15,11,2,1,4,"ink"),
        b(d*33,0,11,1,4,5,"deep"),b(d*9,16,10,1,1,9,"ash"));
    }
    return p;
  }

  // 塔の中心、倍率、石積みの天端の半幅。城壁側まで平場を延ばし、女牆を切り欠く。
  const summit = {u:531,v:-322,size:1.99,du:74,dv:76};
  const breach = {u:858,v:350,size:1.62,du:66,dv:66};
  const hut = {u:68,v:356,size:1.6,du:52,dv:54};
  const terraces = [summit,breach,hut];

  function mutianyuRidge() {
    const colors = {
      granite: "#77756d", ashStone: "#98948a", mortar: "#575852", worn: "#858174",
      step: "#aaa18e", scree: "#9b9587", basalt: "#59575a", cliff: "#767471", ochre: "#8c7355", soil: "#826946",
      grass: "#7d9256", brush: "#5e7a47", leaf: "#48693f", crown: "#37543a", maple: "#b55638", gold: "#ce9644"
    };
    const walkableMaterials = new Set(Object.keys(colors));
    const {noise, hash} = createFieldTerrainGrid();

    // 城壁の天端は通行面。先の尾根に合わせて両側の女牆と石段が一緒に折れる。
    function sample(u,v){
      const n=noise(u/49,v/46),f=noise(u/15,v/18),mass=noise((u+v)/156,v/115);
      const after=Math.max(0,u-972),before=Math.max(0,44-u);
      const axis=27*Math.sin(u/156)-.69*after+.42*before+Math.sin(after/49)*42;
      const radius=Math.max(80,(v>0?322:275)-.38*after-.4*before+9*Math.sin(u/104));
      const x=v-axis,d=Math.abs(x),clear=radius-d;
      const rise=4*Math.floor(Math.min(12,(after+before)/25));
      for(const pad of terraces){
        const side=Math.sign(pad.v), edge=pad.du-Math.abs(u-pad.u);
        const outer=pad.dv-side*(v-pad.v);
        if(edge<0||outer<0||side*x<=0)continue;
        if(outer<=2*pad.dv||clear<44){
          const lip=outer<7||edge<7&&clear<24;
          return {z:0,material:lip?"step":mod(u,35)<3.5||mod(v,28)<3.5?"mortar":"ashStone"};
        }
      }
      if(clear>=0){
        if(clear<24){
          const tooth=mod(u+Math.round(axis*.36),47)<25;
          return {z:rise+(tooth?36:16),material:tooth?"step":"ashStone"};
        }
        if(clear<44)return {z:rise,material:"mortar"};
        const course=mod(u+Math.floor(x/28)*22,53)<4;
        if(after>0||before>0||u>320&&u<492||u>702&&u<847)
          return {z:rise,material:mod(u,21)<5?"granite":"step"};
        return {z:rise,material:course?"granite":n>.52?"ashStone":"worn"};
      }
      const apron=-clear;
      const wave=.62*n+.27*f+.41*mass;
      const hollow=clamp(apron/246,0,1);
      const cliff=x>0?apron<92+mass*142||wave<.62:apron<20||wave<.28;
      const shoulder=x<0?Math.sin((u-70)/178)*69+113:38;
      const z=4*Math.round((-81-hollow*79+Math.max(0,hollow-.3)*shoulder+wave*(cliff?49:128))/4);
      const autumn=mass+.21*n;
      if(cliff&&x>0)return {z:z+4*Math.floor(7*n+4*f),material:n>.61?"scree":wave>.55?"cliff":"basalt"};
      return {z,material:cliff?n>.53?"cliff":"ochre":autumn>.91?"maple":autumn>.78?"gold":
        wave>.9?"grass":wave>.69?"brush":wave>.56?"leaf":"crown"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.granite, floorColor: colors.granite, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 44;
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
          sides[index] = palette[["ochre", "soil"].includes(material) ? "ochre" : material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (row, column, index, z) => {
            const key=names[tops[index]];
            if((key==="step"||key==="mortar"||key==="ashStone")&&z<heights[index]-1){
              const joint=z%4===0||(row+Math.floor(z/4)*5)%13===0;
              return palette.granite+(joint?0:2);
            }
            return sides[index];
          });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      }
    };
  }

  const terrain = mutianyuRidge(), fort = zhengguanTerrace();
  registerRegionalField({
    country: "asia", id: 46, key: "china", place: "中国",
    name: "慕田峪長城、正関台と山稜の女牆",
    site: "慕田峪長城の正関台から第14塔方向へ折れる稜線上の石道",
    landmark: "中央大塔と両脇の小塔が連なる正関台、両側女牆、灰色の山稜",
    description: "正関台の三連見張り塔から、山稜を西へたどる長城の天端へ出る。戦闘用に狭い石道を十列ぶんに広げ、両側の女牆と塔は通行帯外へ退避した。北は岩肌の急斜面、南は落葉樹の山腹にして、観光設備や谷の水面は入れていない。",
    sources: [
      ["Mutianyu Great Wall official: Zhengguan Terrace", "https://en.mutianyugreatwall.com/article/4R0nuTlytJW"],
      ["Visit Beijing: Mutianyu defensive towers", "https://english.visitbeijing.com.cn/article/47OOq8YQ1gV"],
      ["Zhengguan Terrace three-tower structure", "https://www.advantour.com/china/great-wall/mutianyu.htm"],
      ["Mutianyu tower map", "https://chinatour.net/beijing/attraction/great-wall/mutianyu/map/"],
      ["UNESCO: The Great Wall", "https://whc.unesco.org/en/list/438"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("mutianyu-zhengguan", fort);

      // 北女牆の西半。胸壁、排水口、塔を石道に沿って一続きにして、単発の城壁片にしない。
      const b=box;
      model("summit-post",[
        b(0,0,3,29,27,3,"deep"),b(0,0,16,26,25,10,"slate"),b(0,0,27,29,28,1,"ash"),
        b(0,0,30,28,27,2,"steel"),b(0,0,33,22,21,1,"deep"),
        b(0,0,38,15,14,4,"tan"),b(0,0,43,19,17,1,"deep"),b(0,0,46,15,11,2,"slate"),
        b(0,0,49,12,5,1,"deep"),b(0,14,38,5,1,4,"wood"),
        ...[-16,0,16].flatMap(x=>[b(x,25,15,4,1,6,"ink"),oval(x,25,21,4,1,3,"deep"),
          b(-26,x,16,1,3,6,"deep")])]);
      scene.place("summit-post",summit.u,summit.v,summit.size,heading);
      model("breached-platform",[
        b(0,0,3,32,29,3,"slate"),b(0,0,7,30,26,1,"ash"),b(0,0,9,26,24,1,"deep"),
        b(-27,0,14,4,26,5,"steel"),b(0,-24,14,29,4,5,"slate"),b(25,4,13,4,22,4,"steel"),
        b(-15,24,13,12,3,4,"slate"),b(-19,23,19,5,4,2,"ash"),
        ...[-18,-3,12].map(y=>b(-27,y,22,4,4,3,"slate"))]);
      scene.place("breached-platform",breach.u,breach.v,breach.size,heading);
      model("watch-hut",[b(0,0,10,20,22,10,"slate"),b(0,0,21,22,24,1,"ash"),
        b(0,0,24,20,23,2,"deep"),b(0,0,28,15,18,2,"steel"),b(0,0,32,9,13,2,"slate"),
        b(0,22,11,6,1,7,"deep"),b(-20,0,11,1,6,5,"ink")]);
      scene.place("watch-hut",hut.u,hut.v,hut.size,heading);
      model("autumn-elm",[rod(-8,0,-6,-13,2,22,2,"wood"),rod(11,-3,-5,13,-6,26,3,"tea"),
        oval(-13,0,27,20,17,14,"red"),oval(12,-6,33,18,19,16,"sun"),oval(14,9,24,16,18,11,"clay")]);
      scene.place("autumn-elm",466,427,1.78,heading+15);
      model("granite-pines",[rod(-16,2,-6,-13,4,22,2,"tea"),rod(15,4,-3,19,3,29,3,"wood"),
        oval(-11,4,25,21,14,10,"moss"),oval(14,-5,32,18,15,13,"moss"),oval(13,6,38,16,13,9,"lime")]);
      scene.place("granite-pines",749,-395,1.75,heading-37);
      model("gully-oak",[rod(0,0,-4,4,3,24,3,"wood"),oval(9,-5,32,21,18,15,"lime"),
        oval(-15,3,28,17,19,10,"moss"),oval(-2,13,21,15,16,10,"moss")]);
      scene.place("gully-oak",946,453,1.83,heading);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "mutianyu-zhengguan", x + 35 * sine * scale, y - 35 * cosine * art.camera.pitch * scale, scale * fortScale);
        }
      };
    }
  });
})();
