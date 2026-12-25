"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 2.03;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };


  function lionStair(){
    const p=[box(0,-29,16,34,5,16,"wood",3),box(0,-29,34,28,5,4,"tea",2),
      box(0,-24,25,9,1,10,"ink"),box(0,-12,1,12,13,1,"slate")];
    for(let k=0;k<12;k++){
      const h=k+1;
      p.push(box(0,-k*2,h,9,1,h,"deep"),box(0,-k*2,2*h,9,1,.45,"tan"));
    }
    for(const dir of [-1,1]){
      const x=dir*21;
      p.push(box(dir*10,-12,8,1,12,8,"tea"),rod(dir*10,0,3,dir*10,-23,27,1.55,"clay"),
        oval(x,-17,13,12,11,18,"tea"),box(x,-19,13,10,8,12,"tea",4),
        oval(x,-9,7,13,9,10,"clay"),oval(x,-11,13,10,7,6,"tea"));
      for(let k=-1;k<=1;k++){
        const toe=x+dir*k*8,y=-4-Math.abs(k)*2;
        p.push(oval(toe,y,6,4.05,6,6,"clay"),oval(toe,y+3,4,3.35,4.1,4.1,"tan"),
          rod(toe,y+5,4,toe-dir,y+7,1,1.65,"tea"));
      }
    }
    return p;
  }
  function terrace(){
    const colors={path:"#c69160",brick:"#b0643d",dry:"#d4a571",dust:"#e4bf8d",flag:"#b58963",seam:"#976648",
      rust:"#a35538",flake:"#b96943",basalt:"#734737",streak:"#573f36",sun:"#d4854e",bark:"#614539",
      ochre:"#b98b39",leaf:"#898035",crown:"#646c35",grass:"#9f9e49",floor:"#795a36",scar:"#967147"};
    const walkableMaterials=new Set(["path","dry","dust","flag","seam","brick"]);
    const {noise,hash}=createFieldTerrainGrid();
    function sample(u,v){
      const fine=noise(u/31,v/24),worn=noise(u/102,v/127),grit=hash(u,v);
      const cut= -u-1+Math.min(115,Math.max(0,Math.abs(v)-95)*.57)+40*(worn-.5)+16*(fine-.5);
      if(cut>0 && (u<36||v< -217)){
        const depth=Math.floor(38*smooth(0,134,cut)+12*worn+3*fine);
        const glaze=noise(v/25,depth/55);
        return {z:depth*4,material:glaze>.76?"streak":glaze>.6?"basalt":depth%11<2?"sun":fine>.45?"rust":"flake"};
      }
      const edge=Math.abs(v-17*Math.sin(u/121))-238-40*(worn-.5)-14*fine;
      // 東側の縁は断崖。岩の切れ目を降りる石段はレーン外に収める。
      if(u<308&&u>64&&Math.abs(v)<140) return {z:0,material:(u+((v>>5)%2)*16)%44<4||v%32===0?"seam":"flag"};
      if(u<327&&Math.abs(v)>197&&Math.abs(v)<211)return {z:v>0?4:12,material:"brick"};
      const brink=224+33*Math.sin(u/136)+68*smooth(280,530,u)+22*worn;
      if(v>brink&&v>208&&u>51){
        const lip=v-Math.max(208,brink);
        if(Math.abs(u-512)<67&&v<540)return {z:-4*Math.min(14,Math.floor(Math.max(0,v-319)/15)),material:Math.abs(u-512)>53?"brick":"flag"};
        if(lip<16)return {z:4,material:"brick"};
        if(lip<164){
          const fracture=noise(u/17,(lip+u*.5)/37);
          const erosion=clamp((lip-16)/103,0,1);
          const fall=Math.min(14,Math.floor(erosion*(12+5*fine)+3*fracture));
          return {z:-4*fall,material:fracture<.25?"streak":fall===5||fall===8?"flake":fine>.55?"rust":"basalt"};
        }
        const stone=1-((u-352)/148)**2-((v-586)/114)**2;
        if(stone>0)return {z:-52+4*Math.floor(22*Math.sqrt(stone)),material:stone>.62?"sun":"rust"};
        const grove = noise(u/56+fine,v/72)*.7 + worn*.5;
        const gap = Math.abs(u-488+47*Math.sin(v/63))<38 || grove<.34;
        if(gap)return {z:-56+4*Math.floor(4*fine+4*worn),material:worn>.53?"floor":"crown"};
        const tuft = noise(u/23,v/26);
        return {z:-52+4*Math.floor(11*grove+10*tuft),material:tuft>.78?"ochre":tuft>.54?"grass":fine>.53?"leaf":"crown"};
      }
      if(v< -208&&u<729+66*worn){
        const strata=4*Math.floor(smooth(0,110,-208-v)*(1-smooth(469,780,u))*(28+9*worn+12*fine));
        return {z:strata,material:strata<24?"scar":fine>.68?"basalt":worn>.55?"rust":"flake"};
      }
      if(edge>6||u>1118+48*worn){
        const fall=Math.max(edge,u-1120);
        const outcrop=Math.max(...[[291,410,102,84],[740,-344,162,96],[962,486,110,201],[65,-332,142,89],[562,565,72,120]]
          .map(([x,y,a,b])=>1-((u-x)/a)**2-((v-y)/b)**2));
        if(outcrop>0)return {z:4*Math.floor((12+10*worn)*Math.sqrt(outcrop)+3*fine),
          material:outcrop>.75?"sun":fine>.71?"basalt":worn>.51?"flake":"rust"};
        const high=noise((u-v)/72,(u+v)/55);
        // 急斜面を下る落葉樹の林。巨石の輪郭より低い位置まで樹冠をつなぐ。
        const tangle=noise((u+v)/31,(u-v)/36);
        const canopy=smooth(7,126,fall)*(39*high+38*tangle+19*fine-26);
        if(canopy>3){
          const lit=tangle+.36*fine;
          return {z:4*Math.floor(canopy*.28),material:lit>.99?"ochre":lit>.74?"grass":high>.61?"leaf":"crown"};
        }
        return {z:4*Math.floor(smooth(6,170,fall)*(14*high+9*fine-12)),
          material:fall<50?"scar":high<.33?"floor":worn>.59?"ochre":fine>.52?"crown":"leaf"};
      }
      if(edge> -6)return {z:4,material:"brick"};
      if(u<176&&Math.abs(v)<87){
        return {z:0,material:(u+500)%32===0||v%20===0?"seam":"flag"};
      }
      const trace=Math.abs(v-38*Math.sin((u-163)/166))+39*(fine-.5);
      if(Math.abs(u-512)<56&&v>0)return {z:0,material:"flag"};
      return {z:0,material:trace<44&&u>=176?"dust":worn+.25*grit>.73?"path":fine+grit*.2>.86?"flag":"dry"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, features: [],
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
          // 岩壁の雨だれは崖上から続き、下の層で暗くなる。
          const rock = ["sun","flake","streak","rust","basalt"].includes(material);
          if (rock && z>16) {
            const stain = noise(column/7,row/21);
            sides[index] = stain<.36 ? palette.basalt : stain>.7 ? palette.flake : palette.rust;
          } else sides[index] = palette[material];
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, column, index, layer) => {
          const wall = sides[index];
          if (wall!==palette.rust && wall!==palette.basalt && wall!==palette.flake) return wall+1;
          const seam = (layer+Math.floor(3*Math.sin(row*.06)+column*.035))%11;
          return wall + (seam===0 ? 0 : layer>origin+14 ? 3 : layer>origin ? 2 : 1);
        });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain=terrace(),fort=lionStair();
  registerRegionalField({
    country:"asia",id:29,key:"sri-lanka",place:"スリランカ",name:"シーギリヤの獅子の足テラス",
    site:"シーギリヤ・ロック北面の獅子の入口",
    landmark:"三本の爪を持つ二つの前足とその間を上る階段",
    description:"赤茶けた岩壁の下、獅子の前足の間から北のテラスへ出る。階段を岩側に収め、乾いた林を見下ろす前庭を戦闘用に延ばした。",
    sources:[["考古局の階段の記録","https://archaeology.gov.lk/media/attachments/2022/08/27/symposium_proceeding_2022.pdf#page=160"],
      ["獅子のテラスの配置図","https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=153"],
      ["周辺図","https://www.jica.go.jp/Resource/project/srilanka/0701462/materials/pdf/map.pdf#page=1"],
      ["乾燥落葉林の調査","https://journals.sjp.ac.lk/index.php/fesympo/article/view/1422"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("sri-lanka",fort);

      model("dry-ebony",[rod(0,0,0,3,0,20,3,"wood"),rod(3,0,16,-13,1,31,2,"wood"),
        rod(1,0,13,14,6,24,2,"wood"),oval(-13,0,33,15,13,10,"moss"),
        oval(12,6,28,16,14,9,"lime"),oval(2,-9,37,17,13,10,"moss")]);
      model("fallen",[rod(-14,-6,3,4,6,5,3,"tea"),rod(0,3,5,9,-3,11,2,"wood"),oval(8,5,6,12,9,6,"sun")]);
      model("thorn",[oval(-5,-2,9,10,10,8,"moss"),oval(6,0,7,8,12,7,"lime"),rod(1,1,0,8,4,17,1,"tea")]);
      model("talus",[box(-7,-4,5,14,12,6,"tea",5),box(8,0,8,11,9,8,"clay",5),oval(5,9,3,8,8,4,"tan")]);
      scene.place("dry-ebony",824,-485,1.62,heading);
      scene.place("fallen",782,-250,1.5,heading-12);
      scene.place("thorn",686,292,1.55,heading);
      scene.place("talus",615,552,1.42,heading-35);
      model("broken-spur",[box(0,0,6,28,11,6,"wood",4),box(-12,1,13,15,10,4,"tea",3),
        box(15,4,11,11,9,3,"tan",2)]);
      scene.place("broken-spur",1046,-295,1.46,heading+90);
      // 岩の割れ目に沿って地面を抱くイチジク。地表近くで幹と気根が合流する。
      model("rock-fig",[
        box(0,0,6,18,13,7,"tea",5),rod(-28,3,0,-10,4,13,2,"tan"),
        rod(21,9,0,19,4,9,2,"wood"),rod(19,4,9,4,4,16,2,"wood"),
        rod(4,4,16,-8,5,30,4,"wood"),rod(-8,5,30,-27,3,29,2,"tea"),
        rod(-27,3,29,-28,3,0,1,"wood"),rod(-8,5,30,18,2,34,2,"wood"),
        rod(15,2,34,12,3,10,1,"tea"),oval(-16,2,33,19,15,8,"moss"),
        oval(12,5,36,22,19,9,"lime"),oval(2,-8,41,14,17,6,"moss")
      ]);
      scene.place("rock-fig",436,595,1.53,heading);
      // 崖下には折れた幹を横切る倒木と低いシダが残る。
      model("ravine-fork",[
        rod(-25,-6,4,23,4,10,5,"wood"),oval(-25,-6,4,2,5,5,"tan"),
        rod(15,3,9,27,11,22,2,"tea"),rod(15,3,10,17,-11,28,3,"wood"),
        rod(18,-11,27,28,-16,32,1,"wood"),rod(-9,1,7,-10,18,14,2,"tea"),
        oval(-16,-6,14,16,11,8,"moss"),oval(-8,14,13,12,12,6,"lime"),
        oval(0,-13,11,10,11,7,"moss")
      ]);
      scene.place("ravine-fork",746,554,1.8,heading);
      model("split-boulder",[
        box(0,-10,9,26,14,10,"tea",7),box(-9,-12,19,17,10,7,"clay",6),
        box(8,12,6,23,8,6,"tan",5),rod(1,1,10,-4,10,22,2,"wood"),
        oval(-5,7,24,11,12,9,"lime")
      ]);
      scene.place("split-boulder",1216,51,1.73,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"sri-lanka",x+8*sine*scale,y-8*cosine*art.camera.pitch*scale,scale*fortScale);}
      };
    }
  });
})();
