"use strict";
function showChibaPickup(stone,place,volume,ready){
  const dialog=document.getElementById("recruit-reveal");
  const gem=dialog.querySelector("#prize"),name=dialog.querySelector(".join-identity");
  const ctx=dialog.querySelector("#spark").getContext("2d");
  const audience=dialog.querySelector("#watchers"),renderer=createCharacterSprites(.55);
  const audio=new Audio("media/sfx/chiba-crystal.wav?v=quartz");
  audio.volume=volume*.8;
  let chimeTimer;
  let frame;
  const tau=2*Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const glow=ctx.createRadialGradient(0,0,12,0,0,144);
  glow.addColorStop(0,"#fff6cc");
  glow.addColorStop(.48,"#ffbc6166");
  glow.addColorStop(1,"#ffb85b00");
  function lights(time,turns) {
    ctx.clearRect(0,0,420,264);
    ctx.save();
    ctx.translate(210,132);
    const flash=Math.exp(-Math.abs(time-1.25)*7);
    ctx.globalAlpha=.44+.56*flash;
    ctx.fillStyle=glow;
    ctx.fillRect(-145,-145,290,290);
    for(let i=0;i<32;i++) {
      const a=i*tau/32+time*.08;
      const length=114+Math.sin(i*13)*26+flash*66;
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha=.08+flash*.42;
      ctx.fillStyle=i%2?"#ffc465":"#fff6ce";
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,-2-i%4);ctx.lineTo(length,2+i%4);ctx.fill();
      ctx.restore();
    }
    const spread=1-(1-clamp((time-1.25)/.85))**3;
    for(let i=0;i<29;i++) {
      const a=i*2.4+turns*.78;
      const r=32+i%8*10+spread*(35+i%6*10);
      const x=Math.cos(a)*r*1.23,y=Math.sin(a)*r*.84;
      const s=1+1.5*(1+Math.sin(time*7+i*2))+flash*4;
      ctx.globalAlpha=clamp(time*4)*clamp(.4+s*.11);
      ctx.fillStyle=i%3?"#ffdb8b":"#fcffff";
      ctx.fillRect(Math.round(x-s),Math.round(y),Math.ceil(s*2),2);
      ctx.fillRect(Math.round(x),Math.round(y-s),2,Math.ceil(s*2));
    }
    ctx.restore();
  }
  // 手前・左・右から石を見上げる姿を一度だけ描き、跳躍中も向きを保つ。
  function watcher(model,index) {
    const c=document.createElement("canvas");
    renderer.drawStack(c,renderer.spriteFor(model),[180,-118,118][index],{surface:true});
    const pixels=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
    let l=c.width,r=0,top=c.height,bottom=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]){
      const x=(i>>2)%c.width,y=Math.floor((i>>2)/c.width);
      l=Math.min(l,x); r=Math.max(r,x); top=Math.min(top,y); bottom=Math.max(bottom,y);
    }
    return {c,l,top,w:r-l+1,h:bottom-top+1};
  }
  function cheer(time) {
    const w=audience.clientWidth,h=audience.clientHeight;
    if(!w||!h) return;
    if(audience.width!==2*w||audience.height!==2*h) {
      audience.width=2*w; audience.height=2*h;
    }
    const g=audience.getContext("2d");
    g.setTransform(2,0,0,2,0,0);
    g.imageSmoothingEnabled=false;
    g.clearRect(0,0,w,h);
    const beat=60/126;
    for(const i of [1,2,0]) {
      const beats=Math.max(0,time-1.25-i*.055)/beat;
      const phase=clamp((beats%1)/.86);
      const {c,l,top,w:sw,h:sh}=actors[i];
      const x=w*[.5,.175,.825][i],floor=h*[.985,.80,.80][i];
      const fit=Math.min(w*[.21,.265,.29][i]/sw,h*[.29,.405,.46][i]/sh);
      const jump=4*phase*(1-phase)*(Math.floor(beats)%2===0?1:.73);
      const y=floor-jump*h*(i===0?.085:.195);
      g.fillStyle="#0c232b66";
      g.beginPath();g.ellipse(x,floor,w*.078*(1-.28*jump),h*.025,0,0,tau);g.fill();
      g.drawImage(c,l,top,sw,sh,Math.round(x-sw*fit/2),Math.round(y-sh*fit),Math.round(sw*fit),Math.round(sh*fit));
    }
  }
  const unit=CharacterCatalog.units.find(u=>(u.sourceId??u.id)===stone.id);
  const base=renderer.spriteFor(unit);
  const actors=[unit,evolvedModel(unit,1,base),evolvedModel(unit,2,base)].map(watcher);
  dialog.querySelector("#join-origin").textContent=place+"　制圧報酬";
  dialog.querySelector("#join-name").textContent=stone.name;
  dialog.querySelector("#join-description").textContent=stone.names[0]+"のチバストーン";
  showResultWeather(dialog.querySelector(".join-room"),true);
  const signal=typeof screenLife==="undefined"?null:screenLife.signal;
  function stop(){
    if(dialog.open&&!signal?.aborted)return;
    dialog.removeEventListener("close",stop);
    signal?.removeEventListener("abort",stop);
    cancelAnimationFrame(frame);
    clearTimeout(chimeTimer);
    audio.pause();
  }
  dialog.addEventListener("close",stop);
  signal?.addEventListener("abort",stop,{once:true});
  dialog.showModal();
  function play(){
    const start=performance.now();
    if(volume>0){
      // 再生機器が起動するまでの遅れは、打音の前に緩やかに吸収する。
      chimeTimer=setTimeout(()=>{
        const elapsed=(performance.now()-start)/1000;
        const remaining=1.1-elapsed;
        if(!audio.paused&&remaining>.35&&Math.abs(elapsed-audio.currentTime)>.02){
          audio.playbackRate=Math.min(1.2,Math.max(.95,(1.1-audio.currentTime)/remaining));
          chimeTimer=setTimeout(()=>{audio.playbackRate=1;},remaining*1000);
        }
      },350);
      audio.play().catch(()=>{});
    }
    let stopped=false;
    function tick(now) {
      if(!dialog.open || !dialog.isConnected) return;
      const t=Math.max(0,(now-start)/1000);
      if(t>=1.55 && ready){ready();ready=null;}
      cheer(t);
      frame=requestAnimationFrame(tick);
      if(t>=3.2 && stopped) return;
      // 4回転して入手音のアクセントで正面に止める。
      const turns=4*(1-(1-clamp(t/1.25))**2.5);
      const burst=Math.exp(-Math.abs(t-1.25)*10);
      lights(t,turns);
      if(!stopped) {
        ChibaStones.draw(gem,stone.id,t>=1.25?0:turns*360,1.08);
        stopped=t>=1.25;
      }
      gem.style.transform="scale(" + (.24+.76*(1-(1-clamp(t/.58))**3)+burst*.15) + ")";
      gem.style.filter="brightness("+(1+burst*1.65)+") drop-shadow(0 5px 10px #0c1b2977)";
      name.style.opacity=clamp((t-1.2)/.2);
      name.style.transform="translateY("+12*(1-clamp((t-1.2)/.28))+"px)";
    }
    tick(start);
  }
  play();
}
