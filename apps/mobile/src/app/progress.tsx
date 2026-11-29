import { formatInt } from '@fitplan/shared';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  formatShortDateEs,
  MEASUREMENT_FIELDS,
  MEASUREMENT_LABELS_ES,
  measurementSchema,
  todayIso,
  type MeasurementField,
} from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { Chips, SmallButton } from '@/components/ui/chips';
import { DateNav } from '@/components/ui/date-nav';
import { FormError } from '@/components/ui/form-error';
import { PageHeader } from '@/components/ui/page-header';
import { QueryState } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import {
  useDeleteMeasurement,
  useProgress,
  useSaveMeasurement,
  useWorkoutHistory,
} from '@/features/fitness/api';
import { formatNumber, parseNumberInput } from '@/features/fitness/format';
import { WeightChart } from '@/features/fitness/weight-chart';
import { colors, fontSize, radius, spacing } from '@/theme';

type FormState = Record<MeasurementField, string>;
const emptyForm = Object.fromEntries(MEASUREMENT_FIELDS.map((f) => [f, ''])) as FormState;
const CHART_FIELDS: MeasurementField[] = ['weightKg', 'waistCm', 'bodyFatPct'];

export default function ProgressScreen() {
  const [date, setDate] = useState(todayIso);
  const [chartField, setChartField] = useState<MeasurementField>('weightKg');
  const progress = useProgress();
  const history = useWorkoutHistory();
  const save = useSaveMeasurement();
  const remove = useDeleteMeasurement();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<MeasurementField, string>>>({});
  const [saved, setSaved] = useState(false);

  const existing = progress.data?.measurements.find((m) => m.date === date);
  const existingKey = existing ? JSON.stringify(existing) : '';

  // Al cambiar de fecha (o al recargar datos), mostramos lo que ya registraste ese día.
  useEffect(() => {
    const current = existingKey ? (JSON.parse(existingKey) as typeof existing) : undefined;
    setForm(
      Object.fromEntries(
        MEASUREMENT_FIELDS.map((f) => [f, current?.[f] != null ? formatNumber(current[f], 2) : '']),
      ) as FormState,
    );
  }, [date, existingKey]);

  useEffect(() => {
    setErrors({});
    setSaved(false);
  }, [date]);

  const submit = () => {
    const values: Record<string, number | null> = {};
    const next: typeof errors = {};
    for (const f of MEASUREMENT_FIELDS) {
      const n = parseNumberInput(form[f]);
      if (Number.isNaN(n)) next[f] = 'Número inválido';
      values[f] = n;
    }
    const parsed = measurementSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) next[issue.path[0] as MeasurementField] ??= issue.message;
    }
    setErrors(next);
    if (Object.keys(next).length || !parsed.success) return;
    save.mutate({ date, ...parsed.data }, { onSuccess: () => setSaved(true) });
  };

  const summary = progress.data?.summary;
  const points =
    progress.data?.measurements
      .filter((m) => m[chartField] !== null)
      .map((m) => ({ date: m.date, value: m[chartField] as number })) ?? [];

  return (
    <Screen>
      <PageHeader back caption="Seguimiento" title="Progreso" subtitle="Juzga por el promedio semanal del peso y la cintura, no por un pesaje suelto." />

      <QueryState isLoading={progress.isLoading} error={progress.error} onRetry={() => void progress.refetch()} />

      {summary && (
        <View style={styles.stats}>
          <Stat label="Inicio" value={summary.startWeightKg} unit="kg" />
          <Stat label="Actual" value={summary.currentWeightKg} unit="kg" />
          <Stat
            label="Cambio"
            value={summary.changeKg}
            unit="kg"
            signed
            tone={summary.changeKg === null ? undefined : summary.changeKg <= 0 ? 'good' : 'bad'}
          />
        </View>
      )}

      {progress.data && (
        <Card title="Evolución">
          <Chips
            options={CHART_FIELDS.map((f) => ({ value: f, label: MEASUREMENT_LABELS_ES[f].split(' (')[0]! }))}
            value={chartField}
            onChange={setChartField}
          />
          <WeightChart points={points} unit={chartField === 'bodyFatPct' ? '%' : chartField === 'weightKg' ? 'kg' : 'cm'} />
        </Card>
      )}

      <Card title="Registrar medidas">
        <DateNav date={date} onChange={setDate} />
        <FormError message={save.error?.message ?? remove.error?.message} />
        <View style={styles.grid}>
          {MEASUREMENT_FIELDS.map((f) => (
            <View key={f} style={[styles.gridItem, f === 'weightKg' && styles.gridFull]}>
              <TextField
                label={MEASUREMENT_LABELS_ES[f]}
                keyboardType="decimal-pad"
                placeholder="—"
                testID={`measure-${f}`}
                value={form[f]}
                onChangeText={(text) => {
                  setSaved(false);
                  setForm((prev) => ({ ...prev, [f]: text }));
                }}
                error={errors[f]}
              />
            </View>
          ))}
        </View>
        {saved && <Text style={styles.saved}>Guardado ✓</Text>}
        <BigButton testID="measure-save" label={existing ? 'Actualizar' : 'Guardar'} onPress={submit} loading={save.isPending} />
        {existing && (
          <SmallButton label="Borrar registro de este día" tone="danger" onPress={() => remove.mutate(date)} />
        )}
      </Card>

      {!!progress.data?.measurements.length && (
        <Card title="Historial de medidas">
          {[...progress.data.measurements].reverse().slice(0, 20).map((m) => (
            <Pressable
              key={m.date}
              accessibilityRole="button"
              accessibilityLabel={`Editar medidas del ${formatShortDateEs(m.date)}`}
              onPress={() => setDate(m.date)}
              style={({ pressed }) => [styles.historyRow, m.date === date && styles.historySelected, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.historyDate}>{formatShortDateEs(m.date)}</Text>
              <Text style={styles.historyValues}>
                {[
                  m.weightKg !== null ? `${formatNumber(m.weightKg, 2)} kg` : null,
                  m.waistCm !== null ? `cintura ${formatNumber(m.waistCm)}` : null,
                  m.bodyFatPct !== null ? `${formatNumber(m.bodyFatPct)} %` : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Otras medidas'}
              </Text>
            </Pressable>
          ))}
        </Card>
      )}

      <Card title="Entrenos recientes">
        <QueryState isLoading={history.isLoading} error={history.error} onRetry={() => void history.refetch()} />
        {history.data?.length === 0 && <Muted>Aún no registraste entrenos.</Muted>}
        {history.data?.map((w) => (
          <Pressable
            key={w.date}
            accessibilityRole="button"
            accessibilityLabel={`Ver entreno del ${formatShortDateEs(w.date)}`}
            onPress={() => router.push({ pathname: '/workout/[date]', params: { date: w.date } })}
            style={({ pressed }) => [styles.historyRow, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.historyDate}>
              {w.completedAt ? '✓ ' : ''}
              {formatShortDateEs(w.date)}
            </Text>
            <Text style={styles.historyValues}>
              {w.title ?? 'Entreno'} · {w.setsDone} series · {formatInt(w.volumeKg)} kg
            </Text>
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

function Stat({
  label,
  value,
  unit,
  signed,
  tone,
}: {
  label: string;
  value: number | null;
  unit: string;
  signed?: boolean;
  tone?: 'good' | 'bad';
}) {
  const text = value === null ? '—' : `${signed && value > 0 ? '+' : ''}${formatNumber(value, 2)}`;
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          tone === 'good' && { color: colors.primary },
          tone === 'bad' && { color: colors.danger },
        ]}
      >
        {text}
        {value !== null && <Text style={styles.statUnit}> {unit}</Text>}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  statLabel: { color: colors.textMuted, fontSize: 13, fontWeight: '700', textTransform: 'uppercase' },
  statValue: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statUnit: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  gridItem: { flexBasis: '45%', flexGrow: 1, minWidth: 0 },
  gridFull: { flexBasis: '100%' },
  saved: { color: colors.primary, fontSize: fontSize.md, fontWeight: '700', textAlign: 'center' },
  historyRow: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 2,
  },
  historySelected: { backgroundColor: colors.surfaceRaised },
  historyDate: { color: colors.text, fontSize: fontSize.md, fontWeight: '700', textTransform: 'capitalize' },
  historyValues: { color: colors.textMuted, fontSize: fontSize.sm },
});
