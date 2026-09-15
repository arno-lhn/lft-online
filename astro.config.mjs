// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: "https://formation-pour-tous.fr",
  integrations: [
    sitemap({
      filter(page) {
        const { pathname } = new URL(page);

        return pathname !== "/" && pathname !== "/404";
      },
      serialize(item) {
        const url = new URL(item.url);

        if (url.pathname !== "/") {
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
