"use strict";
(()=>{
  const {noise}=createFieldTerrainGrid();
  const {oval:e,box:b,rod:r,taper:t}=fieldShapes;
  const colors={earth:"#b86f41",daga:"#cc874c",ochre:"#dfad69",trail:"#d69b61",shade:"#734938",
    grass:"#9fa548",dry:"#c1af54",brush:"#657735",kopje:"#826856",lichen:"#ae835d",
    granite:"#afa28a",cap:"#cbbea5",joint:"#75695c",wall:"#8c7d70",tree:"#444f30"};
  // 外周の内側に平行通路を設け、北東の入口で内外の壁の切れ目をずらす。
  function sample(u,v){
    const x=u-445,y=v+16-.08*x;
    const a=Math.atan2(y*1.56,x);
    const n=noise(u/63,v/59),f=noise(u/13,v/12);
    const ring=Math.hypot(x*.638,y)+13*Math.sin(3*a)+7*Math.sin(a*5);
    const parallel=y<0&&u> -15&&u<885;
    const outer=Math.abs(ring-406),inner=Math.abs(ring-313);
    const gate=u>804&&v< -110&&u<931;
    if(Math.abs(v)>211||u< -95||u>1096){
      if((outer<19&&!gate)||(inner<14&&parallel&&!(u>675&&u<761))){
        const high=outer<19;
        const segment=Math.floor((a+Math.PI)*28);
        const seam=(a+Math.PI)*220%7<1;
        const z=(high?56:31.5)+3.5*Math.floor(2*Math.sin(segment*.47)+2*n);
        const broken=v>0?Math.max(0,Math.floor((v-202)/7)*3.5):z;
        return {z:Math.min(z,broken),material:seam?"joint":f>.6?"cap":"granite"};
      }
      if(parallel&&ring<388&&ring>325)return {z:0,material:n>.37?"ochre":"trail"};
      // 手前には、住居の床と一つの中庭を囲む低い石垣が残る。
      const court=Math.hypot((u-545)*.56,v-340);
      if(court<86&&v>241&&ring<382){
        if(court>70&&(u<609||v>306))return {z:21,material:f>.4?"wall":"granite"};
        const floor=Math.min(Math.hypot(u-483,v-339),Math.hypot(u-587,v-361));
        return {z:0,material:floor<27?"daga":floor<32?"shade":"earth"};
      }
    }
    if(ring>426&&(Math.abs(v)>205||u>1100||u< -103)){
      const terrace=Math.max(0,ring-444);
      const rock=n+noise(u/158,v/117)*.61;
      const z=7*Math.floor(Math.min(10,terrace/24,Math.max(0,Math.abs(v)-204)/22)*rock*.85);
      return {z,material:rock>1.03?f>.58?"lichen":"kopje":rock>.84?"brush":f>.4?"tree":"grass"};
    }
    const road=Math.abs(v-63*Math.sin(u/183)+31*Math.sin(u/73));
    const fork=Math.abs(v+.94*(u-512)+38*Math.sin(u/106));
    const grain=f*.23+n;
    if(road<26+20*n||u>440&&fork<23||Math.abs(u-351+.23*v)<19&&v>9)
      return {z:0,material:road<15||f>.58?"ochre":"trail"};
    const enclosure=Math.hypot((u-221)*.69,v+56);
    if(enclosure<121||Math.hypot(u-768,v-141)<85)return {z:0,material:grain>.89?"earth":"daga"};
    return {z:0,material:grain>.91?"grass":grain>.66?"dry":grain<.39?"earth":"daga"};
  }
  const terrain={colors,sample,base:"land",color:colors.grass,floorColor:colors.grass,features:[],
    walkableMaterials:new Set(["earth","daga","ochre","trail","grass","dry"]),
    build(renderer,camera){
      const masonry={...renderer,drawStack(canvas,volume,angle,options){
        return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
      }};
      const grid=createFieldTerrainGrid(401,3.5),{width,half,area,cell}=grid;
      const heights=new Uint8Array(area),tops=new Uint8Array(area),p={},names=[];
      for(const [name,color] of Object.entries(colors)){
        const rgb=parseInt(color.slice(1),16);
        p[name]=grid.ramp(...[.74,.84,.93,1,1.09,1.17,1.22].map(s=>[16,8,0].reduce((c,i)=>c*256+Math.min(255,Math.round((rgb>>i&255)*s)),0)));
        names[p[name]+3]=name;
      }
      let highest=10;
      for(let i=0;i<area;i++){
        const def=sample(500+(Math.floor(i/width)-half)*cell,(half-i%width)*cell);
        heights[i]=10+Math.round(def.z/cell);
        tops[i]=p[def.material]+3;highest=Math.max(highest,heights[i]);
      }
      const walls=new Set(["granite","wall","joint","cap"]);
      const ground=bakeFieldTerrain(masonry,camera,grid,10,heights,tops,highest,(row,col,i,z)=>{
        if(!walls.has(names[tops[i]]))return tops[i]-2;
        const band=Math.floor(z/3),course=row+col+band*5;
        return z%3===0||course%9===0?p.joint+2:p.wall+2+Math.abs((Math.floor(course/9)+band)%3);
      });
      ground.materialAt=(u,v)=>names[tops[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]];
      return ground;
    }};
  // 塔は無開口。並行通路の出口を隣に残す。
  const monument=[t(-8,-7,0,56,23,10,1,"tan"),t(-8,-7,56,2,10,10,1,"ash")];
  for(let z=4;z<55;z+=5){
    const radius=23-z*.23;
    monument.push(t(-8,-7,z,1,radius+.6,radius+.35,1,z%2?"wood":"tea"));
  }
  for(const [x,y,h] of [[-29,7,19],[-25,15,18],[-18,20,17],[-11,22,14],[22,22,20],[26,14,22],[28,5,22],[26,-5,21],[24,-14,18]]){
    monument.push(b(x,y,h/2,5,5,h/2,"tan"),b(x,y,h,5,5,1,"ash"));
    for(let k=4;k<h;k+=5)monument.push(b(x,y,k,5.4,5.4,.7,"wood"));
  }
  // 塔に穴を開けず、両袖の石壁を結ぶ出撃門と三段の敷居を設ける。
  monument.push(b(5,14,12,12,2,12,"deep"),b(5,17,10,8,1,10,"ink"),
    b(-6,21,13,4,6,13,"tea"),b(16,21,13,4,6,13,"tea"),
    b(5,21,25,17,6,3,"wood"),b(5,21,29,18,6,1,"tan"),
    b(5,20,3,8,4,3,"ash"),b(5,26,2,10,3,2,"tan"),b(5,31,1,12,2,1,"iv"));
  const hut=[t(0,0,0,17,16,15,1,"clay"),b(0,15,7,5,1,7,"deep"),t(0,0,17,3,22,21,1,"wood"),
    t(0,0,20,17,21,2,1,"tan"),t(0,0,37,3,3,2,1,"tea")];
  const bird=[b(0,0,2,7,7,2,"tan"),b(0,0,13,4,4,10,"ash"),e(0,0,30,6,5,9,"slate"),
    r(0,-2,30,0,-12,23,3,"slate"),e(0,3,38,4,4,4,"steel"),r(0,5,38,0,10,36,2,"slate")];
  const tor=[e(-4,0,7,23,17,9,"wood"),e(-5,0,20,18,14,8,"tan"),e(4,1,33,22,16,9,"ash")];
  const thorn=[r(0,0,-2,2,1,24,3,"wood"),r(0,0,10,-13,4,21,2,"tea"),r(1,0,15,14,-4,26,2,"wood"),
    e(-12,4,23,15,11,7,"moss"),e(12,-5,27,18,13,7,"moss"),e(-1,5,31,18,14,6,"lime")];
  const fern=[e(0,0,4,10,8,7,"moss"),e(9,7,6,8,7,6,"lime"),e(-8,2,2,7,6,4,"tan")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:45,key:"zimbabwe",place:"ジンバブエ",name:"グレート・ジンバブエ、大囲壁と円すい塔",
    site:"マシンゴ近郊のグレート・ジンバブエ遺跡。大囲壁の内側を広げ、丘の巨石と鳥の石彫も同じ眺めに収めた。",
    landmark:"先細りの塔とその脇の通路、花崗岩を積み上げた二重の壁、住居の丸い床跡",
    description:"大きな壁の内側をもう一本の壁が走っている。二つの壁にはさまれた細い道を行くと、上にいくほど細くなる石の塔が現れる。壁をつなぐのは石そのものの重さだ。",
    sources:[["メトロポリタン美術館｜大囲壁の入口、平行通路と円すい塔","https://www.metmuseum.org/ja/essays/great-zimbabwe"],
      ["ユネスコ世界遺産センター｜花崗岩の石積みと住居群","https://whc.unesco.org/en/list/00364/"]],
    terrain,fort:monument,fortScale:1.62,
    build(art,{model,stamp,renderer,sceneryFrame,heading}){
      const g=terrain.build(renderer,art.camera),scene=createFieldScenery(g,sceneryFrame,terrain.color,art.camera.pitch);
      model("大囲壁の塔",monument);
      for(const [name,parts,spots] of [
        ["石の鳥",bird,[[187,305,1.27,-77],[322,297,1.12,-105],[753,-238,1.26,60]]],
        ["土の家",hut,[[309,-269,1.35,81],[404,-248,1.14,105],[854,-232,1.32,148],[783,336,1.21,-100]]],
        ["積み重なる巨石",tor,[[204,525,1.43,19],[335,558,1.83,52],[890,-425,1.73,15],[1060,-351,1.59,85],[42,433,1.32,6]]]
      ]){
        model(name,parts);
        for(const [u,v,s,a] of spots)scene.place(name,u,v,s,heading+a);
      }
      model("笠形の木立",thorn);model("石の間の茂み",fern);
      for(let k=0;k<540;k++){
        const u=(k*673%1467)-205,v=(k*421%1471)-728;
        if(Math.abs(v)<322||Math.abs(v)<458&&v>0||Math.hypot(u-1060,v+351)<55)continue;
        const m=sample(u,v).material;
        if(m==="tree")scene.place("笠形の木立",u,v,1.1+noise(u/54,v/36)*.77,heading+k*61);
        if(m==="brush")scene.place("石の間の茂み",u,v,1.38,k*15);
      }
      return {...scene,terrain:g,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,s){stamp(ctx,"大囲壁の塔",x,y,s*1.62);}};
    }
  },57,8));
})();
