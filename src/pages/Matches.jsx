import Fixtures from '../components/Fixtures';
import { money, PRICES } from '../data/fixtures';

export default function Matches() {
  return (
    <>
      <div className="wrap page-h">
        <h1>Matches & tickets</h1>
        <p className="lead">2026–27 season · Iraq Stars League and Gulf Club Champions League</p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <Fixtures />
        <h2 style={{ marginTop: 48, fontSize: 20 }}>Ticket prices (demo)</h2>
        <table className="t">
          <thead><tr><th>Area</th><th>Per match</th><th>Season ticket (19 home matches)</th></tr></thead>
          <tbody>
            {PRICES.map(([area, p]) => (
              <tr key={area}><td>{area}</td><td>{money(p)}</td><td>{money(Math.round((p * 19 * 0.8) / 1000) * 1000)}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="meta">Prices are examples for this demo and are not official club prices. Season tickets are priced at 20% off 19 single matches.</p>
      </div>
    </>
  );
}
