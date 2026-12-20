"use strict";
(() => {
const el = id => document.getElementById(id);
const c = el("world").getContext("2d");
c.imageSmoothingEnabled = false;
const {sin,cos,PI,round} = Math;
const clamp = t => Math.max(0,Math.min(1,t));
const ease = t => 1-(1-clamp(t))**3;
const colors = {r:"#c4e9ff",sr:"#66ffdb",ssr:"#ffd25a"};
const audio = TwilightAudio;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function rect(x,y,w,h,color){
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function poly(color,...a){
  c.fillStyle=color;
  c.beginPath();
  for(let i=0;i<a.length;i+=2)c.lineTo(round(a[i]),round(a[i+1]));
  c.fill();
}
function disc(x,y,r,col){
  for(let j=-round(r);j<=r;j++){
    const w=round(Math.sqrt(Math.max(0,r*r-j*j)));
    rect(x-w,y+j,w*2+1,1,col);
  }
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");
  rect(x-r,y-r,r*2,r*2,g);
}
function line(x,y,u,v,col){
  c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
let seed=73;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function landscape(){
  const grad=c.createLinearGradient(0,0,0,255);
  ["#13244a","#484476","#ae5c7a","#ff9264","#ffdc8c"].forEach((v,i)=>grad.addColorStop(i/4,v));
  rect(0,0,640,260,grad);
  glow(417,184,184,"#ffac52cc");
  disc(417,185,42,"#fff6be");
  for(let i=0;i<100;i++)rect(rand()*640,rand()*94,1,1,"#ffedcc88");
  // Long, backlit cloud banks
  for(const [x,y,w,h,col] of [[32,87,180,49,"#533e67"],[570,110,118,33,"#975274"],[216,151,100,22,"#be6073"],[30,195,160,32,"#cf6970"],[605,48,149,33,"#37355b"],[550,178,85,20,"#df7270"]]){
    for(let j=0;j<46;j++){
      const dx=(rand()*2-1)*w, height=(1-Math.abs(dx/w))*h*rand();
      const width=rand()*45+6;
      for(let k=-width;k<width;k+=2){
        const rise=height*Math.sqrt(1-(k/width)**2);
        rect(x+dx+k,y-rise,2,rise+1,col);
      }
      rect(x+dx-width,y+rand()*7,width*2,1,"#ff996e66");
    }
  }
  for(let i=0;i<55;i++)rect(rand()*640,114+rand()*95,rand()*82+10,rand()*2+.5,"#ffb07377");
  for(let j=0;j<3;j++){
    let n=0;
    for(let x=0;x<640;x+=2){
      n=n*.95+rand()*4-2;
      const y=205+j*15+n+sin(x*.045+j)*5+sin(x*.012+3)*12;
      rect(x,y,2,264-y,["#ae5866","#673d5c","#352a4b"][j]);
    }
  }
  const dark="#181c36";
  for(let x=0;x<640;x+=3){
    const h=rand()*9;
    rect(x,252-h,3,h+5,dark);
    if(rand()<.22)rect(x,251,1,1,"#ffb467");
  }
  for(const x of [0,73,520,595]){
    poly(dark,x,253,x,234,x+37,223,x+74,234,x+74,254);
    rect(x+5,238,62,3,"#d77956");
    for(let k=0;k<62;k+=5)rect(x+5+k,238,2,4,dark);
  }
  // Air traffic control tower and radio mast
  rect(562,184,15,62,dark);
  rect(562,194,3,32,"#60354a");
  poly(dark,556,192,550,174,589,174,583,192);
  rect(555,177,29,6,"#ffb161");
  for(let i=0;i<5;i++)rect(557+6*i,177,2,6,dark);
  rect(548,172,43,3,dark);rect(561,168,14,5,dark);
  rect(568,142,1,30,dark);rect(578,156,1,16,dark);
  for(const x of [34,172,503,623]){
    rect(x,199,2,58,dark);rect(x-5,198,12,4,dark);
    rect(x-4,199,10,2,"#fff4bc");glow(x,200,14,"#ffa347a0");
  }
  rect(0,255,640,105,"#171a31");
  poly("#37304a",277,255,363,255,640,321,640,360,0,360,0,321);
  for(let i=0;i<390;i++)rect(rand()*640,256+rand()*104,rand()*61,rand()*1.8,"#100f2b44");
  for(const sign of [-1,1]){
    const x=320+sign*36;
    poly("#aa7780",x,255,x+sign*2,255,x+sign*310,338,x+sign*310,346);
    for(let j=1;j<=11;j++){
      const d=j*j*.67,u=x+sign*d*4;
      rect(u,256+d,1+j*.55,1+j*.14,"#ffe495");
      glow(u,256+d,3+j,"#ff912b88");
      rect(u,259+d,1,d*.25,"#ffae4833");
    }
  }
  for(let j=1;j<=5;j++){
    const y=255+4*j*j;
    poly("#866378",320-j,y,320+j,y,320+j*1.6,y+j*3,320-j*1.6,y+j*3);
  }
  const bg=document.createElement("canvas");
  bg.width=640;bg.height=360;bg.getContext("2d").drawImage(c.canvas,0,0);
  return bg;
}
const bg=landscape();
const sparks=Array.from({length:110},()=>[rand()*PI*2,rand(),rand()]);
const sprite=document.createElement("canvas");
const lightLayer=document.createElement("canvas");
const whiteout=el("whiteout");
const fanSlope=Math.tan(2*Math.atan(140/270));
const thinStart=1,broadStart=1.38,spreadStart=1.62,whiteStart=2.04,whiteDuration=.23;
let rays=[];
function scatterRays(){
  // Sample once per opening so a lit shaft keeps its direction across frames.
  const count=Math.ceil((whiteStart+whiteDuration-thinStart)/.026);
  const interval=(whiteStart+whiteDuration-thinStart)/count;
  const slots=Array.from({length:count},(_,i)=>2*(i+.18+Math.random()*.64)/count-1);
  for(let i=slots.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [slots[i],slots[j]]=[slots[j],slots[i]];
  }
  return slots.map((direction,i)=>({
    direction,start:thinStart+(i+Math.random()*.65)*interval,
    duration:.105+Math.random()*.065,thickness:.5+Math.random()*.3
  }));
}
function stackRays(pixels,model,depth,pad,floor,baseRadius,time,view){
  const {data,width}=pixels;
  for(const ray of rays){
    const p=ease((time-ray.start)/ray.duration);
    if(!p)break;
    for(let dz=0;dz<=80*p/view.vertical;dz++){
      const z=floor+dz,row=model.floor-z;
      if(row<0)break;
      const center=ray.direction*(baseRadius+dz*view.vertical*fanSlope);
      const span=Math.max(ray.thickness*(1+dz*view.vertical*.012),Math.abs(ray.direction*fanSlope)*.5);
      for(let dx=Math.ceil(center-span);dx<=center+span;dx++){
        const sx=model.frameHalf+dx;
        if(sx>=0&&sx<sprite.width&&depth[row*sprite.width+sx]>view.pitch*z)continue;
        const k=(row*width+sx+pad)*4;
        data[k]=255;
        data[k+1]=248;
        data[k+2]=166;
        data[k+3]=Math.max(data[k+3],235*p);
      }
    }
  }
}
function crateLight(model,angle,depth,x,y,w,h,frame,time,view){
  const pad=Math.ceil((model.floor+20*view.pitch)*view.vertical*fanSlope+16-model.frameHalf);
  const width=sprite.width+2*pad,height=sprite.height;
  if(lightLayer.width!==width||lightLayer.height!==height){
    lightLayer.width=width;lightLayer.height=height;
  }
  const ctx=lightLayer.getContext("2d");
  const pixels=ctx.createImageData(width,height);
  const a=angle*PI/180,cs=cos(a),sn=sin(a);
  const rise=clamp((time-.925)/.09);
  const beamHeight=3+77*ease((time-broadStart)/(spreadStart-broadStart))/view.vertical;
  const slope=view.vertical*fanSlope*ease((time-spreadStart)/(whiteStart-spreadStart));
  const floor=frame===1?12:11;
  // Project light from the inner floor with the same pitch and depth test as drawStack.
  for(let row=0;row<height;row++){
    for(let col=0;col<width;col++){
      const sx=col-pad,dx=sx-model.frameHalf;
      const front=sx>=0&&sx<sprite.width?depth[row*sprite.width+sx]:-Infinity;
      for(let dy=-20;dy<=20;dy++){
        const z=model.floor-row+view.pitch*dy;
        const dz=z-floor;
        if(dz<0||dz>beamHeight||dy+view.pitch*z<front-.2)continue;
        const root=dx-Math.sign(dx)*Math.min(Math.abs(dx),dz*slope);
        const edge=Math.max(Math.abs(root*cs+dy*sn),Math.abs(dy*cs-root*sn));
        if(edge>(frame===1?7:10))continue;
        const i=(row*width+col)*4;
        pixels.data[i]=255;
        pixels.data[i+1]=210;
        pixels.data[i+2]=90;
        pixels.data[i+3]=0xab*rise;
        break;
      }
    }
  }
  if(frame>=2)stackRays(pixels,model,depth,pad,floor,10*(Math.abs(cs)+Math.abs(sn)),time,view);
  ctx.putImageData(pixels,0,0);
  const extra=round(pad*w/sprite.width);
  c.drawImage(lightLayer,x-extra,y,w+2*extra,h);
  if(frame>=2){
    c.save();
    c.globalCompositeOperation="lighter";
    c.globalAlpha=clamp((time-1)/.2);
    const cx=x+w/2,cy=y+(model.floor-floor)*h/sprite.height;
    glow(cx,cy,34,"#fff3bd");
    glow(cx,cy,30+125*clamp((time-broadStart)/(whiteStart-broadStart))**2,"#ffcf6599");
    c.restore();
  }
}
function crate(x,y,w,angle,tier="r",frame=-1,time=0,lookDown=0){
  const view=TwilightModels.camera(lookDown);
  const id=frame<0?"supply_crate_"+tier:GachaStageModels.openFrameIds(tier)[frame];
  const base=GachaStageModels.getSprite(id);
  let model=view.project(base);
  const q=w/(2*base.frameHalf+1),v=q*view.vertical;
  const lit=tier==="ssr"&&frame>=1;
  if(lit&&view.step){
    // Leave room above the lid for the rays in the foreshortened view.
    const extra=Math.max(0,Math.ceil(80/view.vertical)-model.floor);
    model={...model,floor:model.floor+extra,frameHeight:model.frameHeight+extra};
  }
  const depth=view.engine.drawStack(sprite,model,angle,{depth:lit||!!view.step,surface:frame<0&&!!view.step});
  const bounds=[round(x-sprite.width*q/2),round(y+v*(base.floor-base.frameHeight/2-model.floor)),
    round(sprite.width*q),round(sprite.height*v)];
  c.drawImage(sprite,...bounds);
  if(lit)crateLight(model,angle,depth,...bounds,frame,time,view);
  if(time<TwilightModels.unpack.end)TwilightModels.wrap(c,x,y,w,angle,time,view);
}
const canopies=new Map();
const chuteEngine=createCharacterSprites(.32);
const shroudAnchors=[];
function stripedChute(){
  const {recipe,bounds}=GachaStageModels.MODELS.cargo_chute_ssr;
  const shape=recipe.filter(part=>{
    const [kind,x,y,z,,,endZ]=part.split(" ");
    if(kind!=="l"||endZ!=="10")return true;
    shroudAnchors.push([+x,+y,+z]);
    return false;
  }).join(";");
  const base=chuteEngine.sculpt(shape,1,1,bounds);
  const stripe=chuteEngine.sculpt(shape.replaceAll(" gold"," red"),1,1,bounds);
  // Colour alternating fabric panels in model space so they turn with the ribs.
  const {area,width,halfWidth,halfDepth,data}=base;
  for(let i=36*area;i<data.length;i++){
    if(!data[i])continue;
    const x=i%width-halfWidth,y=Math.floor(i%area/width)-halfDepth;
    if(cos(6*Math.atan2(y,x))>.3)data[i]=stripe.data[i];
  }
  return base;
}
const canopy=stripedChute();
function parachute(x,y,s,tilt,box="ssr",lookDown=0){
  const view=TwilightModels.camera(lookDown);
  const angle=Math.min(356,344+round(tilt*68));
  const canopyView=TwilightModels.camera(-1);
  const key=canopyView.step*360+angle;
  const dome=canopyView.project(canopy);
  if(!canopies.has(key)){
    const art=document.createElement("canvas");
    canopyView.engine.drawStack(art,dome,angle);
    canopies.set(key,art);
  }
  const art=canopies.get(key);
  const canopyWidth=208;
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt);
  crate(0,0,114,angle,box,-1,0,lookDown);
  const joint=TwilightModels.suspension(c,114,angle,view);
  const v=146/art.width;
  // Project the rim anchors, then stroke the cords at a constant canvas width.
  const a=angle*PI/180;
  c.beginPath();
  for(const [rx,ry,rz] of shroudAnchors){
    const lateral=rx*cos(a)-ry*sin(a);
    const depth=rx*sin(a)+ry*cos(a);
    c.moveTo(0,joint-5*v);
    c.lineTo(lateral*canopyWidth/art.width,joint+(4-rz+depth*canopyView.pitch)*v);
  }
  c.lineWidth=1/s;
  c.strokeStyle="#000";
  c.stroke();
  c.drawImage(art,-canopyWidth/2,joint-(dome.floor-4)*v,canopyWidth,art.height*v);
  c.restore();
}
function plane(x,y,s,bank,t){
  c.save();c.translate(x,y);c.rotate(bank);c.scale(s,s);
  const ink="#15182e";
  poly(ink,-6,-2,-113,-11,-115,-15,-57,-13,-17,-15,0,-11,18,-15,110,-12,114,-8,10,-2);
  poly("#35304a",-4,-11,-1,-42,3,-42,6,-10);
  rect(-36,-24,72,3,ink);
  for(const i of [-68,-35,35,68]){
    disc(i,-6,7,ink);disc(i,-6,16,"#18152c44");
    const a=t*44+i;
    for(let j=0;j<4;j++)line(i,-6,i+cos(a+j*PI/2)*16,-6+sin(a+j*PI/2)*16,"#19152dbb");
    rect(i-2,-7,4,3,"#a06360");
  }
  disc(0,0,16,ink);rect(-11,-10,22,4,"#a76462");rect(-1,-10,2,4,ink);
  for(const i of [-18,18]){glow(i,-5,15,"#ffb545");rect(i-1,-6,3,2,"#ffffeb")}
  rect(-115,-14,3,2,"#ff3928");rect(111,-12,3,2,"#70fff9");
  c.restore();
}
// Each pallet stays in the same slot from deployment to the manifest.
const slots=Array.from({length:10},(_,i)=>({
  x:97.3+i%5*111.36,y:i<5?115:230,
  delay:(i<5?.36:0)+[.06,.18,0,.24,.12][i%5],
}));
function planLandings(n){
  if(n===1){
    slots[0].duration=1.5+Math.random()*.3;
    return;
  }
  // Shuffle arrival times only. The slot order also determines the reveal order.
  const remaining=slots.slice();
  let arrival=2.36+Math.random()*.10;
  while(remaining.length){
    const [slot]=remaining.splice(Math.floor(Math.random()*remaining.length),1);
    slot.touchdown=arrival;
    arrival+=.095+Math.random()*.115;
  }
}
function apron(p){
  if(!p)return;
  c.save();
  c.globalAlpha=p;
  const y=round(255-255*p);
  c.drawImage(bg,0,255,640,105,0,y,640,360-y);
  const dusk=c.createLinearGradient(0,y,0,360);
  dusk.addColorStop(0,"#d5795866");dusk.addColorStop(1,"#0f1022cb");
  rect(0,y,640,360-y,dusk);
  const shadow=c.createLinearGradient(0,y,0,y+88);
  shadow.addColorStop(0,"#0b1228eb");shadow.addColorStop(1,"#0b122800");
  rect(0,y,640,88,shadow);
  for(const {x,y} of slots){
    for(const dx of [-1,1])for(const dy of [-1,1]){
      rect(x+dx*47,y+dy*48,-dx*12,2,"#ffd8919c");
      rect(x+dx*47,y+dy*48,2,-dy*9,"#ffd8919c");
    }
  }
  c.restore();
}
const release=.24,landedWidth=98;
const chuteScale=p=>(24+20*p)/114;
function finalDrop(x,y,remaining,rarity,lookDown=0){
  const drop=clamp(1-remaining/release);
  const fall=drop*(.5+.5*drop);
  crate(x,y-36*(1-fall),44+(landedWidth-44)*fall,344-12*fall,rarity,-1,0,lookDown);
}
function fleet(t){
  const transition=clamp((t-1.92)/.46);
  apron(transition);
  let done=true;
  for(const [i,slot] of slots.entries()){
    const {x,y,delay,touchdown}=slot;
    const age=t-delay;
    const remaining=touchdown-t;
    const p=clamp(age/(touchdown-delay-release));
    const lookDown=p*p*(3-2*p)-1;
    if(remaining>0)done=false;
    if(age<0)continue;
    const wind=sin(age*4+i*.5)*(1-p);
    const u=x+(320-x)*.22*(1-p)**2+wind*13;
    // Leave the final stretch of descent for the individual drop into the slot.
    const v=-20+(y-16)*p*(i<5?.55+.45*p:1);
    if(!slot.deployed){audio.playStickDrop(i);slot.deployed=true}
    c.save();
    const close=clamp(1-remaining/.5);
    c.globalAlpha=(.2+.8*close)*transition;
    glow(x,y+24,22+20*close,"#0e091bd9");
    c.restore();
    if(remaining>release){
      parachute(u,v,chuteScale(p),wind*.21,results[i].item.rarity,lookDown);
    }else if(remaining>0){
      finalDrop(x,y,remaining,results[i].item.rarity);
    }else{
      if(!slot.landed){audio.playDropLand(i);slot.landed=true}
      const q=clamp(-remaining/.26);
      for(let j=0;j<12;j++){
        const [a,k]=sparks[i*9+j];
        if(q<1)disc(x+cos(a)*(16+30*q),y+22-14*k*sin(PI*q),3*(1-q),"#ffd39a77");
      }
      crate(x,y-5*sin(q*PI)*(1-q),landedWidth,332,results[i].item.rarity);
      if(q<1)done=false;
    }
  }
  if(done)enter("land");
}
function pallets(first,opacity=1){
  c.save();c.globalAlpha=opacity;
  for(let i=first;i<10;i++){
    const {x,y}=slots[i];
    glow(x,y+22,44,"#040715ce");
    glow(x,y+12,62,"#ffab5044");
    crate(x,y,landedWidth,332,results[i].item.rarity);
  }
  c.restore();
}
const approachDuration=.72;
let returnFromOpen=false;
let phase, start, results, tier, shown, lastCue, count;
const message=el("message"), action=el("action"), grid=el("grid");
function enter(next){
  returnFromOpen=next==="single"&&phase==="open";
  whiteout.style.opacity=0;
  phase=next;start=performance.now();lastCue=-1;
  el("intro").hidden=next!=="idle";
  el("dock").hidden=!["idle","summary","single"].includes(next);
  el("skip").hidden=!["flight","land","open","final"].includes(next);
  grid.hidden=next!=="summary";
  action.hidden=next!=="final";
  message.className="";
  message.textContent="";
  if(next==="flight"){
    shown=0;
    for(const slot of slots)slot.deployed=slot.landed=false;
    audio.playRequest();
    audio.playFlyover();
  }
  if(next==="land"&&count===1)audio.playDropLand();
  if(next==="open"){
    tier=results[shown].item.rarity;
    if(tier==="ssr")rays=scatterRays();
    audio.playLid(tier,{thinStart,broadStart,spreadStart,whiteStart});
  }
  if(next==="summary"){
    audio.playSummary();
    grid.replaceChildren();
    message.className="manifest";
    results.forEach(addCard);
    message.textContent=["ssr","sr","r"].map(r=>Supplies.RARITY_META[r].label+" × "+results.filter(v=>v.item.rarity===r).length).join("　／　");
  }
  if(next==="final"||next==="single"){
    const {item,guaranteed}=results[shown];
    message.style.setProperty("--ink",colors[item.rarity]);
    message.className="hero";
    const slot=count===10?"　/　"+(shown+1)+"枠目"+(guaranteed?" 確定":""):"";
    message.innerHTML='<b>'+item.rarityLabel+slot+'</b>'+item.name+'<p>'+item.shortEffect+'</p>';
    action.textContent=guaranteed?"10連の結果を見る":"次の箱へ";
    audio.playReveal(item.rarity,shown);
  }
  if(!action.hidden)action.focus({preventScroll:true});
}
function addCard({item,guaranteed}){
  const card=document.createElement("article");
  card.style.setProperty("--ink",colors[item.rarity]);
  card.style.setProperty("--tint",colors[item.rarity]+"55");
  card.innerHTML='<span>'+item.rarityLabel+(guaranteed?" ・ 確定":"")+'</span><canvas></canvas><strong>'+item.name+'</strong>';
  grid.append(card);
  GachaItemModels.paint(card.querySelector("canvas"),item.id);
}
function draw(n){
  const items=Supplies.draw(supplySession,n);
  refreshSupply();
  if(!items.length)return;
  count=n;
  planLandings(n);
  results=items;
  audio.stopAll();
  shown=0;
  tier=results[0].item.rarity;
  GachaStageModels.warmOpenFrames(tier);
  if(reduced){enter(count===1?"single":"summary");return}
  enter("flight");
}
function advance(){
  if(phase==="final"){
    if(shown===9)enter("summary");
    else{
      shown++;
      enter("open");
    }
  }
}
function skip(){
  if(el("skip").hidden)return;
  audio.stopAll();enter(count===1?"single":"summary");
}
el("skip").onclick=skip;
el("one").onclick=()=>draw(1);
el("ten").onclick=()=>draw(10);
action.onclick=advance;
el("world").onclick=advance;
screenListen(window,"keydown",e=>{
  if(e.defaultPrevented||document.querySelector("dialog[open]"))return;
  if(e.key==="Escape"&&!e.repeat&&!el("skip").hidden){e.preventDefault();skip()}
  if(e.repeat && [" ","Enter"].includes(e.key))e.preventDefault();
},true);
function burst(t){
  for(let i=0;i<38;i++){
    const [a,v,k]=sparks[i];
    const age=t-.05-k*.15;
    if(age<=0)continue;
    const r=(120+v*214)*ease(age*1.22);
    const x=320+cos(a)*r,y=144+sin(a)*r*.59;
    const turn=age*7+a;
    c.save();
    c.globalAlpha=clamp(age*7)*clamp((1.66-t)*2.4);
    const size=round((4+6*k)*(.65+.35*sin(turn*1.6)));
    glow(x,y,size*2,"#ffbb4480");
    for(let n=-size;n<=size;n++){
      const w=round(size*.72*(1-Math.sqrt(Math.abs(n)/size))**2);
      rect(x-w,y+n,2*w+1,1,Math.abs(n)<2?"#fffdea":"#ffd766");
    }
    c.restore();
  }
}
const wingArt=document.createElement("canvas");
function wings(t){
  const p=ease((t-.06)*2.35);
  if(!p)return;
  const angle=65*(1-p)+9*sin(t*2.3);
  TwilightModels.paintWing(wingArt,angle);
  const scale=1.33;
  const halfSpan=61*scale*cos(angle*PI/180);
  for(const sign of [-1,1]){
    c.save();
    c.translate(320+sign*76,148);
    c.scale(sign,1);
    c.rotate((1-p)*.36);
    c.drawImage(wingArt,halfSpan-wingArt.width*scale/2,-wingArt.height*scale/2,
      wingArt.width*scale,wingArt.height*scale);
    c.restore();
  }
}
function halo(t,col){
  c.save();c.translate(320,145);
  for(let i=0;i<(tier==="r"?0:32);i++){
    c.rotate(PI/16);
    const a=sin(i*37+t*.55)*.08;
    poly(col+"18",0,0,370,a*370,370,a*370+12+i%5*6);
  }
  c.restore();
  glow(320,145,150,col+"99");
  if(tier==="ssr"){
    wings(t);
    return;
  }
  for(const [a,v,k] of sparks){
    const y=270-((v*250+t*22)%250);
    const x=320+cos(a)*k*280+sin(t+a)*6;
    const w=round(2*sin(4*t+a*25));
    if(w>0){rect(x-w,y,w*2+1,1,col);rect(x,y-w,1,w*2+1,"#fffbea")}
  }
}
function singleApproach(t){
  const u=clamp((t-.065)/(approachDuration-.065));
  return u*u*(3-2*u);
}
function drawAirfield(p){
  // Tilt the horizon up as the camera looks down towards the crate.
  const lift=round(148*p);
  c.drawImage(bg,0,-lift);
  if(lift)c.drawImage(bg,0,255,640,105,0,255-lift,640,105+lift);
  glow(568,142-lift,7,"#ff3838");rect(567,141-lift,3,2,"#ffad89");
}
let painted=-Infinity;
function frame(now){
  if(!reduced && now-painted<1000/60-1){
    requestAnimationFrame(frame);
    return;
  }
  painted=now;
  const t=reduced?2:(now-start)/1000;
  const col=colors[tier];
  c.save();
  if(phase==="land"&&count===1&&t<.25)c.translate(0,round(6*sin(t*80)*(1-t*4)));
  const approach=count===1&&phase==="land"?singleApproach(t):0;
  const tilt=count===1&&phase==="open"?1:approach;
  drawAirfield(returnFromOpen?1-ease(t/.46):tilt);
  if(phase==="idle"){
    const shade=c.createLinearGradient(0,0,440,0);
    shade.addColorStop(0,"#08112bd9");shade.addColorStop(1,"#10122900");
    rect(0,0,440,360,shade);
    plane(309+sin(t*.28)*25,89+cos(t*.32)*4,.31,-.14,t);
    parachute(598,188+sin(t)*4,.32,-.14);
    parachute(336,204+cos(t)*5,.4,.17);
    parachute(462+10*sin(t*.7),228+4*cos(t*1.4),1.02,.075*cos(t*.7));
  }else if(phase==="flight"){
    if(t<1.65){
      const z=1/(1-.6*t);
      plane(240+16*z+49*t,203-25*z,.29*z,-.12+t*.12,t);
    }
    if(count===10)fleet(t-1.45);
    else if(t>1.45){
      if(lastCue<0){audio.playStickDrop();lastCue=0}
      const remaining=slots[0].duration-(t-1.45);
      const p=clamp((t-1.45)/(slots[0].duration-release));
      const a=sin(p*PI*2)*(1-p);
      glow(320,266,22+32*clamp(1-remaining/.5),"#0b0c21bb");
      if(remaining>release)parachute(320+85*a,15+179*p**.81,chuteScale(p),.35*a,tier,-1);
      else finalDrop(320,230,remaining,tier,-1);
      if(remaining<=0)enter("land");
    }
  }else if(phase==="land"&&count===10){
    apron(1);
    pallets(0);
    if(t>.55)enter("open");
  }else if(phase==="land"||phase==="open"){
    const opening=phase==="open";
    const u=opening?t:0;
    if(!opening&&t<.7){
      for(const [a,v,k] of sparks){
        const x=320+cos(a)*(40+v*170*ease(t));
        disc(x,265-55*k*sin(t*4.4),round((1-t/.7)*6),"#ffc38666");
      }
    }
    c.save();
    c.globalAlpha=opening?1:approach;
    rect(0,0,640,360,"#040b2288");
    glow(320,209,136,opening?col+"bb":"#ffad4077");
    c.restore();
    if(opening){
      for(let i=0;i<36;i++){
        const a=i*PI/18;
        const d=160*(1-clamp(t/.86));
        line(320+cos(a)*d,200+sin(a)*d,320+cos(a)*(d+15),200+sin(a)*(d+15),col+"77");
      }
    }
    const zoom=count===10?ease(t/.42):1;
    if(zoom<1){
      apron(1-zoom);
      pallets(shown+1,1-zoom);
    }
    const p=opening?1:approach;
    const slot=slots[shown];
    const x=320+(slot.x-320)*(1-zoom);
    const y=230-81*p+(slot.y-149)*(1-zoom);
    const shake=sin(u*71)*u*3*clamp((1.08-u)/.22);
    const lookDown=count===10?0:p-1;
    const closeup=p*zoom;
    crate(x+shake,y+(opening?0:12*Math.abs(sin(t*17))*clamp(1-t*3)),landedWidth+(261-landedWidth)*closeup,332+12*closeup,tier,u<.86?-1:Math.min(4,Math.floor((u-.86)*15)),u,lookDown);
    if(!opening&&p===1)enter("open");
    if(opening&&t>.86){
      const d=clamp((t-.86)*3);
      if(tier==="ssr"){
        whiteout.style.opacity=clamp((t-whiteStart)/whiteDuration)**2;
        if(t>=whiteStart+whiteDuration+.07){
          enter(count===1?"single":"final");
          whiteout.style.opacity=1;
        }
      }else{
        glow(320,170,(tier==="sr"?100:58)*d+1,col+"99");
        if(t>1.2)enter(count===1?"single":"final");
      }
    }
  }else if(phase==="summary"){
    rect(0,0,640,360,"#050c21ba");
  }else{
    rect(0,0,640,360,"#03081bd9");
    if(t<.45&&whiteout.style.opacity>0)whiteout.style.opacity=1-ease(t/.45);
    else if(whiteout.style.opacity>0)whiteout.style.opacity=0;
    halo(t,col);
    const item=results[shown].item;
    GachaItemModels.paint(sprite,item.id,332+22*sin(t*1.2));
    const w=Math.min(180,163*sprite.width/sprite.height)*(1+.26*(1-ease(t*2)));
    const h=w*sprite.height/sprite.width;
    c.drawImage(sprite,320-w/2,134-h/2,w,h);
    if(tier==="ssr"&&t<1.66)burst(t);
    if(phase==="final"&&t>=(tier==="ssr"?1.7:1.15))advance();
  }
  c.restore();
  if(!reduced)requestAnimationFrame(frame);
}
enter("idle");
requestAnimationFrame(frame);
if(reduced)el("dock").addEventListener("click",()=>frame(performance.now()));
})();
