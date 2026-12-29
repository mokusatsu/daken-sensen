"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.38;

  function sanbanzeDeck(){
    const p=[box(0,-5,2,39,19,2,"ash"),
      box(0,-6,13,35,16,10,"slate"),box(0,18,11,10,2,9,"deep"),
      box(-22,18,12,7,1,7,"steel"),box(22,18,12,7,1,7,"steel"),
      box(0,22,3,12,4,1,"tan")];
    // 海側へ丸く張り出す二階の床と木張りの厚い側面。
    const arc=[[-49,13,6],[-38,20,7],[-25,26,8],[-9,30,9],
      [9,30,9],[25,26,8],[38,20,7],[49,13,6]];
    for(const [x,front,halfWidth] of arc){
      const middle=(front-19)/2,depth=(front+19)/2;
      p.push(box(x,middle,23,halfWidth,depth,7,"tan"),
        box(x,middle,31,halfWidth,depth,2,"wood"),
        box(x,middle,35,halfWidth,depth,3,"deep"),
        box(x,middle,39,halfWidth,depth,2,"tea"),
        rod(x,front+.35,18,x,front+.35,28,.45,"wood"));
    }
    for(const [x,front] of [[-54,13],[-44,17],[-32,23],[-17,29],[0,30],
      [17,29],[32,23],[44,17],[54,13]]){
      p.push(rod(x,front+1,41,x,front+1,53,.85,"steel"));
    }
    const rim=[[-54,14],[-44,18],[-32,24],[-17,30],[0,31],
      [17,30],[32,24],[44,18],[54,14]];
    for(let i=1;i<rim.length;i++){
      p.push(rod(rim[i-1][0],rim[i-1][1],53,rim[i][0],rim[i][1],53,1.05,"iv"),
        rod(rim[i-1][0],rim[i-1][1],47,rim[i][0],rim[i][1],47,.65,"steel"));
    }
    for(const x of [-54,-36,-18,0,18,36,54])p.push(rod(x,-19,41,x,-19,52,.85,"steel"));
    p.push(rod(-54,-19,52,54,-19,52,1,"iv"),
      rod(-54,-19,53,-54,14,53,1,"iv"),rod(54,-19,53,54,14,53,1,"iv"),
      rod(-35,18,2,-35,18,17,1.8,"steel"),rod(35,18,2,35,18,17,1.8,"steel"),
      box(17,-3,42,5,5,1,"ash"),rod(17,-3,43,17,-3,52,1.5,"steel"),
      rod(11,-3,54,25,-3,54,2.7,"iv"),box(26,-3,54,2,3,2,"steel"));
    return p;
  }

  const colors={walk:"#b9b1a0",joint:"#9e988a",plaza:"#c9c4b7",edge:"#8f9d93",grass:"#8eaa77",
    clover:"#a4b784",dune:"#b6ac89",sand:"#d2c69f",shell:"#e5d9b5",mud:"#a7a787",mudDark:"#8b9786",
    salt:"#bfcbb5",shore:"#89958b",pool:"#669ca0",sea:"#477f91",foam:"#8cbbc0",fountain:"#77aebb"};
  const wet=new Set(["pool","sea","foam","fountain"]),{noise}=createFieldTerrainGrid();
  function sample(u,v){
    const broad=noise(u/120,v/88),small=noise(u/18,v/20);
    const seawall=-255+13*Math.sin(u/118)+7*Math.cos(u/56);
    const tideLine=-625+30*Math.sin(u/132)+18*(broad-.5);
    if(v<tideLine)return {z:-28,material:small>.69?"foam":"sea"};
    let z=0,material=broad>.52?"grass":"clover";
    if(v<seawall){
      const drop=seawall-v;
      z=-3.5*Math.min(7,Math.floor(drop/45));
      material=drop<20?"shore":drop<53?"dune":small>.75?"shell":broad>.58?"mudDark":"mud";
      const pool1=((u-343)/108)**2+((v+418)/42)**2;
      const pool2=((u-784)/142)**2+((v+462)/37)**2;
      const pool3=((u-1093)/91)**2+((v+376)/29)**2;
      if(pool1<1||pool2<1||pool3<1)return {z:-24.5,material:"pool"};
      const channel=Math.abs(u-593-31*Math.sin(v/79))<13&&v<tideLine+230;
      if(channel)return {z:-24.5,material:"pool"};
      if(drop>105&&small>.7)material="salt";
    }
    if(v>222){
      z=3.5*Math.min(5,Math.floor((v-222)/42));
      material=broad>.46?"grass":"clover";
      if(v>320&&broad<.3&&small>.38)material="dune";
      if(v>390&&broad>.68)material="salt";
    }
    if(v>27&&v<345&&Math.abs(u-352-8*Math.sin(v/101))<22)material="walk";
    if(v>40&&v<421&&Math.abs(u-170-7*Math.sin(v/91))<21)material="walk";
    const center=10*Math.sin(u/165)+4*Math.cos(u/64);
    const distance=Math.abs(v-center);
    if(distance<37){z=0;material=distance>30?"joint":"walk";}
    if(v< -190&&v>seawall+5)material="edge";
    if(u>371&&u<397&&v< -31&&v>seawall+5)material="walk";
    if(Math.abs(u-79)<74&&Math.abs(v)<78)material="plaza";
    // 噴水広場は海から離れた芝生側にある。水盤の外周は乾いた舗装。
    const fountain=((u-641)/115)**2+((v-375)/68)**2;
    if(fountain<1.3){z=10.5;material="plaza";}
    if(fountain<.67)return {z:3.5,material:"fountain"};
    return {z,material};
  }
  const terrain={base:"land",color:colors.walk,colors,sample,features:[],
    walkableMaterials:new Set(["walk","joint","plaza","edge","grass","clover"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,22,[.7,.81,.92,1,1.09,1.18,1.26],wet,"sea");}};
  const fort=sanbanzeDeck(),tidePixels=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:13,key:"funabashi",place:"船橋市",
    name:"三番瀬の展望デッキと干潟",site:"船橋市潮見町・ふなばし三番瀬海浜公園",
    landmark:"二階のテラスと屋上の望遠鏡を持つ三番瀬の展望デッキ",
    description:"展望デッキから三番瀬を眺めると、砂泥の干潟に潮だまりが残っています。海岸の内側には芝生と噴水広場が広がります。",
    sources:[
      ["三番瀬海浜公園｜展望デッキの二階・屋上と望遠鏡","https://www.sambanze.jp/facility/park/tenboudekki.html"],
      ["船橋市｜展望デッキ・噴水広場・環境学習館の園内図","https://www.city.funabashi.lg.jp/shisetsu/kouenshiminnomori/0001/0002/0001/p011325_d/fil/MAP.pdf"],
      ["船橋市｜環境学習館と芝生・噴水広場の整備","https://www.city.funabashi.lg.jp/funabashistyle/jp/past-topics/p053668.html"],
      ["船橋市｜干潟と遠浅の海の説明","https://www.city.funabashi.lg.jp/kids/knows/0008/p010336.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const deckVolume=renderer.sculpt(fort.join(";"),1,1,{radius:66,height:61});
      const deckSprite=document.createElement("canvas");
      renderer.drawStack(deckSprite,deckVolume,heading);
      model("三番瀬環境学習館",[box(0,-4,3,32,19,3,"ash"),box(0,-5,14,31,18,11,"iv"),
        box(0,-5,26,34,21,2,"slate"),box(0,-5,31,25,14,3,"steel"),
        box(0,15,13,9,1,9,"deep"),box(0,19,3,11,3,2,"tan"),
        box(-21,16,16,5,1,6,"sky"),box(20,16,16,5,1,6,"sky"),
        box(-24,-24,15,5,1,6,"sky"),box(-7,-24,15,5,1,6,"sky"),
        box(10,-24,15,5,1,6,"sky"),box(26,-24,15,4,1,6,"sky"),
        box(-33,1,15,1,5,7,"sky"),box(33,-6,15,1,5,7,"sky")]);
      model("海浜の案内塔",[box(0,0,2,9,8,2,"ash"),rod(0,0,3,0,0,35,2,"steel"),
        box(0,0,32,15,4,7,"iv"),box(0,4,32,12,1,5,"sea"),
        rod(-8,-5,23,-8,-5,30,1,"steel"),rod(8,-5,23,8,-5,30,1,"steel")]);
      model("浜辺の足洗い場",[box(0,0,2,20,10,2,"ash"),box(0,0,4,18,8,2,"steel"),
        rod(-13,0,4,-13,0,14,1.3,"steel"),rod(12,0,4,12,0,15,1.3,"steel"),
        rod(-13,0,14,-6,0,14,.8,"steel"),rod(12,0,15,5,0,15,.8,"steel")]);
      model("海辺のシュロ",[rod(0,0,0,2,0,40,2.5,"wood"),rod(2,0,40,-18,3,47,1.5,"moss"),
        rod(2,0,40,20,5,45,1.5,"lime"),rod(2,0,40,-11,-17,47,1.3,"moss"),
        rod(2,0,40,14,-16,47,1.3,"lime"),oval(2,0,42,7,7,4,"moss")]);
      model("浜のクロマツ",[rod(0,0,0,-3,0,30,3,"wood"),rod(-2,0,22,-20,6,34,1.7,"wood"),
        rod(-1,0,23,17,-4,35,1.7,"wood"),oval(-19,6,35,14,11,7,"moss"),
        oval(16,-4,36,13,10,8,"moss"),oval(1,0,42,13,11,5,"lime")]);
      model("貝がらの観察標",[box(0,0,1,7,7,1,"ash"),rod(0,0,2,0,0,22,1.8,"wood"),
        box(0,0,24,13,2,8,"tan"),oval(-4,3,24,3,1,3,"iv"),
        oval(4,3,24,3,1,3,"iv"),box(0,0,34,14,3,1,"slate")]);
      model("潮見の木陰",[rod(0,0,0,0,0,27,3,"wood"),rod(0,0,18,-15,7,33,1.5,"wood"),
        oval(-13,8,34,13,11,9,"lime"),oval(12,-4,32,14,13,10,"moss"),
        oval(1,0,42,15,13,7,"lime")]);
      model("干潟のコチドリ",[rod(-3,0,0,-3,0,13,.9,"gold"),rod(3,0,0,3,0,13,.9,"gold"),
        oval(0,0,17,7,5,5,"tan"),oval(6,0,22,4,4,4,"wood"),
        rod(8,2,22,14,2,21,.8,"ink"),box(6,3,24,4,1,2,"iv")]);
      model("浅瀬のダイサギ",[rod(-3,0,0,-3,0,22,.9,"steel"),rod(3,0,0,3,0,22,.9,"steel"),
        oval(0,0,29,7,6,10,"iv"),rod(3,0,35,4,0,52,1.6,"iv"),
        oval(4,0,54,4,3,4,"iv"),rod(7,2,54,16,3,52,1,"gold"),
        oval(-4,-1,30,3,3,7,"ice")]);
      model("潮目のユリカモメ",[rod(-4,0,0,-4,0,10,1,"gold"),rod(4,0,0,4,0,10,1,"gold"),
        oval(0,0,15,8,6,6,"iv"),oval(7,1,19,4,4,4,"iv"),
        rod(9,3,19,17,3,18,1,"gold"),oval(-8,-1,18,4,3,4,"steel")]);
      model("貝の集まる砂州",[oval(-14,-2,1,11,6,1,"tan"),oval(11,3,1,13,7,1,"ash"),
        oval(-17,-1,3,4,3,2,"iv"),oval(-5,2,3,3,3,2,"iv"),
        oval(8,3,4,4,3,2,"iv"),oval(19,-1,3,3,3,2,"iv")]);
      model("浜の観察台",[box(0,0,2,21,12,2,"tea"),rod(-19,-10,1,-19,-10,13,1.5,"wood"),
        rod(19,-10,1,19,-10,13,1.5,"wood"),rod(-19,-10,12,19,-10,12,1,"wood"),
        box(0,0,5,15,9,1,"tan"),rod(0,-7,6,0,-7,15,1,"steel")]);
      model("潮風のハマヒルガオ",[rod(-23,-3,0,-25,-4,12,1,"moss"),oval(-25,-4,13,4,4,2,"pink"),
        rod(-12,5,0,-11,5,8,1,"lime"),oval(-11,5,9,5,4,2,"iv"),
        rod(2,-5,0,3,-5,14,1,"moss"),oval(3,-5,15,4,4,2,"apr"),
        rod(18,3,0,19,3,10,1,"lime"),oval(19,3,11,5,4,2,"pink")]);
      model("芝生際の海浜草",[rod(-30,0,0,-32,1,14,1.3,"moss"),rod(-22,-5,0,-19,-5,18,1.2,"lime"),
        rod(-11,5,0,-13,6,22,1.1,"moss"),rod(1,-4,0,2,-5,16,1.3,"lime"),
        rod(12,4,0,13,5,24,1.1,"moss"),rod(23,-5,0,25,-4,19,1.2,"lime"),
        rod(32,3,0,31,4,14,1.2,"moss"),oval(-17,0,4,8,6,4,"lime"),
        oval(18,0,5,8,6,5,"moss")]);
      model("噴水脇の草株",[oval(-18,0,5,12,8,5,"moss"),rod(-12,-4,0,-15,-5,20,1.1,"lime"),
        rod(-4,4,0,-4,5,16,1.2,"moss"),oval(7,1,7,13,10,7,"lime"),
        rod(15,-3,0,18,-3,22,1.1,"moss"),rod(24,5,0,26,5,17,1.1,"lime")]);
      model("干潟寄りの低木",[rod(0,0,0,-2,0,12,2,"wood"),oval(-16,2,13,15,10,7,"moss"),
        oval(10,-6,17,17,11,9,"lime"),oval(2,4,22,14,10,7,"moss")]);
      model("海浜のヨシ株",[rod(-24,-2,0,-25,-3,25,1.2,"moss"),rod(-16,4,0,-14,5,19,1.3,"lime"),
        rod(-5,-5,0,-7,-5,30,1.2,"moss"),rod(5,5,0,4,6,23,1.3,"lime"),
        rod(16,-4,0,18,-4,29,1.2,"moss"),rod(25,3,0,26,4,21,1.2,"lime"),
        oval(-7,-5,31,2,2,5,"tea"),oval(18,-4,30,2,2,5,"tea")]);
      model("南風の芝束",[oval(-25,0,4,9,7,4,"lime"),rod(-18,1,0,-24,2,21,1.1,"moss"),
        rod(-7,-5,0,-9,-7,17,1.2,"lime"),rod(4,3,0,7,4,24,1.2,"moss"),
        rod(18,-2,0,21,-2,16,1.3,"lime"),oval(21,-2,5,10,8,5,"moss")]);
      model("野鳥観察の双眼鏡",[box(0,0,1,7,7,1,"ash"),rod(0,0,2,0,0,32,2,"steel"),
        box(0,0,33,12,4,3,"deep"),rod(-9,0,34,-18,0,35,1.7,"steel"),
        rod(9,0,34,18,0,35,1.7,"steel")]);
      model("バーベキュー広場の屋根",[box(0,0,2,23,14,2,"ash"),rod(-20,-12,2,-20,-12,24,1.8,"wood"),
        rod(20,-12,2,20,-12,24,1.8,"wood"),rod(-20,12,2,-20,12,24,1.8,"wood"),
        rod(20,12,2,20,12,24,1.8,"wood"),box(0,0,26,27,18,2,"tea"),
        box(0,0,30,19,10,2,"slate"),box(0,-10,7,13,4,2,"tan")]);
      scene.place("三番瀬環境学習館",352,365,1.14,heading-85);
      scene.place("海浜の案内塔",221,351,1.07,heading+11);
      scene.place("浜辺の足洗い場",426,-219,1,heading+90);
      scene.place("海辺のシュロ",1127,396,1.25,heading+22);
      scene.place("浜のクロマツ",965,410,1.21,heading-18);
      scene.place("貝がらの観察標",846,-269,1.04,heading+63);
      scene.place("潮見の木陰",1221,281,1.1,heading+27);
      scene.place("干潟のコチドリ",260,-380,1.06,heading-17);
      scene.place("浅瀬のダイサギ",741,-343,1.1,heading+39);
      scene.place("潮目のユリカモメ",1033,-451,1.02,heading-26);
      scene.place("貝の集まる砂州",1168,-502,1.11,heading+80);
      scene.place("浜の観察台",116,-301,1.12,heading+90);
      scene.place("潮風のハマヒルガオ",512,500,1.12,heading+27);
      scene.place("芝生際の海浜草",846,470,1.16,heading-18);
      scene.place("噴水脇の草株",530,292,1.14,heading+39);
      scene.place("干潟寄りの低木",758,302,1.1,heading-15);
      scene.place("海浜のヨシ株",1071,507,1.17,heading+8);
      scene.place("南風の芝束",270,519,1.15,heading+47);
      scene.place("野鳥観察の双眼鏡",728,-297,1.08,heading-29);
      scene.place("バーベキュー広場の屋根",166,437,1.07,heading-90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):deckSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,deckVolume,heading,{removeBottom:Math.floor(deckVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-deckVolume.frameHalf*size),Math.round(y-deckVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!tidePixels.has(view)){
            const pixels=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(!mask[y*view.width+x])continue;
              const offshore=y<view.height*.5;
              // 遠浅の海では波頭が岸に近づくにつれ細く崩れる。内陸の淡水池とは分ける。
              let depth=0;
              while(depth<16 && y+Math.round(depth*step)<view.height &&
                mask[(y+Math.round(depth*step))*view.width+x])depth++;
              pixels.push([x,y,col,row,offshore,depth]);
            }
            tidePixels.set(view,pixels);
          }
          ctx.save();
          for(const [x,y,i,j,sea,depth] of tidePixels.get(view)){
            if(!sea){
              const flicker=Math.sin(i*.39+j*.3-t*2.4)+Math.cos(j*2.4-t*1.6);
              if(flicker>1.72){ctx.fillStyle="rgba(219,243,229,.44)";dot(ctx,x,y)}
              continue;
            }
            const front=j-i*.32+1.35*Math.sin(i*.095+t*.61)+.52*Math.sin(i*.28-t*.7);
            const crest=Math.cos(front*.58-t*2.65);
            const swell=Math.sin(i*.14+j*.08+t*.82)+.59*Math.sin(i*.37-t*1.35);
            if(crest>.85 && swell>-.57){
              ctx.fillStyle=depth<6?"rgba(248,251,224,.78)":"rgba(187,231,222,.55)";
            }else if(crest>.36 && swell>-.22){
              ctx.fillStyle="rgba(117,211,194,.36)";
            }else if(depth<=3 && Math.sin(t*2.65+i*.16-depth*.67)>.23){
              ctx.fillStyle="rgba(228,241,218,.59)";
            }else if(crest<-.72 && swell>.16){
              ctx.fillStyle="rgba(29,102,124,.30)";
            }else continue;
            dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }},38*fortScale));
})();
