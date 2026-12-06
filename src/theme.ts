// High-contrast palette and generous sizing, chosen for accessibility
// (low vision, limited fine motor control, switch/voice input users).
export const theme = {
  colors: {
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
  },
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
