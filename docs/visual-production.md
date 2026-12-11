# ビジュアル制作方針

専用素材はGPT Imagesで制作する。SVGや絵文字の代用で事件現場を描いたことにしない。

- ホーム：16:9、未来的な科学捜査局の司令室、紺・金・落ち着いたシアン、児童向け、人物なし、文字なし。左側に暗めの余白。1600px級WebPを目安。
- 特別事件4件：横長4:3、資料室・観察池・架空の川・地層。科学的に誤解を生む要素を避ける。画像は装飾／事例のイメージとして明示する。
- 鑑定器具：4:3、質量・ふりこ・発芽・リトマス・てこ。測定値と文字はHTMLで表示し、生成画像に数値の正確さを依存しない。
- 販売用は別原版として高解像度を保存。無料Web素材の解像度と混同しない。人物・実在施設・出典付き資料の権利確認。

現状はCSSによる画面デザインのみ。画像ファイルが用意でき次第、alt・サイズ・キャッシュ更新・画像なしフォールバックを追加する。

## v0.6 図鑑アート制作対象

- data/collection.json の53カードIDを画像素材の管理キーとする。科学知識40枚、鑑定器具8枚、特別捜査記録5枚。
- まず鑑定器具8点と特別捜査5点を優先。横長4:3、統一された紺・ゴールド・シアンの照明、正確な科学器具の形と配置、文字なし、実物の観察に誤解を与えない描写。
- 図鑑の科学的な説明や操作の必須情報はHTMLで提供し、イラストだけに依存しない。GPT Images原版・Web向け最適化版・将来の販売用原版を区別して管理。
- 現在は画像生成・ファイル登録未実施。収集カード画面は画像なしで動作する。

## v0.9 素材登録済み

- assets/field/mission-liquid.webp：GPT Images専用背景、1536×1024、166948 bytes、生成ID ed2a502a-a82e-47a7-9c48-7340e09d06fb。Git blob 910c61fbee3433784570fbb4d1a33ba697d5ce4f。画像は架空の現場イメージ。
- src/field-art.js の各段階の座標は観察記録と対応。番号や正解を画像に焼き付けずHTMLボタンで提供。画像の表示に失敗しても調査カードを使える。追加素材は実物ファイル・寸法・座標・altを確認した上で登録する。

## v0.10 画像登録

4場面を含むGPT Images原版（1536×1024、生成ID 89228df3-771b-4c5d-a0ee-6e41910e2142）から各768×512に分割。実測資料ではなく架空の背景。各画像のSHA-256はテストにも記載。

- assets/field/mission-pond.webp: 155156 bytes / SHA-256 cff3ec3d7117c85e555d4b78604d9b539131241b8f14fe2df195e4ba3d4c3775 / Git blob 62de68126c6b2ee41b0e74a8429f77c80443de0b
- assets/field/mission-river.webp: 139064 bytes / SHA-256 d274b230e85cdc5fb9bcaf142e9e8f2f126251cd3edcd1d699d6c416d4c5a834 / Git blob 9ac4165e407c3a31dbf7aeef088e028908fbdf42
- assets/field/mission-fossil.webp: 159526 bytes / SHA-256 b6de6603d9a4e02175c2c1cf22effc663926c6486ca819753206da32e12731d3 / Git blob 17798707ec9dfdf275978e60aab9562db5cea4ba
- assets/field/mission-moon.webp: 136438 bytes / SHA-256 387b37009fed42b4d83f6a709b36c7c29829e78fb807308bd7b6fe0a434b490a / Git blob c9a0bc144062b82b246f700690cc7c71cab376fe

現場・図鑑の共通参照は src/field-art.js に集約。画像探索は全5現場。通常知識カードと鑑定器具カードの専用画像は今後制作。

## v0.12 鑑定器具画像 第1弾

生成ID: 5779f675-e290-48df-bdae-09aaf6dc2e81。2×2の原版から各768×512のWebPを作成した。実物写真ではなくGPT Imagesによる器具イメージ。画像を採点根拠にしない。

