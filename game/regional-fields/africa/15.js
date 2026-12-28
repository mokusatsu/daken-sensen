"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.68;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const {box,oval,rod,taper}=fieldShapes;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

  // 正面玄関は +y 側。左右に分かれたポーチを通り、中央のアーチから広場へ出る。
  function presidentialPalace(){
    const p=[box(0,-11,14,32,15,14,"iv"),box(0,-9,27,34,19,2,"tan"),
      box(0,-10,30,34,18,2,"red"),box(0,-10,33,31,14,2,"clay"),box(0,-10,36,27,9,1,"red"),
      box(0,4,20,14,6,17,"iv"),box(0,5,39,16,8,2,"tea"),box(0,5,42,12,6,2,"red"),
      box(0,5,45,6,4,1,"clay"),rod(0,4,45,0,4,58,1,"deep"),box(-5,4,55,5,1,2,"moss"),box(-5,4,52,5,1,1,"gold"),box(-1,4,54,2,1,3,"red"),
      box(0,11,9,7,1,9,"deep"),oval(0,11,17,7,1,5,"deep"),box(0,12,25,14,1,1,"tea")];
    for(const x of [-27,-18,18,27])p.push(box(x,5,14,3,1,7,"sky"),box(x,6,21,4,1,1,"tea"));
    for(const x of [-32,-23,-11,11,23,32])p.push(box(x,10,13,1,1,13,"iv"),box(x,10,24,2,2,2,"tan"));
    for(const x of [-8,0,8])p.push(box(x,11,31,2,1,3,"steel"));
    for(const x of [-32,32])for(const y of [-20,-10,0])p.push(box(x,y,14,1,3,7,"steel"),box(x,y,22,1,4,1,"clay"));
    return p;
  }
  const museum=[box(0,-5,11,27,13,11,"iv"),box(0,0,24,31,19,2,"red"),box(0,0,28,28,12,2,"tea"),
    box(0,0,31,24,5,1,"red"),box(0,11,10,6,4,10,"wood"),...[-24,-13,13,24].flatMap(x=>[box(x,15,11,1,1,11,"iv"),box(x,9,13,3,1,5,"sky")])];
  const merchantsHall=[box(-10,0,13,17,17,13,"tan"),box(16,-4,8,9,13,8,"iv"),box(-10,0,27,20,20,2,"tea"),
    box(16,-2,18,10,16,2,"clay"),box(-10,17,16,16,5,1,"iv"),box(-10,18,8,4,1,7,"deep"),box(-10,18,22,10,1,3,"steel")];
  const club=[box(-21,0,9,11,12,9,"clay"),box(21,0,9,11,12,9,"clay"),box(0,-6,8,14,6,8,"iv"),
    box(0,0,19,34,14,1,"red"),box(0,-1,22,32,10,2,"tea"),box(0,-2,25,31,4,1,"red"),
    ...[-26,-15,15,26].map(x=>box(x,13,10,3,1,4,"ash"))];
  const pavilion=[box(0,0,3,23,18,3,"tan"),box(0,-4,14,16,12,9,"iv"),box(0,9,14,5,1,7,"steel"),
    ...Array.from({length:9},(_,i)=>box(0,0,24+i*2,23-i*2,18-i*1.6,1,"slate")),rod(0,0,41,0,0,49,1,"gold")];
  function arcade(){
    const p=[box(0,0,5,35,11,5,"tan"),box(0,0,18,37,14,2,"iv"),box(0,0,21,33,10,2,"red"),box(0,0,24,27,6,2,"tea")];
    for(const x of [-31,-20,-10,0,10,20,31])p.push(box(x,11,10,1,1,9,"iv"),box(x,12,18,3,2,2,"ash"));
    return p;
  }
  function palm(){
    const p=[rod(0,0,0,2,0,33,2.4,"wood")];
    for(let i=0;i<10;i++){
      const a=i*Math.PI*2/10,x=Math.cos(a),y=Math.sin(a);
      p.push(rod(2,0,31,2+x*10,y*10,40+i%3*3,2.2,i%2?"moss":"lime"),rod(2+x*10,y*10,40+i%3*3,2+x*21,y*21,34+i%4*3,1.7,"moss"));
    }
    return p;
  }
  function flameTree(){
    return [rod(0,0,0,0,0,30,3.3,"wood"),rod(0,0,18,-15,4,35,2,"wood"),rod(0,0,23,16,-4,39,2,"wood"),
      oval(-14,5,37,19,17,11,"moss"),oval(15,-5,42,20,17,12,"moss"),oval(1,2,48,20,20,10,"lime"),
      oval(-8,8,46,7,7,3,"red"),oval(13,-4,49,7,7,3,"red"),oval(4,5,54,5,5,2,"apr")];
  }
  function heroMonument(){
    const p=[box(0,0,3,15,15,3,"ash"),box(0,0,8,10,10,3,"tan"),...Array.from({length:20},(_,i)=>box(0,0,11+i*2,7-i*.23,7-i*.23,1,"iv")),box(0,0,51,5,5,2,"gold"),oval(0,0,55,5,5,3,"sun")];
    for(const x of [-13,13])p.push(box(x,0,6,2,2,5,"tea"));
    return p;
  }
  function bandstand(){
    const p=[box(0,0,3,19,15,3,"ash"),box(0,0,7,16,12,2,"tan"),box(0,0,24,20,16,2,"red"),box(0,0,27,16,12,2,"tea")];
    for(const x of [-13,0,13])for(const y of [-9,9])p.push(box(x,y,15,1,1,9,"iv"));
    return p;
  }
  function gardenBed(){
    return [oval(0,0,3,18,13,3,"moss"),oval(-8,0,7,10,8,4,"lime"),oval(8,2,7,10,8,4,"moss"),oval(0,-6,10,8,7,3,"red"),oval(0,8,9,7,6,3,"apr")];
  }
  function streetLamp(){
    return [box(0,0,1,2,2,1,"ash"),rod(0,0,1,0,0,21,.8,"deep"),box(0,0,22,3,3,2,"gold"),oval(0,0,25,3,3,2,"sun")];
  }

  const hotel=[box(0,-4,17,24,12,17,"iv"),box(0,-3,35,26,14,1,"tea"),
    ...[8,19,30].flatMap(z=>[box(0,8,z,22,1,3,"steel"),box(0,12,z-4,25,5,1,"tan")]),
    box(19,11,17,4,5,17,"clay"),box(-22,14,17,1,1,17,"iv")];
  const postOffice=[box(0,-2,9,22,14,9,"tan"),box(0,-3,19,23,15,1,"tea"),box(-14,3,15,7,10,15,"iv"),
    box(-14,3,31,8,11,1,"red"),box(-14,13,23,4,1,3,"deep"),box(7,12,8,9,1,6,"wood"),box(7,15,14,12,5,1,"red")];
  const bookStall=[box(-10,0,6,9,9,6,"wood"),box(9,-5,4,10,5,4,"tan"),box(10,8,5,12,3,4,"iv"),
    rod(19,-7,0,19,-7,16,1,"wood"),rod(-18,-7,0,-18,-7,16,1,"wood"),box(0,0,16,22,12,1,"moss"),
    box(0,-5,19,22,6,2,"lime"),box(6,8,10,5,3,1,"red")];
  const courtyard=[box(0,-10,9,24,6,9,"clay"),box(-18,4,8,6,10,8,"tan"),box(17,5,6,7,9,6,"iv"),
    box(0,-10,19,26,7,1,"red"),box(-18,5,17,8,12,1,"tea"),box(17,5,13,8,11,1,"red"),oval(0,3,4,8,7,4,"moss")];
  const newsKiosk=[oval(0,0,6,13,12,6,"iv"),oval(0,0,15,12,11,4,"steel"),oval(0,0,20,17,16,2,"red"),
    oval(0,0,23,11,10,2,"clay"),rod(0,0,24,0,0,32,1,"deep")];
  const busStop=[box(0,0,1,23,9,1,"ash"),box(0,-7,8,20,1,7,"sky"),box(-6,1,5,12,3,2,"wood"),
    box(0,0,16,23,10,1,"steel"),box(17,1,7,2,6,6,"gold"),box(17,7,9,2,1,3,"deep")];
  const cafe=[box(-9,-4,10,14,12,10,"iv"),box(-9,-4,21,16,13,1,"red"),box(-9,8,10,9,1,6,"deep"),
    box(-9,12,16,15,5,1,"moss"),rod(14,2,0,14,2,17,1,"wood"),oval(14,2,17,10,10,3,"gold"),oval(14,2,6,5,5,1,"clay")];
  const fountain=[oval(0,0,3,20,15,3,"ash"),oval(0,0,6,17,12,1,"sky"),oval(0,0,10,4,4,5,"iv"),
    oval(0,0,15,10,9,2,"tan"),oval(0,0,17,8,7,1,"sky")];
  function makeTerrain(){
    const colors={plaza:"#d5ba83",paver:"#e3c99a",road:"#b78663",sidewalk:"#c99f74",lawn:"#94a75f",garden:"#758d51",leaf:"#879c5b",shadow:"#657455",dust:"#c49a68",redsoil:"#a96f51",edge:"#8f7257",tile:"#b87c57"};
    const walkableMaterials=new Set(Object.keys(colors));
    const {noise,hash}=createFieldTerrainGrid();
    const inOval=(u,v,x,y,rx,ry)=>((u-x)/rx)**2+((v-y)/ry)**2<1;
    function sample(u,v){
      const broad=noise(u/101,v/107),grain=noise(u/17,v/21),avenue=Math.abs(v-17*Math.sin((u-175)/177));
      const plaza=Math.hypot((u-342)*.78,v+412),ring=Math.abs(plaza-126);
      let material=broad>.62?"dust":"lawn",z=0;
      if(avenue<63){material=avenue<8?"edge":avenue<19?"sidewalk":grain>.78?"paver":"road";}
      else if(plaza<151){material=ring<8?"edge":ring<22?"sidewalk":plaza<45?"paver":grain>.64?"plaza":"paver";}
      else if(Math.abs(v+330+.06*u)<19||Math.abs(v-362+.035*u)<18){material=grain>.76?"paver":"sidewalk";}
      // 北側街区は広場の外周から建物の玄関まで一本の小径でつなぐ。
      else if(u>726&&u<794&&v>-512&&v<-356){material=Math.abs(u-760)<14?"paver":"sidewalk";}
      else if(inOval(u,v,764,-421,203,116)||inOval(u,v,796,422,226,127)){z=3.5;material=grain>.6?"garden":"lawn";}
      else if(Math.abs(v+571)<23||Math.abs(v-578)<25){material=grain>.66?"redsoil":"dust";}
      else if(broad+grain*.32>.86){material="leaf";}
      else if(broad<.29){material="shadow";}
      if(u>17&&u<1085&&Math.abs(v)<265){
        z=0;
        // 宮殿から伸びる中央分離帯と、記念塔に向かう横断歩道。
        const axis=Math.abs(v),walk=Math.abs(u-342);
        const border=Math.max(Math.abs(u-564)-438,axis-198);
        material=border<0?"garden":"lawn";
        if(axis<115)material="sidewalk";
        if(axis<91)material=axis>33?"road":"lawn";
        if(axis<25)material="garden";
        if(axis<16)material="plaza";
        if(axis>123&&axis<181&&border<0){
          const bed=(u+32)%160;
          material=bed<10||bed>150?"paver":bed<30||bed>130?"leaf":"lawn";
        }
        if(walk<70&&v<170)material=walk<48?"paver":"sidewalk";
        if(walk<60&&axis>32&&axis<94)material=(u+7)%18<9?"plaza":"road";
        if(u<140||u>929){
          if(axis<92)material=axis<57?"road":"sidewalk";
        }
        if(u>686&&Math.abs(v-(u-808)*1.38)<21)material="paver";
      }
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.24];
    return {base:"land",color:colors.dust,floorColor:colors.dust,colors,walkableMaterials,sample,features:[],
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,394,18,shades);}
    };
  }

  const terrain=makeTerrain(),fort=presidentialPalace();
  registerRegionalField({
    country:"africa",id:15,key:"guinea-bissau",place:"ギニアビサウ",
    name:"ビサウの国家英雄広場と大統領宮殿",
    site:"ビサウ中心部、プラサ・ドス・エロイス・ナシオナイス、大統領宮殿、民族学博物館と旧商業協会館の周辺",
    landmark:"赤い屋根を持つ二階建ての大統領宮殿、中央の独立英雄記念塔、放射状の園路と並木、広場を囲む官庁建築",
    description:"白い列柱と赤屋根の大統領宮殿から、芝生の公園をぐるりと囲む並木道へ出る。円形の国家英雄広場には記念塔が立ち、園路の先に民族学博物館と旧商業協会館が並ぶ。",
    sources:[
      ["EU・ギニアビサウ観光ガイド｜大統領宮殿、国家英雄広場、周辺の官庁建築","https://www.consulmarbissau.com/sites/default/files/files/tourist_guide_guinea-bissau_eu_acl2018_en_web.pdf#page=41"],
      ["カモンイス協会｜国家英雄広場の高台、円形広場と園路","https://www.instituto-camoes.pt/images/lingua_cultura/agenda_bissau.pdf#page=18"],
      ["ギニアビサウ通信社｜独立英雄記念碑と広場の由来","https://ang.gw/o-monumento-aos-herois-da-independencia-na-praca-dos-herois-nacionais-em-frente-ao-palacio-presidencial-em-bissau-guine-bissau/"],
      ["OpenStreetMap｜ビサウ中心部と国家英雄広場","https://www.openstreetmap.org/#map=16/11.8615/-15.5974"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("hotel",hotel);model("post",postOffice);model("books",bookStall);model("court",courtyard);
      model("kiosk",newsKiosk);model("stop",busStop);model("cafe",cafe);model("fountain",fountain);
      model("bissau-palace",fort);model("museum",museum);model("merchants-hall",merchantsHall);model("club",club);model("pavilion",pavilion);
      model("arcade",arcade());model("palm",palm());model("flame-tree",flameTree());model("hero-monument",heroMonument());model("bandstand",bandstand());model("garden-bed",gardenBed());model("street-lamp",streetLamp());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      // 広場の北側は官庁とホテルの正面を舗装に向け、南側は低い回廊と庭に分ける。
      put("museum",123,-366,1.31,heading+90);
      put("merchants-hall",250,-566,1.17,heading+90);
      put("club",445,-558,1.22,heading+90);
      put("pavilion",599,-515,1.09,heading+90);
      put("hotel",754,-549,1.24,heading+90);
      put("post",913,-507,1.19,heading+90);
      put("books",1070,-541,1.18,heading+90);
      put("fountain",248,478,1.1,heading-90);
      put("court",393,530,1.08,heading-90);
      put("kiosk",699,548,1.16,heading-90);
      put("cafe",861,506,1.17,heading-90);
      put("stop",1018,549,1.1,heading-90);
      for(const [u,v] of [[94,421],[544,493],[1164,480]])put("arcade",u,v,1.26,heading-90);
      put("hero-monument",341,-412,1.34,heading);put("bandstand",552,-423,.93,heading+90);
      for(const [u,v,size,angle] of [[108,-472,1.08,4],[183,-523,.9,-8],[309,-604,.96,7],[465,-590,1.07,-12],[634,-586,.94,15],[792,-595,1.08,-6],[964,-585,.91,12],[1124,-566,1.02,-14],[65,350,.93,11],[196,587,1.05,-6],[355,620,.9,14],[515,588,1.03,-10],[683,632,.92,7],[838,593,1.07,-12],[1010,624,.93,9],[1171,575,1.04,-5]])put("palm",u,v,size,heading+angle);
      for(const [u,v,size,angle] of [[-92,-371,.91,0],[18,-570,.86,17],[474,-353,1.03,-10],[689,-359,.92,14],[903,-367,1.06,-9],[1190,-333,.9,7],[-89,457,1.03,8],[23,609,.9,-11],[343,423,.96,16],[596,576,1.07,-8],[787,422,.93,13],[1133,613,1.04,-14]])put("flame-tree",u,v,size,heading+angle);
      for(const [u,v,size] of [[219,-347,.98],[410,-503,.83],[509,-330,.92],[720,-470,.97],[891,-426,.86],[1037,-394,.96],[-27,349,.9],[187,398,.84],[357,560,.95],[618,450,.88],[773,558,.94],[956,449,.86],[1138,522,.96]])put("garden-bed",u,v,size,heading+u%43);
      for(const [u,v] of [[152,-300],[268,-287],[412,-301],[580,-292],[747,-299],[899,-286],[1041,-299],[72,314],[247,299],[434,310],[603,298],[768,310],[943,301],[1102,307]])put("street-lamp",u,v,1.12,heading);
      for(const [u,v] of [[104,-253],[185,-248],[251,-238],[351,-241],[442,-235],[531,-246],[633,-241],[724,-241],[821,-236],[931,-244],[1077,-222],
        [153,354],[274,372],[420,365],[499,362],[676,365],[829,358],[1009,352],[1137,368]])put("palm",u,v,1.18,heading+u%53);
      put("arcade",1083,32,1.22,heading+180);
      put("garden-bed",1083,109,1.32,heading+84);
      put("garden-bed",1083,-63,1.41,heading-7);
      put("arcade",760,-505,1.22,heading+90);
      put("garden-bed",682,-394,1.3,heading+61);
      put("garden-bed",760,-442,1.14,heading+90);
      put("flame-tree",997,-424,1.11,heading-4);
      put("arcade",330,693,1.22,heading+90);
      for(const [u,v] of [[631,-407],[1097,-410],[1181,-183],[1205,-34],[1184,143],[147,640],[274,586],[455,461],[884,624],[1066,436]])put("flame-tree",u,v,1.21,heading+u%72);
      const door=20*fortScale,shiftX=sine*door,shiftY=-cosine*door*art.camera.pitch;
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"bissau-palace",x+shiftX*scale,y+shiftY*scale,scale*fortScale);}
      };
    }
  });
})();
