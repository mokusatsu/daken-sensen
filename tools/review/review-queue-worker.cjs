"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {spawn, execFileSync} = require("node:child_process");
const {parseEnv} = require("node:util");

const REPO_ROOT = path.resolve(__dirname, "../..");
const DEFAULT_QUEUE_DIR = path.join(REPO_ROOT, ".reviewqueue");
const SUBDIRS = ["requests", "processing", "results", "archive"];
const VALID_CATEGORIES = [
  "文章",
  "設問",
  "画像",
  "音声",
  "動画",
  "モデル",
  "演出",
  "マップ",
  "データ",
  "その他アセット",
  "実装のみ",
];
const VALID_MODES = ["check", "begin", "samples"];
const ID_PATTERN = /^[A-Za-z0-9._-]{1,120}$/;
const RELEASE_PATTERN = /^[\w./-]+$/;
const BATCH_HASH_PATTERN = /^[a-f0-9]{64}$/;
const DEFAULT_TIMEOUT_MS = 30 * 60 * 1000;
const DEFAULT_MIN_TIMEOUT_MS = 10000;
const MAX_TIMEOUT_MS = 3600000;
const HEARTBEAT_INTERVAL_MS = 10000;
const DEFAULT_POLL_MS = 1000;

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sleepSync(ms) {
  const sab = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(sab), 0, 0, ms);
}

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), {recursive: true});
  const tmp = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, content, "utf8");
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.renameSync(tmp, targetPath);
      return;
    } catch (error) {
      if ((error.code === "EBUSY" || error.code === "EPERM") && attempt < 4) {
        sleepSync(50 * (attempt + 1));
        continue;
      }
      try { fs.unlinkSync(tmp); } catch { /* ignore */ }
      throw error;
    }
  }
}

function renameWithRetry(src, dest) {
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      fs.renameSync(src, dest);
      return;
    } catch (error) {
      if ((error.code === "EBUSY" || error.code === "EPERM") && attempt < 5) {
        sleepSync(50 * (attempt + 1));
        continue;
      }
      throw error;
    }
  }
}

