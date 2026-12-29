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
  const volumes = shelves.flat().sort((a, b) => entryNumber(a.unit, a.stage) - entryNumber(b.unit, b.stage));
  const narrow = matchMedia("(max-width: 650px)");
  let perRow = narrow.matches ? 6 : 15;
  let perShelf = perRow * 2;
  screenListen(narrow, "change", () => {
    const first = shelfPage * perShelf;
    perRow = narrow.matches ? 6 : 15;
    perShelf = perRow * 2;
    shelfPage = Math.floor(first / perShelf);
    renderShelf();
  });
  const renderer = createCharacterSprites();
  const assignedAttacks = createAssignedAttacks(renderer, .65);
  let attackTiming;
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
  let motion = "idle", rotating = true, angle = 334, elapsed = 0, fortSeconds = 0;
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
    slot.value = entryNumber(unit, stage);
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

  const picker = get("district-picker");
  function selectDistrict(index) {
    district = index;
    shelfPage = 0;
    renderShelf();
  }
  picker.addEventListener("change", () => selectDistrict(picker.selectedIndex));
  const indexButtons = districts.map(([name], index) => {
    picker.add(new Option(name, index));
    const item = element("li");
    const button = element("button");
    button.type = "button";
    button.append(element("span", null, name), element("small"));
    button.addEventListener("click", () => selectDistrict(index));
    item.append(button);
    get("guide-districts").append(item);
    return button;
  });

  function renderShelf() {
    ownedForms = new Map(session.state.members.map(id => [id, stageOf(units[id - 1])]));
    const group = shelves[district];
    picker.selectedIndex = district;
    const counts = shelves.map(entries => entries.filter(isRegistered).length);
    indexButtons.forEach((button, i) => {
      if (i === district) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.lastElementChild.textContent = counts[i] + "/" + shelves[i].length;
      picker.options[i].text = districts[i][0] + "　" + button.lastElementChild.textContent;
    });
    const visible = group.slice(shelfPage * perShelf, (shelfPage + 1) * perShelf);
    const numberLabel = entry => numberOf(entry.unit, entry.stage);
    const consecutive = visible.every(({unit, stage}, i) =>
      entryNumber(unit, stage) === entryNumber(visible[0].unit, visible[0].stage) + i);
    get("district-range").textContent = consecutive
      ? numberLabel(visible[0]) + "–" + numberLabel(visible.at(-1))
      : "第" + (district + 1) + "地区";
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
      row.style.setProperty("--books", perRow);
      row.start = entryNumber(entries[0].unit, entries[0].stage);
      row.setAttribute("aria-label", consecutive ? numberLabel(entries[0]) + " から " + numberLabel(entries.at(-1))
        : districts[district][0] + (start === 0 ? " 上段" : " 下段"));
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
  const unitByStone = new Map(units.map(unit => [unit.sourceId ?? unit.id, unit]));
  const sites = new Map(), fields = [];
  for (const stage of commandData.stages) {
    if (stage.country === "chiba") {
      for (const key of chibaSites[stage.id].stones) sites.set(key, stage);
    }
    const entry = regionalBattleFields.find(stage);
    if (entry) fields.push({stage, entry, fortName: entry.fortName ?? entry.landmark});
  }
  const collections = {
    roster: {label: "仲間", counter: "冊", hint: "図鑑番号・名前・説明", items: volumes},
    stones: {label: "チバストーン", counter: "個", hint: "石の名前・仲間・入手場所", items: stoneCatalog},
    maps: {label: "マップ", counter: "面", hint: "番号・地名・戦場名", items: fields},
    forts: {label: "敵拠点", counter: "件", hint: "番号・地名・建物名", items: fields},
  };
  const indexState = Object.fromEntries(Object.keys(collections).map(key =>
    [key, {first: 0, query: "", country: "", region: ""}]));
  const search = get("volume-search"), list = get("index-volumes"), options = get("index-options");
  const country = get("field-country"), region = get("field-region"), filters = get("guide-filters");
  const indexPanel = get("volume-index");
  let kind = "roster", matches = [], indexPage = 0, pageSize = 0;
  const hasStone = stone => session.state.stones.includes(stone.id);
  const cleared = stage => savedFront(session.state, stage.country).cleared.includes(stage.id);
  const serial = n => "#" + String(n).padStart(3, "0");

  function updateTotal() {
    const {items, counter, label} = collections[kind];
    indexPanel.setAttribute("aria-label", label + "の索引");
    const test = kind === "roster" ? isRegistered : kind === "stones" ? hasStone : item => cleared(item.stage);
    get("guide-count").textContent = items.filter(test).length;
    get("guide-total").textContent = "/ " + items.length + " " + counter;
  }
  function setRegions() {
    const names = fields.filter(({stage}) => !country.value || stage.country === country.value).map(({stage}) => stage.region);
    region.replaceChildren(new Option("すべて", ""), ...Array.from(new Set(names), name => new Option(name, name)));
  }
  function changeFilters() {
    Object.assign(indexState[kind], {first: 0, query: search.value, country: country.value, region: region.value});
    renderIndex();
  }
  for (const [id, label, values] of [["volume-type", "タイプ", types], ["volume-role", "役割", roles]]) {
    FilterPicker.bind(get(id), label, Object.entries(values).map(([key, [name]]) => [key, name]), changeFilters);
  }
  for (const [name] of districts) get("volume-district").add(new Option(name, name));
  for (const key of Object.keys(regionalFieldIndex)) country.add(new Option(campaignLevels[key].name, key));
  options.addEventListener("change", event => {
    if (event.target === country) setRegions();
    changeFilters();
  });
  search.addEventListener("input", changeFilters);
  get("index-filters").addEventListener("submit", event => event.preventDefault());
  get("filter-open").addEventListener("click", () => {
    filters.append(options);
    filters.showModal();
  });
  filters.addEventListener("close", () => get("index-filters").append(options));
  // 絞り込みを折りたたんだ画面でも、タイプと役割を直接選べるようにする。
  screenListen(window, "keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        kind !== "roster" || document.querySelector("dialog:modal") || !get("filter-open").offsetWidth ||
        document.activeElement.matches("input, textarea, select, [contenteditable]")) return;
    const id = {t: "volume-type", r: "volume-role"}[event.key.toLowerCase()];
    if (!id) return;
    event.preventDefault();
    get("filter-open").click();
    get(id).click();
  });

  function renderIndex() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    function accept(...parts) {
      if (!terms.length) return true;
      const text = normalize(parts.join(" "));
      return terms.every(term => text.includes(term));
    }
    matches = [];
    if (kind === "roster") {
      const type = get("volume-type").value, role = get("volume-role").value, area = get("volume-district").value;
      for (const {unit, stage} of volumes) {
        if (!isRegistered({unit, stage}) || type && !unit.type.includes(type) || role && unit.role !== role || area && unit.district !== area) continue;
        const name = CharacterEvolution.nameAt(unit, stage), number = numberOf(unit, stage);
        if (!accept(number, name, unit.district, unit.region, roles[unit.role][0], ...unit.type.map(code => types[code][0]),
          stage === 0 ? unit.look : CharacterEvolution.lines[unit.id - 1].looks[stage - 1], CharacterEvolution.flavorAt(unit, stage))) continue;
        matches.push({unit, stage, name, number, caption: formNames[stage]});
      }
    } else if (kind === "stones") {
      const owned = get("stone-owned").value;
      for (const stone of stoneCatalog) {
        const found = hasStone(stone), site = sites.get(stone.id), unit = unitByStone.get(stone.id);
        const number = serial(stone.id);
        if (owned && found !== (owned === "yes")) continue;
        if (!accept(number, stone.name, site.name, site.region, ...formNames.map((_, i) => CharacterEvolution.nameAt(unit, i)))) continue;
        matches.push({stone, site, unit, number, name: stone.name, caption: found ? "入手済み" : "未入手"});
      }
    } else {
      for (const location of fields) {
        const {stage, entry, fortName} = location;
        if (country.value && country.value !== stage.country || region.value && region.value !== stage.region) continue;
        const number = serial(stage.number), locked = !cleared(stage);
        const name = kind === "maps" ? entry.name : fortName;
        if (!(locked ? accept(number) : accept(number, stage.name, stage.region, campaignLevels[stage.country].name,
          entry.name, fortName, entry.landmark))) continue;
        matches.push({...location, number, locked, name, caption: stage.name});
      }
    }
    const count = [...options.querySelectorAll("button,select")].filter(node => !node.closest("[hidden]") && node.value).length;
    const locations = kind === "maps" || kind === "forts";
    const title = locations ? "戦区・地方" : "絞り込み";
    get("filter-open").textContent = count ? title + " " + count : title;
    get("filter-area").textContent = locations ? [campaignLevels[country.value]?.name, region.value].filter(Boolean).join("・") : "";
    get("filters-title").textContent = locations ? "戦区・地方区分" : "絞り込み";
    get("volume-found").textContent = matches.length + " " + collections[kind].counter;
    renderIndexPage();
  }

  function indexCard(item) {
    const {unit, stage, number, name, stone, entry} = item;
    const row = element("li");
    if (item.locked) {
      row.className = "unclaimed";
      row.append(element("small", null, number), element("span", null, "未制圧"));
      return row;
    }
    const button = element("button"), thumb = element("canvas");
    thumb.setAttribute("aria-hidden", "true");
    button.type = "button";
    button.dataset.number = number;
    button.setAttribute("aria-haspopup", "dialog");
    if (stone) {
      thumb.width = thumb.height = 96;
      ChibaStones.draw(thumb, stone.id, 0, 1.22);
      button.classList.toggle("unfound", !hasStone(stone));
      button.addEventListener("click", () => openEntry(item, button));
    } else if (entry) {
      GuideFields.thumbnail(thumb, entry, kind === "forts").catch(() => { thumb.classList.add("missing"); });
      button.addEventListener("click", () => openEntry(item, button));
    } else {
      paintBookPortrait(thumb, unit.id, stage);
      button.dataset.unit = unit.id;
      button.dataset.stage = stage;
      button.addEventListener("click", () => openBook(unit, stage));
    }
    button.append(thumb, element("small", null, number), element("strong", null, name), element("span", null, item.caption));
    row.append(button);
    return row;
  }
  function renderIndexPage(resize = false) {
    if (indexPanel.hidden) return;
    const grid = getComputedStyle(list);
    const columns = grid.gridTemplateColumns.split(" ").length;
    const gap = parseFloat(grid.rowGap);
    const rows = Math.floor((list.getBoundingClientRect().height + gap) / (parseFloat(grid.gridAutoRows) + gap));
    const size = columns * Math.max(1, rows);
    if (resize && size === pageSize) return;
    const state = indexState[kind];
    const focused = list.contains(document.activeElement) ? document.activeElement : null;
    const anchor = opener ?? focused;
    if (resize && anchor) {
      const position = matches.findIndex(item => item.number === anchor.dataset.number);
      if (position >= 0) state.first = position;
    }
    pageSize = size;
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    indexPage = Math.min(pages - 1, Math.floor(state.first / pageSize));
    get("index-page").textContent = (indexPage + 1) + " / " + pages;
    get("index-prev").disabled = indexPage === 0;
    get("index-next").disabled = indexPage + 1 === pages;
    const start = indexPage * pageSize;
    list.replaceChildren(...matches.slice(start, start + pageSize).map(indexCard));
    if (!matches.length) list.append(element("li", "empty-index", "条件に合う項目はありません。"));
    if (focused) list.querySelector(`[data-number="${focused.dataset.number}"]`)?.focus({preventScroll: true});
  }
  for (const [id, step] of [["index-prev", -1], ["index-next", 1]]) get(id).addEventListener("click", () => {
    indexState[kind].first = (indexPage + step) * pageSize;
    renderIndexPage();
  });
  new ResizeObserver(() => renderIndexPage(true)).observe(list);

  function route() {
    const hash = location.hash.slice(1);
    const index = Object.hasOwn(collections, hash);
    kind = index ? hash : "roster";
    const allies = kind === "roster";
    get("main").dataset.kind = kind;
    get("main").toggleAttribute("data-index", index);
    indexPanel.hidden = !index;
    get("library").hidden = index;
    get("guide-shelf").hidden = get("guide-index").hidden = !allies;
    if (allies) get("guide-allies").href = index ? "#roster" : "#shelf";
    for (const link of document.querySelectorAll(".guide-toolbar a")) {
      if (link.hash === (index ? "#" + kind : "#shelf")) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    updateTotal();
    if (index) {
      const state = indexState[kind];
      search.value = state.query;
      search.placeholder = collections[kind].hint;
      get("volume-type").hidden = get("volume-role").hidden = get("volume-district").parentElement.hidden = !allies;
      get("stone-owned").parentElement.hidden = kind !== "stones";
      country.parentElement.hidden = region.parentElement.hidden = allies || kind === "stones";
      country.value = state.country;
      setRegions();
      region.value = state.region;
      renderIndex();
    }
    if (["#matchups", "#design"].includes(location.hash)) {
      const rolesOpen = location.hash === "#design";
      history.replaceState(history.state, "", location.href.split("#")[0] + "#shelf");
      get("guide-matchups").focus({preventScroll: true});
      TypeGuide.open(rolesOpen);
    }
  }
  screenListen(window, "hashchange", async () => {
    if (filters.open) filters.close();
    if (zoom.open) closeZoom();
    if (book.open) await returnBook();
    if (screenLife.signal.aborted) return;
    route();
  });

  const zoom = get("guide-zoom"), paired = get("paired-field"), details = get("guide-details");
  const plate = book.querySelector(".plate-art"), status = get("field-status");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let itemOpen = null, fieldView = null, frame = -1;
  function setupSpread(category) {
    const ally = category === "roster", stone = category === "stones";
    book.dataset.kind = category;
    book.classList.remove("unfound", "from-spine");
    for (const node of book.querySelectorAll(".motion-switch,.entry-facts,.book-abilities,.forms")) node.hidden = !ally;
    get("book-flavor").hidden = stone;
    rotateButton.hidden = category === "maps";
    rotateButton.disabled = category === "forts" && !fieldView;
    get("book-zoom").hidden = category !== "maps";
    details.hidden = ally;
    paired.hidden = ally || stone;
    canvas.hidden = false;
    status.hidden = true;
    book.querySelector(".record").scrollTop = 0;
  }
  function facts(rows) {
    const table = element("dl", "guide-facts");
    for (const [label, value] of rows) table.append(element("dt", null, label), element("dd", null, value));
    details.replaceChildren(table);
  }
  function showStone({stone, site, unit, number}) {
    setupSpread("stones");
    book.classList.toggle("unfound", !hasStone(stone));
    get("plate-district").textContent = "チバストーン";
    get("plate-number").textContent = number;
    get("book-stage").textContent = hasStone(stone) ? "入手済み" : "未入手";
    get("book-name").textContent = stone.name;
    canvas.setAttribute("aria-label", stone.name + "の立体モデル");
    canvas.width = canvas.height = 320;
    ChibaStones.draw(canvas, stone.id, angle, 1.17);
    facts([["入手場所", "千葉戦区 ／ " + site.name], ["語源", stone.origin],
      ["色", [stone.base, stone.accent, stone.clarity].join("・")], ["カット", stone.cut], ["紋章", stone.seal]]);
    const recruited = session.state.members.includes(unit.id);
    const forms = element("div", "stone-line");
    forms.classList.toggle("unrecruited", !recruited);
    formNames.forEach((_, i) => {
      const form = element("div"), portrait = element("canvas");
      paintBookPortrait(portrait, unit.id, i);
      form.append(portrait, recruited ? CharacterEvolution.nameAt(unit, i) : "？？？");
      forms.append(form);
    });
    details.append(element("h3", null, "対応する仲間"), forms);
  }
  function showField(fort) {
    const {stage, entry, number, fortName} = itemOpen;
    setupSpread(fort ? "forts" : "maps");
    const {definition, field} = fieldView ?? {};
    const name = fort ? fortName : entry.name;
    get("plate-district").textContent = fort ? "敵拠点" : "マップ";
    get("plate-number").textContent = number;
    get("book-stage").textContent = [campaignLevels[stage.country].name, stage.region, stage.name].join(" ／ ");
    get("book-name").textContent = name;
    get("book-flavor").textContent = fort ? entry.fortDescription : definition?.description ?? "";
    canvas.setAttribute("aria-label", name);
    paired.textContent = fort ? "マップを見る" : "敵拠点を見る";
    paired.disabled = get("book-zoom").disabled = !field;
    details.replaceChildren();
    if (!field) {
      canvas.hidden = true;
      status.hidden = false;
      status.textContent = "読み込み中…";
      return;
    }
    facts(fort ? [["マップ", entry.name]] : [["取材地", definition.site], ["敵拠点", fortName]]);
    if (fort) fieldView.drawFort(canvas, angle, fortSeconds);
    else GuideFields.panorama(canvas, field, reduced.matches ? null : 0);
    frame = fort ? elapsed : -1;
    syncAnimation();
  }
  async function openEntry(item, button) {
    if (document.querySelector("dialog:modal")) return;
    itemOpen = item;
    fieldView = selected = clips = null;
    angle = elapsed = fortSeconds = 0;
    frame = -1;
    rotating = !reduced.matches;
    rotateButton.setAttribute("aria-pressed", String(rotating));
    opener = button;
    if (item.stone) showStone(item);
    else showField(kind === "forts");
    get("cover-title").textContent = item.name;
    const source = button.querySelector("canvas");
    const cover = element("canvas");
    cover.id = "cover-portrait";
    get("cover-portrait").replaceWith(cover);
    if (item.stone) {
      cover.width = source.width;
      cover.height = source.height;
      cover.getContext("2d").drawImage(source, 0, 0);
    } else GuideFields.thumbnail(cover, item.entry, kind === "forts").catch(() => { cover.hidden = true; });
    book.style.setProperty("--cover", {stones: "#325873", maps: "#24665c", forts: "#804837"}[kind]);
    revealBook();
    syncAnimation();
    if (item.entry) {
      try {
        const view = await GuideFields.load(item.entry);
        if (screenLife.signal.aborted || !book.open || itemOpen !== item) return;
        fieldView = view;
        showField(kind === "forts");
      } catch (error) {
        if (screenLife.signal.aborted || !book.open || itemOpen !== item) return;
        console.error(error);
        status.hidden = false;
        status.textContent = "読み込めませんでした。もう一度開いてください。";
      }
    }
  }
  paired.addEventListener("click", () => showField(book.dataset.kind === "maps"));
  get("book-zoom").addEventListener("click", () => {
    get("zoom-title").textContent = get("book-name").textContent;
    zoom.append(canvas);
    zoom.showModal();
  });
  function closeZoom() {
    plate.prepend(canvas);
    if (zoom.open) zoom.close();
  }
  zoom.addEventListener("close", closeZoom);
  function restoreOpener() {
    if (!opener || opener.isConnected) return opener;
    return opener.dataset.number ? list.querySelector(`button[data-number="${opener.dataset.number}"]`)
      : volumeButton(opener.dataset.unit, opener.dataset.stage);
  }

  function drawModel() {
    const degree = Math.round(angle) % 360;
    const time = elapsed * renderer.motionFps / 1000;
    if (motion === "attack") {
      const subframe = Math.floor(time * 6) % (attackTiming.frames * 6);
      if (drawnFrame === subframe && drawnAngle === degree) return;
      const sprite = clips.idle[0];
      const x = Math.max(58, sprite.frameHalf + 26), y = sprite.floor + 28;
      canvas.width = x * 2 + 1;
      canvas.height = y + Math.max(36, sprite.frameHeight - sprite.floor + 12);
      assignedAttacks.paint(canvas.getContext("2d"), selected, form, degree, x, y, subframe / 6, attackTiming);
      drawnFrame = subframe;
      drawnAngle = degree;
      return;
    }
    const frames = clips[motion];
    const frame = frames[Math.floor(time) % frames.length];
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
    if (selected) {
      if (rotating) angle = (angle + Math.min(delta, 100) * .034) % 360;
      drawModel();
    } else if (itemOpen?.stone || book.dataset.kind === "forts") {
      if (elapsed - frame >= 33) {
        const step = Math.min(elapsed - frame, 100);
        angle = (angle + step * .034) % 360;
        fortSeconds += step / 1000;
        frame = elapsed;
        if (itemOpen.stone) ChibaStones.draw(canvas, itemOpen.stone.id, angle, 1.17);
        else fieldView.drawFort(canvas, angle, fortSeconds);
      }
    } else if (fieldView && frame !== Math.floor(elapsed * .012)) {
      frame = Math.floor(elapsed * .012);
      GuideFields.panorama(canvas, fieldView.field, frame / 12);
    }
    tick = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    const moving = clips ? rotating || motion !== "idle" : itemOpen?.stone ? rotating
      : fieldView && (book.dataset.kind === "forts" ? rotating : fieldView.field.hasMotion && !reduced.matches);
    if (book.open && !document.hidden && moving) {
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
      const keys = renderer.attackCycles[selected.role][1];
      attackTiming = {frames: keys.length, impactFrames: keys.flatMap((key,i) => key[3] === 1 ? [i] : [])};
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
    opener = restoreOpener();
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
  function revealBook() {
    returning = null;
    spread.inert = false;
    get("close-book").textContent = get("library").hidden ? "索引に戻る" : "本棚に戻る";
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
    setupSpread("roster");
    itemOpen = fieldView = null;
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
    opener = volumeButton(unit.id, stage);
    const name = CharacterEvolution.nameAt(unit, stage);
    get("cover-title").textContent = name;
    get("cover-portrait").hidden = false;
    paintBookPortrait(get("cover-portrait"), unit.id, stage);
    book.style.setProperty("--cover", types[unit.type[0]][1]);
    prepareJacket(unit, stage, name);
    revealBook();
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
    if (book.open) return;
    opener?.classList.remove("in-hand");
    const returnTo = restoreOpener();
    (returnTo ?? document.querySelector(".guide-tabs [aria-current]")).focus({preventScroll: true});
    opener = null;
    returning = null;
    spread.inert = false;
    clips = drawnFrame = selected = itemOpen = fieldView = null;
    syncAnimation();
  });
  screenListen(document, "visibilitychange", syncAnimation);
  screenListen(reduced, "change", () => {
    if (reduced.matches && itemOpen) {
      rotating = false;
      rotateButton.setAttribute("aria-pressed", "false");
    }
    syncAnimation();
  });

  function refreshProgress() {
    renderShelf();
    route();
    if (book.open && itemOpen?.stone) showStone(itemOpen);
    if (book.open && itemOpen?.entry && !cleared(itemOpen.stage)) {
      closeZoom();
      returnBook();
    }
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
  if (kind === "roster" && requested && Number.isInteger(requestedForm) && requestedForm >= 0 && requestedForm <= 2) openBook(requested, requestedForm);
})();
