"use strict";

function createLevelEvolutionStage(root, renderer) {
  const $ = selector => root.querySelector(selector);
  const canvas = $("canvas"), c = canvas.getContext("2d");
  const {nameAt} = CharacterEvolution;
  const tau = Math.PI * 2, {sin, cos, round} = Math;
  const ramp = (t,a,b) => Math.max(0,Math.min(1,(t-a)/(b-a)));
  function ease(t,a,b) {
    const x = ramp(t,a,b);
    return x*x*(3-2*x);
  }
  let seed = 13579;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = Array.from({length:160}, () => [random(),random(),random(),random()]);
  let w, x, frames, result, actor, stage, target, level;
  function rect(color,l,y,b,h) {
    c.fillStyle = color;
    c.fillRect(round(l),round(y),round(b),round(h));
  }
  function oval(color,l,y,b,h) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(l,y,b,h,0,0,tau);
    c.fill();
  }
  function sparkle(l,y,r) {
    rect("#fff8bb",l-r,y,2*r+1,1);
    rect("#fff",l,y-r,1,2*r+1);
  }

  // Mountains are sampled in world coordinates so the valley stays centered.
  function valley(t, dawn) {
    const sky = c.createLinearGradient(0,0,0,230);
    sky.addColorStop(0,"#101924");
    sky.addColorStop(.45,"#203c51");
    sky.addColorStop(.8,"#478b93");
    sky.addColorStop(1,"#b0efd4");
    rect(sky,0,0,w,320);
    c.globalAlpha = dawn;
    const sun = c.createLinearGradient(0,48,0,224);
    sun.addColorStop(0,"#29365000");
    sun.addColorStop(.48,"#a36167");
    sun.addColorStop(.78,"#ffa662");
    sun.addColorStop(1,"#ffec9f");
    rect(sun,0,0,w,230);
    const sy = 222-45*dawn-41*ease(t,3.32,4.62);
    for(let i=0;i<24;i++) {
      const a = i*tau/24 + t*.022 + .34*ease(t,3.15,4.55);
      c.beginPath();
      c.moveTo(x,sy);
      c.lineTo(x+420*cos(a),sy+420*sin(a));
      c.lineTo(x+420*cos(a+.095),sy+420*sin(a+.095));
      c.fillStyle="#ffdb8320";
      c.fill();
    }
    oval("#ffcd7766",x,sy,78,78);
    oval("#ffdf8e",x,sy,70,70);
    oval("#fff3bd",x,sy,66,66);
    c.globalAlpha = 1;
    dust.forEach(([u,v,s,k],i) => {
      if(i<110) {
        c.globalAlpha=(.6+.38*sin(t*2+s*31))*(1-dawn*.7);
        rect("#e1fff9",u*w,v*152,1+k,1+k);
      } else {
        c.globalAlpha=.18+.32*s;
        const l=(u*(w+150)+t*(2+s*4))%(w+150)-100, y=100+v*104;
        rect(dawn>.5?"#ffcd93":"#86cfd2",l,y,12+s*62,1+k*3);
        rect("#fff4cc",l+8,y-1,32*k,1);
      }
    });
    c.globalAlpha=1;
    for(let i=0;i<w;i++){
      const d=i-x, edge=Math.min(1,Math.abs(d)/170);
      const ridge=207-edge*49+10*sin(d*.067)+4*sin(d*.17)+2*cos(d*.39);
      rect("#39516a",i,ridge,1,96);
      rect("#263b51",i,220-edge*40+8*sin(d*.049)+3*sin(d*.24),1,90);
      const bank=231-edge*26+4*cos(d*.08);
      rect("#162938",i,bank,1,100);
    }
    for(let i=0;i<w;i+=6){
      const d=i-x, h=5+14*dust[i%160][0];
      const bank=231-Math.min(1,Math.abs(d)/170)*26+4*cos(d*.08);
      for(let j=0;j<h;j+=2) rect("#162938",i-j*.22,bank-h+j,1+j*.44,4);
    }
    rect("#111d28",0,230,w,90);
    for(let i=-10;i<=10;i++) rect("#263747",x+i*31,234,25,1);
    // A stepped launch deck, with a recessed light strip.
    oval("#0d1720",x,227,125,18);
    oval("#405367",x,222,118,16);
    oval("#192732",x,221,117,15);
    oval(dawn>.5?"#ffac60":"#75dcca",x,218,116,15);
    oval("#273947",x,216,116,15);
    oval("#506779",x,215,103,13);
    oval("#20303d",x,215,100,12);
    for(let i=-3;i<=3;i++) rect("#0d1720",x+i*16-5,234,10,3);
  }

  // Keep a single scale across both forms and the full turn.
  function makeFrame(sprite,angle) {
    const img=document.createElement("canvas");
    renderer.drawStack(img,sprite,angle);
    const ctx=img.getContext("2d"), {width,height}=img;
    const pixels=ctx.getImageData(0,0,width,height).data;
    let top=height,bottom=0,left=width,right=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]){
      const col=(i>>2)%width,row=Math.floor((i>>2)/width);
      top=Math.min(top,row); bottom=Math.max(bottom,row);
      left=Math.min(left,col); right=Math.max(right,col);
    }
    return {img,bottom,span:Math.max(bottom-top+1,(right-left+1)*.72)};
  }
  const light = document.createElement("canvas");
  const mask = light.getContext("2d");
  function drawBody(img, box, t, evolved) {
    const halo = evolved ? 0 : ease(t,.35,1.67)*(1-ease(t,1.9,2.5));
    if(!halo) return c.drawImage(img,...box);

    // Tint only the occupied pixels of this rotation, preserving transparent gaps.
    if(light.width!==img.width) light.width=img.width;
    if(light.height!==img.height) light.height=img.height;
    mask.globalCompositeOperation="copy";
    mask.drawImage(img,0,0);
    mask.globalCompositeOperation="source-atop";
    mask.fillStyle="#dcfffa";
    mask.globalAlpha=halo*(.92-.34*Math.exp(-(((t-1.18)/.14)**2)));
    mask.fillRect(0,0,img.width,img.height);
    mask.globalAlpha=1;
    c.shadowColor="#52ffdf";
    c.shadowBlur=17*halo;
    c.drawImage(light,...box);
    c.shadowBlur=4*halo;
    c.shadowColor="#baffff";
    c.drawImage(light,...box);
  }

  function draw(t) {
    const rise=ease(t,.52,1.85), drop=ramp(t,2.59,3.08);
    const dawn=ease(t,2.75,3.36), sweep=ease(t,1.72,2.65);
    const impact=ramp(t,3.08,3.83);
    // A short recoil, then a victory hop with a turn toward the viewer.
    const hop=ramp(t,3.39,4.24);
    const lift=25*(rise-drop*drop)+6*sin(Math.PI*ramp(t,3.08,3.39))+88*hop*(1-hop);
    const charge=rise*(1-ease(t,2.46,3.08));
    const foot=215-lift;
    valley(t,dawn);
    oval("#0c1624bb",x,216,49-lift*.62,7-lift*.1);
    if(charge>0){
      const glow=c.createLinearGradient(0,42,0,217);
      glow.addColorStop(0,"#59ffec00");
      glow.addColorStop(1,"#78ffdfaa");
      c.globalAlpha=charge;
      rect(glow,x-62,42,124,175);
      for(const [u,v,s] of dust){
        const f=(v+t*(.4+s*.46))%1;
        rect("#c2fff8",x+(u-.5)*(176-81*f),214-155*f,1,1+s*8);
      }
      c.globalAlpha=1;
    }
    const pose=65*ease(t,3.15,3.91)-58*ease(t,3.91,4.58);
    const yaw=round((360*ease(t,.45,2.47)-26+pose)/3)*3;
    const size=Math.min(129,w*.49)/Math.max(...frames.map(f=>f.span));
    const seam=foot+8-160*sweep;
    for(const [i,f] of frames.entries()){
      if((i===0 && sweep===1)||(i===1 && sweep===0)) continue;
      if(f.angle!==yaw){
        f.current=makeFrame(f.sprite,yaw);
        f.angle=yaw;
      }
      const {img,bottom}=f.current;
      c.save();
      c.beginPath();
      if(i) c.rect(0,round(seam),w,320);
      else c.rect(0,0,w,round(seam));
      c.clip();
      drawBody(img,[round(x-img.width*size/2),round(foot-bottom*size),
        round(img.width*size),round(img.height*size)],t,i);
      c.restore();
    }
    if(sweep>0 && sweep<1){
      const r=81*Math.pow(sin(sweep*Math.PI),.25);
      rect("#6effd666",x-r,seam-4,2*r,9);
      rect("#ffffff",x-r,seam-1,2*r,3);
      sparkle(x-r,seam,5); sparkle(x+r,seam,5);
    }
    if(impact>0 && impact<1){
      c.globalAlpha=1-impact;
      for(let i=0;i<2;i++){
        c.beginPath();
        c.ellipse(x,215,36+impact*(210-i*52),7+impact*(35-i*11),0,0,tau);
        c.lineWidth=3-i*2; c.strokeStyle="#fff3ac"; c.stroke();
      }
      c.globalAlpha=1;
    }
    if(t>3.08) dust.forEach(([u,v,s,k],i)=>{
      const a=t-3.08;
      if(i<96 && a<2){
        const dx=(u-.5)*(75+360*a);
        const y=213-(65+253*v)*a+155*a*a;
        if(y<227 && Math.abs(dx)>40) {
          rect(["#ff9553","#fff7b8","#9deac9"][i%3],x+dx,y,1+3*Math.abs(sin(9*a+s*33)),2+k*3);
        }
      } else {
        const f=(u+a*.21)%1;
        c.globalAlpha=sin(f*Math.PI);
        const l=x+(i%2?1:-1)*(60+v*w*.45);
        if(i%8===0) sparkle(l,218-f*151,2);
        else rect("#ffe89a",l,218-f*151,s+1,s+1);
        c.globalAlpha=1;
      }
    });
    if(result!==(t>=3.08)) caption(t>=3.08);
    $("section").style.opacity=1-ease(t,2.55,3.07)+ease(t,3.48,4.19);
    $("section").style.transform="translateY("+(t<3.08?0:42*(1-ease(t,3.48,4.24)))+"%)";
  }

  function caption(done) {
    result=done;
    $("strong").textContent="Lv."+level;
    const oldName=nameAt(actor,stage);
    const newName=nameAt(actor,target);
    const name=done?newName:oldName;
    const heading=$("h1");
    const message=document.createElement("span");
    const subject=oldName+" は ";
    const resultText=newName+" に進化した！";
    heading.style.setProperty("--fit-line",82/(subject.length+resultText.length)+"cqw");
    heading.style.setProperty("--fit-pair",82/Math.max(subject.length,resultText.length)+"cqw");
    heading.parentElement.classList.toggle("evolution-intro",!done);
    if(done){
      const outcome=document.createElement("span");
      outcome.textContent=resultText;
      message.append(subject,outcome);
    }else{
      message.append(oldName,document.createElement("br"),"のようすが...");
    }
    heading.replaceChildren(message);
    $("small").textContent="第"+((done?target:stage)+1)+"形態";
    $("h2").textContent=name;
    $("h2").style.fontSize="min(6.4cqh,"+92/name.length+"cqw)";
    $("p").textContent=done?oldName+"から進化した！":"";
  }

  function prepare(unit, from, to, newLevel) {
    actor=unit;
    stage=from;
    target=to;
    level=newLevel;
    result=null;
    const sprites=evolutionSprites(unit,renderer);
    frames=[from,to].map(index=>{
      const sprite=sprites[index];
      const current=makeFrame(sprite,-27);
      return {sprite,current,span:current.span,angle:-27};
    });
  }
  function resize(){
    if(!root.clientHeight) return;
    w=canvas.width=Math.max(1,Math.round(320*root.clientWidth/root.clientHeight));
    x=Math.floor(w/2);
    canvas.height=320;
    c.imageSmoothingEnabled=false;
  }
  return {prepare,resize,draw};
}