function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function normalizePathKey(p) {
  const resolved = path.resolve(p);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

function listGitWorktrees(repoRoot) {
  const output = execFileSync("git", ["worktree", "list", "--porcelain", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 4 * 1024 * 1024,
  });
  const worktrees = [];
  for (const entry of output.split("\0")) {
    if (entry.startsWith("worktree ")) {
      worktrees.push(entry.slice("worktree ".length));
    }
  }
  return worktrees;
}

function parseCategories(rawValue, mode) {
  if (rawValue === undefined || rawValue === null) {
    if (mode === "check") {
      throw Error("mode='check' では categories の指定が必要です");
    }
    return [];
  }
  let list;
  if (typeof rawValue === "string") {
    if (!rawValue.trim()) {
      if (mode === "check") throw Error("categories が空です");
      return [];
    }
    list = rawValue.split(",").map(item => item.trim());
  } else if (Array.isArray(rawValue)) {
    if (rawValue.length === 0) {
      if (mode === "check") throw Error("categories が空です");
      return [];
    }
    list = rawValue.map(item => {
      if (typeof item !== "string") throw Error("categories の各要素は文字列である必要があります");
      return item.trim();
    });
  } else {
    throw Error("categories は文字列または文字列配列で指定してください");
  }

  if (mode !== "check") {
    throw Error(`mode='${mode}' では categories を指定できません`);
  }

  const seen = new Set();
  for (const item of list) {
    if (!item) throw Error("categories に空の要素が含まれています");
    if (!VALID_CATEGORIES.includes(item)) {
      throw Error(`不正な区分です: ${item} (許可: ${VALID_CATEGORIES.join(" / ")})`);
    }
    if (seen.has(item)) throw Error(`categories が重複しています: ${item}`);
    seen.add(item);
  }
  if (seen.has("実装のみ") && seen.size > 1) {
    throw Error("「実装のみ」は単独でのみ指定できます");
  }
  return list;
}

function parseIncludeWorktree(rawValue, release) {
  if (rawValue === undefined || rawValue === null) return [];
  if (release === null) throw Error("includeWorktree は release 指定時のみ使用できます");
  let list;
  if (typeof rawValue === "string") {
    if (!rawValue.trim()) return [];
    list = rawValue.split(",").map(item => item.trim());
  } else if (Array.isArray(rawValue)) {
    list = rawValue.map(item => {
      if (typeof item !== "string") throw Error("includeWorktree の各要素は文字列である必要があります");
      return item.trim();
    });
  } else {
    throw Error("includeWorktree は文字列または文字列配列で指定してください");
  }
  const result = [];
  for (const item of list) {
    if (!item) throw Error("includeWorktree に空のパスが含まれています");
    if (/[\0\r\n]/.test(item)) throw Error("includeWorktree に制御文字が含まれています");
    if (item.startsWith("-")) throw Error(`includeWorktree のパスが '-' で始まっています: ${item}`);
    if (path.isAbsolute(item) || /^[A-Za-z]:[\\/]/.test(item)) {
      throw Error(`includeWorktree は相対パスで指定してください: ${item}`);
    }
    const normalized = item.replace(/\\/g, "/");
    const segments = normalized.split("/");
    if (segments.includes("..")) {
      throw Error(`includeWorktree に '..' を含めることはできません: ${item}`);
    }
    result.push(normalized);
  }
  return result;
}

function resolveWorktree(rawWorktree, options) {
  const repoRoot = path.resolve(options.repoRoot || REPO_ROOT);
  const reviewScriptOverride = options.reviewScript || null;
  if (rawWorktree === undefined || rawWorktree === null || rawWorktree === "") {
    return repoRoot;
  }
  if (typeof rawWorktree !== "string" || /[\0\r\n]/.test(rawWorktree)) {
    throw Error("worktree は有効なディレクトリパスで指定してください");
  }
  const candidate = path.isAbsolute(rawWorktree)
    ? path.resolve(rawWorktree)
    : path.resolve(repoRoot, rawWorktree);
  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isDirectory()) {
    throw Error(`worktree ディレクトリが存在しません: ${rawWorktree}`);
  }
  const realCandidate = fs.realpathSync.native(candidate);
  const allowedWorktrees = (options.listWorktrees || listGitWorktrees)(repoRoot)
    .map(p => {
      try {
        return normalizePathKey(fs.realpathSync.native(p));
      } catch {
        return normalizePathKey(p);
      }
    });
  if (!allowedWorktrees.includes(normalizePathKey(realCandidate))) {
    throw Error(`worktree がこのリポジトリの git worktree 一覧にありません: ${rawWorktree}`);
  }
  if (!reviewScriptOverride) {
    const scriptPath = path.join(realCandidate, "tools", "review", "asset-review.cjs");
    if (!fs.existsSync(scriptPath) || !fs.statSync(scriptPath).isFile()) {
      throw Error(`worktree に tools/review/asset-review.cjs が見つかりません: ${rawWorktree}`);
    }
  }
  return realCandidate;
}

