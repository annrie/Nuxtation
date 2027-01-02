import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

// 検索用のデータは、検索を開いたときに届き、ブラウザの中の SQLite に入る。
// そこでつまずいたときに「0 件」と出すと、記事が無いように見えてしまう（2027-01-02 に見つけた）
async function openSearch(page: Page) {
  await page.getByRole('button', { name: '検索', exact: true }).first().click()
  return page.getByRole('dialog')
}

async function gotoBlog(page: Page) {
  await page.goto('/blog')
  await page.waitForFunction(() => !!(document.querySelector('#__nuxt') as any)?.__vue_app__)
}

test('Cookie とサイトデータを拒否しているブラウザでも検索できる', async ({ page }) => {
  // 拒否の設定では、localStorage を参照しただけで例外になる
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, {
        configurable: true,
        get() {
          throw new DOMException('Access is denied for this document.', 'SecurityError')
        },
      })
    }
  })
  await gotoBlog(page)
  const dialog = await openSearch(page)
  await dialog.getByLabel('検索キーワード', { exact: true }).fill('Nuxt', { timeout: 20_000 })
  await expect(dialog.getByText(/「Nuxt」の検索結果: [1-9]\d*件/)).toBeVisible()
})

test('検索用のデータを読み込めないときは、0 件ではなく失敗と伝え、開き直すと読み込む', async ({ page }) => {
  await page.route('**/sql_dump.txt*', route => route.abort())
  await gotoBlog(page)
  const dialog = await openSearch(page)
  await expect(dialog.getByRole('alert')).toContainText('検索データを読み込めませんでした', { timeout: 20_000 })
  await expect(dialog.getByText(/0 ?件/)).toHaveCount(0)

  await page.unroute('**/sql_dump.txt*')
  await dialog.getByRole('button', { name: '検索を閉じる' }).click()
  await openSearch(page)
  await expect(dialog.getByText(/^\s*[1-9]\d* 件のドキュメントから検索できます/)).toBeVisible({ timeout: 20_000 })
})