- assets/collection/tool-lab-mass.webp：56926 bytes、SHA-256 2387b755006b0865f457394c2412bf3cf2ba8f1c03b375e96745dc64735b7554、Git blob 59a0fbcfe8c5e44de857014c9d75bdff20dda228
- assets/collection/tool-lab-pendulum.webp：35962 bytes、SHA-256 52b5f29af75ad880663315d51086eeb28212ddf014a6ca2318b04afe6ed78fd8、Git blob 1e4502e389e2464c8e64084fa713c4de4d89e5ca
- assets/collection/tool-lab-germination.webp：61444 bytes、SHA-256 0808ec69d85b73600ba4563d62dd8a8cac481e413c4389517e697ffb9614e7d4、Git blob 59b7a89f45aa53e2e14ba90c6489e4c693450f5a
- assets/collection/tool-lab-litmus.webp：54300 bytes、SHA-256 0b3301dcb09f688158b79e348ffcd8e6f8fa50c31610dbca6d7c54beae3334c0、Git blob 5c99fae652835ebca44cfaa51d53436d02a79574

src/collection-art.js に画像登録情報と関連知識への参照を分離して定義。専用画像と参考画像を区別する。未制作のカードに別の画像を代用品として付けない。

## 新規6現場の素材パック（v0.22.0開発版へ登録済み）

GPT Images生成ID 6faacc02-7233-4e86-bd8e-545022dc3932。6場面原版1774×887から個別WebP（727〜730×291〜292）を切り出した。素材は field-magnet、field-seed、field-air-water、field-lens、field-current、field-buoyancy。専用の高解像度個別原版は別途制作する。

素材パックを展開し、開発ブランチ上のリポジトリで `node scripts/install-field-art.cjs <展開先> --check` を実行してから、同じコマンドの --check を外して登録する。寸法・ハッシュ・素材ID・18段階の調査点・オフラインキャッシュを検証し、ビルド出力を更新する。既存の事件定義と保存キーは変更しない。利用者のZIPアップロード後、個別のWebPを開発ブランチへ登録し、全11現場の画像探索を有効にした。実画面・端末の確認は未実施。

### GitHubのWeb画面から素材を登録する場合

1. 開発ブランチ `feat/v017-learning-achievements` の `assets/field/` へ6枚のWebPをアップロードして、同じブランチへコミットする。mainにはアップロードしない。
2. リポジトリ直下の `field-art-manifest.json` が今回の実画像の正本台帳。登録前に6つのGit blob SHAとサイズを台帳と照合する。
3. ローカルで登録する場合はリポジトリ直下から `node scripts/install-field-art.cjs . --check`、続けて `node scripts/install-field-art.cjs .`、`npm run check` を実行。Webで画像だけアップロードした場合は別途同等の登録処理を行う。画像を確認するまでは空の追加素材・キャッシュ設定を維持する。

今回の事前検証：実画像6点の寸法、SHA-256、Git blob SHAは配布パックと一致。素材台帳を使用した仮登録において11現場の表示定義・新規54ポイント・キャッシュ参照を検証。その後、実ファイルをGitHubに登録し、全6点のGit blob SHA・SHA-256を照合した。実画面と学習データの動作確認は別途必要。

## v0.22.0 登録結果

全6点をZIPから展開し、個別画像と参照・キャッシュを一括コミットする。ZIP原本は開発ブランチに残す。画像内の54ポイントは配置した番号ボタンであり、実測値は観察記録が正本。画像表示・ホットスポットの見え方は実ブラウザで未確認。本番mainには統合しない。

## v0.22.1 素材検査

リポジトリ直下で `npm run check:art` を実行すると、登録済み現場画像と図鑑の器具画像を全件検査する。ファイルの欠落・誤配置・Git blob SHA・寸法・登録済みSHA-256・サイズ・代替テキスト・版付きキャッシュURL・台帳不一致をエラーにする。新規素材登録後は `npm run build && npm run check` を実行する。展開先がリポジトリ外でもインストーラーが正本台帳を同期する。ZIPは配布元として保持し、WebPのみを実行時に参照する。チェックは画像の科学的妥当性や実ブラウザの見え方を保証しない。
