import { recipeCard } from "./cards.js";
import { initMap } from "./map.js";

// ---------- Load data ----------
const [recipes, states] = await Promise.all([
  fetch("data/recipes.json").then((r) => r.json()),
  fetch("data/states.json").then((r) => r.json()),
]);

const stateName = (id) => {
  const s = states.find((item) => item.id === id);
  return s ? s.name : id;
};

// ---------- Featured dishes ----------
const featured = document.querySelector("#featured");
if (featured) {
  featured.innerHTML = recipes
    .map((r) => recipeCard(r, stateName(r.stateId)))
    .join("");
}
initMap(recipes, states);

// ---------- Dark / light mode ----------
const toggle = document.querySelector("#theme-toggle");
const root = document.documentElement;

try {
  if (localStorage.getItem("theme") === "dark") {
    root.setAttribute("data-theme", "dark");
  }
} catch (e) {
  // storage can be blocked; the site still works without it
}

if (toggle) {
  toggle.addEventListener("click", () => {
    const dark = root.getAttribute("data-theme") === "dark";
    if (dark) {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", "dark");
    }
    toggle.setAttribute(
      "aria-label",
      dark ? "Switch to dark mode" : "Switch to light mode"
    );
    try {
      localStorage.setItem("theme", dark ? "light" : "dark");
    } catch (e) {}
  });
}
