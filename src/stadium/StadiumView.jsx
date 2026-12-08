import { useEffect, useRef, useState } from 'react';
import { getRoot, getStadium, handlers, stadiumApi } from './store';
import '../styles/stadium.css';
import { formatDate } from '../i18n/site';

export default function StadiumView({ target, match, lang, building, onCheckout, onHash }) {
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
    getStadium(lang).then((api) => {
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
    // Stadium signs and the big screens stay in English, like the fascia branding.
    getStadium().then((api) => api.setMatch({ opp: match.opp.toUpperCase(), kick: formatDate(match.date, 'en').toUpperCase(), code: match.code }));
  }, [match]);

  useEffect(() => {
    getStadium(lang).then((api) => api.setLang(lang));
  }, [lang]);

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
            <div className="meta">{building}</div>
          </div>
        </div>
      )}
    </>
  );
}
