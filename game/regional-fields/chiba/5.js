"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.58;
  const {box,oval,rod}=fieldShapes;

  // 観察センターの公園側の玄関を +y に置き、ガラスの観察面は干潟側へ向ける。
  function natureCenter(){
    // 干潟側の低い観察室と、公園側へ張り出す左右の石壁。
    const p=[
      box(0,-28,12,64,15,12,"slate"),box(0,-28,25,66,16,1,"deep"),
      box(-50,-6,16,15,24,16,"slate"),box(-38,0,18,4,21,18,"ash"),
      box(49,-9,15,12,20,15,"slate"),box(40,-2,16,4,18,16,"ash"),
      box(63,-17,10,5,13,10,"slate"),
      box(0,-44,14,58,1,6,"deep"),box(0,-45,7,60,1,1,"ash")
    ];
    for(const x of [-47,-23,0,23,47])p.push(box(x,-45,14,1,1,6,"steel"));
    for(const [y,z,d] of [[-23,8,7],[-3,8,5],[11,15,6],[-14,21,9],[4,27,6]]){
      p.push(box(-65,y,z,1,d,2,"ash"));
    }
    for(const [x,y,z,w] of [[-57,18,6,7],[-48,18,13,5],[-56,18,22,8],[49,11,8,5],[54,11,20,6]]){
      p.push(box(x,y,z,w,1,2,"ash"));
    }
    // 石壁の間に玄関ホールを引き込み、前庭に浅い段をつける。
    p.push(box(1,-4,2,35,16,2,"slate"),box(1,15,1,30,3,1,"ash"),
      box(1,-12,14,35,2,11,"ink"),box(1,-9,13,10,1,9,"deep"),
      box(1,-8,14,1,1,10,"steel"),box(1,-6,4,12,3,1,"ash"),
      box(1,-6,24,36,15,2,"wood"),box(1,-6,27,36,15,1,"deep"));
    for(const x of [-29,-20,-10,12,22,31])p.push(box(x,-9,14,1,1,10,"slate"));
    for(const x of [-24,26])p.push(box(x,5,13,1,1,11,"deep"));
    // 玄関の奥に三角形のトップライト。
    for(let i=0;i<10;i++)p.push(box(1,-20,28+i,14-i*1.3,10,.65,"steel"));
    for(const y of [-30,-20,-10]){
      p.push(rod(-13,y,28,1,y,38,1,"slate"),rod(1,y,38,15,y,28,1,"slate"));
    }
    return p;
  }
  function birdHide(){
    const p=[box(0,-4,5,24,12,5,"wood"),box(0,-4,17,23,11,12,"tea"),box(0,-4,29,27,15,2,"slate")];
    for(const x of [-15,0,15])p.push(box(x,9,21,5,1,3,"deep"));
    for(const x of [-19,19])p.push(box(x,-14,12,1.5,2,11,"wood"));
    return p;
  }
  function observationDeck(){
    const p=[box(0,0,3,29,14,3,"wood")];
    for(const x of [-27,27])for(const y of [-12,12])p.push(rod(x,y,0,x,y,18,1.7,"wood"));
    p.push(box(0,-13,15,29,1.5,2,"wood"),box(-27,0,15,1.5,13,2,"wood"),box(27,0,15,1.5,13,2,"wood"));
    p.push(box(-18,-5,12,5,2,4,"steel"),box(18,4,12,4,2,4,"sky"));
    return p;
  }
  function watersideSign(){
    return [rod(-11,0,0,-11,0,25,1.6,"wood"),rod(11,0,0,11,0,25,1.6,"wood"),
      box(0,0,20,15,2,9,"moss"),box(0,1,24,12,1,1,"iv"),box(0,1,18,9,1,1,"gold")];
  }
  function birdMonument(){
    return [box(0,0,3,17,13,3,"ash"),box(0,0,8,13,10,2,"iv"),
      rod(0,0,9,2,0,28,2,"steel"),oval(3,0,28,9,5,5,"iv"),
      rod(-3,0,28,-19,-5,34,2,"iv"),rod(7,0,28,21,6,37,2,"iv"),
      rod(10,0,29,19,0,25,.8,"gold"),oval(5,0,33,3,3,2,"sky")];
  }
  function reedIsland(){
    const p=[oval(0,0,3,22,14,3,"moss")];
    for(const [x,y,h] of [[-17,-5,27],[-9,7,20],[2,-7,31],[9,5,24],[17,-2,28]]){
      p.push(rod(x,y,0,x+2,y,h,.9,"lime"),rod(x+2,y,h,x+5,y,h+6,1.2,"tea"));
    }
    return p;
  }
  function reedFan(){
    const p=[oval(-9,0,2,16,11,2,"moss"),oval(12,5,3,14,9,3,"lime")];
    for(const [x,y,dx,h] of [[-23,-5,-6,24],[-16,6,-4,29],[-4,-3,3,34],[7,8,4,25],[19,3,7,31]]){
      p.push(rod(x,y,1,x+dx,y-2,h,1.2,"moss"),oval(x+dx,y-2,h,2,2,5,"tea"));
    }
    return p;
  }
  function shoreSedges(){
    return [oval(-15,-2,3,13,8,3,"moss"),oval(10,5,4,14,9,4,"lime"),
      rod(-19,-2,2,-27,-3,15,1.7,"lime"),rod(-8,6,3,-9,7,20,1.4,"moss"),
      rod(11,5,3,16,6,17,1.5,"moss"),rod(22,1,2,30,2,13,1.6,"lime")];
  }
  function pondRush(){
    return [oval(-12,1,2,12,9,2,"moss"),oval(10,-2,3,13,8,3,"lime"),
      rod(-18,-2,1,-21,-3,25,1,"moss"),oval(-21,-3,27,2,2,6,"wood"),
      rod(-5,4,1,-3,4,31,1.1,"lime"),oval(-3,4,33,2,2,6,"tea"),
      rod(14,-2,1,17,-3,23,1,"moss"),oval(17,-3,25,2,2,5,"wood")];
  }
  function poolBank(){
    return [oval(-20,1,3,15,12,3,"moss"),oval(10,-2,4,18,13,4,"lime"),
      oval(28,4,4,10,8,4,"moss"),rod(-20,0,1,-26,-3,15,1.5,"lime"),
      rod(5,-5,2,0,-8,21,1.5,"moss"),rod(23,4,3,30,6,18,1.3,"lime")];
  }
  function saltMarsh(){
    return [oval(-16,-3,4,15,10,4,"moss"),oval(9,5,5,18,12,5,"lime"),
      rod(-15,-4,3,-22,-7,17,1.1,"wood"),rod(12,5,3,18,7,19,1.1,"wood"),
      oval(-21,-7,18,7,5,4,"moss"),oval(18,7,20,8,5,4,"lime")];
  }
  function willow(){
    const p=[rod(0,0,0,0,0,36,3.2,"wood"),rod(0,0,29,-18,2,43,2,"wood"),
      rod(0,0,30,18,-3,45,1.9,"wood"),oval(-22,3,45,21,17,10,"moss"),
      oval(20,-3,47,21,17,11,"lime"),oval(0,1,55,25,18,9,"moss")];
    for(const [x,y,z] of [[-36,1,31],[-18,18,28],[25,-18,29],[37,5,31]])p.push(rod(x,y,44,x+2,y+1,z,1,"lime"));
    return p;
  }
  function grove(){
    return [rod(-18,0,0,-17,0,32,2.5,"wood"),rod(18,4,0,18,4,27,2.2,"wood"),
      oval(-27,-4,37,21,17,14,"lime"),oval(-6,6,44,20,17,11,"moss"),
      oval(20,4,32,18,16,13,"moss"),oval(33,-2,38,16,13,10,"lime")];
  }
  function shoreBench(){
    return [box(0,0,10,17,5,2,"wood"),box(0,-5,16,17,2,6,"wood"),
      box(-14,0,4,2,4,5,"steel"),box(14,0,4,2,4,5,"steel")];
  }
  function lowWall(){
    return [box(0,0,4,31,3,4,"ash"),box(0,0,9,32,4,1,"iv"),
      box(-29,0,7,3,5,7,"ash"),box(29,0,7,3,5,7,"ash")];
  }
  function waderGroup(){
    const p=[];
    for(const [x,y,h] of [[-17,-3,13],[2,4,18],[19,-2,14]]){
      p.push(rod(x-2,y,0,x-1,y,h*.7,.7,"red"),rod(x+2,y,0,x+1,y,h*.7,.7,"red"));
      p.push(oval(x,y,h,5,3,4,"iv"),rod(x+1,y,h+2,x+5,y+2,h+8,.7,"iv"));
    }
    return p;
  }
  function shoreBirds(){
    const p=[];
    for(const [x,y,h,turn] of [[-25,-6,16,-1],[-12,7,13,1],[7,-3,19,-1],[22,6,14,1]]){
      p.push(rod(x-2,y,0,x-1,y,h*.68,.7,"red"),rod(x+2,y,0,x+1,y,h*.68,.7,"red"));
      p.push(oval(x,y,h,5,3,4,"iv"),rod(x+turn,y,h+2,x+turn*6,y+2,h+6,.8,"iv"));
      p.push(rod(x+turn*6,y+2,h+6,x+turn*11,y+2,h+5,.5,"gold"));
    }
    return p;
  }

  function tidalGround(){
    const colors={lawn:"#87a16f",grove:"#668665",shortGrass:"#9bb184",clover:"#799b78",blossom:"#c6bca1",
      path:"#c5bca8",edge:"#a89f87",court:"#b2aa92",shell:"#d1c8b5",mud:"#8c8879",
      mudLine:"#797e72",shoalMud:"#a3a18b",eelGrass:"#718a73",salt:"#aaa98b",reed:"#80946c",
      lagoon:"#7aabb0",shallow:"#93babb",channel:"#6599a1",
      bank:"#849982",pond:"#729f9d",bridge:"#9d967c",shadow:"#687b71"};
    const walkableMaterials=new Set(["lawn","grove","shortGrass","clover","blossom","path","edge","court","shell","mud","mudLine","shoalMud","eelGrass","salt","reed","bank","bridge"]);
    const {noise}=createFieldTerrainGrid(),wet=new Set(["lagoon","shallow","channel","pond"]);
    function sample(u,v){
      const broad=noise(u/132,v/104),grain=noise(u/24,v/18);
      const shore=402+27*Math.sin((u-40)/125)+24*Math.sin((u+120)/61)+18*(broad-.5);
      const d=v-shore;
      let material=broad>.54?"lawn":"grove",z=0;
      if(v>235){
        if(d>105){
          material=grain>.72?"shallow":"lagoon";z=-10.5;
          const outerShoal=u>70&&u<588&&Math.abs(d-(160+24*Math.sin(u/92)))<26;
          const innerShoal=u>694&&u<1314&&Math.abs(d-(186-28*Math.sin(u/83)))<29;
          if(outerShoal||innerShoal){material=grain>.57?"shoalMud":"salt";z=-3.5;}
        }
        else if(d>38){
          material=grain>.55?"mud":grain<.23?"shell":"salt";
          z=d>77?-7:-3.5;
          if(Math.abs(Math.sin((u+v*.42)/19))<.17)material="mudLine";
          if(grain>.75&&d<100)material="eelGrass";
        }
        else if(d>0){material=grain>.4?"reed":"bank";}
        else material=grain>.54?"lawn":"bank";
        // 二本の潮筋は泥面を蛇行し、浅瀬まで切れずに続く。
        if(d>26&&d<239){
          const west=Math.abs(u-(390+23*Math.sin(d/42)));
          const east=Math.abs(u-(832-28*Math.sin(d/48+.8)));
          if(Math.min(west,east)<9){material="channel";z=-10.5;}
        }
        // 干潟を囲む園路とその外側の見晴らし帯。
        if(Math.abs(v-(shore-54))<13){material="path";z=0;}
        if(Math.abs(v-(shore-76))<4){material="edge";z=0;}
      }
      if(v< -250){
        const pond=Math.hypot((u-580)/260,(v+600)/180);
        if(pond<1){material=pond>.87?"bank":"pond";z=pond>.87?0:-7;}
        else if(pond<1.18){material=grain>.5?"reed":"bank";z=0;}
        else if(v< -410)material=broad>.63?"grove":"lawn";
        if(Math.abs(v+382-22*Math.sin(u/111))<13){material="path";z=0;}
      }
      if((material==="lawn"||material==="grove"||material==="bank")&&Math.abs(v)>115){
        const sprig=Math.sin(u*.27+v*.09)+Math.cos(v*.31-u*.07);
        if(sprig>1.56)material="blossom";
        else if(sprig>1.25)material="shortGrass";
        else if(sprig< -1.6)material="clover";
      }
      if(u>44&&u<250&&Math.hypot((u-135)/126,v/202)<1){material=grain>.67?"edge":"court";z=0;}
      if(u>56&&u<1000&&Math.abs(v)<51){material=grain>.7?"edge":"path";z=0;}
      // 入口から岸辺の周遊路へ分かれる小径。終点は海側の園路に接続する。
      const t=Math.max(0,Math.min(1,((u-552)*118+(v-52)*254)/(118*118+254*254)));
      if(t>0&&t<1&&Math.hypot(u-(552+118*t),v-(52+254*t))<12){material="path";z=0;}
      if(u>635&&u<661&&v< -55&&v> -382){material="path";z=0;}
      if(u>633&&u<663&&v< -382&&v> -423){material="path";z=0;}
      if(u>185&&u<325&&v< -260&&v> -334)material="court";
      if(u>750&&u<1030&&v< -284&&v> -345)material="court";
      // 戦闘の全レーンは観察センター前の芝地と舗装路でつなぐ。
      if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(material==="lagoon"||material==="pond")material="lawn";}
      return {z,material};
    }
    return {base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
      isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,25,[.76,.86,.94,1,1.07,1.15,1.24],wet,"shadow");}};
  }

  const terrain=tidalGround(),fort=natureCenter();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:5,key:"narashino",place:"習志野市",name:"谷津干潟と自然観察センター",
    site:"習志野市秋津・谷津干潟自然観察センターと干潟南側の園路",
    landmark:"干潟を望む横長の観察窓と公園側の玄関、潮の引いた泥質の岸と水鳥",
    description:"自然観察センターの広い窓から、干潟に集まる野鳥を見渡せる。公園の園路を歩くと、潮の引いた岸辺と淡水池をそれぞれ観察できる。",
    sources:[
      ["習志野市｜谷津干潟公園、木道と自然観察センター","https://www.city.narashino.lg.jp/soshiki/28005.html"],
      ["谷津干潟自然観察センター｜施設と淡水池、園路","https://www.seibu-la.co.jp/yatsuhigata/facility.html"],
      ["谷津干潟自然観察センター｜公園の園路と観察地点の案内図","https://www.seibu-la.co.jp/yatsuhigata/files/pamphlet_v2.pdf#page=3"],
      ["千葉県｜シギ・チドリ類の渡りと南岸の観察センター","https://www.pref.chiba.lg.jp/kansei/sanbanze/shisetsu/yatsu.html"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const fortVolume=renderer.sculpt(fort.join(";"),1,1,{radius:76,height:64});
      const fortCanvas=document.createElement("canvas");
      renderer.drawStack(fortCanvas,fortVolume,heading);
      model("chiba-narashino-hide",birdHide());
      model("chiba-narashino-deck",observationDeck());model("chiba-narashino-sign",watersideSign());
      model("chiba-narashino-monument",birdMonument());
      model("chiba-narashino-reeds",reedIsland());model("chiba-narashino-marsh",saltMarsh());
      model("chiba-narashino-reed-fan",reedFan());model("chiba-narashino-sedge",shoreSedges());
      model("chiba-narashino-pond-rush",pondRush());model("chiba-narashino-pool-bank",poolBank());
      model("chiba-narashino-willow",willow());model("chiba-narashino-grove",grove());
      model("chiba-narashino-bench",shoreBench());model("chiba-narashino-wall",lowWall());
      model("chiba-narashino-waders",waderGroup());model("chiba-narashino-birds",shoreBirds());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-narashino-"+name,u,v,size,angle);
      // 干潟側には園路・観察台・泥浜の順を保ち、建物は公園の奥に置く。
      put("hide",315,-302,1.08,heading+90);put("hide",935,-300,1.04,heading-90);
      put("deck",252,304,1.03,heading-90);put("deck",862,262,1.03,heading-90);
      put("sign",526,-310,.91,heading);put("sign",1050,313,.83,heading);
      put("monument",139,293,.96,heading);
      put("bench",410,267,.94,heading+90);put("bench",728,271,.88,heading+90);
      put("wall",-68,303,.92,heading+90);put("wall",1111,290,.93,heading+90);
      put("willow",93,-484,.96);put("willow",1022,-482,1.02);
      put("grove",-133,-477,.98);put("grove",186,-535,1.04);
      put("grove",272,-556,.91);put("grove",895,-559,1.03);put("grove",1200,-442,1.06);
      put("willow",323,-460,.91);
      put("marsh",-175,220,.85);put("marsh",66,287,.9);
      put("marsh",618,350,.87);put("marsh",1210,275,.96);
      put("reeds",45,473,.82);put("reeds",350,480,.82);
      put("reeds",698,481,.87);put("reeds",1004,450,.8);
      put("pond-rush",426,-450,.83);put("pool-bank",300,-470,.81);
      put("pond-rush",732,-436,.86);put("pool-bank",834,-515,.78);
      put("reed-fan",125,435,.91);put("reed-fan",475,437,.93);
      put("reed-fan",825,450,.88);put("reed-fan",1123,452,.9);
      put("sedge",245,427,.82);put("sedge",574,410,.9);
      put("sedge",914,433,.88);put("sedge",1211,422,.84);
      put("waders",186,470,.98);put("waders",549,430,.96);put("waders",1208,475,.95);
      put("birds",310,446,1.05);put("birds",757,444,1.08);put("birds",1070,466,.99);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),width=view.width,dot=fieldSeaPixel(view,mask);
          ctx.save();ctx.fillStyle="#d3e9db";
          for(let y=0;y<view.height;y++)for(let x=0;x<width;x++){
            if(!mask[y*width+x])continue;
            const ripple=(x*.42+y*.19-time*19+4*Math.sin(y*.09))%97;
            if(ripple<0? ripple+97<3 : ripple<3){ctx.globalAlpha=.34;dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale;
          ctx.drawImage(fortCanvas,x-fortVolume.frameHalf*size,y-fortVolume.floor*size,
            fortCanvas.width*size,fortCanvas.height*size);
        }};
    }
  },16*fortScale+7));
})();
