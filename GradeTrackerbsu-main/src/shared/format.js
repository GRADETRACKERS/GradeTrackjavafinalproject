// Small helpers used by several pages.
GT.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
GT.f2 = function (n) { return (Math.round(n * 100) / 100).toFixed(2); };
GT.n2 = function (n) { return String(Math.round(n * 100) / 100); };   // 18 stays 18, 93.75 stays 93.75
GT.byId = function (id) { return GT.state.courses.filter(function (c) { return c.id === id; })[0]; };
GT.cls = function (g) { return g <= 2.0 ? 'good' : g <= 3.0 ? 'warn' : 'bad'; };
