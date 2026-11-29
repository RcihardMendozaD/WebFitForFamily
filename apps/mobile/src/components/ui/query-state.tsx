import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '@/theme';
import { SmallButton } from './chips';

/** Cargando / error con botón de reintentar, para cualquier useQuery. */
export function QueryState({
  isLoading,
  error,
  onRetry,
}: {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  if (isLoading) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.box} accessibilityRole="alert">
        <Text style={styles.error}>{error.message}</Text>
        <SmallButton label="Reintentar" onPress={onRetry} />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  box: { padding: spacing.xl, alignItems: 'center', gap: spacing.md },
  error: { color: colors.danger, fontSize: fontSize.md, textAlign: 'center' },
});
