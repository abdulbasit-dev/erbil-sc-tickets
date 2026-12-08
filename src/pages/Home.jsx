import { Link } from 'react-router-dom';
import Fixtures, { BuyButton } from '../components/Fixtures';
import { daysUntil, nextHome } from '../data/fixtures';
import { useLang } from '../i18n/LangContext';

export default function Home() {
  const { t, date, team, comp } = useLang();
  const m = nextHome();
  const stats = [['4×', 'stat.titles'], ['2×', 'stat.afc'], ['1968', 'stat.founded'], ['~25k', 'stat.cap']];
  const last = [[t('ls.posv'), 'ls.pos'], ['79', 'ls.pts'], ['23-10-5', 'ls.wdl'], ['26', 'ls.goals']];
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="kur">یانەی وەرزشیی هەولێر</div>
          <h1>
            {t('hero.pre') && <>{t('hero.pre')} </>}
            <span>{t('hero.hl')}</span>
            <br />
            {t('hero.post')}
          </h1>
          <p className="sub">{t('hero.sub')}</p>
          <div className="next">
            <div>
              <span className="tag">{t('nextIn', { n: daysUntil(m.date) })}</span>
              <div className="vs" style={{ marginTop: 10 }}>{t('clubUpper')} <i>{t('vs')}</i> {team(m.opp).toUpperCase()}</div>
              <div className="meta">{date(m.date)} · {t('stadium')} · {comp(m)}</div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <BuyButton fixture={m} />
              <Link className="btn" to="/matches">{t('allMatches')}</Link>
            </div>
          </div>
        </div>
      </div>

      <section>
        <div className="wrap stats">
          {stats.map(([b, k]) => <div className="stat" key={k}><b>{b}</b><span>{t(k)}</span></div>)}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>{t('upcoming')}</h2>
          <p className="lead">{t('upcomingLead')}</p>
          <Fixtures />
        </div>
      </section>

      <section>
        <div className="wrap grid2">
          <div>
            <span className="tag">{t('new')}</span>
            <h2 style={{ marginTop: 10 }}>{t('viewTitle')}</h2>
            <p className="lead">{t('viewLead')}</p>
            <div className="feat">
              {[1, 2, 3, 4].map((i) => <div key={i}><b>{t(`f${i}.t`)}</b>{t(`f${i}.d`)}</div>)}
            </div>
            <BuyButton fixture={m}>{t('open3d')}</BuyButton>
          </div>
          <div className="shot" />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>{t('lastSeason')}</h2>
          <p className="lead">{t('lastLead')}</p>
          <div className="stats">
            {last.map(([b, k]) => <div className="stat" key={k}><b>{b}</b><span>{t(k)}</span></div>)}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap grid2">
          <div className="card">
            <h2>{t('motherTitle')}</h2>
            <p className="soft">{t('motherText')}</p>
            <Link className="btn sm" to="/club">{t('history')}</Link>
          </div>
          <div className="card">
            <h2>{t('tipsTitle')}</h2>
            <ul className="soft list">
              <li>{t('tip1')}</li>
              <li>{t('tip2')}</li>
              <li>{t('tip3')}</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
