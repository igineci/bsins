import { sr } from './sr';
import { en } from './en';
import { ru } from './ru';
import type { Dictionary } from './types';

export const LANGS = ['sr', 'en', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
export type Page = 'home' | 'privacy';

export const DEFAULT_LANG: Lang = 'sr';

export const dictionaries: Record<Lang, Dictionary> = { sr, en, ru };

export const langLabels: Record<Lang, { short: string; name: string }> = {
  sr: { short: 'SR', name: 'Srpski' },
  en: { short: 'EN', name: 'English' },
  ru: { short: 'RU', name: 'Русский' },
};

/** Public URL path for every page in every language. */
export const routes: Record<Lang, Record<Page, string>> = {
  sr: { home: '/', privacy: '/privatnost' },
  en: { home: '/en', privacy: '/en/privacy' },
  ru: { home: '/ru', privacy: '/ru/privacy' },
};

export const allPages = LANGS.flatMap((lang) =>
  (Object.keys(routes[lang]) as Page[]).map((page) => ({ lang, page, path: routes[lang][page] })),
);

export function resolveRoute(pathname: string): { lang: Lang; page: Page } | null {
  const clean = pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/';
  const match = allPages.find((p) => p.path === clean);
  return match ? { lang: match.lang, page: match.page } : null;
}

/** Replace {placeholders} in a dictionary string. */
export function tpl(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}
