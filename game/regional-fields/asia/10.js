"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.68;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 北東面の中央階段の根元を原点に置く。正面は +y、建物は x±35、y=-35..0、z=0..56 に収める。
  function urZiggurat() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));

    // 横に広い土台を奥へ重ね、背の高い塔ではなく段丘として読む。
    block(-35, 35, -35, -22, 0, 7, "clay");
    block(-32, 32, -33, -23, 7, 11, "tea");
    block(-28, 28, -31, -23, 11, 15, "tan");
    block(-24, 24, -29, -22, 15, 20, "clay");
    block(-20, 20, -27, -21, 20, 25, "tea");
    block(-16, 16, -25, -21, 25, 30, "tan");
    block(-12, 12, -24, -21, 30, 35, "clay");

    // 最下層の左右の控壁。中央と両脇の三連階段はここから独立して立ち上がる。
    block(-35, -30, -22, -5, 0, 12, "tea");
    block(30, 35, -22, -5, 0, 12, "tea");
    block(-30, -26, -19, -8, 0, 8, "clay");
    block(26, 30, -19, -8, 0, 8, "clay");

    // 三本の階段は手前 y=-2 から奥 y=-20 まで同じ勾配で上がる。
    const treadMaterials = ["tan", "clay", "tea", "tan", "clay", "tea"];
    for (let step = 0; step < 6; step++) {
      const y0 = -5 - step * 3;
      const y1 = -2 - step * 3;
      const z1 = 2.5 + step * 2.5;
      const centralHalf = 10.8 - step * 0.45;
      block(-centralHalf, centralHalf, y0, y1, 0, z1, treadMaterials[step]);

      for (const side of [-1, 1]) {
        const outer = side * (31 - step * 1.7);
        const inner = side * (18 - step * 1.1);
        block(Math.min(outer, inner), Math.max(outer, inner), y0, y1, 0, z1, treadMaterials[(step + 1) % treadMaterials.length]);
      }
    }

    // 三本の階段がそれぞれ読み取れるまま、一段高い横長の踊り場へ合流する。
    block(-19, 19, -23, -19, 15, 18, "tan");
    block(-16, 16, -25, -22, 18, 22, "tea");

    // 側面の低い控壁と暗い排水穴で、幅のある下層の奥行きを残す。
    for (const side of [-1, 1]) {
      block(side * 32 - 2, side * 32 + 2, -31, -22, 7, 15, "clay");
      block(side * 28 - 2, side * 28 + 2, -28, -20, 11, 19, "tea");
      block(side * 33 - 1.5, side * 33 + 1.5, -17, -10, 5, 9, "deep");
    }
    return parts;
  }

  function mudWall(k) {
    const parts = [box(0,0,3,30,8,3,"tea")];
    for (let i=0;i<5;i++) {
      const h = [7,9,12,11,9,6,8,9][(i+k)%8], x=-24+i*12;
      parts.push(box(x,0,h/2,6,7,h/2,"clay"),box(x,0,h,6,7,1,"tan"));
    }
    if (k===0) parts.push(box(-7,0,7,5,10,7,"tea"),box(-7,0,15,5,10,1,"tan"));
    return parts;
  }

  // エドゥブラルマハの煉瓦アーチ。低い脇壁の間から奥の暗がりが見える。
  function arch() {
    const parts = [box(0,-19,14,29,5,14,"tea"),box(0,-13,12,11,1,12,"deep")];
    for (const side of [-1,1]) {
      parts.push(box(side*25,0,13,5,22,13,"clay"),box(side*25,0,27,5,22,1,"tan"));
      parts.push(box(side*20,17,16,10,6,16,"tea"),box(side*21,22,12,7,3,12,"clay"));
      for (let i=0;i<6;i++) {
        const x=side*(11-i*2);
        parts.push(box(x,18,26+i,1.2,6,7,"clay"),box(x,18,33+i,1.2,6,1,"tan"));
      }
      parts.push(box(side*21,17,32,9,6,1,"tan"));
    }
    for(let i=0;i<4;i++) parts.push(box(0,30-i*4,1+i,10,2,1+i,"tan"));
    return parts;
  }
  function brickFall() {
    return [
      oval(-8, 0, 3.2, 11, 8, 3.2, "tea"), oval(4, -4, 4.6, 11, 8, 4.6, "clay"),
      box(10, 4, 4, 8, 6, 4, "tan"), box(-2, 7, 7, 7, 5, 2.5, "tan"),
      box(14, -5, 2.5, 6, 4, 2.5, "tea"),
    ];
  }

  // 各遺構の中心、半幅・半奥行き、軸の角度、基壇高。壁と地表で同じ座標を使う。
  const districts = [
    [234,443,195,116,7,12], [656,522,171,144,7,8], [1060,463,143,135,-11,8],
    [400,794,278,134,-6,16], [963,844,192,138,-6,12],
    [360,-412,304,134,-5,8], [892,-375,174,111,-5,12], [1280,-392,129,179,12,8],
    [662,-756,227,144,9,16], [-204,11,126,323,0,12],
  ].map(([u,v,w,h,angle,z]) => {
    const rad=angle*Math.PI/180, c=Math.cos(rad),s=Math.sin(rad);
    return {u,v,w,h,angle,z,c,s, point:(x,y)=>[u+x*c-y*s,v+x*s+y*c]};
  });
  function urTerrain() {
    const colors = {
      sand:"#d6bc8b",hard:"#c7ac7e",dust:"#dfc797",salt:"#ead5aa",
      board:"#ae8057",boardEdge:"#835d40",plank:"#bc9069",fired:"#c78c62",brick:"#ae704d",
      silt:"#c0a275",crumble:"#ad825e",wall:"#875843",ridge:"#a37958",
    };
    const walkableMaterials = new Set(["sand","hard","dust","salt","board","boardEdge","plank","silt"]);
    const {noise,hash} = createFieldTerrainGrid();
    function sample(u,v) {
      const a=Math.abs(v), grain=noise(u/22,v/24), broad=noise(u/148,v/99);
      const wind=noise((u+.42*v)/119,(v-.27*u)/19);
      const speck=hash(u,v);
      // 木道は一本の直線。階段の根元と平場の間に手すりや蹴上げを出さない。
      if (u>=76 && a<33) {
        const seam = u%20===0;
        return {z:0,material:a>=30 || seam ? "boardEdge" : hash(Math.floor(u/20),7)<.38 ? "plank" : "board"};
      }
      if (a>192 || u<27 || u>975) {
        for (const {u:cx,v:cy,w,h,z,c,s} of districts) {
          const dx=u-cx,dy=v-cy;
          if(Math.abs(dx)>w+123 || Math.abs(dy)>h+123) continue;
          const x=dx*c+dy*s, y=-dx*s+dy*c;
          const edge=Math.max(Math.abs(x)-w, Math.abs(y)-h);
          if (edge<12) {
            const course=Math.floor(y/14);
            const grout=Math.abs((x+course*12)%24)<3 || Math.abs(y%14)<2;
            const material = edge>-10 ? "brick" : grain+broad*.4>.82 ? "hard" : grout ? "crumble" : "fired";
            return {z,material};
          }
          const bank=edge+19*(grain-.5)+32*(broad-.5);
          if (bank<54) return {z:Math.round(z/4*(1-smooth(10,54,bank)))*4,
            material:bank<19 ? "ridge" : grain>.47 ? "crumble" : "silt"};
        }
      }
      const far = Math.max(a-220, -u-38, u-1090);
      const mound = smooth(12,124,far)*Math.max(0,32*broad+16*grain-17);
      const pale=wind>.78 && grain>.46;
      const footway = Math.abs(v - (65*Math.sin((u-86)/182)+u*.071))<18+grain*11;
      const material = speck<.025 ? "silt" : footway ? "hard" : pale ? "salt" :
        wind+.37*grain>.89 ? "dust" : broad+.43*grain<.44 ? "hard" : "sand";
      return {z:Math.floor(mound/4)*4,material};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.sand, floorColor: colors.sand, colors, walkableMaterials, sample, features: [],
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
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const index = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = ["board", "boardEdge", "fired", "brick", "plank", "hard", "dust", "silt"].includes(material);
          sides[index] = palette[paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _col, index, layer) => sides[index] + (layer % 4 === 0 ? 1 : 0));
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = urTerrain(), fort = urZiggurat();
  registerRegionalField({
    country: "asia", id: 10, key: "iraq", place: "イラク",
    name: "ウル、ナンナの大ジッグラトと聖域",
    site: "イラク・ディー・カー県テル・エル＝ムカイヤル、ウル考古都市の大ジッグラト北東面と聖域",
    landmark: "大ジッグラトの三連階段、控壁、傾斜した二段の泥煉瓦テラス",
    description: "ウルの大ジッグラトは、乾いた沖積平野に残る聖域の段状泥煉瓦建築である。戦場では北東面の三連階段の最下段から見学路へ出るようにし、手前にはエドゥブラルマハの煉瓦アーチ、奥にはナンナ中庭へ続く壁の跡を置いた。聖域の奥行きと階段の高さを縮め、板張りの見学路の両側には土に埋もれた基壇と崩れた煉瓦を残している。",
    sources: [
      ["UNESCO｜エドゥブラルマハの位置と煉瓦造のアーチ", "https://whc.unesco.org/document/169030#page=354"],
      ["UNESCO｜イラク南部のアフワール、ウルを含む文化的構成資産と乾いた沖積平野", "https://whc.unesco.org/en/list/1481/"],
      ["UNESCO｜ウルのジッグラト、聖域北東部、三連階段、控壁と傾斜外壁", "https://whc.unesco.org/document/169033#page=127"],
      ["UNESCO｜ウル聖域の平面図、ナンナ中庭、E-dub-lal-mah、周壁の位置", "https://whc.unesco.org/document/169034#page=101"],
      ["UNESCO｜ウルの現況写真と保全計画の全体平面図", "https://whc.unesco.org/document/205030#page=71"],
      ["UNESCO｜中央階段へ続く見学動線の現地写真", "https://whc.unesco.org/document/223567#page=20"],
      ["UNESCO｜ウルの大ジッグラト写真資料", "https://whc.unesco.org/en/documents/142102"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("ur-ziggurat", fort);
      for (let k=0;k<4;k++) model("ur-wall-"+k,mudWall(k*2));
      model("ur-arch",arch());
      model("ur-brick-fall",brickFall());
      const {hash}=createFieldTerrainGrid();
      for (const [index,site] of districts.entries()) {
        const {w,h,angle,point}=site;
        let serial=0;
        function spill(x,y,count) {
          for(let k=0;k<count;k++) {
            const t=k*2.4+serial,r=10*Math.sqrt(k);
            const [u,v]=point(x+Math.cos(t)*r,y+Math.sin(t)*r);
            if (u>27 && u<995 && Math.abs(v)<259) continue;
            scene.place("ur-brick-fall",u,v,.33+.37*hash(k,serial),heading+angle+47*k);
          }
        }
        function wall(x1,y1,x2,y2,size=1.16) {
          const length=Math.hypot(x2-x1,y2-y1), n=Math.max(1,Math.round(length/(60*size)));
          const facing=heading+angle+90+Math.atan2(y2-y1,x2-x1)*180/Math.PI;
          for (let k=0;k<n;k++) {
            const f=(k+.5)/n;
            const [u,v]=point(x1+(x2-x1)*f,y1+(y2-y1)*f);
            scene.place("ur-wall-"+((++serial+index)%4),u,v,size,facing,undefined,(length/n+1)/(60*size));
          }
        }
        // 外壁に入口と崩落箇所を残し、周囲の室を同じ軸で区切る。
        const near=site.v>0?-h:h,back=-near;
        const gate=index===0 ? 45 : Math.round((hash(index,10)-.5)*w);
        wall(-w,near,gate-31,near);
        wall(gate+31,near,w,near,.88);
        wall(-w,near,-w,back);
        wall(-w,back,w*.28,back,1.35);
        wall(w*.54,back,w,back);
        wall(w,back,w,near*.26);
        if (index===0) {
          scene.place("ur-arch",...point(-30,5),1.54,heading+angle);
          wall(-w,10,-82,10,1.44);
          wall(-85,10,-85,back);
          wall(72,back,72,47,.85);
        } else {
          const inner=back*(.28+.32*hash(index,9));
          const corner=w*(.06+.3*hash(index,18));
          wall(-w,inner,corner,inner,.94);
          wall(corner,inner,corner,back);
          const spacing=72+34*hash(index,3);
          for(let x=-w+spacing;x<corner-47;x+=spacing) wall(x,back,x,inner,.9);
          if(index%2) {
            wall(w-64,near,w-64,near*.28,1);
            wall(w-64,near*.28,w,near*.28,1);
          } else {
            wall(w,0,w*.58,0,.78);
            wall(w*.58,0,w*.58,back*.61,1.24);
            spill(w*.58,back*.65,9);
          }
        }
        spill(w*.41,back,16);
        spill(w,near*.14,13);
        spill(gate-37,near,6);
        spill(-w,back,9);
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "ur-ziggurat", x, y, scale * fortScale); },
      };
    },
  });
})();
