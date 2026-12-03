import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { I18nProvider, useI18n } from './i18n/context';
import type { Lang, Page } from './i18n';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { useTab } from './lib/useTab';
import { Footer, LangBanner, MobileBar, Privacy } from './components/Chrome';

function Layout() {
  const { page, d } = useI18n();
  const tab = useTab();
  return (
    <>
      <a className="skip-link" href="#main">{d.a11y.skip}</a>
      <div className="page">
        <Header tab={tab} />
        <main id="main">{page === 'home' ? <Home tab={tab} /> : <Privacy />}</main>
        <Footer />
      </div>
      <MobileBar />
      <LangBanner />
      <Analytics />
      <SpeedInsights />
    </>
  );
}

export function App({ lang, page }: { lang: Lang; page: Page }) {
  return (
    <I18nProvider lang={lang} page={page}>
      <Layout />
    </I18nProvider>
  );
}
