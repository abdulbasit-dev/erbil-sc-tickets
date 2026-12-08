import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import QrCode from '../components/QrCode';
import { useLang } from '../i18n/LangContext';

export default function Confirmation() {
  const { order } = useOrder();
  const { t, date, team } = useLang();
  const navigate = useNavigate();
  if (!order?.paid) return <Navigate to="/checkout" replace />;
  const o = order;
  const pm = o.pm === 'Card' ? t('card') : o.pm;
  return (
    <>
      <div className="wrap page-h">
        <span className="tag">{t('confirmed')}</span>
        <h1 style={{ marginTop: 12 }}>{t('going')}</h1>
        <p className="lead">
          {t('order')} <b style={{ color: 'var(--tx)' }} dir="ltr">{o.id}</b> · {date(o.match.date)} · {t('club')} {t('v')} {team(o.match.opp)}
          <br />{t('paidWith', { pm })} {o.email && t('receipt', { email: o.email })}
        </p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <div className="tix">
          {o.items.map((i) => (
            <div className="tk" key={i.key}>
              <div className="l">
                <h3>{t('clubUpper')} {t('v')} {team(o.match.opp).toUpperCase()}</h3>
                <div style={{ fontSize: 12 }}>{date(o.match.date)}{o.season && ' · ' + t('seasonT')}</div>
                <div className="g">
                  {i.box ? (
                    <><span>{t('box')}<b>{i.box}</b></span><span>{t('guests')}<b>{i.guests}</b></span></>
                  ) : (
                    <><span>{t('section')}<b>{i.section}</b></span><span>{t('row')}<b>{i.row}</b></span><span>{t('seat')}<b>{i.seat}</b></span></>
                  )}
                  <span>{t('gate')}<b>{i.gate}</b></span>
                  <span>{t('stand')}<b>{t(i.stand)}</b></span>
                </div>
                {!i.box && (
                  <button className="btn sm dark" onClick={() => navigate(`/tickets/route-${i.key}`)}>{t('route')}</button>
                )}
              </div>
              <div className="r">
                <QrCode value={`${o.id}-${i.key}`} />
                <small>{t('notValid')}</small>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn y" to="/">{t('backHome')}</Link>
          <Link className="btn" to="/matches">{t('another')}</Link>
        </div>
      </div>
    </>
  );
}
