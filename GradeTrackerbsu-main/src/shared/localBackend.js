// The grade logic written in JavaScript. Used only when the Java server is not running
// (for example on GitHub Pages). Same rules and same messages as the Java backend.
var LocalBackend = (function () {
  var LIMITS = [99, 96, 93, 90, 87, 84, 81, 78, 75], GPA = [1.00, 1.25, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75, 3.00];
  var counter = 1, courses = [];
  function fail(status, message, extra) { var e = new Error(message); e.status = status; e.data = extra || { error: message }; return e; }
  function convertToCollegeGrade(p) { for (var i = 0; i < LIMITS.length; i++) if (p >= LIMITS[i]) return GPA[i]; return 5.00; }
  function targetPercentForGPA(g) {
    for (var i = 0; i < GPA.length; i++) if (Math.abs(g - GPA[i]) < 0.001) return LIMITS[i];
    return Math.abs(g - 5) < 0.001 ? 0 : -1;
  }
  function num(v) { var t = v === null || v === undefined ? '' : String(v).trim(); var n = t === '' ? NaN : Number(t); return isFinite(n) ? n : NaN; }
  function find(id) { var c = courses.filter(function (x) { return x.id === id; })[0]; if (!c) throw fail(404, 'That course no longer exists.'); return c; }
  function findCat(c, id) { var k = c.categories.filter(function (x) { return x.id === id; })[0]; if (!k) throw fail(404, 'That category no longer exists.'); return k; }
  // Same as Validator.normalizeName in Java: spaces removed, small letters ("lab 1" = "LAB1"). Only for comparing; names are shown as typed.
  function normalizeName(n) { return String(n === null || n === undefined ? '' : n).replace(/\s+/g, '').toLowerCase(); }
  function dupCourse(name, except) {
    courses.forEach(function (c) { if (c !== except && normalizeName(c.name) === normalizeName(name)) throw fail(409, "Duplicate not allowed! '" + name + "' already exists.", { error: "Duplicate not allowed! '" + name + "' already exists.", existing: c.name }); });
  }
  function dupCat(c, name, except) {
    c.categories.forEach(function (k) { if (k !== except && normalizeName(k.name) === normalizeName(name)) throw fail(409, "Duplicate not allowed! '" + name + "' is already added."); });
  }
  // Category type: Quiz, Test, Preliminary Exam, Midterm Exam or Final Exam; anything else is Others and must be specified (same rules as Category.java)
  var TYPES = ['Quiz', 'Test', 'Preliminary Exam', 'Midterm Exam', 'Final Exam', 'Others'];
  function checkType(type, spec) {
    var t = normalizeName(type), chosen = null;
    TYPES.forEach(function (x) { if (normalizeName(x) === t) chosen = x; });
    if (!chosen) throw fail(400, 'Choose a category type: Quiz, Test, Preliminary Exam, Midterm Exam, Final Exam or Others.');
    if (chosen !== 'Others') return { type: chosen, spec: '' };
    var sp = String(spec === null || spec === undefined ? '' : spec).trim();
    if (!sp) throw fail(400, 'The category type is not on the list. Specify what type of category it is.');
    if (sp.length > 40) throw fail(400, 'The specified type is too long (40 letters at most).');
    if (normalizeName(sp) === 'others') throw fail(400, "Specify what type it is instead of writing 'Others' again.");
    for (var i = 0; i < TYPES.length - 1; i++) if (normalizeName(TYPES[i]) === normalizeName(sp)) {
      var m = "Duplicate not allowed! '" + TYPES[i] + "' is already a category type. Choose it from the list.";
      throw fail(409, m, { error: m, existing: TYPES[i] });
    }
    return { type: 'Others', spec: sp };
  }
  function numbers(score, perfect) {
    var s = num(score), p = num(perfect);
    if (isNaN(p) || p <= 0) throw fail(400, 'Perfect score must be greater than 0.');
    if (isNaN(s)) throw fail(400, 'Score must be a number.');
    if (s < 0) throw fail(400, 'Score cannot be negative.');
    if (s > p) throw fail(400, 'Score cannot be higher than the perfect score (' + String(Math.round(p * 100) / 100) + ').');
    return { score: s, perfect: p };
  }
  // The weight belongs to a CATEGORY (all the Quizzes together), not to one entry. Same rules as Course.java.
  function keyOf(type, spec) { return normalizeName(type === 'Others' ? spec : type); }
  function weightFor(c, key, v) {   // the weight to store: the one given (checked), or the one the category already has when blank
    var t = v === null || v === undefined ? '' : String(v).trim();
    if (t === '') {
      if (c.weights[key] === undefined) throw fail(400, 'Enter the weight (%) of this category. Its entries are totaled first, then the weight is applied to the total.');
      return c.weights[key];
    }
    var n = num(t);
    if (isNaN(n) || n <= 0 || n > 100) throw fail(400, 'Percent must be more than 0 and at most 100.');
    return n;
  }
  function dropUnusedWeights(c) {
    var used = {}; c.categories.forEach(function (k) { used[keyOf(k.type, k.spec)] = true; });
    Object.keys(c.weights).forEach(function (key) { if (!used[key]) delete c.weights[key]; });
  }
  function name(v, what) { var t = String(v === null || v === undefined ? '' : v).trim(); if (!t) throw fail(400, 'Enter a ' + what + ' name.'); return t; }
  function courseMap(c) {
    // Entries of one category are totaled first (all scores, all perfect scores); the weight is applied once to that total.
    var raw = 0, tot = 0, groups = [], byKey = {};
    c.categories.forEach(function (k) {
      var key = keyOf(k.type, k.spec), g = byKey[key];
      if (!g) { g = byKey[key] = { key: key, label: k.type === 'Others' ? k.spec : k.type, count: 0, score: 0, perfect: 0, percent: c.weights[key] || 0 }; groups.push(g); }
      g.count++; g.score += k.score; g.perfect += k.perfect;
    });
    groups.forEach(function (g) { g.grade = g.score / g.perfect * 62.5 + 37.5; g.contribution = g.grade * g.percent / 100; raw += g.contribution; tot += g.percent; });
    var cats = c.categories.map(function (k) { var key = keyOf(k.type, k.spec); return { id: k.id, name: k.name, type: k.type, specification: k.spec, typeLabel: k.type === 'Others' ? k.spec : k.type, group: key, score: k.score, perfect: k.perfect, percent: c.weights[key] || 0, grade: k.score / k.perfect * 62.5 + 37.5 }; });
    var rem = 100 - tot; if (Math.abs(rem) < 1e-9) rem = 0;
    var initial = tot > 0 ? raw / tot * 100 : null, fin = initial === null ? null : initial * 0.625 + 37.5;
    var target = null;
    if (c.target !== -1) {
      var tp = targetPercentForGPA(c.target);
      target = { gpa: c.target, percent: tp, kind: '', needed: null, neededScore: null, finalGrade: null, finalGpa: null };
      if (rem <= 0) { target.finalGrade = fin; target.finalGpa = convertToCollegeGrade(fin); target.kind = target.finalGpa <= c.target + 0.001 ? 'ACHIEVED' : 'NOT_REACHED'; }
      else {
        var neededInitial = (tp - 37.5) / 0.625;   // the target is a final grade: turn it back into the initial grade it needs
        var need = (neededInitial - raw) / rem * 100; target.needed = need; target.neededScore = (need - 37.5) / 62.5 * 100;
        target.kind = need <= 37.5 ? 'SECURED' : need > 100 ? 'IMPOSSIBLE' : 'NEEDED';
      }
    }
    return { id: c.id, name: c.name, categories: cats, groups: groups, rawTotal: raw, totalPercent: tot, remaining: rem, initial: initial, finalGrade: fin, collegeGrade: fin === null ? null : convertToCollegeGrade(fin), target: target };
  }
  // GPA section: a course counts once 100% of it is entered; the GPA is the average of those college grades
  function gpaMap(list) {
    var sum = 0, n = 0;
    var rows = list.map(function (m) {
      var done = m.categories.length > 0 && m.remaining <= 0;
      if (done) { sum += m.collegeGrade; n++; }
      return { id: m.id, name: m.name, initial: m.initial, finalGrade: m.finalGrade, totalPercent: m.totalPercent, collegeGrade: done ? m.collegeGrade : null, complete: done };
    });
    return { average: n ? sum / n : null, counted: n, rows: rows };
  }
  function snapshot(created) {
    var list = courses.map(courseMap);
    var out = { courses: list, gpa: gpaMap(list), categoryTypes: TYPES.slice(), targetChoices: GPA.map(function (g, i) { return { gpa: g, percent: LIMITS[i] }; }) };
    if (created) out.created = created;
    return out;
  }
  function handle(method, path, b) {
    b = b || {};
    var p = path.split('/');
    if (method === 'GET' && path === 'state') return snapshot();
    if (p[0] !== 'courses') throw fail(404, 'Unknown address: /api/' + path);
    if (p.length === 1 && method === 'POST') {
      var n = name(b.name, 'course'); dupCourse(n, null);
      var c = { id: 'c' + (counter++), name: n, target: -1, categories: [], weights: {} }; courses.push(c); return snapshot(c.id);
    }
    var cur = find(p[1]);
    if (p.length === 2 && method === 'PUT') { var nn = name(b.name, 'course'); dupCourse(nn, cur); cur.name = nn; return snapshot(); }
    if (p.length === 2 && method === 'DELETE') { courses = courses.filter(function (x) { return x !== cur; }); return snapshot(); }
    if (p[2] === 'categories' && p.length === 3 && method === 'POST') {
      var cn = name(b.name, 'category'), ty = checkType(b.type, b.specification), v = numbers(b.score, b.perfect); dupCat(cur, cn, null);
      var key = keyOf(ty.type, ty.spec), w = weightFor(cur, key, b.percent);
      cur.categories.push({ id: 'k' + (counter++), name: cn, type: ty.type, spec: ty.spec, score: v.score, perfect: v.perfect }); cur.weights[key] = w; return snapshot();
    }
    if (p[2] === 'categories' && p.length === 4 && method === 'PUT') {
      var k = findCat(cur, p[3]), nv = numbers(b.score, b.perfect), nt = b.type && String(b.type).trim() ? checkType(b.type, b.specification) : null, kn = b.name && String(b.name).trim() ? String(b.name).trim() : null;
      if (kn) dupCat(cur, kn, k);
      var nk = nt ? keyOf(nt.type, nt.spec) : keyOf(k.type, k.spec), w = weightFor(cur, nk, b.percent);   // everything is checked before anything changes
      if (kn) k.name = kn;
      if (nt) { k.type = nt.type; k.spec = nt.spec; }
      k.score = nv.score; k.perfect = nv.perfect; cur.weights[nk] = w; dropUnusedWeights(cur); return snapshot();
    }
    if (p[2] === 'categories' && p.length === 4 && method === 'DELETE') { var kk = findCat(cur, p[3]); cur.categories = cur.categories.filter(function (x) { return x !== kk; }); dropUnusedWeights(cur); return snapshot(); }
    if (p[2] === 'target' && p.length === 3 && method === 'PUT') {
      var t = b.target === null || b.target === undefined ? '' : String(b.target).trim();
      if (t === '') cur.target = -1;
      else { var g = num(t); if (isNaN(g)) throw fail(400, 'Choose a target grade.'); if (targetPercentForGPA(g) === -1) throw fail(400, 'Choose a grade of the scale: 1.00, 1.25, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75 or 3.00.'); cur.target = g; }
      return snapshot();
    }
    throw fail(404, 'Unknown address or method.');
  }
  return { handle: handle, snapshot: snapshot };
})();
