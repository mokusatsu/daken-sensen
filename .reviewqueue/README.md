# `.reviewqueue` コミット前審査キュー手順書

GitHub Copilot の環境から `tools/review/asset-review.cjs`（OpenAI Decisions API / gpt-6-luna 独立審査）を直接実行できないため、`.reviewqueue/requests/` に審査依頼 JSON を配置し、**人間がローカル端末で審査実行スクリプト（`tools/review/review-queue-worker.cjs`）を起動して**審査を実行し、結果を `.reviewqueue/results/` へ返す手順書です。

審査基準・区分の定義・完成見本の作り方は [docs/asset-review.md](../docs/asset-review.md) に従います。

---

## 1. フォルダ構成

| パス | 役割 |
| --- | --- |
| `.reviewqueue/README.md` | 本手順書（Git 管理対象） |
| `.reviewqueue/requests/` | **審査依頼 JSON の配置先**（`*.json`） |
| `.reviewqueue/processing/` | 人間がスクリプトを実行している間に一時的に移動される処理中の依頼ファイル |
| `.reviewqueue/results/` | **スクリプトが出力する審査結果**（`<id>.result.json` / `<id>.log` / 実行中のみ `<id>.status.json`） |
| `.reviewqueue/archive/` | 実行完了後の依頼 JSON の保管先 |
| `.reviewqueue/worker-status.json` | スクリプトの実行状態記録ファイル |
| `.reviewqueue/worker.lock` | スクリプト実行中の二重起動防止ファイル |

---

## 2. 事前確認

- **作業開始記録（`begin`）の確認（重要）**  
  `check` には作業開始時点の `begin` 記録が必要です（`node tools/review/asset-review.cjs begin` または本キューの `mode: "begin"`）。
  - **変更完了後に `begin` をやり直すと差分が 0 件になり審査になりません。絶対に行わないでください。**
  - `begin` 実行時の `CODEX_SESSION_ID` と、依頼 JSON の `sessionId` を一致させます。
  - 未設定で `begin` した場合は、`sessionId` を省略または `null` にすると `"manual"` として照合されます。

---

## 3. 審査依頼の作成・配置手順（GitHub Copilot 側）

1. ユニークな `<id>` を決めます（例: `20261231-225000-latam-release`）。
   - 使用可能文字: 英数字・`.`・`_`・`-` のみ（1〜120文字）
   - 先頭に日時を付けると FIFO 順が分かりやすくなります。
2. 途中状態のファイルを防ぐため、まず **`.reviewqueue/requests/<id>.tmp`** に UTF-8 JSON を書き込み、完了後に **`.reviewqueue/requests/<id>.json`** へリネームしてください（ドット始まりと `.tmp` はスクリプトの処理対象外です）。
3. 既存ファイルや完了済みの `<id>` は使い回さず、再提出時は新しい `<id>` を付けてください。
4. 依頼 JSON を配置したら、**人間に審査実行スクリプトの起動を依頼してください**。

### 依頼 JSON 仕様

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `id` | string | 任意 | 依頼 ID。省略時はファイル名（`.json` 除く）。 |
| `mode` | `"check"` \| `"begin"` \| `"samples"` | 任意 | 既定は `"check"`。 |
| `categories` | string \| string[] | `check` 時必須 | 作業結果区分（`category` 別名も可）。半角カンマ区切りまたは配列。`"実装のみ"` は単独指定のみ。 |
| `release` | string | 任意 | 本編公開候補の比較元コミット（`check` / `samples` のみ）。`batch` / `fieldMigration` と併用不可。 |
| `includeWorktree` | string \| string[] | 任意 | `release` 指定時に含める未コミット本編ファイル（相対パス）。 |
| `batch` | string \| boolean | 任意 | `begin` では `true` で `--batch`、`check` では64桁小文字16進の開始ハッシュ。 |
| `fieldMigration` | boolean | 任意 | `check` で `--field-migration` を付ける場合に `true`。 |
| `dryRun` | boolean | 任意 | `check` で `--dry-run`（外部送信なしの事前確認）を行う場合に `true`。 |
| `listBatches` | boolean | 任意 | `dryRun: true` 時のみ有効（`--list-batches`）。 |
| `sessionId` | string \| null | 任意 | 照合する `CODEX_SESSION_ID`。省略または `null` は `"manual"`。 |
| `worktree` | string \| null | 任意 | 対象 worktree パス。省略時はメインリポジトリ。`git worktree list` に登録済みのパスのみ許可。 |
| `timeoutMs` | number | 任意 | タイムアウト ms（既定 `1800000` = 30分、範囲 `10000`〜`3600000`）。 |
| `note` | string | 任意 | 依頼メモ。結果 JSON にそのまま転記されます。 |

