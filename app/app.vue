<script setup lang="ts">
import { SiteUrl } from '~/logic/constants'

// 検索モーダルを遅延読み込み
const SearchModal = defineAsyncComponent(() => import('~/components/SearchModal.vue'))

const isSearchModalOpen = useState('search-modal-open', () => false)

// Phase 20: onNuxtReady トリガーに変更したため、手動読み込みコードは不要
// サードパーティスクリプトはnuxt.config.tsで自動的に最適なタイミングで読み込まれる

// route を分割代入すると最初のパスで固定されるので、route のまま持ってページ移動に追従させる
const route = useRoute()
const mySite = SiteUrl
const canonical = computed(() => {
  if (route.path === '/')
    return mySite
  const { href: canonical } = new URL(route.path, mySite)
  return canonical
})

const description = ref('Nuxt.js, Vue.jsについての記事及び作家山田正紀の著作の紹介をしているサイトです。 - Phantomoon Annex')
const ogTitle = ref('Nuxtation')
const twitterDescription = ref('Nuxt.js, Vue.jsについての記事及び作家山田正紀の著作の紹介をしているサイトです。')
// 専用の画像が無いページ（お問い合わせなど）の既定値。トップページと同じ画像になる
const ogImageUrl = buildSiteOgImageUrl(ogTitle.value, 96)
const siteName = ref('Nuxtation')
const ogLocale = ref('ja_JP')
const appleMobileWebAppStatusBarStyle = 'black-translucent'

useHead({
  titleTemplate: (titleChunk?: string) => {
    return titleChunk ? `${titleChunk} - Nuxtation` : 'Nuxtation'
  },
  htmlAttrs: {
    lang: 'ja',
  },
  // @ts-expect-error unhead 3.4.3 の型に top-level の `charset` が無い。実行時に捨てられるかは未確認。挙動を変えないため残している(1 件だけを覆う)。
  charset: 'utf-8',
  title: ogTitle,
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    {
      rel: 'canonical',
      // `.value` で渡すと文字列になって更新されないため、computed のまま渡す
      href: canonical,
    },
  ],
  meta: [
    {
      name: 'description',
      content:
          description,
    },
    {
      // ogUrl を設定しないページ（/cat など）の既定値。トップではなく、そのページの URL にする
      property: 'og:url',
      content: canonical,
    },
    { property: 'og:site_name', content: mySite },
    { property: 'og:type', content: 'website' },
    {
      property: 'og:title',
      content: ogTitle,
    },
    {
      property: 'og:description',
      content:
          description,
    },
    {
      property: 'og:image',
      content: ogImageUrl,
    },
    { name: 'twitter:site', content: '@muraie_jin' },
    { name: 'twitter:card', content: 'summary_large_image' },
    {
      name: 'twitter:title',
      content: ogTitle,
    },
    {
      name: 'twitter:description',
      content: twitterDescription,
    },
    {
      name: 'twitter:image',
      content: ogImageUrl,
    },
  ],
})
useSeoMeta({
  // 記事ごとの description は各ページ（useArticleSeo など）が設定する。ここはサイト共通の既定値
  description: () => `${description.value}`,
  twitterTitle: () => `${ogTitle.value}`,
  twitterDescription: () => `${twitterDescription.value}`,
  twitterImage: () => ogImageUrl,
  ogSiteName: () => `${siteName.value}`,
  ogTitle: () => `${ogTitle.value}`,
  ogDescription: () => `${description.value}`,
  ogType: () => 'website',
  ogLocale: () => `${ogLocale.value}`,
  ogImage: () => ogImageUrl,
  ogImageWidth: () => 1280,
  ogImageHeight: () => 640,
  appleMobileWebAppStatusBarStyle,
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />

    <!-- Search Modal (遅延読み込み) -->
    <SearchModal v-model:is-open="isSearchModalOpen" />
  </NuxtLayout>
</template>
