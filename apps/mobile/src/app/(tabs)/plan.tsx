import { formatInt } from '@fitplan/shared';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import {
  DAY_TYPE_LABELS_ES,
  formatShortDateEs,
  isoWeekday,
  setsForWeek,
  todayIso,
  WEEKDAY_LABELS_ES,
  type PlanOverview,
} from '@fitplan/shared';
import { Card, Muted } from '@/components/ui/card';
import { SmallButton } from '@/components/ui/chips';
import { PageHeader } from '@/components/ui/page-header';
import { QueryState } from '@/components/ui/query-state';
import { Columns, Screen } from '@/components/ui/screen';
import { StatPills } from '@/components/ui/stat-pills';
import { BigButton } from '@/components/ui/big-button';
import { useAuth } from '@/features/auth/auth-provider';
import { usePlan, useWorkoutHistory } from '@/features/fitness/api';
import { ExerciseDetail } from '@/features/fitness/exercise-detail';
import { mondayFor, STATUS_INFO, weekStates } from '@/features/fitness/week-status';
import { WeekStrip } from '@/features/fitness/week-strip';
import { CreatePlanCard } from '@/features/fitness/create-plan-card';
import { BLOCK_EMOJI, describeCardioBlock, formatSeconds } from '@/features/fitness/format';
import { ApiError } from '@/lib/api-client';
import { colors, fontSize, radius, spacing } from '@/theme';

const WEEK_CHIP = 58;

export default function TrainingScreen() {
  const plan = usePlan();
  const data = plan.data;
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const week = selectedWeek ?? data?.currentWeek ?? 1;
  const { logout } = useAuth();

  return (
    <Screen wide>
      <PageHeader
        caption="Entreno"
        title={data?.plan.name ?? 'Tu rutina'}
        subtitle={data ? subtitleFor(data) : undefined}
        right={<SmallButton testID="training-logout" label="⎋ Cerrar sesión" tone="danger" onPress={() => void logout()} />}
      />

      {plan.error instanceof ApiError && plan.error.status === 404 ? (
        <CreatePlanCard />
      ) : (
        <QueryState isLoading={plan.isLoading} error={plan.error} onRetry={() => void plan.refetch()} />
      )}

      {data && <PlanBody data={data} week={week} onWeek={setSelectedWeek} />}
    </Screen>
  );
}

function subtitleFor(data: PlanOverview) {
  return data.currentWeek
    ? `Estás en la semana ${data.currentWeek} de ${data.plan.weeks}`
    : `Empieza el ${new Date(`${data.plan.startDate}T00:00:00Z`).toLocaleDateString('es-PE', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })}`;
}

