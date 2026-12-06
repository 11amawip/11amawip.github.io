# みずきり iPhoneアプリ化 引き継ぎパッケージ

ブラウザ版モック「みずきり」（水切りタイミングゲーム）を、**そっくりそのまま** iPhone ネイティブアプリにするための引き継ぎ資料です。

- モック（動く実物）: `reference/mizukiri-mock.html`（ブラウザで開けばそのまま遊べます）
- 公開中のモック: https://11amawip.github.io/play/mizukiri/

## 迷ったときの優先順位

1. **`reference/mizukiri-mock.html` の挙動が正**。仕様書とモックが食い違ったら、モックに合わせてください（仕様書側を直してください）。
2. `SPEC.md`：モックの挙動を文章と数式で書き起こしたもの。
3. `params.json`：調整値・リズム・モード・配色をまとめたもの。アプリではこれをそのまま読み込む想定です。
4. `DECISIONS.md`：「なぜこうなっているか」。依頼者と決めたことなので、**勝手に変えない**でください。

## フォルダ構成

| パス | 中身 |
|---|---|
| `README.md` | このファイル |
| `SPEC.md` | ゲーム仕様の全部（物理・判定・リズム・モード・描画・音・UI） |
| `params.json` | 数値パラメータ、リズムパターン、モード一覧、配色 |
| `DECISIONS.md` | 依頼者と決めた仕様と、その経緯 |
| `IOS_PLAN.md` | iOS での作り方の提案（構成、移植の注意点、作業順） |
| `ACCEPTANCE.md` | 「再現できた」と言える条件と、モックで実測した数値 |
| `CLAUDE.md` | 作業をする AI エージェント向けの短い指示 |
| `reference/mizukiri-mock.html` | モック本体（1ファイル、外部依存なし） |
| `reference/gameplay-endless.mp4` | エンドレスを PERFECT だけで遊んだ約20秒の録画（ヘッドレス録画なのでカクつきあり、動きの参考用） |
| `screenshots/` | 各画面のスクリーンショット（iPhone 14 サイズ） |

## スクリーンショット一覧

| ファイル | 場面 |
|---|---|
| 01-menu | モード選択（タイトル） |
| 02-rules | 「あそびかた」を開いたところ |
| 03-aim / 04-charging | 投げる前 / パワーゲージ長押し中 |
| 05-fly-ring | 飛行中。金色の輪が次の着水点 |
| 06-pattern-preview | リズム「タタン」予告。紫の輪が先まで並ぶ |
| 07-hazard | カエル出現。赤い輪＋「!」マーク |
| 08-dopa | ドパガキモード中 |
| 09-late-judgement | 「おそい」判定と「減速 −18%」 |
| 10-result-endless | エンドレスの結果 |
| 11-goal-gate / 12-goal | ゴールゲート接近 / ゴール演出 |
| 13-result-clear / 17-result-fail | ステージクリア / 失敗（ノーミス） |
| 14-sunset / 15-night / 16-storm | 背景の種類（夕焼け・夜・嵐） |

## モックの動かし方

`reference/mizukiri-mock.html` を Safari か Chrome で開くだけです。iPhone 実機で触りたいときは上の公開URLを開いてください。
