const assert = require("node:assert/strict");
const {execFileSync, spawnSync} = require("node:child_process");
const {copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} = require("node:fs");
const {tmpdir} = require("node:os");
const {dirname, join} = require("node:path");
const {test} = require("node:test");

test("公開照合は試作専用ファイルを除き、共用ビルダーと本編地図を検出する", t => {
  const root = mkdtempSync(join(tmpdir(), "game-release-test-"));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const git = (...args) => execFileSync("git", args, {cwd: root, stdio: "pipe"});
  const write = (file, text) => {
    const target = join(root, file);
    mkdirSync(dirname(target), {recursive: true});
    writeFileSync(target, text + "\n");
  };
  git("init", "--quiet");
  write("tools/game/build-app.mjs", "if (!process.argv.includes('--check')) process.exitCode = 1;");
  copyFileSync(join(__dirname, "check-game-release.cjs"), join(root, "tools/check-game-release.cjs"));
  copyFileSync(join(__dirname, "game-release-scope.cjs"), join(root, "tools/game-release-scope.cjs"));
  write("tools/game/browser.cjs", "module.exports = 'production';");
  write("tools/stage-map/preview-map.template.html", "original preview");
  for (const file of ["index.html", "debug/index.html", "game/app.js", "tools/typing/engine.cjs",
    "tools/battle-engine.cjs", "start-game.bat", "package.json", "package-lock.json",
    ".gitattributes", ".githooks/pre-push", "AGENTS.md"]) write(file, file.endsWith(".json") ? "{}" : "");
  git("add", ".");
  git("update-index", "--chmod=+x", "--", ".githooks/pre-push");
  git("-c", "user.name=Release Test", "-c", "user.email=release@example.invalid", "-c",
    "commit.gpgsign=false", "commit", "--quiet", "-m", "Fixture");
  const review = () => spawnSync(process.execPath, ["tools/check-game-release.cjs", "HEAD"],
    {cwd: root, env: {...process.env, GAME_SOURCE_WORKTREE: ""}, encoding: "utf8"});

  write("tools/stage-map/preview-map.template.html", "local preview");
  for (const file of [
    "build-inner-solar.cjs", "inner-solar-globe.template.html", "inner-solar-sources.py", "inner-solar.json",
    "build-outer-solar.cjs", "outer-solar-globe.template.html", "outer-solar-sources.py", "outer-solar.json",
    "build-milky-way.cjs", "milky-way-globe.template.html", "milky-way-sources.py", "milky-way.json",
  ]) {
    write("tools/stage-map/" + file, "local demo");
  }
  write("preview/trial-battle-view.cjs", "local trial");
  const demoOnly = review();
  assert.equal(demoOnly.status, 0, demoOnly.stderr);

  write("tools/game/browser.cjs", "module.exports = 'changed production';");
  write("tools/stage-map/latam-assets.json", "{}");
  const production = review();
  assert.equal(production.status, 1, production.stderr);
  assert.match(production.stderr, /tools\/game\/browser\.cjs/);
  assert.match(production.stderr, /tools\/stage-map\/latam-assets\.json/);
  assert.doesNotMatch(production.stderr, /inner-solar|outer-solar|milky-way|preview-map|trial-battle/);
});
