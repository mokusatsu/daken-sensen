"use strict";
function stoneLibrary(session) {
  const dialog=document.createElement("dialog");
  dialog.className="stone-library";
  dialog.innerHTML='<button class="button" type="button">閉じる</button><h2></h2><div class="stone-content"></div>';
  document.body.append(dialog);
  const heading=dialog.querySelector("h2"), content=dialog.lastElementChild;
  dialog.firstElementChild.onclick=()=>dialog.close();
  let frame;
  dialog.onclose=()=>cancelAnimationFrame(frame);
  const owned=key=>session.state.stones.includes(key);
  function show(key) {
    const stone=stoneCatalog[key-1];
    const unit=CharacterCatalog.units.find(u=>(u.sourceId??u.id)===key);
    const recruited=session.state.members.includes(unit.id);
    const site=commandData.stages.find(s=>s.country==="chiba"&&chibaSites[s.id].stones.includes(key));
    heading.textContent=stone.name;
    content.className="stone-content";
    content.innerHTML='<canvas width="192" height="192"></canvas><p></p><div class="stone-forms"></div>';
    content.querySelector("p").textContent=(owned(key)?"入手済み":"未入手")+"　千葉戦区 ／ "+site.name;
    const forms=content.querySelector(".stone-forms");
    forms.classList.toggle("unrecruited",!recruited);
    for(let i=0;i<3;i++) {
      const form=document.createElement("div"), portrait=document.createElement("canvas");
      CharacterEvolution.paintPortrait(portrait,unit.id,i);
      form.append(portrait,recruited?CharacterEvolution.nameAt(unit,i):"？？？");
      forms.append(form);
    }
    if(!dialog.open)dialog.showModal();
    const canvas=content.firstElementChild;
    let last=-Infinity;
    function turn(now) {
      if(!dialog.open||!dialog.isConnected)return;
      if(now-last>32){ChibaStones.draw(canvas,key,now*.04%360,1.18);last=now;}
      frame=requestAnimationFrame(turn);
    }
    turn(performance.now());
  }
  function icon(key) {
    const button=document.createElement("button"), canvas=document.createElement("canvas");
    button.className="stone-icon"+(owned(key)?" found":"");
    button.title=stoneCatalog[key-1].name+"・"+(owned(key)?"入手済み":"未入手");
    button.setAttribute("aria-label",button.title);
    canvas.width=canvas.height=88;
    button.append(canvas);
    button.onclick=()=>show(key);
    ChibaStones.draw(canvas,key,0,1.29);
    return button;
  }
  function rewards(stage,released) {
    const guard=document.querySelector(".stage-intel .guard");
    guard.hidden=!stage.recruit||released;
    let row=document.getElementById("stone-row");
    if(!row){
      row=document.createElement("div");
      row.id="stone-row";
      guard.after(row);
    }
    const keys=chibaSites[stage.id].stones;
    const label=document.createElement("h3");
    label.textContent="チバストーン　"+keys.filter(owned).length+" / "+keys.length;
    row.style.setProperty("--count",keys.length);
    row.classList.toggle("compact",keys.length<=3);
    row.replaceChildren(label,...keys.map(key=>icon(key)));
  }
  return {rewards};
}
