import { recipeCard } from "./cards.js";

const [recipes, states] = await Promise.all([
  fetch("data/recipes.json").then(r => r.json()),
  fetch("data/states.json").then(r => r.json())
]);

const stateName = id => states.find(s => s.id === id).name;

document.querySelector("#featured").innerHTML =
  recipes.map(r => recipeCard(r, stateName(r.stateId))).join("");