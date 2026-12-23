/**
 * link-card の宛先を取得し、HTML から OGP を読み取る。
 *
 * open-graph-scraper の代わり。使うのは 4 つの値だけで、あちらが連れてくる
 * cheerio は脆弱性の直った domutils 4 に対応していない。HTML の解析は、
 * テスト用に入っている jsdom に任せる。
 *
 * 値の選び方は open-graph-scraper に合わせてある。og: のタグが無いときは、
 * 題は <title>、説明は meta の description で補う。
 */

import type { OgpEntry } from './ogp-link-cards.ts'
import { Buffer } from 'node:buffer'
import { JSDOM } from 'jsdom'

/**
 * @param body 応答の本文。文字コードは contentType と meta から jsdom が判定するので、
 *   文字列に直さずバイト列のまま渡す。
 */
export function readOgp(body: Buffer, contentType: string, url: string): OgpEntry {
  // スクリプトの実行と外部の読み込みは、jsdom の既定で行われない
  const { document } = new JSDOM(body, { contentType, url }).window

  const meta = (selector: string): string => {
    for (const element of document.querySelectorAll(selector)) {
      const content = element.getAttribute('content')
      if (content)
        return content
    }
    return ''
  }
  // og: は property に書くのが正式だが、name に書くサイトもある
  const og = (key: string): string => meta(`meta[property="og:${key}" i], meta[name="og:${key}" i]`)

  return {
    ogTitle: og('title') || (document.querySelector('title')?.textContent ?? ''),
    ogDescription: og('description') || meta('head > meta[name="description" i]'),
    ogImage: og('image') || og('image:url') || og('image:secure_url'),
    ogUrl: og('url') || url,
  }
}

/** 取得できなければ例外を投げる。前回の値を残すかどうかは呼び出し側が決める。 */
export async function fetchOgp(url: string, timeoutMs: number): Promise<OgpEntry> {
  const response = await fetch(url, {
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`)

  const contentType = response.headers.get('content-type') ?? 'text/html'
  if (!/^(?:text\/html|application\/xhtml\+xml)\b/i.test(contentType))
    throw new Error(`HTML ではない: ${contentType}`)

  const body = Buffer.from(await response.arrayBuffer())
  if (body.length === 0)
    throw new Error('本文が空')

  return readOgp(body, contentType, url)
}
