import { formatInt } from '@fitplan/shared';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import {
  DAY_TYPE_LABELS_ES,
  diffDaysIso,
  formatShortDateEs,
  todayIso,
  WEEKDAY_LABELS_ES,
} from '@fitplan/shared';
import { Avatar } from '@/components/ui/avatar';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { CheckRow } from '@/components/ui/check-row';
import { SmallButton } from '@/components/ui/chips';
import { ProgressBar } from '@/components/ui/progress-bar';
import { QueryState } from '@/components/ui/query-state';
import { Columns, Screen } from '@/components/ui/screen';
import { StatPills } from '@/components/ui/stat-pills';
import { useAuth } from '@/features/auth/auth-provider';
import { useNutrition, useSetSupplementTaken, useWorkout } from '@/features/fitness/api';
import { CreatePlanCard } from '@/features/fitness/create-plan-card';
import { BLOCK_EMOJI, describeCardioBlock } from '@/features/fitness/format';
import { useMeals } from '@/features/program/api';
import { usePlan, useWorkoutHistory } from '@/features/fitness/api';
import { mondayFor, STATUS_INFO, weekStates } from '@/features/fitness/week-status';
import { WeekStrip } from '@/features/fitness/week-strip';
import { MealList } from '@/features/program/meal-list';
import { colors, fontSize, radius, spacing } from '@/theme';

