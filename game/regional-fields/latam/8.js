"use strict";

(() => {
  const {box,oval,taper,rod}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.94;
  const mast=[39,322];

  // インカワシ島の南西の入江。+u は塩原、+v は手前に回り込む北の岬。
  function uyuni(){
    const colors={
      halite:"#f5f8fa",dazzle:"#fffefd",cloud:"#e8f0f8",blue:"#dce9f5",lilac:"#d5e1f0",
      lip:"#fbffff",crystal:"#c3d6e9",azure:"#b4cce4",dust:"#e4e3e7",rut:"#b4bfd0",
      dry:"#d7cbbf",gravel:"#bcae9f",tread:"#c4c9d3",yard:"#cfc0ac",slab:"#dfcfb5",
      sand:"#bda38b",step:"#d6bb95",riser:"#957761",kerb:"#705650",basalt:"#54474c",
      shadow:"#463d47",rust:"#8a6050",lava:"#70514b",tufa:"#a37d62",ochre:"#ba986c",
      lichen:"#8f844d",grass:"#ad9d61",scree:"#776661",pebble:"#897878",quartz:"#a79786",dim:"#9eb1ca",blueShade:"#879bb8",
      walk:"#e5c795",stepEdge:"#f4d9a0"
    };
    const walkableMaterials=new Set(["halite","dazzle","cloud","blue","lilac","lip","crystal","azure",
      "dust","rut","dry","gravel","tread","yard","slab","sand","step","riser","walk","stepEdge"]);
    const {noise,hash,clamp}=createFieldTerrainGrid();
    const edge=[[-1600,-720],[-430,-146],[-347,-38],[-316,52],[-271,114],[-238,189],
      [-211,198],[-184,135],[-138,119],[-88,135],[-35,118],[27,138],[88,129],[142,155],
      [171,149],[210,176],[247,165],[292,222],[308,265],[345,284],[386,352],[424,408],
      [476,394],[524,429],[573,522],[617,608],[646,643],[679,629],[706,586],[731,568],
      [761,493],[797,452],[839,320],[870,272],[937,89],[1037,-24],[1600,-510]];
    function shore(v){
      let lo=0,hi=edge.length-1;
      while(hi-lo>1){
        const n=(hi+lo)>>1;
        if(v<edge[n][0])hi=n;else lo=n;
      }
      const [a,x]=edge[lo],[b,y]=edge[hi];
      return x+(y-x)*(v-a)/(b-a);
    }

    // 枝に分かれた轍。曲がり角で左右の車輪が同じ軌跡を通らないようにする。
    const tracks=[];
    function tyres(span,points){
      for(const side of [-span,span]){
        const line=points.map(([u,v],i)=>{
          const a=points[i-1]??points[i],b=points[i+1]??points[i];
          const du=b[0]-a[0],dv=b[1]-a[1],k=side/Math.hypot(du,dv);
          return [u-dv*k,v+du*k];
        });
        tracks.push({shape:"line",points:line,width:6,edge:5});
      }
    }
    tyres(11,[[277,-248],[353,-272],[436,-285],[544,-274],[658,-271],[783,-284],[948,-318],[1286,-422]]);
    tyres(10,[[453,-387],[518,-424],[561,-458],[650,-526],[749,-624],[888,-810],[1010,-1018]]);
    tyres(11,[[624,-478],[663,-457],[820,-423],[871,-409],[1022,-397],[1164,-410],[1443,-463]]);
    tyres(12,[[747,376],[820,392],[890,421],[962,435],[1078,429],[1246,381],[1340,372]]);
    tyres(10,[[560,491],[650,491],[761,506],[834,538],[927,604],[1020,709]]);
    const tyreMarks=indexTerrainFeatures(tracks);
    // 高原の光で塩に落ちる車影。投影先は車の向きと塩原上の車輪位置から求める。
    const casts=[];
    function cast(u,v,turn,w,d,gap){
      const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      const corners=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[u+y*c+x*s,v+y*s-x*c]);
      casts.push({shape:"area",points:corners,shade:"blueShade",edge:5},
        {shape:"area",points:corners.map(([x,y])=>[x+gap,y-.34*gap]),shade:"dim",edge:4});
    }
    cast(319,-262,163,17,32,20);cast(485,-405,150,15,31,21);
    cast(650,-467,18,16,32,22);cast(773,382,12,17,35,24);
    cast(675,351,12,22,11,9);cast(562,477,-35,23,14,8);
    casts.push({shape:"area",points:[[1162,10],[1180,-20],[1207,-31],[1228,-25],
      [1242,1],[1232,25],[1206,40],[1182,37]],shade:"dim",edge:5});
    const shadows=indexTerrainFeatures(casts);

    // 塩の結晶が突き上がった縁を、隣り合う多角形の明暗の対で描く。
    const seeds=[];
    for(let row=-29;row<=29;row++){
      const strip=[];
      for(let col=-20;col<=35;col++)strip.push([
        (col+(row&1)*.5)*64+22*(hash(col,row)-.5),
        row*55+21*(hash(row+35,col+47)-.5)
      ]);
      seeds.push(strip);
    }
    function crust(u,v,haze,grain){
      const x=u+9*(grain-.5),y=v+15*(haze-.5);
      const row=Math.round(y/55);
      let a=Infinity,b=Infinity,near=0,next=0;
      for(let j=row-1;j<=row+1;j++){
        const strip=seeds[j+29],k=Math.round(x/64-(j&1)*.5)+20;
        for(let i=k-1;i<=k+1;i++){
          const dx=x-strip[i][0],dy=y-strip[i][1],d=dx*dx+dy*dy;
          if(d<b){
            if(d<a){b=a;next=near;a=d;near=dx-.65*dy;}
            else{b=d;next=dx-.65*dy;}
          }
        }
      }
      const shade=haze*.8+grain*.2+.00017*(u-v-590);
      if(b-a<435){
        if(near>next)return "lip";
        return shade<.28?"azure":shade>.67?"cloud":"crystal";
      }
      return shade>.76?"dazzle":shade>.48?"halite":shade>.27?"cloud":shade>.14?"blue":"lilac";
    }

    // 広場から低い石囲いを回り、上ほど岩の間を縫う登り道。
    const path=[[89,84,0],[90,147,0],[116,204,0],[130,245,0],[125,279,7],
      [119,308,10.5],[115,339,17.5],[80,357,24.5],[51,371,31.5],[34,403,35],
      [69,469,38.5],[26,522,42],[-56,635,56]];
    function climb(u,v,z,material){
      let ds=40**2,level=0;
      for(let i=1;i<path.length;i++){
        const [a,b,h]=path[i-1],[x,y,top]=path[i],dx=x-a,dy=y-b;
        const t=clamp(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy),0,1);
        const d=(u-a-dx*t)**2+(v-b-dy*t)**2;
        if(d<ds){ds=d;level=h+(top-h)*t;}
      }
      if(ds>=40**2)return {z,material};
      const dist=Math.sqrt(ds),height=3.5*Math.round(level/3.5);
      if(dist<15){
        const stone=level>0?(level%3.5<1.1?"riser":"stepEdge"):(dist<11?"walk":"yard");
        return {z:height,material:stone};
      }
      const mix=clamp((dist-20)/20,0,1);
      if(dist<20&&v>229)return {z:height,material:"kerb"};
      return {z:height+(z-height)*mix,material};
    }

    // 在来の灌木とサボテンが根を張る岩棚。中心から周囲の岩斜面へすり付ける。
    const ledges=[
      [39,322,16,17.5],[-75,125,31,10.5],[-75,239,24,14],[-155,141,25,35],
      [-121,45,30,28],[-118,-29,26,28],[-72,-93,22,10.5],[188,308,23,3.5],
      [116,504,25,35],[274,437,23,21],[362,805,24,14],[245,475,27,35],
      [344,453,24,14],[580,641,30,10.5],[174,605,36,42],[442,715,24,35],
      [440,604,23,24.5],[512,628,32,17.5],[294,692,26,31.5],[333,566,32,35],
      [230,579,25,38.5],[302,788,25,24.5]
    ];
    function ledge(u,v,z){
      for(const [a,b,width,h] of ledges){
        if(Math.abs(v-b)>width+18||Math.abs(u-a)>width+18)continue;
        const r=Math.hypot(u-a,v-b)-width;
        if(r<=0)return h;
        if(r<18)z+=(h-z)*(1-r/18);
      }
      return z;
    }
    function sample(u,v){
      const haze=noise(u/217,v/172),grain=noise(u/26+21,v/27),grit=hash(Math.round(u/3.5),Math.round(v/3.5));
      const inland=shore(v)-u+32*(grain-.5)+9*(grit-.5);
      if(inland< -44 || (inland<0 && v<187)){
        for(const f of shadows(u,v))if(f.weight(u,v)>.14)return {z:0,material:f.shade};
        let mark=0;
        for(const f of tyreMarks(u,v))mark=Math.max(mark,f.weight(u,v));
        if(mark>.31&&grain>.14)return {z:0,material:mark>.76&&grit>.18?"rut":"tread"};
        if(inland> -52)return {z:0,material:inland> -22?"dry":grit>.48?"dust":"cloud"};
        return {z:0,material:crust(u,v,haze,grain)};
      }
      const rise=clamp(Math.max((v-264)/134,(-v-255)/90,(-u-47)/81),0,1);
      let z=0,material;
      if(inland<0)material=inland> -12&&grain>.55?"pebble":inland> -24?"dry":"dust";
      else if(rise===0){
        const course=Math.floor(v/13);
        const seams=(u+Math.abs(course%2)*13+1600)%25<3.5;
        material=inland<16?"gravel":u<96&&Math.abs(v)<157?(seams?"yard":"slab"):
          grit>.72?"dry":grain>.45?"yard":"gravel";
      }else{
        const base=clamp((inland-6)/152,0,1),bury=noise(u/59,v/74);
        const high=Math.max(0,1-((v-543)/192)**2-((u-229)/225)**2);
        const north=Math.max(0,1-((v-669)/86)**2-((u-531)/123)**2);
        const shelf=Math.min(1,Math.max(0,(inland-62)/18));
        z=rise*(base*(21+17*high+13*haze+7*grain)+7*north+6*shelf*bury+3*grit*base);
        material=inland<17?grit>.35?"basalt":"pebble":inland<42?grain>.64?"scree":"shadow":
          bury>.72?grit>.49?"grass":"lichen":grain>.83?"ochre":grain>.64?"tufa":
          grain>.39?grit>.63?"scree":"rust":grit>.44?"lava":"basalt";
        if(inland>42&&grit<.07)material="quartz";
      }
      if(v>245||u< -40)z=ledge(u,v,z);
      if(v>62&&v<673&&u<183&&u> -100)return climb(u,v,z,material);
      return {z,material};
    }
    return {base:"land",colors,color:colors.halite,floorColor:colors.halite,
      walkableMaterials,sample,features:[],isWater:()=>false,
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,354,5,[.7,.82,.92,1,1.07,1.15,1.25]);}};
  }

  // 入場棟。石のアーチから木戸を開く。手前の壁が折れたところに柱サボテンが立つ。
  function reception(){
    const p=[
      box(-3,-7,10,25,18,10,"sandstoneGray"),
      box(-21,-11,9,10,15,9,"stoneShade"),
      box(21,-12,8,8,13,8,"sandstoneGray"),
      box(0,10,11,15,6,11,"sandstoneGray"),
      box(-24,-8,2,8,17,2,"stoneShade",1),
      box(23,-9,2,7,14,2,"stoneShade"),
      box(-3,-9,20,28,19,1,"umber")
    ];
    // 粗石は窓と開口を刻む前に積む。側壁の横目地は石の幅に合わせてずらす。
    for(const [x,z,w,m] of [[-11,2,4,"stoneShade"],[12,3,3,"tan"],[9,6,3,"ash"],
      [-12,7,3,"steel"],[-10,10,4,"tan"],[12,11,4,"steel"],[-13,13,2,"stoneShade"],
      [-7,16,3,"ash"],[10,15,4,"tan"],[14,18,2,"ash"],[-11,19,4,"stoneShade"]])
      p.push(box(x,16,z,w,.8,1.5,m,1));
    for(const [y,z,d,m] of [[-20,3,4,"sandstoneGray"],[-9,3,3,"tan"],[1,4,3,"ash"],
      [-23,8,2,"steel"],[-12,9,3,"sandstoneGray"],[-2,11,4,"tan"],
      [-17,14,4,"tan"],[1,15,2,"sandstoneGray"],[-7,17,5,"steel"]])
      p.push(box(-31,y,z,.7,d,1.4,m,.7));

    // 出入口の奥を暗くし、敷居の左右だけに開いた戸と石の縁を残す。
    p.push(box(0,14,6,9,5,7,"void"),oval(0,14,12,9,6,7,"void"),
      box(0,9,6,8,1,7,"ink"),oval(0,9,12,8,1,6,"ink"),
      box(0,10,4,6,1,4,"deep"),box(0,10,9,5,.7,6,"ink"));
    for(const side of [-1,1]){
      p.push(box(side*11,16,6,1.8,1,6,"tan"),
        box(side*11,16,11,2.2,1.2,1.2,"iv"),
        box(side*8.6,13,6,1.1,2.8,6,"wood"),
        box(side*8,14,6,1,1.8,5,"tea"),
        box(side*8,14,4,1.1,2.3,.6,"umber"),
        box(side*8,14,10,1.1,2.3,.6,"umber"),
        box(side*8,16,7,.9,.8,.9,"gold"));
    }
    for(let i=0;i<11;i++){
      const a=i*Math.PI/10;
      p.push(oval(10.4*Math.cos(a),16,11+8.1*Math.sin(a),2.25,1.35,i===5?2.8:1.8,
        ["tan","ash","tan","iv","ash","iv","tan","ash","tan","iv","tan"][i]));
    }
    // 外から見える短い翼の窓は半円の上端と錆茶の木枠。
    for(const y of [-18,-5]){
      p.push(box(-31,y,10,1.1,3.7,4.1,"umber"),oval(-31,y,14,1.1,3.7,3,"umber"),
        box(-32,y,11,.8,2.7,3.6,"deepTeal"),oval(-32,y,14,.8,2.7,2,"sky"),
        box(-32,y,10,.7,.5,3.5,"wood"),box(-32,y,6,1.15,4.2,.7,"tan"));
    }
    p.push(box(24,1,10,3.7,1,4,"umber"),oval(24,1,14,3.7,1,2.4,"umber"),
      box(24,2,10,2.5,.9,3,"deepTeal"),box(24,2,13,2.5,.8,.8,"sky"),
      box(-22,7,9,4,1,4,"umber"),box(-22,8,10,3,1,3,"cobalt"),
      box(-22,9,11,3,.7,1,"ice"));
    // 長い草ぶきの寄棟。短い正面棟の棟木は玄関まで延ばす。
    p.push(box(-1,-10,20,33,20,1,"umber"),box(-1,-10,22,34,21,1,"tea"));
    for(let h=0;h<11;h++)
      p.push(box(-1,-10,23+h,34-h*1.8,21-h*1.8,.9,h===1||h===8?"tea":"tan",1));
    p.push(rod(-17,-10,34,15,-10,34,1.7,"tea"),
      rod(-34,10,22,-17,-10,34,1.1,"gold"),rod(32,10,22,15,-10,34,1,"gold"),
      rod(-34,-30,22,-17,-10,34,1,"wood"));
    for(const x of [-29,-23,-15,-9,10,18,26]){
      const e=x*.47;
      p.push(rod(x,11,22,e,-9,34,.65,x<0?"tea":"gold"));
    }
    for(let h=0;h<=10;h++){
      const width=16-h*1.5;
      p.push(box(0,9,22+h,width,7,.8,"sandstoneGray"),
        box(-width,7,23+h,2,12,1.1,"tea"),box(width,7,23+h,2,12,1.1,"tea"),
        box(-width,19,23+h,1.9,.9,1.1,"gold"),box(width,19,23+h,1.9,.9,1.1,"tan"));
    }
    p.push(rod(0,-6,34,0,20,34,1.55,"umber"),
      rod(-16,19,22,0,19,33,1,"wood"),rod(16,19,22,0,19,33,1,"umber"),
      box(0,17,25,4,1,2,"umber"),box(0,18,25,2.8,.8,1.2,"ice"),
      // 現地の石壁は生きた茎を残して積んである。
      rod(-19,12,0,-20,13,23,3.7,"moss"),rod(-20,13,23,-19,13,39,4.1,"moss"),
      rod(-22,15,5,-22,15,37,1.25,"lime"),rod(-19,16,7,-19,17,38,.85,"gold"),
      rod(-20,14,25,-30,18,29,3.4,"patina"),rod(-30,18,29,-31,18,39,3.2,"moss"),
      rod(-33,19,29,-33,19,39,1,"lime"),rod(-23,14,16,-23,14,39,1.5,"patina"),
      oval(-31,18,39,3,3,3,"lime"),oval(-19,13,40,3.9,3.9,3.5,"lime"),
      oval(-19,13,42,2.6,2.6,1.7,"tan"),oval(-24,13,2,4,4,2,"stoneShade"));
    return p;
  }

  function diningHall(){
    const p=[box(0,0,10,28,18,10,"stoneShade"),box(0,0,3,29,19,3,"sandstoneGray"),
      box(0,0,20,31,21,1.5,"umber"),box(-15,18,7,4,1,7,"wood"),
      oval(-15,18,14,4.3,1,3.4,"wood"),box(-15,19,7,3,1,6,"deep"),
      oval(-15,19,13,3,1,2.5,"deep"),box(-28,-6,12,1,5,3,"bronze"),
      box(-29,-6,13,1,4,1,"ice"),box(-28,9,8,1,4,4,"sandstoneGray")];
    for(const x of [-3,8,19])
      p.push(box(x,18,13,3.5,1,3.8,"wood"),box(x,19,13,2.4,1,3,"deepTeal"),
        box(x,19,15,2.6,1,1,"sky"),box(x,20,9,4,1,.7,"tan"));
    for(let z=0;z<=9;z++)p.push(box(0,0,22+z,32-z*2.25,22-z*2.1,1,
      z<2?"tea":z===6?"wood":"tan",1));
    p.push(box(-4,9,28,10,4,.6,"iv"),rod(-12,0,32,11,0,32,1.2,"wood"),
      rod(-31,20,23,-12,0,32,.9,"tea"),rod(32,20,23,11,0,32,.9,"gold"));
    return p;
  }

  function exhibitWing(){
    const p=[box(-10,-2,9,17,22,9,"sandstoneGray"),box(16,6,7,10,18,7,"stoneShade"),
      box(16,24,6,3.6,1,6,"wood"),box(-10,20,7,4,1,7,"umber"),
      oval(-10,20,13,4,.9,3.8,"umber"),box(-10,21,7,3,.8,6,"tea"),
      box(-27,-14,12,1,3,3,"stoneShade"),box(-27,-2,12,1,3,3,"stoneShade"),
      box(-27,10,12,1,3,3,"stoneShade"),box(1,20,12,2,1,2.3,"deepTeal"),
      box(-21,20,12,2,1,2.3,"deepTeal"),box(9,24,10,1,1,2,"ash")];
    for(let k=0;k<=8;k++){
      const w=17-2*k;
      p.push(box(-10,-2,18+k,w,22,.7,"sandstoneGray"),
        box(-10-w,-2,19+k,2,24,.9,"tea"),box(-10+w,-2,19+k,2,24,.9,"tan"));
      if(k<6)p.push(box(16,6,14+k,10-k*1.7,18,.7,"stoneShade"),
        box(6+k*1.7,6,15+k,1.6,20,1,"wood"),box(26-k*1.7,6,15+k,1.6,20,1,"tea"));
    }
    p.push(rod(-10,-26,28,-10,22,28,1.3,"umber"),rod(16,-14,21,16,26,21,1,"tea"));
    return p;
  }

  // パサカナの縦肋。幹の下の暗い肌と、上に集まる明るい棘を描き分ける。
  function rib(x,y,z,ex,ey,top,r,skin,spine){
    const k=r*.75;
    return [rod(x,y,z,ex,ey,top,r,skin),
      rod(x-k,y+.4*r,z+1,ex-k,ey+.4*r,top,r*.22,spine),
      rod(x,y+r*.86,z+2,ex,ey+r*.86,top-1,r*.21,spine),
      oval(ex,ey,top+.45*r,.93*r,.93*r,.86*r,spine)];
  }
  const sentry=[
    oval(-3,4,2,12,7,4,"stoneShade"),box(10,6,2,8,5,3,"sandstoneGray",2),
    ...rib(-5,0,1,-4,-1,54,5.7,"moss","tan"),
    rod(-6,0,26,-18,1,31,4.4,"moss"),...rib(-18,1,31,-21,0,45,4.2,"moss","lime"),
    rod(-5,0,22,6,3,26,4.5,"patina"),...rib(6,3,26,11,4,42,4.6,"moss","gold"),
    rod(-5,1,36,-2,10,41,3.3,"lime"),oval(-2,10,42,3.2,3.1,4.8,"tan"),
    oval(-5,-1,58,3,3,2,"iv"),oval(-8,1,54,2,2,3,"apr")
  ];
  const twins=[
    oval(4,-2,2,13,6,4,"sandstoneGray"),...rib(5,-5,1,6,-7,43,4.6,"patina","lime"),
    ...rib(-8,2,0,-12,5,34,4.8,"moss","tan"),rod(-12,4,21,-19,7,28,3.2,"moss"),
    oval(-19,7,30,3.4,3.4,6,"lime"),...rib(14,2,0,18,1,14,3.2,"tea","gold"),
    oval(-7,4,2,8,5,4,"moss")
  ];
  const needles=[
    ...rib(-15,3,1,-17,3,49,4.3,"moss","gold"),...rib(13,-7,0,12,-8,31,4.6,"wood","tan"),
    rod(11,-7,20,3,-4,24,3.1,"wood"),...rib(3,-4,24,3,-3,33,3.3,"moss","tan"),
    rod(-9,-14,0,-11,-13,13,2.6,"lime"),oval(-10,6,4,11,5,5,"stoneShade"),
    oval(3,3,3,7,7,4,"lime")
  ];
  const candelabra=[
    ...rib(0,0,0,4,0,55,5,"patina","lime"),rod(2,0,16,-9,-6,24,4.8,"moss"),
    ...rib(-9,-6,24,-13,-6,41,4.4,"moss","tan"),rod(-10,-6,28,-20,-1,33,3.2,"moss"),
    ...rib(-20,-1,33,-22,2,39,3.3,"lime","tan"),
    rod(1,0,18,14,4,23,4,"moss"),rod(14,4,23,20,5,32,3.9,"moss"),
    ...rib(20,5,32,22,4,44,3.7,"lime","gold"),
    oval(4,0,57,4,4,2.3,"iv"),oval(-1,5,2,9,7,3.8,"tea")
  ];
  const tallTrunk=[
    ...rib(-3,3,0,-5,1,56,4.8,"moss","tan"),rod(-5,1,45,-6,3,55,3.1,"lime"),
    oval(-4,0,59,2,2,2,"iv"),oval(-2,5,37,2,2,3.4,"apr"),
    oval(9,0,3,7,5,4.5,"moss"),oval(16,1,4,6,6,5,"lime"),
    rod(11,-1,3,11,-2,15,2.2,"gold")
  ];
  const oldStem=[
    ...rib(6,-3,2,0,4,49,6.1,"wood","tan"),rod(5,-3,3,1,4,30,3,"moss"),
    rod(3,-1,16,13,4,20,5,"wood"),...rib(13,4,20,13,5,32,4.8,"tea","gold"),
    rod(4,-1,22,-10,-4,29,4.7,"moss"),...rib(-10,-4,29,-13,-4,34,4.4,"lime","tan"),
    oval(3,-2,2,8,7,5,"stoneShade"),oval(19,2,4,6,4,5,"moss")
  ];
  const outcrop=[
    box(-5,-2,5,17,10,8,"stoneShade",5),oval(-14,-3,10,11,10,9,"sandstoneGray"),
    box(3,-6,13,11,7,5,"tan",3),oval(8,6,5,9,6,6,"sandstoneGray"),
    ...rib(0,8,3,1,8,34,4.3,"patina","lime"),...rib(15,-7,1,17,-9,25,3.5,"tea","tan"),
    oval(19,1,4,6,8,5,"moss"),oval(-7,10,5,8,3,3,"lime")
  ];
  const pairAtBend=[
    ...rib(-11,-2,0,-10,-2,36,3.6,"moss","tan"),
    ...rib(2,3,0,0,3,44,4.1,"moss","lime"),rod(0,3,15,10,1,24,3.4,"moss"),
    ...rib(10,1,24,12,-2,32,3.3,"lime","tan"),
    oval(-6,3,3,12,6,5,"stoneShade"),oval(8,4,3,7,6,3,"tan")
  ];
  const saddle=[
    box(6,-2,4,12,11,6,"stoneShade",4),oval(-6,-2,3,11,9,6,"sandstoneGray"),
    rod(0,0,7,0,0,25,4.4,"tea"),...rib(-4,6,3,-2,9,20,3,"moss","gold"),
    ...rib(13,0,2,16,-3,35,4.7,"moss","lime"),oval(-11,7,3,7,6,5,"moss"),
    rod(-15,8,3,-19,7,12,1.8,"lime")
  ];
  const coralSpur=[
    oval(0,0,9,24,15,12,"stoneShade"),box(-11,-1,15,11,10,9,"sandstoneGray",6),
    oval(8,-4,14,11,13,16,"tan"),oval(11,3,17,10,7,9,"sandstoneGray"),
    box(10,9,10,9,6,5,"stoneShade",3),oval(-1,9,11,6,4,7,"wood"),
    rod(1,12,4,-2,12,15,1.8,"umber"),oval(-15,12,4,6,5,6,"moss"),
    ...rib(23,-3,1,25,-3,27,3.8,"moss","tan")
  ];
  const paleStalks=[
    ...rib(-7,-3,1,-6,-5,42,4.1,"tan","iv"),
    rod(-7,-4,28,-13,-2,35,3.2,"moss"),oval(-13,-2,36,3,3,5,"tan"),
    ...rib(8,1,1,9,0,21,4.3,"moss","tan"),
    oval(4,1,4,12,7,4,"moss"),box(-4,6,2,8,3,3,"stoneShade",2)
  ];
  const seedlings=[
    oval(-2,-1,4,12,8,6,"moss"),oval(8,5,3,6,6,5,"lime"),
    ...rib(0,-2,4,-1,-3,31,4.1,"tea","gold"),rod(5,0,4,10,1,18,3,"tan"),
    rod(-8,1,3,-11,3,14,3.1,"lime"),oval(4,-1,8,5,4,4,"moss")
  ];
  const ridgeFamily=[
    ...rib(-21,1,1,-23,2,22,3.3,"patina","tan"),...rib(-7,-6,0,-9,-7,40,4,"moss","lime"),
    ...rib(8,4,0,11,4,25,3.4,"tea","tan"),...rib(21,0,1,23,0,50,3.5,"moss","tan"),
    rod(23,0,25,29,-1,34,2.8,"lime"),oval(-4,3,4,7,8,6,"sandstoneGray"),
    oval(17,1,4,7,8,5,"lime")
  ];
  const saltEdge=[
    box(-4,-4,5,12,8,5,"stoneShade",3),box(-15,3,3,6,5,4,"charcoal",3),
    oval(6,3,4,9,8,5,"sandstoneGray"),...rib(-11,-4,3,-10,-2,28,4.3,"moss","gold"),
    rod(-9,-3,15,-3,1,19,3,"moss"),oval(-2,2,21,3,3,6,"lime"),
    oval(14,-3,5,6,6,6,"moss"),rod(16,-2,3,19,1,19,3.6,"tan")
  ];
  const roots=[
    ...rib(-4,5,0,-7,2,37,4.8,"moss","lime"),rod(-7,3,21,-16,8,25,3.6,"moss"),
    ...rib(-16,8,25,-17,7,31,3,"tea","gold"),
    oval(9,-2,8,10,9,10,"sandstoneGray"),oval(11,3,3,9,6,5,"stoneShade"),
    oval(16,-3,10,6,5,6,"tan"),oval(3,3,4,5,3,4,"lime")
  ];
  const crest=[
    ...rib(-8,2,3,-8,2,45,4,"patina","lime"),...rib(9,-6,1,14,-6,32,3.8,"moss","tan"),
    rod(-7,4,20,1,5,25,2.9,"moss"),rod(1,5,25,1,5,33,2.8,"tan"),
    oval(15,3,5,7,7,6,"sandstoneGray"),oval(-2,-1,3,11,10,5,"moss"),
    rod(-13,-7,0,-16,-7,14,3,"lime")
  ];
  const bastion=[
    oval(3,1,5,10,9,8,"stoneShade"),oval(10,-7,13,10,7,12,"sandstoneGray"),
    oval(17,-1,7,8,7,7,"tan"),...rib(-15,-5,2,-14,-2,32,4.3,"tea","tan"),
    rod(-2,8,1,-7,9,18,3,"moss"),oval(-6,10,19,3,3,4,"lime"),
    oval(-9,4,8,8,6,8,"moss")
  ];
  const cave=[
    box(5,1,6,11,9,7,"stoneShade",4),oval(11,-2,13,8,9,9,"tan"),
    oval(-4,5,8,8,7,10,"sandstoneGray"),...rib(-11,0,4,-14,-4,31,3.9,"moss","tan"),
    oval(7,7,4,8,6,6,"lime")
  ];
  const thicket=[
    ...rib(-7,4,1,-10,4,35,4.8,"tan","iv"),...rib(7,3,2,8,3,47,4.6,"moss","tan"),
    rod(8,3,31,15,0,37,3.2,"moss"),rod(15,0,37,17,-1,42,3.3,"lime"),
    rod(9,3,42,7,2,47,2.7,"lime"),rod(-4,-4,2,-3,-6,19,3,"moss"),
    oval(11,-3,6,6,8,7,"sandstoneGray"),oval(0,11,4,12,5,6,"moss")
  ];
  const redStone=[
    box(-6,0,10,14,12,11,"stoneShade",5),oval(5,2,7,14,13,9,"sandstoneGray"),
    oval(-6,-2,18,13,9,12,"wood"),oval(-7,1,23,10,8,6,"tan"),
    oval(1,5,15,8,6,10,"sandstoneGray"),...rib(10,6,3,13,9,35,3.5,"moss","lime"),
    rod(-18,-3,5,-18,-4,31,3.4,"tan"),oval(13,-6,5,7,5,6,"lime")
  ];
  const crooked=[
    ...rib(-2,1,1,6,-2,43,4.5,"patina","tan"),rod(1,-1,23,-13,2,27,4.1,"moss"),
    ...rib(-13,2,27,-15,1,34,3.5,"moss","gold"),oval(6,-4,45,4,4,4,"lime"),
    box(-2,5,4,8,6,5,"sandstoneGray",4),oval(10,-1,4,8,5,6,"moss")
  ];
  const shadeBush=[
    oval(3,-3,8,11,9,10,"sandstoneGray"),oval(-7,2,5,10,6,8,"stoneShade"),
    ...rib(12,5,2,15,5,34,4.1,"wood","gold"),rod(1,-5,8,2,-4,22,3.8,"moss"),
    oval(-11,-2,9,9,7,6,"moss"),oval(8,7,5,7,6,6,"lime")
  ];
  const lowWall=[
    box(5,-1,5,9,8,5,"sandstoneGray",3),box(-8,-1,6,7,7,6,"stoneShade",4),
    oval(19,1,4,9,8,6,"stoneShade"),oval(-17,2,3,8,5,4,"tan"),
    oval(-12,-2,13,4,4,3,"ash"),oval(1,1,12,8,5,4,"tan"),
    oval(15,1,10,6,5,3,"sandstoneGray")
  ];

  // 砂礫と塩殻の境に停めた車。車軸は横、車の前は +y、タイヤの接地面は z=0。
  function axle(y,x,r){
    return [rod(-x,y,r,x,y,r,2.3,"stoneShade"),
      rod(-x-2,y,r,-x+2,y,r,r,"charcoal"),rod(x-2,y,r,x+2,y,r,r,"charcoal"),
      oval(-x-2.3,y,r,1,r*.55,r*.55,"steel"),oval(x+2.3,y,r,1,r*.55,r*.55,"steel")];
  }
  const redWagon=[
    box(0,0,8,10,26,2,"charcoal"),box(0,-1,13,13,28,5,"red",2),
    box(0,-6,21,12,21,6,"red",2),box(0,-6,27,13,22,1.5,"berry"),
    box(0,15,21,10,1,4,"deepTeal"),box(0,-27,21,10,1,4,"deep"),
    box(0,-30,13,10,1,4,"redTile"),box(-4,-31,11,4,.8,1,"iv"),
    box(0,-30,8,13,2,1.5,"steel"),box(0,28,10,13,1,2,"charcoal"),
    box(0,27,14,7,1,2,"steel"),box(-9,27,15,2,1,2,"iv"),box(9,27,15,2,1,2,"iv"),
    box(-13,-5,12,1,10,1.2,"gold"),box(13,-5,12,1,10,1.2,"gold"),
    ...[-1,1].flatMap(side=>[
      box(side*12,9,22,.9,5,4,"cobalt"),box(side*12,-4,22,.9,6,4,"deepTeal"),
      box(side*12,-19,22,.9,6,4,"deep"),box(side*12,-29,15,1,1,2,"sun"),
      box(side*11,-8,30,1,19,1,"steel"),box(side*11,-8,32,1,19,1,"charcoal")]),
    ...[-25,-11,6].map(y=>box(0,y,31,12,1,1,"stoneShade")),
    ...axle(-18,12,6),...axle(17,12,6)
  ];
  const blueLoad=[
    box(0,-2,9,12,26,3,"stoneShade"),box(0,1,13,13,29,5,"steel",2),
    box(0,-7,20,12,22,7,"iv",2),box(0,-8,27,12,22,1.4,"ash"),
    box(0,16,22,10,1,4,"deep"),box(0,16,25,9,1,.7,"sky"),
    box(0,-29,21,10,1,4,"cobalt"),box(0,30,12,12,1,2,"charcoal"),
    box(0,30,16,8,1,2,"stoneShade"),box(0,31,16,6,1,.6,"iv"),
    box(-10,30,16,2,1,2,"iv"),box(10,30,16,2,1,2,"iv"),
    box(0,-7,29,12,16,1,"charcoal"),box(0,-8,33,11,15,4,"cobalt",3),
    box(-4,-7,36,5,12,2,"sky",1),box(7,-7,36,4,10,2,"steel"),
    box(0,-15,37,11,1,1,"tan"),box(0,1,37,11,1,1,"deep"),
    ...[-1,1].flatMap(side=>[
      box(side*12,8,22,1,5,4,"cobalt"),box(side*12,-13,22,1,13,4,"deepTeal"),
      box(side*12,-7,22,1.1,1,4,"iv"),box(side*13,-3,13,1,9,1,"ice")]),
    ...axle(19,12,6),...axle(-19,12,6)
  ];
  const picnicCar=[
    box(0,0,9,11,26,2,"charcoal"),box(0,-2,14,14,27,5,"tan",2),
    box(0,24,15,13,5,3,"iv",1),box(0,29,14,13,1,2,"steel"),
    box(0,30,15,6,1,2,"charcoal"),box(-10,30,15,2,1,2,"iv"),box(10,30,15,2,1,2,"iv"),
    box(0,-6,21,13,21,7,"tan",1),box(0,-6,28,13,22,1,"iv"),
    box(0,16,23,11,1,4,"cobalt"),box(0,16,25,11,.8,1.3,"sky"),
    box(0,-28,20,10,1,6,"ink"),box(0,-33,27,12,2,1,"tan"),
    box(-14,-5,14,1,24,1,"iv"),box(14,-5,14,1,24,1,"iv"),
    box(-14,10,22,1,4,4,"deepTeal"),box(-14,-2,22,1,6,4,"deep"),
    box(-14,-17,22,1,7,4,"cobalt"),box(-15,13,20,1.4,2,1.6,"charcoal"),
    box(14,5,22,1,8,4,"deep"),box(14,-15,22,1,9,4,"cobalt"),
    box(0,-9,31,13,16,1,"bronze"),box(-5,-13,35,6,9,4,"sky",2),
    box(6,-10,35,5,12,4,"cobalt",2),box(0,1,35,11,5,4,"redTile",2),
    box(0,-11,39,12,1,1,"umber"),box(0,2,39,12,1,1,"iv"),
    box(-12,-12,35,1,1,4,"umber"),box(-12,2,35,1,1,4,"iv"),
    box(-11,-30,16,1,1,10,"steel"),box(-5,-30,16,1,1,10,"steel"),
    ...[10,15,20,25].map(z=>box(-8,-30,z,3,1,.7,"steel")),
    ...axle(-19,13,6),...axle(18,13,6)
  ];
  const greenCruiser=[
    box(0,0,11,13,28,6,"deepTeal",2),box(0,25,12,13,4,4,"patina"),
    box(0,-6,21,13,20,6,"deepTeal",2),box(0,-6,27,13,21,1.4,"steel"),
    box(0,-26,22,11,.8,4,"deep"),box(0,15,21,11,.9,4,"sky"),
    box(0,29,14,11,1,2,"steel"),box(0,30,14,7,1,1,"charcoal"),
    box(-13,-14,21,.9,9,3.7,"cobalt"),box(-13,6,21,.9,6,3.7,"deep"),
    box(13,-14,21,.9,9,3.7,"deep"),box(13,6,21,.9,6,3.7,"sky"),
    box(0,-6,29,12,18,1,"bronze"),box(-2,-3,34,9,14,5,"sky",3),
    box(0,-18,33,11,4,4,"cobalt",2),box(0,-9,38,11,1,1,"tan"),
    box(-11,-27,13,2,1,3,"red"),box(11,-27,13,2,1,3,"red"),
    rod(0,-30,15,0,-27,15,7,"charcoal"),oval(0,-31,15,4,1,4,"steel"),
    ...axle(18,12,5.6),...axle(-17,12,5.6)
  ];

  const breakfast=[
    box(0,0,6,4,4,6,"sandstoneGray"),box(0,0,13,20,10,1.4,"wood"),
    box(0,0,15,19,10,1,"cobalt"),box(-11,0,15,1,10,1.1,"ice"),
    box(10,0,15,1,10,1.1,"red"),oval(-1,0,17,8,6,1.4,"iv"),
    oval(-2,1,18,4,3,1.7,"tan"),oval(3,-2,18,3,2,1.8,"gold"),
    taper(14,-5,16,7,2,2,1,"steel"),box(14,-5,23,2,2,.9,"red"),
    box(-15,3,18,2,2,2,"ice"),box(-18,-18,4,6,4,4,"sky"),box(-18,-18,8,6.5,4,1,"iv"),
    box(9,17,4,7,5,4,"berry"),box(9,17,8,7,5,1,"red")
  ];
  const brineTable=[
    box(0,0,5,8,5,5,"ash"),box(0,0,11,22,11,2,"iv",1),
    box(0,0,13,20,11,.5,"foam"),box(2,17,4,18,4,4,"ash"),
    box(2,17,8,19,4,1,"iv"),box(-8,-18,4,5,5,4,"iv"),
    box(9,-17,3.5,5,5,3.5,"ash"),box(9,-17,7,5,5,1,"iv"),
    box(-15,-1,16,3,4,3,"red"),box(-15,-1,19,3,4,.7,"iv"),
    oval(3,1,14,6,5,1.5,"sky"),oval(2,0,15,3,3,1,"gold")
  ];

  const llama=[
    ...[[-9,-3],[-7,4],[6,-3],[9,3]].flatMap(([x,y])=>[
      rod(x,y,1,x*.85,y,13,1.7,"ash"),oval(x,y+.7,1,2.3,2,1.3,"umber")]),
    oval(0,0,16,13,6.5,7,"iv"),oval(-8,0,18,6,6,6,"foam"),
    rod(-10,0,16,-16,0,31,3.9,"iv"),oval(-17,0,32,5.7,4,4.2,"iv"),
    oval(-21,0,31,3.6,3.6,2.8,"sandstoneGray"),oval(-19,3.1,33,1.1,1.2,1,"ink"),
    rod(-15,-2,35,-13,-4,41,1.4,"tan"),rod(-15,2,35,-14,5,41,1.4,"tan"),
    rod(10,1,17,14,1,22,2.2,"iv"),box(-1,0,19,5,6,5,"red",1),
    box(2,0,19,1.2,6.3,5.2,"gold"),box(-3,0,19,.8,6.4,5.3,"sea")
  ];
  const trailSign=[
    box(0,0,10,1.5,1.5,10,"redTile"),box(0,0,19,13,1.2,6,"iv"),
    box(0,0,25,10,1,1,"iv"),box(0,0,26,7,1,1,"iv"),
    box(0,1.7,21,7,.8,1,"red"),rod(-8,2,21,-4,2,24,1,"red"),
    rod(-8,2,21,-4,2,18,1,"red"),box(2,1.7,16,5,.8,1,"stoneShade"),
    oval(0,0,2,6,4,2.8,"stoneShade")
  ];
  const flagpost=[
    oval(0,0,3,12,10,5,"stoneShade"),box(-3,-1,8,8,7,5,"sandstoneGray",3),
    oval(5,2,7,5,6,5,"tan"),oval(0,-1,13,6,6,4,"stoneShade"),
    rod(0,0,13,0,0,57,1.35,"umber"),rod(0,0,55,0,0,59,1.5,"gold")
  ];

  const parasol=[
    box(-3,1,1,7,6,2,"steel"),rod(-3,1,0,-3,1,45,1.5,"charcoal"),
    box(-3,5,11,22,8,1.5,"wood"),box(-3,5,13,22,8,1,"iv"),
    box(13,6,15,5,5,2,"red"),box(13,6,18,4,4,.8,"gold"),
    ...[-21,14].flatMap(x=>[box(x,10,5,1,1,5,"steel"),box(x,-1,5,1,1,5,"steel")]),
    taper(-3,1,34,10,30,2,1,"cobalt"),taper(-3,1,36,10,29,1,1,"sky"),
    rod(-3,1,46,-31,1,36,1,"ice"),rod(-3,1,46,25,1,36,1,"ice"),
    rod(-3,1,46,-3,29,36,1,"ice"),rod(-3,1,46,-3,-27,36,1,"ice"),
    rod(-3,1,46,-23,21,36,1,"cobalt"),rod(-3,1,46,17,-19,36,1,"cobalt"),
    oval(-3,1,46,2.3,2.3,2.7,"iv"),box(8,18,4,5,5,4,"tea"),box(8,18,9,6,6,1,"sky")
  ];

  // 旗竿と同じ投影位置から赤・黄・緑の順に布を描く。無風時も上端は竿につながる。
  function tricolor(ctx,view,time,z,pitch){
    const theta=heading*Math.PI/180,s=Math.sin(theta),c=Math.cos(theta);
    const [u,v]=mast,k=view.scale,t=(time??0)*4.1;
    const x=view.width/2-((u-500)*s+v*c)*k;
    const y=view.middle+(((u-500)*c-v*s)*pitch-z-55)*k;
    const colors=[["#a43141","#e6493d","#f15d43"],["#d39528","#ffd64b","#fff083"],["#17705d","#199464","#54b574"]];
    ctx.save();
    for(let i=0;i<19;i++){
      const r=i/18,phase=i*.45-t,swirl=Math.sin(phase),drop=r*(1.6+3.7*swirl);
      const left=Math.round(x-(i+1)*2*k),right=Math.round(x-i*2*k);
      const row=Math.round(y+drop*k),tone=Math.round(1+Math.cos(phase)*.97);
      ctx.fillStyle="#3a3040";ctx.fillRect(left,row-1,right-left,Math.round(21*k)+2);
      for(let j=0;j<3;j++){
        const a=Math.round(j*7*k),b=Math.round((j+1)*7*k);
        ctx.fillStyle=colors[j][tone];ctx.fillRect(left,row+a,right-left,b-a);
      }
    }
    ctx.restore();
  }

  const terrain=uyuni(),fort=reception();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:8,place:"ボリビア",key:"incahuasi",
    name:"ウユニ塩原とインカワシ島のサボテンの岬",
    site:"ポトシ県・ウユニ塩原、インカワシ島の南西岸",
    landmark:"インカワシ島の観光案内所",
    description:"真っ白な塩の大地に、巨大な柱サボテンの茂るインカワシ島が浮かぶ。島の石造りの家には、サボテンの幹を使った丸い木戸もある。岩の間の石段を登ると、塩原に残る車の跡が遠くまで見渡せる。",
    sources:[
      ["ABI｜観光案内所の各棟と建材","https://www.bolivia.com/noticias/autonoticias/detallenoticia5159.asp"],
      ["リカ町議会の事例集｜施設の用途と食堂","https://old.voxlocalis.net/revistas/num23/doc/EXPERIEN.pdf#page=76"],
      ["Enlared Municipal｜島の石と観光案内機能","https://www.bolivia.com/noticias/autonoticias/detallenoticia33717.asp"],
      ["Alpintouren｜駐車場の方位と周回路の起点","https://www.alpintouren.com/de/touren/wandern/tourbeschreibung/tourdaten_31677.html"],
      ["Le Goût d'ailleurs｜島を訪れる車の停車地点","https://www.legoutdailleurs.fr/wp-content/uploads/2018/05/Coordonne--es-GPS-des-pistes-Salar-de-Uyuni-et-LIPEZ1.pdf#page=1"],
      ["Alpintouren 写真記録｜遊歩道と建物の前後関係","https://www.alpintouren.com/de/touren/wandern/tourbeschreibung/fotos_31677.html"],
      ["Sauval 写真集｜建物の並び、車列、荷台","https://www.sauval.com/fotos/uyuni2012/incahuasi.htm"],
      ["Viajento｜丸い木戸、分岐標、遊歩道の石積み","https://viajento.com/2016/10/31/salar-de-uyuni-isla-incahuasi/"],
      ["Perder el Rumbo｜北の岬と塩の卓","https://perderelrumbo.com/que-ver-tour-de-un-dia-en-el-salar-de-uyuni/"],
      ["Nick Kembel｜車から見た岬と岩の裾","https://www.nickkembel.com/san-pedro-to-uyuni-tour-review/"],
      ["Territórios｜遊歩道の標識、低木、タイヤ跡","https://territorios.com.br/incahuasi-ilha-dos-cactos-gigantes/"],
      ["Ecologic Design 図2.9｜島の粗い石壁と木部","https://api.unilibrary.uz/storage/PublisherResourceFile/213039/images/1673414414.pdf#page=33"],
      ["ボリビア国立自然史博物館｜パサカナの縦肋と先端","https://mnhn.gob.bo/wp-content/uploads/2025/12/Catalogo-Agrobiodiversidad-Bolivia.pdf#page=50"],
      ["World Traveler｜巨柱サボテンの色と密度","https://mikecohen.ca/wp-content/uploads/2025/10/world-traveler-winter-2024-25-issue-optimized.pdf#page=77"],
      ["Bolivia te espera｜乾季の白い塩原と岩島","https://conocebolivia.produccion.gob.bo/wp-content/uploads/2025/12/BOLIVIA-TE-ESPERA-34.pdf#page=18"],
      ["マックス・プランク協会｜塩の多角形と隆起した縁","https://www.mpg.de/19956021/0301-stro-waben-in-der-wueste-154350-x?c=19150642"],
      ["Los Viajes de Ali｜車のそばでとる朝食","https://losviajesdeali.com/visita-al-salar-de-uyuni/"],
      ["Food and Travel México｜旅行車の積荷と後部金具","https://media.foodandtravel.mx/wp-content/uploads/2024/03/Edicion_Mayo_2016.pdf#page=6"],
      ["La Región｜島のそばの白いリャマ","https://www.laregion.bo/wp-content/uploads/2018/04/La-Regi%C3%B3n-N%C2%BA-40.pdf#page=7"],
      ["Cidade Turismo｜石段と麓の施設","https://cidadeturismo.com/bolivia/es/potosi/uyuni/atractivo/isla-incahuasi"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const put=(name,parts,u,v,scale,turn=0)=>{
        model(name,parts);
        scene.place(name,u,v,scale,heading+turn);
      };
      model("recepcion",fort);
      put("comedor",diningHall(),1,128,1.38,-5);
      put("interpretacion",exhibitWing(),12,-152,1.17,9);
      put("ingreso",trailSign,58,258,1.04,49);
      put("pirca",lowWall,17,252,1.05,12);
      put("llama",llama,188,308,1.05,42);
      put("pabellon",flagpost,...mast,1);
      put("coral",coralSpur,-75,125,1.1,47);
      put("cardon-alto",tallTrunk,-75,239,1.04,31);
      put("ladera",paleStalks,-155,141,1.12,-4);
      put("peine",crest,-121,45,1.03,36);
      put("lomos",bastion,-118,-29,.93,5);
      put("penasco",cave,-72,-93,1.15,28);
      put("punta-sur",saltEdge,130,-233,1.13,2);
      put("piedras",outcrop,81,-223,1.1,-14);

      // 灌木の混じる鞍部と、北へ向かって一度高くなる岬の先端。
      put("pasacanas",twins,116,504,.94,8);
      put("desvio",pairAtBend,274,437,.87,62);
      put("espolon",roots,362,805,1.28,23);
      put("aguja",needles,245,475,.99,36);
      put("mirador",sentry,344,453,1.39,47);
      put("silla",saddle,580,641,1.15,76);
      put("familia",ridgeFamily,174,605,1.19,32);
      put("flor",candelabra,442,715,1.61,34);
      put("brote",seedlings,440,604,1.4,-9);
      put("abuelo",oldStem,512,628,1.32,19);
      put("abrigo",thicket,294,692,1.48,41);
      put("piedra-roja",redStone,333,566,1.21,15);
      put("torcido",crooked,230,579,1.15,61);
      put("sombra",shadeBush,302,788,1.25,-15);

      put("rojo",redWagon,319,-262,1.16,163);
      put("plata",blueLoad,485,-405,1.11,150);
      put("verde",greenCruiser,650,-467,1.18,18);
      put("equipaje",picnicCar,773,382,1.2,12);
      put("desayuno",breakfast,675,351,1.08,12);
      put("sal",brineTable,562,477,1.18,-35);
      put("sombrilla",parasol,1174,16,1.22,31);
      const z=ground.elevation(...mast);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        hasMotion:true,
        paintMotion(ctx,view,time){tricolor(ctx,view,time,z,art.camera.pitch);},
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"recepcion",x,y,scale*fortScale);}
      };
    }
  },17*fortScale));
})();

