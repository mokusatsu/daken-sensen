"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.48;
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

  // Gate No.5 の白いアーチを中央にし、二つの金色ドームと四隅の小ミナレットを
  // 一枚の正面として読ませる。全てローカル枠 x,y ±35、z 0..62 に収める。
  function sultanMosque() {
    const b=box, p=[
      b(0,-6,12,28,17,12,"iv"),b(0,-5,25,29,18,1,"tan"),
      b(0,-4,27,28,17,1,"iv"),b(0,12,13,25,2,13,"deep"),
      b(0,15,24,25,4,3,"iv"),b(0,16,28,13,4,2,"iv"),
      b(0,17,32,8,4,2,"iv"),b(0,19,10,8,2,10,"ink")
    ];
    for(let i=0;i<8;i++)p.push(b(0,19,20+i,8-i,2,1,"ink"));
    for(const sign of [-1,1]){
      p.push(b(sign*11,19,12,2,2,12,"iv"),b(sign*23,19,12,2,2,12,"iv"),
        b(sign*17,16,7,4,1,7,"wood"),oval(sign*17,16,14,4,1,4,"wood"),
        b(sign*11,19,23,3,3,1,"gold"),b(sign*23,19,23,3,3,1,"gold"),
        b(sign*28,-6,13,1,13,7,"tan"),
        ...[-14,-6,2].map(y=>b(sign*29,y,13,1,2,6,"deep")));
      for(const y of [-23,11]){
        const x=sign*31,h=y<0?47:40;
        p.push(b(x,y,h/2,3,3,h/2,"iv"),b(x,y,h-7,4,4,1,"wood"),
          b(x,y,h-3,3,3,2,"tan"),b(x,y,h,4,4,1,"iv"),oval(x,y,h+4,4,4,4,"gold"),
          rod(x,y,h+7,x,y,h+11,.8,"tea"));
      }
    }
    for(const [x,y,r] of [[-10,-9,14],[13,0,10]]){
      p.push(taper(x,y,27,6,r,r,1,"deep"),oval(x,y,35,r,r,r,"gold"),
        taper(x,y,34+r*.6,10,r*.84,1,1,"sun"),rod(x,y,43+r*.6,x,y,49+r*.6,.8,"tea"));
    }
    return p;
  }

  function kampongGround() {
    const colors = {
      pearl: "#e5d8c3", limestone: "#cdbd9f", paver: "#b6a69b", paverLight: "#c7b8a2",
      joint: "#8f7460", curb: "#9f8870", asphalt: "#787067", lane: "#a79a87",
      shopApron: "#c79c75", tile: "#a95643", tileShade: "#7f473d", plaster: "#d5c5a7",
      verandah: "#9b765b", garden: "#8da766", leaf: "#5f874e", canopy: "#456f45",
      soil: "#94734f", planter: "#aa6d4e", rail: "#726c65", shadow: "#675d57"
    };
    const walkableMaterials = new Set(Object.keys(colors));
    const {noise, hash} = createFieldTerrainGrid();

    // アーケードの奥は北に中庭、南に荷捌き路と街路樹の植え込みがある。
    function serviceCourt(u,v,fine) {
      if(v>0){
        const edge= u<235?458:u<608?493:536;
        if(v<edge)return {z:0,material:v>edge-12?"joint":"shopApron"};
        if(u<190||u>1040||Math.abs(u-632)<21)return {z:0,material:"asphalt"};
        const planter=Math.hypot((u-418)*.58,v-568);
        if(planter<64)return {z:planter>54?4:0,material:planter>54?"planter":"garden"};
        if(u>724&&v>568&&v<687&&u<992){
          const hedge=Math.min(u-724,992-u,v-568,687-v);
          return hedge<14?{z:12,material:"leaf"}:{z:0,material:"garden"};
        }
        return {z:0,material:Math.abs(v-549)<6?"curb":"limestone"};
      }
      const turn=Math.max(0,u-736)*.17, offset=v+416+turn;
      if(Math.abs(offset)<39)return {z:0,material:Math.abs(offset)>31?"curb":"asphalt"};
      if(offset>0)return {z:0,material:offset<52?"pearl":"shopApron"};
      if(u>298&&u<557&&v>-607) {
        const bed=Math.hypot((u-435)*.61,v+510);
        return {z:0,material:bed<41?"garden":bed<50?"tile":"paverLight"};
      }
      return {z:0,material:fine>.69?"leaf":"garden"};
    }

    function sample(u, v) {
      const fine = noise(u / 37, v / 31), broad = noise((u - 91) / 177, (v + 31) / 139);
      const grain = hash(Math.floor(u / 7), Math.floor(v / 7));
      const side = Math.abs(v);
      const arabStreet = Math.abs(u - 230) < 18 && side < 690;
      const muscatStreet = Math.abs(u - 633) < 19 && side < 650;
      const frontRoad = u < 48 && u > -265 && (side < 410 || Math.abs(v - 526) < 37);
      const rearCourt = u > 948 && u < 1182 && side < 455;

      // Bussorah Street: 十列の中央を歩行者街路として石敷きにし、左右の庇下へ
      // つながる足元は歩道・縁石として分ける。進軍帯では常に z=0。
      if(u<96&&side>54&&side<470&&Math.abs(u-39)<8){
        const pier=side%48<10;
        return {z:pier?28:side%12<6?20:8,material:pier?"pearl":side%12<6?"shadow":"limestone"};
      }
      if(u<30&&side>72&&side<465){
        const tree=fine*.57+broad*.43;
        return {z:4*Math.floor(tree*15),material:tree>.64?"garden":tree>.4?"leaf":"canopy"};
      }
      if(u>=48&&u<=967&&side<250){
        const ring=Math.hypot(u-112,v);
        if(ring<115){
          const angle=Math.atan2(v,u-112);
          const star=ring*(1+.21*Math.abs(Math.sin(4*angle)));
          const inlay=ring>105||Math.abs(star-77)<4||star<24;
          return {z:0,material:inlay?"tile":star<77?"paverLight":"pearl"};
        }
        if(arabStreet||muscatStreet)return {z:0,material:side<187?"limestone":"asphalt"};
        if(side<114){
          const joint=(u+(Math.floor(v/36)%2)*24)%56<4||Math.abs(v)%36<3;
          return {z:0,material:side>103||side<5?"tile":joint?"curb":"paver"};
        }
        if(side>167&&side<182)return {z:0,material:"verandah"};
        return {z:0,material:side<168?"pearl":"limestone"};
      }
      if (arabStreet || muscatStreet || frontRoad) {
        if(frontRoad)return {z:0,material:"paver"};
        const dx=Math.abs(u-(arabStreet?230:633));
        return {z:0,material:dx>13?"curb":grain>.96?"lane":"asphalt"};
      }
      if(rearCourt){
        const path=Math.abs(v)<98||Math.abs(v-.33*(u-948)-228)<18||Math.abs(v+217)<28;
        return {z:0,material:path?"pearl":u<1072?"shopApron":fine>.68?"leaf":"garden"};
      }
      if(side<720&&u>-260&&u<1240)return serviceCourt(u,v,fine);

      const fringe = clamp((Math.max(Math.abs(u - 500) - 720, side - 620) + 80) / 260, 0, 1);
      const trees = noise((u + v) / 61, (u - v) / 57) * .62 + fine * .24 + broad * .14;
      if (trees > .72 - fringe * .2) return {z: 0, material: trees > .84 ? "canopy" : "leaf"};
      return {z: 0, material: grain > .78 ? "soil" : "garden"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paver, floorColor: colors.paver, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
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
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, u = 500 + (row - half) * cell, v = (half - column) * cell;
          const {material,z} = sample(u, v);
          heights[index] = origin+Math.round(z/cell);
          const shade = material==="shopApron" && (v>310||v< -250) ? 2 :
            material==="paver" ? 3 + (hash(Math.floor(u/28),Math.floor(v/18))>.81?1:0) :
            material==="leaf" ? 2+Math.round(noise(u/21,v/22)*2) : 3;
          tops[index]=palette[material]+shade;
          sides[index]=palette[material==="planter"?"tileShade":material]+1;
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, heights.reduce((a,b)=>Math.max(a,b),origin),
          (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      }
    };
  }

  const terrain = kampongGround(), fort = sultanMosque();
  registerRegionalField({
    country: "asia", id: 38, key: "singapore", place: "シンガポール",
    name: "カンポン・グラムのサルタン・モスクとブッソラ通り",
    site: "サルタン・モスク Gate No.5 正面からブッソラ通りへ出る歩行者街路",
    landmark: "四柱の白い正面玄関、二つの金色ドーム、角の細いミナレット",
    description: "Gate No.5 のアーチからブッソラ通りへ出る。主街路を石敷きに広げ、アラブ・ストリートとマスカット・ストリートへ分かれる側道までつないだ。左右は連続するショップハウスの庇と店先、奥はモスクの柵と庭にして、両端を途切れない市街で閉じた。",
    sources: [
      ["Sultan Mosque: visitors information", "https://www.sultanmosque.sg/visitors-info/"],
      ["SG101: Sultan Mosque", "https://www.sg101.gov.sg/resources/archives/heritage-sultan-mosque/"],
      ["National Heritage Board: Kampong Glam trail", "https://www.nhb.gov.sg/~/media/nhb/files/places/trails/kampong%20glam/kgglamtrail.pdf#page=18"],
      ["Sultan Mosque facing Bussorah Street", "https://commons.wikimedia.org/wiki/File:The_facade_of_the_Sultan_Mosque_facing_Bussorah_Street.jpg"],
      ["Aerial view of Masjid Sultan and shophouses", "https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Masjid_Sultan_in_Singapore.jpg"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("sultan-mosque", fort);

      // 北の裏路地にも二階の鎧戸と雨除けが回る。交差点の角にだけ三階を残す。
      const block=(name,u,v,size,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+(v>0?-90:90));
      };
      const b=box;
      block("north-linen",118,380,2.55,[
        b(0,0,11,34,18,11,"iv"),b(0,0,22,35,19,1,"tea"),b(0,0,25,35,14,2,"clay"),
        b(0,0,29,35,7,2,"tea"),b(0,0,32,35,2,1,"clay"),b(0,-18,11,35,2,1,"tan"),
        b(-18,-18,6,11,1,5,"steel"),b(15,-18,6,5,1,6,"wood"),
        ...[-27,-12,4,21].map(x=>b(x,-18,17,4,1,4,"sea")),b(-34,0,10,1,9,7,"tan")]);
      block("north-brocade",334,408,2.5,[
        b(-17,0,13,17,18,13,"tan"),b(17,2,10,17,16,10,"ice"),
        b(-17,0,27,18,19,1,"iv"),b(-17,0,30,16,16,2,"wood"),b(-17,0,34,12,8,2,"clay"),
        b(17,2,21,18,17,1,"tea"),b(17,2,24,17,12,2,"wood"),b(17,2,27,16,6,1,"tea"),
        b(17,-14,6,12,1,5,"deep"),b(18,-15,12,16,3,1,"sea"),
        ...[-26,-9].flatMap(x=>[b(x,-18,7,5,1,6,"wood"),b(x,-18,21,4,1,4,"deep")]),
        b(-17,-18,15,17,2,1,"iv"),b(-34,0,23,1,6,5,"steel")]);
      block("north-courtyard",510,387,2.5,[
        b(-27,1,10,6,16,10,"sun"),b(24,0,10,9,17,10,"sun"),b(-3,12,10,21,5,10,"iv"),
        b(-27,1,21,8,18,1,"clay"),b(24,0,21,11,18,1,"tea"),b(-2,12,21,19,6,1,"clay"),
        b(-4,-15,10,21,2,2,"moss"),b(-19,-15,4,1,2,5,"wood"),b(11,-15,4,1,2,5,"wood"),
        rod(-5,0,0,-3,2,18,2,"tea"),oval(-4,1,19,12,9,9,"moss"),oval(-7,1,26,8,7,5,"lime")]);
      block("north-corner",745,449,2.51,[
        b(0,0,14,34,17,14,"iv"),b(0,0,29,35,18,1,"tan"),b(0,0,31,31,14,1,"iv"),b(-18,0,36,11,12,4,"sea"),b(-18,0,41,13,13,1,"foam"),b(14,0,33,9,8,2,"steel"),b(0,-17,14,34,2,2,"tan"),b(0,-17,7,30,1,5,"steel"),
        b(0,-19,12,35,4,1,"clay"),...[-25,-10,5,20].map(x=>b(x,-17,22,5,1,4,"wood")),
        b(-34,0,14,1,11,10,"steel"),b(-35,0,12,1,17,1,"tan")]);
      block("north-tailor",927,420,2.5,[
        b(-5,3,9,28,12,9,"tan"),b(-19,-2,13,14,16,13,"iv"),
        b(-18,-2,27,16,17,1,"clay"),b(-18,-1,30,15,10,2,"tea"),
        b(-18,-18,17,8,1,4,"steel"),b(-18,-18,7,5,1,6,"deep"),
        b(9,-10,8,14,1,7,"wood"),b(9,-13,16,15,6,1,"sun"),
        b(10,3,19,15,13,1,"clay"),b(28,-2,3,5,14,3,"ash"),oval(27,-4,10,7,9,7,"moss")]);
      block("south-batik",115,-298,2.66,[
        b(0,0,11,34,18,11,"ice"),b(0,0,22,35,19,1,"iv"),b(0,0,25,33,15,2,"steel"),b(-22,0,29,11,14,2,"slate"),b(-22,0,33,6,12,2,"steel"),b(0,18,6,32,1,5,"deep"),b(-12,19,12,23,4,1,"sea"),
        b(22,19,12,12,4,1,"sun"),...[-26,-12,2,17,30].map(x=>b(x,18,17,3,1,3,"wood"))]);
      block("south-tea",345,-299,2.55,[
        b(0,-2,13,33,15,13,"iv"),b(0,-2,27,34,16,1,"wood"),b(0,-2,30,33,9,2,"clay"),
        b(0,14,7,29,1,6,"deep"),b(-11,17,17,19,4,4,"sea"),b(-11,17,22,20,5,1,"iv"),
        b(-11,17,12,21,6,1,"moss"),b(-29,20,6,1,1,6,"iv"),b(6,20,6,1,1,6,"iv"),
        b(19,15,18,6,2,4,"steel"),oval(19,15,22,6,2,5,"steel"),
        b(18,14,29,10,2,4,"tan"),oval(18,14,33,8,2,4,"iv")]);
      block("south-spices",526,-302,2.55,[
        b(-21,0,10,13,19,10,"clay"),b(13,0,13,21,19,13,"sun"),b(-21,0,21,14,20,1,"iv"),
        b(-21,0,24,13,13,2,"wood"),b(13,0,27,22,20,1,"iv"),b(13,0,30,21,15,2,"clay"),
        b(13,0,34,21,8,2,"tea"),b(0,19,6,33,1,5,"wood"),b(-21,19,12,14,4,1,"gold"),
        b(13,19,12,22,4,1,"red"),b(12,19,19,15,1,4,"deep"),b(12,20,19,1,1,4,"iv")]);
      block("south-cafe",757,-293,2.56,[
        b(17,-3,11,16,11,11,"tea"),b(17,-3,23,18,13,1,"iv"),
        b(17,9,9,12,1,8,"deep"),b(17,13,18,17,6,1,"clay"),
        b(-15,-9,5,16,6,5,"tan"),b(-15,-4,11,17,1,1,"wood"),
        rod(-17,10,0,-17,10,14,1,"wood"),taper(-17,10,14,6,13,2,.87,"red"),
        oval(-17,10,6,7,6,1,"iv"),b(-27,10,3,3,4,3,"wood"),b(-7,10,3,3,4,3,"wood")]);
      block("south-textiles",937,-298,2.54,[
        b(0,0,13,34,18,13,"foam"),b(0,0,27,35,19,1,"iv"),b(0,0,30,33,16,2,"moss"),b(0,0,34,27,9,2,"sea"),b(0,0,37,19,4,1,"moss"),b(0,18,6,32,1,5,"deep"),
        b(0,20,12,35,4,1,"sea"),...[-28,-8,13,28].map(x=>b(x,18,19,5,1,4,"steel"))]);
      block("mosque-fence",39,535,1.9,[b(0,0,3,34,5,3,"iv"),b(0,0,13,34,1,1,"ink"),
        ...Array.from({length:14},(_,i)=>b(-33+i*5,0,9,1,1,5,"deep")),oval(-11,13,16,18,14,14,"moss")]);
      block("back-garden",416,561,2.05,[rod(-18,0,0,-13,0,20,2,"wood"),rod(15,4,0,15,5,25,2,"tea"),
        oval(-15,0,25,18,19,14,"moss"),oval(13,6,32,20,21,15,"lime"),oval(9,13,18,18,12,10,"moss")]);
      block("arab-court",435,-510,1.88,[oval(-16,0,10,17,19,10,"moss"),oval(16,-2,12,18,15,11,"lime"),
        rod(1,0,0,0,0,28,2,"wood"),oval(0,1,28,21,19,13,"moss")]);

      model("rear-courtyard-trees", [
        rod(-18, -14, 0, -12, -10, 28, 3.2, "wood"), rod(6, 7, 0, 10, 3, 34, 3.7, "tea"), rod(24, -3, 0, 19, -6, 26, 3, "wood"),
        oval(-15, -11, 34, 23, 20, 14, "moss"), oval(9, 2, 42, 28, 24, 16, "lime"), oval(21, -6, 31, 20, 18, 12, "moss"),
        box(-7, 26, 4, 28, 9, 4, "ash", 3), oval(-7, 26, 8, 22, 6, 3, "deep"), box(-7, 26, 11, 8, 3, 3, "sun")
      ]);
      scene.place("rear-courtyard-trees", 1110, 396, 1.23, heading + 23);

      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "sultan-mosque", x + 44 * sine * scale, y - 44 * cosine * art.camera.pitch * scale, scale * fortScale);
        }
      };
    }
  });
})();
