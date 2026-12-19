"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -60;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function ease(a, b, n) {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createModel(unit = 1, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    const add = (shape, values, material) => parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      if (u0 > u1 || v0 > v1 || z0 > z1) return;
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    return {parts, box, oval, rod};
  }

  const colors = {
    limestone:["#898271", "#b8ad93", "#d9ccb1"], chalk:["#a59b86", "#d3c7ad", "#ede1c9"],
    strata:["#746e61", "#928873", "#b3a38a"], cave:["#292b28", "#424038", "#655d50"],
    cream:["#b3ae9c", "#ede9d9", "#fff9e7"], plasterBlue:["#78a0a7", "#b4d4d4", "#d3e6e2"],
    roof:["#4f5c55", "#708076", "#9daba0"], roofDark:["#414e50", "#647577", "#879a98"],
    brass:["#7b6236", "#b19548", "#d6ba68"], cross:["#887b64", "#b9ac91", "#e6d9bc"],
    timber:["#554733", "#856b4d", "#ad9268"], window:["#344747", "#536d6d", "#819799"],
    trim:["#75493d", "#ac6651", "#d5916c"], shutter:["#46717b", "#6b9aa8", "#9ebfc2"],
    reedRoof:["#6e5b39", "#9a8052", "#bd9f68"], straw:["#9b7f4d", "#c1a069", "#d7bc87"],
    rustTile:["#804836", "#a9694e", "#cb8c67"], green:["#56794a", "#759858", "#a7b877"],
    willow:["#56734c", "#799667", "#a9b884"], leaf:["#70864f", "#99ac68", "#bcc985"],
    brush:["#647246", "#87955b", "#abb67e"], sedge:["#8b9250", "#a6a762", "#c1be83"],
    soil:["#77654f", "#a48b6c", "#c1ab88"], blossom:["#975151", "#c66c60", "#e2a07a"],
    slate:["#5a5950", "#818075", "#aaa89a"],
  };

  function monastery() {
    const unit = 1.65, u = 22, v = 0;
    const m = createModel(unit, u, v), {box, rod, oval} = m;
    // The rock cap sits behind the stair entrance, and the cap decreases towards the track.
    for (let x = -46; x < 48; x += 5) {
      const center = x + 2.5, edge = Math.abs(center);
      const front = 60 - Math.max(0, edge - 19) * .63 + 4.1 * Math.sin(center * .19);
      const back = -26 + edge*.14 + 6.2 * Math.sin(center * .12);
      const cap = 31 - Math.max(0, edge - 22) * .4 + 3.3 * Math.sin(center * .27);
      const inner = edge < 13 ? 15 + 8 * Math.sqrt(1 - (center / 13) ** 2) : 0;
      for (let z = inner; z < cap; z += 4.6) {
        const shelfInset=Math.max(0,edge-26)*z/62+Math.sin(center*.22+z*.24)*1.9;
        const frontInset=edge>21?z*.115+shelfInset:0;
        box(back+shelfInset,front-frontInset,x,x+5.15,z,Math.min(cap,z+4.8),"limestone");
        if (inner===0) box(back+shelfInset-.8,front-frontInset+1.2,x,x+5.2,z+.8,Math.min(cap,z+1.75),
          (Math.floor(z/4.6)+Math.floor(x/7))%3===0?"strata":"chalk");
      }
      box(back + 1, front - 2, x, x + 5, cap - 1, cap + 1.4, edge > 28 ? "strata" : "chalk");
    }
    // The recess is open towards the ridge. Dark treads lead to the back of the corridor.
    for (let x = -13; x < 13; x += 1.7) {
      const center = x+.85, top=15+8*Math.sqrt(Math.max(0,1-(center/13)**2));
      box(52,67.5,x,x+1.8,1.5,top,"cave");
    }
    for (let i = 0; i < 4; i++) {
      const y = 64 + i * 2.6;
      box(y, y + 2.3, -12, 12, 0, 1.1 + i * .34, i < 2 ? "cave" : "strata");
      box(y + 1.5, y + 2.7, -12.2, 12.2, .7+i*.3, 1.8+i*.3, i < 2 ? "strata" : "limestone");
    }
    for (const sign of [-1, 1]) {
      const a = Math.min(sign * 13, sign * 21), b = a + 8;
      box(45, sill - 1, a, b, 0, 16, "chalk");
      box(63, sill - 1, a - 1.2, b + 1.2, 0, 3.2, "limestone");
      for (const z of [4, 9, 14]) box(67, sill - .8, a, b, z, z + .85, "strata");
      for (let i = 0; i < 6; i++) {
        const t = i * Math.PI / 12;
        const p = (radius, rise, y) => [y, sign * radius * Math.cos(t), 15 + rise * Math.sin(t)];
        rod(p(13,8,72), p(21,15,72), 2.2, i % 3 === 0 ? "limestone" : "chalk");
      }
    }
    for (let x = -20; x < 20; x += 1.7) {
      const center = x + .85;
      const inner = Math.abs(center) < 13 ? 15 + 8 * Math.sqrt(1 - (center / 13) ** 2) : 15;
      const outer = 15 + 15 * Math.sqrt(1 - (center / 21) ** 2);
      box(59, sill - 1, x, x + 1.8, inner, outer, "chalk");
      box(54, 60, x, x + 1.8, outer - 2, 32, "limestone");
    }
    // White, open-arched belfry above the tunnel with a metal cap and suspended bell.
    const towerU = 12, towerZ = 32, half = 16;
    box(towerU - 19, towerU + 19, -19, 19, towerZ - 3, towerZ + 2, "chalk");
    box(towerU - 17, towerU + 17, -17, 17, towerZ + 2, towerZ + 11, "cream");
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const y = towerU + a * 12.5, x = b * 12.5;
      box(y - 4.2, y + 4.2, x - 4.2, x + 4.2, towerZ + 9, towerZ + 36, "cream");
      box(y - 5, y + 5, x - 5, x + 5, towerZ + 9, towerZ + 12, "chalk");
      box(y - 5, y + 5, x - 5, x + 5, towerZ + 26, towerZ + 29, "chalk");
    }
    for (let x = -half; x < half; x += 1.8) {
      const mid = x + .9, opening = Math.abs(mid) < 9 ? 25 + 10 * Math.sqrt(1 - (mid / 9) ** 2) : 25;
      for (const sign of [-1, 1]) {
        const edge = sign * 13.5;
        box(towerU + edge - 3, towerU + edge + 3, x, x + 1.9, towerZ + opening, towerZ + 39, "cream");
        box(towerU + x, towerU + x + 1.9, edge - 3, edge + 3, towerZ + opening, towerZ + 39, "cream");
      }
    }
    rod([towerU - 12, 0, towerZ + 33], [towerU + 12, 0, towerZ + 33], 1.7, "timber");
    oval(towerU, 0, towerZ + 24, 4.5, 4.5, 7, "brass");
    oval(towerU, 0, towerZ + 19, 6.3, 6.3, 2.2, "brass");
    rod([towerU, 0, towerZ + 18], [towerU, 0, towerZ + 15], 1.2, "cave");
    box(towerU - 19, towerU + 19, -19, 19, towerZ + 38, towerZ + 41, "chalk");
    for (let k = 0; k < 11; k++) {
      const t = k / 11, radius = 19 * Math.pow(1 - t, .8);
      box(towerU - radius, towerU + radius, -radius, radius, towerZ + 41 + k * 1.65, towerZ + 43 + k * 1.65,
        k % 3 === 1 ? "roofDark" : "roof", radius * .28);
    }
    oval(towerU, 0, towerZ + 61, 3.5, 3.5, 4.2, "brass");
    rod([towerU, 0, towerZ + 64], [towerU, 0, towerZ + 74], 1.25, "brass");
    rod([towerU, -4, towerZ + 70], [towerU, 4, towerZ + 70], 1.15, "brass");
    // The old freestanding limestone cross is set into the rock beside the belfry.
    box(-10, 6, 27, 43, 25, 31, "limestone");
    box(-6, 2, 31, 39, 31, 34, "chalk");
    box(-2, 3, 32, 38, 34, 66, "cross");
    box(-2.6, 3.5, 24, 46, 53, 60, "cross");
    oval(3.6, 35, 56.4, 1.3, 2.9, 2.8, "chalk");
    return {parts: m.parts, unit, u, v, sill, bounds: {radius: 38, height: 70}};
  }

  function butuceniTerrain() {
    const colors = {
      path: "#c5b795", dust: "#d0c3a2", grit: "#b4ab8e", court: "#d7cab1", grass: "#939a65", dryGrass: "#a5a16d",
      brush: "#788c53", sod: "#84935c", rock: "#b4ab95", shelf: "#d1c7ae", cut: "#a29783",
      scree: "#b0a38a", earth: "#9a865d", ditch: "#8d7959", garden: "#97815d", crop: "#809051", field: "#b6a071",
      furrow: "#9c875b", mud: "#998c73", bankGrass: "#849265", shore: "#a69e84",
      water: "#718b6d", reflect: "#79977c", shallow: "#8ea28a", silty: "#9da68a",
    };
    const wet = new Set(["water", "reflect", "shallow", "silty"]);
    const walkableMaterials = new Set(["path", "dust", "grit", "court", "grass", "dryGrass"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    function banks(u) {
      const bend = 355 - 59 * Math.exp(-(((u - 230) / 240) ** 2)) + 112 * ease(420, 805, u) - 72 * ease(980, 1350, u)
        - 540 * ease(60, 370, -u) + 10 * Math.sin(u * .012) + 5 * Math.sin(u * .025 + .6);
      const width = 128 + 18 * Math.sin(u * .007 + 1.4) + 22 * ease(175, 380, u);
      return [bend, bend + width];
    }
    const caveSites=[{u:94,v:banks(94)[0]-50,size:.94,z:-28},{u:285,v:banks(285)[0]-42,size:.8,z:-24}];
    function villageRoad(u, side) {
      return side === 1 ? 275 + 15 * Math.sin((u - 800) * .012) + .055 * (u - 850) :
        -277 + 17 * Math.sin(u * .008 + .4) + 9 * Math.sin(u * .017);
    }
    const homesteads = [
      {u:217, side:-1, type:1, offset:-43, w:28, d:27}, {u:305, side:-1, type:0, offset:-53, w:39, d:36},
      {u:415, side:-1, type:2, offset:-44, w:43, d:30}, {u:553, side:-1, type:3, offset:-40, w:28, d:26},
      {u:652, side:-1, type:0, offset:-55, w:45, d:36}, {u:792, side:-1, type:2, offset:-45, w:38, d:29},
      {u:694, side:1, type:0, offset:64, w:40, d:29}, {u:795, side:1, type:3, offset:58, w:27, d:25},
      {u:879, side:1, type:1, offset:74, w:42, d:36}, {u:1000, side:1, type:2, offset:67, w:42, d:29},
      {u:1117, side:1, type:0, offset:69, w:35, d:32},
    ].map(h => ({...h, v: villageRoad(h.u, h.side) + h.offset, z: h.side === 1 ? -16 : 16}));
    const plots=[{u:360,v:-476,ru:108,rv:67,tilt:.25,brown:false},{u:595,v:-500,ru:112,rv:76,tilt:-.18,brown:true},
      {u:866,v:-470,ru:125,rv:63,tilt:.21,brown:false},{u:1070,v:-475,ru:75,rv:59,tilt:-.15,brown:true}];
    function homesAt(u, v) {
      return homesteads.find(h => Math.abs(h.u-u) < h.w + 5 && Math.abs(h.v-v) < h.d + 7);
    }
    function localHill(u, v) {
      const d = -v + 10 * Math.sin(u * .011), bump = 24 * Math.exp(-(((u - 90) / 225) ** 2));
      return (16 + bump) * ease(214, 260, d) + 20 * ease(374, 421, d) + 16 * ease(480, 565, d);
    }
    function sample(u,v) {
      const [near, far] = banks(u), riverDist = Math.min(v - near, far - v);
      if (riverDist > 0) {
        const streak = Math.sin(u * .033 + v * .10 + 1.8 * Math.sin(u * .017));
        return {z:waterLevel, material:riverDist < 7 ? "silty" : riverDist < 18 ? "shallow" : streak > .68 && noise(u/61,v/37) > .32 ? "reflect" : "water"};
      }
      if (v >= far) {
        const d = v - far, z = waterLevel + 4 + 12 * ease(1,38,d) + 20 * ease(45,115,d) + 30 * ease(160,360,d);
        const plotU=u-140, plotV=d-.16*plotU;
        const brown=plotU> -90&&plotU<136&&plotV>85&&plotV<205;
        const crop=u>342&&u<564&&d>121+.08*(u-342)&&d<231+.08*(u-342);
        const stripe=Math.sin(plotV*.19+u*.045);
        if(brown||crop) {
          const edge=brown?Math.min(plotV-85,205-plotV,plotU+90,136-plotU):Math.min(u-342,564-u,d-121-.08*(u-342),231+.08*(u-342)-d);
          return {z:edge<4?z+2:z,material:edge<4?"earth":brown?(stripe>-.22?"field":"furrow"):(stripe>0?"crop":"earth")};
        }
        const road=Math.abs(d-(70+12*Math.sin(u*.012)))<6;
        return {z, material:d < 9 ? "mud" : d < 20 ? "shore" : road?"grit":d < 74 ? "bankGrass" : noise(u/47,v/34) > .58 ? "brush" : "grass"};
      }
      const home = homesAt(u,v);
      const entrance=homesteads.find(h=>Math.abs(h.u-u)<6 && (v-villageRoad(u,h.side))*h.side>0 && (v-h.v)*h.side<0);
      if (entrance) return {z:entrance.z,material:"path"};
      if (home) return {z:home.z, material:noise(u/32,v/22) > .6 ? "grass" : "garden"};
      const broad = noise(u/64,v/37), fine = noise(u/19,v/23);
      if(u< -103 && near-v<155) {
        const d=near-v, wiggle=7*Math.sin(u*.023)+4*Math.sin(u*.071);
        const z=-55+14*ease(8,28,d)+17*ease(45+wiggle,73+wiggle,d)+24*ease(98+wiggle,145+wiggle,d);
        return {z,material:d<13?"mud":d<32?"bankGrass":broad>.58?"scree":fine>.48?"rock":"shelf"};
      }
      if (v > 199 && u > -115) {
        const d = near-v;
        if (d < 17) return {z:waterLevel+4+4*ease(0,17,d), material:d < 6 ? "mud" : "shore"};
        const ridge = 244 + 9 * Math.sin(u * .021) + 4*Math.sin(u*.047) - 20 * ease(390,660,u) + 37 * ease(670,910,u);
        if (u >= 665) {
          const road = Math.abs(v-villageRoad(u,1));
          const slope = -16 * ease(205,251,v) - 36 * ease(36,13,d);
          if (road < 11 && d > 42) return {z:-16,material:"path"};
          const link=Math.abs(u-(688+(v-208)*.78))<9;
          if(link&&v<villageRoad(u,1))return {z:slope,material:"path"};
          return {z:slope, material:d < 33 ? "bankGrass" : broad > .64 ? "brush" : broad > .45 ? "grass" : "dryGrass"};
        }
        const lip = Math.max(0,d) / Math.max(37,near-ridge);
        let z = -52 + 16 * ease(.10,.25,lip) + 16 * ease(.48,.6,lip) + 20 * ease(.73,1.16,lip);
        for(const cave of caveSites) {
          const weight=(1-ease(17,25,Math.abs(u-cave.u)))*(1-ease(12,18,Math.abs(v-cave.v)));
          z+=Math.max(0,cave.z-z)*weight;
        }
        if (v < 222) return {z:0,material:broad > .55 ? "dryGrass" : "grass"};
        const band = Math.sin(d * .17 + 2 * Math.sin(u * .028));
        return {z,material:lip < .25 ? "bankGrass" : lip < .56 && broad > .38 ? "scree" : broad > .59 ? "grass" : band > .45 ? "shelf" : band < -.55 ? "cut" : "rock"};
      }
      if (u < 8 && Math.abs(v) < 199) {
        const d=Math.abs(v)+8*Math.sin(u*.026)+4*Math.sin(u*.052);
        const rise=22*ease(0,70,-u)+12*ease(115,196,-u);
        const weight=1-.36*ease(40,64,d)-.33*ease(75,106,d)-.31*ease(112,178,d);
        const bankDrop=v>0?-40*ease(12,175,-u)*ease(105,Math.max(115,banks(u)[0]),v):0;
        const z=rise*weight+bankDrop;
        return {z,material:bankDrop< -13?"scree":broad>.67?"dryGrass":fine>.57?"shelf":d>96&&broad>.39?"scree":"rock"};
      }
      if (v < -200) {
        const road = Math.abs(v-villageRoad(u,-1)), d = -v + 10 * Math.sin(u*.011);
        let z = localHill(u,v);
        const cliff = (1-ease(110,245,u)) * Math.exp(-(((v+240)/133)**2));
        const band = Math.sin((d+7*Math.sin(u*.031))*.18);
        if (u > 157 && road < 13) return {z:16,material:"path"};
        if(u>165&&road<50&&Math.abs(u-(410+(-v-200)*.76))<9)return {z,material:"path"};
        if (cliff > .31 && d < 373) {
          return {z,material:broad > .73 ? "grass" : band > .37 ? "shelf" : band < -.54 ? "cut" : "rock"};
        }
        const ditch = Math.abs(v - (-390 + 20*Math.sin(u*.012)));
        if (ditch < 9) return {z:z-6*ease(9,0,ditch),material:"ditch"};
        const plot=plots.find(p=>Math.abs(u-p.u)<p.ru && Math.abs(v-p.v-(u-p.u)*p.tilt)<p.rv);
        if (plot) {
          const localV=v-plot.v-(u-plot.u)*plot.tilt, edge=Math.min(plot.ru-Math.abs(u-plot.u),plot.rv-Math.abs(localV));
          const stripe=Math.sin(localV*.37+u*.011);
          if(edge<5) return {z:z+3,material:"earth"};
          return {z,material:plot.brown?(stripe>-.1?"field":"earth"):(stripe>-.08?"crop":"furrow")};
        }
        return {z,material:road < 26 ? "grit" : band > .4 && cliff>.13 ? "scree" : broad>.66 ? "brush" : broad>.47 ? "grass" : "dryGrass"};
      }
      // The limestone ridge widens into a dry, level marching ground at the entry steps.
      const way = Math.abs(v - 16 * Math.sin(u*.008));
      if ((u < 138 && Math.abs(v) < 61) || (u > 55 && u < 170 && Math.hypot(u-94, v*.72) < 67))
        return {z:0,material:fine > .54 ? "court" : "dust"};
      const sidePath= v>174&&Math.abs(u-(688+(v-208)*.78))<9 || v< -164&&Math.abs(u-(410+(-v-200)*.76))<9;
      if(sidePath)return {z:0,material:"path"};
      if (way < 102 + 13 * Math.sin(u*.006+.9)) {
        const ruts=Math.abs(way-16)<4&&broad<.69;
        return {z:0,material:ruts?"grit":broad>.6?"dust":fine>.72?"grit":"path"};
      }
      if (way < 120) return {z:0,material:broad > .53 ? "dryGrass" : "grit"};
      return {z:0,material:broad > .53 ? "grass" : "dryGrass"};
    }
    const shades = [.78,.88,.95,1,1.07,1.15,1.23];
    const terrain = {base:"land",color:colors.path,floorColor:colors.path,colors,walkableMaterials,sample,banks,villageRoad,homesteads,caveSites,
      isWater(u,v) {return wet.has(sample(u,v).material);},
      elevation(u,v) {
        return Math.round(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z/cell)*cell;
      },
      features:[{shape:"area",material:"path",level:0,points:[[40,-200],[960,-200],[960,200],[40,200]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=360,width=2*half+1,area=width*width,origin=16;
        const grid={...createFieldTerrainGrid(),cell,half,width,area}, palette={}, values={}, names=[];
        for (const [name,hex] of Object.entries(colors)) {
          const rgb=parseInt(hex.slice(1),16), channels=[rgb>>16,rgb>>8&255,rgb&255];
          values[name]=shades.map(s=>channels.reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*s)),0));
          const first=palette[name]=grid.ramp(...values[name]);
          values[name].forEach((_,i)=>{names[first+i]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),faces=new Uint8Array(area),raw=new Float32Array(area);
        let highest=origin;
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell;
          const {z,material}=sample(u,v);
          raw[i]=z; heights[i]=origin+Math.round(z/cell); highest=Math.max(highest,heights[i]); tops[i]=palette[material];
        }
        const exposed=new Set(["shelf","rock","cut","scree"]);
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const i=row*width+col,z=raw[i],name=names[tops[i]];
          const du=((row+1<width?raw[i+width]:z)-(row?raw[i-width]:z))/(2*cell);
          const dv=((col?raw[i-1]:z)-(col+1<width?raw[i+1]:z))/(2*cell);
          const light=wet.has(name)?0:clamp(Math.round((du*.58-dv*.50)*1.7+(hash(col,row)-.5)*.9),-2,2);
          tops[i]+=3+light;
          faces[i]=palette[exposed.has(name)?"rock":name==="mud"||name==="shore"?"mud":"earth"]+2+Math.round(light/2);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(row,col,i,z)=>{
          if (!exposed.has(names[tops[i]])) return faces[i];
          const bed=(z+Math.floor(Math.sin(row*.053)*1.4+Math.sin(col*.035)*1.9))%5;
          return bed===0?palette.shelf+2 : bed===1?palette.cut+1 : faces[i];
        });
        const waterColors=new Set([...wet].map(name=>values[name][3]));
        let lastView,mask;
        baked.waterMask=(ctx,view)=>{
          if(lastView===view)return mask;
          const data=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          mask=new Uint8Array(data.length);
          for(let i=0;i<data.length;i++){
            const c=data[i],rgb=((c&255)<<16)|(c&0xff00)|((c>>>16)&255);
            if(waterColors.has(rgb))mask[i]=1;
          }
          lastView=view; return mask;
        };
        baked.materialAt=(u,v)=>{
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        };
        return baked;
      },
    };
    return terrain;
  }

  const houseTypes = [
    {label:"blue-thatched-farm",w:28,d:13,h:18,roof:16,wall:"plasterBlue",tile:"reedRoof",trim:"trim",hip:true},
    {label:"white-reed-cottage",w:23,d:15,h:17,roof:16,wall:"cream",tile:"reedRoof",trim:"shutter",hip:true},
    {label:"red-tile-farmhouse",w:31,d:14,h:22,roof:13,wall:"cream",tile:"rustTile",trim:"shutter",hip:false},
    {label:"small-blue-cottage",w:20,d:12,h:15,roof:11,wall:"plasterBlue",tile:"roofDark",trim:"cream",hip:false},
  ];
  function farmhouse(type) {
    const m=createModel(), {box,rod}=m;
    const {w,d,h,roof,wall,tile,trim,hip}=type;
    box(-d-2,d+5,-w-1,w+1,0,3,"limestone");
    box(-d,d,-w,w,3,h,wall);
    box(-d-1,d+1,-w-1,w+1,3,5,"shutter");
    const count=w>25?4:2;
    for(let i=0;i<count;i++) {
      const x=(i%2===0?-1:1)*(7+Math.floor(i/2)*13);
      for(const face of [-d,d]) {
        box(face-.7,face+.7,x-3.6,x+3.6,h-11,h-3,trim);
        box(face-1.1,face+1.1,x-2.8,x+2.8,h-10,h-4,"window");
        box(face-1.5,face+1.5,x-.45,x+.45,h-10,h-4,trim);
        box(face-1.4,face+1.4,x-2.9,x+2.9,h-7.4,h-6.7,trim);
      }
    }
    for(const side of [-w,w]) {
      box(-4,3,side-.8,side+.8,h-11,h-3,trim);
      box(-3,2,side-1.2,side+1.2,h-10,h-4,"window");
    }
    box(d-.5,d+1.3,-3.8,3.8,3,14,"timber");
    box(d-.8,d+1.8,-2.5,2.5,3.3,13,"cave");
    box(d+1,d+5,-5,5,0,2,"chalk");
    if(hip) {
      for(const x of [-w+3,0,w-3]) rod([d+5,x,3],[d+5,x,h],1.2,"cream");
      box(d+4,d+6,-w,w,h-1,h+1,"timber");
    }
    const a=d+(hip?9:3), b=w+3;
    box(-d-3,a,-b,b,h,h+1.5,"timber");
    for(let k=0;k<12;k++) {
      const t=k/12, front=a*(1-t),back=-(d+3)*(1-t),span=hip?b-(9*t):b;
      const z=h+1+roof*t;
      if(!hip) box(back,front,-w,w,z,z+roof/12,wall);
      box(back,front,-span,span,z,z+roof/12+.35,tile);
      const crease=tile==="reedRoof"?"straw":tile==="rustTile"?"trim":"roof";
      for(let x=-span+2;x<span-1;x+=tile==="reedRoof"?4.6:6) {
        const stagger=(k%2)*.75;
        box(front-1,front+.5,x+stagger,x+stagger+.85,z,z+.85,crease);
        box(back-.5,back+1,x+stagger,x+stagger+.85,z,z+.85,crease);
      }
    }
    rod([0,-(hip?b-10:b),h+roof+1],[0,hip?b-10:b,h+roof+1],1.3,tile==="reedRoof"?"straw":tile);
    if(!hip) box(-6,-1,w*.42,w*.42+4.4,h+roof-4,h+roof+5,"limestone");
    return {parts:m.parts,bounds:{radius:40,height:47}};
  }

  function scenery(terrain) {
    const assets=[], props=[];
    const add=(label, recipe, surface=false)=>assets.push({label,...recipe,colors,surface});
    const place=(label,u,v,size=1,angle=heading,z=terrain.elevation(u,v))=>props.push({label,u,v,size,angle,z});
    for(const type of houseTypes) add(type.label,farmhouse(type));
    // Low stone bases and wooden slats are fitted to the rectilinear corners of each garden.
    {
      const m=createModel(),{box,rod}=m;
      box(-1.5,1.5,-13,13,0,3.2,"limestone");
      for(let x=-11;x<=11;x+=5.5) rod([0,x,3],[0,x,8.5],.8,"timber");
      box(-.8,.8,-13,13,4,5,"timber");
      box(-.8,.8,-13,13,6.6,7.7,"timber");
      add("garden-fence",{parts:m.parts,bounds:{radius:15,height:10}});
    }
    {
      const m=createModel(), {box}=m;
      for(let v=-12;v<12;v+=4.8) {
        box(-5.6,5.6,v,v+4.4,0,1.5,"chalk");
        box(-4.2,4.2,v+.5,v+3.9,1.3,2.1,"limestone");
      }
      add("garden-walk",{parts:m.parts,bounds:{radius:14,height:4}},true);
    }
    for(const h of terrain.homesteads) {
      const gradient=(terrain.villageRoad(h.u+10,h.side)-terrain.villageRoad(h.u-10,h.side))/20;
      const angle=heading+(h.side===1?-90:90)+Math.atan(gradient)*180/Math.PI+(h.type-1.5)*5;
      place(houseTypes[h.type].label,h.u+(h.type%2?3:-3),h.v+h.side*8,.72+(h.type%3)*.09,angle,h.z);
      const front=h.v-h.side*(h.d-6), rear=h.v+h.side*(h.d-4), width=h.w-5, lean=clamp(gradient,-.16,.16);
      const stretch=(width-8)/26;
      for(const sign of [-1,1]) {
        const du=sign*(width+8)/2;
        place("garden-fence",h.u+du,front+du*lean,stretch,heading-90+Math.atan(lean)*180/Math.PI,h.z);
      }
      const segments=width<28?2:3, size=width*2/(26*segments);
      for(let i=0;i<segments;i++) {
        const du=-width+(i+.5)*2*width/segments;
        place("garden-fence",h.u+du,rear+du*lean,size,heading-90+Math.atan(lean)*180/Math.PI,h.z);
      }
      for(const sign of [-1,1]) for(const dv of [-1,1])
        place("garden-fence",h.u+width*sign,h.v+h.side*(dv*h.d*.42)+width*sign*lean,.64+(.012*(h.d-25)),heading,h.z);
      place("garden-walk",h.u,front,.75,heading,h.z);
    }
    // Willow canopies hang in uneven clusters of slender branches above the river bank.
    {
      const m=createModel(), {oval,rod}=m;
      rod([0,0,0],[2,-1,22],2.0,"timber");
      for(const [u,v,z,ru,rv,rz] of [[-9,2,26,10,8,6],[5,8,28,10,8,8],[4,-8,31,11,10,7],[-5,-8,24,8,8,7],[0,0,34,9,9,7],[12,2,23,7,8,7],[-12,-4,21,7,7,7]]) {
        rod([1,0,15],[u,v,z],1.0,"timber");
        oval(u,v,z,ru,rv,rz,z>27?"leaf":"willow");
        oval(u*1.12,v*1.12,z-8,ru*.55,rv*.56,rz+2,"willow");
      }
      add("river-willow",{parts:m.parts,bounds:{radius:27,height:45}});
    }
    {
      const m=createModel(),{rod,oval}=m;
      rod([0,0,0],[0,0,16],1.8,"timber");
      for(const [u,v,z] of [[-5,0,18],[6,4,20],[0,-6,20],[0,4,25],[5,-3,24]]) {
        rod([0,0,10],[u,v,z],1.1,"timber");
        oval(u,v,z,7,7,6,z>22?"leaf":"green");
        if(z%2===0) oval(u+2,v-2,z-2,1.3,1.3,1.5,"blossom");
      }
      add("fruit-tree",{parts:m.parts,bounds:{radius:15,height:33}});
    }
    {
      const m=createModel(),{oval}=m;
      oval(-4,1,3,6,6,3,"green"); oval(4,3,5,7,5,5,"brush"); oval(1,-4,4,6,5,4,"leaf");
      add("bramble",{parts:m.parts,bounds:{radius:13,height:10}});
    }
    {
      const m=createModel(),{rod}=m;
      for(let i=0;i<13;i++) {
        const a=i*2.387, r=(i%5)*1.35, u=Math.cos(a)*r,v=Math.sin(a)*r,z=5+(i%6)*1.35;
        rod([u*.6,v*.6,0],[u,v,z],.53,"sedge");
        rod([u*.7,v*.7,z*.42],[u+Math.cos(a)*2.5,v+Math.sin(a)*2.5,z*.72],.48,"green");
        if(i%3===0) rod([u,v,z-1],[u,v,z+1.8],.8,"soil");
      }
      add("bank-reeds",{parts:m.parts,bounds:{radius:10,height:15}},true);
    }
    {
      const m=createModel(),{box}=m;
      box(-9,8,-11,10,0,4,"limestone",2);
      box(-7,5,-9,8,3,7,"strata",2);
      box(-4,4,-5,7,6,9,"chalk",1.5);
      add("chalk-rubble",{parts:m.parts,bounds:{radius:14,height:13}},true);
    }
    for(const h of terrain.homesteads) {
      const sign=h.type%2===0?1:-1;
      place("fruit-tree",h.u+sign*(h.w-8),h.v-h.side*3,.72+(h.type%2)*.13,heading+13,h.z);
      if(h.w>35) place("fruit-tree",h.u+sign*(h.w-11),h.v+h.side*(h.d-12),.51,heading-8,h.z);
      place("bramble",h.u-sign*(h.w-10),h.v-h.side*11,.63,heading-4,h.z);
    }
    for(const [u,d,size,side] of [[-12,27,1.02,-1],[8,22,.57,-1],[40,37,.83,-1],[147,21,.69,-1],[171,32,.96,-1],
      [199,17,.62,-1],[215,31,.81,-1],[314,25,.67,-1],[452,24,.94,-1],[477,33,.73,-1],[510,20,.68,-1],
      [585,26,.78,-1],[613,19,.55,-1],[641,40,1.07,-1],[674,23,.69,-1],[695,17,.57,-1],
      [781,22,.96,1],[802,12,.62,1],[829,35,.74,1],[936,25,1.0,1],[970,31,.66,1],[990,18,.58,1],[1145,24,.77,1],
      [-25,32,.91,1],[0,12,.64,1],[37,18,.84,1],[58,34,1.0,1],[201,24,.72,1],[285,25,.98,1],[311,32,.67,1],
      [330,17,.58,1],[459,32,.77,1],[490,18,.63,1],[516,39,1.02,1],[624,31,.7,1],[652,17,.62,1]]) {
      const [near,far]=terrain.banks(u),v=side===1?far+d:near-d;
      const rise=y=>Math.max(...[-2,0,2].flatMap(du=>[-2,0,2].map(dv=>terrain.elevation(u+du,y+dv))))-
        Math.min(...[-2,0,2].flatMap(du=>[-2,0,2].map(dv=>terrain.elevation(u+du,y+dv))));
      const y=[v,v-4,v+4,v-8,v+8].find(candidate=>!terrain.isWater(u,candidate)&&rise(candidate)<=4)??v;
      place("river-willow",u,y,size,heading+u%17);
    }
    for(const [u0,side,count] of [[-60,-1,5],[22,-1,6],[158,-1,4],[211,-1,7],[321,-1,3],[448,-1,5],[524,-1,7],
      [621,-1,4],[685,-1,8],[828,-1,6],[969,-1,4],[1143,-1,6],[-40,1,7],[32,1,6],[185,1,6],[280,1,8],
      [423,1,3],[501,1,7],[635,1,4],[842,1,6],[920,1,3],[1115,1,8]]) {
      for(let i=0;i<count;i++) {
        const u=u0+i*8+3*Math.sin(i+u0),[near,far]=terrain.banks(u),offset=7+6*(.5+.5*Math.sin(i*2.31+u0));
        place("bank-reeds",u,side===1?far+offset:near-offset,.55+(i%4)*.12,heading+(i%3)*11);
      }
    }
    for(const [u,v,size] of [[-87,-192,1.05],[-11,-244,.86],[41,-276,1.03],[110,-263,.8],[146,-297,.92],
      [187,-234,.83],[305,-395,.75],[429,-416,.85],[533,-426,.87],[645,-398,.82],[792,-408,.86],
      [901,-402,.92],[1045,-330,.79],[1150,-389,1],[110,227,.74],[199,232,.87],[387,227,.81],[605,227,.67],
      [782,239,.74],[1128,304,.83]]) {
      place("bramble",u,v,size,heading+u%17);
    }
    for(const [u,offset,size] of [[-75,50,.84],[52,64,.74],[128,63,1.05],[209,54,.75],[281,54,.87],
      [345,68,1.03],[431,60,1],[509,53,.76],[607,51,.85]]) {
      const v=terrain.banks(u)[0]-offset;
      const contact=y=>[-9,0,9].flatMap(du=>[-9,0,9].map(dv=>terrain.elevation(u+du*size,y+dv*size)));
      const y=[v,v-8,v+8,v-16,v+16].find(candidate=>Math.max(...contact(candidate))-Math.min(...contact(candidate))<=4)??v;
      place("chalk-rubble",u,y,size,heading+u%28,Math.min(...contact(y)));
    }
    // Small openings belong to the limestone ledge rather than to the monastery portal.
    for(const [index,site] of terrain.caveSites.entries()) {
      const {u,v,size}=site,m=createModel(),{box}=m;
      const faceU=12, half=16+index*3;
      for(let x=-half;x<half;x+=2) {
        const mid=x+1, opening=Math.abs(mid)<(6+index*2)?5+5*Math.sqrt(1-(mid/(6+index*2))**2):0;
        const top=13+3*Math.sin(x*.27+index);
        box(-12,faceU,x,x+2.1,opening,top,"limestone");
        box(4,faceU-2,x,x+2.1,0,opening,"cave");
        if(opening===0) box(2,faceU+Math.sin(x*.65),x,x+2.1,3,4.7,"strata");
        box(-9,faceU-1,x,x+2.1,top-1,top+.7,"chalk");
      }
      const label=`limestone-cell-${index+1}`;
      add(label,{parts:m.parts,bounds:{radius:24,height:19}},true);
      place(label,u,v,size,heading+90+index*12,site.z);
    }
    for(const u of [270,320,370,565,617,670,845,890,945]) {
      const v=-435+17*Math.sin(u*.013);
      for(let i=0;i<3;i++) {
        const x=u+i*16, y=v-i*16;
        place("fruit-tree",x,y,.58+(i%2)*.13,heading+i*12);
      }
    }
    return {assets,props};
  }

  function createFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum", "moss",
      "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const entries=Object.entries(colors),names=new Map(entries.map(([name],i)=>[name,slots[i]])),pixelColors=[0];
    for(const [,ramp] of entries) for(const hex of ramp) {
      const rgb=parseInt(hex.slice(1),16);
      pixelColors.push((0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0);
    }
    const paint=parts=>parts.map(part=>part.replace(/\S+$/,name=>names.get(name)??name));
    const models=new Map(assets.map(asset=>[asset.label,{...asset,parts:paint(asset.parts),frames:new Map()}]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label);
      if(!item)return fallback(label,angle,size,stretch);
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/1.35*8)/8)),key=`${angle}/${resolution}/${stretch}`;
      if(!item.frames.has(key)) {
        const bounds={radius:Math.ceil(item.bounds.radius*resolution*Math.max(1,stretch))+2,height:Math.ceil(item.bounds.height*resolution)+2};
        const volume=renderer.sculpt(item.parts.join(";"),resolution,stretch,bounds),canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors},angle,{depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,pixelColors,models};
  }

  function fortStamp(renderer,camera,fort,paint,pixelColors) {
    const yaw=camera.heading*Math.PI/180,du=fort.u-fort.sill;
    const side=-du*Math.sin(yaw),depth=du*Math.cos(yaw)*camera.pitch;
    const volume=renderer.sculpt(paint(fort.parts).join(";"),1,1,fort.bounds),canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function waterMotion(ground,camera,terrain) {
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),frac=x=>x-Math.floor(x);
    return (ctx,view,seconds)=>{
      if(seconds===null)return;
      const mask=ground.waterMask(ctx,view),{width,height,scale,middle}=view;
      ctx.save(); ctx.fillStyle="#d1dfc8";
      for(let i=0;i<262;i++) {
        const u=-340+1600*frac(i*.618+seconds*.017),[near,far]=terrain.banks(u);
        const v=near+10+(far-near-20)*frac(i*.371+seconds*.006),length=4+i%4;
        for(let k=0;k<length;k++) {
          const x=Math.round(width/2+(-(u+k*2.5-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u+k*2.5-500)*cos-v*sin)*camera.pitch-waterLevel)*scale);
          if(x<0||x>=width||y<0||y>=height||!mask[y*width+x])continue;
          ctx.globalAlpha=.35*Math.sin(Math.PI*(k+.5)/length);
          ctx.fillRect(x,y,1,1);
        }
      }
      ctx.restore();
    };
  }

  const fort=monastery(), terrain=butuceniTerrain();
  registerRegionalField({
    country:"eu",id:44,key:"moldova",place:"モルドバ",
    name:"オルヘイ・ベキのラウト川と洞窟修道院",
    site:"オルヘイ・ベキ文化自然保護区・ブトゥチェニ岬と集落",
    landmark:"ペシュテラ洞窟修道院の入口と鐘楼",
    description:"中央モルドバのラウト川は石灰岩の層を深く削り、長さ約3kmのブトゥチェニ岬を三方から囲む。岬には洞窟教会へ下りる暗い石段の入口、白い鐘楼と石の十字架が立つ。崖下の河岸にはヤナギや葦が茂り、集落には青や白の壁、葦葺き屋根の農家と庭園が並ぶ。川から修道院までの約60mの高さ、川幅15〜20mの蛇行や細い尾根道を、両軍が進める乾いた広い戦場に縮約している。",
    sources:[
      ["UNESCO世界遺産暫定一覧・オルヘイ・ベキの考古景観","https://whc.unesco.org/en/tentativelists/6220/"],
      ["オルヘイ・ベキ保護区・ペシュテラ洞窟修道院の解説","https://orheiulvechi.com/en/cultural-heritage/"],
      ["モルドバ観光局・ブトゥチェニからピアトラのトレイル地図","https://moldova.travel/wp-content/uploads/2019/06/butuceni-piatra-en-a4-bw-web.pdf"],
      ["保護区の公式パノラマ・岬と村と崖","https://orheiulvechi.com/en/panoramas/"],
      ["岬と鐘楼の写真・Casata","https://photos.casata.md/index.php?action=viewfullimage&id=7222&l=ro"],
      ["鐘楼の近景写真・Casata","https://photos.casata.md/index.php?action=viewfullimage&id=7228&l=ru"],
      ["修道院の崖と石段の写真・GlobeRovers","https://globerovers.com/cave-monastery-orheiul-vechi-moldova/"],
      ["農家の実物写真・Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Complex_de_arhitectur%C4%83_popular%C4%83_din_Butuceni._Gospod%C4%83rie_tradi%C8%9Bional%C4%83_%C8%9B%C4%83r%C4%83neasc%C4%83_sec._XIX-XX--cas%C4%83_cu_prisp%C4%83_%C8%99i_coloane_de_piatr%C4%83_%C8%99i_acoperi%C8%99_din_stuf.jpg"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const {camera}=art,ground=terrain.build(renderer,camera),{assets,props}=scenery(terrain);
      const {frame,paint,pixelColors,models}=createFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,camera.pitch);
      for(const item of models.values())model(item.label,item.parts,heading,item.surface);
      for(const {label,u,v,size,angle,z} of props){baseZ=z;scene.place(label,u,v,size,angle);}
      baseZ=undefined;
      const animate=waterMotion(ground,camera,terrain);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,seconds){scene.paintMotion(ctx,view,seconds);animate(ctx,view,seconds);},
        drawEnemyFort:fortStamp(renderer,camera,fort,paint,pixelColors)};
    },
  });
})();
