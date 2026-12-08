import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { BOOKING_FEE, money } from '../data/fixtures';

const METHODS = [
  ['FIB', 'Pay in the First Iraqi Bank app'],
  ['FastPay', 'Wallet payment'],
  ['ZainCash', 'Wallet payment'],
  ['Card', 'Visa / Mastercard on a secure hosted page'],
];

function HoldTimer({ expires, onExpire }) {
  const [left, setLeft] = useState(() => Math.max(0, Math.round((expires - Date.now()) / 1000)));
  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((expires - Date.now()) / 1000));
      setLeft(l);
      if (!l) { clearInterval(t); onExpire(); }
    }, 1000);
    return () => clearInterval(t);
  }, [expires, onExpire]);
  return <div className="timer">⏱ Seats held for {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>;
}

function validate(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'Please enter your full name';
  if (!/^(\+?964|0)?7\d{9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter an Iraqi mobile number, e.g. 0750 123 4567';
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Check your email address';
  if (!f.terms) e.terms = 'Please accept the terms';
  return e;
}

export default function Checkout() {
  const { order, match, expire, pay } = useOrder();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', pm: 'FIB', terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);

  if (!order || order.paid) {
    return (
      <div className="wrap page-h" style={{ paddingBottom: 80 }}>
        <h1>Checkout</h1>
        <p className="lead">{order?.paid ? 'This order is already paid.' : 'Your basket is empty.'}</p>
        <Link className="btn y" to={order?.paid ? '/confirmation' : '/tickets'}>{order?.paid ? 'View tickets' : 'Choose seats'}</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(`Redirecting to ${form.pm}…`);
    setTimeout(() => setBusy('Confirming payment…'), 1100);
    setTimeout(() => {
      pay({ pm: form.pm === 'Card' ? 'card' : form.pm, email: form.email, name: form.name });
      navigate('/confirmation');
    }, 2300);
  };

  return (
    <>
      <div className="wrap page-h"><h1>Checkout</h1></div>
      <div className="wrap co">
        <form onSubmit={submit} noValidate>
          <div className="card">
            <h3>1 · Your details</h3>
            <label className="f">Full name<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <div className="err">{errors.name}</div>
            <label className="f">Mobile number<input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="0750 123 4567" /></label>
            <div className="err">{errors.phone}</div>
            <label className="f">Email (optional, for your receipt)<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <div className="err">{errors.email}</div>
          </div>
          <div className="card">
            <h3>2 · Payment method</h3>
            <div className="pay">
              {METHODS.map(([v, d]) => (
                <label key={v}>
                  <input type="radio" name="pm" value={v} checked={form.pm === v} onChange={set('pm')} />
                  <span>{v === 'Card' ? 'Visa / Mastercard' : v}<small>{d}</small></span>
                </label>
              ))}
            </div>
            <p className="note" style={{ margin: '14px 0 0' }}>
              Demo checkout: no payment is taken and no card or account details are asked for. In a live system, you'd go to the
              provider's own page to pay.
            </p>
          </div>
          <label className="terms"><input type="checkbox" checked={form.terms} onChange={set('terms')} /> I accept the ticket terms and stadium rules</label>
          <div className="err">{errors.terms}</div>
          <button className="btn y" style={{ width: '100%', padding: 15 }} type="submit">Pay {money(order.total)}</button>
        </form>

        <aside>
          <div className="card">
            <HoldTimer expires={order.expires} onExpire={expire} />
            <h3>Order summary</h3>
            <div className="meta" style={{ marginBottom: 10 }}>
              <b style={{ color: 'var(--tx)' }}>Erbil SC v {order.match.opp}</b>
              <br />{order.match.day} · Franso Hariri Stadium
              {order.season && <><br /><span className="tag">Season ticket · 19 home matches</span></>}
            </div>
            {order.items.map((i) => (
              <div className="sumr" key={i.key}>
                <span>
                  {i.box ? `Club box ${i.box} · ${i.guests} guests` : `${i.tier} ${i.section} · Row ${i.row} · Seat ${i.seat}`}
                  <br /><small className="meta">{i.stand} stand · Gate {i.gate}{i.view ? ` · View ${i.view}/100` : ''}</small>
                </span>
                <span>{money(i.price)}</span>
              </div>
            ))}
            <div className="sumr"><span>Booking fee ({order.tickets} × {money(BOOKING_FEE)})</span><span>{money(order.fee)}</span></div>
            <div className="tot"><span>Total</span><span>{money(order.total)}</span></div>
            <Link className="btn sm" to="/tickets" style={{ marginTop: 16 }}>← Change seats</Link>
          </div>
        </aside>
      </div>
      {busy && (
        <div className="overlay">
          <div className="card"><div className="spin" /><b>{busy}</b><p className="meta">Demo payment: nothing is charged.</p></div>
        </div>
      )}
    </>
  );
}
