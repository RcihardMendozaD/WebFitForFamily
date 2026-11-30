import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { todayIso } from '@fitplan/shared';
import { colors, radius, spacing } from '@/theme';
import { STATUS_INFO, type DayState } from './week-status';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Fila de 7 días con su estado (completado, en progreso, no entrenó...). Tocar abre el día. */
export function WeekStrip({ days }: { days: DayState[] }) {
  const today = todayIso();
  const done = days.filter((d) => d.status === 'done').length;
  const training = days.filter((d) => d.status !== 'rest').length;
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {days.map((d) => {
          const info = STATUS_INFO[d.status];
          return (
            <Pressable
              key={d.date}
              accessibilityRole="button"
              accessibilityLabel={`${d.title}, ${info.label}`}
              onPress={() => router.push({ pathname: '/workout/[date]', params: { date: d.date } })}
              style={({ pressed }) => [
                styles.day,
                d.date === today && styles.today,
                { borderColor: d.status === 'upcoming' || d.status === 'rest' ? colors.border : info.color },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.letter}>{LETTERS[d.weekday - 1]}</Text>
              <Text style={[styles.icon, { color: info.color }]}>{info.icon}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.summary}>
        {done} de {training} entrenos completados esta semana
      </Text>
      <View style={styles.legend}>
        {(['done', 'partial', 'missed', 'rest'] as const).map((s) => (
          <Text key={s} style={styles.legendItem}>
            <Text style={{ color: STATUS_INFO[s].color, fontWeight: '900' }}>{STATUS_INFO[s].icon}</Text> {STATUS_INFO[s].label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    minHeight: 60,
    borderRadius: radius.md,
    borderWidth: 2,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  today: { backgroundColor: colors.infoSurface },
  letter: { color: colors.textMuted, fontSize: 13, fontWeight: '800' },
  icon: { fontSize: 20, fontWeight: '900' },
  summary: { color: colors.text, fontSize: 15, fontWeight: '700' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { color: colors.textMuted, fontSize: 12 },
});
