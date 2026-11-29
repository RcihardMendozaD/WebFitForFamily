import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Muted } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { QueryState } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { useGuide } from '@/features/program/api';
import { colors, fontSize, radius, spacing } from '@/theme';
import { useIsWide } from '@/theme/responsive';

export default function GuideIndexScreen() {
  const guide = useGuide();
  const isWide = useIsWide();

  return (
    <Screen wide>
      <PageHeader back caption="Mi guía" title={guide.data?.planName ?? 'Guía del plan'} subtitle="Todo el documento de tu plan, por secciones." />
      <QueryState isLoading={guide.isLoading} error={guide.error} onRetry={() => void guide.refetch()} />
      {guide.data?.sections.length === 0 && <Muted>Tu plan todavía no tiene guía.</Muted>}
      <View style={[styles.grid, isWide && styles.gridWide]}>
        {guide.data?.sections.map((s, i) => (
          <Pressable
            key={s.id}
            testID={`guide-${s.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.title}. ${s.summary}`}
            onPress={() => router.push({ pathname: '/guide/[id]', params: { id: s.id } })}
            style={({ pressed }) => [styles.card, isWide && styles.cardWide, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.emoji}>{s.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.number}>{i + 1}</Text>
              <Text style={styles.title}>{s.title}</Text>
              <Text style={styles.summary}>{s.summary}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.md },
  gridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cardWide: { flexBasis: '31%', flexGrow: 1 },
  emoji: { fontSize: 34 },
  number: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  title: { color: colors.text, fontSize: fontSize.md, fontWeight: '800' },
  summary: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
});
