// Vercel では静的ファイルは CDN が配信するため、serverless function に届く
// 画像/アイコンのリクエストは「存在しないファイル」に限られる。ページとして描画せず、
// ここで短い 404 を返す。
//
// 以前は Docus のキャッチオール([...slug])が createError({ statusCode: 404, fatal: true }) を投げ、
// Vercel の function が落ちていた(FUNCTION_INVOCATION_FAILED)。Docus を外した今も、
// 画像 1 枚のために 404 のページ全体を描画しないよう残している。
//
// Vercel 限定にすることで、静的ファイルを function 経由で配信するローカル/他preset
// を壊さない（実在アセットや /_ipx/・/api/ 等の動的ハンドラは除外）。
const ASSET_EXT = /\.(?:png|ico|jpe?g|gif|svg|webp|avif|bmp|webmanifest)$/i

export default defineEventHandler((event) => {
  if (!process.env.VERCEL)
    return

  // event.path はクエリ文字列を含むため、拡張子判定($ 終端)が
  // /missing.png?v=1 のようなキャッシュバスト付き要求を素通りさせてしまう。
  // pathname のみで判定する。
  // split は必ず 1 つ以上の要素を返す(noUncheckedIndexedAccess の型だけ補う)
  const path = event.path.split('?')[0] as string
  if (
    path.startsWith('/_ipx/')
    || path.startsWith('/api/')
    || path.startsWith('/__')
    || path.startsWith('/_nuxt/')
  ) {
    return
  }

  if (ASSET_EXT.test(path)) {
    setResponseStatus(event, 404)
    return 'Not Found'
  }
})
