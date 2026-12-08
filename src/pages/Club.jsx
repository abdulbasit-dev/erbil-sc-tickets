import { useLang } from '../i18n/LangContext';

const TIMELINE = [['1968', 't1968'], ['2007', 't2007'], ['2008–09', 't2009'], ['2012', 't2012'], ['2014', 't2014'], ['2025–26', 't2026']];

export default function Club() {
  const { t } = useLang();
  return (
    <>
      <div className="wrap page-h">
        <div className="kur">یانەی وەرزشیی هەولێر · نادي أربيل الرياضي</div>
        <h1>{t('clubName')}</h1>
        <p className="lead">{t('clubLead')}</p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <div className="hon">
          {[[4, 'h1'], [2, 'h2'], [3, 'h3']].map(([n, k]) => (
            <div className="card" key={k}><b>{n}</b><h3>{t(`${k}.t`)}</h3><p>{t(`${k}.d`)}</p></div>
          ))}
        </div>
        <h2 style={{ margin: '48px 0 20px', fontSize: 20 }}>{t('timeline')}</h2>
        <div className="tl">
          {TIMELINE.map(([y, k]) => <div key={k}><b dir="ltr">{y}</b><p>{t(k)}</p></div>)}
        </div>
        <div className="grid2" style={{ marginTop: 48, alignItems: 'start' }}>
          <div className="card"><h3 className="card-h">{t('rivalries')}</h3><p className="soft">{t('rivalriesText')}</p></div>
          <div className="card"><h3 className="card-h">{t('firsts')}</h3><p className="soft">{t('firstsText')}</p></div>
        </div>
      </div>
    </>
  );
}
