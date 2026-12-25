"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.60;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  // アパダーナの謁見殿には、門の四柱とは異なる釣鐘形の礎と双頭の柱頭を残す。
  function audienceHallRemains(){
    return [
      box(0,0,1.5,9,8,1.5,"slate"),oval(0,0,5,8,7,3,"tan"),
      "t 0 0 6 6 7 3.5 1 iv",oval(0,0,12,5,5,1.4,"tan"),
      "t 0 0 13 31 3.3 2.4 1 iv",rod(-2.4,0,13,-2.1,0,44,.63,"tan"),
      oval(0,0,45,5,5,2,"ash"),box(0,0,49,4,3,2,"tan"),
      oval(-5,0,53,6,4,3,"iv"),oval(5,0,53,6,4,3,"iv"),
      box(-9,0,56,3,3,4,"tan"),box(9,0,56,3,3,4,"tan"),
      rod(-11,0,56,-14,0,59,1.3,"slate"),rod(11,0,56,14,0,59,1.3,"slate")
    ];
  }

  function guardianBull(sign) {
    const x=sign*22;
    const p=[
      box(x,10,19,8,7,19,"tan",1),box(x,10,38,7,6,2,"ash"),
      box(x,19,2,10,13,2,"slate",1),oval(x,19,15,9,12,8,"iv"),
      oval(x,23,22,8,7,8,"tan"),box(x,28,23,6,4,6,"iv",2),
      oval(x,32,20,5,3,3,"wood"),box(x,31,25,4,1,1,"tea")
    ];
    for (const side of [-1,1]) {
      p.push(box(x+side*5,26,9,2,3,6,"iv"),box(x+side*5,26,4,2,3,1,"wood"),
        oval(x+side*3,31,24,1.3,1,1.4,"deep"),
        rod(x+side*4,27,26,x+side*10,26,31,1.9,"slate"),
        rod(x+side*10,26,31,x+side*9,25,36,1.25,"slate"));
    }
    return p;
  }

  function gateOfAllNations() {
    const p=[...guardianBull(-1),...guardianBull(1)];
    // 西口に近い一対、奥の折損した柱、東側の柱身と欠けた笠石。
    for(const x of [-19,19]){
      p.push(box(x,-6,2,6,6,2,"slate"),oval(x,-6,6,5,5,3,"tan"),
        rod(x,-6,7,x,-6,44,2.8,"iv"),box(x,-6,46,5,4,2,"tan"),
        box(x,-6,49,7,4,1,"ash"),oval(x-4,-6,51,4,3,2,"tan"),
        oval(x+4,-6,51,4,3,2,"tan"));
    }
    p.push(box(-19,-26,2,6,6,2,"slate"),oval(-19,-26,6,5,5,2,"tan"),
      rod(-19,-26,8,-19,-26,26,3,"iv"),box(-20,-26,29,2,3,1,"ash"),
      box(19,-26,2,6,6,2,"tan"),oval(19,-26,6,5,5,2,"iv"),
      rod(19,-26,8,19,-26,39,3,"iv"),box(19,-26,41,5,5,2,"tan"),
      oval(16,-26,44,5,3,2,"slate"));
    p.push(box(-28,-18,3,3,13,3,"slate"),box(28,-18,3,3,13,3,"slate"),
      box(0,15,0,10,13,.45,"tan"));
    return p;
  }

  // 西面の二翼階段は折り返しと胸壁まで同じ地形格子で積む。
  function persepolis(){
    const colors={procession:"#eee0bd",tread:"#eee0c3",path:"#ddc7a3", slab:"#ceb68f", joint:"#b29977", coping:"#b2a089",
      terrace:"#c6ac86", shade:"#8c7967", dusty:"#b8986d", gravel:"#c8ac81", lawn:"#8b9156", date:"#988754"};
    const walkableMaterials=new Set(["procession","shade","path","slab","joint","terrace"]);
    const {hash,noise}=createFieldTerrainGrid();
    function sample(u,v) {
      const a=Math.abs(v), fleck=noise(u/30,v/23), weather=noise(u/119,v/85);
      // 大判石の継ぎ目は階段の踊り場とアパダーナへ分かれる南口で切り替わる。
      const bed=Math.floor((v+47)/72);
      const courseWidth=83+Math.floor(63*hash(bed,37));
      const vertical=(u+1550+Math.floor(hash(bed,12)*courseWidth))%courseWidth<4;
      const joint=(vertical||Math.abs((v+47)%72)<3)&&fleck>.19;
      if(v< -228&&u> -55&&u<457){
        const stairs=Math.abs(u-191);
        if(stairs<51&&v> -498)return {z:0,material:stairs>43?"joint":joint?"path":"procession"};
        const remnant=Math.min(Math.abs(u-37),Math.abs(u-365),Math.abs(v+541));
        if(remnant<16&&v< -330&&weather+fleck>.71)
          return {z:4*Math.floor((fleck+.3)*6),material:remnant<9?"coping":"shade"};
        return {z:0,material:joint?"joint":weather>.49?"path":"terrace"};
      }
      if(u< -96 && v> -244){
        const eastChamber=Math.max(Math.abs(u+222)-76,Math.abs(v-184)-122);
        if(Math.abs(eastChamber)<14&&v>119&&fleck>.28)return {z:12,material:"coping"};
        return {z:0,material:weather>.6?"dusty":joint?"joint":"terrace"};
      }
      if (u<=472 || a<=216) {
        const outer=u>462 && a>210 || u>457 && u<473 && a>228;
        if(outer && (a>328 || u>700)) return {z:8,material:"coping"};
        const margin=u< -40 || a>750;
        const axis=Math.min(Math.abs(v), Math.abs(u-529));
        if (axis<56 && u>45 && u<620) return {z:0,material:axis>46?"shade":joint?"slab":"procession"};
        const ground=joint?"joint":fleck>.7||weather<.33?"slab":"path";
        return {z:0,material:margin?"terrace":ground};
      }
      if(u<=700 && a<=598){
        const course=u<=580;
        const k=clamp(Math.floor((a-241)/22),0,12);
        const z= a>=506 ? -48 : course ? -4*k : -96+4*k;
        const rail=u>=688 && a>=291 || a>584 || u>=568 && u<592 && a>240 && a<506 || u<484 && a>320;
        if(course && a<241) return {z:0,material:"procession"};
        if(rail) return {z:z+(a>506?24:16),material:a>506?"coping":"shade"};
        return {z,material:a>=506?joint?"joint":"tread":(a-241)%22<5?"shade":fleck>.35?"tread":"slab"};
      }
      if(a<292 && u<1300) return {z:-96,material:a>280?"joint":"tread"};
      const avenue=a<325 || u>900 && u<981;
      const garden=a>334 && u>710 && u<1245;
      return {z:-96,material:avenue?"gravel":garden?(weather>.42?"lawn":"date"):fleck>.58?"dusty":"gravel"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, features: [],
      isWater(u, v) { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 31;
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
          sides[index] = palette.shade + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        // 台地の擁壁には大きさの異なる切石が噛み合う。上段の小口だけを明るくする。
        const baked = bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(row,col,i,z)=>{
          const course=z<13?0:z<19?1:z<24?2:z<28?3:4;
          const depth=row+col;
          const length=14+Math.floor(18*hash(course,42));
          const block=Math.floor((depth+course*13)/length);
          if(z===13||z===19||z===24||z===28||(depth+course*13)%length===0)return sides[i];
          return sides[i]+1+Math.floor(hash(block,course)*3);
        });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      }
    };
  }
  const terrain=persepolis();
  const fort = gateOfAllNations();

  registerRegionalField({
    country: "asia", id: 23, key: "iran", place: "イラン",
    name: "ペルセポリス、諸国民の門と大階段",
    site: "イラン・ファールス州、ペルセポリスのテラス北西部。諸国民の門の西口と大階段上部の到着空間",
    landmark: "西口を守る二体の守護牛、石造の側柱、四本の柱と柱礎、二翼の大階段と踊り場",
    description: "西口の守護牛をくぐる石敷きが、テラス西面の二翼の大階段と上下の踊り場へ続く。欠けた牛の頭部を補い、門の背後には四柱と石積みを残した。戦闘用には大階段の高低差を側方へ寄せ、門から下部アプローチまでを平坦な石敷きとしてつないだ。",
    sources: [
      ["UNESCO 世界遺産センター｜人工テラス、大階段、記念門、守護牛、柱の遺構", "https://whc.unesco.org/en/list/114"],
      ["Institute for the Study of Ancient Cultures｜諸国民の門の三方の戸口と人頭有翼牡牛", "https://artsandculture.google.com/story/persepolis-isac-museum/KwVRKSxv_NfpLQ?hl=en"],
      ["Encyclopaedia Iranica｜四柱の正方形ホール、西口、東・南の出口、石ベンチ", "https://www.iranicaonline.org/articles/persepolis/"],
      ["シカゴ大学｜階段・アパダーナとの位置関係","https://isac-assets.s3.amazonaws.com/isac-publications/nn245_0.pdf?VersionId=4NItbpNS6c9cLzOtfLb_Kaz8UC44CfT8#page=7"],
      ["Smithsonian｜大階段と諸国民の門の図面資料", "https://archive.asia.si.edu/research/finding-aids/herzfeld.pdf#page=537"],
      ["Arts (MDPI)｜諸国民の門の修復史と現存部の検討", "https://www.mdpi.com/2076-0752/5/1/2"],
      ["フランス文化省｜テラス西側の庭園・公園・果樹園を含む開放的な景観", "https://archeologie.culture.gouv.fr/en/persepolis"],
      ["Wikimedia Commons｜諸国民の門の西面写真", "https://commons.wikimedia.org/wiki/File:Gates_of_All_Nations.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("persepolis-gate-west",fort);
      model("apadana-column",audienceHallRemains());
      model("apadana-break",[box(0,0,2,8,7,2,"slate"),oval(-1,0,6,6,6,3,"tan"),"t -1 0 8 12 4.5 3 1 iv",box(-3,0,21,2,3,2,"ash"),oval(9,4,3,5,4,3,"tan")]);
      model("apadana-foot",[box(0,0,2,12,12,2,"slate"),oval(0,0,5,10,10,4,"tan"),oval(0,0,8,6,6,2,"iv")]);
      model("bull-lintel",[box(0,0,4,29,9,4,"tan",2),box(-18,-1,11,9,8,5,"ash",1),
        oval(14,-2,8,12,6,6,"iv"),rod(19,0,10,25,3,17,2,"slate")]);
      // 南のアパダーナは礎盤、折損した柱身、高い柱を遺構の列に沿わせる。
      scene.place("apadana-column",236,-277,1.4,heading);
      scene.place("apadana-break",151,-277,1.34,heading);
      // 北端の梁は中ほどで割れ、アパダーナ側の端だけが台座に掛かる。
      model("broken-beam",[box(18,0,4,10,11,4,"tan"),
        rod(-24,5,5,16,0,13,5,"iv"),rod(-29,-8,3,-16,-7,4,3,"ash"),
        box(-21,4,6,6,6,3,"slate"),box(17,0,15,7,9,2,"tea")]);
      scene.place("broken-beam",395,-281,1.7,heading);
      model("southern-portico",[box(0,0,3,34,12,3,"tan"),box(-23,0,7,9,10,2,"iv"),
        rod(-23,0,8,-23,0,53,3,"ash"),box(-23,0,55,6,8,3,"tea"),box(-23,0,60,9,11,2,"tan"),
        oval(19,0,8,12,11,6,"slate"),rod(19,0,13,19,0,33,5,"tan")]);
      scene.place("southern-portico",323,-430,1.83,heading);
      model("collapsed-wall",[box(0,0,4,31,12,4,"tan"),box(-17,1,13,15,10,5,"ash"),
        box(-25,0,21,7,10,4,"iv"),box(19,11,9,10,16,2,"tea")]);
      scene.place("collapsed-wall",82,-366,1.63,heading+90);
      model("empty-socket",[box(0,0,3,15,17,3,"tan"),oval(1,0,6,9,9,2,"deep"),box(-10,12,9,4,7,4,"iv")]);
      scene.place("empty-socket",400,-510,1.39,heading);
      // 門の北側は通路の敷石に沿って石の腰掛けが壁に取り付く。
      model("north-stone-bench",[
        box(0,-9,9,33,5,9,"tan"),box(-23,-9,21,10,5,3,"ash"),
        box(0,0,5,32,7,2,"iv"),box(-24,0,2,5,6,2,"slate"),
        box(21,0,2,6,6,2,"slate"),box(28,2,10,4,10,4,"ash")
      ]);
      scene.place("north-stone-bench",316,381,1.59,heading+90);
      scene.place("bull-lintel",184,273,1.48,heading+76);
      model("stone-channel",[
        box(0,0,1,16,33,1,"slate"),box(-12,0,4,4,33,3,"tan"),
        box(12,-9,4,4,24,3,"tan"),box(0,27,6,16,5,5,"ash"),
        box(0,21,5,5,1,3,"deep"),oval(16,12,4,6,9,4,"tea")
      ]);
      scene.place("stone-channel",232,498,1.57,heading);
      model("north-threshold",[
        box(0,0,2,27,13,2,"iv"),box(-18,0,20,8,12,16,"tan"),
        box(-18,1,37,10,13,2,"ash"),box(-16,0,40,9,14,1,"slate"),
        box(-18,12,22,4,1,9,"wood"),box(18,-4,9,7,9,5,"ash"),
        rod(12,4,6,26,17,4,3,"tea")
      ]);
      scene.place("north-threshold",93,467,1.76,heading-90);
      model("door-jamb",[box(-3,0,3,22,11,3,"tan"),box(-13,0,20,7,10,17,"ash"),
        box(14,0,12,5,9,8,"tan"),box(-15,0,38,8,10,2,"iv")]);
      scene.place("door-jamb",328,623,1.64,heading);
      model("lost-capital",[oval(10,0,7,17,12,7,"tan"),box(-13,1,8,11,10,8,"slate",3),
        rod(12,-3,12,17,-4,21,2,"ash"),oval(0,-3,14,12,7,7,"iv")]);
      model("lintel-bed",[box(0,0,3,29,18,3,"tea"),box(-11,-6,7,16,9,4,"tan"),box(15,5,6,12,12,3,"ash")]);
      scene.place("lintel-bed",59,316,1.24,heading+90);
      scene.place("lost-capital",169,602,1.55,heading+28);
      scene.place("apadana-foot",403,467,1.45,heading);
      model("persian-cypress",[rod(0,0,0,0,0,24,2,"wood"),oval(0,0,28,10,11,24,"moss"),
        oval(-1,0,43,6,7,14,"moss")]);
      model("pistachio",[rod(0,0,0,2,1,15,2,"wood"),oval(-5,-2,18,13,14,12,"lime"),oval(6,2,20,14,12,14,"moss")]);
      scene.place("persian-cypress",759,-463,1.4,heading);
      scene.place("pistachio",825,462,1.57,heading);
      model("garden-court",[
        box(0,0,2,30,22,2,"tan"),box(0,0,5,25,17,1,"moss"),
        rod(-10,1,5,-7,4,24,3,"tea"),rod(-8,4,19,-21,5,28,2,"wood"),
        oval(-17,3,31,17,15,12,"moss"),oval(-3,4,36,14,15,9,"lime"),
        oval(17,-3,10,10,11,5,"lime")
      ]);
      scene.place("garden-court",792,565,1.74,heading);
      model("date-palm",[
        rod(0,0,0,4,2,39,2.5,"tan"),oval(3,3,39,8,7,5,"moss"),
        rod(4,2,40,-15,5,35,3,"lime"),rod(3,2,40,21,11,42,3,"moss"),
        rod(3,2,40,0,-16,36,3,"moss"),rod(4,2,40,-8,16,45,3,"lime"),
        rod(4,2,40,15,-10,47,3,"moss"),oval(8,5,34,4,3,5,"tea")
      ]);
      scene.place("date-palm",817,-559,1.8,heading);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "persepolis-gate-west", x + 59 * sine * scale, y - 59 * cosine * art.camera.pitch * scale, scale * fortScale);
        },
      };
    },
  });
})();
