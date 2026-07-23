import type { Recipe } from '../types/recipe';

export const DEFAULT_INGREDIENTS = [
	'Coffee Beans',
	'Instant Coffee',
	'Hot Water',
	'Cold Water',
	'Milk',
	'Oat Milk',
	'Ice Cubes',
	'Sugar',
	'Vanilla Syrup',
	'Caramel Sauce',
	'Chocolate Syrup',
	'Vanilla Ice Cream',
	'Whipped Cream',
	'Cocoa Powder',
	'Cinnamon',
	'Whiskey'
];

export const DEFAULT_RECIPES: Recipe[] = [
	{
		id: 'espresso',
		name: 'Classic Espresso',
		description: 'A concentrated and intense coffee shot, the foundation of most coffee drinks.',
		ingredients: ['Coffee Beans', 'Hot Water'],
		instructions: [
			'Grind coffee beans to a fine powder.',
			'Pack the grounds firmly into the portafilter (tamping).',
			'Extract a 1 oz (30ml) shot using hot pressurized water.',
			'Sip immediately and enjoy the rich crema!'
		],
		category: ['Hot'],
		method: 'Espresso Machine'
	},
	{
		id: 'americano',
		name: 'Caffe Americano',
		description: 'A smooth, diluted espresso drink that tastes similar to drip coffee but retains richer depth.',
		ingredients: ['Coffee Beans', 'Hot Water'],
		instructions: [
			'Brew a double shot of espresso (2 oz).',
			'Fill your mug with 6 oz of hot water.',
			'Pour the espresso over the hot water to preserve the crema.'
		],
		category: ['Hot', 'Cold'],
		method: 'Espresso Machine or Moka Pot'
	},
	{
		id: 'caffe-latte',
		name: 'Caffe Latte',
		description: 'A creamy favorite balancing bold espresso with smooth steamed milk and a thin layer of foam.',
		ingredients: ['Coffee Beans', 'Milk', 'Hot Water'],
		instructions: [
			'Brew a double shot of espresso (2 oz) into your mug.',
			'Steam and froth 6-8 oz of milk until hot and velvety.',
			'Slowly pour the steamed milk into the espresso, holding back the foam until the end.',
			'Spoon the thin layer of foam on top.'
		],
		category: ['Hot', 'Cold'],
		method: 'Espresso Machine or Moka Pot'
	},
	{
		id: 'oat-latte',
		name: 'Oat Milk Latte',
		description: 'A delicious plant-based twist on the classic latte using creamy oat milk.',
		ingredients: ['Coffee Beans', 'Oat Milk', 'Hot Water'],
		instructions: [
			'Brew a double shot of espresso (2 oz).',
			'Steam 6-8 oz of oat milk (it froths best when not overheated).',
			'Pour the velvety oat milk into your espresso shot and enjoy the natural sweetness!'
		],
		category: ['Hot', 'Cold'],
		method: 'Espresso Machine or French Press'
	},
	{
		id: 'cappuccino',
		name: 'Classic Cappuccino',
		description: 'The perfect harmony of equal parts espresso, steamed milk, and thick, pillowy milk foam.',
		ingredients: ['Coffee Beans', 'Milk', 'Hot Water', 'Cocoa Powder'],
		instructions: [
			'Brew a single or double shot of espresso into your cup.',
			'Steam 4 oz of milk, creating a thick, airy foam.',
			'Pour the milk into the cup, letting the thick foam layer sit on top.',
			'Dust lightly with cocoa powder.'
		],
		category: ['Hot'],
		method: 'Espresso Machine or Moka Pot'
	},
	{
		id: 'mocha',
		name: 'Caffe Mocha',
		description: 'A chocolate-lover\'s dream combining espresso, rich chocolate syrup, warm milk, and whipped cream.',
		ingredients: ['Coffee Beans', 'Milk', 'Chocolate Syrup', 'Whipped Cream', 'Hot Water'],
		instructions: [
			'Stir 2 tablespoons of chocolate syrup into the bottom of your cup.',
			'Brew a double shot of espresso directly over the chocolate and stir well.',
			'Add 6 oz of steamed milk.',
			'Top with whipped cream and a chocolate drizzle.'
		],
		category: ['Hot', 'Cold'],
		method: 'Espresso Machine'
	},
	{
		id: 'iced-latte',
		name: 'Classic Iced Latte',
		description: 'Chilled milk poured over espresso and ice cubes, perfect for warm sunny days.',
		ingredients: ['Coffee Beans', 'Milk', 'Ice Cubes', 'Hot Water'],
		instructions: [
			'Brew a double shot of espresso and let it cool slightly.',
			'Fill a tall glass with ice cubes.',
			'Pour 6 oz of cold milk over the ice.',
			'Slowly pour the espresso over the top for a gorgeous layered look.'
		],
		category: ['Cold'],
		method: 'Espresso Machine or Moka Pot'
	},
	{
		id: 'iced-caramel-macchiato',
		name: 'Iced Caramel Macchiato',
		description: 'Layers of cold milk, sweet vanilla syrup, and espresso, finished with a heavy drizzle of caramel.',
		ingredients: ['Coffee Beans', 'Milk', 'Ice Cubes', 'Vanilla Syrup', 'Caramel Sauce', 'Hot Water'],
		instructions: [
			'Pour 1 tablespoon of vanilla syrup into the bottom of a glass.',
			'Add ice cubes, then fill the glass with cold milk leaving 1 inch at the top.',
			'Slowly pour a double shot of espresso over the milk.',
			'Drizzle caramel sauce generously in a cross-hatch pattern on top.'
		],
		category: ['Cold'],
		method: 'Espresso Machine or Moka Pot'
	},
	{
		id: 'affogato',
		name: 'Gelato Affogato',
		description: 'An elegant Italian dessert-meets-drink: a scoop of vanilla ice cream drowned in hot espresso.',
		ingredients: ['Coffee Beans', 'Vanilla Ice Cream', 'Hot Water'],
		instructions: [
			'Place a generous scoop of vanilla ice cream (or gelato) into a small bowl or glass.',
			'Brew a fresh, hot double shot of espresso.',
			'Pour the hot espresso directly over the ice cream just before serving.'
		],
		category: ['Cold', 'Specialty'],
		method: 'Espresso Machine'
	},
	{
		id: 'cold-brew',
		name: 'Home Cold Brew',
		description: 'Smooth, naturally sweet, and low-acidity coffee steeped slowly in cold water overnight.',
		ingredients: ['Coffee Beans', 'Cold Water', 'Ice Cubes'],
		instructions: [
			'Coarsely grind coffee beans (consistency of breadcrumbs).',
			'Combine grounds and cold water in a jar at a 1:4 ratio.',
			'Cover and let steep in the fridge or counter for 12-18 hours.',
			'Strain out the grounds using a coffee filter.',
			'Serve poured over ice cubes, diluted with extra water or milk to taste.'
		],
		category: ['Cold'],
		method: 'Cold Brew Jar'
	},
	{
		id: 'dalgona',
		name: 'Dalgona Coffee',
		description: 'The whipped coffee sensation: a fluffy, sweet coffee foam layered over iced milk.',
		ingredients: ['Instant Coffee', 'Sugar', 'Hot Water', 'Milk', 'Ice Cubes'],
		instructions: [
			'In a bowl, combine equal parts (2 tbsp each) instant coffee, sugar, and hot water.',
			'Whisk vigorously (manually or with hand mixer) until thick, frothy, and golden-brown.',
			'Fill a glass with ice cubes and milk.',
			'Spoon the whipped coffee cloud on top.'
		],
		category: ['Cold'],
		method: 'Hand Mixer / Whisk'
	},
	{
		id: 'irish-coffee',
		name: 'Irish Coffee',
		description: 'A cozy winter classic blending hot coffee, Irish whiskey, and sugar, topped with cream.',
		ingredients: ['Coffee Beans', 'Whiskey', 'Sugar', 'Whipped Cream', 'Hot Water'],
		instructions: [
			'Pre-warm a mug with hot water, then discard the water.',
			'Add 1 teaspoon of sugar and 1.5 oz of Irish whiskey to the mug.',
			'Pour in 4 oz of hot freshly-brewed coffee and stir until sugar dissolves.',
			'Gently pour lightly whipped cold cream over the back of a spoon to float on top.'
		],
		category: ['Hot', 'Specialty'],
		method: 'French Press or Pour Over'
	}
];
