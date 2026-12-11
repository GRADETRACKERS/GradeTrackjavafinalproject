// Router: shows the page that matches the address (#overview, #courses, #target, #gpa), then registers the service worker.
function route() {
  var h = (location.hash || '').slice(1);
  if (!GT.pages[h]) h = 'overview';
  document.body.setAttribute('data-page', h);
  GT.header(h);
  Array.prototype.forEach.call(document.querySelectorAll('.pop'), function (p) { p.remove(); });
  var old = document.getElementById('app'), m = document.createElement('main');
  m.id = 'app'; m.className = 'wrap';
  old.parentNode.replaceChild(m, old);
  GT.pages[h]();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
GT.header();
// First find out whether the Java server is running, then show the page
GT.boot().then(route);
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
