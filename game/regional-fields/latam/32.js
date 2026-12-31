"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise,clamp}=createFieldTerrainGrid();
  const fortScale=1.72, porch=19;
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const colors={
    leaf:"#78a160",brush:"#578856",fern:"#457966",lawn:"#96b867",hay:"#b3be6b",
    coffee:"#527f47",furrow:"#897048",bark:"#755840",trail:"#ce9d64",dust:"#dbb47b",earth:"#b48959",
    step:"#b59073",timber:"#927053",volcanic:"#897c75",scree:"#716467",slate:"#544d58",
    tuff:"#b88668",stratum:"#c49f79",rust:"#994d3b",shale:"#785359",basalt:"#534751",
    gypsum:"#e3d5b1",ochre:"#c59544",sulfur:"#f2d257",lemon:"#f4e891",rim:"#dde5ac",
    lake:"#45ceb1",spring:"#63dfba",aqua:"#8cebc0",milky:"#acf0c8",jade:"#38b6a4"
  };
  const wet=new Set(["lake","spring","aqua","milky","jade"]);
  const walkableMaterials=new Set(["leaf","brush","fern","lawn","hay","coffee","furrow","bark",
    "trail","dust","earth","step","timber","volcanic","scree"]);
  // 火口の西は内壁の噴気帯。旧火口ほど北西に軸がずれ、東側の縁が重なる。
  function ilamatepec(u,v,stone,grain){
    const x=(u-609)/170,y=(v+380)/124;
    const r=Math.sqrt(x*x+y*y);
    if(r>3.65)return;
    const a=Math.atan2(y,x),scar=.038*Math.sin(5*a+.5)+.027*Math.sin(3*a-1)+.018*Math.sin(8*a+.6);
    const d=r+scar+stone*.055+grain*.024;
    if(d<=1){
      const flow=noise((u-v*.35)/79,(u*.2+v)/54);
      const shelf=d+flow*.16+grain*.035;
      return {z:7,material:shelf>1.054?"milky":shelf>.943?"aqua":
        shelf>.78||flow>.71?"spring":flow<.24&&d<.65?"jade":"lake"};
    }
    const chimney=clamp((-(.76*x+.65*y)/r-.61)*3.15,0,1);
    const gulley=noise((x/r)*21+stone*.8,(y/r)*21+r*.7);
    const groove=ease((gulley-.57)*3.05),cut=groove*.055;
    const bank=d+cut,terrace=Math.hypot(x-.036,y+.106)+stone*.056-scar*.55+cut;
    const wall=Math.hypot((x-.093)*.88,(y+.38)*.97)+stone*.09+grain*.02+cut;
    const ridge=Math.hypot((x-.15)*.8,(y+.66)*.93)+stone*.21+scar+cut;
    const notch=.75+.25*Math.sin(a*3.0+.75),split=ease((x-.5*y-.12)*4);
    const first=ease((bank-1.05)/.11),second=ease((terrace-1.335)/.078);
    const upper=ease((wall-1.75)/.12),crest=ease((ridge-2.25)/.165);
    const wallHeight=9+first*(12+5*notch)+second*(12+8*split)+upper*(14+9*notch)+crest*(9+10*split);
    const outer=1-ease((ridge-2.48)/.79),lower=ease((-v-197+9*stone)/95);
    const z=7+lower*outer*Math.max(2,wallHeight-7+stone*10+grain*3-9*groove)*ease((d-1)*15);
    const stain=chimney*.195+stone*.055+grain*.034;
    let material;
    if(d<1.024+stone*.036)material="rim";
    else if(d<1.06+stain&&chimney>.09)material=grain>.21?"lemon":stone<-.27?"ochre":"sulfur";
    else if(d<1.104+stain||groove>.66&&d<1.35)material=chimney>.55&&grain<0?"ochre":"gypsum";
    else if(terrace<1.27)material=groove>.63?"shale":stone>.08?"stratum":"tuff";
    else if(terrace<1.4)material=groove>.59?"basalt":"rust";
    else if(terrace<1.51)material=stone>.16?"volcanic":"shale";
    else if(terrace<1.6)material=groove>.66?"scree":"stratum";
    else if(wall<2.15||ridge<2.48){
      const band=wall+.066*Math.sin(a*6)+.04*grain;
      if(groove>.84)material="basalt";
      else if(band<1.67)material=grain>.07?"tuff":"rust";
      else if(band<1.82)material=stone>.13?"shale":"basalt";
      else if(band<2.02)material=grain<-.18?"shale":"rust";
      else if(band<2.16)material=stone>-.06?"stratum":"tuff";
      else material=grain+stone>.06?"volcanic":"scree";
    }else material=stone+grain*.4>.09?"volcanic":groove>.65?"slate":"scree";
    return {z,material,dry:Math.min(outer,lower)};
  }

  const climb=[[298,33],[276,-42],[304,-120],[289,-178],[276,-206],[287,-268],
    [305,-302],[306,-357],[345,-367],[355,-305],[412,-266],[464,-258],[519,-234]];
  const garden=[[243,18],[226,105],[175,195],[120,262],[96,341],[114,402],[184,429],
    [235,456],[291,505],[344,595],[386,698],[475,763],[565,792]];
  function trailDistance(u,v,path){
    let min=1e6;
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[e,f]=path[i];
      const x=u-a,y=v-b,dx=e-a,dy=f-b;
      const t=clamp((x*dx+y*dy)/(dx*dx+dy*dy),0,1);
      const du=x-dx*t,dv=y-dy*t;
      min=Math.min(min,du*du+dv*dv);
    }
    return Math.sqrt(min);
  }
  const coffeeFold=u=>58*Math.sin((u-506)/148)+.105*(u-610);
  function sample(u,v){
    const green=noise((u+37)/83,(v+61)/73)-.5;
    const grain=noise((u+12)/13,v/15)-.5;
    const patches=noise((u-v*.38)/31,(v+u*.17)/22)-.5;
    const mottled=green+patches*.61+grain*.28;
    let z=0,material=mottled>.275?"hay":mottled>-.09?"lawn":mottled>-.355?"leaf":"brush";
    if(v< -185){
      const north=ease((-v-193+green*7)/124),hill=15+green*29+grain*3;
      z=north*hill;
      material=mottled>.32?"lawn":mottled>-.05?"leaf":mottled>-.26?"brush":"fern";
      if(u>168){
        const mountain=ilamatepec(u,v,patches,grain);
        if(mountain&&mountain.dry===undefined)return mountain;
        if(mountain){
          const stone=ease((u-274+green*68)/142)*ease((-v-190+green*11)/60);
          z+=(mountain.z-z)*stone;
          if(stone>.52)material=mountain.material;
          if(mountain.dry<.25&&green>.025&&stone<.9)material="brush";
        }
      }
      // 展望台の柱と梯子を据える広場は一枚の平場。
      const terrace=Math.max(Math.abs(u-219)-47,Math.abs(v+250)-40);
      if(terrace<41){
        z+=(3.5-z)*(1-ease(terrace/41));
        if(terrace<5+green*10)material=patches>.24?"dust":"earth";
      }
    }else if(v>197){
      const fold=coffeeFold(u),across=v-fold;
      const orchard=ease((u-366-.14*(v-370)+28*green)/95)*ease((across-267+green*38)/74);
      if(orchard>0){
        const slope=3.5*Math.floor((across+8*patches-322)/98);
        z=orchard*clamp(-slope,-17.5,0);
        const strip=(across+grain*7+patches*4-320)/64;
        const row=Math.abs(strip-Math.round(strip));
        if(orchard>.26)material=row<.27?(patches>.16?"brush":"coffee"):row<.39?"furrow":green>.12?"earth":"bark";
      }else if(v>590||u<0){
        const hill=ease((v-594)/106)+ease(-u/95);
        z=hill*(8+16*green);
        if(mottled<-.16)material="fern";
      }
    }
    if(v> -44&&Math.abs(u-714-.12*(v-515)+green*12)<10)material=grain>.12?"dust":"trail";
    if(u< -33||u>980){
      const cover=ease(Math.max(-u-34,u-982)/134);
      z+=(13+21*green+5*patches)*cover;
      if(mottled<cover-.53)material=mottled>.22?"leaf":mottled>-.04?"brush":"fern";
    }
    // 山荘前の土道は一度南に膨らんでから森の縁へ抜ける。
    const bend=39*Math.sin((u-76)*Math.PI/427)+13*Math.sin((u-76)*Math.PI/210);
    const along=Math.abs(v-bend-10*green-4*patches);
    const gap=along-(34+12*Math.cos((u-70)/119)+9*patches);
    const pad=Math.max(Math.abs(u-73)-34,Math.abs(v)-66);
    if(pad<3)material=pad>0?"timber":Math.floor((u-4)/9)%3===1&&grain>-.14?"step":"dust";
    else if(gap<0)material=along<19&&grain<.27?"dust":mottled<-.26?"earth":"trail";
    else if(gap<9&&patches>.01)material="earth";
    if(v<48&&v> -400&&u>205&&u<624){
      const lane=trailDistance(u,v,climb);
      if(lane<12+2*patches)material=lane>8?"earth":v< -247?"step":"trail";
    }
    if(u>53&&u<600&&v>0&&v<830){
      const lane=trailDistance(u,v,garden);
      if(lane<15+3*patches)material=lane>11?"earth":green<-.18?"trail":"dust";
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.brush,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,347,7,[.74,.84,.93,1,1.08,1.16,1.27],wet,"jade");
    }
  };

  // 正面の広い軒を石巻きの柱で支え、ポーチの中央から庭へ出る。
  function casaCristal(){
    const p=[
      box(0,-8,2,29,19,2,"stoneShade"),box(0,-8,5,29,19,1,"tea"),
      box(0,-8,13,28,18,8,"umber"),box(-30,-6,1,3,22,1,"tea"),
      box(0,12,1,28,2,1,"tan"),box(0,10,14,28,1,7,"sky"),box(0,11,18,28,.55,2,"ice"),
      box(-28,-8,14,1,19,8,"sea"),box(-29,-8,17,.6,19,3,"sky"),
      box(-29,-8,6,.7,19,1,"tan"),box(0,11,6,29,.7,1,"tan")
    ];
    for(const z of [11,16,21])p.push(box(-30,-8,z,.7,19,.55,"umber"),box(0,11,z,29,.7,.55,"umber"));
    for(const y of [-27,-21,-15,-9,-3,3,10])p.push(box(-30,y,13,.7,.72,9,"umber"));
    for(const x of [-28,-22,-16,-10,10,16,22,28])p.push(box(x,11,13,.8,1,9,"umber"));
    p.push(box(0,10,10,9,3,10,"wood"),box(0,13,9,7,.6,9,"ink"),
      box(-7,14,9,1,1,8,"tea"),box(7,14,9,1,1,8,"clay"),box(0,14,19,9,1,1,"wood"));
    for(const x of [-19,19])p.push(box(x,15,1,10,4,1,"wood"),box(x,18,2,11,1,.65,"tan"));
    for(const x of [-30,-15,12,29]){
      p.push(box(x,16,10,2,2,10,"sandstoneGray"),box(x,16,2,2.5,2.5,2,"stoneShade"),
        box(x,16,19,2.4,2.4,1,"umber"));
      for(const z of [5,10,15])p.push(box(x,16,z,2.2,2.2,.65,"steel"));
    }
    // ガラスの妻面と赤い破風。瓦は途中で分けずポーチの外まで延ばす。
    for(let k=0;k<12;k++){
      const span=25-2.1*k;
      p.push(box(0,-6,22+k,29,span,.66,"wood"));
      if(span>4)p.push(box(-29,-7,22+k,.7,span-4,.6,k>5?"ice":"sky"));
    }
    p.push(box(-30,-6,26,.85,1,7,"umber"),box(-30,-6,22,1,22,1,"umber"),
      rod(-30,-25,22,-30,-7,30,.94,"umber"),rod(-30,11,22,-30,-6,30,.94,"umber"),
      box(0,18,20,33,2,1,"umber"),box(0,-32,20,33,1,1,"umber"));
    for(let k=0;k<=13;k++){
      const y=27-k*2.06,z=21+k;
      for(const s of [-1,1])p.push(box(0,-6+s*y,z,34,1.3,.93,k%5===0?"clay":"redTile"));
    }
    p.push(rod(-34,-33,21,-34,-6,34,1,"redTile"),rod(-34,-6,34,-34,21,21,1,"redTile"),
      box(0,-6,35,34,1.4,1,"clay"),box(0,22,21,34,1,1,"redTile"),
      box(-15,-17,30,3,3,10,"sandstoneGray"),box(-15,-17,34,3.2,3.3,1,"ash"),
      box(-15,-17,38,3.4,3.4,.6,"stoneShade"),box(-15,-17,41,4,4,1,"iv"),
      box(-15,-17,43,2,2,1.5,"charcoal"),box(-15,-17,45,3,3,.7,"redTile"));
    return p;
  }

  // 展望台の柱、斜材、踊り場と登り梯子。梯子の下端は広場の土に届く。
  function mirador(){
    const p=[box(0,0,34,19,15,2,"umber"),box(0,0,36,20,16,1,"tan")];
    for(const x of [-16,16]){
      for(const y of [-12,12])p.push(box(x,y,24,1.5,1.5,24,"wood"),
        box(x,y,2,2.5,2.5,2,"sandstoneGray"));
      p.push(rod(x,-12,5,x,12,32,1.55,"tea"),rod(x,12,5,x,-12,32,1.4,"umber"),
        box(x,0,43,1,13,1,"tea"),box(x,0,48,1,13,1,"wood"));
    }
    for(const y of [-12,12])p.push(rod(-16,y,4,16,y,32,1.4,"wood"),
      rod(16,y,4,-16,y,32,1.5,"tea"));
    p.push(box(0,-12,47,17,1,1.3,"wood"),box(-6,12,47,10,1,1.3,"wood"),
      box(0,-12,42,17,1,1,"tea"),box(-6,12,42,10,1,1,"tea"),box(4,12,42,1,1,6,"wood"));
    for(const x of [4,15])p.push(rod(x,32,0,x,14,37,1.4,"umber"));
    for(let j=0;j<9;j++)p.push(box(9.5,31-2*j,3+j*4,6,1.35,1,"tan"));
    return p;
  }
  function picnicShelter(){
    const p=[box(0,0,1,24,17,1,"sandstoneGray"),
      box(0,1,10,15,5,1,"tan"),box(0,10,6,17,2,1,"tea"),box(0,-8,6,17,2,1,"tea")];
    for(const x of [-20,20])for(const y of [-13,13])p.push(box(x,y,12,1.6,1.6,12,"wood"));
    for(const x of [-11,11])p.push(box(x,1,5,1.4,12,5,"wood"));
    p.push(box(0,0,23,26,18,1,"umber"));
    for(let i=0;i<10;i++)p.push(box(0,0,24+i,27-i*1.6,19-i*1.8,.8,i===1?"red":"redTile"));
    p.push(box(0,0,34,12,1.7,1,"clay"));
    return p;
  }

  function camp(){
    const ridge=[box(0,-3,1,21,20,1,"umber")];
    for(let i=0;i<20;i++){
      const w=20-i*.94;
      ridge.push(box(0,-3,i+2,w,20,.8,"sun"),
        box(0,17,i+2,w*.68,1,.7,"redTile"));
      if(i<15)ridge.push(box(0,18,i+2,Math.max(.7,10-i*.64),.75,.75,"deep"));
    }
    ridge.push(rod(0,-26,23,0,21,23,1,"tan"),rod(0,21,23,-25,29,1,.75,"iv"),
      rod(0,-25,23,25,-31,0,.8,"tan"),rod(-21,-22,2,-21,17,2,1,"tea"),
      rod(-20,16,2,0,16,23,1,"iv"),rod(0,16,23,20,16,2,1,"iv"));
    const dome=[oval(0,0,1,24,18,2,"charcoal"),oval(0,0,2,23,17,19,"sea"),
      oval(0,0,4,22,16,18,"sky"),oval(-5,12,3,13,6,14,"cobalt"),
      oval(-5,15,4,10,5,10,"deep"),box(0,0,1,24,16,1.5,"deepTeal",1)];
    for(const s of [-1,1]){
      dome.push(rod(20*s,9,4,13*s,6,17,1,"ice"),rod(13*s,6,17,0,0,22,1,"ice"),
        rod(0,0,22,-15*s,-7,15,1,"foam"),rod(-15*s,-7,15,-20*s,-10,3,1,"foam"));
    }
    const table=[box(0,0,10,20,7,1.2,"tea"),box(0,-13,6,21,3,1,"wood"),
      box(0,13,6,21,3,1,"wood"),taper(7,2,11,5,2,2.2,1,"sky"),oval(-8,-2,12,4,3,1,"iv")];
    for(const x of [-14,14])table.push(rod(x,-10,0,x,5,9,1.5,"umber"),
      rod(x,10,0,x,-5,9,1.5,"wood"),box(x,0,5,1.5,15,1,"tea"));
    const fireRing=[oval(0,0,1,15,12,1,"charcoal"),rod(-9,-2,3,8,2,3,2.7,"umber"),
      rod(-5,6,6,6,-6,6,2.5,"wood"),rod(-7,-5,6,4,5,6,2,"tea")];
    for(const [x,y,w] of [[-15,1,5],[-12,9,5],[-6,12,4],[2,12,4],[10,9,5],[15,1,5],
      [12,-7,4],[5,-11,5],[-4,-11,4],[-11,-7,5]])
      fireRing.push(oval(x,y,2,w,4,w*.7,x+y<1?"sandstoneGray":"slate"));
    return {ridge,dome,table,fireRing};
  }
  const pompon=[
    taper(0,0,0,14,5,2,1,"umber"),oval(0,1,12,17,14,9,"deepTeal"),oval(-1,1,15,16,13,8,"moss"),
    rod(1,0,17,1,0,27,2.3,"wood"),oval(1,-1,27,11,12,7,"moss"),oval(0,0,30,10,11,5,"lime"),
    rod(1,0,31,-2,-1,39,1.7,"wood"),oval(-2,-1,40,7,7,7,"moss")];
  const gardenArch=[
    box(-20,0,9,7,9,9,"deepTeal",3),box(20,0,9,7,9,9,"deepTeal",3),
    rod(-20,0,14,-14,0,26,7.5,"moss"),rod(-14,0,26,0,0,30,7.7,"moss"),
    rod(0,0,30,14,0,26,7.5,"moss"),rod(14,0,26,20,0,14,7.5,"moss"),
    oval(-9,1,35,10,6,3,"lime"),oval(8,0,34,9,6,3,"lime")];
  const camellias=[
    oval(-9,3,5,14,8,6,"moss"),oval(8,-2,7,15,10,8,"deepTeal"),oval(7,-3,12,11,7,5,"moss"),
    oval(-14,4,10,5,3,3,"berry"),oval(-5,6,9,4,3,3,"red"),oval(-1,3,13,4,3,3,"pink"),
    oval(10,1,16,4,4,3,"berry"),oval(16,-7,12,4,4,3,"red"),oval(9,7,10,3,3,3,"pink")];
  const pickings=[
    taper(-4,2,0,11,8,12,.8,"tea"),taper(-4,2,4,1.6,10,10,.82,"tan"),
    taper(-4,2,10,2,12,12,.8,"gold"),oval(-4,2,12,10,8,2.4,"berry"),
    oval(-8,6,14,3,2,2,"red"),oval(-1,0,14,3,3,2.5,"red"),
    rod(-14,2,15,-4,2,21,1,"tan"),rod(-4,2,21,7,2,14,1,"tan"),
    oval(12,-6,7,8,7,9,"tan"),taper(12,-6,12,6,5,2,.8,"tan"),
    box(12,-6,18,2,2,1,"wood"),taper(12,-6,19,3,2,4,.9,"iv")];

  const hydrangeas=[
    oval(-9,-2,6,13,10,7,"deepTeal"),oval(8,1,6,15,9,7,"moss"),oval(1,5,9,11,7,5,"moss"),
    oval(-15,1,11,5,5,5,"sky"),oval(-8,-5,13,6,5,5,"lil"),oval(1,4,13,5,5,4,"ice"),
    oval(8,-2,12,5,6,6,"sky"),oval(16,4,11,5,4,4,"lil")];

  // 火山礫から葉が放射状に出る。背の高い株には花茎の先に分枝がつく。
  function quiote(){
    const p=[oval(0,0,2,9,8,3,"deepTeal"),rod(0,0,2,1,-1,48,1.8,"moss")];
    for(const [x,y,z] of [[-21,3,10],[-18,-6,16],[-9,5,25],[-2,-6,26],[10,-9,16],
      [15,7,10],[5,9,16],[-7,11,11],[20,-2,15],[12,-6,23]]){
      p.push(rod(0,0,3,x*.53,y*.54,z*.48,3.1,"deepTeal"),
        rod(x*.48,y*.48,z*.45,x,y,z,1.7,y<0?"sea":"moss"));
    }
    for(const [x,z] of [[-10,34],[10,37],[-8,40],[7,43],[-4,46],[2,50]])p.push(
      rod(1,-1,z-2,x,-1,z+1,1.1,"wood"),oval(x,-1,z+3,3.5,3,3,"gold"));
    return p;
  }
  const pencas=[
    oval(-10,1,3,11,9,4,"stoneShade"),oval(14,3,2,7,6,3,"sandstoneGray"),
    rod(-3,2,2,-18,-4,13,2.6,"moss"),rod(-1,1,2,-11,4,19,2.3,"deepTeal"),
    rod(-2,2,3,1,1,22,2.6,"moss"),rod(-3,0,1,7,-9,10,2.5,"deepTeal"),
    rod(-2,1,3,13,2,16,2.1,"sea"),rod(0,1,2,8,8,10,2.7,"moss"),
    rod(-3,0,1,-10,10,11,2.5,"sea")];
  const basalt=[
    oval(-7,0,3,13,9,4,"slate"),box(2,-5,5,8,7,5,"stoneShade",3),
    rod(9,1,4,15,0,7,5,"sandstoneGray"),box(-16,3,4,4,6,4,"umber",2),
    rod(-1,-4,10,8,-6,10,1.5,"tan")];
  const forestFern=[
    rod(0,0,1,0,2,14,2.7,"umber"),rod(0,2,14,-9,1,23,2,"deepTeal"),
    rod(-9,1,23,-22,4,17,3,"moss"),rod(0,2,14,10,2,19,2,"moss"),
    rod(10,2,19,19,5,12,3.1,"lime"),rod(0,2,14,1,0,26,2,"deepTeal"),
    rod(1,0,26,7,-7,24,3,"moss"),rod(0,2,14,-4,11,17,2.4,"lime"),
    rod(-4,11,17,-7,15,11,2.9,"moss"),oval(-3,-4,5,11,8,6,"moss")];
  const inga=[
    taper(0,0,0,26,5,3,.78,"umber"),rod(0,0,19,-13,-3,35,3,"wood"),
    rod(-13,-3,32,-22,-7,38,2,"umber"),rod(-1,0,22,18,3,33,3,"wood"),
    rod(1,0,22,2,8,39,2.5,"umber"),rod(17,2,31,24,-5,39,2,"umber"),
    oval(-18,-5,39,17,14,8,"deepTeal"),oval(18,1,38,16,15,8,"moss"),
    oval(-3,9,41,20,15,9,"moss"),oval(0,-8,49,25,16,10,"moss"),
    oval(-17,-4,47,13,10,6,"lime"),oval(17,-7,50,14,11,5,"lime"),
    oval(7,10,49,12,10,5,"moss")];
  const epiphyte=[
    rod(0,0,0,-7,1,28,5,"umber"),rod(-7,1,25,1,-4,47,3.4,"wood"),
    rod(-6,1,22,16,5,35,3,"wood"),rod(-6,0,26,-20,3,35,2.7,"umber"),
    oval(16,5,36,16,14,12,"deepTeal"),oval(-18,3,37,16,17,14,"moss"),
    oval(-2,-6,47,20,17,14,"moss"),oval(10,9,45,13,10,7,"moss"),
    oval(-3,2,55,14,12,6,"lime"),rod(-5,3,22,-18,7,26,2.4,"lime"),
    rod(-5,3,22,-1,10,30,2.4,"moss"),rod(-6,3,21,-12,7,30,2.1,"red")];
  const tallFoliage=[
    rod(2,0,0,1,0,35,3,"wood"),rod(1,0,22,-7,1,35,2,"umber"),
    oval(-5,0,32,14,14,19,"deepTeal"),oval(8,1,39,13,13,17,"moss"),
    oval(1,0,49,11,12,13,"moss"),oval(-3,6,36,10,12,10,"moss")];
  const undergrowth=[
    oval(-12,-3,10,14,11,11,"deepTeal"),oval(4,6,10,19,13,12,"moss"),
    oval(14,-7,14,14,12,11,"moss"),oval(-6,-3,19,11,9,6,"lime"),
    oval(9,11,13,11,8,6,"moss")];

  // 背の低い枝の下に熟した実が集まる。畝は斜面の曲がりに沿う。
  const bourbon=[
    rod(1,0,0,0,0,21,2,"umber"),rod(0,0,10,-18,2,13,1.7,"wood"),
    rod(1,0,8,13,0,12,2,"umber"),oval(-9,-2,10,16,12,8,"deepTeal"),
    oval(12,3,11,12,11,8,"moss"),oval(-4,1,19,17,11,7,"moss"),
    oval(7,-2,23,9,8,6,"moss"),oval(1,-2,26,8,7,4,"lime"),
    oval(-16,6,12,4,3,3,"berry"),oval(-12,9,10,3,3,3,"red"),
    oval(2,10,15,3,2,4,"red"),oval(13,11,11,3,2,3,"berry")];
  const pacas=[
    rod(-7,0,0,-11,0,15,2,"wood"),rod(8,0,0,11,0,21,2.5,"umber"),
    oval(-11,1,10,14,11,9,"moss"),oval(12,2,10,15,13,9,"deepTeal"),
    oval(8,0,20,12,12,8,"moss"),oval(-13,-3,17,9,9,5,"lime"),
    oval(20,8,13,3,3,4,"red"),oval(10,13,12,3,3,2,"berry"),
    oval(-14,11,9,3,3,3,"red"),oval(-21,4,8,3,3,3,"berry")];
  const saplings=[
    rod(-8,2,0,-9,4,9,2,"umber"),oval(-9,2,9,12,10,7,"deepTeal"),
    oval(9,0,7,10,8,7,"moss"),oval(-11,3,14,8,7,5,"moss"),oval(-9,11,9,4,2,2,"red")];

  const fort=casaCristal();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:32,key:"santa-ana",place:"エルサルバドル",
    name:"サンタ・アナ火山とカサ・クリスタルの庭",
    site:"サン・ブラス台地のカサ・クリスタルからサンタ・アナ火山の山頂へ",
    landmark:"カサ・クリスタルの山荘",
    description:"木の山荘「カサ・クリスタル」の大きな窓には、庭の花や山の緑が映る。コーヒー畑と霧の森を抜け、サンタ・アナ火山の頂上まで登ると、段々に重なる岩壁の底に青緑色の湖が見える。黄色い岩に付いているのは硫黄だ。",
    sources:[
      ["エルサルバドル大学｜山荘の位置、ポーチと木造展望台","https://oldri.ues.edu.sv/id/eprint/3966/1/Plan%20de%20desarrollo%20turistico%20para%20el%20Departamento%20de%20Sononate.pdf#page=159"],
      ["Día a Día News｜旧邸の暖炉とガラスの大窓","https://diaadianews.com/destino-turistico-con-clima-impresionante-en-el-occidente-del-pais/"],
      ["El Diario de Hoy｜カサ・クリスタルの名の由来、木造の宿泊棟","https://www.elsalvador.com/turismo/rutas-y-aventuras/turismo-santa-ana-campings/1251957/2025/"],
      ["El Diario de Hoy｜庭の刈り込み、芝地とキャンプ","https://www.elsalvador.com/turismo/rutas-y-aventuras/casa-cristal-joya-natural-en-el-cerro-verde-/1262313/2026/"],
      ["Juan Liévano｜農園の空撮、枝道の路面と野営場所","https://juanlievano.com/parques/casa-cristal/"],
      ["La Prensa Gráfica｜谷から三山への方位と庭園","https://blogs.laprensagrafica.com/kmcero503/tour-frio-y-calor-parte-ii-a-medio-camino/"],
      ["Wikiloc｜セロ・ベルデから公園を経て火口に至るルート","https://es.wikiloc.com/rutas-senderismo/volcan-santa-ana-195558121"],
      ["El Salvador Travel｜イラマテペク山頂の標高、山麓の産業","https://elsalvador.travel/esp/volcan-de-santa-ana-ilamatepec/"],
      ["El Diario de Hoy｜コーヒー畑と雲霧林を通る登山道","https://www.elsalvador.com/turismo/rutas-y-aventuras/santa-ana-volcan-rutas-cerro-verde-subir/1243316/2025/"],
      ["Mil y una rutas｜観察塔、リュウゼツランの花茎と火口の色","https://milyunarutas.com/ruta-volcan-de-santa-ana"],
      ["環境天然資源省｜火口湖の湿地台帳とサン・ブラス台地","https://arpas.org.sv/wp-content/uploads/2019/02/Inventario-de-humedales-2017_final-compressed.pdf#page=51"],
      ["国土調査局｜サンタ・アナ火山群の地図と噴気域","https://snet.gob.sv/Geologia/Vulcanologia/amenazas/MAPAVSA.pdf#page=1"],
      ["Smithsonian GVP｜入れ子状の四火口、北壁の地層、断層","https://volcano.si.edu/volcano.cfm?vn=343020"],
      ["国土調査局｜内壁を縦に走る侵食溝と白い析出物","https://www.snet.gob.sv/Geologia/Vulcanologia/paginas/inspecc_ana_05072000.htm"],
      ["環境天然資源省｜現在の登山ルート、山頂の青緑の湖と山腹の空撮","https://www.ambiente.gob.sv/volcan-de-santa-ana-conquista-el-volcan-mas-alto-de-el-salvador/"],
      ["Frontiers in Earth Science｜湖の西壁の噴気地帯","https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2023.1049670/full"],
      ["UNESCO｜アパネカ・イラマテペク生物圏の植生帯","https://www.unesco.org/en/mab/apaneca-llamatepec"],
      ["Café Pacas｜インガの木陰での栽培と収穫の季節","https://cafepacas.com/website/?page_id=8"],
      ["エルサルバドル大学｜熟したコーヒーの実と手摘み","https://oldri.ues.edu.sv/id/eprint/10642/1/T-658%20J91e.pdf#page=22"],
      ["Hotel Don Renno｜木造の旧邸とアジサイ、ツバキの庭","https://hdonrenno.blogspot.com/2014/05/casa-de-cristal-las-brumas.html"],
      ["Hotel Don Renno 近景｜大きな格子窓と石を巻いたポーチの角柱","https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhVwq2Km4QV1FAp3bF8zgrPxApVbW7Auj8W5YpMhxh73O_VEL_ISAFWIwFurPJR9ZHR5_8gjBdxoc7xULfSNKPjwkxuLMKBBbxpZA3qQttqSFuywJcRUhjnmjigizC7JWwk6PeGqknUqPI/s1600/bruma.gif"],
      ["Hotel Don Renno 遠景｜赤い瓦屋根、長い軒と庭の関係","https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEimAT9XsrL1oMDXqnUpT-BbqqavKLKNZgEgVKFmtRvWtVrGz3KOKWQqlCmc0TXacjGG4QqCFqjWGzUsjKF4zUjHQr_RBw3MyYUEVe1IUJfna7_rwbiajbRpcrjfxJbgxjqy1LXgf8eXPaI/s1600/CRISTAL.GIF"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),heading=art.camera.heading;
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("cristal",fort);
      const plants={inga,epiphyte,tallFoliage,undergrowth,forestFern,camellias,hydrangeas,pompon,
        gardenArch,quiote:quiote(),pencas,basalt,bourbon,pacas,saplings,pickings};
      const park={...camp(),mirador:mirador(),picnicShelter:picnicShelter()};
      for(const [name,parts] of Object.entries({...plants,...park}))model(name,parts);
      function place(name,...sites){
        for(const [u,v,size,azimuth] of sites)scene.place(name,u,v,size,heading+azimuth);
      }
      place("epiphyte",[-225,102,1.45,-20],[-115,-113,1.27,43],[-118,227,1.2,0],[50,-277,1.24,52],
        [235,-451,1.14,-24],[79,573,1.48,37],[347,855,1.28,-29],[1210,74,1.48,-21],
        [1089,-166,1.21,5],[1039,-338,1.1,32],[1090,357,1.15,22],[640,657,1.36,13]);
      place("inga",[-236,-86,1.52,-18],[-138,17,1.42,30],[115,-337,1.18,75],[245,711,1.48,22],
        [506,515,1.33,-42],[837,387,1.35,-15],[975,571,1.22,39],[1293,125,1.31,-21]);
      place("tallFoliage",[-297,67,1.56,32],[-196,-98,1.15,65],[-155,-188,1.27,34],[-157,182,1.25,24],
        [-43,-201,1.42,10],[-65,124,1.18,12],[230,-394,1.04,-22],[54,515,1.04,17],
        [87,621,1.4,12],[1221,-132,1.43,-8],[1290,-39,1.26,21],[1384,139,1.2,4],
        [1377,40,1.15,12],[261,812,1.35,56]);
      place("undergrowth",[-214,-145,1.1,8],[-184,126,1,53],[-120,113,1.12,-45],[-74,210,1.14,-12],
        [-82,-157,1.04,62],[38,-348,1.08,-14],[135,-385,1.14,34],[6,440,0.98,13],
        [186,683,1.34,12],[364,769,1.29,38],[1266,173,1.3,-38],[1302,-100,1.3,-30],
        [1148,126,1.36,-12],[966,-244,1.08,24],[1028,-252,1.25,-28],[1146,-105,1.16,31]);
      place("forestFern",[-9,-158,1.06,-25],[-164,259,1.18,3],[133,-290,0.97,-20],[30,387,1.37,42],
        [138,653,1.18,42],[183,733,1.31,-24],[341,736,1.12,32],[929,364,1.07,17],
        [1088,94,1.16,37],[1175,198,1.37,-27],[1136,-163,1.17,40],[983,-202,1.19,4]);
      place("pompon",[-63,41,1.16,-15],[96,-234,1.25,2],[231,324,1.02,50],[311,350,1.22,12],
        [-20,284,1.33,33]);
      place("camellias",[4,106,1.07,90],[-18,81,1.05,0],[51,286,1.03,76],[206,263,1.05,26],
        [361,269,1.15,-22],[154,-237,0.96,90],[157,498,0.9,-10]);
      place("hydrangeas",[-37,144,1.13,34],[8,-192,1.06,78],[206,-211,1.05,-30],[152,292,1.12,-28],
        [242,250,0.95,64],[399,255,1.05,10],[25,229,1.18,35]);
      place("gardenArch",[101,326,1.31,107]);
      place("table",[252,369,1.14,17]);
      place("picnicShelter",[171,368,1.19,95]);
      place("ridge",[259,569,1.55,32]);
      place("fireRing",[280,435,1.09,34]);
      place("dome",[166,530,1.38,49]);
      place("mirador",[222,-249,1.14,8]);
      place("quiote",[316,-250,1.17,12],[251,-404,1.12,46],[914,-304,1.19,-16],[877,-256,0.88,-23]);
      place("pencas",[270,-383,1.01,60],[290,-415,0.97,-13],[338,-245,0.76,-28],[365,-233,0.86,11],
        [401,-225,0.84,59],[788,-221,0.95,14],[863,-330,1.14,10],[956,-309,0.91,-30],
        [930,-364,0.88,9],[1179,-189,0.9,-7]);
      place("basalt",[368,-389,1.31,12],[458,-225,0.95,5],[564,-222,0.78,-10],[816,-237,0.93,-27],
        [855,-224,0.74,19],[903,-333,1.23,21],[856,-491,0.91,-14],[315,-379,0.92,-27],
        [402,-433,0.85,53],[918,-421,1.02,-5]);
      place("pickings",[662,388,1.12,12],[761,557,1.03,-17],[397,511,1.09,9]);
      function coffeeRow(offset,...sites){
        for(const [u,plant,size,spread] of sites){
          const direction=Math.atan(.105+58/148*Math.cos((u-506)/148))*180/Math.PI;
          scene.place(plant,u,offset+coffeeFold(u),size,heading+90+direction+spread);
        }
      }
      coffeeRow(320,[443,"saplings",.91,-7],[491,"bourbon",1.08,8],[558,"pacas",1.12,4],
        [613,"saplings",.98,-11],[772,"bourbon",1.15,7],[882,"saplings",.96,-22],
        [980,"pacas",1.17,10],[1046,"bourbon",1.08,-8],[1168,"saplings",1.13,-14]);
      coffeeRow(384,[423,"pacas",.96,7],[490,"saplings",1.08,-8],[554,"bourbon",1.13,11],
        [639,"pacas",1.04,-13],[763,"saplings",1.21,17],[836,"pacas",1.05,5],
        [911,"bourbon",1.14,-12],[995,"saplings",.96,-15],[1063,"bourbon",1.12,16],
        [1148,"pacas",1.08,-7],[1214,"saplings",1.17,-10]);
      coffeeRow(448,[462,"bourbon",1.05,-4],[547,"pacas",1.17,19],[617,"saplings",1.03,-18],
        [672,"bourbon",1.06,-6],[807,"pacas",1.18,9],[897,"saplings",.99,-16],[972,"bourbon",1.08,21],
        [1031,"pacas",1.03,14],[1123,"saplings",1.12,-11]);
      coffeeRow(512,[434,"saplings",1.06,-11],[575,"bourbon",1.18,-15],[649,"pacas",1.09,18],
        [799,"bourbon",1.15,-6],[868,"saplings",1.15,-11],[1026,"pacas",.95,5]);
      coffeeRow(576,[512,"bourbon",1.06,24],[576,"saplings",1.2,-9],[673,"bourbon",1.17,12],
        [792,"pacas",1.21,14],[885,"bourbon",1.13,-6]);
      coffeeRow(640,[470,"pacas",1.08,-12],[544,"bourbon",1.18,16],[600,"saplings",1.14,-11],
        [681,"pacas",1.16,7],[832,"saplings",1.12,6]);
      coffeeRow(704,[492,"saplings",1.08,14],[560,"bourbon",1.13,-9],[680,"pacas",1.19,11]);
      coffeeRow(768,[525,"bourbon",1.16,18],[609,"saplings",1.09,-12]);

      for(const [u,v,size] of [[443,-448,.93],[468,-462,1.31],[499,-480,.82],[540,-507,1.05]])
        scene.place(null,u,v,size,heading,{type:"steam",height:0});
      const lakeSpans=new WeakMap();
      return {...scene,name:this.name,description:this.description,terrain:ground,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!lakeSpans.has(mask)){
            const spans=[];
            for(let y=0;y<view.height;y++){
              let start=-1;
              for(let x=0;x<=view.width;x++){
                if(x<view.width&&mask[y*view.width+x]){if(start<0)start=x;}
                else if(start>=0){spans.push([y,start,x]);start=-1;}
              }
            }
            lakeSpans.set(mask,spans);
          }
          ctx.save();
          ctx.fillStyle="#ebffd6";ctx.globalAlpha=.34;
          for(const [y,start,end] of lakeSpans.get(mask))for(let x=start;x<end;x++){
            const front=Math.sin(y*.23+x*.024+time*1.66+Math.sin(x*.051-y*.026));
            if(front>.908&&Math.sin(x*.127+y*.17-time*.86)>.31)dot(ctx,x,y);
          }
          ctx.restore();
          scene.paintMotion(ctx,view,time);
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"cristal",x,y,fortScale*scale);}
      };
    }
  },porch*fortScale));
})();
