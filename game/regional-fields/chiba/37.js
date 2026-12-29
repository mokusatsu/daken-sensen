"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.08;

  function amagadaiClock(){
    const p=[oval(0,0,3,32,29,3,"ash"),oval(0,0,7,26,24,2,"iv")];
    // 花壇広場の中心を示す時計塔。四面の時計と抜けた柱間で小屋型の拠点と区別する。
    for(const [x,y] of [[-13,-12],[13,-12],[-13,12],[13,12]]){
      p.push(box(x,y,10,3,3,9,"ash"),rod(x,y,18,x,y,61,2,"steel"));
      p.push(oval(x,y,57,4,4,2,"iv"));
    }
    p.push(box(0,0,26,17,17,3,"steel"),box(0,0,50,18,18,4,"steel"));
    p.push(box(0,0,65,21,21,4,"iv"),box(0,0,79,16,16,10,"steel"));
    // 観客側へ斜めに向く盤面を、白い面・黒い縁・二本の針として積層する。
    const cx=-21,cy=18,cz=79,tx=.629,ty=.777,r=12;
    for(let h=-10;h<=10;h+=2){
      const span=Math.sqrt(r*r-h*h)-1;
      p.push(rod(cx-tx*span,cy-ty*span,cz+h,cx+tx*span,cy+ty*span,cz+h,1.5,"iv"));
    }
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8,b=(k+1)*Math.PI/8;
      p.push(rod(cx+tx*r*Math.cos(a),cy+ty*r*Math.cos(a),cz+r*Math.sin(a),
        cx+tx*r*Math.cos(b),cy+ty*r*Math.cos(b),cz+r*Math.sin(b),1.6,"charcoal"));
    }
    p.push(rod(cx-1,cy+1,cz,cx-1,cy+1,cz+8,1.5,"charcoal"));
    p.push(rod(cx-1,cy+1,cz,cx+tx*7-1,cy+ty*7+1,cz-4,1.5,"charcoal"));
    p.push(oval(cx-1,cy+1,cz,2,2,2,"gold"));
    p.push(box(0,0,91,19,19,3,"iv"),oval(0,0,95,16,16,2,"steel"));
    p.push(rod(0,0,96,0,0,99,1.7,"gold"),oval(0,0,100,3,3,2,"gold"));
    for(const x of [-24,24])p.push(box(x,0,5,4,19,4,"ash"));
    return p;
  }
  function parkPergola(){
    const p=[box(0,0,3,30,19,3,"ash")];
    for(const [x,y] of [[-26,-15],[26,-15],[-26,15],[26,15]])p.push(rod(x,y,5,x,y,37,2.4,"umber"));
    for(const y of [-15,-5,5,15])p.push(box(0,y,39,31,2,2,"umber"));
    p.push(box(0,0,36,30,20,2,"umber"),box(0,20,11,18,2,3,"umber"));
    return p;
  }
  function wetlandDeck(){
    const p=[box(0,0,3,31,14,3,"umber")];
    for(const x of [-28,28])for(const y of [-11,11])p.push(rod(x,y,3,x,y,18,1.3,"umber"));
    p.push(box(0,-14,17,30,1.5,2,"umber"),box(0,14,17,30,1.5,2,"umber"));
    p.push(box(0,0,5,32,2,1,"tan"));return p;
  }
  function hillBench(){
    return [box(0,0,11,16,4,2,"umber"),box(0,-3,17,16,2,4,"umber"),
      rod(-13,0,2,-13,0,12,1.5,"charcoal"),rod(13,0,2,13,0,12,1.5,"charcoal"),
      box(-15,-2,12,2,5,1,"charcoal"),box(15,-2,12,2,5,1,"charcoal")];
  }
  function adventureSlide(){
    return [box(0,-6,21,16,12,3,"umber"),rod(-12,-13,2,-12,-13,23,1.6,"red"),
      rod(12,-13,2,12,-13,23,1.6,"red"),rod(-12,0,2,-12,0,23,1.6,"red"),
      rod(12,0,2,12,0,23,1.6,"red"),box(0,10,19,14,3,3,"gold"),
      rod(0,13,18,0,27,2,4,"gold"),box(0,28,2,8,3,2,"ash"),
      rod(-15,-13,24,0,-13,37,1.7,"umber"),rod(0,-13,37,15,-13,24,1.7,"umber")];
  }
  function flowerArc(){
    return [oval(0,0,3,27,14,3,"moss"),oval(-17,-4,12,8,7,6,"pink"),oval(-5,5,15,9,8,6,"red"),
      oval(10,-2,13,9,7,5,"sun"),oval(21,6,10,7,6,4,"pink"),
      oval(-25,7,7,6,4,2,"lime"),oval(2,-10,8,8,5,3,"lime")];
  }
  function flowerIsle(){
    return [oval(0,0,3,23,18,3,"moss"),oval(0,2,12,10,9,6,"iv"),oval(-16,-7,10,8,7,5,"lil"),
      oval(15,-9,14,8,8,5,"pink"),oval(-13,12,9,7,5,4,"sun"),oval(17,10,8,7,5,4,"iv")];
  }
  function irisThicket(){
    const p=[oval(0,0,2,20,12,2,"moss")];
    for(const [x,y,h,c] of [[-16,-4,23,"lil"],[-7,3,27,"iv"],[4,-3,21,"lil"],[13,4,26,"sky"],[20,-2,18,"iv"]]){
      p.push(rod(x,y,2,x,y,h,1.1,"lime"),oval(x,y,h,4,4,3,c));
    }
    return p;
  }
  function tallReeds(){
    const p=[oval(0,0,2,18,9,2,"moss")];
    for(const [x,y,h] of [[-15,2,24],[-7,-4,29],[1,2,25],[10,-2,33],[17,4,22]]){
      p.push(rod(x,y,2,x+2,y,h,1,"lime"),oval(x+2,y,h,2,2,4,"tan"));
    }
    return p;
  }
  function parkWillow(){
    return [rod(0,0,0,0,0,42,3.5,"umber"),rod(0,0,30,-20,0,48,1.8,"umber"),rod(0,0,33,20,0,50,1.8,"umber"),
      oval(-18,0,50,18,14,11,"moss"),oval(18,0,51,20,15,12,"lime"),oval(0,0,59,21,17,10,"moss"),
      rod(-26,0,52,-29,0,29,1,"lime"),rod(27,0,52,29,0,31,1,"lime")];
  }
  function parkMap(){
    return [rod(-17,0,0,-17,0,31,1.7,"umber"),rod(17,0,0,17,0,31,1.7,"umber"),
      box(0,0,27,21,2,10,"umber"),box(0,2,29,17,1,6,"iv"),
      box(-5,3,29,4,1,2,"sky"),box(5,3,25,5,1,2,"moss")];
  }
  function cherry(){
    return [rod(0,0,0,0,0,42,3.3,"umber"),rod(0,0,30,-19,-4,47,1.7,"umber"),rod(0,0,32,20,5,48,1.7,"umber"),
      oval(-18,-4,49,20,16,11,"pink"),oval(19,5,50,21,16,11,"iv"),oval(0,0,59,22,18,10,"pink")];
  }
  function grove(){
    return [rod(-11,0,0,-12,0,48,3,"umber"),rod(16,-4,0,16,-4,38,2.8,"umber"),
      oval(-14,0,51,18,15,12,"moss"),oval(17,-4,43,17,13,11,"lime"),oval(0,4,60,15,14,8,"moss")];
  }

  const colors={lawn:"#91ac78",clover:"#7fa36f",shade:"#6c8e66",hill:"#709360",hillTop:"#94ad7a",gravel:"#c4bba1",stone:"#b2aa95",
    plaza:"#d1c2a5",petal:"#d9a8b6",yellow:"#d0bc73",blue:"#aba8c9",bed:"#729362",silt:"#9da68e",marsh:"#799977",
    water:"#619e9d",glint:"#88b9b2",channel:"#7eaead",bank:"#8c9e75",bridge:"#ad987b",court:"#8ca783"};
  const wet=new Set(["water","glint","channel"]),walkableMaterials=new Set(Object.keys(colors).filter(k=>!wet.has(k)));
  const {noise}=createFieldTerrainGrid();
  function distSeg(u,v,x0,y0,x1,y1){
    const t=Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(v-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));
    return Math.hypot(u-(x0+(x1-x0)*t),v-(y0+(y1-y0)*t));
  }
  function sample(u,v){
    const n=noise(u/116,v/108),f=noise(u/16,v/19),stream=335+31*Math.sin(u/151)+12*Math.sin(u/55),d=v-stream;
    let material=n>.51?"lawn":"clover",z=0;
    if(v< -300){z=3.5*Math.min(7,Math.floor((-v-300)/49));material=n>.56?"hillTop":"hill";}
    if(v< -500){material=n>.58?"shade":"hill";}
    if(v>260){material=n>.55?"marsh":"bank";}
    // せせらぎは奥から湿生植物園の浅い池へ連続する。
    const pond=((u-940)/165)**2+((v-468)/89)**2;
    if(Math.abs(d)<24){material=f>.74?"glint":"channel";z=-10.5;}
    else if(Math.abs(d)<42){material="silt";z=-3.5;}
    if(pond<1){material=f>.69?"glint":"water";z=-10.5;}
    else if(pond<1.24){material="marsh";z=-3.5;}
    if(u>570&&u<990&&v>stream-4&&v<stream+160){
      const join=distSeg(u,v,613,stream,923,468);
      if(join<20){material="channel";z=-10.5;}
    }
    if(v< -404&&u>520&&u<910){
      const court=((u-703)/155)**2+((v+496)/61)**2;
      if(court<1){material="court";z=3.5*Math.min(7,Math.floor((-v-300)/49));}
    }
    // 時計塔の花壇は帯と色の区画で地形に描く。
    for(const [x,y,rx,ry,c] of [[270,-218,86,51,"petal"],[490,-252,89,46,"yellow"],[800,-235,111,54,"blue"],
      [187,263,75,37,"yellow"],[438,263,95,42,"petal"]]){
      const q=((u-x)/rx)**2+((v-y)/ry)**2;
      if(q<1){material=q>.8?"bed":f>.25?c:"bed";z=0;break;}
    }
    for(const [[x0,y0],[x1,y1],w] of [
      [[58,-84],[930,-88],21],[[154,-56],[270,-199],13],[[405,-58],[493,-240],12],[[694,-59],[796,-204],11],
      [[305,54],[238,276],11],[[611,58],[650,263],12],[[650,263],[570,257],10],[[934,75],[937,320],12],
      [[376,-58],[376,-355],12],[[376,-354],[278,-365],11],[[278,-365],[319,-430],11],
      [[319,-430],[420,-430],10],[[420,-430],[615,-480],11],[[319,-430],[270,-438],9],
      [[615,-480],[747,-447],10],[[796,-204],[931,-331],11]
    ])if(distSeg(u,v,x0,y0,x1,y1)<w){material="gravel";z=v< -300?3.5*Math.min(7,Math.floor((-v-300)/49)):0;}
    if(Math.abs(v-stream-54)<12&&v>255){material="gravel";z=0;}
    if(u>609&&u<638&&Math.abs(v-stream)<34){material="bridge";z=0;}
    if(Math.abs(v)<53){material=Math.abs(v)<39?"gravel":"stone";z=0;}
    if((material==="lawn"||material==="clover")&&Math.abs(v)>130){
      const beds=[[133,-260,102,73],[640,-266,135,80],[352,260,125,66],[1008,283,107,74]];
      let patch=false;
      for(const [x,y,rx,ry] of beds)if(((u-x)/rx)**2+((v-y)/ry)**2<1)patch=true;
      if(patch&&f>.66)material="petal";else if(patch&&f<.3)material="shade";
    }
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(wet.has(material))material="lawn";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24],wet,"bank");}};
  const fort=amagadaiClock();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:37,key:"chosei",place:"長生村",name:"尼ケ台総合公園の時計塔と湿生植物園",
    site:"長生村本郷・尼ケ台総合公園の中央花壇広場から湿生植物園へ続く散策路",
    landmark:"時計塔を囲む花壇、せせらぎと湿生植物園、築山のベンチ",
    description:"尼ケ台総合公園では、時計塔を囲む花壇から散策路が伸びる。せせらぎの先には湿生植物園があり、築山のベンチから園内の緑を眺められる。",
    sources:[
      ["長生村｜尼ケ台総合公園の時計塔、花壇、せせらぎ、築山と湿生植物園","https://www.vill.chosei.chiba.jp/0000000170.html"],
      ["長生村｜村の概要と尼ケ台総合公園の施設","https://www.vill.chosei.chiba.jp/0000000215.html"],
      ["長生村｜村内を歩く案内と尼ケ台総合公園","https://www.vill.chosei.chiba.jp/cmsfiles/contents/0000000/976/nostalgia_pamph_02.pdf#page=5"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:42,height:109}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-chosei-pergola",parkPergola());model("chiba-chosei-deck",wetlandDeck());
      model("chiba-chosei-bench",hillBench());model("chiba-chosei-slide",adventureSlide());
      model("chiba-chosei-arc",flowerArc());model("chiba-chosei-isle",flowerIsle());
      model("chiba-chosei-iris",irisThicket());model("chiba-chosei-reeds",tallReeds());
      model("chiba-chosei-willow",parkWillow());model("chiba-chosei-map",parkMap());
      model("chiba-chosei-cherry",cherry());model("chiba-chosei-grove",grove());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-chosei-"+name,u,v,size,angle);
      put("pergola",377,-382,.95,heading+90);put("slide",931,-362,.84);
      put("bench",270,-455,.8,heading+90);put("bench",747,-461,.78,heading+90);
      put("arc",269,-215,.92);put("isle",491,-243,.86);put("arc",804,-234,.84);
      put("isle",186,263,.79);put("arc",430,263,.85);
      put("deck",570,257,.89,heading-90);put("iris",752,488,.84);put("iris",540,480,.75);
      put("reeds",506,268,.77);put("reeds",1019,279,.82);put("willow",1170,530,.78);
      put("map",163,288,.77);put("cherry",63,-413,.78);put("grove",589,-491,.79);
      put("grove",1018,-454,.74);put("cherry",1124,301,.69);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#d6e9d7";ctx.globalAlpha=.38;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const r=(x*.41+y*.17-time*15+2.7*Math.sin(x*.13))%73;
            if(r>=0&&r<2)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){const s=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*s,y-volume.floor*s,canvas.width*s,canvas.height*s);}
      };
    }
  },19*fortScale+19));
})();
