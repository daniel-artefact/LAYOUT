/* LAYOUT accounts and saved designs (prototype).
   A design is the tool's state as JSON, saved under a name.
   With no backend configured, designs are kept in this browser.
   With a backend (Supabase: window.LAYOUT_CLOUD = { url, key }), saving asks for an email sign-in link
   and designs are stored against that account. Depends on window.LAYOUT from app.js. */
(function () {
  var API = window.LAYOUT; if (!API) return;
  var CFG = window.LAYOUT_CLOUD || {}, HAS_CLOUD = !!(CFG.url && CFG.key);
  var LKEY = 'cs-layout-designs-v1';
  var db = null, user = null, pro = false, designs = [], pendingName = null, armed = null;
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function day(s) { var d = new Date(s); return isNaN(d) ? '' : d.toISOString().slice(0, 10); }

  /* ---------- panel ---------- */
  var fs = el('fieldset', { id: 'designsBox' });
  fs.appendChild(el('legend', null, 'My designs'));
  var badge = el('span', { id: 'proBadge', hidden: '', style: 'font-family:var(--mono);font-size:10px;letter-spacing:0.14em;border:1px solid var(--oxide-light);color:var(--oxide-light);padding:1px 6px;align-self:flex-start' }, 'PRO');
  var nameIn = el('input', { id: 'designName', type: 'text', maxlength: '60', placeholder: 'Name this design', 'aria-label': 'Design name', style: 'width:100%;min-width:0;background:var(--card);color:var(--vellum);border:1px solid var(--line);border-radius:0;padding:7px 8px;font-family:var(--mono);font-size:13px' });
  var saveBtn = el('button', { id: 'designSave', type: 'button' }, 'Save design');
  var list = el('div', { id: 'designList', style: 'display:flex;flex-direction:column;gap:6px' });
  var status = el('p', { 'class': 'hint', id: 'designStatus' });
  var acct = el('div', { id: 'acctBox', style: 'display:flex;flex-direction:column;gap:8px' });
  [badge, nameIn, saveBtn, status, list, acct].forEach(function (n) { fs.appendChild(n); });
  var panel = document.getElementById('sidePanel'), anchor = document.getElementById('reset');
  var before = anchor ? anchor.closest('fieldset') : null;
  if (before && before.parentNode) before.parentNode.insertBefore(fs, before); else if (panel) panel.appendChild(fs); else return;

  function say(t) { status.textContent = t || ''; }
  function renderList() {
    list.textContent = '';
    designs.forEach(function (d) {
      var row = el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:baseline' });
      var nm = el('span', { style: 'font-family:var(--mono);font-size:12px;color:var(--vellum);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: d.name + (d.updated_at ? ' (' + day(d.updated_at) + ')' : '') }, d.name);
      var open = el('button', { 'class': 'text', type: 'button', 'data-open': d.id }, 'Open');
      var del = el('button', { 'class': 'text', type: 'button', 'data-del': d.id }, armed === d.id ? 'Sure?' : 'Delete');
      open.addEventListener('click', function () { API.set(d.data); nameIn.value = d.name; armed = null; renderList(); say('Opened "' + d.name + '".'); });
      del.addEventListener('click', function () {
        if (armed !== d.id) { armed = d.id; renderList(); return; }
        armed = null; store.remove(d).then(refresh, function () { say('Could not delete that design.'); });
      });
      row.appendChild(nm); row.appendChild(open); row.appendChild(del); list.appendChild(row);
    });
  }
  function renderAcct() {
    acct.textContent = '';
    badge.hidden = !pro;
    if (!HAS_CLOUD) { acct.appendChild(el('p', { 'class': 'hint' }, 'Accounts are not connected yet. Designs are kept in this browser only.')); return; }
    if (user) {
      acct.appendChild(el('p', { 'class': 'hint', id: 'acctWho' }, 'Signed in as ' + (user.email || 'your account') + '.'));
      var out = el('button', { 'class': 'text', type: 'button', id: 'signOut' }, 'Sign out');
      out.addEventListener('click', function () { db.auth.signOut(); });
      acct.appendChild(out);
    } else {
      var em = el('input', { id: 'acctEmail', type: 'email', autocomplete: 'email', placeholder: 'you@example.com', 'aria-label': 'Email for sign-in link', style: nameIn.getAttribute('style') });
      var go = el('button', { type: 'button', id: 'signIn' }, 'Email me a sign-in link');
      var note = el('p', { 'class': 'hint' }, 'Sign in to save designs to your account. No password.');
      go.addEventListener('click', function () {
        var v = em.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { say('Enter your email first.'); em.focus(); return; }
        go.disabled = true; say('Sending the link...');
        db.auth.signInWithOtp({ email: v, options: { emailRedirectTo: location.href.split('#')[0] } }).then(function (r) {
          go.disabled = false; say(r.error ? 'Could not send the link: ' + r.error.message : 'Check your email for the sign-in link.');
        });
      });
      em.addEventListener('input', function () { say(''); });
      acct.appendChild(note); acct.appendChild(em); acct.appendChild(go);
    }
  }

  /* ---------- where designs are kept ---------- */
  var local = {
    all: function () { var a = []; try { a = JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch (e) {} return Promise.resolve(a); },
    put: function (name, data) {
      return local.all().then(function (a) {
        var hit = a.filter(function (d) { return d.name === name; })[0], now = new Date().toISOString();
        if (hit) { hit.data = data; hit.updated_at = now; } else a.unshift({ id: 'l' + Date.now(), name: name, data: data, updated_at: now });
        localStorage.setItem(LKEY, JSON.stringify(a));
      });
    },
    remove: function (d) { return local.all().then(function (a) { localStorage.setItem(LKEY, JSON.stringify(a.filter(function (x) { return x.id !== d.id; }))); }); }
  };
  function ok(r) { if (r.error) throw r.error; return r.data; }
  var remote = {
    all: function () { if (!user) return Promise.resolve([]); return db.from('designs').select('id,name,data,updated_at').order('updated_at', { ascending: false }).then(ok); },
    put: function (name, data) {
      var hit = designs.filter(function (d) { return d.name === name; })[0], now = new Date().toISOString();
      return (hit ? db.from('designs').update({ data: data, updated_at: now }).eq('id', hit.id) : db.from('designs').insert({ name: name, data: data })).then(ok);
    },
    remove: function (d) { return db.from('designs').delete().eq('id', d.id).then(ok); }
  };
  var store = HAS_CLOUD ? remote : local;
  function refresh() { return store.all().then(function (a) { designs = a || []; renderList(); }, function () { say('Could not load your designs.'); }); }

  function save() {
    var name = nameIn.value.trim();
    if (!name) { say('Give the design a name first.'); nameIn.focus(); return; }
    if (HAS_CLOUD && !user) { pendingName = name; say('Sign in below to save "' + name + '". Your work stays here meanwhile.'); var e = document.getElementById('acctEmail'); if (e) e.focus(); return; }
    saveBtn.disabled = true;
    store.put(name, API.get()).then(function () { saveBtn.disabled = false; say('Saved "' + name + '".'); return refresh(); }, function (err) { saveBtn.disabled = false; say('Could not save: ' + ((err && err.message) || 'try again.')); });
  }
  saveBtn.addEventListener('click', save);
  nameIn.addEventListener('input', function () { say(''); });
  nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') save(); e.stopPropagation(); });

  /* ---------- start ---------- */
  renderAcct(); refresh();
  if (!HAS_CLOUD) return;
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  s.onerror = function () { say('The account service did not load. Designs cannot be saved right now.'); };
  s.onload = function () {
    db = window.supabase.createClient(CFG.url, CFG.key);
    db.auth.onAuthStateChange(function (evt, session) {
      user = session ? session.user : null; pro = false; renderAcct();
      /* run after the auth callback returns: calling the client from inside it can deadlock */
      setTimeout(function () {
        refresh().then(function () { if (user && pendingName) { nameIn.value = pendingName; pendingName = null; save(); } });
        if (user) db.from('profiles').select('pro').maybeSingle().then(function (r) { pro = !!(r.data && r.data.pro); renderAcct(); });
      }, 0);
    });
  };
  document.head.appendChild(s);
})();
