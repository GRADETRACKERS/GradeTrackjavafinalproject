// Add Course page (route #courses): create / rename / delete courses; add, edit, delete, search and sort their scores (categories).
// The categories table is built in AddCourse.table.js.
GT.pages.courses = function () {
  var app = document.getElementById('app');
  var ui = { course: GT.selected.course || null, adding: false, renaming: false, editing: null, q: '', sort: 'order' };

  function val(id) { return document.getElementById(id); }
  function msg(id, t) { var e = val(id); if (e) e.textContent = t; }
  function progress(c) {
    if (c.remaining === 0) return '<span class="good">Complete! Reached 100%.</span>';
    if (c.remaining < 0) return '<span class="bad">Over 100%! The categories add up to ' + GT.f2(c.totalPercent) + '%.</span>';
    return 'Remaining: ' + GT.f2(c.remaining) + '%';
  }

  function render() {
    var cur = GT.byId(ui.course) || GT.state.courses[0];
    ui.course = cur ? cur.id : null;
    var tabs = GT.state.courses.map(function (c) {
      return '<button class="tab" data-tab="' + c.id + '" aria-pressed="' + (cur && c.id === cur.id && !ui.adding) + '">' + GT.esc(c.name) + '</button>';
    }).join('') + '<button class="tab" data-newc="1" aria-pressed="' + ui.adding + '">+ New course</button>';

    var newForm = ui.adding ? '<div class="card" style="margin-bottom:1rem"><h3>New course</h3><div class="row" style="margin-top:.75rem">' +
      '<div class="f2"><label for="cName">Course name</label><input id="cName" maxlength="40" placeholder="e.g. Biology" autocomplete="off"></div>' +
      '<button class="btn pri" data-createc="1">Create course</button></div>' +
      (GT.state.courses.length ? '<p class="muted" style="margin:.5rem 0 0">Existing courses (cannot duplicate): ' + GT.state.courses.map(function (c) { return GT.esc(c.name); }).join(', ') + '</p>' : '') +
      '<p class="err" id="cErr" role="alert"></p></div>' : '';

    var panel = '';
    if (cur && !ui.adding) {
      var rows = cur.categories.length
        ? '<div class="find row"><div class="f2"><label for="kSearch">Search scores</label><input id="kSearch" type="search" maxlength="40" placeholder="Name or type, e.g. quiz" autocomplete="off" value="' + GT.esc(ui.q) + '"></div>' +
          '<div class="f"><label for="kSort">Sort by</label>' + AddCourseTable.sortSelect(ui.sort) + '</div>' +
          '<button class="btn sm" data-clearfind="1">Clear</button></div><p class="muted" id="kCount" role="status" style="margin:.25rem 0 0"></p><div id="kTable"></div>'
        : '<p class="empty">No categories yet. Add your first below.</p>';
      var title = ui.renaming
        ? '<div class="row"><div class="f2"><label for="rName">Course name</label><input id="rName" maxlength="40" value="' + GT.esc(cur.name) + '"></div><button class="btn pri" data-rensave="1">Save</button><button class="btn" data-rencancel="1">Cancel</button></div><p class="err" id="rErr" role="alert"></p>'
        : '<h2 style="font-size:1.7rem;margin:0">' + GT.esc(cur.name) + ' <button class="btn sm" data-ren="1">Rename</button></h2>';

      panel = '<div class="card"><div class="head"><div>' + title +
        '<span class="muted">Total weight ' + GT.f2(cur.totalPercent) + '% · ' + progress(cur) + '</span></div>' +
        '<div class="pct ' + (cur.categories.length && cur.remaining <= 0 ? GT.cls(cur.collegeGrade) : '') + '">' + (cur.finalGrade === null ? '–' : GT.f2(cur.finalGrade)) + '<small>final grade' + (cur.remaining > 0 && cur.categories.length ? ' so far' : '') + ' · college grade ' + (cur.categories.length ? GT.f2(cur.collegeGrade) : '–') + '</small></div></div>' +
        '<div class="bar" aria-hidden="true"><i style="width:' + (cur.finalGrade === null ? 0 : Math.max(0, Math.min(100, cur.finalGrade))) + '%"></i></div>' +
        '<p class="muted" style="margin:.5rem 0 0">Initial grade ' + (cur.initial === null ? '–' : '<b>' + GT.f2(cur.initial) + '</b>') + ' (total of the category grades by weight' + (cur.remaining > 0 && cur.categories.length ? ', over the ' + GT.f2(cur.totalPercent) + '% entered' : '') + ') · Final grade = initial × 0.625 + 37.5</p>' +
        '<h3 style="margin-top:1rem">Categories</h3><p class="muted" style="margin:.25rem 0 0">Entries of the same category are added together first. The weight is then applied once to that category total.</p>' + rows +
        (cur.target ? '<div class="result" style="margin-top:1rem">' + GT.statusHtml(cur) + '</div>' : '') +
        '<div class="form"><h3 style="margin:0 0 .75rem">Add a category</h3><div class="row">' +
        '<div class="f2"><label for="aName">Category name</label><input id="aName" maxlength="40" placeholder="Quiz 1, Midterm, etc." autocomplete="off"></div>' +
        '<div class="f"><label for="aType">Category type</label>' + AddCourseTable.typeSelect('aType', '') + '</div>' +
        '<div class="f" id="aSpecBox" hidden><label for="aSpec">Specify the type</label><input id="aSpec" maxlength="40" placeholder="e.g. Project" autocomplete="off"></div>' +
        '<div class="f"><label for="aScore">Score</label><input id="aScore" type="number" min="0" step="any" inputmode="decimal"></div>' +
        '<div class="f"><label for="aPerfect">Perfect score</label><input id="aPerfect" type="number" min="0" step="any" inputmode="decimal" value="100"></div>' +
        '<div class="f"><label for="aPercent">Category weight (%)</label><input id="aPercent" type="number" min="0" max="100" step="any" inputmode="decimal"></div>' +
        '<button class="btn pri" data-addk="1">Add category</button></div>' +
        '<p class="muted" id="aNote" style="margin:.5rem 0 0">Pick a type, then give the weight of that whole category (for example Quiz 30%). Add Quiz 1, Quiz 2, … with the same type and they are totaled first.</p>' +
        (cur.categories.length ? '<p class="muted" style="margin:.5rem 0 0">Used names (cannot duplicate): ' + cur.categories.map(function (k) { return GT.esc(k.name); }).join(', ') + '</p>' : '') +
        '<p class="err" id="aErr" role="alert"></p></div>' +
        '<button class="btn sm" data-delc="' + cur.id + '">Delete course</button></div>' + GT.formulas();
    } else if (!ui.adding) {
      panel = '<p class="empty">No courses yet. Choose “+ New course” to add your first one.</p>';
    }
    app.innerHTML = '<h2>Courses</h2><div class="tabs">' + tabs + '</div>' + newForm + panel;
    renderTable();
  }

  // Fills only the scores table, so typing in the search box keeps its focus.
  function renderTable() {
    var cur = GT.byId(ui.course), box = val('kTable');
    if (!cur || !box) return;
    var v = AddCourseTable.view(cur, ui.editing, ui.q, ui.sort);
    box.innerHTML = v.shown
      ? '<div class="tbl"><table><thead><tr><th>Category</th><th>Type</th><th class="r">Score</th><th class="r">Grade</th><th class="r">Weight</th><th class="r">Gives</th><th></th></tr></thead><tbody>' + v.html + '</tbody></table></div>'
      : '<p class="empty">No scores match “' + GT.esc(ui.q) + '”.</p>';
    var filtered = ui.q.trim() !== '';
    msg('kCount', filtered ? 'Showing ' + v.shown + ' of ' + v.total + ' scores.' : v.total + (v.total === 1 ? ' score' : ' scores') + ' in this course.');
  }

  function fail(id) { return function (err) { if (err.status === 409) GT.toast(err.message); msg(id, err.message); }; }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab],[data-newc],[data-createc],[data-addk],[data-delk],[data-delc],[data-edit],[data-save],[data-cancel],[data-ren],[data-rensave],[data-rencancel],[data-clearfind]');
    if (!b) return;
    var d = b.dataset, cur = GT.byId(ui.course);
    if (d.tab) { ui.course = d.tab; ui.adding = false; ui.renaming = false; ui.editing = null; ui.q = ''; ui.sort = 'order'; render(); return; }
    if (d.clearfind) { ui.q = ''; ui.sort = 'order'; render(); val('kSearch').focus(); return; }
    if (d.newc) { ui.adding = !ui.adding; ui.renaming = false; ui.editing = null; render(); if (ui.adding) val('cName').focus(); return; }
    if (d.createc) {
      GT.api('POST', 'courses', { name: val('cName').value })
        .then(function (r) { ui.course = r.created; ui.adding = false; render(); val('aName').focus(); })
        .catch(fail('cErr'));
      return;
    }
    if (d.ren) { ui.renaming = true; render(); val('rName').focus(); return; }
    if (d.rencancel) { ui.renaming = false; render(); return; }
    if (d.rensave) {
      GT.api('PUT', 'courses/' + cur.id, { name: val('rName').value }).then(function () { ui.renaming = false; render(); }).catch(fail('rErr'));
      return;
    }
    if (d.addk) {
      GT.api('POST', 'courses/' + cur.id + '/categories', { name: val('aName').value, type: val('aType').value, specification: val('aSpec').value, score: val('aScore').value, perfect: val('aPerfect').value, percent: val('aPercent').value })
        .then(function () { render(); val('aName').focus(); })
        .catch(fail('aErr'));
      return;
    }
    if (d.edit) { ui.editing = d.edit; render(); val('eScore').focus(); return; }
    if (d.cancel) { ui.editing = null; render(); return; }
    if (d.save) {
      GT.api('PUT', 'courses/' + cur.id + '/categories/' + d.save, { name: val('eName').value, type: val('eType').value, specification: val('eSpec').value, score: val('eScore').value, perfect: val('ePerfect').value, percent: val('ePercent').value })
        .then(function () { ui.editing = null; render(); })
        .catch(fail('eErr'));
      return;
    }
    if (d.delk) {
      GT.api('DELETE', 'courses/' + cur.id + '/categories/' + d.delk).then(function () { ui.editing = null; render(); }).catch(function (err) { GT.toast(err.message); });
      return;
    }
    if (d.delc && confirm('Delete this course and all its categories?')) {
      GT.api('DELETE', 'courses/' + d.delc).then(function () { ui.course = null; ui.renaming = false; render(); }).catch(function (err) { GT.toast(err.message); });
    }
  });

  // Choosing "Others" shows the box to specify the type; any other type hides it.
  app.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'kSort') { ui.sort = e.target.value; renderTable(); return; }
    if (id !== 'aType' && id !== 'eType') return;
    var box = id === 'aType' ? val('aSpecBox') : val('eSpec'), others = e.target.value === 'Others';
    if (box) { box.hidden = !others; if (others) (id === 'aType' ? val('aSpec') : box).focus(); }
    syncWeight(id === 'aType' ? 'a' : 'e');
  });

  // The weight belongs to the category. When the chosen type already has a weight in this course, show it; otherwise leave the box for a new weight.
  function syncWeight(p) {
    var cur = GT.byId(ui.course), box = val(p + 'Percent'), type = val(p + 'Type'), spec = val(p + 'Spec');
    if (!cur || !box || !type) return;
    var label = type.value === 'Others' ? (spec ? spec.value : '') : type.value, key = String(label || '').replace(/\s+/g, '').toLowerCase();
    var g = key ? cur.groups.filter(function (x) { return x.key === key; })[0] : null;
    if (g) { box.value = g.percent; box.dataset.auto = '1'; }
    else if (box.dataset.auto) { box.value = ''; delete box.dataset.auto; }
    var note = val(p + 'Note');
    if (note) note.textContent = g ? g.label + ' already has a weight of ' + GT.f2(g.percent) + '%. This entry is added to the ' + g.label + ' total. Changing the weight here changes it for the whole category.'
      : key ? 'New category: enter the weight of the whole ' + label.trim() + ' category.' : 'Pick a type, then give the weight of that whole category (for example Quiz 30%). Add Quiz 1, Quiz 2, … with the same type and they are totaled first.';
  }
  app.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'kSearch') { ui.q = e.target.value; renderTable(); return; }
    if (id === 'aSpec' || id === 'eSpec') syncWeight(id.charAt(0));
    if (id === 'aPercent' || id === 'ePercent') delete e.target.dataset.auto;   // typed by the person: do not overwrite it
  });

  app.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var id = e.target.id, go = function (sel) { var el = app.querySelector(sel); if (el) el.click(); };
    if (/^a(Name|Spec|Score|Perfect|Percent)$/.test(id)) go('[data-addk]');
    if (id === 'cName') go('[data-createc]');
    if (id === 'rName') go('[data-rensave]');
    if (/^e(Name|Spec|Score|Perfect|Percent)$/.test(id)) go('[data-save]');
  });

  render();
};
