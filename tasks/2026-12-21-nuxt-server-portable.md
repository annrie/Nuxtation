# server/ の処理を nuxt/server の書き方にそろえる

2026-12-21 に本人が承認（「直したコードを nuxtation にも入れてください」）。Nitro v3 の試し（実験用コピー `~/LocalSites/nuxtation-nitro-v3`、記事 17 番の草案）で直したコードのうち、今の Nitro v2 でも動く分だけを入れる。

## 目的

- Nuxt 5（Nitro v3）に上げるときに書き直す所を、先に減らしておく
- `//example.com/` のように `/` が 2 つ続く要求に、よそのサイトへの 301 を返していた不具合を直す（本番では Vercel が先に `/example.com/` へ 308 で正規化するので、実害はなかった）

## 変えること

- [x] `server/middleware/` の 3 ファイルを `nuxt/server` の関数（`defineHandler`・`getRequestURL`・`sendRedirect`・`setResponseStatus`）で書き直す。`event.node` を使わない
- [x] `trailingSlashRedirect.ts` を消す。`removeTrailingSlash.ts` と同じ仕事をしていた
- [x] `nuxt.config.ts`: `nitro.storage` を `undefined` の値を持たない形にする。効いていなかった `nitro.esbuild.plugins`（無いファイルを指していた）と、v2 の既定と同じ `nitro.experimental.wasm: false` を消す
- 残すもの: `nitro.esbuild.options.target: 'esnext'`。消すと Nitro v2 の既定の `es2019` になる（/code-review の指摘。今のコードでは生成物は変わらなかったが、変更前と同じにしておく）
- 入れないもの: `nitroLegacy: false`（v2 では何もしない。`server/plugins/` が自動 import の `defineNitroPlugin` を使っているので、v3 に上げるときに一緒に見る）。`nitro` と `lru-cache`（v3 本体）。`pathe`（v3 で sitemap モジュールが要るだけ）
- 依存に書いたもの: `consola`（`log.ts` が読み込んでいるのに書いていなかった。本人が 2026-12-21 に承認。すでに入っている 3.4.2 のままで、新しく入るパッケージは無い）

## 確かめたこと

- [x] lint、型チェック、単体テスト 51 件
- [x] ビルドして、変更前（v4.6.0 の v2）と 38 URL × 3 通り = 114 件の応答を比べた。状態コードとヘッダーの違いは 0 件。本文の違いは、手元の `.env` のサイトの説明文（変更前のビルドは `.env` の無い実験用コピーで作った）と、`/cat` の写真だけ
- [x] `VERCEL=1` のときの画像の 404（`00-static-asset-404.ts`）も、v2 で 404 と `content-type: text/html` を返す
- [x] `/code-review medium`: 4 件。esbuild の target は直した。`nitroLegacy` のコメントの誤りは、設定ごと外した。「`%20` が `%2520` になる」と「壊れた Host で 500」は、v2 の生成物で試して再現しなかった（`/blog/tags/web%20development/` は正しく 301。日本語のタグは、変更前は 500、変更後は正しく 301。Host が `a b` や空でも新旧とも 200）
- [ ] PR と Codex レビュー
- [ ] マージ後、Vercel の本番で `/no-such.png`、`/blog/`、`//example.com/` を確かめる
