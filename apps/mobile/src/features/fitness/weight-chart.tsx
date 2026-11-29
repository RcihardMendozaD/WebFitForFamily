import { StyleSheet, Text, View } from 'react-native';
import { formatShortDateEs } from '@fitplan/shared';
import { colors, spacing } from '@/theme';
import { formatNumber } from './format';

type Point = { date: string; value: number };

const CHART_HEIGHT = 140;

/** Gráfico de barras simple (sin librerías): una barra por registro, la más reciente a la derecha. */
export function WeightChart({ points, unit }: { points: Point[]; unit: string }) {
  if (points.length < 2) {
    return <Text style={styles.empty}>Registra al menos dos días para ver la evolución.</Text>;
  }
  const visible = points.slice(-14);
  const values = visible.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  // Margen para que la barra más baja no quede en cero.
  const floor = min - Math.max((max - min) * 0.5, 1);
  const range = max - floor || 1;

  const first = visible[0]!;
  const last = visible[visible.length - 1]!;

  return (
    <View
      accessible
      accessibilityLabel={`Evolución: de ${formatNumber(first.value)} ${unit} el ${formatShortDateEs(first.date)} a ${formatNumber(last.value)} ${unit} el ${formatShortDateEs(last.date)}`}
    >
      <View style={styles.legend}>
        <Text style={styles.axis}>
          máx {formatNumber(max)} {unit}
        </Text>
        <Text style={styles.axis}>
          mín {formatNumber(min)} {unit}
        </Text>
      </View>
      <View style={styles.chart}>
        {visible.map((p, i) => {
          const isLast = i === visible.length - 1;
          return (
            <View key={p.date} style={styles.column}>
              {isLast && <Text style={styles.lastValue}>{formatNumber(p.value)}</Text>}
              <View
                style={[
                  styles.bar,
                  { height: Math.max(6, ((p.value - floor) / range) * CHART_HEIGHT) },
                  isLast && styles.barLast,
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <Text style={styles.axis}>{formatShortDateEs(first.date)}</Text>
        <Text style={styles.axis}>{formatShortDateEs(last.date)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { color: colors.textMuted, fontSize: 15 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  axis: { color: colors.textMuted, fontSize: 13 },
  chart: {
    height: CHART_HEIGHT + 24,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', maxWidth: 28, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.border },
  barLast: { backgroundColor: colors.primary },
  lastValue: { color: colors.primary, fontSize: 12, fontWeight: '800', marginBottom: 2 },
});
