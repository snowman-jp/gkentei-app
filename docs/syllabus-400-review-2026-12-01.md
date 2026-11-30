# G検定400問版 — 品質検証（2026-12-01）
## 教材の変更
- 既存ID1〜300の問題文、選択肢、正解、解説、保存キーを維持。101〜300に主題分類を追加。公式ウェブページの見出し順の独自番号と見出し名を400問すべてに表示する。
- 新規ID301〜400: 法律・倫理40、機械学習・深層学習20、自然言語・生成AI・音声15、数理統計15、社会実装10。全て独自問題。
- 追加100問の形式: 比較26、誤り・不適切22、事例28、組合せ5、表読解4、計算15。表読解4問にHTMLの表を追加。否定形式の正解・解説見出しを改善。
- 新規100問の直感的な説明を個別に作成し、問題・正解・誤答理由・解説を二次点検。Q318のメンバーシップ推論、Q326の電力量、Q337の時系列、Q357の平均計算、Q361のデータ拡張、Q363のZero-shot、Q379・383などの説明を精密化。
- 既存カテゴリは維持。カテゴリと公式シラバス主題の分類は必ずしも一致しない。55/55は分類の存在であり全キーワード網羅ではない。
## 参照資料と確認範囲
- JDLA公式掲載ページ（技術37・法律倫理18の見出しを再確認） https://www.jdla.org/certificate/general/
- JDLA公開過去問20問（テーマ・形式を参考に独自作問） https://www.jdla.org/certificate/general/issues/
- 第1.4版ダウンロードページは2026-05-13最終更新と表示。PDFダウンロード先が同じHTMLに戻るため、PDF本体のキーワード一覧は取得できなかった。ウェブ掲載見出しの照合まで。
- 新規法律倫理40問は公的機関の解説、検索索引およびガイドラインを参照して内容を再点検し、解説内に参照先・日付・確認範囲を表示。根拠の詳細は各問題のsourcesを参照。
  - 特許庁 AI関連技術に関する特許審査の事例 https://www.jpo.go.jp/system/laws/rule/guideline/patent/ai_jirei.html
  - 公取委 独占禁止法Q&A https://www.jftc.go.jp/dk/dk_qa.html
  - 経産省 AI事業者ガイドライン第1.2版 https://www.meti.go.jp/shingikai/mono_info_service/ai_shakai_jisso/20260331_report.html
  - 内閣府 AI法 https://www8.cao.go.jp/cstp/ai/ai_act/ai_act.html
  - EUR-Lex AI Act https://eur-lex.europa.eu/eli/reg/2024/1689
  - 個人情報保護委員会 通則編 https://www.ppc.go.jp/personalinfo/legal/guidelines_tsusoku/
  - 経産省 AIの利用・開発に関する契約チェックリスト https://www.meti.go.jp/press/2024/02/20250218003/20250218003.html
  - 経産省 営業秘密 https://www.meti.go.jp/policy/economy/chizai/chiteki/trade-secret.html
  - 文化庁 AIと著作権 https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html
- 一部ページの直接取得は403等で失敗し、索引・公的説明を参照した。全施行版法令の全文照合や独立した人間専門家によるレビューは未実施。個別の法的判断や本試験の難易度・合格を保証しない。
## データ保護
- 本番DBのanswer_eventsの列・制約・RLSをメタデータのみSELECTで確認。question_idはtextで長さ1〜100、3桁IDの400を格納可能。主キーはevent_id、RLS有効、許可された本人のINSERT/SELECTポリシーを確認。データ行・認証設定には触れていない。
- cloud-syncのsemanticKey上限を100から400に修正。既存ログイン、完了セット、API、保存キー、DBは変更しない。
- 実コードを使った模擬クラウド同期テスト（2端末・旧ID・新ID・重複防止・セット・失敗時の保持）を追加。通信はテスト内で模擬し実データに触れない。
- 旧版ステージングDBはINACTIVE。新規プロジェクトや費用の発生を避け、実ユーザーの認証情報を用いた実DBの端末間同期は実施していない。
## テストと公開判断
- GitHub Actionsで既存テストに加えて、新規100問採点・表・否定解説・既存履歴の再読込・模擬同期・Chromiumでのモバイル幅ブラウザ検証を実行する。
- 最終コミットのCI結果はPRのChecksを確認すること。iPhone Safari実機および本番の実アカウントによる同期は未検証。
- 公開は最終チェック結果と残る確認事項を明示したうえで判断。既存データ、DB、公開URLは保護する。
