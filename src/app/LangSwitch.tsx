import { useT } from '../content/i18n';
import { store, useStore } from '../state/store';
import type { Locale } from '../state/types';

const NAMES: [Locale, string][] = [['en', 'EN'], ['hi', 'हिन्दी'], ['gu', 'ગુજરાતી']];

export function LangSwitch() {
  const t = useT();
  const locale = useStore((s) => s.locale);
  return (
    <div className="lang" role="group" aria-label={t('ui.language')}>
      {NAMES.map(([id, name]) => (
        <button key={id} lang={id} className="btn small" aria-pressed={locale === id} onClick={() => store.set({ locale: id })}>
          {name}
        </button>
      ))}
    </div>
  );
}
