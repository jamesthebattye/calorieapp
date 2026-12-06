import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { WeightEntry } from '../types';
import { theme } from '../theme';

const WIDTH = 320;
const HEIGHT = 160;
const PADDING = 20;

export function WeightChart({ entries }: { entries: WeightEntry[] }) {
  if (entries.length < 2) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Log weight on at least two days to see your trend here.</Text>
      </View>
    );
  }

  const weights = entries.map((e) => e.weightKg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;

  const points = entries.map((e, i) => {
    const x = PADDING + (i / (entries.length - 1)) * (WIDTH - PADDING * 2);
    const y = HEIGHT - PADDING - ((e.weightKg - min) / range) * (HEIGHT - PADDING * 2);
    return { x, y, weight: e.weightKg };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View accessible accessibilityLabel={`Weight trend chart from ${weights[0]} to ${weights[weights.length - 1]} kilograms`}>
      <Svg width={WIDTH} height={HEIGHT}>
        <Line
          x1={PADDING}
          y1={HEIGHT - PADDING}
          x2={WIDTH - PADDING}
          y2={HEIGHT - PADDING}
          stroke={theme.colors.border}
          strokeWidth={1}
        />
        <Polyline points={polylinePoints} fill="none" stroke={theme.colors.primary} strokeWidth={3} />
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={5} fill={theme.colors.primary} />
        ))}
      </Svg>
      <View style={styles.labelsRow}>
        <Text style={styles.axisLabel}>{entries[0].date}</Text>
        <Text style={styles.axisLabel}>{entries[entries.length - 1].date}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    paddingVertical: theme.spacing(2),
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.sm,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing(0.5),
    width: WIDTH,
  },
  axisLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.sm,
  },
});
