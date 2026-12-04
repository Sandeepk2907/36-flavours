// Builds the HTML for one recipe card.
// Used on the home, explore and state pages, so it lives in one place.

export function recipeCard(recipe, stateName) {
  return `
  <a class="card" href="recipe.html?id=${recipe.id}">
    <div class="card-img">
      <img src="${recipe.image}" alt="${recipe.name}" loading="lazy" onerror="this.remove()">
    </div>
    <div class="card-body">
      <h3>${recipe.name}</h3>
      <p class="muted">${stateName}</p>
      <div class="badges">
        <span class="badge ${recipe.foodType}">${recipe.foodType}</span>
        <span class="badge">${recipe.course}</span>
      </div>
    </div>
  </a>`;
}
