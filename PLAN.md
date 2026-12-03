# BS INS — plan izgradnje i status

One-pager za agenciju za zastupanje u osiguranju (Boris Stupar, Novi Sad).
Jezici: srpski (ekavica, latinica, podrazumevani), engleski, ruski. Bez logina i CMS-a.

## Komande

```bash
npm run dev        # lokalni razvoj (forma ne radi — /api postoji samo na Vercelu ili uz `vercel dev`)
npm run build      # typecheck → client build → SSR build → prerender HTML + sitemap
npm run preview    # pregled produkcijskog builda na http://localhost:4173
npm run assets     # ponovo generiše logo varijante, favicon i OG sliku iz assets-src/logo.png
```

## Arhitektura (odluke)

| Tema | Odluka | Zašto |
|---|---|---|
| Rute | `/` (sr), `/en`, `/ru`, `+ /privatnost`, `/en/privacy`, `/ru/privacy` | Jedan URL po jeziku = čist hreflang |
| Render | Vite SSR build + `scripts/prerender.ts` → stvarni HTML fajlovi | Crawleri vide sadržaj; nema SPA 404 |
| i18n | Tipizirani rečnici (`src/i18n/*.ts`), `sr.ts` je izvor oblika | Fali ključ u prevodu → build pada |
| Poslovni podaci | `src/config/site.ts` | Jedno mesto za izmene; `null` = sakriveno |
| Fontovi | Playfair Display (naslovi) + Manrope (tekst), self-hosted preko @fontsource | latin-ext (č ć š ž đ) + ćirilica. Cormorant Garamond odbačen: loše pozicionirane kvačice |
| Tema | `prefers-color-scheme` + ručni toggle, inline skripta pre prvog iscrtavanja | Bez bljeska pogrešne teme |
| Logo tamna tema | `scripts/assets.ts` prebojava navy → bjelokosna (alpha sačuvan) | Klijent nema dark verziju |
| Forma | `api/contact.ts` (Vercel Function) → Resend REST API | Ključ ostaje na serveru, mejl sa domena, Reply-To = klijent |
| Spam | Honeypot + minimalno vreme popunjavanja | Turnstile dodati tek ako spam postane problem |
| Mapa | Google Maps embed tek na klik (fasada) + linkovi za navigaciju | Bez kolačića pre klika → nema cookie banera; brže |
| Analitika | `@vercel/analytics` + `@vercel/speed-insights`, eventi: phone/viber/email/form/directions | Bez kolačića. Custom eventi se vide samo na Pro planu |
| Jezik posetioca | Diskretan baner, bez auto-redirecta | Redirect po Accept-Language šteti indeksiranju |

## Problem refresh-a / deploya — rešenje

1. **404 pri refresh-u `/en`**: svaka ruta je stvaran fajl (`en.html`, `en/privacy.html`), a `vercel.json` ima
   `cleanUrls: true`, `trailingSlash: false`. Nepostojeće adrese dobijaju `404.html` sa pravim 404 statusom.
   Namerno **nema** catch-all rewrite-a na `index.html`, jer bi to proizvelo "soft 404" i duplikat sadržaj.
   (Lokalni `vite preview` ima svoj SPA fallback i za nepostojeće rute vraća 200. Na Vercelu proveriti 404.)
2. **Stari tab posle novog deploya** (hash chunk više ne postoji): `vite:preloadError` → jedan automatski reload,
   najviše jednom u 30 s (zaštita od petlje). HTML se ne kešira, `/assets/*` je `immutable`.

## SEO checklist

- [x] Prerenderovan HTML po jeziku, `<html lang>`, jedinstven title/description
- [x] Canonical + hreflang (sr, en, ru, x-default)
- [x] JSON-LD `InsuranceAgency` (samo poznate činjenice) + `FAQPage`
- [x] `sitemap.xml` sa hreflang alternativama, `robots.txt`
- [x] OG/Twitter kartice, OG slika 1200×630
- [x] Privatnost: `noindex, follow`
- [ ] Prevodi EN/RU: pregled izvornog govornika
- [ ] Posle lansiranja: Google Search Console (sitemap), Bing Webmaster Tools, Yandex Webmaster
- [x] **Google Maps mesto** "BS INS Novi Sad" postoji → povezano kao sameAs; Boris treba da u profilu upiše adresu sajta
- [ ] Apple Business Connect, Yandex Karte
- [ ] NAP konzistentnost u imenicima (11811.rs, navidiku.rs, Cylex…)
- [ ] Posle 4–6 nedelja: analiza upita u Search Console, dorada tekstova

## Čeka odgovore od Borisa (`TODO(Boris)` u kodu)

- [x] Pun naziv, MB 68695520, PIB 115858275, NBS G. br. 5725 (17.07.2026) — iz APR/NBS rešenja
- [ ] Godina od kada Boris radi u osiguranju → `foundingYear` (agencija registrovana 29.07.2026; "20 godina" je lično iskustvo)
- [ ] Spisak osiguravača iz PUI dokumenta (stigla su samo APR/NBS rešenja); logoi samo uz dozvolu svake kuće
- [x] Bez radnog vremena; prijem stranaka uz najavu
- [x] Viber i WhatsApp na mobilnom (privremeno, dok ne uzme firmski broj)
- [x] Govori engleski
- [ ] Usluge koje želi da istakne → redosled u rečnicima
- [x] Fotografija → kartica u tabu Kontakt
- [ ] Potvrditi formulaciju FAQ "Da li je preko agencije skuplje?"
- [x] Poštanski broj i koordinate (Nominatim: 21000, 45.27099 / 19.78062) — potvrditi sa Borisom da je pin na pravom mestu

## Lansiranje (kada drug preda domen)

1. Vercel projekat (Framework: Vite; ostalo čita iz `vercel.json`). **Komercijalni sajt → Pro plan/tim** (Hobby je samo za nekomercijalne).
2. Domen `bsins.rs` + `www` → redirect na apex.
3. Resend: verifikovati `bsins.rs` (SPF/DKIM DNS zapisi), napraviti API ključ.
   Env: `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` (vidi `.env.example`).
   Pre verifikacije domena: `CONTACT_FROM="BS INS <onboarding@resend.dev>"` (šalje samo na mejl vlasnika Resend naloga).
4. Uključiti Web Analytics i Speed Insights u Vercel dashboardu.
5. Test: forma na sva 3 jezika, `/nepostoji` → 404, refresh na `/en`, Lighthouse, Rich Results Test, hreflang validator.

## Kasnije / opciono

- Ćirilična verzija (`/sr-cyrl`?), tek ako bude potrebe
- CSP header (zahteva hash za inline theme skriptu)
- Cloudflare Turnstile ako se pojavi spam
- Kratki članci (npr. "Osiguranje za boravak u Srbiji") za long-tail SEO na RU/EN
