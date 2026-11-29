import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing, TOUCH_MIN_HEIGHT } from '@/theme';

type Props = {
  label: string;
  detail?: string;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  testID?: string;
};

/** Fila grande que se marca/desmarca con un toque (suplementos, cardio). */
export function CheckRow({ label, detail, checked, onToggle, disabled, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={onToggle}
      disabled={disabled}
      style={({ pressed }) => [styles.row, checked && styles.rowChecked, pressed && styles.pressed]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked && <Text style={styles.tick}>✓</Text>}
      </View>
      <View style={styles.text}>
        <Text style={[styles.label, checked && styles.labelChecked]}>{label}</Text>
        {!!detail && <Text style={styles.detail}>{detail}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: TOUCH_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowChecked: { borderColor: colors.primary },
  pressed: { opacity: 0.85 },
  box: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.onPrimary, fontSize: 18, fontWeight: '900' },
  text: { flex: 1, gap: 2 },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  labelChecked: { color: colors.textMuted, textDecorationLine: 'line-through' },
  detail: { color: colors.textMuted, fontSize: fontSize.sm },
});
