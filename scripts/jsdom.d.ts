// jsdom は型を同梱していない。ogp-html.ts で使う分だけを宣言する。
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string | Uint8Array, options?: { contentType?: string, url?: string })
    readonly window: { document: Document }
  }
}
