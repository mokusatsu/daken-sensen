"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.04;
  const {noise}=createFieldTerrainGrid(),wet=new Set(["paddy","shallows"]);
  const colors={road:"#a79d8d",edge:"#c1b5a2",farm:"#aeb991",grass:"#8fae7d",
    bank:"#78996d",levee:"#b3a987",furrow:"#958b69",seedling:"#89ad84",
    paddy:"#6d9aa4",shallows:"#83adb2",yard:"#c9b79b",ditch:"#668e96",
    shade:"#678669",grove:"#55765c",ramp:"#b7b7aa",mound:"#71975d"};
  const paddies=[
    [65,280,-535,-278],[309,557,-565,-263],[587,852,-526,-291],
    [885,1154,-557,-271],[115,388,324,539],[456,714,350,554],
    [745,1130,316,541]];
  const lane=u=>7*Math.sin((u+65)/178)-3*Math.cos(u/74);
  function sample(u,v){
    const n=noise(u/95,v/87),f=noise(u/16,v/19),dv=v-lane(u);
    let material=n>.53?"grass":"farm",z=0;
    if(Math.abs(dv)<54)material=Math.abs(dv)<40?"road":"edge";
    else{
      for(const [left,right,top,bottom] of paddies){
        if(u<left||u>right||v<top||v>bottom)continue;
        const margin=Math.min(u-left,right-u,v-top,bottom-v);
        if(margin<12){material="levee";z=3.5;}
        else if(margin<18){material="bank";z=3.5;}
        else{material=f>.87?"seedling":n>.44?"paddy":"shallows";z=wet.has(material)?-3.5:0;}
        break;
      }
      if(Math.abs(v)>255&&!paddies.some(([l,r,t,b])=>u>=l&&u<=r&&v>=t&&v<=b))
        material=n>.58?"grove":"farm";
    }
    // 宅地の前庭と畦の間を通る道を連続させる。
    for(const [cx,cy,rx,ry] of [[423,391,82,66],[884,389,91,70]]){
      if(Math.abs(u-cx)<rx&&Math.abs(v-cy)<ry){
        material=n>.5?"yard":"farm";z=0;
      }
    }
    for(const x of [423,882]){
      if(Math.abs(u-x-7*Math.sin(v/73))<20&&v>42&&v<338){material="road";z=0;}
    }
    // 満水の田と道路の間には低い土手を残す。
    if(v< -211&&v> -238&&u>80&&u<1180){material="bank";z=3.5;}
    if(v>244&&v<263&&u>80&&u<1180){material="levee";z=3.5;}
    if(Math.abs(u-702)<15&&v< -43&&v> -218){material="road";z=0;}
    if(Math.abs(u-702)<26&&v<= -218&&v> -226){material="yard";z=0;}
    if(Math.abs(dv)<57){material=Math.abs(dv)<40?"road":"edge";z=0;}
    return {z,material};
  }
  const terrain={base:"land",color:colors.farm,floorColor:colors.road,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(x=>!wet.has(x))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,410,21,[.72,.84,.94,1,1.09,1.17,1.26],wet,"paddy");}};

  // 緑の築山から白い階段が上がり、頂部は四方を手すりで囲む屋根のない避難デッキ。
  const nabaki=[
    oval(0,-18,3,63,44,3,"moss"),oval(0,-18,8,55,39,3,"moss"),
    oval(0,-18,13,47,33,3,"lime"),oval(0,-18,18,38,27,3,"moss"),
    oval(0,-18,23,29,21,3,"moss"),oval(0,-18,26,26,19,2,"moss"),
    rod(-24,-39,19,-24,-39,47,2.2,"steel"),rod(24,-39,19,24,-39,47,2.2,"steel"),
    rod(-24,-8,26,-24,-8,47,2.2,"steel"),rod(24,-8,26,24,-8,47,2.2,"steel"),
    rod(-24,-39,42,24,-39,42,1.5,"ash"),rod(-24,-8,42,24,-8,42,1.5,"ash"),
    box(0,-24,47,32,23,2,"slate"),box(0,-24,50,31,22,1.6,"ash"),
    rod(-32,-47,51,-32,-47,65,1.4,"steel"),rod(0,-47,51,0,-47,65,1.4,"steel"),
    rod(32,-47,51,32,-47,65,1.4,"steel"),rod(-32,-24,51,-32,-24,65,1.4,"steel"),
    rod(32,-24,51,32,-24,65,1.4,"steel"),rod(-32,-1,51,-32,-1,65,1.4,"steel"),
    rod(-8,-1,51,-8,-1,65,1.4,"steel"),rod(12,-1,51,12,-1,65,1.4,"steel"),
    rod(32,-1,51,32,-1,65,1.4,"steel"),
    rod(-32,-47,65,32,-47,65,1.7,"steel"),rod(-32,-47,65,-32,-1,65,1.7,"steel"),
    rod(32,-47,65,32,-1,65,1.7,"steel"),rod(-8,-1,65,32,-1,65,1.7,"steel"),
    rod(-32,-47,57,32,-47,57,1.1,"ash"),rod(-32,-47,57,-32,-1,57,1.1,"ash"),
    rod(32,-47,57,32,-1,57,1.1,"ash"),rod(-8,-1,57,32,-1,57,1.1,"ash"),
    rod(-39,5,26,-44,43,2,1.5,"ash"),rod(-18,5,26,-23,43,2,1.5,"ash"),
    rod(-37,5,29,-42,43,4,1.2,"steel"),rod(-20,5,29,-24,43,4,1.2,"steel"),
    box(-30,13,19,14,5,1.4,"ash"),box(-31,23,12,13,5,1.4,"ash"),
    box(-32,34,5,12,5,1.4,"ash"),
    box(-22,8,27,12,4,1.4,"ash"),box(-20,3,35,12,4,1.4,"ash"),
    box(-18,-2,43,12,4,1.4,"ash"),
    rod(-36,13,28,-32,-2,53,1.2,"steel"),rod(-8,13,28,-6,-2,53,1.2,"steel"),
    rod(-53,7,4,-45,34,11,2,"steel"),rod(-45,34,11,-29,5,24,2,"steel"),
    rod(-56,3,8,-49,30,15,1.2,"ash"),rod(-49,30,15,-33,3,27,1.2,"ash"),
    box(36,-30,7,17,13,7,"iv"),box(36,-30,16,21,15,2,"steel"),
    box(37,-15,7,7,2,6,"deep"),box(53,-30,8,1,8,5,"sea"),
    rod(29,-26,28,29,-26,51,1.2,"wood"),box(29,-26,55,10,6,1.4,"deep")
  ];
  const farmHome=[
    box(0,-7,2,35,21,2,"ash"),box(0,-7,14,34,20,12,"iv"),
    box(0,-7,28,39,26,2,"ink"),box(0,-7,32,37,20,2,"slate"),
    box(0,-7,36,35,12,2,"tea"),rod(-36,-7,39,36,-7,39,1.3,"wood"),
    box(-13,15,10,11,2,9,"deep"),box(18,15,13,8,2,7,"sea"),
    box(0,-29,13,18,1,7,"sea"),box(35,-7,13,1,11,7,"sea"),
    box(-16,24,2,20,5,2,"wood")];
  const pumpShed=[
    box(0,-3,2,27,17,2,"ash"),box(0,-3,15,25,15,13,"iv"),
    box(0,-3,29,29,20,2,"steel"),box(0,-3,33,26,16,2,"slate"),
    box(-13,16,11,10,2,9,"deep"),box(18,-4,14,1,8,6,"sea"),
    rod(27,4,2,42,4,2,2.5,"sea"),rod(42,4,2,42,4,15,2.5,"sea"),
    box(34,-18,4,7,6,4,"tan")];
  const granary=[
    box(-12,-7,2,27,23,2,"ash"),box(-12,-7,17,26,22,15,"wood"),
    box(-12,-7,34,30,27,2,"ink"),box(-12,-7,38,28,22,2,"tea"),
    box(-12,-7,42,25,15,2,"slate"),box(-12,18,13,13,2,11,"deep"),
    box(24,-18,3,12,13,3,"ash"),box(24,-18,15,11,12,9,"iv"),
    box(24,-18,25,14,15,2,"steel"),box(24,-18,28,11,10,2,"slate"),
    box(24,-4,11,7,2,7,"sea"),box(-34,-24,16,1,10,8,"sea")];
  const bankPine=[rod(0,0,0,2,0,51,4,"wood"),rod(2,0,30,-27,2,48,2,"wood"),
    rod(2,0,36,24,-4,51,1.9,"wood"),oval(-27,2,50,24,10,7,"moss"),
    oval(24,-4,54,23,10,7,"lime"),oval(0,0,67,20,10,7,"moss")];
  const leanPine=[rod(0,0,0,-7,0,53,4,"wood"),rod(-5,0,30,-32,4,44,2,"wood"),
    oval(-32,4,48,25,11,7,"moss"),oval(13,-2,61,23,11,8,"moss"),
    oval(-8,0,70,18,9,6,"lime")];
  const narrowCedar=[rod(0,0,0,0,0,63,3,"wood"),oval(0,0,28,16,14,15,"moss"),
    oval(0,0,50,12,11,15,"lime"),oval(0,0,69,8,8,11,"moss")];
  const oakShade=[rod(0,0,0,0,0,43,3.8,"wood"),rod(0,0,26,-23,2,46,1.7,"wood"),
    oval(-23,2,49,22,17,11,"moss"),oval(19,-2,53,23,18,11,"lime"),
    oval(1,0,62,20,14,8,"moss")];
  const farmSign=[rod(-12,0,0,-12,0,23,1.8,"wood"),rod(11,0,0,11,0,23,1.8,"wood"),
    box(0,1,23,16,2,8,"tan"),box(0,1,29,19,3,1.5,"tea")];
  const paddyPixels=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:36,key:"shirako",place:"白子町",
    name:"なばき防災の丘と牛込の田園",site:"白子町牛込・南白亀地区緊急避難施設",
    landmark:"楕円の築山、白い階段とスロープ、手すりに囲まれた避難デッキ",
    description:"牛込の田んぼの中に、なばき防災の丘が見えます。築山に沿って階段とスロープが上がり、屋根のない避難デッキからは開けた田園を見渡せます。",
    sources:[["白子町｜なばき防災の丘の築山・タワー・階段とスロープ","https://www.town.shirako.lg.jp/0000004584.html"],
      ["白子町広報｜平地の田園に囲まれた楕円形の施設と現地写真","https://www.town.shirako.lg.jp/cmsfiles/contents/0000002/2712/3101web.pdf#page=4"],
      ["白子町｜町内の水田と畑の割合","https://www.town.shirako.lg.jp/cmsfiles/contents/0000002/2483/sougoukanri.pdf#page=5"],
      ["白子町議会｜牛込地区の水田と農業用水路","https://www.town.shirako.lg.jp/cmsfiles/contents/0000004/4860/03.pdf#page=7"]],
    terrain,fort:nabaki,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.farm,art.camera.pitch);
      const volume=renderer.sculpt(nabaki.join(";"),1,1,{radius:101,height:86}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("牛込の母屋",farmHome);model("用水の小屋",pumpShed);
      model("稲の作業場",granary);model("防風松・広枝",bankPine);
      model("防風松・傾き",leanPine);model("杉・細幹",narrowCedar);
      model("庭のコナラ",oakShade);model("田の道標",farmSign);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("牛込の母屋",421,383,1.46,heading-90);
      put("稲の作業場",882,387,1.42,heading-90);
      put("用水の小屋",702,-235,1.15,heading+90);
      put("田の道標",391,285,1.08,heading+90);
      put("防風松・広枝",122,-243,1.12,heading+7);
      put("防風松・傾き",1117,-234,1.17,heading-11);
      put("杉・細幹",484,441,1.13,heading+13);
      put("庭のコナラ",815,440,1.12,heading-8);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!paddyPixels.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            paddyPixels.set(view,cells);
          }
          ctx.save();ctx.fillStyle="rgba(200,233,231,.19)";
          for(const [x,y] of paddyPixels.get(view))dot(ctx,x,y);
          ctx.fillStyle="rgba(238,250,234,.35)";
          for(const [x,y] of paddyPixels.get(view))
            if(Math.sin(x*.057-y*.15+t*3.6+Math.sin(x*.023))>.7)dot(ctx,x,y);
          ctx.restore();
        }};
    }},43*fortScale));
})();
