// GPA page (route #gpa): average of the college grades of the completed courses.
GT.pages.gpa = function () {
  var app = document.getElementById('app');
  var g = GT.state.gpa || { average: null, counted: 0, rows: [] };
  var rows = g.rows.map(function (r) {
    return '<tr><td>' + GT.esc(r.name) + '</td><td class="r">' + (r.initial === null ? '–' : GT.f2(r.initial)) + '</td><td class="r">' + (r.finalGrade === null ? '–' : GT.f2(r.finalGrade)) + '</td>' +
      '<td class="r">' + (r.complete ? '<b class="' + GT.cls(r.collegeGrade) + '">' + GT.f2(r.collegeGrade) + '</b>' : '<span class="muted">in progress</span>') + '</td></tr>';
  }).join('');
  app.innerHTML = '<h2>GPA</h2><p class="lead">The average of the college grades of your completed courses. A course is completed when its weights add up to 100%.</p>' +
    '<div class="card"><div class="gpa-top"><span class="muted">' + (g.counted ? 'Average of ' + g.counted + (g.counted === 1 ? ' completed course' : ' completed courses') : 'No completed course yet') + '</span>' +
    '<div class="big">' + (g.average === null ? '–' : GT.f2(g.average)) + '</div></div>' +
    (g.rows.length ? '<div class="tbl"><table style="min-width:420px"><thead><tr><th>Course</th><th class="r">Initial grade</th><th class="r">Final grade</th><th class="r">College grade</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : '<p class="empty">No courses yet. Add one on the Courses page.</p>') + '</div>' +
    GT.formulas();
};
