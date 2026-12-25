"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180, fortScale=1.83;
  // 入り口の二重の破風、川に向く回廊と木造展望塔。
  const fort=[
    "b -13 -4 2 22 19 2 0 wood","b -12 -10 11 21 12 7 0 iv",
    "b -12 2 11 19 1 5 0 wood","b -33 -11 12 1 8 4 0 deep",
    "b -12 -6 19 23 18 1 0 steel","b -12 -6 22 23 13 2 0 slate",
    "b -12 -6 26 22 6 2 0 steel","b 0 7 11 7 6 7 0 iv","b 0 13 10 4 1 6 0 deep",
    "b -20 14 8 15 1 1 0 tea","b 8 14 8 1 1 1 0 tea","b -34 -3 8 1 17 1 0 wood",
    "b 26 14 2 9 10 2 0 tea","b 26 14 17 5 6 13 0 tan",
    "b 26 14 29 8 8 1 0 wood","b 26 14 34 7 7 4 0 deep","b 26 14 39 9 9 1 0 iv",
    "b 26 14 41 9 9 1 0 slate","b 26 14 44 6 6 2 0 steel","b 26 14 47 2 2 1 0 slate"
  ];
  for(const x of [20,26,32])fort.push(`b ${x} 21 34 1 1 4 0 tan`);
  for(const y of [8,14,20])fort.push(`b 19 ${y} 34 1 1 4 0 tan`,`b 21 ${y} 17 1 1 13 0 wood`);
  for(const x of [-33,-25,-16,-7,7])fort.push(`b ${x} 13 11 1 1 7 0 tea`);
  for(const [x,w,y] of [[0,10,16],[-22,9,13]]){
    for(let i=0;i<w;i++)fort.push(`b ${x} ${y-7} ${19+i} ${w-i} 8 1 0 iv`);
    for(const d of [-1,1])fort.push(`l ${x} ${y+2} ${20+w} ${x+w*d} ${y+2} 19 1.3 wood`,
      `l ${x} ${y+1} ${22+w} ${x+(w+2)*d} ${y+1} 19 1 steel`);
  }

  // 各家の床の外縁と渡り板を別々に切り出し、軒下まで水を引く。
  const landings=[
    [-65,141,-310,224,0],[345,456,528,640,-8],[96,206,-439,-330,0],[176,360,295,458,4],[418,617,332,489,0],
    [732,904,291,447,4],[961,1194,329,527,0],[331,462,-435,-328,-4],
    [581,806,-460,-290,4],[907,1083,-384,-276,0],[1163,1325,-271,135,0]
  ];
  const links=[[28,117,-389,-207],[378,415,366,584],[222,277,202,355],[301,520,332,370],[516,567,204,372],
    [603,816,376,412],[806,872,201,367],[894,1025,368,403],[992,1060,200,361],
    [358,407,-360,-206],[452,593,-388,-349],[664,713,-315,-210],[789,949,-353,-310],
    [1003,1044,-310,-202],[1059,1214,-80,79],[1192,1246,94,465],[1148,1210,377,418]];
  const {noise,hash}=createFieldTerrainGrid();
  const river=new Set(["river","deepwater","shallows","glint"]);
  const tones={river:0x528883,deepwater:0x437577,shallows:0x749c8b,glint:0x91ae96,
    timber:0xa27856,honey:0xc69e73,oak:0xb18968,seam:0x896249,edge:0x704c3b,thick:0x956f55};
  function sample(u,v){
    const d=Math.abs(v);
    if(u>=-22&&u<=1070&&d<=217){
      const beam=d>207||Math.abs(d-194)<4||Math.abs(d-167)<3||Math.abs(d-63)<3;
      const plank=Math.floor((u+27)/24);
      const tint=hash(plank,Math.floor((v+165)/115))*.5+noise(u/80,v/87)*.5;
      return {material:beam?"thick":(u+28)%96<5?"timber":tint<.34?"timber":tint>.68?"honey":"oak",z:0};
    }
    for(const [a,b,c,f,z] of landings)if(u>=a&&u<=b&&v>=c&&v<=f)
      return {material:Math.min(u-a,b-u,v-c,f-v)<6?"edge":Math.floor(v/16)%3?"timber":"oak",z};
    for(const [a,b,c,f] of links)if(u>=a&&u<=b&&v>=c&&v<=f)
      return {material:Math.min(u-a,b-u,v-c,f-v)<5?"seam":"honey",z:-4};
    const current=noise((u+v*.8)/118,(v-u*.56)/29)*.47+noise(u/144,v/136)*.53;
    return {material:current>.8?"glint":current>.63?"shallows":current<.39?"deepwater":"river",z:-32};
  }
  const colors=Object.fromEntries(Object.entries(tones).map(([k,v])=>[k,"#"+v.toString(16)]));
  const terrain={colors,base:"land",floorColor:colors.oak,color:colors.oak,sample,features:[],
    walkableMaterials:new Set(["timber","honey","oak","seam","edge","thick"]),
    isWater:(u,v)=>river.has(sample(u,v).material),
    build(renderer,camera){
      const grid=createFieldTerrainGrid(412,3.5);
      const {cell,half,width,area}=grid;
      const names=[],palette={},wet=new Set(),wood=grid.ramp(0x483636,0x674539);
      for(const [key,rgb] of Object.entries(tones)){
        const base=palette[key]=grid.ramp(rgb-0x070707,rgb,rgb+0x070706);
        for(let t=base;t<base+3;t++){
          names[t]=key;
          if(river.has(key))wet.add(grid.pixelColors[t]);
        }
      }
      const heights=new Uint8Array(area),top=new Uint8Array(area),legs=new Uint8Array(area);
      for(let r=0;r<width;r++)for(let c=0;c<width;c++){
        const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell;
        const {material,z}=sample(u,v);
        heights[i]=10+Math.round(z/cell);
        top[i]=palette[material]+(hash(c,r)<.12?0:hash(c,r)>.88?2:1);
        legs[i]=Math.abs(u%44)<8||Math.abs(v%48)<8;
      }
      const surface={...renderer,drawStack:(ctx,sprite,angle,opts)=>renderer.drawStack(ctx,sprite,angle,{...opts,surface:true})};
      const g=bakeFieldTerrain(surface,camera,grid,10,heights,top,11,(_r,_c,i,z)=>
        z<=2?palette.deepwater+1:z>=heights[i]-2?wood+1:legs[i]?wood:0);
      g.materialAt=(u,v)=>names[top[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]];
      let saved,mask;
      g.waterMask=(ctx,view)=>{
        if(saved!==view){
          saved=view;
          const pixels=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          mask=Uint8Array.from(pixels,c=>wet.has(c));
        }
        return mask;
      };
      return g;
    }
  };
  registerRegionalField({
    country:"asia",id:39,key:"brunei",place:"ブルネイ",name:"カンポン・アイールの水上集落",
    site:"ブルネイ川のルロン・シクナ",landmark:"カンポン・アイール文化観光ギャラリー",
    description:"切妻屋根の文化観光ギャラリーから、川の上の木道へ進む。折れた板道を十列に拡幅し、両側の桟橋で高床の家々や船着き場に接続した。",
    sources:[["観光局の水上集落案内","https://www.bruneitourism.com/places/kampong-ayer/"],["文化観光ギャラリー","https://www.bruneitourism.com/places/kampong-ayer-cultural-and-tourism-gallery/"],["ルロン・シクナの散策図","https://www.bruneitourism.com/wp-content/uploads/2025/03/Kg-Ayer-Walking-Trail_compressed_2.pdf#page=2"],["広報局の対岸からの外観写真","https://www.information.gov.bn/wp-content/uploads/2026/04/KNK-2014.pdf#page=35"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("gallery",fort);
      const put=(name,u,v,size,turn,recipe)=>{
        model(name,recipe.split(";"));
        scene.place(name,u,v,size,heading+turn);
      };
      put("blue-veranda",269,389,1.79,0,
        "b 0 0 3 33 26 3 0 wood;b 0 -6 15 30 19 10 0 ice;b 0 13 14 24 1 6 0 deep;b -30 -6 16 1 10 5 0 steel;b 0 -4 26 34 25 1 0 iv;b 0 -5 29 33 19 2 0 sea;b 0 -5 33 32 12 2 0 sea;b 0 -5 37 30 5 2 0 moss;b 0 22 22 32 8 1 0 sky;b -30 26 14 1 1 8 0 tan;b 22 26 14 1 1 8 0 tan;b -17 14 15 2 1 9 0 iv;b 11 14 15 2 1 9 0 iv");
      put("green-lodge",519,417,1.91,0,
        "b 0 0 2 32 30 2 0 tea;b 1 -4 14 29 24 10 0 moss;b 0 21 13 6 1 9 0 wood;b -17 21 16 5 1 5 0 ice;b 17 21 16 5 1 5 0 ice;b -29 -5 15 1 15 5 0 deep;b -29 -6 15 1 1 6 0 tan;b 0 -5 25 34 27 1 0 deep;b 0 -5 28 29 24 2 0 clay;b 0 -5 32 22 19 2 0 clay;b 0 -5 36 16 13 2 0 tea;b 0 -5 40 10 7 2 0 tea;b 0 23 23 13 8 1 0 iv;b 0 24 26 8 8 2 0 clay");
      put("twin-gables",812,369,1.65,0,
        "b 0 0 10 32 26 10 0 tan;b 0 26 12 27 1 6 0 wood;b -32 -7 13 1 10 5 0 deep;b 0 28 9 8 4 9 0 iv;b 0 32 6 4 1 6 0 deep;b -16 0 22 18 28 2 0 steel;b -16 0 26 12 28 2 0 slate;b -16 0 30 6 28 2 0 steel;b 16 -3 22 18 26 2 0 ice;b 16 -3 26 11 26 2 0 steel;b 16 -3 30 4 26 2 0 slate");
      put("prayer-room",1084,427,2.1,0,
        "b 0 0 1 34 33 1 0 wood;b 0 -2 14 24 25 12 0 iv;b 0 23 11 6 1 9 0 tea;b -24 -2 14 1 16 5 0 sea;b 0 -2 27 30 30 1 0 tan;t 0 -2 28 14 30 6 1 moss;e 0 -2 43 6 6 6 gold;l 0 -2 47 0 -2 53 1 sun");
      put("jetty-shelter",397,-381,1.42,90,
        "b 0 0 2 23 29 2 0 tea;b 0 -19 7 17 5 3 0 wood;l -18 -21 4 -18 -21 27 2 tan;l 18 -21 4 18 -21 27 2 tan;l -18 19 4 -18 19 27 2 tan;l 18 19 4 18 19 27 2 tan;b 0 0 27 25 30 1 0 deep;b 0 0 30 25 21 2 0 moss;b 0 0 34 25 9 2 0 sea;l -24 0 37 24 0 37 1 iv;b 18 -2 10 2 20 1 0 iv");
      put("golden-balcony",698,-386,2.1,0,
        "b 0 0 3 33 27 3 0 tea;b 0 -5 16 31 20 11 0 sun;b -31 -5 16 1 14 6 0 wood;b 0 16 16 28 1 7 0 deep;b 0 22 12 32 2 2 0 iv;b 0 0 28 35 30 1 0 iv;b 0 0 31 32 23 2 0 red;b 0 0 35 27 16 2 0 clay;b 0 0 39 21 9 2 0 red;b 0 0 43 16 3 2 0 tea;b -24 24 17 1 1 11 0 iv;b 22 24 17 1 1 11 0 iv;b 1 24 17 1 1 11 0 tan");
      put("workshop",991,-332,1.76,0,
        "b -17 0 11 12 23 11 0 wood;b -29 -3 13 1 12 5 0 deep;b -16 0 24 17 26 2 0 steel;l 26 -21 0 26 -21 17 2 tea;l 26 21 0 26 21 17 2 tea;b 13 0 18 17 25 2 0 slate;b 1 0 21 7 25 1 0 slate;e 14 1 4 6 27 4 red;e 14 0 7 5 21 2 wood;b -19 27 5 9 4 5 0 tan");
      put("timber-store",1243,-153,1.96,0,
        "b 0 -16 9 30 7 9 0 wood;b -28 14 8 2 2 8 0 tea;b 26 14 8 2 2 8 0 tea;b 0 0 17 33 21 1 0 steel;l -26 3 3 18 3 3 3 tan;l -26 10 3 18 10 3 3 tea;l -25 6 8 19 6 8 3 wood;b 18 25 4 10 6 4 0 tea");
      put("river-steps",402,584,1.4,0,
        "b 0 0 1 34 23 1 0 tea;b -27 0 6 6 22 4 0 tan;b -27 13 16 2 2 10 0 wood;b -27 -13 16 2 2 10 0 wood;b -27 0 27 8 22 2 0 sea;b 14 -8 6 10 9 4 0 wood;b 0 13 5 7 8 3 0 tan");
      put("gallery-pier",148,-387,1.45,0,
        "b 0 0 2 32 26 2 0 tea;b 15 -10 13 13 13 9 0 sky;b 2 -10 13 1 9 5 0 deep;b 15 4 12 10 1 6 0 iv;b 15 -11 24 16 16 2 0 steel;b -17 -20 12 2 2 9 0 wood;b -17 -3 12 2 2 9 0 wood;b -12 -12 21 15 13 1 0 sea;b -10 11 7 16 4 3 0 tan;l -29 21 4 -29 21 31 2 wood;e -29 21 32 3 3 3 iv");
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"gallery",x+Math.sin(yaw)*47*scale,y-Math.cos(yaw)*art.camera.pitch*47*scale,scale*fortScale);
        },
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view);
          ctx.save();
          ctx.fillStyle="rgba(231,239,197,.47)";
          for(let y=1;y<view.height;y+=3){
            const phase=Math.sin(y*.13+time)*7+time*13;
            for(let x=0;x<view.width;x++){
              if(!mask[y*view.width+x])continue;
              if(Math.sin(x*.12+phase*.12+y*1.71)+Math.cos(x*.024-y*.034+time*.51)>1.84)
                ctx.fillRect(x,y,1,1);
            }
          }
          ctx.restore();
        }
      };
    }
  });
})();
