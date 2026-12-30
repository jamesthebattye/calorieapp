import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  BodyText,
  Button,
  Card,
  ErrorText,
  Field,
  Heading,
  Screen,
  SubHeading,
  VoiceHint,
} from '../components/UI';
import { RecipeStore } from '../storage';
import { Recipe, RecipeIngredient } from '../types';
import { LocalFood, searchLocalFoods } from '../data/foods';
import { perServing, sumIngredients } from '../recipe';
import { theme, ThemeColors, useThemeColors } from '../theme';

function makeLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function RecipeEditorScreen({
  recipeId,
  onDone,
}: {
  recipeId?: string;
  onDone: () => void;
}) {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [loaded, setLoaded] = useState(!recipeId);
  const [name, setName] = useState('');
  const [servings, setServings] = useState('1');
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [query, setQuery] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!recipeId) return;
    RecipeStore.get(recipeId).then((recipe) => {
      if (recipe) {
        setName(recipe.name);
        setServings(String(recipe.servings));
        setIngredients(recipe.ingredients);
      }
      setLoaded(true);
    });
  }, [recipeId]);

  function fail(message: string) {
    setError(message);
    AccessibilityInfo.announceForAccessibility(message);
  }

  function addFromLocalFood(food: LocalFood) {
    const qty = parseFloat(quantity) || 1;
    const ingredient: RecipeIngredient = {
      id: makeLocalId(),
      name: qty !== 1 ? `${food.name} ×${qty}` : food.name,
      calories: Math.round(food.calories * qty),
      protein: Math.round(food.protein * qty * 10) / 10,
      carbs: Math.round(food.carbs * qty * 10) / 10,
      fat: Math.round(food.fat * qty * 10) / 10,
    };
    setIngredients((prev) => [...prev, ingredient]);
    setQuery('');
    setQuantity('1');
  }

  function addManualIngredient() {
    const cals = parseFloat(manualCalories);
    if (!manualName.trim()) return fail('Please enter an ingredient name.');
    if (isNaN(cals) || cals < 0) return fail('Please enter a valid number of calories.');
    setError('');
    setIngredients((prev) => [
      ...prev,
      { id: makeLocalId(), name: manualName.trim(), calories: Math.round(cals) },
    ]);
    setManualName('');
    setManualCalories('');
  }

  function removeIngredient(id: string) {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleSave() {
    const servingsN = parseFloat(servings);
    if (!name.trim()) return fail('Please name your recipe.');
    if (ingredients.length === 0) return fail('Add at least one ingredient.');
    if (!servingsN || servingsN <= 0) return fail('Please enter how many portions this makes.');

    setError('');
    if (recipeId) {
      await RecipeStore.update({
        id: recipeId,
        name: name.trim(),
        servings: servingsN,
        ingredients,
        createdAt: 0,
        updatedAt: 0,
      } as Recipe);
    } else {
      await RecipeStore.add({ name: name.trim(), servings: servingsN, ingredients });
    }
    onDone();
  }

  const totals = sumIngredients(ingredients);
  const servingsN = parseFloat(servings) || 1;
  const portion = perServing(totals, servingsN);
  const results = query ? searchLocalFoods(query) : [];

  if (!loaded) {
    return (
      <Screen>
        <BodyText>Loading...</BodyText>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>{recipeId ? 'Edit recipe' : 'New recipe'}</Heading>
        <BodyText muted>
          Add up everything that goes into the whole dish, then say how many portions it makes -
          we&apos;ll work out the calories per portion for you.
        </BodyText>

        <Field label="Recipe name" value={name} onChangeText={setName} placeholder="e.g. Chilli con carne" />

        <Card>
          <SubHeading>Ingredients</SubHeading>
          {ingredients.length === 0 ? (
            <BodyText muted>No ingredients added yet.</BodyText>
          ) : (
            ingredients.map((item) => (
              <View key={item.id} style={styles.ingredientRow}>
                <View style={styles.ingredientTextWrap}>
                  <BodyText>{item.name}</BodyText>
                  <BodyText muted>{item.calories} kcal</BodyText>
                </View>
                <Pressable
                  onPress={() => removeIngredient(item.id)}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.name}`}
                  style={styles.removeBtn}
                >
                  <BodyText>✕</BodyText>
                </Pressable>
              </View>
            ))
          )}
          <View style={styles.totalWrap}>
            <BodyText>Total: {totals.calories} kcal</BodyText>
          </View>
        </Card>

        <Card>
          <SubHeading>Add from food database</SubHeading>
          <Field label="Search" value={query} onChangeText={setQuery} placeholder="e.g. chicken" />
          <Field
            label="Quantity (×)"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="decimal-pad"
            placeholder="e.g. 2"
            hint="How many times this serving size goes into the recipe."
          />
          <VoiceHint />
          {results.map((food) => (
            <Pressable
              key={food.id}
              onPress={() => addFromLocalFood(food)}
              accessible
              accessibilityRole="button"
              accessibilityLabel={`Add ${food.name}, ${food.calories} kcal each`}
              style={styles.resultRow}
            >
              <BodyText>{food.name}</BodyText>
              <BodyText muted>{food.calories} kcal - {food.servingDesc}</BodyText>
            </Pressable>
          ))}
        </Card>

        <Card>
          <SubHeading>Add manually</SubHeading>
          <Field
            label="Ingredient name"
            value={manualName}
            onChangeText={setManualName}
            placeholder="e.g. Homemade stock"
          />
          <VoiceHint />
          <Field
            label="Calories (total for the amount used)"
            value={manualCalories}
            onChangeText={setManualCalories}
            keyboardType="number-pad"
            placeholder="e.g. 250"
          />
          <Button label="Add ingredient" variant="secondary" onPress={addManualIngredient} />
        </Card>

        <Card>
          <SubHeading>Portions</SubHeading>
          <Field
            label="Number of portions this recipe makes"
            value={servings}
            onChangeText={setServings}
            keyboardType="decimal-pad"
            placeholder="e.g. 4"
          />
          <View style={styles.totalWrap}>
            <BodyText>
              {totals.calories} kcal total ÷ {servingsN} portion{servingsN === 1 ? '' : 's'} ={' '}
              {portion.calories} kcal per portion
            </BodyText>
          </View>
        </Card>

        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button label={recipeId ? 'Save changes' : 'Save recipe'} onPress={handleSave} />
      </ScrollView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    ingredientRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing(1),
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    ingredientTextWrap: {
      flex: 1,
    },
    removeBtn: {
      minWidth: theme.minTouchTarget,
      minHeight: theme.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    resultRow: {
      paddingVertical: theme.spacing(1.25),
      minHeight: theme.minTouchTarget,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    totalWrap: {
      marginTop: theme.spacing(1),
      paddingTop: theme.spacing(1),
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });
}
