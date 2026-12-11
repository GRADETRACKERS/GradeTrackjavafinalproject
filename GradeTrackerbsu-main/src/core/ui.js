// Shared screen pieces used by more than one page: header, toast, formulas box and the target status.
(function (GT) {
  var esc = GT.esc, f2 = GT.f2;

  // The "How grades are calculated" box (Add Course and GPA pages)
  function formulas() {
    return '<details class="card formulas"><summary>How grades are calculated <span class="muted">(tap to show)</span></summary><ol>' +
      '<li><b>Category total</b> (the entries of one category are added together first, for example Quiz 1 + Quiz 2)<br><code>total score = sum of the scores · total perfect score = sum of the perfect scores</code></li>' +
      '<li><b>Category grade</b> (worked out from the category total)<br><code>category grade = ((total score ÷ total perfect score) × 62.5) + 37.5</code><br><span class=\"muted\">No score gives 37.5, a perfect score gives 100.</span></li>' +
      '<li><b>Initial grade</b> (the weight is applied once to each category total)<br><code>initial grade = sum of (category grade × category weight ÷ 100)</code></li>' +
      '<li><b>Final grade</b><br><code>final grade = (initial grade × 0.625) + 37.5</code></li>' +
      '<li><b>College grade</b> (from the final grade)<br><code>99 → 1.00 · 96 → 1.25 · 93 → 1.50 · 90 → 1.75 · 87 → 2.00 · 84 → 2.25 · 81 → 2.50 · 78 → 2.75 · 75 → 3.00 · below 75 → 5.00</code></li>' +
      '<li><b>GPA</b><br><code>GPA = average of the college grades of the completed courses</code><br><span class="muted">A course is completed when its weights add up to 100%. Until then the grades are shown as they stand so far.</span></li>' +
      '<li><b>Average needed on the remaining work</b><br><code>initial needed = (grade needed for the target − 37.5) ÷ 0.625</code><br><code>needed = (initial needed − initial total so far) ÷ remaining weight × 100</code></li></ol></details>';
  }

  // The target status, in the words of the original console program (Add Course and Target Grade pages)
  function statusHtml(c) {
    var t = c.target;
    if (!t) return '<p class="muted">No target yet. Set one on the Target grade page.</p>';
    var head = '<p class="muted">Target college grade ' + f2(t.gpa) + ' (final grade of ' + f2(t.percent) + '% or more) · Weight done ' + f2(c.totalPercent) + '% · Remaining ' + f2(c.remaining) + '%</p>';
    if (t.kind === 'ACHIEVED') return head + '<div class="big good">Target ACHIEVED!</div><p>Final grade ' + f2(t.finalGrade) + ' gives a college grade of ' + f2(t.finalGpa) + '.</p>';
    if (t.kind === 'NOT_REACHED') return head + '<div class="big bad">Target NOT reached.</div><p>Final grade ' + f2(t.finalGrade) + ' gives a college grade of ' + f2(t.finalGpa) + '.</p>';
    if (t.kind === 'SECURED') return head + '<div class="big good">Secured</div><p>Target already secured! Even the lowest possible grade (37.5, no score) on the remaining work is enough.</p>';
    if (t.kind === 'IMPOSSIBLE') return head + '<div class="big bad">' + f2(t.needed) + '</div><p>IMPOSSIBLE! You need an average category grade of ' + f2(t.needed) + ' on the remaining work, but the maximum is 100.</p>' + needScore(t);
    return head + '<div class="big ' + (t.neededScore > 90 ? 'warn' : 'good') + '">' + f2(t.needed) + '</div><p>You need an average category grade of ' + f2(t.needed) + ' on the remaining ' + f2(c.remaining) + '% to reach ' + f2(t.gpa) + '.</p>' + needScore(t);
  }
  // The needed category grade turned back into a score: (grade - 37.5) / 62.5 x 100
  function needScore(t) { return '<p class="muted">As a score, that is ' + f2(t.neededScore) + '% of the perfect score on each remaining category: (' + f2(t.needed) + ' − 37.5) ÷ 62.5 × 100.</p>'; }

  var toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pop'; toastEl.setAttribute('role', 'alert');
      toastEl.innerHTML = '<span class="pop-msg"></span><button type="button" class="pop-x" aria-label="Close message">×</button>';
      toastEl.querySelector('.pop-x').addEventListener('click', function () { toastEl.hidden = true; });
      document.body.appendChild(toastEl);
    }
    if (!toastEl.isConnected) document.body.appendChild(toastEl);
    clearTimeout(toastTimer);
    if (!text) { toastEl.hidden = true; return; }
    toastEl.querySelector('.pop-msg').textContent = text;
    toastEl.hidden = false;
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4500);
  }

  function netStatus() {
    var el = document.getElementById('net'); if (!el) return;
    if (GT.isRemote()) { el.className = 'net java'; el.innerHTML = '<i></i>Java backend · data kept in an array'; return; }
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    el.className = 'net off';
    el.innerHTML = '<i></i>' + (local ? 'Java server not reachable · data kept in the page' : 'Website only · data kept in the page');
  }
  function header(pg) {
    var top = document.getElementById('top');
    if (!top) return;
    var page = pg || document.body.getAttribute('data-page');
    var links = [['overview', 'Overview'], ['courses', 'Courses'], ['target', 'Target grade'], ['gpa', 'GPA']];
    top.innerHTML = '<div class="top-in"><a class="brand" href="#overview"><i></i>GradeTrack</a><nav aria-label="Main">' +
      links.map(function (l) { return '<a href="#' + l[0] + '"' + (l[0] === page ? ' aria-current="page"' : '') + '>' + l[1] + '</a>'; }).join('') + '</nav><span class="net" id="net" role="status"></span></div>';
    netStatus();
  }

  GT.toast = toast; GT.netStatus = netStatus; GT.header = header; GT.statusHtml = statusHtml; GT.formulas = formulas;
})(GT);
