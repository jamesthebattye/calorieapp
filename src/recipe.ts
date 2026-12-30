import { Recipe, RecipeIngredient } from './types';

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function sumIngredients(ingredients: RecipeIngredient[]): NutritionTotals {
  return ingredients.reduce(
    (sum, i) => ({
      calories: sum.calories + i.calories,
      protein: sum.protein + (i.protein ?? 0),
      carbs: sum.carbs + (i.carbs ?? 0),
      fat: sum.fat + (i.fat ?? 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function perServing(totals: NutritionTotals, servings: number): NutritionTotals {
  const n = servings > 0 ? servings : 1;
  return {
    calories: Math.round(totals.calories / n),
    protein: Math.round((totals.protein / n) * 10) / 10,
    carbs: Math.round((totals.carbs / n) * 10) / 10,
    fat: Math.round((totals.fat / n) * 10) / 10,
  };
}

export function recipePerServing(recipe: Recipe): NutritionTotals {
  return perServing(sumIngredients(recipe.ingredients), recipe.servings);
}
