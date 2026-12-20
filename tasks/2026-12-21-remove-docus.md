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

- [ ] 外す前の生成物（`.vercel/output`）と検査の結果を控える
- [ ] 1 段目: Docus を残したまま設定を書き写し、Docus の関数（`useDocusI18n`）を外す
- [ ] 2 段目: `extends`、`docus`、`@nuxtjs/i18n`、Docus のためだけの設定と `overrides` を消す
- [ ] 控えと比べる（HTML、ペイロード、CSS の規則、sitemap、robots、JavaScript）
- [ ] 型、lint、単体テスト、E2E、`check:*`
- [ ] 新旧をブラウザで操作して比べる（検索、メニュー、明るさの切り替え、コピー、404）
- [ ] `/code-review high`
- [ ] PR（日英）、Codex のレビュー、Vercel の確認用 URL での確認
