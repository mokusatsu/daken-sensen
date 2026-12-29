"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.46;

  function inoResidence(){
    const p=[box(0,-13,4,61,30,4,"ash")];
    // 小野川沿いの店、正門、奥の書院と土蔵をひと続きの屋敷にする。
    p.push(box(-31,-18,16,29,21,13,"umber"),box(-31,-18,31,30,22,3,"charcoal"));
    for(let z=35;z<=49;z+=3)p.push(box(-31,-18,z,29-(z-35)*1.4,22-(z-35)*.7,2,"charcoal"));
    p.push(box(-31,5,12,12,1,10,"deep"),box(-47,5,14,6,1,7,"tea"),box(-15,5,14,6,1,7,"tea"));
    p.push(box(4,-4,22,9,19,22,"umber"),box(4,-4,43,11,20,3,"charcoal"));
    for(let z=48;z<60;z+=3)p.push(box(4,-4,z,10-(z-48)*.5,20-(z-48)*.6,2,"charcoal"));
    p.push(box(4,17,16,8,1,10,"deep"),box(4,20,26,12,2,3,"wood"));
    p.push(box(37,-35,17,21,15,14,"iv"),box(37,-35,33,23,17,3,"charcoal"));
    for(let z=38;z<=49;z+=3)p.push(box(37,-35,z,22-(z-38),16-(z-38)*.55,2,"charcoal"));
    p.push(box(37,-18,18,12,1,7,"wood"),box(37,-18,26,13,1,2,"tea"));
    p.push(box(33,2,11,15,11,9,"tea"),box(33,2,22,17,12,2,"wood"));
    for(const x of [-58,-50,-42,-29,-18])p.push(box(x,-41,18,2,1,6,"iv"));
    for(const x of [19,31,43,55])p.push(box(x,-51,18,1,2,9,"tea"));
    p.push(box(-56,-16,16,1,20,13,"wood"),box(57,-16,16,1,20,13,"wood"));
    p.push(box(-6,-12,1,54,2,1,"ash"));
    // 川沿いの黒い格子戸と、奥行きを示す屋敷塀。
    for(const x of [-54,-49,-44,-39,-34,-29,-24,-19])p.push(box(x,7,14,1,1,9,"charcoal"));
    for(const y of [-39,-27,-15,-3])p.push(box(-62,y,12,1,1,8,"umber"));
    p.push(box(-36,8,23,27,2,2,"umber"),box(37,-53,10,23,1,7,"umber"));
    return p;
  }
  function merchantHouse(){
    const p=[box(0,-3,3,27,21,3,"ash"),box(0,-3,16,25,18,13,"tea"),box(0,-3,29,29,21,3,"wood")];
    for(let z=34;z<48;z+=3)p.push(box(0,-3,z,28-(z-34)*1.5,20-(z-34),2,"charcoal"));
    p.push(box(0,20,12,9,1,9,"deep"),box(-17,19,13,6,1,7,"wood"),box(17,19,13,6,1,7,"wood"));
    p.push(box(0,23,27,30,3,2,"charcoal"),box(0,-3,49,2,18,2,"umber"));
    for(const x of [-24,-11,10,23])p.push(box(x,-23,14,1,1,11,"wood"));
    for(const x of [-19,-14,-9,-4,6,11,16,21])p.push(box(x,21,12,1,1,9,"charcoal"));
    p.push(box(0,22,24,25,1,2,"umber"));
    p.push(box(-26,1,21,1,8,6,"iv"),box(26,-4,19,1,6,8,"iv"));
    return p;
  }
  function kura(){
    const p=[box(0,0,3,24,16,3,"ash"),box(0,0,23,23,15,19,"iv"),box(0,0,43,27,18,3,"charcoal")];
    for(let z=48;z<=60;z+=3)p.push(box(0,0,z,26-(z-48)*1.5,17-(z-48)*.8,2,"charcoal"));
    p.push(box(0,16,14,8,1,11,"deep"),box(0,18,22,11,2,2,"wood"));
    for(const x of [-18,18])p.push(box(x,16,29,4,1,6,"deep"),box(x,18,28,6,1,2,"wood"));
    for(const y of [-13,12])p.push(box(-24,y,29,1,2,8,"wood"),box(24,y,29,1,2,8,"wood"));
    return p;
  }
  function sakeStore(){
    const p=[box(0,0,3,39,25,3,"ash"),box(0,0,16,38,24,13,"wood"),box(0,0,29,41,27,3,"tea")];
    for(let z=34;z<=52;z+=3)p.push(box(0,0,z,32-(z-34)*1.1,26-(z-34)*.68,2,"umber"));
    p.push(box(-13,26,13,10,1,9,"deep"),box(15,26,13,10,1,9,"deep"),box(0,27,25,30,2,2,"wood"));
    p.push(oval(-18,29,30,5,5,5,"tea"),rod(-18,29,35,-18,29,40,1,"wood"));
    p.push(box(24,-17,34,5,6,16,"charcoal"),box(24,-17,51,7,8,2,"umber"),box(0,29,31,18,2,4,"iv"));
    for(const y of [-16,0,15])p.push(box(39,y,16,1,6,7,"iv"));
    return p;
  }
  function willowBend(){
    return [rod(0,0,0,3,0,45,3,"wood"),rod(2,0,29,-22,-2,49,2,"wood"),rod(2,0,33,22,4,53,2,"wood"),
      oval(-18,-3,51,18,16,13,"moss"),oval(18,4,54,20,17,14,"lime"),oval(2,1,62,22,20,10,"moss"),
      rod(-27,-1,54,-30,-1,31,1,"lime"),rod(26,7,56,31,7,29,1,"lime")];
  }
  function landingSteps(){
    return [box(0,0,1,19,10,1,"ash"),box(0,8,3,20,6,2,"ash"),box(0,15,5,21,5,2,"ash"),
      box(0,-9,7,22,5,2,"ash"),rod(-18,10,6,-18,10,18,1,"wood"),rod(18,10,6,18,10,18,1,"wood")];
  }
  function riversideSign(){
    return [rod(-12,0,0,-12,0,28,1.5,"wood"),rod(12,0,0,12,0,28,1.5,"wood"),
      box(0,0,25,16,2,8,"wood"),box(0,2,26,12,1,3,"iv"),box(0,2,21,9,1,2,"gold")];
  }
  function latticeShop(){
    const p=[box(0,0,3,29,20,3,"ash"),box(0,0,17,28,19,14,"umber"),box(0,0,32,30,22,2,"charcoal")];
    p.push(box(0,0,35,29,21,2,"charcoal"),box(0,0,39,24,17,3,"charcoal"),box(0,0,43,16,8,2,"umber"));
    p.push(box(0,22,24,31,3,3,"umber"),box(0,22,10,11,1,8,"deep"));
    for(const x of [-23,-17,-11,11,17,23])p.push(box(x,21,13,1,1,10,"charcoal"));
    for(const y of [-16,-7,5,15])p.push(box(-29,y,16,1,2,7,"charcoal"));
    p.push(box(0,25,30,12,2,4,"iv"));
    return p;
  }
  function canalWarehouse(){
    const p=[box(0,0,3,28,20,3,"ash"),box(0,0,20,27,19,17,"iv"),box(0,0,38,30,21,2,"charcoal")];
    for(let z=42;z<=55;z+=3)p.push(box(0,0,z,29-(z-42)*1.5,20-(z-42),2,"charcoal"));
    p.push(box(0,21,14,9,1,10,"umber"),box(-19,21,19,5,1,6,"deep"),box(19,21,19,5,1,6,"deep"));
    for(const x of [-26,26])for(const y of [-14,12])p.push(box(x,y,31,1,2,8,"charcoal"));
    p.push(box(0,-21,28,21,1,2,"umber"));
    p.push(box(-14,-23,39,4,1,4,"umber"),box(14,-23,39,4,1,4,"umber"));
    return p;
  }
  function riverTeaHouse(){
    const p=[box(0,0,2,30,21,2,"ash"),box(0,0,15,28,19,12,"tea"),box(0,0,28,32,23,3,"umber")];
    for(let z=33;z<=42;z+=3)p.push(box(0,0,z,31-(z-33)*1.2,22-(z-33)*.7,2,"umber"));
    p.push(box(0,23,12,25,2,2,"umber"),box(0,24,20,25,2,2,"umber"));
    p.push(box(0,-19,10,28,8,2,"umber"),box(0,-27,16,28,1,8,"tea"));
    for(const x of [-24,-15,-6,6,15,24])p.push(box(x,22,15,1,1,6,"charcoal"));
    p.push(box(-29,-2,17,1,18,5,"umber"),box(29,-2,17,1,18,5,"umber"));
    return p;
  }
  const colors={lawn:"#879d77",grass:"#a0ab80",cobble:"#ada79a",joint:"#8e8d82",street:"#bcb3a1",curb:"#8c938b",court:"#c2b59b",
    stone:"#9c9c90",bank:"#899384",step:"#beb7a5",wood:"#9e8567",river:"#488392",current:"#659eaa",silt:"#8b997f",willow:"#789875",garden:"#738d6e",flower:"#d6b3ae"};
  const wet=new Set(["river","current"]),walkableMaterials=new Set(Object.keys(colors).filter(k=>!wet.has(k)));
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/104,v/86),g=noise(u/21,v/18),shore=347+11*Math.sin(u/127)+6*Math.sin(u/51),far=538+13*Math.sin(u/143+1);
    let z=0,material=n>.52?"lawn":"grass";
    if(v>shore&&v<far){z=-14;material=g>.72?"current":"river";}
    else if(v>shore-27&&v<=shore){z=-3.5*Math.min(3,Math.floor((v-shore+27)/9));material=v>shore-12?"silt":"bank";}
    else if(v>=far&&v<far+28){material=v<far+12?"stone":"cobble";z=3.5;}
    else if(v>shore-56&&v<shore-27){material="cobble";}
    if(v< -330){z=3.5*Math.min(7,Math.floor((-v-330)/45));material=n>.6?"garden":"lawn";}
    if(v< -260&&v> -345){z=0;material="court";}
    // 旧商家の前庭へ続く小径は表通りと直角に接続する。
    const routes=[[93,-230],[192,-229],[299,-230],[401,-231],[510,-235],[743,-237],[116,-207],[310,-213],[499,-212],[762,-218]];
    for(const [x,y] of routes){
      if(Math.abs(u-x)<10&&v>y&&v< -56){z=0;material="cobble";}
    }
    // 両岸の石畳と樋橋を、河岸・橋・対岸の一本の道として連続させる。
    if(Math.abs(v-(shore-53))<12){z=0;material="cobble";}
    if(Math.abs(v-(far+37))<14){z=3.5;material="cobble";}
    if(Math.abs(u-241)<16&&v>shore-65&&v<shore-10){z=0;material="step";}
    if(Math.abs(u-827)<16&&v>shore-62&&v<shore-8){z=0;material="step";}
    if(v< -174&&v> -195&&u>30&&u<1100){z=0;material="street";}
    // 樋橋は橋台から川面を越す一本の横断線として扱う。
    if(Math.abs(u-613)<25&&v>shore-70&&v<far+67){z=Math.abs(u-613)>20?10.5:3.5;material="wood";}
    if(v< -58&&v> -72){material="curb";z=0;}
    if(Math.abs(v)<58){material=Math.abs(v)<44?(Math.sin(u*.22+v*.16)>1.65?"joint":"street"):"curb";z=0;}
    if((material==="lawn"||material==="grass")&&Math.abs(v)>120){
      const fine=Math.sin(u*.21+v*.18)+Math.cos(v*.29-u*.11);
      const beds=[[31,273,86,34],[421,254,105,48],[862,260,83,41],[268,676,90,56],[736,642,103,52]];
      let inBed=false;
      for(const [x,y,rx,ry] of beds)if(((u-x)/rx)**2+((v-y)/ry)**2<1)inBed=true;
      if(inBed&&fine>.92)material="flower";
      else if(fine< -1.49&&n>.55)material="willow";
    }
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(wet.has(material))material="street";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,floorColor:colors.grass,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24],wet,"stone");}};
  const fort=inoResidence();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:24,key:"katori",place:"香取市",name:"佐原の小野川と伊能忠敬旧宅",
    site:"香取市佐原・小野川沿いの重要伝統的建造物群保存地区",
    landmark:"小野川の樋橋、河岸に連なる商家、店・正門・土蔵を備える伊能忠敬旧宅",
    description:"小野川に架かる樋橋の周りには、蔵造りの商家が並ぶ。伊能忠敬旧宅では、通りに面した店舗と奥の書院、土蔵を見学できる。",
    sources:[
      ["香取市｜伊能忠敬旧宅の店舗・正門・書院・土蔵","https://www.city.katori.lg.jp/sightseeing/meisho/rekishi/s_kyutaku.html"],
      ["香取市｜樋橋と小野川の水路","https://www.city.katori.lg.jp/sightseeing/meisho/kanko/toyohashi.html"],
      ["香取市｜佐原の町並みと歴史的建造物","https://www.city.katori.lg.jp/culture_sport/bunkazai/nihonisan/kougaigakushu.files/guide.pdf#page=1"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:76,height:70}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-katori-merchant",merchantHouse());model("chiba-katori-kura",kura());model("chiba-katori-sake",sakeStore());
      model("chiba-katori-lattice",latticeShop());model("chiba-katori-warehouse",canalWarehouse());model("chiba-katori-tea",riverTeaHouse());
      model("chiba-katori-willow",willowBend());
      model("chiba-katori-steps",landingSteps());model("chiba-katori-sign",riversideSign());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-katori-"+name,u,v,size,angle);
      put("merchant",91,-231,1.14,heading+90);put("lattice",196,-228,1.09,heading+90);
      put("kura",300,-238,1.17,heading+90);put("tea",401,-227,1.07,heading+90);
      put("sake",509,-243,1.05,heading+90);put("warehouse",744,-237,1.12,heading+90);
      put("willow",43,296,.9);put("willow",261,597,.76);put("willow",856,592,.82);
      put("steps",241,306,.79,heading-90);put("steps",827,308,.78,heading-90);
      put("sign",94,302,.75);put("sign",1059,294,.77);
      put("kura",168,622,.84,heading+90);put("merchant",403,626,.88,heading+90);
      put("lattice",728,623,.82,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#b6d6d7";ctx.globalAlpha=.3;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const r=(x*.53+y*.17-time*13+3*Math.sin(y*.11))%91;
            if(r<2&&r>=0)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){const size=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*size,y-volume.floor*size,canvas.width*size,canvas.height*size);}
      };
    }
  },18*fortScale+8));
})();
