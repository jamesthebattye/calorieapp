import React, { useMemo } from 'react';
import {
  AccessibilityRole,
  KeyboardTypeOptions,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { theme, ThemeColors, useThemeColors } from '../theme';

export function Screen({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return <View style={styles.screen}>{children}</View>;
}

export function Card({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return <View style={styles.card}>{children}</View>;
}

export function Heading({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <Text accessibilityRole="header" style={styles.heading}>
      {children}
    </Text>
  );
}

export function SubHeading({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.subHeading}>{children}</Text>;
}

export function BodyText({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  const styles = useStyles();
  return <Text style={[styles.body, muted && styles.bodyMuted]}>{children}</Text>;
}

// Validation errors need a visual signal beyond position in the layout, not
// just color, since color alone can't be the only cue (accessibility.md).
export function ErrorText({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <Text accessibilityRole="alert" style={styles.errorText}>
      ⚠ {children}
    </Text>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  accessibilityHint?: string;
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', accessibilityHint, disabled }: ButtonProps) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessible
      accessibilityRole={'button' as AccessibilityRole}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'secondary' && styles.buttonTextSecondary,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  hint?: string;
  multiline?: boolean;
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, hint, multiline }: FieldProps) {
  const colors = useThemeColors();
  const styles = useStyles();
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
        accessible
        accessibilityLabel={label}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

interface Choice<T extends string> {
  value: T;
  label: string;
}

export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Choice<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.choiceColumn}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              accessible
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={opt.label}
              style={[styles.choiceItem, selected && styles.choiceItemSelected]}
            >
              <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// A switch in a labeled list row — the HIG pattern for a standalone on/off
// setting (toggles.md: "Use the switch toggle style only in a list row").
export function ToggleRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const colors = useThemeColors();
  const styles = useStyles();
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.surfaceAlt, true: colors.primary }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.surfaceAlt}
      />
    </View>
  );
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  const styles = useStyles();
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      style={styles.progressTrack}
    >
      <View style={[styles.progressFill, { width: `${clamped}%` }]} />
    </View>
  );
}

export function VoiceHint() {
  const styles = useStyles();
  return (
    <Text style={styles.fieldHint}>
      Tip: tap the microphone icon on your keyboard to log this by voice.
    </Text>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
      padding: theme.spacing(2.5),
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: theme.radius,
      padding: theme.spacing(2.5),
      marginBottom: theme.spacing(2),
      borderWidth: 1,
      borderColor: colors.border,
    },
    heading: {
      color: colors.text,
      fontSize: theme.fontSize.xl,
      fontWeight: '700',
      marginBottom: theme.spacing(1),
    },
    subHeading: {
      color: colors.text,
      fontSize: theme.fontSize.lg,
      fontWeight: '600',
      marginBottom: theme.spacing(1),
    },
    body: {
      color: colors.text,
      fontSize: theme.fontSize.md,
      lineHeight: theme.fontSize.md * 1.4,
    },
    bodyMuted: {
      color: colors.textMuted,
    },
    errorText: {
      color: colors.danger,
      fontSize: theme.fontSize.md,
      fontWeight: '600',
      marginBottom: theme.spacing(1),
    },
    button: {
      minHeight: theme.minTouchTarget,
      borderRadius: theme.radius,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing(2),
      marginBottom: theme.spacing(1.5),
    },
    buttonSecondary: {
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonDanger: {
      backgroundColor: colors.danger,
    },
    buttonPressed: {
      opacity: 0.8,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      color: colors.primaryText,
      fontSize: theme.fontSize.md,
      fontWeight: '700',
    },
    buttonTextSecondary: {
      color: colors.text,
    },
    fieldWrap: {
      marginBottom: theme.spacing(2),
    },
    fieldLabel: {
      color: colors.text,
      fontSize: theme.fontSize.md,
      fontWeight: '600',
      marginBottom: theme.spacing(0.75),
    },
    fieldHint: {
      color: colors.textMuted,
      fontSize: theme.fontSize.sm,
      marginTop: theme.spacing(0.5),
    },
    input: {
      minHeight: theme.minTouchTarget,
      borderRadius: theme.radius,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      color: colors.text,
      fontSize: theme.fontSize.md,
      paddingHorizontal: theme.spacing(2),
    },
    inputMultiline: {
      minHeight: theme.minTouchTarget * 1.5,
      textAlignVertical: 'top',
      paddingTop: theme.spacing(1.5),
    },
    choiceColumn: {
      gap: theme.spacing(1),
    },
    choiceItem: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: theme.minTouchTarget,
      borderRadius: theme.radius,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: theme.spacing(2),
    },
    choiceItemSelected: {
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}26`,
    },
    choiceText: {
      color: colors.text,
      fontSize: theme.fontSize.md,
      marginLeft: theme.spacing(1.5),
      flexShrink: 1,
    },
    choiceTextSelected: {
      fontWeight: '700',
    },
    radioOuter: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterSelected: {
      borderColor: colors.primary,
    },
    radioInner: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: theme.minTouchTarget,
      borderRadius: theme.radius,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: theme.spacing(2),
      marginBottom: theme.spacing(2),
    },
    toggleLabel: {
      color: colors.text,
      fontSize: theme.fontSize.md,
      fontWeight: '600',
      flexShrink: 1,
      marginRight: theme.spacing(1),
    },
    progressTrack: {
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.surfaceAlt,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
    },
    progressFill: {
      height: '100%',
      borderRadius: 7,
      backgroundColor: colors.success,
    },
  });
}

function useStyles() {
  const colors = useThemeColors();
  return useMemo(() => createStyles(colors), [colors]);
}
