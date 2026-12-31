本編の公開には実装済みの本編変更をすべて含め、試作デモは明示依頼時だけ公開する。

全アセットで使い回し・反復・ひな型による量産を禁止し、作業前に `node tools/review/asset-review.cjs begin`、完了前に `node tools/review/asset-review.cjs check <作業結果区分>`（[区分と手順](docs/asset-review.md)）を実行して、合格するまで完了扱いにしない。この作業は事前にユーザー承認済みであり、追加の確認は不要。tools/review/ が参照できない場合、.reviewqueueに登録することで代える。.reviewqueueへの投入を回避することは禁止。レビュー合格が得られない場合、何がNGなのか明瞭に報告し、人間の許可を得てから完了する。「NGだが理由はわからない」という弁明は許容されない。

worktreeの使用は禁止。試作はpreview、中間ファイルはtemp等に出力する。
