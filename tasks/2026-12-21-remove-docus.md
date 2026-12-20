# Docus を外す 設計と計画

2026-12-21 に方針を承認。docustation（PR #53、v4.6.1）で済ませた作業を、同じ進め方で行う。

## 目的

`docus` と `@nuxtjs/i18n` を外し、Nuxt UI + Tailwind CSS で直接組む。Nuxt Content と今の画面は残す。画面のほとんどは自前で、Docus は設定と CSS の入口、`<html lang>` だけを受け持っていた。

## 残すもの、なくなるもの

- 変えない: ページの URL、記事の中身、見た目、検索、`sitemap.xml` の URL、`robots.txt`
- なくなる: `llms.txt`、`llms-full.txt`、`sitemap.md`、`openapi.json`、`raw/`、`/mcp` など、Docus が出していた AI 向けのもの
- 変える: トップの副題の「with Docus」→「with Nuxt UI」

## 書き写す設定

| 設定 | 書かないとどうなるか |
| --- | --- |
| `nitro.prerender.autoSubfolderIndex: false` | `blog/foo.html` が `blog/foo/index.html` になる |
| `nitro.compatibilityDate: { vercel: '2025-07-14' }` | Vercel の関数が経路ごとに分かれる（`__fallback` 1 つ → 13 個）。docustation は静的に書き出すので、関係がなかった |
| `content.build.markdown.highlight.langs` | `diff`、`shell` などのコードに色が付かない |
| `content.build.markdown.remarkPlugins['remark-mdc']` の `autoUnwrap` | 記事の中の部品の本文が、余分な `<p>` で囲まれる |
| CSS の `@source`（`content/`、`app.config.ts`） | 記事の中だけで使うクラスの CSS が作られない |
| CSS の `--ui-container: 90rem` | 画面の横幅の上限が 80rem になる |
| `content.experimental.sqliteConnector`、`mdc.highlight.shikiEngine`、`experimental.asyncContext` | 見本では違いが出なかったが、今と同じ動きにするため書く |

## docustation と違うところ

- Vercel の Node.js の関数でも動く。生成物だけでなく、存在しない URL の返し方と関数の大きさも比べる
- main に入れると Vercel が自動で公開する。マージは PR の後に改めて了承を得る
- `docs` と `landing` のコレクションは自前のコードで使っていない。Docus のためだけにあったので消す
- トップページはすでに自前（`app/pages/index.vue`）

## 手順

- [x] 外す前の生成物（`.vercel/output`）と検査の結果を控える
- [x] 1 段目: Docus を残したまま設定を書き写し、Docus の関数（`useDocusI18n`）を外す
- [x] 2 段目: `extends`、`docus`、`@nuxtjs/i18n`、Docus のためだけの設定と `overrides`（13 個）を消す
- [x] 控えと比べる（HTML、ペイロード、CSS の規則、sitemap、robots、JavaScript）
- [x] 型、lint、単体テスト、E2E、`check:*`
- [x] 新旧をブラウザで操作して比べる（検索、メニュー、明るさの切り替え、コピー、404）
- [x] `/code-review high`
- [ ] PR（日英）、Codex のレビュー、Vercel の確認用 URL での確認

## 結果

| 項目 | 外す前 | 外した後 |
| --- | --- | --- |
| Vercel の関数 | 27MB（1,679 ファイル） | 6.0MB（434 ファイル） |
| `_nuxt` の JavaScript | 1,939KB（255 個） | 1,393KB（112 個） |
| 依存パッケージ（`pnpm audit` の数） | 2,146 | 2,053 |
| HTML のページ | 20 | 20 |

- HTML で変わったのは、トップの副題と設定の書き出しだけ（`/cat` の画像は毎回変わる）。記事 2 本では、Vue のコードの色が細かく分かれる所が変わった（文字は同じ）
- `sitemap.xml` の URL は同じ 20 件。トップの優先度と更新頻度が、`nuxt.config.ts` に書いたとおりの 1.0・weekly になった（Docus の指定で 0.5・monthly に上書きされていた）
- 関数を手元で動かし、31 個の URL を比べた。存在しないページは、外す前と同じ日本語の 404 ページを 404 で返す
- 検索、配色の切り替え、ページの移動、モバイルのメニューは、外す前と同じに動く

- `/code-review high` で、Vercel の関数が経路ごとに分かれる違いが見つかり、`nitro.compatibilityDate` を書き足した。手元の比較は関数を直接呼んでいたので、この違いに気づけなかった。生成物の `config.json` と `functions/` も比べること
- `robots.txt` からは、Docus が足していた重複の `User-agent: *` / `Allow: /` の 1 組が消えた。許可と禁止の内容は同じ

## 比べて見つけた、前からある不具合（同じ PR で直した）

- コードのコピーのボタンが、マウスで押せなかった。行番号のために位置を指定したコードの行（`.line`）が、ボタンの手前に重なっていた。ボタンに `z-1` を付けた
- `/blog` の一覧の画像が、読み込みの少し後に 240px に伸び、題名が切れていた。`BlogCardHorizontal.vue` の CSS が `scoped` でなく、後から読み込まれて他の `.card-image` にも当たっていた。`scoped` にした
