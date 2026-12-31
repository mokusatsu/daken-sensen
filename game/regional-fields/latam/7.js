"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const fortScale=1.84;
  const {hash,noise,clamp}=createFieldTerrainGrid();
  const colors={
    turf:"#9ebd57",grass:"#8eb755",shoot:"#b0c964",hay:"#bbc66d",sedge:"#718e49",
    loam:"#ae925e",dust:"#c3ab79",flag:"#c4b592",gneiss:"#b3a588",sand:"#d4c5a1",
    kerb:"#958971",seam:"#8c805f",joint:"#635e50",coping:"#b7b09b",masonry:"#888875",
    drainage:"#55643f",dark:"#375849",thicket:"#517b4e",brush:"#699248",lichen:"#85945b",
    slab:"#8a8b7b",schist:"#686e64",split:"#555e59",rain:"#37655d",spur:"#528276",
    blue:"#65928a",mist:"#80aba7",haze:"#9cbdba",sky:"#c2d6cd",silver:"#afc9bd",
    straw:"#b7a462",clay:"#ad8c5c",sunlit:"#aabb55",fern:"#58915b",
  };
  const walkableMaterials=new Set(["turf","grass","shoot","hay","sedge","loam","dust","flag",
    "gneiss","sand","kerb","seam","coping","straw","clay","sunlit"]);
  const angled=(x,a,b)=>clamp((x-a)/(b-a),0,1);

  // 農業区の西は高台の周りを回り込み、東は谷へ向かって段の幅を狭める。
  const westernFoot=u=>216+.0009*(u-410)**2+.36*Math.max(0,210-u)+.44*Math.max(0,u-780);
  const easternLip=u=>u<300?206+.13*Math.max(0,u-120):u<480?229.4+.112*(u-300):
    u<887?249.56-.064*(u-480):223.512+.32*(u-887);
  const upperStair=v=>306+.39*(v-194);
  const lowerStair=v=>208+.22*(v+207);
  const upperSteps=[0,53,120,166,221];
  const farSteps=[0,64,116,174,246,297];
  const lowerSteps=[0,65,133,187,228,262];
  const grainStair=v=>644+.155*(v+224);
  const southStair=v=>627+.47*(506-v);

  function level(d,breaks) {
    let i=0;
    while(i<breaks.length&&d>=breaks[i])i++;
    return i;
  }
  function stepHeight(d,breaks) {
    let h=0;
    for(const edge of breaks) {
      if(d<edge-14)break;
      h+=Math.min(3,Math.floor((d-edge+14)/9)+1);
    }
    return h*3.5;
  }
  function flagstone(along,across,grit) {
    const course=Math.floor(along/17.5),row=along-17.5*course;
    const span=22+14*hash(course,53),offset=across+9*hash(13,course)*3+row*.12;
    const id=Math.floor(offset/span),stone=hash(id,course);
    if(row<2.4||offset-id*span<2.6)return "seam";
    return stone<.25?"gneiss":stone>.78?"sand":grit<.06?"dust":"flag";
  }
  function meadow(u,v,wet,tuft,p) {
    if(tuft>.72&&wet>.47)return "sunlit";
    if(p<.04&&tuft<.58)return "sedge";
    if(p>.956&&wet>.2)return "hay";
    return wet<.35?"grass":wet>.66?"shoot":"turf";
  }

  // 谷を挟んだ岩稜。尖った峰から岩脈が何筋も下り、裾は雲霧林へ沈む。
  const skyline=[
    [-1200,-146],[-500,-129],[-263,-142],[-76,-130],[48,-106],[105,-126],[164,-95],
    [199,-124],[257,-81],[275,-72],[303,-77],[329,-61],[359,-38],[369,-45],
    [393,5],[411,23],[427,27],[439,46],[453,53],[464,49],[473,26],[486,21],
    [499,-13],[512,-23],[524,-12],[540,-26],[574,17],[588,23],[601,17],[632,35],
    [678,7],[729,25],[826,-29],[1230,-122],
  ];
  function peaks(x) {
    let lo=0,hi=skyline.length-1;
    while(hi-lo>1) {
      const mid=(lo+hi)>>1;
      if(x>skyline[mid][0])lo=mid;
      else hi=mid;
    }
    const [a,h]=skyline[lo],[b,k]=skyline[hi];
    return h+(k-h)*angled(x,a,b);
  }
  function ravine(u,v,wet,tuft,p) {
    const side=.77715*(u-500)-.62932*v;
    const crest=-566+25*Math.sin(side/48)+14*(wet-.5);
    const lip=v-crest;
    const fold=side+.26*lip+21*(wet-.5)+13*(tuft-.5);
    const scar=noise(fold/20,lip/82);
    const summit=peaks(fold);
    let z=summit-Math.abs(lip)*(lip>0?1.47:1.17)+19*(scar-.58)+6*(tuft-.5);
    if(lip< -52) {
      const back=-102+43*Math.sin(side/82)+28*Math.sin(side/28)+32*(wet-.6)-Math.abs(lip+163)*.82;
      if(back>z)return {z:Math.max(-157.5,back),material:back> -96?wet>.5?"blue":"mist":"haze"};
    }
    if(z< -143.5){
      z=-157.5+10.5*tuft;
      return {z,material:lip>0?"mist":wet>.61?"sky":wet>.37?"silver":"haze"};
    }
    const wall=scar>.68&&lip>4&&lip<115&&z> -106;
    return {z,material:wall?tuft>.62?"schist":"split":z< -105?"mist":z< -75?"blue":
      scar<.31?"rain":tuft+p*.26>.75?"fern":"spur"};
  }

  function sample(u,v) {
    const wet=noise(u/92+8,v/76+5),tuft=noise(u/29,v/21),p=hash(Math.round(u/3.5),Math.round(v/3.5));
    const lawn=meadow(u,v,wet,tuft,p);
    // 正門の内側。テラスの端は山の地肌と石切場に入り込む。
    if(u<52&&v> -211&&v<270){
      const street=Math.abs(v-.07*(u-70));
      if(street<27)return {z:0,material:flagstone(u,v,tuft)};
      if(u< -201){
        const drop=Math.min(1,(-201-u)/148);
        return {z:-drop*(111+57*wet),material:drop>.82?"mist":wet>.6?"spur":"rain"};
      }
      if(v>205)return {z:10.5,material:p>.6?"slab":lawn};
      if(v< -121)return {z:-10.5,material:p>.6?"loam":lawn};
      if(u< -39&&v>68&&v<170)return {z:7,material:tuft>.69?"slab":lawn};
      return {z:0,material:wet<.23?"loam":tuft>.58?"dust":lawn};
    }
    if(v< -188){
      const cliff=-492+42*Math.sin((u-322)/154)+28*(wet-.5)+20*(tuft-.5);
      if(v<cliff&&u<1010)return ravine(u,v,wet,tuft,p);
      const d=-v-easternLip(u);
      const east=level(d,lowerSteps);
      let z=-10.5*east;
      let material=lawn;
      if(u<101&&v< -211){
        if(v> -249)z=-14;
        else if(v> -269)z=-28;
        else if(v> -357)z=-42;
        else z=-56;
        material=tuft>.62?"dust":lawn;
        if(Math.abs(v+262)<5||Math.abs(v+360)<5)material="coping";
        return {z,material};
      }
      if(d>186&&u>=102&&u<1009){
        const distance=angled(d,184,281);
        const face=noise((u+.23*v)/47,v/94);
        z-=distance*(55+face*36);
        material=face>.67?"schist":face<.22?"dark":tuft>.46?"thicket":"rain";
      }else if(east){
        const edge=d-lowerSteps[east-1];
        if(edge<7)material=p<.33?"kerb":"coping";
        else if(edge<13)material="sedge";
        else if(east===2&&edge>47&&edge<56)material="drainage";
        else if(east===1&&edge<24&&u>264&&u<745)material=p>.46?"dust":"loam";
      }
      if(u<285&&v< -196){
        // 空堀の草底に石壁を沿わせ、大階段は堀の農業区側へ通す。
        const x=u-lowerStair(v);
        if(x> -65&&x< -32){
          const bed=-stepHeight(d,lowerSteps)-10.5;
          return {z:bed,material:tuft>.47?"sedge":"drainage"};
        }
        if(x>= -75&&x<= -65)return {z:z+14,material:"masonry"};
        if(x>= -32&&x< -20)return {z:z+3.5,material:"coping"};
        if(Math.abs(x)<=20){
          z=-stepHeight(d,lowerSteps);
          material=Math.abs(x)>15?"kerb":flagstone(v,x,tuft);
        }
      }
      if(Math.abs(u-grainStair(v))<15&&d<193){
        z=-stepHeight(d,lowerSteps);
        material=flagstone(v,u,tuft);
      }
      const storageLine=Math.abs(d-14);
      if(u>411&&u<735&&storageLine<7)material=tuft<.45?"dust":"loam";
      if(u>642&&u<913&&Math.abs(d-80)<8)material=tuft<.72?"dust":"loam";
      if(u<993)return {z,material};
    }
    if(v>190){
      const d=v-westernFoot(u),west=level(d,upperSteps);
      let z=10.5*west,material=lawn;
      const edge=d-upperSteps[west-1];
      if(west&&edge<10)material=p>.49?"masonry":"coping";
      else if(west&&edge<17)material="sedge";
      else if(west>0&&tuft>.55&&wet>.6)material="hay";
      if(west===5&&u<560&&u>238&&edge>21&&edge<100)material=wet>.58?"sunlit":"turf";
      const stair=Math.abs(u-upperStair(v));
      if(stair<22&&d<254){
        z=stepHeight(d,upperSteps);
        material=stair>16?"kerb":flagstone(v,u,tuft);
      }
      if((u>405&&u<631&&Math.abs(v-(466+.185*(u-409)))<14)||
          (v<520&&Math.abs(u-southStair(v))<15)){
        z=stepHeight(d,upperSteps);
        material=flagstone(-u,v,tuft);
      }
      // 西の鞍部を越えると谷へ向けて再び段々畑が下る。石段は畦を横切る。
      const westRim=v-603+.16*(u-395)+.00030*(u-395)**2;
      const down=level(westRim,farSteps);
      const stairX=565-.29*(v-520);
      if(v>497&&Math.abs(u-stairX)<16){
        let steps=0;
        for(const e of farSteps)steps+=clamp(Math.floor((westRim-e+24)/9),0,5);
        return {z:52.5-3.5*steps,material:Math.abs(u-stairX)>11?"kerb":flagstone(v,u,tuft)};
      }
      if(westRim> -12&&u<973){
        const face=52.5-17.5*down;
        if(face<=z){
          z=face;
          const edge=(farSteps[down]??400)-westRim;
          material=edge<9?p>.47?"coping":"kerb":edge<17?"sedge":
            down>3?tuft>.47?"brush":"thicket":wet>.58?"hay":lawn;
        }
      }
      if((u<190&&v>300||westRim>185||v>535&&u>648)&&u<977){
        const rim=Math.max(westRim-185,Math.min(190-u,v-300),Math.min(v-535,u-648));
        const growth=angled(rim,0,130),spine=noise((u-.3*v)/48,v/104);
        z+=growth*(wet*34+spine*18);
        material=spine>.69?tuft>.43?"slab":"schist":wet<.35?"dark":tuft>.65?"brush":"thicket";
      }
      if(u<977)return {z,material};
    }
    // 古道を挟む二つの広い草段。敷石を正門の間口から長く伸ばす。
    const road=19*Math.sin((u-76)/118)-9*Math.sin((u-76)/53);
    const offset=v-road;
    const width=29+14*wet+25*Math.exp(-(((u-145)/53)**2));
    let z=0,material=lawn;
    if(u>978){
      const delta=u-978;
      const track=offset+.23*delta;
      const ridge=angled(delta,0,276);
      const flank=angled(Math.abs(track)+48*(wet-.5),53,156);
      z=3.5*Math.floor(delta/24)+flank*ridge*(34+74*wet);
      material=flank<.55?lawn:tuft>.67?"schist":wet>.66?"brush":wet<.26?"dark":"thicket";
      if(v>90&&u>1108){
        const gully=v+.085*(u-1125)-192-43*Math.sin(u/67);
        z-=Math.max(0,1-Math.abs(gully)/74)*ridge*46;
        if(Math.abs(gully)<57)material=tuft>.6?"schist":"dark";
      }
      if(Math.abs(track)<36)material=flagstone(u,v,tuft);
      else if(Math.abs(track)<44)material="kerb";
      return {z,material};
    }
    if(Math.abs(offset)<width)material=flagstone(u,offset,tuft);
    else if(Math.abs(offset)<width+6)material=tuft<.34?"kerb":"loam";
    else if(Math.abs(offset)<width+14+8*tuft)material=p>.45?"dust":"straw";
    if(Math.abs(offset)>width+21&&Math.abs(v)>125+wet*52&&tuft>.47)
      material=wet>.42?"sunlit":"grass";
    if(v>road+10&&(Math.abs(u-upperStair(v))<20||
        Math.abs(u-(v<190?680+v*.502:southStair(v)))<15))material=flagstone(v,u,tuft);
    if(v<road-10&&(Math.abs(u-lowerStair(v))<20||Math.abs(u-grainStair(v))<15))
      material=flagstone(v,u,tuft);
    return {z,material};
  }

  // 石垣の見付けは天端と別に積む。継ぎ目をずらし、側面の土留めに粗い石を使う。
  function buildTerrain(renderer,camera){
    const grid=createFieldTerrainGrid(356,3.5),{area,width,half,cell}=grid;
    const origin=47,heights=new Uint8Array(area),tops=new Uint8Array(area);
    const palette={},names=[];
    for(const [name,color] of Object.entries(colors)){
      const rgb=Number.parseInt(color.slice(1),16);
      const k=grid.ramp(...[.68,.80,.92,1,1.08,1.16,1.24].map(light=>
        [rgb>>16,rgb>>8&255,rgb&255].reduce((n,c)=>n*256+Math.min(255,Math.round(c*light)),0)));
      palette[name]=k;
      for(let i=0;i<7;i++)names[k+i]=name;
    }
    let high=origin;
    for(let r=0;r<width;r++)for(let c=0;c<width;c++){
      const {z,material}=sample(500+(r-half)*cell,(half-c)*cell);
      const i=r*width+c;
      heights[i]=origin+Math.round(z/cell);
      high=Math.max(high,heights[i]);
      tops[i]=palette[material]+3;
    }
    const wall=palette.masonry,rock=palette.dark;
    const surface={...renderer,drawStack(canvas,volume,angle,options){
      return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
    }};
    const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,high,(r,c,i,h)=>{
      if(h<origin-19||tops[i]>=rock&&tops[i]<palette.straw)return tops[i]-1;
      const course=(h+1)>>1,stone=(r+c+(course&1)*3)%5;
      if(stone===0&&h%2===0)return wall;
      return wall+1+Math.floor(hash((r+course*2)>>2,(c>>2)+course)*4);
    });
    ground.materialAt=(u,v)=>names[tops[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
    return ground;
  }

  const terrain={base:"land",color:colors.haze,floorColor:colors.turf,colors,walkableMaterials,
    sample,features:[],build:buildTerrain};

  // 正門。内側だけに留め具の穴を切り、上石と門柱の間に影を残す。
  function llaqtaPunku(){
    const p=[
      box(-30,-10,9,5,9,9,"stoneShade",2),box(-31,-18,12,4,8,12,"sandstoneGray",1.4),
      box(-30,-6,5,5,5,5,"sandstoneGray",1),box(-30,-6,14,5,4,4,"steel",1),
      box(-31,-7,21,4,5,3,"sandstoneGray",1),box(-30,-17,26,5,6,3,"stoneShade",1),
      box(-27,-23,9,6,9,9,"stoneShade",2),box(-27,-28,19,6,5,3,"sandstoneGray",1),
      box(-28,-21,24,5,4,2,"moss",1),box(-29,-5,27,4,3,2,"stoneShade",1),
      box(29,-8,11,6,7,11,"stoneShade",1),box(31,-18,7,4,10,7,"sandstoneGray",1),
      box(30,-5,4,5,4,4,"sandstoneGray",1),box(29,-6,13,6,4,4,"steel",1.6),
      box(30,-8,21,5,5,4,"sandstoneGray",1),box(29,-14,18,5,5,4,"stoneShade",1),
      box(29,-9,27,5,4,2,"stoneShade",.8),box(31,-7,30,3,2,1.4,"moss",.7),
    ];
    // 左右は石の大きさも継ぎ目の高さも異なる。手前を面取りして奥に向けて細くする。
    for(const [x,y,z,w,d,h,m] of [
      [-19,-5,17,10,4.5,17,"stoneShade"],[19,-5,17,10,4.5,17,"stoneShade"],
      [-19,-5,5,11,5,5,"sandstoneGray"],[-18,-5,14.5,10,5,4,"sandstoneGray"],
      [-18,-4.5,24.5,9,4.5,5.5,"sandstoneGray"],[-17,-5,33.5,9,5,3,"sandstoneGray"],
      [20,-5,6,11,5,6,"sandstoneGray"],[20,-4.5,17,10,4.5,4.5,"sandstoneGray"],
      [19,-5,25,10,5,3.5,"steel"],[17,-4.5,32.5,10,4.5,3.5,"sandstoneGray"],
    ])p.push(box(x,y,z,w,d,h,m,1.1));
    for(let z=0;z<37;z++)p.push(box(0,-5,z,17.7-z*.166,6,.4,"void"),
      box(0,-9,z,21.4-z*.17,3.6,.4,"void"));
    p.push(box(0,-5,36.5,23,5,.5,"stoneShade"),
      box(0,-5,40.5,24,6,3.5,"steel",1.2),box(.5,-5,43.5,21.5,5,.8,"sandstoneGray"),
      box(-17,-5,45,7,4,1.2,"sandstoneGray",1),box(-7,-5,45,3,3,1,"stoneShade"),
      box(15,-6,45,6,4,1.2,"sandstoneGray",1),box(22,-5,44,2,3,1,"moss"),
      "r 0 -10 45 2.8 1.4 y sandstoneGray",
      box(-21,-9,17,2,2.5,2.5,"void"),box(21,-9,17,2,2.5,2.5,"void"),
      box(-31,-6,31,3,4,2,"sandstoneGray",1),box(-32,-7,33,2,2,1,"moss"),
      rod(27,-.7,6,29,-.7,12,.65,"stoneShade"),
      box(-23,0,4,1,.6,1,"stoneShade"),box(11,1,41,2,.4,1,"sandstoneGray"));
    return p;
  }

  // 山側の角形の祭室から弧を描いて張り出す石室。下段は露岩と岩陰。
  function torreon(){
    const p=[
      oval(-1,2,8,30,26,11,"stoneShade"),box(2,-14,9,23,17,9,"sandstoneGray",2),
      box(-3,15,5,13,17,7,"void"),box(-10,4,6,3,11,6,"charcoal"),
      box(6,-3,7,14,7,6,"bronze"),box(10,17,6,3,6,6,"sandstoneGray"),
      rod(-25,10,11,-9,22,17,5,"sandstoneGray"),
      box(-20,-14,26,3,16,11,"sandstoneGray"),box(20,-14,26,3,16,11,"steel"),
      box(0,-28,28,21,3,12,"sandstoneGray"),box(-4,-9,18,15,13,2,"sandstoneGray"),
      box(-3,-3,21,8,6,2,"stoneShade",1),
    ];
    for(const [z,r] of [[17,23],[22,22],[27,21],[32,20],[37,19]]){
      for(let a=0;a<180;a+=12){
        const t=a*Math.PI/180;
        if(z===27||z===32){
          if(a>=72&&a<=84||a>=132&&a<=144)continue;
        }
        p.push(rod(r*Math.cos(t),r*Math.sin(t),z,
          r*Math.cos(t+.21),r*Math.sin(t+.21),z,3.2,
          (a+z)%7===0?"steel":"sandstoneGray"));
      }
    }
    p.push(box(4,-25,30,4,1,5,"stoneShade"),box(15,-25,30,3,1,5,"stoneShade"),
      box(-9,-25,30,3,1,5,"stoneShade"),box(-21,-13,31,4,4,5,"void"),
      box(29,-13,3,5,14,3,"stoneShade"),box(28,-18,8,5,9,2,"sandstoneGray"),
      box(28,-23,12,5,4,2,"steel"));
    return p;
  }

  // 屋根の流れに沿ってイチュの束を重ねる。小屋の奥壁の三つの窓は市街地を向く。
  function lookout(){
    const p=[box(0,-15,11,28,3,11,"stoneShade"),
      box(-26,0,11,3,16,11,"sandstoneGray"),box(26,0,11,3,16,11,"sandstoneGray"),
      box(-25,15,4,4,3,4,"steel"),box(25,15,6,4,3,6,"stoneShade"),
      box(0,14,20,28,2,2,"umber"),rod(5,15,0,5,15,21,1.6,"wood"),
      box(0,13,2,14,3,1,"sandstoneGray")];
    for(const x of [-17,0,17])p.push(box(x,-15,13,4,4,5,"void"));
    for(let h=0;h<21;h+=2){
      const run=20-.89*h;
      p.push(box(-26,0,21+h,3,Math.max(1,run-2),1,"sandstoneGray"),
        box(26,0,21+h,3,Math.max(1,run-2),1,"stoneShade"),
        box(0,run,20+h,32,2.4,1.6,h===0?"umber":"tan"),
        box(0,-run,20+h,32,2.4,1.6,h<3?"umber":"tea"));
    }
    p.push(rod(-33,0,41,33,0,41,2.2,"gold"),rod(-33,21,20,-33,0,40,1.3,"umber"),
      rod(-33,-21,20,-33,0,40,1.3,"wood"),rod(-28,0,40,-28,0,24,1.8,"umber"),
      rod(-4,0,40,-4,20,20,1,"tea"),rod(-19,0,40,-19,20,20,1,"gold"),
      rod(12,0,40,12,19,21,1.2,"tea"),rod(22,0,40,22,20,20,1,"gold"),
      box(-29,-7,9,.8,4,2,"stoneShade"),box(-29,9,13,.9,5,3,"steel"));
    return p;
  }
  const altar=[
    oval(0,-1,7,28,19,9,"stoneShade"),box(-3,-7,12,20,11,6,"sandstoneGray",2),
    box(-6,-8,18,15,10,1,"steel"),box(-19,-13,21,3,6,3,"sandstoneGray"),
    box(10,2,15,6,5,2,"sandstoneGray"),box(10,10,10,6,4,3,"steel"),
    box(10,17,5,6,4,3,"sandstoneGray"),box(10,24,2,6,4,2,"stoneShade"),
    box(-24,-4,5,4,6,5,"sandstoneGray"),box(-19,-5,10,4,5,3,"steel"),
    "r 15 -12 19 2.4 1 y sandstoneGray",
  ];

  // 農業区の五棟。切妻の妻壁、棟木と軒、壁が残る隅を一棟ずつ組む。
  function qollqas(){
    const north=[
      box(0,-2,10,24,14,10,"sandstoneGray"),box(5,12,7,6,3,8,"charcoal"),
      box(-14,12,12,4,2,4,"stoneShade"),box(-23,1,14,2,5,3,"bronze"),
      box(0,0,20,28,19,2,"umber"),box(-21,11,4,3,2,3,"steel"),
    ];
    for(let i=0;i<10;i++)north.push(box(0,0,22+2*i,28,19-i*1.8,1.3,i<2?"wood":"tan"));
    north.push(rod(-30,0,41,30,0,41,1.6,"tea"),rod(7,18,22,7,0,40,1.2,"gold"),
      rod(-10,18,22,-10,0,40,1.3,"tea"),rod(-28,-18,22,-28,0,40,1.5,"wood"));
    const ventilated=[
      box(0,-1,8,26,15,8,"stoneShade"),box(0,-2,15,25,14,2,"sandstoneGray"),
      box(-17,14,7,4,2,7,"charcoal"),box(3,14,10,3,2,3,"bronze"),
      box(17,14,10,3,2,3,"bronze"),box(-26,-4,8,1,4,2,"steel"),
      box(0,-1,17,29,18,1,"wood"),
    ];
    for(let k=0;k<=20;k+=2){
      ventilated.push(box(0,-1,19+k,29,18-.86*k,1.5,"tea"),
        box(-27,-1,18+k,2,Math.max(1,15-.77*k),1.4,"sandstoneGray"));
    }
    ventilated.push(rod(-30,-1,39,29,-1,39,2,"tan"),rod(18,-1,39,18,16,18,1.5,"gold"),
      rod(-3,-1,39,-3,16,18,1,"wood"),rod(-19,-1,39,-19,16,18,1,"tan"));
    const loading=[
      box(1,-14,12,23,3,12,"stoneShade"),box(-21,0,11,3,17,11,"sandstoneGray"),
      box(22,1,11,3,16,11,"steel"),box(13,14,11,9,3,11,"sandstoneGray"),
      box(-17,14,11,4,3,11,"stoneShade"),box(0,14,21,21,3,2,"wood"),
      box(-5,17,1,9,4,1,"steel"),box(0,-1,23,28,21,1,"umber"),
    ];
    for(let h=0;h<22;h+=2)loading.push(box(0,-2,24+h,28,20-.88*h,1.4,h<4?"tea":"tan"));
    loading.push(rod(-28,-2,45,28,-2,45,2,"tea"),rod(4,-2,45,4,19,23,1,"gold"),
      rod(-16,-2,45,-16,19,23,1.2,"tea"),box(-23,1,15,2,3,3,"stoneShade"));
    const twoBays=[
      box(0,-4,9,30,12,9,"sandstoneGray"),box(-12,8,7,5,2,7,"charcoal"),
      box(15,8,7,5,2,7,"bronze"),box(-1,8,11,5,1,1,"steel"),
      box(-30,-3,11,1,3,3,"stoneShade"),box(0,-4,18,33,16,2,"umber"),
    ];
    for(let j=0;j<8;j++)twoBays.push(box(0,-4,20+j*2,33,16-j*2,1.4,j===7?"tan":"tea"));
    twoBays.push(rod(-34,-4,35,34,-4,35,1.5,"gold"),rod(-25,-4,35,-25,12,18,1,"tan"),
      rod(-2,-4,35,-2,12,18,1.3,"wood"),rod(25,-4,35,25,12,18,1.4,"tan"),
      box(0,12,2,28,4,2,"sandstoneGray"));
    const gableEnd=[
      box(1,0,12,18,24,12,"stoneShade"),box(0,23,12,18,2,12,"sandstoneGray"),
      box(1,25,7,5,2,7,"charcoal"),box(-17,-7,13,2,4,3,"bronze"),
      box(-17,9,13,2,4,3,"bronze"),box(0,0,23,22,28,1.4,"umber"),
    ];
    for(let y=0;y<21;y+=2)gableEnd.push(box(0,0,25+y,22-y,28,1.4,"tan"),
      box(0,25,23+y,Math.max(1,17-y*.78),1,1.3,"sandstoneGray"));
    gableEnd.push(rod(0,-29,46,0,29,46,1.8,"tea"),rod(0,9,46,-22,9,25,1,"wood"),
      rod(0,-9,46,-22,-9,25,1.1,"gold"),box(0,26,30,3,1,3,"charcoal"));
    return [north,ventilated,loading,twoBays,gableEnd];
  }

  // 正門から続く路地。石切場では切り出しかけた角石と割れ目のある自然石が混在する。
  const cutFace=[
    box(-11,-6,7,16,17,8,"stoneShade",3),box(-14,-6,17,12,13,5,"sandstoneGray",2),
    box(-18,-9,22,7,9,3,"steel",1),oval(12,3,11,16,20,14,"sandstoneGray"),
    box(15,11,18,8,9,6,"stoneShade",2),box(19,9,25,5,4,4,"sandstoneGray",2),
    rod(1,2,8,-5,22,2,4,"charcoal"),oval(-18,14,5,11,9,6,"moss"),
    oval(24,-14,6,9,11,8,"stoneShade"),oval(25,-16,13,6,8,3,"moss"),
  ];
  const quarry=[
    oval(-4,0,12,27,23,16,"stoneShade"),box(-9,-6,17,14,14,12,"sandstoneGray",3),
    box(9,-4,22,6,9,9,"steel",2),box(-10,14,12,12,6,7,"sandstoneGray",1),
    rod(-12,14,27,-9,22,7,1,"charcoal"),box(20,17,5,10,5,5,"steel",1),
    box(25,7,7,6,4,5,"sandstoneGray"),oval(19,-16,7,13,9,8,"moss"),
  ];
  const wayrana=[
    box(0,-23,13,31,3,13,"sandstoneGray"),box(-28,1,12,3,23,12,"stoneShade"),
    box(28,-2,10,3,22,10,"steel"),box(-28,-17,26,3,8,3,"sandstoneGray"),
    box(28,-16,23,3,9,3,"sandstoneGray"),box(1,20,9,3,3,9,"sandstoneGray"),
    box(-18,-22,15,4,4,6,"void"),box(0,-22,15,4,4,6,"void"),
    box(18,-22,15,4,4,6,"void"),box(-28,7,14,4,4,4,"void"),
    box(23,15,3,4,8,3,"stoneShade"),box(-18,17,2,7,4,2,"stoneShade"),
    box(-31,-5,8,.8,6,2,"sandstoneGray"),box(-31,13,3,.8,6,2,"steel"),
  ];
  const yard=[
    box(-26,0,10,4,29,10,"sandstoneGray"),box(-6,-25,11,21,4,11,"stoneShade"),
    box(20,-15,7,5,14,7,"sandstoneGray"),box(-9,23,7,15,4,7,"stoneShade"),
    box(-16,23,16,7,4,2,"sandstoneGray"),box(-22,-16,14,5,5,6,"steel"),
    box(14,24,8,6,4,8,"sandstoneGray"),box(-26,-3,13,5,5,6,"void"),
    box(21,12,4,4,8,4,"steel"),box(0,-21,10,4,1,5,"charcoal"),
    box(-5,-24,24,17,4,2,"sandstoneGray"),
  ];
  const gables=[
    box(-20,0,11,3,26,11,"sandstoneGray"),box(21,0,11,3,26,11,"stoneShade"),
    box(0,-24,12,21,3,12,"steel"),box(-15,24,11,7,3,11,"stoneShade"),
    box(12,24,10,8,3,10,"sandstoneGray"),box(0,24,20,12,3,2,"sandstoneGray"),
    box(0,-24,26,16,3,4,"sandstoneGray"),box(0,-24,33,10,3,4,"sandstoneGray"),
    box(0,-24,39,4,3,3,"stoneShade"),box(0,24,23,16,3,3,"sandstoneGray"),
    box(2,24,28,10,3,3,"steel"),box(1,24,34,6,3,3,"stoneShade"),
    box(0,24,39,2,3,3,"sandstoneGray"),box(0,-24,24,4,5,6,"void"),
    box(-21,9,12,4,4,5,"void"),box(-21,-8,12,4,4,5,"void"),
    box(-21,-14,4,4,6,3,"stoneShade"),box(0,26,29,3,2,3,"charcoal"),
  ];
  const terraceHall=[
    box(0,-18,11,32,3,11,"sandstoneGray"),box(-29,-4,8,3,12,8,"stoneShade"),
    box(29,0,11,3,16,11,"sandstoneGray"),box(0,0,8,2,16,8,"steel"),
    box(-18,12,4,7,3,4,"sandstoneGray"),box(11,12,6,10,3,6,"stoneShade"),
    box(-15,-18,13,3,5,5,"void"),box(16,-18,13,3,5,5,"void"),
    box(29,0,12,4,3,5,"void"),box(-26,-16,24,5,4,2,"moss"),
  ];
  const stepsWall=[
    box(-5,2,5,22,5,5,"stoneShade"),box(-15,-7,8,12,4,8,"sandstoneGray"),
    box(-24,-17,10,4,8,10,"steel"),box(9,3,12,13,4,3,"sandstoneGray"),
    box(24,4,6,6,5,6,"sandstoneGray"),box(20,1,15,6,4,2,"moss"),
    box(-12,5,10,9,3,2,"steel"),box(-27,12,3,5,6,3,"stoneShade"),
  ];


  const rearStairs=[
    box(0,-10,3,26,16,3,"stoneShade"),box(0,-16,8,26,10,3,"sandstoneGray"),
    box(-22,-11,12,4,18,7,"steel"),box(20,-14,11,5,13,7,"sandstoneGray"),
    box(-6,-22,15,14,4,7,"stoneShade"),box(-8,-19,16,4,1,4,"charcoal"),
    box(4,8,2,12,6,2,"steel"),box(5,16,1,12,3,1,"sandstoneGray"),
  ];
  const tallKancha=[
    box(0,-26,12,28,3,12,"sandstoneGray"),box(-25,-6,12,3,18,12,"steel"),
    box(25,0,10,3,26,10,"stoneShade"),box(-21,11,6,7,4,6,"sandstoneGray"),
    box(13,23,7,10,3,7,"sandstoneGray"),box(-24,20,4,4,5,4,"stoneShade"),
    box(0,-23,24,20,4,2,"sandstoneGray"),box(25,-11,24,3,11,5,"sandstoneGray"),
    box(-9,-23,14,4,4,6,"void"),box(8,-23,14,4,4,6,"void"),
    box(-25,-5,11,4,4,4,"void"),box(25,6,14,4,4,5,"void"),
    box(9,-18,3,8,4,3,"steel"),box(-25,-12,27,3,6,3,"stoneShade"),
  ];
  const lowerWall=[
    box(-9,-9,8,21,4,8,"sandstoneGray"),box(15,-6,5,13,4,5,"stoneShade"),
    box(26,5,6,4,15,6,"sandstoneGray"),box(-25,4,6,4,9,6,"stoneShade"),
    box(-25,-8,19,5,5,3,"steel"),box(-12,-10,17,8,3,2,"stoneShade"),
    box(14,-7,12,8,3,2,"sandstoneGray"),box(26,15,10,3,4,2,"moss"),
  ];
  const ridgeHall=[
    box(0,-15,10,33,4,10,"sandstoneGray"),box(-29,-1,8,4,15,8,"stoneShade"),
    box(29,-4,11,4,14,11,"sandstoneGray"),box(-28,12,6,5,5,6,"sandstoneGray"),
    box(17,13,5,6,4,5,"steel"),box(-8,13,7,5,4,7,"sandstoneGray"),
    box(29,9,18,4,5,5,"steel"),box(29,-2,25,4,8,3,"sandstoneGray"),
    box(0,-15,11,3,5,5,"void"),box(-19,-15,11,3,5,5,"void"),
    box(19,-15,11,3,5,5,"void"),box(-26,-16,21,7,3,1,"stoneShade"),
    box(-29,-5,10,5,3,4,"void"),box(26,10,4,2,3,3,"moss"),
  ];
  const edgeSeat=[
    box(0,2,5,23,6,5,"stoneShade"),box(17,-6,5,6,9,5,"sandstoneGray",1),
    box(-8,1,12,14,5,3,"sandstoneGray"),box(-19,11,6,5,5,6,"steel"),
    box(7,8,3,7,5,3,"sandstoneGray"),oval(-16,3,15,7,5,3,"moss"),
  ];
  const eastSteps=[
    box(-6,-10,7,18,6,7,"sandstoneGray"),box(6,-13,15,15,3,2,"steel"),
    box(-18,0,11,5,4,11,"stoneShade"),box(12,-1,6,8,4,6,"stoneShade"),
    box(12,7,3,9,4,3,"sandstoneGray"),box(12,14,1,9,4,1,"steel"),
    box(-18,-10,15,3,5,2,"moss"),oval(-6,1,6,8,7,7,"sandstoneGray"),
  ];

  // 木生シダは細い幹から垂れる羽状葉、着生植物は短い放射状の葉と花穂。
  function treeFern(x,y,h,lean,fronds){
    const p=[rod(x,y,0,x+lean,y,h,2.5,"umber"),oval(x+lean,y,h-3,4,4,6,"moss")];
    for(const [a,b,c] of fronds){
      const x0=x+lean,x1=x0+a*.55,y1=y+b*.55;
      const m=c>0?"lime":"moss";
      p.push(rod(x0,y,h,x1,y1,h+6,1.7,m),rod(x1,y1,h+6,x0+a,y+b,h+c,1.7,m));
      for(const t of [.38,.64,.82]){
        const px=x0+t*a,py=y+t*b,pz=h+Math.sin(t*Math.PI)*6+c*t;
        p.push(rod(px,py,pz,px-.15*b+.09*a,py+.15*a+.09*b,pz-3,1.3,m),
          rod(px,py,pz,px+.15*b+.08*a,py-.15*a+.08*b,pz-3,1.3,m));
      }
    }
    return p;
  }
  function rosette(x,y,z,s){
    return [rod(x,y,z,x-9*s,y-3*s,z+7*s,2*s,"moss"),
      rod(x,y,z,x+7*s,y+5*s,z+9*s,1.6*s,"lime"),
      rod(x,y,z,x+3*s,y-8*s,z+9*s,1.9*s,"moss"),
      rod(x,y,z,x-4*s,y+6*s,z+8*s,1.8*s,"lime"),
      rod(x,y,z+2*s,x-2*s,y,z+14*s,1.3*s,"red"),
      oval(x-2*s,y,z+14*s,2*s,2*s,4*s,"red")];
  }
  const umbrella=treeFern(-4,0,29,4,[[22,6,-4],[9,19,1],[-6,21,-2],[-19,8,3],
    [-21,-8,-5],[-8,-19,4],[11,-16,-1],[15,-15,8]]);
  const fernBank=[
    ...treeFern(-11,-4,39,-4,[[15,12,2],[-18,5,-2],[-5,-18,-1],[2,21,-5],[16,-10,3],[-11,12,5]]),
    ...treeFern(13,7,23,2,[[18,2,-1],[10,-18,2],[-7,16,3],[-13,-10,-4],[-17,2,3]]),
    oval(-5,1,4,19,8,5,"moss"),...rosette(-3,8,3,.9),
  ];
  const leaning=[
    rod(6,3,0,-7,5,26,4,"wood"),rod(-3,3,18,14,-4,32,2.4,"umber"),
    rod(-6,5,25,-20,7,33,2.5,"wood"),rod(-13,7,30,-5,18,38,1.5,"wood"),
    oval(-19,4,35,15,13,10,"moss"),oval(-6,13,41,13,16,8,"moss"),
    oval(17,-4,34,13,14,8,"moss"),oval(5,-6,42,16,11,9,"moss"),
    oval(-15,4,42,11,11,6,"lime"),oval(20,-6,40,6,11,5,"lime"),
    ...rosette(-6,4,17,.8),
  ];
  const aliso=[
    rod(-4,2,0,3,-4,36,4,"umber"),rod(0,-2,21,19,7,32,2.3,"wood"),
    rod(-1,-3,17,-15,-4,30,2.6,"wood"),rod(3,-4,35,0,0,47,2.2,"wood"),
    oval(-13,-4,32,14,15,12,"moss"),oval(19,7,36,13,11,10,"moss"),
    oval(2,-1,45,18,14,14,"moss"),oval(0,7,47,12,10,7,"lime"),
    oval(-21,-4,34,8,8,6,"lime"),oval(1,-16,39,13,10,8,"moss"),
  ];
  const epiphyte=[
    rod(-3,2,0,-6,12,15,4.2,"wood"),rod(-6,12,15,4,12,34,3,"umber"),
    rod(-6,12,15,-18,0,25,2,"wood"),rod(3,12,34,17,1,30,3,"umber"),
    oval(15,0,36,16,13,10,"moss"),oval(-18,-2,30,14,10,11,"moss"),
    oval(-4,11,39,12,15,9,"moss"),oval(12,8,42,12,10,7,"lime"),
    oval(19,-6,32,8,8,6,"moss"),...rosette(-9,12,13,1.1),...rosette(12,5,28,.8),
  ];
  const stoneFern=[
    box(-4,-8,7,16,13,8,"stoneShade",3),box(-2,-5,14,10,9,5,"sandstoneGray",2),
    oval(11,4,5,13,10,7,"moss"),...rosette(-9,6,3,1.25),...rosette(8,-11,12,.7),
  ];
  const crack=[
    oval(-11,-1,6,16,13,9,"stoneShade"),box(-6,3,12,13,9,6,"sandstoneGray",3),
    box(12,4,8,6,11,8,"stoneShade",2),box(24,-7,5,5,8,5,"sandstoneGray",2),
    oval(-22,6,11,10,9,4,"moss"),oval(9,13,3,10,6,5,"moss"),
  ];
  const flowers=[
    oval(2,4,4,14,10,5,"moss"),...rosette(-9,0,1,.85),...rosette(7,5,4,1.1),
    rod(-2,0,2,-3,-4,15,1.4,"lime"),rod(-1,2,2,1,-7,14,1.3,"lime"),
    oval(13,-7,4,6,7,6,"moss"),
  ];
  const bromeliad=[
    oval(-3,-4,4,13,7,7,"moss"),oval(7,2,6,8,8,6,"moss"),...rosette(-8,1,6,.87),
    ...rosette(2,6,1,1.1),...rosette(11,-9,3,.72),
  ];
  const hillside=[
    box(2,-3,6,27,16,6,"stoneShade",2),box(-6,1,14,18,14,8,"sandstoneGray",3),
    rod(-22,-11,18,-13,15,20,2,"stoneShade"),oval(17,5,12,11,13,9,"moss"),
    oval(-21,4,10,11,10,7,"moss"),...rosette(15,13,12,.94),
  ];

  const fort=llaqtaPunku();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:7,place:"ペルー",
    name:"マチュピチュの正門と段々畑",
    site:"クスコ県・マチュピチュ遺跡の市街地と農業区",
    landmark:"マチュピチュの正門（リャクタ・プンク）",
    description:"山の尾根にあるマチュピチュの正門では、一枚の大きな石が左右の柱をつないでいる。石畳を歩くと、見張り小屋の下に段々畑が広がり、谷に向かう斜面には食べ物をしまう倉庫が並ぶ。",
    sources:[
      ["ペルー文化省・参観規程｜太陽の門の道と市街地正門の区別","https://www.machupicchu.gob.pe/documents/2020/5_mayo/Reglamento%20de%20Visita.pdf#page=7"],
      ["クスコ文化局・第2巡路A｜農業区から空堀を越える順序","https://www.machupicchu.gob.pe/wp-content/uploads/2024/06/C2-R2A.pdf#page=1"],
      ["クスコ文化局・第4巡路｜倉庫、水路、空堀と太陽の神殿の位置","https://www.machupicchu.gob.pe/wp-content/uploads/2022/07/CIRCUITO-4.pdf#page=1"],
      ["保護区管理計画・現況調査｜農業区の二つの高さと祭石","https://www.machupicchu.gob.pe/wp-content/uploads/2024/05/1-11-DIAGNOSTICO-Y-ANEXOS-PLAN-MAESTRO-DEL-SHM.pdf#page=120"],
      ["Bastante・Fernández・Astete『マチュピチュの学際研究』｜空堀の走向と排水","https://catedraunesco.usmp.edu.pe/pdf/machupicchu-tomo-II.pdf#page=234"],
      ["PROMPERÚ・遺跡案内図｜山を望む台形の門と神殿の窓","https://repositorio.promperu.gob.pe/server/api/core/bitstreams/7a093af6-257f-4e44-ab0e-d09723cf6d4b/content#page=1"],
      ["Rebecca Hinson『Machu Picchu』｜正門の巨石のまぐさ、柱と敷石","https://rebeccahinsonpublishing.com/look-inside/Spanish/Machu%20Picchu%20Spanish.pdf#page=11"],
      ["Mis Apuntes・Llaqta Punku｜門の内面に残る留め具の穴","https://misapuntesvadillo.blogspot.com/p/anotaciones.html"],
      ["Oxford Research Encyclopedia・Machu Picchu｜市街地の上下と円弧状の塔","https://eccser.org/133/topic2/133t02text2.pdf#page=5"],
      ["Jesús Puelles『インカの土木技術』図2〜4｜空堀の断面と神殿の岩盤","https://www.machupicchu.gob.pe/wp-content/uploads/2022/02/15-Art.-Ingenier%C3%ADa-inka-de-Machupijchu.pdf#page=13"],
      ["Luis G. Lumbreras『皇帝の霊廟』図6・7｜南の古道と南東斜面の草葺き倉庫","https://www.machupicchu.gob.pe/wp-content/uploads/2022/02/26-Art.-Machu-Piqchu-el-mausoleo-del-emperador.pdf#page=23"],
      ["Arqueología del Perú・農業区｜五棟の倉庫と西の同心円状の段畑","https://arqueologiadelperu.com/machu-picchu-sector-agricola/"],
      ["Frederick Farrar・現地写真記録｜門と石切場から見下ろす神殿","https://frederickfarrar.com/the-natgeo-tour.html"],
      ["Kurt Buzard・遺跡入口の写真集｜長辺が開いた見張り小屋と空堀沿いの大階段","https://traveltoeat.com/sanctuary-of-machu-pichu-introduction-peru/"],
      ["Mi Cámara・マチュピチュ写真案内｜石門の背面と神殿の石組み","https://micamara.es/machu-picchu/"],
      ["iMachupicchu・見張り小屋｜木の梁、イチュの屋根と三つの窓","https://imachupicchu.com/es/casa-guardian/"],
      ["Boleto Machu Picchu・彫刻岩｜見張り小屋の背後の平らな岩と刻み段","https://www.boletomachupicchu.com/roca-funeraria-machu-picchu/"],
      ["J. G. Ochoa『保護区の生物多様性』｜割れた花崗岩、雨季と雲霧林","https://www.machupicchu.gob.pe/wp-content/uploads/2022/02/34-Art.-Biodiversidad-anotada-del-Santuario-Hist%C3%B3rico-de-Machupicchu-especies-end%C3%A9micas-y-amenazadas.pdf#page=11"],
      ["UNEP-WCMC・世界遺産資料｜尾根の鞍部、木生シダと着生植物","https://world-heritage-datasheets.unep-wcmc.org/datasheet/output/site/historic-sanctuary-of-machu-picchu/"],
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("llaqta-punku",fort);
      const put=(name,p,u,v,s,angle=0)=>{
        model(name,p);
        scene.place(name,u,v,s,art.camera.heading+angle);
      };
      put("torreon",torreon(),18,-299,1.01,-11);
      put("stone-yard",tallKancha,3,-171,1.03);
      put("inner-stairs",rearStairs,-65,-162,.98,2);
      put("court-wall",stepsWall,19,-68,1.06,-4);
      put("watch-passage",wayrana,-96,-61,1.05,1);
      put("terrace-house",terraceHall,-167,-61,.99,2);
      put("paved-room",gables,-80,125,1.21,87);
      put("quarry",quarry,-157,119,1.11,23);
      put("unmoved-rock",cutFace,-131,231,1.03,12);
      put("western-room",yard,-4,141,1.14,90);
      put("outer-perimeter",edgeSeat,14,231,1.22,8);
      put("storage-court",lowerWall,30,-398,1.1,16);
      put("kallanka",ridgeHall,278,512,1.19,3);
      put("guardhouse",lookout(),380,517,1.58,2);
      put("carved-waka",altar,497,539,1.26,-8);
      const [first,air,wide,low,end]=qollqas();
      put("north-qollqa",first,476,-282,1.07,86);
      put("vented-qollqa",air,568,-275,1.07,86);
      put("delivery-qollqa",wide,700,-270,1.04,86);
      put("double-qollqa",low,766,-329,1.05,86);
      put("south-qollqa",end,887,-323,1.07,-4);

      // 東の低い畑。空堀と倉庫の間は石段脇に露岩が残る。
      put("bank-granite",crack,371,-350,.98,81);
      put("lower-waka",[
        box(0,0,7,22,12,7,"sandstoneGray",3),box(-8,-1,17,12,9,7,"stoneShade",2),
        box(12,-3,13,7,7,3,"steel",1),oval(-15,5,4,10,10,5,"moss"),
      ],291,-321,.93,17);
      put("ditch-plants",flowers,254,-249,.77,2);
      put("ledge-ferns",umbrella,417,-408,.85,-20);
      put("mossy-ledge",stoneFern,495,-410,.93,62);
      put("cliff-bromelia",bromeliad,585,-392,.84,-20);
      put("south-wall",eastSteps,871,-260,1.11,86);
      put("drain-scrub",[
        oval(-7,-1,4,9,5,6,"moss"),oval(6,-3,5,10,7,6,"lime"),
        rod(-7,2,4,-12,0,14,1.1,"moss"),rod(-7,3,4,-8,6,12,1.2,"moss"),
      ],790,-252,.93,19);
      put("dry-slope",hillside,955,-292,.91,43);

      // 見晴らし台と西斜面。建物の軒下と二本の階段は開けておく。
      put("quarry-fern",fernBank,75,339,1.06,19);
      put("upper-boulder",[
        box(-6,0,7,14,9,7,"stoneShade",2),oval(9,-4,4,11,7,6,"sandstoneGray"),
        oval(5,0,3,6,12,4,"moss"),
      ],141,380,.99,14);
      put("stone-path-fern",[...rosette(-7,1,0,.9),...rosette(6,-6,0,.69)],190,411,.93,-10);
      put("western-aliso",aliso,178,553,1.25,-36);
      put("western-fern",treeFern(0,3,23,-5,[[24,9,2],[9,-20,1],[-13,-18,5],
        [-20,6,-4],[1,23,-5],[19,-9,3]]),223,602,1.34,-26);
      put("shaded-outcrop",[
        box(-2,0,6,21,12,6,"stoneShade",2),box(-11,-2,14,9,8,4,"sandstoneGray",2),
        oval(12,-5,10,11,9,6,"moss"),...rosette(6,3,8,.84),
      ],285,645,1.03,34);
      put("canopy",leaning,315,729,1.46,-14);
      put("west-flower",[
        oval(0,0,5,12,8,6,"moss"),rod(1,-2,8,-7,-6,13,1.4,"lime"),
        rod(0,2,8,8,4,14,1.1,"lime"),...rosette(-5,6,5,.78),
      ],391,691,.96,9);
      put("west-underwood",[
        oval(-10,-3,8,17,13,10,"deepTeal"),oval(10,-7,9,15,11,12,"moss"),
        oval(-10,8,14,12,13,11,"moss"),oval(11,5,7,17,14,8,"moss"),
        ...treeFern(8,0,26,-5,[[22,13,-5],[-15,16,-4],[-22,-10,3],[3,-19,2],[16,-12,7]]),
      ],380,829,1.45,38);
      put("epiphytes",epiphyte,464,833,1.39,-27);
      put("lichen",[
        oval(1,1,5,19,11,7,"stoneShade"),box(9,1,11,9,8,4,"sandstoneGray",2),
        oval(-12,4,8,9,5,4,"moss"),
      ],450,629,.89,16);
      put("low-flower",[oval(0,0,4,14,8,4,"moss"),...rosette(6,-2,4,1)],
        589,602,.86,29);
      put("brush",[
        oval(0,4,8,22,13,10,"deepTeal"),oval(-11,1,13,15,11,11,"moss"),
        oval(13,-8,9,13,14,12,"moss"),oval(14,-9,18,7,8,6,"lime"),
        oval(-7,9,11,11,9,6,"moss"),...rosette(-4,8,8,1),
      ],581,768,1.38,42);
      put("ridge-copse",[
        rod(-15,3,0,-8,-2,34,3,"wood"),rod(-7,-2,25,12,1,35,2,"wood"),
        rod(13,0,0,12,4,22,3,"umber"),oval(-11,-8,35,14,12,12,"moss"),
        oval(11,4,36,16,12,8,"moss"),oval(11,7,25,15,12,10,"deepTeal"),
        oval(19,-2,27,11,9,7,"moss"),oval(-13,-8,44,9,9,7,"lime"),
        ...treeFern(-9,9,14,-2,[[15,3,-2],[-14,7,1],[0,14,-3],[12,-8,2]]),
      ],668,692,1.3,37);
      put("ridge-ferns",[
        ...treeFern(2,-9,26,6,[[9,22,1],[-16,12,-3],[-9,-23,3],[19,-15,4],[23,5,-5]]),
        ...treeFern(-12,8,14,-1,[[15,14,2],[-17,3,-6],[-6,-11,4],[1,20,-1]]),
      ],727,661,1.46,8);
      put("south-rock",[
        oval(0,0,12,24,16,14,"stoneShade"),box(12,4,14,9,14,10,"sandstoneGray",2),
        oval(-13,9,8,13,13,10,"moss"),...rosette(-6,7,14,1.24),
      ],817,625,1.1,-33);
      put("south-bank",[
        oval(-12,-4,7,13,10,9,"moss"),oval(7,4,9,17,10,11,"moss"),
        oval(14,-3,13,8,6,6,"lime"),...rosette(0,5,13,.93),
      ],712,560,1.17,45);
      put("south-garden",[
        rod(0,0,0,-4,-8,11,1.8,"moss"),rod(5,2,0,9,-5,8,1.6,"lime"),
        ...rosette(-11,1,0,.77),
      ],761,435,.96,-30);
      put("bend",[
        oval(2,0,3,9,7,4,"moss"),...rosette(-7,2,0,.76),...rosette(5,-1,6,.72),
      ],552,438,.92,31);
      put("sunny-wall",[
        box(-15,-3,6,14,7,6,"stoneShade"),box(9,-6,3,14,5,3,"sandstoneGray"),
        box(-14,0,13,13,4,2,"sandstoneGray"),box(20,1,6,6,8,6,"steel"),
        oval(18,3,11,7,7,4,"moss"),
      ],908,382,1.22,40);

      // 南の登り道では岩盤が露出し、雨の多い谷筋に森林が集まる。
      put("southern-terrace",[
        rod(-17,-4,0,-9,0,29,4,"umber"),rod(-10,0,24,8,7,35,3,"wood"),
        oval(-12,3,32,15,10,11,"moss"),oval(6,4,38,14,11,9,"moss"),
        oval(14,2,40,8,7,6,"lime"),oval(-10,-8,25,14,12,8,"deepTeal"),
        oval(8,0,8,19,10,10,"moss"),...rosette(-13,5,17,.9),
      ],916,581,1.32,16);
      put("outer-pebble",[
        oval(-7,5,8,13,7,10,"stoneShade"),box(9,1,7,7,11,7,"sandstoneGray",2),
        oval(20,-4,3,9,7,5,"moss"),...rosette(-2,3,8,1.08),
      ],955,441,1.21,-22);
      put("bracket",[
        ...treeFern(8,0,29,1,[[10,15,4],[11,-15,-3],[-8,-21,1],[-24,6,2],[3,23,-4]]),
        box(-7,4,6,10,13,6,"stoneShade",2),oval(-4,9,12,11,8,5,"moss"),
      ],985,388,1.18,50);
      put("ravine-edge",[
        oval(-9,-1,10,16,9,12,"moss"),oval(9,-8,6,13,12,8,"moss"),
        oval(2,8,11,11,13,10,"lime"),...rosette(-1,-5,14,1.07),
      ],1086,456,1.29,-7);
      put("low-boughs",[
        rod(-3,1,0,-9,4,19,3,"wood"),rod(-9,4,19,11,3,29,2,"umber"),
        oval(-8,2,23,15,12,9,"moss"),oval(9,0,30,15,12,11,"moss"),
        oval(13,3,36,10,8,6,"lime"),...rosette(-11,9,15,.91),
      ],1102,299,1.13,3);
      put("eastern-wood",[
        rod(-10,0,0,-9,-3,29,4,"wood"),rod(-9,-3,21,-21,-2,26,2,"umber"),
        rod(12,9,0,8,6,40,3,"umber"),rod(9,7,31,19,-2,34,2,"umber"),
        oval(-17,-6,27,14,12,10,"deepTeal"),oval(-9,0,34,14,15,11,"moss"),
        oval(11,6,42,14,15,14,"moss"),oval(20,-1,37,12,14,9,"moss"),
        oval(9,11,49,12,10,8,"lime"),...rosette(-7,3,13,.8),
      ],1220,466,1.32,-27);
      put("southern-fern",treeFern(1,4,23,-2,[[-20,2,-4],[-18,-11,5],
        [7,-18,-1],[23,3,5],[13,16,-3],[-7,21,1]]),1155,121,1.03,38);
      put("end-ledge",[
        box(-7,-1,7,16,9,7,"stoneShade",2),oval(11,0,5,12,12,8,"sandstoneGray"),
        oval(-14,-5,13,11,6,4,"moss"),...rosette(2,8,5,.87),
      ],1220,86,.96,-31);
      put("trail-side",[
        rod(2,0,0,2,-3,11,1.4,"lime"),...rosette(-6,1,0,.94),
      ],1116,53,1.04,-21);
      put("moss-cleft",[
        box(-6,5,13,13,15,13,"stoneShade",3),box(10,-6,9,10,12,9,"sandstoneGray",3),
        rod(1,0,24,-8,9,18,2.5,"moss"),oval(6,8,4,14,8,6,"moss"),
        ...rosette(7,3,16,1.13),
      ],1244,277,.99,-36);
      put("gully",[
        rod(4,0,0,-4,5,38,3,"umber"),rod(-4,4,30,15,11,36,2,"umber"),
        oval(4,2,43,18,16,14,"moss"),oval(13,7,39,14,10,9,"moss"),
        oval(-12,6,35,16,11,12,"deepTeal"),oval(-5,3,49,12,11,8,"lime"),
        ...treeFern(-16,1,21,-1,[[-10,9,3],[15,14,-5],[12,-6,-1],[-6,-17,1]]),
      ],1345,345,1.4,7);
      put("tree-line",[
        ...treeFern(-5,1,32,-2,[[21,13,-3],[10,-18,0],[-23,-11,5],[-16,5,-3],[-7,28,1]]),
        oval(12,-1,11,14,14,14,"moss"),oval(17,8,14,10,12,6,"lime"),
        ...rosette(1,9,5,1.07),
      ],1348,536,1.46,34);
      put("drift",[
        oval(-12,-3,7,18,14,9,"stoneShade"),box(11,-3,13,11,15,14,"sandstoneGray",3),
        oval(14,2,22,14,11,9,"moss"),oval(-8,8,11,12,9,6,"moss"),
        ...rosette(-3,3,14,.95),
      ],1406,443,1.37,-28);
      put("top-brush",[
        oval(-13,3,11,15,13,12,"deepTeal"),oval(8,-5,14,18,16,13,"moss"),
        oval(6,9,13,14,12,10,"moss"),oval(10,0,23,9,10,7,"lime"),
        ...rosette(-11,4,15,1.16),
      ],1410,301,1.25,52);
      put("palm-fronds",[
        ...treeFern(9,-3,35,-6,[[23,2,2],[11,-21,6],[-9,-16,-3],[-26,1,1],[-9,18,4],[10,20,-4]]),
        ...treeFern(-12,8,20,-4,[[-14,-7,-2],[6,17,3],[19,-7,6],[2,-15,-5]]),
      ],1516,310,1.43,-11);
      put("east-crown",[
        rod(0,0,0,10,1,31,4,"umber"),rod(7,1,21,-8,2,33,2.6,"wood"),
        oval(-11,-5,35,18,16,12,"moss"),oval(13,1,32,16,12,13,"deepTeal"),
        oval(4,6,42,16,11,10,"moss"),oval(-17,-3,36,8,9,7,"lime"),
        oval(2,7,45,12,8,9,"lime"),
      ],1572,422,1.37,-42);
      put("pathside",[
        box(2,0,10,18,12,10,"stoneShade",2),oval(-3,-4,19,14,11,7,"moss"),
        ...treeFern(-12,3,23,2,[[17,6,5],[9,-8,0],[-17,7,-4],[7,19,1]]),
      ],1159,-161,1.12,15);
      put("east-tip",[
        oval(14,0,6,12,9,7,"moss"),oval(-10,7,6,13,12,8,"moss"),
        rod(-11,2,0,-14,5,21,3,"wood"),oval(-12,3,25,14,16,14,"moss"),
        oval(-18,8,29,9,10,7,"lime"),...rosette(15,-5,11,.95),
      ],1098,-244,1.14,3);
      put("high-cut",[
        oval(0,0,9,22,17,11,"stoneShade"),box(6,1,18,12,10,6,"sandstoneGray",2),
        oval(-14,8,10,9,10,8,"moss"),
      ],1070,-136,1.12,27);

      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"llaqta-punku",x,y,scale*fortScale);}};
    }
  },0));
})();
