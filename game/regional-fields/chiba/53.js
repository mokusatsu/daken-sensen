"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.3;

  function legendaryCave(){
    // 一枚岩の横長の壁に、遊歩道へ向けて岩屋の口を開ける。
    const p=[oval(0,-17,4,59,27,5,"charcoal"),
      oval(-32,-17,17,31,23,19,"charcoal"),oval(25,-18,16,35,23,18,"charcoal"),
      oval(-8,-24,23,39,19,17,"charcoal"),oval(-47,-23,26,15,17,12,"charcoal"),
      oval(47,-25,23,15,16,12,"charcoal"),
      oval(-32,-27,34,26,14,7,"charcoal"),oval(20,-29,32,32,13,6,"charcoal")];
    p.push(oval(-47,4,21,15,5,7,"umber"),oval(39,3,23,18,5,7,"umber"),
      oval(50,5,10,13,7,6,"charcoal"),oval(-48,6,8,16,6,6,"charcoal"));
    for(const [x,y,z,ex,ey,ez,r,m] of [
      [-58,5,21,-43,8,18,1.6,"slate"],[-48,7,11,-32,9,13,1.2,"slate"],
      [20,6,29,39,8,26,1.6,"slate"],[39,8,15,56,5,13,1.3,"slate"],
      [-36,8,25,-29,11,18,1.6,"ink"],[44,7,29,35,10,18,1.3,"ink"]
    ])p.push(rod(x,y,z,ex,ey,ez,r,m));
    p.push(oval(-49,-27,37,10,8,2,"moss"),oval(35,-29,35,11,6,2,"moss"));
    // 張り出す岩縁の下に、奥が黒く沈む洞穴を作る。
    p.push(oval(-11,9,18,22,4,19,"umber"),oval(-11,12,18,18,2,16,"ink"),
      box(-11,12,8,17,2,7,"ink"),oval(-11,6,36,24,10,6,"charcoal"),
      oval(-34,8,17,10,8,17,"charcoal"),oval(12,7,18,11,8,16,"charcoal"));
    // 暗い洞内には蛸を描いた板絵馬を置き、外側に白い保護柵を立てる。
    p.push(box(-11,16,16,12,1,9,"umber"),box(-11,18,16,10,1,7,"tan"),
      oval(-11,20,18,4,1,4,"red"));
    for(const [x,z,ex,ez] of [[-15,17,-20,12],[-8,17,-3,12],[-15,14,-19,15],[-7,14,-3,15]]){
      p.push(rod(x,21,z,ex,21,ez,1.2,"red"));
    }
    for(const x of [-33,11])p.push(rod(x,28,2,x,28,28,1.3,"iv"));
    p.push(rod(-33,28,28,-11,28,37,1.5,"iv"),rod(-11,28,37,11,28,28,1.5,"iv"),
      rod(-33,28,28,11,28,28,1.1,"iv"),rod(-33,28,6,11,28,6,1,"iv"));
    return p;
  }
  function octagonalLight(){
    const p=[oval(0,0,2,21,20,3,"ash")];
    for(let z=7;z<70;z+=7){
      const r=17-(z-7)*.075;
      p.push(oval(0,0,z,r,r,4,"iv"));
    }
    p.push(oval(0,0,70,17,17,3,"charcoal"),oval(0,0,75,13,13,5,"glass"));
    for(const [x,y] of [[-12,0],[12,0],[0,-12],[0,12]])p.push(box(x,y,76,2,2,7,"charcoal"));
    p.push(oval(0,0,85,19,19,3,"charcoal"),oval(0,0,90,12,12,3,"ash"));
    p.push(rod(0,0,93,0,0,100,1.4,"charcoal"));
    for(const z of [20,34,49])p.push(box(0,17-(z-7)*.075,z,4,1,6,"deep"));
    p.push(box(0,18,11,6,2,10,"deep"),box(0,21,4,10,4,2,"ash"));
    return p;
  }
  function loversBench(){
    const p=[oval(0,0,4,31,23,5,"charcoal"),oval(-14,-5,10,19,17,8,"slate"),
      oval(15,4,12,19,15,9,"ash"),oval(0,1,18,22,15,5,"slate")];
    p.push(box(0,0,23,21,4,2,"iv"),box(0,-4,31,21,2,7,"iv"));
    for(const x of [-18,18])p.push(rod(x,0,20,x,0,32,2,"iv"));
    p.push(box(0,-6,35,22,2,2,"iv"),box(0,2,19,24,8,2,"charcoal"));
    return p;
  }
  function itukushima(){
    const p=[box(0,0,4,27,19,4,"ash"),box(0,-4,20,23,16,14,"umber"),
      box(0,-4,35,28,20,3,"charcoal")];
    for(let z=39;z<=50;z+=3)p.push(box(0,-4,z,27-(z-39)*1.2,19-(z-39)*.75,2,"charcoal"));
    p.push(box(0,16,12,8,2,9,"deep"),box(0,20,3,14,7,3,"ash"));
    for(const x of [-21,21])p.push(rod(x,17,5,x,17,29,1.7,"red"));
    p.push(box(0,19,29,25,3,2,"umber"),rod(0,20,28,0,20,21,1,"gold"));
    for(const x of [-24,24])p.push(box(x,-7,20,1,8,9,"umber"));
    return p;
  }
  function southernMarker(){
    return [oval(0,0,3,21,16,4,"slate"),box(0,0,14,12,7,11,"ash"),
      box(0,0,33,9,6,14,"iv"),box(0,7,33,6,1,10,"charcoal"),box(0,7,22,7,1,2,"charcoal"),
      oval(-14,8,5,7,4,3,"moss")];
  }
  function stoneSteps(){
    return [box(0,0,1,24,14,1,"ash"),box(0,11,3,23,8,2,"ash"),box(0,21,5,21,7,2,"ash"),
      box(0,29,7,19,6,2,"ash"),box(-21,13,3,3,21,3,"slate"),box(21,13,3,3,21,3,"slate")];
  }
  function basaltStack(){
    return [oval(0,0,3,26,19,4,"charcoal"),oval(-11,-5,10,16,15,9,"slate"),
      oval(13,6,12,15,11,10,"ash"),oval(0,-3,17,12,9,8,"charcoal"),
      oval(19,-12,5,7,8,4,"moss")];
  }
  function fissureRock(){
    return [oval(0,0,4,27,18,5,"slate"),oval(-15,6,15,13,12,10,"charcoal"),
      oval(13,-6,18,15,14,13,"ash"),rod(-21,-3,8,4,4,16,1.2,"deep"),
      rod(2,4,16,19,1,10,1.2,"deep")];
  }
  function surfShelf(){
    return [oval(0,0,2,30,13,3,"ash"),oval(-15,0,7,17,10,5,"slate"),
      oval(13,1,9,16,11,7,"charcoal"),oval(0,-8,5,12,6,4,"tan")];
  }
  function coastPlant(){
    return [oval(0,0,2,20,12,3,"moss"),oval(-10,1,13,12,10,8,"moss"),
      oval(9,-4,15,13,11,8,"lime"),oval(1,10,8,11,5,4,"moss"),
      oval(-17,-5,10,6,5,3,"lime")];
  }
  function wildFlower(){
    return [oval(0,0,2,20,15,3,"moss"),oval(-13,-3,13,7,7,5,"pink"),
      oval(3,-5,17,8,7,5,"gold"),oval(15,6,12,7,6,5,"iv"),
      oval(-6,10,9,8,5,3,"lime")];
  }
  function windBentBush(){
    return [oval(0,0,2,22,14,3,"moss"),rod(5,2,3,-9,-3,23,3,"umber"),
      oval(-15,-6,23,14,9,8,"moss"),oval(-29,-8,20,12,7,5,"lime"),
      oval(8,5,14,12,10,7,"moss"),oval(-11,1,29,7,5,3,"lime")];
  }
  function saltGrass(){
    const p=[oval(0,0,2,20,13,3,"moss"),oval(-7,4,6,13,7,4,"lime")];
    for(const [x,y,tx,ty,h] of [[-12,2,-16,-6,21],[-5,-4,0,-12,27],[4,3,11,-5,19],[13,1,17,-8,24]]){
      p.push(rod(x,y,4,tx,ty,h,1.6,"lime"));
    }
    p.push(oval(-3,-11,26,3,3,2,"tan"),oval(17,-8,23,3,3,2,"tan"));
    return p;
  }
  function seaThrift(){
    return [oval(-8,2,2,17,11,3,"moss"),oval(13,-3,3,13,10,3,"lime"),
      rod(-14,-3,3,-17,-5,15,1,"moss"),oval(-17,-5,16,6,6,4,"pink"),
      rod(4,4,3,8,0,20,1,"moss"),oval(8,0,21,7,7,5,"iv"),
      rod(17,-6,3,19,-8,13,1,"moss"),oval(19,-8,14,5,5,3,"pink")];
  }
  function coastalSign(){
    return [rod(-14,0,0,-14,0,29,1.6,"umber"),rod(14,0,0,14,0,29,1.6,"umber"),
      box(0,0,25,18,2,9,"umber"),box(0,2,26,14,1,5,"iv"),
      box(0,2,21,10,1,2,"sea")];
  }
  const colors={turf:"#849a72",sage:"#728b68",rock:"#828b84",basalt:"#606f70",ledge:"#989d91",
    fissure:"#5b686a",path:"#baad93",flagstone:"#b9b7a5",plaza:"#c7bba6",sand:"#b5ac8e",
    shore:"#8ca3a0",shoal:"#7c9d9c",reef:"#657e7f",water:"#408195",deepSea:"#35778f",foam:"#aecfd0",spray:"#d5e6d7",
    pool:"#61959b",flower:"#d4b49a",scrub:"#758a6f"};
  const wet=new Set(["water","deepSea","foam","spray","pool"]),walkableMaterials=new Set(Object.keys(colors).filter(k=>!wet.has(k)));
  const {noise}=createFieldTerrainGrid();
  function distance(u,v,x0,y0,x1,y1){
    const t=Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(v-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));
    return Math.hypot(u-(x0+(x1-x0)*t),v-(y0+(y1-y0)*t));
  }
  function sample(u,v){
    const n=noise(u/93,v/91),grain=noise(u/18,v/17),lobe=94*Math.exp(-(((u-550)/320)**2));
    const shore=371+lobe+17*Math.sin(u/83)+11*Math.sin(u/36),d=v-shore;
    let z=0,material=n>.5?"turf":"sage";
    if(v< -278){z=3.5*Math.min(6,Math.floor((-v-278)/56));material=n>.54?"scrub":"sage";}
    if(v>177){material=n>.52?"turf":"scrub";}
    if(d>0){
      z=-17.5;material=grain>.72?"foam":d<60?"water":"deepSea";
      if(d<28)material=grain>.48?"spray":"foam";
      const breaker=Math.sin(d/34+u/72)+.22*Math.sin(u/19+d/37);
      if(d>25&&d<210&&breaker>.86)material="foam";
      // 鬼ヶ瀬へ続く浅い岩棚を点在させる。
      if(d>42&&d<138&&((u-40)/87)**2+((d-80)/39)**2<1.15){material="reef";z=-7;}
      if(d>36&&d<126&&((u-1090)/106)**2+((d-65)/42)**2<1.18){material="shoal";z=-7;}
    }
    else if(d> -34){material=grain>.45?"shore":"ledge";z=-3.5;}
    else if(d> -126){
      z=3.5*Math.min(4,Math.floor((-d-34)/24));
      material=grain>.53?"rock":"basalt";
      if(grain>.82)material="fissure";
      const pool1=((u-318)/70)**2+((d+78)/22)**2;
      const pool2=((u-809)/61)**2+((d+69)/18)**2;
      if(pool1<1||pool2<1){material="pool";z=-7;}
    }
    else if(v>220){material=n>.55?"turf":"ledge";z=3.5;}
    if(((u-313)/93)**2+((v+345)/60)**2<1){material="plaza";z=3.5;}
    if(((u-794)/89)**2+((v+345)/67)**2<1){material="plaza";z=3.5;}
    // 風を受ける草と小石は群落に寄せ、開けた芝地の地表にも変化をつける。
    for(const [x,y,rx,ry] of [[136,-205,84,54],[512,-227,108,48],[1018,-230,95,53],
      [357,156,90,50],[668,199,105,43],[1045,165,79,44]]){
      const edge=((u-x)/rx)**2+((v-y)/ry)**2;
      if(edge<1+.14*Math.sin(u/27+v/35)&&!wet.has(material)&&material!=="plaza"){
        material=grain>.68?"flower":n>.45?"scrub":"sage";
      }
    }
    // 岩の間の巡り道は主路から岩屋、灯台、最南端のベンチまでつながる。
    for(const [[x0,y0],[x1,y1],w] of [
      [[110,-60],[935,-64],22],[[312,-51],[313,-290],13],[[763,-48],[793,-277],13],
      [[445,51],[452,236],11],[[452,236],[604,311],10],[[604,311],[815,329],10],
      [[946,44],[977,293],12],[[815,329],[973,296],10],[[222,-40],[244,277],11]
    ])if(distance(u,v,x0,y0,x1,y1)<w){material=v>190?"flagstone":"path";z=0;}
    if(Math.abs(v-(shore-135))<12&&v>170&&u>95&&u<1160){material="flagstone";z=0;}
    const mainAxis=3*Math.sin(u/136)+2*Math.sin(u/52);
    if(Math.abs(v-mainAxis)<29){
      material=Math.abs(v-mainAxis)<21?"flagstone":"path";z=0;
    }
    for(const [x,y,rx,ry] of [[142,230,78,42],[645,-259,115,67],[978,190,91,55]]){
      if(((u-x)/rx)**2+((v-y)/ry)**2<1&&material==="turf")material=grain>.55?"flower":"sage";
    }
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(wet.has(material))material="turf";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.turf,floorColor:colors.turf,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24],wet,"shore");}};
  const fort=legendaryCave();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:53,key:"minamiboso",place:"南房総市",name:"野島埼の岩屋と最南端の岩礁",
    site:"南房総市白浜町・野島崎公園、野島埼灯台から房総半島最南端の岩場へ続く園路",
    landmark:"大蛸の絵馬が祀られる岩屋、白い野島埼灯台、岩の上の最南端ベンチと岩礁",
    description:"野島崎公園の園路を歩くと、伝説の岩屋や白い灯台に出会う。岬の先の岩場にはベンチがあり、房総半島最南端の海を見渡せる。",
    sources:[
      ["南房総市｜白浜の岩礁と野島埼灯台","https://www.city.minamiboso.chiba.jp/0000001544.html"],
      ["千葉県｜野島埼灯台、岩礁、朝夕を望む岩上ベンチ","https://www.pref.chiba.lg.jp/kc-awa/event/sizenyoku.html"],
      ["千葉県立中央博物館｜頼朝の岩屋と海神の大蛸","https://www.chiba-muse.or.jp/natural/special/yama/news/2025/20250605_2.htm"],
      ["千葉海上保安部｜野島埼灯台の八角形と岩礁","https://www.kaiho.mlit.go.jp/03kanku/chiba/toudai/100_todai.html"],
      ["南房総市観光協会｜野島崎園地のベンチと海に突き出た岬","https://www.mboso-etoko.jp/feature/stargazing/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:64,height:64}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-minamiboso-light",octagonalLight());model("chiba-minamiboso-bench",loversBench());
      model("chiba-minamiboso-shrine",itukushima());model("chiba-minamiboso-marker",southernMarker());
      model("chiba-minamiboso-steps",stoneSteps());model("chiba-minamiboso-basalt",basaltStack());
      model("chiba-minamiboso-fissure",fissureRock());model("chiba-minamiboso-shelf",surfShelf());
      model("chiba-minamiboso-plant",coastPlant());model("chiba-minamiboso-flower",wildFlower());
      model("chiba-minamiboso-bush",windBentBush());model("chiba-minamiboso-grass",saltGrass());
      model("chiba-minamiboso-thrift",seaThrift());
      model("chiba-minamiboso-sign",coastalSign());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-minamiboso-"+name,u,v,size,angle);
      put("shrine",313,-345,.95,heading+90);put("light",794,-345,.74,heading+90);
      put("steps",794,-313,.78,heading+90);put("sign",270,-270,.77);
      put("bench",974,315,.94,heading-90);put("marker",774,316,.85,heading-90);
      put("basalt",151,317,.86);put("fissure",430,345,.91);put("shelf",579,388,.84);
      put("fissure",1101,356,.82);
      put("plant",208,294,.86);put("flower",639,-262,.82);put("plant",1021,207,.83);
      put("flower",59,-348,.79);put("plant",566,-333,.75);put("flower",1153,-233,.72);
      put("bush",453,-244,.88);put("grass",345,303,.83);put("thrift",702,310,.89);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#d7e8df";ctx.globalAlpha=.4;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const r=(x*.46+y*.29-time*20+4*Math.sin(x*.08))%83;
            if(r>=0&&r<2.6)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){const s=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*s,y-volume.floor*s,canvas.width*s,canvas.height*s);}
      };
    }
  },20*fortScale+57));
})();
