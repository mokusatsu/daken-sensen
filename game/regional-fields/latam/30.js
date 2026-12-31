"use strict";

(() => {
  const {box,rod,taper,oval}=fieldShapes;
  const {noise,hash,clamp}=createFieldTerrainGrid();
  const fortScale=1.62;
  const light=["#b72b28","#e74523","#ff7820","#ffb32b","#ffe27b"];
  const colors={
    basalt:"#46404c", lavaBed:"#695456", slag:"#895347", lapilli:"#745e58",
    pumice:"#c39273", tuff:"#9e6d57", crack:"#352e3c", clinker:"#4e3440",
    crust:"#7b373c", cinder:"#b4533d", vermilion:light[0], flame:light[1],
    orange:light[2], amber:light[3], gold:light[4], ochre:"#c49257",
    gravel:"#af8267", dust:"#d5a67c", turf:"#8d864a", scrub:"#626e43",
    seed:"#bea65e", ash:"#bda491", step:"#d9c6ad", blocks:"#a59894",
    bitumen:"#726e75", stripe:"#f2e3b2", paint:"#f0af39", kerb:"#ccc2ae",
    coping:"#ead4b6", stone:"#827371", loam:"#99644b", scree:"#ab7966",
  };
  const swatches=[.73,.83,.92,1,1.075,1.15,1.25];
  const unit=x=>clamp(x,0,1);
  const sq=x=>x*x;
  const smooth=x=>{const a=unit(x);return a*a*(3-2*a);};

  // 広場から見下ろす主火口、崩れた岩棚、その下の小火口。
  const poolU=295,poolV=507,poolZ=-112;
  function pit(u,v,r,n,grit,fleck){
    const x=u-poolU,y=v-poolV;
    const inner=Math.sqrt(sq((x-.14*y)/214)+sq((y-18)/162))+.1*(grit-.5)+.08*(n-.5);
    const pool=Math.sqrt(sq((x-.24*y)/108)+sq(y/69))+.24*(grit-.5)+.14*(n-.5)+.038*Math.sin(x/15);
    if(pool<1){
      const k=.52*noise(x/18,y/15)+.4*noise((x+y)/38,y/12)+.14*fleck-.31*pool**4;
      const material=k<.23?"vermilion":k<.44?"flame":k<.6?"orange":k<.74?"amber":"gold";
      return {z:poolZ,material,shade:3};
    }
    // 北壁では硬い溶岩層が段をつくり、その下に崖錐が広がる。
    const cut=1-r;
    const bench=12*unit(cut*30)+29*smooth((cut-.037)*19)+16*smooth((cut-.12)*29);
    const fan=unit((cut-.12)*5)*(17*unit((cut-.15)*4)+12*(n-.5)+7*(grit-.5));
    const broken=6*(grit-.5)+3*(fleck-.5);
    let z=-bench-fan+broken*unit(cut*18);
    let material=cut<.037?"lapilli":cut<.12?"slag":n+.42*grit>.99?"pumice":grit<.43?"basalt":"lavaBed";
    if(cut>.14&&cut<.36&&noise(u/37,(v-.35*u)/85)>.49)material=fleck>.6?"scree":"tuff";
    if(inner<1.09){
      const f=1.09-inner;
      const floor=-72-14*smooth(f*9)-17*smooth((f-.18)*12)-6*smooth((f-.36)*9)+broken;
      z+=smooth(f*6)*(floor-z);
      material=f<.11?"basalt":f<.27?"crack":inner>.65?"clinker":"crust";
      if(pool<1.35&&grit>.32)material=pool+fleck*.14<1.18?"cinder":"crust";
    }
    return {z:Math.max(poolZ,z),material,shade:2+Math.floor(grit*1.9+fleck)};
  }

  // 西側の高い踊り場と、広場と同じ高さの張り出しを結ぶ周壁。
  const lip=[[-139,453],[-51,370],[38,313],[110,278],[124,275],[133,290],
    [166,289],[205,275],[211,255],[263,245],[345,243],[407,248],[415,266],
    [449,274],[476,273],[491,258],[556,280],[628,312],[695,366],[748,423],[782,493]];
  const trail=[[692,49],[765,98],[860,125],[939,193],[1007,224],[1103,228],
    [1175,198],[1225,138],[1277,129],[1328,165],[1402,242],[1529,256],[1700,384]];
  const paths=indexTerrainFeatures([
    {kind:"ascent",shape:"line",points:trail,width:142,edge:142},
    {kind:"stairs",shape:"line",points:[[25,0],[167,1],[231,22],[286,59],[326,128],[364,204]],width:48,edge:48},
    {kind:"spur",shape:"line",points:[[186,9],[155,106],[164,234]],width:23,edge:23},
    {kind:"wall",shape:"line",points:lip,width:64,edge:64},
  ]);
  const firstBay=498,bayWidth=60,parkingV=-262,bayCount=3;
  const bay=i=>firstBay+(i+.5)*bayWidth;
  function sample(u,v){
    const n=noise(u/81,v/69),grit=noise(u/21,v/17),fleck=hash(Math.round(u/3.5),Math.round(v/3.5));
    const rim=Math.sqrt(sq((u-299)/519)+sq((v-695)/393))+.049*(n-.5)+.03*(grit-.5)+.011*Math.sin((u+v)/24);
    if(rim<1)return pit(u,v,rim,n,grit,fleck);
    const seam=noise((u-.58*v)/47,(v+.29*u)/127);
    const fissure=Math.abs(seam-.43);
    const rough=grit*.58+fleck*.23+n*.38;
    let z=0,shade=2+Math.floor(grit*1.5+fleck);
    let material=n<.35?"scree":rough<.51?"loam":rough>.84?"dust":"gravel";
    // 西の裸岩、東の鞍部、北斜面の古い溶岩流。尾根の間だけに細い植生帯が残る。
    const west=unit((-u-2+.11*Math.abs(v))/186);
    const saddle=Math.max(unit((u-963)/336),unit((v-242)/346)*smooth((u-806)/156));
    const north=unit((-v-202)/190);
    const fall=Math.min(49,Math.max(0,-v-336)*.091);
    const relief=Math.max(west,saddle,north);
    const ledge=18*n+15*grit+14*seam+17*smooth((seam-.49)*11);
    const crown=46+28*Math.sin(.015*u-.008*v)+27*Math.cos(.011*v+.004*u);
    const flow=Math.min(1,relief*3.4);
    if(relief>0){
      z=Math.max(west*(29+ledge),saddle*(crown+ledge),north*(ledge+11))-fall;
      if(rough+relief*.36>.66||seam<.33)material=grit<.27?"slag":seam<.54?"lavaBed":"lapilli";
      if(fissure<.051&&n<.64){z-=5*flow;material=grit>.38?"basalt":"crack";}
      const soil=n+.24*grit+.1*fleck-.29*seam;
      if(soil>.51&&Math.max(saddle*2,north)>.09)material=soil<.63?"seed":soil<.8?"turf":"scrub";
      if(soil>.77&&fleck>.93)material="seed";
      if(west>.08&&n+grit*.46>.89)material=seam>.4?"tuff":"pumice";
    }else if((u<340&&v< -75)||(u<130&&v>65)||(v>132&&u>757)){
      if(rough>.64)material=seam>.59?"turf":"ochre";
      if(fissure<.08&&rough<.55)material="lapilli";
    }
    // 公園道路は北斜面を曲がりながら下る。縁の白線は曲線の法線に沿って測る。
    const run=Math.max(0,-v-302),bend=run/126;
    const axis=409+123*(1-Math.cos(bend))+.09*run;
    const shoulder=Math.abs(u-axis)/Math.sqrt(1+sq(.09+123/126*Math.sin(bend)));
    if(v< -96&&shoulder<98){
      z=(z+fall)*smooth((shoulder-68)/30)-fall;
      if(shoulder<74){
        material=shoulder>64?"ash":shoulder>58?"stripe":shoulder<3&&v< -232?"paint":"bitumen";
        shade=3+(fleck>.91?1:0);
      }else material=rough<.35?"lavaBed":"gravel";
    }
    // 平場で車道を旋回部につなぎ、石畳を二つの見晴らし場まで延ばす。
    const plaza=Math.hypot((u-565-.24*v)/330,(v+17)/216);
    if(plaza<1.05){
      z=0;
      material=plaza>1.02?"kerb":plaza>.835?"blocks":"bitumen";
      shade=3+(fleck>.95?1:0)-(material==="blocks"&&Math.floor((u+.24*v)/11)%4===0?1:0);
    }
    if(u>337&&u<700&&v< -82&&v> -225){
      z=0;
      material=(u<346||u>689)&&plaza>.835?"blocks":"bitumen";shade=3;
    }
    const bank=Math.max(firstBay-9-u,u-firstBay-bayCount*bayWidth-9,parkingV-60-v,v+155);
    if(bank<28)z*=smooth(bank/28);
    if(bank<=0){
      z=0;
      const slot=(u-firstBay)/bayWidth;
      material=slot<0||slot>bayCount||v<parkingV-50?"kerb":
        v<parkingV+47&&(Math.abs(slot-Math.round(slot))<.04||v<parkingV-45)?"stripe":"bitumen";
      shade=3;
    }
    const crossing=u+.2*v;
    if(Math.abs(crossing-473)<32&&v> -211&&v<166&&Math.floor((v+220)/14)%2===0)material="stripe";
    if(Math.abs(crossing-473)<38&&v>165&&v<249)material="blocks";
    if(material==="bitumen"&&grit<.58&&n<.26)shade=2;
    for(const feature of paths(u,v)){
      const w=feature.weight(u,v);
      if(w<=0)continue;
      if(feature.kind==="wall"){
        z=0;
        material=w<.1?"kerb":"blocks";
        shade=(Math.floor((u+v*.38)/18)%2===0?3:4)-(fleck<.2?1:0);
        if(u>=121&&u<=212&&v>215){
          const rise=Math.min(4,Math.floor((v-215)/10));
          z=rise*3.5;
          material=rise<4?"step":"ash";
        }
        if(w>.924){z+=14;material="coping";shade=3;}
      }else if(feature.kind==="ascent"){
        // 道の縦断勾配を一定に保ち、その両側で古い溶岩の起伏にすりつける。
        const distance=(1-w)*feature.width;
        const grade=clamp((u-975)*.159,0,98);
        z+=(grade-z)*smooth((feature.width-distance)/110);
        if(distance>28||plaza<1.05)continue;
        material=distance>22?rough>.56?"lapilli":"gravel":grit>.32?"dust":"ash";
        shade=distance>22?2:3;
      }else{
        material=w<.095?"kerb":w<.18?"loam":grit>.55?"step":"ash";
        if(Math.floor((u-.08*v)/3.5)%8===0&&v<65)shade=2;
        else shade=3+(fleck>.87?1:0);
      }
    }
    return {z,material,shade};
  }

  const terrain={sample,colors,walkableMaterials:["loam","gravel","scree","dust","ash","step","blocks","bitumen","stripe","kerb","ochre","turf","lapilli"],
    build(renderer,camera){
      const grid=createFieldTerrainGrid(330,3.5);
      const {half,width,cell,area}=grid,origin=34;
      const tops=new Uint8Array(area),altitude=new Uint8Array(area),side=new Uint8Array(area);
      const names=[],start={},flowColors=new Set();
      for(const [name,hex] of Object.entries(colors)){
        const rgb=parseInt(hex.slice(1),16);
        const ramp=swatches.map(l=>[rgb>>16,rgb>>8&255,rgb&255].reduce((n,c)=>(n<<8)|Math.min(255,Math.round(l*c)),0));
        const base=start[name]=grid.ramp(...ramp);
        for(let t=0;t<ramp.length;t++)names[base+t]=name;
        if(light.includes(hex))flowColors.add(rgb);
      }
      let highest=origin;
      for(let i=0;i<area;i++){
        const row=Math.floor(i/width),col=i%width;
        const {z,material,shade}=sample(500+(row-half)*cell,(half-col)*cell);
        const layer=origin+Math.round(z/cell);
        altitude[i]=layer;
        highest=Math.max(highest,layer);
        tops[i]=start[material]+shade;
        side[i]=material==="coping"?start.stone:material==="step"||material==="ash"?start.blocks:start[material];
      }
      let plan;
      const face={...renderer,drawStack(canvas,model,heading,options){
        plan={half:model.frameHalf,top:model.floor-origin};
        return renderer.drawStack(canvas,model,heading,{...options,surface:true});
      }};
      const ground=bakeFieldTerrain(face,camera,grid,origin,altitude,tops,highest,(row,col,i,k)=>{
        if(k>=origin||altitude[i]===origin)return side[i]+(k%4===0?1:2);
        // 岩壁を切る層理は崖の凹凸をまたぐ。火孔の照り返しは最下層に限る。
        const d=origin-k,tone=(row*3+col+d)%5===0?1:2;
        if(d>26)return (d>=30?start.crust:start.clinker)+tone;
        const layer=(k+Math.floor((row+col)/49)+Math.floor(row/31))%9;
        return (layer<2?start.basalt:layer===3?start.scree:layer<6?start.slag:start.lavaBed)+tone;
      });
      ground.materialAt=(u,v)=>names[tops[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
      ground.flowColors=flowColors;
      ground.plan=plan;
      return ground;
    }};

  function mirador(){
    const p=[
      // 岩を切り開いた上段と、十字架を支えるコンクリートの台座。
      taper(1,-12,0,14,29,24,.79,"stoneShade"),
      taper(-19,-3,0,10,14,10,.8,"umber"),taper(-23,-14,0,13,12,10,.91,"stoneShade"),
      box(-23,-12,13,8,8,1,"sandstoneGray",1),box(-27,-8,7,2,2,4,"charcoal"),
      taper(21,-12,0,14,12,8,.88,"slate"),box(17,3,5,7,10,5,"charcoal",3),
      box(-18,9,4,6,7,4,"stoneShade",2),box(-19,12,7,5,3,1,"sandstoneGray"),
      box(0,-12,13,23,15,2,"sandstoneGray",2),box(0,-12,15,23,15,1,"ash",1),
      box(0,-16,17,12,8,2,"stoneShade",1),box(0,-16,19,11,7,1,"sandstoneGray"),
      box(0,-16,21,7,5,2,"ash"),box(0,-16,24,6,4,1,"bronze"),
      box(-1,-10,21,4,1,1,"bronze"),
      box(0,-16,39,3,2.5,16,"charcoal"),box(-3,-16,39,.45,1.5,15,"bronze"),
      rod(-15,-24,46,15,-8,46,2.65,"charcoal"),
      rod(-15,-24,48,15,-8,48,1,"bronze"),
      box(0,-16,55,3,2,1,"bronze"),box(0,-13,46,2,1,2,"charcoal"),
    ];
    // 踊り場の切れ目に下り段を合わせ、最下段の先で広場の敷石に接続する。
    for(let i=0;i<10;i++){
      const y=29-i*3,h=1+i*1.6;
      p.push(box(0,y,h/2,9,1.63,h/2,"sandstoneGray"),box(0,y+.24,h,9,1.57,.45,"iv"));
      for(const x of [-11,11])p.push(box(x,y,(h+3)/2,2,1.72,(h+3)/2,"sandstoneGray"));
    }
    for(const s of [-1,1]){
      p.push(rod(11*s,30,5,11*s,1,20,1.6,"ash"),
        box(11*s,29,2,2.5,2,2,"stoneShade"),box(11*s,29,5,2.6,2,1,"ash"),
        box(16*s,1,17,5,2,2,"sandstoneGray"),box(16*s,1,20,5,2,1,"iv"),
        box(21*s,-10,17,2,12,2,"sandstoneGray"),box(21*s,-10,20,2,12,1,"ash"),
        box(18*s,-23,17,4,3,2,"stoneShade"),box(18*s,-23,20,4,3,1,"ash"));
    }
    p.push(box(0,-25,17,16,2,2,"sandstoneGray"),box(0,-25,20,16,2,1,"ash"),
      box(0,29.5,1,6,2,1,"void"));
    return p;
  }
  const fort=mirador();

  function plaza(scene,model,heading){
    const van=[box(0,0,6,12,30,3,"charcoal"),box(0,0,11,13,31,5,"iv",2),
      box(0,0,12,13.3,31,1,"sea"),box(0,-1,20,12.5,29,6,"iv",2),
      box(0,28,20,11,.9,4.6,"deepTeal"),box(0,28,22,10,1,1,"sky"),
      box(0,-29,20,10,1,3,"patina"),box(0,-1,26,12,29,1.5,"iv",1),
      box(1,-5,28,7,8,1,"steel",1),box(0,31,10,7,.8,2,"bronze"),
      box(0,31,6,13,1,1,"steel"),box(0,-31,7,13,1,1,"bronze")];
    const pickup=[box(0,-1,5,12,25,2,"charcoal"),box(0,-1,9,13,26,4,"redTile",2),
      box(0,17,13,12,8,1,"red"),box(0,25,9,8,1,2,"bronze"),box(0,26,6,13,1,1,"steel"),
      box(0,2,17,11,10,5,"deepTeal",1),box(0,10,19,10,2,1,"steel"),
      box(0,2,22,12,11,1,"red",1),box(0,-18,13,11,8,1,"charcoal"),
      box(0,-26,13,13,1,2,"redTile"),box(0,-26,9,4,1,1,"ash"),box(0,-27,6,13,1,1,"steel")];
    for(const s of [-1,1]){
      for(const y of [-20,20]){
        van.push(oval(12*s,y,5,2.2,5,5,"charcoal"),oval(14*s,y,5,1,2.5,2.5,"steel"));
        const axle=y<0?-17:17;
        pickup.push(oval(12*s,axle,5,2.6,5,5,"charcoal"),oval(14*s,axle,5,1,2,2,"sandstoneGray"));
      }
      for(const y of [-22,-10,2,14,24])van.push(box(s*12.5,y,20,.8,y===24?3:4.7,3.8,"deepTeal"),
        box(s*12.5,y-1,22,1,y===24?2:3.7,1,"steel"));
      van.push(box(s*10,31,10,2,1,1.5,"gold"),box(s*10,-31,10,1,1,3,"red"),
        box(s*14,26,18,2,1,1.6,"charcoal"),box(s*13,-5,12,1,23,1,"sea"));
      pickup.push(box(s*11,25,10,2,1,1,"iv"),box(s*12,-18,14,1,9,1,"red"),
        box(s*11,1,17,1,1,4,"redTile"),box(s*11,-8,17,1,1,4,"redTile"),
        box(s*14,9,16,2,1,1,"bronze"),box(s*10,-26,10,1,1,2,"sun"));
    }
    model("展望広場のツアーバス",van);
    model("荷台付きの四輪駆動車",pickup);
    scene.place("展望広場のツアーバス",bay(0),parkingV,1.22,heading+90);
    scene.place("荷台付きの四輪駆動車",bay(1),parkingV,1.28,heading+90);
    model("ボバディーヤの道標",[
      box(-9,0,10,2,2,10,"umber"),box(9,0,10,2,2,10,"umber"),
      box(0,0,21,18,2,8,"wood",1),box(0,2,21,16,1,6,"deepTeal"),
      rod(-11,3,21,8,3,21,1.2,"iv"),rod(-11,3,21,-7,3,24,1.2,"iv"),
      rod(-11,3,21,-7,3,18,1.2,"iv"),box(9,3,22,1,1,4,"iv"),box(9,3,23,3,1,1,"iv")]);
    scene.place("ボバディーヤの道標",261,-231,1.11,heading+44);
    model("火山の断面案内板",[
      box(-15,0,2,4,4,2,"stoneShade"),box(15,0,2,4,4,2,"stoneShade"),
      rod(-15,0,0,-15,0,23,2,"bronze"),rod(15,0,0,15,0,23,2,"bronze"),
      box(0,0,21,22,2,11,"umber"),box(0,2,21,20,1,9,"iv"),
      box(0,3,27,19,1,2,"patina"),rod(-16,3,16,-8,3,22,1.7,"wood"),
      rod(-8,3,22,-2,3,16,1.7,"redTile"),box(9,3,22,6,1,1,"sky"),
      box(8,3,18,5,1,1,"tan"),box(0,0,33,23,4,1,"bronze")]);
    scene.place("火山の断面案内板",680,311,1.15,heading+Math.atan2(54,67)*180/Math.PI);
    model("火口縁の注意標",[
      box(0,0,1,5,4,1,"stoneShade"),box(0,0,9,1.7,1.7,9,"bronze"),
      box(0,0,18,9,1,5,"sun"),box(0,1,19,1,1,2,"charcoal"),box(0,1,15,1,1,.8,"charcoal")]);
    scene.place("火口縁の注意標",63,279,.96,heading-114);
  }

  function slopes(scene,model,heading){
    function place(name,u,v,size,turn,parts){
      model(name,parts);
      scene.place(name,u,v,size,heading+turn);
    }
    // ニンディリ側。溶岩の縁は板状に割れ、下の赤い層を露出している。
    place("溶岩の割れ目",-129.5,82,1.36,-32,[
      taper(-8,3,0,11,23,16,.75,"umber"),box(-12,2,12,13,10,4,"stoneShade",2),
      box(-14,1,16,11,8,1,"sandstoneGray",1),box(10,-6,7,8,13,7,"charcoal",2),
      box(12,-7,13,6,12,2,"stoneShade"),taper(21,5,0,8,11,6,.8,"wood"),
      box(-20,11,5,12,5,3,"charcoal",2)]);
    place("酸化した岩角",-69.5,257.5,1.27,73,[
      taper(-7,-3,-3,17,17,6,.9,"redTile"),taper(-10,-8,12,10,7,4,.86,"umber"),
      taper(7,4,0,9,17,8,.58,"stoneShade"),box(4,2,8,8,4,2,"wood",1),
      taper(21,3,0,7,8,5,1,"umber"),oval(-25,6,2,6,5,4,"charcoal")]);
    place("古い流れの末端",-61.5,26.5,1.19,15,[
      box(-5,-3,5,21,11,5,"stoneShade",3),box(-1,0,10,20,8,2,"umber",1),
      box(6,-1,13,15,7,2,"stoneShade",1),box(17,6,3,12,7,3,"bronze",2),
      taper(-23,7,-1,9,10,5,.6,"sandstoneGray")]);
    place("岩陰のススキ状の草",-20,164,1.03,-15,[
      oval(-9,-4,4,14,8,6,"umber"),oval(11,6,3,9,8,4,"stoneShade"),
      rod(0,0,0,-14,-4,12,2,"moss"),rod(0,0,0,-5,-3,17,2,"gold"),
      rod(0,0,3,2,3,13,2,"moss"),rod(0,0,0,11,-2,10,1.8,"lime"),
      rod(-1,0,2,-9,0,21,1.3,"tan"),oval(-10,0,22,2,1,4,"gold")]);
    place("風化した火山弾",12,230,1.17,54,[
      taper(-4,1,-2,12,13,7,.8,"charcoal"),taper(0,2,7,7,7,4,.88,"stoneShade"),
      oval(14,2,2,7,6,5,"umber"),oval(-18,-5,2,6,5,4,"sandstoneGray")]);
    place("十字架北側の岩棚",23,-169,1.45,15,[
      taper(-7,0,0,14,24,16,.57,"stoneShade"),taper(-8,-1,12,4,16,14,.65,"sandstoneGray"),
      box(16,-2,6,10,8,6,"umber",2),box(10,6,3,15,5,3,"stoneShade",1),
      box(-20,6,2,12,4,2,"charcoal",1)]);

    // 北の斜面。古い割れ目の土に、ピニュエラの株、サクアンホチェやナンセの木が根付く。
    place("裂け目のピニュエラ",159,-239,1.09,20,[
      oval(6,-4,3,17,8,6,"stoneShade"),rod(0,0,0,-19,3,12,2.6,"patina"),
      rod(0,2,0,-9,8,17,2.7,"moss"),rod(1,0,0,13,4,13,2.4,"lime"),
      rod(0,0,0,-2,-1,21,3,"moss"),rod(-3,0,0,-18,-9,16,2,"lime"),
      rod(0,-1,0,8,-7,17,2,"moss"),oval(0,0,17,3,3,6,"redTile")]);
    place("岩間の低い枝",225,-285,.96,43,[
      rod(-9,1,0,-9,1,10,3,"umber"),rod(-9,1,5,12,-4,18,2,"wood"),
      oval(-13,1,12,15,10,8,"moss"),oval(10,-3,18,13,9,7,"patina"),
      oval(15,0,20,10,8,6,"moss"),oval(1,4,11,10,8,5,"lime")]);
    place("古い火山灰の小崖",272,-308,1.41,61,[
      taper(-17,6,0,8,15,11,.7,"umber"),box(-14,5,9,11,8,2,"wood",1),
      taper(8,-2,-4,20,22,14,.66,"stoneShade"),box(12,-4,16,10,8,3,"sandstoneGray",2),
      box(18,6,9,13,4,5,"bronze",2),oval(8,11,4,12,6,5,"charcoal")]);
    place("道標のそばの草むら",301,-236,1.2,-34,[
      oval(-6,2,6,12,11,8,"moss"),oval(7,-2,5,10,10,7,"patina"),
      oval(2,-2,10,9,6,4,"lime"),rod(-20,5,0,-29,5,11,2,"gold"),
      rod(-20,5,1,-20,4,14,2,"moss"),rod(-20,5,0,-14,5,9,2,"lime"),
      oval(18,1,3,8,6,4,"umber")]);
    place("谷へ向いた枝",331,-411,1.2,81,[
      rod(3,0,-2,1,-2,12,3,"umber"),rod(2,0,6,-17,-8,15,2,"wood"),
      rod(1,0,9,14,4,17,2,"charcoal"),oval(-17,-8,16,11,10,6,"patina"),
      oval(1,-2,20,15,11,8,"moss"),oval(16,4,18,12,7,7,"moss"),
      oval(17,4,23,10,7,4,"lime")]);
    place("白い花のサクアンホチェ",618,-398,1.28,23,[
      rod(0,1,-3,-4,0,18,3.2,"sandstoneGray"),rod(-4,0,14,-17,-3,23,2.4,"umber"),
      rod(-17,-3,22,-21,-5,34,1.7,"wood"),rod(-16,-3,22,-25,4,29,1.6,"wood"),
      rod(-2,-1,14,9,-6,26,2.2,"umber"),rod(8,-6,26,7,-5,38,2,"wood"),
      rod(9,-6,26,23,1,29,2,"wood"),rod(23,1,27,23,1,33,1.8,"wood"),
      rod(-1,0,10,4,12,28,2.2,"wood"),rod(3,11,26,12,12,31,1.8,"umber"),
      oval(-21,-1,32,12,8,5,"moss"),oval(10,-6,38,12,8,5,"moss"),
      oval(22,1,33,10,8,4,"patina"),oval(11,12,31,11,6,5,"moss"),
      oval(-23,4,36,4,3,2,"iv"),oval(3,-8,41,4,3,2,"iv"),oval(13,-2,42,3,2,2,"iv"),
      oval(23,5,36,3,3,2,"iv"),oval(13,15,34,4,3,2,"iv"),oval(-16,-3,35,3,3,2,"gold")]);
    place("路肩のねじれた流れ",607,-367,1,36,[
      taper(-8,-3,-3,12,17,9,.6,"charcoal"),oval(11,0,4,14,10,8,"stoneShade"),
      oval(26,5,2,7,4,5,"sandstoneGray"),rod(0,7,0,-5,8,12,2,"lime"),
      rod(0,7,0,8,10,10,2,"moss")]);
    place("黄実のナンセ",748,-466,1.38,16,[
      rod(0,0,-1,-1,-2,18,3.5,"umber"),rod(0,0,8,11,5,19,2,"wood"),
      oval(14,5,21,16,11,10,"patina"),oval(-13,2,23,17,13,11,"moss"),
      oval(6,-9,25,16,13,12,"moss"),oval(-4,0,32,14,12,9,"lime"),
      oval(-17,5,29,3,3,3,"gold"),oval(9,7,25,3,3,2,"gold"),oval(15,-2,31,3,3,3,"gold")]);
    place("草に埋もれた岩脈",705,-367.5,1.32,89,[
      box(1,2,5,23,9,5,"stoneShade",3),box(2,0,10,19,6,2,"sandstoneGray",1),
      box(-20,3,8,9,6,7,"umber",2),oval(16,7,6,15,9,7,"moss"),
      oval(5,10,4,10,6,5,"lime"),oval(-12,-9,4,15,7,5,"patina")]);
    place("熔岩棚の灌木",804,-430,1.23,13,[
      rod(3,-1,0,3,0,14,2,"wood"),rod(3,-1,6,-12,6,14,2,"wood"),
      oval(4,-5,15,16,11,10,"moss"),oval(-11,5,15,13,9,7,"lime"),
      oval(20,0,12,10,9,8,"moss"),rod(14,10,0,20,11,11,2,"gold")]);
    place("道の上の黒い岩塊",913,-398,1.46,-44,[
      taper(-9,3,-3,17,19,11,.9,"charcoal"),taper(7,-2,-2,23,19,9,.87,"stoneShade"),
      taper(8,-1,19,5,10,7,.86,"sandstoneGray"),taper(19,-7,1,11,12,6,.75,"umber"),
      box(-6,12,5,15,4,5,"bronze",2)]);
    place("駐車場裏の草株",743,-354.5,1.04,78,[
      oval(-10,1,4,17,7,6,"patina"),oval(8,0,5,12,9,7,"moss"),oval(13,3,9,8,5,4,"lime"),
      rod(-17,2,2,-20,2,13,2,"gold"),rod(-7,0,1,-5,3,17,1.8,"lime")]);
    place("車道東側の灌木林",976,-334,1.55,6,[
      rod(-10,0,-1,-11,-3,16,3,"wood"),rod(8,-3,0,13,-4,24,3.5,"umber"),
      oval(-16,0,16,15,12,11,"patina"),oval(-8,-9,23,12,11,10,"moss"),
      oval(10,-2,23,17,15,14,"moss"),oval(15,-6,32,12,10,9,"lime"),
      oval(17,12,14,14,8,8,"patina"),oval(7,12,18,9,7,6,"moss")]);
    place("風に傾く低木",934,-249,1.18,-12,[
      rod(-1,0,-1,-10,-1,15,3,"umber"),rod(-8,-1,10,7,-3,17,2,"wood"),
      oval(-17,-1,18,14,10,8,"moss"),oval(8,-4,19,13,11,8,"patina"),
      oval(-7,-5,25,12,9,7,"lime"),oval(-10,5,17,11,7,5,"moss")]);
    place("路肩の角礫",880,-274.5,1.14,41,[
      taper(-5,-5,0,13,16,9,.9,"umber"),box(12,2,6,9,7,6,"stoneShade",2),
      taper(-18,7,-2,9,10,5,.7,"sandstoneGray"),oval(24,-1,2,6,5,4,"charcoal")]);

    // サン・フェルナンドへ登る道。裾は小さな株、岩の上では枝を横へ広げる。
    place("鞍部の枯れ茎",864,298,1.29,-32,[
      taper(-9,-3,-1,9,14,9,.76,"umber"),oval(11,-1,5,13,8,7,"patina"),
      rod(10,1,0,-1,-5,15,2.1,"moss"),rod(10,2,2,5,3,20,2,"lime"),
      rod(10,0,0,14,5,25,1.4,"gold"),rod(11,2,2,23,0,13,2.2,"moss"),
      oval(14,5,26,2,2,4,"tan")]);
    place("火口の裾の崩れ岩",844.5,376.5,1.52,32,[
      taper(-4,4,-4,18,19,10,.75,"stoneShade"),taper(-8,4,12,6,11,9,.74,"umber"),
      taper(13,-7,-2,15,16,8,.88,"redTile"),box(11,-2,12,7,6,1,"wood"),
      box(19,9,4,10,6,4,"charcoal",2),oval(-21,-7,3,9,6,6,"sandstoneGray")]);
    place("黄色く乾いた株",949,378,1.13,7,[
      oval(0,0,5,16,9,7,"moss"),rod(0,1,1,-16,4,16,2.4,"gold"),
      rod(0,0,0,2,-2,21,2,"lime"),rod(3,-2,2,15,-1,16,2,"moss"),
      rod(-5,1,1,-11,-4,25,1.6,"tan"),oval(-12,-5,26,2,2,4,"gold"),
      rod(6,0,0,14,2,12,2,"gold"),oval(19,1,5,9,7,6,"patina")]);
    place("乾いた谷のサクアンホチェ",1024,389,1.24,4,[
      rod(0,0,-2,4,-2,16,3.2,"umber"),rod(4,-2,11,-9,-2,23,2.5,"wood"),
      rod(-9,-2,22,-10,2,37,2,"sandstoneGray"),rod(-9,-2,19,-25,-2,26,2,"wood"),
      rod(4,-1,14,16,3,25,2.4,"sandstoneGray"),rod(16,3,24,14,3,35,1.8,"wood"),
      rod(16,3,24,25,5,30,1.8,"wood"),rod(2,0,10,9,-13,21,2.1,"wood"),
      oval(-24,-2,28,10,7,5,"moss"),oval(-10,2,36,10,8,5,"patina"),
      oval(16,3,35,10,8,6,"moss"),oval(26,5,30,8,6,5,"lime"),oval(9,-13,22,10,8,5,"moss"),
      oval(-23,-2,32,4,3,3,"iv"),oval(-8,7,39,4,3,2,"iv"),
      oval(12,-1,39,3,2,2,"iv"),oval(20,7,36,4,3,2,"iv"),oval(29,3,34,3,2,2,"gold")]);
    place("草の下の赤い小礫",996.5,485.5,1.34,34,[
      oval(-19,3,5,12,7,7,"umber"),taper(-1,-2,-1,13,14,9,.74,"redTile"),
      oval(11,5,5,12,9,8,"moss"),oval(24,3,5,9,8,7,"lime"),
      rod(-7,9,0,-16,11,10,2,"gold"),rod(-7,9,0,-6,9,15,2,"moss")]);
    place("登山道脇の風衝木",1133,373,1.31,80,[
      rod(0,0,-2,1,-4,17,3,"umber"),rod(0,-2,6,-11,3,13,2.7,"wood"),
      rod(0,-2,13,17,-6,22,2.2,"wood"),oval(-14,5,16,14,10,9,"patina"),
      oval(11,0,25,19,12,9,"moss"),oval(18,-4,29,14,11,8,"lime"),
      oval(17,8,21,12,9,7,"moss"),oval(-3,-6,22,12,10,7,"patina")]);
    place("黒い溶岩の段鼻",1131,264.5,1.38,-28,[
      taper(-8,6,-4,17,22,13,.66,"stoneShade"),box(-13,5,12,11,7,2,"sandstoneGray",1),
      taper(12,-5,-3,21,17,11,.8,"charcoal"),box(8,-5,18,9,6,1,"bronze"),
      taper(21,5,-2,11,13,6,.6,"umber")]);
    place("縁に張り付くシダ",1256,282,1.3,12,[
      oval(-10,5,5,17,8,7,"patina"),oval(7,1,6,13,10,9,"moss"),
      rod(9,1,4,19,0,18,2.6,"lime"),rod(8,1,4,-4,-3,16,2.4,"moss"),
      oval(21,-2,15,10,4,4,"lime"),oval(-5,-2,15,9,5,4,"moss")]);
    place("割れ目から伸びる木",1202,48,1.45,8,[
      rod(0,0,-2,0,-3,13,3,"umber"),rod(0,-3,10,12,0,20,2.5,"wood"),
      oval(7,-3,23,17,12,13,"moss"),oval(-13,3,18,14,11,8,"patina"),
      oval(-10,1,21,11,9,8,"moss"),oval(11,3,31,10,8,7,"lime"),
      taper(-11,7,0,8,12,7,.8,"stoneShade")]);
    place("尾根に残る層状岩",1120,-121,1.39,19,[
      box(1,-4,7,22,12,8,"charcoal",3),box(1,-5,14,21,11,2,"umber",1),
      box(5,-3,18,18,10,3,"stoneShade",2),box(9,-3,21,11,7,1,"sandstoneGray"),
      taper(-21,7,-3,17,12,7,.85,"bronze"),box(15,9,5,12,6,6,"stoneShade",2)]);
    place("高みの小さな花房",1343,91,1.22,58,[
      rod(-2,1,0,-7,0,18,3,"wood"),rod(-6,0,13,10,6,22,2,"wood"),
      oval(-10,0,19,14,10,8,"moss"),oval(10,5,24,12,10,9,"moss"),
      oval(-13,4,23,5,3,3,"iv"),oval(8,8,31,4,3,3,"iv"),
      oval(18,4,27,3,3,2,"iv"),oval(3,-8,17,13,9,7,"patina")]);
    place("尾根を覆う小葉",1366.5,141.5,1.25,-8,[
      oval(-14,2,7,16,11,10,"patina"),oval(4,6,9,14,10,12,"moss"),
      oval(14,-6,15,16,11,11,"patina"),oval(16,-6,21,12,8,7,"moss"),
      oval(2,6,16,12,9,6,"lime"),oval(19,6,8,10,8,6,"stoneShade")]);
  }

  function ventAnimation(ground,camera){
    const angle=camera.heading*Math.PI/180,sin=Math.sin(angle),cos=Math.cos(angle);
    const horiz=-(poolU-500)*sin-poolV*cos;
    const vertical=((poolU-500)*cos-poolV*sin)*camera.pitch-poolZ;
    let cache;
    function gridAt(ctx,view){
      const {width,height,scale,middle}=view;
      const step=ground.cell*scale;
      const left=Math.round(width/2-ground.plan.half*step),top=Math.round(middle-ground.plan.top*step);
      const px=i=>Math.round(left+i*step),py=j=>Math.round(top+j*step);
      const cx=width/2+horiz*scale,cy=middle+vertical*scale;
      const col=Math.round((cx-left)/step),row=Math.round((cy-top)/step);
      const x0=px(col-38),y0=py(row-19),w=px(col+38)-x0,h=py(row+19)-y0;
      const image=ctx.getImageData(x0,y0,w,h).data,cells=[];
      // 地形合成後も全体が火孔の色であるマスだけを動かす。手前の岩の縁を残す。
      for(let i=col-38;i<col+38;i++)for(let j=row-19;j<row+19;j++){
        const x=px(i),y=py(j),xe=px(i+1),ye=py(j+1);
        let exposed=true;
        for(let yy=y;exposed&&yy<ye;yy++)for(let xx=x;xx<xe;xx++){
          const k=((yy-y0)*w+xx-x0)*4;
          if(!ground.flowColors.has(image[k]<<16|image[k+1]<<8|image[k+2])){exposed=false;break;}
        }
        if(!exposed)continue;
        const lateral=((x+xe)*.5-cx)/scale,depth=((y+ye)*.5-cy)/(camera.pitch*scale);
        const u=depth*cos-lateral*sin,v=-depth*sin-lateral*cos;
        cells.push({x,y,w:xe-x,h:ye-y,u,v,r:sq((u-.24*v)/108)+sq(v/69)});
      }
      return {view,px,py,cells,col,row};
    }
    return (ctx,view,t)=>{
      if(t==null)return;
      if(cache?.view!==view)cache=gridAt(ctx,view);
      const {px,py,cells,col,row}=cache;
      ctx.save();
      // 南東から北西へ移る表面と、壁に達して巻き返す細い流れ。
      for(const {x,y,w,h,u,v,r} of cells){
        const s=u+t*24+v*.19;
        const drift=noise(s/23,v/16+.21*Math.sin(u*.072+t));
        const fold=noise((s+drift*11)/12,v/9+t*.28);
        const bubble=Math.max(0,Math.sin(12*drift-6*fold+t*2.6))**5;
        const heat=.44*drift+.6*fold+.19*bubble-.27*r*r;
        ctx.fillStyle=light[heat<.21?0:heat<.38?1:heat<.56?2:heat<.75?3:4];
        ctx.fillRect(x,y,w,h);
      }
      function vapour(originX,originY,rise,speed,phase){
        // 下ほど赤い照り返しを受け、上ほど風下へほどける。
        for(let level=0;level<rise;level++){
          const f=level/rise,age=level-speed*t;
          const xmid=originX-.31*level-.26*level*f+Math.sin(phase+age*.18)*(1.3+f*3);
          const width=3+15*f+3*noise(phase,age*.12);
          const j=originY-level,y=py(j);
          ctx.fillStyle=f<.13?"#ffb591":f<.32?"#edc6ba":f<.6?"#c9bece":"#ced2db";
          for(let i=Math.floor(xmid-width);i<=xmid+width;i++){
            const a=(i-xmid)/width;
            const curl=noise(i*.13+phase,age*.135)+.36*noise(i*.32,age*.29+phase);
            const opacity=unit((curl-.23-.59*a*a)*1.28)*(1-f)*.7;
            if(opacity<.034)continue;
            ctx.globalAlpha=Math.ceil(opacity*14)/14;
            ctx.fillRect(px(i),y,px(i+1)-px(i),py(j+1)-y);
          }
        }
      }
      vapour(col-10,row-5,57,9.3,7);
      vapour(col+12,row-6,38,6.5,1.3);
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:30,place:"ニカラグア",name:"マサヤ火山のサンティアゴ火口",
    site:"マサヤ火山国立公園、オビエド広場とサンティアゴ火口（2022年4月）",
    landmark:"ボバディーヤの十字架展望台",
    description:"マサヤ火山のてっぺんには、いくつもの火口が並んでいます。オビエド広場のすぐ下はサンティアゴ火口。夕暮れには、岩の壁の奥で溶岩が赤く光り、立ちのぼる煙まで赤く染まりました。広場から272段の階段を上ると、黒い十字架の立つ展望台に着きます。",
    sources:[
      ["ニカラグア環境省｜ボバディーヤ展望台と272段の階段","https://www.marena.gob.ni/2022/03/13/mirador-cruz-de-bobadilla-es-el-nuevo-atractivo-en-el-parque-nacional-volcan-masaya/"],
      ["環境省広報誌｜階段の両側の壁と十字架の台座","https://www.marena.gob.ni/wp-content/uploads/2022/05/Boletin-Digital-%E2%80%93-Comunidad-en-Ambiente-Marzo.pdf#page=21"],
      ["El 19 Digital｜広場の周壁と二つの見晴らし場","https://www.el19digital.com/articulos/ver/titulo:126197-inauguran-mirador-cruz-de-bobadilla-en-parque-volcan-masaya"],
      ["QTRAVEL｜夕景の金属製の十字架と岩の丘","https://www.qtravel.es/QTRAVEL_D15.pdf#page=11"],
      ["Mapcarta｜十字架の位置と周囲の火口の方角","https://mapcarta.com/es/N9960345384"],
      ["Mapcarta｜オビエド広場の駐車場と展望台の距離","https://mapcarta.com/W171693352"],
      ["ニカラグア国立自治大学｜火口の北東縁に着く道と衛星地図","https://repositorio.unan.edu.ni/id/eprint/5135/1/97179.pdf#page=8"],
      ["Wikimedia Commons｜東のサン・フェルナンドから望む広場と火口","https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_del_cr%C3%A1ter_Santiago.jpg"],
      ["Wikimedia Commons｜オビエド広場から見た十字架と火口縁","https://commons.wikimedia.org/wiki/File:Cr%C3%A1ter_Santiago_del_Volc%C3%A1n_Masaya.jpg"],
      ["El 19 Digital｜公園道路の再舗装と交通表示","https://www.el19digital.com/articulos/ver/65727-inauguran-remozamiento-de-carretera-de-acceso-a-parque-volcan-masaya"],
      ["Andorreando por el Mundo｜山頂への車道と火口の岩壁","https://andorreandoporelmundo.com/2022/07/ruta-de-volcanes-y-lagos-por-nicaragua/"],
      ["Travel Made Me Do It｜広場から東の尾根に登る道と見晴らし場の段差","https://travelmademedoit.com/masaya-volcano-national-park/"],
      ["国立公園管理計画｜古い溶岩の割れ目に生える草木","https://www.marena.gob.ni/wp-content/uploads/2023/08/14-Plan-de-Manejo-Parque-Nacional-Volcan-Masaya.pdf"],
      ["Los Maribios｜二重の火口と北壁に見える溶岩の層","https://www.losmaribiosnicaragua.com/pit-crater-structure-volcan-masaya"],
      ["Aiuppa ほか｜火口群の配置図と火口底の発光部","https://repositorio.una.ac.cr/bitstreams/be3679a4-e25e-4428-b2fe-e38692bb869a/download#page=2"],
      ["マンチェスター大学｜火口の縁の明るい岩と暗い断崖","https://pure.manchester.ac.uk/ws/portalfiles/portal/261213107/FULL_TEXT.PDF#page=34"],
      ["INETER 2022年5月報｜薄暮の噴気の色と4月の溶岩湖の記録","https://webserver2.ineter.gob.ni/boletin/2022/05/Boletin_Vulcanologia-0522.pdf#page=8"],
      ["スミソニアン協会｜2022年4月の衛星画像と噴気が流れる向き","https://volcano.si.edu/showreport.cfm?doi=10.5479/si.GVP.BGVN202208-344100"],
      ["Frontiers in Earth Science｜溶岩の対流と気泡の観測","https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2018.00241/full"],
      ["INETER 2024年3月報｜火口の崩落前後と広場の観測点","https://webserver2.ineter.gob.ni/geofisica/boletin/2024/03/Volcanes-0324.pdf#page=2"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.lapilli,art.camera.pitch);
      model("ボバディーヤ展望台",fort,art.camera.heading);
      plaza(scene,model,art.camera.heading);
      slopes(scene,model,art.camera.heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion:ventAnimation(ground,art.camera),
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"ボバディーヤ展望台",x,y,scale*fortScale);}
      };
    }
  },33*fortScale));
})();
