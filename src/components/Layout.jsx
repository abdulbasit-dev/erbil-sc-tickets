import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Crest from './Crest';

export function DemoBanner() {
  return <div className="demo">Unofficial concept demo · not affiliated with or endorsed by Erbil SC · tickets and payments are simulated</div>;
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const link = ({ isActive }) => (isActive ? 'on' : undefined);
  return (
    <>
      <DemoBanner />
      <header className="nav">
        <div className="wrap">
          <Link className="brand" to="/">
            <Crest size={30} />
            <span>
              ERBIL SC<small>Tickets · Franso Hariri Stadium</small>
            </span>
          </Link>
          <nav className="links">
            <NavLink to="/" end className={link}>Home</NavLink>
            <NavLink to="/matches" className={link}>Matches</NavLink>
            <NavLink to="/club" className={link}>Club</NavLink>
            <NavLink to="/stadium" className={link}>Stadium</NavLink>
          </nav>
          <Link className="btn y sm" to="/tickets">Tickets</Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div className="wrap">
          <div>
            <Crest size={26} />
            <p style={{ maxWidth: 520 }}>
              This is an unofficial concept site built to demonstrate 3D seat selection and checkout. It is not affiliated with
              Erbil SC. No real tickets are sold and no payments are processed.
            </p>
          </div>
          <div>
            Club facts from public sources:
            <br />
            Wikipedia, FotMob, BeSoccer, BetExplorer, Football Kit Archive.
            <br />
            Fixtures as of 28 Nov 2026.
          </div>
        </div>
      </footer>
    </>
  );
}
