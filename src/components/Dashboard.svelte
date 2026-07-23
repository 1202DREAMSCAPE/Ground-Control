<script lang="ts">
	import { onMount } from 'svelte';
	import type { Recipe } from '../types/recipe';
	import { DEFAULT_RECIPES, DEFAULT_INGREDIENTS } from '../data/recipes';

	// State
	let selectedIngredients = $state<string[]>([]);
	let recipes = $state<Recipe[]>([]);
	let searchQuery = $state('');
	let activeTab = $state<'cabinet' | 'recipes' | 'stats'>('cabinet');
	let activeCategoryFilter = $state<'All' | 'Hot' | 'Cold' | 'Specialty' | 'Custom' | 'Favorites'>('All');
	let activeMethodFilter = $state('All');
	
	// Modal States
	let showAddModal = $state(false);
	let showImportModal = $state(false);
	let importCodeInput = $state('');
	let selectedRecipeForDetail = $state<Recipe | null>(null);
	let isBrewingMode = $state(false);
	let brewStepIndex = $state(0);
	let brewCompleted = $state(false);

	// Favorites & Notes & Logs State
	let favoriteRecipeIds = $state<string[]>([]);
	let recipeNotes = $state<Record<string, string>>({});
	
	interface LogRecord {
		id: string;
		recipeId: string;
		recipeName: string;
		date: string;
	}
	let brewLog = $state<LogRecord[]>([]);

	function toggleFavorite(id: string) {
		if (favoriteRecipeIds.includes(id)) {
			favoriteRecipeIds = favoriteRecipeIds.filter(fid => fid !== id);
		} else {
			favoriteRecipeIds = [...favoriteRecipeIds, id];
		}
		localStorage.setItem('groundcontrol_favorites', JSON.stringify(favoriteRecipeIds));
	}

	function updateRecipeNote(id: string, text: string) {
		recipeNotes = { ...recipeNotes, [id]: text };
		localStorage.setItem('groundcontrol_notes', JSON.stringify(recipeNotes));
	}

	function addLogRecord(recipe: Recipe) {
		const record: LogRecord = {
			id: 'log-' + Date.now(),
			recipeId: recipe.id,
			recipeName: recipe.name,
			date: new Date().toLocaleString()
		};
		brewLog = [record, ...brewLog];
		localStorage.setItem('groundcontrol_log', JSON.stringify(brewLog));
	}

	function clearLog() {
		if (confirm('Are you sure you want to clear your coffee log history?')) {
			brewLog = [];
			localStorage.removeItem('groundcontrol_log');
			triggerToast('Log history cleared.');
		}
	}

	function startBrewing() {
		isBrewingMode = true;
		brewStepIndex = 0;
		brewCompleted = false;
	}

	function exitBrewing() {
		isBrewingMode = false;
		brewCompleted = false;
		brewStepIndex = 0;
		selectedRecipeForDetail = null;
	}

	function resetBrewing() {
		isBrewingMode = false;
		brewCompleted = false;
		brewStepIndex = 0;
	}

	function prevBrewStep() {
		if (brewStepIndex > 0) {
			brewStepIndex--;
		}
	}

	function nextBrewStep(totalSteps: number) {
		if (brewStepIndex < totalSteps - 1) {
			brewStepIndex++;
		} else {
			brewCompleted = true;
			if (selectedRecipeForDetail) {
				addLogRecord(selectedRecipeForDetail);
			}
		}
	}

	function getEmojisInStep(stepText: string, recipeIngredients: string[]): string[] {
		const found: string[] = [];
		recipeIngredients.forEach(ing => {
			if (stepText.toLowerCase().includes(ing.toLowerCase())) {
				found.push(getIngredientEmoji(ing));
			}
		});
		
		// Fallbacks: if none found, suggest cooking/action emojis
		if (found.length === 0) {
			if (stepText.toLowerCase().includes('brew') || stepText.toLowerCase().includes('extract')) {
				found.push('☕');
			} else if (stepText.toLowerCase().includes('boil') || stepText.toLowerCase().includes('heat') || stepText.toLowerCase().includes('water')) {
				found.push('🫖');
			} else if (stepText.toLowerCase().includes('stir') || stepText.toLowerCase().includes('mix') || stepText.toLowerCase().includes('whisk')) {
				found.push('🥄');
			} else if (stepText.toLowerCase().includes('ice')) {
				found.push('🧊');
			} else if (stepText.toLowerCase().includes('grind')) {
				found.push('🫘');
			}
		}
		
		return found;
	}
	
	// Add Custom Recipe Form state
	let newRecipeName = $state('');
	let newRecipeDesc = $state('');
	let newRecipeCategory = $state<string[]>(['Hot']);
	let newRecipeIngredients = $state<string[]>([]);
	let newRecipeSteps = $state<string[]>(['']);
	let newRecipeMethod = $state('Espresso Machine');
	let customIngredientInput = $state('');
	let customIngredientEmoji = $state('🥣');
	let showEmojiPicker = $state(false);

	const EMOJI_PICK_LIST = [
		'🥣', '🫘', '🥛', '🌾', '🍯', '🍫', '🍬', '🍋', '🍊', '🧊', '🍨', '🍦', '🧁', '🍪', '🥃', '🧉', '🌿', '🍂', '🍒', '🧂', '🥜', '🥥', '🍍', '🍎', '🍓', '🍌', '☕', '🍵'
	];

	interface CustomIngredient {
		name: string;
		emoji: string;
	}

	let customIngredients = $state<CustomIngredient[]>([]);

	// Toast state for cute alerts
	let toastMessage = $state('');
	let showToast = $state(false);

	function triggerToast(msg: string) {
		toastMessage = msg;
		showToast = true;
		setTimeout(() => {
			showToast = false;
		}, 3000);
	}

	onMount(() => {
		// Load state from localStorage
		const storedIngredients = localStorage.getItem('groundcontrol_inventory');
		if (storedIngredients) {
			try {
				selectedIngredients = JSON.parse(storedIngredients);
			} catch (e) {
				selectedIngredients = [];
			}
		}

		// Load custom ingredients
		const storedCustomIngredients = localStorage.getItem('groundcontrol_custom_ingredients');
		if (storedCustomIngredients) {
			try {
				customIngredients = JSON.parse(storedCustomIngredients);
			} catch (e) {
				customIngredients = [];
			}
		}

		// Load favorites
		const storedFavorites = localStorage.getItem('groundcontrol_favorites');
		if (storedFavorites) {
			try {
				favoriteRecipeIds = JSON.parse(storedFavorites);
			} catch (e) {
				favoriteRecipeIds = [];
			}
		}

		// Load notes
		const storedNotes = localStorage.getItem('groundcontrol_notes');
		if (storedNotes) {
			try {
				recipeNotes = JSON.parse(storedNotes);
			} catch (e) {
				recipeNotes = {};
			}
		}

		// Load log
		const storedLog = localStorage.getItem('groundcontrol_log');
		if (storedLog) {
			try {
				brewLog = JSON.parse(storedLog);
			} catch (e) {
				brewLog = [];
			}
		}

		loadRecipes();
	});

	function loadRecipes() {
		const storedCustom = localStorage.getItem('groundcontrol_custom_recipes');
		let customRecipes: Recipe[] = [];
		if (storedCustom) {
			try {
				customRecipes = JSON.parse(storedCustom).map((r: any) => {
					let cats = Array.isArray(r.category) ? [...r.category] : [r.category];
					if (!cats.includes('Custom')) {
						cats = ['Custom', ...cats];
					}
					return { ...r, category: cats, custom: true };
				});
			} catch (e) {
				customRecipes = [];
			}
		}
		recipes = [...DEFAULT_RECIPES, ...customRecipes];
	}

	function saveInventory() {
		localStorage.setItem('groundcontrol_inventory', JSON.stringify(selectedIngredients));
	}

	function saveCustomIngredients() {
		localStorage.setItem('groundcontrol_custom_ingredients', JSON.stringify(customIngredients));
	}

	function toggleIngredient(ingredient: string) {
		if (selectedIngredients.includes(ingredient)) {
			selectedIngredients = selectedIngredients.filter(i => i !== ingredient);
		} else {
			selectedIngredients = [...selectedIngredients, ingredient];
		}
		saveInventory();
	}

	function clearAllIngredients() {
		selectedIngredients = [];
		saveInventory();
		triggerToast('Cabinet emptied! 🧹');
	}

	function selectDefaultIngredients() {
		selectedIngredients = ['Coffee Beans', 'Hot Water', 'Milk', 'Sugar'];
		saveInventory();
		triggerToast('Selected standard starter kit! ☕️');
	}

	// Recipe matching helper functions
	function getMatchingCount(recipe: Recipe): number {
		return recipe.ingredients.filter(ing => selectedIngredients.includes(ing)).length;
	}

	function getMissingIngredients(recipe: Recipe): string[] {
		return recipe.ingredients.filter(ing => !selectedIngredients.includes(ing));
	}

	function isPerfectMatch(recipe: Recipe): boolean {
		return getMissingIngredients(recipe).length === 0;
	}

	function isPartialMatch(recipe: Recipe): boolean {
		const missingCount = getMissingIngredients(recipe).length;
		const matchingCount = getMatchingCount(recipe);
		// A partial match has at least 2 matching ingredients and is NOT a perfect match
		return matchingCount >= 2 && missingCount > 0;
	}

	// Custom steps management
	function addStep() {
		newRecipeSteps = [...newRecipeSteps, ''];
	}

	function removeStep(index: number) {
		if (newRecipeSteps.length > 1) {
			newRecipeSteps = newRecipeSteps.filter((_, i) => i !== index);
		}
	}

	function addCustomIngredient() {
		const name = customIngredientInput.trim();
		const emoji = customIngredientEmoji.trim() || '🥣';
		if (name && !newRecipeIngredients.includes(name)) {
			newRecipeIngredients = [...newRecipeIngredients, name];
			
			// Save custom ingredient if not already stored
			if (!DEFAULT_INGREDIENTS.includes(name) && !customIngredients.some(c => c.name.toLowerCase() === name.toLowerCase())) {
				customIngredients = [...customIngredients, { name, emoji }];
				saveCustomIngredients();
			}
			
			customIngredientInput = '';
			customIngredientEmoji = '🥣';
		}
	}

	function toggleNewRecipeIngredient(ing: string) {
		if (newRecipeIngredients.includes(ing)) {
			newRecipeIngredients = newRecipeIngredients.filter(i => i !== ing);
		} else {
			newRecipeIngredients = [...newRecipeIngredients, ing];
		}
	}

	function handleAddRecipeSubmit() {
		if (!newRecipeName.trim()) {
			alert('Please enter a recipe name');
			return;
		}
		if (newRecipeIngredients.length === 0) {
			alert('Please select at least one ingredient');
			return;
		}
		if (newRecipeCategory.length === 0) {
			alert('Please select at least one category');
			return;
		}
		const cleanSteps = newRecipeSteps.map(s => s.trim()).filter(Boolean);
		if (cleanSteps.length === 0) {
			alert('Please add at least one instruction step');
			return;
		}

		const newRecipe: Recipe = {
			id: 'custom-' + Date.now(),
			name: newRecipeName.trim(),
			description: newRecipeDesc.trim() || 'A homemade custom coffee recipe.',
			ingredients: newRecipeIngredients,
			instructions: cleanSteps,
			category: ['Custom', ...newRecipeCategory],
			method: newRecipeMethod.trim() || 'Espresso Machine',
			custom: true
		};

		const storedCustom = localStorage.getItem('groundcontrol_custom_recipes');
		let customList = [];
		if (storedCustom) {
			try {
				customList = JSON.parse(storedCustom);
			} catch (e) {
				customList = [];
			}
		}

		customList.push(newRecipe);
		localStorage.setItem('groundcontrol_custom_recipes', JSON.stringify(customList));
		
		// Reset form
		newRecipeName = '';
		newRecipeDesc = '';
		newRecipeCategory = ['Hot'];
		newRecipeMethod = 'Espresso Machine';
		newRecipeIngredients = [];
		newRecipeSteps = [''];
		showAddModal = false;

		loadRecipes();
		triggerToast('Custom recipe added! ☕️');
	}

	function deleteCustomRecipe(id: string, name: string, event?: Event) {
		if (event) event.stopPropagation(); // Avoid opening details modal
		if (confirm(`Are you sure you want to delete "${name}"?`)) {
			const storedCustom = localStorage.getItem('groundcontrol_custom_recipes');
			if (storedCustom) {
				try {
					let customList = JSON.parse(storedCustom);
					customList = customList.filter((r: any) => r.id !== id);
					localStorage.setItem('groundcontrol_custom_recipes', JSON.stringify(customList));
					loadRecipes();
					
					// Close details if deleted from details modal
					if (selectedRecipeForDetail?.id === id) {
						selectedRecipeForDetail = null;
					}
					
					triggerToast('Recipe deleted.');
				} catch (e) {
					console.error(e);
				}
			}
		}
	}

	function exportRecipeCode(recipe: Recipe) {
		try {
			const exportData = {
				name: recipe.name,
				description: recipe.description,
				ingredients: recipe.ingredients,
				instructions: recipe.instructions,
				category: recipe.category,
				method: recipe.method
			};
			const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(exportData))));
			navigator.clipboard.writeText(b64);
			triggerToast('Recipe code copied to clipboard! 📋');
		} catch (e) {
			console.error(e);
			alert('Failed to generate sharing code.');
		}
	}

	function importRecipe() {
		const code = importCodeInput.trim();
		if (!code) {
			alert('Please enter a recipe share code.');
			return;
		}
		try {
			const jsonStr = decodeURIComponent(escape(atob(code)));
			const data = JSON.parse(jsonStr);
			if (!data.name || !data.ingredients || !data.instructions) {
				throw new Error('Invalid format');
			}

			let catArr: string[] = ['Specialty'];
			if (data.category) {
				if (Array.isArray(data.category)) {
					catArr = data.category;
				} else {
					catArr = [data.category];
				}
			}
			
			const importedRecipe: Recipe = {
				id: 'custom-' + Date.now(),
				name: data.name,
				description: data.description || 'Imported custom recipe.',
				ingredients: data.ingredients,
				instructions: data.instructions,
				category: catArr,
				method: data.method || 'Pour Over',
				custom: true
			};

			const storedCustom = localStorage.getItem('groundcontrol_custom_recipes');
			let customList = [];
			if (storedCustom) {
				try {
					customList = JSON.parse(storedCustom);
				} catch (e) {
					customList = [];
				}
			}
			customList.push(importedRecipe);
			localStorage.setItem('groundcontrol_custom_recipes', JSON.stringify(customList));
			
			loadRecipes();
			
			// Auto-add custom ingredients
			data.ingredients.forEach((ing: string) => {
				if (!DEFAULT_INGREDIENTS.includes(ing) && !customIngredients.some(c => c.name.toLowerCase() === ing.toLowerCase())) {
					customIngredients = [...customIngredients, { name: ing, emoji: '🥣' }];
				}
			});
			saveCustomIngredients();

			importCodeInput = '';
			showImportModal = false;
			triggerToast(`Imported ${data.name} successfully! 🎉`);
		} catch (e) {
			alert('Failed to import recipe. Please verify the code is valid.');
		}
	}

	// Filter & computed values using Svelte 5 $derived
	const filteredRecipes = $derived(recipes.filter(recipe => {
		const matchesSearch = recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			recipe.ingredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()));
		
		const matchesCategory = activeCategoryFilter === 'All' 
			? true 
			: activeCategoryFilter === 'Favorites'
				? favoriteRecipeIds.includes(recipe.id)
				: recipe.category.includes(activeCategoryFilter);
				
		const matchesMethod = activeMethodFilter === 'All'
			? true
			: recipe.method.toLowerCase().includes(activeMethodFilter.toLowerCase());
			
		return matchesSearch && matchesCategory && matchesMethod;
	}));

	const sortedRecipes = $derived([...filteredRecipes].sort((a, b) => {
		const aFav = favoriteRecipeIds.includes(a.id) ? 1 : 0;
		const bFav = favoriteRecipeIds.includes(b.id) ? 1 : 0;
		return bFav - aFav;
	}));

	const perfectMatches = $derived(sortedRecipes.filter(isPerfectMatch));
	const partialMatches = $derived(sortedRecipes.filter(isPartialMatch));
	const otherRecipes = $derived(sortedRecipes.filter(r => !isPerfectMatch(r) && !isPartialMatch(r)));

	const selectedCount = $derived(selectedIngredients.length);
	const perfectCount = $derived(perfectMatches.length);

	const coffeeStreak = $derived.by(() => {
		if (brewLog.length === 0) return 0;
		const uniqueDates = Array.from(new Set(brewLog.map(log => {
			try {
				const datePart = log.date.split(',')[0];
				const d = new Date(datePart);
				return d.toDateString();
			} catch (e) {
				return '';
			}
		}).filter(Boolean)));
		
		const dates = uniqueDates.map(d => new Date(d)).sort((a, b) => b.getTime() - a.getTime());
		
		let streak = 0;
		let current = new Date();
		current.setHours(0,0,0,0);
		
		const latest = dates[0];
		if (!latest) return 0;
		
		const diffTime = Math.abs(current.getTime() - latest.getTime());
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
		
		if (diffDays > 1) {
			return 0;
		}
		
		let checkDate = new Date(latest);
		for (let i = 0; i < dates.length; i++) {
			const d = dates[i];
			const diff = Math.abs(checkDate.getTime() - d.getTime());
			const diffD = Math.ceil(diff / (1000 * 60 * 60 * 24));
			if (diffD === 0) {
				streak++;
				checkDate.setDate(checkDate.getDate() - 1);
			} else if (diffD === 1) {
				streak++;
				checkDate = new Date(d);
				checkDate.setDate(checkDate.getDate() - 1);
			} else {
				break;
			}
		}
		return streak;
	});

	const mostBrewedCoffee = $derived.by(() => {
		if (brewLog.length === 0) return 'None';
		const counts: Record<string, number> = {};
		brewLog.forEach(log => {
			counts[log.recipeName] = (counts[log.recipeName] || 0) + 1;
		});
		let maxName = '';
		let maxVal = 0;
		for (const name in counts) {
			if (counts[name] > maxVal) {
				maxVal = counts[name];
				maxName = name;
			}
		}
		return `${maxName} (${maxVal}x)`;
	});

	const last7DaysBrews = $derived.by(() => {
		const days = [];
		const counts = Array(7).fill(0);
		const today = new Date();
		today.setHours(0,0,0,0);
		
		for (let i = 6; i >= 0; i--) {
			const d = new Date();
			d.setDate(today.getDate() - i);
			d.setHours(0,0,0,0);
			days.push({
				label: d.toLocaleDateString(undefined, { weekday: 'short' }),
				dateStr: d.toDateString(),
				count: 0
			});
		}
		
		brewLog.forEach(log => {
			try {
				const datePart = log.date.split(',')[0];
				const logD = new Date(datePart);
				logD.setHours(0,0,0,0);
				const match = days.find(day => day.dateStr === logD.toDateString());
				if (match) {
					match.count++;
				}
			} catch (e) {}
		});
		
		return days;
	});

	const DEFAULT_INGREDIENT_EMOJIS: Record<string, string> = {
		'Coffee Beans': '🫘',
		'Instant Coffee': '☕',
		'Hot Water': '🫖',
		'Cold Water': '💧',
		'Milk': '🥛',
		'Oat Milk': '🌾',
		'Ice Cubes': '🧊',
		'Sugar': '🍬',
		'Vanilla Syrup': '🧪',
		'Caramel Sauce': '🍯',
		'Chocolate Syrup': '🍫',
		'Vanilla Ice Cream': '🍨',
		'Whipped Cream': '🧁',
		'Cocoa Powder': '🟫',
		'Cinnamon': '🍂',
		'Whiskey': '🥃'
	};

	function getIngredientEmoji(name: string): string {
		const defaultEmoji = DEFAULT_INGREDIENT_EMOJIS[name];
		if (defaultEmoji) return defaultEmoji;
		const custom = customIngredients.find(c => c.name.toLowerCase() === name.toLowerCase());
		return custom ? custom.emoji : '🥣';
	}

	const allCabinetIngredients = $derived([
		...DEFAULT_INGREDIENTS.map(name => ({ name, emoji: DEFAULT_INGREDIENT_EMOJIS[name] || '🥣' })),
		...customIngredients
	]);

	function getIngredientColorStyle(ing: string): string {
		const colors: Record<string, string> = {
			'Coffee Beans': '#5c3d2e',
			'Instant Coffee': '#6f4e37',
			'Hot Water': '#bae6fd',
			'Cold Water': '#e0f2fe',
			'Milk': '#fafaf9',
			'Oat Milk': '#faf7f2',
			'Ice Cubes': '#bae6fd',
			'Sugar': '#fef08a',
			'Vanilla Syrup': '#fef3c7',
			'Caramel Sauce': '#d97706',
			'Chocolate Syrup': '#27130a',
			'Vanilla Ice Cream': '#fef9c3',
			'Whipped Cream': '#ffffff',
			'Cocoa Powder': '#3e2723',
			'Cinnamon': '#a1887f',
			'Whiskey': '#b45309'
		};
		if (colors[ing]) {
			return `background-color: ${colors[ing]};`;
		}
		
		// Custom ingredients hash to generate a stable, cute pastel HSL color
		let hash = 0;
		for (let i = 0; i < ing.length; i++) {
			hash = ing.charCodeAt(i) + ((hash << 5) - hash);
		}
		const hue = Math.abs(hash) % 360;
		return `background-color: hsl(${hue}, 65%, 85%); color: hsl(${hue}, 80%, 25%);`;
	}
