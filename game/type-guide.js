"use strict";

const TypeGuide = (() => {
  const {types, typeCodes, roles, metrics, ratingLimits, multiplier} = CharacterCatalog;
  let dialog;

  function abilityMeter(index, rating) {
    const meter = document.createElement("span");
    const value = rating / ratingLimits[index] * 5;
    meter.className = "ability-meter";
    meter.setAttribute("role", "meter");
    meter.setAttribute("aria-label", metrics[index]);
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "5");
    meter.setAttribute("aria-valuenow", value);
    for (let i = 0; i < 5; i++) {
      const segment = document.createElement("span");
      const fill = Math.max(0, Math.min(1, value - i)) * 100;
      segment.style.setProperty("--ability-fill", fill + "%");
      meter.append(segment);
    }
    return meter;
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.id = "type-dialog";
    dialog.dataset.bgm = "briefing";
    dialog.setAttribute("aria-labelledby", "type-guide-title");
    dialog.innerHTML = `<header class="reference-head"><h2 id="type-guide-title">タイプ相性</h2>
      <form method="dialog"><button type="submit" aria-keyshortcuts="Escape" autofocus>閉じる</button></form></header>
      <div class="reference-tabs" role="group" aria-label="表示する資料">
        <button id="tab-types" type="button" aria-controls="type-chart">タイプ相性</button>
        <button id="tab-roles" type="button" aria-controls="role-chart">役割ガイド</button></div>
      <section id="type-chart"><div class="match-form" id="match-form">
        <label>攻撃タイプ<select id="attack-type"></select></label>
        <label>防御タイプ1<select id="defense-type"></select></label>
        <label>防御タイプ2<select id="defense-second"><option value="">なし</option></select></label>
        <output id="match-result" aria-live="polite" aria-label="ダメージ倍率"></output></div>
        <div class="reference-scroll" tabindex="0" role="region" aria-label="タイプ相性表">
          <table id="matrix" aria-label="タイプ相性表。行は攻撃側、列は防御側"></table></div></section>
      <section id="role-chart" hidden><p>出撃費のバーが長いほど高く、再出撃のバーが長いほど早い。</p>
        <div class="reference-scroll" tabindex="0" role="region" aria-label="役割と能力">
          <table id="role-ratings" aria-label="10役割の能力と攻撃範囲"></table></div></section>`;
    document.body.append(dialog);
    const get = id => dialog.querySelector("#" + id);
    const attack = get("attack-type"), first = get("defense-type"), second = get("defense-second");
    for (const select of [attack, first, second]) {
      for (const code of typeCodes) select.add(new Option(types[code][0], code));
    }
    attack.value = "F"; first.value = "G"; second.value = "M";
    function calculate() {
      if (first.value === second.value) second.value = "";
      for (const option of second.options) option.disabled = first.value === option.value;
      get("match-result").textContent = "×" + multiplier(attack.value, [first.value, second.value].filter(Boolean));
    }
    get("match-form").addEventListener("change", calculate);
    calculate();
    function label(row, value, scope) {
      const th = document.createElement("th");
      th.scope = scope; th.textContent = value; row.append(th);
    }
    const matrix = get("matrix"), heading = matrix.createTHead().insertRow(), body = matrix.createTBody();
    label(heading, "攻撃＼防御", "col");
    for (const code of typeCodes) label(heading, types[code][0], "col");
    for (const code of typeCodes) {
      const row = body.insertRow();
      label(row, types[code][0], "row");
      for (const defense of typeCodes) {
        const cell = row.insertCell(), value = multiplier(code, [defense]);
        cell.textContent = "×" + value; cell.dataset.effect = value;
      }
    }
    const table = get("role-ratings"), columns = table.createTHead().insertRow(), rows = table.createTBody();
    for (const name of ["役割", ...metrics, "対象", "特徴"]) label(columns, name, "col");
    for (const [name, ratings, target, summary] of Object.values(roles)) {
      const row = rows.insertRow();
      label(row, name, "row");
      ratings.forEach((rating, index) => row.insertCell().append(abilityMeter(index, rating)));
      row.insertCell().textContent = target;
      row.insertCell().textContent = summary;
    }
    get("tab-types").addEventListener("click", () => choose(false));
    get("tab-roles").addEventListener("click", () => choose(true));
  }
  function choose(showRoles) {
    dialog.querySelector("#type-chart").hidden = showRoles;
    dialog.querySelector("#role-chart").hidden = !showRoles;
    dialog.querySelector("#tab-types").setAttribute("aria-pressed", String(!showRoles));
    dialog.querySelector("#tab-roles").setAttribute("aria-pressed", String(showRoles));
    dialog.querySelector("#type-guide-title").textContent = showRoles ? "役割ガイド" : "タイプ相性";
  }
  function open(showRoles = false) {
    if (!dialog) build();
    choose(showRoles);
    if (!dialog.open) dialog.showModal();
  }
  screenListen(document, "click", event => {
    const button = event.target.closest("[data-type-guide]");
    if (button) {
      button.focus({preventScroll: true});
      open();
    }
  });
  return {open, abilityMeter};
})();
