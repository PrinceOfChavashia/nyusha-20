export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  ssr: false,
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'С др, Нюша (Анна)',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Тебе уже 20, держи прикол' },
        { property: 'og:title', content: 'С др, Нюша (Анна)' },
        { property: 'og:description', content: 'Тебе уже 20, держи прикол' },
        { name: 'theme-color', content: '#ff9ec7' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Sofia+Sans+Extra+Condensed:wght@800;900&display=swap'
        }
      ]
    }
  },
  nitro: {
    preset: 'static',
    prerender: {
      routes: ['/']
    }
  }
})
