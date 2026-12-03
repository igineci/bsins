import { useEffect, useRef, useState, type RefObject } from 'react';
import { useI18n } from '../i18n/context';
import { LANGS, langLabels, routes } from '../i18n';
import { links, site } from '../config/site';
import { track } from '../lib/track';
import { Logo } from './Logo';
import { Icon } from './Icon';
import type { Tab } from '../lib/useTab';

function toggleTheme() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
}

/** Closes any open header dropdown (<details>) on outside click or Escape. */
function useCloseDropdowns(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const closeAll = (except?: Node | null) =>
      ref.current?.querySelectorAll('details[open]').forEach((el) => {
        if (!except || !el.contains(except)) el.removeAttribute('open');
      });
    const onClick = (e: MouseEvent) => closeAll(e.target as Node);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref]);
}

function PhoneMenu() {
  const { d } = useI18n();
  const p = d.phoneMenu;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.phone.display);
      setCopied(true);
      track('phone_copy');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the number is visible and selectable */
    }
  };

  return (
    <details className="dropdown phone-menu">
      <summary className="icon-btn" aria-label={p.label} title={p.label}>
        <Icon name="phone" size={18} />
      </summary>
      <div className="dropdown__panel phone-menu__panel">
        <span className="phone-menu__number">{site.phone.display}</span>
        <div className="phone-menu__actions">
          <button type="button" className="btn btn--small btn--primary" onClick={copy}>
            {copied ? p.copied : p.copy}
          </button>
          <a className="btn btn--small" href={links.tel} onClick={() => track('phone_click', { from: 'header' })}>
            {p.call}
          </a>
        </div>
        {(site.messaging.viber || site.messaging.whatsapp) && (
          <p className="phone-menu__apps">
            {p.apps}{' '}
            {site.messaging.viber && (
              <a href={links.viber} onClick={() => track('viber_click', { from: 'header' })}>
                Viber
              </a>
            )}
            {site.messaging.viber && site.messaging.whatsapp && ' · '}
            {site.messaging.whatsapp && (
              <a href={links.whatsapp} onClick={() => track('whatsapp_click', { from: 'header' })}>
                WhatsApp
              </a>
            )}
          </p>
        )}
      </div>
    </details>
  );
}

function LangMenu({ tab }: { tab: Tab }) {
  const { lang, page, d } = useI18n();
  return (
    <details className="dropdown lang-menu">
      <summary className="lang-menu__current" aria-label={d.a11y.language}>
        {langLabels[lang].short}
        <span className="lang-menu__caret" aria-hidden="true" />
      </summary>
      <ul className="dropdown__panel lang-menu__list">
        {LANGS.map((l) => (
          <li key={l}>
            <a
              href={routes[l][page] + (page === 'home' && tab !== 'home' ? `#${tab}` : '')}
              hrefLang={l}
              lang={l}
              aria-current={l === lang ? 'true' : undefined}
              onClick={() => {
                try {
                  sessionStorage.setItem('lang-chosen', '1');
                } catch {
                  /* ignore */
                }
              }}
            >
              <span>{langLabels[l].short}</span>
              {langLabels[l].name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Header({ tab }: { tab: Tab }) {
  const { lang, page, d } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const home = routes[lang].home;
  const anchor = (id: string) => (page === 'home' ? `#${id}` : `${home}#${id}`);
  useCloseDropdowns(ref);

  return (
    <header ref={ref} className="header">
      <div className="header__bar">
        <a href={page === 'home' ? '#home' : home} className="header__brand" aria-label={d.a11y.home}>
          <Logo />
        </a>

        <nav className="tabs" aria-label="Main">
          {(['home', 'services', 'faq', 'contact'] as const).map((id) => (
            <a key={id} className="tabs__tab" href={anchor(id)} aria-current={page === 'home' && tab === id ? 'page' : undefined}>
              {d.nav[id]}
            </a>
          ))}
        </nav>

        <div className="header__tools">
          {(tab !== 'home' || page !== 'home') && (
            <a className="btn btn--primary btn--small header__cta" href={anchor('home')}>
              {d.hero.ctaPrimary}
            </a>
          )}
          <LangMenu tab={tab} />
          <button type="button" className="icon-btn theme-toggle" onClick={toggleTheme} aria-label={d.a11y.theme} title={d.a11y.theme}>
            <span className="theme-toggle__sun"><Icon name="sun" size={18} /></span>
            <span className="theme-toggle__moon"><Icon name="moon" size={18} /></span>
          </button>
          <PhoneMenu />
        </div>
      </div>
    </header>
  );
}
