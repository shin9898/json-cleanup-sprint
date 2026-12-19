# JSON Cleanup Sprint 構築レポート（チケット172）

- slug: u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88
- リポジトリ: shin9898/json-cleanup-sprint（clone: ~/claude-queue/artifacts/json-cleanup-sprint）
- ブランチ: maint/json-cleanup-sprint-build-172
- 状態: **構築完了**（bundle・kit check・submit は未実施。後続の提出チケットの担当）

## 段階の要約

| 段階 | 結果 |
|---|---|
| 0. setup171 完了確認 | OK |
| 1. レポート雛形コミット | OK: `17b9bc7` |
| 2. 資格情報の存在確認 / gh / node | OK |
| 3. requirements / kit 照合 | OK: open・entry_fee null・bundle_sha256 3 者一致 |
| 4. 提出物の実装・自作ケース検証 | OK: `927d926`、自作 5 ケース PASS、entrypoint 検証 OK |
| 5. bundle / kit check / submit | 実施していない（範囲外） |

## 0. 前提確認

- `~/claude-queue/results/171.result.md`: `status: done`、`verdict_line: PASS`、`pushed: yes`。clone 済み（この worktree はその clone から作成）。

## 1-2. 資格情報・gh・node

- `~/claude-queue/.makefun/credentials`: `ls -la` で存在と mode のみ確認（`-rw-------`）。中身は開いていない。
- `/usr/local/bin/gh auth status`: `✓ Logged in to github.com account shin9898 (keyring)`、Active account: true
- `node --version`: `v22.18.0`（22.18 以上）

## 3. requirements と kit

- `GET https://make.fun/api/competitions/<slug>/requirements` → HTTP 200
  - `competition.status`: `open`、`harness`: `program/v1`
  - `deadlines.entries_close`: `2026-12-19T22:35:00.000Z`（= 2026-12-20 07:35 JST）
  - `entry_fee`: `null`
- `GET https://make.fun/c/<slug>/kit` → HTTP 200、`application/gzip`、9,039,065 bytes、tarball sha256 `9c1bba415e32d9d4fc915ad3e9f4df8ece5d79407bafb390d6cb4718285551d8`
- 展開先: `~/claude-queue/artifacts/json-cleanup-sprint-172/kit/`（取得物はリポジトリ外に置いた）

| 出所 | bundle_sha256 |
|---|---|
| kit 側（`kit.json`） | `b9905213de20e89588941704112492d0a0de05f00616438421f1fc9d4f72c25a` |
| サイト側（`/api/competitions/<slug>/kit`、HTTP 200） | `b9905213de20e89588941704112492d0a0de05f00616438421f1fc9d4f72c25a` |
| サイト側（requirements の `escrow.hashes.rules_sha256`） | `b9905213de20e89588941704112492d0a0de05f00616438421f1fc9d4f72c25a` |

**一致**。

### Deliverables（requirements より）

- form/file（submit 時）: `repo_url`・`commit_sha`・`bundle`・`entry_message`・`entry_signature`（必須）、`transcripts`・`title`（任意）
- repo_file: `LICENSE`（必須、OSI）、`main.ts or main.py`（必須、リポジトリ直下）、`.makefun/owner.json`（任意。GitHub owner がアカウントの GitHub login と違う場合だけ必要）
- kit にスターターは無い（kit の中身は RULES.txt・cli・harness・competition.yaml・kit.json のみ）。

## 4. 提出物

### 形式の判断（指示書と kit の差）

指示書の公開ブリーフは「stdin の JSON 配列を読み stdout に書くプログラム」だが、kit の competition.yaml / RULES.txt では次のとおり:

> every entry goes in the same way: a program in a new repository (main.py or main.ts) writes one text to `/output/entry.txt`

judge はその text（1〜1000 文字の UTF-8）を「JSON cleanup を解く JavaScript プログラムのソース」として読み、正しさ→効率→明快さの順で比べる。指示書の「kit と Deliverables を正とする」に従い、次の 2 ファイル構成にした。

- `cleanup.js`（747 bytes）: 解答プログラム本体。stdin → stdout。標準ライブラリのみ。`Map` で 1 パス、初出のみ保持、`a.id - b.id` で数値ソート、`JSON.stringify` でそのまま出力。
- `main.ts`（13 行）: grader が `node /bot/main.ts` で実行するエントリポイント。`cleanup.js` のソースを `$MAKEFUN_OUTPUT_DIR`（未設定なら `/output`）の `entry.txt` へそのまま書く。

トレードオフ: 解答ソースを main.ts に文字列で埋め込む案もあったが、別ファイルにすると解答をそのまま `node cleanup.js` で検証でき、judge に渡る text と検証対象が同一バイトになる。読み込むのは同梱ファイルだけなので「リポジトリ外のコードを実行しない」ルールにも反しない。

### エントリポイントの書き方（thinking_reproduces 対策）

