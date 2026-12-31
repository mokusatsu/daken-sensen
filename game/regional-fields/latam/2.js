"use strict";

(() => {
  const { box, oval, rod, taper } = fieldShapes;
  const heading = battleArt.camera.heading, fortScale = 1.88;
  const sill = 27;
  const { noise, hash } = createFieldTerrainGrid();
  const limit = x => Math.min(1, Math.max(0, x));
  const section = z => Math.round(z / 3.5) * 3.5;

  // 湖に面した砂浜、カラオ川の滝口と内陸の園路を、それぞれの折れ点で結ぶ。
  function profile(points) {
    return x => {
      if (x < points[0][0]) return points[0][1];
      for (let i = 1; i < points.length; i++) {
        const [b, y] = points[i];
        if (x > b) continue;
        const [a, t] = points[i - 1];
        return t + (y - t) * (x - a) / (b - a);
      }
      return points[points.length - 1][1];
    };
  }
  const beach = profile([[-440,-37],[-204,-158],[-105,-188],[18,-220],[116,-231],[185,-256],
    [287,-222],[362,-213],[509,-227],[606,-205],[730,-239],[804,-240],[929,-213],[988,-218],
    [1131,-153],[1256,-108],[1348,-12]]);
  const sandEdge = u => beach(u) + 9 * (noise(u / 67, 9) - .5) + 3 * Math.sin(u / 21);
  const rockLip = profile([[-500,-332],[-98,-337],[61,-407],[114,-395],[204,-362],[249,-363],
    [277,-373],[347,-400],[361,-413],[433,-438],[482,-434],[533,-449],[574,-433],[599,-414],
    [640,-425],[697,-418],[715,-401],[830,-397],[897,-356],[976,-355],[1133,-276],[1276,-192],[1361,-52]]);
  const bank = u => rockLip(u) + 6 * (noise(u / 24, 4.8) - .5);
  const track = profile([[-370,94],[-176,157],[-51,189],[115,263],[230,270],[304,282],[420,285],
    [504,257],[617,255],[771,316],[862,294],[992,232],[1116,234],[1273,188],[1480,222]]);
  const climb = profile([[0,153],[149,219],[277,264],[427,265],[513,306],[566,359],
    [693,414],[749,492],[835,662],[1023,779]]);
  const upperWalk = profile([[0,600],[233,552],[358,566],[505,493],[608,471],[838,478],
    [972,423],[1066,355],[1187,260]]);
  const branch = profile([[0,385],[166,514],[234,606],[299,625]]);
  const hillToe = profile([[-280,182],[-90,236],[97,276],[222,318],[473,331],[663,348],
    [742,410],[844,420],[919,401],[975,326],[1085,389],[1228,297],[1397,251]]);

  // 上流の筋を島で隔ててから、滝口の外側でだけ水位を落とす。
  const falls = [
    { a: 233, b: 413, lip: 28, drop: 11 },
    { a: 481, b: 524, lip: 21, drop: 18 },
    { a: 568, b: 640, lip: 24.5, drop: 12 },
    { a: 676, b: 793, lip: 24.5, drop: 35 }
  ];
  const farShore = profile([[-960,391],[-836,433],[-748,434],[-671,459],[-601,427],
    [-554,365],[-513,325],[-472,281]]);
  const inlet = profile([[-935,537],[-837,563],[-772,551],[-708,594],[-666,629],
    [-591,702],[-528,793],[-472,935]]);
  const waterSurface = -14;
  const wet = new Set(["foam", "eddy", "spray", "rill", "umber", "amber", "wine", "pool", "lake", "deep", "reflection"]);
  const colors = {
    dry:"#efca9f", sand:"#f8d9af", rose:"#e4b18f", moist:"#cf9479", shell:"#ffebc8",
    trail:"#d39770", ochre:"#bd815c", grit:"#e6ad7d", grass:"#abc572", fern:"#7fa557",
    garden:"#609153", shade:"#477a50", forest:"#225a45", brush:"#3c7550", crest:"#84ae5c",
    reef:"#433848", fissure:"#3b2d41", rust:"#a24e3a", rock:"#754043", terra:"#c56547", quartz:"#dc946d",
    foam:"#fff5da", eddy:"#dcbfa6", spray:"#b4d4d1", rill:"#709896", umber:"#b55331",
    amber:"#cf7445", wine:"#953c2b", pool:"#92443b", lake:"#633139", deep:"#3f2937", reflection:"#455652"
  };
  const walkableMaterials = new Set(["dry","sand","rose","moist","shell","trail","ochre","grit","grass","fern","garden"]);
  const upperEdge = profile([[-158,-188],[-129,-172],[-113,-155],[-84,-152],[-77,-174],
    [-54,-169],[-41,-194],[-34,-78],[-18,-49],[-10,-51],[3,-4],[9,-9],[27,4],[29,14],[42,13],
    [49,34],[61,38],[68,17],[80,15],[84,54],[107,57],[126,82],[148,83],[170,51],[191,87]]);
  const upperBack = profile([[-158,-188],[-123,-231],[-77,-212],[-63,-221],[-41,-194],
    [-34,-92],[5,-89],[31,-108],[59,-91],[127,-101],[168,-72],[204,-94]]);
  const skyline = profile([[-158,61],[-130,64],[-84,63],[-42,55],[-34,121],[32,120],[66,125],
    [135,128],[160,124],[196,130]]);

  function highlands(u, v, grain, patch) {
    const along = .815 * (u-824) - .58 * (v+417);
    const shoulder = limit((-along-45)/29);
    const across = .58 * (u-824) + .815 * (v+417) + 30 * shoulder;
    const gap = (grain - .5) * 5 + (noise(along / 10, across / 48) - .5) * 14;
    const rim = Math.min(upperEdge(along) - across, across - upperBack(along), along + 158, 207 - along) + gap;
    const cap = skyline(along) - 10 * shoulder + (patch - .5) * 5 + (grain - .5) * 3;
    if (rim >= 0) {
      const z = cap - (rim < 7 ? (7 - rim) * (1 + grain) : 0);
      return {z:section(z), material:rim < 4 ? "terra" : patch + grain * .33 > .54 ? "crest" :
        patch > .26 ? "brush" : grain > .31 ? "rock" : "rust", cliff:1};
    }
    if (rim > -9 && noise(u / 19, v / 30) > .58) {
      return {z:section(45 + (cap - 45) * (.68 + rim * .035)), material:grain > .58 ? "rust" : "rock", cliff:1};
    }
    if (rim > -19) {
      const rise = 31 + 22 * (rim + 19) / 19 + 13 * grain;
      return {z:section(rise), material:grain > .48 ? "brush" : "forest", cliff:2};
    }
    return null;
  }

  // 島を回り込むカラオ川。アチャは幅の広い一枚の幕、ウカイマは上下二段の早瀬。
  function river(u, v, shore, grain, patch) {
    const d = v - bank(u);
    if (u > 482 && v < -272 && u < 1250) {
      const rock = highlands(u,v,grain,patch);
      if (rock) return rock;
    }
    if (v < -472) {
      const rim = Math.max(farShore(v)-u,u-inlet(v)) + (patch-.53)*36 + (grain-.5)*11;
      if (rim > 0) {
        const z = 32 + limit(rim/30)*(9 + 14*patch + grain*7);
        return {z:section(z),material:rim < 6 ? "reef" : patch+grain*.54 > .85 ? "brush" : "forest",cliff:2};
      }
    }
    const fork = Math.max(0, -d);
    const spread = Math.min(65, fork * .22);
    const channelU = u - Math.min(96, fork * .52) + (grain - .5) * Math.min(13, fork * .34 + 3);
    const stream = falls.findIndex(({a,b}) => channelU > a - spread && channelU < b + spread);
    if (stream >= 0) {
      const {lip, drop} = falls[stream];
      const rough = noise(u / 10, v / 9);
      if (d < -8) {
        const shallow = noise((u + v * .55) / 17, v / 50);
        const water = shallow > .82 ? "rill" : fork > 61 && shallow < .54 ? "reflection" : shallow > .6 ? "pool" : "lake";
        return {z:section(lip+(28-lip)*limit((fork-12)/65)), material:rough > .76 && (d > -38 || grain > .77) ? "eddy" : water};
      }
      if (d < drop + 1.75) {
        const flow = (d + 3 * (rough - .5)) / drop;
        let z = lip;
        if (stream === 3) {
          if (flow > .16) z = flow < .32 ? 17.5 : flow < .7 ? 7 : flow < .89 ? 0 : -7;
        } else if (flow > 0) {
          z = section(lip - (lip - waterSurface) * limit(flow) ** 1.6);
        }
        return {z, material:grain > .67 || rough > .61 ? "foam" : rough < .25 ? "eddy" : "spray", cliff:3};
      }
      const tail = d - drop;
      if (tail < 14 + 25 * patch + 16 * rough) {
        return {z:waterSurface, material:tail < 8 || rough > .68 ? "foam" : grain < .42 ? "eddy" : "spray"};
      }
      if (tail < 48 + 38 * rough && shore < -32 && grain > .26)
        return {z:waterSurface, material:rough > .8 ? "eddy" : patch < .48 ? "rill" : "pool"};
    } else {
      const spur = 12 + 39 * (noise(u / 55, v / 70) - .26) + (grain - .5) * 13;
      if (d < spur) {
        if (d > spur - 7) return {z:section(3 + 9 * patch), material:grain < .43 ? "reef" : "rock", cliff:2};
        const h = 30 + 14 * patch + 5 * grain - 21 * limit((d - spur + 25) / 21);
        return {z:section(h),material:d > spur - 15 ? "reef" : grain < .48 ? "forest" : "brush", cliff:2};
      }
      if (d < spur + 7 && grain > .64) return {z:waterSurface, material:"eddy"};
    }
    if (shore > -8 - grain * 7) return {z:waterSurface,material:grain > .79 ? "eddy" : "amber"};
    if (shore > -23 - patch * 11) return {z:waterSurface,material:"umber"};
    if (shore > -40 - grain * 19) return {z:waterSurface,material:"wine"};
    const deep = noise((u + v * .53) / 105, v / 45);
    return {z:waterSurface,material:d < 69 + 31 * patch && deep > .56 ? "pool" :
      deep > .59 ? "deep" : deep > .22 ? "lake" : "pool"};
  }

  function sample(u,v) {
    const grain = noise(u / 18, v / 14), patch = noise(u / 76, v / 67);
    const shore = v - sandEdge(u);
    if (shore < 0) return river(u,v,shore,grain,patch);
    if (shore < 11) return {z:shore < 5 ? -10.5 : -7, material:"moist"};
    if (shore < 16) return {z:-3.5, material:grain > .36 ? "rose" : "moist"};

    const inland = v - hillToe(u) + (patch - .5) * 38;
    const rise = limit(inland / 76);
    const back = u < -49 ? limit((-u - 49) / 109) * limit((shore - 35) / 102) : 0;
    const z = section(Math.max(21 * rise + limit((inland - 305) / 132) * 14,
      back * (18 + patch * 18)));
    const along = v - track(u) - (grain - .5) * 5;
    const ramp = u - climb(v);
    const path = Math.abs(along) < 15 || (v >= 0 && Math.abs(ramp) < 16 + 6 * grain) ||
      (u > 353 && u < 1180 && Math.abs(v - upperWalk(u)) < 14) ||
      (v > -11 && v < 277 && Math.abs(u - branch(v)) < 10) ||
      (u > 82 && u < 1490 && Math.abs(v - 17 * Math.sin((u - 84) / 122)) < 17 + 9 * patch);
    if (path) {
      const fine = noise(u / 7, v / 10);
      return {z,material:inland > -80 ? fine > .75 ? "ochre" : patch < .48 ? "trail" : "grit" :
        grain < .56 ? "dry" : "rose"};
    }
    if (along > 18 + 64 * (patch - .55) || back + .17*grain > .42 || u > 1280 && v > 64) {
      const grove = patch + grain * .22;
      return {z,material:grove > .84 ? "garden" : grove > .63 ? "fern" :
        grove > .28 ? "grass" : "grit"};
    }
    if (v > 80 + patch * 97 && (grain + patch > 1.09 || v > 218))
      return {z,material:grain > .65 ? "grass" : "grit"};
    if (u < 45 && v > 52 && v < 144 && grain + patch > .77) return {z, material:grain < .64 ? "grass" : "fern"};
    if (shore < 31 + 14 * grain) return {z, material:patch > .47 ? "rose" : "dry"};
    const fleck = noise(u / 6, v / 5);
    const swale = noise(u / 153, v / 58) + .23 * grain + .15 * fleck;
    return {z, material:fleck > .915 || (shore < 77 && grain > .81) ? "shell" :
      swale > .985 ? "rose" : swale > .65 ? "dry" : "sand"};
  }


  // 岩壁の縦の割れ目と砂岩の層は別の方向に通す。水面の下には川底の色を使う。
  const terrain = {
    base:"land", color:colors.forest, floorColor:colors.sand, colors, walkableMaterials, sample, features:[],
    isWater:(u,v) => wet.has(sample(u,v).material),
    build(renderer,camera) {
      const grid = createFieldTerrainGrid(346, 3.5);
      const {half, area, width, cell} = grid, origin = 6;
      const palette = {}, names = [];
      for (const [name,hex] of Object.entries(colors)) {
        const code = parseInt(hex.slice(1),16);
        const ramp = [.73,.84,.93,1,1.08,1.17,1.26].map(k =>
          [code >> 16, code >> 8 & 255, code & 255].reduce((n,c) => (n << 8) + Math.min(255, Math.round(c * k)),0));
        const first = grid.ramp(...ramp);
        palette[name] = first + 3;
        names[first + 3] = name;
      }
      const levels = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
      const geology = new Uint8Array(area), column = new Uint8Array(area);
      let peak = origin;
      for (let row=0; row<width; row++) {
        const u = 500 + (row - half) * cell;
        for (let col=0; col<width; col++) {
          const v = (half - col) * cell, i = row * width + col;
          const {z,material,cliff=0} = sample(u,v);
          levels[i] = origin + Math.round(z / cell);
          peak = Math.max(peak,levels[i]);
          tops[i] = palette[material];
          sides[i] = wet.has(material) ? palette.lake : palette[material] - 2;
          geology[i] = cliff;
          if (cliff) column[i] = Math.floor(17 * noise(u / 13,v / 16) + 6 * hash(row,col));
        }
      }
      const {fissure,rock,rust,terra,quartz,reef,foam,spray,eddy} = palette;
      const beds = [rock,rock-1,rust,terra,terra+1,quartz,terra,rust,rust,rust-1,
        rock,rock,rock-1,rock-2,rust-2,rust,terra-1,rust,rock,rock,rock,rock-1];
      const surface = {...renderer,drawStack:(canvas,volume,angle,opt) =>
        renderer.drawStack(canvas,volume,angle,{...opt,surface:true})};
      const ground = bakeFieldTerrain(surface,camera,grid,origin,levels,tops,peak,(r,c,i,z) => {
        const kind = geology[i];
        if (!kind) return sides[i];
        const rag = column[i];
        if (kind === 1) {
          const layer = z + Math.floor((r + c * .22) / 19 + rag * .075);
          if (rag < 5 || (rag < 8 && z > 19 && z < levels[i] - 1)) return fissure + (rag % 3) - 1;
          return beds[layer % beds.length] + (rag < 10 ? -2 : rag > 16 ? 2 : 0);
        }
        if (kind === 2) return z <= origin + 2 ? reef - 1 : rag < 8 ? fissure : rock - (z % 4 === 0 ? 2 : 0);
        return rag > 13 ? foam : rag < 8 ? eddy : spray + (z % 5 === 0 ? 1 : 0);
      });
      ground.materialAt = (u,v) => names[tops[(half + Math.round((u-500)/cell)) * width + half - Math.round(v/cell)]];
      return ground;
    }
  };

  // 柱の外に垂れるヤシ葺き。柱の間には浜から用具を運び込める幅を残す。
  function churuata() {
    const p = [
      taper(0,-2,0,2,27,27,.86,"wood"), taper(0,-2,2,1,26,26,.86,"charcoal"),
      box(0,-7,8,19,6,6,"umber"), box(0,-7,12,20,7,1,"wood"),
      box(-3,-3,6,11,.9,3,"tea"), box(11,-3,6,3,.8,3,"deepTeal"),
      box(-6,-8,12,5,1.2,1,"foam"), oval(11,-8,13,2,2,2,"sun"),
      box(-15,-13,11,3,3,6,"deepTeal"), box(-14,-14,17,4,4,1,"iv")
    ];
    const posts = [[-11,18],[11,18],[23,8],[24,-8],[14,-17],[-1,-21],[-15,-17],[-24,-7],[-22,9]];
    for (let i=0; i<posts.length; i++) {
      const [x,y] = posts[i], [tx,ty] = posts[(i+1) % posts.length];
      p.push(rod(x,y,1,x,y,23,2.1,"umber"), rod(x,y,4,x,y,17,1.75,"tan"),
        rod(x,y,20,tx,ty,20,1.55,"umber"),
        rod(x,y,14,x+(tx-x)*.37,y+(ty-y)*.37,20,1.1,"tea"),
        rod(x,y,21,x*1.23,y*1.23,20,1.2,"tan"));
      if (i !== 0 && i !== 8 && i !== 1)
        p.push(rod(x,y,8,tx,ty,8,1.15,"wood"),rod(x,y,5,tx,ty,5,.8,"tea"));
    }
    // 舟を漕ぐパドルと救命胴衣は入口を避けて外柱に寄せる。
    p.push(rod(-22,11,2,-14,13,18,.85,"tan"), oval(-22,11,5,2.4,1,4,"gold"),
      rod(-26,7,2,-18,10,18,1,"wood"), oval(-25,7,5,2,1.6,4,"sea"),
      box(20,13,10,3.2,1,4,"sun"),box(19,14,11,.7,.5,3,"red"),
      rod(-11,18,18,11,18,18,1.3,"umber"),
      box(0,19,2,7,3,1,"tea"),box(0,17,3,6.5,5,.7,"tan"),
      rod(-11,18,4,-11,18,17,1.95,"gold"), rod(11,18,4,11,18,17,1.95,"gold"),
      taper(0,0,20,3,32,30,.89,"umber"),
      taper(0,0,21,10,33,22,.9,"tea"),
      taper(0,0,28,11,26,13,.89,"tan"),
      taper(0,0,36,11,16,3.5,.9,"tea"),
      taper(0,0,44,6,7,1,.9,"tan"));
    // 何層かに分けて葺いた葉束。軒と頂部で厚みや端の高さが違う。
    for (let i=0; i<50; i++) {
      const theta = i * Math.PI * 2 / 50, x = Math.cos(theta), y = .9 * Math.sin(theta);
      const tip = 19.6 + hash(5,i) * 2.5, reach = 32.3 + hash(i,4);
      p.push(rod(x*reach,y*reach,tip,x*25,y*25,28,1.3,hash(4,i) > .59 ? "gold" : "tea"));
      if (hash(i,7) < .52)
        p.push(rod(x*25,y*25,28,x*15,y*15,36,1.35,hash(i,16) > .35 ? "tea" : "tan"));
      if (hash(i,23) < .35)
        p.push(rod(x*15,y*15,36,x*6,y*6,44,1.25,"tan"));
    }
    p.push(taper(0,0,46,5,4,1,.88,"umber"),rod(0,0,49,0,0,52,1,"wood"));
    return p;
  }

  const fort = churuata();


  // モリチェヤシの長い葉柄と扇を別にする。葉先の裂片は同じ扇の根元に集まる。
  function moriche([x,y,h], leaves, fruit) {
    const p = [rod(0,0,0,x*.38,y*.25,h*.57,2.7,"umber"),
      rod(x*.38,y*.25,h*.55,x,y,h,2.2,"wood"),oval(x,y,h-1,5,4,5,"deepTeal")];
    for (const [u,v,z,w,tone] of leaves) {
      const r = Math.hypot(u,v), nx = v*w/r, ny = -u*w/r;
      const bx = x+u*.46, by = y+v*.46, bz = h+z*.55+5;
      p.push(rod(x,y,h,bx,by,bz,1.15,tone),
        rod(bx,by,bz,x+u*.78,y+v*.78,h+z*.82+3,w*.62,tone),
        rod(bx,by,bz,x+u,y+v,h+z,1.4,tone));
      for (const side of [-1,1]) {
        p.push(rod(bx,by,bz,x+u*.84+side*nx,y+v*.84+side*ny,h+z+.8,2.18,tone),
          rod(bx,by,bz,x+u*.92+side*nx*.47,y+v*.92+side*ny*.47,h+z+1,2.21,tone));
      }
    }
    p.push(oval(x,y,h+2,5.8,5.5,4.2,"moss"));
    if (fruit) p.push(rod(x,y,h,x-3,y+3,h-7,1,"wood"),oval(x-4,y+4,h-8,2.3,2.8,4,"redTile"),
      oval(x+3,y+5,h-6,2.6,2.5,3.4,"sun"));
    return p;
  }
  function canopy([x,y,h], boughs) {
    const p = [rod(0,0,0,x,y,h,2.9,"umber")];
    for (const [a,b,z,w,rise,tone] of boughs)
      p.push(rod(x,y,h-4,a,b,z,1.7,"wood"),
        oval(a,b,z-2,w,w*.82,rise,"deepTeal"),
        oval(a-1,b-1,z+rise*.32,w*.93,w*.74,rise*.83,tone));
    return p;
  }

  function furnish(scene,model) {
    function set(name,parts,u,v,size,angle=heading,stretch=1) {
      model(name,parts);
      scene.place(name,u,v,size,angle,undefined,stretch);
    }
    // 湖の下流側。木々の足元を抜ける道から受付へ出る。
    set("beach-almond",canopy([3,-4,15],[
      [-18,-6,21,14,10,"moss"],[15,-11,25,19,9,"moss"],[-8,10,23,17,10,"moss"],
      [17,11,32,15,8,"lime"],[-9,-8,38,20,12,"moss"],[5,1,46,12,6,"lime"]]),-182,73,1.51);
    set("river-bend",canopy([-4,0,18],[
      [-18,7,23,16,13,"moss"],[11,-7,29,19,16,"deepTeal"],[17,11,24,15,10,"moss"],
      [4,4,39,16,11,"moss"],[-9,-12,30,17,9,"lime"]]),-250,94,1.85);
    set("lake-bank",[
      oval(-11,-6,9,19,12,9,"deepTeal"),oval(11,7,10,22,14,10,"moss"),
      oval(-23,8,13,9,10,7,"lime"),oval(5,-9,19,14,12,10,"moss"),
      rod(-16,8,4,-25,9,22,2,"moss"),rod(-16,8,6,-13,3,27,2.5,"lime")],-166,-18,1.33,heading+60);
    set("upstream-palm",moriche([6,3,42],[
      [13,1,12,6,"lime"],[-11,-12,11,6,"moss"],[15,17,2,7,"moss"],
      [-22,12,3,6,"lime"],[-24,-4,-6,5,"moss"],[-9,19,-9,5,"moss"],
      [5,19,-4,6,"deepTeal"],[21,-7,-10,5,"moss"],[4,-20,2,7,"moss"]],true),-42,93,1.55);
    set("outlet-undergrowth",[
      oval(-16,5,8,17,13,8,"moss"),oval(7,-2,13,20,16,13,"deepTeal"),
      oval(14,-4,18,16,12,9,"moss"),oval(-4,9,13,12,8,7,"lime"),
      oval(-1,11,16,4,3,3,"red"),oval(-12,9,15,3,3,3,"gold")],-83,157,1.43,heading-30);
    set("north-terrace",canopy([1,-1,10],[
      [-18,3,18,12,8,"moss"],[9,5,24,20,9,"moss"],[-9,-11,30,15,11,"lime"],
      [4,2,35,11,8,"moss"]]),-119,5,1.12);
    set("rose-sand-palm",moriche([-6,-1,33],[
      [-4,18,2,5,"moss"],[-21,6,-6,5,"moss"],[-15,-12,2,6,"lime"],
      [11,-8,12,5,"lime"],[12,21,-4,6,"moss"],[21,4,-5,7,"moss"],[21,-10,-9,4,"deepTeal"]
    ],false),-102,-30,1.14);
    set("pink-bank-fern",[
      rod(0,0,0,1,-2,9,3,"moss"),rod(2,0,3,-16,4,13,3,"moss"),rod(3,0,3,13,8,16,3,"lime"),
      rod(3,0,4,17,-9,10,3,"deepTeal"),rod(2,0,2,0,7,20,3,"moss")],12,-151,1.24);
    set("paddle-boards",[
      rod(-13,-15,2,-13,14,2,4,"red"),rod(-13,-11,5,-13,4,5,1.6,"iv"),
      rod(-3,-15,3,-4,18,3,4.8,"sun"),box(-3,-3,7,2,7,.9,"tea"),
      rod(7,-13,2,11,16,2,4,"sea"),rod(10,5,6,11,14,6,1.5,"iv"),
      box(18,-9,3,3,4,3,"wood"),box(18,10,3,3,4,3,"wood"),
      rod(18,-19,7,18,18,7,1,"umber"),oval(18,19,7,2.5,5,1.1,"gold")],118,232,.96,heading+78);

    // 低い滝の間には濃い岸の林、岩壁の上には丈の低い植生だけを置く。
    set("hacha-canopy",[
      rod(1,0,0,-3,-6,17,3.5,"umber"),rod(-3,-6,12,-14,2,23,2.6,"wood"),
      oval(-15,1,24,17,13,10,"deepTeal"),oval(10,4,19,21,11,9,"moss"),
      oval(-4,-7,32,19,14,13,"moss"),oval(-6,7,33,12,10,8,"lime")
    ],169,-400,1.13);
    set("hacha-cane",[
      oval(-7,5,6,14,10,6,"deepTeal"),oval(5,-1,12,14,9,12,"moss"),
      rod(4,3,3,18,0,16,2.2,"moss"),rod(-2,3,4,-14,7,18,2.8,"lime"),
      rod(-6,1,5,-12,-2,25,2.1,"moss"),rod(1,-2,4,-1,9,22,2,"lime")
    ],209,-366,1.07);
    set("north-bend",[
      oval(12,-5,10,18,10,11,"moss"),oval(-15,-4,13,18,13,14,"deepTeal"),
      oval(0,9,13,19,10,10,"moss"),oval(-11,-5,23,14,8,11,"lime")
    ],359,-607,1.07);
    set("eastern-bank",[
      rod(3,-5,0,0,0,13,3,"umber"),oval(15,2,19,17,12,14,"moss"),
      oval(-13,1,16,19,13,14,"deepTeal"),oval(-8,0,25,19,12,12,"moss"),
      oval(4,5,34,12,10,7,"lime")],652,-696,1.18);
    set("islet-ceiba",canopy([-3,-5,17],[
      [-22,-2,28,10,9,"moss"],[7,-8,30,18,12,"moss"],[-9,11,27,15,10,"moss"],
      [15,8,22,17,8,"deepTeal"],[-5,-4,39,16,7,"lime"]]),448,-438,.84);
    set("hacha-margin",[
      oval(-12,4,9,15,12,10,"moss"),oval(12,-2,8,18,13,10,"deepTeal"),
      oval(1,-8,18,11,13,9,"moss"),rod(-19,5,5,-23,1,20,2,"moss"),
      rod(-19,5,4,-13,5,22,2,"lime")],432,-418,.81,heading+65);
    set("wadaima-copse",canopy([2,2,9],[
      [-15,3,19,14,12,"deepTeal"],[12,5,16,14,9,"moss"],[3,-8,29,16,13,"moss"]]),547,-437,.88);
    set("upriver-seedling",moriche([0,1,20],[
      [8,-6,9,4,"moss"],[12,9,4,5,"lime"],[-13,11,4,4,"moss"],[-15,-1,-2,4,"moss"],
      [0,14,-4,4,"deepTeal"],[16,0,-5,5,"moss"]],false),552,-459,.85);
    set("golondrina-spur",[
      oval(-9,-2,9,13,10,9,"moss"),oval(5,5,11,13,11,12,"deepTeal"),
      oval(11,5,17,9,7,8,"moss"),oval(1,2,20,8,7,4,"lime")],659,-415,.91);
    set("ucaima-jungle",canopy([1,0,14],[
      [-20,0,21,13,15,"moss"],[-3,-5,23,16,12,"moss"],[15,4,21,18,10,"deepTeal"],
      [8,11,24,11,8,"moss"],[5,-1,36,14,9,"lime"]]),842,-393,.97,heading+59);
    set("foot-of-tepui",[
      oval(-8,-4,8,23,16,10,"deepTeal"),oval(13,0,9,20,14,13,"moss"),
      oval(-18,0,14,14,11,11,"moss"),oval(-9,4,18,11,8,7,"lime")],900,-370,1.18);
    set("high-bank",canopy([5,-1,17],[
      [0,13,25,14,13,"deepTeal"],[14,1,29,18,11,"moss"],[-14,4,31,19,12,"moss"],
      [-9,-11,42,13,12,"moss"],[17,8,35,14,9,"lime"]]),951,-351,1.18,heading-22);
    set("inlet-palm",moriche([-3,4,32],[
      [-18,0,5,7,"moss"],[-11,8,11,6,"lime"],[3,15,8,5,"moss"],
      [16,11,-3,6,"moss"],[18,-2,3,6,"lime"],[-15,-14,-5,6,"deepTeal"],[8,-17,-8,5,"moss"]
    ],false),1005,-337,1.05);
    set("caño",canopy([0,3,9],[
      [-14,3,16,16,12,"moss"],[11,-6,22,20,10,"moss"],[12,9,14,13,7,"lime"]]),1042,-338,1.35);

    // 湖岸の木舟。船外機は船尾に、舷側を越えない高さに腰掛けを収める。
    set("curiara",[
      box(-3,0,1,26,5,1,"wood",1),box(-4,0,2,24,3,.8,"umber"),
      box(-4,0,3,24,2,.6,"deepTeal"),box(-28,0,4,1,5,3,"redTile"),
      rod(-28,-5,4,21,-5,4,1.7,"tea"),rod(-28,5,4,21,5,4,1.7,"tea"),
      rod(21,-5,4,32,0,7,1.8,"tea"),rod(21,5,4,32,0,7,1.8,"tea"),
      rod(-28,-5,6,21,-5,6,1,"gold"),rod(-28,5,6,21,5,6,1,"gold"),
      box(-31,0,4,1,1.7,4,"deep"),box(-31,0,10,3,2,2,"slate",1),
      box(-19,0,4,1,4,1,"tan"),box(-9,0,4,1,4,1,"tan"),box(5,0,4,1,4,1,"tan"),
      box(14,0,5,1,4,1,"tan")],103,-308,1.46,heading+105);

    // 客室棟の広い軒、両面の窓と湖側のテラス。庭に続く軒下にはハンモックが掛かる。
    const guest = [box(0,0,1,32,18,1,"stoneShade"),
      box(0,-2,3,32,18,1,"tan"),box(0,0,12,28,11,9,"iv"),
      box(0,0,20,30,12,1,"wood"),box(0,0,5,29,12,2,"tea"),
      box(-3,11,11,4,1.5,8,"umber"),box(-3,12,13,3,1,4,"deepTeal"),
      box(28,0,13,1,7,4,"wood"),box(29,0,13,1,5,3,"deepTeal")];
    for (const x of [-25,-9,9,25]) {
      guest.push(rod(x,16,3,x,16,21,1.1,"umber"),rod(x,-18,2,x,-18,21,1.2,"wood"),
        box(x*.74,-11,12,5,1,7,"deepTeal"),box(x*.74,-12,17,5,1,1,"sky"));
    }
    for (const x of [-18,14]) {
      guest.push(box(x,12,13,7,1,5,"wood"),box(x,13,13,6,1,4,"deepTeal"),
        box(x+2,14,13,.8,.6,4,"tan"),box(x-3,14,14,1,1,3,"sea"));
    }
    guest.push(rod(8,16,12,14,17,8,1.6,"sun"),rod(14,17,8,20,17,7,1.8,"red"),
      rod(20,17,7,26,16,13,1.4,"sun"),
      rod(-29,16,19,29,16,19,1.5,"wood"),box(0,-1,21,34,21,1.5,"umber",1));
    for (let z=0; z<12; z++)
      guest.push(box(0,-1,23+z,34-z*1.15,21-z*1.64,.8,z === 5 || z === 1 ? "tea" : "tan",.7));
    guest.push(rod(-22,-1,35,22,-1,35,1.6,"wood"),
      rod(-33,19,23,-21,0,35,1,"wood"),rod(33,19,23,21,0,35,1,"wood"));
    set("canaima-guest-wing",guest,150,456,1.9,heading+79);

    const terrace = [box(0,1,1,32,24,1,"umber"),box(0,1,3,32,24,1,"tea"),
      box(-22,0,10,6,13,7,"wood"),box(-22,2,18,7,14,1.6,"tan"),
      box(12,-11,6,11,3,2,"umber"),box(12,-11,8,12,4,1,"iv"),
      box(6,7,7,1.4,1.4,3,"wood"),oval(6,7,10,8,6,1,"tan"),
      box(20,8,7,1,1,3,"wood"),oval(20,8,10,6,6,1,"iv")];
    for (const y of [-19,21]) {
      for (const x of [-28,-9,12,28]) {
        terrace.push(rod(x,y,3,x,y,23,1.45,"umber"),
          rod(x,y,15,x+Math.sign(-x)*7,y,23,1.3,"wood"));
      }
      terrace.push(rod(-29,y,23,29,y,23,1.6,"tan"));
    }
    terrace.push(rod(29,-20,11,29,21,11,1,"wood"),
      box(0,0,24,34,26,2,"umber",1));
    for (let i=0; i<15; i++) {
      const rx = 34 - Math.max(0,i-4)*.9;
      terrace.push(box(0,0,26+i,rx,26-i*1.66,.8,i < 2 || i === 9 ? "wood" : "tea",.7));
    }
    terrace.push(rod(-26,0,41,27,0,41,1.5,"umber"),
      rod(-29,22,25,-24,0,41,1.5,"tan"),rod(31,23,25,24,0,41,1.5,"tan"),
      rod(30,-22,25,25,0,41,1.3,"tan"),rod(-24,0,43,24,0,43,1.5,"tea"));
    set("hill-dining-room",terrace,594,573,1.92,heading+78);

    // 庭の分かれ道。ラン、低いシダの株と木陰が上段の通路を囲む。
    set("hill-branch",canopy([-6,5,20],[
      [-15,-8,22,17,9,"deepTeal"],[9,-7,28,20,15,"moss"],[13,11,20,15,11,"moss"],
      [-19,8,32,14,12,"moss"],[2,0,45,19,14,"moss"],[-9,9,50,13,8,"lime"]]),66,451,1.78);
    set("low-garden",[
      oval(-11,-1,9,20,13,9,"moss"),oval(12,3,11,18,9,11,"deepTeal"),
      rod(-12,6,4,-21,1,19,2,"lime"),rod(-15,7,4,-12,0,25,2,"lime"),
      oval(4,0,19,13,10,8,"moss"),oval(10,6,22,3,3,3,"red")],39,327,1.39);
    set("blue-shade",canopy([3,0,12],[
      [-15,-5,15,18,12,"moss"],[17,-3,17,17,9,"moss"],[-3,11,25,15,9,"lime"]]),128,343,1.22);
    set("lodge-palm",moriche([4,-3,40],[
      [-21,6,4,7,"moss"],[-13,16,-6,6,"moss"],[-17,-16,-1,6,"deepTeal"],
      [-7,-11,13,7,"lime"],[11,-12,8,7,"moss"],[22,3,-2,6,"lime"],
      [19,18,-7,6,"moss"],[4,21,6,7,"moss"]],true),220,399,1.26);
    set("orchid-stumps",[
      rod(-16,-5,0,-12,-3,18,4,"wood"),rod(-12,-3,18,-21,-3,24,2.1,"wood"),
      rod(14,3,0,12,1,14,4,"umber"),oval(-13,2,13,9,6,6,"moss"),
      oval(13,3,10,10,8,5,"lime"),oval(-9,0,20,4,4,5,"pink"),oval(-16,1,18,4,3,3,"iv"),
      oval(14,3,18,5,3,4,"lil"),oval(10,0,16,4,3,3,"pink")],199,526,1.38,heading+81);
    set("branch-palm",moriche([-9,3,35],[
      [-18,2,-2,7,"deepTeal"],[-13,14,7,6,"moss"],[1,-13,13,7,"lime"],
      [18,-16,5,6,"moss"],[6,21,-4,6,"moss"],[23,8,2,6,"lime"],
      [15,-12,-10,5,"deepTeal"],[-16,-10,-10,4,"moss"]],false),363,431,1.48);
    set("bromeliads",[
      oval(-9,-3,7,16,13,7,"moss"),oval(15,3,8,13,14,8,"lime"),
      oval(-17,10,5,9,6,6,"deepTeal"),rod(-8,0,4,-17,3,19,3,"moss"),
      rod(-8,0,5,-5,0,22,2.3,"red"),rod(14,0,4,12,4,15,2,"sun"),
      rod(14,4,5,21,-2,17,3,"moss"),rod(-2,0,4,2,4,23,2.1,"lime")],356,361,1.19);
    set("porch-tree",canopy([3,-5,17],[
      [-13,6,19,18,10,"moss"],[14,-6,19,15,9,"moss"],[16,9,34,16,14,"moss"],
      [-11,-8,29,20,12,"moss"],[0,5,43,17,10,"lime"]]),444,451,1.46);
    set("fern-corner",[
      oval(-9,-5,5,18,12,6,"deepTeal"),oval(9,9,7,18,12,7,"moss"),
      rod(-15,0,2,-30,3,14,3,"lime"),rod(-12,0,4,-11,11,18,3,"moss"),
      rod(-13,2,3,-19,-8,21,2,"moss"),rod(12,5,5,18,12,14,3,"lime"),
      oval(6,6,15,3.4,3.4,5,"red")],495,381,1.08,heading-48);
    set("below-the-terrace",canopy([2,2,10],[
      [-17,7,16,13,9,"moss"],[15,-5,14,17,13,"moss"],[-5,-7,25,18,9,"lime"]
    ]),510,588,1.17);
    set("young-moriche",moriche([-3,2,27],[
      [-13,-9,7,5,"lime"],[1,-14,13,6,"moss"],[17,-8,2,5,"lime"],
      [18,12,-3,7,"moss"],[-18,0,-4,5,"moss"],[-8,14,5,6,"moss"]],true),690,515,1.33);
    set("garden-arch",canopy([0,-5,18],[
      [-18,4,31,16,11,"deepTeal"],[0,-11,34,17,14,"moss"],[18,7,27,15,12,"moss"],
      [11,5,43,18,11,"lime"],[-14,-2,41,16,12,"moss"]]),757,599,1.69);
    set("red-orchid",[
      rod(0,-2,2,8,1,15,5,"wood"),oval(-12,0,9,13,11,9,"deepTeal"),
      oval(5,-2,12,15,12,10,"moss"),oval(-7,3,17,7,5,4,"berry"),
      oval(3,7,20,4,4,4,"pink"),oval(9,1,21,6,5,5,"red")],837,527,1.46);

    // 浜向きの布の日よけと長椅子、脇には閉じたパラソル。
    const shade = [rod(-23,-13,0,-23,-13,20,1.15,"wood"),rod(-23,14,0,-23,14,18,1.15,"wood"),
      rod(23,-13,0,23,-13,20,1.15,"wood"),rod(23,14,0,23,14,18,1.15,"wood"),
      rod(-23,0,24,23,0,24,1,"wood")];
    for (let j=-4; j<5; j++) {
      const h = 24 - Math.abs(j)*(j > 0 ? 1.5 : 1.1);
      shade.push(box(0,j*4,h,26,2,1,"iv"),box(-22,j*4,h+1,1.7,2,.6,"tea"),
        box(22,j*4,h+1,1.7,2,.6,"tea"));
    }
    for (const x of [-12,12]) {
      shade.push(box(x,3,4,6,13,1,"tan"),rod(x-5,-11,3,x-5,-16,12,1,"wood"),
        rod(x+5,-11,3,x+5,-16,12,1,"wood"),box(x,-15,9,5,2,3,"foam"),
        box(x,5,5,5,9,.65,x>0 ? "sea" : "redTile"),box(x,10,2,5,1,2,"wood"),
        box(x,-9,2,5,1,2,"wood"));
    }
    set("shore-awning",shade,790,368,1.42,heading-102);
    set("side-chairs",[
      box(-13,2,4,6,14,1,"iv"),box(9,0,4,6,15,1,"tan"),
      box(9,-14,9,6,2,4,"iv"),box(-13,-13,8,6,2,4,"sea"),
      box(9,-5,6,5,8,1,"iv"),box(-13,5,6,5,9,1,"sea"),
      rod(-14,-15,0,-14,14,0,1,"wood"),rod(8,-16,0,8,15,0,1,"wood"),
      box(-13,-9,2,6,1,2,"wood"),box(9,-10,2,6,1,2,"wood"),
      box(-13,12,2,6,1,2,"wood"),box(9,12,2,6,1,2,"wood"),
      rod(24,-12,0,24,-12,20,1.3,"wood"),taper(24,-12,10,12,5,2,1,"iv")
    ],885,361,1.32,heading-86);

    // 上段の縁は古木の間に若木や低木が生える。浜の方だけ視界が開ける。
    set("right-palm",moriche([8,0,44],[
      [-8,0,12,6,"lime"],[-21,-9,7,7,"moss"],[-21,13,0,7,"moss"],
      [-7,20,-7,6,"deepTeal"],[5,18,7,6,"lime"],[20,5,2,7,"moss"],
      [11,-19,4,7,"moss"],[-5,-19,-8,6,"deepTeal"],[18,6,-12,5,"moss"]
    ],true),991,435,1.44);
    set("garden-end",[
      oval(-14,7,6,14,10,6,"moss"),oval(8,1,8,20,13,9,"deepTeal"),
      oval(-8,4,10,16,11,9,"lime"),oval(14,7,13,14,12,8,"moss"),
      oval(7,6,20,4,4,4,"pink"),oval(-4,2,18,4,3,4,"red")],900,521,1.2);
    set("jungle-edge",canopy([6,0,16],[
      [-17,-3,18,16,12,"moss"],[10,4,26,22,15,"deepTeal"],
      [16,-10,32,15,13,"moss"],[-6,7,34,17,12,"moss"],
      [7,4,43,14,11,"lime"]]),992,521,1.73);
    set("brake",[
      oval(-17,2,8,15,11,8,"moss"),oval(1,-4,13,17,14,13,"deepTeal"),
      oval(19,5,8,15,11,8,"moss"),oval(-2,4,20,13,9,8,"lime")],1089,466,1.43,heading+82);
    set("east-garden",canopy([0,-5,21],[
      [-14,-4,24,17,12,"moss"],[8,-9,30,21,13,"moss"],[-9,12,32,18,9,"moss"],
      [17,6,36,14,11,"lime"],[2,8,42,13,15,"moss"]]),1201,392,1.75);
    set("upper-corner",moriche([-8,1,43],[
      [-14,-12,8,6,"moss"],[-19,12,3,7,"lime"],[-2,22,-7,7,"moss"],
      [13,8,7,7,"moss"],[2,-13,14,6,"lime"],[19,-8,3,7,"moss"],
      [24,12,-12,4,"deepTeal"],[-16,-8,-13,4,"moss"]],true),1283,286,1.59);
    set("heliconia",[
      oval(-14,-5,10,18,12,10,"deepTeal"),oval(13,2,13,16,15,13,"moss"),
      rod(-7,5,3,-17,10,18,4,"moss"),rod(-8,0,5,-5,0,30,2.6,"lime"),
      oval(-4,-2,29,4,3,7,"red"),oval(11,6,20,5,4,4,"sun")],1366,240,1.51);
    set("southern-palm",moriche([3,-5,47],[
      [-19,0,7,7,"lime"],[-20,-13,-3,6,"moss"],[-11,17,5,7,"moss"],
      [-9,-9,12,6,"lime"],[22,1,-2,7,"moss"],[19,18,5,6,"moss"],
      [7,-15,8,6,"moss"],[3,17,-12,5,"deepTeal"]
    ],false),1387,118,1.69);
    set("inland-shore",canopy([7,-5,11],[
      [10,6,21,19,13,"deepTeal"],[-18,7,18,15,11,"moss"],[-7,-4,29,19,13,"moss"],
      [21,-9,25,11,12,"moss"],[6,4,38,16,10,"lime"]]),1397,65,1.53);
    set("kayak-store",[
      box(-8,13,2,15,2,2,"umber"),box(-8,-14,2,15,2,2,"umber"),
      rod(-17,-20,6,-17,22,6,4.3,"sun"),rod(-17,-22,6,-17,-27,8,2.2,"sun"),
      oval(-17,0,10,2.8,7,2,"umber"),oval(-17,14,10,2.5,5,1,"gold"),
      rod(-5,-21,6,-3,19,6,4.5,"red"),rod(-3,17,6,-2,26,9,2.3,"red"),
      oval(-4,-4,10,3,7,2,"umber"),oval(-5,-17,10,2.5,4,1.2,"sun"),
      rod(10,-19,3,16,17,3,4,"sea"),rod(16,17,3,17,22,5,2.3,"sea"),
      oval(11,-6,6,2.5,6,2,"deepTeal"),rod(24,-18,2,22,13,2,1,"wood"),
      oval(22,17,2,2.8,5,1.3,"tan")],1092,-92,1.48,heading+80);
    set("playa-south",moriche([-5,-3,42],[
      [-19,-2,6,7,"moss"],[-11,19,9,6,"moss"],[-1,17,-8,5,"deepTeal"],
      [12,17,4,7,"lime"],[24,6,0,6,"moss"],[9,-12,13,7,"moss"],
      [-13,-16,2,6,"lime"],[15,-15,-7,6,"moss"]],true),1283,17,1.50);

    // 庭の下段の地被と、木漏れ日の当たる樹冠の段差。
    set("wet-grove",canopy([1,4,18],[
      [-11,-9,30,17,12,"moss"],[12,3,27,20,11,"deepTeal"],[-14,8,22,18,13,"moss"],
      [12,-7,35,15,15,"moss"],[0,1,46,17,10,"lime"]]),169,650,1.67);
    set("pink-orchid-bed",[
      oval(-14,1,9,18,13,10,"deepTeal"),oval(8,4,8,14,11,8,"moss"),
      oval(20,-7,10,12,8,11,"lime"),oval(-10,-5,12,14,12,10,"moss"),
      oval(-21,0,15,5,4,6,"pink"),oval(-10,2,19,4,4,5,"iv"),oval(-1,-3,22,4,4,4,"pink"),
      rod(8,4,3,19,-2,26,2.5,"moss"),rod(12,2,4,11,9,21,3,"lime")
    ],249,644,1.46,heading+30);
    set("queen-moriche",moriche([7,2,45],[
      [-23,-2,4,8,"moss"],[-10,-14,9,7,"lime"],[-20,14,-7,7,"moss"],
      [-7,21,5,7,"moss"],[9,23,-3,7,"deepTeal"],[19,15,7,7,"lime"],
      [7,-14,12,7,"moss"],[20,0,-4,7,"moss"],[18,-15,-11,5,"deepTeal"],
      [-14,-18,-14,5,"moss"]
    ],true),307,721,1.68);
    set("crossing-bed",[
      oval(-14,1,12,18,12,13,"moss"),oval(14,-3,9,17,12,10,"deepTeal"),
      oval(-1,2,18,14,11,10,"moss"),rod(13,3,9,21,-6,23,3,"lime"),
      rod(14,3,9,23,12,15,3.1,"moss"),oval(9,2,18,4,4,5,"sun")
    ],415,629,1.24);
    set("forest-canopy",canopy([-7,5,22],[
      [-14,-7,32,20,11,"deepTeal"],[-19,9,37,15,17,"moss"],[6,11,27,17,12,"moss"],
      [13,-5,39,20,12,"moss"],[3,8,47,14,9,"moss"],[-9,-6,51,15,8,"lime"]
    ]),287,803,1.87);
    set("red-understory",[
      oval(-9,3,10,22,13,11,"moss"),oval(13,1,12,20,14,13,"deepTeal"),
      oval(6,8,22,16,9,11,"moss"),rod(-12,0,4,-18,-7,20,3,"lime"),
      rod(-6,0,4,-2,11,21,3,"moss"),rod(-8,1,5,-15,3,25,2.3,"red"),
      oval(12,8,27,6,5,5,"sun")
    ],399,808,1.71,heading+57);
    set("fallen-timber",[
      rod(-26,7,4,14,-6,4,4,"wood"),oval(-26,7,4,3,5,4,"tan"),rod(4,-3,5,14,5,14,2,"umber"),
      oval(15,-7,9,14,11,10,"moss"),oval(25,-4,8,9,9,6,"lime"),
      rod(-11,3,3,-17,1,19,3,"moss"),rod(-9,3,3,-4,-4,21,2.2,"lime"),
      oval(-4,-4,21,4,4,3,"pink")],474,838,1.46,heading+21);
    set("silk-tree",canopy([8,-2,20],[
      [19,-4,32,15,11,"moss"],[6,14,26,15,12,"deepTeal"],[-14,-9,25,19,10,"moss"],
      [-11,10,32,14,10,"lime"],[5,-3,44,21,12,"moss"]
    ]),405,954,2.08);
    set("twisted-root",[
      rod(-24,-12,3,-8,2,6,4,"umber"),rod(-7,2,6,17,-7,7,5,"wood"),
      rod(9,-5,6,18,-14,13,2,"wood"),rod(-7,1,4,-10,8,10,3,"umber"),
      oval(-15,-8,12,12,10,10,"moss"),rod(8,1,4,3,11,23,3,"moss"),
      rod(10,0,5,25,-1,22,3,"lime"),rod(12,2,5,13,1,34,2.1,"moss"),
      oval(14,2,32,4,3,6,"red"),oval(4,9,20,3,3,5,"sun")
    ],483,917,1.74);
    set("twin-leaf",moriche([-6,1,34],[
      [-20,9,-6,7,"moss"],[-12,16,7,8,"moss"],[-14,-7,13,8,"lime"],
      [9,-17,6,7,"moss"],[5,21,-7,8,"deepTeal"],[21,1,2,7,"lime"],
      [13,15,4,8,"moss"],[-18,-12,-9,7,"moss"]
    ],false),518,981,2.02);
    set("southwest-fringe",canopy([1,-1,13],[
      [-12,7,24,18,13,"moss"],[8,-5,19,21,11,"moss"],[16,8,33,14,14,"moss"],
      [-5,-10,37,18,11,"lime"]
    ]),683,973,1.72);
    set("courtyard-planting",[
      oval(-13,-7,9,19,14,10,"deepTeal"),oval(12,8,8,16,13,9,"moss"),
      oval(-7,6,14,16,12,12,"moss"),oval(17,-4,17,11,10,8,"lime"),
      oval(13,1,21,6,4,5,"red"),oval(6,4,22,4,5,5,"gold")
    ],556,709,1.42);
    set("terrace-shade",canopy([0,3,16],[
      [-19,2,19,14,11,"moss"],[-5,-9,32,18,10,"moss"],[7,11,24,21,13,"deepTeal"],
      [18,-3,29,15,11,"lime"],[-5,8,38,16,10,"moss"]
    ]),706,756,1.62);
    set("southern-garden",[
      oval(-6,-2,8,22,12,8,"moss"),oval(15,6,15,15,13,15,"moss"),
      oval(0,0,23,19,12,12,"lime"),oval(-21,-5,6,11,9,7,"deepTeal"),
      oval(4,0,33,6,5,4,"berry")
    ],832,693,1.59);
    set("orchid-tree",canopy([-3,3,13],[
      [11,-2,19,18,13,"moss"],[-16,5,27,15,11,"moss"],[-10,-7,25,20,12,"deepTeal"],
      [7,4,37,16,10,"moss"],[5,4,42,9,8,"pink"]
    ]),895,635,1.48);

    set("fan-bed",[
      oval(-7,-4,7,18,11,7,"deepTeal"),oval(14,2,9,17,12,9,"moss"),
      rod(-7,4,4,-25,-1,16,3,"moss"),rod(-7,4,4,-23,11,14,3,"lime"),
      rod(-7,4,4,-1,8,23,2.8,"moss"),rod(-4,4,6,-6,-3,25,2,"red"),
      oval(7,1,14,7,5,6,"lime"),oval(15,2,17,4,6,5,"red")
    ],596,348,1.3,heading+38);
    set("main-lawn",[
      rod(-8,2,4,-23,8,20,3.5,"moss"),rod(-8,0,3,-10,-6,24,3,"lime"),
      rod(-8,0,3,4,6,18,3,"moss"),oval(11,0,8,15,13,9,"deepTeal"),
      oval(17,-5,14,12,10,9,"moss"),oval(-5,0,5,11,7,5,"moss"),
      oval(-10,-4,25,3,4,5,"berry")
    ],1008,564,1.46);
    set("red-ginger",[
      oval(-8,0,8,20,14,8,"moss"),oval(12,6,7,14,11,8,"deepTeal"),
      rod(7,2,3,20,6,25,3.6,"moss"),rod(-2,3,2,-12,3,23,3,"lime"),
      rod(5,0,2,4,3,28,2,"moss"),oval(4,4,27,3.5,4,6,"red"),
      oval(-13,2,19,4,4,4,"sun")
    ],1242,344,1.62,heading-14);
  }


  // すべての落水の始点と終点は、その筋を切った地形と同じ縁と水位から求める。
  function cataracts(scene,ground) {
    for (const [i, {a,b,lip,drop}] of falls.entries()) {
      for (let u=a+4; u<b-3; u+=4.5 + 2 * hash(Math.floor(u),i)) {
        const mouth = bank(u), end = drop + 3 + 7 * hash(i,Math.floor(u));
        const z = ground.elevation(u,mouth);
        const point = (dist,h,drift=0) => [-dist,drift,h-z];
        const middle = i === 3 ?
          [point(6,lip),point(13,10.5),point(24,9,1),point(31,0,2)] :
          [point(2,lip-1),point(drop*.66+3,lip*.49),point(drop+1,-6)];
        const width = 1.45 + 1.4 * hash(72+i,Math.round(u));
        const points = [point(-6,lip+1),...middle,point(end,waterSurface+1,2)];
        scene.place("",u,mouth,1,heading,{type:"waterfall",width,points});
      }
    }
  }

  // 木舟や水際の葉を避け、水が見えるマスに短い反射を置く。
  function lagoonLight() {
    const pools = new Set(["deep","lake","pool","wine","umber","amber"].map(name =>
      parseInt(colors[name].slice(1),16)));
    let samples, dot, previous;
    return (ctx,view,t) => {
      if (t == null) return;
      if (view !== previous) {
        previous = view;
        const {width,height} = view, step = view.scale * 3.5;
        const pixels = ctx.getImageData(0,0,width,height).data;
        const mask = new Uint8Array(width*height);
        for (let j=0; j<mask.length; j++) {
          const k = j*4;
          if (pools.has(pixels[k]*65536 + pixels[k+1]*256 + pixels[k+2])) mask[j]=1;
        }
        samples = [];
        dot = fieldSeaPixel(view,mask);
        for (let row=0; row*step<height; row++) {
          const y = (Math.round(row*step)+Math.round((row+1)*step)) >> 1;
          for (let col=0; col*step<width; col++) {
            const x = (Math.round(col*step)+Math.round((col+1)*step)) >> 1;
            if (!mask[y*width+x] || noise(col/5,row*2) < .67) continue;
            samples.push([x,y,col*.43+row*1.83,1.05+.7*hash(Math.floor(col/5),row)]);
          }
        }
      }
      ctx.save();
      ctx.fillStyle="#ffd39f";
      for (const [x,y,angle,speed] of samples) {
        const bright = Math.sin(angle-t*speed);
        if (bright < .53) continue;
        ctx.globalAlpha = (bright-.53)*.7;
        dot(ctx,x,y);
      }
      ctx.restore();
    };
  }


  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:2, key:"venezuela", place:"ベネズエラ",
    name:"カナイマ湖とカラオ川の四つの滝",
    site:"ボリバル州カナイマ国立公園、カナイマ湖畔のカンパメント・カナイマ",
    landmark:"カンパメント・カナイマのチュルアタ。ヤシの葉でふいた丸い屋根の下で、カヤックを借りられる。",
    description:"うすい桃色の砂浜の先には、紅茶のような色のカナイマ湖が広がる。カラオ川は島の間を流れ、四つの滝になって湖に注ぐ。奥にそびえる、てっぺんが平らな山は「テプイ」と呼ばれている。",
    sources:[
      ["INPARQUES｜カラオ川の水色とカナイマ湖の砂","https://www.inparques.gob.ve/Parques%20Nacionales/canaima2.html"],
      ["Venezuela Tuya｜湖岸から望むテプイ、カラオ川の分流","https://www.venezuelatuya.com/canaima/index.htm"],
      ["Venezuela Tuya｜滝・水辺・宿泊施設の配置図","https://venezuelatuya.com/canaima/mapainteractivo.htm"],
      ["Mapa de Hotel VENETUR Canaima｜宿泊施設の位置","https://mapcarta.com/es/W280930686"],
      ["Mapa de Salto Hacha｜北側の落ち口","https://mapcarta.com/es/19625048"],
      ["Mapa de Salto Ucaima｜手前側の落ち口","https://mapcarta.com/es/N7042226746"],
      ["Campamento Canaima｜浜のチュルアタとカヤック受付","https://www.campamentocanaima.com/kayak-y-paddle"],
      ["Campamento Canaima｜吹き放ちの共用空間と湖への眺め","https://www.campamentocanaima.com/el-hotel"],
      ["Campamento Canaima｜庭と湖を向く客室の違い","https://www.campamentocanaima.com/habitaciones"],
      ["Campamento Canaima｜島への渡しとアチャ滝の水幕","https://www.campamentocanaima.com/saltos-hacha-sapo"],
      ["Fundación Empresas Polar｜チュルアタの架構図とヤシ葺き","https://bibliofep.fundacionempresaspolar.org/media/1280495/es_ciencia_13_e_arquitectura_indigena.pdf#page=1"],
      ["VENETUR｜湖岸の宿泊棟とハンモックのあるテラス","https://www.venetur.com/wp-content/uploads/2024/07/Catalogo-Oferta-Exportable.pdf#page=67"],
      ["Venezuela Tuya｜旧施設の名称と浜辺のバー","https://www.venezuelatuya.com/hoteles/mostrarhotel.htm?Campamento+Canaima=&HOTCode=WXRydjdHR2luYloyM214dGkzU1Qvdz09OjpSjrb9stCkN3s8oXz7PTKT"],
      ["Andorreando por el Mundo｜浜・高台の食堂とラン園の訪問記","https://andorreandoporelmundo.com/2024/12/guia-para-visitar-el-parque-nacional-canaima/"],
      ["MegaVenezuela｜到着便から見た四つの滝と台地","https://megavenezuela.com/turismo/canaima/fotos/la-laguna-y-sus-cascadas"],
      ["World of Waterfalls｜雨による水幕の幅とウカイマの急流","https://www.world-of-waterfalls.com/waterfalls/latin-america-canaima-lagoon-waterfalls/"],
      ["UNESCO｜カナイマ国立公園調査報告の卓状台地写真","https://whc.unesco.org/uploads/activities/documents/activity-331-35.pdf#page=10"],
      ["Guía de anfibios de Canaima｜砂岩の色と頂面の植生","https://www.iucn-amphibians.org/wp-content/uploads/sites/4/2018/11/AF-GuiaAnfibiosCanaima-LowRes.pdf#page=17"],
      ["Atlas de áreas protegidas｜カナイマの植生とモリチェヤシ","https://musguito.net.ve/anapro/Atlas_Areas_Protegidas_Venezuela/05d_Parque_Nacional_Canaima_Vegetacion.pdf#page=5"],
      ["Odontólogos de Hoy｜カナイマの浜と木舟クリアラ","https://www.odontologosdehoy.com/wp-content/uploads/2018/05/N12_Odontologos_de_Hoy.pdf#page=41"]
    ],
    terrain, fort, fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("churuata",fort,heading);
      furnish(scene,model);
      cataracts(scene,ground);
      const reflect = lagoonLight();
      return {...scene, terrain:ground, name:this.name, description:this.description,
        paintMotion(ctx,view,t) { reflect(ctx,view,t); scene.paintMotion(ctx,view,t); },
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"churuata",x,y,scale*fortScale); }};
    }
  }, sill * fortScale));
})();
