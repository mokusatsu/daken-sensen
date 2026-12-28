"use strict";
(()=>{
  const {box:b,rod:r,oval:e,taper:t}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  const lake=new Set(["lake","shallow","reflect","basin"]);
  const colors={lake:"#376f89",shallow:"#649ba7",reflect:"#467f92",basin:"#396c72",riprap:"#6c726c",
    stone:"#847975",slate:"#524d58",grass:"#848546",gorse:"#a8a557",cliff:"#735e51",crest:"#e2dcc6",
    deck:"#b8b3a3",kerb:"#99988b",concrete:"#beb7a4",joint:"#928f84",asphalt:"#737576",line:"#eee0a7",path:"#bc9a70"};
  // アーチの中央は上流へ張り出す。両岸に近づくほど路肩を広げて岩盤に取り付ける。
  const bow=u=>Math.min(204,.00061*(u-504)**2);
  const face=u=>225+bow(u);
  const bank=u=>-392+bow(u)*.84;
  const axis=u=>-95+.71*bow(u);
  function sample(u,v){
    const h=noise(u/83,v/99),n=noise(u/24,v/16),mass=noise(u/181,v/104);
    const base=Math.abs(u-505),near=v-face(u),far=bank(u)-v;
    const canyon=base-349+.19*(v-418)+96*(mass-.43)+22*(n-.55);
    if(far>0&&u>4+far*.26+h*94&&u<1118-.25*far+mass*181){
      const shoal=Math.min(far,u-far*.26-63,1118-.25*far+mass*181-u);
      return {z:-35,material:shoal<15?"shallow":noise(u/119,v/24)>.57?"reflect":"lake"};
    }
    if(near>0&&canyon<0){
      // 下流の減勢池と、その先の細い蛇行流。
      const pool=Math.hypot((u-496)*.6,v-513);
      const channel=Math.abs(u-509-86*Math.sin(v/89));
      if(pool<113||channel<40&&v>507)return {z:-137,material:pool<96?"basin":"shallow"};
      const bed=Math.max(-133,-135+128*Math.max(0,1+canyon/164)+21*n);
      return {z:3.5*Math.floor(bed/3.5),material:h>.57?"slate":mass>.56?"cliff":"riprap"};
    }
    if(near>0||far>0||base>617&&Math.abs(v-axis(u))>89){
      const d=Math.max(0,near,far,base-617),steep=Math.min(108,d*.43);
      const ledge=steep*(.18+mass*.81+h*.43)*Math.min(1,Math.abs(canyon)/115)+n*9;
      return {z:7*Math.floor(ledge/7),material:mass>.55?h>.57?"grass":"gorse":n>.59?"stone":h>.39?"cliff":"slate"};
    }
    const road=Math.abs(v-axis(u));
    if(near>-15||far>-13){
      const cap=near> -8||far> -7;
      return {z:base<530?(cap?17.5:7):0,material:near>-15&&u%87<6?"joint":cap?"crest":"kerb"};
    }
    if(road<67)return {z:0,material:road>61||road<3&&Math.floor(u/50)%2===0?"line":"asphalt"};
    if(road<83)return {z:0,material:"kerb"};
    if(base>568&&Math.abs(v)>225)return {z:0,material:h>.55?"grass":"path"};
    const slab=Math.floor(u/87);
    if(u-slab*87<4||Math.abs(near+48)<3)return {z:0,material:"joint"};
    return {z:0,material:slab%3===0||n>.82?"concrete":"deck"};
  }
  const terrain={base:"land",colors,color:colors.stone,floorColor:colors.stone,sample,features:[],
    walkableMaterials:new Set(["deck","concrete","kerb","joint","line","asphalt","path","grass"]),
    isWater:(u,v)=>lake.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,405,45,[.77,.86,.94,1,1.08,1.14,1.21],lake,"slate");}};
  // 取水設備を堤頂で見渡せるように、扉体の両脇に戸溝、上に巻上機を置く。
  const house=[b(0,0,2,40,24,2,"slate"),b(0,0,5,39,23,2,"ash"),
    b(-9,-9,17,18,3,11,"sea"),b(-9,-9,29,18,4,2,"steel"),
    b(-9,-3,47,33,9,3,"sun"),b(-14,-4,54,13,7,4,"slate"),
    r(-24,3,54,-4,3,54,4,"tea"),b(29,2,18,10,17,13,"iv"),
    b(29,2,32,12,19,2,"steel"),b(29,19,21,7,1,5,"sea"),
    b(-9,18,7,14,9,1,"tan")];
  for(const x of [-31,13]){
    house.push(b(x,-3,24,5,15,20,"iv"),b(x,11,22,6,4,16,"ash"),
      b(x,-3,42,7,16,2,"slate"),b(x,16,24,2,1,11,"steel"));
  }
  for(const x of [-21,3])house.push(r(x,0,30,x,0,46,1.5,"ink"));
  for(const z of [10,18,26])house.push(b(-9,-5,z,17,1,1,"foam"));
  const gantry=[b(0,0,32,31,5,4,"sun"),b(-10,1,37,9,7,4,"steel"),b(-10,8,38,7,1,2,"deep"),
    r(8,1,29,8,1,17,1,"ink"),b(8,1,15,3,3,2,"wood")];
  for(const x of [-25,25]){
    gantry.push(b(x,0,3,5,14,3,"slate"),r(x,-11,5,x,0,32,2.3,"sun"),r(x,11,5,x,0,32,2.3,"sun"),
      b(x,0,17,2,6,1,"tea"));
  }
  const cabinet=[b(0,0,2,14,8,2,"ash"),b(0,0,10,12,7,7,"steel"),b(0,0,18,14,9,1,"iv"),
    b(5,7,11,4,1,4,"slate"),b(-6,7,13,2,1,2,"sun")];
  const lamp=[b(0,0,3,4,4,3,"ash"),r(0,0,6,0,0,30,1.3,"slate"),r(0,0,30,0,8,33,1,"steel"),b(0,10,33,2,4,1,"iv")];
  const basalt=[e(0,0,3,11,8,6,"slate"),e(-8,3,2,5,6,4,"tan"),e(4,-3,8,5,4,4,"ash")];
  const grass=[r(0,0,0,-6,2,10,2,"moss"),r(0,0,0,4,1,14,2,"lime"),e(5,3,4,7,6,5,"moss")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:48,key:"lesotho",place:"レソト",name:"カツェダム、山あいの湖と弓形の堤頂路",
    site:"マリバマツォ川のカツェダム。取水設備を堤頂路の端にまとめ、谷を渡る道幅を広げた。",
    landmark:"取水ゲートの巻上機と側面の操作室、谷にせり出すコンクリートの堤体、点検クレーン、下流の減勢池",
    description:"山あいの湖をせき止める壁は、上から見ると弓のよう。湖の深いところから取り入れた水は、長いトンネルを通って山を越えていく。",
    sources:[["レソト高地開発公社｜堤体の曲面と山間の立地","https://www.lhda.org.ls/home/tourism"],
      ["レソト高地開発公社｜取水塔の操作室と下流の減勢池","https://www.lhda.org.ls/projectphases/phasei"]],
    terrain,fort:house,fortScale:1.49,
    build(art,{renderer,model,stamp,sceneryFrame,heading}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("取水ゲート",house);model("門形クレーン",gantry);model("操作盤",cabinet);model("照明柱",lamp);
      model("崖の転石",basalt);model("山草",grass);
      const turn=u=>90+Math.atan(.84*.00122*(u-504))*180/Math.PI;
      scene.place("門形クレーン",668,bank(668)+52,1.61,heading+turn(668));
      for(const u of [262,398,775,935])scene.place("操作盤",u,bank(u)+38,1.36,heading+turn(u));
      for(let u=133;u<1060;u+=115)scene.place("照明柱",u,bank(u)+19,1.12,heading+turn(u));
      for(let i=1;i<390;i++){
        const u=-173+(i*709%1431),v=210+(i*319%479),{material:m,z}=sample(u,v);
        if(v-face(u)<24||Math.abs(sample(u+14,v).z-z)>14||Math.abs(sample(u-14,v).z-z)>14||Math.abs(sample(u,v-14).z-z)>14||Math.abs(sample(u,v+14).z-z)>14)continue;
        if(m==="grass"||m==="gorse")scene.place("山草",u,v,1.17+noise(u,v)*.6,i*33);
        if(m==="cliff"||m==="stone")scene.place("崖の転石",u,v,1.39,heading+i*47);
      }
      const reflections=new WeakMap();
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"取水ゲート",x,y,k*1.49);},
        paintMotion(ctx,view,time){
          if(time==null)return;
          const water=ground.waterMask(ctx,view),w=view.width;
          const dot=fieldSeaPixel(view,water);
          if(!reflections.has(view)){
            const flecks=[];
            const step=3.5*view.scale;
            const mid=k=>(Math.round(k*step)+Math.round((k+1)*step))>>1;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<w;col++){
              const x=mid(col),y=mid(row);
              if(x>=w)continue;
              const i=y*w+x;
              if(water[i]&&water[i-3*w]&&water[i+3*w])flecks.push([x,y,x*880/w,y*880/w]);
            }
            reflections.set(view,flecks);
          }
          ctx.save();
          // 風に押される細長い反射。波頭は進みながら横へ広がり、途切れて消える。
          for(const [x,y,u,v] of reflections.get(view)){
            const phase=v+.08*u+2*Math.sin(u*.045-time*.9)-time*7;
            const band=Math.floor(phase/22);
            const t=phase-band*22;
            const gleam=Math.sin(u*.083+band*9-time*1.6)+.55*Math.sin(u*.2+time+band);
            if(t<5&&gleam>.08){
              ctx.fillStyle=t<2.8?"#b2e4de":"#234f69";
              ctx.globalAlpha=Math.min(.52,gleam*.41);
              dot(ctx,x,y);
            }
          }
          ctx.restore();
        }};
    }
  },57));
})();
