import { formatInt } from '@fitplan/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  addDaysIso,
  DAY_TYPE_LABELS_ES,
  DAY_TYPES,
  foodEntrySchema,
  isoWeekday,
  todayIso,
  type DayType,
  type MealDayView,
} from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { CheckRow } from '@/components/ui/check-row';
import { Chips, SmallButton } from '@/components/ui/chips';
import { DateNav } from '@/components/ui/date-nav';
import { FormError } from '@/components/ui/form-error';
import { PageHeader } from '@/components/ui/page-header';
import { ProgressBar } from '@/components/ui/progress-bar';
import { QueryState } from '@/components/ui/query-state';
import { Columns, Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import {
  useAddFood,
  useDeleteFood,
  useNutrition,
  useSetDayType,
  useSetSupplementTaken,
} from '@/features/fitness/api';
import { parseNumberInput } from '@/features/fitness/format';
import { useMeals } from '@/features/program/api';
import { MealList } from '@/features/program/meal-list';
import { colors, fontSize, radius, spacing } from '@/theme';

type View_ = 'day' | 'week';

export default function MealsScreen() {
  const [date, setDate] = useState(todayIso);
  const [mode, setMode] = useState<View_>('day');
  const meals = useMeals();
  const hasMenu = !!meals.data?.length;

  return (
    <Screen wide>
      <PageHeader
        caption="Comidas"
        title={hasMenu ? 'Tu plan de alimentación' : 'Nutrición'}
        subtitle={hasMenu ? 'Pesos en cocido salvo que diga crudo. Totales aproximados (± 5 %).' : undefined}
      />
      {hasMenu && (
        <Chips
          options={[
            { value: 'day', label: '📅 Día' },
            { value: 'week', label: '🗓️ Semana completa' },
          ]}
          value={mode}
          onChange={(v) => setMode(v as View_)}
        />
      )}
      {mode === 'week' && meals.data ? (
        <WeekMenu days={meals.data} onPickDay={(weekday) => {
          const today = todayIso();
          setDate(addDaysIso(today, weekday - isoWeekday(today)));
          setMode('day');
        }} />
      ) : (
        <DayView date={date} onDate={setDate} mealDay={meals.data?.find((m) => m.weekday === isoWeekday(date))} />
      )}
    </Screen>
  );
}

function WeekMenu({ days, onPickDay }: { days: MealDayView[]; onPickDay: (weekday: number) => void }) {
  const todayWeekday = isoWeekday(todayIso());
  return (
    <Columns>
      {days.map((d) => (
        <Card
          key={d.weekday}
          caption={`${DAY_TYPE_LABELS_ES[d.dayType]}${d.weekday === todayWeekday ? ' · hoy' : ''}`}
          title={d.label}
          highlight={d.weekday === todayWeekday}
          right={<Text style={styles.total}>{formatInt(d.calories)} kcal{'\n'}{d.proteinG} g P</Text>}
        >
          {d.meals.map((m) => (
            <View key={m.order} style={styles.weekMeal}>
              <Text style={styles.weekMealName}>
                {m.time} · {m.name}
              </Text>
              <Text style={styles.weekMealText}>{m.description}</Text>
            </View>
          ))}
          <SmallButton label="Ver este día" onPress={() => onPickDay(d.weekday)} />
        </Card>
      ))}
    </Columns>
  );
}

function DayView({ date, onDate, mealDay }: { date: string; onDate: (d: string) => void; mealDay?: MealDayView }) {
  const nutrition = useNutrition(date);
  const setDayType = useSetDayType(date);
  const toggleSupplement = useSetSupplementTaken(date);
  const data = nutrition.data;

  return (
    <>
      <DateNav date={date} onChange={onDate} />
      <QueryState isLoading={nutrition.isLoading} error={nutrition.error} onRetry={() => void nutrition.refetch()} />

      {data && (
        <Columns>
          {mealDay && (
            <Card
              caption={`${mealDay.label}`}
              title={`${formatInt(mealDay.calories)} kcal · ${mealDay.proteinG} g proteína`}
            >
              <MealList mealDay={mealDay} date={date} />
              <Muted>
                Ensalada y verduras sin límite real. Ají casero 1 cda (~40 kcal) permitido en cualquier comida.
              </Muted>
              <View style={styles.links}>
                <SmallButton label="🔁 Intercambios" onPress={() => router.push({ pathname: '/guide/[id]', params: { id: 'intercambios' } })} />
                <SmallButton label="⚡ Pre y post entreno" onPress={() => router.push({ pathname: '/guide/[id]', params: { id: 'pre-post' } })} />
                <SmallButton label="🍺 Alcohol y comer fuera" onPress={() => router.push({ pathname: '/guide/[id]', params: { id: 'alimentacion' } })} />
              </View>
            </Card>
          )}

          <Card caption={data.mesocycleName ? `Objetivo · ${data.mesocycleName}` : 'Objetivo del día'} title={`Día de ${DAY_TYPE_LABELS_ES[data.dayType].toLowerCase()}`}>
            {data.target ? (
              <>
                <MacroRow label="Calorías" value={`${formatInt(data.target.calories)} kcal`} />
                <MacroRow label="Proteína" value={`${data.target.proteinG} g`} />
                <MacroRow label="Carbohidratos" value={`${data.target.carbsG} g`} />
                <MacroRow label="Grasas" value={`${data.target.fatG} g`} />
              </>
            ) : (
              <Muted>Sin objetivo para este tipo de día.</Muted>
            )}
            <Text style={styles.subTitle}>Cambiar tipo de día</Text>
            <Chips
              options={DAY_TYPES.filter((t) => t !== 'REFEED' || !mealDay).map((t) => ({ value: t, label: DAY_TYPE_LABELS_ES[t] }))}
              value={data.dayType}
              onChange={(t: DayType) => setDayType.mutate(t)}
            />
            {data.dayTypeOverridden && (
              <SmallButton label="Volver al tipo de día del plan" onPress={() => setDayType.mutate(null)} />
            )}
            {mealDay && <Muted>Si un sábado no haces pesas, cómelo como día de descanso.</Muted>}
          </Card>

          {!!data.supplements.length && (
            <Card
              title="Suplementos"
              caption={`${data.supplements.filter((s) => s.taken).length} de ${data.supplements.length} tomados`}
              right={<SmallButton label="Gestionar" onPress={() => router.push('/supplements')} />}
            >
              {data.supplements.map((s) => (
                <CheckRow
                  key={s.id}
                  label={s.name}
                  detail={`${s.dose} · ${s.timeOfDay}${s.notes ? ` · ${s.notes}` : ''}`}
                  checked={s.taken}
                  disabled={toggleSupplement.isPending}
                  onToggle={() => toggleSupplement.mutate({ id: s.id, taken: !s.taken })}
                />
              ))}
            </Card>
          )}

          <ExtraFood date={date} hasMenu={!!mealDay} />
        </Columns>
      )}
    </>
  );
}

function MacroRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.macroRow}>
      <Text style={styles.macroLabel}>{label}</Text>
      <Text style={styles.macroValue}>{value}</Text>
    </View>
  );
}

