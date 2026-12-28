"use strict";

(() => {

  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading;
  const tower=[box(0,0,29,23,18,2,"wood"),box(0,-5,38,16,11,7,"tan"),box(0,-5,41,17,12,3,"deep"),
    box(0,-5,45,21,16,1,"tea"),box(2,-5,47,19,16,1,"moss"),box(5,-5,49,16,16,1,"moss"),
    rod(-16,-9,46,-16,-9,59,1,"steel"),rod(-21,-9,55,-11,-9,55,1,"iv"),box(-16,-9,59,2,2,1,"sun")];
  for(const x of [-17,17]){
    for(const y of [-12,12])tower.push(box(x,y,2,4,4,2,"ash"),rod(x,y,3,x,y,29,2,"wood"),rod(x,y,6,x,-y,27,1.5,"tan"),rod(x,y,6,-x,y,27,1.5,"wood"));
    tower.push(rod(x,17,31,x,17,37,1,"wood"),box(x,6,38,1,1,6,"iv"));
  }
  for(const x of [-9,0,9])tower.push(box(x,6,41,1,1,3,"wood"));
  tower.push(box(0,17,37,21,1,1,"tan"),box(0,17,33,21,1,1,"tan"),rod(-13,16,2,12,16,30,1,"tea"),rod(-13,25,2,12,25,30,1,"tea"));
  for(let i=0;i<10;i++)tower.push(box(-13+i*2.65,20,3+2.8*i,2,5,1,"tan"));
  function kapok(){
    const p=[taper(0,0,0,52,8,4,1,"wood"),rod(0,0,29,-21,6,52,3,"wood"),rod(0,0,34,23,-9,61,3,"wood"),rod(0,0,38,3,21,66,2,"wood")];
    for(const [x,y,z,rx,ry] of [[-22,6,54,24,19],[20,-7,61,26,21],[2,20,67,25,21],[-8,-4,70,21,19]])p.push(oval(x,y,z,rx,ry,15,"moss"));
    return p;
  }
  function galleryForest(){
    const p=[rod(-10,0,0,-11,0,34,3,"wood"),rod(10,1,0,11,1,27,2.5,"wood"),rod(0,-7,0,0,-7,21,2,"wood")];
    for(const [x,y,z,rx,ry,m] of [[-13,0,37,19,16,"moss"],[10,2,32,19,17,"lime"],[0,-8,26,18,15,"moss"],[-2,5,46,18,16,"moss"],[18,-4,42,16,15,"lime"]])p.push(oval(x,y,z,rx,ry,11,m));
    return p;
  }
  const grassTuft=[rod(-8,0,1,-15,4,14,1,"gold"),rod(-3,-4,1,-7,-8,16,1,"lime"),rod(4,2,1,12,9,15,1,"tea"),rod(10,-3,1,15,-8,13,.9,"gold")];
  const petroglyph=[box(0,0,8,22,15,8,"slate",4),box(7,-5,15,18,12,8,"tea",4),box(-11,5,17,11,8,5,"ash",3),
    oval(-5,15,17,5,1,5,"iv"),oval(8,15,19,4,1,4,"iv"),rod(-8,15,23,8,15,26,1,"iv")];
  const researchTent=[box(0,0,2,19,14,2,"tea"),taper(0,0,3,17,18,1,1,"iv"),box(0,13,6,5,1,5,"deep"),
    rod(-18,-10,2,-28,-18,2,1,"wood"),box(-28,-18,3,6,5,2,"sun")];
  const hide=[box(0,0,3,18,12,3,"wood"),box(0,-4,17,21,14,2,"moss"),box(0,-4,20,17,10,1,"tea"),
    ...[-14,14].flatMap(x=>[rod(x,-7,3,x,-7,21,1.7,"wood"),rod(x,7,3,x,7,21,1.7,"wood")]),box(0,13,11,9,1,7,"deep")];

  const colors={hay:"#d4b55d",reed:"#afb04d",fern:"#82983d",edge:"#547d3d",under:"#2d5a41",glade:"#42744a",dust:"#d3a265",soil:"#aa7849",sand:"#dfbc84"};
  const {noise}=createFieldTerrainGrid();
  const court=[490,-320];
  const facingCourt=(u,v,k)=>[u,v,k,Math.atan2(court[1]-v,court[0]-u)*180/Math.PI];
  const terrain={base:"land",color:colors.hay,floorColor:colors.hay,colors,features:[],walkableMaterials:new Set(["hay","reed","fern","dust","soil","sand"]),
    sample(u,v){
      const n=noise(u/95,v/67),g=noise(u/12,v/19),w=Math.sin(u/91+1.6*n);
      const rim=Math.max(-v-295+102*w+45*Math.cos(u/48),v-455+94*Math.cos(u/133)+78*w,u-1110+64*Math.sin(v/57))+(g-.5)*23;
      const fold=Math.sin((v+u*.3)/27+n*5)+n+g*.6;
      const track=Math.abs(v-86*Math.sin((u-103)/152)-29*Math.cos(u/62)+g*6);
      let material=fold<.1?"fern":fold<1.28?"reed":"hay",z=0;
      if(Math.abs(v)>207||u>1080){
        z=Math.floor(Math.max(0,rim*(.7+n*.46))/52)*7;
        if(rim>0)material=rim<34?"edge":n+g*.35>.66?"under":"glade";
      }
      if(track<19)material=track<6?"dust":track<11?"soil":"sand";
      if(Math.abs(u-400+v*.29+Math.sin(v/76)*45)<8&&v<58&&v>court[1])material="dust";
      const clearing=Math.hypot((u-court[0])/150,(v-court[1])/106);
      if(clearing<1.16){
        z=0;
        material=clearing<1+.06*(g-.5)?(clearing<.35?"sand":"dust"):"reed";
      }
      return {material,z};
    },
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,[.76,.87,.95,1,1.06,1.15,1.24]);}
  };
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:28,key:"gabon",place:"ガボン",name:"ロペ・オカンダ、森林と古いサバンナの観察塔",
    site:"ロペ・オカンダ生態系・遺存文化景観、オゴウェ川中流の森林とサバンナの境界",
    landmark:"高床の観察塔、屋上の通信アンテナ、森林回廊と草原に露出する岩絵の石",
    description:"ロペの草原には深い森が入り組み、少し歩くだけで木陰と日なたが入れ替わる。林の切れ目に張った白いテントと高床の観察塔は、ここで森の生き物を調べる研究者たちの拠点をイメージしたもの。",
    sources:[
      ["UNESCO｜ロペ・オカンダの森林と遺存サバンナの接触域","https://whc.unesco.org/en/list/1147/"],
      ["UNESCO評価資料｜オゴウェ川の谷、丘と森林・サバンナのモザイク","https://whc.unesco.org/document/5858#page=12"],
      ["UNEP-WCMC｜ロペの霊長類研究ステーション","https://world-heritage-datasheets.unep-wcmc.org/datasheet/output/site/ecosystem-relict-cultural-landscape-of-lope-okanda/"],
      ["OpenStreetMap｜ロペ・オカンダ国立公園","https://www.openstreetmap.org/#map=11/-0.473/11.54"]
    ],

    terrain,fort:tower,fortScale:1.44,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("lookout",tower);
      const cluster=(key,parts,positions)=>{
        model(key,parts);
        positions.forEach(([u,v,k,a])=>scene.place(key,u,v,k,heading+a));
      };
      cluster("観測キャンプ",researchTent,[facingCourt(406,-290,1.48),facingCourt(535,-382,1.56),facingCourt(581,-302,1.29)]);
      cluster("調査小屋",hide,[facingCourt(430,-375,1.47)]);
      cluster("岩刻画",petroglyph,[[267,373,1.58,75],[321,412,1.24,34],[782,-252,1.5,103]]);
      cluster("大木",kapok(),[[90,-316,1.48,72],[272,-398,1.64,19],[799,-440,1.61,22],[1054,-277,1.46,54],[1234,152,1.55,92],[998,508,1.48,56],[605,547,1.51,146],[104,490,1.56,180],[-77,390,1.38,51]]);
      const woods=[],thickets=[],tufts=[];
      for(let j=-8;j<=10;j++)for(let i=-4;i<=18;i++){
        const u=i*75+j%2*32+16*Math.sin(i*j+29),v=j*74+13*Math.sin(i*8+j*23);
        if([[90,-316],[272,-398],[799,-440],[1054,-277],[1234,152],[998,508],[605,547],[104,490],[-77,390]].some(([x,y])=>Math.hypot(x-u,y-v)<56))continue;
        if(v> -246&&v<333&&u<1092||u<0&&v<0&&u> -144||Math.hypot(u-498,v+325)<170||Math.hypot(u-285,v-393)<89||Math.hypot(u-782,v+252)<67)continue;
        const f=noise(u/27,v/28),a=245*f;
        if(["edge","under","glade"].includes(terrain.sample(u,v).material))(f<.44?thickets:woods).push([u,v,1+f*.63,a]);
        else if(f>.26)tufts.push([u,v,1.12+f*.43,a]);
      }
      cluster("森の回廊",galleryForest(),woods);
      cluster("低木の茂み",[oval(-7,0,15,26,20,16,"moss"),oval(12,6,11,16,19,12,"lime"),rod(0,0,0,0,0,21,3,"wood"),oval(-11,3,25,15,16,10,"lime")],thickets);
      cluster("野草",grassTuft,tufts);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,k){stamp(ctx,"lookout",x,y,k*1.44);}};
    }
  },51));
})();
