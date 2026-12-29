"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.53;
  const {box,oval,rod}=fieldShapes;

  // 仁王門の南側の敷居を +y に置く。中央は地面から屋根まで通り抜けられる。
  function niomon(){
    const p=[];
    for(const x of [-27,27]){
      p.push(box(x,-10,10,10,17,10,"red"),box(x,-10,21,11,18,2,"wood"));
      for(const y of [-23,7])p.push(box(x+(x<0?5:-5),y,15,2,2,15,"wood"));
      p.push(box(x,-6,14,7,10,7,"deep"),oval(x,-4,11,4,4,8,"gold"));
      p.push(box(x,-7,24,10,17,2,"red"));
    }
    for(const x of [-38,-19,19,38])p.push(box(x,6,25,2,3,13,"wood"));
    p.push(box(0,-9,25,44,23,3,"wood"),box(0,-9,30,47,26,3,"slate"));
    for(let z=33;z<=44;z+=2){
      const n=(z-33)/2;p.push(box(0,-9,z,48-n*4,27-n*2,1.2,n%2?"slate":"steel"));
    }
    for(const side of [-1,1]){
      p.push(rod(side*46,-8,32,side*52,-8,37,2,"slate"));
      p.push(rod(side*42,-10,51,side*47,-10,55,1.7,"steel"));
      p.push(box(side*40,8,30,4,4,3,"red"));
    }
    p.push(box(0,-10,47,39,19,2,"red"),box(0,-10,50,43,22,2,"slate"));
    for(let z=52;z<=61;z+=2){const n=(z-52)/2;p.push(box(0,-10,z,42-n*6,21-n*3,1.2,n%2?"steel":"slate"));}
    p.push(box(0,7,28,10,2,3,"red"),box(0,9,25,9,1,3,"gold"));
    return p;
  }
  function fiveStoreyPagoda(){
    const p=[box(0,0,4,16,16,4,"ash"),box(0,0,12,12,12,9,"red")];
    for(let i=0;i<5;i++){
      const z=19+i*13,r=23-i*3;
      p.push(box(0,0,z,r,r,2,"slate"),box(0,0,z+3,r-3,r-3,1,"steel"));
      p.push(box(0,0,z+8,10-i*.7,10-i*.7,5,"red"));
      for(const x of [-7,7])p.push(box(x,10-i*.7,z+8,1.2,1,4,"wood"));
    }
    p.push(rod(0,0,85,0,0,108,1.5,"gold"),oval(0,0,103,4,4,2,"gold"));
    return p;
  }
  function templeHall(){
    const p=[box(0,-8,10,50,25,10,"wood"),box(0,-8,22,48,24,5,"red"),
      box(0,19,5,46,7,5,"ash"),box(0,24,18,40,2,15,"wood")];
    for(const x of [-39,-25,-11,11,25,39]){
      p.push(box(x,25,18,2,2,14,"wood"),box(x,27,25,2,1,5,"iv"));
    }
    p.push(box(0,28,10,9,1,10,"deep"),box(0,30,26,13,3,2,"gold"));
    // 比翼入母屋造の二棟の屋根を、中央の谷を残して横に連ねる。
    for(const x of [-27,27]){
      p.push(box(x,-8,31,34,33,3,"wood"));
      for(let z=35;z<=53;z+=2){
        const d=z-35;p.push(box(x,-8,z,34-d*1.5,32-d*1.3,1.2,d%4?"slate":"steel"));
      }
      p.push(rod(x-28,17,35,x-33,20,39,1.5,"slate"));
      p.push(rod(x+28,17,35,x+33,20,39,1.5,"slate"));
    }
    p.push(box(0,24,34,20,11,2,"wood"),box(0,24,38,18,10,1.5,"slate"));
    for(let z=40;z<47;z+=2)p.push(box(0,24,z,16-(z-40)*1.5,9-(z-40),1,"slate"));
    return p;
  }
  function sideTemple(){
    const p=[box(0,-2,7,23,16,7,"tea"),box(0,-2,17,21,14,5,"iv"),box(0,-2,24,28,21,2,"wood")];
    for(let z=27;z<37;z+=2)p.push(box(0,-2,z,27-(z-27)*1.9,20-(z-27)*1.25,1,"slate"));
    p.push(box(0,15,9,6,1,8,"deep"));
    for(const x of [-16,16])p.push(box(x,15,14,2,1,6,"wood"));
    return p;
  }
  function tiledWall(){
    const p=[box(0,0,6,35,2,6,"iv"),box(0,0,13,37,4,2,"slate")];
    for(const x of [-35,0,35])p.push(box(x,0,8,2.5,3,8,"wood"));
    return p;
  }
  function streetHouse(){
    const p=[box(0,-4,9,20,15,9,"iv"),box(0,-4,20,23,17,2,"wood")];
    for(let z=23;z<34;z+=2)p.push(box(0,-4,z,23-(z-23)*1.8,17-(z-23)*1.2,1,"slate"));
    p.push(box(0,12,8,6,1,7,"deep"));
    for(const x of [-15,15])p.push(box(x,12,12,3,1,5,"sky"));
    return p;
  }
  function templeShop(){
    const p=[box(0,-3,8,23,15,8,"tea"),box(0,-3,18,22,14,4,"iv"),
      box(0,-3,24,27,20,2,"wood"),box(0,15,7,17,2,7,"wood")];
    for(let z=27;z<36;z+=2)p.push(box(0,-3,z,26-(z-27)*2,19-(z-27)*1.2,1,"slate"));
    for(const x of [-16,0,16])p.push(box(x,16,12,4,1,7,"deep"));
    p.push(box(0,20,19,16,2,2,"red"),box(0,21,15,11,1,3,"iv"));
    return p;
  }
  function monksWing(){
    const p=[box(0,-5,7,35,17,7,"red"),box(0,-5,18,33,16,8,"wood"),
      box(0,-5,28,39,22,2,"wood")];
    for(let z=31;z<41;z+=2)p.push(box(0,-5,z,38-(z-31)*2.8,21-(z-31)*1.6,1,"slate"));
    for(const x of [-26,-14,14,26])p.push(box(x,14,13,3,1,8,"iv"));
    p.push(box(0,14,10,6,1,8,"deep"),box(0,16,22,18,3,2,"gold"));
    return p;
  }
  function sutraStore(){
    const p=[box(0,-3,8,24,19,8,"ash"),box(0,-3,20,22,18,8,"iv"),
      box(-20,0,17,4,19,13,"iv"),box(20,0,17,4,19,13,"iv"),
      box(0,-3,31,28,23,3,"slate")];
    for(let z=35;z<47;z+=2)p.push(box(0,-3,z,27-(z-35)*1.7,22-(z-35)*1.25,1,"steel"));
    p.push(box(0,18,11,7,1,9,"deep"),box(0,19,25,10,2,2,"wood"));
    for(const x of [-15,15])p.push(box(x,18,18,3,1,6,"wood"));
    return p;
  }
  function gateHouse(){
    return [box(-8,-3,7,20,17,7,"tea"),box(13,-6,11,13,14,11,"iv"),
      box(-8,-3,17,22,20,3,"wood"),box(13,-6,24,17,18,2,"wood"),
      box(-8,-3,23,17,15,2,"slate"),box(13,-6,29,13,12,2,"slate"),
      box(-8,14,8,7,1,7,"deep"),box(14,8,16,3,1,6,"sky"),
      box(-20,14,13,3,1,5,"iv")];
  }
  function parishHouse(){
    const p=[box(0,-4,7,25,18,7,"iv"),box(0,-4,17,24,17,8,"tea"),
      box(0,17,12,27,3,12,"wood"),box(0,-4,26,31,22,2,"wood")];
    for(let z=29;z<39;z+=2)p.push(box(0,-4,z,29-(z-29)*2.3,21-(z-29)*1.5,1,"slate"));
    for(const x of [-19,-7,7,19])p.push(box(x,18,14,2,1,8,"wood"));
    p.push(box(0,19,8,6,1,7,"deep"));
    return p;
  }
  function marketHouse(){
    return [box(0,-4,6,27,14,6,"wood"),box(0,-4,15,26,13,7,"iv"),
      box(0,-4,25,29,17,3,"slate"),box(0,-4,29,23,10,2,"steel"),
      box(-14,12,8,7,1,7,"deep"),box(11,12,11,9,1,5,"sky"),
      box(0,15,19,29,4,2,"red"),box(0,18,16,23,1,2,"iv")];
  }
  function bellPavilion(){
    const p=[box(0,0,3,20,16,3,"ash")];
    for(const x of [-17,17])for(const y of [-13,13])p.push(rod(x,y,4,x,y,32,2.2,"wood"));
    p.push(oval(0,0,20,8,8,11,"gold"),box(0,0,35,24,20,2,"wood"));
    for(let z=38;z<48;z+=2)p.push(box(0,0,z,23-(z-38)*1.5,19-(z-38),1,"slate"));
    return p;
  }
  function cherryGrove(){
    return [rod(-15,0,0,-17,1,30,3,"wood"),rod(14,4,0,14,4,25,2.5,"wood"),
      rod(-17,1,23,-35,-7,34,1.6,"wood"),rod(14,4,19,31,10,30,1.5,"wood"),
      oval(-31,-7,35,19,15,10,"pink"),oval(-8,5,40,22,16,12,"iv"),
      oval(21,10,34,20,16,10,"pink"),oval(7,-10,43,16,12,9,"berry")];
  }
  function oldCherry(){
    return [rod(0,0,0,-5,0,29,4,"wood"),rod(-5,0,27,-34,-7,37,2.5,"wood"),
      rod(-4,0,28,27,9,43,2.2,"wood"),oval(-35,-8,40,20,15,12,"pink"),
      oval(-9,4,48,23,18,12,"iv"),oval(28,9,44,21,16,12,"berry"),
      oval(7,-13,53,16,13,8,"pink")];
  }
  function youngCherry(){
    return [rod(0,0,0,1,0,37,2.4,"wood"),rod(1,0,26,-11,3,43,1.3,"wood"),
      rod(1,0,30,15,-4,42,1.3,"wood"),oval(-12,2,44,14,12,9,"iv"),
      oval(15,-5,45,15,12,9,"pink"),oval(1,1,54,18,15,10,"pink")];
  }
  function weepingCherry(){
    return [rod(0,0,0,0,0,33,3.3,"wood"),rod(0,0,26,-25,-6,39,1.6,"wood"),
      rod(0,0,27,27,4,39,1.5,"wood"),oval(-23,-4,43,18,16,10,"iv"),
      oval(21,3,45,19,17,10,"pink"),oval(0,0,52,24,19,10,"berry"),
      rod(-32,-5,39,-34,-6,16,.9,"pink"),rod(30,4,40,33,5,18,.9,"iv")];
  }
  function doubleCherry(){
    return [rod(-12,0,0,-14,0,30,2.7,"wood"),rod(14,2,0,17,2,37,2.5,"wood"),
      oval(-22,-5,37,18,14,11,"pink"),oval(-4,6,42,18,16,10,"iv"),
      oval(19,0,45,19,15,11,"pink"),oval(35,4,38,14,12,8,"berry")];
  }
  function whiteCherry(){
    return [rod(0,0,0,-3,0,31,3,"wood"),rod(-3,0,24,-21,-5,36,1.6,"wood"),
      rod(-2,0,25,19,5,41,1.7,"wood"),oval(-21,-7,38,20,14,11,"iv"),
      oval(1,8,46,21,17,10,"pink"),oval(21,5,44,20,16,10,"iv"),
      oval(-2,-6,53,16,13,8,"iv")];
  }
  function leaningCherry(){
    return [rod(0,0,0,7,0,30,3.2,"wood"),rod(7,0,26,32,-7,37,2,"wood"),
      rod(7,0,26,-12,10,40,1.8,"wood"),oval(33,-7,40,21,15,11,"berry"),
      oval(8,7,45,22,17,10,"pink"),oval(-13,11,41,16,12,9,"iv")];
  }
  function layeredCherry(){
    return [rod(0,0,0,0,0,38,3,"wood"),rod(0,0,21,-23,-2,28,1.8,"wood"),
      rod(0,0,30,24,2,36,1.8,"wood"),oval(-24,-4,30,18,13,8,"pink"),
      oval(25,1,38,19,14,9,"iv"),oval(-10,3,46,19,15,11,"berry"),
      oval(12,-5,52,20,15,9,"pink")];
  }
  function pineAndStone(){
    return [oval(-17,8,3,13,11,3,"ash"),oval(17,-7,4,11,9,4,"slate"),
      rod(-4,0,0,-7,0,37,3,"wood"),rod(-7,0,27,-29,-10,34,2,"wood"),
      oval(-30,-10,36,19,12,7,"moss"),oval(12,4,41,25,17,8,"lime")];
  }
  function lanternPair(){
    return [-15,15].flatMap(x=>[box(x,0,2,5,5,2,"ash"),rod(x,0,4,x,0,21,2,"iv"),
      box(x,0,22,7,7,2,"ash"),box(x,0,27,5,5,3,"gold"),box(x,0,31,8,8,1,"slate")]);
  }
  function cemetery(){
    const p=[];
    for(const [x,y,h] of [[-22,-15,15],[3,-17,20],[25,-15,14],[-18,12,13],[10,15,17]]){
      p.push(box(x,y,2,6,5,2,"ash"),box(x,y,h/2+3,3,2,h/2,"slate"),box(x,y,h+4,4,3,2,"iv"));
    }
    return p;
  }

  function templeGround(){
    const colors={earth:"#a58368",approach:"#c4b59e",join:"#8e897d",stone:"#d1c7b7",yard:"#b4a68d",
      grass:"#8aa46e",moss:"#6c845c",leaf:"#506f53",slope:"#74836b",wall:"#79756d",court:"#d6c8a8",gravel:"#b0a18b"};
    const walkableMaterials=new Set(["earth","approach","join","stone","yard","grass","moss","court","gravel"]);
    const {noise}=createFieldTerrainGrid();
    function sample(u,v){
      const n=noise(u/89,v/83),g=noise(u/17,v/23),a=Math.abs(v-21*Math.sin((u+60)/240));
      let z=0,material=n>.58?"grass":"earth";
      // 赤門から黒門へつながる南北の参道と、その両脇の塔頭・宅地。
      if(a<69){material=a<53?(Math.abs((u+320)%44)<2||Math.abs(v%26)<1.5?"join":"approach"):"stone";}
      else if(a<220)material=g>.6?"gravel":"yard";
      else if(v< -220){material=n>.49?"moss":"grass";}
      else material=n>.53?"grass":"moss";
      // 塔と堂のある境内側は緩い高まり、門前の表通りは平らにする。
      if(u< -70&&v< -230){z=3.5*Math.min(7,Math.max(0,Math.round((-u-30)/65+n*2)));material=g>.58?"slope":"moss";}
      if(u>140&&u<1330&&Math.abs(v-510)<19)material="stone";
      if(u>220&&u<1190&&Math.abs(v+478)<15)material="gravel";
      for(const [x,y,rx,ry] of [[239,402,89,58],[536,-383,105,65],[826,410,80,53],[1050,-374,92,59]]){
        if(Math.abs(u-x)<rx&&Math.abs(v-y)<ry){z=0;material="court";}
      }
      if(u>48&&u<976&&Math.abs(v)<=185)z=0;
      return {z,material};
    }
    return {base:"land",color:colors.earth,floorColor:colors.earth,colors,walkableMaterials,sample,features:[],
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,27,[.77,.87,.95,1,1.07,1.15,1.24]);}};
  }

  const terrain=templeGround(),fort=niomon();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:4,key:"ichikawa",place:"市川市",name:"中山法華経寺の仁王門と桜の参道",
    site:"市川市中山・法華経寺仁王門から南へ伸びる参道と、北側の堂塔",
    landmark:"赤い仁王門の二層屋根と一対の仁王像、五重塔と桜の参道",
    description:"朱塗りの仁王門をくぐると、桜並木の参道が続く。境内には二つの屋根が並ぶ祖師堂と五重塔が立つ。",
    sources:[
      ["市川市｜法華経寺の文化財と仁王門の参道","https://www.city.ichikawa.lg.jp/page/6607.html"],
      ["市川市｜中山の門前町と参道","https://www.city.ichikawa.lg.jp/page/3148.html"],
      ["市川市観光協会｜法華経寺の堂塔","https://www.ichikawa-kankou.jp/type-a/%E6%97%A5%E8%93%AE%E5%AE%97-%E5%A4%A7%E6%9C%AC%E5%B1%B1-%E4%B8%AD%E5%B1%B1-%E6%B3%95%E8%8F%AF%E7%B5%8C%E5%AF%BA/"],
      ["法華経寺境内案内図｜仁王門と堂塔の位置","https://travel.smileandhappiness.net/mapofnakayamahokekyoji.pdf#page=1"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("chiba-ichikawa-niomon",fort);model("chiba-ichikawa-pagoda",fiveStoreyPagoda());
      model("chiba-ichikawa-hall",templeHall());model("chiba-ichikawa-side-temple",sideTemple());
      model("chiba-ichikawa-wall",tiledWall());model("chiba-ichikawa-house",streetHouse());
      model("chiba-ichikawa-shop",templeShop());model("chiba-ichikawa-bell",bellPavilion());
      model("chiba-ichikawa-monks",monksWing());model("chiba-ichikawa-sutra",sutraStore());
      model("chiba-ichikawa-gate-house",gateHouse());model("chiba-ichikawa-parish",parishHouse());
      model("chiba-ichikawa-market",marketHouse());
      model("chiba-ichikawa-cherry",cherryGrove());model("chiba-ichikawa-pine",pineAndStone());
      model("chiba-ichikawa-old-cherry",oldCherry());model("chiba-ichikawa-young-cherry",youngCherry());
      model("chiba-ichikawa-weeping-cherry",weepingCherry());model("chiba-ichikawa-double-cherry",doubleCherry());
      model("chiba-ichikawa-white-cherry",whiteCherry());model("chiba-ichikawa-leaning-cherry",leaningCherry());
      model("chiba-ichikawa-layered-cherry",layeredCherry());
      model("chiba-ichikawa-lantern",lanternPair());model("chiba-ichikawa-graves",cemetery());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-ichikawa-"+name,u,v,size,angle);
      // 参道の外側に塔頭、門前家屋、桜を連ねる。遠い堂塔は画面内へ寄せてある。
      put("pagoda",510,-342,.9);put("hall",259,460,1.52);
      put("side-temple",232,-318,1.44,heading+90);put("monks",732,-353,1.37,heading+90);
      put("sutra",817,389,1.38,heading-90);put("house",1037,-349,1.48,heading+90);
      put("gate-house",1079,360,1.39,heading-90);put("parish",508,416,1.42,heading-90);
      put("shop",376,-329,1.35,heading+90);put("market",878,-339,1.41,heading+90);
      put("bell",700,508,1.29);put("graves",107,572,.91);
      put("wall",343,557,.88,heading+90);put("wall",1024,504,.86,heading+90);
      put("old-cherry",91,361,1.17);put("young-cherry",371,374,1.22,heading+17);
      put("weeping-cherry",614,365,1.18,heading-12);put("double-cherry",951,407,1.14,heading+9);
      put("white-cherry",136,-359,1.16);put("leaning-cherry",620,-409,1.12,heading-18);
      put("layered-cherry",970,-426,1.13);put("cherry",1175,-352,1.14,heading-8);
      put("pine",-77,465,1.06);put("pine",109,-494,1.01);
      put("pine",1219,-471,1.11);put("pine",1160,500,.96);
      put("lantern",137,292,.88,heading+90);put("lantern",464,-269,.86,heading+90);
      put("lantern",743,293,.88,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"chiba-ichikawa-niomon",x,y,scale*fortScale);}};
    }
  },8*fortScale));
})();
