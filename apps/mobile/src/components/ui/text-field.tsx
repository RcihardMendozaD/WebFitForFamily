import { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { colors, fontSize, radius, spacing, TOUCH_MIN_HEIGHT } from '@/theme';

// "TextInputProps & {...}" = todas las props de TextInput más las nuestras.
type Props = TextInputProps & {
  label: string;
  error?: string;
  /** Muestra el botón "Ver/Ocultar" para contraseñas. */
  secureToggle?: boolean;
};

/** Campo de texto grande con etiqueta y mensaje de error. */
export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  { label, error, secureToggle, style, ...inputProps },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
      >
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          accessibilityLabel={label}
          {...inputProps}
          secureTextEntry={secureToggle ? hidden : inputProps.secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[styles.input, style]}
        />
        {secureToggle && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>{hidden ? 'Ver' : 'Ocultar'}</Text>
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
  inputRow: {
    minHeight: TOUCH_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
  },
  inputFocused: { borderColor: colors.focus },
  inputError: { borderColor: colors.danger },
  input: {
    flex: 1,
    minWidth: 0, // en web, sin esto el input no se encoge y empuja el botón "Ver" fuera del borde
    color: colors.text,
    fontSize: fontSize.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  toggle: { paddingHorizontal: spacing.md, minHeight: TOUCH_MIN_HEIGHT, justifyContent: 'center' },
  toggleText: { color: colors.focus, fontSize: fontSize.sm, fontWeight: '700' },
  error: { color: colors.danger, fontSize: fontSize.sm },
});
