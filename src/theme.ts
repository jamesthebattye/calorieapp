import { useColorScheme } from 'react-native';

// Sizing and spacing are the same in both appearances.
export const theme = {
  spacing: (n: number) => n * 8,
  radius: 14,
  fontSize: {
    sm: 15,
    md: 18,
    lg: 22,
    xl: 28,
    xxl: 36,
  },
  // Minimum touch target per WCAG 2.5.5 / platform guidance — important
  // for users with limited hand/finger precision.
  minTouchTarget: 56,
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryText: string;
  accent: string;
  success: string;
  danger: string;
  text: string;
  textMuted: string;
  border: string;
}

// High-contrast palettes, chosen for accessibility (low vision, limited fine
// motor control, switch/voice input users), for both system appearances.
export const darkColors: ThemeColors = {
  background: '#0B1220',
  surface: '#172033',
  surfaceAlt: '#1F2A44',
  primary: '#4CC9F0',
  primaryText: '#04121A',
  accent: '#F4A261',
  success: '#7BE37B',
  danger: '#FF6B6B',
  text: '#F5F7FA',
  textMuted: '#AEB8CC',
  border: '#334064',
};

export const lightColors: ThemeColors = {
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#E7ECF3',
  primary: '#4CC9F0',
  primaryText: '#04121A',
  accent: '#F4A261',
  success: '#2E9E4F',
  danger: '#C23B3B',
  text: '#12182B',
  textMuted: '#5B6B85',
  border: '#D7DEE9',
};

// Follows the system Appearance setting; apps shouldn't force one appearance
// without a deliberate reason (HIG: dark-mode.md).
export function useThemeColors(): ThemeColors {
  const scheme = useColorScheme();
  return scheme === 'light' ? lightColors : darkColors;
}
