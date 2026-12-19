"use strict";
function setupChibaFormation(session,refreshDetail) {
  const get = id => document.getElementById(id);
  const forCard = card => stoneCatalog[chibaModels[card.id-1].key-1];
  const unitsByStone = new Map(CharacterCatalog.units.map(unit=>[unit.sourceId??unit.id,unit]));
  const places = new Map();
  for(const site of commandData.stages.filter(s=>s.country==="chiba"))
    for(const key of chibaSites[site.id].stones) places.set(key,site);
  const label = (stone,owned) => stone.name+"・"+(owned?"入手済み":"未入手");
  function badge(box,card,stage,stones) {
    let icon = box.querySelector(".stone-badge");
    if(stage!==2) {
      box.querySelector(".badge-halo")?.remove();
      icon?.remove();
      return;
    }
    const stone=forCard(card),owned=stones.includes(stone.id);
    if(!icon) {
      icon=document.createElement("canvas");
      icon.className="stone-badge";
      icon.width=icon.height=96;
      icon.setAttribute("role","img");
      box.append(icon);
      createHalo(icon,"badge-halo");
    }
    if(icon.dataset.stone!==stone.name) {
      icon.dataset.stone=stone.name;
      ChibaStones.draw(icon,stone.id,0,1.29);
      paintHalo(icon,box.querySelector(".badge-halo"));
    }
    icon.classList.toggle("unfound",!owned);
    icon.setAttribute("aria-label",label(stone,owned));
    icon.title=label(stone,owned);
  }
  const gem=get("detail-stone"), info=get("stone-info");
  // 石と同じ中心で周囲に半幅の余白を取る。マスクは半解像度で十分。
  function createHalo(source,className) {
    const layer=document.createElement("canvas");
    layer.className=className;
    layer.width=layer.height=source.width;
    layer.setAttribute("aria-hidden","true");
    source.before(layer);
    return layer;
  }
  const halo=createHalo(gem,"detail-halo");
  halo.id="stone-halo";
  halo.hidden=true;
  const offsets=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return [Math.round(8*Math.cos(a)),Math.round(8*Math.sin(a))];
  });
  function paintHalo(source,layer) {
    const mask=layer.getContext("2d"), scale=layer.width/192;
    mask.setTransform(scale,0,0,scale,0,0);
    mask.clearRect(0,0,192,192);
    // 投影後の不透明部分を全方向に広げる。紋章や反射の色は使わない。
    mask.drawImage(source,48,48,96,96);
    for(const [x,y] of offsets) mask.drawImage(source,48+x,48+y,96,96);
    mask.globalCompositeOperation="source-in";
    mask.fillStyle="#192a35";
    mask.fillRect(0,0,192,192);
    mask.globalCompositeOperation="source-over";
  }
  let current=null, angle=0, last=0, resume=0;
  const switchForm=get("switch-form");
  let transformed=false;
  function superSprite(renderer) {
    // 本編と追加系統の番号が異なるため、対応する石の図鑑番号を使う。
    const id=current.id;
    return renderer.spriteFor(chibaModel(unitsByStone.get(id),renderer));
  }
  const portrait=get("detail-canvas"), effect=get("detail-effect");
  let animation=0;
  function stopEffect() {
    cancelAnimationFrame(animation);
    animation=0;
    effect.hidden=true;
    portrait.style.visibility="";
    switchForm.disabled=false;
    gem.setAttribute("aria-disabled",String(switchForm.hidden));
  }
  function toggleForm() {
    if(!current||switchForm.hidden||animation) return;
    if(transformed) {
      transformed=false;
      refreshDetail();
      return;
    }
    const style=chibaModels[unitsByStone.get(current.id).id-1].style;
    const {duration,burstAt}=ChibaEffects.styles[style]??SuperShell.styles[style];
    const {renderer,sprite,degree}=api.getPose();
    const frames=[sprite,superSprite(renderer)].map(model=>{
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,model,degree);
      const ghost=style==="mist"?ChibaEffects.ghostFrames(model,degree):null;
      return {canvas,x:model.frameHalf,y:model.floor,ghost};
    });
    const shell=ChibaEffects.fitShell(frames);
    const ctx=effect.getContext("2d");
    const padding=parseFloat(getComputedStyle(portrait).paddingTop);
    switchForm.disabled=true;
    gem.setAttribute("aria-disabled","true");
    let start;
    function tick(now) {
      if(!get("character-detail").open || !effect.isConnected) return stopEffect();
      start??=now;
      const t=(now-start)/(duration*1000);
      if(t>=1) {
        stopEffect();
        transformed=true;
        refreshDetail();
        return;
      }
      const phase=SuperShell.phaseProgress(style,t,burstAt);
      const frame=frames[Number(phase>=.62)];
      const {canvas,x,y,ghost}=frame;
      const w=portrait.clientWidth,h=portrait.clientHeight;
      if(effect.width!==w || effect.height!==h) {
        effect.width=w;
        effect.height=h;
        ctx.imageSmoothingEnabled=false;
      }
      // 両端は通常の表示位置に合わせ、変身中は球と周回光の余白を確保する。
      const fit=Math.min((w-2*padding)/canvas.width,(h-2*padding)/canvas.height);
      const zoom=Math.min(w,h)*.33/(SuperShell.radius*shell.scale);
      const u=Math.min(1,phase/.23,(1-phase)/.2);
      const blend=u*u*(3-2*u);
      const scale=fit+(zoom-fit)*blend;
      const cx=w/2+(x-canvas.width/2)*fit*(1-blend);
      const floor=h/2+(y-canvas.height/2)*fit*(1-blend)+shell.lift*zoom*blend;
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.translate(cx,floor);
      ctx.scale(scale,scale);
      ChibaEffects.drawActor(ctx,style,t,phase,frame,ghost,shell);
      ctx.restore();
      if(SuperShell.styles[style]) SuperShell.nearRays(ctx,style,t,cx,floor-shell.lift*scale,scale*shell.scale);
      effect.hidden=false;
      portrait.style.visibility="hidden";
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  }
  switchForm.onclick=toggleForm;
  gem.setAttribute("role","button");
  gem.onclick=toggleForm;
  gem.onpointerdown=e=>e.stopPropagation();
  function paint() {
    if(!current) return;
    ChibaStones.draw(gem,current.id,angle,1.17);
    paintHalo(gem,halo);
  }
  function close() {
    stopEffect();
    current=null;
    transformed=false;
    last=resume=0;
    info.hidden=gem.hidden=halo.hidden=true;
  }
  function detail(card,stage,stones) {
    if(stage!==2) return close();
    const stone=forCard(card),owned=stones.includes(stone.id);
    if(current!==stone||!owned) {
      stopEffect();
      transformed=false;
    }
    if(current!==stone||info.classList.contains("obtained")!==owned) {
      angle=0;
      if(current===stone) resume=performance.now()+1200;
      current=stone;
      paint();
    }
    info.hidden=gem.hidden=halo.hidden=false;
    info.classList.toggle("obtained",owned);
    gem.classList.toggle("unfound",!owned);
    switchForm.hidden=!owned;
    switchForm.textContent=transformed?"第3形態に戻す":"チバシンカを見る";
    gem.title=owned?switchForm.textContent:label(stone,false);
    gem.tabIndex=owned?0:-1;
    gem.setAttribute("aria-disabled",String(!owned||!!animation));
    gem.setAttribute("aria-pressed",String(transformed));
    gem.setAttribute("aria-label",label(stone,owned)+(owned?"。"+gem.title:""));
    get("stone-name").textContent=stone.name;
    get("stone-status").textContent=owned?"入手済み":"未入手";
    get("stone-place").textContent=places.get(stone.id).name;
    const site=places.get(stone.id);
    const unlocked=frontUnlocked(session.state,"chiba");
    const available=stageAvailable([site],site.id,session.state.chiba.cleared);
    const take=get("take-stone");
    take.disabled=!unlocked;
    take.textContent=!unlocked?"千葉県攻略で解放":available?"チバストーンを入手":"千葉市・市原市の攻略へ";
    take.onclick=()=>GamePlayers.go(session.href("chiba-stage-map.html",available?site.id:session.state.chiba.cleared.includes(1)?2:1,{country:"chiba"}));
    get("take-stone").hidden=owned;
    return transformed;
  }
  function rotate(now) {
    if(!current||now<resume||now-last<32) return;
    angle=(angle+Math.min(now-last,60)*.038)%360;
    last=now;
    paint();
  }
  gem.onkeydown=e=>{
    if(e.key==="Enter"||e.key===" ") {
      e.preventDefault();
      e.stopPropagation();
      if(!e.repeat) toggleForm();
      return;
    }
  };
  const api={forCard,badge,detail,close,rotate,superSprite,get playing(){return !!animation}};
  return api;
}
