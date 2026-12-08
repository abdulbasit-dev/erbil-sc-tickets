import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import QrCode from '../components/QrCode';

export default function Confirmation() {
  const { order } = useOrder();
  const navigate = useNavigate();
  if (!order?.paid) return <Navigate to="/checkout" replace />;
  const o = order;
  return (
    <>
      <div className="wrap page-h">
        <span className="tag">Payment confirmed (demo)</span>
        <h1 style={{ marginTop: 12 }}>You're going to the match!</h1>
        <p className="lead">
          Order <b style={{ color: 'var(--tx)' }}>{o.id}</b> · {o.match.day} · Erbil SC v {o.match.opp}
          <br />Paid with {o.pm}. {o.email && `A receipt would be sent to ${o.email}.`}
        </p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <div className="tix">
          {o.items.map((i) => (
            <div className="tk" key={i.key}>
              <div className="l">
                <h3>ERBIL SC v {o.match.opp.toUpperCase()}</h3>
                <div style={{ fontSize: 12 }}>{o.match.day}{o.season && ' · Season ticket'}</div>
                <div className="g">
                  {i.box ? (
                    <><span>Box<b>{i.box}</b></span><span>Guests<b>{i.guests}</b></span></>
                  ) : (
                    <><span>Section<b>{i.section}</b></span><span>Row<b>{i.row}</b></span><span>Seat<b>{i.seat}</b></span></>
                  )}
                  <span>Gate<b>{i.gate}</b></span>
                  <span>Stand<b>{i.stand}</b></span>
                </div>
                {!i.box && (
                  <button className="btn sm" style={{ marginTop: 12, background: '#111', color: '#fff' }} onClick={() => navigate(`/tickets/route-${i.key}`)}>
                    Show route to seat
                  </button>
                )}
              </div>
              <div className="r">
                <QrCode value={`${o.id}-${i.key}`} />
                <small>Demo ticket, not valid for entry</small>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn y" to="/">Back to home</Link>
          <Link className="btn" to="/matches">Buy for another match</Link>
        </div>
      </div>
    </>
  );
}
