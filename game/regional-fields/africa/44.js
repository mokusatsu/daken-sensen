"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 鉄道・車道・歩道を載せた一連の鋼アーチ。+y 側の小さな橋口を出撃口にする。
  function victoriaFallsBridge(){
    const p=[oval(0,0,3,34,28,3,"slate"),box(0,-4,31,33,7,3,"steel"),
      box(0,-4,35,31,5,1,"sea"),rod(-31,-8,37,31,-8,37,1.1,"ink"),
      rod(-31,1,37,31,1,37,1.1,"ink"),box(-29,-3,14,4,7,24,"slate"),
      box(29,-3,14,4,7,24,"slate"),box(0,30,7,11,4,13,"steel"),
      box(0,34,12,7,1,8,"deep"),box(0,32,22,13,3,3,"sea"),
      rod(-7,33,5,-7,33,25,1,"steel"),rod(7,33,5,7,33,25,1,"steel"),
      rod(-24,18,8,-24,18,29,1.35,"steel"),rod(24,18,8,24,18,29,1.35,"steel")];
    for(let i=0;i<9;i++){
      const x=-30+i*60/9,z=9+22*(1-(x/32)*(x/32));
      const nx=-30+(i+1)*60/9,nz=9+22*(1-(nx/32)*(nx/32));
      p.push(rod(x,9,z,nx,9,nz,2.2,"sea"),rod(x,5,z+2,nx,5,nz+2,1.1,"steel"));
    }
    for(const x of [-29,-20,-11,0,11,20,29])p.push(rod(x,9,11,x,9,37,.9,"steel"));
    for(const y of [-8,1])p.push(rod(-33,y,38,33,y,38,.65,"gold"));
    return p;
  }

  const basaltRim=[oval(0,0,4,32,24,6,"slate"),oval(-19,5,10,19,15,11,"ash"),
    oval(18,-5,12,24,17,13,"deep"),oval(-4,11,21,17,12,10,"slate"),
    rod(-29,-9,6,25,-9,8,1.5,"ink"),rod(-20,13,15,21,13,20,1.3,"ash")];
  const sprayForest=[rod(0,0,0,1,0,38,3,"wood"),rod(1,0,22,-16,4,47,2,"wood"),
    rod(1,0,25,18,-5,51,2.2,"wood"),rod(0,0,29,0,19,54,1.8,"wood"),
    oval(-18,4,48,23,18,12,"moss"),oval(19,-5,53,25,19,13,"lime"),
    oval(0,18,58,24,19,12,"moss"),oval(-5,-13,61,21,16,10,"lime")];
  const wetGrove=[rod(-17,-5,0,-16,-4,27,2.2,"wood"),rod(2,1,0,3,1,39,3,"wood"),
    rod(20,-7,0,20,-5,32,2.4,"wood"),rod(3,1,23,-11,5,43,1.8,"wood"),rod(3,1,27,18,-4,46,1.8,"wood")];
  for(const [x,y,z,rx,ry,m] of [[-29,-2,31,17,13,"moss"],[-12,5,43,22,17,"lime"],[17,-5,46,23,17,"moss"],[35,-12,39,17,13,"lime"],[3,9,55,23,17,"moss"]])wetGrove.push(oval(x,y,z,rx,ry,10,m));
  const viewingDeck=[box(0,0,3,31,19,3,"slate"),box(0,0,7,28,16,2,"ash"),
    box(0,16,9,28,2,4,"wood"),rod(-26,15,9,-26,15,23,1,"steel"),rod(26,15,9,26,15,23,1,"steel"),
    rod(-26,15,22,26,15,22,1,"steel"),rod(-8,15,9,-8,15,21,.8,"steel"),rod(8,15,9,8,15,21,.8,"steel"),
    box(0,-20,8,10,3,8,"deep"),box(0,-23,14,12,5,2,"tan")];
  const basaltSteps=[box(0,0,2,29,15,2,"slate"),box(0,6,5,26,12,3,"ash"),box(0,12,9,23,10,3,"slate"),
    box(0,18,13,20,8,3,"ash"),box(0,24,17,17,6,3,"slate"),rod(-25,10,4,-13,22,19,1,"steel"),
    rod(25,10,4,13,22,19,1,"steel")];
  // 下流の裂け目の両岸。水面の始点を岩の割れ目に隠し、平地から突然現れないようにする。
  const gorgeMouth=[oval(-8,0,4,20,15,8,"slate"),oval(11,3,9,17,13,12,"ash"),
    oval(-17,-5,10,12,10,10,"deep"),rod(-21,-7,7,15,11,18,1.5,"ink"),
    rod(-15,10,17,14,-5,24,1.2,"slate"),oval(15,7,21,9,8,7,"ash")];
  const riverPalm=[rod(0,0,0,2,0,31,2.6,"wood"),rod(2,0,21,-8,3,41,1.9,"wood"),rod(2,0,23,12,-5,42,1.9,"wood")];
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,x=Math.cos(a),y=Math.sin(a);
    riverPalm.push(rod(3,0,36,3+x*15,y*14,43,1.9,i%2?"moss":"lime"),rod(3+x*15,y*14,43,3+x*28,y*25,35,1.15,"moss"));
  }
  const lookoutSign=[rod(0,0,0,0,0,22,1.2,"wood"),box(0,0,18,12,2,5,"iv"),box(0,2,18,9,1,2,"sea"),
    oval(0,0,3,8,7,3,"slate")];
  const gorgeShrub=[oval(0,0,3,18,13,3,"moss"),oval(-9,3,10,13,10,7,"lime"),
    oval(9,-3,11,14,10,8,"moss"),rod(0,0,2,1,0,18,1.2,"wood")];

  const colors={basalt:"#696761",slate:"#77746d",ash:"#a99f8b",ledge:"#867a69",ridge:"#565952",
    sand:"#caaa73",path:"#bd8254",grass:"#86a257",fern:"#63854b",canopy:"#4c7148",shade:"#3f5c47",
    river:"#2d7784",falls:"#4f9aa1",foam:"#d2e0c5",lowerWater:"#276c78",wetRock:"#4d6966"};
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["river","falls","foam","lowerWater"]);
  function sample(u,v){
    const broad=noise(u/99,v/87),grain=noise(u/15,v/19);
    const lip=-327+24*Math.sin((u-255)/103)+19*broad;
    const within=u>143+21*Math.sin(v/63)&&u<728+33*Math.cos(v/79);
    const upper=within&&v<lip-8&&v>lip-112;
    const cascade=within&&v>=lip-8&&v<lip+82;
    const basin=within&&v>=lip+82&&v<Math.min(-224,lip+167);
    if(upper)return {z:14,material:grain>.84?"foam":"river"};
    if(cascade){
      const depth=(v-lip+8)/90;
      const ribbons=Math.sin(u*.18+v*.06+grain*4.7);
      return {z:14-Math.floor(depth*8)*3.5,material:ribbons>.21||grain>.72?"foam":"falls"};
    }
    if(basin)return {z:-14,material:grain>.71?"foam":"lowerWater"};
    if(u>0&&u<1100&&v>-205&&v<205){
      // 滝沿いの遊歩道から峡谷口へ降りる分岐。溶岩の割れ目は平坦な露岩として残す。
      const bankWalk=Math.max(-141+21*Math.sin(u/96),-u*.68);
      const spur=u<579?Math.abs(v-(u-579)*.84-214):Math.abs(v+(u-579)*.52-214);
      const edge=Math.min(Math.abs(v-bankWalk),spur);
      const shelf=Math.abs(v+17+.45*(u-519)+26*Math.sin(u/87));
      const joint=Math.abs((u+v*.47+260)%93-47);
      const ground=shelf<73+34*broad?joint<5?"basalt":grain>.61?"slate":"ledge":broad>.52?"fern":"grass";
      return {z:0,material:edge<12?"path":edge<21?"sand":ground};
    }
    // 滝の下流は戦闘帯の手前だけに絞り、切り立った玄武岩の割れ目から画面手前へ抜ける。
    const outlet=v<270?590:v<383?590-1.38*(v-270):v<487?434+2.13*(v-383):656-.83*(v-487);
    const outletDistance=Math.abs(u-outlet),mouthWidth=Math.min(64,4+Math.max(0,v-256)*.55);
    if(v>228&&outletDistance<mouthWidth)return {z:-14,material:grain>.68?"foam":"lowerWater"};
    if(v>228&&outletDistance<mouthWidth+93){
      const rise=3.5*Math.floor(Math.min(1,(v-228)/140)*(outletDistance-mouthWidth)/11);
      return {z:rise,material:outletDistance<mouthWidth+19?"wetRock":grain>.52?"basalt":"slate"};
    }
    const gorge=Math.min(Math.abs(v-lip),Math.abs(v-(lip+136)),Math.abs(u-128-17*Math.sin(v/64)),Math.abs(u-746-28*Math.cos(v/71)));
    const rim=Math.max(-v-(324+51*Math.sin((u-69)/108)+31*broad),v-(373+67*Math.cos((u-119)/125)),
      -u-(107+39*Math.sin(v/77)),u-(1181+44*Math.cos(v/90)));
    let z=0,material=grain>.7?"grass":broad>.52?"fern":"canopy";
    if(gorge<74&&v< -208){
      z=Math.floor((76-gorge+31*broad)/23)*7;
      material=gorge<22?"wetRock":gorge<44?"ledge":broad>.54?"basalt":"slate";
    }
    if(rim>0){
      z=Math.max(z,Math.floor((rim+34*broad)/43)*7);
      material=rim<35?"ledge":broad>.59?"ridge":"shade";
    }
    if(v>252&&rim<90){
      const sweep=Math.sin((u*.59+v*.32)/28)+.37*grain;
      material=sweep>.66?"fern":sweep<-.67?"sand":grain>.54?"grass":"canopy";
      z=Math.max(z,Math.floor((v-247)/111)*3.5);
    }
    // 滝の東岸に張り出す岩棚。西端に滝を正面に見る展望所を設ける。
    if(u>762&&u<1160&&v< -206){
      const x=u-843,y=v+362;
      const apron=Math.hypot(x*.98,y*.79);
      const bend=Math.abs(y-106*Math.sin(Math.min(1,Math.max(0,(x-30)/235))*1.57));
      if(apron<84)return {z:0,material:apron>71?"basalt":apron<44?"ash":"ledge"};
      if(x>0&&bend<33)return {z:0,material:bend<16?"path":"sand"};
      if(x>0&&bend<64)return {z:0,material:grain>.67?"fern":"grass"};
    }
    if(Math.abs(v+244-73*Math.sin((u-172)/146))<17&&v<-205)material="path";
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,colors,features:[],sample,
    walkableMaterials:new Set(["basalt","slate","ash","ledge","ridge","sand","path","grass","fern","canopy","shade","wetRock"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,401,18,[.72,.83,.93,1,1.08,1.17,1.27],wet,"wetRock");}};

  const fort=victoriaFallsBridge(),fortScale=1.52;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:44,key:"zambia",place:"ザンビア",
    name:"モシ・オ・トゥニャ、玄武岩峡谷とヴィクトリア滝橋",
    site:"リヴィングストン近郊、ザンベジ川が玄武岩の峡谷へ落ちるヴィクトリア滝と鉄道橋周辺",
    landmark:"ザンベジ川の広い落水帯と玄武岩峡谷、ヴィクトリア滝橋の鋼アーチ、展望デッキと飛沫帯の雨林",
    description:"幅広いザンベジ川は玄武岩の割れ目へ落ち、深い峡谷へ流れ込む。鉄道橋のアーチを渡ると、滝の縁をたどる展望道と水を受ける木立が続く。",
    sources:[
      ["UNESCO｜モシ・オ・トゥニャの落水帯、玄武岩峡谷と飛沫帯の森林","https://whc.unesco.org/en/list/509"],
      ["Zambia Tourism｜ヴィクトリア滝橋の鉄道・車道・歩道と峡谷を渡る見学路","https://www.zambiatourism.com/destinations/waterfalls/victoria-falls/victoria-falls-bridge/"],
      ["UNESCO保全資料｜ザンビアとジンバブエを結ぶ1904〜1905年建設の鉄道橋","https://whc.unesco.org/document/224094#page=55"],
      ["OpenStreetMap｜リヴィングストン側、滝と鉄道橋の位置","https://www.openstreetmap.org/#map=15/-17.925/25.856"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.shade,art.camera.pitch);
      const place=(name,parts,spots)=>{model(name,parts);for(const [u,v,s,a=0] of spots)scene.place(name,u,v,s,heading+a);};
      model("victoria-falls-bridge",fort);
      place("玄武岩の峡谷縁",basaltRim,[[-96,-321,1.53,18],[86,-461,1.47,43],[812,-492,1.55,92],[981,-433,1.38,116],[1142,-361,1.5,137],[1197,133,1.45,154],[1029,483,1.54,130],[-89,505,1.5,24],[280,376,1.25,71],[781,562,1.4,108]]);
      place("飛沫帯の雨林",wetGrove,[[-139,-245,1.42,13],[-25,-454,1.34,31],[293,-501,1.45,64],[611,-514,1.39,87],[909,-422,1.49,112],[1192,-195,1.45,143],[1186,235,1.5,154],[974,527,1.43,126],[739,675,1.42,89],[269,665,1.4,47],[-128,397,1.44,20],[103,-411,1.32,35],[219,506,1.36,45],[387,581,1.4,63]]);
      place("川辺の大木",sprayForest,[[24,-357,1.47,23],[-94,-510,1.4,52],[736,-558,1.51,101],[1042,-373,1.45,127],[1112,407,1.5,143],[780,614,1.44,101],[421,650,1.48,64],[-65,455,1.43,27]]);
      place("滝を望むデッキ",viewingDeck,[[831,-362,1.39,180]]);
      place("峡谷へ下る階段",basaltSteps,[[-30,-255,1.34,51],[977,385,1.31,137]]);
      place("下流の岩の割れ目",gorgeMouth,[[510,273,1.14,71],[690,294,1.12,109]]);
      place("ザンベジのヤシ",riverPalm,[[-99,-151,1.36,12],[-23,-493,1.32,35],[145,-543,1.39,47],[518,-560,1.3,80],[1000,-460,1.38,117],[1240,-109,1.33,148],[1178,336,1.37,151],[1026,544,1.3,126],[817,702,1.39,87],[118,625,1.35,32],[311,585,1.34,51]]);
      place("展望の道標",lookoutSign,[[1050,318,1.2,141],[1027,-230,1.16,-66]]);
      place("濡れた崖の茂み",gorgeShrub,[[-117,302,1.36,23],[-25,534,1.28,37],[165,628,1.36,49],[384,688,1.26,64],[650,716,1.36,83],[846,588,1.28,108],[1110,545,1.35,130],[1238,315,1.3,147],[1190,-252,1.34,138],[987,-476,1.29,115],[850,-535,1.32,104],[1066,-495,1.28,121],[333,-553,1.28,59],[95,424,1.34,35],[284,461,1.3,50]]);
      const field={...scene,terrain:land,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"victoria-falls-bridge",x,y,scale*fortScale);}};
      const cascades=new WeakMap();
      return {...field,paintMotion(ctx,view,time){
        if(time===null)return;
        const mask=land.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width,h=view.height,unit=w/880;
        if(!cascades.has(view)){
          const flow=[];
          const step=3.5*view.scale;
          const mid=i=>(Math.round(i*step)+Math.round((i+1)*step))>>1;
          for(let j=0;j*step<h;j++)for(let i=0;i*step<w;i++){
            const x=mid(i),y=mid(j);
            if(x>=w||!mask[y*w+x])continue;
            const a=x/unit,b=y/unit;
            flow.push([x,y,a,b,Math.sin(a*.24+b*.07)+Math.sin(a*.61-b*.085)]);
          }
          cascades.set(view,flow);
        }
        ctx.save();
        // 上流の泡の列が落ち口を越えて伸び、下流では岩の間へ流れ込む。
        for(const [x,y,a,b,bend] of cascades.get(view)){
          const stream=a-b*.24+2*bend;
          const front=(b+900+6*Math.sin(stream*.17)-(time*43)%47)%47;
          const width=3+2*Math.sin(stream*.42+time*2);
          if(front<width+7 && Math.sin(stream*.31+Math.sin(b*.12))>-.35){
            ctx.fillStyle=front<width?"#f4f8dd":"#448995";
            ctx.globalAlpha=front<width ? .72 : .45;
            dot(ctx,x,y);
          }
        }
        ctx.restore();
      }};
    }
  },66));
})();
