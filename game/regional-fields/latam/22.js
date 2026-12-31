"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.77;
  const theta=-Math.atan(.16), c=Math.cos(theta), d=Math.sin(theta);
  const trackAngle=heading+90+theta*180/Math.PI, stockScale=1.75;
  const trackPoint=(s,t=0)=>[c*s-d*t,420+d*s+c*t];
  const halfGauge=4*stockScale, abutment=462, span=64*stockScale, gorgeEnd=abutment+3*span;
  const onBridge=s=>s>abutment&&s<gorgeEnd;
  const {noise,clamp}=createFieldTerrainGrid();
  function ease(t){
    t=clamp(t,0,1);
    return t*t*(3-2*t);
  }

  const colors={
    pasture:"#a4c371",guinea:"#90ad55",seed:"#c4c96b",reedy:"#749951",
    fern:"#508558",jungle:"#376957",shade:"#326254",ash:"#776d68",
    rock:"#8e7e69",silt:"#ac9576",gravel:"#b59d7d",straw:"#c6b978",
    soil:"#c89461",verge:"#dab580",earth:"#e7c691",cart:"#d5ac74",
    yard:"#cbbea3",slab:"#e2d5b8",crack:"#b2a589",sleeper:"#846452",
    stone:"#968f85",web:"#515360",rail:"#646177",inlay:"#867768",
    asphalt:"#86888a",chalk:"#f5e0a5",umber:"#70574f",clinker:"#b9ac96"
  };
  const walkableMaterials=new Set(["pasture","guinea","seed","reedy","straw","soil","verge",
    "earth","cart","yard","slab","crack","chalk","inlay","clinker","gravel"]);
  const yardSurface=(u,v,n)=>n>.76?"clinker":(u+1216)%61<3.4||(v+936)%39<3?"crack":"yard";
  function sample(u,v){
    // s は線路を進む距離、t はホーム側。敷居前の側線のみ車庫の正面から曲げる。
    const s=c*u+d*(v-420), t=-d*u+c*(v-420);
    const side=s<0?s:s>1050?s-1050:0;
    const radius=side?Math.hypot(side,t+346):Math.abs(t+346);
    const loop=Math.abs(radius-346);
    const patch=noise(u/92,v/73), grain=noise(u/17,v/14);
    const swale=noise((u+v*.42)/47,(v-u*.18)/32);
    let z=0,material=patch<.24?"guinea":patch>.74?"seed":"pasture";
    if(swale>.75&&grain>.47) material="straw";
    if(patch<.16&&swale>.42) material="reedy";

    // 北側の線路際は造成面、その外は雨で溝を刻まれた緑の山裾。
    if(t< -820||u< -315){
      const h=ease(Math.max((-t-820)/232,(-315-u)/216));
      const fold=noise((u+v*.53)/128,v/215);
      z=h*(30+66*fold+24*patch);
      material=h<.1?material:fold<.33?"jungle":swale>.56?"fern":patch>.53?"guinea":"reedy";
      if(h>.4&&fold>.68&&grain>.42) material="ash";
    }
    if(t>266&&s<352){
      const h=ease((t-266)/141)*ease((380-s)/135);
      z=h*(19+39*patch);
      if(h>.17) material=swale>.75?"fern":patch>.58?"reedy":"guinea";
    }
    // 整備棟の土間から道が分かれ、一方は踏切、もう一方は沿線の集落に続く。
    const main=33*Math.sin((u-76)/161)-.034*(u-76)+56*ease((u-620)/270)*(1-ease((u-945)/192));
    const width=35+10*patch+13*ease((342-u)/167);
    const rut=Math.abs(v-main);
    // ループの外だけが丘に続く。曲線の路盤と道を同一の平場に載せる。
    if(s>1050&&t> -600){
      const bank=ease((s-1050)/190)*ease((radius-394)/155)*ease((rut-width-10)/65);
      z=bank*(11+16*patch);
      if(bank>.38)material=swale>.6?"reedy":"guinea";
    }
    if(u>22&&rut<width+8){
      material=rut>width?"verge":Math.abs(rut-17)<3.6||grain<.17?"cart":"earth";
    }
    const service=165+251*ease(v/206);
    if(v>0&&v<218&&Math.abs(u-service)<36) material=grain>.72?"cart":"earth";
    const forecourt=Math.max(Math.abs(v+13)-109,(u+.38*Math.abs(v))-273,-u-16);
    if(forecourt<12) material=forecourt<0?yardSurface(u,v,grain):"gravel";
    if(u< -26&&u> -240&&Math.abs(v-15)<120) material=swale>.5?"straw":"guinea";

    const back=420-692/c-.16*u;
    const lane=(back-182)/2+12*Math.sin((u-480)/88);
    const villageRoad=v< -184&&Math.abs(v-lane)<22;
    if(villageRoad) material=Math.abs(v-lane)>17?"verge":grain<.23?"soil":"cart";
    if(u>585&&u<648&&v>lane&&v<main&&Math.abs(u-615+.064*v)<17) material="verge";

    // 舗装に埋めた車庫線。集落道との交点では枕木の代わりに踏切板を敷く。
    if(u>=52&&u<540&&v<64){
      const ratio=clamp((u-115)/405,0,1), bend=ease(ratio);
      const line=-36+(back+36)*bend;
      const slope=-.16*bend+(back+36)*6*ratio*(1-ratio)/405;
      const gap=Math.abs((v-line)/Math.sqrt(1+slope*slope));
      const second=Math.abs(v-line*ease((u-114)/135));
      const width=Math.min(gap,second);
      if(width<29&&v> -223){
        material=width>24?"crack":width>21?"chalk":yardSurface(u,v,grain);
        if(Math.abs(width-halfGauge)<2.25) material="inlay";
      }
      if(v<= -223&&gap<19){
        material=Math.abs(gap-halfGauge)<2.2?"rail":villageRoad?"slab":(u-.73*v)%14<5?"sleeper":"stone";
      }
    }

    // 橋桁を支える二つの裾広がりの橋脚は、乾いた谷の両側の平場に立つ。
    if(v>204&&s>322&&s<1090){
      const head=ease((v-204)/81);
      const shift=clamp(Math.abs(t)/98,0,1);
      const mid=630+shift*(.32*Math.abs(t)+25*Math.sin(Math.abs(t)/53)+22*(patch-.5));
      const breadth=168+shift*((t<0?-14:27)+16*Math.sin(t/73)+23*(swale-.5));
      // 左橋台の上流には踏切への取付道路が通る幅の尾根を残す。
      const rim=Math.min(breadth-Math.abs(s-mid),s-abutment-18*ease((-t-9)/76));
      if(rim>0){
        const cut=ease(rim/49)*head;
        const fall=ease((t-38)/140);
        z=-84*cut-17.5*cut*fall;
        const bed=Math.abs(s-mid-12*Math.sin(t/39));
        if(cut>.04){
          material=cut<.23?"reedy":cut<.76?swale>.55?"fern":"rock":patch>.56?"jungle":"shade";
          if(cut>.83&&bed<49+10*swale) material=grain<.21?"ash":swale>.58?"rock":"silt";
          if(cut>.87&&bed<19+9*grain) material=grain<.4?"ash":"gravel";
          if(rim<56&&patch>.57&&grain>.41) material="ash";
        }
        if(Math.abs(t)<21&&onBridge(s)&&Math.min(s-abutment,gorgeEnd-s)<18){
          material="stone";
          z=-3.5*Math.floor(Math.min(s-abutment,gorgeEnd-s)/3.5);
        }
      }
    }
    // 狭い乗降場の外へバスが回り込む。構内へ渡る道路は構内踏切でレールと同じ高さ。
    const turn=444-72*ease((t-26)/149);
    if(t> -146&&t<192&&Math.abs(s-turn)<18){
      material=Math.abs(s-turn)>14?"chalk":"asphalt";
      z=0;
    }
    const access=98+76*ease((s-225)/148);
    if(s> -126&&s<378&&Math.abs(t-access)<33){
      material=Math.abs(t-access)>28?"slab":"asphalt";
      if(Math.abs(t-access)<2.1&&(s+400)%29<15) material="chalk";
    }
    if(s>22&&s<429&&t>17&&t<66){
      material=t<22?"chalk":t>60?"crack":(s+6)%39<3.5?"yard":"slab";
    }
    if(s>24&&s<417&&t< -17&&t> -39) material=grain>.65?"slab":"yard";
    if(s>78&&s<338&&t>134&&t<265&&t>access+35){
      material=grain>.76?"crack":"clinker";z=0;
    }

    // ホームを出た線路はガットの両橋台でいったん途切れ、上の桁のレールにつながる。
    if(loop<23&&!(onBridge(s)&&t> -30)){
      z=0;
      const dist=side?346*Math.atan2(t+346,Math.abs(side)):s;
      const flush=t> -30&&Math.abs(s-444)<18||side>0&&rut<width+8;
      material=Math.abs(loop-halfGauge)<2.25?"web":flush?"slab":
        loop<15&&(dist+1400)%14<5?"sleeper":grain>.63?"clinker":"stone";
    }
    if(s>402&&s<977&&t< -662){
      const lead=ease((s-402)/139)*ease((977-s)/138), siding=Math.abs(t+692+68*lead);
      if(siding<18){
        z=0;
        material=Math.abs(siding-halfGauge)<2.1?"umber":siding<14&&s%16<4?"sleeper":patch>.5?"straw":"reedy";
      }
    }
    return {material,z};
  }
  const terrain={base:"land",color:colors.pasture,floorColor:colors.pasture,features:[],
    colors,walkableMaterials,sample,
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,361,32,[.73,.84,.93,1,1.085,1.17,1.27]);
    }};

  function needsmust(){
    const p=[
      // 背の高い工場の白い波板と、扉の内側の暗い整備坑。
      box(1,-22,15,31,17,15,"foam"),
      box(1,-39,15,31,1,15,"steel"),
      box(1,-5,2,31,1,2,"steel")
    ];
    for(let x=-29;x<=31;x+=3) p.push(box(x,-4,16,.5,.55,14,"iv"));
    for(const [x,w,lift] of [[-19,7,16],[0,9,24],[21,8,20]]){
      p.push(
        box(x,-5,13,w+1.5,2,13,"slate"),
        box(x,-10,lift/2,w,10,lift/2,"void"),
        box(x,-13,lift/2,w,5,lift/2,"deep"),
        box(x,-8,lift/2,w-1,1,lift/2,"ink"),
        box(x+w,-6,lift/2,.7,2,lift/2,"slate"),
        box(x+w-1,-6,lift/2,.7,2,lift/2,"deep"),
        box(x,-4,(lift+26)/2,w,.7,(26-lift)/2,"ash"),
        box(x,-3,lift,w,1,.6,"steel"),
        box(x,-3,28,2,1,1,"sun")
      );
      for(let z=lift+3;z<=25;z+=3) p.push(box(x,-3,z,w,.5,.5,"steel"));
      for(const sign of [-1,1]) p.push(box(x+sign*(w+1),-3,13,.7,.7,13,"deep"));
    }
    p.push(
      // 左の低い間口と事務室の継ぎ目。右側の検修線に橙色の保線機を収める。
      box(-19,-16,6,6,2,6,"deepTeal"),box(-19,-13,9,6,1,1,"red"),
      box(-19,-13,13,5,1,2,"steel"),box(-19,-12,4,5,1,2,"slate"),
      box(21,-11,3,6,7,2,"ink"),box(21,-10,9,6,6,5,"sun"),
      box(21,-4,9,6,1,5,"clay"),box(21,-3,9,4,1,4,"steel"),
      box(21,-3,4,6,1,1,"red"),box(21,-1,4,2,1,1,"deep"),
      box(21,-14,14,6,3,3,"tea"),box(21,-11,15,5,1,2,"deep"),
      box(21,-14,18,7,4,.8,"sun"),box(23,-7,16,1,1,2,"bronze")
    );
    for(const x of [18,21,24]) p.push(box(x,-2,9,.6,.7,3,"deep"));
    for(const x of [17,25]) p.push(box(x,-2,13,.8,.7,.8,"gold"));
    // 主棟よりも一段下がった事務棟。左の妻側にも二階の窓をまわす。
    p.push(box(-39,-24,10,9,13,10,"iv"),box(-39,-24,1,9,13,1,"tan"),
      box(-39,-24,11,9.6,13.6,.7,"ash"));
    for(const y of [-32,-24,-16]) p.push(box(-48,y,15,1,2.6,2.5,"wood"),
      box(-49,y,15,.6,1.75,1.8,"deepTeal"));
    p.push(box(-48,-29,5,1,3,4,"steel"),box(-49,-29,5,.5,2.6,3,"deep"),
      box(-48,-17,6,1,3,2.5,"sea"),box(-40,-11,15,4,1,2.5,"wood"),
      box(-40,-11,6,4,1,3,"deep"),box(-40,-9,10,6,2,.7,"redTile"),
      box(-29,-7,18,1.5,2,14,"steel"),box(31,-5,15,1,2,15,"steel"));
    // 浅い寄棟の稜線と水切り。幅広の屋根と細い下屋を別々に葺く。
    p.push(box(1,-21,30,34,20,1.3,"slate"),box(-40,-24,20,11,15,1,"steel"));
    for(let i=0;i<7;i++) p.push(box(1,-21,32+i,33-2.45*i,19-2.74*i,.9,i===0?"steel":"foam"));
    for(let i=0;i<5;i++) p.push(box(-40,-24,21+i,11-2*i,15-2.7*i,.8,"iv"));
    for(const x of [-12,-6,0,6,12]) p.push(rod(x,-21,38,x,-2,32,.63,"steel"));
    p.push(rod(-16,-21,38,-32,-2,32,1,"ice"),rod(18,-21,38,34,-2,32,1,"ice"),
      rod(-16,-21,38,-32,-40,32,1,"steel"),box(1,-21,38,17,1,1,"iv"),
      box(0,-2,28,6,1,.8,"deepTeal"),box(-22,-5,28,.7,1,.8,"ink"));
    return p;
  }
  const fort=needsmust();

  // 駅の車両と橋の軌間は同じ。左右の動輪を車軸の先に置き下端を z=0 にそろえる。
  function runningGear(axles,r=2.4){
    const p=[];
    for(const x of axles){
      p.push(rod(x,-4,r,x,4,r,1,"charcoal"));
      for(const y of [-4,4]) p.push(oval(x,y,r,r,1.4,r,"ink"),
        oval(x,y*1.25,r,r*.54,1,r*.54,"slate"));
    }
    return p;
  }
  const lyd2=[
    ...runningGear([-12,-4,4],3),
    box(0,0,6,20,7,1.5,"charcoal"),box(0,0,8,20,8,1.2,"red"),
    box(0,0,10,19,7,2,"deepTeal"),box(-12,0,16,6.5,8,5,"foam"),
    box(-12,0,22,8,9,1,"steel"),box(-12,0,23,7,8,.5,"iv"),
    box(-12,8,17,5,1,3,"deep"),box(-12,9,17,.7,.6,3,"iv"),
    box(-12,-8,17,5,1,3,"deep"),box(-6,0,18,1,7,2.4,"cobalt"),
    box(-6,0,18,1,1,3,"foam"),box(-12,8,12,6,1,1,"red"),
    box(7,0,14,12,6,4,"iv"),box(8,0,11,12,6,1.5,"moss"),
    box(7,0,13,12,6.5,.65,"red"),box(7,6,15,10,1,2,"deepTeal"),
    box(8,0,18,12,5,1,"foam"),box(19,0,14,1,5,4,"ink"),
    box(20,0,14,.7,4,1,"steel"),box(21,0,7,1,7,2,"red"),
    box(21,0,5,1,2,1,"bronze"),box(-21,0,5,1,3,1,"bronze"),
    rod(0,0,18,0,0,24,1.7,"charcoal"),box(0,0,25,2,2,1,"deep"),
    rod(-14,-3,24,-10,-3,24,1,"gold"),
    ...[1,5,9,13].map(x=>box(x,7,15,.6,1,2,"steel")),
    ...[-1,1].flatMap(k=>[oval(20,k*5,17,1.3,1.3,1.3,"gold"),
      rod(-13,k*6,3,5,k*6,3,.78,"steel"),
      rod(18,k*8,8,18,k*8,13,.65,"iv"),rod(18,k*8,13,11,k*8,13,.65,"iv")])
  ];
  const generator=[
    ...runningGear([-17,-12,12,17]),
    box(0,0,5,23,7,1.5,"deep"),box(-1,0,4,7,5,2,"bronze"),
    box(0,0,8,21,8,3,"moss"),box(0,0,11,21,8,1,"red"),
    box(0,0,16,21,8,4.5,"iv"),box(0,0,21,21,8,.7,"steel"),
    box(0,0,22,21,6,.7,"foam"),box(10,0,23,6,5,1,"steel"),
    box(-14,0,23,4,6,1,"ash"),box(-13,0,24,3,4,1,"deep"),
    box(6,8,16,10,1,3,"slate"),box(-14,8,14,4,1,6,"steel"),
    box(-14,9,16,2,.5,2,"deepTeal"),box(-7,8,16,1,1,2,"ice"),
    ...[-1,1].flatMap(k=>[box(22*k,0,6,2,3,1,"ink"),
      oval(10+3*k,0,24,2.5,3,.6,"deepTeal")]),
    ...[0,4,8,12,16].map(x=>box(x,9,16,.5,.7,3,"steel"))
  ];

  function islandSeries(tail){
    const half=tail?34:32;
    const p=[
      ...runningGear([-half+7,-half+12,half-12,half-7]),
      box(0,0,5,half-1,8,1,"charcoal"),box(0,0,4,12,6,2,"deep"),
      box(0,0,8,half-3,9,2,"moss"),box(0,0,11,half-3,9,.8,"red"),
      box(0,0,17,half-3,9,5.5,"foam"),box(0,0,23,half-2,9,1,"iv"),
      box(0,0,24,half-1,9,.8,"steel"),box(0,0,25,half-2,8,.5,"wood"),
      box(0,0,36,half,10,.8,"deepTeal"),box(0,0,37,half,8,.8,"iv"),
      box(0,0,38,half,5,.6,"foam")
    ];
    for(const k of [-1,1]){
      const outer=9*k;
      p.push(box(0,outer,28,half-2,.5,.7,"gold"),box(0,outer,26,half-2,.6,.65,"iv"),
        box(0,outer,22,13,.7,1,"red"),box(0,outer+k,22,10,.5,.5,"gold"),
        box(0,5*k,26,half-6,1.8,1,"deepTeal"));
      for(const x of [-half+2,-16,0,16,half-2]){
        p.push(rod(x,outer,24,x,outer,36,.75,"steel"),rod(x,outer,35,x,6*k,36,.65,"iv"));
      }
      for(const x of [-20,-10,0,10,20]){
        p.push(box(x,outer,15,3.6,1.1,3.4,"deep"),
          oval(x,outer,18,3.7,1.2,2.6,"deep"),
          box(x-1,outer+k,17,1.6,.6,1.7,"deepTeal"));
      }
      const plaque=tail?-27:26;
      p.push(box(plaque,outer,16,2.6,.8,3.4,"gold"),
        rod(plaque-1,outer+k,18,plaque+1,outer+k,14,.95,"charcoal"),
        box(plaque+1,outer+k,18,.9,.8,1,"moss"),box(plaque-1,outer+k,14,.9,.8,1,"red"));
      p.push(box(k*(half-1),0,5,1.1,3,1,"bronze"));
    }
    if(tail){
      p.push(box(-31,0,15,2,8,8,"iv"),box(-33,0,14,1,4,7,"deep"),
        box(-33,0,6,1,9,1,"deepTeal"),box(-33,0,12,1,9,.65,"iv"));
      for(const y of [-8,-5,-2,2,5,8]) p.push(box(-33,y,9,.8,.55,3,"foam"));
      for(const y of [-7,7]) p.push(oval(-33,y,20,1.2,1.2,1.2,"red"));
    }else{
      p.push(box(29,0,17,1.6,8,6,"ash"),box(30,0,14,1,4,7,"ink"),
        box(-30,0,16,1,8,7,"iv"),box(-30,7,13,1,1,6,"gold"),
        box(23,0,27,4,5,2,"slate"),box(23,1,29,4,5,.7,"tan"));
    }
    return p;
  }

  function girder(){
    // 軌条上面は駅と同じ標高。枕木、垂直補剛材、下フランジはその下に収める。
    const p=[];
    for(const y of [-4,4]){
      p.push(box(0,y,41,32,.8,3,"slate"),box(0,y,38,32,1,.7,"deep"),
        box(0,y,44,32,1,.7,"steel"));
      for(let x=-32;x<=32;x+=8) p.push(box(x,y,41,.65,1.4,3,"steel"));
    }
    for(let x=-31;x<=31;x+=4) p.push(box(x,0,45,1,8,.75,"wood"));
    for(const y of [-4,4]) p.push(box(0,y,47,32,.69,1,"deep"),box(0,y,48,32,.68,.45,"steel"));
    return p;
  }
  function trestle(){
    const p=[box(0,0,37,8,8,1.4,"slate"),box(0,0,35,8,8,.7,"steel")];
    for(const i of [-1,1]) for(const j of [-1,1]){
      p.push(box(i*11,j*10,2,3,3,2,"sandstoneGray"),
        box(i*11,j*10,4,2.6,2.7,.6,"ash"),
        rod(i*11,j*10,4,i*6,j*6,36,1.45,"deep"),
        rod(i*10,j*10,4,i*5,j*6,36,.68,"steel"),
        rod(i*11,j*10,5,-i*8,j*8,20,.91,"slate"),
        rod(i*8,j*8,20,-i*6,j*6,35,.85,"steel"),
        rod(i*11,j*10,5,i*8,-j*8,20,.82,"steel"),
        rod(i*8,j*8,20,i*6,-j*6,35,.82,"slate"));
    }
    for(const k of [-1,1]) p.push(box(0,k*8,20,9,1,1,"slate"),box(k*8,0,20,1,8,1,"steel"));
    return p;
  }
  const hunslet=[
    ...runningGear([-12,-3,7],2.65),
    box(0,0,6,17,7,1.4,"bronze"),box(0,0,7,16,7,1,"redTile"),
    box(-9,0,11,7,7,3,"clay"),box(6,0,11,10,6,4,"tea"),
    box(7,0,15,9,5,1,"sun"),box(16,0,11,1,5,4,"steel"),
    box(17,0,11,.6,3.6,3,"slate"),box(17,0,6,1,6,1,"redTile"),
    ...[-6,6].flatMap(y=>[box(-15,y,16,1,1,5,"wood"),box(-3,y,17,1,1,4,"tea")]),
    box(-9,0,21,8,8,.7,"redTile"),box(-8,0,22,7,7,.7,"tan"),
    ...[-1,3,7,11].map(x=>box(x,6,11,.5,.6,2.4,"umber")),
    box(1,0,18,1,1,2,"bronze"),box(5,0,17,1,1,1,"ash")
  ];
  const basket=[
    ...runningGear([-20,20]),box(0,0,5,26,8,1.3,"wood"),
    box(0,0,7,24,7,1,"umber"),box(0,0,9,22,7,.7,"tea"),
    ...[-25,-8,8,25].flatMap(x=>[box(x,8,14,1,1,8,"redTile"),box(x,-8,14,1,1,8,"bronze"),
      box(x,0,22,1,9,.6,"wood")]),
    ...[-8,8].flatMap(y=>[box(0,y,18,25,1,.6,"bronze"),box(0,y,12,25,1,.7,"wood")]),
    rod(-25,8,8,-8,8,20,.8,"steel"),rod(8,8,20,25,8,8,.8,"tea"),
    box(-23,0,14,1,7,5,"clay")
  ];
  const inspectionTrolley=[
    ...runningGear([-12,6]),box(0,0,5,16,7,1,"deepTeal"),
    box(5,0,8,9,7,2,"gold"),box(6,0,11,2,4,3,"tea"),
    box(-12,0,8,3,7,3,"sea"),box(-12,0,15,1,8,4,"gold"),
    box(-5,6,13,1,1,6,"moss"),box(-5,-6,13,1,1,6,"moss"),
    box(-9,0,19,7,9,.8,"iv"),box(14,0,8,1,6,2,"sun")
  ];
  const shuttle=[
    ...[-12,12].flatMap(x=>[-7,7].map(y=>oval(x,y,3,3.2,1.8,3,"ink"))),
    box(0,0,8,19,8,4,"foam",1.6),box(-2,0,13,17,8,5,"iv",1.7),
    box(1,0,6,18,8,1.5,"moss"),box(1,0,8,18,8,.7,"red"),
    box(-3,0,18,16,7,1,"foam"),box(-5,0,19,5,4,.7,"ash"),
    box(15,0,13,1,7,3,"deepTeal"),box(16,0,16,1,7,.8,"red"),
    box(19,0,7,1,4,1,"deep"),box(19,-6,8,1,1,1,"sun"),box(19,6,8,1,1,1,"sun"),
    ...[-8,8].flatMap(y=>[-14,-7,0,7,12].map(x=>box(x,y,13,x===12?1.9:2.5,1,2.6,"deepTeal")))
  ];
  const gate=[
    box(0,0,1,3,3,1,"slate"),box(0,0,5,2,2,4,"gold"),
    rod(0,0,9,-4,0,35,1.15,"foam"),rod(-1,0,14,-2,0,19,1.32,"red"),
    rod(-3,0,25,-4,0,30,1.32,"red"),box(0,0,9,3,2,1,"redTile"),
    rod(-6,0,0,-6,0,22,.9,"bronze"),rod(-10,0,19,-2,0,25,1.2,"iv"),
    rod(-10,0,25,-2,0,19,1.2,"iv")
  ];
  const motorPool=[
    box(0,0,10,31,15,10,"steel"),box(0,0,2,31,15,2,"slate"),
    box(-27,0,14,3,15,14,"iv"),box(-16,15,8,7,1,8,"deep"),
    box(4,15,8,9,1,8,"deepTeal"),box(24,15,9,4,1,6,"sea"),
    box(0,0,22,33,17,1.7,"redTile"),box(1,-4,24,32,13,1,"clay"),
    box(1,-9,26,32,8,1,"red"),box(-26,0,28,5,16,1,"foam"),
    ...[-11,-4,4,11].map(y=>box(-31,y,12,1,2,3,"deepTeal")),
    box(20,18,15,11,5,.8,"sun"),box(11,21,7,1,1,7,"steel"),box(29,21,7,1,1,7,"steel")
  ];
  const yardStack=[
    box(-3,-9,7,26,8,7,"redTile"),box(-3,-9,14,27,8,.7,"clay"),
    box(5,9,7,26,8,7,"sea"),box(5,9,14,26,8,.65,"steel"),
    ...[-15,-9,-3,3,9,15,21,27].map(x=>box(x,17,7,.65,1,6,"deepTeal")),
    box(-21,9,7,1,7,6,"patina"),box(-22,9,7,.7,.7,6,"steel"),
    box(-17,-9,15,7,3,.8,"wood"),box(17,-8,15,4,4,.7,"redTile")
  ];
  const cable=[
    rod(-13,0,8,-2,0,8,6,"charcoal"),oval(-14,0,8,1.2,8,8,"wood"),
    oval(-1,0,8,1,8,8,"tan"),oval(-15,0,8,.7,2,2,"ink"),
    box(9,-2,4,6,7,4,"steel"),box(11,-1,9,4,5,1,"sun")
  ];
  const cottage=[
    box(0,0,3,22,13,3,"sandstoneGray"),box(0,-1,12,21,12,8,"apr"),
    box(-5,11,10,4,1,7,"deep"),box(12,11,13,4,1,4,"sea"),
    box(-15,11,13,3,1,4,"deepTeal"),box(-21,0,13,1,4,4,"deep"),
    box(0,13,5,21,5,1,"iv"),box(0,14,18,23,6,1,"clay"),
    ...[-20,0,20].map(x=>box(x,17,12,1,1,6,"iv")),
    box(0,-1,20,23,14,1,"redTile"),box(0,-1,22,21,11,1,"red"),
    box(0,-1,24,19,8,1,"red"),box(0,-1,26,16,5,1,"clay"),box(0,-1,28,14,2,1,"redTile")
  ];
  const veranda=[
    box(0,0,5,20,13,5,"iv"),box(0,-1,19,20,12,9,"sea"),
    box(0,0,11,21,14,1,"foam"),box(-7,14,5,6,1,5,"deepTeal"),
    box(11,14,6,4,1,2,"wood"),box(0,16,12,21,5,1,"iv"),
    box(0,19,17,21,1,.7,"iv"),box(0,16,26,22,6,1,"cobalt"),
    ...[-19,-6,7,19].map(x=>box(x,19,14,.9,.8,13,"iv")),
    ...[-13,0,13].map(x=>box(x,11,19,3,1,5,"deepTeal")),
    ...[-7,4].map(y=>box(-20,y,20,1,3,4,"ice")),
    box(0,0,28,22,14,1,"steel"),box(0,0,30,20,11,1,"sky"),
    box(0,0,32,18,8,1,"sky"),box(0,0,34,16,5,1,"cobalt"),box(0,0,36,13,2,1,"sky")
  ];
  const refreshment=[
    box(2,-3,7,25,11,7,"gold"),box(0,7,8,16,1.5,4,"deepTeal"),box(-3,10,5,17,3,1,"tea"),
    box(20,7,7,3,1,6,"redTile"),box(-23,-2,9,1,4,3,"slate"),
    box(0,-2,15,28,15,1.2,"moss"),box(0,-5,17,28,10,.8,"sea"),
    box(0,13,13,26,4,.8,"iv"),box(-14,10,8,3,2,2,"sun"),box(3,10,8,3,2,2,"red"),
    ...[-23,-15,-7,1,9,17,24].map(x=>box(x,15,13,2,3,1,"red")),
    ...[-24,24].map(x=>box(x,15,6,.8,.8,6,"wood"))
  ];

  // 低く広がるホウオウボクの花冠と、層をなすモモタマナの枝。
  const flamboyant=[
    taper(0,0,0,24,4,2,.86,"umber"),rod(0,0,15,-18,5,31,2.1,"wood"),
    rod(1,0,19,19,3,34,2,"wood"),rod(1,1,17,6,-11,39,2,"umber"),
    rod(-9,2,23,-18,-8,36,1.6,"wood"),rod(12,2,28,13,15,32,1.4,"wood"),
    oval(-18,7,32,16,13,6,"moss"),oval(17,8,34,17,15,7,"moss"),
    oval(-14,-6,37,18,12,6,"moss"),oval(4,-9,40,21,13,6,"moss"),
    oval(3,6,35,17,13,7,"lime"),
    ...[[-23,6,36,11,8],[-13,12,37,8,7],[-15,-6,41,16,8],[1,1,43,16,10],
      [9,-12,43,13,9],[21,8,39,12,12],[10,13,39,8,7]].map(([x,y,z,w,h])=>oval(x,y,z,w,h,4.3,"red")),
    oval(-7,9,42,7,4,2,"sun"),oval(17,1,43,8,6,3,"clay"),oval(-20,-4,45,5,4,1.6,"apr")
  ];
  const almond=[
    rod(0,0,0,-1,0,30,3,"wood"),rod(0,0,13,17,-6,24,1.7,"wood"),
    rod(1,0,20,-16,11,28,1.7,"wood"),rod(-1,0,24,-7,-7,35,2,"wood"),
    oval(15,-5,24,16,14,6,"deepTeal"),oval(-2,5,24,18,12,6,"moss"),
    oval(-16,9,28,16,12,6,"moss"),oval(-7,-8,35,19,14,7,"moss"),
    oval(11,4,34,17,12,6,"lime"),oval(0,-4,41,15,10,5,"moss"),
    oval(-3,-6,45,9,9,3,"lime")
  ];
  const palm=[
    rod(4,0,0,-1,2,21,2.6,"wood"),rod(-1,2,20,-2,0,37,2.2,"tan"),
    rod(-2,0,36,2,0,46,2.1,"tea"),oval(2,1,46,5,4,4,"moss"),
    oval(-1,2,43,2,2,2,"gold"),oval(4,2,44,2,2,2,"wood")
  ];
  for(const [x,y,h,lift] of [[-31,1,39,7],[-20,-16,42,9],[-9,24,39,6],
    [15,22,40,7],[29,7,36,5],[17,-18,43,12],[0,-14,51,11],[23,1,50,11]]){
    const mx=x*.54+1,my=y*.54, mz=46+lift;
    palm.push(rod(2,0,46,mx,my,mz,2.1,"moss"),
      rod(mx,my,mz,x*.86,y*.86,h+6,2.6,h>41?"lime":"moss"),
      rod(x*.86,y*.86,h+6,x,y,h,1.4,"moss"),
      rod(mx,my,mz,mx+y*.18,my-x*.15,mz-7,1.8,"moss"));
  }
  const banana=[
    rod(0,0,0,1,3,19,3.2,"lime"),rod(-9,-5,0,-13,-3,14,2,"moss"),
    rod(8,-4,0,11,-5,22,2,"moss"),oval(-7,4,18,3,2,5,"gold")
  ];
  for(const [x,y,z,a,b,h] of [[1,3,15,-25,4,27],[-11,-4,12,-26,-5,15],
    [-12,-4,13,-15,-12,28],[1,3,17,3,20,19],[1,3,18,15,17,20],
    [1,3,17,-5,2,34],[11,-5,21,30,-6,23],[11,-5,22,21,8,28],[11,-5,21,8,-21,27]]){
    const mx=(x+a)/2,my=(y+b)/2,mz=(h+z)/2+6;
    banana.push(rod(x,y,z,mx,my,mz,2.6,"moss"),rod(mx,my,mz,a,b,h,3,h>24?"lime":"moss"),
      rod(mx-2,my,mz-2,a-1,b,h-3,1.8,"moss"));
  }
  const cane=[
    oval(0,0,4,25,10,4,"moss"),oval(-8,-4,7,19,7,5,"lime")
  ];
  for(const [x,a,y,z] of [[-20,-25,4,17],[-16,-20,1,27],[-13,-5,-2,19],[-7,-11,4,30],[-4,1,5,23],
    [4,5,-4,19],[9,12,3,24],[14,11,-3,31],[18,24,1,18],[21,28,-3,23]]){
    cane.push(rod(x,0,3,a,y,z,1.5,z>22?"lime":"moss"),
      rod(x,0,11,a+5,y+2,z-8,1.25,"moss"));
    if(z>25)cane.push(rod(a,y,z,a+3,y,z+5,1.5,"iv"));
  }
  const thicket=[
    oval(5,-4,7,14,14,7,"deepTeal"),oval(15,5,9,11,10,9,"moss"),
    oval(-11,3,8,14,11,8,"moss"),oval(-2,5,13,9,6,8,"lime"),
    oval(-14,1,13,7,5,5,"lime"),rod(-19,6,5,-23,6,17,1.2,"moss")
  ];
  const basalt=[
    box(-6,-3,5,12,10,5,"stoneShade",3),box(7,2,5,8,6,5,"sandstoneGray",2),
    oval(-12,7,3,9,5,4,"patina"),oval(16,-6,3,6,5,4,"bronze"),
    oval(-12,-2,11,6,6,3,"moss"),rod(-14,4,6,-19,5,14,1.2,"lime")
  ];
  // 沢床の暗い露岩は背を抑え、斜面に掛かる広葉と長い葉の間に見せる。
  const ledge=[
    box(-4,-3,5,20,9,5,"bronze",4),box(-8,-4,11,13,9,6,"stoneShade",4),
    box(-12,-4,17,8,6,2,"sandstoneGray",2),box(14,4,6,10,8,6,"patina",3),
    oval(-23,6,5,7,6,5,"sandstoneGray"),oval(9,-8,12,10,6,4,"deepTeal"),
    oval(-5,5,10,8,6,3,"moss"),oval(14,0,12,7,6,3,"moss"),
    rod(-3,0,10,11,-5,18,1.4,"lime"),rod(-3,2,12,-1,4,19,1.5,"moss")
  ];
  const bankLeaves=[
    oval(-3,-2,4,19,8,4,"deepTeal"),oval(12,5,5,9,6,5,"moss"),
    rod(-4,1,3,-18,1,18,2.2,"moss"),rod(-18,1,18,-29,3,12,1.7,"lime"),
    rod(-3,0,4,-11,-7,22,2.8,"moss"),rod(-11,-7,22,-14,-10,26,1.6,"lime"),
    rod(-1,0,2,1,2,26,2.7,"lime"),rod(0,1,6,12,-3,22,2.2,"moss"),
    rod(12,-3,22,24,-5,17,1.6,"lime"),rod(1,0,4,13,9,15,2.4,"lime"),
    rod(13,9,15,20,13,11,1.7,"moss"),rod(0,1,7,-6,10,13,2,"moss"),
    rod(-6,10,13,-15,12,10,1.6,"lime")
  ];
  const ravineTree=[
    rod(6,0,0,-1,-2,18,3.6,"wood"),rod(-1,-2,16,-18,1,28,2.2,"umber"),
    rod(-1,-2,16,13,-4,24,2.4,"wood"),rod(-1,-2,16,-5,-14,31,2,"wood"),
    oval(-18,1,29,16,11,10,"deepTeal"),oval(14,-5,23,15,13,11,"moss"),
    oval(5,5,24,14,12,9,"deepTeal"),oval(-7,-13,33,18,11,11,"moss"),
    oval(-16,2,36,12,10,6,"moss"),oval(-6,-10,41,12,9,6,"lime"),
    oval(10,0,32,13,10,7,"moss"),oval(21,-4,29,8,7,5,"lime")
  ];

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:22,key:"needsmust",place:"セントクリストファー・ネービス",
    name:"ニーズマスト駅と砂糖鉄道の鉄橋",
    site:"セントクリストファー島・ニーズマスト駅からソルジャー・ガット鉄橋へ",
    landmark:"ニーズマスト駅の車両整備工場",
    description:"かつてサトウキビを製糖所へ運んだ線路を、今は二階建ての展望列車が走る。ニーズマスト駅を出て島の東側へ進むと、ソルジャー・ガット鉄橋の下に木々の茂る深い谷が開ける。",
    sources:[
      ["OpenStreetMap｜車庫の北北東へ開く側線群、東側の駅・踏切と折返し線","https://www.openstreetmap.org/way/396939182#map=18/17.31332/-62.71168"],
      ["Mapcarta｜ニーズマスト駅舎の位置とゴールデン・ロック地区","https://mapcarta.com/W396939182"],
      ["ZIZ｜ニーズマスト駅の事務所と整備施設","https://zizonline.com/st-kitts-scenic-railway-to-gets-a-new-us650000-locomotive/"],
      ["TrainWeb｜ニーズマストの整備棟外観と保線用15号機の写真","https://trainweb.us/vrt/JackTurnerStKittsRy/428.jpg"],
      ["TrainWeb｜工場裏の古い機関車と草に埋もれる貨車の写真","https://trainweb.us/vrt/JackTurnerStKittsRy/430.jpg"],
      ["TrainWeb｜客車の後部デッキ、旗の図柄、低いホームの写真","https://trainweb.us/vrt/JackTurnerStKittsRy/436.jpg"],
      ["Turner｜ニーズマストの折返し線、橋詰のバナナと乗換バス","https://trainweb.us/vrt/JackTurnerStKittsRy/"],
      ["St. Kitts Scenic Railway｜ソルジャー・ガット鉄橋とニーズマスト発の旅程","https://www.stkittsscenicrailway.com/rail-fortress-and-great-house.html"],
      ["St. Kitts Scenic Railway｜アイランド・シリーズの展望席と一階のアーチ窓","https://www.stkittsscenicrailway.com/the-train.html"],
      ["St. Kitts Scenic Railway｜島の北東斜面で鉄道が渡る深い谷と沿線の集落","https://www.stkittsscenicrailway.com/railway-tour.html"],
      ["St. Kitts Scenic Railway｜砂糖輸送から旅客鉄道への移り変わり","https://www.stkittsscenicrailway.com/our-story.html"],
      ["RailScot｜ニーズマストの車庫、機関車、発電車と鋼橋の配置","https://www.railscot.co.uk/articles/The_St_Kitts_Railway/"],
      ["Railtalk Magazine Xtra 135｜機関車の通風口と発電車の屋根、車庫の機材（46〜48頁）","https://railtalk.net/magazine/issue135xtra.pdf#page=47"],
      ["Inter City Railway Society｜車輪の配置、軌間、幌付き客車と発電車の連結順（46頁）","https://intercityrailwaysociety.org/TRACKS_issues/TRACKS_2019/TRACKS1903.pdf#page=46"],
      ["Dream Destinations｜乗換マイクロバスの塗分けと鉄橋の鋼製橋脚（9〜10頁）","https://static1.squarespace.com/static/5918854fcd0f68c07c377c68/t/5cc84835085229bf2b1f80b6/1556629563218/Our%2BVisit%2Bto%2BSt.%2BKitts.pdf#page=10"],
      ["Colin Churcher｜サトウキビより目の位置を高くした展望車の設計","https://churcher.crcml.org/Articles/Article2008_09.html"],
      ["Cruise Stories｜手で動かす踏切の遮断棒と沿線住宅","https://mycruisestories.com/2016/04/01/saint-kitts-scenic-railway/"],
      ["セントクリストファー・ネービス政府｜火山島の斜面と平常時の乾いた谷（15頁）","https://unfccc.int/sites/default/files/resource/89547631_Saint%20Kitts%20and%20Nevis-NC3-1-SKN_Third%20National%20Communication.pdf#page=15"],
      ["東カリブ諸国機構｜山地から外へ下るガットと周辺の植生（163頁）","https://www.environment.gov.kn/wp-content/uploads/2021/03/Final-Systems-Plan-Report-full-2-min.pdf#page=163"],
      ["SKNIS｜ホウオウボクと国花ポインシアナ","https://www.sknis.gov.kn/2023/10/09/saint-kitts-and-nevis-governor-general-dame-marcella-liburd-plants-poinciana-in-taiwan/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:55,height:46});
      const shed=document.createElement("canvas");
      renderer.drawStack(shed,volume,heading);
      const models={"lyd2":lyd2,"generator":generator,"observation":islandSeries(false),
        "rear-gallery":islandSeries(true),"trestle":trestle(),"cane-wagon":basket,"inspection":inspectionTrolley,
        "old-diesel":hunslet,"bus":shuttle,"crossing":gate,"workshop":motorPool,"containers":yardStack,
        "cable":cable,"village-house":cottage,"veranda":veranda,"kiosk":refreshment,
        "poinciana":flamboyant,"almond":almond,"coconut":palm,"banana":banana,
        "cane":cane,"thicket":thicket,"basalt":basalt,"lava-ledge":ledge,
        "bank-leaves":bankLeaves,"ravine-tree":ravineTree};
      for(const [name,parts] of Object.entries(models))model(name,parts);
      model("plate-girder",girder(),trackAngle,true);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      const at=(name,s,t=0,size=stockScale,angle=trackAngle)=>put(name,...trackPoint(s,t),size,angle);

      // バスの着く低いホーム側から、最後尾、展望車、発電車、ディーゼル機の順。
      at("rear-gallery",97.5);at("observation",213);at("generator",309.25);at("lyd2",388);
      for(let n=0;n<3;n++)at("plate-girder",abutment+(n+.5)*span);
      at("trestle",abutment+span);at("trestle",abutment+span*2);
      at("crossing",421,38,1.06);
      at("bus",151,98,1.48);
      at("workshop",252,218,1.49,trackAngle+180);
      at("containers",142,204,1.23,trackAngle);
      at("cable",343,223,1.16);
      at("poinciana",373,283,1.58,heading-12);
      at("coconut",95,249,1.44);at("cane",207,266,1.1);
      at("banana",263,320,1.45);at("almond",329,421,1.68,heading+44);
      at("thicket",438,248,1.22);at("coconut",480,343,1.64,heading-38);
      at("banana",532,414,1.39,heading+42);at("thicket",584,336,1.25);
      at("almond",206,479,1.23);at("basalt",333,342,1.08);

      // 谷の両肩と礫の多い下流。鋼橋の透けるところは低木にとどめる。
      at("cane",534,-62,.95);at("banana",597,-69,.91);
      at("thicket",706,-51,.95);at("basalt",640,43,.95);
      at("basalt",638,135,1.36,heading+67);at("thicket",573,102,1);
      at("banana",505,134,1.18,heading+89);at("cane",460,96,.86);
      at("almond",531,213,1.26);at("thicket",563,250,1.43);
      at("thicket",742,107,1.2);at("banana",827,124,1.41);
      at("basalt",780,58,1.07);at("coconut",890,100,1.49,heading+45);
      at("almond",999,103,1.24,heading-48);at("thicket",925,37,.91);
      at("lava-ledge",460,160,1.04,heading-4);at("bank-leaves",474,206,1.12);
      at("ravine-tree",489,268,1.26,heading+51);at("cane",556,395,1.03);
      at("lava-ledge",613,432,1.16,heading+21);at("thicket",676,333,1.14,heading+65);
      at("bank-leaves",778,169,.95);at("lava-ledge",856,195,1.19,heading+51);
      at("ravine-tree",907,264,1.36,heading-15);at("cane",993,204,1.08,heading+78);
      at("bank-leaves",1067,131,1.23,heading+40);at("thicket",1130,109,1.03,heading-11);
      at("coconut",1180,139,1.38,heading+82);at("basalt",1210,58,1.02);
      at("banana",1270,54,1.11,heading-68);at("bank-leaves",1365,-7,1.17,heading-16);
      at("almond",1438,-88,1.26,heading+5);at("thicket",1446,15,1.36,heading-40);

      // ループ線の山側。旧貨車と保線車は本線と並ぶ短い留置線に置く。
      at("old-diesel",600,-760);at("cane-wagon",680,-760);at("inspection",782,-760);
      at("cane",562,-800,1.16);at("cable",732,-804,.98);at("thicket",425,-748,.91);
      at("coconut",404,-823,1.34,heading+50);at("banana",305,-763,1.1);
      at("poinciana",924,-839,1.54,heading+64);at("coconut",1015,-805,1.68);
      at("almond",836,-813,1.3);at("cane",709,-852,1.23);
      at("banana",979,-631,1.07,heading-37);

      put("containers",-126,46,1.17,heading+90);put("cable",-73,89,1.21);
      put("coconut",-179,168,1.59,heading-18);put("banana",-68,196,1.06);
      put("poinciana",-183,-32,1.36,heading+25);put("thicket",-45,114,1.2);
      put("almond",-72,-83,1.53,heading-67);put("cane",14,227,1.12);
      put("almond",125,298,1.09);put("banana",213,285,.96,heading+38);
      put("cane",365,287,1.04,trackAngle);

      // 栽培地から集落へ向かう道に、低い店とベランダの家が面する。
      put("thicket",79,-260,.72);put("coconut",181,-277,1.32);
      put("almond",248,-217,.91);put("cane",311,-301,.83,trackAngle);
      put("banana",481,-222,.8);put("thicket",473,-311,.8);
      put("kiosk",536,-315,1.22,trackAngle+11);
      put("almond",571,-224,1.03,heading+24);
      put("veranda",656,-327,1.37,trackAngle);
      put("poinciana",738,-339,1.21,heading+43);
      put("village-house",810,-354,1.42,trackAngle-2);
      put("coconut",888,-247,1.32,heading+81);put("banana",781,-240,1.2);
      put("thicket",661,-224,.95);put("cane",945,-359,.94,trackAngle);
      put("almond",973,-229,1.39);put("banana",1074,-257,1.2,heading+56);
      put("coconut",1095,-114,1.68,heading-11);put("almond",1182,-136,1.38);
      put("poinciana",1192,131,1.33);put("cane",1098,120,1.16);
      put("thicket",1164,40,1.27);put("banana",1243,84,1.22);
      put("basalt",1110,-184,1.02);put("thicket",1041,173,.94);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          let frame=shed;
          if(ctx.fortCut){
            frame=document.createElement("canvas");
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const size=scale*fortScale;
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },0));
})();
