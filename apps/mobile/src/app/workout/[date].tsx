import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatShortDateEs, isoDateSchema, todayIso, type ExerciseView } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { CheckRow } from '@/components/ui/check-row';
import { SmallButton } from '@/components/ui/chips';
import { FormError } from '@/components/ui/form-error';
import { ProgressBar } from '@/components/ui/progress-bar';
import { QueryState } from '@/components/ui/query-state';
import { ExerciseDetail } from '@/features/fitness/exercise-detail';
import { Screen } from '@/components/ui/screen';
import { useCompleteWorkout, useSetBlockDone, useUpsertSet, useWorkout } from '@/features/fitness/api';
import { describeCardioBlock, formatNumber, formatSeconds } from '@/features/fitness/format';
import { RestTimer } from '@/features/fitness/rest-timer';
import { SetRow } from '@/features/fitness/set-row';
import { colors, fontSize, spacing } from '@/theme';

export default function WorkoutScreen() {
  const params = useLocalSearchParams<{ date: string }>();
  const date = isoDateSchema.safeParse(params.date).success ? params.date : todayIso();

  const workout = useWorkout(date);
  const upsertSet = useUpsertSet(date);
  const setBlockDone = useSetBlockDone(date);
  const complete = useCompleteWorkout(date);
  const [rest, setRest] = useState<{ endsAt: number; name: string } | null>(null);
  const [detail, setDetail] = useState<ExerciseView | null>(null);

  const data = workout.data;
  const workoutDay = data?.day.workoutDay;
  const completed = !!data?.session?.completedAt;
  // Avance: series hechas + bloques de calentamiento/cardio/movilidad hechos.
  const exercises = workoutDay?.blocks.flatMap((b) => b.exercises) ?? [];
  const otherBlocks = workoutDay?.blocks.filter((b) => b.type !== 'WEIGHTS') ?? [];
  const totalItems = exercises.reduce((sum, e) => sum + (e.sets ?? 3), 0) + otherBlocks.length;
  const doneItems =
    (data?.sets.filter((s) => s.done).length ?? 0) +
    otherBlocks.filter((b) => data?.doneBlockIds.includes(b.id)).length;
  const mutationError = upsertSet.error ?? setBlockDone.error ?? complete.error;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/' as Href));

  return (
    <Screen>
      <View style={styles.header}>
        <SmallButton label="‹ Volver" onPress={goBack} />
        <Text style={styles.caption}>
          {formatShortDateEs(date)}
          {data?.day.week ? ` · Semana ${data.day.week} · ${data.day.mesocycle?.name}` : ''}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {workoutDay ? workoutDay.title : 'Entreno'}
        </Text>
        {data?.day.planWeek && (
          <Text style={styles.weekInfo}>
            {data.day.planWeek.phase} · series {data.day.planWeek.setsLabel} · RIR {data.day.planWeek.rir}
          </Text>
        )}
        {!!workoutDay?.notes && <Muted>{workoutDay.notes}</Muted>}
        {data && !data.day.week && data.day.plan && (
          <Muted>Esta fecha está fuera de las 12 semanas: verás los ejercicios sin series asignadas.</Muted>
        )}
      </View>

      <QueryState isLoading={workout.isLoading} error={workout.error} onRetry={() => void workout.refetch()} />
      <FormError message={mutationError?.message} />

      {completed && (
        <View style={styles.doneBanner} accessibilityRole="alert">
          <Text style={styles.doneTitle}>✓ Rutina completada</Text>
          <Text style={styles.doneText}>
            ¡Bien hecho! Quedó registrada en tu semana. Si quieres corregir algo, toca "Reabrir rutina".
          </Text>
        </View>
      )}

      {data && workoutDay && (
        <ProgressBar label="Avance de la rutina" value={doneItems} target={totalItems} unit="" />
      )}

      <RestTimer endsAt={rest?.endsAt ?? null} exerciseName={rest?.name ?? null} onDismiss={() => setRest(null)} />

      {data && !workoutDay && <Muted>No hay entreno planificado para este día.</Muted>}

      {workoutDay?.blocks.map((block) => {
        if (block.type !== 'WEIGHTS') {
          const { title, detail } = describeCardioBlock(block);
          const done = data!.doneBlockIds.includes(block.id);
          return (
            <CheckRow
              key={block.id}
              testID={`block-${block.order}`}
              label={title}
              detail={detail}
              checked={done}
              disabled={setBlockDone.isPending}
              onToggle={() => setBlockDone.mutate({ blockId: block.id, done: !done })}
            />
          );
        }
        return block.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            date={date}
            saving={upsertSet.isPending}
            onSetSaved={(values, setNumber) =>
              upsertSet.mutate(
                { exerciseId: exercise.id, setNumber, ...values },
                {
                  onSuccess: (saved) => {
                    if (saved.done) setRest({ endsAt: Date.now() + exercise.restSeconds * 1000, name: exercise.name });
                  },
                },
              )
            }
            data={data!}
            onDetail={() => setDetail(exercise)}
          />
        ));
      })}

      <ExerciseDetail exercise={detail} onClose={() => setDetail(null)} />

      {workoutDay && (
        <BigButton
          testID="complete-workout"
          label={completed ? 'Reabrir rutina' : '✓ Terminar rutina'}
          variant={completed ? 'secondary' : 'primary'}
          loading={complete.isPending}
          onPress={() =>
            complete.mutate(
              { completed: !completed },
            )
          }
        />
      )}
    </Screen>
  );
}

