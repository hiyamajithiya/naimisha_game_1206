import en from './locales/en.json';
import hi from './locales/hi.json';
import gu from './locales/gu.json';
import type { Locale } from '../state/types';
import { useStore } from '../state/store';

export const TABLES: Record<Locale, Record<string, string>> = { en, hi, gu };

export function t(key: string, locale: Locale): string {
  const v = TABLES[locale][key];
  if (v) return v;
  console.warn(`[i18n] missing ${locale}:${key}`);
  return TABLES.en[key] ?? key;
}

export function useT() {
  const locale = useStore((s) => s.locale);
  return (key: string) => t(key, locale);
}
