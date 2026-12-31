"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const fortScale=1.76;

  // 庭を向いた戸から入る客棟。左の開放部は横の階段で降りるベランダ。
  function gardenCabin(){
    const a=[
      box(0,-2,1.5,29,20,1.5,"tan"),
      box(0,-2,3,29,20,.75,"clay"),
      box(-4,-5,12,15,16,9,"iv"),
      box(20,-5,12,8,16,9,"clay"),
      box(-4,-5,6,15,16,3,"clay"),
      box(0,-20,12,28,1,10,"iv"),
      box(27,0,12,1,18,10,"clay"),
      box(20,17,11,7,1,10,"clay"),
      box(-25,-20,12,4,1,9,"clay")
    ];
    // 白板とレンガの境、左側に開いた横桟の折戸。
    for(const z of [10,13,16,19])a.push(box(-4,11,z,15,.6,.42,"ash"));
    for(const z of [4,7,10,13,16,19]){
      a.push(box(21,18,z,7,.55,.48,"tan"));
      const d=z%2===0?2:0;
      for(const x of [16+d,22+d])a.push(box(x,18,z+1,.5,.55,1,"tea"));
    }
    a.push(box(-19,-3,11,1,12,8,"umber"),box(-19,-3,11,1.2,11,7,"deepTeal"));
    for(const y of [-14,-4,5])a.push(box(-20,y,11,.6,.6,7,"wood"));
    for(const z of [8,12,16])a.push(box(-20,-3,z,.65,11,.42,"steel"));
    a.push(box(-8,12,13,8,1,5,"umber"),box(-8,13,13,7,.6,4,"deepTeal"),
      box(-8,14,13,.8,.5,5,"wood"),box(22,19,15,4,.6,2,"iv"),
      box(22,20,15,3,.5,1,"deepTeal"));
    for(const z of [11,14,17])a.push(box(-8,14,z,7,.5,.45,"steel"));
    // 玄関の開口を暗く落とす。外側の二段は広場側の敷居より内に収める。
    a.push(box(6,12,11,6,1,9,"umber"),box(6,13,10,5,.65,8,"ink"),
      box(11,14,10,1,.55,8,"redTile"),box(10,15,10,.55,.6,.7,"gold"),
      box(6,19,2,8,3,2,"tan"),box(6,21,2,8,1,.5,"iv"),
      box(6,23,1,9,2,1,"clay"),box(6,24,2,9,1,.45,"tan"),
      box(6,26,.45,10,1.6,.45,"iv"));
    for(const [x,y,rx,ry] of [[-20,17,9,1],[-28,-13,1,7],[-28,12,1,5]]){
      a.push(box(x,y,6,rx,ry,3,"clay"),box(x,y,9,rx+.2,ry+.2,.5,"tan"));
    }
    a.push(box(-30,0,1.5,2,7,1.5,"clay"),box(-33,0,1,1.25,8,1,"tan"),
      box(-30,0,3,1.8,7,.35,"tan"),box(-33,0,2,1.25,8,.4,"iv"));
    for(const [x,y] of [[-28,17],[-28,6],[-28,-6],[-28,-20],[-10,17],[14,17],[27,17]]){
      a.push(box(x,y,12,1,1,10,"umber"),box(x,y,19,1.5,1.5,1,"wood"));
    }
    // たるみと縁取りが見えるハンモック。
    a.push(rod(-27,-17,15,-24,-10,9,1,"tan"),rod(-24,-10,9,-24,2,8,2,"sea"),
      rod(-24,2,8,-27,13,14,1.2,"sea"),rod(-26,-11,10,-26,3,9,.85,"gold"),
      box(-1,-1,21,32,24,1.1,"iv"),box(-1,23,20,32,.6,.6,"foam"),
      box(-33,-1,20,.6,24,.6,"iv"));
    // 実際の金属板に沿って軒を一周し、隅棟で四つの傾斜をつなぐ。
    for(let k=0;k<12;k++){
      const rx=32-2*k,ry=24-2*k,z=22+k;
      a.push(box(-1,-1,z,rx,ry,.65,"sea"));
      for(const side of [-1,1]){
        a.push(box(-1+side*(rx-1),-1,z,1.02,ry,.5,"deepTeal"));
        for(const end of [-1,1])a.push(box(-1+side*rx,-1+end*ry,z,1.05,.9,.7,"ice"));
      }
    }
    for(let k=4;k<=9;k++){
      const y=22.5-2*k,z=23+k;
      a.push(box(-4,y,z,12.3,.96,.55,"cobalt"));
      for(const x of [-16,-8,0,8])a.push(box(x,y,z,.45,.85,.42,"steel"));
    }
    a.push(box(-1,-1,34,10,1,1,"sea"),rod(-11,-1,35,9,-1,35,.62,"ice"));
    return a;
  }

  const corral=[[292,380],[399,347],[475,336],[631,344],[716,488],
    [651,637],[410,659],[290,552]];
  function makeSavanna(){
    const colors={
      pasture:"#beaf54",seed:"#ddbf65",litter:"#d4a052",rush:"#9a9e43",
      tuft:"#b3ad4d",lime:"#a8b958",olive:"#84954c",shade:"#69864a",
      moss:"#517349",fringe:"#7eab68",crop:"#8b9d4f",furrow:"#986b44",
      dust:"#cb8551",clay:"#af623e",track:"#e5a463",yard:"#ac7750",dung:"#896449",
      slab:"#eddbad",seam:"#bba780",grit:"#d2bc88",chalk:"#e4d5ad",
      silt:"#988457",bank:"#879353",fen:"#49694e",pad:"#71974f",leaf:"#acc465",
      shallows:"#4f9788",pond:"#367c79",spring:"#30646c",bog:"#3f6861"
    };
    const wet=new Set(["shallows","pond","spring","bog"]);
    const walkableMaterials=new Set(["pasture","seed","litter","rush","tuft","lime","olive","shade","slab","seam","dust","clay","track","yard"]);
    const {noise,hash}=createFieldTerrainGrid();
    const below=(u,v,points)=>points.every(([x,y],i)=>{
      const [p,q]=points[(i+1)%points.length];
      return (u-x)*(q-y)-(v-y)*(p-x)<=0;
    });
    // 遊泳池の丸く膨らむ東岸と細い西端。乾いた砂地の奥に残る湿地とは土手で分かれる。
    const pools=[[398,-368,77],[470,-438,79],[592,-483,96],[749,-480,87],[838,-439,58]];
    const rim=pools.slice(1).map(([u,v,r],i)=>{
      const [x,y,d]=pools[i],dx=u-x,dy=v-y;
      return {x,y,d,dx,dy,dr:r-d,k:1/(dx*dx+dy*dy)};
    });
    function bankDistance(u,v){
      let nearest=1e4;
      for(const {x,y,d,dx,dy,dr,k} of rim){
        const a=u-x,b=v-y,t=Math.max(0,Math.min(1,(a*dx+b*dy)*k));
        nearest=Math.min(nearest,Math.sqrt((a-t*dx)**2+(b-t*dy)**2)-d-t*dr);
      }
      return nearest;
    }
    function sample(u,v){
      const fleck=hash(Math.round(u/3.5),Math.round(v/3.5));
      const coarse=noise(u/147+3,v/97),grass=noise(u/28+v/39,v/13);
      const patch=.59*coarse+.3*grass+.11*fleck;
      const access=v< -224?405+1.1*Math.min(0,-v-270):211+30*Math.cos((v-39)/148)+.052*v+Math.max(-v-38,0)*.87;
      if(v< -207&&u>157&&!(v> -282&&Math.abs(u-access)<17)){
        const shore=bankDistance(u,v)+(grass-.5)*11+4*Math.sin(u/18+v/13);
        const flat= v+658+76*Math.sin((u-380)/148)+38*(.5-coarse)+20*(grass-.5);
        const channel=Math.min(shore,flat);
        if(channel<0){
          const float=grass*.6+coarse*.23+fleck*.17;
          if((flat<0||v< -451||u>715)&&float>.62&&channel> -59)
            return {z:-10.5,material:float>.7?"leaf":"pad"};
          return {z:-10.5,material:channel> -18?"shallows":flat<0?"bog":
            channel< -54+12*patch?"spring":"pond"};
        }
        if(channel<10)return {z:-7,material:grass>.42?"bank":"silt"};
        if(channel<23)return {z:-3.5,material:coarse>.54?"fringe":grass>.54?"bank":"silt"};
        if(channel<53+18*coarse)
          return {z:0,material:flat<shore||u>861?(grass>.51?"fen":"moss"):
            grass*.7+fleck*.3>.52?"chalk":"grit"};
        if(flat<70||u>865&&shore<95||shore<93&&u<340)
          return {z:0,material:patch>.59?"moss":patch>.44?"shade":"fringe"};
      }
      // 白い小道の敷板は棟に沿って南北に通し、玄関のところだけ直角に折る。
      const pavement=149+.04*v;
      if((u>=53&&u<=pavement&&Math.abs(v)<=10)||
         (v> -220&&v<296&&Math.abs(u-pavement)<9))
        return {z:0,material:(u<pavement-6?Math.abs(u-67):Math.abs(v))%23<2?"seam":"slab"};
      if(v>335&&v<660&&u>289&&u<717&&below(u,v,corral)){
        return {z:0,material:patch>.68?"dung":grass>.48&&fleck<.39?"dust":"yard"};
      }
      // 進入路から池へ下る枝道。細い二本の轍は牛囲いの口にも続く。
      const pondPath=Math.abs(u-access);
      const along=Math.abs(v-(44*Math.sin((u-257)/115)-24*Math.sin((u-257)/56)));
      const toPen=Math.abs(u-(570-134*(v/340)**2));
      const barnTurn=Math.abs(v-302-.17*(u-110));
      const dist=Math.min(v>=-307?pondPath:1e4,u>226?along+Math.max(0,(u-1260)*.09):1e4,
        v> -4&&v<357?toPen:1e4,u>57&&u<222?barnTurn:1e4,
        u>138&&u<238?Math.abs(v):1e4);
      const width=(u>661&&Math.abs(v)<108?12:20)+(grass-.5)*6;
      if(dist<width+5){
        const stripe=dist<6?patch<.47?"dust":"clay":dist<12+fleck*2?"track":"dust";
        if(dist<=width||fleck>.52)return {z:0,material:stripe};
      }
      if(u<5&&v>175&&v<646){
        const line=(v+.22*u+770)%48;
        return {z:0,material:line<13?"furrow":line<22||grass>.59?"crop":"olive"};
      }
      if(u<157&&v>261&&v<382)return {z:0,material:grass>.52?"yard":"dust"};
      if(u<268&&v> -290&&v<456){
        const border=Math.abs(u-115);
        if(border<21&&Math.abs(v)>29&&v<245)return {z:0,material:patch>.54?"shade":"olive"};
        return {z:0,material:patch>.61?"olive":patch>.42?"lime":"tuft"};
      }
      // 草は水際から青、黄緑、黄褐色へ。草原の低い膨らみは柵の外から始まる。
      const rise=Math.max(0,Math.min(1,Math.max((u-1010)/213,(v-694)/164,(-u-137)/170),Math.max(0,(along-26)/81)));
      const z=3.5*Math.round(rise*(.9+coarse*5.2));
      const blades=patch+.08*Math.sin(u/52+v/80)+.12*Math.max(0,1-Math.abs(v+276)/143);
      return {z,material:blades>.68?"rush":blades>.56?"tuft":blades>.39?"pasture":blades>.27?"seed":"litter"};
    }
    return {base:"land",color:colors.pasture,floorColor:colors.pasture,
      sample,colors,walkableMaterials,features:[],isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){
        return bakeRegionalSurface(renderer,camera,this,334,8,[.7,.82,.92,1,1.08,1.18,1.25],wet,"spring");
      }};
  }

  // 日陰の作業棚と開いた間口。長い棟は入口から北へ伸びる道の東側に置く。
  function machineryShed(){
    const a=[
      box(0,-11,11,29,2,11,"tan"),box(-28,-1,10,1.5,11,10,"tea"),
      box(17,-2,8,11,12,8,"wood"),box(16,11,9,10,.8,7,"deepTeal"),
      box(16,12,9,.6,.5,7,"steel"),box(-12,0,.5,16,11,.5,"steel"),
      box(-12,-8,7,12,1,1,"umber"),box(-18,-7,10,4,2,2,"tan"),
      box(-7,-7,10,4,2,2,"clay"),box(0,0,21,31,15,1,"ash"),
      box(-21,5,5,4,5,4,"gold"),box(-12,5,5,4,5,4,"sun"),
      box(-18,4,12,4,4,3,"gold")
    ];
    for(const x of [-28,1,28]){
      a.push(box(x,12,10,1.5,1.5,11,"umber"),
        rod(x,12,15,x+(x>5?-6:6),12,20,1.2,"wood"),
        rod(x,13,20,x,0,27,1.1,"iv"),rod(x,-13,20,x,0,27,1.1,"iv"));
    }
    for(let i=0;i<8;i++)a.push(box(0,0,22+i,32,16-i*2,.72,"steel"));
    a.push(rod(-32,0,30,32,0,30,1.15,"iv"),
      rod(-32,15,22,32,15,22,1.15,"patina"),
      box(-32,0,23,.6,13,1.9,"wood"));
    return a;
  }

  function fieldTractor(){
    const a=[
      box(0,0,10,7,19,4,"redTile"),box(0,10,16,8,11,6,"red"),
      box(0,22,16,7,1,5,"charcoal"),box(0,-11,15,5,4,2,"deep"),
      box(0,-14,18,5,1,4,"charcoal"),rod(5,4,20,5,4,32,1.5,"slate"),
      rod(5,4,32,4,4,34,1,"charcoal"),box(0,-9,30,10,8,1.4,"iv")
    ];
    for(const side of [-1,1]){
      a.push(oval(10*side,-10,10,5,11,11,"charcoal"),oval(14*side,-10,10,1.5,6,6,"gold"),
        oval(10*side,14,6,4,6,6,"charcoal"),oval(13*side,14,6,1.5,3,3,"gold"),
        box(5*side,23,19,1.7,.8,1.6,"foam"),
        box(9*side,-10,21,5,10,1,"red"),box(7*side,-13,25,1,1,5,"umber"));
    }
    return a;
  }

  function poolLanding(){
    const a=[box(0,0,6,21,15,1.1,"umber"),box(0,23,6,8,10,1,"wood"),
      box(0,34,7,8,4,1,"tea"),box(0,0,3,20,14,2.5,"cobalt"),
      box(0,0,4,21,15,.8,"sky")];
    for(let y=-15;y<16;y+=4)a.push(box(0,y,7.5,22,1.8,.6,y<5?"tea":"clay"));
    for(const x of [-18,18])for(const y of [-11,11]){
      a.push(box(x,y,16,1.35,1.35,10,"umber"),
        rod(x,y,19,x*.69,y,26,1.2,"tea"));
    }
    for(let y=17;y<33;y+=4)a.push(box(0,y,7.6,8,1.7,.54,"clay"));
    for(const x of [-18,18]){
      a.push(box(x,0,14,1,12,1,"wood"),rod(x,-11,8,x,11,14,1,"tea"),
        rod(x,11,8,x,-11,14,1,"tea"),box(x*.74,11,14,5,1,1,"wood"),
        rod(x,11,8,x*.47,11,14,1.1,"tea"));
    }
    a.push(box(0,-12,14,18,1,1,"tea"),box(0,0,26,24,17,1.1,"sea"),
      box(0,-7,27,24,10,1,"sea"),box(0,16,26,24,.8,1.1,"deepTeal"));
    // デッキの脇から水へ降りる金属梯子。
    for(const y of [-3,4])a.push(rod(-23,y,1,-23,y,12,1.05,"deepTeal"),
      rod(-23,y,12,-20,y,8,1,"deepTeal"));
    a.push(rod(-23,-3,4,-23,4,4,.9,"steel"));
    return a;
  }

  function floatingLeaves(){
    return [
      oval(-23,6,1,5,5,.75,"tan"),oval(-18,-5,1,8,8,1,"moss"),
      oval(-11,7,1,6,5,1,"lime"),oval(-2,-2,1,5,5,1,"redTile"),
      oval(6,5,1,6,6,.7,"moss"),oval(9,-7,1,7,6,1,"lime"),
      oval(14,13,1,5,5,1,"tea"),oval(18,4,1,4,4,1,"lime"),
      oval(23,-5,1,5,5,1,"moss"),oval(26,6,1,3,3,.7,"tan"),
      oval(-13,16,1,3,3,1,"moss"),oval(29,-16,1,4,4,1,"lime")
    ];
  }

  function giantAnteater(){
    return [
      rod(-7,-3,12,-11,-4,2,2.7,"umber"),rod(-11,-4,2,-7,-4,1,1.5,"charcoal"),
      rod(8,-4,10,12,-5,1,2.3,"ash"),oval(-6,0,13,12,6,8,"stoneShade"),
      oval(6,0,12,9,6,7,"charcoal"),rod(-6,3,17,8,5,8,3.4,"iv"),
      rod(-6,4,16,8,6,9,2.3,"charcoal"),rod(-10,3,12,-5,4,2,3,"stoneShade"),
      rod(9,4,10,7,5,4,2.9,"steel"),rod(7,5,3,10,5,1,1.9,"charcoal"),
      rod(9,0,14,17,0,12,4.6,"stoneShade"),rod(16,0,12,23,0,8,3.3,"stoneShade"),
      rod(22,0,8,31,1,3,1.85,"bronze"),oval(16,4,14,1.15,.7,1.1,"ink"),
      oval(11,4,15,1.6,.9,1.8,"umber"),oval(-18,0,12,8,6,6,"bronze"),
      oval(-23,-1,9,8,7,8,"charcoal"),rod(-24,0,14,-32,-3,4,3,"bronze"),
      rod(-21,4,12,-31,0,3,2.6,"stoneShade"),rod(-18,0,13,-29,4,5,2.4,"charcoal")
    ];
  }

  function penAndCattle(put,heading){
    // 開いた二本の門柱へ連なる横木。共有する杭は折れ点の片側だけに立てる。
    const gatePost=[box(0,0,12,3,3,12,"umber"),box(0,0,24,3.5,3.5,1.2,"tan"),
      box(0,0,18,3.5,3.3,1.5,"steel"),box(0,0,6,3.4,3.2,1.1,"steel")];
    for(let i=0;i<corral.length;i++){
      const [x,y]=corral[i],[u,v]=corral[(i+1)%corral.length];
      const du=u-x,dv=v-y,length=Math.hypot(du,dv),n=Math.ceil(length/58);
      const bearing=heading+90+Math.atan2(dv,du)*180/Math.PI;
      if(i===1||i===2)put("gate-"+i,gatePost,x,y,1,bearing);
      if(i===1)continue;
      for(let j=0;j<n;j++){
        const x0=x+du*j/n,y0=y+dv*j/n,r=length/(2*n),rise=(i+j)%3;
        const rails=[rod(-r,0,6,r,0,6,1.5,"umber"),rod(-r,0,13,r,0,13,1.55,"wood"),
          rod(-r,0,19,r,0,19,1.3,"tea")];
        if(j||i!==2)rails.push(rod(-r,0,0,-r-.5,0,20+rise,2.6,"umber"),
          oval(-r-.5,0,21+rise,2.8,2.7,1.4,"tan"));
        if((j===n-1&&i===0)||(i===2&&j===0)||(i===5&&j===1))
          rails.push(rod(-r,1,6,r,1,19,1.25,"tea"));
        put("corral-"+i+"-"+j,rails,x0+du/(2*n),y0+dv/(2*n),1,bearing);
      }
    }
    // 牛囲いの北に置いた水槽。水面は縁より一段低い。
    put("cattle-trough",[box(0,0,4,27,8,4,"umber"),box(0,0,8,29,10,2,"wood"),
      box(0,0,9,26,7,1.4,"deepTeal"),box(0,0,10,25,6,.55,"sea"),
      box(-24,-9,12,2,2,9,"steel"),rod(-24,-9,19,-24,0,19,1.7,"steel")],530,625,1.06,heading+85);
    // 立った淡灰の成牛。肩のこぶ、垂れた耳、濃い角先と胸下のひだ。
    put("grey-zebu",[
      rod(-11,-5,15,-15,-5,1,2.1,"steel"),rod(10,-4,14,8,-5,2,1.8,"ash"),
      rod(-12,5,14,-9,5,2,2,"iv"),rod(12,5,16,15,4,2,1.9,"iv"),
      oval(0,0,16,17,8,8,"foam"),oval(-11,1,17,7,8,7,"iv"),
      oval(9,0,22,6,6,6,"ash"),oval(14,0,17,7,6,6,"iv"),
      rod(14,2,17,16,2,9,2.4,"ash"),rod(12,0,18,22,1,21,5,"iv"),
      oval(22,1,20,5,5,6,"iv"),rod(22,2,19,27,4,15,3.2,"iv"),
      oval(28,4,15,2.7,3.3,2.3,"charcoal"),oval(24,5,21,1.4,1,1,"ink"),
      rod(21,4,22,18,9,19,1.8,"ash"),rod(21,-3,22,18,-7,20,1.4,"ash"),
      rod(23,2,24,21,6,29,1.2,"tan"),rod(21,6,29,20,7,31,.9,"charcoal"),
      rod(22,-2,24,20,-6,30,1.1,"umber"),rod(-16,0,18,-19,5,5,1.2,"ash"),
      oval(-18,5,5,1.4,1.4,3,"charcoal")
    ],374,466,1.19,18);
    // 前脚をたたみ、頭だけを上げている牛。
    put("resting-cow",[
      oval(-1,0,7,15,9,7,"iv"),oval(5,0,11,7,8,7,"foam"),
      rod(-10,6,6,3,9,2,3,"ash"),rod(6,6,4,16,6,2,2.7,"iv"),
      rod(9,0,9,16,2,16,5,"iv"),oval(17,3,17,6,5.5,5,"iv"),
      rod(18,4,17,20,9,13,3.6,"foam"),oval(20,10,13,3,2,2.5,"deep"),
      rod(16,7,18,12,11,18,1.9,"tan"),rod(16,0,18,14,-5,19,2,"tan"),
      rod(18,0,20,15,-3,24,1.15,"umber"),rod(16,5,20,13,8,24,1.1,"umber"),
      oval(18,8,18,1,1,1.1,"charcoal"),rod(-13,1,7,-16,-5,2,.95,"steel")
    ],422,571,1.14,158);
    // 向こうへ歩く赤褐色の牛。白い額から鼻筋へ斑が入る。
    put("chestnut-cow",[
      rod(-10,-5,14,-5,-6,1,2,"redTile"),rod(-11,4,16,-16,5,2,2.3,"clay"),
      rod(11,-4,13,16,-4,2,2.1,"redTile"),rod(12,5,16,9,6,1,2.2,"clay"),
      oval(0,0,15,17,8,7,"tea"),oval(-10,0,17,8,8.4,7,"clay"),
      oval(11,0,19,7,6,8,"tea"),rod(13,0,17,19,0,15,5,"clay"),
      oval(20,-1,14,5,5,6,"redTile"),rod(22,-2,17,26,-4,10,2.5,"iv"),
      oval(26,-4,10,2,3,2.2,"umber"),rod(20,3,17,16,9,16,1.9,"clay"),
      rod(20,-5,17,16,-10,15,1.6,"tea"),rod(20,1,18,17,5,23,1.2,"tan"),
      rod(19,-4,17,16,-7,23,1.2,"iv"),rod(-17,0,18,-21,-3,10,1.3,"tea"),
      rod(-21,-3,10,-18,-6,3,1.3,"charcoal")
    ],463,444,1.18,-21);
    put("bull-calf",[
      rod(-8,3,9,-10,3,1,1.4,"clay"),rod(-8,-2,9,-6,-3,1,1.5,"wood"),
      rod(6,-3,10,6,-3,1,1.45,"tea"),rod(8,3,9,11,3,1,1.45,"iv"),
      oval(-1,0,10,11,5,5,"clay"),oval(-6,1,11,5,5,5,"iv"),
      rod(6,0,12,13,0,14,3.8,"tea"),oval(14,0,13,4,4,4,"clay"),
      rod(13,0,15,11,6,15,1.5,"tea"),rod(13,0,15,11,-6,15,1.5,"wood"),
      oval(17,1,11,2,2.8,1.5,"umber"),rod(-10,0,10,-14,-1,6,1,"tea")
    ],474,497,1.06,-31);
    put("grazing-steer",[
      rod(-11,4,13,-13,6,2,2,"ash"),rod(-12,-4,13,-8,-6,1,2,"steel"),
      rod(9,-4,14,6,-5,2,2,"ash"),rod(10,4,15,14,5,1,1.9,"iv"),
      oval(0,0,16,17,8,8,"ash"),oval(-9,1,17,9,8,7,"iv"),
      oval(9,0,21,5,7,6,"iv"),rod(13,0,18,20,1,8,5,"foam"),
      rod(19,1,9,26,2,4,4,"iv"),oval(27,2,3,3,3,2,"deep"),
      rod(19,-1,10,23,-8,12,1.3,"tan"),rod(20,4,11,18,9,9,1.9,"steel"),
      rod(21,4,10,25,9,13,1.25,"umber"),rod(-16,0,18,-21,3,6,1,"ash"),
      oval(-21,3,6,1.7,1.2,2.8,"deep")
    ],603,489,1.24,169);
    put("dozing-heifer",[
      oval(0,0,6,13,8,6,"foam"),oval(-8,2,7,7,7,6,"iv"),
      rod(-10,6,5,7,8,2,2.6,"ash"),oval(9,0,9,7,6,7,"ash"),
      rod(11,0,9,13,6,10,4,"iv"),oval(8,9,7,5,4,4,"iv"),
      oval(4,10,6,2,2,2,"umber"),rod(12,7,11,15,10,14,1.5,"tea"),
      rod(-13,0,7,-11,-8,2,1.2,"tan")
    ],584,568,1.17,6);
    put("dark-bull",[
      rod(-12,-5,13,-13,-5,1,2,"umber"),rod(10,-5,15,10,-6,1,2,"charcoal"),
      rod(-12,5,14,-9,5,1,2.2,"tea"),rod(12,6,13,10,7,1,2,"iv"),
      oval(-2,0,17,18,9,8,"umber"),oval(10,0,22,7,8,8,"wood"),
      rod(13,0,19,19,4,16,6,"umber"),oval(20,5,16,5,6,6,"charcoal"),
      rod(20,7,19,24,9,11,2,"tan"),oval(24,9,11,3,3,2,"wood"),
      rod(19,9,18,16,14,15,1.8,"wood"),rod(20,3,20,19,-5,24,1,"tan"),
      rod(18,7,19,17,12,25,1.4,"tan"),rod(-18,0,18,-22,5,5,1.3,"umber")
    ],576,392,1.09,145);
  }

  // イテヤシの掌状葉。太い葉柄が途中から扇に分かれ、外葉の先は下へ反る。
  function fan(x,y,z,dx,dy,lift,spread,tone){
    const d=Math.hypot(dx,dy),sx=x+dx*.54,sy=y+dy*.54,sz=z+lift*.6+2;
    const a=[rod(x,y,z,sx,sy,sz,1.3,"moss")];
    for(let i=-2;i<=2;i++){
      const reach=1-.048*i*i,side=spread*.5*i;
      const ex=x+dx*reach-dy*side/d,ey=y+dy*reach+dx*side/d,ez=z+lift-.64*i*i;
      a.push(rod(sx,sy,sz,ex,ey,ez,1.7,tone));
      if(lift<6)a.push(rod(ex,ey,ez,ex+dx*.04,ey+dy*.04,ez-3,1.05,tone));
    }
    return a;
  }

  function itePalms(){
    const tower=[oval(0,0,2,5,4,3,"umber"),rod(0,0,1,2,0,17,3,"tan"),
      rod(2,0,14,2,-1,44,2.4,"sandstoneGray"),rod(1,0,9,2,0,43,1.25,"tan"),
      oval(2,-1,42,6,6,6,"umber"),rod(3,0,42,7,-5,30,2.1,"tea"),
      rod(0,-3,41,-5,-6,31,2.6,"wood"),rod(1,3,42,-1,6,27,2.1,"tan"),
      ...fan(2,-1,43,-17,-8,5,7,"moss"),...fan(2,-1,44,6,-19,6,7,"moss"),
      ...fan(2,-1,43,21,-5,2,6,"moss"),...fan(2,-1,44,16,10,9,7,"lime"),
      ...fan(2,-1,43,-20,5,0,8,"moss"),...fan(2,-1,44,-11,13,8,7,"lime"),
      ...fan(2,-1,44,3,19,1,6,"moss"),...fan(2,-1,45,-3,-8,15,7,"lime"),
      ...fan(2,-1,44,-10,2,13,8,"moss"),...fan(2,-1,45,7,1,14,6,"lime")];
    const fruit=[rod(-2,0,1,-3,-2,19,3.4,"sandstoneGray"),
      rod(-3,-2,17,-1,-3,31,3.2,"wood"),oval(-1,-3,32,7,6,7,"umber"),
      rod(-3,-4,32,-9,-3,18,2.7,"tan"),rod(0,-6,31,4,-8,19,3,"wood"),
      rod(1,0,33,4,4,22,1.5,"tea"),oval(4,4,23,3.6,3.5,6,"redTile"),
      oval(-5,3,25,3.2,3.3,6,"clay"),...fan(-1,-3,32,-24,1,-3,8,"moss"),
      ...fan(-1,-3,33,-14,16,1,9,"moss"),...fan(-1,-3,32,4,23,2,8,"moss"),
      ...fan(-1,-3,33,19,9,-4,6,"moss"),...fan(-1,-3,34,22,-12,5,7,"lime"),
      ...fan(-1,-3,33,-5,-21,3,9,"moss"),...fan(-1,-3,33,-18,-12,10,8,"lime"),
      ...fan(-1,-3,34,10,9,14,9,"lime"),...fan(-1,-3,35,3,-6,17,5,"moss"),
      ...fan(-1,-3,33,-11,4,16,6,"lime")];
    const young=[oval(1,1,6,5,4,7,"wood"),rod(1,1,4,0,2,15,4,"tea"),
      ...fan(0,2,15,16,15,0,6,"moss"),...fan(0,2,14,-19,9,4,7,"moss"),
      ...fan(0,2,15,-9,-14,4,8,"moss"),...fan(0,2,15,13,-15,7,6,"lime"),
      ...fan(0,2,15,-3,5,19,6,"lime"),...fan(0,2,15,1,17,11,8,"moss"),
      ...fan(0,2,16,-12,1,12,7,"lime")];
    return {tower,fruit,young};
  }

  function yardTrees(){
    const broad=[rod(-2,0,1,-1,1,17,4,"wood"),rod(0,1,11,11,4,22,2.6,"umber"),
      rod(-1,1,16,-12,-4,26,2.8,"umber"),rod(-6,0,19,-19,4,24,2.3,"wood"),
      rod(-1,0,13,4,-12,26,3,"wood"),oval(-18,3,27,13,11,8,"moss"),
      oval(15,6,26,15,11,8,"moss"),oval(5,-13,30,16,12,9,"moss"),
      oval(-11,-8,34,17,13,10,"moss"),oval(0,6,33,17,12,10,"moss"),
      oval(-10,10,36,10,9,6,"lime"),oval(9,-6,37,11,12,7,"lime")];
    const brake=[rod(-11,0,0,-15,1,19,2.6,"umber"),rod(-14,2,11,-25,-3,16,1.8,"wood"),
      rod(8,2,1,5,-1,16,3,"wood"),rod(5,1,13,18,1,27,2.8,"wood"),
      rod(14,1,21,3,3,29,2.3,"umber"),oval(-22,-3,20,11,9,7,"moss"),
      oval(-10,2,24,11,15,11,"moss"),oval(4,3,28,14,11,10,"moss"),
      oval(18,0,30,14,14,11,"moss"),oval(6,0,38,12,10,9,"lime"),
      oval(-14,-4,31,11,8,6,"lime"),oval(4,10,11,13,9,8,"moss")];
    const orchard=[rod(0,1,0,-1,-1,15,3.3,"wood"),rod(0,0,9,10,1,19,2.5,"wood"),
      oval(2,-5,21,13,11,14,"moss"),oval(12,2,19,9,10,9,"moss"),
      oval(-6,3,21,12,10,10,"moss"),oval(1,-1,30,10,9,8,"lime"),
      oval(-13,8,20,2.5,2.5,3,"sun"),oval(5,10,23,2.4,2.4,3,"gold"),
      oval(16,7,17,2.5,2.5,3,"sun")];
    const banana=[rod(-5,-5,2,-8,-2,23,2.3,"lime"),rod(3,2,0,7,4,21,3,"moss"),
      rod(7,4,16,15,3,31,2.3,"lime"),rod(-8,-2,19,-5,-7,34,2.5,"moss")];
    for(const [x,y,z,dx,dy,dz] of [[-8,-2,21,-15,4,3],[-8,-2,21,-6,13,1],[-8,-2,22,4,-10,7],
      [7,4,18,6,12,4],[7,4,21,14,1,5],[7,4,21,-4,14,9],[7,4,21,9,-10,8]]){
      banana.push(rod(x,y,z,x+dx*.65,y+dy*.65,z+dz+4,2.1,"moss"),
        rod(x+dx*.65,y+dy*.65,z+dz+4,x+dx,y+dy,z+dz,3.6,dx<0?"lime":"moss"),
        rod(x+dx,y+dy,z+dz,x+dx*1.25,y+dy*1.2,z+dz-6,2.3,"moss"));
    }
    banana.push(oval(-11,0,15,2.8,3,6,"gold"));
    const blossom=[oval(1,3,6,13,10,6,"moss"),oval(-12,-3,10,10,9,9,"moss"),
      oval(11,0,10,9,9,9,"moss"),oval(3,0,14,11,7,6,"moss"),
      oval(-14,1,14,5,5,4,"red"),oval(-6,3,18,5,4,4,"berry"),
      oval(6,5,16,4,4,4,"red"),oval(14,4,12,4,4,3,"berry")];
    const trumpet=[oval(0,0,5,9,8,5,"moss"),oval(-7,0,8,6,6,5,"lime"),
      oval(7,3,7,7,5,5,"moss"),oval(3,2,9,3,3,3,"sun"),
      oval(-6,3,12,4,4,3,"gold"),oval(9,7,9,3,3,3,"gold")];
    const twist=[rod(1,-1,0,-4,1,13,3.2,"umber"),rod(-4,1,13,3,2,23,3,"wood"),
      rod(-4,1,13,-16,-2,21,2.3,"wood"),rod(-16,-2,21,-22,1,21,2.1,"umber"),
      rod(3,2,21,22,4,30,2.5,"umber"),rod(2,2,21,-3,3,34,2.2,"umber"),
      rod(-2,0,16,-4,-11,25,1.8,"umber"),oval(20,3,32,13,10,6,"moss"),
      oval(-23,0,24,10,11,6,"moss"),oval(-8,-8,29,12,10,7,"moss"),
      oval(-8,3,36,12,9,6,"moss"),oval(8,3,35,15,8,6,"lime"),
      oval(-18,-4,29,8,8,4,"lime")];
    return {broad,brake,orchard,banana,blossom,trumpet,twist};
  }

  function meadowPlants(){
    const brush=[oval(0,0,6,10,9,7,"moss"),oval(10,3,7,10,8,7,"moss"),
      oval(-12,-2,4,11,8,5,"lime"),oval(3,2,12,11,7,6,"lime")];
    const bunch=[oval(-8,1,2,10,6,3,"moss"),oval(7,-1,2,10,6,2,"lime"),
      rod(-10,0,2,-16,-1,10,1.7,"lime"),rod(-9,0,3,-5,1,13,1.6,"gold"),
      rod(-4,1,3,-1,1,8,1,"lime"),rod(4,-2,2,11,1,13,1.4,"lime"),
      rod(7,0,2,17,2,8,1.5,"gold")];
    const waving=[oval(-6,0,2,17,8,2,"lime"),oval(16,-1,1,11,6,1.5,"gold")];
    for(const [x,y,dx,h] of [[-22,1,3,8],[-13,-3,7,18],[-8,4,3,13],
      [-2,-1,5,22],[5,4,9,11],[11,0,5,17],[19,-2,7,12],[24,1,4,8]]){
      waving.push(rod(x,y,0,x+dx,y+2,h,1.1,h>12?"lime":"gold"),
        oval(x+dx,y+1,h,1.8,1.6,3,h>17?"iv":"gold"));
    }
    const reeds=[oval(-7,1,2,13,6,2,"moss"),oval(9,3,1,12,9,2,"moss"),
      rod(-8,1,1,-17,3,16,1.9,"moss"),rod(-6,0,1,-9,2,22,1.2,"lime"),
      rod(-4,0,1,1,2,15,1.7,"moss"),rod(-1,0,1,4,1,24,1.1,"moss"),
      rod(8,3,1,15,2,17,1.8,"lime"),rod(8,3,1,6,6,13,1.8,"moss"),
      rod(14,3,1,21,1,9,1.6,"lime"),oval(-9,2,22,1.5,1.5,4,"tea")];
    return {brush,bunch,waving,reeds};
  }

  function arrange(scene,model,heading){
    function put(name,parts,u,v,size=1,angle=heading){
      model(name,parts);
      scene.place(name,u,v,size,angle);
    }
    put("waikin-workshop",machineryShed(),25,307,1.49);
    put("red-tractor",fieldTractor(),135,358,1.21,heading+21);
    put("swimming-deck",poolLanding(),405,-321,1.34,heading+90);
    model("pond-leaves",floatingLeaves(),heading,true);
    scene.place("pond-leaves",706,-516,1.29,28);
    put("anteater",giantAnteater(),1128,195,1.45,5);
    penAndCattle(put,heading);
    const plants={...yardTrees(),...itePalms(),...meadowPlants()};
    for(const [name,parts] of Object.entries(plants))model(name,parts);
    function cluster(name,stems){
      for(const [u,v,size,angle] of stems)scene.place(name,u,v,size,angle);
    }
    // 菜園を囲む果樹と、客棟脇の赤い花、明るい黄色の小花。
    cluster("orchard",[[-159,128,1.34,307],[-178,5,1.6,205],[-111,159,1.2,330],
      [-61,212,1.36,276],[-11,65,1.18,204],[52,445,1.31,67],[4,483,1.17,123]]);
    cluster("banana",[[-132,198,1.18,245],[-48,141,1.57,348],[-6,-119,1.41,116],
      [77,254,.96,196],[99,414,1.01,48],[181,-263,1.33,183]]);
    cluster("blossom",[[14,108,1.06,55],[111,260,.87,319],[16,-157,1.2,17],
      [147,-239,.95,103],[193,-225,1.22,71],[63,396,1.09,137],[-83,16,1.02,3]]);
    cluster("trumpet",[[32,74,.98,87],[15,-77,1.2,30],[114,-228,1.29,205],
      [128,261,1,243],[166,431,1.26,88],[49,373,.97,134],[215,-282,.97,105]]);
    // 遊泳池と、その向こうの低湿地。ヤシの根元は白い土手の外に置く。
    cluster("tower",[[228,-338,1.2,192],[285,-302,.95,288],[315,-469,1.16,33],
      [545,-662,1.26,74],[713,-636,1.11,265],[813,-606,1.43,134],
      [907,-348,1.3,26],[989,-383,1.51,196],[941,-275,1.14,313]]);
    cluster("fruit",[[177,-351,.99,255],[253,-365,1.22,351],[267,-265,.93,103],
      [379,-532,1.13,131],[484,-638,1.33,217],[681,-665,.94,89],
      [782,-608,1.27,322],[898,-540,1.04,26],[929,-421,1.22,302],
      [876,-314,1.11,166],[1027,-337,1.34,212]]);
    cluster("young",[[156,-284,.9,53],[311,-294,.84,288],[448,-595,.99,301],
      [619,-652,1.39,243],[727,-618,1.03,81],[892,-576,1.31,130],
      [904,-392,.99,342],[967,-317,.85,212],[825,-299,1.11,29],[748,-328,.97,259]]);
    cluster("reeds",[[310,-404,.87,80],[345,-458,.98,214],[425,-519,.94,346],
      [614,-600,.92,215],[735,-584,.88,105],[816,-578,.82,48],
      [869,-507,1,117],[891,-400,1.08,28],[781,-363,.94,319],
      [664,-358,.82,142],[523,-342,.79,19],[463,-306,.73,106]]);
    // 岸から離れて枝の多い林になり、乾いた放牧地では低い木がまばらになる。
    cluster("broad",[[-285,11,1.56,312],[-183,-52,1.31,80],[-80,-192,1.52,12],
      [52,-276,1.2,277],[162,-371,1.21,224],[396,-584,1.09,146],
      [748,-634,1.29,175],[991,-487,1.37,209],[112,545,1.5,4],[341,784,1.62,18]]);
    cluster("brake",[[-264,109,1.39,143],[-114,-81,1.36,302],[-21,-241,1.12,26],
      [116,-321,1.44,142],[316,-549,1.26,233],[650,-686,1.03,48],
      [1041,-392,1.47,175],[290,759,1.16,223],[412,789,1.03,267]]);
    cluster("twist",[[-18,-50,.89,218],[139,598,1.26,91],[763,526,1.39,113],
      [966,421,1.27,346],[1298,176,1.44,139],[1171,-161,1.18,251]]);
    cluster("brush",[[-239,24,1.1,3],[-201,176,1.14,313],[-59,248,1.14,79],
      [68,-212,.89,109],[133,-375,1.06,295],[339,-511,.91,13],[963,-450,1.18,139],
      [808,-267,1.23,207],[287,-241,.88,58],[7,410,.95,16],[104,496,1.3,264],
      [200,683,1.2,307],[483,735,.97,247],[775,482,1.15,341],[926,400,1.2,136],
      [1279,143,1.12,297],[1155,-228,1.15,37],[1352,-92,1.1,244]]);
    cluster("waving",[[50,528,.92,52],[121,662,1.09,351],[307,867,1.03,160],
      [450,824,1.07,26],[543,705,.96,281],[805,606,1.21,191],[735,358,.89,142],
      [890,315,.98,7],[1024,337,1.24,323],[1158,365,.98,163],[1283,188,1.13,37],
      [1252,-201,.99,125],[1023,-261,.93,202],[748,-278,.86,12],
      [597,-279,.94,163],[480,-245,.92,317],[41,-376,.87,2]]);
    cluster("bunch",[[170,-445,1.17,38],[22,146,.84,325],[168,506,1.08,152],
      [274,593,.98,286],[288,716,1.07,205],[404,695,.87,333],[600,673,1.19,104],
      [745,436,.97,141],[537,262,.92,61],[640,239,.84,286],[745,304,.98,152],
      [963,307,1.06,158],[1093,278,.98,352],[1208,100,1.14,19],[1301,211,1.12,131],
      [1103,-78,1.06,254],[1166,-184,.91,105],[956,-234,.92,219],[632,-226,.83,35],
      [462,-218,.91,156],[260,-212,.73,21],[566,-311,.82,116]]);
  }


  const terrain=makeSavanna(),fort=gardenCabin();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:3,place:"ガイアナ",key:"waikin-ranch",
    name:"ルプヌニ草原のワイキン牧場",
    site:"ガイアナ南西部・ルプヌニ中央のワイキン牧場",
    landmark:"ワイキン牧場の客棟",
    description:"青緑の屋根の宿から白い小道をたどると、草原にのびる赤土の道に出る。木の柵の中では白い牛がひと休み。イテヤシの林のそばには、雨の少ない季節にも水がわく池がある。",
    sources:[
      ["ワイキン牧場｜母屋周辺の池と林、牧畜と客棟","https://www.waikinranch.com/"],
      ["Steller｜ワイキン牧場の地図上の位置","https://steller.co/p/waikin-ranch-jFDfmHBbz2St52Tn93b4er"],
      ["Esri World Imagery｜牧場の北側と客棟の列","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64239/43807"],
      ["Esri World Imagery｜客棟の南から池への道","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/64240/43807"],
      ["ワイキン牧場｜敷地と南の湿地の空撮","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/5fa559d7faef5704926be08e_An-aerial-view-of-Waikin-Ranch..jpg"],
      ["Tourism Guyana｜牧場の広場と客棟正面","https://tourismguyana.gy/wp-content/uploads/2022/10/Ranch8-1024x682.jpg"],
      ["ワイキン牧場｜ベランダの木柱と側面の階段","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/6176d4e5b644072cd3d80b68_Waikin%20March%202021-124.jpg"],
      ["ワイキン牧場｜壁のレンガと横桟の窓","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/6176d4e413c6b20faf1fb6a2_Waikin%20March%202021-55.jpg"],
      ["Sunvil｜客棟の庭側の折戸とベランダ","https://www.sunvil.co.uk/holidays/guyana/lethem/accommodation/waikin-ranch"],
      ["Tourism Guyana｜湧水池と林の保全区画","https://tourismguyana.gy/waikin-ranch/"],
      ["ワイキン牧場｜遊泳池の白い岸と桟橋の空撮","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/5fa55f1124f6db2afcde79b4_the-swimming-pond.jpg"],
      ["Tourism Guyana｜水面から見たデッキと浮葉","https://tourismguyana.gy/wp-content/uploads/2022/10/Ranch10.jpg"],
      ["ワイキン牧場｜水際の樹冠と低い草","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/5fa560f461533d2d58941dc7_wetlands.jpg"],
      ["Guyana Times International｜イテヤシと牧草地","https://www.guyanatimesinternational.com/explore-waikin-ranch/"],
      ["Guyana Times International｜牛追い場の柵と開口","https://www.guyanatimesinternational.com/wp-content/uploads/2017/12/Rounding-up-cattle-on-the-ranch-300x208.jpg"],
      ["Tourism Guyana｜前庭から続く赤土の乗馬道","https://tourismguyana.gy/wp-content/uploads/2022/10/Ranch6.jpg"],
      ["Tourism Guyana｜牛囲いの入口と座る白牛","https://tourismguyana.gy/wp-content/uploads/2022/10/Ranch5-1024x485.jpg"],
      ["ワイキン牧場｜草地に広がる牛の群れ","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/5fa559d7c8f7bd563c380ca8_Vaqueros-riding-with-a-herd-of-cattle.jpg"],
      ["ワイキン牧場｜オオアリクイの横姿","https://cdn.prod.website-files.com/5f031aa014696c3a6d4585e3/5fa55f12752136143194a214_a-giant-anteater.jpg"],
      ["ガイアナ政府｜ルプヌニの雨季と乾季","https://lcds.gov.gy/wp-content/uploads/2023/01/Maritime-Economy-Plan-Guyana-2021.pdf#page=45"],
      ["WWF｜ルプヌニ湿地の乾季の地形","https://wwflac.awsassets.panda.org/downloads/wetlands_of_guyana.pdf#page=91"],
      ["WWF｜湿ったサバンナに立つイテヤシ","https://wwflac.awsassets.panda.org/downloads/wwf_bat_sr_low_res_1.pdf#page=219"],
      ["シンガポール国立公園庁｜イテヤシの葉と実","https://www.nparks.gov.sg/florafaunaweb/flora/7/7/7798"],
      ["Guyana Times｜トラクターと牧場の作物","https://guyanatimesgy.com/waikin-ranch-home-to-400-bird-species/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("waikin-cabin",fort);
      arrange(scene,model,art.camera.heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),glint=fieldSeaPixel(view,mask);
          ctx.save();
          ctx.fillStyle="#d1f4d8";
          // 水辺をゆっくり横切る風。浮葉や桟橋に重なる格子は描かない。
          const step=3.5*view.scale;
          for(let y0=0;y0<view.height;y0+=step){
            const y=(Math.round(y0)+Math.round(y0+step))>>1;
            const wave=y*.47+Math.sin(y*.82)*13;
            for(let x0=0;x0<view.width;x0+=step){
              const x=(Math.round(x0)+Math.round(x0+step))>>1;
              if(!mask[y*view.width+x])continue;
              const wind=Math.cos(x*.114+wave-time*2.3)*.74+Math.sin(y*.71-time*1.7+x*.037)*.26;
              if(wind>.77){ctx.globalAlpha=(wind-.77)*1.62;glint(ctx,x,y);}
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"waikin-cabin",x,y,scale*fortScale);}
      };
    }
  },28*fortScale+4,6*fortScale));
})();
