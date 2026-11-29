import { Children, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, MAX_CONTENT_WIDTH, MAX_WIDE_CONTENT_WIDTH, spacing } from '@/theme';
import { useIsWide } from '@/theme/responsive';

type Props = {
  children: ReactNode;
  /** Empuja el contenido hacia abajo, cerca del pulgar (uso con una mano). */
  bottomAligned?: boolean;
  /** En pantallas anchas usa todo el ancho disponible (hasta 1120 px). */
  wide?: boolean;
};

/** Contenedor base de cada pantalla: fondo oscuro, área segura y scroll con teclado. */
export function Screen({ children, bottomAligned, wide }: Props) {
  const isWide = useIsWide();
  const maxWidth = wide && isWide ? MAX_WIDE_CONTENT_WIDTH : MAX_CONTENT_WIDTH;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            isWide && styles.scrollWide,
            bottomAligned && styles.bottom,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.content, { maxWidth }]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Dos columnas en pantallas anchas; una columna en el celular. */
export function Columns({ children }: { children: ReactNode }) {
  const isWide = useIsWide();
  if (!isWide) return <View style={styles.stack}>{children}</View>;
  const items = Children.toArray(children).filter(Boolean);
  const left = items.filter((_, i) => i % 2 === 0);
  const right = items.filter((_, i) => i % 2 === 1);
  return (
    <View style={styles.columns}>
      <View style={styles.column}>{left}</View>
      <View style={styles.column}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.md, paddingBottom: spacing.xl },
  scrollWide: { padding: spacing.xl },
  bottom: { justifyContent: 'flex-end' },
  content: { width: '100%', alignSelf: 'center', gap: spacing.lg },
  stack: { gap: spacing.lg },
  columns: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  column: { flex: 1, minWidth: 0, gap: spacing.lg },
});
