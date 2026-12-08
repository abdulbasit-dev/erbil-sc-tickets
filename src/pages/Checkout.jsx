import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { BOOKING_FEE } from '../data/fixtures';
import { useLang } from '../i18n/LangContext';

const METHODS = ['FIB', 'FastPay', 'ZainCash', 'Card'];

function HoldTimer({ expires, onExpire }) {
  const { t } = useLang();
  const [left, setLeft] = useState(() => Math.max(0, Math.round((expires - Date.now()) / 1000)));
  useEffect(() => {
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((expires - Date.now()) / 1000));
      setLeft(l);
      if (!l) {
        clearInterval(id);
        onExpire();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [expires, onExpire]);
  return <div className="timer">{t('held', { t: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })}</div>;
}

function validate(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'err.name';
  if (!/^(\+?964|0)?7\d{9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'err.phone';
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'err.email';
  if (!f.terms) e.terms = 'err.terms';
  return e;
}

// Order lines come from the 3D picker with English tier and stand names; translate them here.
export function useItemText() {
  const { t } = useLang();
  return {
    line: (i) =>
      i.box ? t('boxLine', { box: i.box, n: i.guests }) : t('seatLine', { tier: t(i.tier), sec: i.section, row: i.row, seat: i.seat }),
    sub: (i) => t('standLine', { stand: t(i.stand), gate: i.gate }) + (i.view ? ' · ' + t('viewScore', { v: i.view }) : ''),
  };
}

export default function Checkout() {
  const { order, expire, pay } = useOrder();
  const { t, money, date, team } = useLang();
  const item = useItemText();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', pm: 'FIB', terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);

  if (!order || order.paid) {
    return (
      <div className="wrap page-h" style={{ paddingBottom: 80 }}>
        <h1>{t('checkout')}</h1>
        <p className="lead">{t(order?.paid ? 'alreadyPaid' : 'empty')}</p>
        <Link className="btn y" to={order?.paid ? '/confirmation' : '/tickets'}>{t(order?.paid ? 'viewTickets' : 'chooseSeats')}</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const pmName = (v) => (v === 'Card' ? t('card') : v);
  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(t('redirecting', { pm: pmName(form.pm) }));
    setTimeout(() => setBusy(t('confirming')), 1100);
    setTimeout(() => {
      pay({ pm: form.pm, email: form.email, name: form.name });
      navigate('/confirmation');
    }, 2300);
  };
  const err = (k) => <div className="err">{errors[k] && t(errors[k])}</div>;

  return (
    <>
      <div className="wrap page-h"><h1>{t('checkout')}</h1></div>
      <div className="wrap co">
        <form onSubmit={submit} noValidate>
          <div className="card">
            <h3>{t('details')}</h3>
            <label className="f">{t('name')}<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
            {err('name')}
            <label className="f">{t('phone')}<input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="0750 123 4567" dir="ltr" /></label>
            {err('phone')}
            <label className="f">{t('email')}<input type="email" value={form.email} onChange={set('email')} autoComplete="email" dir="ltr" /></label>
            {err('email')}
          </div>
          <div className="card">
            <h3>{t('payMethod')}</h3>
            <div className="pay">
              {METHODS.map((v) => (
                <label key={v}>
                  <input type="radio" name="pm" value={v} checked={form.pm === v} onChange={set('pm')} />
                  <span>{pmName(v)}<small>{t('pm.' + v)}</small></span>
                </label>
              ))}
            </div>
            <p className="note" style={{ margin: '14px 0 0' }}>{t('payNote')}</p>
          </div>
          <label className="terms"><input type="checkbox" checked={form.terms} onChange={set('terms')} /> {t('terms')}</label>
          {err('terms')}
          <button className="btn y" style={{ width: '100%', padding: 15 }} type="submit">{t('pay', { total: money(order.total) })}</button>
        </form>

        <aside>
          <div className="card">
            <HoldTimer expires={order.expires} onExpire={expire} />
            <h3>{t('summary')}</h3>
            <div className="meta" style={{ marginBottom: 10 }}>
              <b style={{ color: 'var(--tx)' }}>{t('club')} {t('v')} {team(order.match.opp)}</b>
              <br />{date(order.match.date)} · {t('stadium')}
              {order.season && <><br /><span className="tag">{t('seasonTag')}</span></>}
            </div>
            {order.items.map((i) => (
              <div className="sumr" key={i.key}>
                <span>{item.line(i)}<br /><small className="meta">{item.sub(i)}</small></span>
                <span>{money(i.price)}</span>
              </div>
            ))}
            <div className="sumr"><span>{t('fee', { n: order.tickets, fee: money(BOOKING_FEE) })}</span><span>{money(order.fee)}</span></div>
            <div className="tot"><span>{t('total')}</span><span>{money(order.total)}</span></div>
            <Link className="btn sm" to="/tickets" style={{ marginTop: 16 }}>{t('changeSeats')}</Link>
          </div>
        </aside>
      </div>
      {busy && (
        <div className="overlay">
          <div className="card"><div className="spin" /><b>{busy}</b><p className="meta">{t('demoCharge')}</p></div>
        </div>
      )}
    </>
  );
}
