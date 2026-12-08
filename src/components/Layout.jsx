import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Crest from './Crest';
import { LangSwitch, useLang } from '../i18n/LangContext';

export default function Layout() {
  const { pathname } = useLocation();
  const { t } = useLang();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const link = ({ isActive }) => (isActive ? 'on' : undefined);
  return (
    <>
      <div className="demo">{t('demo')}</div>
      <header className="nav">
        <div className="wrap">
          <Link className="brand" to="/">
            <Crest size={30} />
            <span>
              {t('clubUpper')}
              <small>{t('brandSub')}</small>
            </span>
          </Link>
          <nav className="links">
            <NavLink to="/" end className={link}>{t('nav.home')}</NavLink>
            <NavLink to="/matches" className={link}>{t('nav.matches')}</NavLink>
            <NavLink to="/club" className={link}>{t('nav.club')}</NavLink>
            <NavLink to="/stadium" className={link}>{t('nav.stadium')}</NavLink>
          </nav>
          <LangSwitch />
          <Link className="btn y sm" to="/tickets">{t('nav.tickets')}</Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div className="wrap">
          <div>
            <Crest size={26} />
            <p style={{ maxWidth: 520 }}>{t('footer')}</p>
          </div>
          <div>
            {t('sources')}
            <br />
            Wikipedia, FotMob, BeSoccer, BetExplorer, Football Kit Archive.
            <br />
            {t('asOf')}
          </div>
        </div>
      </footer>
    </>
  );
}
