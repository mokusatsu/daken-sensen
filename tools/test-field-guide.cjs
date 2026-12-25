"use strict";

const assert = require("node:assert/strict");
const {join} = require("node:path");
const {pathToFileURL} = require("node:url");
const {game, withPreviewPage} = require("./game/browser.cjs");
const {opening, stages} = require("../game/battle-art.js");
const {units} = require("../game/character-catalog.js");
const {chibaSites} = require("../game/campaign.js");

withPreviewPage("field-guide", async page => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  const text = selector => page.locator(selector).textContent();
  const click = selector => page.locator(selector).click();
  const press = key => page.keyboard.press(key);
  const search = value => page.locator("#volume-search").fill(value);
  const cards = page.locator("#index-volumes button");
  const rotation = () => page.getAttribute("#book-rotate", "aria-pressed");
  const modelImage = () => page.locator("#book-model").evaluate(canvas => canvas.toDataURL());
  const waitForTurn = previous => page.waitForFunction(image =>
    document.querySelector("#book-model").toDataURL() !== image, previous);
  const blank = {revision: 1, members: opening[1], slots: opening[1], volume: 0, cleared: []};
  const all = {...blank, members: units.map(u => u.id), levels: Object.fromEntries(units.map(u => [u.id, 160])),
    stones: Object.values(chibaSites).flatMap(site => site.stones)};
  for (const country of new Set(stages.map(s => s.country))) {
    const cleared = stages.filter(s => s.country === country).map(s => s.id);
    if (country === "japan") all.cleared = cleared;
    else all[country] = {cleared};
  }
  async function open(progress, hash, extra = {}) {
    const url = pathToFileURL(join(game, "field-guide.html"));
    url.search = new URLSearchParams({player: "victory-demo", play: JSON.stringify(progress), ...extra});
    url.hash = hash;
    await page.goto(url.href);
    await page.waitForSelector("#guide-count");
  }
  async function closeBook() {
    await press("Escape");
    await page.waitForSelector("#guide-book", {state: "hidden"});
    await page.waitForFunction(() => document.activeElement.closest("#index-volumes, #shelves"));
  }
  async function checkIndex() {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const fits = await page.evaluate(() => {
      const list = document.querySelector("#index-volumes");
      const root = document.scrollingElement;
      const box = list.getBoundingClientRect();
      return root.scrollWidth <= innerWidth && root.scrollHeight <= innerHeight &&
        box.bottom <= innerHeight + 1 && box.right <= innerWidth + 1 &&
        [...list.children].every(row => {
          const card = row.getBoundingClientRect();
          return card.top >= box.top - 1 && card.bottom <= box.bottom + 1 &&
            card.left >= box.left - 1 && card.right <= box.right + 1;
        });
    });
    assert.ok(fits, page.url().split("#").pop() + " " + JSON.stringify(page.viewportSize()));
  }

  await page.emulateMedia({reducedMotion: "reduce"});
  await open(blank, "maps");
  assert.equal(await text("#guide-count"), "0");
  assert.equal(await cards.count(), 0);
  assert.match(await text("#index-volumes li:first-child"), /#001未制圧/);
  await search("今帰仁");
  assert.equal(await text("#volume-found"), "0 面");
  await page.selectOption("#field-country", "eu");
  await search("#098");
  assert.equal(await text("#index-volumes li"), "#098未制圧");
  await click("#guide-stones");
  assert.equal(await text("#guide-count"), "0");
  await search("千葉市");
  assert.equal(await cards.count(), chibaSites[1].stones.length);
  await search("#002");
  await cards.first().click();
  assert.equal(await text("#book-stage"), "未入手");
  assert.match(await text("#guide-details"), /千葉戦区/);
  assert.equal(await page.locator(".stone-line.unrecruited canvas").count(), 3);
  await closeBook();

  await open({...blank, cleared: [47], stones: [1]}, "forts");
  assert.equal(await text("#guide-count"), "1");
  assert.equal(await cards.count(), 1);
  assert.equal(await text("#index-volumes strong"), "首里城正殿");
  await click("#guide-stones");
  await page.selectOption("#stone-owned", "yes");
  assert.equal(await cards.count(), 1);
  await search("大印奉行");
  assert.equal(await text("#index-volumes strong"), "シュインナイト");
  await cards.first().click();
  assert.equal(await text("#book-stage"), "入手済み");
  assert.equal(await page.locator(".stone-line:not(.unrecruited) canvas").count(), 3);
  await press("g");
  assert.equal(await page.getAttribute("#book-rotate", "aria-pressed"), "true");
  await closeBook();

  await open(all, "roster");
  assert.equal(await text("#guide-count"), String(units.length * 3));
  await checkIndex();
  await press("j");
  const second = await text("#index-page");
  assert.match(second, /^2 /);
  await click("#guide-maps");
  const descriptions = await page.evaluate(() => Object.values(regionalFieldIndex).flat().map(entry => entry.fortDescription));
  assert.ok(descriptions.every(Boolean));
  assert.equal(new Set(descriptions).size, descriptions.length);
  assert.equal(Number(await text("#guide-count")), descriptions.length);
  await page.selectOption("#field-country", "eu");
  assert.equal(await text("#volume-found"), "45 面");
  assert.deepEqual(await page.evaluate(() => regionalFieldIndex.eu.map(entry => entry.id)),
    stages.filter(stage => stage.country === "eu").map(stage => stage.id));
  await page.selectOption("#field-region", {label: "大西洋沿岸"});
  await search("アイスランド");
  assert.equal(await cards.getAttribute("data-number"), "#100");
  await page.waitForFunction(() => document.querySelector("#index-volumes canvas")?.width === 240);
  await cards.click();
  await page.waitForSelector("#paired-field:enabled");
  assert.match(await text("#book-name"), /アルマンナギャー/);
  await click("#paired-field");
  assert.match(await text("#book-name"), /ハキズ/);
  assert.equal(await text("#plate-number"), "#100");
  const visitorCentre = await modelImage();
  await press("g");
  await waitForTurn(visitorCentre);
  await closeBook();
  await search("");
  await page.selectOption("#field-country", "usa");
  assert.doesNotMatch(await text("#field-region"), /九州/);
  await page.selectOption("#field-region", {label: "北東部"});
  assert.match(await text("#filter-area"), /アメリカ.*北東部/);
  await page.setViewportSize({width: 320, height: 568});
  await checkIndex();
  await search("メイン州");
  await cards.first().click();
  await page.waitForSelector("#paired-field:enabled");
  assert.equal(await text("#plate-number"), "#048");
  const name = await text("#book-name");
  const scenery = await text("#book-flavor");
  assert.match(await text("#guide-details"), /取材地/);
  await click("#book-zoom");
  assert.equal(await page.locator("#guide-zoom[open] canvas").count(), 1);
  await click("#guide-zoom button");
  await page.waitForSelector(".plate-art #book-model");
  await click("#paired-field");
  assert.match(await text("#book-name"), /ポートランド・ヘッド灯台と灯台守宿舎/);
  assert.match(await text("#book-flavor"), /灯台守.*1791年/);
  assert.doesNotMatch(await text("#guide-details"), /取材地/);
  assert.equal(await rotation(), "false");
  const lighthouse = await modelImage();
  await press("g");
  await waitForTurn(lighthouse);
  await click("#book-rotate");
  assert.equal(await rotation(), "false");
  const paused = await modelImage();
  await click("#paired-field");
  assert.ok(await page.isHidden("#book-rotate"));
  assert.equal(await text("#book-name"), name);
  assert.equal(await text("#book-flavor"), scenery);
  await click("#paired-field");
  assert.equal(await rotation(), "false");
  assert.equal(await modelImage(), paused);
  await click("#book-rotate");
  await waitForTurn(paused);
  await closeBook();
  await page.setViewportSize({width: 1180, height: 820});
  await click("#guide-forts");
  await checkIndex();
  assert.equal(await page.inputValue("#volume-search"), "");
  assert.equal(await page.inputValue("#field-country"), "");
  await page.selectOption("#field-country", "eu");
  assert.equal(await text("#volume-found"), "45 件");
  await page.selectOption("#field-country", "asia");
  assert.equal(await text("#volume-found"), "46 件");
  await search("正関台");
  await cards.click();
  await page.waitForSelector("#paired-field:enabled");
  assert.equal(await text("#plate-number"), "#188");
  await click("#paired-field");
  assert.match(await text("#book-name"), /慕田峪長城/);
  await closeBook();
  await page.selectOption("#field-country", "eu");
  await search("スパスカヤ塔");
  await page.waitForFunction(() => document.querySelector("#index-volumes canvas")?.width === 100);
  await cards.click();
  await page.waitForSelector("#paired-field:enabled");
  assert.equal(await text("#plate-number"), "#142");
  assert.match(await text("#book-stage"), /ロシア/);
  await click("#paired-field");
  assert.equal(await text("#book-name"), "モスクワの赤の広場");
  await page.setViewportSize({width: 568, height: 320});
  assert.ok(await page.locator("#guide-book .record").evaluate(el =>
    el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1));
  await closeBook();
  await page.setViewportSize({width: 1180, height: 820});
  await page.selectOption("#field-country", "");
  await search("キーパフル");
  assert.equal(await text("#index-volumes strong"), "キーパフル案内所");
  await cards.first().click();
  await page.waitForSelector("#paired-field:enabled");
  assert.equal(await text("#book-name"), "キーパフル案内所");
  await click("#paired-field");
  assert.match(await text("#guide-details"), /敵拠点キーパフル案内所$/);
  await closeBook();
  assert.equal(await page.evaluate(() => document.activeElement.dataset.number), "#097");
  await click("#guide-maps");
  assert.equal(await page.inputValue("#volume-search"), "メイン州");
  assert.equal(await page.inputValue("#field-region"), "北東部");
  await page.setViewportSize({width: 1280, height: 720});
  await click("#guide-allies");
  assert.equal(await text("#index-page"), second);
  await press("f");
  assert.match(await text("#index-page"), /^1 /);
  await press("b");
  await page.waitForSelector("#library");
  await press("i");
  await page.waitForSelector("#volume-index");

  await page.emulateMedia({reducedMotion: "no-preference"});
  await page.setViewportSize({width: 390, height: 844});
  await click("#guide-forts");
  await search("スフィア");
  await cards.first().click();
  await page.waitForSelector("#book-rotate:enabled");
  assert.equal(await rotation(), "true");
  await waitForTurn(await modelImage());
  await press("g");
  assert.equal(await rotation(), "false");
  await closeBook();
  await click("#guide-stones");
  await click("#filter-open");
  await page.selectOption("#stone-owned", "yes");
  await press("Escape");
  await click("#index-next");
  await checkIndex();
  const card = cards.last();
  const number = await card.getAttribute("data-number");
  await card.click();
  await page.setViewportSize({width: 844, height: 390});
  await page.waitForFunction(() => !document.querySelector(".book-leaf").getAnimations().some(a => a.playState === "running"));
  await closeBook();
  await checkIndex();
  assert.equal(await page.evaluate(() => document.activeElement.dataset.number), number);
  assert.deepEqual(errors, []);
  console.log("図鑑の登録条件・絞り込み・ページ保持・拡大・相互移動・回転後の復帰を確認しました");
}).catch(error => { console.error(error); process.exitCode = 1; });
