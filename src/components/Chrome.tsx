import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/context';
import { dictionaries, LANGS, routes, type Lang } from '../i18n';
import { links, site } from '../config/site';
import { track } from '../lib/track';
import { Icon } from './Icon';
import { NbsStamp } from './Art';

export function Footer() {
  const { lang, d } = useI18n();
  const registration = [
    [d.footer.legal.mb, site.registrationNumber],
    [d.footer.legal.pib, site.taxId],
    [d.footer.legal.nbs, site.nbsLicence],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <footer className="footer">
      <div className="footer__company">
        <strong>{site.legalName ?? site.brand}</strong>
        {registration.length > 0 && (
          <span>
            {registration.map(([k, v], i) => (
              <span key={k}>
                {i > 0 && <span className="footer__sep"> · </span>}
                {k} {v}
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="footer__meta">
        <a href={routes[lang].privacy}>{d.footer.privacy}</a>
        <span>
          © {new Date().getFullYear()} {site.brand}. {d.footer.rights}
        </span>
      </div>
      {site.nbsLicence && <NbsStamp text={d.footer.stamp} detail={`${d.footer.legal.nbs} ${site.nbsLicence}`} />}
    </footer>
  );
}

/** Thumb-reach call-to-action bar, phones only. */
export function MobileBar() {
  const { d } = useI18n();
  return (
    <nav className="mobile-bar" aria-label="Quick contact">
      <a href={links.tel} className="mobile-bar__primary" onClick={() => track('phone_click', { from: 'mobile_bar' })}>
        <Icon name="phone" size={20} />
        {d.mobileBar.call}
      </a>
      {site.messaging.viber && (
        <a href={links.viber} onClick={() => track('viber_click', { from: 'mobile_bar' })}>
          <Icon name="chat" size={20} />
          {d.mobileBar.viber}
        </a>
      )}
      {site.messaging.whatsapp && (
        <a href={links.whatsapp} onClick={() => track('whatsapp_click', { from: 'mobile_bar' })}>
          <Icon name="chat" size={20} />
          {d.mobileBar.whatsapp}
        </a>
      )}
      <a href={links.mail} onClick={() => track('email_click', { from: 'mobile_bar' })}>
        <Icon name="mail" size={20} />
        {d.mobileBar.email}
      </a>
    </nav>
  );
}

/**
 * Suggests the visitor's browser language instead of auto-redirecting
 * (redirects by Accept-Language hurt crawling and annoy users).
 */
export function LangBanner() {
  const { lang, page } = useI18n();
  const [suggest, setSuggest] = useState<Lang | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('lang-chosen')) return;
    } catch {
      /* ignore */
    }
    const preferred = navigator.languages
      .map((l) => l.slice(0, 2).toLowerCase())
      .map((l) => (l === 'hr' || l === 'bs' || l === 'sh' || l === 'me' || l === 'cnr' ? 'sr' : l))
      .find((l): l is Lang => (LANGS as readonly string[]).includes(l));
    if (preferred && preferred !== lang) setSuggest(preferred);
  }, [lang]);

  if (!suggest) return null;
  const b = dictionaries[suggest].langBanner;
  const dismiss = () => {
    try {
      sessionStorage.setItem('lang-chosen', '1');
    } catch {
      /* ignore */
    }
    setSuggest(null);
  };

  return (
    <div className="lang-banner" role="dialog" aria-live="polite" lang={suggest}>
      <p>{b.text}</p>
      <a className="btn btn--small btn--primary" href={routes[suggest][page]} hrefLang={suggest} onClick={dismiss}>
        {b.cta}
      </a>
      <button type="button" className="icon-btn" onClick={dismiss} aria-label={b.dismiss}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}

export function Privacy() {
  const { lang, d } = useI18n();
  return (
    <article className="panel privacy">
      <div>
        <h1>{d.privacy.title}</h1>
        <p className="privacy__updated">{d.privacy.updated}</p>
        {d.privacy.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        <a className="btn btn--ghost" href={routes[lang].home}>
          {d.privacy.back}
        </a>
      </div>
    </article>
  );
}
