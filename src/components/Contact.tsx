import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../i18n/context';
import { routes } from '../i18n';
import { links, site } from '../config/site';
import { track } from '../lib/track';
import { onQuoteRequest } from '../lib/quote';
import { Icon } from './Icon';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Field = 'name' | 'contact' | 'email' | 'consent';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm() {
  const { lang, d } = useI18n();
  const f = d.contact.form;
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const startedAt = useRef(0);
  const typeRef = useRef<HTMLSelectElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(
    () =>
      onQuoteRequest((type) => {
        if (typeRef.current) typeRef.current.value = type;
        // After the tab switch (hashchange) has shown the form.
        window.setTimeout(() => nameRef.current?.focus(), 60);
      }),
    [],
  );

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    const payload = {
      name: get('name'),
      phone: get('phone'),
      email: get('email'),
      type: get('type'),
      message: get('message'),
      company: get('company'), // honeypot
      consent: data.get('consent') === 'on',
      elapsedMs: Date.now() - startedAt.current,
      lang,
    };

    const next: Partial<Record<Field, string>> = {};
    if (payload.name.length < 2) next.name = f.required;
    if (!payload.phone && !payload.email) next.contact = f.contactRequired;
    if (payload.email && !EMAIL_RE.test(payload.email)) next.email = f.invalidEmail;
    if (!payload.consent) next.consent = f.consentRequired;
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('success');
      track('form_submit', { lang, type: payload.type || 'none' });
      form.reset();
    } catch {
      setStatus('error');
    }
  }

  // Re-focus invalid field after errors render.
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.form [aria-invalid="true"]');
    el?.focus();
  }, [errors]);

  const err = (k: Field) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `err-${k}` } : {});

  if (status === 'success') {
    return (
      <div className="form form--done" role="status">
        <span className="form__done-icon"><Icon name="check" size={28} /></span>
        <p>{f.success}</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="cf-name">{f.name} <span aria-hidden="true">*</span></label>
        <input ref={nameRef} id="cf-name" name="name" autoComplete="name" required maxLength={120} {...err('name')} />
        {errors.name && <p className="field__error" id="err-name">{errors.name}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="cf-phone">{f.phone}</label>
          <input id="cf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} {...err('contact')} />
        </div>
        <div className="field">
          <label htmlFor="cf-email">{f.email}</label>
          <input id="cf-email" name="email" type="email" autoComplete="email" maxLength={160} {...(errors.email ? err('email') : err('contact'))} />
        </div>
      </div>
      {errors.contact ? (
        <p className="field__error field__error--row" id="err-contact">{errors.contact}</p>
      ) : errors.email ? (
        <p className="field__error field__error--row" id="err-email">{errors.email}</p>
      ) : (
        <p className="field__hint">{f.contactHint}</p>
      )}

      <div className="field">
        <label htmlFor="cf-type">{f.type}</label>
        <select ref={typeRef} id="cf-type" name="type" defaultValue="">
          <option value="">{f.typePlaceholder}</option>
          {d.services.items.map((s) => (
            <option key={s.title} value={s.title}>{s.title}</option>
          ))}
          <option value={d.services.other}>{d.services.other}</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="cf-message">{f.message}</label>
        <textarea id="cf-message" name="message" rows={3} maxLength={3000} placeholder={f.messagePlaceholder} />
      </div>

      {/* Honeypot: invisible to people, tempting for bots. */}
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="field field--check">
        <input id="cf-consent" name="consent" type="checkbox" {...err('consent')} />
        <label htmlFor="cf-consent">
          {f.consent} <a href={routes[lang].privacy}>{f.consentLink}</a>.
        </label>
      </div>
      {errors.consent && <p className="field__error" id="err-consent">{errors.consent}</p>}

      <button className="btn btn--primary form__submit" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? f.sending : f.submit}
        {status !== 'sending' && <Icon name="arrow" size={18} />}
      </button>

      <p className="form__status" role="status" aria-live="polite">
        {status === 'error' && (
          <>
            {f.error} <a href={links.tel}>{site.phone.display}</a>.
          </>
        )}
      </p>
    </form>
  );
}

function MapCard() {
  const { d } = useI18n();
  const m = d.contact.map;
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="map">
      <div className="map__frame">
        {loaded ? (
          <iframe title={m.title} src={links.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        ) : (
          <div className="map__facade">
            <svg className="map__streets" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path d="M-10 70 C80 60 160 95 410 40 M-10 190 C120 170 230 210 410 160 M60 -10 C80 90 70 170 110 270 M250 -10 C230 80 270 170 240 270 M330 -10 C340 100 300 200 360 270 M-10 125 H410" />
            </svg>
            <span className="map__pin" aria-hidden="true"><Icon name="pin" size={30} /></span>
            <button type="button" className="btn btn--ghost map__load" onClick={() => setLoaded(true)}>
              {m.show}
            </button>
            <p className="map__note">{m.note}</p>
          </div>
        )}
      </div>
      <div className="map__links">
        <a className="btn btn--small" href={links.mapsProfile} target="_blank" rel="noopener" onClick={() => track('directions_click', { app: 'google' })}>
          <Icon name="route" size={18} />
          {m.directions}
        </a>
        <a className="btn btn--small" href={links.appleMaps} target="_blank" rel="noopener">
          <Icon name="pin" size={18} />
          {m.apple}
        </a>
      </div>
    </div>
  );
}

/** Three equal cards: the person, the details, the map. */
export function ContactInfo() {
  const { d } = useI18n();
  const l = d.contact.labels;
  return (
    <div className="contact">
      <figure className="contact__card person">
        <img
          className="person__photo"
          src="/boris-200.webp"
          srcSet="/boris-200.webp 200w, /boris-389.webp 389w"
          sizes="200px"
          width={200}
          height={200}
          alt={site.owner.name}
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          <strong>{site.owner.name}</strong>
          <span>{d.contact.role}</span>
        </figcaption>
        <p className="person__intro">{d.contact.intro}</p>
      </figure>

      <address className="contact__card info">
        <div className="info__row">
          <Icon name="pin" />
          <div>
            <span className="info__label">{l.address}</span>
            <span>{site.address.street}</span>
            <span>
              {site.address.postalCode} {site.address.city}
            </span>
          </div>
        </div>
        <div className="info__row">
          <Icon name="phone" />
          <div>
            <span className="info__label">{l.phone}</span>
            <a href={links.tel} onClick={() => track('phone_click', { from: 'contact' })}>
              {site.phone.display}
            </a>
            <span className="info__inline">
              {site.messaging.viber && (
                <a href={links.viber} onClick={() => track('viber_click', { from: 'contact' })}>
                  Viber
                </a>
              )}
              {site.messaging.whatsapp && (
                <a href={links.whatsapp} onClick={() => track('whatsapp_click', { from: 'contact' })}>
                  WhatsApp
                </a>
              )}
            </span>
          </div>
        </div>
        <div className="info__row">
          <Icon name="mail" />
          <div>
            <span className="info__label">{l.email}</span>
            <a href={links.mail} onClick={() => track('email_click')}>
              {site.email}
            </a>
          </div>
        </div>
        <div className="info__row">
          <Icon name="clock" />
          <div>
            <span className="info__label">{l.visits}</span>
            <span>{d.contact.visits}</span>
          </div>
        </div>
      </address>

      <div className="contact__card contact__map">
        <MapCard />
      </div>
    </div>
  );
}
