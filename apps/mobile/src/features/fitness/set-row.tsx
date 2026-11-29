import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SetLogView } from '@fitplan/shared';
import { colors, fontSize, radius, spacing } from '@/theme';
import { formatNumber, parseNumberInput } from './format';

type Props = {
  setNumber: number;
  logged?: SetLogView;
  /** Serie de la última sesión (para pre-rellenar el peso). */
  previous?: { weightKg: number | null; reps: number | null };
  targetReps: string | null;
  saving: boolean;
  onSave: (values: { weightKg: number | null; reps: number | null; done: boolean }) => void;
};

/** Una serie: peso (kg), repeticiones y botón grande de "hecha". */
export function SetRow({ setNumber, logged, previous, targetReps, saving, onSave }: Props) {
  const initialWeight = logged?.weightKg ?? previous?.weightKg ?? null;
  const [weight, setWeight] = useState(initialWeight === null ? '' : formatNumber(initialWeight, 2));
  const [reps, setReps] = useState(logged?.reps != null ? String(logged.reps) : '');
  const [error, setError] = useState<string | null>(null);

  // Si llega el dato guardado después (recarga), lo mostramos.
  useEffect(() => {
    if (logged) {
      setWeight(logged.weightKg === null ? '' : formatNumber(logged.weightKg, 2));
      setReps(logged.reps === null ? '' : String(logged.reps));
    }
  }, [logged]);

  const done = !!logged?.done;
  // Sugerencia de reps: lo que pide el plan (si es un número) o lo de la última vez.
  const repsPlaceholder = previous?.reps != null ? String(previous.reps) : (targetReps ?? 'reps');

  const toggle = () => {
    const weightKg = parseNumberInput(weight);
    const repsValue = parseNumberInput(reps === '' && !done ? repsFromTarget(targetReps, previous?.reps) : reps);
    if (Number.isNaN(weightKg) || (weightKg !== null && (weightKg < 0 || weightKg > 1000))) {
      setError('Peso inválido');
      return;
    }
    if (Number.isNaN(repsValue) || (repsValue !== null && (!Number.isInteger(repsValue) || repsValue < 0))) {
      setError('Reps inválidas');
      return;
    }
    setError(null);
    if (repsValue !== null && reps === '') setReps(String(repsValue));
    onSave({ weightKg, reps: repsValue, done: !done });
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.row, done && styles.rowDone]}>
        <Text style={styles.number}>{setNumber}</Text>
        <View style={styles.field}>
          <TextInput
            value={weight}
            onChangeText={setWeight}
            placeholder="—"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            accessibilityLabel={`Peso serie ${setNumber}`}
            style={styles.input}
            selectTextOnFocus
          />
          <Text style={styles.unit}>kg</Text>
        </View>
        <Text style={styles.times}>×</Text>
        <View style={styles.field}>
          <TextInput
            value={reps}
            onChangeText={setReps}
            placeholder={repsPlaceholder}
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            accessibilityLabel={`Repeticiones serie ${setNumber}`}
            style={styles.input}
            selectTextOnFocus
          />
          <Text style={styles.unit}>reps</Text>
        </View>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done, busy: saving }}
          accessibilityLabel={`Serie ${setNumber} hecha`}
          onPress={toggle}
          disabled={saving}
          hitSlop={6}
          style={({ pressed }) => [styles.check, done && styles.checkDone, pressed && { opacity: 0.8 }]}
        >
          <Text style={[styles.checkLabel, done && { color: colors.onPrimary }]}>✓</Text>
        </Pressable>
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

/** Si dejas reps vacío, usamos el número del plan ("12" o el máximo de "10-12") o el de la última vez. */
function repsFromTarget(target: string | null, previous: number | null | undefined): string {
  if (previous != null) return String(previous);
  const numbers = target?.match(/\d+/g);
  return numbers?.length ? numbers[numbers.length - 1]! : '';
}

const styles = StyleSheet.create({
  wrapper: { gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowDone: { borderColor: colors.primary },
  number: { color: colors.textMuted, fontSize: fontSize.md, fontWeight: '800', width: 22, textAlign: 'center' },
  field: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    paddingVertical: spacing.sm,
    textAlign: 'center',
  },
  unit: { color: colors.textMuted, fontSize: 13 },
  times: { color: colors.textMuted, fontSize: fontSize.md },
  check: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkLabel: { color: colors.textMuted, fontSize: 24, fontWeight: '900' },
  error: { color: colors.danger, fontSize: 13, marginLeft: 30 },
});
