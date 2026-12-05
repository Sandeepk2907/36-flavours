// Shared helpers used by every page.

export async function loadData() {
  const [recipes, states] = await Promise.all([
    fetch("data/recipes.json").then((r) => r.json()),
    fetch("data/states.json").then((r) => r.json()),
  ]);
  return { recipes, states };
}

export function stateName(states, id) {
  return states.find((s) => s.id === id)?.name ?? id;
}
