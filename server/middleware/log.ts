import { consola } from 'consola'
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  consola.debug(`New request: ${event.req.url}`)
})
