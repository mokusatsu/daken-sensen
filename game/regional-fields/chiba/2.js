"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.65;
  const railY=u=>-270+11*Math.sin((u-180)/220);
  const {box,oval,rod,taper}=fieldShapes;

  // 駅舎の正面扉をローカル +y=0 に据え、ホームは建物の背後に置く。
  function tsurumaiStation(){
    const p=[box(0,-20,2,42,15,2,"ash"),box(0,-20,13,39,13,11,"wood"),
      box(0,-20,24,41,16,1,"iv"),box(0,-6,11,7,1,10,"deep"),
      box(0,-3,22,10,3,1,"wood"),box(0,0,5,12,3,1,"tan")];
    // 長い軒から四面を絞り、棟で止める赤茶色の寄棟瓦屋根。
    for(let i=0;i<7;i++){
      const rx=43-i*3.15,ry=18-i*2.45,z=27+i*1.65;
      p.push(box(0,-20,z,rx,ry,.85,i%2?"tea":"clay"));
    }
    p.push(rod(-22,-20,37,22,-20,37,1.2,"tea"));
    for(const x of [-32,-22,-12,12,22,32])p.push(box(x,-6,13,1.6,1,10,"iv"));
    for(const x of [-27,27])p.push(box(x,-5,15,5,1,5,"sky"),box(x,-4,9,5,1,1,"iv"),
      box(x,-5,22,6,1,1,"wood"));
    for(const x of [-36,-26,-16,-6,4,14,24,34])p.push(
      rod(x,-3,27,x*.55,-20,37,.65,"tea"),
      rod(x,-35,27,x*.55,-20,37,.65,"clay"));
    p.push(box(-39,-20,13,2,13,11,"iv"),box(39,-20,13,2,13,11,"iv"),
      box(0,-34,13,38,1,11,"iv"),box(0,-34,27,39,2,1,"wood"));
    return p;
  }
  function dieselCar(){
    const p=[box(0,0,5,33,9,5,"red"),box(0,0,13,34,10,4,"iv"),
      box(0,0,21,34,10,4,"red"),box(0,0,26,32,10,2,"steel"),
      box(0,0,28,27,7,1,"iv")];
    for(const y of [-10,10]){
      p.push(box(0,y,12,32,1,1,"gold"),box(0,y,23,32,1,1,"iv"));
      for(const x of [-25,-16,-7,7,16,25])p.push(box(x,y,19,3.5,1,3,"sky"));
      for(const x of [-26,26])p.push(oval(x,y,4,4,3,4,"ink"),oval(x,y,4,1.5,1,1.5,"steel"));
    }
    for(const x of [-33,33]){
      p.push(box(x,0,19,1,8,5,"iv"),box(x,0,22,1,6,3,"sky"),
        box(x,0,13,1,5,2,"deep"),box(x,0,6,1,4,1,"steel"));
    }
    for(const x of [-24,24])p.push(box(x,0,28,6,6,1,"steel"),rod(x-6,0,29,x+6,0,29,.7,"ash"));
    return p;
  }
  const freightShed=[box(0,-4,9,28,13,9,"wood"),box(0,-4,19,32,16,2,"slate"),
    box(0,-4,23,24,9,2,"slate"),box(0,10,8,11,2,8,"deep"),
    box(-17,11,11,2,2,10,"iv"),box(17,11,11,2,2,10,"iv")];
  const powerHouse=[box(0,0,12,20,15,12,"iv"),box(0,0,25,23,17,2,"red"),
    box(0,0,29,17,10,2,"red"),box(0,16,11,5,1,8,"deep"),
    box(-14,-15,16,4,1,5,"sky"),box(14,-15,16,4,1,5,"sky"),
    rod(15,-8,26,15,-8,42,2,"ash")];
  const crossing=[rod(-31,0,0,-31,0,30,2,"steel"),box(-31,0,31,6,4,2,"red"),
    rod(-31,0,24,27,0,11,2,"iv"),box(23,0,11,6,2,2,"red"),
    box(-31,0,4,7,7,4,"ash")];
  const stationSign=[rod(0,0,0,0,0,29,2,"wood"),box(0,0,27,21,2,7,"iv"),
    box(0,2,27,17,1,4,"deep"),box(0,0,36,23,3,2,"wood")];
  const platformCanopy=[box(0,0,24,71,14,2,"clay"),box(0,0,27,68,10,1,"tea"),
    box(0,-13,23,70,1.5,2,"iv"),box(0,13,23,70,1.5,2,"iv"),
    ...[-64,-38,-12,15,41,65].flatMap(x=>[rod(x,-10,3,x,-10,23,1.2,"steel"),
      rod(x,10,3,x,10,23,1.2,"steel")]),
    box(-12,10,9,22,2,2,"wood"),box(-12,10,13,22,2,3,"iv"),
    box(17,-10,11,17,2,5,"iv"),box(17,-8,11,13,1,3,"deep"),
    box(44,-10,8,11,2,8,"wood")];
  const riceStore=[box(0,-2,7,20,12,7,"tea"),box(0,-2,15,23,15,2,"wood"),
    box(0,-2,19,17,8,2,"slate"),box(0,11,7,6,1,6,"deep"),
    ...[-14,14].map(x=>box(x,9,11,2,1,5,"wood"))];
  const cedar=[rod(0,0,0,1,0,34,3.1,"wood"),taper(1,0,12,48,21,1,1,"moss"),
    taper(1,0,25,34,15,1,1,"lime")];
  const fieldOak=[rod(0,0,0,-2,1,27,3,"wood"),rod(-2,1,20,-15,3,33,2,"wood"),
    rod(-2,1,21,14,-4,31,2,"wood"),oval(-12,3,36,18,15,10,"moss"),
    oval(15,-4,33,17,14,9,"lime"),oval(1,1,43,21,15,7,"moss")];
  const riceBundle=[box(0,0,2,10,8,2,"tan"),taper(0,0,4,19,11,3,1,"gold"),
    rod(0,0,17,0,0,23,1,"wood")];
  const zelkova=[rod(0,0,0,-2,0,33,3.4,"wood"),rod(-2,0,22,-19,-8,36,2,"wood"),
    rod(-2,0,24,18,7,35,2,"wood"),oval(-17,-8,39,18,15,12,"moss"),
    oval(17,7,38,17,14,11,"lime"),oval(0,0,48,20,16,8,"moss")];
  const groveThicket=[oval(-12,0,10,17,12,9,"moss"),oval(12,4,13,17,12,11,"lime"),
    oval(0,-8,17,16,10,9,"moss"),rod(-7,0,0,-7,0,13,2,"wood")];
  const riceClump=[taper(-9,0,6,15,6,3,1,"lime"),taper(2,4,8,19,8,2,1,"gold"),
    taper(11,-4,6,15,7,2,1,"moss"),rod(-12,1,1,-16,1,18,1,"gold")];
  const standingRice=[taper(-19,-5,7,17,6,3,1,"lime"),taper(-11,3,9,21,7,3,1,"gold"),
    taper(0,-7,8,19,8,2,1,"moss"),taper(9,2,10,23,7,3,1,"gold"),
    taper(20,-4,7,18,6,2,1,"lime"),rod(21,7,0,24,9,22,1,"gold")];
  const vegetableBed=[oval(-20,1,6,9,8,5,"moss"),oval(-8,-4,9,10,8,7,"lime"),
    oval(5,3,7,11,7,6,"moss"),oval(20,-2,8,9,8,5,"lime"),
    rod(-5,5,1,-5,5,13,1,"wood")];
  const harvestStook=[taper(-12,-3,11,28,9,3,1,"gold"),taper(10,2,10,25,8,3,1,"tan"),
    rod(-18,0,4,20,0,4,1.5,"wood"),rod(-4,-3,18,1,3,28,1,"tea")];
  const harvestCart=[box(0,0,6,25,11,6,"wood"),box(0,0,12,24,12,2,"tan"),
    oval(-16,10,4,5,3,4,"ink"),oval(16,10,4,5,3,4,"ink"),
    taper(-8,0,13,13,8,3,1,"gold"),taper(10,-2,13,15,9,2,1,"tan"),
    rod(24,0,7,35,0,6,1.2,"wood")];

  function makeTerrain(){
    const colors={lane:"#b9aa8d",road:"#aaa18d",verge:"#d2c7a8",grass:"#83a268",
      paddy:"#9db86e",paddySun:"#d5c871",paddyShade:"#789e5c",field:"#aa9064",furrow:"#747557",wood:"#638756",
      grain:"#e2bd65",seedling:"#597e4f",stubble:"#c1a16b",earth:"#927956",waterDitch:"#7ea6a1",
      ballast:"#838783",sleeper:"#6a6761",rail:"#aeb2ae",yard:"#c4b89e",
      platform:"#d5c7ac",platformEdge:"#e0d697",shadow:"#6f805f"};
    const walkableMaterials=new Set(["lane","road","verge","grass","paddy","paddySun","paddyShade","field","furrow","wood","yard","platform","platformEdge",
      "grain","seedling","stubble","earth","waterDitch"]);
    const {noise}=createFieldTerrainGrid();
    const stationSpur=fieldStreet(76,0,-65);
    const beds=[195,276,368,462,551,648,757,876,1014,1390];
    const plotEdges=[
      [-220,48,211,428,681,888,1123,1380],[-260,117,345,560,792,1039,1331],
      [-236,25,238,503,732,930,1194,1420],[-210,152,379,592,839,1080,1347],
      [-242,86,272,541,755,990,1238,1420],[-220,174,409,629,901,1130,1380],
      [-245,20,254,469,709,943,1180,1410],[-229,122,331,612,818,1055,1340],
      [-237,51,283,525,780,1012,1260,1420]];
    const plotTones=[
      ["paddy","paddySun","field","paddyShade","paddy","paddySun","field","paddy"],
      ["paddyShade","paddy","paddySun","field","paddy","paddyShade","paddySun"],
      ["field","paddySun","paddy","paddyShade","paddySun","paddy","field","paddyShade"],
      ["paddy","field","paddyShade","paddySun","paddy","field","paddyShade"],
      ["paddySun","paddyShade","paddy","field","paddySun","paddyShade","paddy"],
      ["paddyShade","paddy","field","paddySun","paddyShade","paddy","field"],
      ["field","paddySun","paddyShade","paddy","field","paddySun","paddyShade","paddy"],
      ["paddy","paddyShade","paddySun","field","paddy","paddyShade","paddySun"],
      ["paddyShade","field","paddy","paddySun","paddyShade","field","paddy"]];
    function sample(u,v){
      const broad=noise(u/125,v/101),fine=noise(u/20,v/22);
      let material=broad>.48?"grass":"paddy",z=0;
      // 田圃の畦は区画ごとに方向を変え、駅前の生活道路で途切れる。
      if(v>195){
        const v0=v+9*Math.sin(u/117)+6*Math.sin(u/41);
        let row=0;
        while(row<beds.length-2&&v0>beds[row+1])row++;
        const u0=u+11*Math.sin(v/73+row*.61),strip=v0-beds[row];
        let plot=0,edge=Infinity;
        for(const cut of plotEdges[row]){if(u0>cut)plot++;edge=Math.min(edge,Math.abs(u0-cut));}
        const bund=edge<5||strip<7;
        z=3.5*Math.min(4,Math.max(0,row-1))+(bund&&row>0?3.5:0);
        material=bund?"furrow":plotTones[row][Math.min(plot,plotTones[row].length-1)];
        if(!bund){
          const stripe=((u*(.32+plot*.014)+v*(row%2?.105:-.095)+plot*11)%31+31)%31;
          if(material==="field"){
            material=stripe<9?(fine>.42?"stubble":"earth"):fine>.75?"stubble":"field";
          }else if(material==="paddySun"){
            material=stripe<12?(fine>.32?"grain":"paddySun"):fine>.8?"grain":"paddySun";
          }else if(material==="paddyShade"){
            material=stripe<13?(fine>.24?"seedling":"paddyShade"):fine>.81?"seedling":"paddyShade";
          }else{
            material=stripe<11?(fine>.37?"seedling":"paddy"):fine>.83?"paddySun":"paddy";
          }
          if(strip>8&&strip<11&&row%3===1)material="waterDitch";
        }
        if(v>622)material=broad>.55?"wood":"grass";
      }
      if(v< -515){z=3.5*Math.floor(Math.min(5,(-v-515)/52));material=broad>.51?"wood":"grass";}
      if(v< -199&&v> -305&&u<540)material=fine>.64?"yard":"grass";
      if(u>1010&&v< -200&&v> -310)material="yard";
      const main=24*Math.sin(u/154)+8*Math.sin(u/49);
      if(Math.abs(v-main)<31)material="road";
      else if(Math.abs(v-main)<42)material="verge";
      const s=stationSpur.along(u,v),a=Math.abs(stationSpur.across(u,v));
      if(s>0&&s<258&&a<21)material="platform";
      if(s>0&&s<258&&a>=21&&a<27)material="platformEdge";
      const rail=v-railY(u);
      if(u> -895&&u<1410&&Math.abs(rail)<27){
        const sleeper=(((u+190)%18)+18)%18<3;
        z=0;
        material=Math.abs(Math.abs(rail)-11)<2?"rail":sleeper?"sleeper":"ballast";
      }
      // 土で盛られた一本のホームを地表に彫り込まず、連続した層で描く。
      if(u>0&&u<800&&rail>27&&rail<82){
        z=v< -204?3.5:0;
        material=rail<34||rail>76?"platformEdge":"platform";
      }
      return {z,material};
    }
    return {base:"land",color:colors.grass,floorColor:colors.grass,colors,walkableMaterials,sample,features:[],
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,17,[.72,.84,.93,1,1.08,1.17,1.27]);}};
  }
  const terrain=makeTerrain(),fort=tsurumaiStation();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:2,key:"ichihara",place:"市原市",
    name:"上総鶴舞駅と里山の田園",site:"市原市池和田・小湊鐵道上総鶴舞駅周辺",
    landmark:"木造駅舎、単線ホーム、旧発電所と田園を抜ける線路",
    description:"木造の駅舎の背後を小湊鐵道の線路が通る。貨物上屋と旧発電所の向こうには、畦で区切られた田園が広がる。",
    sources:[
      ["小湊鐵道｜上総鶴舞駅と旧発電所","https://www.kominato.co.jp/station/kazusatsurumai/"],
      ["小湊鐵道｜里山ウォーク地図、駅舎・貨物上屋・発電所","https://www.kominato.co.jp/wp-content/uploads/satoyama-walk/2024/02/satoyama-walk2-4.pdf#page=1"],
      ["小湊鐵道｜木造駅舎とキハ200形","https://www.kominato.co.jp/publicrelations/coverage/"],
      ["国土交通省関東運輸局｜開業当初からの瓦葺き駅舎","https://wwwtb.mlit.go.jp/kanto/tetudou/tiiki_tetudou/ensen_news/date/stamp_rally_sheet_2.pdf#page=3"],
      ["市原市広報｜駅本屋の寄棟瓦屋根と下見板張り","https://prdurbanosichapp1.blob.core.windows.net/common-article/602374caece4651c88c183b0/2017_08_01_all.pdf#page=7"],
      ["市原市広報｜旧鶴舞発電所・貨物上屋の形と駅との関係","https://prdurbanosichapp1.blob.core.windows.net/common-article/602374c0ece4651c88c183aa/2017_10_01_all.pdf#page=7"],
      ["OpenStreetMap｜上総鶴舞駅","https://www.openstreetmap.org/#map=17/35.3810/140.1380"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("tsurumai-station",fort);model("diesel-car",dieselCar());
      model("freight-shed",freightShed);model("power-house",powerHouse);model("crossing",crossing);
      model("station-sign",stationSign);model("platform-canopy",platformCanopy);
      model("rice-store",riceStore);model("cedar",cedar);
      model("field-oak",fieldOak);model("rice-bundle",riceBundle);
      model("zelkova",zelkova);model("grove-thicket",groveThicket);model("rice-clump",riceClump);
      model("standing-rice",standingRice);model("harvest-cart",harvestCart);
      model("vegetable-bed",vegetableBed);model("harvest-stook",harvestStook);
      const put=(n,u,v,s=1,a=heading,stretch=1)=>scene.place(n,u,v,s,a,undefined,stretch);
      // ホームと列車は線路の方へ、道路側には駅名標と踏切を置く。
      put("diesel-car",650,railY(650),1.34,heading+88);
      put("platform-canopy",130,railY(130)+51,1.14,heading+90);
      put("freight-shed",379,-365,1.13,heading+90);
      put("power-house",190,-381,1.08,heading+90);
      put("crossing",1054,railY(1054)+61,1.02,heading+88);
      put("station-sign",281,railY(281)+46,.99,heading+90);
      put("station-sign",987,railY(987)+46,.91,heading+90);
      for(const [u,v,s] of [[55,-422,1.1],[578,-409,1.27],[920,-423,1.2],[1188,-382,1.17]])put("cedar",u,v,s);
      for(const [u,v,s] of [[55,459,1.13],[238,505,1.22],[388,472,1.08],[611,533,1.29],
        [844,583,1.18],[1016,498,1.13],[1177,563,1.27],[1215,384,1.09],
        [774,-443,1.15],[1040,-461,1.18]])put("field-oak",u,v,s);
      for(const [u,v,s] of [[95,670,1.12],[326,624,1.24],[523,693,1.19],[746,672,1.29],
        [956,713,1.15],[1142,705,1.25],[324,-454,1.13],[674,-478,1.17],
        [1094,-531,1.23]])put("zelkova",u,v,s);
      for(const [u,v,s] of [[178,603,.96],[471,568,1.06],[707,599,.91],[947,637,1.01],
        [1105,622,1.12],[474,-435,1.06],[851,-488,.99],[1179,-474,1.04]])put("grove-thicket",u,v,s);
      for(const [u,v,s] of [[293,347,1.1],[607,405,1.19],[854,355,1.03],[1106,440,1.05],
        [183,310,.87],[475,351,1.07],[1056,359,1.12]])put("rice-clump",u,v,s);
      for(const [u,v,s,a] of [[173,374,1.06,11],[357,430,1.14,-12],[551,454,.97,18],
        [718,331,1.01,-17],[924,424,1.19,9],[1131,558,1.03,22],
        [115,577,.93,-9],[443,598,1.07,13],[843,622,1.11,-20],
        [76,284,.87,7],[315,317,1.13,-19],[683,472,1.24,6],[981,336,1.08,-13]])
        put("standing-rice",u,v,s,heading+a);
      for(const [u,v,s,a] of [[56,349,1.1,-8],[508,302,.91,17],[801,378,1.2,-14],
        [1010,460,1.03,9],[326,545,1.15,-21],[725,545,1.19,14]])
        put("vegetable-bed",u,v,s,heading+a);
      for(const [u,v,s,a] of [[375,368,.92,-12],[760,424,1.08,18],[1109,323,.98,-6]])
        put("harvest-stook",u,v,s,heading+a);
      put("harvest-cart",1060,555,1.13,heading-27);
      put("rice-bundle",1033,487,.83,heading+14);
      put("rice-store",1037,403,1.14,heading+90);
      put("rice-store",1221,-248,1.09,heading-90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"tsurumai-station",x,y,scale*fortScale);}};
    }},22));
})();
