import { Link } from 'react-router-dom';
import Fixtures, { BuyButton } from '../components/Fixtures';
import { daysUntil, nextHome } from '../data/fixtures';
import { CLUB, LAST_SEASON } from '../data/club';

export default function Home() {
  const m = nextHome();
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="kur">{CLUB.kurdish}</div>
          <h1>The <span>Yellow Castle</span><br />is waiting.</h1>
          <p className="sub">
            Erbil Sports Club, founded in 1968: four-time champions of Iraq and twice finalists in the AFC Cup. Pick your exact seat at
            Franso Hariri Stadium in 3D, then check out in under a minute.
          </p>
          <div className="next">
            <div>
              <span className="tag">Next home match · in {daysUntil(m.date)} days</span>
              <div className="vs" style={{ marginTop: 10 }}>ERBIL SC <i>VS</i> {m.opp.toUpperCase()}</div>
              <div className="meta">{m.day} · Franso Hariri Stadium · {m.comp}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <BuyButton fixture={m} />
              <Link className="btn" to="/matches">All matches</Link>
            </div>
          </div>
        </div>
      </div>

      <section>
        <div className="wrap stats">
          <div className="stat"><b>4×</b><span>Iraqi league champions</span></div>
          <div className="stat"><b>2×</b><span>AFC Cup finalists (2012, 2014)</span></div>
          <div className="stat"><b>1968</b><span>Founded on 3 November</span></div>
          <div className="stat"><b>~25k</b><span>Franso Hariri Stadium capacity</span></div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>Upcoming matches</h2>
          <p className="lead">Tickets are on sale for every home match at Franso Hariri Stadium.</p>
          <Fixtures />
        </div>
      </section>

      <section>
        <div className="wrap grid2">
          <div>
            <span className="tag">New</span>
            <h2 style={{ marginTop: 10 }}>See your view before you buy</h2>
            <p className="lead">Fly through a 3D model of the stadium, check the view from any seat and book seats next to each other.</p>
            <div className="feat">
              <div><b>View from your seat</b>Drag to look around before you pay</div>
              <div><b>Seats together</b>Book 1–6 seats side by side</div>
              <div><b>Route to your seat</b>From your gate to your row</div>
              <div><b>Accessible seating</b>Wheelchair spaces and step-free routes</div>
            </div>
            <BuyButton fixture={m}>Open 3D seat map</BuyButton>
          </div>
          <div className="shot" />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>Last season</h2>
          <p className="lead">Erbil finished 3rd in the 2025–26 Iraq Stars League.</p>
          <div className="stats">
            {LAST_SEASON.map(([b, s]) => <div className="stat" key={s}><b>{b}</b><span>{s}</span></div>)}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap grid2">
          <div className="card">
            <h2>The Mother Club</h2>
            <p className="soft">
              Erbil SC spent decades in regional and lower leagues before rising to the top of Iraqi football in the 2000s. In 2007 they
              became the first Kurdish club to win the Iraqi league, and they kept the title for the next two seasons. They won it again
              in 2011–12, losing only one match.
            </p>
            <Link className="btn sm" to="/club">Club history →</Link>
          </div>
          <div className="card">
            <h2>Matchday tips</h2>
            <ul className="soft" style={{ paddingLeft: 18, margin: '10px 0 0' }}>
              <li>Your e-ticket shows your gate. Use the in-app route to get from the gate to your row.</li>
              <li>Arrive early for security checks on big matches.</li>
              <li>Wheelchair spaces are in the front row of the lower tier, with companion seats next to them.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
