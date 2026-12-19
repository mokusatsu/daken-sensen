"use strict";

const assert = require("node:assert/strict");
const {mkdirSync, writeFileSync} = require("node:fs");
const {resolve} = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require(process.env.PLAYWRIGHT_PATH || "playwright");
const {opening, stages} = require("../game/battle-art.js");

const root = resolve(__dirname, "..");
const screens = [
  ["picker", "index.html"], ["home", "index.html"], ["japan", "game/japan-stage-map.html"],
  ["usa", "game/usa-stage-map.html"], ["formation", "game/formation.html"],
  ["guide", "game/field-guide.html"], ["battle", "game/battle.html"],
];

async function capture(browser, folder, label) {
  const states = {};
  const dest = resolve(root, ".codex-temp/spa-compare", label);
  mkdirSync(dest, {recursive: true});
  for (const [name, file] of screens) {
    const page = await browser.newPage({viewport: {width: 1180, height: 820}, reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    async function snapshot(view) {
      await page.screenshot({path: resolve(dest, view + ".png"), animations: "disabled"});
      states[view] = await page.evaluate(() => ({
        title: document.title, text: document.body.innerText,
        elements: [...document.querySelectorAll(".mast, main, dialog[open], canvas")].map(node =>
          [node.id || node.tagName, [node.offsetLeft, node.offsetTop, node.offsetWidth, node.offsetHeight]]),
      }));
      writeFileSync(resolve(dest, view + ".json"), JSON.stringify(states[view], null, 2));
    }
    const url = pathToFileURL(resolve(folder, file));
    if (name !== "picker") {
      const cleared = name === "usa" ? stages.filter(stage => stage.country === "japan").map(stage => stage.id) : [];
      const progress = {revision: 1, members: opening[1], slots: opening[1], cleared, battleGuide: true,
        mapGuide: true, touchKeys: false, volume: 0};
      url.search = new URLSearchParams({player: "victory-demo", play: JSON.stringify(progress)});
      if (name === "japan" || name === "battle") url.searchParams.set("stage", "47");
      if (name === "usa") { url.searchParams.set("country", "usa"); url.searchParams.set("stage", "23"); }
    }
    await page.clock.setFixedTime(new Date("2026-11-29T03:00:00Z"));
    await page.goto(url.href);
    await page.locator(name === "picker" ? "#player-picker[open]" : ".mast nav").waitFor();
    if (name === "battle") {
      await page.locator("#countdown").waitFor();
      await page.locator("#countdown").waitFor({state: "hidden"});
      await page.keyboard.press("Space");
    }
    if (name === "japan" || name === "usa") await page.locator("#starter-list li").first().waitFor({state: "attached"});
    await snapshot(name);
    if (name === "home") {
      await page.locator("#sound-settings").click();
      await snapshot("sound");
    } else if (name === "formation") {
      await page.locator("#open-training").click();
      await snapshot("training");
    } else if (name === "guide") {
      await page.locator("#guide-index").click();
      await page.locator("#volume-index").waitFor();
      await snapshot("index");
      // 同じ向きのモデルを比べるため、初回描画後の自動回転を止める。
      await page.locator("#index-volumes button").first().evaluate(button => {
        button.click();
        document.getElementById("book-rotate").click();
      });
      await snapshot("book");
      await page.locator("#close-book").click();
      await page.locator("#guide-matchups").click();
      await snapshot("matchups");
    } else if (name === "japan" || name === "usa") {
      await page.locator("#open-guide").click();
      await snapshot(name + "-guide");
    } else if (name === "battle") {
      await page.locator("#show-battle-details").click();
      await snapshot("battle-settings");
    }
    await page.close();
    assert.deepEqual(errors, [], name);
  }
  return states;
}

(async () => {
  const previous = process.argv[2];
  if (!previous) throw new Error("比較元のチェックアウト先を指定してください");
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const before = await capture(browser, previous, "before");
    const after = await capture(browser, root, "after");
    for (const name of Object.keys(before)) assert.deepEqual(after[name], before[name], name);
    const labels = {picker: "ユーザー選択", home: "作戦本部", sound: "音量設定", japan: "日本戦区",
      "japan-guide": "日本戦区の攻略ガイド", usa: "アメリカ戦区", "usa-guide": "アメリカ戦区の攻略ガイド",
      formation: "部隊編成", training: "情報・育成", guide: "図鑑の本棚", index: "図鑑の索引",
      book: "図鑑の各巻", matchups: "タイプ相性", battle: "戦闘の一時停止", "battle-settings": "戦況・設定"};
    const comparisons = Object.keys(before).map(name => {
      const images = [["before", "旧版"], ["after", "SPA版"]].map(([folder, label]) => {
        const path = folder + "/" + name + ".png";
        return `<figure><figcaption>${label}</figcaption><a href="${path}"><img loading="lazy" src="${path}" alt="${labels[name]}（${label}）"></a></figure>`;
      });
      return `<section><h2>${labels[name]}</h2><div>${images.join("")}</div></section>`;
    });
    writeFileSync(resolve(root, ".codex-temp/spa-compare/comparison.html"), `<!doctype html>
<html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>打鍵戦線の画面比較</title><style>
body{max-width:1600px;margin:auto;padding:1rem;font:16px/1.5 system-ui;color:#172836}h2{margin-bottom:.25rem}
section>div{display:flex;gap:1rem}figure{flex:1;min-width:0;margin:0}img{width:100%;height:auto}
</style><h1>打鍵戦線の画面比較</h1><p>1180 × 820。画像を選ぶと原寸で表示します。</p>${comparisons.join("")}</html>`);
    console.log(Object.keys(before).length + " 状態の表示文言と配置が一致しました。画像は .codex-temp/spa-compare/ にあります。");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

