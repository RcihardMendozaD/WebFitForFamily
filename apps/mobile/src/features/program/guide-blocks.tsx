import { StyleSheet, Text, View } from 'react-native';
import type { GuideBlock } from '@fitplan/shared';
import { CheckRow } from '@/components/ui/check-row';
import { RichText } from '@/components/ui/rich-text';
import { colors, fontSize, radius, spacing } from '@/theme';
import { useIsWide } from '@/theme/responsive';
import { useChecks, useToggleCheck } from './api';

/** Dibuja los bloques de una sección de la guía (párrafos, listas, tablas, avisos, checklists). */
export function GuideBlocks({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <View style={styles.stack}>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </View>
  );
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case 'heading':
      return (
        <Text style={styles.heading} accessibilityRole="header">
          {block.text}
        </Text>
      );
    case 'p':
      return <RichText text={block.text} style={styles.p} />;
    case 'list':
      return (
        <View style={styles.list}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listItem}>
              <Text style={styles.bullet}>{block.ordered ? `${i + 1}.` : '•'}</Text>
              <RichText text={item} style={[styles.p, { flex: 1 }]} />
            </View>
          ))}
        </View>
      );
    case 'callout':
      return (
        <View
          style={[
            styles.callout,
            block.tone === 'warn' && { backgroundColor: colors.warningSurface, borderColor: colors.warning },
            block.tone === 'success' && { backgroundColor: colors.successSurface, borderColor: colors.primary },
          ]}
        >
          <RichText text={block.text} style={styles.p} />
        </View>
      );
    case 'table':
      return <GuideTable headers={block.headers} rows={block.rows} />;
    case 'checklist':
      return <GuideChecklist id={block.id} items={block.items} />;
  }
}

/**
 * Tabla: en pantallas anchas como tabla real; en el celular cada fila es una tarjeta
 * (encabezado: valor), que se lee mucho mejor que una tabla apretada.
 */
export function GuideTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const isWide = useIsWide();
  if (!isWide) {
    return (
      <View style={styles.cards}>
        {rows.map((row, r) => (
          <View key={r} style={styles.rowCard}>
            <Text style={styles.rowTitle}>{row[0]}</Text>
            {row.slice(1).map((cell, c) =>
              cell ? (
                <Text key={c} style={styles.rowLine}>
                  {headers[c + 1] ? <Text style={styles.rowLabel}>{headers[c + 1]}: </Text> : null}
                  {cell}
                </Text>
              ) : null,
            )}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View>
      <View style={styles.table}>
        <View style={[styles.tr, styles.thead]}>
          {headers.map((h, i) => (
            <Text key={i} style={[styles.td, styles.th, i === 0 && styles.firstCol]}>
              {h}
            </Text>
          ))}
        </View>
        {rows.map((row, r) => (
          <View key={r} style={[styles.tr, r % 2 === 1 && styles.zebra]}>
            {row.map((cell, c) => (
              <Text key={c} style={[styles.td, c === 0 && styles.firstCol]}>
                {cell}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function GuideChecklist({ id, items }: { id: string; items: string[] }) {
  const prefix = `guide:${id}`;
  const checks = useChecks(prefix);
  const toggle = useToggleCheck(prefix);
  return (
    <View style={styles.list}>
      {items.map((item, i) => {
        const key = `${prefix}:${i}`;
        const checked = !!checks.data?.includes(key);
        return (
          <CheckRow key={key} label={item} checked={checked} onToggle={() => toggle.mutate({ key, checked: !checked })} />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  heading: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800', marginTop: spacing.sm },
  p: { color: colors.textMuted, fontSize: 16, lineHeight: 25 },
  list: { gap: spacing.sm },
  listItem: { flexDirection: 'row', gap: spacing.sm },
  bullet: { color: colors.primary, fontSize: 16, lineHeight: 25, fontWeight: '800', minWidth: 18 },
  callout: {
    backgroundColor: colors.infoSurface,
    borderLeftWidth: 4,
    borderColor: colors.focus,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  cards: { gap: spacing.sm },
  rowCard: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  rowTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  rowLine: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  rowLabel: { color: colors.focus, fontWeight: '700' },
  table: { width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, overflow: 'hidden' },
  tr: { flexDirection: 'row' },
  thead: { backgroundColor: colors.surfaceRaised },
  zebra: { backgroundColor: 'rgba(255,255,255,0.02)' },
  td: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    padding: spacing.sm,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  th: { color: colors.text, fontWeight: '800' },
  firstCol: { color: colors.text, fontWeight: '700' },
});
