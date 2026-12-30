import React, { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo, FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, BodyText, Card, ErrorText, Field, Heading, Screen, SubHeading, VoiceHint } from '../components/UI';
import { FoodLogStore, RecipeStore, todayStr } from '../storage';
import { FoodEntry, Recipe } from '../types';
import { LocalFood, searchLocalFoods } from '../data/foods';
import { lookupBarcode } from '../api/openFoodFacts';
import { recipePerServing } from '../recipe';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function FoodLogScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [query, setQuery] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanStatus, setScanStatus] = useState<string>('');
  const [manualError, setManualError] = useState('');
  const [permission, requestPermission] = useCameraPermissions();

  const load = useCallback(async () => {
    const todays = await FoodLogStore.forDate(todayStr());
    setEntries(todays.sort((a, b) => b.createdAt - a.createdAt));
    setRecipes(await RecipeStore.all());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0);

  async function addLocalFood(food: LocalFood) {
    await FoodLogStore.add({
      date: todayStr(),
      name: food.name,
      calories: food.calories,
      servingDesc: food.servingDesc,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      source: 'local-db',
    });
    setQuery('');
    load();
  }

  async function addManualFood() {
    const cals = parseFloat(manualCalories);
    if (!manualName.trim()) {
      const message = 'Please enter a food name.';
      setManualError(message);
      AccessibilityInfo.announceForAccessibility(message);
      return;
    }
    if (isNaN(cals) || cals < 0) {
      const message = 'Please enter a valid number of calories.';
      setManualError(message);
      AccessibilityInfo.announceForAccessibility(message);
      return;
    }
    setManualError('');
    await FoodLogStore.add({
      date: todayStr(),
      name: manualName.trim(),
      calories: Math.round(cals),
      servingDesc: 'Manual entry',
      source: 'manual',
    });
    setManualName('');
    setManualCalories('');
    load();
  }

  async function removeEntry(id: string) {
    await FoodLogStore.remove(id);
    load();
  }

  async function logRecipePortion(recipe: Recipe) {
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
    load();
  }

  async function openScanner() {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        setScanStatus('Camera permission is needed to scan barcodes.');
        return;
      }
    }
    setScanStatus('');
    setScannerOpen(true);
  }

  async function handleBarcodeScanned(result: BarcodeScanningResult) {
    setScannerOpen(false);
    setScanStatus('Looking up product...');
    try {
      const product = await lookupBarcode(result.data);
      if (!product) {
        setScanStatus('Product not found in Open Food Facts. Try a manual entry instead.');
        return;
      }
      await FoodLogStore.add({
        date: todayStr(),
        name: product.name,
        calories: product.calories,
        servingDesc: product.servingDesc,
        protein: product.protein,
        carbs: product.carbs,
        fat: product.fat,
        source: 'barcode',
        barcode: result.data,
      });
      setScanStatus(`Added ${product.name} (${product.calories} kcal).`);
      load();
    } catch {
      setScanStatus('Could not reach the food database. Check your connection and try again.');
    }
  }

  const results = query ? searchLocalFoods(query) : [];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
      <Heading>Food log</Heading>
      <Card>
        <SubHeading>Today: {totalCalories} kcal</SubHeading>
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={<BodyText muted>Nothing logged yet today.</BodyText>}
          renderItem={({ item }) => (
            <View style={styles.entryRow}>
              <View style={styles.entryTextWrap}>
                <BodyText>{item.name}</BodyText>
                <BodyText muted>{item.calories} kcal - {item.servingDesc}</BodyText>
              </View>
              <Pressable
                onPress={() => removeEntry(item.id)}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name}`}
                style={styles.removeBtn}
              >
                <BodyText>✕</BodyText>
              </Pressable>
            </View>
          )}
        />
      </Card>

      <Card>
        <SubHeading>Scan a barcode</SubHeading>
        <Button label="Open barcode scanner" onPress={openScanner} />
        {scanStatus ? <BodyText muted>{scanStatus}</BodyText> : null}
      </Card>

      <Card>
        <SubHeading>My recipes</SubHeading>
        {recipes.length === 0 ? (
          <BodyText muted>No recipes yet.</BodyText>
        ) : (
          recipes.map((recipe) => {
            const portion = recipePerServing(recipe);
            return (
              <Pressable
                key={recipe.id}
                onPress={() => logRecipePortion(recipe)}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`Log 1 portion of ${recipe.name}, ${portion.calories} kcal`}
                style={styles.resultRow}
              >
                <BodyText>{recipe.name}</BodyText>
                <BodyText muted>{portion.calories} kcal per portion</BodyText>
              </Pressable>
            );
          })
        )}
        <Button label="Manage recipes" variant="secondary" onPress={() => router.push('/recipes')} />
      </Card>

      <Card>
        <SubHeading>Search foods</SubHeading>
        <Field label="Search" value={query} onChangeText={setQuery} placeholder="e.g. chicken" />
        <VoiceHint />
        {results.map((food) => (
          <Pressable
            key={food.id}
            onPress={() => addLocalFood(food)}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`Add ${food.name}, ${food.calories} kcal`}
            style={styles.resultRow}
          >
            <BodyText>{food.name}</BodyText>
            <BodyText muted>{food.calories} kcal - {food.servingDesc}</BodyText>
          </Pressable>
        ))}
      </Card>

      <Card>
        <SubHeading>Add manually</SubHeading>
        <Field label="Food name" value={manualName} onChangeText={setManualName} placeholder="e.g. Homemade soup" />
        <VoiceHint />
        <Field label="Calories" value={manualCalories} onChangeText={setManualCalories} keyboardType="number-pad" placeholder="e.g. 250" />
        {manualError ? <ErrorText>{manualError}</ErrorText> : null}
        <Button label="Add food" onPress={addManualFood} />
      </Card>
      </ScrollView>

      <Modal visible={scannerOpen} animationType="slide" onRequestClose={() => setScannerOpen(false)}>
        <View style={styles.cameraWrap}>
          {Platform.OS !== 'web' ? (
            <CameraView
              style={styles.camera}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />
          ) : (
            <BodyText>Barcode scanning isn&apos;t available in the web preview.</BodyText>
          )}
          <Button label="Cancel" variant="secondary" onPress={() => setScannerOpen(false)} />
        </View>
      </Modal>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    entryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing(1),
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    entryTextWrap: {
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
    cameraWrap: {
      flex: 1,
      backgroundColor: colors.background,
      padding: theme.spacing(2),
      justifyContent: 'flex-end',
    },
    camera: {
      flex: 1,
      borderRadius: theme.radius,
      overflow: 'hidden',
      marginBottom: theme.spacing(2),
    },
  });
}
