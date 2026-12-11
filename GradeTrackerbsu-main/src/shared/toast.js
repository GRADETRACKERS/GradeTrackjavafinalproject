// The small error message that pops up at the top of the page.
(function () {
  var toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pop'; toastEl.setAttribute('role', 'alert');
      toastEl.innerHTML = '<span class="pop-msg"></span><button type="button" class="pop-x" aria-label="Close message">×</button>';
      toastEl.querySelector('.pop-x').addEventListener('click', function () { toastEl.hidden = true; });
      document.body.appendChild(toastEl);
    }
    if (!toastEl.isConnected) document.body.appendChild(toastEl);
    clearTimeout(toastTimer);
    if (!text) { toastEl.hidden = true; return; }
    toastEl.querySelector('.pop-msg').textContent = text;
    toastEl.hidden = false;
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4500);
  }
  GT.toast = toast;
})();
