// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { writeFile } from 'node:fs/promises';

const site = 'https://cncf-peshawar.github.io';
const nonIndexable = new Set(['/admin/', '/dev-kit/', '/404/']);

// https://astro.build/config
export default defineConfig({
  site,
  integrations: [
    mdx(),
    {
      name: 'cncf-sitemap',
      hooks: {
        'astro:build:done': async ({ dir, pages, logger }) => {
          const urls = pages
            .map(({ pathname }) => new URL(`${pathname.replace(/\/$/, '')}/`, site))
            .filter((url) => !nonIndexable.has(url.pathname))
            .map((url) => `  <url><loc>${url.href.replaceAll('&', '&amp;')}</loc></url>`)
            .sort();
          const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...urls, '</urlset>', ''].join('\n');
          await writeFile(new URL('sitemap.xml', dir), xml);
          logger.info(`Wrote sitemap.xml with ${urls.length} URLs`);
        }
      }
    }
  ],
  server: {
    allowedHosts: ['localhost', '.trycloudflare.com']
  },
  build: {
    format: 'directory'
  }
});