export default function TodayScreen() {
  const today = todayIso();
  const { user } = useAuth();
  const workout = useWorkout(today);
  const nutrition = useNutrition(today);
  const meals = useMeals();
  const planOverview = usePlan();
  const history = useWorkoutHistory();
  const weekDays = planOverview.data ? weekStates(planOverview.data, mondayFor(planOverview.data), history.data) : null;
  const todayState = weekDays?.find((d) => d.date === today);
  const toggleSupplement = useSetSupplementTaken(today);

  const day = workout.data?.day;
  const plan = day?.plan;
  const workoutDay = day?.workoutDay;
  const planWeek = day?.planWeek;
  const exercises = workoutDay?.blocks.flatMap((b) => b.exercises) ?? [];
  const plannedSets = exercises.reduce((sum, e) => sum + (e.sets ?? 0), 0);
  const doneSets = workout.data?.sets.filter((s) => s.done).length ?? 0;
  const completed = !!workout.data?.session?.completedAt;
  const started = doneSets > 0 || (workout.data?.doneBlockIds.length ?? 0) > 0;
  const daysToStart = plan && day?.week === null ? diffDaysIso(today, plan.startDate) : null;
  const todayMeals = meals.data?.find((m) => m.weekday === day?.weekday);

  return (
    <Screen wide>
      <View style={styles.hero}>
        {user && <Avatar name={user.name} color={user.avatarColor ?? colors.primary} size={64} />}
        <View style={{ flex: 1 }}>
          <Text style={styles.caption}>
            {WEEKDAY_LABELS_ES[day?.weekday ?? 1]} · {formatShortDateEs(today)}
          </Text>
          <Text style={styles.title} accessibilityRole="header">
            Hola, {user?.name ?? '...'}
          </Text>
          {plan && <Text style={styles.subtitle}>{plan.name}</Text>}
        </View>
      </View>

      <QueryState isLoading={workout.isLoading} error={workout.error} onRetry={() => void workout.refetch()} />

      {day && !plan && <CreatePlanCard />}

      {daysToStart !== null && daysToStart > 0 && (
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>
            🚀 Tu plan empieza {daysToStart === 1 ? 'mañana' : `en ${daysToStart} días`} ({formatShortDateEs(plan!.startDate)})
          </Text>
          <Text style={styles.bannerText}>Prepárate esta semana: presión arterial, análisis, medidas y fotos.</Text>
          <SmallButton label="Ver próximos pasos" tone="primary" onPress={() => router.push({ pathname: '/guide/[id]', params: { id: 'proximos-pasos' } })} />
        </View>
      )}

      {plan && (
        <Columns>
          {weekDays && (
            <Card
              caption={todayState ? `Hoy: ${STATUS_INFO[todayState.status].label}` : 'Esta semana'}
              title={today < planOverview.data!.plan.startDate ? "Tu semana 1" : "Esta semana"}
              right={<SmallButton label="Ver entreno" onPress={() => router.push('/plan')} />}
            >
              <WeekStrip days={weekDays} />
            </Card>
          )}
          {planWeek && (
            <Card caption={`Semana ${planWeek.week} de ${plan.weeks}`} title={`${planWeek.phase} · ${day?.mesocycle?.name ?? ''}`} highlight>
              <StatPills
                items={[
                  { label: 'Series', value: planWeek.setsLabel.split(' ')[0]! },
                  { label: 'RIR', value: planWeek.rir },
                  ...(planWeek.stepsGoal ? [{ label: 'Pasos', value: formatInt(planWeek.stepsGoal) }] : []),
                  ...(planWeek.zone2Min ? [{ label: 'Zona 2 (min)', value: String(planWeek.zone2Min) }] : []),
                ]}
              />
              <Text style={styles.focus}>🎯 {planWeek.focus}</Text>
              {planWeek.setsLabel.includes('(') && <Muted>Series: {planWeek.setsLabel}</Muted>}
            </Card>
          )}

          {workoutDay && (
            <Card
              caption={completed ? '✓ Entreno completado' : `Entreno de hoy · ${DAY_TYPE_LABELS_ES[workoutDay.dayType]}`}
              title={workoutDay.title}
              highlight={completed}
            >
              {!!workoutDay.notes && <Muted>{workoutDay.notes}</Muted>}
              <View style={styles.blocks}>
                {workoutDay.blocks.map((block) => (
                  <View key={block.id} style={styles.blockLine}>
                    <Text style={styles.blockEmoji}>{BLOCK_EMOJI[block.type] ?? '•'}</Text>
                    <Text style={styles.blockTitle}>
                      {workout.data?.doneBlockIds.includes(block.id) ? '✓ ' : ''}
                      {block.type === 'WEIGHTS'
                        ? `${block.title ?? 'Pesas'} · ${block.exercises.length} ejercicios`
                        : describeCardioBlock(block).title}
                    </Text>
                  </View>
                ))}
              </View>
              {plannedSets > 0 && <ProgressBar label="Series hechas" value={doneSets} target={plannedSets} unit="" />}
              <BigButton
                testID="open-workout"
                label={completed ? 'Ver entreno' : started ? 'Continuar entreno' : 'Empezar entreno'}
                onPress={() => router.push({ pathname: '/workout/[date]', params: { date: today } })}
              />
            </Card>
          )}

          {todayMeals && (
            <Card
              caption={`Menú de hoy · ${DAY_TYPE_LABELS_ES[todayMeals.dayType]}`}
              title={`${formatInt(todayMeals.calories)} kcal · ${todayMeals.proteinG} g proteína`}
              right={<SmallButton label="Ver todo" onPress={() => router.push('/nutrition')} />}
            >
              <MealList mealDay={todayMeals} date={today} compact />
            </Card>
          )}

          {nutrition.data && !todayMeals && (
            <Card
              caption={`Nutrición · ${DAY_TYPE_LABELS_ES[nutrition.data.dayType]}`}
              title={`${nutrition.data.totals.calories} / ${nutrition.data.target?.calories ?? '—'} kcal`}
            >
              <ProgressBar label="Proteína" value={nutrition.data.totals.proteinG} target={nutrition.data.target?.proteinG ?? null} unit="g" />
              <BigButton label="Registrar comida" variant="secondary" onPress={() => router.push('/nutrition')} />
            </Card>
          )}

          {!!nutrition.data?.supplements.length && (
            <Card
              caption="Suplementos de hoy"
              title={`${nutrition.data.supplements.filter((s) => s.taken).length} de ${nutrition.data.supplements.length} tomados`}
            >
              {nutrition.data.supplements.map((s) => (
                <CheckRow
                  key={s.id}
                  label={s.name}
                  detail={`${s.dose} · ${s.timeOfDay}`}
                  checked={s.taken}
                  disabled={toggleSupplement.isPending}
                  onToggle={() => toggleSupplement.mutate({ id: s.id, taken: !s.taken })}
                />
              ))}
            </Card>
          )}
        </Columns>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '800', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.sm },
  banner: {
    backgroundColor: colors.successSurface,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  bannerTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
  bannerText: { color: colors.textMuted, fontSize: fontSize.sm },
  focus: { color: colors.text, fontSize: fontSize.md, lineHeight: 24 },
  blocks: { gap: spacing.sm },
  blockLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  blockEmoji: { fontSize: 18, width: 26, textAlign: 'center' },
  blockTitle: { color: colors.text, fontSize: fontSize.md, fontWeight: '600', flex: 1 },
});
