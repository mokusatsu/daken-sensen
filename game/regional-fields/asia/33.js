"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const fortScale = 1.55, doorForward = 25;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  // 川の西岸（寺域側）はわずかに蛇行する。水面は西門の奥にだけ置く。
  const riverEdge = v => -166 + 18*Math.sin((v+80)/287) + 8*Math.sin(v/79);
  const inRiver = (u,v) => u >= -910 && u <= riverEdge(v) && Math.abs(v) <= 1410;

  function watArunGround(){
    const colors={
      court:"#dacba5",tile:"#e4d9bd",joint:"#90785f",walk:"#c8ad7d",edge:"#ad936c",
      terrace:"#b68e70",paver:"#d0bd9c",street:"#887767",
      garden:"#7f985d",hedge:"#577b4d",flower:"#b88466",trunk:"#80634b",
      bank:"#ae9e77",river:"#4b8493",current:"#5d99a0",shallows:"#78aaa1",foam:"#bed6bd",
    };
    const wet=new Set(["river","current","shallows","foam"]);
    const walkableMaterials=new Set(["court","tile","joint","walk","edge","terrace","paver","street","garden","hedge","flower","bank"]);
    const {noise,hash}=createFieldTerrainGrid();
    const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    function sample(u,v){
      const broad=noise(u/137,v/169), fine=noise(u/31,v/38), grit=hash(Math.floor(u/4),Math.floor(v/4));
      const shore=riverEdge(v);
      if(inRiver(u,v)){
        const near=shore-u;
        if(near<12)return {z:-12,material:grit>.62?"foam":"shallows"};
        const rip=Math.sin(v*.12+u*.048)+Math.sin(v*.032-u*.071);
        return {z:-12,material:rip>1.25?"current":near<46?"shallows":"river"};
      }
      const side=Math.abs(v), backing=u-shore;
      if(backing<28)return {z:-4,material:backing<13?"bank":"joint"};
      if(backing<96)return {z:0,material:grit>.55?"walk":"paver"};
      const road=Math.abs(u-1008-.13*v);
      if(road<74)return {z:0,material:road>61?"edge":road<4&&v%72>31?"tile":"street"};
      if(u<53&&side>49&&side<389&&u>26)
        return {z:side<82?16:12,material:u>34&&u<47?"terrace":"tile"};
      // 主塔の囲いから北の仏殿へ。中庭は折れ曲がる白壁の内側だけに敷く。
      const hall=Math.max(Math.abs(u-346)-246,Math.abs(v-504)-165);
      const passage=Math.abs(u-357);
      if(Math.abs(hall)<10&&passage>45)return {z:16,material:hall<0?"terrace":"tile"};
      if(hall<0||passage<38&&v>221&&v<532)return {z:0,material:fine+.15*grit>.83?"walk":"paver"};
      const south=Math.min(Math.max(Math.abs(u-407)-238,Math.abs(v+357)-107),
        Math.max(Math.abs(u-752)-124,Math.abs(v+345)-68));
      if(u>184&&u<528&&v< -270&&v> -308){
        const post=Math.abs(u-190)%56<10;
        return {z:post?28:16,material:post?"tile":"terrace"};
      }
      if(south<0){
        if(south> -17&&Math.abs(u-585)>44)return {z:12,material:"tile"};
        return {z:0,material:grit>.64?"paver":"walk"};
      }
      const octagon=Math.max(Math.abs(u-365),side,(Math.abs(u-365)+side)*.71);
      if(octagon<225){
        if(octagon>209||Math.abs(octagon-137)<6)return {z:0,material:"terrace"};
        const petal=Math.hypot(u-365,v)*(1+.23*Math.cos(8*Math.atan2(v,u-365)));
        return {z:0,material:petal<43?"terrace":petal<67?"tile":octagon<137?"paver":"court"};
      }
      if(side<82||u<178&&side<400){
        return {z:0,material:side>70?"edge":grit>.83?"tile":"court"};
      }
      if(v>0&&Math.abs(u-748)<31&&v>222||v<0&&v> -462&&Math.abs(u-585)<36)return {z:0,material:"paver"};
      const lip=Math.abs(side-211);
      if(lip<11)return {z:0,material:"walk"};
      const border=clamp((side-276)/125,0,1);
      const leaf=noise((u+v)/32,(u-v)/35);
      const crown=border*clamp((road-73)/70,0,1)*(leaf*.28+broad*.41+fine*.53);
      if(crown>.44)return {z:4*Math.floor(21*(crown-.42)),material:crown>.81?"garden":leaf>.24?"hedge":"trunk"};
      if(side>224&&side<243&&u<906)return {z:8,material:grit>.81?"flower":"hedge"};
      return {z:0,material:broad+.33*grit>.86?"hedge":"garden"};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    return {
      base:"land",color:colors.court,floorColor:colors.court,colors,walkableMaterials,sample,features:[],isWater:inRiver,
      build(renderer,camera){
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 16;
        const palette={},values={},names=[];
        for(const [name,hex] of Object.entries(colors)){
          const rgb=Number.parseInt(hex.slice(1),16),channels=[rgb>>16,rgb>>8&255,rgb&255];
          values[name]=shades.map(shade=>channels.reduce((out,channel)=>(out<<8)|Math.min(255,Math.round(channel*shade)),0));
          const first=palette[name]=grid.ramp(...values[name]);
          values[name].forEach((_,index)=>{names[first+index]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area);
        let highest=origin;
        for(let row=0;row<width;row++)for(let column=0;column<width;column++){
          const index=row*width+column,u=500+(row-half)*cell,v=(half-column)*cell;
          const {z,material}=sample(u,v);
          heights[index]=origin+Math.round(z/cell);highest=Math.max(highest,heights[index]);tops[index]=palette[material];
          tops[index] += 3;
sides[index]=palette[wet.has(material)?"bank":material]+1;
        }
        
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_row,_column,index)=>sides[index]);
        baked.materialAt=(u,v)=>{
          const row=Math.round((u-500)/cell)+half,column=half-Math.round(v/cell);
          return row>=0&&row<width&&column>=0&&column<width?names[tops[row*width+column]]:null;
        };
        const waterColors=new Set([...wet].map(name=>values[name][3]));
        let priorView,mask;
        baked.waterMask=(ctx,view)=>{
          if(priorView===view)return mask;
          const pixels=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          mask=new Uint8Array(pixels.length);
          for(let index=0;index<pixels.length;index++){
            const value=pixels[index],rgb=((value&255)<<16)|(value&0xff00)|((value>>>16)&255);
            if(waterColors.has(rgb))mask[index]=1;
          }
          priorView=view;return mask;
        };
        return baked;
      },
    };
  }

  function prangGate(){
    const parts=[
      // 主プラーンを載せる白い三層の台座。門側へ張り出さないよう奥へ寄せる。
      box(0,-13,3,33,20,3,"tea",2),box(0,-14,7,29,18,2,"iv",2),
      box(0,-16,10,25,16,2,"foam",2),box(0,-17,13,21,14,2,"gold",1),
      taper(0,-14,15,12,15,12,1,"iv"),taper(0,-14,27,11,13,9,1,"foam"),
      taper(0,-14,38,10,10,6,1,"iv"),taper(0,-14,48,8,6,3,1,"tea"),
      taper(0,-14,56,5,3,1.4,1,"gold"),rod(0,-14,61,0,-14,62,.75,"ink"),
      // 四隅の小プラーンは中心塔より低く、門の肩越しに三本だけ見えるようにする。
      taper(-26,-2,11,17,8,4,1,"iv"),taper(-26,-2,28,9,4,1.2,1,"gold"),
      taper(26,-2,11,17,8,4,1,"foam"),taper(26,-2,28,9,4,1.2,1,"gold"),
      taper(-19,-25,10,15,6,3,1,"iv"),taper(-19,-25,25,8,3,1,1,"tea"),
      taper(19,-25,10,15,6,3,1,"foam"),taper(19,-25,25,8,3,1,1,"tea"),
      // 主塔の手前は、白壁と瓦屋根が連続する西門。門柱だけを孤立させず、中央の開口を低い冠屋根で示す。
      box(-19,8,6,13,8,6,"iv",2),box(19,8,6,13,8,6,"foam",2),
      box(-29,10,5,4,10,5,"iv",2),box(29,10,5,4,10,5,"foam",2),
      box(-19,7,14,14,10,1,"tea",1),box(19,7,14,14,10,1,"tea",1),
      box(0,7,15,35,4,1,"gold"),box(0,7,17,31,3,1,"red"),box(0,7,19,25,2,1,"tea"),
      box(0,17,7,8,5,7,"deep",1),box(0,17,15,11,7,1,"tea",1),
      box(0,17,17,9,6,1,"gold"),taper(0,17,18,7,5,1.2,1,"red"),rod(0,17,24,0,17,28,.7,"ink"),
    ];
    // 釉薬磁器の帯は塔の面に沿わせ、塔の外へ点を浮かせない。
    parts.push(box(0,-14,26,14,10,1,"gold"),box(0,-14,37,10,7,1,"lime"),
      box(0,-14,47,7,4,1,"red"),box(0,-14,55,4,2,1,"deep"));
    return parts;
  }

  function ubosot(){
    const parts=[
      box(0,0,7,36,20,7,"iv",2),box(0,-12,10,29,3,7,"deep",1),
      box(0,0,15,39,23,2,"tea"),box(0,0,18,37,21,1,"gold"),
      box(0,0,20,34,17,1,"red"),box(0,0,22,30,13,1,"tea"),
      box(0,0,24,25,9,1,"deep"),box(0,0,26,19,5,1,"gold"),
      box(0,0,31,11,8,5,"red",1),box(0,0,37,14,10,1,"tea"),
      box(0,0,39,11,7,1,"gold"),taper(0,0,40,8,6,1,1,"tea"),
      rod(-31,-15,4,-31,-15,22,1.4,"wood"),rod(-15,-15,4,-15,-15,22,1.4,"wood"),
      rod(15,-15,4,15,-15,22,1.4,"wood"),rod(31,-15,4,31,-15,22,1.4,"wood"),
      box(0,-18,22,39,3,1,"gold"),
    ];
    for(const x of [-25,-8,9,26]) parts.push(box(x,-21,10,4,1,5,"tea"),box(x,-22,16,3,1,2,"gold"));
    return parts;
  }

  function cloister(){
    const parts=[
      box(0,0,5,42,10,5,"iv",2),box(0,0,12,43,12,1,"tea"),
      box(0,0,14,40,11,1,"red"),box(0,0,16,35,8,1,"gold"),
      box(0,0,18,30,5,1,"tea"),box(0,0,20,22,2,1,"deep"),
      box(-30,-10,11,2,1,5,"wood"),box(-17,-10,11,2,1,5,"wood"),
      box(-4,-10,11,2,1,5,"wood"),box(10,-10,11,2,1,5,"wood"),box(25,-10,11,2,1,5,"wood"),
    ];
    return parts;
  }

  function northBodhi(){
    return [
      rod(0,0,0,-2,3,27,2.6,"wood"),rod(-2,3,20,-15,8,35,1.7,"tea"),rod(-1,2,22,15,-4,39,1.7,"tea"),
      rod(0,1,25,3,17,43,1.35,"wood"),oval(-13,8,39,16,14,12,"moss"),oval(14,-5,42,17,14,13,"lime"),
      oval(3,16,48,15,13,11,"moss"),oval(-1,0,54,18,16,11,"lime"),
    ];
  }

  function eastFrangipani(){
    return [
      rod(0,0,0,5,-3,20,2.1,"wood"),rod(4,-2,14,-12,-8,30,1.25,"tea"),rod(4,-2,15,16,5,31,1.15,"tea"),
      rod(4,-2,16,6,18,34,1.05,"wood"),oval(-10,-8,32,15,11,10,"lime"),oval(15,6,34,16,12,10,"moss"),
      oval(4,16,39,13,11,9,"lime"),oval(2,-1,43,14,12,9,"moss"),
    ];
  }

  function northHedgeWithUrn(){
    return [
      box(-3,0,2,34,13,2,"tea",2),oval(-23,-2,10,14,10,9,"moss"),oval(-6,1,13,13,12,12,"lime"),
      oval(13,-2,10,16,11,9,"moss"),oval(28,2,7,9,9,7,"lime"),
      taper(2,-1,2,8,5,3,1,"iv"),oval(2,-1,11,6,6,5,"red"),
    ];
  }

  function southTopiaryScreen(){
    return [
      box(0,0,2,33,14,2,"tea",2),oval(-25,0,9,11,10,9,"moss"),oval(-11,-3,15,13,12,14,"lime"),
      oval(7,4,13,15,11,12,"moss"),oval(23,1,8,12,9,8,"lime"),
      taper(4,0,2,9,4,2,1,"gold"),oval(4,0,12,5,5,4,"red"),
    ];
  }

  function southPlanters(){
    return [
      taper(-15,0,0,7,5,3,1,"tea"),oval(-15,0,8,7,5,5,"red"),
      box(2,0,3,8,6,3,"iv",1),oval(2,0,8,9,7,6,"lime"),
      taper(19,-3,0,5,4,2,1,"gold"),oval(19,-3,6,5,5,4,"red"),
    ];
  }

  function northPlanters(){
    return [
      box(-16,2,3,7,6,3,"tea",1),oval(-16,2,9,8,6,6,"lime"),
      taper(3,-2,0,8,5,2,1,"iv"),oval(3,-2,9,6,6,5,"red"),
      box(19,0,3,6,5,3,"gold",1),oval(19,0,8,7,6,5,"moss"),
    ];
  }

  function northBoundaryHall(){
    return [
      box(0,0,7,38,13,7,"iv",2),box(0,0,15,40,15,1,"tea"),box(0,0,17,36,13,1,"red"),
      box(0,0,19,30,10,1,"gold"),box(0,0,21,23,6,1,"tea"),box(0,0,23,14,2,1,"deep"),
      rod(-29,-11,5,-29,-11,19,1.2,"wood"),rod(-10,-11,5,-10,-11,19,1.2,"wood"),
      rod(11,-11,5,11,-11,19,1.2,"wood"),rod(30,-11,5,30,-11,19,1.2,"wood"),
      box(-20,-14,11,4,1,4,"lime"),box(0,-14,11,4,1,4,"lime"),box(20,-14,11,4,1,4,"lime"),
    ];
  }

  function riverLanding(){
    return [
      box(0,0,2,31,17,2,"tea",2),box(0,-10,4,27,8,2,"gold"),box(0,-18,6,23,4,2,"iv"),
      box(-24,7,5,4,10,5,"wood"),box(24,7,5,4,10,5,"wood"),
      rod(-27,15,4,-27,15,22,1.25,"tea"),rod(27,15,4,27,15,22,1.25,"tea"),
      box(0,15,23,31,3,1,"gold"),box(0,15,25,25,3,1,"red"),box(0,15,27,16,3,1,"tea"),
      taper(0,15,28,7,7,1,1,"gold"),
    ];
  }

  function southernSala(){
    return [
      box(0,0,3,23,19,3,"tea",2),rod(-18,-14,3,-18,-14,25,1.5,"wood"),
      rod(18,-14,3,18,-14,25,1.5,"wood"),rod(-18,14,3,-18,14,25,1.5,"wood"),rod(18,14,3,18,14,25,1.5,"wood"),
      box(0,0,25,27,22,1,"gold"),box(0,0,27,24,18,1,"red"),box(0,0,29,19,13,1,"tea"),
      box(0,0,31,13,8,1,"deep"),taper(0,0,32,8,7,1,1,"gold"),
      oval(-10,0,8,5,5,4,"iv"),oval(10,0,8,5,5,4,"iv"),
    ];
  }

  function roadsideGatehouse(){
    return [
      box(0,0,8,27,14,8,"iv",2),box(0,-10,9,10,2,7,"ink",1),box(0,0,18,31,18,1,"tea"),
      box(0,0,20,28,15,1,"gold"),box(0,0,22,23,10,1,"red"),box(0,0,24,16,5,1,"tea"),
      box(-22,12,11,3,1,5,"lime"),box(22,12,11,3,1,5,"lime"),taper(0,0,25,7,5,1,1,"gold"),
    ];
  }

  const terrain=watArunGround(),fort=prangGate();
  registerRegionalField({
    country:"asia",id:33,key:"thailand",place:"タイ",
    name:"バンコクのワット・アルンとチャオプラヤー川",
    site:"バンコク・ヤイ区、ワン・ドゥーム道路側の西門から主プラーンと川岸を望む境内",
    landmark:"西門の中央開口、色磁器を散らした白い主プラーン、四隅の小プラーンと河岸庭園",
    description:"ワン・ドゥーム道路側の西門から淡い石敷きへ出る。門の奥には色磁器の主プラーンと小プラーン、さらに東には河岸の庭とチャオプラヤー川が続く。北側の仏殿と南の低い回廊を、十レーンを保てるよう実際より近く低くまとめた。",
    sources:[
      ["UNESCO｜主プラーン、四隅の小プラーン、釉薬磁器","https://whc.unesco.org/en/tentativelists/6821/"],
      ["ワット・アルン公式｜西岸、道路と渡船からの経路","https://www.watarun.org/mapeng.html"],
      ["Temple and Community｜寺域、川岸、主プラーンと仏殿の配置","https://repository.tudelft.nl/file/File_10df9f5e-1daa-41ae-a9de-cdd1b5860c00#page=20"],
      ["タイ国政府観光庁｜道路側・船着場を分けた入場導線","https://www.tatnews.org/2020/01/tat-offers-an-updated-travel-guide-to-wat-arun-in-bangkok/"],
      ["タイ国政府観光庁｜主塔、色磁器、庭園の外観","https://image.mfa.go.th/mfa/0/uK8Kxy2oDV/E_Brochure_TAT_2024_English_Version.pdf#page=15"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("wat-arun-prang-gate",fort);
      function put(name,parts,u,v,size,angle=0,stretch=1){
        model(name,parts);
        scene.place(name,u,v,size,heading+angle,undefined,stretch);
      }
      put("landing",riverLanding(),-75,222,1.32,180);
      put("ordination-hall",ubosot(),347,503,1.85,180);
      put("north-wing",northBoundaryHall(),181,437,1.39,90);
      put("prayer-gallery",cloister(),348,-382,1.64,90,1.31);
      put("south-sala",southernSala(),568,-353,1.72);
      put("roadside",roadsideGatehouse(),784,-346,1.6,-90);
      put("tall-bodhi",northBodhi(),541,533,1.57);
      put("plumeria",eastFrangipani(),842,-503,1.36);
      put("north-urn",northHedgeWithUrn(),723,356,1.51,90);
      put("topiary",southTopiaryScreen(),95,-322,1.28);
      put("pots",southPlanters(),408,-241,1.4,90);
      put("terracotta",northPlanters(),241,286,1.31,90);
      const waterMotion=(ctx,view,time)=>{
        if(time===null) return;
        const mask=ground.waterMask(ctx,view),{width,height}=view;
        ctx.save();
        ctx.fillStyle="rgba(220,245,229,.46)";
        for(let y=1;y<height-1;y+=2) for(let x=(y&2)+1;x<width-1;x+=3){
          const index=y*width+x;
          if(!mask[index]) continue;
          const crest=Math.sin(x*.071+y*.121-time*2.1)+Math.sin(x*.029-y*.067+time*1.17);
          if(crest>1.68) ctx.fillRect(x,y,1,1);
        }
        ctx.restore();
      };
      const shiftX=sine*doorForward*fortScale;
      const shiftY=-cosine*doorForward*art.camera.pitch*fortScale;
      return {
        ...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){ scene.paintMotion(ctx,view,time); waterMotion(ctx,view,time); },
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"wat-arun-prang-gate",x+shiftX*scale,y+shiftY*scale,scale*fortScale);
        },
      };
    },
  });
})();
