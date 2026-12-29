"use strict";

(() => {
  const {box,oval,rod}=fieldShapes, heading=battleArt.camera.heading;
  const fortScale=1.36;
  // 三層の瓦屋根。望楼は下層より奥へ引き、手前に車寄せを残す。
  function museum(){
    const p=[box(0,-4,4,29,21,4,"slate"),box(0,-4,13,28,20,7,"iv"),
      box(0,18,9,11,6,9,"iv"),box(0,24,7,7,1,7,"ink"),
      box(0,19,18,13,8,1,"deep"),box(0,18,20,11,7,1,"steel"),
      box(0,27,1,10,3,1,"ash"),
      box(-55,-9,3,32,13,3,"slate"),box(-55,-9,10,32,12,6,"iv"),
      box(-55,-9,17,34,14,1,"ink"),box(-55,-9,19,33,11,1,"steel"),
      box(-55,-9,21,31,8,1,"deep"),box(-55,-9,23,29,5,1,"deep"),
      box(-55,-9,25,27,1,1,"slate")];
    for(const x of [-84,-79,-74,-69,-64,-59,-54,-49,-44,-39,-34])p.push(box(x,3,11,1,1,3,"deep"));
    for(const y of [-15,-9,-3])p.push(box(-87,y,11,1,1,3,"deep"));
    for(const side of [-1,1]){
      p.push(box(side*8,24,8,1,1,8,"wood"));
      for(const x of [15,21,25])p.push(box(side*x,16,13,1,1,3,"deep"));
      for(const y of [-16,-10,-4,2,8])p.push(box(28*side,y,13,1,1,3,"slate"));
    }
    function roof(w,d,z,rise){
      p.push(box(0,-4,z,w,d,1,"ink"));
      for(let k=0;k<rise;k++)p.push(box(0,-4,z+1+k,w-k*.98,d-k*1.32,1,k===0?"steel":"deep"));
      for(const sign of [-1,1])for(const edge of [-1,1])
        p.push(rod(sign*w,edge*d-4,z+2,sign*(w-rise),edge*(d-rise*1.3)-4,z+rise,1,"slate"));
    }
    roof(32,24,20,6);
    p.push(box(0,-4,29,19,14,6,"iv"));
    for(const x of [-14,-10,0,10,14])p.push(box(x,10,30,1,1,3,"slate"));
    for(const y of [-13,-7,0,6])p.push(box(-19,y,30,1,1,3,"ink"));
    roof(23,18,35,5);
    p.push(box(0,-4,44,13,10,6,"iv"),box(0,6,45,11,1,3,"deep"),box(-13,-4,45,1,9,3,"deep"));
    for(const x of [-8,-4,0,4,8])p.push(box(x,7,45,.8,1,3,"iv"));
    for(const y of [-10,-5,0,4])p.push(box(-14,y,45,1,.7,3,"iv"));
    roof(17,14,50,9);
    p.push(box(0,-4,60,10,2,1,"ink"));
    for(const sign of [-1,1])p.push(rod(sign*8,-4,60,sign*11,-4,63,1.1,"gold"));
    return p;
  }

  const colors={lawn:"#91ad61",newLeaf:"#aec970",dike:"#7e9e52",shade:"#557749",seed:"#bfc955",
    rape:"#edcf43",bloom:"#ffea72",track:"#b8aa88",paving:"#c9c3ad",edge:"#a7a693",sand:"#d5c090",
    stone:"#90968a",reed:"#819f69",river:"#447e90",shallows:"#6eaaa7",run:"#498c9f"};
  const wet=new Set(["river","run","shallows"]);
  const {noise,hash}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/86,v/54),g=noise(u/12,v/13);
    const bank=365+65*Math.cos((u-180)/180)+24*Math.sin(u/91)+30*(n-.5)+12*(g-.5);
    const depth=v-bank;
    if(depth>=0)return {z:-42,material:depth<15+g*23?"shallows":Math.sin((v+32*Math.cos(u/120))/19)+n>1?"run":"river"};
    let z=0,material=n>.59?"newLeaf":"lawn";
    const side= Math.abs(v)-202;
    if(side>0){
      const drop=v>0?Math.min(1,side/Math.max(65,bank-242)):Math.min(1,side/139);
      z=-3.5*Math.floor(drop*10);
      const garden=side+19*Math.sin(u/65)+31*(n-.5);
      material=side<18?"dike":n>.6?"lawn":"shade";
      if(garden>22&&garden<130&&g+.36*n>.39)
        material=g>.69?"bloom":g>.44?"rape":"seed";
      if(v< -350)material=n>.52?"reed":"dike";
      if(depth> -28)material=depth> -11?"sand":"reed";
      if(v>216&&Math.abs(u-579)<30&&depth< -14){
        z=-3.5*Math.floor(drop*10);material=Math.abs(u-579)>24?"stone":"paving";
      }
    }
    const dist=Math.abs(v-49*Math.sin(u/153));
    if(Math.abs(u-24)<117&&Math.abs(v)<85)material="paving";
    else if(dist<29)material=dist>24?"edge":"paving";
    else if(Math.abs(v+162)<13||Math.abs(v-165)<10||Math.abs(u-579)<16&&v> -160&&v<218)material="track";
    else if(Math.abs(v)<145&&g>.72)material="newLeaf";
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,colors,sample,features:[],
    walkableMaterials:new Set(["lawn","newLeaf","track","edge","paving","dike"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,20,[.7,.81,.93,1,1.05,1.13,1.2],wet,"river");}};
  const fort=museum(),ripples=new WeakMap();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:10,key:"sekiyado",place:"野田市",name:"関宿城博物館、桜と菜の花の大堤防",
    site:"野田市関宿三軒家・江戸川分流点のスーパー堤防",
    landmark:"白壁に三層の瓦屋根を重ねた関宿城博物館と春の堤防",
    description:"桜の向こうに白い望楼がのぞき、菜の花の斜面の下を江戸川が流れます。博物館から堤防を歩くと、かつて関宿城の本丸があった場所に着きます。",
    sources:[
      ["千葉県立関宿城博物館｜三層四階の展望室と堤防","https://www.chiba-muse.or.jp/SEKIYADO/exhibition/page-1521522945195/"],
      ["博物館の春だより｜桜・菜の花と本丸跡の位置","https://www.chiba-muse.or.jp/SEKIYADO/about/page-1705648719345/"],
      ["国土交通省｜江戸川と利根川の分流点と周辺公園","https://www.ktr.mlit.go.jp/chiiki/fujimi0040.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      // 西の展示棟まで含む幅で断面を確保する。
      const castle=renderer.sculpt(fort.join(";"),1,1,{radius:92,height:64});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,castle,heading);
      model("桜",[rod(0,0,0,-2,0,22,2.6,"wood"),rod(-2,0,12,-16,3,23,1.7,"wood"),rod(-1,0,13,13,-7,25,1.7,"wood"),
        oval(-12,2,26,14,12,9,"pink"),oval(12,-6,29,13,12,10,"apr"),oval(3,9,27,14,11,8,"pink"),
        oval(-4,-4,33,16,13,10,"iv"),oval(7,2,36,12,12,7,"pink"),oval(-15,1,32,10,8,5,"iv")]);
      model("柳",[rod(0,0,0,3,0,19,3,"wood"),oval(1,0,24,14,13,14,"moss"),
        oval(-9,4,18,6,7,13,"lime"),oval(11,-5,20,7,8,14,"moss"),oval(1,1,33,10,10,7,"lime")]);
      model("木陰",[oval(-6,0,5,10,7,6,"moss"),oval(6,-4,7,10,9,8,"lime")]);
      const bloom=[rod(0,0,0,1,1,10,1.2,"moss"),oval(0,1,11,4,4,3,"gold"),oval(-5,-2,6,3,4,4,"lime"),oval(-6,-2,9,3,3,2,"sun")];
      model("菜の花",bloom);
      for(const [u,v,s] of [[167,-216,1.27],[258,-236,1.5],[360,-210,1.13],[437,-243,1.58],[502,-232,1.23],
        [684,-220,1.42],[790,-237,1.21],[917,-216,1.6],[992,-225,1.28],[1102,-205,1.32],
        [35,251,1.33],[108,312,1.5],[259,242,1.13],[336,239,1.37],[860,216,1.18],[1152,96,1.32]])
        scene.place("桜",u,v<0?Math.min(v,-255):v>200?Math.max(v,278):v,s,u+v);
      for(const [u,v] of [[226,-384],[368,-355],[570,-395],[633,-376],[709,-415],[825,-355],[968,-399],[1034,-337],[1164,-261],[1190,21],[1244,151],[195,360],[271,368],[402,300],[78,362]])
        scene.place("柳",u,v,1.2+hash(u,v)*.6,u);
      for(const [u,v] of [[305,-227],[475,-260],[590,-242],[745,-315],[835,-281],[951,-262],[1138,-114],[1161,-35],[1194,84],[483,234],[147,292],[11,328],[53,335]])
        scene.place("木陰",u,v,1.18,v);
      for(let i=0;i<57;i++){
        const u=35+i*19,v=i%3===0?-295-34*hash(i,8):231+hash(i,4)*60;
        if(sample(u,v).material==="rape"||sample(u,v).material==="bloom")scene.place("菜の花",u,v,1.09+i%4*.11,i*43);
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,castle,heading,{removeBottom:Math.floor(castle.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-castle.frameHalf*size),Math.round(y-castle.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!ripples.has(view)){
            const points=[],step=3.5*view.scale;
            for(let j=0;j*step<view.height;j++)for(let i=0;i*step<view.width;i++){
              const x=(Math.round(i*step)+Math.round((i+1)*step))>>1,y=(Math.round(j*step)+Math.round((j+1)*step))>>1;
              if(mask[y*view.width+x])points.push([x,y]);
            }
            ripples.set(view,points);
          }
          ctx.save();ctx.fillStyle="rgba(215,248,225,.38)";
          for(const [x,y] of ripples.get(view)){
            const wave=(x*.41-y+Math.sin(x/47)*2+t*3.1);
            if(Math.abs(wave%24)<1.9&&Math.cos(x*.14+y*.06-t*1.2)>.38)dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }
  },34*fortScale));
})();
