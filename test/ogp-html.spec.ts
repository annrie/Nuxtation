// @vitest-environment node
//
// 本体の pnpm ogp:refresh は、DOM の無い tsx で走る。実行条件をそろえるため node を明示する。

import { Buffer } from 'node:buffer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchOgp, readOgp } from '../scripts/ogp-html.ts'

const URL_ = 'https://example.com/post'
const read = (html: string, type = 'text/html; charset=utf-8') => readOgp(Buffer.from(html), type, URL_)

describe('readOgp', () => {
  it('og: のタグから 4 つの値を読む', () => {
    expect(read(`<head>
      <title>ページの題</title>
      <meta property="og:title" content="題 &amp; 副題">
      <meta property="og:description" content="説明">
      <meta property="og:image" content="https://example.com/a.png?x=1&amp;y=2">
      <meta property="og:image" content="https://example.com/b.png">
      <meta property="og:url" content="https://example.com/canonical">
    </head>`)).toEqual({
      ogTitle: '題 & 副題',
      ogDescription: '説明',
      ogImage: 'https://example.com/a.png?x=1&y=2',
      ogUrl: 'https://example.com/canonical',
    })
  })

  it('og: が無ければ title と description で補い、画像は空、URL は渡した値にする', () => {
    expect(read('<head><title>ページの題</title><meta name="description" content="説明"></head>'))
      .toEqual({ ogTitle: 'ページの題', ogDescription: '説明', ogImage: '', ogUrl: URL_ })
  })

  it('name に書かれた og: も読み、空の値は飛ばす', () => {
    const result = read('<head><meta property="og:title" content=""><meta name="og:title" content="題"></head>')
    expect(result.ogTitle).toBe('題')
  })

  it('文字コードが UTF-8 以外でも、ヘッダーと meta のどちらからでも読み取る', () => {
    // Shift_JIS の「日本」
    const title = Buffer.from([0x93, 0xFA, 0x96, 0x7B])
    const page = (head: string) => Buffer.concat([Buffer.from(`${head}<title>`), title, Buffer.from('</title>')])
    expect(readOgp(page(''), 'text/html; charset=Shift_JIS', URL_).ogTitle).toBe('日本')
    expect(readOgp(page('<meta charset="shift_jis">'), 'text/html', URL_).ogTitle).toBe('日本')
  })
})

describe('fetchOgp', () => {
  afterEach(() => vi.unstubAllGlobals())

  const respond = (body: string, init: ResponseInit) =>
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body, init)))

  it('取得した HTML を読む', async () => {
    respond('<title>題</title>', { headers: { 'content-type': 'text/html; charset=utf-8' } })
    await expect(fetchOgp(URL_, 1000)).resolves.toMatchObject({ ogTitle: '題' })
  })

  it.each([
    ['エラーの応答', '<title>Not Found</title>', { status: 404, headers: { 'content-type': 'text/html' } }, /404/],
    ['HTML 以外', '{}', { headers: { 'content-type': 'application/json' } }, /HTML ではない/],
    ['空の本文', '', { headers: { 'content-type': 'text/html' } }, /空/],
  ])('%s は例外にする', async (_name, body, init, message) => {
    respond(body, init)
    await expect(fetchOgp(URL_, 1000)).rejects.toThrow(message)
  })
})