function validateRequest(raw, filename = "", options = {}) {
  if (!isPlainObject(raw)) {
    throw Error("依頼JSONはオブジェクト形式である必要があります");
  }

  let id;
  if (raw.id !== undefined && raw.id !== null) {
    if (typeof raw.id !== "string" || !ID_PATTERN.test(raw.id)) {
      throw Error("id は英数字・'.'・'_'・'-' のみ (1〜120文字) で指定してください");
    }
    id = raw.id;
  } else {
    const stem = path.basename(String(filename || ""), ".json");
    if (!stem || !ID_PATTERN.test(stem)) {
      throw Error("ファイル名(拡張子除く)または id が不正です (英数字・'.'・'_'・'-'、1〜120文字)");
    }
    id = stem;
  }

  const mode = raw.mode === undefined || raw.mode === null ? "check" : raw.mode;
  if (typeof mode !== "string" || !VALID_MODES.includes(mode)) {
    throw Error(`mode は ${VALID_MODES.join(" / ")} のいずれかを指定してください`);
  }

  if (raw.categories !== undefined && raw.category !== undefined) {
    throw Error("categories と category を同時に指定できません");
  }
  const categories = parseCategories(
    raw.categories !== undefined ? raw.categories : raw.category,
    mode
  );

  let release = null;
  if (raw.release !== undefined && raw.release !== null) {
    if (mode === "begin") throw Error("mode='begin' では release を指定できません");
    if (typeof raw.release !== "string" || !RELEASE_PATTERN.test(raw.release) || raw.release.startsWith("-")) {
      throw Error("release は有効なコミット参照文字列で指定してください");
    }
    release = raw.release;
  }

  const includeWorktree = parseIncludeWorktree(raw.includeWorktree, release);

  let batch = null;
  if (raw.batch !== undefined && raw.batch !== null) {
    if (mode === "begin") {
      if (typeof raw.batch !== "boolean") {
        throw Error("mode='begin' の batch は boolean で指定してください");
      }
      batch = raw.batch;
    } else if (mode === "check") {
      if (release !== null) throw Error("release と batch は併用できません");
      if (typeof raw.batch !== "string" || !BATCH_HASH_PATTERN.test(raw.batch)) {
        throw Error("mode='check' の batch は64桁の小文字16進ハッシュで指定してください");
      }
      batch = raw.batch;
    } else {
      throw Error("mode='samples' では batch を指定できません");
    }
  }

  let fieldMigration = false;
  if (raw.fieldMigration !== undefined && raw.fieldMigration !== null) {
    if (typeof raw.fieldMigration !== "boolean") {
      throw Error("fieldMigration は boolean で指定してください");
    }
    if (raw.fieldMigration && mode !== "check") {
      throw Error("fieldMigration は mode='check' でのみ指定できます");
    }
    if (raw.fieldMigration && release !== null) {
      throw Error("release と fieldMigration は併用できません");
    }
    fieldMigration = raw.fieldMigration;
  }

  let dryRun = false;
  if (raw.dryRun !== undefined && raw.dryRun !== null) {
    if (typeof raw.dryRun !== "boolean") {
      throw Error("dryRun は boolean で指定してください");
    }
    if (raw.dryRun && mode !== "check") {
      throw Error("dryRun は mode='check' でのみ指定できます");
    }
    dryRun = raw.dryRun;
  }

  let listBatches = false;
  if (raw.listBatches !== undefined && raw.listBatches !== null) {
    if (typeof raw.listBatches !== "boolean") {
      throw Error("listBatches は boolean で指定してください");
    }
    if (raw.listBatches && !dryRun) {
      throw Error("listBatches は dryRun: true と併用してください");
    }
    listBatches = raw.listBatches;
  }

  let sessionId = null;
  if (raw.sessionId !== undefined && raw.sessionId !== null) {
    if (
      typeof raw.sessionId !== "string" ||
      raw.sessionId.length < 1 ||
      raw.sessionId.length > 200 ||
      /[\0\r\n]/.test(raw.sessionId)
    ) {
      throw Error("sessionId は1〜200文字の単一行文字列で指定してください");
    }
    sessionId = raw.sessionId;
  }

  const worktree = resolveWorktree(raw.worktree, options);

  const minTimeoutMs =
    typeof options.minTimeoutMs === "number" && options.minTimeoutMs > 0
      ? options.minTimeoutMs
      : DEFAULT_MIN_TIMEOUT_MS;
  let timeoutMs = DEFAULT_TIMEOUT_MS;
  if (raw.timeoutMs !== undefined && raw.timeoutMs !== null) {
    if (!Number.isInteger(raw.timeoutMs) || raw.timeoutMs <= 0) {
      throw Error("timeoutMs は正の整数(ミリ秒)で指定してください");
    }
    timeoutMs = Math.min(MAX_TIMEOUT_MS, Math.max(minTimeoutMs, raw.timeoutMs));
  }

  let note = null;
  if (raw.note !== undefined && raw.note !== null) {
    if (typeof raw.note !== "string") throw Error("note は文字列で指定してください");
    note = raw.note;
  }

  return {
    id,
    mode,
    categories,
    release,
    includeWorktree,
    batch,
    fieldMigration,
    dryRun,
    listBatches,
    sessionId,
    worktree,
    timeoutMs,
    note,
  };
}

