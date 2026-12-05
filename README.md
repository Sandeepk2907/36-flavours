# 36 Flavours

An interactive explorer of traditional Indian recipes from all 28 states and 8 union territories.

**Live site:** https://sandeepk2907.github.io/36-flavours/

## Features
- Interactive India map: click a state or UT to see its dishes
- Dropdown alternative for phones and keyboard users
- Search across dish names, states, ingredients and descriptions
- Filters for region, veg/non-veg and course, with sorting
- Recipe pages with a servings control that scales ingredients
- Dark and light mode
- Fully responsive, with no backend or database

## Screenshots
<!-- Add 3 screenshots: home map, explore filters, recipe page -->

## Tech stack
HTML, CSS and JavaScript (ES modules). Data is stored in JSON files. Deployed on GitHub Pages.

## Run it locally
1. Clone the repo:
   ```bash
   git clone https://github.com/sandeepk2907/36-flavours.git
   cd 36-flavours
   ```
2. Open the folder in VS Code and start **Live Server** on `index.html`.

The site must be opened through a local server. Opening the file directly will block the data from loading.

## Project structure
```
index.html, explore.html, state.html, recipe.html, about.html
css/      styles
js/       page scripts (map, search, filters, recipe scaling)
data/     recipes.json and states.json
assets/   India SVG map
images/   recipe photos
```

## Adding a recipe
Add an entry to `data/recipes.json` with the same fields as the existing recipes, and add a photo to `images/recipes/` with the exact file name in the `image` field.

## Credits
Recipe sources, photo credits and map licence are listed on the [About page](about.html).

## Author
Sandeep. BCA final year project.
