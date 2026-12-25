// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { pwa } from '../app/config/pwa'

// Service Worker は使わない。部品が sw.js を作ると public/sw.js（片付け用）が上書きされ、
// ページが登録すると「片付ける → また登録する」を繰り返す。どちらも止まっていることを確かめる
describe('service worker を使わない設定', () => {
  it('部品は sw.js を作らず、ページも登録しない', () => {
    expect(pwa).toMatchObject({ disable: true, client: { registerPlugin: false } })
    expect(pwa).not.toHaveProperty('generateSW')
  })

  it('マニフェストは残す', () => {
    expect(pwa.manifest).toMatchObject({ short_name: expect.any(String), icons: expect.any(Array) })
  })

  it('public/sw.js は、保存を消して登録を外す', () => {
    const sw = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8')
    expect(sw).toContain('caches.delete')
    expect(sw).toContain('registration.unregister()')
    expect(sw).not.toContain('addEventListener(\'fetch\'')
  })
})
