import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { RecipeEditorScreen } from '../screens/RecipeEditorScreen';

export default function RecipeEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <RecipeEditorScreen recipeId={id} onDone={() => router.back()} />;
}
