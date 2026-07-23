# Ground Control Project Guidelines & Documentation

## Tech Stack
- **Framework**: Astro (Static site generator / Modern component architecture)
- **Interactivity**: Svelte (Highly reactive, clean components for UI state, Svelte 5 Runes)
- **Styling**: Tailwind CSS (Utility-first CSS styling)
- **Language**: TypeScript (Type-safe application logic and data models)
- **Storage**: LocalStorage (Persisting user inventory, custom ingredients, custom recipe data)

## Architectural Decisions
1. **Interactive State**: Svelte components handle the interactive inventory selection, filtering, matching, and modal states using Svelte 5 Runes ($state, $derived) for instant reactivity.
2. **Recipe Structure**: Recipes are modeled in TypeScript (`src/types/recipe.ts`) and loaded from a static list (`src/data/recipes.ts`), merged with user-created recipes from `localStorage`.
3. **Layered Coffee Cup Visualization**:
   - Every recipe shows a dynamic stacked CSS cup representation of its ingredients.
   - Default ingredients map to specific colors.
   - Custom ingredients are parsed using a text-hashing function that automatically assigns them a stable, cute pastel HSL color.
4. **Cooking Mama Brewing Wizard**:
   - Includes a step-by-step interactive cooking wizard inside the recipe detail modal.
   - Displays a progress bar, active instruction step, and bouncing emojis (derived by parsing step text for matching ingredients or tool keywords).
   - Shows a giant celebratory layered cup visualization and Cooking Mama quote upon completion.
5. **Responsive & Cozy Design**: Cozy café color palette (creams, warm browns, soft sages) with playful glassmorphism cards and smooth Tailwind animations.

## Component Organization
- `src/layouts/Layout.astro`: Shell with global headers, fonts, and script configurations.
- `src/components/Dashboard.svelte`: Svelte dashboard managing state, including the Cabinet ingredient selector, the Recipe Book matching section with search/category/method filters, and the custom recipe creation modal.
