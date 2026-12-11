// The target status text (achieved / needed average / impossible ...).
// Shown on the Add Course page and the Target Grade page.
(function () {
  // The target status, in the words of the original console program
  function statusHtml(c) {
    var t = c.target;
    if (!t) return '<p class="muted">No target yet. Set one on the Target grade page.</p>';
    var head = '<p class="muted">Target college grade ' + GT.f2(t.gpa) + ' (final grade of ' + GT.f2(t.percent) + '% or more) · Weight done ' + GT.f2(c.totalPercent) + '% · Remaining ' + GT.f2(c.remaining) + '%</p>';
    if (t.kind === 'ACHIEVED') return head + '<div class="big good">Target ACHIEVED!</div><p>Final grade ' + GT.f2(t.finalGrade) + ' gives a college grade of ' + GT.f2(t.finalGpa) + '.</p>';
    if (t.kind === 'NOT_REACHED') return head + '<div class="big bad">Target NOT reached.</div><p>Final grade ' + GT.f2(t.finalGrade) + ' gives a college grade of ' + GT.f2(t.finalGpa) + '.</p>';
    if (t.kind === 'SECURED') return head + '<div class="big good">Secured</div><p>Target already secured! Even the lowest possible grade (37.5, no score) on the remaining work is enough.</p>';
    if (t.kind === 'IMPOSSIBLE') return head + '<div class="big bad">' + GT.f2(t.needed) + '</div><p>IMPOSSIBLE! You need an average category grade of ' + GT.f2(t.needed) + ' on the remaining work, but the maximum is 100.</p>' + needScore(t);
    return head + '<div class="big ' + (t.neededScore > 90 ? 'warn' : 'good') + '">' + GT.f2(t.needed) + '</div><p>You need an average category grade of ' + GT.f2(t.needed) + ' on the remaining ' + GT.f2(c.remaining) + '% to reach ' + GT.f2(t.gpa) + '.</p>' + needScore(t);
  }
  // The needed category grade turned back into a score: (grade - 37.5) / 62.5 x 100
  function needScore(t) { return '<p class="muted">As a score, that is ' + GT.f2(t.neededScore) + '% of the perfect score on each remaining category: (' + GT.f2(t.needed) + ' − 37.5) ÷ 62.5 × 100.</p>'; }
  GT.statusHtml = statusHtml;
})();
