import { useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StadiumView from '../stadium/StadiumView';
import { useOrder } from '../context/OrderContext';
import { LangSwitch, useLang } from '../i18n/LangContext';

export default function Tickets() {
  const { target = 'tickets' } = useParams();
  const { match, startOrder } = useOrder();
  const { t, lang, date, team, comp } = useLang();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Keep the URL in step with the 3D view so seat links can be shared (#/tickets/seat-112-12-4).
  const onHash = useCallback((h) => navigate(h === 'tickets' ? '/tickets' : `/tickets/${h}`, { replace: true }), [navigate]);
  const onCheckout = useCallback((p) => { startOrder(p); navigate('/checkout'); }, [startOrder, navigate]);
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  return (
    <div id="tickets">
      <div id="tbar">
        <button className="btn sm" onClick={back}>{t('back')}</button>
        <div className="pill">
          {t('clubUpper')} {t('v')} {team(match.opp).toUpperCase()}
          <small>{date(match.date)} · {comp(match, true)}</small>
        </div>
        <LangSwitch compact />
      </div>
      <StadiumView target={target} match={match} lang={lang} building={t('building')} onCheckout={onCheckout} onHash={onHash} />
    </div>
  );
}
