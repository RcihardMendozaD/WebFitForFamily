import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { APP_TIMEZONE, WEEKDAY_LABELS_ES } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { Screen } from '@/components/ui/screen';
import { authApi } from '@/features/auth/auth-api';
import { ME_QUERY_KEY, useAuth } from '@/features/auth/auth-provider';
import { colors, fontSize, radius, spacing } from '@/theme';

/** Día ISO (1 = lunes ... 7 = domingo) en la zona horaria de Lima. */
function todayIsoWeekdayInLima(): number {
  const short = new Intl.DateTimeFormat('en-US', { timeZone: APP_TIMEZONE, weekday: 'short' }).format(
    new Date(),
  );
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(short) + 1;
}

export default function HomeScreen() {
  const { logout } = useAuth();
  // Ejemplo de TanStack Query: datos del usuario desde GET /api/v1/auth/me (con caché).
  const { data: user } = useQuery({ queryKey: ME_QUERY_KEY, queryFn: authApi.me });

  return (
    <Screen bottomAligned>
      <View style={styles.card}>
        <Text style={styles.caption}>{WEEKDAY_LABELS_ES[todayIsoWeekdayInLima()]}</Text>
        <Text style={styles.title} accessibilityRole="header">
          Hola, {user?.name ?? '...'}
        </Text>
        <Text style={styles.body}>
          Sesión iniciada como {user?.email}. Tu plan de entrenamiento y nutrición aparecerá aquí en
          las siguientes fases.
        </Text>
      </View>

      <BigButton testID="logout" label="Cerrar sesión" variant="secondary" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  caption: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700', textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  body: { color: colors.textMuted, fontSize: fontSize.md, lineHeight: 26 },
});