const emptyForm = { name: '', calories: '', proteinG: '', carbsG: '', fatG: '' };
type FormState = typeof emptyForm;

/** Registro libre de comidas (lo que comiste fuera del menú) con kcal y macros. */
function ExtraFood({ date, hasMenu }: { date: string; hasMenu: boolean }) {
  const nutrition = useNutrition(date);
  const addFood = useAddFood(date);
  const deleteFood = useDeleteFood(date);
  const [open, setOpen] = useState(!hasMenu);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const data = nutrition.data;
  if (!data) return null;

  const submit = () => {
    const toInt = (v: string) => {
      const n = parseNumberInput(v);
      return n === null ? undefined : n;
    };
    const parsed = foodEntrySchema.safeParse({
      name: form.name,
      calories: toInt(form.calories) ?? Number.NaN,
      proteinG: toInt(form.proteinG),
      carbsG: toInt(form.carbsG),
      fatG: toInt(form.fatG),
    });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormState;
        next[field] ??= field === 'name' ? issue.message : 'Número entero válido';
      }
      setErrors(next);
      return;
    }
    setErrors({});
    addFood.mutate(parsed.data, { onSuccess: () => setForm(emptyForm) });
  };

  const field = (key: keyof FormState) => ({
    value: form[key],
    onChangeText: (text: string) => setForm((f) => ({ ...f, [key]: text })),
    error: errors[key],
  });

  return (
    <Card
      title={hasMenu ? 'Comí algo diferente' : 'Registro de comidas'}
      caption={data.entries.length ? `${data.totals.calories} kcal registradas` : 'Opcional'}
      right={hasMenu ? <SmallButton label={open ? 'Cerrar' : 'Abrir'} onPress={() => setOpen((o) => !o)} /> : undefined}
    >
      {open && (
        <>
          {data.target && (
            <>
              <ProgressBar label="Calorías registradas" value={data.totals.calories} target={data.target.calories} unit="kcal" />
              <ProgressBar label="Proteína registrada" value={data.totals.proteinG} target={data.target.proteinG} unit="g" />
            </>
          )}
          <FormError message={addFood.error?.message} />
          <TextField label="Qué comiste" placeholder="Ej. Menú: pollo a la plancha con arroz" testID="food-name" {...field('name')} />
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <TextField label="kcal" keyboardType="number-pad" placeholder="0" testID="food-kcal" {...field('calories')} />
            </View>
            <View style={styles.gridItem}>
              <TextField label="Proteína g" keyboardType="number-pad" placeholder="0" {...field('proteinG')} />
            </View>
          </View>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <TextField label="Carbos g" keyboardType="number-pad" placeholder="0" {...field('carbsG')} />
            </View>
            <View style={styles.gridItem}>
              <TextField label="Grasa g" keyboardType="number-pad" placeholder="0" {...field('fatG')} />
            </View>
          </View>
          <BigButton testID="food-add" label="Agregar" onPress={submit} loading={addFood.isPending} />
        </>
      )}
      {data.entries.map((entry) => (
        <View key={entry.id} style={styles.entry}>
          <View style={{ flex: 1 }}>
            <Text style={styles.entryName}>{entry.name}</Text>
            <Text style={styles.entryMeta}>
              {entry.calories} kcal · P {entry.proteinG} · C {entry.carbsG} · G {entry.fatG}
            </Text>
          </View>
          <SmallButton label="Borrar" tone="danger" disabled={deleteFood.isPending} onPress={() => deleteFood.mutate(entry.id)} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  total: { color: colors.primary, fontSize: 14, fontWeight: '800', textAlign: 'right' },
  weekMeal: { gap: 2, paddingVertical: spacing.xs, borderBottomWidth: 1, borderBottomColor: colors.border },
  weekMealName: { color: colors.text, fontSize: 15, fontWeight: '800' },
  weekMealText: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  subTitle: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700', marginTop: spacing.sm },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
  },
  macroLabel: { color: colors.textMuted, fontSize: fontSize.md },
  macroValue: { color: colors.text, fontSize: fontSize.md, fontWeight: '800', fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', gap: spacing.md },
  gridItem: { flex: 1, minWidth: 0 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  entryName: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  entryMeta: { color: colors.textMuted, fontSize: 13 },
});
