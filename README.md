# gkentei-app

G検定対策の学習用Webアプリです。依存パッケージ不要の静的な `index.html` に450問を収録しています。復習コーチの `coach.js` を同じ場所に置いて使います。JDLA公式問題ではなく、本試験と同じ難易度・得点を保証するものではありません。

## 学習機能

- ランダム5問、未回答・誤答を優先する5問、誤答の復習
- パーソナル復習コーチ：履歴に基づく今日のおすすめ5問と選定理由
- 履歴の破損時保護、端末内JSONバックアップ
- 出題時の選択肢シャッフルと即時採点
- 450問すべての6部構成解説（直感的な説明、結論、基礎知識、具体例、他の3選択肢の理由、重要ポイント）
- モバイルでも読み進めやすい折りたたみ式の解説
- ブラウザ内への履歴保存、分野別成績

保存キー・問題ID・履歴形式は維持しています。明示的な同意・ログイン・管理者許可に基づくクラウド同期に対応しています。既存保存キーとID1〜400を維持します。

## ローカル起動

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## 確認

```sh
node tests/question-bank.test.cjs
node tests/quiz.test.cjs
node --test tests/cloud-roundtrip-400.test.cjs
TZ=Asia/Tokyo node tests/coach.test.cjs
node tests/browser-400.cjs
```

ブラウザテストはPlaywrightとChromiumが必要です。GitHub Actionsで実行します。ローカルのChromiumは `CHROMIUM_PATH` で指定できます。

[実装・テスト結果・未確認事項](docs/all-lessons-quality.md)を参照してください。法律6問は2026年11月6日時点の施行法令本文と照合しました。[法令照合記録](docs/legal-review-2026-11-06.md)を参照してください。復習コーチの仕組み・保存互換性・検証範囲は[設計資料](docs/review-coach.md)を参照してください。

450問版の変更・検証範囲は[品質検証記録](docs/syllabus-400-review-2026-12-01.md)を参照してください。

## アクセス解析

S. Works Kyoto の公開アプリでは、Vercel の Hobby プランで Web Analytics を有効にし、公開画面に公式の計測スクリプトを一度だけ読み込みます。集計はプロジェクトの「Analytics → Production」で確認します。

- 正式版のトップページのページ閲覧だけを集計します。URL のクエリとフラグメントを送信前に削除し、管理画面や登録画面には計測コードを配置しません。
- 学習履歴・回答内容・アカウント識別子などを計測コードに渡しません。カスタムイベントは使用しません。
- 公開時は既存 URL での画面表示、計測スクリプトの応答、Analytics への反映を確認します。
- 料金・保存期間は [Vercel の最新の公式案内](https://vercel.com/docs/analytics/limits-and-pricing) を参照してください。

## ブランド共通アクセスカウンター（2026-12-05、公開前）
- 最下部の ✦ page views はトップページの読み込み回数。本人を含め、解析除外設定用URLは対象外。Vercel Analytics は既存設定を維持。
- アプリ別かつ preview/production 別に既存 Supabase の swk_brand.app_access_counter と swk-app-counter Edge Function で集計。過去PV初期値は 40（Vercel Analytics確認値）。公開直前に再照合し二重加算を防止。公開 anon key のみ使用。学習・対戦・報告等のデータや識別情報は送らない。
- 現行本番コミットから独立した作業ブランチで変更。プレビュー配信 HTTP 200 とカウンター/既存解析コードを確認。実ブラウザの加算表示は未検証。本番公開とmain統合は承認後のみ。既存開発ブランチを上書きしない。

### 本番公開記録（2026-12-05）
ユーザー承認済み。本番デプロイ dpl_Ezb5yjoG6VDbyMN2ekS38tQyRB29、公開ソース 4d7038588b5dce60aff499409ac0c51ba82ca964、初期値 40 PV。従来の本番URLでHTTP 200・共通カウンターと既存Analyticsコードの配信を確認。実機表示は未検証。mainとは差分があるため強制上書きせず、次の改修ではこの本番コミットのカウンターを引き継ぐ。
