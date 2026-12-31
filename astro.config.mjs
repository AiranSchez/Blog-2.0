// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import legacyRoutes from './src/data/blog-legacy-routes.json';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [{
      name: 'loglens-static-entry',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          // Vite dev does not resolve directory indexes in public/.
          if (req.url && /^\/loglens\/?(?:\?|$)/.test(req.url)) {
            req.url = req.url.replace(/^\/loglens\/?(?=\?|$)/, '/loglens/index.html');
          }
          next();
        });
      },
    }],
  },
  redirects: Object.fromEntries(legacyRoutes.filter(route => route.oldPath !== route.newPath)
    .map(route => [route.oldPath, { status: 301, destination: route.newPath }])),
  site: 'https://www.airanschez.com',
  integrations: [
    tailwind({
      applyBaseStyles: false, // We're using our own global.css
    }),
    mdx(), 
    sitemap({
      filter: (url) => {
        const path = decodeURI(new URL(url).pathname);
        return path !== '/' && !/^\/(en|es|ja)\/404\/?$/.test(path)
          && !legacyRoutes.some(route => route.oldPath !== route.newPath && path === route.oldPath);
      },
    }),
    react()
  ],
  adapter: vercel({
    webAnalytics: {
      enabled: false
    }
  }),
  output: 'static',
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp'
    }
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es', 'ja'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: true
    }
  }
});
