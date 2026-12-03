/**
 * Turns the client build into real static HTML files — one per language/page —
 * so crawlers see full content and every URL exists on disk (no SPA 404 on refresh).
 *
 *   /             → dist/index.html
 *   /en           → dist/en.html          (Vercel cleanUrls serves it at /en)
 *   /en/privacy   → dist/en/privacy.html
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Lang = 'sr' | 'en' | 'ru';
type Page = 'home' | 'privacy';
interface ServerEntry {
  render: (lang: Lang, page: Page) => string;
  renderHead: (lang: Lang, page: Page) => string;
  allPages: { lang: Lang; page: Page; path: string }[];
}

const SITE_URL = 'https://bsins.rs';
const DIST = resolve('dist');
const SSR = resolve('dist-ssr');

const template = await readFile(join(DIST, 'index.html'), 'utf8');
const entry = (await import(pathToFileURL(join(SSR, 'entry-server.js')).href)) as ServerEntry;

for (const marker of ['<html lang="sr">', '<!--app-head-->', '<!--app-html-->']) {
  if (!template.includes(marker)) throw new Error(`index.html is missing marker: ${marker}`);
}

for (const { lang, page, path } of entry.allPages) {
  const html = template
    .replace('<html lang="sr">', `<html lang="${lang}">`)
    .replace('<!--app-head-->', entry.renderHead(lang, page))
    .replace('<!--app-html-->', entry.render(lang, page));
  const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
  const out = join(DIST, file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log(`prerendered ${path.padEnd(14)} → dist/${file}`);
}

// sitemap.xml — indexable home pages with hreflang alternates.
const homes = entry.allPages.filter((p) => p.page === 'home');
const url = (path: string) => SITE_URL + (path === '/' ? '/' : path);
const today = new Date().toISOString().slice(0, 10);
const alternates = [
  ...homes.map((h) => `    <xhtml:link rel="alternate" hreflang="${h.lang}" href="${url(h.path)}"/>`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${url('/')}"/>`,
].join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${homes
  .map((h) => `  <url>\n    <loc>${url(h.path)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`)
  .join('\n')}
</urlset>
`;
await writeFile(join(DIST, 'sitemap.xml'), sitemap);
console.log('wrote dist/sitemap.xml');

await rm(SSR, { recursive: true, force: true });
