function recipeCard(r, stateName) {
  return `
  <a class="card" href="recipe.html?id=${r.id}">
    <img src="${r.image}" alt="${r.name}" loading="lazy">
    <div class="card-body">
      <h3>${r.name}</h3>
      <p class="muted">${stateName}</p>
      <span class="badge ${r.foodType}">${r.foodType}</span>
      <span class="badge">${r.course}</span>
    </div>
  </a>`;
}