function PlanBody({ data, week, onWeek }: { data: PlanOverview; week: number; onWeek: (w: number) => void }) {
  const planWeek = data.weeks.find((w) => w.week === week) ?? null;
  const meso = data.mesocycles.find((m) => week >= m.startWeek && week <= m.endWeek);
  const todayWeekday = isoWeekday(todayIso());
  const scrollRef = useRef<ScrollViewInstance>(null);
  const history = useWorkoutHistory();
  const states = weekStates(data, mondayFor(data, week), history.data);
  const [detail, setDetail] = useState<{ name: string; tempo: string | null; restLabel: string | null; alternative: string | null } | null>(null);

  // Lleva la semana elegida a la vista (en el celular solo caben ~5 semanas).
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: Math.max(0, (week - 3) * (WEEK_CHIP + spacing.sm)), animated: true });
  }, [week]);

  return (
    <>
      <ScrollView ref={scrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weeks}>
        {Array.from({ length: data.plan.weeks }, (_, i) => i + 1).map((w) => {
          const selected = w === week;
          const isCurrent = w === data.currentWeek;
          const phase = data.weeks.find((x) => x.week === w)?.phase ?? '';
          const deload = phase.startsWith('Descarga');
          return (
            <Pressable
              key={w}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`Semana ${w}${phase ? `, ${phase}` : ''}`}
              onPress={() => onWeek(w)}
              style={[styles.weekChip, selected && styles.weekChipSelected, isCurrent && !selected && styles.weekChipCurrent]}
            >
              <Text style={[styles.weekLabel, selected && styles.weekLabelSelected]}>S{w}</Text>
              {deload && <Text style={[styles.weekTag, selected && styles.weekLabelSelected]}>desc.</Text>}
            </Pressable>
          );
        })}
      </ScrollView>

      <Card title={`Semana ${week}: tu avance`} caption="Toca un día para registrar lo que haces">
        <WeekStrip days={states} />
      </Card>

      <Columns>
        <Card
          caption={`Semana ${week}${week === data.currentWeek ? ' · actual' : ''}${meso ? ` · ${meso.name}` : ''}`}
          title={planWeek?.phase ?? meso?.name ?? `Semana ${week}`}
          highlight={week === data.currentWeek}
        >
          {planWeek ? (
            <>
              <StatPills
                items={[
                  { label: 'Series', value: planWeek.setsLabel.split(' ')[0]! },
                  { label: 'RIR', value: planWeek.rir },
                  ...(planWeek.stepsGoal ? [{ label: 'Pasos/día', value: formatInt(planWeek.stepsGoal) }] : []),
                  ...(planWeek.zone2Min ? [{ label: 'Zona 2 (min)', value: String(planWeek.zone2Min) }] : []),
                ]}
              />
              <Text style={styles.focus}>🎯 {planWeek.focus}</Text>
              <Muted>Series por ejercicio: {planWeek.setsLabel}.</Muted>
            </>
          ) : (
            !!meso?.notes && <Muted>{meso.notes}</Muted>
          )}
          {meso?.notes && planWeek && <Muted>{meso.notes}</Muted>}
          <SmallButton label="Cómo leer: RIR, tempo y progresión" onPress={() => router.push({ pathname: '/guide/[id]', params: { id: 'progresion' } })} />
        </Card>

        {meso && (
          <Card caption="Nutrición de esta fase" title="Calorías y macros por día">
            {meso.nutritionTargets.map((t) => (
              <View key={t.dayType} style={styles.macroRow}>
                <Text style={styles.macroDay}>{DAY_TYPE_LABELS_ES[t.dayType]}</Text>
                <Text style={styles.macroValues}>
                  {formatInt(t.calories)} kcal · P {t.proteinG} · C {t.carbsG} · G {t.fatG}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {data.days.map((day) => {
          const state = states.find((s) => s.weekday === day.weekday)!;
          const info = STATUS_INFO[state.status];
          return (
          <Card
            key={day.id}
            caption={`${WEEKDAY_LABELS_ES[day.weekday]} ${formatShortDateEs(state.date).split(' ').slice(1).join(' ')}${day.weekday === todayWeekday ? ' · hoy' : ''} · ${DAY_TYPE_LABELS_ES[day.dayType]}`}
            title={`${day.title}${day.variant ? ` (${day.variant})` : ''}`}
            highlight={state.status === 'done'}
            right={
              <Text style={[styles.statusBadge, { color: info.color, borderColor: info.color }]}>
                {info.icon} {info.label}
              </Text>
            }
          >
            <BigButton
              testID={`open-day-${day.weekday}`}
              label={state.status === 'done' ? '✓ Ver lo que hice' : state.status === 'partial' ? 'Continuar registro' : 'Abrir y registrar'}
              variant={state.status === 'done' ? 'secondary' : 'primary'}
              onPress={() => router.push({ pathname: '/workout/[date]', params: { date: state.date } })}
            />
            {!!day.notes && <Muted>{day.notes}</Muted>}
            {day.blocks.map((block) =>
              block.type === 'WEIGHTS' ? (
                <View key={block.id} style={styles.exercises}>
                  {block.exercises.map((e) => {
                    const p = e.prescriptions.find((x) => x.mesocycleOrder === meso?.order);
                    const sets = p ? setsForWeek(p.sets, e.order, planWeek) : null;
                    return (
                      <View key={e.id} style={styles.exercise}>
                        <Text style={styles.exerciseIndex}>{e.order}</Text>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={styles.exerciseName}>{e.name}</Text>
                          <Text style={styles.exerciseMeta}>
                            Descanso {e.restLabel ?? formatSeconds(e.restSeconds)}
                            {e.tempo ? ` · tempo ${e.tempo}` : ''}
                          </Text>
                          {!!e.alternative && <Text style={styles.alternative}>↺ {e.alternative}</Text>}
                        </View>
                        <View style={styles.rightCol}>
                          <Text style={styles.prescription}>{p ? `${sets}×${p.reps}` : '—'}</Text>
                          <SmallButton label="Detalle" onPress={() => setDetail(e)} />
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View key={block.id} style={styles.cardioBlock}>
                  <Text style={styles.exerciseName}>
                    {BLOCK_EMOJI[block.type] ?? '•'} {describeCardioBlock(block).title}
                  </Text>
                  <Text style={styles.exerciseMeta}>{describeCardioBlock(block).detail}</Text>
                </View>
              ),
            )}
          </Card>
          );
        })}
      </Columns>
      <ExerciseDetail exercise={detail} onClose={() => setDetail(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  weeks: { gap: spacing.sm, paddingVertical: spacing.xs },
  weekChip: {
    width: WEEK_CHIP,
    height: WEEK_CHIP,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  weekChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  weekChipCurrent: { borderColor: colors.primary, borderWidth: 2 },
  weekLabel: { color: colors.text, fontSize: fontSize.md, fontWeight: '900' },
  weekLabelSelected: { color: colors.onPrimary },
  weekTag: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  focus: { color: colors.text, fontSize: fontSize.md, lineHeight: 24 },
  macroRow: { gap: 2, paddingVertical: spacing.xs, borderBottomWidth: 1, borderBottomColor: colors.border },
  macroDay: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
  macroValues: { color: colors.textMuted, fontSize: fontSize.sm, fontVariant: ['tabular-nums'] },
  exercises: { gap: spacing.md },
  exercise: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  exerciseIndex: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceRaised,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 26,
    overflow: 'hidden',
  },
  exerciseName: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  exerciseMeta: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  alternative: { color: colors.focus, fontSize: 13, lineHeight: 19 },
  rightCol: { alignItems: 'flex-end', gap: 6 },
  statusBadge: { fontSize: 12, fontWeight: '800', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
  prescription: { color: colors.primary, fontSize: fontSize.md, fontWeight: '900', fontVariant: ['tabular-nums'], textAlign: 'right', maxWidth: 130 },
  cardioBlock: { gap: 4, backgroundColor: colors.surfaceRaised, borderRadius: radius.md, padding: spacing.md },
});
