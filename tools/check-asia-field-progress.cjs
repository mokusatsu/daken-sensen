"use strict";

// 引数なしなら全戦場、数を指定した場合はその攻略順までを照合する。
const assert = require("node:assert/strict");
const {readFileSync,existsSync} = require("node:fs");
const {createHash} = require("node:crypto");
const {resolve} = require("node:path");
const {runInNewContext} = require("node:vm");
const file = path => resolve(__dirname, "..", path);
const read = path => readFileSync(file(path), "utf8");
const stages = require("../game/battle-art.js").stages.filter(s => s.country === "asia");
const through = Number(process.argv[2] ?? stages.length);
assert.equal(stages.length, 46);
assert.ok(Number.isInteger(through) && through >= 0 && through <= stages.length);
const rows = read("docs/asia-battlefield-review.md").split(/\r?\n/).filter(line => /^\| \d+ \|/.test(line));

const index = runInNewContext(read("game/regional-fields/index.js") + "\nregionalFieldIndex");
assert.equal(rows.length, stages.length);
assert.equal(index.asia.length, stages.length);
for (const [i, stage] of stages.entries()) {
  const num = String(i + 1).padStart(2, "0"), key = "asia/" + stage.id;
  const [,order,place,id,link,review] = rows[i].split("|").map(s => s.trim());
  assert.equal(stage.frontNumber, i + 1);
  assert.deepEqual([order,place,id], [num,stage.name,key]);
  assert.equal(index.asia[i].id, stage.id);
  if (i >= through) continue;
  assert.equal(link, "[本編](../game/regional-fields/" + key + ".js)", key + " の台帳リンクが異なります");
  const src = readFileSync(file("game/regional-fields/" + key + ".js"));
  const hash = createHash("sha256").update(src).digest("hex");
  const dir = ".codex-temp/field-review/asia-" + stage.id + "/";
  const result = JSON.parse(read(dir + "result.json"));
  assert.ok(!result.incomplete, key + " の出撃検査が完了していません");
  assert.equal(result.key, key);
  assert.equal(result.sha256, hash, key + " の検査版が異なります");
  assert.deepEqual(result.consoleErrors, []);
  assert.ok(result.gallery.site && result.gallery.sourcesCount > 0);
  const mock = JSON.parse(read(dir + "mock.json"));
  assert.deepEqual([mock.key,mock.sha256,mock.name,mock.returnedField],
    [key,hash,result.gallery.name,true],key + " の模擬戦または図鑑復帰が未確認です");
  for (const camera of ["normal","compact"]) {
    const view = result.gallery.views[camera], play = result.typing[camera];
    const size = camera === "normal" ? [1280,535] : [880,460];
    const screenshot = name => {
      const data = readFileSync(file(dir + name + ".png"));
      assert.equal(data.toString("ascii", 1, 4), "PNG", key + " " + name);
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], size, key + " " + name);
      return data;
    };
    for (const layer of ["scene","terrain","lanes","fort"]) screenshot(camera + "-" + layer);
    assert.ok(existsSync(file(dir + "battle-" + camera + ".png")));
    assert.deepEqual(play.canvasSize, size);
    assert.equal(play.firstSteps.samples,2400);
    assert.equal(view.pixels,size[0]*size[1]);
    assert.equal(view.mismatch, 0);
    if (view.fort) {
      assert.equal(view.fort.clipped,0,key + " " + camera + " の敵拠点が画面からはみ出しています");
      assert.ok(view.fort.ink>0 && view.fort.top>=0 && view.fort.top<size[1],
        key + " " + camera + " の敵拠点の主線または上端を確認できません");
    }
    assert.deepEqual([play.firstSteps.paths,play.firstSteps.emergedAllyLanes,play.firstSteps.blocked], [20,10,[]]);
    assert.ok(play.deployed > 0 && play.returnedField);
    assert.equal(view.animated, view.backgroundMotion || view.fortMotion);
    assert.deepEqual(play.motion, view.backgroundMotion
      ? {animated:true,reduced:true,resumed:true}
      : {animated:false}, key + " " + camera + " の実戦での背景演出の記録が異なります");
    const motion = result.motion[camera];
    for (const label of ["motion","reduced","resumed"]) {
      const prefix = (camera === "compact" ? "compact-" : "") + label;
      assert.equal(!screenshot(prefix+"-1").equals(screenshot(prefix+"-2")), motion[label], key + " " + prefix);
    }
    assert.deepEqual([motion.motion,motion.reduced,motion.resumed], [view.animated,false,view.animated]);
    if (result.motionType === "water" || motion.mask) {
      assert.ok(motion.mask?.frames >= 8 && motion.mask.water > 0, key + " の水面変化を確認できません");
      assert.deepEqual([motion.mask.land,motion.mask.scenery], [0,0], key + " の波紋が水面を越えています");
    }
  }
  assert.equal(review, "合格 " + hash, key + " の独立合格記録がありません");
}
console.log("アジア全46面の攻略順と本編登録、うち " + through + " 面の検査版・独立合格記録を照合しました");
