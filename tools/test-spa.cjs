"use strict";

const assert = require("node:assert/strict");
const {resolve} = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium, webkit} = require(process.env.PLAYWRIGHT_PATH || "playwright");
const {stages, opening} = require("../game/battle-art.js");

async function journey(browser, entry) {
  const page = await browser.newPage({viewport: {width: 1180, height: 820}, reducedMotion: "reduce"});
  const errors = [], documents = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("request", req => { if (req.isNavigationRequest()) documents.push(req.url()); });
  const progress = {revision: 1, members: opening[1], slots: opening[1], battleGuide: true, mapGuide: true,
    cleared: stages.filter(stage => stage.country === "japan").map(stage => stage.id), volume: .6};
  await page.addInitScript(saved => {
    const key = "typing-war.player.v1." + "1".repeat(32);
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({name: "テスト", progress: saved}));
    window.heard = [];
    window.musicPlayers = new Set();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!musicPlayers.has(this)) {
        musicPlayers.add(this);
        this.addEventListener("playing", () => heard.push(new URL(this.currentSrc).pathname.split("/").pop()));
      }
      return play.call(this);
    };
    window.outputContexts = new Set();
    if (!window.AudioBufferSourceNode) return;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.context.state === "running") {
        outputContexts.add(this.context);
        const song = this.loop && Object.entries(gameBgmPicks).find(([,p]) =>
          Math.abs(this.loopStart - p.start / 48000) < .00004 && Math.abs(this.loopEnd - p.end / 48000) < .00004);
        if (song) heard.push(song[0] + ".mp3");
        else heard.push("effect:" + document.querySelector(".mast")?.dataset.screen);
      }
      return start.apply(this, args);
    };
  }, progress);
  const track = name => page.waitForFunction(name => heard.includes(name), name);
  const screen = name => page.locator('.mast[data-screen="' + name + '"]').waitFor();
  try {
    await page.goto(entry);
    await page.locator("#player-picker [data-player]").click();
    await track("hq.mp3");
    const supportsEffects = await page.evaluate(() => Boolean(window.AudioContext || window.webkitAudioContext));
    await page.locator("#sound-settings").click();
    if (supportsEffects) await track("effect:home");
    const volume = page.locator("#hq-dialog input[type=range]");
    await volume.focus();
    await page.keyboard.press("ArrowLeft");
    const expectedVolume = await volume.inputValue();
    await page.keyboard.press("Escape");
    await page.locator("#nav-team").click();
    await track("formation.mp3");
    await page.locator("#open-training").click();
    await track("training.mp3");
    await page.keyboard.press("Escape");
    await page.locator("#nav-roster").click();
    await track("guidebook.mp3");
    await page.locator("#guide-index").click();
    await page.locator("#volume-index").waitFor();
    await page.goBack();
    await page.locator("#library").waitFor();
    await page.goBack();
    await screen("formation");
    await page.goForward();
    await screen("guide");
    await page.locator("#nav-home").click();
    await page.locator("#front-japan").click();
    await track("japan.mp3");
    await page.locator("#front-usa").click();
    await track("america.mp3");
    await page.locator("#nav-home").click();
    await page.locator("#launch").click();
    await track("countdown-usa.mp3");
    await track("battle-usa.mp3");
    if (supportsEffects) {
      await track("effect:battle");
      assert.equal(await page.evaluate(() => outputContexts.size), 1);
    } else {
      console.log("このブラウザーは Web Audio 非対応のため、効果音は検証対象外");
    }
    assert.equal(await page.evaluate(() => musicPlayers.size), 1);
    assert.equal(documents.length, 1, documents.join("\n"));
    await page.keyboard.press("Space");
    await page.locator("#nav-home").click();
    await screen("home");
    await page.locator("#sound-settings").click();
    assert.equal(await page.locator("#hq-dialog input[type=range]").inputValue(), expectedVolume);
    await page.keyboard.press("Escape");
    await page.locator("[data-player-switch]").click();
    await page.locator("#player-name").fill("交代");
    await page.locator("#player-picker button[type=submit]").click();
    await page.waitForFunction(() => document.querySelector("[data-player-name]")?.textContent === "交代");
    assert.equal(await page.locator("#front-usa").getAttribute("aria-disabled"), "true");
    assert.equal(documents.length, 1);
    await page.reload();
    await page.locator("#player-picker[open]").waitFor();
    assert.deepEqual(errors, []);
    console.log("6画面・出撃BGM・履歴・再読み込み OK", entry);
  } catch (error) {
    console.error({url: page.url(), heard: await page.evaluate(() => window.heard), errors});
    throw error;
  } finally { await page.close(); }
}

(async () => {
  const browser = process.env.SPA_BROWSER === "webkit" ? await webkit.launch() : await chromium.launch({executablePath: process.env.CHROMIUM_PATH,
    args: ["--autoplay-policy=user-gesture-required", "--disable-features=PreloadMediaEngagementData,MediaEngagementBypassAutoplayPolicies"]});
  try {
    for (const entry of process.argv.slice(2).length ? process.argv.slice(2) : [pathToFileURL(resolve(__dirname, "../index.html")).href]) {
      await journey(browser, entry);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

