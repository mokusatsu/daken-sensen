"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.81;

  // 南向きの渡り廊下。白い蛇腹の内側を、半円の内輪まで奥へくり抜く。
  function catalina(){
    const a=[box(0,-6,16,34,6,16,"sun"),box(0,-6,26,34,1,7,"iv")];
    for(const sign of [-1,1]){
      const x=sign*27;
      a.push(box(x,-12,12,7,6,12,"gold"),
        box(30*sign,-22,11,5,10,11,"sun"),box(30*sign,-22,2,5,10,2,"tan"),
        box(30*sign,-22,22,5,10,1,"iv"),box(30*sign,-22,24,4,10,1,"gold"),box(x,-7,2,8,7,2,"sandstoneGray"),
        box(x,-6,5,8,6,1,"iv"),box(x,-6,12,7,6,1,"iv"),
        box(x,-5,14,7,6,1,"ash"),box(x,-5,15,7,6,1,"iv"),
        box(32*sign,-5,22,2,6,7,"gold"),box(32*sign,-5,29,3,6,1,"iv"),
        box(32*sign,-5,33,2,6,1,"ash"),box(32*sign,-5,35,2,6,1,"iv"),
        box(31*sign,-5,37,1,2,2,"gold"),oval(31*sign,-5,40,2,2,2,"iv"));
    }
    for(let z=9;z<=32;z++){
      const inside=Math.sqrt(Math.max(0,19*19-(z-10)**2));
      const outside=Math.sqrt(23*23-(z-10)**2);
      a.push(box(0,-6,z,outside,7,.49,"iv"),box(0,-6,z,Math.max(1,outside-1.6),7,.49,"gold"));
      if(z<=29)a.push(box(0,-6,z,inside+1.8,7,.49,"iv"),box(0,-6,z,inside+1.8,3,.49,"sun"),
        box(0,-6,z,inside,10,.49,"void"));
    }
    a.push(box(-34,-7,21,1,3,4,"iv"),oval(-34,-7,25,1,3,3,"iv"),
      box(-34,-7,21,1,2,3,"gold"),oval(-34,-7,24,1,2,2,"gold"),box(-34,-7,17,1,4,1,"iv"),
      box(0,-6,5,19,10,5,"void"),box(0,-6,32,34,7,.7,"ash"),
      box(0,-6,33,35,7,1,"iv"),box(0,-6,35,34,6,1,"gold"),
      box(0,-6,36,34,6,.55,"iv"));
    // 肩の渦巻き、時計の下の壁龕と小さな丸屋根。
    for(const side of [-1,1]){
      a.push(rod(11*side,-5,40,20*side,-5,35,2.3,"sun"),
        rod(11*side,0,41,20*side,0,36,1.2,"iv"),
        oval(20*side,0,37,3,1.5,3,"iv"),oval(20*side,1,37,1,1,1,"tea"),
        oval(side*26,-5,37,1.4,1.4,2,"iv"));
    }
    a.push(box(0,-6,44,12,6,9,"sun"),box(0,-6,44,13,4,8,"gold"),
      oval(-13,-6,45,1,3,5,"iv"),oval(-13,-6,45,1,2,4,"tea"),
      box(-13,-6,40,1,3,1,"iv"),box(0,-6,53,13,7,1,"iv"),
      box(0,-6,55,11,6,1,"gold"),oval(0,-6,55,9,6,4,"iv"),
      oval(0,-6,56,8,5,3,"clay"),rod(0,-6,59,0,-6,62,1,"charcoal"),
      rod(-2,-6,61,2,-6,61,.9,"charcoal"));
    for(const x of [-11,11])a.push(box(x,0,44,1,1,8,"iv"),box(x,0,50,2,1,1,"iv"),
      oval(x,-5,55,1.2,1.2,1.5,"iv"));
    a.push(oval(0,0,35,5,1,3,"iv"),oval(0,1,35,3,1,2,"tea"),box(0,2,33,5,1,.9,"iv"));
    // 文字盤の縁を前壁に埋め、針と目盛りを同じ面に置く。
    for(let dz=-8;dz<=8;dz++){
      const w=Math.sqrt(8.6**2-dz**2);
      a.push(box(0,1,44+dz,w,1,.4,"charcoal"));
      if(Math.abs(dz)<=7)a.push(box(0,2,44+dz,Math.sqrt(7.4**2-dz**2),.4,.4,"iv"));
    }
    for(let i=0;i<12;i++){
      const r=i*Math.PI/6;
      a.push(box(Math.round(6.3*Math.sin(r)),2,44+Math.round(6.3*Math.cos(r)),.5,.44,.5,"umber"));
    }
    a.push(rod(-4,2,49,0,2,44,.88,"ink"),rod(0,2,44,5,2,46,.85,"ink"));
    return a;
  }

  // アルフォンブラは交差点で区切り、北から花籠、葉を組んだ菱、花弁の円環を敷く。
  function alfombra(u,v){
    const y=Math.abs(v);
    if(u>=109&&u<207&&y<41){
      const x=u-158, edge=Math.max(Math.abs(x)*.81,y);
      if(edge>36)return "pine";
      if(edge>32)return "marigold";
      if(x>5&&x<26&&y<22-.31*x)return x<11||x>21?"amaranth":"maize";
      if((x+11)**2+(y-16)**2<120)return y<13?"pollen":"hibiscus";
      if((x+18)**2+y*y<95)return "maize";
      return y<5||Math.abs(x+y)<6?"pine":"iris";
    }
    if(u>273&&u<444&&y<59){
      const x=u-358, edge=Math.max(Math.abs(x)-27,y), d=Math.abs(x)*.69+y;
      if(edge>53)return "pine";
      if(edge>48)return "pollen";
      if(d<10)return "maize";
      if(d<24)return "hibiscus";
      if(d<30)return "pollen";
      if(Math.abs(35-Math.abs(x))+.78*Math.abs(y-23)<14)return "petal";
      if(d<42)return "leaf";
      if(d<48)return "maize";
      if(d>70)return y>33?"amaranth":"marigold";
      return "iris";
    }
    if(u>=528&&u<=694&&y<=63){
      const x=(u-611)*.77,r=Math.hypot(x,y),m=Math.max(Math.abs(x),y);
      if(m>58)return "amaranth";
      if(m>52)return "maize";
      if(r>53)return Math.abs(Math.abs(x)-y)<10?"leaf":"pine";
      if(r>48)return "pollen";
      const rays=Math.cos(8*Math.atan2(y,x));
      if(r<9)return "pollen";
      if(r<20+6*rays)return "marigold";
      if(r<30+4*rays)return "hibiscus";
      if(r<40-7*rays)return "petal";
      return "iris";
    }
  }

  const colors={
    cobble:"#b7aaa2",flint:"#aaa19b",mica:"#c7b7a9",basalt:"#9b928e",seam:"#8e8281",
    sett:"#aa9482",rim:"#d7c7aa",sand:"#d4b591",granite:"#bdae9e",paver:"#c3aa91",
    block:"#ba9473",brick:"#b16c53",courtyard:"#cd986d",chalk:"#e1cba4",path:"#dfbe91",
    lawn:"#98ac62",shade:"#678564",myrtle:"#749352",herb:"#8c9c55",dry:"#b4aa71",
    pine:"#496f63",leaf:"#6f9c6c",iris:"#895984",petal:"#dd8ca2",hibiscus:"#c65065",
    amaranth:"#8b414e",marigold:"#ea8a4f",maize:"#dfad4e",pollen:"#f1d394",
  };
  const {hash,noise}=createFieldTerrainGrid();
  function cobbles(along,across){
    const row=Math.floor(across/10.5), pitch=12+hash(row,51)*8;
    const s=(along+hash(row,23)*24)/pitch, col=Math.floor(s), color=hash(col,row);
    if(s-col<.125)return "basalt";
    return color<.24?"flint":color>.83?"mica":"cobble";
  }
  function sample(u,v){
    const flowers=alfombra(u,v);
    if(flowers)return {z:0,material:flowers};
    const dist=Math.abs(v), fan=Math.max(0,Math.min(1,(u-70)/145));
    const narrowing=Math.max(0,Math.min(1,(u-961)/179));
    const span=38+fan*(v<0?124:136)-narrowing*92;
    const cross=Math.min(Math.abs(u-236),Math.abs(u-486),Math.abs(u-738),Math.abs(u-1118));
    const back=Math.min(Math.abs(v-463),Math.abs(v-811),Math.abs(v+557),Math.abs(v+779));
    const court=u>=770&&u<=1080&&v<=-201&&v>=-511;
    if(court){
      const x=Math.abs(u-925), y=Math.abs(v+356), radius=Math.hypot(x,y);
      if(radius<46)return {z:0,material:radius<39?"granite":"sett"};
      if(Math.max(x,y)>143||radius<56)return {z:0,material:Math.floor(radius/10)%4===0?"rim":"path"};
      const path=Math.min(x,y,Math.abs(x-y)*.82);
      if(path<15||Math.max(x,y)>133)return {z:0,material:path<10?"path":"chalk"};
      if(path<20||radius<65||Math.max(x,y)>129)return {z:3.5,material:"myrtle"};
      return {z:3.5,material:noise(u/38,v/27)>.55?"lawn":"herb"};
    }
    // 第五北大通りの石の縁と、交差点まで続く歩道。
    if(dist<span||cross<22||back<20){
      let stone;
      if(dist<span){
        stone=cobbles(u,v);
        if(cross>25){
          const edge=span-dist;
          if(edge<5)stone="rim";
          else if(edge<12)stone="seam";
          else if(Math.abs(dist-span*.62)<3.2)stone="sett";
        }
      }else if(cross<22){
        stone=cross>17&&back>24?"seam":cobbles(v,u);
      }else stone=back>15?"basalt":cobbles(u,v);
      return {z:0,material:stone};
    }
    if(u<53&&dist>53&&dist<280){
      const earth=noise(u/34,v/41);
      return {z:0,material:earth<.25?"brick":earth>.74?"dry":"block"};
    }
    const verge=(v<0?227:286)-dist-narrowing*123;
    if(verge>0||cross<35||back<32){
      if(verge>0&&verge<60&&u>90&&u<706&&cross>35){
        const corner=verge<12||cross<41, course=Math.floor(u/14);
        const joint=Math.abs((v+(course%2)*11)%25)<3;
        return {z:0,material:corner?"sett":joint?"block":course%2?"sand":"chalk"};
      }
      const offset=(Math.floor(v/14)&1)*10;
      const joint=(u+offset+2000)%22<3.4;
      const color=verge<0?"sand":dist-span<13?"rim":verge<28?"block":joint?"granite":"paver";
      return {z:0,material:color};
    }
    // 西の回廊内の庭と、その南の石の前庭。
    if(u>529&&u<699&&v>500&&v<773){
      const x=Math.abs(u-609),y=Math.abs(v-565);
      if(v>631&&u>653)return {z:3.5,material:Math.floor((u+v)/15)%3?"chalk":"granite"};
      if(x<52&&y<44&&x>8&&y>8)return {z:3.5,material:x>44||y>36?"shade":"lawn"};
      return {z:3.5,material:x<7||y<7?"chalk":"courtyard"};
    }
    const garden=noise(u/101,v/87), patch=noise(u/26,v/31);
    const porch=(v>-435&&v<430&&Math.abs(v)<343)||garden<.38;
    const material=porch?(patch<.2?"brick":garden<.26?"block":"courtyard"):
      patch<.21?"shade":patch>.7?"dry":garden>.55?"lawn":"herb";
    return {z:3.5,material};
  }
  const terrain={
    base:"land",color:colors.cobble,floorColor:colors.cobble,features:[],colors,sample,
    walkableMaterials:new Set(["cobble","flint","mica","basalt","seam","sett","rim","sand","granite","paver","block","chalk",
      "pine","leaf","iris","petal","hibiscus","amaranth","marigold","maize","pollen"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,3,[.72,.84,.93,1,1.08,1.17,1.27]);},
  };

  // Teja de barro の丸い棟瓦。軒の奥行き、寄棟の隅、瓦の向きは棟ごとに取る。
  function tiles(x,y,z,w,d,rise,hip,clay="redTile"){
    const p=[box(x,y,z,w,d,1,"umber")];
    for(let h=1;h<=rise;h++){
      const t=(h-1)/rise;
      p.push(box(x,y,z+h,w-t*hip,d*(1-t),.75,clay));
    }
    p.push(rod(x-w+hip,y,z+rise+1,x+w-hip,y,z+rise+1,1.4,"clay"));
    for(const dir of [-1,1]){
      if(hip>3)p.push(rod(x+dir*(w-hip),y,z+rise+1,x+dir*w,y+d,z+1,1.1,"clay"),
        rod(x+dir*(w-hip),y,z+rise+1,x+dir*w,y-d,z+1,1.1,"tea"));
      for(let u=-w+hip+3;u<w-hip-1;u+=6)
        p.push(rod(x+u,y,z+rise+1,x+u,y+d*dir,z+1,.76,clay==="redTile"?"clay":"tea"));
    }
    return p;
  }
  function reja(x,y,z,w,h,side=1){
    return [box(x,y,z,w+1,.8,h+1,"iv"),box(x,y+side,z,w,.8,h,"deepTeal"),
      ...[-w*.7,0,w*.7].map(dx=>box(x+dx,y+side*2,z,.7,.75,h,"charcoal")),
      box(x,y+side*2,z-h-1,w+2,1.8,1,"sandstoneGray"),box(x,y+side*2,z-1,w,1,.58,"charcoal")];
  }
  function porton(x,y,w,h,shade="umber",side=1){
    const top=h-w;
    return [box(x,y,top/2,w+2,1,top/2,"tan"),oval(x,y,top,w+2,1.4,w+2,"tan"),
      box(x,y+side,top/2,w,1,top/2,shade),oval(x,y+side,top,w,1,w,shade),
      box(x,y+side*2,top/2,.7,.6,top/2,"wood"),box(x,y+side*2,h,1,1,1,"iv")];
  }
  function farol(x,y,z){
    return [rod(x,y,z+2,x,y+5,z+4,.8,"bronze"),box(x,y+5,z,1.8,1.8,3,"charcoal"),
      box(x,y+5,z,2,2,1.5,"gold"),taper(x,y+5,z+2,3,3,.5,1,"charcoal")];
  }

  // 西側の粗石の壁には旧聖堂の三つの高窓、東側は黄色の漆喰が残る別棟。
  const coro=[
    box(0,0,11,34,8,11,"sandstoneGray"),box(-16,0,24,18,8,4,"tan"),
    box(-24,0,28,10,8,3,"sandstoneGray"),box(-20,0,15,14,8,1,"stoneShade"),
    box(13,0,20,20,9,1.5,"iv"),box(13,0,8,20,9,2,"tan"),
    ...porton(-14,8,6,14,"charcoal"),box(-14,10,16,9,2,1,"ash"),oval(-14,11,19,3,1,3,"tan"),
    ...[-29,-21,-13].flatMap(x=>[box(x,8,22,2,1,3,"stoneShade"),oval(x,8,25,2,1,2,"stoneShade")]),
    box(-3,8,8,2,2,8,"stoneShade"),box(33,8,10,1,1,10,"iv"),
    box(-31,8,11,3,1,1,"clay"),box(4,8,15,4,1,1,"tea"),
    box(10,8,4,6,1,1,"tan"),box(20,8,14,5,1,1,"stoneShade"),
    box(11,8,10,4,1,5,"iv"),box(11,9,10,3,1,4,"stoneShade"),
    box(11,10,10,.6,.8,4,"charcoal"),box(11,10,9,3,.8,.7,"charcoal"),
    box(24,8,11,3,1,1,"tan"),box(-27,8,3,4,1,1,"ash"),
    oval(-29,-1,31,4,5,2,"moss"),oval(-21,4,30,5,3,2,"lime"),
  ];
  const anexo=[
    box(0,0,11,34,8,11,"sun"),box(0,0,2,34,8,2,"tea"),
    ...porton(17,8,7,17),...reja(0,8,12,4,5),...reja(-19,8,12,5,5),...farol(28,8,13),
    box(0,0,21,34,9,1,"iv"),...tiles(0,-1,22,34,11,4,0),
    box(-18,12,7,6,1,1,"moss"),oval(-15,12,8,3,1.5,2,"berry"),
  ];
  const huerta=[
    box(0,0,9,31,11,9,"gold"),box(0,0,2,31,12,2,"tan"),box(0,0,18,31,12,1,"iv"),
    box(11,12,7,6,1,7,"wood"),box(-18,12,7,8,1,7,"umber"),...reja(-3,11,10,4,4),
    box(-31,0,7,1,5,7,"deepTeal"),...tiles(0,0,20,33,14,6,8),
    rod(-21,13,3,-23,13,18,1.4,"wood"),oval(-25,13,16,7,4,4,"moss"),
    oval(-17,13,19,9,3,4,"berry"),oval(-9,13,18,4.5,3,2,"pink"),
  ];
  const posada=[
    box(0,0,10,32,17,10,"gold"),box(0,0,2,32,18,2,"clay"),
    box(0,0,20,32,17,1,"iv"),...tiles(0,0,21,34,21,7,14),
    ...porton(14,17,7,16),...reja(-21,17,11,4,5),...reja(-5,17,11,4,5),...farol(2,17,12),
    box(-32,0,10,1,5,5,"deepTeal"),box(-32,0,4,2,7,1,"iv"),
    ...reja(15,-17,11,5,5,-1),...porton(-9,-17,5,15,"wood",-1),
    box(-23,-18,12,3,1,3,"stoneShade"),box(24,-12,26,4,3,5,"iv"),box(24,-12,32,5,4,1,"redTile"),
  ];
  const claustro=[
    box(0,-5,9,33,10,9,"sun"),box(0,-5,1,33,10,1,"sandstoneGray"),
    box(0,9,17,33,7,1.5,"wood"),...tiles(0,-1,19,34,20,7,0),
    ...[-30,-15,0,15,30].flatMap(x=>[box(x,15,8,1.2,1.2,8,"wood"),box(x,15,2,2,2,2,"tan"),
      box(x,15,15,3,1,1,"umber")]),
    ...porton(-17,5,6,14),...reja(8,5,9,5,4),...reja(23,5,9,4,4),
    ...porton(15,-15,6,15,"umber",-1),...reja(-13,-15,10,4,4,-1),
    box(33,-4,7,1,5,7,"tea"),box(33,-4,14,1,6,1,"iv"),
    oval(-24,-17,18,9,4,3,"moss"),oval(-26,-19,19,6,3,2,"pink"),
  ];

  // 第五北大通りに開く町家。裏庭に回ると二階の木廊下、屋上の鉢や窯が見える。
  const concepcion=[
    box(0,-2,12,31,16,12,"red"),box(0,-1,2,31,16,2,"tea"),
    box(-16,-3,25,15,14,4,"red"),box(-16,-1,28,16,16,1,"iv"),
    ...tiles(-16,-2,30,17,19,5,7),...tiles(15,-1,23,17,19,5,0,"clay"),
    ...porton(-17,14,8,19),...reja(3,14,12,4,5),...reja(21,14,12,4,5),...farol(-5,14,15),
    box(-16,15,24,5,1,2,"deepTeal"),box(31,3,10,1,5,6,"umber"),
    box(4,18,7,6,1.5,2,"moss"),oval(2,18,9,4,2,1.6,"red"),
    box(23,18,7,5,1.5,2,"lime"),oval(20,19,8,3,2,1.3,"pink"),
  ];
  const botica=[
    box(0,0,9,31,18,9,"ice"),box(0,0,2,31,18,2,"sea"),
    ...reja(-23,18,10,4.3,4),...reja(-9,18,10,4,4),...porton(13,18,7,15,"deepTeal"),
    box(0,0,18,32,19,1,"iv"),box(0,0,20,31,18,1,"clay"),
    box(0,19,22,32,1,2,"ice"),box(0,19,24,32,1,1,"iv"),
    box(30,0,22,1,18,2,"ice"),box(-31,1,22,1,17,2,"iv"),
    box(-11,-6,23,18,10,3,"tan"),...tiles(-11,-6,26,20,12,4,4),
    box(31,5,9,1,5,5,"deepTeal"),box(31,5,3,2,7,1,"iv"),
    ...farol(24,17,11),oval(18,-7,22,7,5,3,"moss"),oval(21,-3,25,5,5,2,"berry"),
  ];
  const libreria=[
    box(0,-6,12,31,11,12,"iv"),box(0,4,4,31,2,4,"tan"),
    ...tiles(0,-2,23,34,21,8,14,"clay"),box(-24,0,8,7,16,8,"iv"),
    ...reja(-24,16,9,4,5),box(6,5,9,19,1,9,"umber"),
    ...[-7,5,17].flatMap((x,i)=>[box(x,6,9,4,1,7,["redTile","patina","tea"][i]),
      box(x,8,8,4,.8,1,"tan"),box(x,8,13,4,.8,1,"tan")]),
    ...[-15,0,15,30].map(x=>box(x,15,10,1.4,1.4,10,"wood")),
    box(7,15,20,23,1,1,"umber"),box(31,-5,7,1,6,7,"deepTeal"),
    ...farol(-15,15,13),
  ];
  const meson=[
    box(0,0,11,31,16,11,"apr"),box(0,0,2,31,16,2,"clay"),...tiles(0,-1,22,33,20,8,3),
    ...reja(-20,16,12,5,5),...reja(-2,16,12,4,5),...porton(17,16,7,17),
    ...porton(-5,-16,6,15,"deepTeal",-1),...reja(14,-16,11,4,5,-1),
    box(-22,-18,8,5,2,8,"iv"),oval(-22,-17,16,6,5,5,"clay"),
    box(-23,-16,21,2,2,3,"sandstoneGray"),box(-23,-16,24,3,3,1,"redTile"),
    box(-31,-4,9,1,5,4,"deepTeal"),box(-32,-4,4,1,6,1,"tan"),
    box(31,5,10,1,5,4,"deepTeal"),box(31,5,5,2,6,1,"tan"),
  ];
  const sastreria=[
    box(0,0,8,32,15,8,"sea"),box(0,-15,3,32,1,3,"deepTeal"),...tiles(0,0,17,34,18,6,0),
    ...porton(-8,15,6,13),...reja(13,15,9,6,4),box(23,-15,6,5,1,6,"umber"),
    box(-5,-15,10,18,1,4,"deepTeal"),box(-5,-17,4,20,2,2,"wood"),
    box(-14,-18,6,4,1,6,"plum"),box(-6,-18,8,3,1,5,"sun"),box(4,-18,5,5,1,5,"berry"),
    box(-15,-19,4,4,1,1,"pink"),box(4,-19,6,5,1,1,"gold"),
    box(-32,0,6,1,6,6,"wood"),box(-32,0,13,1,8,1,"iv"),
  ];
  const azotea=[
    box(0,0,10,32,18,10,"berry"),box(0,0,2,32,18,2,"tea"),box(0,0,21,33,19,1,"iv"),
    box(0,0,22,31,17,1,"clay"),...reja(-22,18,12,4,5),...porton(6,18,7,16),
    ...reja(20,-18,11,5,5,-1),...reja(4,-18,11,5,5,-1),...porton(-16,-18,6,14,"umber",-1),
    box(31,0,10,1,8,6,"umber"),box(31,0,16,1,10,1,"tan"),box(31,0,5,1,10,1,"iv"),
    box(0,-18,24,32,1,1.5,"iv"),box(31,0,24,1,18,2,"iv"),box(-32,1,8,1,5,5,"deepTeal"),
    box(-13,7,26,15,9,4,"apr"),...tiles(-13,7,29,18,10,4,0),
    oval(15,-9,25,7,6,3,"moss"),oval(12,-10,27,5,4,2,"red"),
  ];
  const cacao=[
    box(0,1,9,32,15,9,"sun"),box(0,2,2,32,15,2,"wood"),...tiles(0,-2,18,33,20,7,9,"clay"),
    ...reja(-16,16,10,6,4),...porton(14,16,7,14,"wood"),
    box(-15,-14,7,7,1,7,"umber"),box(12,-14,8,10,1,5,"stoneShade"),
    ...[-25,-4,25].map(x=>rod(x,-23,0,x,-23,14,1.2,"wood")),
    box(0,-18,16,29,6,1,"redTile"),box(0,-23,15,30,1,1,"tea"),box(11,-19,3,11,4,3,"wood"),
    oval(9,-18,7,5,3,2,"gold"),oval(18,-20,7,3,2,2,"red"),
    box(-32,1,9,1,5,4,"deepTeal"),box(-33,1,10,1,.6,4,"wood"),box(-32,1,5,1.5,6,1,"iv"),
  ];

  // 市庁舎の一続きの二層アーチ。石柱と柱頭の後ろまで空間を取る。
  function ayuntamiento(east){
    const p=[box(0,-7,19,32,11,19,"tan"),box(0,3,17,32,1,17,"sandstoneGray"),
      box(0,-1,38,32,20,1,"tan"),box(0,-3,39,32,16,1,"clay"),
      box(0,-16,41,32,1,2,"iv"),box(0,18,40,32,1,2,"ash"),
      box(0,18,43,32,2,1,"iv"),box(0,10,1,32,10,1,"ash"),
      box(0,10,19,32,10,1,"iv")];
    for(const z of [1,20]){
      p.push(box(0,17,z+14,32,2,4,"tan"));
      for(const x of [-24,-8,8,24]){
        p.push(box(x,4,z+6,4.5,1,6,"umber"),box(x,4,z+13,6,1,1,"ash"));
        for(let h=0;h<7;h++)p.push(box(x,17,z+9+h,Math.sqrt(6.7**2-h**2),3,.56,"void"));
      }
      for(const x of [-32,-16,0,16,32]){
        p.push(rod(x,17,z+1,x,17,z+10,1.75,"iv"),box(x,17,z+2,2,2,1.5,"ash"),
          box(x,17,z+9,2.7,2.7,1,"iv"),box(x,17,z+10,3,3,.68,"sandstoneGray"));
      }
    }
    for(const x of [-24,-8,8,24]){
      p.push(box(x,17,24,6,.8,.8,"wood"),box(x,17,21,6,.8,.8,"wood"));
      for(const dx of [-4,0,4])p.push(box(x+dx,17,22,1,.8,2,"wood"));
    }
    if(east){
      p.push(...tiles(3,-5,41,29,10,4,10),box(31,-4,21,1,16,21,"tan"),
        box(31,0,11,2,8,6,"deepTeal"),box(31,0,28,2,6,5,"umber"));
    }else{
      p.push(box(-32,-5,22,1,14,21,"iv"),box(-32,-5,27,1.5,4,6,"umber"),
        box(-33,-5,20,1,6,1,"ash"),box(-32,-6,9,1.5,5,8,"wood"),
        box(-25,-2,41,3,16,2,"ash"),box(5,-5,40,20,7,1,"redTile"));
    }
    return p;
  }
  const cadenas=[
    box(0,-7,10,31,12,10,"gold"),box(0,6,2,31,1,2,"clay"),
    box(0,-4,20,32,19,1,"iv"),...tiles(0,-1,21,33,21,7,6),
    box(-26,6,8,5,1,8,"wood"),...reja(-10,5,10,5,5),...porton(13,5,6,16),
    ...[-30,-10,10,30].flatMap(x=>[box(x,16,9,1,1,9,"wood"),box(x,16,3,2,2,3,"sandstoneGray"),
      box(x,16,17,4,2,1,"wood")]),
    box(0,16,19,32,2,1,"wood"),box(-31,-5,7,1,6,7,"umber"),box(-31,-5,14,2,7,1,"iv"),
  ];
  // 西のパン売りの回廊。格子のある中庭の壁と通り側の列柱は同じ軒でつながる。
  const panaderas=[
    box(0,-6,10,33,10,10,"gold"),box(0,5,2,33,1,2,"redTile"),box(0,-16,2,33,1,2,"tea"),
    ...tiles(0,0,21,33,21,6,0),box(0,16,19,33,2,1,"umber"),
    ...[-32,-16,0,16,32].flatMap(x=>[box(x,16,9,1.4,1.4,9,"iv"),
      box(x,16,3,2,2,3,"tan"),box(x,16,17,3,2,1,"tan")]),
    ...[-24,-8,8,24].map(x=>box(x,5,8,5,1,8,"umber")),
  ];
  const cafe=[
    ...panaderas,...reja(-21,-16,10,4,5,-1),...reja(-7,-16,10,4,5,-1),
    ...porton(19,-16,8,16,"deepTeal",-1),box(33,-4,8,1,5,8,"wood"),
    box(-22,-19,6,6,2,1,"moss"),oval(-24,-19,9,4,2,2,"berry"),
    box(20,0,27,3,3,5,"tan"),box(20,0,32,4,4,1,"redTile"),
  ];
  const panaderia=[
    ...panaderas,box(0,-17,11,33,1,9,"apr"),box(0,-18,7,8,1,7,"umber"),
    box(-21,-18,9,6,1,4,"deepTeal"),box(21,-18,9,6,1,4,"deepTeal"),
    box(0,-20,15,28,4,1.8,"redTile"),box(0,-21,4,21,3,3,"wood"),
    ...[-15,0,13].map(x=>oval(x,-22,8,5,3,2,"gold")),
  ];
  const portalSur=[
    ...panaderas,box(0,-17,11,33,1,9,"iv"),
    ...porton(-18,-18,7,16,"umber",-1),...reja(2,-18,10,4,4,-1),...reja(20,-18,10,5,4,-1),
    box(-32,-5,9,1,6,7,"deepTeal"),box(-32,-5,2,2,9,1,"tan"),
    oval(-18,-17,21,14,5,4,"moss"),oval(-11,-19,20,8,5,3,"berry"),oval(-23,-19,18,6,5,3,"pink"),
  ];
  const catedral=[
    box(0,-12,15,32,19,15,"iv"),box(0,4,18,34,6,18,"iv"),
    box(0,5,40,19,5,6,"iv"),oval(0,5,46,10,5,6,"iv"),
    box(0,8,3,34,4,3,"ash"),box(0,8,25,34,5,1,"ash"),box(0,8,36,34,5,1,"ash"),
    box(0,8,45,19,4,1,"ash"),...porton(0,11,7,20),
    ...porton(-23,11,5,16),...porton(23,11,5,16),
    ...[-31,-16,-10,10,16,31].flatMap(x=>[box(x,13,16,1.5,2,12,"iv"),box(x,13,23,2.4,3,1,"ash"),
      box(x,13,31,1.5,2,5,"iv")]),
    ...[-23,0,23].flatMap(x=>[oval(x,11,31,4,1.5,5,"sandstoneGray"),
      rod(x,13,28,x,13,32,1.5,"iv"),oval(x,13,34,1,1,1.5,"iv")]),
    ...[-31,-15,15,31].map(x=>taper(x,7,37,6,2.5,.8,1,"iv")),
    rod(0,5,50,0,5,56,1,"umber"),rod(-3,5,54,3,5,54,1,"umber"),
    oval(0,-19,29,15,15,11,"ash"),taper(0,-19,39,7,4,3,1,"iv"),
  ];
  const sirenas=[
    oval(0,0,1,30,30,1.8,"sandstoneGray"),oval(0,0,3,28,28,2,"tan"),
    oval(0,0,5,27,27,1.5,"iv"),oval(0,0,6,24,24,1,"sea"),
    taper(0,0,6,8,10,7,1,"sandstoneGray"),taper(0,0,14,8,6,5,1,"tan"),
    taper(0,0,22,3,5,11,1,"sandstoneGray"),taper(0,0,25,2,12,12,1,"iv"),
    oval(0,0,27,10,10,1,"sea"),taper(0,0,28,6,3,1.8,1,"tan"),oval(0,0,34,2.5,2.5,2,"iv"),
  ];
  const springs=[];
  for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
    sirenas.push(oval(7*x,7*y,14,3,3,5,"tan"),oval(8*x,8*y,18,2.4,2.4,3,"ash"),
      rod(8*x,8*y,11,12*x,12*y,9,2,"sandstoneGray"),oval(11*x,11*y,15,2,2,1.2,"tan"));
    springs.push([[12*x,12*y,15],[15*x,15*y,15.5],[18*x,18*y,13],[21*x,21*y,7]]);
  }

  // 第六北大通りの旧イエズス会施設。欠けた正面の後ろは屋根のない身廊。
  const templo=[
    box(-28,-6,9,3,26,9,"tea"),
    box(28,-6,12,3,26,12,"sandstoneGray"),box(0,17,15,31,5,15,"tan"),
    box(4,17,32,20,5,6,"tan"),box(14,17,39,7,4,3,"clay"),
    box(-4,17,38,6,3,3,"sandstoneGray"),box(-12,17,38,4,3,1,"tea"),
    box(-24,17,29,6,4,3,"clay"),box(0,17,7,7,7,8,"void"),
    ...[-24,-13,12,23].flatMap(x=>[box(x,24,14,2,3,14,"sandstoneGray"),
      box(x,24,4,3,4,4,"tan"),box(x,24,22,3,4,1.3,"iv"),
      box(x,23,27,1.5,2,5,"tea")]),
    ...[-18,18].flatMap(x=>[oval(x,22,12,3,1,5,"stoneShade"),oval(x,22,26,3,1,4,"wood")]),
    box(0,23,22,25,1,1,"ash"),box(4,23,32,16,1,1,"iv"),
    oval(0,22,28,5,1,4,"wood"),oval(0,23,28,3,1,2,"stoneShade"),
    box(-28,18,7,5,10,7,"stoneShade"),box(-28,25,5,5,8,5,"tan"),
    box(-29,-13,21,3,8,5,"clay"),box(28,-3,25,3,6,4,"tea"),
    box(29,15,30,2,3,4,"tan"),box(-29,7,20,2,5,3,"sandstoneGray"),
    oval(-26,2,20,4,5,2,"moss"),oval(18,19,42,4,3,2,"moss"),
  ];
  for(let z=14;z<=20;z++)templo.push(box(0,17,z,Math.sqrt(7.2**2-(z-14)**2),6,.6,"void"));
  const galeria=[
    box(0,-7,14,32,7,14,"iv"),box(0,5,14,33,8,1,"wood"),
    box(0,11,10,33,1,3,"iv"),box(0,11,24,33,1,4,"iv"),
    ...[-31,-16,0,16,31].flatMap(x=>[box(x,11,8,1.5,1.5,8,"iv"),box(x,11,21,1,1,7,"wood"),
      box(x,11,16,2,2,1,"umber")]),
    ...[-23,-8,8,23].flatMap(x=>[box(x,0,5,4,1,5,"wood"),box(x,0,19,4,1,5,"ice")]),
    box(0,12,18,32,1,1,"wood"),...tiles(0,0,28,34,16,6,4),
    box(-32,-7,17,1,5,3,"deepTeal"),box(32,-7,10,1,4,6,"umber"),box(32,-7,17,1,6,1,"tan"),
    box(0,-14,3,32,1,3,"sandstoneGray"),box(0,-14,16,32,1,1,"tan"),
    box(0,-15,26,32,2,1,"wood"),...porton(-10,-15,6,14,"umber",-1),
    ...reja(11,-15,10,4,4,-1),...reja(24,-15,10,3,4,-1),...reja(-24,-15,10,3,4,-1),
    ...[-24,-10,11,24].flatMap(x=>[box(x,-15,21,3,1,3,"deepTeal"),
      box(x,-16,21,.75,.8,3,"wood"),box(x,-16,18,4,2,.8,"tan")]),
    box(-10,-17,16,10,3,1,"redTile"),
  ];
  for(const x of [-23,-8,8,23])for(let z=7;z<=12;z++)
    galeria.push(box(x,11,z,Math.sqrt(5.7**2-(z-7)**2),2,.58,"void"));

  const jacaranda=[
    rod(0,0,0,3,0,17,3.4,"wood"),rod(3,0,14,14,3,30,2.3,"wood"),
    rod(4,0,17,-11,0,25,2.5,"wood"),rod(-9,0,24,-19,-4,29,1.5,"wood"),
    rod(-3,0,19,-7,9,29,1.7,"wood"),rod(3,0,17,4,-12,33,2,"wood"),
    oval(16,2,31,12,10,6,"plum"),oval(12,8,34,10,8,5,"lil"),
    oval(-18,-4,31,12,9,6,"lil"),oval(-7,10,30,12,9,6,"plum"),
    oval(-7,10,33,10,8,5,"lil"),oval(2,-11,35,13,11,6,"plum"),
    oval(-5,-5,39,12,10,5,"lil"),oval(7,-12,38,10,8,6,"lil"),
    oval(-17,0,34,7,6,4,"gum"),oval(23,1,34,6,5,3,"lil"),
    oval(-4,13,27,8,4,3,"moss"),
  ];
  const equisuchil=[
    rod(0,0,0,-3,0,14,3,"wood"),rod(-3,0,13,-9,-7,24,2,"wood"),
    rod(-3,0,12,11,6,29,2.1,"wood"),rod(-3,0,11,-6,8,26,1.8,"wood"),
    oval(-12,-5,24,11,11,10,"moss"),oval(3,8,26,14,12,11,"moss"),
    oval(13,4,31,9,10,8,"moss"),oval(-5,5,34,13,11,9,"lime"),
    oval(4,-6,37,11,11,9,"moss"),oval(10,3,38,7,6,5,"lime"),
    oval(-9,11,33,3,2,2,"iv"),oval(2,14,31,2.5,2.5,2,"iv"),
  ];
  const naranjo=[
    rod(0,0,0,0,0,19,2.3,"wood"),rod(0,0,12,-11,2,21,1.5,"wood"),
    oval(-7,1,20,11,9,8,"moss"),oval(5,3,21,10,9,9,"moss"),
    oval(0,-5,27,12,9,8,"lime"),oval(-9,-4,27,7,7,6,"moss"),
    oval(-12,8,21,2,2,2,"sun"),oval(-5,9,24,2.5,2,2,"sun"),
    oval(12,7,22,2,2,2,"sun"),oval(5,4,29,2,2,2,"gold"),
  ];
  const buganvilia=[
    rod(-7,0,0,2,1,19,1.5,"wood"),rod(2,1,19,16,0,10,1.7,"wood"),
    oval(-8,1,9,11,7,7,"moss"),oval(4,-1,12,14,6,9,"moss"),
    oval(15,0,10,9,6,7,"berry"),oval(-8,4,14,9,7,6,"pink"),
    oval(3,5,18,8,6,5,"berry"),oval(11,4,14,7,6,5,"pink"),
    oval(-14,5,9,7,5,5,"berry"),oval(-16,5,6,4,5,4,"moss"),
  ];
  const limonero=[
    rod(0,0,0,-3,3,19,2,"wood"),rod(-2,2,13,11,0,20,1,"wood"),
    oval(-7,6,19,11,8,9,"moss"),oval(9,0,21,10,9,8,"lime"),
    oval(-1,-3,27,11,10,9,"moss"),oval(-5,5,27,7,7,6,"lime"),
    oval(-12,1,24,2,2,2,"gold"),oval(7,9,22,2,2,2,"sun"),
  ];
  const cipreses=[
    rod(-6,2,0,-6,2,29,2,"wood"),rod(9,-4,0,9,-4,25,1.8,"wood"),
    taper(-6,2,7,35,8,1.5,.92,"moss"),oval(-7,2,18,8,7,12,"moss"),
    oval(-10,4,26,4,4,11,"lime"),taper(9,-4,7,29,7,1,.95,"moss"),
    oval(10,-4,14,7,7,10,"moss"),oval(8,0,24,4,3,6,"lime"),
  ];
  const palma=[rod(-4,2,0,1,0,26,2,"tea"),rod(1,0,26,2,0,39,1.7,"wood")];
  for(const [x,y,h] of [[-21,4,32],[-14,-14,35],[8,-18,34],[16,-6,37],[19,6,28],[6,21,32],[-9,17,33],[-14,-4,29]]){
    palma.push(rod(2,0,39,x*.48,y*.48,43,2.3,"moss"),
      rod(x*.48,y*.48,43,x*.77,y*.77,39,3.3,h>33?"lime":"moss"),
      rod(x*.76,y*.76,39,x,y,h,1.8,"moss"));
  }
  const parterre=[
    box(0,0,2,25,10,1.8,"tan"),box(0,0,5,24,9,2,"moss"),
    oval(-15,1,8,9,7,4,"lime"),oval(-7,-2,8,9,6,5,"moss"),
    oval(7,2,9,10,7,6,"moss"),oval(17,1,7,7,6,5,"lime"),
    oval(-20,3,10,4,4,3,"red"),oval(-12,1,12,3,3,2,"sun"),
    oval(4,1,14,5,4,2,"pink"),oval(12,5,12,5,4,2,"berry"),
  ];
  const banca=[
    ...[-11,11].flatMap(x=>[box(x,0,3,1.5,4,3,"stoneShade"),rod(x,-3,3,x,-5,13,1.2,"charcoal")]),
    box(0,0,6,15,4,1,"wood"),box(0,-4,11,15,1,2,"tea"),box(0,-5,14,15,1,.6,"umber"),
  ];
  const tinajas=[
    taper(-8,1,0,8,4,7,1,"clay"),taper(-8,1,8,5,7,4,1,"tea"),
    oval(-8,1,13,5,5,1.2,"tan"),oval(-8,1,14,3,3,1,"stoneShade"),
    taper(7,-3,0,7,3.5,6,1,"redTile"),taper(7,-3,7,3,6,4,1,"clay"),
    oval(7,-3,12,7,6,4,"moss"),oval(11,-2,15,4,4,2,"red"),
    oval(4,0,15,4,4,2,"pink"),
  ];
  const telar=[
    box(-2,-3,3,21,8,3,"wood"),box(-2,6,5,21,2,4,"redTile"),
    ...[-21,16].map(x=>box(x,-4,12,1.5,1.5,12,"wood")),
    rod(-23,-4,23,19,-4,23,1.2,"wood"),
    box(-12,-3,16,5,1,8,"berry"),box(1,-3,17,5,1,7,"sea"),
    box(11,-3,15,3,1,9,"sun"),box(-13,-2,12,5,1,1,"iv"),
    box(-13,-2,16,5,1,1,"plum"),box(1,-2,15,5,1,1,"iv"),box(1,-2,20,5,1,1,"cobalt"),
    box(-12,3,10,9,4,2,"gold"),box(9,3,10,6,4,2,"lil"),
    box(-12,6,10,9,1,1,"red"),box(10,7,10,5,1,1,"plum"),
  ];
  const granos=[
    box(0,0,5,18,8,3,"wood"),...[-15,15].map(x=>box(x,0,2,2,5,2,"tea")),
    oval(-10,0,9,8,6,3,"tan"),oval(-10,0,11,6,5,2,"redTile"),
    oval(6,0,9,7,5,3,"tan"),oval(6,0,11,6,4,2,"gold"),
    box(22,-3,4,4,4,4,"tea"),oval(22,-3,9,5,5,2,"moss"),
  ];
  const toldo=[
    box(0,1,3,21,10,3,"wood"),...[-19,19].map(x=>box(x,-5,12,1,1,12,"wood")),
    box(0,-9,22,23,6,1,"redTile"),box(0,2,21,23,6,1,"red"),
    box(0,10,20,23,4,1,"red"),box(0,14,18,23,1.5,2,"redTile"),
    ...[-17,-1,15].map(x=>box(x,8,22,4,6,1,"iv")),
    box(-14,6,7,8,4,1,"moss"),oval(3,7,8,8,5,3,"sun"),oval(14,8,8,6,4,3,"lime"),
  ];

  // 通りから一つ奥の区画。調理場や門番小屋は中庭や裏通りに戸口を向ける。
  const alfar=[
    box(-6,0,9,25,14,9,"tan"),...tiles(-6,0,18,27,16,5,0),
    box(-14,14,7,6,1,7,"umber"),...reja(6,14,10,5,4),
    oval(25,2,5,9,10,8,"redTile"),box(25,7,3,4,5,3,"charcoal"),
    taper(25,2,10,8,5,3,1,"clay"),box(25,2,18,4,4,1,"tan"),
    box(-31,1,8,1,5,6,"wood"),
  ];
  const portalon=[
    box(0,0,8,32,9,8,"red"),box(0,0,2,32,9,2,"wood"),box(0,0,17,33,11,1,"iv"),
    ...porton(-14,9,7,14),...reja(14,9,5,5,4),
    ...tiles(-9,0,17,24,14,4,3),box(25,-2,19,7,6,3,"tan"),
    oval(20,-2,22,8,7,4,"moss"),oval(28,-2,20,6,6,3.5,"berry"),
    ...reja(-17,-9,9,4,4,-1),...porton(8,-9,5,12,"umber",-1),
    box(-32,0,6,1,4,6,"deepTeal"),
  ];
  const sacristia=[
    box(-9,-5,12,22,20,12,"iv"),box(20,2,9,10,13,9,"sun"),
    ...tiles(-9,-5,24,24,23,9,15),...tiles(21,1,19,10,16,4,4),
    ...porton(-20,15,6,17,"wood"),...reja(1,15,12,5,5),
    box(22,15,6,4,1,6,"umber"),box(-31,-12,12,1,5,4,"deepTeal"),
    box(30,2,7,1,4,7,"deepTeal"),box(30,2,14,2,6,1,"tan"),
    box(-31,6,12,1,4,4,"deepTeal"),box(-31,0,21,2,15,1,"tan"),
    box(-9,-26,3,22,1,3,"sandstoneGray"),box(-9,-26,21,22,1,1,"tan"),
    ...porton(-16,-26,6,15,"wood",-1),...reja(2,-26,13,4,4,-1),
    box(-27,-26,12,1,2,8,"tan"),box(11,-26,12,1.5,2,8,"tan"),
    box(20,-11,7,5,1,7,"umber"),box(20,-12,14,6,2,1,"iv"),
  ];
  const pilas=[
    box(0,-6,9,31,11,9,"apr"),...tiles(0,-4,18,34,16,6,5,"clay"),
    ...reja(-13,5,9,6,5),box(10,6,6,5,1,6,"wood"),box(0,17,2,31,6,2,"ash"),
    box(0,17,4,30,6,1,"iv"),box(11,17,5,15,5,1,"steel"),
    box(-18,17,5,8,5,1,"sandstoneGray"),box(31,-6,8,1,5,5,"umber"),
  ];
  const tejar=[
    box(-6,-5,8,24,14,8,"redTile"),...tiles(-6,-5,17,26,17,6,6,"clay"),
    box(-14,10,6,5,1,6,"wood"),box(4,10,9,6,1,4,"umber"),
    box(24,0,6,5,22,6,"clay"),box(24,0,13,6,24,1,"redTile"),
    box(7,21,5,13,1,5,"tan"),...porton(6,22,4,9),
  ];
  const almendra=[
    box(0,-4,9,32,16,9,"iv"),box(0,-4,3,32,16,3,"sea"),
    ...tiles(0,-4,18,34,18,7,15),...reja(-20,12,10,5,4),...reja(-5,12,10,4,4),
    ...porton(17,12,7,14,"wood"),box(-32,-4,8,1,6,6,"umber"),
    rod(-31,13,4,-27,16,18,1.5,"wood"),oval(-25,14,20,8,4,3,"moss"),
    oval(-15,16,18,10,4,3,"berry"),oval(-28,17,15,5,3,4,"pink"),
  ];
  const patioAlto=[
    box(0,-6,13,32,13,13,"apr"),box(0,11,13,32,5,1,"wood"),
    ...tiles(0,-2,26,34,21,6,12),box(0,15,17,32,1,1,"wood"),
    ...[-30,-15,0,15,30].map(x=>box(x,15,12,1,1,12,"wood")),
    ...[-23,-8,8,23].flatMap(x=>[box(x,7,19,4,1,5,"deepTeal"),box(x,7,6,4,1,6,"umber")]),
    box(-32,-5,18,1,6,5,"umber"),box(-32,-5,11,2,8,1,"iv"),
  ];
  const caseta=[
    box(0,0,8,23,14,8,"sun"),...tiles(0,0,16,25,16,6,8),
    ...porton(-9,14,6,13),...reja(9,14,8,4,4),
    box(23,0,9,1,5,3,"umber"),box(23,0,6,1.5,6,1,"tan"),
  ];
  const taller=[
    box(-18,0,7,13,15,7,"ice"),...reja(-19,15,7,6,4),
    box(13,-13,8,18,3,8,"tan"),box(30,0,7,1.4,15,7,"wood"),
    box(4,13,7,1.5,1.5,7,"wood"),...tiles(0,0,15,33,18,5,0),
    box(16,8,4,10,4,4,"wood"),box(8,7,7,4,3,2,"redTile"),
    box(-31,-1,6,1,4,6,"deepTeal"),
  ];
  const terrazas=[
    box(0,0,8,33,17,8,"clay"),box(0,0,17,34,19,1,"tan"),
    box(-16,-3,21,17,14,4,"gold"),...tiles(-16,-2,25,18,17,6,9),
    ...reja(19,17,9,4,4),...porton(-4,17,6,14),
    box(11,-17,19,21,1,2,"gold"),box(31,0,19,1,17,2,"gold"),
    box(11,17,19,21,1,2,"iv"),oval(23,9,21,5,4,4,"moss"),
    oval(14,10,20,5,5,4,"lime"),box(-32,0,9,1,4,4,"umber"),
    box(0,-18,2,33,1,2,"tan"),box(0,-18,16,33,1,1,"wood"),
    ...reja(-23,-18,9,4,4,-1),...porton(-6,-18,6,14,"deepTeal",-1),...reja(15,-18,9,6,4,-1),
    box(-6,-21,15,11,4,1,"redTile"),box(-33,4,8,1,5,6,"wood"),box(-33,4,15,1,7,1,"iv"),
  ];
  const tapia=[
    box(0,0,6,34,2,6,"tan"),box(0,0,12,34,3,1,"redTile"),
    box(-18,0,7,10,3,7,"wood"),box(-18,0,15,13,5,1,"clay"),
    box(-18,0,16,11,2,1,"redTile"),box(-28,0,7,1,4,7,"iv"),
    box(-8,0,7,1,4,7,"iv"),box(14,0,7,6,2.5,3,"umber"),
    oval(18,0,14,10,3,4,"moss"),oval(11,2,14,5,4,3,"berry"),
  ];
  const colonnata=[
    box(0,-9,14,33,10,14,"iv"),box(0,-11,4,33,10,4,"tan"),
    box(0,4,13,33,12,1,"ash"),box(0,4,28,33,12,1,"iv"),...tiles(0,0,29,34,20,6,6),
    ...[-32,-16,0,16,32].flatMap(x=>[box(x,13,14,2,2,14,"tan"),
      box(x,13,12,4,2,2,"iv"),box(x,13,26,4,2,2,"iv")]),
    ...[-25,-8,8,25].map(x=>box(x,-19,16,4,1,6,"umber")),
    box(33,-6,12,1,7,8,"tan"),box(33,-6,11,1.4,4,6,"deepTeal"),
  ];

  const hornoDePan=[
    box(-13,0,11,18,15,11,"sun"),box(-13,0,2,18,16,2,"tea"),
    ...reja(-21,15,12,4,5),...porton(-5,15,6,16),
    ...tiles(-13,0,22,20,18,6,5,"clay"),box(-31,0,9,1.5,5,6,"umber"),
    box(18,0,4,12,11,4,"tan"),oval(18,0,9,11,10,9,"redTile"),
    box(18,10,7,4,1,3,"charcoal"),taper(18,-4,16,8,3,2,1,"tan"),
  ];
  const almaceria=[
    box(0,-4,10,32,15,10,"apr"),box(0,0,2,32,12,2,"tan"),
    ...tiles(0,-4,20,33,18,5,8),...porton(-18,11,6,17),...reja(2,11,11,4,5),...reja(20,11,11,4,4),
    box(25,11,9,5,3,9,"gold"),box(24,13,10,3,1,4,"wood"),
    box(0,14,18,31,6,1,"redTile"),...[-26,-8,10,28].map(x=>box(x,17,8,1,1,8,"umber")),
  ];
  const lavadero=[
    box(-9,-6,6,23,8,6,"steel"),box(-9,-6,11,23,9,1,"iv"),box(-9,-6,12,21,6,1,"stoneShade"),
    box(24,0,8,6,23,8,"redTile"),box(23,0,17,8,24,1,"tan"),
    ...[-28,13].map(x=>box(x,6,10,1,1,10,"wood")),...tiles(-7,-4,20,25,16,5,0,"clay"),
    oval(13,15,9,8,6,8,"moss"),oval(11,14,14,6,5,4,"pink"),
  ];
  const viviendas=[
    box(0,0,9,32,14,9,"iv"),box(0,0,2,32,15,2,"redTile"),
    ...reja(-9,14,10,4,5),...porton(-24,14,6,16),box(15,15,7,8,1,7,"wood"),
    ...tiles(-15,0,19,18,17,5,4),...tiles(17,1,17,15,17,4,0,"clay"),
    box(-32,-3,7,1,5,7,"tea"),box(32,4,7,1,4,7,"umber"),
    ...reja(-11,-14,10,5,4,-1),...porton(14,-14,7,15,"umber",-1),
    box(-19,-17,14,13,3,1,"wood"),box(15,-17,15,9,4,1,"redTile"),
    box(15,18,16,12,5,1,"redTile"),oval(-10,18,6,7,3,2,"moss"),oval(-7,18,8,4,2,2,"red"),
  ];
  const hostal=[
    box(0,0,12,30,16,12,"sea"),box(0,0,2,30,17,2,"deepTeal"),box(0,0,24,31,17,1,"iv"),
    ...tiles(0,0,25,33,20,6,10),box(-30,1,8,1,6,8,"wood"),
    ...porton(8,16,7,16,"wood"),...reja(-12,16,12,5,6),...reja(23,16,12,4,6),
    ...porton(-15,-16,7,16,"wood",-1),...reja(5,-16,12,4,5,-1),...reja(21,-16,12,4,5,-1),
    box(-15,-19,18,11,5,1,"redTile"),box(-30,1,17,2,8,1,"iv"),...farol(17,16,15),
  ];
  const zaguan=[
    box(-16,0,9,15,14,9,"red"),box(13,0,7,14,6,7,"tan"),box(13,1,15,16,7,1,"clay"),
    ...tiles(-16,0,19,17,17,5,8),...reja(-16,14,10,5,5),...porton(13,6,6,12),
    ...reja(-17,-14,10,4,4,-1),...porton(13,-6,6,12,"umber",-1),box(-31,1,6,1,6,6,"umber"),
    box(27,1,8,2,8,8,"iv"),oval(-18,16,7,7,3,3,"moss"),oval(-22,17,9,5,3,2,"pink"),
  ];
  const puestoDeFlores=[
    box(0,0,3,22,10,3,"wood"),box(0,-11,7,22,1,7,"umber"),
    ...[-14,0,14].flatMap((x,i)=>[taper(x,-3,6,8,4,6,1,"clay"),
      oval(x,-3,14,7,6,4,"moss"),oval(x,-2,18,6,5,4,["red","sun","lil"][i])]),
    oval(-10,7,8,9,4,3,"berry"),oval(5,5,8,7,5,3,"pink"),oval(15,8,8,6,4,3,"gold"),
  ];
  const patioCafe=[
    box(0,1,3,23,9,3,"tea"),box(0,9,5,23,1,4,"wood"),
    ...[-20,20].map(x=>box(x,-4,13,1,1,13,"wood")),
    box(0,-4,24,24,10,1,"sea"),box(0,9,22,24,4,1,"deepTeal"),box(0,14,20,24,1.5,2,"sea"),
    ...[-16,0,16].map(x=>box(x,0,25,4,12,1,"iv")),
    box(-5,1,8,4,4,4,"tan"),oval(-5,1,13,5,5,2,"umber"),oval(12,5,8,7,3,2,"gold"),
  ];
  const bodega=[
    box(0,-6,10,31,11,10,"lime"),box(0,-6,2,31,11,2,"moss"),
    box(0,2,21,32,20,1,"tan"),box(0,0,22,32,19,1,"redTile"),
    ...reja(17,5,11,6,4),...porton(-8,5,9,16,"wood"),...farol(6,5,14),
    ...[-30,0,30].map(x=>box(x,19,10,1,1,10,"wood")),
    box(-31,-5,7,1,5,7,"wood"),box(-31,-4,16,2,8,1,"tan"),
    box(31,-2,9,1,6,5,"deepTeal"),
  ];
  const muroBajo=[
    box(0,0,4,31,3,4,"iv"),box(0,0,9,32,4,1,"redTile"),
    box(16,0,7,7,4,7,"wood"),box(16,0,14,9,6,1,"clay"),
    oval(-15,0,11,12,5,5,"moss"),oval(-25,1,11,7,6,4,"lime"),
    oval(-9,2,13,5,5,4,"berry"),oval(-20,1,13,6,5,3,"pink"),
  ];

  const quintaBaja=[
    box(-10,-4,8,21,13,8,"red"),box(-10,-4,3,21,14,3,"tan"),
    box(20,-9,6,9,8,6,"iv"),...tiles(-10,-4,17,23,16,5,6),
    ...tiles(22,-9,13,10,11,4,5,"clay"),...porton(-22,9,5,13),...reja(1,9,8,4,4),
    box(-31,-1,8,1,5,4,"deepTeal"),box(-31,-1,4,2,7,1,"iv"),...farol(-14,9,10),
    box(19,0,6,5,1,6,"tea"),oval(17,13,9,7,4,7,"moss"),oval(20,14,15,6,5,3,"berry"),
  ];
  const muroJardin=[
    box(0,0,10,29,6,10,"gold"),box(0,0,2,29,7,2,"redTile"),box(0,0,19,30,7,1,"iv"),
    ...reja(-16,6,11,5,5),...porton(7,6,7,16),...tiles(0,0,20,31,9,5,2,"clay"),
    box(-29,0,8,1,3,6,"wood"),oval(16,7,19,8,4,4,"moss"),oval(20,6,19,5,4,5,"pink"),
  ];
  const frutera=[
    box(0,-3,4,18,7,4,"tea"),box(0,5,5,18,1,4,"wood"),
    oval(-10,-3,9,7,5,3,"sun"),oval(1,-3,9,5,4,3,"red"),
    oval(13,-3,9,6,5,3,"lime"),rod(0,-4,0,0,-4,21,1.1,"wood"),
    taper(0,-4,20,6,17,2,.83,"gold"),oval(0,-4,26,3,3,2,"redTile"),
  ];

  const fort=catalina();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:33,place:"グアテマラ",
    name:"アンティグアの時計アーチと花の敷物",
    site:"アンティグア・グアテマラの第5北大通りと中央広場",
    landmark:"サンタ・カタリーナのアーチ",
    description:"黄色いアーチの上は、修道女たちが通った渡り廊下。聖週間には、花や色を付けたおがくずで石畳に大きな絵を描くよ。通りの先の中央広場では、ジャカランダが紫の花を咲かせる。",
    sources:[
      ["サン・カルロス大学｜街区図とアーチの実測・窓格子・壁の色見本","https://biblioteca.usac.edu.gt/tesis/02/02_2511.pdf#page=88"],
      ["グアテマラ観光庁｜アンティグア市街図と名所の位置","https://inguat.gob.gt/es/recursos/mapa-antigua-guatemala-es/?wpdmdl=4045#page=10"],
      ["グアテマラ観光庁｜第5北大通りと広場を結ぶ歩行区間","https://biblioteca.inguat.gob.gt/Digital/PDT%20SAC/3889.pdf#page=170"],
      ["グアテマラ観光庁｜時計面と冠部の正面写真","https://biblioteca.inguat.gob.gt/Digital/Doctos%20virtuales/Antigua%20Guatemala%20folleto.pdf#page=2"],
      ["グアテマラ国営通信｜修道院の渡り廊下と後付けの時計塔","https://agn.gt/el-arco-de-santa-catalina-icono-de-antigua-guatemala"],
      ["Aprende Guatemala｜時計塔の近景と通りの外壁","https://www.guatemala.com/aprende/cultura-guatemalteca/patrimonios/arco-de-santa-catalina-antigua-guatemala"],
      ["Prensa Libre｜通りいっぱいのアーチと商店街の来歴","https://www.prensalibre.com/ciudades/sacatepequez/la-historia-detras-de-icono-antigueo/"],
      ["La Antigua Guatemala｜アーチ通りに敷いた長いアルフォンブラ","https://laantiguaguatemala.org/2019/04/14/concluyen-alfombra-gigante-en-calle-del-arco/"],
      ["グアテマラ文化スポーツ省｜花や松葉の敷物と型の使い方","https://mcd.gob.gt/wp-content/uploads/2021/03/Semana-Santa-Dossier-UNESCO.pdf#page=35"],
      ["El Pregón｜聖週間の行列と通りの経路図","https://inguat.gob.gt/ELPREGON-AntiguaGuatemala.pdf#page=16"],
      ["Smithsonian｜花弁・ヤシ葉・色おがくずの敷き分け","https://www.smithsonianmag.com/travel/this-guatemalan-city-rolls-out-colorful-sawdust-carpets-for-holy-week-180979907/"],
      ["Prensa Libre｜アンティグアの路上装飾の写真集","https://www.prensalibre.com/fotogalerias/sacatepequez/semana-santa-2023-las-alfombras-que-se-elaboran-en-antigua-guatemala/"],
      ["GuateValley｜中央広場の寸法と四方の建物","https://www.guatevalley.com/que-visitar/plaza-mayor-o-parque-central-la-antigua-guatemala-sacatepequez"],
      ["XplorandoGuatemala｜パン売りの回廊と現在の商店","https://xplorandoguatemala.com/antigua-guatemala/portal-de-las-panaderas-de-la-antigua-guatemala"],
      ["Aprende Guatemala｜広場の庭木と東西南北の配置","https://www.guatemala.com/aprende/historia/historia-de-la-plaza-mayor-de-antigua-guatemala"],
      ["Antigua Daily Photo｜市庁舎の屋上から見たジャカランダ","https://antiguadailyphoto.com/2021/03/26/sights-of-antigua-jacaranda-blooms-at-parque-central/"],
      ["Aprende Guatemala｜市庁舎の上下二段のアーチと石柱","https://www.guatemala.com/aprende/cultura-guatemalteca/patrimonios/el-palacio-del-ayuntamiento-de-la-antigua-guatemala"],
      ["Guatemala Photo Stock｜人魚の噴水の水盤・四方の彫刻と水流","https://guatemalaphotostock.com/photo/9566/Fuente-de-las-Sirenas,-Plaza-Central-Antigua-Guatemala"],
      ["Singular｜大聖堂前から見た庭園と瓦屋根の俯瞰","https://www.singularsignatureresidences.com/antigua-guatemala"],
      ["国際開発協力庁｜イエズス会跡の平面図・第四西通り側の支壁","https://www.aecid.org.gt/wp-content/uploads/2023/02/Apuntes-obras-de-la-Compania-de-Jesus-de-la-Antigua.pdf#page=21"],
      ["アンティグア研修センター｜イエズス会跡の前庭と木の中庭","https://cfce-antigua.aecid.es/Centro/Documents/Espacios%20culturales%20del%20CFCE.pdf#page=1"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      function put(name,parts,u,v,s=1,a=0,motion){
        model(name,parts);
        scene.place(name,u,v,s,heading+a,motion);
      }
      model("santa-catalina",fort);
      // 出口は南、元の修道院は西。渡り廊下の両端に付属棟の隅を合わせる。
      put("coro",coro,5,132,2.14);
      put("anexo",anexo,5,-132,2.14);
      put("casa-norte",huerta,-74,-123,1.8,90);
      put("claustro-norte",sacristia,-80,130,1.96,-90);
      put("porton-antiguo",portalon,-12,261,1.94,-90);
      put("patio-convento",claustro,125,329,1.82,-90);
      put("hotel-santa-catalina",posada,120,-263,1.9,90);
      put("sala-coro",tapia,194,357,1.84);
      put("huerto-naranjo",naranjo,81,388,1.36);
      put("huerto-limon",limonero,143,401,1.03,43);
      put("flores-del-convento",buganvilia,117,368,1.3,-90);
      put("porteria",caseta,7,-252,1.65,90);
      put("patio-hotel",cipreses,132,-358,1.36,20);
      put("jardineras",parterre,169,-330,1.13,0);
      put("norte-poniente",equisuchil,-43,331,1.64,55);
      put("galan-de-noche",buganvilia,37,296,1.33,65);
      put("barro",tinajas,173,264,1.2);
      put("higuera",equisuchil,-133,211,1.51,-45);
      put("camino-norte",naranjo,-163,-147,1.68);

      // Segunda y Tercera Calle. 角の家は第三通りに戸口を向ける。
      put("rojo-concepcion",concepcion,316,-254,1.35,90);
      put("celeste-colonial",botica,404,-255,1.34,90);
      put("libreria",libreria,569,-259,1.44,90);
      put("meson",meson,316,319,1.32,-90);
      put("sastreria",sastreria,404,316,1.32,-90);
      put("casa-alta",azotea,566,327,1.36,-90);
      put("cacaoteria",cacao,656,318,1.36,-90);
      put("tejidos",telar,396,369,1.23,-65);
      put("plaza-cacao",granos,663,391,1.16,13);
      put("almendro",almendra,403,-391,1.4);
      put("tejar",tejar,318,-388,1.39,180);
      put("limon-trasero",limonero,363,-337,1.12,80);
      put("macetas",tinajas,550,-220,1.05,-90);
      put("buganvillas",buganvilia,554,-317,1.1,-52);
      put("naranjo-patio",naranjo,303,389,1.59,65);
      put("florista",parterre,366,402,1.02,0);
      put("flores-poniente",buganvilia,582,389,1.32,22);
      put("tinajas-poniente",tinajas,538,374,1);
      put("libreria-patio",cipreses,586,-381,1.24,25);

      // Cuarta Calle と中央広場。西に商店、北に市庁舎、東に大聖堂、南に総督宮殿。
      put("portal-cadenas",cadenas,666,-271,1.34);
      put("palacio-oeste",ayuntamiento(false),666,-367,1.59);
      put("palacio-este",ayuntamiento(true),666,-469,1.59);
      put("catedral",catedral,874,-616,1.76,90);
      put("capitanes",colonnata,1195,-276,2.05,180);
      put("cafe",cafe,826,323,1.49,-90);
      put("horno",panaderia,925,323,1.49,-90);
      put("portal-sur",portalSur,1024,323,1.49,-90);
      put("fuente-de-las-sirenas",sirenas,925,-356,1.48,0,{type:"fountain",width:1.15,paths:springs});
      put("jacaranda",jacaranda,825,-301,1.56,-30);
      put("esquisuchil",equisuchil,972,-449,1.69,60);
      put("jacaranda-sureste",jacaranda,1022,-301,1.25,68);
      put("follaje-norte",equisuchil,829,-402,1.12,-15);
      put("jardin",parterre,874,-239,.94,90);
      put("banca-oeste",banca,977,-235,1.24,90);
      put("banca-norte",banca,807,-304,1.12,0);
      put("banca-sur",banca,1043,-406,1.26,180);
      put("petalos",buganvilia,973,-280,.91,90);
      put("cafe-naranjo",naranjo,809,406,1.66,-24);
      put("patio-cafe",patioCafe,916,397,1.28,-25);
      put("cafe-patio",parterre,863,399,1.04,90);
      put("panaderas-jardin",cipreses,1035,416,1.28);
      put("panaderas-macetas",tinajas,991,376,1.25,34);

      // 第六北大通りとイエズス会施設の前庭。
      put("templo-compania",templo,605,703,1.84);
      put("patio-madera",galeria,554,565,1.83);
      put("patio-arcos",galeria,668,565,1.79,180);
      put("atrio",parterre,678,759,.77,-90);
      put("naranjos-claustro",naranjo,610,522,1.13);
      put("muro-roto",buganvilia,599,766,1.27,61);
      put("huerto-alto",palma,593,599,1.14,25);
      put("azoteas",patioAlto,317,586,2.14);
      put("alfareria",alfar,404,572,1.55);
      put("tejado-jardin",taller,389,742,1.8,-90);
      put("mercado",toldo,301,696,1.35,90);
      put("puestos",granos,299,752,1.08,90);
      put("macetas-alfar",tinajas,419,643,1.34);
      put("fruta-patio",limonero,334,654,1.44,28);
      put("jacaranda-barrio",jacaranda,432,670,1.48,87);
      put("palmera",palma,364,515,1.38,-27);
      put("arbol-patio",equisuchil,298,514,1.54,100);
      put("villa",pilas,153,564,2.02);
      put("cipreses",cipreses,181,662,1.62,86);
      put("naranja-poniente",naranjo,86,517,1.65);
      put("colores",buganvilia,168,642,1.37,90);
      put("jardin-sur",jacaranda,838,568,1.7,18);
      put("limon-sur",limonero,794,657,1.54,-60);
      put("casa-del-sur",terrazas,929,538,1.85,-90);
      put("muro-del-patio",muroBajo,1021,566,1.82,0);
      put("quinta-sur",equisuchil,1169,254,1.67);
      put("avenida-sur",hostal,1204,-139,1.48,90);
      put("barrio-sur",viviendas,1209,187,1.49,-90);
      put("huerto-sur",buganvilia,1191,344,1.22,-30);
      put("frutera",frutera,1289,-177,1.47,95);
      put("sombra-sur",limonero,1320,157,1.88,-65);
      put("flores-traseras",parterre,899,598,1.31,-90);
      put("jardin-calle",naranjo,989,644,1.6,90);
      put("terraza-sur",puestoDeFlores,1209,399,1.45,-90);
      put("cipres-sur",cipreses,1279,215,1.44);
      put("taller-sur",hornoDePan,1268,310,1.78,90);
      put("pinos-sur",naranjo,1322,378,1.6,87);

      // 屋根越しの中庭、東西の並木。
      put("campanillas",lavadero,328,-642,1.64,90);
      put("jardin-este",jacaranda,412,-631,1.42,-20);
      put("finca-este",almaceria,574,-640,1.4,90);
      put("arboleda",palma,683,-628,1.62,75);
      put("fondo-calle",bodega,653,-700,1.39,0);
      put("aguacate",equisuchil,550,-727,1.64,-90);
      put("tierra",muroJardin,785,-662,1.39);
      put("buganvilia-muro",buganvilia,798,-697,1.43,8);
      put("cedro",equisuchil,836,-712,1.61,11);
      put("barrio",quintaBaja,404,922,2.13,0);
      put("claustro-cercano",zaguan,587,896,1.94,90);
      put("limones",limonero,333,878,1.79);
      put("palmas",palma,533,858,1.62);
      put("cedro-oeste",equisuchil,682,858,1.87,-23);
      put("flor-patio",buganvilia,424,964,1.74);
      put("ramas",naranjo,551,1000,2.02,12);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"santa-catalina",x,y,fortScale*scale);}};
    },
  },0));
})();
