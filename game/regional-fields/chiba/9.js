"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.26;
  const {noise,hash}=createFieldTerrainGrid();
  const colors={street:"#ab9277",stone:"#c5ae8b",joint:"#856c56",court:"#c0a685",
    brick:"#aa6d58",plaster:"#d8c9ab",soil:"#95765a",grass:"#8ca36e",hedge:"#5c8058",
    quay:"#9e9481",bank:"#786d5d",reed:"#789577",river:"#578b9b",shallow:"#86aead"};
  const oldRoad=u=>13*Math.sin((u-79)/170)+.09*(u-420);
  const riverside=fieldStreet(105,363,5),yardLane=fieldStreet(198,-418,-4);
  const bank=u=>590+28*Math.sin((u+90)/180)+16*Math.sin(u/67);
  function sample(u,v){
    const n=noise(u/85,v/71),f=noise(u/19,v/18),g=hash(Math.floor(u/12),Math.floor(v/12));
    let z=0,material=n>.63?"grass":n<.27?"soil":"hedge";
    const worksEdge=-304-28*Math.sin((u+35)/155);
    if(u>151&&u<1184&&v<worksEdge&&v> -598){
      const seam=Math.abs((u+v*.26+3600)%43-21);
      material=seam<3?"joint":f>.79?"brick":"court";
    }
    const curve=v-oldRoad(u);
    if(Math.abs(curve)<67){
      const edge=Math.abs(curve);
      material=edge<8?"joint":edge<49?g>.94?"stone":"street":"quay";
    }
    // 本町の街道から仕込蔵・河岸へ分かれる横丁。道はすべて旧道に合流する。
    const yard=yardLane.along(u,v),yardSide=yardLane.across(u,v);
    if(yard>-130&&yard<1000&&Math.abs(yardSide)<34)material=Math.abs(yardSide)<21?"court":"joint";
    const riverRoad=riverside.along(u,v),riverSide=riverside.across(u,v);
    if(riverRoad>-140&&riverRoad<1030&&Math.abs(riverSide)<35)material=Math.abs(riverSide)<22?"stone":"quay";
    if(u>260&&u<358&&v>42&&v<470)material=(Math.floor(v/18)+Math.floor(u/18))%6===0?"joint":"stone";
    if(u>699&&u<811&&v< -70&&v> -515)material=(Math.floor(u/22)+Math.floor(v/22))%5===0?"joint":"court";
    const landingApron=Math.hypot((u-763)/1.48,(v-436)/.96);
    if(landingApron<147&&v<bank(u)-64){
      material=landingApron>131?"brick":(Math.floor((u+v)/25)%4===0?"joint":"quay");
    }
    // 江戸川の護岸は路面から段階的に下がり、係船の広場を挟んで水に接する。
    const edge=v-bank(u);
    if(edge> -79){
      if(edge< -37){z=-3.5;material="quay";}
      else if(edge< -13){z=-7;material="bank";}
      else if(edge<12){z=-10.5;material=f>.45?"reed":"shallow";}
      else {z=-14;material=f>.85&&edge<37?"shallow":"river";}
    }
    if(v< -612){z=3.5*Math.min(8,Math.floor((-v-612)/42));material=n>.53?"hedge":"soil";}
    if(u>=-20&&u<=1084&&Math.abs(v)<=250)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.soil,floorColor:colors.street,colors,sample,features:[],
    walkableMaterials:new Set(["street","stone","joint","court","brick","plaster","soil","grass","hedge","quay","bank","reed"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,405,18,[.73,.84,.94,1,1.08,1.16,1.24],new Set(["river","shallow"]),"bank");}};
  // 秋元家住宅土蔵。黒い腰壁の上に白い二階壁を立て、南面に観音開き戸を置く。
  const akimoto=[box(0,-21,7,47,29,7,"deep"),box(0,-21,26,47,29,12,"iv"),
    box(0,8,7,48,2,7,"deep"),box(-48,-21,7,2,28,7,"deep"),
    box(0,9,27,48,2,12,"iv"),box(-48,-21,27,2,28,12,"iv"),
    box(0,-21,40,51,32,2,"deep"),
    box(0,11,12,19,3,12,"deep"),box(-9,15,12,8,1,10,"wood"),
    box(9,15,12,8,1,10,"wood"),rod(0,16,2,0,16,22,1.4,"deep"),
    box(-21,11,13,2,3,13,"iv"),box(21,11,13,2,3,13,"iv"),
    box(0,11,26,22,4,2,"deep"),box(-48,-18,29,2,8,6,"deep"),
    box(-48,-18,23,3,9,1,"wood"),box(28,11,29,7,1,6,"deep")];
  // 白漆喰の妻壁と暗い桟瓦を重ねる。
  for(let j=0;j<12;j++){
    const width=49-j*3.65;
    akimoto.push(box(0,-21,41+j*2,width,29,1.1,j%3===0?"slate":"deep"));
    if(j<8)akimoto.push(box(0,9,39+j*2,41-j*4.4,1,1.1,"iv"));
  }
  akimoto.push(rod(0,-49,65,0,7,65,1.7,"slate"));
  for(const x of [-41,-31,31,41])akimoto.push(box(x,11,29,1.6,1,8,"deep"));
  for(const x of [-35,35])akimoto.push(box(x,-50,28,3,1,6,"deep"));
  const batchHouse=[box(-27,-11,17,38,28,17,"wood"),box(37,-27,15,25,27,15,"clay"),
    box(-27,-11,35,43,32,2,"tea"),box(37,-27,31,30,31,2,"slate"),
    box(-28,-11,13,9,2,11,"deep"),box(3,17,13,10,2,11,"deep"),
    box(37,1,12,11,2,10,"wood")];
  for(let j=0;j<9;j++){
    batchHouse.push(box(-27,-11,38+j*2,43,30-j*2.7,1.1,j%3===0?"tea":"slate"));
    batchHouse.push(box(37,-27,34+j*2,29-j*1.7,30,1.1,j%3===0?"tea":"slate"));
  }
  for(const y of [-45,-27,-9])batchHouse.push(box(-65,y,17,1,4,10,"iv"));
  const dryStore=[box(-18,-6,18,25,27,18,"iv"),box(24,-21,14,19,18,14,"iv"),
    box(-18,-6,39,28,30,2,"slate"),box(-18,-6,44,26,24,2,"tea"),
    box(-18,-6,48,24,18,2,"slate"),box(-18,-6,52,22,11,2,"tea"),
    box(24,-21,31,21,20,2,"red"),box(24,-21,36,18,14,2,"tea"),
    box(-15,22,13,8,2,10,"deep"),box(22,-1,14,6,2,8,"sea")];
  const kazan=[box(0,-7,30,48,30,3,"tea"),box(0,-7,35,44,23,3,"slate"),
    box(0,-7,39,34,13,2,"tea"),box(-28,-4,8,13,13,8,"clay"),
    oval(-28,-4,18,14,14,5,"gold"),taper(18,-9,0,21,11,8,.9,"tea"),
    oval(18,-9,24,11,11,4,"gold"),rod(-28,-4,20,-28,-4,42,2,"gold"),
    rod(-28,-4,41,20,-4,41,2,"tea"),rod(20,-4,42,20,-4,25,2,"tea")];
  for(const x of [-43,-18,16,43])for(const y of [-28,17])kazan.push(rod(x,y,0,x,y,31,2.2,"wood"));
  const chimney=[box(0,0,2,16,16,2,"slate")];
  for(let j=0;j<18;j++)chimney.push(box(0,0,5+j*5,12-j*.17,12-j*.17,2.5,j%4===0?"clay":"red"));
  chimney.push(box(0,0,97,15,15,3,"tea"),box(0,0,102,13,13,2,"slate"));
  const townHouse=[box(0,-8,13,31,20,13,"wood"),box(0,-8,28,34,23,2,"tea"),
    box(0,-8,32,31,17,2,"slate"),box(0,-8,36,26,9,2,"tea"),
    box(-18,12,11,8,2,9,"deep"),box(16,12,11,10,2,9,"iv"),
    box(0,-28,14,24,1,8,"sea"),box(0,15,22,33,3,2,"red")];
  // 呉服新川屋。桟瓦の切妻、黒漆喰の二階正面、下見板の妻面を描き分ける。
  const newkawaya=[box(0,-8,18,45,23,18,"wood"),box(0,16,27,44,2,10,"deep"),
    box(0,16,8,44,2,8,"wood"),box(0,17,18,46,3,2,"deep"),
    box(-24,19,8,10,1,7,"deep"),box(4,19,8,17,1,7,"deep"),
    box(0,19,29,41,1.5,7,"deep"),box(-22,21,29,9,1,5,"wood"),
    box(-22,22,29,7,1,4,"deep"),box(17,21,29,9,1,5,"wood"),
    box(17,22,29,7,1,4,"deep"),box(0,20,37,48,3,2,"slate"),
    box(-45,-8,20,2,22,17,"wood"),box(45,-8,20,2,22,17,"wood"),
    box(0,-32,27,44,2,10,"deep"),box(0,-33,16,44,2,1.5,"tea"),
    box(-23,-35,27,11,1,7,"iv"),box(-23,-36,27,8,1,5,"deep"),
    box(19,-35,27,11,1,7,"iv"),box(19,-36,27,8,1,5,"deep"),
    box(0,-33,7,44,2,7,"wood"),box(-2,-35,8,12,1,7,"deep")];
  for(const x of [-39,-11,29])newkawaya.push(box(x,20,8,2,1,8,"tea"));
  for(const x of [-39,-13,10,37])newkawaya.push(box(x,-35,8,1.6,1,8,"tea"));
  for(const z of [8,15,23])newkawaya.push(box(47,-8,z,1,22,1,"tea"));
  for(let j=0;j<8;j++)newkawaya.push(box(0,-8,40+j*2,49,27-j*3,1.2,j%3===0?"slate":"deep"));
  newkawaya.push(rod(-46,-8,57,46,-8,57,1.8,"slate"),
    box(-44,15,43,3,3,5,"deep"),box(44,15,43,3,3,5,"deep"));
  // 寺田園見世蔵。黒漆喰の蔵本体と寄棟瓦屋根、木枠の店口を表す。
  const teradaya=[box(0,-5,18,33,25,18,"deep"),box(0,20,20,34,2,16,"deep"),
    box(-34,-5,20,2,25,16,"deep"),box(0,21,9,30,2,9,"wood"),
    box(-16,23,9,10,1,8,"deep"),box(11,23,9,12,1,8,"deep"),
    box(0,21,19,34,3,2,"wood"),box(-15,23,29,7,1.5,6,"slate"),
    box(-15,25,29,5,1,4,"deep"),box(15,23,29,7,1.5,6,"slate"),
    box(15,25,29,5,1,4,"deep"),box(0,23,22,21,1.5,3,"wood"),
    box(0,25,22,16,1,2,"gold"),box(0,-31,5,33,2,5,"wood"),
    box(-16,-32,26,9,1.5,7,"wood"),box(-16,-34,26,6,1,5,"deep"),
    box(15,-32,26,9,1.5,7,"wood"),box(15,-34,26,6,1,5,"deep"),
    box(1,-32,12,13,1,7,"wood"),box(1,-34,12,10,1,5,"deep"),
    box(35,-5,26,1.5,7,7,"wood"),box(36,-5,26,1,5,5,"deep"),
    box(0,-5,38,38,29,2,"slate"),
    box(0,-5,41,35,26,2,"deep"),box(0,-5,44,29,20,2,"slate"),
    box(0,-5,47,22,13,2,"deep"),box(0,-5,49,14,7,1,"slate")];
  const riversideInn=[box(-24,-5,13,24,19,13,"tea"),box(18,-22,16,20,19,16,"iv"),
    box(-24,-5,28,27,22,2,"red"),box(-24,-5,32,25,15,2,"tea"),
    box(18,-22,35,23,22,2,"slate"),box(18,-22,39,20,15,2,"tea"),
    box(-25,14,10,8,2,9,"deep"),box(18,-2,19,7,2,8,"sea")];
  const brickWall=[box(0,0,8,41,3,8,"clay"),box(0,0,17,43,4,2,"tea")];
  for(const x of [-32,-16,0,16,32])brickWall.push(box(x,4,9,2,1,7,"red"));
  const barrel=[oval(0,0,9,12,11,11,"wood"),oval(0,0,20,12,11,2,"tea"),
    oval(0,0,2,12,11,2,"tea"),rod(-11,0,8,11,0,8,1.2,"slate")];
  const barrelRack=[box(0,0,3,33,19,3,"wood"),box(0,-16,18,34,3,14,"tea")];
  for(const [x,y,z] of [[-20,-6,13],[1,-6,13],[22,-6,13],[-9,7,30],[11,7,30]]){
    barrelRack.push(rod(x,y-9,z,x,y+9,z,8,"wood"),oval(x,y+10,z,7,2,7,"tan"));
  }
  const lantern=[rod(0,0,0,0,0,26,1.7,"wood"),box(0,0,26,6,6,6,"gold"),
    box(0,0,34,8,8,2,"red"),box(0,0,36,5,5,2,"wood")];
  const landing=[box(0,0,2,35,17,2,"wood"),box(0,19,0,29,12,2,"tea"),
    box(0,31,-2,25,8,2,"wood"),rod(-30,-13,-10,-30,-13,17,2,"wood"),
    rod(30,-13,-10,30,-13,17,2,"wood"),rod(-26,34,-13,-26,34,14,2,"wood"),
    rod(26,34,-13,26,34,14,2,"wood"),rod(-30,-13,16,30,-13,16,1.5,"wood")];
  const cargoCrane=[box(0,0,2,22,19,2,"wood"),rod(-10,-3,0,-10,-3,55,3,"wood"),
    rod(-10,-3,53,36,0,77,3,"tea"),rod(36,0,77,36,0,27,1.5,"steel"),
    box(36,0,23,7,7,5,"clay"),rod(-10,-3,43,16,-14,6,2,"wood"),
    oval(-10,-3,57,6,6,5,"slate")];
  const shippingShed=[box(0,-11,25,45,23,3,"tea"),box(0,-11,30,43,17,2,"red"),
    box(0,-11,34,35,9,2,"tea"),box(-16,-10,9,18,14,9,"wood"),
    box(30,-10,6,10,14,6,"clay")];
  for(const x of [-39,39])for(const y of [-29,9])shippingShed.push(rod(x,y,0,x,y,26,2,"wood"));
  const riceBales=[oval(-17,-5,6,13,8,6,"tan"),oval(5,0,7,14,9,7,"iv"),
    oval(22,-4,5,12,8,5,"tan"),oval(-7,1,18,12,8,6,"iv"),
    rod(-18,0,5,-18,0,14,1.3,"wood"),rod(8,1,5,8,1,17,1.3,"wood")];
  const willow=[rod(0,0,0,0,0,29,2.5,"wood"),rod(0,0,18,-15,4,35,1.5,"wood"),
    rod(0,0,18,17,-3,34,1.5,"wood"),oval(-15,4,36,17,12,8,"moss"),
    oval(15,-3,35,17,12,8,"lime"),rod(-21,2,34,-24,2,8,1.5,"moss"),
    rod(21,-2,32,25,-2,10,1.5,"lime")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:9,key:"nagareyama",place:"流山市",name:"流山本町の白みりん蔵と河岸",
    site:"流山本町、閻魔堂横丁の秋元家住宅土蔵から旧道・白みりん醸造の街並み・江戸川の河岸",
    landmark:"白壁と黒い腰壁、南向きの観音開き戸を持つ土蔵、醸造蔵の大屋根、煉瓦煙突と江戸川の船着場",
    description:"閻魔堂横丁の秋元家住宅土蔵を出ると、白みりん造りで栄えた本町の旧道が続く。大きな仕込蔵と煉瓦煙突がかつての醸造風景を伝え、川側の船着場には江戸川の水運の面影が残る。",
    sources:[["流山市｜秋元家住宅土蔵の南向き戸口と瓦屋根","https://www.city.nagareyama.chiba.jp/tourism/1013087/1013089/1020745.html"],
      ["千葉県｜江戸川水運と白みりんで栄えた本町の土蔵","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/q111-104.html"],
      ["流山市観光協会｜流山本町の明治建築・老舗と江戸川","https://nagareyamakankou.com/tourism-information/nagareyamahoncho-edokairo/"],
      ["流山市｜白みりんマップと旧工場への引込線","https://www.city.nagareyama.chiba.jp/_res/projects/default_project/_page_/001/007/686/nagareyama140101.pdf#page=4"],
      ["流山市観光協会｜白みりんの醸造と街の歴史","https://nagareyamakankou.com/tourism-information/shiromirin-nagareyamahoncho/"]],
    terrain,fort:akimoto,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.soil,art.camera.pitch);
      for(const [name,shape] of [["秋元家住宅土蔵",akimoto],["大仕込蔵",batchHouse],["乾蔵",dryStore],["醸造作業場",kazan],["煉瓦煙突",chimney],["旧街道の商家",townHouse],["呉服新川屋",newkawaya],["寺田園見世蔵",teradaya],["煉瓦塀",brickWall],["みりん樽",barrel],["樽置き場",barrelRack],["行灯",lantern],["船着場の桟橋",landing],["荷揚げの櫓",cargoCrane],["河岸の荷捌き小屋",shippingShed],["米俵",riceBales],["川辺の柳",willow]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("大仕込蔵",320,-465,1.65,heading+90);
      put("乾蔵",600,-509,1.48,heading+90);
      put("煉瓦煙突",768,-590,1.27,heading);
      put("醸造作業場",895,-490,1.42,heading-90);
      put("呉服新川屋",230,416,1.53,heading-90);
      put("寺田園見世蔵",484,442,1.5,heading-90);
      put("河岸の荷捌き小屋",775,430,1.42,heading-90);
      put("旧街道の商家",1083,449,1.38,heading-90);
      for(const [u,v,a] of [[115,-363,90],[581,-612,0],[1103,-390,90]])put("煉瓦塀",u,v,1.12,heading+a);
      put("樽置き場",474,-582,1.18,heading+90);
      put("樽置き場",1032,-537,1.21,heading-90);
      for(const [u,v] of [[236,-503],[678,-509],[389,483]])put("みりん樽",u,v,1.09,heading+u%60);
      for(const [u,v] of [[186,326],[484,347],[1051,336],[745,537]])put("行灯",u,v,1.02,heading);
      put("船着場の桟橋",706,557,1.46,heading+90);
      put("荷揚げの櫓",947,474,1.31,heading-90);
      put("米俵",836,496,1.1,heading+27);
      put("米俵",1086,536,1.14,heading-12);
      for(const [u,v] of [[44,489],[327,509],[572,478],[854,508],[1168,481]])put("川辺の柳",u,v,1.22,heading+u%59);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time===null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),width=view.width;
          ctx.save();ctx.fillStyle="#dcebd6";
          // 岸と平行な短い光を水面の3.5角セルにだけ落とす。
          for(let y=0;y<view.height;y++)for(let x=0;x<width;x++){
            if(!mask[y*width+x])continue;
            const drift=x-time*26,phase=Math.sin(drift*.062+y*.19+Math.sin(y*.038)*1.4);
            if(phase>.92&&Math.cos(drift*.14-y*.31)>.32){
              ctx.globalAlpha=.4+.2*Math.cos(time*2+y*.13);
              dot(ctx,x,y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"秋元家住宅土蔵",x,y,scale*fortScale);}};
    }},45));
})();
