import { useEffect, useRef, useState } from 'react';
import { getRoot, getStadium, handlers, stadiumApi } from './store';
import '../styles/stadium.css';

export default function StadiumView({ target, match, onCheckout, onHash }) {
  const ref = useRef(null);
  const [loading, setLoading] = useState(!stadiumApi());

  useEffect(() => {
    handlers.onCheckout = onCheckout;
    handlers.onHash = onHash;
  }, [onCheckout, onHash]);

  useEffect(() => {
    const root = getRoot();
    ref.current.appendChild(root);
    let alive = true;
    getStadium().then((api) => {
      if (!alive) return;
      setLoading(false);
      api.resume();
    });
    return () => {
      alive = false;
      stadiumApi()?.pause();
      root.remove();
    };
  }, []);

  useEffect(() => {
    getStadium().then((api) => api.setMatch({ opp: match.opp.toUpperCase(), kick: match.day.toUpperCase(), code: match.code }));
  }, [match]);

  useEffect(() => {
    getStadium().then((api) => api.open(target));
  }, [target]);

  return (
    <>
      <div ref={ref} />
      {loading && (
        <div className="overlay" style={{ background: '#050307' }}>
          <div>
            <div className="spin" />
            <div className="meta">Building the stadium…</div>
          </div>
        </div>
      )}
    </>
  );
}
