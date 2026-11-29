import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Card, Muted } from '@/components/ui/card';
import { SmallButton } from '@/components/ui/chips';
import { PageHeader } from '@/components/ui/page-header';
import { QueryState } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { useGuide } from '@/features/program/api';
import { GuideBlocks } from '@/features/program/guide-blocks';
import { spacing } from '@/theme';

export default function GuideSectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = useGuide();
  const sections = guide.data?.sections ?? [];
  const index = sections.findIndex((s) => s.id === id);
  const section = sections[index];
  const prev = sections[index - 1];
  const next = sections[index + 1];

  return (
    <Screen wide>
      <PageHeader
        back
        caption={section ? `Guía · ${index + 1} de ${sections.length}` : 'Guía'}
        title={section ? `${section.emoji} ${section.title}` : 'Sección'}
        subtitle={section?.summary}
      />
      <QueryState isLoading={guide.isLoading} error={guide.error} onRetry={() => void guide.refetch()} />
      {guide.data && !section && <Muted>No encontramos esta sección.</Muted>}
      {section && (
        <Card>
          <GuideBlocks blocks={section.blocks} />
        </Card>
      )}
      <View style={styles.nav}>
        {prev && (
          <SmallButton label={`‹ ${prev.title}`} onPress={() => router.replace({ pathname: '/guide/[id]', params: { id: prev.id } })} />
        )}
        <View style={{ flex: 1 }} />
        {next && (
          <SmallButton label={`${next.title} ›`} tone="primary" onPress={() => router.replace({ pathname: '/guide/[id]', params: { id: next.id } })} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
