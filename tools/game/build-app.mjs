import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve, posix} from "node:path";
import {fileURLToPath} from "node:url";
import {parse, serialize} from "parse5";
import {renderTemplate, inlineJson} from "./browser.cjs";
import {buildRegionalFieldIndex} from "./build-regional-fields.cjs";
import {markup, latam} from "../stage-map/build.cjs";
import eu from "../stage-map/eu.json" with {type: "json"};
import asia from "../stage-map/asia.json" with {type: "json"};
import africa from "../stage-map/africa.json" with {type: "json"};
import chiba from "../stage-map/chiba.json" with {type: "json"};
import originalMaps from "../stage-map/maps.json" with {type: "json"};

const configs = {...originalMaps, eu, asia, africa, chiba, latam};
const root = fileURLToPath(new URL("../../", import.meta.url));
const read = file => readFileSync(resolve(root, file), "utf8").replaceAll("\r\n", "\n");
const check = process.argv.includes("--check");
function write(file, text) {
  if (!check) return writeFileSync(resolve(root, file), text);
  if (read(file) !== text) throw new Error(file + " を npm run build で更新してください");
}
buildRegionalFieldIndex(write);
const digest = text => createHash("sha256").update(text).digest("hex").slice(0, 12);
const version = file => file + "?v=" + digest(read(file));
// 戦闘画面と Worker は、投影・描画・重なり判定に同じ実装を使う。
const battleView = read("tools/game/battle-view.js");
function renderSection(start, end) {
  const first = battleView.indexOf(start);
  const last = battleView.indexOf(end, first + start.length);
  if (first < 0 || last < 0) throw new Error("戦闘描画の範囲を確認してください " + start);
  return battleView.slice(first, last).trimEnd();
}
const workerFile = "game/battle-render-worker.js";
const renderScripts = names => names.map(name => JSON.stringify(version("game/" + name + ".js").slice(5))).join(",\n  ");
write(workerFile, "// tools/game/build-app.mjs から生成\n" + read("tools/game/battle-render-worker.js")
  .replace("/* SPRITE_SCRIPTS */", renderScripts([
    "hit-sparks", "character-catalog", "character-sprites", "attack-poses", "attack-assignments",
    "attack-renderer", "particle-stacks", "super-attacks", "fort-collapse", "fort-occlusion",
    "character-evolution", "evolution-bodies", "evolution-models", "chiba-models", "chiba-effects",
  ]))
  .replace("/* FIELD_SCRIPTS */", renderScripts([
    "chiba-cache", "regional-fields/field-terrain", "regional-fields/landscape", "regional-fields/regional-battlefield",
  ]))
  .replace("/* SHARED_RENDER */", () => [
    read("game/chiba-battle.js"),
    renderSection("const assignedAttacks =", "const get ="),
    renderSection("const yaw =", "const step ="),
    renderSection("function across(", "function startFortCollapse("),
    renderSection("function drawSiegeHits(", "const deckNodes ="),
  ].join("\n\n")));
const pages = {
  "game/supply.html": read("tools/game/screens/supply.html"),
  "index.html": read("tools/game/screens/home.html"),
  "game/field-guide.html": read("tools/game/screens/field-guide.html"),
  "debug/index.html": read("tools/game/screens/debug.html"),
};
for (const name of ["battle", "formation"]) {
  const fields = {ENTRY_BASE: "", ENTRY_MODE: 'data-players="' + name + '"', DEMO_MENU: "", DEMO_ACTION: "", DEMO_LINKS: ""};
  if (name === "battle") Object.assign(fields, {
    BATTLE_FIELDS: "regionalBattleFields",
    SIMULATION: read("tools/battle-engine.cjs"), VIEW: battleView,
    BATTLE_REVIEW: read("tools/game/battle-review.js"), TYPING_ENGINE: read("tools/typing/romaji-engine.cjs"),
    TYPING_RULES: inlineJson(JSON.parse(read("tools/typing/romaji-rules-v1.json"))),
  });
  pages["game/" + name + ".html"] = renderTemplate(read("tools/game/" + name + ".template.html"), fields);
}
for (const country of Object.keys(configs)) {
  pages["game/" + country + "-stage-map.html"] = markup(country, configs[country],
    read("tools/stage-map/map.template.html"), JSON.parse(read("tools/stage-map/" + country + "-assets.json")));
}

