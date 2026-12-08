// Fixture dates from public listings as of 28 Nov 2026. Kick-off times are not confirmed.
export const TODAY = new Date('2026-11-28');

export const FIXTURES = [
  { id: 'gol', date: '2026-11-29', day: 'Sun 29 Nov 2026', opp: 'Al Golan', code: 'GOL', comp: 'Iraq Stars League · Round 15', home: false },
  { id: 'zaw', date: '2026-12-04', day: 'Fri 4 Dec 2026', opp: 'Al Zawraa', code: 'ZAW', comp: 'Iraq Stars League · Round 16', home: true },
  { id: 'ajm', date: '2026-12-08', day: 'Tue 8 Dec 2026', opp: 'Ajman', code: 'AJM', comp: 'Gulf Club Champions League · Group C', home: true },
  { id: 'nft', date: '2026-12-11', day: 'Fri 11 Dec 2026', opp: 'Al Naft', code: 'NFT', comp: 'Iraq Stars League · Round 17', home: true },
  { id: 'tal', date: '2026-12-25', day: 'Fri 25 Dec 2026', opp: 'Al Talaba', code: 'TAL', comp: 'Iraq Stars League · Round 18', home: false },
  { id: 'nwz', date: '2026-12-28', day: 'Mon 28 Dec 2026', opp: 'Newroz', code: 'NWZ', comp: 'Iraq Stars League · Round 19', home: false },
  { id: 'krk', date: '2027-01-01', day: 'Fri 1 Jan 2027', opp: 'Al Karkh', code: 'KRK', comp: 'Iraq Stars League · Round 20', home: true },
];

export const upcoming = () => FIXTURES.filter((f) => new Date(f.date) >= TODAY);
export const nextHome = () => upcoming().find((f) => f.home);
export const daysUntil = (d) => Math.max(0, Math.ceil((new Date(d) - TODAY) / 864e5));

// Example prices for the demo (IQD). Not official club prices.
export const PRICES = [
  ['Lower tier', 10000],
  ['Lower tier corners', 8000],
  ['Upper tier', 5000],
  ['Upper tier corners', 4000],
  ['Club box (per guest)', 50000],
];
export const BOOKING_FEE = 500;
export const money = (n) => 'IQD ' + Math.round(n).toLocaleString('en-US');
