import { useEffect, useState } from 'react';

export const TABS = ['home', 'services', 'faq', 'contact'] as const;
export type Tab = (typeof TABS)[number];

const fromHash = (): Tab => {
  const id = window.location.hash.slice(1);
  return (TABS as readonly string[]).includes(id) ? (id as Tab) : 'home';
};

/**
 * Active tab lives in the URL hash (#services, #faq, #contact), so back/forward
 * and shared links work. The prerendered HTML always shows the home tab.
 */
export function useTab(): Tab {
  const [tab, setTab] = useState<Tab>('home');

  useEffect(() => {
    const sync = () => {
      setTab(fromHash());
      window.scrollTo(0, 0);
    };
    setTab(fromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return tab;
}
