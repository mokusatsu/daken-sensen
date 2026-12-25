"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180, fortScale=1.57;
  const b=(x,y,z,w,d,h,c)=>`b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${c}`;
  const e=(x,y,z,w,d,h,c)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${c}`;
  const l=(x,y,z,a,f,g,r,c)=>`l ${x} ${y} ${z} ${a} ${f} ${g} ${r} ${c}`;
  // ラジャ通りに面した二層の柱廊と、一段前へ出る時計塔。
  const fort=[
    b(0,-4,11,34,10,11,"clay"), b(0,-4,22,35,11,1,"iv"),
    b(0,-4,24,33,9,1,"wood"), b(0,0,23,9,12,23,"clay"),
    b(0,12,6,6,1,6,"ink"), e(0,12,12,6,1,5,"deep"),
    b(0,0,19,10,13,1,"iv"), b(0,0,31,10,13,1,"tan"),
    b(0,0,45,10,13,1,"iv"), b(0,0,48,8,10,2,"tea"),
    e(0,0,52,9,10,7,"clay"), l(0,0,57,0,0,61,1,"gold"),
    e(0,12,38,6,1.6,6,"iv"),e(-9,0,38,1.6,6,6,"iv"),
    l(0,14,38,0,14,43,.85,"ink"),l(0,14,38,3,14,36,.85,"ink"),
    l(-11,0,38,-11,0,43,.8,"ink"),l(-11,0,38,-11,-3,36,.8,"ink")
  ];
  for(const side of [-1,1]){
    const x=side*29;
    fort.push(b(side*8,12,23,1,1,22,"tan"),b(side*4,12,25,1,1,3,"deep"),
      b(x,3,15,5,6,15,"tea"),b(x,3,30,6,7,1,"iv"),e(x,3,33,6,7,5,"clay"),
      l(x,3,36,x,3,40,1,"gold"),b(side*21,0,11,13,9,1,"iv"));
    // 側塔下の高い開口と中間棟の二階回廊。
    fort.push(b(x,9,5,3,1,5,"ink"),e(x,9,10,3,1,3,"ink"),
      b(x,9,16,5,1,1,"iv"),b(x,9,21,2,1,3,"deep"),e(x,9,24,2,1,2,"deep"),
      b(side*34,-5,9,1,4,6,"deep"),b(side*34,-5,19,1,3,2,"steel"),
      b(side*17,7,15,7,1,4,"deep"),b(side*17,8,13,7,1,1,"tan"));
    for(const a of [13,21]){
      fort.push(b(side*a,7,4,3,1,4,"deep"),e(side*a,7,8,3,1,2,"deep"),
        e(side*a,7,19,3,1,2,"deep"),b(side*(a+4),7,11,1,1,10,"iv"));
    }
  }
  const tones={asphalt:0x736e69, paint:0xe8d9ab, curb:0xd3cabe, stone:0xc8b49a,
    terracotta:0xa57558, brass:0xc5944a, strip:0x94b268, grass:0x87a75b, wicket:0xb7b36f,
    shade:0x769950, shrub:0x517642, foliage:0x72934a, crown:0x8ca654, bed:0x785d3b};
  const colors=Object.fromEntries(Object.entries(tones).map(([k,v])=>[k,"#"+v.toString(16)]));
  const {noise,hash}=createFieldTerrainGrid();
  function sample(u,v){
    const a=Math.abs, flat=material=>({material,z:0});
    const n=noise(u/62,v/54),m=noise(u/22,v/27);
    const road=a(u-164);
    if(road<56){
      const crossing=a(v)<=129;
      return flat(road>50||!crossing&&road<3&&Math.floor(v/28)%2===0||crossing&&road<44&&Math.floor((u-122)/9)%2===0?"paint":"asphalt");
    }
    if(road<66)return flat("curb");
    const x=u-607,y=v+14;
    const edge=Math.max(a(x)-329,a(y)-271,Math.hypot(Math.max(0,a(x)-232),Math.max(0,a(y)-174))-97);
    if(edge<0){
      if(edge>-5)return flat("paint");
      if(a(x+11)<121&&a(y)<32+n*10)return flat(a(a(x+11)-99)<3?"paint":"wicket");
      const cut=Math.cos((x+.24*y)/31)+n*.68+m*.27;
      return flat(cut>1?"strip":cut<-.32?"shade":"grass");
    }
    if(edge<30)return flat(edge<6||edge>25?"terracotta":"stone");
    if(u<98||u>981&&u<1040||a(u-589)<28&&v>0){
      return flat(a(u-76)<5||a(v)%85<5?"terracotta":"stone");
    }
    if(v<0&&u<970){
      const r=Math.hypot(u-405,v+393);
      if(r<110)return {material:r<39?"brass":r%28<7?"terracotta":"curb",z:r<39?8:r<60?4:0};
      if(v>-521)return flat(a(v+485)<9||a(u-405)<7||a(u-830)<8?"terracotta":"stone");
    }
    if(u>1039&&a(v)<302||u<555&&v<479&&v>0)return flat(m>.7?"shade":"grass");
    const margin=Math.min(1,(edge-30)/94);
    const mass=Math.max(0,n*.7+m*.38+noise(u/125,v/132)*.44-.44)*margin;
    return {material:mass>.64?"crown":mass>.37?"foliage":mass>.15?"shrub":"shade",z:4*Math.round(mass*17)};
  }
  const terrain={
    base:"land",color:colors.grass,floorColor:colors.grass,colors,features:[],sample,
    walkableMaterials:new Set(Object.keys(tones).slice(0,10)),isWater:()=>false,
    build(renderer,camera){
      const grid=createFieldTerrainGrid(412,3.5),{cell,half,width,area}=grid,indices={},names=[];
      for(const [name,rgb] of Object.entries(tones)){
        indices[name]=grid.ramp(rgb-0x252520,rgb-0x080806,rgb,rgb+0x080807);
        for(let j=0;j<4;j++)names.push(name);
      }
      const top=new Uint8Array(area),height=new Uint8Array(area),side=new Uint8Array(area);
      let highest=1;
      for(let i=0;i<area;i++){
        const u=500+((i/width|0)-half)*cell,v=(half-i%width)*cell;
        const {material,z}=sample(u,v), grain=hash(u,v)+noise(u/17,v/18)*.6;
        height[i]=1+Math.round(z/cell);
        highest=Math.max(highest,height[i]);
        side[i]=indices[material];
        top[i]=side[i]+(grain<.4?1:grain>1.2?3:2);
      }
      const surface={...renderer,drawStack:(canvas,volume,angle,options)=>renderer.drawStack(canvas,volume,angle,{...options,surface:true})};
      const ground=bakeFieldTerrain(surface,camera,grid,1,height,top,highest,(_r,_c,i)=>side[i]);
      ground.materialAt=(u,v)=>names[top[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]-1];
      return ground;
    }
  };
  registerRegionalField({
    country:"asia",id:37,key:"malaysia",place:"マレーシア",name:"クアラルンプールの独立広場",
    site:"ラジャ通りと旧クリケット場",landmark:"スルタン・アブドゥル・サマド庁舎",
    description:"東の時計塔からラジャ通りを横切り、西のクラブハウスへ進む。庁舎の長い翼を短縮し、旧クリケット場の南に旗竿、北に大聖堂を寄せた。芝の中央に競技用の細長い土の区画を残す。",
    sources:[["マレーシア観光局の広場案内","https://www.malaysia.travel/explore/top-places-to-visit-in-kuala-lumpur"],["市街地の文化財記録","https://www.warisankl.my/landmarks/sultan-abdul-samad-building-and-merdeka-square"],["建物の外観","https://rolkl.jwp.gov.my/en/posts/bangunan-sultan-abdul-samad"],["北側の大聖堂","https://stmaryscathedral.org.my/find-us/"],["南端の旗竿","https://www.themalaysiaguide.com/destinations/kuala-lumpur/merdeka-square"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("samad",fort);
      const add=(name,u,v,size,turn,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      };
      const club=[b(0,0,10,34,13,10,"iv"),b(0,0,11,35,15,1,"wood"),
        b(0,0,21,35,15,2,"deep"),b(0,0,25,34,10,2,"slate"),b(0,0,29,32,5,2,"deep")];
      {
        const x=-21;
        club.push(b(x,10,11,11,9,11,"foam"),b(x,19,10,11,1,1,"deep"));
        for(let i=0;i<10;i++)club.push(b(x,10,22+i,10-i,9,1,"iv"));
        for(const sign of [-1,1])club.push(l(x,20,33,x+sign*12,20,21,1.6,"ink"),
          b(x+sign*8,20,11,1,1,10,"deep"),l(x,20,21,x+sign*7,20,12,1,"wood"));
        club.push(b(x,20,16,1,1,15,"deep"),b(x,20,5,6,1,4,"steel"));
      }
      club.push(b(12,15,7,18,5,7,"wood"),b(12,20,8,16,1,5,"steel"),
        b(12,15,15,20,7,1,"deep"),b(12,14,18,19,4,2,"slate"),
        b(12,21,7,1,1,7,"iv"),b(26,21,7,1,1,7,"iv"),b(-2,21,7,1,1,7,"iv"),
        b(18,-5,29,3,4,7,"clay"),b(18,-5,36,4,5,1,"wood"));
      // 西側の背面にも木骨を通し、張り出す妻壁とつなぐ。
      for(const x of [-21,6,24]){
        club.push(b(x,-14,11,1,1,10,"wood"),b(x-5,-14,6,3,1,4,"steel"),
          l(x,-14,11,x+7,-14,20,1,"deep"),l(x,-14,20,x+7,-14,11,1,"deep"));
      }
      add("selangor",1100,-91,2.32,180,club);
      add("club-annex",1101,108,2,180,[b(0,0,6,32,12,6,"iv"),b(0,0,13,35,14,1,"wood"),
        b(0,0,16,33,10,2,"slate"),b(0,0,20,29,6,2,"deep"),b(0,0,24,25,2,2,"slate"),
        b(0,-12,6,29,1,4,"deep"),...[-27,-12,0,12,27].map(x=>b(x,-13,6,1,1,6,"iv"))]);
      const nave=[b(0,-3,11,13,29,11,"iv"),b(0,18,13,13,10,13,"iv"),
        b(0,28,6,5,1,6,"wood"),e(0,28,12,5,1,4,"wood"),e(0,29,21,4,1,4,"ice"),
        b(-15,12,19,5,6,19,"tan"),"t -15 12 37 17 7 0 1 deep"];
      for(let i=0;i<8;i++)nave.push(b(0,-3,22+i*2,15-i*2,31,1,"slate"),b(0,26,22+i*2,14-i*2,2,1,"iv"));
      for(const y of [-24,-11,2])nave.push(b(13,y,12,1,3,6,"steel"),e(13,y,18,1,3,3,"deep"));
      add("st-mary",404,408,1.92,90,nave);
      add("mast",405,-393,1.33,0,[b(0,0,2,11,11,2,"tan"),b(0,0,5,8,8,2,"iv"),
        "t 0 0 7 54 1.8 1 1 steel", e(0,0,61,2.4,2.4,2.4,"gold")]);
      add("gallery",801,-445,2.05,90,[b(0,0,11,34,14,11,"clay"),b(0,0,23,35,15,1,"iv"),
        b(0,0,26,32,11,2,"tea"),b(0,0,30,27,6,2,"clay"),b(0,11,14,10,6,14,"tan"),
        b(0,17,9,5,1,9,"wood"),b(0,11,29,11,7,1,"iv"),e(0,12,31,8,5,4,"clay"),
        ...[-28,-17,17,28].map(x=>b(x,14,11,3,1,7,"deep"))]);
      add("rain-tree",254,425,1.61,20,[l(0,0,0,-3,0,22,2.5,"wood"),l(-3,0,20,18,3,31,2,"tea"),
        l(-2,0,15,-17,0,24,2,"tea"),e(-17,0,27,17,14,10,"moss"),e(15,5,32,19,16,11,"moss"),
        e(-3,-6,36,22,17,9,"lime"),e(-20,-3,31,13,12,8,"moss")]);
      add("angsanagrove",725,480,1.58,0,[l(-23,0,0,-20,1,21,2,"wood"),l(14,6,0,16,6,27,3,"wood"),
        e(-19,1,23,16,21,14,"lime"),e(15,4,34,19,19,13,"moss"),e(4,-4,32,18,19,12,"moss"),
        e(-8,7,12,13,12,8,"moss"),e(20,4,39,13,10,8,"lime")]);
      add("royal-palms",554,-348,1.51,10,[
        l(-17,0,0,-12,0,18,2,"tan"),l(-12,0,18,-4,0,46,2,"wood"),
        l(-4,0,46,-18,-3,51,3,"lime"),l(-18,-3,51,-30,-4,42,3,"moss"),
        l(-4,0,46,8,11,49,3,"moss"),l(8,11,49,18,18,38,3,"moss"),
        l(-4,0,46,4,-16,45,4,"lime"),l(4,-16,45,7,-20,35,2,"moss"),
        l(-4,0,46,-7,8,58,3,"lime"),l(-4,0,46,-10,19,41,3,"moss"),
        e(-4,0,43,6,7,5,"moss"),e(5,5,7,19,12,7,"moss"),e(17,6,13,9,10,7,"lime")]);
      add("north-wing",35,307,1.67,0,[
        b(-9,0,10,26,13,10,"clay"),b(-9,0,21,26,15,1,"tan"),
        b(-9,0,24,25,10,2,"tea"),b(-9,0,27,23,5,1,"wood"),
        b(-9,13,9,24,1,7,"deep"),b(-9,14,15,25,2,1,"iv"),
        b(-21,14,8,2,2,8,"tan"),b(-2,14,8,2,2,8,"tan"),
        b(24,2,14,11,16,14,"tan"),b(24,18,6,6,1,6,"wood"),e(24,18,12,6,1,6,"wood"),
        b(24,2,29,11,17,1,"iv"),b(24,2,32,9,14,2,"clay"),b(24,2,35,6,11,1,"tea")]);
      add("south-border",259,-386,1.66,0,[e(0,1,8,15,29,8,"moss"),e(0,21,11,13,11,10,"lime"),
        e(0,-19,13,14,15,13,"moss"),e(8,4,10,8,11,5,"pink")]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"samad",x+Math.sin(yaw)*24*scale,y-Math.cos(yaw)*art.camera.pitch*24*scale,scale*fortScale);
        }};
    }
  });
})();