function buildArgs(req) {
  if (req.mode === "begin") {
    const args = ["begin"];
    if (req.batch === true) args.push("--batch");
    return args;
  }
  if (req.mode === "samples") {
    const args = ["samples"];
    if (req.release !== null) args.push("--release", req.release);
    if (req.includeWorktree.length) args.push("--include-worktree", req.includeWorktree.join(","));
    return args;
  }
  const args = ["check", req.categories.join(",")];
  if (req.release !== null) args.push("--release", req.release);
  if (req.includeWorktree.length) args.push("--include-worktree", req.includeWorktree.join(","));
  if (req.batch !== null) args.push("--batch", req.batch);
  if (req.fieldMigration) args.push("--field-migration");
  if (req.dryRun) args.push("--dry-run");
  if (req.listBatches) args.push("--list-batches");
  return args;
}

function collectSecrets(worktree, extraSecrets = []) {
  const secrets = new Set();
  for (const s of extraSecrets) {
    if (typeof s === "string" && s.length > 0) secrets.add(s);
  }
  if (typeof process.env.OPENAI_KEY === "string" && process.env.OPENAI_KEY.length > 0) {
    secrets.add(process.env.OPENAI_KEY);
  }
  if (worktree) {
    const envFile = path.join(worktree, ".env");
    if (fs.existsSync(envFile)) {
      try {
        const parsed = parseEnv(fs.readFileSync(envFile, "utf8"));
        if (typeof parsed.OPENAI_KEY === "string" && parsed.OPENAI_KEY.length > 0) {
          secrets.add(parsed.OPENAI_KEY);
        }
      } catch {
        // ignore .env parse errors
      }
    }
  }
  return [...secrets];
}

function redactSecrets(text, secrets = []) {
  if (typeof text !== "string" || !text.length) return text;
  let out = text;
  for (const secret of secrets) {
    if (typeof secret === "string" && secret.length > 0 && out.includes(secret)) {
      out = out.split(secret).join("[REDACTED]");
    }
  }
  return out;
}

function lastNonEmptyLine(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  return lines.length ? lines[lines.length - 1] : "";
}

function uniqueArchivePath(archiveDir, filename) {
  const candidate = path.join(archiveDir, filename);
  if (!fs.existsSync(candidate)) return candidate;
  const ext = path.extname(filename);
  const stem = filename.slice(0, filename.length - ext.length);
  return path.join(archiveDir, `${stem}-${Date.now()}${ext}`);
}

function ensureQueueDirs(queueDir) {
  const dirs = {};
  for (const name of SUBDIRS) {
    const dir = path.join(queueDir, name);
    fs.mkdirSync(dir, {recursive: true});
    dirs[name] = dir;
  }
  return dirs;
}

function deriveSafeIdFromFilename(filename) {
  const stem = path.basename(filename, ".json");
  if (ID_PATTERN.test(stem)) return stem;
  const sanitized = stem.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 80);
  return `${sanitized || "request"}-${Date.now()}`;
}

function readJsonWithRetry(filePath) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
      return JSON.parse(text);
    } catch (error) {
      lastError = error;
      if (attempt < 2) sleepSync(200);
    }
  }
  throw lastError;
}

