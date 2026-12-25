// 古い Service Worker を片付けるためのファイル。サイトは Service Worker を使わない。
//
// 2026-02-05 より前に来た端末には、HTML まで保存した Service Worker が残っていることがあり、
// その端末では古いページが出続ける。ブラウザは残っている Service Worker の更新を確かめるときに
// この URL を取りに来るので、ここで保存した分を消し、登録を外す。
// **このファイルを消さない。** 無いと更新が失敗し、古いほうが使われ続けるおそれがある。
globalThis.addEventListener('install', () => {
  globalThis.skipWaiting()
})

globalThis.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.map(name => caches.delete(name)))

    // 開いているページは読み込み直さない。client.navigate() は、サイト内を移動したあとのタブを
    // 最初に開いたページへ戻してしまう。次に開いたときから新しいページになる
    await globalThis.registration.unregister()
  })())
})