const local = new Set(["supply-picker.js","chiba-formation.js","chiba-library.js","orders.js", "campaign.js", "level-growth.js", "command-shell.js", "keyboard.js", "players.js", "sound.js",
  "type-guide.js", "filter-picker.js", "result-pages.js", "evolution-scene.js", "hometown-evolution.js", "books.js"]);
const attr = (node, key) => node.attrs.find(entry => entry.name === key)?.value;
const manifest = {}, titles = {};
mkdirSync(resolve(root, "game/views"), {recursive: true});
for (const [page, html] of Object.entries(pages)) {
  const document = parse(html).childNodes.find(node => node.tagName === "html");
  const [head, body] = ["head", "body"].map(tag => document.childNodes.find(node => node.tagName === tag));
  const title = serialize(head.childNodes.find(node => node.tagName === "title"));
  const assets = [version("game/bgm-picks.js"), version("game/bgm-audio.js")], before = [], after = [], styles = [];
  function compileChildren(parent, deferred = false) {
    parent.childNodes = parent.childNodes.filter(node => {
      if (node.tagName === "template" && attr(node, "id") === "campaign-screen") {
        compileChildren(node.content, true);
      }
      if (node.tagName === "style" || (node.tagName === "link" && attr(node, "rel") === "stylesheet")) {
        if (node.tagName === "link") {
          const path = posix.join(posix.dirname(page), attr(node, "href").split("?")[0]);
          styles.push({href: version(path)});
        } else styles.push({css: serialize(node)});
        return false;
      }
      if (node.tagName !== "script" || attr(node, "type") === "application/json") return true;
      const src = attr(node, "src");
      const target = deferred ? after : before;
      if (src) {
        const path = posix.join(posix.dirname(page), src.split("?")[0]);
        if (deferred || local.has(posix.basename(path))) target.push(read(path));
        else assets.push(version(path));
      } else target.push(serialize(node));
      return false;
    });
  }
  compileChildren(head);
  compileChildren(body);
  const view = {title, styles, attributes: body.attrs, html: serialize(body)};
  const name = page.endsWith("/index.html") ? posix.basename(posix.dirname(page)) : posix.basename(page, ".html");
  const chunk = "game/views/" + name + ".js";
  write(chunk, `GameApp.register(${JSON.stringify(page)}, ${JSON.stringify(view)}, function* (screenLife) {
"use strict";
const {location, history, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver} = screenLife;
${before.join("\n;\n")}
yield GamePlayers;
${after.join("\n;\n")}
});\n`);
  manifest[page] = {assets, chunk: version(chunk)};
  if (name === "battle") manifest[page].worker = version(workerFile);
  titles[page] = title;
}
write("game/app-manifest.js", "const gameRoutes = " + JSON.stringify(manifest, null, 2) + ";\n");
for (const [page, title] of Object.entries(titles)) {
  const dir = posix.dirname(page);
  mkdirSync(resolve(root, dir), {recursive: true});
  const script = file => posix.relative(dir, version("game/" + file));
  write(page, `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#141c24"><link rel="icon" href="data:,"><title>${title}</title>
</head><body><noscript>打鍵戦線を遊ぶにはJavaScriptが必要です。</noscript>
<script src="${script("app-manifest.js")}"></script><script src="${script("app.js")}"></script></body></html>
`);
}
console.log(Object.keys(pages).length + (check ? " 画面の生成物を確認しました" : " 画面をビルドしました"));
