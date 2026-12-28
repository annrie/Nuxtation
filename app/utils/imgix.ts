import { encodeBase64WithPercent } from '~/composables/useBase64'
import { ImgixBaseUrl, SiteOgImagePath } from '~/logic/constants'

/**
 * imgix の画像の指定（記事の frontmatter の img など）を、パスとパラメータに分ける。
 * img は `blog/004.webp?mark-pad=0&mark64=…` のように、文字入れのパラメータを含むことがある。
 * そのまま後ろに `?…` を足すと `?` が 2 つ並び、2 つ目の直後のパラメータが前の値に飲み込まれる
 * （`mark-align=center,middle?auto=…` となって auto が消える）
 * @param src - 画像の指定（パス、またはパスとパラメータ）
 * @returns パスと、パラメータのオブジェクト（無ければ空）
 */
export function splitImgixSource(src: string): { path: string, params: Record<string, string> } {
  const index = src.indexOf('?')
  if (index === -1)
    return { path: src, params: {} }
  return {
    path: src.slice(0, index),
    params: Object.fromEntries(new URLSearchParams(src.slice(index + 1))),
  }
}

/**
 * imgix の URL を組み立てる。画像の指定に含まれるパラメータと extra を 1 つの `?` にまとめる（同じキーは extra が勝つ）
 * @param src - 画像の指定（パス、またはパスとパラメータ）
 * @param extra - 足すパラメータ
 * @returns imgix の URL
 */
export function buildImgixUrl(src: string, extra: Record<string, string | number> = {}): string {
  const { path, params } = splitImgixSource(src)
  const query = new URLSearchParams({
    ...params,
    ...Object.fromEntries(Object.entries(extra).map(([key, value]) => [key, String(value)])),
  }).toString()
  return `${ImgixBaseUrl}${path}${query ? `?${query}` : ''}`
}

/**
 * 専用の画像が無いページの og:image を組み立てる。夜空の背景に、題を白い文字で載せる。
 * 背景の月は、文字（上下の中央）より上に来るように切り抜いてある。文字を大きくしたり 2 行にしたりするときは重なりを確かめる
 * @param title - 画像に載せる題
 * @param txtSize - 文字の大きさ（px）。サイト名だけを載せるときは 96 にする
 * @returns imgix の URL
 */
export function buildSiteOgImageUrl(title: string, txtSize = 62): string {
  return buildImgixUrl(SiteOgImagePath, {
    'txt64': encodeBase64WithPercent(title),
    'txt-size': txtSize,
    'txt-color': 'white',
    'txt-shad': 4,
    'txt-align': 'middle,center',
    'txt-font': 'Hiragino Sans W6',
    'auto': 'format,compress',
  })
}
