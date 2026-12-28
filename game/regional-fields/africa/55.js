"use strict";
(()=>{
  const {box:b,oval:e,rod:r}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  // 正門の立石と横石。円盤は溝に沿って戸口の左脇まで転がした状態。
  const door=[
    b(2,3,2,32,15,2,"slate"),b(11,17,3,13,13,2,"wood"),b(11,28,1,15,4,1,"tan"),
    b(-7,-1,23,6,12,23,"ash"),b(29,-2,22,6,13,22,"ash"),
    b(11,10,21,12,2,17,"ink"),b(9,-1,44,26,15,5,"slate"),b(9,-3,49,24,12,2,"ash"),
    b(-2,12,21,2,3,18,"tea"),b(24,12,21,2,3,18,"tea"),b(11,12,38,15,3,2,"wood"),
    b(-24,-7,13,10,9,13,"clay"),b(-18,-6,28,6,10,4,"tea"),
    e(-18,14,19,17,5,18,"slate"),e(-18,18,19,16,3,17,"steel"),
    e(-18,20,19,14,2,15,"ash"),e(-21,21,18,9,2,11,"steel"),
    r(32,13,1,32,13,31,1.5,"wood")
  ];
  const colors={iron:"#a45438",scarlet:"#c46a44",dust:"#d58a56",brick:"#964c38",
    beam:"#985c3c",board:"#be8350",sap:"#d49e61",slab:"#ad9881",grain:"#95806c",crack:"#735a4d",
    moss:"#839142",fern:"#517036",deep:"#38492d",clay:"#82422e",gravel:"#714f3c",root:"#a08154"};
  const lip=u=>236+Math.max(0,172-u)*.46+Math.max(0,u-711)*.29+42*Math.cos((u-50)/104);
  const forecourt=fieldStreet(704,-245,-18);
  // 空堀を横切る土橋から岩の広場へ上がり、王宮前で折れる参道。
  const approach=v=>v>360?417+(v-360)*.48:417+(360-v)*.53;
  function sample(u,v){
    const along=forecourt.along(u,v),across=forecourt.across(u,v);
    if(along>=-144&&along<=304&&across>=-151&&across<37){
      const entrance=Math.abs(along-14)<15||Math.abs(along-176)<15;
      if(across>18||across< -137||along< -135||along>295)return {z:0,material:"brick"};
      if(across> -19||entrance&&across> -81)return {z:0,material:across> -19&&Math.floor(along/18)%4===0?"grain":"slab"};
      return {z:0,material:across< -116?"moss":"dust"};
    }
    const f=noise(u/16,v/14),h=noise(u/95,v/71);
    const cut=v-lip(u),back=-v-228-58*Math.sin((u+160)/189)-21*h;
    const edge=Math.abs(u-approach(v)),span=43+Math.max(0,180-v)*.23;
    if(v>68&&edge<span+19){
      const step=Math.max(0,Math.floor((cut-171)/36));
      if(edge>span)return {z:3.5*Math.min(17,step),material:edge<span+8?"brick":"grain"};
      return {z:3.5*Math.min(17,step),material:cut>0&&cut<193?(cut%19<4?"beam":"board"):v%36<5?"grain":"dust"};
    }
    if(cut>0){
      const floor=85+24*h,side=cut<floor?cut:(2*floor-cut)*.86;
      if(side>0)return {z:-3.5*Math.floor(Math.min(23,side*.24)),material:side>76?"gravel":side>53?"clay":f<.52?"iron":"brick"};
      const rise=Math.min(36,Math.floor(-side*.115));
      return {z:3.5*rise,material:h>.63?"deep":f>.67?"moss":"fern"};
    }
    if(back>0){
      const bench=Math.min(6,Math.floor((back+15*h)/89));
      return {z:bench*14,material:back%89<12?"brick":h>.62?"fern":f>.58?"root":"moss"};
    }
    // 正門前の板敷きは扇状に広がり、露出した花崗岩の集会場に行き着く。
    const width=54+Math.max(0,u)*.16;
    if(u<348&&u> -79&&Math.abs(v)<width){
      const end=348-(Math.floor((v+123)/25)%3)*13;
      if(u<end)return {z:0,material:Math.abs(v)>width-7||((u+96)%16)<3.5?"beam":f>.63?"sap":"board"};
    }
    // 花崗岩の節理が板敷きの先から王宮の前庭まで露出する。
    const seam=v+.34*(u-548)+28*Math.sin(u/103);
    if(u>265+89*h&&u<842+102*h&&seam> -83-81*h&&seam<76+64*h){
      const joint=seam+11*Math.cos(u/41);
      const fissure=Math.abs(joint+34)<3&&u<657||Math.abs(joint-51)<4&&u>526;
      if(fissure)return {z:0,material:"crack"};
      return {z:0,material:h+.31*f>.85?"grain":joint>72?"dust":"slab"};
    }
    if(cut>-18||back>-17)return {z:0,material:"brick"};
    return {z:0,material:h>.67?"moss":h<.39?"iron":f>.64?"dust":"scarlet"};
  }
  const terrain={colors,base:"land",color:colors.iron,floorColor:colors.iron,sample,features:[],
    walkableMaterials:new Set(["iron","scarlet","dust","brick","beam","board","sap","slab","grain","crack","moss"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,29,[.73,.86,.92,1,1.08,1.14,1.22]);}};
  // 王宮の急勾配の木の屋根と、棟を越えて交差する破風板。
  const hall=[b(0,0,3,34,22,3,"ash"),b(0,0,21,27,17,16,"wood"),
    b(9,18,18,5,2,12,"deep"),b(-13,18,24,4,1,5,"tan"),b(0,0,38,33,22,2,"tea")];
  for(let k=0;k<10;k++)hall.push(b(0,0,40+k*2,33,22-k*2.08,1,k%5===0?"tea":"slate"));
  for(const x of [-30,30])for(const sign of [-1,1])hall.push(r(x,sign*23,38,x,-sign*5,62,1.6,"wood"));
  const pavilion=[b(0,0,2,28,23,2,"clay"),b(0,-4,18,26,15,14,"iv"),b(0,12,19,23,1,10,"deep"),
    b(0,0,34,31,23,2,"tea"),b(0,0,39,25,17,3,"red"),b(0,0,44,19,11,3,"clay"),b(0,0,49,13,6,3,"red")];
  for(let x=-24;x<=24;x+=12)pavilion.push(r(x,19,4,x,19,33,1.5,"tan"));
  const fig=[r(0,0,-4,3,0,39,5,"tea"),r(1,0,13,-15,-6,30,3,"wood"),r(0,1,17,17,4,32,3,"wood"),
    e(-16,-4,33,22,17,14,"moss"),e(16,5,37,19,20,18,"moss"),e(-4,2,46,23,18,16,"lime")];
  const thicket=[e(0,0,7,16,15,11,"moss"),e(11,6,10,11,11,11,"lime"),e(-12,-6,5,11,10,9,"moss")];
  const boulder=[e(-6,0,4,20,14,9,"slate"),e(9,2,8,12,13,12,"ash"),e(21,3,3,9,7,6,"tea")];
  const stone=[b(0,0,12,6,4,13,"slate"),b(1,0,25,5,3,2,"ash")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:55,key:"madagascar",place:"マダガスカル",name:"アンブヒマンガの王丘と転がす石の扉",
    site:"マダガスカル中央高地、アンブヒマンガの王丘。正門から広場へ上がる道を短くまとめ、丘を守る空堀を手前に配した。",
    landmark:"アンバトゥミツァンガナ門の立石と円盤状の扉。屋根の両端で木を交差させた王宮と、森に刻まれた防御の溝。",
    description:"門の横の丸い石は、車輪のように転がして通り道をふさぐ大きな扉。王の丘を守る石の門は、全部で十四もあった。",
    sources:[["ユネスコ｜王丘の十四の石門、広場と防御溝","https://whc.unesco.org/en/list/950/"],
      ["Wikimedia Commons｜正門の石の円盤と王宮の外観","https://commons.wikimedia.org/wiki/Ambohimanga"],
      ["メトロポリタン美術館｜王丘の森と建築","https://www.metmuseum.org/ko/perspectives/ambohimanga"]],
    terrain,fort:door,fortScale:1.68,
    build(art,{renderer,sceneryFrame,model,stamp,heading}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.deep,art.camera.pitch);
      model("円盤の石門",door);
      for(const [key,shape] of [["木造王宮",hall],["離宮",pavilion],["大樹",fig],["灌木",thicket],["花崗岩",boulder],["立石",stone]])model(key,shape);
      const court=(key,along,offset,size)=>{
        const [u,v,k,angle]=forecourt.lot(along,offset,size);
        scene.place(key,u,v,k,heading+angle);
      };
      court("木造王宮",0,-78,1.58);
      court("離宮",176,-78,1.49);
      for(const d of [-112,-53,75,126,230,280])court("立石",d,-26,1.08);
      for(const u of [73,157,294,440,511])scene.place("立石",u,-218,1.08,heading+90);
      for(const [u,v,k] of [[-70,-284,1.63],[42,-313,1.44],[193,-283,1.72],[357,-333,1.25],[467,-294,1.72],[538,-398,1.44],[1056,-293,1.58],[1148,-213,1.25],[1194,-45,1.35],[-108,352,1.35],[692,-502,1.23],[922,-540,1.37]])scene.place("大樹",u,v,k,heading+u);
      for(const v of [304,417,537])for(const sign of [-1,1])scene.place("立石",approach(v)+sign*51,v,1.26,heading+(v>360?-26:28));
      // 参道の切通しで露出する根と、斜面を抱く二股の幹。
      model("崖の根張り",[
        r(-23,4,-7,-4,0,9,4,"tea"),r(-3,1,8,17,14,-5,3,"wood"),r(0,0,6,6,-18,-4,5,"tea"),
        r(-3,0,5,-6,0,26,7,"tea"),r(-6,0,24,-28,6,42,4,"wood"),r(-4,0,18,10,2,46,5,"tea"),
        r(7,2,36,27,8,43,3,"wood"),e(-24,6,43,21,19,16,"moss"),e(25,6,46,18,16,13,"moss"),
        e(5,1,54,25,20,19,"lime"),e(-13,-11,51,17,13,11,"lime")]);
      scene.place("崖の根張り",332,597,1.31,heading+29);
      // 堀端の露岩、西の林冠、東の斜面を分けて参道の両側を開ける。
      // 割れ目に沿って谷側へ階段状に落ちる岩盤。
      model("岩棚",[
        b(-13,2,0,24,11,6,"tea"),b(-18,0,6,19,12,5,"slate"),b(13,6,3,13,15,5,"ash"),
        b(30,10,-1,6,13,4,"slate"),e(-27,-7,12,11,9,6,"ash"),e(7,-6,10,9,8,4,"moss")]);
      scene.place("岩棚",757,553,1.26,heading+104);
      for(const [u,offset,k] of [[-131,242,1.4],[33,235,1.15],[226,251,1.6],[345,234,1.24],[672,252,1.53],[791,221,1.18],[1037,267,1.31]])
        scene.place("花崗岩",u,lip(u)+offset,k,heading+u%135);
      for(const [u,v,k] of [[-63,611,1.65],[12,672,1.42],[98,577,1.74],[122,742,1.6],[184,519,1.33],[210,638,1.47],[255,708,1.72],[296,462,1.55],[412,719,1.7],[562,489,1.32],[683,619,1.7],[814,704,1.46],[887,533,1.63],[978,628,1.42]])
        scene.place("大樹",u,v,k,heading+v);
      for(const [u,v,k] of [[-31,722,1.2],[74,634,1.32],[154,676,1.56],[248,552,1.16],[323,669,1.37],[387,553,1.19],[467,661,1.21],[618,547,1.2],[754,659,1.45],[832,594,1.36],[964,523,1.11]])
        scene.place("灌木",u,v,k,heading-u);
      for(const [u,v] of [[107,-275],[255,-262],[400,-241],[537,-263],[1014,-252],[1116,-315],[1196,159],[1096,278],[991,259],[-110,252]])scene.place("花崗岩",u,v,1.18,heading+u%60);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"円盤の石門",x,y,1.68*k);}};
    }
  },57,18));
})();
