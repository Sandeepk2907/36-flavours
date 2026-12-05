import { recipeCard } from "./cards.js";
import { loadData } from "./data.js";
import "./theme.js";

const { recipes, states } = await loadData();
const main = document.querySelector("#state-main");
const id = new URLSearchParams(location.search).get("id");

const REGIONS = {
  north: "North",
  south: "South",
  east: "East",
  west: "West",
  northeast: "Northeast",
  central: "Central",
};

if (id) {
  renderState(id);
} else {
  renderIndex();
}

// States index: all regions, grouped, each linking to its page
function renderIndex() {
  document.title = "States and UTs - 36 Flavours";
  main.innerHTML = `
    <div class="page-head">
      <h1>States and union territories</h1>
      <p class="muted">${states.length} regions. Choose one to see its traditional dishes.</p>
    </div>
    ${Object.entries(REGIONS)
      .map(([key, label]) => {
        const items = states
          .filter((s) => s.region === key)
          .sort((a, b) => a.name.localeCompare(b.name));
        if (!items.length) return "";
        return `
        <section class="region-group" aria-labelledby="region-${key}">
          <h2 id="region-${key}">${label}</h2>
          <div class="chip-row">
            ${items
              .map((s) => {
                const n = recipes.filter((r) => r.stateId === s.id).length;
                return `<a class="chip" href="state.html?id=${s.id}">${s.name}<span class="chip-count">${n}</span></a>`;
              })
              .join("")}
          </div>
        </section>`;
      })
      .join("")}`;
}

function renderState(stateId) {
  const state = states.find((s) => s.id === stateId);
  if (!state) {
    main.innerHTML = `
      <h1>Region not found</h1>
      <p><a href="state.html">See all states and union territories</a></p>`;
    return;
  }

  document.title = `${state.name} - 36 Flavours`;
  const dishes = recipes.filter((r) => r.stateId === stateId);
  const facts = [
    ["Staples", state.staples],
    ["Festival food", state.festivalFood],
  ].filter(([, value]) => value);

  main.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="index.html">Home</a> / <a href="state.html">States</a> / <span>${state.name}</span>
    </nav>

    <div class="state-hero">
      <p class="eyebrow">${state.type === "ut" ? "Union territory" : "State"} &middot; ${REGIONS[state.region] ?? ""}</p>
      <h1>${state.name}</h1>
      <p class="lead">${state.intro || "Culture notes for this region are coming soon."}</p>
    </div>

    ${facts.length
      ? `<div class="facts">${facts
          .map(([label, value]) => `<div class="fact"><span class="fact-label">${label}</span><span>${value}</span></div>`)
          .join("")}</div>`
      : ""}

    <div class="section-head">
      <h2>Traditional dishes</h2>
      <a href="explore.html?q=${encodeURIComponent(state.name)}">Search in Explore</a>
    </div>

    ${dishes.length
      ? `<div class="grid">${dishes.map((r) => recipeCard(r, state.name)).join("")}</div>`
      : `<p class="muted">No recipes added for ${state.name} yet.</p>`}`;
}
