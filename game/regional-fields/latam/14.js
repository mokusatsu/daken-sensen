"use strict";

(() => {
  const {box, oval, rod} = fieldShapes;
  const {heading} = battleArt.camera;
  const fortScale = 2.02, cell = 3.5;
  const {noise, hash, clamp} = createFieldTerrainGrid();
  const waterLine = -31.5;
  const wet = new Set(["inlet", "shallows", "lagoon", "wake"]);
  const colors = {
    inlet:"#3c94a9", shallows:"#81ccca", lagoon:"#54b1bf", wake:"#a1d8d6",
    pack:"#dbf5f6", rim:"#b7e7f4", serac:"#92cee8", cobalt:"#5093c7", crevasse:"#326497",
    summit:"#dae5eb", gneiss:"#6b7483", moraine:"#475866", granite:"#938f88", pebble:"#bbb3a5",
    mulch:"#766143", glade:"#b1b572", fern:"#758d52", moss:"#647649", field:"#9ea967",
    straw:"#c0b07a", ground:"#ae9563", dust:"#d6bd91", sand:"#c6a878", stone:"#bcaa89",
    oak:"#bd8964", plank:"#d4a479", seam:"#987459", trim:"#815d4e",
    mesh:"#b2bec0", tread:"#9cabad", joist:"#656e77", copper:"#ba7243", fallen:"#dd9954"
  };
  const walkableMaterials = new Set(["mulch", "glade", "fern", "moss", "field", "straw", "ground",
    "dust", "sand", "stone", "oak", "plank", "seam", "trim", "mesh", "tread", "joist", "copper", "fallen"]);

  // 湖の両岸。氷河側の折れ点には湖面から氷塔の肩までの高さも持たせる。
  const shore = [[-300,-368],[-70,-304],[68,-326],[136,-295],[208,-312],[278,-260],
    [322,-251],[375,-285],[411,-278],[461,-313],[525,-301],[566,-349],[582,-390],[603,-404],
    [677,-410],[718,-377],[756,-371],[816,-326],[861,-338],[906,-306],[970,-290],
    [1025,-306],[1098,-356],[1150,-339],[1260,-436]];
  const iceEdge = [[-110,-655,71],[115,-584,80],[227,-489,73],[303,-507,84],[345,-482,68],
    [372,-472,81],[408,-491,112],[424,-478,97],[474,-486,104],[487,-458,85],
    [508,-448,94],[535,-474,101],[548,-465,84],[576,-474,97],[596,-507,125],
    [612,-532,118],[643,-521,107],[689,-544,133],[705,-518,113],[718,-527,104],
    [754,-511,93],[769,-486,101],[798,-476,125],[823,-499,116],[850,-490,97],
    [879,-514,110],[942,-583,75],[1078,-633,99],[1250,-705,62]];
  function profile(points, u, index = 1) {
    if(u <= points[0][0]) return points[0][index];
    for(let i=1; i<points.length; i++){
      const a=points[i-1], b=points[i];
      if(u<=b[0]) return a[index]+(b[index]-a[index])*(u-a[0])/(b[0]-a[0]);
    }
    return points[points.length-1][index];
  }
  // 浮氷の長軸、短軸、向きと水面から出る高さ。岬の西に薄氷が集まる。
  const floes = [[232,-386,12,7,5,.22],[334,-408,23,12,9,-.35],[352,-399,9,10,4,.5],
    [415,-355,36,21,21,.45],[437,-365,11,22,9,-.3],[452,-344,8,6,5,-.3],
    [496,-397,18,9,5,.9],[535,-332,12,10,7,-.4],[557,-363,7,7,5,-.45],
    [644,-466,27,10,8,-.22],[675,-478,10,6,4,.8],[739,-422,17,13,13,-.6],
    [830,-392,37,20,19,-.42],[862,-411,17,9,7,-.4],[884,-375,7,8,4,.55],
    [938,-345,21,12,8,.6],[975,-371,13,7,4,.26]];
  function water(u,v,bank,face,grit){
    for(const [x,y,a,b,h,turn] of floes) {
      if(Math.abs(u-x)>a+b || Math.abs(v-y)>a+b) continue;
      const s=((u-x)+(v-y)*turn)/a, t=((v-y)-(u-x)*turn)/b;
      const edge=Math.max(Math.abs(s)*.92,Math.abs(t),Math.abs(s+t*.72)*.79,Math.abs(t-s*.41)*.87);
      if(edge>1+(grit-.5)*.31) continue;
      const rise=Math.max(3,h*(1-.35*edge+.24*s-.14*t));
      return {z:waterLine+rise,material:edge>.81?"rim":s-t<-.56?"serac":"pack"};
    }
    const deep=Math.min(-bank,-face);
    const glint=noise((u-v)/25,(u+v)/8);
    const material=deep<10+grit*8?"wake":deep<28+grit*12?"shallows"
      :face>-54 && glint<.77?"inlet":glint>.88?"shallows":glint<.12?"inlet":"lagoon";
    return {z:waterLine,material};
  }
  function spegazzini(u,v,face,top,grit){
    // 峡谷の岩肩は左岸から氷に食い込む。雪線から下に裸岩を残す。
    const valley=u-319+face*.52+25*(noise(u/64,v/42)-.5);
    if(valley<0 || u>935+face*.42){
      const slope=clamp(face/75,0,1);
      const ridge=Math.max(0,1-Math.abs((u+v*.24-90)/137));
      const folds=noise((u+.6*v)/37,v/106);
      const h=(42+73*ridge+36*folds+7*grit)*slope;
      return {z:waterLine+h,material:h>107+grit*13?"summit":folds>.5?"gneiss":"moraine"};
    }
    // 裂け目は奥へ斜行し、末端で細い氷塔になる。
    const run=u+face*.27+12*(noise(u/91,v/95)-.5);
    const fracture=Math.abs(noise(run/15,v/74)-.49);
    const cleft=Math.max(0,1-fracture*13), ledge=noise(run/26,v/34);
    const split=face-16*cleft-4*(grit-.5);
    const wall=clamp(.33+split/29,0,1);
    const h=top*(.78+.3*ledge-.37*cleft)*wall;
    const material=valley<8?"gneiss":fracture<.024?"crevasse"
      :fracture<.059||wall<.49?"cobalt":wall<.78||ledge<.24?"serac"
      :ledge<.46||grit<.21?"rim":"pack";
    return {z:waterLine+Math.max(4,h),material};
  }

  const steelWalk = [[989,-205],[928,-217],[871,-227],[818,-250],[768,-288],[721,-306],[676,-306]];
  const mountainPath = [[178,35],[197,127],[172,228],[204,293],[261,321],[329,314],
    [405,349],[504,375],[579,374],[618,394],[611,424],[556,453],[462,471],
    [415,515],[432,562],[514,585],[671,538],[770,466],[831,419],[913,382],
    [973,372],[1041,342],[1123,330],[1187,291],[1213,215],[1177,136],[1021,47]];
  const forestPath = [[66,0],[184,0],[283,-19],[374,-14],[488,23],[593,31],
    [732,-13],[849,-27],[918,-5],[1038,4],[1158,87],[1246,131],[1490,146]];
  const lakeFork = [[837,-24],[910,-76],[980,-103],[1021,-148],[1034,-183],[990,-205]];
  function pathDistance(points) {
    const spans=points.slice(1).map(([x,y],i)=>{
      const [u,v]=points[i], dx=x-u,dy=y-v;
      const length=Math.hypot(dx,dy);
      return {u,v,dx:dx/length,dy:dy/length,length};
    });
    return (u,v)=>{
      let distance=Infinity;
      for(const s of spans){
        const x=u-s.u,y=v-s.v;
        if(Math.abs(x)>s.length+90||Math.abs(y)>s.length+90) continue;
        const along=x*s.dx+y*s.dy;
        const end=along<0?-along:Math.max(0,along-s.length);
        const normal=y*s.dx-x*s.dy;
        distance=Math.min(distance,normal*normal+end*end);
      }
      return Math.sqrt(distance);
    };
  }
  const upper=pathDistance(mountainPath), forest=pathDistance(forestPath);
  const fork=pathDistance(lakeFork), walkway=pathDistance(steelWalk);
  // 八角形の展望床。湖岸の歩廊と同じ高さで、接続部には縁材を渡さない。
  function overlook(u,v){
    const a=Math.abs(u-632),b=Math.abs(v+306);
    const edge=Math.max(a-45,b-36,(a+b-66)*.71);
    const aisle=u<664?Infinity:walkway(u,v)-15;
    const d=Math.min(edge,aisle);
    if(d>0) return null;
    if(d>-3.8) return "joist";
    if(edge<0) return Math.floor((u+v)/12)%2?"mesh":"tread";
    return Math.floor((u+.5*v)/11)%2?"mesh":"tread";
  }
  function terrace(u,v){
    const dx=Math.abs(u-47), dv=Math.abs(v+4);
    const edge=Math.max(dx-110,dv-109,(dx+dv-182)*.71);
    if(edge>0) return null;
    if(edge>-4) return "trim";
    const strip=Math.floor((u+64)/12);
    if((u+64)%12<2.6||(v+116+(strip%3)*19)%73<2.6) return "seam";
    return strip%3===1?"oak":"plank";
  }
  function trail(d,width,grit,fleck){
    if(d>width+9) return null;
    if(d>width-3) return fleck>.48?"ground":"stone";
    if(fleck>.94) return "stone";
    return grit>.47?"sand":"dust";
  }
  function woods(u,v,grit,patch,fleck) {
    const high=v>196?upper(u,v):Infinity;
    const hill=clamp((v-216-19*Math.sin(u/69))/283,0,1);
    const incline=Math.max(0,1-Math.abs(v+u*.39-836)/242);
    const tor=Math.max(0,1-Math.abs(u+v*.63-893)/164);
    const cliff=incline*tor;
    const flank=noise((u+v*.53)/85,v/105);
    const relief=hill*(23+40*flank+63*cliff+4*grit);
    let material=patch>.68?"glade":patch>.4?"field":grit>.38?"fern":"moss";
    if(v>227&&flank<.3) material=patch>.43?"mulch":"moss";
    if(v>240&&(cliff>.27||flank>.78)) material=grit>.68?"granite":patch>.34?"gneiss":"moraine";
    if(v>208&&patch>.66&&grit>.5) material=fleck>.74?"fallen":"copper";
    const deck=terrace(u,v);
    if(deck) return {z:0,material:deck};
    const main=Math.abs(v)<228?forest(u,v):Infinity;
    const spur=u>708&&v<68?fork(u,v):Infinity;
    const mountain=v>196?high:v>0&&(u<340||u>903)?upper(u,v):Infinity;
    const width=39+12*(patch-.5)+7*(grit-.5);
    const road=trail(main,width,grit,fleck)??trail(spur,21+grit*3,grit,fleck)
      ??trail(mountain,15+grit*4,grit,fleck);
    if(road) material=road;
    else if(main<width+35||spur<47||mountain<37) material=patch>.45?"straw":"glade";
    // ベンチの長辺に合わせて休憩所を水平に切り、周縁だけを斜面へすりつける。
    const du=u-760,dv=v-304;
    if(Math.abs(du)<68&&Math.abs(dv)<60){
      const along=.79864*du+.60182*dv, across=-.60182*du+.79864*dv;
      const edge=Math.hypot(along/42,across/26);
      if(edge<=1) return {z:21,material:grit>.58?"stone":"ground"};
      if(edge<1.5){
        const t=2*(edge-1);
        return {z:21+(relief-21)*t*t*(3-2*t),material};
      }
    }
    return {z:relief,material};
  }

  let lastU,shoreline,glacier,iceHeight;
  function sample(u,v){
    if(u!==lastU){
      lastU=u;
      shoreline=profile(shore,u);
      glacier=profile(iceEdge,u);
      iceHeight=profile(iceEdge,u,2);
    }
    const grit=noise(u/19,v/22);
    if(v< -183) {
      const bank=v-shoreline+(grit-.5)*14+12*(noise(u/56,v/75)-.5);
      if(bank<0){
        const face=glacier-v+9*(grit-.5)+14*(noise(u/13,v/48)-.5);
        return face>=0?spegazzini(u,v,face,iceHeight,grit):water(u,v,bank,face,grit);
      }
      if(u>573&&u<1015){
        const platform=overlook(u,v);
        if(platform) return {z:0,material:platform};
      }
      if(bank<52){
        const shelf=noise((u+.8*v)/24,v/39);
        const z=bank<17?-25+5*grit:Math.min(0,-20+.65*(bank-17)+8*(shelf-.45));
        return {z,material:bank<14?"pebble":shelf>.61?"granite":grit>.4?"gneiss":"moraine"};
      }
    }
    const patch=noise((u+v*.12)/88,v/72), fleck=hash(Math.floor(u/cell),Math.floor(v/cell));
    return woods(u,v,grit,patch,fleck);
  }

  const terrain={
    base:"land", color:colors.fern, floorColor:colors.field, features:[], colors, walkableMaterials, sample,
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      const grid=createFieldTerrainGrid(395,cell), {area,half,width}=grid;
      const origin=10, ids={}, names=[], waterColors=new Set();
      const level=new Uint8Array(area), top=new Uint8Array(area);
      const blades=new Uint8Array(area), strata=new Uint8Array(area);
      const shades=[.74,.84,.93,1,1.07,1.15,1.24];
      for(const [name,hex] of Object.entries(colors)){
        const rgb=Number.parseInt(hex.slice(1),16);
        const tones=shades.map(k=>[rgb>>16,rgb>>8&255,rgb&255].reduce((n,c)=>(n<<8)|Math.min(255,Math.round(k*c)),0));
        ids[name]=grid.ramp(...tones)+3;
        names[ids[name]]=name;
        if(wet.has(name)) waterColors.add(tones[3]);
      }
      const frozen=new Set(["pack","rim","serac","cobalt","crevasse"]);
      let highest=0;
      for(let r=0;r<width;r++) for(let c=0;c<width;c++){
        const i=r*width+c, u=500+(r-half)*cell, v=(half-c)*cell;
        const {z,material}=sample(u,v);
        level[i]=origin+Math.round(z/cell);
        highest=Math.max(highest,level[i]);
        top[i]=ids[material];
        if(frozen.has(material)){
          blades[i]=1;
          strata[i]=Math.round(9+5*Math.sin((u-v*.34)/62)+6*noise(u/77,v/29));
        }
      }
      // 各氷塔の側面に、底の青い氷と斜めにうねる薄層を積む。
      function flank(_r,_c,i,k){
        if(!blades[i]) return top[i]-2;
        if(k<3) return ids.cobalt;
        const band=k+strata[i];
        if(band===21||band===31||band===34) return top[i]-3;
        if(k>level[i]-3) return top[i]+1;
        return top[i]-(k<9?2:1);
      }
      const surface={...renderer,drawStack:(canvas,volume,angle,options)=>
        renderer.drawStack(canvas,volume,angle,{...options,surface:true})};
      const ground=bakeFieldTerrain(surface,camera,grid,origin,level,top,highest,flank);
      ground.materialAt=(u,v)=>{
        const r=half+Math.round((u-500)/cell),c=half-Math.round(v/cell);
        return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
      };
      const masks=new WeakMap();
      ground.waterMask=(ctx,view)=>{
        if(masks.has(view)) return masks.get(view);
        const {width:w,height:h}=view;
        const pixel=ctx.getImageData(0,0,w,h).data, mask=new Uint8Array(w*h);
        for(let i=0;i<w*h;i++){
          const b=i*4;
          if(waterColors.has((pixel[b]<<16)|(pixel[b+1]<<8)|pixel[b+2])) mask[i]=1;
        }
        masks.set(view,mask);
        return mask;
      };
      return ground;
    }
  };

  // 湖側には主室から出る戸と展望窓を設ける。軒と板壁の仕上げは一般玄関と共通。
  function refuge(){
    const p=[
      box(-9,-6,10,21,13,10,"deepTeal"),box(20,-11,9,10,15,9,"wood"),
      box(-5,-24,8,18,6,8,"umber"),box(-9,-5,1,22,13,1,"stoneShade"),
      box(20,-11,1,11,16,1,"sandstoneGray"),box(-30,-6,11,1,12,8,"sky"),
      box(-9,8,12,21,1,9,"ice"),box(-9,8,6,21,1,3,"sky"),
      box(-30,-15,11,1,4,9,"wood")];
    // 大屋根は柱のある角へわずかに上げる。天端の折板と白い軒裏の間が濃い鼻隠し。
    for(let x=-34;x<=14;x++){
      const eave=27-Math.round((10-x)*.14);
      if(x>=-30&&x<=11) p.push(box(x,-5,eave-3,.5,12,3,"deepTeal"),
        box(x,8,eave-3,.5,1,3,"ice"));
      p.push(box(x,-5,eave+1,.5,19,1,x%7===0?"stoneShade":"patina"),
        box(x,11,eave-1,.5,3,.55,"iv"),box(x,14,eave,.5,.7,1.7,"charcoal"));
    }
    p.push(box(-34,-5,21,1,19,1.6,"charcoal"),box(-32,-4,20,1,17,.7,"iv"),
      box(-4,-25,17,21,7,1,"deepTeal"),box(24,-10,20,10,18,1,"bronze"),
      box(24,6,18,10,2,.6,"iv"),box(24,8,20,10,1,1.5,"charcoal"),
      box(-17,-23,22,4,3,5,"stoneShade"),box(-17,-23,28,5,4,1,"steel"));
    for(const x of [17,22,27,32]) p.push(box(x,-10,21,.5,17,.55,"patina"));
    for(const x of [-29,-23,-17,-11,-6,6])
      p.push(box(x,9,12,1,.8,13-Math.round((10-x)*.08),"umber"));
    for(const y of [-12,-6,0,6]) p.push(box(-31,y,11,.65,1,9,"bronze"));
    for(const z of [3,14,19]) p.push(box(-31,-3,z,.65,10,.65,"umber"));
    p.push(box(-9,9,14,20,.7,.7,"umber"),box(-9,9,3,20,.7,.6,"patina"),
      box(-19,9,17,1,.4,1,"foam"), box(-14,9,12,1,.4,2,"glass"),
      box(-30,8,11,1,1,9,"wood"),box(-26,8,10,3,1,10,"bronze"));
    for(const x of [-28,-25,-23]) p.push(box(x,9,10,.5,.6,10,"charcoal"));

    // 別室の赤褐色の横板張りと、そこに深く納まる細長い二枚の窓。
    p.push(box(21,5,10,10,1,9,"tea"));
    for(let z=3;z<=17;z+=3) p.push(box(21,6,z,10,.65,.55,"wood"));
    for(const x of [17,26]) p.push(box(x,6,13,4,.7,2,"umber"),box(x,7,13,3,.65,1,"foam"));
    p.push(box(30,-12,9,1,13,6,"tea"),box(30,-12,10,1,7,3,"deepTeal"),
      box(10,9,13,4,2,13,"charcoal"),box(10,11,13,3,1,13,"patina"));
    for(const x of [7,10,13]) p.push(box(x,12,13,.6,.6,13,"bronze"));

    // 引き戸の中央は床板まで開く。
    p.push(box(0,8,7,6,3,7,"charcoal"),box(0,9,7,5,2,7,"ink"),
      box(-6,10,8,1,2,8,"wood"),box(6,10,8,1,2,8,"wood"),
      box(0,10,15,7,1.5,1,"umber"),box(0,12,15,3,.6,.5,"gold"),
      box(-6,12,8,.55,.6,2,"steel"),box(6,12,8,.55,.6,2,"steel"));
    return p;
  }

  function build(art,{renderer,model,stamp,sceneryFrame}){
    const ground=terrain.build(renderer,art.camera);
    const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
    model("spegazzini",fort);
    let n=0;
    function set(label,u,v,size,angle,parts,surface=false){
      const name=label+"-"+(++n);
      model(name,parts,heading,surface);
      scene.place(name,u,v,size,heading+angle);
    }
    // 歩廊の折れ点を通る両側の手すり。出入口の間だけ横木を渡さない。
    function handrail(line) {
      for(let k=1;k<line.length;k++){
        const [x,y]=line[k-1], [u,v]=line[k];
        const length=Math.hypot(u-x,v-y), half=length/2;
        const angle=Math.atan2(v-y,u-x)*180/Math.PI+90;
        const parts=[
          rod(-half,0,13,half,0,13,1.32,"bronze"),
          rod(-half,0,6.5,half,0,6.5,.9,"steel"),
          box(0,0,1,half,1,1,"patina")];
        const count=Math.ceil(length/23);
        for(let i=0;i<=count;i++){
          const at=-half+length*i/count;
          parts.push(rod(at,0,0,at,0,13,1.15,"charcoal"));
        }
        set("baranda",(x+u)/2,(y+v)/2,1,angle,parts,true);
      }
    }
    const outer=[[992,-219],[931,-231],[875,-241],[825,-262],[775,-300],[724,-320],[677,-320]];
    const inner=[[986,-191],[925,-203],[867,-213],[811,-238],[761,-276],[718,-292],[677,-292]];
    handrail(outer); handrail(inner);
    handrail([[677,-320],[677,-327],[662,-342],[604,-342],[587,-326],[587,-285],
      [602,-270],[662,-270],[677,-285],[677,-292]]);
    handrail([[38,104],[-24,104],[-62,66],[-62,17]]);
    handrail([[-62,-24],[-62,-73],[-24,-112],[33,-112]]);
    set("terraza",22,80,.84,90,[
      box(-7,6,2,18,7,2,"deep"),box(-7,6,5,17,7,1.4,"steel"),
      box(-7,0,9,18,1,5,"slate"),box(-24,6,7,2,7,3,"slate"),
      box(10,6,7,2,7,3,"slate"),box(-7,19,2,8,4,2,"umber"),
      box(-7,19,5,10,6,1,"wood"),box(16,-6,3,5,6,3,"deep"),
      box(16,-6,7,5,6,1.5,"ash"),box(21,-6,9,1,6,5,"slate")]);
    set("mirador-panel",639,-329,1,90,[
      box(-1,0,10,10,4,1.5,"steel"),box(-1,0,12,9,3,.7,"deepTeal"),
      box(-4,0,13,3,1,.6,"ice"),box(3,0,13,1.7,2,.7,"sea"),
      box(-8,0,5,1.15,1.15,5,"bronze"),box(6,0,5,1.15,1.15,5,"bronze")]);
    set("bosque-panel",358,277,1,84,[
      rod(-15,0,0,-15,0,19,1.9,"umber"),rod(15,0,0,15,0,19,1.9,"umber"),
      box(0,0,15,15,2,8,"wood"),box(0,2,15,13,1,6,"iv"),
      box(-5,3,15,5,.7,4,"deepTeal"),box(4,3,16,3,.7,1,"slate"),
      box(5,3,13,4,.7,.7,"steel"),box(0,0,24,18,4,1.3,"umber")]);
    set("parada",760,304,1.24,127,[
      box(0,-3,8,20,5,1.5,"wood"),box(0,3,8,20,1.5,1.5,"tea"),
      box(-14,0,4,2,5,4,"stoneShade"),box(14,0,4,2,5,4,"stoneShade"),
      rod(-17,-7,3,-17,-9,17,1.5,"wood"),rod(17,-7,3,17,-9,17,1.5,"wood"),
      box(0,-9,16,20,1.5,3,"tea")]);
    set("senderos",1018,-245,.9,-15,[
      rod(0,0,0,0,0,28,2.1,"wood"),box(4,0,23,13,1.7,3.2,"deepTeal"),
      rod(14,2,24,17,2,23,1.2,"iv"),box(-4,0,16,12,2,2.3,"umber"),
      box(6,2,23,4,.8,.6,"iv"),box(-7,2,16,5,.6,.6,"gold")]);

    // 各樹冠は同じ根から分かれる枝の先端でつくる。低いニレには横へ張る枝が多い。
    function beech(u,v,size,angle,knee,limbs){
      const [x,y,z]=knee;
      const parts=[rod(0,0,0,x,y,z,3.2,"umber"),rod(-4,2,0,x,y,z*.53,1.5,"wood")];
      let reach=0, height=z;
      for(const [a,b,h,r,m] of limbs){
        const k=h<z+6?.46:.82;
        const rx=r*(z<16?1:z>26?.73:.91), ry=r*(z<16?.72:.8);
        const rz=Math.min(60-h,r*(z<16?.45:z>26?.92:.68));
        const jointX=(a+x)*.5,jointY=(b+y)*.43;
        parts.push(rod(x*k,y*k,z*k,jointX,jointY,h-r*.59,1.65,"wood"),
          rod(jointX,jointY,h-r*.59,a,b,h,1.25,"umber"),
          oval(a,b,h,rx,ry,rz,m),
          oval(a-r*.32,b+r*.31,h+rz*.28,rx*.68,ry*.8,rz*.82,m));
        if(z>26){
          parts.push(rod(x,y,z*.74,a*.75,b*.72,h-rz,1.75,"umber"),
            oval(a*.72,b*.68,h-rz*.78,rx*.74,ry*.85,rz*.7,m));
        }else if(z<16){
          parts.push(rod(x,y,z*.63,a*1.45,b*.83,h-2,1.3,"umber"),
            oval(a*1.32,b*.77,h-1,rx*.68,ry*.64,rz*.77,m));
        }
        reach=Math.max(reach,Math.hypot(a,b)+r+4);
        height=Math.max(height,h+rz+2);
      }
      // 段丘の上では、樹冠の上端から見下ろしたときも園路が開く高さにする。
      const rise=-Math.sin(heading*Math.PI/180)/art.camera.pitch;
      if(v>190&&u>44&&u<1150) size=Math.min(size,(v-203-rise*ground.elevation(u,v))/(reach+rise*height));
      if(size>.42)set("nothofagus",u,v,size,angle,parts);
    }
    // 湖の縁には常緑のギンドと、風で曲がったニレを寄せる。
    beech(-84,-186,1.32,38,[4,-2,20],[[-15,6,28,15,"moss"],[12,4,31,19,"patina"],[-4,-6,43,16,"moss"]]);
    beech(-32,-227,1.15,91,[-3,0,17],[[15,3,25,16,"tea"],[-13,5,26,16,"redTile"],[-9,-9,37,15,"sun"]]);
    beech(24,-196,1.1,45,[7,-1,14],[[-14,7,17,19,"moss"],[13,1,21,18,"patina"],[7,-10,30,16,"moss"]]);
    beech(71,-244,.96,11,[1,1,22],[[-13,5,26,16,"deepTeal"],[13,5,36,18,"moss"],[-6,-7,44,14,"moss"]]);
    beech(117,-228,.94,92,[-8,0,12],[[-12,10,19,14,"red"],[17,-1,14,13,"tea"],[0,-3,20,14,"gold"]]);
    beech(193,-242,1.16,117,[1,-2,15],[[16,7,23,16,"moss"],[-14,2,23,19,"patina"],[-3,-9,37,15,"moss"]]);
    beech(240,-230,.85,28,[0,4,14],[[15,-5,15,15,"moss"],[-4,1,28,17,"lime"],[-19,8,19,13,"moss"]]);
    beech(359,-225,.86,-34,[1,-1,13],[[12,0,16,18,"clay"],[0,-8,23,15,"red"],[-14,5,14,13,"tea"]]);
    beech(467,-229,1.02,63,[3,2,20],[[-12,-1,27,16,"patina"],[14,4,20,16,"moss"],[2,-5,37,15,"moss"]]);
    beech(517,-236,.91,3,[-6,1,13],[[15,-9,15,14,"moss"],[-11,-6,21,18,"moss"],[-13,12,16,15,"lime"]]);
    beech(557,-209,.66,-21,[0,2,10],[[-10,-7,13,11,"moss"],[10,2,17,12,"gold"]]);
    beech(1124,-227,1.6,106,[4,0,27],[[12,6,37,16,"patina"],[-13,2,33,17,"moss"],[5,-7,46,18,"moss"]]);
    beech(1074,-264,1.02,183,[-10,-2,14],[[-16,2,24,15,"gold"],[13,-7,18,15,"tea"],[-1,-8,27,14,"sun"]]);

    // 山小屋を囲む林と、山道の下側の踊り場。
    beech(-252,-42,1.78,9,[1,0,27],[[-16,4,37,18,"moss"],[13,-8,40,16,"patina"],[-3,1,47,16,"moss"]]);
    beech(-207,-104,1.33,45,[5,1,23],[[14,0,28,15,"redTile"],[-8,-9,33,19,"tea"],[3,9,42,15,"sun"]]);
    beech(-170,10,1.49,110,[-6,0,25],[[-14,-7,34,18,"patina"],[13,-5,31,18,"moss"],[-1,7,43,17,"lime"]]);
    beech(-105,-61,1.33,17,[7,0,22],[[12,4,33,15,"sun"],[-12,8,31,16,"clay"],[-5,-7,42,17,"gold"]]);
    beech(-143,77,1.61,40,[0,-3,21],[[13,-2,27,18,"tea"],[-14,6,32,15,"redTile"],[6,8,42,18,"red"]]);
    beech(-96,126,1.26,175,[1,3,29],[[11,-7,37,16,"moss"],[-13,4,32,16,"moss"],[0,7,46,15,"gold"]]);
    beech(-38,175,1.59,2,[4,1,19],[[15,4,24,18,"redTile"],[-17,3,28,14,"red"],[3,-9,38,17,"sun"],[-10,-4,34,12,"clay"]]);
    beech(14,223,1.15,-22,[-4,-4,13],[[11,5,19,17,"moss"],[-15,6,23,17,"patina"],[1,-7,30,15,"moss"]]);
    beech(46,332,1.97,55,[1,5,23],[[11,1,29,18,"sun"],[-13,1,33,18,"clay"],[0,-10,42,15,"red"]]);
    beech(104,388,1.6,71,[0,0,22],[[0,-14,27,18,"moss"],[-16,6,33,16,"moss"],[15,6,32,17,"lime"],[1,3,46,15,"moss"]]);
    beech(159,418,1.56,128,[-7,-1,21],[[15,-4,27,15,"redTile"],[-10,-11,36,19,"clay"],[-2,8,45,14,"gold"]]);
    beech(223,389,1.56,79,[5,5,30],[[14,4,33,13,"tea"],[-11,0,34,17,"red"],[4,-7,48,15,"sun"]]);
    beech(254,443,1.64,1,[-2,3,27],[[15,2,34,16,"red"],[-17,0,31,16,"tea"],[1,-9,43,19,"clay"]]);
    beech(317,395,1.35,-21,[6,0,16],[[15,-7,24,15,"moss"],[-12,2,22,21,"moss"],[8,8,31,16,"gold"]]);
    beech(372,445,1.34,103,[9,-1,18],[[17,-6,32,14,"lime"],[-2,-4,37,16,"moss"],[-13,10,23,18,"moss"]]);
    beech(381,267,.79,-41,[-6,-3,9],[[7,4,14,14,"sun"],[-13,-6,18,16,"clay"]]);
    beech(471,291,.96,117,[5,0,14],[[16,0,17,15,"moss"],[-11,8,19,18,"lime"],[-6,-7,27,12,"moss"]]);
    beech(530,328,1.24,42,[7,2,15],[[16,1,22,17,"redTile"],[-15,5,19,17,"tea"],[1,-10,30,16,"sun"]]);
    beech(646,280,.9,3,[6,-3,9],[[16,2,16,15,"clay"],[4,-4,19,15,"red"],[-12,9,11,13,"redTile"]]);

    // 上段の森は斜面の高い所に密集し、岩肌を露出した稜線で切れる。
    beech(204,501,1.83,13,[-4,0,32],[[-9,-9,39,18,"moss"],[12,4,32,18,"patina"],[1,8,48,16,"moss"]]);
    beech(292,554,2.07,84,[2,3,30],[[-15,7,35,17,"redTile"],[14,-7,36,19,"clay"],[-1,-4,47,18,"red"]]);
    beech(355,513,1.58,39,[7,1,19],[[16,4,30,17,"tea"],[-14,4,25,15,"sun"],[-1,-8,40,19,"gold"]]);
    beech(315,647,2.11,154,[-7,-4,30],[[-15,3,33,18,"moss"],[9,11,38,17,"lime"],[-6,-10,48,18,"moss"]]);
    beech(378,634,1.97,95,[5,2,20],[[13,2,26,18,"sun"],[-11,-9,24,17,"tea"],[0,9,36,19,"gold"]]);
    beech(421,727,1.77,14,[5,2,25],[[-16,2,25,15,"redTile"],[13,-5,35,17,"clay"],[-6,2,43,19,"red"]]);
    beech(538,719,1.9,46,[-4,5,31],[[12,-12,39,16,"moss"],[-11,4,36,19,"patina"],[6,9,48,17,"moss"]]);
    beech(475,830,2.09,50,[4,0,24],[[17,0,31,16,"tea"],[-14,-7,37,19,"red"],[4,7,45,17,"sun"]]);
    beech(591,854,2.2,150,[1,2,27],[[-14,-4,37,17,"moss"],[10,14,33,17,"moss"],[7,-5,44,19,"lime"]]);
    beech(685,789,1.95,112,[-5,0,23],[[9,7,29,19,"sun"],[-16,2,29,17,"tea"],[-2,-9,43,17,"gold"]]);
    beech(719,646,2.16,-12,[8,0,20],[[9,-7,36,17,"red"],[-15,0,27,16,"redTile"],[-6,10,37,16,"clay"]]);
    beech(780,721,2.25,43,[-2,6,28],[[16,-7,37,17,"redTile"],[-14,-5,30,17,"clay"],[-4,10,46,17,"red"]]);
    beech(829,616,2.02,16,[-4,4,21],[[7,4,34,19,"moss"],[-13,9,30,18,"patina"],[-7,-7,40,17,"moss"]]);
    beech(746,542,1.6,98,[6,-3,29],[[11,-10,39,16,"red"],[-12,3,35,18,"clay"],[3,5,46,13,"sun"]]);
    beech(913,508,2.03,43,[8,2,24],[[15,3,29,17,"moss"],[-9,9,35,18,"patina"],[6,-9,44,16,"moss"]]);
    beech(965,569,2.2,-13,[5,1,26],[[-16,-9,36,16,"moss"],[13,-4,39,16,"lime"],[-3,10,48,15,"moss"]]);
    beech(999,454,1.56,5,[4,2,20],[[10,5,32,17,"tea"],[-16,-3,24,16,"redTile"],[-6,0,44,18,"red"]]);
    beech(1066,526,1.91,85,[7,1,17],[[12,9,26,17,"gold"],[-12,0,20,16,"tea"],[-1,-8,36,19,"sun"]]);
    beech(1051,290,.97,-44,[3,2,11],[[-13,6,18,16,"gold"],[1,2,25,17,"sun"],[16,-6,19,15,"tea"]]);
    beech(1129,407,1.64,66,[4,-2,16],[[-13,-9,28,15,"moss"],[13,-7,27,17,"lime"],[-1,7,35,17,"moss"]]);
    beech(1193,466,1.87,81,[-7,0,21],[[-14,7,29,16,"clay"],[11,-7,29,18,"tea"],[-4,-8,44,18,"red"]]);
    beech(1264,287,1.6,23,[5,-3,26],[[15,4,31,15,"red"],[-9,7,34,16,"sun"],[3,-9,46,16,"gold"]]);
    beech(1339,315,2.06,65,[-3,7,23],[[-13,0,31,17,"moss"],[15,-3,30,16,"patina"],[3,10,43,18,"moss"]]);
    beech(1312,220,1.47,149,[3,0,14],[[9,4,28,18,"redTile"],[-14,-8,23,16,"red"],[-3,8,18,14,"clay"]]);

    // 岩の向こうは背の低いニレに変わり、湿った窪地にだけ深い緑が残る。
    beech(555,1024,1.98,101,[10,4,14],[[-12,3,15,17,"redTile"],[15,-1,20,14,"clay"],[1,8,24,14,"red"]]);
    beech(621,1054,1.84,59,[-6,1,25],[[-15,1,32,16,"moss"],[15,-8,25,15,"gold"],[3,6,40,18,"lime"]]);
    beech(692,983,1.45,-14,[8,3,11],[[15,7,14,13,"moss"],[0,-7,22,17,"moss"],[-13,7,15,14,"lime"]]);
    beech(862,821,2.02,56,[-6,3,13],[[4,8,19,18,"patina"],[-14,-6,23,13,"moss"],[14,-8,18,13,"lime"]]);
    beech(910,796,1.55,128,[0,1,18],[[11,-4,28,19,"moss"],[-14,0,20,18,"patina"]]);
    beech(1010,736,1.81,128,[-1,-1,8],[[-16,-1,11,12,"tea"],[1,1,19,18,"red"],[16,-3,13,13,"redTile"]]);
    beech(1146,629,1.96,-7,[-3,7,15],[[-15,2,17,14,"lime"],[13,3,22,15,"moss"],[3,-9,30,16,"moss"]]);
    beech(1211,598,1.8,110,[1,4,12],[[16,0,17,13,"sun"],[0,1,23,18,"gold"],[-13,3,12,13,"tea"]]);
    beech(1240,353,1.43,133,[6,2,19],[[-11,11,21,17,"red"],[-2,-9,37,16,"sun"],[14,9,30,16,"tea"]]);
    beech(1303,396,1.97,8,[-3,4,14],[[-10,10,19,19,"moss"],[13,-7,24,15,"patina"]]);
    beech(1360,18,1.32,107,[0,-3,28],[[12,1,34,15,"moss"],[-15,3,39,16,"patina"],[6,3,45,17,"moss"]]);
    beech(1287,38,1.12,-27,[8,3,12],[[16,4,17,12,"moss"],[4,-6,19,17,"gold"],[-12,1,14,14,"tea"]]);

    // 風で倒れた幹。山道の折り返しの内側に枝のない先端がのぞく。
    set("ramaje",288,277,1.05,58,[
      rod(-27,-4,4,16,1,6,4,"wood"),rod(17,1,6,28,3,9,3.5,"umber"),
      rod(-18,-2,6,-10,-13,11,2,"umber"),rod(5,0,6,11,9,18,1.6,"wood"),
      rod(11,8,18,16,11,21,1.2,"wood"),rod(13,3,7,25,14,8,2,"wood"),
      oval(-19,6,4,11,8,5,"moss"),oval(-8,11,5,10,7,5,"lime"),
      oval(1,-5,4,9,4,3,"moss")]);
    set("raices",681,377,1.5,87,[
      rod(-20,2,3,4,0,8,4,"umber"),rod(4,1,7,20,0,26,4,"wood"),
      rod(9,0,10,18,10,17,2,"wood"),rod(-2,0,6,-8,-6,19,2,"umber"),
      oval(-16,-7,7,14,9,6,"moss"),oval(-5,-13,4,13,9,4,"lime"),
      oval(14,5,8,16,8,7,"tea"),oval(18,12,7,10,8,6,"sun")]);
    set("roca-estriada",527,512,1.63,-18,[
      box(-8,-3,6,22,17,7,"stoneShade",6),box(-9,-8,12,20,9,6,"sandstoneGray",4),
      box(-13,-10,17,14,7,3,"steel",3),box(12,9,5,15,11,6,"slate",5),
      box(18,7,10,9,8,3,"sandstoneGray",3),oval(-23,13,4,11,8,4,"moss")]);
    set("lajas",598,619,2.03,-29,[
      box(5,-8,6,22,9,6,"stoneShade",4),box(9,-8,13,16,7,4,"steel",3),
      box(-11,4,5,20,8,6,"sandstoneGray",6),box(-16,14,4,13,5,4,"slate",3),
      rod(8,15,4,21,-6,17,4,"stoneShade"),oval(20,-19,3,13,7,5,"moss")]);
    set("canchal",585,285,1.05,23,[
      box(-11,2,5,13,10,5,"stoneShade",4),box(-13,4,9,8,5,3,"sandstoneGray",3),
      oval(8,-8,5,11,9,6,"moss"),oval(18,0,4,13,9,4,"lime"),
      oval(-4,9,5,8,7,5,"moss"),rod(15,1,3,21,-3,12,1,"gold")]);
    set("ladera",855,319,1.23,-15,[
      box(10,-1,4,19,12,5,"slate",4),box(15,-4,9,13,8,4,"steel",4),
      box(-10,5,5,11,8,5,"patina",4),oval(-18,1,6,16,10,8,"moss"),
      oval(-5,10,3,13,10,4,"lime"),oval(-15,-8,7,8,6,7,"tea")]);
    set("piedras",132,-262,1.08,39,[
      box(6,0,5,17,13,5,"sandstoneGray",4), box(11,-4,10,11,10,4,"slate",4),
      box(-8,5,3,11,6,3,"steel",3),oval(-21,-7,6,13,8,6,"moss")]);
    set("arbusto",417,-227,.96,55,[
      rod(-17,0,1,-25,-3,14,1.2,"umber"),rod(-12,0,0,-4,-12,18,1,"wood"),
      oval(-14,0,9,17,10,8,"moss"),oval(-3,-8,14,13,10,9,"lime"),
      oval(13,-3,8,14,8,8,"moss"),oval(18,7,4,11,7,4,"tea")]);

    const sparkles=new WeakMap();
    function paintMotion(ctx,view,time){
      if(time==null) return;
      let marks=sparkles.get(view);
      const mask=ground.waterMask(ctx,view), dot=fieldSeaPixel(view,mask);
      if(!marks){
        marks=[];
        const side=cell*view.scale;
        for(let r=0,y=0;y<view.height;r++){
          const end=Math.min(view.height,Math.round((r+1)*side)), cy=(y+end)>>1;
          for(let c=0,x=0;x<view.width;c++){
            const right=Math.min(view.width,Math.round((c+1)*side)), cx=(x+right)>>1;
            if(mask[view.width*cy+cx]&&hash(r,c>>2)>.68){
              const t=hash(r>>1,c>>4);
              marks.push([cx,cy,r*3.8+c*.21+1.4*Math.sin(c*.07+r),1.4+t*1.3]);
            }
            x=right;
          }
          y=end;
        }
        sparkles.set(view,marks);
      }
      ctx.save();
      ctx.fillStyle="#ebffff";
      for(const [x,y,phase,speed] of marks){
        const light=Math.sin(phase-time*speed);
        if(light<.58) continue;
        ctx.globalAlpha=(light-.58)*.89;
        dot(ctx,x,y);
      }
      ctx.restore();
    }
    return {...scene, name:this.name, description:this.description, terrain:ground, hasMotion:true,paintMotion,
      drawEnemyFort(ctx,x,y,scale){stamp(ctx,"spegazzini",x,y,scale*fortScale);}};
  }

  const fort=refuge();
  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:14, place:"アルゼンチン",
    name:"スペガッツィーニ氷河と秋の展望路",
    site:"サンタクルス州・ロス・グラシアレス国立公園、アルヘンティーノ湖の氷河湾",
    landmark:"スペガッツィーニ山小屋",
    description:"アルヘンティーノ湖に、青い氷の壁がそびえる。秋には湖畔の森が赤や黄色に染まり、岩場の遊歩道をたどると、氷河を間近に望むデ・アゴスティーニ展望台に着く。",
    terrain,fort,fortScale,build,
    sources:[
      ["Fabián Duca・2024年4月の一般玄関｜濃い軒と柱、白い軒裏、横板壁と窓枠","https://commons.wikimedia.org/wiki/File:Refugio_Spegazzini.png"],
      ["Solo Patagonia｜スペガッツィーニ上陸地の位置と森の道","https://solopatagonia.com/base-spegazzini/"],
      ["Mapcarta・OpenStreetMap｜山小屋の位置","https://mapcarta.com/es/N7080656185"],
      ["Mapcarta・OpenStreetMap｜山小屋脇の氷河展望地点","https://mapcarta.com/es/N12113052063"],
      ["Mapcarta・OpenStreetMap｜湾の沖にある氷河の位置","https://mapcarta.com/es/N5225717421"],
      ["Solo Patagonia｜主室のパノラマ窓とテラスへの出入口","https://solopatagonia.com/refugio-spegazzini/"],
      ["Solo Patagonia｜別室の増築と氷河を望む窓","https://solopatagonia.com/ampliacion-del-refugio-spegazzini/"],
      ["El Mediador｜建設時に計画された氷壁に向く大窓","https://elmediadortv.com.ar/contenido/10594/pronta-inauguracion-de-un-complejo-turistico-en-paque-nacional-los-glaciares"],
      ["アルゼンチン官報 34.033号18頁｜森、湖、山の三つの道と休憩所","https://otslist.boletinoficial.gob.ar/ots/download/07467c1bfc02bad883702443473dd308e1973661d9cdf5415f5c57c48bd417d0/0/#page=18"],
      ["Turismo Calafate｜平坦な森の道と山道の分岐","https://turismocalafate.com/excursiones/todo-glaciares/"],
      ["Solo Patagonia｜解説板の並ぶ自然観察路","https://solopatagonia.com/un-dia-en-la-base-spegazzini/"],
      ["アルゼンチン国立公園局｜デ・アゴスティーニ展望路の開通","https://www.argentina.gob.ar/noticias/se-inauguraron-nuevas-pasarelas-al-mirador-de-agostini-en-el-parque-nacional-los-glaciares"],
      ["Visit Argentina｜展望台まで続く湖岸350mの歩廊","https://argentina.travel/prensa/novedades/el-parque-nacional-los-glaciares-tiene-un-nuevo-mirador"],
      ["Solo Patagonia｜岩上の展望台、金属の床と打ち上げられた氷塊","https://solopatagonia.com/miradores-spegazzini/"],
      ["El Diario Web 2024年12月19日号10頁｜黒い金属手すりと背景の山","https://www.eldiarioweb.com/pdf/19-12-2024.pdf#page=10"],
      ["ラプラタ国立大学・氷河収支研究｜三つの源流と氷壁の高低差","https://sedici.unlp.edu.ar/bitstream/handle/10915/162576/Documento_completo.pdf-PDFA.pdf?isAllowed=y&sequence=1#page=2"],
      ["Solo Patagonia・国立公園ガイド20～21頁｜割れた氷の塔と水面の破片","https://solopatagonia.com/wp-content/uploads/2026/07/Guia-del-Parque-Nacional-Los-Glaciares-Solo-Patagonia.pdf#page=21"],
      ["AroundUs｜氷の灰色の縁と青い割れ目","https://es.aroundus.com/p/4163206-glaciar-spegazzini"],
      ["国立公園局・スペイン語版案内6頁｜湿った森に残る常緑樹","https://www.argentina.gob.ar/sites/default/files/2019/06/folleto_informacion_gral_pnlg_espanol_2024.pdf#page=6"],
      ["Solo Patagonia｜レンガの高木、曲がるニレと湖岸の石","https://solopatagonia.com/bosque-andino-patagonico-lengas-y-nires/"],
      ["国立公園局｜秋の黄葉、赤い林と青緑の湖","https://www.argentina.gob.ar/parquesnacionales/patagonia-austral/parque-nacional-los-glaciares/panoramica"]
    ]
  },16*fortScale));
})();
