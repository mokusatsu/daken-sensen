"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.78;
  const {box,oval,rod,taper}=fieldShapes;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const smooth=(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};

  // 城門の敷居を y=0 に合わせる。両脇の稜堡は中央をふさがず、海側の白壁と黒い玄武岩を分ける。
  function saoFilipeFort(){
    const p=[],b=(x0,x1,y0,y1,z0,z1,m)=>p.push(box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2,m));
    // 稜堡の先端から喉部に向けて、平面が折れる白い胸壁を積む。
    for(let d=0;d<39;d++){
      const outer=d<17?25+d*.96:42-(d-17)*.88;
      const inner=d<24?10+d*.27:16-(d-24)*.19;
      for(const sign of [-1,1]){
        const x=sign*(outer+inner)/2;
        p.push(box(x,-4-d,9,(outer-inner)/2,.65,9,"slate"),
          box(x,-4-d,19,(outer-inner)/2,.65,2,"tan"),
          box(sign*(outer-2),-4-d,24,2,.66,4,"iv"));
      }
    }
    b(-24,24,-42,-38,0,27,"iv");b(-16,16,-37,-19,0,3,"tea");
    b(-12,12,-24,-22,0,18,"wood");
    b(-15,-8,-9,-2,0,24,"iv");b(8,15,-9,-2,0,24,"iv");
    for(let z=15;z<=24;z++){
      const r=Math.sqrt(81-(z-15)**2);
      b(-13,-r,-9,-2,z,z+1,"tan");b(r,13,-9,-2,z,z+1,"tan");
    }
    b(-16,16,-9,-2,25,29,"iv");
    p.push(rod(-20,-35,20,-20,-35,53,1,"wood"),box(-12,-35,49,8,1,4,"sky"),
      box(-12,-35,48,8,1,1,"iv"),box(25,-21,23,4,6,3,"wood"),
      rod(21,-25,28,39,-10,31,2,"deep"),rod(-22,-25,28,-39,-10,31,2,"deep"),
      oval(-24,-40,28,5,5,5,"iv"),taper(-24,-40,31,7,6,1,0,"slate"));
    return p;
  }
  const saltStore=[
    box(0,-2,9,27,13,9,"slate"),box(0,9,13,26,4,6,"tan"),box(0,0,19,30,16,2,"tea"),
    box(-12,13,7,8,1,7,"deep"),box(12,13,7,8,1,7,"deep"),box(0,-3,23,29,9,2,"clay"),
    box(0,-4,26,29,4,1,"tea"),oval(12,18,3,6,4,4,"iv"),oval(21,16,3,5,4,4,"ash")];
  const sobrado=[
    box(-6,0,15,17,17,15,"iv"),box(14,-5,8,10,12,8,"tea"),box(14,-4,17,11,13,1,"tan"),
    box(-6,0,31,19,19,2,"slate"),box(-6,0,35,16,13,2,"tea"),box(-6,0,39,13,6,2,"clay"),
    box(-6,19,14,18,4,1,"wood"),box(-7,18,6,5,1,6,"wood"),
    ...[-17,-6,5].flatMap(x=>[box(x,18,22,3,1,4,"sky"),box(x,22,17,1,1,3,"wood")])];
  const fieldKitchen=[
    box(-7,-3,8,13,13,8,"tan"),box(-6,0,18,17,18,2,"tea"),box(-6,0,22,15,10,2,"tan"),
    box(-5,0,25,12,4,1,"tea"),box(-11,11,6,4,1,6,"wood"),oval(15,-7,6,8,9,6,"slate"),
    box(12,11,3,9,4,3,"wood"),rod(17,-5,7,17,-5,20,3,"ash")];
  const portico=[box(0,-9,10,25,7,10,"iv"),box(0,0,21,28,18,2,"clay"),
    ...[-24,-8,8,24].map(x=>box(x,13,10,1,1,10,"tan")),box(0,0,24,27,13,2,"tea"),box(0,0,28,26,6,2,"clay")];
  function chapel(){return [box(0,0,4,21,14,4,"tan"),box(0,-6,13,18,10,7,"iv"),box(0,9,9,5,1,9,"deep"),
    taper(0,-7,20,13,17,2,1,"slate"),rod(0,-7,32,0,-7,40,.6,"gold"),box(-16,0,16,2,14,12,"tea")];}
  function basaltTerrace(){return [box(0,0,5,31,4,5,"slate"),box(0,0,11,32,5,1,"tan"),...[-24,-12,0,12,24].map(x=>box(x,0,15,3,5,3,"slate"))];}
  function vineyardWall(){return [box(0,0,3,34,3,3,"slate"),box(0,0,7,33,4,1,"tan"),box(-29,0,8,2,4,6,"slate"),box(29,0,8,2,4,6,"slate"),
    ...[-22,-11,0,11,22].flatMap(x=>[rod(x,-2,8,x-4,-2,17,.9,"wood"),rod(x,-2,14,x+5,-2,20,.7,"lime")])];}
  function roofedMarket(){return [box(0,0,4,28,13,4,"tan"),box(0,0,10,29,14,2,"tea"),box(0,0,14,24,10,2,"slate"),box(0,0,17,18,6,2,"slate"),
    box(0,-14,7,6,1,5,"deep"),...[-22,-11,0,11,22].flatMap(x=>[rod(x,-8,0,x,-8,11,1,"wood"),rod(x,8,0,x,8,11,1,"wood")])];}
  function bananaGrove(){return [rod(-9,0,0,-9,0,25,2,"wood"),rod(9,3,0,10,3,30,2.5,"wood"),rod(0,-4,0,2,-4,20,2,"wood"),
    rod(-9,0,24,-23,-2,31,3,"moss"),rod(-9,0,24,8,-15,31,3,"lime"),rod(10,3,29,27,0,36,4,"moss"),rod(10,3,29,-7,19,37,4,"lime"),oval(0,0,17,19,14,10,"moss")];}
  function lavaRock(){return [oval(-8,-2,5,15,11,5,"slate"),oval(8,2,7,16,12,7,"tea"),oval(0,5,13,10,8,4,"ink")];}
  function pelourinho(){return [box(0,0,2,8,8,2,"tan"),box(0,0,9,4,4,7,"iv"),oval(0,0,18,5,5,2,"tan"),rod(0,0,20,0,0,30,.8,"slate")];}

  function cidadeTerrain(){
    const colors={sand:"#c8aa76",dust:"#dbbe84",path:"#b99c6c",joint:"#8a704f",grass:"#8e9d68",cane:"#71915d",basalt:"#65645b",cliff:"#80735e",wall:"#9d8664",sea:"#3d8292",foam:"#79b5b1",sky:"#a9b5ab"};
    const wet=new Set(["sea","foam"]),walkableMaterials=new Set(["sand","dust","path","joint","grass"]),{noise,hash}=createFieldTerrainGrid();
    const paving=(u,v)=>{const row=Math.floor((v+150)/19),offset=(row&1)*17;return ((u+offset)%38+38)%38<2||((v+150)%19+19)%19<2?"joint":"path";};
    function sample(u,v){
      const broad=noise(u/126,v/98),grain=noise(u/20,v/23),seaLine=-487+48*Math.sin((u-412)/157)+29*(broad-.5);
      if(v<seaLine)return {z:-17,material:grain>.63?"foam":"sea"};
      const shore=v-seaLine, valley=Math.abs(v-119*Math.sin((u-30)/144)+24),ridge=Math.max(-u-126,u-1341,v-730);
      let z=0,material=broad+grain*.34>.86?"dust":"sand";
      if(shore<48){z=-12+shore*.24;material=shore<17?"foam":"sand";}
      if(Math.abs(v)<=210&&u>20&&u<1010){
        const fork=Math.abs(u-531+.53*v+52*Math.sin(v/98));
        const ravine=Math.abs(u-330-112*Math.sin(v/127));
        if(valley<32||fork<21)material=paving(u,v);
        else if(valley<43||ravine<38)material="sand";
        else material=broad+grain*.4>.62?"grass":grain>.57?"sand":"dust";
      }else if(v>210){
        const spur=Math.hypot((u-309)*.76,v-690);
        const hollow=Math.hypot((u-862)*.83,v-516);
        const ledge=Math.min(457-spur, v-211)+12*(grain-.5);
        if(ledge>0){
          z=Math.min(6,Math.floor(ledge/51))*14;
          material=ledge%51<12?"basalt":ledge%51<19?"wall":grain>.46?"cane":"grass";
        }else if(hollow<215){
          z=7*Math.floor((215-hollow)/68);
          material=hollow%68<10?"wall":broad>.47?"cane":"grass";
        }else{
          z=0;
          material=Math.abs(u-631+.13*v)<14?"path":grain>.6?"dust":"grass";
        }
        if(u<-49||u>1040){material=grain>.68?"cliff":"basalt";z=21+28*broad;}
      }else if(v<-210&&shore>55){z=7;material=grain>.68?"basalt":"sand";}
      if(ridge>0&&v<210&&shore>60){z+=smooth(0,145,ridge)*(19+35*broad);material=z>31?"basalt":"cliff";}
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    return {base:"land",color:colors.sand,floorColor:colors.sand,colors,walkableMaterials,sample,features:[],isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,29,shades,wet,"sea");}
    };
  }

  const terrain=cidadeTerrain(),fort=saoFilipeFort();
  registerRegionalField({
    country:"africa",id:11,key:"cabo-verde",place:"カーボベルデ",name:"シダーデ・ヴェーリャ、リベイラ・グランデ渓谷とサン・フィリペ王立要塞",
    site:"シダーデ・ヴェーリャ・リベイラ・グランデ渓谷とフォルタレーザ・レアル・デ・サン・フィリペ",
    landmark:"黒い玄武岩の稜堡、白壁のサン・フィリペ王立要塞の城門、渓谷の石道と旧市街の石積み",
    description:"サン・フィリペ王立要塞から谷へ続く石畳。曲がりくねった道の先には大西洋を背にした白い家並みが見える。手前の斜面には玄武岩を積み、段々にバナナを植えている。",
    sources:[["カーボベルデ文化遺産研究所｜シダーデ・ヴェーリャ（要塞、渓谷、教会、考古資料）","https://ipc.cv/monumento-e-sitio/sitio-historico-cidade-velha-patrimonio-mundial/"],["UNESCO｜シダーデ・ヴェーリャの登録決定（都市と谷・農村景観の関係）","https://whc.unesco.org/en/decisions/1952/"],["UNESCO｜登録資料（要塞、ピロリ、旧市街の位置）","https://whc.unesco.org/uploads/nominations/1310.pdf#page=98"],["OpenStreetMap｜シダーデ・ヴェーリャ","https://www.openstreetmap.org/#map=16/14.9166/-23.6051"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("sao-filipe",fort);model("salt-store",saltStore);model("sobrado",sobrado);model("field-kitchen",fieldKitchen);model("portico",portico);model("chapel",chapel());model("basalt-terrace",basaltTerrace());model("vineyard-wall",vineyardWall());model("market",roofedMarket());model("banana-grove",bananaGrove());model("lava-rock",lavaRock());model("pelourinho",pelourinho());
      const put=(n,u,v,s=1,a=heading,stretch=1)=>scene.place(n,u,v,s,a,undefined,stretch);
      // 海側は通りに面する旧市街、手前は段畑と石積み。どちらも中央の谷道から外す。
      for(const [u,v] of [[366,-359],[448,-361],[697,-379],[774,-374],[898,-367]])put("salt-store",u,v,1.17,heading+90);
      for(const [u,v,a] of [[313,-297,78],[556,-346,92],[619,-386,90],[740,-282,86],[947,-267,90],[1138,-292,90]])put("sobrado",u,v,1.13,heading+a);
      put("portico",562,-251,1.27,heading+90);
      put("portico",1042,-276,1.15,heading+90);
      // 段畑の縁は地表の玄武岩。炊事小屋は畑から上がる坂道の足元にだけ置く。
      put("field-kitchen",616,351,1.18,heading-125);
      put("basalt-terrace",1018,-345,.62,heading,1.08);
      put("vineyard-wall",1018,-415,.55,heading-90,1.22);
      put("market",1007,-373,.6,heading-90);
      for(const [u,v] of [[38,381],[117,398],[184,416],[280,363],[349,329],[429,364],[519,412],
        [112,501],[236,468],[308,433],[415,463],[498,526],[707,432],[776,394],[861,376],[937,446],[757,534]])
        put("banana-grove",u,v,1.23,heading+Math.atan2(v-690,u-309)*180/Math.PI);
      for(const [u,v,s] of [[68,575,.93],[247,579,.87],[419,580,.94],[609,580,.85],[803,582,.9],[283,-361,1.02]])put("banana-grove",u,v,s,heading);
      for(const [u,v,s] of [[246,-411,.63],[1071,-435,.52],[0,554,.72],[188,568,.61],[721,571,.62],[915,484,.57],[889,608,1.4],[695,744,1.18],[278,688,1.3],[86,772,1.32],[956,601,1.07],[1022,450,1.2]])put("lava-rock",u,v,s,heading);
      for(const [u,v] of [[85,637],[195,694],[317,614],[369,710],[434,663],[503,586],[570,698],[694,627],[833,678],[957,410],[125,-255],[201,-299],[325,-220],[670,-263],[1083,-224],[1140,-156],[1102,71],[1143,204],[1049,421],[974,507],[808,672],[573,776],[471,723],[253,763],[1125,397],[1130,550]])put("banana-grove",u,v,1.24,heading+Math.sin(v/81)*42);
      put("chapel",450,-242,1.24,heading+90);
      put("market",855,-262,1.23,heading+90);
      put("pelourinho",1025,-398,.57,heading-90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),w=view.width;
          const dot=fieldSeaPixel(view,mask);
          ctx.save();ctx.fillStyle="#e6f7dd";
          // 湾の奥へ続く二重のうねり。
          for(let y=0;y<view.height;y++){
            for(let x=0;x<w;x++){
              if(!mask[y*w+x])continue;
              const arc=Math.hypot(x-w*.97,(y+40)*1.9);
              const phase=(arc-time*32+12*Math.sin(x*.036)+1e6)%110;
              if(phase<6||phase>17&&phase<20){
                ctx.globalAlpha=(phase<6?.56:.25)*(.76+.23*Math.cos(y*.21+x*.07+time));
                dot(ctx,x,y);
              }
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"sao-filipe",x,y,scale*fortScale);}};
    }
  });
})();
