import { useI18n } from '../i18n/context';
import { links, site, years } from '../config/site';
import { track } from '../lib/track';
import { Icon } from './Icon';
import { Shield3D } from './Art';

export function Hero() {
  const { d, t } = useI18n();
  const h = d.hero;

  return (
    <div className="hero">
      <div className="hero__top">
        <Shield3D value={years} label={h.years} />
        <h1 id="hero-title" className="hero__title">
          <span className="hero__l1">{t(h.title1)}</span>
          <em className="hero__l2">{h.title2}</em>
        </h1>
      </div>

      <ul className="features">
        {h.features.map((f) => (
          <li key={f}>
            <span className="check" aria-hidden="true">
              <Icon name="check" size={14} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <a className="btn btn--gold" href={links.tel} onClick={() => track('phone_click', { from: 'hero' })}>
        <span className="btn--gold__icon">
          <Icon name="phone" size={18} />
        </span>
        <span>{h.ctaSecondary}</span>
        <span className="btn--gold__sub">{site.phone.display}</span>
      </a>
    </div>
  );
}
