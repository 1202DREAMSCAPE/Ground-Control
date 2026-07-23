# 🤝 Contributing to Ground Control

We'd love your help in making Ground Control the coziest coffee companion on the web! Whether you are styling new cup layers, writing unit tests, or suggesting delicious new default coffee recipes, here is how you can get started.

---

## 🛠️ Local Development Workflow

1.  **Fork the Repository:** Create a personal fork on GitHub.
2.  **Clone Locally:**
    ```bash
    git clone https://github.com/YOUR_USERNAME/ground-control.git
    cd ground-control
    ```
3.  **Install Dependencies:**
    ```bash
    npm install
    ```
4.  **Create a Feature Branch:**
    ```bash
    git checkout -b feature/cozy-new-theme
    ```
5.  **Run Dev server:**
    ```bash
    npm run dev
    ```

---

## 🎨 Guidelines & Standards

To keep the café looking clean and consistent, please follow these guidelines:

### 1. Svelte 5 Runes & TypeScript
We use Svelte 5 runes (`$state`, `$derived`, `$effect`) for all reactivity. Ensure any new reactive variables use this syntax. All new components and business logic should remain strictly typed in TypeScript.

### 2. Utility-first styling (Tailwind CSS)
All layouts, cards, buttons, and animations are styled using Tailwind CSS classes. Keep styles modular and use custom transitions where appropriate to preserve the cozy vibe.

### 3. Recipe schema
If you want to add new default coffee recipes, modify [recipes.ts](file:///Users/christelle/Documents/antigravity/cool-babbage/src/data/recipes.ts) following the standard `Recipe` type interface:

```typescript
export interface Recipe {
	id: string;
	name: string;
	description: string;
	ingredients: string[];
	instructions: string[];
	category: string[];
	method: string;
	custom?: boolean;
}
```

---

## 📮 Pull Request Process

*   Make sure your branch compiles cleanly using `npm run build` before opening a pull request.
*   Format your commit messages with descriptive prefixes, e.g., `feat: add espresso machine animation` or `fix: fix mobile cup container padding`.
*   Submit your PR to the `main` branch of the root repository.
