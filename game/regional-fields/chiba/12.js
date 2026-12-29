"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.46;

  function birdMuseum(){
    const p=[box(0,-6,2,31,20,2,"ash"),box(0,-8,13,29,18,11,"ash"),
      box(0,-8,35,29,18,11,"ash"),box(0,-8,24,30,19,1,"ash"),
      box(0,-8,47,30,19,1,"ash"),box(-24,-8,23,8,18,20,"ash"),
      box(24,-8,22,8,18,20,"ash"),box(0,-8,52,31,20,4,"ash"),
      box(0,-8,57,24,14,3,"ash"),box(0,13,13,8,1,10,"deep"),
      box(0,21,4,9,4,1,"ash"),box(0,21,15,2,1,10,"steel"),
      box(0,22,34,12,2,8,"steel"),box(0,22,43,9,2,6,"steel"),
      rod(-13,23,47,0,23,68,1.8,"deep"),rod(0,23,68,13,23,47,1.8,"deep"),
      rod(0,23,49,0,23,65,1.1,"slate"),
      oval(-22,12,40,7,1.5,7,"deep"),box(22,12,38,6,1,6,"steel"),
      box(-20,12,18,5,1,6,"steel"),box(20,12,18,5,1,6,"steel")];
    for(const y of [-19,-8,3])p.push(box(-32,y,18,1,3,5,"steel"),box(-32,y,37,1,3,6,"steel"));
    for(const y of [-19,-5,7])p.push(box(32,y,17,1,3,5,"steel"),box(32,y,38,1,3,5,"steel"));
    for(const x of [-21,-10,8,20])p.push(box(x,-27,18,3,1,5,"steel"),box(x,-27,39,3,1,6,"steel"));
    p.push(rod(-31,-27,57,0,-27,63,1.3,"deep"),rod(0,-27,63,31,-27,57,1.3,"deep"));
    // 青灰色の方立と切妻のガラス庇、前庭の白い鳥。
    for(const x of [-11,-5,0,5,11])p.push(box(x,24,36,1,1,10,"deep"));
    for(const z of [26,36,46])p.push(box(0,24,z,13,1,1,"slate"));
    for(const d of [-1,1]){
      p.push(rod(0,25,26,d*10,25,16,1.5,"deep"),rod(d*10,25,16,d*10,25,3,1,"slate"),
        rod(d*10,25,16,d*10,12,16,1,"slate"),rod(0,25,26,0,12,26,1,"steel"));
    }
    p.push(oval(-21,25,2,6,5,1,"steel"),rod(-23,25,3,-23,25,9,1,"slate"),
      rod(-19,25,3,-19,25,9,1,"slate"),oval(-21,25,12,4,3,6,"iv"),
      rod(-22,25,15,-25,25,24,1.6,"iv"),oval(-25,25,24,2,2,2,"iv"));
    return p;
  }

  const colors={grass:"#8ca980",copse:"#709269",hill:"#67855f",promenade:"#c9bda2",plaza:"#b3a58c",
    brick:"#a37e70",crossing:"#ded6c5",asphalt:"#7d8584",roadEdge:"#a4a8a1",verge:"#aebf83",
    reed:"#82966a",silt:"#adae88",bank:"#929f84",lake:"#4b8490",wave:"#72a6ab",stone:"#9da19a"};
  const wet=new Set(["lake","wave"]),{noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/112,v/106),f=noise(u/17,v/19);
    const shoreline=427+24*Math.sin(u/143)+11*Math.cos(u/61)+14*(n-.5);
    if(v>shoreline)return {z:-28,material:f>.72?"wave":"lake"};
    let z=0,material=n>.49?"grass":"verge";
    if(v< -215){
      z=3.5*Math.min(6,Math.floor((-v-215)/34));
      material=v< -370?"hill":n>.56?"copse":"grass";
    }
    if(v>235){
      z=-3.5*Math.min(6,Math.floor((v-235)/31));
      material=v>shoreline-23?"silt":v>350?"reed":"bank";
    }
    const mini=((u-725)/77)**2+((v-322)/48)**2;
    if(mini<1.7){z=0;material="plaza";}
    if(mini<1.2){z=-3.5;material="bank";}
    if(mini<.72)return {z:-7,material:"wave"};
    // 北岸の親水広場は盛り土の平場に据える。
    if(u>400&&u<700&&v>223&&v<372){z=0;material=n>.53?"plaza":"grass";}
    const avenue=12*Math.sin(u/176)-3*Math.sin(u/54);
    if(Math.abs(v-avenue)<32){z=0;material="promenade";}
    if(v>76&&v<176&&f>.64)material="verge";
    if(u>710&&u<738&&v>230&&v<275){z=0;material="promenade";}
    if(u>530&&u<558&&v>24&&v<325){z=0;material="promenade";}
    if(u>1008&&u<1034&&v>24&&v<275){z=0;material="promenade";}
    if(Math.abs(u-207)<39&&v<212){
      z=0;material="roadEdge";
      if(Math.abs(u-207)<32)material="asphalt";
      if(Math.abs(u-207)<29&&Math.abs(v)<79&&((Math.floor((v+75)/17)&1)===0))material="crossing";
    }
    if(u<134&&Math.abs(v)<83)material="brick";
    if(v>187&&v<240){z=0;material="promenade";}
    if(Math.hypot((u-207)/1.3,(v-210)/1.5)<56){z=0;material="plaza";}
    if(u>820&&v>205&&v<231)material="promenade";
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,colors,sample,features:[],
    walkableMaterials:new Set(["grass","verge","promenade","plaza","brick","crossing","asphalt","roadEdge"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,20,[.71,.82,.92,1,1.08,1.16,1.24],wet,"lake");}};
  const fort=birdMuseum(),waterTracks=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:12,key:"abiko",place:"我孫子市",
    name:"鳥の博物館と手賀沼の北岸",site:"我孫子市高野山・鳥の博物館から手賀沼親水広場へ",
    landmark:"三角のガラス入口と丸・四角の窓が並ぶ我孫子市鳥の博物館",
    description:"鳥の博物館の三角の入口から道を渡ると、親水広場の小さな池と手賀沼の遊歩道に出ます。ヨシの岸辺に水鳥が集まり、西には水の館が見えます。",
    sources:[
      ["我孫子市｜鳥の博物館の外観と展望テラス","https://www.city.abiko.chiba.jp/kurashi/shikatsu_jichikai/abikomikke/abkmikkeno-22.html"],
      ["我孫子市｜博物館の入口と手賀沼の散歩案内","https://www.city.abiko.chiba.jp/event/kanko/kankojoho/sanpo.files/abikosanpo.pdf"],
      ["我孫子市｜親水広場・水の館・博物館の配置図","https://www.city.abiko.chiba.jp/event/shisetsu/mizunoyakata/sinsuihirobasisestu.files/0520sisetu.pdf"],
      ["我孫子市｜手賀沼遊歩道と水辺の環境","https://www.city.abiko.chiba.jp/event/shizennonaka/kouenryokuchi/park/citypark/teganumayuuhodo.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const museumVolume=renderer.sculpt(fort.join(";"),1,1,{radius:44,height:76});
      const museumSprite=document.createElement("canvas");
      renderer.drawStack(museumSprite,museumVolume,heading);
      model("水の館",[box(0,-4,3,30,20,3,"ash"),box(0,-5,13,29,19,10,"iv"),
        box(0,-6,25,32,22,2,"steel"),box(0,-6,29,25,16,2,"moss"),
        oval(-12,-5,36,11,11,8,"iv"),oval(-12,-5,43,12,12,2,"moss"),
        box(13,16,12,7,1,9,"deep"),box(13,20,4,9,3,1,"ash"),
        box(-20,16,17,5,1,5,"sky"),box(1,16,17,5,1,5,"sky"),
        box(-22,-25,15,5,1,6,"sky"),box(-7,-25,15,5,1,6,"sky"),
        box(12,-25,15,5,1,6,"sky"),box(26,-25,15,4,1,6,"sky")]);
      model("山階鳥類研究所",[box(0,-3,2,26,16,2,"ash"),box(0,-4,12,24,14,10,"iv"),
        box(0,-4,24,27,17,2,"slate"),box(-14,11,13,7,1,6,"sky"),
        box(13,11,11,6,1,7,"deep"),box(-18,-19,14,4,1,5,"sky"),
        box(-5,-19,14,4,1,5,"sky"),box(8,-19,14,4,1,5,"sky"),
        box(21,-19,14,3,1,5,"sky"),box(0,-4,28,15,1,2,"steel")]);
      model("湖畔の観察小屋",[box(0,0,2,17,12,2,"ash"),box(0,0,13,16,11,11,"wood"),
        box(0,0,24,19,14,2,"slate"),box(0,0,27,11,8,2,"deep"),
        box(0,12,12,8,1,7,"deep"),box(-15,1,14,1,5,5,"sky"),
        box(15,-3,14,1,5,5,"sky"),box(0,-12,16,6,1,4,"sky")]);
      model("湖岸の柳",[rod(0,0,0,1,0,29,2.5,"wood"),rod(0,0,19,-18,3,35,1.3,"wood"),
        oval(-17,3,30,10,12,16,"moss"),oval(11,-1,32,9,12,17,"lime"),
        oval(0,-3,43,12,11,7,"moss")]);
      model("斜面林の欅",[rod(0,0,0,-2,1,37,3.2,"wood"),rod(-1,1,25,15,-6,43,1.6,"wood"),
        oval(15,-6,44,15,14,11,"moss"),oval(-14,3,38,16,15,12,"lime"),
        oval(1,1,50,19,16,8,"moss")]);
      model("湖岸の鳥見台",[box(0,0,2,19,9,2,"tea"),rod(-18,-8,0,-18,-8,17,1.5,"wood"),
        rod(18,-8,0,18,-8,17,1.5,"wood"),rod(-18,-8,16,18,-8,16,1,"wood"),
        box(0,4,8,12,2,2,"tan"),rod(8,4,10,11,4,14,1,"steel")]);
      model("モア像",[box(0,0,1,8,8,1,"ash"),rod(0,0,2,1,0,24,3,"steel"),
        oval(0,0,29,7,6,13,"tea"),rod(2,0,35,5,3,48,1.8,"tea"),
        oval(5,3,49,4,4,5,"tea"),rod(6,6,48,13,8,46,1.2,"gold"),
        rod(-4,2,16,-5,3,3,1.5,"steel"),rod(4,-2,16,5,-3,3,1.5,"steel")]);
      model("手賀沼のヨシ原",[rod(-24,-2,0,-24,-2,23,1.1,"moss"),rod(-16,5,0,-18,5,29,1,"lime"),
        rod(-10,-5,0,-9,-5,18,1.2,"moss"),rod(-3,5,0,-5,5,34,1,"lime"),
        rod(6,-4,0,7,-4,26,1.1,"moss"),rod(13,4,0,12,4,21,1.1,"lime"),
        rod(22,-3,0,24,-3,31,1,"moss"),oval(-18,5,30,2,2,5,"wood"),
        oval(-5,5,35,2,2,5,"wood"),oval(24,-3,32,2,2,5,"wood")]);
      model("遊歩道脇のガマ",[rod(-19,0,0,-18,1,26,1.2,"lime"),rod(-9,-5,0,-10,-5,21,1,"moss"),
        rod(1,4,0,2,4,33,1.2,"lime"),rod(11,-3,0,12,-3,25,1.1,"moss"),
        rod(21,5,0,19,5,28,1,"lime"),oval(-18,1,24,2,2,6,"tea"),
        oval(2,4,31,2,2,7,"tea"),oval(19,5,26,2,2,6,"tea")]);
      model("湖辺の細いヨシ",[rod(-22,3,0,-24,4,18,.9,"moss"),rod(-13,-4,0,-13,-4,29,.9,"lime"),
        rod(-2,5,0,0,6,24,.9,"moss"),rod(7,-3,0,5,-4,35,.9,"lime"),
        rod(18,3,0,19,4,22,.9,"moss"),rod(25,-5,0,23,-6,28,.9,"lime"),
        oval(-13,-4,30,1.5,1.5,4,"tea"),oval(5,-4,36,1.5,1.5,4,"tea")]);
      model("岸辺のアオサギ",[rod(-3,0,0,-3,0,20,1,"steel"),rod(3,0,0,3,0,20,1,"steel"),
        oval(0,0,27,7,5,11,"iv"),rod(3,0,34,3,0,45,1.5,"iv"),
        oval(3,0,46,4,3,4,"iv"),rod(5,2,45,13,3,43,1,"gold"),
        oval(-4,-1,28,3,3,7,"steel")]);
      model("水際のオオバン",[rod(-4,-2,0,-4,-2,9,.9,"gold"),rod(3,2,0,3,2,9,.9,"gold"),
        oval(0,0,13,10,7,7,"ink"),oval(9,0,17,4,4,5,"ink"),
        rod(11,3,17,17,3,16,1,"iv"),oval(-6,0,16,3,4,4,"deep")]);
      model("東岸のヨシ束",[rod(-29,4,0,-31,5,30,1.4,"moss"),rod(-23,-5,0,-20,-6,20,1.3,"lime"),
        rod(-14,6,0,-15,7,35,1.4,"moss"),rod(-5,-4,0,-6,-5,26,1.5,"lime"),
        rod(5,4,0,4,5,32,1.4,"moss"),rod(13,-5,0,15,-5,23,1.4,"lime"),
        rod(22,5,0,22,6,37,1.4,"moss"),rod(30,-3,0,29,-3,29,1.3,"lime"),
        oval(-15,7,36,2,2,6,"wood"),oval(22,6,38,2,2,6,"tea")]);
      model("湖畔のススキとガマ",[rod(-31,-2,0,-30,-2,26,1.3,"lime"),rod(-21,6,0,-19,7,40,1.1,"moss"),
        rod(-9,-6,0,-9,-6,34,1.4,"lime"),rod(1,4,0,1,4,25,1.5,"moss"),
        rod(12,-4,0,12,-4,39,1.1,"lime"),rod(24,5,0,25,5,31,1.3,"moss"),
        oval(-30,-2,27,2,2,6,"wood"),oval(1,4,26,2,2,6,"tea"),
        rod(-19,7,40,-26,9,44,.8,"iv"),rod(12,-4,39,17,-3,43,.8,"iv")]);
      model("低い水草の群落",[oval(-24,0,5,12,7,5,"moss"),oval(-5,-6,7,13,9,6,"lime"),
        oval(16,3,6,14,9,5,"moss"),rod(-14,4,0,-15,4,18,1.1,"lime"),
        rod(7,-4,0,8,-5,20,1.1,"moss"),rod(24,4,0,23,4,16,1.1,"lime")]);
      model("湖岸の腰掛け",[box(0,0,2,21,8,2,"ash"),box(0,0,13,19,5,2,"tea"),
        box(0,-6,20,19,1,7,"wood"),rod(-16,0,2,-16,0,12,1.5,"steel"),
        rod(16,0,2,16,0,12,1.5,"steel")]);
      model("北岸の椎",[rod(0,0,0,1,0,35,3.5,"wood"),rod(1,0,24,-20,-5,38,2,"wood"),
        oval(-18,-5,39,19,16,12,"moss"),oval(18,6,37,17,15,12,"lime"),
        oval(0,0,49,21,17,9,"moss")]);
      model("斜面の榎",[rod(0,0,0,-3,0,32,3,"wood"),rod(-3,0,21,14,8,36,1.8,"wood"),
        oval(-12,-6,38,16,14,10,"lime"),oval(14,8,36,16,13,9,"moss"),
        oval(3,0,46,17,14,8,"lime")]);
      model("親水広場の案内板",[rod(-12,0,0,-12,0,26,1.8,"wood"),rod(12,0,0,12,0,26,1.8,"wood"),
        box(0,0,26,17,2,9,"tan"),box(0,3,26,14,1,6,"iv"),
        box(-7,4,28,4,1,2,"sea"),box(5,4,25,5,1,2,"moss"),
        box(0,0,36,19,4,1,"slate")]);
      model("ミニ手賀沼の花菖蒲",[rod(-21,-5,0,-21,-5,19,1.2,"moss"),oval(-21,-5,20,4,4,3,"pink"),
        rod(-9,4,0,-9,4,24,1.2,"lime"),oval(-9,4,25,4,4,3,"iv"),
        rod(4,-4,0,4,-4,18,1.2,"moss"),oval(4,-4,19,4,4,3,"apr"),
        rod(18,5,0,18,5,26,1.2,"lime"),oval(18,5,27,4,4,3,"pink")]);
      model("水際の低いハンノキ",[rod(0,0,0,-1,0,25,2.5,"wood"),rod(-1,0,16,-16,-3,27,1.3,"wood"),
        oval(-14,-3,29,12,10,8,"moss"),oval(11,4,31,13,10,9,"lime"),
        oval(0,0,37,12,10,6,"moss")]);
      scene.place("山階鳥類研究所",138,-390,1.08,heading+86);
      scene.place("モア像",105,-283,1,heading+41);
      scene.place("水の館",563,315,1.17,heading-93);
      scene.place("湖畔の観察小屋",1021,295,1.04,heading-85);
      scene.place("湖岸の柳",800,316,1.25,heading+18);
      scene.place("斜面林の欅",853,-355,1.23,heading-32);
      scene.place("湖岸の鳥見台",1084,362,1.05,heading+90);
      scene.place("手賀沼のヨシ原",280,361,1.22,heading+11);
      scene.place("遊歩道脇のガマ",470,378,1.13,heading-19);
      scene.place("湖辺の細いヨシ",947,367,1.26,heading+34);
      scene.place("岸辺のアオサギ",698,381,1.05,heading-21);
      scene.place("水際のオオバン",1153,385,1.13,heading+9);
      scene.place("東岸のヨシ束",385,360,1.16,heading+37);
      scene.place("湖畔のススキとガマ",864,369,1.2,heading-13);
      scene.place("低い水草の群落",1215,346,1.26,heading+19);
      scene.place("湖岸の腰掛け",878,270,1.04,heading+90);
      scene.place("北岸の椎",590,-388,1.27,heading+14);
      scene.place("斜面の榎",1113,-363,1.18,heading-31);
      scene.place("親水広場の案内板",474,276,1.05,heading-89);
      scene.place("ミニ手賀沼の花菖蒲",629,337,1.12,heading+18);
      scene.place("水際の低いハンノキ",979,360,1.09,heading-26);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):museumSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,museumVolume,heading,{removeBottom:Math.floor(museumVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-museumVolume.frameHalf*size),Math.round(y-museumVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!waterTracks.has(view)){
            const step=3.5*view.scale,tracks=[];
            // 湖面の幅を画角ごとに測り、水際から離れた二本の航路を選ぶ。
            for(const fraction of [.78,.91]){
              const row=Math.floor(view.height*fraction/step),top=Math.round(row*step);
              const bottom=Math.min(view.height,Math.round((row+1)*step))-1;
              const y=(top+bottom)>>1;
              let start=-1,best=[0,0];
              for(let col=0;col*step<view.width;col++){
                const left=Math.round(col*step),right=Math.min(view.width,Math.round((col+1)*step))-1;
                const clear=right>=left&&bottom>=top&&mask[y*view.width+((left+right)>>1)]&&
                  mask[top*view.width+left]&&mask[top*view.width+right]&&
                  mask[bottom*view.width+left]&&mask[bottom*view.width+right];
                if(clear&&start<0)start=col;
                if((!clear||right===view.width-1)&&start>=0){
                  const end=clear?col:col-1;
                  if(end-start>best[1]-best[0])best=[start,end];
                  start=-1;
                }
              }
              if(best[1]-best[0]>40)tracks.push({row,left:best[0]+13,right:best[1]-13});
            }
            // ミニ手賀沼の中心を投影し、実際に見えている池の水マスへ合わせる。
            const yaw=heading*Math.PI/180,u=725,v=322;
            const px=view.width/2+(-(u-500)*Math.sin(yaw)-v*Math.cos(yaw))*view.scale;
            const py=view.middle+((u-500)*Math.cos(yaw)-v*Math.sin(yaw))*view.scale*art.camera.pitch+7*view.scale;
            const centerCol=Math.floor(px/step),centerRow=Math.floor(py/step);
            let pond=null,nearest=Infinity;
            for(let dr=-6;dr<=6;dr++)for(let dc=-9;dc<=9;dc++){
              const col=centerCol+dc,row=centerRow+dr;
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(x<0||x>=view.width||y<0||y>=view.height||!mask[y*view.width+x])continue;
              const distance=dc*dc+dr*dr;
              if(distance<nearest){nearest=distance;pond={col,row};}
            }
            waterTracks.set(view,{step,tracks,pond});
          }
          const {step,tracks,pond}=waterTracks.get(view);
          const cell=(col,row)=>{
            const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
            const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
            if(x>=0&&x<view.width&&y>=0&&y<view.height)dot(ctx,x,y);
          };
          ctx.save();
          tracks.forEach((track,index)=>{
            const span=track.right-track.left,speed=index?7.1:10.3;
            const travel=((t*speed+span*(index?.64:.14))%(2*span)+2*span)%(2*span);
            const direction=travel<span?1:-1;
            const col=Math.round(track.left+(direction===1?travel:2*span-travel));
            const row=track.row+(index?0:Math.round(Math.sin(t*4)*.5));
            // 扇状の引き波は鳥の後ろへ開き、波頭を一マスずつずらす。
            ctx.fillStyle="#aad6cf";ctx.globalAlpha=.63;
            for(let j=2;j<=12;j++){
              const back=col-direction*(j+2),spread=Math.floor(j*.47);
              cell(back,row-spread);cell(back,row+spread);
              if(j%3===0)cell(back-direction,row+spread+1);
            }
            ctx.fillStyle=index?"#685c4b":"#263d42";ctx.globalAlpha=1;
            for(const dx of [-2,-1,0,1])for(const dy of [-1,0,1]){
              if(Math.abs(dx)===2&&dy!==0)continue;
              cell(col+direction*dx,row+dy);
            }
            cell(col+direction*2,row-1);cell(col+direction*2,row-2);
            ctx.fillStyle=index?"#d2c9a9":"#ecf1e6";
            cell(col+direction*3,row-1);
            if(!index)cell(col+direction*2,row-2);
          });
          if(pond){
            ctx.fillStyle="#c5ddd1";
            for(let ring=0;ring<2;ring++){
              const phase=(t*1.65+ring*2.4)%5.2,radius=1.2+phase;
              ctx.globalAlpha=(ring?.19:.27)*(1-phase/8);
              for(let dy=-7;dy<=7;dy++)for(let dx=-11;dx<=11;dx++){
                const distance=Math.hypot(dx/1.45,dy);
                if(Math.abs(distance-radius)<.43&&Math.cos(Math.atan2(dy,dx)*5+ring*2)>-.58)
                  cell(pond.col+dx,pond.row+dy);
              }
            }
          }
          ctx.restore();
        }};
    }},34*fortScale));
})();
