// Hash router. Each page file in src/pages/ registers itself here:  PAGES.<name> = function () { ... }
// #overview -> Overview, #courses -> Add Course, #target -> Target Grade, #gpa -> GPA
var PAGES = {};

function route() {
  var h = (location.hash || '').slice(1);
  if (!PAGES[h]) h = 'overview';
  document.body.setAttribute('data-page', h);
  GT.header(h);
  Array.prototype.forEach.call(document.querySelectorAll('.pop'), function (p) { p.remove(); });
  var old = document.getElementById('app'), m = document.createElement('main');
  m.id = 'app'; m.className = 'wrap';
  old.parentNode.replaceChild(m, old);
  PAGES[h]();
  window.scrollTo(0, 0);
}
