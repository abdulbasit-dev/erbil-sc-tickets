import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { OrderProvider } from './context/OrderContext';
import { LangProvider } from './i18n/LangContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Matches from './pages/Matches';
import Club from './pages/Club';
import Stadium from './pages/Stadium';
// The 3D picker (three.js) loads only when someone opens the tickets page.
const Tickets = lazy(() => import('./pages/Tickets'));
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import hero from './assets/hero.jpg';
import shot from './assets/stadium-overview.jpg';

// Clean URLs (/matches, /club, /tickets/seat-112-12-4). vercel.json sends every path to index.html.
export default function App() {
  return (
    <div style={{ '--hero': `url(${hero})`, '--shot': `url(${shot})` }}>
      <LangProvider>
      <OrderProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/tickets/:target?" element={<Suspense fallback={<div className="overlay" style={{ background: '#050307' }}><div className="spin" /></div>}><Tickets /></Suspense>} />
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="matches" element={<Matches />} />
              <Route path="club" element={<Club />} />
              <Route path="stadium" element={<Stadium />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="confirmation" element={<Confirmation />} />
              <Route path="*" element={<Home />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </OrderProvider>
      </LangProvider>
    </div>
  );
}
