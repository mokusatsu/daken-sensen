"use strict";
(()=>{
  const {box,rod,oval,taper}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  const colors={lawn:"#80a74e",trim:"#90b658",cool:"#618a45",grass:"#a4b762",shadow:"#406d48",
    paver:"#dcb289",red:"#ad6748",sandstone:"#f5d89d",grout:"#c59871",copper:"#b77a50",
    petal:"#e68d5c",bed:"#814952",soil:"#79623e",border:"#e2d3a8",grove:"#375845"};
  const c=Math.cos(Math.PI/6),center=432;
  // 六角形の内苑と外苑。主軸は東向き。花壇は角を避け、縁石と同じ境界から作る。
  function sample(u,v){
    const x=Math.abs(u-center),y=Math.abs(v),fine=noise(u/19,v/18),leaf=noise(u/73,v/62);
    const hex=Math.max(y,x*c+y*.5);
    const spoke=Math.min(y,Math.abs(c*x-.5*y));
    const entrance=u>740&&y<86||u<121&&y<103;
    const turf=(x+v*.15+1800)%106<53;
    if(hex>510&&y>210||u< -168||u>1168){
      const rim=Math.max(0,hex-533);
      const level=Math.min(63,Math.floor(rim*(.18+.1*leaf)/3.5)*3.5);
      return {z:level,material:leaf+fine*.26>.81?"grove":leaf>.47?"shadow":"cool"};
    }
    if(x<291&&y<106){
      const shield=x/238+(y/83)**1.6;
      const slits=Math.abs((x+12)%36-18)<4&&x<139&&y>11&&y<36;
      const field=shield>1.05?"paver":shield>.93?"red":y<5||slits?"sandstone":v<0?"cool":"copper";
      return {z:0,material:y>98?"red":field};
    }
    if(y<76||entrance||x<224&&Math.abs(y-290)<48){
      const seam=(Math.floor((u+v*.5)/16)%2*15+v+2400)%31;
      const edge=y>72&&y<76||x<224&&Math.abs(y-290)>42;
      return {z:0,material:edge?"red":seam<3?"grout":"paver"};
    }
    const garden=Math.min(hex-348,415-hex,spoke-42,y-212-Math.abs(hex-382));
    if(garden>0){
      const end=garden;
      if(end<6)return {z:3.5,material:"border"};
      const row=(Math.floor((x+u*.25)/12)+Math.floor(v/12))%3;
      return {z:end<12?0:7,material:end<12?"soil":fine<.25?"cool":row===0?"petal":"bed"};
    }
    if(hex>475&&y>211)return {z:3.5,material:leaf>.5?"grass":"shadow"};
    const panel=Math.max(Math.abs(y-170),Math.abs((u+1824)%152-76)*c+Math.abs(y-170)*.5);
    if(panel<58&&x<394)return {z:0,material:panel>51?"grass":panel>39?"cool":"trim"};
    return {z:0,material:hex>419?"cool":fine<.13?"grass":turf?"trim":"lawn"};
  }
  const terrain={colors,base:"land",sample,features:[],floorColor:colors.lawn,color:colors.lawn,
    walkableMaterials:new Set(["paver","grout","copper","sandstone","red","trim","lawn","cool","grass"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,403,9,[.72,.84,.95,1,1.07,1.13,1.21]);}};
  // 左右の獅子の間から出撃する。奥の盾は園路の舗装と同じ二色。
  // モデルの左右端は ±35。たてがみと前脚を含めて門の両側に収める。
  const memorial=[box(0,-3,2,35,23,2,"tan"),box(0,28,1,13,7,1,"iv"),
    box(0,22,3,13,8,1,"tea"),box(0,15,5,13,8,1,"iv"),
    box(0,-10,18,15,12,16,"clay"),box(0,3,18,12,2,14,"deep"),
    box(0,5,18,10,1,13,"ink"),box(0,-6,34,17,16,3,"iv"),
    oval(0,-8,47,13,4,14,"gold"),oval(0,-4,47,10,2,12,"sea"),
    rod(0,-1,36,0,-1,60,1.6,"gold")];
  for(const side of [-1,1]){
    const x=side*24;
    memorial.push(box(side*13,4,19,2,4,15,"iv"),
      box(x,2,8,10,24,5,"clay"),box(x,2,14,11,25,2,"iv"),
      oval(x,-6,23,8,14,9,"gold"),oval(x,6,28,8,10,12,"sun"),
      oval(x,9,37,11,10,12,"tea"),oval(x,16,38,8,7,9,"gold"),
      oval(x,22,35,5,4,4,"sun"),box(x,26,36,2,1,1,"ink"),
      rod(x+side*6,-12,28,x+side*9,0,18,1.7,"tea"));
    for(const dx of [-1,1])memorial.push(oval(x+dx*6,13,45,3,3,4,"gold"),
      box(x+dx*4,22,40,1.2,1,1.2,"deep"),rod(x+dx*5,10,28,x+dx*5,20,18,3,"gold"),
      oval(x+dx*5,21,18,4,5,2,"sun"));
    for(const z of [44,49,54])memorial.push(box(side*5,-1,z,3,1,1,"iv"));
  }
  const acacia=[rod(0,0,-3,2,0,24,3,"wood"),rod(1,0,13,-15,2,28,2,"tea"),
    rod(1,0,19,13,-6,33,2,"tea"),oval(12,-6,36,16,15,9,"moss"),oval(-14,1,30,16,12,8,"moss"),
    oval(1,7,38,17,11,9,"lime")];
  const aloe=[rod(0,0,1,1,0,22,1.3,"moss"),oval(1,0,23,2,2,5,"red"),oval(-1,2,7,8,7,6,"moss")];
  for(let k=0;k<7;k++)aloe.push(rod(0,0,3,12*Math.cos(k*2.7),11*Math.sin(k*2.7),9+k%3*3,2,"lime"));
  const bench=[box(0,0,7,16,5,1.5,"tea"),box(0,-4,12,16,1,3,"wood")];
  for(const x of [-11,11])bench.push(box(x,0,3,2,4,3,"iv"));
  const museum=[box(0,-3,14,34,17,14,"tan"),box(0,15,12,33,1,11,"deep"),box(0,3,27,35,23,2,"moss"),
    box(0,1,31,35,17,3,"moss"),box(0,0,35,35,10,2,"sea"),box(0,20,2,35,7,2,"iv")];
  for(let i=-30;i<=30;i+=12)museum.push(rod(i,22,3,i,22,26,1.7,"iv"));
  const gate=[box(0,0,3,10,10,3,"slate"),box(0,0,17,7,7,12,"tan"),box(0,0,31,10,10,2,"iv"),
    taper(0,0,33,8,9,1,1,"sea"),oval(0,0,42,3,3,3,"gold")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:50,key:"eswatini",place:"エスワティニ",name:"ロバンバの双獅子と六角庭園",
    site:"エズルウィニ渓谷の東、ロバンバのソブーザ2世記念公園。六角形の庭を横切る園路を広げ、西端に獅子を配した。",
    landmark:"記念公園の二頭の獅子をもとに、中央の盾と両脇の獅子を組み合わせたゲーム用の記念碑。",
    description:"ロバンバの庭に隠れた盾は二つ。一つは獅子が守る門の上。もう一つは、兵たちの足もとに石で描いた大きな盾だ。六角形の芝生を目印に、両方を探してみよう。",
    sources:[["エスワティニ観光局｜ロバンバの六角形の庭園と東を向く記念像","https://www.thekingdomofeswatini.com/central-eswatini/lobamba/"],
      ["エスワティニ国家信託委員会｜ドームと獅子、庭園の植物、博物館","https://entc.org.sz/king-sobhuza-ii-park/?v=7dabf5c198b0"]],
    terrain,fort:memorial,fortScale:1.72,
    build(art,{renderer,model,stamp,sceneryFrame,heading}){
      const g=terrain.build(renderer,art.camera),scene=createFieldScenery(g,sceneryFrame,terrain.color,art.camera.pitch);
      model("双獅子の記念碑",memorial);
      model("園路の腰掛け",bench);model("花穂のアロエ",aloe);model("園の高木",acacia);model("展示館",museum);model("門の飾り柱",gate);
      scene.place("展示館",574,-540,2.04,heading+90);
      for(const [u,v] of [[-75,250],[922,-219],[1116,104],[1116,-104]])scene.place("門の飾り柱",u,v,1.24,heading);
      for(const side of [-1,1]){
        for(const x of [-116,111])scene.place("園路の腰掛け",center+x,side*(side>0?337:269),1.31,heading-90*side);
        for(const x of [-157,-108,-60,62,101,160])scene.place("花穂のアロエ",center+x,side*382,1.04+.1*Math.sin(x),heading+x);
      }
      for(const [u,v,size] of [[122,-347,1.58],[207,-429,1.4],[283,-507,1.5],[374,-522,1.83],[456,-567,1.21],
        [729,-517,1.63],[821,-406,1.21],[892,-343,1.66],[981,-286,1.39],[1074,-222,1.58],[1192,-66,1.62],
        [1194,49,1.66],[1235,226,1.21],[1112,425,1.27],[948,478,1.39],[831,449,1.45],
        [745,522,1.72],[659,568,1.21],[522,534,1.56],[384,527,1.39],[268,563,1.73],[161,461,1.25],
        [75,397,1.52],[-41,372,1.67],[-135,303,1.38],[-164,181,1.16],[-211,65,1.43],[-182,-80,1.54]]){
        scene.place("園の高木",u,v,size,heading+u*.83);
      }
      return {...scene,terrain:g,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"双獅子の記念碑",x,y,1.72*k);}};
    }
  },65));
})();
