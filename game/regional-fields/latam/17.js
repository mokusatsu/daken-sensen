"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.64;
  const {noise,hash}=createFieldTerrainGrid();
  const grenville=fieldStreet(0,64,0), middle=fieldStreet(0,480,0);
  const halifax=fieldStreet(969,64,15), pauls=fieldStreet(720,64,-90);
  const higginson=fieldStreet(350,64,90),bedford=fieldStreet(1005,178,90);

  // 大聖堂側の前庭と坂上の緑地。路地の排水溝は横断部を石蓋でつなぐ。
  const colors={
    setts:"#cbbc9f",shell:"#ded0b1",pebble:"#b6ad9c",rose:"#c8a592",clinker:"#b48873",
    curb:"#e4dbbe",gutter:"#747c7e",pale:"#d2caba",dust:"#ceb695",rock:"#797776",
    tar:"#929598",patch:"#879095",line:"#f2e7c9",step:"#b5ab9a",limewash:"#e7d7b6",
    ivy:"#6c9560",shade:"#568261",breadfruit:"#497a62",grass:"#92b16d",straw:"#acbc7b",
    paver:"#c6a28a",grout:"#99887b",floor:"#b7a58a",clay:"#b98966",brick:"#ae7162",
    slate:"#666d73",basalt:"#656268",board:"#a59376",edge:"#a19989",
  };
  const walkableMaterials=new Set(Object.keys(colors).filter(n=>!["rock","basalt"].includes(n)));
  const mod=(n,d)=>n-d*Math.floor(n/d);
  function setts(u,v){
    const row=Math.floor(v/12),col=Math.floor((u+10*(row&1))/21);
    const shade=hash(col,row);
    return shade<.09?"pebble":shade<.28?"pale":shade>.91?"rose":"setts";
  }
  function bend(u){
    const f=Math.max(0,Math.min(1,(u+213)/176,(322-u)/168));
    return 64*f*f*(3-2*f);
  }
  function sample(u,v){
    const tissue=noise((u+63)/42,(v-32)/35), grove=noise(u/112,v/90);
    const through=u>969?halifax.across(u,v)/Math.cos(Math.PI/12):grenville.across(u,v)-bend(u);
    // 旧裁判所の正面では車道を南へ振る。交差点と横断歩道は同じ縁石を基準にする。
    const court=Math.max(0,Math.min(1,(u-749)/133,(1220-u)/168));
    const street=through+(v-178-through)*court*court*(3-2*court);
    const r=Math.abs(street),hill=-v,highway=Math.abs(pauls.across(u,v));
    const cross=Math.min(street<0?Math.abs(u-125):1e4,street<0?highway:1e4,
      street>0?Math.abs(higginson.across(u,v)):1e4,street>0?Math.abs(bedford.across(u,v)):1e4);
    const northDrain=u+69+.19*v;
    let z=0,material=setts(u,v);

    if(hill>405){
      // 低い教会塀からポールズ通りの奥の二段の宅地へ。
      const upper=hill-522, verge=hill-632+31*Math.sin(u/70);
      z=hill<420?0:hill<439?7:10.5;
      if(upper>0)z+=Math.min(21,Math.floor(upper/5)*3.5);
      if(verge>0)z+=Math.min(38.5,3.5*Math.floor(verge/10));
      material=grove>.65?"breadfruit":tissue>.57?"shade":"ivy";
      if(hill>417&&hill<434||upper>0&&upper<25)material="rock";
      if(hill>=440&&hill<520&&u>734&&u<928)material=tissue>.42?"board":"floor";
      if(hill>548&&hill<615&&u>465&&u<833)material="clay";
      if(highway<33){
        const climb=(start,length)=>Math.max(0,Math.min(1,(hill-start)/length));
        z=3.5*Math.round(3*climb(402,38)+6*climb(509,53)+11*climb(615,127));
      }
    }
    if(hill>40&&hill<=420){
      const lawn=(u>165&&u<490&&hill>59)||(u>753&&u<1090&&hill>114);
      const west=u<58&&(hill>117||u< -122);
      if(lawn||west){
        material=tissue>.69?"straw":grove>.6?"ivy":"grass";
        if(lawn){
          const close=Math.min(Math.abs(u-354),Math.abs(u-935));
          if(close<18||Math.abs(hill-185)<9||Math.abs(hill-362)<9)material=close<14?"shell":"pale";
          if(close>=17&&close<23&&hill<270)material="clinker";
          if(hill>265&&hill<316&&(u<210||u>1031))material="pale";
        }
      }else if(hill>158)material=grove>.6?"floor":"dust";
      if(hill>351&&u>492&&u<680)material=tissue<.42?"ivy":"shade";
    }
    if(u<43&&v>144&&v<319)material=grove>.57?"ivy":"grass";
    if(v>169+Math.max(0,u-969)*.25){
      material=grove>.65?"dust":"rose";
      if(v>210&&v<266)material=tissue>.61?"paver":"shell";
      if(v>318&&v<413)material=grove>.5?"floor":"board";
      if(v>515)material=noise(u/56,v/48)>.58?"floor":"dust";
      if(v>653&&(u<316||u>596))material=grove>.4?"ivy":"grass";
      if(v>810)material=tissue>.56?"clay":"floor";
      if(v>730&&v<801)material=Math.abs(v-766)>29?"edge":setts(u,v);
    }

    // 石畳の通り。行ごとに半枚ずらし、継ぎ目の脇だけ淡い石にする。
    const d=middle.across(u,v),m=Math.abs(d);
    if(m<61){
      const row=Math.floor(d/11),x=u+(row&1)*9;
      material=m>55?"clinker":m>31?"shell":m>25?"gutter":
        mod(x,18)<3?"grout":hash(Math.floor(x/18),row)>.53?"paver":"pebble";
    }
    if(Math.abs(northDrain)<25&&r>32){
      z=0;
      material=Math.abs(northDrain)>17?"edge":Math.abs(northDrain)>11?"basalt":
        mod(v,21)<5?"slate":"step";
    }
    if(v>278&&v<340&&u>149&&u<1000){
      material=Math.abs(v-309)>25?"brick":setts(u+20,v);
    }

    // 路地は通りの縁石で止めず、短い横断歩道で左右の歩道を結ぶ。
    if(cross<41||r<56){
      const margin=Math.min(r-31,cross-19);
      material=margin<0?(tissue>.67?"patch":"tar"):margin<5?"gutter":margin<10?"curb":"pale";
      if(margin<0&&((r<30&&(Math.abs(u-173)<10||Math.abs(u-666)<10||Math.abs(u-956)<11)&&mod(street+27,12)<6.5)
        ||(cross<17&&Math.abs(r-51)<10&&mod(cross+2,10)<5)))material="line";
      if(cross>37&&r>37&&r<42&&mod(u,49)<4)material="edge";
      if(highway<20&&hill>396&&mod(hill,23)<5)material="step";
    }

    // ポールズ通りから旧裁判所の前まで入り込むミニバスの停車帯。
    if(u>=732&&u<863&&Math.abs(v+229)<23){
      const span=Math.abs(v+229);
      material=u>=857||span>19?"curb":span>16?"gutter":"patch";
      if((u>776&&u<844&&span>12&&span<16)||(u>840&&u<=844&&span<15))material="line";
    }

    // ノース・リバー通りに面した車寄せ。玄関へ向けて段違いの扇形に敷く。
    const apron=Math.hypot((u-54)*.88,(v+4)*.77);
    if(u> -56&&u<95&&apron<96&&street< -36)
      material=apron<47?"shell":mod(apron,22)<4?"rose":mod(apron,11)<4?"pale":"setts";
    if(u> -37&&u<98&&Math.abs(v)<15)material="limewash";
    if(u>498&&u<673&&hill>73&&hill<148){
      const corner=Math.min(u-498,673-u,hill-73,148-hill);
      material=corner<6?"clinker":corner<13?"shell":setts(v,u);
    }
    return {z,material};
  }
  const terrain={base:"land",color:colors.setts,floorColor:colors.setts,colors,walkableMaterials,
    sample,features:[],isWater:()=>false,
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,394,3,[.72,.83,.92,1,1.08,1.16,1.27]);
    }};

  // アーチは壁に実際の通り抜けを切る。楕円の中心を柱頭へ合わせる。
  function arcade(p,x,y,base,h,r,thick,rim,fill="void"){
    const z=base+h;
    p.push(box(x,y,base+h/2,r+1.4,thick+.4,h/2,rim),
      oval(x,y,z,r+1.5,thick*2,r+1.5,rim),
      box(x,y,base+h/2,r,thick+1,h/2+.5,fill),
      oval(x,y,z,r,thick*2+.7,r,fill));
  }
  function lancet(p,x,y,z,rx,h,trim,pane){
    p.push(box(x,y,z+h/2,rx+1,1,h/2,trim),oval(x,y,z+h,rx+1,1.3,rx+1,trim),
      box(x,y+.8,z+h/2,rx,1,h/2,pane),oval(x,y+.8,z+h,rx,1.5,rx,pane));
  }

  function assumption(){
    // 祭壇側で三翼がつながる。左奥の校舎と身廊の間は中庭。
    const p=[
      box(-3,-24,10,28,7,10,"stoneShade"),box(-2,-24,20,30,8,1,"sandstoneGray"),
      box(-26,-6,9,6,18,9,"stoneShade"),box(-26,-6,18,7,19,1,"sandstoneGray"),
      box(1,-4,12,10,23,12,"stoneShade"),box(1,-5,24,11,24,1,"sandstoneGray"),
      box(18,-12,7,7,15,7,"bronze"),box(18,-12,14,8,16,1,"stoneShade"),
      box(1,-7,26,9,21,2,"stoneShade"),
      box(-16,-13,.5,6,4,.5,"tan"),oval(-16,-13,2,4,3,1,"moss"),
      oval(-15,-13,3,2,2,1,"berry")];
    for(let j=0;j<8;j++)p.push(box(1,-5,26+j,11-1.2*j,25,.65,j===7?"sandstoneGray":"patina"));
    for(let i=0;i<5;i++)p.push(box(-26,-8,20+i,7-i*1.3,17,.7,i===4?"tan":"redTile"));
    for(const y of [-20,-11,-2]){
      p.push(box(-32,y,8,1,2,5,"charcoal"),oval(-32,y,13,1.1,2,2.5,"charcoal"),
        box(-32,y+4,9,1.1,1,9,"sandstoneGray"),box(-33,y+4,3,.8,1.4,3,"stoneShade"));
    }
    for(const y of [-16,-7,2,11]){
      p.push(box(-9,y,14,1,2,6,"ink"),oval(-9,y,20,1,2,2,"ink"),
        rod(-10,y,10,-10,y,19,.66,"sky"));
    }

    // 校舎側の石積み。控壁の間に長短の笠石を合わせる。
    p.push(box(-33,-7,3,1,17,1,"sandstoneGray"),box(-33,-6,17,1,19,1,"tan"));
    for(const [y,z,w] of [[-21,6,2],[-16,11,1.5],[-6,14,1],[-3,7,1],[-21,14,2],[5,6,2],[10,4,2.5],
      [15,8,1.5],[6,10,1.5],[14,14,1.5],[8,16,2]]){
      p.push(box(-33,y,z,1,w,.65,"sandstoneGray"));
    }
    // 聖母塔より一段低い校舎の角塔。十字架を身廊の棟から抜く。
    p.push(box(-26,10,14,6,6,14,"stoneShade"),
      box(-26,10,25,7,7,1,"sandstoneGray"),box(-26,10,35,5,5,8,"bronze"),
      box(-33,10,20,1.1,7,1,"sandstoneGray"),box(-32,10,24,1,3,3,"ink"),
      box(-33,10,23,1,1,3,"tan"));
    for(const x of [-31,-21])for(const y of [5,15])
      p.push(box(x,y,34,1,1,10,"sandstoneGray"),box(x,y,41,1.6,1.6,1,"tan"));
    for(const z of [5,15,30])lancet(p,-26,16,z,1.7,5,"sandstoneGray","ink");
    p.push(box(-32,10,34,1,2.5,5,"ink"),oval(-32,10,39,1,2.5,2,"ink"),
      box(-26,10,42,7,7,1.2,"sandstoneGray"),box(-26,10,44,7,7,1,"charcoal"),
      taper(-26,10,45,4,7,1,1,"bronze"),rod(-26,10,48,-26,10,57,1.25,"iv"),
      rod(-30,10,54,-22,10,54,1.3,"iv"));

    // 両翼を結ぶ低い前廊と奥まった玄関。敷居の両端を大きく開ける。
    p.push(box(-8,19,8,23,2,8,"stoneShade"),box(-8,19,16,24,3,1,"sandstoneGray"));
    for(const x of [-26,-17,-8])arcade(p,x,19,0,8,3.2,2,"sandstoneGray");
    p.push(box(0,20,12,10,3,12,"stoneShade"),box(0,25,10,9,2,10,"stoneShade"),
      box(0,25,21,10,3,1,"sandstoneGray"),box(0,14,8,6,2,8,"ink"));
    arcade(p,0,25,0,10,6.2,2.2,"sandstoneGray");
    arcade(p,0,20,0,10,5.9,2.8,"bronze","ink");
    p.push(box(0,24,5,5.8,1,5,"ink"),oval(0,24,10,6.1,1.3,6,"ink"));
    for(const x of [-8,8])p.push(box(x,26,8,1,2,8,"sandstoneGray"),
      box(x,26,12,1.5,2,1,"tan"),box(x,26,3,1.8,2,3,"stoneShade"),
      box(x,28,6,1,1,6,"iv"),box(x,28,11,1.7,1,1,"tan"));
    p.push(rod(-8,28,11,-6,28,15,1.3,"iv"),rod(-6,28,15,0,28,18,1.3,"iv"),
      rod(0,28,18,6,28,15,1.3,"iv"),rod(6,28,15,8,28,11,1.3,"iv"),
      box(0,28,18,1.4,1,1.5,"tan"),box(0,27,21,10,1,1,"sandstoneGray"));
    p.push(box(0,20,26,9,2,3,"stoneShade"));
    for(const x of [-5,0,5])lancet(p,x,22,23,1.15,4,"sandstoneGray",x===0?"gold":"deepTeal");
    p.push(rod(-10,22,29,0,22,36,1.1,"sandstoneGray"),rod(0,22,36,10,22,29,1.1,"sandstoneGray"),
      oval(0,22,32,2,1,2,"gold"),rod(0,22,35,0,22,40,.65,"iv"),rod(-2,22,38,2,22,38,.65,"iv"));

    // 聖母塔。下段は石積み、上二段は四隅の柱を残して空を通す。
    p.push(box(17,14,11,7,7,11,"stoneShade"),box(17,14,20,8,8,1.4,"sandstoneGray"));
    for(const x of [13,19])lancet(p,x,21,5,1.4,8,"sandstoneGray","ink");
    for(const y of [11,17])p.push(box(10,y,11,1.2,1.3,6,"charcoal"));
    for(const [bottom,top,spread] of [[22,35,6],[38,49,5]]){
      for(const side of [-1,1]){
        const x=17+side*spread,y=14+side*spread;
        p.push(box(17,y,(bottom+top)/2,spread,1.3,(top-bottom)/2,"stoneShade"));
        arcade(p,17,y,bottom,top-bottom-5,spread-2,1.1,"sandstoneGray");
        p.push(box(x,14,top-.5,1,spread,1.5,"sandstoneGray"),
          rod(x,14-spread,top-5,x,14,top,1.1,"stoneShade"),
          rod(x,14+spread,top-5,x,14,top,1.1,"stoneShade"));
        for(const cy of [14-spread,14+spread])p.push(box(x,cy,(bottom+top)/2,1.35,1.35,(top-bottom)/2,"stoneShade"),
          box(x,cy,top-3,1.6,1.6,1,"tan"));
      }
      p.push(box(17,14,top+1,spread+2,spread+2,1,"sandstoneGray"));
    }
    p.push(rod(17,14,48,17,14,45,1,"charcoal"),taper(17,14,42,4,2.6,1,.88,"gold"),
      box(17,14,51,6,6,1,"stoneShade"),taper(17,14,52,4,4,1,1,"sandstoneGray"),
      rod(17,14,55,17,14,61,.65,"iv"),rod(15,14,59,19,14,59,.7,"iv"));
    for(const x of [12,22])for(const y of [9,19])p.push(box(x,y,53,1,1,2,"stoneShade"),
      taper(x,y,55,3,1.8,.5,1,"sandstoneGray"));
    return p;
  }

  function stGeorge(){
    // 西の塔、ジョージアン様式の身廊、南面へ突き出す翼廊。
    const p=[box(3,0,12,23,10,12,"iv"),box(9,0,12,7,16,12,"iv"),
      box(28,0,9,5,6,9,"ash"),box(3,0,2,24,11,2,"sandstoneGray"),
      box(9,0,2,8,17,2,"ash"),box(28,0,19,6,7,1,"slate"),
      box(3,0,23,24,11,1.2,"foam"),box(9,0,23,8,17,1,"foam")];
    for(let i=0;i<8;i++)p.push(box(3,0,25+i,24,12-i*1.45,.8,"slate"));
    for(let i=0;i<7;i++)p.push(box(9,1,25+i,9-i*1.3,17,.9,"slate"));
    for(const x of [-16,-9,-2,21])lancet(p,x,11,6,1.8,10,"steel","deepTeal");
    for(const x of [5,9,13])lancet(p,x,17,6,1.15,11,"steel",x===9?"berry":"cobalt");
    p.push(box(27,1,12,1,3,5,"deep"),box(34,0,10,1,3,5,"deepTeal"),
      box(-9,17,12,9,5,1,"ash"),box(-9,17,13,8,4,.8,"slate"),
      box(-10,11,5,4,1,5,"wood"));
    for(const x of [-16,-9,-2])p.push(rod(x,20,0,x,20,12,1.4,"foam"));
    p.push(box(-24,0,21,7,8,21,"iv"),box(-24,0,3,8,9,3,"ash"));
    for(const z of [16,28,40,44])p.push(box(-24,0,z,8,9,1,"foam"));
    lancet(p,-24,9,3,3,7,"ash","wood");
    lancet(p,-24,9,31,2.4,4,"ash","deep");
    p.push(oval(-24,9,22,3,1.2,3,"slate"),oval(-24,10,22,2,.8,2,"foam"),
      box(-17,0,34,1,3,3,"slate"),oval(-17,0,36,1,3,3,"slate"));
    for(const x of [-30,-18])for(const y of [-7,7])p.push(box(x,y,42,1.2,1.3,6,"iv"),
      rod(x,y,47,x,y,51,.9,"slate"));
    for(const x of [-27,-22])p.push(box(x,8,45,1,1.2,2,"foam"));
    return p;
  }

  function chapel(){
    // バック通り側の鉄柵と鐘楼。奥の高窓は脇道からも見える。
    const p=[box(0,-4,12,19,20,12,"tan"),box(0,-4,2,20,21,2,"stoneShade"),
      box(0,-4,23,20,21,1,"iv"),box(0,18,7,8,6,7,"sandstoneGray"),
      box(0,20,15,11,6,1.2,"iv"),box(0,24,6,4,1,6,"wood")];
    for(let i=0;i<11;i++)p.push(box(0,-4,25+i,21-i*1.9,22,.9,"slate"));
    p.push(rod(0,-26,36,0,18,36,1.1,"steel"));
    for(const x of [-13,-6,6,13])p.push(box(x,-24,12,2,1,7,"iv"),
      box(x,-25,12,1.3,1,6,"deepTeal"),oval(x,-25,18,1.5,1.2,2,"cobalt"));
    p.push(oval(0,-25,21,4,1,4,"iv"),oval(0,-26,21,2.5,1,2.5,"berry"));
    for(const y of [-18,-8,2,11])p.push(box(-19,y,13,1,3,7,"iv"),box(-20,y,13,1,2,6,"deepTeal"),
      oval(-20,y,18,1.2,2,3,"cobalt"));
    for(const x of [-15,15])p.push(rod(x,17,1,x,25,1,1.6,"steel"),rod(x,16,6,x,25,6,.85,"bronze"));
    p.push(box(0,16,26,5,6,11,"iv"),box(0,16,36,6,7,1,"sandstoneGray"));
    for(const x of [-4,4])for(const y of [12,20])p.push(box(x,y,40,.95,1,4,"iv"));
    p.push(taper(0,16,38,4,2.8,1,1,"gold"),box(0,16,45,6,6,1,"slate"));
    for(const x of [-5,0,5]){
      const peak=x===0?53:50;
      p.push(rod(x,16,46,x,16,peak,.85,"iv"),rod(x-1.8,16,peak-2,x+1.8,16,peak-2,.85,"iv"));
    }
    return p;
  }

  function courtHouse(){
    const p=[box(0,-3,17,30,14,17,"sandstoneGray"),box(0,-3,2,31,15,2,"stoneShade"),
      box(0,-3,16,31,15,1,"iv"),box(0,-3,33,32,16,1.4,"iv"),
      box(0,13,16,10,5,16,"sandstoneGray"),box(0,14,33,11,6,1.2,"iv")];
    for(let i=0;i<8;i++)p.push(box(0,-3,35+i,32-i*1.9,16-i*1.98,.9,"steel"));
    for(let i=0;i<6;i++)p.push(box(0,10,35+i,12-i*1.85,11,1,"ash"));
    for(const x of [-25,-16,16,25]){
      lancet(p,x,11,4,2.3,6,"iv","bronze");
      lancet(p,x,11,20,2.3,6,"iv","deepTeal");
    }
    for(const x of [-6,0,6])lancet(p,x,18,20,1.65,6,"iv","deep");
    for(const z of [10,25])for(const y of [-11,-2,6])p.push(
      box(30,y,z,1,3,5,"iv"),box(31,y,z,1,2,4,"deepTeal"));
    p.push(box(0,18,7,5,1,7,"wood"),oval(0,18,12,5,2,4,"charcoal"),
      box(0,23,1,11,5,1,"sandstoneGray"),box(0,21,3,10,4,1,"ash"),
      box(0,21,16,12,6,1,"iv"));
    for(const x of [-9,-5,5,9])p.push(rod(x,25,4,x,25,15,1.1,"iv"));
    return p;
  }

  function mcIntosh(){
    const p=[box(0,-7,8,31,10,8,"wood"),box(-20,7,8,11,11,8,"tea"),
      box(22,7,8,9,11,8,"wood"),box(0,-7,16,33,12,1,"iv"),
      box(1,7,12,12,6,1,"redTile"),box(0,4,6,6,1,6,"charcoal")];
    for(let i=0;i<7;i++){
      p.push(box(0,-7,17+i,33,13-i*2,.8,"redTile"),
        box(-20,8,17+i,12-i*1.8,13,.8,"red"),box(22,8,17+i,11-i*1.6,13,.8,"redTile"));
    }
    for(const x of [-25,-16,18,26])p.push(box(x,18,9,3,1,4,"iv"),box(x,19,9,2,1,3,"deepTeal"));
    p.push(box(31,-7,9,1,6,4,"deepTeal"),box(-31,0,10,1,6,3,"sky"),
      rod(-10,15,0,-10,15,13,1,"iv"),rod(10,15,0,10,15,13,1,"iv"),
      box(0,14,13,12,1.5,2,"foam"),box(-2,16,13,7,1,.7,"sea"));
    for(const x of [-32,-28,-24,-20,-16,-12,12,16,20,24,28,32])
      p.push(box(x,27,3,.85,1,3,"iv"));
    for(const x of [-22,22])p.push(box(x,27,4,11,.7,.75,"iv"));
    return p;
  }

  function centralMarket(){
    // 青い建具をはさむ赤褐色とクリームの横帯。前面は日陰の荷ほどき場。
    const p=[box(0,-5,18,32,13,18,"clay"),box(0,-5,35,33,15,1,"iv"),
      box(0,-5,37,29,12,1,"redTile"),box(-14,-5,40,11,7,2,"steel"),
      box(0,8,7,29,1,7,"deepTeal"),box(0,11,18,33,7,2,"iv"),
      box(0,12,20,33,6,1,"redTile"),box(0,9,29,32,1,2,"iv")];
    for(const x of [-27,-17,-7,7,17,27])p.push(box(x,10,25,3.6,1,3,"cobalt"),
      box(x,11,26,3,.7,1.2,"sky"),box(x,10,8,3,1,7,"cobalt"));
    for(const x of [-30,-20,-10,10,20,30])p.push(box(x,15,8,1.7,2,8,"iv"));
    for(const z of [16,28])p.push(box(32,-5,z,.9,14,1.5,"iv"));
    for(const y of [-13,-5,3])p.push(box(32,y,22,1,3,3,"cobalt"),box(32,y,8,1,2.4,6,"deepTeal"));
    p.push(box(0,16,26,7,3,6,"clay"),box(0,16,31,8,3,1,"iv"),
      box(0,19,25,5,1,4,"cobalt"),box(0,20,25,1,.7,4,"ice"),
      box(0,14,14,8,8,1.5,"cobalt"),box(-20,22,3,8,3,3,"tea"),
      oval(-22,22,7,5,3,2,"gold"),box(23,21,4,7,5,4,"wood"));
    return p;
  }

  function limestoneArcade(){
    // 石灰岩の外壁が床を支える。歩廊の向こうに店の引き戸が並ぶ。
    const p=[box(0,-7,17,31,10,17,"tan"),box(0,11,25,31,8,9,"sandstoneGray"),
      box(0,16,9,31,2,9,"sandstoneGray"),box(0,18,17,32,2,1,"iv"),
      box(0,1,34,33,20,1,"iv"),box(0,1,36,32,19,1,"redTile")];
    for(let h=0;h<7;h++)p.push(box(0,1,37+h,31-h*2.25,17-h*2.65,1,"redTile"));
    for(const x of [-23,-8,8,23]){
      arcade(p,x,16,0,8,5.4,2.1,"iv");
      p.push(box(x,4,7,5,1,7,"deepTeal"),box(x,5,7,.9,1,7,"wood"),
        box(x,19,26,4,1,5,"iv"),box(x,20,26,3,1,4,"deepTeal"),
        box(x,21,26,.7,.8,4,"steel"),box(x,21,21,5,1,1,"tan"));
    }
    for(const x of [-30,-15,0,15,30])p.push(box(x,16,2,2.2,3,2,"stoneShade"),
      box(x,16,9,2.1,3,1,"tan"));
    for(const y of [-11,-3,6,14])p.push(box(31,y,25,1.2,2,4,"deepTeal"),
      box(31,y,30,1.2,3,1,"iv"));
    p.push(box(31,-9,8,1,3,6,"wood"),box(31,1,9,1,3,4,"slate"));
    return p;
  }
  function drapers(){
    const p=[box(0,-5,8,27,12,8,"stoneShade"),box(-1,-4,25,28,13,9,"apr"),
      box(0,4,16,31,17,1,"iv"),box(0,0,34,31,20,1,"wood"),
      box(0,8,7,23,2,7,"deep"),box(-12,10,6,8,1,6,"berry"),
      box(15,10,9,6,1,5,"sea"),box(1,11,7,4,.8,7,"tea")];
    for(let i=0;i<9;i++)p.push(box(0,0,35+i,32,21-i*2.35,.9,"sea"));
    for(const x of [-29,-10,10,29])p.push(rod(x,19,0,x,19,34,1.2,"iv"),
      box(x,19,2,1.7,1.6,2,"sandstoneGray"),rod(x,19,30,x,12,34,.95,"iv"));
    for(const x of [-20,-2,17])p.push(box(x,10,24,5,.8,7,"iv"),
      box(x,11,24,3,.9,6,"deepTeal"),box(x+5,12,25,1.2,1,5,"sea"));
    p.push(box(29,-7,24,1,5,5,"tea"),box(28,-7,8,1,4,6,"wood"),
      rod(-30,19,23,30,19,23,1.1,"iv"),box(0,19,19,30,1,.8,"iv"));
    for(let x=-26;x<=26;x+=4)p.push(rod(x,19,18,x,19,23,.8,"iv"));
    for(const [x,color,h] of [[-23,"gold",11],[-17,"berry",9],[-11,"ice",12],[14,"pink",11],[21,"sun",8]])
      p.push(box(x,14,14-h/2,2,1,h/2,color));
    return p;
  }

  function cornerStore(){
    const p=[box(-5,1,10,22,17,10,"sun"),box(22,-5,8,5,11,8,"clay"),
      box(-5,1,21,24,19,1,"iv"),box(22,-5,17,7,12,1,"redTile"),
      box(-20,18,8,5,1,8,"deepTeal"),box(-1,18,11,10,1,5,"cobalt"),
      box(-2,19,11,7,.8,3,"ice"),box(24,6,7,3,1,6,"wood"),
      box(17,11,10,1,3,5,"cobalt"),box(27,-6,8,1,6,4,"slate")];
    for(let z=0;z<10;z++)p.push(box(-5,1,22+z,24-z*2.5,19-z*1.9,.8,"redTile"));
    for(let i=0;i<5;i++)p.push(box(-5,19+i*2,17-i,23,1.1,1,"cobalt"));
    for(const x of [-26,15])p.push(rod(x,26,0,x,26,13,.95,"iv"));
    p.push(box(-6,24,3,9,3,3,"tea"),oval(-10,25,7,4,3,2,"lime"),
      oval(-2,24,7,4,2,2,"sun"),box(-4,-3,30,15,4,1,"clay"));
    return p;
  }

  function printWorks(){
    // 高い石の出入口の脇から、上階へ外階段が延びる。
    const p=[box(-3,-3,13,26,15,13,"stoneShade"),box(-3,12,12,26,2,12,"sandstoneGray"),
      box(-3,-2,25,28,18,1,"iv"),box(-15,-4,32,14,12,6,"tea"),
      box(-15,-4,38,16,14,1,"clay"),box(-3,14,24,27,2,1,"tan")];
    for(let i=0;i<5;i++)p.push(box(-15,-4,39+i,16,14-i*2.8,.8,"redTile"));
    for(const x of [-19,-3,13]){
      arcade(p,x,12,0,11,5.5,2,"tan");
      p.push(box(x,8,7,5,1,7,"deepTeal"),box(x,9,7,.7,1,7,"sea"));
    }
    for(const x of [-24,-14,-5])p.push(box(x,8,32,3,1,4,"iv"),box(x,9,32,2,1,3,"bronze"));
    for(let i=0;i<10;i++)p.push(box(28,16-i*3,1.3+i*1.25,4,1.5,1.3+i*1.25,"sandstoneGray"));
    p.push(rod(32,15,8,32,-12,30,1.15,"iv"),box(23,0,27,1,13,1,"iv"),
      box(17,7,27,6,3,2,"wood"),box(8,-8,28,6,5,3,"steel"));
    return p;
  }
  function provisions(){
    const p=[box(1,0,10,27,18,10,"foam"),box(-17,18,9,7,1,8,"deepTeal"),
      box(6,18,7,12,1,7,"ink"),box(12,19,8,3,1,7,"sea"),
      box(-4,19,8,4,1,7,"sea"),box(28,0,10,1,7,5,"deep"),
      box(1,0,20,29,20,1,"sky"),box(11,-6,24,12,9,3,"ice"),
      box(11,-6,28,13,10,1,"cobalt"),box(-15,0,25,7,10,4,"slate"),
      box(-15,0,29,7,10,1,"steel"),box(-14,25,4,8,4,4,"wood")];
    for(const x of [-21,-14,-7,0,7,14,21])p.push(box(x,23,14,3.6,6,.9,x%2?"sun":"iv"),
      box(x,29,12,3.5,1,1.5,x%2?"gold":"iv"));
    for(const x of [-19,-14,-9])p.push(oval(x,26,9,2.6,3,2,"lime"));
    return p;
  }
  function timberLodge(){
    const p=[box(-1,0,9,26,13,9,"sandstoneGray"),box(-1,-2,23,26,11,7,"sea"),
      box(-1,2,15,30,18,1,"wood"),box(-1,2,31,30,19,1,"iv"),
      box(-12,13,8,5,1,7,"wood"),box(9,13,9,9,1,4,"deepTeal"),
      box(9,14,9,1,1,5,"tan"),box(-2,10,23,4,1,7,"deep"),
      rod(-30,18,21,28,18,21,1.1,"tan")];
    for(let i=0;i<7;i++)p.push(box(-1,2,32+i,30-i*1.8,19-i*2.75,1,"red"));
    for(const x of [-27,-14,1,14,26])p.push(rod(x,18,0,x,18,31,1.1,"iv"));
    for(const x of [-18,15])p.push(box(x,10,24,4,1,4,"iv"),box(x,11,24,3,1,3,"cobalt"));
    for(const x of [-25,-11,3,16])p.push(rod(x,18,16,x+9,18,21,.9,"iv"),rod(x,18,21,x+9,18,16,.9,"iv"));
    p.push(box(25,1,24,1,5,3,"deepTeal"),box(-27,-1,7,1,4,5,"bronze"));
    return p;
  }

  function fruitBarrow(){
    // 荷台の片側だけを日傘が覆う。二輪の車軸は台の下で一続き。
    const p=[box(-1,1,7,18,7,2,"wood"),box(-1,1,9,18,7,1,"tan"),
      rod(-6,-9,4,-6,11,4,1,"bronze"),oval(-6,-9,4,4,1.6,4,"charcoal"),
      oval(-6,10,4,4,1.6,4,"charcoal"),oval(-6,11,4,2,.8,2,"steel"),
      rod(15,-5,7,27,-5,9,1,"tea"),rod(15,6,7,27,6,9,1,"tea"),
      rod(13,3,0,13,3,7,1.3,"wood"),rod(-9,0,8,-9,0,29,1.1,"wood"),
      taper(-9,0,24,6,17,2,.98,"sun")];
    for(const [x,y] of [[-25,0],[-8,-16],[7,0],[-9,16]])
      p.push(rod(-9,0,30,x,y,24,1.4,"red"));
    for(const x of [-15,-10,-5])p.push(oval(x,4,11,2.7,3,2,"red"),oval(x,-2,11,3,2.4,2,"lime"));
    for(const x of [4,8,12])p.push(rod(x,-3,10,x+1,3,12,1.4,"gold"));
    return p;
  }
  const groundRoots=[
    box(-10,2,2,10,6,2,"tan"),box(-10,3,4,10,6,1,"wood"),
    oval(-14,3,6,5,4,2,"clay"),oval(-6,3,7,5,3,3,"tea"),
    taper(8,5,0,5,5,7,.9,"tea"),oval(8,5,5,6,5,1,"umber"),
    oval(6,6,7,2,3,2,"apr"),oval(10,3,7,3,2,2,"gold"),
    rod(10,-7,1,16,-7,9,2.2,"lime"),rod(12,-6,2,19,-3,7,2,"moss"),
    box(-2,-7,3,9,3,3,"iv"),oval(-4,-6,7,8,4,2,"tan"),
  ];
  const pineappleBoard=[
    box(0,0,7,22,8,1.8,"tan"),box(2,7,5,19,1,2,"sky"),
    box(-17,0,3,1.5,7,3,"wood"),box(18,0,3,1.5,7,3,"wood"),
    oval(-13,1,10,7,5,2,"moss"),oval(-11,0,13,4,3,3,"lime"),
    oval(-4,3,11,3,3,2,"tea"),oval(-5,-3,11,3,3,2,"wood"),
    ...[3,10,17].flatMap((x,i)=>[oval(x,1,12,3,3,4,i===0?"gold":"sun"),
      rod(x,0,15,x-2,-1,19,1.1,"moss"),rod(x,0,15,x+2,1,18,1,"lime")])
  ];
  function streetKitchen(){
    const p=[box(0,0,5,19,9,5,"sea"),box(0,0,10,21,10,1,"iv"),
      box(-8,0,13,7,5,2,"steel"),oval(-8,0,15,6,4,1,"ash"),
      taper(12,0,11,5,3,5,1,"clay"),box(0,0,22,23,13,1,"redTile")];
    for(const x of [-18,18])for(const y of [-8,8])p.push(rod(x,y,9,x,y,22,.95,"wood"));
    for(const x of [-20,-12,-4,4,12,20])p.push(box(x,-1,23,4,12,1,x%16===4||x%16===-12?"iv":"red"),
      box(x,11,21,3.7,1,2,x%16===4||x%16===-12?"iv":"red"));
    p.push(box(-15,14,3,4,3,3,"tea"),box(10,14,3,3,3,3,"wood"));
    return p;
  }
  function greenGrocer(){
    const p=[box(-5,0,5,17,10,5,"clay"),box(-5,0,10,18,11,1,"tan"),
      rod(-17,-9,0,-17,-9,29,1.2,"wood"),rod(9,-9,0,9,-9,29,1.2,"wood"),
      rod(-18,-10,28,9,-10,28,1.5,"wood")];
    for(let i=0;i<8;i++)p.push(box(-5,-10+3*i,29-i,21,1.65,.95,i===7?"ice":"sky"));
    for(const x of [-17,-10,-3,4])p.push(oval(x,4,13,3,4,2,x===-3?"sun":"lime"),
      oval(x,-4,13,3,3,3,x===4?"gold":"moss"));
    p.push(taper(20,1,0,6,5,8,1,"tea"),oval(20,1,6,7,7,2,"moss"),
      rod(20,1,7,24,0,11,2,"lime"),rod(20,3,8,17,6,11,1.6,"lime"),
      box(-8,13,3,9,3,3,"wood"),oval(-9,13,7,8,3,2,"red"));
    return p;
  }

  function royalPalm(){
    const p=[rod(-4,-2,0,-1,0,17,2.8,"wood"),rod(-1,0,15,4,0,39,2.2,"tan"),
      rod(4,0,37,4,0,47,2,"moss"),oval(5,2,43,4,3,3,"wood")];
    for(const [x,y,z,drop,c] of [[-12,-4,54,9,"moss"],[-10,7,48,11,"lime"],[-7,12,53,7,"moss"],
      [4,-13,54,12,"lime"],[11,-11,50,8,"moss"],[19,0,51,12,"lime"],[13,9,48,10,"moss"],[6,12,53,12,"lime"]]){
      const ex=x*1.6,ey=y*1.6;
      p.push(rod(4,0,46,x,y,z,2,c),rod(x,y,z,ex,ey,z-drop,1.7,c),
        rod(x*.68,y*.7,z-1,x*.96,y*.94,z-5,2,c));
    }
    return p;
  }
  function flamboyant(){
    const p=[rod(2,0,0,0,0,15,3.8,"umber"),rod(0,0,14,-18,1,28,2.8,"wood"),
      rod(0,0,9,12,4,21,2.4,"wood"),rod(12,4,21,20,4,29,1.9,"wood"),
      rod(-5,0,18,5,-7,31,2,"wood"),oval(-18,1,29,15,13,7,"moss"),
      oval(16,6,29,15,12,7,"moss"),oval(1,-8,32,17,13,8,"moss"),oval(2,9,29,16,11,6,"lime")];
    for(const [x,y,z,r] of [[-23,-4,33,8],[-14,6,34,10],[-4,-8,38,9],[9,-8,36,8],[18,5,34,11],[4,10,34,7]]){
      p.push(oval(x,y,z,r,r*.76,4,"red"),oval(x-3,y+1,z+3,3.5,3,2,"sun"));
    }
    return p;
  }
  const breadfruit=[
    rod(0,0,0,1,2,18,3.1,"wood"),rod(1,3,13,11,0,24,2,"umber"),
    rod(0,0,10,-10,-4,19,2,"wood"),oval(-11,-5,21,12,10,10,"moss"),
    oval(10,0,25,12,11,12,"moss"),oval(-3,9,23,13,10,8,"moss"),oval(-3,-1,31,14,12,10,"lime"),
    oval(6,3,36,7,6,6,"moss"),oval(11,10,20,2.4,2.4,3,"lime"),oval(-7,15,22,2,2,3,"lime")];
  const mangoYard=[
    rod(-6,4,0,-10,2,24,3,"wood"),rod(-7,2,12,7,0,24,2,"wood"),
    oval(-16,3,26,13,10,11,"moss"),oval(-8,-4,32,12,14,11,"moss"),
    oval(5,1,26,13,12,12,"moss"),oval(-1,5,34,12,12,9,"lime"),
    oval(11,10,26,2,2,3,"sun"),oval(-16,12,23,2,2,3,"gold"),
    oval(-8,16,7,14,9,7,"moss"),oval(4,16,8,8,9,6,"lime"),oval(15,11,6,9,6,5,"moss")];
  const wildSlope=[
    oval(-19,-2,8,14,12,8,"moss"),oval(-10,8,8,13,12,8,"lime"),
    oval(-6,-6,14,14,16,12,"moss"),oval(13,0,7,19,13,7,"moss"),
    oval(18,3,13,12,9,8,"lime"),rod(22,-8,0,21,-5,22,2,"wood"),
    oval(21,-6,23,8,8,9,"moss"),oval(12,-7,26,9,7,7,"moss"),oval(18,-10,30,10,10,6,"lime")];
  const heliconia=[
    oval(-12,-1,4,9,8,4,"moss"),oval(5,2,6,12,9,6,"moss"),oval(14,1,5,9,11,5,"lime"),
    rod(-11,0,1,-16,0,12,2,"lime"),rod(-8,1,2,-4,0,15,1,"moss"),
    rod(-4,0,13,-6,1,17,1.5,"red"),rod(9,4,8,12,3,13,1.6,"red"),
    rod(14,4,7,19,1,14,1.4,"sun")];
  const churchyard=[
    box(-17,4,1.5,9,4,1.5,"ash"),box(-17,3,3,8,4,1,"iv"),
    box(-24,4,7,1.4,4,5,"sandstoneGray"),oval(-24,4,13,1.4,4,2,"iv"),
    box(11,-7,2,10,5,2,"sandstoneGray"),box(11,-7,5,9,4,1,"iv"),
    box(5,-7,8,2,4,4,"ash"),rod(5,-7,11,5,-7,18,1.25,"iv"),rod(5,-10,15,5,-4,15,1.1,"iv"),
    box(9,12,1,8,4,1,"ash"),box(3,12,4,1.4,3,4,"iv"),oval(3,12,8,1.3,3,2,"iv")];
  const urn=[
    box(0,0,1,9,9,1,"sandstoneGray"),box(0,0,3,7,7,1,"ash"),
    box(0,0,10,6,6,6,"iv"),box(0,6,10,3,1,4,"sandstoneGray"),
    oval(0,7,12,2,1.4,2,"tan"),box(0,0,17,8,8,1,"sandstoneGray"),
    taper(0,0,18,4,5,2,1,"ash"),taper(0,0,22,5,2,4,1,"iv"),
    oval(0,0,27,4,4,2,"iv"),oval(0,0,30,1.7,1.7,2,"sandstoneGray")];

  function oldInfirmary(){
    const p=[box(0,-7,11,26,10,11,"tan"),box(0,10,7,26,2,7,"sandstoneGray"),
      box(0,5,20,26,8,6,"iv"),box(0,-1,26,28,16,1,"iv")];
    for(const x of [-19,-6,6,19]){
      arcade(p,x,10,0,7,4.5,2.2,"tan");
      p.push(box(x,13,20,3.4,1,4,"moss"),box(x,14,20,1.5,1,4,"deepTeal"));
    }
    for(let i=0;i<7;i++)p.push(box(0,-1,27+i,29-i*1.9,17-i*2.5,.8,"redTile"));
    p.push(box(26,0,20,1,4,4,"sea"),box(26,-10,9,1,3,6,"wood"));
    return p;
  }

  const hillHouse=[
    box(3,1,10,24,13,10,"lime"),box(3,0,3,25,14,3,"sandstoneGray"),
    box(3,1,20,28,16,1,"iv"),box(15,15,11,5,1,6,"sky"),
    box(15,16,11,.9,1,6,"foam"),box(-8,14,9,5,1,7,"wood"),
    box(27,1,12,1,5,4,"sea"),box(-3,18,3,15,5,1,"tan"),
    rod(-16,21,4,-16,21,15,1,"iv"),rod(10,21,4,10,21,15,1,"iv"),
    box(-3,18,16,16,6,1,"red"),box(-3,20,14,15,4,1,"red"),
    ...Array.from({length:7},(_,i)=>box(3,0,21+i,29-2*i,17-i*2.4,.85,"clay")),
    taper(-28,3,0,13,4.5,4.5,1,"charcoal"),oval(-28,3,13,5,5,1,"stoneShade")];
  const workshop=[
    box(4,0,10,23,14,10,"steel"),box(3,15,7,13,1,7,"slate"),
    box(-11,16,8,4,1,8,"wood"),box(4,0,21,26,16,1,"cobalt"),
    box(4,3,23,26,11,1,"sky"),box(4,6,25,26,7,1,"sky"),
    box(27,1,10,1,7,4,"deepTeal"),box(-25,-4,6,6,8,6,"tan"),
    box(-25,-4,13,8,9,1,"redTile"),box(-14,19,3,4,3,3,"tea"),
    ...[4,7,10,13].map(z=>box(5,16,z,9,.8,.65,"steel"))];
  const bookshop=[
    box(0,0,12,19,16,12,"lil"),box(0,0,25,21,18,1,"ash"),box(0,-4,28,20,13,2,"berry"),
    box(-9,17,8,5,1,8,"deep"),box(7,16,11,8,1,5,"ice"),box(7,17,11,1,1,5,"iv"),
    box(0,20,18,21,6,1,"iv"),box(0,25,16,21,1,2,"berry"),
    box(19,-6,12,1,3,4,"sky"),box(19,6,12,1,3,4,"sky"),box(-6,22,4,6,3,4,"wood"),
    box(-10,22,9,3,3,1,"sun"),box(-2,21,10,3,3,2,"ice")];
  const coffeeRoom=[
    box(2,-7,9,23,12,9,"redTile"),box(0,-8,18,27,14,1,"tan"),
    box(-11,5,7,5,2,7,"wood"),box(9,5,10,9,1,4,"deepTeal"),
    box(10,6,10,1,1,5,"tan"),box(-2,14,16,24,9,1,"moss"),
    box(-2,17,14,24,6,1,"lime"),box(2,-5,20,28,10,1,"steel"),
    box(2,-1,22,28,7,1,"steel"),box(2,3,24,28,4,1,"ash"),
    rod(-23,21,0,-23,21,14,1.3,"wood"),rod(20,21,0,20,21,14,1.3,"wood"),
    rod(-7,17,0,-7,17,7,1.5,"wood"),oval(-7,17,7,7,7,1,"tan"),
    box(8,18,4,6,4,4,"wood"),box(25,-7,10,1,6,4,"deep")];
  const fruitShed=[
    box(-11,-6,6,14,8,6,"tea"),box(15,-6,4,9,8,4,"wood"),
    box(1,9,3,25,5,3,"tan"),rod(-26,-12,0,-26,-12,22,1.3,"wood"),
    rod(24,-12,0,24,-12,22,1.3,"wood"),rod(-26,16,0,-26,16,17,1.2,"wood"),
    rod(24,16,0,24,16,17,1.2,"wood"),
    ...Array.from({length:6},(_,i)=>box(-1,-12+5.5*i,23-i,29,3,1,"clay")),
    oval(-15,9,9,8,5,4,"gold"),oval(1,9,8,7,4,3,"moss"),
    oval(14,10,9,6,5,4,"lime"),taper(-28,24,0,6,4,6,1,"wood"),oval(-28,24,6,5,5,2,"red"),
    box(-5,21,3,14,6,3,"wood"),box(-3,24,6,16,3,1,"tan"),
    oval(-13,22,10,5,5,4,"sun"),oval(-5,22,10,4,4,4,"red"),
    oval(4,24,9,5,4,3,"gold"),oval(12,23,9,4,4,3,"moss"),
    taper(24,23,0,7,5,8,.77,"tea"),oval(25,23,7,7,5,2,"lime"),
    rod(24,24,9,19,25,13,2,"gold"),rod(25,22,9,27,20,14,2,"sun")];
  const blueGables=[
    box(-12,0,15,14,18,15,"sky"),box(12,2,12,11,16,12,"ice"),
    box(-12,18,20,8,1,5,"iv"),box(-12,19,20,6,1,4,"deepTeal"),
    box(-12,20,20,1,1,4,"iv"),box(12,18,10,7,1,8,"wood"),
    box(-7,18,8,5,1,8,"slate"),box(-25,-9,18,1,4,5,"iv"),
    box(-26,-9,18,1,3,4,"cobalt"),box(-26,7,15,1,3,5,"deep"),
    box(-12,20,14,16,5,1,"iv"),box(-12,0,29,16,20,1,"iv"),
    ...Array.from({length:9},(_,i)=>box(-12,0,30+i,16-1.8*i,20,1,"steel")),
    ...Array.from({length:7},(_,i)=>box(12,2,25+i,13-i*1.9,17,1,"cobalt")),
    box(23,2,12,1,5,4,"deepTeal"),box(14,22,4,4,3,4,"tan")];
  const oldGrocery=[
    box(0,1,13,30,15,13,"iv"),box(0,17,10,29,1,7,"deepTeal"),
    box(-11,18,8,6,1,8,"tea"),box(0,2,27,32,18,1,"red"),
    box(-7,-4,30,24,10,2,"redTile"),box(27,0,29,3,13,2,"redTile"),
    box(0,20,20,31,6,1,"sun"),box(0,26,18,31,1,2,"red"),
    box(-30,0,11,1,6,5,"deep"),box(30,-7,11,1,4,6,"cobalt"),
    box(30,6,11,1,4,6,"cobalt"),box(12,21,5,10,3,5,"wood"),
    oval(8,22,10,5,3,2,"gold"),oval(17,22,10,4,3,3,"moss")];

  const footwall=[
    box(0,0,2,33,2,2,"stoneShade"),box(0,0,5,33,2.2,1,"sandstoneGray"),
    ...[-31,-16,0,16,31].flatMap(x=>[box(x,0,6,1.4,2.3,6,"sandstoneGray"),box(x,0,12,2,3,1,"iv")]),
    rod(-32,0,10,32,0,10,.85,"bronze")];
  const shadeBench=[
    box(1,0,5,15,3,1,"wood"),box(1,-3,9,15,1,3,"tea"),box(-10,0,2,2,3,2,"bronze"),
    box(12,0,2,2,3,2,"bronze"),taper(23,0,0,6,4,6,1,"clay"),oval(22,-1,8,6,6,5,"moss")];
  const islandVan=[
    box(-1,0,7,18,8,5,"iv",2),box(-4,0,13,15,8,5,"foam",2),
    box(11,0,12,2,7,3,"deepTeal"),box(15,0,8,3,7,2,"iv"),
    box(-3,0,17,15,7,1,"sky"),box(17,0,6,1,6,1,"slate"),
    ...[-8,8].flatMap(y=>[box(-2,y,9,16,1,1,"sea"),
      ...[-13,-5,4].map(x=>box(x,y,13,3.2,1,2,"deepTeal")),
      ...[-11,10].map(x=>oval(x,y,3,3,1.5,3,"charcoal"))])];


  function lowerYard(){
    // ミドル通り裏手の箱詰め場。片流れの軒下に木箱と簀を置く。
    const p=[box(5,-8,6,21,9,6,"wood"),box(-20,-10,8,8,9,8,"sandstoneGray"),
      box(-4,12,4,14,4,4,"tea"),box(16,9,6,6,7,6,"tan"),
      box(-20,-10,17,9,11,1,"steel"),rod(-12,16,0,-12,16,16,1.4,"wood"),
      rod(22,16,0,22,16,16,1.5,"wood"),rod(20,-15,12,20,-15,22,1.5,"wood"),
      rod(-9,-15,12,-9,-15,22,1.5,"wood")];
    for(let i=0;i<8;i++)p.push(box(6,-16+i*5,23-i,21,2.8,1,"redTile"));
    for(const x of [-19,-6,7])p.push(box(x,24,3,5,4,3,"wood"),box(x,24,6,5.5,4.5,1,"tan"));
    p.push(oval(-19,24,8,4,3,2,"sun"),oval(-6,24,8,4,4,3,"lime"));
    return p;
  }
  function haberdashery(){
    const p=[box(0,0,13,17,20,13,"sun"),box(0,2,26,19,24,.9,"iv"),
      box(-15,0,10,2,20,10,"clay"),box(0,20,8,12,1,8,"deepTeal"),
      box(-8,21,9,3,1,7,"sky"),box(9,21,9,3,1,7,"sea"),
      box(-2,25,18,20,5,1,"tea"),box(-2,28,16,20,2,1,"clay")];
    for(let i=0;i<8;i++)p.push(box(0,1,28+i,20-i*2.45,22,.8,"redTile"));
    for(const y of [-13,0,13])p.push(box(-17,y,13,1,5,6,"iv"),
      box(-18,y,13,1,4,5,"sea"),box(-19,y,13,.8,.8,6,"iv"));
    for(const x of [-16,14])p.push(rod(x,28,0,x,28,15,1.2,"wood"));
    p.push(box(-7,27,6,6,3,6,"berry"),box(7,26,5,4,3,5,"lil"),
      box(17,-9,8,1,5,8,"iv"),box(18,-9,7,1,4,7,"wood"),
      box(17,9,15,1,5,5,"iv"),box(18,9,15,1,4,4,"deepTeal"),
      box(19,9,15,.7,1,4,"sea"),box(17,0,3,1,19,1,"clay"),
      box(-6,-20,13,6,1,5,"iv"),box(-6,-21,13,5,1,4,"sea"),
      box(-6,-22,13,1,1,4,"wood"),box(7,-20,8,4,1,8,"deep"),
      box(6,-25,3,7,4,3,"tea"),box(8,-25,7,5,3,1,"sky"),
      box(12,-26,10,2,3,2,"pink"));
    return p;
  }
  const balconyHouse=[
    box(0,4,11,24,12,11,"moss"),box(-1,0,25,28,17,8,"foam"),
    box(0,-10,17,30,13,1,"tea"),box(0,0,33,30,20,1,"iv"),
    ...Array.from({length:7},(_,i)=>box(0,0,34+i,30-i*2,20-i*3,1,"sea")),
    ...[-20,-6,10,21].flatMap(x=>[box(x,-17,26,3,1,4,"deepTeal"),
      box(x,17,26,3,1,5,"deepTeal"),box(x,18,26,.7,1,4,"iv")]),
    box(10,16,8,7,1,8,"wood"),box(-11,16,10,5,1,5,"tan"),
    box(-8,-8,8,5,1,8,"umber"),box(9,-8,9,7,1,4,"deep"),
    rod(-29,-22,24,29,-22,24,1,"iv"),box(27,3,25,1,5,4,"slate"),
    ...[-28,-14,0,14,28].map(x=>rod(x,-22,0,x,-22,24,1.1,"wood"))];
  const yardOrchard=[
    rod(-11,0,0,-14,-4,28,2.5,"wood"),rod(-12,-1,14,0,4,23,2,"wood"),
    rod(16,7,0,17,7,17,2,"umber"),oval(-18,-4,24,13,10,10,"moss"),
    oval(-10,-7,30,12,10,9,"lime"),oval(-3,7,26,13,10,9,"moss"),
    oval(17,9,19,13,12,11,"lime"),oval(12,-2,19,8,9,9,"moss"),
    oval(-9,18,5,8,7,5,"moss"),oval(-13,17,9,5,5,3,"pink"),oval(1,20,5,7,5,5,"lime")];
  const coconutStack=[
    box(-4,-9,4,14,4,4,"tan"),box(-4,-9,9,14,4,1,"tea"),
    oval(-14,-8,11,3.5,3,3,"moss"),oval(-7,-8,12,3.5,3.5,3.5,"lime"),
    oval(0,-9,11,3.5,3,3,"lime"),oval(7,-8,12,3.5,3,3.5,"moss"),
    taper(10,6,0,9,5,7,1,"wood"),oval(10,6,9,7,7,2,"tan"),
    oval(8,3,11,3,3,3,"tea"),oval(12,8,12,3,3,3,"wood"),
    rod(-14,5,0,-14,5,12,1.6,"bronze"),oval(-14,6,1,5,5,1,"charcoal"),
    oval(-14,6,13,7,7,1,"steel"),oval(-13,6,15,4,4,3,"moss")];


  const bananaStand=[
    rod(-12,5,0,-10,2,29,3,"moss"),rod(8,0,0,13,-5,24,2.6,"moss"),
    rod(-11,2,25,-21,-3,38,2.3,"lime"),rod(-20,-3,38,-30,-7,34,2.8,"lime"),
    rod(-10,2,27,1,5,40,3.1,"moss"),rod(-1,4,39,5,5,36,3.1,"lime"),
    rod(-10,3,23,-18,15,31,2.3,"moss"),rod(-18,15,31,-26,18,23,2.6,"moss"),
    rod(-9,3,32,-7,-2,43,2,"lime"),rod(14,-5,23,24,0,31,3.3,"lime"),
    rod(23,0,31,31,3,23,3.4,"lime"),rod(14,-4,21,11,-17,33,2.9,"moss"),
    rod(11,-17,33,5,-22,28,3,"moss"),rod(11,-4,21,7,8,31,2.8,"moss"),
    rod(7,8,31,4,19,22,2.9,"lime"),oval(-6,6,21,4,3,6,"gold"),
    oval(-7,6,14,2,2,3,"berry"),oval(5,3,5,13,12,5,"moss"),oval(-15,5,4,15,11,4,"lime")];
  const roaster=[
    box(0,0,6,20,9,6,"clay"),box(0,0,12,21,10,1,"iv"),
    box(-1,-12,5,20,2,5,"wood"),box(-15,-8,13,2,3,7,"redTile"),
    oval(-4,3,16,6,5,3,"charcoal"),oval(-4,3,18,4,4,1.5,"sun"),
    oval(9,0,16,4,5,4,"moss"),oval(14,6,15,4,3,3,"lime"),
    rod(-18,-9,9,-18,-9,30,1.4,"wood"),rod(17,-9,11,17,-9,30,1.4,"wood"),
    box(0,-6,29,23,8,1,"sea"),box(0,4,27,23,5,1,"moss"),
    rod(-19,9,12,-19,9,27,.9,"tan"),rod(19,9,12,19,9,27,.9,"tan")];
  function cooperage(){
    const p=[box(-5,0,11,23,15,11,"clay"),box(-4,0,2,24,16,2,"sandstoneGray"),
      box(-18,15,11,5,1,7,"deepTeal"),box(-3,15,9,5,1,8,"wood"),
      box(12,15,12,3,1,4,"slate"),box(17,0,10,1,6,5,"bronze"),
      box(-5,0,21,25,17,1,"iv"),box(20,-6,7,8,9,7,"tan"),box(22,-6,15,9,10,1,"steel")];
    for(let i=0;i<9;i++)p.push(box(-5,0,22+i,25,18-2*i,.8,"redTile"));
    for(const [x,y] of [[22,11],[14,21],[25,22]])p.push(taper(x,y,0,10,4,5,1,"tea"),
      oval(x,y,7,5.2,5.2,.8,"bronze"),oval(x,y,10,5,5,.8,"tan"));
    return p;
  }
  const yellowAnnex=[
    box(0,1,8,29,14,8,"iv"),box(0,0,16,31,17,1,"gold"),
    box(0,1,22,30,15,5,"sun"),box(0,1,28,32,18,1,"ash"),
    box(-6,3,30,20,8,1,"steel"),box(24,-1,33,4,6,4,"foam"),
    box(-20,15,7,5,1,7,"charcoal"),box(0,15,6,7,1,6,"sea"),
    ...[-23,-11,1,13,24].map(x=>box(x,17,22,3,1,3,"deepTeal")),
    box(30,0,22,1,7,3,"deepTeal"),box(29,3,8,1,8,5,"sea"),
    box(-3,20,14,25,4,1,"red"),rod(-25,23,0,-25,23,14,1.3,"wood"),
    rod(20,23,0,20,23,14,1.3,"wood")];
  const highGrove=[
    rod(-11,1,2,-15,-4,21,3,"wood"),rod(12,-2,0,15,3,24,2.1,"wood"),
    oval(-13,-3,22,19,14,12,"moss"),oval(9,4,27,14,13,13,"moss"),
    oval(15,5,28,10,11,11,"lime"),oval(-7,-6,32,8,8,7,"lime"),
    oval(21,-6,19,12,11,8,"moss"),oval(-7,6,16,16,11,10,"moss"),
    oval(-14,3,4,13,7,4,"moss"),oval(11,8,5,11,9,5,"lime")];
  const fishersCourt=[
    box(7,-6,9,20,10,9,"ash"),box(7,-6,18,22,12,1,"foam"),
    box(-17,-5,7,9,12,7,"clay"),box(-18,-6,15,10,14,1,"redTile"),
    box(3,5,6,6,1,6,"deepTeal"),box(18,5,11,4,1,5,"sky"),
    box(-10,15,5,13,4,5,"steel"),box(-11,16,10,13,5,1,"ice"),
    box(17,13,5,8,7,5,"cobalt"),box(17,13,11,9,8,1,"iv"),
    ...Array.from({length:6},(_,i)=>box(7,-6,19+i,22,13-2*i,.8,"sky")),
    box(27,-7,9,1.2,5,6,"slate"),box(-26,-4,8,1,4,5,"wood")];


  // ミドル通り南側では荷車の平床にバナナの房を立てかける。
  function bananaCart(){
    const p=[box(-2,0,8,21,10,1.5,"tea"),box(-3,0,10,20,9,1,"tan"),
      box(-24,0,12,1,11,5,"wood"),box(-3,-10,11,22,1,3,"wood"),
      rod(-8,-13,5,-8,13,5,1.2,"bronze"),
      rod(14,-8,8,31,-8,11,1.3,"wood"),rod(14,8,8,31,8,11,1.3,"wood"),
      box(14,0,4,2,4,4,"wood"),rod(-20,-3,10,-12,-4,23,2,"moss")];
    for(const y of [-12,12])p.push(oval(-8,y,5,5,1.5,5,"charcoal"),oval(-8,y+1,5,3,1.5,3,"steel"));
    for(const [x,y,z,d] of [[-12,-5,20,6],[-16,-1,16,8],[-10,2,13,9],[7,-4,13,7],[10,4,13,6]]){
      p.push(rod(x,y,z,x+d,y+3,z-2,1.9,"gold"),rod(x+d,y+3,z-2,x+d+1,y+4,z+1,1.6,"sun"),
        rod(x,y,z,x-d*.46,y+6,z+2,1.8,"gold"));
    }
    return p;
  }
  const produceStall=[
    box(-1,-3,8,27,10,2,"wood"),box(-1,4,11,27,3,1,"tan"),
    box(-24,-3,4,2.2,9,4,"tea"),box(22,-3,4,2.2,9,4,"tea"),
    rod(-26,-11,0,-26,-11,27,1.3,"wood"),rod(24,-11,0,24,-11,27,1.3,"wood"),
    box(-1,-13,27,29,6,1,"red"),box(-1,-6,25,29,3,1,"apr"),
    box(-1,-3,23,29,1,2,"red"),
    ...[-24,-12,0,12,24].map(x=>box(x,-3,23,3,1,2,"iv")),
    oval(-18,-2,13,8,6,4,"moss"),oval(-20,4,15,4,4,4,"lime"),
    oval(-12,3,15,4,4,4,"lime"),oval(-1,1,13,6,5,3,"red"),
    oval(-2,-3,17,5,4,3,"sun"),oval(5,2,15,4,4,3,"red"),
    ...[12,20].flatMap(x=>[oval(x,0,16,3.5,3.5,5,"sun"),
      rod(x,0,19,x-2,1,24,1.4,"moss"),rod(x,0,19,x+3,2,23,1.2,"lime")]),
    taper(-15,15,0,7,5,8,.85,"tea"),oval(-16,15,7,7,5,2,"wood"),
    rod(-18,13,9,-13,15,12,2,"tan"),rod(-16,18,8,-12,17,10,2,"clay"),
    taper(4,15,0,6,5,7,1,"tan"),oval(4,15,6,6,6,2,"moss"),
    oval(1,15,9,3,3,3,"red"),oval(7,16,9,3,3,3,"sun")];
  const marketBaskets=[
    taper(-13,1,0,7,6,9,1,"tea"),oval(-13,1,7,8,8,2,"tan"),
    oval(-17,0,10,3,4,3,"lime"),oval(-9,3,10,3,4,3,"moss"),oval(-12,-3,10,3,3,4,"lime"),
    taper(5,-3,0,8,5,7,1,"tan"),oval(5,-3,8,7,7,2,"tea"),
    rod(1,-5,9,7,-1,12,2,"clay"),rod(4,1,10,10,-4,12,2,"wood"),
    taper(16,6,0,6,4,6,1,"tea"),oval(16,6,6,6,6,2,"red"),oval(13,3,9,4,3,3,"gold"),
    box(-1,12,3,8,5,3,"wood"),oval(-2,12,6,8,4,2,"berry"),
    rod(-8,13,9,-2,14,11,1.4,"moss"),rod(1,12,8,4,13,10,1.6,"lime")];
  const memorialShrubs=[
    oval(-18,3,5,13,10,5,"moss"),oval(-8,-3,9,12,10,9,"moss"),
    oval(8,3,5,11,11,5,"lime"),oval(18,1,6,12,9,6,"moss"),
    oval(-23,4,8,4,5,3,"pink"),oval(-12,-4,15,6,4,3,"berry"),
    oval(-3,-2,12,6,6,4,"pink"),oval(11,6,8,5,4,4,"red"),
    oval(20,5,9,5,4,3,"apr"),oval(-7,3,14,4,5,2,"gum")];

  const fort=assumption();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:17,key:"kingstown",place:"セントビンセント及びグレナディーン諸島",
    name:"キングスタウンの石のアーチと土曜市",
    site:"セントビンセント島・キングスタウンのグレンヴィル通りとミドル通り",
    landmark:"聖母被昇天大聖堂",
    description:"黒い火山岩の聖母塔と白い聖ジョージ聖堂が、ノース・リバー通りを挟んで並ぶ。土曜の朝は、商家の二階を支える石のアーチをくぐり、石畳の小路を抜けると、青果の売り台にバナナやパイナップルが山と積まれている。",
    sources:[
      ["OpenStreetMap｜ノース・リバー通り沿いの建物外形と交差点","https://www.openstreetmap.org/way/386076226#map=17/13.1561/-61.2273"],
      ["Kingstown street map｜グレンヴィル通りからミドル通りへ下る小路","https://forum.auf-eigene-faust.de/wcf/attachment/752-kingstown-map2-pdf/#page=1"],
      ["National Parks, Rivers and Beaches Authority｜三つの教会の屋根・鐘楼と改築","https://nationalparks.gov.vc/nationalparks/images/brochures/Cruising_SVG.pdf#page=23"],
      ["Churches of St. Vincent and the Grenadines｜二聖堂の塔、窓、墓域の見え方","https://pfwpproject.wordpress.com/wp-content/uploads/2018/07/st-vincent-and-the-grenadines-165.pdf#page=16"],
      ["Scarboro Missions｜聖母塔の頂飾りと低層の回廊","https://www.scarboromissions.ca/wp-content/uploads/2018/11/Moments-in-History-Part-2.pdf#page=25"],
      ["My Travel Notions｜火山岩の壁と両教会間の眺望","https://mytravelnotions.com/st-vincent-and-the-grenadines-the-capital-of-kingstown-the-mesopotamia-valley/"],
      ["Caribbean & Co.｜中庭を囲む三翼と土曜の青果市場","https://www.caribbeanandco.com/things-to-do-in-st-vincent/"],
      ["Encircle Photos｜聖母塔の上部と見晴らし台","https://www.encirclephotos.com/image/madonna-tower-of-assumption-cathedral-in-kingstown-saint-vincent/"],
      ["David Stanley｜学校・聖母被昇天大聖堂・聖ジョージ聖堂の順序","https://www.flickr.com/photos/davidstanleytravel/53158381943"],
      ["Anglican Diocese of the Windward Islands｜聖ジョージ聖堂の塔と翼廊","https://www.anglicanswi.org/about-st-georges-cathedral/"],
      ["Kingstown Methodist Church｜ポーチの手すりと三つの十字架","https://kingchatmethodist.com/churches/"],
      ["The Vincentian｜議場と裁判所の旧庁舎の外観","https://thevincentian.com/thevincentianpdf-09-06-22.pdf#page=1"],
      ["Island Resources Foundation｜石造一階と張り出した木造二階","https://www.irf.org/wp-content/uploads/2015/10/StVincentGrenadinesEnvironmentalProfile.pdf#page=32"],
      ["Demerara Mutual｜グレンヴィル通り65番地のアーチ","https://demeraramutual.com/wp-content/uploads/2022/12/2012-Financial-Report.pdf#page=21"],
      ["Kingstown Board｜赤い屋根の工芸市場、中央市場と果物の棚","https://transport.gov.vc/transport/images/stories/PDF/122-Newsletter_editionfinal.pdf#page=4"],
      ["Searchlight｜旧市街の通りごとの用途と樹木","https://www.searchlight.vc/our-readers-opinions/2014/01/10/historical-notes-st-vincent-and-the-grenadines-13/"],
      ["iWitness News｜アーチのある側と石畳、売り台と荷車","https://www.iwnsvg.com/2020/01/26/this-lil-vincy-went-to-town/"],
      ["Searchlight｜路上の野菜と根菜の売り場","https://www.searchlight.vc/news/2020/02/07/covered-accommodation-soon-for-kingstown-market-vendors/"],
      ["Searchlight｜露店移転前の商いの範囲","https://www.searchlight.vc/front-page/2022/07/22/sweep-up-for-city-vending/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("assumption",fort,heading);
      function put(name,parts,u,v,size,turn=0){
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      }

      // ノース・リバー通り。前庭から通りの向こうの墓域へ視線を抜く。
      put("infirmary",oldInfirmary(),...grenville.lot(-188,-94,1.48));
      put("west-garden",mangoYard,-209,176,1.65,32);
      put("heliconia",heliconia,19,230,1.14,6);
      put("breadfruit",breadfruit,-46,228,1.41);
      put("st-george",stGeorge(),...grenville.lot(350,-331,1.62));
      put("memorial-urn",urn,222,-261,1.38,90);
      put("churchyard",churchyard,262,-331,1.27,90);
      put("cemetery-wall",footwall,258,-232,1.68,90);
      put("palm",royalPalm(),445,-281,1.48);
      put("court-bench",shadeBench,434,-220,1.19,90);

      // ポールズ通りは坂の途中に市場の前庭を持つ。旧裁判所は下の街路に面する。
      put("garden-flame",flamboyant(),504,-360,1.79,89);
      put("slope",wildSlope,462,-478,1.53,90);
      put("lime-house",hillHouse,565,-477,1.33,90);
      put("workshop",workshop,632,-585,1.47,90);
      put("blue-gables",blueGables,635,-276,1.61,90);
      put("coffee-room",coffeeRoom,548,-249,1.31,90);
      put("mcintosh-market",mcIntosh(),814,-484,1.37,90);
      put("courthouse",courtHouse(),...grenville.lot(935,-350,1.75));
      put("route-van",islandVan,810,-229,1.25,90);
      put("books",bookshop,1127,-258,1.42,90);

      // ヒギンソン通りの両側から、鐘楼と石灰岩の歩廊、張り出し窓の商家へ。
      put("timber-lodge",timberLodge(),...middle.lot(49,-98,1.55));
      put("drapers",drapers(),...middle.lot(161,-98,1.56));
      put("corner-store",cornerStore(),...middle.lot(260,-100,1.52));
      put("methodist",chapel(),...grenville.lot(441,321,1.52));
      put("limestone-arcade",limestoneArcade(),...middle.lot(555,-94,1.65));
      put("provisions",provisions(),...middle.lot(667,-96,1.56));
      put("print-works",printWorks(),...middle.lot(782,-105,1.59));
      put("grocers",oldGrocery,...middle.lot(901,-112,1.52));
      put("packing-yard",lowerYard(),...higginson.lot(538,99,1.62));
      put("cloth-shop",haberdashery(),...higginson.lot(525,-97,1.46));
      put("balcony",balconyHouse,...middle.lot(571,110,1.46));
      put("orchard",yardOrchard,182,650,1.91,57);
      put("coconut-seller",coconutStack,751,558,1.44,90);
      put("banana-cart",bananaCart(),679,568,1.48,90);
      put("papayas",produceStall,844,561,1.58,90);
      put("market-baskets",marketBaskets,1086,353,1.72,90);
      put("shrub-border",memorialShrubs,32,-212,1.29,90);
      put("plantains",bananaStand,444,691,1.74,90);
      put("roasted-breadfruit",roaster,667,687,1.44,90);
      put("coopers",cooperage(),467,851,1.73,90);
      put("annex",yellowAnnex,1283,-82,1.58,90);
      put("hill-canopy",highGrove,801,-588,1.56,90);
      put("cool-store",fishersCourt,641,855,1.26,90);

      // ベッドフォード通りへの買い物道。道路の中央は空けて歩道に台車を寄せる。
      put("ground-provisions",groundRoots,162,235,1.26,90);
      put("tomato-barrow",fruitBarrow(),255,271,1.13,90);
      put("pineapples",pineappleBoard,1321,65,1.42,90);
      put("street-kitchen",streetKitchen(),647,271,1.21,90);
      put("leaf-greens",greenGrocer(),903,295,1.10,90);
      put("central-market",centralMarket(),1124,285,1.68,90);
      put("fruit-shed",fruitShed,1238,234,1.45,90);

      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"assumption",x,y,scale*fortScale);}};
    }
  },29*fortScale));
})();
