# 🏗️ Ground Control Architecture

This document provides a technical overview of how **Ground Control** is structured, its reactivity model, and the algorithms that power its unique features.

---

## 🗺️ Tech Stack & Structure

Ground Control utilizes a modern, ultra-fast tech stack:

*   **Astro:** Handles the page shell, SEO headers, fonts, and static layout rendering.
*   **Svelte 5 (Runes):** Powers the dashboard logic and all interactive user-state with reactive variables (`$state`, `$derived`).
*   **Tailwind CSS:** Manages the cozy café visual styling, layouts, animations, and typography utility classes.
*   **LocalStorage:** Persists inventory cabinet, custom recipes, custom ingredients, logs, notes, and favorites completely on the client.

---

## 🧠 State Flow & Runes

All interactive states are managed in [Dashboard.svelte](file:///Users/christelle/Documents/antigravity/cool-babbage/src/components/Dashboard.svelte) using Svelte 5's modern Runes:

```mermaid
graph TD
    A[User Cabinets/Inventory] -->|Updates state| B($state selectedIngredients)
    B -->|Triggers recalculation| C($derived recipeMatches)
    D[Custom Recipe Form] -->|Saves to localStorage| E(localStorage custom_recipes)
    E -->|Loads on Mount| F(state recipes)
    F -->|Combines with default recipes| C
```

*   **`selectedIngredients` (`$state`):** Tracks the list of ingredient names currently selected in the Cozy Cabinet.
*   **`recipes` (`$state`):** Combines the static default recipes from [recipes.ts](file:///Users/christelle/Documents/antigravity/cool-babbage/src/data/recipes.ts) with custom recipes retrieved from `localStorage`.
*   **`searchQuery`, `activeCategoryFilter`, `activeMethodFilter` (`$state`):** Manages user filter selections.
*   **`filteredRecipes` (`$derived`):** Automatically recalculates matches, sorts them based on match percentage (Fully Matchable -> Partially Matchable -> Unmatchable), and filters them by category or method.

---

## 🎨 Stacked Cup Visualizer Algorithm

One of Ground Control's signature features is its stacked CSS coffee cup visualization. It draws a visual representation of the recipe layers:

### 1. Ingredient Color Mapping
*   **Default ingredients** map to constant, custom HSL or hex color strings defined in `getIngredientColor(ingredientName)`.
*   For example:
    *   `Coffee Beans` -> Rich, dark brown espresso shade.
    *   `Milk`/`Oat Milk` -> Velvety cream colors.
    *   `Caramel Sauce` -> Sweet golden amber.

### 2. Custom Ingredient Color Generator (Text Hashing)
If a user creates a recipe using a **custom ingredient** that isn't pre-defined, Ground Control generates a stable, beautiful pastel color dynamically using this text-hashing function:

```typescript
function getCustomColor(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Limit hue to 360, set saturation to a soft 65%, and lightness to a pastel 75%
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 65%, 75%)`;
}
```

This guarantees that a custom ingredient (e.g. "Matcha Powder" or "Lavender Syrup") will always render with a stable, cute pastel HSL color.

---

## 🧙‍♂️ Cooking Mama Brew Wizard

The Brew Wizard handles step-by-step interactive instructions inside the details modal:
1.  **Instruction Emoji Parser:** The step-by-step screen parses each instruction step's text for ingredient keywords (e.g., if the text contains "whisk", it adds a `🥄` emoji; if it mentions "ice", it floats a `🧊` emoji).
2.  **Bouncing Emojis:** The detected emojis are animated to bounce playfully above the instruction step.
3.  **Completion Celeb:** Upon executing the final step, a giant, full-screen celebratory stacked cup is shown alongside a motivational quote in true Cooking Mama style.
