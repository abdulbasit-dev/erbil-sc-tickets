import { CLUB, HONOURS, TIMELINE } from '../data/club';

export default function Club() {
  return (
    <>
      <div className="wrap page-h">
        <div className="kur">{CLUB.kurdish} · {CLUB.arabic}</div>
        <h1>{CLUB.name}</h1>
        <p className="lead">
          Based in Erbil in the Kurdistan Region, Erbil SC plays in the Iraq Stars League, the top tier of Iraqi football. Its nicknames
          are {CLUB.nicknames.slice(0, -1).join(', ')} and {CLUB.nicknames.at(-1)}.
        </p>
      </div>
      <div className="wrap" style={{ paddingBottom: 60 }}>
        <div className="hon">
          {HONOURS.map((h) => (
            <div className="card" key={h.title}><b>{h.n}</b><h3>{h.title}</h3><p>{h.detail}</p></div>
          ))}
        </div>
        <h2 style={{ margin: '48px 0 20px', fontSize: 20 }}>Timeline</h2>
        <div className="tl">
          {TIMELINE.map(([y, t]) => <div key={y}><b>{y}</b><p>{t}</p></div>)}
        </div>
        <div className="grid2" style={{ marginTop: 48, alignItems: 'start' }}>
          <div className="card">
            <h3 className="card-h">Rivalries</h3>
            <p className="soft">Erbil's main rival is Duhok SC. Matches against Zakho SC are known as the "Kurdish derby", and there is a local derby with Peshmerga Hawler.</p>
          </div>
          <div className="card">
            <h3 className="card-h">Firsts</h3>
            <p className="soft">Erbil was the first Iraqi Premier League team to sign players from outside Iraq. The club also fields teams in many other sports.</p>
          </div>
        </div>
      </div>
    </>
  );
}
