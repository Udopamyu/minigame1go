---
name: verify
description: ミニゲーム1GOのゲームを本物のブラウザで遊んで、変更が動くことを確かめる。games/ の下を変更したとき、コミットやPRの前、「動作確認して」「試して」「スクショ見せて」と言われたときに使う。
---

# ゲームの動作確認

コードを読んだだけ、テストが通っただけでは「確認した」と言わない。実際に遊び、画像を自分の目で見て、壊そうとしてから報告する。

## 手順

1. **対象を決める。** `git status` と `git diff` で、変わったゲームと、変更が画面のどこに出るかを確かめる。文書だけの変更なら、ここで終わり。
2. **作り直す。** 下の表に作り方があるゲームは、`src/` から `index.html` を作り直す。
3. **既存の検証を動かす。** 下の表のコマンド。
4. **変えた場面を遊ぶ。** `play.py` に手順を渡し、変更した場面まで実際に操作して進める。
5. **画像を全部開いて見る。** 「合格」は、エラーやはみ出しがないという意味でしかない。絵の崩れ、読めない表示、おかしな位置は画像でしか分からない。
6. **壊そうとする。** 変更に関係するものを2つ以上選ぶ：連打、操作の途中で再読み込み、横画面（`--view land`）、画面の端、一時停止中の操作、負けた直後の再挑戦、古い保存データ。
7. **報告する。** 下の形で書く。

不合格が出たら、直してから4へ戻る。同じ問題が変更前からあるかは `--ref origin/main` で比べる。

## ゲームごとの作り方と検証

| ゲーム | 作り直し | 既存の検証 | 目安 |
| --- | --- | --- | --- |
| heptris | `(cd games/heptris && node build.mjs)` | `(cd games/heptris && node --test tests/engine.test.mjs)` と `steps/heptris.txt` | 1分 |
| kuso-escape | なし（`index.html` を直接編集） | `steps/kuso-escape.txt` | 1分 |
| otomamo-band | `python scripts/build_otomamo_band.py` | `python scripts/verify_otomamo_band.py` | 10秒 |
| rettou-break | なし | `python scripts/verify_rettou_break.py` | 40秒 |
| robo-salvage | `python scripts/build_robo_salvage.py` | `python scripts/verify_robo_salvage.py` | 1分 |
| scrapwing | `python scripts/build_scrapwing.py` | `python scripts/verify_scrapwing.py` | 4分（時間制限を長めに） |
| tap-spark | なし | `python scripts/pipeline.py --game tap-spark`（FFmpegが必要） | 1分 |
| catapult | 開発終了。本人の依頼がない限り、変更も検証もしない | | |

`steps/` のファイルは `python .claude/skills/verify/play.py heptris --steps .claude/skills/verify/steps/heptris.txt` のように使う。新しいゲームを足したら、この表と `steps/` にも足す。

既存の検証は `games/<ゲーム>/qa/`、`evaluation/`、`runs/`、`videos/` に結果を書く。そのゲームを変えたときだけコミットに含め、それ以外は自分が作った分を元に戻す。

## play.py の使い方

```sh
python .claude/skills/verify/play.py heptris --view phone,land,pc --steps - <<'EOS'
tap [data-act=simple]
wait 1500
drag #board @0.5,0.4 @0.8,0.4 300
key Space
wait 600
shot dropped
expect !document.getElementById('game').hidden
EOS
```

- 手順の一覧はファイルの先頭にある。`phone` と `land` では本物のタッチとして操作する。
- 毎回、保存データが空の状態から始まる。画像と `report.json` は `/tmp/verify/<ゲーム>/` に入り、リポジトリは汚さない。
- **不合格**：JavaScriptエラー、読み込めないファイル、横のはみ出し、押せないボタン、`expect` の失敗。
- **要確認**：ボタンの重なり、画面の外に切れたボタン、操作しても変わらない画面、ほぼ1色の画面、外部への通信。画像を見て判断する。おとまもバンド！と列島ブレイクがフォント（fonts.googleapis.com）を読みに行くのは元からで、問題ではない。
- 保存データの形を変えたら、必ず古い版から引き継ぐ確認をする。`--ref origin/main` を付けて古い版で進め、手順の途中に `update` を入れると、保存を残したまま作業中の版に切り替わる。
- 一部のゲームには検証用の入口がある（`__td`、`__lb`、`__roboQA`、`__b3QA`）。終盤の場面を作るのに使ってよいが、変えた操作そのものは画面のボタンで試す。

Playwrightがない環境では `pip install -r requirements-dev.txt && python -m playwright install chromium` を実行する。最初から入っている環境では入れ直さない（ブラウザの版が合わなくなる）。

## 必ず見ること

- **画面の文字。** `AGENTS.md` の最重要ルール。`play.py` は画像ごとに「画面の文字」を表示する。例外の作品は `AGENTS.md` で確かめ、それ以外で通常のプレイ画面に文字が増えていたら不合格にする。
- **スマホの縦画面。** 指で隠れる位置、小さすぎるボタン、重なり。
- **保存と再開。** 再読み込みして続きから遊べるか。
- **頼まれていない変化。** 変更していない場面の見た目や数値が変わっていないか。

## 報告の形

本人に向けて、専門用語を避けた短い日本語で書く。

```
結果：合格／不合格
遊んだこと：スマホ縦とPCで、〇〇から△△まで
壊そうとしたこと：〇〇 → 問題なし
見つけたこと：〇〇（変更前からある／今回の変更で起きた）
未確認：実機スマホ、音、面白さや難しさ（ほかにあれば）
```

変更した場面の画像を1〜3枚見せる。実機スマホ、音の聞こえ方、面白さはここでは確かめられないので、合格に含めない。公開（`main` への反映）の承認は、この確認とは別に本人からもらう。
