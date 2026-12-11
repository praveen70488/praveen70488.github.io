// Screenshot lightbox: native modal <dialog>; light-dismiss with closedby="any" plus a fallback for browsers without it.
(function () {
  var dlg = document.getElementById('lb'); if (!dlg) return;
  var img = document.getElementById('lbimg'), cap = document.getElementById('lbcap');
  // was: document.querySelectorAll('.gallery button[data-full]')
  document.querySelectorAll('button[data-full]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.querySelector('img');
      img.src = b.dataset.full; img.alt = b.dataset.alt; img.width = t.naturalWidth; img.height = t.naturalHeight;
      cap.textContent = b.dataset.alt; dlg.showModal();
    });
  });
  document.getElementById('lbclose').addEventListener('click', function () { dlg.close(); });
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', function (e) {
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return;
      dlg.close();
    });
  }
})();
