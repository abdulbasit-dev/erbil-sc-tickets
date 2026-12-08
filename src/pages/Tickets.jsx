import { useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StadiumView from '../stadium/StadiumView';
import { useOrder } from '../context/OrderContext';

export default function Tickets() {
  const { target = 'tickets' } = useParams();
  const { match, startOrder } = useOrder();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Keep the URL in step with the 3D view so seat links can be shared (#/tickets/seat-112-12-4).
  const onHash = useCallback((h) => navigate(h === 'tickets' ? '/tickets' : `/tickets/${h}`, { replace: true }), [navigate]);
  const onCheckout = useCallback((p) => { startOrder(p); navigate('/checkout'); }, [startOrder, navigate]);
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  return (
    <div id="tickets">
      <div id="tbar">
        <button className="btn sm" onClick={back} style={{ background: 'rgba(12,10,6,.82)' }}>← Back</button>
        <div className="pill">
          ERBIL SC V {match.opp.toUpperCase()}
          <small>{match.day} · {match.comp.split(' · ')[0]}</small>
        </div>
      </div>
      <StadiumView target={target} match={match} onCheckout={onCheckout} onHash={onHash} />
    </div>
  );
}
