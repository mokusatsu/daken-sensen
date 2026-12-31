"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {test} = require("node:test");
const {
  validateRequest,
  buildArgs,
  redactSecrets,
  createWorker,
} = require("./review-queue-worker.cjs");

function createTempFixture(t) {
  const root = fs.mkdtempSync(path.join(__dirname, "../../.codex-temp/review-queue-test-"));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const git = (...args) => execFileSync("git", args, {cwd: root, encoding: "utf8"}).trim();
  git("init", "-q");
  fs.mkdirSync(path.join(root, "tools"), {recursive: true});
  const queueDir = path.join(root, ".reviewqueue");
  const mockScript = path.join(root, "tools", "mock-asset-review.cjs");
  fs.writeFileSync(
    mockScript,
    `"use strict";
const args = process.argv.slice(2);
const mode = args[0];
const token = process.env.FIXTURE_SECRET || "fixture-openai-token-987654321";
if (mode === "begin") {
  console.log(args.includes("--batch") ? "a".repeat(64) : "begun");
  process.exit(0);
}
if (mode === "samples") {
  console.log(".codex-temp/asset-review/samples/deadbeef");
  process.exit(0);
}
if (args.includes("--dry-run")) {
  console.log("送信準備完了・審査未実施 " + args[1]);
  process.exit(0);
}
if (process.env.CODEX_SESSION_ID === "sleep-test") {
  setTimeout(() => { console.log("late"); }, 5000);
} else if (process.env.CODEX_SESSION_ID === "fail-test") {
  console.error("token leak: " + token);
  console.error("未合格 却下 repetition=0.900");
  process.exit(1);
} else {
  console.log(JSON.stringify({
    args,
    sessionId: process.env.CODEX_SESSION_ID ?? null,
    threadId: process.env.CODEX_THREAD_ID ?? null,
    tokenNote: "echo " + token,
  }));
  console.log("合格 " + args[1]);
  process.exit(0);
}
`,
    "utf8"
  );
  return {root, queueDir, mockScript};
}

function writeRequest(queueDir, filename, data) {
  const reqDir = path.join(queueDir, "requests");
  fs.mkdirSync(reqDir, {recursive: true});
  const content = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  fs.writeFileSync(path.join(reqDir, filename), content, "utf8");
}

function readResult(queueDir, id) {
  return JSON.parse(fs.readFileSync(path.join(queueDir, "results", `${id}.result.json`), "utf8"));
}

test("validateRequest と buildArgs は有効な依頼を正規化し、不正な組み合わせを拒否する", t => {
  const {root} = createTempFixture(t);
  const opts = {repoRoot: root, reviewScript: path.join(root, "tools", "mock-asset-review.cjs")};

  const checkReq = validateRequest(
    {
      categories: ["マップ", "文章"],
      release: "b8e1d49",
      includeWorktree: ["game/orders.js", "game/battle-art.js"],
      sessionId: "copilot-1",
    },
    "20261231-check.json",
    opts
  );
  assert.equal(checkReq.id, "20261231-check");
  assert.equal(checkReq.mode, "check");
  assert.deepEqual(buildArgs(checkReq), [
    "check",
    "マップ,文章",
    "--release",
    "b8e1d49",
    "--include-worktree",
    "game/orders.js,game/battle-art.js",
  ]);

  const dryReq = validateRequest(
    {
      id: "dry-01",
      category: "マップ, 設問",
      dryRun: true,
      listBatches: true,
      batch: "0123456789abcdef".repeat(4),
      fieldMigration: true,
    },
    "ignored.json",
    opts
  );
  assert.deepEqual(buildArgs(dryReq), [
    "check",
    "マップ,設問",
    "--batch",
    "0123456789abcdef".repeat(4),
    "--field-migration",
    "--dry-run",
    "--list-batches",
  ]);

  const beginReq = validateRequest({mode: "begin", batch: true}, "begin-01.json", opts);
  assert.deepEqual(buildArgs(beginReq), ["begin", "--batch"]);

  const samplesReq = validateRequest({mode: "samples", release: "b8e1d49"}, "samples-01.json", opts);
  assert.deepEqual(buildArgs(samplesReq), ["samples", "--release", "b8e1d49"]);

  assert.throws(() => validateRequest({mode: "check"}, "bad1.json", opts), /categories/);
  assert.throws(() => validateRequest({categories: ["実装のみ", "文章"]}, "bad2.json", opts), /単独/);
  assert.throws(() => validateRequest({categories: ["不明区分"]}, "bad3.json", opts), /不正な区分/);
  assert.throws(() => validateRequest({categories: ["文章"], release: "b8e1d49", batch: "a".repeat(64)}, "bad4.json", opts), /併用できません/);
  assert.throws(() => validateRequest({categories: ["文章"], release: "b8e1d49", fieldMigration: true}, "bad5.json", opts), /併用できません/);
  assert.throws(() => validateRequest({categories: ["文章"], listBatches: true}, "bad6.json", opts), /dryRun/);
  assert.throws(() => validateRequest({categories: ["文章"], includeWorktree: ["game/a.js"]}, "bad7.json", opts), /release/);
  assert.throws(() => validateRequest({categories: ["文章"], release: "b8e1d49", includeWorktree: ["../secret"]}, "bad8.json", opts), /\.\./);
  assert.throws(() => validateRequest({categories: ["文章"], id: "bad/id"}, "bad9.json", opts), /id/);
  assert.throws(() => validateRequest({mode: "begin", categories: ["文章"]}, "bad10.json", opts), /指定できません/);
  assert.throws(() => validateRequest({mode: "samples", batch: true}, "bad11.json", opts), /指定できません/);
  assert.throws(() => validateRequest({categories: ["文章"], worktree: path.dirname(root)}, "bad12.json", opts), /git worktree/);
});

