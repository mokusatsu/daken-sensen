"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box:b,oval:e,rod:r,taper:t}=fieldShapes;

  // タジュラの白いモスク。入口を+Y側に向け、低い祈祷室と細い塔を一つの輪郭で読む。
  function whiteMosque(){
    const parts=[
      e(0,0,3,33,27,3,"slate"),b(0,-5,10,31,25,7,"ash"),b(0,-5,17,29,23,10,"iv"),b(0,18,12,25,2,11,"iv"),
      b(0,21,10,8,1,8,"deep"),e(0,22,18,8,1,7,"deep"),b(0,22,5,15,4,2,"tan"),
      t(0,-5,28,14,25,3,1,"iv"),e(0,-4,41,10,9,7,"sea"),t(0,-4,47,10,10,1,1,"foam"),
      b(-24,-8,10,7,8,10,"iv"),b(24,-8,10,7,8,10,"iv"),b(-24,15,17,5,1,8,"ash"),b(24,15,17,5,1,8,"ash"),
      b(21,-17,18,6,6,23,"ash"),b(21,-17,25,5,5,16,"iv"),b(21,-17,41,7,7,2,"sea"),t(21,-17,43,13,7,1,1,"foam"),r(21,-17,56,21,-17,63,1,"gold")
    ];
    for(const x of [-20,-10,10,20])parts.push(b(x,18,13,3,1,9,"sea"),b(x,20,21,4,2,1,"iv"));
    for(const x of [-27,27])parts.push(b(x,1,18,2,3,15,"iv"),b(x,1,34,3,4,2,"sea"));
    return parts;
  }

  // 塩を積んだ木ぞり、浅い籠、黒い玄武岩を別々にして湖岸の作業場を作る。
  const saltSled=[b(0,0,3,27,12,3,"wood"),b(0,0,8,22,10,3,"tan"),
    e(-7,0,12,9,7,6,"iv"),e(5,2,14,10,8,8,"foam"),e(12,-3,11,7,6,5,"iv"),
    r(-24,-7,2,23,-7,2,1,"wood"),r(-24,7,2,23,7,2,1,"wood")];
  const basket=[e(0,0,3,16,12,3,"wood"),e(0,0,8,13,10,4,"tan"),e(0,0,13,10,8,4,"iv"),r(-11,0,8,-18,0,17,1.2,"wood"),r(11,0,8,18,0,17,1.2,"wood")];
  const saltHeap=[e(-10,1,3,20,16,3,"iv"),e(10,-2,4,18,14,4,"foam"),e(0,4,9,24,18,7,"iv"),e(-4,2,15,15,12,5,"foam"),e(7,-5,16,11,9,5,"iv")];
  const basalt=[e(-10,0,5,16,11,5,"ink"),e(7,2,8,18,13,8,"slate"),e(15,-5,5,10,8,4,"ash"),r(-15,1,7,-26,5,19,1.8,"ink")];
  const awning=[r(-16,-8,0,-16,-8,20,1.2,"wood"),r(16,-8,0,16,-8,20,1.2,"wood"),r(-16,-8,19,16,-8,19,1,"wood"),
    b(0,-8,16,29,3,4,"tan"),b(0,-7,20,32,5,1,"iv"),b(0,7,4,20,2,5,"deep"),e(-7,4,6,5,5,4,"foam"),e(7,4,6,5,5,4,"iv")];
  const marker=[b(0,0,3,7,7,3,"ash"),b(0,0,13,4,4,12,"wood"),e(0,0,25,7,7,4,"red"),r(-6,0,23,6,0,23,1,"iv")];
  const scrub=[r(0,0,0,1,0,18,2,"wood"),r(0,0,9,-11,2,19,1.5,"wood"),r(0,0,11,12,-4,21,1.4,"wood"),
    e(-10,2,20,15,12,8,"moss"),e(11,-3,22,15,12,9,"moss"),e(0,2,27,16,13,8,"lime")];

  const colors={
    salt:"#e8e0ce",foam:"#f6f2df",iv:"#ddd4c5",crust:"#c0aa90",gypsum:"#d6c6b1",track:"#bb8a61",sand:"#d5b17e",
    lava:"#574946",ink:"#403d40",slate:"#63605f",ash:"#958d82",wood:"#7d5740",tan:"#c79b68",sage:"#778d67",olive:"#657b5b",sea:"#799fa0",deep:"#403e43",red:"#c46e51",gold:"#e0bb66"
  };
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const broad=noise(u/157,v/121),grain=noise(u/31,v/37);
    const shoreline=18+47*Math.sin((u-150)/181)+18*Math.sin(u/61);
    const half=132+76*Math.sin(Math.max(0,Math.min(1,(u+84)/1110))*Math.PI)+21*Math.sin((u-231)/147);
    const bank=Math.abs(v-shoreline)-half;
    const caravan=Math.abs(v-(shoreline+half+34)-26*Math.sin((u-87)/132));

    let z=0,material="sand";
    if(bank<0){
      // 乾いた塩殻が盛り上がる境界と、そのすぐ内側の細い亀裂。
      const x=u/73+.08*grain,y=v/71+.11*broad;
      let near=Infinity,next=Infinity;
      for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++){
        for(let j=Math.floor(y)-1;j<=Math.floor(y)+1;j++){
          const dx=x-i-.16-.68*noise(13*i,19*j),dy=y-j-.16-.68*noise(j*7+4,i*23-2);
          const d=dx*dx+dy*dy;
          if(d<near){next=near;near=d;}else if(d<next)next=d;
        }
      }
      const seam=next-near;
      material=seam<.055?"crust":seam<.18?"foam":broad+.32*grain>.85?"gypsum":grain>.63?"iv":"salt";
      if(Math.abs(v-shoreline)>half-21)material="sand";
    } else {
      const shelf=Math.max(0,bank);
      z=Math.floor(Math.min(4,shelf/54))*7;
      material=shelf<22?"sand":shelf<69?"ash":broad>.57?"lava":"slate";
      const fissure=Math.abs(v-(shoreline-half-81)-41*Math.sin((u-56)/118));
      if(v<shoreline-half-25&&fissure<12){material="ink";z=Math.max(7,z);}
      if(v>shoreline+half+32&&grain>.74&&shelf>44)material="slate";
    }
    if(caravan<20&&u>-45&&u<1120&&v>shoreline+half-8){material=caravan<7?"track":"sand";z=0;}
    if(Math.abs(v)<213){z=0;}
    return {z,material};
  }
  const terrain={base:"land",color:colors.salt,floorColor:colors.salt,colors,walkableMaterials:new Set(Object.keys(colors)),sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,397,18,[.72,.84,.94,1,1.05,1.13,1.22]);}};

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:34,key:"djibouti",place:"ジブチ",
    name:"アッサル湖の塩原とタジュラの白モスク",
    site:"アッサル湖の塩原、黒い溶岩と石膏の岸に、タジュラの白い町を象徴するモスクを組み合わせた風景",
    landmark:"白い祈祷室と青い小ドームのモスク、白い塩の丘、黒い玄武岩、荷を積む木ぞり",
    description:"海面より低いアッサル湖の岸には、白い塩と石膏が薄い地層をつくる。黒い溶岩の割れ目を越え、採った塩を木ぞりと籠に積み込む道が続く。",
    sources:[
      ["ジブチ大使館｜アッサル湖の塩、石膏、火山と黒い溶岩","https://www.djiboutiembassykuwait.net/en/p/index/37"],
      ["ジブチ国立観光局｜アッサル湖、古い火山と塩の道","https://guide.visitdjibouti.dj/explorer-ce-quil-faut-voir/explorer/"],
      ["OpenStreetMap｜アッサル湖","https://www.openstreetmap.org/#map=11/11.665/42.412"]
    ],
    terrain,fort:whiteMosque(),fortScale:1.52,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.salt,art.camera.pitch);
      model("white-mosque",whiteMosque());
      const put=(name,parts,spots)=>{model(name,parts);for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);};
      put("塩の木ぞり",saltSled,[[143,-307,1.34,91],[307,-384,1.21,83],[826,-361,1.31,102],[1020,-278,1.16,92],[110,411,1.2,-80],[725,472,1.29,-99]]);
      put("運搬籠",basket,[[243,-324,1.16,95],[390,-387,1.18,73],[930,-310,1.14,105],[210,466,1.2,-73],[518,514,1.16,-100],[898,482,1.19,-82]]);
      put("塩の丘",saltHeap,[[9,-298,1.47,21],[511,-418,1.64,73],[687,-371,1.33,19],[1140,-191,1.57,96],[16,419,1.42,-48],[358,597,1.64,11],[629,565,1.5,-87],[1041,444,1.61,71]]);
      put("玄武岩",basalt,[[-50,-423,1.45,40],[190,-493,1.24,90],[735,-516,1.51,34],[1097,-442,1.33,70],[1190,-15,1.48,108],[-43,262,1.45,-55],[130,569,1.3,-70],[830,635,1.46,-112],[1194,400,1.42,68]]);
      put("塩の荷場",awning,[[508,-355,1.37,94],[694,-304,1.28,91],[292,477,1.29,-88],[972,386,1.34,-95]]);
      put("道しるべ",marker,[[75,-246,1.17,95],[417,-261,1.1,91],[864,-239,1.16,89],[1122,187,1.13,165],[152,370,1.1,-84],[478,426,1.15,-92]]);
      put("乾いた低木",scrub,[[-12,-216,1.25,38],[170,-437,1.33,77],[357,-487,1.17,8],[635,-503,1.26,55],[949,-458,1.36,78],[1163,-317,1.29,136],[1186,97,1.22,158],[1105,319,1.31,104],[942,594,1.29,-83],[640,683,1.36,-42],[246,644,1.22,-61],[13,520,1.3,-12],[-81,223,1.18,37]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"white-mosque",x,y,scale*1.52);}};
    }
  },56));
})();
