"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;


  // 玄武岩の土台にせり出した観測デッキ。登山口の扉は +y。
  function craterStation(){
    const p=[oval(-4,-6,4,36,27,5,"deep"),oval(-12,-11,8,26,20,6,"slate"),
      box(0,-1,11,29,25,2,"tea"),box(-6,-5,21,18,18,10,"slate"),
      box(-6,14,21,7,2,9,"ink"),box(-6,16,20,5,1,7,"sun"),box(-24,-6,23,1,11,5,"ice"),
      box(18,-7,19,6,15,7,"deep"),box(18,-7,27,7,16,2,"steel"),
      rod(19,-12,26,19,-12,56,1.4,"steel"),rod(11,-12,49,27,-12,49,1,"iv"),oval(19,-12,56,2,2,2,"red")];
    for(let i=0;i<=10;i++)p.push(box(-6,-5,30+i*2,22-i*2,21,1.2,i===10?"steel":"deep"));
    for(const x of [-27,13,27])p.push(rod(x,23,0,x,23,20,1.6,"wood"));
    p.push(rod(13,23,20,27,23,20,1.4,"tan"),rod(-27,23,20,-18,23,20,1.4,"tan"),
      box(-7,29,4,10,5,3,"ash"),box(-7,24,7,10,4,3,"steel"),box(-7,19,10,10,4,2,"ash"),
      rod(-29,-21,8,-29,-21,39,2,"tea"),rod(-29,-21,40,-29,9,40,1.6,"clay"));
    return p;
  }

  const lavaSpire=[
    oval(0,0,4,22,18,5,"slate"),taper(0,0,6,42,16,4,.95,"deep"),
    taper(-2,1,47,13,6,1,.95,"slate"),oval(-13,4,11,13,11,8,"ash"),
    oval(13,-4,9,12,10,7,"deep"),rod(-6,-6,20,13,-5,38,2,"slate")
  ];
  const lavaTube=[
    oval(0,0,4,38,21,5,"slate"),oval(0,4,13,31,16,12,"deep"),
    oval(0,17,13,19,2,9,"ink"),box(0,21,7,23,5,3,"ash"),
    oval(-25,-7,13,18,14,10,"slate"),oval(25,-9,11,17,14,9,"deep"),
    oval(-3,-9,25,17,12,7,"ash")
  ];
  const fern=[
    rod(0,0,0,1,0,23,2,"wood"),rod(1,0,15,-15,3,28,2,"moss"),rod(1,0,16,17,-4,29,2,"lime"),
    rod(1,0,17,-5,15,31,2,"moss"),rod(1,0,16,8,-15,30,2,"lime"),
    oval(-15,3,27,14,8,5,"moss"),oval(17,-4,28,15,9,6,"lime"),oval(-5,15,30,14,9,5,"moss")
  ];
  const heather=[
    oval(0,0,4,19,14,5,"moss"),rod(-8,-3,4,-14,-5,19,1.5,"wood"),rod(2,4,4,14,9,20,1.5,"wood"),
    oval(-14,-5,20,15,10,7,"tea"),oval(14,9,21,16,11,8,"lime"),oval(1,1,26,17,13,8,"moss")
  ];
  const rangerShelter=[
    box(0,0,3,25,17,3,"tan"),taper(0,0,4,22,22,2,1,"iv"),box(0,15,6,6,1,7,"deep"),
    rod(-24,-12,2,-33,-20,2,1,"wood"),box(-33,-20,3,8,6,2,"red"),oval(25,8,4,7,6,4,"gold")
  ];
  const marker=[
    box(0,0,2,9,7,2,"ash"),rod(0,0,3,0,0,28,1.2,"steel"),box(0,0,29,7,2,4,"sun"),
    box(-5,1,19,7,1,4,"iv"),box(5,1,14,7,1,4,"red")
  ];
  const blackBoulder=[
    oval(-10,-2,5,16,12,6,"slate"),oval(8,5,8,19,14,9,"deep"),oval(19,-3,5,10,8,5,"ash"),
    rod(-11,2,11,7,5,20,1.3,"slate"),rod(7,5,15,20,7,21,1.1,"ash")
  ];


  // 火口縁の等高線に沿った段。登山道は幕営地の手前で枝分かれする。
  const ledge=fieldStreet(480,-362,-6);
  const colors={ash:"#7c706a",basalt:"#50484d",coal:"#303038",scoria:"#86473a",cinder:"#985740",trail:"#ad8d78",
    grit:"#876c5b",moss:"#566a3b",fern:"#73854b",cliff:"#423b47",hot:"#ffae36",melt:"#ef5226",crust:"#682f32",plate:"#422734"};
  const {noise}=createFieldTerrainGrid(),liquid=new Set(["hot","melt","crust","plate"]);
  function sample(u,v){
    const n=noise(u/137,v/86),grain=noise(u/19,v/27),wrinkle=noise(u/49,v/44);
    const depth=Math.hypot((u-324)*.72,v-608)+32*(wrinkle-.5)+13*(grain-.5);
    if(depth<242){
      const seam=Math.abs(Math.sin(u*.028+n*3+wrinkle*.7)+Math.cos(v*.043+grain*1.7)+.45*Math.sin(v*.026+u*.024));
      return {z:-49,material:seam<.15?"hot":seam<.42||depth>221?"melt":seam<.68?"crust":"plate"};
    }
    if(depth<338){
      const shelf=Math.floor((depth-242)/17);
      return {z:-42+shelf*10.5,material:shelf===0?"scoria":shelf%2?"cliff":"coal"};
    }
    const upper=-v-215+61*Math.cos((u-200)/156)+48*(n-.5);
    const apron=1.15*v-u*.26-220+wrinkle*65;
    const cut=45*Math.sin(u/75)+83*Math.sin(u/190)+19*(n-.5);
    let z=0,material=n<.35?"ash":n+grain*.36>.83?"basalt":"grit";
    if(upper>0&&v< -204){
      z=Math.floor(Math.min(14,(upper+wrinkle*78)/36))*7;
      material=upper>115?n>.42?"moss":"fern":wrinkle>.53?"coal":"basalt";
    }else if(v>257&&apron>0||u>1070){
      z=7*Math.floor(Math.min(7,Math.max(0,apron+16*grain)/44));
      material=n+grain*.35>.77?"coal":"basalt";
    }
    const ribs=v+91*Math.sin(u/123+wrinkle*.6)+.19*(u-500);
    if(Math.abs(ribs)<89&&Math.abs(v)<240){
      material=wrinkle>.38?"coal":"basalt";
      if(Math.abs(ribs-36*grain)<13)material="scoria";
    }
    if(Math.abs(v-cut)<17||Math.abs(v-cut)<24&&grain>.37)material="trail";
    const along=ledge.along(u,v),across=ledge.across(u,v);
    const rim=Math.hypot(Math.max(0,Math.abs(along)-124),Math.max(0,Math.abs(across-29)-45));
    if(rim<25){
      z=21;
      material=rim>15?"basalt":Math.abs(across-54)<12&&Math.abs(along)<118?"trail":"grit";
    }
    if(v<60&&across>54&&Math.abs(u-393+v*.38+22*Math.sin(v/39))<12){
      material="trail";
      z=7*Math.round(3*Math.max(0,1-(across-54)/93));
    }
    if(v>31&&v<326&&Math.abs(u-317-55*Math.sin(v/52))<14)material="ash";
    return {z,material};
  }
  const terrain={base:"land",color:colors.ash,colors,features:[],sample,
    walkableMaterials:new Set(["trail","ash","basalt","coal","scoria","grit"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,402,19,[.76,.87,.95,1,1.06,1.15,1.24],liquid,"scoria");}
  };

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:32,key:"democratic-republic-congo",place:"コンゴ民主共和国",
    name:"ヴィルンガ国立公園、ニイラゴンゴ山の火口と溶岩湖",
    site:"コンゴ民主共和国東部ヴィルンガ国立公園、ニイラゴンゴ山の火口縁と登山道",
    landmark:"黒い玄武岩の火口縁、火山観測小屋、溶岩洞の入口と山腹の森林",
    description:"黒い板のように見えるのは、溶岩湖の表面が冷えて固まったもの。板と板のすき間に、まだ熱い溶岩がオレンジ色の筋になってのぞく。",
    sources:[
      ["The Safari Collection｜ニイラゴンゴ山頂の小屋と火口内の溶岩湖","https://www.thesafaricollection.com/nyiragongo-summit-huts-virunga-national-park-congo/"],
      ["UNESCO｜ヴィルンガの火山、溶岩原、森林と多様な生息地","https://whc.unesco.org/en/list/63"],
      ["Visit Virunga｜ニイラゴンゴ山の火口と登山道","https://www.visitvirunga.com/mountains/mount-nyiragongo/"],
      ["UNESCO決定文｜ニイラゴンゴのほぼ恒常的な溶岩湖と火山活動","https://whc.unesco.org/en/decisions/?id_decision=1377"],
      ["OpenStreetMap｜ニイラゴンゴ山とヴィルンガ国立公園","https://www.openstreetmap.org/#map=11/-1.521/29.249"]
    ],
    terrain,fort:craterStation(),fortScale:1.53,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.coal,art.camera.pitch);
      // 焼き付けた溶岩の色と筋をそのまま使い、湖の内側だけを横にずらす。
      const flows=new WeakMap();
      function lavaRows(ctx,view){
        const {width:w,height:h}=view,mask=ground.waterMask(ctx,view);
        const spans=[];
        let x0=w,y0=h,x1=0,y1=0;
        for(let y=0;y<h;y++)for(let x=0;x<w;){
          if(!mask[y*w+x]){x++;continue;}
          const start=x;
          while(x<w&&mask[y*w+x])x++;
          spans.push([y,start,x]);
          x0=Math.min(x0,start);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=y+1;
        }
        if(!spans.length)return null;
        const image=ctx.getImageData(x0,y0,x1-x0,y1-y0);
        const out=new Uint32Array(image.data.buffer),original=out.slice();
        return {image,original,out,spans,x0,y0};
      }
      const place=(name,parts,spots)=>{
        model(name,parts);
        for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);
      };
      model("crater-station",craterStation());
      place("溶岩の岩柱",lavaSpire,[[-103,-256,1.22,91],[1110,-185,1.31,52],[1205,47,1.18,128],[965,400,1.47,137]]);
      place("崩れた溶岩洞",lavaTube,[[847,494,1.64,163],[1135,210,1.31,126],[-42,-352,1.52,68]]);
      const grove=[],shrubs=[];
      for(let u=43;u<1300;u+=71)for(let v=-700;v<-360;v+=73){
        const x=u+13*Math.sin(v*u),y=v+12*Math.cos(v-u);
        if(y> -458&&x>289&&x<733)continue;
        const k=noise(x/35,y/45);
        (k>.46?grove:shrubs).push([x,y,1.23+.53*k,u%155]);
      }
      place("高地のシダ",fern,grove);
      place("火山性の低木",heather,shrubs);
      place("登山者の野営",rangerShelter,[ledge.lot(-105,-1,1.44),ledge.lot(0,-1,1.48),ledge.lot(103,-1,1.26)]);
      place("火口縁の標識",marker,[[563,-251,1.14,84],[321,302,1.19,97],[808,384,1.17,81]]);
      place("黒い溶岩の塊",blackBoulder,[[-76,332,1.59,20],[47,373,1.18,67],[135,343,1.28,88],[633,360,1.47,132],[750,419,1.31,64],[911,530,1.62,15],[1037,439,1.24,65],[1111,314,1.35,91],[1168,-73,1.4,15],[672,-259,1.31,83],[84,-300,1.22,18],[256,-256,1.39,47]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,t){
          if(t===null)return;
          if(!flows.has(view))flows.set(view,lavaRows(ctx,view));
          const flow=flows.get(view);
          if(!flow)return;
          const {image,original,out,spans,x0,y0}=flow;
          const scale=view.width/880;
          for(const [y,left,right] of spans){
            const row=(y-y0)*image.width-x0;
            const shift=12*scale*Math.sin(t*.55-(y-y0)*.023/scale);
            for(let x=left;x<right;x++){
              const edge=Math.min(1,(x-left)/(25*scale),(right-1-x)/(25*scale));
              out[row+x]=original[row+x-Math.round(shift*edge)];
            }
            ctx.putImageData(image,x0,y0,left-x0,y-y0,right-left,1);
          }
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"crater-station",x,y,scale*1.53);}
      };
    }
  },53));
})();
