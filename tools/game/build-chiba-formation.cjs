// 本編と同じ編成テンプレートから、セーブを分離した千葉戦区の試作画面を作る。
const fs = require("node:fs");
const {resolve} = require("node:path");
const {root, renderTemplate, inlineJson} = require("./browser.cjs");
const read = path => fs.readFileSync(resolve(root,path),"utf8");
const map = JSON.parse(read("preview/chiba-stage-map.html").match(/id="map-assets"[^>]*>(.*?)<\/script>/s)[1]);
const scripts = read("preview/chiba-stones.html").match(/<script src="(?!\.\.\/game\/|chiba-stones\.js")[^"]+\.js"><\/script>/g);
const fields = {
  ENTRY_BASE:'<base href="../game/"><link rel="stylesheet" href="../preview/chiba-formation.css">',
  ENTRY_MODE:'data-players="demo"',
  DEMO_LINKS:'data-demo-guide="../preview/character-roster-evolution.html"',
  DEMO_ACTION:'<button class="button" id="reset-stones" type="button">入手状態をリセット</button>',
  DEMO_MENU:`<template id="demo-navigation" data-title="部隊編成">
    <a id="nav-home" href="../preview/index.html">デモ一覧</a>
    <a id="nav-map" href="../preview/chiba-stage-map.html">千葉戦区</a>
    <a id="nav-team" href="../preview/chiba-formation.html">編成・育成</a>
    <a id="nav-roster" href="../preview/chiba-stones.html">チバストーン図鑑</a>
  </template>`
};
let html = renderTemplate(read("tools/game/formation.template.html").replaceAll("\r\n","\n"),fields);
function edit(from,to) {
  if(!html.includes(from)) throw Error("編成テンプレートの変更を確認 "+from);
  html=html.replaceAll(from,()=>to);
}
edit("<title>部隊編成", "<title>千葉戦区・部隊編成の試作");
edit('<template id="campaign-screen"',scripts.join("\n").replaceAll('src="','src="../preview/')+
  '\n<script src="../preview/chiba-animation-plans.js"></script><script src="../preview/chiba-formation.js"></script>\n<template id="campaign-screen"');
edit('const data = formationData;',`const data = formationData;
const gems = setupChibaFormation(${inlineJson(map.areas.map(a=>a.name))}, () => renderTraining(trainingCard));`);
edit('data.cards.slice(0, 9)','data.cards.slice()');
edit("typing-war.formation-demo.v1","typing-war.chiba-formation.v1");
edit("typing-war.formation-roster-size.v1","typing-war.chiba-roster-size.v1");
edit('localStorage.getItem(rosterSizeKey)','localStorage.getItem(rosterSizeKey) || "smallest"');
edit("slots: [...data.starters]", "slots: [81,3,23,16,61]");
edit("[card.id, 1]", "[card.id, gems.level(card.id)]");
edit("experience: data.experience,", "experience: 11593200, stones: gems.initial(),");
edit("if (!saved) return initial;", "if (!saved) return initial;\n    if (Array.isArray(saved.stones)) initial.stones = saved.stones;");
edit("allyLevelCap(session?.state)", "90");
edit("session && owned.has(requestedId)", "owned.has(requestedId)");
edit("state.slots[0] ?? data.starters[0]", "61");
edit("let candidate = owned.get(initialId);", "if (requestedSlot < 0 && state.slots.includes(initialId)) activeSlot = state.slots.indexOf(initialId);\nlet candidate = owned.get(initialId);");
edit('const gems=session?setupChibaFormation(session,()=>renderTraining(trainingCard)):null;', '');
edit('session.state.stones','state.stones');
edit('<link rel="stylesheet" href="chiba-formation.css">','');
edit('<script src="chiba-stones.js"></script><script src="chiba-models.js"></script><script src="chiba-effects.js"></script><script src="chiba-formation.js"></script>', '<script src="chiba-effects.js"></script>');
edit('get("unassign").addEventListener',`get("take-stone").onclick = () => {
  if (!trainingCard || currentStage(trainingCard)!==2 || state.stones.includes(trainingCard.id)) return;
  state.stones.push(trainingCard.id);
  commit(gems.forCard(trainingCard).name+"を入手しました。","training-status");
};
get("reset-stones").onclick = () => {
  state.stones = gems.initial();
  commit("チバストーンの入手状態を戻しました。");
};

get("unassign").addEventListener`);
fs.writeFileSync(resolve(root,"preview/chiba-formation.html"),html);
