import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDaysIso, formatShortDateEs, todayIso } from '@fitplan/shared';
import { colors, fontSize, radius, spacing } from '@/theme';

type Props = { date: string; onChange: (date: string) => void };

/** Navegación por días: ‹ anterior · fecha · siguiente ›, y "Hoy" si no estás en hoy. */
export function DateNav({ date, onChange }: Props) {
  const today = todayIso();
  const label = date === today ? `Hoy · ${formatShortDateEs(date)}` : formatShortDateEs(date);

  return (
    <View style={styles.row}>
      <NavButton label="‹" a11y="Día anterior" onPress={() => onChange(addDaysIso(date, -1))} />
      <Pressable
        style={styles.center}
        accessibilityRole="button"
        accessibilityLabel="Volver a hoy"
        onPress={() => onChange(today)}
        disabled={date === today}
      >
        <Text style={styles.date}>{label}</Text>
        {date !== today && <Text style={styles.today}>Ir a hoy</Text>}
      </Pressable>
      <NavButton label="›" a11y="Día siguiente" onPress={() => onChange(addDaysIso(date, 1))} />
    </View>
  );
}

function NavButton({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.nav, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.navLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  nav: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: { color: colors.text, fontSize: 30, fontWeight: '700', marginTop: -4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 56 },
  date: { color: colors.text, fontSize: fontSize.md, fontWeight: '800', textTransform: 'capitalize' },
  today: { color: colors.focus, fontSize: fontSize.sm, fontWeight: '700' },
});
