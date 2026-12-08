import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { nextHome, BOOKING_FEE } from '../data/fixtures';
import { stadiumRef } from '../stadium/ref';

const OrderContext = createContext(null);
export const HOLD_MS = 10 * 60 * 1000;

export function OrderProvider({ children }) {
  const [match, setMatchState] = useState(nextHome());
  const matchRef = useRef(match);
  const [order, setOrder] = useState(null);

  const setMatch = useCallback((m) => {
    matchRef.current = m;
    setMatchState(m);
  }, []);

  // Called by the 3D picker when the fan presses Checkout.
  const startOrder = useCallback((p) => {
    const tickets = p.items.reduce((a, i) => a + (i.guests || 1), 0);
    const subtotal = p.items.reduce((a, i) => a + i.price, 0);
    const fee = tickets * BOOKING_FEE;
    setOrder({ ...p, match: matchRef.current, tickets, subtotal, fee, total: subtotal + fee, expires: Date.now() + HOLD_MS });
  }, []);

  const expire = useCallback(() => {
    stadiumRef.api?.release();
    setOrder(null);
  }, []);

  // Demo payment: in production this would redirect to FIB / FastPay / ZainCash / a card page
  // and confirm through a server-side webhook.
  const pay = useCallback((details) => {
    setOrder((o) => {
      if (!o) return o;
      stadiumRef.api?.markSold(o.items.flatMap((i) => i.keys || [i.key]));
      return { ...o, ...details, paid: true, id: 'ESC-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
    });
  }, []);

  const value = useMemo(() => ({ match, setMatch, order, startOrder, expire, pay }), [match, setMatch, order, startOrder, expire, pay]);
  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export const useOrder = () => useContext(OrderContext);
