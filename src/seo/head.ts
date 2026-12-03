import { site, years } from '../config/site';
import { dictionaries, LANGS, routes, tpl, type Lang, type Page } from '../i18n';

const HREFLANG: Record<Lang, string> = { sr: 'sr', en: 'en', ru: 'ru' };

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const abs = (path: string) => site.url + (path === '/' ? '/' : path);

/** Removes null/undefined/empty-array fields so the JSON-LD only states known facts. */
function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)),
  ) as Partial<T>;
}

export function agencyJsonLd(lang: Lang) {
  const d = dictionaries[lang];
  return compact({
    '@context': 'https://schema.org',
    '@type': 'InsuranceAgency',
    '@id': `${site.url}/#agency`,
    name: site.brand,
    legalName: site.legalName,
    description: tpl(d.meta.description, { years }),
    url: abs(routes[lang].home),
    logo: `${site.url}/logo.png`,
    image: `${site.url}/og.png`,
    telephone: site.phone.e164,
    email: site.email,
    address: compact({
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      postalCode: site.address.postalCode,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    }),
    geo: site.geo ? { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng } : null,
    openingHoursSpecification: site.hours?.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [
      { '@type': 'City', name: 'Novi Sad' },
      { '@type': 'AdministrativeArea', name: 'Vojvodina' },
      { '@type': 'Country', name: 'Serbia' },
    ],
    founder: { '@type': 'Person', name: site.owner.name },
    foundingDate: site.agencyFounded,
    knowsLanguage: [...site.languagesSpoken],
    vatID: site.taxId,
    sameAs: [...site.sameAs],
  });
}

function faqJsonLd(lang: Lang) {
  const d = dictionaries[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: d.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: tpl(item.a, { years }) },
    })),
  };
}

const jsonLdTag = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** Full <head> fragment for a prerendered page. */
export function renderHead(lang: Lang, page: Page): string {
  const d = dictionaries[lang];
  const title = page === 'home' ? d.meta.title : d.meta.privacyTitle;
  const description = tpl(d.meta.description, { years });
  const url = abs(routes[lang][page]);
  const tags: string[] = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
  ];

  if (page === 'privacy') {
    tags.push('<meta name="robots" content="noindex, follow" />');
    return tags.join('\n    ');
  }

  for (const l of LANGS) {
    tags.push(`<link rel="alternate" hreflang="${HREFLANG[l]}" href="${abs(routes[l].home)}" />`);
  }
  tags.push(`<link rel="alternate" hreflang="x-default" href="${abs(routes.sr.home)}" />`);

  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${site.brand}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${site.url}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${site.brand}" />`,
    `<meta property="og:locale" content="${d.meta.ogLocale}" />`,
    ...LANGS.filter((l) => l !== lang).map(
      (l) => `<meta property="og:locale:alternate" content="${dictionaries[l].meta.ogLocale}" />`,
    ),
    `<meta name="twitter:card" content="summary_large_image" />`,
    jsonLdTag(agencyJsonLd(lang)),
    jsonLdTag(faqJsonLd(lang)),
  );
  return tags.join('\n    ');
}
