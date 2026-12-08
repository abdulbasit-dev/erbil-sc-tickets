import { BuyButton } from '../components/Fixtures';
import { nextHome } from '../data/fixtures';

export default function Stadium() {
  return (
    <>
      <div className="wrap page-h">
        <h1>Franso Hariri Stadium</h1>
        <p className="lead">Erbil SC's home ground in the city of Erbil, with a capacity of about 25,000 (sources list 23,000–25,000).</p>
      </div>
      <div className="wrap grid2" style={{ paddingBottom: 60, alignItems: 'start' }}>
        <div className="shot" />
        <div className="card">
          <h3 className="card-h">Using the 3D seat map</h3>
          <ul className="soft" style={{ paddingLeft: 18, margin: 0 }}>
            <li>Tap a section to fly to it. Green seats are free, and blue seats are being held by other fans.</li>
            <li>Tap a seat to see its view. Use <b>Route</b> to see your way from the gate.</li>
            <li>Use <b>Options</b> to set the number of tickets, set a price limit, show accessible seats or switch to a day game.</li>
          </ul>
          <p className="note" style={{ marginTop: 14 }}>The 3D model shows the seating layout for illustration only. It is not an exact model of Franso Hariri Stadium.</p>
          <BuyButton fixture={nextHome()}>Open 3D seat map</BuyButton>
        </div>
      </div>
    </>
  );
}
