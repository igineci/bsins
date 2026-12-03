import { useRef } from 'react';
import { useI18n } from '../i18n/context';
import { site } from '../config/site';
import type { Tab } from '../lib/useTab';
import { requestQuote } from '../lib/quote';
import { ContactForm, ContactInfo } from './Contact';
import { SectionHead } from './SectionHead';
import { Hero } from './Hero';
import { Envelope } from './Art';
import { Icon } from './Icon';
import { GiCityCar } from 'react-icons/gi';
import { FaHome } from 'react-icons/fa';
import { ImAirplane } from 'react-icons/im';
import { MdOutlineFamilyRestroom, MdOutlineHealthAndSafety, MdPersonalInjury } from 'react-icons/md';
import { BsFillBuildingsFill } from 'react-icons/bs';
import { TbWorldCheck } from 'react-icons/tb';

/** Service `icon` key (set in each dictionary) → react-icons glyph. */
const serviceIcons = {
  car: GiCityCar,
  home: FaHome,
  travel: ImAirplane,
  health: MdOutlineHealthAndSafety,
  life: MdOutlineFamilyRestroom,
  accident: MdPersonalInjury,
  business: BsFillBuildingsFill,
  foreigners: TbWorldCheck,
} as const;

/** Insurer names on glossy plates in a tray, scrolled by the side arrows. */
function Partners() {
  const { d } = useI18n();
  const trackRef = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <div className="partners">
      <p className="partners__label">{d.insurers.title}</p>
      <div className="partners__tray">
        <button type="button" className="partners__arrow" onClick={() => scroll(-1)} aria-label={d.insurers.prev}>
          <Icon name="chevronLeft" size={16} />
        </button>
        <ul ref={trackRef} className="partners__track">
          {site.insurers.map((name) => (
            <li key={name} className="partners__item">{name}</li>
          ))}
        </ul>
        <button type="button" className="partners__arrow" onClick={() => scroll(1)} aria-label={d.insurers.next}>
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </div>
  );
}

function Services() {
  const { d } = useI18n();
  return (
    <>
      <SectionHead id="services-title" title={d.services.title} />
      <ul className="services">
        {d.services.items.map((item) => {
          const ServiceIcon = serviceIcons[item.icon as keyof typeof serviceIcons] ?? MdOutlineHealthAndSafety;
          return (
            <li key={item.title} className="service">
              <span className="service__icon" aria-hidden="true">
                <ServiceIcon size={26} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <a
                className="btn-pill service__cta"
                href="#home"
                aria-label={`${d.services.cta}: ${item.title}`}
                onClick={() => requestQuote(item.title)}
              >
                {d.services.cta}
              </a>
            </li>
          );
        })}
      </ul>
      <Partners />
    </>
  );
}

function Faq() {
  const { d, t } = useI18n();
  return (
    <>
      <SectionHead id="faq-title" title={d.faq.title} />
      <div className="faq">
        {d.faq.items.map((item) => (
          <details key={item.q} className="faq__item">
            <summary>
              <span>{item.q}</span>
              <span className="faq__icon" aria-hidden="true" />
            </summary>
            <p>{t(item.a)}</p>
          </details>
        ))}
      </div>
    </>
  );
}

/** Every tab is in the HTML (crawlable); only the active one is shown. */
export function Home({ tab }: { tab: Tab }) {
  const { d } = useI18n();
  return (
    <>
      <section id="home" className="panel panel--home" hidden={tab !== 'home'} aria-labelledby="hero-title">
        <Hero />
        <div className="window">
          <div className="window__bar">
            <h2 className="window__title">{d.contact.form.title}</h2>
            <Envelope />
          </div>
          <div className="window__body">
            <ContactForm />
          </div>
        </div>
        <Partners />
      </section>
      <section id="services" className="panel" hidden={tab !== 'services'} aria-labelledby="services-title">
        <Services />
      </section>
      <section id="faq" className="panel" hidden={tab !== 'faq'} aria-labelledby="faq-title">
        <Faq />
      </section>
      <section id="contact" className="panel" hidden={tab !== 'contact'} aria-labelledby="contact-title">
        <SectionHead id="contact-title" title={d.contact.title} />
        <ContactInfo />
      </section>
    </>
  );
}
