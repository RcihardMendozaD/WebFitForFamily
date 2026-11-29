import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_TIMEZONE, todayIso, type MealDayView } from '@fitplan/shared';
import { colors, fontSize, radius, spacing } from '@/theme';
import { useChecks, useToggleCheck } from './api';

const MEAL_EMOJI: Record<number, string> = { 1: '🌅', 2: '🍛', 3: '🍌', 4: '🌙' };

/** Hora actual en Lima como "HH:mm". */
function nowHHmm(): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: APP_TIMEZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(),
  );
}

/** Comidas del día con su hora; se marcan como hechas (se guarda por fecha). */
export function MealList({ mealDay, date, compact }: { mealDay: MealDayView; date: string; compact?: boolean }) {
  const prefix = `meal:${date}`;
  const checks = useChecks(prefix);
  const toggle = useToggleCheck(prefix);
  const isToday = date === todayIso();
  const now = nowHHmm();
  // La "siguiente" comida: la primera no marcada cuya hora aún no pasó (o la primera pendiente).
  const pending = mealDay.meals.filter((m) => !checks.data?.includes(`${prefix}:${m.order}`));
  const next = isToday ? (pending.find((m) => m.time >= now) ?? pending[0]) : undefined;

  return (
    <View style={styles.list}>
      {mealDay.meals.map((meal) => {
        const key = `${prefix}:${meal.order}`;
        const done = !!checks.data?.includes(key);
        const isNext = next?.order === meal.order;
        return (
          <Pressable
            key={meal.order}
            testID={`meal-${meal.order}`}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: done }}
            accessibilityLabel={`${meal.name} ${meal.time}: ${meal.description}`}
            onPress={() => toggle.mutate({ key, checked: !done })}
            style={({ pressed }) => [
              styles.meal,
              isNext && styles.mealNext,
              done && styles.mealDone,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.timeCol}>
              <Text style={styles.emoji}>{MEAL_EMOJI[meal.order] ?? '🍽️'}</Text>
              <Text style={[styles.time, isNext && { color: colors.primary }]}>{meal.time}</Text>
            </View>
            <View style={styles.body}>
              <View style={styles.titleRow}>
                <Text style={[styles.name, done && styles.nameDone]}>{meal.name}</Text>
                {isNext && <Text style={styles.nextBadge}>Siguiente</Text>}
              </View>
              {!(compact && done) && <Text style={[styles.description, done && styles.descDone]}>{meal.description}</Text>}
            </View>
            <View style={[styles.check, done && styles.checkDone]}>
              {done && <Text style={styles.tick}>✓</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  meal: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'flex-start',
  },
  mealNext: { borderColor: colors.primary, borderWidth: 2 },
  mealDone: { opacity: 0.7 },
  timeCol: { alignItems: 'center', width: 52, gap: 2 },
  emoji: { fontSize: 24 },
  time: { color: colors.textMuted, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
  nameDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  nextBadge: {
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  description: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  descDone: { color: colors.textMuted },
  check: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontSize: 18, fontWeight: '900' },
});
