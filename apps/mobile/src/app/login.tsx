// "¿Quién entrena hoy?": toca tu perfil y entras (estilo Netflix, sin contraseña).
import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { FamilyProfile } from '@fitplan/shared';
import { Avatar } from '@/components/ui/avatar';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/features/auth/auth-provider';
import { useProfiles } from '@/features/program/api';
import { colors, fontSize, radius, spacing } from '@/theme';
import { useIsWide } from '@/theme/responsive';

export default function ProfilePickerScreen() {
  const profiles = useProfiles();
  const { loginProfile } = useAuth();
  const mutation = useMutation({ mutationFn: loginProfile });

  return (
    <Screen wide>
      <View style={styles.center}>
        <Text style={styles.brand}>FitPlan</Text>
        <Text style={styles.title} accessibilityRole="header">
          ¿Quién entrena hoy?
        </Text>
        {profiles.isLoading && <ActivityIndicator color={colors.primary} size="large" />}
        <FormError message={profiles.error?.message ?? mutation.error?.message} />
        <ProfileGrid
          profiles={profiles.data ?? []}
          loadingEmail={mutation.isPending ? mutation.variables : undefined}
          onSelect={(p) => mutation.mutate(p.email)}
        />
        {profiles.data?.length === 0 && (
          <Text style={styles.muted}>Todavía no hay perfiles. Corre el seed de la API.</Text>
        )}
        <Link href="/login-email" style={styles.otherLink} accessibilityRole="link">
          Entrar con otra cuenta
        </Link>
      </View>
    </Screen>
  );
}

function ProfileGrid({
  profiles,
  loadingEmail,
  onSelect,
}: {
  profiles: FamilyProfile[];
  loadingEmail?: string;
  onSelect: (p: FamilyProfile) => void;
}) {
  const isWide = useIsWide();
  const size = isWide ? 150 : 120;
  return (
    <View style={[styles.grid, { maxWidth: isWide ? 4 * (size + 48) : 2 * (size + 48) }]}>
      {profiles.map((profile) => {
        const loading = loadingEmail === profile.email;
        return (
          <Pressable
            key={profile.email}
            testID={`profile-${profile.name}`}
            accessibilityRole="button"
            accessibilityLabel={`Entrar como ${profile.name}`}
            accessibilityState={{ busy: loading, disabled: !!loadingEmail }}
            disabled={!!loadingEmail}
            onPress={() => onSelect(profile)}
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
              styles.profile,
              (pressed || hovered) && styles.profileActive,
            ]}
          >
            {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => (
              <>
                <View style={[styles.avatarRing, (pressed || hovered || loading) && { borderColor: colors.text }]}>
                  <Avatar name={profile.name} color={profile.avatarColor} size={size} />
                  {loading && (
                    <View style={styles.loading}>
                      <ActivityIndicator color="#FFFFFF" size="large" />
                    </View>
                  )}
                </View>
                <Text style={[styles.name, (pressed || hovered || loading) && { color: colors.text }]}>{profile.name}</Text>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xl },
  brand: { color: colors.primary, fontSize: fontSize.lg, fontWeight: '900', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 32, fontWeight: '800', textAlign: 'center' },
  muted: { color: colors.textMuted, fontSize: fontSize.md },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.lg,
    width: '100%',
  },
  profile: { alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.lg },
  profileActive: { transform: [{ scale: 1.05 }] },
  avatarRing: { borderWidth: 3, borderColor: 'transparent', borderRadius: 30, padding: 3 },
  loading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    margin: 3,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.textMuted, fontSize: fontSize.lg, fontWeight: '700' },
  otherLink: { color: colors.textMuted, fontSize: fontSize.sm, paddingVertical: spacing.md, textDecorationLine: 'underline' },
});
