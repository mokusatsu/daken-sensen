"use strict";

(()=>{
  const heading=battleArt.camera.heading;
  const {box,oval,rod,taper}=fieldShapes;
  const {noise}=createFieldTerrainGrid();

  // シンデ湖畔の主棟を、杭の上の広い甲板、草葺きの屋根、正面の小さな船着き場として組む。
  function shindeLodge(){
    const p=[box(0,0,4,34,23,4,"wood",3),box(0,-3,9,29,18,3,"tea",2),
      box(0,-5,23,25,16,15,"tan",2),taper(0,-6,38,14,28,16,1,"tea"),taper(0,-6,51,3,17,5,1,"gold"),
      box(0,14,20,25,2,10,"deep"),box(-10,16,20,5,1,10,"iv"),box(10,16,20,5,1,10,"iv"),
      box(0,19,10,13,2,5,"wood"),box(0,22,6,11,4,2,"tea"),
      box(-26,-14,10,3,3,10,"wood"),box(26,-14,10,3,3,10,"wood"),
      box(-26,12,9,3,3,9,"wood"),box(26,12,9,3,3,9,"wood"),
      box(0,-15,17,30,2,3,"tea"),box(0,12,16,30,2,3,"tea"),
      rod(-27,15,24,27,15,24,1.4,"wood"),rod(-25,13,13,25,13,13,1.2,"gold"),
      rod(-22,-13,20,-22,12,20,1.1,"wood"),rod(22,-13,20,22,12,20,1.1,"wood")];
    for(const x of [-19,-7,7,19])p.push(rod(x,17,11,x,17,27,1,"wood"));
    return p;
  }

  const fort=shindeLodge(),fortScale=1.43;
  const tentDeck=[box(0,0,3,28,17,3,"wood",2),rod(-20,-9,3,-20,-9,18,1.6,"wood"),rod(20,-9,3,20,-9,18,1.6,"wood"),
    rod(-20,10,3,-20,10,16,1.6,"wood"),rod(20,10,3,20,10,16,1.6,"wood"),box(0,-2,14,20,12,10,"tan",2),
    taper(0,-3,24,15,23,4,1,"tea"),box(0,13,11,8,1,6,"deep"),rod(-18,13,15,18,13,15,1,"gold")];
  const birdHide=[box(0,0,4,24,17,4,"wood",2),rod(-17,-8,4,-17,-8,29,2,"wood"),rod(17,-8,4,17,-8,29,2,"wood"),
    rod(-17,9,4,-17,9,27,2,"wood"),rod(17,9,4,17,9,27,2,"wood"),box(0,0,27,24,17,2,"tea"),
    taper(0,-2,29,9,27,19,1,"tea"),box(0,14,18,14,1,7,"deep"),rod(-22,15,20,22,15,20,1,"wood")];
  const mokoro=[oval(0,0,4,30,6,3,"wood"),oval(1,0,6,27,5,2,"tea"),rod(-24,0,6,25,0,7,1.1,"gold"),
    rod(12,1,6,24,1,29,1.3,"wood"),oval(-7,0,9,6,4,6,"tan"),rod(-9,0,13,-9,0,27,1.4,"wood")];
  const mooredMokoro=[oval(0,0,4,26,6,3,"wood"),oval(1,0,6,23,5,2,"tea"),rod(-20,0,6,23,0,7,1,"gold"),
    oval(-5,0,10,8,5,5,"moss"),oval(8,0,9,6,4,4,"tan"),rod(18,0,7,27,0,25,1,"wood")];
  const papyrus=[rod(-11,1,0,-16,4,28,1.5,"moss"),rod(-4,-3,0,-7,-7,35,1.5,"lime"),rod(3,3,0,7,11,32,1.5,"moss"),
    rod(10,-2,0,17,-5,26,1.4,"lime"),rod(0,0,0,1,0,38,1.7,"wood"),oval(-16,4,27,5,4,3,"lime"),oval(-7,-7,34,5,4,3,"moss"),oval(7,11,31,5,4,3,"lime")];
  const fanPalm=[rod(0,0,0,0,0,37,3,"wood"),rod(0,0,27,-20,6,43,2.5,"moss"),rod(0,0,27,22,-5,46,2.5,"lime"),
    rod(0,0,28,-4,-21,45,2.2,"moss"),rod(0,0,28,8,20,45,2.2,"lime"),oval(-18,6,43,16,10,5,"moss"),oval(20,-5,46,17,11,5,"lime"),oval(3,-18,45,14,11,5,"moss")];
  const ebony=[rod(0,0,0,1,0,35,3,"wood"),rod(1,0,21,-18,5,47,2,"wood"),rod(1,0,21,19,-6,45,2,"tea"),
    oval(-18,5,48,21,16,10,"moss"),oval(18,-5,46,21,16,10,"lime"),oval(1,0,57,25,19,11,"moss")];
  const lechwe=[oval(-2,0,17,16,7,8,"gold"),oval(12,0,22,8,6,7,"tan"),rod(17,0,25,22,0,35,1.3,"wood"),
    rod(20,0,34,17,0,42,1.1,"wood"),rod(21,0,34,26,0,41,1.1,"wood"),oval(22,0,42,3,3,3,"tea"),
    rod(-11,-4,16,-12,-4,2,1.5,"tan"),rod(-11,4,16,-12,4,2,1.5,"tan"),rod(8,-4,16,9,-4,2,1.5,"gold"),rod(8,4,16,9,4,2,1.5,"gold")];
  const landing=[box(0,0,3,31,10,3,"wood",2),box(0,0,8,28,8,2,"tea"),rod(-27,8,7,27,8,7,1.1,"wood"),
    rod(-24,8,7,-24,8,22,1.3,"wood"),rod(24,8,7,24,8,22,1.3,"wood"),box(0,9,12,10,1,7,"deep")];
  const fishingRack=[rod(-17,-7,0,-17,-7,23,1.5,"wood"),rod(17,-7,0,17,-7,23,1.5,"wood"),rod(-17,-7,23,17,-7,23,1.3,"wood"),
    rod(-19,6,3,19,6,18,1,"tea"),oval(-10,5,16,7,4,5,"sea"),oval(3,5,15,7,4,5,"ice"),oval(13,5,14,5,4,4,"sea")];

  const colors={island:"#abac62",sandbar:"#d8bd7a",floodgrass:"#8fa65a",reedbed:"#5a874f",palmshade:"#486847",mud:"#8d7957",
    path:"#bd8e5e",dust:"#d4a673",channel:"#357e88",lagoon:"#448f96",shallows:"#69ada0",waterShade:"#28616e",bank:"#776f4e",root:"#5e6045"};
  const wet=new Set(["channel","lagoon","shallows"]);
  function shore(u){return 455+52*Math.sin((u-121)/181)+29*Math.cos(u/74)-56*Math.exp(-(((u-504)/188)**2));}
  const camp=fieldStreet(410,-354,12);
  const bankAngle=u=>Math.atan2(shore(u+32)-shore(u-32),64)*180/Math.PI;
  const docks=[308,660];
  function sample(u,v){
    const n=noise(u/92,v/81),fine=noise(u/17,v/13),front=shore(u);
    const island=Math.min(Math.hypot((u+67)/1.1,(v-536)*1.3),Math.hypot((u-288)/1.2,(v-604)*1.25),Math.hypot((u-714)/1.15,(v-646)*1.32),Math.hypot((u-1032)/1.14,(v-565)*1.23));
    if(v>front){
      if(island<110)return {z:0,material:island<58?"island":n>.57?"floodgrass":"sandbar"};
      const depth=v-front+17*n;
      return {z:depth>49?-17.5:-10.5,material:depth>88?"channel":depth>31?"lagoon":"shallows"};
    }
    const edge=Math.max(-u+97+19*Math.sin(v/91),u-1098+24*Math.cos(v/84),v-449+38*Math.cos(u/96));
    const vein=Math.min(Math.abs(v-38*Math.sin((u-120)/134)-42*Math.cos(u/77)),Math.abs(u-747+.22*v+36*Math.sin(v/67)));
    let material=n>.73?"floodgrass":n>.48?"island":"sandbar";
    if(edge>0)material=n>.59?"palmshade":"reedbed";
    if(vein<22)material=vein<8?"mud":"bank";
    if(Math.abs(v-128*Math.sin((u-281)/202)+16*Math.cos(u/51))<18)material=fine>.55?"path":"dust";
    if(Math.abs(u-480+.23*v-18*Math.sin(v/73))<9&&v>206&&v<515)material="path";
    if(camp.along(u,v)>-136&&camp.along(u,v)<600&&Math.abs(camp.across(u,v))<13)material="path";
    if(v>223&&front-v<188){
      const gap=front-v;
      if(Math.abs(gap-148)<11&&u>79&&u<1005||docks.some(x=>Math.abs(u-x+(gap-41)*Math.tan(bankAngle(x)*Math.PI/180))<12&&gap<148))material="dust";
    }
    return {z:0,material};
  }
  const terrain={base:"land",color:colors.island,floorColor:colors.island,colors,features:[],sample,
    walkableMaterials:new Set(["island","sandbar","floodgrass","reedbed","palmshade","mud","path","dust","bank","root"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,400,18,[.72,.84,.93,1,1.08,1.16,1.25],wet,"mud");}};

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:47,key:"botswana",place:"ボツワナ",name:"オカバンゴ・デルタ、ヤシ島の高床ロッジとモコロ",
    site:"ボツワナ北部オカバンゴ・デルタ。永久の潟、季節的な氾濫原、ヤシの島と水辺のキャンプ",
    landmark:"島の木陰に浮く高床ロッジ、パピルスの水路、木舟モコロ、ヤシの砂州と浅瀬のレチュエ",
    description:"乾いた砂の島を分けるように、澄んだ水路が幾筋も延びる。高床のロッジから船着き場へ下りると、細いモコロがパピルスの間を静かに進む。",
    sources:[
      ["UNESCO｜オカバンゴの水路・潟・島・季節氾濫原のモザイク","https://whc.unesco.org/en/list/1432/"],
      ["Botswana Tourism｜ヤシ島のシンデ、モコロと水陸両方の活動","https://www.botswanatourism.co.bw/taxonomy/term/24"],
      ["Shinde Camp｜潟に面する樹上風の主棟と木陰の甲板","https://kerdowneybotswana.com/our-camps/shinde/"],
      ["Botswana Tourism｜オカバンゴの高床テント、草葺き主棟と展望デッキ","https://www.botswanatourism.co.bw/sites/default/files/2025-08/Accomodation%20Directory%202024%20-%202025.pdf#page=301"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.waterShade,art.camera.pitch);
      model("shinde-lodge",fort);
      const place=(label,parts,points)=>{model(label,parts);for(const [u,v,s,a=0] of points)scene.place(label,u,v,s,heading+a);};
      place("高床のテント",tentDeck,[camp.lot(13,-80,1.35),camp.lot(175,-77,1.23),camp.lot(330,-79,1.32),camp.lot(524,-76,1.26)]);
      place("鳥を見る小屋",birdHide,[112,485,927].map(u=>[u,shore(u)-92,1.24,90+bankAngle(u)]));
      place("ヤシの砂州",fanPalm,[[-95,-314,1.43,14],[106,-466,1.38,29],[352,-504,1.46,64],[794,-469,1.37,101],[1081,-374,1.42,133],[1210,-101,1.44,162],[1137,205,1.37,149],[720,670,1.39,112],[291,618,1.45,64],[-91,485,1.42,16]]);
      place("黒檀の木陰",ebony,[[40,-327,1.33,21],[345,-431,1.4,59],[685,-509,1.31,96],[1037,-281,1.4,139],[1150,285,1.34,157],[1090,603,1.41,129],[190,600,1.36,78],[-75,292,1.4,9]]);
      const reedBanks=[[8,47,1.27,14],[210,50,1.16,28],[573,45,1.18,75],[755,49,1.29,98],[812,46,1.18,120],[1004,47,1.28,143],[1156,45,1.17,162],[56,43,1.34,26],[1031,45,1.23,145]].map(([u,bank,k,a])=>[u,shore(u)-bank,k,a]);
      place("パピルスの縁",papyrus,reedBanks);
      const movingMokoro=[[177,105,1.34,55],[684,108,1.28,108],[1210,92,1.34,141]].map(([u,depth,k,a])=>[u,shore(u)+depth,k,a]);
      place("水路を行くモコロ",mokoro,movingMokoro);
      const mooredMokoroSites=[[470,90,1.23,74],[867,99,1.29,123],[1139,91,1.2,157]].map(([u,depth,k,a])=>[u,shore(u)+depth,k,a]);
      place("係留したモコロ",mooredMokoro,mooredMokoroSites);
      const lechweBanks=[[92,28,1.24,28],[707,33,1.3,104],[1018,24,1.23,144],[245,26,1.18,67],[913,31,1.28,131]].map(([u,depth,k,a])=>[u,shore(u)+depth,k,a]);
      place("浅瀬のレチュエ",lechwe,lechweBanks);
      const landingBanks=docks.map(u=>[u,shore(u)-41,1.2,bankAngle(u)]);
      place("島の船着き場",landing,landingBanks);
      const rackBanks=[[396,shore(396)-52,1.12,90+bankAngle(396)]];
      place("水辺の魚干し棚",fishingRack,rackBanks);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"shinde-lodge",x,y,k*fortScale);},
        paintMotion(ctx,view,time){
          if(time===null)return;
          const mask=ground.waterMask(ctx,view),w=view.width,h=view.height,unit=w/880,dot=fieldSeaPixel(view,mask);
          ctx.save();
          for(let r=0;r<30;r++){
            const x=(r*89+time*(9+r%4))%(w/unit+92)-46;
            const y=h/unit-18-(r*47%246)+13*Math.sin(time*.44+r*.77)+x*.045;
            const length=9+r%14,phase=time*.88+r*1.91;
            for(let i=0;i<length;i++){
              const px=Math.round((x+i)*unit),py=Math.round((y+Math.sin(phase+i*.28)*1.8)*unit);
              if(px<0||px>=w||py<0||py>=h||!mask[py*w+px])continue;
              ctx.fillStyle=i%5===0?"#c7dfc5":"#9bc9bc";
              dot(ctx,px,py);
              if(i>3&&i<length-2&&mask[(py+1)*w+px])dot(ctx,px,py+1);
            }
          }
          for(let r=0;r<13;r++){
            const cx=((r*127+31+time*(6+r%3))%(w/unit+80)-40)*unit,cy=(h/unit-33-(r*59%198)+8*Math.cos(time*.56+r))*unit;
            const radius=Math.round(unit*(5+(r%4)*2));
            ctx.fillStyle="#d5e7cd";
            for(let a=-radius;a<=radius;a++)for(const b of [-Math.abs(a)%3,Math.abs(a)%3]){
              const x=Math.round(cx+a),y=Math.round(cy+b);
              if(x>=0&&x<w&&y>=0&&y<h&&mask[y*w+x])dot(ctx,x,y);
            }
          }
          ctx.restore();
        }};
    }
  },49));
})();
