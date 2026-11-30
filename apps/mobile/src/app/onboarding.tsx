// "Completa tu perfil": con estos datos la API arma el plan personalizado
// (rutina en casa, calorías, menú, compras y guía), igual que el plan de Richard.
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  ACTIVITY_LABELS_ES,
  ACTIVITY_LEVELS,
  EQUIPMENT,
  EQUIPMENT_LABELS_ES,
  GOAL_LABELS_ES,
  GOALS,
  INJURIES,
  INJURY_LABELS_ES,
  onboardingSchema,
  SEX_LABELS_ES,
  SEXES,
} from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { Chips, MultiChips } from '@/components/ui/chips';
import { FormError } from '@/components/ui/form-error';
import { PageHeader } from '@/components/ui/page-header';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/features/auth/auth-provider';
import { useCreatePersonalPlan } from '@/features/fitness/api';
import { parseNumberInput } from '@/features/fitness/format';
import { colors, fontSize, spacing } from '@/theme';

type Sex = (typeof SEXES)[number];
type Goal = (typeof GOALS)[number];
type Activity = (typeof ACTIVITY_LEVELS)[number];
type Equipment = (typeof EQUIPMENT)[number];
type Injury = (typeof INJURIES)[number];

const NUMBER_FIELDS = ['age', 'weightKg', 'heightCm', 'bodyFatPct', 'waistCm', 'sleepHours'] as const;
type NumberField = (typeof NUMBER_FIELDS)[number];

export default function OnboardingScreen() {
  const { user } = useAuth();
  const create = useCreatePersonalPlan();
  const [sex, setSex] = useState<Sex | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [equipment, setEquipment] = useState<Equipment[]>(['DUMBBELLS', 'BANDS']);
  const [injuries, setInjuries] = useState<Injury[]>([]);
  const [numbers, setNumbers] = useState<Record<NumberField, string>>({
    age: '',
    weightKg: '',
    heightCm: '',
    bodyFatPct: '',
    waistCm: '',
    sleepHours: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const field = (key: NumberField) => ({
    value: numbers[key],
    onChangeText: (text: string) => setNumbers((n) => ({ ...n, [key]: text })),
    keyboardType: 'decimal-pad' as const,
    error: errors[key],
  });

  const submit = () => {
    const parsed: Record<string, number | null | undefined> = {};
    const next: Record<string, string> = {};
    for (const key of NUMBER_FIELDS) {
      const value = parseNumberInput(numbers[key]);
      if (Number.isNaN(value)) next[key] = 'Número inválido';
      parsed[key] = value === null ? (['age', 'weightKg', 'heightCm'].includes(key) ? undefined : null) : value;
    }
    const result = onboardingSchema.safeParse({
      sex: sex ?? undefined,
      goal: goal ?? undefined,
      activity: activity ?? undefined,
      equipment,
      injuries,
      ...parsed,
      age: parsed.age != null ? Math.round(parsed.age) : undefined,
    });
    if (!result.success) {
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
    }
    setErrors(next);
    if (Object.keys(next).length || !result.success) return;
    create.mutate(result.data, { onSuccess: () => router.replace('/' as Href) });
  };

  return (
    <Screen>
      <PageHeader
        back
        caption="Tu plan personalizado"
        title={`Hola${user ? `, ${user.name}` : ''} 👋`}
        subtitle="Llena tus datos y armamos tu rutina en casa, tus calorías, tu menú de 7 días y tu lista de compras."
      />

      <Card title="1. Sobre ti">
        <Text style={styles.label}>Sexo</Text>
        <Chips options={SEXES.map((s) => ({ value: s, label: SEX_LABELS_ES[s] }))} value={sex} onChange={setSex} />
        {!!errors.sex && <Text style={styles.error}>{errors.sex}</Text>}
        <View style={styles.grid}>
          <View style={styles.cell}>
            <TextField label="Edad (años)" placeholder="40" testID="ob-age" {...field('age')} keyboardType="number-pad" />
          </View>
          <View style={styles.cell}>
            <TextField label="Peso (kg)" placeholder="70" testID="ob-weight" {...field('weightKg')} />
          </View>
          <View style={styles.cell}>
            <TextField label="Estatura (cm)" placeholder="160" testID="ob-height" {...field('heightCm')} />
          </View>
          <View style={styles.cell}>
            <TextField label="Cintura (cm) · opcional" placeholder="—" {...field('waistCm')} />
          </View>
          <View style={styles.cell}>
            <TextField label="% grasa · opcional" placeholder="—" {...field('bodyFatPct')} />
          </View>
          <View style={styles.cell}>
            <TextField label="Horas de sueño · opcional" placeholder="7" {...field('sleepHours')} />
          </View>
        </View>
        <Muted>La cintura se mide a la altura del ombligo, relajado. El % de grasa sale en balanzas de bioimpedancia.</Muted>
      </Card>

      <Card title="2. Tu objetivo">
        <Chips options={GOALS.map((g) => ({ value: g, label: GOAL_LABELS_ES[g] }))} value={goal} onChange={setGoal} />
        {!!errors.goal && <Text style={styles.error}>{errors.goal}</Text>}
        <Text style={styles.label}>¿Qué tan activo eres en el día?</Text>
        <Chips
          options={ACTIVITY_LEVELS.map((a) => ({ value: a, label: ACTIVITY_LABELS_ES[a] }))}
          value={activity}
          onChange={setActivity}
        />
        {!!errors.activity && <Text style={styles.error}>{errors.activity}</Text>}
      </Card>

      <Card title="3. Entrenas en casa">
        <Text style={styles.label}>¿Qué equipo tienes?</Text>
        <MultiChips
          options={EQUIPMENT.map((e) => ({ value: e, label: EQUIPMENT_LABELS_ES[e] }))}
          values={equipment}
          onChange={setEquipment}
        />
        <Muted>Si te falta algo, cada ejercicio trae una alternativa con bandas o tu propio peso.</Muted>
        <Text style={styles.label}>¿Te molesta alguna zona?</Text>
        <MultiChips
          options={INJURIES.map((i) => ({ value: i, label: INJURY_LABELS_ES[i] }))}
          values={injuries}
          onChange={setInjuries}
        />
      </Card>

      <FormError message={create.error?.message ?? (Object.keys(errors).length ? 'Revisa los campos marcados en rojo' : null)} />
      <BigButton testID="ob-submit" label="Crear mi plan" onPress={submit} loading={create.isPending} />
      <Muted>
        Es una guía general calculada con tus datos; no reemplaza a un médico o nutricionista. Si tienes una
        condición médica o estás embarazada, consúltalo antes de empezar.
      </Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: fontSize.sm, fontWeight: '700', marginTop: spacing.sm },
  error: { color: colors.danger, fontSize: fontSize.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { flexBasis: '45%', flexGrow: 1, minWidth: 0 },
});
