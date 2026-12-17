// Anonymous visit counter (GoatCounter). Counts page loads only: no cookies, no app data.
// Skipped offline, on test servers, and in automated browsers. If it can't load, nothing breaks.
(function () {
  try {
    if (!navigator.onLine || navigator.webdriver || /^(localhost|127\.)/.test(location.hostname) || /[?&]qa\b/.test(location.search)) return;
    window.goatcounter = { path: function (p) { return location.host + p; } };
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.v4.js";
    s.integrity = "sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+";
    s.crossOrigin = "anonymous";
    s.dataset.goatcounter = "https://sparebrainapp.goatcounter.com/count";
    document.head.appendChild(s);
  } catch (e) {}
})();
