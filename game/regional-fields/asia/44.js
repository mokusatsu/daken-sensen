"use strict";

(() => {
  const heading=battleArt.camera.heading,yaw=heading*Math.PI/180,fortScale=1.54;
  const stone=(x,y,z,w,d,h,color="iv")=>`b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${color}`;
  const fort=[];
  // 半円の内輪と外輪を同心に切る。正面から横断方向まで四脚の間を開ける。
  for(const a of [-1,1])for(const d of [-1,1]){
    fort.push(stone(20*a,14*d,17,8,6,17),stone(20*a,14*d,2,9,7,2,"ash"),
      stone(20*a,14*d,19,9,7,1,"tan"),stone(20*a,20*d,10,6,1,6,"slate"),
      stone(20*a,21*d,25,4,1,1,"clay"));
    if(d>0){
      fort.push(stone(20*a,22,7,5,1,2,"tan"),stone(18*a,22,12,2,1,4,"tan"),
        stone(23*a,22,11,1,1,3,"ash"),stone(20*a,22,16,4,1,1));
    }else fort.push(stone(20*a,-22,10,4,1,5,"ash"),stone(20*a,-23,11,3,1,4,"tan"));
  }
  for(let k=0;k<=11;k++){
    const inner=Math.sqrt(144-k*k), outer=Math.sqrt(256-k*k);
    for(const a of [-1,1]){
      fort.push(stone(a*(inner+15)/2,0,20+k,(15-inner)/2,20,.55),
        stone(a*(inner+outer)/2,21,20+k,(outer-inner)/2,1,.55,k>9?"ash":"tan"),
        stone(a*20,0,23+k,8,Math.max(1,k-2),.51));
    }
  }
  fort.push(stone(0,0,35,28,20,3),stone(0,0,39,30,22,1,"ash"),stone(0,0,41,33,24,1),
    stone(0,0,43,29,21,1,"steel"),stone(0,0,47,24,17,3),
    stone(0,17,47,16,1,1,"tea"),stone(0,0,51,28,20,1,"ash"),
    stone(0,0,53,31,22,1),stone(0,0,55,26,18,1,"steel"),
    stone(0,0,57,21,14,1,"iv"),stone(0,0,59,16,10,1,"ash"));
  for(const a of [-1,1])for(const d of [-1,1]){
    fort.push(`l ${a*23} ${d*19} 42 ${a*34} ${d*24} 45 1.3 iv`,
      `l ${a*21} ${d*17} 54 ${a*31} ${d*22} 57 1.2 iv`);
  }
  const swatches={avenue:0x787c83,lane:0x82858a,mark:0xe2dfcc,median:0xe5be5e,
    kerb:0xbcb9ad,square:0xc9b6ad,granite:0x9c9192,paving:0xd1c9be,track:0xad5844,
    turf:0x719953,stands:0x86a7b7,seat:0x6c8999,wall:0x9a9a98,
    grove:0x405d40,leaf:0x597d4a,light:0x81a556,garden:0x91ab65,bloom:0xb55c65};
  const colors=Object.fromEntries(Object.entries(swatches).map(([k,v])=>[k,"#"+v.toString(16)]));
  const {noise,hash}=createFieldTerrainGrid();
  function sample(u,v){
    const d=Math.abs(v),flat=material=>({material,z:0});
    const radius=Math.hypot((u-80)*.87,v);
    const margin=202+Math.max(0,108-(u-95)*.39);
    const crossing=Math.abs(u-787)<41;
    const seam=Math.abs(u-787)<49;
    if(radius<268){
      if(Math.abs(radius-224)<6||Math.abs(radius-102)<4)return flat("granite");
      if(radius<103)return flat("paving");
      const spoke=Math.min(Math.abs(u-80),d,Math.abs(Math.abs(u-80)*.87-d));
      if(radius>224)return flat("paving");
      return flat(spoke<5?"granite":radius<130?"paving":"square");
    }
    if(d<margin){
      if(crossing&&d<margin-12)return flat(d%24<12?"mark":"avenue");
      if(!seam&&d<5)return flat("median");
      if(d>margin-8||Math.abs(u-787)>51&&Math.abs(u-787)<57)return flat("mark");
      if(!seam&&Math.abs(d%64-1)<3&&u%63<30)return flat("mark");
      return flat(Math.floor(d/64)%2?"lane":"avenue");
    }
    if(d<margin+22)return flat("kerb");
    if(crossing||d<margin+48)return flat("paving");
    // 東側の競技場。直線部の両端に半円を接ぎ、通路で観客席を二分する。
    if(v<0){
      const x=u-398,y=v+517,r=Math.hypot(Math.max(0,Math.abs(x)-88),y);
      if(r<105){
        const along=Math.abs(x),across=Math.abs(y);
        if(along<=142&&across<=88){
          const touchline=along>138||across>84;
          const midfield=along<2||Math.abs(Math.hypot(x,y)-24)<2;
          const penalty=along>=99&&across<53&&(along<103||across>49);
          if(touchline||midfield||penalty)return flat("mark");
        }
        return flat("turf");
      }
      if(r<154)return flat((r-105)%16<3?"paving":"track");
      if(r<231){
        const stair=Math.abs(x)<6||Math.abs(Math.abs(x)-88)<5||
          (Math.abs(x)>88&&Math.abs(Math.abs(x)-88-Math.abs(y))<7);
        const z=4*(1+Math.floor((r-154)/6));
        return {z,material:r>222||Math.abs(r-189)<4||stair?"paving":r<189?"seat":"stands"};
      }
      if(r<242)return {z:52,material:"wall"};
      if(r<303)return flat("granite");
    }
    if(v>0&&u>512&&u<1084&&d<632){
      if(d<311&&u<716)return {z:8,material:d<284?"leaf":"bloom"};
      return flat((u+24)%104<5||v%80<4?"granite":"square");
    }
    const n=noise(u/45,v/63),g=noise(u/114,v/97),f=noise(u/15,v/18);
    const verge=Math.min(1,Math.max(0,(d-margin-48)/164));
    if(d<margin+78)return flat("garden");
    const fade=v>0?Math.min(1,Math.max(0,(Math.max(512-u,u-1084,d-632))/120)):
        Math.min(1,Math.max(0,(Math.hypot(Math.max(0,Math.abs(u-398)-88),v+517)-303)/90));
    const hill=Math.max(0,(.47*g+.39*n+.27*f-.21))*verge*fade;
    return {z:4*Math.round(hill*28),material:hill>.62?"light":hill>.41?"leaf":hill>.18?"grove":"garden"};
  }
  const terrain={base:"land",floorColor:colors.avenue,color:colors.avenue,colors,features:[],sample,
    isWater:()=>false,walkableMaterials:new Set(["avenue","lane","mark","median","kerb","square","granite","paving"]),
    build(renderer,camera){
      const grid=createFieldTerrainGrid(412,3.5);
      const {cell,width,half,area}=grid;
      const indices={},materials=[];
      for(const [key,rgb] of Object.entries(swatches)){
        const start=indices[key]=grid.ramp(rgb-0x232225,rgb-0x060605,rgb,rgb+0x060605);
        for(let j=0;j<4;j++)materials[start+j]=key;
      }
      const height=new Uint8Array(area),top=new Uint8Array(area),side=new Uint8Array(area);
      let peak=1;
      for(let i=0;i<area;i++){
        const u=500+cell*(Math.floor(i/width)-half),v=cell*(half-i%width);
        const {z,material}=sample(u,v);
        height[i]=1+Math.round(z/cell);
        peak=Math.max(peak,height[i]);
        const shading=hash(u,v);
        side[i]=indices[material];
        top[i]=side[i]+(shading<.12?1:shading>.92?3:2);
      }
      const ground=bakeFieldTerrain({...renderer,drawStack:(cv,sprite,h,opts)=>
        renderer.drawStack(cv,sprite,h,{...opts,surface:true})},camera,grid,1,height,top,peak,(r,c,i,z)=>{
        if(side[i]!==indices.wall)return side[i];
        const x=500+cell*(r-half)-398,y=(half-c)*cell+517;
        const rib=Math.abs(Math.atan2(y,x)*13%1)<.17;
        if(z===6||z===12||rib)return indices.paving+1;
        return z<6?indices.seat:z<10?indices.stands+1:indices.wall+2;
      });
      ground.materialAt=(u,v)=>materials[top[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]];
      return ground;
    }
  };
  registerRegionalField({
    country:"asia",id:44,key:"north-korea",place:"北朝鮮",name:"平壌の凱旋門と牡丹峰",
    site:"平壌の凱旋門南口と凱旋駅",landmark:"白い花崗岩の凱旋門",
    description:"四脚の凱旋門から南の大通りへ進む。東の丘の間に競技場の段状客席と陸上トラックを縮め、駅と百貨店を西の歩道へ寄せた。",
    sources:[["凱旋門の構造と外観","https://koryogroup.com/travel-guide/north-korea-guide-arch-of-triumph"],["金日成競技場の立地と客席","https://koryogroup.com/travel-guide/kim-il-sung-stadium-north-korea-travel-guide"],["凱旋駅と競技場の位置","https://mapcarta.com/N3737102551"],["駅西側の街区","https://mapcarta.com/N10020857708"]],
    terrain,fort,fortScale,
    build(art,{renderer,stamp,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("triumph",fort);
      const put=(name,u,v,size,angle,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+angle);
      };
      const b=stone;
      put("kaeson",656,407,2.1,90,[b(0,0,3,34,23,3,"slate"),b(0,0,11,31,21,6,"steel"),
        b(0,20,11,28,2,6,"deep"),b(0,0,19,35,26,2),b(0,-4,23,28,16,2,"ice"),
        b(0,23,23,8,2,4,"red"),b(0,25,23,4,1,1),...[-26,-9,9,26].map(x=>b(x,23,10,1,1,8))]);
      put("west-store",900,525,2.36,-90,[b(0,0,17,34,23,17,"tan"),b(0,0,35,35,24,1),
        b(0,0,37,30,20,1,"ash"),b(13,-1,40,11,10,2,"steel"),b(0,-23,6,30,1,5,"deep"),
        b(0,-24,11,35,5,1),b(-34,0,17,1,19,11,"ice"),b(0,-23,19,30,1,4,"steel"),
        b(0,-23,28,30,1,3,"steel"),...[-28,-14,0,14,28].map(x=>b(x,-24,18,1,1,15))]);
      put("subway-stairs",860,366,1.46,0,[b(0,0,2,15,27,2,"ash"),b(0,0,5,11,24,1,"deep"),
        b(-14,0,7,2,26,4,"steel"),b(14,0,7,2,26,4,"steel"),b(0,-26,7,14,1,4),
        b(13,22,15,1,1,13,"slate"),b(13,22,29,6,1,5,"red"),b(13,23,29,3,1,1)]);
      put("moran",367,489,1.78,16,["l -16 -3 0 -14 -2 22 3 wood","l 13 7 0 12 6 27 2 tea",
        "e -15 -4 27 19 17 16 moss","e 12 7 35 18 16 18 lime","e 16 -9 19 15 15 14 moss"]);
      put("pine-ridge",161,402,1.58,0,["l 0 0 0 -4 1 24 3 wood","l -3 0 17 -21 4 24 2 tea",
        "e -19 3 26 15 12 9 moss","e -4 -6 34 19 16 10 moss","e 17 1 29 16 13 7 lime"]);
      put("east-ticket",695,-317,1.72,0,[b(0,0,9,28,14,9,"steel"),b(0,14,10,25,1,4,"deep"),
        b(-28,0,9,1,8,6,"ice"),b(0,0,19,32,18,1),b(0,0,21,27,15,1,"sky"),b(0,15,10,1,1,4)]);
      put("floodlight",658,-414,1.61,0,[b(0,0,3,9,9,3,"ash"),"t 0 0 6 39 3 1 1 steel",
        b(0,0,51,13,2,7,"slate"),...[-9,-3,3,9].map(x=>b(x,2,51,2,1,5,"foam"))]);
      put("east-grove",964,-391,2,0,["l -15 5 0 -12 7 19 3 wood","l 9 -6 0 16 -4 21 2 tea",
        "e -12 8 21 19 17 14 lime","e 16 -4 26 18 17 16 moss","e -3 -6 29 18 18 10 moss"]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          stamp(ctx,"triumph",x+Math.sin(yaw)*39*scale,y-Math.cos(yaw)*art.camera.pitch*39*scale,scale*fortScale);
        }};
    }
  });
})();
