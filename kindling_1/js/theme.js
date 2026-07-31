// The only job of this file: remember the visitor's dark/light choice
// across page loads. The toggle itself is a plain checkbox + CSS —
// this just syncs that checkbox with localStorage on each page.
(function () {
  var cb = document.getElementById('themeToggle');
  if (!cb) return;
  try {
    if (localStorage.getItem('kindling:theme') === 'light') cb.checked = true;
  } catch (e) { /* storage unavailable, default to dark */ }
  cb.addEventListener('change', function () {
    try { localStorage.setItem('kindling:theme', cb.checked ? 'light' : 'dark'); }
    catch (e) { /* storage unavailable */ }
  });
})();
