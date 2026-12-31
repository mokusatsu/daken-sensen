const assert = require("node:assert/strict");
const {existsSync} = require("node:fs");
const {mkdir, readFile, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {parseArgs} = require("node:util");
const {campaignStages, campaignCountries} = require("../../game/campaign.js");

const root = resolve(__dirname, "../..");
const game = resolve(root, "game");
const preview = resolve(root, "preview");

async function readCampaignMaps() {
  return Promise.all(campaignCountries.map(async country => {
    const assets = JSON.parse(await readFile(resolve(root, "tools/stage-map", country + "-assets.json"), "utf8"));
    return {country, assets, stages: campaignStages(assets, country)};
  }));
}

async function readCampaignRoster() {
  const maps = await readCampaignMaps();
  const stages = maps.flatMap(map => map.stages);
  return {
    starters: maps[0].assets.starters.map(guard => guard.id),
    stages,
    rewards: stages.filter(stage=>stage.recruit).map(({recruit: id, name: place}) => ({id, place})),
  };
}

async function withPreviewPage(name, run, args = process.argv.slice(2)) {
  const {values} = parseArgs({args: args.filter(arg => !["--new-units-only", "--main-only"].includes(arg)),
    options: {playwright: {type: "string"}, browser: {type: "string"}}});
  const playwright = values.playwright ? resolve(values.playwright) : require.resolve("playwright", {
    paths: [resolve(root, ".codex-temp/stage-map-runtime"), __dirname],
  });
  const executablePath = values.browser ? resolve(values.browser) : undefined;
  const {chromium} = require(playwright);
  const work = resolve(root, ".codex-temp/preview", name);
  await mkdir(work, {recursive: true});
  process.chdir(work);
  const browser = await chromium.launch({executablePath, artifactsDir: work, headless: true});
  try {
    return await run(await browser.newPage({offline: true}));
  } finally {
    await browser.close();
  }
}

function renderTemplate(template, fields) {
  return template.replace(/%%([A-Z_]+)%%/g, (token, name) => {
    assert(Object.hasOwn(fields, name), "不明な埋め込み項目 " + token);
    return fields[name];
  });
}

const inlineJson = value => JSON.stringify(value).replace(/</g, "\\u003c");
async function writeScreen(name, template, fields = {}) {
  const fieldDemos = ["japan-field-revisions.js", "overseas-field-demo.js"];
  const hasFieldDemos = name === "battle" && fieldDemos.every(file => existsSync(resolve(preview, file)));
  const demoView = resolve(preview, "trial-battle-view.cjs");
  if (hasFieldDemos && existsSync(demoView)) fields = {...fields, VIEW: require(demoView)(fields.VIEW)};
  const demoMenu = `<template id="demo-navigation" data-title="${name === "formation" ? "編成の試用" : "模擬戦"}">
    <a id="nav-home" href="../preview/index.html">デモ一覧</a><a id="nav-map" href="../preview/battle-demo.html">模擬戦</a>
    <a id="nav-team" href="../preview/formation-demo.html">編成の試用</a><a id="nav-roster" href="../preview/character-roster-evolution.html">進化図鑑</a>
  </template>`;
  if (name === "battle" && existsSync(resolve(preview, "chiba-victory.js"))) {
    fieldDemos.push("chiba-victory.js");
    if (hasFieldDemos) fields = {...fields, VIEW: fields.VIEW.replace("  await restart(true);",
      "  await restart(true);\n  if (chibaVictory) chibaVictory.finish();")};
  }
  await writeFile(resolve(preview, name + "-demo.html"), renderTemplate(template, {...fields, ENTRY_BASE: '<base href="../game/">',
      ENTRY_MODE: 'data-players="demo" data-former-game="../game/' + name + '.html"',
      DEMO_ACTION: '<a id="try-battle" aria-keyshortcuts=";">この編成で試す</a>',
      DEMO_MENU: demoMenu + (hasFieldDemos ? fieldDemos.map(file => `<script src="../preview/${file}"></script>`).join("") : ""),
      BATTLE_FIELDS: hasFieldDemos ? "selectDemoBattleFields()" : "japanBattleFields",
      DEMO_LINKS: 'data-demo-battle="../preview/battle-demo.html" data-demo-guide="../preview/character-roster-evolution.html"'}));
}
module.exports = {root, game, readCampaignMaps, readCampaignRoster, withPreviewPage, renderTemplate, writeScreen, inlineJson};
