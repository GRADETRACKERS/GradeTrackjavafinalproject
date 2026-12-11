// The top bar: brand, page links and the "Java backend / website only" badge.
(function () {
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
  GT.netStatus = netStatus;
  GT.header = header;
  header();
})();
