"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {hash,noise,clamp}=createFieldTerrainGrid();
  const fortScale=1.55, gateY=21;

  // コワダヴィ砲台の外周は折れ線。船首の先だけが根元から上へ大きく後退する。
  function masonry(parts,outline,bottom,top,stone) {
    const ys=outline.map(p=>p[1]);
    for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++) {
      const cuts=[];
      for(let j=0;j<outline.length;j++){
        const [x0,y0]=outline[j],[x1,y1]=outline[(j+1)%outline.length];
        if((y0<=y)!==(y1<=y))cuts.push(x0+(x1-x0)*(y-y0)/(y1-y0));
      }
      cuts.sort((a,b)=>a-b);
      for(let j=0;j+1<cuts.length;j+=2){
        const l=Math.ceil(cuts[j]),r=Math.floor(cuts[j+1]);
        if(l<=r)parts.push(box((l+r)/2,y,(bottom+top)/2,(r-l)/2,.4,(top-bottom)/2,stone));
      }
    }
  }
  function citadelle(){
    const p=[
      // 南の胸壁、内庭、総督邸の円形広間。
      box(0,-31,4,42,27,4,"sandstoneGray"),box(-3,-32,8,34,23,1,"tan"),
      box(1,-54,14,38,4,13,"sandstoneGray"),box(1,-53,28,39,5,1,"tan"),
      box(4,-53,29,33,3,2,"void"),box(4,-27,14,17,10,6,"tan"),
      box(4,-27,20,19,11,1,"iv"),taper(5,-28,21,6,8,7,.95,"sandstoneGray"),
      taper(5,-28,25,5,5,5,.95,"void"),box(5,-14,10,10,3,2,"ash")
    ];
    for(const x of [-8,0,11,17])p.push(box(x,-16,14,1.5,1,3,"umber"));
    // 西側の長いマリー・ルイーズ砲台。グラン・ブーカン側へ張り出す。
    p.push(box(35,-32,17,11,26,17,"sandstoneGray"),box(35,-32,35,12,27,1,"tan"),
      box(35,-32,36,9,24,1,"stoneShade"),box(35,-31,37,7,22,1,"sandstoneGray"));
    for(const y of [-51,-42,-33,-24,-15])
      p.push(box(24,y,26,1,1.5,3,"charcoal"),box(24,y,31,1,2,.6,"tan"));
    masonry(p,[[18,12],[21,-18],[43,-21],[57,-7],[52,12],[38,15]],0,29,"sandstoneGray");
    masonry(p,[[17,13],[20,-18],[43,-21],[58,-7],[53,13],[38,16]],30,31,"tan");
    masonry(p,[[21,9],[23,-15],[42,-18],[54,-7],[50,10],[38,13]],32,32,"stoneShade");
    for(const x of [24,32,40,48]){
      const y=x<39?14:14-(x-39)*.23;
      for(const z of [9,19,26])p.push(box(x,y-1,z,1.35,2,1.5,"charcoal"));
    }
    // 王立砲台の上階には、外壁と中庭の間に木組みの赤瓦回廊が通る。
    p.push(box(-31,-44,14,13,20,14,"sandstoneGray"),box(-31,-45,29,14,21,1,"tan"));
    for(const y of [-59,-51,-43,-35]) {
      p.push(box(-44,y,21,1,1.6,2,"charcoal"),box(-44,y,12,1,1.6,2,"stoneShade"),
        box(-42,y,34,1,1,5,"umber"),box(-20,y,34,1,1,5,"wood"),
        rod(-42,y,33,-37,y,38,1,"tea"));
    }
    p.push(box(-31,-45,39,14,21,1,"umber"));
    for(let k=0;k<9;k++)p.push(box(-31,-45,41+k,15-1.6*k,22-.75*k,.8,k===0?"clay":"redTile"));
    p.push(box(-31,-45,50,1,16,.8,"clay"));
    // 円塔は王立砲台の端と北の大砲台にまたがる。
    p.push(taper(-40,-24,0,43,18,14,1.04,"sandstoneGray"),taper(-40,-24,42,2,15,15,1.04,"tan"),
      taper(-40,-24,44,1,12,12,1,"stoneShade"),taper(-40,-24,45,1,9,9,1,"sandstoneGray"));
    for(const [z,r] of [[12,16.8],[25,15.7],[36,14.7]]){
      for(const a of [1.88,2.43,3.02,3.63,4.19])
        p.push(box(-40+r*Math.cos(a),-24+r*Math.sin(a),z,1.55,1.55,1.7,"charcoal"));
    }
    const rampart=[[-13,12],[-34,12],[-51,7],[-57,-3],[-49,-16],[-29,-22],[-14,-16]];
    masonry(p,rampart,0,53,"sandstoneGray");
    for(let z=0;z<51;z+=2){
      const d=z/50;
      masonry(p,[[-67+14*d,22-15*d],[-58+4*d,-5],[-42,7],[-37,11]],z,z+1,z<5?"stoneShade":"sandstoneGray");
    }
    // 船首先端の石の継ぎ目。
    p.push(rod(-66,21,2,-53,7,50,.93,"stoneShade"),rod(-65,21,2,-52,7,50,.72,"tan"));
    masonry(p,[[-12,13],[-35,13],[-54,8],[-58,-3],[-50,-17],[-29,-23],[-13,-17]],53,54,"tan");
    masonry(p,rampart,55,56,"sandstoneGray");
    masonry(p,[[-16,10],[-34,10],[-49,5],[-54,-3],[-47,-14],[-30,-19],[-17,-15]],57,57,"steel");
    const skylight=[[-43,4],[-30,1],[-23,-11],[-37,-8]];
    masonry(p,skylight,52,57,"void");
    masonry(p,skylight,51,51,"charcoal");
    // 砲眼には煉瓦の迫元と石の下端。壁の厚さの分だけ暗い開口を引っ込める。
    for(const [z,left,right] of [[15,-30,-19],[28,-33,-20],[41,-40,-18],[49,-41,-18]]){
      for(let x=left;x<=right;x+=8){
        const y=x< -34?11.5+(x+34)*.28:11.65;
        p.push(box(x,y,z+2,2.25,1,.52,"redTile"),box(x,y,z-2,1.8,1,.6,"tan"),
          box(x,y-1,z,1.25,2.4,1.35,"charcoal"),box(x,y+1.5,z,1.2,1.3,1.2,"void"));
      }
      for(const [x,y] of [[-55,-6],[-52,-11],[-45,-17]])
        if(z===41)p.push(box(x,y,z,2,1.8,1.45,"charcoal"));
    }
    for(const [x,y,z] of [[-47,10,9],[-33,12,23],[-20,12,35],[-56,-5,33],[-53,-12,17],[-40,11,32],[30,14,13],[39,14,23]])
      p.push(box(x,y,z,1.45,1,.66,"tan"));
    // 北壁の跳ね橋砲台。煉瓦のアーチと鋲を打ったマホガニーの扉。
    p.push(box(3,5,12,20,13,12,"sandstoneGray"),box(3,6,24,21,13,1,"tan"),
      box(4,5,25,19,10,1,"stoneShade"),box(4,6,26,17,8,.55,"sandstoneGray"),
      box(0,17,7,10,3,7,"redTile"),oval(0,17,12,10,3,9,"redTile"));
    for(let a=0;a<=Math.PI;a+=Math.PI/14){
      p.push(rod(8*Math.cos(a),20,12+7*Math.sin(a),10*Math.cos(a),20,12+8.6*Math.sin(a),.95,"clay"));
    }
    p.push(box(0,18,5,7.5,7,7,"void"),oval(0,17,11,7.5,7,7,"void"),
      box(0,16,5.5,7.4,1,5.5,"ink"),oval(0,16,11,7.3,1.3,6.4,"ink"),
      box(0,20,20,1.5,1.25,1.4,"iv"));
    for(const side of [-1,1]){
      p.push(box(side*9,20,6,1.25,1,6,"clay"),box(side*9,20,12,2,1,1,"tan"),
        box(side*6.5,14,6,.85,3.5,6,"umber"),box(side*6.5,18,6,.8,.9,6,"wood"));
      for(const z of [3,8,11])p.push(box(side*6.5,19,z,.68,.6,.64,"gold"));
    }
    for(const x of [-14,15,21])p.push(box(x,18,16,1.5,.7,2,"charcoal"));
    p.push(rod(-51,9,15,-55,11,17,1.5,"moss"),oval(-54,11,15,3,1.6,2.6,"moss"),
      oval(-45,10,18,2.4,1,1.6,"lime"),oval(31,15,6,3,1.7,2.4,"moss"));
    return p;
  }

  const colors={
    pasture:"#a0b45e",blades:"#b6c674",clover:"#8da954",lichen:"#8e9c62",straw:"#c1b773",
    fern:"#638b52",thicket:"#4c7451",valley:"#345f50",leaf:"#76984c",mist:"#528576",
    sand:"#c9b286",ruts:"#b8a27c",joint:"#ac9678",paving:"#d7c3a3",chalk:"#e4cfaa",
    ledge:"#ada993",flint:"#787b70",calcite:"#cbc2a8",shale:"#919086",split:"#565d56",
    grassBed:"#61833f",ochre:"#c5914d",ochreLight:"#efc66b",terrace:"#d9c8a6",brick:"#aa745b",
    powder:"#928674",earth:"#ae8661",cut:"#775f50",granite:"#a19985",grit:"#d4bc86",beam:"#72503f",plank:"#ac7853",oak:"#c78e5b"
  };
  const walkableMaterials=new Set(["pasture","blades","clover","straw","lichen","sand","ruts","joint","paving","chalk","grit","terrace","powder","earth","beam","plank","oak"]);
  const ease=(a,b,t)=>{const s=clamp((t-a)/(b-a),0,1);return s*s*(3-2*s);};
  function bulge(u,v,x,y,a,b,tilt=0){
    const w=(u-x+(v-y)*tilt)/a, h=(v-y)/b;
    return Math.max(0,1-w*w-h*h);
  }

  // 石畳の二つの折り返しを先に決め、端石も舗石の列も同じ道の向きに沿わせる。
  function trace(nodes,edge){
    let s=0;
    const parts=nodes.slice(1).map(([x,y,w],i)=>{
      const [a,b,r]=nodes[i],l=Math.hypot(x-a,y-b),dx=(x-a)/l,dy=(y-b)/l;
      const pad=Math.max(w,r)+edge;
      const piece={a,b,r,w,l,s,dx,dy,x0:Math.min(a,x)-pad,x1:Math.max(a,x)+pad,y0:Math.min(b,y)-pad,y1:Math.max(b,y)+pad};
      s+=l;
      return piece;
    });
    return (u,v)=>{
      let nearest=null,best=Infinity;
      for(const seg of parts){
        if(u<seg.x0||u>seg.x1||v<seg.y0||v>seg.y1)continue;
        const x=u-seg.a,y=v-seg.b,d=x*seg.dx+y*seg.dy,t=clamp(d,0,seg.l);
        const dx=x-t*seg.dx,dy=y-t*seg.dy,dd=dx*dx+dy*dy;
        if(dd>=best)continue;
        best=dd;
        nearest={r:seg.r+(seg.w-seg.r)*t/seg.l,d:Math.sqrt(dd),across:y*seg.dx-x*seg.dy,s:seg.s+t};
      }
      return nearest;
    };
  }
  const ascent=trace([
    [47,0,19],[115,0,25],[160,-8,24],[205,-32,23],[248,-75,22],
    [278,-113,22],[310,-136,22],[349,-146,23],[390,-141,22],[420,-128,22],
    [440,-104,22],[442,-79,22],[432,-51,23],[398,-5,24],[354,54,22],
    [334,92,22],[327,137,22],[337,168,23],[362,195,24],[396,208,22],
    [433,206,22],[487,194,21],[542,169,20],[600,132,20],[652,89,20],
    [704,34,21],[748,-8,23],[783,-27,24],[821,-32,25],[868,-20,24],
    [921,1,27],[951,38,24],[959,105,23],[950,183,23],[932,251,22],
    [916,296,22],[888,375,20],[870,458,19],[888,557,20],[941,650,19]
  ],14);
  const saddle=trace([[126,0,12],[143,41,11],[116,92,10],[47,124,10],
    [-8,128,10],[-46,142,10],[-89,181,9],[-142,191,10],[-216,160,9],[-360,54,11]],8);

  function sample(u,v){
    const n=noise(u/118,v/97),m=noise((u+v*.39)/44,v/31),k=hash(Math.floor(u/3.5),Math.floor(v/3.5));
    const f=noise((u-v*.24)/17,(v+u*.19)/12),t=n*.49+m*.37+f*.14+(k-.5)*.12;
    let z=0,material=t<.36?"clover":t>.68?"blades":"pasture";
    if(k>.964)material=n>.64?"straw":"blades";
    if(k<.05)material="clover";

    // ブロスタージュ側は石灰岩の露頭が重なる急斜面。石の割れ目に雨水と土がたまる。
    const east=v-(244+25*Math.sin(u/66+2.7)+15*Math.sin(u/31-.6)+24*(m-.5)+13*(f-.5));
    if(east>0){
      const notch=noise((u-v*.45)/29,v/79);
      const scar=east+16*(notch-.5)+6*(f-.5);
      const steep=ease(24,80,scar),bank=ease(0,32,east),low=ease(88,188,east);
      z=-18*bank-67*steep-53*low+bank*(16*(m-.5)+8*(f-.5));
      z+=bank*(26*bulge(u,v,134,365,100,177,.54)+33*bulge(u,v,480,380,127,97,-.53));
      z+=low*(38*n+20*m+13*f-9);
      const joint=noise((u-.59*v)/10,v/36);
      if(scar>12&&scar<100+34*(n-.5)){
        material=joint<.13?"split":notch<.29?"flint":f>.64?"calcite":m>.48?"ledge":"shale";
        if((f>.87&&notch<.61)||(m>.73&&joint<.4))material="fern";
      }else if(scar>99){
        material=t<.36?"valley":t<.49?"thicket":t<.62?"fern":"leaf";
        if(joint>.83&&m<.42)material="flint";
      }else material=m>.59?"lichen":f<.25?"ledge":"leaf";
    }
    // グラン・ブーカンの窪地を挟んで、切り立った向かいの稜線が右奥へ伸びる。
    const west=-v-(224+18*Math.sin((u+104)/76)+18*(m-.5));
    if(west>0){
      const flank=ease(0,125,west),divide=ease(102,177,west);
      const knoll=94*bulge(u,v,326,-489,199,151,.37)+141*bulge(u,v,783,-483,186,160,-.65)
        +87*bulge(u,v,1037,-381,167,151,-.52)+96*bulge(u,v,104,-462,145,155,.13);
      const ridge=divide*(knoll+22*n+20*m);
      z=flank*(-94+22*n+15*f+14*m)+ridge;
      const seam=noise((u-.5*v)/15,v/36);
      if(west<14)material=t<.38?"straw":"leaf";
      else if(west<60||ridge>56&&ridge<122&&seam>.38){
        material=f>.75?"calcite":seam<.36?"flint":seam>.79?"ledge":"shale";
      }else if(ridge>100)material=t>.52?"leaf":"lichen";
      else material=t<.34?"valley":t<.51?"thicket":t<.66?"fern":west>325?"mist":"leaf";
    }
    if(u< -75){
      const g=ease(-75,-237,u);
      z+=g*(39*m+24*n-46)*(1-ease(0,103,east));
      if(v<23&&west<=0)material=t<.55?"fern":"leaf";
      if(v<193&&v>49&&u> -195){
        const trench=Math.max(Math.abs(u+124),Math.abs(v-118));
        if(trench<63){
          z=trench<41?0:trench<51?-10.5:0;
          material=trench<41?"granite":trench<51?"cut":trench<55?"ledge":"lichen";
        }
      }
    }
    // 山頂の敷地と南へ延びる鞍部の小径。
    if(u> -78&&u<114&&Math.abs(v)<94+17*Math.sin(.043*u)+37*(m-.5)){
      z=0;material=f>.7?"grit":t<.42?"ruts":"powder";
    }
    if(u<60&&u> -53&&v>137&&v<206)material=t>.55?"straw":"lichen";
    if(u<157&&v> -22){
      const p=saddle(u,v);
      if(p&&p.d<p.r+3)material=p.d>p.r?"ruts":k>.71?"grit":"earth";
    }
    // ショワズールの舗装広場と、柱廊の手前で曲がる庭園路。
    const bench=12*Math.sin(u/51)+9*(m-.5);
    const apron=ease(670,821,u)*ease(202+bench,278+bench,v);
    if(apron>0){
      const drop=-14-63*ease(382,593,v);
      z+=(drop-z)*apron;
      if(apron>.5)material=t<.42?"fern":t>.65?"leaf":"clover";
    }
    if(u>944&&v>=-231){
      const s=ease(944+9*m,1016,u)*ease(-230,-105,v+9*bench*.25);
      z+=( -14-63*ease(382,593,v)-z)*s;
      if(s>.56)material=t<.33?"clover":t>.69?"blades":"pasture";
    }
    if(u>953&&u<1290&&v>31&&v<297){
      const inHall=u>=1051&&u<=1179&&v>=112&&v<=206;
      const arcade=u>=1181&&u<=1286&&v>=27&&v<=105;
      if(inHall||arcade||Math.abs(v-217)<15&&u<1196||Math.abs(u-1185)<14&&v>90&&v<230||
        Math.abs(v-112)<14&&u>1175||Math.abs(u-1051)<12&&v>47&&v<220){
        material=k>.87?"chalk":"terrace";
      }
      if((u>1060&&u<1163&&v>240&&v<273)||(u>1211&&u<1272&&v>146&&v<189)){
        const d=u<1188?Math.min(u-1060,1163-u,v-240,273-v):Math.min(u-1211,1272-u,v-146,189-v);
        material=d<4?"ochreLight":d<7?"ochre":k>.88?"brick":"grassBed";
      }
    }
    if(u>15&&u<1000&&v> -185&&v<665){
      const road=ascent(u,v);
      if(road){
        const edge=road.d-road.r+2.4*(f-.5);
        if(edge<0){
          const course=Math.floor((road.across+64)/10),length=13+2*(course%3);
          const face=(road.s+course*7.5)/length;
          const paving=hash(Math.floor(face),course);
          material=edge> -3.8?"sand":face%1<.097?"joint":paving<.28?"grit":paving>.77?"chalk":"paving";
        }else if(edge<4.3+(k-.5)*3)material="ruts";
        else if(edge<11&&k>.51+.43*edge/11)material="straw";
      }
    }
    // 跳ね橋砲台の敷居から北へ。石の受けに横板を載せ、両端を縦材で押さえる。
    if(u>=68&&u<=118&&Math.abs(v)<21){
      const course=Math.floor((u-68)/7);
      material=u<72||u>111?"powder":Math.abs(v)>16?"beam":course%2===0?"plank":"oak";
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.fern,floorColor:colors.valley,colors,walkableMaterials,sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,48,[.72,.82,.92,1,1.09,1.18,1.28]);}
  };

  // 第1堡塁は跳ね橋を失った遺構。塔の高い開口と空堀が残っている。
  function redouteDesRamiers(){
    const p=[];
    for(let z=0;z<=22;z+=2){
      const w=26-z*.32;
      p.push(box(0,0,z,w,w,1,z<3?"stoneShade":z>20?"tan":"sandstoneGray",1.1));
    }
    p.push(box(0,0,22,16,16,1.2,"stoneShade"),box(-2,-3,23,12,10,1,"moss"),
      box(6,18,18,7,7,18,"sandstoneGray"),box(6,23,22,5,3,8,"tea"),
      oval(6,23,29,5,3,5,"tea"),box(6,25,22,3,3,7,"charcoal"),
      oval(6,25,28,3,3,4,"charcoal"),box(2,20,36,3,4,2,"tan"),
      box(11,19,35,2,5,1,"stoneShade"),box(-17,-10,26,2,8,4,"sandstoneGray"),
      box(1,-17,25,16,2,3,"sandstoneGray"),box(17,-6,24,2,8,2,"tan"));
    for(const x of [-17,-9,17])p.push(box(x,21,16,1.3,1,2,"charcoal"));
    for(const y of [-13,-4,6,16])p.push(box(-21,y,17,1,1.5,1.5,"charcoal"));
    p.push(oval(-16,-11,30,5,4,2,"moss"),rod(-22,6,11,-26,3,14,1.4,"moss"),
      oval(-24,3,15,4,3,2,"lime"),box(-11,25,6,5,1,1,"tan"));
    return p;
  }

  function royalCannon(){
    const p=[box(0,-1,3,13,6,2,"umber"),box(1,1,6,9,6,2,"wood"),
      rod(-16,0,9,13,0,14,3.3,"bronze"),rod(11,0,14,17,0,15.2,3.8,"patina"),
      rod(17,0,15,19,0,15,2,"ink"),rod(-18,0,8,-15,0,9,2.2,"bronze"),
      rod(-11,0,10,-9,0,10,3.6,"patina"),rod(0,0,12,1,0,12,3.6,"bronze")];
    for(const y of [-6,6]){
      p.push(rod(-13,y,4,4,y,10,2,"tea"),oval(3,y,4,4,1.4,4,"umber"),oval(3,y+Math.sign(y),4,2,1,2,"bronze"));
    }
    p.push(oval(-12,0,2,1.2,3,2,"charcoal"));
    return p;
  }
  function cannonballs(){
    const p=[box(0,0,.8,16,9,.8,"tan")];
    for(let layer=0;layer<4;layer++)for(let i=0;i<6-layer;i++)for(let j=0;j<4-layer;j++)
      p.push(oval((i-2.5+layer*.5)*5,(j-1.5+layer*.5)*5,3.4+layer*3.9,2.35,2.4,2.35,"bronze"));
    p.push(oval(17,4,2.2,2.4,2.4,2.4,"patina"),oval(15,-8,2.2,2.4,2.4,2.4,"bronze"));
    return p;
  }

  // 橙色の母屋の三方に縁側を回し、低く出た青緑の庇から上段の寄棟を立ち上げる。
  function accueil(){
    const p=[box(0,0,2,30,20,2,"sandstoneGray"),box(0,0,4,30,20,.8,"iv"),
      box(0,-5,14,24,12,10,"clay"),box(0,8,14,5,.6,10,"umber"),
      box(0,9,20,3,1,2,"deepTeal"),box(0,22,2,7,3,1,"tan"),box(0,26,1,8,2,.8,"iv")];
    for(const x of [-17,-10,11,18]){
      p.push(box(x,7.8,15,2.5,1,5,"redTile"),box(x,8.7,15,1.3,.7,4,"deepTeal"));
    }
    for(const y of [-13,-4,4])p.push(box(-24,y,15,1,2.5,5,"redTile"),box(-25,y,15,1,1.5,4,"deepTeal"));
    for(const x of [-28,-17,-6,6,17,28]){
      p.push(box(x,17,14,1,1,10,"redTile"),box(x,17,6,1.45,1.45,2,"iv"),
        rod(x,17,19,x+Math.sign(x)*3,17,22,.8,"red"));
    }
    for(const x of [-28,-17,6,17]){
      p.push(rod(x,17,6,x+11,17,11,.8,"iv"),rod(x,17,11,x+11,17,6,.8,"iv"),box(x+5.5,17,12,5.5,1,1,"redTile"));
    }
    for(const y of [-16,-5,6]){
      p.push(box(-28,y,14,1,1,10,"redTile"),rod(-28,y,6,-28,y+11,11,.8,"iv"),
        rod(-28,y,11,-28,y+11,6,.8,"iv"),box(-28,y+5.5,12,1,5.5,.75,"redTile"));
    }
    p.push(box(0,0,23,32,22,1.2,"deepTeal"));
    for(let t=0;t<5;t++)p.push(box(0,-t*.45,25+t,32-1.9*t,22-1.5*t,.8,"sea"));
    p.push(box(0,-2,30,20,11,2,"redTile"),box(0,-2,32,24,14,1,"deepTeal"));
    for(let t=0;t<9;t++)p.push(box(0,-2,33+t,24-1.46*t,14-1.5*t,.78,"sea"));
    p.push(box(0,-2,42,11,1,.8,"foam"));
    return p;
  }
  function abriDesCavaliers(){
    const p=[box(0,0,1,29,17,1,"tan"),box(0,-14,7,25,1,6,"tea"),
      box(-15,-8,6,9,2,1,"wood"),box(13,-8,6,10,2,1,"wood"),
      box(-16,1,5,2,7,1,"tea"),box(13,2,4,8,2,1,"wood")];
    for(const x of [-24,0,24]){
      for(const y of [-13,13])p.push(box(x,y,13,1.2,1.2,11,"redTile"),box(x,y,4,2,2,2,"sandstoneGray"));
      p.push(rod(x,12,17,x,4,22,1,"redTile"),rod(x,-12,17,x,-4,22,1,"redTile"),
        box(x,0,22,1,15,1.2,"wood"));
    }
    for(const [x,y] of [[-21,-8],[-10,-8],[7,-8],[18,-8],[-16,6],[-16,-5],[8,2],[18,2]])
      p.push(box(x,y,3.5,1.1,1.1,1.5,"umber"));
    p.push(box(0,0,24,30,18,1,"deepTeal"));
    for(let z=0;z<11;z++)p.push(box(0,0,25+z,30-z*1.7,18-z*1.6,.7,"sea"));
    p.push(box(0,0,36,12,1,1,"foam"));
    return p;
  }

  function chevalSelle(){
    const p=[oval(0,0,14,11,4.6,5.5,"tea"),oval(-7,0,14,5.5,4.9,6.3,"tea"),
      rod(6,0,14,11,0,23,3.4,"tea"),oval(13,0,23,4,3.1,3.5,"wood"),
      rod(14,0,24,18,0,20,2.7,"tea"),oval(18.5,0,19.5,2.2,2.6,2,"umber"),
      rod(6,-1,17,10,-1,25,1.7,"umber"),rod(-11,0,17,-16,0,10,1.7,"umber"),
      rod(-16,0,10,-15,0,4,1,"charcoal"),box(0,0,19,5,5.3,2,"cobalt"),oval(-1,0,21,4,5,2,"umber"),
      box(-1,5,15,5,1,3,"sea"),box(-1,5,13,5,1.2,.8,"gold")];
    for(const y of [-2.5,2.5]){
      p.push(rod(11,y,25,11,y,28,1,"tea"),oval(14,y,24,.9,.9,.9,"charcoal"),
        rod(16,y,21,10,y,24,.72,"wood"),rod(17,y,19,4,y,18,.54,"umber"));
    }
    for(const [x,y,hock,hoof] of [[-8,-3,-10,-7],[-7,3,-6,-5],[7,3,7,10],[7,-3,6,5]]){
      p.push(rod(x,y,13,hock,y,6,1.6,"tea"),rod(hock,y,6,hoof,y,1,1.1,"tan"),
        box(hoof,y,1,1.3,1,1,"charcoal"));
    }
    return p;
  }

  // 岩場のイチジクは枝の分かれ方と各枝先の樹冠を記述する。
  function ficus(boughs){
    const [x,y,h]=boughs[0],jx=x*.42,jy=y*.4,jz=h*.39;
    const p=[rod(0,0,0,jx,jy,jz,2.8,"umber"),rod(0,0,1,jx+1.6,jy,jz,1.65,"wood")];
    for(const [a,b,z,r] of boughs){
      const dx=a*.6+jx*.4,dy=b*.66+jy*.34;
      p.push(rod(jx,jy,jz,dx,dy,z*.7,1.75,"wood"),rod(dx,dy,z*.7,a,b,z,1.27,"umber"),
        oval(a,b,z-2,r,.87*r,.58*r,"patina"),oval(a,b,z,r*1.07,r*.82,r*.64,"moss"),
        oval(a-r*.52,b+r*.15,z+r*.28,r*.62,r*.66,r*.47,"moss"),
        oval(a+r*.21,b-r*.22,z+r*.43,r*.73,r*.55,r*.43,z===h?"lime":"moss"));
      if(z>h-6)p.push(oval(a+r*.63,b+r*.17,z+r*.36,r*.35,r*.41,r*.32,"lime"));
    }
    return p;
  }

  // セクロピアは上の節で枝分かれし、長い葉柄の先に掌状の葉を広げる。
  function cecropia(h,lean,arms){
    const p=[rod(0,0,0,lean,0,h,2.1,"sandstoneGray"),rod(0,0,1,lean+1,1,h,1.1,"tan")];
    for(const [x,y,z,r] of arms){
      const px=(2*lean+x)/3,py=y*.62;
      p.push(rod(lean,0,h,px,py,z-7,1.45,"sandstoneGray"),rod(px,py,z-7,x,y,z,1.23,"tan"));
      for(let i=0;i<8;i++){
        const a=i*.785+x*.06,dx=Math.cos(a),dy=Math.sin(a),reach=r*(.64+hash(i,x)*.38);
        const ex=x+dx*reach,ey=y+dy*reach,dz=1+Math.cos(a*3)*1.6;
        p.push(rod(x,y,z,ex,ey,z+dz,1.8,dy<0?"lime":"moss"),
          rod(ex,ey,z+dz,x+dx*(reach+2),y+dy*(reach+2),z+dz-3,1.35,"moss"));
      }
      p.push(oval(x,y,z+1,4,3,1.4,"lime"));
    }
    return p;
  }

  // クルシアは短い幹から気根を下ろし、革質の濃い葉が岩に覆いかぶさる。
  function clusia(branches){
    const p=[rod(0,0,0,1,0,6,2.8,"umber")];
    for(const [x,y,z,w] of branches){
      p.push(rod(0,0,4,x,y,z,1.8,"umber"),
        rod(x*.61,y*.67,z*.76,x*.58,y*.62,0,1.08,"wood"),
        oval(x,y,z,w,Math.min(11,w*.78),w*.54,"patina"));
      for(let i=0;i<5;i++){
        const a=i*1.257+x,fx=x+Math.cos(a)*w*.55,fy=y+Math.sin(a)*w*.6;
        p.push(oval(fx,fy,z+w*.24,w*.56,w*.5,w*.39,i===2?"patina":"moss"),
          rod(fx,fy,z+w*.38,fx+Math.cos(a)*2,fy+Math.sin(a)*2,z+w*.62,1.52,"moss"));
      }
      if(x+y>13)p.push(oval(x+2,y,z+w*.64,1.72,1.6,1.22,"pink"));
    }
    return p;
  }
  function acajou(trunk,boughs){
    const [tx,ty,tz]=trunk;
    const p=[rod(0,0,0,tx,ty,tz,3.1,"umber"),rod(3,0,0,tx+2,ty,tz,1.8,"wood"),
      rod(0,0,11,-7,-2,0,1.6,"wood"),rod(2,0,8,5,5,0,1.45,"tea")];
    for(const [x,y,z,w,depth] of boughs){
      p.push(rod(tx,ty,tz,x*.86,y*.92,z-4,2.35,"umber"),
        rod(x*.86,y*.92,z-4,x+4,y,z+1,1.9,"wood"),
        oval(x,y,z-1,w,depth,5,"deepTeal"),oval(x-1,y,z+3,w-1,depth,4.3,"moss"));
      for(let i=0;i<5;i++){
        const a=1.257*i+y;
        const cx=x+.75*w*Math.cos(a),cy=y+.75*depth*Math.sin(a);
        p.push(oval(cx,cy,z+1+hash(x,i)*4,w*.42,depth*.58,3.6,i===3?"patina":"moss"));
      }
      p.push(oval(x+w*.22,y-depth*.28,z+6,w*.61,depth*.56,3.1,"moss"),
        oval(x+w*.36,y-depth*.37,z+8,w*.32,depth*.38,1.7,"lime"));
    }
    return p;
  }

  function plumes(p,x,y,z,leaves,wing){
    for(const [dx,dy,lift,fall] of leaves){
      const len=Math.hypot(dx,dy),px=-dy/len,py=dx/len;
      const mx=x+dx*.51,my=y+dy*.51,mz=z+lift,ex=x+dx,ey=y+dy,ez=z+fall;
      p.push(rod(x,y,z,mx,my,mz,1.3,"moss"),rod(mx,my,mz,ex,ey,ez,1,"moss"));
      for(let j=1;j<7;j++){
        const t=j/7,bx=x+dx*t,by=y+dy*t;
        const bz=j<4?z+lift*t*2:mz+(fall-lift)*(t*2-1);
        const w=wing*Math.sin(t*Math.PI);
        for(const s of [-1,1])
          p.push(rod(bx,by,bz,bx+dx*.14+s*w*px,by+dy*.14+s*w*py,bz-1.8-j*.29,1.12,
            j<3&&dy<6?"lime":"moss"));
      }
    }
  }
  function fougere(h,lean,leaves){
    const p=[rod(0,0,0,lean,1,h,1.9,"wood"),taper(lean,1,h-5,6,2,3.5,1,"umber")];
    plumes(p,lean,1,h,leaves,3.8);
    p.push(rod(lean,1,h,lean-2,-1,h+7,1,"lime"),oval(lean-1,-1,h+7,1.8,1.4,1.5,"moss"));
    return p;
  }
  function palmiste(){
    const p=[taper(0,0,0,20,4.3,2.5,.94,"sandstoneGray"),rod(0,0,16,3,0,38,2.3,"tan"),
      rod(3,0,37,5,0,45,2.3,"moss"),oval(4,0,43,4,4,3,"tea")];
    for(let z=9;z<36;z+=6)p.push(taper(Math.max(0,(z-16)*.14),0,z,1,2.9,2.8,.95,"sandstoneGray"));
    plumes(p,5,0,45,[[26,2,7,-8],[17,14,9,-3],[1,23,6,-9],[-12,15,3,-11],[-24,4,9,-6],
      [-25,-8,11,0],[-7,-22,10,0],[18,-18,8,-7],[21,-10,5,-11],[6,0,14,16],[-11,-1,13,13]],4.2);
    return p;
  }
  function bananier(){
    const p=[rod(0,0,0,2,0,24,2.2,"moss"),rod(-5,6,0,-7,5,16,2,"moss")];
    for(const [x,y,z,dx,dy,h] of [[2,0,24,18,6,6],[2,0,24,7,-13,9],[2,0,24,-16,-6,6],[2,0,24,-9,5,14],
      [2,0,24,7,8,15],[-7,5,16,-13,11,5],[-7,5,16,-14,0,7],[-7,5,16,0,18,6],[-7,5,16,11,12,4]]){
      p.push(rod(x,y,z,x+dx*.55,y+dy*.55,z+h,1.75,"lime"),
        rod(x+dx*.48,y+dy*.48,z+h,x+dx*.91,y+dy*.91,z+h*.41,3.35,dy<0?"lime":"moss"),
        rod(x+dx*.91,y+dy*.91,z+h*.41,x+1.15*dx,y+1.15*dy,z+h*.25-3,1.9,"moss"));
    }
    p.push(rod(2,1,23,5,6,19,1.2,"lime"),oval(6,7,17,2,2.7,4,"gold"),oval(6,7,13,1.5,1.6,2,"berry"));
    return p;
  }
  function heliconia(shoots){
    const p=[];
    for(const [x,y,h,lean] of shoots){
      p.push(rod(x,y,0,x+lean,y,h,1.3,"moss"),rod(x,y,1,x+5,y-2,h*.8,1.9,"lime"),
        rod(x,y,1,x-4,y+1,h*.68,2.35,"moss"),rod(x+lean,y,h-2,x+lean+1.8,y,h+2,1.4,"red"),
        oval(x+lean-.7,y,h+2,1.4,1.5,2,"sun"));
    }
    return p;
  }

  // 雨で溶けた石灰岩の裂け目。割れた岩板ごとに天端の傾きや苔の厚さを変える。
  function karst(slabs){
    const p=[];
    for(const [x,y,w,d,h,slant] of slabs){
      for(let z=0;z<h;z+=2){
        const t=z/h;
        p.push(box(x+slant*t,y+t*2,z,Math.max(1,w-2*t),Math.max(1,d-t*1.7),1,
          z<4?"stoneShade":z+2>=h?"ash":z<h*.63?"sandstoneGray":"steel",1));
      }
      if(w>=7)p.push(oval(x+slant-1,y+1,h-1,w-2,d-1,2.4,"moss"));
    }
    return p;
  }

  function plantSlopes(add){
    // 上部の鞍部から崖下へ。落ち込みでは枝の長い木が隣の岩棚まで枝を出す。
    const trees=[
      [-196,12,1.26,[[-7,4,28,14],[8,6,23,10],[4,-13,19,9]]],
      [-177,213,1.18,[[-3,8,30,9],[11,5,24,14],[5,-10,18,11],[-15,1,12,8]]],
      [40,413,1.69,[[3,-2,34,12],[16,1,24,11],[-11,-4,25,12],[2,16,18,9]]],
      [281,572,1.75,[[1,1,39,13],[13,5,28,14],[-15,8,28,10],[-5,-12,18,10]]],
      [360,486,1.23,[[14,1,33,10],[-11,-3,26,11],[6,10,20,13]]],
      [735,373,1.03,[[-7,-6,19,9],[10,6,18,14],[-9,8,13,8]]],
      [123,-239,.9,[[-6,2,27,14],[13,-3,21,11],[6,12,17,8]]],
      [978,-255,1.15,[[1,6,35,12],[11,-4,26,14],[-8,-9,24,10]]],
      [471,-462,1.18,[[8,4,36,12],[-10,-3,27,13],[10,-10,19,9]]],
      [674,-557,1.22,[[0,0,35,10],[-10,-5,26,12],[15,7,20,12]]],
      [983,-430,1.02,[[3,-4,26,12],[-8,9,20,14],[13,7,19,11]]],
      [1065,-70,1.27,[[-7,0,28,12],[15,1,19,11],[1,9,23,9]]],
    ];
    for(const [u,v,size,boughs] of trees)add("イチジク",u,v,size,0,ficus(boughs));

    const fans=[
      [-259,33,1.11,17,-3,[[1,0,38,11],[-14,7,31,11],[11,-8,28,8]]],
      [-75,335,1.31,17,4,[[-12,3,32,13],[10,9,25,9],[12,-7,40,12]]],
      [126,426,1.56,20,1,[[-13,6,37,9],[12,-3,42,12],[9,12,28,10]]],
      [268,451,1.24,13,-4,[[5,-4,40,11],[-18,-5,28,10],[11,4,26,13]]],
      [400,417,1.38,21,3,[[-7,-6,32,11],[13,4,45,10],[-9,12,40,9]]],
      [639,440,1.5,15,-3,[[-14,0,34,13],[9,6,30,9],[4,-8,47,12]]],
      [817,353,.98,15,2,[[-10,7,21,11],[12,-5,34,10]]],
      [274,-221,.78,16,-3,[[-15,-4,32,11],[4,8,28,9],[7,-11,36,9]]],
      [360,-250,1.18,19,0,[[9,5,30,12],[-7,-10,41,14],[-12,6,27,9]]],
      [620,-249,1.27,19,6,[[15,-6,42,11],[-9,2,29,13],[10,10,33,10]]],
      [733,-256,.91,10,-3,[[-13,-5,26,12],[4,9,20,13],[13,-3,31,11]]],
      [408,-417,1.21,12,3,[[-11,-8,28,10],[3,11,31,13],[14,0,24,9]]],
      [556,-521,1.07,19,2,[[13,0,41,9],[0,-10,32,10],[-14,6,28,12]]],
      [752,-579,1.48,21,-4,[[4,6,44,13],[-13,-5,34,8],[-11,12,27,7]]],
      [919,-466,1.1,18,4,[[-2,9,37,10],[-13,1,26,12],[13,-6,30,10]]],
      [1128,-188,1.31,16,2,[[11,-1,39,13],[-16,3,28,9],[-5,-9,31,9]]]
    ];
    for(const [u,v,s,h,lean,arms] of fans)add("セクロピア",u,v,s,0,cecropia(h,lean,arms));
    const lowForest=[
      [-85,-79,.91,[[11,-3,6,13],[-5,-8,11,12],[-15,9,7,10]]],
      [-153,31,1.18,[[2,8,9,11],[12,-2,6,12],[-13,3,7,8]]],
      [-74,225,.86,[[-12,4,8,13],[6,9,11,12],[12,-5,9,9]]],
      [-11,244,.81,[[-9,-4,13,10],[12,-9,8,12],[4,7,8,10],[-13,12,7,9]]],
      [32,353,1.29,[[13,-6,8,12],[-2,7,13,14],[-12,-7,7,11]]],
      [84,467,1.45,[[10,6,14,11],[-12,8,14,10],[3,-9,7,12],[-16,-7,6,9]]],
      [156,552,1.63,[[1,7,16,12],[-12,-1,11,11],[10,-8,9,14]]],
      [224,575,1.27,[[-18,-5,9,10],[0,8,10,15],[13,-5,14,10]]],
      [275,485,1.6,[[-11,9,6,12],[2,5,12,13],[16,-3,7,10],[-7,-7,8,11]]],
      [351,542,1.74,[[0,13,11,10],[-15,1,8,12],[7,-8,15,12],[15,8,7,9]]],
      [419,476,1.25,[[4,3,10,13],[16,-4,6,10],[-12,7,6,12]]],
      [558,382,1.08,[[14,8,7,9],[-8,-9,15,12],[-13,7,6,11],[11,-8,7,12]]],
      [523,496,1.26,[[8,-9,12,13],[-10,5,12,10],[-11,-9,6,7],[15,4,7,12]]],
      [686,421,1.37,[[-14,8,7,12],[3,6,17,11],[14,-3,14,10]]],
      [828,512,1.2,[[-9,-1,8,9],[8,4,9,15]]],
      [156,-236,.94,[[16,4,7,10],[-3,0,11,11],[-13,-7,7,9]]],
      [307,-226,.84,[[11,-8,8,14],[-9,7,12,11],[-10,-6,8,9]]],
      [388,-243,1.04,[[2,6,9,13],[-15,-7,6,10],[17,-4,10,8]]],
      [514,-248,.78,[[11,7,9,10],[-1,-6,11,14],[-16,3,8,9]]],
      [581,-239,1.01,[[11,-2,8,14],[-12,-8,13,10],[-4,9,7,8]]],
      [722,-238,.98,[[-13,3,6,10],[9,7,7,12],[5,-8,9,11]]],
      [937,-249,1.15,[[-12,-3,8,9],[0,7,9,11],[15,0,12,9]]],
      [363,-408,1.05,[[11,9,9,12],[-5,-2,15,15],[-14,8,7,8]]],
      [504,-458,1.42,[[-11,5,13,12],[-8,-9,6,8],[10,0,9,13]]],
      [570,-447,1.22,[[5,12,11,10],[11,-4,7,13],[-9,0,7,10]]],
      [730,-449,1.23,[[-7,9,10,12],[10,-5,13,13],[-10,-8,7,8]]],
      [829,-487,1.13,[[16,6,9,9],[-8,1,6,14],[5,-11,13,10]]],
      [1076,-217,1.29,[[-14,-4,11,11],[3,8,9,13],[15,-5,7,8]]],
      [1090,-115,1.32,[[-7,7,13,12],[7,1,8,13],[15,-11,11,8]]],
      [1222,-44,1.51,[[14,-7,9,12],[6,6,11,13],[-13,0,7,12]]],
      [1322,71,1.19,[[16,4,8,9],[-5,-4,11,12],[-12,5,7,10]]]
    ];
    for(const [u,v,s,boughs] of lowForest)add("クルシアの茂み",u,v,s,0,clusia(boughs));
    // 低地のマホガニー。横枝の層がつながり、下の若木を覆う。
    add("谷の大樹",181,382,1.62,0,acajou([4,1,18],[
      [-12,4,34,16,11],[1,-11,37,14,10],[12,6,28,16,9],[-6,14,24,9,11]]));
    add("谷の段丘の木",54,564,1.8,0,acajou([-5,0,17],[
      [4,10,35,18,12],[-14,-4,40,15,12],[12,-7,29,14,12]]));
    add("落石の谷の木",337,439,1.66,0,acajou([2,0,23],[
      [12,-1,41,14,11],[-8,-12,30,14,11],[-10,10,36,16,12],[9,15,31,10,10]]));
    add("山すその大樹",489,474,1.76,0,acajou([-4,-2,20],[
      [-10,6,28,16,13],[13,6,33,14,10],[1,-9,40,20,13]]));
    add("ショワズールの森",1157,-151,1.58,0,acajou([-3,0,16],[
      [-13,-9,28,14,8],[-7,9,32,18,13],[12,-3,26,16,10]]));
    add("東屋の木陰",1305,-1,1.59,0,acajou([3,0,19],[
      [2,12,37,19,11],[12,-9,33,16,11],[-12,-6,27,13,14]]));

    const fronds=[
      [-121,19,.9,16,-2,[[18,3,6,-2],[12,12,4,-6],[-11,15,6,-3],[-21,-1,8,-7],[-9,-17,7,-6],[7,-14,9,2]]],
      [-57,292,1.35,23,5,[[21,1,7,-5],[-8,17,10,-7],[10,-14,5,-5],[-22,8,4,-9],[-17,-11,8,-1],[3,21,6,-5]]],
      [77,269,.95,13,-4,[[-14,11,6,1],[-17,-7,5,-2],[7,-17,4,-4],[17,2,7,-7],[9,15,8,-1]]],
      [213,239,.76,10,-2,[[17,1,4,-1],[-10,11,5,-3],[-16,-3,7,-3],[3,-15,7,-4],[9,8,5,0]]],
      [242,336,1.47,25,2,[[16,6,8,-5],[8,21,7,-8],[-13,13,3,-9],[-25,-1,10,-6],[-2,-21,7,-1],[12,-10,11,4]]],
      [408,347,1.2,19,3,[[-19,8,7,-9],[16,13,6,-2],[19,-10,8,2],[-19,-7,10,-1],[-3,17,7,-5],[0,-16,12,1]]],
      [598,357,1.49,28,-4,[[-15,8,10,-8],[21,5,7,-1],[5,24,11,-4],[5,-18,6,-8],[-12,-15,9,-1],[16,-11,8,3]]],
      [666,244,.88,12,3,[[-17,-5,6,-6],[2,16,7,-2],[9,-15,5,-1],[15,12,4,-5],[-12,7,6,-3]]],
      [184,-241,1.07,19,2,[[20,1,7,-3],[-16,3,9,-2],[6,16,7,-6],[-9,-15,6,-11],[11,-16,7,-3]]],
      [497,-245,1.23,22,-3,[[-22,4,7,-9],[2,-19,9,-10],[23,-2,9,-4],[6,18,5,-11],[-12,17,9,2],[16,9,7,-1]]],
      [865,-258,.99,17,2,[[-10,14,6,-1],[16,12,8,-4],[19,-4,4,-7],[-18,-1,6,-3],[1,-17,7,-8]]],
      [817,410,1.27,14,-2,[[18,5,8,-6],[-11,-10,7,-1],[2,-16,6,-5],[-20,3,4,-4],[2,20,8,-4]]]
    ];
    for(const [u,v,s,h,lean,leaves] of fronds)add("シダの群落",u,v,s,0,fougere(h,lean,leaves));
    const teeth=[
      [-64,249,1.2,[[-13,-5,6,5,15,-3],[0,0,10,8,22,-4],[11,3,6,6,10,1]]],
      [277,273,1.15,[[-14,1,6,6,16,-2],[-2,-5,8,8,23,1],[11,3,6,5,12,2],[0,6,6,5,8,-1]]],
      [466,249,1,[[-9,-4,11,5,13,-3],[6,3,7,8,9,-1],[15,-3,5,6,16,-2]]],
      [71,374,1.35,[[-6,2,9,8,24,-4],[12,-2,10,6,17,3],[-14,11,6,6,13,-1]]],
      [330,387,1.61,[[-13,-8,8,6,25,-2],[5,-2,10,8,34,-4],[14,4,6,6,13,1],[-8,9,7,6,12,0]]],
      [484,411,1.27,[[-14,1,7,7,8,-1],[-3,-5,6,6,18,3],[9,0,9,8,22,4],[0,7,9,5,11,2]]],
      [646,320,1.45,[[1,-5,10,8,25,3],[9,4,6,5,15,-1],[-10,6,8,8,12,-3]]],
      [278,-405,.95,[[-11,2,7,7,19,-4],[3,-5,12,6,12,-4],[15,5,6,6,8,-1]]],
      [448,-490,1.27,[[9,8,8,6,14,3],[-9,0,9,10,23,4],[6,-5,8,6,24,2]]],
      [605,-459,1.3,[[-9,3,8,7,16,-6],[4,-6,9,7,29,3],[9,6,7,7,19,-1]]],
      [877,-424,1.11,[[-14,-2,9,8,22,3],[4,2,8,8,28,1],[12,8,6,5,9,-2]]],
      [920,-252,1.2,[[-12,-6,6,5,10,3],[-3,0,7,8,17,1],[10,2,8,6,12,0]]]
    ];
    for(const [u,v,s,slabs] of teeth)add("石灰岩の露頭",u,v,s,0,karst(slabs),true);
  }

  const fort=citadelle();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:24,key:"hti",place:"ハイチ",
    name:"シタデル・ラフェリエールとショワズールの石畳",
    site:"ハイチ北県ミロ・国立歴史公園のボネ・ア・レヴェック山とショワズール",
    landmark:"シタデル・ラフェリエールの跳ね橋砲台と、船首のように突き出すコワダヴィ砲台",
    description:"ショワズールから馬の背に揺られて石畳の坂を登ると、山頂に船のへさきのような石壁が見えてくる。ハイチ独立後に築かれたシタデル・ラフェリエールだ。南の尾根からは、ラミエの小さな砦が山あいの道を見下ろす。",
    sources:[
      ["ISPAN会報28号｜コワダヴィ砲台の控え壁と円塔","https://static1.squarespace.com/static/53348503e4b09be6564e601a/t/567ac99f25981d64c1c4be71/1450887583715/bulletin%2BISPAN%2B28.pdf#page=6"],
      ["UNESCO保存調査｜跳ね橋砲台の北向きの外門","https://whc.unesco.org/document/116774#page=31"],
      ["ICOMOS緊急調査｜門の増設と折れた通路","https://groupedereflexionlabadiecitadellehenry.org/NS_Mission_report_Haiti_fr_fin%5B1%5D.pdf#page=16"],
      ["ICOMOS助言報告｜平面図と煉瓦の隅石","https://whc.unesco.org/document/141054#page=12"],
      ["ISPAN会報35号｜城内の段差と跳ね橋上のテラス","https://static1.squarespace.com/static/53348503e4b09be6564e601a/t/567ad60a841aba03ede574ed/1450890762518/ISPAN%2Bbulletin%2B%2335.pdf#page=2"],
      ["世界遺産の復旧事例集｜山頂を俯瞰した砲台の並び","https://whc.unesco.org/document/222814/%26attachment%3Dinline#page=312"],
      ["ユネスコ世界遺産センター｜北の砲台の防水屋根とラミエの失われた跳ね橋","https://whc.unesco.org/fr/soc/1641/"],
      ["カパイシャン市｜尾根に沿う城壁と砲弾の山","https://cap-haitien.ht/sites/citadelle/"],
      ["CECI 北部観光資源調査｜岩盤に載る要塞の規模","https://ceci-ressources.nyc3.cdn.digitaloceanspaces.com/uploads/Import/fr-haiti-rapport-inventaire-ressourcers-touristiques-1_2024-03-06-162753_mapd.pdf#page=44"],
      ["ISPAN会報11号｜公園の航空図と谷の方位","https://groupedereflexionlabadiecitadellehenry.org/BULLETIN%20DE%20L%27ISPAN%20No%2011.pdf#page=3"],
      ["ISPAN会報29号｜ラミエ第1堡塁と鞍部の道","https://static1.squarespace.com/static/53348503e4b09be6564e601a/t/567acd0969a91af2c88f7c0d/1450888457681/Ispan%2Bbulletin%2B%2329.pdf#page=2"],
      ["ハイチ経済財務省 UTE｜蛇行する山道と石灰岩の植生","https://www.ute.gouv.ht/doc/LCR_EMP_P144614.pdf#page=20"],
      ["Key Biodiversity Areas｜高地の木生シダと低地のダイオウヤシ","https://www.keybiodiversityareas.org/en/site/factsheet/19912"],
      ["国立歴史公園の生物調査｜鞍部と登山口の測点","https://www.academia.edu/128225302/LA_BIODIVERSIT%C3%89_LA_BIODIVERSIT%C3%89_FAUNISTIQUE_FAUNISTIQUE_DU_PARC_NATIONAL_HISTORIQUE_CITADELLE_SANS_SOUCI_RAMIERS_PNH_CSSR"],
      ["Historic Haïti｜ショワズールからの登りと南の尾根歩き","https://www.historic-haiti.com/decouvrir/patrimoine-et-culture/patrimoine/citadelle-henri/"],
      ["ハイチ観光省｜ショワズールの休憩所と植栽","https://webunwto.s3-eu-west-1.amazonaws.com/imported_images/44881/4_stephanie_villeaudroin_tourisme_patrimonial_et_culturel_haiti.pdf#page=4"],
      ["Travel On The Dollar｜乗馬の出発地点と石畳の坂","https://travelonthedollar.com/2021/06/10/things-to-do-and-see-in-cap-haitien-haiti/"],
      ["James Perryの現地記録｜尾根の眺めと積み上げた砲弾","https://squattersinparadise.com/2015/09/06/haiti-the-girl-next-door/"],
      ["米国森林局｜クルシアの気根と肉厚な葉、横に広い樹冠","https://www.srs.fs.usda.gov/pubs/gtr/gtr_so027.pdf#page=50"],
      ["IUCN GISD｜セクロピアの深く切れ込んだ大きな葉","https://www.iucngisd.org/gisd/species.php?sc=116"],
      ["Sean Traverseの踏査記録｜石壁に根づく草と登り馬","https://www.seantraverse.com/2023haiti/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),heading=art.camera.heading;
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      function add(label,u,v,size,turn,parts,surface=false){
        const name="hti-"+label+"-"+u+"-"+v;
        model(name,parts,heading+turn,surface);
        scene.place(name,u,v,size,heading+turn);
      }
      add("ラミエ第1堡塁",-124,118,1.44,0,redouteDesRamiers());
      add("砲架",-26,169,1.21,21,royalCannon());
      add("砲弾",18,173,1.22,-18,cannonballs());
      add("案内所",1115,160,1.66,90,accueil());
      add("乗馬客の休憩所",1240,65,1.38,90,abriDesCavaliers());
      add("登り馬",1004,273,1.42,18,chevalSelle());
      add("ダイオウヤシ",1169,50,1.53,5,palmiste());
      add("バナナ",1084,58,1.46,39,bananier());
      add("庭の花壇",1111,256,1.17,90,heliconia([[-24,0,10,2],[-16,4,8,-1],[-8,-3,8,2],[1,2,12,2],[9,-1,9,-1],[18,2,8,1],[26,-2,11,2]]));
      add("東屋の花壇",1241,165,1.03,90,heliconia([[-17,-5,8,3],[-10,4,7,-3],[0,-1,12,-3],[8,4,11,2],[19,-4,7,3]]));
      plantSlopes(add);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:72,height:64}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*size,y-volume.floor*size,canvas.width*size,canvas.height*size);
        }
      };
    }
  },gateY*fortScale+5));
})();
