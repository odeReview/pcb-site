// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Cloudflare 适配器只在"生产构建"时启用：
// - dev（astro dev）：不启用 → Node 本地服务，后台用 storage:local 读本地文件，可正常编辑/预览
// - build（astro build）：启用 → 混合渲染，产出一个 Worker（静态站 + /keystatic 后台 + /api/*）
//   部署命令：npx wrangler deploy --config dist/server/wrangler.json
const isDev = process.argv.slice(2).includes('dev');

// https://astro.build/config
export default defineConfig({
  // 正式域名：部署到 Cloudflare 后自动使用线上地址
  // 以后接入自己的域名后，改成 https://www.yourcompany.com 即可
  site: 'https://yourcompany.vinlinwu.workers.dev',
  output: 'static',
  // 混合渲染：页面默认静态（快、SEO 好），
  // /keystatic 后台 + /api/* 按需服务端渲染（适配器 Worker）
  // prerenderEnvironment: 'node' —— 本机构建用 Node 预渲染静态页，
  //   规避 Windows 上 workerd 连 IPv6 ::1 失败；部署产物仍在 Cloudflare 运行
  ...(isDev ? {} : { adapter: cloudflare({ prerenderEnvironment: 'node' }) }),
  integrations: [sitemap(), keystatic(), react()],
  vite: {
    optimizeDeps: {
      // react-dom 是 CJS 包，强制预打包为 ESM（暴露 createRoot），否则后台 hydration 失败
      include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
    },
  },
});
