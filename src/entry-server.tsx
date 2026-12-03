import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import type { Lang, Page } from './i18n';

export { renderHead } from './seo/head';
export { allPages } from './i18n';

export function render(lang: Lang, page: Page): string {
  return renderToString(
    <StrictMode>
      <App lang={lang} page={page} />
    </StrictMode>,
  );
}
