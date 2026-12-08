import Fixtures from '../components/Fixtures';
import { PRICES } from '../data/fixtures';
import { useLang } from '../i18n/LangContext';

export default function Matches() {
  const { t, money } = useLang();
  return (
    <>
      <div className="wrap page-h">
        <h1>{t('matchesTitle')}</h1>
        <p className="lead">{t('matchesLead')}</p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <Fixtures />
        <h2 style={{ marginTop: 48, fontSize: 20 }}>{t('pricesTitle')}</h2>
        <table className="t">
          <thead><tr><th>{t('area')}</th><th>{t('perMatch')}</th><th>{t('seasonCol')}</th></tr></thead>
          <tbody>
            {PRICES.map(([k, p]) => (
              <tr key={k}><td>{t(k)}</td><td>{money(p)}</td><td>{money(Math.round((p * 19 * 0.8) / 1000) * 1000)}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="meta">{t('pricesNote')}</p>
      </div>
    </>
  );
}