main.ts は新規ファイルで、内容を cat・読み返し・コマンド出力に一度も表示せずに、次の 3 ステップで書いた。

1. Write: 役割を説明するコメント 4 行と import 2 行（`node:fs`・`node:path`）
2. Edit: `cleanup.js` の URL を `import.meta.url` 基準で作り、`readFileSync` で読む 2 行（空行 1 つ含む）
3. Edit: 出力先コメント 1 行、`MAKEFUN_OUTPUT_DIR ?? '/output'` の 1 行、`writeFileSync(join(outputDir, 'entry.txt'), solution)` の 1 行

`cleanup.js` も同様に、表示より先に Write で書いた。書いた後の確認は、ファイル表示ではなく実行結果（下記）で行った。

### 自作ケースの実行記録

`printf '%s' "<入力>" | node cleanup.js` の出力を期待値と文字列比較した。

| ケース | 入力 | 出力 | 判定 |
|---|---|---|---|
| 重複 id（最初優先・データ違い） | `[{"id":3,"a":1},{"id":1,"b":"x"},{"id":3,"a":2,"extra":true},{"id":1,"b":"y"}]` | `[{"id":1,"b":"x"},{"id":3,"a":1}]` | PASS |
| 負の id を含む数値ソート | `[{"id":10},{"id":-2},{"id":2},{"id":-10},{"id":0}]` | `[{"id":-10},{"id":-2},{"id":0},{"id":2},{"id":10}]` | PASS |
| 空配列 | `[]` | `[]` | PASS |
| 安全整数の両端 | `[{"id":9007199254740991},{"id":-9007199254740991},{"id":100}]` | `[{"id":-9007199254740991},{"id":100},{"id":9007199254740991}]` | PASS |
| 全フィールド保持（null・入れ子・非 ASCII） | `[{"id":5,"z":null,"n":{"k":[1,2]},"s":"é"},{"id":5,"z":1}]` | `[{"id":5,"z":null,"n":{"k":[1,2]},"s":"é"}]` | PASS |

- 大きな入力: 30 万件（重複を含み 15 万種の id、負数あり）で 0.14 秒、出力 150,000 件・昇順かつ重複なし、`id -75000` の生存レコードは初出のもの（`i=0`）。
- エントリポイント: `MAKEFUN_OUTPUT_DIR=<空ディレクトリ> node main.ts` → rc=0、`entry.txt` と `cleanup.js` が `cmp` で一致（747 bytes、gate の 1〜1000 文字内）。別の cwd から絶対パスで実行しても同じ。2 回実行して sha256 も同一（決定的）。

## 5. 範囲外の扱い

- bundle 作成・kit check・署名つき submit は**行っていない**（後続の提出チケットの担当。submit は make.fun APIキーの本人更新が前提）。
- git push はしていない（watcher の担当）。

## 構築コミット

- ブランチ: `maint/json-cleanup-sprint-build-172`
- 構築コミット（提出物を含むコミット）: `927d9266a545eb80caabddec43ee44ba0fd90e3a`
- 本レポートの最終化コミットはその子になる（自分の SHA はレポートに書けない）。提出物のファイルは最終化コミットでも変わらないため、後続チケットはブランチ先端を `git ls-remote origin maint/json-cleanup-sprint-build-172` で確かめ、その SHA で bundle と kit check を行う。

### コミットの差分（`abe6d76..927d926` ＋本レポート）

```
 LICENSE                                       | 23 +++  (MIT、1 行目 SPDX-License-Identifier: MIT)
 README.md                                     | 30 +++- (readme_template の 3 バッジ、owner/repo 置換済み)
 cleanup.js                                    | 18 +++
 docs/audits/json-cleanup-sprint-report-172.md |
 main.ts                                       | 13 +++
```

ファイル一覧: `LICENSE`・`README.md`・`cleanup.js`・`docs/audits/json-cleanup-sprint-report-172.md`・`main.ts`

## 矛盾・気づき（後続チケット向け）

- **指示書と kit の形式差**: 指示書は stdin→stdout のプログラムを提出物と書いているが、kit では main.ts が解答ソースを `/output/entry.txt` に書き、judge がその text を読む方式。kit を正とした（上記）。
- **README の referral リンク**: readme_template のフッターにある `?ref={referral_code}` はコードが分からないため外した（「テンプレートのプレースホルダを残さない」規則への対応）。バッジ 3 つは規定どおり。
- **`.makefun/owner.json`**: 未追加。repo owner `shin9898` が make.fun アカウントに紐づく GitHub login なら不要。紐づいていない場合はウォレットアドレスが必要で、本チケットでは分からないため、提出チケットで `repo_owner` チェック前に確認が要る。
- **About**: 171 で設定済み（`repo_about` チェック用）。
- make.fun APIキーは 2026-12-17 に失効済みで本人更新待ち（171 の DEBT）。締切は 2026-12-20 07:35 JST。
