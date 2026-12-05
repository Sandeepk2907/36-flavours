import { recipeCard } from "./cards.js";
import { loadData, stateName } from "./data.js";
import "./theme.js";

const { recipes, states } = await loadData();

const q = document.querySelector("#q");
const sort = document.querySelector("#sort");
const results = document.querySelector("#results");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");
const clear = document.querySelector("#clear");
const form = document.querySelector("#search-form");

const groups = {
  region: [...document.querySelectorAll('input[name="region"]')],
  type: [...document.querySelectorAll('input[name="type"]')],
  course: [...document.querySelectorAll('input[name="course"]')],
};

const regionOf = (recipe) => states.find((s) => s.id === recipe.stateId)?.region ?? "";

// "1 hr 30 min" -> 90, "40 min" -> 40 (used for sorting by quickest)
const minutes = (text = "") => {
  const hr = text.match(/(\d+)\s*hr/i);
  const min = text.match(/(\d+)\s*min/i);
  const total = (hr ? Number(hr[1]) * 60 : 0) + (min ? Number(min[1]) : 0);
  return total || 9999;
};

// Everything a search word can match: name, state, region, course, type, story and ingredients
const searchText = (r) =>
  [
    r.name,
    stateName(states, r.stateId),
    regionOf(r),
    r.course,
    r.foodType,
    r.story ?? "",
    ...(r.ingredients ?? []).map((i) => i.item),
  ]
    .join(" ")
    .toLowerCase();

const sorters = {
  name: (a, b) => a.name.localeCompare(b.name),
  state: (a, b) =>
    stateName(states, a.stateId).localeCompare(stateName(states, b.stateId)) ||
    a.name.localeCompare(b.name),
  time: (a, b) => minutes(a.time) - minutes(b.time),
};

const selected = (group) => groups[group].filter((i) => i.checked).map((i) => i.value);

function applyFilters() {
  const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const regions = selected("region");
  const types = selected("type");
  const courses = selected("course");

  // Filters combine with AND across groups and OR within a group.
  const list = recipes
    .filter((r) => {
      if (regions.length && !regions.includes(regionOf(r))) return false;
      if (types.length && !types.includes(r.foodType)) return false;
      if (courses.length && !courses.includes(r.course)) return false;
      const text = searchText(r);
      return words.every((w) => text.includes(w));
    })
    .sort(sorters[sort.value] ?? sorters.name);

  results.innerHTML = list.map((r) => recipeCard(r, stateName(states, r.stateId))).join("");
  count.textContent = `Showing ${list.length} of ${recipes.length} recipes`;
  empty.hidden = list.length > 0;
  writeUrl();
}

// Keep the filters in the address bar, so a search can be shared or bookmarked
function writeUrl() {
  const p = new URLSearchParams();
  if (q.value.trim()) p.set("q", q.value.trim());
  for (const name of Object.keys(groups)) {
    const values = selected(name);
    if (values.length) p.set(name, values.join(","));
  }
  if (sort.value !== "name") p.set("sort", sort.value);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

function readUrl() {
  const p = new URLSearchParams(location.search);
  q.value = p.get("q") ?? "";
  for (const [name, inputs] of Object.entries(groups)) {
    const wanted = (p.get(name) ?? "").split(",").filter(Boolean);
    inputs.forEach((input) => {
      input.checked = wanted.includes(input.value);
    });
  }
  if (p.get("sort")) sort.value = p.get("sort");
}

readUrl();
applyFilters();

q.addEventListener("input", applyFilters);
sort.addEventListener("change", applyFilters);
document.querySelectorAll(".filters input").forEach((input) =>
  input.addEventListener("change", applyFilters)
);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  applyFilters();
});
clear.addEventListener("click", () => {
  q.value = "";
  sort.value = "name";
  document.querySelectorAll(".filters input").forEach((input) => (input.checked = false));
  applyFilters();
});
