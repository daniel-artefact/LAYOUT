/* LAYOUT saved designs. No accounts and no sign-in.
   - .bike file: one design saved to the person's own computer, and opened from it.
   - "Keep in this browser": a short list of named designs in this browser's storage.
   Depends on window.LAYOUT from app.js. */
(function () {
  var API = window.LAYOUT; if (!API) return;
  var LKEY = 'cs-layout-designs-v1', designs = [], armed = null;
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function day(s) { var d = new Date(s); return isNaN(d) ? '' : d.toISOString().slice(0, 10); }

  /* ---------- panel ---------- */
  var fs = el('fieldset', { id: 'designsBox' });
  fs.appendChild(el('legend', null, 'My designs'));
  var nameIn = el('input', { id: 'designName', type: 'text', maxlength: '60', placeholder: 'Name this design', 'aria-label': 'Design name', style: 'width:100%;min-width:0;background:var(--card);color:var(--vellum);border:1px solid var(--line);border-radius:0;padding:7px 8px;font-family:var(--mono);font-size:13px' });
  var fileRow = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' });
  var fileSave = el('button', { id: 'bikeSave', type: 'button' }, 'Save .bike file');
  var fileOpen = el('button', { id: 'bikeOpen', type: 'button' }, 'Open .bike file');
  var fileIn = el('input', { id: 'bikeFile', type: 'file', accept: '.bike,application/json', hidden: '' });
  fileRow.appendChild(fileSave); fileRow.appendChild(fileOpen);
  var keepBtn = el('button', { 'class': 'text', id: 'designSave', type: 'button' }, 'Keep in this browser');
  var status = el('p', { 'class': 'hint', id: 'designStatus' });
  var list = el('div', { id: 'designList', style: 'display:flex;flex-direction:column;gap:6px' });
  var note = el('p', { 'class': 'hint' }, 'A .bike file is yours: keep it, send it to someone, or open it on another computer.');
  [nameIn, fileRow, fileIn, keepBtn, status, list, note].forEach(function (n) { fs.appendChild(n); });
  var panel = document.getElementById('sidePanel'), anchor = document.getElementById('reset');
  var before = anchor ? anchor.closest('fieldset') : null;
  if (before && before.parentNode) before.parentNode.insertBefore(fs, before); else if (panel) panel.appendChild(fs); else return;
  function say(t) { status.textContent = t || ''; }

  /* ---------- .bike files ----------
     "v" is the file format version. When the design data changes shape, raise BIKE_V and add a step to
     UPGRADES so that older files still open. Never remove a step. */
  var BIKE_V = 1, TOOL = 'layout';
  var UPGRADES = { /* 1: function (design) { ...return design in the version 2 shape... } */ };
  function slug(s) { return (s || 'layout').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'layout'; }
  function readBike(text) {
    var f; try { f = JSON.parse(text); } catch (e) { throw new Error('That file is not a .bike file.'); }
    if (!f || f.format !== 'bike' || typeof f.design !== 'object' || !f.design) throw new Error('That file is not a .bike file.');
    if (f.tool !== TOOL) throw new Error('That .bike file was made in ' + String(f.tool || 'another tool').toUpperCase() + ', not LAYOUT.');
    var v = Number(f.v) || 1, d = f.design;
    if (v > BIKE_V) throw new Error('That file was saved by a newer version of LAYOUT. Reload this page and try again.');
    while (v < BIKE_V) { if (!UPGRADES[v]) throw new Error('That file is too old to open.'); d = UPGRADES[v](d); v++; }
    return { name: typeof f.name === 'string' ? f.name.slice(0, 60) : '', design: d };
  }
  fileSave.addEventListener('click', function () {
    var name = nameIn.value.trim() || 'Untitled';
    var file = { format: 'bike', tool: TOOL, v: BIKE_V, name: name, saved: new Date().toISOString(), design: API.get() };
    var url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
    var a = el('a', { href: url, download: slug(name) + '.bike' }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    say('Saved ' + slug(name) + '.bike to your downloads.');
  });
  fileOpen.addEventListener('click', function () { fileIn.value = ''; fileIn.click(); });
  fileIn.addEventListener('change', function () {
    var f = fileIn.files && fileIn.files[0]; if (!f) return;
    if (f.size > 2000000) { say('That file is too big to be a .bike file.'); return; }
    var r = new FileReader();
    r.onerror = function () { say('Could not read that file.'); };
    r.onload = function () {
      try { var b = readBike(String(r.result)); API.set(b.design); if (b.name) nameIn.value = b.name; say('Opened ' + f.name + '.'); }
      catch (e) { say(e.message); }
    };
    r.readAsText(f);
  });

  /* ---------- kept in this browser ---------- */
  function load() { try { designs = JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch (e) { designs = []; } if (!Array.isArray(designs)) designs = []; }
  function store() { try { localStorage.setItem(LKEY, JSON.stringify(designs)); return true; } catch (e) { return false; } }
  function render() {
    list.textContent = '';
    designs.forEach(function (d) {
      var row = el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:baseline' });
      var nm = el('span', { style: 'font-family:var(--mono);font-size:12px;color:var(--vellum);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: d.name + (d.updated_at ? ' (' + day(d.updated_at) + ')' : '') }, d.name);
      var open = el('button', { 'class': 'text', type: 'button', 'data-open': d.id }, 'Open');
      var del = el('button', { 'class': 'text', type: 'button', 'data-del': d.id }, armed === d.id ? 'Sure?' : 'Delete');
      open.addEventListener('click', function () { API.set(d.data); nameIn.value = d.name; armed = null; render(); say('Opened "' + d.name + '".'); });
      del.addEventListener('click', function () {
        if (armed !== d.id) { armed = d.id; render(); return; }
        armed = null; designs = designs.filter(function (x) { return x.id !== d.id; }); store(); render();
      });
      row.appendChild(nm); row.appendChild(open); row.appendChild(del); list.appendChild(row);
    });
  }
  keepBtn.addEventListener('click', function () {
    var name = nameIn.value.trim();
    if (!name) { say('Give the design a name first.'); nameIn.focus(); return; }
    var hit = designs.filter(function (d) { return d.name === name; })[0], now = new Date().toISOString();
    if (hit) { hit.data = API.get(); hit.updated_at = now; } else designs.unshift({ id: 'l' + Date.now(), name: name, data: API.get(), updated_at: now });
    say(store() ? 'Kept "' + name + '" in this browser.' : 'This browser would not store it. Save a .bike file instead.'); render();
  });
  nameIn.addEventListener('input', function () { say(''); });
  nameIn.addEventListener('keydown', function (e) { e.stopPropagation(); });
  load(); render();
})();