test("redactSecrets は環境値・.env の秘密トークンを置換する", () => {
  const token = "fixture-openai-token-987654321";
  assert.equal(redactSecrets(`before ${token} after ${token}`, [token]), "before [REDACTED] after [REDACTED]");
});

test("ワーカーは check・dryRun・begin・samples・失敗・不正依頼・タイムアウト・復旧を正しく処理する", async t => {
  const {root, queueDir, mockScript} = createTempFixture(t);
  const token = "fixture-openai-token-987654321";
  fs.writeFileSync(path.join(root, ".env"), `OPENAI_KEY=${token}\n`, "utf8");

  const prevThread = process.env.CODEX_THREAD_ID;
  process.env.CODEX_THREAD_ID = "parent-thread-should-be-stripped";
  t.after(() => {
    if (prevThread === undefined) delete process.env.CODEX_THREAD_ID;
    else process.env.CODEX_THREAD_ID = prevThread;
  });

  // 1) ignored files (.tmp and dotfile)
  writeRequest(queueDir, "ignored.json.tmp", {categories: ["実装のみ"]});
  writeRequest(queueDir, ".hidden.json", {categories: ["実装のみ"]});

  // 2) normal check pass + sessionId propagation + secret redaction
  writeRequest(queueDir, "01-pass.json", {
    categories: ["実装のみ"],
    sessionId: "copilot-session-ok",
    note: "pass test",
  });

  // 3) check pass with no sessionId -> manual (CODEX_THREAD_ID stripped)
  writeRequest(queueDir, "02-manual.json", {
    categories: ["文章"],
  });

  // 4) check fail + stderr secret redaction
  writeRequest(queueDir, "03-fail.json", {
    categories: ["画像"],
    sessionId: "fail-test",
  });

  // 5) dryRun ready (passed must be false)
  writeRequest(queueDir, "04-dryrun.json", {
    categories: ["マップ", "文章"],
    dryRun: true,
    listBatches: true,
  });

  // 6) begin & samples (status completed, passed false)
  writeRequest(queueDir, "05-begin.json", {mode: "begin", batch: true});
  writeRequest(queueDir, "06-samples.json", {mode: "samples", release: "b8e1d49"});

  // 7) invalid JSON & schema error
  writeRequest(queueDir, "07-badjson.json", "{broken json");
  writeRequest(queueDir, "08-badschema.json", {mode: "check", categories: ["存在しない"]});

  // 8) timeout
  writeRequest(queueDir, "09-timeout.json", {
    categories: ["実装のみ"],
    sessionId: "sleep-test",
    timeoutMs: 250,
  });

  // 9) leftover processing file recovery
  const processingDir = path.join(queueDir, "processing");
  fs.mkdirSync(processingDir, {recursive: true});
  fs.writeFileSync(
    path.join(processingDir, "00-recovered.json"),
    JSON.stringify({categories: ["実装のみ"], sessionId: "recovered-session"}),
    "utf8"
  );

  const worker = createWorker({
    repoRoot: root,
    queueDir,
    reviewScript: mockScript,
    minTimeoutMs: 100,
    extraSecrets: [token],
    logger: () => {},
  });
  const results = await worker.runOnce();
  assert.equal(results.length, 10);

  // Recovered file ran
  const recovered = readResult(queueDir, "00-recovered");
  assert.equal(recovered.status, "passed");
  assert.equal(recovered.passed, true);

  // Pass + redaction + env check
  const pass = readResult(queueDir, "01-pass");
  assert.equal(pass.status, "passed");
  assert.equal(pass.passed, true);
  assert.equal(pass.exitCode, 0);
  assert.equal(pass.note, "pass test");
  assert.equal(pass.summary, "合格 実装のみ");
  const passPayload = JSON.parse(pass.stdout.split(/\r?\n/)[0]);
  assert.equal(passPayload.sessionId, "copilot-session-ok");
  assert.equal(passPayload.threadId, null);
  assert.ok(!pass.stdout.includes(token));
  assert.ok(pass.stdout.includes("[REDACTED]"));
  const passLog = fs.readFileSync(path.join(queueDir, "results", "01-pass.log"), "utf8");
  assert.ok(!passLog.includes(token));
  assert.ok(passLog.includes("[REDACTED]"));
  assert.equal(fs.existsSync(path.join(queueDir, "results", "01-pass.status.json")), false);

  // Manual fallback
  const manual = readResult(queueDir, "02-manual");
  assert.equal(manual.status, "passed");
  assert.equal(manual.sessionId, "manual");
  const manualPayload = JSON.parse(manual.stdout.split(/\r?\n/)[0]);
  assert.equal(manualPayload.sessionId, null);
  assert.equal(manualPayload.threadId, null);

  // Failure + redaction
  const fail = readResult(queueDir, "03-fail");
  assert.equal(fail.status, "failed");
  assert.equal(fail.passed, false);
  assert.equal(fail.exitCode, 1);
  assert.match(fail.summary, /却下 repetition=0.900/);
  assert.ok(!fail.stderr.includes(token));
  assert.ok(fail.stderr.includes("[REDACTED]"));

  // Dry run
  const dry = readResult(queueDir, "04-dryrun");
  assert.equal(dry.status, "dry_run_ready");
  assert.equal(dry.passed, false);
  assert.equal(dry.dryRunReady, true);

  // Begin & samples
  const begin = readResult(queueDir, "05-begin");
  assert.equal(begin.status, "completed");
  assert.equal(begin.passed, false);
  assert.equal(begin.summary, "a".repeat(64));

  const samples = readResult(queueDir, "06-samples");
  assert.equal(samples.status, "completed");
  assert.equal(samples.passed, false);
  assert.match(samples.summary, /samples\/deadbeef/);

  // Invalid requests
  const badJson = readResult(queueDir, "07-badjson");
  assert.equal(badJson.status, "invalid_request");
  assert.equal(badJson.passed, false);

  const badSchema = readResult(queueDir, "08-badschema");
  assert.equal(badSchema.status, "invalid_request");
  assert.equal(badSchema.passed, false);
  assert.match(badSchema.error, /不正な区分/);

  // Timeout
  const timeout = readResult(queueDir, "09-timeout");
  assert.equal(timeout.status, "timed_out");
  assert.equal(timeout.timedOut, true);
  assert.equal(timeout.passed, false);

  // Ignored files remain in requests/
  const remaining = fs.readdirSync(path.join(queueDir, "requests")).sort();
  assert.deepEqual(remaining, [".hidden.json", "ignored.json.tmp"]);

  // Worker status stopped & lock removed
  const status = JSON.parse(fs.readFileSync(path.join(queueDir, "worker-status.json"), "utf8"));
  assert.equal(status.state, "stopped");
  assert.equal(status.processedCount, 10);
  assert.equal(fs.existsSync(path.join(queueDir, "worker.lock")), false);
});
