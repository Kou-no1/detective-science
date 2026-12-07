# 理科捜査局 / Science Detective Academy

Phase 1 — 採点と学習体験の基盤改善（2026-12-07）

小5・6の20単元、45小単元、135事件を維持。静的な `index.html` で利用でき、従来の単体ファイル配布と同じ方式です。

## 起動・検証

- `index.html` をブラウザで開く、または静的ホスティングへ配置。
- Node.js 18以上: `node --test tests/phase1.test.cjs`
- 現行のケースID（unitId_nodeId_diff）を保持。証拠ID・難易度の対応は維持。
- 結論と根拠の選択順は挑戦開始時にシャッフル。証拠の記号は解説との対応のため維持。
- 旧 `scidet_score` / `scidet_solved` は読み込み専用。元の値を書き換えず、新規記録は `scidet_progress_v1` と `scidet_progress_backup_v1` に保存。表示得点は有効な解決IDの数。旧得点のみの情報は捏造しない。保存不能時は通知する。同じオリジンでの利用が前提。
- 学習モードでは不正解直後に答えを表示せず、選び直しと任意の解説閲覧を選べる。

## 教材データの監査

機械的構造検証は全135件。科学的な説明の個別確認は未完了。今回は次を見直した。

- g5_01_n1_1: 雲量区分と降雨予測を区別（気象庁 https://www.jma.go.jp/jma/kishou/know/faq/faq13.html）。
- g5_07_n1_3: 湯気と水蒸気を区別し、密閉容器を加熱しない旨を明記。
- g6_10_n1_1: 問いの対象を液体①〜③に絞り、証拠Dは今回の結論に不要と整理。
- g6_10_n2_3: 塩酸に強いという一般化を撤回し、鉄とステンレスの腐食を扱う資料読解へ変更。参考: https://bssa.org.uk/bssa_articles/9-selection-of-stainless-steels-for-handling-hydrochloric-acid-hcl/ および https://assda.asn.au/publications/technical-faqs/faq-8-general-corrosion-resistance

## 次フェーズ

教材・採点・状態管理・画面をファイル単位に分離する。配布互換性を考慮し単一HTMLビルドも生成する。PWA、画像資産、推理ボード、科学鑑定、教師モードは未実装。教材は全件の科学・指導上のレビューとブラウザ実機確認を行う。
