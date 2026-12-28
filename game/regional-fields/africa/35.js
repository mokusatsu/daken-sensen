"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box:b,oval:e,rod:r,taper:t}=fieldShapes;

  // 片持ち翼は中央塔から左右へ薄く張り出す。外側に支柱を置かず、飛行機の翼のような一体感を残す。
  function fiatTagliero(){
    const parts=[
      e(0,-2,3,28,20,3,"slate"),b(0,-3,7,25,18,5,"ash"),...[-14,-4,6].map(y=>b(-25,y,9,1,4,3,"deep")),
      b(0,-5,18,10,10,19,"iv"),t(0,-5,37,12,11,7,1,"iv"),b(0,-4,42,7,6,5,"red"),r(0,-5,47,0,-5,54,1,"gold"),
      ...Array.from({length:21},(_,i)=>{
        const x=(i-10)*4,y=Math.round(x*.46);
        return [b(x,y,26,2,11-Math.abs(x)*.12,2,"iv"),b(x,y+10-Math.abs(x)*.12,25,2,1,1,"red")];
      }).flat(),
      e(0,4,32,11,11,4,"deep"),e(0,4,36,12,12,2,"iv"),b(0,17,12,13,2,9,"deep"),
      b(-12,17,9,7,2,7,"ice"),b(12,17,9,7,2,7,"ice"),b(0,19,5,22,4,2,"tan")
    ];
    for(const x of [-7,7])parts.push(b(x,16,24,3,1,8,"ice"));
    return parts;
  }

  const cinema=[e(0,0,3,28,21,3,"slate"),b(0,-4,15,28,19,15,"clay"),b(0,15,17,26,2,12,"iv"),
    e(0,16,24,18,2,7,"deep"),b(0,17,8,9,1,8,"gold"),b(0,18,4,26,4,2,"tan"),b(0,-5,31,25,17,2,"red"),
    b(-15,16,11,3,1,6,"ice"),b(15,16,11,3,1,6,"ice")];
  const arcade=[b(0,0,8,39,15,8,"tan"),b(0,0,18,42,17,2,"red"),b(0,0,21,39,14,1,"tea"),
    b(0,15,10,41,1,9,"iv"),...[-29,-15,0,15,29].flatMap(x=>[b(x,16,9,3,1,10,"clay"),b(x,17,17,4,2,1,"gold")]),
    b(0,-10,25,24,9,4,"iv"),b(18,-10,28,10,8,2,"sea")];
  const villa=[b(0,-2,8,28,19,8,"iv"),...[-16,0,16].map(x=>b(x,-21,9,4,1,5,"sea")),b(0,-2,18,31,22,2,"red"),b(0,-2,21,26,17,2,"tea"),
    b(-17,13,10,5,1,7,"ice"),b(0,14,11,5,1,8,"ice"),b(17,13,10,5,1,7,"ice"),
    b(0,17,4,30,4,2,"tan"),e(-23,-7,4,9,8,4,"moss"),e(24,7,4,9,8,4,"lime")];
  const workshop=[b(0,-3,7,34,17,7,"steel"),b(0,-3,16,36,19,2,"ash"),b(0,-3,19,32,15,1,"iv"),
    b(-19,14,9,10,1,8,"deep"),b(0,14,9,10,1,8,"deep"),b(19,14,9,10,1,8,"deep"),
    b(-24,13,17,5,2,2,"red"),b(24,13,17,5,2,2,"red"),b(0,-13,24,11,7,7,"tea")];
  const cafe=[e(0,0,3,25,18,3,"tan"),b(0,-4,12,23,16,11,"iv"),b(0,-20,14,17,1,4,"deep"),e(0,-4,24,25,18,3,"sea"),
    b(0,15,10,21,2,8,"deep"),...[-10,10].map(x=>b(x,16,15,5,1,5,"ice")),e(0,15,4,14,3,2,"red")];
  const columnedPost=[b(0,0,3,11,9,3,"ash"),b(0,0,15,4,4,13,"iv"),e(0,0,30,10,8,4,"gold"),r(-7,0,24,7,0,24,1,"deep")];
  const streetCar=[b(0,0,5,16,8,4,"red"),b(1,0,10,11,7,4,"ice"),b(1,0,15,9,7,1,"iv"),
    ...[-10,10].flatMap(x=>[-6,6].map(y=>e(x,y,3,3,2,3,"ink")))];
  const jacaranda=[r(0,0,0,2,0,34,3,"wood"),r(1,0,21,-15,4,43,2,"wood"),r(1,0,22,16,-4,45,2,"wood"),
    e(-15,4,43,19,16,9,"moss"),e(17,-4,47,20,17,10,"lime"),e(1,2,54,22,19,10,"lil"),e(-10,4,53,7,7,3,"lil"),e(13,-3,58,7,7,3,"lil")];
  const planter=[e(0,0,3,17,10,3,"ash"),e(0,0,6,14,8,2,"moss"),e(-7,1,10,7,6,4,"lime"),e(7,-1,10,7,6,4,"lil")];
  const terraceResidence=[b(0,-2,8,38,17,8,"iv"),...[-24,-8,8,24].map(x=>b(x,-19,10,5,1,4,"steel")),b(0,-2,18,41,19,2,"red"),b(0,-2,21,36,14,1,"tea"),
    b(-22,14,11,8,1,9,"ice"),b(-7,14,12,8,1,10,"ice"),b(9,14,12,8,1,10,"ice"),b(24,14,11,8,1,9,"ice"),
    b(0,16,5,42,4,2,"tan"),b(19,-10,27,14,8,4,"iv")];
  const cornerGrocer=[b(0,0,7,24,19,7,"clay"),b(8,-19,7,6,1,7,"wood"),b(0,0,16,26,21,2,"sun"),b(0,0,19,23,16,1,"red"),
    b(0,16,9,23,2,8,"deep"),b(-8,17,12,5,1,5,"ice"),b(8,17,12,5,1,5,"ice"),b(0,17,4,27,5,2,"tan"),
    e(-18,-7,4,8,8,4,"lime"),e(18,8,4,8,8,4,"moss")];
  const loggia=[b(0,-3,7,31,15,7,"iv"),b(0,-3,17,34,17,2,"steel"),b(0,-3,20,30,13,1,"sea"),
    ...[-21,-7,7,21].flatMap(x=>[b(x,15,9,3,1,9,"iv"),b(x,16,18,4,2,1,"gold")]),b(0,17,5,34,4,2,"tan"),
    b(-19,-11,24,10,8,4,"red")];
  const parkPavilion=[e(0,0,3,28,22,3,"ash"),b(0,-5,13,24,18,11,"iv"),e(0,-5,25,27,21,3,"sea"),
    b(0,16,11,22,2,9,"deep"),b(-11,17,16,6,1,5,"ice"),b(11,17,16,6,1,5,"ice"),b(0,18,4,28,4,2,"tan"),
    r(-21,-8,2,-21,-8,20,1,"iv"),r(21,-8,2,21,-8,20,1,"iv")];
  const busStop=[b(0,0,2,26,8,2,"ash"),r(-21,-3,2,-21,-3,18,1,"steel"),r(21,-3,2,21,-3,18,1,"steel"),
    b(0,-3,18,25,7,2,"sea"),b(0,7,10,22,2,6,"ice"),b(-13,7,11,5,1,5,"red"),b(12,7,11,5,1,5,"gold")];
  const lamp=[b(0,0,2,4,4,2,"ash"),r(0,0,3,0,0,23,.9,"steel"),b(0,0,25,4,4,2,"gold"),e(0,0,28,4,4,2,"foam")];
  const bench=[b(0,0,4,21,5,3,"wood"),b(0,4,9,21,2,3,"tan"),r(-8,-3,0,-8,-3,8,1,"steel"),r(8,-3,0,8,-3,8,1,"steel")];

  const colors={road:"#6f7076",asphalt:"#5e6067",paving:"#d8c7a9",sidewalk:"#b7aa9f",tile:"#c77c5f",park:"#81965e",lawn:"#9dab68",soil:"#b79570",curb:"#eee0bd",shadow:"#5b655d",brick:"#a46f5e",garden:"#638550"};
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const grain=noise(u/31,v/27),block=noise(u/132,v/157);
    const boulevard=Math.abs(v+28+0.15*(u-500));
    const eastWest=Math.abs(v-249+0.04*(u-512));
    const crossA=Math.abs(u-225-0.12*v),crossB=Math.abs(u-815+0.05*v);
    const park=Math.hypot((u-513)*.78,v-420);
    const upperStreet=Math.abs(v+370);
    const frontStreet=Math.abs(v-585);
    let material=block>.57?"lawn":"park";
    if(boulevard<45)material=boulevard<31?"asphalt":"road";
    else if(boulevard<58)material="sidewalk";
    if(eastWest<29&&v>174)material=eastWest<18?"asphalt":"road";
    if(crossA<25&&v>-485&&v<210||crossB<24&&v>-535&&v<198)material=(crossA<15||crossB<15)?"asphalt":"road";
    if(Math.abs(v)<188&&boulevard>58&&crossA>27&&crossB>26)material=grain>.57?"paving":"sidewalk";
    if(v>407||v<-232&&boulevard>60&&crossA>29&&crossB>29)material=grain>.74?"brick":"paving";
    if(v>283&&park<335)material=park<255?"lawn":"garden";
    if(park>236&&park<250&&v>283)material="curb";
    if(Math.abs(v-351)<10&&u>179&&u<845)material="tile";
    if(Math.abs(v+189)<9&&u>113&&u<969)material="curb";
    if(v>400&&v<425)material="sidewalk";
    if(upperStreet<31)material=upperStreet<19?"asphalt":"road";
    else if(upperStreet<43)material="sidewalk";
    if(frontStreet<30)material=frontStreet<18?"asphalt":"road";
    else if(frontStreet<42)material="sidewalk";
    return {z:0,material};
  }
  const terrain={base:"land",color:colors.paving,floorColor:colors.paving,colors,walkableMaterials:new Set(Object.keys(colors)),sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,18,[.76,.87,.94,1,1.06,1.14,1.22]);}};

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:35,key:"eritrea",place:"エリトリア",
    name:"アスマラのフィアット・タリエロとモダニズム街路",
    site:"アスマラのハルネット通り周辺。直交・放射街路、歩道、公園、初期モダニズムの公共建築が残る市街",
    landmark:"中央塔から翼のような庇を張り出すフィアット・タリエロ、曲面の映画館、列柱アーケードと街路樹",
    description:"街角に着陸した飛行機のように見えるのは、アスマラの給油所フィアット・タリエロ。左右に長く伸びるコンクリートの翼の下には、車の出入りをさえぎる柱が一本もない。",
    sources:[
      ["UNESCO｜アスマラのハルネット通り、歩道、公園と多様な近代建築","https://whc.unesco.org/en/list/1550"],
      ["ICOMOS｜フィアット・タリエロの中央塔、水平の翼、曲線の屋根","https://whc.unesco.org/document/157743#page=101"],
      ["UNESCO｜アスマラの直交・放射街路とモダニズム都市計画","https://whc.unesco.org/document/159755#page=1"],
      ["OpenStreetMap｜フィアット・タリエロ周辺","https://www.openstreetmap.org/#map=16/15.336/38.933"]
    ],
    terrain,fort:fiatTagliero(),fortScale:1.68,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.paving,art.camera.pitch);
      const put=(name,parts,spots)=>{model(name,parts);for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);};
      model("fiat-tagliero",fiatTagliero());
      put("曲面の映画館",cinema,[[302,-460,1.69,90]]);
      put("列柱アーケード",arcade,[[533,-455,1.61,90],[104,-468,1.39,90]]);
      put("自動車工房",workshop,[[942,-458,1.51,90],[61,484,1.44,90]]);
      put("中庭のヴィラ",villa,[[407,-462,1.42,90],[696,-460,1.65,90],[1114,-462,1.47,90],[391,482,1.48,-90],[863,488,1.57,-90]]);
      put("丸いカフェ",cafe,[[97,-268,1.45,90],[937,-272,1.47,90],[717,481,1.53,-90]]);
      put("日陰のロッジア",loggia,[[427,-265,1.58,90],[1054,-276,1.45,90],[298,478,1.39,-90]]);
      put("広場の柱",columnedPost,[[753,-264,1.35,90]]);
      put("前庭のテラス住宅",terraceResidence,[[178,481,1.49,-90],[594,-270,1.47,90],[1000,490,1.51,-90]]);
      put("角地の食料品店",cornerGrocer,[[493,479,1.47,-90],[323,-273,1.45,90]]);
      put("緑地のパビリオン",parkPavilion,[[615,485,1.5,90]]);
      put("路線バスの停留所",busStop,[[1096,528,1.4,-90],[198,324,1.35,-90]]);
      put("道路に沿う乗用車",streetCar,[[114,-357,1.04,90],[711,-380,1.07,-90],[286,258,1.05,90],[411,575,1.08,-90],[849,598,1.03,90]]);
      put("花をつける街路樹",jacaranda,[[-55,-281,1.18],[12,-462,1.22],[225,-499,1.26],[655,-520,1.2],[1034,-461,1.28],[1201,-303,1.24],[1207,-63,1.32],[1140,191,1.18],[933,396,1.26],[661,395,1.19],[320,390,1.24],[120,383,1.22],[-72,291,1.2],[522,645,1.26],[790,660,1.19],[173,654,1.24]]);
      put("歩道の植栽",planter,[[-4,-192,1.08],[351,-211,1.13],[692,-232,1.08],[967,-212,1.12],[1124,-128,1.05],[48,323,1.1],[266,402,1.12],[621,542,1.08]]);
      put("街路灯",lamp,[[62,-324,1.12,90],[364,-324,1.1,90],[697,-324,1.12,90],[1000,-324,1.12,90],[57,540,1.1,-90],[376,540,1.11,-90],[696,540,1.1,-90],[1008,540,1.12,-90]]);
      put("並木のベンチ",bench,[[63,395,1.15,-90],[383,393,1.11,-90],[598,394,1.12,-90],[875,394,1.15,-90]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"fiat-tagliero",x,y,scale*1.68);}};
    }
  },61));
})();
