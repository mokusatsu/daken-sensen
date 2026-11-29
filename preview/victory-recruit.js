"use strict";

(() => {
  const get = id => document.getElementById(id);
  const stage = get("stage"), play = get("play"), next = get("next"), team = get("team");
  const cards = new Map(battleArt.cards.map(card => [card.id, card]));
  const japan = battleArt.stages.filter(base => base.country === "japan");
  const maine = battleArt.stages.find(base => base.country === "usa");
  const sheets = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const volume = .65, radio = fieldRadio(volume);
  const scoreKey = id => id + "-" + bgmPlan[id].toLowerCase();
  for (let i = 0; i < 15; i++) {
    const spark = document.createElement("i");
    spark.style.setProperty("--angle", i * 24 + "deg");
    spark.style.setProperty("--reach", -(54 + (i * 19) % 67) + "px");
    get("sparks").append(spark);
  }
  SceneMusic.enable(volume);
  let mode, base, destination, recruit, allies, phase, muted = false, revealed = false, equipped = -1;
  let startedAt = 0, hiddenAt = null, frame = 0, spriteScale = 1, readyVersion = 0;

  function metadata(base) {
    return commandData.stages.find(item => item.id === base.id && item.country === base.country);
  }
  function photo(base) {
    get("scenery").src = "../game/media/" + metadata(base).image;
  }
  function locationCard(base, onward) {
    const info = metadata(base);
    photo(base);
    get("region").textContent = (onward ? "次の攻略拠点" : "日本戦線") + "　／　" + info.region;
    get("place").textContent = info.name;
    get("landmark").textContent = info.landmark;
    get("enemy").hidden = !onward;
    get("enemy").textContent = "敵の平均 Lv." + info.averageEnemyLevel;
    play.textContent = onward ? "出撃" : "勝利演出を再生";
  }
  function setPhase(value) {
    cancelAnimationFrame(frame);
    frame = 0;
    phase = stage.dataset.phase = value;
    startedAt = performance.now();
    hiddenAt = document.hidden ? startedAt : null;
    for (const name of ["win", "arrival", "squad", "unlock"]) get(name).hidden = name !== value;
    const showPlace = value === "ready" || value === "map";
    get("location").hidden = !showPlace;
    get("outcome").hidden = value !== "report";
    if (value === "report") showResultWeather(get("outcome").querySelector(".result-hero"), mode !== "defeat");
    else if (value === "win" || value === "arrival") showResultWeather(get(value), mode !== "defeat");
    get("receipt").hidden = showPlace || value === "report" || mode === "defeat";
    (value === "report" ? get("outcome") : stage).append(get("actions"));
    get("actions").hidden = true;
    get("restart").disabled = value === "ready";
    const steps = mode === "defeat" ? ["敗北", "戦闘結果"] : ["勝利", "攻略完了", ...(hasRecruit() ? ["仲間加入"] : []), ...(mode === "final" ? ["戦線解放", "アメリカマップ"] : ["次の拠点"])];
    const active = {win: steps[0], report: mode === "defeat" ? "戦闘結果" : "攻略完了", arrival: "仲間加入", squad: "仲間加入", unlock: "戦線解放", map: "次の拠点"}[value];
    get("steps").replaceChildren(...steps.map(label => {
      const item = document.createElement("li");
      item.textContent = label;
      if (label === active) item.setAttribute("aria-current", "step");
      return item;
    }));
  }
  function hasRecruit() { return mode === "first" || mode === "final"; }
  const previewFrame = stage.parentElement;
  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    previewFrame.toggleAttribute("data-fit", width < 850);
    if (width < 850) previewFrame.style.setProperty("--frame-scale", width / 1024);
  }).observe(previewFrame);
  function showActions() {
    const report = phase === "report", arrival = phase === "arrival";
    get("result-reward").hidden = !report || mode === "defeat";
    get("return-report").hidden = !arrival && phase !== "squad";
    get("result-map").hidden = get("again").hidden = !(report || arrival);
    get("result-map").textContent = mode === "final" ? "日本マップへ" : "地図へ";
    team.hidden = !(report || arrival);
    team.textContent = arrival ? "この仲間を編成" : mode === "defeat" ? "編成を見直す" : "編成・育成";
    get("hq").hidden = !(report && mode === "final");
    get("result-join").hidden = !(report && hasRecruit());
    const pending = report && hasRecruit() && !revealed;
    setRecruitPending(pending);
    get("strategy-open").hidden = !(report && mode === "defeat");
    next.hidden = mode === "defeat";
    next.textContent = mode === "final" ? (phase === "unlock" ? "アメリカマップへ" : "戦線解放へ") : destination.name + "へ";
    get("actions").hidden = false;
    const primary = pending ? get("result-join") : mode === "defeat" ? get("again") : next;
    if (document.activeElement === document.body || stage.contains(document.activeElement)) primary.focus({preventScroll: true});
  }
  function loadSheet(id) {
    if (!sheets.has(id)) {
      const img = new Image();
      img.src = "../game/" + battleArt.atlases[id];
      sheets.set(id, img);
    }
    return sheets.get(id).decode().catch(error => { sheets.delete(id); throw error; });
  }
  async function selectCase(value) {
    const version = ++readyVersion;
    mode = value;
    stage.dataset.verdict = mode === "defeat" ? "defeat" : "victory";
    base = mode === "final" ? japan.at(-1) : japan[0];
    destination = mode === "final" ? maine : japan[1];
    recruit = cards.get(base.recruit);
    allies = commandData.starters.map(id => {
      const card = cards.get(id);
      return card.evolutions.findLast(form => form.fromLevel <= victoryRecords[mode].level) ?? card;
    });
    radio.stop();
    SceneMusic.setScene(null);
    for (const button of document.querySelectorAll("[data-case]")) button.setAttribute("aria-pressed", String(button.dataset.case === mode));
    setPhase("ready");
    locationCard(base, false);
    if (mode === "defeat") play.textContent = "敗北演出を再生";
    get("asset-error").hidden = true;
    get("announce").textContent = "";
    play.disabled = true;
    try {
      const needed = new Set(allies.map(card => card.frontPortrait[6]));
      if (hasRecruit()) needed.add(recruit.portrait[6]);
      await Promise.all([...needed].map(loadSheet));
      if (version !== readyVersion) return;
      radio.prepare([], mode === "final" ? [scoreKey("victory"), scoreKey("unlock")] : [scoreKey(stage.dataset.verdict)]);
      play.disabled = false;
      if (document.activeElement === document.body || document.activeElement.matches("[data-case]")) play.focus({preventScroll: true});
    } catch {
      if (version !== readyVersion) return;
      get("asset-error").textContent = "キャラクター画像を読み込めませんでした。";
      get("asset-error").hidden = false;
      play.disabled = false;
      play.textContent = "読み込み直す";
    }
  }
  const age = () => ((hiddenAt ?? performance.now()) - startedAt) / 1000;
  function schedule() {
    if (!document.hidden && !frame) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (!get("asset-error").hidden) { selectCase(mode); return; }
    radio.stop();
    SceneMusic.setScene(null);
    equipped = -1;
    revealed = false;
    photo(base);
    get("result-place").textContent = base.name + " 制圧！";
    get("xp").textContent = "+" + base.xp.toLocaleString("ja-JP");
    radio.present(stage.dataset.verdict, {score: scoreKey(stage.dataset.verdict)});
    setPhase("win");
    get("intro-verdict").textContent = mode === "defeat" ? "敗北" : "勝利";
    get("win-note").textContent = mode === "defeat" ? base.name : mode === "repeat" ? "再攻略" : "初回制圧";
    get("win").focus({preventScroll: true});
    get("announce").textContent = base.name + (mode === "defeat" ? "で敗北" : "制圧。獲得経験値 " + base.xp);
    schedule();
  }
  function paintPortrait(canvas, tile) {
    const [x, y, w, h, , , id] = tile;
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d").drawImage(sheets.get(id), x, y, w, h, 0, 0, w, h);
  }
  function showReport() {
    setPhase("report");
    const report = get("outcome"), record = victoryRecords[mode];
    const {typing} = record, stats = FieldOrders.metrics(typing, record.seconds);
    const lost = mode === "defeat";
    report.dataset.win = String(!lost);
    get("winner").textContent = lost ? "敗北" : "攻略完了";
    report.style.setProperty("--report-scenery", 'url("' + get("scenery").src + '")');
    get("report-stage").textContent = base.name;
    get("result-kind").textContent = lost ? "制圧拠点 0 / " + japan.length : (mode === "repeat" ? "再攻略" : "初回制圧") + "　・　制圧拠点 " + base.frontNumber + " / " + japan.length;
    get("result-squad").replaceChildren(...allies.map((card, index) => {
      const member = document.createElement("li");
      member.innerHTML = '<span class="squad-sprite"><canvas role="img"></canvas></span>';
      member.style.setProperty("--i", index);
      const canvas = member.querySelector("canvas");
      canvas.setAttribute("aria-label", card.name);
      paintPortrait(canvas, card.frontPortrait);
      return member;
    }));
    const seconds = Math.floor(record.seconds);
    get("report-time").textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
    for (const key of ["deployed", "defeats", "damage"]) {
      get("report-" + key).textContent = record[key].map(n => n.toLocaleString("ja-JP")).join(" / ");
    }
    get("report-accuracy").textContent = stats.accuracy + "%";
    get("report-speed").textContent = stats.kpm;
    get("report-chain").textContent = typing.longest + " 語";
    get("report-words").textContent = typing.words + " 語";
    get("report-orders").textContent = typing.orders + " 回";
    for (const key of ["good", "bad", "pressure"]) {
      const list = get("report-" + key), rows = record[key];
      list.replaceChildren(...rows.map(([heading, detail]) => {
        const row = document.createElement("li");
        row.innerHTML = "<strong></strong><small></small>";
        row.firstElementChild.textContent = heading;
        row.lastElementChild.textContent = detail;
        return row;
      }));
      if (!rows.length) {
        const row = document.createElement("li");
        row.className = "review-empty";
        row.textContent = key === "pressure" ? "前列・拠点への有効打なし" : "該当する打撃なし";
        list.append(row);
      }
    }
    get("report-medals").hidden = lost;
    get("report-xp").textContent = "+" + base.xp.toLocaleString("ja-JP") + " XP";
    get("report-medals").replaceChildren(...[["制圧", true], ["精密", stats.precision], ["指揮", stats.command]].map(([name, earned]) => {
      const item = document.createElement("li");
      item.classList.toggle("earned", earned);
      item.textContent = (earned ? "◆ " : "◇ ") + name;
      item.setAttribute("aria-label", name + (earned ? " 獲得" : " 未獲得"));
      return item;
    }));
    get("announce").textContent = base.name + (lost ? "で敗北。戦績を表示" : "の攻略完了。戦績と報酬を表示");
    showActions();
    paginateBattleReview();
  }
  function beginArrival() {
    radio.stop();
    revealed = false;
    setPhase("arrival");
    get("identity").hidden = true;
    get("impact").classList.remove("strike");
    get("sparks").style.setProperty("--spark-color", battleArt.names[recruit.type[0]][2]);
    get("name").textContent = recruit.name;
    const tags = recruit.type.map(type => {
      const [name, ink, fill] = battleArt.names[type], tag = document.createElement("span");
      tag.textContent = name; tag.style.color = ink; tag.style.background = fill;
      return tag;
    });
    const role = document.createElement("span");
    role.className = "role";
    role.textContent = "役割　" + recruit.roleName;
    get("traits").replaceChildren(...tags, role);
    const poses = recruit.poses[0];
    spriteScale = Math.min(3.8, ...[recruit.portrait, ...poses.walk, ...poses.attack].map(([, , w, h, , anchor]) =>
      Math.min(285 / w, 138 / anchor, 29 / Math.max(1, h - anchor))));
    SceneMusic.setScene("recruit", "japan", false, age);
    radio.present("recruit", {offset: reduced.matches ? .64 : 0});
    drawArrival();
  }
  function drawArrival() {
    const seconds = age(), landed = reduced.matches || seconds >= .72;
    const pose = recruit.poses[0], fps = battleArt.fps;
    const attack = reduced.matches ? pose.attack.length : Math.floor((seconds - .72) * fps);
    const tile = !landed ? pose.walk[Math.floor(seconds * fps) % pose.walk.length]
      : attack < pose.attack.length ? pose.attack[attack] : recruit.portrait;
    const [sx, sy, width, height, ox, oy, id] = tile;
    const canvas = get("actor"), ctx = canvas.getContext("2d");
    const travel = reduced.matches ? 1 : Math.min(1, seconds / .72);
    const x = canvas.width / 2 - 112 * (1 - travel) ** 2;
    const y = 142 - Math.sin(travel * Math.PI) * 10;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.filter = !landed ? "brightness(" + (.15 + .85 * travel ** 3) + ")" : "none";
    ctx.drawImage(sheets.get(id), sx, sy, width, height, Math.round(x - ox * spriteScale), Math.round(y - oy * spriteScale),
      Math.round(width * spriteScale), Math.round(height * spriteScale));
    if (landed && get("identity").hidden) {
      get("identity").hidden = false;
      get("announce").textContent = recruit.name + "が仲間に加入。役割は" + recruit.roleName;
    }
    if (!reduced.matches && attack >= recruit.impactFrames[0]) get("impact").classList.add("strike");
    if (attack < pose.attack.length) schedule();
    else if (!revealed) {
      revealed = true;
      showActions();
    }
  }
  function tick() {
    frame = 0;
    if (phase === "win") {
      if (age() >= 2.15) showReport();
      else schedule();
    } else if (phase === "arrival") drawArrival();
  }
  function paintSlot(button, card, index) {
    paintPortrait(button.querySelector("canvas"), card.portrait);
    button.querySelector("strong").textContent = card.name;
    button.classList.toggle("chosen", equipped === index);
    button.setAttribute("aria-pressed", String(equipped === index));
  }
  function openSquad() {
    if (phase !== "arrival" || !revealed) return;
    radio.stop(); SceneMusic.setScene("formation");
    setPhase("squad");
    get("squad-title").textContent = recruit.name + "を編成";
    get("squad-status").textContent = "入れ替える出撃枠を選択";
    const slots = allies.map((card, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = '<small></small><canvas aria-hidden="true"></canvas><strong></strong>';
      button.querySelector("small").textContent = "出撃枠 " + (i + 1);
      paintSlot(button, equipped === i ? recruit : card, i);
      button.onclick = () => {
        const prior = equipped;
        equipped = i;
        if (prior >= 0 && prior !== i) paintSlot(slots[prior], allies[prior], prior);
        paintSlot(button, recruit, i);
        radio.play("deploy");
        get("squad-status").textContent = "出撃枠 " + (i + 1) + " に" + recruit.name + "を編成しました";
        next.focus({preventScroll: true});
      };
      return button;
    });
    get("slots").replaceChildren(...slots);
    showActions();
    slots[0].focus({preventScroll: true});
  }
  function advance() {
    if (get("actions").hidden || get("result-destinations").hidden) return;
    if (phase === "unlock") {
      openFront("game/usa-stage-map.html", destination);
      return;
    }
    radio.stop();
    if (mode === "final") {
      SceneMusic.setScene(null);
      setPhase("unlock"); photo(destination);
      get("announce").textContent = "日本全47拠点制圧。アメリカ戦線解放";
      radio.present("victory", {score: scoreKey("unlock"), loop: false, musicOnly: true});
      showActions();
    } else {
      setPhase("map"); locationCard(destination, true);
      get("announce").textContent = "次の攻略拠点は" + destination.name;
      SceneMusic.setScene("japan");
      play.focus({preventScroll: true});
    }
  }
  function openFront(file, target = base, options = {}) {
    if (hasRecruit() && !revealed) return;
    const cleared = mode === "defeat" ? [] : japan.slice(0, base.frontNumber);
    const record = victoryRecords[mode], stats = FieldOrders.metrics(record.typing, record.seconds);
    const progress = {
      revision: 1, cleared: cleared.map(place => place.id),
      records: cleared.length ? {[base.id]: {precision: stats.precision, command: stats.command, kpm: stats.kpm, accuracy: stats.accuracy}} : {},
      members: [...new Set([...commandData.starters, ...cleared.map(place => place.recruit)])],
      slots: commandData.starters.map((id, index) => index === equipped ? recruit.id : id),
      levels: Object.fromEntries(commandData.starters.map(id => [id, record.level])),
      experience: cleared.length ? base.xp : 0, volume: muted ? 0 : volume, mapGuide: true, battleGuide: true,
    };
    const params = new URLSearchParams({player: "victory-demo", play: JSON.stringify(progress), stage: target.id, country: target.country, ...options});
    history.replaceState({victoryCase: mode, revealed, equipped, muted}, "");
    radio.stop(); SceneMusic.setScene(null);
    location.assign("../" + file + "?" + params);
  }
  function returnToReport() {
    radio.stop(); SceneMusic.setScene(null);
    radio.present(stage.dataset.verdict, {score: scoreKey(stage.dataset.verdict), musicOnly: true});
    photo(base);
    showReport();
  }
  document.querySelector(".cases").addEventListener("click", event => {
    const button = event.target.closest("[data-case]");
    if (button) selectCase(button.dataset.case);
  });
  play.onclick = () => phase === "map" ? openFront("game/battle.html", destination) : start();
  get("restart").onclick = start;
  team.onclick = () => phase === "arrival" ? openSquad() : openFront("game/formation.html");
  get("result-map").onclick = () => openFront("game/japan-stage-map.html");
  get("again").onclick = () => openFront("game/japan-stage-map.html", base, {sortie: 1});
  get("hq").onclick = () => openFront("index.html");
  get("result-join").onclick = beginArrival;
  get("return-report").onclick = returnToReport;
  get("strategy-open").onclick = () => {
    showBattleStrategy(victoryRecords.defeat.strategy);
    get("strategy-dialog").showModal();
  };
  next.onclick = advance;
  get("sound").onclick = () => {
    muted = !muted;
    get("sound").setAttribute("aria-pressed", String(!muted));
    get("sound-text").textContent = muted ? "消音" : "音あり";
    radio.setVolume(muted ? 0 : volume);
  };
  window.addEventListener("keydown", event => {
    if (!["Enter", " ", "1", "2", "3", "s", "h", "g", "f"].includes(event.key) || event.ctrlKey || event.altKey || event.metaKey) return;
    const waiting = (phase === "win" || phase === "arrival") && get("actions").hidden;
    const gatedShortcut = phase === "report" && get("result-destinations").hidden && ["1", "2", "3", "h", "f"].includes(event.key);
    if (event.repeat || ((waiting || gatedShortcut) && (document.activeElement === document.body || stage.contains(document.activeElement)))) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hiddenAt = performance.now();
      cancelAnimationFrame(frame); frame = 0;
    } else if (hiddenAt !== null) {
      startedAt += performance.now() - hiddenAt; hiddenAt = null;
      if (phase === "win" || phase === "arrival") schedule();
    }
  });
  const back = history.state;
  if (performance.getEntriesByType("navigation")[0]?.type === "back_forward" && back && Object.hasOwn(victoryRecords, back.victoryCase)) {
    selectCase(back.victoryCase).then(() => {
      if (!get("asset-error").hidden || mode !== back.victoryCase) return;
      equipped = back.equipped;
      revealed = back.revealed;
      if (back.muted) get("sound").click();
      returnToReport();
    });
  } else selectCase("first");
})();
