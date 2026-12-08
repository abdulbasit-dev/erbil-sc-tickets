import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CURRENCY, LANGS, S, TEAMS, compName, formatDate } from './site';

const LangContext = createContext(null);
export const isolateRanges = (s) => s.replace(/\d+[–-]\d+(?:[–-]\d+)?/g, (m) => '\u2066' + m + '\u2069');

function detect() {
  try {
    const saved = localStorage.getItem('lang');
    if (S[saved]) return saved;
  } catch {}
  const n = (navigator.language || '').toLowerCase();
  if (n.startsWith('ckb') || n.startsWith('ku')) return 'ckb';
  if (n.startsWith('ar')) return 'ar';
  return 'en';
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(detect);

  useEffect(() => {
    const { dir } = LANGS.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem('lang', lang);
    } catch {}
  }, [lang]);

  const value = useMemo(() => {
    const fill = (k, v = {}) => (S[lang][k] ?? S.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
    // In right-to-left text, keep ranges like 2006–07 in reading order.
    const t = lang === 'en' ? fill : (k, v) => isolateRanges(fill(k, v));
    return {
      lang,
      setLang,
      t,
      money: (n) => CURRENCY[lang](Math.round(n).toLocaleString('en-US')),
      date: (iso) => formatDate(iso, lang),
      team: (name) => (lang === 'en' ? name : TEAMS[name]?.[lang] ?? name),
      comp: (f, short) => compName(f, lang, short),
    };
  }, [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function LangSwitch({ compact }) {
  const { lang, setLang, t } = useLang();
  return (
    <div className={'langs' + (compact ? ' compact' : '')} role="group" aria-label={t('language')}>
      {LANGS.map((l) => (
        <button key={l.code} className={l.code === lang ? 'on' : ''} onClick={() => setLang(l.code)} lang={l.code}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
