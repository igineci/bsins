/**
 * Single source of truth for business facts.
 * Legal data: APR registration + NBS licence (July 2026).
 * `null` values are hidden in the UI and omitted from structured data.
 */
export const site = {
  url: 'https://bsins.rs',
  brand: 'BS INS',

  legalName: 'Boris Stupar PR Agencija za zastupanje u osiguranju BS INS Novi Sad' as string | null,
  registrationNumber: '68695520' as string | null,
  taxId: '115858275' as string | null,
  /** NBS decision G. br. 5725 of 17 July 2026 (licence for insurance agency business). */
  nbsLicence: 'G. br. 5725, 17.07.2026.' as string | null,

  /** The agency itself was registered with APR on this date (schema foundingDate). */
  agencyFounded: '2026-07-29',
  /**
   * "20 years" is Boris's personal experience in insurance, not the agency's age.
   * Set the year he started to compute it automatically; until then the fallback is used.
   */
  foundingYear: null as number | null,
  yearsFallback: 20,

  owner: { name: 'Boris Stupar' },

  phone: { e164: '+381655753033', display: '+381 65 575 3033' },
  email: 'boriss@bsins.rs',

  address: {
    street: 'Jove Vučerića 11',
    city: 'Novi Sad',
    postalCode: '21000' as string | null,
    region: 'Vojvodina',
    country: 'RS',
  },
  /** Boris's own Google Maps pin ("BS INS Novi Sad"). */
  geo: { lat: 45.2710604, lng: 19.7806845 } as { lat: number; lng: number } | null,
  /** Google Maps place created by Boris — reviews, directions, linked as sameAs. */
  mapsProfile: 'https://maps.app.goo.gl/6dzp4Nxh5zfv6geu5',

  /** No fixed hours by Boris's choice: clients come by appointment. */
  hours: null as { days: string[]; opens: string; closes: string }[] | null,

  /** Boris's mobile (for now) — available on Viber and WhatsApp. */
  messaging: { viber: true, whatsapp: true, telegram: null as string | null },

  languagesSpoken: ['sr', 'en'],

  /**
   * Insurers Boris has a contract with (names only; logos need each insurer's permission).
   * Title case like "Generali" at the agency's request. No Merkur or AMS: no contract.
   */
  insurers: [
    'Dunav',
    'Ddor',
    'Generali',
    'Wiener Städtische',
    'Uniqa',
    'Triglav',
    'Grawe',
    'Sava',
    'Milenijum',
    'Globos'
  ],

  /** Google Maps place; add Yandex / directories as they are created. */
  sameAs: ['https://maps.app.goo.gl/6dzp4Nxh5zfv6geu5'] as string[],
} as const;

export const years = site.foundingYear ? new Date().getFullYear() - site.foundingYear : site.yearsFallback;

const addressQuery = encodeURIComponent(`${site.brand}, ${site.address.street}, ${site.address.city}`);
export const links = {
  tel: `tel:${site.phone.e164}`,
  mail: `mailto:${site.email}`,
  viber: `viber://chat?number=${encodeURIComponent(site.phone.e164)}`,
  whatsapp: `https://wa.me/${site.phone.e164.replace('+', '')}`,
  mapEmbed: site.geo
    ? `https://www.google.com/maps?q=${encodeURIComponent('BS INS Novi Sad')}&ll=${site.geo.lat},${site.geo.lng}&z=17&output=embed`
    : `https://www.google.com/maps?q=${addressQuery}&output=embed`,
  mapsProfile: site.mapsProfile,
  appleMaps: site.geo
    ? `https://maps.apple.com/?daddr=${site.geo.lat},${site.geo.lng}&q=${encodeURIComponent(site.brand)}`
    : `https://maps.apple.com/?q=${addressQuery}`,
};
