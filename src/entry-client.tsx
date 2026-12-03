import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/global.css';
import { App } from './App';
import { dictionaries, resolveRoute, DEFAULT_LANG } from './i18n';

/*
 * After a new deployment, a tab opened on the previous version may request
 * hashed chunks that no longer exist. Reload once to pick up the new build
 * instead of showing a broken page.
 */
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  // At most one automatic reload per 30 s, so a persistent failure can never loop.
  try {
    const last = Number(sessionStorage.getItem('chunk-reload-at') ?? 0);
    if (Date.now() - last < 30_000) return;
    sessionStorage.setItem('chunk-reload-at', String(Date.now()));
  } catch {
    return; // storage blocked: no safe loop guard, so do not auto-reload
  }
  window.location.reload();
});

const route = resolveRoute(window.location.pathname) ?? { lang: DEFAULT_LANG, page: 'home' as const };
const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App lang={route.lang} page={route.page} />
  </StrictMode>
);

if (container.firstElementChild) {
  // Production: the HTML was prerendered at build time.
  hydrateRoot(container, app);
} else {
  // Dev server: no prerendered markup, render from scratch.
  document.documentElement.lang = route.lang;
  const d = dictionaries[route.lang];
  document.title = route.page === 'home' ? d.meta.title : d.meta.privacyTitle;
  createRoot(container).render(app);
}
