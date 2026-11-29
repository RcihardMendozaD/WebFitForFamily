import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { supplementSchema } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { SmallButton } from '@/components/ui/chips';
import { FormError } from '@/components/ui/form-error';
import { QueryState } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import {
  useCreateSupplement,
  useDeleteSupplement,
  useSupplements,
  useUpdateSupplement,
} from '@/features/fitness/api';
import { colors, fontSize, spacing } from '@/theme';

const emptyForm = { name: '', dose: '', timeOfDay: '', notes: '' };
type FormState = typeof emptyForm;

export default function SupplementsScreen() {
  const supplements = useSupplements();
  const create = useCreateSupplement();
  const update = useUpdateSupplement();
  const remove = useDeleteSupplement();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const submit = () => {
    const parsed = supplementSchema.safeParse({ ...form, notes: form.notes.trim() || null });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof FormState] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    create.mutate(parsed.data, { onSuccess: () => setForm(emptyForm) });
  };

  const field = (key: keyof FormState) => ({
    value: form[key],
    onChangeText: (text: string) => setForm((f) => ({ ...f, [key]: text })),
    error: errors[key],
  });

  return (
    <Screen>
      <View style={styles.header}>
        <SmallButton label="‹ Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/nutrition'))} />
        <Text style={styles.title} accessibilityRole="header">
          Suplementos
        </Text>
      </View>

      <QueryState
        isLoading={supplements.isLoading}
        error={supplements.error}
        onRetry={() => void supplements.refetch()}
      />
      <FormError message={(update.error ?? remove.error)?.message} />

      {supplements.data?.map((s) => (
        <Card key={s.id} title={s.name} caption={s.isActive ? `${s.timeOfDay} · ${s.dose}` : 'Pausado'}>
          {!!s.notes && <Muted>{s.notes}</Muted>}
          <View style={styles.actions}>
            <SmallButton
              label={s.isActive ? 'Pausar' : 'Activar'}
              tone={s.isActive ? 'default' : 'primary'}
              onPress={() => update.mutate({ id: s.id, isActive: !s.isActive })}
            />
            <SmallButton label="Eliminar" tone="danger" onPress={() => remove.mutate(s.id)} />
          </View>
        </Card>
      ))}

      <Card title="Nuevo suplemento">
        <FormError message={create.error?.message} />
        <TextField label="Nombre" placeholder="Ej. Creatina" {...field('name')} />
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <TextField label="Dosis" placeholder="5 g" {...field('dose')} />
          </View>
          <View style={styles.gridItem}>
            <TextField label="Hora (HH:mm)" placeholder="07:00" keyboardType="numbers-and-punctuation" {...field('timeOfDay')} />
          </View>
        </View>
        <TextField label="Notas (opcional)" placeholder="Con el desayuno" {...field('notes')} />
        <BigButton label="Agregar suplemento" onPress={submit} loading={create.isPending} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, alignItems: 'flex-start' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  grid: { flexDirection: 'row', gap: spacing.md },
  gridItem: { flex: 1, minWidth: 0 },
});
