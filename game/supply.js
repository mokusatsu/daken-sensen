const supplySession=openCampaign(commandData.starters);
const supplyRadio=fieldRadio(supplySession.state.volume);
const supplyCounts=new Map();
const supplyPanel=CommandShell.bind(supplySession,{radio:supplyRadio,onSettingsChange:refreshSupply});
function refreshSupply(){
  const state=supplySession.state;
  CommandShell.refresh();
  TwilightAudio.setVolume(state.volume);
  document.getElementById("back-hq").href=supplySession.href("../index.html");
  document.getElementById("one").disabled=state.tickets<1;
  document.getElementById("ten").disabled=state.tickets<10;
  const manuals=state.inventory.tactical_manual??0;
  const gain=exerciseRewardXp(state,5);
  document.getElementById("manual-count").textContent=manuals.toLocaleString("ja-JP");
  document.getElementById("manual-effect").textContent=gain
    ? gain.toLocaleString("ja-JP")+" XPを即時獲得"
    : state.experience>=maxCampaignExperience?"XPが上限に達しています":"拠点を制圧すると使用できます";
  document.getElementById("manual").disabled=!manuals||!gain;
  document.getElementById("supply-status").textContent=state.tickets?"":"軍票は拠点戦や日替わり演習で勝利すると手に入ります。";
  for(const [id,count] of supplyCounts)count.textContent="×"+(state.inventory[id]||0);
}
screenListen(window,"storage",()=>{if(supplySession.sync())refreshSupply()});
(()=>{
  const get=id=>document.getElementById(id);
  function manualControls(){
    const state=supplySession.state;
    const owned=state.inventory.tactical_manual??0;
    const unit=exerciseRewardXp(state,5);
    const room=maxCampaignExperience-state.experience;
    const limit=unit?Math.min(owned,Math.ceil(room/unit)):0;
    const panel=document.createElement("div");
    panel.className="manual-controls";
    if(!limit){
      panel.textContent=!owned?"戦訓教範を所持していません。":get("manual-effect").textContent;
      return panel;
    }
    panel.innerHTML=`<div class="manual-row"><label for="manual-qty">使用数</label><span>所持 ${owned.toLocaleString("ja-JP")}個</span></div>
      <div class="manual-step">
        <button type="button" class="button" aria-label="1個減らす" aria-keyshortcuts="F">−</button>
        <input type="number" id="manual-qty" min="1" max="${limit}" value="1" step="1" inputmode="numeric" required>
        <button type="button" class="button" aria-label="1個増やす" aria-keyshortcuts="J">＋</button>
      </div>
      <p class="manual-total" aria-live="polite"></p>
      <div class="manual-actions">
        <button type="button" class="button" aria-keyshortcuts="X">全部使う</button>
        <button type="button" class="button primary" aria-keyshortcuts="S"></button>
      </div>`;
    const qty=panel.querySelector("input");
    const [less,more,all,use]=panel.querySelectorAll("button");
    const total=panel.querySelector(".manual-total");
    const xp=n=>Math.min(room,unit*n);
    const format=n=>n.toLocaleString("ja-JP");
    function update(){
      const n=qty.valueAsNumber;
      const valid=qty.validity.valid;
      less.disabled=limit===1||n<=1;
      more.disabled=limit===1||n>=limit;
      use.disabled=!valid;
      use.textContent=valid?format(n)+"個使う":"使う";
      total.textContent=valid?"獲得XP　+"+format(xp(n)):"1〜"+format(limit)+"個で指定してください。";
    }
    function step(delta){
      qty.value=Math.min(limit,Math.max(1,Math.trunc(qty.valueAsNumber||0)+delta));
      update();
    }
    function consume(n){
      if(!Number.isInteger(n)||n<1||n>limit)return;
      get("hq-dialog").close();
      if(supplySession.sync()||state.inventory.tactical_manual<n){
        refreshSupply();
        get("supply-status").textContent="所持数や進行状況が変わりました。もう一度選択してください。";
        return;
      }
      state.inventory.tactical_manual-=n;
      state.experience+=xp(n);
      supplySession.save();
      refreshSupply();
      get("supply-status").textContent="戦訓教範を"+format(n)+"個使用　+"+format(xp(n))+" XP";
      supplyRadio.play("word");
    }
    qty.oninput=update;
    less.onclick=()=>step(-1);
    more.onclick=()=>step(1);
    all.onclick=()=>consume(limit);
    use.onclick=()=>consume(qty.valueAsNumber);
    const hint=document.createElement("p");
    hint.textContent="全部使うと "+format(limit)+"個で +"+format(xp(limit))+" XP"+
      (limit<owned?"（上限に達するため、残り"+format(owned-limit)+"個は保持）":"");
    panel.append(hint);
    update();
    return panel;
  }
  const {ITEMS,RARITY_ORDER,RARITY_META}=Supplies;
  const total=ITEMS.reduce((sum,item)=>sum+item.weight,0);
  const special=ITEMS.filter(item=>item.rarity==="ssr").reduce((sum,item)=>sum+item.weight,0);
  for(const tier of RARITY_ORDER){
    const {tint,label,rate}=RARITY_META[tier];
    const stat=document.createElement("span");
    stat.style.color=tint;
    stat.innerHTML=label+" <b>"+rate+"%</b>";
    get("odds").append(stat);
    const bar=document.createElement("i");
    bar.style.background=tint;
    bar.style.flex=rate;
    get("distribution").append(bar);
  }
  for(const item of ITEMS){
    const button=document.createElement("button");
    button.style.setProperty("--grade",RARITY_META[item.rarity].tint);
    const icon=document.createElement("canvas");
    icon.setAttribute("aria-hidden","true");
    GachaItemModels.paint(icon,item.id);
    const count=document.createElement("small");
    supplyCounts.set(item.id,count);
    button.append(icon,item.name,count);
    if(item.id==="tactical_manual")get("manual").onclick=()=>button.click();
    button.onclick=()=>{
      const art=document.createElement("canvas");
      GachaItemModels.paint(art,item.id);
      const effect=document.createElement("p");
      effect.textContent=item.detailEffect;
      const rates=document.createElement("strong");
      rates.textContent="通常枠 "+item.weight*100/total+"%　／　10連確定枠 "+(item.rarity==="ssr"?item.weight*100/special:0)+"%";
      supplySession.sync();
      refreshSupply();
      const nodes=[art,effect,rates];
      if(item.id==="tactical_manual"){
        nodes.push(manualControls());
      }else{
        const note=document.createElement("p");
        note.textContent=item.category==="combat"?"出撃準備で選択できます。勝利時のみ1個消費します。":"編成・育成のキャラ詳細で使用できます。";
        nodes.push(note);
      }
      supplyPanel("supply",item.rarityLabel+"　"+item.name,...nodes);
    };
    get("cargo-list").append(button);
  }
})();
refreshSupply();
