import { useNavigate } from 'react-router-dom';
import { upcoming } from '../data/fixtures';
import { useOrder } from '../context/OrderContext';
import { useLang } from '../i18n/LangContext';

export function BuyButton({ fixture, children, className = 'btn y' }) {
  const { setMatch } = useOrder();
  const { t } = useLang();
  const navigate = useNavigate();
  return (
    <button className={className} onClick={() => { setMatch(fixture); navigate('/tickets'); }}>
      {children ?? t('buy')}
    </button>
  );
}

export default function Fixtures() {
  const { t, date, team, comp } = useLang();
  return (
    <>
      <div className="fx">
        {upcoming().map((f) => (
          <div className="fxr" key={f.id}>
            <div className="d">
              {date(f.date)}
              <small>{t('kickTbc')}</small>
            </div>
            <div className="t">
              {f.home ? <>{t('club')} <span className="mu">{t('v')}</span> {team(f.opp)}</> : <>{team(f.opp)} <span className="mu">{t('v')}</span> {t('club')}</>}
              <small>
                <span className={'tag' + (f.home ? '' : ' a')}>{t(f.home ? 'home' : 'away')}</span> {comp(f)}
              </small>
            </div>
            <div>{f.home ? <BuyButton fixture={f} className="btn y sm" /> : <span className="meta">{t('awayMatch')}</span>}</div>
          </div>
        ))}
      </div>
      <p className="meta" style={{ marginTop: 12 }}>{t('fixturesNote')}</p>
    </>
  );
}
