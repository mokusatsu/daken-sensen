"use strict";

(() => {
  const get = id => document.getElementById(id);
  const {units, districts, entryNumber, numberOf, types, roles, typeCodes, multiplier, metrics} = CharacterCatalog;
  const session = openCampaign(commandData.starters);
  const radio = fieldRadio(session.state.volume ?? .6);
  let bookSoundTimer;
  const params = new URLSearchParams(location.search);
  const requestedId = Number(params.get("unit"));
  const formNames = ["第1形態", "第2形態", "第3形態"];
  const shelves = districts.map(([district]) => units.filter(unit => unit.district === district)
    .flatMap(unit => formNames.map((_, stage) => ({unit, stage}))));
  const perRow = 15;
  const perShelf = perRow * 2;
  const renderer = createCharacterSprites();
  const book = get("guide-book");
  const spread = book.querySelector(".spread");
  const leaf = book.querySelector(".book-leaf");
  const jacketSpine = book.querySelector(".jacket-spine-face");
  const coverAnimations = ["open-cover", "unfold-shelf-book"];
  const bookAnimations = new Set([...coverAnimations, "lift-book", "dim-bookshelf", "lift-shelf-book", "dim-shelf",
    "turn-jacket", "hide-jacket", "reveal-shelf-leaf", "show-shelf-pages", "reveal-book-inside", "reveal-shelf-inside"]);
  const canvas = get("book-model");
  const rotateButton = get("book-rotate");
  const motionButtons = [...book.querySelectorAll("[data-motion]")];
  let district = 0, shelfPage = 0, ownedForms = new Map();
  let selected = null, form = -1, clips = null;
  let opener = null, returning = null;
  let motion = "idle", rotating = true, angle = 334, elapsed = 0;
  let tick = 0, lastTime = 0, drawnFrame = null, drawnAngle = -1;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function levelOf(unit) {
    return allyLevel(session.state.levels[unit.id], allyLevelCap(session.state));
  }
  function stageOf(unit) {
    return CharacterEvolution.stageAt(unit.id, levelOf(unit));
  }
  function isRegistered({unit, stage}) { return (ownedForms.get(unit.id) ?? -1) >= stage; }
  function paintBookPortrait(canvas, id, stage) {
    CharacterEvolution.paintPortrait(canvas, id, stage, evolutionPortraitBounds[id - 1][stage]);
  }
  function bookSlot({unit, stage}) {
    const slot = element("li", "shelf-slot");
    const number = numberOf(unit, stage);
    if (isRegistered({unit, stage})) {
      const name = CharacterEvolution.nameAt(unit, stage);
      const volume = element("button", "volume");
      volume.type = "button";
      volume.dataset.unit = unit.id;
      volume.dataset.stage = stage;
      volume.setAttribute("aria-label", number + " " + name + "の巻を開く");
      volume.setAttribute("aria-haspopup", "dialog");
      volume.style.setProperty("--cover", types[unit.type[0]][1]);
      const plate = element("span", "spine-art");
      plate.setAttribute("aria-hidden", "true");
      const art = element("canvas");
      const model = evolvedModel(unit, stage, renderer.spriteFor(unit));
      renderer.drawStack(art, renderer.spriteFor(model), 0);
      plate.append(art);
      const title = element("span", "spine-title", name);
      const nameBreakAt = CharacterEvolution.nameBreakAt(unit, stage);
      if (nameBreakAt) title.replaceChildren(name.slice(0, nameBreakAt), element("wbr"), name.slice(nameBreakAt));
      volume.append(plate, title);
      volume.addEventListener("click", () => openBook(unit, stage));
      slot.append(volume);
    } else {
      slot.classList.add("empty");
      slot.setAttribute("aria-label", number + " 未入手");
    }
    slot.append(element("span", "slot-number", number.slice(1)));
    return slot;
  }

  const indexButtons = districts.map(([name], index) => {
    const item = element("li");
    const button = element("button");
    button.type = "button";
    button.append(element("span", null, name), element("small"));
    button.addEventListener("click", () => {
      district = index;
      shelfPage = 0;
      renderShelf();
    });
    item.append(button);
    get("guide-districts").append(item);
    return button;
  });

  function renderShelf() {
    ownedForms = new Map(session.state.members.map(id => [id, stageOf(units[id - 1])]));
    const group = shelves[district];
    const counts = shelves.map(entries => entries.filter(isRegistered).length);
    get("guide-count").textContent = counts.reduce((sum, count) => sum + count, 0);
    indexButtons.forEach((button, i) => {
      if (i === district) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.lastElementChild.textContent = counts[i] + "/" + shelves[i].length;
    });
    const visible = group.slice(shelfPage * perShelf, (shelfPage + 1) * perShelf);
    const numberLabel = entry => numberOf(entry.unit, entry.stage);
    get("district-range").textContent = numberLabel(visible[0]) + "–" + numberLabel(visible.at(-1));
    get("district-name").textContent = districts[district][0];
    get("district-owned").textContent = counts[district] + " / " + group.length + " 冊";
    const rows = [];
    const pages = Math.ceil(group.length / perShelf);
    get("shelf-page").textContent = (shelfPage + 1) + " / " + pages;
    get("shelf-prev").disabled = shelfPage === 0;
    get("shelf-next").disabled = shelfPage + 1 === pages;
    for (let start = 0; start < visible.length; start += perRow) {
      const entries = visible.slice(start, start + perRow);
      const row = element("ol", "shelf");
      row.start = entryNumber(entries[0].unit, entries[0].stage);
      row.setAttribute("aria-label", numberLabel(entries[0]) + " から " + numberLabel(entries.at(-1)));
      row.append(...entries.map(bookSlot));
      rows.push(row);
    }
    get("shelves").replaceChildren(...rows);
  }
  for (const [id, step] of [["shelf-prev", -1], ["shelf-next", 1]]) get(id).addEventListener("click", () => {
    shelfPage += step;
    renderShelf();
  });
  function normalize(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  }
  for (const [id, label, options] of [["volume-type", "タイプ", types], ["volume-role", "役割", roles]]) {
    FilterPicker.bind(get(id), label, Object.entries(options).map(([key, [name]]) => [key, name]), renderIndex);
  }
  for (const [name] of districts) get("volume-district").add(new Option(name, name));
  function renderIndex() {
    const terms = normalize(get("volume-search").value).trim().split(/\s+/).filter(Boolean);
    const type = get("volume-type").value, role = get("volume-role").value, area = get("volume-district").value;
    const rows = [];
    for (const {unit, stage} of shelves.flat()) {
      if (!isRegistered({unit, stage}) || type && !unit.type.includes(type) || role && unit.role !== role || area && unit.district !== area) continue;
      const name = CharacterEvolution.nameAt(unit, stage), number = numberOf(unit, stage);
      const text = normalize([number, name, unit.district, roles[unit.role][0], ...unit.type.map(code => types[code][0]),
        stage === 0 ? unit.look : CharacterEvolution.lines[unit.id - 1].looks[stage - 1], CharacterEvolution.flavorAt(unit, stage)].join(" "));
      if (!terms.every(term => text.includes(term))) continue;
      const item = element("li"), button = element("button"), thumb = element("canvas");
      thumb.setAttribute("aria-hidden", "true");
      paintBookPortrait(thumb, unit.id, stage);
      button.type = "button"; button.dataset.unit = unit.id; button.dataset.stage = stage;
      button.setAttribute("aria-haspopup", "dialog");
      button.append(thumb, element("small", null, number), element("strong", null, name), element("span", null, formNames[stage]));
      button.addEventListener("click", () => openBook(unit, stage));
      item.append(button); rows.push(item);
    }
    get("index-volumes").replaceChildren(...rows);
    get("volume-found").textContent = rows.length ? rows.length + " 冊" : "条件に合う巻はありません。";
  }
  function route() {
    const index = location.hash === "#roster";
    get("volume-index").hidden = !index;
    get("library").hidden = index;
    for (const [id, current] of [["guide-index", index], ["guide-shelf", !index]]) {
      if (current) get(id).setAttribute("aria-current", "page");
      else get(id).removeAttribute("aria-current");
    }
    if (index) renderIndex();
    if (["#matchups", "#design"].includes(location.hash)) {
      const rolesOpen = location.hash === "#design";
      history.replaceState(history.state, "", location.href.split("#")[0] + "#shelf");
      get("guide-matchups").focus({preventScroll: true});
      TypeGuide.open(rolesOpen);
    }
  }
  get("index-filters").addEventListener("input", renderIndex);
  get("index-filters").addEventListener("submit", event => event.preventDefault());
  screenListen(window, "hashchange", async () => {
    if (book.open) await returnBook();
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    route();
  });

  function drawModel() {
    const frames = clips[motion];
    const frame = frames[Math.floor(elapsed * renderer.motionFps / 1000) % frames.length];
    const degree = Math.round(angle) % 360;
    if (frame !== drawnFrame || degree !== drawnAngle) {
      renderer.drawStack(canvas, frame, degree);
      drawnFrame = frame;
      drawnAngle = degree;
    }
  }
  function animate(now) {
    const delta = lastTime ? now - lastTime : 0;
    lastTime = now;
    elapsed += delta;
    if (rotating) angle = (angle + Math.min(delta, 100) * .034) % 360;
    drawModel();
    tick = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    if (book.open && clips && !document.hidden && (rotating || motion !== "idle")) {
      if (!tick) {
        lastTime = 0;
        tick = requestAnimationFrame(animate);
      }
    } else {
      cancelAnimationFrame(tick);
      tick = 0;
    }
  }

  const formButtons = formNames.map((label, index) => {
    const button = element("button");
    button.type = "button";
    button.append(element("span", null, label), element("small"));
    button.addEventListener("click", () => showForm(index));
    get("book-forms").append(button);
    return button;
  });

  function showForm(index) {
    const reached = stageOf(selected);
    if (index > reached) return;
    const line = CharacterEvolution.lines[selected.id - 1];
    const name = CharacterEvolution.nameAt(selected, index);
    get("book-stage").textContent = formNames[index] + "　／　育成 Lv." + levelOf(selected);
    get("book-name").textContent = name;
    get("plate-number").textContent = numberOf(selected, index);
    get("book-flavor").textContent = CharacterEvolution.flavorAt(selected, index);
    canvas.setAttribute("aria-label", name + "の立体モデル");
    formButtons.forEach((button, i) => {
      button.disabled = i > reached;
      button.setAttribute("aria-pressed", String(i === index));
      button.lastElementChild.textContent = numberOf(selected, i) + " · Lv." + (i ? line.levels[i - 1] : 1);
    });
    if (form !== index) {
      form = index;
      clips = renderer.bakeClips(evolvedModel(selected, index, renderer.spriteFor(selected)));
      drawnFrame = null;
      elapsed = 0;
      drawModel();
    }
    syncAnimation();
  }

  function volumeButton(id, stage) {
    const list = get("library").hidden ? get("index-volumes") : get("shelves");
    return list.querySelector(`button[data-unit="${id}"][data-stage="${stage}"]`);
  }
  function visibleRect(node) {
    const rect = node?.getBoundingClientRect();
    return rect?.width && rect.height && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight
      ? rect : null;
  }
  function prepareJacket(unit, stage, name) {
    const fromSpine = opener?.matches(".volume") && visibleRect(opener) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    book.classList.toggle("from-spine", Boolean(fromSpine));
    if (!fromSpine) return;
    jacketSpine.replaceChildren(...Array.from(opener.children, child => child.cloneNode(true)));
    jacketSpine.querySelector("canvas").getContext("2d").drawImage(opener.querySelector("canvas"), 0, 0);
    get("jacket-title").textContent = name;
    paintBookPortrait(get("jacket-portrait"), unit.id, stage);
  }
  function alignWithShelf() {
    if (opener && !opener.isConnected) opener = volumeButton(opener.dataset.unit, opener.dataset.stage);
    opener?.classList.add("in-hand");
    const anchor = opener?.matches(".volume") ? opener : opener?.querySelector("canvas");
    const source = visibleRect(anchor);
    if (!source) {
      book.style.removeProperty("--book-origin");
      return;
    }
    const target = book.getBoundingClientRect();
    // 見開きの右半分にある閉じた本を、選んだ背表紙または索引の絵に合わせる。
    const dx = source.left + source.width / 2 - (target.left + target.width * .75);
    const dy = source.top + source.height / 2 - (target.top + target.height / 2);
    const fromSpine = book.classList.contains("from-spine");
    const thickness = Math.max(source.width, target.width * .08);
    const scaleX = source.width / (fromSpine ? thickness : target.width / 2);
    const scaleY = source.height / target.height;
    if (fromSpine) {
      book.style.setProperty("--jacket-thickness", thickness + "px");
      book.style.setProperty("--spine-width", source.width + "px");
      book.style.setProperty("--spine-height", source.height + "px");
      book.style.setProperty("--spine-face-scale", `scale(${1 / scaleX}, ${1 / scaleY})`);
      book.style.setProperty("--spine-lift", `translate(${dx * .83}px, ${dy * .88 - 26}px) scale(${scaleX * 1.22}, ${scaleY * 1.22})`);
    }
    book.style.setProperty("--book-origin", `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`);
  }
  function coverSwingTime(animation) {
    if (!animation) return 0;
    // 2番目のキーフレームまでは表紙を閉じた角度のまま保つ。
    return animation.effect.getKeyframes()[1].computedOffset * animation.effect.getTiming().duration;
  }
  function revealBook(unit, stage) {
    opener?.classList.remove("in-hand");
    opener = volumeButton(unit.id, stage);
    returning = null;
    spread.inert = false;
    get("close-book").textContent = get("library").hidden ? "索引に戻る" : "本棚に戻る";
    const name = CharacterEvolution.nameAt(unit, stage);
    get("cover-title").textContent = name;
    paintBookPortrait(get("cover-portrait"), unit.id, stage);
    book.style.setProperty("--cover", types[unit.type[0]][1]);
    prepareJacket(unit, stage, name);
    book.showModal();
    alignWithShelf();
    const cover = leaf.getAnimations().find(a => coverAnimations.includes(a.animationName));
    clearTimeout(bookSoundTimer);
    bookSoundTimer = setTimeout(() => radio.play("bookOpen"), coverSwingTime(cover));
  }
  function returnBook(event) {
    event?.preventDefault();
    if (!book.open || returning) return returning;
    alignWithShelf();
    const animations = book.getAnimations({subtree: true}).filter(a => bookAnimations.has(a.animationName));
    clearTimeout(bookSoundTimer);
    radio.stop("cue");
    const cover = animations.find(a => coverAnimations.includes(a.animationName));
    // 表紙が閉じ切る瞬間に録音の打音を合わせる。
    const untilContact = cover ? cover.currentTime - coverSwingTime(cover) : 0;
    if (!cover || untilContact > 0) bookSoundTimer = setTimeout(() => radio.play("bookClose"), Math.max(0, untilContact - 114));
    if (!animations.some(a => a.currentTime > 0)) {
      book.close();
      return;
    }
    spread.inert = true;
    for (const animation of animations) animation.reverse();
    const finished = Promise.allSettled(animations.map(a => a.finished)).then(() => {
      if (returning === finished) book.close();
    });
    returning = finished;
    return finished;
  }
  function openBook(unit, stage) {
    if (document.querySelector("dialog:modal") || !isRegistered({unit, stage})) return;
    selected = unit;
    form = -1;
    motion = "idle";
    rotating = true;
    angle = 334;
    for (const button of motionButtons) button.setAttribute("aria-pressed", String(button.dataset.motion === motion));
    rotateButton.setAttribute("aria-pressed", "true");
    get("plate-district").textContent = unit.district;
    get("book-role").textContent = roles[unit.role][0];
    book.querySelector(".book-abilities").open = false;
    const ratings = roles[unit.role][1];
    get("book-attributes").replaceChildren(...metrics.map((label, index) => {
      const row = element("div");
      const value = element("dd");
      value.append(TypeGuide.abilityMeter(index, ratings[index]));
      row.append(element("dt", null, label), value);
      return row;
    }));
    const effects = typeCodes.map(code => [types[code][0], multiplier(code, unit.type)])
      .filter(([, value]) => value !== 1).sort((a, b) => b[1] - a[1]);
    get("book-defense").textContent = "受けるダメージ　" + effects.map(([label, value]) => label + " ×" + value).join("、");
    get("book-types").replaceChildren(...unit.type.map(code => {
      const [label, ink, tint] = types[code];
      const type = element("span", null, label);
      type.style.color = ink;
      type.style.background = tint;
      return type;
    }));
    showForm(stage);
    revealBook(unit, stage);
    syncAnimation();
  }
  for (const button of motionButtons) button.addEventListener("click", () => {
    motion = button.dataset.motion;
    elapsed = 0;
    lastTime = 0;
    for (const item of motionButtons) item.setAttribute("aria-pressed", String(item === button));
    drawModel();
    syncAnimation();
  });
  rotateButton.addEventListener("click", () => {
    rotating = !rotating;
    rotateButton.setAttribute("aria-pressed", String(rotating));
    syncAnimation();
  });
  get("close-book").form.addEventListener("submit", returnBook);
  book.addEventListener("cancel", returnBook);
  book.addEventListener("close", () => {
    if (book.open || !selected) return;
    opener?.classList.remove("in-hand");
    const returnTo = opener && volumeButton(opener.dataset.unit, opener.dataset.stage);
    (returnTo ?? get(get("library").hidden ? "guide-index" : "guide-shelf")).focus({preventScroll: true});
    opener = null;
    returning = null;
    spread.inert = false;
    clips = drawnFrame = selected = null;
    syncAnimation();
  });
  screenListen(document, "visibilitychange", syncAnimation);

  function refreshProgress() {
    renderShelf();
    route();
    if (book.open && selected) {
      if (session.state.members.includes(selected.id)) {
        showForm(Math.min(form, stageOf(selected)));
        alignWithShelf();
      } else returnBook();
    }
    CommandShell.refresh();
  }
  function syncProgress() {
    if (session.sync()) refreshProgress();
  }
  screenListen(window, "focus", syncProgress);
  screenListen(window, "storage", syncProgress);
  const requested = session.state.members.includes(requestedId) ? units[requestedId - 1] : null;
  const requestedForm = requested ? (params.has("form") ? Number(params.get("form")) : stageOf(requested)) : 0;
  if (requested) {
    district = districts.findIndex(([name]) => name === requested.district);
    const index = shelves[district].findIndex(entry => entry.unit === requested && entry.stage === requestedForm);
    if (index >= 0) shelfPage = Math.floor(index / perShelf);
  }
  CommandShell.bind(session, {radio, onSettingsChange: refreshProgress});
  renderShelf();
  route();
  if (requested && Number.isInteger(requestedForm) && requestedForm >= 0 && requestedForm <= 2) openBook(requested, requestedForm);
})();
