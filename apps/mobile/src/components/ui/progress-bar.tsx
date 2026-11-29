import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '@/theme';

type Props = {
  label: string;
  value: number;
  target: number | null;
  unit: string;
};

/** Barra "consumido / objetivo". Se pone roja si te pasas más de un 5 %. */
export function ProgressBar({ label, value, target, unit }: Props) {
  const ratio = target ? value / target : 0;
  const over = target !== null && ratio > 1.05;
  const width = `${Math.min(ratio, 1) * 100}%` as const;

  return (
    <View style={styles.container} accessibilityLabel={`${label}: ${value} de ${target ?? '?'} ${unit}`}>
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, over && { color: colors.danger }]}>
          {value}
          {target !== null ? ` / ${target}` : ''} {unit}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width }, over && { backgroundColor: colors.danger }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
  value: { color: colors.textMuted, fontSize: fontSize.sm, fontVariant: ['tabular-nums'] },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5, backgroundColor: colors.primary },
});
