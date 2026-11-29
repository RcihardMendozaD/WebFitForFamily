import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDaysIso, formatShortDateEs, isoWeekday, todayIso, type ShoppingItemView } from '@fitplan/shared';
import { Card, Muted } from '@/components/ui/card';
import { Chips, SmallButton } from '@/components/ui/chips';
import { PageHeader } from '@/components/ui/page-header';
import { ProgressBar } from '@/components/ui/progress-bar';
import { QueryState } from '@/components/ui/query-state';
import { Columns, Screen } from '@/components/ui/screen';
import { CreatePlanCard } from '@/features/fitness/create-plan-card';
import { useChecks, useResetChecks, useShopping, useToggleCheck } from '@/features/program/api';
import { ApiError } from '@/lib/api-client';
import { colors, fontSize, radius, spacing } from '@/theme';

type Mode = 'week' | 'month';

const CATEGORY_EMOJI: Record<string, string> = {
  Proteínas: '🍗',
  Lácteos: '🥛',
  Carbohidratos: '🍚',
  Frutas: '🍌',
  Verduras: '🥬',
  Condimentos: '🍋',
  Grasas: '🥑',
  Suplementos: '💪',
};

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function mondayOf(date: string) {
  return addDaysIso(date, -(isoWeekday(date) - 1));
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

export default function ShoppingScreen() {
  const shopping = useShopping();
  const [mode, setMode] = useState<Mode>('week');
  const [week, setWeek] = useState(() => mondayOf(todayIso()));
  const [month, setMonth] = useState(() => todayIso().slice(0, 7));
  const [hideBought, setHideBought] = useState(false);

  const period = mode === 'week' ? week : month;
  const prefix = `shop:${mode}:${period}`;
  const checks = useChecks(prefix);
  const toggle = useToggleCheck(prefix);
  const reset = useResetChecks(prefix);

  const items = shopping.data ?? [];
  const bought = items.filter((i) => checks.data?.includes(`${prefix}:${i.id}`)).length;
  const groups = useMemo(() => {
    const map = new Map<string, ShoppingItemView[]>();
    for (const item of items) map.set(item.category, [...(map.get(item.category) ?? []), item]);
    return [...map.entries()];
  }, [items]);

  const periodLabel =
    mode === 'week'
      ? `Semana del ${formatShortDateEs(week)} al ${formatShortDateEs(addDaysIso(week, 6))}`
      : `${capitalize(MONTHS[Number(month.slice(5)) - 1]!)} ${month.slice(0, 4)}`;

  return (
    <Screen wide>
      <PageHeader caption="Compras" title={mode === 'week' ? 'Compras de la semana' : 'Compras del mes'} />

      {shopping.error instanceof ApiError && shopping.error.status === 404 ? (
        <CreatePlanCard />
      ) : (
        <QueryState isLoading={shopping.isLoading} error={shopping.error} onRetry={() => void shopping.refetch()} />
      )}

      {shopping.data && shopping.data.length === 0 && (
        <Muted>Tu plan todavía no tiene lista de compras.</Muted>
      )}

      {items.length > 0 && (
        <>
          <Chips
            options={[
              { value: 'week', label: '🗓️ Semana' },
              { value: 'month', label: '📆 Mes (4 semanas)' },
            ]}
            value={mode}
            onChange={(v) => setMode(v as Mode)}
          />

          <View style={styles.periodRow}>
            <NavArrow label="‹" a11y="Periodo anterior" onPress={() => (mode === 'week' ? setWeek((w) => addDaysIso(w, -7)) : setMonth((m) => shiftMonth(m, -1)))} />
            <Text style={styles.periodLabel}>{periodLabel}</Text>
            <NavArrow label="›" a11y="Periodo siguiente" onPress={() => (mode === 'week' ? setWeek((w) => addDaysIso(w, 7)) : setMonth((m) => shiftMonth(m, 1)))} />
          </View>

          <Card>
            <ProgressBar label="Comprado" value={bought} target={items.length} unit="productos" />
            <View style={styles.actions}>
              <SmallButton label={hideBought ? 'Mostrar comprados' : 'Ocultar comprados'} onPress={() => setHideBought((h) => !h)} />
              <SmallButton label="Reiniciar lista" tone="danger" disabled={!bought || reset.isPending} onPress={() => reset.mutate()} />
            </View>
            {mode === 'month' ? (
              <Muted>
                Cantidades del mes = 4 semanas de la lista semanal. Lo marcado como 🌿 fresco (carnes, pescado, frutas
                y verduras) conviene comprarlo cada semana; aquí te sirve para calcular el presupuesto.
              </Muted>
            ) : (
              <Muted>Lista semanal de tu plan. Lo que marques queda guardado para esta semana.</Muted>
            )}
          </Card>

          <Columns>
            {groups.map(([category, list]) => {
              const visible = hideBought ? list.filter((i) => !checks.data?.includes(`${prefix}:${i.id}`)) : list;
              if (!visible.length) return null;
              const done = list.filter((i) => checks.data?.includes(`${prefix}:${i.id}`)).length;
              return (
                <Card key={category} title={`${CATEGORY_EMOJI[category] ?? '🛍️'} ${category}`} caption={`${done}/${list.length}`}>
                  {visible.map((item) => {
                    const key = `${prefix}:${item.id}`;
                    const checked = !!checks.data?.includes(key);
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked }}
                        accessibilityLabel={`${item.name}, ${mode === 'week' ? item.weeklyQty : item.monthlyQty}`}
                        onPress={() => toggle.mutate({ key, checked: !checked })}
                        style={({ pressed }) => [styles.item, checked && styles.itemChecked, pressed && { opacity: 0.85 }]}
                      >
                        <View style={[styles.box, checked && styles.boxChecked]}>
                          {checked && <Text style={styles.tick}>✓</Text>}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.name, checked && styles.nameChecked]}>
                            {item.name}
                            {mode === 'month' && item.perishable ? ' 🌿' : ''}
                          </Text>
                          <Text style={styles.qty}>{mode === 'week' ? item.weeklyQty : item.monthlyQty}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </Card>
              );
            })}
          </Columns>
        </>
      )}
    </Screen>
  );
}

function NavArrow({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y} onPress={onPress} hitSlop={8} style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.7 }]}>
      <Text style={styles.arrowLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  periodRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  periodLabel: { flex: 1, color: colors.text, fontSize: fontSize.md, fontWeight: '800', textAlign: 'center' },
  arrow: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLabel: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: -3 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemChecked: { opacity: 0.6 },
  box: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontSize: 16, fontWeight: '900' },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  nameChecked: { textDecorationLine: 'line-through', color: colors.textMuted },
  qty: { color: colors.primary, fontSize: 14, fontWeight: '700' },
});
