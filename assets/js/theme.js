// Light/dark toggle. The initial theme is set by an inline script in <head> (to avoid a
// flash of the wrong theme); this wires up the button and follows system changes until
// the visitor makes an explicit choice, which is remembered in localStorage.
(function () {
  var root = document.documentElement;
  var button = document.getElementById("theme-toggle");
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try {
      return localStorage.getItem("theme");
    } catch (e) {
      return null;
    }
  }

  function apply(theme) {
    root.setAttribute("data-bs-theme", theme);
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
    if (!button) return;
    var dark = theme === "dark";
    var label = dark ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.querySelector("i").className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }

  apply(root.getAttribute("data-bs-theme") === "dark" ? "dark" : "light");

  if (button) {
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
      apply(next);
    });
  }

  media.addEventListener("change", function (event) {
    var stored = storedTheme();
    if (stored !== "light" && stored !== "dark") apply(event.matches ? "dark" : "light");
  });
})();
