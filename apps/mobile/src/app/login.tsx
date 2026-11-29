// "¿Quién entrena hoy?": toca tu perfil y entras (estilo Netflix, sin contraseña).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { FamilyProfile } from '@fitplan/shared';
import { Avatar } from '@/components/ui/avatar';
import { BigButton } from '@/components/ui/big-button';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/features/auth/auth-provider';
import { fetchProfiles, isFamilyCodeError, programKeys, useProfiles } from '@/features/program/api';
import { familyCodeStorage } from '@/lib/family-code';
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
        {isFamilyCodeError(profiles.error) || isFamilyCodeError(mutation.error) ? (
          <FamilyCodeForm onValid={() => mutation.reset()} />
        ) : (
          <FormError message={profiles.error?.message ?? mutation.error?.message} />
        )}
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

/** Pide el código de la familia una vez; si es correcto lo guarda en el dispositivo. */
function FamilyCodeForm({ onValid }: { onValid: () => void }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const check = useMutation({
    mutationFn: async (value: string) => {
      const list = await fetchProfiles(value);
      await familyCodeStorage.set(value);
      return list;
    },
    onSuccess: (list) => {
      queryClient.setQueryData(programKeys.profiles, list);
      onValid();
    },
  });
  const submit = () => {
    if (code.trim()) check.mutate(code.trim());
  };
  const wrong = isFamilyCodeError(check.error);

  return (
    <View style={styles.codeBox}>
      <Text style={styles.muted}>Solo la familia puede entrar. Escribe el código una vez en este dispositivo.</Text>
      <TextField
        testID="family-code"
        label="Código de la familia"
        placeholder="••••••••"
        secureToggle
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="go"
        value={code}
        onChangeText={setCode}
        onSubmitEditing={submit}
        error={wrong ? 'Código incorrecto' : undefined}
      />
      {!wrong && <FormError message={check.error?.message} />}
      <BigButton testID="family-code-submit" label="Continuar" onPress={submit} loading={check.isPending} />
    </View>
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
  muted: { color: colors.textMuted, fontSize: fontSize.md, textAlign: 'center' },
  codeBox: { width: '100%', maxWidth: 420, gap: spacing.md },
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
