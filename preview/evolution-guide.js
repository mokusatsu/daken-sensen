"use strict";

(() => {
  const {units, types, roles, numberOf} = CharacterCatalog;
  const {lines, paths, speeds, stageAt, nameAt, flavorAt, paintPortrait} = CharacterEvolution;
  const renderer = createCharacterSprites();
  const get = id => document.getElementById(id);
  const stages = ["基本形態", "1進化", "2進化"];
  const perPage = 6;
  const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  const searchText = units.map(unit => normalize([...stages.map((_, i) => numberOf(unit, i)), unit.name, ...lines[unit.id-1].names, unit.district].join(" ")));
  const query = new URLSearchParams(location.search);
  const requested = new URLSearchParams(location.hash.slice(1)).get("unit") ?? query.get("unit");
  let unit = units.find(item => item.id === Number(requested)) ?? units[0];
  let results = units;
  let page = Math.floor((unit.id - 1) / perPage);
  let angle = 334;
  let sprites;

  function tag(name, text, className) {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  const cards = stages.map((label, stage) => {
    const card = tag("button", undefined, "form");
    card.type = "button";
    const stageView = tag("span", undefined, "specimen");
    const canvas = tag("canvas");
    canvas.setAttribute("aria-hidden", "true");
    stageView.append(tag("span", label, "stage-tag"), canvas);
    const caption = tag("span", undefined, "caption");
    const level = tag("small");
    const name = tag("strong");
    const flavor = tag("span", undefined, "form-flavor");
    flavor.id = "form-flavor-" + stage;
    card.setAttribute("aria-describedby", flavor.id);
    caption.append(level, name, flavor);
    card.append(stageView, caption);
    card.addEventListener("click", () => {
      get("level").value = stage ? lines[unit.id - 1].levels[stage - 1] : 1;
      updateLevel();
    });
    get("forms").append(card);
    return {card, canvas, level, name, flavor};
  });
  for (const [code, label] of Object.entries(paths)) get("path").add(new Option(label, code));
  speeds.forEach(([label], i) => get("speed").add(new Option((i + 1) + " · " + label, i + 1)));
  const back = new URL("character-roster.html" + location.search, location.href);
  back.searchParams.delete("unit");
  get("catalog").href = back.href;

  function drawForms() {
    for (const [i, card] of cards.entries()) renderer.drawStack(card.canvas, sprites[i], angle);
  }
  function updateLevel() {
    const level = Number(get("level").value);
    const line = lines[unit.id - 1];
    const stage = stageAt(unit.id, level);
    get("level-readout").textContent = "Lv." + level;
    get("level").setAttribute("aria-valuetext", "レベル" + level + "、" + stages[stage]);
    get("level-state").replaceChildren(tag("b", nameAt(unit, stage)), stage < 2
      ? "　次は Lv." + line.levels[stage] + " で「" + line.names[stage] + "」に進化。"
      : "　最終形態に到達。");
    cards.forEach(({card}, i) => card.setAttribute("aria-pressed", String(stage === i)));
  }
  function showUnit() {
    const line = lines[unit.id-1];
    get("unit-name").textContent = unit.name;
    get("number").textContent = numberOf(unit) + "–" + numberOf(unit, 2);
    get("district").textContent = unit.district;
    get("growth").textContent = paths[line.path];
    get("pace").textContent = line.speed + " / 10 · " + speeds[line.speed-1][0];
    const labels = unit.type.map(code => {
      const [label, color, background] = types[code];
      const pill = tag("span", label);
      pill.style.color = color;
      pill.style.background = background;
      return pill;
    });
    get("labels").replaceChildren(...labels, tag("span", roles[unit.role][0]));
    sprites = evolutionSprites(unit, renderer);
    cards.forEach(({card, level, name, flavor}, i) => {
      const unlock = i ? line.levels[i-1] : 1;
      const caption = nameAt(unit, i);
      level.textContent = numberOf(unit, i) + " · Lv." + unlock;
      name.textContent = caption;
      flavor.textContent = flavorAt(unit, i);
      card.title = i ? (EvolutionBodies.looks(unit.id) ?? line.looks)[i-1] : unit.look;
      card.setAttribute("aria-label", numberOf(unit, i) + "、" + stages[i] + "、" + caption + "、レベル" + unlock + "。" + card.title);
    });
    drawForms();
    updateLevel();
  }
  function select(next) {
    unit = next;
    const url = new URL(location.href);
    url.searchParams.set("unit", unit.id);
    url.hash = "";
    try {
      history.replaceState(history.state, "", url);
    } catch {
      location.replace("#unit=" + unit.id);
    }
    showUnit();
  }
  function showList() {
    const pages = Math.ceil(results.length / perPage);
    get("total").textContent = results.length + " 系統";
    get("page").textContent = pages ? (page+1) + " / " + pages : "0 / 0";
    get("prev").disabled = page === 0;
    get("next").disabled = page+1 >= pages;
    get("dossier").hidden = !pages;
    get("empty").hidden = Boolean(pages);
    get("results").replaceChildren(...results.slice(page*perPage, (page+1)*perPage).map(item => {
      const row = tag("li");
      const button = tag("button", undefined, "entry");
      button.type = "button";
      button.dataset.id = item.id;
      if (item === unit) button.setAttribute("aria-current", "true");
      const icon = tag("canvas");
      icon.setAttribute("aria-hidden", "true");
      paintPortrait(icon, item.id, 0);
      const text = tag("span");
      text.append(tag("small", numberOf(item) + " · " + paths[lines[item.id-1].path]), tag("strong", item.name));
      button.append(icon, text);
      row.append(button);
      return row;
    }));
  }
  function filter() {
    const path = get("path").value;
    const speed = Number(get("speed").value);
    const words = normalize(get("search").value).trim().split(/\s+/).filter(Boolean);
    results = units.filter(item => {
      const line = lines[item.id-1];
      return (!path || line.path === path) && (!speed || line.speed === speed)
        && words.every(word => searchText[item.id-1].includes(word));
    });
    if (results.length && !results.includes(unit)) select(results[0]);
    page = Math.max(0, Math.floor(results.indexOf(unit) / perPage));
    showList();
  }
  get("search").addEventListener("input", filter);
  for (const id of ["path", "speed"]) get(id).addEventListener("change", filter);
  get("clear").addEventListener("click", () => {
    for (const id of ["path", "speed", "search"]) get(id).value = "";
    filter();
    get("search").focus();
  });
  get("results").addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    select(units[Number(button.dataset.id)-1]);
    for (const entry of get("results").querySelectorAll("button")) {
      if (entry === button) entry.setAttribute("aria-current", "true");
      else entry.removeAttribute("aria-current");
    }
    if (matchMedia("(max-width: 700px)").matches) get("dossier").scrollIntoView({block: "start"});
  });
  for (const [id, step] of [["prev", -1], ["next", 1]]) get(id).addEventListener("click", () => {
    page += step;
    select(results[page*perPage]);
    showList();
  });
  for (const [id, turn] of [["left", -45], ["front", 0], ["right", 45]]) get(id).addEventListener("click", () => {
    angle = turn ? (angle + turn + 360) % 360 : 0;
    drawForms();
  });
  get("level").addEventListener("input", updateLevel);
  showUnit();
  showList();
})();
