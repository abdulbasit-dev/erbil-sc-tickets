import { useNavigate } from 'react-router-dom';
import { upcoming } from '../data/fixtures';
import { useOrder } from '../context/OrderContext';

export function BuyButton({ fixture, children = 'Buy tickets', className = 'btn y' }) {
  const { setMatch } = useOrder();
  const navigate = useNavigate();
  return (
    <button className={className} onClick={() => { setMatch(fixture); navigate('/tickets'); }}>
      {children}
    </button>
  );
}

export default function Fixtures() {
  return (
    <>
      <div className="fx">
        {upcoming().map((f) => (
          <div className="fxr" key={f.id}>
            <div className="d">
              {f.day}
              <small>Kick-off time TBC</small>
            </div>
            <div className="t">
              {f.home ? <>Erbil SC <span className="mu">v</span> {f.opp}</> : <>{f.opp} <span className="mu">v</span> Erbil SC</>}
              <small>
                <span className={'tag' + (f.home ? '' : ' a')}>{f.home ? 'Home' : 'Away'}</span> {f.comp}
              </small>
            </div>
            <div>{f.home ? <BuyButton fixture={f} className="btn y sm" /> : <span className="meta">Away match</span>}</div>
          </div>
        ))}
      </div>
      <p className="meta" style={{ marginTop: 12 }}>
        Dates from public fixture listings as of 28 Nov 2026. Fixtures and kick-off times can change, so check the club's
        official channels.
      </p>
    </>
  );
}
