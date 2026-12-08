import { BuyButton } from '../components/Fixtures';
import { nextHome } from '../data/fixtures';
import { useLang } from '../i18n/LangContext';

export default function Stadium() {
  const { t } = useLang();
  return (
    <>
      <div className="wrap page-h">
        <h1>{t('stadium')}</h1>
        <p className="lead">{t('stadiumLead')}</p>
      </div>
      <div className="wrap grid2" style={{ paddingBottom: 60, alignItems: 'start' }}>
        <div className="shot" />
        <div className="card">
          <h3 className="card-h">{t('howTitle')}</h3>
          <ul className="soft list" style={{ margin: 0 }}>
            <li>{t('how1')}</li>
            <li>{t('how2')}</li>
            <li>{t('how3')}</li>
          </ul>
          <p className="note" style={{ marginTop: 14 }}>{t('modelNote')}</p>
          <BuyButton fixture={nextHome()}>{t('open3d')}</BuyButton>
        </div>
      </div>
    </>
  );
}
