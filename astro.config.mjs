// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://diegodomenig.com',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      // Code block colors; a light theme to match the site.
      theme: 'github-light',
    },
  },
});
