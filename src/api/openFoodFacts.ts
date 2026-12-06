export interface BarcodeLookupResult {
  name: string;
  servingDesc: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

// Open Food Facts is a free, open database — no API key required.
export async function lookupBarcode(barcode: string): Promise<BarcodeLookupResult | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;

  const product = data.product;
  const nutriments = product.nutriments || {};
  const caloriesPer100g: number | undefined =
    nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal'];
  if (caloriesPer100g == null) return null;

  const servingSize: string | undefined = product.serving_size;
  const caloriesPerServing: number | undefined = nutriments['energy-kcal_serving'];

  return {
    name: product.product_name || product.generic_name || 'Unknown product',
    servingDesc: servingSize ? `1 serving (${servingSize})` : 'Per 100g',
    calories: Math.round(caloriesPerServing ?? caloriesPer100g),
    protein: nutriments['proteins_serving'] ?? nutriments['proteins_100g'],
    carbs: nutriments['carbohydrates_serving'] ?? nutriments['carbohydrates_100g'],
    fat: nutriments['fat_serving'] ?? nutriments['fat_100g'],
  };
}
