// Fixture dates from public listings as of 28 Nov 2026. Kick-off times are not confirmed.
export const TODAY = new Date('2026-11-28');

const L = (n) => ({ comp: 'league', stage: ['round', n] });
export const FIXTURES = [
  { id: 'gol', date: '2026-11-29', opp: 'Al Golan', code: 'GOL', home: false, ...L(15) },
  { id: 'zaw', date: '2026-12-04', opp: 'Al Zawraa', code: 'ZAW', home: true, ...L(16) },
  { id: 'ajm', date: '2026-12-08', opp: 'Ajman', code: 'AJM', home: true, comp: 'gulf', stage: ['group', 'C'] },
  { id: 'nft', date: '2026-12-11', opp: 'Al Naft', code: 'NFT', home: true, ...L(17) },
  { id: 'tal', date: '2026-12-25', opp: 'Al Talaba', code: 'TAL', home: false, ...L(18) },
  { id: 'nwz', date: '2026-12-28', opp: 'Newroz', code: 'NWZ', home: false, ...L(19) },
  { id: 'krk', date: '2027-01-01', opp: 'Al Karkh', code: 'KRK', home: true, ...L(20) },
];

export const upcoming = () => FIXTURES.filter((f) => new Date(f.date) >= TODAY);
export const nextHome = () => upcoming().find((f) => f.home);
export const daysUntil = (d) => Math.max(0, Math.ceil((new Date(d) - TODAY) / 864e5));

// Example prices for the demo (IQD). Not official club prices.
export const PRICES = [
  ['p.lower', 10000],
  ['p.lowerC', 8000],
  ['p.upper', 5000],
  ['p.upperC', 4000],
  ['p.box', 50000],
];
export const BOOKING_FEE = 500;