function createWorker(options = {}) {
  const repoRoot = path.resolve(options.repoRoot || REPO_ROOT);
  const queueDir = path.resolve(options.queueDir || DEFAULT_QUEUE_DIR);
  const reviewScriptOverride = options.reviewScript ? path.resolve(options.reviewScript) : null;
  const pollMs = Number.isInteger(options.pollMs) && options.pollMs > 0 ? options.pollMs : DEFAULT_POLL_MS;
  const minTimeoutMs = options.minTimeoutMs;
  const extraSecrets = Array.isArray(options.extraSecrets) ? options.extraSecrets : [];
  const logger = options.logger || ((msg) => console.log(`[review-queue] ${msg}`));

  const dirs = ensureQueueDirs(queueDir);
  const statusFile = path.join(queueDir, "worker-status.json");
  const lockFile = path.join(queueDir, "worker.lock");
  const startedAt = new Date().toISOString();

  const state = {
    pid: process.pid,
    state: "idle",
    startedAt,
    heartbeatAt: startedAt,
    queueDir,
    repoRoot,
    currentRequestId: null,
    currentStartedAt: null,
    lastRequestId: null,
    lastStatus: null,
    lastFinishedAt: null,
    processedCount: 0,
  };

  let running = false;
  let stopping = false;
  let lockAcquired = false;
  let watcher = null;
  let pollTimer = null;
  let heartbeatTimer = null;
  let debounceTimer = null;

  function writeStatus(patch = {}) {
    Object.assign(state, patch, {heartbeatAt: new Date().toISOString()});
    writeFileAtomic(statusFile, JSON.stringify(state, null, 2) + "\n");
  }

  function acquireLock() {
    if (fs.existsSync(lockFile)) {
      try {
        const existing = JSON.parse(fs.readFileSync(lockFile, "utf8"));
        if (existing && existing.pid !== process.pid && isProcessAlive(existing.pid)) {
          throw Error(`別のワーカーが既に起動中です (pid=${existing.pid}, startedAt=${existing.startedAt || "unknown"})`);
        }
      } catch (error) {
        if (error.message.includes("既に起動中")) throw error;
        // stale or corrupted lock file -> overwrite
      }
    }
    writeFileAtomic(lockFile, JSON.stringify({pid: process.pid, startedAt}, null, 2) + "\n");
    lockAcquired = true;
  }

  function releaseLock() {
    if (!lockAcquired) return;
    lockAcquired = false;
    try {
      if (fs.existsSync(lockFile)) {
        const current = JSON.parse(fs.readFileSync(lockFile, "utf8"));
        if (current?.pid === process.pid) fs.unlinkSync(lockFile);
      }
    } catch {
      // ignore cleanup errors
    }
  }

  function recoverProcessing() {
    const entries = fs.readdirSync(dirs.processing).sort();
    for (const name of entries) {
      if (name.startsWith(".") || !name.endsWith(".json") || name.endsWith(".tmp")) continue;
      const src = path.join(dirs.processing, name);
      if (!fs.lstatSync(src).isFile()) continue;
      const id = deriveSafeIdFromFilename(name);
      const resultPath = path.join(dirs.results, `${id}.result.json`);
      const dest = fs.existsSync(resultPath)
        ? uniqueArchivePath(dirs.archive, name)
        : path.join(dirs.requests, name);
      try {
        renameWithRetry(src, dest);
        logger(`recovered ${name} -> ${path.relative(queueDir, dest)}`);
      } catch (error) {
        logger(`failed to recover ${name}: ${error.message}`);
      }
    }
  }

  function listPendingRequests() {
    return fs
      .readdirSync(dirs.requests)
      .filter(name => !name.startsWith(".") && name.endsWith(".json") && !name.endsWith(".tmp"))
      .sort();
  }

  async function executeRequest(req, processingPath, filename) {
    const scriptPath = reviewScriptOverride || path.join(req.worktree, "tools", "review", "asset-review.cjs");
    const args = buildArgs(req);
    const command = [process.execPath, scriptPath, ...args];
    const secrets = collectSecrets(req.worktree, extraSecrets);
    const logPath = path.join(dirs.results, `${req.id}.log`);
    const runningStatusPath = path.join(dirs.results, `${req.id}.status.json`);
    const resultPath = path.join(dirs.results, `${req.id}.result.json`);
    const startedAtMs = Date.now();
    const reqStartedAt = new Date(startedAtMs).toISOString();

    writeStatus({
      state: "busy",
      currentRequestId: req.id,
      currentStartedAt: reqStartedAt,
    });

    const header = [
      `=== review-queue request ${req.id} ===`,
      `startedAt: ${reqStartedAt}`,
      `mode: ${req.mode}`,
      `categories: ${req.categories.join(",") || "(none)"}`,
      `sessionId: ${req.sessionId ?? "manual"}`,
      `worktree: ${req.worktree}`,
      `command: ${redactSecrets(command.join(" "), secrets)}`,
      `========================================`,
      "",
    ].join("\n");
    fs.writeFileSync(logPath, header, "utf8");

    const logStream = fs.createWriteStream(logPath, {flags: "a", encoding: "utf8"});
    const safeWriteLog = (chunk) => {
      try { logStream.write(chunk); } catch { /* ignore */ }
    };

    writeFileAtomic(
      runningStatusPath,
      JSON.stringify(
        {
          id: req.id,
          status: "running",
          startedAt: reqStartedAt,
          mode: req.mode,
          categories: req.categories,
          logFile: path.relative(repoRoot, logPath).replace(/\\/g, "/"),
        },
        null,
        2
      ) + "\n"
    );

    const env = {...process.env};
    delete env.CODEX_THREAD_ID;
    if (req.sessionId === null) {
      delete env.CODEX_SESSION_ID;
    } else {
      env.CODEX_SESSION_ID = req.sessionId;
    }

    let stdout = "";
    let stderr = "";
    let exitCode = null;
    let signal = null;
    let timedOut = false;
    let spawnError = null;

    await new Promise(resolve => {
      let finished = false;
      let timer = null;
      let killTimer = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (timer) clearTimeout(timer);
        if (killTimer) clearTimeout(killTimer);
        resolve();
      };

      let child;
      try {
        child = spawn(process.execPath, [scriptPath, ...args], {
          cwd: req.worktree,
          env,
          shell: false,
          stdio: ["ignore", "pipe", "pipe"],
          windowsHide: true,
        });
      } catch (error) {
        spawnError = error.message;
        finish();
        return;
      }

      timer = setTimeout(() => {
        timedOut = true;
        const msg = `\n[review-queue] timeout after ${req.timeoutMs}ms\n`;
        stderr += msg;
        safeWriteLog(msg);
        try { child.kill(); } catch { /* ignore */ }
        killTimer = setTimeout(() => {
          try { child.kill("SIGKILL"); } catch { /* ignore */ }
        }, 3000);
        if (killTimer.unref) killTimer.unref();
      }, req.timeoutMs);

      child.stdout.on("data", chunk => {
        const text = redactSecrets(chunk.toString("utf8"), secrets);
        stdout += text;
        safeWriteLog(text);
      });

      child.stderr.on("data", chunk => {
        const text = redactSecrets(chunk.toString("utf8"), secrets);
        stderr += text;
        safeWriteLog(text);
      });

      child.on("error", error => {
        spawnError = redactSecrets(error.message, secrets);
        finish();
      });

      child.on("close", (code, sig) => {
        exitCode = code;
        signal = sig;
        finish();
      });
    });

    await new Promise(resolve => logStream.end(resolve));

    const finishedAtMs = Date.now();
    const finishedAt = new Date(finishedAtMs).toISOString();
    const durationMs = finishedAtMs - startedAtMs;
    const redactedStdout = redactSecrets(stdout, secrets);
    const redactedStderr = redactSecrets(stderr, secrets);

    let status;
    let passed = false;
    let dryRunReady;
    let errorMessage = spawnError ? redactSecrets(spawnError, secrets) : null;

    if (timedOut) {
      status = "timed_out";
      passed = false;
      if (req.dryRun) dryRunReady = false;
      errorMessage = `タイムアウト (${req.timeoutMs}ms)`;
    } else if (spawnError) {
      status = "failed";
      passed = false;
      if (req.dryRun) dryRunReady = false;
    } else if (req.mode === "check" && req.dryRun) {
      dryRunReady = exitCode === 0;
      status = exitCode === 0 ? "dry_run_ready" : "failed";
      passed = false;
    } else if (req.mode === "check") {
      status = exitCode === 0 ? "passed" : "failed";
      passed = exitCode === 0;
    } else {
      status = exitCode === 0 ? "completed" : "failed";
      passed = false;
    }

    const summary =
      timedOut
        ? `タイムアウト (${req.timeoutMs}ms)`
        : errorMessage
          ? errorMessage
          : exitCode === 0
            ? lastNonEmptyLine(redactedStdout) || status
            : lastNonEmptyLine(redactedStderr) || lastNonEmptyLine(redactedStdout) || `exitCode=${exitCode}`;

    const result = {
      id: req.id,
      status,
      passed,
      ...(req.dryRun ? {dryRunReady} : {}),
      exitCode,
      signal,
      timedOut,
      mode: req.mode,
      categories: req.categories,
      release: req.release,
      includeWorktree: req.includeWorktree,
      batch: req.batch,
      fieldMigration: req.fieldMigration,
      dryRun: req.dryRun,
      listBatches: req.listBatches,
      sessionId: req.sessionId ?? "manual",
      worktree: req.worktree,
      note: req.note,
      command: redactSecrets(command.join(" "), secrets),
      startedAt: reqStartedAt,
      finishedAt,
      durationMs,
      summary,
      stdout: redactedStdout,
      stderr: redactedStderr,
      logFile: path.relative(repoRoot, logPath).replace(/\\/g, "/"),
      requestFile: filename,
      error: errorMessage,
    };

    writeFileAtomic(resultPath, JSON.stringify(result, null, 2) + "\n");
    try {
      if (fs.existsSync(runningStatusPath)) fs.unlinkSync(runningStatusPath);
    } catch {
      // ignore
    }

    const archivePath = uniqueArchivePath(dirs.archive, filename);
    renameWithRetry(processingPath, archivePath);

    writeStatus({
      state: "idle",
      currentRequestId: null,
      currentStartedAt: null,
      lastRequestId: req.id,
      lastStatus: status,
      lastFinishedAt: finishedAt,
      processedCount: state.processedCount + 1,
    });

    logger(`finished ${req.id}: ${status} (${durationMs}ms)`);
    return result;
  }

  async function processRequestFile(filename) {
    const reqPath = path.join(dirs.requests, filename);
    if (!fs.existsSync(reqPath)) return null;
    try {
      if (!fs.lstatSync(reqPath).isFile()) return null;
    } catch {
      return null;
    }

    const processingPath = path.join(dirs.processing, filename);
    try {
      renameWithRetry(reqPath, processingPath);
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw error;
    }

    let raw;
    let req;
    try {
      raw = readJsonWithRetry(processingPath);
      req = validateRequest(raw, filename, {
        repoRoot,
        reviewScript: reviewScriptOverride,
        listWorktrees: options.listWorktrees,
        minTimeoutMs,
      });
    } catch (error) {
      const safeId =
        isPlainObject(raw) && typeof raw.id === "string" && ID_PATTERN.test(raw.id)
          ? raw.id
          : deriveSafeIdFromFilename(filename);
      const now = new Date().toISOString();
      const secrets = collectSecrets(repoRoot, extraSecrets);
      const message = redactSecrets(error.message, secrets);
      const result = {
        id: safeId,
        status: "invalid_request",
        passed: false,
        exitCode: null,
        signal: null,
        timedOut: false,
        mode: isPlainObject(raw) && typeof raw.mode === "string" ? raw.mode : null,
        categories: [],
        release: null,
        includeWorktree: [],
        batch: null,
        fieldMigration: false,
        dryRun: false,
        listBatches: false,
        sessionId: null,
        worktree: repoRoot,
        note: isPlainObject(raw) && typeof raw.note === "string" ? raw.note : null,
        command: null,
        startedAt: now,
        finishedAt: now,
        durationMs: 0,
        summary: message,
        stdout: "",
        stderr: "",
        logFile: null,
        requestFile: filename,
        error: message,
      };
      writeFileAtomic(path.join(dirs.results, `${safeId}.result.json`), JSON.stringify(result, null, 2) + "\n");
      const archivePath = uniqueArchivePath(dirs.archive, filename);
      renameWithRetry(processingPath, archivePath);
      writeStatus({
        state: "idle",
        currentRequestId: null,
        currentStartedAt: null,
        lastRequestId: safeId,
        lastStatus: "invalid_request",
        lastFinishedAt: now,
        processedCount: state.processedCount + 1,
      });
      logger(`invalid request ${filename}: ${message}`);
      return result;
    }

    return executeRequest(req, processingPath, filename);
  }

  async function drainQueue() {
    if (running || stopping) return [];
    running = true;
    const processed = [];
    try {
      while (!stopping) {
        const pending = listPendingRequests();
        if (!pending.length) break;
        const result = await processRequestFile(pending[0]);
        if (result) processed.push(result);
      }
    } finally {
      running = false;
    }
    return processed;
  }

  function scheduleDrain() {
    if (stopping || debounceTimer) return;
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      drainQueue().catch(error => logger(`drain error: ${error.message}`));
    }, 100);
  }

  function cleanup() {
    stopping = true;
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
    if (watcher) {
      try { watcher.close(); } catch { /* ignore */ }
      watcher = null;
    }
    try {
      writeStatus({
        state: "stopped",
        currentRequestId: null,
        currentStartedAt: null,
      });
    } catch {
      // ignore
    }
    releaseLock();
  }

  async function runOnce() {
    acquireLock();
    try {
      writeStatus({state: "idle"});
      recoverProcessing();
      return await drainQueue();
    } finally {
      cleanup();
    }
  }

  async function start() {
    acquireLock();
    writeStatus({state: "idle"});
    recoverProcessing();
    logger(`watching ${dirs.requests} (poll=${pollMs}ms)`);

    await drainQueue();

    try {
      watcher = fs.watch(dirs.requests, () => scheduleDrain());
      watcher.on("error", error => logger(`watch error: ${error.message}`));
    } catch (error) {
      logger(`fs.watch unavailable, falling back to polling: ${error.message}`);
    }

    pollTimer = setInterval(() => {
      drainQueue().catch(error => logger(`poll drain error: ${error.message}`));
    }, pollMs);

    heartbeatTimer = setInterval(() => {
      try {
        writeStatus();
      } catch (error) {
        logger(`heartbeat error: ${error.message}`);
      }
    }, HEARTBEAT_INTERVAL_MS);

    const onSignal = () => {
      logger("shutting down...");
      cleanup();
      process.exit(0);
    };
    process.once("SIGINT", onSignal);
    process.once("SIGTERM", onSignal);
    process.once("exit", releaseLock);

    return {stop: cleanup};
  }

  return {
    dirs,
    runOnce,
    start,
    drainQueue,
    recoverProcessing,
    cleanup,
  };
}

function parseCliArgs(argv) {
  let once = false;
  let pollMs = DEFAULT_POLL_MS;
  let queueDir = DEFAULT_QUEUE_DIR;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--once") {
      once = true;
    } else if (arg === "--poll-ms") {
      const value = Number(argv[++i]);
      if (!Number.isInteger(value) || value < 50) {
        throw Error("--poll-ms には 50 以上の整数を指定してください");
      }
      pollMs = value;
    } else if (arg === "--queue-dir") {
      const value = argv[++i];
      if (!value) throw Error("--queue-dir にパスを指定してください");
      queueDir = path.resolve(value);
    } else {
      throw Error(`不明なオプションです: ${arg}`);
    }
  }
  return {once, pollMs, queueDir};
}

async function main() {
  const {once, pollMs, queueDir} = parseCliArgs(process.argv.slice(2));
  const worker = createWorker({queueDir, pollMs});
  if (once) {
    await worker.runOnce();
    return;
  }
  await worker.start();
}

if (require.main === module) {
  main().catch(error => {
    console.error(`[review-queue] ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  VALID_CATEGORIES,
  VALID_MODES,
  validateRequest,
  buildArgs,
  redactSecrets,
  createWorker,
};
