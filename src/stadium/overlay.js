// Overlay markup the engine controls (bottom bar, options panel, tooltip, compare view).
// Elements with data-t are translated by the engine's setLang().
const sw = (key, k, checked = '') =>
  `<label class="sw"><span data-t="${key}">${key}</span><input type="checkbox" data-k="${k}" ${checked}></label>`;

export default `<div id="app"></div>
<div id="top"><span id="brand"></span><span id="match"></span></div>
<div id="tip" hidden></div><div id="bar"></div><div id="toast"></div>
<button id="menuBtn" data-t="☰ Options">☰ Options</button>
<div id="panel" hidden>
  <div class="row"><span data-t="Tickets">Tickets</span><div class="step"><button data-q="-1">−</button><b id="qty">1</b><button data-q="1">+</button></div></div>
  <div><div class="row"><span data-t="Max price per ticket">Max price per ticket</span><b id="maxv">IQD 60,000</b></div>
    <input id="max" type="range" min="2000" max="60000" step="1000" value="60000"></div>
  <button id="bestBtn" class="p" data-t="Find best available">Find best available</button>
  <div class="sep" data-t="Views">Views</div>
  ${sw('Price heatmap', 'heat')}
  ${sw('Accessible seats & step-free routes', 'access')}
  ${sw('Matchday mode', 'match')}
  ${sw('Day game (3pm)', 'day')}
  ${sw('Season ticket mode', 'season')}
  ${sw('Live availability', 'live', 'checked')}
  <div class="sep" data-t="Compare seats">Compare seats</div><div id="cmpList"></div>
  <button id="cmpBtn" disabled data-t="Compare side by side">Compare side by side</button>
  <div class="sep" data-t="Stadium admin">Stadium admin</div>
  ${sw('Admin mode', 'admin')}
  <div id="adm" hidden>
    ${sw('Demand pricing', 'dyn')}${sw('Sales heatmap', 'sales')}${sw('Venue editor (block seats)', 'edit')}
    <div id="stats"></div>
    <div class="row"><button id="exp" data-t="Copy venue JSON">Copy venue JSON</button><button id="unblock" data-t="Clear blocks">Clear blocks</button></div>
  </div>
</div>
<div id="cmp" hidden><i></i><div id="ca"></div><div id="cb"></div></div>`;
