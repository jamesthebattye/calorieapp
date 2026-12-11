import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { WeightEntry } from '../types';
import { theme, ThemeColors, useThemeColors } from '../theme';

const HEIGHT = 160;
const PADDING = 20;

export function WeightChart({ entries }: { entries: WeightEntry[] }) {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [width, setWidth] = useState(0);

  if (entries.length < 2) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Log weight on at least two days to see your trend here.</Text>
      </View>
    );
  }

  function onLayout(e: LayoutChangeEvent) {
    setWidth(e.nativeEvent.layout.width);
  }

  const weights = entries.map((e) => e.weightKg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;

  // Avoid drawing with a stale width before the first layout pass reports the
  // container's real size.
  if (width === 0) {
    return <View onLayout={onLayout} style={{ height: HEIGHT }} />;
  }

  const points = entries.map((e, i) => {
    const x = PADDING + (i / (entries.length - 1)) * (width - PADDING * 2);
    const y = HEIGHT - PADDING - ((e.weightKg - min) / range) * (HEIGHT - PADDING * 2);
    return { x, y, weight: e.weightKg };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View
      onLayout={onLayout}
      accessible
      accessibilityLabel={`Weight trend chart from ${weights[0]} to ${weights[weights.length - 1]} kilograms`}
    >
      <Svg width={width} height={HEIGHT}>
        <Line
          x1={PADDING}
          y1={HEIGHT - PADDING}
          x2={width - PADDING}
          y2={HEIGHT - PADDING}
          stroke={colors.border}
          strokeWidth={1}
        />
        <Polyline points={polylinePoints} fill="none" stroke={colors.primary} strokeWidth={3} />
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={5} fill={colors.primary} />
        ))}
      </Svg>
      <View style={styles.labelsRow}>
        <Text style={styles.axisLabel}>{entries[0].date}</Text>
        <Text style={styles.axisLabel}>{entries[entries.length - 1].date}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    emptyWrap: {
      paddingVertical: theme.spacing(2),
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: theme.fontSize.sm,
    },
    labelsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing(0.5),
    },
    axisLabel: {
      color: colors.textMuted,
      fontSize: theme.fontSize.sm,
    },
  });
}
