import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { loginSchema, type LoginInput } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/features/auth/auth-provider';
import { colors, fontSize, spacing, TOUCH_MIN_HEIGHT } from '@/theme';

export default function EmailLoginScreen() {
  const { login } = useAuth();
  const passwordRef = useRef<TextInputInstance>(null);

  // react-hook-form maneja el estado del formulario; zodResolver valida con el
  // MISMO esquema que usa la API (viene de @fitplan/shared).
  const { control, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // useMutation (TanStack Query) nos da isPending y error sin escribir más estado.
  const mutation = useMutation({ mutationFn: login });
  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Screen bottomAligned>
      <View style={styles.header}>
        <Link href="/login" style={styles.link} accessibilityRole="link">
          ‹ <Text style={styles.linkStrong}>Volver a los perfiles</Text>
        </Link>
        <Text style={styles.brand} accessibilityRole="header">
          Otra cuenta
        </Text>
        <Text style={styles.subtitle}>Entra con tu correo y contraseña.</Text>
      </View>

      <FormError message={mutation.error?.message} />

      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextField
            testID="login-email"
            label="Correo"
            placeholder="tu@correo.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={formState.errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <TextField
            ref={passwordRef}
            testID="login-password"
            label="Contraseña"
            placeholder="••••••••"
            secureToggle
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => void onSubmit()}
            error={formState.errors.password?.message}
          />
        )}
      />

      <BigButton
        testID="login-submit"
        label="Entrar"
        onPress={() => void onSubmit()}
        loading={mutation.isPending}
      />

      <Link href="/register" style={styles.link} accessibilityRole="link">
        ¿No tienes cuenta? <Text style={styles.linkStrong}>Crear cuenta</Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, marginBottom: spacing.md },
  brand: { color: colors.primary, fontSize: fontSize.xxl, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.md },
  link: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
    paddingVertical: spacing.md,
    minHeight: TOUCH_MIN_HEIGHT,
  },
  linkStrong: { color: colors.focus, fontWeight: '700' },
});
