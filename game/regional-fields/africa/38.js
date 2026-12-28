"use strict";

(() => {
  const heading=battleArt.camera.heading,yaw=heading*Math.PI/180;
  const at=([u,v,...rest])=>[-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...rest];
  const {box,oval,rod,taper}=fieldShapes;

  // 岩絵面は正面へ。斜めに傾く一枚岩に赤い顔料の小動物と幾何模様を置く。
  function paintedSlab(){
    const p=[oval(0,0,3,37,23,4,"slate"),oval(6,15,3,24,8,3,"tea")];
    for(let x=-33;x<=33;x+=2){
      const top=54+.24*x-8*Math.pow(Math.abs(x)/33,4)+1.4*Math.sin(x/4);
      const y=5+.37*x;
      p.push(rod(x,y-7,3,x+5,y-16,top,5,"slate"),rod(x,y,5,x+5,y-8,top-3,5,"tan"));
    }
    const point=(x,z)=>[x,11+.37*x-.17*z,z];
    const line=(x,z,u,v,r=1.7)=>p.push(rod(...point(x,z),...point(u,v),r,"red"));
    line(-18,24,0,24,4);line(-2,23,3,35,2.5);line(3,35,8,35);
    line(-17,23,-19,14);line(-12,23,-10,13);line(-3,23,-5,13);line(0,23,4,15);line(-19,26,-24,30);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=a+Math.PI/4;
      line(20+8*Math.cos(a),38+8*Math.sin(a),20+8*Math.cos(b),38+8*Math.sin(b));
    }
    line(20,31,20,45);line(13,38,27,38);
    return p;
  }

  const graniteTor=[oval(-15,-5,7,22,18,7,"slate"),oval(8,4,11,25,20,10,"ash"),oval(20,-8,18,16,13,11,"tea"),
    oval(-8,12,21,18,15,10,"ash"),oval(-20,3,16,12,11,7,"slate"),rod(-17,6,25,18,-6,33,1,"deep")];
  const paintedRock=[oval(0,0,7,34,23,7,"slate"),oval(3,-5,16,29,19,12,"ash"),oval(-15,7,24,19,14,11,"tea"),
    oval(-15,18,28,7,1,7,"red"),oval(1,18,30,6,1,6,"red"),oval(14,18,26,5,1,5,"gold"),
    rod(-22,18,38,-7,18,45,2,"red"),rod(-7,18,45,12,18,39,2,"red"),rod(12,18,39,23,18,46,2,"red"),
    rod(-20,18,47,-3,18,52,1.4,"clay"),rod(4,18,52,18,18,55,1.4,"clay")];
  const miombo=[rod(0,0,0,1,0,31,3,"wood"),rod(1,0,18,-15,5,38,2.2,"wood"),rod(1,0,19,16,-3,41,2.2,"wood"),
    rod(-12,4,32,-25,10,42,1.7,"tea"),rod(13,-3,35,27,-8,46,1.8,"wood")];
  for(const [x,y,z,rx,ry,m] of [[-16,5,39,18,14,"moss"],[15,-4,43,20,15,"lime"],[-24,10,44,13,11,"tea"],[26,-8,47,15,12,"moss"],[2,4,52,22,17,"lime"]])miombo.push(oval(x,y,z,rx,ry,9,m));
  const grassClump=[rod(-10,0,1,-14,5,16,1,"lime"),rod(-4,-4,1,-6,-10,18,1,"moss"),rod(4,2,1,10,10,17,1,"tea"),rod(9,-3,1,17,-6,14,1,"gold")];
  const miomboGrove=[rod(-19,-6,0,-18,-4,27,2.3,"wood"),rod(0,2,0,1,1,39,3,"wood"),rod(21,-7,0,20,-5,31,2.4,"wood"),
    rod(1,1,23,-14,5,42,2,"wood"),rod(1,1,26,18,-4,45,2,"tea"),rod(-18,-4,17,-30,1,31,1.5,"wood"),rod(20,-5,20,34,-11,38,1.6,"wood")];
  for(const [x,y,z,rx,ry,m] of [[-31,-1,31,17,13,"moss"],[-13,5,43,22,17,"lime"],[17,-5,46,23,17,"moss"],[34,-12,39,17,13,"tea"],[2,9,54,24,18,"lime"]])miomboGrove.push(oval(x,y,z,rx,ry,10,m));
  const fallenTrunk=[rod(-27,-5,3,27,5,10,3,"wood"),rod(-24,-6,5,-38,-11,18,1.6,"tea"),rod(18,4,8,37,12,18,1.7,"wood"),
    oval(-30,-8,5,11,8,4,"moss"),oval(24,7,9,9,7,4,"tea"),oval(0,0,7,16,6,3,"ash")];
  const reedFrame=[rod(-14,-8,0,-14,-8,22,1.3,"wood"),rod(14,-8,0,14,-8,22,1.3,"wood"),rod(-14,8,0,-14,8,20,1.3,"wood"),rod(14,8,0,14,8,20,1.3,"wood"),
    rod(-16,-10,23,16,-10,23,1.1,"tea"),rod(-16,10,21,16,10,21,1.1,"tea"),rod(-14,-10,23,0,0,32,1,"wood"),rod(14,-10,23,0,0,32,1,"wood")];

  const colors={slab:"#b1a28d",vein:"#8f786a",quartz:"#c5b999",granite:"#77726a",weathered:"#9b8b74",lichen:"#7d8d58",miombo:"#506f48",canopy:"#66864d",grass:"#91a154",dambo:"#aab16a",ochre:"#ba6a45",trail:"#c69960",dust:"#ddb77b",shadow:"#405d49",bark:"#755845",ridge:"#675f56"};
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/88,v/73),fine=noise(u/14,v/19),wash=Math.sin(u/119+v/201);
    const combat=u>-118&&u<1118&&v>-278&&v<282;
    if(combat){
      // 地表に露出した平らな花崗岩。岩の節理には地衣類と草の切れ目を残す。
      const a=u-.65*v,b=v+.24*u;
      const slab=Math.min(Math.hypot((a-37)/312,(b+52)/178),Math.hypot((a-460)/207,(b-290)/142),
        Math.hypot((a-894)/286,(b-28)/154),Math.hypot((a-1080)/192,(b-490)/108))+.26*(n-.5)+.1*fine;
      const trail=Math.min(Math.abs(v-165*Math.sin(u/164)-.16*u-14*Math.cos(u/49))+(u>421?300:0),
        Math.abs(a-781-53*Math.sin(v/75))+(v>143?300:0));
      if(trail<14)return {z:0,material:fine<.31?"ochre":"trail"};
      if(slab<1.06){
        const split=Math.min(Math.abs(Math.sin(a/43+2*n)),Math.abs(Math.sin(b/29+n+fine*.13)));
        const face=slab+.16*n;
        return {z:0,material:face>1.08?"lichen":split<.093?"vein":split<.21?"quartz":fine>.79?"quartz":"slab"};
      }
      const growth=noise(u/126+11,v/137-7)+.13*Math.sin(u/83)+.08*Math.cos(v/61);
      return {z:0,material:growth>.69?"miombo":growth>.54?"lichen":fine>.65?"grass":"dambo"};
    }
    const far=Math.max(-v-312+45*Math.sin(u/57),v-466+51*Math.cos(u/113),u-1110+34*Math.sin(v/73),-u+126);
    const torA=Math.hypot((u-142)/1.1,(v+370)*1.34),torB=Math.hypot((u-1000)/1.2,(v+319)*1.18),torC=Math.hypot((u-100)/1.3,(v-511)*1.24),torD=Math.hypot((u-980)/1.2,(v-457)*1.25);
    const rock=Math.min(torA,torB,torC,torD);
    const damp=Math.abs(v-186*Math.sin((u-47)/174)-n*23);
    const foot=Math.abs(v-62*Math.sin((u-205)/153)-35*Math.cos(u/66));
    let z=0,material=fine>.76?"canopy":fine>.38?"grass":"dambo";
    if(rock<196){z=Math.floor((196-rock)/38)*10.5;material=rock<74?"granite":rock<126?"weathered":n>.57?"lichen":"ridge";}
    if(far>108){z=Math.max(z,Math.floor(Math.max(0,far-108+n*28)/52)*7);material=n>.61?"shadow":"miombo";}
    if(damp<32){material=damp<9?"dambo":fine>.56?"grass":"lichen";}
    if(foot<21){material=foot<7?"trail":"dust";}
    if(Math.abs(u-483-v*.24+30*Math.sin(v/77))<9&&v>272&&v<573)material="trail";
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,colors,walkableMaterials:new Set(["slab","vein","quartz","grass","dambo","trail","dust","ochre","lichen","miombo"]),sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,[.72,.84,.93,1,1.08,1.16,1.25]);}};
  const fort=paintedSlab(),fortScale=1.46;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:38,key:"malawi",place:"マラウイ",name:"チョンゴニの岩絵とミオンボ林の花崗岩丘",
    site:"デザ北西のチョンゴニ岩絵地域。花崗岩の丘、岩陰、ミオンボ林と草地の空き地",
    landmark:"赤い動物と幾何模様の岩絵をイメージした一枚岩、重なった花崗岩、赤土の小道、ミオンボの疎林と湿った草地",
    description:"チョンゴニの森では、丸い花崗岩の岩陰に古い絵が残る。赤土の小道は岩の間を抜け、ミオンボの木陰と草が明るく開けたダンボを交互にたどる。",
    sources:[
      ["UNESCO｜チョンゴニの127の岩絵地点と花崗岩の森林丘","https://whc.unesco.org/en/list/476/"],
      ["Malawi Tourism｜デザ近くの森とチョンゴニ岩絵地域","https://www.malawitourism.com/regions/central-malawi/chongoni-rock-art/"],
      ["UNESCO評価資料｜ミオンボ林、花崗岩と草地の空き地","https://whc.unesco.org/archive/advisory_body_evaluation/476rev.pdf#page=1"],
      ["OpenStreetMap｜チョンゴニ森林保護区","https://www.openstreetmap.org/#map=13/-14.171/34.283"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.shadow,art.camera.pitch);
      model("chongoni-panel",fort);
      const place=(label,parts,points)=>{model(label,parts);points.forEach(([u,v,s,a=0])=>scene.place(label,u,v,s,heading+a));};
      place("重なる花崗岩",graniteTor,[[-66,-381,1.63,22],[180,-457,1.48,48],[753,-455,1.67,32],[1055,-373,1.56,72],[1194,-91,1.51,109],[1012,503,1.65,166],[737,602,1.48,118],[-94,520,1.58,41]]);
      place("赤い岩絵の岩面",paintedRock,[[78,-405,1.55,91],[351,-372,1.42,82],[832,-388,1.58,105],[1095,392,1.54,151],[344,575,1.48,-79]]);
      place("ミオンボの木",miombo,[[-101,-333,1.46,0],[84,-514,1.34,24],[392,-517,1.46,57],[642,-522,1.32,11],[952,-503,1.55,49],[1201,-346,1.45,74],[1237,113,1.53,96],[1155,500,1.45,133],[885,639,1.55,163],[590,697,1.46,9],[126,676,1.5,26],[-114,410,1.48,53]]);
      place("林縁の木立",miomboGrove,[[-99,-256,1.24,18],[76,-305,1.34,61],[258,-315,1.2,26],[494,-329,1.39,48],[682,-330,1.23,87],[982,-295,1.41,112],[1111,-149,1.26,145],[1138,241,1.38,171],[1148,454,1.25,131],[847,419,1.41,104],[581,507,1.28,76],[402,499,1.42,47],[171,447,1.23,18],[-59,299,1.39,83]]);
      place("草地の束",grassClump,[[2,333,1.39,0],[94,404,1.24,31],[206,478,1.36,88],[315,620,1.41,112],[439,524,1.3,93],[569,618,1.37,79],[686,504,1.3,55],[816,570,1.38,20],[951,474,1.31,41],[1058,327,1.43,36],[1114,191,1.3,14],[916,-304,1.35,94],[445,-313,1.31,79],[226,-317,1.34,107]]);
      place("倒木と根",fallenTrunk,[[502,-401,1.24,93],[1139,263,1.2,151],[49,568,1.31,-78],[915,579,1.22,121]]);
      place("草の休み小屋",reedFrame,[[161,593,1.22,heading-79],[1048,559,1.3,heading+92]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,k){stamp(ctx,"chongoni-panel",x,y,k*fortScale);}};
    }
  },45));
})();
