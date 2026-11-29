import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { PASSWORD_MIN_LENGTH, registerSchema, type RegisterInput } from '@fitplan/shared';
import { BigButton } from '@/components/ui/big-button';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/features/auth/auth-provider';
import { colors, fontSize, spacing, TOUCH_MIN_HEIGHT } from '@/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const { control, handleSubmit, formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const mutation = useMutation({ mutationFn: register });
  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <Screen bottomAligned>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Crear cuenta
        </Text>
        <Text style={styles.subtitle}>Empieza tu plan hoy.</Text>
      </View>

      <FormError message={mutation.error?.message} />

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            testID="register-name"
            label="Nombre"
            placeholder="¿Cómo te llamas?"
            autoComplete="name"
            returnKeyType="next"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => emailRef.current?.focus()}
            error={formState.errors.name?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextField
            ref={emailRef}
            testID="register-email"
            label="Correo"
            placeholder="tu@correo.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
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
            testID="register-password"
            label={`Contraseña (mínimo ${PASSWORD_MIN_LENGTH})`}
            placeholder="••••••••"
            secureToggle
            autoCapitalize="none"
            autoComplete="new-password"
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
        testID="register-submit"
        label="Crear cuenta"
        onPress={() => void onSubmit()}
        loading={mutation.isPending}
      />

      <Link href="/login" style={styles.link} accessibilityRole="link">
        ¿Ya tienes cuenta? <Text style={styles.linkStrong}>Entrar</Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, marginBottom: spacing.md },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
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
