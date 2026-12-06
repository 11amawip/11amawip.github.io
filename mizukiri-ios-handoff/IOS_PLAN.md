# iOS での作り方（提案）

## おすすめの構成

**Swift ＋ SwiftUI（画面）＋ Core Graphics（ゲームの描画）** をおすすめします。

- モックはすべて Canvas 2D の命令（線、楕円、グラデーション、文字）で描いていて、**Core Graphics の `CGContext` とほぼ1対1で対応**します。描画関数を上から順に写すだけで見た目を再現できます。
- ゲーム部分は `UIView` を継承したものにします。`CADisplayLink` でフレームを回し、`draw(_:)` か `CALayer` に描きます。SwiftUI からは `UIViewRepresentable` で載せます。
- モード選択、結果、HUD は SwiftUI で作り直します。HUD はゲームの描画に含めてもかまいません。
- SpriteKit も使えますが、遠近法の投影を自前で計算しているのでシーングラフを使う利点が少なく、写すときのずれも増えるため、おすすめしません。

### 別案：WKWebView でモックを包む

`reference/mizukiri-mock.html` を WKWebView に読ませれば、**挙動は100%同じ**アプリが半日でできます。ただし次の弱点があります。

- タップの遅延
- 音の制限（無音スイッチ、最初の操作までは鳴らない）
- 触覚フィードバックが使えない（JS から呼べない）
- App Store の審査（ウェブを包んだだけのアプリは 4.2 で落ちやすい）

「先に実機で触れるものがほしい」ときの試作には向いています。

## 移植で気をつけること

1. **ゲームの時間**：`dt` は `CADisplayLink` の `targetTimestamp - timestamp` か、前のフレームとの差から取り、最大 0.05 に切り詰めます。ProMotion（120Hz）でも同じ動きになるよう、物理は 240Hz の固定サブステップのまま写します。
2. **タップの時刻**：`UITouch.timestamp`（起動からの秒）と、直前フレームの `CADisplayLink.timestamp` の差を `lag` として使います（SPEC 3.2）。タップの処理は `touchesBegan` で**すぐ**行い、次のフレームまで待たないでください。
3. **マルチタッチ**：構え中の長押しは最初の1本だけを見ます。飛行中は、どの指でも押した瞬間をタップとして扱います。
4. **音**：`AVAudioEngine` ＋ `AVAudioSourceNode` で、正弦波・三角波・矩形波・ノコギリ波とノイズを合成します。WebAudio の `exponentialRampToValueAtTime` と同じ減衰にしてください。
   - 遅延を減らすため、`AVAudioSession` を `.ambient`（ほかのアプリの音楽を止めない）にし、バッファを短くします（`setPreferredIOBufferDuration(0.005)`）。
   - 同時にたくさん鳴るので、ボイスを使い回す方式にします。
5. **振動**：`UIImpactFeedbackGenerator` を使います（PERFECT は `.light`、ドパガキ開始とゴールは `.heavy`、ぶつかったら `.medium`）。`prepare()` で前もって準備しておきます。
6. **乱数**：モックは `Math.random()` です。テストのために、シードを指定できる乱数にしておくと便利です。
7. **`hash()` 関数**：背景の白い筋や葦の位置に使っています。`sin` を使った式をそのまま写せば、配置も同じになります（Float でなく Double で計算してください）。
8. **フレームレートに依存している処理**：紙吹雪の横の減速 `vx *= 0.98` だけが毎フレームの処理です。`pow(0.98, dt*60)` にしてください。
9. **セーフエリア**：HUD の上端は `max(10, セーフエリアの上)`、ボタンは `max(12, セーフエリアの下)` にします。
10. **保存**：`UserDefaults` を使い、キーと JSON の形はモックと同じにします（SPEC 8）。
11. **「視差効果を減らす」**：`UIAccessibility.isReduceMotionEnabled` を見て、フラッシュ、ズーム、放射線、雨と星の動きを止めます。
12. **画面の向き**：縦固定で始めて、横向きは依頼者に確認してください（DECISIONS.md）。
13. **文字**：`UIFont(name: "HiraMaruProN-W4")` を太字にするか、システムの丸ゴシックを使います。ポップ文字はモックでは `system-ui` の 900 ウェイトなので、`.systemFont(ofSize:, weight: .black)` で合わせます。

## 作業の順番（おすすめ）

1. 中身の部分（UI なし）：状態、`update(dt)`、`onTap`、`onImpact`、`finalize`、パターン、おじゃま、葉っぱ、ドパガキ、ゴール。**単体テストで `ACCEPTANCE.md` の数値に合わせます**。
2. 投影と背景、石、輪、波紋だけを描いて、触れる状態にします（ここで実機の手触りを依頼者に確認）。
3. 残りの描画：おじゃま、葉っぱ、ゴール、ポップ文字、ドパガキ演出、配色5種、雨。
4. 音と振動。
5. SwiftUI の画面（モード選択、結果、HUD）と保存。
6. モックと並べて見比べます（`screenshots/` と動画）。

## 中身のコードの形（例）

```swift
struct Tuning: Decodable { let G: Double; let PERFECT: Double; /* … params.json の tuning */ }
struct Pattern: Decodable { let name: String; let seq: [Double] }
struct ModeConfig: Decodable { let id: String; let no: Int?; let name: String; let goal: Double?; let pats: [String]
  let patChance: Double; let gap: Int?; let hazard: Double; let critters: [String]; let pad: Bool; let pal: String
  let noDopa: Bool?; let noMiss: Bool?; let timeAttack: Bool?; let t2: Double?; let t3: Double? }

final class Game {
  enum Mode { case title, aim, fly, slide, sink, goal, result }
  // モックの let 変数をそのまま持たせる（st, hopVy, awaiting, chain, hazard, pad, gauge, dopa…）
  func update(dt: Double) { … }
  func tap(lag: Double) { … }          // onTap
  // 描画側は Game の状態を読むだけにする
}
```

`params.json` をアプリに同梱して、そのまま読み込むと、調整値を変えるときに楽です。
