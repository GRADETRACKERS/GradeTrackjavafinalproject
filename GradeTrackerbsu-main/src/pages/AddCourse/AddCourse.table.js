// Add Course page: builds the HTML rows of the categories table (view rows, edit row, category total row).
var AddCourseTable = (function () {
  function num(id, label, v, extra) { return '<input id="' + id + '" type="number" step="any" inputmode="decimal" aria-label="' + label + '" value="' + (v === undefined ? '' : v) + '" ' + (extra || '') + '>'; }

  // Drop-down of category types. The box to specify the type shows only when "Others" is chosen.
  function typeSelect(id, selected) {
    return '<select id="' + id + '" aria-label="Category type">' + (selected ? '' : '<option value="" selected disabled>Choose a type</option>') +
      GT.state.categoryTypes.map(function (t) { return '<option value="' + GT.esc(t) + '"' + (t === selected ? ' selected' : '') + '>' + GT.esc(t) + '</option>'; }).join('') + '</select>';
  }

  // An entry (Quiz 1, Midterm, ...). "solo" = the only entry of its category, so its row also shows the weight and what it gives.
  function catRow(k, g, solo, editingId) {
    if (editingId === k.id) {
      return '<tr><td><input id="eName" maxlength="40" aria-label="Category name" value="' + GT.esc(k.name) + '"></td>' +
        '<td>' + typeSelect('eType', k.type) + '<input id="eSpec" maxlength="40" aria-label="Specify the category type" placeholder="Specify the type" autocomplete="off" value="' + GT.esc(k.specification || '') + '"' + (k.type === 'Others' ? '' : ' hidden') + '></td>' +
        '<td class="r">' + num('eScore', 'Score', k.score, 'min="0"') + ' / ' + num('ePerfect', 'Perfect score', k.perfect, 'min="0"') + '</td>' +
        '<td class="r"></td><td class="r">' + num('ePercent', 'Weight of the whole category in percent', k.percent, 'min="0" max="100" data-auto="1" title="Weight of the whole category"') + ' %</td><td class="r"></td>' +
        '<td class="r" style="white-space:nowrap"><button class="btn sm" data-save="' + k.id + '">Save</button> <button class="btn sm" data-cancel="1">Cancel</button>' +
        '<p class="muted" id="eNote" style="margin:.25rem 0 0;font-size:.85rem;white-space:normal;max-width:15rem;text-align:right">The weight is for the whole category, not for this entry alone.</p><p class="err" id="eErr" role="alert"></p></td></tr>';
    }
    return '<tr' + (solo ? '' : ' class="sub"') + '><td>' + GT.esc(k.name) + '</td><td>' + GT.esc(k.typeLabel) + (k.type === 'Others' ? ' <span class="muted">(Others)</span>' : '') + '</td><td class="r">' + GT.n2(k.score) + ' / ' + GT.n2(k.perfect) + '</td>' +
      (solo ? '<td class="r">' + GT.f2(g.grade) + '</td><td class="r">' + GT.f2(g.percent) + '%</td><td class="r">' + GT.f2(g.contribution) + '</td>' : '<td class="r"></td><td class="r"></td><td class="r"></td>') +
      '<td class="r" style="white-space:nowrap"><button class="btn sm" data-edit="' + k.id + '" aria-label="Edit ' + GT.esc(k.name) + '">Edit</button> ' +
      '<button class="x" data-delk="' + k.id + '" aria-label="Delete ' + GT.esc(k.name) + '">×</button></td></tr>';
  }

  // The total of a category with more than one entry: scores added first, then the grade, then the weight is applied once.
  function totalRow(g) {
    return '<tr class="gt"><td colspan="2">' + GT.esc(g.label) + ' total <span class="muted" style="font-weight:400">(' + g.count + ' entries added together)</span></td><td class="r">' + GT.n2(g.score) + ' / ' + GT.n2(g.perfect) + '</td>' +
      '<td class="r">' + GT.f2(g.grade) + '</td><td class="r">' + GT.f2(g.percent) + '%</td><td class="r">' + GT.f2(g.contribution) + '</td><td></td></tr>';
  }

  // ---- Search and sort (scores of one course; works on the data already in the array) ----
  var SORTS = [['order', 'Order added'], ['name-asc', 'Name A to Z'], ['name-desc', 'Name Z to A'], ['score-desc', 'Score % high to low'], ['score-asc', 'Score % low to high'], ['type', 'Type A to Z']];

  function sortSelect(selected) {
    return '<select id="kSort" aria-label="Sort scores">' + SORTS.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === selected ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
  }

  // Search: capitals and spaces do not matter. Looks in the score name and the category type.
  function matches(k, q) {
    var t = String(q || '').replace(/\s+/g, '').toLowerCase();
    if (!t) return true;
    return (k.name + ' ' + k.typeLabel).replace(/\s+/g, '').toLowerCase().indexOf(t) !== -1;
  }

  // Returns a comparison function for the chosen sort, or null for "order added".
  function comparer(sort) {
    var byName = function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : a.name.toLowerCase() > b.name.toLowerCase() ? 1 : 0; };
    var pct = function (k) { return k.score / k.perfect; };
    if (sort === 'name-asc') return byName;
    if (sort === 'name-desc') return function (a, b) { return byName(b, a); };
    if (sort === 'score-desc') return function (a, b) { return pct(b) - pct(a); };
    if (sort === 'score-asc') return function (a, b) { return pct(a) - pct(b); };
    if (sort === 'type') return function (a, b) { return a.typeLabel.toLowerCase() < b.typeLabel.toLowerCase() ? -1 : a.typeLabel.toLowerCase() > b.typeLabel.toLowerCase() ? 1 : byName(a, b); };
    return null;
  }

  // Builds the table rows for the search text and sort choice. Returns { html, shown, total }.
  // Entries of one category stay together (the category total needs them); the entries inside a category and the categories themselves are sorted.
  function view(c, editingId, q, sort) {
    var cmp = comparer(sort), shown = 0, blocks = [];
    c.groups.forEach(function (g, i) {
      var all = c.categories.filter(function (k) { return k.group === g.key; });
      var items = all.filter(function (k) { return k.id === editingId || matches(k, q); });
      if (!items.length) return;
      if (cmp) items = items.slice().sort(cmp);
      shown += items.length;
      blocks.push({ g: g, items: items, all: all, i: i });
    });
    if (cmp) blocks.sort(function (a, b) { return cmp(a.items[0], b.items[0]); });
    var html = blocks.map(function (b) {
      if (b.all.length === 1) return catRow(b.items[0], b.g, true, editingId);
      return b.items.map(function (k) { return catRow(k, b.g, false, editingId); }).join('') + totalRow(b.g);
    }).join('');
    return { html: html, shown: shown, total: c.categories.length };
  }

  function rows(c, editingId) { return view(c, editingId, '', 'order').html; }

  return { typeSelect: typeSelect, rows: rows, view: view, sortSelect: sortSelect };
})();
