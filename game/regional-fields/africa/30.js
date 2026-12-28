"use strict";

(()=>{
  const {box:b,oval:e,rod:r,taper:t}=fieldShapes;
  const az=battleArt.camera.heading;
  // 旧病院の外階段。踊り場から左右の階段がふくらみ、前庭で再び近づく。
  const hospital=[
    b(0,-12,18,28,12,18,"iv"),b(0,-12,4,29,13,4,"tan"),
    b(0,-12,38,31,14,2,"tea"),b(0,-13,41,28,10,2,"clay"),b(0,-14,44,25,5,1,"tea"),
    b(0,-4,32,11,7,13,"iv"),b(0,3,28,6,1,9,"deep"),e(0,3,37,6,1,6,"deep"),
    b(0,1,46,13,5,1,"tan"),e(0,0,46,9,3,7,"iv"),e(0,3,46,3,1,3,"sea"),
    b(0,4,10,11,6,9,"tan"),b(0,10,8,5,1,7,"ink"),b(0,5,20,15,7,1,"iv"),
    b(0,28,1,13,5,1,"tan"),b(0,21,2,7,6,2,"ash")
  ];
  for(const side of [-1,1]){
    const x=side*28;
    hospital.push(b(x,-9,20,5,15,19,"iv"),b(x,-9,40,6,16,1,"clay"),
      b(x,6,30,2,1,5,"deep"),b(x,6,12,2,1,5,"sea"),
      b(side*18,0,29,4,1,6,"sea"),b(side*18,1,36,5,1,1,"tan"),
      b(side*33,-10,28,1,4,5,"slate"),b(side*33,-10,12,1,4,5,"deep"));
    let prev;
    for(let step=0;step<=13;step++){
      const theta=step*Math.PI/13;
      const x=side*(10+11*Math.sin(theta)),y=17-11*Math.cos(theta),z=20-1.32*step;
      hospital.push(b(x,y,z/2,4,3,z/2,"iv"),b(x,y,z,4,3,.65,"ash"));
      const post=[x+side*4*Math.sin(theta),y-3*Math.cos(theta),z+5];
      hospital.push(r(post[0],post[1],z-2,...post,1.1,"iv"));
      if(prev)hospital.push(r(...prev,...post,1.2,"tan"));
      prev=post;
    }
  }

  // 低い位置の幹につくカカオの実、上を覆う日陰樹、若い苗を別々に描く。
  const cacao=[r(0,0,0,-2,1,28,3,"wood"),r(-1,0,11,13,-4,24,2,"wood"),
    r(0,0,14,-14,5,22,2,"tea"),e(-12,3,24,14,11,7,"moss"),e(12,-5,26,13,12,9,"moss"),
    e(-2,0,32,15,14,8,"lime"),e(-4,3,13,3,2,6,"sun"),e(3,2,8,2,3,5,"red")];
  const canopy=[r(0,0,0,5,3,46,4,"tea"),r(3,1,29,-17,2,46,3,"wood"),
    r(3,2,34,21,1,51,2,"tea"),e(-14,3,48,19,18,9,"moss"),e(17,-1,53,18,20,11,"moss"),
    e(-3,-2,59,21,16,8,"lime"),e(4,8,45,18,11,9,"moss")];
  const seedlings=[e(0,1,4,14,8,4,"moss"),r(0,0,3,13,2,13,3,"lime"),
    r(2,1,2,3,-9,16,3,"moss"),r(2,0,3,-11,5,11,3,"lime")];
  const kiln=[b(-4,-4,12,24,12,12,"clay"),b(-4,-4,25,26,15,1,"slate"),
    b(-4,-5,28,26,9,2,"steel"),b(-4,-5,31,26,4,1,"slate"),
    b(-12,8,7,7,1,7,"deep"),e(-12,8,14,7,1,4,"ink"),b(9,8,10,5,2,5,"wood"),
    b(24,1,6,7,7,6,"tea"),t(24,1,10,46,6,3,1,"clay"),b(24,1,56,5,5,1,"tea")];
  const trolley=[b(0,0,6,15,8,2,"deep"),b(0,0,12,16,9,5,"tea"),b(0,0,17,15,8,1,"tan"),
    e(-5,0,19,7,6,3,"gold"),e(7,0,18,6,6,3,"wood")];
  for(const x of [-9,9])trolley.push(r(x,-8,4,x,8,4,4,"ink"));
  const engine=[b(0,0,7,22,9,3,"slate"),r(-3,0,16,18,0,16,7,"deep"),
    b(-13,0,17,8,8,9,"sea"),b(-13,8,20,5,1,4,"ink"),b(-13,0,27,11,11,1,"deep"),
    b(15,0,27,3,3,6,"ink"),b(15,0,33,4,4,1,"slate"),e(0,0,23,4,4,3,"gold"),
    r(-13,-9,5,-13,9,5,5,"ink"),r(2,-9,5,2,9,5,5,"ink"),r(14,-9,4,14,9,4,4,"ink"),
    r(-12,10,5,12,10,5,1,"red")];
  const shed=[b(0,-7,10,31,7,10,"tan"),b(0,0,21,34,18,2,"tea"),
    b(0,-2,24,34,12,1,"red"),b(0,-2,26,34,6,1,"clay"),b(-14,1,8,11,2,8,"wood"),
    b(13,1,10,6,1,7,"slate"),b(19,7,3,9,5,3,"tea")];
  for(const x of [-29,-6,6,29])shed.push(b(x,14,10,1,1,10,"iv"));
  const vats=[b(0,0,2,23,15,2,"slate"),b(0,0,7,22,14,3,"wood"),
    b(-11,0,10,9,12,1,"tan"),b(10,0,10,9,12,1,"tea"),b(-6,2,12,4,10,1,"iv")];
  const scales=[b(0,0,3,14,11,3,"wood"),b(-9,-3,13,2,2,9,"slate"),b(1,-3,22,13,2,1,"deep"),
    r(9,-3,22,9,-3,12,1,"ink"),e(9,-3,12,6,6,2,"steel"),e(-4,5,10,5,5,6,"tan")];
  const depot=[b(0,0,10,23,14,10,"iv"),b(0,14,9,9,1,9,"wood"),b(-15,14,12,3,1,4,"sea"),
    b(0,2,21,26,20,1,"slate"),b(0,0,24,26,13,2,"steel"),b(0,0,27,26,5,1,"foam"),
    b(20,18,10,1,1,10,"tea"),b(-20,18,10,1,1,10,"tea")];
  // 乾燥床は地表に直に敷く。引き出した棚の豆と覆いの下に残る暗い縁。
  const colors={moss:"#54784a",leaf:"#809b48",shade:"#335943",bank:"#785041",soil:"#ad6543",
    path:"#d59a66",grit:"#c98752",beam:"#784936",rail:"#514d49",bean:"#8c4935",dry:"#b6683d",
    curb:"#e4bf91",yard:"#c59563",grass:"#94a554",roof:"#d0b29b",tile:"#dbccb0"};
  const {noise}=createFieldTerrainGrid();
  const siding=u=>-325+Math.min(88,Math.max(0,u-770)*.4);
  function sample(u,v){
    const grove=noise(u/92,v/66),speck=noise(u/13,v/15);
    const root=grove>.66?"shade":speck>.7?"leaf":"moss";
    const terrace= v-25*Math.cos(u/105)-grove*19;
    if(v>236 && (u<144||u>858||v>517)){
      const step=Math.floor(Math.max(0,terrace-255)/95);
      return {z:Math.min(5,step)*10.5,material:(terrace-255)%95<10?"bank":root};
    }
    if(v< -436 || u< -110 || u>1260){
      const d=Math.max(-v-436,-u-110,u-1260);
      return {z:Math.max(0,Math.floor((d+grove*59)/55))*10.5,material:root};
    }
    const sidingGap=Math.abs(v-siding(u));
    if(sidingGap<18 && u>65){
      return {z:0,material:Math.abs(sidingGap-9)<2.4?"rail":u%17<5?"beam":"yard"};
    }
    if(v< -206)return {z:0,material:u<97||u>1117?root:sidingGap<25?"grit":"yard"};
    if(u>176&&u<844&&v>259&&v<514){
      const bay=(u-176)%166;
      if(bay<124){
        const dark=bay<8||bay>116||v<271||v>499||Math.abs(v-380)<5;
        if(dark)return {z:3.5,material:"curb"};
        if(u<313&&v<355||u>510&&u<670&&v<417){
          return {z:7,material:bay%23<5?"curb":"roof"};
        }
        if(v<292+bay*.12)return {z:3.5,material:"beam"};
        if(u>670&&v>390+bay*.5)return {z:3.5,material:"yard"};
        return {z:3.5,material:speck>.63||bay%26<4?"bean":"dry"};
      }
      return {z:0,material:"soil"};
    }
    const fan=Math.hypot((u-249)*.8,v);
    const lane=Math.abs(v-84*Math.sin((u-229)/134));
    let material=grove>.55?"grass":"leaf";
    if(Math.abs(v-212)<27 || Math.abs(v+182)<19||Math.abs(u-831)<25)material="soil";
    if(fan<144)material=fan<111?"grass":fan<118?"curb":"path";
    if(Math.abs(v)<27&&u<142||lane<29&&u>330)material=speck>.62?"grit":"path";
    // 低地から乾燥床へ続く石畳。
    const route=Math.abs(u-521-.25*v);
    if(route<23||Math.abs(u-249)<21&&v<0)material=route>18&&route<23?"curb":"tile";
    if(fan<28)material=fan<19?"soil":"curb";
    if(u>745&&v>35&&v<197&&u<1059)material=grove>.6?"grit":"yard";
    return {z:0,material};
  }
  const terrain={base:"land",color:colors.moss,colors,walkableMaterials:new Set(Object.keys(colors)),sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,392,16,[.7,.82,.91,1,1.09,1.17,1.25])}};
  registerRegionalField(withJapanFortEntrance({
    id:30,country:"africa",key:"sao-tome-principe",place:"サントメ・プリンシペ",
    name:"アグア・イゼ農園の旧病院とカカオの乾燥場",
    site:"サントメ島東岸のロサ・アグア・イゼ。農園の中庭と旧病院、鉄道跡",
    landmark:"左右にカーブする旧病院の外階段とアーチ窓、農園鉄道のトロッコと日干しのカカオ豆",
    description:"日差しをたっぷり受けるように、カカオ豆を薄く広げて乾かす。今は線路の跡が残るアグア・イゼの農園で、かつて収穫物を運んでいたのは小さな鉄道だった。",
    sources:[
      ["Focus on Geography｜アグア・イゼの旧病院と外階段の写真（図15・16）","https://mail.focusongeography.org/publications/articles/toma/index.html"],
      ["Estudos Históricos｜カカオ農園の配置と鉄道網","https://www.scielo.br/j/eh/a/RGKP3N4W94qtvWWLGyPJ5cc/?lang=pt"],
      ["São Tomé Expert｜農園都市の街区と病院の両翼","https://www.saotomeexpert.pt/pt/sao-tome-und-principe-landesinformation/sao-tome-geschichte-die-plantagen-rocas/sao-tome-plantagen-design-roca-cidade/"]
    ],terrain,fort:hospital,fortScale:1.68,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const thisScale=this.fortScale,land=terrain.build(renderer,art.camera),view=createFieldScenery(land,sceneryFrame,colors.shade,art.camera.pitch);
      model("hospital",hospital);
      function plant(label,parts,points){
        model(label,parts);
        for(const [u,v,k,turn=0] of points)view.place(label,u,v,k,az+turn);
      }
      plant("乾燥炉",kiln,[[536,-386,1.35,90]]);
      plant("駅舎",depot,[[293,-390,1.35,90]]);
      plant("選別小屋",shed,[[743,-388,1.33,90],[949,-374,1.28,90]]);
      plant("軽便貨車",trolley,[[201,-325,1.2,90],[248,-325,1.2,90],[692,-325,1.21,90],[923,siding(923),1.2,112]]);
      plant("農園鉄道の機関車",engine,[[305,-325,1.3,90]]);
      plant("秤",scales,[[483,-263,1.2,70],[829,-234,1.15,85]]);
      plant("発酵箱",vats,[[349,-254,1.17,90],[418,-260,1.18,90],[637,-248,1.28,87],[707,-244,1.25,90]]);
      plant("日陰樹",canopy,[[-43,382,1.48],[184,678,1.32,67],[433,758,1.49,15],[773,709,1.39,21],[969,473,1.3],[1141,367,1.27,62],
        [1120,-99,1.36],[56,-315,1.26],[159,-511,1.39],[388,-499,1.43,40],[652,-527,1.36,67],[921,-524,1.38,46],[1162,-333,1.52]]);
      plant("カカオ",cacao,[[40,345,1.23],[131,393,1.3,35],[80,473,1.34,-22],[24,564,1.42],[144,575,1.25],
        [254,567,1.42],[312,642,1.26],[391,551,1.3,-19],[518,602,1.48,35],[626,556,1.34],[723,605,1.24,15],[818,548,1.19],[893,648,1.34],[978,590,1.34],
        [915,375,1.36,-42],[1048,386,1.36],[1096,214,1.44],[1183,35,1.37],[1247,153,1.43],[1173,-191,1.28],[1032,-306,1.31],[1092,-410,1.23],
        [791,-483,1.31,24],[518,-481,1.2],[260,-516,1.2],[122,-409,1.25],[-41,-251,1.28],[127,-227,1.31]]);
      plant("実生苗",seedlings,[[7,298,1.33],[121,320,1.54],[47,404,1.29],[137,503,1.44],[329,556,1.22],[468,552,1.38],[578,662,1.33],
        [678,543,1.28],[852,594,1.46],[993,345,1.33],[1097,298,1.36],[1102,33,1.37],[1227,-254,1.18],[981,-452,1.35],[699,-460,1.37],[50,-219,1.21]]);
      return {...view,terrain:land,name:this.name,description:this.description,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"hospital",x,y,scale*thisScale)}};
    }
  },68));
})();
