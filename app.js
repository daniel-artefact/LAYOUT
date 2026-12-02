/* Chainstay layout: page wiring. Depends on core.js, DROPOUTS.
   The stay is a chain of control points: dropout, bends, BB. The points are the design; angles and lengths follow. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'cs-layout-v14', state = JSON.parse(JSON.stringify(DEFAULT_STATE)), model = null, view = null, downloads = null, hadSaved = false;
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { hadSaved = true; for (var k0 in DEFAULT_STATE) if (k0 in saved) state[k0] = saved[k0]; } } catch (e) {}
  if (state.tire === 'r35' && state.tod === 690) state.tod = 695;
  /* your own default, saved from the side panel: used for Reset and for a first visit on this browser */
  var DKEY = 'cs-layout-default-v14';
  function userDefault() { try { var d = JSON.parse(localStorage.getItem(DKEY) || 'null'); if (!d) return null; var o = clone(DEFAULT_STATE); for (var k in DEFAULT_STATE) if (k in d) o[k] = d[k]; return o; } catch (e) { return null; } }
  if (!hadSaved && userDefault()) state = userDefault();
  else if (!hadSaved && window.innerHeight > window.innerWidth * 1.1) state.vertical = true; /* tall screen: start vertical */
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  var D2R = Math.PI / 180;

  /* ---------- side panel ---------- */
  var syncers = [];
  function fillSelect(sel, opts, val) {
    sel.innerHTML = opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    sel.value = val;
  }
  /* A preset locks the number; only Custom unlocks typing. presets: [[value, label], ...] */
  function presetPair(selId, numId, key, presets) {
    var sel = $(selId), num = $(numId), vals = presets.map(function (p) { return p[0]; }), custom = false;
    fillSelect(sel, presets.map(function (p) { return [String(p[0]), p[1]]; }).concat([['custom', 'Custom']]), 'custom');
    function sync() { custom = vals.indexOf(state[key]) < 0; sel.value = custom ? 'custom' : String(state[key]); num.value = state[key]; num.disabled = !custom; show(); }
    function show() { num.parentNode.hidden = !custom; num.parentNode.parentNode.classList.toggle('solo', !custom); } /* the number box appears only for Custom */
    sync(); syncers.push(sync);
    sel.addEventListener('change', function () {
      custom = sel.value === 'custom'; num.disabled = !custom; show();
      if (!custom) { state[key] = +sel.value; num.value = state[key]; update(); } else num.focus();
    });
    num.addEventListener('input', function () { var v = parseFloat(num.value); if (custom && isFinite(v) && v > 0) { state[key] = v; update(); } });
  }
  function numField(id, key, min) {
    var el = $(id); el.value = state[key]; syncers.push(function () { el.value = state[key]; });
    el.addEventListener('input', function () { var v = parseFloat(el.value); if (isFinite(v) && v >= (min || 0)) { state[key] = v; update(); } });
  }
  function checkField(id, key) {
    var el = $(id); el.checked = !!state[key]; syncers.push(function () { el.checked = !!state[key]; });
    el.addEventListener('change', function () { state[key] = el.checked; update(); });
  }
  function setupControls() {
    numField('cs', 'cs', 100);
    presetPair('oldSel', 'old', 'old', [[142, '142 Road / gravel thru-axle'], [148, '148 Boost'], [157, '157 Super Boost']]);
    presetPair('bbODSel', 'bbOD', 'bbOD', [38, 40, 50, 52, 54].map(function (v) { return [v, String(v)]; }));
    presetPair('bbWSel', 'bbW', 'bbW', [68, 73, 85, 93].map(function (v) { return [v, String(v)]; }));
    checkField('showStay', 'showStay'); numField('csW', 'csW', 1); numField('csH', 'csH', 1);
    fillSelect($('stayBrand'), brands().map(function (b) { return [b, b]; }), brandOf(state.stay) || brandOf(state.lastStock) || brands()[0]);
    fillModels();
    $('stayBrand').addEventListener('change', function () { fillModels(); setStay($('stay').value); });
    checkField('taper', 'taper'); numField('taperLen', 'taperLen', 10); numField('taperTip', 'taperTip', 5);
    $('taper').addEventListener('change', function () { if (state.taper) { ['D', 'N'].forEach(function (x) { state['chain' + x].cut = TIP_CUT; }); syncAll(); update(); } });
    $('stay').addEventListener('change', function () { setStay($('stay').value); });
    $('stayCustom').addEventListener('click', function () { if (fixedModel()) setStay('custom'); });
    $('stayStock').addEventListener('click', function () { if (!fixedModel()) setStay(STAYS[state.lastStock] ? state.lastStock : $('stay').value); });
    fillSelect($('dropout'), Object.keys(DROPOUT_INFO).map(function (k) { return [k, DROPOUT_INFO[k].name]; }), state.dropout);
    $('dropout').addEventListener('change', function () {
      state.dropout = $('dropout').value; var p = (DROPOUT_INFO[state.dropout] || {}).pivot;
      if (p) { state.chainD.o = p.drive[1]; state.chainN.o = p.nds[1]; }
      update();
    });
    $('brake').innerHTML = Object.keys(BRAKES).map(function (k) { return '<button type="button" data-brake="' + esc(k) + '">' + esc(BRAKES[k].name.replace(/^Flat mount /, 'FM ')) + '</button>'; }).join('');
    $('brake').addEventListener('click', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-brake'); if (k && k !== state.brake) { state.brake = k; syncAll(); update(); } });
    if (!TIRES.filter(function (x) { return x.id === state.tire; }).length) state.tire = 'custom';
    fillSelect($('tire'), TIRES.map(function (t) { return [t.id, t.name]; }), state.tire);
    $('tire').addEventListener('change', function () {
      var t = TIRES.filter(function (x) { return x.id === $('tire').value; })[0];
      state.tire = t.id;
      if (t.id !== 'custom') { state.tw = t.w; state.tod = t.od; state.tkd = t.kd; }
      syncTire(); update();
    });
    ['tw', 'tod', 'tkd'].forEach(function (id) {
      $(id).addEventListener('input', function () {
        if (state.tire !== 'custom') return;
        var v = parseFloat($(id).value);
        if (id === 'tkd' && !(v > 0)) { state.tkd = 0; syncTireHint(); update(); return; }
        if (!isFinite(v) || v <= 0) return;
        state[id] = v; syncTireHint(); update();
      });
    });
    numField('clr', 'clr', 0);
    /* cranksets are grouped by what the bike is for; the brand goes in the name */
    var groups = {}, html = '', order = ['', 'Road', 'Gravel', 'Mountain'];
    DRIVETRAINS.forEach(function (d) { var u = d.use || ''; (groups[u] = groups[u] || []).push(d); if (order.indexOf(u) < 0) order.push(u); });
    order.forEach(function (u) {
      if (!groups[u]) return;
      var o = groups[u].map(function (d) { return '<option value="' + d.id + '">' + esc((d.brand ? d.brand + ' ' : '') + d.name) + '</option>'; }).join('');
      html += u ? '<optgroup label="' + esc(u) + '">' + o + '</optgroup>' : o;
    });
    $('dt').innerHTML = html; $('dt').value = state.dt;
    $('dt').addEventListener('change', function () { state.dt = $('dt').value; state.ring = 0; syncRings(); update(); });
    $('ring').addEventListener('change', function () { state.ring = +$('ring').value; update(); });
    checkField('showZones', 'showZones'); checkField('showTiles', 'showTiles');
    fillSelect($('paper'), Object.keys(PAPERS).map(function (k) { return [k, PAPERS[k].name]; }), state.paper);
    $('paper').addEventListener('change', function () { state.paper = $('paper').value; update(); });
    $('save').addEventListener('click', savePDF);
    $('fit').addEventListener('click', function () { view = null; draw(); });
    $('zin').addEventListener('click', function () { zoom(0.8); });
    $('zout').addEventListener('click', function () { zoom(1.25); });
    $('symOn').addEventListener('click', function () { setSym(true); }); $('symOff').addEventListener('click', function () { setSym(false); });
    $('menuToggle').addEventListener('click', function () { state.hideMenu = !state.hideMenu; syncMenu(); persist(); });
    $('vert').addEventListener('click', function () { state.vertical = !state.vertical; syncDims(); update(); });
    $('clears').addEventListener('click', function () { state.showClear = !state.showClear; syncDims(); update(); });
    $('dims').addEventListener('click', function () { state.showDims = !state.showDims; syncDims(); update(); });
    $('reset').addEventListener('click', function () { var keep = state.vertical; state = userDefault() || clone(DEFAULT_STATE); state.vertical = keep; lastGood = null; sel = { t: 'cp', sfx: 'D', i: 0 }; syncAll(); update(); });
    /* for designs.js: read the design as plain data, or load one */
    window.LAYOUT = {
      get: function () { return JSON.parse(snap()); },
      set: function (o) { if (!o || typeof o !== 'object') return; var keep = state.vertical, next = clone(DEFAULT_STATE); for (var k in DEFAULT_STATE) if (k in o && !VIEW_KEYS[k]) next[k] = o[k]; for (var v in VIEW_KEYS) if (v in state) next[v] = state[v]; state = next; state.vertical = keep; lastGood = null; sel = { t: 'cp', sfx: 'D', i: 0 }; syncAll(); update(); }
    };
    $('setDefault').addEventListener('click', function () {
      try { localStorage.setItem(DKEY, JSON.stringify(state)); $('defStatus').textContent = 'Saved as your default on this browser.'; }
      catch (e) { $('defStatus').textContent = 'This browser would not store the default.'; }
    });
    $('undo').addEventListener('click', function () { stepHist(-1); });
    $('redo').addEventListener('click', function () { stepHist(1); });
    document.addEventListener('keydown', function (e) {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target.tagName || ''))) return;
      var k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); stepHist(e.shiftKey ? 1 : -1); }
      else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); stepHist(1); }
      else if ((k === 'delete' || k === 'backspace') && sel.t === 'dm' && state[sel.key] && state[sel.key][sel.i]) { e.preventDefault(); state[sel.key].splice(sel.i, 1); sel = { t: 'none' }; update(); }
      else if ((k === 'delete' || k === 'backspace') && sel.t === 'cp' && !fixedModel()) { var C = state['chain' + sel.sfx]; if (sel.i >= 0 && sel.i < C.pts.length) { e.preventDefault(); C.pts.splice(sel.i, 1); sel.i = Math.max(0, sel.i - 1); update(); } }
    });
    syncAll();
  }
  /* stock models are picked in two steps: brand, then model */
  function brandOf(id) { var M = STAYS[id]; return M && M.fixed ? (M.brand || 'Columbus') : ''; }
  function brands() { var out = []; Object.keys(STAYS).forEach(function (k) { var b = brandOf(k); if (b && out.indexOf(b) < 0) out.push(b); }); return out; }
  function fillModels() {
    var b = $('stayBrand').value, ids = Object.keys(STAYS).filter(function (k) { return brandOf(k) === b; });
    fillSelect($('stay'), ids.map(function (k) { return [k, STAYS[k].name.replace(/^Reynolds /, '')]; }), ids.indexOf(state.stay) >= 0 ? state.stay : ids.indexOf(state.lastStock) >= 0 ? state.lastStock : ids[0]);
  }
  function tipCut() { return !!fixedModel() || !!state.taper; } /* stays with a tip to cut back: stock models and tapered custom stays */
  function setStay(id) {
    var was = fixedModel(); state.stay = id; var M = fixedModel();
    if (M) state.lastStock = id; /* the Stock button comes back to the model used last */
    ['D', 'N'].forEach(function (x) {
      var C = state['chain' + x];
      if (M && !was) C.keep = clone(C.pts); /* remember your own bends so switching back restores them */
      if (M) { C.auto = true; C.bbLock = false; C.ang = Math.max(FIX_ANG[0], Math.min(FIX_ANG[1], C.ang)); C.want = 6; C.cut = TIP_CUT; } /* start centered in the hood, landing 6 mm inside the shell face; free to move after that */
      if (!M && was) { C.pts = C.keep || []; delete C.keep; }
    });
    if (M) { state.csW = M.csW; state.csH = M.csH; }
    if (M) { /* a long stay only fits a shorter chainstay with more cut off the tip: use the smallest cut, from the default up, that gives a sound layout */
      var maxCut = M.bends[0].d - 25, okCut = null;
      for (var ct = TIP_CUT; ct <= maxCut && okCut === null; ct += 5) {
        ['D', 'N'].forEach(function (x) { var C = state['chain' + x]; C.cut = ct; C.want = 6; });
        var why = solve('D'); if (!why && !state.symmetric) why = solve('N');
        if (!why) why = designFault(buildModel(state, DROPOUTS));
        if (!why) okCut = ct;
      }
      ['D', 'N'].forEach(function (x) { var C = state['chain' + x]; C.cut = okCut === null ? TIP_CUT : okCut; C.want = 6; });
    }
    sel = { t: 'cp', sfx: 'D', i: M ? M.bends.length : 0 }; syncAll(); update();
    if (M && state.stay !== id) flash('Stopped: ' + M.name + ' (' + M.len + ' mm of tube) does not fit a ' + fmt(state.cs) + ' mm chainstay.');
  }
  function syncTire() {
    var preset = TIRES.filter(function (x) { return x.id === state.tire && x.id !== 'custom'; })[0];
    if (preset) { state.tw = preset.w; state.tod = preset.od; state.tkd = preset.kd; } /* a saved layout picks up corrected measurements */
    var custom = state.tire === 'custom';
    $('tire').value = state.tire;
    $('tw').value = state.tw; $('tod').value = state.tod; $('tkd').value = state.tkd > 0 ? state.tkd : '';
    ['tw', 'tod', 'tkd'].forEach(function (id) { $(id).disabled = !custom; });
    syncTireHint();
  }
  function syncTireHint() {
    var shape = '';
    var tr = TIRES.filter(function (x) { return x.id === state.tire; })[0];
    $('tireHint').textContent = state.tire === 'custom' ? 'Leave knob diameter empty for a round tire.' : (tr && tr.note ? tr.note : '');
  }
  function syncRings() {
    var d = DRIVETRAINS.filter(function (x) { return x.id === state.dt; })[0] || DRIVETRAINS[0];
    fillSelect($('ring'), d.rings.map(function (r, i) { return [String(i), r.label]; }), String(Math.min(state.ring, d.rings.length - 1)));
    $('ringRow').style.display = d.crank ? '' : 'none';
    $('dtSrc').textContent = d.src ? 'Source: ' + d.src : 'No drivetrain keep-outs drawn.';
  }
  function syncSym() { $('symOn').setAttribute('aria-pressed', String(!!state.symmetric)); $('symOff').setAttribute('aria-pressed', String(!state.symmetric)); }
  /* either way the drive side is the master: going asymmetric starts the non-drive side as a copy of it, going back makes both sides the drive side again */
  function setSym(toSym) {
    if (toSym === !!state.symmetric) return;
    if (!toSym) { state.dimplesN = clone(state.dimplesD).filter(function (d) { return d.nds !== false; }); state.dimplesD = state.dimplesD.filter(function (d) { return d.ds !== false; }); }
    else state.dimplesN = clone(state.dimplesD);
    state.chainN = clone(state.chainD); state.symmetric = toSym;
    sel = { t: 'none' }; syncSym(); update();
  }
  function syncMenu() { document.body.classList.toggle('nomenu', !!state.hideMenu); $('menuToggle').textContent = state.hideMenu ? '>' : '<'; $('menuToggle').setAttribute('aria-expanded', String(!state.hideMenu)); $('menuToggle').title = state.hideMenu ? 'Show the menu' : 'Hide the menu'; }
  function syncDims() {
    $('dims').setAttribute('aria-pressed', state.showDims ? 'true' : 'false');
    $('clears').setAttribute('aria-pressed', state.showClear ? 'true' : 'false');
    $('vert').setAttribute('aria-pressed', state.vertical ? 'true' : 'false');
    document.body.classList.toggle('vertical', !!state.vertical);
    $('orient').textContent = state.vertical ? 'Top view: BB up, drive side right' : 'Top view: BB right, drive side down';
  }
  function syncAll() {
    syncers.forEach(function (f) { f(); });
    $('dropout').value = state.dropout; $('dt').value = state.dt; $('paper').value = state.paper;
    Array.prototype.forEach.call($('brake').children, function (bt) { bt.setAttribute('aria-pressed', String(bt.getAttribute('data-brake') === state.brake)); });
    var MS = fixedModel(), shown = brandOf(state.stay) || brandOf(state.lastStock);
    if (shown && $('stayBrand').value !== shown) $('stayBrand').value = shown;
    fillModels();
    $('stayCustom').setAttribute('aria-pressed', String(!MS)); $('stayStock').setAttribute('aria-pressed', String(!!MS));
    $('stayRow').hidden = !MS; $('brandRow').hidden = !MS; $('csWRow').hidden = !!MS; $('csHRow').hidden = !!MS; $('stockSize').hidden = !MS;
    if (MS) $('stockSizeV').textContent = fmt(MS.csW) + ' x ' + fmt(MS.csH) + ' mm, ' + MS.len + ' long';
    $('taper').checked = !!state.taper; $('taperCheck').hidden = !!MS; $('taperLenRow').hidden = !!MS || !state.taper; $('taperTipRow').hidden = !!MS || !state.taper;
    syncTire(); syncRings(); syncSym(); syncDims(); syncMenu();
  }

  /* ---------- undo / redo: design values only, so undo never flips the view or paper settings ---------- */
  var VIEW_KEYS = { hideMenu: 1, vertical: 1, showDims: 1, showClear: 1, showTiles: 1, paper: 1 }, hist = [], hpos = -1, htimer = null;
  function snap() { var o = {}; for (var k in state) if (!VIEW_KEYS[k]) o[k] = state[k]; return JSON.stringify(o); }
  function commitHist() {
    clearTimeout(htimer); htimer = null; var s = snap();
    if (s !== hist[hpos]) { hist = hist.slice(0, hpos + 1); hist.push(s); if (hist.length > 300) hist.shift(); hpos = hist.length - 1; }
    syncHist();
  }
  function syncHist() { $('undo').disabled = hpos <= 0; $('redo').disabled = hpos >= hist.length - 1; }
  function stepHist(d) {
    commitHist(); var n = hpos + d; if (n < 0 || n >= hist.length) return;
    hpos = n; var o = JSON.parse(hist[hpos]); for (var k in o) state[k] = o[k];
    syncAll(); update(true); syncHist();
  }

  /* ---------- the chain of control points ---------- */
  function sfxOf(sideKey) { return sideKey === 'nds' && !state.symmetric ? 'N' : 'D'; }
  function sideKeyOf(sfx) { return sfx === 'N' ? 'nds' : 'drive'; }
  function dirv(phi) { return [-Math.cos(phi * D2R), -Math.sin(phi * D2R)]; }
  /* Put the point after bend i (the next bend, or the BB point) on the line leaving at phiOut, keeping its distance.
     Returns a reason if that point is locked. */
  function placeNext(C, from, i, phiOut) {
    var n = C.pts.length, d = dirv(phiOut);
    if (i + 1 < n) {
      var q = C.pts[i + 1];
      var len = Math.sqrt(Math.pow(q.x - from[0], 2) + Math.pow(q.v - from[1], 2)), nx = from[0] + d[0] * len, nv = from[1] + d[1] * len;
      if (q.lp) return Math.abs(nx - q.x) + Math.abs(nv - q.v) < 0.06 ? '' : 'bend ' + (i + 2) + ' is position-locked, so it cannot move to keep that angle';
      q.x = nx; q.v = nv;
    } else {
      if (Math.abs(phiOut) > 80) return 'that would send the stay off the drawing';
      var ng = chainGap(state, from, phiOut);
      if (C.bbLock) return Math.abs(ng - C.gap) < 0.06 ? '' : 'the BB point is locked, so it cannot move to keep that angle';
      C.gap = ng;
    }
    return '';
  }
  /* Apply the rules, working out from the dropout: auto center or manual offset and angle at the dropout,
     then every held angle. The next unlocked point toward the BB gives. Returns '' or the reason it cannot. */
  var FIX_ANG = [0, 20]; /* realistic dropout angles for a premade stay */
  var TIP_CUT = 10; /* mm cut off the tip of a premade stay to start with */
  function fixedModel() { var M = STAYS[state.stay]; return M && M.fixed ? M : null; }
  /* A fixed stay model: its bends are built in, so the whole stay follows from the dropout offset and angle. */
  function layFixed(C, M, di) {
    if (C.auto) C.o = (di.hood.v[0] + di.hood.v[1]) / 2 + di.hood.u * Math.tan(C.ang * D2R);
    C.cut = Math.max(0, Math.min(M.bends[0].d - 25, C.cut == null ? TIP_CUT : C.cut)); /* mm cut off the tip before the dropout miter */
    var at = [state.cs, state.old / 2 + C.o], phi = C.ang, done = C.cut - di.hood.u / Math.cos(C.ang * D2R); /* the cut end sits at the hood face */
    C.pts = M.bends.map(function (b) { var d = dirv(phi), len = b.d - done; at = [at[0] + d[0] * len, at[1] + d[1] * len]; done = b.d; phi += b.ang; return { x: at[0], v: at[1], clr: b.clr, fx: true }; });
    C.gap = chainGap(state, at, phi);
  }
  function solve(sfx) {
    var C = state['chain' + sfx], di = DROPOUT_INFO[state.dropout] || DROPOUT_INFO.plate, n = C.pts.length, why = '', M = fixedModel();
    if (M) {
      if (C.bbLock) C.want = C.hg; /* BB control on: keep landing at the held edge distance, whatever else changes */
      if (C.want != null) { /* the BB edge distance was set: find the dropout angle that lands there */
        var lo = FIX_ANG[0], hi = FIX_ANG[1], want = C.want; delete C.want;
        for (var it = 0; it < 40; it++) { C.ang = (lo + hi) / 2; layFixed(C, M, di); if (C.gap > want) hi = C.ang; else lo = C.ang; }
      }
      layFixed(C, M, di);
      if (C.ang < FIX_ANG[0] - 1e-6 || C.ang > FIX_ANG[1] + 1e-6) return 'a stock stay can leave the dropout at ' + FIX_ANG[0] + '\u00B0 to ' + FIX_ANG[1] + '\u00B0 only';
      return isFinite(C.gap) ? '' : 'that would send the stay off the drawing';
    }
    function first() { return n ? [C.pts[0].x, C.pts[0].v] : [state.bbOD / 2, chainEnd(state, [state.cs, state.old / 2 + C.o], C.gap)]; }
    if (C.auto) {
      for (var k = 0; k < 6; k++) { var th = chainDir([state.cs, state.old / 2 + C.o], first()); C.o = (di.hood.v[0] + di.hood.v[1]) / 2 + di.hood.u * Math.tan(th * D2R); }
      C.ang = chainDir([state.cs, state.old / 2 + C.o], first());
    } else C.ang = chainDir([state.cs, state.old / 2 + C.o], first()); /* control point or locked: the offset is yours, the angle follows the next point */
    var prev = [state.cs, state.old / 2 + C.o];
    for (var i = 0; i < n; i++) {
      var p = C.pts[i], here = [p.x, p.v];
      if (p.la) { why = placeNext(C, here, i, chainDir(prev, here) + p.a); if (why) return why.replace('that angle', 'the held angle at bend ' + (i + 1)); }
      prev = here;
    }
    return '';
  }
  /* numbers shown for a point, all worked out from the points */
  function readField(sfx, i, f) {
    var C = state['chain' + sfx], cp = chainParams(state, sfx);
    if (i < 0) return f === 'o' ? C.o : f === 'cut' ? (C.cut || 0) : cp.phis[0];
    if (i >= C.pts.length) return C.gap;
    return f === 'clr' ? C.pts[i].clr : f === 'ang' ? cp.bends[i].ang : cp.lens[i];
  }
  /* typing a number moves a point. Returns '' or the reason it cannot. */
  function writeField(sfx, i, f, v) {
    var C = state['chain' + sfx], cp = chainParams(state, sfx), n = C.pts.length;
    var M = fixedModel();
    if (M && C.bbLock) return 'the BB lock is on. Turn it off to change the angle';
    if (i < 0) {
      if (f === 'cut') { if (!tipCut()) return 'only a stock or tapered stay has a tip to cut'; C.cut = Math.max(0, Math.min(M ? 1e9 : 400, v)); return ''; }
      if (f === 'ang') { if (M) { C.ang = v; return ''; } return placeNext(C, [state.cs, state.old / 2 + C.o], -1, v).replace('that angle', 'that dropout angle'); } /* typing the angle swings the first section */
      if (C.auto) return 'the dropout is on auto center';
      if (C.oLock) return 'the dropout point is locked';
      C.o = v; return '';
    }
    if (i >= n) { if (M) { C.want = v; return ''; } if (C.bbLock) return 'the BB point is locked'; C.gap = v; return ''; }
    if (M) return 'the bends on a stock stay are fixed';
    var p = C.pts[i];
    if (f === 'clr') { p.clr = Math.max(5, v); return ''; }
    if (f === 'ang') { if (p.la) { p.a = v; return ''; } return placeNext(C, [p.x, p.v], i, cp.phis[i] + v); }
    if (p.lp) return 'bend ' + (i + 1) + ' is position-locked';
    var d = dirv(cp.phis[i]), a = cp.all[i]; p.x = a[0] + d[0] * Math.max(1, v); p.v = a[1] + d[1] * Math.max(1, v); return '';
  }

  /* ---------- limits: a change that breaks one is refused ---------- */
  var MIN_STRAIGHT = 3, MAX_LEG_ANGLE = 40, MAX_FLARE = 30;
  function designFault(m) {
    var why = '', hw = state.csW / 2, out = state.old / 2 + MAX_FLARE;
    ['drive', 'nds'].forEach(function (k) {
      var st = m.stays[k]; if (!st || why) return;
      st.legs.forEach(function (L) {
        if (why) return;
        var pts = [[L.x0, L.y0], [L.x1, L.y1]];
        if (!pts.every(function (p) { return isFinite(p[0]) && isFinite(p[1]); }) || !isFinite(L.phi)) { why = 'that would send the stay off the drawing'; return; }
        if (Math.abs(L.phi) > MAX_LEG_ANGLE) { why = 'a section would run more than ' + MAX_LEG_ANGLE + '° off straight'; return; }
        if (L.ub - L.ua < MIN_STRAIGHT - 1e-6) { why = 'a straight section would be shorter than ' + MIN_STRAIGHT + ' mm'; return; }
        pts.forEach(function (p) {
          var v = st.side * p[1];
          if (v - hw < 0 && !fixedModel()) why = 'the stay would cross the centerline'; /* a premade stay may cross: its shape is what it is */
          else if (v + hw > out) why = 'the stay would flare more than ' + MAX_FLARE + ' mm outside the dropouts';
        });
      });
    });
    var M = fixedModel();
    if (M && !why) ['drive', 'nds'].forEach(function (k) { var st = m.stays[k]; if (st && st.used > M.len) why = 'the stay would need ' + Math.ceil(st.used) + ' mm of tube and this model is ' + M.len + ' mm long'; });
    return why;
  }
  var flashTimer = null;
  function flash(msg) { var el = $('note'); el.textContent = msg; el.hidden = false; clearTimeout(flashTimer); flashTimer = setTimeout(function () { el.hidden = true; }, 2800); }

  /* ---------- drawing ---------- */
  function S(X, Y) { return state.vertical ? [Y, X] : [-X, Y]; } /* world to drawing */
  function Wd(w) { return state.vertical ? { X: w.y, Y: w.x } : { X: -w.x, Y: w.y }; } /* drawing to world */
  function f2(p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }
  function svgFor(m) {
    var out = '';
    m.prims.forEach(function (p) {
      if (p.k === 'text') { out += '<text class="d-' + p.cls + '" x="' + p.x.toFixed(2) + '" y="' + p.y.toFixed(2) + '" font-size="' + p.size + '" text-anchor="' + p.anchor + '">' + esc(p.s) + '</text>'; return; }
      var d = p.pts.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('') + (p.closed ? 'Z' : '');
      out += '<path class="d-' + p.cls + '" d="' + d + '"/>';
    });
    if (state.showTiles) {
      var T = tileLayout(m, state.paper), i = 0;
      for (var r = 0; r < T.rows; r++) for (var c = 0; c < T.cols; c++) {
        i++; var x = T.ox + c * (T.cw - T.overlap), y = T.oy + r * (T.ch - T.overlap);
        out += '<rect class="d-tile" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + T.cw.toFixed(2) + '" height="' + T.ch.toFixed(2) + '"/>';
        out += '<text class="d-tiletext" x="' + (x + 3).toFixed(2) + '" y="' + (y + 6).toFixed(2) + '" font-size="3.4">SHEET ' + i + '</text>';
      }
    }
    return out;
  }

  /* Everything below is on screen only: it is never part of the model, so it never prints. */
  var sel = { t: 'cp', sfx: 'D', i: 0 }; /* selected control point (i: -1 dropout, n BB) or { t: 'dm', key, i } dimple */
  /* strips along the straight sections: hover shows where a new control point would go, click places it */
  function grabSvg(m) {
    return ''; /* off: placing bends by clicking the stay was too easy to do by accident. Bends are added on the timeline. */
    var o = '';
    if (fixedModel()) return '<circle id="ghost" class="ghost" r="3.2" cx="0" cy="0" visibility="hidden"/>';
    ['drive', 'nds'].forEach(function (sk) {
      var st = m.stays[sk]; if (!st) return;
      st.legs.forEach(function (L, k) {
        o += '<path class="grab" data-seg="' + sk + '" data-k="' + k + '" style="stroke-width:' + Math.max(state.csW, 10) + 'px" d="M' + f2(S(L.x0, L.y0)) + 'L' + f2(S(L.x1, L.y1)) + '"/>';
      });
    });
    return o + '<circle id="ghost" class="ghost" r="3.2" cx="0" cy="0" visibility="hidden"/>';
  }
  function cpClass(C, i) {
    if (i < 0) return C.auto ? 'auto' : C.oLock ? 'lock' : 'free';
    if (i >= C.pts.length) return C.bbLock ? 'lock' : 'free';
    var p = C.pts[i]; return p.fx ? 'fixed' : p.lp && p.la ? 'both' : p.lp ? 'lock' : p.la ? 'hold' : 'free';
  }
  function pointsSvg(m) {
    var o = '', phase = (Date.now() % 1800) / 1000;
    /* the axle: grab it anywhere along its line and drag to change the chainstay length */
    var ax0 = S(state.cs, -state.old / 2), ax1 = S(state.cs, state.old / 2), axc = S(state.cs, 0);
    o += '<path class="axle-hit' + (state.vertical ? ' v' : '') + '" data-axle="1" d="M' + f2(ax0) + 'L' + f2(ax1) + '"/>' +
      '<rect class="axle-grip" data-axle="1" x="' + (axc[0] - 3).toFixed(2) + '" y="' + (axc[1] - 3).toFixed(2) + '" width="6" height="6" transform="rotate(45 ' + f2(axc) + ')"/>';
    /* chainstay length at the axle point: click the number to type it; the padlock stops the axle being dragged */
    var lx = axc[0] + 6, ly = axc[1] + (state.vertical ? 5 : -15), lk = state.csLock;
    o += '<text class="tb-lab" x="' + lx + '" y="' + (ly - 1.5) + '" font-size="3.2">CS LENGTH</text>' + tbBox(lx, ly, 22, 9, 'tb-val', 'data-edit="cs"', fmt(state.cs), 4.2);
    o += '<g class="tb-btn' + (lk ? ' tb-on' : '') + '" data-act="cslock"><title>' + (lk ? 'Unlock the chainstay length' : 'Lock the chainstay length') + '</title><rect class="tb-box" x="' + (lx + 23) + '" y="' + ly + '" width="9" height="9"/>' +
      '<g transform="translate(' + (lx + 27.5) + ' ' + (ly + 5.2) + ')"><rect class="pad-body" x="-2.1" y="-0.4" width="4.2" height="3.2"/><path class="pad-arc" d="' + (lk ? 'M-1.3 -0.4V-1.6A1.3 1.3 0 0 1 1.3 -1.6V-0.4' : 'M-1.3 -0.4V-2.2A1.3 1.3 0 0 1 1.3 -2.2V-1.9') + '"/></g></g>';
    if (lk) o = o.replace('class="axle-hit', 'class="axle-hit locked').replace('class="axle-grip"', 'class="axle-grip locked"');
    ['drive', 'nds'].forEach(function (sk) {
      var st = m.stays[sk]; if (!st) return;
      var sfx = sfxOf(sk), C = state['chain' + sfx];
      var onlyBB = !!fixedModel(); /* a premade stay has one handle: the BB point, which swings the stay about the dropout */
      if (tipCut() && st.tip) { /* the tip of the uncut tube: drag it along the stay to set how much is cut off before the dropout miter */
        var tp = S(st.tip[0], st.tip[1]), ton = sel.t === 'cp' && sel.sfx === sfx && sel.i === -1;
        o += '<g class="cp free tipcp' + (ton ? ' sel' : '') + '" data-cp="' + sk + '" data-i="-2"><circle class="cp-ring" cx="' + tp[0].toFixed(2) + '" cy="' + tp[1].toFixed(2) + '" r="2.4" style="animation-delay:-' + phase.toFixed(2) + 's"/>' +
          '<circle class="cp-hit" cx="' + tp[0].toFixed(2) + '" cy="' + tp[1].toFixed(2) + '" r="4.5"/><rect class="cp-dot" x="' + (tp[0] - 1.6).toFixed(2) + '" y="' + (tp[1] - 1.6).toFixed(2) + '" width="3.2" height="3.2"/></g>';
      }
      st.chain.all.forEach(function (a, j) {
        if (onlyBB && j !== st.chain.all.length - 1 && !(j === 0 && !C.auto)) return; /* plus the dropout point once auto center is off */
        /* the BB point sits on the stay's outer edge at the shell, which is what its edge distance measures */
        var i = j - 1, av = j === st.chain.all.length - 1 ? state.bbW / 2 - C.gap : a[1], p = S(a[0], st.side * av), on = sel.t === 'cp' && sel.sfx === sfx && sel.i === i;
        o += '<g class="cp ' + cpClass(C, i) + (on ? ' sel' : '') + '" data-cp="' + sk + '" data-i="' + i + '">' +
          '<circle class="cp-ring" cx="' + p[0].toFixed(2) + '" cy="' + p[1].toFixed(2) + '" r="4" style="animation-delay:-' + phase.toFixed(2) + 's"/>' +
          '<circle class="cp-hit" cx="' + p[0].toFixed(2) + '" cy="' + p[1].toFixed(2) + '" r="6.5"/>' +
          '<circle class="cp-dot" cx="' + p[0].toFixed(2) + '" cy="' + p[1].toFixed(2) + '" r="2.6"/></g>';
      });
    });
    return o;
  }

  /* clearance callouts, on screen only. Crank arm: 6 mm or more is green, under that yellow, 1 mm or less red.
     Chainring: 3 mm or more is green, under that down to touching yellow, past touching red. */
  /* crank arm to stay: 8 and up green, over 1 yellow, 1 or less red. chainring to stay: 3 and up green, over 1 yellow, 1 or less red. */
  function clearGrade(c) { return c.kind === 'crank' ? (c.d >= 8 ? 'ok' : c.d > 1 ? 'warn' : 'bad') : (c.d >= 3 ? 'ok' : c.d > 1 ? 'warn' : 'bad'); }
  function clearSvg(m) {
    var o = '';
    (m.clear || []).forEach(function (c) {
      var a = S(c.a[0], c.a[1]), b = S(c.b[0], c.b[1]), g = clearGrade(c), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var horiz = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]), txt = (Math.round(c.d * 10) / 10).toFixed(1);
      o += '<g class="clr ' + g + '"><path d="M' + f2(a) + 'L' + f2(b) + '"/><circle cx="' + a[0].toFixed(2) + '" cy="' + a[1].toFixed(2) + '" r="0.9"/><circle cx="' + b[0].toFixed(2) + '" cy="' + b[1].toFixed(2) + '" r="0.9"/>' +
        '<text x="' + (horiz ? mx : mx + 2.5).toFixed(2) + '" y="' + (horiz ? my - 2 : my + 1.2).toFixed(2) + '" font-size="4.6" text-anchor="' + (horiz ? 'middle' : 'start') + '">' + esc(txt) + '</text></g>';
    });
    return o;
  }
  /* Builder's checks, drawn in the same three colors as the clearances.
     Flat mount boss into the stay: under 1 red, 1 to 2 yellow, over 2 green; not touching makes the whole boss red.
     Stay left beside the boss: 8 and up green, 5 and up yellow, under 5 red. */
  function adviceSvg(m) {
    var o = '';
    /* each mark is just a colored line; hovering it shows the number */
    function mark(g, d, tip, at, anchor) {
      return '<g class="clr adv ' + g + '"><path class="hit" d="' + d + '"/><path d="' + d + '"/>' +
        '<text x="' + at[0].toFixed(2) + '" y="' + at[1].toFixed(2) + '" font-size="4.2" text-anchor="' + (anchor || 'start') + '">' + esc(tip) + '</text></g>';
    }
    function n1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
    /* dropout hood showing past each edge of the stay, along the hood face: 3 and up green, less is yellow, the stay more than 0.5 past the hood is red */
    ['drive', 'nds'].forEach(function (k) {
      var st = m.stays[k], H = st && st.hood; if (!H || !(H.v1 > H.v0)) return;
      [[H.v0, H.e0, H.e0 - H.v0, -1], [H.v1, H.e1, H.v1 - H.e1, 1]].forEach(function (q) {
        var a = S(H.x, st.side * (H.base + q[0])), b = S(H.x, st.side * (H.base + q[1])), d = q[2], g = d >= 3 ? 'ok' : d >= -0.5 ? 'warn' : 'bad';
        var out = S(H.x, st.side * (H.base + q[0] + q[3] * 4)), horiz = Math.abs(out[0] - a[0]) > Math.abs(out[1] - a[1]);
        o += mark(g, 'M' + f2(a) + 'L' + f2(b), 'HOOD ' + n1(d), [horiz ? out[0] : a[0] + 3, (horiz ? a[1] - 3 : out[1]) + 1.2], horiz ? 'middle' : 'start');
      });
    });
    /* stay's outer edge to the BB shell face, along the shell: 6 and up green, over 4 yellow, 4 or less red */
    ['drive', 'nds'].forEach(function (k) {
      var st = m.stays[k]; if (!st) return;
      var C = state['chain' + (k === 'drive' || state.symmetric ? 'D' : 'N')], x = st.chain.all[st.chain.all.length - 1][0], gap = C.gap;
      var a = S(x, st.side * (state.bbW / 2 - gap)), b = S(x, st.side * state.bbW / 2), g = gap >= 6 ? 'ok' : gap > 4 ? 'warn' : 'bad';
      var horiz = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      o += mark(g, 'M' + f2(a) + 'L' + f2(b), 'EDGE ' + n1(gap), [horiz ? mx : mx + 3, horiz ? my + 6 : my + 1.4], horiz ? 'middle' : 'start');
    });
    /* flat mount bosses. The boss nearest the dropout is the one that can miss the stay, so it shows only its bite (the outline inside the stay).
       The boss farthest from the dropout is the one that can cut too deep, so it shows only the line across the stay that is left. */
    var fms = (m.advice || []).filter(function (c) { return c.kind === 'fm'; });
    fms.forEach(function (c, bi) {
      var line = function (pts, close) { return 'M' + pts.map(function (p) { return f2(S(p[0], p[1])); }).join('L') + (close ? 'Z' : ''); };
      var cc = S(c.center[0], c.center[1]), fb = S(c.b[0], c.b[1]), fl = Math.sqrt(Math.pow(fb[0] - cc[0], 2) + Math.pow(fb[1] - cc[1], 2)) || 1, lab = [fb[0] + (fb[0] - cc[0]) / fl * 6 + 2, fb[1] + (fb[1] - cc[1]) / fl * 6 + 1.4]; /* the number appears beyond the stay's far edge, clear of the boss dimensions */
      if (c.overlap <= 0) { o += mark('bad', line(c.outline, true), 'NOT TOUCHING, ' + n1(-c.overlap) + ' SHORT', lab); return; }
      if (c.left <= 0) { o += mark('bad', line(c.outline, true), 'THROUGH THE STAY', lab); return; }
      var g1 = c.overlap < 1 ? 'bad' : c.overlap <= 2 ? 'warn' : 'ok', g2 = c.left >= 8 ? 'ok' : c.left >= 5 ? 'warn' : 'bad'; /* at least 5 of stay must be left */
      var tip = 'BITE ' + n1(c.overlap) + '  LEFT ' + n1(c.left), far = fms.length > 1 && bi === fms.length - 1;
      if (far) o += mark(g2, 'M' + f2(S(c.a[0], c.a[1])) + 'L' + f2(S(c.b[0], c.b[1])), tip, lab);
      else o += mark(g1, c.arc.filter(function (r) { return r.length > 1; }).map(function (r) { return line(r); }).join(''), tip, lab);
    });
    return o;
  }
  var TB_S = 1.45, TB_H = 22 * TB_S + 6, TL_H = 136, TL_W = 240, TL_GAP = 38, TL_UP = 38 + 30 + 10 + 28, TL_DOWN = 38 + 30 + 9 + 69 + 10;
  function getP(path) { return path.split('.').reduce(function (o, k) { return o[k]; }, state); }
  function setP(path, v) { var ks = path.split('.'), o = state; for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; }
  function clampKey(key, v) { if (key === 'cs') return Math.max(300, Math.min(520, v)); return /\.dia$/.test(key) ? Math.max(10, v) : /\.depth$/.test(key) ? Math.max(0, v) : v; }
  function tbBox(x, y, w, h, cls, attrs, label, fs) {
    return '<g class="' + cls + '" ' + attrs + '><rect class="tb-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<text class="tb-text" x="' + (x + w / 2) + '" y="' + (y + h / 2 + fs * 0.36) + '" font-size="' + fs + '" text-anchor="middle">' + esc(label) + '</text></g>';
  }
  function tbLab(x, y, txt, fs) { return '<text class="tb-lab" x="' + x + '" y="' + y + '" font-size="' + (fs || 3.6) + '">' + esc(txt) + '</text>'; }
  /* - value + for a dimple value stored at a path */
  function stepP(x, y, label, key, step, lw, vw) {
    var h = 8.5, fs = 3.6, o = tbLab(x, y + h / 2 + fs * 0.36, label); x += lw;
    o += tbBox(x, y, h, h, 'tb-btn', 'data-act="step" data-key="' + key + '" data-step="-' + step + '"', '-', fs); x += h;
    o += tbBox(x, y, vw, h, 'tb-val', 'data-edit="' + key + '"', fmt(getP(key)), fs); x += vw;
    return o + tbBox(x, y, h, h, 'tb-btn', 'data-act="step" data-key="' + key + '" data-step="' + step + '"', '+', fs);
  }
  /* - value + for a control point number; off = shown but not editable (it is being worked out for you) */
  function stepF(x, y, label, sfx, i, f, step, unit, lw, vw, off) {
    var h = 8.5, fs = 3.6, at = 'data-sfx="' + sfx + '" data-i="' + i + '" data-f="' + f + '"', val = readField(sfx, i, f).toFixed(1) + unit;
    var o = tbLab(x, y + h / 2 + fs * 0.36, label); x += lw;
    if (off) return o + tbBox(x + h, y, vw, h, 'tb-dis', '', val, fs);
    o += tbBox(x, y, h, h, 'tb-btn', 'data-act="stepf" ' + at + ' data-step="-' + step + '"', '-', fs); x += h;
    o += tbBox(x, y, vw, h, 'tb-val', 'data-editf="1" ' + at, val, fs); x += vw;
    return o + tbBox(x, y, h, h, 'tb-btn', 'data-act="stepf" ' + at + ' data-step="' + step + '"', '+', fs);
  }
  /* On screen, lay things out around the drawing as it is with dimensions on, so turning dimensions off and on moves nothing. The PDF still uses the true bounds. */
  function screenBox() {
    if (state.showDims) return model.bbox;
    if (!model.dimBox) { var s2 = clone(state); s2.showDims = true; model.dimBox = buildModel(s2, DROPOUTS).bbox; }
    return model.dimBox;
  }
  function toolbarSvg(m) {
    if (!state.showStay) return '';
    var b = screenBox(), out = '';
    var t1 = state.symmetric ? 'BOTH SIDES' : 'DRIVE SIDE';
    if (state.vertical) {
      out += timeline(m, 'drive', 'D', t1, { x: b.x + b.w + 10 });
      if (!state.symmetric) out += timeline(m, 'nds', 'N', 'NON-DRIVE SIDE', { x: b.x + b.w + 10 + TL_W });
      return out;
    }
    /* both timelines sit the same distance from the drawing: drive side below, non-drive side above */
    var y = b.y + b.h;
    out += timeline(m, 'drive', 'D', t1, { y: y });
    if (!state.symmetric) out += timeline(m, 'nds', 'N', 'NON-DRIVE SIDE', { y: b.y, up: true, boxY: y + TL_GAP + 2 * 15 + 9 }); /* its box opens in the same place as the drive side one */ /* above the drawing, beside the stay it controls */
    return out;
  }
  /* Timelines, lined up with the drawing: control points on the first bar, dimples on the second.
     The selected item's settings sit beyond the bars, so nothing covers the model. */
  function timeline(m, sideKey, sfx, title, pos) {
    var V = pos.x !== undefined, st = m.stays[sideKey], cs = state.cs, UP = !V && !!pos.up, D1 = UP ? -1 : 1, /* UP: a timeline above the drawing is mirrored, bends bar nearest the stay, box opening away from it */
      c0 = V ? pos.x : UP ? pos.y - TL_GAP : pos.y + TL_GAP, o = '<g class="tl">', boxes = '';
    if (!st) return '';
    function pt(t, off) { return V ? [c0 + off, t] : [-t, c0 + D1 * off]; }
    var C = state['chain' + sfx], cp = st.chain, n = C.pts.length, dk = 'dimples' + sfx, GAP = V ? 44 : 15, K = 1.5, W = 81;
    var HY = UP ? c0 + 9.5 : c0 - 6.5; var tx = V ? c0 : -cs + 14, ty = V ? cs + 16 : HY; /* the title sits in the gap between the bends bar and the drawing */
    o += '<text class="tb-head" x="' + tx + '" y="' + ty + '" font-size="4.4">' + title + '</text>';
    var bx0 = V ? c0 : -cs + 86, by0 = V ? cs + 20 : pos.y - 2.5;
    var FX = fixedModel();
    /* three bars: control points, inside dimples, outside dimples. Clicking a bar adds one at that spot. */
    [[0, 'cp'], [GAP, 'in'], [2 * GAP, 'out']].forEach(function (b) {
      var r = b[0];
      o += '<path class="tl-bar" d="M' + f2(pt(0, r)) + 'L' + f2(pt(cs, r)) + 'M' + f2(pt(0, r - 4)) + 'L' + f2(pt(0, r + 4)) + 'M' + f2(pt(cs, r - 4)) + 'L' + f2(pt(cs, r + 4)) + '"/>';
      if (!(FX && b[1] === 'cp')) {
        o += '<path class="tl-hit" data-bar="' + b[1] + '" data-sfx="' + sfx + '" d="M' + f2(pt(0, r)) + 'L' + f2(pt(cs, r)) + '"/>';
        var pp = pt(-10, r); /* a + past the BB end of the bar adds one in a sensible place; clicking the bar itself adds one right there */
        o += tbBox(pp[0] - 3.5, pp[1] - 3.5, 7, 7, 'tb-btn tl-add', b[1] === 'cp' ? 'data-act="addbend" data-sfx="' + sfx + '"' : 'data-act="adddimple" data-key="' + dk + '" data-edge="' + b[1] + '"', '+', 5);
      }
    });
    ['BENDS', 'INSIDE DIMPLE', 'OUTSIDE DIMPLE'].forEach(function (nm, q) {
      if (V) o += '<text class="tb-lab" x="' + (c0 + q * GAP) + '" y="-8" font-size="3.6" text-anchor="middle">' + nm + '</text>';
      else o += '<text class="tb-lab" x="' + (-cs - 8) + '" y="' + (c0 + D1 * q * GAP + 1.3) + '" font-size="3.6" text-anchor="end">' + nm + '</text>';
    });
    function box(h, bh, body, note) {
      var bx = V ? c0 + 2 * GAP + 10 : Math.max(-cs, Math.min(-W * K, h[0] - W * K / 2)), by = V ? Math.max(-20, h[1] - bh * K / 2) : UP ? pos.boxY : c0 + 2 * GAP + 9;
      boxes += '<g transform="translate(' + bx.toFixed(2) + ' ' + by.toFixed(2) + ') scale(' + K + ')" data-tbpanel="1"><rect class="tb-box" x="0" y="0" width="' + W + '" height="' + bh + '"/>' + body + '</g>';
      if (note && !state.symmetric) note = (sfx === 'N' ? 'NON-DRIVE SIDE: ' : 'DRIVE SIDE: ') + note;
      if (note) boxes += '<text class="tb-lab" x="' + (V ? bx : bx + W * K + 4).toFixed(2) + '" y="' + (V ? by + bh * K + 6 : by + 13).toFixed(2) + '" font-size="4.2">' + esc(note) + '</text>';
    }
    function isEndF(i, n) { return i < 0 || i >= n; }
    function shortLab(h, r, txt) {
      if (V) o += '<text class="tb-lab" x="' + (c0 + r + 8) + '" y="' + (h[1] + 1.4).toFixed(2) + '" font-size="3.8">' + esc(txt) + '</text>';
      else o += '<text class="tb-lab" x="' + h[0].toFixed(2) + '" y="' + (c0 + D1 * r + 9.5) + '" font-size="3.8" text-anchor="middle">' + esc(txt) + '</text>';
    }
    /* control points: dropout, bends, BB */
    cp.all.forEach(function (a, j) {
      var i = j - 1, h = pt(a[0], 0), on = sel.t === 'cp' && sel.sfx === sfx && sel.i === i, cls = cpClass(C, i), at = 'data-sfx="' + sfx + '" data-i="' + i + '"';
      var isEnd = i < 0 || i >= n, lab = i < 0 ? 'DO' : i >= n ? 'BB' : String(i + 1);
      if (!isEnd) o += '<path class="tl-guide" d="M' + f2(pt(a[0], -5)) + 'L' + f2(S(a[0], st.side * a[1])) + '"/>';
      if (on && i < 0) {
        /* three-position switch: pick a mode directly */
        var mode = C.auto ? 'auto' : C.oLock ? 'lock' : 'free';
        box(h, tipCut() ? 46 : 35.5, [['auto', 'AUTO CENTER'], ['free', 'CONTROL POINT'], ['lock', 'LOCKED']].map(function (mo, q) {
            return tbBox(3 + q * 25, 3, 25, 8.5, 'tb-btn tb-seg' + (mode === mo[0] ? ' tb-on' : ''), 'data-act="dmode" data-m="' + mo[0] + '" ' + at, mo[1], 2.7);
          }).join('') +
          stepF(3, 13.5, 'OFFSET', sfx, i, 'o', 0.1, '', 16, 20, C.auto || C.oLock) + stepF(3, 24, 'ANGLE', sfx, i, 'ang', 0.1, '°', 16, 20, FX && C.bbLock) +
          (tipCut() ? stepF(3, 34.5, 'TIP CUT', sfx, i, 'cut', 1, '', 21, 20) : ''),
          'Dropout');
      } else if (on && i >= n && FX) {
        box(h, 25, stepF(3, 3, 'EDGE DISTANCE', sfx, i, 'gap', 0.5, '', 37, 18, C.bbLock) +
          tbBox(3, 13.5, 24, 8.5, 'tb-btn' + (C.bbLock ? ' tb-on' : ''), 'data-act="bblock" ' + at, C.bbLock ? 'LOCKED' : 'LOCK', 3.4), 'BB');
      } else if (on && !isEndF(i, n) && FX) {
        box(h, 25, stepF(3, 3, 'CLR', sfx, i, 'clr', 5, '', 14, 20, true) + stepF(3, 13.5, 'ANG', sfx, i, 'ang', 0.1, '\u00B0', 14, 20, true) + tbLab(56, 14, 'fixed', 3), 'Bend ' + (i + 1));
      } else if (on && i >= n) {
        box(h, 25, stepF(3, 3, 'EDGE DISTANCE', sfx, i, 'gap', 0.5, '', 37, 18, C.bbLock) +
          tbBox(3, 13.5, 24, 8.5, 'tb-btn' + (C.bbLock ? ' tb-on' : ''), 'data-act="bblock" ' + at, C.bbLock ? 'LOCKED' : 'LOCK', 3.4), 'BB');
      } else if (on) {
        var p = C.pts[i];
        box(h, 35.5, stepF(3, 3, 'CLR', sfx, i, 'clr', 5, '', 14, 20) +
          tbBox(57, 3, 21, 8.5, 'tb-btn', 'data-act="delcp" ' + at, 'DELETE', 3.2) +
          stepF(3, 13.5, 'ANG', sfx, i, 'ang', 0.1, '\u00B0', 14, 20) +
          tbBox(57, 13.5, 21, 8.5, 'tb-btn' + (p.la ? ' tb-on' : ''), 'data-act="la" ' + at, p.la ? 'HELD' : 'HOLD', 3.2) +
          stepF(3, 24, 'DIST', sfx, i, 'dist', 1, '', 14, 20, p.lp) +
          tbBox(57, 24, 21, 8.5, 'tb-btn' + (p.lp ? ' tb-on' : ''), 'data-act="lp" ' + at, p.lp ? 'XY LOCKED' : 'LOCK XY', 3), 'Bend ' + (i + 1));
      } else {
        shortLab(h, 0, i < 0 ? (C.auto ? 'AUTO' : C.oLock ? 'LOCKED' : 'O ' + C.o.toFixed(1)) : i >= n ? 'EDGE ' + C.gap.toFixed(1) : 'R' + fmt(C.pts[i].clr) + ' ' + cp.bends[i].ang.toFixed(1) + '°');
      }
      var hc = 'tl-handle ' + cls + (on ? ' on' : '');
      if (isEnd) o += '<rect class="' + hc + '" data-tl="cp" ' + at + ' x="' + (h[0] - 5.5).toFixed(2) + '" y="' + (h[1] - 4).toFixed(2) + '" width="11" height="8"/>';
      else o += '<circle class="' + hc + '" data-tl="cp" ' + at + ' cx="' + h[0].toFixed(2) + '" cy="' + h[1].toFixed(2) + '" r="4"/>';
      o += '<text class="tl-num" x="' + h[0].toFixed(2) + '" y="' + (h[1] + 1.4).toFixed(2) + '" font-size="' + (isEnd ? 3.4 : 4.2) + '" text-anchor="middle">' + lab + '</text>';
    });
    /* dimples */
    (state[dk] || []).forEach(function (dm, i) {
      var q = st.dimples[i], k = dk + '.' + i; if (!q) return;
      var DR = dm.edge === 'out' ? 2 * GAP : GAP, h = pt(q.x, DR), on = sel.t === 'dm' && sel.key === dk && sel.i === i;
      o += '<path class="tl-guide" d="M' + f2(pt(q.x, DR - 5)) + 'L' + f2(S(q.x, q.y)) + '"/>';
      if (on) {
        box(h, state.symmetric ? 35.5 : 25, stepP(3, 3, 'DIA', k + '.dia', 10, 14, 20) +
          tbBox(57, 3, 21, 8.5, 'tb-btn', 'data-act="delitem" data-key="' + dk + '" data-i="' + i + '"', 'DELETE', 3.2) +
          stepP(3, 13.5, 'DEPTH', k + '.depth', 0.5, 14, 20) +
          tbLab(state.symmetric ? 42 : 56, state.symmetric ? 29.6 : 19.5, dm.edge === 'out' ? 'OUTSIDE EDGE' : 'INSIDE EDGE', 3.2) +
          (state.symmetric ? tbBox(3, 24, 16, 8.5, 'tb-btn' + (dm.ds !== false ? ' tb-on' : ''), 'data-act="dside" data-which="ds" data-key="' + dk + '" data-i="' + i + '"', 'DS', 3.4) +
            tbBox(20.5, 24, 18, 8.5, 'tb-btn' + (dm.nds !== false ? ' tb-on' : ''), 'data-act="dside" data-which="nds" data-key="' + dk + '" data-i="' + i + '"', 'NDS', 3.4) : ''),
          (dm.edge === 'out' ? 'Outside dimple D' : 'Inside dimple D') + (q.order + 1));
      } else {
        shortLab(h, DR, 'Ø' + fmt(dm.dia) + ' x ' + fmt(dm.depth) + (state.symmetric && dm.nds === false ? ' DS' : state.symmetric && dm.ds === false ? ' NDS' : ''));
      }
      o += '<rect class="tl-handle' + (on ? ' on' : '') + '" data-tl="dm" data-key="' + dk + '" data-i="' + i + '" x="' + (h[0] - 5.5).toFixed(2) + '" y="' + (h[1] - 4).toFixed(2) + '" width="11" height="8"/>';
      o += '<text class="tl-num" x="' + h[0].toFixed(2) + '" y="' + (h[1] + 1.4).toFixed(2) + '" font-size="3.6" text-anchor="middle">D' + (q.order + 1) + '</text>';
    });
    return o + boxes + '</g>';
  }
  function tbExtra() {
    var n = state.symmetric ? 1 : 2;
    if (!state.showStay) return { w: 0, h: 0 };
    return state.vertical ? { w: 10 + TL_W * n, h: TB_H } : { w: 0, h: TL_DOWN };
  }
  function draw() {
    var svg = $('drawing'), b = screenBox();
    if (!view) {
      var ex = tbExtra(); var padL = state.showStay && !state.vertical ? Math.max(0, b.x - (-state.cs - 46)) : 0; var up = state.showStay && !state.vertical ? TL_UP : 0; /* room for the non-drive timeline, kept even when symmetric so the model does not jump */ view = { x: b.x - padL, y: b.y - up, w: Math.max(b.w + ex.w, state.showStay ? 395 : 0) + padL, h: b.h + ex.h + up };
      if (state.showTiles) { var T = tileLayout(model, state.paper), tw = T.cols * T.cw - (T.cols - 1) * T.overlap, th = T.rows * T.ch - (T.rows - 1) * T.overlap; var bot = Math.max(T.oy + th + 4, b.y + b.h + ex.h), rt = Math.max(T.ox + tw + 4, b.x + b.w + ex.w); view = { x: T.ox - 4, y: T.oy - 4, w: rt - (T.ox - 4), h: bot - (T.oy - 4) }; }
    }
    svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' '));
    svg.innerHTML = svgFor(model) + (state.showStay ? grabSvg(model) + toolbarSvg(model) + (state.showClear ? clearSvg(model) + adviceSvg(model) : '') + pointsSvg(model) : '');
  }
  function zoom(f, cx, cy) {
    if (cx === undefined) { cx = view.x + view.w / 2; cy = view.y + view.h / 2; }
    var nw = Math.max(15, Math.min(4000, view.w * f)), s = nw / view.w;
    view = { x: cx - (cx - view.x) * s, y: cy - (cy - view.y) * s, w: nw, h: view.h * s }; draw();
  }

  /* ---------- pointer: add, drag, select, pan ---------- */
  function setupPointer() {
    var svg = $('drawing'), pan = null, drag = null;
    function toWorld(e) {
      var r = svg.getBoundingClientRect(), sc = Math.max(view.w / r.width, view.h / r.height);
      return { x: view.x + view.w / 2 + (e.clientX - r.left - r.width / 2) * sc, y: view.y + view.h / 2 + (e.clientY - r.top - r.height / 2) * sc, sc: sc };
    }
    function sAtX(st, Xw) { var L = st.legs[0]; st.legs.forEach(function (q) { if (Xw <= q.x0) L = q; }); return L.s0 + (L.x0 - Xw) / Math.cos(L.phi * D2R); }
    function sRange(st) { var a = st.legs[0], z = st.legs[st.legs.length - 1]; return [a.ua + 3, z.s0 + z.ub - 3]; }
    /* nearest spot on a straight section's centerline, in the mirrored frame */
    function onLeg(st, k, e) {
      var L = st.legs[k], w = Wd(toWorld(e)), dx = L.x1 - L.x0, dy = L.y1 - L.y0, len2 = dx * dx + dy * dy;
      var t = Math.max(0.08, Math.min(0.92, ((w.X - L.x0) * dx + (w.Y - L.y0) * dy) / len2));
      return { X: L.x0 + dx * t, Y: L.y0 + dy * t };
    }
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = toWorld(e); zoom(e.deltaY > 0 ? 1.15 : 0.87, p.x, p.y); }, { passive: false });
    /* two fingers: pinch to zoom, and move both to pan. The point under the fingers stays under them. */
    var fingers = {}, pinch = null;
    function two() { var k = Object.keys(fingers); return k.length === 2 ? [fingers[k[0]], fingers[k[1]]] : null; }
    function pinchState() { var t = two(), dx = t[0].x - t[1].x, dy = t[0].y - t[1].y; return { d: Math.max(10, Math.sqrt(dx * dx + dy * dy)), mx: (t[0].x + t[1].x) / 2, my: (t[0].y + t[1].y) / 2 }; }
    svg.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') {
        fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (two()) { var ps = pinchState(), at = toWorld({ clientX: ps.mx, clientY: ps.my }); pan = null; drag = null; pinch = { d: ps.d, w: view.w, h: view.h, X: at.x, Y: at.y }; e.preventDefault(); return; }
      }
      closeEdit(true);
      var hit = e.target.closest ? e.target.closest('[data-act],[data-edit],[data-editf],[data-tl],[data-cp],[data-seg],[data-bar],[data-axle]') : null;
      if (!hit) { pan = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, inBox: !!(e.target.closest && e.target.closest('[data-tbpanel]')) }; svg.setPointerCapture(e.pointerId); return; }
      e.preventDefault();
      var A = function (n) { return hit.getAttribute(n); }, sfx = A('data-sfx'), i = +A('data-i'), key = A('data-key');
      if (A('data-axle')) { if (state.csLock) { flash('Chainstay length is locked.'); return; } drag = { t: 'axle' }; svg.setPointerCapture(e.pointerId); return; }
      if (A('data-bar')) { /* clicking a timeline bar adds a bend or a dimple at that spot, then you can keep dragging it */
        var bar = A('data-bar'), Xb = Wd(toWorld(e)).X, bst = model.stays[sideKeyOf(sfx)];
        if (bar === 'cp') {
          var cpp = chainParams(state, sfx), seg = -1;
          cpp.all.forEach(function (a, q) { if (q < cpp.all.length - 1 && Xb < a[0] - 8 && Xb > cpp.all[q + 1][0] + 8) seg = q; });
          if (seg < 0) return;
          var a0 = cpp.all[seg], a1 = cpp.all[seg + 1], tt = (Xb - a0[0]) / (a1[0] - a0[0]);
          state['chain' + sfx].pts.splice(seg, 0, { x: r1(Xb), v: r1(a0[1] + (a1[1] - a0[1]) * tt), clr: 230 });
          sel = { t: 'cp', sfx: sfx, i: seg }; drag = { t: 'slide', sfx: sfx, i: seg };
        } else {
          var dkey = 'dimples' + sfx, rgb = sRange(bst);
          state[dkey].push({ s: r1(Math.max(rgb[0], Math.min(rgb[1], sAtX(bst, Xb)))), dia: 200, depth: 4, edge: bar, ds: true, nds: bar !== 'out' });
          sel = { t: 'dm', key: dkey, i: state[dkey].length - 1 }; drag = { t: 'dm', key: dkey, i: state[dkey].length - 1 };
        }
        svg.setPointerCapture(e.pointerId); update(); return;
      }
      if (A('data-seg')) { /* place a new control point on this straight section and start dragging it */
        var sk = A('data-seg'), st = model.stays[sk], k = +A('data-k'), p = onLeg(st, k, e), sx = sfxOf(sk);
        state['chain' + sx].pts.splice(k, 0, { x: r1(p.X), v: r1(st.side * p.Y), clr: 230 });
        sel = { t: 'cp', sfx: sx, i: k }; drag = { t: 'cp', sk: sk, sfx: sx, i: k }; svg.setPointerCapture(e.pointerId); update(); return;
      }
      if (A('data-cp')) { sx = sfxOf(A('data-cp')); sel = { t: 'cp', sfx: sx, i: i === -2 ? -1 : i }; drag = { t: 'cp', sk: A('data-cp'), sfx: sx, i: i }; svg.setPointerCapture(e.pointerId); update(); return; }
      if (A('data-tl') === 'cp') { sel = { t: 'cp', sfx: sfx, i: i }; drag = { t: 'slide', sfx: sfx, i: i }; svg.setPointerCapture(e.pointerId); update(); return; }
      if (A('data-tl') === 'dm') { sel = { t: 'dm', key: key, i: i }; drag = { t: 'dm', key: key, i: i }; svg.setPointerCapture(e.pointerId); update(); return; }
      if (A('data-edit') || A('data-editf')) { openEdit(hit); return; }
      var act = A('data-act'), C = sfx ? state['chain' + sfx] : null, why = '';
      if (act === 'cslock') { state.csLock = !state.csLock; update(); return; }
      if (act === 'sym') { return;
      } else if (act === 'addbend') { /* in the middle of the longest straight section, on the line, so nothing moves yet */
        var cp = chainParams(state, sfx), best = 0; cp.lens.forEach(function (l, j) { if (l > cp.lens[best]) best = j; });
        var a = cp.all[best], b = cp.all[best + 1];
        C.pts.splice(best, 0, { x: r1((a[0] + b[0]) / 2), v: r1((a[1] + b[1]) / 2), clr: 230 }); sel = { t: 'cp', sfx: sfx, i: best };
      } else if (act === 'delcp') { C.pts.splice(i, 1); sel = { t: 'none' };
      } else if (act === 'dmode') { var dm = A('data-m'); C.auto = dm === 'auto'; C.oLock = dm === 'lock';
      } else if (act === 'bblock') { C.bbLock = !C.bbLock; C.hg = C.gap;
      } else if (act === 'lp') { C.pts[i].lp = !C.pts[i].lp;
      } else if (act === 'la') { var q = C.pts[i]; q.la = !q.la; if (q.la) q.a = chainParams(state, sfx).bends[i].ang;
      } else if (act === 'stepf') { why = writeField(sfx, i, A('data-f'), r1(readField(sfx, i, A('data-f')) + parseFloat(A('data-step'))));
      } else if (act === 'step') { setP(key, clampKey(key, r1(getP(key) + parseFloat(A('data-step')))));
      } else if (act === 'adddimple') { /* inside dimples start beside the tire; outside dimples start beside the chainring */
        var edge = A('data-edge') === 'out' ? 'out' : 'in', rb = model.ring && model.ring.big, sd = model.stays[/N$/.test(key) ? 'nds' : 'drive'], rg = sRange(sd);
        var s0 = sAtX(sd, edge === 'out' && rb ? rb[1] - 15 : state.cs - model.tire.Rc);
        while (state[key].some(function (d) { return Math.abs(d.s - s0) < 8; })) s0 -= 20;
        state[key].push({ s: Math.round(Math.max(rg[0], Math.min(rg[1], s0))), dia: 200, depth: 4, edge: edge, ds: true, nds: edge !== 'out' }); sel = { t: 'dm', key: key, i: state[key].length - 1 };
      } else if (act === 'dside') { /* which stays carry this dimple; never neither */
        var dq = state[key][i], wh = A('data-which'), ot = wh === 'ds' ? 'nds' : 'ds';
        dq[wh] = dq[wh] === false; if (dq[wh] === false && dq[ot] === false) dq[ot] = true;
      } else if (act === 'delitem') { state[key].splice(i, 1); sel = { t: 'none' }; }
      if (why) flash('Stopped: ' + why + '.'); else update();
    });
    svg.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { /* crosshair and position readout: X = mm behind the BB, Y = mm from the centerline, drive side positive */
        var cr = svg.parentNode.getBoundingClientRect(), wp = Wd(toWorld(e));
        $('xhH').hidden = false; $('xhV').hidden = false; $('xhH').style.top = (e.clientY - cr.top) + 'px'; $('xhV').style.left = (e.clientX - cr.left) + 'px';
        $('stXY').textContent = 'X ' + wp.X.toFixed(1) + '  Y ' + wp.Y.toFixed(1) + ' mm';
      }
      if (e.pointerType === 'touch' && fingers[e.pointerId]) fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch) {
        if (!two()) return;
        var ps = pinchState(), k = pinch.d / ps.d, nw = Math.max(15, Math.min(4000, pinch.w * k)); k = nw / pinch.w;
        view.w = nw; view.h = pinch.h * k;
        var now = toWorld({ clientX: ps.mx, clientY: ps.my }); view.x += pinch.X - now.x; view.y += pinch.Y - now.y;
        svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' ')); return;
      }
      if (pan) { var sc = toWorld(e).sc; view.x = pan.vx - (e.clientX - pan.x) * sc; view.y = pan.vy - (e.clientY - pan.y) * sc; svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' ')); return; }
      if (!drag) { /* hover: show where a click would place a point */
        var g = $('ghost'), tg = e.target; if (!g) return;
        if (tg && tg.getAttribute && tg.getAttribute('data-seg')) {
          var hp = onLeg(model.stays[tg.getAttribute('data-seg')], +tg.getAttribute('data-k'), e), sp = S(hp.X, hp.Y);
          g.setAttribute('cx', sp[0]); g.setAttribute('cy', sp[1]); g.setAttribute('visibility', 'visible');
        } else g.setAttribute('visibility', 'hidden');
        return;
      }
      var w = Wd(toWorld(e));
      if (drag.t === 'axle') { state.cs = Math.max(300, Math.min(520, Math.round(w.X))); $('cs').value = state.cs; update(); $('cs').value = state.cs; return; }
      if (drag.t === 'dm') {
        var sd = model.stays[/N$/.test(drag.key) ? 'nds' : 'drive'], rg = sRange(sd);
        state[drag.key][drag.i].s = r1(Math.max(rg[0], Math.min(rg[1], sAtX(sd, w.X)))); update(); return;
      }
      var C = state['chain' + drag.sfx], n = C.pts.length;
      if (drag.t === 'slide') { /* timeline: slide a bend along the section it sits on */
        if (drag.i < 0 || drag.i >= n || C.pts[drag.i].lp || fixedModel()) return;
        var cp = chainParams(state, drag.sfx), a = cp.all[drag.i], d = dirv(cp.phis[drag.i]), len = Math.max(4, (a[0] - w.X) / Math.cos(cp.phis[drag.i] * D2R));
        C.pts[drag.i].x = r1(a[0] + d[0] * len); C.pts[drag.i].v = r1(a[1] + d[1] * len); update(); return;
      }
      var side = model.stays[drag.sk].side, v = side * w.Y;
      if (drag.i === -2) { /* slide the tip along the first section */
        var st0 = model.stays[drag.sk], L0 = st0.legs[0], along = (w.X - L0.x0) * L0.d[0] + (w.Y - L0.y0) * L0.d[1];
        C.cut = Math.max(0, Math.round(st0.sHood - along)); update(); return;
      }
      var MF = fixedModel();
      if (drag.i < 0) { if (C.auto || C.oLock) return; C.o = r1(v - state.old / 2); }
      else if (drag.i >= n && MF) { if (C.bbLock) return; C.want = r1(state.bbW / 2 - v); }
      else if (MF) return;
      else if (drag.i >= n) { if (C.bbLock) return; C.gap = r1(state.bbW / 2 - v); }
      else { if (C.pts[drag.i].lp) return; C.pts[drag.i].x = r1(w.X); C.pts[drag.i].v = r1(v); }
      update();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function (e) {
      delete fingers[e.pointerId];
      if (pinch) { if (!two()) { pinch = null; draw(); } pan = null; drag = null; return; }
      /* a plain click away from the box (not a pan) closes it */
      if (pan && n === 'pointerup' && !pan.inBox && sel.t !== 'none' && Math.abs(e.clientX - pan.x) < 4 && Math.abs(e.clientY - pan.y) < 4) { sel = { t: 'none' }; draw(); }
      pan = null; drag = null;
    }); });
    svg.addEventListener('pointerleave', function () { var g = $('ghost'); if (g && !drag) g.setAttribute('visibility', 'hidden'); $('xhH').hidden = true; $('xhV').hidden = true; $('stXY').textContent = ''; });
  }

  /* ---------- typing a value ---------- */
  var edit = null;
  function openEdit(node) {
    var inp = $('tbEdit'), r = node.getBoundingClientRect(), c = inp.parentNode.getBoundingClientRect();
    if (node.getAttribute('data-editf')) { edit = { sfx: node.getAttribute('data-sfx'), i: +node.getAttribute('data-i'), f: node.getAttribute('data-f') }; inp.value = readField(edit.sfx, edit.i, edit.f).toFixed(1); }
    else { edit = { key: node.getAttribute('data-edit') }; inp.value = getP(edit.key); }
    inp.hidden = false; inp.style.left = (r.left - c.left) + 'px'; inp.style.top = (r.top - c.top) + 'px';
    inp.style.width = r.width + 'px'; inp.style.height = r.height + 'px'; inp.style.fontSize = Math.max(11, r.height * 0.45) + 'px';
    setTimeout(function () { inp.focus(); inp.select(); }, 0);
  }
  function closeEdit(commit) {
    var inp = $('tbEdit'); if (inp.hidden) return;
    var v = parseFloat(inp.value), ed = edit; inp.hidden = true; edit = null;
    if (!commit || !isFinite(v) || !ed) return;
    var why = ed.key ? (setP(ed.key, clampKey(ed.key, r1(v))), '') : writeField(ed.sfx, ed.i, ed.f, r1(v));
    if (ed.key === 'cs') $('cs').value = state.cs;
    if (why) flash('Stopped: ' + why + '.'); else update();
  }
  function setupEdit() {
    var inp = $('tbEdit');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') closeEdit(true); else if (e.key === 'Escape') closeEdit(false); });
    inp.addEventListener('blur', function () { closeEdit(true); });
  }

  /* ---------- update ---------- */
  var lastSig = '', lastGood = null;
  function update(fromHist) {
    var why = solve('D'); if (!why && !state.symmetric) why = solve('N');
    model = buildModel(state, DROPOUTS);
    if (!why) why = designFault(model);
    if (!why) lastGood = snap();
    else if (lastGood && !fromHist) { /* refuse: go back to the last good design */
      var g = JSON.parse(lastGood); for (var gk in g) state[gk] = g[gk];
      syncAll(); model = buildModel(state, DROPOUTS); flash('Stopped: ' + why + '.');
    }
    if (!fromHist) { clearTimeout(htimer); htimer = setTimeout(commitHist, 400); }
    var sig = [state.old, state.dt, state.showTiles, state.paper, state.showStay, state.vertical && state.symmetric, state.vertical].join('|');
    if (sig !== lastSig) { view = null; lastSig = sig; }
    draw(); renderInfo(); renderStatus(); persist();
  }
  /* status line: the worst value of each check, in the same three colors as on the drawing */
  function renderStatus() {
    var box = $('stChecks'); if (!box) return;
    var items = [], n1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
    if (state.showStay && model) {
      ['crank', 'ring'].forEach(function (kind) {
        var worst = null; (model.clear || []).forEach(function (c) { if (c.kind === kind && (worst === null || c.d < worst.d)) worst = c; });
        if (worst) items.push([kind === 'crank' ? 'Crank arm' : 'Chainring', worst.d, clearGrade(worst)]);
      });
      var gaps = [state.chainD.gap]; if (!state.symmetric) gaps.push(state.chainN.gap);
      var gp = Math.min.apply(null, gaps); if (isFinite(gp)) items.push(['BB edge', gp, gp >= 6 ? 'ok' : gp > 4 ? 'warn' : 'bad']);
      var hood = null; ['drive', 'nds'].forEach(function (k) { var st = model.stays[k], H = st && st.hood; if (!H || !(H.v1 > H.v0)) return; var d = Math.min(H.e0 - H.v0, H.v1 - H.e1); if (hood === null || d < hood) hood = d; });
      if (hood !== null) items.push(['Hood', hood, hood >= 3 ? 'ok' : hood >= -0.5 ? 'warn' : 'bad']);
    }
    box.innerHTML = items.map(function (q) { return '<span class="st ' + q[2] + '"><i></i>' + esc(q[0]) + ' ' + n1(q[1]) + '</span>'; }).join('');
  }
  function renderInfo() {
    var T = tileLayout(model, state.paper), n = T.cols * T.rows;
    $('sheetInfo').textContent = state.paper === 'single'
      ? 'One sheet, ' + Math.ceil(T.pw) + ' x ' + Math.ceil(T.ph) + ' mm.'
      : n + (n === 1 ? ' sheet' : ' sheets') + ', ' + T.cols + ' x ' + T.rows + ', 10 mm overlap.';
  }

  /* ---------- PDF ---------- */
  function summaryText() {
    var d = model.dt, parts = ['CS ' + fmt(state.cs), 'axle ' + fmt(state.old), 'BB ' + fmt(state.bbW) + ' x Ø' + fmt(state.bbOD),
      'tire W ' + fmt(state.tw) + ' / OD ' + fmt(state.tod) + (model.tire.knob ? ' / KD ' + fmt(state.tkd) : '') + ' + ' + fmt(state.clr)];
    if (d.crank) parts.push(d.brand + ' ' + d.name + ' ' + model.ring.label);
    return parts.join(' - ');
  }
  function savePDF() {
    var status = $('saveStatus'), pdf = makePDF(model, state.paper, 'LAYOUT', summaryText());
    var bytes = new Uint8Array(pdf.data.length); for (var i = 0; i < pdf.data.length; i++) bytes[i] = pdf.data.charCodeAt(i) & 255;
    var name = 'layout-cs' + fmt(state.cs) + '-' + fmt(state.old) + '.pdf';
    if (downloads) {
      status.textContent = 'Waiting for you to confirm the save.';
      downloads.save({ filename: name, data: bytes }).then(function () {
        status.textContent = 'Saved ' + name + '. Print at 100% and check the 100 mm bar.';
      }, function (err) {
        var code = err && err.code;
        status.textContent = code === 'declined' ? 'Save canceled.' : code === 'rate_limited' ? 'A save is already open. Finish it, then try again.' : 'This view cannot save files. Open the page in a desktop browser.';
      });
    } else if (!window.claude) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      status.textContent = 'Saved ' + name + '. Print at 100% and check the 100 mm bar.';
    } else status.textContent = 'Saving is still loading. Try again in a moment.';
  }

  setupControls(); setupPointer(); setupEdit(); update(); commitHist();
  if (window.claude && window.claude.use) {
    window.claude.use('downloads').then(function (d) {
      downloads = d;
      if (!d) { $('save').disabled = true; $('saveStatus').textContent = 'Saving files is not available in this view.'; }
    });
  }
})();
