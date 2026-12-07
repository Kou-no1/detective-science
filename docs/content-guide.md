# 教材追加・拡張仕様

- 既存ID `unitId_nodeId_diff` は保存やURLに使うため維持。
- 通常事件は1小単元3難易度。全件に story / clues / hypotheses / correctClues / linkerQuestion / linkerOptions / hint / explanation / logic を定義。
- 証拠IDを一意にし、real と correctClues を一致させる。不要な証拠は虚偽とは限らないため、ラベルで正誤を示さない。
- 結論と根拠の正解は各1件。選択順をシャッフルし、証拠記号と解説の参照は一致させる。
- 学年を追加する場合は data/gradeN.json と packs.json のエントリを追加。学年ボタンは定義から生成。回帰テストの期待件数も更新。
- access は将来の区分用。現行ビルドは premium の実データを拒否。認証・決済を装わない。
- 科学鑑定・長編事件は別の種別と採点方式を設計。通常事件を無理に当てはめない。
- 科学的事実・出典・学年相当性・実験安全性・正解の一意性は人によるレビューが必要。
- 作業後 npm run build / npm run check。公開用ファイルは index.html、manifest.webmanifest、sw.js、icons/。アイコン変更時は manifest のURLも更新してキャッシュ版を変更する。

## 特別捜査・科学鑑定の追加

- data/academy.json に missions と labs を登録。通常事件と独立したIDを使用。
- 特別捜査は各段階で必要証拠の集合と正しい結論を評価し、全段階完了で解決扱い。途中保存は未実装。
- 鑑定は仮想観察結果を収集し、必要な観察の完了と結論を評価。実体験への導線と安全上の注意を説明する。実測値とモデル値を区別。
- 小3・4は各12事件、4単元の入門版。残りの単元や中学への展開は未実装。
- 保存の scidet_progress_v2 は維持。新機能の記録は scidet_academy_v1 とバックアップ。教師用解答は印刷画面で明示的に切り替える。
