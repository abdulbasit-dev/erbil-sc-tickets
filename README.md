# Erbil SC Tickets

A ticket site for Erbil SC home matches where you pick your seat in a 3D model of the stadium before you buy.

![The site on a laptop and two phones, showing the 3D seat map and the Kurdish home page](docs/mockup.webp)

**Live:** [erbil-sc.basit.dev](https://erbil-sc.basit.dev)

> This is a personal concept project. It isn't affiliated with Erbil SC. Prices, availability and payments are all simulated, and no real tickets are sold.

## Features

- **3D seat map:** fly from the stadium overview to a section, then to the view from your seat
- **Seats together:** book 1 to 6 seats side by side, or let it find the best block for your budget
- **View score:** each seat gets a score and notes, like angled view, under the roof or behind the goal
- **Route to your seat:** a path from your gate to your row, with toilets, food and exits marked
- **Checkout:** a 10-minute seat hold, Iraqi mobile number check, and FIB, FastPay, ZainCash or card as payment options
- **E-tickets:** each ticket shows gate, stand, row and seat, with a link to the route
- **Three languages:** Kurdish (Sorani), Arabic and English. Kurdish is the default, and Kurdish and Arabic use a right-to-left layout
- **Extras:** day and night games, matchday mode with fans and a live score, compare two seats, season tickets, club boxes, wheelchair spaces
- **Admin mode:** demand pricing, a sales heatmap, and a venue editor that exports the layout as JSON

## Built with

React, Vite, React Router and [three.js](https://threejs.org). Hosted on Vercel.

## Run it locally

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

## Deploy

Every push to `main` deploys to Vercel. `vercel.json` sends every path to `index.html`, so addresses like `/matches` and `/tickets/seat-112-12-4` work when you refresh.

## Project structure

```text
src/
├── pages/          Home, Matches, Club, Stadium, Tickets, Checkout, Confirmation
├── components/     layout, fixtures list, crest, QR code
├── context/        selected match, order and seat hold
├── data/           fixtures and prices
├── i18n/           translations, dates and team names
└── stadium/
    ├── engine.js       the three.js scene, seats, cameras and picker UI
    ├── store.js        creates the scene once and keeps it between pages
    └── StadiumView.jsx mounts the scene in React
```

The 3D part loads only when you open the tickets page, so the rest of the site stays light. The scene is built once and paused when you leave, so your seats are still there when you come back.

## Connecting a real backend

Everything runs in the browser for now. In a real system:

| Part | How I'd build it |
| --- | --- |
| Seat availability | An API that returns each seat's status and price, with live updates over WebSockets (Laravel Reverb or Spring STOMP) |
| Seat holds | Redis keys that expire after 10 minutes |
| Booking | A row lock or atomic update so a seat can't be sold twice |
| Payment | Redirect to the provider and confirm through a server-side webhook |
| E-tickets | A signed token shown as a real QR code |
| Venue layout | Seed the database from the JSON that admin mode exports |

## Notes

- Club facts come from public sources (Wikipedia, FotMob, BeSoccer). Fixture dates are as of 28 November 2026, and kick-off times aren't confirmed.
- The 3D stadium shows an example seating layout. It isn't an exact model of Franso Hariri Stadium.
- The crest is a simple placeholder shield, not the club's badge.
- Translations are in `src/i18n/site.js` for the site and `src/i18n/engine.js` for the 3D map.
