"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.68;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // アル＝ハズネの中央戸口を原点に置く。正面は +y、正面建築は x±35、y=-35..0、z=0..59 に収める。
  function treasuryFacade() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));

    // 下層。戸口の左右は暗く引き、六本の独立した柱で石の梁を受ける。
    block(-34,34,-34,-13,0,41,"clay");
    block(-10,10,-18,-4,0,22,"ink");
    for (const sign of [-1,1]) {
      const cx = sign*23;
      block(cx-10,cx+10,-14,-10,4,22,"tea");
      block(cx-4,cx+4,-11,-9,6,18,"deep");
      for (const pos of [13,23,32]) {
        const x=sign*pos;
        parts.push(taper(x,-4,4,16,2.7,2.25,1,"tan"));
        block(x-3,x+3,-8,-1,19,21,"iv");
        block(x-3,x+3,-8,-1,4,6,"ash");
      }
    }
    block(-35,35,-18,-1,21,23,"tea");
    block(-35,35,-18,0,23,25,"tan");
    block(-35,35,-18,0,25,26,"iv");
    for (let i=0;i<5;i++) block(-21+i*4,21-i*4,-13,0,26+i,27+i,i%2?"clay":"tan");

    // 上層の左右の破風は中央へ向かって高くなり、丸いトロスとの間に深い切れ目を残す。
    for (const sign of [-1,1]) {
      const x=sign*25;
      block(x-10,x+10,-32,-14,26,45,"tea");
      block(x-6,x+6,-14,-11,28,42,"wood");
      for (const j of [17,31]) parts.push(taper(sign*j,-7,26,16,2.7,2.2,1,"tan"));
      block(x-10,x+10,-18,-3,42,44,"iv");
      for (let i=0;i<6;i++) {
        const mid = sign*(25-i*1.5), r=10-i*1.5;
        block(mid-r,mid+r,-25,-2,44+i,45+i,i%2?"tan":"clay");
      }
    }
    parts.push(taper(0,-12,28,14,9,8,1,"tea"));
    for (const x of [-8,0,8]) parts.push(taper(x,x===0?-3:-7,30,12,2,1.8,1,"iv"));
    parts.push(taper(0,-11,42,3,11,11,1,"tan"),taper(0,-11,45,5,11,3,1,"tea"));
    parts.push(taper(0,-11,50,3,3,2,1,"tea"),oval(0,-11,55,3.6,3.6,3.5,"iv"),
      taper(0,-11,57,2,2,4,1,"tea"));
    // 側面は未加工の砂岩。庇より奥で、背後の岩層と同じ赤褐色の筋を残す。
    for (const side of [-1,1]) {
      const x=side*33;
      for (const [z,edge,stone] of [[5,-9,"tea"],[12,-14,"tan"],[18,-19,"tea"],[27,-11,"tan"],[32,-17,"clay"],[38,-10,"tan"]])
        block(x-2,x+2,-34,edge,z,z+2,stone);
      block(x-2,x+2,-34,-25,0,39,"clay");
      block(x-2,x+2,-33,-18,33,34,"tea");
    }
    // 前方の段は左右だけに残し、中央の敷居から十レーンへ平らに抜ける。
    for (const [left, right] of [[-35, -13], [13, 35]]) {
      block(left, right, -6, 0, 0, 3, "ash");
      block(left + 2, right - 2, -4, 0, 3, 5, "tan");
      block(left + 4, right - 4, -2, 0, 5, 7, "iv");
    }
    return parts;
  }

  // 風化した砂岩。硬い層の庇と丸みを帯びた岩脚を一つの断面にする。
  function outcrop(k) {
    const pieces = [oval(0,0,5,26,17,5,"tea")];
    const layers = ["clay","tea","clay","tan","clay","tea","tan"];
    for (let j=0;j<layers.length-k;j++) {
      const width = 23-j*1.8+(j%3===0 ? 3 : 0);
      pieces.push(box(2*Math.sin(j+k),0,7+5*j,width,width*.63,3,layers[j],5));
    }
    return pieces;
  }
  // 北西側で露出する岩面と、同じ岩面に刻む入口の中心。
  const tombs = [[482,-286,1.15],[564,-299,.82],[801,-263,1.22]];
  function cutTomb() {
    return [
      box(0,-5,16,24,7,16,"clay"),box(0,0,32,24,4,2,"tan"),
      box(0,0,35,20,3,1,"tea"),box(0,0,37,17,3,1,"tan"),
      box(0,3,11,7,1,11,"deep"),box(0,3,23,10,2,1,"tea"),
      ...[-17,17].map(x=>box(x,2,15,2,3,15,"tan")),
    ];
  }
  function erosionPile() {
    return [
      oval(-8, 0, 4, 11, 8, 4, "tea"), oval(4, -4, 5, 10, 8, 5, "clay"),
      oval(12, 4, 7, 8, 7, 7, "tan"), box(-2, 7, 11, 9, 7, 4, "tan", 2),
    ];
  }

  // +v 側はシクの狭い終端、-v 側はアウター・シクへ開く岩壁と歩道にする。
  function petraTerrain() {
    const colors = {
      trail: "#e0ae83", apron: "#d8a077", worn: "#e6ba8d", sand: "#ce906c", joint: "#c48365",
      rose: "#c3775d", peach: "#e59b71", salmon: "#b96453", stratum: "#a54d44",
      rock: "#995446", shadow: "#793d39", cliff: "#824043", wall: "#a1634e", deep: "#613640",
      dry: "#cc8566", dust: "#d4966d", rust: "#ae5545", vein: "#de906d",
    };
    const walkableMaterials = new Set(["trail", "apron", "worn", "sand", "joint", "dry", "dust"]);
    const {noise, hash} = createFieldTerrainGrid();

    function sample(u,v) {
      const a = Math.abs(v);
      const fine = noise(u/19,v/17), broad = noise(u/134,v/103);
      const channel = 32*Math.sin(u/125)+16*Math.sin(u/63);
      // シクの出口は南東へ折れ、反対側は北西のファサード通りに抜ける。
      const siq = Math.abs(v - (104 + .68*(u-921) + 72*Math.sin((u-937)/116))) -
        (63 + 133*(1-smooth(916,1250,u)));
      const outer = Math.abs(u-283 - 69*Math.sin((v+240)/118) + .08*(v+260)) -
        (86 + 68*(1-smooth(228,556,-v)));
      const bend = 32*Math.sin(u/88)+19*Math.cos(u/41)+23*Math.sin(v/65);
      const south = v - 306 - bend - 39*Math.sin(u/172);
      const north = -v - 283 + bend - 32*Math.cos(u/131);
      const rim = Math.max(south,north,u-1068+42*Math.sin(v/57),23-u+13*Math.cos(v/27));
      const cut = Math.min(rim, u>875 ? siq : Infinity, v < -115 ? outer : Infinity);
      const cracks = noise((u+.24*v)/36,v/104);
      let d = cut + 40*(broad-.5) + 13*(fine-.5);
      for (const [x,y,size] of tombs) {
        const delta = Math.abs(u-x)/size;
        if (delta<56 && v<-185) {
          const flat = (y-v)/size;
          d += (flat-d)*(1-smooth(25,56,delta));
          if (delta<=25 && flat>=0 && flat<83) d = Math.max(d,70+flat*.32);
        }
      }
      // 岩窟正面の背面・両肩に母岩を回し、基壇と岩壁の間の隙間をなくす。
      if (u<32 && a<154) {
        const shoulder = (25-u)*3.3 + 25*smooth(45,102,a);
        d += (Math.max(d,shoulder)-d)*(1-smooth(89,154,a));
      }
      const safety = Math.max(0, 38-u, u-971, a-200);
      if (d<=0 || safety===0) {
        // 前庭の踏み跡は二つの峡谷で細くなり、谷底の乾いた溝がシクの縁をたどる。
        const flow = Math.abs(v-channel-.19*(u-523));
        const path = Math.min(flow, u>948 ? Math.abs(siq+74) : Infinity, v < -110 ? Math.abs(outer+110) : Infinity);
        const stain = noise(u/88,(v-.23*u+fine*9)/14);
        const grit = hash(Math.floor(u/6),Math.floor(v/5));
        const trench = Math.abs(siq+20+8*fine);
        if (u>1010 && v>137 && trench<7) return {z:0,material:trench<4?"joint":"worn"};
        if (grit<.043 && stain<.59) return {z:0,material:grit<.013 ? "joint":"worn"};
        if (path<34+fine*29 && stain>.38) return {z:0,material:"worn"};
        if (d>-82 && stain<.26) return {z:0,material:"dry"};
        const material = d>-12 ? "joint" : d>-46 ? (fine>.5?"dry":"sand")
          : path<62+broad*45 ? (stain>.58?"worn":"trail")
          : stain<.21 ? "dust" : fine+broad*.36>.8 ? "trail" : "apron";
        return {z:0, material};
      }
      // 浸食溝を挟んで岩棚を積み、手前の高さは進軍路への投影に合わせて抑える。
      const rib = 26*cracks+10*fine+22*broad;
      const ledge = d + rib - 30;
      const cliff = (ledge<12 ? 4 : ledge<28 ? 13 : ledge<46 ? 29 : ledge<70 ? 63 :
        ledge<94 ? 85 : ledge<136 ? 110 : 130) * (.61+.42*broad+.25*cracks);
      const clear = u>960 || v>192 ? Math.max((v-199)*.43,(u-963)*.58) : 155;
      // シクの上では割れ目が谷を斜めに横切り、岩峰ごとに高さが変わる。
      const high = smooth(408,592,v);
      const split = Math.abs(Math.sin((u+.34*v+45*noise(u/110,v/128)+11*fine)/79));
      const shelf = high*(54*(noise(u/102,v/96)-.5)-60*(1-smooth(.025,.28,split)));
      const mouth = Math.max(0,siq)*.55 + 155*(1-smooth(870,1080,u));
      const height = Math.min(Math.max(cliff*.4,cliff+shelf),clear,safety*2.6,
        v>197 && u>870 ? mouth : 155);
      const z = Math.max(0,4*Math.round(height/4));
      const seam = (z + 12*Math.sin(u/72) + 9*Math.sin(v/58)+fine*7) % 40;
      const material = z<6 ? "dry" : cracks<.13 ? "shadow" : seam<5 ? "stratum" :
        seam<11 ? "vein" : broad>.63 ? "peach" : fine>.55 ? "salmon" : "rose";
      return {z,material};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.trail, floorColor: colors.trail, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 24;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) =>
            (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[first + index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const index = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[index] = z;
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const index = row * width + col, z = raw[index], name = names[tops[index]];
          tops[index] += 3;
          const paved = ["trail", "apron", "worn", "sand", "joint", "dry", "dust"].includes(name);
          sides[index] = palette[paved ? "wall" : name] + 2;
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        // 同じ高さの地層は別の岩にも続き、起伏に応じて少しずつ傾く。
        const strata = ["rust","rust","salmon","vein","rose","rose","stratum","rock","rose","salmon","salmon","peach"];
        const bands = new Uint8Array(area);
        for (let i=0;i<area;i++) {
          const u=500+(Math.floor(i/width)-half)*cell,v=(half-i%width)*cell;
          bands[i]=Math.round(12+3*Math.sin(u/72)+2*Math.sin(v/58)+noise(u/29,v/24));
        }
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _col, index, layer) => {
            if (layer < origin+2) return sides[index];
            const vein = strata[(layer+bands[index])%strata.length];
            return palette[vein]+(raw[index]-cell*(layer-origin)>65 ? 1 : 2);
          });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = petraTerrain(), fort = treasuryFacade();
  registerRegionalField({
    country: "asia", id: 9, key: "jordan", place: "ヨルダン",
    name: "ペトラ、アル＝ハズネとシクの出口",
    site: "ペトラ考古学公園、アル＝ハズネ前のシク終端とアウター・シクへの分岐",
    landmark: "アル＝ハズネの二層の岩窟正面、中央戸口、トロスと壺",
    description: "ペトラのアル＝ハズネは、砂岩のシクが開く前庭に岩壁を掘り込んだ二層の正面を見せる。戦場では中央戸口から前庭を通し、南東側へ狭いシク、北西側へ岩窟墓のあるアウター・シクが続くように距離を縮めた。両側の赤桃色の岩層は、岩棚と侵食の濃淡を残して進軍帯の外へ寄せている。",
    sources: [
      ["ペトラ開発観光地域局｜アル＝ハズネの岩窟正面、高さ、柱と上層の壺", "https://www.visitpetra.jo/en/Location/2"],
      ["ペトラ開発観光地域局｜シクからアル＝ハズネ、アウター・シクとファサード通りへ続くメイン・トレイル", "https://www.visitpetra.jo/en/Trail/1"],
      ["ペトラ開発観光地域局｜考古学公園の地図とアル＝ハズネの位置", "https://www.visitpetra.jo/PDF/Timeless%20Experience.pdf#page=9"],
      ["ヨルダン観光局｜赤橙色の砂岩に刻まれたアル＝ハズネの現地写真", "https://international.visitjordan.com/uploads/brochures/L%26W-English2022.pdf#page=15"],
      ["UNESCO｜ペトラ世界遺産", "https://whc.unesco.org/en/list/326/"],
      ["Mediterranean Archaeology and Archaeometry｜アル＝ハズネ正面の方位約65°", "https://www.maajournal.com/index.php/maa/article/download/369/301/582#page=8"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("petra-treasury", fort);
      for (const k of [0,2,4]) model("petra-ledge-"+k,outcrop(k));
      model("petra-tomb", cutTomb());
      model("petra-erosion", erosionPile());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      for (const [u,v,size] of tombs) {
        place("petra-tomb",u,v+4,size,along);
      }
      const {hash} = createFieldTerrainGrid();
      // 岩脚に沿う崩落片はまとまりごとに粒度と向きを変える。
      for (const [x,y] of [[-8,105],[27,183],[122,338],[287,334],[471,383],[648,345],
        [780,352],[904,343],[1010,308],[1172,-71],[1058,-232],[939,-278],
        [692,-284],[405,-359],[60,-246],[-29,-184]]) {
        for (let i=0;i<22;i++) {
          const a=i*2.4, r=21*Math.sqrt(i);
          const u=x+Math.cos(a)*r, v=y+Math.sin(a)*r*.64;
          const z=ground.elevation(u,v);
          if (u>37 && u<1015 && Math.abs(v)<217) continue;
          const size=.32+hash(x,i)*.66;
          if (v>0 && u>30 && v<222+1.8*(z+44*size)) continue;
          if (z>=60 || (z===0 && i%3) || tombs.some(([tu,tv])=>Math.abs(tu-u)<36 && Math.abs(tv-v)<52)) continue;
          const style = i%4===0 && z>0 ? "petra-ledge-"+(i%3*2) : "petra-erosion";
          place(style,u,v,size,along+hash(i,y)*110);
        }
      }
      // 尾根の上の転石は、四隅が同じ岩棚に載る平場を選ぶ。
      for (let i=0;i<520;i++) {
        const u=140+hash(i,41)*976,v=540+hash(i,57)*409;
        const z=ground.elevation(u,v), s=.5+hash(i,68)*.56, r=13*s;
        if (z<84 || hash(Math.floor(u/101),Math.floor(v/92))<.56) continue;
        if ([-r,r].some(x=>[-r,r].some(y=>Math.abs(ground.elevation(u+x,v+y)-z)>6))) continue;
        place("petra-erosion",u,v,s,along+hash(i,3)*146);
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "petra-treasury", x, y, scale * fortScale); },
      };
    },
  });
})();