</script>

<div class="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
	<!-- Cute Header Section -->
	<header class="text-center mb-8 relative">
		<!-- Coffee Cup Illustration with dynamic steam -->
		<div class="flex justify-center mb-3">
			<div class="relative w-20 h-20 bg-amber-100/40 rounded-full flex items-center justify-center border border-dashed border-amber-200">
				<!-- Keep the three yellow bouncing lines above the cup -->
				{#if selectedCount > 0}
					<div class="absolute -top-3 flex space-x-1 justify-center">
						<span class="w-1 h-5 bg-amber-400/50 rounded-full animate-bounce duration-1000 delay-75"></span>
						<span class="w-1.5 h-6 bg-amber-400/60 rounded-full animate-bounce duration-1500 delay-200"></span>
						<span class="w-1 h-5 bg-amber-400/50 rounded-full animate-bounce duration-1000 delay-500"></span>
					</div>
				{/if}
				<!-- Removed the three lines inside the SVG -->
				<svg class="w-10 h-10 text-amber-700 transition-transform duration-300 transform hover:rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M17 8h1a4 4 0 1 1 0 8h-1" stroke-linecap="round" stroke-linejoin="round"/>
					<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" stroke-linecap="round" stroke-linejoin="round"/>
				</svg>
			</div>
		</div>
		<h1 class="text-3xl sm:text-4xl font-extrabold text-stone-800 tracking-tight">Ground Control</h1>
		<p class="mt-1 text-sm text-stone-500 max-w-sm mx-auto">Select cabinet ingredients and match recipes instantly.</p>
	</header>

	<!-- Main navigation tabs: Kitchen vs Recipe Book vs Stats -->
	<div class="flex justify-center mb-6">
		<div class="bg-amber-100/60 p-1.5 rounded-2xl flex gap-1 shadow-xs max-w-lg w-full border border-amber-200/55">
			<button 
				onclick={() => activeTab = 'cabinet'}
				class="flex-grow py-3 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 sm:gap-2
				{activeTab === 'cabinet' 
					? 'bg-amber-800 text-amber-50 shadow-sm' 
					: 'text-stone-600 hover:text-stone-800'}"
			>
				<span>🧺</span> Cabinet
				{#if selectedCount > 0}
					<span class="text-3xs sm:text-2xs bg-amber-700 text-amber-100 px-1.5 py-0.5 rounded-full font-bold">
						{selectedCount}
					</span>
				{/if}
			</button>
			<button 
				onclick={() => activeTab = 'recipes'}
				class="flex-grow py-3 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 sm:gap-2
				{activeTab === 'recipes' 
					? 'bg-amber-800 text-amber-50 shadow-sm' 
					: 'text-stone-600 hover:text-stone-800'}"
			>
				<span>📖</span> Recipes
				{#if perfectCount > 0}
					<span class="text-3xs sm:text-2xs bg-emerald-700 text-emerald-100 px-1.5 py-0.5 rounded-full font-bold">
						{perfectCount}
					</span>
				{/if}
			</button>
			<button 
				onclick={() => activeTab = 'stats'}
				class="flex-grow py-3 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 sm:gap-2
				{activeTab === 'stats' 
					? 'bg-amber-800 text-amber-50 shadow-sm' 
					: 'text-stone-600 hover:text-stone-800'}"
			>
				<span>📊</span> Stats
				{#if brewLog.length > 0}
					<span class="text-3xs sm:text-2xs bg-stone-700 text-stone-100 px-1.5 py-0.5 rounded-full font-bold">
						{brewLog.length}
					</span>
				{/if}
			</button>
		</div>
	</div>

	<!-- TAB 1: KITCHEN CABINET -->
	{#if activeTab === 'cabinet'}
		<div class="bg-white/90 backdrop-blur-md border border-amber-100/60 rounded-3xl p-6 sm:p-8 shadow-xs max-w-3xl mx-auto transition-opacity duration-300">
			<div class="flex items-center justify-between mb-4 pb-3 border-b border-amber-50">
				<div>
					<h2 class="text-xl font-bold text-stone-800">What ingredients do you have?</h2>
					<p class="text-xs text-stone-400">Select what is in your kitchen cabinet right now.</p>
				</div>
				<div class="flex gap-2">
					<button 
						onclick={selectDefaultIngredients}
						class="text-xs py-1.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-xl transition-all"
					>
						Standard Kit
					</button>
					<button 
						onclick={clearAllIngredients}
						class="text-xs py-1.5 px-3 bg-stone-50 hover:bg-stone-100 text-stone-500 font-semibold rounded-xl transition-all"
					>
						Clear All
					</button>
				</div>
			</div>

			<!-- Spacious Ingredient Selector Grid -->
			<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 my-6">
				{#each allCabinetIngredients as item}
					<button
						onclick={() => toggleIngredient(item.name)}
						class="p-4 rounded-2xl border text-sm font-semibold transition-all duration-200 flex flex-col items-center justify-center gap-2 text-center group
						{selectedIngredients.includes(item.name) 
							? 'bg-amber-800 border-amber-800 text-amber-50 shadow-sm scale-102' 
							: 'bg-stone-50/50 border-stone-200/80 text-stone-600 hover:bg-white hover:border-amber-200 hover:shadow-xs'}"
					>
						<span class="text-2xl transition-transform duration-300 group-hover:scale-110">
							{item.emoji}
						</span>
						<span>{item.name}</span>
					</button>
				{/each}
			</div>

			<!-- Quick match finder helper -->
			<div class="mt-8 pt-4 border-t border-amber-50 flex flex-col sm:flex-row items-center justify-between gap-4">
				<p class="text-xs text-stone-500">
					{#if selectedCount === 0}
						Select ingredients above to see matching coffee recipes!
					{:else}
						You have selected <strong>{selectedCount}</strong> ingredients. Let's see what you can brew!
					{/if}
				</p>
				<button 
					onclick={() => activeTab = 'recipes'}
					class="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-colors shadow-sm"
				>
					See Recipes ({perfectCount} Matches)
				</button>
			</div>
		</div>

	<!-- TAB 2: RECIPE BOOK -->
	{:else if activeTab === 'recipes'}
		<div class="space-y-6 transition-opacity duration-300">
			<!-- Header inside Recipe book to search & add custom recipes -->
			<div class="bg-white/90 backdrop-blur-md border border-amber-100/50 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
				<!-- Search -->
				<div class="relative w-full sm:w-72">
					<input 
						type="text" 
						placeholder="Search recipes..." 
						bind:value={searchQuery}
						class="w-full bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 rounded-xl px-4 py-2.5 text-xs transition-all pl-9 font-medium"
					/>
					<span class="absolute left-3 top-3 text-stone-400">
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
						</svg>
					</span>
				</div>

				<!-- Categories Tabs -->
				<div class="flex flex-wrap gap-1 bg-stone-100 p-1 rounded-xl w-full sm:w-auto">
					{#each ['All', 'Hot', 'Cold', 'Specialty', 'Custom', 'Favorites'] as cat}
						<button 
							onclick={() => activeCategoryFilter = cat as any}
							class="flex-1 sm:flex-initial text-2xs font-bold px-2.5 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1
							{activeCategoryFilter === cat 
								? 'bg-white text-amber-900 shadow-xs' 
								: 'text-stone-500 hover:text-stone-800'}"
						>
							{#if cat === 'Favorites'}❤️{/if} {cat}
						</button>
					{/each}
				</div>

				<!-- Preparation Method Filter -->
				<div class="w-full sm:w-auto">
					<select 
						bind:value={activeMethodFilter}
						class="w-full sm:w-auto bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 rounded-xl px-3 py-2 text-xs font-bold"
					>
						<option value="All">All Prep Methods</option>
						<option value="Espresso Machine">Espresso Machine</option>
						<option value="French Press">French Press</option>
						<option value="Moka Pot">Moka Pot</option>
						<option value="Cold Brew Jar">Cold Brew Jar</option>
						<option value="Hand Mixer / Whisk">Whisk / Mixer</option>
						<option value="Pour Over">Pour Over / Drip</option>
					</select>
				</div>

				<div class="flex gap-2 w-full sm:w-auto">
					<button 
						onclick={() => showImportModal = true}
						class="flex-1 sm:flex-initial px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
					>
						📥 Import
					</button>
					<button 
						onclick={() => showAddModal = true}
						class="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
					>
						➕ Add New
					</button>
				</div>
			</div>

			<!-- Dynamic Categorized Recipe Matching Lists -->
			<div class="space-y-8">
				<!-- Group 1: Perfect Matches -->
				<div>
					<h3 class="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-1.5 tracking-wider uppercase">
						<span>✨</span> Perfect Brews
						<span class="text-3xs bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full uppercase">
							{perfectMatches.length} available
						</span>
					</h3>
					{#if perfectMatches.length > 0}
						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{#each perfectMatches as recipe}
								<!-- svelte-ignore a11y_click_events_have_key_events -->
								<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
								<div 
									onclick={() => selectedRecipeForDetail = recipe}
									onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectedRecipeForDetail = recipe; }}
									role="button"
									tabindex="0"
									class="bg-white hover:shadow-md transition-all duration-300 rounded-2xl p-5 border border-emerald-100 flex flex-col justify-between text-left group w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/20"
								>
									<div class="flex gap-4 items-start w-full">
										<!-- Layered Coffee Cup Visualization -->
										<div class="relative w-11 h-14 border-2 border-stone-400/80 rounded-b-xl flex flex-col-reverse overflow-hidden bg-stone-50/20 shadow-2xs group-hover:border-amber-700 transition-colors flex-shrink-0 mt-1">
											<div class="absolute right-[-5px] top-[14px] w-2.5 h-4.5 border-2 border-l-0 border-stone-400/80 rounded-r-full group-hover:border-amber-700 transition-colors"></div>
											{#each recipe.ingredients as ing}
												<div class="w-full transition-all duration-300 flex-1" style="{getIngredientColorStyle(ing)}" title={ing}></div>
											{/each}
										</div>

										<div class="flex-grow">
											<div class="flex flex-wrap gap-1 mb-1.5">
												{#each recipe.category as cat}
													<span class="text-3xs font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-md">
														{cat}
													</span>
												{/each}
											</div>
											<div class="flex justify-between items-start gap-2 mb-1">
												<h4 class="text-sm font-bold text-stone-800 group-hover:text-amber-800 transition-colors">
													{recipe.name}
												</h4>
												<button 
													type="button" 
													onclick={(e) => { e.stopPropagation(); toggleFavorite(recipe.id); }}
													class="text-xs text-stone-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
												>
													{favoriteRecipeIds.includes(recipe.id) ? '❤️' : '🤍'}
												</button>
											</div>
											<span class="text-3xs font-medium text-stone-400 block mb-1">🛠️ {recipe.method}</span>
											<p class="text-xs text-stone-500 mt-0.5 line-clamp-2">
												{recipe.description}
											</p>
										</div>
									</div>

									<div class="mt-4 pt-3 border-t border-stone-50 flex items-center justify-between w-full">
										<span class="text-3xs font-bold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded uppercase">Ready to brew!</span>
										<span class="text-3xs text-stone-400 group-hover:text-amber-700 font-bold flex items-center gap-1">
											View Steps ➔
										</span>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<div class="bg-white/50 border border-dashed border-stone-200 rounded-2xl p-5 text-center text-stone-400 text-xs">
							No recipes fully match your cabinet inventory. Go to the <strong>Cabinet</strong> tab to select items!
						</div>
					{/if}
				</div>

				<!-- Group 2: Almost Ready (Missing 1-2 ingredients) -->
				<div>
					<h3 class="text-sm font-bold text-amber-800 mb-3 flex items-center gap-1.5 tracking-wider uppercase">
						<span>⏳</span> Almost Ready (Needs 1-2 items)
						<span class="text-3xs bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full uppercase">
							{partialMatches.length} near match
						</span>
					</h3>
					{#if partialMatches.length > 0}
						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{#each partialMatches as recipe}
								{@const missing = getMissingIngredients(recipe)}
								<!-- svelte-ignore a11y_click_events_have_key_events -->
								<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
								<div 
									onclick={() => selectedRecipeForDetail = recipe}
									onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectedRecipeForDetail = recipe; }}
									role="button"
									tabindex="0"
									class="bg-white hover:shadow-md transition-all duration-300 rounded-2xl p-5 border border-amber-100/70 flex flex-col justify-between text-left group w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/20"
								>
									<div class="flex gap-4 items-start w-full">
										<!-- Layered Coffee Cup Visualization -->
										<div class="relative w-11 h-14 border-2 border-stone-400/80 rounded-b-xl flex flex-col-reverse overflow-hidden bg-stone-50/20 shadow-2xs group-hover:border-amber-700 transition-colors flex-shrink-0 mt-1">
											<div class="absolute right-[-5px] top-[14px] w-2.5 h-4.5 border-2 border-l-0 border-stone-400/80 rounded-r-full group-hover:border-amber-700 transition-colors"></div>
											{#each recipe.ingredients as ing}
												<div class="w-full transition-all duration-300 flex-1" style="{getIngredientColorStyle(ing)}" title={ing}></div>
											{/each}
										</div>

										<div class="flex-grow">
											<div class="flex flex-wrap gap-1 mb-1.5">
												{#each recipe.category as cat}
													<span class="text-3xs font-bold px-1.5 py-0.5 bg-amber-50 text-amber-900 rounded-md">
														{cat}
													</span>
												{/each}
											</div>
											<div class="flex justify-between items-start gap-2 mb-1">
												<h4 class="text-sm font-bold text-stone-800 group-hover:text-amber-800 transition-colors">
													{recipe.name}
												</h4>
												<button 
													type="button" 
													onclick={(e) => { e.stopPropagation(); toggleFavorite(recipe.id); }}
													class="text-xs text-stone-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
												>
													{favoriteRecipeIds.includes(recipe.id) ? '❤️' : '🤍'}
												</button>
											</div>
											<span class="text-3xs font-medium text-stone-400 block mb-1">🛠️ {recipe.method}</span>
											<p class="text-xs text-stone-500 mt-0.5 line-clamp-2">
												{recipe.description}
											</p>
										</div>
									</div>

									<div class="mt-4 pt-3 border-t border-stone-50 flex flex-col gap-1 w-full">
										<div class="flex items-center justify-between text-3xs font-bold text-rose-500">
											<span>Missing: {missing.join(', ')}</span>
											<span class="text-stone-400 group-hover:text-amber-700 font-bold">View Steps ➔</span>
										</div>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<div class="bg-white/50 border border-dashed border-stone-200 rounded-2xl p-5 text-center text-stone-400 text-xs">
							No recipes are "almost ready" with your current cabinet selection.
						</div>
					{/if}
				</div>

				<!-- Group 3: Explore Recipes (Fewer matches) -->
				<div>
					<h3 class="text-sm font-bold text-stone-500 mb-3 flex items-center gap-1.5 tracking-wider uppercase">
						<span>📖</span> Explore Other Recipes
						<span class="text-3xs bg-stone-100 text-stone-600 font-extrabold px-2 py-0.5 rounded-full uppercase">
							{otherRecipes.length} remaining
						</span>
					</h3>
					{#if otherRecipes.length > 0}
						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-85 hover:opacity-100 transition-opacity duration-300">
							{#each otherRecipes as recipe}
								{@const matchingCount = getMatchingCount(recipe)}
								<!-- svelte-ignore a11y_click_events_have_key_events -->
								<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
								<div 
									onclick={() => selectedRecipeForDetail = recipe}
									onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectedRecipeForDetail = recipe; }}
									role="button"
									tabindex="0"
									class="bg-white hover:shadow-md transition-all duration-300 rounded-2xl p-5 border border-stone-200/80 flex flex-col justify-between text-left group w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/20"
								>
									<div class="flex gap-4 items-start w-full">
										<!-- Layered Coffee Cup Visualization -->
										<div class="relative w-11 h-14 border-2 border-stone-400/80 rounded-b-xl flex flex-col-reverse overflow-hidden bg-stone-50/20 shadow-2xs group-hover:border-amber-700 transition-colors flex-shrink-0 mt-1">
											<div class="absolute right-[-5px] top-[14px] w-2.5 h-4.5 border-2 border-l-0 border-stone-400/80 rounded-r-full group-hover:border-amber-700 transition-colors"></div>
											{#each recipe.ingredients as ing}
												<div class="w-full transition-all duration-300 flex-1" style="{getIngredientColorStyle(ing)}" title={ing}></div>
											{/each}
										</div>

										<div class="flex-grow">
											<div class="flex flex-wrap gap-1 mb-1.5">
												{#each recipe.category as cat}
													<span class="text-3xs font-bold px-1.5 py-0.5 bg-stone-100 text-stone-700 rounded-md">
														{cat}
													</span>
												{/each}
											</div>
											<div class="flex justify-between items-start gap-2 mb-1">
												<h4 class="text-sm font-bold text-stone-800 group-hover:text-amber-800 transition-colors">
													{recipe.name}
												</h4>
												<button 
													type="button" 
													onclick={(e) => { e.stopPropagation(); toggleFavorite(recipe.id); }}
													class="text-xs text-stone-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
												>
													{favoriteRecipeIds.includes(recipe.id) ? '❤️' : '🤍'}
												</button>
											</div>
											<span class="text-3xs font-medium text-stone-400 block mb-1">🛠️ {recipe.method}</span>
											<p class="text-xs text-stone-500 mt-0.5 line-clamp-2 font-medium">
												{recipe.description}
											</p>
										</div>
									</div>

									<div class="mt-4 pt-3 border-t border-stone-50 flex items-center justify-between w-full">
										<span class="text-3xs text-stone-400 font-bold">
											Cabinet Matches: {matchingCount} / {recipe.ingredients.length}
										</span>
										<span class="text-3xs text-stone-400 group-hover:text-amber-700 font-bold flex items-center gap-1">
											View Steps ➔
										</span>
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<div class="text-center py-4 text-stone-400 text-xs">
							No other recipes match search criteria.
						</div>
					{/if}
				</div>

			</div>
		</div>
	<!-- TAB 3: LOGS & STATS -->
	{:else if activeTab === 'stats'}
		<div class="bg-white/90 backdrop-blur-md border border-amber-100/60 rounded-3xl p-6 sm:p-8 shadow-xs max-w-3xl mx-auto transition-opacity duration-300">
			<div class="flex items-center justify-between mb-6 pb-3 border-b border-amber-50">
				<div>
					<h2 class="text-xl font-bold text-stone-800">Your Coffee Log & Stats</h2>
					<p class="text-xs text-stone-400 font-medium">Track your brewing history and coffee stats.</p>
				</div>
				{#if brewLog.length > 0}
					<button 
						onclick={clearLog}
						class="text-xs py-1.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition-all cursor-pointer"
					>
						Clear History
					</button>
				{/if}
			</div>

			<!-- Stats Cards Grid -->
			<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
				<div class="bg-stone-50 border border-stone-100 rounded-2xl p-4 text-center">
					<span class="text-2xl">☕️</span>
					<div class="text-2xl font-black text-amber-900 mt-1">{brewLog.length}</div>
					<div class="text-3xs text-stone-400 font-bold uppercase tracking-wider mt-0.5">Total Brews</div>
				</div>
				<div class="bg-stone-50 border border-stone-100 rounded-2xl p-4 text-center">
					<span class="text-2xl">🔥</span>
					<div class="text-2xl font-black text-amber-900 mt-1">{coffeeStreak} days</div>
					<div class="text-3xs text-stone-400 font-bold uppercase tracking-wider mt-0.5">Daily Streak</div>
				</div>
				<div class="bg-stone-50 border border-stone-100 rounded-2xl p-4 text-center font-medium">
					<span class="text-2xl">🥇</span>
					<div class="text-xs sm:text-sm font-extrabold text-amber-900 mt-2 truncate px-1" title={mostBrewedCoffee}>{mostBrewedCoffee}</div>
					<div class="text-3xs text-stone-400 font-bold uppercase tracking-wider mt-1.5">Most Crafted</div>
				</div>
			</div>

			<!-- Weekly Chart Section -->
			<div class="mb-8">
				<h3 class="text-xs font-extrabold text-stone-700 uppercase tracking-wider mb-4">Last 7 Days Consumption</h3>
				<div class="flex items-end justify-between h-28 bg-stone-50/50 rounded-2xl p-4 border border-stone-100">
					{#each last7DaysBrews as day}
						{@const maxVal = Math.max(...last7DaysBrews.map(d => d.count))}
						{@const heightPercent = maxVal > 0 ? (day.count / maxVal) * 80 : 0}
						<div class="flex flex-col items-center flex-1">
							<span class="text-3xs font-extrabold text-amber-950 mb-1">{day.count > 0 ? day.count : ''}</span>
							<div class="w-4 bg-amber-700/20 hover:bg-amber-700 rounded-t-sm transition-all duration-300 cursor-pointer" style="height: {Math.max(4, heightPercent)}px"></div>
							<span class="text-4xs font-bold text-stone-400 mt-1.5 uppercase">{day.label}</span>
						</div>
					{/each}
				</div>
			</div>

			<!-- Log List Section -->
			<div>
				<h3 class="text-xs font-extrabold text-stone-700 uppercase tracking-wider mb-3">Brewing History Log</h3>
				{#if brewLog.length > 0}
					<div class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
						{#each brewLog as record}
							<div class="flex items-center justify-between bg-stone-50/60 p-3 rounded-xl border border-stone-100">
								<div class="flex items-center gap-3">
									<span class="text-lg bg-amber-100/50 p-1.5 rounded-lg">☕</span>
									<div>
										<h4 class="text-xs font-bold text-stone-800">{record.recipeName}</h4>
										<span class="text-4xs text-stone-400 font-semibold">{record.date}</span>
									</div>
								</div>
								<span class="text-3xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Success</span>
							</div>
						{/each}
					</div>
				{:else}
					<div class="bg-stone-50 border border-dashed border-stone-200 rounded-2xl p-6 text-center text-stone-400 text-xs font-medium">
						No coffee cups brewed yet! Go to the <strong>Recipes</strong> tab, pick a drink, and start brewing to fill your logs!
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>

<!-- Modal: Import Share Code -->
{#if showImportModal}
	<div class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
		<div class="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-amber-100 p-6 sm:p-8 relative">
			<!-- Close button -->
			<button 
				onclick={() => showImportModal = false}
				class="absolute right-4 top-4 text-stone-400 hover:text-stone-700 transition-colors p-1"
			>
				<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			<h3 class="text-xl font-extrabold text-stone-800 mb-1 flex items-center gap-1.5">
				<span>📥</span> Import Coffee Recipe
			</h3>
			<p class="text-xs text-stone-400 mb-5">Paste a Ground Control recipe share code below to add it to your collection.</p>

			<div class="space-y-4">
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider">Paste Share Code</label>
					<textarea 
						placeholder="Paste the Base64 recipe code here..." 
						bind:value={importCodeInput}
						rows="5"
						class="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-mono tracking-tight"
					></textarea>
				</div>
			</div>

			<!-- Actions -->
			<div class="mt-6 flex gap-3 border-t border-stone-100 pt-4">
				<button 
					type="button" 
					onclick={() => showImportModal = false}
					class="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
				>
					Cancel
				</button>
				<button 
					type="button" 
					onclick={importRecipe}
					class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
				>
					Import Recipe
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Modal: Recipe Details Viewer -->
{#if selectedRecipeForDetail}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
		<div class="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] shadow-2xl border border-amber-100 flex flex-col overflow-hidden relative">
			<!-- Close button -->
			<button 
				onclick={exitBrewing}
				class="absolute right-4 top-4 text-stone-400 hover:text-stone-700 transition-colors p-1 z-10"
			>
				<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>

			{#if !isBrewingMode}
				<!-- Fixed Header -->
				<div class="p-6 sm:p-8 pb-3 border-b border-stone-100 flex-shrink-0 flex gap-4 items-start pr-12">
					<!-- Layered Coffee Cup Visualization -->
					<div class="relative w-12 h-16 border-2 border-stone-400/80 rounded-b-xl flex flex-col-reverse overflow-hidden bg-stone-50/20 shadow-sm flex-shrink-0 mt-1">
						<div class="absolute right-[-6px] top-[16px] w-3 h-5 border-2 border-l-0 border-stone-400/80 rounded-r-full"></div>
						{#each selectedRecipeForDetail.ingredients as ing}
							<div class="w-full transition-all duration-300 flex-1" style="{getIngredientColorStyle(ing)}" title={ing}></div>
						{/each}
					</div>

					<div class="flex-grow">
						<div class="flex flex-wrap gap-1 mb-1.5">
							{#each selectedRecipeForDetail.category as cat}
								<span class="text-3xs font-bold px-2 py-0.5 bg-amber-50 text-amber-800 rounded-md">
									{cat}
								</span>
							{/each}
						</div>
						<div class="flex items-center gap-2">
							<h3 class="text-xl sm:text-2xl font-bold text-stone-800 leading-tight">
								{selectedRecipeForDetail.name}
							</h3>
							<button 
								type="button" 
								onclick={() => toggleFavorite(selectedRecipeForDetail!.id)}
								class="text-lg hover:scale-115 transition-transform p-1 cursor-pointer select-none"
								title="Toggle Favorite"
							>
								{favoriteRecipeIds.includes(selectedRecipeForDetail.id) ? '❤️' : '🤍'}
							</button>
						</div>
						<span class="text-xs text-stone-400 block mt-1">🛠️ Method: {selectedRecipeForDetail.method}</span>
					</div>
				</div>

				<!-- Scrollable Body content -->
				<div class="overflow-y-auto px-6 sm:px-8 py-4 flex-grow space-y-5 pr-5">
					<!-- Description -->
					<p class="text-xs text-stone-600 bg-amber-50/20 p-3 rounded-xl border border-amber-100/50 leading-relaxed italic">
						"{selectedRecipeForDetail.description}"
					</p>

					<!-- Ingredients Checklist -->
					<div>
						<h4 class="text-xs font-extrabold text-stone-800 uppercase tracking-wider mb-2">Ingredients Checklist</h4>
						<div class="flex flex-wrap gap-1.5">
							{#each selectedRecipeForDetail.ingredients as ing}
								{@const hasIt = selectedIngredients.includes(ing)}
								<span class="text-2xs px-2.5 py-1 rounded-xl border font-semibold flex items-center gap-1.5
									{hasIt 
										? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
										: 'bg-rose-50 border-rose-100 text-rose-700'}"
								>
									{#if hasIt}
										<svg class="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
											<path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
										</svg>
									{:else}
										<svg class="w-3.5 h-3.5 text-rose-400" fill="currentColor" viewBox="0 0 20 20">
											<path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
										</svg>
									{/if}
									<span>{getIngredientEmoji(ing)} {ing}</span>
								</span>
							{/each}
						</div>
					</div>

					<!-- Step-by-Step Instructions -->
					<div>
						<h4 class="text-xs font-extrabold text-stone-800 uppercase tracking-wider mb-2">Instructions</h4>
						<ol class="space-y-2.5 pr-2">
							{#each selectedRecipeForDetail.instructions as step, index}
								<li class="flex gap-3 text-xs leading-relaxed text-stone-600 bg-stone-50/50 p-2.5 rounded-xl border border-stone-200/50 mx-0.5">
									<span class="flex-shrink-0 w-5 h-5 bg-amber-800 text-amber-50 rounded-full flex items-center justify-center font-bold text-3xs">
										{index + 1}
									</span>
									<span>{step}</span>
								</li>
							{/each}
						</ol>
					</div>

					<!-- Tasting Notes -->
					<div class="mt-4 pt-3 border-t border-stone-100">
						<h4 class="text-xs font-extrabold text-stone-800 uppercase tracking-wider mb-2">Tasting Notes / Adjustments</h4>
						<textarea
							placeholder="Write down any adjustments, thoughts, or custom tasting notes for this brew..."
							value={recipeNotes[selectedRecipeForDetail.id] || ''}
							oninput={(e) => updateRecipeNote(selectedRecipeForDetail!.id, (e.target as HTMLTextAreaElement).value)}
							rows="2"
							class="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition-all placeholder:text-stone-300 font-medium"
						></textarea>
					</div>
				</div>

				<!-- Fixed Footer -->
				<div class="p-6 border-t border-stone-100 flex-shrink-0 flex gap-3">
					{#if selectedRecipeForDetail.custom}
						<button 
							type="button" 
							onclick={() => deleteCustomRecipe(selectedRecipeForDetail!.id, selectedRecipeForDetail!.name)}
							class="py-2.5 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
							title="Delete Recipe"
						>
							🗑️ Delete
						</button>
					{/if}
					<button 
						type="button" 
						onclick={() => exportRecipeCode(selectedRecipeForDetail!)}
						class="py-2.5 px-3.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
						title="Copy share code to clipboard"
					>
						📤 Share
					</button>
					<button 
						type="button" 
						onclick={startBrewing}
						class="flex-grow py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all text-center shadow-xs flex items-center justify-center gap-1.5 cursor-pointer font-sans"
					>
						🍳 Let's Start Brewing!
					</button>
					<button 
						type="button" 
						onclick={() => selectedRecipeForDetail = null}
						class="py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors text-center cursor-pointer"
					>
						Close
					</button>
				</div>

			{:else if !brewCompleted}
				<!-- Fixed Header for Step Wizard -->
				<div class="p-6 sm:p-8 pb-3 border-b border-stone-100 flex-shrink-0 text-center pr-12">
					<span class="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">Step {brewStepIndex + 1} of {selectedRecipeForDetail.instructions.length}</span>
					<h3 class="text-xl font-black text-stone-800">
						{selectedRecipeForDetail.name}
					</h3>
				</div>

				<!-- Scrollable content for Step Wizard -->
				<div class="overflow-y-auto px-6 sm:px-8 py-6 flex-grow flex flex-col justify-center">
					<!-- Progress Bar -->
					<div class="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/50 mb-6 flex-shrink-0">
						<div class="bg-amber-600 h-full transition-all duration-300" style="width: {((brewStepIndex + 1) / selectedRecipeForDetail.instructions.length) * 100}%"></div>
					</div>

					<!-- Cooking Mama Active Action Card -->
					<div class="bg-amber-50/40 border border-amber-200/60 rounded-3xl p-6 shadow-inner flex flex-col justify-center items-center min-h-60 relative overflow-hidden mb-6 flex-grow">
						<!-- Bouncing Emojis representing the active ingredients or action tools in the step -->
						<div class="flex justify-center gap-4 mb-6">
							{#each getEmojisInStep(selectedRecipeForDetail.instructions[brewStepIndex], selectedRecipeForDetail.ingredients) as emoji}
								<span class="text-5xl drop-shadow-md select-none animate-bounce duration-[1200ms]">{emoji}</span>
							{/each}
						</div>

						<!-- Step instruction -->
						<p class="text-sm font-semibold text-stone-700 max-w-sm leading-relaxed px-4 text-center">
							{selectedRecipeForDetail.instructions[brewStepIndex]}
						</p>

						<!-- Small method/tool reminder -->
						<span class="absolute bottom-3 text-3xs font-bold text-stone-400 uppercase tracking-wider">
							🛠️ Prep Method: {selectedRecipeForDetail.method}
						</span>
					</div>
				</div>

				<!-- Fixed Footer for Step Wizard -->
				<div class="p-6 border-t border-stone-100 flex-shrink-0 flex gap-3">
					<button 
						type="button" 
						onclick={prevBrewStep}
						disabled={brewStepIndex === 0}
						class="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-600 font-bold rounded-xl text-xs transition-colors cursor-pointer"
					>
						◀ Back
					</button>
					<button 
						type="button" 
						onclick={() => nextBrewStep(selectedRecipeForDetail!.instructions.length)}
						class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer font-sans"
					>
						{#if brewStepIndex === selectedRecipeForDetail.instructions.length - 1}
							Finish Brew! 🎉
						{:else}
							Next Step ➔
						{/if}
					</button>
				</div>

			{:else}
				<!-- Celebrating Brew Complete Screen -->
				<div class="p-6 sm:p-8 flex-grow flex flex-col justify-center items-center text-center">
					<h3 class="text-2xl font-black text-emerald-800">Brew Completed!</h3>

					<!-- Celebratory Large Layered Coffee Cup Visualization -->
					<div class="flex justify-center my-8">
						<div class="relative w-20 h-24 border-3 border-stone-500/90 rounded-b-2xl flex flex-col-reverse overflow-hidden bg-white shadow-md transition-transform duration-500 hover:scale-105">
							<div class="absolute right-[-8px] top-[22px] w-4 h-7 border-3 border-l-0 border-stone-500/90 rounded-r-full"></div>
							{#each selectedRecipeForDetail.ingredients as ing}
								<div class="w-full transition-all duration-300 flex-1" style="{getIngredientColorStyle(ing)}" title={ing}></div>
							{/each}
						</div>
					</div>

					<p class="text-xs text-stone-600 font-bold mb-4">
						Enjoy your fresh cup of <strong>{selectedRecipeForDetail.name}</strong>!
					</p>

					<!-- Footer Actions on completion -->
					<div class="w-full flex gap-3 border-t border-stone-100 pt-4 mt-4">
						<button 
							type="button" 
							onclick={resetBrewing}
							class="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
						>
							Brew Again
						</button>
						<button 
							type="button" 
							onclick={exitBrewing}
							class="flex-1 py-2.5 bg-amber-800 hover:bg-amber-950 text-amber-50 font-bold rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
						>
							Drink Coffee (Done) ☕️
						</button>
					</div>
				</div>
			{/if}
		</div>
	</div>
{/if}

<!-- Modal: Add Recipe -->
{#if showAddModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
		<div class="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] shadow-2xl border border-amber-100 flex flex-col overflow-hidden relative">
			<!-- Fixed Header -->
			<div class="p-6 sm:p-8 pb-3 border-b border-stone-100 flex-shrink-0 relative">
				<button 
					type="button" 
					onclick={() => showAddModal = false}
					class="absolute right-4 top-4 text-stone-400 hover:text-stone-700 transition-colors p-1"
				>
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
				<h3 class="text-xl font-extrabold text-stone-800 mb-1 flex items-center gap-1.5">
					<span>✍🏼</span> Add Custom Recipe
				</h3>
				<p class="text-xs text-stone-400">Create your own signature recipe and save it to your inventory shelf.</p>
			</div>

			<!-- Scrollable Content Body -->
			<div class="overflow-y-auto px-6 sm:px-8 py-4 flex-grow space-y-4 pr-5">
				<!-- Name -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider" for="recipe-name">Recipe Name *</label>
					<input 
						id="recipe-name"
						type="text" 
						placeholder="E.g., Sweet Honey Iced Latte" 
						bind:value={newRecipeName}
						class="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-medium"
					/>
				</div>

				<!-- Description -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider" for="recipe-desc">Short Description</label>
					<textarea 
						id="recipe-desc"
						placeholder="Describe your signature creation..." 
						bind:value={newRecipeDesc}
						rows="2"
						class="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-medium"
					></textarea>
				</div>

				<!-- Categories (Checkbox Group for Multi-selection) -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1.5 uppercase tracking-wider">Categories * (Select all that apply)</label>
					<div class="flex flex-wrap gap-4 items-center bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs">
						<label class="flex items-center gap-1.5 cursor-pointer font-bold text-stone-700 select-none">
							<input 
								type="checkbox" 
								checked={newRecipeCategory.includes('Hot')} 
								onchange={(e) => {
									const target = e.target as HTMLInputElement;
									if (target.checked) {
										newRecipeCategory = [...newRecipeCategory, 'Hot'];
									} else {
										newRecipeCategory = newRecipeCategory.filter(c => c !== 'Hot');
									}
								}}
								class="rounded border-stone-300 text-amber-600 focus:ring-amber-500" 
							/>
							Hot
						</label>
						<label class="flex items-center gap-1.5 cursor-pointer font-bold text-stone-700 select-none">
							<input 
								type="checkbox" 
								checked={newRecipeCategory.includes('Cold')} 
								onchange={(e) => {
									const target = e.target as HTMLInputElement;
									if (target.checked) {
										newRecipeCategory = [...newRecipeCategory, 'Cold'];
									} else {
										newRecipeCategory = newRecipeCategory.filter(c => c !== 'Cold');
									}
								}}
								class="rounded border-stone-300 text-amber-600 focus:ring-amber-500" 
							/>
							Cold
						</label>
						<label class="flex items-center gap-1.5 cursor-pointer font-bold text-stone-700 select-none">
							<input 
								type="checkbox" 
								checked={newRecipeCategory.includes('Specialty')} 
								onchange={(e) => {
									const target = e.target as HTMLInputElement;
									if (target.checked) {
										newRecipeCategory = [...newRecipeCategory, 'Specialty'];
									} else {
										newRecipeCategory = newRecipeCategory.filter(c => c !== 'Specialty');
									}
								}}
								class="rounded border-stone-300 text-amber-600 focus:ring-amber-500" 
							/>
							Specialty
						</label>
					</div>
				</div>

				<!-- Preparation Method -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider" for="recipe-method">Preparation Method</label>
					<input 
						id="recipe-method"
						type="text" 
						list="prep-methods"
						placeholder="E.g., Espresso Machine, French Press, Moka Pot..." 
						bind:value={newRecipeMethod}
						class="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-medium"
					/>
					<datalist id="prep-methods">
						<option value="Espresso Machine"></option>
						<option value="French Press"></option>
						<option value="Moka Pot"></option>
						<option value="Cold Brew Jar"></option>
						<option value="Hand Mixer / Whisk"></option>
						<option value="Pour Over"></option>
						<option value="Drip Filter"></option>
					</datalist>
				</div>

				<!-- Ingredients Selection -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider">Select Ingredients *</label>
					<div class="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-2 bg-stone-50 border border-stone-200 rounded-xl mb-2 pr-2">
						{#each allCabinetIngredients as item}
							<button 
								type="button"
								onclick={() => toggleNewRecipeIngredient(item.name)}
								class="text-3xs px-2 py-1 rounded-lg border font-bold transition-all cursor-pointer
								{newRecipeIngredients.includes(item.name) 
									? 'bg-amber-100 border-amber-300 text-amber-900 shadow-3xs' 
									: 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'}"
							>
								{item.emoji} {item.name}
							</button>
						{/each}
					</div>
					<!-- Custom Ingredient Input with Emoji Picker -->
					<div class="flex gap-2 items-center relative">
						<input 
							type="text" 
							placeholder="Add custom ingredient..." 
							bind:value={customIngredientInput}
							class="flex-grow bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium"
						/>
						<div class="flex flex-col items-center flex-shrink-0 relative">
							<span class="text-[8px] text-stone-400 font-bold mb-0.5 select-none">Emoji</span>
							<button 
								type="button"
								onclick={() => showEmojiPicker = !showEmojiPicker}
								class="w-10 h-8 bg-stone-50 border border-stone-200 hover:bg-stone-100 rounded-xl text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 flex items-center justify-center cursor-pointer"
							>
								{customIngredientEmoji}
							</button>

							<!-- Emoji Grid Popover -->
							{#if showEmojiPicker}
								<div class="absolute bottom-10 right-0 z-50 bg-white border border-stone-200 rounded-2xl shadow-xl p-3 w-48 max-h-36 overflow-y-auto">
									<div class="grid grid-cols-5 gap-1.5">
										{#each EMOJI_PICK_LIST as emo}
											<button 
												type="button"
												onclick={() => {
													customIngredientEmoji = emo;
													showEmojiPicker = false;
												}}
												class="text-base p-1 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer text-center"
											>
												{emo}
											</button>
										{/each}
									</div>
									<div class="mt-2 pt-1 border-t border-stone-100 text-center">
										<input 
											type="text"
											placeholder="Custom..."
											bind:value={customIngredientEmoji}
											maxlength="2"
											class="w-full text-center text-xs bg-stone-50 border border-stone-200 rounded-md py-0.5 focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium"
										/>
									</div>
								</div>
							{/if}
						</div>
						<button 
							type="button" 
							onclick={addCustomIngredient}
							class="bg-stone-800 hover:bg-stone-900 text-white text-xs px-4 py-1.5 rounded-xl font-bold transition-colors self-end h-8 cursor-pointer"
						>
							Add
						</button>
					</div>
				</div>

				<!-- Steps -->
				<div>
					<label class="block text-3xs font-bold text-stone-500 mb-1 uppercase tracking-wider">Instructions Steps *</label>
					<div class="space-y-2 max-h-36 overflow-y-auto pr-2 pl-0.5">
						{#each newRecipeSteps as step, index}
							<div class="flex items-center gap-2 mx-0.5">
								<span class="text-xs font-bold text-stone-400 w-4 select-none">{index + 1}.</span>
								<input 
									type="text" 
									placeholder="Step description..." 
									bind:value={newRecipeSteps[index]}
									class="flex-grow min-w-0 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 font-medium"
								/>
								<button 
									type="button" 
									onclick={() => removeStep(index)}
									class="text-stone-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
									disabled={newRecipeSteps.length === 1}
								>
									<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
									</svg>
								</button>
							</div>
						{/each}
					</div>
					<button 
						type="button" 
						onclick={addStep}
						class="mt-2 text-3xs font-bold text-amber-700 hover:text-amber-950 flex items-center gap-1 cursor-pointer"
					>
						➕ Add Step
					</button>
				</div>
			</div>

			<!-- Fixed Actions Footer -->
			<div class="p-6 border-t border-stone-100 flex-shrink-0 flex gap-3">
				<button 
					type="button" 
					onclick={() => showAddModal = false}
					class="flex-1 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition-colors cursor-pointer text-center"
				>
					Cancel
				</button>
				<button 
					type="button" 
					onclick={handleAddRecipeSubmit}
					class="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors cursor-pointer text-center"
				>
					Save Recipe
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Toast Banner -->
{#if showToast}
	<div class="fixed bottom-5 right-5 z-50 bg-stone-900 text-amber-50 px-4 py-2.5 rounded-xl shadow-lg border border-amber-800/30 flex items-center gap-2 animate-bounce duration-1000">
		<span>☕️</span>
		<span class="text-xs font-semibold">{toastMessage}</span>
	</div>
{/if}

<style>
	/* Cute micro scale animations */
	.scale-102 {
		transform: scale(1.02);
	}
	.text-2xs {
		font-size: 0.7rem;
	}
	.text-3xs {
		font-size: 0.6rem;
	}
</style>
