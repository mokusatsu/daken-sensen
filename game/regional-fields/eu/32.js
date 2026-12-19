"use strict";

(() => {
  const sill = 76;
  const materialSlots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
    "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
  const palettes = new WeakMap();

  function modelPaint(parts, palette) {
    if (!palettes.has(palette)) {
      const entries = Object.entries(palette);
      const slots = new Map(entries.map(([name], index) => [name, materialSlots[index]]));
      const pixelColors = [0];
      for (const [, ramp] of entries) {
        const shades = typeof ramp === "string" ? [.75, 1, 1.14].map(shade => [ramp, shade]) :
          ramp.map(color => [color, 1]);
        for (const [color, shade] of shades) {
          const rgb = Number.parseInt(color.replace("#", ""), 16);
          const tone = c => Math.min(255, Math.round(c * shade));
          pixelColors.push((0xff000000 | tone(rgb & 255) << 16 | tone((rgb >>> 8) & 255) << 8 | tone(rgb >>> 16)) >>> 0);
        }
      }
      palettes.set(palette, {slots, pixelColors});
    }
    const {slots, pixelColors} = palettes.get(palette);
    return {parts: parts.map(part => part.replace(/\S+$/, name => name === "void" ? name : slots.get(name))), pixelColors};
  }

  // u は玄関から外へ出る方向、v は正面に向かって左。模型の +y と -x に対応する。
  function sections(unit, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(op, values, color) {
      parts.push([op, ...values.map(number => Number(number.toFixed(3))), color].join(" "));
    }
    function box(u0, v0, u1, v1, low, high, color, bevel = 0) {
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (low + high) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (high - low) / (2 * unit), bevel / unit], color);
    }
    function oval(u, v, z, ru, rv, rz, color) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], color);
    }
    function rod(a, b, radius, color) {
      add("l", [...point(...a), ...point(...b), radius / unit], color);
    }
    function cylinder(u, v, base, height, radius, color) {
      add("t", [...point(u,v,base),height/unit,radius/unit,radius/unit,1], color);
    }
    function roof(u0, v0, u1, v1, eave, peak, taperU, taperV, lower, upper = lower) {
      const count = Math.ceil((peak - eave) / unit);
      for (let layer = 0; layer < count; layer++) {
        const t = layer / count;
        const z = eave + (peak - eave) * t;
        box(u0 + t * taperU, v0 + t * taperV, u1 - t * taperU, v1 - t * taperV,
          z, z + unit * 1.3, layer % 4 === 0 ? upper : lower);
      }
    }
    return {parts, box, oval, rod, cylinder, roof};
  }

  function parishChurch() {
    const unit = 1.74, u = -15, v = -9;
    const section = sections(unit, u, v);
    const {parts, box, oval, rod, roof} = section;
    const palette = {
      stone: ["#71747a", "#939498", "#b4b5b1"],
      ashlar: ["#838786", "#a8aaa3", "#c0c2b7"],
      mortar: ["#555c64", "#737982", "#9b9d9b"],
      base: ["#646970", "#81878b", "#a7a8a1"],
      slate: ["#3e4754", "#4a5360", "#596170"],
      courses: ["#475261", "#515c6a", "#5c6571"],
      verge: ["#353e49", "#424c57", "#515b65"],
      glass: ["#34434c", "#586e78", "#84979c"],
      deep: ["#232731", "#2d323c", "#373e48"],
      iron: ["#353c42", "#515b5d", "#717d79"],
      trim: ["#8a877b", "#b8b6a5", "#d5ccaf"],
      copper: ["#4b5359", "#566268", "#62707a"],
      gold: ["#9f7342", "#c69b5e", "#e9c87c"],
      red: ["#5b3338", "#824547", "#a96b59"],
      leftPanel: ["#476062", "#647f79", "#7e9383"],
      rightPanel: ["#664442", "#8b5b4f", "#a67766"],
    };

    function arch(u0, u1, center, radius, bottom, shoulder, rise, color) {
      box(u0, center - radius, u1, center + radius, bottom, shoulder, color);
      const count = Math.ceil(rise / unit);
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const r = radius * Math.sqrt(1 - t * t);
        const z = shoulder + rise * t;
        box(u0, center - r, u1, center + r, z - .1, z + unit * 1.1, color);
      }
    }

    function gable(u0, u1, half, eave, peak) {
      roof(u0 - 1.8, -half - 2.1, u1 + 1.8, half + 2.1, eave, peak, 0, half + 2.1, "slate", "courses");
      for (let z = eave; z < peak; z += unit) {
        const w = half * (peak - z) / (peak - eave);
        box(u1 - 2.9, -w, u1 + .5, w, z - .2, z + unit, "stone");
      }
      for (const sign of [-1, 1]) {
        rod([u1 + .7, sign * (half + 2), eave], [u1 + .7, 0, peak], 1.35, "verge");
      }
    }

    // 身廊、低い半円の後陣、奥に下がる西の時計塔。
    box(-81,-31,48,31,0,26.7,"stone");
    box(-84,-32.5,47,32.5,0,3.2,"base");
    box(-102,-19,-71,19,0,18,"stone");
    oval(-96,0,8,12.5,18.8,13.3,"stone");
    oval(-95,0,17.5,13.7,20,5.9,"courses");
    roof(-100,-21,-64,21,18.6,28.8,12,21,"slate","courses");
    gable(-81,48,31,26.7,46.4);

    const towerU = -14, towerV = -46, clockZ = 33;
    box(-29,-59,1,-33,0,37.8,"stone");
    box(-30,-60,2,-32,36.6,39.2,"ashlar");
    box(-29,-59,1,-33,38.9,42.1,"stone");
    for (const z of [9,15,21,27]) {
      box(-28,-33,-1,-31.4,z,z+1.4,"mortar");
      box(1,-58,2.5,-34,z,z+1.4,"mortar");
    }
    for (const at of [-54,-46,-38]) {
      box(1.0,at-1.49,3.1,at+1.49,38.95,42.4,"deep");
    }
    oval(1.45,towerV,clockZ,1.27,6.9,6.9,"gold");
    oval(2.45,towerV,clockZ,1.36,5.05,5.05,"red");
    rod([3.8,towerV,clockZ],[3.8,towerV+.8,36.6],1.04,"gold");
    rod([3.8,towerV,clockZ],[3.8,towerV-3.2,31.4],.91,"gold");
    box(-31,-61,3,-31,41.4,43.1,"verge");
    roof(-31,-61,3,-31,42.3,47.2,7.2,5.4,"copper","courses");
    roof(-24,-56,-4,-36,46.8,73.2,9.67,9.67,"slate","slate");
    rod([towerU,towerV,71.7],[towerU,towerV,75.2],.92,"iron");
    rod([towerU,towerV-1.9,74.1],[towerU,towerV+1.9,74.1],.85,"iron");

    // 東側の窓と前廊。側廊の柱は正面出撃口の横へ張り出さない。
    for (const at of [-72,-51,-31,-11,8,27]) {
      box(at-3.0,30.3,at+3,32.7,12.0,21.6,"ashlar");
      box(at-2.1,31.5,at+2.2,33.4,13,19.7,"deep");
      oval(at,32.45,19.5,2.2,1.2,2.7,"glass");
    }
    for (const z of [6,13,20,26]) {
      const row = Math.floor(z / 5);
      for (let at = -76 + row % 2 * 6; at < 38; at += 13) {
        box(at,31,at+5,32.2,z,z+1.4,row % 2 ? "mortar" : "ashlar");
      }
    }
    for (const at of [-16,-2,12,26,39]) {
      box(at-1.5,43,at+1.2,46,0,8.8,"base");
      box(at-2.2,42.7,at+1.8,46.2,7.5,9.6,"ashlar");
    }
    for (let i = 0; i < 6; i++) {
      box(-20,33+i*2.45,41,36.5+i*2.45,13.7-i*.88,15.5-i*.88,i%2 ? "courses" : "slate");
    }
    box(-20,43.8,42,47.5,8.0,9.5,"verge");

    // 正面の二重の切妻と、三龕に納まるモザイク。
    box(38,-27,71,27,0,26.7,"stone");
    gable(38,71,27,26.2,44);
    for (const z of [6,12,19,29,35]) {
      for (const [a,b] of [[-26,-19],[15,24]]) {
        box(70.8,a,72.4,b,z,z+1.2,"mortar");
      }
    }
    arch(70.6,73.2,0,15.1,23,29.1,6.8,"ashlar");
    arch(73,76,0,13.3,24.3,29.25,5.8,"glass");
    for (const c of [-6.5,0,6.5]) {
      box(75.2,c-.68,76.5,c+.68,24.1,32.5,"mortar");
    }
    box(73.1,-13.15,75.65,13.15,23.2,24.4,"trim");
    for (const c of [-6.1,0,6.1]) {
      box(70.9,c-.76,72.9,c+.76,37.1,40.8,"deep");
    }
    for (const [c, panel] of [[-10.4,"leftPanel"],[0,"deep"],[10.4,"rightPanel"]]) {
      arch(71.2,73.3,c,4.68,14.8,18.65,3.0,"base");
      arch(73.75,76.6,c,3.65,15.28,19.1,2.1,panel);
    }
    box(75.2,-1.23,76.7,1.23,18.5,20.35,"gold");

    // 西の小屋根と通り抜け口は敷居から離れた石の翼に納める。
    box(8,-67,61,-37,0,14,"stone");
    roof(6.5,-68,62,-36,13.1,23.4,4,15.6,"slate","courses");
    box(41,-63,57,-48,12,20,"stone");
    roof(39.4,-64.8,58.7,-46.2,19.2,31,9.4,9.15,"slate","courses");
    arch(47,62.25,-53.7,7.4,.1,5.5,4.25,"void");

    const face = 73.1;
    box(65,-21.6,face,21.6,0,12.7,"base");
    for (let level = 0; level < 5; level++) {
      const baseU = 73.8 - level * 1.95, z = 10.6 + level * .98;
      box(baseU-2.6,-22.6,baseU+1.25,22.6,z,z+1.88,level%2 ? "slate" : "courses");
    }
    box(73.1,-22.7,75,22.7,10.2,11.95,"verge");
    arch(71.2,73.7,0,12.2,0,8.35,2.75,"trim");
    arch(65.0,75,0,9.2,0,7.9,2.45,"void");
    arch(67.1,69.1,0,8.72,.25,7.8,2.13,"deep");
    box(68.3,5.6,69.75,7.0,2.5,5.9,"iron");
    for (const [a,b] of [[-20.4,-10],[10,20.4]]) {
      box(70,a,74.4,b,0,1.62,"ashlar");
      box(67,a,72.9,b,1.25,2.8,"trim");
    }
    box(64.2,-8.3,71.35,8.3,0,.95,"trim");
    return {parts, palette, unit, u, v, bounds: {radius: 57, height: 48}};
  }

  function drawChurch(renderer, camera, fort) {
    const radians = camera.heading * Math.PI / 180, du = fort.u - sill;
    const side = -du * Math.sin(radians) - fort.v * Math.cos(radians);
    const depth = du * Math.cos(radians) - fort.v * Math.sin(radians);
    const {parts, pixelColors} = modelPaint(fort.parts, fort.palette);
    const volume = {...renderer.sculpt(parts.join(";"), 1, 1, fort.bounds), pixelColors};
    function sprite(removeBottom = 0) {
      const canvas = document.createElement("canvas");
      renderer.drawStack(canvas, volume, camera.heading, {removeBottom});
      return canvas;
    }
    const intact = sprite();
    return (ctx, x, y, scale) => {
      let canvas = intact;
      if (ctx.fortCut) {
        canvas = sprite(Math.floor(volume.count * ctx.fortCut.progress));
        ctx.fortCut.stamped = true;
      }
      const pixel = fort.unit * scale;
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel),
        Math.round(y + depth * camera.pitch * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function balzersFrames({renderer, model}, props, heading) {
    const models = new Map();
    for (const prop of props) {
      if (models.has(prop.id)) continue;
      const {parts, pixelColors} = modelPaint(prop.parts, prop.palette);
      model(prop.id, parts, prop.angle ?? heading);
      models.set(prop.id, {recipe: parts.join(";"), pixelColors, bounds: prop.bounds, frames: new Map()});
    }
    return (id, angle, projectedSize) => {
      const source = models.get(id);
      const resolution = Math.max(.125, Math.min(1, Math.round(projectedSize / 1.8 * 8) / 8));
      const key = `${angle}/${resolution}`;
      if (!source.frames.has(key)) {
        const volume = renderer.sculpt(source.recipe, resolution, 1, source.bounds);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas, {...volume, pixelColors: source.pixelColors}, angle, {depth: true});
        const pixels = canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        source.frames.set(key,{canvas, depth, pixels, angle, resolution, x: volume.frameHalf, y: volume.floor});
      }
      return source.frames.get(key);
    };
  }

  const greenery = {
    bark: ["#56523f","#6d624a","#88826a"],
    shade: ["#334838","#4c6147","#687b58"],
    leaf: ["#455944","#637d51","#839762"],
    bright: ["#596746","#7f915c","#a3a66b"],
    pine: ["#344947","#48625a","#667f65"],
  };

  function treeModels() {
    const unit = 1.3;
    const linden = sections(unit);
    linden.rod([0,0,0],[.25,-.7,22.8],1.3,"bark");
    for (const [u,v,z,ru,rv,rz,color] of [
      [-1.8,3.2,18.1,7.7,6.5,6.7,"shade"],[-3.7,-3,20.8,6.8,7.2,7.2,"leaf"],
      [2.4,-4.2,20.3,7.2,7.4,6.9,"shade"],[3.6,3.2,22.8,6.2,7.1,7.2,"leaf"],
      [.8,-1.6,26.5,6.2,6.6,6.2,"bright"],[3.6,4,25,4.2,4.6,4.9,"leaf"],
    ]) linden.oval(u,v,z,ru,rv,rz,color);

    const oak = sections(unit);
    oak.rod([0,0,0],[1.6,-1,17.7],1.43,"bark");
    oak.rod([.9,-.6,10.8],[-2.5,-4.6,19],.98,"bark");
    oak.rod([.6,-.02,12.3],[2,6.8,19.5],1.02,"bark");
    for (const [u,v,z,ru,rv,rz,color] of [
      [4,2.7,20,8.4,7.5,6.0,"shade"],[-.6,-5.2,20,7.3,7.6,6.3,"shade"],
      [-4.4,.4,22.3,7.5,7.7,6.0,"leaf"],[1.2,2.4,23.5,6.9,8.4,6.5,"leaf"],
      [1.0,-5.1,24.0,5.5,6.2,5.9,"bright"],[.7,.2,27.2,6.2,6.0,4.3,"leaf"],
    ]) oak.oval(u,v,z,ru,rv,rz,color);

    const spruce = sections(unit);
    spruce.rod([0,0,0],[0,0,26],1.05,"bark");
    for (let layer = 0; layer < 6; layer++) {
      const z = 8.4 + layer * 4.0, radius = 6.3 - layer * .85;
      spruce.roof(-radius,-radius,radius,radius,z,z+8.4,radius*.88,radius*.91,"pine","shade");
    }
    return {
      linden: {id: "avenue-linden", parts: linden.parts, palette: greenery, unit},
      oak: {id: "hillside-oak", parts: oak.parts, palette: greenery, unit},
      spruce: {id: "church-spruce", parts: spruce.parts, palette: greenery, unit},
    };
  }

  const cemeteryPalette = {
    light: ["#9a9b91","#b7b7a8","#d4cfbb"],
    warm: ["#888477","#a8a093","#c0b8a5"],
    dark: ["#747a78","#8c9590","#a9aca2"],
    foundation: ["#7f857b","#a0a497","#b8baab"],
    planting: ["#56664d","#788a65","#95a57d"],
    copper: ["#665746","#928064","#be9e76"],
    roof: ["#525c5f","#697674","#919d8d"],
    glass: ["#4a5256","#636d69","#839287"],
    masonry: ["#737970","#8f978a","#afb1a4"],
  };

  function graveMarkers() {
    const unit = 1.08;
    return [["light",3.7,6.6],["warm",3.35,5.96],["masonry",3.44,7.2]].map(([color,half,height]) => {
      const mark = sections(unit);
      mark.box(-3.4,-half-1.35,3.85,half+1.35,0,1.36,"foundation");
      mark.box(-1.9,-half,1.18,half,1,height,color);
      mark.box(1.05,-half*.69,2.1,half*.69,3.2,height-.86,"dark");
      return {id: `cemetery-stone-${color}`, parts: mark.parts, palette: cemeteryPalette, unit};
    });
  }

  function cemeteryScenery(heading, beds) {
    const gravestones = graveMarkers();
    const placements = [];
    for (const [index,[start,end,v0,v1]] of beds.entries()) {
      for (let v = v0 + 11; v < v1 - 7; v += 25) {
        let column=0;
        for (let u = start + 12; u < end - 8; u += 25, column++) {
          if (column === 3 && index % 3 === 1) continue;
          const style = (column + index + Math.round(v / 25)) % gravestones.length;
          placements.push({...gravestones[style],u,v,angle:heading+4});
        }
      }
    }

    const wall = sections(1.19);
    wall.box(-15,-2.4,15,2.4,0,3.8,"masonry");
    wall.box(-15.4,-2.9,15.4,2.9,3.6,5.0,"foundation");
    for (const u of [-10.7,-2.2,7,12.5]) wall.box(u,2.18,u+2.8,2.72,1.7,2.4,"warm");
    for (const [low, high] of [[49,111],[153,531],[562,648]]) {
      const count = Math.round((high-low)/28);
      for (let i = 0; i < count; i++) {
        const u = low + (i+.5)*(high-low)/count;
        placements.push({id:"cemetery-limestone-wall", parts:wall.parts, palette:cemeteryPalette,
          unit:1.19,u,v:218+u*.019,angle:heading+1.2});
      }
    }

    const memorial = sections(1.14);
    for (let i=0;i<6;i++) {
      const u = -21+i*8, v = 3-i*1.4, z = i*.35;
      memorial.box(u,v-7,u+5.9,v+6,z,z+1.1+(i%2)*.42,i%3 ? "warm":"foundation");
    }
    memorial.box(27,-8,37,3,0,2.8,"foundation");
    memorial.box(29,-6,35,1,2,8.2,"dark");
    memorial.box(32.2,-5.8,36,-.2,5.3,8.0,"copper");
    placements.push({id:"buechel-stone-group", parts:memorial.parts, palette:cemeteryPalette,unit:1.14,u:242,v:-228,angle:heading-4});

    const chapel = sections(1.12);
    chapel.cylinder(0,0,0,11.8,11.2,"masonry");
    chapel.oval(0,0,11.3,11.9,11.9,2.15,"roof");
    chapel.oval(-1,1,12.8,4.8,4.9,1.4,"glass");
    chapel.box(-13,-34,-2,-3,0,7.2,"foundation");
    chapel.box(-14,-34,-1,-2,6.8,8.5,"roof");
    chapel.box(9,-4,12,4,2,8,"glass");
    placements.push({id:"cemetery-chapel", parts:chapel.parts, palette:cemeteryPalette,unit:1.12,u:-63,v:61,angle:heading+3});
    return placements;
  }

  function villageHomes(heading) {
    const variants = [
      {
        id:"plaster-house",unit:1.25,style:"gable",width:43,depth:38,eave:14,peak:26,
        palette:{wall:"#c5b5a0",base:"#8f8e83",roof:"#686268",trim:"#a29380",window:"#53636a",door:"#736656"},
      },
      {
        id:"side-street-stone",unit:1.27,style:"hip",width:48,depth:37,eave:16,peak:23,
        palette:{wall:"#c8c0aa",base:"#a19985",roof:"#866f60",trim:"#b5a88f",window:"#52605f",door:"#795f50"},
      },
      {
        id:"garden-house",unit:1.26,style:"gable",width:36,depth:45,eave:12,peak:23,
        palette:{wall:"#b8aba0",base:"#88877b",roof:"#746260",trim:"#aa9a85",window:"#5a6864",door:"#7a6a54"},
      },
    ];
    const models = variants.map(model => {
      const {unit,width,depth,eave,peak,style} = model;
      const {parts,box,roof} = sections(unit);
      const w = width/2, d = depth/2;
      box(-d,-w,d,w,0,eave,"wall");
      box(-d-1.1,-w-1.1,d+1.15,w+1.1,0,2.6,"base");
      roof(-d-1.4,-w-1.6,d+1.6,w+1.6,eave-.1,peak,style === "hip" ? 8 : 0,w+1.6,"roof","trim");
      if (style === "gable") for (let z=eave;z<peak;z+=unit) {
        const radius=w*(peak-z)/(peak-eave);
        box(d-1.9,-radius,d+.8,radius,z-.12,z+unit,"wall");
      }
      for (const offset of [-.69,-.24,.26,.68]) {
        const v=w*offset;
        box(d-.3,v-2.7,d+1.3,v+2.7,7.9,12.4,"trim");
        box(d+.68,v-1.6,d+1.87,v+1.6,8.7,11.4,"window");
      }
      for (const pos of [-.65,-.05,.55]) {
        const u=pos*d;
        box(u-2.1,w-.3,u+2.1,w+1.28,7.7,11.5,"window");
      }
      box(d-.1,-2.8,d+1.8,2.75,0,6.8,"door");
      box(-d*.42,w*.42,-d*.42+3,w*.42+3,peak-7,peak+.8,"base");
      return {...model,parts};
    });
    return [
      [850,273,0,-8],[899,389,2,7],[1006,444,1,15],
      [1090,107,0,177],[1148,171,2,163],[1201,247,1,165],[1240,326,0,169],
      [1143,-460,0,166],
    ].map(([u,v,i,facing])=>({...models[i],u,v,angle:heading+facing}));
  }

  function parkedCars(heading) {
    const unit = 1.03, section = sections(unit), {parts,box,oval} = section;
    box(-8,-3.5,8,3.5,1.0,3.7,"shell",.75);
    box(-4.2,-3.2,4.0,3.2,3.15,5.62,"window",.6);
    box(-3.65,-3.2,3.5,3.2,5.0,6.0,"shell",.47);
    for (const u of [-4.9,5.05]) for (const v of [-3.45,3.45]) {
      oval(u,v,1.25,1.45,.78,1.44,"tyre");
    }
    for (const [u,color] of [[7.95,"lamp"],[-8.1,"rear"]]) {
      box(u-.45,-3,u+.45,-1.6,2.15,3.1,color);
      box(u-.45,1.6,u+.45,3,2.15,3.1,color);
    }
    return [
      [767,226,"#b1aa94"],[814,226,"#777f7c"],[856,222,"#a39c91"],
    ].map(([u,v,shell],index)=>({id:`church-parking-${index}`,parts,unit,u,v,angle:heading-61,
      palette:{shell,window:"#515e62",tyre:"#454740",lamp:"#d5cbb1",rear:"#82574e"}}));
  }

  function balzersScenery(heading, plots) {
    const forest = treeModels();
    const borderWood = [
      [-247,-45,.55],[-220,-49,.79],[-211,-20,.65],[-192,-35,.85],[-173,-40,.73],
      [-157,-53,.84],[-146,-73,.61],[-145,-97,.69],[-177,-118,.81],[-166,-123,.71],
      [-91,-174,.76],[-38,-188,.84],[-7,-204,.73],[23,-211,.78],[52,-226,.69],
    ];
    const hillWood = [
      [803,-419,.51],[830,-429,.53],[850,-432,.63],[865,-451,.66],[880,-459,.57],[891,-458,.58],
      [852,-552,.7],[926,-551,.76],[881,-638,.8],[838,-657,.77],[803,-674,.63],
      [876,-498,.63],[890,-509,.7],[895,-532,.7],[910,-529,.72],[931,-516,.67],
    ];
    const meadowTrees = [
      [124,450,.58],[140,455,.69],[154,460,.54],[224,490,.71],[242,490,.82],[257,484,.59],
      [290,476,.65],[306,480,.47],[438,453,.65],[455,458,.59],[609,442,.87],[627,452,.65],
      [644,460,.73],[679,441,.86],[696,448,.62],[721,462,.68],[220,740,.45],[234,746,.59],
      [252,755,.7],[270,768,.62],[284,773,.53],[557,725,.62],[577,720,.48],[593,717,.66],
      [616,707,.54],[1044,292,.63],[1066,285,.7],[1077,425,.71],[1153,479,.75],
      [1109,73,.66],[1121,84,.62],[1167,236,.65],[1182,224,.72],[1254,305,.68],[1266,319,.7],
    ];
    const avenue = [
      [163,-241,.78],[178,-247,.55],[207,-244,.90],[313,-250,.77],[332,-254,.55],
      [475,-249,.62],[489,-236,.70],[508,-242,.49],[618,-239,.74],[635,-244,.56],
      [864,-314,.67],[881,-302,.57],[943,-354,.77],
    ];
    const groups = [[borderWood,forest.oak],[hillWood,forest.oak],[meadowTrees,forest.oak],[avenue,forest.linden],
      [[[-93,89,.76],[824,-384,.81],[847,-355,.78]],forest.spruce]];
    const trees = groups.flatMap(([points,model]) => points.map(([u,v,scale],index) =>
      ({...model,u,v,unit:model.unit*scale,angle:heading + 37*(index%7)})));
    return [...cemeteryScenery(heading,plots),...villageHomes(heading),...parkedCars(heading),...trees];
  }

  // 城丘と村道沿いの歴史的建物
  function balzersBuiltProps(ground) {
    const castlePalette = {
      limestone: "#c7bca4", rubble: "#918878", towerStone: "#b8ad98", ashlar: "#a79b84",
      coping: "#d2c5a9", tiles: "#896450", towerTiles: "#694f47", ridge: "#a7795d",
      window: "#55544a", door: "#51463b", timber: "#765c49",
    };
    const villagePalette = {
      lime: "#dedbd2", schoolLime: "#d1cbb6", stone: "#aaa9a0", trim: "#eeebe2",
      slate: "#52515a", schoolSlate: "#69645f", flash: "#827a70", pane: "#59696b",
      shutter: "#626f5f", timber: "#685d4f",
    };

    function sections(u, v, elevation, unit) {
      const parts = [];
      const point = (a, b, z) => [(v - b) / unit, (a - u) / unit, (z - elevation) / unit];
      function box(a, b, c, d, low, high, color) {
        const values = [...point((a + c) / 2, (b + d) / 2, (low + high) / 2),
          (d - b) / (2 * unit), (c - a) / (2 * unit), (high - low) / (2 * unit)];
        parts.push(`b ${values.map(n => Number(n.toFixed(3))).join(" ")} 0 ${color}`);
      }
      function roof(a, b, c, d, eave, peak, tuckU, tuckV, tile, end) {
        const layers = Math.ceil((peak - eave) / unit);
        const step = (peak - eave) / layers;
        for (let i = 0; i < layers; i++) {
          const t = i / layers, z = eave + i * step;
          const left = a + t * tuckU, right = c - t * tuckU;
          const back = b + t * tuckV, front = d - t * tuckV;
          box(left, back, right, front, z, z + step + unit * .3, tile);
          if (end && front - back > unit * 2.9) {
            const rim = unit * 1.12;
            box(left, back + rim, left + rim, front - rim, z, z + step, end);
            box(right - rim, back + rim, right, front - rim, z, z + step, end);
          }
        }
      }
      function panel(axis, edge, center, width, low, high, color, trim = 0) {
        const half = width / 2;
        const depth = unit * 1.36 + trim;
        if (axis === "u-") box(edge - depth, center - half, edge + .7, center + half, low, high, color);
        else if (axis === "v+") box(center - half, edge - .7, center + half, edge + depth, low, high, color);
        else box(edge - .7, center - half, edge + depth, center + half, low, high, color);
      }
      function arch(axis, edge, center, width, low, shoulder, rise, color, trim = 0) {
        panel(axis, edge, center, width, low, shoulder + .2, color, trim);
        for (let dz = 0; dz < rise; dz += unit * .67) {
          const t = (dz + unit * .22) / rise;
          const span = width * Math.sqrt(Math.max(.09, 1 - t * t));
          panel(axis, edge, center, span, shoulder + dz, shoulder + Math.min(rise, dz + unit), color, trim);
        }
      }
      return {parts, box, roof, panel, arch};
    }

    function rootDepth([u0, v0, u1, v1]) {
      let low = Infinity;
      for (const u of [u0, (u0 + u1) / 2, u1]) {
        for (const v of [v0, (v0 + v1) / 2, v1]) low = Math.min(low, ground.elevation(u, v));
      }
      return low - 4;
    }

    function castle() {
      const u = 731, v = -515, unit = 2.23;
      const crown = ground.elevation(716, -540);
      const keep = [673, -561, 741, -512];
      const highTower = [670, -557, 691, -534];
      const frontTower = [742, -538, 763, -514];
      const hall = [709, -515, 746, -500];
      const chapel = [756, -513, 779, -494];
      const outerHouse = [767, -495, 789, -470];
      const gatehouse = [740, -496, 766, -476];
      const walls = [
        [[688, -514], [689, -496], [698, -487], [713, -480], [724, -478]],
        [[742, -480], [752, -478], [767, -471]],
      ];
      const footprints = [keep, highTower, frontTower, hall, chapel, outerHouse, gatehouse];
      const elevation = Math.min(...footprints.map(rootDepth), ...walls.flat().map(([a, b]) => ground.elevation(a, b) - 5));
      const {parts, box, roof, panel, arch} = sections(u, v, elevation, unit);

      box(...keep, rootDepth(keep), crown + 24, "limestone");
      box(672, -562, 742, -511, rootDepth(keep), crown + 1, "rubble");
      roof(671.9, -563, 743, -510, crown + 23, crown + 43, 0, 25.1, "tiles", "limestone");
      box(674, -537.8, 742, -535.2, crown + 42.5, crown + 44.45, "ridge");
      for (const vu of [-552, -541, -523]) {
        arch("u+", 741, vu, 4.7, crown + 8, crown + 12, 2.1, "window");
      }
      for (const at of [694, 706, 718, 730]) {
        panel("v+", -512, at, 4.1, crown + 12.9, crown + 17.4, "window");
        panel("v+", -512, at, 3.2, crown + 4.1, crown + 7.7, "window");
      }
      panel("u+", 742.8, -536.2, 4.2, crown + 29.5, crown + 34.2, "door");

      for (const [bounds, top, peak] of [[highTower, crown + 29, crown + 43], [frontTower, crown + 30, crown + 43]]) {
        const [a, b, c, d] = bounds;
        box(...bounds, rootDepth(bounds), top, "towerStone");
        box(a - .9, b - .9, c + .9, d + .9, top - 2.7, top + .3, "ashlar");
        roof(a - 1.7, b - 1.7, c + 1.7, d + 1.7, top, peak,
          (c - a) / 2 + .7, (d - b) / 2 + .7, "towerTiles");
        box((a + c) / 2 - 1.45, (b + d) / 2 - 1.45, (a + c) / 2 + 1.45, (b + d) / 2 + 1.45,
          peak - .35, peak + 1.4, "ridge");
        panel("u+", c, (b + d) / 2, 3.7, top - 10.5, top - 4.9, "window");
        panel("v+", d, (a + c) / 2, 4.4, top - 11.4, top - 5.2, "window");
        panel("v+", d, (a + c) / 2, 3.1, top - 23, top - 18.7, "window");
      }
      box(...hall, rootDepth(hall), crown + 13, "limestone");
      roof(708, -516, 747, -499, crown + 12.2, crown + 18.7, 4, 7.7, "tiles");
      for (const at of [715, 727, 739]) panel("v+", -500, at, 3.8, crown + 6.2, crown + 10.9, "window");

      const chapelDatum = ground.elevation(769, -504);
      box(...chapel, rootDepth(chapel), chapelDatum + 13.8, "limestone");
      roof(754.7, -514.1, 780, -492.8, chapelDatum + 13.2, chapelDatum + 24, 0, 9.9, "tiles", "limestone");
      arch("u+", 779.7, -503.4, 4.75, chapelDatum + 4.6, chapelDatum + 10, 2.5, "door");
      for (const at of [761, 773]) arch("v+", -494, at, 4.4, chapelDatum + 6, chapelDatum + 10, 2.4, "window");

      const outerDatum = ground.elevation(776, -482);
      box(...outerHouse, rootDepth(outerHouse), outerDatum + 9.6, "towerStone");
      roof(765.6, -495.8, 790, -468.9, outerDatum + 9.3, outerDatum + 17.4, 9.7, 7.4, "tiles");
      for (const at of [-488, -479, -473]) panel("u+", 789, at, 3.6, outerDatum + 3.6, outerDatum + 8, "window");

      const gateDatum = ground.elevation(750, -484);
      box(...gatehouse, rootDepth(gatehouse), gateDatum + 9.8, "limestone");
      roof(738.9, -497.2, 767.1, -474.8, gateDatum + 9.3, gateDatum + 17.8, 0, 10.4, "towerTiles", "limestone");
      arch("v+", -475.7, 749, 7.15, gateDatum - .5, gateDatum + 5.4, 2.5, "door");
      panel("v+", -475.8, 759, 3.5, gateDatum + 3.9, gateDatum + 8.3, "window");

      // 二つの登り道が合流する前庭で、胸壁を切って通り口を開ける。
      for (const path of walls) {
        for (let i = 1; i < path.length; i++) {
          const [a, b] = path[i - 1], [c, d] = path[i];
          const steps = Math.ceil(Math.hypot(c - a, d - b) / (unit * .83));
          for (let j = 0; j <= steps; j++) {
            const t = j / steps, x = a + (c - a) * t, y = b + (d - b) * t;
            const foot = ground.elevation(x, y);
            box(x - 2.2, y - 2.2, x + 2.2, y + 2.2, Math.max(elevation, foot - 4), foot + 4.3, "ashlar");
            box(x - 2.4, y - 2.4, x + 2.4, y + 2.4, foot + 3.8, foot + 5.8, "coping");
          }
        }
      }
      return {id: "グーテンベルク城と前郭", parts, palette: castlePalette, unit, u, v, elevation};
    }

    function townHall() {
      const u = 1064, v = -267, unit = 2;
      const at = ground.elevation(u, v);
      const elevation = Math.min(at - 2, rootDepth([1028, -301, 1100, -233]));
      const {parts, box, roof, panel, arch} = sections(u, v, elevation, unit);
      box(1028, -302, 1100, -232, elevation, at + 24, "lime");
      box(1027, -303, 1101, -231, elevation, at + 2.6, "stone");
      box(1027, -303, 1101, -231, at + 21.8, at + 24.1, "trim");
      roof(1025.8, -304.2, 1102.2, -229.8, at + 23.8, at + 38.9, 22, 34, "slate");
      for (const pos of [-294, -281, -267, -252, -240]) {
        panel("u-", 1028, pos, 5.6, at + 13.9, at + 21, "pane");
        panel("u+", 1100, pos, 4.9, at + 13.9, at + 20.5, "pane");
      }
      for (const pos of [-283, -267, -251]) {
        arch("u-", 1028, pos, 9.1, at + 2, at + 9.2, 3.3, "stone");
        arch("u-", 1028, pos, 6.8, at + 2.5, at + 9, 2.6, pos === -267 ? "timber" : "pane", .5);
      }
      for (const pos of [1038, 1051, 1064, 1077, 1090]) {
        panel("v+", -232, pos, 5.4, at + 13.1, at + 20.1, "pane");
      }
      for (const pos of [1051, 1064, 1077]) {
        arch("v+", -232, pos, 6.2, at + 3.8, at + 8.8, 2.4, "stone");
        arch("v+", -232, pos, 4.25, at + 4.1, at + 8.4, 2, "pane", .75);
      }
      for (const pos of [-276, -257]) box(1045, pos - 2.8, 1052, pos + 2.8, at + 31.7, at + 33.7, "flash");
      box(1022, -275, 1029, -259, at, at + 1.3, "stone");
      box(1025, -273, 1029, -261, at + .8, at + 2.8, "stone");
      return {id: "バルツァース旧役場", parts, palette: villagePalette, unit, u, v, elevation};
    }

    function school() {
      const u = 897, v = -287, unit = 1.95;
      const at = ground.elevation(u, v);
      const elevation = Math.min(at - 2, rootDepth([866, -313, 928, -261]));
      const {parts, box, roof, panel} = sections(u, v, elevation, unit);
      box(866, -314, 928, -260, elevation, at + 26, "schoolLime");
      box(865.2, -314.8, 928.8, -259.2, elevation, at + 2.3, "stone");
      box(865.2, -314.8, 928.8, -259.2, at + 23.8, at + 26, "trim");
      roof(864, -316, 930, -258, at + 25.7, at + 34.4, 17, 27, "schoolSlate");
      box(888, -305, 894, -300.3, at + 31.3, at + 35.3, "flash");
      box(908, -274, 914, -269.3, at + 31.3, at + 35.3, "flash");
      for (const floor of [4.6, 11.9, 19.2]) {
        for (const pos of [-306, -296, -287, -278, -268]) {
          if (floor < 5 && pos === -287) continue;
          panel("u+", 928, pos, 6.4, at + floor, at + floor + 4.6, "shutter");
          panel("u+", 928, pos, 3.05, at + floor + .15, at + floor + 4.6, "pane", .75);
        }
        for (const pos of [875, 888, 902, 918]) panel("v+", -260, pos, 4.6, at + floor, at + floor + 4.9, "pane");
      }
      panel("u+", 928, -287, 8.4, at + 1.5, at + 9.5, "trim");
      panel("u+", 928, -287, 5.25, at + 2, at + 8.3, "timber", .75);
      box(927, -297, 938, -277, at - .4, at + 1.4, "stone");
      box(927, -295, 935, -279, at + .7, at + 2.3, "stone");
      box(927, -294, 932.2, -280, at + 1.6, at + 3.2, "stone");
      return {id: "バルツァース旧校舎", parts, palette: villagePalette, unit, u, v, elevation};
    }

    return [castle(), townHall(), school()];
  }

  // 城丘の標高と教会前の歩行面
  const balzersGridHeading = Math.atan2(-13.5, 32.3);
  const balzersGridSin = Math.sin(balzersGridHeading), balzersGridCos = Math.cos(balzersGridHeading);

  function balzersHillPoint([e, n]) {
    const de = e - 727.8, dn = n - 787.5;
    const a = de * balzersGridSin + dn * balzersGridCos;
    const b = de * balzersGridCos - dn * balzersGridSin;
    return [716 + 2.05 * (a - 27.5), -540 + 1.55 * (b + 142.2)];
  }

  function balzersTerrain() {
    const cell = 3;
    const colors = {
      grass: "#a4ad81", lawn: "#a8b187", pasture: "#929f74", upperMeadow: "#a2ad7a", lowerMeadow: "#8b9c6e",
      forest: "#7f9266", mountainGrass: "#798b5c", exposedRock: "#9b9882", rockSide: "#85836d",
      vineyard: "#8d9769", vine: "#71834f", vineBank: "#74775a", hillPath: "#cfc5a3", hillEdge: "#82896c",
      road: "#878981", roadEdge: "#a5a08a", court: "#cfc5ae", axis: "#98998a", axisEdge: "#a9a68d",
      sidewalk: "#b9b5a4", cemetery: "#b7b19a", graveLawn: "#939f73", cemeteryPath: "#c8bfa5",
      parking: "#a2a098", allyApron: "#b6b19c", meadowTrack: "#aeb48a",
      yard: "#aab28a", yardEdge: "#969f77",
    };
    const walkableMaterials = ["ground", "grass", "lawn", "pasture", "upperMeadow", "lowerMeadow", "forest", "court",
      "axis", "axisEdge", "road", "roadEdge", "sidewalk", "graveLawn", "cemetery", "cemeteryPath", "parking",
      "allyApron", "meadowTrack"];
    const field = [[54,-191],[947,-191],[947,191],[54,191]];
    const flat = (u, v) => u >= 54 && u <= 947 && Math.abs(v) <= 191;
    const smooth = value => {
      const t = Math.min(1, Math.max(0, value));
      return t * t * (3 - 2 * t);
    };

    // swissALTI3D 2026, LV95 / LN02, projected to field coordinates.
    // Rows start at (198,-1305), spaced 9u. A byte measures 0.25u above the valley datum.
    const sampleU = 198, sampleV = -1305, interval = 9, sampleWidth = 131, sampleHeight = 124;
    const packed = [
      "BwcHBwcHCAgGBwcGBgcHBgcICAcHBwcICAoKCgkIBgYGBggHCAcHBwcHBgYGBgYGBgYGBgYGCAgICAcHCAcGBgYGBgYGBgYGBgYGBgYGCQkJ",
      "CAgKBgUFBgYGBgYGBQYGBgYGBgYGBQUFBQYGBgYGBgYFBgUGBgYGBQUGBQYFBQUFBQUHCAgHCAgICAgGBgcGBwcGBwcIBwcHBwcHCQkHBwcF",
      "BQUGBwcHCAcICAgGBgYGBgYGBgYHBwgICAgHBwcHBwYGBgYGBgYGBgYGBgYGBgYJCQgDBQUFBQUGBgYGBgYGBgYGBgYGBgUFBQUFBQYGBgYG",
      "BQUGBQYGBgUFBQUFBQUFBQUFBQcICAgICAgICAcHBwcHBwYHBwcHBgYGBgYHBwcHBwUFBQYHBwcHCAgICAYFBgYGBgYGBgcHCAgHBwcHBwcH",
      "BgYHBwYGBgYGBggGBgYGBgYFBgYGBgUFBQUGBgYGBgUFBgYGBQUFBQUFBQUFBQYGBgYFBQYGBgYGBgYFBQUFBQUFBQUFBwgICAgICAgHBwcG",
      "BgcHBgcHBgYGBgYGBgcHBwcHBQUFBgcHBwgICAcHBgYFBQYGBgYHBwcHBwcHBwcHBwYGBgYHBwYGBgYGBgYGBgcHCAgICAcGBQUFBQUGBQYF",
      "BQUFBQUFBQUFBQUFBQUFBgYGBgUEBgYGBQUFBgUFBQUFBQUFBQUHBgcHBwcHBwYGBwYGBgYGBgUFBgYGBgYGBwcHBwcFBQYGBwcHBwcHCAcG",
      "BgUGBgYGBgYHBwcHBwcHBwYHBwcHBgcGBgUGBgYGBgYGBwcICAgIBwcFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUGBgYFBQUFBQUF",
      "BQUFBQUFBQcGBgcHBwcHBwYGBQUFBQUFBQUGBgcGBgYHBwcHBwYFBgYHBwcHBwcHBwcGBgYGBgYGBgYGBwYGBgYGBgcICQkIBwcGBgYGBQUG",
      "BgUGCAgICAgHBgUFBQUFBQUFBQUFBQUFBQUFBAUFBQUFBQUFBQYFBAYGBQUFBQUFBQUFBQQEBQUFBwYGBwcHBgYFBgYFBgUGBgUFBQYGBgYG",
      "BgcGBwcGBwcHBwcHBwcHBwcHBwcFBQUFBQUFBgYGBgYGBgYGBwgJCggFBgYGBgYGBgYGBgYGBgYFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUF",
      "BQUFBQUFBQUEBgYFBQUFBQUFBQUFBQQFBQUGBgcHBwYGBgYFBgYGBQUFBQUFBgYGBgYGBgYGBgYGBgYGBwcHBwYGBgYGBgUFBQUFBQUFBQUG",
      "BQYFBgYHBgYFBgYGBgYGBgYGBgYGBgYGBgYFBQUFBQUFBQUFBQUFBQUFBQUGBQUEBQUFBQUFBQUFBAQGBgUFBQUFBQUFBQQEBAQFBQYGBgYG",
      "BgYGBgUFBgUFBgUFBQYGBgUGCQsHBQUFBQUFBQUHBwcHBgYGBgYGBQUFBQUFBQYGBgYGBwcGBgYGBQUFBgYGBgYGBgYGBgYGBgYGBgYFBQUF",
      "BQUFBQUFBQUFBQUFBQUFBQQFBQUFBQUFBQUDBAUGBQUFBQUFBQQEBAQFBQQFBgYFBQUFBQUGBQUFBQUFBQUFBQUFBAUJCgYEBAUFBQUFBgcH",
      "BwcHBwYFBQUFBgkGBAQFBgYGBgYFBgYGBgYFBQUGBgYGBgYFBQUGBgYGBgYGBgUFBQUFBQUFBAUFBQUFBQUFBQUFBAQFBQUFBQUFBAMEBQYF",
      "BQUFBQUFBQQEBAQFBQQGBgUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQQEBQUFBQYGBgcHCAcHBgYGBQUIDAgFBgUGBgYGBwYFBQYGBgUFBgYG",
      "BwYGBQUFBQUFBgYGBgYGBQUFBQQEBAQEBAQEBAQFBQUFBQUFBQUFBQUFBQUEBAQFBgUFBQUFBQUFBQQEBAQEBAYGBgUFBQUFBQUFBAUFBQUF",
      "BAUFBQUFBQUFBQUFBQUFBQYGBgcHBwcGBgUFBgYLBwYGBgUGBwgJCQkHBwYGBQYGBgYGBgYGBgcHBwcHBwYFBgYGBQYFBAQEBAQEBAQEBAQF",
      "BQUFBAQEBQUFBQUFBQUEBAUGBQUFBQUEBAQEBAQEBAQEBgYGBQUGBgUGBQUFBAUFBQUEBAUFBQUFBQUFBQUFBQUFBQYHBwcHBwUFBQUFBQUF",
      "BQUGCAoKCgoKCQgHBgYGBwcHBgMEBQYHBwcHBwcHBwYGBwYGBgUEBAQEBAQEBAQEBAQEBQUFBQQEBQUFBQUFBQUEBQYGBQUFBAQEBAQEBAQE",
      "BAQHBwYFBgYGBgUFBAQFBQUFBQUEBAQEBAQEBQUFBQUFBQYGBgYGBwYFBQUEBQUGBQUFBQYICgoKCgkIBwcGBgUFBgcFBAUGBwcHCAgIBwYH",
      "BwcHBgYGBQQEBAQDAwQEBAQFBAQFBQUFBQUFBQUFBQYGBQQEBgYFBQUFBQUEBAQEBAQEBAgHBwYGBgYFBQUEBAQFBQUFBAQEAwQFBQUFBQUF",
      "BQUFBQYGBgYGBQUFBQUFBQYFBQUFBggKCgkICAcHBgYGBgYGBgYGBgYHCAkKCwsGBgYGBgYGBgQEBAQEBQQEBAQEBAQEBAQEBQUEBQQEBAQE",
      "BAQDAwMFBgUFBQUFBQUFBAQEBAUFCAcHBgYGBgUFBQQEBAUFBQQEBAQEBQUEAwQFBQUFBQUFBQYGBgYFBQUFBQUFBgUFBQUGCAgICAcHBgYG",
      "BgYGBgYHBwcHBwYLDAwMCwcEBQUGBgUEAwQEBAQFBQQEBAMDAwMCAgIDBAQEBAQFBQUEBAQEBAUFBAUFBQUFBQUFBQUFBQUHBwcGBgYFBQUF",
      "BAQEBAUFBAQEBAUFBgYGBgUFBQUFBQUGBgYGBgUFBQUEBQUFBQUFBQYHBwcHBwYGBgYGBgYGBgcHBwcGBQgLCwoJBgYFBgYGBQQEBQQEBAUF",
      "BAQEBAMDBAQEAwMDBAQEBQQFBQUFBQQEBQUEAwQFBQUFBQUFBAUFBQcHBwcHBgUFBQUFBAQEBQUFBQUFBQUFBQUFBQUFBQUFBgYGBgYGBQQF",
      "BQQEBQUFBQUFBQYGBgYGBgYGBgYGBgYGBgYGBwcHBwcHBwcHBgYGBgYGBgYFBAQEBAUFBAQEBAQEBAQEBAMDAwQEBAQEBAQFBAUFBQQDAwQF",
      "BQUEBAQEBAQEBwcIBwgGBgYFBQUFBAQEBAQEBAQEBAQEBAQFBQUGBQUFBQYGBgYGBgYGBgkJCQkJCQkIBQUGBgYGBQUGBgYGBgYGBgYGBwcH",
      "BwcHBwcGBgYGBgYGBgUEBAQEBAQEBAQEBAQEBAQEBAMDAwMEBAQEBAQEBQUFBAMDAwQEBAQEBAQEBAQICAgIBwcGBgYFBQUFBQUFBAQEBAQE",
      "BAQEBAQFBQYFBQUFBgYGBgUHBwcGCQkJCQkHAQAFBQUGBQUFBQUGBgYFBQUFBQYGBwcHBwcGBgYGBgkJCQkJBwUEBAQEBAQEBAQEBAQEBAQE",
      "BAMDAgMDBAQEBAQEBAUEBAQEBAQEBAQEBAQEBAgICAgHBwYGBgYFBQUFBQUEBAMEBAQEBAQEBAQFBQUFBQUFBgYGBgcHBgYJCQcHBwUAAAUF",
      "BQUFBQUGBgYFBgYGBgYGBgYGBgcGBwcHBwcHCgoICgkHBQQEBAQEBAQEBAQEBAQEBAQEBAMDAgMDBAQFBQUFBQUEBAQDAwMEBAQEBAQECAgI",
      "CAcHBwYGBgcHBQUEBQUEBAQEBAQDBAQEBAUFBAUFBQUGBgYGBgYGBgYGBgYGAwMDBAUFBQUFBQUGBgUGBwYGBgYGBgYGBwgIBwgICAcHBwQD",
      "BAMEAwQEBAQEBAQEBQUFBQUFBQUFBAQDAwIDBAQEBAQFBQQEBAQDAwMDBAQEAwQICAgIBwcHBwcHBwcFBQUFBQUEBAQDAwICAwQEBAQEBQUF",
      "BQYGBgYGBgYGBQUEBAQEBAQFBQUEBQUFBQYGBQYHBwcHBgYGBgYHBwgICAgIBwYGBgMCAwQDAwQEBAQEBAQFBQUFBQUEBAQEBAQDAwMCAgME",
      "BAUFBAQEBAQEAwIDBAQDAwcHBwcHBwcHBwcHBwUFBAQEBAUEBAMDAwICAwQEBAQEBQUGBgYGBgYGBQUFBQUFBQUFBQUFBAQEBQUGBgYFBgYH",
      "BwcGBgYGBgcHBwgICQcGBgUFBQUEBAMDBAQEBAQEBAQFBQUFBQUEBAQEBQQEBAQDAgMEBAUEBAQEBAQEAwMDAwQEBgYGBgcHBwcHCAcHBgUE",
      "BAQEBAUEAwMDAwMEBAQEBAQFBgcGBgYJCwkHBwUFBQYGBQUFBAUEBAQFBgYGBgUFBgYGBgYGBgYFBQUFCQkJBwYFBgUEBAIDAwMDBAQEBAQE",
      "BQUFBQUFBQUEBAQEBAQEBAQDAwMEBAQEBAQEBAQEAwIDAwMGBgYFBgcHBwcHBwcGBQUEBQUFBQQEBQUFBQUFBQUFBQYHBgYGBgcICAcHBQUF",
      "BQUFBgUEBAQEBAQGBgYGBQUFBgYGBgYGBgUFBQUJCAMEBQUFBQIBAQIDAwMEBAUEBAQEBQUFBQUFBQUEBAQEBQQEBAQDAwQEBAQEBAQEBAQD",
      "AwMDBAYGBQUFBwcHBgYGBgUFBAUFBQUEBQUFBQUGBgUFBQUFBgYGBgYGBwQGBwcFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBgYGBgYGBQUFBQkJ",
      "BAMFBQUFBAMCBAMDAwQEBQQEBAUFBQUFBQUFBAQEBAQEBAQEAwMDAwQEBAQEBAQEBAQEAwMDBgYFBQYGBwYFBQUFBQQEBAUFBQUFBQUFBQUF",
      "BQUFBQUFBQUFBQYGBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQYFBgUGBgYFBQUFBQUFBQUFBQUFBQUFBQQEAwMDBAQEBAQEBQUFBQUFBQUEBAQE",
      "BAQEBAQDAwMDBAMEBAQEBAQEBAQDAgIFBQUFBQYGBwUFBQUFBQQEBAUFBQUFBQUFBQUEBAUGBgUFBQYFBggHBQUGBQUFBAQFBAMEBQUFBQUF",
      "BgYGBgUFBQUGBgQFBQUFBQQFBQUFBQUFBQQEBQUEAwMDBAQDBAQFBAUFBQUFBQQEBAQDBAQEBAQDAwMEAwMEAwQDAwMDBAMDAwUFBQUFBgYG",
      "BQUFBQYFBQUFBQUFBQUEBAQEBAQFBQYGBgYGBgUGCAgHCAgHBgUEBQUEAAABAwQEBQcICAcFBQUFBQUFBQUFBQUEBAQFBQUFBQQEBAQFBQQD",
      "AwMEAwQEBQUFBQUEBQUFBAQEAwMDAwMEBAMDAwMDAwMDAwQDAwMDBAQDBgYGBgYGBgYFBQUFBQUFBQUFBQUFBQQEAwMDBAQEBQYGBgYGBQYI",
      "CQoKCgkGBQUGBgQAAAABAwQJCQgHBgUFBQUFBQUFBQQEBAQDBAUGBQUFBQQEBAQEBAMDAwQDBAQEBQQEBQQEBQQEBQUEAwMDBAQEAwMDAwMD",
      "AwMDAwMDAwMDAwQGBgYGBgYFBQUFBQUFBQQFBQUFBQQEAwMAAAACAwQFBQYFBQYFBQgLCwoJCAYFBgYGBQQCAQIDBAgJBwYGBQUFBQUEAwME",
      "BAMEBAMEBQYGBQUFBAQEBAQEAwMDBAQEBAQEBAUFBAQEBAQEBAQEBAMDAwMDAwMDAwMDAgMDAwMDBAQEBAUFBQUGBgUFCAYFBQUFBQQFBQQF",
      "BAMDAwMAAAIDBAQFBgYFBQUFBwcHBgcGBQUFBQUFBAUFBQYHBwYGBgYFBQUFBQQCAgICAgIDAwMFBQUFBQUEBAQEBAMCAwMEBAQFBAQEBAQE",
      "BAQEBAQEBAQEBAMDAwMDAwMDAgICAwMDAwQEBAQEBQUGBgYFBQcMCgUEBQUFBAQEBAMDAwMCAgICAwQEBAcHBwYEBQUGBgYGBgYFBAQFBQUJ",
      "CQkICAgFBQYGAwIEBAUFBAICAwMDAwMEBAQFBAMDAwMDAwICAgICAwQEBAQEBAUEBAQEBAQEBAQEBAQEAwMDAwMDAwMCAgICAwMEBAQEAwMG",
      "BgYHBgUFBg4NCAQEAwMDAwMDAwIDAgICAgMEBAQEBwcGBQQFBQUGBQUGBgUEBQUFBQgIBgUEBQUFBQYGBgUEBQUFBQUFBAQEBAQEBAMDAwMD",
      "AwMDAgICAgICAwQEBAQEBAQEAwMEBAQEBAQEBAQDAwMCAwICAwICAgMDAwMDAwMDAwYGBgcNCQYECAcFBQQDAwMDAwICAgICAQECAwQEBAQG",
      "BwcGBQUFBgYGBgYGBQUFBQUFBQQDAAAAAQQFBQYFBQQFBQUFBQQEBAQEBAQEBAQDAwMDAwMDAwMCAgIDBAQEBAMDAwMDAwMDAwQDBAMDAwME",
      "BAMDAwMDAgICAwMDAwMDAwMDBgYGBgwJBQQEBAQEBAQDAwMDAwICAgIBAQECBAQEBAQHBwUFBQUGBQUFBQYFBQUFBQUGBwcFBgcICQkJCAQE",
      "BAUEBQUFBQUEBAUEAwMDBAQEBAQEBAQEAwICAgIDAwMDAwMDAwMDAwMEBAMDAwMDAwMEBAQDAwMCAQICAgIDAwMDAwMGBgYGBQUEBAQEBAMD",
      "AgICAgEBAQEBAQEBAQICAwQEBAYFBQUFBQUFBgUFBgUFBQUFBQUJCQkJCQkJCQgGBQQEBAUFBQQEBAQEBAQDAwMEBAQEBAQEBAQDAwICAgMD",
      "AwMDAwMDAwMDAwMEAwMDAwMDAwMEBAQDAwIBAgICAgICAwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDBAQFBQUFBQUFBAMGBgYG",
      "BgYFBQQFBAkJCQkJCgkIBwUEBAQEBQUEBAQEBAQEBAMEAwQEBAQEBAQEBAMCAgICAwMDAwMDAwMDAwMDAwMDAwMDAwMDBAQEBAMDAwEBAgIC",
      "AgMDAwMDBQQEBQQEBAUFBAcJBwMDAwMDBAMDAwMEBAQBAAADAwQEBQUFBQUFBgYGBgUFBQUEBQUFCQcFBAEAAgICAwQFBAUFBAQEBAQEBAQE",
      "AwMDAwQEBAQEBAQDAwICAgIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAQECAgICAwMCAwMEBAQEBAUFBQUEBgcEAwMDAwMDAwMDBAQE",
      "BAUEAAACBAQEBAQEBQUFBQYGBQUEBAQEBAQHBwcGBgYFBgUFBQUEBAUEBAQEBAUFBQUFBgYEBAQEBAQEBAMDAgICAgMDAwIDAwMDAwMDAgMD",
      "AwMDAwMDAwMDAwMDAwMCAQICAgICAwMCAwQEBAQEBQUGBgQDAQIEAwMDAwMDAwQEBAUFBQUEAQABAwQEBAQEBQUGBgYFBQQEBAQDBAcLCAYG",
      "BgYFBQQFBQQEBQUEBAQFBQUGBQUGBgYEBAQFBQUEBAIBAgICAgMDAwIDAwMDAwMDAwIDAwMCAwMDAwMDAwMDAwIBAgICAgICAgICBAQEBAQF",
      "BQUGBAMECAsFAwMDAwMEBAUFBQQFBAMAAAADBAQEBAQFBQYGBgUFBQQDAwQEBQcHBgYGBgYEBAYFBQQFBgYFBQQFBQUFBAYGBQMEBAUFBQQD",
      "AgICAgICAgICAgIDAgMCAwMDAwMCAgMCAgICAgMDAwMDAgECAgICAgICAgIFBQQEBAUFBQYFBQUFBAQEBAMDBAUFBQUEBQQEAQAAAAADBQQE",
      "BAUFBgUFBQUFBAQEBAQFBgYGBgYGBQUFBQUEBAUHBQUEAwQEBAQEBAIBAQIEBAQFBAQEAgICAgICAgICAgICAwIDAwMDAwICAgICAwICAwMD",
      "AwMCAQICAgICAgICAwcFBQQDBAUFBQUFBQUFBQQEBAQEBQUFBQUEBAIBAQAAAAEEBAQEBAQEBAQEBAQEBAQEBAQGBgYFBQYFBQUFBQQEBAUE",
      "BQQEBAQEBQQFBQUFBQUEBAQEAwMDAgICAgICAQICAgIDAgMDAwMCAgICAgICAgICAgMCAwMBAgICAgICAgICBwYGBQQDBgYGBQUFBQUFBQUF",
      "BQUFBQUFBQUCAgICAQAAAAMEBAQEBQQEBQQEBAQEBAQEBAYGBgYGBgUFBgYFBAQEBQUEBAQEBAQEBAUFBAQFBQQEBAMDAwICAgICAgICAQEB",
      "AgIDAgICAgICAgECAgICAwMDAwIDAgEBAQEBAQICAgMFBQUFBQYGBgYGBgYFBQYFBQUFBQUFBQUFAwMCAgICAQAAAAQFBAQFBQUFBAQEBAQE",
      "BAQDBwgICAgHBgUGBgUEBAQFBQUFBAQEBAQEBAMEBAUFBAMDBAMDAwICAgICAgICAQECAgICAgIDAwICAgICAgICAgICAgMCAQEBAQEBAgIC",
      "AgUHCAoJCAYFBgYGBgYGBgUFBQUFBQUEBQMCAgICAgEBAQAAAAQEBAUFBQUFBAQDAwMDAwMICQkJCAcGBgUFBQUEBAUFBQUEBAQEBAQEAwMD",
      "AgIDAwMDAwMCAgECAgMCAgICAQEBAgICAgICAgICAgICAgICAgICAwMBAQEBAQECAgIDERcaGxoUDgsHBwcGBgYGBQQEBAUEBAUDAwICAgIC",
      "AgEBAQEAAgQEBAQEBAQEAwMDAwMEBAgJCAgIBwYFBQUFBQQEBAQEBAQDAwMDAwMDAgICAgICAgICAgICAgICAwICAgICAQECAgICAgICAgIB",
      "AQICAgICAgICAwEAAQEBAQECAgIsLjAyNTIrJiYeGRIKBwUGBQUEBAQFBAMDAwMCAgICAgEBAQAAAwQEBAQDBAMDAwQDAwMECAgFBAgHBgUF",
      "BQUFBAQEBAMDAwMDAwMDAgICAgICAgICAgICAgICAgICAgICAgEBAQEBAQICAgICAQEBAQICAgICAgICAgEAAQICAgICAkBCQ0VHRz84My0o",
      "IBkSCQYFBQUFBAQEBAQDAwMCAgICAgEBAAAABAQEAwMDAwMEAwMDBAQEAwQDAwMEBQUFBAQEBAQEBAQEBAQEBAMDAgMCAgICAgICAgICAgIC",
      "AgMCAQIBAQEBAQEBAQEBAgIBAQEBAgICAgICAgIBAAABAQICAgICT09PT1BST0pDPjgsIhwUCwgGBQUFBQQEBAMDAwMDAwMCAgIBAAAABAQD",
      "AgMDAwMDAwMEAwMDAwMDAwQFBQUFBAQDBAQEBAQEBAQEAwMCAgICAgICAgICAgMDAgICAgICAQEBAQEBAQEBAQEBAQEBAQEBAgICAgICAgEA",
      "AAEBAgICAgJbWllZWVpXVVFHQTsvIBkPDQsHBQUEBAQEAwMDAwMDAgICAgEBAAADAwICAgMDAwMDAwMDBAMDAwMDBAQFBQUEBAMEBAQEBAMD",
      "BAQDAwMDAgICAgIDAgICAgICAgIDAgICAQEBAQEBAQEBAQEBAQEBAQEBAgICAgICAQEBAQECAgECAmRkY2FhYWBeWE5KRDwvJhcREA4JBwYE",
      "BAQEAwMDAwMDAgICAgIAAAADAwICAgMDAwMDAwMEBAMDAwMEBAUFBQQEAwQEBAQFAwMDAwMDAgICAgICAgICAgICAwICAgIDAgICAQEBAQEA",
      "AQEBAQEBAQEBAQECAgICAgIBAAEBAQICAQEBZ2hnZmVlZGJcVE9KQjcqIBcTExINCgkHBAMDAwMEAwMDAgICAgIAAAADAgECAgMDAwQDAwMD",
      "AwMEAwQEBQUFBAMDBAMDAwQDAgMDAgICAgICAgIBAgICAgECAgICAgMCAgICAQEBAQEBAQEBAQEBAQEBAgICAgIBAgEAAQEBAQEBAQFoaWlo",
      "Z2ZlY19ZU0xDOyskGxcXFxgSDw4LBwQDAwMDAwMDAgICAgIAAAIDAgICAwMDAwQDBAMDAwMDAwQEBQUEBAMDAwMDAwMCAgIDAgICAgICAgID",
      "AwMDAwMDAgICAgICAgICAQEBAAAAAQEBAQEBAQECAgIBAgEBAgECAgIDBAQEBGhoaGhnZmVjXllUTEU8MCYgGxobGxwZFRMPDAgFAwMDAwMD",
      "AgIBAQMAAAMCAgICAwMDAwMDAwMDAwMDBAQFBQQEAwMDAgICAgICAwMCAgICAgICAwMEBAMEAwMDAgICAgICAgIBAQEBAQABAQEBAQEBAQEB",
      "AgICAQECBAQEBAUFBQQEZ2hnZ2ZlYl5aVlJKQzw1LighICAgIyEhHhoZFA4KAwICAgMCAgEBAgAAAAMCAgIDAwMDAgECAwMDAwMDBAUFBQQE",
      "AwQEAgICAgMDAgICAgICAgIDBAMDAwMEBAMDAgICAgIBAQIBAQEBAAABAQEBAQEBAQICAQICAgIDAwMEBQUDAgNfYWNjYl9bV1VQTEZBPDcy",
      "LScmJicyLiglJSQhHRUOBwICAgICAgICAQAAAgMCAgICAgMDAwMDAwMDAwQFBQUFBAMDBAQDAwECAwMCAgICAgICAwMDAwMDAwMEAwMCAgIC",
      "AgICAQEBAQEBAQICAwMDAwMCAgICAgICAgMDBAQEBQQBAVhZW1paWFVRT0tHQz87NzMwLCopMDExMjMsKCgoIRoPCAQCAgICAgICAQAAAwMC",
      "AgICAwMDAwIDAwQDBAQFBQUEAwMDAwMDAwMDAwMCAgICAgICAwMDAwMEBAQEAwMDAgICAgICAgICAgIDAwICAgICAgICAgICAgICAgICAgIB",
      "AgICUlJRUE5OSklHREE9OjYyMC4sKiosMTIzMzMzLikpIRkRCgUCAgICAwEBAAAAAwMDAgICAwMDAgIDAwMEBAUFBQQDAwMEAwMDAgMDAwIC",
      "AgICAgICAgMEBAQEAwMEBAMDAwICAgICAgICAgICAgIBAgEBAQEBAQEBAQICAgICAgICAgJJRkRDQkA+PTs6ODYzLy4rKioqKisvMzMzMzMz",
      "MzAqIxsTCwYCAQECAgIBAAACAwMCAgICAwMDAgIDAwQEBAQEBAMDAwMDAgECAwMDAwICAgICAgICAwMDAwMDAwQDAwQEAwMDAwMCAgICAgIC",
      "AgICAQEBAQICAgICAgEBAgICAgICAj48OTg3NDMyMjIxMC4rJyUkJygoKSosMjQ0NDQ0NCspJh4WDwcDAQEBAQEBAAADAwIDAwMDAwIDAwMD",
      "AwMDAwMDAwMDAwMDAwMDAwICAgICAgICAgIDAwICAwMDAwMDBAMDAwMDAgICAgIBAQECAgICAgIBAgICAgABAQEBAgICAQICLy8uLCsoJCcp",
      "KSkpKSYjIB0fJSgoKCssLDMzNDQvKyooJSEaEQoGAgICAQEAAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMCAgICAgMDAgICAQEBAgICAgIC",
      "AwIDAwMEAwIDAwMAAAEBAQEBAQICAgMDAgICAgMDAgEBAQEBAQEBAQAiIB8eHxwcHiAfICEaHBwcFxYXGSMlIyUpKywxMSsrKyopISAbEwwJ",
      "BQMCAgIAAAADBAMDAwMDAwMDAwMDAwMDAwQDAwMDAwMDAwMDAwMDAwMBAQABAgICAwMDAwIDAwMDAgMDAwIBAgICAgIBAgICAwMCAgICAgIC",
      "AQEBAQEBAQEAABMVFRUVEw8OGBgXFhYUFBUQEBERERMWICIjIycqKysrKysqIB8eGRYVFRAEBAQAAAEEAwMDAwMDAwMDAwMDAwMDBAMDAwMD",
      "AwMDAwMDAwMDAwEBAQECAgAAAAECAgIDAgIBAQEBAQEBAgIBAgEBAgICAgICAgIDAgIBAQICAgICAgAADAwMDQsHBQgSEREREQ0PDgwMDAwN",
      "Dg8RFRwfIiUnKCorKysnIyIhIh8gIR8GAwIAAAICAgICAgICAgICAgMDAwQEAwMDBAMDAwMDAwICAgICAQEBAQICAQICAgICAgICAQEBAQEB",
      "AQEBAQEBAQEBAgICAgICAgICAgEBAQICAgIAAAADBAYHBQQEBwcICwwNDQwKCQkJCQoLDA0PEhgeISMkJiorLCsoJiQkKCkrLjAFAAAAAAEC",
      "AQICAgICAgIDAwIDBAQDAgMEBAQDAgICAQEBAQEBAQEBAgIDAgICAgICAgIBAQEBAQEBAQEBAQEBAQECAgICAgICAgICAQEBAQEBAQAAAAMD",
      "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",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAUICgwPEREREQ8PDw8PDxARExISEhEREA8O",
      "DQwLCgkIBwYFBAMDAgEBAAABAwAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBAUIBwgQEhISDg0NDQwNDQ8REhIREREQDw4NDAsKCQgHBgUEAwIBAQAAAAIBAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBQYHCAwS",
      "ExQPDAsKCgoKDA4ODg8PDw4NDQ0MCwoIBwYFBAMCAgIBAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBQcHCQoJBwkICAkICAgLCwsLCwsLCwsLCwsKCQcGBgUEAgIB",
      "AQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAFBgcHBwcHBwcICAgICAoKCgoKCgoKCgoJCggIBwcGBAMCAQEBAQAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBgcHBwcHBwcHBwcHBwcH",
      "BwcHBwcHBwcICAcHBgUDAgEBAQEAAAAAAAABAQEBAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBgYGBgcHBwcGBgYGBgcHBwcHBwcHBwcHBwcGBQMBAQAAAQAAAAAAAQEBAgIC",
      "AQICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAMEBQUGBgYGBgYGBgYFBgYGBgYGBggICAgHBwUEAgEBAAABAAAAAAEBAQEBAQIBAgICAgAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAgICAgICAgICAgMDAgICAgIDAgICAwIC",
      "AgIBAQAAAAAAAAEBAQEBAgICAgICAgEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQEBAQEBAgEBAgEBAgICAgICAgIBAQEBAQEAAAAAAAAAAQECAgICAgICAgEBAgEBAQEBAQAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEB",
      "AQEBAQEBAAEBAQEBAQEBAQAAAAEBAAAAAAAAAAEBAgICAgICAgICAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAQIC",
      "AgICAgICAgIBAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgEBAQEBAQEBAgIBAAAAAAEAAQABAQICAgAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQICAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAECAQEBAQEBAQEBAAABAAAAAAEAAQEEBQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAQEBAQEBAQAAAQAA",
      "AAAAAAAAAAUHBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    ].join("");
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const heights = new Uint8Array(sampleWidth * sampleHeight);
    for (let i = 0, out = 0; i < packed.length; i += 4) {
      const a = alphabet.indexOf(packed[i]), b = alphabet.indexOf(packed[i+1]);
      const c = alphabet.indexOf(packed[i+2]), d = alphabet.indexOf(packed[i+3]);
      heights[out++] = a << 2 | b >> 4;
      heights[out++] = b << 4 | c >> 2;
      heights[out++] = c << 6 | d;
    }

    function hillHeight(u, v) {
      if (u <= 200 || u >= 1360 || v >= -202) return 0;
      const x = (u - sampleU) / interval, y = Math.max(0, (v - sampleV) / interval);
      const col = Math.floor(x), row = Math.floor(y), at = row * sampleWidth + col;
      const dx = x - col, dy = y - row;
      const top = heights[at] + (heights[at + 1] - heights[at]) * dx;
      const bottom = heights[at + sampleWidth] + (heights[at + sampleWidth + 1] - heights[at + sampleWidth]) * dx;
      const z = (top + (bottom - top) * dy) / 4;
      return z * smooth((-v - 202) / 31) * smooth((u - 200) / 105) * smooth((1360 - u) / 120);
    }

    function grade(u, v) {
      if (flat(u, v)) return 0;
      const valley = -6.2 * smooth((v - 192) / 88) - 2.5 * smooth((u - 1100) / 125);
      const parkShelf = smooth((v-194)/19) * smooth((247-v)/8) * smooth((u-736)/17) * smooth((894-u)/15);
      return valley + (-3-valley) * parkShelf + hillHeight(u, v);
    }
    const gridU = u => 500 + Math.round((u - 500) / cell) * cell;
    const gridV = v => Math.round(v / cell) * cell;
    const elevation = (u, v) => Math.round(grade(gridU(u), gridV(v)) / cell) * cell || 0;

    const axis = [[76,0],[135.491,1.944],[187.512,.788],[394.356,1.613],[607.372,6.412],[738.005,10.217],
      [854.522,9.394],[928.689,-5.311],[977,-7],[1002,-6]];
    const road = [[639,-910],[710,-782],[789,-641],[876,-514],[946,-383],[977,-186],[1005,-18],
      [994,147],[1040,350],[1110,547],[1190,792]];
    const sideTrack = [[-596,712],[-215,695],[91,641],[414,588],[624,524],[798,492],[1040,350]];
    const backWalk = [[-355,54],[-286,43],[-202,46],[-141,37],[-107,26]];
    const cemetery = [[111,44],[112,98],[113,164],[121,201],[143,235],[159,265],[198,308]];
    const cemeteryUpper = [[770,47],[744,131],[701,197],[681,230],[639,250],[620,253],[590,253]];
    const allyApron = [[825,-36],[887,-48],[949,-52],[987,-26],[991,19],[963,39],[896,52],[841,37]];
    const court = [[66,-27],[76,-49],[117,-67],[154,-61],[188,-38],[175,45],[149,61],[89,61],[69,43]];
    const parking = [[691,26],[711,-4],[855,-18],[890,2],[886,155],[892,205],[877,238],
      [753,240],[738,222],[735,170],[718,111]];
    const roadsidePlots = [
      [[1037,71],[1115,77],[1130,113],[1089,139],[1027,123]],
      [[1071,140],[1156,130],[1192,170],[1159,204],[1065,192]],
      [[1118,210],[1205,212],[1245,246],[1204,278],[1120,265]],
      [[1157,291],[1248,282],[1285,323],[1258,364],[1170,352]],
    ];
    const roadsideDrives = [
      [[1000,102],[1031,101],[1078,106]], [[1000,160],[1043,158],[1097,166],[1136,171]],
      [[1015,241],[1050,235],[1112,237],[1188,246]], [[1038,324],[1080,322],[1149,323],[1228,326]],
    ];
    const egon = [[661,882],[645,869],[637,848],[638,827],[635,811],[638,798],[633,786],[625,785]].map(balzersHillPoint);
    const burgweg = [[511,602],[530,630],[560,642],[607,658],[630,678],[639,711],[634,727],[626,718],
      [622,701],[610,688],[595,682],[591,701],[589,718],[605,728],[625,738],[628,745],[628,758],
      [630,775],[625,785]].map(balzersHillPoint);
    const egonLower = [[983,-153],[958,-215],[953,-284],[928,-347],egon[0]];
    const gravePlots = [[83,250,252,305],[274,484,251,316],[505,631,259,314],
      [112,259,334,427],[285,455,347,451],[481,620,342,411]];
    const cemeteryGround = [[55,218],[657,228],[724,272],[630,457],[158,487],[40,417]];
    const forestEdge = [[-620,-480],[175,-487],[268,-337],[265,-246],[139,-229],[43,-174],
      [-63,-101],[-125,-62],[-196,-56],[-326,-139]];
    const meadowFields = [
      [[[-480,718],[22,669],[198,640],[378,761],[193,854],[-404,923]],"pasture"],
      [[[221,630],[489,580],[642,545],[761,650],[400,754]],"upperMeadow"],
      [[[416,780],[775,669],[931,771],[569,908]],"lowerMeadow"],
      [[[45,-187],[860,-185],[883,-115],[723,-125],[478,-87],[190,-77],[84,-47]],"lawn"],
      [[[46,75],[925,102],[936,193],[605,186],[350,205],[138,183]],"lawn"],
    ];

    function area(points) {
      const us = points.map(p => p[0]), vs = points.map(p => p[1]);
      const minU = Math.min(...us), maxU = Math.max(...us), minV = Math.min(...vs), maxV = Math.max(...vs);
      return (u, v) => {
        if (u < minU || u > maxU || v < minV || v > maxV) return false;
        let contains = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [a,b] = points[j], [c,d] = points[i];
          if ((b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b)) contains = !contains;
        }
        return contains;
      };
    }

    function curve(points) {
      const eased = [];
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(points.length - 1, i + 2)];
        for (let step = 0; step < 6; step++) {
          const t = step / 6;
          eased.push(b.map((value, j) => value + .5 * t * ((c[j]-a[j]) + t *
            ((2*a[j]-5*value+4*c[j]-d[j]) + t*(-a[j]+3*value-3*c[j]+d[j])))));
        }
      }
      eased.push(points.at(-1));
      return eased;
    }

    function lineDistance(points, radius) {
      const segments = points.slice(1).map(([c,d], i) => {
        const [a,b] = points[i], du = c - a, dv = d - b;
        return {a,b,du,dv,inverse:1/(du*du+dv*dv), minU:Math.min(a,c)-radius,maxU:Math.max(a,c)+radius,
          minV:Math.min(b,d)-radius,maxV:Math.max(b,d)+radius};
      });
      const minU = Math.min(...segments.map(s => s.minU)), maxU = Math.max(...segments.map(s => s.maxU));
      const minV = Math.min(...segments.map(s => s.minV)), maxV = Math.max(...segments.map(s => s.maxV));
      return (u, v) => {
        if (u < minU || u > maxU || v < minV || v > maxV) return Infinity;
        let best = Infinity;
        for (const {a,b,du,dv,inverse,minU,maxU,minV,maxV} of segments) {
          if (u < minU || u > maxU || v < minV || v > maxV) continue;
          const t = Math.min(1, Math.max(0, ((u-a)*du + (v-b)*dv)*inverse));
          best = Math.min(best, (u-a-du*t)**2+(v-b-dv*t)**2);
        }
        return Math.sqrt(best);
      };
    }

    const vineyardRows = [];
    for (let index = 0; index < 12; index++) {
      const points = [];
      for (let step = 0; step < 38; step++) {
        const angle = -.78 + 1.88 * step / 37;
        const e = 573 + (56 + index * 3.6) * Math.sin(angle);
        const n = 753 - (31 + index * 5.7) * Math.cos(angle);
        if (e > 522 && e < 649 && n > 622 && n < 747) points.push(balzersHillPoint([e,n]));
      }
      if (points.length > 4) vineyardRows.push({points, bank:[3,7,10].includes(index), distance:lineDistance(points, 4.3)});
    }

    const onCourt = area(court), onApron = area(allyApron), onParking = area(parking);
    const inCemetery = area(cemeteryGround), inForest = area(forestEdge);
    const meadows = meadowFields.map(([points, material]) => [area(points), material]);
    const yardMaterials = roadsidePlots.map(points => [area(points),lineDistance([...points,points[0]],2.7)]);
    const tracks = [
      [sideTrack,10,15,"sidewalk","roadEdge"],[backWalk,7.5,12.5,"sidewalk","roadEdge"],
      [cemetery,11.5,16.5,"sidewalk","roadEdge"],[cemeteryUpper,11,16,"sidewalk","roadEdge"],
      [egonLower,9,14,"sidewalk","roadEdge"],
      [[[-133,701],[41,685],[168,666],[265,727],[369,782]],4.5,5.5,"meadowTrack","meadowTrack"],
      [[[380,724],[486,693],[598,675],[697,647]],4.5,5.5,"meadowTrack","meadowTrack"],
      [[[538,852],[628,817],[715,790],[823,758]],4.5,5.5,"meadowTrack","meadowTrack"],
      [[[-320,-133],[-252,-93],[-185,-50],[-124,-53],[-61,-92],[-19,-135],[52,-163]],5,6.5,"upperMeadow","upperMeadow"],
      [[[1064,-267],[975,-267]],5,6.5,"sidewalk","roadEdge"],
      [[[897,-287],[966,-287]],4,6,"sidewalk","roadEdge"],
      ...roadsideDrives.map(points => [points,4.5,6,"sidewalk","roadEdge"]),
    ].map(([points,inner,outer,core,edge]) => [lineDistance(curve(points),outer),inner,outer,core,edge]);
    const plotPaths = [
      [[198,308],[204,319],[268,322],[484,329],[590,329],[650,332]],
      [[590,253],[645,252],[654,282],[650,332]],
      [[268,247],[265,327],[273,443]], [[491,255],[490,328],[470,445]],
    ].map(points => lineDistance(curve(points), 6));
    const axisDistance = lineDistance(curve(axis), 41), roadDistance = lineDistance(curve(road),34.5);
    const townAscentDistance = lineDistance(curve(egonLower),7);
    const hillPaths = [[burgweg,5.5,8],[egon,4.6,7.1]].map(([points,inner,outer]) =>
      [lineDistance(curve(points),outer),inner,outer]);

    function hillMaterial(u, v, z) {
      const a = (u - 716) / 2.05 + 27.5, b = (v + 540) / 1.55 - 142.2;
      const east = 727.8 + balzersGridSin * a + balzersGridCos * b;
      const north = 787.5 + balzersGridCos * a - balzersGridSin * b;
      const vineyard = east > 508 && east < 653 && north > 628 && north < 746 && north < 784 - .11 * east;
      if (vineyard) {
        for (const row of vineyardRows) {
          const distance = row.distance(u,v);
          if (distance <= 2) return "vine";
          if (row.bank && distance <= 4.3) return "vineBank";
        }
        return "vineyard";
      }
      const slopeU = (hillHeight(u + 6, v) - hillHeight(u - 6, v)) / 12;
      const slopeV = (hillHeight(u, v + 6) - hillHeight(u, v - 6)) / 12;
      if (z > 12 && east < 664 && slopeU * slopeU + slopeV * slopeV > .49) return "exposedRock";
      if (east >= 641 && east < 701 && north >= 749 && north <= 849) return "forest";
      return "mountainGrass";
    }

    function sample(u, v) {
      const z = grade(u, v);
      if (onCourt(u,v)) return {z,material:"court"};
      if (onApron(u,v)) return {z,material:"allyApron"};
      const townDistance = roadDistance(u,v);
      if (townDistance > 16 && townDistance <= 34.5 && townAscentDistance(u,v) <= 6) {
        return {z,material:"sidewalk"};
      }
      if (townDistance <= 34.5) return {z,material:townDistance <= 29.5 ? "road" : "roadEdge"};
      const centralDistance = axisDistance(u,v);
      if (centralDistance <= 41) return {z,material:centralDistance <= 34 ? "axis" : "axisEdge"};
      if (onParking(u,v)) return {z,material:"parking"};
      for (const [distance,inner,outer] of hillPaths) {
        const offset = distance(u,v);
        if (offset <= outer) return {z,material:offset <= inner ? "hillPath" : "hillEdge"};
      }
      for (const [distance,inner,outer,core,edge] of tracks) {
        const offset = distance(u,v);
        if (offset <= outer) return {z,material:offset <= inner ? core : edge};
      }
      if (inCemetery(u,v)) {
        const walk = plotPaths.some(distance => distance(u,v) <= 6);
        const plot = gravePlots.some(([u0,u1,v0,v1]) => u >= u0 && u <= u1 && v >= v0 && v <= v1);
        return {z,material:walk ? "cemeteryPath" : plot ? "graveLawn" : "cemetery"};
      }
      if (z > 1.1 && u > 200 && v < -202) return {z,material:hillMaterial(u,v,z)};
      if (inForest(u,v)) return {z,material:"forest"};
      for (const [contains,border] of yardMaterials) {
        if (border(u,v) <= 2.7) return {z,material:"yardEdge"};
        if (contains(u,v)) return {z,material:"yard"};
      }
      const meadow = meadows.find(([contains]) => contains(u,v));
      return {z,material:meadow ? meadow[1] : "grass"};
    }

    function build(renderer, camera) {
      const half = 416, width = 2 * half + 1, count = width * width, origin = 6;
      const grid = {...createFieldTerrainGrid(),cell,half,width,area:count};
      const shelf = new Uint8Array(count), top = new Uint8Array(count), face = new Uint8Array(count);
      const shadeSteps = [.83,.90,.96,1,1.04,1.09,1.15];
      const roadSurfaces = new Set(["axis","road","parking"]);
      const palette = {}, names = [];
      for (const [material, color] of Object.entries(colors)) {
        const value = Number.parseInt(color.slice(1),16), rgb = [value >>> 16, value >>> 8 & 255, value & 255];
        const start = grid.ramp(...shadeSteps.map(shade => rgb.reduce((n,c) => (n<<8) | Math.min(255,Math.round(c*shade)),0)));
        palette[material] = start;
        for (let i = 0; i < shadeSteps.length; i++) names[start+i] = material;
      }
      let highest = origin;
      for (let row = 0; row < width; row++) {
        const u = 500 + (row - half) * cell;
        for (let col = 0; col < width; col++) {
          const v = (half - col) * cell, i = row * width + col;
          const {z,material} = sample(u,v);
          const h = origin + Math.round(z / cell);
          shelf[i] = h;
          highest = Math.max(highest,h);
          const wide = grid.noise(u/60,v/72), fine = grid.noise(u/11+5,v/13);
          let tone = material === "grass" || material === "lawn" ? 3 + (wide > .75 ? 1 : 0) : Math.round(2+wide*1.5+fine*.7);
          if (roadSurfaces.has(material)) tone = 3 + (wide > .82 && fine > .62 ? 1 : 0);
          if (v < -205 && z > 2) {
            const du = (hillHeight(u+6,v)-hillHeight(u-6,v))/12, dv = (hillHeight(u,v+6)-hillHeight(u,v-6))/12;
            tone = Math.max(1,Math.min(5,Math.round(3.15+1.8*du-2*dv+wide*.8+fine*.25)));
          }
          top[i] = palette[material] + tone;
          face[i] = palette[material === "exposedRock" ? "rockSide" : material] + Math.max(1,tone-1);
        }
      }
      const surfaceRenderer = {...renderer,
        drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        },
      };
      const ground = bakeFieldTerrain(surfaceRenderer,camera,grid,origin,shelf,top,highest,(_row,_col,i) => face[i]);
      ground.materialAt = (u,v) => {
        const row = Math.round((u-500)/cell)+half, col = half-Math.round(v/cell);
        return row>=0&&row<width&&col>=0&&col<width ? names[top[row*width+col]] : null;
      };

      const drawBase = ground.draw;
      const yaw = camera.heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
      const pavers = [], stripes = [], crossing = [];
      for (let i = 0; i < 8; i++) {
        const u = 78 + i*11, half = 31 + 17*Math.sin(i*Math.PI/10);
        pavers.push([[u,-half],[u-2,half]]);
        for (let v = -25+(i%2)*7; v < 33; v += 13) pavers.push([[u,v],[u+8,v]]);
      }
      for (let u = 747; u < 884; u += 24) {
        stripes.push([[u,151],[u+5,193]]);
        if (u > 780) stripes.push([[u,-4],[u+3,34]]);
      }
      for (const u of [753,787,834,873]) stripes.push([[u+2,206],[u,234]]);
      stripes.push([[755,206],[875,206]]);
      for (let i = 0; i < 6; i++) {
        const u = 968 + 4.5*i;
        crossing.push([[u,-15],[u-3,15]]);
      }

      ground.draw = (ctx, scene) => {
        drawBase(ctx,scene);
        const {width,scale,middle} = scene;
        function strokes(paths, color, thickness) {
          ctx.beginPath();
          for (const points of paths) points.forEach(([u,v],i) => {
            const z = ground.elevation(u,v);
            const x = width/2+(-(u-500)*sin-v*cos)*scale;
            const y = middle+(((u-500)*cos-v*sin)*camera.pitch-z)*scale;
            if (i) ctx.lineTo(x,y);
            else ctx.moveTo(x,y);
          });
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(.55,thickness*scale);
          ctx.stroke();
        }
        ctx.save();
        ctx.lineJoin = "round";
        strokes([[[75,-16],[75,16]]],"#e2d6be",2.15);
        if (scale >= .8) strokes(pavers,"#bfb59f",.85);
        else strokes(pavers.filter((_,i) => i%3===0),"#bfb59f",.8);
        strokes(stripes,"#dbd5c0",1.25);
        strokes(crossing,"#d8c078",2.2);
        ctx.restore();
      };
      return ground;
    }

    const heading = 309*Math.PI/180, sin = Math.sin(heading), cos = Math.cos(heading);
    return {
      base:"land", color:colors.grass, floorColor:colors.grass, colors, walkableMaterials, sample, elevation, build,
      geometry:{hillMap:balzersHillPoint,
        paths:{axis,road,cemetery,cemeteryUpper,egon,egonLower,burgweg,sideTrack,backWalk,allyApron},
        plots:gravePlots, court, parking, roadsidePlots, keep:balzersHillPoint([586,758]), paved:allyApron,
        join:egon.at(-1)},
      features:[{shape:"area",material:"grass",level:0,
        points:field.map(([u,v]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
    };
  }

  const terrain = balzersTerrain();
  const fort = parishChurch();
  registerRegionalField({
    country: "eu",
    id: 32,
    key: "liechtenstein",
    place: "リヒテンシュタイン",
    name: "バルツァースの教会とグーテンベルク城丘",
    site: "バルツァース、聖ニコラウス教会前とグーテンベルク城の麓",
    landmark: "Pfarrkirche St. Nikolaus（聖ニコラウス教会）",
    description: "バルツァースの聖ニコラウス教会の北正面から、墓地と木立の間を抜けて村道へ進む。奥にはブドウ畑の斜面と、岩丘に建つグーテンベルク城が見える。戦場では正面の浅い石段と並木道の取り付きを平らな舗装につなぎ、城丘と墓地までの距離を縮めている。",
    sources: [
      ["バルツァース自治体・聖ニコラウス教会と記念碑", "https://www.balzers.li/de/balzers-erleben/kultur-und-geschichte/historische-bauten-und-sehenswuerdigkeiten/pfarrkirche-st-nikolaus/tblid/361"],
      ["バルツァース自治体・教会と城丘の散策図", "https://www.balzers.li/Portal/UserFiles/files/Service/93_Balzers_erleben.pdf#page=9"],
      ["リヒテンシュタイン文化局・文化財台帳", "https://www.llv.li/serviceportal2/amtsstellen/amt-fuer-kultur/denkmalpflege/pdf-dateien/verzeichnis-der-geschuetzten-kulturgueter-im-fuerstentum-liechtenstein/kulturguterverzeichnis_balzers_2020.pdf#page=3"],
      ["グーテンベルク城・登り道と前郭", "https://www.burg-gutenberg.li/de/ihr-besuch/faq/tblid/20"],
      ["swisstopo・SWISSIMAGE", "https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10"],
      ["swisstopo・swissALTI3D", "https://www.swisstopo.admin.ch/de/hoehenmodell-swissalti3d"],
    ],
    terrain,
    fort: modelPaint(fort.parts, fort.palette).parts,
    fortScale: fort.unit,
    build(art, kit) {
      const {camera} = art;
      const ground = terrain.build(kit.renderer, camera);
      const props = [...balzersBuiltProps(ground), ...balzersScenery(camera.heading,terrain.geometry.plots)];
      const supports = new Map(props.filter(prop => prop.elevation !== undefined)
        .map(({u,v,elevation}) => [`${u}/${v}`,elevation]));
      const sceneGround = {...ground, elevation(u,v) {return supports.get(`${u}/${v}`) ?? ground.elevation(u,v);}};
      const scene = createFieldScenery(sceneGround, balzersFrames(kit, props, camera.heading), terrain.color, camera.pitch);
      for (const prop of props) scene.place(prop.id, prop.u, prop.v, prop.unit, prop.angle ?? camera.heading);
      return {...scene, terrain: ground, name: this.name, description: this.description,
        drawEnemyFort: drawChurch(kit.renderer, camera, fort)};
    },
  });
})();
