// Overview page: one card per course with its final grade, college grade and target.
GT.pages.overview = function () {
  var app = document.getElementById('app');
  var list = GT.state.courses;

  function card(c) {
    var gradeText = c.categories.length ? GT.f2(c.collegeGrade) : '–';
    var tgt = c.target ? 'Target ' + GT.f2(c.target.gpa) : 'No target yet';
    return '<a class="card course-card" href="#courses" data-course="' + c.id + '"><h3>' + GT.esc(c.name) + '</h3>' +
      '<div class="big">' + (c.finalGrade === null ? '–' : GT.f2(c.finalGrade)) + '</div>' +
      '<div class="bar" aria-hidden="true"><i style="width:' + (c.finalGrade === null ? 0 : Math.max(0, Math.min(100, c.finalGrade))) + '%"></i></div>' +
      '<span class="muted">Final grade · college grade <b class="' + (c.categories.length && c.remaining <= 0 ? GT.cls(c.collegeGrade) : '') + '">' + gradeText + '</b> · ' + GT.esc(tgt) + ' · ' + GT.f2(c.totalPercent) + '% entered</span></a>';
  }

  app.innerHTML =
    '<h1>See where every grade stands.</h1>' +
    '<p class="lead">Add your quizzes, exams and other scores. Scores of the same category are totaled first, then the weight of the category is applied. GradeTrack keeps your running total, your college grade, and tells you what you still need to reach your target.</p>' +
    '<div class="row"><a class="btn pri cta" href="#courses">Add your scores</a>' +
    '<a class="btn cta" href="#target">Set a target grade</a></div>' +
    (list.length ? '<div class="grid" id="oGrid">' + list.map(card).join('') + '</div>' : '<p class="empty">No courses yet. Open Courses and add your first one.</p>');

  // Remember which course card was clicked so Add Course and Target Grade open that course first.
  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-course]');
    if (a) GT.selected.course = a.getAttribute('data-course');
  });
};
