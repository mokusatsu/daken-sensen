"use strict";

(() => {
  const heading=battleArt.camera.heading;
  const fortScale=1.51;
  const {box,oval,rod,taper}=fieldShapes;

  // +y 側のポーチを入口にし、木造の身廊は両脇のベランダより高くする。
  function maroonChurch(){
    const p=[box(0,-3,3,31,24,3,"ash",2),box(0,-4,14,26,19,13,"iv",1),
      box(0,-23,17,28,3,15,"iv"),box(0,18,11,23,3,10,"iv"),
      box(0,20,5,14,5,4,"tan"),box(0,24,2,17,4,2,"slate")];
    for(let z=27;z<=43;z+=2){
      const span=30-(z-27)*1.65;
      p.push(box(0,-3,z,span,23-(z-27)*1.15,1.1,z<31?"red":"clay"));
    }
    for(const x of [-20,-10,10,20]){
      p.push(box(x,18,14,2,1,11,"wood"),box(x,20,23,3,2,2,"tea"),box(x,19,7,3,1,6,"deep"));
    }
    p.push(box(-19,-16,33,7,7,18,"iv"),box(-19,-16,51,8,8,2,"red"),
      box(-19,-16,55,5,5,5,"clay"),box(-19,-16,59,1,1,6,"wood"),box(-19,-16,61,5,1,1,"wood"),box(-19,-8,43,3,1,4,"deep"),
      box(0,20,16,9,1,10,"deep"),box(-8,21,21,2,1,6,"iv"),box(8,21,21,2,1,6,"iv"),
      rod(15,-8,28,28,-9,29,1,"wood"),rod(17,5,30,31,10,31,1,"wood"));
    return p;
  }
  function creoleHouse(){
    const p=[box(0,0,5,25,17,5,"tea"),box(0,-2,16,23,15,8,"iv"),box(0,15,13,24,2,7,"wood"),
      box(0,0,25,28,20,2,"red"),box(0,0,28,23,15,2,"clay"),box(0,0,31,18,10,1,"red")];
    for(const x of [-18,-6,6,18])p.push(box(x,17,15,2,1,9,"wood"),box(x,18,21,4,2,1,"tea"),box(x,18,7,3,1,5,"deep"));
    p.push(box(-14,-8,17,4,1,7,"sky"),box(14,-8,17,4,1,7,"sky"),box(0,17,9,7,1,8,"deep"));
    return p;
  }
  function gableHouse(){
    const p=[box(0,0,5,20,15,5,"tea"),box(0,-1,15,18,13,8,"iv"),box(0,14,11,19,2,7,"wood"),
      box(0,0,24,23,18,2,"clay"),box(0,0,27,17,12,2,"red"),box(0,0,30,11,7,1,"clay")];
    for(const x of [-13,0,13])p.push(box(x,15,14,1,1,10,"wood"),box(x,16,20,3,1,1,"tea"));
    p.push(box(0,15,8,6,1,7,"deep"),box(-11,-11,15,3,1,6,"sky"),box(11,-11,15,3,1,6,"sky"));
    return p;
  }
  function cornerHouse(){
    const p=[box(-8,0,6,16,14,6,"clay"),box(-8,0,16,15,13,5,"iv"),box(-8,0,23,18,16,2,"red"),
      box(14,-4,5,12,11,5,"tan"),box(14,-4,14,13,12,4,"tea"),box(14,-4,20,15,14,2,"clay"),
      box(-8,14,13,5,1,8,"wood"),box(15,7,12,4,1,6,"deep"),box(-8,15,7,5,1,7,"deep")];
    for(const x of [-18,-6,8])p.push(box(x,15,17,2,1,5,"sky"));
    return p;
  }
  function roofedMarket(){
    const p=[box(0,0,2,29,17,2,"wood"),box(0,0,19,33,21,2,"red"),box(0,0,22,28,16,1,"tea")];
    for(const x of [-27,27])for(const y of [-15,15])p.push(rod(x,y,2,x,y,19,1.2,"wood"));
    p.push(oval(-10,4,6,8,6,4,"apr"),oval(8,5,6,9,7,4,"lime"),box(0,12,5,18,3,4,"tan"));
    return p;
  }
  // 石段と擁壁は地表の高さを使う。ポーチを張り出した二階家は角地へ向ける。
  const boardingHouse=[box(0,-4,15,22,13,15,"sea"),box(0,1,17,25,18,1,"iv"),
    box(0,0,32,26,18,2,"steel"),box(0,-1,36,23,12,2,"slate"),box(0,-1,39,20,6,1,"steel"),
    box(0,16,21,24,1,3,"iv"),box(0,10,8,5,1,8,"wood"),
    ...[-20,-8,8,20].flatMap(x=>[box(x,16,16,1,1,16,"tan"),box(x,9,24,3,1,5,"deep")])];
  const tailor=[box(-10,-2,10,14,12,10,"gold"),box(13,0,6,9,11,6,"iv"),
    box(-10,-1,21,16,15,1,"wood"),box(12,0,14,11,13,1,"sea"),box(-10,11,10,7,1,7,"deep"),
    box(-9,15,16,14,5,1,"lime"),box(14,11,6,3,1,5,"slate")];
  const fenceGarden=[box(-11,0,4,16,3,4,"ash"),box(-24,-9,4,3,8,4,"slate"),oval(-10,-10,8,11,7,6,"moss"),
    oval(-13,-9,13,5,4,3,"red"),oval(8,-10,7,9,8,7,"lime")];
  function verandaShop(){
    const p=[box(0,0,7,23,14,7,"clay"),box(0,14,9,24,2,7,"wood"),box(0,0,16,25,16,2,"red"),
      box(0,0,19,21,12,1,"tea"),box(0,14,7,8,1,6,"deep")];
    for(const x of [-18,-6,6,18])p.push(box(x,15,11,1,1,10,"wood"),box(x,16,17,2,2,1,"iv"));
    return p;
  }
  function mango(){
    return [rod(0,0,0,-2,1,29,3.5,"wood"),rod(-2,1,19,-20,7,36,2,"wood"),rod(-1,1,21,20,-5,39,2,"wood"),
      oval(-19,6,39,23,18,13,"moss"),oval(18,-5,44,24,19,14,"lime"),oval(2,4,52,22,20,13,"moss")];
  }
  function palm(){
    const p=[rod(0,0,0,1,0,34,2.6,"wood")];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      p.push(rod(1,0,33,1+Math.cos(a)*18,Math.sin(a)*18,39+(i%2)*3,1.7,i%2?"moss":"lime"));
    }
    return p;
  }
  function streetStall(){
    return [box(0,0,2,18,12,2,"wood"),box(0,0,17,22,15,2,"berry"),box(0,0,20,17,10,1,"gold"),
      ...[-17,17].flatMap(x=>[rod(x,-10,2,x,-10,18,1,"wood"),rod(x,10,2,x,10,18,1,"wood")]),
      oval(-8,4,6,7,5,4,"apr"),oval(8,5,6,6,5,4,"lime")];
  }

  // 尾根の折れ目で街区を分け、同じ中心線で道と沿道の敷地を決める。
  function hillside(points){
    return points.slice(1).map(([x,y],i)=>{
      const [u,v]=points[i],road=fieldStreet(u,v,Math.atan2(y-v,x-u)*180/Math.PI),length=Math.hypot(x-u,y-v);
      return {...road,distance:(a,b)=>Math.hypot(road.across(a,b),Math.max(0,-road.along(a,b),road.along(a,b)-length))};
    });
  }
  const ridge=hillside([[0,-355],[500,-355],[810,-415],[1260,-350]]);
  const market=hillside([[0,455],[420,355],[840,425],[1280,425]]);
  function makeTerrain(){
    const colors={road:"#b29a74",lane:"#d0bd92",brick:"#9c7156",soil:"#b78762",grass:"#82985a",garden:"#66834f",woodland:"#496c50",stone:"#70645d",wall:"#746b62",terrace:"#90735a",shadow:"#546759"};
    const walkableMaterials=new Set(["road","lane","brick","soil","grass","garden"]);
    const {noise}=createFieldTerrainGrid();
    function sample(u,v){
      const broad=noise(u/142,v/121),grain=noise(u/19,v/25);
      // 教会前の敷石を出て、斜面を二度折り返して下る坂。内側に細い芝の段を残す。
      const bend=(x,y,left)=>Math.hypot(Math.max(0,left?x:-x),Math.hypot(left?Math.min(0,x):Math.max(0,x),y)-72);
      const main=Math.min(
        Math.hypot(Math.max(0,190-u,u-663),v+144),
        bend(u-663,v+72,false),
        Math.hypot(Math.max(0,418-u,u-663),v),
        bend(u-418,v-72,true),
        Math.hypot(Math.max(0,418-u),v-144+Math.max(0,u-672)*.39)
      );
      const ravine=Math.abs(u-245-94*Math.sin((v-137)/183));
      let material=broad>.61?"grass":"garden",z=0;
      if(Math.abs(v)<=207){
        const shelf=(v+242+18*Math.sin(u/127)+5*broad)%48;
        material=main<21?"road":main<29?"lane":main<39?"brick":shelf<6?"soil":broad>.56?"garden":"grass";
        if(u<235&&u>85&&v>-155&&v<63)material=Math.abs(u-160)<60&&v>-132&&v<40?"lane":"brick";
      }
      else if(v>207){
        const basin=Math.hypot((u-258)*.72,v-602+57*Math.sin(u/96)+broad*39),shoulder=Math.hypot((u-926)*.66,v-535);
        z=basin<416?Math.max(0,Math.floor((416-basin)/75))*8:shoulder<227?Math.max(0,Math.floor((227-shoulder)/69))*7:0;
        material=basin<416&&(416-basin)%75<9?"wall":broad>.59?"garden":"grass";
        if(ravine<24){z=0;material=ravine<11?"stone":"soil";}
        if(u<52||u>1080){z+=21;material=grain>.55?"stone":"woodland";}
      }else{
        const rise=-v-172+39*Math.sin((u-195)/138)+17*broad;
        const spur=Math.hypot((u-810)*.61,v+441);
        z=Math.max(0,Math.floor(rise/112))*7+(spur<190?7:0);
        material=rise%112<9?"terrace":broad>.54?"grass":"garden";
        if(ravine<25){z=0;material=ravine<11?"stone":"soil";}
        if(u<55||u>1080){z+=23;material=grain>.6?"stone":"woodland";}
      }
      const track=Math.min(...(v<0?ridge:market).map(road=>road.distance(u,v)));
      if(track<20)material=track<9?"lane":"road";
      // 石段はそれぞれ直近の折り返しまで。向かいの街区へ貫通させない。
      const stair=v<0?Math.abs(u-356+v*.41):Math.abs(u-721-v*.21);
      if(stair<14&&((v<-144&&v>-355)||(v>108&&v<425)))
        material=Math.abs(v)>225&&Math.abs(v)%15<5?"stone":"lane";
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.06,1.14,1.23];
    return {base:"land",color:colors.soil,floorColor:colors.soil,colors,walkableMaterials,sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,19,shades);}};
  }

  const terrain=makeTerrain(),fort=maroonChurch();
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:21,key:"sierra-leone",place:"シエラレオネ",
    name:"フリータウンのマルーン教会と丘のクレオール街区",
    site:"フリータウン、マルーン・タウンのセント・ジョンズ・マルーン教会と丘腹の古い住宅街",
    landmark:"白い木造教会の鐘楼、深いベランダを持つクレオール住宅、丘に沿う石段と擁壁",
    description:"マルーン・タウンの白い教会から、石段が丘のクレオール住宅へ上がる。下の通りには深いベランダの店と果物屋が並び、上の段にはマンゴーとヤシが石積みの庭をつないでいる。",
    sources:[
      ["Sierra Leone Heritage｜セント・ジョンズ・マルーン教会の由来と建築","https://sierraleoneheritage.org/sites/monuments/stjohn"],
      ["Sierra Leone Tourism｜マルーン教会と船材を使った梁","https://tourismsierraleone.com/stories/top-historical-sights-in-freetown-you-must-visit/"],
      ["UNESCO｜オールド・フォーラ・ベイ・カレッジとフリータウンの建築遺産","https://whc.unesco.org/en/tentativelists/5744"],
      ["OpenStreetMap｜マルーン・タウン周辺","https://www.openstreetmap.org/#map=16/8.484/-13.235"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("maroon-church",fort);model("creole-house",creoleHouse());model("gable-house",gableHouse());model("corner-house",cornerHouse());model("veranda-shop",verandaShop());model("roofed-market",roofedMarket());model("boarding",boardingHouse);model("garden",fenceGarden);model("tailor",tailor);model("mango",mango());model("palm",palm());model("street-stall",streetStall());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      function block(road,lots){
        for(const [name,d,offset,size] of lots){
          const [u,v,k,turn]=road.lot(d,offset,size);
          put(name,u,v,k,heading+turn);
        }
      }
      block(ridge[0],[
        ["corner-house",99,72,1.17],["tailor",107,-70,1.27],["gable-house",211,-70,1.11],
        ["boarding",273,72,1.24],["creole-house",334,-70,1.2],["garden",375,72,1.13],["corner-house",420,-70,1.23]]);
      block(ridge[1],[
        ["veranda-shop",73,-72,1.07],["gable-house",176,-72,1.15],["boarding",228,72,1.39],["garden",146,72,1.13]]);
      block(ridge[2],[
        ["corner-house",85,-73,1.12],["creole-house",202,-73,1.19],["corner-house",303,-73,1.19],
        ["tailor",116,73,1.25],["garden",207,73,1.13],["boarding",311,73,1.29]]);
      block(market[0],[
        ["roofed-market",82,-67,1.11],["street-stall",96,60,1.02],["veranda-shop",244,60,1.16],
        ["gable-house",302,-67,1.21],["boarding",343,60,1.32],["garden",390,-67,1.13]]);
      block(market[1],[
        ["corner-house",75,67,1.05],["tailor",110,-67,1.23],["street-stall",161,67,1.02],
        ["gable-house",239,67,1.12],["creole-house",333,67,1.16],["roofed-market",303,-67,1.08]]);
      block(market[2],[
        ["street-stall",85,62,1.02],["veranda-shop",92,-68,1.26],["veranda-shop",169,62,1.17],
        ["creole-house",204,-68,1.28],["street-stall",253,62,1.02],["garden",302,-68,1.13]]);
      for(const [u,v,a] of [[-12,388,44],[71,515,15],[229,648,88],[536,686,90],[669,617,63],[918,623,115],[1122,291,112],[1129,-250,133],[1214,-209,159],[955,-535,34],[802,-316,10],[602,-274,20],[411,-276,87],[27,-399,65]])put("mango",u,v,1.18,heading+a);
      for(const [u,v,s] of [[13,-496,1.22],[169,-528,1.12],[460,-515,1.26],[695,-535,1.14],[1014,-533,1.23],[1210,-465,1.15],[35,585,1.11],[366,634,1.26],[729,621,1.17],[1032,652,1.28]])put("mango",u,v,s,heading+Math.atan2(v,u-250)*57.3);
      for(const [u,v,s] of [[174,-274,1.12],[444,-321,1.18],[840,-282,1.16],[1189,-270,1.19],[151,555,1.08],[551,509,1.2],[813,548,1.1],[1182,493,1.2]])put("palm",u,v,s,heading+Math.atan2(v,u)*57.3);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"maroon-church",x,y,scale*fortScale);}};
    }
  },34*fortScale));
})();
