import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { dictionaries, tpl, type Lang, type Page } from './index';
import { years } from '../config/site';
import type { Dictionary } from './types';

interface I18nValue {
  lang: Lang;
  page: Page;
  d: Dictionary;
  /** Fills shared placeholders such as {years}. */
  t: (text: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ lang, page, children }: { lang: Lang; page: Page; children: ReactNode }) {
  const value = useMemo<I18nValue>(
    () => ({ lang, page, d: dictionaries[lang], t: (text) => tpl(text, { years }) }),
    [lang, page],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
