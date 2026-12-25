"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.68;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 南門の敷居を原点に置く。正面は +y、砦は x±35、y=-35..0、z=0..59 に収める。
  function alZubarahFort() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material, round = 0) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material, round
    ));

    // 中庭を囲む壁は隅塔より一段低くし、南門の奥に暗い通路を残す。
    for(const side of [-1,1]) {
      const x=side*17;
      parts.push(box(x,-8,8,10,3,8,"tan"),box(x,-8,17,10,3,1,"tea"));
      parts.push(box(side*27,-18,8,3,11,8,"tan"));
      parts.push(box(side*27,-18,17,3,11,1,"tea"));
      for(const d of [12,18]) {
        parts.push(box(side*d,-5,10,.8,.7,2,"deep"));
        parts.push(taper(side*d,-8,18,4,2.1,.4,.9,"tan"));
      }
    }
    block(-27,27,-31,-25,0,16,"tan");
    block(-27,27,-31,-25,16,18,"tea");
    for(let x=-18;x<=18;x+=6) parts.push(taper(x,-28,18,4,2,.5,1,"tan"));
    block(-8,8,-15,-8,0,14,"deep");
    block(-10,10,-15,-3,14,18,"wood");
    block(-10,10,-16,-3,18,21,"tan");
    for(const s of [-1,1]) parts.push(box(s*8,-6,7,1.5,3,7,"tea"));

    // 三座の丸塔と南東の角塔。胸壁の上端は尖らせ、下の壁面に縦の狭間を切る。
    for(const [x,y] of [[-27,-8],[-27,-27],[27,-27]]){
      parts.push(taper(x,y,0,28,8,7,1,"tan"),taper(x,y,26,2,7.6,7.6,1,"tea"));
      for(let i=0;i<7;i++){
        const t=2*i*Math.PI/7, c=Math.cos(t),s=Math.sin(t);
        parts.push(taper(x+5.6*c,y+5.6*s,28,5,2,.45,1,"tan"));
        parts.push(box(x+6.9*c,y+6.9*s,20,1,1,2.2,"deep"));
      }
    }
    block(20,35,-15,0,0,31,"tan");
    block(20,35,-15,0,30,32,"tea");
    for(const x of [22,27.5,33]) {
      for(const y of [-13,-2]) parts.push(taper(x,y,32,5,2,.5,1,"tan"));
      parts.push(box(x,-.5,23,.9,.5,2.5,"deep"));
    }
    for(const x of [22,33]) parts.push(taper(x,-7.5,32,5,2,.5,1,"tan"));
    return parts;
  }

  function serviceBuilding() {
    return [
      box(0, 0, 8, 28, 17, 8, "ash"), box(0, 0, 17, 30, 19, 2, "tea"),
      box(0, 0, 20, 26, 15, 1.4, "tan"), box(0, 17.2, 8, 7, 1, 8, "deep"),
      box(-17, 17.2, 11, 5, 1.2, 4, "slate"), box(17, 17.2, 11, 5, 1.2, 4, "slate"),
      box(0,22,17,28,7,1,"iv"), box(-26,27,8,1,1,8,"wood"),box(26,27,8,1,1,8,"wood"),
      box(-30, 0, 10, 2.3, 15, 10, "tea"), box(30, 0, 10, 2.3, 15, 10, "tea"),
    ];
  }

  function ruinWall() {
    return [
      box(0, 0, 3.5, 31, 4.5, 3.5, "tea", 1), box(0, 0, 7.4, 30, 4.1, 1.1, "tan", 1),
      box(-18, 0, 10, 5, 4.2, 2.2, "ash", .7), box(13, 0, 9, 7, 4.2, 2, "clay", .7),
    ];
  }

  function foundation() {
    return [
      oval(-8, -2, 2.2, 13, 8, 2.2, "tea"), oval(6, 3, 3.2, 13, 9, 3.2, "tan"),
      box(3, -3, 5.2, 12, 7, 2.1, "ash", 1),
    ];
  }

  function boardwalk() {
    const parts = [box(0,0,2,31,11,2,"wood")];
    for (let x=-27;x<=27;x+=9) parts.push(box(x,0,4.2,3,9,1,"tan"));
    for(const side of [-1,1]) parts.push(box(0,side*10,5,31,1,1.5,"wood"));
    return parts;
  }

  function car(color) {
    const parts=[box(0,0,5,10,21,4,color,2), box(0,-2,10,9,13,4,"deep",2),
      box(0,-2,14,9,8,1.5,color,1)];
    for(const s of [-1,1]){
      for(const end of [-1,1]) parts.push(oval(s*9,end*13,3,2,4,3,"ink"));
      parts.push(box(s*6,20,6,2,1,1,"iv"));
    }
    return parts;
  }

  function shrub() {
    return [
      oval(-5, -2, 3.1, 8, 5.5, 3.1, "moss"), oval(4, 2, 4.2, 8.5, 6.2, 4.2, "lime"),
      oval(1, 5, 5.1, 5.5, 4.5, 3.6, "moss"),
    ];
  }

  function gravelCluster() {
    return [
      oval(-9, -3, 2.6, 10, 8, 2.6, "slate"), oval(4, 3, 3.6, 9, 7, 3.6, "tea"),
      oval(10, -2, 4.8, 6, 5, 4.8, "ash"),
    ];
  }

  function wayfindingSign() {
    return [
      box(0, 0, 1.5, 3.5, 3.5, 1.5, "ash", 1), box(0, 0, 9, 1.1, 1.1, 8, "wood"),
      box(0, 0, 18, 8, 1.3, 5.8, "tea", .8), box(0, -1.4, 18, 6.5, .35, 3.8, "iv", .5),
    ];
  }

  // 砦前の締まった砂、東側の道路と駐車場、西北の発掘区画を、低差を抑えて連続させる。
  function zubarahTerrain() {
    const colors = {
      sand: "#d9bd86", pale: "#ead29c", compact: "#c8a978", dust: "#dfc38d",
      limestone: "#b6aa8d", gravel: "#aa9470", salt: "#e7d4a6", road: "#938f80",
      roadEdge: "#78766d", parking: "#b7ad94", line: "#eee5cf", path: "#c7a47a",
      ruin: "#a77f5b", rubble: "#916b4f",
      wall: "#81664d",
    };
    const walkableMaterials=new Set(["sand","pale","compact","dust","salt","gravel","limestone","path"]);
    const {noise,hash}=createFieldTerrainGrid();
    const repeat=(t,span)=>Math.abs(t-span*Math.round(t/span));
    const parking={start:640,count:10,width:40,rows:[-268,-408]};
    const eastRoad=v=>880+Math.max(0,-v-468)*.19;
    const walk=[[-540,296],[-14,301],[210,352],[465,324],[665,293],[736,234]];
    const courts=[[95,549,174,94],[447,606,102,141],[905,559,148,84]];
    function sample(u,v) {
      const grain=noise(u/30,v/25), broad=noise(u/144,v/114);
      const wind=noise((u+.37*v)/131,(v-.29*u)/21);
      const speck=hash(Math.floor(u/8),Math.floor(v/8));
      if(v<-220) {
        if (u>408 && u<640 && v>=-389 && v<=-270) return {z:0,material:"path"};
        const dx=u-parking.start;
        const lane=Math.abs(u-eastRoad(v));
        if(dx>=0 && dx<=parking.width*parking.count && v>=-456){
          const row=Math.min(...parking.rows.map(center=>Math.abs(v-center)));
          const line=row<=32 && (repeat(dx,parking.width)<=2 || row===32);
          return {z:0,material:line?"line":row<=32?"parking":v<-442 && lane>43?"roadEdge":"road"};
        }
        if(v<-445 && v>=-650 && lane<48)
          return {z:0,material:lane>41?"roadEdge":lane<3 && repeat(v,56)<14?"line":"road"};
        if(Math.abs(v+666)<53) return {z:0,material:"road"};
      }
      let distance=Infinity;
      for(let i=1;i<walk.length;i++){
        const [a,b]=walk[i-1],[c,d]=walk[i];
        const t=clamp((u-a)/(c-a),0,1);
        distance=Math.min(distance,Math.hypot(u-a-t*(c-a),v-b-t*(d-b)));
      }
      if(distance<18) return {z:0,material:"path"};
      const track=Math.abs(v-(43*Math.sin((u-76)/182)+.07*(u-76)));
      const branch=Math.abs(u-(785-.22*v));
      if((track<39+grain*23 && u>35 && u<872) || (branch<24 && v>=-220 && v<245) ||
        (Math.abs(u-465-v*.24)<22 && v<=28 && v>-350))
        return {z:0,material:wind>.74?"dust":grain>.15?"pale":"sand"};
      if (v>380) for(const [x,y,w,h] of courts){
        const edge=Math.max(Math.abs(u-x)-w,Math.abs(v-y)-h);
        if(edge<15) return {z:8,material:edge>-8?"ruin":grain>.6?"compact":speck>.89?"rubble":"gravel"};
        if(edge<36) return {z:4,material:"gravel"};
      }
      const far=Math.max(Math.abs(v)-225,-u-5,u-1015);
      const rise=smooth(0,155,far)*smooth(22,70,distance)*Math.max(0,42*broad+21*grain-19);
      const z=4*Math.floor(rise/4);
      const patio=Math.hypot((u-90)*.51,v);
      const salt=noise((u+v*.27)/140,v/73);
      const material=patio<125+grain*97 ? wind>.69?"dust":"compact" :
        z>=12?"limestone":speck<.035?"gravel":salt>.68 && wind>.32?"salt":
        grain+broad*.41>.92?"pale":wind<.32?"compact":wind>.7?"sand":"dust";
      return {z,material};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.sand, floorColor: colors.sand, colors, walkableMaterials, sample, parking, walk, courts, features: [],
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
        let highest = origin;
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, u = 500 + (row - half) * cell, v = (half - column) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = ["compact", "pale", "dust", "road", "roadEdge", "parking", "line", "path", "ruin", "rubble"].includes(material);
          sides[index] = palette[paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _column, index, layer) => sides[index] + (layer % 4 === 0 ? 1 : 0));
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = zubarahTerrain(), fort = alZubarahFort();
  registerRegionalField({
    country: "asia", id: 13, key: "qatar", place: "カタール",
    name: "アル・ズバラ、砦の南門と考古遺跡",
    site: "カタール北西部、アル・ズバラ砦の南門前と北西の発掘遺構へ続く散策路",
    landmark: "奥まった南門、三つの丸塔、南東の角塔と胸壁",
    description: "アル・ズバラ砦の南門から砂の前庭へ出ると、駐車場の先で道が東に折れる。西側には低木と礫の間を縫う木道があり、石灰岩の地表に低い壁の跡が残る。発掘地までの距離を縮め、駐車場と案内所を前庭の東寄りに移している。",
    sources: [
      ["Explorest｜駐車場から砦へ向かう道と南東の塔", "https://www.explorest.com/places/qatar/al-zubara/al-zubarah-fort"],
      ["Qatar Museums｜アル・ズバラ考古遺跡（砦、遊歩道、来訪者施設、海岸までの距離）", "https://qm.org.qa/en/visit/heritage-sites/al-zubarah/"],
      ["UNESCO｜アル・ズバラ砦の実測資料（南側入口、覆い通路、角塔、厚い壁と中庭）", "https://whc.unesco.org/document/169046#page=219"],
      ["UNESCO｜アル・ズバラ考古遺跡の登録範囲図", "https://whc.unesco.org/en/list/1402/maps/"],
      ["Qatar Museums｜砦、町の遺構、ムライル、サブハを読む空撮インタラクティブ", "https://qm.org.qa/en/stories/all-stories/al-zubarah-interactive/"],
      ["Qatar Tourism｜アル・ズバラ砦と考古遺跡の現地案内・写真", "https://visitqatar.com/intl-en/things-to-do/art-culture/heritage-sites/al-zubarah-archaeological-site"],
      ["Esri World Imagery｜北を上にした砦南側の駐車場、東の道路、外周の地表と低木", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/55736/84121"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("al-zubarah-fort", fort);
      model("al-zubarah-service", serviceBuilding());
      model("al-zubarah-ruin-wall", ruinWall());
      model("al-zubarah-foundation", foundation());
      model("al-zubarah-boardwalk", boardwalk(), heading, true);
      for(const color of ["iv","tea","slate"]) model("al-zubarah-car-"+color,car(color));
      model("al-zubarah-shrub", shrub());
      model("al-zubarah-gravel", gravelCluster());
      model("al-zubarah-sign", wayfindingSign());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      const clearLane = (u, v, margin = 0) => {
        const start = 76, spread = 106, narrow = 894, end = 925, outer = 185;
        let half = 0;
        if (u > start && u < spread) half = (u - start) / (spread - start) * outer;
        else if (u >= spread && u <= narrow) half = outer;
        else if (u > narrow && u < end) half = (end - u) / (end - narrow) * outer;
        return Math.abs(v) < half + margin && u > start - margin && u < end + margin;
      };
      let seed = 13013;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

      // 写真で見える南の駐車場から東の幹線へ曲がる舗装を、レーン外の低い縁石で追う。
      function strip(name, points, size, width) {
        for (let index = 1; index < points.length; index++) {
          const [u0, v0] = points[index - 1], [u1, v1] = points[index];
          const du = u1 - u0, dv = v1 - v0, length = Math.hypot(du, dv);
          const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
          const count = Math.max(1, Math.ceil(length / (52 * size)));
          for (let part = 0; part < count; part++) {
            const t = (part + .5) / count;
            place(name, u0 + du * t, v0 + dv * t, size, angle, (length / count + 2) / width);
          }
        }
      }
      const {parking,walk,courts}=terrain;
      for (const [row,bay,color] of [[0,2,"iv"],[0,3,"slate"],[0,7,"tea"],[1,1,"slate"],[1,5,"iv"],[1,8,"iv"]]) {
        const u=parking.start+(bay+.5)*parking.width;
        place("al-zubarah-car-"+color,u,parking.rows[row],1.07,along+180*row);
      }
      place("al-zubarah-service",487,-343,1.45,along);
      place("al-zubarah-service",567,-351,1.03,along);
      place("al-zubarah-sign",580,-249,1.23,along+180);
      place("al-zubarah-sign",815,-503,1.16,heading);
      strip("al-zubarah-boardwalk",walk,1.26,62*1.26);
      for(const [i,[x,y,w,h]] of courts.entries()) {
        const a=x-w,b=x+w,c=y-h,d=y+h;
        strip("al-zubarah-ruin-wall",[[x-42,c],[a,c],[a,d],[b,d],[b,c],[x+28,c]],1.12,62*1.12);
        if (i===0) strip("al-zubarah-ruin-wall",[[a,y],[x,y],[x,d]],.9,62*.9);
        else if (i===1) strip("al-zubarah-ruin-wall",[[a,y+30],[b,y+30],[b,y-50],[x,y-50]],1,62);
        else strip("al-zubarah-ruin-wall",[[x-67,c],[x-67,d]],.96,62*.96);
        for (const [u,v] of [[a,c],[x-40,c],[x,y],[b,d]]) place("al-zubarah-foundation",u,v,.85,heading);
      }

      const loose=(u,v)=>["sand","dust","compact","limestone","gravel","salt","pale"].includes(terrain.sample(u,v).material) && !(v< -198 && u>610 && u<1070);
      function cluster(cx, cy, rx, ry, count, modelName) {
        for (let index = 0; index < count; index++) {
          const angle = random() * Math.PI * 2, radius = Math.sqrt(random());
          const u = cx + Math.cos(angle) * rx * radius, v = cy + Math.sin(angle) * ry * radius;
          if (clearLane(u,v,67) || !loose(u,v)) continue;
          place(modelName, u, v, .66 + random() * .49, heading + random() * 360);
        }
      }
      for (const patch of [
        [264,-361,121,67,23,"al-zubarah-shrub"], [388,-492,135,93,27,"al-zubarah-gravel"],
        [521,-478,76,48,13,"al-zubarah-shrub"],[72,-334,145,60,18,"al-zubarah-gravel"],
        [1178,-285,100,84,17,"al-zubarah-shrub"],[1115,-82,58,95,17,"al-zubarah-gravel"],
        [627,658,125,102,23,"al-zubarah-shrub"], [809,791,196,92,39,"al-zubarah-gravel"],
        [-335, -154, 124, 86, 26, "al-zubarah-gravel"], [-264, 184, 118, 82, 27, "al-zubarah-shrub"],
        [-90, 538, 205, 78, 39, "al-zubarah-gravel"], [188, 507, 176, 74, 36, "al-zubarah-shrub"],
        [471, 446, 153, 83, 32, "al-zubarah-gravel"], [706, 379, 137, 71, 29, "al-zubarah-shrub"],
        [782, -430, 146, 78, 30, "al-zubarah-gravel"], [1046, -299, 126, 92, 26, "al-zubarah-shrub"],
        [1051, 276, 138, 104, 31, "al-zubarah-gravel"], [934, 495, 131, 90, 27, "al-zubarah-shrub"],
      ]) cluster(...patch);
      for (let index = 0; index < 84; index++) {
        const u = -380 + random() * 1650, v = random() < .52 ? 500 + random() * 164 : -510 - random() * 132;
        if (clearLane(u,v,102) || !loose(u,v)) continue;
        place(index % 3 ? "al-zubarah-gravel" : "al-zubarah-shrub", u, v, .68 + random() * .35, heading + index * 29);
      }

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "al-zubarah-fort", x, y, scale * fortScale); },
      };
    },
  });
})();
