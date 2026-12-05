// Dark / light mode for the new pages. The index page keeps its own copy in main.js.

const root = document.documentElement;
const toggle = document.querySelector("#theme-toggle");

try {
  if (localStorage.getItem("theme") === "dark") {
    root.setAttribute("data-theme", "dark");
  }
} catch (e) {
  // storage may be blocked; the site still works
}

if (toggle) {
  toggle.addEventListener("click", () => {
    const goDark = root.getAttribute("data-theme") !== "dark";
    if (goDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    toggle.setAttribute("aria-label", goDark ? "Switch to light mode" : "Switch to dark mode");
    try {
      localStorage.setItem("theme", goDark ? "dark" : "light");
    } catch (e) {}
  });
}
