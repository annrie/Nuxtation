import { defineHandler, getRequestURL, sendRedirect } from 'nuxt/server'

// `/blog/` のような末尾のスラッシュを外して 301 で返す。クエリ付きの要求は、これまでどおり対象にしない
export default defineHandler((event) => {
  const { pathname, search } = getRequestURL(event)
  if (search || pathname === '/' || !pathname.endsWith('/'))
    return

  // 先頭の / を 1 つにそろえる。//example.com/ が来たとき、よそのサイトへ飛ばさないため
  return sendRedirect(event, `/${pathname.replace(/^\/+|\/+$/g, '')}`, 301)
})
