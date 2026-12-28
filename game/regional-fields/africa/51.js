"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 斜めに組んだ脚、巻上げ車、坑口を一体にしてキンバリーの坑口櫓を作る。
  function kimberleyHeadgear(){
    const p=[oval(0,0,2,33,27,3,"slate"),box(0,-5,8,26,18,8,"clay"),
      box(0,20,10,10,2,11,"deep"),box(0,22,21,15,4,2,"tan"),
      box(0,-6,18,28,20,2,"steel"),box(0,-6,22,24,14,2,"red"),
      rod(-25,-12,4,-7,-5,54,2.1,"steel"),rod(25,-12,4,7,-5,54,2.1,"steel"),
      rod(-25,8,4,-7,-5,54,2.1,"steel"),rod(25,8,4,7,-5,54,2.1,"steel"),
      rod(-7,-5,54,7,-5,54,2.3,"steel"),rod(-9,-5,48,9,-5,48,1.5,"steel"),
      oval(0,3,49,11,2,10,"gold"),oval(0,4,49,7,1,6,"deep"),
      rod(-9,3,49,9,3,49,1.2,"iv"),rod(0,3,40,0,3,60,1.1,"iv"),
      rod(-30,-10,5,30,-10,5,1.1,"ink"),rod(-29,11,5,29,11,5,1.1,"ink")];
    for(const x of [-21,-11,0,11,21]){
      p.push(rod(x,-10,7,x*.28,-5,48,1,"steel"),rod(x,8,7,x*.28,-5,48,1,"steel"));
    }
    return p;
  }

  const spoilHeap=[oval(0,0,3,33,25,5,"clay"),oval(-10,5,10,23,17,9,"clay"),
    oval(12,-5,11,21,18,11,"ash"),oval(2,7,19,18,13,8,"slate"),rod(-29,-11,5,26,-11,7,1.3,"tea")];
  const oreCart=[box(0,0,5,23,11,5,"wood"),box(0,0,11,19,8,8,"slate"),
    oval(-13,-8,4,5,3,5,"ink"),oval(-13,8,4,5,3,5,"ink"),oval(13,-8,4,5,3,5,"ink"),oval(13,8,4,5,3,5,"ink"),
    box(0,0,18,18,7,2,"ash"),rod(-17,0,13,17,0,13,1,"steel")];
  const railBay=[box(0,0,3,33,12,3,"ash"),rod(-32,-5,7,32,-5,7,1.1,"steel"),
    rod(-32,5,7,32,5,7,1.1,"steel"),...[-28,-18,-8,2,12,22].flatMap(x=>[box(x,0,5,2,14,2,"wood")]),
    box(0,15,7,12,3,8,"red"),box(0,18,12,8,1,5,"deep")];
  const mineOffice=[box(0,-3,10,31,17,10,"tan"),box(0,-3,21,34,20,2,"clay"),
    box(0,-3,24,29,14,2,"red"),box(0,14,11,9,2,9,"deep"),
    ...[-19,0,19].flatMap(x=>[box(x,15,16,3,1,7,"sky"),box(x,16,23,4,1,2,"iv")]),
    box(-22,-4,19,7,7,12,"tan"),box(-22,-4,31,8,8,2,"red")];
  const corrugatedShed=[box(0,0,7,30,15,7,"steel"),box(0,0,16,33,18,2,"iv"),
    box(0,0,19,29,13,1,"sea"),box(0,13,8,7,1,8,"deep"),
    rod(-25,-10,5,-25,-10,24,1.1,"steel"),rod(25,-10,5,25,-10,24,1.1,"steel")];
  const viewingPlatform=[box(0,0,3,31,19,3,"slate"),box(0,0,7,28,16,2,"ash"),
    box(0,16,10,28,2,4,"wood"),rod(-25,15,9,-25,15,23,1,"steel"),rod(25,15,9,25,15,23,1,"steel"),
    rod(-25,15,22,25,15,22,1,"steel"),rod(-8,15,9,-8,15,21,.8,"steel"),rod(8,15,9,8,15,21,.8,"steel")];
  const mineLamp=[oval(0,0,2,10,8,3,"slate"),rod(0,0,4,0,0,25,1.2,"steel"),
    box(0,0,22,9,3,5,"iv"),box(0,2,22,6,1,2,"gold")];
  const dryAcacia=[rod(0,0,0,1,0,27,2.8,"wood"),rod(1,0,17,-13,4,34,1.8,"tea"),rod(1,0,20,14,-5,37,1.8,"wood"),
    oval(-14,4,35,18,13,8,"moss"),oval(14,-5,38,19,14,9,"lime"),oval(1,8,42,17,12,8,"moss")];
  const veldBush=[oval(0,0,3,17,13,3,"moss"),oval(-9,3,9,13,10,7,"tea"),
    oval(9,-3,10,14,10,8,"lime"),rod(0,0,2,1,0,17,1.1,"wood")];
  const signalPost=[rod(0,0,0,0,0,25,1.3,"wood"),box(0,0,19,9,2,5,"iv"),box(0,2,19,6,1,2,"red"),
    oval(0,0,3,8,7,3,"slate")];

  const colors={veld:"#93a257",dry:"#b3a45d",dust:"#cf9d61",road:"#b8774c",track:"#775c4a",
    spoil:"#b37b55",ochre:"#c58b5a",clay:"#9d654a",rim:"#7d6253",face:"#6b5b56",slate:"#505b62",
    tailing:"#9c8a69",scrub:"#66814b",shade:"#495f49",mineWater:"#315f70",glint:"#87b7b4"};
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["mineWater","glint"]);
  const museum=fieldStreet(600,-323,8), depot=fieldStreet(1093,202,105);
  const eastRail=fieldStreet(842,343,Math.atan(.17)*180/Math.PI);
  const northRail=fieldStreet(780,-288,Math.atan(.12)*180/Math.PI);
  const westRail=fieldStreet(42,276,Math.atan(-.12)*180/Math.PI);
  function sample(u,v){
    const broad=noise(u/104,v/83),grain=noise(u/14,v/18);
    const pit=Math.pow((u-354)/267,2)+Math.pow((v-397)/170,2);
    const access=Math.abs(v-52*Math.sin((u-85)/174)+16*Math.cos(u/57));
    const street=museum.across(u,v),side=depot.across(u,v);
    const westSpur=Math.abs(westRail.across(u,v)),eastSpur=Math.abs(eastRail.across(u,v)),northSpur=Math.abs(northRail.across(u,v));
    if(u>0&&u<1100&&v>-205&&v<205){
      return {z:0,material:access<15?"road":access<29?"dust":grain>.7?"veld":"dry"};
    }
    if(pit<1){
      if(pit<.235)return {z:-49,material:grain>.7?"glint":"mineWater"};
      const step=Math.floor((1-pit)*7);
      const band=((Math.floor((1-pit)*29)+Math.floor((u+v)/33))%3+3)%3;
      return {z:-7-step*7,material:band===0?"ochre":band===1?"face":"rim"};
    }
    if(u<202&&v>222&&v<337&&westSpur<10)return {z:0,material:"track"};
    if(u>754&&u<968&&v>242&&v<440&&eastSpur<10)return {z:0,material:"track"};
    if(u>720&&u<970&&v<-202&&v>-354&&northSpur<10)return {z:0,material:"track"};
    if(u>211&&u<1107&&street>=-116&&street<27 || depot.along(u,v)>-81&&depot.along(u,v)<325&&side>-116&&side<27){
      const distance=v<0?Math.abs(street):Math.abs(side);
      return {z:0,material:distance<13?"road":distance<26?"dust":grain>.65?"dry":"tailing"};
    }
    const outer=Math.max(-v-(321+57*Math.sin((u-81)/123)+36*broad),v-(391+63*Math.cos((u-127)/111)),
      -u-(106+41*Math.sin(v/73)),u-(1174+43*Math.cos(v/87)));
    let z=0,material=grain>.73?"veld":broad>.52?"dry":"scrub";

    if(outer>0){
      z=Math.floor((outer+31*broad)/43)*7;
      material=outer<35?"tailing":broad>.58?"shade":"scrub";
    }
    if(v>242&&pit>1.05&&pit<1.54){
      const piles=Math.sin((u*.51-v*.34)/23)+.34*grain;
      material=piles>.62?"spoil":piles<-.6?"tailing":grain>.54?"dry":"veld";
      z=Math.max(z,Math.floor((v-235)/104)*3.5);
    }
    if(Math.abs(u-791-v*.18+31*Math.sin(v/86))<11&&v>210)material="track";
    return {z,material};
  }
  const terrain={base:"land",color:colors.veld,colors,features:[],sample,
    walkableMaterials:new Set(["veld","dry","dust","road","track","spoil","ochre","clay","rim","face","slate","tailing","scrub","shade"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,403,31,[.73,.84,.94,1,1.08,1.17,1.26],wet,"slate");}};

  const fort=kimberleyHeadgear(),fortScale=1.46;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:51,key:"south-africa",place:"南アフリカ",
    name:"キンバリー、ビッグホールとダイヤモンド坑の櫓",
    site:"北ケープ州キンバリー。ビッグホールの展望縁、鉱山博物館の坑口櫓と古い鉄道設備を一つの地形にまとめた。",
    landmark:"手掘り露天掘りの階段状の壁面と水をためた底、巻上げ車のある坑口櫓、線路・鉱車・鉱山博物館の建物",
    description:"キンバリーの大きな穴は、手で掘られた採掘場の跡だ。縁の線路をたどる鉱車のそばには、地下へ人と道具を下ろした巻上げ櫓が立っている。",
    sources:[
      ["The Big Hole 公式｜展望台、見学路とキンバリー鉱山博物館","https://thebighole.com/visitors-info/"],
      ["South African Tourism｜手掘りのビッグホールと鉱山博物館","https://www.southafrica.net/gl/en/travel/article/the-diamond-rush-brought-to-life-at-the-kimberley-mine-museum"],
      ["South African Tourism 資料｜坑口櫓、鉱山設備と水をためた露天掘り","https://live.southafrica.net/media/306718/tourism-tuesdays-270824.pdf#page=16"],
      ["南アフリカ政府年鑑｜キンバリーのピックとシャベルで掘られたビッグホール","https://www.gov.za/sites/default/files/gcis_document/202403/yb2023.pdf#page=214"],
      ["OpenStreetMap｜キンバリー、ビッグホール周辺","https://www.openstreetmap.org/#map=15/-28.738/24.764"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.shade,art.camera.pitch);
      const place=(name,parts,spots)=>{model(name,parts);for(const [u,v,s,a=0] of spots)scene.place(name,u,v,s,heading+a);};
      model("kimberley-headgear",fort);
      place("鉱山のずり山",spoilHeap,[[-105,-327,1.48,17],[92,-478,1.41,42],[712,-471,1.52,93],[1004,-470,1.46,119],[1113,310,1.49,143],[797,621,1.44,100],[-98,521,1.48,24]]);
      place("鉱山博物館の事務棟",mineOffice,[museum.lot(-32,-69,1.42),museum.lot(414,-68,1.31),depot.lot(233,-68,1.36)]);
      place("波板の選鉱小屋",corrugatedShed,[museum.lot(-305,-66,1.36),museum.lot(228,-71,1.31),depot.lot(21,-65,1.29)]);
      place("坑縁の展望台",viewingPlatform,[[657,273,1.33,91],[134,275,1.26,49],[801,522,1.28,108]]);
      place("引込線",railBay,[eastRail.lot(-38,0,1.26),northRail.lot(1,0,1.28)]);
      place("石炭を積んだ鉱車",oreCart,[eastRail.lot(55,0,1.21),westRail.lot(6,0,1.19),northRail.lot(104,0,1.17)]);
      place("坑縁の灯火",mineLamp,[[591,286,1.2,87],[750,407,1.2,101],[60,309,1.17,53],[1115,-198,1.19,132]]);
      place("線路脇の信号",signalPost,[[1005,220,1.16,91],[952,-305,1.14,117],[1076,335,1.17,140]]);
      place("乾いたアカシア",dryAcacia,[[-146,-213,1.44,15],[-42,-483,1.35,32],[212,-531,1.42,59],[466,-549,1.34,76],[864,-488,1.46,109],[1194,-218,1.38,145],[1247,138,1.44,153],[1004,516,1.37,128],[600,684,1.46,84],[170,648,1.4,39],[-141,413,1.43,24]]);
      place("ベルドの低木",veldBush,[[-131,330,1.34,22],[-41,584,1.27,35],[130,679,1.36,47],[368,700,1.28,64],[587,672,1.37,83],[992,563,1.29,123],[1205,348,1.36,144],[1181,-273,1.28,134],[1105,-534,1.36,113],[612,-566,1.27,82],[331,-565,1.34,59]]);
      const field={...scene,terrain:land,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"kimberley-headgear",x,y,scale*fortScale);}};
      const waterCells=new WeakMap();
      function centers(view,mask){
        if(waterCells.has(view))return waterCells.get(view);
        const cells=[],step=3.5*view.scale;
        let totalX=0,totalY=0;
        for(let row=0,y=0;y<view.height;row++){
          const bottom=Math.min(view.height,Math.round((row+1)*step));
          for(let col=0,x=0;x<view.width;col++){
            const right=Math.min(view.width,Math.round((col+1)*step)),cx=(x+right)>>1,cy=(y+bottom)>>1;
            if(mask[cy*view.width+cx]){cells.push([cx,cy]);totalX+=cx;totalY+=cy;}
            x=right;
          }
          y=bottom;
        }
        const result={cells,cx:totalX/Math.max(1,cells.length),cy:totalY/Math.max(1,cells.length)};
        waterCells.set(view,result);return result;
      }
      return {...field,paintMotion(ctx,view,time){
        if(time===null)return;
        const mask=land.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),{cells,cx,cy}=centers(view,mask);
        ctx.save();
        // 水マスクの3.5格子の中心だけを使い、坑底で読める同心円を描く。
        for(const [x,y] of cells){
          const distance=Math.hypot(x-cx,(y-cy)*2.08);
          const phase=((distance-time*15)%29+29)%29;
          if(phase>2.35&&phase<25.8)continue;
          ctx.fillStyle=phase<2.35?"#c9e0d0":"#73a6a8";
          ctx.globalAlpha=phase<2.35?.69:.35;
          dot(ctx,x,y);
        }
        ctx.restore();
      }};
    }
  },61));
})();
