"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const fortScale=2.01,threshold=25.5;
  const colors={
    coral:"#d5c4a6",chalk:"#e5d6b7",honey:"#c4b397",join:"#bba58d",
    salmon:"#c7967a",clay:"#bd8b70",rose:"#cd9e82",brick:"#a86e58",rim:"#955d4c",
    ashlar:"#b4a99b",grit:"#a5998e",curb:"#d9cbb0",flags:"#968f88",rain:"#827c79",
    lime:"#c4b69c",patio:"#a69582",loam:"#856c53",mulch:"#966e4c",
    grass:"#69844b",sage:"#7d9656",shadow:"#526f46",soil:"#806e50"
  };
  // 南の聖堂前、四つの植樹帯、北のエル・コンデ通り。路地は東西で幅が異なる。
  const merino=-411,isabel=566,conde=928;
  const beds=[
    [245,-291,108,58,32],[728,-291,112,58,43],
    [260,389,128,93,55],[725,385,112,95,43]
  ];
  const mod=(n,m)=>n-Math.floor(n/m)*m;
  function speck(a,b){
    const h=Math.imul(a,73856093)^Math.imul(b,19349663);
    return (Math.imul(h^(h>>>16),1597334677)>>>0)%17;
  }
  function sample(u,v){
    const west=Math.abs(v-merino),east=Math.abs(v-isabel);
    const d=Math.abs(u-conde);
    let z=0,material;
    if(u>=112&&u<=855&&v>=-355&&v<=506){
      // 細長い舗石をずらして積み、中央横断路と各街路を白い石で縁取る。
      const a=Math.abs(u-493),b=Math.abs(v);
      const outside=Math.min(u-112,855-u,v+355,506-v);
      const edge=Math.min(outside,Math.abs(a-65),Math.abs(b-75));
      const corner=Math.max(Math.abs(v+254),a);
      if(corner<=67) {
        material=corner<43?"ashlar":corner<51?"rim":corner<60?"chalk":"brick";
      } else if(outside<8)material="rim";
      else if(outside<21||edge<5)material="chalk";
      else if(outside<29||edge<10)material="brick";
      else if(a<65||b<75){
        const eastWest=a<65;
        const t=eastWest?v:u,s=eastWest?u:v;
        const row=Math.floor(s/21),col=Math.floor((t+row*18)/38);
        const tone=speck(row,col);
        material=mod(s,21)<2.2||mod(t+row*18,38)<2.5?"join":
          tone<3?"honey":tone>13?"chalk":"coral";
      } else {
        const row=Math.floor((u+v)/16),col=Math.floor((u-v+row*14)/29);
        const tone=speck(row,col);
        material=tone<=3?"clay":tone>12?"rose":"salmon";
        // 四つの区画の角は斜めに切り、ベンチの周囲に明るい縁を回す。
        const turn=Math.min(a-65,b-75);
        if(turn>8&&Math.abs(a-65+b-75-93)<7)material="chalk";
      }
      if(v< -192||v>262){
        for(const [x,y,w,h,bevel] of beds){
          const i=Math.abs(u-x)-w,j=Math.abs(v-y)-h;
          const cut=Math.max(i,j,(i+j+bevel)*.707);
          if(cut>15)continue;
          if(cut>6)material="brick";
          else if(cut>0)material="coral";
          else if(cut> -9){material="curb";z=3.5;}
          else {
            const mottled=speck(Math.floor(u/13),Math.floor(v/13));
            const du=u-x,dv=v-y;
            material=du*du+dv*dv<990?(mottled<8?"mulch":"loam"):
              mottled<4?"shadow":mottled>10?"sage":"grass";
            z=3.5;
          }
          break;
        }
      }
    } else if(d<73){
      const line=Math.abs(d-50);
      const row=Math.floor(u/15),slab=mod(v+row*13,29);
      material=d>66?"curb":line<4?"rain":line<10?"chalk":
        slab<3?"grit":speck(row,Math.floor((v+row*13)/29))>11?"coral":"ashlar";
    } else if(west<=58||east<=60){
      const t=Math.min(west,east),row=Math.floor(v/14);
      material=t>46?"curb":t>39?"rain":t>33?"grit":
        speck(Math.floor((u+row*12)/26),row)<6?"grit":"flags";
    } else if(u<112&&v> -355&&v<506){
      const walk=u< -32&&u> -253&&v> -265&&v<351;
      const row=Math.floor(u/19),r=speck(row,Math.floor((v+row*16)/38));
      material=r<4?"join":r>11?"coral":"lime";
      if(Math.abs(u-86)<7||Math.abs(v+107)<5)material="chalk";
      if(walk){
        const border=Math.min(u+253,-32-u,v+265,351-v);
        const path=Math.min(Math.abs(u+81),Math.abs(v-222),Math.abs(v-6));
        material=border<9||Math.abs(path-15)<4?"curb":
          path<16||border<30?(r<7?"brick":"clay"):r<4?"shadow":r>12?"sage":"grass";
      }
    } else {
      const joint=mod(v,24)<3||mod(u,28)<3;
      material=joint?"patio":speck(Math.floor(u/28),Math.floor(v/24))>9?"honey":"ashlar";
      // 両側の街区は通りに接する部分の石敷きから、奥の庭と煉瓦の廊下へ変わる。
      if(v>744&&u>237&&u<821){
        const w=Math.min(v-744,Math.abs(u-414),Math.abs(u-614),Math.abs(v-915));
        const r=speck(Math.floor(u/14),Math.floor(v/13));
        if(w<8)material="chalk";
        else if(w<28||Math.abs(v-817)<19)material=r<9?"brick":"clay";
        else material=r<3?"shadow":r<9?"grass":"sage";
      }
      if(v< -597&&u>284&&u<850){
        const row=Math.floor(u/15),r=speck(row,Math.floor((v+row*9)/31));
        material=Math.abs(v+687)<16||Math.abs(u-507)<20?"coral":r<4?"clay":r>12?"brick":"salmon";
        if(u>548&&u<763&&v< -716)material=r<8?"sage":"grass";
      }
    }
    return {material,z};
  }
  const terrain={
    base:"land",color:colors.coral,floorColor:colors.coral,colors,features:[],sample,
    walkableMaterials:new Set(["coral","chalk","honey","join","salmon","clay","rose","brick",
      "rim","ashlar","grit","curb","flags","rain","lime","patio"]),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,411,12,[.69,.81,.91,1,1.09,1.17,1.28]);
    }
  };

  // 柱廊のアーチは背面の建具との間に通路を残してくり抜く。
  function arch(parts,x,y,from,spring,radius,halfDepth,rise=radius){
    parts.push(box(x,y,(spring+from)/2,radius,halfDepth,(spring-from)/2,"void"),
      oval(x,y,spring,radius,halfDepth*3,rise,"void"));
  }

  // 北から見て左が東。東端の後陣は隅を落とした五面にし、稜に控壁を添える。
  const cathedral=[
    box(3,-6,10,23,14,10,"tan"),
    box(2,-6,20,24,14,1,"tea"),
    box(2,-6,21,24,14,1,"iv"),
    box(2,-6,22,23,13,1,"tan"),
    box(-21,-6,11,4,10,11,"tan"),
    box(-27,-6,11,2,9,11,"tan"),
    box(-30,-6,11,1,7,11,"tan"),
    box(-32,-6,11,1,5,11,"tan"),
    box(-24,-6,22,5,10,1,"iv"),
    box(-29,-6,22,2,8,1,"iv"),
    box(-32,-6,22,1,5,1,"iv"),
    box(-24,-6,23,4,8,1,"tan"),
    box(-29,-6,23,1,6,1,"tan"),
    box(-31,-6,23,1,4,1,"tan")
  ];
  for(const [x,y] of [[-23,-16],[-29,-14],[-33,-11],[-33,-1],[-29,2],[-23,4]]){
    cathedral.push(box(x,y,6,2,1.6,6,"tea"),box(x,y,14,1.3,1.3,6,"tan"),
      box(x,y,12,1.9,1.7,.7,"iv"),box(x,y,19,1.4,1.4,1,"iv"));
  }
  for(const [x,y] of [[-33,-6],[-31,-13],[-31,1]]){
    cathedral.push(box(x,y,15,1.1,1.5,3.5,"umber"),oval(x,y,19,1.2,1.6,1.5,"deep"),
      box(x-1,y,14.6,.6,.5,3.6,"gold"));
  }
  // 身廊の低い稜と側廊。南の礼拝堂には高さの異なる円蓋が載る。
  for(const x of [-17,-8,1,10,19]){
    cathedral.push(oval(x,-6,22,5.3,6,2.7,"iv"),box(x+4,-6,23,.6,12,.8,"tan"),
      box(x,-22,7,4,3,7,"tan"),box(x,-22,14,4,4,1,"iv"),
      box(x,-25,9,1,.7,3,"umber"));
  }
  cathedral.push(taper(-17,-21,15,2,4.6,4.6,1,"clay"),oval(-17,-21,17,4.6,4.5,3.7,"tan"),
    oval(-9,-21,15,4.4,4.7,3.8,"iv"),taper(9,-22,15,5,4.8,1.6,.84,"clay"),
    box(25,-7,13,2,14,13,"tan"),box(26,-7,25,2,15,1,"iv"));
  for(let i=0;i<7;i++)cathedral.push(box(26,-7,26+i,2,9-1.35*i,.5,"tan"));
  cathedral.push(oval(28,-7,28,1,2.1,2.1,"deep"),rod(27,-7,31,27,-7,36,.8,"bronze"),
    rod(27,-9,34,27,-5,34,.7,"bronze"));

  // 聖堂参事会室の一階。中央の半円アーチ越しに一段奥の扉が見える。
  cathedral.push(box(0,10,12,23,2,12,"tea"),box(0,13,7,20,1,7,"wood"),
    box(0,18,13,23,2,13,"tan"),box(0,21,13,8,2,13,"tan"),
    box(0,14,20,22,5,6,"tan"),box(0,19,14,24,2,.7,"tea"),
    box(0,21,15,8,2,.9,"iv"));
  for(const [x,r] of [[-19,3],[-11.8,2.9],[12,3],[19.3,2.8]]){
    arch(cathedral,x,18,-1,7,r,3.3);
    cathedral.push(box(x,20,20,2.4,1.1,3.5,"iv"),box(x,21,20,1.5,.6,2.5,"umber"),
      box(x,21,17,2.4,.7,.5,"tan"));
  }
  arch(cathedral,0,19,-1,7,6,5,6);
  cathedral.push(box(0,21,3.5,6,1,3.5,"ink"),oval(0,21,7,6,1.4,6,"ink"),
    rod(-5,22,7,0,22,12,.65,"wood"),rod(0,22,12,5,22,7,.65,"wood"),
    rod(-5,22,0,-5,22,7,.8,"umber"),rod(5,22,0,5,22,7,.8,"umber"));
  for(const x of [-19,-12,12,19])cathedral.push(box(x,18,3.5,2.5,1,3.5,"umber"),
    oval(x,18,7,2.5,1.2,3,"umber"));
  for(const x of [-7,7]){
    cathedral.push(box(x,22,3,1.2,1,3.1,"tea"),box(x,22,6,1.5,1,1,"iv"),
      box(x,23.5,.5,1.5,1.5,.5,"sandstoneGray"),box(x,23,1,1.4,.8,.6,"tan"));
  }
  for(let i=0;i<10;i++){
    const a=Math.PI*i/10,b=a+Math.PI/10;
    cathedral.push(rod(6.25*Math.cos(a),23,7+6.25*Math.sin(a),6.25*Math.cos(b),23,7+6.25*Math.sin(b),.7,i%3?"iv":"tan"));
  }
  for(const x of [-3,3]){
    arch(cathedral,x,21,17,21,2,3,1.6);
    cathedral.push(box(x,21,20,2,.7,2.6,"ink"),box(x,23,17,2.3,.7,.7,"iv"));
  }
  cathedral.push(box(0,17,26,24,4,1,"iv"),box(0,21,26,8,2,1,"iv"),
    box(0,21,25,23,.6,.5,"tea"),box(0,23,25,8,.6,.5,"tea"),
    box(0,17,27,23,3,.7,"tan"));
  for(const x of [-22,-16,-9,-6,0,6,9,16,22]){
    const y=Math.abs(x)<=6?22:20;
    cathedral.push(box(x,y,28,1,1,1,"tan"),taper(x,y,29,2,1.5,.1,1,"iv"));
  }
  for(let i=0;i<13;i++){
    const h=13-i;
    cathedral.push(box(-23-i,12,h/2,.6,6,h/2,"tan"),box(-23-i,12,h,.7,6,.8,"iv"));
  }
  arch(cathedral,-26,14,0,5,1.7,5.2,2);
  arch(cathedral,-30,14,0,2.5,1.3,5.2,1.5);
  // 西端の未完の塔と、上に残る煉瓦の鐘壁。
  cathedral.push(box(28,6,12,5.5,9,12,"tan"),box(28,6,22,6,10,1,"tea"),
    box(28,6,24,6.5,10,1,"iv"),box(28,6,26,5,9,1,"clay"),
    box(29,6,31,2,9,5,"redTile"),box(29,6,36,2.4,9,1,"clay"));
  for(const y of [2,10]){
    cathedral.push(box(29,y,30,3,2.4,3,"void"),oval(29,y,33,7,2.6,2.1,"void"),
      rod(29,y,33,29,y,31,.7,"bronze"),taper(29,y,29,2,1.8,.8,1,"gold"),
      box(29,y,37,2,2,1,"redTile"),oval(29,y,38,2,2.8,1.5,"clay"));
  }
  cathedral.push(box(29,6,38,2,1,2,"redTile"),rod(29,6,40,29,6,43,.75,"bronze"),
    rod(29,4,42,29,8,42,.75,"bronze"));

  // 首都特別区の旧市庁舎。メリーニョ通りに沿う棟から北東角で折れる。
  const cabildo=[
    box(0,-5,12,32,15,12,"iv"),box(-4,14,12,28,6,12,"iv"),
    box(27,0,12,5.5,20,12,"iv",3),
    box(-4,20,13,28,1,1,"tan"),box(32,-1,13,1,17,1,"tan"),
    box(0,-3,24,33,18,1.2,"ash"),box(-5,17,25,28,4,1,"iv"),
    box(32,-3,25,1,20,1,"iv"),box(-32,-3,25,1,20,1,"iv"),
    box(-1,-21,25,32,1,1,"iv"),box(-1,0,25,27,11,1,"sandstoneGray")
  ];
  for(const x of [-27,-16,-5,6,17]){
    arch(cabildo,x,17,-1,7,3.9,5,4);
    arch(cabildo,x,18,15,20,3.2,4,2.9);
    cabildo.push(box(x,17,4,3.4,1,4,"umber"),oval(x,17,7,3.5,1.1,3.6,"umber"),
      box(x,18,19,3.1,.7,3.8,"deepTeal"),
      box(x,21,16,4,.8,.6,"bronze"),box(x,21,14,4,.9,.6,"iv"),
      box(x+4.6,20,9,1.1,1,1,"ash"),box(x+4.6,20,18,.9,1,4,"iv"));
  }
  for(const y of [-14,-4,6]){
    cabildo.push(box(31,y,3.5,4,3.7,4,"void"),oval(31,y,7,9,3.7,3.8,"void"),
      box(27,y,5,1,3.4,5,"umber"),box(33,y,18,1,3.2,3.4,"deepTeal"),
      oval(33,y,21,1,3,2.5,"deepTeal"),box(33,y,16,1,3.5,.8,"bronze"));
  }
  cabildo.push(taper(23,12,23,3,11,10,1,"iv"),taper(23,12,25,14,10.4,10,1,"iv"),
    box(23,12,39,9,9,.95,"tan",1),box(23,12,40,9.4,9.4,.7,"iv",1),
    taper(23,12,40,2,9.7,8,.98,"slate"),
    taper(23,12,42,7,7.5,7.5,1,"iv"),taper(23,12,49,1,8.2,7.6,1,"iv"),
    oval(23,12,50,7.5,7.5,5.6,"patina"),taper(23,12,55,1,3,2.4,1,"slate"),
    taper(23,12,56,2,1.7,1.7,1,"iv"),oval(23,12,58,2,2,.8,"gold"));
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
    cabildo.push(oval(23+7*x,12+7*y,45.2,1.6,1.6,3.2,"deep"),
      rod(23+7*x,12+7*y,51,23+2*x,12+2*y,55,.65,"slate"));
  }
  // 二つの通りの交点へ向けて、丸い隅塔の斜めの面に時計盤をはめる。
  for(let z=-6;z<=6;z++){
    const rim=Math.sqrt(38-z*z)*Math.SQRT1_2;
    cabildo.push(rod(29.8-rim,18.8+rim,32+z,29.8+rim,18.8-rim,32+z,1.2,"ink"));
    if(Math.abs(z)>5)continue;
    const face=Math.sqrt(25.5-z*z)*Math.SQRT1_2;
    cabildo.push(rod(30.7-face,19.7+face,32+z,30.7+face,19.7-face,32+z,1.1,"iv"));
  }
  cabildo.push(rod(31.5,20.5,32,29.4,22.6,34,1.05,"ink"),
    rod(31.5,20.5,32,33,19,36,1.05,"ink"),oval(32,21,32,1,1,1,"bronze"));
  const municipalCourt=[
    box(0,12,12,32,8,12,"iv"),box(-24,-7,12,8,13,12,"iv"),
    box(0,-17,10,16,3,10,"tan"),box(0,12,24,32,8,1,"ash"),
    box(-24,-7,24,8,13,1,"ash"),box(-4,20,25,28,1,1,"iv"),
    box(-31,-1,25,1,19,1,"iv"),box(0,19,13,32,2,1,"tan"),
    box(25,14,16,7,6,9,"iv"),box(-7,-5,0,9,8,.9,"tan")
  ];
  for(const x of [-27,-16,-5,6,17,27]){
    arch(municipalCourt,x,18,-1,7,3.6,4,4);
    municipalCourt.push(box(x,17,4,3,1,4,"wood"),oval(x,17,7,3,1.1,3,"wood"),
      box(x,20,18,2.5,1,3,"patina"),oval(x,20,21,2.5,1,1.95,"patina"),
      box(x,21,16,3,1,1,"clay"),oval(x,22,17,3.4,1,1,"moss"));
  }
  municipalCourt.push(box(-25,22,18,1,1,1,"berry"),box(8,22,18,1,1,1,"pink"),
    box(-7,-5,1,6,4,.7,"ash"),oval(-7,-5,3,5,3,2,"moss"));
  // ホテル・コンデ・デ・ペニャルバ。街角の円弧が上階のバルコニーへ続く。
  const rosello=[
    box(0,0,22,29,17,22,"iv",3),box(-18,8,22,12,10,22,"apr",4),
    box(2,0,43,30,18,1,"iv"),box(4,-2,44,24,13,.8,"tan"),
    box(8,-1,45,10,7,1,"ash"),box(-20,6,43,7,9,3,"iv",2)
  ];
  for(const x of [-21,-7,8,22]){
    arch(rosello,x,15,0,6,5,5,6);
    rosello.push(box(x,-17,6,4,1,6,"deepTeal"),box(x,-18,10,4,1,.7,"tea"));
  }
  for(const z of [16,26,36]){
    rosello.push(box(0,-17,z-2,28,2,1,"iv"),box(0,17,z-2,28,2,1,"iv"),
      box(30,1,z-2,1.5,17,1,"iv"),taper(-20,10,z-3,2,14.5,14.5,1,"iv"),
      taper(-20,10,z+1,1,14.5,14.5,1,"bronze"),taper(-20,10,z,3,13.2,13.2,1,"apr"),
      box(27,-13,z,4,6,4,"apr",2),
      box(30,-3,z+1,1,3,3.4,"deepTeal"),box(30,9,z+1,1,3,3.4,"deepTeal"),
      box(30,4,z-2,3.4,12,1,"iv"),box(33,4,z+1,.7,12,.7,"charcoal"));
    for(const x of [-22,-12,1,13,23]){
      rosello.push(box(x,-17,z+2,2.4,1,3.1,"deepTeal"),box(x,17,z+2,2.4,1,3.1,"deepTeal"),
        box(x,-19,z-1,3.6,1,.8,"tea"),oval(x,-19,z,3.2,1.3,1.2,"moss"));
    }
  }
  rosello.push(oval(14,-20,26,2,1,1.4,"berry"),oval(0,-20,36,1.4,1,1,"pink"),
    oval(-12,-20,16,1.7,1,1,"berry"),box(0,-18,41,29,1,1,"apr"));
  // エル・コンデ15番地のシボネイ。横長の窓と片側に寄った張り出し。
  const siboney=[
    box(0,0,25,31,15,25,"ash"),box(-21,-3,27,6,16,27,"iv"),
    box(0,16,6,29,1,6,"deepTeal"),box(0,18,12,32,3,1,"iv"),
    box(-4,17,6,4,1,6,"umber"),box(0,-16,5,6,1,5,"wood"),box(0,-17,11,8,2,1,"iv"),
    box(5,0,50,26,15,1,"iv"),box(7,0,51,21,12,.7,"sandstoneGray"),
    box(-18,0,54,9,10,.7,"ash")
  ];
  for(const z of [17,25,33,41]){
    siboney.push(box(7,-15,z,22,1,2.2,"slate"),box(7,15,z,22,1,2.2,"slate"),
      box(31,0,z,1,12,2.2,"steel"),box(-21,-19,z,3,1,2.5,"steel"));
    for(const x of [-14,-4,10,20])siboney.push(box(x,-16,z,.8,1,2.5,"iv"),box(x,16,z,.8,1,2.5,"iv"));
  }
  siboney.push(box(13,19,15,18,4,1,"iv"),box(13,22,17,18,1,1.2,"tea"),
    box(13,20,21,18,4,.9,"iv"),box(31,7,8,1,5,6,"deepTeal"),
    box(31,1,12,2,15,1,"tan"),box(31,-15,5,1,5,5,"deepTeal"));
  const merceria=[
    box(0,0,14,29,16,14,"sun"),box(0,0,27,30,17,1,"iv"),
    box(0,-1,28,27,14,1,"tan"),box(6,0,30,12,7,2,"iv"),
    box(0,-16,14,30,1,1,"iv"),box(0,19,7,15,3,7,"wood"),
    box(0,22,6,11,1,6,"deepTeal"),box(0,21,13,18,7,1,"sea"),
    box(0,28,12,18,1,1,"deepTeal"),box(0,-17,5,4,1,5,"wood"),
    box(-10,-16,8,3,1,3,"deepTeal"),box(9,-16,8,3,1,3,"deepTeal"),
    box(4,-17,12,18,3,1,"iv")
  ];
  for(const x of [-21,-9,6,21]){
    merceria.push(box(x,-16,21,3.8,1,4.6,"iv"),box(x,-17,21,2.6,1,3.6,"deepTeal"),
      box(x,-19,17,5,2,1,"iv"),box(x,-21,19,5,.8,.8,"bronze"),
      box(x,16,8,4,1.2,8,"umber"),box(x,16,21,3,1,4,"deepTeal"));
  }
  merceria.push(box(29,0,7,1,4,7,"wood"),box(29,0,21,1,3,4,"deepTeal"),
    rod(22,-18,0,18,-18,17,1,"patina"),oval(22,-19,17,6,3,4,"moss"),
    oval(18,-21,17,5,2,2,"berry"),oval(24,-19,20,2,2,2,"pink"));
  const azotea=[
    box(0,0,10,34,18,10,"sea"),box(10,-4,19,22,14,4,"foam"),
    box(-21,2,20,12,16,1,"iv"),box(9,-4,23,23,15,1,"iv"),
    box(8,-4,24,20,12,.5,"tan"),box(9,-6,25,11,5,1,"clay"),
    box(-15,18,8,8,1,8,"patina"),box(-15,19,10,2,1,6,"foam"),
    box(-15,-18,6,4,1,6,"wood"),box(-15,-20,12,6,2,1,"tan"),
    box(30,3,14,4,15,1,"iv"),box(34,5,9,1,4,5,"ink")
  ];
  for(const x of [0,10,21])azotea.push(box(x,-18,10,3,1,5,"foam"),box(x,-19,10,2,.7,4,"deepTeal"));

  // イサベル・ラ・カトリカ通り側の二層のロッジアと、中庭越しに見える東向きの廊下。
  const borgella=[
    box(0,12,14,33,11,14,"tan"),box(0,3,15,33,2,15,"iv"),
    box(0,-9,1,31,12,1,"clay"),box(-28,-9,14,5,13,14,"tan"),
    box(28,-9,14,5,13,14,"tan"),box(0,21,13,34,2,1,"iv"),
    box(0,12,28,34,12,1,"iv"),box(0,12,29,31,9,.7,"sandstoneGray"),
    box(-28,-10,28,6,12,1,"iv"),box(28,-10,28,6,12,1,"iv"),
    box(-28,-10,29,4,11,1,"clay"),box(28,-10,29,4,11,1,"clay")
  ];
  for(const x of [-28,-17,-6,6,17,28]){
    arch(borgella,x,21,-1,7,4,4,4);
    arch(borgella,x,21,15,22,4,4,4);
    borgella.push(box(x,16,6,3,.8,6,"umber"),box(x,16,20,3,.8,6,"deep"),
      box(x,23,16,4,.7,.7,"bronze"),box(x,24,14,5,1,1,"iv"));
  }
  for(const x of [-17,-6,6,17]){
    arch(borgella,x,2,1,8,4,3,4);
    arch(borgella,x,2,15,22,4,3,4);
    borgella.push(box(x,3,6,4,1,5,"wood"),oval(x,3,8,4,1,4,"wood"),
      box(x,3,20,3,1,5,"deepTeal"),
      box(x,0,15,5,1,.7,"iv"),box(x,0,17,4,.7,.7,"bronze"));
  }
  for(const x of [-28,28]){
    borgella.push(box(x,-22,6,2,1,6,"umber"),box(x,-22,21,2,1,4,"deepTeal"),
      box(x,-23,16,4,.7,1,"iv"),box(x,-23,25,4,.7,.8,"iv"));
  }
  for(const y of [-16,-4,10])borgella.push(box(-33,y,21,1,2.6,4,"deepTeal"),
    box(-33,y,8,1,2.6,4,"wood"),box(-34,y,16,1,4,1,"iv"));
  borgella.push(taper(-9,-9,2,4,2.8,4.5,1,"tea"),oval(-9,-9,8,6,4,4,"moss"),
    oval(-11,-8,10,3,3,2,"lime"),rod(12,-11,2,14,-11,16,1.4,"wood"),
    oval(15,-11,16,7,5,5,"moss"),oval(17,-9,18,4,4,2,"lime"));
  // 大聖堂博物館。独立した三角破風の軒から奥の棟まで瓦を回す。
  const museo=[
    box(0,0,13,29,19,13,"iv"),box(0,0,26,30,20,1,"tan"),
    box(0,20,7,6,1,7,"tan"),box(0,21,6,4,1,6,"umber"),box(0,21,20,3,1,4,"deepTeal"),
    box(0,19,13,30,1,1,"tan"),box(0,-19,13,30,1,1,"tan"),
    box(0,-19,6,5,1,6,"deepTeal"),box(0,-19,20,5,1,4,"deepTeal")
  ];
  for(let i=0;i<9;i++){
    const w=29-i*3.3;
    museo.push(box(0,0,27+i,w,19,.65,"tan"),
      box(-w,0,27+i,1.85,20,.8,"redTile"),box(w,0,27+i,1.85,20,.8,"clay"));
  }
  museo.push(oval(0,19,30,2.2,1.2,2.2,"stoneShade"),box(0,0,36,2,20,1,"clay"));
  for(const x of [-22,-11,11,22])museo.push(box(x,19,9,3,1,5,"wood"),
    box(x,19,20,3,1,4,"umber"),box(x,-19,19,2,1,4,"wood"),box(x,-19,8,2,1,3,"wood"));
  for(const y of [-12,0,12])museo.push(box(-29,y,9,1,3,4,"umber"),
    box(-29,y,19,1,3,4,"deepTeal"),box(-30,y,14,1,4,.8,"tan"));

  // 台座の両側から船首が突き出る群像。伸ばした腕は広場の北西角を指す。
  const monument=[
    box(0,0,1,19,19,1,"sandstoneGray"),box(0,0,3,17,17,1,"ash"),
    box(0,0,5,14,14,1,"slate"),box(0,0,7,13,13,1,"sandstoneGray"),
    box(0,0,10,11,11,2,"stoneShade"),box(0,0,13,10,10,1.5,"bronze"),
    box(0,0,21,8,8,7,"sandstoneGray"),box(0,0,29,9,9,1,"stoneShade"),
    box(0,0,31,10,10,1,"sandstoneGray"),box(0,0,33,8,8,1,"patina"),
    box(0,8,19,5,1,4,"bronze"),box(0,9,19,3,.7,2,"gold"),
    rod(-6,-3,14,-16,-4,18,2,"bronze"),rod(-8,-4,18,-17,-4,19,1.5,"patina"),
    rod(7,-2,14,16,-4,17,2.5,"bronze"),rod(9,-2,18,17,-4,18,1.2,"patina"),
    rod(-10,10,8,-13,6,12,1.4,"bronze"),oval(-11,4,14,3,3,5,"patina"),
    oval(-11,3,20,2,2,2,"bronze"),rod(-11,4,16,-8,8,22,1.2,"patina"),
    rod(-4,2,34,-2,1,42,2,"bronze"),rod(4,-2,34,2,0,42,1.8,"patina"),
    taper(-1,-1,39,10,6,4,.75,"bronze"),oval(0,0,48,5,3.6,4,"patina"),
    rod(-4,1,49,-5,3,44,1.5,"bronze"),rod(-5,3,44,-2,4,45,1.4,"patina"),
    rod(3,1,49,8,6,51,1.9,"patina"),rod(8,6,51,14,11,53,1.4,"patina"),
    rod(14,11,53,18,14,54,.9,"bronze"),oval(0,0,54,3,3,3.5,"bronze"),
    oval(0,0,57,4.1,3.4,1.6,"patina"),rod(-3,-1,48,-5,-5,39,2.1,"patina")
  ];

  // 四本のインドボダイジュ。南西は枝が街路側へ、北西は根元から二又に広がる。
  const merinoFig=[
    rod(-16,-4,1,0,1,5,2.2,"wood"),rod(0,0,4,9,11,1,2.7,"umber"),
    taper(0,0,0,13,7,3,.9,"wood"),rod(0,0,10,1,-2,25,3.5,"umber"),
    rod(1,0,16,-14,3,23,2.5,"wood"),rod(-14,3,23,-24,8,29,1.6,"wood"),
    rod(1,0,21,14,-3,24,2.1,"wood"),rod(14,-3,24,21,-6,32,1.5,"umber"),
    rod(1,0,23,-2,12,32,2.5,"wood"),rod(0,0,21,-6,-12,34,2,"wood"),
    oval(-22,5,29,13,11,6,"patina"),oval(-15,8,34,15,12,7,"moss"),
    oval(-4,16,32,11,9,7,"moss"),oval(5,9,36,15,13,8,"moss"),
    oval(19,-1,31,14,13,8,"moss"),oval(22,-3,37,10,10,5,"lime"),
    oval(-9,-9,33,18,15,10,"moss"),oval(-10,-12,40,13,11,6,"lime"),
    oval(2,0,41,14,13,7,"moss"),oval(-21,6,38,9,8,4,"lime")
  ];
  const condeFig=[
    taper(0,1,0,9,7,4,1.1,"wood"),rod(3,0,5,14,-6,1,2,"wood"),
    rod(-1,2,3,-12,10,1,2,"umber"),rod(0,0,5,-6,-2,24,4.1,"wood"),
    rod(-6,-2,21,-19,-12,35,2.4,"wood"),rod(-5,0,20,-22,8,29,2.5,"wood"),
    rod(2,0,6,7,6,24,3.4,"umber"),rod(7,6,22,23,10,31,2,"wood"),
    rod(7,4,21,16,-10,35,2.3,"wood"),rod(-5,0,19,1,0,40,2.4,"wood"),
    oval(-22,9,30,12,11,6,"patina"),oval(-19,5,34,16,12,6,"moss"),
    oval(-15,-12,37,13,15,9,"moss"),oval(-18,-11,41,10,10,5,"lime"),
    oval(5,13,34,19,14,8,"moss"),oval(23,8,34,11,9,6,"moss"),
    oval(18,-7,37,15,13,9,"moss"),oval(22,-5,42,10,8,6,"lime"),
    oval(-1,-1,44,17,16,9,"moss"),oval(-6,0,50,10,9,5,"lime"),
    oval(-10,16,38,8,6,5,"lime")
  ];
  const isabelFig=[
    rod(-10,-11,1,1,0,4,2.5,"umber"),rod(12,2,1,2,1,6,3,"wood"),
    rod(-2,9,1,-2,2,7,2.4,"wood"),taper(0,0,0,10,7,4,1,"wood"),
    rod(0,0,7,-4,2,20,4,"wood"),rod(-4,2,20,-12,-6,34,2.7,"wood"),
    rod(-4,2,18,-24,3,27,2.3,"umber"),rod(-2,0,15,17,-4,22,2.7,"wood"),
    rod(17,-4,22,24,-12,26,1.7,"wood"),rod(12,-3,20,18,11,29,2,"wood"),
    rod(-3,1,15,-1,16,28,2,"wood"),rod(-5,1,22,6,-2,36,2.6,"wood"),
    oval(19,-11,25,15,12,7,"patina"),oval(19,8,29,14,14,7,"moss"),
    oval(24,0,32,10,10,5,"lime"),oval(4,16,32,16,11,9,"moss"),
    oval(-20,6,29,15,14,8,"moss"),oval(-19,9,34,10,9,5,"lime"),
    oval(-15,-9,36,17,12,9,"moss"),oval(-9,-10,40,10,8,6,"lime"),
    oval(1,1,37,17,16,11,"moss"),oval(7,4,43,11,10,6,"lime"),
    oval(9,-14,33,12,12,7,"moss")
  ];
  const atCafe=[
    rod(-15,4,1,0,0,5,2.5,"wood"),rod(2,1,4,12,-7,1,2.1,"umber"),
    taper(0,0,0,15,6,3,.85,"wood"),rod(0,0,12,4,1,26,3.1,"wood"),
    rod(2,1,18,-9,7,28,2.7,"wood"),rod(-9,7,28,-22,9,33,2,"umber"),
    rod(3,0,24,17,-9,33,2.2,"wood"),rod(10,-5,28,23,4,31,1.5,"wood"),
    rod(3,1,24,-4,-12,37,2,"wood"),rod(4,0,25,9,14,31,1.7,"wood"),
    oval(-22,5,32,13,13,7,"patina"),oval(-19,11,37,13,11,6,"moss"),
    oval(-10,-3,36,18,13,8,"moss"),oval(-5,-13,38,15,12,8,"moss"),
    oval(-10,-14,43,10,8,5,"lime"),oval(11,-6,40,15,14,9,"moss"),
    oval(23,2,32,12,10,7,"moss"),oval(23,4,36,10,8,4,"lime"),
    oval(8,14,33,14,9,8,"moss"),oval(-2,6,42,14,14,8,"moss"),
    oval(2,3,47,9,9,4,"lime")
  ];

  const bench=[
    box(0,0,5,15,4,1,"tea"),box(0,-4,9,15,1,1,"wood"),box(0,-4,12,15,1,1,"tea")
  ];
  for(const x of [-12,12])bench.push(rod(x,-4,1,x,-4,13,1,"bronze"),
    rod(x,3,1,x,3,8,1,"bronze"),rod(x,-4,9,x,3,8,1,"bronze"));
  const ironLight=[
    taper(0,0,0,4,3,2,1,"bronze"),rod(0,0,2,0,0,23,1.2,"patina"),
    taper(0,0,22,2,2,3,1,"bronze"),taper(0,0,24,6,2,3,1,"iv"),
    taper(0,0,30,3,4,1,1,"bronze"),oval(0,0,34,1.1,1.1,1.4,"bronze")
  ];
  // かき氷の屋台にはシロップ瓶、横の荷台には氷を載せる。
  const guayao=[
    box(0,0,9,12,6,5,"sea"),box(0,0,14,13,7,1,"foam"),
    box(-5,0,18,5,4,3,"ice"),box(-4,0,21,4,4,.6,"iv"),
    box(7,1,16,5,5,1,"wood"),rod(-12,0,11,-20,0,11,1,"bronze"),
    rod(11,0,1,11,0,7,1,"bronze"),rod(6,4,0,6,-4,0,.75,"bronze"),
    "r -5 -7 5 4 1 y bronze","r -5 7 5 4 1 y bronze",
    rod(-5,-7,5,-5,7,5,1,"bronze"),box(-1,6,10,5,1,2,"iv")
  ];
  for(const [x,y,z,c] of [[4,4,20,"red"],[7,4,21,"sun"],[10,4,20,"berry"],[4,0,22,"lime"],[8,0,22,"sky"],[11,0,21,"gold"]]){
    guayao.push(rod(x,y,17,x,y,z,1.2,c),rod(x,y,z,x,y,z+2,.7,"iv"));
  }
  // 喫茶店の日傘。小卓の両側に椅子を引く。
  const terraza=[
    taper(0,0,0,2,5,4,1,"charcoal"),rod(0,0,1,0,0,30,1,"wood"),
    taper(0,0,8,2,9,9,1,"tan"),taper(0,0,23,1,22,22,1,"clay"),
    taper(0,0,24,7,22,2,1,"iv"),oval(0,0,31,2,2,1.5,"tea")
  ];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    terraza.push(rod(0,0,31,21*Math.cos(a),21*Math.sin(a),24,.7,"tan"));
  }
  for(const x of [-13,13])terraza.push(box(x,0,5,3,4,1,"wood"),
    box(x*1.21,0,10,1,4,2,"moss"),rod(x-2,-2,0,x-2,-2,4,1,"wood"),rod(x+2,2,0,x+2,2,4,1,"wood"));
  const table=[
    taper(0,0,0,2,5,4,1,"slate"),rod(0,0,2,0,0,9,1,"bronze"),
    taper(0,0,8,2,9,9,1,"tan"),box(-3,0,11,2,2,1,"iv"),oval(3,0,11,1.3,1.3,1.8,"sea")
  ];
  for(const y of [-14,14])table.push(box(0,y,5,4,3.5,1,"tea"),box(0,y*1.25,10,4,1,2,"wood"),
    rod(-3,y,0,-3,y*1.25,10,.8,"bronze"),rod(3,y,0,3,y*1.25,10,.8,"bronze"));

  // 大聖堂の南の小道、石造アーチとブーゲンビリアの枝。
  const curas=[
    box(0,0,10,32,3,10,"tan"),box(-7,0,16,12,4,16,"tan"),
    box(-7,0,32,14,5,1,"iv"),box(-7,0,34,11,4,1,"clay"),
    box(-7,0,36,7,3,1,"clay"),box(17,0,20,15,4,1,"iv"),box(-26,0,20,6,4,1,"iv")
  ];
  arch(curas,-7,0,-1,12,8,5,8);
  curas.push(rod(-6,0,36,-6,0,42,.95,"bronze"),rod(-9,0,40,-3,0,40,.85,"bronze"),
    box(-7,4,26,4,1,2,"umber"),rod(21,4,1,19,4,16,1.6,"wood"),rod(19,4,16,8,4,22,1.4,"wood"),
    oval(19,2,21,12,6,4,"moss"),oval(11,4,23,7,4,4,"berry"),oval(24,3,22,6,5,4,"pink"),
    oval(17,5,16,4,2,5,"berry"));
  const rectory=[
    box(0,0,11,31,15,11,"tan"),box(0,0,21,32,16,1,"wood"),
    box(-19,0,18,11,16,4,"iv"),box(-18,16,8,5,1,8,"wood")
  ];
  for(let j=0;j<=7;j++){
    rectory.push(box(0,0,22+j,33,17-j*2,.8,j%2?"clay":"redTile"));
  }
  for(const x of [-3,9,21])rectory.push(box(x,15,12,2.7,1,4,"umber"),
    box(x,16,7,3.5,1,.8,"iv"),box(x,16,16,3.5,1,.8,"iv"));
  rectory.push(box(-31,0,12,1,3,4,"deepTeal"),box(-32,0,7,1,4,1,"iv"));
  const patioGreen=[
    rod(-4,3,0,-7,1,19,2,"wood"),rod(-7,2,11,-17,3,16,1.2,"wood"),
    oval(-8,-2,18,14,10,11,"moss"),oval(-15,3,18,10,8,6,"lime"),
    oval(-5,-2,25,9,8,6,"moss"),oval(11,-4,7,11,9,7,"moss"),
    oval(18,1,7,9,9,4,"berry"),oval(8,3,9,8,7,5,"pink"),
    taper(-19,5,0,11,6,1,.8,"moss"),taper(0,9,0,9,5,1,.9,"lime")
  ];

  // 南側の庭は煉瓦の小道から石の腰掛けへ。住宅の二連アーチが庭を向く。
  const canonigo=[
    box(0,-3,11,28,14,11,"iv"),box(0,13,10,28,3,10,"tan"),
    box(0,-1,22,29,17,1,"wood"),box(0,0,23,29,17,1,"clay"),
    box(0,1,24,27,14,.7,"redTile"),box(0,-2,25,10,3,1,"tan"),
    box(21,14,11,4,3,12,"iv"),box(-21,14,11,4,3,12,"iv")
  ];
  for(const x of [-8,8]){
    arch(canonigo,x,13,0,10,6,5,6);
    canonigo.push(box(x,10,5,5,1,5,"umber"),oval(x,10,10,5,1.2,5,"umber"));
  }
  canonigo.push(box(-28,-3,12,1,3,4,"deepTeal"),box(-29,-3,7,1,4,1,"tan"));
  const stoneSeat=[
    box(-9,0,3,2.5,4,3,"sandstoneGray"),box(9,0,3,2.5,4,3,"sandstoneGray"),
    box(0,0,7,14,4,1,"iv"),box(0,-4,10,14,1,3,"tan"),
    taper(20,-2,0,6,4,6,1,"clay"),oval(21,-2,8,8,7,5,"moss"),oval(19,-2,11,6,4,3,"lime")
  ];
  const atrio=[
    box(0,0,5,33,3,5,"tan"),box(0,0,10,33,3.5,1,"iv"),
    box(0,0,13,11,3,13,"tan"),box(0,0,25,12,4,1,"iv"),
    rod(-11,0,26,0,0,31,1.2,"tan"),rod(0,0,31,11,0,26,1.2,"tan")
  ];
  arch(atrio,0,0,-1,10,7,5,7);
  for(const x of [-32,-22,-11,11,22,32]){
    const z=Math.abs(x)===11?22:10;
    atrio.push(box(x,0,z/2,2,3.8,z/2,"tan"),box(x,0,z+1,2.6,4,1,"iv"),
      taper(x,0,z+2,5,2.5,.3,1,"tan"));
  }
  const courtyardPlants=[
    taper(-4,-3,0,8,7,10,.9,"clay"),taper(-4,-3,8,1,11,10,.9,"tan"),
    rod(-5,-3,8,-3,-3,25,2.2,"wood"),rod(-4,-2,16,-15,2,25,1.4,"wood"),
    oval(-13,3,24,10,9,7,"moss"),oval(-3,-3,29,13,9,8,"moss"),oval(-6,-1,33,9,7,4,"lime"),
    oval(6,1,23,8,9,6,"moss"),taper(9,7,0,5,3.5,5,1,"tea"),
    oval(9,7,7,7,5,5,"moss"),oval(12,7,9,5,4,3,"berry")
  ];

  // イサベル通りの角まで続く住宅。中庭側は色ガラスの欄間と植木鉢のある回廊。
  const casaCoral=[
    box(0,2,12,33,18,12,"apr"),box(0,0,24,34,20,1,"iv"),
    box(0,1,25,31,17,1,"redTile"),box(-21,1,27,7,13,2,"clay"),
    box(0,-15,5,33,3,5,"tan"),box(0,-19,11,33,2,1,"iv"),
    box(-16,20,7,5,1,7,"deepTeal"),oval(-16,20,14,5,1,4,"deepTeal"),
    box(1,20,9,4,1,5,"patina"),box(19,20,9,4,1,5,"patina"),
    box(2,20,16,32,2,1,"iv")
  ];
  for(const x of [-24,-8,8,24]){
    casaCoral.push(box(x,-16,18,4,1,5,"iv"),box(x,-17,18,3,1,4,"deepTeal"),
      oval(x,-17,21,3,1.5,2,"sea"),box(x,-20,14,5,2,.7,"tea"),
      oval(x,-21,15,4,2,1.3,"moss"),box(x,-18,5,2,1,4,"umber"));
  }
  casaCoral.push(box(-33,3,7,1,3,7,"wood"),box(-33,3,18,1,4,4,"deepTeal"),
    oval(-9,-21,16,3,2,1.7,"berry"),oval(24,-21,16,4,2,1.8,"red"));
  const esquina=[
    box(0,0,9,19,17,9,"tan"),box(0,0,18,20,18,1,"iv"),
    box(0,0,19,17,15,1,"sandstoneGray"),box(0,0,20,12,10,1,"clay"),
    box(0,17,6,5,1,6,"wood"),box(-19,-4,6,1,3,6,"patina"),
    box(0,-17,6,5,1,6,"deepTeal"),box(-14,-17,9,2,1,3,"umber"),
    box(14,-17,9,2,1,3,"umber"),box(-18,-6,13,5,10,1,"redTile")
  ];
  const patioRoof=[
    box(0,0,6,32,13,6,"tan"),box(0,0,12,33,15,1,"tea"),
    box(0,14,6,7,1,6,"deepTeal"),box(-20,13,7,3,1,4,"wood"),
    box(20,13,7,3,1,4,"wood"),box(-32,0,6,1,3,4,"wood")
  ];
  for(let i=0;i<7;i++)patioRoof.push(box(0,0,13+i,33-i*1.8,14-2*i,.65,i===6?"tea":"redTile"));
  const naranjo=[
    rod(0,-3,1,3,-2,18,2.8,"wood"),rod(1,-2,10,-13,-4,20,1.8,"wood"),
    rod(1,-2,12,10,7,22,1.9,"wood"),oval(-12,-3,22,11,12,8,"moss"),
    oval(8,5,24,12,12,10,"moss"),oval(-4,0,30,12,11,7,"lime"),
    oval(-13,8,23,1.8,1.8,1.8,"sun"),oval(9,16,24,2,2,2,"sun"),
    oval(-7,10,30,1.8,1.8,1.8,"sun"),oval(-18,4,26,2,2,2,"sun")
  ];
  // メリーニョ通りに面した低い棟と市庁舎の裏庭。
  const porton=[
    box(0,-1,9,32,18,9,"foam"),box(0,17,18,33,2,1,"iv"),
    box(0,-2,19,33,17,1,"tan"),box(0,-2,20,30,14,1,"clay"),
    box(-13,18,7,7,1.5,7,"wood"),oval(-13,18,14,7,1.5,3,"umber"),
    box(32,4,9,1,3,5,"deepTeal"),box(12,19,6,14,2,1,"iv"),
    box(12,17,14,15,2,1,"tea")
  ];
  for(const x of [1,12,23])porton.push(box(x,17,10,3.4,1,4,"deepTeal"),box(x,19,10,.6,.6,4,"iv"));
  const huerta=[
    box(0,0,4,29,15,4,"tan"),box(0,0,8,30,16,1,"iv"),
    box(0,0,9,26,13,1,"patina"),rod(-8,1,10,-12,0,21,1.8,"wood"),
    oval(-14,1,22,11,10,7,"moss"),oval(-11,-4,25,9,8,5,"lime"),
    oval(10,-2,14,14,8,5,"moss"),oval(15,-3,16,7,6,4,"berry"),
    oval(21,5,16,6,7,4,"moss")
  ];
  const pergola=[
    box(0,0,0,31,16,.8,"clay"),box(0,0,17,32,16,1,"tea"),
    box(0,0,18,29,14,.6,"moss"),oval(9,3,19,19,11,4,"moss"),
    oval(-17,-4,19,14,9,3,"lime"),oval(16,11,19,10,5,3,"pink")
  ];
  for(const x of [-29,-10,10,29])for(const y of [-14,14])pergola.push(box(x,y,9,1,1,9,"iv"));

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:23,key:"parque-colon",place:"ドミニカ共和国",
    name:"サントドミンゴのコロン公園",site:"サントドミンゴ旧市街・コロン公園とエル・コンデ通り",
    landmark:"サンタ・マリア・ラ・メノール大聖堂の北門",
    description:"大聖堂の北門から赤と白の石畳を進むと、エル・コンデ通りの角に旧市庁舎の時計塔が立つ。四本のインドボダイジュが木陰をつくり、東側にはボルヘジャ宮殿の二層の回廊が続く。",
    sources:[
      ["旧市街案内図｜大聖堂・広場とエル・コンデ通り","https://storage.googleapis.com/resources-rd/8061/CSDQ-MAPA-ZONA-COLONIAL.pdf#page=1"],
      ["UNPHU『Entrópico』｜広場の植栽と歩行経路の調査図","https://revistas.unphu.edu.do/index.php/entropico/es/article/download/235/515/857#page=7"],
      ["ドミニカ共和国映画総局｜コロン公園に接する街路","https://dgcine.gob.do/locaciones/locacion/parque-colon/"],
      ["Visit Dominican Republic｜赤と白の舗石、街路の植栽","https://visitdominicanrepublic.com/es/arte-cultura/cultura-parques-urbanos-dominicanos/"],
      ["UNPHU『Aula』｜広場の四辺の建物と行商の写真","https://revistas.unphu.edu.do/index.php/aula/es/article/download/218/436/593#page=7"],
      ["Ensegundos｜四隅のインドボダイジュと群像","https://ensegundos.do/2021/12/29/la-estatua-de-colon-que-tiene-casi-135-anos-senalando-al-infinito/"],
      ["ドミニカ共和国文化省｜大聖堂の建材、三廊と後陣","https://old.cultura.gob.do/index.php/terminos-de-uso/item/download/43_0b143e3c626ba4d1b1670f95bc2fd3f5#page=1"],
      ["ドミニカ共和国観光省｜メリーニョ通りに開く大聖堂西正面","https://es.godominicanrepublic.com/que-hacer/basilica-catedral-primada-de-america"],
      ["Gustavo Silva García｜北扉から公園へ、南側の司祭の小道","https://gustavosilvagarcia.com/catedral-primada-de-america"],
      ["Cindy Núñez Tapia『Restauración de la Catedral Primada』｜北面と階段の構造","https://es.scribd.com/document/592732334/Restauracion-de-Monumento-Trabajo-Final-catedral-Pirmada-de-America-Cindy-Nunez-Tapia"],
      ["El Día｜礼拝堂と東側の小ドーム","https://eldia.com.do/basilica-menor-de-nuestra-senora-de-la-encarnacion-primada-de-america/"],
      ["El Día｜北のゴシック門のユリと西の双子扉","https://eldia.com.do/la-basilica-menor-de-nuestra-senora-de-la-encarnacion-ii/"],
      ["elDigital｜煉瓦の鐘壁とサンゴ石灰岩","https://eldigital.com.do/la-catedral-primada-de-santo-domingo-joya-del-arte-colonial/"],
      ["首都特別区市役所｜旧市庁舎の外観図と中庭の形","https://adn.gob.do/wp-content/uploads/2022/08/Modelo-Consistorial-final-4-agosto-2022.pdf#page=1"],
      ["Turismo República Dominicana｜旧市庁舎の時計と鐘楼","https://www.turismorepublicadominicana.com/es/santo-domingo/atraccion/palacio-consistorial"],
      ["サントドミンゴ・スペイン文化センター｜ロセリョ邸の立面図","https://ccesd.org/new/wp-content/uploads/2024/03/ORTIZ-Y-AUNON-del-exilio-al-reencuentro-PDF-DIGITAL_1.pdf#page=81"],
      ["Diario Libre｜公園東側のボルヘジャ宮殿","https://www.diariolibre.com/amp/revista/el-palacio-de-borgell-GJDL233500"],
      ["CEIZTUR｜ボルヘジャ宮殿の保存修理資料","https://wp.ceiztur.gob.do/wp-content/uploads/2025/10/Prepliego-Borgella.pdf#page=2"],
      ["El Día｜ボルヘジャ宮殿の上階回廊と中庭","https://eldia.com.do/el-palacio-de-borgella-es-uno-de-los-mas-emblematicos-y-significativos-de-la-parte-colonial/"],
      ["Teleradio América｜大聖堂博物館と宮殿の並び","https://teleradioamerica.com/2026/03/ciudad-colonial-la-catedral-sus-alrededores-y-las-cruces-de-la-esperanza/"],
      ["Tour Atabex｜司祭の小広場の煉瓦道と石の腰掛け","https://touratabex.com/plazoleta-y-el-callejon-de-los-curas-testigos-de-la-historia/"],
      ["El Gráfico del Sur｜司祭の小広場の植栽と街路への出口","https://elgraficodelsur.com/plazoleta-de-los-curas-un-oasis-en-el-corazon-de-la-ciudad-colonial/"]
    ],
    terrain,fort:cathedral,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.coral,art.camera.pitch);
      const north=art.camera.heading,east=north+90,south=north+180,west=north-90;
      model("santa-maria",cathedral);
      function put(name,parts,u,v,size,angle=north){
        model(name,parts,angle);
        scene.place(name,u,v,size,angle);
      }
      put("palacio-consistorial",cabildo,753,merino-116,2.55,east);
      put("municipal-courtyard",municipalCourt,586,merino-116,2.55,east);
      put("merino-porton",porton,418,merino-113,2.54,east);
      put("municipal-huerta",huerta,731,-731,2.04,east);
      put("hotel-rosello",rosello,1060,-274,2.26,south);
      put("conde-15",siboney,1156,-66,1.87,south);
      put("merceria",merceria,1135,118,2.18,south);
      put("azotea",azotea,1118,287,2.06,south);
      put("museo-catedral",museo,330,isabel+105,2.45,west);
      put("palacio-borgella",borgella,513,isabel+118,2.57,west);
      put("casa-coral",casaCoral,680,isabel+112,2.22,west);
      put("esquina-conde",esquina,802,isabel+111,2.23,west);
      put("patio-roof",patioRoof,529,880,2.60,west);
      put("fruit-tree",naranjo,359,830,1.87);
      put("pergola",pergola,1238,111,2.23,south);
      put("bronze-group",monument,493,-254,1.57);
      put("merino-higuillo",merinoFig,252,-286,1.44);
      put("conde-higuillo",condeFig,733,-282,1.75);
      put("isabel-higuillo",isabelFig,260,389,1.75);
      put("cafe-higuillo",atCafe,725,385,1.68);
      put("callejon",curas,-67,209,1.97);
      put("presbiterio",rectory,-146,48,2.24);
      put("canonigo",canonigo,-146,-85,2.02);
      put("atrio",atrio,12,-233,1.82,east);
      put("stone-seat",stoneSeat,-51,-103,1.58);
      put("potted-greenery",courtyardPlants,-44,54,1.47);
      put("buganvillas",patioGreen,-92,302,1.61);
      put("frio-frio",guayao,513,323,1.61,east);
      model("park-seat",bench);
      for(const [u,v,angle] of [
        [210,-217,east],[315,-217,east],[600,-266,south],[741,-217,east],
        [221,280,west],[319,280,west],[401,397,north],[688,276,west],[783,276,west]
      ])scene.place("park-seat",u,v,1.51,angle);
      model("lampara",ironLight);
      for(const [u,v] of [[130,-211],[392,-237],[593,-202],[841,-208],
                          [115,292],[423,303],[607,313],[862,344]]){
        scene.place("lampara",u,v,1.4,north);
      }
      put("sombrilla",terraza,967,-266,1.6);
      put("cafecito",table,982,-199,1.52,west);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"santa-maria",x,y,scale*fortScale);
        }};
    }
  },threshold*fortScale));
})();
