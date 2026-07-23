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
