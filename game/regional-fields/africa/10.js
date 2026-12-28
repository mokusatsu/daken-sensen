"use strict";

(() => {
  // 南面の外階段下を原点にする。+u は海側の大通り、+v は西の庭。
  const b=(x,y,z,w,d,h,c)=>["b",x,y,z,w,d,h,0,c].join(" ");
  const l=(x,y,z,a,q,k,r,c)=>["l",x,y,z,a,q,k,r,c].join(" ");
  const e=(x,y,z,w,d,h,c)=>["e",x,y,z,w,d,h,c].join(" ");
  const palace=[
    b(0,-31,4,36,19,4,"tan"),b(0,-32,22,30,15,15,"iv"),
    b(0,-31,9,37,20,1,"foam"),b(0,-31,23,37,20,1,"iv"),
    b(0,-31,38,38,21,1,"foam"),b(0,-31,40,39,22,1,"steel"),
    b(0,-13,11,6,6,3,"iv"),b(0,-10,16,4,1,5,"deep"),
    b(0,-12,21,7,2,1,"gold"),b(0,-10,22,5,1,1,"sea")
  ];
  for(let j=1;j<=9;j++)palace.push(b(0,-31,40+j,39-2*j,22-2*j,1,"slate"));
  palace.push(b(0,-31,50,21,3,1,"steel"),b(0,-31,52,17,2,2,"deep"),b(0,-31,55,19,4,1,"foam"));
  for(const x of [-36,-24,-12,0,12,24,36]){
    if(x)palace.push(b(x,-12,24,1,1,15,"iv"));
    else palace.push(b(0,-12,31,1,1,7,"iv"));
    for(const z of [19,34])palace.push(b(x,-12,z+2,2,1,2,"foam"));
  }
  for(const x of [-30,-18,-6,6,18,30]){
    for(const z of [16,30]){
      palace.push(b(x,-16,z,3,1,5,"slate"),b(x,-15,z,1,1,4,"deep"),
        b(x,-12,z-4,5,1,1,"iv"));
      for(let j=-4;j<=4;j+=4)palace.push(b(x+j,-12,z-5,.6,1,2,"foam"));
    }
    palace.push(b(x,-11,4,3,1,2,"wood"),b(x,-11,5,1,1,1,"iv"));
  }
  for(const d of [-1,1]){
    for(let y=-50;y<-12;y+=10){
      palace.push(b(36*d,y,24,1,1,15,"foam"));
      for(const z of [16,30])palace.push(b(31*d,y+5,z,1,3,5,"slate"),b(36*d,y+5,z-4,1,5,1,"iv"));
    }
    // 左右に下りる階段の間から正面の園路へ出る。
    for(let i=0;i<10;i++){
      const x=d*(6+2*i), y=-7-i*.36;
      palace.push(b(x,y,(11-i)/2,1.1,4,(11-i)/2,"ash"),b(x,y,11-i,1.1,4,.5,"iv"));
      if(i%2===0)palace.push(b(x,y+4,13-i,.7,.8,2,"iv"));
    }
    palace.push(l(5*d,-3,16,25*d,-6,5,1,"iv"),b(26*d,-7,3,1,2,3,"iv"));
  }
  for(let i=0;i<=6;i++)palace.push(b(0,-2-i,(i+1)*.8,5,1,(i+1)*.8,i%2?"ash":"iv"));

  const colors={laterite:0xc68c63,dust:0xd8a679,edge:0xe6bf8c,paver:0xe7c49e,
    ochre:0xd9ae84,shade:0x859459,grass:0xa8b766,leaves:0x709353,drain:0x976b52,
    road:0xac8066,sand:0xe4c48a,straw:0xd1ba70,earth:0x9b654c,brick:0xc67c52};
  const {noise,hash}=createFieldTerrainGrid();
  const street=v=>693+v*.065;
  function sample(u,v){
    const a=Math.abs(v), n=noise(u/78,v/55),f=noise(v/15,u/19),grain=hash(u,v);
    const cross=Math.abs(u-street(v)), side=Math.abs(v+492-u*.044);
    const gate=Math.hypot((u-187)*.8,v),circle=Math.abs(gate-145);
    let material,z=0;
    if(cross<56 || side<47){
      const kerb=Math.min(56-cross,47-side);
      material=kerb<5?"edge":kerb<11?"dust":n+.16*grain>.75?"dust":"road";
    }else if(v>570&&u>302&&u<661 || v< -206&&u<221&&u> -98 || u>922&&v< -288&&u<1138){
      const fence=v>570 && ((Math.abs(u-649)<5&&v<838&&Math.abs(v-628)>25)||
        Math.abs(v-576)<4&&u>320&&u<649&&Math.abs(u-515)>31) ||
        v<0&&Math.abs(u-212)<4&&v> -431&&Math.abs(v+327)>32;
      z=fence?14:0;
      material=fence?"brick":Math.abs(v-623)<24||Math.abs(v+322)<18?"paver":n>.51?"dust":"ochre";
    }else if(u>street(v)+335+32*(n-.5)){
      const drift=(u-1025)*.012;
      z=3.5*Math.round(Math.max(0,drift)*(1+n*2));
      material=f+n*.6>1.11?"straw":"sand";
    }else if(gate<69 || circle<17 || u<147&&a<80){
      material=Math.floor(gate/10)%2===0&&circle<17?"ochre":"paver";
    }else if(a<49+13*n || u>185&&u<655&&Math.abs(a-.52*(u-200))<14 ||
        Math.abs(u-404+v*.12)<19 || u>810&&Math.abs(v-16)<28){
      material=grain*.32+f>.94?"edge":n>.58?"laterite":"dust";
    }else{
      const garden=a>215&&a<395&&u>146&&u<570;
      const bed=garden ? Math.hypot((u-345+v*.12)/157,(a-303)/65) : 10;
      if(bed<1.08){
        z=3.5;
        material=bed>1?"brick":bed>.83?"earth":f+n*.6>.95?"leaves":"shade";
      }else if(cross<68 && a>200){
        z=-3.5;material="drain";
      }else if(Math.min(cross,side)<85||a>201&&u<131){
        material=n>.47?"ochre":"dust";
      }else{
        const lit=n*.67+f*.24+grain*.09;
        material=lit>.68?"straw":lit>.44?"grass":lit>.28?"shade":"leaves";
        if(a>360&&side>100&&cross>110)z=3.5*Math.floor(Math.min(2,(a-360)/50)*n*1.8);
      }
    }
    return {material,z};
  }
  const terrain={
    sample,base:"land",features:[],color:"#a8b766",floorColor:"#d8a679",isWater:()=>false,
    walkableMaterials:new Set(["laterite","dust","edge","paver","ochre","shade","grass","leaves","road","straw"]),
    build(renderer,camera){
      const grid=createFieldTerrainGrid(357),{width,area,half,cell}=grid;
      const height=new Uint8Array(area),top=new Uint8Array(area),origin=3;
      const palette={},names=[];
      for(const [key,rgb] of Object.entries(colors)){
        const tones=[.76,.86,.94,1,1.07,1.15,1.24].map(factor=>
          [16,8,0].reduce((a,shift)=>a*256+Math.min(255,Math.round(((rgb>>shift)&255)*factor)),0));
        palette[key]=grid.ramp(...tones)+3;
        names[palette[key]]=key;
      }
      let peak=origin;
      const index=(u,v)=>(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell);
      for(let row=0;row<width;row++)for(let col=0;col<width;col++){
        const i=row*width+col,{z,material}=sample(500+(row-half)*cell,(half-col)*cell);
        height[i]=origin+Math.round(z/cell);
        top[i]=palette[material];
        peak=Math.max(peak,height[i]);
      }
      const ground=bakeFieldTerrain({...renderer,drawStack:(c,v,a,o)=>renderer.drawStack(c,v,a,{...o,surface:true})},
        camera,grid,origin,height,top,peak,(_r,_c,i)=>top[i]-2);
      ground.materialAt=(u,v)=>names[top[index(u,v)]];
      return ground;
    }
  };
  registerRegionalField({
    country:"africa",id:10,key:"grand-bassam",place:"コートジボワール",
    name:"グラン・バッサムの国立衣装博物館",site:"フランス地区、旧総督邸南の庭園とトレッシュ・ラプレーヌ大通り",
    landmark:"白い二層の回廊と中央の外階段を持つ旧総督邸",
    description:"博物館の南の階段から、ヤシとマンゴーの木陰を抜けて赤土の大通りへ進む。園路を扇状に広げ、東側の事務棟と西の並木を庭に寄せた。海に向かう道の先には砂地が広がる。",
    sources:[["コートジボワール世界遺産推薦書｜街路と植生、旧総督邸平面と南のテラス","https://www.ebrahimemad.net/af-cote-d-ivoire/gb-dossier-nmination-unesco.pdf#page=20"],
      ["ユネスコ掲載資料｜博物館正面の両階段と鎧戸","https://whc.unesco.org/document/228303#page=193"],
      ["現地誌 BAAB｜回廊の欄干、基壇と庭のヤシ","https://baab.ci/wp-content/uploads/2024/07/BAAB-N%C2%B0113-AOUT-2024-planche.pdf#page=8"]],
    terrain,fort:palace,fortScale:1.63,
    build(art,{renderer,stamp,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const h=art.camera.heading;
      model("museum",palace);
      const palm=[l(0,0,0,-4,1,24,2.4,"tea"),l(-4,1,22,1,1,45,1.9,"wood")];
      for(let i=0;i<9;i++){
        const t=i*2.4,x=Math.cos(t),y=Math.sin(t),lift=49+i%4*2,r=18+i%3*3;
        palm.push(l(1,1,44,x*11,y*11,lift,2.5,i%2?"lime":"moss"),
          l(x*11,y*11,lift,x*r,y*r,41-i%4*3,2,"moss"));
      }
      palm.push(e(2,2,43,3,4,3,"gold"));
      model("coconut",palm);
      model("mango",[l(0,0,0,2,0,27,4,"wood"),l(0,0,10,-13,2,25,2,"wood"),
        e(-10,3,30,18,16,14,"moss"),e(10,-6,27,20,20,12,"moss"),e(4,5,40,17,16,11,"lime"),e(16,5,34,11,14,11,"moss")]);
      model("ixora",[e(-6,0,6,10,7,6,"moss"),e(5,3,7,8,7,7,"lime"),e(-6,3,11,5,5,3,"red"),e(7,4,13,3,3,2,"apr")]);
      model("veranda",[b(0,0,12,39,16,12,"iv"),b(0,0,25,43,20,2,"clay"),
        b(0,0,28,39,16,2,"tea"),b(0,0,31,34,10,2,"tea"),b(0,0,34,30,5,2,"wood"),
        b(-40,0,13,1,9,6,"tea"),b(-40,0,14,1,7,4,"moss"),b(-41,0,14,1,1,4,"iv"),b(0,17,13,38,1,8,"slate"),b(0,21,2,40,5,2,"tan"),b(0,21,24,42,6,1,"iv"),
        ...[-38,-25,-12,0,12,25,38].map(x=>b(x,24,13,1,1,11,"foam"))]);
      model("pavilion",[b(0,0,15,19,18,15,"iv"),
        b(0,19,9,5,1,9,"wood"),b(0,18,22,16,1,3,"sea"),b(-19,0,18,1,12,7,"slate"),
        b(0,0,30,23,22,2,"steel"),b(0,0,34,18,17,2,"slate"),b(0,0,38,11,10,2,"slate"),b(0,0,42,6,5,2,"deep")]);
      model("annex",[b(0,0,7,31,14,7,"tan"),b(0,0,17,31,14,8,"iv"),b(0,0,26,35,18,1,"clay"),
        b(0,0,28,31,14,2,"red"),b(0,0,31,26,9,2,"tea"),b(0,0,34,22,4,1,"clay"),
        b(-31,0,17,1,5,5,"wood"),b(1,15,9,4,1,9,"deep"),b(-17,15,15,5,1,5,"sea"),b(19,15,15,5,1,5,"sea"),
        b(1,19,18,10,5,1,"clay"),b(-7,22,9,1,1,9,"iv"),b(9,22,9,1,1,9,"iv")]);
      model("arcade",[b(0,0,4,38,13,4,"clay"),b(0,0,15,38,13,8,"apr"),
        b(0,0,24,41,17,1,"iv"),b(0,0,27,38,14,2,"steel"),b(0,0,30,33,9,2,"slate"),
        b(0,0,33,30,5,1,"slate"),b(-38,0,14,1,6,6,"deep"),b(0,14,11,36,1,10,"wood"),
        b(0,18,21,39,7,1,"foam"),b(0,19,2,39,6,2,"iv"),
        ...[-37,-18,0,18,37].flatMap(x=>[b(x,23,11,1,1,10,"iv"),b(x,23,18,3,1,2,"iv")])]);
      model("almond",[l(0,0,0,0,0,36,2.5,"wood"),l(0,0,14,-16,5,21,1.9,"tea"),
        e(-9,2,22,22,18,6,"moss"),e(11,-5,24,15,13,7,"moss"),
        e(4,0,33,21,17,6,"lime"),e(-2,0,41,13,12,5,"moss")]);
      scene.place("arcade",405,695,1.32,h+90);
      scene.place("annex",512,699,1.62,h+90);
      scene.place("pavilion",604,698,1.47,h+90);
      scene.place("arcade",33,-342,1.76,h-90);
      scene.place("veranda",1022,-425,1.77,h+180);
      scene.place("annex",1037,-563,1.54,h+180);
      scene.place("veranda",143,-327,1.61,h);
      scene.place("pavilion",-62,247,1.68,h+90);
      for(const [u,v,s,a] of [[-172,-146,1.55,0],[-116,90,1.7,-30],[11,344,1.55,70],[425,-578,1.9,10],
        [807,-358,1.61,90],[887,-547,1.9,14],[354,516,1.86,60],[1112,359,1.48,20],
        [1195,-99,1.73,75],[1025,-693,2,21],[274,635,2,14]])scene.place("mango",u,v,s,h+a);
      for(const [u,v,s] of [[272,545,1.43],[489,429,1.61],[1044,-242,1.84],[1093,-204,1.13],
        [-38,134,1.31],[851,-628,1.35],[56,386,1.19],[1110,278,1.32]])scene.place("almond",u,v,s,h+v);
      for(const [u,v,s,a] of [[-25,-210,1.6,32],[55,480,1.56,74],[287,-281,1.44,15],[391,-355,1.8,55],
        [575,-254,1.46,98],[571,-366,1.68,120],[563,-482,1.43,32],[555,-604,1.7,60],[548,-721,1.54,34],
        [822,-788,1.53,58],[804,-512,1.72,152],[829,-681,1.57,46],[152,582,1.52,123],
        [235,426,1.65,30],[561,406,1.64,66],[840,586,1.81,45],[973,468,1.26,18],
        [1274,220,1.47,99],[1193,65,1.7,24],[1211,-366,1.94,140],[1325,-510,1.61,95]])scene.place("coconut",u,v,s,h+a);
      for(const v of [-1,1])for(let j=0;j<16;j++){
        const t=.4*j+.38*v,u=345+Math.cos(t)*138-36*v,w=v*(303+Math.sin(t)*53);
        if((v>0&&w<300)||Math.abs(u-404+w*.12)<30||hash(j,v)<.18)continue;
        scene.place("ixora",u,w,1.12+hash(v,j)*.45,h+57*j);
      }
      for(const [u,v,k] of [[481,582,1.5],[511,559,1.26],[538,585,1.47],[102,306,1.51],[640,-673,1.3],[644,-712,1.36],[31,-232,1.48],[67,-243,1.2],[840,-391,1.36],[866,-378,1.49],[174,451,1.33],[1177,-161,1.44]])scene.place("ixora",u,v,k,h+u);
      const yaw=h*Math.PI/180, landing=10, scaleFactor=this.fortScale;
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"museum",x+landing*Math.sin(yaw)*scale,y-landing*Math.cos(yaw)*art.camera.pitch*scale,scale*scaleFactor);
        }};
    }
  });
})();
