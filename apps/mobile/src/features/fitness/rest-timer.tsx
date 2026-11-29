import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '@/theme';

type Props = {
  /** Momento (ms) en que termina el descanso, o null si no hay descanso activo. */
  endsAt: number | null;
  exerciseName: string | null;
  onDismiss: () => void;
};

/** Cuenta regresiva del descanso entre series. */
export function RestTimer({ endsAt, exerciseName, onDismiss }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [endsAt]);

  if (endsAt === null) return null;
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const finished = remaining === 0;
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <View style={[styles.box, finished && styles.finished]} accessibilityLiveRegion="polite">
      <View style={styles.text}>
        <Text style={styles.caption}>{finished ? '¡A la siguiente serie!' : 'Descanso'}</Text>
        {!!exerciseName && <Text style={styles.name}>{exerciseName}</Text>}
      </View>
      <Text style={styles.time}>
        {mm}:{ss}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar temporizador"
        onPress={onDismiss}
        hitSlop={8}
        style={styles.close}
      >
        <Text style={styles.closeLabel}>{finished ? 'OK' : 'Saltar'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 2,
    borderColor: colors.focus,
  },
  finished: { borderColor: colors.primary },
  text: { flex: 1 },
  caption: { color: colors.focus, fontSize: fontSize.sm, fontWeight: '800', textTransform: 'uppercase' },
  name: { color: colors.textMuted, fontSize: fontSize.sm },
  time: { color: colors.text, fontSize: fontSize.xxl, fontWeight: '800', fontVariant: ['tabular-nums'] },
  close: { paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  closeLabel: { color: colors.focus, fontSize: fontSize.md, fontWeight: '700' },
});
