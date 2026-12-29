"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.1;
  const {noise}=createFieldTerrainGrid();
  const colors={plaza:"#c7bdab",joint:"#a99d8c",tile:"#bdb3a0",walk:"#baa992",road:"#9e9d97",mark:"#ddd6c1",
    lawn:"#8da866",mound:"#739250",shade:"#648354",grove:"#779a53",soil:"#a48b65",orchard:"#a4a876",kerb:"#8d8e83"};
  function sample(u,v){
    const n=noise(u/91,v/79),f=noise(u/21,v/23);
    let z=0,material=n>.55?"lawn":"shade";
    if(v< -235){
      z=-3.5*Math.min(8,Math.floor((-v-235)/34));
      material=n>.57?"grove":"soil";
    }else if(v>269){
      const rise=Math.max(0,v-269)+27*Math.sin((u-140)/146);
      z=3.5*Math.min(8,Math.max(0,Math.floor(rise/43)));
      material=n>.55?"mound":"lawn";
    }
    // 庁舎前の広場、北側の車道、南側の公園路はそれぞれ画面の端へ続く。
    if(Math.abs(v)<132) {
      z=0;
      const row=Math.floor((v+400)/38),col=Math.floor((u+14)/46);
      const grout=((u+14)%46+46)%46<3.5||((v+400)%38+38)%38<3.5;
      material=grout?"joint":(row+col)%5===0?"tile":"plaza";
      if(Math.abs(v-104)<7||Math.abs(v+104)<7)material="mark";
    }
    if(Math.abs(v+192)<28){z=0;material=Math.abs(v+192)>23?"kerb":"road";}
    if(Math.abs(v-230)<19){z=0;material=Math.abs(v-230)>15?"joint":"walk";}
    if(v>350&&v<725&&u>489&&u<975)material=(Math.floor(u/26)+Math.floor(v/19))%5===0?"soil":"orchard";
    if(v>270&&Math.abs(u-226)<68){
      const r=Math.hypot((u-226)*.74,(v-495)*.83);
      z=3.5*Math.min(9,Math.max(0,Math.floor((106-r)/12)));
      material=r<103?"mound":material;
    }
    if(Math.abs(u-365)<19&&v> -310&&v<287)material="walk";
    if(Math.abs(u-780)<17&&v> -285&&v<320)material="walk";
    if(Math.abs(u-1028)<18&&v> -236&&v<520)material="walk";
    if(Math.abs(u-665)<15&&v>270&&v<653)material="walk";
    if(Math.abs(u-226)<16&&v>270&&v<485)material="walk";
    if(Math.abs(v-78)<3.5&&u>47&&u<1120)material="joint";
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.plaza,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,394,20,[.7,.82,.93,1,1.09,1.17,1.24]);}};

  // 本庁舎の正面。梨色の壁、縦ルーバー、なし棚ロビードームを別の輪郭にする。
  function townHall(){
    const p=[box(0,-9,2,49,27,2,"ink"),box(0,-10,18,46,25,16,"iv"),
      box(-27,-10,37,21,23,18,"lime"),box(25,-12,38,24,24,19,"iv"),
      box(0,16,11,18,4,11,"deep"),box(0,21,4,21,6,3,"ash"),
      box(0,-10,59,49,28,2,"slate"),box(0,-10,62,46,25,1,"steel"),
      box(26,12,51,23,2,2,"slate"),box(-28,13,48,20,2,2,"slate")];
    for(const x of [-42,-35,-28,-21,-14,14,21,28,35,42])
      p.push(box(x,16,34,1,1.5,16,"iv"));
    for(const x of [-38,-26,-14,14,26,38]){
      p.push(box(x,16,47,3,1,4,"sky"));
      p.push(box(x,-34,39,3,1,5,"sky"));
    }
    for(const side of [-1,1])for(const y of [-25,-8,9])for(const z of [27,44]){
      p.push(box(side*49,y,z,2,5,6,"steel"));
      p.push(box(side*51,y,z,1,3.5,4.5,"sky"));
    }
    for(const z of [18,33,48])p.push(box(0,-35,z,46,1,1,"slate"));
    for(const x of [-35,-19,0,19,35])p.push(box(x,-36,36,5,1,7,"sea"));
    p.push(oval(0,25,20,19,12,6,"steel"),oval(0,25,23,17,10,4,"lime"),
      box(0,37,9,7,1,8,"deep"),box(0,38,17,10,2,2,"sky"));
    for(const x of [-13,-7,0,7,13])p.push(rod(x,14,10,x,34,25,1,"iv"));
    // 本庁舎の奥から東庁舎へ、低い屋根の「なし棚」通路が連なる。
    p.push(box(65,-13,2,18,12,2,"ash"),box(65,-13,18,19,13,2,"steel"));
    for(const x of [51,62,74])p.push(box(x,-1,10,1.4,1.4,9,"iv"));
    p.push(box(108,-15,2,30,25,2,"ink"),box(108,-15,22,28,23,20,"iv"),
      box(108,-15,44,31,26,2,"slate"),box(108,9,8,8,2,7,"deep"));
    for(const x of [87,100,113,126])for(const z of [16,29])p.push(box(x,9,z,4,1,5,"sky"));
    for(const y of [-29,-15,0])for(const z of [16,29])p.push(box(139,y,z,1,4,5,"sea"));
    for(const x of [88,106,124])p.push(box(x,-39,28,5,1,7,"sky"));
    return p;
  }
  const cultureCenter=[box(-18,-8,3,34,24,3,"ash"),box(-18,-8,21,32,22,17,"iv"),
    box(-18,-8,40,35,25,2,"slate"),box(-18,-8,43,30,20,2,"steel"),
    box(28,-10,12,18,19,10,"iv"),oval(28,-10,24,20,19,11,"steel"),
    box(-18,16,10,10,2,9,"deep"),box(-18,19,20,15,2,2,"steel")];
  for(const x of [-43,-31,-5,7])cultureCenter.push(box(x,17,25,5,1,6,"sky"));
  for(const y of [-18,-5,8])cultureCenter.push(box(-51,y,24,1,4,7,"sky"));
  const welfare=[box(0,0,3,37,22,3,"ash"),box(0,0,21,35,20,18,"iv"),
    box(-17,-8,40,20,16,2,"slate"),box(19,5,32,17,15,2,"steel"),
    box(0,22,10,9,2,9,"deep"),box(0,24,33,36,2,2,"wood")];
  for(const x of [-27,-13,13,27])for(const z of [15,27])welfare.push(box(x,21,z,5,1,4,"sky"));
  for(const y of [-12,3,15])welfare.push(box(37,y,22,1,4,6,"sky"));
  const busStop=[box(0,0,1,24,12,1,"ash"),box(0,-1,24,26,13,2,"steel"),
    box(0,-13,11,20,1,10,"sky"),box(-25,0,12,1,12,12,"steel"),
    box(25,0,12,1,12,12,"steel"),box(0,8,4,16,3,4,"wood")];
  const slide=[box(0,0,2,21,21,2,"wood"),box(0,-10,23,17,14,2,"gold"),
    rod(-8,7,2,-8,-10,23,2,"steel"),rod(8,7,2,8,-10,23,2,"steel"),
    rod(0,-11,22,0,28,0,4,"gold"),box(0,28,1,9,5,1,"steel")];
  // 梨園の樹形は、枝の伸びと冠の切れ目を株ごとに変える。
  const orchard=[
    rod(-76,-38,0,-81,-38,19,2.5,"wood"),rod(-81,-38,14,-98,-32,24,1.3,"wood"),
    oval(-92,-32,24,14,10,7,"moss"),oval(-69,-44,25,12,11,6,"lime"),oval(-75,-33,29,8,8,4,"moss"),
    rod(-27,-43,0,-24,-43,22,2.7,"wood"),rod(-24,-43,17,-11,-49,27,1.2,"wood"),
    oval(-36,-37,27,12,13,7,"lime"),oval(-12,-48,29,13,10,8,"moss"),oval(-25,-42,33,10,9,5,"lime"),
    rod(41,-39,0,37,-39,17,2.2,"wood"),rod(37,-39,12,24,-34,19,1.1,"wood"),
    oval(27,-33,21,12,9,6,"moss"),oval(47,-45,24,11,10,8,"lime"),
    rod(84,-30,0,87,-30,20,2.3,"wood"),rod(87,-30,14,101,-23,25,1.2,"wood"),
    oval(80,-33,27,13,11,7,"moss"),oval(99,-23,27,10,9,5,"lime"),
    rod(-71,33,0,-65,33,20,2.8,"wood"),rod(-65,33,15,-82,38,27,1.2,"wood"),
    oval(-82,40,28,13,10,8,"lime"),oval(-54,31,25,12,11,7,"moss"),oval(-64,43,33,8,8,4,"lime"),
    rod(-8,30,0,-13,30,17,2.4,"wood"),rod(-13,30,13,0,24,22,1.2,"wood"),
    oval(-25,29,21,12,9,6,"moss"),oval(1,25,23,14,11,7,"lime"),
    rod(57,33,0,64,33,23,2.5,"wood"),rod(64,33,18,44,39,29,1.3,"wood"),
    oval(46,40,31,14,12,7,"lime"),oval(77,29,29,12,10,9,"moss"),oval(62,36,35,10,9,5,"lime")];
  const maple=[rod(0,0,0,-3,2,29,3,"wood"),rod(-2,0,18,-18,4,31,1.6,"wood"),
    oval(-19,4,33,16,14,10,"moss"),oval(5,-6,39,20,15,12,"lime"),oval(13,6,30,13,10,8,"moss")];
  const camphor=[rod(0,0,0,3,-2,36,4,"wood"),rod(2,0,22,20,-4,42,2,"wood"),
    oval(-15,1,41,17,14,12,"lime"),oval(17,-5,44,19,15,11,"moss"),oval(0,8,50,17,14,12,"lime")];
  const ginkgo=[rod(0,0,0,0,0,38,2.7,"wood"),oval(-8,1,38,13,11,13,"gold"),
    oval(10,-4,41,13,11,15,"sun"),oval(1,4,50,12,11,12,"gold")];
  const bench=[box(0,0,7,19,5,2,"wood"),box(0,-6,17,19,2,7,"wood"),
    ...[-15,15].flatMap(x=>[box(x,0,3,2,5,3,"steel"),box(x,-6,11,2,2,9,"steel")])];
  const playground=[box(0,0,2,28,22,2,"ash"),box(-17,-4,21,11,12,2,"gold"),
    box(18,7,14,8,10,2,"sea"),rod(-25,-14,2,-25,-14,23,2,"red"),
    rod(-8,-14,2,-8,-14,23,2,"red"),rod(7,16,2,7,16,18,2,"steel"),
    rod(26,16,2,26,16,18,2,"steel"),rod(-17,-12,23,17,16,16,2,"wood"),
    rod(19,8,15,38,28,2,4,"gold"),box(38,28,2,8,5,1,"steel")];
  const disasterBench=[box(0,0,2,22,9,2,"ash"),box(0,0,9,19,6,2,"wood"),
    box(0,-8,15,19,2,5,"wood"),box(-17,0,5,3,9,4,"clay"),
    box(17,0,5,3,9,4,"clay"),box(0,0,4,9,4,2,"ink")];
  const cherry=[rod(0,0,0,-4,1,31,3,"wood"),rod(-4,1,21,-23,5,40,1.5,"wood"),
    oval(-24,6,43,18,14,11,"pink"),oval(14,-7,42,17,16,10,"iv"),
    oval(-4,9,49,16,13,9,"pink")];
  const kunugi=[rod(0,0,0,4,-1,39,3.7,"wood"),rod(4,-1,24,25,-5,43,1.8,"wood"),
    oval(-16,3,43,18,17,12,"moss"),oval(23,-6,45,19,16,14,"lime"),
    oval(0,8,55,18,15,10,"moss")];
  const hedge=[oval(-23,0,6,18,12,7,"moss"),oval(0,-4,8,16,14,9,"lime"),
    oval(23,4,7,17,13,8,"moss"),oval(-12,11,13,11,9,6,"lime")];
  const fort=townHall();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:14,key:"shiroi",place:"白井市",
    name:"梨色の市役所と白井総合公園",site:"白井市復・白井市役所本庁舎、東庁舎と白井総合公園",
    landmark:"梨色の外壁となし棚ロビードーム、庁舎前広場から続く芝生の小山",
    description:"梨色の市役所の前から広場を抜けると、総合公園の芝生と小山が広がります。木陰の散策路と梨畑の緑に、白井の夏らしい景色が見えます。",
    sources:[
      ["白井市｜庁舎のなし壁・なし棚ロビードームと配置図","https://www.city.shiroi.chiba.jp/material/files/group/23/panhu2.pdf#page=5"],
      ["白井市｜市役所の出入口と東庁舎","https://www.city.shiroi.chiba.jp/shisetsu/chosha/8201.html"],
      ["白井市｜市役所に隣接する白井総合公園の小山と園路","https://www.city.shiroi.chiba.jp/soshiki/kankyo/k05/tos001/tos002/tos003/1421159447622.html"],
      ["白井市｜梨畑を含む市の景観","https://www.city.shiroi.chiba.jp/shisei/toshi/t01/10686.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const cityHall=renderer.sculpt(fort.join(";"),1,1,{radius:156,height:70});
      const cityHallSprite=document.createElement("canvas");
      renderer.drawStack(cityHallSprite,cityHall,heading);
      for(const [n,p] of [["文化センター",cultureCenter],["保健福祉センター",welfare],
        ["停留所",busStop],["ローラー滑り台",slide],["梨園",orchard],["楓",maple],["楠",camphor],["銀杏",ginkgo],
        ["丸太ベンチ",bench],["複合遊具",playground],["かまどベンチ",disasterBench],["桜",cherry],["クヌギ",kunugi],["生垣",hedge]])model(n,p);
      const put=(n,u,v,s=1,a=heading)=>scene.place(n,u,v,s,a);
      put("文化センター",365,-333,1.18,heading);
      put("保健福祉センター",780,-322,1.14,heading);
      put("停留所",91,-259,1.03,heading);
      put("ローラー滑り台",225,474,1.12,heading+180);
      put("複合遊具",382,471,1.07,heading+176);
      put("梨園",735,640,1.1,heading+180);
      put("楓",90,405,1.29,heading);
      put("楠",1112,445,1.23,heading);
      put("銀杏",393,665,1.15,heading);
      put("丸太ベンチ",392,320,1.12,heading-18);
      put("かまどベンチ",867,322,1.02,heading-21);
      put("桜",551,394,1.22,heading);
      put("クヌギ",974,614,1.23,heading);
      put("生垣",131,649,1.11,heading+9);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):cityHallSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,cityHall,heading,{removeBottom:Math.floor(cityHall.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-cityHall.frameHalf*size),Math.round(y-cityHall.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},42*fortScale));
})();