function createEvolutionScene(dialog, renderer, radio) {
  const root=dialog.querySelector(".evolution-stage");
  const stage=createLevelEvolutionStage(root,renderer);
  const action=dialog.querySelector(".evolution-action");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let start, frame, elapsed;
  const observer=new ResizeObserver(()=>{
    if(!dialog.open) return;
    stage.resize();
    stage.draw(elapsed);
  });

  function reveal() {
    if(dialog.dataset.phase!=="playing") return;
    dialog.dataset.phase="result";
    action.textContent="育成に戻る";
    radio.present("evolved");
  }
  function tick(now) {
    if(!dialog.open) return;
    elapsed=reduced.matches?5:Math.max(0,(now-start)/1000);
    stage.draw(elapsed);
    if(elapsed>=4.6) reveal();
    if(!reduced.matches) frame=requestAnimationFrame(tick);
  }
  function skip() {
    start=performance.now()-5000;
    elapsed=5;
    stage.draw(elapsed);
    reveal();
  }
  action.addEventListener("click",()=>{
    if(dialog.dataset.phase==="result") dialog.close();
    else skip();
  });
  dialog.addEventListener("cancel",event=>{
    if(dialog.dataset.phase==="playing"){
      event.preventDefault();
      skip();
    }
  });
  dialog.addEventListener("close",()=>{
    if(dialog.open) return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    delete dialog.dataset.phase;
    radio.stop("scene");
  });
  return function play(unit,from,to,level) {
    stage.prepare(unit,from,to,level);
    action.textContent="演出をスキップ";
    dialog.dataset.phase="playing";
    dialog.showModal();
    stage.resize();
    observer.observe(root);
    radio.present("evolve");
    start=performance.now();
    tick(start);
  };
}
