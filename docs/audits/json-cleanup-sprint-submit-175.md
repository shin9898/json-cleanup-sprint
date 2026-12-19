# 175 JSON Cleanup Sprint 署名つき提出レポート — キー更新待ち

## 結論

make.fun API キーは失効したままだった（期限 2026-12-17T06:03:46.818Z）。キー有効性ゲートで止まったので、submit は実行していない（**submit 0 回、submission id なし**）。状態は「**キー更新待ち**」。再試行・register・対話的 login はしていない。

- slug: `u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88`
- 判定時刻: 2026-12-19 12:10:46 JST（2026-12-19T03:10:46Z）。締切 2026-12-20 07:35 JST より前

## 1. 資格情報の存在確認（値は読んでいない）

`ls -la ~/claude-queue/.makefun/` で存在・mode・サイズ・更新時刻だけを見た。

| ファイル | mode | bytes | 更新 |
|---|---|---|---|
| `~/claude-queue/.makefun/credentials` | 600 | 458 | Nov 29 21:31 |
| `~/claude-queue/.makefun/keypair.json` | 600 | 225 | Dec 4 15:53 |

credentials の更新日時は 2026-11-29 のままで、キーは更新されていない。

## 2. キー有効性ゲート

- 判定方法: kit CLI の読み取り専用コマンド `status --competition <slug>`（自分の提出一覧の取得。署名・書き込みはしない）。169 と同じく `HOME=/Users/apple/claude-queue` を付けて `~/claude-queue/.makefun/credentials` を CLI に読ませた
- CLI: `~/claude-queue/artifacts/json-cleanup-sprint-172/kit/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88-kit/cli/makefun.mjs`（172 で取得した kit）
- 結果: **失効**（rc=2）
- エラー原文:

> makefun status: the API key stored for https://make.fun (wallet 6RtmsjKh9DBk7KTeT21gc5xiVPXetKQwBZCAoEYoNnzc) expired at 2026-12-17T06:03:46.818Z: run register --keypair <file> again, or login if it came from a person's account
> (makefun status --help for usage)

169（2026-12-18 21:51 JST）と同じ期限・同じ文面。エラー文は register か login を促しているが、どちらも範囲外なので実行していない。

## 3. 提出対象（記録のみ）

ゲートで止まったが、キー更新後の提出チケットが使えるように、読み取りだけで確認した。

- ブランチ: `maint/json-cleanup-sprint-build-172`
- origin の先端 SHA: `79708ae0dab60dd07562c0f427474d02ccabb744`（`git ls-remote origin refs/heads/maint/json-cleanup-sprint-build-172` で origin に存在することを確認）
- 先端は 172 のレポート最終化コミット（`79708ae docs: finalize json-cleanup-sprint build report (172)`）で、構築コミット `927d926` の子。指示書の規定どおり、提出時は先端 `79708ae…` で bundle と kit check をやり直す必要がある
- `/usr/local/bin/gh auth status` → `Logged in to github.com account shin9898 (keyring)`、Active account: true

## 4. 実施しなかった段階

ゲートの規定（失効なら submit 0 回で終了）に従い、以下は実施していない。

| 段階 | 状態 |
|---|---|
| requirements 確認・kit 再取得・bundle_sha256 照合 | 未実施 |
| repo_owner（`shin9898` が make.fun アカウントの GitHub login か）の確認 | 未実施（172 の DEBT のまま。`.makefun/owner.json` も未追加） |
| bundle 作成（R11 レシピ）・dry-run | 未実施 |
| kit check（先端コミット） | 未実施 |
| 署名つき submit | **0 回** |

## 5. キー更新後の再開手順

1. koki 本人がキーを更新する（`~/claude-queue/.makefun/credentials` の更新日時が変わる）
2. 統括が提出チケットを再投入する。最初の段で §2 と同じ `status --competition <slug>` を流し、rc=0 を確かめる
3. 締切（2026-12-20 07:35 JST）前であることを確かめる
4. 本指示書の手順 4〜8 を、先端 `79708ae0dab60dd07562c0f427474d02ccabb744` を対象に実行する

## 6. 秘密情報の扱い

credentials と keypair.json は `ls -la` で見ただけで、読み取り・出力・コピーはしていない。エラー原文のウォレットアドレスは公開鍵で、秘密の値ではない。本レポートに API キーや鍵の値は含まない。40 桁の hex はコミット SHA。
