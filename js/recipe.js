import { recipeCard } from "./cards.js";
import { loadData, stateName } from "./data.js";
import "./theme.js";

const { recipes, states } = await loadData();
const root = document.querySelector("#recipe");
const id = new URLSearchParams(location.search).get("id");
const recipe = recipes.find((r) => r.id === id);

// Turn decimals into kitchen fractions: 0.5 -> "½", 1.5 -> "1 ½"
const FRACTIONS = { 0.25: "¼", 0.33: "⅓", 0.5: "½", 0.67: "⅔", 0.75: "¾" };

function formatQty(n) {
  if (typeof n !== "number") return String(n ?? "");
  if (n <= 0) return "";
  const whole = Math.floor(n);
  const frac = Number((n - whole).toFixed(2));
  const symbol = FRACTIONS[frac];
  if (symbol !== undefined) return whole ? `${whole} ${symbol}` : symbol;
  return String(Number(n.toFixed(2)));
}

function renderRecipe(r) {
  document.title = `${r.name} - 36 Flavours`;
  const base = r.servings || 4;
  let servings = base;
  const region = stateName(states, r.stateId);
  const others = recipes.filter((x) => x.stateId === r.stateId && x.id !== r.id);

  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="index.html">Home</a> / <a href="state.html?id=${r.stateId}">${region}</a> / <span>${r.name}</span>
    </nav>

    <div class="recipe-head">
      <div>
        <h1>${r.name}</h1>
        <div class="badges big">
          <span class="badge ${r.foodType}">${r.foodType}</span>
          <span class="badge">${r.course}</span>
          <span class="badge">${r.time}</span>
          <span class="badge">${region}</span>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="btn-outline" id="print">Print</button>
      </div>
    </div>

    <div class="recipe-body">
      <figure class="recipe-photo">
        <img src="${r.image}" alt="${r.name}" onerror="this.style.display='none'">
        ${r.imageCredit ? `<figcaption>${r.imageCredit}</figcaption>` : ""}
      </figure>
      <div class="recipe-story">
        <p class="lead">${r.story ?? ""}</p>
        ${r.method
          ? `<div class="note"><span class="fact-label">Traditional cooking method</span><p>${r.method}</p></div>`
          : ""}
      </div>
    </div>

    <div class="recipe-cols">
      <section class="ingredients-box" aria-labelledby="ing-title">
        <div class="ingredients-head">
          <h2 id="ing-title">Ingredients</h2>
          <div class="servings" role="group" aria-label="Change servings">
            <button type="button" id="less" aria-label="Fewer servings">&minus;</button>
            <span id="serv-count" aria-live="polite"></span>
            <button type="button" id="more" aria-label="More servings">+</button>
          </div>
        </div>
        <ul id="ingredients" class="ingredients"></ul>
      </section>

      <section class="method" aria-labelledby="method-title">
        <h2 id="method-title">Method</h2>
        <ol class="steps">
          ${(r.steps ?? [])
            .map((s, i) => `
            <li>
              <span class="step-n">${i + 1}</span>
              <div><strong>${s.title}</strong><p>${s.text}</p></div>
            </li>`)
            .join("")}
        </ol>
      </section>
    </div>

    ${others.length
      ? `<section class="section-block">
           <h2>More from ${region}</h2>
           <div class="grid">${others.map((x) => recipeCard(x, region)).join("")}</div>
         </section>`
      : ""}`;

  const list = document.querySelector("#ingredients");
  const countEl = document.querySelector("#serv-count");

  // Scale every numeric quantity by servings / base servings
  const paint = () => {
    const scale = servings / base;
    list.innerHTML = (r.ingredients ?? [])
      .map((i) => {
        const qty = typeof i.qty === "number" ? formatQty(i.qty * scale) : i.qty;
        return `<li><span class="ing-qty">${qty ?? ""} ${i.unit ?? ""}</span>${i.item}</li>`;
      })
      .join("");
    countEl.textContent = `${servings} serving${servings === 1 ? "" : "s"}`;
  };

  paint();

  document.querySelector("#less").addEventListener("click", () => {
    if (servings > 1) {
      servings -= 1;
      paint();
    }
  });
  document.querySelector("#more").addEventListener("click", () => {
    if (servings < 12) {
      servings += 1;
      paint();
    }
  });
  document.querySelector("#print").addEventListener("click", () => window.print());
}

// Start the page (placed last so every const above is ready first)
if (recipe) {
  renderRecipe(recipe);
} else {
  root.innerHTML = `
    <h1>Recipe not found</h1>
    <p><a href="explore.html">Browse all recipes</a></p>`;
}
