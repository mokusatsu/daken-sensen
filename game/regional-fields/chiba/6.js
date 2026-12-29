"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.56;
  const {box,oval,rod}=fieldShapes;

  // 花壇の主軸へ開く大理石の柱間を +y に置き、柱は中央通路を塞がない。
  function yumiGazebo(){
    const p=[];
    for(const [x,y] of [[-34,17],[34,17],[-37,-2],[37,-2],[-27,-21],[27,-21]]){
      p.push(box(x,y,3,5,5,3,"ash"),rod(x,y,6,x,y,39,3.4,"iv"));
      p.push(oval(x,y,11,5,5,2,"iv"),oval(x,y,35,5,5,3,"iv"));
    }
    p.push(box(0,-2,40,43,29,4,"iv"),oval(0,-2,46,42,29,4,"ash"));
    for(let z=50;z<=77;z+=3){const t=(z-50)/27;
      p.push(oval(0,-2,z,39*(1-t*.75),27*(1-t*.75),2,z%2?"iv":"ash"));
    }
    p.push(rod(0,-2,76,0,-2,90,1.6,"gold"),oval(0,-2,88,4,4,2,"gold"));
    p.push(rod(0,-2,40,0,-2,27,1.1,"gold"),oval(0,-2,24,6,6,5,"gold"));
    for(const x of [-39,39])p.push(oval(x,1,19,3,3,8,"pink"));
    return p;
  }
  function greenhouse(){
    const p=[box(0,0,4,48,27,4,"ash")];
    for(const x of [-44,-22,0,22,44]){
      p.push(rod(x,-25,4,x,-25,39,1.7,"steel"),rod(x,25,4,x,25,39,1.7,"steel"));
      p.push(rod(x,-25,39,x,0,52,1.5,"steel"),rod(x,25,39,x,0,52,1.5,"steel"));
    }
    for(const y of [-24,0,24])for(const x of [-32,-10,10,32])p.push(box(x,y,25,8,1,16,"sky"));
    p.push(box(0,26,16,10,1,12,"deep"),box(0,0,52,47,3,2,"iv"));
    return p;
  }
  function greatArch(){
    const p=[box(-24,0,3,5,5,3,"ash"),box(24,0,3,5,5,3,"ash")];
    for(const x of [-24,24])p.push(rod(x,0,6,x,0,50,2.3,"wood"));
    p.push(rod(-24,0,50,0,0,63,2.2,"wood"),rod(0,0,63,24,0,50,2.2,"wood"));
    for(const x of [-20,-11,3,13,22])p.push(oval(x,0,51+7*Math.sin((x+24)/48*Math.PI),6,5,5,x%2?"pink":"red"));
    return p;
  }
  function roseFountain(){
    const p=[oval(0,0,3,29,29,3,"ash"),oval(0,0,6,25,25,2,"sky"),
      oval(0,0,10,15,15,4,"iv"),oval(0,0,15,11,11,2,"sky"),
      rod(0,0,17,0,0,34,2,"iv"),oval(0,0,34,7,7,3,"gold")];
    for(const [x,y] of [[-16,-8],[12,-15],[17,8],[-8,17]])p.push(oval(x,y,9,4,4,2,"pink"));
    return p;
  }
  function roseTerrace(){
    return [box(0,0,3,30,17,3,"ash"),box(0,-16,5,32,2,5,"iv"),
      box(-30,0,5,2,16,5,"iv"),box(30,0,5,2,16,5,"iv"),
      oval(-18,1,9,9,8,6,"pink"),oval(0,-1,10,10,9,7,"red"),
      oval(18,2,8,9,8,5,"gold")];
  }
  function redBorder(){
    return [oval(-15,-58,4,14,13,4,"moss"),oval(8,-45,6,15,13,6,"red"),
      oval(-8,-34,9,12,13,8,"berry"),oval(17,-25,8,13,11,7,"red"),
      oval(-15,-12,8,14,13,7,"red"),oval(6,0,10,16,13,9,"pink"),
      oval(-17,13,8,13,12,7,"berry"),oval(15,23,9,14,13,8,"red"),
      oval(-6,36,10,15,12,9,"red"),oval(17,47,8,12,12,7,"pink"),
      oval(-14,57,7,13,11,6,"berry")];
  }
  function apricotBorder(){
    return [oval(-12,-59,7,13,12,6,"gold"),oval(14,-48,9,14,13,8,"apr"),
      oval(-18,-34,8,13,12,7,"pink"),oval(4,-22,11,15,14,9,"gold"),
      oval(18,-8,8,12,12,7,"apr"),oval(-9,3,10,15,15,8,"apr"),
      oval(13,18,9,14,13,8,"pink"),oval(-18,31,7,12,12,6,"gold"),
      oval(2,43,10,16,14,9,"apr"),oval(17,55,8,12,11,7,"gold")];
  }
  function whiteBorder(){
    return [oval(-17,-62,7,12,12,6,"iv"),oval(5,-51,10,15,14,9,"pink"),
      oval(18,-39,7,11,11,6,"iv"),oval(-7,-26,9,14,13,8,"iv"),
      oval(16,-13,10,13,13,8,"iv"),oval(-17,1,10,14,13,8,"pink"),
      oval(5,13,8,15,13,7,"iv"),oval(-16,28,10,14,14,9,"iv"),
      oval(18,39,9,13,12,8,"pink"),oval(-3,51,9,15,13,7,"iv"),
      oval(16,63,7,12,11,6,"iv")];
  }
  function lavenderBorder(){
    return [oval(-12,-59,7,11,11,6,"berry"),oval(11,-49,9,14,12,8,"pink"),
      oval(-17,-35,11,12,12,9,"berry"),oval(6,-24,8,14,13,7,"moss"),
      oval(15,-11,10,13,12,8,"berry"),oval(-8,2,12,13,13,10,"pink"),
      oval(14,16,9,14,12,8,"berry"),oval(-16,29,8,12,11,7,"berry"),
      oval(4,42,11,15,14,9,"pink"),oval(-10,56,8,12,12,7,"berry")];
  }
  function scarletSweep(){
    return [oval(-16,-66,7,13,11,6,"red"),oval(7,-54,9,15,14,8,"berry"),
      oval(19,-41,9,12,12,8,"red"),oval(-11,-29,10,16,13,9,"pink"),
      oval(13,-16,10,15,13,9,"red"),oval(-18,-2,8,13,12,7,"berry"),
      oval(4,11,11,17,15,10,"red"),oval(-17,25,10,13,14,8,"red"),
      oval(12,38,8,14,12,7,"pink"),oval(-9,52,10,15,14,9,"berry"),
      oval(17,65,7,12,11,6,"red")];
  }
  function goldenSweep(){
    return [oval(12,-67,8,12,12,7,"apr"),oval(-12,-54,11,15,14,9,"gold"),
      oval(18,-38,10,13,13,8,"pink"),oval(-9,-27,9,15,12,8,"apr"),
      oval(9,-12,8,14,13,7,"gold"),oval(-18,2,11,14,14,9,"apr"),
      oval(5,16,12,16,15,10,"gold"),oval(-15,31,9,13,12,8,"pink"),
      oval(17,44,11,13,14,9,"apr"),oval(-5,57,8,16,12,7,"gold")];
  }
  function ivorySweep(){
    return [oval(14,-68,8,13,12,7,"iv"),oval(-9,-56,10,16,13,9,"pink"),
      oval(18,-43,9,12,12,8,"iv"),oval(-16,-29,10,14,13,9,"iv"),
      oval(8,-17,11,15,14,9,"iv"),oval(-17,-1,8,13,12,7,"pink"),
      oval(12,12,11,16,14,9,"iv"),oval(-9,27,10,14,13,8,"iv"),
      oval(18,41,9,13,13,8,"pink"),oval(-14,56,11,15,13,9,"iv"),
      oval(9,66,8,12,12,7,"iv")];
  }
  function amethystSweep(){
    return [oval(-15,-62,7,13,11,6,"pink"),oval(10,-51,9,15,13,8,"berry"),
      oval(-18,-39,10,13,12,8,"berry"),oval(7,-26,12,16,14,10,"pink"),
      oval(17,-11,9,13,13,8,"berry"),oval(-10,2,10,14,13,9,"berry"),
      oval(15,16,9,14,12,8,"pink"),oval(-17,31,11,13,13,9,"berry"),
      oval(5,43,10,16,14,8,"berry"),oval(-11,58,8,13,12,7,"pink")];
  }
  function gardenSeat(){
    return [box(0,0,9,16,5,2,"wood"),box(0,-5,16,16,2,6,"wood"),
      box(-14,0,4,2,4,5,"iv"),box(14,0,4,2,4,5,"iv")];
  }
  function mapleAndRoses(){
    return [rod(0,0,0,-1,0,35,3,"wood"),rod(-1,0,24,-22,0,42,1.6,"wood"),
      rod(-1,0,24,19,-5,43,1.6,"wood"),oval(-24,1,45,20,16,10,"red"),
      oval(17,-6,47,22,16,9,"apr"),oval(0,3,52,23,18,10,"red"),
      oval(-23,13,8,11,7,6,"pink"),oval(23,12,8,10,7,6,"iv")];
  }
  function cypressPair(){
    const p=[];
    for(const [x,y,h] of [[-16,2,48],[16,-4,39]]){
      p.push(rod(x,y,0,x,y,h,2,"wood"));
      for(let z=9;z<h-3;z+=7)p.push(oval(x,y,z,8-(z/h)*4,8-(z/h)*4,6,"moss"));
    }
    return p;
  }
  function roseGarden(){
    const colors={lawn:"#8cab71",clover:"#6f985f",spring:"#a8b987",wildflower:"#d8bd9c",
      gravel:"#d6c5a8",joint:"#b9af99",roseRed:"#897650",roseGold:"#a59661",
      rosePink:"#9f916d",roseWhite:"#acaa8a",petalRed:"#d76570",petalBerry:"#b85378",
      petalPink:"#e898aa",petalApricot:"#e6a06f",petalGold:"#e1bb72",petalIvory:"#eadacb",
      border:"#6f955a",forest:"#668765",shade:"#526e59",earth:"#a59882",
      terrace:"#aaa28e",water:"#79ada9",bank:"#7e9882",stone:"#c7c3b8"};
    const walkableMaterials=new Set(["lawn","clover","spring","wildflower","gravel","joint","border","forest","earth","terrace","bank","stone"]);
    const {noise}=createFieldTerrainGrid();
    const beds=[
      [205,-340,112,62,"roseRed","petalRed","petalBerry"],[460,-381,139,78,"rosePink","petalPink","petalIvory"],
      [772,-352,112,65,"roseGold","petalGold","petalApricot"],[1058,-388,143,73,"roseWhite","petalIvory","petalPink"],
      [172,360,123,79,"roseGold","petalGold","petalApricot"],[476,408,153,85,"roseWhite","petalIvory","petalPink"],
      [797,372,136,70,"roseRed","petalRed","petalBerry"],[1079,418,141,87,"rosePink","petalPink","petalIvory"]
    ];
    function sample(u,v){
      const n=noise(u/102,v/89),g=noise(u/19,v/21),axis=v-18*Math.sin((u-75)/225);
      let material=n>.52?"lawn":"border",z=0;
      const central=Math.abs(axis);
      if(central<92){material=central<68?(Math.abs(u%42)<2?"joint":"gravel"):"stone";}
      else if(central<205)material=n>.79?"gravel":"lawn";
      // 主園路の左右を同じ幅の低い花壇帯とし、帯の切れ目を横断小径にする。
      if(u>99&&u<1260&&Math.abs(Math.abs(v)-365)<81){material="border";z=-3.5;}
      // 大花壇は等間隔のタイルではなく、色帯ごとに輪郭と奥行きを変える。
      for(const [x,y,rx,ry,color,light,deep] of beds){
        const d=((u-x)/rx)**2+((v-y)/ry)**2;
        if(d<1.1){
          material=d>.94?"stone":d>.83?"border":color;
          z=d<.94?-3.5:0;
          if(d<.83){
            const flower=Math.sin((u-x)*.38+(v-y)*.07)*Math.cos((v-y)*.33)+(g-.5)*.56;
            if(flower>.22)material=light;
            else if(flower<-.3)material=deep;
          }
        }
      }
      // バラの丘は園路の外で三段だけ上がり、温室側は平場にする。
      if(v< -485){z=3.5*Math.min(6,Math.max(0,Math.floor((-v-465)/52+n*2)));material=n>.55?"forest":"lawn";}
      if(v>535){material=n>.58?"forest":"lawn";}
      if(u>500&&u<723&&Math.abs(v+606)<24){z=0;material="gravel";}
      if(u>350&&u<713&&Math.abs(v-585)<21){material="gravel";z=0;}
      if((material==="lawn"||material==="border"||material==="forest")&&Math.abs(v)>100){
        const sprig=Math.sin(u*.26+v*.13)+Math.cos(v*.31-u*.09);
        if(sprig>1.55)material="wildflower";
        else if(sprig>1.22)material="spring";
        else if(sprig< -1.55)material="clover";
      }
      // 主園路から噴水と南の花壇へ伸びる小径は、園路の縁まで連続させる。
      const northT=Math.max(0,Math.min(1,((u-636)*38-(v+77)*282)/(38*38+282*282)));
      if(northT>0&&northT<1&&Math.hypot(u-(636+38*northT),v-(-77-282*northT))<16){material="gravel";z=0;}
      const southT=Math.max(0,Math.min(1,((u-610)*34+(v-83)*454)/(34*34+454*454)));
      if(southT>0&&southT<1&&Math.hypot(u-(610+34*southT),v-(83+454*southT))<16){material="gravel";z=0;}
      if(Math.abs(v)>260&&Math.abs(v)<451&&Math.min(Math.abs(u-332),Math.abs(u-658),Math.abs(u-941))<12){
        material="gravel";z=0;
      }
      // ガゼボの敷居から味方側まで、花壇や芝の模様で途切れない主園路。
      if(central<83){material=central<68?(Math.abs(u%42)<2?"joint":"gravel"):"stone";z=0;}
      if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(!walkableMaterials.has(material))material="lawn";}
      return {z,material};
    }
    return {base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,27,[.76,.86,.95,1,1.07,1.15,1.24]);}};
  }

  const terrain=roseGarden(),fort=yumiGazebo();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:6,key:"yachiyo",place:"八千代市",name:"京成バラ園の由美のガゼボと春の大花壇",
    site:"八千代市大和田新田・京成バラ園ローズガーデン、由美のガゼボから花壇を見る庭園",
    landmark:"白い柱と釣り鐘を持つ由美のガゼボ、色帯ごとのバラ花壇と噴水",
    description:"由美のガゼボから砂利の園路を進むと、左右にバラの花壇が広がる。噴水の向こうには温室とバラの丘が見える。",
    sources:[
      ["京成バラ園｜見どころマップ、ガゼボ・噴水・温室・バラの丘","https://www.keiseirose.co.jp/garden/view/map/"],
      ["京成バラ園｜おすすめルートと園内地図","https://www.keiseirose.co.jp/garden/view/root_map/"],
      ["京成バラ園｜八千代市大和田新田の所在地","https://adm.keiseirose.co.jp/garden/access/"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("chiba-yachiyo-gazebo",fort);model("chiba-yachiyo-greenhouse",greenhouse());
      model("chiba-yachiyo-arch",greatArch());model("chiba-yachiyo-fountain",roseFountain());
      model("chiba-yachiyo-terrace",roseTerrace());model("chiba-yachiyo-red-bed",redBorder());
      model("chiba-yachiyo-apricot-bed",apricotBorder());model("chiba-yachiyo-white-bed",whiteBorder());
      model("chiba-yachiyo-lavender-bed",lavenderBorder());model("chiba-yachiyo-seat",gardenSeat());
      model("chiba-yachiyo-scarlet-bed",scarletSweep());model("chiba-yachiyo-golden-bed",goldenSweep());
      model("chiba-yachiyo-ivory-bed",ivorySweep());model("chiba-yachiyo-amethyst-bed",amethystSweep());
      model("chiba-yachiyo-maple",mapleAndRoses());model("chiba-yachiyo-cypress",cypressPair());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-yachiyo-"+name,u,v,size,angle);
      // 手前側は整形式花壇、奥の高まりにバラの丘。園路と花壇の縁を別々にたどれる。
      put("greenhouse",730,-535,1.2,heading+90);put("terrace",389,-572,1.01);
      put("arch",510,-500,1.15,heading+90);put("arch",270,480,1.02,heading-90);
      put("fountain",673,-424,1.2);
      put("red-bed",194,-336,1.28);put("white-bed",450,-376,1.32);
      put("apricot-bed",771,-354,1.28);put("lavender-bed",1040,-393,1.27);
      put("golden-bed",168,359,1.28);put("amethyst-bed",472,407,1.37);
      put("scarlet-bed",794,371,1.26);put("ivory-bed",1081,422,1.31);
      put("seat",301,250,.91,heading+90);put("seat",937,-249,.91,heading-90);
      put("seat",1181,281,.87,heading+90);put("seat",-95,-322,.93,heading-90);
      put("maple",-196,463,1.06);put("maple",360,650,.92);
      put("maple",1000,657,1.03);put("maple",1260,-343,.91);
      put("cypress",-85,-534,.97);put("cypress",580,-689,.92);
      put("cypress",1204,566,.94);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"chiba-yachiyo-gazebo",x,y,scale*fortScale);}};
    }
  },18*fortScale));
})();