function ExerciseCard({
  exercise,
  data,
  saving,
  onSetSaved,
  onDetail,
}: {
  exercise: ExerciseView;
  date: string;
  data: NonNullable<ReturnType<typeof useWorkout>['data']>;
  saving: boolean;
  onSetSaved: (values: { weightKg: number | null; reps: number | null; done: boolean }, setNumber: number) => void;
  onDetail: () => void;
}) {
  const previous = data.previous[exercise.id];
  const logged = data.sets.filter((s) => s.exerciseId === exercise.id);
  // Mostramos las series del plan, o más si ya registraste extra.
  const setCount = Math.max(exercise.sets ?? 3, ...logged.map((s) => s.setNumber));
  const [extra, setExtra] = useState(0);
  const total = setCount + extra;
  const doneCount = logged.filter((s) => s.done).length;

  return (
    <Card
      caption={`${doneCount}/${total} series${doneCount >= total ? ' · ✓ hecho' : ''}`}
      title={exercise.name}
      highlight={doneCount >= total}
      right={<SmallButton testID={`detail-${exercise.order}`} label="ℹ Detalle" onPress={onDetail} />}
    >
      <Muted>
        {exercise.sets ? `${exercise.sets} × ${exercise.reps}` : 'Series libres'} · descanso{' '}
        {exercise.restLabel ?? formatSeconds(exercise.restSeconds)}
        {exercise.tempo ? ` · tempo ${exercise.tempo}` : ''}
        {exercise.alternative ? `\nAlternativa: ${exercise.alternative}` : ''}
      </Muted>
      {previous && (
        <Text style={styles.previous}>
          Última vez ({formatShortDateEs(previous.date)}):{' '}
          {previous.sets.map((s) => `${formatNumber(s.weightKg, 2)}×${s.reps ?? '—'}`).join('  ')}
        </Text>
      )}
      {Array.from({ length: total }, (_, i) => i + 1).map((setNumber) => (
        <SetRow
          key={setNumber}
          setNumber={setNumber}
          logged={logged.find((s) => s.setNumber === setNumber)}
          previous={previous?.sets.find((s) => s.setNumber === setNumber) ?? previous?.sets.at(-1)}
          targetReps={exercise.reps}
          saving={saving}
          onSave={(values) => onSetSaved(values, setNumber)}
        />
      ))}
      {total < 20 && <SmallButton label="+ Agregar serie" onPress={() => setExtra((n) => n + 1)} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, alignItems: 'flex-start' },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  previous: { color: colors.focus, fontSize: fontSize.sm, fontWeight: '600' },
  weekInfo: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700' },
  doneBanner: { backgroundColor: colors.successSurface, borderColor: colors.primary, borderWidth: 2, borderRadius: 20, padding: spacing.md, gap: 4 },
  doneTitle: { color: colors.primary, fontSize: fontSize.lg, fontWeight: '900' },
  doneText: { color: colors.text, fontSize: fontSize.sm },
});
