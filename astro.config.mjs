// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://qingcaolake.com',
  trailingSlash: 'always',
  output: 'static',
  adapter: cloudflare({
    // 圖片於建置時用 sharp 產生，執行時不依賴額外的圖片服務
    imageService: 'compile',
    platformProxy: { enabled: true },
  }),
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'zh-Hant-TW',
        locales: { 'zh-Hant-TW': 'zh-Hant-TW' },
      },
    }),
  ],
  image: {
    // 生成 AVIF / WebP，於各頁面以 <Picture> 輸出
    responsiveStyles: true,
  },
});
