"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.46;
  const {box,oval,rod,taper}=fieldShapes;
  // 土壁の内側は中庭。穀物を納める屋上の室は円錐屋根が庇になる。
  function takienta(){
    const p=[oval(0,0,2,32,26,2,"tea"),box(0,-14,15,18,8,14,"clay"),
      box(0,12,11,17,6,10,"clay"),box(0,18,8,5,1,8,"ink"),oval(0,18,16,5,1,4,"deep"),
      box(0,13,22,15,6,1,"tan"),rod(-7,19,0,-7,19,23,1.6,"wood"),rod(7,19,0,7,19,23,1.6,"wood"),
      box(0,19,22,11,2,1,"wood"),box(0,-14,30,14,8,1,"tan"),
      rod(0,2,4,1,-8,33,1.6,"wood"),rod(-6,2,4,-5,-8,33,1.6,"wood")];
    for(const x of [-21,21]){
      p.push(box(x,0,14,7,14,13,"tea"),taper(x,-13,1,34,12,10,1,"clay"),
        taper(x,-13,34,10,9,11,.96,"tan"),taper(x,-13,44,16,14,1,1,"gold"),
        rod(x,-13,58,x,-13,63,1,"wood"),taper(x,13,1,25,12,10,1,"clay"),
        taper(x,13,26,5,10,11,1,"tea"),taper(x,13,31,13,14,2,1,"tan"),
        rod(x,13,43,x,13,47,1,"wood"),box(x,23,21,2,1,3,"ink"),
        oval(x*.56,23,5,4,4,7,"tea"));
    }
    p.push(oval(0,-20,34,8,8,8,"clay"),taper(0,-20,39,11,11,1,1,"tan"));
    return p;
  }
  const farmstead=[oval(0,0,2,27,19,2,"tea"),taper(-14,-3,1,20,11,9,1,"clay"),
    taper(-14,-3,20,15,13,1,1,"tan"),taper(12,7,0,15,10,9,1,"tea"),taper(12,7,15,12,12,1,1,"gold"),
    box(5,-11,7,15,6,7,"clay"),box(6,-11,15,15,6,1,"tan"),box(-4,11,6,6,2,6,"clay"),box(-4,13,4,2,1,5,"deep")];
  const pottersYard=[taper(-14,-8,0,12,12,7,1,"tea"),oval(-14,-8,13,8,9,3,"clay"),oval(-14,-8,16,4,5,2,"ink"),
    box(10,-12,6,13,3,6,"clay"),box(21,0,6,2,10,6,"tea"),oval(2,8,3,12,9,3,"tan"),
    oval(5,5,8,4,4,4,"clay"),oval(12,9,8,3,3,4,"wood")];
  const millet=[oval(0,0,4,18,8,4,"moss"),rod(-9,-3,0,-7,-2,16,2,"lime"),
    rod(5,3,0,7,2,12,1.6,"moss"),rod(11,-4,0,15,-3,18,1.6,"lime"),oval(-7,-2,15,2,2,4,"gold")];
  const shea=[rod(0,0,0,-2,1,26,3,"wood"),rod(-2,1,19,12,-2,29,2,"tea"),
    oval(-8,3,27,15,16,10,"moss"),oval(10,-5,32,13,13,9,"moss"),oval(0,0,38,14,13,8,"lime")];
  function granary(){
    return [oval(0,0,3,12,10,3,"ash"),box(0,0,11,8,7,8,"clay"),taper(0,0,18,12,10,2,1,"tan"),rod(0,0,28,0,0,34,.8,"wood"),box(0,9,9,3,1,6,"deep")];
  }
  function cropRack(){
    const p=[rod(-15,-5,1,-15,-5,22,1.2,"wood"),rod(15,-5,1,15,-5,22,1.2,"wood"),rod(-15,-5,20,15,-5,20,1,"wood"),box(0,-5,16,26,2,5,"tan")];
    for(const x of [-11,-4,4,11])p.push(rod(x,-5,4,x+2,-5,23,1.1,x%2?"tea":"tan"));
    return p;
  }
  function silkCotton(){
    return [taper(0,0,0,31,8,4,.78,"wood"),rod(0,0,22,-22,4,41,3,"wood"),rod(0,0,25,21,-6,46,3,"wood"),
      oval(-20,4,43,23,17,12,"moss"),oval(19,-6,47,24,18,13,"lime"),oval(2,4,53,22,19,12,"moss")];
  }
  function sacredRock(){
    return [oval(-7,0,5,17,12,5,"slate"),oval(8,2,10,16,12,9,"tea"),oval(1,-3,19,11,8,5,"ash"),rod(-8,0,15,-17,1,28,1.4,"wood")];
  }
  function pottery(){
    return [oval(-8,0,5,8,7,5,"clay"),oval(7,3,6,8,7,6,"tan"),oval(0,-8,5,7,6,5,"tea"),box(0,0,2,22,14,2,"wood")];
  }

  function makeTerrain(){
    const colors={earth:"#b78758",laterite:"#9a6346",path:"#d2a86e",field:"#a2a45b",sprout:"#779250",grass:"#839b56",grove:"#587a4b",stone:"#766755",ridge:"#926b4e",bund:"#80664b",shadow:"#58694d"};
    const walkableMaterials=new Set(["earth","laterite","path","field","sprout","grass"]);
    const {noise}=createFieldTerrainGrid();
    const compounds=[[283,-337,151,118],[690,-425,195,120],[1081,-193,129,153],[131,504,138,119],[812,521,187,126]];
    function sample(u,v){
      const canopy=noise(u/108,v/90),grain=noise(u/18,v/19);
      const hill=Math.hypot((u-418)*.85+28*Math.sin(v/95),(v-710)*1.04+41*Math.sin(u/65))+26*(canopy-.5);
      const crag=Math.hypot(u-22,(v+461)*1.6);
      const margin=Math.abs(v)>220;
      let z=0,material=canopy+grain*.27>.69?"sprout":"grass";
      if(hill<344){
        const d=344-hill+grain*9;
        z=Math.floor(d/49)*10.5;
        material=d%49<8?"bund":d%49<16?"earth":d<240?"field":grain>.47?"stone":"ridge";
      }
      if(crag<244){
        z=Math.floor((244-crag)/38)*14;
        material=grain>.52?"stone":"ridge";
      }
      if(margin && (u>862&&v>246||u<109&&v< -198||v< -553))material=canopy>.44?"grove":"shadow";
      for(const [x,y,w,h] of compounds){
        const d=Math.hypot((u-x)/w,(v-y)/h);
        if(d<1.45){
          if(margin)z=0;
          material=d<.48?"earth":d<.57?"laterite":d<.94?"field":d<1.03?"path":canopy>.5?"grass":"sprout";
          if(d<.94&&d>.6&&margin&&Math.cos(Math.atan2(v-y,u-x)*9)>.91)material="earth";
        }
      }
      // 段畑のふもとは等高線に沿って作付けし、畝の切れ目を農道にする。
      const toe=Math.hypot((u-441)*.84,v-431)+13*Math.sin(u/81)+7*(grain-.5);
      if(v> -175&&v<315&&toe<545&&hill>346){
        const furrow=toe+19*Math.sin(u/123);
        material=furrow<330?"field":furrow<406?"sprout":furrow<480?"field":"grass";
        if(furrow%28<5&&u>155&&u<786)material=grain>.45?"grass":"sprout";
      }
      const trail=425-Math.sqrt(Math.max(0,465**2-((u-448)*.84)**2))-48*Math.sin(u/186);
      const approach=u<152?trail*u/152:u>794?trail*Math.max(0,(995-u)/201):trail;
      const west=Math.abs(u-271-62*Math.sin(v/113));
      const east=Math.abs(u-789-105*Math.cos((v+5)/134));
      if(Math.abs(v-approach)<15&&u>0&&u<1000||west<12&&v> -335&&v<approach||east<13&&v> -434&&v<530)
        material=grain>.76?"earth":"path";
      if(hill>350&&u>142&&u<814&&Math.abs(v-222-79*Math.sin((u-110)/158))<9)material="laterite";
      return {z,material};
    }
    const shades=[.76,.87,.95,1,1.06,1.15,1.24];
    return {base:"land",color:colors.earth,floorColor:colors.earth,colors,walkableMaterials,sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,shades);}};
  }

  const terrain=makeTerrain(),fort=takienta();
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:22,key:"togo",place:"トーゴ",
    name:"クタマクのタキヤンタと畑の水留め石垣",
    site:"トーゴ北東部クタマク、バタマリバのタキヤンタ集落と畑・森・祭祀の場所が連なる文化的景観",
    landmark:"丸い土塔と円錐形の屋根を結ぶタキヤンタ、低い水留め土手、穀倉と神聖な岩",
    description:"丸い土塔の間を抜けると、草原を蛇行する細道に出る。畑の中央には家族の住まいがあり、実った雑穀が土手の曲線をなぞる。森の入口には大きな岩と木綿の木が立つ。",
    sources:[
      ["UNESCO｜クタマクのタキヤンタ、農地・森・祭祀空間","https://whc.unesco.org/en/list/1140/"],
      ["UNESCO｜タキヤンタの円形土塔と円錐の屋根","https://whc.unesco.org/document/116578#page=46"],
      ["UNESCO｜景観を構成する畑・水留め土手・岩・泉","https://whc.unesco.org/document/104986#page=9"],
      ["OpenStreetMap｜クタマク周辺","https://www.openstreetmap.org/#map=12/10.326/1.063"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("takienta",fort);
      const group=(name,recipe,spots)=>{
        model(name,recipe);
        for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);
      };
      group("耕地の母屋",farmstead,[[350,-343,1.42,180],[580,-419,1.45,0],[125,507,1.5,-62],[1091,-215,1.34,153]]);
      group("土器の焼き場",pottersYard,[[818,527,1.47,126],[365,-275,1.14,57]]);
      group("穀倉",granary(),[[175,-301,1.26,0],[639,-357,1.55,110],[763,-421,1.26],[1108,-126,1.47],[84,448,1.31],[218,492,1.48],[895,567,1.19]]);
      group("収穫棚",cropRack(),[[269,-412,1.41,24],[615,-430,1.26,95],[180,585,1.38,-61],[761,490,1.23,-102]]);
      group("神聖な岩",sacredRock(),[[12,-371,1.5,39],[80,-407,1.39],[967,446,1.52],[1007,494,1.12],[1053,461,1.22,78],[428,696,1.42,33]]);
      group("木綿の木",silkCotton(),[[81,-272,1.41],[680,-530,1.51,96],[904,-337,1.65,81],[-58,415,1.39],[1018,563,1.42,45],[1167,230,1.49,21]]);
      group("シアの森",shea,[[5,-241,1.4],[125,-379,1.3],[186,-453,1.27],[421,-426,1.32],[465,-328,1.15],[374,-509,1.4],[538,-538,1.32],
        [779,-541,1.22],[970,-500,1.31],[957,-417,1.56],[1014,-343,1.36],[1138,-306,1.24],[1198,-94,1.28],[1144,10,1.49],[1219,87,1.33],
        [1068,321,1.3],[1175,381,1.47],[1128,478,1.4],[1087,602,1.18],[912,655,1.37],[954,536,1.29],[826,715,1.38],[124,683,1.11],[-41,552,1.36],[35,621,1.47]]);
      group("畑の穂",millet,[[201,-359,1.1,120],[305,-252,1.4,86],[388,-387,1.24,145],[554,-354,1.35,8],[673,-506,1.32,91],[814,-402,1.2,39],
        [50,379,1.31,70],[187,411,1.23,68],[289,432,1.31,-59],[355,391,1.22,-75],[423,364,1.37,-83],[497,377,1.28,-101],[568,411,1.4,-125],[630,454,1.21,-137],
        [301,532,1.18,-45],[390,463,1.21,-78],[465,475,1.35,-99],[546,505,1.42,-123],[731,572,1.29,-20],[853,434,1.4,61],[939,352,1.23,53],
        [275,611,1.16,26],[331,646,1.23,39],[412,588,1.25,69],[495,551,1.11,84],[523,634,1.29,146],[592,682,1.31,99]]);
      group("水がめ",pottery(),[[146,437,1.1,53],[858,486,1.09],[754,-342,1.12,71],[1103,-59,1.1]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"takienta",x,y,scale*fortScale);}};
    }
  },34*fortScale));
})();
