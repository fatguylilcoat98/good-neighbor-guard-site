/* Home page: All Projects dropdown + "Try Her Gestures" scroll/demo. */
(function () {
  "use strict";
  var dd = document.getElementById("hmDd"), btn = document.getElementById("hmDdBtn");
  if (dd && btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var o = dd.classList.toggle("open");
      btn.setAttribute("aria-expanded", o ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!dd.contains(e.target)) { dd.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { dd.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
  }
  var t = document.getElementById("tryGestures");
  if (t) t.addEventListener("click", function () {
    var w = document.querySelector('[data-gesture="wave"]');
    setTimeout(function () { if (w) w.click(); }, 350);
  });
})();
