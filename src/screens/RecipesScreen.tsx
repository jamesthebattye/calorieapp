import React, { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { BodyText, Button, Card, Heading, Screen, SubHeading } from '../components/UI';
import { FoodLogStore, RecipeStore, todayStr } from '../storage';
import { Recipe } from '../types';
import { recipePerServing } from '../recipe';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function RecipesScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    setRecipes(await RecipeStore.all());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function logPortion(recipe: Recipe) {
    const portion = recipePerServing(recipe);
    await FoodLogStore.add({
      date: todayStr(),
      name: `${recipe.name} (1 portion)`,
      calories: portion.calories,
      servingDesc: `1 of ${recipe.servings} portions`,
      protein: portion.protein,
      carbs: portion.carbs,
      fat: portion.fat,
      source: 'recipe',
      recipeId: recipe.id,
    });
    setStatus(`Logged 1 portion of ${recipe.name} (${portion.calories} kcal) to today's food log.`);
  }

  function confirmDelete(recipe: Recipe) {
    Alert.alert('Delete recipe?', `This removes "${recipe.name}" permanently. This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await RecipeStore.remove(recipe.id);
          load();
        },
      },
    ]);
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>My recipes</Heading>
        <BodyText muted>
          Build a recipe from its ingredients and we split the total calories across however many
          portions it makes.
        </BodyText>

        <Button label="New recipe" onPress={() => router.push('/recipe-editor')} />
        {status ? <BodyText muted>{status}</BodyText> : null}

        {recipes.length === 0 ? (
          <Card>
            <BodyText muted>No recipes yet. Add your first one above.</BodyText>
          </Card>
        ) : (
          recipes.map((recipe) => {
            const portion = recipePerServing(recipe);
            return (
              <Card key={recipe.id}>
                <SubHeading>{recipe.name}</SubHeading>
                <BodyText muted>
                  {portion.calories} kcal per portion - makes {recipe.servings} portion
                  {recipe.servings === 1 ? '' : 's'}
                </BodyText>
                <View style={styles.actionsWrap}>
                  <Button label="Log 1 portion" onPress={() => logPortion(recipe)} />
                  <View style={styles.actionsRow}>
                    <View style={styles.actionsHalf}>
                      <Button
                        label="Edit"
                        variant="secondary"
                        onPress={() => router.push({ pathname: '/recipe-editor', params: { id: recipe.id } })}
                      />
                    </View>
                    <View style={styles.actionsHalf}>
                      <Button label="Delete" variant="danger" onPress={() => confirmDelete(recipe)} />
                    </View>
                  </View>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    actionsWrap: {
      marginTop: theme.spacing(1),
      paddingTop: theme.spacing(1.5),
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: theme.spacing(1),
    },
    actionsHalf: {
      flex: 1,
    },
  });
}
