// Cookie とサイトデータを拒否しているブラウザでは、localStorage は参照しただけで例外になる。
// 検索に使う SQLite（@sqlite.org/sqlite-wasm）の起動処理がそこで止まるので、使えないときは「無い」ことにしておく。
// SQLite 側が参照を try で囲めば要らなくなる。3.55.0 ではまだ止まる（2027-01-02 に確認）。
export default defineNuxtPlugin(() => {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[name].getItem('')
    }
    catch {
      Object.defineProperty(window, name, { value: undefined, configurable: true })
    }
  }
})
