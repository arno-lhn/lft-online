// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: "https://formation-pour-tous.fr",
  prerenderConflictBehavior: 'error',
  integrations: [
    sitemap({
      filter(page) {
        const { pathname } = new URL(page);
        const resultsPath = pathname.replace(/\/+$/, "");

        return pathname !== "/" && pathname !== "/404"
          && !["/fr/resultats", "/en/results", "/it/risultati"].includes(resultsPath);
      },
      serialize(item) {
        const url = new URL(item.url);

        if (/^\/(fr|en|it)\/blog(?:\/|$)/.test(url.pathname)) {
          url.pathname = url.pathname.replace(/\/+$/, "") + "/";
        } else if (url.pathname !== "/") {
          url.pathname = url.pathname.replace(/\/+$/, "");
        }

        return {
          ...item,
          url: url.href,
          links: undefined,
        };
      },
    }),
  ],
});
