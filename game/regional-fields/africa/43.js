"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 大きな茅のドーム、低い入口、柱に掛かる樹皮布を分け、カスビ王墓の中心建物を表す。
  function muzibuAzaalaMpanga(){
    // 茅を地面近くまで葺き下ろす。前庭の両側は編み葦の壁で囲う。
    const p=[oval(0,-11,2,44,36,2,"clay"),box(0,26,2,26,19,2,"tan")];
    for(let i=0;i<13;i++){
      const radius=h=>47*Math.sqrt(Math.max(0,1-(h/52)**2));
      p.push(taper(0,-11,4+i*4,5,radius(i*4)+1,radius(i*4+4),.78,i<2?"tea":i>9?"tan":"wood"));
    }
    p.push(oval(0,-11,55,9,7,2,"tan"),box(0,24,15,16,5,12,"deep"),
      box(0,31,29,21,12,3,"tea"),box(0,28,33,18,10,2,"tan"),
      box(0,34,5,14,10,1,"clay"));
    for(const side of [-1,1]){
      p.push(box(side*16,34,16,3,3,13,"red"),box(side*26,31,11,2,15,10,"tea"),
        box(side*34,16,11,10,2,10,"tea"),box(side*26,46,12,3,3,12,"wood"),
        rod(side*26,16,20,side*26,46,20,1.6,"gold"));
      for(let y=19;y<46;y+=6)p.push(box(side*28,y,11,1,1,10,"tan"));
    }
    return p;
  }

  // 入場の見通しを作る門。両脇の低い編み壁は門柱へだけつなげる。
  const royalGate=[box(-28,0,7,5,6,16,"wood"),box(28,0,7,5,6,16,"wood"),
    box(0,0,21,35,7,3,"tea"),box(0,0,25,39,10,2,"tan"),box(0,0,28,32,5,2,"clay"),
    rod(-28,0,22,28,0,22,1.5,"wood"),box(0,4,5,17,2,7,"deep"),
    box(-56,0,8,23,2,8,"tea"),box(56,0,8,23,2,8,"tea"),
    rod(-63,0,1,-63,0,18,1.2,"wood"),rod(63,0,1,63,0,18,1.2,"wood"),
    rod(-57,0,17,-32,0,17,1,"tan"),rod(32,0,17,57,0,17,1,"tan")];

  const keeperHouse=[oval(0,0,3,23,17,3,"clay"),box(0,0,11,20,14,12,"tan"),
    taper(0,0,22,19,24,7,.9,"tea"),taper(0,0,38,10,8,4,.85,"gold"),
    box(0,15,9,8,2,9,"deep"),rod(-17,10,4,-17,10,28,1.3,"wood"),rod(17,10,4,17,10,28,1.3,"wood")];

  const barkclothTree=[rod(0,0,0,2,0,44,3.4,"wood"),rod(1,0,25,-19,4,49,2.3,"wood"),
    rod(1,0,28,20,-6,53,2.5,"wood"),rod(0,0,32,1,20,57,2.1,"wood"),
    oval(-18,4,50,24,19,12,"moss"),oval(19,-5,54,27,20,13,"lime"),
    oval(1,18,61,25,20,11,"moss"),oval(-5,-14,64,20,17,9,"lime")];
  const bananaClump=[rod(0,0,0,2,0,24,2.2,"wood"),rod(2,0,15,-13,3,35,2,"moss"),
    rod(2,0,16,14,-4,37,2,"lime"),rod(2,0,16,4,15,37,2,"moss"),
    oval(-12,4,31,17,11,7,"lime"),oval(14,-4,33,18,12,8,"moss"),oval(3,14,33,16,12,7,"lime"),
    oval(-2,0,16,6,5,5,"gold")];
  // 前景の畝は遠目の色帯ではなく、一本ごとの太い葉が放射する株として読ませる。
  const bananaFan=[rod(0,0,0,2,0,23,2.5,"wood"),rod(2,0,16,-11,3,31,2,"moss"),
    rod(2,0,17,13,-4,33,2,"lime"),rod(2,0,16,4,15,34,2,"moss"),
    rod(2,0,18,-19,-7,28,1.8,"lime"),rod(2,0,18,20,7,28,1.8,"moss"),
    rod(2,0,20,-3,-20,29,1.7,"lime"),rod(2,0,20,8,22,29,1.7,"moss"),
    oval(-16,3,29,15,8,4,"lime"),oval(17,-4,31,16,9,4,"moss"),
    oval(4,16,32,14,9,4,"lime"),oval(-4,-16,28,13,8,4,"moss"),oval(0,0,15,7,6,5,"gold")];
  const plantedBananas=[...bananaClump,
    rod(-17,11,0,-15,11,21,1.7,"wood"),rod(-15,11,15,-25,14,30,1.5,"moss"),
    oval(-27,14,28,14,10,6,"lime"),rod(18,9,0,17,9,18,1.6,"wood"),
    oval(27,12,25,13,9,6,"moss")];
  const wovenScreen=[box(0,0,3,35,3,2,"clay"),box(0,0,12,34,2,11,"tea"),
    box(0,0,24,35,3,2,"tan"),rod(-31,0,3,-31,0,29,1,"wood"),rod(31,0,3,31,0,29,1,"wood"),
    rod(-22,0,4,-22,0,23,1,"wood"),rod(22,0,4,22,0,23,1,"wood"),
    rod(-29,0,24,29,0,24,1,"wood"),box(0,4,10,8,2,9,"deep")];
  const courtyardMat=[oval(0,0,2,29,21,2,"clay"),box(0,0,5,26,18,1,"tan"),
    oval(-10,-2,7,8,6,3,"red"),oval(11,5,7,7,6,3,"gold"),rod(-21,-13,3,22,13,3,1,"wood")];
  const barkTreeNursery=[rod(0,0,0,1,0,28,2.1,"wood"),rod(1,0,18,-11,3,32,1.5,"wood"),
    rod(1,0,19,12,-2,34,1.5,"wood"),oval(-12,3,33,14,11,8,"moss"),oval(13,-2,35,15,12,8,"lime")];
  const terraceShrub=[oval(0,0,3,18,13,3,"moss"),oval(-9,3,10,13,10,7,"lime"),
    oval(9,-3,11,14,10,8,"moss"),rod(0,0,2,1,0,18,1.2,"wood")];
  const markerStone=[oval(0,0,3,15,11,4,"slate"),oval(-7,2,7,9,7,5,"ash"),
    rod(-8,2,11,8,-1,16,1,"tea")];

  const colors={laterite:"#b97150",court:"#cf9061",dust:"#ddb276",lawn:"#8fa657",
    banana:"#759449",grove:"#4d7047",leaf:"#a4ae58",terrace:"#986d4d",ridge:"#76584b",
    shade:"#4d5c49",path:"#c88c59",bark:"#855b42",stone:"#95836c"};
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const broad=noise(u/111,v/93),grain=noise(u/16,v/21);
    const hill=Math.max(-v-(301+68*Math.sin((u-72)/133)+38*broad),v-(381+54*Math.cos((u-104)/116)),
      -u-(112+37*Math.sin(v/76)),u-(1172+46*Math.cos(v/88)));
    const royal=Math.hypot((u-274)/1.31,(v+333)/.83),orchard=Math.hypot((u-824)/1.12,(v-403)/.94);
    const redPath=Math.min(Math.abs(v+244-67*Math.sin((u-177)/149)),Math.abs(v-321+.31*(u-620)+21*Math.sin(u/64)));
    if(u>0&&u<1100&&v>-206&&v<206){
      // 王墓前の広い赤土の庭が入場門の庭へくびれて続く。縁には刈り残した草。
      const fore=Math.hypot((u-231)*.54,v+49)-177;
      const gate=Math.hypot((u-705)*.72,v-93)-133;
      const edge=Math.min(fore,gate)+14*(broad-.5)+5*grain;
      if(edge<0){
        const worn=noise(u/72,v/37)+.26*grain;
        return {z:0,material:edge>-13?"dust":worn>.79?"court":worn<.39?"path":"laterite"};
      }
      const rows=Math.sin((u+v*.61)/13+2*broad);
      return {z:0,material:edge<17?"banana":rows>.42?"lawn":grain>.48?"leaf":"banana"};
    }
    let z=0,material=grain>.7?"leaf":broad>.5?"lawn":"banana";
    if(royal<181){material=royal<128?grain>.68?"court":"laterite":"path";}
    else if(orchard<178){material=orchard<115?grain>.57?"banana":"leaf":"lawn";}
    else if(redPath<23){material=redPath<10?"path":"dust";}
    // 守り手の家と敷物を同じ削平面に置き、門の敷居から庭を通って丘へ上がる。
    const homestead=Math.hypot((u-464)*.94,(v+386)*1.12);
    const eastCourt=Math.hypot((u-963)*.98,(v+325)*1.28);
    if(homestead<147||eastCourt<126){
      const entrance=Math.abs(u-389+.52*(v+299))<16||Math.abs(v+304-.18*(u-940))<14;
      return {z:0,material:entrance?"path":homestead<131||eastCourt<111?grain>.64?"court":"laterite":"terrace"};
    }
    if(hill>0){
      z=Math.floor((hill+31*broad)/44)*7;
      material=hill<42?"terrace":broad>.61?"ridge":"shade";
    }
    if(v>264&&hill<67){
      const rows=Math.sin((u*.57-v*.36+19*Math.sin(v/91))/22)+.35*grain;
      material=rows>.7?"banana":rows<-.82?"path":grain>.58?"leaf":"lawn";
      z=Math.max(z,Math.floor((v-252)/96)*3.5);
    }
    if(v<-235&&royal>181&&hill<84&&grain>.79)material="grove";
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,colors,features:[],sample,
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,400,18,[.74,.85,.94,1,1.07,1.16,1.25]);}};

  const fort=muzibuAzaalaMpanga(),fortScale=1.42;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:43,key:"uganda",place:"ウガンダ",
    name:"カスビの王墓、茅のドームとバナナの丘",
    site:"カンパラのカスビ丘。王墓の門から前庭を経てムジブ・アザラ・ムパンガへ至る丘の複合地",
    landmark:"大きな茅のドームを持つムジブ・アザラ・ムパンガ、低い入場門、樹皮布の柱、バナナ畑と赤土の小道",
    description:"カスビの丘では、低い門をくぐると赤土の庭と大きな茅の屋根が見えてくる。周りのバナナの葉と木陰は、丘の中腹まで続いている。",
    sources:[
      ["UNESCO｜カスビ王墓の丘、門・中庭・大きな茅葺き建物の配置","https://whc.unesco.org/en/list/1022/"],
      ["ウガンダ観光・野生動物・古跡省｜ムジブ・アザラ・ムパンガと伝統素材","https://www.tourism.go.ug/news/kasubi-royal-tombs-a-living-symbol-of-africas-cultural-heritage-and-identity/"],
      ["UNESCO評価資料｜低く広い入口、編み葦、柱と茅の構造","https://whc.unesco.org/uploads/nominations/1022.pdf#page=98"],
      ["OpenStreetMap｜カンパラ、カスビ丘の王墓周辺","https://www.openstreetmap.org/#map=16/0.3373/32.5538"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.grove,art.camera.pitch);
      const place=(name,parts,spots)=>{model(name,parts);for(const [u,v,s,a=0] of spots)scene.place(name,u,v,s,heading+a);};
      model("kasubi-tombs",fort);
      place("王墓への門",royalGate,[[-112,-290,1.47,87],[389,-299,1.34,118]]);
      place("守り手の家",keeperHouse,[[118,-417,1.43,59],[488,-451,1.36,118],[1015,-357,1.32,140],[1114,339,1.35,144],[219,552,1.42,-24]]);
      place("樹皮布の大木",barkclothTree,[[-134,-402,1.54,16],[117,-519,1.42,33],[404,-522,1.55,62],[733,-507,1.46,87],[1007,-454,1.53,112],[1220,-206,1.43,140],[1190,230,1.52,153],[988,503,1.49,126],[689,657,1.46,87],[308,665,1.51,44],[-84,505,1.48,25]]);
      place("バナナの畑",plantedBananas,[[-139,-246,1.31,16],[-56,-475,1.34,38],[210,-513,1.39,61],[615,-517,1.46,79],[876,-466,1.32,101],[1166,-355,1.39,128],[1261,-55,1.34,142],[1215,177,1.45,155],[1123,440,1.38,137],[893,603,1.43,119],[563,706,1.33,78],[105,632,1.45,31],[-121,337,1.37,22],[-14,485,1.51,42]]);
      place("庭のバナナ",bananaClump,[[58,-337,1.27,45],[326,-447,1.31,77],[762,-394,1.27,99],[1079,-185,1.32,132],[1104,455,1.28,139],[729,572,1.31,91],[381,576,1.26,53],[-64,271,1.33,17]]);
      place("手前のバナナ畝",bananaFan,[[8,300,1.15,17],[101,348,1.18,29],[194,396,1.16,38],[287,444,1.2,48],[380,492,1.17,57],[473,540,1.14,67],[68,430,1.13,23],[161,478,1.19,34],[254,526,1.14,44],[347,574,1.18,53]]);
      place("編み葦の囲い",wovenScreen,[[-90,477,1.38,7],[570,624,1.29,72],[1040,349,1.34,141],[963,-404,1.15,101]]);
      place("儀礼の敷物",courtyardMat,[[203,-367,1.18,68],[451,-387,1.18,118],[939,-333,1.12,140],[135,493,1.19,-31]]);
      place("若木の苗床",barkTreeNursery,[[861,537,1.23,111],[353,626,1.2,48],[-7,550,1.24,15],[1138,-302,1.2,131]]);
      place("段畑の低木",terraceShrub,[[-112,409,1.36,23],[50,588,1.28,31],[218,676,1.39,49],[438,700,1.27,65],[634,660,1.38,80],[814,645,1.26,101],[1014,547,1.34,122],[1182,363,1.31,142],[1218,-255,1.34,136],[960,-492,1.3,111],[751,-543,1.36,87],[358,-567,1.24,48]]);
      place("丘の境石",markerStone,[[-133,520,1.25,25],[-35,610,1.31,38],[161,692,1.28,52],[489,726,1.23,68],[718,670,1.32,87],[953,581,1.24,113],[1162,412,1.31,140],[1247,92,1.23,153],[1161,-261,1.34,132],[906,-477,1.26,108],[580,-546,1.32,79],[273,-553,1.21,47]]);
      return {...scene,terrain:land,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"kasubi-tombs",x,y,scale*fortScale);}};
    }
  },55));
})();
