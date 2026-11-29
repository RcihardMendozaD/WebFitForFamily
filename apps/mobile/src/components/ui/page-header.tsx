import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '@/theme';

type Props = {
  title: string;
  caption?: string;
  subtitle?: string;
  /** Muestra "‹ Volver" (pantallas que no son pestañas). */
  back?: boolean;
  right?: ReactNode;
};

export function PageHeader({ title, caption, subtitle, back, right }: Props) {
  return (
    <View style={styles.wrapper}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={10}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/' as Href))}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.backLabel}>‹ Volver</Text>
        </Pressable>
      )}
      <View style={styles.row}>
        <View style={styles.text}>
          {!!caption && <Text style={styles.caption}>{caption}</Text>}
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  back: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  backLabel: { color: colors.focus, fontSize: fontSize.md, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, gap: 2 },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.md, lineHeight: 24 },
});
