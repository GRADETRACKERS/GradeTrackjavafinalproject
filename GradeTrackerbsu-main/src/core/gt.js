// Shared state, the API helper (Java server first, JavaScript fallback second) and small helpers.
// Loaded after localEngine.js. Page folders only use what GT exposes.
var GT = (function () {
  var state = { courses: [], targetChoices: [], categoryTypes: [], gpa: null };   // all data lives in this array of courses (no database, no browser storage)
  var remote = false, backendInfo = '';              // remote = true when the Java server is answering
  var Local = GTLocal;
  var selected = { course: null };                   // the course picked on the Overview page; Add Course and Target Grade open it first
  var pages = {};                                    // route name -> page function; each page file adds itself here

  // Talk to the Java backend. Every change comes back with the full, updated list of courses.
  function api(method, path, body) {
    if (!remote) {
      return new Promise(function (resolve, reject) {
        try {
          var d = Local.handle(method, path, body);
          if (method !== 'GET' && d && d.courses) { state.courses = d.courses; state.targetChoices = d.targetChoices; state.categoryTypes = d.categoryTypes; state.gpa = d.gpa; }
          resolve(d);
        } catch (e) { reject(e); }
      });
    }
    var opt = { method: method, headers: {}, cache: 'no-store' };
    if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('api/' + path, opt).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) {
          var err = new Error((d && d.error) || 'The Java server returned an error (' + r.status + ').');
          err.status = r.status; err.data = d; throw err;
        }
        if (method !== 'GET' && d && d.courses) { state.courses = d.courses; state.targetChoices = d.targetChoices; state.categoryTypes = d.categoryTypes; state.gpa = d.gpa; }
        return d;
      });
    }, function () {
      var err = new Error('Cannot reach the Java server. Is it still running?'); err.status = 0; throw err;
    });
  }

  // Is the Java backend there? If not, the site keeps working on its own with the same logic in JavaScript.
  function boot() {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 1500);
    return fetch('api/health', { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (h) {
        clearTimeout(timer);
        if (!h || !h.ok) return;
        remote = true; backendInfo = h.backend || 'Java';
        return api('GET', 'state').then(function (d) { state.courses = d.courses; state.targetChoices = d.targetChoices; state.categoryTypes = d.categoryTypes; state.gpa = d.gpa; });
      })
      .catch(function () { clearTimeout(timer); remote = false; })
      .then(function () { if (!remote) { var d = Local.snapshot(); state.courses = d.courses; state.targetChoices = d.targetChoices; state.categoryTypes = d.categoryTypes; state.gpa = d.gpa; } GT.netStatus(); });
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function n2(n) { return String(Math.round(n * 100) / 100); }   // 18 stays 18, 93.75 stays 93.75
  function byId(id) { return state.courses.filter(function (c) { return c.id === id; })[0]; }
  function cls(g) { return g <= 2.0 ? 'good' : g <= 3.0 ? 'warn' : 'bad'; }

  return { state: state, selected: selected, pages: pages, api: api, boot: boot, isRemote: function () { return remote; }, esc: esc, f2: f2, n2: n2, byId: byId, cls: cls };
})();
