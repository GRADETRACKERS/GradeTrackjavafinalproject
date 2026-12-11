// Target Grade page (route #target): pick a course and a target college grade, see what is needed on the remaining work.
GT.pages.target = function () {
  var app = document.getElementById('app');
  var ui = { course: GT.selected.course || null };

  function render() {
    if (!GT.state.courses.length) { app.innerHTML = '<h2>Target grade</h2><p class="empty">No courses yet. Add a course first on the Courses page.</p>'; return; }
    var cur = GT.byId(ui.course) || GT.state.courses[0];
    ui.course = cur.id;
    var tg = cur.target ? cur.target.gpa : '';
    app.innerHTML = '<h2>Target grade</h2><p class="lead">Pick a course and the college grade you want. GradeTrack works out the average you need on what is left.</p>' +
      '<div class="card target-card"><div class="row"><div class="f2"><label for="tCourse">Course</label><select id="tCourse">' +
      GT.state.courses.map(function (c) { return '<option value="' + c.id + '"' + (c.id === cur.id ? ' selected' : '') + '>' + GT.esc(c.name) + '</option>'; }).join('') +
      '</select></div><div class="f2"><label for="tVal">Target college grade</label><select id="tVal"><option value="">No target</option>' +
      GT.state.targetChoices.map(function (t) { return '<option value="' + t.gpa + '"' + (t.gpa === tg ? ' selected' : '') + '>' + GT.f2(t.gpa) + ' (need ' + t.percent + '%)</option>'; }).join('') +
      '</select></div></div><p class="err" id="tErr" role="alert"></p>' +
      '<div class="result" id="tOut">' + GT.statusHtml(cur) + '</div></div>';
  }

  app.addEventListener('change', function (e) {
    if (e.target.id === 'tCourse') { ui.course = e.target.value; render(); }
    if (e.target.id === 'tVal') {
      GT.api('PUT', 'courses/' + ui.course + '/target', { target: e.target.value })
        .then(render).catch(function (err) { GT.toast(err.message); render(); });
    }
  });

  render();
};
