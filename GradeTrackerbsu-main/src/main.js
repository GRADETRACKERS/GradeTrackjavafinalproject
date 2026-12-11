// Start-up: find out whether the Java server is running, then show the page the address asks for.
window.addEventListener('hashchange', route);
GT.boot().then(route);
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
