"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.43;
  const {noise}=createFieldTerrainGrid();
  const colors={road:"#747a79",join:"#898f8c",line:"#d8d4bf",walk:"#b4ada1",yard:"#aa967e",
    soil:"#9c815e",lawn:"#8da776",pine:"#526d54",shade:"#6f8b69",stone:"#99958b",brick:"#a36d55"};
  const main=u=>11*Math.sin((u-210)/197)-.024*(u-510);
  function sample(u,v){
    const n=noise(u/96,v/83),f=noise(u/15,v/13),d=v-main(u);
    let material=n>.59?"lawn":"yard",z=0;
    if(Math.abs(d)<57)material=Math.abs(d)>47?"walk":Math.abs(d)<3&&Math.floor(u/42)%3===0?"line":"road";
    if(Math.abs(u-566)<53&&v> -625&&v<620)
      material=Math.abs(u-566)>42?"walk":Math.abs(v)<64?"join":"road";
    if(u>510&&u<622&&Math.abs(v)>58&&Math.abs(v)<91)material="line";
    if(Math.abs(d)>61&&Math.abs(d)<95)material="walk";
    if(Math.abs(d)>95&&Math.abs(d)<300)material=f>.79?"lawn":"yard";
    if(Math.abs(v)>330)material=n>.54?"pine":n<.25?"soil":"lawn";
    if(Math.abs(v)>570)z=3.5*Math.min(8,Math.floor((Math.abs(v)-570)/42));
    if(Math.abs(u-566)<58&&Math.abs(v)>91&&Math.abs(v)<610){material=Math.abs(u-566)>43?"walk":"road";z=0;}
    const sideRoad=Math.min(Math.abs(v+386),Math.abs(v-386));
    if(sideRoad<23){material=sideRoad<15?"road":"walk";z=0;}
    if(Math.abs(d)<98)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.yard,floorColor:colors.road,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,405,19,[.73,.84,.93,1,1.08,1.18,1.27]);}};

  // 下志津新田の長屋門。中央の通り抜けと両脇の板壁を独立させる。
  const gate=[box(-32,-7,11,17,18,11,"wood"),box(32,-7,11,17,18,11,"wood"),
    box(-32,11,11,15,2,10,"deep"),box(32,11,11,15,2,10,"deep"),
    box(0,-10,25,53,23,3,"ink"),box(0,-10,29,52,21,2,"slate"),
    box(0,-10,33,49,18,2,"tea"),box(0,-10,37,46,14,2,"slate"),
    box(0,-10,41,42,9,2,"tea"),box(0,-10,45,37,5,2,"slate"),
    rod(-37,-10,47,37,-10,47,2,"ink"),
    box(0,13,21,10,2,2,"wood"),box(-13,10,10,2,2,20,"ink"),box(13,10,10,2,2,20,"ink"),
    box(0,15,1,11,4,1,"ash")];
  for(const x of [-45,-35,-24,24,35,45])gate.push(box(x,12,17,1,1,5,"iv"),box(x,-25,16,1,1,5,"iv"));
  for(const x of [-47,-42,-37,-32,-27,27,32,37,42,47])gate.push(rod(x,13,7,x,13,22,1,"ink"));
  for(const x of [-44,-33,-22,-11,0,11,22,33,44])gate.push(rod(x,12,26,x,13,30,1,"ink"));
  for(const y of [-21,-12,0,8])for(const x of [-48,48])gate.push(box(x,y,13,1,1,6,"ink"));
  const woodenHouse=[box(0,-6,13,27,20,13,"iv"),box(0,-6,28,31,23,2,"ink"),
    box(0,-6,32,29,18,2,"slate"),box(0,-6,36,26,11,2,"tea"),
    box(0,16,10,8,2,9,"deep"),box(-18,16,12,7,1,6,"sea"),box(18,16,12,7,1,6,"sea"),
    box(-18,-26,13,6,1,6,"sea"),box(17,-26,13,6,1,6,"sea")];
  const tileShop=[box(0,-5,12,28,18,12,"clay"),box(0,-5,26,31,21,2,"ink"),
    box(0,-5,30,29,16,2,"tea"),box(0,-5,34,27,10,2,"slate"),
    box(0,15,9,9,2,8,"deep"),box(-17,15,13,8,2,7,"sea"),box(17,15,13,8,2,7,"iv"),
    box(0,19,23,26,2,2,"gold"),box(0,-24,13,20,1,5,"sea")];
  const cornerHouse=[box(-12,-3,17,20,23,17,"iv"),box(18,-13,12,15,15,12,"wood"),
    box(-12,-3,36,23,26,2,"ink"),box(-12,-3,41,20,20,2,"red"),
    box(18,-13,27,17,17,2,"ink"),box(18,-13,31,14,11,2,"slate"),
    box(-12,22,11,9,2,10,"deep"),box(-27,5,23,5,1,8,"sea"),
    box(18,3,13,7,1,6,"sea"),box(-12,-28,20,12,1,8,"sea")];
  const stuccoHouse=[box(0,-6,15,24,20,15,"iv"),box(0,-6,31,26,22,2,"ink"),
    box(0,-6,36,24,16,2,"slate"),box(0,-6,40,20,9,2,"tea"),
    box(0,16,12,7,2,9,"deep"),box(-14,16,18,6,2,8,"sea"),box(14,16,18,6,2,8,"sea"),
    box(0,-27,17,11,1,7,"sea"),box(25,-6,17,1,9,8,"sea")];
  const oldPine=[rod(0,0,0,0,0,54,4,"wood"),rod(0,0,29,-27,0,40,2,"wood"),
    rod(0,0,33,31,-4,47,2,"wood"),rod(0,0,43,-17,2,59,1.5,"wood"),
    oval(-29,1,43,24,10,6,"moss"),oval(29,-5,50,26,11,7,"moss"),
    oval(-14,2,61,22,9,6,"lime"),oval(10,-3,67,24,10,7,"moss")];
  const bentPine=[rod(0,0,0,4,0,56,4.2,"wood"),rod(3,0,28,-34,3,45,2.1,"wood"),
    rod(3,0,37,28,-1,49,1.8,"wood"),rod(4,0,48,19,-4,65,1.8,"wood"),
    oval(-34,3,47,26,10,7,"moss"),oval(27,-1,53,24,9,6,"lime"),
    oval(18,-4,68,24,11,7,"moss"),oval(-5,1,72,16,8,5,"lime")];
  const forkPine=[rod(0,0,0,-1,0,50,4,"wood"),rod(-1,0,23,-31,2,56,2,"wood"),
    rod(-1,0,27,34,-3,50,2,"wood"),rod(-2,0,44,-17,2,67,1.8,"wood"),
    oval(-34,2,58,25,11,6,"lime"),oval(34,-3,52,26,11,7,"moss"),
    oval(-17,1,69,22,10,7,"moss"),oval(8,-1,74,21,9,6,"lime")];
  const lowPine=[rod(0,0,0,2,0,43,4.3,"wood"),rod(2,0,21,-35,0,33,2,"wood"),
    rod(2,0,25,34,3,39,1.9,"wood"),oval(-35,0,36,27,10,7,"moss"),
    oval(33,3,42,27,11,7,"lime"),oval(0,0,52,24,12,7,"moss")];
  const earthWall=[box(-72,0,8,63,5,8,"clay"),box(71,0,8,62,5,8,"clay"),
    box(-72,1,18,64,6,2,"iv"),box(71,1,18,63,6,2,"iv"),
    box(-72,1,22,65,7,2,"slate"),box(71,1,22,64,7,2,"slate"),
    box(0,0,12,4,7,12,"wood")];
  const gardenHedge=[box(0,0,3,72,7,3,"wood"),oval(-50,0,8,27,11,7,"moss"),
    oval(-16,0,10,28,12,8,"lime"),oval(21,0,9,32,11,7,"moss"),
    oval(54,0,10,23,10,7,"lime")];
  const roadsideInn=[box(-16,-6,17,27,24,17,"wood"),box(23,-16,12,18,17,12,"iv"),
    box(-16,-6,36,31,27,2,"ink"),box(-16,-6,41,29,21,2,"slate"),
    box(-16,-6,46,26,14,2,"tea"),box(23,-16,27,21,20,2,"ink"),
    box(23,-16,31,19,14,2,"red"),box(-17,20,12,14,2,11,"deep"),
    box(-17,23,27,29,4,2,"tea"),box(-17,26,30,23,2,2,"wood"),
    box(-48,-5,19,1,9,9,"sea"),box(41,-15,14,1,6,6,"sea")];
  for(const x of [-38,-26,-14,-2])roadsideInn.push(box(x,20,24,4,1,6,"sea"));
  const grainStore=[box(0,-7,2,22,20,2,"ash"),box(0,-7,23,20,18,21,"iv"),
    box(0,-7,10,22,19,9,"wood"),box(0,-7,46,24,22,2,"ink"),
    box(0,-7,50,22,16,2,"slate"),box(0,-7,54,19,9,2,"tea"),
    box(0,13,12,10,2,11,"deep"),box(0,13,33,9,1,7,"sea"),
    box(-20,-6,31,1,7,7,"sea"),box(20,-6,31,1,7,7,"sea"),
    box(0,16,42,19,3,2,"iv")];
  const openShop=[box(0,-5,12,36,18,12,"wood"),box(0,-5,26,39,22,2,"ink"),
    box(0,-5,30,37,16,2,"tea"),box(0,-5,34,33,9,2,"slate"),
    box(0,17,10,14,2,10,"deep"),box(-24,17,11,10,2,7,"sea"),
    box(23,17,11,10,2,7,"iv"),box(0,25,22,38,12,2,"red"),
    box(0,26,26,34,3,2,"tea"),box(0,-23,12,28,1,7,"sea")];
  const latticeHouse=[box(0,-7,14,36,20,14,"tea"),box(0,-7,30,39,23,2,"ink"),
    box(0,-7,34,37,17,2,"slate"),box(0,-7,38,31,10,2,"tea"),
    box(0,16,10,12,2,9,"deep"),box(0,19,22,34,4,2,"wood"),
    box(0,-27,17,23,1,8,"sea"),box(36,-7,16,1,8,7,"sea")];
  for(const x of [-32,-26,-20,-14,14,20,26,32])latticeHouse.push(rod(x,17,3,x,17,22,1.2,"wood"));
  const marker=[box(0,0,2,8,7,2,"ink"),box(0,0,5,7,6,2,"ash"),
    box(0,0,17,5,5,11,"ash"),box(0,0,29,7,6,2,"iv"),
    box(0,3,18,3,1,5,"ink"),box(4,0,18,1,3,5,"ink"),box(-4,0,18,1,3,5,"ink")];
  const hedge=[oval(-7,0,5,11,7,6,"moss"),oval(5,-2,7,11,9,7,"lime")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:17,key:"yotsukaido",place:"四街道市",
    name:"四街道十字路と旧街道の松並木",site:"四街道一丁目の地名発祥の十字路から下志津新田の近藤家住宅長屋門",
    landmark:"四方向に伸びる道、街道を示す石塔、松並木、板壁と中央の通り抜けを持つ長屋門",
    description:"四街道の名前のもとになった十字路には、四つの道を示す石塔があります。駅前の松並木や下志津新田の近藤家長屋門も、まちの歴史を伝えています。",
    sources:[["四街道市｜地名発祥の十字路と道標","https://www.city.yotsukaido.chiba.jp/miryoku/smile/rekishi_bunkazai/history/yotsuchimei.html"],
      ["四街道市住生活基本計画｜十字路と駅前の松並木","https://www.city.yotsukaido.chiba.jp/shisei/jigyoshamuke/bosyu/shuuryou/juuseikatsu.files/genkou.pdf#page=45"],
      ["文化遺産オンライン｜近藤家住宅長屋門の位置と造り","https://online.bunka.go.jp/heritages/region/12/12228"],
      ["四街道市｜四街道一丁目の路地と木造家屋","https://www.city.yotsukaido.chiba.jp/miryoku/machidori/machinokioku/index.files/machinokioku3.pdf#page=15"]],
    terrain,fort:gate,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.yard,art.camera.pitch);
      for(const [name,shape] of [["近藤家長屋門",gate],["板張りの家",woodenHouse],["瓦の商店",tileShop],
        ["角の二棟家",cornerHouse],["白壁の家",stuccoHouse],["旅籠風の家",roadsideInn],
        ["白壁の蔵",grainStore],["庇の広い商店",openShop],["格子の家",latticeHouse],
        ["街道松A",oldPine],["街道松B",bentPine],["街道松C",forkPine],["街道松D",lowPine],
        ["土塀",earthWall],["長い生垣",gardenHedge],["四街道道標",marker],["生垣",hedge]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      for(const [name,u,v,s] of [["旅籠風の家",173,-444,1.48],["瓦の商店",333,-445,1.54],
        ["角の二棟家",456,-449,1.49],["白壁の家",715,-448,1.6],["白壁の蔵",895,-452,1.47],
        ["格子の家",1071,-449,1.44],["角の二棟家",177,438,1.46],["旅籠風の家",339,440,1.46],
        ["庇の広い商店",730,439,1.5],["板張りの家",901,442,1.57],["白壁の家",1071,432,1.5]])
        put(name,u,v,s,v<0?heading+90:heading-90);
      put("四街道道標",502,324,1.16,heading);
      put("土塀",269,-311,1.06,heading+90);
      put("土塀",1000,311,1.05,heading+90);
      put("長い生垣",825,-313,1.06,heading+90);
      put("長い生垣",253,312,1.05,heading+90);
      for(const [name,u,v,s] of [["街道松A",76,-358,1.2],["街道松B",201,-366,1.07],
        ["街道松C",346,-355,1.15],["街道松D",476,-367,1.11],["街道松A",701,-358,1.13],
        ["街道松C",843,-370,1.09],["街道松B",990,-356,1.16],["街道松D",1159,-365,1.18],
        ["街道松B",91,362,1.09],["街道松D",429,356,1.12],["街道松C",689,524,1.11],
        ["街道松A",857,520,1.08],["街道松B",1157,362,1.14]])put(name,u,v,s,heading+u%21);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"近藤家長屋門",x,y,scale*fortScale);}};
    }},24*fortScale));
})();
