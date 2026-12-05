// Interactive India map: loads an SVG, links each state/UT shape to its data,
// and shows that region's dishes in a side panel.

// ISO 3166-2:IN codes -> our state ids (covers the codes used by most SVG sources)
const ISO_TO_ID = {
  "IN-AN": "andaman-and-nicobar-islands", "IN-AP": "andhra-pradesh",
  "IN-AR": "arunachal-pradesh", "IN-AS": "assam", "IN-BR": "bihar",
  "IN-CH": "chandigarh", "IN-CG": "chhattisgarh", "IN-CT": "chhattisgarh",
  "IN-DD": "dadra-nagar-haveli-daman-diu", "IN-DN": "dadra-nagar-haveli-daman-diu",
  "IN-DL": "delhi", "IN-GA": "goa", "IN-GJ": "gujarat", "IN-HR": "haryana",
  "IN-HP": "himachal-pradesh", "IN-JK": "jammu-and-kashmir", "IN-LA": "ladakh",
  "IN-JH": "jharkhand", "IN-KA": "karnataka", "IN-KL": "kerala",
  "IN-LD": "lakshadweep", "IN-MP": "madhya-pradesh", "IN-MH": "maharashtra",
  "IN-MN": "manipur", "IN-ML": "meghalaya", "IN-MZ": "mizoram",
  "IN-NL": "nagaland", "IN-OR": "odisha", "IN-OD": "odisha",
  "IN-PY": "puducherry", "IN-PB": "punjab", "IN-RJ": "rajasthan",
  "IN-SK": "sikkim", "IN-TN": "tamil-nadu", "IN-TG": "telangana",
  "IN-TR": "tripura", "IN-UP": "uttar-pradesh", "IN-UT": "uttarakhand",
  "IN-WB": "west-bengal"
};

const slugify = (text) =>
  text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Work out which state a shape belongs to, from its id or its name
function resolveId(el, states) {
  const raw = (el.id || "").trim();
  if (ISO_TO_ID[raw]) return ISO_TO_ID[raw];
  if (ISO_TO_ID["IN-" + raw]) return ISO_TO_ID["IN-" + raw];

  const slug = slugify(raw);
  if (states.some((s) => s.id === slug)) return slug;

  const title = el.querySelector("title")?.textContent || el.getAttribute("data-name") || "";
  const byName = slugify(title);
  return states.some((s) => s.id === byName) ? byName : null;
}

export async function initMap(recipes, states, svgPath = "assets/india.svg") {
  const mapEl = document.querySelector("#map");
  const panel = document.querySelector("#state-info");
  const select = document.querySelector("#state-select");
  if (!mapEl || !panel || !select) return;

  // 1. Load the SVG and insert it inline so CSS and JS can reach its shapes
  try {
    mapEl.innerHTML = await fetch(svgPath).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    });
  } catch (err) {
    mapEl.textContent = "The map could not be loaded. Check that assets/india.svg exists.";
    return;
  }

  const svg = mapEl.querySelector("svg");
  if (!svg) return;
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Map of India. Select a state or union territory to see its dishes.");
  svg.removeAttribute("width");
  svg.removeAttribute("height");

  // 2. Fill the dropdown (fallback for phones and keyboard users)
  const sorted = [...states].sort((a, b) => a.name.localeCompare(b.name));
  select.innerHTML =
    '<option value="">Choose a state or UT</option>' +
    sorted.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");

  // 3. Show one region's details
  const show = (id) => {
    const state = states.find((s) => s.id === id);
    svg.querySelectorAll(".selected").forEach((el) => el.classList.remove("selected"));
    if (!state) {
      panel.innerHTML = '<p class="muted">Select a state or union territory to see its dishes.</p>';
      select.value = "";
      return;
    }
    svg.querySelectorAll(`[data-state="${id}"]`).forEach((el) => el.classList.add("selected"));
    select.value = id;

    const dishes = recipes.filter((r) => r.stateId === id);
    panel.innerHTML = `
      <p class="eyebrow">${state.type === "ut" ? "Union territory" : "State"}</p>
      <h3>${state.name}</h3>
      <p class="muted">${state.staples || "Recipes coming soon."}</p>
      ${dishes.length
        ? `<ul class="dish-list">${dishes.map((d) =>
            `<li><a href="recipe.html?id=${d.id}">${d.name}</a> <span class="badge ${d.foodType}">${d.foodType}</span></li>`
          ).join("")}</ul>`
        : '<p class="muted">No recipes added yet for this region.</p>'}
      <a class="text-link" href="state.html?id=${id}">See all ${state.name} recipes</a>`;
  };

  // 4. Tag every state shape with its id and attach events
  svg.querySelectorAll("path[id], g[id], path[data-name], g[data-name]").forEach((el) => {
    const id = resolveId(el, states);
    if (!id) return;
    el.setAttribute("data-state", id);
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    const name = states.find((s) => s.id === id).name;
    el.setAttribute("aria-label", name);

    el.addEventListener("click", () => show(id));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show(id);
      }
    });
    el.addEventListener("mouseenter", () => {
      if (!panel.dataset.locked) panel.dataset.hover = name;
    });
  });

  select.addEventListener("change", () => show(select.value));

  // Start with a sensible default
  show("kerala");
}
