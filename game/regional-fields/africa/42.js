"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box:b,oval:e,rod:r,taper:t}=fieldShapes;

  // 幅だけを段ごとに絞る屋根。棟が奥行き方向に伸びるので、円屋根ではなく急な切妻に読める。
  function gable(x,y,z,width,depth,steps,material){
    const roof=[b(x,y,z-1,width+4,depth+4,2,"deep")];
    for(let i=0;i<steps;i++)roof.push(b(x,y,z+i*2,Math.max(7,width-i*(width-8)/steps),depth,2,material));
    roof.push(b(x,y,z+steps*2,7,depth,2,"ink"));
    for(const side of [-1,1]){
      roof.push(r(x+side*(width*.43),y+depth*.53,z-1,x,y+depth*.53,z+steps*2+3,1.6,"ink"));
      roof.push(r(x+side*(width*.43),y-depth*.53,z-1,x,y-depth*.53,z+steps*2+3,1.2,"tea"));
    }
    return roof;
  }

  // ホロンボの食堂と左右の寝小屋を、低い石積み・急なA字屋根・煙突の輪郭でまとめる。
  function horomboHuts(){
    const p=[e(0,0,3,43,31,3,"slate"),b(0,-7,9,40,26,9,"ash"),b(0,-7,19,38,24,3,"wood"),
      ...gable(0,-7,21,40,26,8,"sea"),b(0,19,10,14,2,11,"deep"),e(0,20,18,14,2,6,"deep"),
      b(0,24,4,23,10,2,"tan"),r(-16,15,8,-16,15,28,1,"iv"),r(16,15,8,16,15,28,1,"iv"),
      b(-26,-10,20,13,12,12,"ash"),...gable(-26,-10,28,18,13,5,"moss"),b(-26,0,21,6,1,7,"deep"),
      b(26,-10,20,13,12,12,"ash"),...gable(26,-10,28,18,13,5,"moss"),b(26,0,21,6,1,7,"deep"),
      b(-10,-5,38,7,7,16,"ink"),b(-10,-5,55,9,9,2,"slate"),b(-10,-5,57,5,5,1,"ash"),
      b(14,-6,29,12,8,4,"tan"),b(14,-6,34,14,10,2,"ice")];
    for(const x of [-14,0,14])p.push(b(x,20,14,4,1,6,"ice"));
    return p;
  }

  const aFrameCabin=[e(0,0,2,22,16,2,"slate"),b(0,-4,8,20,14,8,"ash"),...gable(0,-4,15,24,16,6,"sea"),
    b(0,11,8,7,1,8,"deep"),b(0,13,4,12,5,2,"tan"),r(-9,-5,14,-9,-5,23,1,"ink"),r(9,-5,14,9,-5,23,1,"ink")];
  const diningAnnex=[b(0,0,7,32,17,7,"wood"),b(0,0,15,34,19,2,"tan"),...gable(0,0,17,36,20,7,"moss"),
    b(0,16,8,25,2,6,"deep"),...[-18,0,18].flatMap(x=>[b(x,17,13,3,1,5,"ice"),r(x,-7,18,x,-7,32,1,"ink")]),
    b(-12,-7,26,6,6,15,"ink"),b(-12,-7,42,8,8,2,"slate")];
  const rangerStore=[b(0,0,6,25,14,6,"wood"),b(0,0,14,27,16,2,"tan"),...gable(0,0,16,29,16,5,"tea"),
    b(0,14,7,8,1,7,"deep"),b(14,-3,10,7,6,8,"ash"),b(14,-3,19,9,8,2,"slate"),
    e(-9,7,6,7,6,5,"gold"),e(-2,7,6,6,5,4,"clay")];
  const campTable=[b(0,0,5,26,13,3,"wood"),b(0,0,9,22,10,2,"tan"),r(-8,-6,1,-8,-6,8,1,"wood"),r(8,-6,1,8,-6,8,1,"wood"),
    r(-8,6,1,-8,6,8,1,"wood"),r(8,6,1,8,6,8,1,"wood"),e(-7,0,12,5,5,3,"red"),e(4,1,12,5,4,3,"gold")];
  const trailSign=[b(0,0,2,9,7,2,"slate"),r(0,0,3,0,0,25,1.5,"wood"),b(0,0,22,16,2,6,"tan"),b(0,1,24,12,1,3,"iv"),
    r(-7,0,17,7,0,17,1,"wood")];
  const cairn=[e(0,0,2,17,14,3,"slate"),e(-4,1,6,12,10,5,"ash"),e(3,-2,8,10,8,5,"tea"),e(0,1,13,7,6,4,"iv")];
  const lavaBoulder=[e(-10,0,5,19,13,5,"ink"),e(8,2,8,22,16,8,"slate"),e(19,-4,5,11,8,4,"ash"),r(-14,2,7,-25,5,18,1.5,"ink")];
  const groundsel=[r(0,0,0,1,0,27,3.2,"wood"),r(1,0,15,-8,2,38,2.2,"wood"),r(1,0,18,11,-3,41,2.1,"wood"),
    e(-9,2,34,18,12,8,"moss"),e(10,-3,37,19,13,9,"moss"),e(0,1,43,20,15,8,"lime"),
    r(-7,2,40,-20,4,37,1.4,"tea"),r(7,-3,41,21,-6,37,1.4,"tea"),r(0,1,44,2,17,39,1.3,"lime")];
  const lobelia=[r(0,0,0,0,0,21,2.1,"wood"),e(0,0,17,17,15,6,"moss"),e(-5,2,22,13,11,6,"lime"),e(6,-2,22,14,11,6,"lime"),
    r(0,0,22,0,0,37,1.8,"wood"),e(0,0,38,9,8,6,"ice"),e(0,0,43,5,5,4,"sun")];
  const heath=[e(0,0,4,20,15,4,"moss"),e(-9,3,10,14,11,7,"tea"),e(9,-3,11,15,11,8,"lime"),r(-2,-2,3,2,-2,17,1.2,"wood")];
  const tussock=[e(0,0,3,21,16,3,"moss"),r(-7,0,2,-12,2,17,1.1,"tan"),r(-3,0,2,-4,4,21,1,"tan"),r(4,0,2,8,-4,22,1,"tan"),r(9,0,2,14,3,16,1,"tan")];
  const heatherBank=[e(0,0,3,43,23,3,"tea"),e(-17,4,10,25,18,8,"moss"),e(13,-4,11,29,19,9,"moss"),e(1,2,17,25,17,9,"lime"),
    r(-17,-3,4,-19,-2,23,1.8,"wood"),r(12,1,4,17,5,27,1.7,"wood"),r(0,-7,7,2,-9,26,1.5,"tea")];
  const talusOutcrop=[e(-17,0,4,25,17,4,"ink"),e(4,4,8,31,21,8,"slate"),e(23,-5,6,19,13,6,"ash"),e(-1,-12,14,18,12,8,"slate"),
    r(-20,1,7,-34,4,20,1.8,"ink"),r(12,4,13,31,7,19,1.5,"tea")];
  const packRest=[b(0,0,3,24,12,3,"wood"),e(-7,0,8,7,6,7,"clay"),e(5,-1,8,8,6,7,"red"),b(12,0,6,6,7,5,"tan"),
    r(-10,-7,2,11,-7,2,1,"tea"),r(-10,7,2,11,7,2,1,"tea")];

  const colors={heath:"#6f8752",moss:"#879b57",olive:"#9ca25c",grass:"#a9ad68",peat:"#887052",trail:"#ca9d69",grit:"#b78658",scree:"#9b8870",lava:"#5c5857",slate:"#706c69",lichen:"#b8b38a",ash:"#c7bca6",snow:"#e4e5d7",shadow:"#526646",ridge:"#766959",camp:"#c9af87"};
  const {noise}=createFieldTerrainGrid();
  // 岩の帯を横切る折り返し。宿泊棟は南の棚、北には登山者の荷ほどき場を置く。
  const turns=[[0,0],[120,184],[359,-226],[529,206],[764,-174],[969,70],[1240,-339]];
  function trailDistance(u,v){
    let d=Infinity;
    for(let i=1;i<turns.length;i++){
      const [x,y]=turns[i-1],dx=turns[i][0]-x,dy=turns[i][1]-y;
      const t=Math.min(1,Math.max(0,((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy)));
      d=Math.min(d,(u-x-dx*t)**2+(v-y-dy*t)**2);
    }
    return Math.sqrt(d);
  }
  const campPath=fieldStreet(330,297,-5);
  function sample(u,v){
    const broad=noise(u/96,v/79),grain=noise(u/17,v/21);
    const row=campPath.along(u,v),offset=campPath.across(u,v);
    const shelf=Math.max(Math.abs(row-25)-261,Math.abs(offset-18)-81);
    if(shelf<0){
      const step=Math.min(Math.abs(row+155),Math.abs(row+45),Math.abs(row-57),Math.abs(row-184));
      if(Math.abs(offset)<11||step<10&&offset>0&&offset<57)return {z:0,material:"trail"};
      return {z:0,material:shelf>-10?"peat":grain>.6?"scree":"camp"};
    }
    if(Math.abs(u-529)<13&&v>197&&v<282)return {z:0,material:"trail"};
    if(Math.abs(u-305)<142&&v< -211&&v> -343)return {z:0,material:Math.abs(v+238)<13?"trail":"scree"};
    const height=Math.max(0,Math.abs(v)-211);
    const seam=u+.32*v+56*broad+16*grain;
    const ridge=Math.abs(Math.sin(seam/102));
    const shoulder=v<0?Math.max(0,Math.abs(u-305)-142,-v-343):Math.max(0,shelf);
    const z=7*Math.floor(Math.min(1,shoulder/108)*Math.min(13,height/21)*(v<0?.55+ridge*.74:.12+ridge*.37));
    const d=trailDistance(u,v)+6*(grain-.5);
    if(d<23)return {z,material:d<14?"trail":"grit"};
    if(v< -262&&ridge>.65)return {z,material:grain>.63?"lichen":grain>.44?"slate":"lava"};
    if(height>35||ridge>.79||u>693&&v<61)return {z,material:ridge>.92?"lava":grain>.66?"ridge":broad>.54?"slate":"scree"};
    return {z,material:broad>.6?"olive":grain>.62?"moss":ridge<.28?"shadow":"heath"};
  }
  const terrain={base:"land",color:colors.heath,floorColor:colors.heath,colors,features:[],sample,
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,400,18,[.73,.84,.93,1,1.07,1.16,1.25]);}};

  const fort=horomboHuts(),fortScale=1.51;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:42,key:"tanzania",place:"タンザニア",name:"キリマンジャロ、ホロンボ小屋と高山湿原の登山道",
    site:"キリマンジャロ南東斜面のマランゲ・ルート。ホロンボ小屋とヒース・湿原帯、火山礫の登山道",
    landmark:"急なA字屋根の山小屋、石積みのケルン、火山礫の道、太い幹のジャイアント・セネシオとロベリア",
    description:"ホロンボ小屋で休む登山者の道は、森を抜けると背の高いヒースと湿原へ変わる。太い幹のジャイアント・セネシオやロベリアを見つけながら、火山礫の道をゆっくり上る。",
    sources:[
      ["TANAPA｜マランゲ・ルートのA字形小屋と食堂","https://tanzaniaparks.go.tz/tourism/visitor-information/accommodation/type/mountain-huts"],
      ["TANAPA｜マランゲ・ルートはマンダラ小屋・ホロンボ小屋を経て上部へ続く","https://www.tanzaniaparks.go.tz/uploads/publications/en-1633027058-KI.pdf#page=2"],
      ["UNESCO｜キリマンジャロのヒース・湿原、高山砂漠、山頂へ続く五つの植生帯","https://whc.unesco.org/en/list/403/"],
      ["TANAPA｜火山のカルデラ・火口・火山灰地形と高度による植生の移り変わり","https://www.tanzaniaparks.go.tz/geoparks-mt-kilimanjaro"],
      ["OpenStreetMap｜Horombo Huts とマランゲ・ルート","https://www.openstreetmap.org/#map=15/-3.143/37.455"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.heath,art.camera.pitch);
      model("horombo-huts",fort);
      const place=(label,parts,points)=>{model(label,parts);for(const [u,v,s,a=0] of points)scene.place(label,u,v,s,heading+a);};
      const cabin=(d,k)=>campPath.lot(d,59,k);
      place("A字形の寝小屋",aFrameCabin,[cabin(-155,1.29),cabin(-45,1.24),cabin(57,1.27)]);
      place("山小屋の食堂別棟",diningAnnex,[cabin(184,1.28)]);
      place("山小屋の物置",rangerStore,[[222,-292,1.24,90]]);
      place("食堂前のテーブル",campTable,[campPath.lot(120,32,1.05),campPath.lot(256,31,1.08)]);
      place("登山道の案内板",trailSign,[[70,-237,1.15,84],[396,-270,1.14,90],[788,-252,1.16,93],[1134,-209,1.13,126]]);
      place("石積みのケルン",cairn,[[10,-447,1.27,28],[216,-505,1.19,51],[432,-493,1.27,66],[691,-514,1.25,82],[950,-473,1.22,107],[1161,-315,1.22,132],[99,325,1.29,-27],[437,433,1.23,-8],[818,414,1.28,49],[1110,304,1.2,71]]);
      place("火山岩",lavaBoulder,[[-112,-372,1.4,37],[58,-509,1.29,56],[289,-548,1.39,61],[577,-553,1.36,82],[873,-536,1.43,91],[1115,-414,1.32,117],[-123,286,1.42,-31],[108,435,1.29,-12],[676,467,1.25,27],[1016,421,1.34,67],[1219,102,1.39,105]]);
      place("ジャイアント・セネシオ",groundsel,[[-75,-286,1.46,11],[54,-471,1.4,45],[305,-501,1.48,61],[722,-521,1.32,88],[1046,-421,1.45,117],[-71,312,1.39,-18],[174,506,1.19,-7],[523,555,1.17,14],[790,502,1.47,44],[1044,392,1.4,70],[1183,196,1.36,105]]);
      place("高山ロベリア",lobelia,[[-136,-217,1.31,12],[151,-348,1.29,46],[459,-507,1.31,74],[826,-466,1.38,94],[1117,-282,1.27,126],[-123,377,1.36,-19],[83,505,1.27,-14],[364,579,1.22,4],[682,575,1.29,31],[941,488,1.38,59],[1171,338,1.28,93]]);
      place("ヒースの茂み",heath,[[-162,-229,1.29,17],[-111,-473,1.32,25],[91,-534,1.25,44],[474,-559,1.37,73],[791,-544,1.31,89],[1042,-498,1.39,113],[1210,-268,1.29,132],[-180,225,1.35,-18],[-63,424,1.3,-21],[298,568,1.19,3]]);
      place("湿原の草束",tussock,[[-119,-250,1.33,16],[52,-404,1.28,39],[247,-458,1.37,59],[616,-502,1.25,82],[883,-489,1.34,100],[1168,-360,1.3,126],[-167,313,1.29,-27],[92,378,1.38,-12],[364,466,1.31,9],[751,593,1.26,33],[1007,454,1.28,61],[1179,254,1.36,93]]);
      place("岩棚のヒース帯",heatherBank,[[-91,486,1.42,-18],[170,574,1.39,-1],[592,617,1.47,27],[908,570,1.37,56],[1133,405,1.36,86],[-51,-505,1.29,31]]);
      place("黒い火山岩の露頭",talusOutcrop,[[78,615,1.38,-9],[422,645,1.47,16],[1032,588,1.44,60],[1181,-93,1.4,121]]);
      place("荷物を下ろす台",packRest,[[317,-292,1.18,90],[735,-276,1.17,95],[1038,-221,1.13,122]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,k){stamp(ctx,"horombo-huts",x,y,k*fortScale);}};
    }
  },66));
})();
