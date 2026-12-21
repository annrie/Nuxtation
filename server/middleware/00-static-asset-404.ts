import { defineHandler, getRequestURL, setResponseStatus } from 'nuxt/server'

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

export default defineHandler((event) => {
  if (!process.env.VERCEL)
    return

  // 拡張子は末尾で判定するため、/missing.png?v=1 のようなクエリを含まない pathname を見る
  const path = getRequestURL(event).pathname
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
    event.res.headers.set('content-type', 'text/html')
    return 'Not Found'
  }
})
