const {execFileSync, spawnSync} = require("node:child_process");
const {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync} = require("node:fs");
const {join, resolve} = require("node:path");

const git = (cwd, args, env = process.env) =>
  execFileSync("git", args, {cwd, env, encoding: "utf8", maxBuffer: 32 * 1024 * 1024});
const paths = output => output.split("\0").filter(Boolean);
const candidate = git(".", ["rev-parse", "--verify", (process.argv[2] || "HEAD") + "^{commit}"]).trim();
const current = git(".", ["rev-parse", "--show-toplevel"]).trim();
const primary = paths(git(".", ["worktree", "list", "--porcelain", "-z"]))[0].slice("worktree ".length);
const sources = new Set([resolve(primary), resolve(current)]);
if (process.env.GAME_SOURCE_WORKTREE) sources.add(resolve(process.env.GAME_SOURCE_WORKTREE));

// この3ファイルは開発用HTMLが直接読む旧配置の試作。今後の試作は preview/ に置く。
const demoModules = ["super-form-models.js", "super-form-stories.js", "super-forms.js"];
const scope = ["index.html", "debug", "game", "tools/game", "tools/stage-map", "tools/typing",
  "tools/battle-engine.cjs", "start-game.bat", "package.json", "package-lock.json",
  ".gitattributes", ".githooks", "tools/check-game-release.cjs", "AGENTS.md"];

function demoOnly(file, source, manifest, env) {
  if (!demoModules.some(name => file === "game/" + name) || manifest.includes(file)) return false;
  const result = spawnSync("git", ["grep", "--cached", "-q", "-F", "-e", file.slice(5), "--",
    "game", "tools/game", "tools/stage-map", "index.html", "debug"], {cwd: source, env});
  if (result.status === 0) return false;
  if (result.status === 1) return true;
  throw result.error || new Error("本編の参照を確認できません " + file);
}

function check(source) {
  const base = git(source, ["merge-base", "HEAD", candidate]).trim();
  execFileSync(process.execPath, ["tools/game/build-app.mjs", "--check"], {cwd: source, stdio: "inherit"});
  const dir = join(source, ".codex-temp");
  mkdirSync(dir, {recursive: true});
  const temp = mkdtempSync(join(dir, "release-index-"));
  try {
    // 一時インデックスで未追跡・未ステージ・削除も含め、実装元の実ファイルを比較する。
    const env = {...process.env, GIT_INDEX_FILE: join(temp, "index")};
    git(source, ["read-tree", "HEAD"], env);
    git(source, ["-c", "core.safecrlf=false", "-c", "core.sparseCheckout=false", "add", "-A", "--", ...scope], env);
    if (process.platform === "win32" && existsSync(join(source, ".githooks/pre-push"))) {
      git(source, ["update-index", "--chmod=+x", "--", ".githooks/pre-push"], env);
    }
    const tree = git(source, ["write-tree"], env).trim();
    const delta = ref => paths(git(source, ["diff", "--name-only", "--no-renames", "-z", ref, tree, "--", ...scope]));
    const localChanges = new Set(delta(base));
    const missing = delta(candidate).filter(file => localChanges.has(file));
    // 試作が本編から参照されるようになったときは、通常のファイルとして照合する。
    const manifest = readFileSync(join(source, "game/app-manifest.js"), "utf8");
    return missing.filter(file => !demoOnly(file, source, manifest, env));
  } finally {
    rmSync(temp, {recursive:true, force:true});
  }
}

for (const source of sources) {
  const missing = check(source);
  if (missing.length) {
    console.error("公開コミットと一致しない本編差分 (" + source + ")\n" + missing.join("\n"));
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log("本編の実装と公開コミットを照合しました。");
