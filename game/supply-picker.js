const SupplyPicker=(()=>{
  const combatItems=Supplies.ITEMS.filter(item=>item.category==="combat");
  const growthItems=Supplies.ITEMS.filter(item=>item.category==="growth"&&item.id!=="tactical_manual");
  function picker(title, subtitle, action){
    const dialog=document.createElement("dialog");
    dialog.className="supplies";
    dialog.setAttribute("aria-labelledby","supplies-title");
    dialog.innerHTML = `<header><h2 id="supplies-title">${title}</h2><span></span>
      <button type="button" aria-keyshortcuts="Escape">閉じる</button></header>
      <div class="supply-body"><h3>${subtitle}</h3><div class="supply-items"></div>
      <footer><p aria-live="polite"></p><button type="button" class="button primary" aria-keyshortcuts="S">${action}</button></footer></div>`;
    dialog.querySelector("header button").onclick = () => dialog.close();
    document.body.append(dialog);
      dialog.addEventListener("close", () => dialog.remove(), {once:true});
    dialog.showModal();
    return {dialog, grid:dialog.querySelector(".supply-items"), count:dialog.querySelector("header span"),
      note:dialog.querySelector("p"), apply:dialog.querySelector("footer button")};
  }

  function card(state, grid, item, effect, choose) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "supply";
    const catalog = item.category === "combat" ? combatItems : growthItems;
    button.setAttribute("aria-keyshortcuts", String(catalog.indexOf(item) + 1));
    button.innerHTML = `<span><small>${item.rarityLabel}</small>×${state.inventory[item.id]||0}</span>
      <canvas aria-hidden="true"></canvas><strong>${item.name}</strong><em>${effect}</em>`;
    button.style.setProperty("--grade", Supplies.RARITY_META[item.rarity].tint);
    button.onclick = choose;
    grid.append(button);
    GachaItemModels.paint(button.querySelector("canvas"),item.id);
    return button;
  }

  function prepareSortie(session,backToMap,begin) {
    const state=session.state;
    const items=combatItems.filter(item=>state.inventory[item.id]);
    if(!items.length)return;
    const ui = picker("出撃準備", "持ち込むアイテムを選択", "戦闘開始");
    ui.dialog.dataset.bgm="sortie";
    ui.dialog.id="sortie-items";
    const back = ui.dialog.querySelector("header button");
    back.textContent = "戦区マップに戻る";
    back.onclick = backToMap;
    function cancel(event) {
      event.preventDefault();
      back.click();
    }
    ui.dialog.addEventListener("cancel", cancel);
    ui.dialog.addEventListener("close", () => ui.dialog.removeEventListener("cancel", cancel), {once:true});
    const selected = new Set();
    const buttons = items.map(item => card(state,ui.grid, item, item.shortEffect, () => {
      if (selected.has(item.id)) selected.delete(item.id);
      else selected.add(item.id);
      update();
    }));
    function update() {
      ui.count.textContent = `選択中　${selected.size} / 3`;
      buttons.forEach((button,i) => {
        const active = selected.has(items[i].id);
        button.setAttribute("aria-pressed",active);
        button.disabled = !active && selected.size >= 3;
      });
      ui.apply.textContent = selected.size ? "戦闘開始 →" : "持ち込まず開始 →";
      ui.note.textContent = selected.size
        ? [...selected].map(id => Supplies.ITEM_BY_ID.get(id).name).join("　＋　") + "\n勝利時に各1個消費します。"
        : "最大3種類まで。勝利時に各1個消費します。";
    }
    update();
    ui.apply.onclick = () => {
      session.sync();
      const carried=[...selected];
      if(carried.some(id=>!state.inventory[id])){
        ui.note.textContent="所持数が変わりました。選択を解除してください。";
        return;
      }
      ui.dialog.close();
      begin(carried);
    };
  }

  function chooseGrowth(session,id,name,apply) {
    const state=session.state,progress=state;
    const current = state.levels[id] ?? 1;
    const evolution = CharacterEvolution.lines[id - 1].levels.find(level => level > current);
    const mission = hometownMission(progress,id);
    const cap = Math.min(allyLevelCap(progress), evolution ?? Infinity, mission?.level ?? Infinity);
    const reason = cap === mission?.level ? "特別ミッション直前" : cap === evolution ? "次の進化" : "レベル上限";
    const ui = picker("育成アイテム", `${name}　Lv.${current}　／　${reason} Lv.${cap}`, "使う");
    const rows = growthItems.map((item, index) => {

      const single = item.id === "ranger_badge";
      const gain=single ? Math.max(...state.members.map(n=>state.levels[n]??1))-current :
        {elite_medal:5,training_kit:2,field_notebook:1}[item.id];
      const row={item,single,owned:state.inventory[item.id]||0,gain,qty:0};
      const group = document.createElement("div");
      group.className = "growth-choice";
      ui.grid.append(group);
      row.button = card(state,group,item,item.shortEffect,() => {
        if (single) {
          const qty = 1 - row.qty;
          for (const other of rows) other.qty = 0;
          row.qty = qty;
        } else row.qty++;
        update();
      });
      const controls = document.createElement("div");
      controls.className = "growth-controls";
      group.append(controls);
      if (single) {
        controls.textContent = "単独で1個まで";
      } else {
        const [lessKey,maxKey] = ["","QZ","WX","EC"][index];
        controls.innerHTML = `<button type="button" aria-label="${item.name}を1個減らす" aria-keyshortcuts="${lessKey}">−</button>
          <output>0個</output><button type="button" aria-label="${item.name}を最大まで選択" aria-keyshortcuts="${maxKey}">最大</button>`;
        row.less = controls.firstElementChild;
        row.amount = controls.querySelector("output");
        row.max = controls.lastElementChild;
        row.less.onclick = () => { row.qty--; update(); };
        row.max.onclick = () => { row.qty += row.available; update(); };
      }
      if(single&&gain<=0)row.button.querySelector("em").textContent="手持ちの最高Lvです";
      return row;
    });

    function update() {
      const chosen = rows.filter(row => row.qty);
      const total = chosen.reduce((sum,row) => sum + row.qty,0);
      const gain = chosen.reduce((sum,row) => sum + row.gain * row.qty,0);
      const remaining = cap - current - gain;
      const after = Math.min(cap,current + gain);
      const badge = chosen.some(row => row.single);
      const focus = document.activeElement;
      for (const row of rows) {
        row.button.setAttribute("aria-pressed",row.qty > 0);
        if (row.single) {
          row.button.disabled = !row.owned || row.gain <= 0 || cap <= current;
          continue;
        }
        // 最後の1個は上限で効果を切り詰める。ほかの1個が丸ごと無駄になる組み合わせは除く。
        const smallest = Math.min(row.gain,...chosen.map(other => other.gain));
        const limit = Math.floor((remaining + smallest - 1) / row.gain);
        row.available = badge ? 0 : Math.max(0,Math.min(row.owned - row.qty,limit));
        row.amount.textContent = row.qty + "個";
        row.less.disabled = !row.qty;
        row.max.disabled = row.button.disabled = !row.available;
      }
      ui.count.textContent = "選択中　" + total + "個";
      ui.apply.disabled = !total;
      ui.apply.textContent = total ? total + "個使う" : "使う";
      ui.note.textContent = total
        ? `Lv.${current} → Lv.${after}（+${after-current}）` +
          (remaining < 0 ? `　${reason}のため、${-remaining}レベル分は反映されません。` : "")
        : cap <= current ? "これ以上レベルを上げられません。" : "アイテムを選ぶたびに1個追加します。";
      if (focus?.disabled) (ui.apply.disabled ? ui.dialog.querySelector("header button") : ui.apply).focus();
    }
    update();
    ui.apply.onclick = () => {
      const chosen = rows.filter(row => row.qty);
      if (!chosen.length) return;
      const gain = chosen.reduce((sum,row) => sum + row.gain * row.qty,0);
      const after = Math.min(cap,current + gain);
      ui.dialog.close();
      apply(chosen,after);
    };
  }
  return {prepareSortie,chooseGrowth};
})();
