export interface LocalFood {
  id: string;
  name: string;
  servingDesc: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Small offline food list so logging works without a network connection.
// Barcode scanning (Open Food Facts) covers packaged foods beyond this list.
export const LOCAL_FOODS: LocalFood[] = [
  { id: 'apple', name: 'Apple', servingDesc: '1 medium (182g)', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: 'banana', name: 'Banana', servingDesc: '1 medium (118g)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: 'chicken_breast', name: 'Chicken breast, cooked', servingDesc: '100g', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'white_rice', name: 'White rice, cooked', servingDesc: '1 cup (158g)', calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  { id: 'brown_rice', name: 'Brown rice, cooked', servingDesc: '1 cup (195g)', calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { id: 'egg', name: 'Egg, large', servingDesc: '1 egg (50g)', calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { id: 'bread_slice', name: 'Bread, white', servingDesc: '1 slice (25g)', calories: 67, protein: 2.3, carbs: 12.7, fat: 0.9 },
  { id: 'wholewheat_bread', name: 'Bread, whole wheat', servingDesc: '1 slice (28g)', calories: 69, protein: 3.6, carbs: 12, fat: 0.9 },
  { id: 'milk_whole', name: 'Milk, whole', servingDesc: '1 cup (244g)', calories: 149, protein: 7.7, carbs: 11.7, fat: 8 },
  { id: 'milk_skim', name: 'Milk, skim', servingDesc: '1 cup (245g)', calories: 83, protein: 8.3, carbs: 12.2, fat: 0.2 },
  { id: 'pasta', name: 'Pasta, cooked', servingDesc: '1 cup (140g)', calories: 221, protein: 8.1, carbs: 43.2, fat: 1.3 },
  { id: 'salmon', name: 'Salmon, cooked', servingDesc: '100g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { id: 'broccoli', name: 'Broccoli, steamed', servingDesc: '1 cup (156g)', calories: 55, protein: 3.7, carbs: 11.2, fat: 0.6 },
  { id: 'avocado', name: 'Avocado', servingDesc: '1/2 fruit (100g)', calories: 160, protein: 2, carbs: 8.5, fat: 14.7 },
  { id: 'greek_yogurt', name: 'Greek yogurt, plain', servingDesc: '170g', calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { id: 'peanut_butter', name: 'Peanut butter', servingDesc: '2 tbsp (32g)', calories: 188, protein: 8, carbs: 6, fat: 16 },
  { id: 'oats', name: 'Oats, rolled, dry', servingDesc: '1/2 cup (40g)', calories: 150, protein: 5.3, carbs: 27, fat: 2.6 },
  { id: 'sweet_potato', name: 'Sweet potato, baked', servingDesc: '1 medium (114g)', calories: 103, protein: 2.3, carbs: 24, fat: 0.2 },
  { id: 'almonds', name: 'Almonds', servingDesc: '1/4 cup (36g)', calories: 207, protein: 7.6, carbs: 7.7, fat: 18 },
  { id: 'orange', name: 'Orange', servingDesc: '1 medium (131g)', calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2 },
  { id: 'black_beans', name: 'Black beans, cooked', servingDesc: '1 cup (172g)', calories: 227, protein: 15.2, carbs: 40.8, fat: 0.9 },
  { id: 'cheddar', name: 'Cheddar cheese', servingDesc: '28g', calories: 113, protein: 7, carbs: 0.4, fat: 9.3 },
  { id: 'olive_oil', name: 'Olive oil', servingDesc: '1 tbsp (14g)', calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  { id: 'coffee_black', name: 'Coffee, black', servingDesc: '1 cup (240g)', calories: 2, protein: 0.3, carbs: 0, fat: 0 },
  { id: 'protein_shake', name: 'Protein shake (whey, water)', servingDesc: '1 scoop + water', calories: 120, protein: 24, carbs: 3, fat: 1.5 },
];

export function searchLocalFoods(query: string): LocalFood[] {
  const q = query.trim().toLowerCase();
  if (!q) return LOCAL_FOODS;
  return LOCAL_FOODS.filter((f) => f.name.toLowerCase().includes(q));
}
