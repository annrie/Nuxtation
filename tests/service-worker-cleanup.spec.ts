import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'

// 古い Service Worker（HTML まで保存していた 2026-02-05 より前の版）が残った端末でも、
// public/sw.js に替われば新しいページが出て、登録も保存も消えることを確かめる。
// サイト本体は使わず、このファイルの中で小さなサーバーを立てる
const cleanup = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8')
const old = `
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open('old').then((c) => c.addAll(['/', '/about']))) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))))`

let server: Server
let origin = ''
let sw = old
let page = '古いページ'

test.beforeEach(async () => {
  sw = old
  page = '古いページ'
  server = createServer((req, res) => {
    const isSw = req.url === '/sw.js'
    res.writeHead(200, { 'content-type': isSw ? 'text/javascript' : 'text/html; charset=utf-8', 'cache-control': 'no-store' })
    // 古いページだけが登録の処理を持つ。いまのサイトは登録しない
    const register = page === '古いページ' ? '<script>navigator.serviceWorker.register("/sw.js")</script>' : ''
    res.end(isSw ? sw : `<!doctype html><title>t</title><h1>${page}</h1>${register}`)
  })
  await new Promise<void>(ok => server.listen(0, '127.0.0.1', ok))
  origin = `http://localhost:${(server.address() as AddressInfo).port}`
})

test.afterEach(async () => {
  server.closeAllConnections()
  await new Promise(ok => server.close(ok))
})

test('古い Service Worker が片付き、次に開いたときに新しいページになる', async ({ page: tab }) => {
  await tab.goto(origin)
  await tab.waitForFunction(() => !!navigator.serviceWorker.controller)

  // ここでサイトが新しくなる。古いほうが残っているので、この 1 回はまだ古いページが出る
  page = '新しいページ'
  sw = cleanup
  await tab.goto(`${origin}/about`)
  await expect(tab.locator('h1')).toHaveText('古いページ')
  // サイト内を移動して、見出しへのリンクを押した状態にする
  await tab.evaluate(() => history.pushState(null, '', '/moved#heading'))

  await expect.poll(() => tab.evaluate(async () => ({
    registrations: (await navigator.serviceWorker.getRegistrations()).length,
    caches: (await caches.keys()).length,
  })), { timeout: 15000 }).toEqual({ registrations: 0, caches: 0 })

  // 読んでいる途中のページを、勝手に読み込み直したり、別のページへ移したりしない
  await tab.waitForTimeout(1500)
  expect(tab.url()).toBe(`${origin}/moved#heading`)
  await expect(tab.locator('h1')).toHaveText('古いページ')

  for (const path of ['/about#heading', '/']) {
    await tab.goto(origin + path)
    await expect(tab.locator('h1')).toHaveText('新しいページ')
  }
})
