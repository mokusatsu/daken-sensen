"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=.84;
  const {box,oval,rod,taper}=fieldShapes;

  // 菱形平面のガラス塔。敷居は正面 +y=0、塔身はその奥に置く。
  function portTower(){
    const p=[box(0,-22,2,20,12,2,"ash"),box(0,-21,5,17,13,3,"steel")];
    const yy=[-32,-28,-24,-20,-16,-12,-8,-4];
    const facet=[.06,.32,.65,1,1,.65,.32,.06];
    const glass=["steel","sky","sea","sky","sea","sky","steel","sky"];
    const diamond=(z,thick,span,materials)=>{
      for(let i=0;i<yy.length;i++)p.push(box(0,yy[i],z,Math.max(1,span*facet[i]),2,thick,
        typeof materials==="string"?materials:materials[i]));
    };
    const rim=(z,w,m)=>{
      for(const [x,y,ex,ey] of [[0,-34,-w,-18],[-w,-18,0,-2],[0,-2,w,-18],[w,-18,0,-34]])
        p.push(rod(x,y,z,ex,ey,z,1.1,m));
    };
    for(let z=9;z<105;z+=4){
      diamond(z+2,2,z<21?17:20,glass);
      if(z%12===9){
        p.push(box(0,-4,z+2,4,.7,.7,"iv"),box(-19,-20,z+2,.7,4,.7,"steel"));
      }
    }
    // 展望階は塔身より張り出し、ガラス帯を上下の太い縁で挟む。
    diamond(107,2,27,"deep");rim(107,27,"steel");
    diamond(113,4,28,["steel","sea","sky","sea","sky","sea","sky","steel"]);
    diamond(118,1.5,28,"steel");rim(118,28,"iv");
    diamond(122,1,22,"sea");
    p.push(rod(-20,-20,11,-20,-20,105,.8,"steel"),
      rod(20,-20,11,20,-20,105,.8,"steel"),
      rod(0,-3,10,0,-3,105,1,"steel"),
      rod(-12,-11,20,-3,-5,87,1.2,"iv"),
      rod(10,-25,23,3,-7,91,1.1,"sky"),
      box(0,-7,8,9,2,8,"deep"),box(0,-4,18,12,7,2,"sea"),
      box(-13,-8,13,2,4,13,"steel"),box(13,-8,13,2,4,13,"steel"),
      box(0,3,22,17,10,1,"steel"),box(0,-7,5,12,5,1,"tan"));
    for(const z of [28,60,92])rim(z,20,"steel");
    return p;
  }
  const portOffice=[box(0,-3,10,30,16,10,"iv"),box(0,-3,21,32,18,1,"sea"),
    box(0,14,9,8,1,8,"deep"),...[-22,-10,10,22].map(x=>box(x,14,13,3,1,5,"steel")),
    box(-16,-4,22,10,10,1,"iv")];
  const pierShelter=[box(0,0,18,35,14,2,"steel"),box(0,0,21,31,11,1,"iv"),
    ...[-29,-10,10,29].flatMap(x=>[rod(x,-11,0,x,-11,18,1.4,"steel"),rod(x,11,0,x,11,18,1.4,"steel")]),
    box(0,-10,7,10,2,7,"sea"),box(0,11,8,8,2,8,"deep")];
  const seaWall=[box(0,0,4,36,4,4,"ash"),box(0,0,9,38,5,1,"iv"),
    ...[-30,-15,0,15,30].map(x=>box(x,0,10,2,5,2,"steel"))];
  const bollard=[oval(0,0,2,5,5,2,"ash"),rod(0,0,2,0,0,13,2.5,"steel"),oval(0,0,13,4,4,2,"iv")];
  const parkPine=[rod(0,0,0,-2,0,25,3.2,"wood"),rod(-2,0,18,-14,-4,31,1.7,"wood"),
    rod(-2,0,19,13,6,30,1.8,"wood"),oval(-12,-3,32,16,12,7,"moss"),
    oval(13,5,33,18,13,8,"moss"),oval(-1,0,39,24,17,6,"lime")];
  const coastalPine=[rod(-5,0,0,-8,2,26,2.8,"wood"),rod(12,2,0,11,1,21,2.4,"wood"),
    rod(-8,2,21,-21,8,27,2,"wood"),oval(-23,7,29,15,12,7,"moss"),
    oval(1,-3,36,21,13,7,"lime"),oval(19,4,29,13,11,8,"moss")];
  const saltShrub=[oval(-10,0,7,13,9,7,"moss"),oval(11,4,8,14,10,8,"lime"),
    oval(0,-5,10,11,7,6,"moss"),rod(0,0,0,0,0,8,2,"wood")];
  const flowerIsland=[oval(0,0,2,26,14,2,"ash"),oval(0,0,4,23,12,1,"moss"),
    oval(-13,2,7,6,5,3,"red"),oval(2,-4,8,6,5,3,"gold"),
    oval(13,3,7,6,5,3,"apr")];
  const roseParterre=[oval(0,0,1,31,18,1,"tan"),oval(0,0,3,29,16,1,"moss"),
    oval(-19,-3,7,8,7,4,"red"),oval(17,5,6,9,6,3,"red"),
    oval(-1,0,7,10,8,4,"berry"),oval(7,-8,6,6,5,3,"apr"),
    oval(-8,8,6,6,5,3,"lime")];
  const pineGrove=[rod(-21,-8,0,-23,-6,31,2.5,"wood"),
    rod(0,5,0,-2,3,39,3,"wood"),rod(21,-4,0,23,-3,26,2.4,"wood"),
    oval(-24,-5,37,12,12,7,"moss"),oval(-5,5,43,16,13,8,"lime"),
    oval(17,-4,33,14,11,8,"moss"),oval(3,-13,34,14,9,6,"moss")];
  const duneGrass=[oval(0,0,2,13,9,2,"tan"),rod(-6,0,2,-9,2,13,1,"moss"),
    rod(1,-3,2,3,-5,16,1,"lime"),rod(7,2,2,9,5,12,1,"moss")];
  const bench=[box(0,-3,8,19,3,2,"wood"),box(0,4,15,19,2,7,"wood"),
    ...[-15,15].flatMap(x=>[box(x,-3,4,2,2,4,"steel"),box(x,4,6,2,2,6,"steel")])];
  const light=[box(0,0,2,4,4,2,"ash"),rod(0,0,3,0,0,31,1.6,"steel"),
    rod(0,0,30,8,0,30,1,"steel"),box(8,0,29,5,3,2,"iv")];
  const serviceCrane=[box(0,0,2,8,8,2,"ash"),rod(0,0,2,0,0,67,3,"steel"),
    rod(0,0,64,43,0,64,2.5,"red"),rod(40,0,64,40,0,30,1,"steel"),
    box(40,0,28,6,5,3,"red")];

  function makeTerrain(){
    const colors={paving:"#c5bdb0",joint:"#a6a7a0",lawn:"#8eaa74",garden:"#658e72",
      path:"#d1c9b3",beach:"#dec99e",sand:"#cdb88e",seawall:"#8e9a9c",
      sea:"#4b8c9c",foam:"#a3d1ca",shoal:"#77aeb0",deepsea:"#39798e",
      meadow:"#9eb787",heath:"#789965",service:"#909da0",shadow:"#657f70"};
    const wet=new Set(["sea","foam","shoal","deepsea"]),walkableMaterials=new Set(["paving","joint","lawn","garden","path","beach","sand","meadow","heath","service"]);
    const {noise}=createFieldTerrainGrid();
    function sample(u,v){
      const coarse=noise(u/137,v/109),grain=noise(u/18,v/24);
      const coast=-476+21*Math.sin(u/123)+14*(coarse-.5);
      if(v<coast-8){
        const depth=coast-v;
        return {z:-14,material:depth<23?"foam":depth<88?"shoal":depth<172?"sea":"deepsea"};
      }
      if(v<coast+14)return {z:-7,material:"beach"};
      let material=coarse>.54?"lawn":"garden",z=0;
      // 広場から塔の玄関まで太い舗装を通し、左右は芝地に戻す。
      const plaza=Math.max(Math.abs(u-176)-225,Math.abs(v)-157);
      if(plaza<0||Math.abs(v-25*Math.sin((u-285)/270))<55&&u<1100){
        const offset=(Math.floor(v/17)&1)*15;
        material=plaza< -23&&grain>.78?"joint":((u+offset)%37+37)%37<2?"joint":"paving";
      }
      if(v>186){
        material=coarse>.62?"meadow":grain>.56?"lawn":"garden";
        const promenade=365+34*Math.sin((u-110)/154);
        if(Math.abs(v-promenade)<19)material="path";
        const roseRing=((u-285)/165)**2+((v-282)/89)**2;
        if(roseRing<1.15&&roseRing>.82)material="path";
        else if(roseRing<=.82)material=grain>.53?"meadow":"garden";
        const mound=Math.max(0,1-Math.hypot((u-790)/310,(v-593)/200));
        if(v>435&&Math.abs(v-promenade)>24){
          z=3.5*Math.floor(mound*6);
          if(z>3.5)material=(mound*13)%2<.4?"shadow":coarse>.55?"heath":"meadow";
        }
        if(v>596)material=coarse>.56?"heath":"lawn";
      }
      if(v< -195){
        material=coarse>.56?"heath":"garden";
        if(v< -349)material=v<coast+48?"beach":"sand";
        if(Math.abs(v+286)<18)material="path";
        if(v< -344&&v>coast+51){
          z=3.5*Math.floor(Math.max(0,1-Math.abs(v+390)/74)*3);
          material=z>3.5?"heath":material;
        }
      }
      if(u>1010&&v< -180&&v>coast+52)material="service";
      if(Math.abs(v-coast-62)<6&&u>560)material="seawall";
      return {z,material};
    }
    return {base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
      isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,17,[.72,.84,.93,1,1.08,1.17,1.27],wet,"deepsea");}};
  }
  const terrain=makeTerrain(),fort=portTower();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:1,key:"chiba-city",place:"千葉市",
    name:"千葉ポートタワーとポートパークの海辺",site:"千葉市中央区・千葉ポートタワーと千葉ポートパーク",
    landmark:"菱形のガラス塔、展望階、正面の広場、人工海浜と松林",
    description:"ガラス張りの千葉ポートタワーの足元には、広々とした広場と松の緑が広がる。海浜へ向かうと、千葉港の水面が見える。",
    sources:[
      ["千葉ポートタワー｜塔の形・ガラス外壁・高さ","https://chiba-porttower.com/guide.php"],
      ["千葉ポートタワー｜正面玄関とビーチプラザの配置図","https://chiba-porttower.com/document/yatai_syutten.pdf#page=1"],
      ["千葉市｜ポートパーク管理平面図とバラ園・円形芝生広場","https://www.city.chiba.jp/keizainosei/keizai/kanko/documents/portpark_map.pdf#page=1"],
      ["千葉市｜ポートパークの人工海浜と周辺施設","https://www.city.chiba.jp/chuo/chiikizukuri/waterfront.html"],
      ["OpenStreetMap｜千葉ポートパーク","https://www.openstreetmap.org/#map=17/35.5963/140.1014"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const towerVolume=renderer.sculpt(fort.join(";"),1,1,{radius:36,height:128});
      const towerCanvas=document.createElement("canvas");
      renderer.drawStack(towerCanvas,towerVolume,heading);
      model("port-office",portOffice);model("pier-shelter",pierShelter);
      model("sea-wall",seaWall);model("bollard",bollard);model("park-pine",parkPine);
      model("coastal-pine",coastalPine);model("salt-shrub",saltShrub);model("flower-island",flowerIsland);
      model("rose-parterre",roseParterre);model("pine-grove",pineGrove);
      model("dune-grass",duneGrass);model("bench",bench);model("light",light);model("service-crane",serviceCrane);
      const put=(n,u,v,s=1,a=heading,stretch=1)=>scene.place(n,u,v,s,a,undefined,stretch);
      for(const [u,v,s] of [[182,-393,1.18],[278,-397,1.08],[400,-388,1.11],[529,-395,1.18]])put("park-pine",u,v,s);
      for(const [u,v,s] of [[176,516,1.16],[283,567,1.3],[430,523,1.15],[586,580,1.26],
        [755,535,1.19],[881,580,1.24],[1044,521,1.3],[1143,586,1.26],[-60,516,1.28]])put("park-pine",u,v,s);
      for(const [u,v,s] of [[618,-346,1.08],[746,-362,1.17],[887,-336,1.02],[1064,-345,1.08],
        [704,421,1.04],[843,432,1.1],[1010,414,1.07],[1199,436,1.19],
        [377,663,1.17],[660,687,1.24],[912,700,1.15],[1103,706,1.22]])put("coastal-pine",u,v,s);
      put("rose-parterre",285,279,1.13,heading+30);
      put("pine-grove",645,639,1.13,heading-18);
      put("pine-grove",1016,710,1.24,heading+12);
      for(const [u,v,s] of [[591,-414,.91],[715,-405,.92],[846,-403,1.04],[1013,-423,.98],
        [648,479,1.06],[791,471,.9],[920,495,.97],[1078,469,.93],[1178,527,1.02],
        [503,645,.98],[791,646,1.09],[1024,646,.95]])put("salt-shrub",u,v,s);
      for(const [u,v,s] of [[610,272,.93],[823,261,1.06],[1066,269,.97],[524,614,1.05],
        [788,716,.88],[1190,674,1.01]])put("flower-island",u,v,s);
      for(const [u,v] of [[121,460],[247,486],[384,451],[554,470],[728,468],[918,474],[1114,448]])put("bench",u,v,1.02,heading+90);
      for(const [u,v] of [[152,295],[341,299],[535,296],[762,298],[969,300],[1145,297],
        [280,-225],[565,-223],[842,-227],[1051,-225]])put("light",u,v,1.1);
      put("port-office",1125,-388,1.1,heading+90);
      put("pier-shelter",934,-368,1.05,heading+90);
      put("pier-shelter",650,-381,.86,heading+90);
      for(const [u,v] of [[609,-402],[701,-401],[791,-399],[1076,-475],[1191,-481]])put("bollard",u,v,.91);
      for(const [u,v] of [[690,-439],[779,-436],[868,-438],[950,-443]])put("sea-wall",u,v,.89,heading+90);
      put("service-crane",1215,-369,1.08,heading);
      for(const [u,v] of [[75,-423],[166,-431],[335,-448],[468,-449],[561,-439],[962,-462],[1084,-445]])put("dune-grass",u,v,1.03);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#d5eef0";
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const phase=(y*.72+x*.12-time*27+5*Math.sin(x*.036))%91;
            if((phase+91)%91<2.1&&Math.sin(x*.31+y*.14)>.05){ctx.globalAlpha=.28;dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){
          let canvas=towerCanvas;
          if(ctx.fortCut){
            canvas=document.createElement("canvas");
            renderer.drawStack(canvas,towerVolume,heading,{removeBottom:Math.floor(towerVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const s=scale*fortScale;
          ctx.drawImage(canvas,Math.round(x-towerVolume.frameHalf*s),Math.round(y-towerVolume.floor*s),
            Math.round(canvas.width*s),Math.round(canvas.height*s));
        }};
    }},24));
})();
