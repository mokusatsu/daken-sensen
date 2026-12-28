"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.72;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const {box,oval,rod,taper}=fieldShapes;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

  // +y の欠けた石門を通して草の中庭を見せる。残った外壁の両端は川へ開く。
  function fortJames(){
    const p=[box(0,-6,2,30,23,2,"tea",4),oval(0,-5,4,23,18,2,"moss"),
      box(0,-24,12,26,4,10,"clay"),box(-11,-24,24,14,4,3,"tea"),
      box(-19,-24,30,7,4,3,"tan"),box(16,-25,24,5,4,3,"tan"),
      box(-26,-13,14,4,13,12,"tea"),box(-26,-20,30,4,7,4,"clay"),
      box(-26,-6,26,4,6,2,"tan"),box(26,-16,8,4,9,7,"tea"),
      oval(23,-3,7,7,9,5,"clay"),oval(11,-13,6,9,6,3,"lime"),
      box(0,11,4,9,11,2,"tan"),box(0,19,2,9,4,2,"tea")];
    // 毛石の迫り持ち。中央の開口は中庭まで抜ける。
    for(const side of [-1,1]){
      p.push(box(side*12,14,13,4,4,11,"clay"),box(side*12,14,23,5,5,2,"tan"),
        box(side*9,14,27,4,4,2,"tea"),box(side*6,14,30,4,4,2,"clay"),
        box(side*16,14,9,3,4,8,"tea"));
    }
    p.push(box(0,14,32,4,5,3,"tan"),box(-9,14,34,6,4,2,"tea"));
    // 砲座を斜めに張り出し、崩れた側は砲身を草地に倒す。
    for(let row=0;row<19;row++){
      const width=12-Math.abs(row-7)*.8;
      p.push(box(-26-row*.45,row,8,width,1,7,"tea"),box(-26-row*.45,row,16,width,1,1,"tan"));
    }
    p.push(box(-28,7,19,5,6,3,"wood"),rod(-24,1,24,-39,20,26,3.4,"deep"),
      oval(-38,19,26,4,4,4,"slate"),rod(-40,21,26,-41,22,26,2,"ink"),
      oval(27,11,4,13,11,4,"tea"),oval(19,8,8,6,5,5,"tan"),rod(23,5,10,37,20,5,3,"deep"),
      oval(-16,-9,7,6,7,5,"moss"),rod(-23,-21,31,-23,-21,48,1,"wood"),box(-17,-21,45,6,1,3,"iv"));
    return p;
  }
  // 残存する石積みと砲座。崩落部を通して内部の草地が見える。
  const gunDeck=[box(0,0,3,21,15,3,"slate"),box(0,-12,8,21,3,4,"tan"),
    box(-16,1,8,4,11,3,"tea"),box(12,-4,10,7,5,6,"ash"),box(0,1,9,5,7,3,"wood"),
    rod(0,-9,15,0,21,12,3,"deep"),oval(0,-7,15,4,4,4,"slate")];
  const cistern=[oval(0,0,5,21,17,6,"tea"),oval(0,0,10,19,16,3,"tan"),oval(0,0,12,15,11,2,"deep"),
    box(-20,5,10,4,7,8,"slate"),box(13,-9,14,7,5,4,"ash")];
  const barracks=[box(0,-13,9,29,3,9,"tea"),box(-25,0,12,4,15,12,"tan"),
    box(-16,13,11,12,2,11,"tea"),box(16,13,7,9,2,7,"clay"),box(24,2,5,4,10,5,"ash"),
    box(-11,-12,21,17,3,4,"tan"),box(-21,-12,27,7,3,2,"ash"),oval(3,-3,4,14,9,4,"moss")];
  const steps=[box(0,0,2,23,12,2,"slate"),box(-4,-4,6,19,8,2,"tea"),box(-8,-8,10,15,4,2,"ash"),
    box(-18,-8,15,5,5,4,"tan"),oval(16,6,6,6,7,4,"tea")];
  function mangrove(){
    return [rod(-10,0,0,-12,1,24,2.5,"wood"),rod(8,-5,0,10,-5,29,3,"wood"),rod(0,7,0,2,7,20,2,"tea"),
      rod(-12,1,20,-25,5,31,2,"wood"),rod(-12,1,21,4,-15,34,2,"wood"),rod(10,-5,24,26,-1,36,2.5,"wood"),
      oval(-17,2,32,18,17,10,"moss"),oval(10,-5,37,20,16,12,"moss"),oval(1,0,45,18,19,10,"lime"),oval(0,8,24,18,13,8,"moss")];
  }
  function baobab(){
    const p=[taper(0,0,0,31,10,5,0,"wood"),rod(0,0,22,-20,5,42,4,"wood"),rod(0,0,25,19,-5,45,4,"wood"),rod(0,0,27,5,18,51,3,"wood")];
    p.push(oval(-19,5,43,20,17,11,"moss"),oval(19,-5,47,19,18,12,"moss"),oval(3,16,53,19,19,10,"lime"));
    return p;
  }
  function jetty(){
    const p=[box(0,0,3,34,10,3,"wood"),box(0,0,7,35,11,1,"tan")];
    for(const x of [-28,-14,0,14,28])p.push(box(x,0,10,1,11,7,"wood"));
    for(const y of [-8,8])p.push(rod(-33,y,10,33,y,10,1,"tea"));
    return p;
  }
  function canoe(){
    return [oval(0,0,3,27,7,3,"wood"),oval(0,0,5,22,4,2,"tea"),rod(-23,0,7,24,0,7,.9,"tan")];
  }
  function riverShrub(){
    return [oval(-7,0,6,13,10,6,"moss"),oval(8,2,7,12,11,7,"lime"),oval(1,-5,12,11,9,5,"moss"),rod(0,0,0,1,0,11,1.5,"wood")];
  }

  // 上流の火薬庫は石造ヴォールトの断面を残し、川岸の壁は根元まで欠ける。
  const powderStore=[box(0,0,6,17,14,6,"tea"),rod(-16,0,12,14,0,12,12,"ash"),
    box(17,0,8,2,5,8,"deep"),oval(17,0,15,2,5,4,"deep"),box(-9,0,23,3,13,2,"tan")];
  const breach=[box(-14,0,10,12,5,10,"tan"),box(-20,0,23,5,4,4,"tea"),box(16,1,5,9,5,5,"tea"),
    oval(-4,7,3,9,7,4,"ash"),oval(7,-3,2,6,7,2,"clay"),rod(-19,-4,18,-8,8,4,2,"wood")];
  const well=[oval(0,0,3,13,13,3,"slate"),oval(0,0,9,10,10,4,"ash"),oval(0,0,13,7,7,1,"deep"),
    rod(-11,0,3,-11,0,25,2,"wood"),rod(11,0,3,11,0,25,2,"wood"),rod(-12,0,25,12,0,25,2,"wood")];
  const lookout=[box(0,0,3,15,14,3,"tea"),box(0,-5,13,12,8,8,"ash"),box(-8,4,14,4,6,10,"tea"),
    box(0,-7,25,10,6,4,"tan"),box(1,-1,19,2,1,5,"deep"),box(-5,-7,31,5,5,3,"ash")];
  const platform=[box(0,0,2,21,18,2,"tea"),box(-15,4,7,6,12,4,"ash"),box(1,14,7,13,3,4,"tan"),
    rod(4,-14,7,12,14,6,3,"deep"),oval(-6,-6,5,6,6,4,"moss")];
  function makeTerrain(){
    const colors={bank:"#b9915c",sand:"#d6b878",path:"#b38055",silt:"#9f724d",grass:"#93a15d",grove:"#637c4b",leaf:"#789656",stone:"#756c5d",water:"#36798b",foam:"#79afb0",mud:"#8d704e",shore:"#c4a96d"};
    const wet=new Set(["water","foam"]),walkableMaterials=new Set(["bank","sand","path","silt","grass","grove","leaf","stone","mud","shore"]);
    const {noise,hash}=createFieldTerrainGrid();
    function sample(u,v){
      const broad=noise(u/137,v/109),grain=noise(u/19,v/23);
      const river=-467+47*Math.sin((u-126)/138)+30*(broad-.5);
      const delta=561+62*Math.sin((u-90)/146)-131*Math.exp(-(((u-704)/107)**2))+grain*16;
      const inland=Math.min(v-river,delta-v,u+169-78*Math.sin(v/130),1228-u+88*Math.cos(v/158));
      if(inland<0)return {z:-14,material:grain>.76?"foam":"water"};
      if(inland<38)return {z:-10+inland*.26,material:inland<10?"foam":"shore"};
      let z=0,material=broad+.23*grain>.86?"sand":"bank";
      if(v>230||v< -207){
        material=grain>.72?"leaf":broad>.47?"grass":"grove";
        z=Math.floor(broad*3)*3.5;
        if(Math.abs(v+325-24*Math.sin(u/140))<40||Math.abs(v-377+38*Math.cos(u/109))<36){z=0;material="silt";}
      }else{
        const d=Math.abs(v-77*Math.sin((u-60)/178));
        if(d<26||Math.abs(v+111-75*Math.cos(u/84))<17)material=grain>.79?"stone":"path";
        else if(d>65&&grain+.65*broad>.94)material="grass";
      }
      return {z,material};
    }
    const shades=[.78,.87,.95,1,1.08,1.16,1.24];
    return {base:"land",color:colors.bank,floorColor:colors.bank,colors,walkableMaterials,sample,features:[],isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,390,21,shades,wet,"water");}
    };
  }

  const terrain=makeTerrain(),fort=fortJames();
  registerRegionalField({
    country:"africa",id:14,key:"gambia",place:"ガンビア",
    name:"クンタ・キンテ島、ガンビア川とフォート・ジェームズ",
    site:"ガンビア川河口近くのクンタ・キンテ島、石造りのフォート・ジェームズと対岸のマングローブ",
    landmark:"中庭がのぞく石のアーチ、斜めに張り出した砲座、石壁の残る島、浅瀬の桟橋とマングローブ林",
    description:"ガンビア川の中州に残るフォート・ジェームズ。川に面した砲座と貯水槽の間を抜けると、マングローブに囲まれた桟橋と小舟が見える。",
    sources:[
      ["UNESCO｜クンタ・キンテ島と関連遺産、川の交易と要塞群","https://whc.unesco.org/en/list/761/"],
      ["UNESCO｜構成資産の地図、ジェームズ島の位置","https://whc.unesco.org/en/list/761/maps/"],
      ["UNESCO 定期報告｜河口の砦と川を監視する軍事位置","https://whc.unesco.org/document/217225#page=3"],
      ["OpenStreetMap｜クンタ・キンテ島","https://www.openstreetmap.org/#map=17/13.3182/-16.3644"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("powder-store",powderStore);model("breach",breach);model("well",well);model("lookout",lookout);model("platform",platform);
      model("fort-james",fort);model("gun-deck",gunDeck);model("cistern",cistern);model("barracks",barracks);model("steps",steps);
      model("mangrove",mangrove());model("baobab",baobab());model("jetty",jetty());model("canoe",canoe());model("river-shrub",riverShrub());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      // 砲座の射界を河口と内湾に分け、石積みの内側に貯水槽を置く。
      put("gun-deck",7,-352,1.2,heading-90);
      put("platform",366,-341,1.13,heading-79);
      put("gun-deck",852,-334,1.19,heading-107);
      put("lookout",293,448,1.12,heading+93);
      put("cistern",124,-340,1.18,heading);
      put("well",433,405,1.21,heading);
      put("powder-store",237,-358,1.12,heading+103);
      put("barracks",490,-354,1.12,heading+94);
      put("breach",608,-336,1.12,heading+86);
      put("lookout",982,-358,1.12,heading+80);
      put("breach",42,432,1.12,heading+97);
      put("barracks",169,399,1.12,heading+92);
      put("platform",863,353,1.12,heading+165);
      for(const [u,v,a] of [[730,-350,88],[1092,-335,79],[-75,393,63],[568,440,130]])put("steps",u,v,1.17,heading+a);
      for(const [u,v,size,angle] of [[-87,-426,1.02,0],[96,-456,.88,20],[361,-398,1.05,-13],[568,-450,.91,11],[789,-469,1.05,-17],[1022,-456,.93,23],[1116,-399,.84,0],[-43,474,.97,30],[89,548,1.11,-14],[335,521,.9,17],[527,472,1.06,-21],[828,448,.95,12],[1011,550,1.1,-9],[1070,465,.91,20]])put("mangrove",u,v,size,heading+angle);
      for(const [u,v,size] of [[-90,344,.9],[-149,442,.83],[221,550,.82],[458,585,.88],[636,325,.8],[904,419,.9],[1086,380,.84],[1117,-286,.86]])put("river-shrub",u,v,size,heading+u%51);
      for(const [u,v] of [[122,494],[317,351],[529,354],[464,-245],[829,-274],[1097,86]])put("baobab",u,v,1.19,heading+v%80);
      for(const [u,v] of [[-46,299],[61,358],[223,361],[379,375],[471,490],[590,477],[642,386],[758,351],[949,360],[990,467],[1119,269],
        [1102,-139],[162,-256],[273,-302],[409,-386],[552,-256],[657,-286],[755,-230],[914,-303],[1029,-265]])put("mangrove",u,v,1.25,heading+u%40);
      put("baobab",1073,224,.96,heading-24);
      put("jetty",290,-431,.92,heading+90,1.35);put("jetty",696,414,.82,heading-90,1.2);
      put("canoe",273,-499,.76,heading+90);put("canoe",711,525,.7,heading-90);
      const door=30*fortScale,shiftX=sine*door,shiftY=-cosine*door*art.camera.pitch;
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time===null)return;
          const water=ground.waterMask(ctx,view),w=view.width;
          const dot=fieldSeaPixel(view,water);
          ctx.save();ctx.fillStyle="#d9f1dd";
          // 河口の流れを追って、短い反射が横に伸びて消える。
          for(let y=0;y<view.height;y++){
            const drift=time*(33+8*Math.sin(y*.6));
            for(let x=0;x<w;x++){
              if(!water[y*w+x])continue;
              const front=x-drift;
              const stream=Math.sin(y*.36+Math.sin(front*.041)*1.5+front*.046);
              if(stream>.87&&Math.cos(front*.087-y*.45)>.14){
                ctx.globalAlpha=.46+.17*Math.cos(y*.43+time);
                dot(ctx,x,y);
              }
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"fort-james",x+shiftX*scale,y+shiftY*scale,scale*fortScale);}
      };
    }
  });
})();
