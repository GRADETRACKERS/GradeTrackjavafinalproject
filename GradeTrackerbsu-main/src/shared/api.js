// Shared data + server access. All data lives in GT.state (no database, no browser storage).
// GT.api() talks to the Java backend, or to LocalBackend when the Java server is not running.
var GT = (function () {
  var state = { courses: [], targetChoices: [], categoryTypes: [], gpa: null };
  var remote = false, backendInfo = '';              // remote = true when the Java server is answering

  // Talk to the Java backend. Every change comes back with the full, updated list of courses.
  function api(method, path, body) {
    if (!remote) {
      return new Promise(function (resolve, reject) {
        try {
          var d = LocalBackend.handle(method, path, body);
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
      .then(function () { if (!remote) { var d = LocalBackend.snapshot(); state.courses = d.courses; state.targetChoices = d.targetChoices; state.categoryTypes = d.categoryTypes; state.gpa = d.gpa; } GT.netStatus(); });
  }

  return { state: state, api: api, boot: boot, isRemote: function () { return remote; } };
})();
