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
      name: 'static-app-entries',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // JaponesApp loads its data relative to the address, so it needs the final slash.
          if (req.url && /^\/japonesapp(?=\?|$)/.test(req.url)) {
            res.writeHead(307, { Location: req.url.replace('/japonesapp', '/japonesapp/') });
            res.end();
            return;
          }
          // Vite dev does not resolve directory indexes in public/.
          req.url = req.url?.replace(/^\/(loglens|japonesapp)\/?(?=\?|$)/, '/$1/index.html');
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
