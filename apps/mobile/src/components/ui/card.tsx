import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fontSize, radius, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  title?: string;
  caption?: string;
  /** Contenido a la derecha del título (por ejemplo, un botón pequeño). */
  right?: ReactNode;
  highlight?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Tarjeta con título opcional. */
export function Card({ children, title, caption, right, highlight, style }: Props) {
  return (
    <View style={[styles.card, highlight && styles.highlight, style]}>
      {(title || caption || right) && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {!!caption && <Text style={styles.caption}>{caption}</Text>}
            {!!title && (
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
            )}
          </View>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  highlight: { borderColor: colors.primary },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: spacing.xs },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: fontSize.sm, lineHeight: 22 },
});