有効な区分（`categories`）:  
`文章` / `設問` / `画像` / `音声` / `動画` / `モデル` / `演出` / `マップ` / `データ` / `その他アセット` / `実装のみ`

---

## 4. 依頼 JSON の具体例

### 例1: 通常のコミット前審査（`check`）

```json
{
  "id": "20261231-225000-code-check",
  "mode": "check",
  "categories": ["実装のみ"],
  "note": "UI調整のコミット前審査"
}
```

### 例2: 本編公開候補の審査（`check` + `release` + 複数区分）

```json
{
  "id": "20261231-225500-latam-release",
  "mode": "check",
  "categories": ["マップ", "モデル", "画像", "音声", "設問", "文章"],
  "release": "b8e1d493bac3da0a02f6d59d2f0e34a07009e314",
  "note": "中南米・カリブ海 本編公開候補の審査"
}
```

未コミットの確認済み修正を含める場合は `"includeWorktree": ["game/orders.js"]` のように対象ファイルを正確に列挙します。

### 例3: 送信前確認（`dryRun: true` + `listBatches: true`）

```json
{
  "id": "20261231-225600-latam-dryrun",
  "mode": "check",
  "categories": ["マップ", "モデル", "画像", "音声", "設問", "文章"],
  "release": "b8e1d493bac3da0a02f6d59d2f0e34a07009e314",
  "dryRun": true,
  "listBatches": true
}
```

### 例4: 作業開始記録（`begin` / `begin --batch`）と完成見本パス取得（`samples`）

```json
{
  "id": "20261231-224000-begin",
  "mode": "begin",
  "sessionId": "copilot-session-1"
}
```

```json
{
  "id": "20261231-224100-begin-batch",
  "mode": "begin",
  "batch": true,
  "sessionId": "copilot-session-1"
}
```

```json
{
  "id": "20261231-224200-samples",
  "mode": "samples",
  "release": "b8e1d493bac3da0a02f6d59d2f0e34a07009e314"
}
```

---

## 5. 人間によるスクリプト起動手順

依頼 JSON が `.reviewqueue/requests/` に置かれたら、人間がローカル端末で次のコマンドを実行して審査を行います。

```powershell
# 溜まっている依頼を処理して終了（基本）
node tools/review/review-queue-worker.cjs --once

# 連続して複数回依頼を処理したい場合（終了は Ctrl+C）
node tools/review/review-queue-worker.cjs
```

オプション:
- `--queue-dir <path>`: キューディレクトリ指定（既定 `.reviewqueue`）

---

## 6. 審査結果の確認手順

人間がスクリプトを実行すると、次のようなファイルが出力・移動されます。

- **実行中**: `.reviewqueue/results/<id>.status.json` と `.reviewqueue/results/<id>.log` が出力され、ログには標準出力・標準エラーが逐次追記されます。
- **完了後**: `.reviewqueue/results/<id>.result.json` が作成され、`.status.json` は削除され、依頼ファイルは `.reviewqueue/archive/` へ移動します。

### 判定基準

| `status` | `passed` | 意味と対応 |
| --- | --- | --- |
| `"passed"` | `true` | `exitCode === 0`。**本審査合格**（コミット・完了可）。 |
| `"dry_run_ready"` | `false` | `dryRunReady: true`。事前確認のみ完了（**審査は未実施・未合格**）。 |
| `"completed"` | `false` | `begin` または `samples` が正常終了（出力は `stdout` / `summary` を参照）。 |
| `"failed"` | `false` | 審査却下・API エラー・変換失敗など。`summary`・`stderr`・`logFile` を確認し修正して再提出。 |
| `"invalid_request"` | `false` | JSON 破損または仕様違反。`error` を確認して修正し新しい `<id>` で再提出。 |
| `"timed_out"` | `false` | `timeoutMs` 超過。必要に応じて分割または `timeoutMs` 延長で再提出。 |

- **大規模な公開審査**（100バッチ超など）は **10〜30分** かかる場合があります。待機中は `.reviewqueue/results/<id>.log` の更新を確認してください。
- 本審査で合格とみなせるのは **`status === "passed" && passed === true && exitCode === 0`** のときだけです。

---

## 7. 注意事項

- `.reviewqueue/` はドット始まりであり、かつ実行時ファイル（`requests/`・`processing/`・`results/`・`archive/`・`worker-status.json`・`worker.lock`）は `.gitignore` 対象のため、審査対象スナップショットや Git コミットに混入しません（`README.md` のみ管理対象）。
- 依頼 JSON や見本ファイルには **API キーなどの秘密情報を含めないでください**。
- 実行スクリプトは出力・ログ・結果 JSON から `.env` や環境変数の `OPENAI_KEY` を `[REDACTED]` にマスクします。
