# ☕️ Ground Control

> **Your Cozy, Cozy Digital Café Companion**
>
> Ground Control is a charming, glassmorphism-styled coffee companion web application. Tell Ground Control what ingredients you have in your kitchen cabinet, and it will instantly search your Recipe Book to find matches, calculate missing ingredients, and walk you step-by-step through the perfect brew using an interactive wizard.

---

## 🌟 What makes Ground Control special?

Ground Control isn't just a recipe list. It is designed to feel like a warm, cozy corner in your favorite local coffee shop. 

### 🛋️ Cozy Features
*   **🗄️ Cozy Café Cabinet:** Tap and toggle ingredients you have on hand. Your cabinet status is automatically saved.
*   **📖 The Recipe Book:** Instantly filters coffee drinks into **Fully Matchable** (brew now!), **Partially Matchable** (missing a few ingredients), and **Unmatchable**.
*   **🎨 Dynamic Stacked CSS Cups:** See what your coffee looks like before you make it! Every recipe features a beautiful, layered CSS representation of its liquids, milk, ice, and toppings. 
*   **🧙‍♂️ Cooking Mama Brewing Wizard:** Ready to brew? Launch the interactive wizard inside any recipe card. You'll get step-by-step instructions, a sweet progress bar, bouncing emojis matched to instructions, and a giant celebratory cup with an encouraging bar-side quote when finished!
*   **🧪 Custom Coffee Creator:** Got a secret recipe? Create custom recipes, select categories, choose brew methods, and add your own ingredients (complete with custom emoji picker!). 
*   **📡 Cozy Sharing Hub:** Share your custom brews with friends! Export single recipes or your entire custom collection as a shareable string, and import them with a single tap.
*   **📓 Barista Logs & Stats:** Keep track of your brewing history! Browse your coffee journal complete with dates, custom recipe notes, and quick stats on your favorite drinks.

---

## 📚 Learn More & Documentation

Dive deeper into Ground Control's layout and mechanics:
*   **[Architecture Blueprint](docs/ARCHITECTURE.md):** Understand our Svelte 5 Runes state flow and custom cup HSL color hashing.
*   **[Contributing Guidelines](docs/CONTRIBUTING.md):** Coding standards, Svelte guidelines, and formatting setup.
*   **[Recipe Sharing Format](docs/SHARING_FORMAT.md):** Details how recipe codes are encoded and imported.

---

## 🎨 Creative Architecture & Secrets

### 1. The Stacked Cup Visualizer
Behind the scenes, Ground Control parses recipe ingredients from top to bottom and builds a layered coffee cup representation. 
*   **Default ingredients** have custom, hand-picked colors mapping to their real-world look (e.g. coffee beans look like a rich dark espresso, whipped cream is a fluffy white, caramel is a sweet golden brown).
*   **Custom ingredients** don't get left out! Ground Control runs a string hashing function that parses any custom text and dynamically generates a stable, adorable pastel HSL color. No matter what crazy ingredient you add, it will always look beautiful and consistent in your cup.

### 2. Svelte 5 Runes ($state & $derived)
Built using Svelte 5's powerful new reactivity system, the entire state (selected ingredients, search filters, favorites, custom recipes, log entries) is completely reactive and updates in real-time. Feel the smooth, lightweight snap of modern state management!

---

## 🚀 Dev Setup & Brewing Commands

Make sure you have Node.js (>= 22.12.0) installed on your system.

### 📦 Installation
First, install the project's dependencies:
```bash
npm install
```

### ☕ Running the Dev Server
Launch the development server to start tweaking and brewing:
```bash
npm run dev
```
Your local café will open up at `http://localhost:4321`.

### 🏗️ Building for Production
To package the app into a fully static, optimized production build:
```bash
npm run build
```
This builds the site into the `dist/` directory.

### 🔍 Previewing the Build
Preview the production build locally:
```bash
npm run preview
```

---

## 📂 Project Structure

```yaml
├── src/
│   ├── components/
│   │   └── Dashboard.svelte   # The main application dashboard & state
│   ├── data/
│   │   └── recipes.ts         # Initial ingredient data & default recipes
│   ├── layouts/
│   │   └── Layout.astro       # Global shell, fonts, cozy background gradient/blobs
│   ├── pages/
│   │   └── index.astro        # Entry point mounting our Svelte dashboard
│   ├── styles/
│   │   └── global.css         # Global style injections
│   └── types/
│       └── recipe.ts          # TypeScript type definitions for Recipes
├── public/                    # Static assets & icons
├── astro.config.mjs           # Astro framework configurations
├── svelte.config.js           # Svelte configurations
└── tsconfig.json              # TypeScript configuration details
```

---

## 🍽️ The Default Menu

Here's a sneak peek at the classic recipes pre-loaded in the Recipe Book:
*   ☕️ **Classic Espresso** (Pure, bold, foundational crema shot)
*   🇺🇸 **Caffe Americano** (Espresso diluted with hot water)
*   🥛 **Caffe Latte** (Espresso layered with warm steamed milk and foam)
*   🌾 **Oat Milk Latte** (A modern, plant-based creamy favorite)
*   ☁️ **Classic Cappuccino** (Equal parts espresso, milk, and pillowy foam with cocoa powder)
*   🍫 **Caffe Mocha** (Espresso with decadent chocolate syrup and whipped cream)
*   🧊 **Classic Iced Latte** (Chilled milk over espresso and ice cubes)
*   🍯 **Iced Caramel Macchiato** (Vanilla syrup, milk, espresso, and a cross-hatch caramel drizzle)
*   🍨 **Gelato Affogato** (An elegant scoop of ice cream drowned in hot espresso)
*   ⏰ **Home Cold Brew** (Smooth, low-acidity coffee steeped slowly overnight)
*   ☁️ **Dalgona Coffee** (Fluffy whipped coffee cream layered over cold iced milk)
*   🥃 **Irish Coffee** (A cozy winter classic with Irish whiskey, sugar, and floated cream)

---

> Made with love, caffeine, and clean code for coffee lovers everywhere. Happy brewing! ☕️✨
