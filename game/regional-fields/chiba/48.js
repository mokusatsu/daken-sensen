"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.12;
  const {noise}=createFieldTerrainGrid();
  const water=new Set(["harbor","channel","tidepool","wetTile"]);
  const colors={harbor:"#538a9f",channel:"#427b91",tidepool:"#6b9eaa",swash:"#a8a793",
    sandbar:"#b9aa84",shoreGrass:"#7e9164",dockFace:"#7e898b",dockCap:"#c8c3b2",
    boardwalk:"#c19d78",boardJoint:"#9e886e",pier:"#abaea3",paving:"#cbb7a3",
    grout:"#b09e90",plaza:"#d7c9b5",rim:"#b2aa9f",wetTile:"#79a6ae",
    lawn:"#9cad74",shortGrass:"#a5b381",pineFloor:"#718c67",mulch:"#8c896c",
    asphalt:"#959998",stripe:"#e6decb",court:"#8dad9e",courtPaint:"#dcd5c6"};

  const mouth=[[-1100,-289],[258,-282],[420,-239],[600,-240],[688,-291],
    [739,-407],[858,-410],[959,-351],[1128,-362],[2050,-363]];
  const island=[[100,-548],[154,-584],[298,-606],[388,-569],[431,-511],[425,-435],
    [393,-398],[350,-379],[282,-397],[173,-412],[116,-451]];
  function shoreline(u){
    for(let i=1;i<mouth.length;i++){
      const [x,y]=mouth[i-1],[a,b]=mouth[i];
      if(u<=a)return y+(b-y)*(u-x)/(a-x);
    }
    return mouth.at(-1)[1];
  }
  function nearest(u,v,points,loop=false){
    let best=Infinity,inside=false;
    for(let i=loop?0:1;i<points.length;i++){
      const [x,y]=points[i?i-1:points.length-1],[a,b]=points[i];
      const du=a-x,dv=b-y,t=Math.max(0,Math.min(1,((u-x)*du+(v-y)*dv)/(du*du+dv*dv)));
      best=Math.min(best,(u-x-t*du)**2+(v-y-t*dv)**2);
      if(loop&&(y>v)!==(b>v)&&u<x+(a-x)*(v-y)/(b-y))inside=!inside;
    }
    return (inside?-1:1)*Math.sqrt(best);
  }
  const switchbackWalk=[[817,-328],[856,-286],[886,-184],[874,-82],[849,30]];
  const coastAccess=[[449,-206],[462,-138],[465,-49],[452,23]];
  const seasideDining=[[719,-211],[716,-177],[648,-118],[625,-49],[608,13]];
  const gardenWalk=[[277,35],[327,131],[344,228],[404,315],[493,334],[571,305],
    [668,279],[749,210],[767,113],[826,30]];
  const gateToPines=[[404,315],[379,353],[350,376],[303,412],[282,416]];
  const pathToCourt=[[668,279],[761,306],[820,306],[838,346]];
  const islandWalk=[[154,-497],[195,-477],[278,-456],[329,-419],[355,-397]];
  const hallApproach=[[64,0],[155,-23],[287,-19],[454,14],[597,20],[779,40],[926,16],[1280,44],[1810,89]];
  const parkingAccess=[[946,-204],[908,-168],[876,-137]];
  const clubApproach=[[287,-19],[272,-123],[241,-182]];
  const bridgeLanding=[[807,-328],[824,-333],[850,-311]];

  function sample(u,v){
    const n=noise(u/107,v/94),grain=noise(u/22+3,v/18),edge=v-shoreline(u);
    if(edge< -9){
      const islandEdge=nearest(u,v,island,true)+(grain-.5)*10;
      if(islandEdge<0){
        const path=nearest(u,v,islandWalk);
        return {z:0,material:path<12?"paving":islandEdge> -16?"sandbar":n>.43?"lawn":"shoreGrass"};
      }
      if(islandEdge<28+11*grain&&u<386){
        return {z:-7,material:islandEdge<11?"sandbar":"swash"};
      }
      if(islandEdge<65+(n-.5)*24||edge> -21){return {z:-14,material:"tidepool"};}
      return {z:-14,material:(n>.54&&v< -312)||u>950?"harbor":"channel"};
    }
    if(edge<3)return {z:-7,material:(u+2000)%25<5?"dockCap":"dockFace"};
    if(edge<17)return {z:-7,material:"dockCap"};
    const buildingPad=Math.abs(u-240)<39&&Math.abs(v+220)<26||Math.abs(u-719)<43&&Math.abs(v+238)<28;
    if(edge<62&&v< -190&&!buildingPad){
      const plank=Math.trunc((edge+24)/8.5);
      return {z:edge<38?-7:-3.5,material:edge<22||edge>35&&edge<40?"dockCap":
        (edge+24)%8.5<1.8||(u+2600+(plank%3)*15)%47<3?"boardJoint":"boardwalk"};
    }
    let material=n>.49?"lawn":"shortGrass",z=0;
    if(edge<73&&v< -189)material="pier";
    if(nearest(u,v,hallApproach)<30||Math.hypot((u-56)*.6,v*.82)<97){
      material=(u+v+1800)%51<3?"grout":"plaza";
    }
    if(nearest(u,v,switchbackWalk)<18)material="plaza";
    if(nearest(u,v,coastAccess)<13||nearest(u,v,seasideDining)<14)material="paving";
    if(nearest(u,v,gardenWalk)<17||nearest(u,v,gateToPines)<12||nearest(u,v,pathToCourt)<11)material="paving";
    const splash=Math.hypot((u-557)*.87,(v-270)*1.13);
    if(splash<80){
      material=splash>72?"rim":(u-v+1500)%31<3?"grout":"paving";
      if(splash<39)material=splash>35?"grout":"wetTile";
    }
    const parking=Math.max(Math.abs((u-1017)/1.09)-93,Math.abs(v+206)-44);
    if(parking<0){
      material=parking>-5?"rim":"asphalt";
      if(Math.abs(v+206)>18&&(u+1008)%24<3)material="stripe";
    }
    if(nearest(u,v,parkingAccess)<12)material="asphalt";
    const coastLawn=Math.hypot((u-699)*.64,v+224);
    if(coastLawn<72&&material==="shortGrass")material="lawn";
    const sports=Math.max(Math.abs((u-913)/1.18)-82,Math.abs(v-376)-52);
    if(sports<0){
      const arc=Math.abs(Math.hypot((u-960)*.79,v-376)-36)<2.2&&u<960;
      const key=u>930&&Math.abs(Math.abs(v-376)-15)<2||Math.abs(u-930)<2&&Math.abs(v-376)<15;
      material=sports> -3||arc||key?"courtPaint":"court";
    }
    const groveLimit=367+34*Math.sin(u/134)-19*Math.sin(u/73);
    if(v>groveLimit&&sports>15&&nearest(u,v,gateToPines)>20){
      z=3.5*Math.min(5,Math.floor((v-groveLimit)/24));
      material=n>.58?"pineFloor":n>.42?"lawn":"mulch";
    }
    const clubPath=nearest(u,v,clubApproach);
    if(clubPath<13)material="paving";
    const landing=nearest(u,v,bridgeLanding);
    if(landing<14)material="plaza";
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.plaza,colors,sample,features:[],
    isWater:(u,v)=>water.has(sample(u,v).material),
    walkableMaterials:new Set(Object.keys(colors).filter(material=>!water.has(material))),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,21,[.74,.84,.93,1,1.08,1.17,1.24],water,"channel");}};

  // 白い客室棟はガラスの下階より張り出し、海側には手すりのあるテラスが続く。
  const club=[box(-11,-6,1.5,40,29,1.5,"ash"),box(-15,-9,11,32,23,9,"steel"),
    box(-15,-7,29,36,22,9,"iv"),box(-15,-10,40,37,27,2.4,"steel"),
    box(-12,-18,43,31,15,1.7,"ash"),box(35,1,11,17,17,10,"iv"),
    box(35,1,22,19,19,1.8,"deep"),box(35,2,24,16,16,1.35,"tan"),
    box(35,19,12,12,1.3,7.2,"tea"),box(37,-17,11,9,1,6,"slate"),
    rod(20,18,29,51,18,29,1,"steel"),rod(51,-13,29,51,18,29,1,"steel"),
    rod(20,18,24,20,18,29,.95,"steel"),rod(36,18,24,36,18,29,.95,"steel"),
    rod(51,18,24,51,18,29,.95,"steel"),rod(51,-13,24,51,-13,29,.95,"steel"),
    box(35,20,4,11,3,1.8,"ash"),box(34,18,12,5,1.3,7,"deep"),
    box(-3,24,1.5,16,5,1.5,"tan"),box(-3,21,11,11,1.3,9,"deep"),
    box(-3,24,21,13,5,1.5,"iv"),rod(-14,25,1,-14,25,21,1.4,"iv"),
    rod(9,25,1,9,25,21,1.4,"iv"),
    box(-19,-34,23,23,7,1.25,"tan"),rod(-41,-41,30,5,-41,30,1.1,"steel"),
    rod(-41,-41,30,-41,-29,30,1.1,"steel"),rod(5,-41,30,5,-29,30,1.1,"steel"),
    box(-45,15,10,9,1.25,7,"sea"),box(22,15,10,6,1.4,7,"sea"),
    box(-9,15,29,35,1.15,1,"ash"),rod(-44,-31,39,18,-31,39,1.2,"iv"),
    box(19,-34,7,8,2,4,"deep"),box(-44,-25,30,6,1.5,6,"sky")];
  for(const [x,width] of [[-41,7],[-23,7],[-5,6],[11,5]]){
    club.push(box(x,16,30,width,1.6,6,"slate"),box(x,17,31,width-1,1,4,"sky"),
      box(x,-31,30,width,1,6,"sea"),rod(x,-41,23,x,-41,30,.9,"steel"));
  }
  for(const x of [-38,-35,-32,-29,-26,-23,16,19,22])club.push(rod(x,17,3,x,17,20,.9,"tea"));

  function redBridge(){
    const parts=[];
    const course=[[-34,0,2.25],[-28,0,4.9],[-23,0,8.9],[-13,0,12.8],[-4,0,13.3],
      [5,0,13.1],[15,0,10.6],[24,0,6.1],[30,0,4.9],[31,1.4,4.6],
      [31,4.4,3.9],[26.5,4.4,3.35],[26.5,9,2.7],[33,9,2.2]];
    for(let i=1;i<course.length;i++){
      const [x,y,z]=course[i-1],[a,b,c]=course[i],length=Math.hypot(a-x,b-y);
      const nx=(b-y)/length,ny=(x-a)/length;
      parts.push(rod(x,y,z-.58,a,b,c-.58,1.4,"red"),rod(x,y,z+.3,a,b,c+.3,.94,"clay"));
      for(const offset of [-1.42,1.42]){
        parts.push(rod(x+nx*offset,y+ny*offset,z,a+nx*offset,b+ny*offset,c,.53,"red"),
          rod(x+nx*offset,y+ny*offset,z+1.58,a+nx*offset,b+ny*offset,c+1.58,.36,"red"));
        const posts=Math.ceil(length/2.35);
        for(let j=0;j<posts;j++){
          const t=j/posts,px=x+t*(a-x)+nx*offset,py=y+t*(b-y)+ny*offset,h=z+t*(c-z);
          parts.push(rod(px,py,h,px,py,h+1.58,.33,"red"));
        }
      }
    }
    parts.push(box(-23,0,.4,1.25,1.5,.5,"ash"),rod(-23,0,.1,-23,0,7.5,1.04,"iv"),
      rod(-23,0,6.7,-23,1.4,8.6,.67,"iv"),rod(-23,0,6.7,-23,-1.4,8.6,.67,"iv"),
      box(16,0,.42,1.42,1.5,.6,"ash"),rod(16,0,.1,16,0,9.6,1.15,"iv"),
      rod(16,0,8.5,16,-1.5,10.5,.68,"iv"),rod(16,0,8.5,16,1.5,10.5,.68,"iv"),
      rod(29,0,1.6,29,0,4.6,.71,"ash"),rod(31,4.4,1.6,31,4.4,3.6,.67,"ash"),
      rod(26.5,4.4,1.5,26.5,4.4,3.2,.64,"ash"),box(33.5,9,1.8,1.45,1.8,.32,"ash"));
    return parts;
  }
  const cafe=[box(-2,0,1,26,17,1.5,"ash"),box(-2,-2,11,24,15,9,"steel"),
    box(-2,-3,21,27,17,2,"charcoal"),rod(-29,-16,25,25,-16,25,1.35,"slate"),
    rod(-29,-16,25,-29,13,22,1.5,"slate"),rod(25,-16,25,25,13,22,1.5,"slate"),
    box(-1,13,11,21,1.6,7,"sea"),box(-7,14,10,6,1,8,"deep"),
    box(24,-3,11,1,12,6,"sky"),box(-3,-18,11,16,1,3,"deep"),
    box(-4,20,17,24,6,1.3,"wood"),rod(-27,24,1,-27,24,17,1.2,"wood"),
    rod(19,24,1,19,24,17,1.2,"wood"),box(0,23,1,19,4,1,"tan")];
  const pavilion=[box(-6,-3,1.5,27,17,1.5,"ash"),box(-10,-6,9,20,14,8,"iv"),
    box(-18,9,10,8,1.1,6.5,"deep"),box(2,9,11,7,1.1,6,"sky"),
    box(-7,-21,12,17,1,3,"steel"),box(-31,-5,12,1,7,4,"slate"),
    rod(-31,10,19,20,10,25,4,"deep"),rod(-31,-14,19,20,-14,25,4,"slate"),
    rod(-32,-14,21,-32,14,21,2.4,"steel"),rod(20,-15,26,20,16,26,2.2,"steel"),
    box(16,-5,17,8,15,6,"wood"),box(17,6,11,6,1.3,6,"deep"),
    box(1,15,1,13,5,1,"tan")];
  for(let x=-31;x<=20;x+=3)pavilion.push(box(x,0,22+(x+31)*.12,2,16,1.2,"steel"));
  const fishingBoat=[oval(-4,0,3,31,10,3,"sea"),oval(-5,0,5,30,9,2,"iv"),
    rod(23,-6,6,34,0,8,2,"iv"),rod(34,0,8,23,6,6,2,"iv"),box(-22,0,6,10,8,1.1,"steel"),
    box(-4,0,10,8,6,5,"iv"),box(-4,0,15,9,7,1.4,"steel"),box(5,0,12,1,4.5,2.4,"deep"),
    box(-3,6,12,5,1,2.4,"sky"),box(-3,-6,12,5,1,2.4,"sky"),box(-13,0,10,1,3,3,"deep"),
    rod(-5,0,16,-5,0,29,1,"slate"),rod(-12,0,24,2,0,24,.9,"steel"),
    box(-23,-4,8,4,3,2,"tan"),box(14,3,8,6,2,2,"sea"),rod(-34,0,5,-34,0,1,1,"deep")];
  const oldPine=[rod(0,0,0,4,0,22,4.7,"wood"),rod(4,0,22,-2,1,44,3.1,"wood"),
    rod(2,0,20,-20,2,31,2.2,"wood"),rod(-20,2,31,-36,5,37,1.6,"tea"),
    rod(1,0,27,25,-4,39,2.2,"wood"),rod(-2,1,39,-9,1,55,1.9,"tea"),
    oval(-36,5,38,21,10,6,"moss"),oval(-16,2,40,18,11,7,"moss"),
    oval(23,-3,42,19,12,8,"moss"),oval(31,-4,46,13,10,5,"lime"),
    oval(-9,1,57,23,14,7,"moss"),oval(-9,-3,61,17,11,5,"lime")];
  const youngerPine=[rod(0,0,0,-7,2,29,3.6,"wood"),rod(-7,2,29,-1,0,47,2.8,"wood"),
    rod(-7,2,23,-26,7,33,1.8,"wood"),rod(-3,1,29,25,-7,42,2,"wood"),
    oval(-26,7,35,15,9,6,"moss"),oval(20,-6,44,17,9,6,"moss"),
    oval(31,-8,42,11,8,6,"lime"),oval(-1,0,48,17,11,7,"lime"),
    oval(-13,3,45,18,10,6,"moss")];
  const tallPine=[rod(0,0,0,0,-2,34,3.8,"wood"),rod(0,-2,34,3,0,55,2.7,"wood"),
    rod(0,-2,24,21,4,39,1.8,"wood"),rod(1,-1,33,-20,0,40,1.8,"wood"),
    oval(22,4,41,14,9,7,"lime"),oval(-18,0,43,16,11,7,"moss"),
    oval(5,0,57,18,10,8,"moss"),oval(-3,-7,52,18,10,6,"lime")];
  const flowers=[oval(-15,5,9,14,11,8,"moss"),oval(6,-6,13,17,12,10,"moss"),
    oval(23,5,11,13,8,7,"lime"),oval(-14,3,16,5,4,2.5,"pink"),
    oval(19,6,16,5,3.5,2.4,"pink"),oval(5,-5,23,6,5,2.8,"berry"),
    oval(-23,0,13,5,4,2,"iv"),oval(33,2,10,4,3,2,"pink"),oval(1,7,13,3,3,2,"iv")];
  const saltGrass=[oval(-18,1,5,13,9,4,"moss"),oval(13,4,5,12,9,4,"lime"),
    rod(-9,-2,1,-12,-5,19,1.05,"lime"),rod(-3,3,1,-6,8,22,1.05,"moss"),
    rod(13,-4,1,16,-4,20,1.2,"lime"),rod(15,4,1,23,7,16,1.1,"moss"),
    oval(-6,8,23,2.4,2,3,"tan"),oval(16,-4,21,2.4,2,3,"tan"),oval(24,8,2,10,5,2,"ash")];
  const hoop=[box(-2,4,1,7,5,1.3,"ash"),rod(-4,5,1,-4,5,21,1.8,"slate"),
    rod(-4,5,20,0,-1,24,1.2,"steel"),box(0,0,24,7,1,4,"iv"),
    box(0,-1,23,2.7,1,1.8,"deep"),rod(-3,-5,21,3,-5,21,1,"red"),
    rod(-3,-2,21,-3,-5,21,.8,"red"),rod(3,-2,21,3,-5,21,.8,"red"),oval(0,-4,19,2,2,2,"iv")];
  const quayRail=[rod(-21,0,1,-21,0,15,1.3,"slate"),rod(0,0,1,0,0,15,1.2,"slate"),
    rod(25,0,1,25,0,15,1.3,"slate"),rod(-21,0,14,25,0,14,1.3,"slate"),
    rod(-21,0,7,25,0,7,.8,"steel"),box(-9,3,7,10,3,1.2,"tan"),rod(-16,4,1,-16,4,7,1.2,"steel"),
    rod(-2,4,1,-2,4,7,1.2,"steel"),box(22,-1,2,5,3,1.3,"ash")];
  const pierGuide=[box(0,0,2,12,6,2,"ash"),rod(-7,0,2,-7,0,22,1.35,"steel"),
    rod(7,0,2,7,0,22,1.35,"steel"),box(0,0,18,10,2,6,"deep"),
    box(0,2,18,8,1,4,"iv"),box(-4,3,18,2,1,3,"sea")];
  const pinePlaque=[oval(-13,2,2.5,9,6,2.5,"ash"),oval(10,3,3,11,7,3,"slate"),
    rod(-8,0,1,-8,0,20,1.15,"wood"),rod(7,0,1,7,0,20,1.15,"wood"),
    box(0,0,18,11,1.5,6,"iv"),box(0,2,20,7,1,1.1,"deep"),box(0,2,16,7,1,1.1,"slate")];
  const lowPine=[rod(0,0,0,-7,2,21,4,"wood"),rod(-6,2,19,-27,2,26,2.1,"wood"),
    rod(-7,2,18,10,-4,32,2.4,"tea"),rod(6,-3,29,24,-9,34,1.8,"wood"),
    oval(-24,2,29,19,11,8,"moss"),oval(4,-3,36,19,10,7,"moss"),
    oval(27,-8,35,13,9,6,"lime"),oval(-17,7,34,11,7,5,"lime"),
    oval(0,13,5,13,7,5,"moss")];

  function harborMotion(ground){
    const current=new WeakMap();
    return (ctx,view,time)=>{
      if(time==null)return;
      const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),step=view.scale*3.5;
      if(!current.has(view)){
        const cells=[];
        for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
          const x=(Math.round(col*step)+Math.min(view.width,Math.round((col+1)*step)))>>1;
          const y=(Math.round(row*step)+Math.min(view.height,Math.round((row+1)*step)))>>1;
          if(!mask[y*view.width+x])continue;
          const sx=x/view.scale,sy=y/view.scale;
          cells.push([x,y,.108*sy+.003*sx+1.3*Math.sin(sx*.024),.068*sx-.031*sy]);
        }
        current.set(view,cells);
      }
      ctx.save();
      for(const [x,y,band,ridge] of current.get(view)){
        const ripple=Math.sin(band+Math.sin(ridge*.85+time*.7)*1.4-time*1.62);
        const drift=Math.sin(ridge+time*.71)+.45*Math.cos(ridge*1.7+band*.7-time*.54);
        if(ripple>.76&&drift>.34){ctx.fillStyle="rgba(211,240,228,.39)";dot(ctx,x,y);}
        if(ripple<-.74&&drift<.24){ctx.fillStyle="rgba(40,90,118,.28)";dot(ctx,x,y);}
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:48,key:"kisarazu",place:"木更津市",
    name:"中の島大橋と鳥居崎海浜公園",site:"木更津市富士見・鳥居崎海浜公園と木更津内港",
    landmark:"白い外壁と水辺のテラスを持つ鳥居崎倶楽部",
    description:"港の入口には赤い中の島大橋が架かっています。歩いて渡った先の中の島では、潮が引くと干潟が広がり、春には潮干狩りを楽しめます。",
    fortDescription:"鳥居崎倶楽部は海辺の公園に建つ宿です。テラスからは船の行き交う木更津港が見えます。",
    sources:[
      ["木更津市｜中の島大橋の赤い桁と白い橋脚、橋の高さと長さ","https://www.city.kisarazu.lg.jp/gyoseijoho/gaiyo/kihonjoho/6567.html"],
      ["木更津市｜鳥居崎海浜公園の現地写真、広場とコート","https://www.city.kisarazu.lg.jp/kurashi/shisetsuannai/koen/6618.html"],
      ["木更津市の観光案内｜見染の松と根元の案内板の写真","https://www.city.kisarazu.lg.jp/material/files/group/38/06192113.pdf#page=2"],
      ["鳥居崎海浜公園｜園内マップと鳥居崎倶楽部・飲食施設の配置","https://parkbay-totriizaki.com/park-map"],
      ["国土交通省｜木更津内港と中の島の潮干狩り場","https://www.pa.ktr.mlit.go.jp/kyoku/oasis/kisarazu.html"],
      ["船場｜鳥居崎海浜公園の段丘、建物と海をつなぐテラス","https://www.semba1008.co.jp/ja/portfolio/toriizakipark"],
      ["千葉県フィルムコミッション｜中の島大橋と中の島公園の写真","https://fc.ccb.or.jp/location/detail.html?CN=237776"]],
    terrain,fort:club,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const crossing=redBridge(),crossingName="中の島大橋",crossingAngle=heading+90;
      const resolution=3;
      const structure=renderer.sculpt(crossing.join(";"),resolution,1,{radius:110,height:53});
      let crossingFrame;
      function sceneFrame(name,angle,projectedSize,stretchX){
        if(name!==crossingName)return sceneryFrame(name,angle,projectedSize,stretchX);
        if(!crossingFrame){
          const canvas=document.createElement("canvas");
          const depth=renderer.drawStack(canvas,structure,crossingAngle,{depth:true});
          const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
          crossingFrame={canvas,depth,pixels,resolution,angle:crossingAngle,x:structure.frameHalf,y:structure.floor};
        }
        return crossingFrame;
      }
      const scene=createFieldScenery(ground,sceneFrame,colors.harbor,art.camera.pitch);
      const volume=renderer.sculpt(club.join(";"),1,1,{radius:63,height:50});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      const objects=[
        [crossingName,crossing,585,-392,6.5,crossingAngle],
        ["内港の小漁船",fishingBoat,586,-320,1.34,heading+73],
        ["テラスのシーフード店",cafe,719,-238,1.18,heading+90],
        ["港の散歩道の施設",pavilion,240,-220,1.16,heading+90],
        ["鳥居崎の見染の松",oldPine,258,414,1.48,heading-18],
        ["見染の松の案内板",pinePlaque,305,438,1.03,heading-90],
        ["低く枝を張る海辺の松",lowPine,124,469,1.38,heading-12],
        ["海風に傾く若松",youngerPine,487,404,1.34,heading+6],
        ["公園の背の高い黒松",tallPine,681,442,1.36,heading-17],
        ["サツキの植え込み",flowers,658,322,1.22,heading+29],
        ["中の島の浜草",saltGrass,269,-424,1.15,heading+11],
        ["海沿いの手すりと腰掛け",quayRail,938,-294,1.08,heading+80],
        ["芝生広場の案内板",pierGuide,356,282,1.03,heading-20],
        ["3人制バスケットボールのゴール",hoop,960,376,1.12,heading]
      ];
      for(const [name,parts,u,v,size,angle] of objects){model(name,parts);scene.place(name,u,v,size,angle);}
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,paintMotion:harborMotion(ground),
        drawEnemyFort(ctx,x,y,scale){
          const frame=ctx.fortCut?document.createElement("canvas"):sprite,size=scale*fortScale;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },37*fortScale));
})();
