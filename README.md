# 理科捜査局 / Science Detective Academy

v0.2.0 — Phase 2 基盤分離・PWA（2026-12-07）

小5・6の20単元、45小単元、135事件を維持。公開ファイルはルートの `index.html`。依存パッケージ不要。

## 開発・配布

- Node.js 18以上: `npm run build` で `index.html` と `sw.js` を生成。
- `npm run check` で生成物の一致・自動テストを確認。
- 単体HTMLを直接開いても通常事件は利用可能。PWA・オフライン再訪はHTTPSまたはlocalhostから、`manifest.webmanifest`、`sw.js`、`icons/` も同じ相対配置で配信。
- 初回オンライン接続が必要。キャッシュ準備済み表示を確認。旧サービスワーカーが残る場合は全タブを閉じて再度開く。
- 外部フォント通信を廃止し、日本語システムフォントを使用。
- 事件リンクは `#case=g5_01_n1_1`。個人情報・進捗を含まない。「つづきから」で前回の事件へ。
- 保存は同一オリジン・同一ブラウザ内。旧版記録は変更せずv2へ。有効・未知のIDを保持し、新しい保存バージョンは上書きしない。

## ソース構造

- `data/packs.json`: 学年・パック・公開区分
- `data/grade5.json`, `data/grade6.json`: 教材
- `src/catalog.js`: ID索引・教材検証
- `src/scoring.js`: 採点・順序シャッフル
- `src/progress.js`: 保存・移行・予備・再開
- `src/session.js`: 捜査状態
- `src/routes.js`: 事件URL
- `src/views.js`: 画面テンプレート
- `src/app.js`: 操作
- `src/shell.html`, `src/styles.css`: 構造・デザイン
- `src/pwa.js`, `src/sw.template.js`: PWA
- `scripts/build.cjs`: 単体HTML生成

教材追加は `docs/content-guide.md` を参照。公開HTMLに有料コンテンツを混入させないビルドチェックを追加。課金・認証は未実装。

## Phase 1 教材監査

機械的構造検証は全135件。科学的な説明の個別確認は未完了。今回は次を見直した。

- g5_01_n1_1: 雲量区分と降雨予測を区別（気象庁 https://www.jma.go.jp/jma/kishou/know/faq/faq13.html）。
- g5_07_n1_3: 湯気と水蒸気を区別し、密閉容器を加熱しない旨を明記。
- g6_10_n1_1: 問いの対象を液体①〜③に絞り、証拠Dは今回の結論に不要と整理。
- g6_10_n2_3: 塩酸に強いという一般化を撤回し、鉄とステンレスの腐食を扱う資料読解へ変更。参考: https://bssa.org.uk/bssa_articles/9-selection-of-stainless-steels-for-handling-hydrochloric-acid-hcl/ および https://assda.asn.au/publications/technical-faqs/faq-8-general-corrosion-resistance

## 未完了

ブラウザ・iOS・Android・オフライン実機確認、135件の科学的レビュー、画像刷新、科学鑑定・推理ボード、教師モード。PWAアイコンは暫定図柄。
