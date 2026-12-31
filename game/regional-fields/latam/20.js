"use strict";

(() => {
  const {box,rod,oval,taper}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=2.12, threshold=26;

  // 案内所の両翼を貫く屋根付き通路。園路側の +y に売店と柱廊を開く。
  function emeraldCentre(){
    const p=[];
    const wall=(x,y,w,d,h)=>{
      p.push(box(x,y,h/2,w,d,h/2,"sandstoneGray"),box(x,y,h-2,w+.3,d+.3,2,"iv"));
      for(const [z,shift] of [[2,0],[5,3],[8,1],[11,4]]){
        for(let i=-w+2+shift;i<w;i+=6){
          const m=(i+z)%4===0?"stoneShade":(z+i)%3?"sandstoneGray":"tan";
          p.push(box(x+i,y+d,z,2.1,.6,1,m,.5));
        }
        for(let j=-d+3+shift;j<d;j+=6)
          p.push(box(x-w,y+j,z,.65,2.2,1,(j+z)%3?"stoneShade":"tan",.5));
      }
    };
    wall(-20,-8,10,16,19);
    wall(20,-6,10,20,18);
    p.push(box(0,14,10,10,1,10,"charcoal"),box(0,16,9,8,.75,9,"ink"),
      box(-20,10,1,11,5,1,"clay"),box(20,17,1,11,4,1,"clay"),
      box(0,-2,.6,10,18,.6,"wood"),box(0,17,.5,8,3,.5,"umber"));
    // 西棟の売店。日よけの下にカウンターと品物をのせる。
    p.push(box(20,15,11,8,1,6,"umber"),box(20,16,11,7,.5,5,"ink"),
      box(20,17,6,8,3,1,"tea"),box(20,16,15,9,3,1,"gold"));
    for(const [x,m,h] of [[15,"red",2],[18,"sea",3],[23,"sun",1],[25,"lime",2]])
      p.push(box(x,18,7+h/2,1,.7,h/2,m));
    // 側面のルーバーと石積みの角柱。
    for(const y of [-17,-6,4]){
      p.push(box(-30,y,12,1,4,5,"iv"),box(-31,y,12,.7,3.2,4,"deepTeal"));
      for(const z of [9,12,15])p.push(box(-32,y,z,.5,3,.5,"wood"));
    }
    p.push(box(-20,9,12,7,1,5,"umber"),box(-20,10,12,6,.5,4,"deepTeal"),
      box(-20,11,7,8,1,1,"iv"),box(-20,11,12,.6,.6,4,"tan"));
    for(const [x,y] of [[-28,14],[29,20],[-10,22],[10,22],[-10,2],[10,2]]){
      p.push(box(x,y,2,2,2,2,"stoneShade"),box(x,y,12,1.15,1.15,9,"tea"),
        box(x,y,19,1.6,1.6,1,"iv"),rod(x,y,14,x+(x<0?4:-4),y,19,1,"umber"));
    }
    // 高さの違う緑の寄棟。棟包みと隅棟を板金の折れに沿わせる。
    function hip(x,y,w,d,z,rise,top){
      p.push(box(x,y,z,w,d,1,"umber"),box(x,y,z+1,w,d,1,"iv"));
      for(let i=0;i<=rise;i++)
        p.push(box(x,y,z+2+i,w-i*(w-1)/rise,d-i*(d-top)/rise,.65,i<2?"deepTeal":"moss"));
      for(const dx of [-1,1])for(const dy of [-1,1])
        p.push(rod(x+dx*(w-1),y+dy*(d-1),z+2,x,y+dy*top,z+2+rise,1,"patina"));
      p.push(rod(x,y-top,z+rise+3,x,y+top,z+rise+3,1.1,"sea"));
    }
    hip(-20,-4,14,21,20,8,8);
    hip(20,-3,14,26,19,7,13);
    // 中央の棟は正面に三角の小屋組を見せる。開放廊に扉や敷居を張り出さない。
    p.push(box(0,-6,22,11,17,2,"patina"),box(0,20,20,12,1,1,"umber"),
      box(0,23,22,12,1,1,"iv"),box(0,24,21,7,1,2,"deepTeal"));
    for(let i=0;i<=11;i++){
      p.push(box(0,0,24+i,14-i*1.23,25,.75,i===0?"deepTeal":"moss"));
      if(i<10)p.push(box(0,25,24+i,12-i*1.18,1,.6,"iv"));
    }
    p.push(rod(0,-25,36,0,25,36,1.1,"sea"),box(0,26,28,1,.8,5,"umber"));
    for(const k of [-1,1]){
      p.push(rod(0,26,35,k*14,26,24,1.2,"patina"),rod(k*7,26,24,0,26,31,1.05,"wood"),
        rod(k*9,22,17,k*5,22,21,1.15,"tan"),box(k*9,22,11,.95,1,8,"tan"));
      for(const y of [-19,-11,-3,5,13,21])
        p.push(rod(0,y,35,k*13,y,25,.7,"patina"));
    }
    p.push(rod(0,26,19,0,26,23,.7,"gold"),rod(-3,26,20,0,26,23,.8,"lime"),
      rod(0,26,23,3,26,20,.8,"lime"),box(-24,12,2,3,2,2,"redTile"),
      rod(-24,12,4,-27,13,9,1.4,"moss"),rod(-24,12,4,-21,13,8,1.15,"lime"));
    return p;
  }

  const colors={
    floor:"#51784e",frond:"#64864c",shaft:"#8fa557",dim:"#29594b",canopy:"#36684d",
    leaf:"#a39657",humus:"#727545",mulch:"#84734c",ochre:"#af875b",sand:"#c9a46e",
    clay:"#ba9161",mortar:"#8a795a",paver:"#b29f7c",pebble:"#d2bb92",stone:"#9f9476",
    lichen:"#617048",outcrop:"#545944",basalt:"#454944",overhang:"#283e37",seep:"#405b48",
    bank:"#516b5c",deep:"#105056",jade:"#087877",glass:"#1b9588",rim:"#49ac94",
    shallows:"#74c3a0",river:"#377f76",rill:"#5daa97",cream:"#c3efda",spindrift:"#f2fff2",
    veil:"#95d3cd",lace:"#d0efe0",fissure:"#20352e",shale:"#52645b"
  };
  const wet=new Set(["deep","jade","glass","rim","shallows","river","rill","cream","spindrift","veil","lace"]);
  const walkableMaterials=new Set(["floor","frond","shaft","dim","canopy","leaf","humus","mulch",
    "ochre","sand","clay","mortar","paver","pebble","stone","lichen"]);
  const {noise,hash}=createFieldTerrainGrid();
  const ramp=x=>Math.max(0,Math.min(1,x));
  function ease(a,b,x){const t=ramp((x-a)/(b-a));return t*t*(3-2*t);}

  // 遊歩道のうち、古道の石を敷いた部分だけに不揃いな目地を入れる。
  function traceStone(u,v,grain){
    const y=v+5*Math.sin(u/31)+grain*3,row=Math.floor(y/16);
    const x=u+11*(row&1)+4*Math.cos(y/13)+8*hash(11,row),col=Math.floor(x/23);
    const dy=y-16*row,dx=x-23*col;
    const edge=Math.min(dx,23-dx,dy,16-dy),tone=hash(col,row);
    if(edge<.75+grain*.9)return tone>.64?"humus":"mortar";
    return tone+grain*.32>1?"pebble":tone>.42?"paver":"stone";
  }

  // 沿岸の位置はすべて同じ落ち口と流心から求める。西側の岩陰に淵が回り込む。
  const lipU=463,lipV=-378,poolLevel=-24.5,headwater=52.5;
  function runnel(u){return lipV+20*Math.sin((u-lipU)/59)+17*Math.sin((u-lipU)/99);}
  function gorge(u,v,broad,grain){
    const x=u-lipU,y=v-lipV;
    const front=x+.38*y-.0035*y*y+5*Math.sin(y/26)+6*(grain-.5);
    const edge=Math.abs(v-runnel(u))-(14+8*grain+9*ease(0,180,-x));
    if(x>=0&&x<24&&Math.abs(y+x/6)<10+grain*2.5){
      const depth=(x/24)**1.58;
      return {z:headwater-(headwater-poolLevel)*depth,material:grain>.65||Math.abs(y)<3?"lace":"veil"};
    }
    if((front<=0||x<=0&&Math.abs(y)<13)&&edge<0&&x<10){
      if(x> -13)return {z:headwater,material:grain>.65?"rill":"cream"};
      const bright=Math.sin(u/9+2*grain)*Math.sin(v/12)+.35*grain;
      return {z:headwater,material:bright>.91?"cream":edge>-5||bright>.19?"rill":"river"};
    }
    const outlet=y+24-28*Math.sin((x-165)/76)-9*Math.cos(u/25);
    const brook=Math.abs(outlet)-(36+9*Math.cos(u/34)+16*broad);
    const bowl=(Math.hypot((x-108)/153,(y+11)/115)-1)*130+13*(broad-.54)+10*(grain-.48);
    const margin=x>100?Math.min(bowl,brook):bowl;
    if(front>0&&margin<0){
      const radius=Math.hypot((x-24)*.86,y+4);
      let material;
      if(radius<18+14*grain)material=grain>.53?"spindrift":"cream";
      else if(Math.abs(radius-42)<2.8&&grain>.32)material="shallows";
      else if(x>233&&brook<0){
        const eddy=grain+.4*Math.sin(u/14+v/23);
        material=margin>-9?"rim":eddy>1.05?"cream":eddy>.55?"rill":"river";
      }else if(margin>-12)material=grain>.64?"shallows":"rim";
      else if(margin>-26)material="glass";
      else if(front<45||y< -64)material="deep";
      else material=grain+.55*broad+.32*Math.sin(u/33+v/49)>.83?"glass":"jade";
      return {z:poolLevel,material};
    }
    // 落ち口の脇は高さを残し、前岸へ来るほど岩を低くする。
    const undercut=front<=0&&x<200,west=ease(-290,-422,v);
    const back=ease(743,433,u)*ease(-255,-336,v);
    const far=ease(-464,-618,v);
    if(undercut&&v< -258&&u<683){
      const s=ease(-258,-324,v);
      const rim=8+Math.floor(6*broad+3*grain)*3.5;
      const height=s*(headwater+Math.min(1,Math.max(0,edge)/38)*rim+14*far);
      const face=-front<15+14*grain?grain>.66?"seep":broad>.46?"overhang":"basalt":
        edge<13?"bank":grain>.63?"lichen":broad>.55?"canopy":"dim";
      return {z:height,material:face};
    }
    const rocky=margin<18+18*grain;
    const climb=ease(0,68,margin);
    const rise=(west*.42+back*.32+far*.91)*(60+43*broad+19*grain);
    const z=margin<24?-21+Math.max(0,margin)*.86:climb*rise;
    const m=rocky?(grain>.69?"lichen":grain<.38?"bank":"basalt"):
      margin<69&&rise>18?(grain>.63?"seep":"outcrop"):broad>.58?"canopy":grain>.46?"dim":"floor";
    return {z,material:m};
  }

  function sample(u,v){
    const broad=noise(u/89,v/72),grain=noise((u+257)/19,v/16);
    if(v< -258)return gorge(u,v,broad,grain);
    const shaft=noise((u+.53*v)/87+grain*.23,(v-.68*u)/45+.36*broad);
    const glade=noise(u/41,v/35);
    let material=shaft>.67?(grain>.74?"leaf":"shaft"):broad>.65?"frond":glade>.48?"floor":"canopy";
    const center=35*Math.sin((u-75)/107)-25*Math.sin((u-75)/62);
    const width=31+22*broad+12*glade;
    const trail=u< -40?Infinity:Math.abs(v-center)-width;
    const branch=ease(225,482,u)*(1-ease(686,937,u));
    const west=u<225?Infinity:Math.abs(v-(center*(1-branch)-230*branch))-19-6*grain;
    const turn=(u-555)/388;
    const loop=445*(1-turn*turn)+24*Math.sin(u/63)-27*Math.cos(u/37);
    const east=Math.abs(v-loop)/Math.hypot(1,2.3*turn);
    const loopEdge=u>162&&u<953?east-16-6*grain:Infinity;
    const path=Math.min(trail,west,loopEdge);
    const porch=(Math.hypot((u-65)/122,v/99)-1)*99;
    // 案内所から石敷きを下り、土の道が木道と東の見晴らしに分かれる。
    if(porch<3||trail<0&&u<400+38*glade){
      material=traceStone(u,v,grain);
      if(trail>-7&&porch> -9&&grain>.52)material="mulch";
    }else if(path<0){
      material=grain>.82?"leaf":shaft>.63?"sand":glade>.45?"clay":"ochre";
    }else if(path<18+11*glade||porch<16){
      material=grain>.73?"leaf":glade>.55?"mulch":"humus";
    }else if(path<49&&grain>.56)material=shaft>.7?"leaf":"humus";
    const fleck=hash(Math.floor(u/5),Math.floor(v/5));
    if(path>19&&porch>12){
      if(grain>.71&&fleck>.58)material=shaft>.59?"leaf":"humus";
      else if(fleck>.89&&glade>.48)material=grain>.57?"frond":"floor";
      else if(fleck>.977&&broad>.56)material="leaf";
    }else if(path> -10&&porch>14&&fleck>.86)material=glade>.65?"humus":"ochre";
    let z=0;
    if(v>204){
      const ridge=ease(217,410,v);
      const hollow=Math.abs(v-627-78*Math.sin((u-72)/126)+52*(broad-.5));
      const rise=ridge*(6+28*broad+16*glade-64*ease(165,0,hollow));
      const pass=ease(2,65,loopEdge);
      z=rise*pass;
      if(loopEdge>43){
        if(hollow<80+13*grain)material=grain>.58?"seep":broad>.64?"outcrop":"dim";
        else if(broad<.34)material=grain>.6?"lichen":"canopy";
        else if(shaft<.48)material=glade>.4?"dim":"floor";
      }
    }else if(v< -207){
      const pathClear=ease(8,49,west);
      z=pathClear*ease(-210,-232,v)*ease(-258,-239,v)*(4+13*broad);
      if(west>26)material=grain>.68?"lichen":glade>.52?"dim":"canopy";
      if(u>506&&u<665&&v< -202&&v> -258){
        z=0;
        material=v< -252?"bank":grain>.54?"mulch":"ochre";
      }
    }else if((u< -45||u>1010)&&path>40){
      z=(12+38*broad)*ease(0,140,Math.max(-45-u,u-1010))*ease(40,95,path)*ease(204,92,Math.abs(v));
      if(glade<.65)material="dim";
    }
    return {z,material};
  }
  const terrain={base:"land",color:colors.floor,floorColor:colors.dim,colors,walkableMaterials,
    sample,features:[],isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      const grid=createFieldTerrainGrid(398,3.5);
      const {width,area,half,cell}=grid,origin=21;
      const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area);
      const palette={},names=[],waterColors=new Set();
      for(const [name,hex] of Object.entries(colors)){
        const rgb=Number.parseInt(hex.slice(1),16);
        const ramp=[.70,.81,.92,1,1.09,1.19,1.28].map(k=>
          [16,8,0].reduce((v,shift)=>v*256+Math.min(255,Math.round(((rgb>>shift)&255)*k)),0));
        const n=palette[name]=grid.ramp(...ramp)+3;
        names[n]=name;
        if(wet.has(name))waterColors.add(ramp[3]);
      }
      let peak=origin;
      for(let row=0;row<width;row++)for(let col=0;col<width;col++){
        const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell;
        const {z,material}=sample(u,v);
        heights[i]=origin+Math.round(z/cell);
        peak=Math.max(peak,heights[i]);
        tops[i]=palette[material];
        sides[i]=palette[wet.has(material)?"bank":material]-2;
      }
      // 崖の節理と水の筋を高さごとに分ける。濡れた下端と苔の付く上端を暗くする。
      function side(row,col,i,z){
        if(col<half+77||col>half+162||row<half-34||row>half+61||z<origin-7)return sides[i];
        if(tops[i]===palette.veil||tops[i]===palette.lace){
          const froth=(col+2*row+Math.floor(z/4))%7;
          return froth<2?palette.lace:palette.veil+(froth<5?0:-1);
        }
        if(heights[i]<origin+3)return sides[i];
        const fold=noise(row*.18+z*.079,col*.23-z*.13);
        const split=noise(col*.47+z*.11,row*.37+z*.06);
        const ledge=(z+Math.floor(2.8*fold+.1*col))%9;
        if(z<origin-4)return palette.seep-2;
        if(ledge===0&&split<.55||split<.14)return palette.fissure;
        if(heights[i]-z<3+7*split&&fold>.52)return palette.lichen-1;
        if(split>.74&&fold>.4)return palette.seep;
        if(ledge===1&&fold>.46)return palette.shale;
        return fold>.63?palette.basalt:fold<.36?palette.overhang:palette.shale-2;
      }
      const surface={...renderer,drawStack(canvas,volume,angle,options){
        return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
      }};
      const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,peak,side);
      ground.materialAt=(u,v)=>names[tops[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]];
      const masks=new WeakMap();
      ground.waterMask=(ctx,view)=>{
        if(masks.has(view))return masks.get(view);
        const rgba=ctx.getImageData(0,0,view.width,view.height).data;
        const mask=new Uint8Array(rgba.length/4);
        for(let j=0;j<rgba.length;j+=4)
          if(waterColors.has((rgba[j]<<16)|(rgba[j+1]<<8)|rgba[j+2]))mask[j/4]=1;
        masks.set(view,mask);
        return mask;
      };
      return ground;
    }};


  // チャタニエ。板状に張る根と、二股に開いた幹の間に垂れるつる。
  function chatannye(){
    const p=[taper(0,0,0,24,6,3,.88,"umber"),rod(1,-1,17,-3,1,38,3.5,"wood"),
      rod(-2,1,21,-17,1,38,2.5,"umber"),rod(-17,1,38,-21,7,42,2,"umber"),
      rod(-3,1,31,12,-6,41,3,"wood"),rod(12,-6,41,22,-5,44,2,"umber"),
      rod(-1,0,29,3,12,39,2,"umber"),rod(3,12,39,16,14,45,1.7,"wood")];
    for(const [x,y,h] of [[-24,6,20],[-8,-20,15],[12,-15,13],[19,5,18],[5,16,23],[-12,15,12]]){
      for(let z=1;z<h;z+=1.4){
        const d=(1-z/h)**2;
        p.push(rod(0,0,z,x*d,y*d,z,1.65,x<0?"umber":"wood"));
      }
      p.push(rod(x,y,1,x*.45,y*.45,h*.22,1.3,"tea"),rod(x*.45,y*.45,h*.22,0,0,h,1.3,"wood"));
    }
    for(const [x,y,z,w,d,h,m] of [
      [-19,6,42,14,13,6,"deepTeal"],[-8,15,41,13,12,7,"patina"],[9,14,44,19,11,7,"deepTeal"],
      [21,-6,45,13,14,8,"patina"],[-4,-12,44,22,14,8,"deepTeal"],[-24,0,45,10,12,6,"moss"],
      [-15,14,46,13,10,7,"moss"],[4,17,47,11,13,7,"moss"],[18,9,48,15,11,7,"moss"],
      [17,-8,50,12,12,6,"moss"],[-11,-7,49,20,14,8,"moss"],[-5,2,52,15,15,9,"moss"],
      [4,-10,54,14,10,7,"moss"],[-18,5,52,9,6,3,"lime"],[12,10,54,7,5,3,"lime"],
      [4,-12,59,8,5,3,"lime"],[-26,7,46,6,5,3,"moss"],[-29,-8,42,6,6,4,"patina"]
    ])p.push(oval(x,y,z,w,d,h,m));
    p.push(rod(-18,9,43,-17,9,23,.95,"patina"),rod(-17,9,23,-12,7,17,.9,"moss"),
      rod(-12,7,17,-5,5,27,.85,"patina"),rod(-5,5,27,-1,0,36,.9,"moss"),
      rod(15,14,44,11,15,28,.95,"deepTeal"),rod(11,15,28,12,16,10,.8,"moss"),
      rod(7,18,45,5,19,30,1,"patina"),rod(6,19,33,2,19,35,1.3,"moss"));
    return p;
  }

  function gommier(){
    const p=[taper(1,1,0,32,4,2,.97,"tan"),rod(0,1,0,-1,2,27,1.45,"wood"),
      rod(0,1,24,-3,0,44,2.3,"tan"),rod(-2,0,32,-12,-6,40,1.9,"tea"),
      rod(-11,-6,39,-20,-4,43,1.5,"wood"),rod(-2,0,30,7,10,34,2,"wood"),
      rod(7,10,34,16,13,45,1.65,"tan"),rod(-1,0,34,13,-9,47,1.8,"tan"),
      rod(0,0,8,-10,3,1,1.8,"wood"),rod(0,0,6,6,6,1,2.25,"tan"),
      rod(2,-1,8,10,-5,0,1.8,"wood"),rod(1,1,5,-3,-10,0,1.5,"wood")];
    for(const [x,y,z,w,d,h,m] of [
      [-17,-6,43,11,13,7,"deepTeal"],[-11,7,45,10,14,8,"patina"],[14,14,43,14,8,8,"deepTeal"],
      [21,11,47,7,9,6,"moss"],[9,13,49,9,12,8,"moss"],[13,-10,48,15,12,7,"moss"],
      [-12,-11,48,11,12,8,"moss"],[-16,7,47,8,8,6,"moss"],[0,0,51,13,16,9,"moss"],
      [-6,3,55,12,10,7,"moss"],[13,1,54,6,8,5,"lime"],[3,-8,58,6,7,4,"lime"]
    ])p.push(oval(x,y,z,w,d,h,m));
    // 株元に水をためる着生アナナス。
    for(const [x,y,z] of [[-8,3,24],[-11,1,19],[-4,7,23],[0,9,20],[2,6,25],[-5,-2,26]])
      p.push(rod(-3,3,16,x,y,z,1.2,z>22?"lime":"moss"));
    p.push(rod(-3,3,15,-6,5,21,1.25,"red"),rod(-6,5,21,-5,5,23,.9,"sun"),
      rod(-15,4,42,-16,5,28,1,"deepTeal"),rod(-16,5,28,-12,5,19,.85,"moss"));
    return p;
  }

  function palmist(){
    const p=[rod(0,0,10,2,-2,31,2.7,"umber"),rod(2,-2,27,0,-4,43,2,"moss"),
      rod(2,-4,29,0,-6,43,.8,"lime")];
    for(const [x,y,z] of [[-10,3,12],[-5,10,15],[5,9,9],[12,-2,16],[-8,-7,17],[1,-9,12]]){
      p.push(rod(0,0,z,x*.72,y*.72,7,1.5,"umber"),rod(x*.72,y*.72,7,x,y,0,1.25,"wood"));
    }
    for(const z of [16,20,24,28,32])p.push(oval(1,-2,z,2.8,2.7,.7,"tan"));
    for(const [angle,length,arch,tip,m] of [
      [7,32,9,-6,"moss"],[41,29,6,-7,"deepTeal"],[73,27,11,-5,"moss"],
      [101,23,6,-12,"patina"],[143,31,8,-4,"moss"],[180,33,12,1,"lime"],
      [207,28,7,-6,"moss"],[245,26,9,-3,"patina"],[277,28,13,7,"moss"],
      [320,31,13,1,"moss"],[58,16,11,10,"lime"],[155,18,12,8,"moss"]
    ]){
      const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      const point=(t,f=0)=>[length*c*t-f*s,-4+length*s*t+f*c,
        43+4*arch*t*(1-t)+tip*t-.65*Math.abs(f)];
      for(let j=0;j<6;j++){
        p.push(rod(...point(j/6),...point((j+1)/6),j<4?1.45:1,m));
        if(j>0)for(const k of [1,-1])
          p.push(rod(...point(j/6),...point((j+.8)/6,k*(j===5?2:4)),1.05,m));
      }
    }
    return p;
  }

  function treeFern(){
    const p=[rod(-2,1,1,-3,0,12,2.8,"umber"),rod(-3,0,10,1,1,22,2.4,"wood"),
      taper(-2,1,0,6,6,2,.8,"patina"),oval(1,1,21,4,4,5,"umber")];
    // 木生シダの葉軸は中央が弓形に盛り上がり、先端が細く垂れる。
    for(const [a,length,lift,tip,m] of [
      [.2,32,10,17,"moss"],[.81,28,12,23,"lime"],[1.28,30,5,13,"deepTeal"],
      [1.98,27,10,16,"moss"],[2.4,31,6,11,"patina"],[2.95,30,13,22,"moss"],
      [3.6,26,8,17,"moss"],[4.03,27,14,21,"lime"],[4.78,32,7,15,"moss"],
      [5.4,29,9,20,"deepTeal"],[5.9,22,15,29,"moss"],[1.82,20,16,32,"moss"]
    ]){
      const c=Math.cos(a),s=Math.sin(a);
      const leaf=t=>[1+c*length*t,1+s*length*t,22+(tip-22)*t+4*lift*t*(1-t)];
      for(let j=0;j<8;j++){
        const t=j/8, from=leaf(t),end=leaf(t+.125);
        p.push(rod(...from,...end,1,j<3&&m==="moss"?"lime":m));
        if(!j)continue;
        const width=1+4.35*Math.sin(t*Math.PI);
        for(const k of [1,-1])
          p.push(rod(...from,end[0]+k*s*width,end[1]-k*c*width,end[2]-1.2,.95,m));
      }
    }
    p.push(rod(1,1,21,-2,1,38,1.1,"lime"),rod(-2,1,38,-6,1,39,1.3,"moss"),
      rod(-6,1,39,-6,1,35,1.2,"lime"),rod(0,0,20,-6,2,12,1.35,"tea"));
    return p;
  }

  function heliconia(){
    const p=[oval(0,1,2,15,8,2,"patina")];
    for(const [x,y,z,w,m] of [[-24,2,17,4,"moss"],[-16,-6,22,4,"deepTeal"],
      [-9,1,27,3,"moss"],[7,3,18,3,"lime"],[-12,11,14,3,"moss"],
      [19,-8,24,4,"moss"],[25,9,16,4,"deepTeal"],[10,-10,31,3,"moss"]]){
      p.push(rod(0,1,2,x*.6,y*.55,z*.84,w*.68,m),
        rod(x*.47,y*.5,z*.72,x*.82,y*.8,z,w,m),
        rod(x*.78,y*.81,z,x,y,z-2,1.5,m));
    }
    for(const [x,y,z] of [[-5,9,25],[7,6,28],[16,6,20]]){
      p.push(rod(x/2,2,1,x,y,z,1,"moss"));
      for(let j=0;j<4;j++){
        const k=j%2===0?-1:1;
        p.push(rod(x,y,z-j*3,x+k*4,y,z-j*3+2,1.5,"red"),
          rod(x+k*4,y,z-j*3+2,x+k*5,y,z-j*3+3,.85,"sun"));
      }
    }
    return p;
  }

  const saplings=[
    rod(-8,0,0,-12,3,13,1.7,"umber"),rod(-12,3,13,-18,0,20,1.45,"wood"),
    rod(-12,3,11,-4,2,24,1.3,"wood"),rod(9,4,0,7,4,23,2.3,"umber"),
    rod(7,4,21,15,2,31,1.4,"wood"),rod(8,5,16,1,-4,28,1.3,"tea"),
    oval(-18,1,18,10,7,5,"deepTeal"),oval(-20,-2,22,9,6,5,"moss"),oval(-5,2,22,9,7,6,"moss"),
    oval(-9,5,25,6,6,4,"lime"),oval(13,1,28,12,11,7,"deepTeal"),oval(17,5,31,9,8,4,"moss"),
    oval(3,-5,27,9,7,7,"moss"),oval(8,1,33,8,8,6,"moss"),oval(11,2,37,4,4,3,"lime"),
    oval(18,8,9,10,8,6,"patina"),oval(24,5,13,7,6,5,"moss"),oval(-4,4,5,14,7,4,"patina")
  ];
  const hangingRock=[
    oval(-4,-3,5,23,15,8,"stoneShade"),oval(9,2,8,20,13,11,"patina"),
    box(-8,-3,11,16,11,6,"stoneShade",4),oval(-7,0,16,18,10,5,"moss"),
    oval(18,-6,13,9,11,5,"patina"),oval(16,-6,16,8,9,3,"moss"),
    rod(-19,-2,18,-28,3,24,2,"moss"),rod(-19,-2,18,-14,1,26,2,"lime"),
    rod(-19,-2,18,-20,7,26,1.7,"moss"),rod(-20,7,26,-23,8,21,1.4,"moss")
  ];
  const stoneRun=[
    oval(-11,3,4,12,8,6,"patina"),oval(3,-4,6,13,10,9,"stoneShade"),
    oval(8,6,3,10,7,4,"sandstoneGray"),oval(20,0,3,8,6,4,"patina"),
    oval(-1,-6,13,9,5,2,"moss"),rod(-11,-4,5,-14,-4,12,1.6,"moss"),
    rod(-11,-4,5,-6,-2,10,1.4,"lime")
  ];
  const epiphytes=[
    oval(-6,0,2,15,9,3,"patina"),rod(-2,1,0,-5,0,9,2,"moss"),
    rod(-5,0,8,-15,2,13,2,"moss"),rod(-15,2,13,-21,4,9,1.6,"moss"),
    rod(-5,0,8,4,6,15,1.9,"lime"),rod(4,6,15,9,7,11,1.4,"moss"),
    rod(-3,0,3,-9,-7,14,1.7,"moss"),rod(11,-2,0,14,2,12,1.4,"patina"),
    rod(14,2,12,23,3,13,1.8,"moss"),rod(14,2,12,10,1,19,1.85,"lime"),
    rod(14,2,12,22,-2,19,1.6,"moss")
  ];


  // 岩棚の縁のうち、流れを挟む二つの張り出し。上部を背後の岩盤へ差し込む。
  function rootCurtain(){
    const p=[oval(-14,-15,53,15,12,7,"stoneShade"),
      oval(2,-6,51,18,14,9,"patina"),oval(19,7,54,12,14,7,"stoneShade"),
      oval(-14,-13,58,15,10,4,"moss"),oval(8,1,56,16,11,6,"moss"),
      oval(21,8,58,12,10,4,"deepTeal")];
    for(const [x,y,z,d,m] of [[-22,-7,28,-1,"patina"],[-17,-4,16,-3,"moss"],
      [-11,0,32,4,"moss"],[-4,7,13,3,"deepTeal"],[0,8,22,-1,"moss"],
      [6,12,9,2,"patina"],[13,15,24,3,"moss"],[18,17,34,-2,"deepTeal"],[23,20,19,2,"moss"]]){
      p.push(rod(x,y,55,x+d,y+2,37,1.5,m),rod(x+d,y+2,37,x+d-1,y+1,z,.88,m),
        rod(x+1,y+2,46,x-3,y+3,41,1,"moss"));
      if(z<24)p.push(rod(x+d,y+2,z+6,x+d+3,y+3,z+8,1.3,"moss"));
    }
    return p;
  }
  const grottoShoulder=[
    oval(-5,-10,43,17,12,9,"stoneShade"),oval(7,-4,48,13,9,11,"patina"),
    oval(-3,-6,52,19,13,7,"deepTeal"),oval(-12,-4,54,10,11,5,"moss"),
    rod(-10,-6,53,-15,5,39,2,"moss"),rod(-15,5,39,-14,6,24,1.3,"patina"),
    rod(-13,3,44,-6,5,35,1.8,"moss"),rod(-6,5,35,-3,6,39,.9,"lime"),
    rod(-4,0,53,2,3,33,1.35,"moss"),rod(2,3,33,-2,4,28,1.1,"moss"),
    rod(8,2,49,6,4,28,1.2,"patina"),rod(6,4,28,9,3,11,1,"moss"),
    rod(14,2,45,13,4,34,1,"moss"),oval(-10,4,46,7,5,5,"moss"),
    rod(-11,4,49,-19,6,54,1.5,"lime"),rod(-11,5,48,-9,8,55,1.4,"lime")
  ];

  const splitSpur=[
    box(-8,-15,9,14,11,9,"stoneShade",4),box(5,-1,17,15,14,16,"stoneShade",5),
    box(17,9,11,10,12,11,"patina",5),box(3,-4,28,13,10,8,"sandstoneGray",4),
    box(-11,-13,30,10,10,13,"stoneShade",3),box(-8,-12,42,13,11,6,"patina",4),
    oval(-7,-12,48,13,12,5,"moss"),oval(5,3,35,13,8,4,"patina"),
    oval(10,6,37,10,7,3,"moss"),oval(19,7,21,8,12,4,"moss"),
    rod(-3,7,28,1,8,23,1.05,"charcoal"),rod(1,8,23,0,9,19,1,"charcoal"),
    rod(14,9,38,11,15,31,1.6,"moss"),rod(11,15,31,12,16,21,1.15,"deepTeal"),
    rod(-14,0,46,-10,4,32,1.6,"moss"),rod(-10,4,32,-11,3,14,1.1,"deepTeal"),
    rod(5,4,36,6,8,42,1.5,"lime"),rod(6,8,42,10,11,39,1.45,"moss"),
    rod(5,4,36,0,2,44,1.6,"moss")
  ];

  function poolWalk(){
    const p=[box(-9,0,1,1.4,34,1.2,"umber"),box(9,0,1,1.4,34,1.2,"umber")];
    for(let y=-32;y<=32;y+=4)
      p.push(box(0,y,2.5,12,1.58,.65,(y+8)%12===0?"tan":"tea"));
    for(const x of [-12,12]){
      for(const y of [-32,-16,0,16,32])
        p.push(box(x,y,6.5,1,1,6.5,"umber"));
      p.push(rod(x,-32,13,x,32,13,1.15,"tan"),rod(x,-32,8,x,32,8,.75,"wood"));
    }
    p.push(rod(12,-32,13,12,-34,8,1,"tea"),rod(12,32,13,12,34,8,1,"tea"),
      rod(-12,-32,13,-12,-34,8,1,"tea"),rod(-12,32,13,-12,34,8,1,"tea"));
    return p;
  }
  const traceMarker=[rod(0,0,0,0,0,22,1.8,"umber"),
    box(-1,0,18,10,1.35,3.4,"wood"),box(1,0,10,7,1.3,2.6,"deepTeal"),
    rod(-8,2,18,4,2,18,.85,"iv"),rod(-8,2,18,-5,2,20,.85,"iv"),
    rod(-8,2,18,-5,2,16,.85,"iv"),box(1,2,10,3,.5,.5,"gold")];

  function fallingWater(scene){
    // 岩棚上の流心から着水点へ。モーションのローカル +y は北、+x は西。
    const u=lipU+24,v=lipV-4;
    const h=headwater-poolLevel;
    scene.place(null,u,v,1,heading,{type:"waterfall",width:3.65,paths:[
      [[-1,-35,h+1],[-4,-24,h+1],[-4,-17,h-3],[-3,-9,60],[-3,-4,34],[-2,0,4],[-2,2,1]],
      [[2,-30,h+1],[1,-20,h],[0,-14,69],[0,-7,52],[2,-2,22],[3,0,5],[6,2,1]],
      [[-7,-32,h+1],[-8,-23,h],[-8,-15,69],[-7,-8,47],[-9,-3,20],[-11,1,2]]
    ]});
    scene.place(null,u,v,1,heading,{type:"waterfall",width:1.95,paths:[
      [[5,-31,h+1],[6,-19,h],[5,-13,66],[6,-8,41],[7,-5,16],[12,-2,1]],
      [[-11,-31,h+1],[-11,-20,75],[-12,-12,58],[-12,-8,37],[-15,-4,9],[-17,1,1]]
    ]});
  }


  const fort=emeraldCentre();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:20,key:"dominica",place:"ドミニカ国",
    name:"エメラルドプール、木生シダの森と滝つぼ",
    site:"セント・デイヴィッド教区、モルヌ・トロワ・ピトン国立公園北部のエメラルドプール遊歩道",
    landmark:"エメラルドプール・ビジターセンターの緑の屋根と柱廊",
    description:"緑の屋根の案内所を抜け、カリナゴの人々が通った石敷きの道を森へ。木道からは、苔むした岩棚を落ちる白い滝と、木漏れ日に緑に輝く淵が見える。",
    sources:[
      ["森林・野生生物・公園局｜案内所、売店、観察台と遊歩道の起点","https://protectedareas.forestry.gov.dm/index.php/emerald-pool/"],
      ["ドミニカ国観光省｜エメラルドプールの案内図版、建物と木道の写真、植生","https://tourism.gov.dm/images/brochures/EmeraldPool%2018Aug14.pdf"],
      ["Discover Dominica｜滝の高さと木漏れ日による水の色","https://legacy.discoverdominica.com/en/places/72/emerald-pool"],
      ["Mapcarta・OpenStreetMap｜園路起点の駐車場","https://mapcarta.com/N3929674399"],
      ["Mapcarta・OpenStreetMap｜エメラルドプールの滝の位置","https://mapcarta.com/N1912911656"],
      ["Mapcarta・OpenStreetMap｜滝つぼの位置","https://mapcarta.com/W733423250"],
      ["Dominicadventure・Wikiloc｜園路上の渡りと滝の高低差","https://www.wikiloc.com/walking-trails/emerald-pool-5991918"],
      ["ドミニカ国観光省｜エメラルドプール整備構想の動線と滝の写真","https://www.tourism.gov.dm/images/documents/tourism_master_plan/04_tourism_master_plan_june2013_part4.pdf#page=22"],
      ["カリブ開発銀行｜ドミニカ国の観光施設の柱廊、石壁、売店","https://www.caribank.org/sites/default/files/publication-resources/AR2008.pdf#page=11"],
      ["Beyondships｜案内所、森の小径と渓谷の現地記録","https://www.beyondships3.com/dominica-attractions-emerald-pool.html"],
      ["Cruise Turtle｜入口から展望所までの道と大きなシダ","https://www.cruiseturtle.com/cruise-destinations/dominica/dominica-individual-tours/a-day-on-dominica"],
      ["Emerald Pool Nature Trail｜上の見晴らしからのデッキと階段","https://marxianobservations.blogspot.com/2022/02/emerald-pool-nature-trail.html"],
      ["DOM767・Old Carib Trace｜カリナゴの石敷きの区間","https://www.dom767.com/dompedia/old-carib-trace-dominica/"],
      ["森林・野生生物・公園局｜ワイツクブリ国立歩道の第5区間","https://sitepass.forestry.gov.dm/"],
      ["Cheguemanu｜エメラルドプールの滝と淵の記録写真","https://commons.wikimedia.org/wiki/File:Emerald_Pool,_Dominica.jpg"],
      ["Guide to Caribbean Vacations｜木道とつるの下がる林冠","https://www.guidetocaribbeanvacations.com/dominica/EmeraldPool.htm"],
      ["モルヌ・トロワ・ピトン国立公園管理計画｜北側の道路と入園経路","https://akp-dev.biopama.org/sites/default/files/2019-09/Morne_Trois_Pitons_National_Park_Management_Plan_2011.pdf#page=21"],
      ["世界遺産センター｜火山地形、急斜面と深く刻まれた谷","https://whc.unesco.org/en/list/814/"],
      ["DOM767・Emerald Pool Trail｜ヘリコニア、木生シダ、岩のくぼみ","https://www.dom767.com/dompedia/emerald-pool-trail-hike-in-dominica/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.dim,art.camera.pitch);
      function grove(name,parts,spots){
        model(name,parts);
        for(const [u,v,size,turn=0] of spots)scene.place(name,u,v,size,heading+turn);
      }
      model("emerald-centre",fort);
      grove("滝つぼ東岸の木道",poolWalk(),[[585,-230,1.9]]);
      grove("岩棚に下がる気根",rootCurtain(),[[510,-438,1.68]]);
      grove("滝の東の岩庇",grottoShoulder,[[457,-323,1.67]]);
      grove("西岸の割れた溶岩",splitSpur,[[590,-516,1.66]]);
      grove("古道の分かれ道の道標",traceMarker,[[426,-230,1.35,24],[674,406,1.33,-122]]);
      // 入園口の森から板根をたどり、東の谷で林冠が途切れる。
      grove("チャタニエの板根",chatannye(),[
        [-157,133,2.16,36],[-15,317,2.36,-14],[176,540,2.18,11],
        [115,-252,1.57,70],[239,731,2.35,-67],[400,811,2.5,-20],
        [603,745,2.31,64],[904,584,2.25,-38],[1260,495,2.22,46],
        [1277,-198,2.06,20],[1366,85,2.25,-101],[782,-563,1.89,-36]
      ]);
      grove("ゴミエの木と着生アナナス",gommier(),[
        [-173,266,1.79,-15],[-97,63,1.83,73],[33,-254,1.95,-53],
        [303,-256,1.85,13],[440,-337,1.75,-64],[70,508,1.91,18],
        [264,569,2.28,-20],[370,499,1.76,28],[470,885,1.9,98],
        [522,618,1.95,-15],[721,673,2.44,55],[793,538,1.97,-52],
        [1004,469,1.7,22],[1117,626,2.17,118],[845,-548,1.63,31],
        [1282,12,2.2,-52],[1426,273,2.34,-7]
      ]);
      grove("支柱根のパルミスト",palmist(),[
        [-124,-76,1.77,119],[-27,212,1.61,-32],[210,-265,1.55,-21],
        [386,-319,1.68,20],[709,-566,1.85,-17],[905,-533,1.74,13],
        [55,555,1.9,-32],[241,460,1.5,-65],[316,675,1.65,28],
        [462,565,1.73,-24],[629,828,2.1,3],[716,495,1.72,53],
        [892,722,1.8,-24],[1158,466,1.7,-83],[1219,-245,1.83,41],
        [1287,300,1.85,15],[1450,150,1.95,-45]
      ]);
      grove("谷の木生シダ",treeFern(),[
        [-88,167,1.73,6],[-29,-154,1.67,22],[18,273,1.28,92],[140,-249,1.52,31],
        [280,-319,1.47,125],[376,-252,1.26,92],[394,-303,1.51,-54],[690,-283,1.21,75],
        [689,-511,1.93,86],[770,-478,1.58,2],[994,-249,1.5,55],
        [1151,-116,1.55,-80],[1287,-128,1.68,77],[1403,33,2.1,46],
        [1286,202,1.65,-42],[1177,362,1.88,69],[1122,517,2.04,34],
        [909,394,1.63,89],[866,510,1.54,20],[820,641,1.97,82],
        [644,569,1.78,64],[565,673,1.56,36],[529,839,2.14,73],
        [400,565,1.6,63],[342,775,2.12,-18],[311,502,1.49,-52],
        [220,379,1.45,18],[143,479,1.71,43],[116,652,1.6,25]
      ]);
      grove("ゴミエの若木",saplings,[
        [-190,30,1.58,46],[-63,-109,1.6,86],[-44,387,1.63,-15],
        [65,-298,1.6,2],[243,-248,1.26,64],[351,-302,1.31,28],
        [775,-541,1.65,15],[808,-606,1.81,16],[897,-254,1.37,56],
        [1103,-265,1.9,-21],[1192,-89,1.73,107],[1240,85,2,-32],
        [1323,247,1.6,-82],[1097,432,1.82,12],[981,653,2.08,-61],
        [846,427,1.32,-62],[665,665,1.78,-9],[490,698,2.1,22],
        [366,861,1.52,93],[286,628,1.57,37],[205,495,1.34,71],
        [136,384,1.41,-75],[79,618,1.73,-35]
      ]);
      grove("ヘリコニアの赤い花穂",heliconia(),[
        [-35,132,1.28,-24],[53,-242,1.16,15],[308,-233,1.23,66],
        [677,-268,1.15,-32],[839,-294,1.22,-12],[1074,-220,1.09,61],
        [1194,-149,1.48,43],[1190,321,1.28,-57],[1056,414,1.25,87],
        [782,392,1.37,17],[586,576,1.63,-31],[415,485,1.1,-67],
        [206,604,1.53,14],[141,320,1.22,33],[57,396,1.35,-40]
      ]);
      grove("林床のシダと着生植物",epiphytes,[
        [-52,252,1.74,88],[14,209,1.12,4],[49,336,1.42,42],[103,280,1.28,61],
        [173,432,1.74,-72],[213,327,1.38,74],[259,303,1.5,41],[321,403,1.38,-6],
        [398,690,1.63,52],[436,276,1.28,73],[495,344,1.47,17],[527,566,1.38,21],
        [550,281,1.16,11],[713,268,1.06,71],[823,340,1.34,45],[879,282,1.38,110],
        [960,390,1.52,4],[1060,294,1.4,66],[1183,188,1.41,12],[1123,-99,1.54,-41],
        [1046,-243,1.41,-4],[946,-285,1.37,25],[848,-281,1.1,-31],
        [443,-283,1.24,12],[655,-267,1.17,-40],[403,-260,1.16,14],[212,-228,1.09,-77]
      ]);
      grove("苔むした溶岩",hangingRock,[
        [31,409,1.38,-17],[147,590,1.44,55],[323,560,1.84,9],
        [451,649,1.55,12],[609,629,1.34,-20],[828,562,1.72,4],
        [960,473,1.58,-64],[1101,360,1.35,114],[1133,-188,1.33,41],
        [964,-319,1.5,33],[808,-468,1.12,-42],[654,-528,1.15,6],
        [718,-309,1.02,82],[405,-290,1.19,-9],[393,-344,1.25,15]
      ]);
      grove("湿った岩と小石",stoneRun,[
        [-30,348,1.22,-36],[136,253,1.02,83],[294,364,1.09,-39],
        [373,262,1.14,22],[431,542,1.49,86],[480,307,1.05,-53],
        [599,313,1.19,43],[653,249,1.13,-34],[763,446,1.35,11],
        [905,330,1.22,23],[1035,382,1.3,-51],[1142,160,1.19,-12],
        [1060,-180,1.15,93],[923,-293,1.22,42],[862,-292,1.05,10],
        [842,-481,1.16,123],[593,-270,1.05,-37],[703,-288,.9,66],
        [484,-279,1.12,51],[332,-224,1.11,-18],[184,-275,1.23,57]
      ]);
      fallingWater(scene);


      // 落水の輪は着水点から地表上で広げる。木道、岩と岸には描かない。
      const a=heading*Math.PI/180, sn=Math.sin(a),cs=Math.cos(a),pitch=art.camera.pitch;
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,t){
          if(t!==null){
            const water=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,water);
            const step=3.5*view.scale;
            const mid=n=>(Math.round(n*step)+Math.round((n+1)*step))>>1;
            ctx.save();
            for(let i=0;i<3;i++){
              const phase=(i/3+t*.39)%1,r=12+phase*62;
              ctx.fillStyle=i===1?"#b9f9d7":"#ddfff0";
              ctx.globalAlpha=.63*(1-phase);
              for(let j=0;j<68;j++){
                const phi=-1.5+j*.055;
                if(Math.sin(4*phi+phase*8)+Math.cos(7*phi+i)<-.4)continue;
                const u=lipU+24-500+Math.cos(phi)*r,v=lipV-4+Math.sin(phi)*r;
                const x=view.width/2+(-sn*u-cs*v)*view.scale;
                const y=view.middle+((cs*u-sn*v)*pitch-poolLevel)*view.scale;
                dot(ctx,mid(Math.floor(x/step)),mid(Math.floor(y/step)));
              }
            }
            ctx.restore();
          }
          scene.paintMotion(ctx,view,t);
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"emerald-centre",x,y,fortScale*scale);}
      };
    }
  },threshold*fortScale));
})();
