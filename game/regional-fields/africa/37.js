"use strict";

(() => {
  const heading=battleArt.camera.heading;
  const {box,oval,rod,taper}=fieldShapes;

  // 海へ開く門はローカル +y 側に置く。四隅の稜堡と低い城壁でサン・セバスチャン要塞の輪郭を作る。
  function saoSebastiao(){

    const p=[box(0,0,3,37,30,3,"tea"),box(0,0,6,35,28,1,"tan"),
      box(0,-21,14,33,6,11,"iv"),box(0,-21,26,34,7,1,"tan"),
      box(0,24,13,35,5,11,"iv"),box(0,24,25,34,6,1,"tan"),
      box(0,29,12,8,2,9,"deep"),oval(0,30,19,8,2,6,"deep"),
      box(0,33,3,11,5,2,"ash"),box(0,28,27,12,4,2,"iv"),
      box(6,-11,17,13,7,11,"tan"),box(6,-11,29,14,8,2,"clay"),
      box(9,-12,33,10,6,2,"tea")];
    for(const x of [-31,31]){
      p.push(box(x,0,13,5,22,11,"iv"),box(x,0,25,6,23,1,"tan"));
      for(const y of [-24,24]){
        p.push(box(x,y,15,12,11,15,"iv",3),box(x,y,30,13,12,2,"tea",3),
          box(x,y,32,10,9,1,"tan"),box(x,y+11,24,4,1,2,"deep"),
          box(x-12,y,24,1,4,2,"deep"));
        for(const d of [-8,8])p.push(box(x+d,y+10,33,3,2,2,"iv"));
      }
    }
    for(const y of [-11,0,11])p.push(box(-36,y,16,1,2,3,"slate"));
    p.push(taper(-32,-23,31,10,6,5,1,"iv"),taper(-32,-23,41,6,7,1,1,"clay"),
      rod(-32,-23,45,-32,-23,52,1,"wood"),box(-27,-23,51,5,1,2,"red"));
    return p;
  }

  const coralHouse=[box(0,-3,10,23,15,10,"iv"),box(0,-3,21,25,17,2,"tan"),
    box(0,-2,24,22,13,1,"tea"),box(0,12,9,7,1,8,"deep"),
    ...[-15,0,15].flatMap(x=>[box(x,13,14,3,1,7,"sky"),box(x,14,21,4,1,2,"iv")]),
    box(-14,-9,20,6,6,4,"iv"),box(16,-8,20,5,5,4,"iv")];
  const colonnade=[box(0,0,8,31,15,8,"iv"),box(0,0,18,34,17,2,"tan"),box(0,0,21,31,13,1,"clay"),
    box(0,15,8,30,2,5,"deep"),...[-23,-8,8,23].flatMap(x=>[rod(x,14,1,x,14,17,1.6,"iv"),box(x,14,18,3,1,2,"tea")])];
  const mosqueRoof=[box(0,-4,9,25,17,9,"iv"),box(0,-4,19,28,19,2,"tan"),box(0,-4,22,24,15,1,"sea"),
    box(0,12,10,8,1,10,"deep"),taper(0,-5,23,11,18,3,1,"sea"),box(18,-3,21,5,5,18,"iv"),box(18,-3,40,7,7,2,"sea")];
  const chapel=[box(0,-4,9,28,17,9,"iv"),box(0,-4,19,30,19,2,"tan"),box(0,-4,22,26,14,2,"clay"),
    box(0,13,10,8,1,10,"deep"),box(0,16,7,14,4,3,"iv"),box(-18,-5,19,6,6,23,"iv"),box(-18,-5,42,7,7,2,"tea"),
    rod(-18,-5,44,-18,-5,52,1,"gold"),box(13,10,16,4,1,8,"sky")];
  const courtyardBlock=[box(-15,-1,9,13,10,9,"iv"),box(15,-1,9,13,10,9,"iv"),box(0,-14,9,31,7,9,"iv"),
    box(0,13,10,31,5,10,"iv"),box(0,0,20,33,28,2,"tan"),box(-15,0,23,13,10,2,"tea"),box(15,0,23,13,10,2,"tea"),
    box(0,-14,23,31,7,2,"clay"),box(0,13,23,31,5,2,"clay"),oval(0,0,5,7,6,3,"lime")];
  const cornerHouse=[box(0,-3,11,27,17,11,"clay"),box(0,-3,23,29,19,2,"tan"),box(0,-3,26,25,15,1,"red"),
    box(0,13,12,22,2,5,"iv"),box(-10,14,15,3,1,7,"sky"),box(8,14,15,3,1,7,"sky"),box(17,4,22,8,7,5,"iv")];
  cornerHouse.push(box(-12,-20,12,4,1,6,"sky"),box(10,-20,12,4,1,6,"sky"),box(0,-21,20,22,2,1,"iv"));
  const marketAwning=[box(0,0,3,30,14,3,"wood"),box(0,-2,14,33,17,1,"red"),box(0,-2,16,29,12,1,"sun"),
    ...[-26,-8,8,26].flatMap(x=>[rod(x,-11,0,x,-11,15,1,"wood"),rod(x,11,0,x,11,15,1,"wood")]),
    box(-8,7,6,8,6,4,"lime"),box(10,7,6,7,6,4,"gold")];
  const palm=[rod(0,0,0,2,0,33,2.8,"wood"),rod(2,0,22,-9,3,41,2,"wood"),rod(2,0,25,12,-5,43,2,"wood")];
  for(const a of [0,.79,1.57,2.36,3.14,3.93,4.71,5.5]){
    const x=Math.cos(a),y=Math.sin(a);
    palm.push(rod(4,-1,39,4+x*18,-1+y*18,44,2.2,a%1?"moss":"lime"),rod(4+x*18,-1+y*18,44,4+x*29,-1+y*29,37,1.4,"moss"));
  }
  const tideWell=[box(0,0,3,16,15,3,"slate"),oval(0,0,6,13,12,4,"iv"),oval(0,0,9,8,7,4,"deep"),
    ...[-11,11].flatMap(x=>[rod(x,-12,4,x,-12,20,1,"wood"),rod(x,12,4,x,12,20,1,"wood")]),rod(-11,-12,20,11,-12,20,1,"wood")];
  // 乾いた浜の舟は内側の座板と竜骨、海側の舟は帆桁と高い舳先が見える。
  const driedDhow=[oval(-4,0,3,29,10,3,"wood"),oval(-5,0,6,28,11,3,"deep"),
    rod(-29,-8,12,-29,8,12,2,"tea"),rod(-29,0,5,-32,0,15,2,"wood")];
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const h=6+i*2,w=side*(8+i);
      driedDhow.push(rod(-30,side*8,h+2,-9,w,h,1.7,"clay"),rod(-9,w,h,13,w*.9,h+1,1.7,"clay"),
        rod(13,w*.9,h+1,31+i*2,0,h+5+i,1.6,"tea"));
    }
    driedDhow.push(rod(-30,side*8,15,8,side*11,14,1.3,"tan"),rod(8,side*11,14,38,0,21,1.3,"tan"));
  }
  for(const x of [-19,-2,14])driedDhow.push(box(x,0,11,2,9,1.5,"tan"));
  const cargoDhow=[oval(0,0,5,30,13,5,"wood"),oval(-2,0,9,32,14,5,"tea"),oval(-2,0,13,30,12,3,"deep"),
    rod(-29,0,9,-37,0,18,3,"wood"),rod(24,0,6,39,0,23,3,"wood"),
    oval(-12,-1,16,9,9,7,"tan"),oval(5,2,15,8,7,6,"gold"),box(15,-2,15,5,6,4,"red")];
  for(const side of [-1,1])cargoDhow.push(rod(-36,0,18,-15,side*12,13,2,"iv"),rod(-15,side*12,13,12,side*12,13,2,"iv"),
    rod(12,side*12,13,38,0,22,2,"iv"),rod(17,side*9,9,36,0,17,3,"tea"));
  const lateenDhow=[oval(-5,0,5,32,10,5,"wood"),oval(-4,0,10,36,12,5,"clay"),oval(-4,0,14,32,10,2,"deep"),
    rod(19,0,6,42,0,23,3,"wood"),rod(-33,-7,12,-33,7,12,3,"tea"),
    rod(2,0,11,2,0,54,1.8,"wood"),rod(-28,0,61,32,0,22,1.7,"tea"),rod(-28,0,61,-35,0,15,1,"tea")];
  for(const side of [-1,1])lateenDhow.push(rod(-34,side*8,16,14,side*11,14,1.6,"tan"),rod(14,side*11,14,41,0,23,1.8,"tan"));
  for(let z=21;z<58;z+=2){
    const f=(z-21)/38,left=-16-12*f,right=28-56*f;
    lateenDhow.push(box((left+right)/2,3*Math.sin(f*Math.PI),z,(right-left)/2,1.5,1.1,z===25?"tan":"iv"));
  }

  const colors={stone:"#dfcfad",plaster:"#f0e2c3",street:"#c7b79a",courtyard:"#d4ae78",roof:"#4f8990",tile:"#b7694f",palm:"#547c50",sand:"#e8c889",beach:"#d9aa67",reef:"#6c8a87",shallows:"#5ba1aa",ocean:"#287886",foam:"#d6e6cb",night:"#b59d76",joint:"#998366",quay:"#967256",herb:"#91a161"};
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["ocean","shallows","foam"]);
  function sample(u,v){
    const coarse=noise(u/104,v/71),grain=noise(u/15,v/19);

    const shoreline=409+23*Math.sin((u-78)/103)+14*Math.sin(u/39)+coarse*23;
    const beach=v-shoreline;
    if(beach>118+grain*30)return {z:-14,material:"ocean"};
    if(beach>59+grain*9)return {z:-14,material:beach<70?"foam":"shallows"};
    if(beach>16)return {z:-7,material:grain>.74?"reef":"beach"};
    const gate=72*Math.sin((u-41)/213)+u*.028;
    const lane=Math.abs(v-gate),quay=Math.abs(v-249-21*Math.cos(u/103));
    const alleys=Math.min(Math.abs(u-164-v*.25),Math.abs(u-520+v*.39),Math.abs(u-882-v*.24));
    if(v>305)return {z:0,material:grain>.7?"beach":"sand"};
    if(quay<32)return {z:0,material:quay>23?"quay":grain>.53?"stone":"plaster"};
    if(lane<41||alleys<23&&v>-235){
      if(lane>41&&alleys>18||alleys>23&&lane>34)return {z:0,material:"joint"};
      return {z:0,material:((Math.floor(u/17)+Math.floor(v/22))%2===0&&grain>.36)?"plaster":"stone"};
    }
    if(v>190)return {z:0,material:grain>.54?"sand":"courtyard"};
    if(v< -186){
      const z=Math.floor(Math.max(0,-v-247)/167)*7;
      const curb=Math.abs(v+213);
      return {z,material:curb<19?"plaster":curb<23?"joint":coarse>.56?"night":"stone"};
    }
    const garden=Math.hypot((u-323)*.83,v+91);
    if(garden<94)return {z:0,material:garden>81?"stone":"herb"};
    if(u>645&&u<791&&v< -65&&v> -169)return {z:0,material:v> -74||v< -161||u<655||u>781?"tile":"courtyard"};
    return {z:0,material:coarse+grain*.24>.62?"courtyard":"street"};
  }
  const terrain={base:"land",color:colors.street,colors,walkableMaterials:new Set(["stone","plaster","street","courtyard","sand","beach","reef","tile","joint","quay","herb"]),sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,[.74,.84,.94,1,1.08,1.17,1.26],wet,"reef");}};

  const fort=saoSebastiao(),fortScale=1.55;
  const base=withJapanFortEntrance({
    country:"africa",id:37,key:"mozambique",place:"モザンビーク",name:"モザンビーク島、サン・セバスチャン要塞と石灰の旧市街",
    site:"モザンビーク島北端のサン・セバスチャン要塞、石と石灰の町並み、潮の干満が見える海岸",
    landmark:"四隅の稜堡、海へ開くアーチ門、石灰壁の家と青い屋根、珊瑚砂の浜",
    description:"石灰の壁に囲まれたサン・セバスチャン要塞は、島の北端からインド洋を見守る。海が引いた浜には小舟が休み、門前の石畳を抜けると青い屋根と市場のひさしが続く。",
    sources:[
      ["Fundação Fernando Leite Couto｜モザンビーク島の伝統的なダウ船の建造","https://fflc.org.mz/wp-content/uploads/2024/10/FFLC-Relat_actividades-2023_web-1.pdf#page=18"],
      ["BIOFUND｜モザンビーク北部の漁船と三角帆","https://www.biofund.org.mz/wp-content/uploads/2015/03/Pesca-Angoche-Moma-e-Pebane.pdf#page=21"],
      ["UNESCO｜モザンビーク島の石灰建築と都市の構成","https://whc.unesco.org/en/list/599/"],
      ["UNESCO｜サン・セバスチャン要塞は島を象徴する16世紀の要塞","https://whc.unesco.org/en/activities/311/"],
      ["UNESCO修復資料｜四つの稜堡と海に面する要塞の構成","https://whc.unesco.org/document/104519#page=14"],
      ["OpenStreetMap｜モザンビーク島北端の要塞と旧市街","https://www.openstreetmap.org/#map=16/-15.034/40.734"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.ocean,art.camera.pitch);
      model("sao-sebastiao",fort);
      const place=(label,parts,points)=>{model(label,parts);points.forEach(([u,v,s,a=0])=>scene.place(label,u,v,s,heading+a));};
      place("珊瑚石の家",coralHouse,[[55,-325,1.41,91],[222,-281,1.29,90],[573,-275,1.34,90],[414,-305,1.34,89],[960,-294,1.29,90]]);
      place("中庭を囲む家",courtyardBlock,[[232,-370,1.33,91],[719,-303,1.31,92],[1008,-427,1.36,91]]);
      place("角地の石灰住宅",cornerHouse,[[550,-399,1.3,91],[852,-277,1.27,91],[1114,-150,1.21,-90]]);
      place("通りの列柱",colonnade,[[353,-451,1.31,91],[668,-419,1.28,92],[108,-266,1.17,90],[322,-286,1.18,90]]);
      place("青い屋根の礼拝所",mosqueRoof,[[840,-420,1.31,91]]);
      place("鐘塔のある礼拝堂",chapel,[[1049,-310,1.33,92]]);
      place("市場のひさし",marketAwning,[[17,359,1.21,88],[584,347,1.23,86],[259,337,1.29,84],[1020,-151,1.04,-90]]);
      place("潮汲みの井戸",tideWell,[[161,373,1.18,0],[780,356,1.16,0]]);
      place("浜のダウ船",driedDhow,[[391,418,1.28,67]]);
      place("荷を載せたダウ船",cargoDhow,[[683,431,1.24,83]]);
      place("帆を上げたダウ船",lateenDhow,[[984,407,1.3,68]]);
      place("海風のヤシ",palm,[[-56,352,1.23,0],[101,426,1.16,22],[309,416,1.21,-13],[550,419,1.15,17],[852,376,1.15,-19],[1134,358,1.11,35],[1168,-374,1.24,27],[494,-392,1.33,0],[191,-433,1.28,42]]);
      const field={...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,drawEnemyFort(ctx,x,y,k){stamp(ctx,"sao-sebastiao",x,y,k*fortScale);}};
      // 波頭の間隔と寿命をずらし、浅瀬へ進む短い波だけを描く。
      const breakers=new WeakMap();
      function wavelets(ctx,view){
        const mask=ground.waterMask(ctx,view),w=view.width,unit=w/880;
        const waves=[];
        for(let y=0;y<view.height;y+=Math.round(16*unit)){
          for(let x=0;x<w;x+=Math.round(43*unit)){
            const n=1+x+y*w;
            const px=x+unit*31*noise(n*17,8),py=y+unit*12*noise(n*3,7);
            const mid=Math.round(py)*w+Math.round(px);
            if(!mask[mid])continue;
            waves.push({px,py,duration:3.2+noise(n,16)*2.3,offset:noise(n*7,4),
              length:15+noise(n*3,9)*22,tilt:.13+noise(n,33)*.2});
          }
        }
        return {mask,w,unit,waves};
      }
      return {...field,paintMotion(ctx,view,time){
        if(time===null)return;
        if(!breakers.has(view))breakers.set(view,wavelets(ctx,view));
        const {mask,w,unit,waves}=breakers.get(view);
        const dot=fieldSeaPixel(view,mask);
        ctx.save();
        for(const {px,py,duration,offset,length,tilt} of waves){
          const t=(time/duration+offset)%1;
          if(t>.82)continue;
          const rise=Math.sin(Math.PI*t/.82);
          const cx=px+unit*(t-.41)*18,cy=py-unit*(t-.41)*34;
          const radius=Math.round(unit*length*rise*.5);
          ctx.fillStyle="#c2e7da";
          ctx.globalAlpha=rise*.52;
          for(let i=-radius;i<=radius;i++){
            const x=Math.round(cx)+i;
            if(x<0||x>=w)continue;
            const y=Math.round(cy+Math.floor(i/3)*3*tilt+unit*1.6*Math.abs(i)/(radius+1));
            const thickness=Math.round(unit*(1.5+rise*1.2)*(1-.55*Math.abs(i)/(radius+1)));
            for(let j=0;j<thickness;j++)if(mask[(y+j)*w+x])dot(ctx,x,y+j);
            if(t>.38&&i<0&&i>-radius*.72&&mask[(y+4)*w+x])dot(ctx,x,y+4);
          }
        }
        // 沖から届くひとまとまりのうねり。浅くなると左右に割れ、小さな泡になって散る。
        for(let g=0;g<3;g++){
          const cycle=time/5.8+g/3,phase=cycle%1;
          const center=(g*111+38+noise(Math.floor(cycle),g+12)*54)*unit;
          const yBase=view.height-unit*(18+phase*93);
          const swell=Math.sin(Math.PI*phase);
          ctx.fillStyle="#dbf0dd";
          for(let k=-28;k<=28;k++){
            const f=k/28;
            const split=Math.max(0,phase-.46)*2;
            const dx=Math.round(unit*(f*(18+swell*46)+split*(k<0?-28:28)));
            const x=Math.round(center+dx+unit*phase*22);
            const y=Math.round(yBase+dx*.29+unit*(9*f*f+split*6*Math.sin(k*3.7+g)));
            if(x<0||x>=w)continue;
            ctx.globalAlpha=.67*swell*(1-.67*Math.abs(f));
            const width=Math.max(1,Math.round(unit*(3-split*2)));
            for(let j=0;j<width&&x+j<w;j++)for(let b=0;b<2*unit;b++){
              if(mask[(y+b)*w+x+j])dot(ctx,x+j,y+b);
            }
          }
        }
        ctx.restore();
      }};
    }
  },62);
  registerRegionalField(base);
})();
