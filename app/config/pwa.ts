import type { ModuleOptions } from '@vite-pwa/nuxt'
import { SiteDescription, SiteName } from '../logic/constants.ts'

const scope = '/'

export const pwa: ModuleOptions = {
  // Service Worker は使わない。残っている古いものは public/sw.js が片付ける。
  // disable を外すと、部品が作る sw.js で public/sw.js が上書きされる
  disable: true,
  client: { registerPlugin: false },
  scope,
  base: scope,
  manifest: {
    id: '/?source=NuxtVitePWA',
    scope,
    name: SiteName,
    short_name: SiteName,
    description: SiteDescription,
    theme_color: '#ffffff',
    form_factor: 'wide',
    // manifest からの相対解決にする。絶対URLにすると、カスタムドメイン以外
    // (vercel.app の既定URL、PR のプレビューURL) で開いたときに start_url の
    // origin がドキュメントと食い違い、ブラウザが manifest を拒否する。
    // 同ファイルの id も相対なので記法も揃う。
    start_url: '/?source=NuxtVitePWA',
    icons: [
      {
        src: 'apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: 'android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: 'safari-pinned-tab.svg',
        sizes: 'any',
        // @ts-expect-error `color` は Web App Manifest の icons に無いキー(<link rel="mask-icon"> の属性)。出力を変えないため、値は触らずに残している。
        color: '#5bbad5',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  },
  registerWebManifestInRouteRules: true,
  writePlugin: true,
}
