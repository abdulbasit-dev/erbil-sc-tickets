# Erbil SC Tickets — 3D seat picker (concept)

> **Unofficial concept.** Not affiliated with or endorsed by Erbil SC. Tickets, prices and payments are simulated.

A ticketing website for Erbil SC home matches at Franso Hariri Stadium, built with **React** and **three.js**. Fans pick their exact seat in a 3D stadium, preview the view from it, and check out.

## Features

**Website (React)**
- Three languages: English, Kurdish (Sorani) and Arabic, with right-to-left layout and Arabic-script fonts. Kurdish is the default, the choice is remembered, and the 3D picker switches language too
- Home, matches, club history and stadium pages
- Checkout with a 10-minute seat hold, Iraqi mobile number validation and payment method choice (FIB, FastPay, ZainCash, card), all simulated
- Confirmation page with e-tickets and a "Show route to seat" link

**3D seat picker (three.js)**
- Overview → section → seat camera flights, with drag-to-look from any seat
- Book 1–6 seats together, "best available" search, price filter and price heatmap
- View score per seat (angle, roof cover, obstructions), day/night games, matchday mode
- Compare two seats side by side, wheelchair and companion seats, step-free routes
- Animated route from the gate to your seat, shareable seat links (`/tickets/seat-112-12-4`)
- Season ticket mode, club boxes, simulated live availability and other fans' holds
- Admin mode: demand pricing, sales heatmap, venue editor with JSON export

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
```

## Project structure

```
src/
  App.jsx                 routes (clean URLs like /matches and /tickets/seat-112-12-4)
  context/OrderContext    selected match, order, hold timer, payment
  data/                   fixtures and prices
  i18n/                   translations (site.js, engine.js), dates, team names, LangContext
  pages/                  Home, Matches, Club, Stadium, Tickets, Checkout, Confirmation
  components/             Layout, Fixtures, Crest, QrCode
  stadium/
    engine.js             three.js scene, seats, cameras and picker UI logic
    store.js              creates the engine once and keeps it alive between pages
    StadiumView.jsx       mounts the engine into React
    overlay.js            overlay markup the engine controls
```

The 3D picker is loaded lazily, so the rest of the site stays light. The engine is created once and paused when you leave the tickets page, so seat state survives navigation.

## Connecting a real backend

Everything below is simulated in the browser today:

| Feature | Production approach |
| --- | --- |
| Seat availability | API returns `{sectionId, row, seat, status, price}`; live updates over WebSockets (Laravel Reverb or Spring STOMP) |
| Seat holds | Redis keys with a 10-minute TTL |
| Booking | Row lock or atomic update so a seat can't be sold twice |
| Payment | Redirect to the provider (FIB, FastPay, ZainCash, card gateway) and confirm with a server-side webhook |
| E-tickets | Signed ticket token rendered as a real QR code |
| Venue layout | Seed the database from the venue JSON exported in admin mode |

## Deploying

Hosted on Vercel: every push to `main` deploys to https://erbil-sc.basit.dev and https://erbil-sc-tickets.vercel.app. `vercel.json` sends every path to `index.html`, so page addresses like `/matches` work on refresh.

## Languages

Translations live in `src/i18n/site.js` (website) and `src/i18n/engine.js` (3D picker). The picker uses the English text as its keys, so a missing translation falls back to English. Stadium signs and the big screens inside the 3D model stay in English, like real stadium branding.

## Notes

- Club facts come from public sources (Wikipedia, FotMob, BeSoccer, BetExplorer, Football Kit Archive). Fixture dates are as of 28 Nov 2026 and kick-off times are TBC.
- The 3D model shows an illustrative seating layout. It is not an exact model of Franso Hariri Stadium.
- The crest is a simple placeholder shield, not the club's official badge.
